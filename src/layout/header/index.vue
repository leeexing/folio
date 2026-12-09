<template>
  <header class="m-header">
    <RouterLink class="brand" to="/home"><SvgIcon name="logo" size="32" />{{ APP_TITLE }}</RouterLink>
    <button
      type="button" class="console-icon-button" :title="toggleLabel" :aria-label="toggleLabel"
      :aria-expanded="expanded" @click="emit('toggle')"
    >
      <MenuFoldOutlined v-if="expanded" />
      <MenuUnfoldOutlined v-else />
    </button>
    <div class="page-location">
      <span v-if="route.meta.menuGroup" class="group-name">{{ route.meta.menuGroup }}</span>
      <RightOutlined v-if="route.meta.menuGroup" class="separator" />
      <strong>{{ route.meta.title }}</strong>
    </div>
    <a-select class="global-search" show-search placeholder="搜索页面" aria-label="搜索页面"
      :value="undefined" :options="pages" option-filter-prop="label" @select="goToPage">
      <template #suffixIcon><SearchOutlined /></template>
    </a-select>
    <time class="header-clock" :datetime="now.toISOString()">
      <span>{{ clock.date }}</span> <span>{{ clock.time }}</span>
    </time>
    <ThemeSettings />
    <div class="userinfo">
      <UserOutlined class="account-icon" />
      <span>{{ userStore.userName }}</span>
      <Logout />
    </div>
  </header>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useNow } from '@vueuse/core'
  import { MenuFoldOutlined, MenuUnfoldOutlined, RightOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons-vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useUserStore } from '@/store'
  import { formatTimestamp } from '@/utils/datetime'
  import { APP_TITLE } from '@/config/app'
  import { navigationGroups } from '../menu/navigation'
  import ThemeSettings from './ThemeSettings.vue'
  import Logout from './Logout.vue'

  const props = defineProps<{ expanded: boolean }>()
  const emit = defineEmits<{ (event: 'toggle'): void }>()
  const toggleLabel = computed(() => props.expanded ? '收起菜单' : '展开菜单')
  const route = useRoute()
  const router = useRouter()
  const pages = [...navigationGroups(router.options.routes).values()].flat().map(page => ({ label: page.title, value: page.name }))
  const goToPage = (name: string) => router.push({ name })
  const userStore = useUserStore()
  const now = useNow({ interval: 1000 })
  const clock = computed(() => {
    const [date, time] = formatTimestamp(now.value.getTime()).split(' ')
    return { date, time }
  })
</script>

<style scoped>
  .m-header { display: flex; flex: none; align-items: center; gap: 12px; height: var(--topbar-height); padding: 0 16px 0 0; border-bottom: 1px solid var(--border-line); background: var(--topbar-bg); }
  .brand { display: flex; flex: none; gap: 10px; align-items: center; padding-left: 20px; width: var(--sidebar-width); color: var(--text-main); text-decoration: none; font-size: 20px; font-weight: 650; letter-spacing: .05em; }
  .page-location, .userinfo { display: flex; align-items: center; gap: 8px; }
  .page-location { white-space: nowrap; flex: 1; min-width: 0; }
  .group-name, .header-clock, .userinfo { color: var(--text-sub); font-size: 13px; }
  .separator { color: var(--text-dim); font-size: 9px; }
  .global-search { width: clamp(145px, 13vw, 220px); }
  .header-clock { font-family: var(--mono); font-variant-numeric: tabular-nums; }
  .userinfo { border-left: 1px solid var(--border-line); padding-left: 12px; }
  .account-icon { padding: 6px; border-radius: 50%; color: var(--accent); background: var(--accent-soft); }
  @media (max-width: 1100px) { .brand { width: auto; padding-right: 8px; } }
  @media (max-width: 980px) { .global-search { display: none; } }
  @media (max-width: 820px) { .userinfo > span:not(.account-icon) { display: none; } }
  @media (max-width: 680px) {
    .header-clock, .group-name, .separator { display: none; }
    .m-header { gap: 4px; padding-right: 6px; }
    .brand { padding-left: 10px; font-size: 17px; }
    .userinfo { padding-left: 4px; gap: 2px; }
    .page-location strong { overflow: hidden; text-overflow: ellipsis; }
  }
</style>
