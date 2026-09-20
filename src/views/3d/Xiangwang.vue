<template>
  <div ref="viewerRef" class="model-viewer" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const viewerRef = ref<HTMLDivElement>()

let renderer: THREE.WebGLRenderer | undefined
let controls: OrbitControls | undefined
let resizeObserver: ResizeObserver | undefined
let animationFrameId: number | undefined
let scene: THREE.Scene | undefined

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
}

onMounted(() => {
  const container = viewerRef.value
  if (!container) return

  const modelScene = new THREE.Scene()
  scene = modelScene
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

  controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(1, 12, 0);
  controls.enableDamping = true;
  controls.dampingFactor = .08;
  controls.minDistance = 8;
  controls.maxDistance = 900;
  controls.maxPolarAngle = Math.PI * .49;
  controls.autoRotateSpeed = .6;

  // modelScene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2))
  // const directionalLight = new THREE.DirectionalLight(0xffffff, 3)
  // directionalLight.position.set(5, 10, 7.5)
  // modelScene.add(directionalLight)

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
  // stage.rotation.x = -Math.PI / 2 // 默认平面是竖直的，将它绕 X 轴旋转 90°使其水平
  // stage.position.y = -2 // 并下移到模型下方
  // scene.add(stage)

  // 创建半透明网格辅助线，尺寸为 650、分为 130 格，略高于地面以避免两个平面重叠产生闪烁
  const grid=new THREE.GridHelper(650,130,0x19384c,0x112c40)
  grid.position.y=-1.98
  grid.material.transparent=true
  grid.material.opacity=.38
  scene.add(grid)


  const loader = new GLTFLoader()
  const modelUrl = new URL('../../assets/3d/station.glb', import.meta.url).href
  loader.load(
    modelUrl,
    ({ scene: model }) => {
      const bounds = new THREE.Box3().setFromObject(model)
      const center = bounds.getCenter(new THREE.Vector3())
      const size = bounds.getSize(new THREE.Vector3())
      const maxDimension = Math.max(size.x, size.y, size.z)

      model.position.sub(center)
      scene?.add(model)

      const distance = maxDimension / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
      camera.position.set(distance, distance * 0.6, distance)
      camera.near = Math.max(distance / 100, 0.01)
      camera.far = distance * 100
      camera.updateProjectionMatrix()
      controls?.target.set(0, 0, 0)
      controls?.update()
    },
    undefined,
    (error) => console.error('模型加载失败：', error)
  )

  resizeObserver = new ResizeObserver(() => resizeRenderer(camera))
  resizeObserver.observe(container)
  resizeRenderer(camera)

  const animate = () => {
    animationFrameId = requestAnimationFrame(animate)
    controls?.update()
    renderer?.render(modelScene, camera)
  }
  animate()
})

onBeforeUnmount(() => {
  if (animationFrameId !== undefined) cancelAnimationFrame(animationFrameId)
  resizeObserver?.disconnect()
  controls?.dispose()
  scene?.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    object.geometry.dispose()
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    materials.forEach(disposeMaterial)
  })
  renderer?.dispose()
  renderer?.domElement.remove()
})
</script>

<style scoped>
.model-viewer {
  width: 100%;
  height: 100%;
  min-height: 600px;
  overflow: hidden;
}

.model-viewer :deep(canvas) {
  display: block;
}
</style>
