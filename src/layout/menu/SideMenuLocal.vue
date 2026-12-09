<template>
  <aside class="workspace-nav" :class="{ compact: collapsed }" aria-label="侧边栏">
    <div class="nav-brand">
      <span class="brand-mark" :title="collapsed ? APP_TITLE : undefined"><SvgIcon name="logo" size="36" /></span>
      <strong v-if="!collapsed">{{ APP_TITLE }}</strong>
      <button v-if="drawer" class="close-nav" type="button" aria-label="关闭菜单" @click="emit('close')">
        <CloseOutlined />
      </button>
    </div>

    <nav ref="navigation" class="nav-list" aria-label="主导航">
      <section v-for="[group, links] in groups" :key="group" :aria-label="group" class="nav-section">
        <h2 v-if="!collapsed">{{ group }}</h2>
        <RouterLink
          v-for="link in links" :key="link.name" :to="{ name: link.name }"
          class="nav-link" exact-active-class="selected" :aria-label="link.title"
          :title="collapsed ? link.title : undefined" @click="drawer && emit('close')"
        >
          <component :is="icons[link.name] || AppstoreOutlined" aria-hidden="true" />
          <span v-if="!collapsed">{{ link.title }}</span>
        </RouterLink>
      </section>
    </nav>
  </aside>
</template>

<script setup lang="ts">
  import { APP_TITLE } from '@/config/app'
  import { nextTick, onMounted, ref, watch, type Component } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import {
    ApartmentOutlined, AppstoreOutlined, CloseOutlined,
    CodeSandboxOutlined, ColumnHeightOutlined, DragOutlined, GlobalOutlined,
    HomeOutlined, MessageOutlined, PictureOutlined, PrinterOutlined,
    EyeOutlined, TableOutlined, TeamOutlined, DeploymentUnitOutlined
  } from '@ant-design/icons-vue'

  defineProps<{ collapsed?: boolean; drawer?: boolean }>()
  const emit = defineEmits<{ (event: 'close'): void }>()
  const icons: Record<string, Component> = {
    home: HomeOutlined, chat: MessageOutlined, appManage: AppstoreOutlined, userManage: TeamOutlined,
    drag: DragOutlined, scroll: ColumnHeightOutlined, table: TableOutlined,
    dynamic: DeploymentUnitOutlined, print: PrinterOutlined, imageView: PictureOutlined,
    j3d: CodeSandboxOutlined, rokid: EyeOutlined, xiangwang: ApartmentOutlined, world: GlobalOutlined
  }
  const router = useRouter()
  const route = useRoute()
  const groups = new Map<string, Array<{ name: string; title: string }>>()
  for (const parent of router.options.routes) {
    for (const child of parent.children ?? []) {
      const group = child.meta?.menuGroup ?? parent.meta?.menuGroup
      const title = child.meta?.title
      if (typeof group !== 'string' || typeof title !== 'string' || typeof child.name !== 'string') continue
      if (!groups.has(group)) groups.set(group, [])
      groups.get(group)!.push({ name: child.name, title })
    }
  }

  const navigation = ref<HTMLElement>()
  function revealCurrent() {
    navigation.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
  }
  onMounted(revealCurrent)
  watch(() => route.name, () => nextTick(revealCurrent))
</script>

<style scoped>
  .workspace-nav {
    --nav-muted: #9bacbb;
    width: 222px;
    height: 100%;
    flex: none;
    display: flex;
    flex-direction: column;
    background: radial-gradient(ellipse at 0 0, #254850 0, transparent 43%), #172833;
    color: #f3f8fa;
  }
  .nav-brand {
    min-height: 70px;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 22px;
    border-bottom: 1px solid #ffffff18;
  }
  .brand-mark {
    width: 36px;
    height: 36px;
    flex: none;
    display: grid;
    place-items: center;
  }
  .nav-brand strong { font-size: 19px; font-weight: 650; letter-spacing: .06em; }
  .close-nav { margin-left: auto; padding: 6px; background: none; color: inherit; border: 0; cursor: pointer; }
  .nav-list {
    flex: 1;
    min-height: 0;
    padding: 16px 12px;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: #506171 transparent;
  }
  .nav-section + .nav-section { margin-top: 18px; }
  h2 { margin: 0 12px 7px; color: var(--nav-muted); font-size: 11px; font-weight: 600; letter-spacing: .12em; }
  .nav-link {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 36px;
    margin: 2px 0;
    padding: 0 12px;
    border-radius: 7px;
    color: #d3dfe5;
    font-size: 14px;
    text-decoration: none;
  }
  .nav-link .anticon { flex: none; color: #a7bfc8; font-size: 17px; }
  .nav-link:hover { background: #ffffff0e; color: white; }
  .nav-link.selected {
    color: #edfffc;
    font-weight: 600;
    background: linear-gradient(90deg, #295758, #25464e);
    box-shadow: inset 3px 0 #76dbc5;
  }
  .nav-link.selected .anticon { color: #92e7d5; }
  .nav-link:focus-visible, .close-nav:focus-visible { outline: 2px solid #92e7d5; outline-offset: -2px; }
  .compact { width: 68px; }
  .compact .nav-brand, .compact .nav-link { justify-content: center; padding-inline: 0; }
  .compact .nav-list { padding-inline: 10px; }
  .compact .nav-section + .nav-section { border-top: 1px solid #ffffff18; margin-top: 8px; padding-top: 8px; }
  @media (max-width: 760px) { .workspace-nav { width: 100%; } }
</style>
