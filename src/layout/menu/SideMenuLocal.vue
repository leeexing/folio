<template>
  <aside class="workspace-nav" :class="{ compact: collapsed }" aria-label="侧边栏">
    <div v-if="drawer" class="nav-brand">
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
  import { nextTick, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { AppstoreOutlined, CloseOutlined } from '@ant-design/icons-vue'
  import { icons, navigationGroups } from './navigation'

  defineProps<{ collapsed?: boolean; drawer?: boolean }>()
  const emit = defineEmits<{ (event: 'close'): void }>()
  const router = useRouter()
  const route = useRoute()
  const groups = navigationGroups(router.options.routes)

  const navigation = ref<HTMLElement>()
  function revealCurrent() {
    navigation.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
  }
  onMounted(revealCurrent)
  watch(() => route.name, () => nextTick(revealCurrent))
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
  .nav-list { flex: 1; min-height: 0; overflow-y: auto; padding: 16px 10px; scrollbar-width: thin; }
  .nav-section + .nav-section { margin-top: 16px; }
  h2 { margin: 0 12px 6px; font-size: 12px; font-weight: 600; color: var(--text-sub); }
  .nav-link {
    display: flex; align-items: center; gap: 12px; padding: 0 12px; min-height: 34px;
    margin: 2px 0; border-radius: var(--radius-sm); color: var(--text-sub); text-decoration: none;
  }
  .nav-link .anticon { font-size: 16px; }
  .nav-link:hover { color: var(--text-main); background: var(--bg-hover); }
  .nav-link.selected { color: var(--accent); background: var(--accent-soft); font-weight: 600; box-shadow: inset 3px 0 var(--accent); }
  .compact { width: var(--sidebar-collapsed-width); }
  .compact .nav-link { justify-content: center; padding-inline: 0; }
  .compact .nav-section + .nav-section { border-top: 1px solid var(--border-line); padding-top: 8px; margin-top: 8px; }
  @media (max-width: 760px) { .workspace-nav { width: 100%; } }
</style>
