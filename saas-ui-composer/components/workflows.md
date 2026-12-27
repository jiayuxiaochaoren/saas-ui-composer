# 五种可独立接入的业务流程

先按一名操作者的一次工作选择入口。只需展示一张表格、一组数量或一个详情时，直接使用[基础业务控件](portable-business.md)。每个流程在自己的 Shadow DOM 中协调原生控件、焦点、选择和回执，适合挂到现有路由的专用空容器中。已有整单表单先用下方适配方式保留字段名与单次提交。只有独立字段或部分接入时，可用 `embedBusiness` 按区域挂载。

| 要完成的工作 | 入口 | 最小业务数据 |
| --- | --- | --- |
| 表头联动规格或多行明细，整单校验并提交 | `ui-document` | `fields`、`header`，配 `matrix.dimensions` 或 `columns` 和 `rows` |
| 排序、筛选、翻页时对照当前详情 | `ui-master-detail` | `columns`、`rows`，可传 `detail(row)`。外部分页仅传一页时用 `showCount:false`，在外部显示筛选后总数。外部已有检索时同时设 `search:false` |
| 看完一条接着处理，或批量确认 | `ui-work-queue` | `rows`，办理时另传逐行授权动作 |
| 对照规格需求和可用量，授权后可填写实际分配 | `ui-allocation` | `rows[].dimensions`，每项有需求和可用量 |
| 查关联记录、逐事件核对、返回来源 | `ui-trace` | `rows` 与 `related` 或 `events` |

## 导出和试用

按[原件库](README.md)的方法在宿主项目导出所需 ID。下面一次试用全部五种。单独导出任意一种时，命令会带上运行需要的子控件和样式。

```sh
node "$LIB" add ui-document ui-master-detail ui-work-queue ui-allocation ui-trace --out ./kit
```

把下列示例保存为与 `kit` 同级的 HTML，在本地开发服务器打开。每个示例都可独立操作，刷新恢复原状。演示回执只用于试用，正式接入传入业务参数和真实服务。

```html
<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<main style="display:grid;gap:24px;max-width:1100px;margin:auto"></main>
<script type="module">
  import {mountWorkflow, workflowIds, workflowExample} from "./kit/index.mjs"
  const main = document.querySelector("main")
  for (const id of workflowIds) {
    const host = main.appendChild(document.createElement("div"))
    mountWorkflow(id, host, {...workflowExample(id), region:id})
  }
</script>
```

单项导出时只遍历已导出的 ID。也可直接 `mount("ui-document", host, props)`。嵌入原有表面传 `placement:"inline"`。支持 `theme`、`mode`、`tokens`、`density`、`label`、`empty`。主从核对和办理在容器宽度不超过 720px 时上下排列，宽表仅在表格内部滚动。表头和明细在 420px 以下单列显示。

## 共用约定

- 宿主只提供允许查看的记录和字段。行 `id` 用稳定的字符串或有限数，允许 0。数字 1 和字符串 "1" 视为同一个键。行的 `visible:false` 或 `authorized:false` 会隐藏整行。用 `readOnly:true` 保留浏览。组件级 `disabled:true` 锁定交互。
- 单据、队列和分配需要同时具备 `authorized:true`、`onSubmit` 且允许写入。队列另核对每行每个动作。服务端仍应检查用户、对象归属、库存、并发版本和幂等性。
- `onSubmit(payload, {signal})` 可异步。收到 `{ok:true, message:"…"}` 才确认成功，返回 `false` 取消。抛出异常、返回 `{ok:false,message}` 或缺少成功标记时保留草稿和选择，消息显示在当前区域。请求进行中阻止重复提交。结果未知时先向服务端查证。可用 `onError(error)` 记录异常。
- 实例提供 `element`、`root`、`getState()`、`update(patch)` 和 `destroy()`。`update` 合并参数后重新建立数据与选择，更新和销毁会中止旧请求并忽略迟到结果。中止客户端请求不能撤销已落库的变更。更新前先取 `getState()`，按业务需要保存草稿、当前键和筛选条件。离开页面销毁实例。
- `onEvent(type, detail)` 可监听 `select`、`change`、`success`。提交只接 `onSubmit` 一处，避免再次处理嵌入控件的冒泡事件。指定位置如 `region:"receipt"` 与 `regions:{table:"orders",detail:"selected",actions:"review"}`，未指定子位置默认用父位置加子键。重复明细按列共用位置，例如 `line.qty`。

## 整单录入

单一对象搭配多维数量时直接使用 `matrix`。无需伪造行键或提供增删入口。表头与多明细共用一个原生表单，默认开启增强型下拉、日期和金额控件。可逐字段指定 `enhanced:false`。宽字段用 `fullWidth:true`。多选传 `multiple:true`，读取数组。日期区间用 `type:"date-range"`，另传独立的 `endName`。取值、校验与回执中按两个字段处理。

```js
mountWorkflow("ui-document",host,{
  label:"新建生产单", authorized:canCreate,
  fields:[
    {name:"sku",label:"款色",choices:styles,searchable:true,required:true},
    {name:"factory",label:"加工厂",choices:factories,required:true},
    {name:"due",label:"交付日期",type:"date",min:today,required:true},
    {name:"price",label:"加工费",type:"money",min:0,required:true}
  ],
  header:{sku:initialSku,factory:initialFactory,due:dueDate,price:unitPrice},
  matrix:{label:"分码数量",minTotal:1,dimensions:sizes.map(name=>({name,value:0}))},
  summary:({header,dimensions})=>{
    const n=dimensions.reduce((sum,d)=>sum+(d.value||0),0)
    return "合计 "+n+" 件　¥"+n*(header.price||0)
  },
  onCancel:closeDraft,
  onSubmit:({header,dimensions},{signal})=>saveProductionOrder(header,dimensions,signal)
})
```

单款的草稿与提交包含 `{header,rows:[],dimensions:[{name,value}]}`。明细行和分码合计各有独立校验。除非业务真的同时具有两个数量范围，否则二选一。若设置 `onCancel(draft)`，在同一操作区显示取消入口。服务端仍需按稳定键重新核价、验权和扣减。

```js
const editor = mountWorkflow("ui-document", host, {
  label:"物品申请", region:"request", authorized:canCreate,
  fields:[
    {name:"site",label:"库区",choices:["东区","西区"],required:true},
    {name:"due",label:"领用日",type:"date",required:true}
  ],
  header:{site:"东区"},
  columns:[
    {name:"item",label:"物品",required:true,choices:({header})=>itemsBySite[header.site]??[]},
    {name:"qty",label:"数量",type:"quantity",required:true,min:1,step:1}
  ],
  rows:lines.map(x=>({id:x.lineId,item:x.sku,qty:x.requested})),
  createRow:()=>({qty:1}),
  summary:({rows})=>"合计 "+rows.reduce((n,r)=>n+(r.qty||0),0),
  validate:({rows})=>new Set(rows.map(r=>r.item)).size===rows.length?"":"请先合并重复物品",
  onSubmit:({header,rows},{signal})=>saveRequest({header,rows},signal)
})
```

`fields` 和 `columns` 各自用唯一的 `name`。明细保留 `id`。新行默认分配临时键，可在 `createRow(draft)` 提供业务键。原生字段约束沿用 [ui-field](portable-business.md)。`choices` 传字符串、`{value,label}` 数组或按 `{header,row,rows}` 同步计算选项，依赖项改变后清空失效选择。选中值为字符串，数字输入为数值，空数字为 null。金额字段启用 `submitUnit:"cents"` 时编辑单位为元，可编辑金额在提交副本转为整数分。默认至少一行，传 `minRows` 调整。`validate(draft)` 返回错误文案阻止提交。提交只含已声明字段和行键。成功后重置 `dirty`，未修改前禁止再次提交。

## 主从核单与连续办理

行可以传 `item:{name,description,pictureHTML:()=>trustedImage}`，图片随首列、队列及详情联动。只有可信渲染函数能返回图片标记，用户字符串交给文本参数。可在 `detail(row)` 返回 `item` 覆盖行上的对象。使用 `title` 放单号、`queueTitle` 放对象名称、`subtitle` 放数量和期限，避免重复标题。办理动作与查看入口共用一个页脚。

传入已授权范围的完整集合，先筛待办再翻页。例子如下。

```js
mountWorkflow("ui-work-queue",host,{
  rows:allRecords, isPending:row=>row.pending===true, pageSize:10,
  authorized:canReview, onSubmit:saveReview, onNavigate:openRelated
})
```

省略 `isPending` 时仅排除显式 `pending:false`，省略 `pageSize` 时使用滚动列表。队列内部维护待办总数、分页和收到回执后的当前项，外层历史分页应收起。服务端分页先在查询中限定待办。主从表格可传 `search:false` 或 `pageSize:0` 复用外层筛选或分页，`update` 保留有效的选中键、排序和查询，可显式传 `selectedId`、`sort`、`query` 覆盖。窄屏进入详情后可返回当前行。

```js
const rows = records.map(r=>({
  id:r.key, title:r.code, qty:r.count, status:{stage:r.stage,label:r.state},
  fields:[["申请人",r.owner],["到期日",r.due]],
  related:r.links.map(link=>({label:link.name,value:link.key})),
  actions:r.grants.map(g=>({action:g.key,label:g.label,authorized:g.allowed,batch:g.batchAllowed}))
}))
const review = mountWorkflow("ui-master-detail", listHost, {
  rows, pageSize:12, selectedId:initialKey, onNavigate:openRelated,
  columns:[{key:"title",label:"单号"},{key:"qty",label:"数量",sortable:true},
    {key:"status",label:"进度",kind:"status"}]
})
const queue = mountWorkflow("ui-work-queue", queueHost, {
  rows, authorized:canReview, onNavigate:openRelated,
  onSubmit:({action,ids},{signal})=>processRecords(action,ids,signal)
})
```

- 核单表的第一列打开详情，其他列支持普通值、`text(row)`、`kind:"amount"` 或 `kind:"status"`。在传入的完整集合内筛选和排序后分页，默认每页 10 条。服务端分页或只有部分数据时先核对真实查询范围。两者都可传 `detail(row)`。外部分页仅传一页时用 `showCount:false`，在外部显示筛选后总数。外部已有检索时同时设 `search:false` 返回 `title`、`fields`、`status`、`matrix`、`note` 与 `related`。宿主提供 `onNavigate(targetId, row)` 才显示外部关联入口。
- 队列使用 `row.actions`，未给时才用统一 `actions`。每个动作要有唯一的 `action`、`label` 和明确的 `authorized:true`。返回空数组表示该行不可办理。单条可用 `confirm:true` 增加确认。批量仅开放所有选中记录共同允许且 `batch:true` 的同名操作，提交前列出对象。
- 完整成功回执会移除本次全部提交项。部分成功必须返回 `{ok:true, completedIds:[...], message:"…"}`，说明未完成原因。仅移除这些键，其余保留勾选。重复、空或越界的完成键均拒绝。状态提供 `ids`、`checkedIds`、`selectedId` 和 `busy`。

## 分配与追溯

- 只核对时传 `checkOnly:true` 或 `readOnly:true`，无写入授权同样只展示需求、可用量与差异。可传 `item`、`subtitle`、`related` 与 `onNavigate` 查看原单。无实际分配行为时不显示填入或提交。
- 外部来源在 `related[]` 或 `events[].target` 传 `{value:sourceId,label:"查看来源",external:true,authorized:true}`，并提供 `onExternal(targetId,sourceRow,{event})`。这类跳转不改内部浏览历史。宿主需核实目标权限并负责跨页返回。事件可以指向相同来源，每条事件仍必须具有独立键和真实时间。缺少明确授权、可见目标或回调时不显示入口。

```js
mountWorkflow("ui-allocation", allocationHost, {
  authorized:canAllocate, allowPartial:true,
  rows:[{id:"L-3",title:"防护手套",unit:"双",dimensions:[
    {name:"M",label:"中号",requiredQty:8,availableQty:6,value:0},
    {name:"L",label:"大号",requiredQty:4,availableQty:9,value:0}
  ]}],
  onSubmit:({rows},{signal})=>saveAllocation(rows,signal)
})
mountWorkflow("ui-trace", traceHost, {
  selectedId:"R-17",
  rows:[
    {id:"R-17",title:"领用单 R-17",related:[{label:"查看出库单 O-5",value:"O-5"}]},
    {id:"O-5",title:"出库单 O-5",fields:[["实发","10 双"]],
      events:[{id:"E-41",time:"10:18",title:"发货登记",description:"东区"}]}
  ]
})
```

- 分配要求同一行各项的单位与库存时点一致。每项 `name` 唯一，需求与可用量为非负有限数。填入值按两者中的较小值及正步长 `step` 向下取整，默认步长 1。默认足额提交，允许部分分配时显式传 `allowPartial:true`。提交形如 `{rows:[{id,dimensions:[{name,value}]}]}`，只含可编辑项。跨行共享库存池时通过 `validate` 和后台检查总占用。
- 追溯在当前授权集合内按 `related[].value` 定位，并保留返回路径。不可达目标不出现。重复操作使用独立事件键 `events[].id` 和真实 `time`，按传入顺序展示。可用 `onNavigate(targetId, targetRow, {back})` 同步路由。没有事件时省略 `events` 可收起历史区，传空数组显示空态。

## v1.8.3 与现有系统共同使用

原来的表单有自己的字段名、试算、草稿确认和提交服务时，可以继续完整挂载整单。准备一个原生 `form`，其内放一个空容器和原来的提交按钮。只保留一个业务写入口，将原先的提交函数移到 `onSubmit`，删除宿主已有的写入监听器。调用 `form.requestSubmit()` 会校验表头、矩阵和外层控件。不要调用会跳过校验的 `form.submit()`。

```js
const form = document.querySelector("#order")
const editor = mountWorkflow("ui-document",form.querySelector(".editor"),{
  placement:"inline", label:"生产单", authorized:canCreate,
  adapter:{flat:true,form,externalActions:true,hideTitle:true},
  fields:[
    {name:"item",label:"款色",choices:styles,searchable:true,fullWidth:true,required:true},
    {name:"party",label:"加工厂",choices:factories,required:true},
    {name:"due",label:"交期",type:"date",min:today,required:true}
  ],
  header:{item:selectedId,party:factory,due:dueDate},
  matrix:{minTotal:1,dimensions:sizes.map(name=>({name,value:0}))},
  summary:({dimensions})=>"合计 "+dimensions.reduce((n,d)=>n+(d.value??0),0)+" 件",
  onSubmit:(draft,{formData,signal})=>saveOrder(Object.fromEntries(formData),signal)
})
```

- `flat:true` 保留表头与矩阵的原名，支持单款加多维数量。字段名冲突时会拒绝挂载。多行单据保留行键和嵌套提交结构，不指定 flat。选款项可传 `{value,label,description,pictureHTML:()=>trustedImage}`。
- 不提供外层表单时仍可用 flat 和原件内建的提交按钮。指定 `adapter.form` 后，宿主的 `new FormData(form)` 包含原件中启用的具名值。表单实际字段仍在 Shadow DOM 内，不能通过外层 `form.elements` 寻找原件的输入框。多选用 `formData.getAll(name)`。若金额指定提交为分，提交回调提供已换算的 `formData`，试算与普通读取仍为元。
- `externalActions:true` 仅用于外层有提交按钮、取消和草稿确认的场景。服务返回 `{ok:true}` 后清除脏状态，错误保留输入。返回前检查 `editor.getState().dirty`。卸载时 `editor.destroy()` 移除原件与宿主连接。一个表单同时只绑定一份整单。需复用原有分区标题时可设 `hideTitle:true`。

主从、队列、分码与追溯沿用 `mountWorkflow`。在 `adapter` 中按实际场景提供对应函数。

| 适配项 | 用法 |
| --- | --- |
| `key:row=>row.orderId` | 返回跨页、跨排序稳定的业务键，重复或空键会报错。返回主从页或队列后调用实例的 `focusSelected()` 恢复焦点 |
| `canOpen:(id,row,target)=>allowed.has(id)` | 关联入口显示和点击时都要求同步返回 true。跨页事件仍须有 `external:true`、`authorized:true`、真实来源键和 `onExternal` |
| `eventKey:event=>event.seq` | 时间线使用该事件自身的持久键和时间，同一来源的多次操作必须有不同键。不要使用当前页下标或只用订单号 |
| `dimensions:row=>sizes.map((name,i)=>({name,requiredQty:row.qty[i],availableQty:row.stock[i]}))` | 映射同一对象和维度下的需求与可用量，`row.unit` 表示共同单位。若有独立 `requiredUnit`、`availableUnit`，不一致时拒绝展示。分别声明 `requiredAt` 和 `availableAt` 时，需使用相同库存快照 |

## 图册和详情共用对象键

`ui-master-detail` 支持 `masterView:"gallery"`。同一范围内用 `rows[].id` 选择，以 `item.name`、`item.description` 和可信的 `item.pictureHTML()` 绑定原始图片。列定义保留筛选字段。列表与详情的同键约定、分页、筛空和键盘返回保持不变。业务写操作由有权操作的宿主单独提交。字段、动作、图片或范围无法核对时保持独立入口，不能为了合并而移除内容。图册和表格都能切换时，在 `evidence.views` 登记两者并分别试接。

使用 [通用详情与操作区](portable-detail.md) 绑定关联记录、授权、矩阵和历史等子区。主从与待办应检查当前对象的实际内容，隐藏旧层后重新采集。
