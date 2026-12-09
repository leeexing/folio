<template>
  <div class="m-observe">
    <Title title="出入境记录" class="ml-12px">
      <template #info>
        <div class="mr-2">共16条</div>
      </template>
    </Title>

    <div class="base-info" ref="scope">
      <div class="info-item" v-for="value in 10">
        <a-tag color="#108ee9">入境 - {{ value }}</a-tag>
        <span>2025-08-22</span>
        <span>MU2345</span>
        <span class="unit">10B</span>
        <span class="time">11:23:34</span>
        <a-tag color="#87d068">情报</a-tag>
        <a-tag color="#2db7f5" style="margin-right: 0;">总署</a-tag>
      </div>
      <!-- <simplebar style="height: 100%;">
      </simplebar> -->
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import simplebar from 'simplebar-vue'
  import Title from '../bigScreen/components/Title.vue'


  onMounted(() => {
    const observer = new IntersectionObserver((entries) => {
      console.log("🚀 ~ entries:", entries)
      entries.forEach(entry => {
        console.log(entry)
        if (entry.isIntersecting) {
          // 当卡片进入可视区域时，执行渐入动画
          // observer.unobserve(entry.target)
        }
      })
    })
    setTimeout(() => {
      const infoItems = document.querySelectorAll('.info-item')
      infoItems.forEach(item => {
        observer.observe(item)
      })
    }, 500)
  })
</script>

<style lang='less'>
.m-observe {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding: 16px 0;
  background-color: var(--bg-panel);
  border-radius: 2px;

  .base-info {
    // flex: 1;
    height: 300px;
    margin-top: 12px;
    overflow-y: auto;

    container-type: inline-size; /* 监听容器的内联方向尺寸（即宽度） */
    container-name: my-container; /* 可选：给容器起个名字，方便后续查询 */

    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 42px;
      padding: 0 12px;

      &:hover {
        background-color: var(--bg-hover);
      }
    }

  }

  /* 当容器宽度 ≤ 600px时，隐藏子元素 */
  @container my-container (max-width: 500px) {
    .time {
      display: none;
    }
  }
  /* 当容器宽度 ≤ 600px时，隐藏子元素 */
  @container my-container (max-width: 400px) {
    .unit {
      display: none;
    }
  }
}
</style>
