<template>
  <div ref="viewerRef" class="model-viewer">
    <button class="overview-button" type="button" @click.stop="showOverview">全局概览</button>
    <button class="tour-button" :class="{ 'is-inspecting': isInspecting }" type="button" @click.stop="toggleInspection">
      {{ isInspecting ? '结束巡视' : '开始巡视' }}
    </button>
    <div v-if="activeAlert" class="alert-mask" @click.self="closeAlert">
      <section class="alert-card" role="alertdialog" aria-modal="true" aria-labelledby="alert-title">
        <button class="alert-close" type="button" aria-label="关闭告警" @click="closeAlert">×</button>
        <div class="alert-media">
          <img v-if="activeAlert.images.length" class="alert-image" :src="activeAlert.images[selectedImageIndex]" alt="告警现场图片" />
          <AlertImage v-else class="alert-image" />
          <div v-if="activeAlert.images.length > 1" class="alert-thumbnails">
            <button
              v-for="(image, index) in activeAlert.images"
              :key="`${image}-${index}`"
              type="button"
              :class="{ 'is-selected': selectedImageIndex === index }"
              :aria-label="`查看第${index + 1}张告警图片`"
              @click="selectedImageIndex = index"
            >
              <img :src="image" alt="" />
            </button>
          </div>
        </div>
        <div class="alert-content">
          <p class="alert-badge">实时告警</p>
          <h2 id="alert-title">{{ activeAlert.name }}</h2>
          <p class="alert-description">摄像机检测到异常状态，请尽快核查现场情况与设备连接。</p>
          <dl class="alert-details">
            <div>
              <dt>设备编号</dt>
              <dd>{{ activeAlert.id }}</dd>
            </div>
            <div>
              <dt>所在楼层</dt>
              <dd>{{ activeAlert.floor }}</dd>
            </div>
            <div>
              <dt>触发时间</dt>
              <dd>{{ activeAlert.occurredAt }}</dd>
            </div>
            <div>
              <dt>告警位置</dt>
              <dd>{{ activeAlert.location }}</dd>
            </div>
          </dl>
          <button class="alert-confirm" type="button" @click="closeAlert">我已知悉</button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import AlertImage from './components/AlertImage.vue'
import { loadDevices } from './data.js'
import useWebsocket from '@/hooks/useWebsocket'

interface Device {
  id: string
  name: string
  floor: string
  alarmDeviceCode?: string
}

interface DeviceAlarm {
  device: Device
  location: string
  occurredAt: string
  images: string[]
}

const viewerRef = ref<HTMLDivElement>()
const devices = loadDevices()
const activeAlert = ref<{ id: string; name: string; floor: string; location: string; occurredAt: string; images: string[] } | null>(null)
const isInspecting = ref(false)
const selectedImageIndex = ref(0)
let currentAlarm: DeviceAlarm | undefined
const pendingAlarms: DeviceAlarm[] = []
let queueDeviceAlert: ((device: Device, alarm: Omit<DeviceAlarm, 'device'>) => void) | undefined
let activateDeviceAlarm: ((device: Device) => void) | undefined
let restoreDeviceAlarm: ((device: Device) => void) | undefined
let focusAlarmDevice: ((device: Device) => void) | undefined
let alarmWebsocket: ReturnType<typeof useWebsocket> | undefined

let renderer: THREE.WebGLRenderer | undefined
let labelRenderer: CSS2DRenderer | undefined
let controls: OrbitControls | undefined
let resizeObserver: ResizeObserver | undefined
let animationFrameId: number | undefined
let scene: THREE.Scene | undefined
let animationMixer: THREE.AnimationMixer | undefined
let timer: THREE.Timer | undefined
let deviceClickHandler: ((event: MouseEvent) => void) | undefined
let resetOverview: (() => void) | undefined
let inspectionToggle: (() => void) | undefined
let stopInspection: (() => void) | undefined

const showOverview = () => {
  stopInspection?.()
  resetOverview?.()
}
const toggleInspection = () => inspectionToggle?.()
const displayAlarm = (alarm: DeviceAlarm) => {
  selectedImageIndex.value = 0
  activeAlert.value = {
    id: alarm.device.id,
    name: alarm.device.name,
    floor: alarm.device.floor === 'hall' ? '站厅层（B1）' : '站台层（B2）',
    location: alarm.location,
    occurredAt: new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'medium' }).format(new Date(alarm.occurredAt)),
    images: alarm.images
  }
}
const closeAlert = () => {
  if (currentAlarm) restoreDeviceAlarm?.(currentAlarm.device)
  currentAlarm = undefined
  activeAlert.value = null
  const nextAlarm = pendingAlarms.shift()
  if (!nextAlarm) return
  currentAlarm = nextAlarm
  stopInspection?.()
  focusAlarmDevice?.(nextAlarm.device)
  displayAlarm(nextAlarm)
}
const receiveAlarmMessage = (message: string) => {
  try {
    const payload = JSON.parse(message)
    if (payload?.type !== 'alarm') return
    if (typeof payload.deviceCode !== 'string' || !payload.deviceCode.trim() || typeof payload.location !== 'string' || !payload.location.trim() || typeof payload.occurredAt !== 'string' || !Number.isFinite(Date.parse(payload.occurredAt)) || !Array.isArray(payload.images) || !payload.images.every((image: unknown) => typeof image === 'string' && image.trim().length > 0)) return
    const device = devices.find((item) => item.alarmDeviceCode === payload.deviceCode)
    if (!device) {
      if (import.meta.env.DEV) console.warn('未匹配的告警设备编码：', payload.deviceCode)
      return
    }
    queueDeviceAlert?.(device, { location: payload.location, occurredAt: payload.occurredAt, images: payload.images })
  } catch {
    if (import.meta.env.DEV) console.warn('忽略格式错误的告警消息')
  }
}

const disposeMaterial = (material: THREE.Material) => {
  Object.values(material).forEach((value) => {
    if (value instanceof THREE.Texture) {
      value.dispose()
    }
  })
  material.dispose()
}

const resizeRenderer = (camera: THREE.PerspectiveCamera) => {
  const container = viewerRef.value
  if (!container || !renderer) return

  const { clientWidth, clientHeight } = container
  if (!clientWidth || !clientHeight) return

  camera.aspect = clientWidth / clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(clientWidth, clientHeight)
  labelRenderer?.setSize(clientWidth, clientHeight)
}

onMounted(() => {
  const alarmWsUrl = 'ws://localhost:8080'
  console.log("🚀 ~ alarmWsUrl:", alarmWsUrl)
  if (alarmWsUrl) {
    alarmWebsocket = useWebsocket(alarmWsUrl, receiveAlarmMessage)
    alarmWebsocket.connect()
  }
  const container = viewerRef.value
  if (!container) return

  const modelScene = new THREE.Scene()
  scene = modelScene
  timer = new THREE.Timer()
  scene.background = new THREE.Color('#071322')
  scene.fog = new THREE.FogExp2('#071322', 0.0019)

  const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 1400) // 39：垂直视野角，较适合大屏总览；1：初始宽高比，后续会在窗口尺寸变化时更新；.1、1400：近、远裁切距离
  camera.position.set(92, 145, 230) // 设置初始相机位置
  renderer = new THREE.WebGLRenderer({
    antialias: true, // 开启抗锯齿，让边缘更平滑
    alpha: false, // 画布不需要透明背景，通常性能略好
    preserveDrawingBuffer: true, // 保留已绘制画面，支持后续导出 PNG 截图；代价是可能增加显存与渲染开销
    powerPreference: 'high-performance' // 建议浏览器优先使用独立显卡/高性能 GPU
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)) // 设置渲染像素比例。高分屏通常 devicePixelRatio 很高，直接使用会显著增加渲染负担；
  renderer.outputColorSpace = THREE.SRGBColorSpace // 按常见显示器色彩空间输出，颜色更准确
  renderer.toneMapping = THREE.ACESFilmicToneMapping // 对高亮和暗部做更自然的电影式压缩，避免灯光区域过曝
  renderer.toneMappingExposure = 1.22 // 略微提高整体亮度
  renderer.localClippingEnabled = true // 允许材质使用裁切平面，为后面的模型剖切功能做准备
  container.appendChild(renderer.domElement)

  labelRenderer = new CSS2DRenderer()
  labelRenderer.setSize(container.clientWidth, container.clientHeight)
  labelRenderer.domElement.className = 'device-label-layer'
  container.appendChild(labelRenderer.domElement)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(1, 12, 0);
  controls.enableDamping = true;
  controls.dampingFactor = .08;
  controls.minDistance = 8;
  controls.maxDistance = 900;
  controls.maxPolarAngle = Math.PI * .49;
  controls.autoRotateSpeed = .6;

  let cameraPositionTarget: THREE.Vector3 | undefined
  let cameraLookTarget: THREE.Vector3 | undefined
  const inspectionKeyframes: Array<{ position: THREE.Vector3; look: THREE.Vector3; floor: string }> = []
  const deviceLabels: Array<{ floor: string; label: CSS2DObject }> = []
  let visibleLabelFloor: string | undefined
  let inspectionSegmentIndex = 0
  let inspectionSegmentElapsed = 0
  const inspectionSegmentDuration = 6

  const setVisibleLabelFloor = (floor?: string) => {
    if (visibleLabelFloor === floor) return

    visibleLabelFloor = floor
    deviceLabels.forEach((deviceLabel) => {
      deviceLabel.label.visible = !floor || deviceLabel.floor === floor
    })
  }

  const stopTour = () => {
    isInspecting.value = false
    inspectionSegmentElapsed = 0
    setVisibleLabelFloor()
  }
  const startTour = () => {
    const firstKeyframe = inspectionKeyframes[0]
    if (!firstKeyframe || !controls) return

    cameraPositionTarget = undefined
    cameraLookTarget = undefined
    inspectionSegmentIndex = 0
    inspectionSegmentElapsed = 0
    camera.position.copy(firstKeyframe.position)
    controls.target.copy(firstKeyframe.look)
    controls.update()
    setVisibleLabelFloor(firstKeyframe.floor)
    isInspecting.value = true
  }
  inspectionToggle = () => {
    if (isInspecting.value) {
      stopTour()
    } else {
      startTour()
    }
  }
  stopInspection = stopTour

  const focusDevice = (marker: THREE.Group) => {
    const devicePosition = marker.getWorldPosition(new THREE.Vector3())
    const viewDirection = camera.position.clone().sub(controls?.target ?? new THREE.Vector3())
    if (viewDirection.lengthSq() === 0) viewDirection.set(0, 0.4, 1)

    cameraPositionTarget = devicePosition
      .clone()
      .addScaledVector(viewDirection.normalize(), 18)
      .add(new THREE.Vector3(0, 4, 0))
    cameraLookTarget = devicePosition.clone().add(new THREE.Vector3(0, 0.5, 0))
  }
  controls.addEventListener('start', () => {
    cameraPositionTarget = undefined
    cameraLookTarget = undefined
    stopTour()
  })

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const deviceMaterials = new Map<THREE.Group, Array<{
    material: THREE.MeshStandardMaterial
    color: number
    emissive: number
    emissiveIntensity: number
  }>>()
  const alarmDevices = new Set<THREE.Group>()
  const deviceMarkers = new Map<string, THREE.Group>()
  const triggerDeviceAlarm = (marker: THREE.Group) => {
    const originalMaterials = deviceMaterials.get(marker)
    if (!originalMaterials) return

    originalMaterials.forEach(({ material }) => {
      material.color.set(0xff3b30)
      material.emissive.set(0xff0000)
      material.emissiveIntensity = 1.5
    })
    alarmDevices.add(marker)
    const labelElement = marker.userData.labelElement as HTMLDivElement | undefined
    labelElement?.setAttribute('data-alarm', 'true')
  }
  const restoreDeviceColor = (marker: THREE.Group) => {
    const originalMaterials = deviceMaterials.get(marker)
    if (!originalMaterials || !alarmDevices.has(marker)) return

    originalMaterials.forEach(({ material, color, emissive, emissiveIntensity }) => {
      material.color.setHex(color)
      material.emissive.setHex(emissive)
      material.emissiveIntensity = emissiveIntensity
    })
    alarmDevices.delete(marker)
    const labelElement = marker.userData.labelElement as HTMLDivElement | undefined
    labelElement?.setAttribute('data-alarm', 'false')
  }
  activateDeviceAlarm = (device) => {
    const marker = deviceMarkers.get(device.id)
    if (marker) triggerDeviceAlarm(marker)
  }
  restoreDeviceAlarm = (device) => {
    const marker = deviceMarkers.get(device.id)
    if (marker) restoreDeviceColor(marker)
  }
  focusAlarmDevice = (device) => {
    const marker = deviceMarkers.get(device.id)
    if (marker) focusDevice(marker)
  }
  queueDeviceAlert = (device, alarm) => {
    const existing = currentAlarm?.device.id === device.id
      ? currentAlarm
      : pendingAlarms.find((item) => item.device.id === device.id)
    if (existing) {
      Object.assign(existing, alarm)
      if (existing === currentAlarm) displayAlarm(existing)
      return
    }

    const nextAlarm = { device, ...alarm }
    activateDeviceAlarm?.(device)
    if (!currentAlarm) {
      currentAlarm = nextAlarm
      stopTour()
      focusAlarmDevice?.(device)
      displayAlarm(nextAlarm)
    } else {
      pendingAlarms.push(nextAlarm)
    }
  }
  deviceClickHandler = (event) => {
    if (!renderer) return

    const rect = renderer.domElement.getBoundingClientRect()
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    )
    raycaster.setFromCamera(pointer, camera)

    const marker = raycaster
      .intersectObjects(Array.from(alarmDevices), true)
      .map(({ object }) => {
        let parent: THREE.Object3D | null = object
        while (parent && !alarmDevices.has(parent as THREE.Group)) parent = parent.parent
        return parent as THREE.Group | null
      })
      .find((device): device is THREE.Group => Boolean(device && alarmDevices.has(device)))
    const device = marker?.userData.device as Device | undefined
    if (!marker || !device) return

    if (currentAlarm?.device.id === device.id || pendingAlarms.some((alarm) => alarm.device.id === device.id)) return
    queueDeviceAlert?.(device, { location: device.name, occurredAt: new Date().toISOString(), images: [] })
  }
  renderer.domElement.addEventListener('click', deviceClickHandler)


  const ambient = new THREE.HemisphereLight(0x98c9ff, 0x152b47, 2.1) // 模拟天空/地面环境光，避免暗面全黑
  scene.add(ambient)
  const key = new THREE.DirectionalLight(0xb7dbff, 3.2) // 主方向光，提供主要明暗关系
  key.position.set(35, 100, 65);
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x4994ff, 2.6) // 轮廓光，加强建筑边缘层次
  rim.position.set(-50, 35, -80)
  scene.add(rim)
  const fill = new THREE.DirectionalLight(0x93cfff, 1.8) // 补光，减少阴影死黑
  fill.position.set(0, 15, 90)
  scene.add(fill)

  const stage = new THREE.Mesh(
    new THREE.PlaneGeometry(1500, 1500),
    new THREE.MeshStandardMaterial({ color: 0x071320, roughness: .93, metalness: .05 })
  ) // 创建一个 1500 × 1500 的深色地面平面，作为整个车站模型下方的展示底板
  stage.rotation.x = -Math.PI / 2 // 默认平面是竖直的，将它绕 X 轴旋转 90°使其水平
  stage.position.y = -27 // 并下移到模型下方
  scene.add(stage)

  // 创建半透明网格辅助线，尺寸为 650、分为 130 格，略高于地面以避免两个平面重叠产生闪烁
  const grid = new THREE.GridHelper(650, 130, 0x19384c, 0x112c40)
  grid.position.y = -1.98
  grid.material.transparent = true
  grid.material.opacity = .38
  scene.add(grid)


  const loader = new GLTFLoader()
  const modelUrl = new URL('../../assets/3d/station.glb', import.meta.url).href
  loader.load(
    modelUrl,
    ({ scene: model, animations }) => {
      console.log("🚀 ~ model:", model)
      const bounds = new THREE.Box3().setFromObject(model) // 创建一个三维包围盒，并根据模型及其子对象的范围计算包围盒边界
      const center = bounds.getCenter(new THREE.Vector3()) // 计算包围盒中心点，结果写入一个新的三维向量
      const size = bounds.getSize(new THREE.Vector3()) // 计算包围盒的宽、高、深，结果写入一个新的三维向量

      model.position.sub(center) // 将模型位置减去包围盒中心点，使模型中心移到场景原点附近
      scene?.add(model)

      const floorOffset = 10
      const lowerFloorNodeNames = new Set([
        '地铁A_动画控制',
        '地铁B_动画控制',
        '轨道基础_控制',
        '楼扶梯_控制',
      ])
      const louti = new Set([
        'EXIT_I_共用定位_地面标高假定',
        'EXIT_II_共用定位_地面标高假定',
        'EXIT_III_共用定位_地面标高假定',
      ])
      model.children.forEach((object) => {
        if (object.name.startsWith('B1_') || louti.has(object.name)) {
          object.position.y += floorOffset
        } else if (object.name.startsWith('B2_') || lowerFloorNodeNames.has(object.name)) {
          object.position.y -= floorOffset
        }
      })
      const trainControllerNames = ['地铁A_动画控制', '地铁B_动画控制']
      trainControllerNames.forEach((name) => {
        model.getObjectByName(name)?.children.forEach((carriage) => {
          carriage.position.y -= floorOffset
        })
      })

      model.updateMatrixWorld(true)
      const modelBounds = new THREE.Box3().setFromObject(model)
      grid.position.y = modelBounds.min.y - 1

      const getDeviceScenePosition = (coordinates: number[], floor: string) => {
        const position = new THREE.Vector3(...coordinates).sub(center)
        position.y += floor === 'hall' ? floorOffset : -floorOffset
        return position
      }
      devices
        .filter((device) => /^CAM-0[1-8]$/.test(device.id))
        .sort((left, right) => Number(left.id.slice(4)) - Number(right.id.slice(4)))
        .forEach((device) => {
          inspectionKeyframes.push({
            position: getDeviceScenePosition(device.position, device.floor),
            look: getDeviceScenePosition(device.look, device.floor),
            floor: device.floor
          })
        })

      devices.forEach((device) => {
        const [x, y, z] = device.position
        const [lookX, lookY, lookZ] = device.look
        const deviceFloorOffset = device.floor === 'hall' ? floorOffset : -floorOffset
        const deviceMarker = new THREE.Group()

        const body = new THREE.Mesh(
          new THREE.BoxGeometry(1.2, 0.6, 0.8),
          new THREE.MeshStandardMaterial({ color: 0xffa000, emissive: 0x8a3b00, emissiveIntensity: 1 })
        )
        body.position.y = 0.55
        deviceMarker.add(body)

        const lens = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16),
          new THREE.MeshStandardMaterial({ color: 0x101820, emissive: 0x0066ff, emissiveIntensity: 1.5 })
        )
        lens.rotation.x = Math.PI / 2
        lens.position.set(0, 0.55, 0.46)
        deviceMarker.add(lens)

        const hitArea = new THREE.Mesh(
          new THREE.SphereGeometry(5, 12, 12),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
        )
        hitArea.position.y = 0.55
        deviceMarker.add(hitArea)

        deviceMarker.position.set(x - center.x, y - center.y + deviceFloorOffset, z - center.z)
        deviceMarker.lookAt(lookX - center.x, lookY - center.y + deviceFloorOffset, lookZ - center.z)

        const labelElement = document.createElement('div')
        labelElement.className = 'device-label'
        labelElement.setAttribute('data-alarm', 'false')
        const deviceNumber = device.id.match(/\d+/)?.[0] ?? device.id
        labelElement.textContent = `${deviceNumber} ${device.name}`
        const labelPointer = document.createElement('span')
        labelPointer.className = 'device-label-pointer'
        labelElement.append(labelPointer)
        deviceMarker.userData.labelElement = labelElement
        deviceMarker.userData.device = device
        deviceMarker.userData.triggerAlarm = () => triggerDeviceAlarm(deviceMarker)
        deviceMarkers.set(device.id, deviceMarker)
        modelScene.add(deviceMarker)
        const deviceLabel = new CSS2DObject(labelElement)
        deviceLabel.position.copy(deviceMarker.position).add(new THREE.Vector3(0, 4.6, 0))
        modelScene.add(deviceLabel)
        deviceLabels.push({ floor: device.floor, label: deviceLabel })

        const materials = [body.material, lens.material]
        deviceMaterials.set(deviceMarker, materials.map((material) => ({
          material,
          color: material.color.getHex(),
          emissive: material.emissive.getHex(),
          emissiveIntensity: material.emissiveIntensity
        })))
        labelElement.addEventListener('click', () => {
          if (currentAlarm?.device.id === device.id || pendingAlarms.some((alarm) => alarm.device.id === device.id)) return
          queueDeviceAlert?.(device, { location: device.name, occurredAt: new Date().toISOString(), images: [] })
        })
        if (pendingAlarms.some((alarm) => alarm.device.id === device.id) || currentAlarm?.device.id === device.id) triggerDeviceAlarm(deviceMarker)
      })
      const activeMarker = currentAlarm ? deviceMarkers.get(currentAlarm.device.id) : undefined
      if (activeMarker) focusDevice(activeMarker)

      animationMixer = new THREE.AnimationMixer(model)
      animations.forEach((animation) => animationMixer?.clipAction(animation).play())
      animationMixer.setTime(11.2)

      const viewDirection = new THREE.Vector3(0.22, 0.52, 1).normalize()
      const right = new THREE.Vector3().crossVectors(camera.up, viewDirection).normalize()
      const up = new THREE.Vector3().crossVectors(viewDirection, right).normalize()
      const verticalFov = THREE.MathUtils.degToRad(camera.fov)
      const aspect = container.clientWidth / container.clientHeight
      const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect)
      const halfWidth = (size.x * Math.abs(right.x) + size.y * Math.abs(right.y) + size.z * Math.abs(right.z)) / 2
      const halfHeight = (size.x * Math.abs(up.x) + size.y * Math.abs(up.y) + size.z * Math.abs(up.z)) / 2
      const cameraDistance = Math.max(
        halfWidth / Math.tan(horizontalFov / 2),
        halfHeight / Math.tan(verticalFov / 2)
      ) * 0.38

      camera.position.copy(viewDirection.multiplyScalar(cameraDistance))
      camera.near = Math.max(cameraDistance / 100, 0.01)
      camera.far = cameraDistance * 100
      camera.updateProjectionMatrix()
      controls?.target.set(0, 0, 0)
      controls?.update()

      const overviewPosition = camera.position.clone()
      const overviewTarget = controls?.target.clone() ?? new THREE.Vector3()
      resetOverview = () => {
        cameraPositionTarget = overviewPosition.clone()
        cameraLookTarget = overviewTarget.clone()
      }
    },
    undefined,
    (error) => console.error('模型加载失败：', error)
  )

  resizeObserver = new ResizeObserver(() => resizeRenderer(camera))
  resizeObserver.observe(container)
  resizeRenderer(camera)

  const animate = () => {
    animationFrameId = requestAnimationFrame(animate)
    timer?.update()
    const delta = timer?.getDelta() ?? 0
    animationMixer?.update(delta)
    if (isInspecting.value && inspectionKeyframes.length > 1 && controls) {
      inspectionSegmentElapsed += delta
      const nextIndex = (inspectionSegmentIndex + 1) % inspectionKeyframes.length
      const progress = Math.min(inspectionSegmentElapsed / inspectionSegmentDuration, 1)
      const easing = progress * progress * (3 - 2 * progress)
      const currentKeyframe = inspectionKeyframes[inspectionSegmentIndex]
      const nextKeyframe = inspectionKeyframes[nextIndex]
      const activeFloor = currentKeyframe.floor === nextKeyframe.floor || progress < 0.5
        ? currentKeyframe.floor
        : nextKeyframe.floor

      camera.position.lerpVectors(currentKeyframe.position, nextKeyframe.position, easing)
      controls.target.lerpVectors(currentKeyframe.look, nextKeyframe.look, easing)
      setVisibleLabelFloor(activeFloor)

      if (progress === 1) {
        inspectionSegmentIndex = nextIndex
        inspectionSegmentElapsed = 0
      }
    } else if (cameraPositionTarget && cameraLookTarget && controls) {
      const easing = 1 - Math.exp(-4 * delta)
      camera.position.lerp(cameraPositionTarget, easing)
      controls.target.lerp(cameraLookTarget, easing)

      if (camera.position.distanceToSquared(cameraPositionTarget) < 0.01) {
        camera.position.copy(cameraPositionTarget)
        controls.target.copy(cameraLookTarget)
        cameraPositionTarget = undefined
        cameraLookTarget = undefined
      }
    }
    controls?.update()
    renderer?.render(modelScene, camera)
    labelRenderer?.render(modelScene, camera)
  }
  animate()
})

onBeforeUnmount(() => {
  alarmWebsocket?.disConnect()
  if (animationFrameId !== undefined) cancelAnimationFrame(animationFrameId)
  resizeObserver?.disconnect()
  stopInspection?.()
  controls?.dispose()
  animationMixer?.stopAllAction()
  if (renderer && deviceClickHandler) {
    renderer.domElement.removeEventListener('click', deviceClickHandler)
  }
  scene?.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    object.geometry.dispose()
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    materials.forEach(disposeMaterial)
  })
  renderer?.dispose()
  renderer?.domElement.remove()
  labelRenderer?.domElement.remove()
  resetOverview = undefined
  inspectionToggle = undefined
  stopInspection = undefined
  activateDeviceAlarm = undefined
  restoreDeviceAlarm = undefined
  focusAlarmDevice = undefined
  queueDeviceAlert = undefined
  isInspecting.value = false
})
</script>

<style scoped lang="less">
@accent-color: #38c9ff;
@text-color: #e6f7ff;
@label-background: rgb(2 18 35 / 85%);
@alert-color: #ff4d4f;

.model-viewer {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 600px;
  overflow: hidden;

  :deep(canvas) {
    display: block;
  }

  .overview-button {
    position: absolute;
    top: 16px;
    right: 16px;
    z-index: 2;
    padding: 6px 12px;
    border: 1px solid @accent-color;
    border-radius: 4px;
    background: @label-background;
    color: @text-color;
    cursor: pointer;
  }

  .tour-button {
    position: absolute;
    top: 16px;
    right: 116px;
    z-index: 2;
    padding: 6px 12px;
    border: 1px solid @accent-color;
    border-radius: 4px;
    background: @label-background;
    color: @text-color;
    cursor: pointer;

    &.is-inspecting {
      border-color: @alert-color;
      background: rgb(255 77 79 / 18%);
      color: #ffb3b3;
    }
  }

  .alert-mask {
    position: absolute;
    z-index: 10;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 24px;
    background: rgb(1 11 25 / 62%);
    backdrop-filter: blur(3px);

    .alert-card {
      position: relative;
      display: grid;
      grid-template-columns: minmax(220px, 0.9fr) minmax(320px, 1.1fr);
      width: min(720px, 100%);
      overflow: hidden;
      border: 1px solid rgb(255 77 79 / 75%);
      border-radius: 12px;
      background: #0b1b31;
      box-shadow: 0 18px 50px rgb(0 0 0 / 45%);
    }

    .alert-image {
      width: 100%;
      height: 100%;
      min-height: 260px;
      object-fit: cover;
    }

    .alert-media {
      display: grid;
      grid-template-rows: minmax(0, 1fr) auto;
      min-height: 260px;
    }

    .alert-thumbnails {
      display: flex;
      gap: 8px;
      padding: 8px;
      overflow-x: auto;
      background: #071322;

      button {
        flex: 0 0 56px;
        height: 42px;
        padding: 0;
        overflow: hidden;
        border: 1px solid transparent;
        border-radius: 4px;
        background: transparent;
        cursor: pointer;

        &.is-selected {
          border-color: @alert-color;
        }
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .alert-content {
      padding: 28px;
      color: @text-color;

      h2 {
        margin: 0;
        font-size: 22px;
      }
    }

    .alert-badge {
      display: inline-block;
      margin: 0 0 10px;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgb(255 77 79 / 18%);
      color: #ffb3b3;
      font-size: 12px;
    }

    .alert-description {
      margin: 12px 0 20px;
      color: #a9c9e8;
      font-size: 14px;
      line-height: 1.7;
    }

    .alert-details {
      display: grid;
      gap: 10px;
      margin: 0;

      div {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        padding-bottom: 8px;
        border-bottom: 1px solid rgb(143 189 229 / 15%);
        font-size: 13px;
      }

      dt {
        color: #83a8c9;
      }

      dd {
        margin: 0;
        color: #f0f9ff;
      }
    }

    .alert-confirm {
      width: 100%;
      margin-top: 24px;
      padding: 9px;
      border: 0;
      border-radius: 5px;
      background: @alert-color;
      color: #fff;
      cursor: pointer;
    }

    .alert-close {
      position: absolute;
      top: 8px;
      right: 10px;
      z-index: 1;
      border: 0;
      background: transparent;
      color: #d8ecff;
      font-size: 28px;
      line-height: 1;
      cursor: pointer;
    }
  }

  :deep(.device-label-layer) {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1;
    pointer-events: none;
  }

  :deep(.device-label) {
    position: relative;
    padding: 2px 6px;
    border: 1px solid @accent-color;
    border-radius: 3px;
    background: @label-background;
    color: @text-color;
    font-size: 12px;
    line-height: 18px;
    white-space: nowrap;
    pointer-events: auto;
    cursor: pointer;
    transform: translate(-50%, -100%);
  }

  :deep(.device-label-pointer) {
    position: absolute;
    bottom: -6px;
    left: 50%;
    width: 0;
    height: 0;
    border-top: 6px solid @accent-color;
    border-right: 5px solid transparent;
    border-left: 5px solid transparent;
    transform: translateX(-50%);
  }
}
</style>
