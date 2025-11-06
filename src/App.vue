<template>
  <a-config-provider
    :locale="locale"
    :theme="theme"
  >
    <router-view />
  </a-config-provider>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, onUnmounted } from 'vue'
  import zhCN from 'ant-design-vue/es/locale/zh_CN'
  import enUS from 'ant-design-vue/es/locale/en_US'
  import { THEME_DEFAULT, THEME_BLUE } from '@/theme'
  import { useAppStore } from '@/store'
  import dayjs from 'dayjs'
  import 'dayjs/locale/zh-cn'

  const appStore = useAppStore()
  const theme = computed(() => {
    if (appStore.theme === 'blue') {
      return THEME_BLUE
    }
    return THEME_DEFAULT
  })

  const lang = localStorage.getItem('lang') || 'zh'
  const locale = ref(zhCN)
  if (lang === 'zh') {
    locale.value = zhCN
    dayjs.locale('zh-cn')
  } else {
    locale.value = enUS
    dayjs.locale('en-us')
  }

  const handleWheel = event => {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault()
    }
  }

  onMounted(() => {
    window.addEventListener('wheel', handleWheel, { passive: false })
  })
  onUnmounted(() => {
    window.removeEventListener('wheel', handleWheel)
  })
</script>
