# 趋势、占比、进度与排行

使用 [mount](README.md) 挂载，用 `update(patch)` 同步筛选结果，离开时调用 `destroy()`。传入当前范围的非负数值和唯一、稳定的业务键。数字 0 是有效键。图表和排行榜接受 `title`、`emptyLabel`，缺数据时不填充演示记录。

| 原件 | 传入字段 | 行为 |
| --- | --- | --- |
| `ui-trend` | `days: [{id, label, previousLabel}]`、`metrics: [{title, value, delta, values, previous, format}]` | `index` 从 0 开始选择指标，`bars` 切到柱图，`compare` 显示上期。左右键、Home 和 End 移动读数，回车确认日期。 |
| `ui-donut` | `items: [{id, label, value, color}]` | 按正值计算占比并降序排列，中心显示最大项。颜色随项传入，排序后仍保留原键。可用 `countLabel` 替换渠道数量说明。 |
| `ui-progress` | `{label, used, total, unit, precision}` | `precision` 默认 1 位。缺少分子或有效分母时显示已知值并隐藏轨道。超过目标时显示真实百分比，轨道最多填满。 |
| `ui-ranking` | `items: [{id, sku, label, color, price, amount, qty, orders, series}]` | 默认按金额降序，`sort: 1` 按数量降序。`compact: true` 显示热销横排。`channels`、`colors` 和各项 `series` 同序对应，缺少分渠道金额时显示整体金额占比。 |

趋势中的 `value` 是当前汇总值，支持已格式化的文本。`delta` 是带正负号的百分数，5 表示增长 5%。`values` 和 `previous` 与日期逐项对齐，缺测用 `null` 留出断点。没有等长可用的上期序列就隐藏对比。每项 `format(n)` 返回读数文本。可用 `labels` 覆盖 `current, previous, compare, mode, line, bars, plot, point`。可选的 `moreLabel` 打开订单列表。

环图和排行的 `format(n)` 默认显示人民币金额。排行传入完整集合时按全部金额合计，显示部分记录时需传完整范围的 `total`。签收率等不可相加的指标用 `showShare: false` 隐藏占比，只有一个排序字段时传 `showSort: false`。排行可用 `labels` 覆盖 `guide, sort, amount, qty, qtyUnit, orderUnit, price, share, top, noSales, open`。紧凑版用 `moreLabel` 设置查看全部的文案，传空文本隐藏入口。

`onEvent(type, detail)` 中，`change` 返回 `{action, value}`，对应 `metric, bars, compare, sort`。`select` 返回 `{action, id}`，对应 `day, channel, product`。查看全部触发 `open {view}`，商品为 1，订单为 2。宿主沿用筛选条件和权限打开明细。趋势的 `contribution()` 与排行的 `picture(id)` 仅用于宿主生成的可信 HTML，普通字段和格式化结果按文本转义。
