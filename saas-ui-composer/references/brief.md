# 可复用的页面决策

每个入口先读[场景与统计卡决策](scene-decisions.md)。用 `scene.action` 明确主要业务动作，`scene.scope` 指定统计范围，`scene.metrics` 逐项提供字段键与粒度。没有明确动作时，可由符合条件的查询任务和字段推断。检查 `design.scene.candidates`、`fallback`、`cards` 和 `rejected` 后再确定区域。显式 `regions` 控制最终导入，另保留 `design.library.automatic`，用 `decisions` 说明[选型差异](region-reuse.md#首轮候选与最终选择)。保留局部改动和专用工作流，未返回场景时继续核对原布局。

先从项目提炼角色、任务与字段。脚本离线按规则选择，不扫描仓库。没有 Node 时打开[自定义编排](../assets/orbit.html?tool=planner)或按下表推演。每份简报只描述一个角色的一项任务，只填字段名或业务口径。

先读 `pageLayout` 和[本页设计模式](design-modes.md)。`design.mode.requested` 是初始选择，`effective` 是最终模式，`reason` 解释页面降级，`presentation` 给出组件选择，`maxFeatureAreas` 约束特色主区。回到 `pageLayout`，`mode` 是实际入口模式，`relation` 说明区域关系，`scope` 说明联动范围，`alignment` 区分共用轴和独立布局，`verify` 给出操作检查。再看[逐页视觉选择](#逐页视觉选择)，按[页面验收流程](page-layout.md)补齐断点和应保持不变的量。

实现时先查 `design.library.items`。每项给出 `id`、`group`、`exportName`、`guide`、`usage`、`props`、`bindings`、`adapt`、`reason`、`readOnly` 和 `reference`。用 `command` 或 `node scripts/library.js add <选定的 ID> --out <项目目录>` 取模块，按 `imports` 调整到目标相对路径。`style` 描述编排方向。按 `guide` 映射参数，把 `theme` 或 `tokens` 传给原件。对照同 ID 的组件参考，保留原有造型和状态。`unmatched` 是未直接匹配的示例引用。详见[目标项目复用](component-reuse.md)和[独立库](../components/README.md)。

按 `design.reuse.items` 查候选交互。用 `name` 搜索或将 `example` 拼到 `assets/orbit.html?tool=` 后。把 `bindings` 中的字段逐一核对到项目接口，按 `apply` 实现联动，按 `fallback` 检查缺字段时的退路。再结合 `design.reuse.scope`、`permission` 和服务端授权限制操作，按 `design.reuse.verify` 复测。空映射只提供交互参照。无合适候选时从[项目控件](component-design.md)组合。

当 `design.mode.effective` 为 `modern` 时，`design.mode.benchmarks` 列出[三套审美基准](design-modes.md#现代精致的审美基准)。取 `active` 为真的两项，按 `role` 和 `rule` 核对本页。电商仪表盘负责层级与强调，白透黑或黑透白按 `design.color.mode` 负责材质。`key` 仅标识参考来源，不能写回 `theme` 或项目偏好。其他模式返回空数组。编排器和复制的简报会显示本页生效的基准。

## 一句话调整已有界面

用户直接说「优化一下这个工作台」即可。先读[改版取舍与验收](redesign.md)。从项目取角色、目标、字段和权限，将用户原话另存为 `designRequest`。在[离线编排器](../assets/orbit.html?tool=planner)选择「已有项目」或「重新设计」，在「改版要求」填写短句。只要核对范围时可以直接运行以下代码。

```js
const { resolveRevision, compose } = require("./scripts/compose.js")
const designRequest = "优化一下这个 ERP 工作台"
console.log(resolveRevision(designRequest).level) // L3
const plan = compose({
  designRequest, role: "店长", entity: "经营工作台", intent: "analyze",
  goal: "按日期核对七天采购、销售与零售净额",
  fields: { time: "业务日期", metric: "净额", group: "业务类别" },
  projectMode: "existing", system: { name: "示例工作台", brand: "#28594f" }
})
console.log(plan.design.revision.directions)
```

`design.revision` 中的 `level`、`reason`、`directions` 和 `verify` 分别说明幅度、选择依据、试排和验收。脚本只按常见短句辅助判断，无法从字段名得知记录条数、使用频率或真实审美问题。按上下文纠正，明确限制优先。用户原话会出现在简报和导出中，不放敏感内容。没有改版要求且未选重新设计时，原有简报行为不变。

## 运行简报

在技能目录使用 Node 18 或更高版本。传 JSON 文件或标准输入，默认输出 JSON，`--text` 输出中文简报，`--css` 单独导出变量。不传客户记录或密钥。

```sh
node scripts/compose.js - --text <<'JSON'
{
  "role": "会议室管理员",
  "entity": "单间会议室预约",
  "goal": "逐项核对预约时段内可用且座位够用的会议室",
  "intent": "triage",
  "fields": {
    "record": "requestId", "stage": "approvalState", "load": "attendees",
    "resource": "roomId", "capacity": "maxSeats", "available": "freeForRequestedSlot"
  },
  "access": "review"
}
JSON
```

去掉 `available` 再运行，需求与候选对照应退回只读队列。要查看内置示例的 JSON，可运行下例并替换预设键。

```sh
node -p 'JSON.stringify(require("./scripts/compose.js").presets.routes)' | node scripts/compose.js -
```

## 逐页视觉选择

下列字段位于简报顶层。未指定时按业务与已有规范推导，库外控件也使用同一份项目 `system`。指定色板后仍然可以只改变页面的强调方式。

| 可选输入 | 可选值 | 复核输出 |
| --- | --- | --- |
| `environment` | `office` 日常办公、`night` 低光值守、`control` 监控调度、`editing` 专业编辑、`living` 空间控制 | 用 `palette.mode` 对照实际光照条件，按 `design.style` 处理空间层级 |
| `frequency` | `high` 高频、`normal` 常规、`low` 偶尔 | 用 `design.interaction` 对照密度和反馈强度，按 `design.motion` 落实终态 |
| `style` | [六种风格](themes.md#视觉风格) `minimal`、`soft`、`industrial`、`immersive`、`workstation`、`spatial` | 查 `design.style.reason` 与实际间距、控件高度、圆角、边界和阴影，保留宿主已有规格 |
| `designMode` | 本页试用 `classic`、`modern`、`brand`、`explore` | 仅在本页生效，不修改项目偏好。未指定时继承项目，缺省采用现代精致 |
| `pageType` | `overview`、`execution`、`analysis`、`workspace`、`list`、`detail`、`log`、`ledger`、`settings`、`form`、`review` | 按实际任务推导，必要时指定。审计、表单、权限和核对不能伪装成概览 |
| `preferences.designMode`、`preferences.brandPages` | 项目模式与允许特色的页面用途数组 | 省略范围时按任务判断，空数组全部关闭。配置示例见[项目确认与继承](design-modes.md#项目确认与继承) |
| `system.designLock` | 由 `lockProject(plan, notes)` 生成，随 `system` 保存 | 锁定实际配色、控件规格与项目风格，保留项目约定和避用项 |
| `preferences` | [项目偏好与继承](layout-diversity.md#项目偏好与继承)中的首选、排除项、参考与细节 | 按字段覆盖 `system.preferences`，从 `design.system` 传给后续页面，文字要求进入 `design.acceptance.quality` |
| `preferences.brandMotif` | 已确认的品牌轮廓或形状描述，1–100 字，`null` 清除继承值 | 按[品牌图形的编排](#品牌图形的编排)选择本页用法。仅作设计依据，不作为样式、代码或资源地址 |
| `expression` | [视觉语言](layout-diversity.md#视觉语言) `swiss`、`bauhaus`、`japanese`、`nordic`、`editorial`、`instrument`、`ledger`、`refined`、`airy`、`finance`、`data`、`productivity`、`brand` | 仅本页指定。按 `design.hierarchy` 分配主次，将 `design.expression.tokens` 用到各区。精品品牌仅在本页或项目明确指定时启用。固定布局按[视觉验收](layout-diversity.md#同布局视觉验收)检查 |
| `designRequest`、`revisionLevel` | 已有页面的简短要求，也可直接指定 `L1` 至 `L4` | 省略级别时按语义估计。项目设计锁、局部控件、明确的限制优先。只传 `projectMode: "redesign"` 时整页默认为 L3。新建页省略两项 |
| `compareLayouts` | `true` 或 `false`，L3/L4 默认开启，其余默认关闭 | 按 `design.composition.primary` 选择首屏。开启后逐个[试排备选布局](layout-diversity.md#试排备选布局)，核对 `alternatives` 中各自的 `desktop`、`hierarchy`、`components`、`chart`、`path` 和 `permission`。指定 `component` 时沿用原页面 |
| `emphasis` | [六种撞色](themes.md#场景选择与撞色) `micro`、`dual`、`feature`、`glow`、`series`、`muted` | 查 `design.emphasis.reason` 与 `design.color.bindings`。面积和饱和度只用于试排，按实测对比度调整 |

图表由任务与 `fields` 推导。查 [`design.chart`](metrics.md#图表编排与读图验收) 的 `kind` 和 `encoding`，用 `tokens` 或 `--css` 绑定图形。若 `kind` 为 `none`，按 `fallback` 保留可核对的信息。图表演示页的 `kind`、`scenario` 只用于切换样本，不传入简报。

`design.style.craft` 给出 `components`、`cards`、`charts`、`interaction` 和 `verify` 五项细则。先按[任务与字段](component-reuse.md)核对 `design.reuse.items` 的具体参考，再落到项目控件。图表几何取 `design.chart.tokens`，显式视觉语言与已有项目优先，沿用缺测和采样约束。可在[同色电商仪表盘](../assets/orbit.html?tool=lab&scene=commerce&pair=style)固定同一组订单，切换风格检查读数、选择和下钻。

新建或重新设计且未指定色板时，显式传入 `environment` 会校正自动推荐的明暗。`office` 试浅色。`control` 下航空调度与机械臂监控保留日间浅色，生产与船舶监控沿用各自深色。低光值守传 `night`。若实际照明不同，可指定 `theme`。已有项目保持原色板，`design.style.inherited` 提醒优先核实项目尺寸与阴影。

指定撞色仍需数据与布局支持。看 `design.emphasis.key` 和 `reason` 核实实际采用的方案。比如列表无法提供设备实测和目标值时，撤回 `glow`。`area` 是建议强调面积百分比，`saturation` 是装饰饱和度倍率，100 表示原饱和度。实验室允许跨场景试色，应用到业务时仍要核对字段和状态。

以下示例固定同一套媒体制作配色，分别生成分类趋势、项目列表、时间轴的建议。

```sh
node - <<'JS'
const { compose, templates } = require("./scripts/compose.js")
const base = templates.studio
const fields = { ...base.fields, metric: "完成项目数", time: "完成日期", group: "分类" }
const home = compose({ ...base, fields, intent: "analyze", goal: "按分类查看完成趋势",
  projectMode: "new", theme: "commerce" })
const shared = { ...base, fields, projectMode: "existing", system: home.design.system }
const list = compose({ ...shared, intent: "lookup", goal: "查找项目", frequency: "high" })
const edit = compose({ ...shared, intent: "edit", goal: "调整音轨", environment: "editing" })
for (const { pageLayout, design: d } of [home, list, edit]) {
  console.log(pageLayout.mode, d.system.accent, d.style.key, d.emphasis.key, d.interaction.density)
}
JS
```

检查主色保持一致。首页建议柔和悬浮与双强调，按 `design.cards` 突出一个主值。项目列表建议极简专业与微强调，时间轴建议编辑工作站与多系列撞色。再撤去轨道或帧定位依据，核对编辑入口及依赖轨道的配色一并退出。用 [Orbit 主题实验室](../assets/orbit.html?tool=lab) 比较候选方案，按 `design.acceptance` 做[静态首屏验收](themes.md#静态首屏验收)及六态检查。

## 品牌图形的编排

每页都按当前任务和字段重算 `design.brandGraphic`。它给出绘制与操作建议，实际图形在目标组件内实现。先看 `target` 和 `reason`。仅在模式允许且有数据依据时，可在主区融合图形（`integrated`）。一般页面从业务对象提取功能标记（`functional`），高频或密集页面将标记收敛到控件内部。逐笔核对、项目排除 `brand`、无合适证据时保留原控件（`none`）。指定图形不自动改选视觉语言。

以 `design.mode.maxFeatureAreas` 为准。为零时只保留必要的普通控件和定位标记，`activeKey` 为空。`variants` 按推荐顺序给出可选做法。挑一个服务于主任务的方案。用 `bindings` 复核数据来源，用 `keys` 中的实际字段名同步同一范围内的选中项。先验证键在目标数据粒度上唯一。按 `geometry`、`interaction`、`fallback` 和 `compact` 实现与回退。按 `design.acceptance.brandGraphic` 做[对照验收](brand-graphics.md#对照验收)。示例编号只指向交互参考。切换备选布局时按新的任务重新编排。

下面用相同的项目形状对照趋势和客户跟进。切到看板时标记跟随商机编号。只有 `stageSince` 和 `now` 分别对应当前阶段进入时刻与同一业务时钟时才比较时长。

```js
const { compose, workflowPresets } = require("./scripts/compose.js")
const crm = workflowPresets.crm
const report = compose({
  ...crm, intent: "analyze", goal: "查看每天新增商机的来源", projectMode: "new",
  preferences: { designMode: "brand", brandMotif: "文件夹标签的斜切角" },
  fields: { record: "商机编号", time: "新增日", group: "来源渠道", metric: "新增商机数" }
})
const board = compose({
  ...crm, system: report.design.system, projectMode: "existing",
  fields: { ...crm.fields, stageSince: "阶段变更时间", now: "业务当前时间" }
})
for (const page of [report, board]) console.dir(page.design.brandGraphic, { depth: null })
```

### 从动作验证组件和图形

在[执行简报](../assets/orbit.html?tool=planner&scene=agent)和[协作简报](../assets/orbit.html?tool=planner&scene=collaboration)里将「本页设计模式」切到「品牌特色」，再切换「主要动作」，依次看主区、可复用组件和品牌图形。仅将样本作为交互参考。项目中应替换角色、对象、业务目标、字段及授权。应用 `design.reuse.items` 时核对 `bindings`、`apply`、`fallback`。按 `example` 定位 Orbit 组件，按图形候选的 `href` 打开对应本地业务页。选一个主图即可，其余保留为备选。

| 想核对的动作 | 除了对象键还需要哪些字段 | 删减与回退试验 |
| --- | --- | --- |
| 执行跟踪 `reply`，异常复核 `triage`，记录检索 `lookup` | `run`、`step`、`stage` 区分批次内步骤。会话需要 `thread`，工位需要 `sequence`、`tool`，回执用 `receipt`，参数用 `input`。`elapsed` 和 `tokens` 是同一步的不同度量 | 去掉两种度量，去掉耗时光谱。去掉回执，结果保持未知。发送复核还要检查 `artifact`、`target` 和操作权限。只读仍可查看已获授权的记录 |
| 推进 `advance`，排期 `schedule`，查阻塞 `triage`，查任务 `lookup` | `project` 与 `record` 共同定位，`stage` 为当前状态，`group` 为工作分组。`dependency` 指向前置任务。`owner` 为成员，`checklist` 为检查项及完成标记 | 删除 `dependency` 后保留起止区间，收回依赖线和自动顺延。只读可核对排期，不能应用改期 |
| 按日查工时和容量 | `start`、`end` 是同一任务的区间，`workCalendar` 给出工作日及分配规则，`load` 为计划工时，`capacity` 为同成员同期间可用工时 | 去掉容量仍可比较计划量，收回负载率。再去掉日历，不拆分每日工时。窄屏、高频或数据量大时保留原始步骤、区间、可检索列表与必要的操作 |

更换行业名称后再运行一次。若业务关系不变，主控件的依据应仍然成立。再换成密集核对任务，即便已有品牌图形也要让出完整的列轴。详见[分步执行和项目协作的图形](brand-graphics.md#分步执行和项目协作的图形)。

## 同一组件比较明暗

复制一份简报，只把 `theme` 分别设为 `ink` 与 `glass`。保留相同的 `component`、字段、风格和容量。库外控件也按子动作复核以下输出。

| 输出 | 用途 |
| --- | --- |
| `design.color.mode`、`guidance` 和 `neutrals` | 核对明暗策略和[中性色层级](themes.md#中性色层级)。主题标识 `ink` 与正文颜色变量 `--ink` 分开使用 |
| `design.material.key`、`target` 和 `guidance` | 按[材质与部位](component-design.md#组件材质与内部自适应)将 `--component-bg`、`--component-fg`、`--component-shadow` 只用于目标部位 |
| `design.component.fit` | 根据 `maxInlineSize`、`gap` 和 `guidance`，将 `--component-max-inline-size` 与 `--component-gap` 仅用于对应内部操作组，保留外层网格宽度 |
| `design.acceptance.occlusion` | 按当前任务执行[交互遮挡检查](craft.md#交互遮挡检查)，记录激活、离开和键盘返回时仍可见的业务对象与操作 |
| `design.acceptance.material`、`design.acceptance.fit` | 在[明暗对照](../assets/orbit.html?tool=lab&scene=components)试排，再在项目中[实测状态和尺寸](craft.md#组件明暗与宽度验收) |

## 八个业务预设

`require("./scripts/compose.js").presets` 提供五份物流输入，`resourcePresets` 提供三份[空间资源输入](domain-layouts.md#多区域资源管理)。物流跨行业迁移见[布局与回退](domain-layouts.md#物流调度与跨业务复用)。其中 `record` 为业务记录标识，`site` 为当前站点，`station` 专指设备或工位。

| 预设与任务 | 选型依据 | 布局与限制 |
| --- | --- | --- |
| [routes](../assets/orbit.html?tool=planner&scene=routes) 运输线路 | `browse` 或 `locate`，`origin`、`destination` 分别指起点和终点 | `routes` 只读，按方向对照。`locate` 有 `geo` 时地图在前。`distance` 是该方向里程，`load` 支持同刻度比较 |
| [depots](../assets/orbit.html?tool=planner&scene=depots) 仓网管理 | `browse`，有 `site`、`record` 及至少一个端点 | `hub` 只读，优先按站点定位。仅有一端时只看对应方向。`deadline` 与同单位 `load` 支持分时汇总 |
| [shift](../assets/orbit.html?tool=planner&scene=shift) 当班时限 | `monitor`，`record`、`stage`、截止时间 `deadline` 和独立业务时钟 `now` | `shift` 只读，另有 `alert` 可联查异常。缺时钟或阶段时只列已知时刻 |
| [capacity](../assets/orbit.html?tool=planner&scene=capacity) 派车核载 | `triage`，`record`、`stage`、单项需求 `load`、资源标识 `resource`、可用状态 `available` 与同单位单项上限 `capacity` | `assignment` 核对候选，预设要求复核。依据不全时停止推荐 |
| [reports](../assets/orbit.html?tool=planner&scene=reports) 经营分析 | `analyze`，按 `time` 观察 `metric`，用 `group` 归因，按 `record` 查来源 | 复用 `trend`，`pageLayout.mode` 为 `comparison`。缺历史时用可靠分组比较或核对明细 |
| [beds](../assets/orbit.html?tool=planner&scene=beds) 多区定位 | `browse`，独立的 `zone`、`resource`、`stage` 标识区域、资源与状态 | `facility` 默认按区列卡片。`building` 与 `floor` 齐备时提供层级选择，再有 `available` 才比较楼层容量 |
| [turnover](../assets/orbit.html?tool=planner&scene=turnover) 资源周转 | `schedule`，在上述三个基础字段上增加业务时钟 `now` 和预计释放时刻 `forecast` | `facility` 优先展开时间轴。缺任一时间依据时按当前状态分组 |
| [transfer](../assets/orbit.html?tool=planner&scene=transfer) 跨区转移 | `triage`，再给出业务记录 `record`、当前占用 `sourceResource` 和目标可用性 `available`，有变更权限 | `facility` 固定来源并复核目标，预设为 `review`。缺少依据或只读时仅核对 |

试把 `beds` 的任务从 `browse` 换成 `locate`。大批量浏览或监控时优先比较楼层容量，定位时有房间 `room` 与实际位置 `position` 才优先显示房间分布图。去掉 `position` 应改用分组卡片。去掉 `transfer` 的 `sourceResource` 后确认转移入口消失。位置、时间和转移条件分别判断，单项变更只影响有依赖的组件。

## 输入与输出

`admin.entry` 指向建议模块，`admin.modules` 列出相邻模块，`admin.composition` 给出区域顺序，`admin.context` 提醒保留范围与返回位置。`entry` 为 null 时仍可按布局与组合建议实施。

用同一份含订单标识、商品、支付时间、金额和阶段的简报，分别输入 analyze、lookup、browse、triage，可比较店铺概览、订单管理、商品表现与订单履约。缺时间时不推荐分时点阵，缺商品时不推荐商品表现。URL 只带预定义展示选项与模块标识。更多对照见 [后台组合](admin-composition.md)。

必填 `role`、`entity`、`goal` 和 `intent`。`fields` 默认空对象，键从编排器的 `fields` 中按任务选，值为非空字符串，未知项省略。`access`、`volume` 和 `device` 分别默认 `read`、`normal`、`desktop`。

从[跨页业务编排](templates.md#跨页业务编排)或 `workflowPresets` 载入可编辑简报。财务用 `account`、`currency` 分隔金额口径，`metric` 表示实际支出。CRM 用 `customer` 关联客户、`record` 定位商机。Agent 用 `run`、`step` 定位批次及步骤，`tool` 与 `receipt` 区分调用和回执。项目任务以 `project`、`record` 定位，`dependency` 指向前置任务，`load` 与 `capacity` 使用同一期间的工时。只取实际可用的映射。

用 `system` 传项目规格，`component` 传组件名、交互类型和现有参照。用 `design.system` 确认项目级尺寸和基色，`design.color.page` 只列本页有变化的颜色。按 `design.color.bindings` 绑定组件部位，按 `design.color.series` 配对图例和数据系列，再按 `design.color.verify` 检查换肤。`design.component` 说明结构、状态、键盘和窄屏行为，`spacing` 说明对齐与间距。详见[完整输入示例](component-design.md)。若单独接入编排器，保持 `themes.js`、`patterns.js`、`component.js`、`brand-graphics.js`、`design-modes.js`、`revision.js` 和 `compose.js` 同目录，浏览器按此顺序加载。

按[控件索引](dawn-patterns.md#可检索示例)确认 `component.kind`。例如在 `routes` 输入中增加 `"component":{"name":"线路地图","kind":"collection"}`。再去掉 `geo`，查看 `design.component.gates` 的限制，`design.component.example` 应为 null。进度控件的 `fields.completed` 和 `fields.total` 只绑定同一任务、阶段和单位，依据不足时用不定进度。

用 `projectMode` 表达项目阶段，`theme` 指定[场景色板](themes.md)中的英文标识。

| 请求 | 输入 | 自动选择 |
| --- | --- | --- |
| 用户点名内置主题 | `theme` | 指定色板，保留项目尺寸 |
| 创建产品、整套重设计 | `new`、`redesign` | 先看业务模板，再看行业词，最后按任务推荐。忽略临时或旧的色值 |
| 已有产品增加页面或改控件 | `existing` 与 `system` | 复用宿主色板，缺失角色按宿主明暗补全 |
| 未指定阶段 | 兼容旧简报 | 传入真实色值时沿用，仅提供尺寸或名称时按业务匹配 |

已有项目未传任何颜色时，`palette.provisional` 标记为试排，先获取实际项目规范再落地。新产品采用首份方案后，其他页使用 `{ ...page, projectMode: "existing", system: first.design.system }`，不重复传原主题或阶段。用户明确要求采用自有品牌色时，将其作为已确认的设计系统传入 `existing`。输出中的 `palette` 包含标识、原始色值、明暗模式、用途和推荐来源。`palette.source` 为 `project` 时 `key` 为 `null`，以实际项目变量为准。`--css` 导出完整配色、尺寸、明暗模式和下拉箭头。该匹配只用于配色，不改变任务、数据范围和授权。

输出的 `design.cards` 按实际页面、字段与操作范围建议[主辅卡组合](component-design.md#卡片层次与操作反馈)。`items` 按阅读顺序列出零至两种卡，`role` 和 `reason` 解释用途，`example` 可拼到 `assets/orbit.html?tool=` 后。按 `guidance` 复核宿主样式与权限。可选的 `reference` 指向物流示例，仅作业务参考。切换字段或设备后重新生成，空数组代表使用原布局。

输出的 `design.motion` 说明何时提供反馈。先按 `signal` 和 `feedback` 确认操作和结果，再用 `reduced` 实现减少动态效果，按 `verify` 实测。建议时长 `durationMs` 为毫秒，0 表示直接显示，不代表请求耗时。`scene` 可为 null，或指向[场景动效](../assets/orbit.html?tool=motion)中的模拟示例。按[交互索引](dawn-patterns.md)选择匹配的行为，示例权限与目标项目分开。

`edit` 可用以下两组字段。每次简报只描述一个主要操作，其他任务另行编排。下列两种模式均支持 `component.kind: "range"`，用键盘和可见数值复核范围、单位与步长。字段只证明存在相应数据，真实数值、上下限、写入权限与回执仍要校验。

| 布局 | 字段示例 | 安全退路 |
| --- | --- | --- |
| [空间控制](../assets/orbit.html?tool=motion&case=space) | `{"zone":"roomId","geo":"planPoint","station":"deviceId","metric":"actualCelsius","setting":"targetCelsius"}` | 缺位置或关联键时只核对原值。不要绘制猜测的空间热点 |
| [预算分配](../assets/orbit.html?tool=motion&case=cash) | `{"group":"categoryId","budget":"totalBudget","allocated":"categoryBudget","committed":"reservedAmount"}` | 缺少科目、总额、已分配或已承诺金额时收起试算，禁止假设下限为零 |

其余任务按[业务场景](domain-layouts.md)确认下表条件。`order` 用于电商订单，通用记录用 `record`。两者同时存在时不自动套用店铺模板。

| 任务 | 必备字段 | 影响可用组件的字段 |
| --- | --- | --- |
| lookup、edit、browse 视频 | project 项目标识、version 版本，加 music、fps 或 track 与 frame 组合中的一项媒体依据 | preview 封面，track、frame、duration、fps 共同提供时间定位，lock 轨道锁定，music 配乐标识和 rights 授权控制应用 |
| monitor 产线 | station 工位标识、sequence 工艺连接、alert 异常判定 | metric 与 time 决定历史，stage 决定处置 |
| analyze 店铺 | order 订单标识、metric 指标、time 观测时间 | product 商品标识、preview 商品图、group 渠道、stage 履约状态 |
| lookup 查单 | order 订单标识 | 主结构仍为 table，交互示例直接打开订单 |
| advance 招聘 | candidate 候选人标识、job 岗位、stage 阶段 | start、end 与 interviewer 资源共同决定能否安排面试，大数据量优先列表 |

输出中的 `admin.placement` 说明主任务和详情分别放在哪里。检索「操作记录」和核对「角色与权限」时，`admin.reference` 可指向样例的独立页面。对象名只用于匹配展示参考，不能据此推断用户有权查看日志或调整权限。用实际字段、路由和接口复核。详情见[页面选择](admin-composition.md#独立页面页内详情与弹框)。

`template` 指向离线样例，未匹配时为 null。`parameters` 只包含允许的显示选项。`references` 提供可查阅的 [Square UI 目录名](square-atlas.md)。附加参数仅调整样例中已实现的区域，不能用于授权。产线、店铺、招聘和视频的四份输入由 `require("./scripts/compose.js").templates` 提供，物流和空间资源输入分别见 `presets`、`resourcePresets`。

| intent | 选择依据 | 证据有限时 |
| --- | --- | --- |
| analyze | 有可计算指标 metric 和历史观测 time 时优先趋势，分组 group 用于拆解 | 只有指标和分组则比较分组，否则回明细 |
| lookup | 跨行查找、对账或批量比较 | 明细表，先保留可区分对象的标识 |
| triage | 逐条做判断，deadline 排优先级，owner 筛负责人 | 保留队列，缺时间时不推断超时 |
| advance | stage 是有限互斥且对工作有意义的阶段 | 缺少阶段或一次涉及大量记录时先用表格 |
| schedule | start、end 决定区间，group 可指定排程资源，例如车辆 ID。单独 start 或 deadline 只说明时间点 | 日程或未排期清单 |
| monitor | alert 是明确的异常规则或后端判定 | 缺规则则显示有依据的趋势或明细 |
| reply | thread 是连续消息记录 | 缺对话时只读已有上下文 |
| browse | preview 是能帮助识别对象的预览 | 名称与属性表 |
| locate | geo 是可用坐标 | 可检索地址清单 |
| edit | 单一对象的配置、录入或修改 | 按权限给出分组详情或表单 |

- `access` 使用 read（查看）、write（可执行指定操作）、review（高影响写入，需要复核）。它约束交互，不授予权限。真实实现中需对每项操作单独检查。
- `scope` 默认 permitted（既有授权范围），仅本人可见时用 self，避免多余的负责人筛选，服务端也要检查每条记录的归属。队列如果按预约顺序处理可传 start，若有硬性截止期限则优先 deadline。
- `volume` 使用 normal 或 large。按一屏能否连续处理和是否需要分页判断。不能仅据全库规模放弃小范围阶段看板。
- `device` 使用 desktop 或 mobile。输出 `layout` 标识主结构，`main` 和 `support` 指向主次内容。`components` 按字段和权限列候选项，数量随任务变化。`wide` 和 `mobile` 描述宽窄屏结构，`warnings` 记录限制。改字段或权限后重新运行。
- 重点是区分字段的业务语义。例如 createdAt 不能还原历史库存，dueAt 不能证明服务时长，stage 不等于可任意拖动，metric 需要明确口径。趋势任务的 time 只传可比的历史观测，若只比较当期渠道则省略。
- 多页时逐个推演并合并相同的筛选、术语与选中对象。将同一批订阅切给财务做对账时，换成 lookup，保留原范围与记录 ID。切给管理者时，只有确实能按入账日求和才传 analyze 和 time、metric。脚本输出是布局假设，入口、主要动作、状态和最终取舍由 Codex 结合 goal 与项目确定。
