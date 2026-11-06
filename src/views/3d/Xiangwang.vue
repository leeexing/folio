<template>
  <div ref="viewerRef" class="model-viewer">
    <button class="overview-button" type="button" @click.stop="showOverview">全局概览</button>
    <button class="tour-button" :class="{ 'is-inspecting': isInspecting }" type="button" @click.stop="toggleInspection">
      {{ isInspecting ? '结束巡视' : '开始巡视' }}
    </button>
    <button class="train-button" type="button" :aria-pressed="!isTrainPlaying" @click.stop="isTrainPlaying = !isTrainPlaying">
      {{ isTrainPlaying ? '暂停列车' : '播放列车' }}
    </button>
    <button class="monitor-button" type="button" :aria-expanded="isMonitorOpen" :disabled="!regionsReady" @click.stop="toggleCameraMonitor">摄像机监控</button>
    <button
      class="soldier-patrol-button"
      type="button"
      :disabled="!soldierPatrolState.ready || soldierPatrolState.stage === 'exiting'"
      :aria-pressed="soldierPatrolState.stage !== 'idle'"
      :data-stage="soldierPatrolState.stage"
      @click.stop="toggleSoldierPatrol"
    >{{ soldierPatrolState.stage === 'idle' ? '开始士兵巡走' : '停止士兵巡走' }}</button>
    <div class="soldier-patrol-status" role="status">{{ soldierPatrolStatus }}</div>
    <div v-if="soldierPatrolState.stage !== 'idle'" class="soldier-control-hint">第三人称跟随 · 点击画布后 WASD 接管移动 · Shift 奔跑 · 松键停止 · 鼠标旋转 / 滚轮缩放</div>
    <nav class="region-panel" aria-label="楼层与区域切换">
      <span class="region-title">楼层与区域</span>
      <button
        v-for="region in regionOptions"
        :key="region.value"
        type="button"
        :aria-pressed="selectedRegion === region.value"
        :disabled="!regionsReady"
        @click.stop="selectRegion(region.value)"
      >
        {{ region.label }}
      </button>
    </nav>
    <AlarmPanel :records="alarmRecords" @view="viewAlarm" @confirm="confirmAlarm" />
    <CameraMonitor
      v-if="isMonitorOpen && selectedCamera"
      :devices="devices"
      :selected-id="selectedCamera.id"
      :video-url="selectedVideoSource.url"
      :video-type="selectedVideoSource.type"
      :coverage="selectedCoverage"
      :coverage-visible="showCameraCoverage"
      @select="inspectCamera"
      @locate="inspectCamera(selectedCamera.id)"
      @source-change="updateCameraVideoSource"
      @coverage-change="updateCameraCoverage"
      @coverage-toggle="showCameraCoverage = $event"
      @close="isMonitorOpen = false"
    />
    <div v-if="activeAlert" class="alert-mask" @click.self="closeAlert">
      <section class="alert-card" role="alertdialog" aria-modal="true" aria-labelledby="alert-title">
        <button
          class="alert-close"
          type="button"
          :aria-label="activeAlert.status === 'confirmed' ? '关闭已确认记录' : '确认并关闭告警'"
          :title="activeAlert.status === 'confirmed' ? '关闭已确认记录' : '确认并关闭告警'"
          @click="closeAlert"
        >×</button>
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
          <p class="alert-badge">{{ activeAlert.status === 'confirmed' ? '已确认记录' : '实时告警' }} · {{ activeAlert.level }}</p>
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
            <div v-if="activeAlert.confirmedAt">
              <dt>确认时间</dt>
              <dd>{{ activeAlert.confirmedAt }}</dd>
            </div>
            <div v-if="activeAlert.note">
              <dt>处理备注</dt>
              <dd>{{ activeAlert.note }}</dd>
            </div>
          </dl>
          <label v-if="activeAlert.status !== 'confirmed'" class="alert-note">
            处理备注（选填）
            <textarea v-model="dispositionNote" maxlength="200" rows="2" placeholder="填写现场核查情况或处理说明" />
          </label>
          <div class="alert-actions">
            <button v-if="activeAlert.status !== 'confirmed'" class="alert-minimize" type="button" @click="hideAlert">收起详情</button>
            <button class="alert-minimize" type="button" @click="inspectCamera(activeAlert.id)">查看摄像机</button>
            <button class="alert-confirm" type="button" @click="closeAlert">{{ activeAlert.status === 'confirmed' ? '关闭记录' : '确认处理' }}</button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import AlertImage from './components/AlertImage.vue'
import AlarmPanel from './components/AlarmPanel.vue'
import CameraMonitor from './components/CameraMonitor.vue'
import { createCameraCoverage, disposeCameraCoverage, getCameraCoverage, type CameraCoverage, type CameraDevice, type CameraVideoType } from './cameraMonitoring'
import { alarmLevelLabels, formatAlarmTime, useAlarmQueue, type AlarmLevel, type AlarmRecord, type Device, type DeviceAlarm } from './useAlarmQueue'
import { loadDevices } from './data.js'
import useWebsocket from '@/hooks/useWebsocket'
import { StationSoldierPatrol, type SoldierPatrolState } from './stationSoldierPatrol'

type RegionKey = 'all' | 'hall' | 'platform' | 'exit1' | 'exit2' | 'exit3'

const regionOptions: Array<{ value: RegionKey; label: string }> = [
  { value: 'all', label: '全站' },
  { value: 'hall', label: '站厅层 B1' },
  { value: 'platform', label: '站台层 B2' },
  { value: 'exit1', label: 'Ⅰ号出入口' },
  { value: 'exit2', label: 'Ⅱ号出入口' },
  { value: 'exit3', label: 'Ⅲ号出入口' }
]
const selectedRegion = ref<RegionKey>('all')
const regionsReady = ref(false)
const soldierPatrolState = ref<SoldierPatrolState>({ ready: false, stage: 'idle', progress: 0, action: 'Idle', x: 0, z: 0 })
const soldierPatrolError = ref('')
const soldierPatrolStatus = computed(() => {
  if (soldierPatrolError.value) return soldierPatrolError.value
  if (!soldierPatrolState.value.ready) return '巡检士兵加载中…'
  if (soldierPatrolState.value.stage === 'manual') {
    const { action, x, z } = soldierPatrolState.value
    const actionLabels = { Idle: '待机', Walk: '行走', Run: '奔跑' }
    return `手动操控 · ${actionLabels[action]} · X ${x} / Z ${z}`
  }
  const labels = { idle: '士兵待机 · 5号相机至8号相机往返巡走', entering: '切换第三人称跟随视角…', outbound: '去程：5号 → 8号', turning: '已到达8号相机 · 转身中…', returning: '返程：8号 → 5号', exiting: '巡走结束 · 恢复观察视角…' }
  const { stage, progress } = soldierPatrolState.value
  return labels[stage] + (stage === 'outbound' || stage === 'returning' ? ` · ${progress}%` : '')
})

const viewerRef = ref<HTMLDivElement>()
const devices = loadDevices() as CameraDevice[]
const isMonitorOpen = ref(false)
const showCameraCoverage = ref(true)
const selectedCameraId = ref(devices[0]?.id ?? '')
const selectedCamera = computed(() => devices.find((device) => device.id === selectedCameraId.value))
const cameraVideoSources = ref<Record<string, { url: string; type: CameraVideoType }>>({})
const cameraCoverageSettings = ref<Record<string, CameraCoverage>>({})
const selectedVideoSource = computed<{ url: string; type: CameraVideoType }>(() => cameraVideoSources.value[selectedCameraId.value] ?? {
  url: typeof selectedCamera.value?.videoUrl === 'string' ? selectedCamera.value.videoUrl : '',
  type: selectedCamera.value?.videoType === 'hls' || selectedCamera.value?.videoType === 'file' ? selectedCamera.value.videoType : 'auto'
})
const selectedCoverage = computed(() => cameraCoverageSettings.value[selectedCameraId.value] ?? getCameraCoverage(selectedCamera.value?.coverage))
let refreshCameraCoverage: (() => void) | undefined
let clearCameraMonitoring: (() => void) | undefined
const inspectCamera = (id: string) => {
  const device = devices.find((item) => item.id === id)
  if (!device || !regionsReady.value) return
  stopInspection?.()
  hideAlert()
  selectedCameraId.value = id
  isMonitorOpen.value = true
  focusAlarmDevice?.(device)
}
const toggleCameraMonitor = () => {
  if (isMonitorOpen.value) isMonitorOpen.value = false
  else if (selectedCamera.value) inspectCamera(selectedCamera.value.id)
}
const updateCameraVideoSource = (source: { url: string; type: CameraVideoType }) => {
  cameraVideoSources.value[selectedCameraId.value] = source
}
const updateCameraCoverage = (coverage: CameraCoverage) => {
  cameraCoverageSettings.value[selectedCameraId.value] = getCameraCoverage(coverage)
}
watch([isMonitorOpen, showCameraCoverage, selectedCameraId, selectedCoverage], () => refreshCameraCoverage?.())
const alarmQueue = useAlarmQueue()
const { records: alarmRecords, currentAlarm, pendingAlarms } = alarmQueue
const detailAlarmId = ref<string | null>(null)
const dispositionNote = ref('')
const activeAlert = computed(() => {
  const alarm = alarmRecords.value.find((record) => record.id === detailAlarmId.value)
  console.log("🚀 ~ alarm:", alarm)
  if (!alarm) return null
  return {
    id: alarm.device.id,
    name: alarm.device.name,
    floor: alarm.device.floor === 'hall' ? '站厅层（B1）' : '站台层（B2）',
    location: alarm.location,
    occurredAt: formatAlarmTime(alarm.occurredAt),
    images: alarm.images,
    level: alarmLevelLabels[alarm.level],
    status: alarm.status,
    confirmedAt: alarm.confirmedAt ? formatAlarmTime(alarm.confirmedAt) : undefined,
    note: alarm.note
  }
})
const isInspecting = ref(false)
const isTrainPlaying = ref(true)
const selectedImageIndex = ref(0)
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
let switchRegion: ((region: RegionKey) => void) | undefined
let stationSoldier: StationSoldierPatrol | undefined
let soldierPatrolToggle: (() => void) | undefined

const showOverview = () => {
  selectRegion('all')
}
const selectRegion = (region: RegionKey) => switchRegion?.(region)
const toggleInspection = () => inspectionToggle?.()
const toggleSoldierPatrol = () => soldierPatrolToggle?.()
const displayAlarm = (alarm: AlarmRecord) => {
  selectedImageIndex.value = 0
  dispositionNote.value = ''
  detailAlarmId.value = alarm.id
}
const activateCurrentAlarm = () => {
  const alarm = currentAlarm.value
  if (!alarm) return
  stopInspection?.()
  focusAlarmDevice?.(alarm.device)
  displayAlarm(alarm)
}
const hideAlert = () => {
  detailAlarmId.value = null
}
const confirmAlarm = (id: string, note = '') => {
  const record = alarmRecords.value.find((alarm) => alarm.id === id)
  if (!record || record.status === 'confirmed') return
  const previousId = currentAlarm.value?.id
  restoreDeviceAlarm?.(record.device)
  alarmQueue.confirm(id, note)
  if (detailAlarmId.value === id) hideAlert()
  if (previousId !== currentAlarm.value?.id) activateCurrentAlarm()
}
const closeAlert = () => {
  if (!detailAlarmId.value) return
  if (activeAlert.value?.status === 'confirmed') hideAlert()
  else confirmAlarm(detailAlarmId.value, dispositionNote.value)
}
const viewAlarm = (id: string) => {
  const record = alarmRecords.value.find((alarm) => alarm.id === id)
  if (!record) return
  if (record.status === 'confirmed') {
    stopInspection?.()
    focusAlarmDevice?.(record.device)
    displayAlarm(record)
  } else {
    alarmQueue.select(id)
    activateCurrentAlarm()
  }
}
const receiveAlarmMessage = (message: string) => {
  try {
    const payload = JSON.parse(message)
    console.log("🚀 ~ receiveAlarmMessage ~ payload:", payload)
    if (payload?.type !== 'alarm') return
    if (typeof payload.deviceCode !== 'string' || !payload.deviceCode.trim() || typeof payload.location !== 'string' || !payload.location.trim() || typeof payload.occurredAt !== 'string' || !Number.isFinite(Date.parse(payload.occurredAt)) || !Array.isArray(payload.images) || !payload.images.every((image: unknown) => typeof image === 'string' && image.trim().length > 0)) return
    const device = devices.find((item) => item.alarmDeviceCode === payload.deviceCode)
    if (!device) {
      if (import.meta.env.DEV) console.warn('未匹配的告警设备编码：', payload.deviceCode)
      return
    }
    const level: AlarmLevel | undefined = ['critical', 'warning', 'info'].includes(payload.level) ? payload.level : undefined
    queueDeviceAlert?.(device, { location: payload.location, occurredAt: payload.occurredAt, images: payload.images, level })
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
  const deviceLabels: Array<{ floor: string; label: CSS2DObject; marker: THREE.Group }> = []
  let cameraCoverageObject: THREE.Group | undefined
  let applySceneRegion: ((region: RegionKey) => void) | undefined
  let visibleLabelFloor: string | undefined
  let inspectionSegmentIndex = 0
  let inspectionSegmentElapsed = 0
  const inspectionSegmentDuration = 6

  const updateDeviceVisibility = () => {
    deviceLabels.forEach((deviceLabel) => {
      const inRegion = selectedRegion.value === 'all' || selectedRegion.value === deviceLabel.floor
      deviceLabel.marker.visible = inRegion
      deviceLabel.label.visible = inRegion && (!visibleLabelFloor || deviceLabel.floor === visibleLabelFloor)
    })
    if (cameraCoverageObject) {
      cameraCoverageObject.visible = isMonitorOpen.value && showCameraCoverage.value && !isInspecting.value
        && (selectedRegion.value === 'all' || selectedRegion.value === selectedCamera.value?.floor)
    }
    if (stationSoldier) stationSoldier.root.visible = selectedRegion.value === 'all' || selectedRegion.value === 'platform'
  }
  const setVisibleLabelFloor = (floor?: string) => {
    visibleLabelFloor = floor
    updateDeviceVisibility()
  }

  const stopTour = () => {
    stationSoldier?.cancel()
    isInspecting.value = false
    inspectionSegmentElapsed = 0
    setVisibleLabelFloor()
  }
  const startTour = () => {
    const firstKeyframe = inspectionKeyframes[0]
    if (!firstKeyframe || !controls) return

    stationSoldier?.cancel()
    isMonitorOpen.value = false
    applySceneRegion?.('all')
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
    stationSoldier?.cancel()
    const device = marker.userData.device as Device
    selectedCameraId.value = device.id
    if (selectedRegion.value !== 'all' && selectedRegion.value !== device.floor) {
      applySceneRegion?.(device.floor === 'hall' ? 'hall' : 'platform')
    }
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
    // 士兵跟随模式中的鼠标操作由巡走控制器处理，不取消跟随。
    if (stationSoldier && stationSoldier.stage !== 'idle') return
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
  clearCameraMonitoring = () => {
    if (cameraCoverageObject) disposeCameraCoverage(cameraCoverageObject)
    cameraCoverageObject = undefined
  }
  refreshCameraCoverage = () => {
    clearCameraMonitoring?.()
    const marker = deviceMarkers.get(selectedCameraId.value)
    if (!marker || !isMonitorOpen.value || !showCameraCoverage.value) return

    cameraCoverageObject = createCameraCoverage(selectedCoverage.value)
    marker.updateWorldMatrix(true, false)
    // 视锥顶点从镜头前端出发，随设备的楼层位移与镜头朝向一起变换。
    cameraCoverageObject.position.copy(marker.localToWorld(new THREE.Vector3(0, 0.55, 0.52)))
    cameraCoverageObject.quaternion.copy(marker.getWorldQuaternion(new THREE.Quaternion()))
    modelScene.add(cameraCoverageObject)
    updateDeviceVisibility()
  }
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
    const previousId = currentAlarm.value?.id
    const record = alarmQueue.enqueue({ device, ...alarm })
    activateDeviceAlarm?.(device)
    if (previousId !== currentAlarm.value?.id) activateCurrentAlarm()
    else if (detailAlarmId.value === record.id) selectedImageIndex.value = 0
  }
  deviceClickHandler = (event) => {
    if (!renderer) return

    const rect = renderer.domElement.getBoundingClientRect()
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    )
    raycaster.setFromCamera(pointer, camera)

    const pickableDevices = new Set(Array.from(deviceMarkers.values()).filter((marker) => marker.visible))
    const marker = raycaster
      .intersectObjects(Array.from(pickableDevices), true)
      .map(({ object }) => {
        let parent: THREE.Object3D | null = object
        while (parent && !pickableDevices.has(parent as THREE.Group)) parent = parent.parent
        return parent as THREE.Group | null
      })
      .find((device): device is THREE.Group => Boolean(device && pickableDevices.has(device)))
    const device = marker?.userData.device as Device | undefined
    if (!marker || !device) return

    if (!alarmDevices.has(marker)) {
      inspectCamera(device.id)
      return
    }
    const record = alarmRecords.value.find((alarm) => alarm.device.id === device.id && alarm.status !== 'confirmed')
    if (record) viewAlarm(record.id)
    else queueDeviceAlert?.(device, { location: device.name, occurredAt: new Date().toISOString(), images: [] })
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

        // 按摄像机实体生成点击包围盒，每侧只额外留 0.05 个单位。
        const hitBounds = new THREE.Box3().setFromObject(deviceMarker).expandByScalar(0.05)
        const hitSize = hitBounds.getSize(new THREE.Vector3())
        const hitArea = new THREE.Mesh(
          new THREE.BoxGeometry(hitSize.x, hitSize.y, hitSize.z),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
        )
        hitArea.position.copy(hitBounds.getCenter(new THREE.Vector3()))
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
        deviceLabels.push({ floor: device.floor, label: deviceLabel, marker: deviceMarker })

        const materials = [body.material, lens.material]
        deviceMaterials.set(deviceMarker, materials.map((material) => ({
          material,
          color: material.color.getHex(),
          emissive: material.emissive.getHex(),
          emissiveIntensity: material.emissiveIntensity
        })))
        labelElement.addEventListener('click', () => {
          const record = alarmRecords.value.find((alarm) => alarm.device.id === device.id && alarm.status !== 'confirmed')
          if (record) viewAlarm(record.id)
          else queueDeviceAlert?.(device, { location: device.name, occurredAt: new Date().toISOString(), images: [] })
        })
        if (pendingAlarms.value.some((alarm) => alarm.device.id === device.id) || currentAlarm.value?.device.id === device.id) triggerDeviceAlarm(deviceMarker)
      })
      const activeMarker = currentAlarm.value ? deviceMarkers.get(currentAlarm.value.device.id) : undefined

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

      const exitNames: Record<string, RegionKey> = {
        'EXIT_I_共用定位_地面标高假定': 'exit1',
        'EXIT_II_共用定位_地面标高假定': 'exit2',
        'EXIT_III_共用定位_地面标高假定': 'exit3'
      }
      const regionObjects = new Map<RegionKey, THREE.Object3D[]>(
        regionOptions.map(({ value }) => [value, []])
      )
      model.children.forEach((object) => {
        regionObjects.get('all')?.push(object)
        const exitRegion = exitNames[object.name]
        if (exitRegion) {
          regionObjects.get(exitRegion)?.push(object)
          regionObjects.get('hall')?.push(object)
        } else if (object.name.startsWith('B1_')) {
          regionObjects.get('hall')?.push(object)
        } else if (object.name.startsWith('B2_') || lowerFloorNodeNames.has(object.name)) {
          regionObjects.get('platform')?.push(object)
        }
      })

      const frameRegion = (region: RegionKey) => {
        const regionBounds = new THREE.Box3()
        regionObjects.get(region)?.forEach((object) => {
          // 列车动画会驶出车站，取景范围以固定建筑与轨道为准。
          if (!trainControllerNames.includes(object.name)) {
            regionBounds.union(new THREE.Box3().setFromObject(object))
          }
        })
        if (regionBounds.isEmpty()) return

        const target = regionBounds.getCenter(new THREE.Vector3())
        const direction = new THREE.Vector3(0.22, 0.52, 1).normalize()
        const right = new THREE.Vector3().crossVectors(camera.up, direction).normalize()
        const up = new THREE.Vector3().crossVectors(direction, right).normalize()
        const tanVertical = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
        // 为右侧区域面板预留空间，避免取景后的模型端部被覆盖。
        const horizontalSpace = Math.max(0.4, 1 - 312 / container.clientWidth)
        const tanHorizontal = tanVertical * camera.aspect * horizontalSpace
        let distance = controls?.minDistance ?? 8
        for (const x of [regionBounds.min.x, regionBounds.max.x]) {
          for (const y of [regionBounds.min.y, regionBounds.max.y]) {
            for (const z of [regionBounds.min.z, regionBounds.max.z]) {
              const corner = new THREE.Vector3(x, y, z).sub(target)
              const depth = corner.dot(direction)
              distance = Math.max(
                distance,
                depth + Math.abs(corner.dot(right)) / tanHorizontal,
                depth + Math.abs(corner.dot(up)) / tanVertical
              )
            }
          }
        }
        cameraLookTarget = target
        cameraPositionTarget = target.clone().addScaledVector(direction, distance * 1.1)
      }
      applySceneRegion = (region) => {
        selectedRegion.value = region
        const visibleObjects = new Set(regionObjects.get(region))
        model.children.forEach((object) => {
          object.visible = visibleObjects.has(object)
        })
        updateDeviceVisibility()
      }
      switchRegion = (region) => {
        stopTour()
        isMonitorOpen.value = false
        applySceneRegion?.(region)
        if (region === 'all') {
          resetOverview?.()
        } else {
          frameRegion(region)
        }
      }
      regionsReady.value = true
      refreshCameraCoverage?.()
      const camera5 = devices.find((device) => device.id === 'CAM-05')
      const camera8 = devices.find((device) => device.id === 'CAM-08')
      if (camera5 && camera8 && controls && renderer) {
        stationSoldier = new StationSoldierPatrol(modelScene, camera, controls, renderer.domElement, (state) => {
          soldierPatrolState.value = state
          updateDeviceVisibility()
        }, (message) => { soldierPatrolError.value = message })
        const soldierUrl = new URL('../../assets/3d/models/Soldier.glb', import.meta.url).href
        void stationSoldier.load(soldierUrl, model,
          getDeviceScenePosition(camera5.position, camera5.floor),
          getDeviceScenePosition(camera8.position, camera8.floor))
        soldierPatrolToggle = () => {
          if (!stationSoldier?.ready) return
          if (stationSoldier.stage !== 'idle') {
            stationSoldier.requestStop()
            return
          }
          stopTour()
          hideAlert()
          isMonitorOpen.value = false
          cameraPositionTarget = undefined
          cameraLookTarget = undefined
          applySceneRegion?.('platform')
          setVisibleLabelFloor('platform')
          stationSoldier.start()
        }
      } else {
        soldierPatrolError.value = '缺少5号或8号摄像机配置，无法启动士兵巡走'
      }
      // 加载期间到达的告警仍需在初始化完成后显示对应楼层。
      if (activeMarker) focusDevice(activeMarker)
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
    if (isTrainPlaying.value) animationMixer?.update(delta)
    const soldierOwnsCamera = stationSoldier?.update(delta) ?? false
    if (!soldierOwnsCamera && isInspecting.value && inspectionKeyframes.length > 1 && controls) {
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
    } else if (!soldierOwnsCamera && cameraPositionTarget && cameraLookTarget && controls) {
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
    if (!soldierOwnsCamera) controls?.update()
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
  stationSoldier?.dispose()
  stationSoldier = undefined
  soldierPatrolToggle = undefined
  clearCameraMonitoring?.()
  clearCameraMonitoring = undefined
  refreshCameraCoverage = undefined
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
  switchRegion = undefined
  regionsReady.value = false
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

  .overview-button,
  .train-button,
  .monitor-button,
  .soldier-patrol-button {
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

  .train-button {
    right: 216px;
  }

  .monitor-button {
    right: 316px;

    &[aria-expanded='true'] { background: rgb(56 201 255 / 20%); }
    &:disabled { opacity: 0.5; cursor: wait; }
  }

  .soldier-patrol-button {
    right: 430px;

    &[aria-pressed='true'] { border-color: @alert-color; background: rgb(255 77 79 / 18%); }
    &:disabled { opacity: 0.5; cursor: wait; }
  }

  .soldier-patrol-status {
    position: absolute;
    bottom: 16px;
    left: 50%;
    z-index: 2;
    max-width: calc(100% - 32px);
    padding: 7px 12px;
    border: 1px solid rgb(56 201 255 / 35%);
    border-radius: 4px;
    background: @label-background;
    color: @text-color;
    font-size: 12px;
    text-align: center;
    pointer-events: none;
    transform: translateX(-50%);
  }

  .soldier-control-hint {
    position: absolute;
    bottom: 58px;
    left: 50%;
    z-index: 2;
    max-width: calc(100% - 32px);
    padding: 6px 10px;
    border-radius: 4px;
    background: @label-background;
    color: @text-color;
    font-size: 12px;
    text-align: center;
    pointer-events: none;
    transform: translateX(-50%);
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

  .region-panel {
    position: absolute;
    top: 64px;
    right: 16px;
    z-index: 2;
    display: grid;
    gap: 6px;
    width: 132px;
    padding: 12px;
    border: 1px solid rgb(56 201 255 / 35%);
    border-radius: 6px;
    background: @label-background;
    color: @text-color;

    .region-title {
      margin-bottom: 4px;
      font-size: 13px;
    }

    button {
      padding: 7px 8px;
      border: 1px solid transparent;
      border-radius: 4px;
      background: rgb(56 201 255 / 6%);
      color: @text-color;
      cursor: pointer;

      &:hover,
      &[aria-pressed='true'] {
        border-color: @accent-color;
        background: rgb(56 201 255 / 20%);
      }

      &:disabled {
        opacity: 0.5;
        cursor: wait;
      }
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
      max-height: 100%;
      overflow: auto;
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
        overflow-wrap: anywhere;
      }
    }

    .alert-note {
      display: grid;
      gap: 8px;
      margin-top: 16px;
      color: #a9c9e8;
      font-size: 13px;

      textarea {
        width: 100%;
        padding: 8px;
        border: 1px solid rgb(143 189 229 / 35%);
        border-radius: 4px;
        background: #071322;
        color: @text-color;
        resize: vertical;
      }
    }

    .alert-actions {
      display: flex;
      gap: 10px;
      margin-top: 20px;
    }

    .alert-minimize {
      flex: 1;
      padding: 9px;
      border: 1px solid @accent-color;
      border-radius: 5px;
      background: transparent;
      color: @text-color;
      cursor: pointer;
    }

    .alert-confirm {
      flex: 1;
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
