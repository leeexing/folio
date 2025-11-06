<template>
  <SvgIcon
    name="logout"
    size="20"
    class="ml-20px cursor-pointer"
    @click="open = true"
  />

  <a-modal
    v-model:open="open"
    class="nuc-modal"
    :width="350"
    centered
    title="提示"
    @ok="open = false"
  >
    <div class="flex flex-items-center flex-justify-center my-8">
      <SvgIcon name="alert" class="mr-2" />
      确定要退出吗？
    </div>
    <template #footer>
      <a-button
        type="primary" ghost
        class="mr-2"
        @click="open = false"
      >
        取 消
      </a-button>
      <a-button
        type="primary"
        @click="handleSave"
      >
        确 定
      </a-button>
    </template>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { LogoutOutlined } from '@ant-design/icons-vue'
  import { message } from 'ant-design-vue'
  import { useRouter } from 'vue-router'
  import { useTabsStore, useUserStore } from '@/store'
  import Auth from '@/utils/auth'
  import api from '@/api'

  const router = useRouter()
  const tabsStore = useTabsStore()
  const userStore = useUserStore()

  const open = ref(false)
  const handleSave = async () => {

    const ret: any = await api.logout()
    if (ret.status !== 200) return message.info(ret.message)
    Auth.removeToken()
    tabsStore.clearVisitedRoutes()
    userStore.clearUserPermission()
    router.push({ name: 'login' })
  }
</script>

<style scoped lang="less">
</style>
