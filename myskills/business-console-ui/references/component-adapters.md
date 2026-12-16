# 组件库与样式接入

## 作用域

沿用现有框架、组件库和构建方式。已有主题可只映射所需令牌。直接使用时将[核心 CSS](../assets/console-tokens.css)放在应用主题目录，Element Plus 可额外接入[映射 CSS](../assets/element-plus-bridge.css)。两份文件都仅在 `.console-ui` 范围内启用。

| 模式 | 操作 |
| --- | --- |
| 全站 | 在 `html` 上加 `console-ui`，把亮度和配色属性写到同一节点。首屏挂载前应用已保存的偏好 |
| 局部 | 只在页面根容器和所属浮层宿主上设置该类与属性。使用独立页面类限定其他样式，避免改写其他页面或根节点 |

```html
<section class="orders-page console-ui" data-theme="light" data-style="cyan">
  <div class="query-card console-compact console-form-controls">查询控件</div>
  <div class="table-toolbar console-compact">列表操作</div>
</section>
```

- 在业务容器应用 `font-family: var(--font-ui)`、`color: var(--text-main)` 和 `background: var(--body-bg)`。弹窗、下拉面板用 `--bg-panel` 实体底色。浮层挂到 body 时，优先使用可配置的专属挂载容器并同步主题，避免影响其他弹窗。
- 主题类和 `data-theme`、`data-style` 放在同一个节点。子容器只想继承时无需重复添加 `console-ui`，重复标记会建立独立主题。
- **从旧版迁移时**，原先仅靠 `:root` 生效的项目须补上 `console-ui`。原有 `--risk-1` 至 `--risk-5` 若仍被引用，先将业务色移至项目主题，保持既有分级含义。紧凑查询区和工具栏使用 `console-compact`。
- 在 Vue scoped 中用 `:deep(...)` 访问组件内部节点。其他框架使用等价的局部样式机制。自定义主题色时同时检查按钮背景、前景、链接、焦点与表格状态。

## Element Plus

1. 按顺序加载组件库基础样式、项目已有的暗色样式、核心 CSS、映射 CSS。全站采用库的 `html.dark` 时与 `data-theme="dark"` 同步。局部主题不修改宿主的全局亮度。
2. `console-compact` 放在主题容器内的查询区或工具栏上，处理固定高度按钮和常用单行控件。`console-form-controls` 在该区域开启透明外包装与原生输入背景。两者可单独使用。多选标签、文本域和大型表单仍按内容定高。
3. 映射文件覆盖常用颜色、主按钮、基础表格和输入背景。检查项目版本的实际节点与最终样式。状态标签使用成对的语义前景与背景，避免直接以浅色状态文字做实心按钮底色。
4. 有内部滚动时，将表格 `height` 绑定到表格区实际剩余高度。检查表体和内部横向滚动容器，不能只设 `max-height`。复选框选中行与当前高亮行可能不同，按行标识映射选中背景。

## Ant Design Vue

- 用项目的 ConfigProvider 主题映射主色、文字、容器、边框、圆角与控件尺寸。若库需要具体色值，在主题容器读取计算值，亮度或配色改变后重新生成映射。
- 分别检查 Input、Select、DatePicker、InputNumber 的实际绘制层。按需在局部容器调整 `.ant-input`、`.ant-input-affix-wrapper`、`.ant-select-selector`、`.ant-picker`、`.ant-input-number` 及其内部输入。保留禁用、只读、错误与焦点标识。
- 表格 `scroll.y` 根据实际表头、合计和滚动条占用计算。部分布局在行数少时只限制最大高度，需要让实际滚动容器撑满剩余空间。

## 其他组件库

映射可用的颜色、尺寸和交互状态。检查组件内部 padding、行高、边框与盒模型，避免外层和单元格重复叠加内边距。必要时用 ResizeObserver 监听表格区尺寸变化并在卸载时释放。先确认实际滚动节点，再按[列表布局](list-layout.md)核验滚动条与分页。
