<template>
  <div class="m-dynamic">
    <div class="motion-preview">
      <label for="nux-destination">目的地</label>
      <NuxSelect
        id="nux-destination" v-model="destination" :options="destinations" :width="272"
        heading="选择目的地 / ENDPOINT" label="目的地" :effect="selectEffect"
      />
      <label for="destination-effect">下拉动效</label>
      <select id="destination-effect" v-model="selectEffect">
        <optgroup v-for="[group, choices] in selectEffectGroups" :key="group" :label="group">
          <option v-for="[id, text] in choices" :key="id" :value="id">{{ text }}</option>
        </optgroup>
        <option value="shuffle">随机轮播（不重复）</option>
      </select>
    </div>
    <div class="motion-preview">
      <label for="nux-effect">详情窗动效</label>
      <select id="nux-effect" v-model="effect">
        <optgroup v-for="[group, effects] in effectGroups" :key="group" :label="group">
          <option v-for="[id, label] in effects" :key="id" :value="id">{{ label }}</option>
        </optgroup>
        <option value="shuffle">随机轮播（不重复）</option>
      </select>
      <a-button type="primary" @click="nuxOpen = true">预览动效</a-button>
    </div>
    <NuxModal
      v-model:open="nuxOpen"
      :effect="effect"
      :width="372"
      :color="interrupted ? '#ec5987' : '#7ec4fb'"
      title="SeaMeWe-5"
      maskTransparent
    >
      <span class="cable-status">{{ interrupted ? '● 线路中断' : '● 运行正常' }}</span>
      <svg class="cable-trace" viewBox="0 0 216 88" role="img" aria-label="线路走向">
        <polyline :points="trace.map(p => p.join(',')).join(' ')" fill="none" stroke="currentColor" stroke-width="1.4" />
        <circle v-for="([x, y], i) in trace" :key="x" :cx="x" :cy="y" :r="i % 2 === 0 || i === trace.length - 1 ? 1.9 : 0" fill="currentColor" />
      </svg>
      <div class="cable-metrics"><div><b>19,036</b>线路长度 · km</div><div><b>20</b>登陆站</div></div>
      <div class="cable-ends">马赛 → 新加坡</div>
      <template #footer="{ transition, waving }">
        <button type="button" class="nux-primary cable-action" :disabled="waving" @click="transition(toggleCable)">
          {{ interrupted ? '修复线路' : '切断线路' }}
        </button>
      </template>
    </NuxModal>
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
import { NuxModal, effectGroups, type NuxModalEffect } from '@/components/nux-modal'
import { NuxSelect, selectEffectGroups, type NuxSelectEffect } from '@/components/nux-select'
import GlassDialog from "@/components/GlassDialog.vue";

const detailOpen = ref(false)
const destination = ref('SIN')
const selectEffect = ref<NuxSelectEffect>('top')
const destinations = [
  { value: 'SIN', code: 'SIN', label: '新加坡', description: 'Singapore' },
  { value: 'TYO', code: 'TYO', label: '东京', description: 'Tokyo' },
  { value: 'BOM', code: 'BOM', label: '孟买', description: 'Mumbai' },
  { value: 'DXB', code: 'DXB', label: '迪拜', description: 'Dubai' }
]
const nuxOpen = ref(false)
const effect = ref<NuxModalEffect>('side')
const interrupted = ref(false)
const toggleCable = () => { interrupted.value = !interrupted.value }
const trace = [[16,11],[23,18],[36,22],[58,29],[66,30],[67,35],[77,47],[86,60],[105,58],[122,58],[139,61],[148,66],[155,69],[172,64],[187,69],[200,76]]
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
.motion-preview { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
.motion-preview select { padding: 6px 10px; border: 1px solid #97a5aa; border-radius: 6px; font: inherit; color: inherit; background: transparent; }
.cable-status, .cable-trace { color: var(--nux-tone); }
.cable-trace { display: block; width: 100%; height: 85px; margin: 12px 0; background: radial-gradient(ellipse, color-mix(in srgb, var(--nux-tone) 8%, transparent), transparent 70%); }
.cable-metrics { display: flex; justify-content: space-between; }
.cable-metrics, .cable-ends { font-size: 12px; color: #93a3b7; }
.cable-metrics b { display: block; font: 20px Consolas, monospace; color: #e6eaf1; }
.cable-ends { margin-top: 10px; }
.cable-action { width: 100%; }
.m-dynamic {
  position: relative;
  height: 100%;
  padding: 10px;
  overflow-y: auto;
}

</style>
