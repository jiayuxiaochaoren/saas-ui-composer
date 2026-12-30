# 搜索、筛选、表格与详情

这八个原件来自 SONO 的查询与详情流程。可在[组件参考](../assets/orbit.html?tool=library&item=ui-filters)查看演示。导出到其他项目后，由宿主提供记录、选项、状态含义和权限。没有记录时表格显示空态。

## 从列表查看一条记录

按[独立库接入方法](README.md)添加 `ui-table` 和 `ui-detail`，为列表和弹窗分别预留空容器。下面的 `rows` 是宿主已授权的当前页数据，每条含唯一编号 `code`、名称 `name` 和负责人 `owner`。

```js
import { mount } from "./orbit-ui/index.mjs"

function showRecords(rows) {
  let detail
  const table = mount("ui-table", document.querySelector("#records"), {
    label: "记录列表",
    rows,
    rowKey: "code",
    columns: [
      { label: "编号", key: "code", action: "open" },
      { label: "名称", key: "name" },
      { label: "负责人", key: "owner" }
    ],
    onEvent(type, { id }) {
      if (type !== "select") return
      const record = rows.find(row => String(row.code) === String(id))
      if (!record) return
      detail = mount("ui-detail", document.querySelector("#details"), {
        open: true,
        title: record.name,
        fields: [["编号", record.code], ["负责人", record.owner]]
      })
    }
  })
  return () => {
    detail?.destroy()
    table.destroy()
  }
}
```

将返回的清理函数用于列表离开或切换数据源。持续使用同一实例时可调用 `instance.update(patch)`，嵌套参数整体传回。筛选变化由宿主重置页码，返回详情时保留原查询和所在页。需要翻页时另接 `list-pagination`，服务端已分页的响应直接作为 `rows`。

## 参数和事件

下表中事件通过 `onEvent(type, detail)` 接收。也可监听冒泡的 `orbit:<type>`，任选一种。选项值在同一控件内需唯一，避免混用数字与同名字符串。

| ID | 参数 | 行为 |
| --- | --- | --- |
| `ui-search` | `id` 默认 `query`，另有 `label`、`placeholder`、`value` | 原生搜索框，输入时发出 `change {value}`。更新查询结果时保留输入焦点 |
| `ui-select` | `id`、`label`、`choices`、`value`。字符串选项从 0 编号，可改传 `{value,label,disabled?}` 数组。传 `all` 时前置一个值为 -1 的选项 | 原生单选，选择时发出 `change {value}`。没有选项时禁用 |
| `ui-segment` | `label`、`action`、`items`、`value`。每项含 `value`、`label`，可选 `icon` 和 `disabled` | 发出 `change {value}`。有图标时名称用作无障碍标签和悬停提示 |
| `ui-filters` | `search`、`select` 分别传上面两个输入控件的参数，按需省略。已应用条件传 `chips` 数组，每项含 `value`、`label` 和可选的 `ariaLabel`。重置文案传 `resetLabel`，空串隐藏 | `change {key,value}` 中的 `key` 是子控件的 `id`。移除条件发出 `clear {value}`，重置发出 `reset {}`。只清除本筛选条负责的条件 |
| `ui-table` | `label`、`rows`、`columns`、`rowKey`、`brief`、`empty`、`emptyAction`。详见下文 | 行内按钮与点选记录发出 `select {id,action}`。没有稳定键时省去该行的动作按钮 |
| `ui-status` | `stage` 为 0、1、2 时依次采用原件的三种状态配色，其他值使用中性色。`label` 显示实际状态 | 仅展示文字与状态点。业务状态码和配色的对应关系由宿主定义 |
| `ui-detail` | `title`、`titleStatus`、`item`、`fields`、`note`、`primary`。传 `open: true` 直接打开，否则从按钮进入 | 主动作发出 `request {action,value}`，关闭发出 `close {}`。关闭按钮与 Esc 均可退出 |
| `ui-feedback` | `text` 为回执文字，`duration` 以毫秒计，默认 3400，0 表示持续显示 | 使用 `role="status"` 提示，自动消失时发出 `dismiss {}`。无内容时传空串 |

## 自定义列与详情

- `mobileLabels:true, mobileLayout:"adaptive"` 在组件净宽大于 840px 时显示表格，561–840px 时每行按空间排列多列带标签字段，至多 560px 时转双列记录。`mobileLayout:"records"` 仅在最后一档重排。每列需有非空标签。使用 `kind:"entity", props:r=>({name:r.name,description:r.code})` 组合标识，`kind:"amount", key:"cost", format:{minimumFractionDigits:2}` 统一金额精度，`action:"open", text:r=>r.next` 逐行显示可用动作。
- 外部有可见的排序控件时传 `sortMode:"external", sort:{key:"cost",direction:"desc"}`。原件标注当前排序，隐藏表头排序按钮，允许按宽度重排。宿主按完整结果排序后再分页，向实例回写 `update({rows,sort})`，切换条件时重置页码。若保留表头排序，维持表格和局部横滚以保证排序可达。
- `rowKey` 默认取 `id`，也可传字段名或 `row => row.code`。使用稳定键，不能依赖排序后的行号。`brief: true` 只显示前六行，适合摘要。空态标题用 `empty` 修改，按需传 `emptyAction`。
- 每列用 `label` 作表头、`key` 读取字段、`text(row,index)` 格式化纯文字。`className` 同时作用于单元格和表头，`headerClass` 可单独覆盖表头样式，空表头用 `ariaLabel` 补名称。给标识列传 `action` 即生成键盘可达的按钮。
- `titleStatus` 和 `item.status` 都使用 `ui-status` 的参数。`item` 可传 `name`、`description` 和 `status`。`fields` 按 `[[名称,值],…]` 顺序显示，最后一项加重。缺值显示破折号。
- `primary` 与 `emptyAction` 均接受 `{action,value,label,disabled?}`。只浏览时省略 `primary`，保留打开、查看与关闭路径。写操作由宿主按当前权限和对象状态复核，收到成功回执后再更新列表与反馈。
- 普通文本与字段值会转义。只有 `column.renderHTML(row,index,{esc,icon,render})`、`item.pictureHTML()` 和 `bodyHTML()` 接受返回 HTML 的函数。仅传项目维护的可信代码，动态内容先转义。嵌套状态可用 `render("ui-status", {stage: row.stage, label: row.status})`。
