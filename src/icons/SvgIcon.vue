
<template>
  <svg class="svg-icon" aria-hidden="true" :style="styleObj">
    <use :href="symbolId" fill="currentColor" />
  </svg>
</template>

<script setup lang="ts">
  import { computed } from 'vue'

  const props = defineProps({
    prefix: {
      type: String,
      default: 'nuc',
    },
    name: {
      type: String,
      required: true,
    },
    color: {
      type: String,
      default: '#333',
    },
    size: {
      type: String
    },
    colorFromCss: {
      type: Boolean,
      default: false
    }
  })

  const symbolId = computed(() => `#${props.prefix}-${props.name}`)
  const styleObj = computed(() => {
    if (props.colorFromCss) {
      return {
        fontSize: props.size + 'px'
      }
    } else {
      return {
        color: props.color,
        fontSize: props.size + 'px'
      }

    }
  })
</script>

<style scoped>
.svg-icon {
  width: 1em;
  height: 1em;
  fill: currentColor;
  display: inline-block;
  font-style: normal;
  font-weight: 400;
  font-variant: normal;
  text-transform: none;
  text-rendering: auto;
  line-height: 1;
  overflow: hidden;
}
</style>
