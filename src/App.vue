<template>
  <a-config-provider
    :locale="locale"
    :theme="theme"
  >
    <!-- <router-view /> -->

    <iframe id="ai-helper" src="http://10.61.104.202:8080/" frameborder="0"></iframe>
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

  const handleMessage = event => {
    const aiHelper = document.getElementById('ai-helper')
    if (!aiHelper) return
    if (event.data.type === 'chat') {
      aiHelper.style.width = '600px'
      aiHelper.style.height = '500px'
    }
    if (event.data.type === 'closeChat') {
      aiHelper.style.width = '50px'
      aiHelper.style.height = '50px'
    }
    if (event.data.type === 'expand') {
      if (event.data.isExpand) {
        aiHelper.style.width = '800px'
        aiHelper.style.height = 'calc(100vh - 40px)'
      } else {
        aiHelper.style.width = '600px'
        aiHelper.style.height = '500px'
      }
    }
  }

  onMounted(() => {
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('message', handleMessage, false)
  })
  onUnmounted(() => {
    window.removeEventListener('wheel', handleWheel)
    window.removeEventListener('message', handleMessage, false)
  })
</script>


<style>
  #ai-helper {
    position: fixed;
    top: 10vh;
    left: 10vw;
    width: 1200px;
    height: 800px;
    z-index: 1000;
    transform: scale(4);
    transform-origin: 0 0;
    /* background-color: #f0f; */
  }
</style>