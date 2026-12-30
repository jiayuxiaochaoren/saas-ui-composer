# Orbit 业务组件

适配新业务时先看[独立的展示与复核接口](transfer185.md)。下文介绍旧版专用数据入口。

这些 ID 对应「组件参考」里的原组件。每次 `mount` 只创建选中的一项。演示时可省略 `data`。接入业务后始终传 `data`，暂无记录时传空对象或对应空数组，避免显示样例。

```js
import { mount } from "./components/index.mjs"

const data = {
  station: { name: "北站", lng: 121, lat: 31 },
  peers: [{ id: "W", name: "西站", lng: 120.9, lat: 31.1, km: 12, kg: [[750], [840, 110]] }]
}
const map = mount("ops-map", document.querySelector("#map"), { data, onEvent: sync })
const routes = mount("ops-routes", document.querySelector("#routes"), { data, onEvent: sync })

function sync(type, detail) {
  if (type !== "select") return
  const patch = { selected: detail.id, inbound: detail.inbound }
  routes.update(patch)
  map.update(patch)
}

// 离开页面时分别调用 routes.destroy() 和 map.destroy()
```

`select` 返回当前选中对象，`open` 用于跳转或打开关联面板，`request` 交由宿主执行。收到写入请求后，宿主校验权限和数据版本并提交，成功后调用 `update({ data: 最新数据 })`。请求本身不会修改传入的业务记录。`readOnly` 会关闭交互。只传用户有权查看的字段，敏感信息预先脱敏。

## 场景动效

三组场景各自挂载完整的原版联动面板。它们有自己的标题和容器响应式布局，适合放在工作台主区域。

| ID | 适用任务与输入 | 交互 |
| --- | --- | --- |
| `motion-revenue` | 对照订阅实收、类型构成与入账明细。`data.asOf` 用 `YYYY-MM-DD`，`data.rows` 每行提供 `id, day, amount, type, client, plan`。`day` 为相对截止日的偏移天数，当天为 0，前一天为 -1。`type` 取新购、续费或增购，客户与套餐为展示名称 | 可设 `span` 为 7、14 或 30，`day` 预选日期。悬停仅预览，点击或键盘定位后 `select` 给出 `date, day, span, types, amount`。点明细返回 `id` 字符串 |
| `motion-space` | 原平面图固定三个区域。`data.name, data.floor` 为地点和楼层，`data.rooms` 按图上编号依次给出三个房间，每项含 `id, name, actual, rh, ac, temp, level`，分别是编号、名称、实测摄氏温度、相对湿度百分比、空调开关、目标温度整数 18 至 30、照明百分比整数 0 至 100 | `selected` 指定房间。点区域时 `select` 返回 `id`。调节时显示预览，`request` 返回 `action: "adjust"` 及 `id, temp, ac, level`，拖动过程不连续下发指令。实际设备状态由宿主更新 |
| `motion-cash` | 试算月度预算与应付科目。`data.name, data.month, data.limit, data.groups` 为名称、月份 `YYYY-MM`、总预算和 1 至 4 个科目。每个科目包含 `id, name, amount, items`，每笔应付格式为 `[名称, 当月日号, 金额, 是否已付]`，金额按整元传入。各科目预算须覆盖应付合计，已分配额不高于总预算 | `selected` 指定科目。`select` 回传 `id, filter`。滑块仅试算，保存发出 `request`，包含 `action: "save"`、`month` 与更新后的科目数组 `groups`，每项含 `id, amount` |

## 物流与调度

| 组件 | `data` 字段 | 交互 |
| --- | --- | --- |
| `ops-routes` 双向线路卡、`ops-map` 线路地图 | `station`、`peers`，格式见上例。地图需要经纬度，线路卡的 `kg` 为去程、回程两组单票重量 | `selected` 传对端仓 ID，`inbound` 为回程。`select` 返回 `id` 和 `inbound` |
| `ops-volume` 分时货量、`ops-capacity` 可用运力 | `slots` 为各时段单票公斤数的二维数组，`startHour` 为起始小时。运力另需 `fleet`，每项含 `id, plate, limit, free`，`limit` 为单车核载公斤数 | `slot` 从 0 开始，`select` 返回 `slot`，预选车辆时附 `id`，取消时为 `null`。预选不派车 |
| `ops-deadlines` 时限分组、`ops-exceptions` 异常处置 | `now` 和 `tickets`，每项含 `id, due, title, path, next, claimed`。时间为当天零点起的分钟数 | `selected` 传工单 ID。切换返回 `id, group`。接手与撤销发出 `request`，含 `id` 和 `action`，值为 `claim` 或 `release` |

## 床位与空间资源

`res-capacity` 楼层容量、`res-location` 多级选择、`res-map` 房间分布、`res-cards` 资源卡片、`res-timeline` 周转时间轴和 `res-transfer` 跨区转移共用同一份数据。

```js
const data = {
  now: 630,
  zones: [{
    id: "ward-a", name: "东病区", tower: 1, floor: 12,
    beds: [
      { id: "b1", room: 1201, no: "01", s: 0, person: "王＊", from: 480, until: 720 },
      { id: "b2", room: 1201, no: "02", s: 1 }
    ]
  }]
}
```

病区和床位各自使用全局唯一的 `id`，楼栋与楼层为整数。`s` 从 0 到 4 依次为在住、可分配、已预留、待清洁、停用。`now`、`from`、`until` 使用当天分钟数，时间轴显示 8 至 16 时。配置项 `zoneId, selected, compact` 分别指定病区、床位与紧凑模式。`select` 返回 `zoneId, id, compact`。转移面板另传在住床位 `sourceId`，选择空床并复核后发出 `request`，包含 `action: "transfer"` 以及 `from, to` 两个床位 ID。

## AI Agent 执行记录

按任务选 `prism-factory` 棱镜工坊、`prism-spectrum` 耗时光谱、`prism-ring` 回执星环、`prism-steps` 执行步骤、`prism-receipt` 调用回执、`prism-artifact` 交付物、`prism-review` 发送复核、`prism-recover` 异常恢复。超过五步的星环自动用步骤列表逐项展示。

```js
const data = { runs: [{
  id: "run-87", title: "周报", status: "review", target: "项目组", reply: "摘要", artifact: "正文",
  steps: [
    { id: "read", name: "读取", kind: "source", status: "done", ms: 200, tokens: 510, output: "完成" },
    { id: "send", name: "发送", kind: "send", status: "review" }
  ]
}] }
```

任务和步骤 ID 用字母、数字、下划线或短横线。`kind` 使用 `source, search, analyze, compose, send`。状态包括 `waiting, running, done, review, unknown, failed, rejected`。步骤可附 `tool, input, output, attempts, previous`，其中 `previous` 包含上次调用的 `ms, tokens, output`。`runId` 和 `selected` 指定任务和步骤。事件返回 `runId, id`。`request.action` 包括 `download, approve, confirm-reject, retry, verify`，退回附 `reason`。回执未知时只请求查证。

## 通用阶段看板

记录只需独立标识、所属阶段和标题时选 `weft-board` 的阶段模式。按业务顺序传 `data.stages`，每条记录的 `stage` 与列的 `id` 类型一致，可以使用数字零。无需项目、成员、工时或日历。若需排程或依赖分析，再用下方的项目模式。

```js
const board = mount("weft-board", host, {
  title: "工序看板",
  data: {
    stages: [{id: "qc", label: "待质检"}, {id: "redo", label: "返工中"}],
    items: [
      {id: "M01", stage: "qc", title: "成衣检验", subtitle: "5 件",
       actions: [{id: "return", label: "退回返工", to: "redo"}]},
      {id: "M02", stage: "redo", title: "返修核对",
       actions: [{id: "submit", label: "再次送检", to: "qc"}]}
    ]
  },
  onEvent(type, detail) {
    if (type === "select") openDetail(detail.id)
    if (type === "request") confirmTransition(detail)
  }
})
```

`select` 返回 `{id, stage}`。每条记录只传当前可见操作，可加 `disabled: true`。操作按钮仅发出 `request {id, stage, action, to?}`，不会按列顺序推断下一步。由宿主核对权限、确认并保存，成功后 `board.update({data, selected: id})`。只浏览和打开详情时传 `readOnly: true`，仍可选择记录，隐藏全部流转操作。整板禁止交互用 `disabled: true`。可用 `picture(id)` 返回宿主生成的可信图片 HTML，用 `emptyLabel` 设置空列提示。重复键、未知阶段或无效目标会阻止整板渲染，避免漏行。明确传入 `data: null` 或空数组时不会注入示例任务。

## 项目协作

`weft-flow` 流向与 `weft-board` 看板用于筛选和推进，`weft-ridge` 工时山脊与 `weft-gantt` 甘特排期用于观察峰值，`weft-swatches` 任务织谱与 `weft-load` 成员负载用于核对分配，`weft-deps` 任务依赖与 `weft-impact` 改期影响用于试算。组件按单项目计算，日期按周一至周五工作日处理。

```js
const data = {
  project: { id: "p1", name: "春季发布", end: "2026-03-27" },
  groups: ["设计", "研发", "测试", "运营"],
  people: [{ id: "u1", name: "李明", capacity: 8 }],
  tasks: [
    { id: "T1", title: "设计稿", owner: "u1", group: 0, hours: 4, start: "2026-03-16", end: "2026-03-17", status: "doing" },
    { id: "T2", title: "实现", owner: "u1", group: 1, hours: 8, start: "2026-03-18", end: "2026-03-19", status: "todo", deps: ["T1"] }
  ]
}
```

ID 用字母、数字、下划线或短横线。`group` 为 0 至 3，`status` 使用 `todo, doing, review, done`。`capacity` 为每日可用工时，`hours` 为任务总工时。`checks` 可传含 `done` 的数组。`selected` 指定任务，`day` 指定图表日期。依赖图聚焦所选任务，展示至多两个直接前置以及一条两级后续路径，改期试算仍按全部依赖计算。`select` 可带 `filter, day, owner, delay`。`request` 的 `advance` 返回 `id, status`，`apply` 返回 `id, changes`，每个调整项含 `id, start, end`。
