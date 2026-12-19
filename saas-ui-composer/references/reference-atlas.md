# 从参考界面推导设计

先在目标项目找一个高频动作，挑下表中最接近的一行。保留能缩短操作路径的布局和控件，删除没有对应字段、状态或权限的部分。记录一处主动改动及依据。使用现有品牌、组件和真实业务文案试排，再检查截图。下列尺寸来自 Square UI 固定版本的样式声明，按默认 16 px 根字号换算，应用时仍需实测。

## 六组参考与取舍

| 工作需要 | 源码中可观察的细节 | 落到自己的业务 |
| --- | --- | --- |
| 找出回款变化来自哪里 | Dashboard 2 的[来源分布](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/dashboard-2/components/dashboard/lead-sources-chart.tsx#L99-L177)宽屏基准 410 px，环图 220 px。[收入图](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/dashboard-2/components/dashboard/revenue-flow-chart.tsx#L171-L309)弹性占余宽，允许切换图形、时间和系列 | 先用折线判断增减。若比较细小差距，腾出侧列放精确值和等比例横条。图例与明细使用同一套分类键。全局时间与局部图形切换分开 |
| 查团队差距 | Dashboard 4 的[多系列图](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/dashboard-4/components/dashboard/leads-chart.tsx#L42-L98)用粉、青、橙、绿分系列，浮层分两列。[排行](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/dashboard-4/components/dashboard/top-performers.tsx#L94-L194)占 332 px，支持按期间和分数切换 | 对齐团队、图例与排行。上游排行给背景填充保留了 30% 最小宽度，适合衬托文字。若长度表达真实贡献，数字独立成列，条形从零起，不设置最小值 |
| 边看待办边判断负荷 | Dashboard 5 的[任务与表现](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/dashboard-5/components/dashboard/content.tsx#L40-L59)为 2∶1，[短柱图](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/dashboard-5/components/dashboard/performance-chart.tsx#L41-L48)以深浅突出一项 | 只给操作员保留能改变顺序的辅助图。取所选日、合同阈值或实测峰值决定强调项，切换数据后重算，不能写死第几根柱子 |
| 推进商机阶段 | Tasks 的[列](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/tasks/components/tasks/board/task-column.tsx#L17-L46)有 300 / 340 px 两档，内衬 8 px、卡间 12 px。[卡片](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/tasks/components/tasks/board/task-card.tsx#L35-L80)内衬 16 px，区分优先级、项目、日期与协作者 | 阶段统一放列头，数量和金额随筛选与移动重算。卡片标出客户、金额、负责人、最近动作或下一次跟进。仅在确有冲突或过期时给日期警示色。评论和附件都为空时收起整行 |
| 连续处理续费 | Emails 的[桌面列表](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/emails/app/page.tsx#L24-L94)宽 320 px，初次选中第一项，手机点选后打开抽屉。[列表行](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/emails/components/emails/email-list.tsx#L40-L98)用 28 px 头像、限两行摘要和独立时间列 | 队列供扫描，中间用时间线和输入框完成跟进，宽屏再并列合同、席位与付款证据。已处理状态展示结果与下一次计划，取消无用输入区。按对象保留草稿，区分选中、未读与到期 |
| 批量核对记录 | Leads 的[筛选](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/leads/components/dashboard/leads-table.tsx#L84-L183)在分页之前，搜索与筛选按钮同高 36 px。[表格](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/leads/components/dashboard/leads-table.tsx#L255-L359)分三档增加邮箱、来源、负责人 | 对账先保留单号、日期与实收金额，把账户、渠道、经办人等按需补回。筛选有数量、可单项移除、可清空。批量动作显示选中范围，导出与合计共用当前条件 |

## 配色和控件的检查顺序

- **先定表面。** [Dashboard 2](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/dashboard-2/app/globals.css#L47-L78) 用极浅灰工作区、白卡和白侧栏。[Tasks](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/tasks/app/globals.css#L47-L78) 将浅灰让给侧栏和列底。根据需要分隔的层级，选一套贯穿全项目。卡片与列已经有底色差时，避免再叠重阴影。
- **再定色彩职责。** [Dashboard Design 色彩](https://github.com/abdiraimov-otabek/dashboard-design-skill/blob/16253ae8fdb9a04c397baa3f58afc1de90b82d06/skills/dashboard-design/references/tokens.md) 区分选择蓝、收入绿和风险暖色。用品牌色低浓度底来表达选中，实色保留给主操作和关键数据，阈值同时配文字或形状。一个趋势的历史期用低对比虚线，多实体才分色。深浅模式重测悬停和选中背景上的次要文字。
- **最后看控件内部。** [Tasks 选择器](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/tasks/components/ui/select.tsx#L28-L49) 两端各留 12 px，图标 16 px，文字与图标间隔 8 px，常规高度 36 px、紧凑高度 32 px。原生单选框自绘图标时去掉系统箭头，末端预留至少 36 px（12 + 16 + 8）。单加右内边距不会移动系统箭头。检查边框到图标外框的实际距离、长选项、键盘聚焦、禁用、RTL 和系统强制颜色。保留原生可访问行为。强制颜色下若背景图消失，恢复系统箭头。
- **审查交互。** 每个图标按钮有明确可访问名称。菜单展开不被滚动容器裁切，长菜单受视口约束，退出后焦点回原控件。没有后端或本地行为的图标不占位。上游菜单项只能证明可见样式，动作是否有效要实际操作。

## 超宽屏与少数据

遵循 [Dashboard Design 布局](https://github.com/abdiraimov-otabek/dashboard-design-skill/blob/16253ae8fdb9a04c397baa3f58afc1de90b82d06/skills/dashboard-design/references/layout.md) 中分析页和阅读页分别限宽的思路。按扣除侧栏后的工作区试排。下述数值为诊断起点，不可机械套用。

1. **页框。** 在 2560 px 视口里，若侧栏占 246 px，主区含内边距限宽 1660 px，左右各 48 px，业务内容只占剩余空间的 67.6%。让页头、筛选、主区共用对齐边缘。表单仅限制正文行长，把额外宽度留给预览或证据。
2. **重排。** 看板先算可用列宽。例，四列、三处间距各 16 px，用净宽减去 48 再除以 4。若单列超过约 430 px，可并列选中详情、按人拆解或跟进日程。阶段数由实际流转决定。窄到读不全关键字段时局部横滚或切为单阶段视图。分析页可将下方排行提升到主图旁，队列可展开档案栏。
3. **稀疏。** 给相邻列分别放 0、1、2、12 条。检查短列是否被最长列拉成空框。让列表按内容收尾、保持新增或清空筛选入口可见。没有真实辅助信息时保留自然留白，不编造图表。
4. **截图复验。** 参考 [Dashboard Design 验收](https://github.com/abdiraimov-otabek/dashboard-design-skill/blob/16253ae8fdb9a04c397baa3f58afc1de90b82d06/skills/dashboard-design/references/qa.md)，至少覆盖用户实测宽度、3440、2560、1440、窄桌面和手机。以 CSS 像素为准，同时记设备像素比。分别截整屏与两倍像素的控件局部，查看菜单、弹窗、少数据、最长文案和错误恢复。用独立样本核对数值，确认第一眼看见的是待处理对象或关键变化。

## 可复用的几何检查

先用[页面分组与关联检查](page-layout.md#可复用的自动检查)确定哪些区域要实测。传入 `bands` 测一组同排边缘，传入 `relations` 核对选中项与详情的绑定。默认不比较无业务关联的卡片。

[geometry-audit.js](../scripts/geometry-audit.js) 不依赖框架。已有 Playwright 测试时，在页面渲染稳定后执行。下例从技能根目录加载脚本，选择器替换为目标项目的工作区和主内容。

```js
const audit = require("./scripts/geometry-audit.js");
await page.evaluate(() => document.fonts.ready.then(() => true));
const report = await page.evaluate(audit, {
  workspace: "#workspace", main: "#content", discoverRows: true,
  // 替换为当前页面或已打开弹窗中预期可见的控件。此处以共享下拉框为例。
  requiredControls: ["#filter"], minInset: 12, minGap: 8,
});
console.table(report.controls);
console.table(report.rows);
if (report.controlIssues.length) throw new Error(report.controlIssues.join("\n"));
if (report.rowIssues.length) throw new Error(report.rowIssues.join("\n"));
console.log(report.pageOverflow, report.whitespace, report.issues);
```

也可在本地测试页以普通脚本引入并调用 `auditGeometry(options)`。脚本仅读布局与当前选项宽度。报告使用 CSS px，不返回选项文字。

- `pageOverflow` 是整页横溢，表格内部滚动不算。工作区应从侧栏后开始。主内容取实际铺排区，脚本从盒宽扣除主内容自身边框、内边距后计算左右空白和 `usedRatio`。宽度 ≥1280 px 且利用率低于 `minRatio`（默认 0.85）提示复查，阅读页可另设阈值。脚本看不见面板内部的无效留白。
- 默认查当前模态框或文档内已布局的单选框、组合框，可用 `scope` 和 `controls` 指定选择器。独立图标可标 `data-select-arrow`，若边框在父层则标 `data-select-shell`。支持固定像素尺寸的单张背景箭头。测得的 `inset` 小于 `minInset`（默认 8 px）会提示。长文字估算保留 `minGap`（默认 6 px）。原生系统箭头、复杂背景和伪元素需看截图。
- 为每个预期控件提供一个稳定的 CSS 选择器，分别检查默认、悬停、键盘聚焦和禁用态。每个 `requiredControls` 选择器必须命中至少一个实际测量的控件。缺失、不可测、贴边或文字余量不足会写入 `controlIssues` 和 `issues`。逐页运行，切换到弹窗后重新指定预期项。可先故意删去一个控件或将箭头移到边缘，确认测试能拦截，再恢复复测。
- 双端操作行默认检查 `[data-action-row],[data-inset-row]`。检查首尾内容到行背景的实际距离，默认每侧至少 12 px、差值不超过 2 px，可以按项目规范设置 `minRowInset` 和 `rowTolerance`。传入 `rows` 选择器可指定目标，找不到可见匹配项时会报错。分组分别断言预期数量，避免一个可见模块掩盖另一个模块缺失。
- 开启 `discoverRows` 会额外扫描含文字的按钮、链接、折叠标题和常见交互角色。宽度至少 120 px、占父级内容宽度至少 86%、高度 32–120 px 的候选行，任一侧不足 `discoveryInset`（默认 8 px）就提示复查，不假定单边标题也要左右对称。这个阈值只用于发现遗漏。确认是双端行后按双端规则验证。结果见 `rows`、`rowIssues`，问题也合并进 `issues`。图标控件、内嵌的整宽包装、刻意通栏的图像等用下方 `surfaces` 另行指定内容。
- 按实际容器宽度和会改变布局的数据状态复测。比如销售管道主区小于 1540 px 时侧栏隐藏，需另测刚好出现时和大屏时的两组操作行。短队列会露出更多内容的页面还要切换到少数据状态。抽查每组首、中、末行的高亮、分隔线、焦点和选中态。
- `issues` 是复查线索。脚本无法判断被遮挡、实际字形留白、跨文档和 Shadow DOM 内部布局。空报告不替代截图及交互验收。

## 跨状态测量

用 `surfaces` 明确指定画背景的元素。先固定视口和滚动位置、等字体和动画稳定，确保鼠标已移开且控件未聚焦。示例检查登录页的显隐按钮，可换成菜单、设置行、操作区或卡片。每次只比对同一组对象和槽位。

```js
const audit = require("./scripts/geometry-audit.js")
const target = page.locator("#ax-reveal")
await target.scrollIntoViewIfNeeded()
await page.mouse.move(1, 1)
const config = {
  main: "#main",
  surfaces: {
    reveal: { selector: "#ax-reveal", content: "svg", minInline: 6, minBlock: 5, balance: "both" }
  }
}
const rest = await page.evaluate(audit, config)
await target.hover()
const hover = await page.evaluate(audit, { ...config, previousSurfaces: rest.surfaces })
console.table(hover.surfaces.reveal)
console.log(rest.issues, hover.issues)
```

- 每条规则含 `selector`。默认测量直接子元素与裸文本行框。内容存在嵌套、整宽包装层或通栏图片时，用 `content` 定位可见内容，如设置行的 `label > span, label > input`。图标按钮只选稳定图标外框。表单字段无子节点时按边框和内距推算文本槽，箭头间距仍看 `controls` 报告。脚本无法从 CSS 自动确定伪元素、遮挡和视觉中心。
- `start/end` 按书写方向记录水平距离，`top/bottom` 为上下距离。只对有依据的轴设置 `minInline`、`minBlock`，未设时提示零或负内距。允许贴边的轴显式传 0。默认不要求对称。`balance` 可选 `inline`、`block` 或 `both`，`tolerance` 默认为 2 CSS px。
- 用 Tab、鼠标按住、选择、禁用与加载逐态复测。传入常态的 `previousSurfaces` 后，比较外框相对视口的位置和尺寸、各内容盒相对外框的距离。默认位移容差 `drift` 为 0.5 CSS px，用于过滤小数舍入。页面滚动、排序或重排后须复位或重建基线。加载图标、动画滑块、游标等确需移动时比较固定槽位，再查相邻控件。
- 另量触控命中区。背景由内层元素绘制时，分别选择外层按钮和着色层。实际用触屏或指针点击靠边位置确认归属。检查键盘轮廓、层叠和裁切需结合截图。为条件可见的操作保留非悬停入口。

这些观察用于独立设计，不含 Square UI 源代码。直接使用上游实现前查看[对应许可](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/LICENSE.md)。
