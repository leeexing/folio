<template>
  <div id="m-tabs">
    <a-dropdown :trigger="['contextmenu']">
      <div ref="tabsHost" class="m-tabs-content">
        <button v-if="hasOverflow" type="button" class="console-icon-button tabs-scroll-button"
          title="查看左侧页签" aria-label="查看左侧页签" :disabled="!canScrollLeft" @click="scrollTabs(-1)">
          <LeftOutlined />
        </button>
        <div ref="tabsViewport" class="tabs-viewport" @scroll="updateScrollState" @wheel="handleTabsWheel">
          <div ref="tabsList" class="tabs-list" role="tablist" aria-label="已打开的页面" @keydown="handleTabKeydown">
            <div v-for="item in visitedRoutes" :key="item.fullPath" class="workspace-tab"
              :class="{ 'is-active': item.fullPath === tabActive }" role="presentation">
              <button type="button" class="workspace-tab-label" role="tab" :title="item.meta.title"
                :aria-selected="item.fullPath === tabActive" :tabindex="item.fullPath === tabActive ? 0 : -1"
                @click="handleTabClick(item.fullPath)">{{ item.meta.title }}</button>
              <button v-if="visitedRoutes.length !== 1 && !item.meta.affix" type="button" class="workspace-tab-close"
                :title="`关闭${item.meta.title}`" :aria-label="`关闭${item.meta.title}`" @click="handleTabRemove(item.fullPath)">
                <CloseOutlined />
              </button>
            </div>
          </div>
        </div>
        <button v-if="hasOverflow" type="button" class="console-icon-button tabs-scroll-button"
          title="查看右侧页签" aria-label="查看右侧页签" :disabled="!canScrollRight" @click="scrollTabs(1)">
          <RightOutlined />
        </button>
        <a-dropdown v-model:open="actionsOpen" :trigger="['click']" placement="bottomRight"
          arrow overlay-class-name="workspace-tabs-actions-menu">
          <button ref="actionsButton" type="button" class="console-icon-button tabs-actions-button"
            title="页签操作" aria-label="页签操作" aria-haspopup="menu"
            :aria-expanded="actionsOpen" @keydown.esc="actionsOpen = false">
            <ControlOutlined />
          </button>
          <template #overlay>
            <a-menu @click="handleBulkClick">
              <a-menu-item key="closeOthersTabs" :disabled="!canCloseOthers">关闭其他</a-menu-item>
              <a-menu-item key="closeAllTabs" :disabled="!canCloseAll">关闭全部</a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>

      <!-- 右键菜单 -->
      <template v-slot:overlay>
        <a-menu class="m-tabs-menu" @click="handleClick">
          <a-menu-item key="reload">
            <SyncOutlined /> <a>刷新</a>
          </a-menu-item>
          <a-menu-item key="closeOthersTabs">
            <CloseOutlined /> <a>关闭其他</a>
          </a-menu-item>
          <a-menu-item key="closeLeftTabs">
            <ArrowLeftOutlined /> <a>关闭左侧</a>
          </a-menu-item>
          <a-menu-item key="closeRightTabs">
            <ArrowRightOutlined /> <a>关闭右侧</a>
          </a-menu-item>
          <a-menu-item key="closeAllTabs">
            <CloseOutlined /> <a>关闭全部</a>
          </a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue'
  import { useResizeObserver } from '@vueuse/core'
  import {
    SyncOutlined,
    ArrowLeftOutlined,
    ArrowRightOutlined,
    CloseOutlined,
    ControlOutlined,
    LeftOutlined,
    RightOutlined,
  } from '@ant-design/icons-vue'
  import { useRoute, useRouter } from 'vue-router'
  import { storeToRefs } from 'pinia'
  import { useTabsStore, useUserStore } from '@/store'

  const tabStore = useTabsStore()
  const { visitedRoutes } = storeToRefs(tabStore)
  const userStore = useUserStore()
  const { permissions } = storeToRefs(userStore)
  const route = useRoute()
  const router = useRouter()

  const tabActive = ref(route.fullPath)
  const actionsOpen = ref(false)
  const canCloseOthers = computed(() => visitedRoutes.value.some(tab => !tab.meta.affix && tab.path !== route.path))
  const canCloseAll = computed(() => visitedRoutes.value.some(tab => !tab.meta.affix))
  const tabsHost = ref<HTMLElement>()
  const tabsViewport = ref<HTMLElement>()
  const tabsList = ref<HTMLElement>()
  const actionsButton = ref<HTMLElement>()
  const hasOverflow = ref(false)
  const canScrollLeft = ref(false)
  const canScrollRight = ref(false)

  function updateScrollState() {
    const viewport = tabsViewport.value
    if (!viewport || !tabsHost.value || !tabsList.value || !actionsButton.value) return
    // 用未放置箭头时的可用宽度判断溢出，避免箭头本身导致显示状态反复变化。
    const available = tabsHost.value.clientWidth - actionsButton.value.offsetWidth - 6
    hasOverflow.value = tabsList.value.scrollWidth > available + 1
    canScrollLeft.value = viewport.scrollLeft > 1
    canScrollRight.value = viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - 1
  }

  function revealTab(tab?: HTMLElement | null) {
    const viewport = tabsViewport.value
    if (!viewport || !tab) return
    const area = viewport.getBoundingClientRect()
    const bounds = tab.getBoundingClientRect()
    const offset = bounds.left < area.left ? bounds.left - area.left
      : bounds.right > area.right ? bounds.right - area.right : 0
    if (offset) viewport.scrollBy({ left: offset, behavior: 'auto' })
  }

  async function syncTabLayout() {
    await nextTick()
    updateScrollState()
    await nextTick()
    revealTab(tabsList.value?.querySelector<HTMLElement>('.is-active'))
    updateScrollState()
  }

  useResizeObserver(tabsHost, syncTabLayout)
  useResizeObserver(tabsList, syncTabLayout)
  watch(hasOverflow, async () => { await nextTick(); updateScrollState() })
  watch([tabActive, () => visitedRoutes.value.map(tab => `${tab.fullPath}:${tab.meta.title}`).join('|')], syncTabLayout, { flush: 'post' })

  function scrollTabs(direction: number) {
    const viewport = tabsViewport.value
    if (!viewport) return
    viewport.scrollBy({
      left: direction * Math.max(80, viewport.clientWidth * 0.8),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    })
  }

  function handleTabsWheel(event: WheelEvent) {
    if (!hasOverflow.value || event.ctrlKey || event.metaKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
    event.preventDefault()
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? tabsViewport.value?.clientWidth || 1 : 1
    tabsViewport.value?.scrollBy({ left: event.deltaY * unit })
  }

  function handleTabKeydown(event: KeyboardEvent) {
    if (!(event.target instanceof HTMLElement) || event.target.getAttribute('role') !== 'tab') return
    const buttons = [...tabsList.value!.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
    const index = buttons.indexOf(event.target as HTMLButtonElement)
    let target: HTMLButtonElement | undefined
    if (event.key === 'ArrowLeft') target = buttons[Math.max(0, index - 1)]
    else if (event.key === 'ArrowRight') target = buttons[Math.min(buttons.length - 1, index + 1)]
    else if (event.key === 'Home') target = buttons[0]
    else if (event.key === 'End') target = buttons[buttons.length - 1]
    if (!target) return
    event.preventDefault()
    target.focus({ preventScroll: true })
    revealTab(target.closest<HTMLElement>('.workspace-tab'))
  }

  const handleTabClick = (path: string | number) => {
    if (typeof path === 'string' && path !== route.fullPath) router.push(path)
  }
  const handleTabRemove = (path: string | number) => {
    const tab = visitedRoutes.value.find(item => item.fullPath === path)
    if (!tab || tab.meta.affix || visitedRoutes.value.length <= 1) return
    tabStore.delVisitedRoute(tab)
    if (path === route.fullPath) router.push(visitedRoutes.value[visitedRoutes.value.length - 1].fullPath)
  }

  function rememberPage() {
    actionsOpen.value = false
    for (const fixed of router.getRoutes().filter(item => item.meta.affix)) {
      const resolved = router.resolve({ name: fixed.name })
      tabStore.addVisitedRoute({
        name: String(fixed.name), path: resolved.path, fullPath: resolved.fullPath,
        meta: { title: String(fixed.meta.title ?? fixed.name), affix: true }
      })
    }
    if (typeof route.name !== 'string' || route.meta.tagHidden) return
    const permission = permissions.value.find((item: any) => item.actionName === route.name)
    tabStore.addVisitedRoute({
      name: route.name,
      path: route.path,
      fullPath: route.fullPath,
      meta: { title: permission?.name || String(route.meta.title ?? route.name), affix: Boolean(route.meta.affix) }
    })
    tabActive.value = route.fullPath
  }
  watch(() => route.fullPath, rememberPage, { immediate: true })

  const handleBulkClick = (event: { key: string }) => {
    actionsOpen.value = false
    return handleClick(event)
  }

  const handleClick = async ({ key }: { key: string }) => {
    const current = visitedRoutes.value.find(tab => tab.fullPath === route.fullPath)
    if (!current) return
    switch (key) {
      case 'reload':
        router.push({ name: 'redirect' })
        break
      case 'closeOthersTabs':
        tabStore.delOthersVisitedRoutes(current)
        break
      case 'closeLeftTabs':
        tabStore.delLeftVisitedRoutes(current)
        break
      case 'closeRightTabs':
        tabStore.delRightVisitedRoutes(current)
        break
      case 'closeAllTabs':
        await router.push({ name: 'home' })
        if (route.name !== 'home') return
        tabStore.delAllVisitedRoutes()
        rememberPage()
        break
    }
  }
</script>

<style lang="less">
#m-tabs {
  flex: none; height: var(--tabs-height); min-width: 0; padding: 4px 10px;
  background: var(--bg-deep); border-bottom: 1px solid var(--border-line);
  .m-tabs-content { display: flex; align-items: center; gap: 6px; height: 100%; min-width: 0; }
  .tabs-viewport { flex: 1; min-width: 0; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; overscroll-behavior-x: contain; }
  .tabs-viewport::-webkit-scrollbar { display: none; }
  .tabs-list { display: flex; align-items: center; gap: 3px; width: max-content; }
  .workspace-tab {
    display: flex; flex: none; align-items: center; height: 29px; color: var(--text-sub);
    background: transparent; border: 1px solid transparent; border-radius: var(--radius-control);
  }
  .workspace-tab.is-active { color: var(--accent); background: var(--accent-soft); border-color: var(--border-glow); }
  .workspace-tab:hover:not(.is-active) { background: var(--bg-hover); }
  .workspace-tab-label { height: 100%; padding: 0 10px; border: 0; border-radius: inherit; background: transparent; color: inherit; font-size: 13px; white-space: nowrap; cursor: pointer; }
  .workspace-tab-label:focus-visible { outline-offset: -2px; }
  .workspace-tab-close { display: inline-grid; place-items: center; flex: none; width: 16px; height: 20px; padding: 0; margin-right: 6px; border: 0; border-radius: 3px; background: transparent; color: var(--text-dim); font-size: 10px; cursor: pointer; }
  .workspace-tab-close:hover { background: var(--bg-hover); color: var(--accent); }
  .tabs-actions-button, .tabs-scroll-button {
    flex: none; width: 28px; height: 28px;
    border: 1px solid var(--border-line-2); border-radius: var(--radius-sm);
    background: var(--bg-panel-2); color: var(--text-sub);
  }
  .tabs-actions-button:hover, .tabs-scroll-button:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); }
  .tabs-scroll-button:disabled { opacity: .35; cursor: default; }
}

.workspace-tabs-actions-menu .ant-dropdown-menu {
  min-width: 120px; padding: 4px; border: 1px solid var(--border-line);
  border-radius: var(--radius-sm); background: var(--bg-panel); box-shadow: var(--shadow-panel);
}
.workspace-tabs-actions-menu .ant-dropdown-menu-item { padding: 6px 12px; font-size: 13px; }
</style>
