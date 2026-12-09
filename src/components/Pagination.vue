<template>
  <div class="m-pagination">
    <a-pagination
      size="small"
      responsive
      :current="props.page"
      :total="props.total"
      :pageSize="props.pageSize"
      :pageSizeOptions="['20', '30', '50', '100']"
      show-size-changer
      show-quick-jumper
      @change="handleChange"
    />
    <div class="total">
      共 <span>{{ props.total }}</span> 项
    </div>
  </div>
</template>

<script setup lang="ts">
  const props = defineProps({
    page: {
      type: Number,
      default: 1
    },
    pageSize: {
      type: Number,
      default: 20
    },
    total: {
      type: Number,
      default: 0
    },
    updateFn: {
      type: Function,
      default() {
        return '更新函数必须是一个函数'
      }
    }
  })
  const { updateFn } = props
  const emit = defineEmits([
    'update:page',
    'update:pageSize',
    'onChange'
  ])
  const handleChange = (page: number, pageSize: number) => {
    if (pageSize !== props.pageSize) {
      emit('update:page', 1)
      emit('update:pageSize', pageSize)
    } else {
      emit('update:page', page)
    }
    updateFn()
  }
</script>

<style scoped>
  .m-pagination { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 6px 12px; padding: 6px 16px; border-top: 1px solid var(--border-line); font-variant-numeric: tabular-nums; }
  .total { color: var(--text-sub); font-size: 13px; }
</style>
