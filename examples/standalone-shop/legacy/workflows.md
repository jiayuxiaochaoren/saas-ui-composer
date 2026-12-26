# 行业与流程组件

从 `workflows.mjs` 导入具名函数。按顺序加载 `core.css`、`workflows.css`，也可直接加载整库的 `style.css`。每个组件挂到独立容器，展示当前授权范围内的记录。宿主负责查询、过滤、分页、排序、脱敏及一切业务写入。大列表先缩小范围，再传当前批次，跨页比较使用同口径的汇总数据。

## 选择与联动

- `items` 每项至少有 `id` 和 `label`。使用唯一的非空字符串或有限数字作为稳定键，数字 `0` 有效。键缺失或重复时保留文字并禁用选择。`selected` 与关联 ID 均保留类型。`empty` 可替换空态文案。
- `status` 传业务状态文字。`tone` 可选 `accent`、`success`、`warning` 或 `danger`，默认中性。展示数量用有限非负数，同一组件内单位一致，缺测传 `null`。`unit` 是单位文字。
- 单击或使用 Tab、回车、空格选择。`onEvent("select", {id})` 和冒泡的 `orbit:select` 提供相同信息，任选一种监听。`readOnly` 允许本地查看，停止对外发事件。`disabled` 禁用交互。单项可设 `disabled`。
- 用 `update({items, selected})` 同步数据与选择。切换业务范围后清除旧选项。必须有主对象的视图默认展示首个有效对象。页面卸载调用 `destroy()`。示例数据只在 Orbit 展示页提供，正式页面使用真实数据。
- 点击线路、床位、任务或回执只切换查看对象。派单、转床、改期、重试或发送需由业务页另行校验权限、最新状态和用户确认。

| 任务 | 导出函数 | 关键字段与边界 |
| --- | --- | --- |
| 比较往返 | `routes` | `from, to` 用端点名称，`outbound, inbound` 用同单位运量，只展示有数值的方向。传 `direction`，事件附带同名字段。 |
| 定位线路 | `routeMap` | `stations[{id,label,x,y}]` 为统一坐标系，北向为正。`from, to` 引用站点 ID。直线只示意端点，缺坐标查清单。与方向卡联动时按选中方向交换起终点。 |
| 比较时段 | `slots` | `label, value, note?` 按时间顺序传各时段合计。只比较同一站点、方向与单位。 |
| 核对容量 | `capacity` | `capacity` 为上限。`available` 传当前可用量。核对不可拆分任务时，`available` 改传布尔并给出顶层 `demand`，逐项对照单件需求和上限。 |
| 逐级定位 | `location` | `levels` 是层级标题数组，`path` 是对应路径的文字数组，末级对象用 `id, label`。父级变化时选有效子项，事件附带 `path`。 |
| 查看分布 | `resources` | `group, position?, status, note?` 按传入顺序分组显示。`glyph: "bed"` 用于床位，`compact: true` 用于紧凑核对。只使用真实位置。 |
| 查看周转 | `occupancy` | `start, end` 与顶层 `now` 同为单一时区的 `YYYY-MM-DDTHH:mm`。不含结束时刻。`estimated: true` 显示预计标识与斜纹，不计入当前可用量。 |
| 查看步骤 | `steps` | `tool, ms, status` 由同一执行记录按顺序提供。耗时单位为毫秒。 |
| 核对证据 | `receipt` | `input, output` 为已脱敏纯文本，`tab` 传 `input` 或 `output`，事件附带 `tab`。无记录时保留未知状态。 |
| 按阶段推进 | `board` | `columns[{id,label}]` 定义阶段，任务 `column` 指向阶段 ID，`owner, note?, status?` 展示归属和阻塞。未知列单列。 |
| 比较排期 | `gantt` | `start, end` 用 `YYYY-MM-DD`，含首尾日期。缺失或逆序条目仅列文字。 |
| 追溯依赖 | `dependencies` | `dependsOn` 为直接前置 ID 数组，`[]` 表示已确认无前置。显示当前集合中的直接后续，标记自引用和缺失键，不推算传递依赖。 |
| 核对负载 | `workload` | `columns[{id,label}]` 定义时段，各行 `values` 按列顺序传入，`limit` 为该成员每个时段的上限。`column` 指定时段 ID，事件附带 `column`。无上限时仅显示实际量。 |
| 复核记录 | `timeline` | `time, owner?, note?, status?` 用于跟进与审计。传入前按业务时间排序。 |
| 主从选择 | `objects` | `initials?, note?, status?` 帮助分辨同名对象。只检索当前传入项，需要跨页检索时交由宿主查询。 |

## 同一执行记录的步骤与回执

```js
import { steps, receipt } from "./workflows.mjs";

export function showRun(stepHost, receiptHost, run) {
  const items = run.steps.map(({ id, name, tool, ms, status, safeInput, safeOutput }) => ({
    id, label: name, tool, ms, status, input: safeInput, output: safeOutput
  }));
  const selected = items[0]?.id;
  const trace = steps(stepHost, {
    items, selected,
    onEvent(type, {id}) {
      if (type === "select") detail.update({selected: id});
    }
  });
  const detail = receipt(receiptHost, {
    items, selected,
    onEvent(type, {id}) {
      if (type === "select") trace.update({selected: id});
    }
  });
  return () => {
    trace.destroy();
    detail.destroy();
  };
}
```

同理，`board`、`gantt`、`dependencies` 可共享任务 ID。`workload` 使用成员 ID 和时段 ID，宿主需查询对应任务集合后再更新看板。
