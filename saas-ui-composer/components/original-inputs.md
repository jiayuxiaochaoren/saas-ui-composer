# Orbit 原版输入与操作组件

先在[组件参考](../assets/orbit.html?tool=library)确认造型和行为，再从 `components/index.mjs` 按原 ID 挂载。每个实例只创建选中的一个组件，包含原有图标、图形、控件和交互。已有标题时可传 `showTitle: false`。不传业务参数时显示 Orbit 样例。表中保留固定内容的示例仅适合对应场景，接入前核对文案、单位和数据来源。

```js
import { mount } from "./components/index.mjs"

const dates = mount("ck-period", document.querySelector("#billing-dates"), {
  label: "账单日期",
  value: ["2028-02-29", "2028-03-06"],
  min: "2028-01-01",
  max: "2028-03-31",
  presets: [7, 14, 30],
  onEvent(type, detail) {
    if (type === "change") filterBills(detail.value)
  }
})

const sync = mount("tk-sync", document.querySelector("#sync"), {
  label: "自动同步账单",
  description: "每天 08:00",
  value: false,
  save: ({ value, signal }) => saveSyncPreference(value, { signal })
})

// 宿主主动更换查询范围时调用 update。离开页面时分别调用 dates.destroy() 和 sync.destroy()。
dates.update({ value: ["2028-03-01", "2028-03-15"] })
```

`filterBills` 和 `saveSyncPreference` 由宿主实现。`onEvent(type, detail)` 可接收 `change`，新值位于 `detail.value`。宿主也可监听 `orbit:change`，两者选一。业务方负责校验、权限和持久化。`update` 依据传入参数重新挂载，请将需保留的值一并传回。`destroy` 释放事件、定时器和未完成的回执。

## 日期、选项和排程

| ID | 使用场景与参数 | 提交值 |
| --- | --- | --- |
| `ck-period` | 日期范围。`label` 是业务名称，`min`、`max` 和 `value` 中的日期使用 `YYYY-MM-DD`。`presets` 按天数设置，截止日取 `max` | 起止日期数组，含首尾，另有 `days`。选择快捷项或应用后才提交 |
| `ck-tags` | 搜索多选。`label`、`placeholder`、`options: [{id,label,disabled?}]`、`value`、`max`。ID 使用唯一的数字或非空字符串 | 所选 ID 数组，另有本次操作的 `id` 和 `selected` |
| `ck-repeat` | 每周重复。`asOf` 是排期参照日，示例在北京时间 09:00 发送 | 周一到周日对应 1 到 7，返回数字数组 |
| `ck-quiet` | 跨日免打扰。每 15 分钟一个刻度，起止相同表示关闭 | 如 `["22:00","07:00"]` |
| `ck-team` | 组织树。`label` 是组名，`members: [{id,label,note?}]` 是成员 | 所选 ID 数组，可恢复上次选择 |
| `ck-area` | 三级地址。`areas` 按省、市、区县数组嵌套 | 已选名称数组，上级变更时清空下级 |
| `ck-book` | 会议室预约。`asOf` 起连续三天，09:00 到 12:00 每半小时一格。`busy` 是每天的占用下标数组，如 `[[1,3],[],[0]]` | 日期和起始时间数组，换日未选时段返回 `[日期,null]` |
| `ck-price` | 套餐试算。`seats` 是人数，`annual` 控制年付。示例按预设三档单价计算 | 套餐下标 0 到 2，另有 `annual` 和 `total` |

## 精细输入

| ID | 使用场景与参数 | 提交值 |
| --- | --- | --- |
| `pk-quantity` | 步进器。传 `label`、`min`、`max`、`step`、`unit`，需要试算时补 `unitPrice` 和 `totalLabel` | 数量，另有 `total`。无单价时合计为 `null` |
| `pk-price` | 双端区间。`min`、`max`、`step`、`gapSteps`、`unit`、`bins`、`countUnit`。要展示原版分布柱，传实际的等宽区间计数数组。建议每个步长对应一格 | 上下限数组。拖动松开、键盘调整或重置后提交。仅当选择与区间边界对齐时提供计数 |
| `pk-money` | 含税金额。`label`、`symbol`、`taxRate`，税率按百分数传入。`min`、`max` 和 `value` 均用整数分，整数部分最多八位 | 回车或失焦后提交整数分，另有税额 `tax`。业务输入清空后均为 `null` |
| `pk-aspect` | 导出尺寸。`value` 为宽高，单边 1 至 8192 像素。`locked` 控制比例锁 | 宽高数组，另有 `locked` |
| `pk-storage` | 容量换算。已用量 `value`、总量 `max`、缓存 `cache` 用 MiB，`unit` 为 MiB 或 GiB | 已用 MiB，另有显示单位 `unit` 和剩余缓存 `cache` |
| `pk-rating` | 五星评分。`label` 和 `value` | 0 到 5，0 表示未评价 |
| `pk-shortcut` | 录制快捷键。`value` 传按键名数组 | 按键名数组，由宿主注册实际快捷键 |
| `pk-code` | 六格输入，仅供演示交互 | 不上报验证码。正式验证应对接项目认证流程 |

## 触控与反馈

| ID | 使用场景与参数 | 提交值 |
| --- | --- | --- |
| `tk-sync` | 保存回执。传 `label`、`description`、布尔 `value` 和 `save({value,signal})`。业务保存失败时让 Promise 拒绝，组件回退并提供重试。传业务参数但省略 `save` 时只更新本地 | 成功提交布尔值，失败发出 `error`，包含原值 `value` 及尝试值 `attempted` |
| `tk-focus`、`tk-hold` | 专注开关、长按确认。可传 `label` 与布尔 `value` | 长按在松开后提交，也支持点按和键盘二次确认。受控参数见下文 |
| `tk-linked` | 联动开关。`label`、`value` 和两个下级开关状态 `children` | 总开关布尔值，另有 `children` 数组 |
| `tk-steps`、`tk-deps` | 三态交接、导出依赖 | 分别为三个或两个布尔值的数组 |
| `tk-cap` | 通知渠道。邮件、短信、站内信最多选两项 | 渠道名称数组 |
| `tk-tier`、`tk-tools` | 日志留存、提前提醒 | 留存 1、7、14、30、90 天，提醒 1、3、7 天 |
| `tk-wave`、`tk-split` | 演示音频位置、海报对比 | 秒数 0 至 120，或原图占比 0 至 100 |
| `tk-vote` | 需求投票。`label`、他人票数 `base`、本人票数 `value` 和个人上限 `max` | 本人票数，另有总票数 `total` |

## 操作流程

| ID | 使用场景与参数 | 提交值 |
| --- | --- | --- |
| `fk-reorder` | 队列排序。`label`、`items: [{id,label}]`，支持拖动、键盘和按钮 | 排序后的 ID 数组 |
| `fk-team` | 选择复核人。`label`、`members: [{id,label}]`、已选 `value` | 应用时提交 ID 数组 |
| `fk-archive` | 可撤销归档。`label`、`description` 和布尔 `value` | 是否已归档 |
| `fk-guard` | 二次确认开关。`label` 与布尔 `value` | 默认开启需要确认，两种方向均需确认时传 `requestOnly: true` |
| `fk-privacy` | 金额隐私。`label` 和 `data` 金额数组，`value` 表示是否隐藏 | 是否隐藏。该功能只控制显示，应仅传有权查看的数据 |
| `fk-rename` | 行内重命名。`value` 为名称数组 | 更新后的名称数组，另有 `index` |
| `fk-inbox` | 分组消息或待办入口。`groups: [{id,label,count,disabled?}]` 传稳定键、名称和非负整数。空列表用 `emptyLabel` | 默认 `change {ids, value, unread}`，`value` 是同序已读布尔值。传 `inboxMode: "queue"` 时仅发出 `select {id,count}`，保留零条入口，关闭已读操作 |
| `fk-version` | 图表样式撤销与重做 | 柱状、折线、面积对应 0 到 2，另有 `revision` |

`fk-guard` 和 `tk-hold` 可用相同参数接入有明确授权的二值操作。实际提交时设置 `requestOnly: true`，确认后收到 `request {value}`，原值保留，保存成功才调用 `update({value})`。取消和 Esc 不提交。`labels.on`、`off` 表示当前状态，`enable`、`disable` 表示下一步动作。`confirm` 可指定按钮文字，`description` 用于说明确认的影响。只在真实业务支持切换时提供相反方向的操作。不可逆操作成功后应禁用或移除入口。

```js
const props = {
  label: "自动分配", value: false, requestOnly: true,
  labels: {on: "已启用", off: "已停用", enable: "启用", disable: "停用",
    description: "仅影响后续新建的工单"}
}
```

## 加载指示器与骨架屏

使用[加载与进度](../assets/orbit.html?tool=loading)中的原始动效。首次打开列表时使用 `ld-skeleton` 预留内容位置。刷新已有列表时保留原值，在刷新按钮的独立插槽内挂载 `ld-spinner`。请求结束后销毁对应实例。两个组件只显示宿主提供的等待状态，不会模拟请求、计时或生成业务记录。

```js
const loading = mount("ld-spinner", document.querySelector("#refresh-icon"), {
  type: "spokes", size: 16, label: "正在刷新账单"
})
try {
  await refreshBills()
} finally {
  loading.destroy()
}
```

| ID | 选型与参数 |
| --- | --- |
| `ld-spinner` | `type` 可用 `spin` 环形旋转、`spokes` 刻度转轮、`dots` 跳动圆点、`line` 往返进度条、`equalizer` 脉冲波形、`pixels` 点阵扫描、`orbit` 双星轨迹、`scan` 逐行扫描。`size` 为像素尺寸，往返进度条按长度设置 |
| `ld-skeleton` | 默认 `type: "list"` 复用三行回款列表骨架，`rows` 指定 1 到 100 行，`size` 为最小行高。也可选 `line`、`avatar`、`block`，`size` 为占位高度或头像直径 |

`label` 用于读屏提示。动画会遵循系统减少动态效果的偏好，也可通过 `motion: false` 主动暂停。分片续传、失败项重试、阶段进度、流式摘要、趋势刷新和按需加载六项保留原版演示任务，接入实际请求请使用上面的状态组件。
