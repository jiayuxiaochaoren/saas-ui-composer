# 数据展示与列表

业务页面负责查询、筛选、排序、权限和持久化。独立组件只接收当前范围的数据并发出事件。按需加载 `core.css` 和 `data.css` 或整库的 `style.css`，从 `data.mjs` 导入具名函数。每个实例独占一个宿主元素。用 `update(patch)` 局部更新，页面卸载时调用 `destroy()`。

| 任务 | 导出函数 | 传入字段与使用边界 |
| --- | --- | --- |
| 快读单一指标 | `metric` | `label, value, unit?, previous?, values?, id?`。`values` 是从早到晚的微趋势。基期为正时显示相对变化，零或负基期显示绝对差值。只在有下钻目标时给 `id`。 |
| 定位波动 | `trend` | `label, items, unit?, selected?, kind?, curve?`。每项可加 `previous` 和 `time`。默认直线连接，连续测量可选 `curve: "monotone"`，各期独立发生量可用 `kind: "bar"`。 |
| 同一单位比较对象 | `ranking` | `label, items, unit?, selected?`。调用方先确定分组、排序和并列规则，组件保持传入次序。负值按共同零点向左。 |
| 构成分析 | `distribution` | `label, items, unit?, selected?`。分类互斥且覆盖总体，优先 2 到 6 类。超过 6 类时先按业务规则归并或换排名。负值、缺失、总量为零时仅列原值。 |
| 核对当前页 | `dataTable` | `label, columns, rows, selected?, empty?`。列为 `{key,label,numeric?}`，只读取每行自有字段。把可识别的对象名称放第一列。窄屏逐行展开字段名。 |
| 翻页 | `pagination` | `total, page?, size?, sizes?, label?, controlled?`。总数为非负安全整数，页码从 1 开始。默认容量选项为 `[10,20,50]`，自定义 `size` 需包含在 `sizes` 中。总数为零时隐藏，越界回到有效页。 |

`items` 每项是 `{id, label, value}`。数值使用有限数字，缺测用 `null`，零是有效值。时间序列按时间升序放入，同一数组中任一点传入 `time` 就需全部传入严格递增的数字时间戳。真实间隔由 `time` 决定。对照值缺测时保留空档。悬停或方向键查看，Home、End 跳到首尾，单击、回车或空格确认有效点。轴上省略的字段在读数区完整展示。

各组件支持 `onEvent(type, detail)`。`select` 携带 `{id}`，缺少、重复、空白的键不触发下钻。用唯一字符串或数字作为稳定键，包括数值 `0`。`readOnly` 保留读值，`disabled` 禁止交互。页面更新关联组件时用 `selected` 回填选择，切换筛选范围时同步清除失效选择。

## 让明细和分页共用同一组条件

```js
import { dataTable, pagination } from "./data.mjs";

export function mountList(tableHost, pagerHost, columns, records, openDetail) {
  let size = 10;
  const table = dataTable(tableHost, {
    label: "订单明细", columns, rows: records.slice(0, size),
    onEvent(type, {id}) {
      if (type === "select") openDetail(id);
    }
  });
  const pager = pagination(pagerHost, {
    label: "订单", total: records.length, size,
    onEvent(type, next) {
      if (type !== "change") return;
      size = next.size;
      table.update({rows: records.slice(next.start, next.end), selected: null});
    }
  });
  return {
    replace(filteredAndSorted) {
      records = filteredAndSorted;
      pager.update({total: records.length, page: 1, size});
      table.update({rows: records.slice(0, size), selected: null});
    },
    destroy() {
      table.destroy();
      pager.destroy();
    }
  };
}
```

分页放在表格滚动区外。`change` 提供 `{page,size,start,end}`，`start` 从零开始，`end` 不含。容量改变时保留原页首条记录所在页。服务端已返回单页时将 `rows` 直接传给 `dataTable`，将筛选后的总数传给 `pagination`，使用 `controlled: true`。收到 `change` 后发起请求，忽略过期响应，在成功时同步更新 `rows` 和 `{page,size,total}`。失败保留原页并展示重试。翻页后的导出、合计、批量操作需要显式区分本页与全部匹配记录。
