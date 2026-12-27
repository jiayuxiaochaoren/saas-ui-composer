# 逐页确认主体、统计卡和首要操作

新建或整体重排时，把本页的首要决策和实测选择器写进[交付计划](delivery-audit.md)。先写清哪个角色要处理哪批对象、依据什么信息做判断、最后在哪里确认结果。把同一份数据分别交给查单人、复核人和调度人，检查主体和操作是否随任务变化。控件数量单独报告，不能代替这些证据。

## 建立计划

设置 `plan.pageReview = true`，每个入口填写 `review`。只要一个入口填写，就会检查全部入口，防止只处理首页。旧计划仍可回放原有的组件和边界检查，不能据此宣称已经检查过页面结构。试点只验收登记的试点，最终再跑完整清单。

```js
plan.pageReview = true
const overview = plan.pages.find(p => p.id === "home")
overview.review = {
  decision: "overview",
  scope: "article",
  main: ".overview",
  parts: [".indicators", ".work-queue"],
  action: "#dc-flag",
  firstScreen: true,
  metrics: true,
  cards: ["live-income", "dc-flag"]
}
```

- `decision` 取 `design.scene.action` 的实际决策。把 `design.scene` 存入计划页的 `scene` 时，交付检查会直接读取其决策和卡片建议，按 `regions` 反查实际挂载位置。改变决策时写明 `overrideReason`。任务没有自动匹配时写入明确的本项目决策键。不同页面要做同一类逐行核对时，可以保留相同布局。
- `scope` 是检查范围，默认选择主工作区。用 `main` 指定承载决策的主体，排除导航、共用筛选与分页。用 `parts` 指定主体内需要同时出现的独立区，如队列和当前对象详情。分栏在小屏改为先后阅读时确认两区仍可达。若小屏改为独立详情，按断点拆开计划并验证进入详情和返回选中项。不要让两个选择器重复命中同一块内容。
- `action` 定位主操作自身或仅包含该操作的区域。允许定位开放 Shadow DOM 内的按钮，内外两层用各自的 CSS 选择器。优先用稳定业务属性，避免笼统指向全页按钮。检查禁用、隐藏、不可交互与视口内的中心命中。首屏必须能操作时开启 `firstScreen`。只读页如确实没有动作，填写 `readOnlyReason`。默认取首个状态，可指定 `review.state` 为业务数据已就绪的状态。
- `metrics` 表示有需要独立解释的指标。按口径、粒度和操作从 `design.scene.cards` 选[适配的原件](../components/original-cards.md)，把确定使用的 ID 放进 `cards`，在 `regions` 逐处登记。容量需要同范围分母，日金额不能填进小时桶。单一尺寸矩阵或一行进度条用 `metricReason` 解释为何内联更好。只决定用 `ui-progress` 时把它登记在普通原件区域，避免把它算成单独的统计卡。
- `advance`、`identify`、`inspect`、`trace`、`pick`、`group` 等任务退化为单表，或不同决策共用单表时，先复核分组、定位和操作路径。保留跨行核对必须写具体的 `sharedReason`。按行对比和逐笔对账可以直接共用表格。

## 采集和复核

照常执行 `preflight → capture → audit`，报告的 `pages[].review` 会列出每个宽度的实测、未覆盖项和问题。按版本、浏览器、主题分别采集。每页每宽度只交一条结构检查状态，其他操作路径登记独立状态。另有截图和账套回放工具时也能单独测结构。

```js
const {inspectPage, reviewPages} = require("./scripts/delivery-audit.js")
const specs = plan.pages.map(p => ({...p.review, id:p.id}))
const rows = []
for (const spec of specs) {
  await openAndWaitForData(spec.id)
  const structure = await page.evaluate(inspectPage, spec)
  rows.push({route:spec.id, width:structure.width, structure})
}
const result = reviewPages(specs, rows)
if (!result.ok) throw Error(result.issues.join("\n"))
```

用项目实际路由替换 `openAndWaitForData`。对照旧版只采样时传 `{scope:"article"}`，调用 `reviewPages([], rows)`，此时不验收任务是否落实。单独测结构不包含截图校验、业务回放或复用位置审计。

1. 检查 `tableShare` 和 `tableFirst`。探针以主要表格占区域约 55% 及以上且表外没有明显图形或大图，提示单表主导。这个启发式信号受选择器、空结果和屏宽影响。再看同屏截图和实际操作步数，确认画廊能对照图片、队列能核对当前对象、分组能追溯原单。自绘表格、画布和封闭 Shadow DOM 需要项目自行补充断言。
2. 检查 `cards` 的真实原件外壳、可见读数和文字越界。裸标记、空挂载、隐藏值不算。常见手写指标区会记入 `metricBands` 并提示复核。原件挂载不证明业务读数正确。换一次范围，独立验算总额、占比和明细，触发卡片动作并确认关联对象。遮盖或无分母等保护状态单独回放，避免拿保护状态验证完整读数。
3. 核对同宽同主题下的原卡片与业务实例。检查金额、单位、趋势、刻度、按钮是否仍可辨认，避免二次白底、额外阴影、通用样式抹去原件结构。逐页验证首要动作的键盘操作、返回位置、无结果和撤回，闭环依赖实际业务断言，不能只看命中计数。
