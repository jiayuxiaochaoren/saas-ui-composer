# SaaS UI Composer

针对 **SaaS 和后台管理系统** 的 Codex Skill。读懂现有项目的角色、数据和操作，再决定首屏该展示什么、哪些区域随选择联动、哪些区域应独立排版。随附 Orbit 工作台、12 套离线业务模板和设计模式对照页。

A Codex skill for designing and reviewing SaaS dashboards and internal tools. Includes offline, interactive templates, a rule-based layout planner and browser checks. The skill and examples are written in Chinese.

[下载已发布版本](https://github.com/jiayuxiaochaoren/saas-ui-composer/releases/latest/download/saas-ui-composer.zip) · [一句话改版](#一句话改版) · [安装](#安装) · [页面设计流程](saas-ui-composer/references/page-layout.md) · [编排器输入](saas-ui-composer/references/brief.md) · [MIT](LICENSE)

## 一句话改版

在已有项目中，打开要调整的工作台，直接告诉 Codex 想改什么。

> 用 $saas-ui-composer 优化一下这个 ERP 工作台。

整页优化默认按 **L3 深度改版** 处理。先找出用户进入页面后要做的第一件事，再用相同数据和权限试排不同结构。条件允许时比较三种方向，自行选优并实现一版。如果想先看方案，可以补一句「先给我三版预览，暂时不改代码」。

| 你可以这样说 | 改版幅度 | 主要改动 |
| --- | --- | --- |
| 只微调间距 | L1 细节优化 | 修复指定问题，检查悬停、焦点等关联状态 |
| 保留布局，提升质感 | L2 视觉升级 | 调整字阶、分组、对齐和反馈，保留原操作路径 |
| 优化一下工作台 | L3 深度改版 | 重排首屏主次、区域比例和常用入口 |
| 大胆探索全新交互 | L4 创意重构 | 比较新旧操作方式，保留常规视图和返回路径 |

**以经营工作台为例**，如果店长每天先核对近七日净额，而七天里只有一天有交易，可以用紧凑的逐日表展示采购、销售、零售，把商品和仓库数量移到对应入口旁。选中日期后更新当日读数，七日合计保持不变。零值和缺失分别展示。

改版时保留业务接口、权限和已确认的项目约定。「保留品牌色」仍允许重排内容，「不动布局」会限制改动范围。验收时用同一视口、日期和筛选条件对照前后页面，检查第一眼能否找到关键依据、下一步是否容易完成。只换色、缩小卡片或多放一排按钮，不能证明深度改版有效。详见[改版判断与验收](saas-ui-composer/references/redesign.md)。

## 在线体验

**[打开 Orbit 订阅工作台](https://jiayuxiaochaoren.github.io/saas-ui-composer/)**　·　[主题配色](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=appearance)　·　[组件参考](https://jiayuxiaochaoren.github.io/saas-ui-composer/#catalog)　·　[自定义编排](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner)

**[打开行川物流调度](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html)**　·　[派车工作台](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html#dispatch)　·　[运输线路](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html#routes)　·　[线路地图](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html#routes?view=map)　·　[仓网管理](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html#depots)　·　[经营分析](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html#reports)

**行川物流**　选一张待调度运单，指派车辆并发车，再到[在途追踪](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html#tracking)查看车辆位置。两套演示均使用模拟数据，无需登录。浏览器允许本地存储时，物流调度会保留本机操作，可在「演示设置」中恢复初始数据。

**Orbit**　点击下图进入黑透白主题的组件参考页。选择回访时间线上的客户，日程详情会同步更新。也可以在[续费跟进](https://jiayuxiaochaoren.github.io/saas-ui-composer/#renewal)切换客户、填写联系记录，查看队列与进度的变化。工作台刷新后还原演示数据。

[![Orbit 订阅工作台 · 黑透白主题的组件参考页，展示回款、日程、商机和客服值班](previews/catalog.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/#catalog)

**试试原地换肤**　在[客服值班卡片](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=cards)接手一条会话，或在[精细输入](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=precision)选中评分。打开工作台左下角的外观设置，切换深浅配色。卡面、流线、图表和控件会跟着变化，已接手的记录和评分会保留。

### 从业务任务选组件

在[物流调度组件](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=operations)里试试三组联动。切换运输方向，地图与卡片会一起更新。选择送达时段，查看哪些车能承接该时段最重的一单。选中时限分组后接手异常，再撤销，核对待办数量。

[![黑透白主题下的双向线路卡、线路地图、分时货量、可用运力、时限分组和异常处置](previews/operations.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=operations)

| 在编排器中试用 | 改变条件后检查 |
| --- | --- |
| [运输线路](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=routes) | 去掉站点坐标，保留双向对照。改成检索任务，回到可筛选的明细表 |
| [仓网管理](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=depots) | 选站决定到发记录。去掉重量后，撤下分时货量和运力匹配 |
| [派车核载](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=capacity) | 缺少车辆可用状态或单车上限时，只保留任务核对 |
| [当班时限](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=shift) | 去掉当前业务时间，停止推断逾期 |
| [经营分析](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=reports) | 选日期后按线路比较准时率。缺少时间维度时，只按线路比较 |

[查看编排器截图](previews/planner-routes.png)。生成页面时，先检查项目里能直接使用的控件，再按[业务关系和可用字段](saas-ui-composer/references/domain-layouts.md#物流调度与跨业务复用)选择布局。`design.reuse` 给出组件示例、字段绑定、联动和缺数据时的替代方式。比如会议室预约也要核对单次人数、单间容量与可用状态。迁移这种判断时，沿用目标项目的文案、颜色与权限。

### 六种卡片怎么组合

![分派运单、车辆切换、月台照明、收入对比、结算与入库趋势](previews/dispatch-cards.png)

在[展示卡片](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=cards)中，先用[异形结构卡](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=cards&item=card-cutout)换一辆空闲车，再从[纯色强调卡](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=cards&item=card-solid)分派运单。两张卡的数量会一起变化，撤销后一起恢复。还可以用[局部光晕卡](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=cards&item=card-glow)调节月台照明，用[柔和渐变卡](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=cards&item=card-gradient)切换运输收入周期，在[纹理装饰卡](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=cards&item=card-texture)隐藏结算金额，或在[内容融合卡](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=cards&item=card-integrated)按时段核对入库量。

打开[自定义编排中的运输异常调度](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=dispatch)。桌面端的建议是先突出异常等级，再在当前运单旁展示延误趋势。移除「上报时间」或改用移动端，辅助图会收起。把主要动作改为「检索与核对」，页面改用明细表。命令行的 `design.cards` 也会给出[组合理由与适用条件](saas-ui-composer/references/component-design.md#卡片层次与操作反馈)。

## 七套后台截图

点击行川物流总览图进入交互演示，点击其他图片查看原图。也可以在订阅工作台的[业务模板](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=templates)中切换业务模块，比较不同任务下的信息层级。

**行川物流 · 杭州日班**　[在线体验](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html) · [调度总览](previews/dispatch-overview.png) · [宽屏调度](previews/dispatch-wide.png) · [派车工作台](previews/dispatch-dispatch.png) · [运单管理](previews/dispatch-orders.png) · [在途追踪](previews/dispatch-tracking.png) · [异常中心](previews/dispatch-exceptions.png) · [仓网管理](previews/dispatch-depots.png) · [双向卡片](previews/dispatch-routes.png) · [线路地图](previews/dispatch-route-map.png) · [经营分析](previews/dispatch-reports.png) · [宽屏分析](previews/dispatch-reports-wide.png)

[![行川物流调度总览，在途地图、异常待办与按送达时限排序的运单](previews/dispatch-overview.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html)

**清和医疗 · 医院运营**　[全院概览](previews/medical-hospital.png) · [住院管理](previews/medical-admissions.png) · [床位管理](previews/medical-beds.png) · [药房管理](previews/medical-pharmacy.png) · [收费结算](previews/medical-billing.png) · [经营分析](previews/medical-reports.png) · [门诊总览](previews/medical-overview.png) · [预约登记](previews/medical-appointments.png) · [分诊叫号](previews/medical-queue.png) · [医生排班](previews/medical-schedule.png)

[![清和医疗的病区分布、床位状态与分床申请](previews/medical-beds.png)](previews/medical-beds.png)

**栖光智能家居 · 全屋总览**

[![栖光智能家居 · 选择房间、调光和全屋场景，查看用电与自动化计划](previews/home-overview.png)](previews/home-overview.png)

| 生产监控 · 值班总览 | AICS Studio · 视频解说制作总览 |
| --- | --- |
| [![当班产出、未恢复报警与产线工位矩阵](previews/production-overview.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/previews/production-overview.png) | [![上次剪辑、项目分布、处理任务和待审核版本](previews/aics-overview.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/previews/aics-overview.png) |
| [产线监控](previews/production.png) · [设备台账](previews/devices.png) · [报警处置](previews/alerts.png) | [项目库](previews/aics-projects.png) · [时间轴](previews/aics-timeline.png) · [音乐库](previews/aics-music.png) · [任务中心](previews/aics-tasks.png) |
| **商家后台 · 店铺概览** | **招聘台 · 招聘总览** |
| [![销售趋势、商品表现、渠道贡献和订单履约](previews/commerce-overview.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/previews/commerce-overview.png) | [![岗位进度、面试安排、阶段停留与团队历史指标](previews/hiring-overview.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/previews/hiring-overview.png) |
| [商品表现](previews/products.png) · [订单管理](previews/orders.png) · [履约分析](previews/fulfillment.png) | [候选人](previews/hiring-candidates.png) · [岗位](previews/hiring-jobs.png) · [面试日程](previews/interviews.png) |

GitHub Pages 提供 Orbit 订阅工作台和行川物流调度的交互演示，更多交互示例见[离线业务模板](#离线业务模板)。视频解说截图来自新版 AICS Studio，使用公开版插画和模拟波形。下载包里的视频模板是轻量离线版。

## 安装

本页介绍仓库源码中的功能。发行包和在线演示可能晚于源码更新。

下载上方压缩包，解压后将其中的 `saas-ui-composer` 文件夹放进个人技能目录或项目的 `.agents/skills/`。检查文件夹下能直接看到 `SKILL.md`。也可以克隆仓库，从源码安装到个人目录。

```sh
git clone https://github.com/jiayuxiaochaoren/saas-ui-composer.git
cd saas-ui-composer
mkdir -p "$HOME/.codex/skills"
test ! -e "$HOME/.codex/skills/saas-ui-composer" && cp -R saas-ui-composer "$HOME/.codex/skills/"
```

上面的命令遇到已有安装时会跳过复制。保留本地改动后再更新。打开一个新的 Codex 会话，在目标项目中试试这条指令。

> 用 $saas-ui-composer 改造订单售后页。客服逐单核对退款凭证，主管看超时分布。保留现有权限、查询参数与导出。分别检查 390、1440、2560 px 的首屏、队列只剩两项和长筛选值。

## 在本地预览

下载并解压后，直接用浏览器打开 `saas-ui-composer/assets/orbit.html`，无需构建或登录。侧栏可切换工作区，选择「自定义编排」可以调整业务场景和字段。源码仓库也提供 `index.html`。

### 场景动效

打开[场景动效](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=motion)，在订阅分析、空间控制和资金计划之间切换。三个示例均使用模拟数据，刷新后重置。

| 预览 | 可以尝试的操作 |
| --- | --- |
| [订阅分析](previews/motion-revenue.png) | 排除一类回款，比较净变化，按方向键选中日期后打开原始回款单 |
| [空间控制](previews/motion-space.png) | 从平面图选房间，切换模式，调节温度和灯光，撤销本区操作 |
| [资金计划](previews/motion-cash.png) | 切换预算科目试算可用余额，筛选待付账单，保存或撤销分配 |

[交互索引](saas-ui-composer/references/dawn-patterns.md)按操作目的整理 DawnUI 的 205 项参考，列出三个案例的源码位置、迁移条件和验收方法。上游采用 [PolyForm Noncommercial 1.0.0](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/LICENSE.md)。本项目的示例和控件独立实现，未打包上游组件和素材。

### 一个例子，续费跟进

初次打开时，左侧队列标出当前客户，详情栏复述客户名。切换客户会更新席位、历史和回款，右侧批次概览仍统计整批客户。已完成记录把简短结论与历史合在一起。销售看板则只对齐阶段头，各列按工作量自然结束。

![续费跟进的客户队列、选中客户、证据和整批概览](previews/renewal-aligned.png)

### 智能家居与常用交互

在离线 Orbit 的「组件参考 → 业务模板」点智能家居的预览图进入住宅控制台。试着把客厅灯光调暗，切到观影再撤销，核对三个房间是否恢复。可到「自动化」试填重叠时段、保存计划、模拟执行，在操作记录里核对结果。示例不连接设备，刷新后恢复。视频解说保留在独立工作区。

[全屋总览](previews/home-overview.png) · [设备管理](previews/home-devices.png) · [自动化](previews/home-rules.png) · [用电分析](previews/home-energy.png) · [操作记录](previews/home-log.png)

在「组件参考」的「展示卡片」和「数据图表」里，点击「重播动效」可以看主金额逐位滚入、图表依次展开。待接手数量直接显示真实值。切换周期不会重播，开启减少动态效果时直接显示数据。

在线与离线工作台的组件参考提供 60 个可按名称定位的示例。按 Ctrl K 或 ⌘ K 输入组件名，回车定位。查看[控件与验收表](saas-ui-composer/references/dawn-patterns.md)了解约束和键盘操作。

| 组别 | 可以尝试的交互 |
| --- | --- |
| [物流调度](previews/operations.png) | 比较往返、按时段查运力、定位并接手即将逾期的异常 |
| [展示卡片](previews/card-library.png) | 从回款金额进入明细，选时段核对响应时长。接手一条超时会话后切换主题，查看卡面、流线和图表的变化，再撤销接手 |
| [开关与滑块](previews/kit-tactile.png) | 切换专注模式、模拟断连回退、三态及限选勾选、拖动波形与对比条、长按确认、撤回投票 |
| [加载与进度](previews/components-loading.png) | 续传分片、只重试失败项、取消对账、暂停摘要、保留旧图刷新、逐页追加 |
| [精细输入](previews/kit-precision.png) | 席位步进、双端价格区间、导出比例锁、容量换算、金额输入、分格验证码、快捷键录制、评分 |
| [选择与排期](previews/kit-choice.png) | 日期范围、重复日期、跨日免打扰、搜索多选、组织树、地址级联、时段预约、套餐计费 |
| [操作与反馈](previews/kit-flow.png) | 拖动排序、二次确认开关、成员选择、金额隐私、撤销与重做、行内重命名、分组通知、可撤销归档 |

### 改版幅度和设计模式

改版幅度决定哪些区域可以调整。[设计模式](saas-ui-composer/references/design-modes.md)决定如何表现这些区域。比如对账页能重排筛选区和凭证依据，同时沿用稳定的金额列和复核控件。

打开离线版 [modes.html](saas-ui-composer/assets/modes.html)，选择 AI Agent、项目协作或出海经营，在同一批数据上切换「经典稳健」「现代精致」「品牌特色」「创意探索」。在 [Orbit 编排器](saas-ui-composer/assets/orbit.html?tool=planner)中选择「已有项目」，填写「改版要求」，即可查看幅度、试排方向和验收要点。已锁定的项目沿用确认过的设计规范。页面试用不会覆盖项目偏好。

### 离线业务模板

跨页预览时，请将 `saas-ui-composer/assets/` 下的 14 个 HTML 文件放在同一目录。智能家居、物流调度和医疗管理可分别打开 `home.html`、`dispatch.html` 和 `medical.html`。在 Orbit、生产、电商、招聘和视频解说中，点击左上角的场景名切换，按 Ctrl K 或 ⌘ K 搜索模块和记录。打开下载版即可在本机操作，页面使用模拟数据。最新代码请使用仓库主分支，发行包按版本更新。

| 离线文件 | 可以尝试的操作 | 截图与参考 |
| --- | --- | --- |
| [agent.html](saas-ui-composer/assets/agent.html) | 跟踪一次模拟运行，选中步骤查看工具调用及回执 | [AI Agent 工作台](saas-ui-composer/references/templates.md#可操作的页面) |
| [project.html](saas-ui-composer/assets/project.html) | 切换看板、甘特图与负载，改期后检查依赖和成员工时 | [项目协作](saas-ui-composer/references/templates.md#可操作的页面) |
| [launch.html](saas-ui-composer/assets/launch.html) | 保持业务数据不变，切换首屏结构和视觉语言 | [出海工作台对照](saas-ui-composer/references/layout-diversity.md#出海工作台对照) |
| [crm.html](saas-ui-composer/assets/crm.html) | 从客户跟进进入商机，查看合同与回款 | [弦光 CRM](saas-ui-composer/references/templates.md#弦光-crm) |
| [finance.html](saas-ui-composer/assets/finance.html) | 从收支趋势查当日流水，追踪付款和回单 | [衡序财务](saas-ui-composer/references/templates.md#衡序财务) |
| [`medical.html`](saas-ui-composer/assets/medical.html) | 从排班表选空档，用虚构信息登记预约、报到取号、叫号并完成接诊。刷新后恢复示例 | [总览](previews/medical-overview.png) · [排班](previews/medical-schedule.png) · [分诊](previews/medical-queue.png) |
| [`dispatch.html`](saas-ui-composer/assets/dispatch.html) | 在派车工作台选车，发车后上报并处置异常，完成签收和回单核验 | [总览](previews/dispatch-overview.png) · [派车](previews/dispatch-dispatch.png) · [异常](previews/dispatch-exceptions.png) · [分析](previews/dispatch-reports.png) |
| `home.html` | 选择房间，调节设备，切换全屋场景，模拟定时计划 | [全屋总览](previews/home-overview.png) · [用电分析](previews/home-energy.png) |
| `production.html` | 选产线与班次，确认告警、登记处置、复核恢复 | [移动端](previews/production-mobile.png) · [宽屏](previews/production-wide.png) · [设备清单](previews/equipment-hover.png) |
| `commerce.html` | 按期间和渠道分析销售，追查订单，模拟发货和导出 | [移动端](previews/commerce-mobile.png) · [宽屏](previews/commerce-wide.png) |
| `hiring.html` | 切换岗位、阶段和名片视图，查看履历、改约面试、推进阶段 | [移动端](previews/hiring-mobile.png) · [宽屏](previews/hiring-wide.png) |
| `studio.html` | 选中分镜改字幕，到曲库试听并应用配乐，返回原版本 | [项目列表](previews/projects.png) · [六轨时间轴](previews/timeline.png) · [配乐](previews/music.png) · [移动端](previews/timeline-mobile.png) |

物流调度有 12 个页面。在仓网管理切换站点，按时段或流向查运单，点空闲车辆卡核对运力。在运输线路中按仓库和状态筛选，切换双向卡片与线路地图可以继续查看同一方向的运单。地图支持临时输入站点经纬度，按直线展示相对位置。展开送达时限查看待办，确认发车后在地图上追踪。经营分析可按日期、仓库、客户、司机或线路查看签收表现，筛选晚到运单并导出。前六日为模拟明细，今日随当班签收更新，运费与直接成本均为演示测算。可以在车辆管理登记维保，回到派车工作台确认该车已从可选列表移除。按运单号检索操作记录，核对派车、发车与回单核验。浏览器允许本地存储时会保留模拟班次，可在「演示设置」中恢复初始数据。[物流模板索引](saas-ui-composer/references/templates.md#行川物流)列出页面入口与业务约束。

对照[操作记录](previews/operation-log.png)、[行内详情](previews/store-log.png)和[角色权限](previews/roles.png)，了解如何组织[独立页面和页内操作](saas-ui-composer/references/admin-composition.md)。不同数据条件下也可以调整首屏，参见[仅提供报警状态](previews/production-variant.png)、[无渠道和商品图片](previews/commerce-variant.png)、[大批量筛选且无排期](previews/hiring-variant.png)。

用[生产监控编排器](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=production)删除工艺顺序字段，观察简报变化。布局选择、组件和权限取舍见[业务场景编排](saas-ui-composer/references/domain-layouts.md)，上游实现对照见 [Square UI 场景索引](saas-ui-composer/references/square-atlas.md)。

## 订阅工作台与参考库

[体验续费跟进](https://jiayuxiaochaoren.github.io/saas-ui-composer/#renewal) · [宽屏局部](previews/renewal-aligned.png) · [常用桌面](previews/renewal-desktop.png) · [手机详情](previews/renewal-mobile.png) · [页面编排与验收](saas-ui-composer/references/page-layout.md)

双击 `index.html` 查看本地示例。完整离线版 `orbit.html` 可以单独打开，已包含脚本、样式、图标和图标许可。示例业务日期固定在 2026 年 11 月 30 日。金额是人民币，日程使用北京时间。数据均为模拟数据，编辑结果与密度在刷新时还原。默认使用「黑透白」。链接中的 `theme` 可以指定其他配色，在外观设置中选择「恢复默认」即可回到黑透白。

| 想看什么 | 打开 |
| --- | --- |
| 等尺寸骨架、八种加载动画、局部刷新、报表进度和下载 | [加载与进度](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=loading) · [桌面](previews/components-loading.png) · [移动端](previews/components-loading-mobile.png) |
| 拆分按钮、快捷菜单、状态徽标、审批、收藏、标签增删 | [按钮与标签](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=actions) · [预览](previews/components-actions.png) |
| 半选、列显隐、排序、范围联筛、批量复核与撤销 | [批量处理](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=batch) · [预览](previews/components-batch.png) |
| 选择或拖放 CSV、核对列映射与行级错误、模拟导入 | [文件导入](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=imports) · [预览](previews/components-import.png) |
| 在一个页面操作组件，点时间线看日程，试用商机卡、热力图、筛选和状态 | [组件参考](https://jiayuxiaochaoren.github.io/saas-ui-composer/#catalog) |
| 查看和下载 32 个常用图标，四种样式 | [业务图标](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=icons) · [图标预览](previews/icons.png) |
| 查看黑透白主题下的工作台 | [组件参考](previews/catalog.png) · [回款概览](previews/orbit-overview.png) · [外观设置](previews/appearance.png) |
| 查看细节与设计依据 | [日程](previews/schedule-detail.png) · [商机](previews/lead-detail.png) · [回款](previews/receipt-detail.png) · [Base UI 组件对照](saas-ui-composer/references/base-ui.md) |
| 模拟登录、退出，切换通知，试验保存失败和重试 | [登录与开关](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=access) · [预览](previews/access.png) |
| 试用仪表、瀑布图、直方图、箱线图、交叉热力图并核对来源 | [回款分析](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=charts) · [预览](previews/charts.png) |
| 从 29 个场景切换 22 种布局，补充项目组件，导出 JSON 和 CSS | [自定义编排](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner) |
| 切换十套场景主题、四套经典配色与两种密度，导出主题 CSS | [外观设置](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=appearance) · [配色说明](saas-ui-composer/references/themes.md) |
| 核对数据与操作 | [回款概览](https://jiayuxiaochaoren.github.io/saas-ui-composer/#overview) · [明细](https://jiayuxiaochaoren.github.io/saas-ui-composer/#ledger) · [销售管道](https://jiayuxiaochaoren.github.io/saas-ui-composer/#pipeline) · [续费跟进](https://jiayuxiaochaoren.github.io/saas-ui-composer/#renewal) · [跟进日程](https://jiayuxiaochaoren.github.io/saas-ui-composer/#schedule) |
| 检查超宽屏与下拉细节 | [销售管道](previews/pipeline-wide.png) · [续费详情](previews/renewal-wide.png) · [已跟进](previews/renewal-done.png) · [窄桌面](previews/renewal-narrow.png) · [2 倍下拉控件](previews/select-2x.png) |

**配色选择**　在自定义编排中选择项目阶段。新项目与整套重新设计按业务推荐内置色板。已有项目沿用已确认的配色和控件规范，仍可重排未锁定的区域。演示页用当前工作台模拟宿主。也可以明确指定配色。自动化接入使用 [projectMode 与 system](saas-ui-composer/references/brief.md)。

## 用在另一个项目

遇到组件库未收录的需求，先看[如何沿用项目规格](saas-ui-composer/references/component-design.md)。在[视频编排器](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=studio)展开「补充项目组件」，参照[实拍样例](previews/studio-planner.png)输入控件名、交互方式和现有参照。切换查看与编辑，比较控件规格、动作权限与恢复方式。复用同一份 `system` 即可对照不同页面的尺寸和颜色。命令行支持 `node saas-ui-composer/scripts/compose.js brief.json --css`。

### 让新组件继承主题

在[自定义编排](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner)中补充一个项目组件，例如「旁白音量」，选择「精确调值」。展开右侧「组件规范」，切换简报配色，查看滑轨、已调区和手柄各自使用的变量。简报配色独立于工作台外观，业务模板截图保留原场景的配色。

- 13 类交互都会生成 `design.color.bindings` 和换肤验收说明。把解析后的 `design.system` 传给下一个模块，可沿用同一套颜色和尺寸。
- 「导出控件 CSS 变量」与命令行 `--css` 共用配色逻辑，包含图表系列、可读文字、按钮前景、状态色、阴影和下拉箭头。指定项目配色时，编排器保留显式值，并在 `warnings` 里列出对比度问题。
- 按[主题绑定指南](saas-ui-composer/references/themes.md#按部位绑定主题)使用[换肤检查脚本](saas-ui-composer/scripts/theme-audit.js)，核对渲染后的控件、伪元素、渐变与 SVG。客户标识、原图和实景灯光等保留内容原色。

[![自定义编排中的项目控件和颜色变量](previews/planner-colors.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=studio)

### 命令行示例

Codex 从实际项目中提炼任务和字段。命令行工具接收结构化输入，输出布局建议和验收方法。以下示例可从仓库根目录直接运行，使用 Node.js 18 或更高版本。

```sh
node saas-ui-composer/scripts/compose.js --text <<'JSON'
{
  "designRequest": "优化一下续费工作台",
  "projectMode": "existing",
  "system": {"name": "示例工作台", "brand": "#28594f"},
  "role": "客户成功专员",
  "entity": "订阅",
  "goal": "按到期日逐一核对客户并记录结果",
  "intent": "triage",
  "fields": {"deadline":"expiresAt","owner":"assignee","stage":"status"},
  "access": "write"
}
JSON
```

`designRequest` 描述希望如何改版，`goal` 描述业务目标。上例的绿色仅作演示。去掉 `--text` 可查看 `design.revision` 的判断依据、试排方向和验收要点。脚本只生成建议，实际页面仍需结合项目代码和渲染结果验证。详见[简报参数](saas-ui-composer/references/brief.md#一句话调整已有界面)。

参考 [技能入口](saas-ui-composer/SKILL.md)、[上游案例对照](saas-ui-composer/references/reference-atlas.md)、[模板索引与迁移注意事项](saas-ui-composer/references/templates.md)。可用 [控件样式](saas-ui-composer/assets/controls.css) 与 [几何检查脚本](saas-ui-composer/scripts/geometry-audit.js) 独立校验项目。

[所有控件的间距与交互状态](saas-ui-composer/references/craft.md#内容边界与状态检查)按角色决定对齐轴。可以在[跨状态测量](saas-ui-composer/references/reference-atlas.md#跨状态测量)中使用常态基线检查四边距离、内容位置和实际命中区域。

## 更新与复测

编辑 `demo/`、`index.html` 或共享编排脚本后，在项目根目录重建单文件模板。以下检查使用 Node 18+，浏览器测试需要可加载的 Playwright 和本地浏览器。可用 `CHROMIUM` 指定 Chromium 可执行文件。

```sh
for name in scenes home dispatch medical finance crm agent project launch modes sample; do
  node "scripts/build-$name.cjs" || exit 1
done
for file in scripts/build-*.cjs; do
  node "$file" --check || exit 1
done
node --test tests/*.test.cjs
```

浏览器测试从仓库根目录运行。按需安装 Playwright 和浏览器，离线示例本身没有这些依赖。

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium webkit
node tests/planner-revision.cjs
node tests/planner-modes.cjs
node tests/mode-lab.cjs
node tests/scenes.cjs
node tests/home.cjs
ENGINE=webkit node tests/home.cjs
node tests/dispatch.cjs
node tests/dispatch-depots.cjs
node tests/dispatch-routes.cjs
node tests/dispatch-route-scale.cjs
node tests/dispatch-reports.cjs
ENGINE=webkit node tests/dispatch-reports.cjs
node tests/kit-library.cjs
node tests/card-library.cjs
node tests/card-six.cjs
node tests/operations-kit.cjs
node tests/operations-planner.cjs
node tests/card-themes.cjs
node tests/control-themes.cjs
node tests/scene-themes.cjs
node tests/theme-audit.cjs
node tests/tactile-kit.cjs
node tests/precision-kit.cjs
node tests/choice-kit.cjs
node tests/flow-kit.cjs
node tests/admin.cjs
node tests/activity.cjs
ENGINE=webkit node tests/activity.cjs
node tests/roles.cjs
node tests/production.cjs
node tests/commerce.cjs
node tests/hiring.cjs
node tests/studio.cjs
node tests/loading-library.cjs
node tests/action-library.cjs
node tests/batch-library.cjs
node tests/import-library.cjs
node tests/access-library.cjs
node tests/chart-library.cjs
node tests/chart-intro.cjs
node tests/number-intro.cjs
node tests/control-labs.cjs
node tests/motion-lab.cjs
node tests/scene-contrast.cjs
node tests/browser.cjs
node tests/surfaces.cjs
ENGINE=webkit node tests/surfaces.cjs
node tests/layout.cjs
ENGINE=webkit node tests/layout.cjs
node tests/geometry.cjs
ENGINE=webkit node tests/geometry.cjs
node tests/templates.cjs
node tests/themes.cjs
```

更新模板截图和编排器缩略图后，重新打包 Orbit。

```sh
node scripts/preview-scenes.cjs
node scripts/preview-dispatch.cjs
node scripts/preview-motion.cjs
node scripts/build-sample.cjs
node scripts/preview-themes.cjs
```

`templates.cjs` 会运行[宽屏检查](saas-ui-composer/scripts/workspace-width.cjs)，也可单独运行 `node saas-ui-composer/scripts/workspace-width.cjs`。新增独立模板时，登记工作区、首屏网格和面板，核对 1920、2560、3440 CSS px 下的可用宽度和两侧留白。见[宽屏验收](saas-ui-composer/references/page-layout.md#宽屏验收)。

`home.cjs` 逐页检查智能家居的设备筛选、操作记录与自动化弹窗，`activity.cjs` 覆盖另四套后台的操作记录。两者都检查打包后实际显示的下拉框，包含箭头内缩、文字余量与控件缺失。新增独立页面时，在页面和弹窗各自的测试中列出 `requiredControls`，并断言 `controlIssues` 为空。

`dispatch.cjs` 检查物流调度的 12 个页面与 9 种视口，另测侧栏折叠及断点两侧。`dispatch-depots.cjs` 核对站点切换、时段与流向筛选、空闲运力和键盘操作。`dispatch-routes.cjs` 和 `dispatch-route-scale.cjs` 验证视图切换、坐标预览与密集站点。`dispatch-reports.cjs` 核对经营分析的准时率、仓间流向、分时签收、明细筛选与 CSV。`card-six.cjs` 验证新增卡片的操作与联动。

改动医疗管理示例后依次运行 `node scripts/build-medical.cjs`、`node scripts/preview-medical.cjs` 和 `node scripts/build-sample.cjs`。使用 `node tests/medical.cjs` 测试预约、号源、接诊和记录，使用 `node tests/medical-layout.cjs` 检查六个页面的响应式布局。

改动住宅示例后运行 `node scripts/build-home.cjs`、`node scripts/preview-home.cjs`、`node scripts/build-sample.cjs`，依次更新演示、五张截图与离线缩略图、工作台。

`layout.cjs` 检查业务范围、主从切换、筛选、对齐边和看板自然列高，并注入错位与错绑验证检查有效。`browser.cjs` 验证业务流程与编排器，`geometry.cjs` 检查 320–3440 CSS px 的页面和弹窗，并扫描未标记的整行操作。`surfaces.cjs` 比较交互前后的内容位置与四边留白，含[宽屏销售管道的悬停效果](previews/orbit-pipeline-hover.png)。`templates.cjs` 独立打开打包的技能样例。`themes.cjs` 检查 14 套主题下各视图的纯色背景文字对比度。`control-themes.cjs`、`scene-themes.cjs` 和 `card-themes.cjs` 在保留操作状态的同时检查换肤。`theme-audit.cjs` 核对编排器导出结果并注入错误验证检查脚本。`preview-themes.cjs` 将离线模板中的同一组业务卡片并排渲染到对照图。`preview-scenes.cjs` 从四个实际场景生成预览和缩略图。只改编排规则时可跳过截图生成，运行 `build-sample.cjs` 同步离线版。`scenes.cjs` 验证两个入口的模板、图标与编排选项。`admin.cjs` 验证模块导航、前进后退、角色权限、记录搜索与移动端抽屉。`activity.cjs` 和 `roles.cjs` 验证共享列表和权限对照。四个业务测试独立执行操作流程，`scene-contrast.cjs` 抽检实体背景上的文字。设置 `ENGINE=webkit` 可在 WebKit 复测这些脚本。

### GitHub Pages

先运行 `node scripts/build-dispatch.cjs` 更新物流模板，再运行 `node scripts/build-sample.cjs --pages` 生成 `dist/pages/`。使用 `node scripts/preview-orbit.cjs` 从这份构建重拍 README 的黑透白工作台截图。运行 `node tests/pages.cjs` 检查两套演示的交互、相互跳转及静态截图入口。发布目录只包含 Orbit 的 `index.html`、行川物流的 `dispatch.html`、许可、`.nojekyll` 和 [截图清单](scripts/pages-gallery.cjs) 中的 PNG。视频截图与离线模板分开维护。

站点使用 `gh-pages` 分支根目录。更新时将上述发布目录同步到该分支，发布后可用 `node tests/pages.cjs --live` 检查 README 的线上入口。

## 许可与致谢

原创代码、文档和插画使用 [MIT License](LICENSE)。设计方法参考了 [Dashboard Design Skill](https://github.com/abdiraimov-otabek/dashboard-design-skill) 和 [Square UI](https://github.com/zerostaticthemes/square-ui)。[场景索引](saas-ui-composer/references/square-atlas.md)记录了观察结果和参考版本。上游模板的源代码与素材适用各自的许可。

本项目独立编写示例。动作图标从 [Phosphor](https://github.com/phosphor-icons/react) 按需内嵌，保留 [MIT 许可](demo/PHOSPHOR-LICENSE.txt)。`demo/phosphor.json` 是离线子集，共 174 个图标，图标页按四类业务展示其中 32 个。仅在增加新图形时，需准备 `@phosphor-icons/react@2.1.10`、React 和 React DOM，运行 `node scripts/import-phosphor.mjs` 再重新打包。设备、商品和候选人插画由本地 SVG 绘制。
