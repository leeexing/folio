<template>
  <section class="directory console-panel" aria-labelledby="directory-title">
    <header>
      <h2 id="directory-title"><AppstoreOutlined /> 应用目录</h2>
      <a-button type="text" :loading="loading" @click="load"><template #icon><ReloadOutlined /></template>刷新</a-button>
    </header>
    <div v-if="loading || error || !apps.length" class="status" role="status">
      <LoadingOutlined v-if="loading" spin /><ExclamationCircleOutlined v-else-if="error" /><InboxOutlined v-else />
      <span>{{ loading ? '正在加载应用…' : error || '暂无应用' }}</span>
      <a-button v-if="error && !loading" @click="load">重新加载</a-button>
    </div>
    <div v-else class="apps">
      <RouterLink v-for="app in apps" :key="app.applicationId"
        :to="{ name: chatRoute, query: { appId: app.applicationId } }">
        <img v-if="app.applicationIconUrl" :src="app.applicationIconUrl" alt="" />
        <AppstoreOutlined v-else class="app-icon" />
        <span>{{ app.applicationName }}</span><RightOutlined />
      </RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { AppstoreOutlined, ExclamationCircleOutlined, InboxOutlined, LoadingOutlined, ReloadOutlined, RightOutlined } from '@ant-design/icons-vue'
  import { useAppStore } from '@/store'
  import api from '@/api'

  defineProps<{ chatRoute: 'chat' | 'appChat' }>()
  interface Application { applicationId: string | number; applicationName: string; applicationIconUrl?: string }
  const apps = ref<Application[]>([])
  const appStore = useAppStore()
  const loading = ref(false)
  const error = ref('')
  async function load() {
    loading.value = true
    error.value = ''
    try {
      const ret: any = await api.getAppData({ page: 1, size: 100 })
      if (ret.status !== 200) throw new Error(ret.message)
      apps.value = ret.data.records
      appStore.setApp(apps.value)
    } catch (cause) {
      error.value = cause instanceof Error && cause.message ? cause.message : '应用目录加载失败'
    } finally {
      loading.value = false
    }
  }
  onMounted(load)
</script>

<style scoped>
  .directory { min-width: 0; }
  header, h2, .apps a { display: flex; align-items: center; }
  header { justify-content: space-between; padding: 8px 16px; border-bottom: 1px solid var(--border-line); }
  h2 { gap: 8px; margin: 0; font-size: var(--font-size-list-title); font-weight: 600; }
  h2 .anticon { color: var(--accent); }
  .status { display: grid; justify-items: center; align-content: center; gap: 10px; min-height: 150px; padding: 16px; color: var(--text-sub); font-size: 13px; }
  .status > .anticon { font-size: 27px; color: var(--text-dim); }
  .apps { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(200px, 100%), 1fr)); gap: 8px; padding: 16px; }
  .apps a { text-decoration: none; gap: 10px; min-width: 0; padding: 10px; border: 1px solid var(--border-line); border-radius: var(--radius-sm); color: var(--text-main); overflow-wrap: anywhere; }
  .apps a:hover { border-color: var(--border-glow); background: var(--accent-soft); }
  .apps img, .app-icon { width: 32px; height: 32px; border-radius: 6px; }
  .app-icon { display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); }
  .apps a > :last-child { margin-left: auto; color: var(--text-dim); font-size: 10px; }
</style>
