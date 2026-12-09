<template>
  <div class="home-page">
    <h1>工作台</h1>
    <div class="shortcuts">
      <RouterLink v-for="link in shortcuts" :key="link.name" :to="{ name: link.name }" class="shortcut console-panel">
        <span class="icon-tile"><component :is="icons[link.name]" /></span>
        <strong>{{ link.title }}</strong><ArrowRightOutlined class="arrow" />
      </RouterLink>
    </div>
    <ApplicationDirectory chat-route="chat" />
    <section class="console-panel workspace-pages">
      <h2>功能导航</h2>
      <div class="page-groups">
        <section v-for="[group, links] in groups" :key="group" class="page-group">
          <h3>{{ group }}<span>{{ links.length }} 项</span></h3>
          <RouterLink v-for="link in links" :key="link.name" :to="{ name: link.name }">
            <component :is="icons[link.name]" />{{ link.title }}<RightOutlined class="arrow" />
          </RouterLink>
        </section>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'
  import { ArrowRightOutlined, RightOutlined } from '@ant-design/icons-vue'
  import { icons, navigationGroups } from '@/layout/menu/navigation'
  import ApplicationDirectory from './ApplicationDirectory.vue'

  const pages = navigationGroups(useRouter().options.routes)
  const shortcuts = (pages.get('工作台') ?? []).filter(link => link.name !== 'home')
  const groups = [...pages].filter(([group]) => group !== '工作台')
</script>

<style scoped>
  .home-page a { text-decoration: none; }
  .home-page { display: grid; gap: var(--gap-module); }
  h1 { margin: 10px 10px 6px; font-size: var(--font-size-page-title); font-weight: 600; }
  h2 { margin: 0; padding: 13px 16px; font-size: var(--font-size-list-title); font-weight: 600; border-bottom: 1px solid var(--border-line); }
  .shortcuts, .page-groups { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--gap-module); }
  .shortcut { display: flex; align-items: center; gap: 14px; padding: 20px; color: var(--text-main); }
  .shortcut:hover, .page-group a:hover { color: var(--accent); background: var(--accent-soft); }
  .icon-tile { display: grid; place-items: center; flex: none; width: 40px; height: 40px; font-size: 20px; border-radius: var(--radius-sm); background: var(--accent-soft); color: var(--accent); }
  .arrow { margin-left: auto; color: var(--text-dim); font-size: 12px; }
  .page-groups { padding: 16px; gap: 16px; }
  .page-group { min-width: 0; }
  h3 { margin: 0 0 6px; padding: 8px 10px; display: flex; align-items: center; justify-content: space-between; font-size: 13px; font-weight: 600; border-radius: 4px; background: var(--bg-panel-2); }
  h3 span { font-size: 12px; font-weight: 400; color: var(--text-sub); }
  .page-group a { display: flex; gap: 10px; align-items: center; padding: 8px 10px; border-radius: 4px; color: var(--text-sub); }
  @media (max-width: 680px) { .shortcut { padding: 12px 4px; gap: 6px; flex-direction: column; font-size: 13px; } .shortcut .arrow { display: none; } .page-groups { grid-template-columns: 1fr; } }
</style>
