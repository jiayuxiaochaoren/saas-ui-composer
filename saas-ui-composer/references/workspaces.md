# 按工作方式组织页面

先问清楚「谁在什么情况下，凭哪几项信息，对哪个对象做什么，怎样确认已经完成？」用主要动词找下文对应段落。若多个动词共存，判断它们操作的是同一个对象、同一批对象，还是不同层级的对象。

- 同一个对象连续操作，如核对凭证再回复，保留对象标题和上下文，把下一步放在证据旁。
- 同一批对象换角度，如列表看负责人、日历看档期，切换视图时共享对象 ID、筛选和日期。没有日期的对象另列「未排期」，防止数量悄悄变化。
- 不同层级，如主管看团队、专员处理单条，分别安排入口。从汇总下钻时带入范围，返回时还原原视图。默认入口可随角色变化，数据范围和操作资格由实际权限决定。
- 看不出需要哪个辅助区域时，试着移除它。若主要操作仍能完成，按需展开。若操作者要反复来回核对两组信息，优先并排。

## 发现偏差与定位原因

销售主管需要判断哪个渠道值得干预。首屏先给目标差距和可解释差距的分组，点击分组能看到构成它的线索。手机保留时间范围、差距与首要分组，明细另开一层。
若销售每天从「今天该联系谁」开始，让待办先出现。团队排行会挤掉真正的行动对象，可移至团队页。
观察点见 [团队表现与线索同屏](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/dashboard-4/components/dashboard/content.tsx#L9-L22)、[今日任务与项目同屏](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/dashboard-5/components/dashboard/content.tsx#L40-L58)。

## 查找、比较与批量处理

人事专员要核对一批入职信息。将识别对象、比较差异、采取操作所需的字段按顺序排为列。区分「选中本页」与「选中所有匹配项」，筛选变化后明确更新选择。操作结果显示成功数与失败项，便于重试。
手机优先保留姓名、可区分重名的标识、缺失字段和下一步。必须跨行对齐比较时保留表格，固定识别列，把横向滚动限制在表格内。若每人都需读长附件，转成逐件核对。
观察点见 [多条件过滤后分页](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/leads/components/dashboard/leads-table.tsx#L84-L133)、[员工表与图表显隐](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/employees/components/employees/content.tsx#L10-L34)。

## 逐件核对、审批与回复

售后专员要先看退款凭证。左侧队列呈现等待时长与处理状态，右侧聚焦所选订单的证据、争议金额和允许的操作。预览与勾选分开，打开记录不能触发审批。提交后提示结果，明确下一件。
手机列表进入单件详情，返回恢复筛选、滚动位置与键盘焦点。只有几列需快速核对时用表格。证据本身是多页文档时给它独立阅读区，不把完整流程塞进窄抽屉。
观察点见 [邮件列表、并排详情与小屏抽屉](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/emails/app/page.tsx#L78-L96)。

## 推进阶段与交接

制作人关心稿件卡在哪一步。阶段做列，每件显示责任人、滞留时长与阻塞原因，移动时呈现允许到达的状态和所需条件。提供键盘与点按可用的「变更阶段」，拖动可作为快捷操作。
手机按阶段筛选，逐列查看且保留各阶段数量。若有多条并行审批链，使用带审核进度的列表和单件流程详情，避免一个对象出现在多个互斥列。
观察点见 [筛选后按状态分组](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/tasks/components/tasks/board/tasks-board.tsx#L9-L44)。

## 预约与查找空档

前台要为顾客找一段连续空档。沿同一时间轴对齐可选资源，保留时区、日期与时长，区分已约、不可用和空闲。选择空档后呈现预约摘要，提交前重新检查冲突。
手机先选日期与资源，再按时间列出可用段。若日期只是排序依据，如按到期日处理发票，直接用到期队列。
观察点见 [时间刻度、日期列与事件详情](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/calendar/components/calendar/calendar-view.tsx#L85-L132)。

## 安排跨日工作与识别重叠

项目经理要检查工程队是否撞期。按资源分行，在同一日期轴画出占用区间。跨出窗口的条目提示仍在延续，详情保留完整起止日。把同一资源的冲突与不同资源的正常并行分开。
手机优先列出冲突日期和涉及的任务，按需查看时间轴。若只关心下一步交给谁，使用阶段或交接队列。
观察点见 [区间裁剪与重叠排布](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/projects-timeline/components/projects/projects-timeline.tsx#L56-L132)。

## 浏览、筛选与复用资源

设计师依靠视觉识别素材，优先缩略图和预览。管理员清理过期授权时需要比较到期日、归属与使用范围，优先列表。两种模式共享目录、选择和搜索。容量信息只在它影响上传或清理决策时出现。
手机保留路径返回入口和主要操作。空文件夹可以引导上传，搜索无结果应允许清空条件，回收站应突出恢复与保留期限。
观察点见 [按目录切换辅助内容](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/files/components/files/content.tsx#L23-L46)、[文件视图与空状态](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/files/components/files/file-list.tsx#L36-L117)。

## 比较位置与调度

调度员要判断哪一组人员离工单近。地图与候选列表共用筛选和选中项，点选记录定位到点位，点选点位定位到列表。标明距离或预计耗时的来源，缺坐标的记录在列表可查。
手机在地图和列表间切换，保留地图范围与选中对象。若行政区只用于筛选，列表就够用，地图不可用时仍能按地址查找。
观察点见 [选房与地图联动](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/rentals/components/dashboard/listings-panel.tsx#L47-L110)。

## 连续对话与生成结果

分析师反复修订同一份报告时，桌面可并排呈现会话与当前报告版本。首次进入给出可用输入方式，产生结果后把空间让给结果，保留来源、版本与恢复入口。对外发送与生成草稿分开。
手机用会话和结果两个视图，切换保留输入草稿。若用户只是按固定字段录入订单，给出可校验的表单，可选用对话辅助预填。
观察点见 [开始会话前后的内容切换](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates/chat/components/chat/chat-main.tsx#L62-L85)。

## 切换验收

用真实工作顺序验证「筛选 → 打开 → 处理 → 返回」。在处理中调整窗口大小，检查是否丢失草稿、误切记录或重复提交。再测试记录被他人处理、筛选后最后一项消失、访问权限变化。界面应给出可执行的下一步，并停止展示已无权访问的内容。

上文为独立的业务设计建议。链接仅指向 Square UI 的源码观察点，示例场景和验收条件不代表上游已实现这些功能。本文件不包含其模板或组件。需要在具体项目中使用上游代码时，请先查阅其 [ln-dev UI License](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/LICENSE.md)。
