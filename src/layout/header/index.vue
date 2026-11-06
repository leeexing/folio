<template>
  <div class="m-header">
    <div class="logo">
      <SvgIcon name="logo" size="28" class="mr-3" />
      <span>智慧海关</span>
    </div>
    <div class="menu-tags ml-60px">
      <!-- <Tabs /> -->
      <a-button
        :type="route.name === 'home' ? 'primary' : 'default'"
        class="mr-30px"
        style="border: none;"
        @click="$router.push({name: 'home'})"
      >
        <template #icon>
          <HomeOutlined />
        </template>
        首页
      </a-button>
      <a-button
        :type="route.name === 'appManage' ? 'primary' : 'default'"
        class="mr-30px"
        style="border: none;"
        @click="$router.push({name: 'appManage'})"
      >
        <template #icon>
          <SvgIcon name="appManage" :style="{color: route.name === 'appManage' ? '#fff' : 'inherit'}" />
        </template>
        应用管理
      </a-button>
      <a-button
        :type="route.name === 'userManage' ? 'primary' : 'default'"
        class="mr-30px"
        style="border: none;"
        @click="$router.push({name: 'userManage'})"
      >
        <template #icon>
          <UserOutlined />
        </template>
        用户管理
      </a-button>
      <a-button
        :type="route.name === 'world' ? 'primary' : 'default'"
        style="border: none;"
        @click="$router.push({name: 'world'})"
      >
        <template #icon>
          <CodeSandboxOutlined />
        </template>
        3D 世界
      </a-button>
    </div>
    <div class="userinfo">
      <a class="ant-dropdown-link" @click.prevent>
        <SvgIcon name="avatar" size="30" />
        <span class="ml-4">{{ userName }}</span>
      </a>
      <Logout />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import {
    LogoutOutlined,
    HomeOutlined,
    CodeSandboxOutlined,
    UserOutlined
   } from '@ant-design/icons-vue'
  import { storeToRefs } from 'pinia'
  import Logout from './Logout.vue'
  import { useAppStore, useUserStore } from '@/store'
  import { useRoute } from 'vue-router'

  const route = useRoute()
  const appStore = useAppStore()
  const userStore = useUserStore()
  const { userName } = storeToRefs(userStore)
  const { isMenuCollapsed } = storeToRefs(appStore)
</script>

<style lang="less">
.m-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 32px;
  margin-top: 30px;
  padding: 0 40px;
  z-index: 9;

  .logo {
    display: flex;
    align-items: center;
    font-size: 24px;
  }

  .menu-mode {
    padding: 18px 0 18px 24px;
    cursor: pointer;
  }

  .userinfo {
    flex-shrink: 0;
    display: flex;
    align-items: center;
  }

  .menu-tags {
    flex: 1;
    width: 860px;
  }

  .ant-dropdown-link {
    display: flex;
    align-items: center;
    cursor: pointer;
  }
}
</style>
