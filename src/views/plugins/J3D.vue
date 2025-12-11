<template>
  <div class="m-j3d">
    <h1>三维图像</h1>
    <a-button class="mb-1" type="primary" @click="sendMessage">门禁告警</a-button>
    <a-button class="mb-1 ml-2" type="primary" @click="sendMessage2">设备告警</a-button>
    <iframe class="nuc-iframe" src="/fulima/xiangwang/index.html" frameborder="0"></iframe>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'


  const sendMessage = () => {
    const iframe = document.querySelector('.nuc-iframe') as HTMLIFrameElement
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        {
          type: 'monitorAlarm',
          deviceName: 'InL02114'
        },
        '*'
      )
    }
  }
  const sendMessage2 = () => {
    const iframe = document.querySelector('.nuc-iframe') as HTMLIFrameElement
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        {
          type: 'deviceAlarm',
          deviceName: '安检机'
        },
        '*'
      )
    }
  }

  onMounted(() => {
    //
    window.addEventListener('message', (event) => {
      console.log('Received message from iframe:', event)
      alert(123)
    })
  })
</script>

<style scoped lang='less'>
.m-j3d {
  height: 100%;

  .nuc-iframe {
    width: 100%;
    height: calc(100% - 100px);
    border: none;
  }
}
</style>
