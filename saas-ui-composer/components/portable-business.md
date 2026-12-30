# 原生表单与可组合业务组件

实际接入详情、表单底栏、宽屏图册和连续办理时，参考[可复用的详情与操作区](portable-detail.md)。

## 接入与生命周期

先按 [独立库接入方法](README.md) 导出用到的业务 ID。普通独立区域用 `mount(id, host, props)`，需要外部表单、表格内嵌或原生事件委托时用 `embedBusiness(id, host, props)`。两者共用模板、样式、事件和参数。前者在 Shadow DOM 中隔离，后者在原生文档内通过 CSS `@scope` 和可构造样式表限定作用域，控件可直接随外部表单校验、重置和提交。宿主的全局样式仍可能覆盖原生控件，验收时核对实际计算样式。

```js
import {embedBusiness, bindBusinessForm} from "./kit/index.mjs"
const attach = (parent,id,props) =>
  embedBusiness(id,parent.appendChild(document.createElement("div")),props)

// form 是现有表单。先接入各段控件，再建立草稿基线。
const due = attach(form,"ui-field",{region:"due",name:"due",label:"交期",type:"date",required:true})
const parts = attach(form,"ui-matrix",{
  region:"parts",editable:true,minTotal:1,required:true,
  dimensions:keys.map(name=>({name,label:name,value:0,region:"part-"+name}))
})
const binding = bindBusinessForm(form,{
  onInput(data,{groups}){showPreview(data,groups[0].total)},
  onSubmit(data,{signal}){return persist(data,signal)},
  onError(error){showError(error.message)}
})

// statusCell 是现有表格的 td。保留原生表格，单元格内只挂载内容。
const status = attach(statusCell,"ui-status",{region:"order-status",stage:1,label:"待办理"})
status.update({stage:2,label:"已完成"}) // 收到真实回执后
function leave(){
  binding.destroy()
  for(const instance of [due,parts,status]) instance.destroy()
}
```

每个位置标独立 `region`，重复行的同一列共用位置键。使用专用空容器，避免直接替换 form、tr 等元素。实例提供 `element`、`root`、`update(patch)`、`destroy()`。更新会合并参数并重建内部内容，需先保存编辑值与焦点。退出页面时销毁实例及绑定。仅选择一种办理入口，避免同时通过 `onEvent`、冒泡的 `orbit:request` 和 `bindBusinessActions` 执行同一请求。

已自备样式和交互时可用 `renderBusiness(id,props)` 或 `renderWorkflow(view,props)` 返回 HTML，仅计结构。原生嵌入要求浏览器支持上述样式能力，缺失时可按业务约束选用隔离挂载或自行维护样式。普通字段自动转义。`pictureHTML`、`bodyHTML`、`renderHTML` 仅接受可信代码，插值需转义，图片链接由宿主验证。

## 同一集合的四种视图

普通表格用 appearance.controlHeight 指定 32–52 像素的基础高度。图片、多行和较大操作由内容自然撑高。按任务选择一种视图。下例各行从已获授权的业务记录映射，保留图片、时间、单据键、状态和授权操作。缺少可用量时只展示普通数量组。四种方案统一计为 `ui-table`，嵌入的状态、数量组和操作可通过 `statusRegion`、`matrixRegion`、`actionsRegion` 单独验收。

```js
const views = {
  gallery: products.map(p=>({id:p.code,title:p.name,description:p.code,
    pictureHTML:()=>thumbnail(p),fields:[["分类",p.category],["单位",p.unit]]})),
  queue: tasks.map(t=>({id:t.key,title:t.name,description:t.owner,
    status:{stage:t.stage,label:t.state},actions:t.allowedActions})),
  picking: requests.map(r=>({id:r.key,title:r.name,unit:r.unit,
    dimensions:r.parts.map(d=>({label:d.name,requiredQty:d.need,availableQty:d.available})),
    actions:r.allowedActions})),
  timeline: events.map(e=>({id:e.eventId,time:e.time,title:e.name,description:e.operator,
    actions:[{action:"related",label:"查看来源",value:e.recordId,readOnly:true}]}))
}
function showCollection(host,view){
  return embedBusiness("ui-table",host,{
    region:view,label:titles[view],view,rows:views[view],rowAction:"open",
    statusRegion:view+"-state",matrixRegion:view+"-quantities",actionsRegion:view+"-actions",
    onEvent(type,d){
      if(type==="select") openRow(view,d.id)
      if(type==="navigate") openRelated(d.value)
      if(type==="request") handleAuthorizedAction(d.action,d.id,d.value)
    }
  })
}
```

- `rowKey` 默认为 id，可传字段名或取键函数。相同对象的多次事件用不同的事件键。按传入顺序展示，排序、筛选、分组与分页由宿主负责。
- 图片目录需要 `pictureHTML`。队列按状态或获准动作展示，二者都没有的记录会省略。逐项核对按同一时点、同一单位的非负数比较需求和可用量，不能用零填补未知数量。时间线需要真实 `time`。
- `rowAction` 创建可键盘访问的行入口。只读时保留导航，办理按钮按 `authorized`、`visible` 和 `readOnly` 过滤。后台再次核验权限和库存。容器宽度不超过 520px 或指定 `layout:"compact"` 时，图册切换图文行，操作移至内容下方，时间移至事件上方。使用 `renderWorkflow(view,props)` 与 `renderBusiness("ui-table",{...props,view})` 得到同一结构。

## 表格

```js
const html = renderBusiness("ui-table", {
  region:"table", label:"入库单", rows,
  rowKey:r=>r.eventId, rowAct:r=>"detail:"+r.recordId,
  mobileLabels:true, groupBy:r=>r.date, empty:"没有符合条件的记录",
  columns:[
    {label:"单号",key:"recordId",action:"detail",act:r=>"detail:"+r.recordId},
    {label:"对象",kind:"entity",props:r=>({name:r.name,description:r.code}),pictureHTML:r=>thumbnail(r)},
    {label:"规格",kind:"matrix",props:r=>({dimensions:r.parts})},
    {label:"金额",kind:"amount",key:"total",currency:"CNY",sortable:true},
    {label:"状态",kind:"status",props:r=>({stage:r.stage,label:r.state})},
    {label:"操作",kind:"actions",props:r=>({actions:r.allowedActions})}
  ]
})
```

行身份与单据目标可分开，同单多次操作必须用事件键区分。`rowAct` 与列 `act` 写入 `data-act`，`action` 写入按钮 `data-shop`，`mobileLabels` 为每个单元格补 `data-label`。支持 `columns[].text(row)`、`renderHTML(row,index,{esc,icon,render})`。若沿用旧版数组行，可用 `rowKey:r=>r[0]`、`rowAct:r=>r[0]` 和 `columns:head.map((label,i)=>({label,renderHTML:r=>r[i+1]}))`，仅适用于已转义的单元格，保留首列键盘入口。避免把行内操作绑定到整行。空态默认保留表头，`keepHeaders:false` 关闭。已有分组按相邻行 `groupBy` 写分组头。`sort:{key,direction:"asc"|"desc"}` 标注排序状态，点击可排序列发 `sort` 请求。宿主对全量授权数据排序后再分页。移动布局使用 td 的 `data-label`，保留无障碍表头。

普通表格只读时保留列上的查看入口，触发 `select` 并回传原始行键。只读操作组的导航使用 `navigate`。区分查看、提交和禁用的示例见[只读导航](../references/navigation186.md)。

## 表单及维度组

```js
import {renderBusiness,bindBusinessForm,bindBusinessActions} from "./kit/index.mjs"
const ui=renderBusiness
form.innerHTML=[
  ui("ui-select",{region:"owner",name:"owner",id:"owner",required:true,label:"经办人",choices}),
  ui("ui-field",{region:"due",name:"due",label:"交期",type:"date",min:today,required:true}),
  ui("ui-field",{region:"price",name:"price",label:"单价（元）",type:"money",min:0,step:.01,required:true}),
  ui("ui-matrix",{region:"parts",label:"数量",editable:true,min:0,step:1,minTotal:1,required:true,
    dimensions:keys.map(key=>({name:key,label:key,value:0,region:"form-"+key}))}),
  '<button type="submit">保存</button>'
].join("")
const fields=bindBusinessForm(form,{
  onInput(data,{groups}){showPreview(data,groups[0].total)},
  async onSubmit(data,{signal}){await persist(data,signal)},
  onError(error){showError(error.message)}
})
```

- `ui-field` 支持 text、date、number、quantity、money、email、tel、url、time。金额显示与原生 `FormData` 默认均为元，不带税率。需要整数分时设置 `submitUnit:"cents"`，仅转换交给 `onSubmit` 的副本。原生 min/max/step 按显示单位。单耗可以用 `step:0.01`，采购数量不设虚构上限。
- `ui-matrix` 的 `dimensions` 接受任意维度。默认只读，编辑时每格用唯一的 `name`，可各自覆盖 `min/max/step/required`。`minTotal/maxTotal` 约束启用项合计。`bindBusinessForm` 负责首次、输入、原生重置后的计算与校验。程序直接赋值后调用 `fields.refresh()`。使用原生 `requestSubmit()`，不要绕过校验。
- `fields.dirty()` 比较初始和现有原生表单值。只做联动时省略 `onSubmit`，宿主仍可自行提交。提供 `onSubmit` 时，返回 false 或抛错保留草稿；成功才更新基线。销毁时调用 `fields.destroy()`。仅注册一套提交处理器。实际库存、金额与权限仍在业务提交时核验。

## 详情、关联记录与多操作

```js
dialog.innerHTML=ui("ui-detail",{
  region:"detail", embedded:true, title:record.id, closeAct:"close",
  item:{name:record.name,description:record.code,pictureHTML:()=>thumbnail(record)},
  fields:[["阶段",record.stage],["交期",record.due]],
  matrix:{label:"分配",dimensions:record.parts,region:"allocation"},
  related:record.links.map(x=>({label:x.name,value:x.id})),relatedRegion:"related",
  actionsRegion:"actions", value:record.id, readOnly:!canWrite,
  actions:[{action:"return",label:"退回",authorized:canReturn},
           {action:"approve",label:"通过",authorized:canApprove,primary:true}]
})
const dispose=bindBusinessActions(dialog,{
  onRequest:({action,value,navigate,signal})=>navigate?openRelated(value):submit(action,value,signal),
  onSuccess:receipt=>refreshFromReceipt(receipt),
  onError:error=>showError(error.message)
})
```

`ui-detail` 默认自带 dialog。`embedded:true` 输出带区域标记的 section，适合已有弹框、侧栏和独立详情页。`inner:true` 沿用旧版内部片段。`hideClose:true` 省略关闭按钮。宿主管理关闭、回焦、上下文和提交结果。用 `receipt` 展示真实回执。

`ui-actions` 可以单独渲染或嵌入详情与表格。只传有权限的操作，`authorized:false` 与 `visible:false` 不输出按钮，`busy:true` 禁用组内操作。只读状态保留明确的 `readOnly:true` 导航。`act` 用于现有委托，`data-shop` 与 `data-value` 用于原生按钮请求。`bindBusinessActions` 为一次办理防重复点击、异常恢复及回焦，宿主接收字符串值并校验目标和权限。返回 false 取消，拒绝 Promise 表示失败。卸载时执行 `dispose()`。已有事件委托时只选一种绑定方式，避免同一动作执行两次。

## 共享一行时的边界

- 相邻图表或列表的父网格确定行高后，在需要伸展的宿主上设 `display:grid;align-self:stretch;--business-fill-height:100%`。适用于趋势、环图、排行与普通表格。移动端拆行或内容长度悬殊时撤销伸展，保留各自自然高度。记录原件自然高度和同一可用高度下的对照结果。
- 标题可以通过 `--business-head-height` 对齐，操作组可以通过 `--business-action-align:end` 靠右。组件宿主使用容器查询时，按可用列宽分配空间，避免只给 `max-content` 导致按钮或反馈区域被压到零宽。弹窗提交的回执应落在当前可见层，退出后清理回执。
- 商品排行在视口不宽于 530 CSS 像素时可隐藏序号，仍须可读名称和读数。按件数排序时不要同时显示易误读的金额占比条。双数值切换排序时可用 `showShare:false`，需要图形时用对应指标与分母重新计算。
