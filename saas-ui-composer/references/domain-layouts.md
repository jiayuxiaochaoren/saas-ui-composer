# 从业务证据到可交互页面

[Orbit](../assets/orbit.html) 与六套业务模板共用一份[编排器](../assets/orbit.html?tool=planner)。生产、电商、招聘、视频按[工作区与内容组合](admin-composition.md)组织 14 个业务模块。智能家居和物流调度各有独立导航。跨模板跳转需保留七个 HTML 的相对位置。物流示例可在浏览器本地保存班次。

[智能家居](../assets/home.html)从[业务模板](../assets/orbit.html?tool=templates)进入，使用空间控制布局。选择房间只改变当前控制区，切换全屋场景同时改变三个房间。管理任务单列设备、自动化、用电分析和操作记录。核对实际温度与目标温度，避免用历史能耗表达当前设备回执。房间无法定位时退回设备清单。

## 先确定谁在做决定

| 业务目标 | 第一眼要看到 | 操作如何改变页面 | 对照 Square UI 的方式 |
| --- | --- | --- | --- |
| 调度员分配资源 | 当前任务、需求量和可用候选 | 切任务重算余量，提交前复核候选，成功后同步占用 | emails 的队列与详情、task-management 的状态变化 |
| 值班长判断哪台设备异常 | 产线、异常工位与阈值 | 报警与设备双向定位，确认接手后仍需单独验证恢复 | maps 的列表定位、dashboard-3 的时间序列、emails 的连续查看 |
| 店铺运营查销售变化 | 期间、当前指标、比较基线、商品贡献 | 点某天、渠道或商品缩小范围，核对订单并导出 | marketing-dashboard 的期间范围、dashboard-2 的分布、leads 的查单条件 |
| 招聘专员推进候选人 | 岗位范围、阶段、姓名和最近安排 | 选人后核对履历与面试时间，变更反映到阶段人数和日程 | employees 的人员筛选、calendar 的时间位置、task-management 的阶段组织 |
| 视频编辑逐段核对 | 当前项目、版本和选中片段 | 选择片段后联动字幕与游标，应用音乐后返回同一帧 | files 的素材筛选、projects-timeline 的时距组织、task-management 的阶段信息 |

上表的目录名可在 [20 类模板对照](square-atlas.md) 中定位。使用任一案例前，从目标项目确认对象 ID、可用历史、异步写入结果、冲突策略和权限。只有用户目标相同且证据充足时才保留整块结构。

## 物流调度与跨业务复用

先问选中什么会改变哪组记录。试用[物流调度组件](../assets/orbit.html?tool=operations)的三组联动，再从[完整工作台](templates.md#行川物流)核对入口和返回。只迁移目标业务成立的关系，字段和预设见[简报](brief.md#五个业务预设)。

| 要解决的问题 | 选择布局与组件 | 换到其他业务时怎么检验 |
| --- | --- | --- |
| 哪两个端点之间流量不同 | [双向线路卡](../assets/dispatch.html#routes)把同一对端点归组，按方向分别选择。要判断空间位置且坐标可信时用[线路地图](../assets/dispatch.html#routes?view=map) | 部门间工单转交流量可保留方向卡，去掉地图与里程。只发生单向转交时仅列一行。换页与筛选不改变比较刻度 |
| 一个站点在何时最忙 | [仓网管理](../assets/dispatch.html#depots)按所选站点关联到发记录，分时货量控制明细，站点合计保持原范围 | 门店调拨先选门店再看调入或调出。只有计划时间就标计划量，缺同单位数量时只列单据。换店清除过期筛选 |
| 哪个资源能独立承接一项任务 | [派车工作台](../assets/dispatch.html#dispatch)并列任务、需求与可用运力，候选显示限制原因 | 整场会议需同一房间时，用参会人数对照该时段各空闲房间的座位数。查等于上限、超限和临时占用，不累加多个房间的座位 |
| 当班先看哪条待办 | [调度总览](../assets/dispatch.html#overview)按统一业务时钟分组未完成记录，在[异常处置](../assets/dispatch.html#exceptions)按记录标识回查 | 客服工单沿用本项目响应时限和工作日历，未定时限单列。无异常依据时去掉异常分组。接手后仅更新待接手数，处理完成另等回执 |
| 晚到集中在哪些线路 | [经营分析](../assets/dispatch.html#reports)按实际签收日看准时率，再分线路查单。图、来源记录与导出共享筛选 | 售后结单可用相同路径。分子分母按同一范围重算，不平均分组比率。没有可比历史时只核对当期分组 |

例如实现会议室分配时，沿用项目的单选行和焦点样式。用申请编号切换需求，房间编号锁定候选。手机先显示参会人数再展开房间，返回保留原申请。换申请后清除旧预选，提交时若房间已占用，刷新候选并保留申请。用这条路径复测[组件映射](component-design.md#先锁定产品的共同部分)。

## 生产监控

[产线监控](../assets/production.html#monitor) · [设备台账](../assets/production.html#devices) · [报警处置](../assets/production.html#alerts) · [仅工位状态](../assets/production.html?metric=off&line=fixed) · [无历史且只读](../assets/production.html?history=off&access=read) · [编辑编排](../assets/orbit.html?tool=planner&scene=production)

- 需要 `intent=monitor`、`station`、`sequence` 和 `alert`。工艺顺序必须由业务提供。缺顺序时按设备列异常，缺异常规则时根据可用历史选择趋势或明细。断联显示未知，避免把缺测当零。
- 选择产线和班次，点击工位或报警，核对单位与上限。主图与趋势均以同一台设备为准。无分组传 `line=fixed`。缺 `metric` 传 `metric=off`，只保留工位状态、事件与计数。有读数但无历史时间 `time` 传 `history=off`。处置需要 `stage` 和写权限。墨绿底上，酸黄绿表达选择，橙色表达异常，同时显示文字状态。
- 试着确认报警，再提交空记录。填入说明、确认现场复核后，检查未恢复数量、所选设备、列表和图形是否同步。窄屏仍可选择设备，不依赖悬停。实现定位 `[data-station]`、`#pf-trace`、`[data-pf=event]`、`#pf-dialog`。
- 本地仅回放模拟采样并演示处置。真实系统要区分人工接手、提交工单和设备遥测恢复，不能把表单勾选当作设备复位指令。

## 店铺经营与订单核对

[店铺概览](../assets/commerce.html#overview) · [商品表现](../assets/commerce.html#products) · [订单管理](../assets/commerce.html#orders) · [订单履约](../assets/commerce.html#fulfillment) · [纯订单列表](../assets/commerce.html?view=orders&product=off&channel=off&access=read) · [文字排行](../assets/commerce.html?preview=off) · [编辑编排](../assets/orbit.html?tool=planner&scene=commerce)

- `intent=analyze` 且有 `order`、`metric`、`time` 时先看趋势。缺少 `order` 或按通用 `record` 编排时用通用趋势。以同一批订单做 `lookup`，先开 `view=orders` 的核对表。有付款时间和履约阶段时，`triage` 优先订单履约页。退款复核等其他业务按真实状态与权限重组队列，避免套用发货动作。
- 期间和渠道限定指标、排行与明细。当前值和对比期有明确线型，选中日期进入当日订单。缺渠道 `group` 传 `channel=off`。缺商品 `product` 传 `product=off`。只有商品缺图时传 `preview=off`，保留文字排行。缺履约 `stage` 或无写权限时隐藏发货动作。
- 从排行进入订单，打开一笔待发货记录，确认后检查数量、表格和订单详情。用筛选后的 CSV 验算合计。样例按一单一个商品生成，2026 年 11 月全渠道共 627 单，实付 ¥493,497。多商品订单需从行项目分摊，订单数按订单 ID 去重，先明确退款、税费与币种口径。
- 实现定位 `#shop`、`.ranking`、`[data-shop=order]`、`#receipt` 和 `#query`。手机优先期间、主值和可点选数据，桌面并排比较商品与渠道。

## 招聘流程

[招聘总览](../assets/hiring.html#overview) · [候选人](../assets/hiring.html#candidates) · [招聘岗位](../assets/hiring.html#jobs) · [面试日程](../assets/hiring.html#schedule) · [大批量且无日程](../assets/hiring.html?volume=large&schedule=off) · [排期仅查看](../assets/hiring.html?schedule=view) · [编辑编排](../assets/orbit.html?tool=planner&scene=hiring)

- `intent=advance` 且有 `candidate`、`job`、`stage` 时，岗位目录确定范围，阶段筛选确定当前任务。常规数量用名片，`lookup` 传 `view=rows` 直接检索，`volume=large` 默认列表。头像用于识别，不能据外观推断能力或排序。只有排班需求时把主动作改成 `schedule`，优先时间轴或日程。
- 缺 `start` 时传 `schedule=off` 并回收空间。有开始时间但缺 `end` 或 `interviewer` 时传 `schedule=view`。支持安排时，检查重叠和改期，明确阶段推进如何影响旧预约。示例使用 11 月 30 日至 12 月 4 日、北京时间 09–18 时的共用日程，每人最多一个有效预约。多面试官项目应按资源校验区间并处理并发。
- 搜索技能、切换收藏或岗位、进入详情并连续翻看。安排冲突时间、改到空档、取消、确认推进，再核对人数和日程。用手机从列表中部打开并关闭，验证原筛选、焦点与滚动位置。实现定位 `#h-query`、`#profiles`、`[data-profile]`、`#h-schedule` 和 `#h-dialog`。

## 视频制作与配乐

[项目列表](../assets/studio.html#projects) 通过项目编号和版本定位，按封面与数据量切换网格或列表。编辑动作优先显示[时间轴](../assets/studio.html#timeline)，浏览素材优先显示[音乐库](../assets/studio.html#music)。分镜定位、试听、写入与返回遵循[同一项目的设计约定](component-design.md)。

试用 [视频编排器](../assets/orbit.html?tool=planner&scene=studio)。去掉帧率再进入编辑，回到项目记录。去掉授权可浏览曲库，禁止应用。去掉锁定字段时保留查看。去掉封面切换为列表。实例在本地模拟，切换工作区和刷新会重置。

## 复用时做三次对照

1. 固定色板，改变主动作。业务问题变了，检查首屏对象、证据顺序、组件和下一步是否一起改变。
2. 固定动作，去掉一个关键字段，例如工艺顺序、商品图片或面试时间。分别检查标题、控件、图表、详情和导出。确实无内容时把空间分给剩余区域。
3. 固定数据，切换权限和视口。模拟页的 `access=read` 只用于展示，`review` 在简报中保留复核建议，在示例中按只读处理。真实项目需要服务端授权与写入确认。用已知短列表和最长值检查 390、1440、2560 px，确认无空栏、箭头贴边、横向溢出或焦点丢失。

编排器只向示例传递预定义显示选项和模块标识，缩略图展示所选模块的默认样式。打开的页面使用演示数据与各自的场景配色。字段名、岗位和用户记录不会被拼到 URL。自定义业务的完整字段映射、数据请求和动作权限需在目标项目按简报实现。
