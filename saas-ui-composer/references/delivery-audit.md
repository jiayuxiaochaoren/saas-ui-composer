# 独立页面与大型工作台的交付检查

新计划先按[业务状态、方案试接与前景验收](selection184.md)冻结核对项，再执行本页的交付检查。旧版示例仅展示各自的基础检查。

适用于新建、重排和扩展真实业务页面。把选型检查接到项目构建前，把浏览器检查接到最终产物生成后。单页同样列出入口、任务和实际区域。评审时只报告证据与建议。

## 先明确页面，再写界面

新建或跨页重排开启 `businessReview`、`pageReview` 与 `visualReview`。用 `pages[].brief` 保留原始业务简报，用去标识数据或可再生成的结构。不要用删去证据的输出简报替代输入。按[逐页结构验收](page-review.md)登记每页的业务决策、主体选择器、分区、动作和原件。旧计划仍可回放。

`preflight` 重算候选、字段、权限、位置、分数和顺序。新增位置见 `selection.added`。检查 `portfolio.findings` 的图形、页面、位置和可替换选项，维持同类业务尺度和基础控件一致性。这些是提醒，仍需截图、交互和业务验算。

按[业务保留与多状态验收](quality-review.md)填写 `plan.requiredScenes`，登记必测路由、状态、宽高与任务断言。首屏、原件、长表滚动和交互分别采集。用 `spec.items[].region` 核对业务字段和操作属于指定原件或项目自有区域。自动采集写入 `row.task`，试点与最终交付的 `report.tasks` 分列失败、未测和状态覆盖。旧计划不填时保留原有检查范围，不能推定业务完整。对照旧新账套还要另跑 `quality-review.js compare`。

`report.adoption` 按当前试点或完整交付范围对照推荐、决定和实际位置。核对 `rows`、`surfaces`、`missing`、`substitutions` 和 `usage`，区分缺少方案、已有组合与只改变布局的情况。重用数量不抵消具体位置缺失的证据。

1. 从路由表、导航、权限和深链确定入口清单 `routes`，不要从准备测试的页面反推入口。区分角色、版本和账套。全局搜索、新建、详情、空结果、异常与回执是触发后才出现的状态，放入实际承载页的 `states`。相同弹框可选择一个代表入口完整回放，其他入口仍需测试各自的返回、权限和数据差异。
2. 按[区域选型](region-reuse.md)逐页运行 `library.js plan`。将首轮 `design.library.automatic` 原样存入每页 `automatic`。另列实际采用的 `regions`，按首轮键在 `decisions` 解释差异。改名填写 `{key: "最终键", reason: "具体取舍"}`，放弃时直接填原因字符串。复查 `pages[].selection.rows` 和 `unselected`。旧字段 `suggested` 只供回放历史计划。
3. 已有项目实现或原件不能表达本任务时，填写 `status: "project"`、具体业务原因 `reason`、源码位置 `source` 及能在页面中找到该区的 `selector`。写清现成组件缺少的行为和使用现有实现的收益，逐项核实来源。新建项目不能以刚写好的同类控件为由放弃复用。每个子项独立选型。例如编辑弹框保留尺寸矩阵表单时，单独核对里面的搜索框和下拉框。不能整体豁免页面。
4. 在实现前运行 `preflight`。漏页、漏状态清单、重复位置、仅供参考的组件、尚待适配项以及无依据的保留项均阻止通过。修改页面、业务字段或权限时同步更新计划并重跑。每个主题或版本单独测试，禁止混用截图和观测。

## 分阶段实施

| 阶段 | 核对内容 | 继续条件 |
| --- | --- | --- |
| 基准 | 确定角色、范围、首要动作、共用控件、色板、断点、数据与写入边界 | 入口清单与选型计划预检通过 |
| 试点 | 优先实现任务差异最大的代表页，例如总览、台账和带草稿的编辑流程 | 实际产物在各测试宽度完成试点回放，人工检查视觉结果 |
| 扩展 | 复用验证过的主布局、筛选条、弹框及主题变量，按业务差异补充控件 | 每批核对回执、选中键和返回路径，共用组件变更时重跑试点 |
| 交付 | 对完整交付物重跑全部页面与状态，包含隐藏入口和库外组件 | 逐页列出组件、保留原因、观察到的缺陷和未测项 |

多种任务或多个模块先做试点。脚本以 6 个及以上入口为默认大型项目检查范围，要求填写 `pilots`。更小的项目也可指定试点。试点通过只适用于这批页面，最终检查仍要求全部入口。无需每阶段询问用户，按已确认的约束推进。

## 业务页原件与交互回放

新版视觉验收在试点和完整范围均要有实际回放。选择用户报错的组件和有代表性的可交互原件。每个目标放在所属页面的 `interactions`，使用能稳定命中同一操作主体的选择器。一般用首个未选中、可操作的按钮。需要选中时显式传入安全操作，不能在真实写入按钮上试点。以下片段接在对应页面的计划和浏览器脚本内。

```js
// 预检前。cash 是本页计划，accounts 是已登记的 dc-money 位置。
cash.interactions = [{
  key: "accounts", selector: ".dc-account", state: "initial",
  states: ["idle", "hover", "focus", "selected"]
}]
// 实测时。先恢复默认筛选，确保第一张卡未选中，回放结束后还原业务状态。
const row = await gate.capture(page, { plan, route: cash.id, state: "initial", screenshot })
await gate.replay(page, { row, plan, select: async locator => locator.click() })
samples.push(row)
```

- 每个计划宽度都在实际业务页执行。状态名 `state` 默认取该页首个状态。无选中行为的组件省略 `selected` 和 `select`。选中默认核对目标自身的 ARIA 或选中属性，特殊状态用 `selected: ".active"` 指定选择器。重复选择器取首个匹配。每次 `replay` 会把交互、命中、原件探针和独立截图摘要追加到此条观测。验收时复核截图和状态，业务结果需自行断言。
- `capture` 在每个状态检查原件样式表完整性，另对凹角、箭头、材质、纹理、绑定与分页分隔线等检查适用部位。缺少挂载证据、交互未命中、截图缺失或完全没有视觉状态变化时复测。对照原件复查焦点环、边距和文案，不把自动探针视为像素一致。
- `row.visual` 记录不同区域的图形和口径。相邻同类卡片和多个区域重复图形列入 `report.warnings`，逐项核对用途。同一对照组可在共同父级标 `data-comparison-group="同组键"`。自绘图形用 `data-visual="bar"` 等标明类型，排名容器按实际绑定填 `data-rank-by="qty"` 与 `data-visual-by="qty"`。按件数排序却以金额占比画主条形会报错。单独展示第二口径时用明确单位标注。
- `report.reuse` 和 `pages[].reuse` 按位置拆分。看 `mode` 中的完整挂载 `mount`、宿主接管样式与事件的 `structure`、隔离原件内子项 `nested` 和未核实方式 `unknown`。看 `category` 中的业务组件 `business` 与基础控件 `basic`（查询、选择、状态、反馈、进度、分页、输入与加载等）。看 `fidelity` 中探针通过、失败、未测三类。结合 `positions` 和 `row.visual.originals[].checks` 确认具体测过哪些部位。跨宽度、状态和重复行不增计位置。历史报告没有实测证据的部分保留未测标记。

## 基础计划与测试示例

以下仅演示兼容旧版的逐区登记与截图。新版叠加上面的两个开关、首轮候选、逐页结构与交互回放。

示例使用目标项目装配的 Playwright 和本技能的 Node 模块。将脚本路径与业务选择器换成目标项目的实际值。宽度取 CSS 像素，针对所支持的桌面、窄屏、断点和用户报告尺寸安排测试。页面可用自己的 `widths` 覆盖公共值。

```js
const gate = require("./saas-ui-composer/scripts/delivery-audit.js")
const plan = {
  routes: ["orders"], widths: [1440, 390],
  pages: [{
    id: "orders", task: "仓库主管按单号核对发货和尺码",
    states: ["initial", "detail"],
    selectors: {detail: "dialog[open] .sizes"},
    regions: [
      {key: "query", id: "ui-search"},
      {key: "orders", id: "ui-table"},
      {key: "sizes", state: "detail", status: "project",
       selector: "dialog[open]", source: "orders.mjs#sizeSheet",
       reason: "按尺码合计和追溯批次，单条详情无法同时选中多个尺码格",
       kind:"dialog", candidate:"ui-detail", attempt:"传入明细字段后仍无法多选尺码格"},
      {key:"matrix",state:"detail",status:"project",kind:"table",candidate:"ui-table",
       selector:"dialog[open] table.sizes",source:"orders.mjs#editableGrid",
       reason:"按二维坐标保留未提交的分码编辑值",attempt:"试过单元格组合，缺少方向键跨格编辑和整列粘贴"}
    ]
  }]
}
const check = gate.preflight(plan)
if (!check.ok) throw Error(check.issues.join("\n"))
```

渲染时把 `data-region` 放在对应原件所在容器，保持位置键与计划一致。由原件输出 `data-orbit-item`。同一原件放在两个位置时分配两个键，重复表格行使用同一区域键。在没有位置标记时按 `library.observe` 的约定回退到原件 ID。筛选工具栏里真正挂载的搜索和单选、表格里的状态原件等也需逐个列出。

```js
// 在项目的浏览器脚本中运行。openOrders 和 checkOrderTotals 由项目提供。
const samples = []
for (const width of plan.widths) {
  await page.setViewportSize({width, height: 900})
  await openOrders(page)
  for (const state of plan.pages[0].states) {
    if (state === "detail") await page.locator("[data-open-order]").first().click()
    const issues = await checkOrderTotals(page, state) // 断言失败时追加说明
    samples.push(await gate.capture(page, {
      plan, route: "orders", state, issues,
      screenshot: "proof/orders-" + width + "-" + state + ".jpg"
    }))
  }
}
const report = gate.audit(plan, samples)
if (!report.ok) throw Error(report.issues.join("\n"))
```

在测试脚本里对实际交互做业务断言。状态名本身不能证明筛选、弹框或回执出现。对可区分的状态用 `selectors` 指定可见元素，必要时再将 `state` 标在对应区域上。未指定区域状态时，同一入口和宽度下允许合并多次观察。指定后该状态本身必须测到。项目同时回放多个浏览器或多种主题时分别调用 `audit`。

试点使用 `gate.audit(plan, samples, {phase:"pilot"})`。全部实现再运行默认的完整验收。也可保存计划与观测数组，用以下命令复查，失败时退出码非零。在截图路径的原始工作目录执行或在 Node API 中用 `base` 指定截图根目录。

```sh
node scripts/delivery-audit.js preflight plan.json
node scripts/delivery-audit.js pilot plan.json pilot-samples.json
node scripts/delivery-audit.js audit plan.json samples.json
```

## 从渲染反查与报告

- 布局只填项目实现的四项基础信息 `selector/source/reason/status` 和位置键，不会匹配任何子控件。禁止 `covers`。手写控件必须直接匹配本体，另填 `kind`、`candidate`（仅候选清单为空时可省）、`attempt`（实际适配限制）。用 `gate.candidates` 查各类候选，`form` 只覆盖表单本体。不同位置分键，重复行内同一位置才声明 `repeat:true`。形如 `.row .tag` 的选择器要限于一个业务列表。在非标准控件本体标 `data-control-kind` 补足语义，例如 `metric`。重复原件通过同一个 `data-region` 去重。
- 迁移前执行 `await page.evaluate(gate.discover)`，按路由、状态、父区、位置和数量逐项核对 `manual`、`inventory` 及 `await page.evaluate(library.observe)`。新版 `capture` 自动记录 `inventory` 中的普通输入与按钮，需人工核对动作、只读和反馈。专用场景可显式登记 `field/action`。每次实测还检查 `balanceIssues`，包括宽屏短侧栏、成组空白、紧邻大色块和同底统计卡。新版检查需要重新实测，不可沿用旧样本。

- `capture` 调用原件观测、未登记区域发现和 [自动边界检查](../scripts/geometry-audit.js)，保存页面截图和内容摘要。`.jpg` 默认质量 76，可传 `quality` 调整。每条观测使用独立路径，避免覆盖先前证据。只在脱敏数据上截图。检查断网、缺少浏览器、脚本报错、截图缺失或变更时保留失败记录，重试可用的本地浏览器。仍不能测到的区域列为「未验收」，禁止将业务单测写成浏览器通过。
- 反查默认扫描页面、弹框和开放的 Shadow DOM。识别标准语义和常见样式的手写 `search`、`select`、`table`、`chart`、`status`、`feedback`、`progress`、`pagination`、`dialog`、`form`、`ranking`、`segment`、`filters` 及有位置标记的 `region`。排除原件内部的重复识别。保留区域必须实际出现，父区域不能承担子控件。导航自动识别 `nav` 里的 `data-route`、`data-act="go:…"` 或哈希链接，使用稳定入口键。
- `ids` 是去重的原件种类，`reused` 是各页通过全部计划宽度验证的复用位置数。查看 `pages[].regions`、`counts`、`widths` 和 `issues`，逐项区分已挂载、项目保留、遗漏和待适配。对照 `unselected` 复查建议中未选项。若有未登记的手写实现、未挂载的原件、缺宽度或缺状态，补齐实现与实测再验收。
- 反查并不认识任意自绘控件、封闭 Shadow DOM、跨域框架和未打开的弹框。对这些位置补充专门探针和独立断言，检查安装来源、内容、操作结果与返回焦点。自动边界结果也不能替代[逐个检查控件](craft.md#逐个检查控件)及人眼审查。交付时注明自动覆盖、人工抽查与未覆盖范围。

## 业务组件接入验证

业务首轮已有候选而保留项目实现时，`candidate` 必须来自同一个位置。判断接入能力时先检查[业务接口](../components/portable-business.md)。同一个候选在相同实现、相同约束下可复用一次测试结果。将探针保存在项目内并只记录脱敏的断言。例如在宿主内测试一个控件能否保留某项专有行为。

```js
plan.trials ??= {}
plan.trials.dayFocus = await gate.measureTrial({
  candidate:"ui-trend", mode:"mount", source:"probe.cjs#focusDays",
  check:"每一天有独立的可聚焦入口", expected:true
}, () => focusDays(page))
region.candidate = "ui-trend"
region.trials = {
  mount:"dayFocus",
  structure:{skip:"同一渲染器输出的逐日节点与挂载方式一致"},
  behavior:{skip:"该控件没有单独的逐日焦点行为接口"}
}
```

探针自行接入真实候选，返回数字、布尔或非空短文本。摘要用于发现记录被改写，无法证明外部测试实现正确。预期与实测相同表示此次通过，不能用来证明不适配。缺实测、错位、删改观测、只写说明均无法作为弃用证据。没有候选时直接保留项目实现并写明缺口。无此需求时按原键说明撤去理由。不要用撤销需求替代保留项目实现。

新计划同时设置 `layoutReview:true`，逐页配置[对齐组](page-layout.md)或 `review.naturalReason`。各组必须至少在一个宽度命中。`audit` 保存的 `funnel` 分列首轮候选、决策、复用方式及局部支持次数。`tried` 只统计引用的试接记录，不能推算成功率。对比时固定旧业务输入复算，再按新简报独立编排。分开统计业务组件、基础控件、实现数量和复用位置。项目信息未满足原件要求时保留缺口，避免以数量强求换件。


首轮多方案、共用反馈与版本对比见[同口径比较](quality-review.md)。每个 capture 样本保存 insetRows 和 boundaryChecks.insets，按实际选态的着色区域核对。

组合状态可在 interactions 中给出同一组内的 selector 和 adjacent，声明 states 为 `["idle","hover","focus","selected","selected-hover"]`。相邻项使用实际悬停，验证已选区与悬停区可区分、无重叠。存在可恢复的禁用操作时再加 `disabled`，给 replay 传入 `disable(locator,spec)`，由调用者切换到真实禁用条件，完成后恢复该样本。回放本身不点击禁用项。自定义控件可以在着色按钮本身标记 data-inset-row，核对所有状态的实际内容内距。
