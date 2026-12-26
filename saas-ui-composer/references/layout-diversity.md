# 同一业务的多种编排

先写下「谁进入页面，第一步看什么、核对什么，下一步作用于谁」。把导航、权限、数据口径、可执行命令和保存结果列为共同条件。只比较布局时，连主题变量、日期范围、选中对象和视口也固定。用户只需要一套页面时，采用最符合任务的方案，省去切换器。

## 任务与首屏重心

每页选择一个主问题，其余信息就近解释或支持下一步。先核对 `pageLayout.mode`、`scope` 和实际字段，再用 `design.composition.primary` 核对焦点、主体结构与第一步。

| 用户进来先问 | 重心 | 主体与第一步 | 何时收回 |
| --- | --- | --- | --- |
| 结果是多少，能否对上 | 核心指标 | 一项主值、单位和范围，下接组成与来源，点数值查账 | 没有可复算口径时只列记录 |
| 哪里发生了变化 | 数据分析 | 让主图占连续宽度，选区间或分组后联动明细 | 只有快照时按类别比较，缺分类时保留原值 |
| 哪一条需要先核实 | 异常事件 | 异常与证据并列，先定位受影响对象 | 无规则时不推断异常，类别不可冒充严重度 |
| 堵在哪一步 | 业务流程 | 用阶段分栏或阶段分组，选中对象再看下一步 | 无互斥阶段则回列表，长列分页，拖动需有权限与迁移规则 |
| 现在做哪一件事 | 工作任务 | 待办与上下文并列，先选任务。有起止时间再比较占用 | 只有截止日就按日期列出，历史观测不能作为预约 |
| 要找的对象是哪一个 | 对象管理 | 检索列表与所选详情共用标识，返回原筛选和位置 | 大量跨行核对用统一列轴，缺图时保留名称与属性 |
| 它在哪，与谁相连 | 空间关系 | 先选范围与位置，再看关联对象。根据证据选地图、分区或拓扑 | 无坐标就用层级或已知起终点，无连接依据则省略连线 |

## 试排备选布局

在技能目录试排。`compareLayouts: true` 只提供字段支持的候选。`design.composition.alternatives` 可以为空。省略此参数时，[深度改版或创意重构](redesign.md)自动比较，其余情况只返回推荐布局。显式传 `false` 可关闭备选。若选定另一项业务任务，按对应 `intent` 重新确认入口、权限与回退。

```sh
node scripts/compose.js - --text <<'JSON'
{
  "role": "站点运营", "entity": "出海项目", "intent": "analyze",
  "goal": "核对各站点点击来源，定位下一步要跟进的项目",
  "fields": {
    "record": "项目 ID", "metric": "有效点击数", "time": "观测日",
    "group": "站点", "stage": "项目阶段", "deadline": "跟进日期"
  },
  "theme": "paper", "expression": "swiss", "compareLayouts": true
}
JSON
```

先看 `--text` 中的首屏重心、备选组件与路径。去掉 `--text` 读取 JSON。示例默认按观测日比较点击量，另有指标、流程、任务和对象四种入口。对每个候选按以下步骤试排。

1. 从 `focus`、`structure`、`entry` 找到第一个判断。`desktop` 的每个子数组是一行区域标题，按 `hierarchy.regions` 对应的 `fields`、`components`、`material` 组装。窄屏按 `hierarchy.compact` 排序。
2. 用候选自己的 `chart` 和 `components`。例如 `metric` 先列主值、口径与单位，再接趋势与来源。`process` 用阶段列头和对象卡，选中后在旁边看详情。数据量大时看阶段筛选和分页明细。
3. 按 `path` 重放首步、核对与返回。比较筛选、当前位置和最终结果。保留 `permission`，只读候选不能因为换成看板就开放拖动变更。去掉 `stage` 重跑，确认流程入口消失。

## 卡片角色

先把内容平铺，再为具有独立读法、范围或操作的区域选择角色。`design.cards.roles` 描述职责，`design.cards.items` 提供可选的视觉处理。一个区域能承担多个职责，角色数不等于外框数。

| 角色 | 成立条件 | 合并或收起 |
| --- | --- | --- |
| 主卡片 | 有一个需要先读的结果和依据 | 同级数字合为一条带单位的摘要，避免每项都抢第一眼 |
| 分析卡片 | 共享轴、筛选和可核对明细 | 图、图例、摘要共享表面，删除无依据的迷你走势 |
| 操作卡片 | 对象、权限、确认和反馈能闭合 | 只读撤去变更区，单一动作紧跟对象 |
| 对象卡片 | 每项有稳定标识，可进入、选中或对照 | 跨行比较切回表格，详情复述标识 |
| 状态卡片 | 状态影响优先级或下一步 | 一般状态用行内文字或形状，保留异常原因 |
| 无边框信息区 | 标题、口径、工具、明细共用范围，或整页只有一张表 | 用字阶、留白、分隔和列轴组织，允许整页没有卡片 |

用 `design.hierarchy.primary` 核对第一眼，按 `regions` 逐区落实 `fields`、`action` 与 `fallback`，用 `compact` 校对窄屏阅读顺序。`emphasis` 区分首要判断、辅助证据和上下文，`material`、`cards` 约束表面与组件组合。切换站点时让标题、主值和明细一起更新。切换指标时把强调移到新指标，保留另外两项及其单位。没有明细权限时撤去入口。不要为了凑齐角色增加卡片或模拟字段。

## 项目偏好与继承

先查[设计模式与项目锁定](design-modes.md)，区分项目长期约定和本页试验。切换视觉语言、配色或布局不会自动启用特色设计。只记录用户明确认可、避用或指定的细节，保留其适用范围。例如对出海 A 的反馈只约束这个项目。试验方向没有得到确认时，保持首选为空。已有项目连同原有 `system` 一起传入。

```js
const { compose } = require("./scripts/compose.js")
// brief 为上方试排的简报，去掉单页指定，保留业务字段
const { expression, ...base } = brief
const first = compose({ ...base, preferences: {
  references: ["出海工作台 A"], likes: ["原有列轴", "浅色色板"],
  dislikes: ["三个数字一样醒目"], preferredExpression: "refined"
} })
const next = { ...base, projectMode: "existing", system: first.design.system }
const trial = compose({ ...next, expression: "data" })
const following = compose({ ...next, system: trial.design.system })
// 试用页为 data，下一页仍用示例项目的 refined
```

本页 `expression` 优先于项目 `preferredExpression`，缺省按任务推荐。`design.expression.source` 分别为 `page`、`project`、`recommended`。`avoidExpressions` 填排除的语言键。主动选择与排除项冲突时先解决冲突。原有首选被新规则排除时，检查 `warnings` 和回退推荐。偏好按字段继承，数组整项替换，`[]` 清空，`preferredExpression: null` 清除首选。参考、保留和避用细节为短文本数组，进入 `design.acceptance.quality` 供人工对照，不参与样式拼接。

在[自定义编排](../assets/orbit.html?tool=planner)展开「场景与视觉偏好」，编辑项目偏好后可选「保存到本机」。只在当前浏览器来源保存具名偏好。刷新后选择已存项目继续，切换场景会沿用项目。本页试用、客户记录与操作状态不随偏好保存。

## 视觉语言

`design.style` 负责使用环境和控件规格，`design.expression` 负责阅读节奏与表面组织，`design.material` 只应用于指定部件。主题变量和[撞色](themes.md#场景选择与撞色)另行处理。沿用项目字库和图标，不因更换语言改写色值、状态语义或命中区。

| `expression` | 先试的页面 | 落到版面 |
| --- | --- | --- |
| `swiss` 瑞士现代 | 总览、清单 | 大数字、小单位、严格列轴，平面横线分层，少量线性图标 |
| `bauhaus` 包豪斯 | 阶段、分类比较 | 短标题与主值明显分级，几何形状对应稳定类别，文字图例保留 |
| `japanese` 日式极简 | 会话、连续阅读 | 轻重两级正文，说明贴近对象，同组共底，组间留白 |
| `nordic` 北欧现代 | 人员与对象浏览 | 舒展行距，分区柔和，仅独立部件轻微悬浮 |
| `editorial` 当代编辑 | 项目概述、复盘 | 标题与摘要引导阅读，主文与注释不等宽，来源用细线分隔 |
| `instrument` 精密仪表 | 设备监控、调度 | 读数等宽、单位留槽，共用刻度，异常同时用形状和文字 |
| `ledger` 金融账簿 | 预算、流水 | 对齐金额和小数位，稳定符号位置，平铺流水，加重合计线 |
| [A1 现代精致](../assets/launch.html?view=A1) `refined` | 经营总览、客户概况 | 主值和辅助值拉开字阶，细边界与小标记突出当前指标，核对峰值和日常值能否快速区分 |
| [A2 轻盈通透](../assets/launch.html?view=A2) `airy` | 低密度状态概览 | 用克制的环境色、柔影和圆角柱分区，复查浅底上的标签与焦点 |
| [A3 高级金融](../assets/launch.html?view=A3) `finance` | 资产摘要、业务复盘 | 衬线数字沿列对齐，双线分层，带纹理的柱形和实心峰值共用零点 |
| [A4 现代数据](../assets/launch.html?view=A4) `data` | 监测与比较 | 等宽读数、细网格与方点，先测窄栏能否区分精确值、刻度和选中项 |
| [A5 专业生产力](../assets/launch.html?view=A5) `productivity` | 队列处理、派单、表单、权限矩阵 | 收紧行距，统一操作列与数字基线。本期柱形和上期虚线便于逐日比对，保留整列命中区 |
| [A6 精品品牌](../assets/launch.html?view=A6) `brand` | 有明确品牌方向的概览 | 原版把帆船放在分布区。A6.1–A6.3 让图形参与定位、分组与回查，去掉绘图仍能读出数值和当前对象 |

编排器按任务推荐视觉语言。`brand` 仅在本页 `expression` 或项目 `preferredExpression` 明确指定时采用。先确认品牌字库、图形使用范围和适用页面。高频工作区优先保留清晰列轴和稳定操作位置。

[业务图形](brand-graphics.md)可以沿用任何已选视觉语言。把确认过的形状记入 [`preferences.brandMotif`](brief.md#品牌图形的编排)，让不同页面用它标记各自的业务对象。图形不决定页面布局、品牌颜色或数据权限。

用 `node scripts/compose.js brief.json --css` 导出，或把 `design.expression.tokens` 的键加 `--` 前缀挂到当前页面或对照栏。数字字族用 `--expr-numeric`，宿主指定字库时优先沿用。标题字号、数字字重和字距用 `--expr-title`、`--expr-weight`、`--expr-tracking`，主辅值分别用 `--expr-figure` 和 `--expr-muted-figure`。分隔透明度、微图线宽、表面半径、行内留白分别用 `--expr-divider`、`--expr-stroke`、`--expr-radius`、`--expr-row`。按实际区域宽度收缩字号，留住主次差和单位。检查最长值、空态和切换后状态。宿主命中面积、权限与业务用色保持独立。主图另按[图表编排](metrics.md#图表编排与读图验收)使用 `design.chart.tokens`。

## 出海工作台对照

四版共享纸白衍生浅色方案 `paper-vermillion`，用暖纸白、墨蓝、朱红与深青。名称代表示例的比较方向，实际项目按字段决定能够成立的方案数量。

| 入口 | 第一眼 | 试用动作 |
| --- | --- | --- |
| [A 瑞士现代](../assets/launch.html?view=A) | 无框分栏、点击柱图与站点点阵 | 沿列轴找出需要关注的站点 |
| [B 经营分析](../assets/launch.html?view=B) | 收入主卡与搜索转化链 | 从收入回查搜索表现 |
| [C 项目运营](../assets/launch.html?view=C) | 项目阶段看板与今日待办 | 查项目所在阶段和下一项任务 |
| [D 数据探索](../assets/launch.html?view=D) | 点击与收入气泡图、站点透视 | 找到点击与收入表现不一致的站点 |

打开[并排对照](../assets/launch.html?view=A&compare=B)，用同一日期和项目重放一遍检索、查看、切换、返回。再换 C、D，完成一项待办并核对其他视图、汇总和空结果。对照模式共享业务状态，视图自己的折叠、缩放等保留在各自区域。

在 A 顶部选择「A1–A6」。可并排看[原版与 A1](../assets/launch.html?view=A&compare=A1)、[A1 与 A2](../assets/launch.html?view=A1&compare=A2)、[A3 与 A4](../assets/launch.html?view=A3&compare=A4)、[A5 与 A6](../assets/launch.html?view=A5&compare=A6)。六版共用经营概况、站点分布、项目进展、今日待办、新词机会和收入贡献。A1–A4 用逐日柱图和站点点阵。A5、A6 增加上期参照，站点按阶段排列，可从「变现前停留最久」进入项目。先切换搜索点击、曝光量和收入，再核对同一天的数值、站点详情和待办完成数。

需要单独控制版式、语言、色板和视觉风格时，按[主题实验室步骤](themes.md#出海方案对照)验证。

## 同布局视觉验收

需要对照品牌表达时，进入 A6 后切换「原版、潮汐航迹、市场海图、灯塔夜航」。在[同日对照](../assets/launch.html?view=A6.1&compare=A6.3)中先用方向键定位日期，再点进来源。到[市场海图](../assets/launch.html?view=A6.2)核对标签与站点双向联动。迁移时只保留适合目标任务的联动方式。

同一视口用相同的筛选、日期、数据、操作和色板各自渲染。等字体与数据稳定，关掉过渡再采样。在 Playwright 中可按以下方式检查。`readScope(page)` 由项目测试提供，分别读取本次渲染的脱敏记录 `records`、唯一操作 ID 数组 `actions` 和共享状态对象 `state`。

```js
const { captureVisual, reviewVisuals, previewCSS } = require("./scripts/visual-audit.js")
async function observe(page, name, readScope) {
  await page.evaluate(() => document.fonts.ready)
  const actual = await page.evaluate(captureVisual, {
    name, root: ".pane", palette: ["canvas","ink","surface","red","teal","slate"],
    sections: [".feature",".distribution",".projects-block",".todo-block",".key-block",".rank-block"],
    title: ".title h2", primary: ".metric[aria-pressed=true] strong",
    secondary: ".metric[aria-pressed=false] strong", marks: ".column i, .dot .phase",
    actions: "[data-act], [data-task]"
  })
  return { ...actual, ...await readScope(page) }
}
// 对每个单栏页调用 observe，将同一尺寸和同一步操作的结果放入 samples
const result = reviewVisuals(samples)
if (!result.pass) throw Error(result.issues.join("\n"))
```

按页面替换选择器和完整色板键。有主辅指标时指定唯一主值。无指标的页面检查标题、对象和操作，省去数值选择器。程序核对分区相邻关系、控件与业务条件，比较实测排印、表面、间距、图形和操作样式。它无法代替审美判断。查看 `warnings`、`manual`，逐一临时注入 `previewCSS` 的 `thumbnail`、`gray`、`blur`、`flat` 并在每次截图后移除。检查缩小后的重心、静态灰度下的状态、模糊后的强弱和去掉框线后的分组。原尺寸检查焦点、悬停、点击与长数字。对照项目偏好写下差异与取舍，再换场景验证继承。

## 同质化验收

1. 遮住品牌和页面标题。指明能说明业务关系的结构，例如工位连线、合同回款进度或项目阶段。若只剩通用数字与折线，检查是否遗漏有证据支持的专用组件。无足够字段时保留朴素列表。
2. 去色、关闭动效、移开指针。找出首要对象、异常、下一步和返回路径。撤掉每张卡片的边界试读，独立性无法说明时合并或平铺。
3. 与旧稿同尺寸并排。记录主体比例、首个业务动作、选中后谁响应，以及需要几次回跳。只改色相、图标、圆角或标题的两稿合并为同一布局。保留稳定的导航、表格和权限习惯。
4. 多种布局对照才执行下面的程序检查。固定同一时间点，从实际页面读取焦点、结构和首步的稳定语义标识，核对截图与操作路径。采集计算后的色板、同范围完整记录、可达操作和共享状态。每步操作后重新采样，异步更新完成再比较。记录使用本地脱敏样本。

```js
const { reviewVariants } = require("./scripts/compose.js")
const result = reviewVariants([
  { name: "总览", focus: "sites", structure: "index", entry: "find-site",
    palette: { theme: "paper" }, records: [{ id: "s1", clicks: 21 }],
    actions: ["find-site", "open-stage"], state: { site: "s1" } },
  { name: "流程", focus: "stage", structure: "board", entry: "open-stage",
    palette: { theme: "paper" }, records: [{ id: "s1", clicks: 21 }],
    actions: ["open-stage", "find-site"], state: { site: "s1" } },
])
if (!result.pass) throw Error(result.issues.join("\n"))
```

示例演示输入格式。实测时为每一版分别采集 JSON 数据，切勿复用一份预期结果。`palette` 可传固定主题名，更推荐实际变量表。`records` 为记录对象数组，`state` 为共享筛选、选中、草稿等状态对象，`actions` 为唯一操作 ID 数组。顶层记录、操作和对象键的顺序可以不同，嵌套数组按原序对照。每对方案应有不同的主体结构，且焦点或第一步有区别。`pass` 仅表示这些观测相符，仍需实测可用性、业务结果和[宽窄屏布局](page-layout.md)。
