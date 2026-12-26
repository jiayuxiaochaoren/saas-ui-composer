# 从 205 项组件样例中选择后台交互

页面先做[首屏与归属判断](page-layout.md)，再选一个最容易操作错误或看不懂结果的动作。优先读下方对应业务或任务行，结合[项目控件规格](component-design.md)实现。找不到同名组件时，找相同的输入方式、状态变化和撤回条件。产品界面无需显示上游编号或设计说明。

## 可检索示例

共 82 项。从[AI Agent](../assets/orbit.html?tool=prism)、[项目协作](../assets/orbit.html?tool=weft)、[空间与资源](../assets/orbit.html?tool=resources)、[物流调度](../assets/orbit.html?tool=operations)、[展示卡片](../assets/orbit.html?tool=cards)、[开关与滑块](../assets/orbit.html?tool=tactile)、[加载与进度](../assets/orbit.html?tool=loading)、[精细输入](../assets/orbit.html?tool=precision)、[选择与排期](../assets/orbit.html?tool=choice)、[操作与反馈](../assets/orbit.html?tool=flow)进入。以下示例由 Orbit 独立实现，按交互任务组织。上游的 205 项是检索范围。可在组件参考按 ⌘ K 或 Ctrl K 输入下表名称，回车定位到控件。

使用编排器时，填写组件名称和匹配的交互方式。比如 `{"name":"订单价格区间","kind":"range"}` 的 `design.component.example` 会指向双端滑块。匹配只推荐交互示例，不授予权限或增加业务字段。迁移时把固定样本、区域与时间范围、上限、演示码和模拟回执替换成项目真实约束。没有同名示例时先找同一操作方式，结合项目已有输入、反馈和焦点规则重组。

| 控件 | 适用的交互方式 | 迁移与验收 |
| --- | --- | --- |
| [棱镜工坊](../assets/orbit.html?tool=prism&item=prism-factory) | `chart` | 切换执行批次，选工位核对步骤与工具。保存会话草稿，清除上一批的回执。 |
| [耗时光谱](../assets/orbit.html?tool=prism&item=prism-spectrum) | `chart` | 切换耗时与 Token，核对同一选中步骤。未采集与零消耗分开，重试只计一次。 |
| [回执星环](../assets/orbit.html?tool=prism&item=prism-ring) | `chart` | 选扇区与步骤按钮应定位同一回执。当前指针、完成和告警互不替代。 |
| [执行步骤](../assets/orbit.html?tool=prism&item=prism-steps) | `timeline` | 按批次与步骤 ID 识别，从清单进入调用详情。缺顺序时平列，缺总量时省去百分比。 |
| [调用参数与回执](../assets/orbit.html?tool=prism&item=prism-receipt) | `form` | 核对同一次尝试的脱敏输入和返回值，重试后仍能查到上次失败。 |
| [交付物预览](../assets/orbit.html?tool=prism&item=prism-artifact) | `command` | 摘要、全文和下载锁定同一批次和版本。尚未生成时保留状态，下载另验权限。 |
| [发送复核](../assets/orbit.html?tool=prism&item=prism-review) | `command` | 确认接收方与内容，试用退回原因及模拟发送。结果未知时先查原回执。 |
| [异常恢复](../assets/orbit.html?tool=prism&item=prism-recover) | `command` | 对照明确失败与结果未知。重试保留历史，查证不能新增调用。 |
| [交织流向](../assets/orbit.html?tool=weft&item=weft-flow) | `chart` | 按分组或状态筛选，选一根织带定位任务。推进后核对两端和列计数。 |
| [任务看板](../assets/orbit.html?tool=weft&item=weft-board) | `collection` | 按互斥阶段分列。用键盘选任务并推进，受阻时显示原因和可查的前置项。 |
| [工时山脊](../assets/orbit.html?tool=weft&item=weft-ridge) | `chart` | 选日期查贡献任务，按工作日核对分配合计。仅有总工时时不拆成日值。 |
| [甘特排期](../assets/orbit.html?tool=weft&item=weft-gantt) | `timeline` | 选择区间核对起止、任务与日期窗口。未排期任务单列，改期另行确认。 |
| [任务织谱](../assets/orbit.html?tool=weft&item=weft-swatches) | `chart` | 按人选中单项，核对任务编号与状态，按真实检查项绘制针脚。 |
| [成员负载](../assets/orbit.html?tool=weft&item=weft-load) | `chart` | 按成员与日期核实计划工时、容量与贡献任务。缺容量时隐藏比例。 |
| [任务依赖](../assets/orbit.html?tool=weft&item=weft-deps) | `timeline` | 选节点查前置和后续，跨项目或循环依赖停止传播，不能靠排序推断关联。 |
| [改期影响预览](../assets/orbit.html?tool=weft&item=weft-impact) | `timeline` | 对照原计划、新日期与影响数量，分别验证确认及撤销。权限或版本过期时不落库。 |
| [楼栋楼层容量卡](../assets/orbit.html?tool=resources&item=res-capacity) | `chart` / `collection` | 比较楼层余量，按 Enter 选层后核对区域列表。开放量剔除停用，预留与待清洁不计入可分配。 |
| [多层级空间选择器](../assets/orbit.html?tool=resources&item=res-location) | `collection` / `form` | 用键盘换楼、换层、选区。同步更新分布、卡片与时间轴，排除上一层的同号对象。 |
| [房间资源分布图](../assets/orbit.html?tool=resources&item=res-map) | `collection` / `chart` | 在房间中选择资源，核对状态文字和完整位置。缺位置时按区域列出，示意图注明用途。 |
| [多密度资源卡片](../assets/orbit.html?tool=resources&item=res-cards) | `collection` | 切换标准与紧凑密度，核对选中项和键盘焦点。收紧布局仍能辨认编号和状态。 |
| [可展开的资源时间轴](../assets/orbit.html?tool=resources&item=res-timeline) | `collection` / `chart` / `timeline` | 展开房间，核对汇总、单项与当前时刻。用斜纹区分预计时段，预计释放不增加当前余量。 |
| [跨区域资源转移面板](../assets/orbit.html?tool=resources&item=res-transfer) | `command` / `collection` / `form` | 固定来源，选另一栋可用目标。取消后状态不变，重新确认后查两端与容量。真实写入前复核权限和占用冲突。 |
| [双向线路卡](../assets/orbit.html?tool=operations&item=ops-routes) | `collection` / `chart` | 切对端仓或反向时，地图与货量行使用相同的起讫顺序。只显示有依据的方向。 |
| [线路地图](../assets/orbit.html?tool=operations&item=ops-map) | `collection` / `chart` | 在地图选点后核对清单选择和箭头。缺路网时标明直线示意，缺坐标时保留清单。 |
| [分时货量](../assets/orbit.html?tool=operations&item=ops-volume) | `chart` / `collection` | 选要求送达时段，核对总量与最大单票重量，过期预选同时清除。 |
| [可用运力](../assets/orbit.html?tool=operations&item=ops-capacity) | `collection` / `chart` / `command` | 单票对照每辆空闲车的核载，试预选、取消和无匹配。预选不提交派车。 |
| [时限分组](../assets/orbit.html?tool=operations&item=ops-deadlines) | `collection` / `chart` | 按业务时钟切组，核对临界时刻与组内记录。示例的 30 分钟阈值只用于当前班次。 |
| [异常处置](../assets/orbit.html?tool=operations&item=ops-exceptions) | `collection` / `command` / `form` | 切下一单、接手再撤销，核对运单号与未接手计数。实际撤销须有权限和接口。 |
| [纯色强调卡](../assets/orbit.html?tool=cards&item=card-solid) | 紧急队列与派车 | 分派后同时扣减待办和空闲车辆，撤销恢复两者。 |
| [异形结构卡](../assets/orbit.html?tool=cards&item=card-cutout) | 选车与单一快捷入口 | 切换后复核主卡对象，最后一辆车派出后停止切换。 |
| [局部光晕卡](../assets/orbit.html?tool=cards&item=card-glow) | 开关和亮度 | 关闭后停用滑块，重新打开时核对亮度。 |
| [柔和渐变卡](../assets/orbit.html?tool=cards&item=card-gradient) | 按周期比较 | 切换时核对期间、总额、基准和各段数值。 |
| [纹理装饰卡](../assets/orbit.html?tool=cards&item=card-texture) | 账单摘要 | 避开文字和按钮，隐私切换后金额同步隐藏。 |
| [内容融合卡](../assets/orbit.html?tool=cards&item=card-integrated) | 分时入库 | 方向键可选时段，当前值和时段跟随图形。 |
| [席位步进器](../assets/orbit.html?tool=precision&item=pk-quantity) | `range` / `form` | 限制最小值和上限，单价与小计同步更新。 |
| [双端价格区间](../assets/orbit.html?tool=precision&item=pk-price) | `range` / `collection` | 两个端点各有键盘焦点，区间和匹配数同步变化。 |
| [导出比例锁](../assets/orbit.html?tool=precision&item=pk-aspect) | `range` / `form` / `switch` | 锁定后按比例重算另一边，解锁后可独立修改。 |
| [容量换算](../assets/orbit.html?tool=precision&item=pk-storage) | `range` / `form` / `chart` | 单位切换保留原始容量，按原始值计算占比。 |
| [金额输入](../assets/orbit.html?tool=precision&item=pk-money) | `form` / `range` | 编辑与展示分开处理，明细合计回到输入总额。 |
| [分格验证码](../assets/orbit.html?tool=precision&item=pk-code) | `login` / `form` | 用单个输入框支持粘贴、删除和重试，示例码仅用于本地演示。 |
| [快捷键录制](../assets/orbit.html?tool=precision&item=pk-shortcut) | `form` / `command` | 只在录制状态捕获组合键，冲突时保留原值。 |
| [服务评分](../assets/orbit.html?tool=precision&item=pk-rating) | `form` / `range` | 方向键可选，已选值与悬停预览分开，清除后无评分。 |
| [日期范围](../assets/orbit.html?tool=choice&item=ck-period) | `collection` / `form` / `range` | 先选起止日，应用后再更新筛选。示例范围限定在 2026 年 11 月。 |
| [每周重复](../assets/orbit.html?tool=choice&item=ck-repeat) | `form` / `collection` | 显示下次执行的日期和时区，明确空选择含义。 |
| [跨日免打扰](../assets/orbit.html?tool=choice&item=ck-quiet) | `range` / `form` | 跨午夜标记次日，核对时长和相同时刻。 |
| [搜索多选](../assets/orbit.html?tool=choice&item=ck-tags) | `collection` / `tag` / `batch` | 筛选与已选集合分离，清空搜索时保留选择。 |
| [组织树多选](../assets/orbit.html?tool=choice&item=ck-team) | `batch` / `collection` | 部分成员选中时父级半选，折叠保留子项。 |
| [地址级联](../assets/orbit.html?tool=choice&item=ck-area) | `form` / `collection` | 上级变化后校验下级，防止保存无效组合。 |
| [预约时段](../assets/orbit.html?tool=choice&item=ck-book) | `collection` / `form` / `timeline` | 切换日期后重新检查占用，已占用时段禁选。 |
| [套餐单选](../assets/orbit.html?tool=choice&item=ck-price) | `collection` / `form` | 切换计费周期时同步更新单价、人数与总额。 |
| [拖动排序](../assets/orbit.html?tool=flow&item=fk-reorder) | `collection` / `command` / `batch` | 拖拽外同时提供方向键与点按，移动后焦点跟随对象。 |
| [二次确认开关](../assets/orbit.html?tool=flow&item=fk-guard) | `switch` | 扩大可见范围前提示影响，取消后恢复原状态。 |
| [成员选择](../assets/orbit.html?tool=flow&item=fk-team) | `collection` / `batch` / `form` | 确认前保留草稿，取消后恢复已提交名单。 |
| [金额隐私](../assets/orbit.html?tool=flow&item=fk-privacy) | `switch` / `command` / `chart` | 遮蔽数值时同步检查图表和辅助文本。展示偏好不能替代数据权限。 |
| [撤销与重做](../assets/orbit.html?tool=flow&item=fk-version) | `command` / `chart` | 在历史位置创建新修改后清除原重做分支。 |
| [行内重命名](../assets/orbit.html?tool=flow&item=fk-rename) | `form` / `command` | 拒绝空名和重名，退出编辑后焦点回到原行。 |
| [分组通知](../assets/orbit.html?tool=flow&item=fk-inbox) | `collection` / `command` / `batch` | 按分组或全部标记已读，重新计算总数。 |
| [可撤销归档](../assets/orbit.html?tool=flow&item=fk-archive) | `command` / `batch` | 保留原位置和恢复入口，区分归档与删除。 |
| [专注开关](../assets/orbit.html?tool=tactile&item=tk-focus) | `switch` | 场景随开关变化，同时用文字说明哪些提醒仍会送达。 |
| [三态勾选](../assets/orbit.html?tool=tactile&item=tk-steps) | `batch` / `form` / `collection` | 从子项计算全选、半选和未选。用空格操作，核对进度与已完成项。 |
| [波形滑块](../assets/orbit.html?tool=tactile&item=tk-wave) | `range` / `timeline` / `media` | 拖动、方向键与前后跳转使用同一时间轴，检查两端。示意波形不能充当真实音频采样。 |
| [长按按钮](../assets/orbit.html?tool=tactile&item=tk-hold) | `command` | 按住显示进度，移出或取消手势不提交。短按或键盘提供显式确认。 |
| [回执开关](../assets/orbit.html?tool=tactile&item=tk-sync) | `switch` | 保存中防止重复写入。模拟断连后回到已确认值，重试后再更新状态。 |
| [限选勾选](../assets/orbit.html?tool=tactile&item=tk-cap) | `batch` / `form` / `collection` | 达到数量上限只禁用未选项，解释换选办法，取消一项即可继续。 |
| [档位滑块](../assets/orbit.html?tool=tactile&item=tk-tier) | `range` | 按允许值吸附，天数与预计占用量同步更新，不接受档位间的值。 |
| [快捷操作组](../assets/orbit.html?tool=tactile&item=tk-tools) | `command` | 展开提醒选项，选择或按 Esc 收起，焦点回到触发按钮。 |
| [联动开关](../assets/orbit.html?tool=tactile&item=tk-linked) | `switch` | 关闭总开关后下级暂停生效，重新开启保留此前选择。 |
| [依赖勾选](../assets/orbit.html?tool=tactile&item=tk-deps) | `form` / `batch` | 取消附件时清除依赖的清单并禁用它，说明恢复条件。 |
| [对比滑块](../assets/orbit.html?tool=tactile&item=tk-split) | `range` / `media` | 对齐两侧预览，通过拖动或方向键调整分界，保留可操作的端点。 |
| [连点按钮](../assets/orbit.html?tool=tactile&item=tk-vote) | `command` | 区分总票数和本人的配额，快速连点也不能突破上限，撤销同步扣减。 |
| [分片续传](../assets/orbit.html?tool=loading&item=ld-resume) | `loading` / `import` | 从已确认的分片继续，暂停时保留进度。接入时需核对任务和文件版本。 |
| [失败项重试](../assets/orbit.html?tool=loading&item=ld-batch) | `loading` / `batch` / `import` | 保留已成功项，重试只涉及失败对象，核对剩余失败数。 |
| [阶段进度](../assets/orbit.html?tool=loading&item=ld-stages) | `loading` / `import` | 总量不明时只显示当前阶段。取消并重启后忽略上次任务的迟到结果。 |
| [流式摘要](../assets/orbit.html?tool=loading&item=ld-stream) | `loading` | 暂停保留已生成文本，继续时不重复片段。避免逐字播报。 |
| [趋势刷新](../assets/orbit.html?tool=loading&item=ld-trend) | `loading` / `chart` | 刷新保留旧图与口径，新值就绪再一起替换，焦点留在发起处。 |
| [按需加载](../assets/orbit.html?tool=loading&item=ld-more) | `loading` / `collection` | 在原列表末尾追加，保留已有行。末页停用继续请求，提示已结束。 |
| [回款入口卡](../assets/orbit.html?tool=cards&item=dc-money) | `collection` / `chart` / `command` | 主金额首次可见时逐位滚入，符号和数位分隔保持原位。示例用右下凹角箭头表示可下钻，窄屏也要给金额、环比和箭头留出间距。核对日期、回款类型、笔数和明细合计。 |
| [微趋势卡](../assets/orbit.html?tool=cards&item=dc-volume) | `chart` | 折线作辅助，标明总量与峰值。只读摘要不显示跳转提示。 |
| [重点指标卡](../assets/orbit.html?tool=cards&item=dc-flag) | `chart` / `collection` | 优先级卡使用主题强调色和配对文字色，纹理避开小字。点击定位队列，清空时同步改文案和颜色。 |
| [容量刻度卡](../assets/orbit.html?tool=cards&item=dc-capacity) | `chart` | 同屏保留分子、分母及占比，余量弱化，边界刻度可部分填充。 |
| [点阵时段卡](../assets/orbit.html?tool=cards&item=dc-wait) | `chart` | 点数表示该时段平均分钟数，悬停预览，点击锁定。方向键和窄屏步进按钮可替代指针。 |
| [AI 摘要卡](../assets/orbit.html?tool=cards&item=dc-summary) | `collection` / `command` | 摘要与源队列共享状态，接手或撤销同步更新计数。待接手数量直接呈现真值，细线渐变与选中行跟随当前主题。接手或撤销时线条短暂收束，统计以队列为准。 |

## 三种业务的主次关系

以下是对 [DawnUI 固定版本](https://github.com/csuyincs-creator/dawnui/tree/adbee9041d7f74d7f44da250656eef1cdcaa86be) 的观察及独立的后台设计建议。源码位置均相对于该版本。原项目采用 [PolyForm Noncommercial 1.0.0](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/LICENSE.md)。本索引用于定位与比较，不含上游组件实现和素材。直接采用其实现前须另行核实授权，不能将这些文件按本项目的 MIT 许可分发。

### 多空间设备控制

[办公空间](../assets/orbit.html?tool=motion&case=space)按区域试调。[智能家居](../assets/home.html)先切换客厅与主卧，拖动亮度后试用观影并撤销。再去[自动化](../assets/home.html#rules)新增与工作日 07:00 重叠的计划，改成周日再保存。模拟执行后回到总览核对设备和[记录](../assets/home.html#log)。刷新会清空变更，计划不会后台执行。

参考 [home.html 第 148–302 行](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/web/apps/home.html#L148-L302)。观察场景设置的改动标志、缩放后热点与物体的对齐、拖动与点按的区分，以及退出全天预览后如何恢复焦点。

- 有空间坐标时，以选中空间的图示为主区，旁边放同一空间的控制器。统一使用设备 ID 连接图示、名称与控制器。楼层合计留在外层。没有定位依据时用分区设备列表。
- 常规宽度按空间顺序将房间与读数放在图下，宽屏可切为紧邻图示的对照列。图面只留清晰的定位点，避免大标签挡住设备。热点、灯光遮罩和底图共用坐标与缩放规则。给每个房间保留可用键盘选择的文字入口，底图未加载时也能完成操作。验收时分别点房间内部、定位点和文字，确认三者切换到同一对象，调光仅影响当前区域。
- 亮度拖动先改局部照明预览，手势结束后按接口约定提交。用独立文字标识目标值、设备回报及更新时间。离线时保留上次读数并禁用远程写入。弱动效模式立即更新亮度与数字。
- 验收时在 A 区调整后立刻切到 B 区，再返回 A 区。迟到的回执只更新原设备。用方向键、数字输入或加减键完成同一操作，拖动结束不得误触电源。

### 订阅收入分析

[在 Orbit 试用实收趋势与查单](../assets/orbit.html?tool=motion&case=revenue)

参考 [subscriptions.html 第 616–644 行](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/web/apps/subscriptions.html#L616-L644) 和 [第 709–728 行](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/web/apps/subscriptions.html#L709-L728)。图上有临时查看和固定选择两种状态，贡献项可独立排除后复算。

- 让周期和指标控制同一主图。首屏直接显示当前周期、选中点及单位，侧面解释变化来源，下方给对应记录。悬停或焦点只临时预览，点按或键盘定位后固定并更新关联列表。退出预览恢复固定位，改变范围后检查选择是否仍有效。
- 仅在基数和各项贡献齐全且同口径时提供试算。把期初加新增、扩容，减降级和流失，核对期末。排除一项时原值留作对照，显式标明试算、差额与恢复入口。实收流水不能直接推导月度经常性收入。详见[指标口径](metrics.md)。
- 验收时用键盘切换指标、排除一项、撤回并打开一条记录。焦点跟随原控件，实际账单不得被试算改写。部分缺测时显示可用范围及原因，去掉无法验算的贡献项交互。

### 财务预算与交易核对

[在 Orbit 试用预算试算与账单筛选](../assets/orbit.html?tool=motion&case=cash)

参考 [finance.html 第 573–644 行](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/web/apps/finance.html#L573-L644) 和 [第 762–804 行](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/web/apps/finance.html#L762-L804)。观察按交易切片进入账本、环段与图例互选、数字输入与滑杆联动。

- 核对支出时，把总额、预算差额与类别构成紧邻放置，交易列表独立增长。选择类别时保留全部类别的原始分母，列表标题复述选中的科目与期间。窄屏按摘要、类别、流水顺序重排，图例保留金额与选中态。
- 预算编辑采用同一份草稿驱动数字输入、滑杆和剩余额度。金额按币种最小单位计算，精确输入不被粗步进覆盖。超支显示实际负差额，条形填充到头后仍需标识超额量。无预算时不显示百分比。
- 验收时从图上进入两笔明细，核对稳定 ID 与求和。改预算再取消，已入账流水与实际余额保持不变。切换账号时清空失效选择，隐藏金额时同步检查提示与辅助读屏文本。

## 目录核算与定位

本次静态核对了八组源码中的 205 次组件注册，将组内注册顺序与 [类型表](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/site/catalog.js#L6-L47) 逐项对应。按 [注册参数](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/lib/core.js#L74-L80) 和 [站点分组逻辑](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/site/gallery.js#L14-L33)，第六个参数提供操作说明的条目算作可操作。这个标签包括仅能点按重播的示例，不能据此推断其支持实际编辑、键盘或持久化。

| 站点合集 | 源码组 | 可操作 | 自动演示 | 初筛方式 |
| --- | --- | ---: | ---: | --- |
| 弹性 | 04 | 0 | 36 | 观察位置与轮廓变化 |
| 瞬间 | 05 | 0 | 36 | 观察动作前后的时间顺序 |
| 机制 | 06 | 36 | 0 | 查中断、确认和撤销 |
| 仪器 | 07 | 36 | 0 | 查输入精度和键盘等价路径 |
| 精简 | 08 | 34 | 2 | 10、29 只作演示，其余需核对可操作深度 |
| 构件 | 09、11、12 | 25 | 0 | 按 7、17、1 项合并展示 |
| 合计 | 8 组 | 131 | 74 | 共 205 项，含同一模式的不同表现 |

| 站点类型 | 可操作 | 自动演示 | 合计 |
| --- | ---: | ---: | ---: |
| 按钮与动作 | 20 | 11 | 31 |
| 勾选与开关 | 11 | 10 | 21 |
| 连续调值 | 13 | 4 | 17 |
| 表单输入 | 23 | 4 | 27 |
| 路径与菜单 | 13 | 7 | 20 |
| 列表与卡片 | 15 | 6 | 21 |
| 等待与进度 | 7 | 20 | 27 |
| 反馈与状态 | 17 | 9 | 26 |
| 数字与文字 | 2 | 3 | 5 |
| 图表 | 10 | 0 | 10 |

## 按任务反查全部条目

下表每个编号只落在一个主要任务下。第一列为源码组，第二列为从 1 开始的组内序号。例如，组 07 第 29 项在 `lib/set-07/29-*.js`，交互公共逻辑见 `lib/set-07/kit.js`。其他组查 `lib/set-组号.js` 中对应顺序的 `def(...)` 调用。组 11 第 1 项对应网站第六合集第 8 项，组 12 第 1 项对应该合集第 25 项。线索只表示值得对照，包含应舍弃的表现。

| 组 | 组内序号 | 后台任务 | 建议与限制 |
| --- | --- | --- | --- |
| 04 | 01、05、07、08、11、14、26、28 | 局部等待 | 用单一占位表达等待，只有已知总量才画比例。禁用动态时保留阶段文字 |
| 04 | 02、20 | 输入与评价 | 预留输入、清空和结果位置。选定档位后同时给出文字 |
| 04 | 03、10、12、18、30、31、33 | 状态切换 | 仅移动指示物，名称与点击区保持稳定，状态可脱离颜色识别 |
| 04 | 04、09、21、25、29 | 导航定位 | 让指示线对应选中目标。工具多时用可检索菜单，避免环形排布 |
| 04 | 06、15、16、17、27、36 | 动作回执 | 按下、提交中和成功分开。按钮不移位，失败允许重新操作 |
| 04 | 13、22、24、35 | 对象排列 | 保留对象与排序关系。批量核对时展开平铺，避免堆叠遮挡 |
| 04 | 19、23、32、34 | 调值与读数 | 游标可跟手，数值固定基线，精确金额避免翻滚过渡 |
| 05 | 01、03、05、06、12、24、27、30、35、36 | 首次加载与长任务 | 首次等待与最终内容同尺寸，长任务拆成阶段，失败从可恢复点继续 |
| 05 | 02、11、19、25、26 | 单次操作结果 | 收藏可取消，复制需取得真实结果。删除提供替代入口和恢复条件 |
| 05 | 04、08、14、15、16、17、23、28、32 | 消息与运行状态 | 用状态文本和最后更新时间替代常驻闪烁。传感器没有返回值时避免伪造波形 |
| 05 | 07、09、20、21、22、34 | 更改偏好和输入 | 显隐与提交独立，输入状态变化保留光标和可见标签 |
| 05 | 10、13、29、33 | 查看分组内容 | 展开保留来源与焦点，触屏不依赖滑动。头像溢出给剩余人数与名单 |
| 05 | 18、31 | 日期和文本更新 | 日期切换保留范围，业务名称直接显示，省略解码动画 |
| 06 | 01、14、15、16 | 关联、投递、同步 | 先显示目标与排除项，再确认。按目标回报结果，部分失败可单独重试 |
| 06 | 02、03、09、11、27、29 | 投票、审批、发送 | 明示最终对象和不可逆后果。提供点击确认或取消路径，力度和按住时长不能证明授权 |
| 06 | 04、05、07、08、10、21、22 | 翻阅与预览 | 提供选中、展开、返回三个可见入口。放大可固定，不要求摇晃设备或精细手势 |
| 06 | 06、23、34 | 刷新、识别、重发 | 阈值前可取消，执行中防重入。冷却由业务时钟驱动，倒计时结束仅恢复可用 |
| 06 | 12、13、17、18、19、28 | 排序、过滤与视图切换 | 重排时按记录键保留选中与焦点。拖动排序另给上下移动，空结果提供清除 |
| 06 | 20、26 | 隐私与验证 | 隐私开启时悬停不泄露原值。节奏识别不用于身份认证 |
| 06 | 24、25、30 | 分配、校准、媒体定位 | 可拖动预览并精确输入，分配金额核对舍入尾差。媒体定位以实际播放进度为准 |
| 06 | 31、32、33、35、36 | 连续修改与历史 | 分清累计动作和重复提交。显示可撤销范围、已保存版本和上次确认值 |
| 07 | 01、02、05、25 | 高精度数量 | 结合步进、精细拖动和直接输入。失焦或取消指针时停止连发，边界值不回绕 |
| 07 | 03、04、06、36 | 时间段与提醒 | 明示跨日、时区与最短间隔。吸附时展示真实落点，提供起止输入和撤销 |
| 07 | 07、08、19 | 密集行与多级菜单 | 斜向进入子菜单时保留原分支。指针经过一行不改变选中对象，焦点进入可直接查看 |
| 07 | 09、31、32 | 高频工具 | 主动作与更多操作各有名称和焦点。先收低频操作，溢出菜单保留快捷键与禁用原因 |
| 07 | 10、11、12 | 表格、多选与排序 | 父项显示部分选择，范围选择锚定记录键。换列说明次排序，跨页选择复述作用范围 |
| 07 | 13、14、15、16、17 | 结构化输入 | 保留原值与光标。中文输入法合成期间不提交，补全须明确接受，快捷键冲突显示冲突对象 |
| 07 | 18、28、34 | 行内修改与撤销 | 保留修改前快照，恢复单项不影响相邻项。移除后暂留等宽撤销入口，防止误点下一个标签 |
| 07 | 20、21、22、23、24 | 长列表与多层导航 | 允许返回父级、跳同级或直达页码。列表收起后焦点落在仍可见的祖先 |
| 07 | 26、27 | 关联值和单位 | 用统一基准值计算，切换单位不推动物理读数。比例锁定时同步展示被派生的尺寸 |
| 07 | 29、30 | 可逆设置与高风险变更 | 轻量偏好可预览并回滚，权限公开等动作先列后果并确认。两者共用明确的结果状态 |
| 07 | 33、35 | 上下文预览和引导 | 支持退出并还原焦点。不可把关键说明藏在长按里，步骤可跳过 |
| 08 | 01、06、09、14、17、21、27、30 | 选择与偏好 | 用正确的单选、开关或按压语义，切换过程中标签位置和命中区不动 |
| 08 | 02、08、10、13、22、24、29 | 内容就绪 | 以真实请求为准，点击重播只在演示里使用。重试保留草稿，图像加载预留比例 |
| 08 | 03、11、20、23、36 | 校验与采集 | 输入错误给字段级理由，拖放另配选择文件。模拟笔迹不能当成有效签署 |
| 08 | 04、12、15、25、28 | 提示与未读 | 标清消息所属范围和时间。未读变化不抢焦点，跳到最新后保留返回锚点 |
| 08 | 05、16、19、26、32、34 | 视口与列表位置 | 收起、展开、全屏和换序时保留上下文。键盘可退出浮层和移动记录 |
| 08 | 07、35 | 位置检查 | 定位失败可搜索或手选。区分本次定位和上次已知位置，保留文字地址 |
| 08 | 18、31、33 | 媒体与设备 | 恢复先前有效档位。拖动、快捷键、设备回报使用同一份值和单位 |
| 09 | 01、02、03、06 | 运行质量 | 样本窗口和分母贴近读数，最近一笔与总体趋势可分别核对。无数据不可假装实时 |
| 09 | 04、07 | 开销与限额 | 预算、已消耗与费用增量共用币种和截止时点。保留超限实际数值 |
| 09 | 05 | 任务跟进 | 自动更新不代替人工批准。任务状态与回执按同一任务 ID 关联 |
| 11 | 01、02、09 | 设备和日程 | 参数、能耗与时间分别说明设备、日期和操作范围，禁用条件随选中设备变化 |
| 11 | 03、04、05、06、07、08 | 收入、方案与分配 | 选定时间或类别后更新关联详情。报价与购买分步，隐藏金额时处理全部关联读数 |
| 11 | 10、11、12、13 | 对照与信号 | 对照系列共轴，预测区间与实测区分。暂停监看时标识冻结时点和恢复入口 |
| 11 | 14、15、16 | 搜索、审批与导出 | 直接搜索定位，审批先复核对象，导出前显示字段与范围。无选择时说明原因 |
| 11 | 17 | 多对象浏览 | 高频比较改用可并排查阅的列表，保留前后切换、居中和复位，省略旋转 |
| 12 | 01 | 背景与可读性 | 多个表面样式合计一项。业务文本下用稳定底色，关闭透明、动态或硬件加速仍能辨认 |

## 把动效变成可验收的行为

设计时为每个候选动作写下起点、终点、触发条件、可被什么打断、失败时回哪里、静态时如何识别。无法说明哪一项信息需要跟随运动时，使用直接更新。先用以下高风险组合核验。

| 场景 | 复测方式 | 通过条件 |
| --- | --- | --- |
| 低风险开关，组 07 第 29 项 | 模拟即时响应与慢响应，快速反向切换，再令早期请求最后返回 | 界面即时表示意图，短等待无转圈闪烁。慢请求出现保存中，按对象与请求版本核对回执。失败回到最后确认值，提供重试。无法保证写入顺序时串行提交并核对服务端最终值 |
| 受保护开关，组 07 第 30 项 | 只操作第一步后按 Esc，切换对象或撤销权限再尝试确认 | 第一步不写入。确认前复核对象、现值、目标值与权限，过期上下文不能沿用 |
| 密集筛选，组 07 第 34 项 | 连续移除两项，在原位恢复较早的一项，再用键盘移除最后一项 | 指针下的下一项不意外前移。恢复原有顺序与条件，移动端不依赖移出事件，键盘焦点有明确去处 |
| 图表与列表，组 11 第 03、05 项 | 固定 A、短暂查看 B、离开、改范围、清空数据 | 旧范围的动画不会盖回新数据。只读预览不发起写操作，详情始终和固定选择一致，空结果清理失效标记 |
| 连续调节，组 07 第 01、25、27 项 | 快速拖动、改方向、中途取消指针，改用键盘调值 | 拖动跟手，取消行为依照控件约定明确回退或停在已确认值。禁用动态后刻度、数值、选中与异常文本仍完整 |

- 反馈跟随被改变的对象。按钮边界、对齐线与焦点环保持稳定。拖动中不叠加追赶动画，放手后只对吸附结果做短过渡。新的输入中断旧过渡，业务提交与动画结束解耦。
- 读 [gallery.js 的可见范围处理](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/site/gallery.js#L35-L68) 时注意，原站为很多演示共用刷新逻辑。后台页面只更新需要的区域，离屏及切换路由后停止视觉任务，卸载时清理定时器、监听和指针捕获。业务订阅按数据需求单独管理。
- 演示组件的自动接管、循环重播和模拟成功不得进入真实操作。系统要求减少动态效果时，关闭回弹、翻转、滚动数字与装饰循环，保留变化前后可比较的值、进度文字及反馈。实时数据只在关键状态变化时做辅助播报。
