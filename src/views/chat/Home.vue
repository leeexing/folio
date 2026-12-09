<template>
  <div class="m-app m-app-home">
    <nav>
      <span></span>
      <span class="title">
        <SvgIcon name="logo" size="32" class="mr-2" />
        {{ APP_TITLE }} · 首页
      </span>
      <ThemeSettings />
    </nav>
    <main><ApplicationDirectory chat-route="appChat" /></main>
  </div>

  <a-drawer
    placement="left"
    class="m-menu"
    :width="width"
    :closable="false"
    :maskClosable="false"
    :open="open"
    @close="onClose"
  >
    <p class="text-right">
      <CloseOutlined @click="onClose" />
    </p>
    <div class="menu-item username">
      <SvgIcon name="user" size="28" />
      <span>admin</span>
    </div>
    <div class="menu-item setting" @click="router.push({ name: 'system' })">
      <SvgIcon name="system" size="16" />
      <span>资料设置</span>
    </div>
    <div class="menu-item setting" @click="router.push({ name: 'account' })">
      <MobileOutlined />
      <span>账号设置</span>
    </div>
    <div class="menu-item" @click="logout">
      <LoginOutlined />
      <span>退出登录</span>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
  import { APP_TITLE } from '@/config/app'
  import ApplicationDirectory from '../home/ApplicationDirectory.vue'
  import ThemeSettings from '@/layout/header/ThemeSettings.vue'
  import { h, ref } from 'vue'
  import {
    CloseOutlined,
    LoginOutlined,
    MobileOutlined,
    WarningOutlined,
  } from '@ant-design/icons-vue'
  import { useRouter } from 'vue-router'
  import { Modal } from 'ant-design-vue'

  const router = useRouter()
  const width = ref(200)
  const open = ref(false)
  const onClose = () => {
    open.value = false
  }
  const logout = () => {
    open.value = false
    Modal.confirm({
      // title: '提示',
      // icon: h(ExclamationCircleOutlined),
      icon: null,
      wrapClassName: 'm-confirm-modal',
      content: h('div', { class: 'my-2' }, [
        h('p', { style: { display: 'flex', 'align-items': 'center', 'justify-content': 'center'} }, [
          h(WarningOutlined, { style: 'color: #ffa644; margin-right: 8px;' }),
          '确定退出登录？'
        ]),
        h('p', { style: 'color: #66676f;' }, '退出登录不会丢失任何数据，您仍可以登录此账号。'),
      ]),
      okText: '确定',
      cancelText: '取消',
      centered: true,
      onOk: async () => {
        router.push({
          name: 'oldPhone'
        })
      },
      onCancel() {}
    })
  }
</script>

<style scoped>
  .m-app-home { min-height: 100dvh; padding: 0 10px 10px; background: var(--body-bg); }
</style>
