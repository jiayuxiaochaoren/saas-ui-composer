# 保留只读展示的业务条件

同一个独立展示区任选一种写法。下例按两个完整的七天周期比较各馆入馆人数。业务系统先核对授权范围与截止日，再提供明细。

```js
const schema = {
  record: "编号", title: {role:"title", label:"统计项"},
  group: {label:"场馆", exclusive:true},
  time: {label:"日期", grain:"day"},
  metric: {label:"入馆人数", type:"count", unit:"人", additive:true}
}
const roles = Object.keys(schema)
const period = {key:"visits", label:"每周入馆人数", comparison:true,
  previousComplete:true, span:7, asOf:"2026-12-14"}
const byPresentation = {schema, presentations:[{...period, roles}]}
const byRelation = {schema, relations:[{...period, fields:roles, operation:"display"}]}
```

把其中一份作为简报的 `evidence`。首轮位置分别为 `display-visits` 和 `relation-visits`。需要定位时，在对应的 `evidence.slots` 位置声明 `events:["onOpen"]`，核对可见范围和回传对象键。两种入口都要验证首选、完整方案、标题、明细绑定和动作。

- 上期缺报时保留 `comparison:true`，撤回 `previousComplete:true`。保留已有明细和缺报说明。单期图无法完成双期比较。
- 按月查看时传 `month`，核对从月初起的连续日期。有序阶段使用 `evidence.stages`。查证回执时传已知的 `outcome`。详见[展示条件](../components/displays185.md)和[数据绑定](../components/transfer185.md)。
- 只读展示不办理写入、揭示敏感内容或代发回执。检查 `warnings`、`request` 和 `contentPlan`。没有适合的完整方案时，保留可见内容并按[定制指南](content-and-portfolio.md)设计。
