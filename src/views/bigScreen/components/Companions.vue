<template>
  <div class="m-inbound-info">
    <Title title="同行人员" class="ml-12px">
      <template #info>
        <div class="mr-2">共12条</div>
      </template>
    </Title>

    <div class="base-info" v-scrollbar>
      <div class="info-item" v-for="value in 10">
        <a-avatar
          size="small"
          src="https://zos.alipayobjects.com/rmsportal/ODTLcjxAfvqbxHnVXCYX.png"
        ></a-avatar>
        <span>mack Json</span>
        <span>MU2345</span>
        <span>10B</span>
        <span>11:23:34</span>
        <a-tag color="#3054dd">情报</a-tag>
        <a-tag color="#2db7f5" style="margin-right: 0;">总署</a-tag>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import Title from './Title.vue'

  onMounted(() => {
    //
  })
</script>

<style scoped lang='less'>
.m-inbound-info {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding: 16px 0;
  background-color: var(--bg-panel);
  border-radius: 2px;

  .base-info {
    flex: 1;
    margin-top: 12px;
    // overflow-y: auto;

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
}
</style>
