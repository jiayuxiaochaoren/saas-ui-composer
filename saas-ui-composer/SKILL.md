---
name: saas-ui-composer
description: 新建、改版、优化或评审 SaaS 后台、管理控制台、数据看板、内部工作台与登录入口的界面和交互，包括单个控件、响应式布局、整站重排和多稿对照。支持按业务选用组件原件、在真实页面检查复用与视觉效果，以及管理 SaaS UI Composer 本身的版本。排除纯后端、公共官网、营销页和消费端商城。
---

# 从业务动作编排工作台 · v1.8.5

先按用户要求划定范围。下面的链接供对应任务按需查阅。只加载当前要做的步骤和具体控件，避免通读模板或整个组件库。

## 确认版本和工作范围

- 安装、检查、升级、回滚或锁定版本只看[版本管理](references/versions.md)。修改安装前说清位置、当前版本和目标版本，按用户明确授权的版本执行。普通 UI 任务不升级。
- 开始 UI 任务时，在项目中执行一次 `python3 -B "<技能目录>/scripts/versions.py" check --auto`。离线时改为 `status` 并设置 `SAAS_UI_COMPOSER_OFFLINE=1`。使用结果中的 `active` 目录，若有变化先读该处主文件，不递归检查。提示可用更新时继续工作。未锁定且检查失败时可用本地版本，锁损坏或快照缺失时按版本管理恢复。
- 评审只给可复现的诊断和建议。局部修复只改涉及的部位，追到共享控件的其他调用处。新建或跨页重排按下文逐页选型和验收。用户指定保留的数据、功能、素材、权限、品牌和交付方式优先。
- 「优化一下」「美化后台」等整页请求默认按[主动改版](references/redesign.md)的 L3 处理。看原页后，用同一数据和权限试排三种有实质差异的结构，自行选优落地一版，比较改前改后。L1 修细节，L2 保留主体，明确要突破交互时用 L4。简报中 `goal` 写业务动作，`designRequest` 写改版请求。

## 先定任务和证据

沿路由、导航和接口确认当前角色、数据范围、稳定对象键、首要判断、下一步动作和成功回执。区分已有事实与推测。缺权限依据时不承诺操作，缺字段时收回依赖它的图形和空位。新建演示使用脱敏或虚构数据。

以用户进入后最先做的事决定主体。跨对象核对用稳定列轴，连续处置把队列与当前详情并置，互斥阶段可看板化，占用与冲突按同一时间轴对齐。总览突出需要行动的对象，分析从结果追到分组和原始记录。用[场景决策](references/scene-decisions.md)核对 `design.scene` 的候选、依据和回退。既有工作台保留导航、深链和上下文，独立大屏按请求提供返回入口。

需要具体规则时按下表进入相应章节。优先沿用项目既有实现与设计约定。

| 当前任务 | 查看内容 |
| --- | --- |
| 新产品、导航与模块关系 | [后台组成](references/admin-composition.md)、[工作方式](references/workspaces.md) |
| 调度、资源、医疗、监控、多人协作 | [领域与数据条件](references/domain-layouts.md)、[模板入口](references/templates.md) |
| 页面比例、列表、详情与宽屏 | [页面布局](references/page-layout.md)、[控件与主从交互](references/base-ui.md) |
| 录入、全局搜索、确认、批量办理 | [业务弹框](references/business-dialog.md)，按字段分区、滚动范围和草稿行为选择 |
| 图表、金额、排名与下钻 | [统计口径](references/metrics.md)、[统计卡原件](components/original-cards.md) |
| 新控件、加载、撤销与反馈 | [组件设计](references/component-design.md)、[交互索引](references/dawn-patterns.md) |
| 多版比较或品牌图形 | [布局差异](references/layout-diversity.md)、[业务图形](references/brand-graphics.md) |
| 使用脚本或缺少执行环境 | [简报字段](references/brief.md)、[原件清单](components/manifest.json)，无法运行时手工核对并标明未测 |

## 先比较完整方案

按[业务选型与体验复核](references/experience.md)区分数据、动作、业务适配与外观。用真实可见范围和行级权限决定流程，核对 `scan` 的漏项、`recommendedPlan` 的整体收益和每种淘汰原因。方案都不满足时保留内容并定制。原件、外观和定制分开计数。新建录入默认启用 `enhanced: true`，实际打开日历、下拉和错误态再验收。大屏少量数据、窄屏焦点、跨页待办和相邻容器边界需在最终产品复核。

## 让选型决定实际实现

新业务计划先读[选型、试接与交付](references/selection184.md)。保存简报、警告和完整首轮。主任务降级或同一字段有多个口径时，先核对原始对象和真实动作。先按完整任务选型。按[可换业务数据的原件](components/portable-visuals.md)核对必要字段、关系与动作，行业名不作限制。独立只读区用 evidence.presentations 选型，以 bindSource 或 bindContent 绑定授权数据，禁止补值或继承演示动作。用 `scripts/selection-gate.js` 的 `prepare` 从首轮生成实际接入表，再由应用读取接入表。仅写入有依据的例外。没有首轮或删除候选后仍能照旧生成决策，选型失败。

新计划写 reviewVersion 为 1.8.5 和 review184。用 surface-inventory.js 清点各视图与独立弹层。按方案、宽度、样本逐项试接，包含同一原件的不同方案。只在当前前景核对对象、动作和回执。测试写入只在隔离账套进行。保存绑定位置的截图、断言、探针和结果。缺少证据、改选不明、选中失败方案时不得报选型通过。用整页体验核验独立检验实际成品，功能、选型、组件保真和人工读图分别报告。不能以一次通过替代另一项。

## 从任务到实际复用

新建和重构时，先从实际路由列出入口、角色、状态和视口。用 `gate.discover` 查旧页。按[区域选型](references/region-reuse.md)从业务事实生成推荐，再按实现条件定稿。以下脚本路径均相对生效的技能目录。

1. **首轮推荐**。整页任务按[业务证据](references/business-evidence.md)传 `selectionMode: "business"`、任务和 `evidence`。从已有模型、页面和操作中提取真实字段、统计范围、分页方式、表单与反馈。缺少统计配置时保留自动推断。同页的核对、推进和追溯按真实动作分别发现，主任务决定主体。不要从动作文案推断写权限。先保存原始简报与 `design.library.automatic`。按 `plans` 比较完整业务方案，核对桌面、窄栏和移动端的 `responsive` 选择。比较同一位置独立通过检查的候选、评分理由和淘汰条件，不预填目标 ID，不按数量凑组件。
2. **最终选择**。用 `regions[].children` 拆开布局和子控件。使用[可组合业务组件](components/portable-business.md)接入表格、字段、规格矩阵、详情与动作组。整单编辑、主从、队列、分配、追溯优先试用[完整流程](components/workflows.md)。同一组的重复行、维度和按钮按位置计一次。可以复用局部时单列边界。交付计划展开为平铺的 `regions`。用 `decisions` 按首轮位置写明改选、合并或放弃的具体依据。相同 ID 在别处出现不能抵消缺口。专用布局保留时照样检查子控件，禁止 `covers` 批量放行。
3. **试用原件**。按[复用指南](references/component-reuse.md)查 `node scripts/library.js inspect <id>`，用 `node scripts/library.js add <id...> --out <独立目录>` 导出。只将可用原件接到真实字段、稳定键、事件和回执。`usage: reference` 仅供参考。保留项目实现时按[交付检查](references/delivery-audit.md)登记 `kind`、`candidate`、`attempt`、`reason`、`source` 和能定位到本体的 `selector`。有候选的位置用 `measureTrial` 保存实际不符合项，逐项说明完整挂载、结构和行为接入的结果。
4. **先验证再扩展**。新计划启用 `contentReview`、`businessReview`、`pageReview`、`visualReview` 和 `layoutReview`。逐页登记 `brief`、`scene`、`review`、`automatic`、`regions`、`decisions` 和需交互回放的位置。用 `scripts/delivery-audit.js` 的 `preflight` 从简报复算，核对增减位置及 `portfolio` 跨页重复提示。大改版先用 `pilot` 跑总览、高频列表和复杂办理，再扩展到其余入口。旧计划回放标清缺少的证据。

**没有合适原件也要交付完整业务。** 逐项处理 `contentPlan`。按[内容定制与跨页选择](references/content-and-portfolio.md)保留有权查看的字段、动作与反馈。利用合适的子件，缺口用项目设计规范专门制作。跨页复核同一原件是否承担不同任务，只有真实数据试接通过且效果更好才换。不要把失败的候选或定制区计作原件。

## 让原件适应业务环境

按[原件接口](components/README.md)在挂载时传入环境。独立区域用 `placement: "standalone"`，表格内的页脚用 `"inline"`。分页已有独立边界时收掉内部分隔线。按实际背景设置 `mode`，密集区先试 `density: "compact"`。处理长金额、空值和窄栏时先调整宿主空间，再选合适的形态。

原件的凹角和对应箭头、纹理和阴影、选态和命中区需要一起保留。通过公开参数和主题变量适配。避免注入内部样式、移动单独部件、用不透明外壳填平缺口或剪掉焦点环。优先完整挂载。需要宿主表单、键盘和原生提交时试用同源嵌入 `embedBusiness`，核对接入与销毁。只复用结构时，宿主需补齐样式、事件和键盘行为，单独核对差异。遇到冲突先检查容器、依赖和变量，再考虑换原件。

按[设计模式](references/design-modes.md)决定表现力度。默认现代精致，核对与高频处置优先稳定清晰。定制图形仅用于允许的区域。已有产品使用 `projectMode: "existing"`，从项目读取 `system`。新建或明确放弃旧视觉时按[主题与材质](references/themes.md)选色。确认后跨页复用同一套 `design.system`，未经用户确认不改项目锁。明暗模式分别安排画布、卡面、槽位与浮层。变量要覆盖伪元素、渐变、SVG 和交互状态，系列颜色绑定稳定键。

## 在成品页验收

- **业务与布局**。按[逐页结构检查](references/page-review.md)核对主体、分区、操作和返回。固定数据、权限、主题与视口比较改前改后。首屏静止、无色、无悬停时也应看得出范围、选中对象、异常和下一步。按[细节验收](references/craft.md)检查遮挡、点击、键盘、长值、空结果、错误恢复和断点两侧。桌面工作台验证 1920、2560、3440 CSS 像素及用户反馈尺寸，测实际业务网格、侧栏两态和窄屏。按需在 scene.geometry 登记 panels、galleries、bands 与 flatNavigation，核对绘制边界、图像占比、行对齐和导航选态。逐页声明 `review.bands`，从实际卡面测标题、读数和操作区，声明同线的差值不超过 1 CSS px。自然增长区说明原因，无需统一高度。
- **读图与多样性**。相邻卡片和同屏图形重复时，先查是否服务同一组可比对象。相同指标只突出一次。构成要有共同分母，排名的排序字段、读数和图形须相符。不同问题尽量采用各自合适的表达，同组保留一致尺度。逐条复核提醒，避免为了增加种类引入无依据的装饰。
- **实测状态**。用 `capture` 采集成品页真正可见的区域，包括开放的 Shadow DOM。按前述回放说明用 `replay` 比对同主题、同尺寸的常态、悬停、键盘焦点和选中态。选中只触发可恢复的操作。在容器断点两侧测文字到真实色块四边的距离，覆盖相邻悬停、键盘和禁用。检查截图和实际命中，核对箭头与凹角、表面层次、分页内外边界。发现偏差先修复共享原因并复测调用处。
- **报告**。按浏览器与主题执行 `audit`，在改版前冻结 requiredScenes，逐条检查真实业务键、首屏可操作性、滚动列与交互状态，独立验算数值、明细、导出和操作结果。按[同口径比较](references/quality-review.md)分别报告固定输入与独立改版的 `quality`、`funnel` 和 `reuse`。用 library.breakdown 按任务定位单候选，区分需求、界面位置、父子件、实例和种类，分列完整挂载、同源嵌入、结构及嵌套。样式完整性、视觉特征与交互证据分开验收，标明未测和失败。交付可复核的证据、取舍和剩余限制。
