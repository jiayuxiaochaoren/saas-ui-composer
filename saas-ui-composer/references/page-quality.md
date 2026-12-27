# 整页验收与多样性核对

编排前列出可到达的页面、弹层、状态、主题和宽度，把组合写成独立场景 ID。预先约定同轴元素、业务动作和密度范围。对照两版时沿用已冻结的关键状态。用隔离账套和本地素材，避免截图记录真实数据。

## 页面实测

`scripts/page-quality.js` 供 Node 与 Playwright 调用。每次切换入口、键盘焦点、相邻悬停或打开弹层后等待真实状态出现再采样。用当前窗口的 CSS 像素测量。下面的选择器和容差仅作示例。

```js
const {capturePage, reviewPages, diversity} = require("./scripts/page-quality.js");
const expected = ["orders-1440", "date-390"];
const a = await capturePage(page, {
  id: expected[0], file: "evidence/orders.png", scope: "main", required: ["h1", ".records"],
  bands: [{selector:".totals > button",edge:"top",gap:{axis:"x",min:8,max:24,spread:1}}],
  selected:[{selector:'.totals [aria-pressed=true]',minX:8,minY:3}],
  density:[{selector:".records",axis:"y",minFill:.25,maxBlank:180}],
  colors:[{selector:".save",property:"background-color",value:"--primary"}],
  actions:[".save"]
});
// 切至手机视口，进入表单，打开日期弹层，待焦点就位。
const b = await capturePage(page, {
  id: expected[1], file: "evidence/date.png", scope:"dialog[open]",
  controls:[{selector:"#due",enhanced:".oe-clock"}],
  popups:[{trigger:".oe-clock",panel:".oe-pop",choice:"[data-date]"}]
});
const audit = reviewPages({expected,samples:[a,b],reviews});
```

- `scope` 在普通 DOM 和开放的 Shadow DOM 中须唯一可见。选择器不跨根拼接。日期等弹层可以挂在表单外。分帧单独采样。截图为全页 PNG，可另用 `page.evaluate(measurePage,spec)` 只测量不验收。
- `bands` 可用 `selectors` 数组指定不同成员。默认同线容差 1 像素。选中边界取实际文字范围，图标按钮用 `content` 指定图标。只有确实需要同轴或等距的控件才设为同组。布局变化后按各自的列或行检查。
- `density` 以文字行、媒体及控件在横轴或纵轴上的投影计算占比和最大连续留白，不代表像素相似度。配色按指定 CSS 属性与预期颜色比对，变量取自检查范围的根；主色本身可另用固定色值核对。动作需要可见且能命中。按钮是否触发正确回执仍需业务脚本核实。
- 表单字段包裹元素指定 `controls`。确实缺少浏览器能力时单独测试原生回退，记录原因 `allowNative`，检查 `fallbacks`。常规增强场景不可写豁免。未声明的原生选择、日期和较大纵向空白在 `warnings` 中提示人工复核。
- 在实图检查标题层级、读数、间距、缩略图、品牌一致性、留白和相邻元素后，逐张提交 `{id,sha256,verdict:"pass"|"fail",note}`。评语描述实际观察。禁止由测量结果生成通过评语。若未看过，留下待评。截图须存在且与哈希一致，记录相对路径可用 `baseDir` 解析。`geometryPassed`、`visualPassed` 分开汇报，两者均成立方可计 `passed`。程序核对证据对应关系，不能代替人读图。

## 分开统计

把从真实页面核实的 `summarizeReuse(...).positions` 传给 `diversity`。按 `route`、`region` 或 `key`、`id`、`mode` 去重。区分全部种类、业务种类、五类流程中可独立操作的根件，以及独立挂载、同源嵌入和内部嵌套。隐藏、失败、仅结构、自定义和未知 ID 不计入原件。此统计不等于完整性、操作或视觉通过。若实测到不同展示方式，补充记录 `variant`，按组件与形态组合计数，保留截图依据。主题、宽度、重复行和候选列表不增加变体。未采集形态时注明未测。

## 以真实卡面、图片和选中态为准

在需要的页面引入 [workspace.css](../components/workspace.css)。在主菜单的 nav 上设 `data-orbit-navigation="flat"`，通过 aria-current="page" 或 active 控制选态。背景使用宿主的 --nav-selected 或 --tint，键盘焦点单独保留。检查收起与展开两态。处理台如需限宽，把 `data-orbit-workspace="queue"` 放在标题、筛选与处理区的共同祖先上。按内容设 --workspace-limit，队列传 `queueWidth:"host"`。勿给内层再次居中限宽。

同排趋势与构成需要对齐时，对共同网格加 data-orbit-panel-pair，两卡各自的透明外层加 data-orbit-panel。通过导出 ui-trend 所带的 `linkPanels(trendHost, breakdownHost, {minimum:192,maximum:560,size:236})` 绑定真实的两个原件宿主。它在同排时调整趋势图绘图区与构成图的排列，分行自动还原。卸载前调用返回的释放函数。保持绘图区清晰可读。超出可调整空间时改为分行或调整信息密度，不用空白撑高。

图册入口按 [业务集合](../components/portable-detail.md) 接入，测试少量、多行、长标题、缺图、真实素材及分页。以下为各页面可选的检测项。按当前状态和断点分别登记到 `scene.geometry`，也可传给 `measurePage`。只声明当前页面真实存在的项。

```js
const geometry = {
  panels:[{hosts:["#trend","#channels"],face:".panel",tolerance:1}],
  galleries:[{
    selector:".orbit-workflow",item:".orbit-record",box:".orbit-picture",
    picture:"img,span[style*=background]",baseline:".orbit-matrix",
    minFill:0.32,minWidth:284,avoidOrphan:true,tolerance:1
  }],
  bands:["left","right"].map(edge=>({selectors:[".filters",".wf-queue"],edge,tolerance:1})),
  flatNavigation:["nav [aria-current=page]"]
}
```

在有空间平衡尾行时启用 avoidOrphan。minFill 衡量图片矩形在展示区内的面积占比，非服装轮廓面积或像素相似度。裁切、透明边缘、背景分格、遮挡与焦点仍须逐张看图。故意恢复过小缩略图、错位面板或菜单边线，确认对应检查确实失败，再重跑修正版。保留同数据、同视口的两份记录。
