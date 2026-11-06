import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export type SoldierPatrolStage = 'idle' | 'entering' | 'outbound' | 'turning' | 'returning' | 'manual' | 'exiting'

export interface SoldierPatrolState {
  ready: boolean
  stage: SoldierPatrolStage
  progress: number
  action: 'Idle' | 'Walk' | 'Run'
  x: number
  z: number
}

// 使用加载后、已应用居中和楼层偏移的站台几何来定位，不使用相机安装高度作为地面。
export function buildStationPatrolRoute(station: THREE.Object3D, camera5: THREE.Vector3, camera8: THREE.Vector3) {
  station.updateWorldMatrix(true, true)
  const platform = station.getObjectByName('B2_12米岛式站台')
  if (!platform) throw new Error('未找到站台地面，无法生成士兵巡走路线')
  const platformBounds = new THREE.Box3().setFromObject(platform)
  const yellowLines: THREE.Box3[] = []
  station.traverse((object) => {
    if (object.name.startsWith('站台_黄色盲道')) yellowLines.push(new THREE.Box3().setFromObject(object))
  })
  yellowLines.sort((left, right) => left.distanceToPoint(camera5) - right.distanceToPoint(camera5))
  const yellow = yellowLines[0]
  if (!yellow) throw new Error('未找到站台黄线，无法生成士兵巡走路线')

  const platformCenter = platformBounds.getCenter(new THREE.Vector3())
  const lineCenter = yellow.getCenter(new THREE.Vector3())
  const laneZ = lineCenter.z > platformCenter.z ? yellow.min.z - 0.7 : yellow.max.z + 0.7
  const groundY = platformBounds.max.y + 0.02
  const start = new THREE.Vector3(camera5.x, groundY, camera5.z)
  const end = new THREE.Vector3(camera8.x, groundY, camera8.z)
  const direction = Math.sign(end.x - start.x)
  if (!direction || Math.abs(end.x - start.x) < 4) throw new Error('5、8 号相机的位置不适合生成站台巡走路线')
  const points = [start, new THREE.Vector3(start.x + direction * 2, groundY, laneZ), new THREE.Vector3(end.x - direction * 2, groundY, laneZ), end]
  if (points.some((point) => point.x < platformBounds.min.x + 0.5 || point.x > platformBounds.max.x - 0.5
    || point.z < platformBounds.min.z + 0.5 || point.z > platformBounds.max.z - 0.5)) {
    throw new Error('巡走路线超出站台安全范围，请检查相机位置')
  }
  const path = new THREE.CurvePath<THREE.Vector3>()
  points.slice(1).forEach((point, index) => path.add(new THREE.LineCurve3(points[index], point)))
  return { path, points, length: path.getLength(), platformBounds, yellow }
}

interface ViewSnapshot {
  position: THREE.Vector3
  quaternion: THREE.Quaternion
  target: THREE.Vector3
  fov: number
  near: number
  enabled: boolean
  minDistance: number
  maxDistance: number
  enablePan: boolean
}

export class StationSoldierPatrol {
  readonly root = new THREE.Group()
  ready = false
  stage: SoldierPatrolStage = 'idle'
  private avatar?: THREE.Object3D
  private mixer?: THREE.AnimationMixer
  private actions = new Map<string, THREE.AnimationAction>()
  private route?: ReturnType<typeof buildStationPatrolRoute>
  private view?: ViewSnapshot
  private elapsed = 0
  private distance = 0
  private followHeight = 1.05
  private disposed = false
  private lastState = ''
  private followPosition = new THREE.Vector3()
  private followTarget = new THREE.Vector3()
  private followDelta = new THREE.Vector3()
  private moveDirection = new THREE.Vector3()
  private moveForward = new THREE.Vector3()
  private moveRight = new THREE.Vector3()
  private previousPosition = new THREE.Vector3()
  private candidatePosition = new THREE.Vector3()
  private bodyBounds = new THREE.Box3()
  private blockers: THREE.Box3[] = []
  private keys = new Set<string>()
  private currentAction: 'Idle' | 'Walk' | 'Run' = 'Idle'
  private userOrbit = false
  private pointerStart = new THREE.Vector2()
  private direction = new THREE.Vector3(1, 0, 0)
  private desiredRotation = new THREE.Quaternion()
  private turnRotation = new THREE.Quaternion()
  private exitPosition = new THREE.Vector3()
  private exitRotation = new THREE.Quaternion()
  private exitFov = 65
  private lookMatrix = new THREE.Matrix4()
  private readonly up = new THREE.Vector3(0, 1, 0)
  private readonly speed = 1.5
  private readonly movementKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight'])
  private readonly boundKeyDown = (event: KeyboardEvent) => this.handleKeyDown(event)
  private readonly boundKeyUp = (event: KeyboardEvent) => { this.keys.delete(event.code) }
  private readonly boundClearKeys = () => { this.keys.clear() }
  private readonly boundVisibility = () => { if (document.hidden) this.keys.clear() }
  private readonly boundPointerDown = (event: PointerEvent) => {
    this.pointerStart.set(event.clientX, event.clientY)
    if (this.stage !== 'idle') this.inputElement.focus({ preventScroll: true })
  }
  private readonly boundPointerMove = (event: PointerEvent) => {
    if (event.buttons && Math.hypot(event.clientX - this.pointerStart.x, event.clientY - this.pointerStart.y) > 3) this.userOrbit = true
  }
  private readonly boundWheel = () => { if (this.stage !== 'idle') this.userOrbit = true }

  constructor(
    private scene: THREE.Scene,
    private camera: THREE.PerspectiveCamera,
    private controls: OrbitControls,
    private inputElement: HTMLCanvasElement,
    private onState: (state: SoldierPatrolState) => void,
    private onError: (message: string) => void
  ) {
    this.root.name = '站台巡检士兵'
    scene.add(this.root)
    inputElement.tabIndex = 0
    inputElement.setAttribute('aria-label', '香王站三维场景，士兵巡走时使用 WASD 移动，Shift 奔跑')
    inputElement.addEventListener('keydown', this.boundKeyDown)
    inputElement.addEventListener('blur', this.boundClearKeys)
    inputElement.addEventListener('pointerdown', this.boundPointerDown)
    inputElement.addEventListener('pointermove', this.boundPointerMove)
    inputElement.addEventListener('wheel', this.boundWheel, { passive: true })
    window.addEventListener('keyup', this.boundKeyUp)
    window.addEventListener('blur', this.boundClearKeys)
    document.addEventListener('visibilitychange', this.boundVisibility)
  }

  async load(url: string, station: THREE.Object3D, camera5: THREE.Vector3, camera8: THREE.Vector3) {
    try {
      this.route = buildStationPatrolRoute(station, camera5, camera8)
      this.collectBlockers(station)
      const gltf = await new GLTFLoader().loadAsync(url)
      if (this.disposed) {
        this.releaseModel(gltf.scene)
        return
      }
      const idle = THREE.AnimationClip.findByName(gltf.animations, 'Idle')
      const walk = THREE.AnimationClip.findByName(gltf.animations, 'Walk')
      const run = THREE.AnimationClip.findByName(gltf.animations, 'Run')
      if (!idle || !walk || !run) {
        this.releaseModel(gltf.scene)
        throw new Error('士兵模型缺少待机、行走或奔跑动画')
      }
      this.avatar = gltf.scene
      const bounds = new THREE.Box3().setFromObject(this.avatar)
      const center = bounds.getCenter(new THREE.Vector3())
      this.followHeight = bounds.getSize(new THREE.Vector3()).y * 0.57
      this.avatar.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z))
      this.root.add(this.avatar)
      this.root.position.copy(this.route.points[0])
      this.facePath(0, 1, 1)
      this.mixer = new THREE.AnimationMixer(this.avatar)
      for (const clip of [idle, walk, run]) {
        const action = this.mixer.clipAction(clip).setEffectiveWeight(clip.name === 'Idle' ? 1 : 0).play()
        this.actions.set(clip.name, action)
      }
      this.ready = true
      this.emitState()
    } catch (error) {
      if (!this.disposed) this.onError(error instanceof Error ? error.message : '站台士兵加载失败，请刷新页面重试')
    }
  }

  start() {
    if (!this.ready || !this.route || this.stage !== 'idle') return
    this.view = {
      position: this.camera.position.clone(), quaternion: this.camera.quaternion.clone(), target: this.controls.target.clone(),
      fov: this.camera.fov, near: this.camera.near, enabled: this.controls.enabled,
      minDistance: this.controls.minDistance, maxDistance: this.controls.maxDistance, enablePan: this.controls.enablePan
    }
    this.controls.enabled = false
    this.controls.minDistance = 2
    this.controls.maxDistance = 12
    this.controls.enablePan = false
    this.camera.near = 0.05
    this.camera.updateProjectionMatrix()
    this.root.position.copy(this.route.points[0])
    this.facePath(0, 1, 1)
    if (this.avatar) this.avatar.visible = true
    this.keys.clear()
    this.userOrbit = false
    this.distance = 0
    this.setStage('entering')
  }

  requestStop() {
    if (this.stage === 'idle' || this.stage === 'exiting') return
    this.exitPosition.copy(this.camera.position)
    this.exitRotation.copy(this.camera.quaternion)
    this.exitFov = this.camera.fov
    this.keys.clear()
    this.controls.enabled = false
    this.setStage('exiting')
  }

  cancel() {
    this.keys.clear()
    if (this.stage === 'idle') return
    this.restoreView()
    this.setStage('idle')
  }

  private setStage(stage: SoldierPatrolStage) {
    this.stage = stage
    this.elapsed = 0
    this.emitState()
  }

  private facePath(progress: number, sign: number, blend: number) {
    if (!this.route) return
    this.route.path.getTangent(progress, this.direction).multiplyScalar(sign).normalize()
    this.desiredRotation.setFromAxisAngle(this.up, Math.atan2(-this.direction.x, -this.direction.z))
    this.root.quaternion.slerp(this.desiredRotation, blend)
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (!this.ready || this.stage === 'idle' || this.stage === 'entering' || this.stage === 'exiting'
      || !this.movementKeys.has(event.code) || event.ctrlKey || event.metaKey || event.altKey) return
    event.preventDefault()
    this.keys.add(event.code)
    if (event.code.startsWith('Key') && this.stage !== 'manual') {
      this.userOrbit = true
      this.setStage('manual')
    }
  }

  private collectBlockers(station: THREE.Object3D) {
    if (!this.route) return
    const floorY = this.route.points[0].y
    this.blockers = []
    for (const name of ['B2_站台层_控制', '楼扶梯_控制']) {
      station.getObjectByName(name)?.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return
        const box = new THREE.Box3().setFromObject(object)
        if (box.max.y > floorY + 0.15 && box.min.y < floorY + 1.7) this.blockers.push(box)
      })
    }
  }

  private canOccupy(position: THREE.Vector3) {
    this.bodyBounds.min.set(position.x - 0.3, position.y + 0.12, position.z - 0.3)
    this.bodyBounds.max.set(position.x + 0.3, position.y + 1.7, position.z + 0.3)
    return !this.blockers.some((box) => box.intersectsBox(this.bodyBounds))
  }

  private updateManual(delta: number) {
    if (!this.route) return
    const forwardInput = Number(this.keys.has('KeyW')) - Number(this.keys.has('KeyS'))
    const sideInput = Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA'))
    this.camera.getWorldDirection(this.moveForward)
    this.moveForward.y = 0
    if (this.moveForward.lengthSq() < 0.0001) this.moveForward.set(1, 0, 0)
    this.moveForward.normalize()
    this.moveRight.crossVectors(this.moveForward, this.up).normalize()
    this.moveDirection.copy(this.moveForward).multiplyScalar(forwardInput).addScaledVector(this.moveRight, sideInput)
    this.previousPosition.copy(this.root.position)
    const running = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')
    if (this.moveDirection.lengthSq() > 0) {
      this.moveDirection.normalize()
      const step = (running ? 4 : this.speed) * delta
      const bounds = this.route.platformBounds
      // 限制在站台黄线内侧，并用静态包围盒挡住座椅、立柱、墙体与楼扶梯。
      this.candidatePosition.copy(this.root.position)
      this.candidatePosition.x = THREE.MathUtils.clamp(this.root.position.x + this.moveDirection.x * step, bounds.min.x + 0.5, bounds.max.x - 0.5)
      if (this.canOccupy(this.candidatePosition)) this.root.position.x = this.candidatePosition.x
      this.candidatePosition.copy(this.root.position)
      this.candidatePosition.z = THREE.MathUtils.clamp(this.root.position.z + this.moveDirection.z * step, bounds.min.z + 1.1, bounds.max.z - 1.1)
      if (this.canOccupy(this.candidatePosition)) this.root.position.z = this.candidatePosition.z
      this.desiredRotation.setFromAxisAngle(this.up, Math.atan2(-this.moveDirection.x, -this.moveDirection.z))
      this.root.quaternion.rotateTowards(this.desiredRotation, 8 * delta)
    }
    const moving = this.root.position.distanceToSquared(this.previousPosition) > 1e-10
    this.currentAction = moving ? (running ? 'Run' : 'Walk') : 'Idle'
  }

  private getFollowView() {
    this.direction.set(0, 0, -1).applyQuaternion(this.root.quaternion)
    this.followTarget.copy(this.root.position).addScaledVector(this.up, this.followHeight)
    this.followPosition.copy(this.root.position).addScaledVector(this.direction, -4.5).addScaledVector(this.up, 2.6)
    this.lookMatrix.lookAt(this.followPosition, this.followTarget, this.up)
    this.desiredRotation.setFromRotationMatrix(this.lookMatrix)
  }

  private updateFollowCamera(delta: number) {
    this.getFollowView()
    const blend = 1 - Math.exp(-8 * delta)
    if (this.userOrbit || this.stage === 'manual') {
      // 手动移动时保留镜头方位，保证 WASD 的镜头相对方向不会因人物转向而漂移。
      this.followDelta.copy(this.followTarget).sub(this.controls.target).multiplyScalar(blend)
      this.camera.position.add(this.followDelta)
      this.controls.target.add(this.followDelta)
    } else {
      this.camera.position.lerp(this.followPosition, 1 - Math.exp(-5 * delta))
      this.controls.target.lerp(this.followTarget, blend)
    }
    this.controls.update()
  }

  update(delta: number) {
    if (!this.ready || !this.route || this.disposed) return false
    const ownsCamera = this.stage !== 'idle'
    const step = Math.max(0, Math.min(delta, 0.1))
    this.elapsed += step
    const smooth = (value: number) => { const t = Math.min(1, value); return t * t * (3 - 2 * t) }

    if (this.stage === 'entering' && this.view) {
      this.getFollowView()
      const t = smooth(this.elapsed / 1.2)
      this.camera.position.lerpVectors(this.view.position, this.followPosition, t)
      this.camera.quaternion.slerpQuaternions(this.view.quaternion, this.desiredRotation, t)
      this.camera.fov = THREE.MathUtils.lerp(this.view.fov, 55, t)
      this.camera.updateProjectionMatrix()
      if (this.elapsed >= 1.2) {
        this.controls.target.copy(this.followTarget)
        this.controls.enabled = true
        this.inputElement.focus({ preventScroll: true })
        this.setStage('outbound')
      }
    } else if (this.stage === 'outbound' || this.stage === 'returning') {
      this.distance = Math.min(this.route.length, this.distance + this.speed * step)
      const t = this.distance / this.route.length
      const outbound = this.stage === 'outbound'
      const progress = outbound ? t : 1 - t
      this.route.path.getPoint(progress, this.root.position)
      this.facePath(progress, outbound ? 1 : -1, 1 - Math.exp(-10 * step))
      this.updateFollowCamera(step)
      if (t === 1) {
        if (outbound) {
          this.turnRotation.copy(this.root.quaternion)
          this.distance = 0
          this.setStage('turning')
        } else this.requestStop()
      }
    } else if (this.stage === 'turning') {
      this.desiredRotation.setFromAxisAngle(this.up, Math.PI * smooth(this.elapsed / 1.2))
      this.root.quaternion.copy(this.turnRotation).multiply(this.desiredRotation)
      this.updateFollowCamera(step)
      if (this.elapsed >= 1.2) this.setStage('returning')
    } else if (this.stage === 'manual') {
      this.updateManual(step)
      this.updateFollowCamera(step)
    } else if (this.stage === 'exiting' && this.view) {
      const t = smooth(this.elapsed / 1.2)
      this.camera.position.lerpVectors(this.exitPosition, this.view.position, t)
      this.camera.quaternion.slerpQuaternions(this.exitRotation, this.view.quaternion, t)
      this.camera.fov = THREE.MathUtils.lerp(this.exitFov, this.view.fov, t)
      this.camera.updateProjectionMatrix()
      if (this.elapsed >= 1.2) {
        this.restoreView()
        this.setStage('idle')
      }
    }

    if (this.stage !== 'manual') this.currentAction = this.stage === 'outbound' || this.stage === 'returning' ? 'Walk' : 'Idle'
    this.actions.forEach((action, name) => {
      const target = name === this.currentAction ? 1 : 0
      action.setEffectiveWeight(THREE.MathUtils.lerp(action.getEffectiveWeight(), target, 1 - Math.exp(-12 * step)))
    })
    this.mixer?.update(step)
    this.emitState()
    return ownsCamera
  }

  private emitState() {
    const progress = this.route ? Math.round(this.distance / this.route.length * 100) : 0
    const state = { ready: this.ready, stage: this.stage, progress, action: this.currentAction,
      x: Number(this.root.position.x.toFixed(2)), z: Number(this.root.position.z.toFixed(2)) }
    const signature = JSON.stringify(state)
    if (signature !== this.lastState && !this.disposed) {
      this.lastState = signature
      this.onState(state)
    }
  }

  private restoreView() {
    if (this.view) {
      this.camera.position.copy(this.view.position)
      this.camera.quaternion.copy(this.view.quaternion)
      this.camera.fov = this.view.fov
      this.camera.near = this.view.near
      this.camera.updateProjectionMatrix()
      this.controls.target.copy(this.view.target)
      this.controls.enabled = this.view.enabled
      this.controls.minDistance = this.view.minDistance
      this.controls.maxDistance = this.view.maxDistance
      this.controls.enablePan = this.view.enablePan
    }
    if (this.avatar) this.avatar.visible = true
    this.view = undefined
  }

  private releaseModel(root: THREE.Object3D) {
    const textures = new Set<THREE.Texture>()
    const skeletons = new Set<THREE.Skeleton>()
    root.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        materials.forEach((material) => {
          Object.values(material).forEach((value) => { if (value instanceof THREE.Texture) textures.add(value) })
          material.dispose()
        })
      }
      if (object instanceof THREE.SkinnedMesh) skeletons.add(object.skeleton)
    })
    textures.forEach((texture) => texture.dispose())
    skeletons.forEach((skeleton) => skeleton.dispose())
  }

  dispose() {
    if (this.disposed) return
    this.cancel()
    this.disposed = true
    this.inputElement.removeEventListener('keydown', this.boundKeyDown)
    this.inputElement.removeEventListener('blur', this.boundClearKeys)
    this.inputElement.removeEventListener('pointerdown', this.boundPointerDown)
    this.inputElement.removeEventListener('pointermove', this.boundPointerMove)
    this.inputElement.removeEventListener('wheel', this.boundWheel)
    window.removeEventListener('keyup', this.boundKeyUp)
    window.removeEventListener('blur', this.boundClearKeys)
    document.removeEventListener('visibilitychange', this.boundVisibility)
    this.mixer?.stopAllAction()
    if (this.avatar) {
      this.mixer?.uncacheRoot(this.avatar)
      this.releaseModel(this.avatar)
    }
    this.root.removeFromParent()
    this.ready = false
  }
}
