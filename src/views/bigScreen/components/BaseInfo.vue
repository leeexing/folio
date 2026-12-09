<template>
  <div class="m-base-info">
    <Title title="基本信息" />
    <div class="base-info">
      <div class="avatar">
        <img src="https://images.unsplash.com/photo-1759354192456-71975b190c51?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=687" alt="">
      </div>
      <div class="info-detail">
        <div><span>旅客姓名：</span>张三李四王五</div>
        <div><span>年龄：</span>28</div>
        <div><span>个人职业：</span>前端工程师</div>
        <div><span>地点：</span>上海</div>
        <div><span>联系电话：</span>12345678901</div>
        <div><span>证件号：</span>450211654702451865</div>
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
    margin-top: 12px;

    .avatar {
      width: 135px;
      height: 150px;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
    .info-detail {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      margin-left: 20px;

      span {
        display: inline-block;
        width: 80px;
        text-align: right;
        color: var(--color-text-secondary);
      }
    }
  }
}
</style>
