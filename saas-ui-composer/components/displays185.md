# 跨场景数据展示

先确定用户是在看某个时刻、累计量、当前阶段、事件还是一段时间内的分组构成。原件名称保留兼容性。下表中的 `content` 接口接受宿主给出的标题 `label`、单位 `unit` 和真实数据。显式传入空数组时展示空态。旧接口继续按原有契约工作。

## 读数与记录

| 原件 | 还需提供的字段 | 使用范围与交互 |
| --- | --- | --- |
| `live-income`、`dc-volume` | `series[].label/value` | 1–31 个按顺序排列的非负同单位、可累计读数。一个显示曲线和可选的上期总量 `previous` 对比，另一个显示峰值。只有一点时不能推断趋势。 |
| `dc-wait` | `series[].label/value` | 1–31 个非负读数。默认显示最后一点，点阵切换只影响本地读数。可用于不可相加的指标。 |
| `dc-capacity` | `value, capacity` | 容量为正，实际值在零与容量之间，不能用来掩盖超额。 |
| `dc-flag` | `id, value` | 非负整数计数，支持 `note` 与单对象导航。 |
| `dc-money` | `rows[].id/label/value` | 同一单位的非负分组读数。可给每组独立导航、上期读数或备注。 |
| `live-deal` | `id, title, value, stages, stage` | 单对象、非负读数、非空阶段名称数组、从 0 开始的当前下标。打开当前对象，不能点击阶段推进流程。 |
| `live-calendar` | `month, values` | 月份采用 YYYY-MM。从 1 日起连续提供非负值，不超过该月天数。按天打开，回传完整 YYYY-MM-DD。缺报日不能补零。 |
| `live-event`、`live-timeline` | `rows[].id/title/time` | 详情最多一条，时间线展示全部授权记录。时间用展示文本，ISO 日期可显示日历页。可选 `status, owner, description` 和单行导航。 |
| `dc-summary` | `rows[].id/title` | 队列按输入顺序展示，可选 `time, owner, status, description` 和单行导航。选中时显示该条说明。 |
| `motion-revenue` | `asOf, span, rows[].id/title/time/group/value` | 截止日与明细时间用 YYYY-MM-DD。连续 7、14 或 30 天及等长上期，1–6 个互斥分组，非负同单位可累计值。切换组别和日期联动统计，只能打开当前过滤结果中的明细。 |

宿主需保证两期数据完整。日汇总中无业务发生才能按零处理。缺报、混币种、同一记录在多个分组、被分页截断、只有占比或平均值时，应改选能表达真实口径的展示。点阵、月历和阶段展示的读数无币种假设。负数、区间和跨月日历另选适合的视图。

## 权限和导航

用 `readOnly: true` 挂载。每个可打开的对象给出 `action: {id: "open", label: "查看", readOnly: true}`，月历用顶层 `content.action`。宿主从 `onEvent("navigate", {id, value})` 取得操作名和原始对象键。数字 0 有效，键按字符串表示去重。宿主须先限制数据范围，结合 `authorized`、`visible` 和 `disabled` 控制入口。隐藏或失权记录不能参与汇总。没有操作时仍显示内容。上述视图不会执行审批、写库或设备控制。

```js
mount("live-timeline", container, {
  readOnly: true,
  content: {
    label: "到馆交接",
    rows: authorizedTransfers.map(t => ({
      id: t.transferNo, title: t.branch, time: t.arrival,
      description: t.shelf, status: t.state,
      action: t.canInspect ? {id: "open", label: "查看", readOnly: true} : null
    }))
  },
  onEvent(type, event) {
    if (type === "navigate" && event.id === "open") showTransfer(event.value)
  }
})
```

`motion-space` 的三处平面图控制与 `motion-cash` 的同月预算分配保持[专用约束](original-domain.md)。使用实测值与授权操作，不能用普通数列冒充可控设备或预算科目。

## 需要分组图表时

图表组和趋势对照保留原接口。将非空纯文本 `unit` 和业务 `title` 传给顶层属性，同时提供截止日 `asOf`、观察天数 `days`、互斥分组名称数组 `plans`、已授权的 `rows`。每条记录用 `id` 保留真实键，`amount` 传非负同单位读数，`day` 为相对截止日的整数偏移（当天为 0），`plan` 为从 0 开始的组下标。带这些参数的只读模式允许查看、筛选与下钻。名称中的回款、套餐等历史文案不会进入界面。

- `chart-panels` 需要至少一组，周期为 7、14 或 30 天，数据覆盖本期及上期。可向下切换至较短周期，`change` 返回天数，`select` 返回日期或分组下标。无记录的天按零处理。
- `chart-quality` 需要三组，周期为 14 或 60 天。第一组单列对照，缺报日断线且不计入平均值。日均和相对日均差值保留两位小数。按住 Shift 与方向键选区间，按回车触发 `select` 并返回真实记录键数组 `ids`、显示区间 `date` 和缺报天数 `missing`。有零值记录和没有记录含义不同。

## 两个同单位计量控件

`pk-aspect` 接受同量程的两个正尺寸。顶层 `value` 传二元数值，`content` 提供标题、两个不同的轴名、单位、正数下限和上限，`step` 默认为 1。指定 `ratio` 后初值必须符合比例，联动时两边都要落在以 `min` 为起点的刻度上。不能对其中一边强行取整。未指定比例时，可用 `locked: false` 初始解锁，也可由用户切换是否锁定当前比值。合法更改发出 `change`，回传 `value` 和 `locked`。非法输入只提示，失焦恢复上次合法数值。只读、忙碌或禁用时不能更改。

`pk-storage` 的 `content` 模式只显示同单位读数、上限、比例和余量。可以用 `content.max` 表示上限，也可以用顶层 `value` 传实际量。上限必须为正，实际量须在零到上限之间。无单位换算、缓存清理或写入回调。两件原件不传 `content` 时保留[像素与存储换算接口](original-inputs.md)。

```js
mount("pk-aspect", dimensions, {
  value: [1500, 1000],
  content: {label: "检修面板", axes: ["长", "宽"], unit: "毫米", min: 1, max: 15000, ratio: [3, 2]}
})
mount("pk-storage", capacity, {
  readOnly: true,
  content: {label: "书架已占用", unit: "册", value: 30, capacity: 50}
})
```
