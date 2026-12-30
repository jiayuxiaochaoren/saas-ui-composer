# Orbit 组件参考原件

见[独立设计](../references/independent.md)。

[按关系选型与跨业务接入](transfer185.md) · [跨业务卡片与图册](portable-visuals.md) · [对象详情、操作区与集合](portable-detail.md) · [同排面板与布局验收](../references/page-quality.md)

[组件参考](../assets/orbit.html?tool=library)负责展示。这里的 ES 模块使用同一份组件模板、图形、样式和交互。在另一个网站上运行只需本目录或按需导出的文件，无须加载 Orbit 页面、访问网络或安装前端框架。

## 在项目中使用

按业务需要[选用原件](../references/region-reuse.md)。确认、快速编辑、全局搜索、详情、复杂编辑和批量处理可直接引用 [business-dialog.mjs](business-dialog.mjs)，按[业务弹框](../references/business-dialog.md)接入。这个容器独立于清单导出，单独复制到工程，内层挂载的原件按实际位置统计。

在目标项目目录执行。已有页面先查看项目现有封装和 `orbit-ui.json`。可先按需求查找，也可以直接指定原版 ID。

```sh
LIB="$HOME/.codex/skills/saas-ui-composer/scripts/library.js"
node "$LIB" list
node "$LIB" capabilities
node "$LIB" inspect pk-price
node "$LIB" add pk-price ck-period list-pagination --out ./src/orbit-ui
```

`add --brief brief.json --out ./src/orbit-ui` 会导出简报匹配的条目。`add` 按原组件组携带共用代码，只导出所选条目。重复添加会合并已有选择，碰到目标文件被修改会停止。旧版简化实现与本包接口不同，升级时请生成到新目录并迁移调用方。可在浏览器项目中直接使用，服务端渲染项目在客户端挂载，框架组件在离开页面时清理。

```js
import { pkPrice, mount } from "./orbit-ui/index.mjs"

const range = pkPrice(document.querySelector("#price"), {
  title: "商品价格区间",
  min: 0, max: 1200, step: 100, value: [200, 900],
  bins: [1, 3, 7, 15, 11, 8, 10, 17, 4, 6, 4, 2],
  theme: "ink",
  onEvent(type, detail) {
    if (type === "change") console.log(detail.value)
  }
})
const pager = mount("list-pagination", document.querySelector("#pages"), {
  total: 127, size: 10, page: 1, placement: "standalone",
  onEvent(type, {start, end}) {
    if (type === "change") console.log(start, end)
  }
})
// 数据源改变后
pager.update({ total: 27, page: 1 })
// 页面退出时
range.destroy()
pager.destroy()
```

- `mount(id, host, props)` 与 `exportName(host, props)` 使用同一个实现。`host` 为专用空容器。再次挂载会先销毁旧实例。`update(patch)` 合并参数，重建实例内部视图，需保留的选中键和值由宿主传回。及时调用 `destroy()` 释放计时器和监听。
- 样式随组件加载，在 Shadow DOM 内隔离。默认沿用宿主色值，缺失时按明暗回退到白透黑或黑透白。显式指定 `theme: "ink"`、`"glass"` 或 `"commerce"` 可对照原主题。`tokens` 的键不带 `--`。传 `surfaceWidth` 可按参考页内容区的宽度复现控件外距。普通网格控件支持 `title`、`showTitle: false`。保留组件原有的留白、边框、阴影和图形，避免给成品卡片再加一层卡片。
- `onEvent(type, detail)` 和冒泡的 `orbit:<type>` 事件任选一个。`disabled` 锁定整个挂载区域。`readOnly` 保留详情开关、普通表格与阶段看板的记录选择等已声明的浏览操作。各原件支持范围见接口说明和[只读导航](../references/navigation186.md)。只读页面仍需查询或下钻时保留浏览，按服务端权限屏蔽写操作。确认、提交、回滚、路由与远端数据由宿主负责。
- 不传数据时可看到原始演示。业务使用应明确传真实值或空态，避免把模拟记录当成正式数据。`inspect` 的 `usage: reference` 表示原样保留了固定流程或文案，仅供体验，编排时不会自动接入。这类条目包括报价操作与标签、登录、文件导入、批量处理、任务进度演示、验证码和反馈状态。`actions`、`access` 等是整组体验。模板与布局导航仍在 Orbit。

## 挂载环境与原件保真

| 参数 | 选择依据 |
| --- | --- |
| `placement: "standalone"` | 独立区域。分页卡外框由宿主绘制，原件内部去掉顶线。凹角卡的宿主保持透明，留出阴影、弧面与焦点轮廓的空间。 |
| `placement: "inline"` | 和列表共用一个表面时，分页保留一条顶线。普通网格控件收起外壳，金额组与父面拉开明度。分页默认内嵌，其他原件默认独立。 |
| `mode: "light"` 或 `"dark"` | 按明暗指定预设。未指定时沿用宿主色值及 `data-mode`。指定 `theme` 时由主题决定明暗，最终可用 `tokens` 映射项目色板。 |
| `density: "normal"` 或 `"compact"` | 紧凑金额组收窄内距与字号，并同步调整凹角及箭头尺寸。分页沿用 `compact` 的响应式折行，显式 `compact` 参数优先。 |

进一步适配字号、间距、圆角和图高见 [appearance](appearance.md)。

按需要组合参数，容器变化时用 `update` 更新。卡片的凹角、阴影、箭头、纹理与操作共用原件结构。保留原件样式表，通过尺寸、颜色令牌与事件适配，禁止给按钮填矩形背景、移位箭头或向 Shadow DOM 注入样式表。在业务页用 [inspectOriginals](../scripts/original-probe.js) 核对实际样式表，另查凹角、纹理及分页的绘制和交互。检查常态、悬停、键盘焦点、选中状态。结构接入不包含这套样式。

## 业务控件

从 [SONO 来源模板的控件示例](../assets/orbit.html?tool=library&item=ui-filters) 核对原样式和交互。先看[分区选型](../references/region-reuse.md)，再查[查询、状态、表格、详情和反馈](control-props.md)与[趋势、占比、进度和排行](plot-props.md)。全新项目优先使用上面的 `mount`，它封装样式、焦点与事件。

保留现有原生表单和表格时，用 `embedBusiness(id,host,props)` 引入同源样式和事件。详见[原生表单、单元格与四种集合视图](portable-business.md)。

宿主已具备来源模板样式并需要沿用原表单、表格语义与事件代理时，可以按需导出 `business` 组的原件，用同一渲染函数生成原生元素。此入口仅返回结构，宿主负责样式、事件、状态和生命周期。普通字段自动转义，返回 HTML 的回调只接受受信任模板，业务文案应转义。每个区域标记稳定的键以便验收。不要重复绑定两种接入方式。

```js
import { renderBusiness } from "./orbit-ui/index.mjs"

const stage = renderBusiness("ui-status", {
  region: "status", stage: 1, label: "配送中"
})
```

## 按原图形和交互选择

| 场景 | 原件和接入说明 |
| --- | --- |
| 步进、价格直方图、输入、选择、反馈和加载 | [参数与事件](original-inputs.md) |
| 金额、趋势、业务卡片、回访时间线和列表 | [卡片与数据](original-cards.md) |
| 物流、资源、AI 执行、任务依赖与场景动效 | [业务数据、选择和确认](original-domain.md) |
| 表格和分页 | `list-pagination` 支持 `total, page, size, sizes, compact, label`。页码从 1 开始，`change` 提供 `page, size, start, end`，下标从 0 开始，区间右端不含。服务端分页传 `controlled: true`，请求成功后再更新页码和总数。 |
| 回款趋势与区间下钻 | `chart-quality` 接受 `rows: [{id, day, amount, plan}]`、截止日 `asOf`、三个名称 `plans`。当天偏移 0，昨天 -1，金额单位为元，分组 0 到 2。`days` 支持 14 或 60。缺报保留断点，回车发出 `select {date, ids, missing}`。 |
| 图标浏览和导出 | `icons` 使用参考页的 Phosphor 图形，切换四种字重后点击图标，宿主接收 `download {name, type, content}`。 |

完整索引见[原件清单](manifest.json)。同一组件只维护一份原始实现，源码仓库的 `scripts/build-sample.cjs` 同时生成离线体验页与 `original/` 中的组件模块。修改组件时回到对应的参考页源文件，手写的独立挂载适配在 `original/runtime.mjs`。

[五种独立业务流程](workflows.md)支持公开数据、权限与回执接口。原件覆盖不到的内容参照[项目定制](../references/content-and-portfolio.md)。双读数排行按件数排序时用 `sort:1,followSort:true`，件数加粗，金额保留为辅助读数，金额占比需单独标明。

窄屏下需要逐条核对记录时，给 `ui-table` 传入 `mobileLabels:true, mobileLayout:"records"`。每列保留表头，可用 `mobileLabel` 缩短标签，长字段可设置 `mobileSpan:"full"` 独占一行。缺少标签或表头承担排序操作时保留普通表格。`dc-money` 在卡片数量较多且金额能放下时可用 `compactPairs:true`，在手机上按两列紧凑排列。测试时需同时核对最长金额、币种、聚焦轮廓和点击范围。
