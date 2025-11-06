<template>
  <div class="m-layout">
    <!-- <SideMenu /> -->
    <!-- <SideMenuL /> -->
    <div class="main">
      <AppHeader />
      <div class="main-content">
        <router-view v-if="route.meta.independence" />
        <main
          v-else
          :class="{
            'is-chat': route.name === 'chat',
            'no-padding': route.meta.noPadding,
          }"
        >
          <router-view v-slot="{ Component }">
            <keep-alive :include="visitedRoutes.map((item: any) => item.name)">
              <component :is="Component"></component>
            </keep-alive>
          </router-view>
          <!-- <router-view /> -->
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { useRoute } from 'vue-router'
  import { storeToRefs } from 'pinia'
  import { useTabsStore } from '@/store'
  import SideMenuL from './menu/SideMenuLocal.vue'
  import SideMenu from './menu/SideMenu.vue'
  import AppHeader from './header/index.vue'

  const route = useRoute()
  const tabsStore = useTabsStore()
  const { visitedRoutes } = storeToRefs(tabsStore)
  console.log('visitedRoutes', visitedRoutes.value)

  const scaleX = ref(1)
  const scaleY = ref(1)
  onMounted(() => {
    const containerDom = document.querySelector('.main-content main')
    if (containerDom) {
      const { width, height } = containerDom.getBoundingClientRect()
      scaleX.value = width / 1840
      scaleY.value = height / 970
      // scaleX.value = width / 1920
      // scaleY.value = height / 1080
    }
  })
</script>

<style lang="less">
.m-layout {
  min-width: 1200px;
  display: flex;
  height: 100vh;
  background: linear-gradient(#e3f0fe, #f6f9ff);
  overflow-x: auto;

  .main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .main-content {
      height: calc(100vh - 60px);
      padding: 24px 40px;
      overflow-y: hidden;
    }

    main {
      // min-width: 1200px;
      // min-height: calc(100vh - 72px);
      height: 100%;
      padding: 16px;
      background: #FFF;
      filter: drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.10));
      border-radius: 8px;

      &.is-chat {
        max-width: 900px;
        margin: 0 auto;
      }

      &.no-padding {
        padding: 0 !important;
      }
    }
  }
}
</style>
