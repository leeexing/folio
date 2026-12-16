# 工作区导航

- 项目品牌为“叠页”，Vue 页面从 `src/config/app.ts` 的 `APP_TITLE` 读取名称。侧栏、登录页和页签共享 `src/icons/svg/logo.svg`，更新标志时同步生成 `public/favicon.ico`。
- 左侧菜单按路由的 `meta.menuGroup` 分组，子路由默认继承父组，可单独覆盖；名称取 `meta.title`。独立移动应用 `/app` 保留自己的导航。桌面折叠使用 Pinia 的 `isMenuCollapsed`，移动抽屉只保存本次打开状态。

# 3D 车站视图维护约定

- `station.glb` 的楼层划分基于根节点：`B1_` 属于站厅；`B2_`、两列地铁动画控制、轨道基础及楼扶梯控制属于站台。
- 三个 `EXIT_I/II/III_共用定位_地面标高假定` 根节点既是独立出入口，也是站厅视图的一部分。
- CSS2D 标签不参与 WebGL 深度遮挡。标签可见性需要同时考虑区域选择和巡视楼层筛选；设备标记的可见性只随区域选择变化。
- 局部区域取景排除地铁动画控制节点，避免驶出车站的列车扩大包围盒；全站巡视需要先恢复所有模型根节点可见，跨区域设备告警聚焦需要恢复对应楼层。
- 告警处置状态由 `useAlarmQueue.ts` 统一维护，状态为 processing / pending / confirmed。同设备未确认告警合并更新，确认后再次告警生成新记录；选择待处理记录只调整当前处理对象，不丢弃原队列。
- `AlarmPanel.vue` 展示本次会话的告警及最近 100 条已确认记录。弹窗的“收起详情”仅隐藏弹窗；确认按钮、右上角关闭及遮罩关闭均确认当前告警、复色并接续下一条。历史详情关闭不会确认其他告警。确认与备注目前仅保存在前端，没有调用后台处置接口。
- 摄像机监控配置位于 `data.js` 的 `videoUrl/videoType/coverage`，临时输入按设备保存在当前页面。视频支持 MP4/WebM 与 HLS（按需加载 hls.js），RTSP 需要外部视频网关。普通 3D 摄像机点击打开监控，红色摄像机沿用告警流程。
- 摄像机点击范围基于外壳与镜头的包围盒，每侧只扩展 0.05 个模型单位；应在设备 Group 施加位置与朝向前计算，避免使用大球体造成远处误点。
- `cameraMonitoring.ts` 的覆盖视锥沿摄像机 Group 的局部 +Z 绘制，起点为镜头前端。默认 70°、20 模型单位、16:9 为示意参数，不计算遮挡；关闭监控、切区域或启动巡视时释放播放器并移除视锥。详细接入见 `docs/camera-monitoring.md`。

# 士兵交互视图

- `/3d/world` 的 `World.vue` 使用 `src/assets/js/soldier.js`。Soldier.glb 按名称读取 Idle / Walk / Run，TPose 不参与动作混合；外层 player Group 负责位置与转向，模型自身保留骨骼动画，人物正面沿局部 -Z。
- 动作按钮用于原地预览，WASD 为镜头相对方向移动，Shift 奔跑，键盘接管后松键回到 Idle。输入只在画布聚焦时接收，失焦、切后台、停用或卸载均清空按键；第三人称跟随平滑移动 camera 与 OrbitControls.target，保留旋转与缩放偏移。
- 士兵场景仅使用 renderer.setAnimationLoop 驱动一套循环。Timer.connect(document) 返回 void，必须先创建 Timer 再单独调用；路由停用暂停循环，卸载还需移除事件、ResizeObserver 并释放模型与渲染资源。
- 香王站的士兵巡走由 `stationSoldierPatrol.ts` 驱动，单独使用 Idle/Walk/Run 混合器，默认落脚点取 CAM-05 的 X/Z 和已变换站台地面的顶部 Y。路线按近侧黄色盲道内侧 0.7 单位布置，中间走廊原始 Z≈4.69，沿 CAM-05→CAM-08→CAM-05 自动往返一次，步行速度 1.5 单位/秒。
- 站台士兵采用第三人称跟随，模型始终可见，临时使用 near=0.05 / FOV=55 和 2–12 的镜头距离；活动阶段由巡走控制器更新 OrbitControls，主渲染循环避免重复更新，鼠标旋转/缩放不取消跟随。完成或停止后恢复原相机、目标点、距离限制和控制器启用状态。
- 站台士兵巡走中 WASD 会接管为 manual 状态，按镜头相对方向移动，Shift 奔跑速度 4 单位/秒，松键或失焦停止并待机，不自动续走。手动移动限制在站台黄线内侧，并用站台静态网格包围盒挡住座椅、柱体、墙体和扶梯。全局概览、切区域、相机巡视、设备与告警聚焦会取消士兵控制，卸载需移除键鼠监听及独立模型/动画资源。

# 波浪弹窗

- `src/components/WaveModal.vue` 集中模板、样式、动画、共享滚动锁及类型定义。普通 `<script lang="ts">` 保存模块级动画函数和跨实例滚动锁，`<script setup>` 处理组件实例状态与生命周期。`WaveModalInstance` / `WaveOptions` 从该 SFC 导入。`waveEnabled` 只控制内容波浪，打开/关闭动画独立保留；`actionWave` 只作用于内置确定按钮。
- `maskTransparent` 默认 false；开启后同时取消原生 `::backdrop` 的背景色和模糊，让后方内容清晰可见，仍保持模态交互隔离，遮罩关闭行为由 `maskClosable` 独立控制。
- 用户最终澄清 WaveModal 的完整 UI 动画以 `docs/guanxian.html` 的 `#detailSlot` / DOM `optics()` 为准，包括柔边遮罩、内容复焦和底部状态反扫。“弧光窗体”Canvas 仅参考弧光的亮带观感和流畅度。默认打开/关闭/内容波浪 450/320/415ms。
- 遮罩、单层弧光和模糊共用同一 rAF 进度，打开缓出 `1-(1-t)^2.25`，关闭 `initial*(1-t*t)`。先准备初始遮罩，从首个渲染帧开始计时，避免挂载开销挤占运动时间；完成或打断清理 filter 的 will-change。调试流畅度需要检查完整帧序列，单个中间帧无法验证节奏与掉帧。
- 带业务状态及主题色变化的过渡使用 `transition(update, options)`：先保存旧视觉副本，再更新状态并等待 Vue 渲染，最后从底部擦除旧内容。纯光效使用 `wave(options)`，颜色默认在更新后读取 `waveColor || color`；副本需要固定旧主题变量并禁用交互。
- 原生 dialog 位于浏览器顶层，传送到 body 的第三方下拉浮层可能被遮挡，应配置在弹窗内渲染。视觉副本不复制 Canvas/WebGL/视频帧；此类内容可用纯波浪。示例在 `/print`，完整 API 见 `docs/wave-modal.md`，回归测试运行 `node --test tests/wave-modal.spec.mjs`。
- `/print` 的维护工单表单示例通过 `ConfigProvider.getPopupContainer` 返回触发控件所在的 `dialog`，避免选择器和日期浮层被顶层弹窗挡住。深色表单需设置 `theme.inherit=false` 并明确文字颜色，避免 App 的浅色 `colorText` 覆盖 darkAlgorithm。生成预览/继续编辑/重置通过 `transition()` 演示，草稿保存在父组件中。
- `GlassModal.vue` 独立复刻 `docs/guanxian.html#detailSlot`，模板、样式和逐帧动画均在该 SFC 内。详情卡相对定位父容器显示，开/关/状态反扫分别为 450/235/415ms。`/dynamic` 的“查看线路详情”使用默认 SeaMeWe-5 示例，也可通过正文和 footer 插槽及 `transition(update)` 接入业务数据。

# 可复用界面规范

- 通用 `nux-modal` 位于 `src/components/nux-modal/`，仅依赖 Vue 和原生 DOM。开合动效以 `docs/tuopu.html` 的详情窗为准（16 个预设及 shuffle），状态更新统一使用底部反扫。预览位于 `/dynamic`。组件入口、类型与使用说明均在该目录，方便以后独立打包。
- `nux-select` 复刻同页的目的地菜单，默认 `effect="top"`（顶部光波 450/235ms）。它与 `nux-modal` 共用 `src/components/nux-motion/`；独立打包任一组件时将共享渲染模块和阶段样式一并编入，只需外部提供 Vue。
- `nux-select` 的面板、选项和动效配色从控制台 CSS 令牌继承；独立使用时回退到宿主的 `color-scheme`，默认浅色。

- `myskills/business-console-ui/SKILL.md` 是跨框架的企业管理台设计入口，需连同 `assets/` 和 `references/` 一起复用。按任务读取应用框架、列表、表单弹窗、可编辑明细表、组件适配和验收清单。页签、顶栏、搜索与菜单属于可选应用框架，单页任务不主动新增。默认日间青色、30px 单行业务控件、36px 普通表格行，登录、触屏及行内编辑可单独调整。用户明确要求和目标项目约束优先。
- Skill 配套 CSS 通过 `console-ui` 显式启用，主题属性与该类放在同一节点。全站标记 html，局部标记页面及专属浮层宿主。Element Plus 紧凑控件和透明背景分别用内层容器 `console-compact`、`console-form-controls`。品牌、主按钮背景、链接、业务状态分开取色。当前应用的 `src/styles/theme/` 独立维护，升级 Skill 不直接覆盖应用主题。
- 该 Skill 的列表布局偏好为占满页面可用高度，分页位于独立页脚右侧并稳定在内容区右下角，位置不随数据行数改变；页面外层无滚动条，仅列表内部滚动。布局需传递受约束高度和 min-height: 0，并核验空数据、少量/大量数据及每页条数切换。
- 列表横向滚动条必须位于列表滚动区域最下方、独立分页页脚上方；只有 1–3 行数据也保留剩余留白，不让滚动条紧贴数据行。组件库实际滚动容器也需撑满高度，仅外层满高、max-height 或 scroll.y 可能不足，需检查内部 height/min-height 及表头、合计和滚动条占用。
- 该 Skill 区分列表加载、成功空结果及请求失败：加载中显示 loading/骨架屏并隐藏组件默认空状态，成功且结果为空才显示“暂无数据”；翻页、筛选和刷新可保留旧数据并覆盖加载遮罩，失败需提示并提供重试，保持列表高度和分页位置稳定。
- 该 Skill 以 `10.61.104.142:5173/#/system/oper-log` 为视觉标准，`localhost:5174/#/log/operation` 为生成版对照。业务输入和选择控件默认透明，外包装与内部输入均需核验；Element Plus 配套映射通过容器类 `console-form-controls` 局部开启，Ant Design Vue 等价适配。下拉选项、日期面板和弹窗保留实体底色，不全局清空填充变量。未登录时不能用登录页控件外观代替业务页核验。
- 补充参考页 `/wms/stockcontrol#/warehouse/inbound` 可对照三种业务布局。列表用紧凑换行筛选、选中计数、批量操作和可点击单号；只读详情按组用双列标签值展示；新增用宽弹窗承载基本信息、明细工具栏和可编辑表格。参考页当前强调色与控件尺寸仅供局部对照，不自动覆盖 Skill 默认值。
- 该 Skill 的右侧页签栏支持右键菜单，依次为关闭本页面、关闭左侧页面、关闭右侧页面、关闭全部页面；以被右键点击的页签为操作目标，保护固定/常驻页签，处理关闭当前页面后的路由回退及未保存确认。
- 页签栏右侧常驻“页签操作”按钮，下拉提供关闭其他、关闭全部；关闭其他以当前激活页签为目标，两项均保护固定页签并按可关闭数量禁用。首页路由设置 affix 并在页签初始化时补入；关闭全部先导航首页，成功后清理页签，路由变更关闭操作菜单。Skill 同步包含该规则。
- 页签条使用原生横向滚动，溢出时两端显示固定箭头（每次滚动可视宽度的 80%，边界禁用），右侧操作按钮独立固定；激活页签自动可见，支持滚轮、触摸和键盘，隐藏原生滚动条。通过 ResizeObserver 更新布局，判断溢出时用不含箭头的基准宽度避免显隐振荡；Skill 同步包含该规则。
- 该 Skill 的菜单搜索仅在去除首尾空白后的关键词非空且有匹配菜单时显示结果下拉层；空框点击/聚焦、仅空格、清空及无匹配时均隐藏，不默认列出全部菜单或展示空面板。结果随输入过滤，点击后跳转并关闭。
- 顶栏菜单搜索使用 30px 高的胶囊框、999px 圆角、1px `--border-line` 边框和 `--bg-panel-2` 背景，左侧 16px 搜索图标、文字间距 8px，文案“搜索菜单...”。当前通过 Ant Design Vue AutoComplete 加 Input 前缀实现，与 Skill 的输入过滤规则同步；业务表单继续采用透明背景。
- 该 Skill 将外观、主题配色等配置收拢到顶栏右上角一个“设置”按钮的下拉弹框中，日间/夜间切换统一命名为“切换外观”；弹框内分组显示当前选择，即时应用并保存，减少顶栏常驻控件。
- 该 Skill 的右上角时钟完整显示“日期 周几 时间”，格式 `YYYY-MM-DD 周X HH:mm:ss`，24 小时制、按秒更新，跨日同步更新日期与星期；默认用户本地时区，项目明确指定业务时区时遵循项目约定。
- 右上角时间、用户、设置按顺序使用独立胶囊信息块：32px 高、1px `--border-line-2` 边框、`--bg-panel-2` 背景、999px 圆角、12px 间距。公共样式为 `console-header-pill`；用户点击浮层内保留退出入口，设置使用齿轮图标。Skill 同步包含尺寸、主题及窄屏规则。
- 侧栏使用分级可折叠菜单，默认展开当前路由分组、同级手风琴切换；整体收起到 72px 后通过一级图标打开子菜单浮层。当前 `SideMenuLocal.vue` 使用 Ant Design Vue Menu，保留路由链接，浮层挂载到 body 以避开侧栏滚动裁切。标题使用原生 button 支持 Enter/Space；键盘打开浮层后等待可见再聚焦子菜单，Esc 返回图标。Skill 同步包含该菜单偏好。
- Ant Design Vue 的纵向菜单浮层行使用 block 布局，浮层中的路由链接应保持 inline，防止文字换到第二行被固定行高裁切；相关选择器需覆盖组件库的特异度。当前浮层最小宽度 208px、行高 38px，使用正文色。顶栏通过 compact 属性让品牌区宽度与侧栏同步为 220/72px，切换按钮跟随侧栏边界，移动端保留完整品牌。
- 项目主题令牌集中在 `src/styles/theme/console-tokens.css`，Ant Design Vue 在 `src/theme/index.ts` 读取实际色值和 `--control-height` 生成组件主题。亮度和强调色分别保存在 localStorage 的 `console-theme` 和 `console-style`。管理列表复用 `ConsoleList`，表格滚动高度取实际剩余空间。760px 以下沿用导航抽屉，登录输入框统一 30px，登录按钮保留 40px。
- `vite-plugin-top-level-await@1.6.0` 与 SWC 1.16.2 的 AST 打印不兼容，生产构建会在渲染产物时报 `missing field type`。pnpm override 将该插件的 `@swc/core` 固定为已验证的 1.12.14。
