# 交付审计与字段归属 · v1.8.8

从业务原始记录、当前角色和可见权限固定预期，按[选型试接](selection184.md)、[区域交付](delivery-audit.md)和[多稿读图](aesthetic188.md)登记证据。每条样本使用独立截图。旧计划按对应的版本范围回放，不能用旧记录替代新增的实测。

## 最小接入

以下示例覆盖一个录入区、一个状态和一个宽度。实际页面按真实要求扩展。试接和交付使用同一组件、样本与业务键。在项目测试脚本中引入三个模块，向函数传入已经打开对应页面的 Playwright page。宿主内需有 `main`、显示 A1 且带 `data-id="A1"` 的 `h2` 和宽 420 px 的 `#editor`。脚本路径 `script` 相对证据目录 `base`，指向实际探针。

```js
const audit = require("./scripts/delivery-audit")
const gate = require("./scripts/selection-gate")
const {compose} = require("./scripts/compose")
const brief = {
  selectionMode:"business", intent:"lookup", access:"write", role:"值班员",
  entity:"任务", goal:"核对当前任务并编辑备注",
  evidence:{surface:"form",form:[{key:"memo",label:"备注",type:"text"}]}
}
const automatic = JSON.parse(JSON.stringify(compose(brief).design.library.automatic))
const [{id,key}] = automatic
const context = {route:"items",state:"ready",width:960}
const plan = {
  reviewVersion:"1.8.8", contentReview:true, businessReview:true,
  pageReview:true, visualReview:true, layoutReview:true,
  routes:["items"], widths:[960], pages:[{
    id:"items",task:brief.goal,brief,automatic,states:["ready"],regions:[{key,id}],decisions:{},
    review:{main:"#editor",action:"input",decision:"edit",naturalReason:"单独编辑区由字段内容决定高度"},
    interactions:[{key,selector:"input",states:["idle","focus"]}]
  }],
  review184:{
    environments:[{key:"normal",width:420,sample:"A1",semantics:["input"]}],
    scenes:[{...context,layer:"page",selector:"main",
      object:{selector:"h2",attr:"data-id",value:"A1"},targets:[{region:key,id,selector:"#editor"}]}]
  },
  requiredScenes:[{...context,spec:{items:[{key:"target",kind:"field",selector:"h2",expected:"A1"}]}}]
}
const records = gate.prepare(plan.pages,[],plan)
```

应用读取 `records`，以 `data-region` 标注位置，试接宿主另标 `data-trial-sample`。对 `gate.jobs(records)` **全部**试接并用 `gate.captureTrial` 保存真实事件和读回结果。在此例中实际填写备注并核对同一任务，试接后恢复初始状态。写入 `plan.selectionEvidence={records,trials}`。逐场景运行 `audit.capture`，逐页依计划运行 `audit.replay`。另用 [capturePage](page-quality.md) 保存整页测量和实图，核对者实际看图后将意见绑定图片摘要，填入 `plan.pageEvidence={expected,samples,reviews}`。没有意见时保留空数组。运行 `audit.audit(plan,rows,{base})`。仓库测试 `tests/audit188.test.cjs` 的 `editorPlan()` 与最小交付用例提供完整单页浏览器夹具，测试里的模拟意见不能用于交付。

## 按实际显示位置验证

沿用[定制区](custom-review.md)的 `plan.customScenes`。每个首轮字段角色必须有对应检查。用 `rowRole` 仅核对对象标识，需展示的标识仍核对文本。每个节点只证明一个字段。相同字段在所有记录上共享时，指定它实际所在的作用域。以下示例从独立脱敏数据生成预期。

```js
const scene = {
  ...context,region:"panel",selector:"#panel",title:"h2",reference:"header h2",
  rows:"article",rowKey:"data-key",rowRole:"record",
  groups:{selector:"section",key:"data-group",byRow:{A1:"red",A2:"blue",A3:"blue"}},
  records:{A1:{n:2,gross:18},A2:{n:0,gross:9},A3:{n:3,gross:6}},
  fields:[
    {key:"item",selector:"span",expectedByKey:{A1:"a",A2:"b",A3:"c"}},
    {key:"batch",scope:"group",selector:"h3",expectedByKey:{red:"甲",blue:"乙"}},
    {key:"subtotal",scope:"group",selector:"output",derived:{op:"sum",field:"n",suffix:" 件"}},
    {key:"total",scope:"region",selector:"b",derived:{op:"sum",field:"n",suffix:" 件"}},
    {key:"owner",scope:"page",selector:"header em",expected:"二组"},
    {key:"balance",scope:"linked",selector:"strong",
      link:{selected:"[aria-selected=true]",value:"A1",selector:"aside",key:"data-ref"},
      derived:{op:"subtract",field:"gross",other:"n"}}
  ]
}
```

- 默认 `row` 在每行核对。行键集合必须与独立预期一致，包括零值。分组 `group` 验每个组键及行所在的唯一祖先组，组标题或小计必须在行外。避免靠首行凑齐共享字段。
- `region` 核对区内独立内容，`page` 核对定制区外整页共享值，`linked` 核对唯一选中行及关联目标的实际对象键。切换对象后用新键和对应预期重新采集。
- `derived` 与手填预期互斥。按独立的 `records` 逐组或整体复算 `sum/count/min/max/mean`，逐行或联动对象复算 `add/subtract/multiply/divide`。可设置 `digits`、`prefix`、`suffix`。来源必须是有限数值，金额优先用整数最小单位。复杂运算在独立业务脚本另算并用精确展示值校验。不可读页面值回填预期。
- 缺标题的行内回执仅用于计划中 `kind:"feedback"` 的项目控件。场景用 `kind:"receipt"`，宿主须为可见状态或播报区域，声明 `fields:[{key:"result",scope:"region",selector:":scope",expected:"已确认"}]`。回执的来源操作与对象仍由前景场景核对。
- 同层同底标题核对字体、字重、字号、行高、字距和颜色。不同层级按标题语义检查主次，反色面另核对实际背景上的对比与正文层级。渐变、叠加透明度等复杂底面需人工复核。

## 组件、命中与键盘

发现、视觉检查和前景检查共用 `component-contract.js`。普通字段、增强输入、日期区间和原生或增强选择器都按渲染结构核对。挂载与同源嵌入还要核对运行时的实例和样式表。单独结构记录不能证明完整挂载。纯播报用的裁切节点不占独立视觉位置，也不能充当可见回执。静态反馈允许指针穿透，仍验证实际内容、遮挡和归属。按钮的点击命中与键盘可达性独立检查。写操作仅在受控隔离样本上由业务脚本执行。

交互回放实际按 Tab，macOS WebKit 使用 Option+Tab。日历允许 Esc 返回同一编辑器输入框。焦点落在另一个日期、另一端或页面上均失败。复合控件仅在有可恢复的方向键交互时设置 `actions[].keyboard`。例如 `{entry:'button[tabindex="0"]',paths:{A1:[],A2:["ArrowDown"],A3:["ArrowDown","ArrowDown"]}}`。入口相对于区域，路径覆盖所有有权对象。采集会从入口按各路径前进，以反向按键返回，核对真实焦点或 `aria-activedescendant`。涉及写入、选中联动和滚动恢复时另跑安全回归。

## 读报告

`preflight` 只说明计划是否有效。`audit` 才给出本次范围内的交付判断。即使预检失败也继续能独立执行的阶段。查看 `status`、`diagnostics.stages`、`diagnostics.unexecuted` 和 `diagnostics.causes`。每个根因保留阶段、次数与原始样本说明，原 `issues` 和逐页证据仍可复核。

| 状态 | 含义 |
| --- | --- |
| PASS | 当前阶段所需证据完整且通过 |
| REVIEW | 需补独立读图或人工核验 |
| UNVERIFIED | 未取得必要证据，查看缺测阶段与原因 |
| FAIL | 计划或实际结果不符 |
| TOOL_ERROR | 工具运行异常，保留原错误并重测 |

同时存在多类问题时，按表中从下往上的优先级显示总体状态。只有全部适用阶段通过才有 `ok:true`。未取得独立评审不妨碍继续验证任务、前景、试接和复用，也不能推定视觉达标。
