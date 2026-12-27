// Review of the auto-eligible v1.8.4 originals. This is a baseline, not a
// registration of supported adapters or evidence that a trial has passed.
// "essential" describes the information the interaction needs. "incidental"
// names assumptions to remove or configure. "constraint" records limits of
// the baseline API. Source paths are relative to the installed skill.
(function () {
  "use strict";

  const audit = {};
  // native: accepts external records directly in at least one generic mode.
  // adapter: an original field, label or event mapping needs translation.
  // specialized: built-in rules/topology require more than a field rename.
  function family(moduleName, rows) {
    const source = moduleName === "workflows" ? "components/workflows.mjs" :
      "components/original/" + moduleName + ".mjs";
    for (const [id, baseline, shape, operation, essential, incidental, constraint, transfer] of rows) {
      if (Object.prototype.hasOwnProperty.call(audit, id)) throw Error("重复的组件审计编号 " + id);
      audit[id] = Object.freeze({shape, operation, essential, incidental, constraint, transfer, source, baseline});
    }
  }

  family("panels", [
    ["widgets", "native", "grouped-records", "open",
      "分组键和行键共同确定打开哪一条记录", "商机、续费、回款、回访四栏及前三名",
      "旧 data 模式只列每组前三条，content 模式可传完整分组和动作", "场馆分区巡检、按院系分组的图书借阅"],
    ["chart-panels", "adapter", "grouped-series", "compare",
      "逐日可加金额、分组和截止日用于同步趋势与构成", "套餐下标、回款标题和概览入口",
      "按元计，周期为 7、14、30 天，缺行作零处理，分组顺序须固定", "渠道成交额、部门支出构成"]
  ]);

  family("featured", [
    ["live-income", "adapter", "time-series", "summarize",
      "按日排列的金额决定合计与曲线，比较期金额另传", "本月实收文案、钱包图标和回款入口",
      "最多 31 个非负元金额，选择只回传天数与合计，明细范围由宿主补全", "门店收入、项目费用汇总"],
    ["live-deal", "adapter", "staged-record", "open",
      "对象键、标题与有序阶段用于定位当前进展", "客户头像、商机主题及成交金额",
      "旧接口要求客户和金额，阶段为从零起的索引，点击仅回传对象键", "采购合同进展、项目报价跟进"],
    ["live-event", "specialized", "appointment", "inspect",
      "事件键、标题、起点和时长定位日程及操作对象", "客户、回访类型、负责人头像",
      "旧日程按北京时间解释四种类型，跨日需拆分，编辑另核权", "设备维保预约、场馆排练排期"],
    ["live-timeline", "specialized", "event-stream", "select",
      "独立事件键、发生时间与事件描述区分同一对象的多次变化", "客户和跟进人、预约时长及新建回访",
      "旧版复用日程校验，选择附近最多展示四条，不能直接当完整日志", "生产工序记录、图书流转历史"],
    ["live-calendar", "adapter", "daily-series", "select",
      "自然月与日序列共同标定日期和每日数值", "回款标题、金额格式与货币单位",
      "从月初按日传值，天数不得越月，缺测不可擅自填零", "门店日销售额、按日入库金额"]
  ]);

  family("motion", [
    ["motion-revenue", "specialized", "grouped-series", "drill-down",
      "明细键、日偏移、可加值及互斥类别支持总量到明细核对", "新购、续费、增购分类和客户套餐列",
      "截止日对应偏移零，原生只接受指定三类和 7、14、30 天周期", "采购明细分析、渠道销售下钻"],
    ["motion-space", "specialized", "spatial-controls", "adjust",
      "位置键、实测值、允许目标和开关状态区分预览与下发对象", "房间编号、住宅图纸及照明文案",
      "原平面图固定三区，温度目标 18 至 30 摄氏度，发出请求不等于设备响应", "实验室环境控制、展厅分区控制"],
    ["motion-cash", "specialized", "budget-groups", "allocate",
      "额度、各组已分配额及承诺额决定可调整空间", "月度应付科目、账单日和已付标记",
      "1 至 4 组按整元处理，每组须覆盖承诺且总额不超限，保存须回执", "活动预算分摊、部门月度费用试算"]
  ]);

  family("tactile", [
    ["tk-focus", "adapter", "boolean", "toggle",
      "布尔值指示两个互斥状态中的当前项", "专注模式名称和场景提示",
      "仅表达两态，切换不会自动持久化设置", "工作台简洁视图、临时静音"],
    ["tk-hold", "native", "boolean", "confirm",
      "当前布尔值和目标动作决定本次确认方向", "原按钮的启停名称和影响说明",
      "长按松开及键盘二次确认等价，写操作用 requestOnly 等待宿主结果", "冻结库存、暂停自动排程"],
    ["tk-sync", "native", "boolean", "save",
      "当前值、目标值和异步保存结果驱动等待、回退和重试", "同步任务名称和执行时刻",
      "未传 save 仅更新本地，失败须拒绝请求，不能伪造成功", "邮件订阅偏好、订单提醒设置"],
    ["tk-vote", "adapter", "bounded-count", "increment",
      "个人计数、其余合计和个人上限决定还可增加多少", "需求投票和票数单位",
      "个人值限制在零与上限之间，累计和撤回应由宿主核对", "提案优先级投票、团队推荐名额"]
  ]);

  family("precision", [
    ["pk-quantity", "native", "bounded-number", "step",
      "初值、上下限和步长决定合法增减，单价仅供试算", "席位、每席单价和订阅合计",
      "按步长吸附，缺少单价须省略金额，单位与标题应显式提供", "物料领用数量、场馆预订人数"],
    ["pk-price", "native", "bounded-range", "filter",
      "区间端点和刻度约束双端滑块，分布另需等宽计数", "价格、元和商品件数",
      "上下限至少隔一个步长，只在刻度与分箱一致时显示命中数", "设备负载筛选、运输时长分布"],
    ["pk-aspect", "specialized", "dimension-pair", "resize",
      "宽高和锁定状态决定联动方向及目标比例", "海报导出、默认横版分辨率",
      "双边均限制在 1 至 8192 整数像素，不能沿用到物理尺寸换算", "影像缩略图尺寸、屏幕素材导出"],
    ["pk-storage", "specialized", "byte-size", "convert",
      "已用容量与上限按同一底层单位计算，可清理部分另列", "存储空间、清缓存入口",
      "仅在 MiB 和 GiB 间切换，缓存不能超过已用量，清理须接真实服务", "构建缓存、视频归档空间"],
    ["pk-money", "adapter", "minor-currency", "edit",
      "最小货币单位整数、币种及适用税率保证金额计算一致", "人民币符号和默认含税税率",
      "两位小数，失焦或回车提交，不能独立承担逐键联动或多币种换算", "采购含税价、服务报价核算"],
    ["pk-shortcut", "specialized", "key-chord", "capture",
      "修饰键和主键共同标识键盘组合", "查找组件的冲突键和恢复默认组合",
      "只接受指定修饰键配字母或数字，宿主另查全局冲突并注册", "工单快捷操作、编辑器命令设置"],
    ["pk-rating", "adapter", "ordinal", "rate",
      "整数分值和未评价状态区分无操作与实际评价", "服务评价、星级说明",
      "五星制，零表示未评价，不适用零分有效或半星规则", "课程满意度、维修服务回访"]
  ]);

  family("choice", [
    ["ck-period", "native", "date-range", "select",
      "起止日期与可选边界约束草稿和最终范围", "对账周期、快捷天数",
      "包含首尾日期，预设以 max 截止，不能表达时分或单个交付日", "设备检修记录筛选、销售明细自选日期"],
    ["ck-repeat", "specialized", "weekday-set", "schedule",
      "参照日和星期集合决定每周重复日期", "每周推送、北京时间早九点",
      "周一至周日返回 1 至 7，不能代表节假日规则和任意重复周期", "课程周计划、巡检轮值"],
    ["ck-quiet", "specialized", "clock-range", "schedule",
      "两个本地时刻定义区间并标识是否跨日", "免打扰、夜间静音",
      "每刻度 15 分钟，起止相同表示关闭，不可当作全天", "夜间安静期、设备定时休眠"],
    ["ck-tags", "native", "choice-set", "filter",
      "稳定选项键、可见名称和已选集合用于检索与去重", "客户标签、搜索提示",
      "限制最大数量，禁用项和无权限项须分开，返回键集合", "采购品类筛选、设备标签选择"],
    ["ck-team", "adapter", "group-members", "select",
      "父组与成员键集合用于判断全选、部分选择及恢复", "客户成功组、成员职务提示",
      "只支持一组与下属成员，不能替代任意深度的组织树", "项目参与人、巡查小组成员"],
    ["ck-area", "specialized", "hierarchy", "select",
      "三级从属选项和完整路径用于约束下一级", "省、市、区县称谓和预设地址",
      "固定三级且按名称回传，父级变化清空下游，重名需核对完整路径", "库区货架定位、园区楼层定位"],
    ["ck-book", "specialized", "time-slots", "reserve",
      "参照日、可用时段和占用集合避免选择已满时段", "会议室及上午时段安排",
      "原件为连续三天上午半小时格，换日后时间可为空，落单前重新查占用", "设备预约、实验工位预约"]
  ]);

  family("flow", [
    ["fk-reorder", "native", "ordered-records", "reorder",
      "稳定记录键和当前顺序用于拖动或键盘调序后还原对象", "队列名称、初始任务清单",
      "仅返回当前集合的键顺序，跨页排序需宿主维护完整位置", "质检优先级、内容发布队列"],
    ["fk-guard", "native", "boolean", "confirm",
      "原状态、目标状态和影响说明用于二次确认", "共享开关、原有启停提示",
      "双向受控写入要启用 requestOnly，确认仅发请求，取消不提交", "启停设备告警、配置自动补货"],
    ["fk-team", "adapter", "choice-set", "apply",
      "授权成员键和当前选择区分草稿与已应用名单", "复核人角色、成员头像",
      "应用后才提交成员键，选择成员不授予其业务权限", "课程协作者、盘点复核人"],
    ["fk-privacy", "adapter", "money-series", "mask",
      "已授权金额和隐藏标志控制曲线与汇总可见性", "回款图和人民币文本",
      "原件汇总非负金额，隐藏只改变显示，未授权值不能下发", "预算看板遮盖、门店流水隐私模式"],
    ["fk-rename", "adapter", "named-records", "rename",
      "原名称、目标名称和记录定位用于查重与更新", "合同文件、客户报价名称",
      "按数组下标回传，禁止空白及同列重名，刷新排序时需核验原键", "档案目录、报表方案重命名"],
    ["fk-inbox", "native", "group-counts", "open",
      "分组键、名称和计数定位待办范围，已读状态另行声明", "消息已读与通知分类",
      "队列模式只发选择，不能沿用标记已读，计数应为非负整数", "质检待办、工单异常分组"],
    ["fk-archive", "adapter", "boolean", "archive",
      "当前对象与归档标志决定归档或恢复方向", "文件归档箱和进行中提示",
      "布尔变化只代表操作意图，宿主绑定对象与恢复资格，不能代替永久删除", "关闭后可恢复的项目、资料暂存"]
  ]);

  family("operations", [
    ["ops-routes", "adapter", "directed-pairs", "compare",
      "中心点、对端键及去回两组计量用于同尺度比较", "转运仓称谓、卡车图标及吨位换算",
      "原实现按公斤输入并折吨，两个方向都要有数据，未知方向不能填零", "园区物资调拨、工厂间双向运量"],
    ["ops-map", "adapter", "geographic-network", "select",
      "各节点键、名称和同一坐标系经纬度确定相对位置", "仓网称谓、站点名称及车程提示",
      "坐标按数据范围归一化，画直线示意，不能用作导航或推断真实路径", "分店辐射范围、服务点分布"],
    ["ops-volume", "adapter", "time-buckets", "select",
      "起始时点与逐时分项值用于汇总并定位选中时段", "货票、公斤与吨的换算",
      "旧接口按小时提交索引，值非负，缺测时段不能当空数组", "分时收货量、生产线分批投料量"],
    ["ops-capacity", "specialized", "resource-limits", "match",
      "单件负荷、资源键、独立上限和可用性决定是否可承接", "车牌、车辆核载和货运单位",
      "按最大不可拆单件与单台资源比较，不能累加多台能力，预选不派单", "装卸设备选配、单批加工机台筛选"],
    ["ops-deadlines", "adapter", "deadline-buckets", "filter",
      "记录键、已接手标志、到期时刻及当前时刻决定待办分组", "路单和物流异常称谓",
      "当日分钟制，以当前时间及之后 30 分钟分档，跨日不能直接套用", "当班维修时限、客服响应窗口"],
    ["ops-exceptions", "specialized", "claim-queue", "claim",
      "异常键、标题、归属、时限和可办动作确保选中对象与处理对象一致", "运输路径和路单接手文案",
      "原动作只有接手与释放，按当天分钟分组，回执成功后重载归属", "当班异常工单、设备告警认领"]
  ]);

  family("resources", [
    ["res-capacity", "specialized", "group-capacity", "compare",
      "层级键、资源键和资格状态决定各组总量与可用量", "住院楼、病区、床号与五种床态",
      "旧接口要求整型楼层和每张床的完整位置，仅有分组汇总无法直接接入", "共享办公楼空位、仓储分区余量"],
    ["res-location", "specialized", "hierarchy", "select",
      "父子归属与稳定分区键用于逐级切换范围", "楼号、楼层、病区以及无关床位明细",
      "旧版即使只选分区也校验楼层整数、非空床位、房号与状态", "展馆展区选择、园区产线定位"],
    ["res-map", "specialized", "spatial-grid", "select",
      "区域、子区、资源位置、状态和资源键确定可选格", "病室、床位、在住人和清洁状态",
      "原拓扑按房间和床号分组，资源键须跨区域唯一，不适合自由平面坐标", "实验台位、场馆分区座位"],
    ["res-cards", "native", "image-records", "open",
      "对象键、名称和可访问的图片确定图册项及详情目标", "旧床位接口的楼层、病区和房间要求",
      "content 模式用独立图片或等分图坐标，缺图需保留文字入口，不能代办转移", "服装款式档案、设备铭牌目录"],
    ["res-timeline", "specialized", "occupancy-intervals", "inspect",
      "资源键、占用起止、当前时间与预计释放值用于判断空闲", "离床、清洁、病区名称及固定班段",
      "旧版用当日分钟，展示 8 时至 16 时，未知释放时刻不可承诺可用", "手术室周转、实验设备日间排期"],
    ["res-transfer", "specialized", "resource-pair", "transfer",
      "来源、目标键及双方实时资格决定可否转移", "转床、在住人、离床后待清洁",
      "原接口只允许在住到空闲，复核后发请求，需宿主重验冲突与权限", "工位调换、跨库位搬移"]
  ]);

  family("prism", [
    ["prism-factory", "specialized", "ordered-steps", "select",
      "批次键、有序步骤、状态和各步标识用于图形到明细的联动", "智能体的读取、检索、分析、生成和发送工具",
      "原件按预设工具类型绘制，步骤键必须能在所选批次中唯一定位", "生成报表流水线、文件加工流程"],
    ["prism-spectrum", "adapter", "step-measures", "compare",
      "同一批次各步的实际计量和共同单位决定量值可比性", "工具耗时、模型用量及 tokens 标签",
      "原版切换毫秒与用量，缺测需标明，不得把无记录解释成零耗时", "批量导入耗时分解、工序时间检查"],
    ["prism-ring", "adapter", "ordered-steps", "inspect",
      "有序步骤全集与各步回执状态决定扇区和定位对象", "任务运行名称、智能体调用提示",
      "超过五步改用列表，每个状态需映射到受支持的状态值", "采购审批节点、发布检查环节"],
    ["prism-steps", "adapter", "ordered-steps", "select",
      "流程键和步骤键避免跨流程同名步骤误选，顺序和状态用于追踪", "工具名称、调用耗时与智能体状态名",
      "原运行及步骤键限字母数字下划线短横线，状态需显式映射，不能直接推进", "物流签收节点、样衣制作流程"],
    ["prism-receipt", "adapter", "event-receipts", "inspect",
      "请求键、输入、执行状态和相应结果用于核对同次调用", "工具调用标题与令牌消耗统计",
      "参数与回执按步骤关联，前次结果须独立传入，敏感字段须先脱敏", "批处理执行记录、接口同步明细"],
    ["prism-artifact", "specialized", "text-artifact", "preview",
      "成果归属键、标题与正文用于定位预览和下载对象", "生成助手、生成步骤及交付物称谓",
      "旧版只预览纯文本和摘要，下载请求交给宿主，不能直接预览任意文件", "对账差异报告、巡查报告预览"],
    ["prism-review", "specialized", "review-request", "approve",
      "目标、待审内容、状态和版本共同确定待批准的操作", "群消息、发送步骤和智能体回复",
      "仅待审且可写并有接收方时提供复核，退回需理由，发送由宿主执行", "外发报表复核、公告发布审核"],
    ["prism-recover", "specialized", "failed-request", "recover",
      "原请求身份、回执状态和尝试记录决定可否重试", "智能体调用、发送与工具错误提示",
      "未知回执只能查证，失败后重试仍须宿主检查授权和幂等性", "订单同步异常、批量发布失败处理"]
  ]);

  family("weft", [
    ["weft-flow", "specialized", "group-stages", "filter",
      "对象键、分组和阶段决定每条流向及可回查记录", "项目部门、工时与人员日历",
      "旧项目模式固定四组四状态，且强制检查工时、成员和有效工作日", "质检来源与结论分布、按部门查看工单进度"],
    ["weft-board", "native", "staged-records", "open",
      "有序阶段键、对象键和标题决定卡片位置，动作单独授权", "项目、成员、工时和固定任务阶段",
      "阶段模式只需 stages 与 items，状态迁移和返工交给宿主确认", "生产工单看板、稿件审核看板"],
    ["weft-ridge", "specialized", "scheduled-load", "inspect",
      "分组、起止日期和总工作量按日历分布后形成每日负载", "项目工时、部门分组与默认工作周",
      "原算法将工时均分到有效工作日，不能替代已采集的实际逐日负荷", "设备检修计划峰值、产线计划负载"],
    ["weft-gantt", "adapter", "time-intervals", "select",
      "稳定对象键与真实起止日期确定区间，依赖线另需关联键", "项目成员、工时、任务颜色和工作周假设",
      "原项目适配器校验工时及至少一个工作日，不能擅自补造周末班次", "展会搭建进度、采购到货排期"],
    ["weft-swatches", "specialized", "checklists", "inspect",
      "对象键和各检查项完成值决定进展，归属键用于分行", "项目负责人、团队头像、计划工时和排期",
      "原件按人员排列且依赖完整项目数据，未检查不能算通过", "成衣质检清单、设备验收进度"],
    ["weft-load", "specialized", "scheduled-capacity", "compare",
      "资源键、区间负荷和每日容量用相同日历比较是否超载", "成员头像、默认工作日和人时单位",
      "原件按工作日均摊，容量须为正，不能漏算同一资源在其他范围的任务", "机台负荷、实验人员排班核对"],
    ["weft-deps", "specialized", "dependency-graph", "inspect",
      "稳定节点键与有向前序键用于回查依赖两端", "完整项目、工时和人员产能校验",
      "聚焦图最多展示两项直接前置与一条两级后续路径，全图校验需保留全部边", "装配工序依赖、发布任务前置检查"],
    ["weft-impact", "specialized", "dependency-schedule", "simulate",
      "依赖、原区间、当前状态和工作日历决定改期传播范围", "项目排班规则、成员工时和项目截止日",
      "必须以完整依赖图、冲突和工作日历试算，确认后由宿主核权落库", "交期变更评估、维护窗口顺延"]
  ]);

  family("cards", [
    ["card-solid", "native", "scalar", "summarize",
      "明确数值、标题和可选目标键构成单值入口", "默认首单分派首辆车的规则",
      "通用模式只展示已确认值，异常跳转需传对象集合，不能继承派车动作", "入场人数、低库存款数"],
    ["card-cutout", "native", "capacity", "compare",
      "有上限时用同单位读数计算刻度，单值可省略刻度", "空闲车辆、车队总量和轮换车辆",
      "容量须大于零，读数不得越界，刻度数量有上限，精确值仍用文字显示", "预约名额、库位利用量"],
    ["card-glow", "native", "capacity", "summarize",
      "实测读数和可选上限提供亮度变化依据", "设备开关及调节灯光的副作用",
      "通用内容只读，不能将异常数或容量当作可下发的亮度", "工单告警汇总、检测通道占用"],
    ["card-gradient", "native", "time-series", "summarize",
      "有序观测和各点标签确定柱形位置及数值含义", "自然周收入、月内五天分组和人民币",
      "通用模式最多 31 个非负观测，自动趋势至少两点，不能冒充真实周月对照", "每日处理量、按班次统计产量"],
    ["card-texture", "native", "scalar", "summarize",
      "已核定值和单位确定读数，说明或参考号按需提供", "账单编号和结算摘要",
      "通用展示不提供隐私揭示，遮盖或显示敏感金额须另用授权界面", "已公开的库存总量、在馆样品数"],
    ["card-integrated", "native", "time-series", "summarize",
      "顺序一致的观测标签和数值确定曲线及当前读数", "按小时入库和货运件数",
      "通用序列最多 31 点，原分时模式只接受连续 1 到 24 小时，不能混用时间索引", "按日访客数、每批检测数量"],
    ["dc-money", "adapter", "group-measures", "open",
      "稳定分组键、组名与同币种金额确保回查同范围明细", "回款入口、笔数与上期金额说明",
      "旧版以元显示，无上期时不能推导增幅，筛选须按键而非排序位置", "各渠道营收、费用科目明细"],
    ["dc-volume", "native", "time-series", "summarize",
      "按顺序给出的增量值和单位用于计算总量与峰值", "会话数和等待分钟的附加口径",
      "逐日与逐时模式互斥，逐日最多 31 项，不能把存量或缺测值当增量求和", "入库件数峰值、展馆新增访客"],
    ["dc-flag", "native", "flag-count", "open",
      "按判定去重的总数与对应查询范围决定跳转目标", "逾期字样、默认异常说明和图标",
      "选择只返回计数，宿主必须保留判定条件和稳定对象集合", "待复核单量、巡查未闭环数"],
    ["dc-capacity", "native", "capacity", "compare",
      "同一时点与单位的用量和上限确定刻度比例", "席位与原有容量单位",
      "要求 0 ≤ 用量 ≤ 正上限，超额需保留真实值并另列异常", "停车位使用量、实验仪器通道占用"],
    ["dc-wait", "specialized", "weighted-series", "select",
      "每时段数量和平均等待时长共同决定加权平均值", "在线会话、客服队列称谓",
      "按连续小时和非负整分钟计算，仅有时长不能还原权重", "叫号排队等待、维修响应延时"],
    ["dc-summary", "adapter", "claim-queue", "claim",
      "对象键、摘要、等待提示及接手资格用于选择和认领", "对话客户、智能摘要与会话术语",
      "业务列表仅发接手请求，实际归属和数量须在服务回执后更新", "维修接单摘要、质检异常认领"]
  ]);

  family("loading", [
    ["ld-spinner", "native", "request-state", "indicate",
      "真实请求生命周期和可读标签确定何时显示与撤销等待", "页面刷新示例、默认图案与尺寸",
      "不生成请求或百分比，已有内容应保留，结束或失败都要销毁", "库存刷新、单据提交中的按钮"],
    ["ld-skeleton", "native", "placeholder-layout", "indicate",
      "加载状态和目标内容尺寸决定占位结构", "默认三行回款列表",
      "列表限 1 至 100 行，初载后应移除，不能用作空结果或错误提示", "设备列表初载、人员档案头像加载"]
  ]);

  family("charts", [
    ["chart-quality", "specialized", "grouped-series", "compare",
      "按日分组的非负金额、截止日和缺报标记用于同轴比较", "套餐三分组、回款和人民币说明",
      "固定三组、14 或 60 天，未知日不能补零，跨期趋势应另选双期图", "三条产品线日销售额、三个成本中心费用趋势"]
  ]);

  family("fields", [
    ["list-pagination", "native", "page-window", "paginate",
      "筛选后总数、当前页和页容量确定可达范围", "条目名称与默认每页数量",
      "总数必须为已知非负整数，空结果隐藏，服务端分页需受控，游标分页不适用", "采购明细分页、审计记录翻页"]
  ]);

  family("business", [
    ["ui-search", "native", "query", "search",
      "当前文本与检索范围共同定义查询", "按款号、名称或单号搜索的示例提示",
      "输入只更新查询条件，跨页筛选和权限由数据源处理", "人员检索、馆藏编号搜索"],
    ["ui-select", "native", "choices", "select",
      "稳定选项值、显示名、当前值及禁用状态定义可选范围", "全部状态、商品筛选选项",
      "默认单选，多选需明确声明，不能把标签或数组下标当作稳定值", "采购状态、排班地点选择"],
    ["ui-segment", "native", "choices", "switch",
      "少量互斥选项和当前活动键决定选中反馈", "近七天、销售口径和视图名称",
      "长选项或过多选项应改用下拉，不适用需要任意起止日期的任务", "质检视图切换、统计时间粒度选择"],
    ["ui-status", "native", "categorical-state", "indicate",
      "状态码和可读含义确保不依赖颜色传达结果", "固定三种示例色及商品上架语义",
      "只读显示，不能作为阶段推进操作，未映射状态应保留说明", "维修进度、财务核对状态"],
    ["ui-filters", "native", "query-set", "filter",
      "各筛选键、当前值和已应用条件决定清除与重置范围", "订单关键词、业务状态和默认筛选标签",
      "只重置本组条件，跨页总数和关联表格须同步同一查询", "合同组合查询、设备盘点筛选"],
    ["ui-table", "native", "records", "compare",
      "稳定行键、授权列定义和字段值保证排序后仍指向原记录", "款式缩略图、金额列和出入库字段",
      "缺键不提供行动入口，图册需原图，连续处置须另接动作和回执", "仓库清点清单、课程报名登记"],
    ["ui-detail", "native", "record", "inspect",
      "当前对象、可见字段与来源定位保证查看和返回同一条记录", "款色、加工厂和尺码分项",
      "嵌入时由宿主处理弹层与焦点，主操作仅在授权后请求执行", "设备维修详情、报销凭证核对"],
    ["ui-field", "native", "typed-value", "edit",
      "唯一字段名、值类型、初值和业务约束决定原生提交结果", "交付日期、单价和默认录入文案",
      "日期范围需独立结束字段，金额提交单位须明确，校验失败保留草稿", "合同生效日期、费用金额录入"],
    ["ui-matrix", "native", "dimension-values", "edit",
      "稳定维度键和对应数量用于分项显示及编辑合计", "服装 S 至 XL 的尺码顺序与件数",
      "默认只读，编辑需唯一字段名和分项约束，总量按启用项计算", "分库库存、按班次录入产量"],
    ["ui-actions", "native", "actions", "request",
      "动作键、目标对象和可用性防止错误提交", "返工、入库和采购确认按钮",
      "外部表单需关联真实表单，普通请求不等于成功，忙碌时防止重复操作", "申报审核、工单处理底栏"],
    ["ui-feedback", "native", "operation-result", "announce",
      "实际操作结果和反馈文本决定是否提示及播报内容", "下单成功、归档成功等样例文案",
      "时长为零时持续显示，短暂提示无法独立承担可追溯回执", "导入结果、预约提交提示"],
    ["ui-progress", "native", "ratio", "compare",
      "同范围、同单位的分子和分母决定进度", "订单件数和工序阶段的展示名称",
      "无有效分母时收起轨道，超额保留真实比率，不用当前页数量替代总量", "预算执行率、整改完成率"],
    ["ui-trend", "native", "time-series", "compare",
      "时间键和对应观测确定本期序列，对照另需等长可比数据", "销售、入库和同期标签",
      "观测非负，缺测用空值保留断点，缺对照数据时隐藏上期", "能耗对照、入场人数趋势"],
    ["ui-donut", "native", "group-measures", "compare",
      "互斥分组键和同口径可加数值定义共同分母", "销售渠道与金额图例",
      "零总量不显示比例，负数、交叉分组或独立比率不可当作整体构成", "部门人数构成、故障类别占比"],
    ["ui-ranking", "native", "ranked-records", "rank",
      "对象键、显示名与排序指标决定主读数和回查目标", "款号、商品零售价和销量排序",
      "占比须与排序同指标，不可加指标关闭占比，部分集合需传同范围总数", "设备故障次数排名、团队产出排行"]
  ]);

  family("workflows", [
    ["ui-document", "native", "document-lines", "submit",
      "表头字段与带键明细或固定维度形成一次完整提交", "生产单、加工费、款色和尺码",
      "表头与维度字段名不能冲突，编辑须授权，校验或回执失败保留整单", "多行报销单、设备领用单"],
    ["ui-master-detail", "native", "record-collection", "inspect",
      "列表或图册与详情须共享可见范围和稳定对象键", "订单列表主列和商品图册",
      "筛空清除详情，分页由单一来源控制，不能拼接不同权限范围的对象", "藏品目录与详情、运维设备台账"],
    ["ui-work-queue", "native", "action-queue", "process",
      "记录键、状态、作用于该行的动作和回执决定逐项办理顺序", "待质检、合格入库和不合格返工",
      "写入同步核对全局及逐行动作授权，失败保留当前记录，批量须逐项核权", "费用报销复核、客服申诉处置"],
    ["ui-allocation", "native", "dimension-balances", "allocate",
      "同一对象各维度的需求与可用量决定上限和缺口", "服装尺码配货、仓库库存措辞",
      "库存时点和单位须一致，数量非负且步长为正，允许部分分配须明示", "分部门设备配额、按场次分票"],
    ["ui-trace", "native", "event-stream", "trace",
      "对象键配可访问的关联目标，或独立事件键配原始时间，才能正确返回来源", "销售单、出库单和关联款式入口",
      "同一对象可产生多个事件，不能复用订单号作为事件键，外部目标须核权", "样本流转、资产维修历史"]
  ]);

  Object.freeze(audit);
  if (typeof module === "object" && module.exports) module.exports = audit;
  else globalThis.OrbitPortabilityAudit = audit;
})();
