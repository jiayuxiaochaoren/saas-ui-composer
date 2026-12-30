# 只读查看与办理权限

先用当前角色筛出可见记录和字段，再决定能否查看详情、能否执行操作。表格和阶段看板的 `readOnly:true` 保留选择并阻止写请求。需要连查看也暂停时使用 `disabled:true`。行级禁用与只读可以收紧整个组件的权限。

| 场景 | 入口 | 回传 |
| --- | --- | --- |
| 普通 `ui-table` | 键列的 `action:"open"`、`"detail"`、`"view"` 或 `"select"`。其他自定义查看动作在列上明确声明 `readOnly:true`。列的 `readOnly:false` 排除只读查看 | `select {id,action}`，保留原键类型 |
| 表格操作组 | 仅保留明确声明 `readOnly:true` 的导航按钮。只读时移除提交按钮及写操作 | `navigate {action,value}`，按钮值是字符串 |
| `weft-board` 阶段模式 | 提供 `data.stages` 与 `data.items`，点击或按回车选择记录。只读时隐藏全部流转操作 | `select {id,stage}`，由宿主打开详情。允许办理的流转另发 `request` |

普通表格的 `mount` 和 `embedBusiness` 使用相同权限与事件。无有效键或字符串化后重号的记录只显示内容。图册、队列、拣配和时间线沿用[集合视图](../components/portable-business.md)的只读导航。阶段看板仅用 `mount`，项目排程模式沿用自身的权限约束。

```js
const table = embedBusiness("ui-table", host, {
  readOnly: true, rows: visibleOrders, rowKey: "orderId",
  columns: [{key:"orderId", label:"单号", action:"open"}, {key:"stage", label:"进度"}],
  onEvent(type, detail) {
    if (type === "select" && detail.action === "open") openAuthorizedOrder(detail.id)
  }
})
```

原本使用 `readOnly` 锁住整个阶段看板的页面应改用 `disabled`。只读普通表格不转发列和行的旧式 `data-act` 委托。自定义 HTML、外层委托以及打开原单和提交的接口仍由宿主核权。收到新权限或新记录时使用 `update` 更新，离开页面时 `destroy`。

同一数据、宽度和权限下检查鼠标和键盘查看，核对数字零、原键、当前阶段和返回位置。再验证无权行、禁用、写入后撤权和空结果。只读过程中应无提交、写请求或业务数据变更。保留原始试接参数，勿通过移除只读开关取得通过结果。
