<template>
  <a-popover trigger="click" placement="bottomRight" overlay-class-name="console-appearance">
    <template #content>
      <fieldset>
        <legend>界面亮度</legend>
        <a-radio-group v-model:value="brightness" button-style="solid">
          <a-radio-button value="light">日间</a-radio-button>
          <a-radio-button value="dark">夜间</a-radio-button>
        </a-radio-group>
      </fieldset>
      <fieldset>
        <legend>强调色</legend>
        <div class="palette">
          <button v-for="(label, key) in accents" :key="key" type="button"
            :aria-pressed="accent === key" @click="accent = key">{{ label }}</button>
        </div>
      </fieldset>
    </template>
    <button type="button" class="console-icon-button" title="主题设置" aria-label="主题设置">
      <BgColorsOutlined />
    </button>
  </a-popover>
</template>

<script setup lang="ts">
  import { BgColorsOutlined } from '@ant-design/icons-vue'
  import { accent, accents, brightness } from '@/theme'
</script>

<style scoped>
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
