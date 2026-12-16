<template>
  <header class="m-header" :class="{ 'sidebar-compact': compact }">
    <RouterLink class="brand" to="/home" :aria-label="APP_TITLE" :title="compact ? APP_TITLE : undefined">
      <SvgIcon name="logo" size="32" /><span v-show="!compact" class="brand-name">{{ APP_TITLE }}</span>
    </RouterLink>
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
    <a-auto-complete class="global-search" v-model:value="menuQuery" :options="matchedPages"
      :open="searchOpen && matchedPages.length > 0" :filter-option="false"
      @search="searchOpen = true" @select="goToPage" @dropdown-visible-change="searchOpen = $event"
      @keydown.esc="searchOpen = false">
      <a-input placeholder="搜索菜单..." aria-label="搜索菜单" @focus="searchOpen = true">
        <template #prefix><SearchOutlined aria-hidden="true" /></template>
      </a-input>
    </a-auto-complete>
    <time class="header-clock console-header-pill" :datetime="now.toISOString()">
      <ClockCircleOutlined class="clock-icon" />
      <span>{{ clock.date }} {{ clock.weekday }} {{ clock.time }}</span>
    </time>
    <a-popover v-model:open="userMenuOpen" trigger="click" placement="bottomRight">
      <template #content><Logout /></template>
      <button type="button" class="userinfo console-header-pill" title="用户菜单" aria-label="用户菜单"
        :aria-expanded="userMenuOpen" @keydown.esc="userMenuOpen = false">
        <UserOutlined class="account-icon" />
        <span class="account-name" :title="userStore.userName">{{ userStore.userName || '用户' }}</span>
      </button>
    </a-popover>
    <ThemeSettings pill />
  </header>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useNow } from '@vueuse/core'
  import { ClockCircleOutlined, MenuFoldOutlined, MenuUnfoldOutlined, RightOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons-vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useUserStore } from '@/store'
  import { formatTimestamp } from '@/utils/datetime'
  import { APP_TITLE } from '@/config/app'
  import { navigationGroups } from '../menu/navigation'
  import ThemeSettings from './ThemeSettings.vue'
  import Logout from './Logout.vue'

  const props = defineProps<{ expanded: boolean; compact?: boolean }>()
  const emit = defineEmits<{ (event: 'toggle'): void }>()
  const toggleLabel = computed(() => props.expanded ? '收起菜单' : '展开菜单')
  const route = useRoute()
  const router = useRouter()
  const pages = [...navigationGroups(router.options.routes).values()].flat().map(page => ({ label: page.title, value: page.name }))
  const menuQuery = ref('')
  const searchOpen = ref(false)
  const matchedPages = computed(() => {
    const keyword = menuQuery.value.trim().toLocaleLowerCase()
    return keyword ? pages.filter(page => page.label.toLocaleLowerCase().includes(keyword)) : []
  })
  const goToPage = (name: string) => {
    menuQuery.value = ''
    searchOpen.value = false
    router.push({ name })
  }
  const userStore = useUserStore()
  const userMenuOpen = ref(false)
  const now = useNow({ interval: 1000 })
  const clock = computed(() => {
    const [date, time] = formatTimestamp(now.value.getTime()).split(' ')
    const weekday = `周${'日一二三四五六'[now.value.getDay()]}`
    return { date, weekday, time }
  })
</script>

<style scoped>
  .m-header { display: flex; flex: none; align-items: center; gap: 12px; height: var(--topbar-height); padding: 0 16px 0 0; border-bottom: 1px solid var(--border-line); background: var(--topbar-bg); }
  .brand { display: flex; flex: none; gap: 10px; align-items: center; padding-left: 20px; width: var(--sidebar-width); color: var(--text-main); text-decoration: none; font-size: 20px; font-weight: 650; letter-spacing: .05em; transition: width var(--duration-sidebar); }
  .brand-name { white-space: nowrap; }
  .sidebar-compact .brand { width: var(--sidebar-collapsed-width); }
  .page-location, .userinfo { display: flex; align-items: center; gap: 8px; }
  .page-location { white-space: nowrap; flex: 1; min-width: 0; }
  .page-location strong { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .group-name, .header-clock, .userinfo { color: var(--text-sub); font-size: 13px; }
  .separator { color: var(--text-dim); font-size: 9px; }
  .global-search { width: clamp(145px, 13vw, 220px); }
  .global-search :deep(.ant-input-affix-wrapper) {
    height: var(--control-height); padding: 0 12px; border-radius: 999px;
    border-color: var(--border-line); background: var(--bg-panel-2);
  }
  .global-search :deep(.ant-input-affix-wrapper:hover),
  .global-search :deep(.ant-input-affix-wrapper-focused) { border-color: var(--accent); }
  .global-search :deep(.ant-input-prefix) { margin-inline-end: 8px; color: var(--text-dim); font-size: 16px; }
  .global-search :deep(.ant-input) { color: var(--text-main); background: transparent; font-size: var(--font-size-control); }
  .header-clock { font-family: var(--mono); font-variant-numeric: tabular-nums; }
  .header-clock > span:last-child { color: var(--text-main); }
  .clock-icon, .account-icon { font-size: 16px; }
  .userinfo { cursor: pointer; }
  .userinfo:hover { border-color: var(--accent); background: var(--bg-hover); }
  .account-name { max-width: 100px; overflow: hidden; text-overflow: ellipsis; }
  @media (max-width: 760px) { .brand { width: auto; padding-right: 8px; } }
  @media (max-width: 980px) { .global-search { display: none; } }
  @media (max-width: 820px) {
    .userinfo .account-name { display: none; }
    .userinfo { width: 32px; padding: 0; justify-content: center; }
  }
  @media (max-width: 680px) {
    .header-clock, .group-name, .separator { display: none; }
    .m-header { gap: 4px; padding-right: 6px; }
    .brand { padding-left: 10px; font-size: 17px; }
    .page-location strong { overflow: hidden; text-overflow: ellipsis; }
  }
</style>
