export const CAMERAS = [
  { id: 'CAM-01', alarmDeviceCode: 'C13BE1A94C29CBFA', name: '西侧设备区', floor: 'hall', position: [-58, 8.5, 2], look: [-42, 6, 0] },
  { id: 'CAM-02', alarmDeviceCode: 'AA90DD71F8B063A4', name: 'Ⅰ号口安检区', floor: 'hall', position: [-18, 8.5, 8], look: [-11, 6, 0] },
  { id: 'CAM-03', alarmDeviceCode: '0DC26B837DCEFA85', name: '东侧闸机区', floor: 'hall', position: [27, 8.5, 7], look: [34, 6, -2] },
  { id: 'CAM-04', alarmDeviceCode: 'BDC4E99AEA59A502', name: 'Ⅲ号出入口', floor: 'hall', position: [49, 8.5, -7], look: [37, 6, -13] },
  { id: 'CAM-05', alarmDeviceCode: '5A72C2ABB66625C8', name: '上行站台西端', floor: 'platform', position: [-39, 3.2, 4.5], look: [-23, 1, 5.8] },
  { id: 'CAM-06', alarmDeviceCode: '2C104D61EBFFA674', name: '站台扶梯区', floor: 'platform', position: [-6, 3.6, 3.5], look: [-13, 2, 1] },
  { id: 'CAM-07', alarmDeviceCode: '24C4635AF163151C', name: '下行站台中段', floor: 'platform', position: [29, 3.2, -4.5], look: [42, 1, -5.8] },
  { id: 'CAM-08', alarmDeviceCode: '1958B2DFDA006904', name: '站台东端', floor: 'platform', position: [58, 3.2, 4.5], look: [43, 1, 5.8] }
].map(camera => ({
  videoUrl: '',
  videoType: 'auto',
  coverage: { horizontalFov: 70, distance: 20, aspect: 16 / 9, estimated: true },
  ...camera
}))

const DEVICE_KEY = 'xiangwang-camera-devices'

export function validDevice(c) {
  const vec = v => Array.isArray(v) && v.length === 3 && v.every(n => Number.isFinite(n) && Math.abs(n) <= 1000)
  return c && c.type === 'camera' && /^CAM-\d{2,6}$/.test(c.id)
    && typeof c.name === 'string' && c.name.trim().length > 0 && c.name.length <= 40
    && ['hall', 'platform'].includes(c.floor) && vec(c.position) && vec(c.look)
    && c.position.some((v, i) => Math.abs(v - c.look[i]) > .01)
    && (c.videoUrl === undefined || typeof c.videoUrl === 'string')
    && (c.videoType === undefined || ['auto', 'file', 'hls'].includes(c.videoType))
    && (c.coverage === undefined || (c.coverage && typeof c.coverage === 'object' && !Array.isArray(c.coverage)))
}

export function loadDevices() {
  const defaults = new Map(CAMERAS.map(camera => [camera.id, camera]))
  try {
    const saved = JSON.parse(localStorage.getItem(DEVICE_KEY))
    if (Array.isArray(saved) && saved.length <= 200 && saved.every(validDevice) && new Set(saved.map(c => c.id)).size === saved.length) {
      return saved.map(camera => ({ ...structuredClone(defaults.get(camera.id) ?? {}), ...camera, alarmDeviceCode: defaults.get(camera.id)?.alarmDeviceCode }))
    }
  } catch { /* 缓存不可用时使用内置设备配置。 */ }
  return CAMERAS.map(c => ({ ...structuredClone(c), type: 'camera' }))
}
