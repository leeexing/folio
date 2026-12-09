<template>
  <header class="m-header">
    <button
      type="button" class="nav-toggle" :title="toggleLabel" :aria-label="toggleLabel"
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
    <time class="header-clock" :datetime="now.toISOString()">
      <span>{{ clock.date }}</span> <span>{{ clock.time }}</span>
    </time>
    <div class="userinfo">
      <SvgIcon name="avatar" size="28" />
      <span>{{ userStore.userName }}</span>
      <Logout />
    </div>
  </header>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useNow } from '@vueuse/core'
  import { MenuFoldOutlined, MenuUnfoldOutlined, RightOutlined } from '@ant-design/icons-vue'
  import { useRoute } from 'vue-router'
  import { useUserStore } from '@/store'
  import { formatTimestamp } from '@/utils/datetime'
  import Logout from './Logout.vue'

  const props = defineProps<{ expanded: boolean }>()
  const emit = defineEmits<{ (event: 'toggle'): void }>()
  const toggleLabel = computed(() => props.expanded ? '收起菜单' : '展开菜单')
  const route = useRoute()
  const userStore = useUserStore()
  const now = useNow({ interval: 1000 })
  const clock = computed(() => {
    const [date, time] = formatTimestamp(now.value.getTime()).split(' ')
    return { date, time }
  })
</script>

<style scoped>
  .m-header {
    display: flex;
    flex: none;
    align-items: center;
    gap: 17px;
    height: 70px;
    padding: 0 clamp(14px, 2.2vw, 32px);
    border-bottom: 1px solid #dde5e8;
    background: #fff;
  }
  .nav-toggle {
    display: grid;
    place-items: center;
    flex: none;
    width: 34px;
    height: 34px;
    border: 1px solid #d9e3e5;
    border-radius: 8px;
    background: #fff;
    color: #435963;
    font-size: 16px;
    cursor: pointer;
  }
  .nav-toggle:hover { color: #176958; border-color: #7fb8aa; background: #f1f9f6; }
  .page-location, .userinfo { display: flex; align-items: center; gap: 10px; }
  .page-location { white-space: nowrap; color: #1c333e; }
  .group-name { color: #667983; font-size: 13px; }
  .separator { color: #9aa9ad; font-size: 9px; }
  .page-location strong { font-size: 16px; }
  .header-clock {
    margin-left: auto;
    white-space: nowrap;
    color: #526871;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
  }
  .userinfo { color: #40555f; }
  @media (max-width: 760px) {
    .m-header { height: 56px; gap: 12px; }
    .group-name, .separator { display: none; }
    .header-clock { display: grid; text-align: right; font-size: 12px; line-height: 1.3; }
    .page-location { min-width: 0; }
    .page-location strong { overflow: hidden; text-overflow: ellipsis; }
  }
</style>
