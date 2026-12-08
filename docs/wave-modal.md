# WaveModal

`src/components/WaveModal.vue` 是 Vue 3 波浪弹窗。使用原生 `dialog.showModal()` 管理模态焦点与背景交互，通过径向渐变遮罩实现打开、关闭和内容切换动画，不依赖 D3 或 Canvas。交互示例位于 `/print`。

```vue
<template>
  <button @click="open = true">打开</button>
  <WaveModal ref="modal" v-model:open="open" title="线路详情" :color="color">
    <p>{{ online ? '运行正常' : '线路中断' }}</p>
    <button @click="toggle">切换状态</button>
  </WaveModal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import WaveModal from '@/components/WaveModal.vue'
import type { WaveModalInstance } from '@/components/waveModal'

const modal = ref<WaveModalInstance>()
const open = ref(false)
const online = ref(true)
const color = ref('#7ec4fb')

async function toggle() {
  await modal.value?.transition(() => {
    online.value = !online.value
    color.value = online.value ? '#7ec4fb' : '#ec5987'
  })
}
</script>
```

## 配置

| 属性 | 默认值 | 说明 |
| --- | --- | --- |
| `v-model:open` | 必填 | 关闭时保留内容，播放完关闭动画后隐藏原生 dialog |
| `title` | `''` | 标题，同时作为 dialog 的无障碍名称 |
| `width` | `460` | 数字按 px 处理，也支持 CSS 宽度 |
| `color` | `#7ec4fb` | 主题色；插槽可通过 `var(--wave-modal-color)` 使用 |
| `background` | 深色线性渐变 | 支持 CSS 背景色或渐变 |
| `textColor` | `#e6eaf1` | 内容文字颜色 |
| `waveColor` | `''` | 波浪色；为空时跟随 `color` |
| `waveEnabled` | `true` | 控制 `wave()`、`transition()` 的波浪；不影响打开、关闭动画 |
| `actionWave` | `true` | 内置确定按钮通过 `transition()` 触发 `confirm`，不自动关闭 |
| `direction` | `'left'` | 打开、关闭波浪起点，支持 `'left'` / `'top'` |
| `openDuration` / `closeDuration` / `waveDuration` | `450` / `320` / `415` | 动画毫秒数；关闭时保留更明显的跟随光晕 |
| `closable` / `maskClosable` / `keyboard` | `true` | 显示关闭按钮 / 允许遮罩关闭 / 允许 Esc 关闭 |
| `maskTransparent` | `false` | 开启后蒙版完全透明且不模糊背景，可清晰看到弹窗后的内容；支持动态切换 |
| `showFooter` | `true` | 显示默认底栏；提供 `footer` 插槽时优先使用插槽 |
| `destroyOnClose` | `true` | 关闭动画结束后销毁插槽内容 |
| `confirmText` / `cancelText` | `确定` / `取消` | 默认底栏按钮文案 |

关闭按钮、取消按钮、Esc 和遮罩点击会发出 `update:open(false)` 和 `cancel`。也可以直接修改父组件中的 `open`。`confirm` 只发出事件，是否关闭由调用方决定。`afterOpen`、`afterClose` 在动画正常完成后发出。

使用 `<WaveModal v-model:open="open" :mask-transparent="true" />` 可开启透明蒙版。透明只改变视觉效果，仍保持模态焦点、滚动锁和背景交互隔离；点击透明区域是否关闭仍由 `maskClosable` 控制。

## 方法和插槽

```ts
// 只播放光晕，不改变业务内容。
await modal.value?.wave({ color: '#a78bfa', duration: 600 })

// 先保存旧视觉内容，再执行更新，等待 Vue 渲染后以波浪揭开新内容。
await modal.value?.transition(() => {
  online.value = false
  color.value = '#ec5987'
})

// 关闭本次内容波浪，回调仍然执行。enabled 可覆盖 waveEnabled。
await modal.value?.transition(() => { online.value = true }, { enabled: false })

modal.value?.close()
```

`wave()`、`transition()` 返回 `Promise<boolean>`：正常完成（包括禁用动画后完成更新）为 `true`；未打开、重复触发或被关闭/卸载打断为 `false`。`transition()` 也接受异步回调，回调异常向调用方抛出并清理副本。正在执行波浪或等待回调时忽略重复调用，因此被忽略调用的更新回调不会执行。

默认插槽和 `footer` 插槽均提供 `{ wave, transition, close, waving }`。自定义按钮请调用插槽方法或组件 ref 方法；`actionWave` 只控制内置确定按钮，不会统一拦截所有按钮。

所有颜色均支持 CSS 颜色值。方法传入的 `color` 只影响本次波浪，不修改主题；省略时在更新回调完成、Vue 渲染后读取 `waveColor || color`。更新回调之外修改颜色会立即生效，要有新旧内容切换过渡应使用 `transition()`。

## 使用边界

- 需要支持原生 `dialog`、CSS `mask-image` 和 `color-mix()` 的现代浏览器；用户启用“减少动态效果”时所有动画立即完成。
- 内容切换使用只读 DOM 视觉副本，固定旧的组件配色并禁用交互，动画结束自动清理。副本不复制 Canvas/WebGL 绘制内容、视频帧或组件逻辑；这类内容建议使用 `wave()`。
- 建议在弹窗插槽内渲染控件的下拉层；原生 dialog 位于浏览器顶层，另行传送到 body 的浮层可能被遮挡。
- 多弹窗共用页面滚动锁；关闭、卸载、KeepAlive 停用均释放锁和动画资源。使用 `destroyOnClose=false` 可以保留插槽内部状态。

## 验证

运行 `node --test tests/wave-modal.spec.mjs`，检查遮罩动画、打断清理、后台计时兜底、减少动态效果和多弹窗滚动锁。浏览器中访问 `/print` 可交互验证配色、内容切换和按钮波浪开关。
