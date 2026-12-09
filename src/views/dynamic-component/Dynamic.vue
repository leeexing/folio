<template>
  <div class="m-dynamic">
    <!-- <a-button class="m-2" @click="showRemoteChild = true">加载远程组件</a-button> -->
    <a-space wrap>
      <a-button type="primary" @click="fetchData">加载远程组件</a-button>
      <a-button @click="detailOpen = true">查看线路详情</a-button>
      <a-button @click="glassDialog = true">GlassDialog</a-button>
    </a-space>
    <!-- <RemoteChild v-if="showRemoteChild" /> -->

    <GlassModal v-model:open="detailOpen" />

    <template v-for="item in comps">
      <component :is="item.comp"></component>
    </template>

    <a-button @click="open = !open">海缆线路 · SeaMeWe-5</a-button>
    <OpticalDialog v-model="open" title="线路详情" :tone="off ? '236,89,135' : '126,196,251'" :action-text="off ? '修复线路' : '切断线路'" @action="off = !off">
      <div class="eyebrow">SUBSEA CABLE / 02</div>
      <h4>SeaMeWe-5</h4>
      <span class="state">{{ off ? '● 线路中断' : '● 运行正常' }}</span>
      <svg class="trace" viewBox="0 0 216 88"><polyline points="16,11 38,22 55,18 80,45 105,49 133,70 155,63 200,76" fill="none" stroke="rgb(var(--tone))" stroke-width="1.4"/></svg>
      <div class="met"><div><b>19,036</b><small>线路长度 · km</small></div><div><b>20</b><small>登陆站</small></div></div>
      <p class="ends">马赛 → 新加坡</p>
    </OpticalDialog>

    <GlassDialog v-model="glassDialog" width="600px" height="800px" title="线路详情">
      <template #media>
        <div class="eyebrow">SUBSEA CABLE / 02</div>
        <h4>SeaMeWe-5</h4>
        <span class="state">{{ off ? '● 线路中断' : '● 运行正常' }}</span>
        <svg class="trace" viewBox="0 0 216 88"><polyline points="16,11 38,22 55,18 80,45 105,49 133,70 155,63 200,76" fill="none" stroke="rgb(var(--tone))" stroke-width="1.4"/></svg>
        <div class="met"><div><b>19,036</b><small>线路长度 · km</small></div><div><b>20</b><small>登陆站</small></div></div>
        <p class="ends">马赛 → 新加坡</p>
      </template>
    </GlassDialog>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, ref, onMounted } from "vue";
import * as Vue from "vue";
import { consoleTheme } from '@/theme'
import * as echarts from 'echarts'
import { loadModule } from "vue3-sfc-loader"
import api from '@/api'
import GlassModal from '@/components/GlassModal.vue'
import GlassDialog from "@/components/GlassDialog.vue";

const detailOpen = ref(false)
const open = ref(false)
const off = ref(false)
const glassDialog = ref(false)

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
    'console-theme': { consoleTheme },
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
  position: relative;
  height: 100%;
  padding: 10px;
  overflow-y: auto;
}

</style>
