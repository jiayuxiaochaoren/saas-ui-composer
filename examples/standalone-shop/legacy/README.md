# 折页文具示例的旧版组件

仅用于保留[折页文具示例](../README.md)的兼容行为。新项目请查阅[当前组件库](../../../saas-ui-composer/components/README.md)，两代组件的名称和接口不同。

## 选组件

| 业务任务 | 可以直接用的组件 | 项目负责 |
| --- | --- | --- |
| [数据与图表](data.md) | `metric`、`trend`、`ranking`、`distribution`、`dataTable`、`pagination` | 口径、聚合、授权行、排序和分页查询 |
| [输入与操作](controls.md) | `period`、`multiSelect`、`segments`、`search`、`toggle`、`stepper`、`range`、`money`、`action`、`status`、`progress` | 选项、单位、校验、保存接口及失败恢复 |
| [行业与流程](workflows.md) | `routes`、`routeMap`、`slots`、`capacity`、`resources`、`location`、`occupancy`、`board`、`gantt`、`dependencies`、`workload`、`steps`、`receipt`、`timeline`、`objects` | 关联键、位置坐标、时间和容量、冲突检查及审批 |
| 卡片与反馈 | `summaryCard`、`allocation`、`batch`、`feedback` | 金额单位、批量选择范围、权限、重试与提交 |

## 两种接入方式

**目标项目只取所需模块。** 在目标项目目录运行以下命令。若工具放在别处，替换第一行路径。`plan` 只读简报，`add` 按数据、控件、业务流程、卡片四组复制所需源码和样式，入口只导出已选组件。已有组件目录再次添加会保留已选项。遇到项目自行改过的同名文件会停止，先在临时目录生成并核对差异。文件清单为 `orbit-ui.json`，不要手改。切勿把输出指向其他项目的共用源码目录。

```sh
LIB="/path/to/saas-ui-composer/examples/standalone-shop/legacy/library.cjs"
node "$LIB" list
node "$LIB" inspect data-table
node "$LIB" plan --brief brief.json
node "$LIB" add trend period data-table pagination --out src/orbit-ui
# 整个建议清单都适用时，可改用下行
node "$LIB" add --brief brief.json --out src/orbit-ui
```

**项目共享完整库。** 也可整体复制这个目录或在工作区本地引用 `@orbit/local-ui`，入口 `index.mjs` 和 `style.css`。只做页面集成时无需包管理器。无构建工具时使用 `<link rel="stylesheet" href="./orbit-ui/style.css">` 和 `<script type="module">`，通过本地 HTTP 服务访问。已有打包工具可在入口单次导入 CSS。

```js
import { trend, dataTable, pagination } from "./orbit-ui/index.mjs";
import "./orbit-ui/style.css";

// 页面提供独立的宿主元素以及已有查询。汇总点和明细行各有自己的键。
export function mountOrders(host, query, onChange, openOrder) {
  const plot = trend(host.plot, {
    label: query.label, items: query.days, selected: query.day,
    onEvent(type, {id}) {
      if (type === "select") onChange({day: id, page: 1});
    }
  });
  const table = dataTable(host.table, {
    label: "订单", columns: query.columns, rows: query.rows,
    onEvent(type, {id}) { if (type === "select") openOrder(id); }
  });
  const pager = pagination(host.pager, {
    total: query.total, page: query.page, size: query.size, controlled: true,
    onEvent(type, {page, size}) {
      if (type === "change") onChange({page, size});
    }
  });
  return {
    update(next) {
      plot.update({items: next.days, selected: next.day});
      table.update({rows: next.rows, selected: next.orderId ?? null});
      pager.update({total: next.total, page: next.page, size: next.size});
    },
    destroy() { plot.destroy(); table.destroy(); pager.destroy(); }
  };
}
```

## 统一接口

- `catalog` 包含 ID、导出名、参数、事件和参考位置。`mount("data-table", element, props)` 与 `dataTable(element, props)` 等价。`switch` 的导出名为 `toggle`。按 ID 查找时只接受注册项。
- 每个实例独占一个空元素，会替换内部子节点。`update(patch)` 浅合并并重绘。请传完整的数组，清理旧选择时显式传 `selected: null`。`destroy()` 取消本组件的监听、延迟任务和可取消请求。重新挂载同一元素自动销毁旧实例。
- 监听 `onEvent(type, detail)` 或冒泡的 `orbit:select`、`orbit:change` 等事件，二选一。只读业务仍允许搜索、翻页及查看。写控件使用 `readOnly` 或直接移除。`disabled` 暂停整块交互。写入前由宿主核验权限，复核请求不能直接提交。行选择和图表悬停不会替你写接口。
- React 在客户端 `useEffect` 中挂载到空的 ref，返回销毁函数。另一个 effect 将新数据和最新回调传入 `update`。Vue 可在 `onMounted`、`watch` 和 `onBeforeUnmount` 中完成对应操作。服务端可以导入模块，挂载需要浏览器 DOM。
- 组件样式局限在 `.ocu` 下。可在业务容器映射 `--ink`、`--muted`、`--surface`、`--soft`、`--line`、`--accent`、`--on-accent`、`--tint`、`--chart-2-ink`、`--danger-ink` 等变量。`style` 可传 `minimal`、`soft`、`industrial`、`immersive`、`workstation`、`spatial`，控制间距和造型。明暗、品牌色由项目色板决定。
- `summaryCard` 用 `label/value/unit/note` 表达单个摘要，`variant` 支持 `plain/solid/cutout`，有 `id/action` 才派发 `select`。`allocation` 使用同币种和同单位的安全整数，传 `budget`、`unit` 和 `items[{id,label,allocated,committed}]`，只核对分配和超额。`batch` 对 `ids` 及 `actions` 派发 `request` 或 `clear`，项目处理确认、部分失败与重查。`feedback` 的 `state` 可用 `loading/empty/error/denied`，只有空态与错误态提供可选 `action`。
