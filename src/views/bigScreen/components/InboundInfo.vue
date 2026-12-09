<template>
  <div class="m-inbound-info">
    <Title title="出入境记录" class="ml-12px">
      <template #info>
        <div class="mr-2">共16条</div>
      </template>
    </Title>

    <div class="base-info">
      <simplebar style="height: 100%;">
        <div class="info-item" v-for="value in 10">
          <a-tag color="#108ee9">入境</a-tag>
          <span>2025-08-22</span>
          <span>MU2345</span>
          <span class="unit">10B</span>
          <span class="time">11:23:34</span>
          <a-tag color="#87d068">情报</a-tag>
          <a-tag color="#2db7f5" style="margin-right: 0;">总署</a-tag>
        </div>
      </simplebar>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import simplebar from 'simplebar-vue'
  import Title from './Title.vue'

  onMounted(() => {
    //
  })
</script>

<style lang='less'>
.m-inbound-info {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding: 16px 0;
  background-color: var(--bg-panel);
  border-radius: 2px;

  .base-info {
    // flex: 1;
    height: calc(100% - 28px);
    margin-top: 12px;
    // overflow-y: auto;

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
