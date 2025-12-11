<template>
  <div class="m-image-view">
    <h1>图片预览</h1>
    <a-button type="primary" @click="print">预览</a-button>
    <!-- <Map status="alarm" /> -->
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { api as viewerApi } from 'v-viewer'
  import Map from './components/Map.vue'

  const print = async () => {
    viewerApi({
      images: [
        'https://plus.unsplash.com/premium_photo-1750063400799-d3d386a86c36?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwyfHx8ZW58MHx8fHx8',
        'https://images.unsplash.com/photo-1763634048525-5ca118fe6c05?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwzfHx8ZW58MHx8fHx8',
        'https://plus.unsplash.com/premium_photo-1763400136675-45632b066ab9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHw2fHx8ZW58MHx8fHx8',
        'https://plus.unsplash.com/premium_photo-1763638140381-8f2bcc26402f?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwxMXx8fGVufDB8fHx8fA%3D%3D',
      ]
    })
  }

  onMounted(() => {
    //
  })
</script>

<style scoped lang='less'>
.m-print {
}
</style>
