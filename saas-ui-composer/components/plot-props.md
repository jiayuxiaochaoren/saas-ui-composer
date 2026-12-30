# 趋势、占比、进度与排行

使用 [mount](README.md) 挂载，用 `update(patch)` 同步筛选结果，离开时调用 `destroy()`。传入当前范围的非负数值和唯一、稳定的业务键。数字 0 是有效键。图表和排行榜接受 `title`、`emptyLabel`，缺数据时不填充演示记录。

| 原件 | 传入字段 | 行为 |
| --- | --- | --- |
| `ui-trend` | `days: [{id, label, previousLabel}]`、`metrics: [{title, value, delta, direction, values, previous, format}]`、`selectedId` | 一个指标显示静态读数。多个指标可用 `index` 从 0 开始切换。`bars` 切到柱图，`compare` 显示上期。 |
| `ui-donut` | `items: [{id, label, value, color}]` | 按正值计算占比并降序排列，中心显示最大项。颜色随项传入，排序后仍保留原键。可用 `countLabel` 替换渠道数量说明。 |
| `ui-progress` | `{label, used, total, unit, precision}` | `precision` 默认 1 位。缺少分子或有效分母时显示已知值并隐藏轨道。超过目标时显示真实百分比，轨道最多填满。 |
| `ui-ranking` | `items: [{id, label, ...}]` 和 `metric: {field, label, unit?, format?, additive?, total?}` | 每行从 `field` 取非负数，同时用于降序、主读数和占比。`compact: true` 横排图卡，列表和横排都保留传入的全部记录。 |

趋势和排行放入已有面板时传 `placement: "inline"`，由宿主提供背景、外框和留白。宿主已有标题时加 `showTitle: false`。字号等见[外观参数](appearance.md)。排行有无图片均保留有效占比，窄栏会把占比移到读数下方。

趋势中的 `value` 是汇总值，支持已格式化的文本。`delta` 是带正负号的百分数，5 表示增长 5%。每项 `direction` 表示怎样评价变化。数值越高越好用 `"higher"`（默认），越低越好用 `"lower"`，只说明变化用 `"neutral"`。箭头按数值升降，持平时不画箭头。`values` 和 `previous` 与日期逐项对齐，缺测用 `null` 留出断点。没有等长可用的上期序列就隐藏对比。每项 `format(n)` 返回读数文本。

趋势可用 `labels` 覆盖 `current, previous, compare, mode, line, bars, plot, point`。`showToolbar: false` 移除图形切换和对比按钮，同时保留可见序列的文字图例。`showLegend: false` 移除静态图例。两项都关闭时，宿主负责解释序列，图中不留工具栏占位。`moreLabel` 用于标题旁的订单列表入口。

原件可用 `curve:"linear"` 直线连接相邻实测点，默认 `"smooth"`。传 `area:false` 去掉面积。两条线共用曲线规则，缺测不跨接。单指标的 `selectedReadout:"top"` 或 `"bottom"` 在图上方或下方常显已确认点的日期、数值与可比较的前期读数，替换静态汇总。`"host"` 由宿主在图外显示读数。省略则沿用汇总。多指标始终保留切换。选中日期与系列口径写清楚，已显示的数字无需再在旁栏重复。

联动明细时，`selectedId` 传 `days[].id`，同一组内转成字符串后须唯一。省略时初始指向末项，传 `null` 或当前范围外的键时清空选中。悬停、方向键、Home、End 只预览。点击、回车或空格确认后触发 `select`，退出预览后圆点回到已确认项。默认组件保留确认结果，宿主可随时 `update({selectedId})`。传 `controlled: true` 时由宿主确认后回写。

```js
const trend = mount("ui-trend", host, {
  title: "等待时长", days, metrics, selectedId: initialDay, controlled: true,
  labels: {plot: "等待时长，方向键预览，回车查看记录", point: "查看当天记录"},
  onEvent(type, {action, id}) {
    if (type === "select" && action === "day") showDay(id)
  }
})
function showDay(id) {
  trend.update({selectedId: id})
  showRecords(id)
}
```

核对首次挂载、键盘确认、移开并失焦、外部切换四种状态。趋势根节点的 `data-o-selected-id`、时间点 `[aria-current="true"]` 的 `data-value` 和明细区实际展示的键应一致。清空选择时前两个标记一起移除。缺测时间可查，但不补画数值圆点。

独立挂载四个指标时，趋势卡以组件净宽排版。700px 起为一行四列，521 至 699px 为两行两列，520px 及以下为单列。宽度处于小数像素时，以 520px 和 699px 的上限判断。对齐检查按每个可见行分组。相邻图表可共用 `--business-pad-block` 和 `--business-head-height`，两者默认分别为 20px 和 32px。日期标签用短日期，长文案放在逐点提示里。

当两张图在同一网格行并且需要同时对齐底边时，对两个宿主设置 `--business-fill-height:100%`。按可用高度调整 `--business-plot-min`。环图宽度达到 560px 后默认横排，需要在高卡中将图例置于环图下方时设置 `--business-donut-layout:flex`，用 `--business-donut-size` 控制直径。换行时撤掉等高条件，验收同时检查实际卡面的 `top` 和 `bottom`。

单指标排行示例

```js
mount("ui-ranking", host, {
  title: "全部款式销量", items: rows,
  metric: {field: "qty", label: "销量", unit: "件"},
  picture: id => productThumbnail(id),
  onEvent(type, detail) {
    if (type === "select") openDetail(detail.id)
  }
})
```

`items` 需要稳定且不重复的 `id` 与 `label`，也可提供 `sku` 和 `color`。指标可对应任意业务数值字段，`metric.format(n)` 格式化数字后附加 `unit`。指标缺测时显示横线并排在有效记录后。默认对完整集合求和，部分记录须传同范围、同单位的 `metric.total`。分母为零、无效或小于已知合计时隐藏占比。签收率等不可相加的指标传 `metric.additive: false`。有明确原因省略进度轨道可传 `showShare: false`。切换口径时用 `update({metric: 新指标})` 同步更换分母、单位和格式。单指标模式忽略旧金额、单价、订单数和渠道序列，避免把无关数值带进数量排行。

旧版双指标商品榜继续支持 `items: [{id, sku, label, color, price, amount, qty, orders, series}]` 和 `channels`、`colors`。环图及旧版榜的 `format(n)` 默认为人民币金额。旧版完整榜中 `sort: 1` 只改变顺序，金额与件数仍并列，`total` 和 `series` 表示金额。单按件数比较时请明确传上面的 `metric`。旧版可用 `labels` 覆盖 `guide, sort, amount, qty, qtyUnit, orderUnit, price, share, top, noSales, open`。紧凑版用 `moreLabel` 设置查看全部的文案，传空文本隐藏入口。

`onEvent(type, detail)` 中，`change` 返回 `{action, value}`，对应 `metric, bars, compare, sort`。`select` 返回 `{action, id}`，对应 `day, channel, product`。查看全部触发 `open {view}`，商品为 1，订单为 2。宿主沿用筛选条件和权限打开明细。趋势的 `contribution()` 与排行的 `picture(id)` 仅用于宿主生成的可信 HTML，普通字段和格式化结果按文本转义。
