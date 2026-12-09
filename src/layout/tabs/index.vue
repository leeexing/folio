<template>
  <div id="m-tabs">
    <a-dropdown :trigger="['contextmenu']">
      <div class="m-tabs-content">
        <a-tabs
          @tab-click="handleTabClick"
          @edit="handleTabRemove"
          v-model:activeKey="tabActive"
          hide-add
          type="editable-card"
        >
          <a-tab-pane
            v-for="item in visitedRoutes"
            :key="item.fullPath"
            :closable="visitedRoutes.length !== 1 && !item.meta.affix"
            :tab="item.meta.title"
          />
        </a-tabs>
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
  import { ref, watch } from 'vue'
  import {
    SyncOutlined,
    ArrowLeftOutlined,
    ArrowRightOutlined,
    CloseOutlined,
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

  const handleClick = ({ key }: { key: string }) => {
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
        tabStore.delAllVisitedRoutes()
        router.push({ name: 'home' }).then(rememberPage)
        break
    }
  }
</script>

<style lang="less">
#m-tabs {
  flex: none; height: var(--tabs-height); min-width: 0; padding: 4px 10px;
  background: var(--bg-deep); border-bottom: 1px solid var(--border-line);
  .ant-tabs-nav { margin: 0; }
  .ant-tabs-nav::before, .ant-tabs-content-holder { display: none; }
  .ant-tabs-tab {
    height: 29px; margin-inline-end: 3px; padding: 0 10px; font-size: 13px;
    background: transparent; border: 1px solid transparent; border-radius: var(--radius-control);
  }
  .ant-tabs-tab-active { background: var(--accent-soft); border-color: var(--border-glow); }
  .ant-tabs-tab-active .ant-tabs-tab-btn { color: var(--accent); }
  .ant-tabs-tab-remove { margin-inline-start: 6px; }
}
</style>
