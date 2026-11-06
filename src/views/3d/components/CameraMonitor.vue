<template>
  <section class="camera-monitor" aria-label="摄像机监控面板">
    <header>
      <h2>摄像机监控</h2>
      <button class="close-button" type="button" aria-label="关闭摄像机监控" @click="$emit('close')">×</button>
    </header>
    <div class="monitor-content">
      <label class="device-picker">
        选择摄像机
        <select :value="selectedId" @change="selectDevice">
          <option v-for="device in devices" :key="device.id" :value="device.id">{{ device.id }} {{ device.name }}</option>
        </select>
      </label>
      <p class="device-location">{{ selectedDevice?.floor === 'hall' ? '站厅层 B1' : '站台层 B2' }} · {{ selectedDevice?.name }}</p>
      <CameraVideoPlayer :key="selectedId" :url="videoUrl" :video-type="videoType" />
      <form class="source-form" @submit.prevent="connectSource">
        <label>
          视频地址
          <input v-model="draftUrl" type="text" placeholder="https://…/index.m3u8 或 /videos/cam01.mp4" autocomplete="off" spellcheck="false" />
        </label>
        <div class="source-actions">
          <select v-model="draftType" aria-label="视频格式">
            <option value="auto">自动识别</option>
            <option value="file">MP4 / WebM</option>
            <option value="hls">HLS</option>
          </select>
          <button type="submit">{{ draftUrl.trim() ? '连接视频' : '清除视频源' }}</button>
        </div>
        <p v-if="sourceError" class="source-error" role="alert">{{ sourceError }}</p>
        <p class="hint">临时地址仅在本次页面内生效；固定地址可配置到设备数据。</p>
      </form>
      <div class="coverage-heading">
        <label><input type="checkbox" :checked="coverageVisible" @change="toggleCoverage" />显示覆盖范围</label>
        <span class="parameter-badge">{{ coverage.estimated ? '示意参数' : '设备参数' }}</span>
      </div>
      <label class="range-setting">
        <span>水平视场角 <output>{{ coverage.horizontalFov }}°</output></span>
        <input type="range" aria-label="水平视场角" min="10" max="140" step="1" :value="coverage.horizontalFov" @input="updateCoverage('horizontalFov', $event)" />
      </label>
      <label class="range-setting">
        <span>监控距离 <output>{{ coverage.distance }} 模型单位</output></span>
        <input type="range" aria-label="监控距离" min="1" max="100" step="1" :value="coverage.distance" @input="updateCoverage('distance', $event)" />
      </label>
      <p class="hint">视锥按镜头朝向和 {{ coverage.aspect.toFixed(2) }}:1 画幅比例绘制，不计算墙体遮挡；示意参数不代表真实有效监控范围。</p>
      <button class="locate-button" type="button" @click="$emit('locate')">定位摄像机</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import CameraVideoPlayer from './CameraVideoPlayer.vue'
import { isSupportedVideoUrl, type CameraCoverage, type CameraDevice, type CameraVideoType } from '../cameraMonitoring'

const props = defineProps<{
  devices: CameraDevice[]
  selectedId: string
  videoUrl: string
  videoType: CameraVideoType
  coverage: CameraCoverage
  coverageVisible: boolean
}>()
const emit = defineEmits<{
  (event: 'select', id: string): void
  (event: 'source-change', source: { url: string; type: CameraVideoType }): void
  (event: 'coverage-change', coverage: CameraCoverage): void
  (event: 'coverage-toggle', visible: boolean): void
  (event: 'locate'): void
  (event: 'close'): void
}>()
const selectedDevice = computed(() => props.devices.find((device) => device.id === props.selectedId))
const draftUrl = ref(props.videoUrl)
const draftType = ref<CameraVideoType>(props.videoType)
const sourceError = ref('')
watch(() => [props.selectedId, props.videoUrl, props.videoType], () => {
  draftUrl.value = props.videoUrl
  draftType.value = props.videoType
  sourceError.value = ''
})
const selectDevice = (event: Event) => emit('select', (event.target as HTMLSelectElement).value)
const toggleCoverage = (event: Event) => emit('coverage-toggle', (event.target as HTMLInputElement).checked)
const updateCoverage = (key: 'horizontalFov' | 'distance', event: Event) => {
  const value = Number((event.target as HTMLInputElement).value)
  emit('coverage-change', { ...props.coverage, [key]: value, estimated: true })
}
const connectSource = () => {
  const url = draftUrl.value.trim()
  if (!isSupportedVideoUrl(url)) {
    sourceError.value = '请输入 HTTP(S) 或站内视频路径；RTSP 需要先转换为 HLS。'
    return
  }
  sourceError.value = ''
  emit('source-change', { url, type: draftType.value })
}
</script>

<style scoped lang="less">
@accent: #38c9ff;
.camera-monitor {
  position: absolute;
  top: 64px;
  right: 164px;
  z-index: 4;
  display: flex;
  flex-direction: column;
  width: min(360px, calc(100% - 32px));
  max-height: calc(100% - 80px);
  overflow: hidden;
  border: 1px solid rgb(56 201 255 / 45%);
  border-radius: 8px;
  background: rgb(2 18 35 / 96%);
  color: #e6f7ff;

  header { display: flex; flex-shrink: 0; align-items: center; justify-content: space-between; padding: 10px 14px; background: rgb(56 201 255 / 8%); }
  h2 { margin: 0; color: inherit; font-size: 14px; }
  button { padding: 6px 10px; border: 1px solid rgb(56 201 255 / 45%); border-radius: 4px; background: rgb(56 201 255 / 12%); color: inherit; cursor: pointer; }
  .close-button { padding: 0 4px; border: 0; background: transparent; font-size: 24px; line-height: 1; }
  .monitor-content { min-height: 0; padding: 12px; overflow-y: auto; overscroll-behavior: contain; }
  label { display: grid; gap: 6px; font-size: 12px; }
  input[type='text'], select { min-width: 0; width: 100%; padding: 7px; border: 1px solid rgb(143 189 229 / 35%); border-radius: 4px; background: #071322; color: inherit; }
  .device-location { margin: 8px 0; color: #a9c9e8; font-size: 12px; }
  .source-form { margin-top: 12px; }
  .source-actions { display: flex; gap: 8px; margin-top: 8px; select { flex: 1; } button { flex-shrink: 0; } }
  .hint { margin: 8px 0 12px; color: #8baac4; font-size: 11px; line-height: 1.6; }
  .source-error { margin: 8px 0; color: #ffb3b3; font-size: 12px; }
  .coverage-heading { display: flex; align-items: center; justify-content: space-between; padding-top: 12px; border-top: 1px solid rgb(143 189 229 / 20%); label { display: flex; align-items: center; gap: 6px; } }
  .parameter-badge { padding: 2px 6px; border-radius: 3px; background: rgb(250 173 20 / 15%); color: #ffd278; font-size: 11px; }
  .range-setting { margin-top: 12px; span { display: flex; justify-content: space-between; } output { color: @accent; } input { width: 100%; accent-color: @accent; } }
  .locate-button { width: 100%; }
  button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid @accent; outline-offset: 2px; }
}
@media (max-width: 900px) {
  .camera-monitor { right: 16px; }
}
</style>
