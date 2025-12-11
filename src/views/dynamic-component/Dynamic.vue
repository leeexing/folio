<template>
  <div class="m-dynamic">
    <!-- <a-button class="m-2" @click="showRemoteChild = true">加载远程组件</a-button> -->
     <a-button type="primary" @click="fetchData">加载远程组件</a-button>
    <!-- <RemoteChild v-if="showRemoteChild" /> -->

    <template v-for="item in comps">
      <component :is="item.comp"></component>
    </template>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, ref, onMounted } from "vue";
import * as Vue from "vue";
import * as echarts from 'echarts'
import { loadModule } from "vue3-sfc-loader"
import api from '@/api'

const showRemoteChild = ref(false);

const options = {
  pathResolve({ refPath, relPath }) {
    if (relPath === ".")
      return refPath;
    if (relPath[0] !== "." && relPath[0] !== "/") return relPath;
    return String(
      new URL(relPath, refPath === undefined ? window.location : refPath)
    );
  },
  moduleCache: {
    vue: Vue,
    echarts,
    api
  },
  async getFile(url) {
    const res = await fetch(url);
    const code = await res.text();
    return code;
  },
  addStyle(textContent) {
    const style = Object.assign(document.createElement("style"), {
      textContent,
    });
    const ref = document.head.getElementsByTagName("style")[0] || null;
    document.head.insertBefore(style, ref);
  },
};

const comps = ref([])
const data = [
  {
    id: 'demo',
    name: 'Demo',
    src: '/dynamic-components/Demo.vue',
  },
  {
    id: 'test',
    name: 'Test',
    src: '/dynamic-components/Test.vue',
  },
]

const fetchDynamicComponent = (src) => {
  const comp = defineAsyncComponent(async () => {
    const res = await loadModule(
      src,
      options
    );
    return res;
  });
  return comp
}

const RemoteChild = defineAsyncComponent(async () => {
  const res = await loadModule(
    "/dynamic-components/Demo.vue",
    options
  );
  console.log("res", res);
  return res;
});

const fetchData = () => {
  data.forEach(item => {
    const obj = {
      id: item.id,
      name: item.name,
      comp: fetchDynamicComponent(item.src)
    }
    comps.value.push(obj)
  })
  console.log(comps.value)
}

onMounted(() => {

})
</script>

<style lang="less" scoped>
.m-dynamic {
  height: 100%;
  padding: 10px;
  overflow-y: auto;
}
</style>
