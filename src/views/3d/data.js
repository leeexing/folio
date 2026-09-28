export const CAMERAS = [
  { id: 'CAM-01', name: '西侧设备区', floor: 'hall', position: [-58, 8.5, 2], look: [-42, 6, 0] },
  { id: 'CAM-02', name: 'Ⅰ号口安检区', floor: 'hall', position: [-18, 8.5, 8], look: [-11, 6, 0] },
  { id: 'CAM-03', name: '东侧闸机区', floor: 'hall', position: [27, 8.5, 7], look: [34, 6, -2] },
  { id: 'CAM-04', name: 'Ⅲ号出入口', floor: 'hall', position: [49, 8.5, -7], look: [37, 6, -13] },
  { id: 'CAM-05', name: '上行站台西端', floor: 'platform', position: [-39, 3.2, 4.5], look: [-23, 1, 5.8] },
  { id: 'CAM-06', name: '站台扶梯区', floor: 'platform', position: [-6, 3.6, 3.5], look: [-13, 2, 1] },
  { id: 'CAM-07', name: '下行站台中段', floor: 'platform', position: [29, 3.2, -4.5], look: [42, 1, -5.8] },
  { id: 'CAM-08', name: '站台东端', floor: 'platform', position: [58, 3.2, 4.5], look: [43, 1, 5.8] }
];

export function validDevice(c) {
  const vec = v => Array.isArray(v) && v.length === 3 && v.every(n => Number.isFinite(n) && Math.abs(n) <= 1000);
  return c && c.type === 'camera' && /^CAM-\d{2,6}$/.test(c.id) && typeof c.name === 'string' && c.name.trim().length > 0 && c.name.length <= 40 && ['hall', 'platform'].includes(c.floor) && vec(c.position) && vec(c.look) && c.position.some((v, i) => Math.abs(v - c.look[i]) > .01);
}

export function loadDevices() {
  try { const saved = JSON.parse(localStorage.getItem(DEVICE_KEY)); if (Array.isArray(saved) && saved.length <= 200 && saved.every(validDevice) && new Set(saved.map(c => c.id)).size === saved.length) return saved; } catch { }
  return CAMERAS.map(c => ({ ...structuredClone(c), type: 'camera' }));
}