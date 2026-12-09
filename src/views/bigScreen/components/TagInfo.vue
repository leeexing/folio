<template>
  <div class="m-base-info">
    <Title title="特征标签" />
    <div class="base-info">
      <div class="info-detail">
        <div class="type">未见标签：</div>
        <div class="tags">
          <a-tag color="red" :bordered="false">传染病</a-tag>
          <a-tag color="red" :bordered="false">打喷嚏</a-tag>
          <a-tag color="red" :bordered="false">红枣</a-tag>
        </div>
      </div>
      <div class="info-detail">
        <div class="type">查验标签：</div>
        <div class="tags">
          <a-tag color="blue" :bordered="false">空包装</a-tag>
          <a-tag color="blue" :bordered="false">满意度</a-tag>
        </div>
      </div>
      <div class="info-detail">
        <div class="type">人体标签：</div>
        <div class="tags">
          <a-tag color="warning" :bordered="false">口罩</a-tag>
          <a-tag color="warning" :bordered="false">墨镜</a-tag>
        </div>
      </div>
      <div class="info-detail">
        <div class="type">同行人标签：</div>
        <div class="tags">
          <a-tag color="success" :bordered="false">外国人</a-tag>
          <a-tag color="success" :bordered="false">日韩</a-tag>
        </div>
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
.m-base-info {
  width: 100%;
  height: 100%;
  padding: 16px 12px;
  background-color: var(--bg-panel);
  border-radius: 2px;

  .base-info {
    display: flex;
    flex-direction: column;
    margin-top: 12px;

    .info-detail {
      display: flex;
      margin-top: 16px;

      .type {
        display: inline-block;
        width: 100px;
        text-align: right;
      }
    }
  }
}
</style>
