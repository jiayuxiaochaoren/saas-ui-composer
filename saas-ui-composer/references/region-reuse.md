# 按区域选型与核对实际复用

先列出一个角色在当前入口能看什么、能操作什么。分别记录查询范围、主要判断、来源记录、单条详情和操作回执。切换入口时重新检查这些区域。仅改一个控件时沿用简报的 `component`。

## 从数据关系查找原件

### 首轮候选与最终选择

v1.7.2 整页编排使用 `selectionMode: "business"` 和[业务证据](business-evidence.md)。`node scripts/library.js profiles` 显示每个原件的用途、字段组合、可自动匹配范围及限制。`library.match({capability, bindings, ...}, {permission})` 按真实需求跨类型筛选，`score` 为相对适配度，`reasons` 解释加减分，`partial` 仅能覆盖部分结构。按 `design.library.exclusions` 复核未通过的同任务候选。旧 `recommend` 及 `selectionMode: "legacy"` 用于复核旧方案。指定单件原件沿用精确入口。

首轮改名用 `from`，原位置改选需是同位置的可用候选，文字说明不能绕过条件。成品额外出现的原件优先把漏掉的业务事实加回简报再运行。只在交互后出现的位置也可单列，例如 `{key:"detailState", id:"ui-status", state:"detail", need:{capability:"status",bindings:{stage:"质检状态"}}, decision:"详情展开后显示所选工单质检状态"}`。新增位置不计入首轮命中。项目自有区域仍需实测选择器和适配记录。

1. 先用业务任务、数据和权限运行 `compose(brief)`。保存 `design.library.automatic`。每个位置独立列出 `candidates`，按匹配顺序查看原件 ID、`layout` 和适配条件 `fit`。同一位置有多种表达时比较 2–4 个可用原件。仅有一个合适原件时直接验证，缺少字段或权限时保留原因。原件的操作、统计范围与输入要求仍需按数据实测。
2. 用 `regions` 登记完整的最终位置。给定业务简报，显式位置和预选均不改变首轮。原能力下可用 `choice` 选择其他候选 ID，受位置字段、权限、布局约束。候选外的选择返回 `adapt`，不会导入。若实际任务不同，按真实能力登记另一个位置。禁止拿最终组件清单反推首轮。
3. 按位置核对 `design.library.selection.rows`。改名时用最终区域的 `from` 指向首轮键。同一 ID 在其他位置出现，不能抵消本处的遗漏。改选和移除在 `decisions[首轮键]` 说明具体差异，改选也可在显式区域填写 `reason`。同一原件的未选备选无须逐项填理由。核对 `selection.issues`，保留 `automatic`、最终 `regions` 和 `decisions` 交给[逐页验收](delivery-audit.md)。

例如保留其他位置，单独决定渠道贡献区域的读法。沿用原名可省略 `from`。

```js
const {automatic} = compose(brief).design.library
const regions = automatic.map(({key, capability, bindings}) => ({
  key, capability, fields: Object.keys(bindings)
}))
const channel = regions.find(r => r.key === "breakdown")
if (channel) Object.assign(channel, {
  from: "breakdown", key: "channels", choice: "ui-ranking",
  reason: "运营需逐项比较接近的渠道金额并回查来源。"
})
const {library} = compose({...brief, regions}).design
console.log(library.selection, library.items)
```

手工编写交付计划时调用 `library.reviewSelection(automatic, regions, decisions)`。例如 `decisions = {breakdown:{key:"channels", reason:"运营需逐项比较接近的渠道金额并回查来源。"}, summary:"趋势已显示同一总额，收起重复摘要。"}`。单独的 `audit` 核实最终挂载并附带选型结果，交付时分别检查挂载和选型是否通过。

### 嵌套选型

将每个位置的能力和实际数据字段传入 `compose` 的 `regions`。遇到业务专用布局可将父级设为 `unmapped`，每个 `children` 独立匹配，父级缺项不会阻止后续选型。返回的 `design.library.regions` 是按位置展开的清单，子项保留 `parent`。位置键在本页唯一。多个位置可引用同一原件。

```js
regions: [{
  key:"supplier", capability:"unmapped", fields:[], reason:"按供方分组核对到货",
  children:[
    {key:"query",capability:"search",fields:[]},
    {key:"state",capability:"select",fields:[]},
    {key:"rowStatus",capability:"status",fields:["stage"]}
  ]
}]
```

按[交付检查](delivery-audit.md)把布局与每个控件分别落为可验证的位置。未匹配时先查字段和适配能力，不能把整个树标记为保留。组件库复用范围限于真实可挂载能力。保留项目已有的专用动作、权限和数据来源。

在技能目录执行以下命令。最后两个命令的文件路径换成本页简报与实测记录。

```sh
node scripts/library.js capabilities
node scripts/library.js capabilities hourly
node scripts/library.js inspect card-integrated
node scripts/library.js plan --brief brief.json
node scripts/library.js audit --brief brief.json --actual actual.json
```

- 索引中 `capability` 标识一种能力。`relation` 说明数据关系及口径限制，`layout` 表示承载位置，`fields` 是原件使用的数据字段，`interaction` 说明操作和反馈。`requires` 列出简报中的字段组合，满足其中一组即可。空数组表示未预设简报字段限制，仍需按 `relation` 和 `guide` 核对实际输入。
- `usage: reference` 只供体验。按 `inspect` 的 `guide` 查阅[查询、表格与详情](../components/control-props.md)、[趋势与排行](../components/plot-props.md)和[其他原件](../components/README.md)。检查时间粒度、负值、分母、稳定键和权限后再导入。
- `design.library.regions` 保留每个位置的 `key`、`bindings`、`reason` 和选择结果。`planned` 是候选，`adapt` 提示核对权限、映射或布局，`missing` 说明暂无可直接采用的原件。`items` 按 ID 合并导入，同一原件可以出现在多个区域，各处绑定以 `regions` 为准。`design.reuse.items` 供对照原案例的操作和退路。

## 跨业务复用

| 区域需要 | 可选原件 | 移植前核对 |
| --- | --- | --- |
| 按预设期间查看订单、运单或赔付 | `ui-segment` | 只有允许自行选定起止日时才选 `ck-period`。切换后重查同范围明细。 |
| 按日比较销售额、签收率 | `ui-trend` | 逐日传非负观测，缺测传空值，缺同口径上期则关闭对照。仅三组逐日金额且周期为 14 或 60 天时考虑 `chart-quality`。 |
| 看渠道贡献或业务组排名 | `ui-donut`、`ui-ranking` | 占比需要互斥分组与非负可加总值。签收率按各组分子分母重算，排行传 `showShare: false`，单指标传 `showSort: false`。按项目替换格式、标签和跳转。 |
| 逐时定位单据、到访或出入库数量 | `card-integrated` | 同一时区的连续小时桶，最多 24 个。仅有数量时不能用依赖平均等待分钟数的 `dc-wait`。逐时汇总与逐条点选分别验收。 |
| 核对同币种金额 | `card-texture`、`live-income`、`dc-money` | 分别用于可遮盖的总额、单对象至多 31 天的日金额和可按组查询的明细入口。禁止跨币种直接合计。 |
| 查询后打开单条对象再返回 | `ui-search`、`ui-select`、`ui-filters`、`ui-table`、`ui-status`、`ui-detail` | 同一筛选条可包含搜索和单选，分别登记位置。按行键打开详情，限制写动作并恢复查询焦点。长清单有可信总数再接 `list-pagination`，短摘要不加分页。 |
| 核对进度和回执 | `ui-progress`、`ui-feedback` | 进度需要同范围分子分母或明确的完成状态和去重规则。操作反馈必须来自实际结果。 |

布局已确定且自动推导无法表达时，可在[简报](brief.md)中提供完整的 `regions`，单独指定最终清单。每项用唯一 `key` 和索引中的 `capability`，`fields` 填简报角色键，可选 `layout`、`reason`。例如按小时查入库单再查原始记录。

```json
{
  "role": "仓库主管",
  "entity": "入库记录",
  "intent": "lookup",
  "goal": "选择到货小时，查看该时段的入库单",
  "fields": {"record": "入库单号", "time": "入库时间"},
  "regions": [
    {"key": "arrival", "capability": "hourly", "layout": "chart", "fields": ["time", "record"]},
    {"key": "receipts", "capability": "table", "fields": ["record", "time"]}
  ]
}
```

## 从真实渲染验收

1. 在实际挂载容器标记 `data-region="arrival"`，让原件自行输出 `data-orbit-item`。原生渲染函数也可以传 `region`。嵌套组件如需单独核对，应有独立的区域键。避免给项目自绘组件贴上原件 ID。
2. 浏览器测试可从 `scripts/library.js` 导入 `observe` 和 `audit`，或在离线编排器使用 `OrbitLibrary`。对同一入口分别在初始、筛选、打开详情和显示回执时调用 `await page.evaluate(observe)`。合并本页各次数组并传给 `audit(plan.design.library, observations)`。另一个入口、版本或测试宽度单独记录。采集包含开放的 Shadow DOM，剔除隐藏、无尺寸及空反馈节点。未标明位置时回退至最近的 `data-widget` 或原件 ID。重复行、同区域同 ID 的多次观察只计一次。
3. 命令行接受实测数组或 `{"observations":[...]}`。上例两处都挂载后，`actual.json` 的记录形式如下。不要从计划、导入路径或 `orbit-ui.json` 反推实测值。

```json
[
  {"region":"arrival", "id":"card-integrated"},
  {"region":"receipts", "id":"ui-table"}
]
```

4. 查看 `counts`、`issues` 和逐区结果。区域与原件 ID 同时匹配才是 `reused`。漏测或未挂载记为 `omitted`。错件、权限或字段不符记为 `adapt`。没有可用原件记为 `missing`。额外区域和同位置冲突列入 `unexpected`。仍有问题时命令输出报告并返回非零状态。
5. 保留项目实现时追加有依据的记录，如 `{"region":"matrix","status":"project","reason":"逐格打开单笔订单，现有等待点阵仅能选时段。" }`。这类位置单列，不能计入原件复用。已有原件仍需要适配时用 `status: "adapt"` 并填写原因。无使用数量配额。

区域匹配只证明观测到对应原件。再按[复用步骤](component-reuse.md)验证样式、字段、真实操作与返回，检查键盘、窄屏、空结果、权限变化和失败恢复。无脚本时按同样字段逐区登记，说明哪些位置尚未实测。
