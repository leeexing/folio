<template>
  <div class="camera-video-player" :data-state="status">
    <video
      v-show="url && status !== 'error'"
      ref="videoRef"
      controls
      autoplay
      muted
      playsinline
      preload="metadata"
      aria-label="摄像机视频画面"
      @playing="status = 'playing'"
      @waiting="status = 'loading'"
      @pause="onPause"
      @error="onMediaError"
    />
    <div v-if="!url || status === 'error'" class="video-empty" role="status">
      <strong>{{ url ? '视频暂不可用' : '未配置视频源' }}</strong>
      <span>{{ errorMessage || '填写设备的视频地址后连接，支持 MP4、WebM 与 HLS。' }}</span>
      <button v-if="url" type="button" @click="connect">重新连接</button>
    </div>
    <span v-else class="video-status" aria-live="polite">{{ statusLabels[status] }}</span>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type Hls from 'hls.js'
import { isSupportedVideoUrl, type CameraVideoType } from '../cameraMonitoring'

const props = defineProps<{ url: string; videoType: CameraVideoType }>()
const videoRef = ref<HTMLVideoElement>()
const status = ref<'empty' | 'loading' | 'playing' | 'paused' | 'error'>('empty')
const errorMessage = ref('')
const statusLabels = { empty: '未连接', loading: '视频加载中…', playing: '播放中', paused: '已暂停，可点击播放继续', error: '连接失败' }
let hls: Hls | undefined
let loadVersion = 0

const clearMedia = () => {
  hls?.destroy()
  hls = undefined
  const video = videoRef.value
  if (!video) return
  video.pause()
  video.removeAttribute('src')
  video.load()
}
const fail = (message: string) => {
  status.value = 'error'
  errorMessage.value = message
  hls?.destroy()
  hls = undefined
}
const onPause = () => {
  if (status.value === 'playing') status.value = 'paused'
}
const onMediaError = () => {
  if (props.url && videoRef.value?.getAttribute('src')) {
    fail('请检查视频地址、服务器访问权限或浏览器支持的视频编码。')
  }
}

const connect = async () => {
  const version = ++loadVersion
  clearMedia()
  errorMessage.value = ''
  if (!props.url) {
    status.value = 'empty'
    return
  }
  if (!isSupportedVideoUrl(props.url)) {
    fail('请使用 HTTP(S) 视频地址；RTSP 需由视频网关转换为 HLS 后接入。')
    return
  }
  status.value = 'loading'
  await nextTick()
  const video = videoRef.value
  if (!video || version !== loadVersion) return
  const play = async () => {
    try {
      await video.play()
    } catch (error) {
      if (version !== loadVersion || status.value === 'error') return
      if (error instanceof Error && error.name === 'NotAllowedError') status.value = 'paused'
      else if (!(error instanceof Error && error.name === 'AbortError')) onMediaError()
    }
  }
  const isHls = props.videoType === 'hls' || (props.videoType === 'auto' && /\.m3u8(?:[?#]|$)/i.test(props.url))
  if (!isHls || video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = props.url
    void play()
    return
  }
  try {
    const { default: HlsPlayer } = await import('hls.js')
    if (version !== loadVersion) return
    if (!HlsPlayer.isSupported()) {
      fail('当前浏览器不支持此 HLS 视频，请尝试其他浏览器或普通视频地址。')
      return
    }
    hls = new HlsPlayer()
    hls.on(HlsPlayer.Events.ERROR, (_event, data) => {
      if (version === loadVersion && data.fatal) fail('HLS 视频加载失败，请检查视频服务、跨域设置和编码。')
    })
    hls.on(HlsPlayer.Events.MANIFEST_PARSED, () => {
      if (version === loadVersion) void play()
    })
    hls.loadSource(props.url)
    hls.attachMedia(video)
  } catch {
    if (version === loadVersion) fail('视频播放器加载失败，请重新连接。')
  }
}

watch(() => [props.url, props.videoType], () => { void connect() }, { immediate: true, flush: 'post' })
onBeforeUnmount(() => {
  ++loadVersion
  clearMedia()
})
</script>

<style scoped lang="less">
.camera-video-player {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #020b17;

  video { display: block; width: 100%; height: 100%; object-fit: contain; }
  .video-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    height: 100%;
    padding: 20px;
    text-align: center;

    strong { font-size: 15px; color: #d8ecff; }
    span { font-size: 12px; color: #8baac4; line-height: 1.6; }
    button { padding: 5px 12px; border: 1px solid #38c9ff; border-radius: 4px; background: transparent; color: #c5eaff; cursor: pointer; }
  }
  .video-status { position: absolute; top: 8px; left: 8px; padding: 3px 6px; border-radius: 3px; background: rgb(2 18 35 / 85%); color: #a9c9e8; font-size: 12px; pointer-events: none; }
}
</style>
