# 跨业务的队列、关系、测量与流程原件

在馆藏、检修、配送、审批等任务中，先确定需要比较的量、对象之间的关系、是否要写入。下表的 20 个原件可以接入精简的 `content`。如果业务需要执行调度、推进任务、转移资源或提交复核，请用[相应的专用接口](original-domain.md)或工作流组件。保留原业务权限和提交回调。

## 接入

```js
import { mount } from "./components/index.mjs"

const content = {
  label: "巡展展具分配",
  unit: "套",
  rows: [
    { id: 0, label: "东厅", used: 3, capacity: 12, action: {id:"open", label:"查看", readOnly:true} },
    { id: "W", label: "西厅", used: 0, capacity: 8 }
  ]
}
const panel = mount("weft-load", host, {
  content, selected: 0, readOnly: true,
  onEvent(type, detail) {
    if (type === "navigate" && detail.id === "open") showAllocation(detail.value)
  }
})
// 同一份数据可按任务试接 ops-capacity、res-capacity。离开页面时调用 panel.destroy()。
```

- 同一挂载使用 `content` 或旧版 `data` 中的一种。没有记录传 `content:{rows:[], empty:"当前没有巡展任务"}`。无记录时显示空态。不要省略数据触发演示。
- 每行必填稳定的 `id`、可见的 `label`。两者都接受非空文本或有限数值。数字 0 有效，`0` 与 `"0"` 不可作为两条可见记录的键。选中值 `selected`、依赖和回调键都保留原始类型。请向宿主传递真实业务键，避免使用数组下标。
- `content.label` 为区域标题，可用 `props.title` 覆盖或 `showTitle:false` 隐藏。数量和读数可提供 `content.unit`，同一个图内保持同种单位。状态名、组名和端点均使用有含义的展示文本。
- 无行操作为静态展示。通用分支只接受 `action:{id:"open",label:"查看",readOnly:true}`，`label` 可替换成业务文案。点击或键盘激活向宿主发出 `onEvent("navigate",{id:"open",value:原始键})`。宿主决定是否切换选中项或打开详情。行或操作的 `disabled`、`busy` 阻止激活。`authorized:false` 或 `visible:false` 的行会从展示和计算中移除，隐藏操作不会生成可用命令。仍应在传入前过滤用户无权获取的字段。
- 以下数量限制只针对非空的可见行。除另列限制外至少一行，不会为满足版式截掉数据。类型不符、缺失必要字段、越权写操作或重复键应改选其他原件或修正数据映射。不得虚构数量、日期、状态或动作。

## 按任务试接

| 需求 | 原件 | 行上额外必填字段 | 边界与差异 |
| --- | --- | --- | --- |
| 比较用量和上限 | `ops-capacity`、`res-capacity`、`weft-load` | `used, capacity` | 有限数，容量大于零，用量在零和容量之间，含端点。分别侧重比例列表、分区容量条和填色单元格。超配不能截成 100% |
| 有序读数 | `ops-volume`、`weft-ridge` | `value` | 非负有限数，按传入顺序。后者至少两个点，须有连续的顺序意义。零值保留 |
| 分组计数 | `ops-deadlines`、`res-location` | `count` | 非负安全整数。前者相对本组最大值显示长度，后者可加 `note` 说明。计数不代表容量或告急程度 |
| 状态队列 | `ops-exceptions`、`res-cards` | `stage` | 可加 `note`。后者使用无图片的状态卡。需要图册时继续按[图片接口](portable-visuals.md)提供 `picture`，不可混排两种输入 |
| 分组状态 | `res-map` | `group, stage` | 可加 `note`。先按分组首次出现顺序排列，组内保持输入顺序。用分区示意归属，地理位置另选地图 |
| 起点到终点 | `ops-routes`、`weft-flow` | `from, to` | 每行一条关系。前者逐行核对，后者按端点汇聚等权连线并提供逐条入口。连线数代表关系数，不能当运量 |
| 日期区间 | `weft-gantt`、`res-timeline` | `start, end` | 有效公历 `YYYY-MM-DD`，含起止日，结束不得早于开始。按 UTC 日计算，周末也计入。前者跨度超过 31 天时省略逐日刻度。需要工作日推算用旧版项目接口 |
| 前置依赖 | `weft-deps` | `deps` | 每项都是指向可见行的原始键，不能重复、成环或指向缺失行。无前置项明确传空数组 |
| 分项进度 | `weft-swatches` | `completed, total` | 非负安全整数，`total > 0`，完成数不超过总数。24 项以内逐格绘制，更多时显示比例和准确计数 |
| 步骤与进度 | `prism-steps`、`prism-factory`、`prism-ring` | `stage, state` | 顺序按输入，可加 `note` 和毫秒数 `ms`。工坊和星环最多五步，长流程选步骤表。仅 `done` 计入完成数 |
| 步骤耗时 | `prism-spectrum` | `stage, state, ms` | 每步须有非负有限毫秒数，合计为各步耗时之和。并行时不能当整段墙钟耗时 |

`prism-*` 的 `stage` 是业务状态名，`state` 是视觉状态枚举，接受 `waiting`、`running`、`done`、`review`、`failed`、`rejected`、`unknown`。例如 `{id:0,label:"装箱",stage:"待复核",state:"review"}`。工坊与星环保留原版图形，光谱主标注显示耗时，步骤状态见可访问名称和悬停提示。需要逐项查看补充说明时选步骤表。

## 回执、文本、复核和异常处理

以下四件原件有单独的 `content.rows` 接口。无需工具、模型、群组、任务链或仓库信息。每行使用 `id,label,stage,state`，可加 `note`。沿用上文的键、状态和可见性规则。此处不能传打开详情的 `action`。默认无执行权限，只有明确授权的 `actions` 才会生成操作按钮。只读模式保留本地页签切换。

| 原件 | 附加数据与操作边界 |
| --- | --- |
| `prism-receipt` | `input`、`output` 至少有一项。两者齐全时切换输入和回执。无写入或下载操作 |
| `prism-artifact` | 需要 `body` 全文，提供 `summary` 后可切换摘要。下载需显式授权 `download`，文件来源由宿主确认 |
| `prism-review` | 需要 `subject` 复核对象与 `body` 原文。仅在 `state:"review"` 下可逐项授权 `approve` 和 `confirm-reject`。退回需 1 至 180 个字符的非空原因 |
| `prism-recover` | 需要 `output` 真实说明。`state:"unknown"` 只允许查证 `verify`。`state:"failed"` 才可授权 `retry`，宿主还须确认操作可安全重试 |

```js
const content = {label:"异常处理", rows:[{
  id:0, label:"展品交接", stage:"待核对", state:"unknown", output:"未收到确认",
  actions:[{id:"verify",label:"核对回执",authorized:true}]
}]}
const view = mount("prism-recover", host, {
  content,
  onEvent(type, detail) {
    if(type === "request" && detail.action === "verify") queryReceipt(detail.id)
  }
})
```

执行入口向宿主发出 `onEvent("request",{id:原始业务键,action,reason?})`，其中只有退回附带 `reason`。禁用、忙碌、撤销授权和只读条件都会拦截执行。发出复核或恢复类请求后，原行暂停接受后续请求。宿主重新核对权限、版本和结果，取得新记录后通过 `view.update({content:最新数据})` 刷新。组件不会自行修改业务状态，不会假定下载、复核或重试已经成功。

`weft-board` 已有通用的 `data.stages/items` 接口。地图坐标、跨区转移和改期试算仍需满足真实空间、权限和日历条件。这些专门操作不可用只读列表代替。
