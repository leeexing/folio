<template>
  <template v-if="type === 'text'">
    <span v-if="tags.length <= length">
      {{ tags.join(', ') }}
    </span>
    <a-tooltip
      v-if="tags.length > length"
      :title="tags.join(', ')"
      color="#fff"
      overlayClassName="nuc-tooltip"
    >
      {{ tags.slice(0, length).join(', ') + ' ...' }}
    </a-tooltip>
  </template>
  <template v-if="type === 'tag'">
    <a-tag
      v-for="(item, index) in tags.slice(0, length)"
      :key="item.name"
      :bordered="false"
      :style="{'background-color': item.color + '20', color: item.color}"
    >
      <TheEllipsisText :value="item.name" :length="8" />
    </a-tag>
    <a-popover v-if="tags.length > length">
      <template #content>
        <a-tag
          v-for="(item, index) in tags"
          :key="item.name"
          :bordered="false"
          :style="{'background-color': item.color + '20', color: item.color}"
          :class="{'ml-8px': index === 0}"
        >
          {{ item.name }}
        </a-tag>
      </template>
      <EllipsisOutlined />
    </a-popover>
  </template>
</template>

<script setup lang="ts">
  import {
    EllipsisOutlined,
  } from '@ant-design/icons-vue'

  defineProps({
    tags: {
      type: Array,
      default() {
        return []
      }
    },
    length: {
      type: Number,
      default: 2
    },
    type: {
      type: String,
      default: 'tag'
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