<template>
  <a-popover v-model:open="open" trigger="click" placement="bottomRight" overlay-class-name="console-appearance">
    <template #content>
      <fieldset>
        <legend>切换外观</legend>
        <a-radio-group v-model:value="brightness" button-style="solid">
          <a-radio-button value="light">日间</a-radio-button>
          <a-radio-button value="dark">夜间</a-radio-button>
        </a-radio-group>
      </fieldset>
      <fieldset>
        <legend>主题配色</legend>
        <div class="palette">
          <button v-for="(label, key) in accents" :key="key" type="button"
            :aria-pressed="accent === key" @click="accent = key">{{ label }}</button>
        </div>
      </fieldset>
    </template>
    <button type="button" class="console-icon-button" :class="{ 'console-header-pill settings-pill': pill }"
      title="设置" aria-label="设置" :aria-expanded="open" @keydown.esc="open = false">
      <SettingOutlined />
    </button>
  </a-popover>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { SettingOutlined } from '@ant-design/icons-vue'
  import { accent, accents, brightness } from '@/theme'

  defineProps<{ pill?: boolean }>()
  const open = ref(false)
</script>

<style scoped>
  .settings-pill { width: 40px; padding: 0; justify-content: center; font-size: 18px; }
  .settings-pill:hover { border-color: var(--accent); background: var(--bg-hover); }
  fieldset { border: 0; padding: 0; margin: 0; }
  fieldset + fieldset { margin-top: 16px; }
  legend { font-size: 13px; color: var(--text-sub); margin-bottom: 7px; }
  .palette { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .palette button {
    background: var(--bg-panel); color: var(--text-sub); border: 1px solid var(--border-line-2);
    border-radius: var(--radius-control); padding: 3px 8px; cursor: pointer;
  }
  .palette button[aria-pressed="true"] { color: var(--accent); border-color: var(--accent); background: var(--accent-soft); }
</style>
