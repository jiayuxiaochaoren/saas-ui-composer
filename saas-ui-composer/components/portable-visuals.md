# 跨业务复用卡片、列表和图册

先看[按数据关系选型、字段映射和复核](transfer185.md)。下文详述基础六类。

同一原件可以保留视觉设计，换用当前业务的读数、单位、对象和操作。沿用旧接口时，仍由原场景的字段和交互规则驱动。传入 `content` 时，原件会在装载演示数据和行业专用交互前切换到通用渲染。空值或字段不完整会报错，调用方要保留原业务空态、错误提示和必要的替代视图。

## 缺少已有行业任务时

独立的只读区域可以直接声明角色集合。仅声明实际存在的区域。下面的档案、设备或商品可分别提供自己的字段名与图片。相同角色与能力应产生相同展示方案。页面任务和业务处理仍单独保留。

```js
const evidence = {
  schema: {
    assetTag: { role:"record", label:"资产号" },
    inspectionPhoto: { role:"preview", label:"外观照" },
    currentMass: { role:"metric", label:"净重", type:"number", unit:"kg" }
  },
  presentations: [
    {key:"archive", roles:["record","preview"]},
    {key:"net", roles:["metric"]}
  ],
  slots: {"display-archive": {events:["onOpen"]}}
};
```

把这份 evidence 放入业务简报，检查首轮的 display-archive 和 display-net。第二个位置只接收**一个已核定的值**，需要先明确所选对象，不能把多条明细相加。仅做单区试选时，也可直接调用 `library.match({task:"presentation",bindings:{value:"净重"},metricType:"number",unit:"kg"})`。以下各项沿用同一规则。

- 图册需要对象键与 preview，可加 title 和 stage。预警需要对象键与布尔型 alert。分组需要互斥的 group 与数值型 count。这三类都需明确只读定位事件 onOpen 或 navigate。
- 用量对照传 used 与 capacity，并声明同一单位。单值传数值型 metric、quantity 或 value 中的一项。按时间排列的简易序列再加 time 与粒度。独立序列仅适用于观察变化，跨期比较不能指定为简易序列。
- 缺字段、额外职责、写操作、对照或要求回执时，不能把这一部分充作完整方案。预警数保留所有可见异常，若其中有忙碌或禁用对象，整组跳转禁用。

## 跟随选型结果试接

在选型结果的 `plans` 中找到带 `portable` 的具体方案，使用该原件导出包中的 `bindContent`。传入**角色键**对应的已授权记录。保留原始键、原始数值和原图，导航由宿主办理。

```js
import { bindContent, mount } from "./index.mjs";

function showArchive(host, plan, samples, openSample) {
  // 这里采用匹配结果中的 res-cards:content，绑定角色为 record、title、preview。
  const rows = samples.map(x => ({
    record: x.inventoryCode,
    title: x.displayName,
    preview: x.originalImage,
    authorized: x.canView
  }));
  const props = bindContent(plan, rows, { open: openSample });
  return mount(plan.component, host, props);
}
```

筛选、范围、权限或数据变化时重新调用 `bindContent`，将返回值整体传给 `instance.update`。离开时调用 `instance.destroy()`。严格试接校验本次页面内实际绑定和已挂载的原件。复制对象、替换读数、把计划编号贴在手写的 HTML 上均不能证明完成了试接。宿主仍须核验权限以及点击后打开的记录。

| 形态 | 可用原件 | 数据要求和边界 |
| --- | --- | --- |
| `scalar` | `card-solid`、`card-cutout`、`card-texture` | 一个已核定的值。宿主保留币种、统计时点和口径。敏感金额、遮盖或揭示沿用专用视图。 |
| `flag` | `card-solid`、`card-glow` | 稳定对象键与布尔判定。异常按键去重，导航回传异常对象键数组。 |
| `scale` | `card-cutout`、`card-glow` | 同口径用量与正上限。零用量保留，超量单列异常。 |
| `series` | `card-integrated`、`card-gradient` | 按时间整理的 2–31 个非负观测值。首值区显示最后一次观测。对照、精确查值和来源操作仍由宿主补齐。 |
| `groups` | `widgets` | 带稳定键的互斥分组和非负整数计数，打开对应队列。 |
| `pictures` | `res-cards` | 对象键和真实图片，可补名称与状态。多个行操作、编辑或更复杂的字段组合保留业务表格。 |

`fit: "partial"` 的方案只覆盖相应的展示部分。主任务未满足时保留宿主的完整界面，不能用一张读数卡替代对照图、权限揭示或业务办理。

## 手工接入有更多字段的展示区

直接向 `mount(id, host, {content, readOnly, onEvent})` 传入以下结构，可以沿用自定义分组和动作。此方式不会生成自动试接凭据。

- 六张卡均接收 `{id?, label, value, unit?, note?, action?}`。`card-cutout` 和 `card-glow` 可增加 `capacity`，要求 `0 ≤ value ≤ capacity`。渐变卡与融合卡另需 `series: [{label, value}]`，手动展示允许 1–31 个非负观测，单点不代表趋势。
- `widgets` 接收 `{groups:[{id, label, rows, empty?}], empty?}`。行结构为 `{id, label, description?, value?, status?, action?}`。仅传可见数据，列表保留全部已提供的行。需要分页时由宿主传入同一页的数据和总数。
- `res-cards` 接收 `{label?, rows, empty?}`。每行有 `id`、`label`、`picture`，可附 `description`、`status`、`fields`、`dimensions` 和 `action`。属性与维度各用 `[{label, value}]`。图片可用 URL 或 `{src, alt?}`。等分拼图用 `{src, column, row, columns, rows, alt?}`，列和行从 0 开始。画面按可用宽度调整列数，保留完整单图，`density: "compact"` 适用于更密集的浏览。
- 组和行的键在同一列表中唯一，数字 0 有效。`authorized: false` 或 `visible: false` 排除对应内容。`disabled` 和 `busy` 禁止动作，宿主权限始终优先。图片只传可信的项目资源。
- 只读跳转使用 `action: {id, label, readOnly: true}`，触发 `onEvent("navigate", {id, value, group})`。`id` 为动作键，`value` 为对象键，`group` 仅分组列表提供。写入请求需显式 `authorized: true` 且上下文可写，触发 `request` 事件。组件不会代办写入或生成成功回执。未授权的写动作不出现。
