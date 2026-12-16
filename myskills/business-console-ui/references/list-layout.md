# 查询与列表布局

## 页面选择

- 标准列表用一张查询卡和一张数据卡。没有筛选条件就省略查询卡。数据卡从上到下为工具栏、表格、按需显示的合计与分页。
- 树表页面在左侧放分类树，右侧放标准列表。树较长时独立滚动。窄屏可收为抽屉，保留当前分类提示与切换入口。
- 主从列表按比较任务选择上下或左右分区。主表切换记录时同步明细标题和加载状态，避免旧明细误配新记录。各自的工具栏、滚动区和分页归属清晰。

## 查询与工具栏

- 查询卡内边距 6px 16px，行距 8px、列距 16px。普通项采用 `--query-field-width`，日期范围采用 `--query-date-width`，不超过容器宽度。操作组随筛选项换行并在末行靠右。
- 简短条件可用占位提示配合关联标签或可访问名称。输入后容易混淆的相似字段保留可见标签。复杂查询优先展示常用条件，折叠后仍提示已生效的隐藏条件。
- 工具栏内边距 6px 18px。左侧可用小型浅色图标底座、列表标题和选中数，右侧放就近操作。窄屏优先保留主操作，低频操作可收进更多菜单。
- 分清行内与批量操作。说明选择范围是否跨页，跟随项目既有规则处理翻页、筛选和刷新后的选中状态。没有合计需求时可只显示分页。

## 行与列

- 选择列、序号居中。业务编号按文本处理，保留前导零。可点击编号支持键盘和清晰的焦点反馈，打开详情不意外切换行选择。
- 数量和金额使用统一精度与单位，同列日期统一格式。空值与零值区分。长名称可省略，提供悬停和键盘可访问的完整内容。
- 表头与数据列对齐。列宽由内容和优先级决定，固定列有实体背景，悬停和选中时与普通列同步。小屏为中间列留出可滚动空间。
- 建议用 `--table-header-bg`、`--table-header-line`、`--table-line`、`--table-hover-bg`、`--table-selected-bg` 映射表格状态。

## 满高布局示例

把高度约束从应用外壳传到路由宿主。外壳可用 `100dvh`，中间 Flex/Grid 子项允许收缩。以下结构适用于普通可滚动表格，替换示意内容并按需省略页脚。

```html
<section class="orders-page">
  <form class="query-card console-compact console-form-controls">查询条件与操作</form>
  <section class="data-card">
    <header class="table-toolbar console-compact">标题与操作</header>
    <div class="table-wrap">表格</div>
    <footer class="list-footer">
      <div class="list-summary">本页合计</div>
      <nav class="list-pagination" aria-label="列表分页">分页组件</nav>
    </footer>
  </section>
</section>
```

```css
.orders-page {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: var(--gap-module);
}
.orders-page,
.orders-page > .data-card,
.orders-page .table-wrap {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}
.orders-page > .query-card {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  padding: 6px 16px;
}
.orders-page > .data-card {
  flex: 1;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
}
.orders-page .table-wrap { overflow: auto; }
.orders-page .list-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  padding: 6px 16px;
}
.orders-page .list-summary { flex: 1 1 160px; min-width: 0; }
.orders-page .list-pagination { max-width: 100%; margin-left: auto; }
```

- 表格内部已滚动时，改为外层 `.table-wrap { overflow: hidden; }`，按[组件适配](component-adapters.md)设置内部高度。横向滚动条在表格底部、独立页脚上方，避免用视口固定定位覆盖数据。
- 低高度先收起次要条件，窄屏可精简分页辅助项、合计换行。空间仍不足时允许外层纵向滚动，确保查询与分页可访问。

## 异步状态

| 情况 | 页面行为 |
| --- | --- |
| 尚未请求 | 自动查询页预置加载态，手动查询页可提示如何查询 |
| 首次请求中 | 加载或骨架屏，隐藏组件库默认空态 |
| 翻页、筛选、刷新 | 可保留旧数据并显示更新中，保持滚动区域高度和页脚位置 |
| 成功 | 只接受当前查询结果，成功且结果为空才提示“暂无数据” |
| 失败 | 明确错误与重试入口，保留旧数据时标注更新失败，避免误操作 |
