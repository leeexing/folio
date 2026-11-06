<template>
  <div id="world" ref="worldRef"></div>
</template>

<script lang="ts" setup>
  import { ref, onMounted } from 'vue';
  import { World } from '@/assets/js/world.js';

  const worldRef = ref(null);

  onMounted(() => {
    const world = new World(worldRef.value);
    world.init();
  })
</script>

<style lang="less" scoped>
#world {
  width: 100%;
  height: 100%;
}
</style>
