<template>
  <div id="world" ref="worldRef">
    <section class="soldier-controls" aria-label="士兵交互控制">
      <h2>士兵交互</h2>
      <p>点击画布后使用 W / A / S / D 移动，按住 Shift 奔跑，松键停止。</p>
      <div class="action-buttons" role="group" aria-label="原地动作预览">
        <button
          v-for="action in actions"
          :key="action.value"
          type="button"
          :disabled="!state.ready"
          :aria-pressed="state.action === action.value"
          @click="world?.selectAction(action.value)"
        >{{ action.label }}</button>
      </div>
      <label class="follow-control">
        <input type="checkbox" :checked="state.follow" @change="setFollow" />第三人称跟随
      </label>
      <p class="control-tip">动作按钮为原地预览；鼠标拖动旋转镜头，滚轮缩放。</p>
      <div class="soldier-status" role="status">
        <template v-if="state.ready">当前动作：{{ actionName }} · X {{ state.x }} / Z {{ state.z }}</template>
        <template v-else>{{ loadError || '士兵模型加载中…' }}</template>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { computed, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref } from 'vue'
import { World } from '@/assets/js/soldier.js'

const worldRef = ref<HTMLDivElement>()
let world: InstanceType<typeof World> | undefined
const state = ref({ ready: false, action: 'Idle', follow: true, x: 0, z: 0 })
const loadError = ref('')
const actions = [
  { value: 'Idle', label: '待机' },
  { value: 'Walk', label: '行走' },
  { value: 'Run', label: '奔跑' }
]
const actionName = computed(() => actions.find((action) => action.value === state.value.action)?.label ?? '待机')
const setFollow = (event: Event) => world?.setFollowEnabled((event.target as HTMLInputElement).checked)

onMounted(() => {
  if (!worldRef.value) return
  world = new World(worldRef.value, {
    onStateChange: (next: typeof state.value) => { state.value = next },
    onError: (message: string) => { loadError.value = message }
  })
  try {
    world.init()
  } catch (error) {
    console.error('士兵场景初始化失败：', error)
    loadError.value = '三维场景初始化失败，请刷新页面重试'
    world.dispose()
  }
})
onActivated(() => world?.start())
onDeactivated(() => world?.stop())
onBeforeUnmount(() => {
  world?.dispose()
  world = undefined
})
</script>

<style lang="less" scoped>
#world {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 480px;
  overflow: hidden;

  :deep(canvas) {
    display: block;

    &:focus-visible { outline: 2px solid #38c9ff; outline-offset: -2px; }
  }

  .soldier-controls {
    position: absolute;
    top: 16px;
    left: 16px;
    z-index: 1;
    width: min(350px, calc(100% - 32px));
    padding: 16px;
    border: 1px solid rgb(255 255 255 / 25%);
    border-radius: 8px;
    background: rgb(7 19 34 / 90%);
    color: #e6f7ff;

    h2 { margin: 0 0 10px; color: inherit; font-size: 16px; }
    p { margin: 8px 0; font-size: 13px; line-height: 1.6; }
  }

  .action-buttons {
    display: flex;
    gap: 8px;
    margin: 12px 0;

    button {
      flex: 1;
      padding: 7px;
      border: 1px solid rgb(56 201 255 / 35%);
      border-radius: 4px;
      background: transparent;
      color: inherit;
      cursor: pointer;

      &[aria-pressed='true'] { border-color: #38c9ff; background: rgb(56 201 255 / 20%); }
      &:disabled { opacity: 0.5; cursor: wait; }
    }
  }

  .follow-control { display: flex; align-items: center; gap: 8px; font-size: 13px; }
  .control-tip { color: #8baac4; }
  .soldier-status { margin-top: 12px; padding-top: 10px; border-top: 1px solid rgb(255 255 255 / 15%); font-size: 12px; }
}
</style>
