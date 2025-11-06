<template>
  <span v-if="!value || value.length <= length">
    {{ value }}
  </span>
  <a-tooltip
    v-else
    :title="value"
    :color="color"
    overlayClassName="nuc-tooltip"
  >
    <span v-if="showType === 'start'">
      {{ value.slice(0, length) + '...' }}
    </span>
    <span v-if="showType === 'middle'">
      {{ value.slice(0, 3) + '...' + value.slice(-1 * (length - 3)) }}
    </span>
    <span v-if="showType === 'end'">
      {{ '...' + value.slice(-1 * length) }}
    </span>
  </a-tooltip>
</template>

<script setup lang="ts">
  defineProps({
    value: {
      type: String
    },
    length: {
      type: Number,
      default: 15
    },
    color: {
      type: String,
      default: '#fff'
    },
    showType: {
      type: String,
      default: 'start'
    }
  })
</script>

<style lang="less">
.nuc-tooltip {
  .ant-tooltip-inner {
    padding: 10px;
    color: var(--color-text-primary);
  }
}
</style>
