# nux-select

Vue 3.3+ 单选下拉框。默认的 `top` 动效来自 `docs/tuopu.html` 的目的地菜单：光波从顶部展开，关闭时沿原路收回。在项目的 `/dynamic` 页面可切换动效并选择目的地。

组件自动跟随项目的日夜主题和强调色。日间使用白底深字，夜间使用深色面板。独立使用时默认浅色，可在父容器设置 `color-scheme: dark` 启用深色配色。

触发框高度跟随宿主的 `--control-height`，默认 30px；可在宿主容器覆盖该变量。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { NuxSelect, type NuxSelectOption } from '@/components/nux-select'

const destination = ref('SIN')
const options: NuxSelectOption[] = [
  { value: 'SIN', label: '新加坡', code: 'SIN', description: 'Singapore' },
  { value: 'TYO', label: '东京', code: 'TYO', description: 'Tokyo' }
]
</script>

<template>
  <NuxSelect v-model="destination" :options="options" effect="top"
    label="目的地" heading="选择目的地 / ENDPOINT" :width="272" />
</template>
```

| 属性 | 用途 |
| --- | --- |
| `v-model` | 当前值，支持字符串、数字；`null` 或 `undefined` 表示未选 |
| `options` | 选项数组，每项提供唯一的 `value` 和 `label`，可选 `code`、`description`、`disabled` |
| `effect` | 默认 `top`。也可选 `side`、`pulse`、`radar`、`iris`、`slit`、`corners`、`scan`、`matrix`、`dust`、`signal`、`blinds`、`gate`、`panes`、`fan`、`tilt`、`warp`。`shuffle` 每轮不重复 |
| `label`、`heading` | 控件的无障碍名称、展开面板的可见标题。也可用外部 label 关联触发按钮的 id |
| `placeholder`、`disabled` | 默认占位文案为「请选择」，可禁用整个控件 |
| `width`、`name` | 默认宽度 100%，支持数字或 CSS 长度；提供 name 时可随表单提交 |
| `openDuration`、`closeDuration` | 毫秒；顶部与侧向光波默认 450/235，其他动效默认 860/580。系统减少动态效果设置优先 |

`change(value, option)` 在用户选中不同的值时触发。支持 `#selected="{ option }"` 与 `#option="{ option, selected }"` 自定义显示。方向键移动高亮，Home/End 跳到首末项，Enter/空格确认，Esc/Tab 收起。

组件入口支持具名导入和 `app.use()` 注册 `<nux-select>`，同时导出 `selectEffectGroups` 和对应的 TypeScript 类型。独立构建以本目录的 `index.ts` 为入口，将相邻 `nux-motion` 目录的渲染逻辑及 CSS 一起打包，Vue 作为外部依赖。

