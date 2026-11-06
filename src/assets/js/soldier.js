import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const ACTION_NAMES = ['Idle', 'Walk', 'Run']
const MOVEMENT_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight'])
const UP = new THREE.Vector3(0, 1, 0)

class World {
  constructor(container, { onStateChange = () => {}, onError = () => {} } = {}) {
    this.container = container
    this.onStateChange = onStateChange
    this.onError = onError
    this.player = new THREE.Group()
    this.keys = new Set()
    this.actions = new Map()
    this.previewAction = 'Idle'
    this.currentAction = 'Idle'
    this.followEnabled = true
    this.ready = false
    this.running = false
    this.disposed = false
    this.lastState = ''
    this.direction = new THREE.Vector3()
    this.forward = new THREE.Vector3()
    this.right = new THREE.Vector3()
    this.targetRotation = new THREE.Quaternion()
    this.followTarget = new THREE.Vector3()
    this.followDelta = new THREE.Vector3()
    this.boundAnimate = this.animate.bind(this)
    this.boundKeyDown = this.handleKeyDown.bind(this)
    this.boundKeyUp = this.handleKeyUp.bind(this)
    this.boundClearInput = this.clearInput.bind(this)
    this.boundFocus = () => this.renderer.domElement.focus({ preventScroll: true })
    this.boundVisibility = () => { if (document.hidden) this.clearInput() }
  }

  init() {
    this.timer = new THREE.Timer()

    this.createScene()
    this.createRenderer()
    this.createCamera()
    this.createLight()
    this.createGround()
    this.createControls()
    this.bindInput()
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(this.container)
    this.resize()
    this.loadModel()
    this.start()
  }

  createScene() {
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0xa0a0a0)
    this.scene.fog = new THREE.Fog(0xa0a0a0, 15, 80)
    this.scene.add(this.player)
  }

  createCamera() {
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200)
    this.camera.position.set(0, 2.4, 5)
  }

  createRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    const canvas = this.renderer.domElement
    canvas.tabIndex = 0
    canvas.setAttribute('aria-label', '士兵三维场景，点击后使用 WASD 移动，Shift 奔跑')
    this.container.appendChild(canvas)
  }

  createLight() {
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8d8d8d, 3)
    this.scene.add(hemiLight)
    this.keyLight = new THREE.DirectionalLight(0xffffff, 3)
    this.keyLight.position.set(-3, 10, -10)
    this.keyLight.castShadow = true
    this.keyLight.shadow.camera.top = 8
    this.keyLight.shadow.camera.bottom = -8
    this.keyLight.shadow.camera.left = -8
    this.keyLight.shadow.camera.right = 8
    this.keyLight.shadow.camera.near = 0.1
    this.keyLight.shadow.camera.far = 40
    this.keyLight.shadow.mapSize.set(1024, 1024)
    this.keyLight.target = this.player
    this.scene.add(this.keyLight)
  }

  createGround() {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(100, 100),
      new THREE.MeshStandardMaterial({ color: 0xcbcbcb, roughness: 1 })
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -0.01
    ground.receiveShadow = true
    this.scene.add(ground)
    const grid = new THREE.GridHelper(100, 100, 0x777777, 0xaaaaaa)
    grid.material.transparent = true
    grid.material.opacity = 0.35
    this.scene.add(grid)
  }

  createControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.target.set(0, 1, 0)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.08
    this.controls.enablePan = false
    this.controls.minDistance = 2
    this.controls.maxDistance = 15
    this.controls.maxPolarAngle = Math.PI * 0.49
    this.controls.update()
  }

  bindInput() {
    const canvas = this.renderer.domElement
    canvas.addEventListener('pointerdown', this.boundFocus)
    canvas.addEventListener('keydown', this.boundKeyDown)
    canvas.addEventListener('blur', this.boundClearInput)
    window.addEventListener('keyup', this.boundKeyUp)
    window.addEventListener('blur', this.boundClearInput)
    document.addEventListener('visibilitychange', this.boundVisibility)
  }

  handleKeyDown(event) {
    if (!this.ready || !MOVEMENT_KEYS.has(event.code) || event.ctrlKey || event.metaKey || event.altKey) return
    event.preventDefault()
    this.keys.add(event.code)
    // 键盘接管后，松键恢复待机，而不是回到原地预览动作。
    this.previewAction = 'Idle'
  }

  handleKeyUp(event) {
    this.keys.delete(event.code)
  }

  clearInput() {
    this.keys.clear()
    this.previewAction = 'Idle'
    this.switchAction('Idle')
    this.notifyState()
  }

  selectAction(name) {
    if (!this.ready || !this.actions.has(name)) return
    this.keys.clear()
    this.previewAction = name
    this.switchAction(name)
    this.notifyState()
  }

  setFollowEnabled(enabled) {
    this.followEnabled = enabled
    this.notifyState()
  }

  switchAction(name) {
    if (this.currentAction === name || !this.actions.has(name)) return
    const previous = this.actions.get(this.currentAction)
    const next = this.actions.get(name)
    if (previous && name !== 'Idle' && this.currentAction !== 'Idle') {
      next.time = previous.time / previous.getClip().duration * next.getClip().duration
    }
    this.currentAction = name
  }

  updateCharacter(delta) {
    if (!this.ready) return
    const forwardInput = Number(this.keys.has('KeyW')) - Number(this.keys.has('KeyS'))
    const sideInput = Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA'))
    this.camera.getWorldDirection(this.forward)
    this.forward.y = 0
    if (this.forward.lengthSq() < 0.0001) this.forward.set(0, 0, -1)
    this.forward.normalize()
    this.right.crossVectors(this.forward, UP).normalize()
    this.direction.copy(this.forward).multiplyScalar(forwardInput).addScaledVector(this.right, sideInput)
    const moving = this.direction.lengthSq() > 0
    const running = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')
    this.switchAction(moving ? (running ? 'Run' : 'Walk') : this.previewAction)

    if (moving) {
      this.direction.normalize() // 对角线速度与单方向速度保持一致。
      this.player.position.addScaledVector(this.direction, (running ? 4 : 1.5) * delta)
      this.player.position.x = THREE.MathUtils.clamp(this.player.position.x, -45, 45)
      this.player.position.z = THREE.MathUtils.clamp(this.player.position.z, -45, 45)
      // Soldier 的正面是局部 -Z；用外层 Group 处理移动，避免与骨骼动画互相覆盖。
      this.targetRotation.setFromAxisAngle(UP, Math.atan2(-this.direction.x, -this.direction.z))
      this.player.quaternion.rotateTowards(this.targetRotation, 8 * delta)
    }

    const blend = 1 - Math.exp(-12 * delta)
    this.actions.forEach((action, name) => {
      action.setEffectiveWeight(THREE.MathUtils.lerp(action.getEffectiveWeight(), name === this.currentAction ? 1 : 0, blend))
    })
    this.mixer.update(delta)
    this.keyLight.position.copy(this.player.position).add(new THREE.Vector3(-3, 10, -10))
    this.notifyState()
  }

  updateCamera(delta) {
    if (this.followEnabled) {
      this.followTarget.copy(this.player.position).add(new THREE.Vector3(0, 1, 0))
      this.followDelta.copy(this.followTarget).sub(this.controls.target).multiplyScalar(1 - Math.exp(-8 * delta))
      this.camera.position.add(this.followDelta)
      this.controls.target.add(this.followDelta)
    }
    this.controls.update()
  }

  notifyState() {
    const state = {
      ready: this.ready,
      action: this.currentAction,
      follow: this.followEnabled,
      x: Number(this.player.position.x.toFixed(2)),
      z: Number(this.player.position.z.toFixed(2))
    }
    const signature = JSON.stringify(state)
    if (signature !== this.lastState && !this.disposed) {
      this.lastState = signature
      this.onStateChange(state)
    }
  }

  resize() {
    const { width, height } = this.container.getBoundingClientRect()
    if (!width || !height) return
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(width, height)
  }

  animate() {
    if (this.disposed || !this.running) return
    this.timer.update()
    const delta = Math.min(this.timer.getDelta(), 0.05)
    this.updateCharacter(delta)
    this.updateCamera(delta)
    this.renderer.render(this.scene, this.camera)
  }

  loadModel() {
    const modelUrl = new URL('../3d/models/Soldier.glb', import.meta.url).href
    new GLTFLoader().load(modelUrl, (gltf) => {
      const model = gltf.scene
      if (this.disposed) {
        this.disposeObject(model)
        return
      }
      const clips = ACTION_NAMES.map((name) => THREE.AnimationClip.findByName(gltf.animations, name))
      if (clips.some((clip) => !clip)) {
        this.disposeObject(model)
        this.onError('模型缺少待机、行走或奔跑动画')
        return
      }
      const bounds = new THREE.Box3().setFromObject(model)
      const center = bounds.getCenter(new THREE.Vector3())
      model.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z))
      this.player.add(model)
      model.traverse((child) => {
        if (child.isMesh) child.castShadow = true
      })
      this.mixer = new THREE.AnimationMixer(model)
      clips.forEach((clip) => {
        const action = this.mixer.clipAction(clip)
        action.setEffectiveWeight(clip.name === 'Idle' ? 1 : 0).play()
        this.actions.set(clip.name, action)
      })
      this.ready = true
      this.notifyState()
    }, undefined, () => {
      if (!this.disposed) this.onError('士兵模型加载失败，请刷新页面重试')
    })
  }

  start() {
    if (this.disposed || this.running || !this.renderer) return
    this.running = true
    this.timer.reset()
    this.renderer.setAnimationLoop(this.boundAnimate)
  }

  stop() {
    this.running = false
    this.clearInput()
    this.renderer?.setAnimationLoop(null)
  }

  disposeObject(root) {
    const geometries = new Set()
    const materials = new Set()
    const textures = new Set()
    const skeletons = new Set()
    root.traverse((object) => {
      if (object.geometry) geometries.add(object.geometry)
      if (object.skeleton) skeletons.add(object.skeleton)
      if (object.material) {
        const list = Array.isArray(object.material) ? object.material : [object.material]
        list.forEach((material) => materials.add(material))
      }
    })
    materials.forEach((material) => {
      Object.values(material).forEach((value) => { if (value instanceof THREE.Texture) textures.add(value) })
      material.dispose()
    })
    textures.forEach((texture) => texture.dispose())
    geometries.forEach((geometry) => geometry.dispose())
    skeletons.forEach((skeleton) => skeleton.dispose())
  }

  dispose() {
    if (this.disposed) return
    this.stop()
    this.disposed = true
    this.resizeObserver?.disconnect()
    const canvas = this.renderer?.domElement
    canvas?.removeEventListener('pointerdown', this.boundFocus)
    canvas?.removeEventListener('keydown', this.boundKeyDown)
    canvas?.removeEventListener('blur', this.boundClearInput)
    window.removeEventListener('keyup', this.boundKeyUp)
    window.removeEventListener('blur', this.boundClearInput)
    document.removeEventListener('visibilitychange', this.boundVisibility)
    this.controls?.dispose()
    this.timer?.dispose()
    this.mixer?.stopAllAction()
    if (this.mixer) this.mixer.uncacheRoot(this.mixer.getRoot())
    if (this.scene) this.disposeObject(this.scene)
    this.keyLight?.shadow.dispose()
    this.actions.clear()
    this.renderer?.dispose()
    canvas?.remove()
  }
}

export { World }
