# 从现有业务提取组件需求

先从路由、接口、表单和操作权限取证。声明用户要核对的对象和动作，用 `evidence` 补充已有业务信息。输入不含目标组件 ID。用 `design.library.automatic` 检查每个位置的字段、候选和排序理由。模块路径以下均相对技能目录。

```js
const {compose} = require("./scripts/compose.js")
const brief = {
  role:"经营主管", entity:"销售分析", intent:"analyze",
  goal:"按渠道查金额，按款号核对件数", access:"read",
  scene:{action:"analyze", metricsMode:"auto"},
  evidence:{
    schema:{
      id:"订单号", date:"业务日", sku:"款号",
      channel:{label:"销售渠道", exclusive:true},
      amount:{label:"成交额", type:"money", currency:"CNY", additive:true, nonNegative:true},
      qty:{label:"件数", type:"quantity", unit:"件"}
    },
    summary:true
  }
}
const {design} = compose(brief)
console.log(design.library.automatic.map(r=>[r.key,r.bindings,r.id]))
```

构成绑定销售渠道和成交额，排行绑定款号和件数。指定款号却没有款号字段时撤回错误的排行建议。摘要不推断全量分页。

## 只提供能核实的证据

| 信息 | 可选写法及边界 |
| --- | --- |
| 字段 | `schema` 接受上例映射或 `[{key,label,type,role}]`。常用键与标签可以推断角色，歧义时用 `fields` 直接指定，或在列上标明 `role`。`options` 列出确有的选项，`stages` 描述互斥阶段，不根据阶段序号推算完成率。 |
| 数据 | `rows` 只传脱敏、已授权样本。发现器不输出样本行，但简报本身可能存档。传了 `schema` 就只从已声明列取样。少量样本可以否定非负或同币种假设。仅在提供完整数据时设 `complete:true`。声明 `grain:"day"`、`unit`、`currency`、`additive`、`exclusive` 和 `nonNegative` 前应核实业务口径。 |
| 范围 | `visible:false`、`authorized:false`、`sensitive:true` 或 `masked:true` 的字段不参与发现。`scope:"self"` 隐去负责人及同名别名。数据权限仍由业务方执行。 |
| 列表 | `search:["id","sku"]`、`filters:["stage"]` 或列上的 `searchable`、`filterable`。已有按页查询且知道总量时传 `pagination:true` 或 `pagination:{mode:"page",total:96,pageSize:20}`。摘要传 `summary:true`，游标加载传 `pagination:"cursor"`。`false` 关闭对应入口。 |
| 办理 | `form:[{key:"count",label:"入库件数",type:"number",min:1,step:1}]` 或列上的 `editable:true`。可按实际类型声明 `money`、`enum`、`multi-select`、`date-range` 等。`actions:[{key:"approve",label:"批准",confirm:true,async:true}]` 分开提取确认、等待和回执。录入和提交须有写入或复核权限。 |
| 状态 | `loading:"initial"` 用于首次等待，`"refresh"` 保留原内容。`queue:true` 从对象键和状态提取待办组，已有分组计数时可传 `queue:{group:"事项类别",count:"待办笔数"}`。 |
| 条件 | 如 `schema:{id:"款色编号",stock:"各尺码库存"}` 配 `alert:{field:"stock",mode:"any",op:"<",value:20}`。条件可以作用于单值、任一值或全部值。汇总按对象键去重，执行筛选和计算的仍是业务代码。 |
| 账务 | `scene.action` 设为 `reconcile`，提供单据、金额和收付状态。`status:{label:"收付状态",options:["待收款","待付款","已收款","已付款"]}` 能保留零笔分类。往来单位不得替代收付状态。 |

统计用 `scene.metricsMode` 表明自动、追加、替换或关闭，依次为 `auto`、`append`、`replace`、`off`。旧空数组 `metrics:[]` 仍表示关闭。用 `require("./scripts/discovery.js").discover(brief, design.scene)` 可单独核对增强字段、位置请求、撤回键和警告，此步先于统计模式过滤。接入前复核原件参数，实际验证空态、返回、权限和统计结果。


## 多任务和复合字段 · v1.7.2

同一页可以先横向核对，再分阶段推进，办理时另有数量组和多个操作。先确认各项任务确实有入口和对应的业务操作。保留一个主任务决定版式，次要任务放到独立的位置，允许在切换视图或打开详情后出现。组件接口见[可组合业务原件](../components/portable-business.md)。

```js
const allocation = {
  role:"库管", entity:"调拨", intent:"lookup", access:"review",
  goal:"核对出库单，按阶段查看，分仓填写件数后提交",
  selectionMode:"business", scene:{action:"compare"},
  evidence:{
    schema:{id:"单据号", status:{label:"工序",options:["待审核","已过账"]}},
    tasks:["advance"],
    form:[
      {key:"due",type:"date",label:"交期",required:true},
      {key:"price",type:"money",label:"计价",live:true},
      ...["东仓","西仓"].map(key=>({key,type:"number",min:0,step:1,unit:"件"}))
    ],
    matrices:[{key:"allocation",label:"分仓",fields:["东仓","西仓"],editable:true,minTotal:1}],
    actions:[{key:"open",label:"查看原单",readOnly:true},{key:"submit",label:"提交调拨",confirm:true}]
  }
}
const result = compose(allocation).design.library
console.log(result.automatic.map(x=>[x.key,x.id]), result.funnel)
```

- `tasks` 使用 `identify`、`compare`、`advance`、`inspect`、`trace`、`pick`、`group`、`reconcile`、`analyze`、`overview` 等业务动作。按日分组金额趋势另传 `"group-trend"` 和真实 `days`，不能用整体双期走势代替。缺少字段时保留警告，任务声明不会赋予操作权限。
- `schema` 支持全部登记角色。跨行业命名以显式 `role` 映射，用 `require("./scripts/library.js").fieldRoles` 查看支持的键。常见的 amount 和 status 列仍自动识别为 metric 和 stage。其他专用角色仅在有真实来源时显式传入。
- `form` 默认需要原生提交和校验。普通文本、单日日期、数量、金额单独选型。金额有实时联动时声明 `live:true`，必须展示拆税时声明 `taxSplit:true`。非原生控件可设 `evidence.nativeForm:false`。未支持的字段类型保留项目实现。下拉与分段等候选的 `partial` 提示要适配的行为。
- `matrices` 以维度键为序，`editable:true` 引用可编辑的数值表单字段，纯展示引用可见的数值列。组内单位一致、至少两维，合计限制可用 `minTotal` 和 `maxTotal`。将同一组换成尺码、仓库或班次都可复用。组已被识别时只生成一个 `matrix-<key>`，不重复计算每格。
- `actions` 只登记业务真实可用的操作。需要授权写入时提供可写的页面权限，导航显式用 `readOnly:true`。动作组与确认、等待和回执分别判断，按钮名中的“确认”不会自动创建二次确认。

### 按关系选型和统计

有独立子区域时可传 `evidence.relations:[{key:"spec",shape:"dimensions",operation:"inspect",fields:["record","variant","quantity"]}]`。这里的 `fields` 只引用该区域能访问的字段角色，与上文数量组里引用的表单键不同。每个关系产生 `relation-<key>` 位置，不要用它重复登记已有同一位置。候选按数据关系和操作组合独立召回，继续核对真实字段、权限、单位和粒度。

支持的关系与动作组合为 `records/compare`、`records/inspect`、`documents/edit`、`stages/advance`、`events/trace`、`links/trace`、`exceptions/inspect`、`groups/compare`、`time/compare`、`capacity/inspect`、`dimensions/inspect`、`steps/trace`、`intervals/trace`、`resources/locate`。跟进记录与单据历史都可以用 events/trace，只有足够的客户与跟进字段才能选客户时间线。

用 `library.funnel(pages.flatMap(p=>p.automatic))` 汇总同版本业务计划。按组件种类分列有资格、进入检查、通过条件、至少一次首选和未触发。按位置另列无候选、单选、多选、入口即单选和只有局部候选。初选和改版后重算各保留一份。完整接入、结构复用、真实交互与保真通过须由成品另证。

## 首轮方案与窄栏切换

逐个位置先确定必须保留的行为，再看 `automatic`。同一交易的反馈、状态和分页可能只有一种合格原件，不能为了多样性把日期区间当单日，或把只读图表当作可提交表单。

- `checked` 是进入校验的自动原件 ID。每个 `candidates[]` 的 `sources` 说明从哪些任务、关系、流程、操作、交互、容器或组合入口找到，`evidence` 记录支持该项的可见角色。同一 ID 多路命中只计算一次。`singleReason` 说明为何仅剩一个选择，`rejected` 逐一记录未通过的候选、来源与原因，按位置也可查 `design.library.exclusions[key]`。
- `plans[]` 的 `component` 是主原件，`parts` 是需要共同接入的原件。按 `fit:"full"` 选能覆盖目标操作的方案，`partial` 表示仍有行为要补。数据不够时查 `unavailable`。单个表格只能局部复用时，带图片或维度组的完整组合仍可合格。组合通过选型不能证明已经实际接入或保留样式。
- `responsive.desktop/narrow/mobile` 分别给出宽栏、窄栏和手机首选方案 ID，无完整方案时为 `null`。把 `variants[mode]` 覆盖到当前方案 `props`，再绑定已授权的数据、回调与区域键。三种宽度复核同一方案时只计一次。判断窄栏看容器可用宽度，示例按不超过 520 px 切换。
- `combineWith` 指出成对的位置。两个已授权且同范围、同对象的列表和详情可在宽栏使用 `master-detail`。分别接入 `ui-table` 与 `ui-detail`，后一项用 `embedded:true`。行切换和筛空时重置选择，窄栏回到同键详情弹窗。搜索与单选可合并到一条 `ui-filters`，两个位置只渲染一份组合。按实际区域映射登记合并原因。
- 通过 `library.funnel(rows).slots` 比较原件，通过 `.plans` 比较有几种完整方案。没有完整方案的位置计入 `none`，若仍有局部方案还计入 `partialOnly`。旧快照没有方案时只回看已有数据，禁止把后加方案倒填到旧版。

### 图册、队列、拣配与事件

集合视图使用同一 `ui-table` 和可见字段。传入不同的行结构即可迁移到设备、物资、工单等对象。图册需要 `preview` 和可信的 `pictureHTML`，队列需要可核验的 `stage` 或 `alert`，时间线需要 `time` 和唯一事件键。拣配的 `quantity` 与 `available` 对应每个维度的非负需求量和可用量，单位必须相同。少了库存依据只能核对逐单需求。行级操作用 `actions[].target:"row"` 显式声明，每行再按实际权限过滤。页面新建、导出不会自动变成行内操作。关系入口另支持 `images/identify`、`dimensions/pick`、`groups/inspect`。

以下示例用已导出的 `embedBusiness` 保留原件样式，将同一方案切换为窄栏。单测或独立结构验证可用 `renderWorkflow(plan.props.view, props)` 获取 HTML。另选后缀为 `-columns` 的表格方案时，按 `plan.columns` 组装[真实列参数](../components/portable-business.md)，其中 time 是时间列的字段角色。不要把角色字符串直接当列配置。

```js
const assignment = compose({
  role:"库管", entity:"物资出库", goal:"按规格核对出库需求和可用量",
  intent:"lookup", access:"read", selectionMode:"business", scene:{action:"compare"},
  evidence:{tasks:["pick"],schema:{
    id:"出库单号", variant:"规格",
    quantity:{label:"需求量",unit:"件"}, available:{role:"available",label:"可用量",unit:"件"}
  }}
}).design.library.automatic.find(r=>r.key==="picking")
const mode = "narrow"
const plan = assignment.plans.find(p=>p.id===assignment.responsive[mode])
if (plan?.renderer==="renderWorkflow") {
  const props = {...plan.props,...assignment.variants[mode],region:assignment.key,
    rows:orders.map(o=>({id:o.id,title:o.name,dimensions:o.parts.map(d=>({
      name:d.id,label:d.name,requiredQty:d.requested,availableQty:d.available
    }))}))}
  embedBusiness(plan.component,host,props)
}
```

## 业务流程与接入条件

为同一位置核对 `candidate.contract`。其中 `required` 和 `optional` 列出必需角色和当前可见的其余角色，`fields` 只保留已知的字段类型、单位、币种、精度、时间粒度等口径。`permission`、`events`、`receipt` 写明操作、事件及回执要求，`host` 提醒项目补足哪些行为。字段缺失、无法提交、事件不兼容时查淘汰记录。只支持其中一部分的原件标为 `partial`。多个方案共用同一主件时，按组件种类计一次。

| 业务需求 | 供选型使用的证据 |
| --- | --- |
| 列表和详情 | 同范围、同对象键且至少有一个可核对的字段。可分别挂载，也可用 `ui-master-detail` 连续核对。单独声明 `records/inspect` 时列出可见角色。主从原件只负责核对，行内写入需另接。 |
| 连续办理 | `inspect` 需要对象键和状态或异常条件。只读 `ui-work-queue` 可查看详情。行级写入由 `target:"row"`、写权限和回执共同决定。`batch:true` 的动作还须对每条记录筛查资格。 |
| 单据录入 | `documents/edit` 关系绑定 `record` 和显式 `role:"items"` 的明细集合。`columns` 引用已授权且 `editable:true` 的实际列键，`actions` 引用 `target:"form"` 的提交键。提交必须有结果通道。按真实表头再传入 `fields` 和 `header`。 |
| 规格核对 | `pick` 要求需求和可用量具有相同的明确单位与维度，粒度可声明 `grain:"dimension"`。仅有逐单总量或未知单位时保留局部核对。要提交分配时，行级动作需显式声明 `operation:"allocate"`、授权与回执。 |
| 追溯 | `events/trace` 在原对象键外提供 `role:"event"` 的独立事件键和 `time`，同刻多条事件仍可区分。若只需跳转到关联记录，使用 `links/trace` 和 `role:"related"`，核对目标记录也在当前范围。 |
| 时限与接手 | `ops-deadlines` 需要 `record`、`claimed`、`deadline`、`now`。业务时钟和时限必须是同一业务日内的分钟数，设置 `clock:{sameDay:true,grain:"minute"}`。日期、跨日交期、秒、毫秒时间戳及 0 至 1439 以外的值均不适用。接手还要有 `alert`、`title`、`path`、`next` 和两个获准行级动作，分别声明 `operation:"claim"` 与 `operation:"release"` 并提供回执。普通库存预警不需要这些写操作。 |
| 操作回执 | 显式动作键、名称和 `feedback:true` 或 `async:true` 可选瞬时播报或常驻详情回执。后者将真实结果传给 `receipt`。没有对应动作时保留通用反馈。每条回执需求仍单独记账，同一宿主按共用目标核对。 |

可在 `evidence.slots` 中用位置键声明宿主约束，如 `{queue:{container:"queue",events:["select","onSubmit"]},"feedback-approve":{transient:true}}`。指定 `container` 只允许对应布局，指定 `events` 只允许列出的事件。`persistent:true` 要求保留动作标题及结果，`receipt:false` 明确关闭结果通道。位置约束不授予权限。关系位置只有在其 `actions` 中列明动作键时才会使用相应操作。示例选取有提交事件和回执的明细编辑器。

```js
const evidence = {
  schema:{
    id:"申请编号", lines:{role:"items",label:"借用明细"},
    qty:{type:"quantity",label:"借用数量",unit:"台",min:1,step:1,editable:true}
  },
  actions:[{key:"save",label:"登记借用",target:"form",receipt:true}],
  relations:[{key:"loan",shape:"documents",operation:"edit",
    fields:["record","items"],columns:["qty"],actions:["save"]}]
}
const result = compose({role:"设备管理员",entity:"借用登记",goal:"逐项登记借用数量",
  intent:"lookup",access:"write",scene:{action:"compare"},selectionMode:"business",evidence})
const loan = result.design.library.automatic.find(s=>s.key==="relation-loan")
const editor = loan.plans.find(p=>p.id===loan.responsive.desktop)
```

对 `renderer:"mountWorkflow"` 的方案使用导出包的 `mountWorkflow(editor.component, host, {...editor.props, rows, onSubmit})`。先核对宿主授权与行键，再传实际数据和回调。试接通过、选型可用、已在成品中使用分别记录。

### 验证试接

调用 `await library.trial(slot, candidateId, probe)`，其中 `slot` 为保存的首轮位置。`probe` 应真正操作原件并返回脱敏观测。用 `key` 和 `candidate` 记录观察到的位置键和原件 ID，`source` 指向可复跑的文件和定位点，`mounted` 记录是否接入。`fields` 以角色为键，每项提供实际 `binding` 与上面列出的字段口径。另记 `permission`、实测 `events` 和是否收到 `receipt`。局部候选还要验证补足的行为，记录 `host`。不得把预期值抄成观测值。

返回的 `status` 为 `passed`、`failed` 或 `untested`。分别在 `issues` 和 `missing` 查不符合项与缺测项。试接不改写首轮输出，局部支持通过试接后仍保留 `partial` 标记。改用项目实现时继续按[交付检查](delivery-audit.md)逐项保存 `measureTrial` 证据。
