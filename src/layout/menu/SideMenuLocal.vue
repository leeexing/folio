<template>
  <aside class="workspace-nav" :class="{ compact: collapsed }" aria-label="侧边栏">
    <div v-if="drawer" class="nav-brand">
      <span class="brand-mark"><SvgIcon name="logo" size="36" /></span>
      <strong>{{ APP_TITLE }}</strong>
      <button class="close-nav" type="button" aria-label="关闭菜单" @click="emit('close')">
        <CloseOutlined />
      </button>
    </div>

    <nav ref="navigation" class="nav-list" aria-label="主导航">
      <a-menu
        class="nav-tree"
        mode="inline"
        :inline-collapsed="collapsed"
        :open-keys="openKeys"
        :selected-keys="selectedKeys"
        :get-popup-container="getPopupContainer"
        @open-change="handleOpenChange"
        @click="handleMenuClick"
      >
        <a-sub-menu v-for="[group, links] in groups" :key="groupKey(group)" popup-class-name="console-nav-flyout">
          <template #icon>
            <button
              v-if="collapsed" type="button" class="nav-group-trigger nav-group-icon"
              :data-nav-group="groupKey(group)" :aria-label="group" :aria-expanded="openKeys.includes(groupKey(group))"
              @click.stop="toggleGroup(group, $event)" @keydown="handlePopupKeydown($event, group)"
            ><component :is="icons[links[0]?.name] || AppstoreOutlined" /></button>
            <component v-else :is="icons[links[0]?.name] || AppstoreOutlined" />
          </template>
          <template #title>
            <span v-if="collapsed">{{ group }}</span>
            <button
              v-else type="button" class="nav-group-trigger" :data-nav-group="groupKey(group)"
              :aria-expanded="openKeys.includes(groupKey(group))" @click.stop="toggleGroup(group, $event)"
            >{{ group }}</button>
          </template>
          <a-menu-item v-for="link in links" :key="link.name">
            <template #icon><component :is="icons[link.name] || AppstoreOutlined" /></template>
            <RouterLink
              :to="{ name: link.name }" class="nav-link" :aria-label="link.title" :data-nav-group-link="groupKey(group)"
              @click="handleLinkClick" @keydown="handlePopupKeydown($event, group)"
            >{{ link.title }}</RouterLink>
          </a-menu-item>
        </a-sub-menu>
      </a-menu>
    </nav>
  </aside>
</template>

<script setup lang="ts">
  import { APP_TITLE } from '@/config/app'
  import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { AppstoreOutlined, CloseOutlined } from '@ant-design/icons-vue'
  import { icons, navigationGroups } from './navigation'

  const props = defineProps<{ collapsed?: boolean; drawer?: boolean }>()
  const emit = defineEmits<{ (event: 'close'): void }>()
  const router = useRouter()
  const route = useRoute()
  const groups = navigationGroups(router.options.routes)
  const groupKey = (group: string) => `menu-group:${group}`
  const selectedKeys = computed(() => typeof route.name === 'string' ? [route.name] : [])
  const activeGroup = computed(() => [...groups].find(([, links]) => links.some(link => link.name === route.name))?.[0])
  const openKeys = ref<string[]>([])
  const navigation = ref<HTMLElement>()
  const getPopupContainer = () => document.body
  let focusFrame = 0

  function handleOpenChange(keys: string[]) {
    const opened = keys.find(key => !openKeys.value.includes(key))
    openKeys.value = opened ? [opened] : []
  }

  async function toggleGroup(group: string, event: MouseEvent) {
    const key = groupKey(group)
    const opening = !openKeys.value.includes(key)
    openKeys.value = opening ? [key] : []
    if (opening && props.collapsed && event.detail === 0) {
      await nextTick()
      focusPopup(key)
    }
  }

  function focusPopup(key: string) {
    cancelAnimationFrame(focusFrame)
    const deadline = performance.now() + 500
    function focusWhenVisible() {
      if (!navigation.value || !openKeys.value.includes(key)) return
      const link = document.querySelector<HTMLAnchorElement>(`.console-nav-flyout [data-nav-group-link="${CSS.escape(key)}"]`)
      if (link?.getClientRects().length) link.focus()
      else if (performance.now() < deadline) focusFrame = requestAnimationFrame(focusWhenVisible)
    }
    focusFrame = requestAnimationFrame(focusWhenVisible)
  }

  function handlePopupKeydown(event: KeyboardEvent, group: string) {
    if (event.key !== 'Escape' || !props.collapsed) return
    event.preventDefault()
    event.stopPropagation()
    openKeys.value = []
    nextTick(() => navigation.value?.querySelector<HTMLButtonElement>(`[data-nav-group="${CSS.escape(groupKey(group))}"]`)?.focus())
  }

  function finishNavigation() {
    if (props.collapsed) openKeys.value = []
    if (props.drawer) emit('close')
  }

  function handleLinkClick(event: MouseEvent) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    finishNavigation()
  }

  function handleMenuClick({ key, domEvent }: { key: string; domEvent: MouseEvent | KeyboardEvent }) {
    // 链接保留浏览器原生导航行为，菜单图标和键盘激活也能进入页面。
    if (domEvent.target instanceof Element && domEvent.target.closest('a[href]')) return
    void router.push({ name: key })
    finishNavigation()
  }

  function revealCurrent() {
    const current = navigation.value?.querySelector('[aria-current="page"]')
      || navigation.value?.querySelector('.ant-menu-submenu-selected > .ant-menu-submenu-title')
    current?.scrollIntoView({ block: 'nearest' })
  }

  watch([() => route.name, () => props.collapsed], () => {
    openKeys.value = !props.collapsed && activeGroup.value ? [groupKey(activeGroup.value)] : []
    nextTick(revealCurrent)
  }, { immediate: true })
  onBeforeUnmount(() => cancelAnimationFrame(focusFrame))
</script>

<style scoped>
  .workspace-nav {
    width: var(--sidebar-width); height: 100%; min-height: 0; flex: none;
    display: flex; flex-direction: column; background: var(--sidebar-bg);
    border-right: 1px solid var(--border-line); transition: width var(--duration-sidebar);
  }
  .nav-brand { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border-line); }
  .nav-brand strong { font-size: 18px; }
  .close-nav { margin-left: auto; padding: 8px; border: 0; background: transparent; color: var(--text-sub); cursor: pointer; }
  .nav-list { flex: 1; min-height: 0; overflow-y: auto; padding: 12px 10px; scrollbar-width: thin; }
  .nav-tree { width: 100%; border-inline-end: 0 !important; background: transparent; }
  .nav-tree :deep(.ant-menu-sub) { background: transparent !important; }
  .nav-tree :deep(.ant-menu-submenu-title),
  .nav-tree :deep(.ant-menu-item) { width: 100%; margin: 2px 0; border-radius: var(--radius-sm); color: var(--text-sub); }
  .nav-tree :deep(.ant-menu-submenu-title) { height: 40px; line-height: 40px; font-size: 14px; }
  .nav-tree :deep(.ant-menu-item) { height: 34px; line-height: 34px; font-size: 13px; }
  .nav-tree :deep(.ant-menu-submenu-title:hover),
  .nav-tree :deep(.ant-menu-item:hover) { color: var(--text-main); background: var(--bg-hover); }
  .nav-tree :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title) { color: var(--accent); }
  .nav-tree :deep(.ant-menu-item-selected) { color: var(--accent); background: var(--accent-soft); font-weight: 600; box-shadow: inset 3px 0 var(--accent); }
  .nav-tree :deep(.ant-menu-item-icon) { font-size: 16px; }
  .nav-link { display: block; color: inherit; text-decoration: none; }
  .nav-group-trigger { width: 100%; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
  .nav-group-trigger:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .nav-group-icon { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; }
  .compact { width: var(--sidebar-collapsed-width); }
  .compact :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title) { background: var(--accent-soft); }
  :global(.console-nav-flyout.ant-menu-submenu-popup) { min-width: 208px; background: transparent; }
  :global(.console-nav-flyout.ant-menu-submenu-popup > .ant-menu.ant-menu-sub) {
    width: 100%; min-width: 208px; padding: 6px;
    border: 1px solid var(--border-line-2); border-radius: var(--radius-sm);
    background: var(--bg-panel); box-shadow: var(--shadow-panel);
  }
  :global(.console-nav-flyout.ant-menu-submenu-popup .ant-menu.ant-menu-sub > .ant-menu-item) {
    width: 100%; height: 38px; line-height: 38px; margin: 2px 0; padding-inline: 12px;
    border-radius: var(--radius-sm); color: var(--text-main); font-size: 14px;
  }
  :global(.console-nav-flyout.ant-menu-submenu-popup .ant-menu.ant-menu-sub > .ant-menu-item:hover) { background: var(--bg-hover); }
  :global(.console-nav-flyout.ant-menu-submenu-popup .ant-menu.ant-menu-sub > .ant-menu-item-selected) { color: var(--accent); background: var(--accent-soft); font-weight: 600; }
  :global(.console-nav-flyout.ant-menu-submenu-popup a.nav-link) { display: inline; color: inherit; text-decoration: none; white-space: nowrap; }
  @media (max-width: 760px) { .workspace-nav { width: 100%; } }
</style>
