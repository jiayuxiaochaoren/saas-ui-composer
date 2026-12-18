# Base UI 组件、详情和主题

[Square UI 的 `templates-baseui/`](https://github.com/zerostaticthemes/square-ui/tree/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui) 与 [Radix 模板](reference-atlas.md) 分开核对。下表的尺寸按源码默认根字号 16 px 换算，右栏是迁移建议。优先沿用目标项目的控件和状态管理。

## 先决定详情放在哪里

| 用户正在做什么 | 上游观察 | 重排方法 |
| --- | --- | --- |
| 逐条跟进，反复比较 | [Emails 列表](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/emails/app/page.tsx#L23-L93)桌面侧列 320 px，首次选中第一封。手机点选才展开 90vh 抽屉。[详情栏](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/emails/components/emails/email-detail.tsx#L287-L345)显示当前位置，首尾禁用对应方向 | 桌面并排队列与详情。以筛选后的顺序切换上一条、下一条，按记录 ID 保留草稿。手机返回时恢复列表位置。处理最后一条后显示完成状态 |
| 从日历或看板查看一个对象 | [Calendar 日程侧栏](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/calendar/components/calendar/event-sheet.tsx#L137-L225)靠右展开，窄屏全宽，桌面最大 560 px。20 px 标题下放 13 px 时间，正文独立滚动。[参与者和会议](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/calendar/components/calendar/event-sheet.tsx#L228-L368)用 28 px 头像，链接存在时才给加入和复制操作 | 回款单优先显示客户、金额和单号，商机优先显示阶段、负责人和下一步。操作跟随关联字段，缺字段时收起对应区。保留来源卡的选中态，关闭后焦点回到来源 |
| 确认一个决定 | [Dialog](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/tasks/components/ui/dialog.tsx#L47-L107)居中，24 px 内衬，窄屏操作纵排。[Sheet](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/tasks/components/ui/sheet.tsx#L26-L100)从边缘展开，面板过渡 200 ms，遮罩 150 ms | 短确认列明对象、影响和明确动词。长表单或需要对照原列表时用侧栏。检查 Esc、取消、未保存改动和减少动态效果偏好 |

遵循 [Dashboard Design 的下钻与返回](https://github.com/abdiraimov-otabek/dashboard-design-skill/blob/16253ae8fdb9a04c397baa3f58afc1de90b82d06/skills/dashboard-design/references/motion.md#L119-L126)。从图形到明细传递日期、对象和分类，显示可移除条件。详情关闭后保留原筛选、页码和滚动位置。若用户需要分享或刷新后恢复，把可公开条件写入路由。

## 组件参考要能当场操作

用同一组示例记录渲染控件和业务结果。每个示例至少能触发一次变化，看见结果并恢复。上游只有样式的操作项不直接移植。

| 控件与依据 | 在目标项目中演示和检验 |
| --- | --- |
| [单选](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/tasks/components/ui/select.tsx#L32-L135)默认高 36 px、紧凑 32 px。16 px 图标右侧留 8 px。弹层按触发器宽度和可用高度约束，选项末端留 32 px 给勾号 | 选负责人后更新列表与计数。Orbit 的[原生选择器](../assets/controls.css)用 12 px 内缩和 36 px 末端留白。切到最长标签，验证文字、箭头、焦点环互不遮挡。自绘菜单再测键盘选项、边缘翻转和滚动 |
| [按钮](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/tasks/components/ui/button.tsx#L6-L34)有 24、32、36、40 px 档，图标按钮同档等宽高。[菜单](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/tasks/components/ui/dropdown-menu.tsx#L153-L231)区分单选和多选 | 同行控件同高。修改一个值用单选，控制多列显隐用复选，执行动作给按钮。图标提供可访问名称。展开态持续高亮，禁用态无法触发 |
| [商机表](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/dashboard-2/components/dashboard/deals-table.tsx#L65-L123)先搜索和筛选再分页，条件或页容量变化回第一页。[有效条件](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/dashboard-2/components/dashboard/deals-table.tsx#L273-L304)可逐项移除 | 在第二页添加筛选，核对总数、金额和导出范围。试一条无结果查询，再清除条件恢复。只读用户保留查看与定位 |
| [任务列](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/tasks/components/tasks/board/task-column.tsx#L17-L48)将状态图形、浅色标签与计数分开。[卡片](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/tasks/components/tasks/board/task-card.tsx#L39-L88)用 16 px 内衬，头像带底色描边 | 测一张逾期卡和一个空阶段。移动时同步更新两列计数及金额，给键盘和触屏提供阶段选择。没有协作者或附件时让卡片自然收短 |

## 分开校准明暗、强调色和密度

- **让明暗切换覆盖全部表面。** [Tasks 的主题变量](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/tasks/app/globals.css#L46-L113)使用近白侧栏与白色卡片，深色下把卡片和浮层从页面底色中分离。深色页面和卡片的 OKLCH 明度为 0.145、0.205，描边和输入边框分别用白色的 10%、15%。参考[明暗切换按钮](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/dashboard-3/components/theme-toggle.tsx#L9-L28)，给图标配可访问名称。切换后检查浮层、图例、坐标轴和禁用态的对比度。
- **让强调色含义保持稳定。** [Dashboard Design 的配色规则](https://github.com/abdiraimov-otabek/dashboard-design-skill/blob/16253ae8fdb9a04c397baa3f58afc1de90b82d06/skills/dashboard-design/references/tokens.md#L49-L62)用色彩表达含义。将品牌、选中、系列和风险分别命名。切换配色后核对同一系列在图例、图形和明细中仍一致，逾期仍由图标和文字标识。避免直接按变量名映射，Tasks 的 `accent` 是中性底色。
- **调整密度时保留业务状态。** [Dashboard 3 设置](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/dashboard-3/components/dashboard/header.tsx#L102-L155)将密度、分区显隐和重置分组。[内容区](https://github.com/zerostaticthemes/square-ui/blob/8985cb634cc10d57988a187441ae9c971ed890ed/templates-baseui/dashboard-3/components/dashboard/content.tsx#L18-L30)桌面三档内衬 16、24、32 px。先调间距和行高，再检查标签与点击区。恢复外观后核对筛选与编辑内容。

在[本地模板](../assets/orbit.html)中对照组件参考与实际页面。按[几何检查步骤](reference-atlas.md#可复用的几何检查)测量，再看窄屏、常规桌面和超宽屏的打开态截图。重点检查右缘操作是否能点到，浮层是否被裁切，新增宽度是否实际用于业务信息。
