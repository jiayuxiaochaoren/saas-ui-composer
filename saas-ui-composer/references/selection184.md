# 业务选型、试接与前景验收

v1.8.8 先按[统一流程](workflow188.md)确定任务、结构差异、证据和结论。以下旧数据结构只用于相应阶段的兼容字段。


见[定制选型与验收](independent.md)。

新计划写 `reviewVersion: "1.8.8"` 和 `review184: { environments, scenes }`，同时保留[交付计划](delivery-audit.md)的首轮、页面任务、交互、视觉与回归断言。旧计划只能按旧口径回放。不要把旧版的组件试接数当成实测有效方案数。

## 先冻结对象与状态

1. 先列出每个角色可见的页面、切换视图、详情、编辑、确认、失败和成功回执。用 `scripts/surface-inventory.js` 的 `inventory(routes, observations)` 将独立状态与实际观察对照，任何 `issues` 都需解决。每个二级界面独立保存简报、层和状态，沿用返回的 `page.id` 作为选型键。比如 `assets/edit` 属于 `assets` 的编辑态。不要从成品已经成功渲染的控件反推需求。
2. 保存未经预选的 `brief` 和 `compose(brief).design.library.automatic` 完整快照，核对警告和降级。按实际数据、稳定键、任务、权限和容器选择方案。选择结果需与 `regions` 登记的最终原件相符。表格与详情可以共用一个挂载。改选、变体、嵌套、跨页、定制均需说明理由。二级界面必须在自己的前景验证。
3. 每个需求位置至少登记一项适用试接环境，每个状态与页面宽度至少登记一项前景场景。切换视图时同一状态可有多项，各自提供 `view` 和唯一的 `viewSelector`，采集时也传 `view`。例如简报中的 `views: ["list","gallery"]` 需实际切换，分别定位表格与图册。

## 生成和运行试接

以下是单字段编辑页的最小声明。所有对象键、操作键和结果均取自隔离的脱敏样本。

```js
const gate = require("./scripts/selection-gate.js")
const review184 = {
  environments: [
    { key:"normal", route:"assets/edit", slot:"form-memo", width:420, sample:"A1", semantics:["input"] },
    { key:"compact", route:"assets/edit", slot:"form-memo", width:300, sample:"A1", semantics:["input"] }
  ],
  scenes: [{
    route:"assets/edit", state:"edit", width:1200, layer:"dialog", selector:"dialog[open]",
    object:{ selector:"h2", attr:"data-id", value:"A1" },
    targets:[{ region:"form-memo", id:"ui-field", selector:"#memo-host" }],
    actions:[{ key:"save", selector:"button.save", attr:"data-act", objectAttr:"data-id" }],
    receipt:{ selector:".notice", attr:"data-result", value:"saved", objectAttr:"data-id" }
  }]
}
const records = gate.prepare(pages, exceptions, {review184})
const trials = []
for (const job of gate.jobs(records)) {
  const {locator, exercise, script} = await mountCandidate(job)
  trials.push(await gate.captureTrial({job, base, locator, exercise, script}))
}
```

- `exceptions` 只提供有依据的变化，例如 `{route, key, id, plan, mode, region, finalRoute, reason}`。应用从生成的接入表读取实际方案。无合适原件时仍要展示必要内容、保留权限和操作，逐区登记 `id:"custom",mode:"custom"` 及来源、尝试、失败原因和前景目标。自制区域不得计作原件。
- `environments` 的 `route`、`slot` 可省略，表示适用全部相应位置。每个位置所用的 `key` 需唯一。这里的 `width` 为试接宿主的实际像素宽度，`scenes.width` 为页面视口宽度。试接按宿主宽度带入首轮响应式方案属性，也可用 `mode` 指定 `desktop`、`narrow` 或 `mobile`。在可见试接宿主设置 `data-trial-sample` 对应 `sample`，装入当前业务样本。列表同时核对 `items`、`count` 和有序 `ids`。默认读 `data-id`，可用 `rowKey` 改为其他业务键属性，或用 `text:strong` 读取行内明确显示的脱敏键。不同方案可用 `variants[方案键] = {selector, items, rowKey}` 补充特征和行的选择器。
- 对每个候选的每个方案、变体和补选执行全部适用环境，包含部分匹配。试接程序按 `job.id`、`job.plan`、`job.renderer`、`job.props` 绑定真实数据与动作。若有 `job.contentPlan`，先以当前授权范围的角色字段调用 `bindContent(job.contentPlan, records, {open})`，将返回的整份属性传给 `mount`。仅传 `readOnly`、沿用示例数据、修改已绑定的内容均无法通过。对象集合还要点击核对 `open` 返回的原始键。禁止用界面标签或行号代替业务键。
- `exercise(locator)` 实际操作并读回结果，返回形如 `[{key:"input", name:"输入后读回同一对象的备注", pass:actual===expected}]`。每个 `job.semantics` 中的键必须有真实断言。`input`、`change`、`click`、`open`、`submit` 的通过结果还要有浏览器实际交互事件。交互应覆盖有效、无效、权限、忙碌、失败重试等适用情况。只读场景检验可见值、单位、顺序和定位。不得凭截图填写通过。失败的候选保留失败结果，禁止选用。用 `base` 内的相对 `script` 路径保存探针，截图与脚本指纹在验收时重验。绝不在生产账套试写。

## 验收与报告

`plan.selectionEvidence = { records, trials }`。先执行 `delivery-audit.preflight(plan)`，实际回放各状态后用 `delivery-audit.capture(page, {plan,route,state,view,screenshot})` 保存样本，最后调用 `delivery-audit.audit(plan, rows, {base})`。仍需提供整页体验的 `pageEvidence`。独立核对时可调用 `gate.captureForeground(page, scene)` 和 `gate.audit({pages, records, trials, review184, foreground, base})`，其中 `foreground` 是逐场景采集结果的数组。

- `layer` 支持 `page`、`dialog`、`drawer`、`popover`。选择器须命中当前前景，其他选择器都在该层内查找，支持开放的阴影树。操作需匹配可见且可命中的按钮和业务动作键。反馈指定对象、结果和动作，涉及动作回执时用 `receipt.action` 标识动作键，默认读取 `data-action`，可用 `receipt.actionAttr` 改为业务方的动作属性。动作和回执都能通过 `objectAttr` 验证归属。只读取显式指定的脱敏标识和展示状态，不读取用户输入。背景原件、被遮挡内容、其他对象的结果或旧场景不能补位。
- 分开报告候选入围、实际试接、实测有效、最终选用和成品位置。`selection.coverage.checked` 为有方案测齐全部环境的组件分布，`effective` 只计完整匹配且每个环境都通过的组件，`effectiveSolutions` 分开计算这些方案。`effectiveTargets` 按实际区域合并，只保留共同通过的原件。图册和列表都通过时，同一原件仍只算一种。查 `ledger` 的 `failed` 区分缺测与失败。另列 `selection.foreground.covered/required`，用[同口径对比](quality-review.md)和[整页体验核验](page-quality.md)区分可见挂载、同源嵌入、嵌套、自制和完整流程。固定输入与独立改版分别跑，未实测试接不能称为有效候选。

## 实际入口和业务范围

`inventory` 的第一项参数是多个 `{id,brief,surfaces:[{state,layer,brief}]}`。每个子简报只描述自身可见字段、实际动作和提交资格。父级只读时，子简报不能自行提升权限。页面的 `evidence.views` 只声明产品已经提供或明确要求的视图，支持 list、table、gallery、board、queue、timeline、picking、grouped。显式的 `detail:true` 需要当前对象键和独立可见属性。表单可传 `surface:"form"`，提交动作提供 target 为 form、独立 key、授权和回执。确认、关联跳转、提交与提交后结果分别核对。登录或权限边界变化时重做观测。

```js
const {inventory,observeSurface}=require("./scripts/surface-inventory.js")
const observations=[]
// 在切换到每个视图后执行，页面模型和路由提供独立的预期项
observations.push(...await page.evaluate(observeSurface,{
  route:"assets",selector:"article",views:{gallery:".asset-gallery",list:"table"},
  slots:{search:"input[type=search]"},actions:{open:"[data-open]"}
}))
// 打开详情后执行。只有出现于本层的节点进入清单
observations.push(...await page.evaluate(observeSurface,{
  route:"assets",state:"detail",layer:"dialog",selector:"dialog[open]",
  slots:{detail:"[data-record]"}
}))
const result=inventory(routes,observations)
if (!result.ok) throw Error(result.issues.join(" / "))
```

识别已有系统时，把导航路由、业务动作表和 `delivery-audit.discover` 的结果与观测项交叉核对。清单无法推断未提供的页面或尚未触发的弹层。目测前先执行 [整页与组件布局检查](page-quality.md)。用同一份数据重复检查旧版、当前版和已知失败样本，不能通过缩小窗口或仅测外壳掩盖错位。
