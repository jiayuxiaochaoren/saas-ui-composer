# 默认执行，按需展开

尊重已有系统和用户约束。自主选择主题、导航、图形、页面节奏和对象表达。按操作关系复用控件，不能为复用率把所有页面改成同一组卡片。下述约束覆盖延迟挂载、跨页弹层和收起态。

1. **输入。** 明示标签、单位、错误和禁用原因。搜索可清除，翻页与筛选联动。常规触发器尾图标内缩 12px、预留 36px，长值不碰图标。选择、日期时间默认使用主题面板。核实选项、键盘、越界、清空、回填和提交值。确需系统控件给 nativeReason，保留待复核状态。
2. **边界。** 操作行标 data-inset-row，左右到内容各 12px 以上，差不超过 2px。父容器有余量可设 --row-extend:12px 与表头对齐。悬停、选中、焦点不改变几何。导航收起仍见图标和可访问名称，选中面不加侧线。实点切换后测全部入口，按钮相对轨道、图标相对按钮的水平中心差均不超过 1 CSS px。整行可选择，内嵌操作独立，选择、详情与提交同一对象。弹框短内容随高，长内容仅正文滚动，保留安全距离和焦点返回。
3. **匹配。** 简报写真实任务与字段。在 scope.fieldMeta 为对应 fields 角色补 `{type:"date",name:"due"}` 或 `{type:"select",name:"team"}`。共享表单标 data-o-owner-route 与 data-o-region，按所属页核对授权。导出 controls.js 后，在表单内放同名 data-o-field 挂载点。用真实表单校验，重复打开须保持唯一提交值。

```js
const fields=OrbitForm(form,{
  team:{type:"select",label:"小组",choices:teams,value:current,required:true},
  due:{type:"date",label:"截止日期",value:due,required:true}
})
// 业务校验失败可调用 fields.focus("due")。销毁宿主前 fields.destroy()。
```

4. **状态数量。** 同一集合的互斥分组且点选筛选时，声明 group 或 stage、count 和 exclusive:true。按匹配挂载 `OrbitMount("ui-segment",host,{variant:"counts",items,value,allowClear:true,onEvent})`。每项有 value、label、count，可给 icon、color。用同一底集算数，change 后重置分页。独立指标、重叠集合和趋势另按数据关系选型。
5. **实测。** 各页页顶运行 OrbitCheck，检查 blockers、visual 和 delivery。单独打开弹框，分别对展开和收起导航、列表、选择、日期执行下例。按实有目标声明 required。保存样本、问题和实图。人工再确认前后值、提交结果、动效及宽窄屏。静态干净、降级、缺目标、内层已滚动都不能代替验收。

```js
const {verifyStates}=require(S+"/scripts/verify-states.cjs")
const result=await verifyStates(page,{scope:"dialog[open]",required:["select","date"]})
// 另对具体区域传 ["row"] 或 ["navigation"]。探测会取消弹出层，不会替用户提交。
```

从 v1.10.10 起，OrbitMount 取挂载处的字体、颜色、尺寸和页面密度。面板与操作行可用 --panel-inset、--row-inset 指定像素内距。标了 data-o-equal="组名" 的趋势、排行、环形图和表格默认填高，宿主仍须提供可伸展的高度。显式 appearance、density、fillHeight 和 distribution 优先，单件可用 fillHeight:false 退出。

工具和主体共用 data-o-region 时，把 data-o-primary 标在可见主体上，确认 OrbitPrimaryNode(区域键) 指向该面板。未指定时优先取含业务字段、条目或主面板的区域。工具仍单独核对挂载和交互。

自主构图的重复对象逐个标 data-o-item="稳定键"，字段在对象内标 data-o-value。用独立样本传 `OrbitCheck({expect:{live:{rows:[{id,values}]}}})`，live 换成实际区域键。交齐当前结果的对象，顺序可变，键和所查字段须唯一。空结果给可见空态和 rows:[]。办理队列仍按 [opening 规则](page-review.md) 核对动作和风险。

### 分组按谁的状态计数

v1.10.11 起，单层计数仍沿用 fields。多种口径都成立时，在对应 scope 补 aggregate。下面按父对象的截止时间取底集，计入未完工单下的全部子项。单位取分母字段的 fieldMeta.unit 或本区 unit，分母默认 total。

```js
// from、to 为同一查询窗口的毫秒时间戳，含起点、不含终点。
const scope = {
  id:"progress", object:"jobs", unit:"件",
  fields:{total:"承诺件数",pending:"未完工单所含件数"},
  aggregate:{children:"items",parentLabel:"工单",window:{field:"due",from,to},
    groups:{pending:{by:"parent",field:"state",in:["open"]}}}
}
OrbitCheck({records:{jobs}}) // jobs 每条含 id、due、state、items，子项有唯一 id
```

在该区显示 `<b data-o-value="total">3</b>件` 和 `<span>未完工单所含件数 <b data-o-value="pending">2</b></span>`。若其中一件已完成，按单件未完成计数时，改用 `by:"child"`，核对每件的 state，字段与可见标签同步改为“未完成件数”，显示 1。父级分组的字段名和卡面必须带 parentLabel。让每个分组的可见标签和数字单独成行或成组，可在数字后重复单位。详细定义可展开。

records 按 aggregate.source（默认 scope.object，再取区域键）传独立、获准的完整记录。键名可用 aggregate.id、childId 调整。省略 window 时用全部传入记录。展开后在同区的完整明细容器标 `data-o-details="pending"`，逐项用 data-o-item 标子项键，按同一筛选核对集合。未给记录或没有可见明细时，对应证据留待验。只核对已映射的计数及其可见文字，均价、比率、混合单位不据此推算份额。
