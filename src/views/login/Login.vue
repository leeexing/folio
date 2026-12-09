<template>
  <div class="m-login">
    <div class="appearance"><ThemeSettings /></div>
    <div class="copyright">
      <span>©2025 同方威视技术股份有限公司 版权所有</span>
    </div>

    <div class="login-form">

      <div class="logo-icon">
        <SvgIcon name="logo" size="44" />
      </div>

      <!-- 名称 -->
      <h1 class="title">{{ APP_TITLE }}</h1>

      <a-form
        :model="formState"
        name="basic"
        class="form"
        autocomplete="off"
        @finish="onFinish"
        @finishFailed="onFinishFailed"
      >
        <h3>登录</h3>
        <a-form-item
          name="username"
          class="login-field"
          :rules="[{ required: true, message: '请输入用户名' }]"
        >
          <a-input
            autocomplete="username"
            aria-label="用户名"
            v-model:value="formState.username"
            size="large"
            placeholder="请输入用户名"
          >
            <template #prefix>
              <UserOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item
          name="password"
          class="mb-30px"
          :rules="[{ required: true, message: '请输入密码' }]"
        >
          <a-input
            v-model:value="formState.password"
            autocomplete="current-password"
            aria-label="密码"
            type="password"
            size="large"
            placeholder="请输入密码"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            block
            size="large"
            :loading="submitting"
            html-type="submit"
          >
            登录
          </a-button>
        </a-form-item>
      </a-form>
    </div>
  </div>
</template>

<script setup lang="ts">
  import ThemeSettings from '@/layout/header/ThemeSettings.vue'
  import { APP_TITLE } from '@/config/app'
  import { ref } from 'vue'
  import {
    LockOutlined,
    UserOutlined,
  } from '@ant-design/icons-vue'
  import { message } from 'ant-design-vue'
  import { useRouter } from 'vue-router'
  import { useUserStore, useTabsStore } from '@/store'
  import { checkIsMobile } from '@/utils'
  import api from '@/api'

  const router = useRouter()
  const userStore = useUserStore()
  const tabsStore = useTabsStore()
  const formState = ref({
    password: '',
    username: '',
  })

  const submitting = ref(false)
  const onFinish = async () => {
    if (submitting.value) return
    submitting.value = true
    try {
      const payload = {
        ...formState.value
      }
      const ret: any = await api.login(payload)
      if (ret.status !== 200) {
        message.destroy()
        message.info(ret.message)
        return
      }
      message.success('登陆成功')
      // 不是同一个用户登录，将之前可能保存的访问页签清空
      let userinfo = {
        userId: ret.data.userInfo.id,
        name: ret.data.userInfo.name,
        userName: ret.data.userInfo.userName || formState.value.username,
      }
      if (userStore.userId !== userinfo.userId) {
        tabsStore.clearVisitedRoutes()
      }
      tabsStore.clearVisitedRoutes()
      userStore.login(ret.data.token)
      userStore.setUserinfo(userinfo)
      const isMobile = checkIsMobile()
      if (isMobile) {
        router.push({name: 'apps'})
      } else {
        router.push({name: 'home'})
      }
    } catch {
      message.error('登录失败，请稍后重试')
    } finally {
      submitting.value = false
    }
  }

  const onFinishFailed = (errorInfo: any) => {
    console.log('Failed:', errorInfo)
    message.destroy()
  }

</script>

<style scoped>
  .m-login { position: relative; min-height: 100vh; min-height: 100dvh; padding: 68px 16px; display: grid; place-items: center; background: var(--body-bg); }
  .appearance { position: absolute; top: 16px; right: 20px; }
  .login-form { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 0 12px; width: min(100%, 400px); padding: clamp(24px, 5vw, 40px); background: var(--bg-panel); border: 1px solid var(--border-line); border-radius: var(--radius); box-shadow: var(--shadow-panel); }
  .title { margin: 0; font-size: 24px; font-weight: 600; }
  .form { grid-column: 1 / -1; margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--border-line); }
  h3 { margin: 0 0 18px; font-size: var(--font-size-page-title); }
  .login-field { margin-bottom: 22px; }
  .form :deep(.ant-form-item:last-child) { margin-bottom: 0; }
  .form :deep(.ant-input-affix-wrapper), .form :deep(.ant-btn) { min-height: 40px; }
  .copyright { position: absolute; bottom: 16px; color: var(--text-sub); font-size: 12px; text-align: center; }
</style>
