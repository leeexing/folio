<template>
  <div class="m-not-found">
    <div class="wrapper">
      <p class="info">opppps~，页面不存在</p>
      <div class="back mt-2">
        <a-button
          v-if="gobackTimes < 2"
          type="primary"
          @click="handleGoback"
        >
          <template #icon>
            <RollbackOutlined />
          </template>
          返回上个页面
        </a-button>
        <a-button
          v-else
          type="primary"
          @click="router.replace('/login')"
        >
          <template #icon>
            <HomeOutlined />
          </template>
          返回登录页
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'
  import { RollbackOutlined, HomeOutlined } from '@ant-design/icons-vue'
  import { storeToRefs } from 'pinia'
  import { useAppStore } from '@/store'

  const router = useRouter()
  const appStore = useAppStore()
  const { gobackTimes } = storeToRefs(appStore)

  const handleGoback = () => {
    router.go(-1)
    appStore.addGobackTimes()
  }
</script>

<style lang="less">
.m-not-found {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: #F4F7F7;

  .wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    width: 800px;
    height: 600px;
  }

  .info {
    font-size: 22px;
  }
}
</style>