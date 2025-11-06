<template>
  <div class="m-common-title">
    <div>
      <slot name="icon">
        <span class="m-common-title-icon"></span>
      </slot>
      <div class="ml-2">{{ title }}</div>
    </div>
    <slot name="info"></slot>
  </div>
</template>

<script setup lang="ts">
  defineProps({
    title: '基本信息'
  })

</script>

<style scoped lang='less'>
.m-common-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  > div {
    display: flex;
    align-items: center;
  }
  &-icon {
    display: inline-block;
    width: 4px;
    height: 16px;
    background-color: var(--color-primary);
  }
}
</style>
