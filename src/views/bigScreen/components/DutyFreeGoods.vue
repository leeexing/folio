<template>
  <div class="m-dutyFreeGoods">
    <Title title="免税商品">
      <template #info>
        <div class="mr-2">共7条</div>
      </template>
    </Title>

    <div class="base-info" v-scrollbar>
      <div class="info-item" v-for="value in 7">
        <a-tag color="#f50">入境</a-tag>
        <span>日用品</span>
        <span>手表⌚️</span>
        <span>3个</span>
        <span>987.00元</span>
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
.m-dutyFreeGoods {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding: 16px 12px;
  background-color: var(--bg-panel);
  border-radius: 2px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
  user-select: none;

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
