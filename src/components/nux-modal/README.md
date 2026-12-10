# nux-modal

Vue 3.3+ 弹窗组件。独立构建时以本目录的 `index.ts` 为入口，连同相邻的 `nux-motion` 渲染模块和 CSS 一起打包，运行时只依赖 Vue 和浏览器原生 API。项目内预览入口为 `/dynamic` →「详情窗动效」。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { NuxModal } from '@/components/nux-modal'

const open = ref(false)
</script>

<template>
  <button @click="open = true">查看详情</button>
  <NuxModal v-model:open="open" effect="radar" title="任务详情" @confirm="open = false">
    任务已完成。
  </NuxModal>
</template>
```

也可将目录的默认导出传给 `app.use()`，以 `<nux-modal>` 使用。项目的全局组件入口已完成注册。

## 属性与事件

| 属性 | 用途与默认值 |
| --- | --- |
| `open` | 受控开关，使用 `v-model:open` |
| `effect` | 动效 ID，默认 `side`。打开时改变该值可重播新效果 |
| `title`、`width` | 标题、宽度；默认宽 460px，支持数字和 CSS 长度 |
| `color`、`background`、`textColor` | 弧光颜色、面板背景（可用渐变）和文字颜色 |
| `openDuration`、`closeDuration` | 毫秒；侧向光波默认 450/235，其余默认 860/580，设为 0 可立即完成 |
| `closable`、`maskClosable`、`keyboard` | 显示关闭按钮、点击遮罩关闭、Esc 关闭，均默认开启 |
| `maskTransparent` | 透明遮罩，默认关闭；透明时仍保留模态焦点隔离 |
| `showFooter`、`destroyOnClose` | 默认按钮栏、关闭后销毁内容，均默认开启 |
| `confirmText`、`cancelText` | 默认按钮文案为「确定」「取消」 |

内置确定按钮触发 `confirm`，由调用方决定何时关闭。取消、关闭按钮、Esc 和遮罩触发 `cancel` 及 `update:open`。动画完成后触发 `afterOpen` / `afterClose`。

支持 `title`、默认、`footer` 插槽。正文和页脚可使用 `{ close, transition, waving }`。调用 `transition(() => { /* 更新状态 */ })` 时，会先保留旧内容，再从底部扫出新状态。分片动效复制 DOM 外观；视频、Canvas 等实时像素内容可使用光学遮罩类动效保留实时画面。

## 动效

| 组 | effect |
| --- | --- |
| 参考原版 | `side` 侧向光波 |
| 光学显影 | `pulse` 中心辐射、`radar` 雷达扇扫、`iris` 六边虹膜、`slit` 光缝启幕、`corners` 四角会聚、`scan` 全息打印 |
| 数字信号 | `matrix` 像素解码、`dust` 星尘凝聚、`signal` 信号切片 |
| 空间装配 | `blinds` 机械百叶、`gate` 双翼折门、`panes` 四象组装、`fan` 扇骨展屏、`tilt` 悬浮翻牌、`warp` 纵深跃迁 |
| 随机 | `shuffle` 每轮使用全部 16 种效果，关闭沿本次打开效果反向播放 |

入口导出 `effectGroups`（分组、名称、说明）及 `NuxModalEffect` 类型。系统启用减少动态效果时，开合与状态切换立即完成。

