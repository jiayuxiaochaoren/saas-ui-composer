# 离线模板与组件索引

用浏览器打开技能内的 [Orbit](../assets/orbit.html)。每个业务示例都是可独立打开的 HTML。跨模板切换需保留同目录的七个 HTML，无需安装依赖。Orbit 使用 2026 年 11 月 30 日的模拟订阅业务，刷新恢复示例。先在实际界面上切换数据量和视口，再根据项目技术栈重建所选组件。查阅实现时，在 HTML 中按下表搜索函数名或 CSS 选择器。各段保留了来源文件名。

## 可操作的页面

生产、电商、招聘和视频解说共用 `Admin.mount`、`Admin.sync` 和 `Admin.record`。从 `#admin-side` 切换模块，按 Ctrl K 或 ⌘ K 搜索模块与业务记录。移动端导航在 `#admin-drawer`。工作区菜单可切换离线样例。参照[这四套后台的 14 个业务模块](admin-composition.md)决定默认入口。

| 场景与入口 | 建议试一遍 | 可定位的实现 | 迁移前检查 |
| --- | --- | --- | --- |
| [智能家居](../assets/home.html) | 在剖视图选房调光，切换并撤销场景，筛选设备，模拟定时计划，按天核对用电 | `scenePicker`、`controls`、`runScene`、`openRule`、`#energy`、`#log` | 区分实测温度和设定值。全屋场景会覆盖三间房的设备，计划仅手动模拟执行。历史用电独立统计 |
| [操作记录](../assets/production.html#log) | 搜操作人和事件，切来源、排序、翻页、展开摘要并进入关联模块 | 四套后台的 `#log`、`AdminActivity`、`.aw-activity` | 历史为示例，本次记录仅在当前页面会话留存。真实项目校验审计范围、时区及导出权限 |
| [角色与权限](../assets/hiring.html#access) | 搜索权限、只看差异、进入模块并返回，切到[只读身份](../assets/hiring.html?access=read#access)检查 | 四套后台的 `#access`、`AdminRoles`、`.ar-matrix` | 对照入口与操作权限，不修改真实授权。偏好和快速搜索复用 `AdminDialog` |
| [视频解说](../assets/studio.html#projects) | 筛选项目，进入时间轴选段、改字幕，去曲库试听后应用，返回原版本 | `#projects`、`#timeline`、`#music`、`.vs-copy` | 核对项目版本、帧率、轨道锁、配乐授权及未保存状态 |
| [生产监控](../assets/production.html) | 切产线和班次，选机械臂、查看告警，确认接手并验证恢复 | `[data-station]`、`#pf-trace`、`#pf-dialog` | 工位关系、采样单位与恢复证据 |
| [电商仪表盘](../assets/commerce.html) | 切期间和渠道、点趋势与热销商品、进入订单、模拟发货与导出 | `#shop`、`.ranking`、`#receipt` | 订单去重、实付口径和履约权限 |
| [招聘台](../assets/hiring.html) | 按岗位筛选、看履历、查面试空档、改期或推进阶段 | `#profiles`、`#h-schedule`、`#h-dialog` | 申请记录、流程约束、团队资源和时间冲突 |
| [分析与归因](../assets/orbit.html#overview) | 点续费，切柱图，点某日或套餐核对明细。宽屏将客户排行提升至首行 | `revenueTiles`、`drawPlot`、`planChart`、`ranking`、`.money-grid` | 同一时段、币种和分类口径。没有可比历史就删除变化率与上一期线。小图比较形状，主图承担精确比较 |
| [明细核对](../assets/orbit.html#ledger) | 组合单号、类型与套餐，排序并导出。观察右栏如何聚合筛选后的全部记录 | `filterRows`、`drawResults`、`ledgerSummary`、`.ledger-layout` | 大数据用服务端条件、排序、分页与聚合。导出权限独立校验。看单列还是看两列取决于连续核对需要 |
| [商机推进](../assets/orbit.html#pipeline) | 只看急需跟进的商机，切列表。拖动卡片或在详情里改阶段，核对各列金额和分布。手机切单列 | `dealCard`、`dealRollup`、`drawPipeline`、`moveLead`、`.pipe-layout` | 确认允许的状态迁移，需复核时拖动只提出变更。审批记录不可直接越级。角色可见范围影响分组与汇总 |
| [逐条跟进](../assets/orbit.html#renewal) | 切换客户，筛选到一条再清空筛选。比较当前列表报价、客户回款和整批概览 | `renewalTickets`、`renewalNav`、`renderRenewalDetail`、`renewalHistory`、`renewalUsage`、`renewalCalendar`、`.rn-grid` | [按阅读关系分行](page-layout.md)，证据跟随选中客户，短队列自然收尾。缺活动数据时收掉该区。真实保存需处理冲突、重试与权限变化 |
| [团队日程](../assets/orbit.html#schedule) | 切换周视图和日程清单，改期，尝试创建同一负责人的重叠事件 | `orbitSchedule`、`lanes`、`miniCalendar`、`conflict`、`.sc-layout` | 示例采用北京时间，09–18 时，30 分钟步长。由目标项目决定时区、营业时间、并发规则及其他资源约束 |

## 行川物流

12 个页面共用同一班次。打开[调度总览](../assets/dispatch.html#overview)，展开送达时限分组核查待办，或确认待发车车辆出发。时限按要求送达时间计算。工作区净宽达到 1800 CSS px 时，可点各仓空闲运力查看该仓可用车辆，或直接核验回单。收起导航也会触发[宽屏重排](page-layout.md#宽屏验收)。杭州日班使用独立模拟数据，线路图用于核对起讫仓与运单关系。选中对象、筛选和页面由地址栏记录。浏览器允许本地存储时，刷新后仍能继续操作。在「演示设置」中恢复初始数据会清除本模板的本地修改。

| 任务与页面 | 试用流程与约束 | 实现入口 |
| --- | --- | --- |
| [运单管理](../assets/dispatch.html#orders) · [派车工作台](../assets/dispatch.html#dispatch) | 新建运单，核对起讫仓、重量和时限。队列按要求送达时间排序，选车时排除占用、维保、休班和核载不足的车辆 | `orderForm`、`eligible`、`vehiclePick` |
| [在途追踪](../assets/dispatch.html#tracking) · [异常中心](../assets/dispatch.html#exceptions) | 发车后上报异常，从异常队列定位同一辆车。记录处置结果恢复运输，或按需要改派。定位和处理共用运单号 | `mapBlock`、`queue`、`noteForm` |
| [签收回单](../assets/dispatch.html#receipts) · [操作记录](../assets/dispatch.html#activity) | 模拟签收后核验回单，按运单号回查。签收与核验分开记录，避免将已送达计作已核验 | `receiptQueue`、`apply`、`record` |
| [车辆管理](../assets/dispatch.html#fleet) · [司机档案](../assets/dispatch.html#drivers) | 在空闲车辆上切换维保或司机休班，检查派车候选同步变化 | `availability`、`resources`、`openVehicle` |
| [仓网管理](../assets/dispatch.html#depots) | 选择站点并切换发货与到货，点货量柱、状态或对端仓筛选当班运单。货量按要求送达时段汇总，空闲核载只统计该站可用车辆 | `dispatchDepots` |
| [双向卡片](../assets/dispatch.html#routes) · [线路地图](../assets/dispatch.html#routes?view=map) | 用卡片比较同一对站点的去回程。查空间关系时，地图按发货仓或到达仓聚焦。切换视图保留筛选、所选方向和运单。同一方向可命中多个状态，明细保留该方向全部运单 | `dispatchRoutes`、`RoutePlot` |
| [经营分析](../assets/dispatch.html#reports) | 点日期切换签收口径，按仓库、客户、司机或线路查看排行。点车型、仓间流向、时段或排行行项，筛选对应运单，可只看晚到并导出。前六日使用模拟明细，今日随当班签收更新。运费和直接成本均为模拟测算，详见「测算口径」 | `reportDays`、`dispatchReports` |

**接入运输线路数据**　以站点 ID 和方向关联运单。仅生成已配置里程或存在运单的方向，缺少反向线路时保留单行。卡片每页 12 组，货量短条以全班各方向的最大总重量为满刻度。筛选和翻页时保持刻度不变。

杭州道路与五个示例仓的位置是手绘示意。真实站点可在 `depots` 对象中提供同一坐标系的数字 `lng`、`lat` 字段，也可以从地图的「站点坐标」临时预览，刷新后恢复。坐标模式在局部平面画直线，里程来自业务数据。站点密集时优先标注当前方向，其他站点可从地图下方列表进入。坐标缺失时仍可查运单。需要街道、行车路径或预计耗时的项目另接地图和路网服务。

## 组件、主题和布局

在[组件参考](../assets/orbit.html#catalog)按 Ctrl K 或 ⌘ K 搜索控件，也可从目录跳转。每组使用独立样例，演示操作不写入业务数据。

- [物流调度](../assets/orbit.html?tool=operations) 的 `orbitOperationsKit` 提供三组联动。用 `bindRoutes` 查双向线路卡与线路地图，`bindCapacity` 查分时货量与可用运力，`bindTickets` 查时限分组与异常处置。按[六个组件的验收条件](dawn-patterns.md#60-个可检索示例)试用，再对照[五个业务预设](brief.md#五个业务预设)确定可迁移的字段与操作。
- [展示卡片](../assets/orbit.html?tool=cards) 的 `orbitCardLibrary` 有 12 个示例。用[异形结构卡](../assets/orbit.html?tool=cards&item=card-cutout)选车，再用[纯色强调卡](../assets/orbit.html?tool=cards&item=card-solid)派单或撤销。用[局部光晕卡](../assets/orbit.html?tool=cards&item=card-glow)调光、[柔和渐变卡](../assets/orbit.html?tool=cards&item=card-gradient)切换收入周期、[纹理装饰卡](../assets/orbit.html?tool=cards&item=card-texture)隐藏结算金额、[内容融合卡](../assets/orbit.html?tool=cards&item=card-integrated)核对分时入库。这六张展示卡的交互见 `bindShowcase`。另有回款入口、微趋势、超时队列、坐席容量、分时点阵和摘要。
- 在[运输异常调度](../assets/orbit.html?tool=planner&scene=dispatch)对照简报里的「可复用组件」、主辅卡与来源字段。移除上报时间后，保留异常等级并收起延误趋势。命令行输出 `design.cards`，可按[选择与组合规则](component-design.md#卡片层次与操作反馈)复核。
- [开关与滑块](../assets/orbit.html?tool=tactile) 的 `orbitTactileKit` 演示 12 种开关、勾选、滑块和按钮。检索 `orbitCue` 查看如何在操作处反馈结果和中断过时动画。
- [按钮与标签](../assets/orbit.html?tool=actions) 的 `orbitActions` 演示报价状态、头像、收藏、拆分提交菜单、异步防重复、危险动作复核、撤销、标签增删与上限。用方向键、回车和 Esc 检查菜单。
- [加载与进度](../assets/orbit.html?tool=loading) 的 `orbitLoading` 对照骨架与真实行、保留数据刷新、八种等待指示器和可暂停的报表任务。试用分片续传、失败项重试、阶段进度、流式摘要、趋势刷新和按需加载。对照[加载样式](../assets/loading.css)和[判断规则](component-design.md#加载反馈与恢复)。
- [批量处理](../assets/orbit.html?tool=batch) 的 `orbitBatch` 展示搜索、状态联筛、排序、列显隐、半选、合计、批量复核和撤销。全选只作用于当前可见且可操作的行。
- [文件导入](../assets/orbit.html?tool=imports) 的 `orbitImport` 支持模板下载、示例、拖放、文件选择、步骤条、列映射、重复记录和行级校验。样例只在本地读取 UTF-8 CSV，模拟完成后可重置。

- [登录与开关](../assets/orbit.html?tool=access) 提供离线验证、退出、保存中、禁用、失败回滚和重试。可抽取 [原生开关样式](../assets/switch.css)。在 HTML 中定位 `#ax-login-form`、`orbitAccess`。
- [图表组合](../assets/orbit.html?tool=charts) 的 `#oc-analysis` 提供目标、变化来源、频数分布、分位数和交叉构成。定位 `orbitCharts` 查看如何从同一批回款计算并查明细。
- [补充项目组件](../assets/orbit.html?tool=planner&scene=studio) 指定新组件的交互方式和参照控件。见[推导过程与设计规格](component-design.md)。
- [业务模板](../assets/orbit.html?tool=templates) 展示物流调度、智能家居、生产监控、电商仪表盘和招聘台。视频解说仍可从独立工作区打开。按模块名切换实拍预览，点图进入当前模块，点「调整业务编排」改变可用字段、操作权限和数据量。具体入口与对照变体见 [业务场景编排](domain-layouts.md)。
- [业务图标](../assets/orbit.html?tool=icons) 按用途对比 32 个 Phosphor 图标，可切换常规、双色、粗体和填充，点击下载带许可的 SVG。
- [组件参考](../assets/orbit.html#catalog) 同页平铺业务卡片、数据图表、表单与筛选、业务列表、反馈状态和布局选择。时间线联动日程，可编辑、翻看相邻安排。检索 `orbitCatalog` 和 `orbitDetails` 定位实现。常用桌面三栏时把回款热力图排成横向日期带，窄屏恢复月历并按一至两列重排，超宽屏展开四列。
- [精细输入](../assets/orbit.html?tool=precision)、[选择与排期](../assets/orbit.html?tool=choice)和[操作与反馈](../assets/orbit.html?tool=flow) 各有 8 项。按[控件用途表](dawn-patterns.md)定位，检索 `orbitPrecisionKit`、`orbitChoiceKit` 或 `orbitFlowKit` 查看实现。
- [场景动效](../assets/orbit.html?tool=motion) 包含[订阅分析](../assets/orbit.html?tool=motion&case=revenue)、[空间控制](../assets/orbit.html?tool=motion&case=space)和[资金计划](../assets/orbit.html?tool=motion&case=cash)。分别练习日期锁定与查单、分区调节与撤销、按科目试算与确认。示例用模拟数据，按[交互索引](dawn-patterns.md)核对目标接口与权限。
- [自定义编排](../assets/orbit.html?tool=planner) 与命令行共用决策函数。从 28 个示例中选一个，替换岗位、业务问题、主要动作、权限、字段和规模。点击「其他字段」补充已验证的可用数据。试着移除起止时间中的一个，观察区间排程如何改成日程。可下载输入 JSON 或复制含布局、组件、宽屏和窄屏建议的简报。22 种布局涵盖 12 种通用结构、空间控制、预算分配、4 种业务模板布局和 4 种调度布局。有对应业务模块时展示实拍并可直接进入模块，其他通用结构用示意图解释排序依据。
- [外观设置](../assets/orbit.html?tool=appearance) 提供十套场景主题和四套经典配色，两种密度。选择后可导出主色、表面、图表与功能色等 CSS 变量。色板和应用判断见 [场景色板](themes.md)。页面载入时可用 `?theme=hiring#catalog` 指定主题。
- `--ink`、`--muted`、`--line`、`--hair`、`--soft` 控制文字与表面，`--accent` 与 `--tint` 表达强调与选中，`--chart-2` 和 `--chart-3` 区分数据系列。状态与品牌分开，风险有文字证据。页面边缘和分栏间距由 `--edge` 与 `--gap` 控制。
- [控件样式](../assets/controls.css) 可单独使用。挂在限定范围的父节点 `data-orbit` 下，或迁移至现有组件库的样式层。避免全局覆盖原项目的多选、日期和复合控件。

## 如何从参考变成项目界面

按[案例对照](reference-atlas.md)选能帮助实际操作的结构和细节。把列头、日期、标签、图例与可执行动作逐个映射到项目字段。比如同为客户列表，跟进专员需同时看联系人、到期和上次沟通，财务需逐行比较凭证和金额。前者用队列与详情，后者用表格和筛选汇总。筛选范围、选中对象和事件顺序由数据源决定。

用侧栏之后的可用宽度打断点。对照 1024、1440、2560 的首屏，测量是否有内部空框、重复汇总或被遮挡的主操作。下拉框、列表行、图例、面板边缘分别放大验收。参考模板中无关的配额、示例人名与客户标记不应进入真实页面。
