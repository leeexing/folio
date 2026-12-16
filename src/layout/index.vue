<template>
  <div class="m-layout">
    <AppHeader :expanded="mobile ? drawerOpen : !collapsed" :compact="!mobile && collapsed" @toggle="toggleMenu" />
    <div class="workspace">
      <SideMenuLocal v-if="!mobile" :collapsed="collapsed" />
      <a-drawer
        v-else destroy-on-close placement="left" title="主导航" :header-style="{ display: 'none' }"
        :width="252" :body-style="{ padding: 0 }" :open="drawerOpen" @close="drawerOpen = false"
      >
        <SideMenuLocal drawer @close="drawerOpen = false" />
      </a-drawer>
      <div class="main">
        <WorkspaceTabs />
        <div class="main-content">
          <router-view v-if="route.meta.independence" />
          <main v-else :class="{ 'page-panels': route.meta.panels, 'is-chat': route.name === 'chat', 'no-padding': route.meta.noPadding }">
            <router-view v-slot="{ Component }">
              <keep-alive :include="visitedRoutes.map(item => item.name)">
                <component :is="Component" />
              </keep-alive>
            </router-view>
          </main>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, watch } from 'vue'
  import { useMediaQuery } from '@vueuse/core'
  import { useRoute } from 'vue-router'
  import { storeToRefs } from 'pinia'
  import { useAppStore, useTabsStore } from '@/store'
  import SideMenuLocal from './menu/SideMenuLocal.vue'
  import WorkspaceTabs from './tabs/index.vue'
  import AppHeader from './header/index.vue'

  const route = useRoute()
  const appStore = useAppStore()
  const { visitedRoutes } = storeToRefs(useTabsStore())
  const mobile = useMediaQuery('(max-width: 760px)')
  const narrow = useMediaQuery('(max-width: 1100px)')
  const narrowExpanded = ref(false)
  const collapsed = computed(() => narrow.value ? !narrowExpanded.value : appStore.isMenuCollapsed)
  const drawerOpen = ref(false)

  function toggleMenu() {
    if (mobile.value) drawerOpen.value = !drawerOpen.value
    else if (narrow.value) narrowExpanded.value = !narrowExpanded.value
    else appStore.changeMenuCollapsed(!appStore.isMenuCollapsed)
  }

  watch([mobile, () => route.fullPath], () => { drawerOpen.value = false })
</script>

<style scoped>
  .m-layout { display: flex; flex-direction: column; height: 100vh; height: 100dvh; overflow: hidden; background: var(--body-bg); }
  .workspace, .main { display: flex; flex: 1; min-width: 0; min-height: 0; }
  .main { flex-direction: column; }
  .main-content { flex: 1; min-height: 0; min-width: 0; padding: var(--gap-module); }
  main { height: 100%; overflow: auto; padding: 16px; border: 1px solid var(--border-line); border-radius: var(--radius); background: var(--bg-panel); box-shadow: var(--shadow-panel); }
  main.is-chat { max-width: 900px; margin: 0 auto; }
  main.no-padding, main.page-panels { padding: 0; }
  main.page-panels { border: 0; box-shadow: none; background: transparent; }
</style>
