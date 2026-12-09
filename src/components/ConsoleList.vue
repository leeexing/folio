<template>
  <div class="console-list">
    <form class="query-card console-panel" @submit.prevent="emit('query')">
      <label :for="fieldId">{{ fieldLabel }}</label>
      <a-input :id="fieldId" :value="modelValue" allow-clear :placeholder="'请输入' + fieldLabel"
        @update:value="emit('update:modelValue', $event)" />
      <div class="query-actions">
        <a-button type="primary" html-type="submit"><template #icon><SearchOutlined /></template>查询</a-button>
        <a-button @click="reset">重置</a-button>
      </div>
    </form>
    <section class="data-card console-panel" :aria-label="title">
      <header>
        <h1>{{ title }}</h1>
        <a-button type="primary" @click="emit('add')"><template #icon><PlusOutlined /></template>{{ addLabel }}</a-button>
      </header>
      <div v-if="error" class="load-error" role="alert">{{ error }} <a-button type="link" @click="emit('retry')">重试</a-button></div>
      <div ref="tableRegion" class="table-region">
        <slot :table-height="Math.max(80, height - headerHeight)" />
      </div>
      <slot name="pagination" />
    </section>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { useElementSize } from '@vueuse/core'
  import { PlusOutlined, SearchOutlined } from '@ant-design/icons-vue'

  defineProps<{ title: string; fieldId: string; fieldLabel: string; addLabel: string; modelValue: string; error: string }>()
  const emit = defineEmits<{
    (event: 'update:modelValue', value: string): void
    (event: 'query' | 'retry' | 'add'): void
  }>()
  const tableRegion = ref<HTMLElement>()
  const { height } = useElementSize(tableRegion)
  const headerHeight = ref(36)
  onMounted(() => {
    headerHeight.value = parseFloat(getComputedStyle(tableRegion.value!).getPropertyValue('--table-row-height')) || 36
  })
  function reset() {
    emit('update:modelValue', '')
    emit('query')
  }
</script>

<style scoped>
  .console-list { display: flex; flex-direction: column; gap: var(--gap-module); height: 100%; min-height: 250px; }
  .query-card, header, .query-actions { display: flex; align-items: center; }
  .query-card { flex-wrap: wrap; gap: 8px 16px; padding: 6px 16px; font-size: var(--font-size-control); }
  .query-card :deep(.ant-input-affix-wrapper) { width: var(--query-field-width); height: var(--control-height); font-size: var(--font-size-control); }
  .query-card :deep(input), .console-list :deep(.ant-btn) { font-size: var(--font-size-control); }
  .query-actions { margin-left: auto; gap: 6px; }
  .data-card { display: flex; flex: 1; flex-direction: column; min-height: 0; min-width: 0; overflow: hidden; }
  header { padding: 6px 18px; justify-content: space-between; }
  h1 { margin: 0; font-size: var(--font-size-list-title); font-weight: 600; }
  .table-region { flex: 1; min-height: 0; overflow: hidden; }
  .load-error { padding: 3px 16px; color: var(--text-sub); background: var(--bg-panel-2); }
</style>
