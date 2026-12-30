# 定制区域与跨页视觉核验

v1.8.8 先按[统一流程](workflow188.md)确定任务、结构差异、证据和结论。以下旧数据结构只用于相应阶段的兼容字段。


先从独立业务模型冻结脱敏样本、可见字段、单位、对象键、动作权限及每个断点应采取的排版。复用子件与定制区域分别登记。前景出现文字只能证明该区域非空，定制交付还需逐个对象验证内容、操作和版面。

## 交付接入

新计划使用 `reviewVersion: "1.8.8"`。另按[截图盲评](aesthetic188.md)准备主定制区的 designScenes。旧计划可显式开启 `customReview: true`。将各页 `status: "project"` 区域的场景加入 `plan.customScenes`。保留整页 `requiredScenes`、`review184`、`pageEvidence`，继续独立验证回执、键盘流程和截图。没有定制区时无需增加场景。

```js
// 从业务模型独立格式化。不要从 DOM 读取预期值。
const expected = {A1:"0 件", A2:"2 件"}
const scene = {
  route:"ship", state:"ready", width:390, region:"picking", selector:"#picking",
  title:"h2", minCompleteRows:1, reference:"#related h2", group:"operations", theme:"light",
  tokens:["--primary","--ink"], rows:"article", rowKey:"data-key", rowRole:"record",
  fields:[{key:"quantity", selector:".qty", expectedByKey:expected, align:"left"}],
  actions:[{key:"open", selector:"button[data-action=open]"}]
}
plan.customScenes = [scene] // 其余页面、视图、宽度与状态同样登记
```

- `region`、`selector` 与成品区域一致。每个宽度至少有一个含对象的场景。前景登记了定制目标时，逐项匹配状态和可选的 `view`。每页先运行 `delivery-audit.preflight(plan)`，再在实际状态执行 `delivery-audit.capture(page,{plan,route,state,view,theme,screenshot})`。最后运行 `delivery-audit.audit(plan,rows)`，查看 `custom` 和 `issues`。复核旧样本时，缺少实测或简报更改均需重测。
- `rows` 相对定制区域，`fields[].selector` 相对各行。独立对象可用 `:scope` 指向区域本身。选择器自动遍历开放的 Shadow DOM，不跨阴影边界拼接复合选择器。每个字段预期使用同一批对象键，包含零值和单位。字段名来自首轮 `bindings` 的键。可用 `rowRole` 声明用 `rowKey` 验证的对象标识。还需显示单号时同时登记单号文本。字段、记录和按钮必须在正确对象内唯一定位。
- 主列表以 minCompleteRows 声明进入页面时要求完整可见的最少记录数。以同宽对照与业务目标为准，滚动后可见的行不能抵消首屏不足。
- 多行核对为每个同列读数填写 `align: "left" | "right" | "center"`。按文字实际绘制范围比较，差值上限 1 CSS px。手机重排成属性组时，按新布局写明仍然需要同轴的字段。实测长值、同列缺项和可选属性较多的行。正文和标题需有字号或字重层级。参照标题应来自定制区域外、具有相同层级的现有界面。
- 只读时可省略 `actions`。首轮 `request.actionKeys` 中的动作必须登记。默认每行各有可执行动作。权限不同时在该动作声明 `expectedByKey:{A1:"enabled",A2:"hidden",A3:"disabled"}`，覆盖全部实际记录。`scope:"region"` 表示区域内唯一的整体动作。若已有 `data-action`，核对其值与 `key`，也可用 `attr` 指定其他 data 属性。检查可聚焦、可用和中心点命中。页面与内部纵向滚动区逐个滚到目标后恢复原位置。虚拟列表按实际渲染窗口分场景，切换后重新采集。这里不触发写操作，需在隔离账套用业务脚本核对权限、提交和回执。
- 空态单列独立状态，将 `fields`、`actions` 置空，声明 `empty:{selector:"p.empty",expected:"暂无可见记录"}`。校验说明与零行。空态不能代替正常态。加载、失败与重试继续用[任务断言](quality-review.md)验证。
- 按同一浏览器、数据环境和权限分别运行。明暗主题分别切换后实测，`theme` 默认为 light。可提供 `themeProbe:{selector:"html",attr:"data-theme",value:"light"}` 逐次核对实际主题属性。未指定探针时主题名仅用于区分样本。整页交付每个主题使用独立计划和采集记录。定制专项可以一次汇总多个主题，按主题、宽度、`group` 分开比较。默认组为 standard，相同用途的区域使用同一组。仅在不同任务需要不同层级时分组，记录理由。逐项比较面板内距、圆角、背景、标题、首个正文字段、首个动作的字体和颜色等样式。选择首个字段和动作时保持语义一致。`tokens` 中的变量在定制区与参照位置必须非空且一致，同组跨页也需一致。变量值使用计算后的 CSS 字符串。检查 `comparisons` 中的 `from`、`to`、`role`、`changed`，没有跨页样本时不得宣称跨页验证。

## 专项复测

```js
const custom = require("./scripts/custom-review.js")
const sample = await custom.capture(page, scene)
const result = custom.review([scene], [sample])
if (!result.ok) throw Error(result.issues.join(" / "))
```

将多个页面各自的声明和实测分别汇总为两个数组交给 `review`。独立 API 仅比较已声明的场景与实测，首轮角色与遗漏场景通过交付预检核对。证据只保留测量值、检查结果、场景键与指纹。脱敏预期值在计划中保管。用错误数量、缺字段、只剩标题、同列错位、遮挡按钮、漏测宽度和跨页主题漂移做反向验证。通过这些检查之后仍需[实际读图和整页体验验收](page-quality.md)。
