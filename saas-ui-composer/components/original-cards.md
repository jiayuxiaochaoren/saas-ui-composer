# Orbit 原版卡片

在[首屏业务卡片](../assets/orbit.html?tool=featured)和[展示卡片](../assets/orbit.html?tool=cards)里选卡，按下表的 ID 单独挂载。卡片与参考页共用模板、图形、样式和交互。无需加载整页，也无需在卡片外再套一层白底和阴影。

```js
import { mount } from "./components/index.mjs"

const trend = mount("card-integrated", document.querySelector("#inbound"), {
  label: "分时入库",
  values: [126, 189, 154, 218, 248, 183, 202, 279, 232],
  startHour: 7,
  unit: "件",
  showTitle: false,
  onEvent(type, point) {
    if (type === "select") openHourlyDetails(point.time)
  }
})

// 换班时更新序列。页面卸载时调用 trend.destroy()
trend.update({ startHour: 16, values: [107, 192, 163, 149] })
```

示例中的 `openHourlyDetails` 由业务页面提供。各实例独立，页面通过 `onEvent(type, detail)` 和 `update(patch)` 联动。省略数据时展示参考页样例，实际接入请传入当前用户可见的完整数据，包括空列表和零值。可用 `readOnly` 或 `disabled` 关闭交互。

## 首屏业务卡片

| 任务 | 原版 ID | 传入数据 | 交互 |
| --- | --- | --- | --- |
| 实收总额与逐日变化 | `live-income` | `values` 为按日期排列的非负日金额，最多 31 天。可传上期总额 `previous`、标题 `label` 和操作提示 `title` | 点击发出 `select {days, total}` |
| 追踪商机 | `live-deal` | `deal` 为 `{id, client, topic, amount, stage}`。阶段编号从 0 开始，可用 `stages` 指定阶段名称数组 | 点击发出 `select {id}` |
| 查看或编辑日程 | `live-event` | 单条 `event`，或 `events` 数组配 `selectedId` | 发出 `open {action, id}`，操作有 `details`、`schedule`、`edit` |
| 按时间浏览回访 | `live-timeline` | 按时间排序的 `events` 和 `selectedId`。展示选中记录附近最多 4 条 | 点击发出 `select {id}`，新增发出 `open {action: "new"}` |
| 从月份下钻到当天 | `live-calendar` | `month` 用 `YYYY-MM`，`values` 从月初逐日排列，可以截至当日。金额用元，缺失与零金额须区分 | 点击发出 `select {date, amount}`，日期用 `YYYY-MM-DD` |

日程的时间按北京时间提供。`kind` 为 0、1、2、3 时分别表示视频会议、电话回访、上门拜访、合同跟进。跨日安排按业务日拆分。写操作由宿主系统处理。

```js
const events = [
  {id: "T1", client: "云杉科技", owner: "秦舟", title: "确认预算", kind: 1,
   date: "2026-12-01", start: "10:30", minutes: 30},
  {id: "T2", client: "轻舟软件", owner: "陈越", title: "验收演练", kind: 0,
   date: "2026-12-01", start: "14:00", minutes: 60}
]
const detail = mount("live-event", document.querySelector("#detail"), {
  events, selectedId: events[0].id, onEvent: handleScheduleAction
})
const timeline = mount("live-timeline", document.querySelector("#agenda"), {
  events, selectedId: events[0].id,
  onEvent(type, data) {
    if (type === "select") detail.update({selectedId: data.id})
    else handleScheduleAction(type, data)
  }
})
```

## 展示卡片

六种 `card-*` 卡片均支持 `label` 修改业务标题。默认显示与参考页相同的造型名称和用途，业务页面可用 `showTitle: false` 隐去这一行。

| 目标 | 原版 ID | 传入数据 | 交互 |
| --- | --- | --- | --- |
| 分派下一单 | `card-solid` | `jobs` 与 `fleet` 均为 `[{id, label}]` | 请求把首单交给首辆车，发出 `request {id, vehicle}` |
| 快速换车 | `card-cutout` | `fleet` 同上，`fleetSize` 为车辆总数，不能小于空闲数 | 轮换车辆，发出 `select {id}` |
| 控制照明 | `card-glow` | `value` 为 1 到 100 的亮度，`enabled` 表示开关，`note` 为说明 | 光晕随操作变化，发出 `change {value, enabled}` |
| 比较周、月收入 | `card-gradient` | `revenue` 为本周逐日和本月每五天的两组金额数组，单位为元。可传 `previous` 两个同期总额，`period` 默认 0 表示本周，1 表示本月 | 切换周期，发出 `change {period}` |
| 查看结算摘要 | `card-texture` | `amount` 为带币种的展示文本，`note` 为账单说明，`reference` 为可展示的编号 | 遮盖或显示金额、编号，发出 `change {hidden}`。遮盖只改变显示，敏感信息仍由服务端脱敏 |
| 查询逐时货量 | `card-integrated` | `values` 为 1 到 24 个逐时非负数，`startHour` 为首小时，`unit` 为单位 | 悬停预览，点击或左右键选定，发出 `select {index, time, value}` |
| 查看分类金额 | `dc-money` | `items` 为 `[{id, label, count, value, previous, note}]`。金额为元，笔数、上期金额可选。没有上期时可显示 `note`。用 `selectedId` 绑定选中组 | 点击发出 `select {id}`，据此筛选同范围明细 |
| 看业务量与峰值 | `dc-volume` | `daily` 为最多 31 天的非负数量，指定 `label`、`unit`、`icon`。会话场景改传 `hours`，最多 24 组 `[会话量, 平均等待分钟数]`。两者互斥 | 显示总量、对应粒度的峰值和微趋势 |
| 定位待办或异常队列 | `dc-flag` | `count` 为符合条件的记录数，`note` 说明口径，可传 `label`、`icon` 和 `actionLabel` | 点击发出 `select {count}`，由页面定位队列 |
| 看资源占用 | `dc-capacity` | 同时传入 `used` 和 `capacity`，容量大于零，已用量介于零和容量之间。可配 `label`、`icon`、`unit` | 直接显示比例和分段刻度 |
| 排查响应延迟 | `dc-wait` | `hours` 同上，分钟为非负整数，`startHour` 为首小时 | 按会话量加权计算平均值。切换时段发出 `select {index, time, count, minutes}` |
| 查看摘要并接手会话 | `dc-summary` | `cases` 为 `[{id, customer, label, age, note}]`，`age` 为等待时长文本。可传副标题 `subtitle` | 切换发出 `select {id}`，接手发出 `request {id, action: "claim"}` |

记录的 `id` 应在各自集合内稳定唯一。分派与接手接入真实列表时只发出请求，等待业务系统确认成功后再更新关联卡片。换车后将选中车辆移到分派卡 `fleet` 首位，接手后同步刷新 `cases` 和超时总数 `count`。

## 列表、图表和状态组合

以下三组保留参考页的成组布局。每个 ID 只挂载对应的四块内容。

### [业务列表](../assets/orbit.html?tool=widgets&item=widgets)

`widgets` 用 `data` 同时传入四组记录。商机按金额降序取前三条，其他列表按传入顺序取前三条。传入 `data` 后，未提供的列表显示空状态。

```js
const lists = mount("widgets", document.querySelector("#lists"), {
  data: {
    deals: [{id: 9, client: "云杉科技", owner: "陈越", stage: "方案确认", amount: 16800}],
    renewals: [{id: 23, client: "云杉科技", name: "周女士", date: "2026-12-06", note: "已回访"}],
    payments: [{id: "R-231", client: "云杉科技", plan: "专业版", type: "续费", amount: 4800}],
    visits: [{id: "V-8", client: "云杉科技", date: "2026-12-05", time: "10:30", title: "回访"}]
  },
  onEvent(type, data) {
    if (type === "select") openRecord(data.type, data.id)
    if (type === "open") openPage(data.view)
  }
})
```

`openRecord` 和 `openPage` 由业务页面实现。记录类型依次为 `lead`、`ticket`、`payment`、`visit`。到期记录有跟进备注 `note` 时表示已跟进。

### [回款图表组](../assets/orbit.html?tool=charts&item=chart-panels)

`chart-panels` 接受 `rows: [{day, amount, plan}]`、截止日 `asOf`（YYYY-MM-DD）、分组名称数组 `plans` 和默认周期 `days`（7、14 或 30）。可用渠道、部门、套餐等互斥分组。传非空且不重复的名称，`plan` 用 0 到 `plans.length-1` 的稳定下标。`colors` 可按相同顺序传十六进制颜色，`labels` 可覆盖 `trend, share, daily, contribution, overview`，传 `overview: ""` 隐藏概览入口。`day` 是相对截止日的整数偏移，当天为 0，昨天为 -1。金额单位为元且非负。为准确比较最近 30 天与之前 30 天的金额差额，请传入最近 60 天完整明细。按相邻等长周期计算差额，未入账日期按零计，总额为零时不推断占比。

切换周期发出 `change {days}`，选择套餐或日期分别发出 `select {days, plan}` 和 `select {days, day, date}`。点击回款概览发出 `open {view: "overview"}`。

### [反馈状态示例](../assets/orbit.html?tool=feedback&item=feedback)

`feedback` 用本地演示回款记录展示清空筛选、失败重试、校验单号与只读权限。重试使用模拟等待，只读控件仅演示呈现方式，业务系统需自行执行请求和权限检查。
