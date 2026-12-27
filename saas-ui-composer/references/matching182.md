# 按真实位置比较业务方案

从实际界面收集权限、对象键、字段类型、单位、操作归属、可见范围和回执。用 `selectionMode:"business"`，不预选组件。首轮冻结简报和 `design.library.automatic`。原有字段见[业务证据](business-evidence.md)。

- 独立录入弹窗用 `evidence.surface:"form"`。它不继承父页推断的列表、搜索、分页、详情等位置。直接声明的次要任务、可编辑字段、动作和反馈仍保留。
- 单款单据提供可见 `form`、一个 `editable:true` 的 `matrices` 组及一个有回执的 `target:"form"` 写动作。以矩阵为锚比较表头加矩阵和独立字段。按整单方案的 `sources` 关联各原位置，`bindChoices` 各项在运行时传真实 choices，`submitKey` 对应提交事件。核对授权、初值、实时试算、最小总数和最终回执。不能合并时设置 `document:false`。多明细继续声明 `documents/edit`。
- `actions[].slots` 限定动作所在区域。区域也可用 `evidence.slots.picking.actions:["open"]` 只保留原单查看，两个条件取交集。保留其他位置的授权写入和反馈。分配写动作须显式声明 `operation:"allocate"`。只读方案用 `checkOnly:true`。跨页来源为相应位置提供 `{external:true,authorized:true,events:["onExternal"]}`、独立关联键和实际回调，逐条复核目标权限。事件时间线还需唯一事件键和时间。
- 只有明确的 operation 且所列可见字段能唯一确定形态，才可省略 relations 中的 shape。分组与时间同时成立时显式区分。主从必须同对象同范围，复用对象别名不能替代独立的分子与分母、关联目标、事件或时间。
- 已知完成数与总量直接声明 completed、total 及单位。也可按下例从完整的授权记录验证进度口径。需提供真实非空 rows，禁止拿单页样本充当总量。输出只保存来源角色，不复制行值，聚合仍由宿主使用同一规则去重及计算。

```js
const evidence = {
  schema: {id:"记录编号",status:"状态"}, complete:true, rows,
  aggregates:[{key:"done",distinct:"id",when:{field:"status",in:["已完成"]},
    label:"完成数",totalLabel:"全部记录",unit:"条"}]
}
```

每个位置的 `scan.total` 是可自动参与的组件数。轻量检查后分为 `scan.missingRoles`（最接近的一组缺失角色）、`scan.taskMismatch`（角色重合但任务不符）、`checked`（实际校验）。后者再分入围和拒绝。不要把轻量遍历当成真实检查、试接或使用。别名记录在 `scan.aliases`。计划的 `score` 和 `reasons` 独立于组件评分，`recommendedPlan` 是当前宽度排首位的完整方案，空值表示需宿主补足。比较跨位置方案、组件和 `responsive`，按实际交互试验选定。最终逐位置记录选择与未用原因，不因组件在别处出现而计为已用。
