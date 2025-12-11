<template>
  <div class="m-perfect-scrollbar">
    <PerfectScrollbar style="height: 100px;">
      <p>Scrollable content goes here...</p>
      <p> Lorem Ipsum is simply dummy text of the printing and typesetting industry. </p>
      <div style="height: 100px; background-color: aquamarine;"> ... and much more content </div>
    </PerfectScrollbar>


    <div style="height: 300px; margin-top: 60px; padding: 10px;" v-scrollbar>
      <p style="background-color: aqua; padding: 5px 0;">Scrollable content goes here...</p>
      <p> Lorem Ipsum is simply dummy text of the printing and typesetting industry. </p>
      <div style="height: 300px; background-color: aquamarine;"> ... and much more content </div>
    </div>
  </div>
</template>

<!-- 滚动条美化的几种方案 -->
<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
  import 'vue3-perfect-scrollbar/style.css'

  onMounted(() => {
    //
  })
</script>

<style scoped lang='less'>
.m-perfect-scrollbar {
  padding: 20px;
}
</style>
