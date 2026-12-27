# 同口径比较

用 `library.breakdown(pages)` 按任务和层次核对单候选，区分只召回一个、其他项遭拒、仅有局部方案。逐个核对 inactive 的缺失角色。实际试接通过率从[新版验证](selection184.md)的有效候选和共享区域取数。不得把同一原件的变体、只读外观或重复行相加成更多完整流程。

先冻结角色、权限、数据版本、素材与主题，以及未预选组件的首轮简报数组。每页保留 `id,brief,automatic`。旧版用原始输出，新版用同一输入复算。在单独一列报告自由改版的结果，不能把增加需求带来的种类当成命中提升。

- `node scripts/quality-review.js replay first.json` 逐一核对同路由、同需求键的候选。新发现和已撤销的需求单列。局部支持不算完整候选。方案按可执行的任务组合去重，响应式变体不增加种类。旧版未记录 plans 时不比较方案数。
- `audit(...).quality.selection` 保留动作、回执需求、选择记录和呈现位置。真实共用一处播报时可在计划根部填 `feedbackTarget:"#toast"`，各页的 `sharedTargets:{需求键:"稳定的共用目标"}` 可覆盖它。先核对事件去向、容器和生命周期。不能按组件名合并。合并后的完整候选取交集，互补组合看方案与实际试接。取消的需求留在账中。未声明共享时不跨页合并。
- `quality.positions` 是已观察的路由与区域数，单个位置重复的行只算一次。父区和子件分列，`peakVisible` 为同屏最大实例数，不能累加各状态峰值。按完整挂载、同源嵌入、结构、嵌套分别看原件和业务组件种类。对表格、表单、办理与决策流程逐项追到可操作的本体。
- 对每个浏览器、主题和固定数据分别用 `snapshot(samples,{engine,theme,dataset})` 生成摘要。用 `node scripts/quality-review.js compare before.json after.json` 只比较相同的路由、状态、宽度和高度，列出缺测与退步。截图、交互和原始简报另存。场景名或数据口径变化时先重跑，不凭近似结果宣布提升。
- 样式完整、专项视觉、实际交互分列。仅加载样式的旧样本标未测。结构复用不自动获得视觉分。抽查同一数据、可用宽度与主题下原件和成品的并排截图，覆盖长值、空态、选中与相邻悬停、键盘和禁用状态。检查文字与实际着色边缘的距离、选态辨识及焦点裁切。不要用单个相似百分比代替这些证据。

## 固定业务清单，逐状态验收

换布局前，用同一批脱敏记录逐页列出字段、指标、单位、行内操作、批量操作、关联跳转、权限、校验、提交、取消和返回。冻结角色、权限、数据、图片、配色和测试场景。对照原模型和接口独立算出读数、目标对象及操作结果。旧版已漏掉的要求也要列入。把重复行按真实对象键配对，禁止用行号、组件编号或当前文案代替业务键。

在[交付计划](delivery-audit.md)的 `requiredScenes` 填写路由、状态、视口和该场景的 `spec`。同一路由与状态允许不同宽度，省略高度时检查该宽度全部实测高度。表中状态和宽度须先在对应页登记。以下是一个使用虚构单据的单场景示例。真实工作台按入口、角色、视口与状态补齐清单。

```js
const q = require("./scripts/quality-review.js")
const rows = {rows: ".related article", rowKey: "data-order"}
plan.requiredScenes = [{
  route: "styles", state: "detail", width: 390, height: 844,
  spec: {
    items: [
      {...rows, kind: "field", key: "order.amount", selector: ".amount",
       region: "related", unit: "¥", expectedByKey: {A1: "¥35", A2: "¥42"}},
      {...rows, kind: "link", key: "order.open", selector: "a",
       expectedByKey: {A1: {target: "#order/A1"}, A2: {target: "#order/A2"}}},
      {kind: "permission", key: "edit", selector: "#edit", expected: "disabled"},
      {kind: "action", key: "back", selector: "#back", expected: {enabled: true}}
    ],
    first: [{...rows, key: "open-related", action: "a", columns: [".order", ".amount"], expected: "A1"}],
    matrices: [{key: "dimensions", cells: ".sizes > label", count: 4}]
  }
}]
```

- `gate.preflight(plan)` 核对场景与计划。`gate.capture` 在滚动与交互回放之前采集 `row.task`。先把页面带到计划中的实际状态，再逐场景截图。由 `gate.audit` 核对证据、任务配置和截图。只要登记的检查缺失、失败或未测，试点或最终报告就不能通过。查看 `tasks.details` 中的入口、状态、视口、检查类型、业务键、对象键与原因。旧计划未声明任务时保留原有验证范围。
- 单独采集可用 `row.task = await page.evaluate(q.inspectTask, spec)`，再运行 `q.reviewTasks(samples, requiredScenes)`。只使用外部采集时，在计划的场景里填 `checks: [{kind, key, record?, state?, region?}]`，不填 `spec`。也可在已有 `spec` 之外追查某一对象或状态。命令行用 `node scripts/quality-review.js tasks samples.json required.json`。独立检查没有核验交付截图。
- `selector` 必须唯一命中可见目标。跨开放 Shadow DOM 的选择器可写 `#host >>> .amount`。有 `rows` 时在每笔记录中查找，`:scope` 指记录自身，`rowKey` 默认 `data-id`。有 `expectedByKey` 时核对整批对象，缺行、多行、重键或另一个对象的同值不能抵消。可用 `region` 约束位置，自动采集按实际祖先的 `data-region` 或计划自有区的 `selector` 验证。没有在屏幕中同时显示的长表另做滚动检查。
- `items` 逐项声明 `kind`。用 `field`、`metric`、`outcome` 读取展示值，可指定 `unit`、`expected` 或 `expectedByKey`。用 `action`、`batch`、`link` 读取 `{enabled, target}`，链接默认读取 `href`，事件按钮可指定 `targetAttr: "data-act"`。`permission` 分别核对 `enabled`、`disabled` 或明确禁止的 `hidden`。`validation` 读取原生约束和实际无效态。`asset` 检查已加载图片地址，`color` 可指定 `property: "--accent"` 或 `"background-color"`。同名图片还需另核对文件内容。报告保留显式选取的展示值、对象键与链接，不采集输入值。只使用脱敏账套和不含密钥的链接。
- 操作入口和操作结果要分开。先检查按钮及目标，在隔离账套真实触发，再分别采集错误消息、回执、目标详情、取消后的草稿和返回后的选中记录，配合数据层断言核对实际写入与禁止写入。只读探针本身不会点击、提交、修改权限或滚动。

## 排名、原件和可办性

每项数组只填适用的检查。下例为独立规则，可分别加入相应状态的 `spec`。

```js
const rankings = [{
  key: "popular", rows: "#ranking >>> .ranked button", rowKey: "data-order",
  sort: "#ranking >>> [aria-pressed=true]", sortLabel: "按销量",
  field: "qty", unit: "件", main: ".pvalue b", secondary: ".pvalue small",
  values: {A1: 8, A2: 3}, bar: ".strip i", track: ".strip", total: 11
}]
const surfaces = [{key: "apply", selector: "#work .apply", reference: "#fixture .apply"}]
const controls = [{key: "filter", selector: "#filter", state: "selected"}]
const scroll = [{
  key: "ledger", container: ".ledger", axis: "x", point: "end",
  rows: "tbody tr", rowKey: "data-order", columns: [".order", ".amount"], action: ".open"
}]
```

1. 排名的 `values` 来自固定输入的独立计算。核对选中排序、每行主读数和单位、实际顺序，默认降序，可写 `direction: "asc"`。排序字段固定时可省略切换器。主读数为单个数字和单位，支持千分位。第二口径存在时用 `secondary` 检查字号和字重。展示占比才传入 `bar, track, total`，分母须与业务范围一致。销量排序却把金额放在主位会失败。多单位、缩写、复杂视觉强调和分组要另行复核。
2. `surfaces` 对照同页、同主题、同数据、同容器宽高与同状态的独立原件，测本体及伪元素的轮廓、裁切、阴影、内距、字体和颜色等样式，宽高允许差 1 CSS px。对关键子件分别指定，另核对实图。卡面线、标题、读数基线和操作区沿用 `review.bands`，读数用 `baseline`。`matrices` 实测行分布、宽高和间距，四项排成 3+1 会失败。
3. `controls` 分场景测 `idle, hover, selected, focus, disabled, error, loading`。同一键、同一视口保留常态，逐个触发适用状态。核对实际状态、命中和样式变化。错误或加载可用 `expect` 指定实际状态选择器，外置提示用 `indicator` 指定。加载数据和错误恢复还需核查可见提示与恢复结果。`tasks.coverage` 单列未采状态，未登记的不算已通过。计划列为必测的状态不能缺测。相邻悬停与选中共存、禁用回放和独立截图沿用 `gate.replay`。
4. `first` 检查进入时是否未滚动、第一笔可办记录及其关键列和动作是否完整可见、中心能否命中。不能仅凭新增按钮或表头在屏内通过。长表沿 `y`、必须局部横滚的窄表沿 `x`，分别把实际容器滚到 `start, middle, end`，待布局稳定后逐个状态采集 `scroll`。实测滚动量、关键列及操作命中，同一轴缺任一位置会标未测。竖向检查首笔、中段、末笔，横向检查首笔。可指定 `expected` 限定核对对象。整页横向溢出仍由交付检查拦截。

## 跨版本结论

分别运行旧新计划和交付检查，旧新的选择器允许改变。跨版对比使用共同的业务键、对象键和冻结场景，必要时只把两版共用的 `checks` 放入比较参数。

```js
const env = {engine:"chromium", theme:"light", dataset:"seed-07", role:"buyer", permissions:["read"]}
const before = q.snapshot(oldSamples, env)
const after = q.snapshot(newSamples, env)
const result = q.compare(before, after, {requiredScenes, replacements: [{
  route:"styles", from:{key:"related",id:"ui-table"}, to:{key:"history",id:"ui-trace"},
  checks:[{kind:"field",key:"order.amount"},{kind:"link",key:"order.open"}],
  reason:"改用时间线逐笔追查，逐行核对同一组金额和单据目标"
}]})
```

`node scripts/quality-review.js compare before.json after.json [rules.json]` 读取两份摘要和可选的比较参数。环境不一致拒绝比较，角色、权限或旧证据缺失标未测。场景按路由、状态、宽高配对，缺一侧见 `onlyBefore/onlyAfter`。原件或自有位置消失、换件、改名均列入核对。自有位置使用 `id: "project"`。只有逐位置写明理由、两端同一业务键在各自真实区域内通过、读数与操作一致且新原件专项通过，才计入 `verified`。任何其他旧字段、操作、跳转、权限、交互证据丢失仍失败。不要只看配对退步的 `regressions` 数量，同时查看 `details`、`untested` 和 `ok`。命令行任务检查或比较未通过时返回非零退出码。
