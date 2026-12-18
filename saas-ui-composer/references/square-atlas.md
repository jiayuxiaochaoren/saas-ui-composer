# Square UI 工作场景与迁移决策

先用业务问题选一行，再核对目标项目的数据、组件和写入权限。表中列出的交互是可迁移的设计建议。上游组件的本地状态、模拟记录和菜单项都不足以证明有可用的服务端接口。

## 查找证据

本次核对 [Square UI](https://github.com/zerostaticthemes/square-ui) 提交 `8985cb634cc10d57988a187441ae9c971ed890ed`。两个目录各有 20 个独立应用，目录名一一对应。先选 [templates（Radix UI）](https://github.com/zerostaticthemes/square-ui/tree/8985cb634cc10d57988a187441ae9c971ed890ed/templates) 或 [templates-baseui（Base UI）](https://github.com/zerostaticthemes/square-ui/tree/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui)，再拼接表中目录名和组件相对路径。两套均可按同一路径查表中组件。

每套有 32 个 `page.tsx`。每个应用单独运行于 `/`，目录名是项目标识。15 个应用只有 `app/page.tsx`，其余 5 个按下表定位。括号内的路由组不出现在网址中。

| 应用 | 首页源码 | 其他路由 |
| --- | --- | --- |
| bookmarks | `app/page.tsx` | `/favorites`、`/archive`、`/trash` |
| files | `app/(files)/page.tsx` | `/folder/[id]`、`/recent`、`/shared`、`/starred`、`/trash` |
| habit-tracker | `app/(main)/page.tsx` | `/stats` |
| maps | `app/(dashboard)/page.tsx` | `/favorites`、`/recents` |
| rentals | `app/(dashboard)/page.tsx` | `/favorites` |

## 按业务问题选择结构

| 目录名 | 谁要解决什么问题 | 可以迁移的交互 | 数据不足时的处理 | 组件证据 |
| --- | --- | --- | --- | --- |
| `dashboard-1` | 运营从一批联系人中找出特定状态的人 | 多选状态，按姓名排序，只勾选当前页 | 缺稳定人员 ID 时保留筛选，停用批量更新 | `components/dashboard/people-table.tsx` |
| `dashboard-2` | 销售主管想知道哪些大额商机仍在谈判 | 组合阶段、负责人和金额范围，条件改变后回到首页 | 金额币种不可比时去掉跨币种的区间筛选 | `components/dashboard/deals-table.tsx` |
| `dashboard-3` | 主管想比较收入和支出随时间的变化 | 共用时间轴，分别显隐两条序列，提供恢复默认视图的入口 | 只有期末余额时显示余额快照，不反推收支 | `components/dashboard/financial-flow-chart.tsx` |
| `dashboard-4` | 组长想挑出值得优先跟进的线索 | 按评分或跟进时间排序，换页时清除当页勾选 | 没有评分依据时只按跟进时间排，空日期单列 | `components/dashboard/leads-table.tsx` |
| `dashboard-5` | 项目成员想从今日事项中找出某几个项目的任务 | 关键词和项目多选共同限制任务列表，一次清除项目条件 | 缺项目关联时保留标题搜索，缺日期时改称任务列表 | `components/dashboard/todays-tasks.tsx` |
| `marketing-dashboard` | 投放人员需要比较各平台进行中的活动 | 按平台和状态筛选活动，再按预算或投稿量排序 | 只有活动总预算时保留活动级金额，避免拆给每个平台重复累加 | `components/dashboard/campaigns-table.tsx` |
| `leads` | 销售要找自己负责且尚未跟进的某来源线索 | 将来源、状态、负责人条件放在表头附近，支持一键清除 | 缺负责人字段时移除个人范围，只提供授权范围内的来源筛选 | `components/dashboard/leads-table.tsx` |
| `employees` | 人事要核对某部门近期入职的人员名单 | 按入职时间、部门和在职状态交叉筛选 | 无入职时间的人员单列为日期未知，不计入近期入职数 | `components/employees/employees-table.tsx` |
| `payrolls` | 财务要核对某支付方式下仍待处理的工资记录 | 组合支付方式和状态，逐行复制工资单编号供核查 | 缺工资单编号时关闭复制，缺支付结果时只标已知处理状态 | `components/payrolls/payrolls-table.tsx` |
| `task-management` | 班组想从分栏看板中找出某人的高优任务 | 先选负责人和优先级，再用同一筛选结果更新各列数量 | 缺状态字段时改为按负责人分组的清单 | `components/task/header/task-filters.tsx`、`components/task/board/task-board.tsx` |
| `tasks` | 项目负责人要把新任务放进正确的工作阶段 | 在弹窗内核验标题和项目，按所选状态插入任务 | 没有写入能力时保留任务检索，移除创建入口 | `components/tasks/filters/add-task-dialog.tsx` |
| `projects-timeline` | 排期人员要判断跨周项目何时重叠 | 逐周移动时间窗，将超出本周的区间裁到边界，提供回到今天的操作 | 只有到期日时改用里程碑列表，不推定工期 | `components/projects/projects-timeline.tsx` |
| `calendar` | 参会人要在周历里判断能否赴约 | 点事件打开侧栏，核对开始时间、时区和参加者再回复邀请 | 缺时区时显示源时间并标记待确认，缺回复接口时只读 | `components/calendar/event-sheet.tsx` |
| `habit-tracker` | 使用者要补齐今天尚未完成的习惯 | 按习惯和日期切换完成状态，同步重算当日进度 | 只有今日状态时不展示连续天数和历史热力图 | `components/habits/today-view.tsx` |
| `emails` | 客服要连续阅读队列中的多封来信 | 桌面保留列表和选中正文，手机点选进入正文后可退回原队列 | 缺正文时保留摘要，明确正文无法查看 | `components/emails/email-list.tsx`、`app/page.tsx` |
| `chat` | 对话用户要在编辑多行内容与提交消息间快速切换 | 提交和换行分别绑定 Enter、Shift+Enter，中文输入法组词期间跳过提交 | 缺发送接口时只保留草稿或复制操作 | `components/chat/chat-input-box.tsx` |
| `files` | 团队成员要让常用文件跨目录可见 | 在列表和网格用同一文件 ID 切换星标，星标操作不触发打开文件 | 缺稳定文件 ID 时保留路径导航，移除跨目录收藏 | `components/files/file-list.tsx` |
| `bookmarks` | 资料整理者要恢复误删的收藏 | 将恢复放在回收站行内，把彻底删除收进次级菜单 | 没有软删除记录时取消回收站和恢复承诺 | `components/dashboard/trash-content.tsx` |
| `maps` | 外勤人员要从地点列表选定目的地 | 选中地点后把结果置顶，关闭时清除路线和选中状态 | 缺当前位置时仍可搜索地点，不显示当前位置距离 | `components/dashboard/maps-panel.tsx` |
| `rentals` | 租客要按价格比较房源并确认所在区域 | 在列表或网格点房源，按房源坐标移动地图中心 | 缺坐标时只展示已有地址和价格，停用地图联动 | `components/dashboard/listings-panel.tsx` |

## 两套实现的差异与核验点

- **菜单触发器。** 对照 `chat/components/chat/chat-input-box.tsx` 和 `bookmarks/components/dashboard/trash-content.tsx`。Radix 版通过 `asChild` 组合触发按钮，Base UI 版通过 `render` 传入触发元素。迁移后检查 Tab 顺序、Escape 关闭和焦点返回，避免按钮嵌套。
- **选择值。** 对照 `tasks/components/tasks/filters/add-task-dialog.tsx`。Base UI 版在更新状态或优先级前检查空值。迁移时明确空值代表清除、未选择还是继续保留原值，并验证取消弹窗后草稿的去留。
- **分页归属。** 对照 `dashboard-4/store/dashboard-store.ts` 与同目录项目的 `components/dashboard/leads-table.tsx`。Base UI 版状态仓另有页码和每页条数，表格仍维护本地页码。统一读写位置后测试从末页改变筛选，避免表格留在不存在的页。
- **文件差异。** `files/components/files/file-tags.tsx` 只出现在 Radix 目录。核对具体页面的引用再决定是否迁移标签功能。两套的 `files` 路由数量一致。

## 注册项和公开预览的边界

[home/public/registry](https://github.com/zerostaticthemes/square-ui/tree/8985cb634cc10d57988a187441ae9c971ed890ed/home/public/registry) 有 22 个 JSON，覆盖 `chat`、`emails`、`task-management` 的 3 个整包和分别 6、6、7 个组件项。文件路径指向 `ln-dev7/square-ui` 的 `master/templates`。核对时以本页固定提交的组件为准。例如 `task-board.json` 提及拖放，所对应的看板组件只负责按状态渲染列，筛选弹层也只维护本地选择。迁移时需要自行接通列表筛选、状态写入和键盘移动并验证结果。

[home/src/app/page.mdx](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/home/src/app/page.mdx) 收录 31 条，以上 20 类可查双版本源码。另有 11 条标记为 `protemplate`，可参考公开说明与预览，包括 Skyport、Cellar、Atelier、Inventory、Contacts、Cookbook、Vault、Finance Tracker、Media Vault、Notes、Circle Base UI。从预览可观察到 Skyport 将地图和班次列表并排，Inventory 并列提示低库存和仓储使用情况，Media Vault 在图片之外留出属性区。借用这些编排时，先确认位置、阈值或元数据确实存在。这里不推断其内部路由、数据模型或交互实现。

本文仅整理结构选择和验证办法。按目标项目自行实现，涉及上游资源时先核对[该版本许可](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/LICENSE.md)。
