// IDs are the actual anchors of the Orbit reference, never lookalike replacements.
(function () {
  "use strict";
  const node = typeof module !== "undefined" && module.exports;
  if (node && require.main === module && require("./version-entry.cjs")(__filename)) return;
  const portability = node ? require("./portability-audit.js") : globalThis.OrbitPortabilityAudit;
  const catalog = node ? require("../components/manifest.json") : globalThis.OrbitUI.catalog;
  const discovery = node ? require("./discovery.js") : globalThis.OrbitDiscovery;
  const independent = node ? require("./independent.js") : globalThis.OrbitIndependent;
  const similarity = node ? require("./layout-similarity.js") : globalThis.OrbitLayoutSimilarity;
  const matching = node ? require("./matching.js") : globalThis.OrbitMatching;
  const discover = (...args)=>discovery.discover(...args);
  const byId=new Map(catalog.map(c=>[c.id,c]));
  const adapt={
    "ui-document":"分别绑定表头和按行键编辑的明细。声明真实列约束，授权提交时按整张单据核对回执。",
    "ui-master-detail":"表格或图册和详情使用同范围、同键的一批对象。筛空时清除详情，窄屏返回原行。",
    "ui-work-queue":"按稳定键逐项检查。写入需逐行授权、onSubmit 和结果回执，批量另核对资格。",
    "ui-allocation":"按对象和维度对齐非负需求与可用量。单位相同，按实际权限确认分配并核对回执。",
    "ui-trace":"按稳定对象键定位来源。关联目标必须可访问，事件用独立事件键和原始发生时间。",
    "ld-spinner":"已有内容刷新时嵌入操作位，按实际请求挂载和销毁，传入 label。",
    "ld-skeleton":"首次加载按真实内容预留空间，传入 rows，加载失败时换成恢复操作。",
    "live-deal":"商机键、客户名、金额和有序阶段必填。选择只打开商机，移阶段由宿主负责。",
    "motion-cash":"绑定同月同币种的限额、科目金额和承诺值，试算与实际提交分离。",
    "pk-money":"value 为分，change 交给宿主校验和提交。",
    "ck-period":"仅在可选任意起止日时使用，应用后按同一业务时区查询。预设期间用 ui-segment。",
    "chart-quality":"14 或 60 天、三组可加逐日读数。双期按日对照用 ui-trend。",
    "ui-trend":"days 用稳定时间键，metrics 按同一序列对齐非负观测。缺测保留断点，缺少同期数据时省去对照。",
    "ui-ranking":"metric.field、unit 和 label 统一排序、读数、占比和紧凑模式。非加总指标用 additive:false，按稳定键下钻。",
    "ui-progress":"used、total 须同一范围、单位和时点，不能用当前页条数代替总数。",
    "ui-field":"保留 name、原生约束和提交单位，使用 bindBusinessForm 核验联动与草稿。",
    "ui-matrix":"dimensions 取真实稳定维度与数量，编辑时用 bindBusinessForm 验证合计与原生提交。",
    "ui-actions":"只传已授权的动作。使用 bindBusinessActions 对接实际业务回执和失败恢复。",
    "ui-table":"优先用 mount 或 embedBusiness 接入原件，按数据选择表格、图册、队列、拣配或时间线。rows 只含获准列，rowKey 取稳定标识。短摘要设置 brief，完整列表跟随同一分页状态。appearance.controlHeight 仅 32–52 px，内容高时由单元格自然撑开。",
    "ui-detail":"支持关联记录、维度与多动作，可仅渲染原生对话框内容。打开和关闭都保留所选对象与返回焦点。只读时隐藏主动作，提交前核对权限。",
    "list-pagination":"total 取筛选后的总数，服务端分页使用 controlled，未知总量沿用游标。",
    "dc-money":"按分组键传入同币种金额，可附笔数、上期值和 items[].note。用 selectedId 指明当前分组，select 联动同一批明细。",
    "dc-volume":"按日传入 daily 及单位，最多 31 天，缺测不可补成零。会话模式另传每小时业务量与等待分钟数。",
    "dc-flag":"只统计符合明确条件的去重记录，把 actionLabel 指向相同口径的队列。状态本身不能作为逾期依据。",
    "dc-capacity":"已用量与上限同单位、同范围，上限大于零。超额时保留真实值并改用异常说明。",
    "card-gradient":"revenue 仅接收本周逐日与本月每五天的元金额，任意近七天不能当作自然周。",
    "live-income":"按业务日传入非负元金额，最多 31 天。点击查看同一对象与期间，比较期未知时省略 previous。",
    "dc-wait":"必须同时具备每小时会话数和平均等待分钟数。纯小时计数用 card-integrated。",
    "ops-map":"统一坐标系和站点键，真实底图另接地图服务。",
    "ops-routes":"按方向汇总，空缺方向不可视为零。",
    "res-cards":"用完整位置键定位资源。选中后联动其余视图。",
    "res-transfer":"资格和冲突由项目核验，确认后提交。",
    "prism-review":"确认后由宿主审核并提交，预览不会发送消息。",
    "prism-recover":"先查原回执，禁止自动重试未知的写操作。",
    "weft-load":"实际工时和容量用同一日历与单位。",
    "weft-deps":"用项目内真实任务键标识前置任务，检测循环。",
    "weft-gantt":"使用业务起止日期，保留工作日历。",
    "weft-board":"按业务阶段组织任务，尊重移动权限与依赖。"
  };
  const reviewOnly=new Set(["access","batch","imports","actions","icons"]);
  const isReference=c=>reviewOnly.has(c.group)||(c.group==="loading"&&!["ld-spinner","ld-skeleton"].includes(c.id))||["feedback","pk-code","receipt-filter","field-signals"].includes(c.id);
  const guide=group=>["tactile","choice","precision","flow","loading"].includes(group)?"original-inputs.md":
    ["cards","featured","panels"].includes(group)?"original-cards.md":
    ["operations","resources","prism","weft","motion"].includes(group)?"original-domain.md":"README.md";
  // Each contract describes the data accepted by the original implementation,
  // independently of example titles, brands, route names or display language.
  // Columns: capability, layout, relationship, data fields, interaction.
  const contracts = {
    "ui-document": ["document","form","单据表头及按行键编辑的明细","fields header columns rows authorized onSubmit","校验整单并按实际回执更新"],
    "ui-master-detail": ["master-detail","list","同范围列表和选中对象的详情","rows columns detail","切换行、查看详情和返回"],
    "ui-work-queue": ["work-queue","queue","可逐项复核的状态或异常记录","rows actions authorized onSubmit","逐项核对，按权限处理并核验回执"],
    "ui-allocation": ["allocation","list","逐对象、同维度的需求和可用量","rows authorized onSubmit","按维度核对缺口，获准后提交分配"],
    "ui-trace": ["trace-records","timeline","所选对象的关联记录或有序事件","rows","追溯事件或选择来源记录"],
    "ui-field": ["field","form","原生表单中的单项值、约束与提交名","name label type value min max step required","输入、原生校验与随表单提交"],
    "ui-matrix": ["matrix","form","同单位动态维度及各维度数值","label dimensions editable min step minTotal","按维度展示，获准编辑时校验分项和合计"],
    "ui-actions": ["actions","action","同一对象的已授权动作与状态","actions readOnly busy","按动作和对象键请求处理，宿主核权并确认结果"],
    "ui-search": ["search","toolbar","授权范围中的文本匹配","label value placeholder","输入查询，保留当前文本"],
    "ui-select": ["select","toolbar","互斥选项及唯一值","label choices value","按值单选，排除禁用项"],
    "ui-segment": ["segment","toolbar","少量互斥的期间、口径或视图","items value action","切换当前项并保留选中标志"],
    "ui-filters": ["filters","toolbar","查询条件与已应用的限定范围","search select chips","逐项移除或重置条件"],
    "ui-table": ["table","list","同口径列与稳定行键","rows columns rowKey","按键查看当前行，空结果提供恢复入口"],
    "ui-status": ["status","inline","状态码与可读说明","stage label","只读，状态含义以文字为准"],
    "ui-detail": ["detail","detail","单条对象及关联字段","title item fields","关闭返回原对象，主动作受权限限制"],
    "ui-feedback": ["feedback","inline","操作结果与反馈时长","text duration","播报实际回执"],
    "ui-trend": ["trend","chart","各时点同口径的非负观测与可选对照","metrics days index bars compare","切换指标、图形和对照，选择日期查看明细"],
    "ui-donut": ["donut","chart","同一非负总量的互斥分组","items","按分组定位，分母为零时省去占比"],
    "ui-progress": ["progress","summary","同范围已完成量和可信总量","used total unit precision","核对分子、分母和完成度"],
    "ui-ranking": ["ranking","list","同一量程的各组或对象贡献","items channels colors sort compact metric","指定指标排序并按稳定键查看来源"],
    "list-pagination": ["pagination","list","已筛选的总数、页码和页容量","total page size","换页或切换容量，筛选回首页"],
    "receipt-filter": ["receipt-filter","toolbar","样例回款与筛选范围","receipts","演示筛选翻页"],
    "field-signals": ["signals","inline","样例状态与显示开关","exceptionsOnly","切换异常范围"],
    "widgets": ["crm-lists","list","商机、续费、回款、回访四组列表","deals renewals payments visits","按类型和对象键打开记录"],
    "feedback": ["feedback-demo","inline","样例查询和提交结果","receipts","演示空结果、失败与校验"],
    "chart-panels": ["receipt-panels","chart","互斥分组的同单位逐日读数","rows unit title asOf plans days labels colors","切换期间，选择日期或分组"],
    "chart-quality": ["receipt-comparison","chart","三组同单位逐日读数，仅 14 或 60 天","rows unit title asOf plans days","移动游标、锁定读数并下钻"],
    "icons": ["icons","inline","业务动作与图标造型","name weight","比较字重与造型"],
    "live-income": ["daily-amount","summary","同一对象的非负日金额，至多 31 天","values previous label","打开当前对象的明细"],
    "live-deal": ["deal","summary","一条商机与有限销售阶段","id client topic amount stage","选中商机，不直接修改阶段"],
    "live-event": ["event","detail","一次预约与客户、时间和负责人","events selectedId","打开预约、排期或编辑"],
    "live-timeline": ["contact-history","timeline","按时间排序的客户跟进记录","events selectedId","选择记录或请求新增"],
    "live-calendar": ["month-amount","calendar","当月逐日金额","month values","选日查看当天金额"],
    "motion-revenue": ["subscription","analysis","订阅类型、逐日金额和明细","asOf rows span","预览、选择当天并打开来源"],
    "motion-space": ["room-control","map","分区控制或原平面图","data rooms selected save","选区、预览并请求调节"],
    "motion-cash": ["budget","allocation","同单位限额、类别与已占额度","data month limit groups save","调整分配，复核后请求保存"],
    "tk-focus": ["mode-switch","form","两种互斥情景","value label onLabel offLabel","切换情景"],
    "tk-steps": ["partial-check","form","父项与子项的全选关系","value","全选、部分选择或清空"],
    "tk-wave": ["wave-position","timeline","音频位置与波形","value","拖动定位"],
    "tk-hold": ["hold","action","操作意图与确认状态","value labels requestOnly","长按或重复确认"],
    "tk-sync": ["ack-switch","form","布尔目标与服务器回执","value save","提交后等待，失败回退"],
    "tk-cap": ["bounded-check","form","有数量上限的多选","value","切换并限制总数"],
    "tk-tier": ["discrete-scale","form","有限离散档位","value","拖动吸附到档位"],
    "tk-tools": ["shortcuts","action","同一对象的多项操作","value","展开并选取操作"],
    "tk-linked": ["linked-switch","form","父开关与子设置","value children","切换总开关并保留子项"],
    "tk-deps": ["dependent-check","form","选项及前置条件","value","按依赖关系勾选"],
    "tk-split": ["split","comparison","同对象的前后画面","value","拖动分界线"],
    "tk-vote": ["repeat","action","已累积数和个人上限","base value max unit label title","连续累计或撤回"],
    "pk-quantity": ["quantity","form","有步长的数量和上下限","value min max step","点按或长按调整"],
    "pk-price": ["interval","form","有上下限的区间与分布","value min max step bins","双端调节并确认范围"],
    "pk-aspect": ["aspect","form","同单位双轴尺寸与比例","value locked content","调整尺寸时联动"],
    "pk-storage": ["units","form","同单位用量与上限或容量换算","value max unit content","切换单位并核对容量"],
    "pk-money": ["money-input","form","整数分，显式提供税率才拆分","value label symbol taxRate","失焦或回车校验金额"],
    "pk-code": ["otp-demo","form","六位样例验证码","code","演示输入和粘贴"],
    "pk-shortcut": ["shortcut","form","按键组合与冲突","value label reserved defaultKeys","录制组合键"],
    "pk-rating": ["rating","form","五档分级评分","value label levels","选择分值"],
    "ck-period": ["date-range","toolbar","可自定义起止日的查询区间","value min max presets","应用或取消日期草稿"],
    "ck-repeat": ["weekly","form","每周重复日期","asOf value content","选择一周内多天"],
    "ck-quiet": ["overnight","form","一天中可跨午夜的时段","value content","选择起止时刻"],
    "ck-tags": ["multi-select","toolbar","多选键集合与授权候选项","options value max","搜索、添加、移除选项"],
    "ck-team": ["tree-select","form","部门与下属成员","members value","按层级勾选"],
    "ck-area": ["cascade","form","逐级包含关系","areas value content","逐级选择，父级变化清空下级"],
    "ck-book": ["booking","calendar","可用时段与冲突","asOf busy value content","选择未占用时段"],
    "ck-price": ["plans","form","套餐档位和计费周期","value annual","切换周期与档位"],
    "fk-reorder": ["reorder","list","稳定记录键与顺序","items value","调整队列顺序"],
    "fk-guard": ["confirm","action","敏感开关与确认","value labels requestOnly","二次确认"],
    "fk-team": ["reviewers","form","成员候选集和复核人","members value","选择成员"],
    "fk-privacy": ["mask","inline","授权读数和显示状态","data value label unit","遮盖或显示读数"],
    "fk-version": ["history","action","有序版本和当前指针","value","撤销或重做"],
    "fk-rename": ["rename","inline","稳定对象键与名称","value items label","行内编辑并校验"],
    "fk-inbox": ["inbox","list","通知状态或业务队列分组","value groups inboxMode label","标记已读或按组查看队列"],
    "fk-archive": ["archive","action","对象与归档状态","value recordId label","归档后可撤销"],
    "ops-routes": ["routes","comparison","起讫站点及双向货量","station peers inbound","按方向选中线路"],
    "ops-map": ["route-map","map","同一坐标系下的站点和线路","station peers lng lat","选择节点，联动方向"],
    "ops-volume": ["hour-load","chart","按时段汇总的重量","slots startHour","选择货量时段"],
    "ops-capacity": ["vehicle-capacity","list","单票重量、车辆上限与可用性","slots fleet slot","对比容量并预选车辆"],
    "ops-deadlines": ["deadlines","queue","记录截止时间与业务时钟","tickets now","按时限筛选"],
    "ops-exceptions": ["exceptions","queue","异常单据与处理归属","tickets now selected","选择异常，请求接手或撤销"],
    "res-capacity": ["floor-capacity","summary","分区与可用资源数","zones beds","选层查看可用量"],
    "res-location": ["location","toolbar","楼栋、楼层与分区","zones zoneId","逐级选择范围"],
    "res-map": ["resource-map","map","房间内资源位置和状态","zones beds room no","按位置选中资源"],
    "res-cards": ["resource-list","gallery","分区下的资源及当前状态","zones beds compact","选择资源与显示密度"],
    "res-timeline": ["availability","timeline","资源占用及预计可用时刻","zones beds now from until","按时间展开资源"],
    "res-transfer": ["transfer","detail","现有归属和候选资源","zones sourceId selected content","复核后请求转移"],
    "prism-factory": ["run-path","process","执行批次与有序工具步骤","runs steps kind status","按工具定位步骤"],
    "prism-spectrum": ["run-cost","chart","同批次步骤实测计量","runs steps ms tokens","切换口径、选中步骤"],
    "prism-ring": ["run-progress","chart","步骤全集与回执状态","runs steps status","选择扇区查看回执"],
    "prism-steps": ["run-steps","list","批次内各步骤状态","runs steps status","定位当前步骤"],
    "prism-receipt": ["run-receipt","detail","工具参数和同次调用结果","runs steps input output","查看调用记录"],
    "prism-artifact": ["run-artifact","detail","批次交付物与版本","runs artifact","预览或请求下载"],
    "prism-review": ["run-review","detail","外发对象及确认内容","runs target reply","复核后确认或退回"],
    "prism-recover": ["run-recovery","detail","调用失败与未知回执","runs steps attempts","查证原请求，失败后按权限重试"],
    "weft-flow": ["task-flow","process","分组到任务阶段的流向","tasks group status","选择分组或状态"],
    "weft-board": ["board","board","对象与互斥阶段","data stages items selected readOnly picture","查看或请求办理对象"],
    "weft-ridge": ["workload","chart","工作日历中的计划工时","tasks start end hours","选择工作日"],
    "weft-gantt": ["gantt","timeline","任务区间与依赖","tasks start end deps","选择任务并定位时间区间"],
    "weft-swatches": ["task-progress","gallery","负责人和任务检查项","tasks owner checks","查看检查进度"],
    "weft-load": ["member-load","chart","同一日历的工时和人员容量","tasks owner hours capacity","按人员和日期回查任务"],
    "weft-deps": ["dependencies","process","任务前置和后续关系","tasks deps","选择依赖两端"],
    "weft-impact": ["reschedule","detail","新旧值复核或关联任务改期","tasks start end deps content","预览影响，复核后申请改期"],
    "card-solid": ["dispatch","summary","待分配任务与车辆","jobs fleet","请求分配首项"],
    "card-cutout": ["available-fleet","summary","当前空闲车辆和总量","fleet fleetSize","轮换查看候选车辆"],
    "card-glow": ["lighting","summary","设备开关与亮度","value enabled","调整目标开关与亮度"],
    "card-gradient": ["period-amount","summary","本周每日与本月每五天金额","revenue previous period","切换周期"],
    "card-texture": ["amount-summary","summary","同口径的金额和可选对照","amount note reference","遮盖或显示已授权金额"],
    "card-integrated": ["hourly","chart","连续 1 至 24 个小时的非负量","values startHour unit","预览、选择小时并定位对应明细"],
    "dc-money": ["group-amounts","summary","按稳定分组键汇总的金额","items id label value count previous note selectedId","选择分组进入同范围明细"],
    "dc-volume": ["service-volume","summary","逐日同单位业务量，或每小时会话数和平均等待分钟数","daily label unit icon hours","查看总量和峰值"],
    "dc-flag": ["overdue","summary","符合指定状态或异常规则的记录数及口径","count note actionLabel","跳到相应队列"],
    "dc-capacity": ["capacity","summary","同单位已用量和总容量","used capacity unit","核对占用量和分段刻度"],
    "dc-wait": ["wait-minutes","chart","每小时会话数和非负平均等待分钟数","hours startHour","选择时段，核对加权等待分钟数"],
    "dc-summary": ["claim","queue","会话队列和接手资格","cases","切换并请求接手"],
    "ld-resume": ["upload-demo","inline","上传分块和已完成量","chunks","演示中断续传"],
    "ld-batch": ["batch-demo","inline","批次内各项结果","items","演示失败项重试"],
    "ld-stages": ["stages-demo","inline","总量未知的多个阶段","steps","演示取消和进度"],
    "ld-stream": ["stream-demo","inline","依次返回的摘要内容","text","演示暂停与继续"],
    "ld-trend": ["refresh-demo","chart","旧值与新返回的观测","values","演示局部刷新"],
    "ld-more": ["more-demo","list","已加载和后续记录","rows","演示追加加载"],
    "ld-spinner": ["spinner","inline","局部请求等待状态","label type size","随请求开始和结束显示或撤去"],
    "ld-skeleton": ["skeleton","list","首次请求的内容行与占位尺寸","rows type size","加载完成时替换占位"],
    "actions": ["actions-demo","action","标签与动作状态","items","演示按钮反馈"],
    "batch": ["selection-demo","list","多选记录与批量范围","rows","演示批量确认"],
    "imports": ["import-demo","form","导入文件和校验状态","file","演示校验和确认"],
    "access": ["access-demo","form","登录和偏好状态","value","演示登录与设置"]
  };

  // Requirements are roles in the brief, separate from component prop names.
  // Alternative role sets allow the same interaction on unrelated records.
  const identities = ["record","order","candidate","project","run","resource","station","customer","account"];
  const dimensions = ["group","product","stage","owner","resource","customer","site"];
  const requires = {
    document:["record items"],
    "master-detail":[...identities,"product"],
    "work-queue":[...identities,"product"].flatMap(k=>[k+" alert",k+" stage"]),
    allocation:[...identities,"product"].map(k=>k+" variant quantity available"),
    "trace-records":[...identities,"product"].flatMap(k=>[k+" event time",k+" related"]),
    field:["value"], matrix:["variant quantity","variant value"], actions:["action"],
    trend:["time metric","time quantity"], ranking:dimensions.map(k=>k+" metric"), donut:dimensions.map(k=>k+" metric"),
    "amount-summary":["metric"], "daily-amount":["time metric"], "group-amounts":[...dimensions,"record","order"].map(k=>k+" metric"),
    "period-amount":["weekMetric monthMetric"], capacity:["used capacity","load capacity"],
    overdue:["record alert","record stage","order alert","order stage"],
    progress:["completed total","order stage","record stage","used capacity","load capacity"], hourly:["time record","time order","time metric","time load"],
    table:[...identities,"product"], detail:[...identities,"product"], pagination:[...identities,"product"], status:["stage","alert"],
    "receipt-comparison":["time metric group"], "room-control":["zone"], "route-map":["origin destination geo"],
    "wait-minutes":["time record elapsed"], "service-volume":["time record elapsed","time quantity"],
    "hour-load":["site record deadline load"], "vehicle-capacity":["resource available capacity load"],
    deadlines:["record claimed deadline now"], exceptions:["record alert claimed deadline now title path next"],
    routes:["origin destination"], dependencies:["project record dependency"], gantt:["project record start end"],
    reschedule:["project record start end dependency stage workCalendar"], board:["project record stage"],
    "member-load":["project record start end owner load capacity workCalendar"],
    "run-steps":["run step stage"], "run-receipt":["run step stage tool receipt"],
    "run-artifact":["run step stage artifact"], "run-path":["run step stage tool sequence"],
    "run-review":["run step stage tool receipt target artifact"], "run-recovery":["run step stage tool receipt"],
    "run-cost":["run step stage elapsed","run step stage tokens"], "run-progress":["run step stage sequence receipt"],
    transfer:["zone resource stage record sourceResource available"], "resource-map":["zone room resource position stage"],
    "floor-capacity":["building floor zone resource stage available"], location:["building floor zone resource stage"],
    availability:["zone resource stage now forecast"], "resource-list":["zone resource stage"],
    budget:["budget allocated committed group"], "contact-history":["customer record time thread owner"],
    deal:["customer record stage metric"]
  };
  const capabilities=catalog.map(c=>{
    const [capability,layout,relation,fields,interaction]=contracts[c.id];
    return {id:c.id,name:c.name,capability,layout,relation,fields:fields.split(" "),interaction,
      requires:(requires[capability]||[]).map(set=>set.split(" ")), usage:isReference(c)?"reference":"component"};
  });
  const byCapability=new Map(capabilities.map(row=>[row.capability,row]));
  const byComponent=new Map(capabilities.map(row=>[row.id,row]));
  let inventory;
  const components=()=>inventory ||= capabilities.filter(c=>c.usage==="component").map(c=>inspect(c.id));
  const profiles=()=>matching.profiles(components());
  const match=(request,context={})=>matching.match(components(),request,context);
  // Measure the decision *before* rendering. The actual-use denominator is
  // supplied separately by visual-review, never inferred from selected IDs.
  // Count requirements, not the number of rows on screen. For a shared
  // target or observed acceptance use quality-review, not these forecasts.
  function breakdown(input){
    const slots=input.flatMap(p=>p.automatic?p.automatic.map(s=>({...s,route:p.id})):p);
    const tasks=new Map(),single=[],partial=[],roles=new Map();
    for(const s of slots){
      const h=s.request;
      if(!h)throw Error("按业务任务统计需要完整首轮。");
      const task=h.capability==="relation"?h.shape+"/"+h.operation:h.capability;
      const layer=h.native||/^(status|actions|feedback|pagination|select|search|segment|loading|confirm|hold|.*-input)$/.test(task)?"control":
        /^(table|gallery|queue|master-detail|detail|picking|history-list|board|matrix|grouped|document)$/.test(task)?"business":"presentation";
      const r=tasks.get(task)||{task,layer,total:0,none:0,single:0,multiple:0,multipleFull:0,multiplePlans:0,projected:0};
      const ids=s.candidates.map(c=>c.id),plans=(s.plans||[]).filter(p=>p.fit==="full");
      const actual=new Set(plans.map(p=>p.component));
      r.total++;r[ids.length>1?"multiple":ids.length?"single":"none"]++;
      if(plans.length>1)r.multiplePlans++;
      if(actual.size>1)r.multipleFull++;
      if(s.candidates.some(c=>c.portable))r.projected++;
      tasks.set(task,r);
      const position={route:s.route,key:s.key,task,layer};
      if(ids.length===1){
        const reason=!plans.length?"partial-only":s.checked?.length===1?"only-recalled":"others-rejected";
        single.push({...position,id:ids[0],reason});
      }
      for(const p of s.plans||[])if(p.fit!=="full")partial.push({...position,plan:p.id,reason:p.reason});
      for(const [id,missing] of Object.entries(s.scan?.missingRoles||{})){
        if(!roles.has(id))roles.set(id,new Map());
        const counts=roles.get(id),k=missing.join("+");
        counts.set(k,(counts.get(k)||0)+1);
      }
    }
    const {untriggered}=funnel(slots);
    return {tasks:[...tasks.values()],single,partial,
      inactive:untriggered.map(id=>({id,missing:Object.fromEntries(roles.get(id)||[])}))};
  }
  function funnel(automatic) {
    const auto=profiles().filter(p=>p.auto);
    const checked=new Set(), offered=new Set(), first=new Set(), complete=new Set(), tasks=new Set();
    const slots={total:0,none:0,single:0,multiple:0,partialOnly:0,singleAtEntry:0};
    const plans={total:0,none:0,single:0,multiple:0,partialOnly:0};
    for (const row of automatic) {
      if (!row.request) throw Error("漏斗需要保存的业务请求，旧计划请单独报告。");
      const {capability,shape,operation}=row.request;
      const relation=capability==="relation"?shape+"/"+operation:null;
      tasks.add(relation||capability);
      const eligible=row.checked || auto.filter(p=>relation?p.relations.includes(relation):p.tasks.includes(capability)).map(p=>p.id);
      for (const id of eligible) checked.add(id);
      const options=row.candidates;
      if (row.id) first.add(row.id);
      slots.total++;
      slots[options.length>1?"multiple":options.length?"single":"none"]++;
      if (options.length===1 && eligible.length===1) slots.singleAtEntry++;
      if (options.length && options.every(c=>c.partial)) slots.partialOnly++;
      if(Array.isArray(row.plans)){
        plans.total++;
        const full=new Set(row.plans.filter(p=>p.fit==="full").map(p=>p.id));
        plans[full.size>1?"multiple":full.size?"single":"none"]++;
        if(row.plans.length && !full.size) plans.partialOnly++;
      }
      for (const c of options) {
        offered.add(c.id);
        if (!c.partial) complete.add(c.id);
      }
    }
    const ids=auto.map(p=>p.id);
    return {slots,...(plans.total?{plans}:{}),taskCount:tasks.size,eligible:ids.length,checked:checked.size,
      candidates:offered.size,nonPartial:complete.size,top:first.size,
      untriggered:ids.filter(id=>!checked.has(id)),rejectedOnly:ids.filter(id=>checked.has(id)&&!offered.has(id))};
  }
  const writeOnly=new Set(["ui-field","weft-impact","prism-review","prism-recover","res-transfer","card-solid","ops-exceptions","dc-summary"]);
  function requireItem(id) {
    if (!byId.has(id)) throw Error("未注册的原件 "+id+"，请用 list 查找组件参考中的 ID。");
    return byId.get(id);
  }
  function inspect(id) {
    const c=requireItem(id), contract=byComponent.get(id);
    const document=c.workflow?"workflows.md":c.group==="business"
      ? (["trend","donut","progress","ranking"].includes(contract.capability)?"plot-props.md":
          ["ui-table","ui-field","ui-matrix","ui-actions","ui-select","ui-detail"].includes(id)?"portable-business.md":"control-props.md")
      : guide(c.group);
    const modes=matching?.shapes?.(id)||[];
    return {...c,...contract,...(portability?.[id]?{portability:portability[id],transferGuide:"components/transfer185.md"}:{}),...(modes.length?{presentations:modes,contentGuide:"components/portable-visuals.md"}:{}),guide:"components/"+document,adapt:adapt[id]||contract.relation+"。"+contract.interaction+"。"};
  }
  // The canonical capability still identifies one export. Substitutes below
  // are alternative presentations for a task, not interchangeable prop bags.
  // Only inspect visible roles bound to THIS slot, never all fields on the page.
  const amountField=value=>/金额|实付|收入|收款|回款|销售额|营收|支出|费用|余额|货款|amount|revenue|income|cost|price|gmv/i.test(value);
  const nonAmount=value=>/[率比%％]|数量|件数|笔数|单数|rate|ratio|count/i.test(value);
  const satisfies=(c,bindings)=>!c.requires.length ||
    c.requires.some(set=>set.every(k=>Object.hasOwn(bindings,k)));
  function recommend(capability, bindings={}, options={}) {
    const {layout,permission}=options;
    const source=byCapability.get(capability);
    if (matching && (["deadlines","exceptions"].includes(capability) || byId.get(source?.id)?.workflow))
      return match({capability,bindings},options).candidates.filter(c=>c.id===source.id);
    if (!source || source.usage!=="component" || !satisfies(source,bindings) ||
        permission==="read"&&writeOnly.has(source.id)) return [];
    const values=Object.values(bindings);
    if (values.some(x=>!x) || new Set(values).size!==values.length) return [];
    const metric=bindings.metric||"";
    const money=!!metric && !nonAmount(metric) && (bindings.currency || amountField(metric));
    const rate=/[率比%％]|rate|ratio|均价|均值|平均|中位|单价|average|price/i.test(metric);
    const daily=/逐日|每日|按日|日期|日$|\b(?:day|date|daily)\b/i.test(bindings.time||"");
    const result=[];
    function offer(id,fit) {
      const c=byComponent.get(id);
      if (!c || c.usage!=="component" || layout && c.layout!==layout || !satisfies(c,bindings) ||
          permission==="read"&&writeOnly.has(c.id) || result.some(x=>x.id===id)) return;
      result.push({id,name:c.name,capability:c.capability,layout:c.layout,fit});
    }
    if (["group-amounts","amount-summary","daily-amount"].includes(capability) && nonAmount(metric) ||
        capability==="donut" && rate) return [];
    offer(source.id,adapt[source.id] || source.relation+"。"+source.interaction+"。");
    switch (capability) {
      case "select": offer("ui-segment","少量固定短选项可平铺，长列表或动态选项用下拉。"); break;
      case "segment": offer("ui-select","窄栏或标签较长时单选，保留当前值和禁用项。"); break;
      case "amount-summary":
        offer("fk-privacy","行内要遮盖金额时使用，宿主先按权限脱敏。");
        if (daily) offer("live-income","同一对象有连续完整的 1–31 天日金额，需从汇总进入明细。");
        break;
      case "daily-amount":
        offer("ui-trend","需要按日定位、对比上期或切换图形。逐日值须与日期键对齐。");
        break;
      case "trend":
        if (daily && money) offer("live-income","只读 1–31 天非负日金额概况，整卡进入明细。逐日定位用趋势图。");
        break;
      case "donut":
      case "ranking":
      case "group-amounts":
        offer("ui-ranking","逐项核对次序并查看来源。非加总指标关闭占比，单指标关闭切换。");
        if (!rate && (money || capability==="group-amounts" || /数量|笔数|件数|单数|count|quantity/i.test(metric)))
          offer("ui-donut","组间互斥且非负可加总时看整体贡献，零总量收起占比。");
        if (money && !rate) offer("dc-money","少量同币种分类需要分别展示金额、笔数并筛选明细。");
        offer("ui-table","跨列并排核对，按稳定行键查看来源，宿主先按目标指标排序。");
        break;
      case "capacity":
        offer("ui-progress","狭窄区域核对已用量和上限，映射为 used 与 total，超额保留真实值。");
        break;
      case "service-volume":
        offer("ui-trend","按日选择并查看数量明细，数量按日期键映射为逐日观测。");
        offer("dc-wait","只有逐小时会话数与平均等待分钟数同时可得时排查响应延迟。");
        break;
      case "wait-minutes":
        offer("dc-volume","同一批会话按小时汇总，先看总量与峰值，保留等待分钟数。");
        break;
      case "run-path":
      case "run-progress":
        offer("prism-steps","按执行顺序逐项核对步骤状态，并用同一批次和步骤键定位。");
        break;
      case "dependencies":
        offer("weft-gantt","有任务起止日与依赖键时，在同一时间轴查看前置任务。");
        break;
      case "gantt":
        offer("weft-deps","需沿关系追溯阻塞来源时查看前置与后续任务。");
        break;
      case "resource-map":
      case "availability":
        offer("res-cards","仅按资源状态选择对象时用卡片，保留分区和资源键。");
        break;
      case "resource-list":
        offer("res-map","需要按真实房间与坐标定位时用分布图。");
        offer("res-timeline","按时段比较占用，需要业务时钟和预计周转时刻。");
        break;
      case "board":
        offer("ui-table","按稳定任务键与阶段逐行核对，推进操作需单独验证。");
        break;
    }
    return result;
  }

  // A plan can rename a slot or replace an original. Neither a matching ID in
  // some other slot nor an auto-generated contract description explains a change.
  function reviewSelection(automatic,regions,decisions={}) {
    const issues=[], rows=[];
    const text=x=>typeof x==="string" && !!x.trim();
    const record=x=>x && typeof x==="object" && !Array.isArray(x);
    const fail=message=>({ok:false,issues:[message],rows:[],unselected:[]});
    if (!Array.isArray(automatic) || !automatic.length || !Array.isArray(regions) || !record(decisions))
      return fail("请保留首轮 automatic 区域、最终 regions 和按首轮键记录的 decisions。");
    function index(list,label) {
      const map=new Map();
      for (const r of list) {
        if (!text(r?.key) || map.has(r.key) || r.id!=null && byComponent.get(r.id)?.usage!=="component") {
          issues.push(label+"存在无效的原件或重复区域 "+(r?.key||""));
          continue;
        }
        map.set(r.key,r);
      }
      return map;
    }
    const first=index(automatic,"首轮"), final=index(regions,"最终"), mapped=new Map(), occupied=new Map();
    for (const r of final.values()) {
      if (r.from===undefined) continue;
      if (!first.has(r.from) || mapped.has(r.from)) issues.push(r.key+" 的 from 无效或重复。");
      else mapped.set(r.from,r.key);
    }
    for (const key of Object.keys(decisions)) if (!first.has(key)) issues.push("decisions 含未知首轮区域 "+key);
    const business=automatic.some(r=>r?.request);
    const added=[];
    for (const [key,start] of first) {
      // An ID list loses the data relationship, and a preselected alternative
      // cannot stand in for a fresh recommendation from the original bindings.
      const candidates=Array.isArray(start.candidates)?start.candidates:null;
      const ready=text(start.capability) && record(start.bindings) && !!candidates;
      const replay=ready && start.request && matching ?
        matching.match(components(),start.request,start.context,!start.plans) : null;
      const expected=replay ? replay.candidates :
        ready && start.id ? recommend(start.capability,start.bindings) : [];
      if (replay && start.plans && ["scan","recommendedPlan","plans","responsive","variants","checked","unavailable","singleReason","rejected","candidates"].some(k=>
          JSON.stringify(replay[k])!==JSON.stringify(start[k])))
        issues.push(key+" · 首轮方案、尺寸分支或排除依据与业务证据不符。");
      if (business && (!start.request || start.request.key!==key || start.request.capability!==start.capability ||
          JSON.stringify(start.request.bindings)!==JSON.stringify(start.bindings) ||
          start.index!==rows.length || start.count!==automatic.length))
        issues.push(key+" · 首轮缺少位置、顺序或字段发生变化。");
      if (!ready || (start.id ?
          start.status!=="planned" || start.id!==expected[0]?.id || candidates.length!==expected.length ||
            expected.some((c,i)=>candidates[i]?.id!==c.id || start.request && candidates[i].score!==c.score) :
          !["adapt","missing"].includes(start.status) || candidates.length || expected.length || !text(start.reason)))
        issues.push(key+" · 请直接保留首轮 design.library.automatic 的能力、字段和候选顺序。");
      const rule=Object.hasOwn(decisions,key)?decisions[key]:undefined;
      if (rule!==undefined && !text(rule) && !(record(rule) && text(rule.key)))
        issues.push(key+" 的决策需填写原因或指定最终区域键。");
      const target=record(rule)?rule.key:mapped.get(key);
      if (target && (!final.has(target) || mapped.has(key) && mapped.get(key)!==target ||
          final.get(target)?.from && final.get(target).from!==key))
        issues.push(key+" 的最终区域不存在或与 from 冲突。");
      const end=final.get(target||key);
      const slot=end && (!end.from || end.from===key) ? end : undefined;
      const explanation=record(rule)?rule.reason:rule;
      const note=slot?.decision ?? (slot?.status==="project"?slot.reason:"");
      const reason=text(explanation)?explanation.trim():text(note)?note.trim():"";
      const status=!start.id?"unsupported":!slot?"omitted":slot.status==="project"?"project":
        slot.id===start.id?"retained":"changed";
      if (slot && occupied.has(slot.key) && !reason) issues.push(key+" 与 "+occupied.get(slot.key)+" 合并，需说明原因。");
      if (slot) occupied.set(slot.key,key);
      if (business && slot?.id && !expected.some(c=>c.id===slot.id))
        issues.push(key+" · "+slot.id+" 无法满足原位置的字段、权限或任务。请补充业务证据并重新匹配。");
      if (!["retained","unsupported"].includes(status) && (reason.length<6 || reason===start.reason))
        issues.push(key+" · "+start.id+" 未沿用，请按字段、权限、布局或操作差异说明原因。");
      rows.push({key,id:start.id||null,finalKey:slot?.key||null,finalId:slot?.id||null,status,reason});
    }
    for (const [key,r] of final) {
      if (occupied.has(key)) continue;
      const reason=r.decision||r.reason||"";
      added.push({key,id:r.id||null,reason,status:r.status==="project"?"project":"added"});
      if (business && r.status!=="project" && (!r.id || !text(reason) || reason.trim().length<6 ||
          !text(r.need?.capability) || !record(r.need.bindings) ||
          !match(r.need,automatic[0]?.context).candidates.some(c=>c.id===r.id)))
        issues.push(key+" · 首轮未发现。请补充真实任务、字段重新编排，或登记新增位置的 need、decision。");
    }
    return {ok:!issues.length,issues,rows,added,unselected:[...new Set(rows.filter(r=>r.id&&r.status!=="retained").map(r=>r.id))]};
  }

  function validateRegions(regions) {
    const seen=new Set();
    const slots=[];
    const text=x=>typeof x==="string"&&x.trim().length>0;
    if (!Array.isArray(regions)||!regions.length) throw Error("regions 需要非空区域数组");
    function visit(r,parent) {
      if (!r || !text(r.key) || seen.has(r.key) || !text(r.capability) ||
          !Array.isArray(r.fields) || !r.fields.every(text) ||
          ["layout","reason","choice","from"].some(k=>r[k]!==undefined&&!text(r[k])))
        throw Error("regions 需要唯一 key、capability 和 fields 数组，layout、reason、choice、from 可选");
      seen.add(r.key);
      slots.push(parent ? {...r,parent} : r);
      if (r.children!==undefined) {
        if (!Array.isArray(r.children) || !r.children.length) throw Error(r.key+" 请逐件列出 children");
        for (const child of r.children) visit(child,r.key);
      }
    }
    for (const r of regions) visit(r);
    return slots;
  }

  // Use resolved layout + evidence. A compact sample linking to a ledger is not
  // the ledger itself. A preset period is not a free-form calendar.
  function infer(plan, fields) {
    const {brief,design,pageLayout:{mode}}=plan;
    const regions=[];
    const valid=(...keys)=>keys.every(k=>fields[k])&&new Set(keys.map(k=>fields[k])).size===keys.length;
    const present=(...keys)=>[...new Set(keys.filter(k=>fields[k]))];
    const add=(key,capability,fields,reason)=>regions.push({key,capability,fields,reason});
    const refs=design.reuse.items;
    const single=brief.component;
    const named=single&&catalog.find(c=>c.name===single.name||c.id===single.name);
    if (named) {
      const ref=refs.find(ref=>named.references.includes(ref.example));
      const contract=byComponent.get(named.id);
      const keys=ref ? Object.keys(ref.bindings) : contract.requires.find(keys=>valid(...keys))||[];
      add("component",contract.capability,keys,ref?.apply||contract.interaction);
      return regions;
    }
    // Preserve rule-checked workflow suggestions. Generic examples remain in
    // design.reuse for reference, not a license to copy their simulated data.
    for (const ref of refs) {
      const c=catalog.find(row=>row.references.includes(ref.example));
      if (!c || isReference(c) || ["widgets","chart-quality","dc-wait","list-pagination"].includes(c.id)) continue;
      if (c.id==="ck-period" && !single && mode!=="dates") continue;
      if (c.id==="motion-space" && !fields.zone) continue;
      const capability=byComponent.get(c.id).capability;
      if (!regions.some(r=>r.key===capability)) add(capability,capability,Object.keys(ref.bindings),ref.apply);
    }
    if (single) {
      const chart=refs.find(r=>r.example==="charts&item=chart-quality");
      if (chart) add("trend","trend",Object.keys(chart.bindings),chart.apply);
      const pager=refs.find(r=>r.example==="fields&item=list-pagination");
      if (pager) add("pagination","pagination",Object.keys(pager.bindings),pager.apply);
      return regions;
    }
    if (mode==="board" && valid("record","customer","stage","metric"))
      add("deal","deal",["customer","stage","record","metric"],"仅按已确认的商机和销售阶段展示。");
    if (valid("customer","record","time","thread","owner"))
      add("history","contact-history",["customer","record","time","thread","owner"],"按当前客户的跟进记录展示时间线，保留记录归属和顺序。");

    const entry=plan.admin.entry;
    const order=fields.order && !fields.record;
    const ledger=mode==="table", queue=mode==="queue";
    const report=mode==="comparison" && design.chart.kind==="line";
    const ranked=mode==="ranking";
    const sample=order && (entry==="overview" || entry==="fulfillment");
    const products=ranked && order && entry==="products";
    const fulfillment=sample && entry==="fulfillment";
    const scene=design.scene;
    const identity=identities.find(k=>fields[k]) || (scene?.parts && fields.product ? "product" : null);
    const record=identity && valid(identity,...present("time","metric","stage")) ? identity : null;
    const amount=fields.metric && !nonAmount(fields.metric) && (fields.currency || amountField(fields.metric));
    const group=dimensions.find(k=>valid(k,"metric",...present("time",record)));
    const columns=present(record,"time","group","stage","metric","product","customer","owner");
    const multi=scene && ["grouped","picking","history","board","gallery","queue"].includes(scene.layout);
    const located=record&&(multi || ["table","queue","gallery","jobs","profiles"].includes(mode));
    const source=record && !multi && (sample || ledger || !products&&(report || ranked));
    if ((order && valid("order","time")) || (report && valid("time","metric")))
      add("period","segment",["time"],"预设期间统一控制本页，变更后同步汇总与来源。");
    if (order && valid("group","order"))
      add("channel","select",["group"],"按分组键限定同一批记录，保留全部入口。");
    if (report && valid("metric","time")) {
      if (amount) add("summary","amount-summary",present("metric","time","currency"),"同币种按当前期间汇总，保留金额遮盖。");
      add("trend","trend",present("time","metric",record),"按时间比较同口径观测，确认后才定位来源。");
      add("chart-mode","segment",["time","metric"],"在同一量程内切换折线和柱状呈现。");
      if (amount && valid("group","metric","time"))
        add("breakdown","donut",["group","metric"],"仅对互斥、非负且可加总的贡献展示构成。");
      if (valid("product","metric",...present(record)))
        add("ranking","ranking",present("product","metric",record,"preview","quantity"),"按商品归属核对同口径指标，排序字段与主图读数一致。");
      else if (!order && group)
        add("ranking","ranking",[group,"metric"],"按同一尺度比较分组，比例指标按组重算。");
    }
    if (ranked && group) {
      const dimension=products?"product":group;
      add("ranking","ranking",present(dimension,"metric",record,"preview"),"按一组独立维度和同口径指标排列。");
      add("sort","segment",[dimension,"metric"],"变更排序口径，保持对象键和筛选。");
      if (amount && products && valid("product","metric","time"))
        add("leader","daily-amount",["product","metric","time"],"只对当前领先对象展示至多 31 天逐日金额。");
    }
    if (fulfillment && valid("order","time","stage")) {
      add("hourly","hourly",["order","time"],"按业务时区逐小时去重计单，选时段定位原单。");
      add("matrix","record-matrix",["order","time","stage"],"按时段和阶段逐格定位单据。等待分钟数点阵不支持逐单操作。");
    }
    if (valid("completed","total")) add("progress","progress",["completed","total"],"同一范围内以完成量对照已知总量。");
    else if (sample && report && valid("order","stage"))
      add("progress","progress",["order","stage"],"按明确的完成状态和去重订单总数计算，分母未知时收起比例。");
    if (ledger && record && amount && valid("group","metric",record))
      add("amounts","group-amounts",["group","metric",record],"按分组键汇总同币种金额，选组后保留其他筛选。");
    if (located) {
      add("search","search",present(record,"customer","product"),"只检索可见字段，变更后返回首批结果。");
      if (fields.stage) add("stage","select",["stage"],"按阶段筛选，保留全部状态。");
      else if (fields.group && !order) add("group","select",["group"],"按分组键筛选。");
      if (!multi && ledger && (fields.time || fields.group || fields.stage || fields.product))
        add("filters","filters",present("time","group","stage","product"),"显示已应用的条件，允许逐项移除和重置。");
    }
    if (source) add("table","table",columns,"按稳定行键打开同一对象，隐藏无授权列。");
    if ((source || located || mode==="monitor") && fields.stage)
      add("status","status",["stage"],"状态保留文字，未知值单列。");
    if (record && (source||queue||multi) && !sample && (brief.volume==="large"||refs.some(r=>r.example==="fields&item=list-pagination")))
      add("pagination","pagination",[record],"仅在已知筛选后总量的长列表分页，游标请求沿用宿主。");
    if (source || located) add("detail","detail",columns,"锁定当前对象，关闭后恢复筛选、选中行和焦点。");
    if (source || located || products) add("feedback","feedback",present(record),"按查询、导出或操作的真实结果提示。");
    return regions;
  }
  // A projection is a field boundary, not a hint to read every column. This
  // pass uses discovery before the legacy renderer or the catalogue can
  // promote a table to the principal task. It never changes the first pass.
  function pageStudy(brief,facts,{permission=brief.access,fixed=false}={}) {
    if(!independent||brief.component||brief.evidence?.surface==="form"||
       !(brief.evidence||brief.selectionMode==="business"))return;
    const e=brief.evidence||{};
    facts ||= discover(brief,null,{permission});
    const permitted=s=>!s||!(s.visible===false||s.authorized===false||s.readable===false||s.disabled||
      s.requiresMask||s.masked||s.sensitive||s.private||s.hidden||s.permission==="none"||s.access==="none");
    const available=r=>permitted(r)&&permitted(discovery.slotFor(e,r.key));
    const gaps=independent.gaps(facts,e,permission);
    const projections=[...facts.requests,...gaps].filter(r=>available(r)&&
      (["relation","presentation","unmapped"].includes(r.capability)));
    // Explicit task requirements and inferred uncovered relations take
    // precedence over the list. Do not widen a refused explicit projection.
    let request=projections.find(r=>r.source==="inferred"||r.source==="need")||
      projections.find(r=>r.capability!=="unmapped")||projections[0];
    if(!request&&(e.presentations?.length||e.needs?.length||Object.keys(e.relations||{}).length||gaps.length))return;
    const context={device:brief.device,frequency:brief.frequency,
      density:brief.volume==="large"||brief.frequency==="high"||brief.device==="mobile"?"compact":"normal"};
    if(!request){
      const controls=new Set(["action","request","loading","query","message"]);
      const schema=e.schema??e.columns??{};
      const columns=new Map(Array.isArray(schema)?schema.map(d=>[d?.key??d?.name,d]):Object.entries(schema));
      const bindings=Object.fromEntries(Object.entries(brief.fields).filter(([k,label])=>
        !controls.has(k)&&permitted(columns.get(facts.metadata[k]?.key??k))&&
        !(brief.scope==="self"&&label===brief.fields.owner)));
      const target=facts.requests.find(r=>r.task===brief.scene?.action&&r.task&&available(r))||
        facts.requests.find(r=>r.key==="table"&&available(r));
      if(!target&&!permitted(e.slots?.table))return;
      const definitions=Array.isArray(e.actions)?e.actions:Object.entries(e.actions||{}).map(([key,a])=>({...a,key}));
      const granted=facts.requests.find(r=>r.capability==="actions"&&available(r))?.actions||[];
      const rowActions=granted.filter(a=>{
        const d=definitions.find(v=>v?.key===a.key);
        const ownership=target?target.rowActions?.some(v=>v.key===a.key):
          !d?.slots&&(!e.slots?.table?.actions||Array.isArray(e.slots.table.actions)&&e.slots.table.actions.includes(a.key));
        return ownership&&permitted(d)&&["row","record"].includes(d?.target)&&
          (a.readOnly||permission!=="read"&&d.authorized===true&&a.receipt);
      });
      request={key:target?.key||"table",source:"page",bindings,rowActions,write:rowActions.some(a=>!a.readOnly)};
    }
    const slot=discovery.slotFor(e,request.key);
    const source={...request,scope:request.scope||brief.scene?.scope||"filtered"};
    if(Number.isFinite(slot?.width)&&slot.width>0)source.width=slot.width;
    const plan=independent.plan({key:source.key,request:source,bindings:source.bindings,context},
      {goal:brief.goal,metadata:facts.metadata,permission,rows:e.rows,decision:slot?.decision,fixed,
        single:brief.compareLayouts===false});
    if(plan.layoutStudy){
      const blocked=source.source==="page"&&!permitted(e.slots?.["need-"+plan.layoutStudy.model.relation.kind]);
      if(!blocked)return {...plan.layoutStudy,origin:source.key,ownership:brief.scope};
    }
  }
  function select(plan) {
    const {brief,design,permission}=plan;
    const fields=Object.fromEntries(Object.entries(brief.fields).filter(([,v])=>v && !(brief.scope==="self" && v===brief.fields.owner)));
    if (brief.component && brief.regions) throw Error("请单独指定 component 或 regions");
    let requests=infer(plan,fields);
    if (design.scene) {
      const cards=design.scene.cards;
      const implicit=new Set(["amount-summary","daily-amount","group-amounts","progress","hourly"]);
      // Explicitly described statistics replace the implicit guesses. Several
      // business slots may bind the same original with different scopes.
      requests=requests.filter(r=>!(["off","replace"].includes(design.scene.metricsMode) && implicit.has(r.capability)) &&
        !cards.some(c=>c.capability===r.capability));
      for (const card of cards) {
        if (requests.some(r=>r.key===card.key)) throw Error("scene.metrics 的 key 与已有区域冲突 "+card.key);
      }
      requests.unshift(...cards);
    }
    const business=matching && discovery && !brief.component && brief.selectionMode!=="legacy" &&
      (brief.evidence || design.scene || brief.selectionMode==="business");
    const warnings=[], exclusions={};
    const context={permission,density:brief.device==="mobile"||brief.volume==="large"||brief.frequency==="high"?"compact":"normal",
      device:brief.device,preferredLayout:design.scene?.layout||plan.pageLayout.mode};
    let metadata={};
    if (business) {
      const facts=discover(brief,design.scene,{permission});
      metadata=facts.metadata||{};
      warnings.push(...facts.warnings);
      const mode=design.scene?.metricsMode||"auto";
      const byKey=new Map(requests.map(r=>[r.key,r]));
      for(const key of facts.suppress||[]) if (!byKey.get(key)?.kind) byKey.delete(key);
      for(const r of [...facts.requests,...(independent?.gaps(facts,brief.evidence,permission)||[])]) {
        if (r.statistic && (mode==="off" || mode==="replace")) {
          if(mode==="off") warnings.push(r.key+" · 发现统计依据，但已关闭统计推荐。");
          continue;
        }
        // A declared measure is authoritative for this scope and dimension.
        if (byKey.get(r.key)?.kind || r.statistic && design.scene?.cards.some(c=>
          c.capability===r.capability && c.scope===(r.scope||design.scene.scope) &&
          c.fields.every(f=>Object.hasOwn(r.bindings,f)))) continue;
        byKey.set(r.key,r);
      }
      requests=[...byKey.values()];
      // A master and its inspector must agree on an actual object key and
      // on the scope. The partner is optional, never a new demand position.
      const table=requests.find(r=>r.key==="table" && r.capability==="table") ||
        requests.find(r=>r.key==="gallery" && r.capability==="gallery");
      const detail=requests.find(r=>r.key==="detail" && r.capability==="detail");
      const mayLink=r=>r && [r,brief.evidence?.slots?.[r.key]].every(s=>
        s?.visible!==false && s?.authorized!==false && s?.permission!=="none");
      if(mayLink(table) && mayLink(detail)) {
        const scope=r=>r.scope||design.scene?.scope||"filtered";
        const bound=r=>r.bindings||Object.fromEntries(r.fields.map(k=>[k,fields[k]]));
        const a=bound(table), b=bound(detail);
        const owner=x=>["record","order","product","customer","resource","candidate","account","project","run","station"].find(k=>x[k]);
        const key=owner(a);
        if(key && key===owner(b) && a[key]===b[key] && scope(table)===scope(detail) &&
            Object.values(a).filter(Boolean).length>=2 && Object.values(b).filter(Boolean).length>=2) {
          const common={role:key,sharedKey:a[key],scope:scope(table),
            hasNavigation:table.hasNavigation===true || !!table.rowActions?.some(a=>a.readOnly),
            hasWrites:!!table.rowActions?.some(a=>!a.readOnly)};
          table.partner={...common,key:detail.key};
          detail.partner={...common,key:table.key};
        }
      }
    }
    if (!requests.length) requests.push({key:brief.component?"component":"content",capability:"unmapped",fields:[],
      reason:"没有足够依据自动匹配。请按实际区域列出所需能力与可见字段，或记录项目实现。"});
    function resolve(r,manual) {
      const {key,capability}=r;
      const bindings=Object.fromEntries(r.fields.filter(k=>Object.hasOwn(fields,k)).map(k=>[k,fields[k]]));
      const c=byCapability.get(capability);
      const base={key,capability,id:null,bindings,candidates:[],...(r.parent ? {parent:r.parent} : {}),...(r.scope ? {scope:r.scope} : {}),
        ...(r.from ? {from:r.from} : {}),...(manual && r.reason ? {decision:r.reason} : {})};
      if (capability==="unmapped") return {...base,status:"adapt",reason:r.reason||"请按实际区域确认字段和交互。"};
      if (!c || c.usage==="reference") return {...base,status:"missing",
        reason:c ? c.name+"仅有交互参考，须接入项目实现。" : r.reason||"组件库缺少此数据关系，先检查项目已有实现。"};
      const needs=c.requires;
      const values=Object.values(bindings);
      const blocked=permission==="read"&&writeOnly.has(c.id);
      if (blocked || values.length!==r.fields.length || new Set(values).size!==values.length || !satisfies(c,bindings)) {
        return {...base,status:"adapt",candidate:c.id,reason:blocked?"当前权限不能执行该操作。":
          "缺少独立、可见的字段。"+(needs.length ? "所需组合为 "+needs.map(set=>set.join(" + ")).join(" 或 ")+"。" : "请核对区域的映射。")};
      }
      const candidates=recommend(capability,bindings,{layout:r.layout,permission});
      const picked=r.choice ? candidates.find(x=>x.id===r.choice) : candidates[0];
      if (!picked) return {...base,candidates,status:"adapt",candidate:r.choice||c.id,
        reason:r.choice?"指定原件不在当前任务可用的候选中。":r.layout && r.layout!==c.layout?
          "原件适合 "+c.layout+"，需验证 "+r.layout+" 中的承载方式。":"统计口径与原件不相符。"};
      return {...base,id:picked.id,name:picked.name,layout:picked.layout,status:"planned",candidates,
        reason:r.reason || picked.fit};
    }
    function businessSlot(r,index) {
      const {key,capability}=r;
      const bindings=r.bindings||Object.fromEntries(r.fields.filter(k=>Object.hasOwn(fields,k)).map(k=>[k,fields[k]]));
      const {candidates:unused,id:source,name,fields:roles,...rest}=r;
      const role=r.measure|| (bindings.metric?"metric":bindings.quantity?"quantity":null);
      const hints={};
      if (role==="quantity" && r.quantityMeta) {
        hints.metricType="quantity";
        if(r.quantityMeta.unit)hints.unit=r.quantityMeta.unit;
      } else if (role && metadata[role]) {
        for(const k of ["metricType","unit","currency","additive","nonNegative","sameUnit","complete","precision"])
          if (metadata[role][k]!=null) hints[k]=metadata[role][k];
        if (metadata.currency?.mixed && role==="metric") hints.mixedCurrency=true;
      }
      if(bindings.time && metadata.time?.grain) hints.grain=metadata.time.grain;
      if(bindings.group && metadata.group?.exclusive!=null) hints.exclusive=metadata.group.exclusive;
      // Keep only public role metadata. The source path, rows and option
      // values are neither necessary nor safe in a portable first pass.
      const descriptors={};
      for (const role of Object.keys(bindings)) {
        const meta=role==="quantity" && r.quantityMeta?{...r.quantityMeta,label:bindings.quantity}:
          metadata[role==="metric" && r.measure?r.measure:role];
        if(!meta || bindings[role]!==meta.label) continue;
        const feats=Object.fromEntries(["type","unit","currency","grain","precision","nonNegative"]
          .filter(k=>meta[k]!==undefined && meta[k]!=="").map(k=>[k,meta[k]]));
        if (Object.keys(feats).length) descriptors[role]=feats;
      }
      if(Object.keys(descriptors).length) hints.fieldMeta=descriptors;
      const slot=discovery.slotFor(brief.evidence,key);
      if(slot){
        if(slot?.container && typeof slot.container==="string") hints.container=slot.container;
        if(Array.isArray(slot?.events)) hints.events=slot.events.filter(s=>typeof s==="string" && s.trim());
        if(Number.isFinite(slot?.width) && slot.width>0) hints.width=slot.width;
        for (const prop of ["persistent","transient","receipt","authorized","visible","external"])
          if(typeof slot?.[prop]==="boolean") hints[prop]=slot[prop];
      }
      const request={...hints,...rest,bindings};
      if(slot?.receipt===false) request.receipt=false;
      const {candidates,rejected,...choices}=match(request,context);
      if(rejected?.length) exclusions[key]=rejected;
      const best=candidates[0];
      const base={key,capability,bindings,request,context,index,count:requests.length,candidates,rejected,...choices,
        treatments:visualTreatments(request,context),
        ...(r.scope?{scope:r.scope}:{}),...(r.parent?{parent:r.parent}:{})};
      return best?{...base,id:best.id,name:best.name,layout:best.layout,status:"planned",reason:r.reason||best.fit}:
        {...base,id:null,status:"adapt",reason:rejected?.[0]?.reason||r.reason||"没有可验证的原件，保留业务布局。"};
    }
    const automatic=requests.map((r,i)=>business?businessSlot(r,i):resolve(r,false));
    const copy=r=>JSON.parse(JSON.stringify(r));
    const regions=brief.regions===undefined ? (business?automatic.map(copy):requests.map(r=>resolve(r,false))) :
      validateRegions(brief.regions).map(r=>{
        const current=business && automatic.find(x=>x.key===(r.from||r.key));
        if(!current||current.capability!==r.capability || r.fields.length!==Object.keys(current.bindings).length ||
           !r.fields.every(k=>Object.hasOwn(current.bindings,k))) return resolve(r,true);
        const base={...copy(current),key:r.key,from:r.from,decision:r.reason,parent:r.parent||current.parent};
        const pick=base.candidates.find(c=>(!r.choice||c.id===r.choice)&&(!r.layout||c.layout===r.layout));
        return pick ? {...base,id:pick.id,name:pick.name,layout:pick.layout,reason:r.reason||pick.fit} :
          {...base,id:null,status:"adapt",reason:"所选原件不符合任务或布局。"};
      });
    // Preserve authorized work even where the catalog can only supply children.
    // Never put raw values or executable handlers into a first-pass brief.
    const contentPlan=automatic.filter(s=>s.request?.visible!==false &&
      !s.candidates?.some(c=>!c.partial) && !s.plans?.some(p=>p.fit==="full")).map(s=>{
      const designPlan=independent?.plan(s,{goal:brief.goal,metadata,system:design.system,permission,
        decision:discovery?.slotFor(brief.evidence,s.key)?.decision,rows:brief.evidence?.rows,
        fixed:!!(design.revision&&!design.revision.deep),single:brief.compareLayouts===false,study:!!business});
      if(designPlan&&s.request?.source==="inferred"){
        const table=automatic.find(t=>t.key==="table"&&t.id&&t.request?.visible!==false&&
          t.request?.authorized!==false&&t.bindings[designPlan.rowRole]===s.bindings[designPlan.rowRole]);
        if(table){
          designPlan.decision.parts.push(table.id);
          designPlan.decision.reasons.push("保留已选明细位置 table 作为同对象复核入口，不重复挂载或计数。");
        }
      }
      return {
      key:s.key,mode:s.candidates?.length?"compose":"custom",
      roles:Object.keys(s.bindings||{}),parts:(s.candidates||[]).map(c=>c.id),
      actions:designPlan?.review.actions||[],
      reason:s.singleReason||s.reason||"需要项目实现",
      guide:"references/independent.md",starter:"components/independent.mjs",
      ...(designPlan?{design:designPlan}:{})
      };
    });
    const selection=reviewSelection(automatic,regions,brief.decisions);
    const selected=new Map();
    for (const {key,id,bindings,reason} of regions) {
      if (!id) continue;
      const c=byComponent.get(id);
      if (!selected.has(c.id)) {
        const item=inspect(c.id);
        const readOnly=permission==="read" && (["flow","precision","tactile","choice"].includes(item.group) ||
          c.id==="ui-detail") && !["ck-period","ck-tags"].includes(c.id);
        selected.set(c.id,{...item,bindings,reason,regions:[],reference:item.references[0],readOnly,props:item.adapt});
      }
      selected.get(c.id).regions.push(key);
    }
    const items=[...selected.values()];
    const unmatched=design.reuse.items.map(r=>r.example).filter(ref=>!items.some(c=>c.references.includes(ref)));
    const command=items.length?'node "$HOME/.codex/skills/saas-ui-composer/scripts/library.js" add '+items.map(i=>i.id).join(" ")+" --out ./src/orbit-ui":null;
    const imports=items.length?'import { '+items.map(i=>i.exportName).join(", ")+' } from "./orbit-ui/index.mjs";':null;
    return {items,regions,automatic,selection,contentPlan,unmatched:[...new Set(unmatched)],permission,style:design.style.key,command,imports,
      ...(business?{warnings,exclusions,funnel:funnel(automatic),selectionMode:"business"}:{})};
  }

  // Self-contained for page.evaluate(observe). Follow open shadow roots and the
  // nearest region, without counting a parent slot for an unlabelled child.
  function observe(root=document) {
    const found=new Map();
    function scan(container,hostRegion) {
      const elements=container.querySelectorAll("*");
      for (const el of container.nodeType===1?[container,...elements]:elements) {
        const id=el.dataset?.orbitItem;
        if (!el.shadowRoot && !id) continue;
        const owner=el.closest("[data-region]")||hostRegion;
        if (el.shadowRoot) scan(el.shadowRoot,owner);
        if (!id || el.closest("[hidden],dialog:not([open])")) continue;
        const registered=owner && (!owner.dataset.orbitItem||owner.dataset.orbitItem===id);
        const region=(registered && owner.dataset.region) || el.closest("[data-widget]")?.dataset.widget || id;
        if (el.shadowRoot?.querySelector("[data-orbit-item]")?.dataset.orbitItem===id) continue;
        if (id==="ui-feedback" && !el.textContent.trim()) continue;
        if (el.checkVisibility && !el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})) continue;
        const box=el.getBoundingClientRect();
        if (box.width>0 && box.height>0) found.set(JSON.stringify([region,id]),{region,id});
      }
    }
    scan(root,root.host?.closest("[data-region]"));
    return [...found.values()];
  }

  // Audit observed mounts, never the contents of an export directory or the plan itself.
  // A component used in one region cannot satisfy the same requirement in another.
  function audit(library,actual) {
    const observations=Array.isArray(actual)?actual:actual?.observations;
    if (!Array.isArray(library?.regions)||!Array.isArray(observations))
      throw Error("请提供 design.library 与实际区域记录数组");
    const expected=new Map(library.regions.map(r=>[r.key,r]));
    const observed=new Map(), unexpected=[];
    for (const row of observations) {
      if (typeof row?.region!=="string" || !row.region || (row.id!=null&&typeof row.id!=="string"))
        throw Error("实际记录需要 region 和原件 id，例外需要 status 与 reason");
      if (!expected.has(row.region)) {
        unexpected.push({region:row.region,id:row.id||null,reason:"区域不在本页计划内，请核对页面、状态或补登记。"});
        continue;
      }
      const before=observed.get(row.region);
      if (before && (before.id!==row.id || before.status!==row.status)) {
        unexpected.push({region:row.region,id:row.id||null,reason:"同一位置记录了不同组件或结果，请按实际区域拆分。"});
      } else observed.set(row.region,row);
    }
    const counts={reused:0,omitted:0,adapt:0,project:0,missing:0};
    const issues=[...unexpected];
    const regions=library.regions.map(r=>{
      const seen=observed.get(r.key);
      const id=seen?.id||null;
      const note=typeof seen?.reason==="string"?seen.reason.trim():"";
      let status,reason;
      if (seen?.status==="project" && !id && note) {
        status="project"; reason=note;
      } else if (!r.id) {
        status=r.status; reason=note||r.reason;
      } else if (seen?.status==="adapt" && note) {
        status="adapt"; reason=note;
      } else if (id===r.id && byComponent.get(id)?.usage==="component" && (!seen.status||seen.status==="reused")) {
        status="reused"; reason=note||"在目标区域观察到原件。";
      } else {
        status=id?"adapt":"omitted";
        reason=id && id!==r.id ? "观察到 "+id+"，需核对 "+r.id+" 的字段和交互契约。":
          seen?.status ? "例外须说明项目实现或适配原因，已有候选不能登记为库缺失。":
          "未观察到 "+r.id+"，请触发该区域后复测，或记录保留项目实现的原因。";
      }
      const result={region:r.key,expected:r.id||r.candidate||null,id,status,reason};
      counts[status]++;
      if (status!=="reused" && status!=="project") issues.push(result);
      return result;
    });
    return {ok:!issues.length,regions,counts,issues,unexpected,...(library.selection?{selection:library.selection}:{})};
  }
  // Compare the displayed treatment, not repeated rows of the same operation.
  // Only propose alternatives that passed eligibility for this exact position.
  function reviewPortfolio(pages) {
    const families={
      "ui-trend":"趋势图","live-income":"趋势图","dc-volume":"趋势图",
      "ui-ranking":"排序条","ui-progress":"进度条","ui-donut":"环形构成",
      "dc-money":"分组金额卡","dc-capacity":"刻度卡","card-texture":"纹理金额卡",
      "dc-flag":"预警卡","card-gradient":"周期卡","card-integrated":"时段卡",
      "weft-board":"阶段看板","ops-map":"分布图","res-map":"分布图"
    };
    const byStyle=new Map(),warnings=[],findings=[],custom=[];
    for(const page of pages) {
      const index=new Map((page.automatic||[]).map(s=>[s.key,s]));
      const decisions=page.decisions||{};
      for (const region of page.regions||[]) {
        if(region.status==="project"&&(region.composition||region.atoms)){
          custom.push({project:page.project,route:page.id,region:region.key,task:region.task,
            composition:region.composition,atoms:region.atoms,state:region.state,width:region.width,metrics:region.metrics});
        }
        const id=region.status==="project"?null:region.id;
        const family=families[id];
        if (!family) continue;
        const key=region.from||Object.keys(decisions).find(k=>decisions[k]?.key===region.key)||region.key;
        const source=index.get(key), need=source?.request||region.need||source;
        const b=need?.bindings||region.bindings||{};
        const task=[need?.capability,b.group,b.product,b.metric,b.quantity,b.stage,b.alert,b.completed]
          .filter(Boolean).join(" · ");
        if (!task) continue;
        const entry={page:page.id,key:region.key,id,task,
          alternatives:(source?.candidates||[]).filter(c=>c.id!==id && !c.partial &&
            c.trial?.status!=="failed" && families[c.id]!==family).map(c=>c.id)};
        if(!byStyle.has(family)) byStyle.set(family,[]);
        byStyle.get(family).push(entry);
      }
    }
    for(const [family,entries] of byStyle) {
      const routes=new Set(entries.map(v=>v.page));
      const tasks=new Set(entries.map(v=>v.task));
      if(tasks.size<2) continue;
      const within=[...routes].filter(p=>new Set(entries.filter(v=>v.page===p).map(v=>v.task)).size>1);
      if(!within.length && routes.size<2) continue;
      const message=family+"用于不同任务 · "+entries.map(v=>v.page+"/"+v.key).join("、")+
        "。可比对象宜保持一致，其他用途核对独立候选。";
      warnings.push(message);
      findings.push({family,within,across:routes.size>1,entries});
    }
    if(custom.length&&similarity){
      const layouts=similarity.portfolio(custom);
      warnings.push(...layouts.warnings);
      return {warnings,findings,layouts};
    }
    return {warnings,findings};
  }
  // Presentation can be shared without importing the source card's domain,
  // commands or example values. Never count a treatment as an original ID.
  function visualTreatments(r,context={}) {
    if([r,context].some(x=>x.visible===false || x.authorized===false || x.permission==="none"))return [];
    const b=r.bindings||{};
    const roles=Object.keys(b).filter(k=>typeof b[k]==="string" && b[k].trim());
    if(!roles.length || [r,context].some(x=>x.hiddenFields?.some?.(k=>roles.includes(k)||Object.values(b).includes(k))))return [];
    const has=(...keys)=>keys.some(k=>roles.includes(k));
    if(r.native||r.write||r.editable||r.inputType||r.parent)return [];
    const summary=r.statistic||r.summary||/^(metric|money|summary|amount-summary|daily-amount|period-amount|overdue|service-volume|kpi|progress|completion|balance|capacity|inbox|volume|flag|amount|available-fleet)$/.test(r.capability);
    if(!summary||!has("count","metric","quantity","amount","balance","completed","available","used","total","value","load"))return [];
    const compact=context.density==="compact" || r.width<290;
    const options=[["paper","同组指标可直接比较"],["solid","突出一项关键读数"]];
    if(!compact)options.push(["texture","用纹理区分汇总与明细"],["gradient","区分不同统计范围"]);
    if(r.width==null||r.width>=208)options.push(["cutout","仅用于有真实入口的指标"]);
    if(has("time") && (r.days>1||r.series||r.grain))options.push(["trend","需同一口径有序的真实序列"]);
    return options.map(([style,reason])=>({style,reason,layer:"presentation",
      requires:style==="cutout"?["onOpen"]:style==="trend"?["series"]:[]}));
  }
  const api={designAlternative:independent?.plan,pageStudy,portability,visualTreatments,fieldRoles:discovery?.fieldRoles,trial:matching?.trial,funnel,breakdown,select,catalog,capabilities,inspect,observe,audit,recommend,reviewSelection,discover,match,profiles,reviewPortfolio};
  if (!node) { globalThis.OrbitLibrary=api; return; }
  const fs=require("node:fs"), path=require("node:path");
  const source=path.join(__dirname,"../components");
  function groupsFor(items) {
    const groups=new Set(items.map(c=>c.group));
    if (groups.has("forms")) { groups.add("fields"); groups.add("panels"); }
    if (groups.has("actions")||groups.has("access")) groups.add("loading");
    return [...groups].sort();
  }
  function entry(items) {
    const groups=groupsFor(items);
    const workflow=items.some(x=>x.workflow);
    return ['import {createLibrary} from "./original/runtime.mjs";',
      ...(items.some(x=>x.id==="ui-trend")?['export {linkPanels} from "./panel-layout.mjs";']:[]),
      ...(items.some(x=>matching.shapes(x.id).length)?['export {bindContent,bindSource} from "./content.mjs";']:[]),
      ...(workflow?['import * as workflowPack from "./workflows.mjs";',
        'export {workflowExample,workflowIds} from "./workflows.mjs";',
        'export function mountWorkflow(id,host,props){ if(!components[id]?.meta?.workflow) throw RangeError("请先导出对应流程 "+id); return mount(id,host,props); }']:[]),
      ...groups.map(group=>'import * as pack_'+group+' from "./original/'+group+'.mjs";'),
      ...(groups.includes("business") ? ['export { mountSurface, renderBusiness, renderWorkflow, bindBusinessForm, bindBusinessActions } from "./original/business.mjs";'] : []),
      'export const {mount, components, catalog, identify'+(groups.includes("business")?', embedBusiness':'')+'} = createLibrary('+JSON.stringify(items)+',{'+(workflow?"workflowPack,":"")+groups.map(g=>g+":pack_"+g).join(",")+'});',
      ...items.map(c=>'export const '+c.exportName+' = components["'+c.id+'"];'),""
    ].join("\n");
  }
  function addTo(ids,directory) {
    if (!directory||!ids.length) throw Error("请选择已匹配的原件及 --out 目录。");
    ids.forEach(requireItem);
    const dest=path.resolve(directory);
    if(dest===source||dest.startsWith(source+path.sep)) throw Error("请选择独立的项目目录");
    function checkDir(dir) {
      try{if(!fs.lstatSync(dir).isDirectory()) throw Error("目标路径不是目录 "+dir);}
      catch(e){if(e.code!=="ENOENT") throw e;}
    }
    checkDir(dest);
    checkDir(path.join(dest,"original"));
    const read=file=>fs.readFileSync(path.join(source,file),"utf8");
    const checked=file=>{
      const name=path.join(dest,file);
      try{if(!fs.lstatSync(name).isFile()) throw Error("请避开非普通文件 "+name);}
      catch(e){if(e.code==="ENOENT") return null;throw e;}
      return fs.readFileSync(name,"utf8");
    };
    const prev=checked("orbit-ui.json");
    const managed=prev===null?null:JSON.parse(prev);
    if(prev!==null&&(managed?.format!==2||!Array.isArray(managed.ids))) throw Error("这是旧版或其他目录，请另选新目录，原件不会覆盖旧实现。");
    const requested=new Set([...(managed?.ids||[]),...ids]);
    const workflow=[...requested].some(id=>requireItem(id).workflow);
    for(const id of requested) for(const dep of requireItem(id).dependencies||[]) requested.add(dep);
    const selected=[...requested].sort().map(requireItem);
    const files={"index.mjs":entry(catalog.filter(c=>selected.includes(c))),LICENSE:read("LICENSE")};
    if(requested.has("ui-trend")) files["panel-layout.mjs"]=read("panel-layout.mjs");
    if(selected.some(x=>matching.shapes(x.id).length)) files["content.mjs"]=read("content.mjs");
    if(workflow) files["workflows.mjs"]=read("workflows.mjs");
    for (const file of ["shared","runtime",...groupsFor(selected)]) {
      files["original/"+file+".mjs"]=read("original/"+file+".mjs");
    }
    const hash=body=>require("node:crypto").createHash("sha256").update(body).digest("hex");
    const hashes=Object.fromEntries(Object.entries(files).map(([key,value])=>[key,hash(value)]));
    files["orbit-ui.json"]=JSON.stringify({format:2,ids:selected.map(x=>x.id),hashes},null,2)+"\n";
    const changes=[];
    for (const [file,value] of Object.entries(files)) {
      const old=checked(file);
      if (old===value) continue;
      if (old!==null && file!=="orbit-ui.json" && managed?.hashes?.[file]!==hash(old))
        throw Error("目标文件已有本地改动，未写入。请选择新目录或先合并 " + file);
      changes.push([file,value,old===null]);
    }
    fs.mkdirSync(dest,{recursive:true});
    fs.mkdirSync(path.join(dest,"original"),{recursive:true});
    for (const [file,body,fresh] of changes) fs.writeFileSync(path.join(dest,file),body,{flag:fresh?"wx":"w"});
    return {directory:dest, ids:selected.map(x=>x.id), files:changes.map(([key])=>key)};
  }
  function main(args) {
    const cmd=args.shift();
    if (cmd==="list") return catalog.map(c=>[c.id,c.name,c.group,c.keywords].join("\t")).join("\n");
    if (cmd==="inspect") return inspect(args[0]);
    if (cmd==="profiles") return profiles();
    if (cmd==="portability") return args.length?requireItem(args[0]) && portability[args[0]]||{auto:false}:portability;
    if (cmd==="capabilities") return args.length ? capabilities.filter(c=>c.capability===args[0]) : capabilities;
    function option(name) {
      const i=args.indexOf(name);
      if (i<0) return;
      if (!args[i+1] || args[i+1].startsWith("--")) throw Error("缺少 "+name+" 参数");
      return args.splice(i,2)[1];
    }
    const out=option("--out"), file=option("--brief"), actual=option("--actual");
    if (cmd==="add" || cmd==="plan" || cmd==="audit") {
      if (file && args.length) throw Error("请选择简报或组件 ID 其中一种");
      const read=name=>JSON.parse(fs.readFileSync(name==="-"?0:name,"utf8"));
      const plan=file && require("./compose.js").compose(read(file)).design.library;
      if (cmd==="plan" && plan) return plan;
      if (cmd==="audit" && plan && actual) {
        const report=audit(plan,read(actual));
        if (!report.ok) process.exitCode=1;
        return report;
      }
      if (cmd==="add") return addTo(plan?plan.items.map(i=>i.id):args,out);
    }
    throw Error("node scripts/library.js list | inspect <id> | capabilities [能力] | plan --brief <json> | audit --brief <json> --actual <json> | add <ids... 或 --brief json> --out <目录>");
  }
  module.exports={...api,addTo,entry};
  if (require.main===module) {
    try {
      const result=main(process.argv.slice(2));
      console.log(typeof result==="string"?result:JSON.stringify(result,null,2));
    } catch(e) { console.error(e.message); process.exitCode=1; }
  }
})();
