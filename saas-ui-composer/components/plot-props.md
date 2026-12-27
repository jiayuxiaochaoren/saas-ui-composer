# 趋势、占比、进度与排行

使用 [mount](README.md) 挂载，用 `update(patch)` 同步筛选结果，离开时调用 `destroy()`。传入当前范围的非负数值和唯一、稳定的业务键。数字 0 是有效键。图表和排行榜接受 `title`、`emptyLabel`，缺数据时不填充演示记录。

| 原件 | 传入字段 | 行为 |
| --- | --- | --- |
| `ui-trend` | `days: [{id, label, previousLabel}]`、`metrics: [{title, value, delta, values, previous, format}]` | `index` 从 0 开始选择指标，`bars` 切到柱图，`compare` 显示上期。左右键、Home 和 End 移动读数，回车确认日期。 |
| `ui-donut` | `items: [{id, label, value, color}]` | 按正值计算占比并降序排列，中心显示最大项。颜色随项传入，排序后仍保留原键。可用 `countLabel` 替换渠道数量说明。 |
| `ui-progress` | `{label, used, total, unit, precision}` | `precision` 默认 1 位。缺少分子或有效分母时显示已知值并隐藏轨道。超过目标时显示真实百分比，轨道最多填满。 |
| `ui-ranking` | `items: [{id, label, ...}]` 和 `metric: {field, label, unit?, format?, additive?, total?}` | 每行从 `field` 取非负数，同时用于降序、主读数和占比。`compact: true` 横排图卡，列表和横排都保留传入的全部记录。 |

趋势中的 `value` 是当前汇总值，支持已格式化的文本。`delta` 是带正负号的百分数，5 表示增长 5%。`values` 和 `previous` 与日期逐项对齐，缺测用 `null` 留出断点。没有等长可用的上期序列就隐藏对比。每项 `format(n)` 返回读数文本。可用 `labels` 覆盖 `current, previous, compare, mode, line, bars, plot, point`。可选的 `moreLabel` 打开订单列表。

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
