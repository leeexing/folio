<template>
  <div class="m-layout">
    <SideMenuLocal v-if="!mobile" :collapsed="appStore.isMenuCollapsed" />
    <a-drawer
      v-else placement="left" title="主导航" :header-style="{ display: 'none' }"
      :width="252" :body-style="{ padding: 0 }" :open="drawerOpen" @close="drawerOpen = false"
    >
      <SideMenuLocal drawer @close="drawerOpen = false" />
    </a-drawer>
    <div class="main">
      <AppHeader :expanded="mobile ? drawerOpen : !appStore.isMenuCollapsed" @toggle="toggleMenu" />
      <div class="main-content">
        <router-view v-if="route.meta.independence" />
        <main v-else :class="{ 'is-chat': route.name === 'chat', 'no-padding': route.meta.noPadding }">
          <router-view v-slot="{ Component }">
            <keep-alive :include="visitedRoutes.map((item: IRoute) => item.name)">
              <component :is="Component" />
            </keep-alive>
          </router-view>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { useMediaQuery } from '@vueuse/core'
  import { useRoute } from 'vue-router'
  import { storeToRefs } from 'pinia'
  import { useAppStore, useTabsStore } from '@/store'
  import type { IRoute } from '@/types/route'
  import SideMenuLocal from './menu/SideMenuLocal.vue'
  import AppHeader from './header/index.vue'

  const route = useRoute()
  const appStore = useAppStore()
  const { visitedRoutes } = storeToRefs(useTabsStore())
  const mobile = useMediaQuery('(max-width: 760px)')
  const drawerOpen = ref(false)

  function toggleMenu() {
    if (mobile.value) drawerOpen.value = !drawerOpen.value
    else appStore.changeMenuCollapsed(!appStore.isMenuCollapsed)
  }

  watch([mobile, () => route.fullPath], () => { drawerOpen.value = false })
</script>

<style scoped>
  .m-layout {
    display: flex;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    background: #f2f5f6;
  }
  .main { display: flex; flex: 1; flex-direction: column; min-width: 0; }
  .main-content { flex: 1; min-height: 0; padding: clamp(12px, 1.6vw, 24px); }
  main {
    height: 100%;
    padding: 16px;
    border: 1px solid #dce4e6;
    border-radius: 12px;
    background: #fff;
    box-shadow: 0 3px 12px #1a343e08;
  }
  main.is-chat { max-width: 900px; margin: 0 auto; }
  main.no-padding { padding: 0; }
  @media (max-width: 760px) {
    .main-content { padding: 8px; }
    main { padding: 10px; border-radius: 8px; }
  }
</style>
