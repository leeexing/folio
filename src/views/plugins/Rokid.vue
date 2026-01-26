<template>
  <div class="m-rokid">
    <div id="rtcPlayer">
      <video :id="wid" autoPlay muted controls style="height: 520px; width: 90%; margin: 20px 0 0 25px">
      </video>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import play from '@/assets/js/aiGlass.js'
  console.log("🚀 ~ play:", play)

  const url = ref('http://10.109.3.215:8080/index/api/webrtc?app=live&stream=stream003&type=play')
  const wid = ref('ai')
  const preurl = (url: String) => {
    let after = url.toString().replace(/amp;/g, '')
    return after
  }
  const init = () => {
    let afterUrl = preurl(url.value) // 对可能出现的转义字符预处理
      console.log("🚀 ~ WebrtcPlayer ~ componentDidMount ~ afterUrl:", afterUrl)
      play(url.value, wid.value)
  }

  onMounted(() => {
    init()
  })
</script>

<style scoped lang='less'>
.m {
}
</style>
