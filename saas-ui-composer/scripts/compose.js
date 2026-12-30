// One deterministic decision path for the CLI and the offline preview.
// The caller interprets the project. Never infer capabilities from industry names.
(function () {
  "use strict";
  if (typeof module !== "undefined" && module.exports && require.main === module &&
      require("./version-entry.cjs")(__filename)) return;
  const themeKit =
    typeof module !== "undefined" && module.exports
      ? require("./themes.js")
      : globalThis.OrbitThemes;
  const componentKit =
    typeof module !== "undefined" && module.exports
      ? require("./component.js")
      : globalThis.OrbitComponents;
  const patterns = typeof module !== "undefined" && module.exports
    ? require("./patterns.js") : globalThis.OrbitPatterns;
  const planGraphic = typeof module !== "undefined" && module.exports
    ? require("./brand-graphics.js") : globalThis.OrbitBrandGraphic;
  const modes = typeof module !== "undefined" && module.exports
    ? require("./design-modes.js") : globalThis.OrbitDesignModes;
  const revisionKit = typeof module !== "undefined" && module.exports
    ? require("./revision.js") : globalThis.OrbitRevision;
  const library = typeof module !== "undefined" && module.exports
    ? require("./library.js") : globalThis.OrbitLibrary;
  const scenes = typeof module !== "undefined" && module.exports
    ? require("./scenes.js") : globalThis.OrbitScenes;
  const direction = typeof module !== "undefined" && module.exports
    ? require("./visual-direction.js") : globalThis.OrbitVisualDirection;
  const similarity = typeof module !== "undefined" && module.exports
    ? require("./layout-similarity.js") : globalThis.OrbitLayoutSimilarity;
  const intents = {
    analyze: "判断变化与来源",
    lookup: "检索与核对",
    triage: "逐条处理",
    advance: "推进阶段",
    schedule: "分配时间",
    monitor: "发现异常",
    reply: "连续沟通",
    browse: "浏览与对照",
    locate: "按空间选点",
    edit: "修改单个对象",
  };
  const hasHistory = f => f.metric && f.time && f.time !== f.metric;
  const fields = {
    ...library.fieldRoles,
    ...patterns.fields,
    ...scenes?.fields,
    project: "项目标识",
    version: "项目版本",
    track: "轨道标识",
    frame: "片段入点帧",
    duration: "帧数",
    fps: "帧率",
    music: "音轨资源标识",
    rights: "音乐授权状态",
    lock: "轨道锁定状态",
    completed: "任务已完成量",
    total: "任务总量",
    metric: "可计算指标",
    time: "历史观测时间",
    group: "分组维度",
    stage: "有限业务阶段",
    stageSince: "当前阶段进入时刻",
    deadline: "截止时间",
    owner: "负责人",
    start: "开始时间",
    end: "结束时间",
    geo: "坐标",
    zone: "空间分区标识",
    setting: "设备设定值",
    budget: "预算总额",
    allocated: "各科目已分配额",
    committed: "各科目已承诺金额",
    preview: "可用缩略图",
    thread: "会话记录",
    alert: "异常判定",
    station: "设备或工位标识",
    sequence: "步骤顺序或工艺连接关系",
    order: "订单标识",
    product: "商品标识",
    candidate: "候选人标识",
    job: "应聘岗位",
    interviewer: "面试官或面试资源",
    account: "账户标识",
    currency: "币种",
    customer: "客户标识",
    run: "执行批次标识",
    step: "执行步骤标识",
    tool: "调用工具",
    input: "工具调用参数",
    receipt: "工具执行回执",
    elapsed: "步骤实测耗时",
    tokens: "步骤 Token 用量",
    artifact: "交付物内容或版本",
    target: "外部操作目标",
    dependency: "前置任务标识",
    workCalendar: "工作日历与工时分配规则",
    checklist: "任务检查项与完成标记",
  };
  // Each brief describes one operation in a larger workflow. Editing its fields
  // reuses the same layout, permission and presentation decisions as any project.
  const workflowPresets = {
    finance: {
      role: "财务主管", entity: "财务与资产管理", intent: "edit", access: "review",
      goal: "按账户核对预算与实际支出，调整科目分配并复核差额",
      fields: { account: "账户 ID", currency: "记账币种", group: "支出科目", budget: "期间预算",
        allocated: "已分配金额", committed: "已承诺金额", metric: "实际支出", record: "流水号" },
    },
    crm: {
      role: "销售负责人", entity: "CRM 客户管理", intent: "advance", access: "write",
      goal: "对照客户跟进记录，确认下一步并推进当前商机",
      fields: { customer: "客户 ID", record: "商机编号", stage: "销售阶段", owner: "销售负责人",
        deadline: "下次跟进时间", thread: "客户跟进记录", time: "联系时间" },
    },
    agent: {
      role: "任务运营专员", entity: "AI Agent 工作台", intent: "reply", access: "review",
      goal: "按会话追踪执行步骤，定位失败的工具调用并复核结果",
      style: "workstation", fields: { thread: "对话记录", run: "运行 ID", step: "步骤 ID",
        stage: "执行状态", sequence: "步骤顺序", tool: "工具名称", input: "调用参数", receipt: "调用结果",
        elapsed: "累计耗时 ms", tokens: "累计 Token 数", time: "事件时间", artifact: "报告正文", target: "接收群 ID" },
    },
    collaboration: {
      role: "项目负责人", entity: "项目协作", intent: "schedule", access: "review",
      goal: "核对前置任务和成员负载，复核改期影响",
      fields: { project: "项目 ID", record: "任务 ID", dependency: "前置任务 ID", owner: "成员",
        start: "计划开始", end: "计划结束", load: "任务计划工时", capacity: "成员可用工时", stage: "任务状态",
        group: "工作分组", workCalendar: "按工作日均分", checklist: "检查项完成情况" },
    },
  };

  function extendWorkflow(plan) {
    const { layout, brief: { fields: f }, components, support, warnings } = plan;
    const distinct = (...keys) => keys.every(Boolean) && new Set(keys).size === keys.length;
    if (layout === "allocation" && f.account) {
      support.push("先选账户与期间，金额按币种隔离。实际支出与已承诺金额分列，避免重复扣减。");
      if (!f.currency) warnings.push("缺少币种，保持单一口径，不合并账户金额。");
      if (f.currency && distinct(f.metric, f.allocated, f.committed)) components.push("预算与实际支出对照");
      if (distinct(f.account, f.record)) {
        components.push("关联流水");
        support.push("从科目下钻到同一账户的流水，返回时保留试算草稿。");
      }
    }
    if (["board","queue","table"].includes(layout) && f.customer) {
      components.push("客户资料");
      if (distinct(f.customer, f.record)) support.push("客户资料按客户共享，阶段、负责人和操作只属于当前记录。");
      if (f.thread) components.push(f.time ? "跟进时间线" : "跟进记录");
    }
  }

  // A named component is a request, never evidence. Both direct requests and
  // automatic recommendations use the current operation, scope and field map.
  const workflowNames = {
    "prism-factory": ["棱镜工坊", "chart"],
    "prism-spectrum": ["耗时光谱", "chart"],
    "prism-ring": ["回执星环", "chart"],
    "prism-steps": ["执行步骤", "timeline"],
    "prism-receipt": ["调用参数与回执", "form"],
    "prism-artifact": ["交付物预览", "command"],
    "prism-review": ["发送复核", "command", "form"],
    "prism-recover": ["异常恢复", "command"],
    "weft-flow": ["交织流向", "chart"],
    "weft-board": ["任务看板"],
    "weft-ridge": ["工时山脊", "chart"],
    "weft-gantt": ["甘特排期", "timeline"],
    "weft-swatches": ["任务织谱", "chart"],
    "weft-load": ["成员负载", "chart", "timeline"],
    "weft-deps": ["任务依赖", "chart", "timeline"],
    "weft-impact": ["改期影响预览", "timeline", "form", "command"],
  };
  function workflowControls(plan) {
    const { brief: b, layout, permission, components, warnings, support } = plan;
    const { fields: f, intent, component } = b;
    const requested = component && Object.keys(workflowNames).find(id => {
      const [name, ...kinds] = workflowNames[id];
      return name === component.name && (component.kind === "collection" || kinds.includes(component.kind));
    });
    const items = [];
    if (component && !requested) return { items };
    const clean = key => f[key] && !(b.scope === "self" && f[key] === f.owner);
    const distinct = keys => keys.every(clean) && new Set(keys.map(k => f[k])).size === keys.length;
    const extra = (...keys) => keys.filter(k => clean(k) && !Object.keys(f).some(j => j !== k && f[j] === f[k]));
    const compact = b.volume === "large" || b.device === "mobile" || b.frequency === "high";
    // A named chart may have been requested as a generic "collection".
    // Resolve it as that one component, without adding a second display area.
    const target = requested ? {...plan,brief:{...b,component:{...component,kind:"chart"}}} : plan;
    const decorate = !compact && modes.forPlan(target).maxFeatureAreas > 0;
    const change = permission !== "read";
    function add(id, enabled, keys, apply, fallback, optional = []) {
      if (!enabled || !distinct(keys) || (requested && requested !== id)) return;
      const name = workflowNames[id][0], group = id.split("-")[0];
      const bindings = Object.fromEntries([...keys, ...optional].map(k => [k, f[k]]));
      items.push({ id, name, group, example: group + "&item=" + id, bindings, apply, fallback });
    }

    const conversation = layout === "conversation";
    const queue = layout === "queue" && intent === "triage";
    const lookup = layout === "table" && intent === "lookup";
    const run = ["run", "step", "stage"];
    const tool = [...run, "tool"], receipt = [...tool, "receipt"];
    if (!plan.admin.reference && (conversation || queue || lookup) && f.run) {
      if (conversation) support.push(change
        ? "会话、执行批次各自保存选择与草稿。发送消息的权限不包含执行工具。"
        : "按会话与批次保留阅读位置，只展示授权范围内的执行记录。");
      if (!distinct(conversation ? [...run, "thread"] : run)) {
        warnings.push("缺少独立的批次、步骤标识或状态，保留原始记录，不推算进度。");
      } else {
        const sequence = extra("sequence"), measures = extra("elapsed", "tokens");
        const feature = conversation && decorate;
        if (!component) {
          if (conversation) {
            plan.admin.composition = ["会话与批次", "消息与执行步骤", distinct(receipt) ? "工具调用与回执" : "步骤详情"];
            plan.main = plan.admin.composition.join("，");
            plan.visual = "批次标题、步骤状态与详情沿同一阅读顺序排列。步骤名称和状态常显，切换图形时保留当前选择。";
          }
          if (permission === "review") {
            plan.action = (b.scope === "self" ? "仅本人范围。" : "") +
              "复核当前批次和操作对象，核准权限后再提交。结果未知时先查证原请求。";
          }
          components.push("执行步骤");
          if (distinct(tool)) {
            components.push("工具调用详情");
            if (distinct(receipt)) components.push("执行回执");
            else warnings.push("缺少独立的工具回执，结果标为未知。先查执行记录，避免重复提交。");
          }
          plan.wide = conversation
            ? "左侧选会话，中间保留当前批次的消息与步骤，右侧只核对选中步骤。切换批次后清除旧回执。"
            : queue ? "左侧按执行状态列待核对的批次，右侧锁定当前步骤。回到队列保留筛选和位置。"
            : "按批次和步骤检索，按列核对状态。展开单步记录后，返回保留页码。";
          plan.mobile = "按批次进入步骤清单，点开单步详情，返回恢复原选中项和阅读位置。" +
            (conversation && change ? "按会话隔离回复草稿。" : "");
          if (compact) support.push("用可检索的步骤清单和状态标签代替整组图形，保留批次和单步定位。");
        }
        add("prism-steps", true, run,
          sequence.length ? "按已知顺序排列，同一批次内按步骤标识定位详情。" : "平列步骤名称与状态，仅按标识定位，不推断先后。",
          "缺顺序不连线，状态未知时保留原始结果。", extra("sequence", "time", "tool", "elapsed"));
        add("prism-receipt", true, receipt,
          "按批次与步骤核对同一次调用，脱敏后查看返回。重试前后的证据分开保留。",
          "无参数则只看结果，缺回执标未知，禁止当作失败。", extra("input", "time"));
        add("prism-artifact", true, [...run, "artifact"],
          "预览与摘要指向同一批次的交付物，下载另验权限和版本。",
          "仅有生成状态时保留状态文字，不给空文件入口。");
        add("prism-review", change && !lookup, [...receipt, "target", "artifact"],
          "仅在待复核且有独立授权时核对目标和交付物。确认或退回须等服务端回执。",
          "目标或版本变更使旧确认失效，未知结果先查证。");
        add("prism-recover", change && !lookup, receipt,
          "查证原请求与重试分开。仅确定失败并获授权时重试当前步骤，外发重新复核。",
          "回执未知时只查原请求。无法查证就保留未知，绝不重复发送。");
        add("prism-factory", feature && sequence.length, [...tool, "sequence"],
          "点选工具轮廓与步骤清单双向定位，只查看当前步骤。",
          "缺顺序或工具时改为步骤清单，不绘制调用路径。");
        add("prism-spectrum", feature && measures.length, [...run, ...measures],
          (measures.length > 1 ? "耗时与 Token 分开切换。" : "仅显示已提供的单一计量。") +
          "按同一批次比较，核对是否已含重试，避免重复计量。选柱查看原步骤。",
          "未采集留空，实测零值标零。没有总量依据就省去占比。");
        add("prism-ring", feature && sequence.length, [...run, "sequence", "receipt"],
          "选扇区同步步骤和回执，指针只标选择。仅在步骤全集已知时列已完成数与总数。",
          "步骤密集、集合不完整时改看状态清单，不推算完成率。");
      }
    }

    const schedule = layout === "timeline" && intent === "schedule";
    const board = layout === "board" && intent === "advance";
    const task = ["project", "record"], period = [...task, "start", "end"];
    const capacity = [...period, "owner", "load", "capacity", "workCalendar"];
    const project = (schedule || board || queue || lookup) && !plan.admin.reference && distinct(task);
    if (project) {
      const feature = (schedule || board) && decorate;
      const linked = distinct([...task, "dependency"]);
      if (!component) {
        support.push("按项目和任务共同定位，切换视图保留筛选与选择。筛掉当前任务时清空详情。");
        if (board) {
          plan.admin.composition = ["项目与筛选", "任务看板", linked ? "任务详情与前置条件" : "任务详情"];
          plan.main = plan.admin.composition.join("，");
        }
        if (schedule) {
          plan.admin.composition = ["项目与日期范围", "任务甘特排期", linked ? "前置与后续任务" : "任务详情"];
          plan.main = plan.admin.composition.join("，");
          plan.wide = "左侧固定任务" + (extra("group").length ? "与分组" : "") +
            "，中间甘特条共用日期轴，右侧按需核对选中任务。未排期项单列。";
          plan.mobile = "任务列表先列起止日期，甘特区局部横滚。点开任务后返回原行与时间窗。";
          plan.visual = "行标题与任务区间上下对齐。日期决定条长，同组并行任务不自动判定为冲突。";
          if (linked) components.push("甘特图依赖线");
          if (distinct(capacity)) components.push("成员负载条");
        }
        if (linked) support.push("只连接同一项目内已确认的前置任务。缺失、循环或跨权限的依赖用文字标明。");
        if (compact) support.push("密集视图使用状态筛选和任务清单，日期轴局部滚动，省去整组装饰。");
      }
      add("weft-board", board, [...task, "stage"],
        change ? "以状态分列，移动前校验流转权限与条件。提供键盘选择，成功后再更新两列计数。" : "按状态分列，选卡只核对任务详情。",
        "大批量改用阶段筛选与分页列表。", extra("owner", "group", "checklist", "dependency"));
      add("weft-gantt", schedule, period,
        "按同一日期轴对齐任务区间，选择条带同步任务详情和时间窗。",
        "缺端点列入未排期，反向区间标待核实。", extra("dependency", "stage"));
      add("weft-deps", linked, [...task, "dependency"],
        "从同项目内的前置项追到后续任务，选边核对两端。只有状态齐备时才判定阻塞。",
        "缺端点或权限时保留已知端和原因，遇到环停止传播。", extra("stage"));
      add("weft-load", schedule || lookup || queue, capacity,
        "按成员和同一日历窗口比较已排与可用工时，选格回查贡献任务。项目筛选与成员全部占用分开标注。",
        "容量为零不算比例，缺全局授权不判断跨项目余量。");
      add("weft-impact", change && (schedule || queue), [...period, "dependency", "stage", "workCalendar"],
        "列出当前任务和后续任务改期前后的日期" + (distinct(capacity) ? "与成员负载差异。" : "。") +
        "按完整影响范围重新核对权限和版本，确认生效再同步各视图。",
        "依赖不完整、成环或日历缺失时停止自动顺延，取消时保留原排期。",
        distinct(capacity) ? extra("owner", "load", "capacity") : []);
      add("weft-flow", feature, [...task, "group", "stage"],
        "选端点筛选分组或状态，选单线定位同一任务。两端计数基于同一授权集合。",
        "一项多组先明确归属，关系过密改用分组计数与分页明细。");
      add("weft-ridge", feature, [...period, "group", "load", "workCalendar"],
        "选日期区间回查贡献任务，同步甘特时间窗。跨日工时只按确认的工作日规则分配一次。",
        "无工作日或分配规则时仅列原工时。缺容量不推断超载。");
      add("weft-swatches", feature, [...task, "owner", "stage"],
        "选成员筛选，选格查看单项，状态符号和任务编号常显。未分配任务单列。",
        "无检查项省去针脚，缺可用工时不以任务数判断负载。", extra("group", "checklist"));
    }
    if (requested) {
      const item = items[0];
      return { items, operation: { enabled: !!item, example: item?.example || null,
        fallback: item?.fallback || "先核对业务范围、必需字段和权限，保留可查看的基础清单。" } };
    }
    return { items };
  }
  const layouts = {
    ...patterns.layouts,
    space: [
      "分区设备控制",
      "先选空间，再核对设备实测与目标",
      "分区列表先于设备状态，保留设备名称、精确数值和步进替代",
    ],
    allocation: [
      "预算分配",
      "总额与余额同屏，所选科目联动已分配额和承诺下限",
      "先看余额和选中科目，再按需查看构成与明细",
    ],
    studio: [
      "视频项目",
      "按版本查找项目与制作状态",
      "缩略图和状态优先，筛选折叠，返回时恢复原位置",
    ],
    trend: ["趋势分析", "同单位时间序列，缺测留空", "保留范围和关键值，精简刻度，点选日期查明细"],
    ranking: ["分组比较", "按同口径数值排序的横条", "单列显示名称、精确值与条形，点选看原始记录"],
    table: [
      "明细表",
      "检索条件与可逐行核对的记录",
      "首行保留对象和决策字段，其余进入详情。对账时局部横滚并固定标识列",
    ],
    queue: [
      "队列与详情",
      "左侧连续选取，右侧核对单条上下文",
      "列表进入单条详情，返回恢复筛选和原位置",
    ],
    board: [
      "阶段看板",
      "按业务阶段分列，卡片保留对象与下一步所需字段",
      "用阶段选择器切换单列，保留当前对象",
    ],
    calendar: [
      "日程安排",
      "按日期定位事件，同一时刻的多项安排并列显示",
      "默认按天列出日程，跨日切换保持选中项",
    ],
    timeline: [
      "区间排程",
      "对象行共享时间轴，比较起止与重叠",
      "先看当天占用清单，点开区间再看完整跨度",
    ],
    map: ["地图与列表", "地图与候选列表按标识双向定位", "地图和列表切换，选中项保留在底部详情"],
    gallery: ["资源浏览", "同尺度预览与可检索的对象名称", "减少并排列数，选中后进入大图和属性"],
    form: ["单对象详情", "按决策顺序分组字段，先展示作用范围", "单列展示对象、作用范围和字段分组"],
    monitor: [
      "异常监控",
      "按判定结果筛选异常，保留受影响对象",
      "先显示异常对象和判定结果，再进入单项证据",
    ],
    conversation: ["会话工作区", "会话列表联动消息时间线", "列表进入会话，按对象恢复阅读位置"],
    production: [
      "产线监控",
      "先定位异常工位，再核对读数与处置状态",
      "异常列表优先，点选后定位工位和判定依据，保留对象切换",
    ],
    commerce: [
      "店铺经营",
      "选择期间，沿销售变化追查订单来源",
      "突出当前指标和期间，图表点按查当日订单，保留返回位置",
    ],
    hiring: [
      "招聘工作台",
      "先确定岗位与阶段，再逐人核对材料",
      "岗位和阶段可收起，候选人单列，详情返回时保留筛选与滚动位置",
    ],
  };

  const visual = {
    space: "空间热区和设备侧栏共用选中标记。亮度投影只表示预览，回报值用带单位的文字独立呈现。",
    allocation: "总额、待分配与科目金额共用列轴。构成条区分各科目和余额，零预算退回金额列表。",
    studio:
      "缩略图只辅助辨识，标题、版本、状态及下一步固定对齐。不同模块沿用项目的颜色和控件规格。",
    trend: "主图占约三分之二宽，主系列用实线，有可比历史时用浅虚线对照。单位贴近主值。",
    ranking: "名称和数值各守一列，条形共用零线。仅强调选中组或需要干预的差距。",
    table: "标识靠左、数值靠右并用等宽数字。以细分隔线对齐行，减少彩色标签。",
    queue: "列表约占三分之一宽，用浅底和边线标明当前项。右侧将操作贴近判断依据。",
    board: "阶段名与数量固定在列首。卡片首行放对象标识，阻塞项用文字和局部警示色。",
    calendar: "把日期对齐到同一网格，突出所选日期。有具体时刻才显示时刻刻度。",
    timeline: "行标题固定在左，区间与刻度垂直对齐。仅为实际重叠的安排添加纹理或标注。",
    map: "地图降饱和，选中点与对应列表项同步高亮。控件避开选中对象。",
    gallery: "预览框统一比例，关键内容完整可见。工具条保持中性，选中时用描边和勾选。",
    form: "标签与字段对齐，用间距区分字段组，作用范围紧邻对象标识。",
    monitor: "正常项用中性底，异常用图标、文字和局部警示色。有等级时按严重度排序。",
    conversation: "控制消息行宽，按发件人分段。若有未读标记，样式要与选中状态区分。",
    production:
      "主图只画有工艺依据的连接。用图形与文字区分故障、未联网和正常，选中设备与告警等级分开设色。",
    commerce:
      "大字只突出当前口径，图上同时给单位与期间。比较期用虚线，同一渠道在图例和数据行保持同色。",
    hiring:
      "岗位计数靠右，候选人姓名与当前阶段优先。头像缺失用姓名缩写，避免用装饰色表达能力或匹配度。",
  };

  // The presets provide data contracts. Selecting a color never enables a workflow.
  const templates = {
    production: {
      role: "产线值班长",
      entity: "生产监控设备",
      goal: "找到异常设备，核实是否超限并登记处置进度",
      intent: "monitor",
      access: "write",
      fields: {
        station: "工位编号",
        sequence: "工艺顺序",
        alert: "设备告警状态",
        metric: "电机温度",
        time: "采集时间",
        group: "产线",
        stage: "处置状态",
      },
    },
    commerce: {
      role: "店铺运营",
      entity: "电商订单",
      goal: "对比渠道表现，从销售波动核对商品和对应订单",
      intent: "analyze",
      access: "write",
      fields: {
        order: "订单号",
        metric: "订单实付金额合计",
        time: "付款时间",
        group: "下单渠道",
        product: "商品编号",
        preview: "商品图片",
        stage: "履约阶段",
      },
    },
    hiring: {
      role: "招聘专员",
      entity: "候选人",
      goal: "筛选各岗位的候选人，推进阶段并安排面试",
      intent: "advance",
      access: "write",
      fields: {
        candidate: "候选人编号",
        job: "应聘岗位",
        stage: "招聘阶段",
        start: "面试开始",
        end: "面试结束",
        interviewer: "团队共用日程",
      },
    },
    studio: {
      role: "视频编辑",
      entity: "解说项目版本",
      goal: "筛选制作项目，校对分镜字幕并为当前版本选配背景音乐",
      intent: "lookup",
      access: "write",
      fields: {
        project: "项目编号",
        version: "视频版本",
        stage: "制作状态",
        owner: "负责人",
        preview: "项目封面",
        track: "轨道编号",
        frame: "起始帧",
        duration: "片段帧数",
        fps: "帧率分子与分母",
        lock: "轨道锁定",
        music: "配乐编号",
        rights: "商用授权状态",
      },
    },
  };

  function referencesFor(layout, b) {
    const text = [b.entity, b.goal].join(" ");
    const base = {
      facility: ["rentals", "calendar", "dashboard-3"],
      routes: ["maps", "dashboard-1"], hub: ["dashboard-3", "emails"],
      assignment: ["task-management", "emails"], shift: ["dashboard-5", "task-management"],
      studio: ["files", "projects-timeline", "task-management"],
      production: ["maps", "dashboard-3", "emails"],
      commerce: ["marketing-dashboard", "dashboard-2", "leads"],
      hiring: ["employees", "calendar", "task-management"],
      trend: ["dashboard-2", "dashboard-4"],
      ranking: ["leads", "dashboard-4"],
      table: ["dashboard-1", "leads"],
      queue: ["emails", "dashboard-5"],
      board: ["task-management", "tasks"],
      calendar: ["calendar"],
      timeline: ["projects-timeline", "calendar"],
      map: ["maps", "rentals"],
      space: ["maps", "dashboard-3"],
      allocation: ["payrolls", "dashboard-4"],
      gallery: ["bookmarks", "files"],
      form: ["employees", "dashboard-3"],
      monitor: ["dashboard-3", "emails"],
      conversation: ["chat", "emails"],
    }[layout];
    const related = [
      [/薪资|工资|代发/, "payrolls"],
      [/打卡|习惯|签到/, "habit-tracker"],
      [/租房|民宿|房源/, "rentals"],
      [/素材|文件|文档/, "files"],
      [/投放|广告|营销/, "marketing-dashboard"],
      [/员工|考勤|招聘/, "employees"],
      [/收藏|书签/, "bookmarks"],
      [/项目排期|工期/, "projects-timeline"],
      [/线索|销售机会/, "leads"],
    ]
      .filter(([pattern]) => pattern.test(text))
      .map(([, name]) => name);
    return [...new Set([...base, ...related])].slice(0, 4);
  }

  const moduleNames = {
    production: { monitor: "产线监控", devices: "设备台账", alerts: "报警处置" },
    commerce: {
      overview: "店铺概览",
      products: "商品表现",
      orders: "订单管理",
      fulfillment: "订单履约",
    },
    hiring: { overview: "招聘总览", candidates: "候选人", jobs: "招聘岗位", schedule: "面试日程" },
    studio: { projects: "项目列表", timeline: "项目时间轴", music: "背景音乐库" },
  };

  const canTime = (f) => !!(f.track && f.frame && f.duration && f.fps);
  // A palette is never evidence for a module. Offer only supported destinations.
  function adminPlan(layout, brief, { template }) {
    const { fields: f, intent, volume, scope } = brief;
    const modules = [];
    let entry = null;
    let parts;
    if (template === "studio") {
      modules.push("projects");
      if (canTime(f)) modules.push("timeline");
      if (f.music) modules.push("music");
      entry =
        intent === "edit" && canTime(f)
          ? "timeline"
          : intent === "browse" && f.music
            ? "music"
            : "projects";
      parts = {
        projects: [
          "项目范围和阶段",
          volume === "large" || !f.preview ? "版本列表" : "封面网格与列表切换",
          "所选版本详情",
        ],
        timeline: [
          "文稿与分镜联动",
          "按帧对齐的轨道和游标",
          f.lock ? "选中片段属性与锁定状态" : "只读片段属性",
        ],
        music: [
          "曲目检索与筛选",
          "单曲试听",
          f.rights ? "授权核对和目标版本" : "仅浏览，等待授权依据",
        ],
      }[entry];
    } else if (template === "production") {
      modules.push("monitor", "devices", "alerts");
      entry = { lookup: "devices", triage: "alerts" }[intent] || "monitor";
      parts = {
        monitor: [
          "工序与异常定位",
          f.metric && (hasHistory(f) ? "选中设备的读数与时序" : "当前读数"),
          "关联报警与处置依据",
        ],
        devices: ["在册设备与状态筛选", "设备台账", "单机详情与工位定位"],
        alerts: ["待处理计数与范围", "报警队列", "判定依据与处理记录"],
      }[entry];
    } else if (template === "commerce") {
      const trend = hasHistory(f);
      if (trend) modules.push("overview");
      if (trend && f.product) modules.push("products");
      modules.push("orders");
      if (f.stage && f.time) modules.push("fulfillment");
      entry = { lookup: "orders", triage: "fulfillment", browse: "products" }[intent] || "overview";
      parts = {
        overview: [
          f.group ? "主值与来源分段" : "期间主值",
          f.stage && "履约进度与待办",
          "趋势与来源订单",
        ],
        products: ["期间与排序口径", "商品贡献对照", "关联订单"],
        orders: ["订单检索", f.stage && "履约阶段筛选", "订单表与单据详情"],
        fulfillment: ["订单计数与状态分布", "分时点阵与状态提示", "单笔详情与待处理队列"],
      }[entry];
    } else if (template === "hiring") {
      if (hasHistory(f)) modules.push("overview");
      modules.push("candidates", "jobs");
      if (f.start) modules.push("schedule");
      entry = { schedule: "schedule", analyze: "overview", browse: "jobs" }[intent] || "candidates";
      parts = {
        overview: ["联排指标与微型柱", "历史走势与在途申请对照", "申请明细与跟进"],
        candidates: [
          "岗位与阶段筛选",
          volume === "large" || intent === "lookup" ? "候选人列表" : "分阶段筛选的候选人卡片",
          "个人档案",
          f.start && "面试安排",
        ],
        jobs: ["招聘岗位", "申请数量与阶段构成", "岗位下的候选人"],
        schedule: ["日期与面试安排", f.end && f.interviewer && "面试官占用区间", "关联候选人"],
      }[entry];
    }
    // A sidebar destination owns a route. Its secondary interaction depends on the task.
    // Recognize explicit object names only as layout references, never as proof of access.
    let reference = null;
    let placement = "独立页面保留当前范围，关联记录在页内查看。";
    if (
      !template &&
      layout === "table" &&
      /^(操作记录|操作日志|审计记录|审计日志|活动日志|audit log[s]?)$/i.test(brief.entity)
    ) {
      reference = { template: "production", page: "log", label: "操作记录" };
      parts = ["按已有字段检索和筛选", "按列核对事件与对象", "行内展开记录详情"];
      placement =
        "独立列表页，反复检索和翻页时保留条件。展开单条记录不遮挡相邻行，导出需单独授权。";
    } else if (
      !template &&
      ["form", "table"].includes(layout) &&
      /^(角色|角色权限|角色与权限|权限矩阵|roles?|role permissions)$/i.test(brief.entity)
    ) {
      reference = { template: "hiring", page: "access", label: "角色与权限" };
      parts = ["当前身份和生效范围", "按模块核对权限项", "有多个角色时并排显示差异"];
      placement =
        "独立权限页，跨模块比较保持角色列对齐。" +
        (brief.access === "read"
          ? "只读对照隐藏编辑控件。"
          : "仅在有授权和写接口时开放编辑，提交前核对影响范围。");
    } else if (layout === "form") {
      placement =
        "分组编辑使用详情页。仅当从原页发起、单步可完成且需要立即返回时，才使用短表单弹框。";
    } else if (
      ["queue", "conversation", "monitor", "production", "studio", "hiring"].includes(layout)
    ) {
      placement = "独立工作台，连续处理时并排保留对象与详情。窄屏逐层进入，返回原对象。";
    } else if (layout === "table") {
      placement = "独立列表页。单条摘要在行内展开，连续核对用详情栏，返回时保留筛选和页码。";
    }
    const generic = {
      space: ["分区定位", "设备实测与目标", "状态回报"],
      allocation: ["预算与待分配额", "科目分配", "承诺下限与剩余额度"],
      trend: ["当前值与时间范围", "可比走势", "对应明细"],
      ranking: ["统计口径", "共同零点的分组条形", "所选组记录"],
      table: ["可用筛选", "可核对的记录列", "单条详情"],
      queue: ["待办范围", "对象列表", "判断依据与下一步"],
      board: ["阶段计数", "对象卡片", "选中记录与流转依据"],
      calendar: ["日期导航", "当日记录", "安排详情"],
      timeline: ["范围与刻度", "区间对照", "选中安排"],
      map: ["空间范围", "地图与清单双向选择", "点位详情"],
      form: ["对象与权限", "分组字段", "校验与返回"],
      monitor: ["异常范围", "受影响对象", "判定依据"],
      conversation: ["会话检索", "消息记录", "关联对象"],
      gallery: ["检索范围", "可辨识的资源预览", "原始属性"],
    };
    return {
      entry,
      modules,
      placement,
      ...(reference ? { reference } : {}),
      composition: (parts || generic[layout]).filter(Boolean),
      context:
        (scope === "self" ? "仅本人范围" : "当前授权范围") +
        "内保留筛选、选中对象与返回位置，切换工作区时重新校验",
    };
  }

  // An in-product destination is more specific than its generic task family.
  // Keep layout stable for callers, but align the brief with what opens on screen.
  function modulePresentation(template, admin, brief) {
    const { fields: f, intent, volume } = brief;
    const spec = {
      devices: [
        "按设备标识核对状态，再返回工位查看现场上下文。",
        ["设备检索", "状态计数", "设备台账", f.metric && "当前读数", "工位定位"],
        "左侧固定设备标识，中间对齐状态与读数，末端进入详情。缺测显示未知。",
        "设备编号和状态同行，次行保留最相关的判定依据。",
        "设备编号、工位与测量单位固定列位，异常同时显示文字。",
      ],
      alerts: [
        "批量确认异常对象时，先看未处理项和判定依据。",
        ["报警检索", "状态筛选", "报警队列", "判定详情", f.stage && "处置记录"],
        "左侧放异常对象和判定，右侧查看单项详情。无异常时保留当前筛选和返回入口。",
        "异常对象在前，单项处置后返回原队列。",
        "状态文字与优先级分开显示，接手不表示设备恢复。",
      ],
      products: [
        "按相同期间比较商品贡献，通过订单核对来源。",
        ["期间选择器", "排序切换", f.preview ? "图文商品排行" : "商品排行", "来源订单"],
        "左侧对齐商品与贡献金额，右侧核对来源。无图片时直接使用名称和标识。",
        "每行保留商品、精确值和查单入口。",
        "数量与金额分别排序，商品图只用于辨认。",
      ],
      orders: [
        "核对同一批订单时优先检索与对齐，保留单据返回路径。",
        ["订单检索", f.stage && "阶段筛选", "订单明细表", "单据详情"],
        "左侧固定单号，中部显示可核对的字段，右侧查看单据。未选中时释放详情空间。",
        "单号与核对字段优先，其余放入单据详情。",
        "数值右对齐，金额和履约状态分列。筛选与导出共用范围。",
      ],
      fulfillment: [
        "按付款时段看订单分布，再核对每笔状态和待处理记录。",
        ["期间选择器", "状态计数", "分时点阵", "订单队列", "单据详情"],
        "左侧显示总笔数和状态拆分，右侧按小时分列。下接待办队列，无待办时保留历史分布。",
        "先看状态和待办，点阵局部横滚，提供列表查单。",
        "每格一单，浮层显示时段、分类数量和单号。大量记录改用聚合柱。",
      ],
      candidates: [
        "先按岗位和阶段缩小范围，再核对个人申请。",
        [
          "岗位目录",
          "阶段筛选",
          volume === "large" || intent === "lookup" ? "候选人列表" : "候选人名片",
          "申请详情",
          f.start && "面试安排",
        ],
        "左侧切换岗位，主区列出申请。无排期时把侧栏空间还给列表。",
        "保留阶段和当前记录，退出档案后恢复列表位置。",
        "按岗位区分同名申请，关键条件与当前阶段置于姓名附近。",
      ],
      jobs: [
        "先选招聘岗位，再核对岗位下的申请构成。",
        ["岗位目录", "申请计数", "阶段分布", "候选人入口"],
        "左侧对齐岗位和人数，右侧比较申请阶段。无计划名额时避免推断完成率。",
        "逐岗位列出申请数量和查看候选人入口。",
        "岗位、申请人数和招聘目标要分清统计口径。",
      ],
      schedule: [
        "根据预约日期查看面试安排。核实资源与起止时间后再判断冲突。",
        ["日期选择器", "面试日程", f.end && f.interviewer && "资源占用条", "候选人资料"],
        "左侧按天查看日程，右侧对照团队安排。缺资源或结束时间时只列预约时刻。",
        "按日期切换面试清单，点开查看关联人和岗位。",
        "日期与时区始终可见，未排期的对象单列。",
      ],
      overview: [
        "对照同口径历史，再查看当前需要跟进的申请。",
        ["期间选择器", "指标微图", "历史趋势", "申请明细", f.start && "面试安排"],
        "左侧趋势与下方明细联动，右侧放可核实的比较项及后续任务。无有效基准时省略基准线。",
        "先看期间和所选指标，按日期查数，再查看相关申请。",
        "同周期指标共用一条摘要，团队历史与个人当前待办分别标明范围。",
      ],
    }[admin.entry];
    const [reason, items, wide, mobile, visual] = spec;
    return {
      title: moduleNames[template][admin.entry],
      reason,
      components: items.filter(Boolean),
      main: admin.composition.join("，"),
      wide,
      mobile,
      visual,
    };
  }

  // Only forward these presentation options. Never serialize a role, field value or business text in a URL.
  function exampleFor(layout, brief, read) {
    const { fields: f, intent, access, volume } = brief;
    let template = Object.hasOwn(templates, layout) ? layout : null;
    if (!template) {
      const matches = [
        f.order && !f.record &&
          (intent === "lookup" ||
            (intent === "triage" && f.time && f.stage) ||
            (intent === "browse" && f.product && hasHistory(f))) &&
          "commerce",
        f.station && f.alert && f.sequence && ["lookup", "triage"].includes(intent) && "production",
        f.candidate &&
          f.job &&
          f.stage &&
          (["lookup", "triage", "browse"].includes(intent) ||
            (intent === "schedule" && f.start) ||
            (intent === "analyze" && hasHistory(f))) &&
          "hiring",
      ].filter(Boolean);
      if (matches.length === 1) template = matches[0];
    }
    const parameters = {};
    if (!template) return { template, parameters };
    if (read || access !== "write" || (template !== "studio" && !f.stage))
      parameters.access = "read";
    if (template === "studio") {
      if (!canTime(f)) parameters.frames = "off";
      if (!f.music) parameters.music = "off";
      if (!f.rights) parameters.rights = "off";
      if (!f.lock) parameters.access = "read";
      if (!f.preview) parameters.preview = "off";
      if (volume === "large" || !f.preview) parameters.volume = "large";
    }
    if (template === "production") {
      if (!f.metric) parameters.metric = "off";
      else if (!hasHistory(f)) parameters.history = "off";
      if (!f.group) parameters.line = "fixed";
    }
    if (template === "hiring") {
      if (volume === "large") parameters.volume = "large";
      else if (intent === "lookup") parameters.view = "rows";
      if (!f.start) parameters.schedule = "off";
      else if (!(f.end && f.interviewer)) parameters.schedule = "view";
    }
    if (template === "commerce") {
      if (!f.product) parameters.product = "off";
      else if (!f.preview) parameters.preview = "off";
      if (!f.group) parameters.channel = "off";
      if (intent === "lookup") parameters.view = "orders";
    }
    return { template, parameters };
  }

  // Use the resolved layout, not the requested intent. A fallback must not reintroduce
  // features that require the missing data, or a mutation that the role cannot perform.
  function workspace(layout, brief, group, entry) {
    const { fields: f, intent, access, scope, volume } = brief;
    const owner = scope === "self" ? undefined : f.owner;
    const resource = group === f.group && !(layout === "timeline" && f.project && f.record) ? group : undefined;
    const large = volume === "large";
    const historical = hasHistory(f);
    const action = (read, write, review) => ({ read, write, review })[access];
    const region = (wide, ...items) => ({ components: items.filter(Boolean), wide });
    const filter = f.stage ? "阶段筛选" : owner ? "负责人筛选" : resource ? "分组筛选" : null;
    switch (layout) {
      case "space":
        return region(
          "左侧按坐标显示分区，右侧仅列当前区设备。无坐标的设备保留名称列表。" +
            (access === "read" ? "只读时对照实测与目标。" : "未选中时隐藏调节区。"),
          "空间分区图",
          "设备选择",
          "实测与目标",
          action("状态对照", "步进调节", "调节复核"),
        );
      case "allocation":
        return region(
          "左侧并列预算余额和科目，右侧对照当前分配与承诺下限。缺少来源流水时省略明细。" +
            (access === "read" ? "" : "无可用余额时关闭上调。"),
          "预算余额",
          "科目分配表",
          "承诺下限",
          action("额度对照", "分配试算", "差额复核"),
        );
      case "studio": {
        if (entry === "timeline")
          return region(
            "左侧按文稿定位，中央预览，右侧核对选中片段，下方轨道共用时间尺。无波形采样时只标真实区间。",
            "分镜预览",
            "帧刻度与游标",
            "轨道片段",
            "片段属性",
            f.lock && "轨道锁定",
          );
        if (entry === "music")
          return region(
            "左侧筛选曲目，中间列出时长与可用状态，右侧固定试听及目标版本。无授权或锁定依据时禁止应用。",
            "曲目检索",
            "音乐列表",
            "试听控制",
            f.rights && "授权状态",
            canTime(f) && "目标轨道",
          );
        return region(
          "左侧保留项目范围，主区按可用宽度切列。缺封面或批量核对时用紧凑列表，详情保留选中版本。",
          "项目检索",
          f.stage && "阶段筛选",
          !large && f.preview ? "封面网格" : "项目列表",
          "版本详情",
        );
      }
      case "production":
        return region(
          `左侧沿「${f.sequence}」放置工位，右侧固定所选「${f.station}」及告警依据。无读数显示未知，禁止插值成正常。`,
          "工位关系图",
          "告警队列",
          f.metric ? "设备读数" : "判定详情",
          historical && "采样趋势",
          f.stage && action("处置进度", "告警处理", "处置复核"),
        );
      case "commerce":
        return region(
          `左侧是「${f.metric}」历史和来源订单，右侧${f.product ? "按商品展示贡献" : group ? "展示分组构成" : "核对选中日期"}。无分母时隐藏比率，跨行重复订单按口径去重。`,
          "期间选择器",
          "指标趋势",
          group && "分组贡献",
          f.product && (f.preview ? "图文商品排行" : "商品排行"),
          f.stage ? action("来源订单", "履约操作表", "订单变更复核") : "来源订单",
        );
      case "hiring": {
        const calendar = f.start && f.end && f.interviewer;
        return region(
          `左侧按「${f.job}」切换范围，${f.start ? "下面列出面试日程，" : ""}中间按「${f.stage}」筛选，右侧放选中人的资料。未选择时把空间还给候选人${large ? "列表" : "卡片"}。`,
          "岗位目录",
          "阶段筛选",
          large ? "候选人列表" : "候选人名片",
          action("候选人资料", "阶段推进", "阶段变更复核"),
          calendar ? action("面试日程", "面试冲突校验", "排期复核") : f.start && "面试时间列表",
        );
      }
      case "trend":
        return region(
          group
            ? `左侧主图区展示「${f.metric}」，右侧按「${group}」拆解，下方联动来源。缺分组时改列所选日期的明细。`
            : `左侧按「${f.time}」画趋势，右侧列所选日期的来源。缺测处断线，缺来源时收起侧栏。`,
          "时间范围选择器",
          "趋势折线图",
          group && "分组横条图",
          "来源明细表",
        );
      case "ranking":
        return region(
          `左侧按「${group}」排列横条，右侧核对选中组的来源。缺值单列，只有一组时改为数值与明细并排。`,
          "排序切换",
          group === owner ? "负责人排行" : "分组横条图",
          "精确值列",
          "组内明细表",
          large && "分页器",
        );
      case "table": {
        const advancing = intent === "advance" && f.stage;
        return region(
          `左侧固定标识列，中间优先展开${advancing ? `「${f.stage}」及相关` : ""}核对字段，右侧显示选中行。无选中项或缺详情时收起侧栏。`,
          "检索栏",
          filter || (f.deadline && "截止日筛选"),
          "冻结列明细表",
          large ? "分页器" : "列显隐菜单",
          advancing ? action("阶段详情", "阶段选择器", "阶段变更复核") : "行详情栏",
        );
      }
      case "queue": {
        const priority = f.deadline || f.start;
        const evidence = f.thread
          ? "沟通时间线"
          : f.preview
            ? "对象预览"
            : f.metric
              ? "指标详情"
              : null;
        return region(
          `左侧${f.alert ? `按「${f.alert}」筛选，` : ""}${priority ? `按「${priority}」排序` : "列出检索结果"}，` +
          `中间核对当前记录${f.alert ? "及异常判定依据，缺依据就保留原始标记" : ""}，右侧显示${evidence || "补充字段"}。无补充信息时合并为两栏，短队列按内容收尾。`,
          "检索栏",
          f.alert && "异常筛选",
          f.deadline ? "到期队列" : f.start ? "预约队列" : "对象队列",
          filter,
          f.alert && "异常标记与判定依据",
          evidence,
          intent === "reply" ? "只读详情" : action("分组详情", "处理操作栏", "处理结果复核"),
        );
      }
      case "board":
        return region(
          `左侧按「${f.stage}」分列，列宽超过约 430 px 时可在右侧展开所选卡片。未选时按内容限宽，空列保留列头与空态。`,
          "阶段列头",
          "对象卡片",
          owner && "负责人筛选",
          f.deadline && "截止日标签",
          action("卡片详情", "阶段选择器", "阶段变更复核"),
        );
      case "calendar":
        return region(
          `左侧月历导航，中间按「${f.start || f.deadline}」标记日期，右侧列当天事项。缺日期的记录另列，空日保留日期切换。`,
          "迷你月历",
          f.start ? "预约日历" : "截止日历",
          resource ? "资源分行" : filter,
          "当天清单",
          action(null, "日期选择器", "日期变更复核"),
        );
      case "timeline":
        return region(
          `左侧固定${resource ? `「${resource}」` : "对象名称"}，中间对齐起止区间，右侧核对选中项。缺任一端点的记录另列，保留已知时间。`,
          "日期范围选择器",
          resource ? "资源行标题" : "对象行标题",
          "区间时间轴",
          resource ? "同资源重叠标记" : filter,
          action("区间详情", "起止时间选择器", "排期变更复核"),
        );
      case "map":
        return region(
          "左侧列候选对象，中间地图同步定位，右侧展示选中点详情。无坐标的记录留在列表，地图不可用时展开列表。",
          "文字检索栏",
          filter,
          large ? "分页候选列表" : "候选列表",
          "点位地图",
          "点位详情",
        );
      case "gallery":
        return region(
          "左侧按可用空间增加预览列，右侧放选中项与属性。缺图时保留名称和文字入口，无选中项时收起侧栏。",
          "文字检索栏",
          filter,
          large ? "按需加载网格" : "缩略图网格",
          "大图预览",
          "属性栏",
        );
      case "form":
        return region(
          `左侧分组导航，中间限制字段行宽，右侧显示${action("作用范围", "修改前后对照", "待复核变更和影响范围")}。无补充信息时收起侧栏，范围仍随对象显示。`,
          "分组导航",
          "作用范围摘要",
          action("只读字段组", "分组表单", "分组表单"),
          action(null, "字段校验提示", "变更复核面板"),
        );
      case "monitor":
        return region(
          `左侧按「${f.alert}」筛选对象，${historical ? `中间核对判定依据，右侧展示「${f.metric}」历史` : "右侧核对判定依据"}。无异常时收起详情，缺数据时单列未知项。`,
          "判定结果筛选",
          "异常对象列表",
          "判定详情",
          historical && "历史折线图",
          filter,
        );
      case "conversation":
        return region(
          `左侧检索会话，中间限制消息行宽${action("", "并在底部回复", "并在底部复核回复草稿")}，右侧展示当前对象资料。缺资料时收起侧栏，空会话保留返回入口。`,
          large ? "按需加载会话列表" : "会话列表",
          filter,
          "消息时间线",
          "对象资料栏",
          action(null, "回复编辑器", "回复草稿与复核"),
        );
    }
  }

  function normalize(input, projection) {
    const record = (x) => !!x && typeof x === "object" && !Array.isArray(x);
    const valid = (x) => typeof x === "string" && x.trim().length > 0;
    if (!record(input)) throw Error("请传入一个业务场景对象");
    const brief = {
      access: "read",
      scope: "permitted",
      volume: "normal",
      device: "desktop",
      fields: {},
      ...input,
    };
    const allowed = [
      "role",
      "entity",
      "goal",
      "intent",
      "fields",
      "access",
      "scope",
      "volume",
      "device",
      "theme",
      "projectMode",
      "designRequest",
      "revisionLevel",
      "designMode",
      "pageType",
      "style",
      "expression",
      "preferences",
      "compareLayouts",
      "emphasis",
      "frequency",
      "environment",
      "scene",
      "evidence",
      "selectionMode",
      "regions",
      "decisions",
      "component",
      "system",
    ];
    for (const key of Object.keys(brief))
      if (!allowed.includes(key)) throw Error("未知参数 " + key);
    for (const key of ["role", "entity", "goal"]) {
      if (!valid(brief[key])) throw Error("请填写 " + key);
      brief[key] = brief[key].trim();
    }
    const choices = {
      intent: Object.keys(intents),
      access: ["read", "write", "review"],
      scope: ["permitted", "self"],
      volume: ["normal", "large"],
      device: ["desktop", "mobile"],
    };
    for (const [key, values] of Object.entries(choices))
      if (!values.includes(brief[key])) throw Error(key + " 可选 " + values.join(", "));
    if ("projectMode" in brief && !["new", "redesign", "existing"].includes(brief.projectMode))
      throw Error("projectMode 可选 new, redesign, existing");
    if ("designRequest" in brief) {
      if (!valid(brief.designRequest)) throw Error("designRequest 需要非空改版要求");
      brief.designRequest = brief.designRequest.trim();
    }
    if (brief.projectMode === "new" && ("designRequest" in brief || "revisionLevel" in brief))
      throw Error("新项目无需 designRequest 或 revisionLevel");
    if ("theme" in brief && (!valid(brief.theme) || !Object.hasOwn(themeKit.themes, brief.theme)))
      throw Error("未知主题 " + brief.theme);
    if ("compareLayouts" in brief && typeof brief.compareLayouts !== "boolean")
      throw Error("compareLayouts 需要布尔值");
    if ("designMode" in brief && !modes.valid(brief.designMode)) throw Error("未知 designMode");
    if ("pageType" in brief && (!valid(brief.pageType)||!Object.hasOwn(modes.pageTypes, brief.pageType))) throw Error("未知 pageType");
    componentKit.validate(brief);
    if ("scene" in brief) {
      if (!scenes) throw Error("使用 scene 需要加载 scripts/scenes.js");
      scenes.validate(brief.scene, fields);
    }
    if (!record(brief.fields)) throw Error("fields 需要字段名映射");
    for (const [k, v] of Object.entries(brief.fields))
      if (!Object.hasOwn(fields, k) || !valid(v)) throw Error("字段映射无效 " + k);
    brief.fields = Object.fromEntries(Object.entries(brief.fields).map(([key, value]) => [key, value.trim()]));
    if (brief.selectionMode !== undefined && !["business","legacy"].includes(brief.selectionMode))
      throw Error("selectionMode 仅支持 business 或 legacy");
    if ("evidence" in brief) {
      if (!record(brief.evidence) || brief.selectionMode==="legacy") throw Error("evidence 需要业务证据对象及新版选型");
      projection.facts=library.discover(brief);
      const clean = projection.facts.fields;
      brief.fields = Object.fromEntries(Object.entries(clean).filter(([key,value])=>Object.hasOwn(fields,key)&&valid(value)));
    }
    return brief;
  }

  // Classify each region by the user's comparison task, independently of the palette.
  const pagePatterns = {
    space: [
      "空间与设备",
      "分区和设备共同标识当前对象，整个楼层的在线数不随选区改变。",
      "同排图示与控制区对齐，读数和目标值各有固定单位槽。",
      "切换分区核对设备归属，离线设备保留读数与采样时间，禁止下发。",
    ],
    allocation: [
      "总额与科目",
      "总额扣去各科目分配得到余额。明细筛选只影响当前科目。",
      "总额摘要与科目列表共享纵轴，各科目金额按位对齐，流水自然收尾。",
      "核对总额与各科目之和的差额，测试零余额、超额和科目切换。",
    ],
    queue: [
      "主从",
      "列表常显选中项和进入提示，详情标题重复对象标识。整批汇总单独标明范围。",
      "同排决策卡共用网格行，独立队列按内容收尾。窄屏先保留对象与下一步。",
      "切换两条记录，确认详情同步、批次总数不随选择改变。无结果收起旧详情。",
    ],
    table: [
      "逐行核对",
      "工具条与总计标明筛选范围，单条详情保留来源行的对象标识。",
      "列标题、主值与行操作按列对齐。长摘要允许换行，侧边统计按内容收尾。",
      "筛选后核对结果数，查看中间一行详情再返回，检查列宽和焦点。",
    ],
    comparison: [
      "指标比较",
      "同口径指标共享时间范围和单位。选中维度写进下游标题，全局对照保留独立范围。",
      "联排指标对齐主值和基准，同排图表共用边界。来源记录按实际条数排布。",
      "切换范围并核对明细，检查缺测和无数据时的比较基准。",
    ],
    ranking: [
      "分组核对",
      "排行标明统计范围，明细重复所选分组名。",
      "按分组名称、零线和数值列对齐。明细列表独立增长。",
      "切换首末组，核对分组值和来源记录。长名称不得挤掉金额。",
    ],
    board: [
      "阶段推进",
      "阶段名和数量固定在列首，详情复述所选对象及阶段。",
      "只对齐列头、计数和首卡起点，各列由自己的记录数和文案决定高度。",
      "对照空列、单卡和多卡列，核对各阶段计数、选中对象和可见操作。",
    ],
    time: [
      "时间定位",
      "当前日期或区间与明细标题对应，区分单项安排和全期汇总。",
      "按时间刻度对齐，时长决定区间跨度。并发项分道，旁边的清单独立排布。",
      "切换日期并核对区间端点、重叠与无安排时的详情。",
    ],
    monitor: [
      "异常定位",
      "在范围、异常来源和处置区重复对象标识及状态，区分当前读数与范围计数。",
      "相同量纲的读数按数值基线对齐，处置记录按时间自然增长。",
      "选择另一异常，检查判定依据同步。无异常和缺读数分开呈现。",
    ],
    gallery: [
      "资源选择",
      "资源名、选中标记和详情标题指向同一资源，区分预览与应用。",
      "同组预览统一画幅，固定标题和主操作起点，说明与属性按内容展开。",
      "切换资源再筛选，确认详情不串项。缺预览时保留可辨识的名称。",
    ],
    form: [
      "单项编辑",
      "标出编辑对象和生效范围，反馈贴近对应字段。",
      "同组字段按标签、输入槽和操作轴对齐，错误信息只撑开受影响的行。",
      "触发长错误再修正，检查焦点和提交区可达性。",
    ],
    map: [
      "空间定位",
      "点位和列表共享对象标识，标题标明地图范围与当前点位。",
      "按真实坐标定位，清单独立滚动。避免用清单长度拉伸地图。",
      "双向选择并缩放，检查选中项和缺坐标记录。",
    ],
    conversation: [
      "会话",
      "列表突出当前会话，消息与详情绑定同一对象，只读时隐藏输入区。",
      "对齐会话标题和工具条，消息气泡随内容增长。会话列表与消息区独立滚动。",
      "切换会话再返回，核对当前对象和阅读位置。",
    ],
    matrix: [
      "角色对照",
      "模块筛选联动矩阵标题。角色总权限和当前结果数分开标注。",
      "同一权限占一行，按角色固定列序。身份摘要和筛选栏保持自然高度。",
      "切换模块并筛选差异，核对标题、差异数和角色全局范围。",
    ],
    jobs: [
      "岗位与申请",
      "每个岗位分列招聘名额和申请人数，进入候选人页时保留岗位。",
      "同排岗位卡的标题与查看入口对齐，人员行按实际数量排列，不跨排统一高度。",
      "比较人数不同的岗位，点入候选人并核对岗位筛选和人数。",
    ],
    profiles: [
      "申请与档案",
      "姓名与应聘岗位共同标识当前申请。区分筛选结果与个人档案。",
      "同排卡片对齐身份、阶段和查看入口，经历按内容展开。旁边的全局信息独立收尾。",
      "切换阶段后打开档案，核对申请人、岗位与状态。关闭后定位到来源项。",
    ],
    dates: [
      "日期与清单",
      "选中日期与下方清单标题一致。只有日期时只展示事项归属。",
      "周列和日期格按日历对齐，清单随条数增长。没有结束时间不推算占用跨度。",
      "从有事项的日期切到空日，核对标题、数量和空状态。",
    ],
    track: [
      "剪辑轨道",
      "项目与版本常显，分镜、预览和属性指向同一选中片段。",
      "轨道共享帧刻度与游标，按片段持续时长定位。属性面板不参与轨道等高。",
      "首尾帧定位后切换片段，检查预览、属性和版本一致。",
    ],
    music: [
      "曲目与试听",
      "列表、播放器和当前版本分开标注，明确试听曲目与已应用曲目。",
      "曲名、时长和操作列固定，波形按时间展开。播放器按控制项自然收尾。",
      "筛选或切歌后核对播放器标题，试听不改变已应用版本。",
    ],
  };
  const routePatterns = {
    production: { monitor: "monitor", devices: "table", alerts: "table" },
    commerce: {
      overview: "comparison",
      products: "ranking",
      orders: "table",
      fulfillment: "comparison",
    },
    hiring: { overview: "comparison", jobs: "jobs", schedule: "time", candidates: "profiles" },
    studio: { projects: "gallery", timeline: "track", music: "music" },
  };
  function layoutReview(plan, resolved) {
    const { admin, layout, template, brief: b } = plan;
    const route = template && template + "." + admin.entry;
    let mode =
      resolved?.mode || routePatterns[template]?.[admin.entry] ||
      { trend: "comparison", calendar: "dates", timeline: "time" }[layout] ||
      layout;
    if (admin.reference) mode = admin.reference.page === "access" ? "matrix" : "table";
    if (route === "studio.projects" && (!b.fields.preview || b.volume === "large")) mode = "table";
    if (route === "hiring.candidates" && (b.intent === "lookup" || b.volume === "large"))
      mode = "table";
    if (route === "hiring.schedule" && !b.fields.end) mode = "dates";
    const [relation, defaultScope, alignment, check] = resolved
      ? [resolved.relation, resolved.scope, resolved.alignment, resolved.verify]
      : pagePatterns[mode];
    const scope =
      {
        "production.alerts": "报警行与处置详情复述报警和工位。区分筛选结果、当前产线和全厂。",
        "production.devices": "区分台账检索结果和单台设备。工位标识从来源行延续到设备详情。",
        "commerce.fulfillment":
          "分时统计注明范围。选中时段与订单清单标明各自口径，不把待办量当全部订单。",
        "hiring.candidates": "以申请和岗位共同标识当前对象，筛选范围与单人档案分开。",
        "hiring.schedule": "所选日期要对应当日面试，全部岗位待安排另组。",
        "studio.projects": "保持项目名与版本一起出现，区分当前项目、筛选记录及全部项目。",
        "studio.timeline": "版本、分镜、预览和属性指向同一片段，时间标记对应当前帧。",
      }[route] || defaultScope;
    let verify = check;
    if (mode === "queue" || mode === "conversation") {
      if (plan.permission !== "read") verify += "有草稿时按对象隔离。";
    }
    if (mode === "board" && plan.permission === "write") verify += "移项后核对两列计数。";
    if (route === "commerce.overview" && b.fields.group)
      verify += "单渠道时撤掉恒为 100% 的渠道构成图。";
    if (admin.reference?.page === "log")
      verify = "展开中间行后核对来源，收起后筛选、页码和焦点不丢失。";
    if (["table", "queue"].includes(mode) || plan.components.includes("分页器"))
      verify += "结果超过一屏时核对分页入口。筛选变化回首页，跨页保持金额列轴和详情归属，明确本页勾选与全部筛选结果的范围。";
    verify += mode === "form"
      ? "宽屏限制字段行长，有关联依据时在旁边对照。"
      : "侧栏展开和收起后测 1920、2560、3440 px，业务网格至少占可用宽度的 85%。";
    return { mode, relation, scope, alignment, verify };
  }

  // Reading order, grouping and typography are independent of palette selection.
  // Keep the resolved page and its permission checks authoritative.
  // Project preferences travel with the system, but a page-level trial only
  // overrides presentation for this plan. Free text is review evidence, not CSS.
  function chooseExpression(plan) {
    const { design, brief: b, pageLayout: { mode } } = plan;
    const prefs = { ...b.system?.preferences, ...b.preferences };
    for (const [name, entries] of Object.entries(prefs)) {
      if (Array.isArray(entries)) prefs[name] = [...new Set(entries.map(v => v.trim()))];
    }
    const avoid = prefs.avoidExpressions || [];
    if (avoid.includes(b.expression)) throw Error("expression 与项目 avoidExpressions 冲突");
    if (avoid.includes(prefs.preferredExpression)) {
      if (b.preferences?.preferredExpression) throw Error("preferredExpression 与项目 avoidExpressions 冲突");
      delete prefs.preferredExpression;
      plan.warnings.push("项目原定视觉语言已被排除，本页重新选择。");
    }
    if (prefs.preferredExpression === null) delete prefs.preferredExpression;
    if (prefs.brandMotif === null) delete prefs.brandMotif;
    else if (prefs.brandMotif) prefs.brandMotif = prefs.brandMotif.trim();
    if (Object.keys(prefs).length) design.system.preferences = prefs;
    else delete design.system.preferences;

    const specialized = {
      allocation: "finance", monitor: "instrument", shift: "instrument", space: "instrument",
      gallery: "editorial", conversation: "japanese", profiles: "nordic", board: "bauhaus",
      comparison: b.fields.currency ? "finance" : "data", ranking: "data",
      time: "instrument", dates: "airy", table: b.fields.currency ? "ledger" : "swiss",
      facility: "nordic", track: "instrument", jobs: "nordic", music: "editorial",
      queue: "productivity", form: "productivity", matrix: "productivity", assignment: "productivity",
    }[mode];
    const model=design.layoutStudy?.model;
    const reading=model&&model.relation.complete&&!b.system?.designLock
      ? direction.recommend(model).map(c=>c.key) : [];
    const choices = [...reading,specialized, "refined", "data", ...Object.keys(componentKit.expressions)];
    const key = b.expression || prefs.preferredExpression || choices.find(k => k && k !== "brand" && !avoid.includes(k));
    if (!key) throw Error("仅剩精品品牌可用，请显式指定 brand 或调整 avoidExpressions");
    const source = b.expression ? "page" : prefs.preferredExpression ? "project" : "recommended";
    design.expression = { key, source, ...componentKit.expressions[key] };
    if(model)design.visualDirection=direction.resolve(model,design);
    design.acceptance.quality = [
      "用同一批内容和浏览器缩放比例对照。缩小后指出最先注意到的区域，原尺寸复查字阶、分隔、图形重量及第一步。",
      "固定色板和控件，窄屏检查辅助数字、单位与长值，标题和图表不能压住操作。",
      ...[["references", "对照项目参考"], ["likes", "核对保留的细节"], ["dislikes", "检查是否重现排除项"]]
        .filter(([k]) => prefs[k]?.length).map(([k, label]) => label + " · " + prefs[k].join("、")),
    ];
  }

  // Geometry depends on the evidence on this surface. A date for a task is
  // not an observation, and a state flag is not a continuous measure.
  function chartPlan(plan, group, alternative) {
    const { brief: b, design, pageLayout: { mode } } = plan;
    const f = b.fields;
    const language = design.expression.key;
    const distinct = (...values) => values.every(v => v && !(b.scope === "self" && v === f.owner))
      && new Set(values).size === values.length;
    const none = fallback => ({
      kind: "none", title: "保留原始信息", fields: [], treatment: "standard", tokens: componentKit.chartTokens(language),
      geometry: "", axes: "", series: "", interaction: "", dense: "", fallback,
    });
    if (plan.admin.reference || (b.component && b.component.kind !== "chart"))
      return none("沿用当前入口与控件，不附加统计图。");
    if (b.component && design.reuse.items.some(i => i.id))
      return none("按当前组件的字段关系复用，保留同一组来源与选择。");
    const named = b.component && patterns.named(plan, b.component.kind, b.component.name);
    if (named && !named.enabled) return none(named.fallback);

    let encoding;
    const source = alternative || mode;
    const compare = ["comparison", "ranking", "metric", "analysis"].includes(source) || b.component;
    const sampled = ["monitor", "space", "events"].includes(source) || b.intent === "monitor";
    const withHistory = compare || source === "events" || (!alternative &&
      (["monitor", "space"].includes(mode) || design.cards.items.some(c => c.key === "integrated")));
    const commerce = !alternative && plan.template === "commerce" && !b.component;
    const fulfillment = commerce && plan.admin.entry === "fulfillment";
    if (fulfillment && distinct(f.time, f.stage, f.order))
      encoding = { category: f.time, series: f.stage, measure: f.order, aggregate: "countDistinct" };
    else if (commerce && plan.admin.entry === "products" && distinct(f.product, f.metric))
      encoding = { category: f.product, measure: f.metric };
    else if ((source === "allocation" || (alternative === "metric" && mode === "allocation")) &&
      distinct(f.group, f.allocated, f.committed, f.budget))
      encoding = { category: f.group, measure: f.allocated, reference: f.committed };
    else if (source === "routes" && distinct(f.origin, f.destination, f.load))
      encoding = { category: f.origin, destination: f.destination, measure: f.load };
    else if (source === "hub" && distinct(f.site, f.deadline, f.load))
      encoding = { category: f.deadline, scope: f.site, measure: f.load };
    else if (source === "facility" && distinct(f.zone, f.stage, f.resource))
      encoding = { category: f.zone, series: f.stage, measure: f.resource, aggregate: "countDistinct" };
    else if (withHistory && distinct(f.time, f.metric))
      encoding = { time: f.time, measure: f.metric, ...(compare && distinct(f.time, f.metric, group) && { series: group }) };
    else if (compare && distinct(group, f.metric))
      encoding = { category: group, measure: f.metric };
    if (!encoding) return none("缺少适用的可比维度或指标时只列原值与来源，保留当前业务操作。");

    const { time, category, measure, series, reference, aggregate, destination } = encoding;
    const kind = time ? "line" : reference || aggregate || destination || encoding.scope ? "distribution" : "bar";
    const treatment = time && sampled ? "sampled" : series || !time ? "grouped" : "standard";
    const useStyle = !design.style.inherited && design.expression.source === "recommended";
    const tokens = componentKit.chartTokens(language, treatment, useStyle ? design.style.key : undefined);
    const curve = tokens["chart-curve"] === "linear" ? "直线连接相邻实测点" : "连续量才用单调曲线，保留峰谷，离散值改用直线";
    const area = tokens["chart-area-opacity"] === "0" ? "省去面积填充" : "仅单一非负系列且零点可见时铺淡色面积";
    const highDensity = b.volume === "large" || b.device === "mobile";
    return {
      kind, title: time ? "趋势折线图" : kind === "bar" ? "分组横条图" : fulfillment ? "分时点阵" : "分布对照条",
      fields: Object.entries(encoding).filter(([k]) => k !== "aggregate").map(([, v]) => v),
      encoding, treatment, tokens,
      geometry: fulfillment ? "按实际时段分列，每格一单。密集时切换聚合柱并保留单号回查。" : time
        ? curve + "，" + area + "。仅标首尾、异常与当前点。"
        : "条宽占每组 " + tokens["chart-bar"] + "，剩余空间均分到两侧。负值反向，圆角限于远离零点的一端。",
      axes: fulfillment ? `按「${category}」对齐刻度与网格，时段内以「${measure}」去重计数。` : time
        ? `横轴按「${time}」真实间隔排布，纵轴标「${measure}」和单位。主刻度用细网格，保留首尾标签与基准线。`
        : `按「${category}」共用零点、刻度和浅网格，末端标「${measure}」${aggregate ? "去重数" : "原值与单位"}。`,
      series: series
        ? `「${series}」跨筛选保持图例顺序和颜色，${time ? "实线圆点与虚线方点" : "实底与斜纹"}配文字。系列过多时分面并统一尺度。`
        : reference ? `「${reference}」用刻线标在同组旁，分配与承诺金额分别标值。`
        : destination ? `与「${destination}」组成方向对，往返同尺，单向缺失保留位置。`
        : "一个可比系列直接标名，不填充无依据的对照序列。",
      interaction: "悬停只预览，点按或键盘锁定当前项，标题与来源同步。提示避让目标，Esc 取消锁定并恢复焦点。",
      fallback: "空结果撤去图形与旧选中项，单值只列精确值。缺失留空，异常以形状和文字标明，保留原值与核对入口。",
      dense: (highDensity ? "当前优先采用紧凑呈现。" : "空间不足时减刻度。") + (time
        ? "按像素分桶保留首尾、极值、缺测断点及异常，按时间回查原始值。"
        : fulfillment ? "时段轴局部横滚，同范围单据列表分页。"
        : "长标签留在名称列，超出一屏分页，跨页沿用同一量程。"),
    };
  }

  // One dominant decision. Titles describe areas, not a request for a new card
  // for every area. A fallback never grants an action or invents a missing field.
  function visualHierarchy(plan, primary, { object, axis, amount, due, group }, alternativeChart) {
    const { brief: b, design, permission, pageLayout: { mode } } = plan;
    const f = b.fields;
    const key = primary.key;
    const owner = b.scope === "self" ? undefined : f.owner;
    const allocation = mode === "allocation";
    const alertTrend = key === "events" && (alternativeChart
      ? alternativeChart.kind === "line" && { reason: "按所选对象查看观测，不更新整批统计。" }
      : design.cards.items.find(card => card.key === "integrated"));
    const data = {
      metric: ["main", [amount, f.currency, f.time, allocation && f.account, allocation && f.allocated], "口径缺失时只列来源，口径冲突时暂停合计。"],
      analysis: ["analysis", (alternativeChart || design.chart).fields, "单个观测值列原值，缺分组时收回系列与图例。"],
      events: ["status", [f.alert, object, f.sequence, due], "无异常时收回强调，缺判定依据时保留原始标记。"],
      process: ["status", [f.stage, object, f.customer, f.job, due], "阶段缺失时回到对象清单，未知阶段单列。"],
      tasks: ["object", [object, due, f.end, f.resource, f.dependency], "起止时刻不全时只列已知信息，空队列清空选中项。"],
      spatial: ["object", [f.building, f.floor, f.zone, f.room, f.position, f.site, f.origin, f.destination, f.resource, object, f.geo],
        f.geo ? "位置不全的对象保留列表入口，缺坐标时收起地图。" : "缺少位置时保留对象清单和已知归属。"],
      objects: [alternativeChart || mode === "gallery" ? "object" : "plain", [object, f.stage, f.preview, f.thread, f.version, owner],
        "无结果时关闭旧详情，保留范围与可用入口。"],
    };
    const [role, labels, fallback] = data[key];
    const regions = [];
    const add = (role, title, fields, action, fallback, material = "flat") => {
      regions.push({
        role, title, fields: [...new Set(fields.filter(Boolean))], action, fallback, material,
        emphasis: regions.length === 0 ? "primary" : role === "plain" ? "context" : "secondary",
      });
    };
    const mainTitle = key === "objects" && !alternativeChart ? plan.title : primary.focus;
    const material = alternativeChart ? (["metric", "events"].includes(key) ? "feature" : "flat") : design.material.key;
    add(role, mainTitle, labels, primary.entry, fallback, material);
    if (key === "metric" && allocation) {
      add("analysis", "科目分配", [f.group, f.allocated, f.committed], "按科目核对分配与余额。", "总额为零时只列金额。");
    } else if (key === "metric" && f.metric && axis) {
      add("analysis", "来源对比", [f.metric, axis, group], "选中分组或时段，核对同范围明细。", data.analysis[2]);
    }
    if (key === "metric" || key === "analysis") {
      if (object) add("plain", "来源记录", [object, group], "按原范围回查来源，返回保留当前筛选。", "缺少明细时标明汇总范围。");
    } else if (["process", "events", "tasks", "spatial"].includes(key) || (alternativeChart && key === "objects")) {
      const details = [object, f.thread, owner, f.stage, f.preview, f.capacity, f.available, f.load, f.forecast,
        alternativeChart && due, alternativeChart && group, alternativeChart && f.alert,
        f.sourceResource, f.setting, !alertTrend && f.metric, !alertTrend && f.time];
      if (details.some(field => field && !labels.includes(field)))
        add("object", "当前对象", details, "选中对象后同步标识和可核对字段，整批统计保留原范围。", "没有选择时收回详情。");
      if (alertTrend) add("analysis", "关联趋势", [f.metric, f.time], alertTrend.reason, "缺失观测值保留断点。");
    } else if (mode === "conversation" && plan.components.includes("执行步骤")) {
      const evidence = design.reuse.items.filter(item => ["prism-steps", "prism-receipt"].includes(item.id));
      add("object", "执行明细", evidence.flatMap(item => Object.values(item.bindings)),
        "按运行批次核对步骤状态和已有回执。", "缺少回执时不推断调用结果。");
    }
    if (permission !== "read") {
      const target = allocation ? [f.account, f.group, f.allocated] : [object, f.stage, f.resource, f.sourceResource];
      add("action", permission === "review" ? "变更复核" : "当前操作", target, plan.action, "没有授权或接口时撤去修改入口。");
    }
    // Cards are attached to their owners. No secondary surface repeats the feature fill.
    const cards = alternativeChart ? [] : design.cards.items;
    for (const [i, card] of cards.entries()) {
      const target = i === 0 ? regions[0] : regions.find(r => r.role === (card.key === "integrated" ? "analysis" : "plain")) || regions[0];
      (target.cards ||= []).push(card.key);
    }
    return { primary: regions[0], regions, compact: regions.map(r => r.title) };
  }

  // Recompose the candidate from the same fields and authority. Do not reuse a
  // headline chart or feature card just because the original page had one.
  function layoutAlternative(plan, candidate, bindings) {
    const { permission, brief: { fields: f, volume } } = plan;
    const { key } = candidate;
    const large = volume === "large";
    const chart = chartPlan(plan, bindings.group, key);
    const hierarchy = visualHierarchy(plan, candidate, bindings, chart);
    const { regions, compact } = hierarchy;
    const lead = {
      metric: ["重点指标卡", "口径与单位"],
      analysis: [chart.kind === "line" ? "时间范围选择器" : "排序切换", chart.title, "精确值列"],
      events: ["异常筛选", "告警队列", "异常标记与判定依据"],
      process: large ? ["阶段筛选", "冻结列明细表"] : ["阶段列头", "对象卡片"],
      tasks: bindings.due ? ["日期筛选", f.deadline ? "到期队列" : "预约队列"] : ["检索栏", "对象队列"],
      spatial: ["位置索引", "地图点位", "缺坐标清单"],
      objects: ["检索栏", "冻结列明细表"],
    };
    for (const region of regions) {
      if (region === hierarchy.primary) region.components = lead[key];
      else if (region.role === "action") region.components = [permission === "review" ? "变更复核" : "操作栏", "结果反馈"];
      else if (region.role === "analysis") region.components = chart.kind === "none" ? ["原值列表"] : [chart.title];
      else region.components = [region.role === "plain" ? "来源明细表" : "对象详情"];
    }
    if (large || plan.components.includes("分页器")) {
      const list = regions.find(r => r.role === "plain") || hierarchy.primary;
      list.components.push("分页器");
    }
    const paired = !["metric", "analysis"].includes(key) && regions[1]?.role === "object";
    const desktop = paired ? [compact.slice(0, 2), ...compact.slice(2).map(title => [title])] : compact.map(title => [title]);
    const path = [...regions.map(r => r.action), "返回时恢复当前筛选、选中项与阅读位置。"];
    return { ...candidate, hierarchy, desktop, components: regions.flatMap(r => r.components), path, chart, permission };
  }

  function arrangePage(plan, group, revision) {
    const { brief: b, design, pageLayout: { mode, relation }, permission } = plan;
    const f = b.fields;
    chooseExpression(plan);
    design.chart = chartPlan(plan, group);
    // A requested control keeps its host container and existing material recipe.
    if (b.component) return;

    const candidates = new Map();
    const offer = (key, focus, structure, entry) => candidates.set(key, { key, focus, structure, entry });
    const object = f.record || f.project || f.customer || f.station || f.resource || f.order || f.run || f.candidate;
    const id = object || b.entity;
    const axis = (["comparison", "ranking"].includes(mode) && design.chart.encoding?.category) ||
      [f.time, group].find(value => value && value !== f.metric);
    const amount = mode === "allocation" ? f.budget : f.metric;
    const due = f.deadline || f.start;
    const spatial = ["space", "facility", "hub", "routes", "map"].includes(mode);
    const task = ["time", "dates", "queue", "assignment", "shift"].includes(mode);
    const analysis = ["comparison", "ranking"].includes(mode);
    const process = ["board", "jobs", "profiles"].includes(mode) || (b.intent === "advance" && f.stage);
    const priority = spatial ? "spatial"
      : f.alert && ["monitor", "shift", "queue"].includes(mode) ? "events"
      : task ? "tasks"
      : process ? "process"
      : mode === "allocation" || (analysis && design.emphasis.key === "feature" && !design.chart.encoding?.aggregate) ? "metric"
      : analysis ? "analysis" : "objects";
    if (!plan.admin.reference) {
      if (amount) offer("metric", "核心指标", "单一主值与口径，来源紧随其后", `核对「${amount}」的范围和依据`);
      if (plan.template === "commerce" && plan.admin.entry === "fulfillment" && design.chart.encoding?.aggregate)
        offer("analysis", "数据分析", "分时点阵与订单队列", `按「${f.time}」核对「${f.stage}」分布并定位「${f.order}」`);
      else if (f.metric && axis)
        offer("analysis", "数据分析", "主图与同范围明细共用筛选", `按「${axis}」比较「${f.metric}」并定位来源`);
      if (f.alert) offer("events", "异常事件", mode === "monitor" && f.sequence && f.station
        ? "工位关系与选中设备详情" : "异常清单与所选事件详情", `按「${f.alert}」先找需核实的「${id}」`);
      if (f.stage) offer("process", "业务流程", b.volume === "large" ? "阶段分组与分页明细" : "阶段分栏与对象进度",
        `沿「${f.stage}」定位当前「${id}」`);
      if (due || task) offer("tasks", "工作任务", task ? relation : "按日期组织的待办与事项详情",
        due ? `按「${due}」核对下一项` : `在当前范围选择「${id}」`);
      if (spatial || f.geo) offer("spatial", "空间关系", spatial ? relation : "位置分布与对象索引",
        spatial ? `在「${relation}」内定位「${id}」` : `按「${f.geo}」查找「${id}」`);
    }
    const primaryKey = candidates.has(priority) ? priority : "objects";
    offer("objects", "对象管理", primaryKey === "objects" ? relation : "可检索的对象列表与选中详情",
      `核对「${plan.admin.reference ? b.entity : id}」与关联信息`);
    const primary = candidates.get(primaryKey);
    const scene = design.scene;
    if (scene?.parts) {
      primary.focus = scene.title;
      primary.structure = scene.parts.join(" → ");
      primary.entry = b.goal;
    }
    const bindings = { object, axis, amount, due, group };
    const alternatives = (b.compareLayouts ?? revision?.deep)&&!b.system?.designLock&&(!revision||revision.deep) ? [...candidates.values()].filter(c => c !== primary)
      .map(candidate => layoutAlternative(plan, candidate, bindings)) : [];
    design.composition = { primary, alternatives };

    // Roles describe ownership, not the number or appearance of card shells.
    const roles = [];
    const role = (key, name, use) => roles.push({ key, name, use });
    if (primaryKey === "metric") role("main", "主卡片", `只突出「${amount}」，附口径与单位`);
    if (analysis && axis && design.chart.encoding) role("analysis", "分析卡片",
      `「${axis}」与「${design.chart.encoding.measure}」共用图例和筛选`);
    if (["gallery", "profiles", "board", "queue", "facility", "space", "hub"].includes(mode))
      role("object", "对象卡片", `以「${id}」标识当前项，详情复述标识`);
    if (primaryKey === "events" || primaryKey === "process")
      role("status", "状态卡片", `「${primaryKey === "events" ? f.alert : f.stage}」紧邻对象并保留文字`);
    if (permission !== "read") role("action", "操作卡片", permission === "review"
      ? "复核区列出作用对象和待确认差异" : "授权动作紧跟作用对象，结果就地反馈");
    role("plain", "无边框信息区", roles.length ? "范围、单位和来源随主区平铺" : "沿用原有列轴与分隔，省去卡片外壳");
    design.cards.roles = roles;
    design.hierarchy = visualHierarchy(plan, primary, bindings);
    if (scene?.parts) {
      const main = design.hierarchy.primary;
      main.fields = [...new Set([...scene.evidence.map(k => f[k]), ...main.fields])];
      main.fallback = scene.fallback || main.fallback;
    }
    design.acceptance.distinction = [
      `遮住品牌和标题，能否从「${primary.structure}」识别业务关系？`,
      `去色、静止、不悬停，能否直接完成第一步「${primary.entry}」？`,
      "撤掉重复卡片后，保留哪些独立范围或操作？同色对照上一版，指出首屏结构与任务路径的差异。",
    ];
  }

  // Compare observations from rendered pages. Avoid leaking record contents into diagnostics.
  function reviewVariants(samples) {
    if (!Array.isArray(samples) || samples.length < 2) throw Error("至少提供两个方案");
    const nonempty = value => typeof value === "string" && value.trim().length > 0;
    const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
    const serialize = value => JSON.stringify(value, (_, v) => object(v)
      ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
    const issues = [];
    const seen = [];
    const labels = ["name", "focus", "structure", "entry"];
    let base;
    samples.forEach((s, i) => {
      if (!object(s) || !labels.every(key => nonempty(s[key]))
        || !(nonempty(s.palette) || (object(s.palette) && Object.keys(s.palette).length))
        || !Array.isArray(s.records) || !s.records.every(object) || !object(s.state)
        || !Array.isArray(s.actions) || !s.actions.length || !s.actions.every(nonempty)
        || new Set(s.actions.map(a => a.trim())).size !== s.actions.length)
        throw Error(`第 ${i + 1} 个方案需要名称、焦点、结构、首步、色板、记录、共享状态与唯一操作标识`);
      const view = Object.fromEntries(labels.map(k => [k, s[k].trim()]));
      view.sample=s;
      const current = {
        色板: serialize(s.palette), 业务数据: JSON.stringify(s.records.map(serialize).sort()),
        功能: JSON.stringify([...s.actions].sort()), 共享状态: serialize(s.state),
      };
      base ||= current;
      for (const key of Object.keys(current))
        if (current[key] !== base[key]) issues.push(`${view.name} 与 ${seen[0].name} 的${key}不一致`);
      for (const other of seen) {
        if (other.name === view.name) throw Error("方案名称需唯一");
        const check=similarity?.compare(other.sample,s);
        if (check?.comparable ? check.nearDuplicate :
          other.structure === view.structure || (other.focus === view.focus && other.entry === view.entry))
          issues.push(`${other.name} 与 ${view.name} 可能同质化，请复核主体结构和首要任务路径`);
      }
      seen.push(view);
    });
    return { pass: !issues.length, issues };
  }

  function choosePalette(brief, template) {
    const palette = themeKit.recommend(brief, template);
    // Only an explicit viewing environment can redirect a new project's
    // automatic recommendation. Later pages retain the selected host palette.
    if (!brief.environment || brief.theme || !["new", "redesign"].includes(brief.projectMode)) return palette;
    // A control room can be day lit. Preserve the day palettes for airside and robot operations.
    if (brief.environment === "control" && ["flight","robot"].includes(palette.key)) return palette;
    const target = brief.environment === "office" ? "light" : "dark";
    if (palette.mode === target) return palette;
    const key = { office: "stats", editing: "commerce", control: "production", night: "glass", living: "glass" }[brief.environment];
    const { name, mode, colors, usage } = themeKit.themes[key];
    return {
      key, name, mode, colors, source: "environment",
      usage: `原推荐「${palette.name}」与指定的${target === "dark" ? "暗色" : "明亮"}环境不匹配。采用「${name}」保留业务结构。${usage}`,
    };
  }

  // Save only the approved visual system. No business fields, examples,
  // filters, access rules or temporary page trials become project defaults.
  function lockProject(plan, notes = {}) {
    if (plan.palette.provisional) throw Error("请先确认项目色板再锁定");
    const system = JSON.parse(JSON.stringify(plan.design.system));
    if (system.designLock) throw Error("请先解除原项目锁定");
    system.preferences = {...system.preferences,designMode:system.preferences?.designMode || "modern"};
    if (!system.preferences.preferredExpression && !plan.brief.expression)
      system.preferences.preferredExpression = plan.design.expression.key;
    system.designLock = {
      navigation:"保留原导航分组、入口与当前位置",
      layout:"沿用对应页面骨架和主操作位置",
      type:"沿用已确认的字体、字号与数字对齐",
      surfaces:"继承项目边框、圆角、阴影和表面层次",
      density:plan.design.interaction.density,
      components:"沿用项目组件库中的表格、分页、筛选、表单与弹框",
      ...notes, style:plan.design.style.key
    };
    componentKit.validate({system});
    return system;
  }

  // The component pass still needs the original renderer family to find
  // usable children. The task study controls the page the host implements.
  function applyStudy(plan) {
    const {design,brief:b}=plan;
    const study=design.layoutStudy;
    if(!study||!study.shortlist.length)return;
    const {model,shortlist}=study;
    const {relation,labels}=model;
    const primary=shortlist[0];
    const generic=plan.layout==="table"&&!plan.template&&!plan.admin.reference&&
      !design.scene?.fallback&&!b.scene?.action&&(!design.scene?.parts||design.scene.action==="compare");
    const source=design.library.automatic.find(r=>r.key===study.origin);
    // Do not turn a secondary switchable view into a different page or
    // replace an authoritative workflow with a generic custom layout.
    const secondary=["view","task"].includes(model.source);
    const promote=generic&&!secondary&&(model.source==="page"||source);
    study.applied=!!promote;
    function variant(c){
      const regions=c.regions.map(r=>({
        ...r,fields:r.fields.map(k=>labels[k]),action:r.key==="decision"?c.entry:c.linkage,
        fallback:relation.fallback,components:[r.title],material:"flat"
      }));
      const name=k=>regions.find(r=>r.key===k).title;
      const hierarchy={primary:regions.find(r=>r.emphasis==="primary"),regions,compact:c.compact.map(name)};
      return {...c,hierarchy,components:regions.map(r=>r.title),desktop:c.desktop.map(row=>row.map(name)),chart:{kind:"none"}};
    }
    if(!promote){
      const native={gallery:"identify",board:"transition",queue:"triage",grouped:"group",
        picking:"dimension",history:"trace",ledger:"compare"}[design.scene?.layout];
      if(!secondary&&native===relation.kind&&!b.scene?.action&&!design.scene?.fallback)
        design.composition.alternatives=shortlist.slice(1).map(variant);
      return;
    }
    const chosen=variant(primary);
    design.composition={primary:chosen,alternatives:shortlist.slice(1).map(variant)};
    design.hierarchy=chosen.hierarchy;
    design.component.structure=primary.structure;
    design.component.compact=primary.mobile;
    const parts=chosen.components;
    plan.admin.composition=parts;
    plan.main=primary.structure;
    plan.reason=relation.check+" "+primary.why;
    plan.title=relation.title;
    plan.mobile=primary.mobile+"。返回时恢复当前对象和焦点。";
    plan.wide=primary.structure+"。"+primary.linkage;
    const inherited=plan.components.filter(name=>!design.scene?.parts?.includes(name));
    plan.components=[...new Set([...parts,...inherited])];
    const structure=relation.kind+"-"+primary.key;
    if(relation.kind!=="compare"||primary.key!=="inline"){
      plan.rendererFamily=plan.layout;
      plan.layout=relation.kind;
      plan.pageLayout.rendererFamily=plan.pageLayout.mode;
      plan.pageLayout.mode=relation.kind;
    }
    Object.assign(plan.pageLayout,{structure,relation:relation.title,alignment:relation.check});
    plan.pageLayout.verify=relation.fallback+" "+primary.linkage+" "+plan.pageLayout.verify;
    if(design.scene){
      const scene=design.scene;
      scene.rendererFamily=scene.layout;
      scene.layout=structure;
      scene.title=relation.title;
      scene.reason=plan.reason;
      scene.parts=parts;
      scene.align=relation.check;
      scene.wide=plan.wide;
      scene.evidence=model.judgment;
      scene.checks=[relation.fallback,primary.linkage];
      scene.action=relation.kind;
      scene.candidates=shortlist.map(c=>({action:relation.kind,layout:relation.kind+"-"+c.key,
        supported:true,selected:c===primary,reason:c.why,evidence:model.judgment}));
    }
    design.acceptance.distinction=[
      "去掉标题和品牌后，核对"+relation.title+"是否仍可识别。",relation.check,primary.linkage
    ];
  }
  // Keep the original, versioned decision schema for structured 1.x integrations.
  function design(brief, vision) {
    const engine=typeof module!=="undefined"&&module.exports ? require("./design.js") : globalThis.OrbitDesign;
    return engine.design(brief, vision);
  }
  function compose(input) {
    const routes=typeof module!=="undefined"&&module.exports?require("./regional-match"):globalThis.OrbitRegional;
    const schema=routes?.route(input);
    if(schema?.design)return design(input,schema.vision?input.vision:undefined);
    const projection={};
    const brief = normalize(input,projection);
    const revision = (brief.designRequest || "revisionLevel" in brief || brief.projectMode === "redesign")
      ? revisionKit.resolveRevision(brief.designRequest || "重新设计", brief) : null;
    if (revision && (!brief.projectMode || !revision.deep)) brief.projectMode = "existing";
    const lock = brief.system?.designLock;
    if (lock) {
      brief.projectMode = "existing";
      brief.style = lock.style;
      delete brief.theme;
      delete brief.preferences;
    }
    const { entity, intent, fields: f, access, scope, volume, device } = brief;
    const fixed=!!lock||!!(revision&&!revision.deep);
    const taskStudy=library.pageStudy?.(brief,projection.facts,{fixed});
    const decision = patterns.decide(brief);
    const warnings = decision.warnings;
    // Keep specialised workflows, permissions and local edits authoritative.
    // A generic lookup may still be a visual search or a work queue.
    const eligible = !brief.component && !lock && (!revision || revision.deep) &&
      !decision.layout && !decision.fallback && !decision.limited &&
      ["lookup", "advance", "browse", "triage", "analyze"].includes(intent) &&
      !(f.project || f.run || (f.candidate && f.job) || (f.station && f.sequence) ||
        (f.order && !f.record && !brief.scene));
    const scene = eligible && !/^(角色|角色权限|角色与权限|权限矩阵|roles?|role permissions)$/i.test(entity)
      ? scenes?.decide(brief) : null;
    const tasks = f.dependency || f.checklist || f.workCalendar || (f.project && f.record);
    const unidentified = tasks && ["advance", "schedule"].includes(intent) &&
      (!f.project || !f.record || f.project === f.record ||
        (scope === "self" && [f.project, f.record].includes(f.owner)));
    const group = (intent === "analyze" && f.order && !f.record ? [f.group] : [f.group, f.stage, f.owner]).find(
      (name) => name && !(scope === "self" && f.owner === name) &&
        !(intent === "analyze" && (name === f.metric || name === f.time)),
    );
    let layout, reason;
    function use(key, why) {
      layout = key;
      reason = why;
    }
    function fallback(missing) {
      warnings.push(missing);
      use("table", "保留可核对的「" + entity + "」，数据齐备后再启用专用视图。");
    }
    if (decision.layout) use(decision.layout, decision.reason);
    else if (decision.fallback) fallback(decision.fallback);
    else if (unidentified) fallback("缺少独立的项目和任务标识，保留当前范围的清单，暂停跨页关联与改期。");
    else if (
      f.project &&
      f.version &&
      (f.music || f.fps || (f.track && f.frame)) &&
      ["lookup", "browse", "edit"].includes(intent)
    ) {
      use(
        "studio",
        "以「" + f.project + "」与「" + f.version + "」共同定位，跨模块保留选中版本和未保存内容。",
      );
      if (intent === "edit" && !canTime(f))
        warnings.push("缺少轨道、起始帧、帧数或帧率，退回项目版本，禁止伪造可编辑时间轴。");
      if (!f.lock) warnings.push("未确认轨道锁定状态，只开放查看。");
      if (intent === "browse" && !f.music) warnings.push("缺少音轨资源标识，保留项目列表。");
      if (f.music && (!f.rights || !canTime(f)))
        warnings.push("缺少商用授权依据或目标轨道，只允许浏览可用曲目。");
    } else
      switch (intent) {
        case "analyze":
          if (f.order && !f.record && hasHistory(f)) {
            use(
              "commerce",
              `以「${f.time}」划定期间，汇总「${f.metric}」，用「${f.order}」回查每笔来源。`,
            );
          } else if (hasHistory(f))
            use("trend", "可按「" + f.time + "」观察「" + f.metric + "」的变化。");
          else if (f.metric && group) {
            use("ranking", "按「" + group + "」比较「" + f.metric + "」，当前快照也可使用。");
            warnings.push("没有可比的历史观测，省略趋势和环比。");
          } else
            fallback(
              f.metric
                ? "缺少历史或分组依据，只能展示有口径的当前值。"
                : "未确认指标算法，省略汇总和变化率。",
            );
          break;
        case "lookup":
          use("table", "跨记录比较需要稳定的列位置和可恢复的筛选条件。");
          break;
        case "triage":
          use(
            "queue",
            f.deadline
              ? "按「" + f.deadline + "」定位最紧迫的记录，反复处理时保留列表位置。"
              : f.start
                ? "按「" + f.start + "」定位下一项，未排期的对象单列。"
                : "连续处理依赖上下文，保留列表与详情的关联。",
          );
          break;
        case "advance":
          if (f.candidate && f.job && f.stage) {
            use(
              "hiring",
              `同一「${f.candidate}」可能投递多个岗位。先按「${f.job}」定位申请，再按「${f.stage}」决定下一步。`,
            );
            if (f.start && !(f.end && f.interviewer))
              warnings.push("缺少结束时间或面试资源，保留时间列表，无法判断冲突。");
          } else if (f.stage && volume !== "large")
            use("board", "「" + f.stage + "」决定下一步，分列便于发现积压。");
          else if (f.stage)
            use("table", "高记录量下先按「" + f.stage + "」过滤，避免每列独立翻页。");
          else fallback("缺少明确的阶段定义，不能推断流转顺序。");
          break;
        case "schedule":
          if (f.start && f.end && f.start !== f.end)
            use("timeline", "「" + f.start + "」和「" + f.end + "」能确定占用区间。");
          else if (f.start || f.deadline) {
            use("calendar", "按「" + (f.start || f.deadline) + "」定位日期。");
            warnings.push("仅展示时间点，区间冲突需要起止时间。");
          } else fallback("没有排期字段，历史时间不能替代预约时间。");
          break;
        case "monitor":
          if (f.alert && f.station && f.sequence) {
            use("production", `用「${f.alert}」找异常，以「${f.station}」串联工位、读数与告警。`);
          } else if (f.alert) {
            use("monitor", "「" + f.alert + "」可以判定哪些对象需要优先查看。");
            if (f.station && !f.sequence)
              warnings.push("缺少工艺顺序，按设备列出异常，不绘制工位连接。");
          } else if (hasHistory(f)) {
            use("trend", "先观察「" + f.metric + "」的历史变化。");
            warnings.push("未提供异常判定，避免虚构告警阈值。");
          } else fallback("缺少异常规则与完整历史，不能判断健康度。");
          break;
        case "reply":
          if (f.thread) use("conversation", "处理依赖「" + f.thread + "」中的前后消息。");
          else {
            use("queue", "逐项查看已有记录。");
            warnings.push("缺少会话记录，不展示消息流和回复框。");
          }
          break;
        case "browse":
          if (f.preview) use("gallery", "「" + f.preview + "」能帮助辨认对象。");
          else fallback("没有可靠预览，优先名称和属性。");
          break;
        case "locate":
          if (f.geo) use("map", "「" + f.geo + "」支持按位置比较候选对象。");
          else fallback("未提供可用坐标，避免虚构点位。");
          break;
        case "edit":
          if (f.budget && f.allocated && f.committed && f.group && group === f.group) {
            use(
              "allocation",
              `按「${f.group}」核对「${f.allocated}」，以「${f.budget}」和「${f.committed}」约束范围。`,
            );
            break;
          }
          if (f.zone && f.geo && f.station && f.setting && f.metric) {
            use(
              "space",
              `按「${f.geo}」定位「${f.zone}」，在「${f.station}」对照「${f.metric}」与「${f.setting}」。`,
            );
            break;
          }
          if (f.zone || f.setting)
            warnings.push(
              "分区、坐标、设备标识、实测或目标不完整。用设备列表核对，省略空间热区和远程调节。",
            );
          if (f.budget || f.allocated || f.committed)
            warnings.push("总额、科目、已分配额或承诺下限不完整。只核对原值，不推算可调整区间。");
          use("form", "一次只核对一个" + entity + "，作用范围与字段约束优先。");
          break;
      }
    if (scene) {
      use(scene.family, scene.reason);
      if (scene.fallback) warnings.push(scene.fallback);
    }
    const [title, main, mobile] = layouts[layout];
    const support = [];
    if (layout === "production") {
      if (f.group) support.push(`切换「${f.group}」时同步设备、读数与告警`);
      if (hasHistory(f))
        support.push(`按「${f.time}」查看「${f.metric}」历史，不跨设备合并量纲`);
      if (f.stage) support.push("确认只记录接手，设备恢复必须有独立状态证据");
    }
    if (layout === "commerce") {
      if (group) support.push(`「${group}」与期间条件传到每一笔订单和导出结果`);
      if (f.product) support.push(`按「${f.product}」查看贡献，跨商品订单须有行级金额`);
      if (f.stage) support.push(`「${f.stage}」与支付状态分别呈现`);
    }
    if (layout === "hiring") {
      support.push("岗位计数与阶段筛选使用同一批申请，区分申请数与去重人数");
      if (f.start && f.end && f.interviewer)
        support.push(`按「${f.interviewer}」检查起止区间，避免跨岗位撞期`);
    }
    if (layout === "space")
      support.push(
        "同一设备的目标和回报分开。缺设备在线状态、允许区间、单位、步长或权限时，只展示可核实的值",
      );
    if (layout === "allocation")
      support.push(
        "按同一账期和币种验算。可分配上限为总额减去其他科目分配，下限为本科目承诺额。约束冲突时停止调整并显示差额",
      );
    if (layout === "trend" && group) support.push("按「" + group + "」拆解所选范围");
    if (["calendar", "timeline"].includes(layout) && f.group && group === f.group && !tasks)
      support.push("以「" + f.group + "」分行，对照同一资源的安排");
    if (["trend", "ranking"].includes(layout)) support.push("沿用筛选条件核对来源记录");
    if (layout === "monitor" && hasHistory(f))
      support.push("异常旁附同一对象的「" + f.metric + "」历史");
    if (
      ["queue", "table", "board", "calendar", "timeline", "conversation", "monitor"].includes(
        layout,
      )
    ) {
      if (f.owner && scope !== "self") support.push("按「" + f.owner + "」筛选");
      if (f.deadline && !["calendar", "timeline"].includes(layout))
        support.push("显示「" + f.deadline + "」");
      if (f.stage && layout !== "board") support.push("按「" + f.stage + "」缩小范围");
    }
    if (layout === "gallery") support.push("保留文字检索和无预览条目的入口");
    if (layout === "map") support.push("列表保留无坐标记录，可按名称或已有地址检索");
    if (volume === "large" && layout !== "form")
      support.push("先缩小范围，按需加载。跨页合计需独立聚合");
    const read =
      decision.limited || access === "read" || !!scene?.fallback || (!decision.layout && unidentified) ||
      (layout === "form" && !!(f.zone || f.setting || f.budget || f.allocated || f.committed)) ||
      (layout === "studio" &&
        (!f.lock || !canTime(f) || (intent === "browse" && !(f.rights && f.music)))) ||
      (intent === "reply" && !f.thread) ||
      (intent === "advance" && !f.stage) ||
      (["production", "commerce"].includes(layout) && !f.stage) ||
      (intent === "schedule" && layout === "table");
    const action =
      (scope === "self" ? "服务端限定本人范围，列表、详情和统计一致。" : "") +
      (read
        ? "只读，保留查看和定位，隐藏修改入口"
        : access === "review"
          ? "提交前复核对象、变更和影响范围，避免拖拽直接生效"
          : "仅呈现已授权且有接口的动作，成功后同步列表和详情");
    if (access === "read" && ["edit", "reply", "advance"].includes(intent))
      warnings.push("当前为只读范围，需核实执行权限。");
    const example = decision.layout || scene ? {template:null,parameters:{}} : exampleFor(layout, brief, read);
    const effectiveBrief = read ? { ...brief, access: "read" } : brief;
    const admin = decision.admin || adminPlan(layout, effectiveBrief, example);
    const destination =
      layout === "studio"
        ? {
            title: moduleNames.studio[admin.entry],
            main: admin.composition.join("，"),
            visual: {
              projects: visual.studio,
              timeline:
                "游标、时间码、字幕和预览共用当前帧。时长按帧率换算，区间左闭右开，锁定和静音独立表达。",
              music: "波形由实际音频采样生成，时长、授权和当前项目配乐各有明确位置。",
            }[admin.entry],
            mobile: {
              projects: layouts.studio[2],
              timeline: "预览和属性优先，轨道名固定，仅轨道区横滚。保留逐段、逐帧操作。",
              music: "曲目分行，试听与应用靠近选择项，切页停止播放。",
            }[admin.entry],
          }
        : example.template && example.template !== layout
          ? modulePresentation(example.template, admin, brief)
          : null;
    if (example.template && access === "review")
      warnings.push("交互示例以只读方式打开，真实项目另接复核流程。");
    const result = {
      brief,
      layout,
      permission: read ? "read" : access,
      title,
      reason,
      main,
      support,
      ...(!decision.layout && workspace(layout, effectiveBrief, group, admin.entry)),
      ...example,
      admin,
      references: referencesFor(layout, brief),
      visual: visual[layout],
      palette: choosePalette(brief, example.template),
      action,
      mobile:
        mobile +
        (read
          ? ""
          : layout === "form"
            ? "，避开软键盘并保留未完成输入"
            : layout === "conversation"
              ? "，按对象隔离回复草稿"
              : ""),
      warnings,
      ...destination,
      ...decision.presentation,
    };
    if (layout === "space" && read)
      result.mobile = "先选分区，再按设备查看实测、目标与在线状态，未知值单独标明。";
    if (admin.reference?.page === "access") {
      Object.assign(result, {
        title: "角色与权限",
        reason: "需要核对一个角色在多个模块中能做什么，权限项和适用条件应同时可见。",
        main: admin.composition.join("，"),
        components: ["当前身份", "模块筛选", "权限矩阵", "适用条件", ...(read ? [] : ["变更复核"])],
        wide: "左侧放身份范围和模块索引，右侧按权限项对齐角色列，有对照角色时提供差异筛选。",
        mobile: "先选模块，按权限项保留角色名称、可用状态和限制原因。",
        visual: "当前角色用列底色区分。文字和图标共同标注权限，区分无权操作和条件未满足。",
      });
    } else if (admin.reference?.page === "log") {
      Object.assign(result, {
        main: admin.composition.join("，"),
        components: [
          "记录检索",
          ...(f.group ? ["模块或分组筛选"] : []),
          ...(f.time ? ["时间排序"] : []),
          "事件明细表",
          "行内详情",
          "分页器",
        ],
        wide: "按列核对操作、对象与已知的来源信息，完整摘要在原行下方展开。",
        mobile: "保留事件和对象，次要字段换行展示。筛选、展开和翻页始终可达。",
      });
    }
    extendWorkflow(result);
    result.pageLayout = layoutReview(result, decision.page);
    if (scene) {
      const layoutPlan = result.pageLayout;
      layoutPlan.structure = scene.layout;
      layoutPlan.relation = scene.title;
      layoutPlan.scope = scene.scopeLabel + "。" + (scope === "self" ? "仅本人记录。" : "") +
        (scene.scope === "page" ? "仅对可见页内对象分组，不外推总量。" : "选择单条时保留原筛选。");
      layoutPlan.alignment = scene.align;
      layoutPlan.verify = scene.checks.join("") +
        (volume === "large" ? "检查首尾页，筛选后重置页码，保留选中对象与统计范围。" : "") +
        "侧栏展开和收起后测 1920、2560、3440 px，业务网格至少占可用宽度的 85%。";
      result.title = scene.title;
      result.wide = scene.wide;
      result.main = scene.parts.join("，");
      admin.composition = scene.parts;
      result.components = [...scene.parts, ...(volume === "large" ? ["分页器"] : [])];
      if (["picking", "grouped", "history"].includes(scene.layout))
        result.mobile = "按组纵向阅读，标识与组内依据优先，打开来源后可回到原组。";
    }
    const workflow = workflowControls(result);
    result.design = componentKit.derive(result, group, workflow.operation);
    if (scenes && (eligible || brief.scene?.metrics || brief.scene?.metricsMode) && !brief.component && !lock && (!revision || revision.deep)) {
      const metrics = scenes.metrics(brief, library, scene?.scope || "filtered");
      if (scene || metrics.cards.length || metrics.rejected.length) {
        const resolvedScene = scene || {
          action:intent, layout:result.pageLayout.mode, scope:"filtered", evidence:[],
          candidates:[], checks:[result.pageLayout.verify], reason:result.reason
        };
        result.design.scene = { ...resolvedScene, ...metrics, metricsMode:scenes.metricsMode(brief.scene) };
        if (scene) result.design.component.structure = scene.parts.join("、");
        result.design.cards.data = metrics.cards;
        for (const rejected of metrics.rejected) warnings.push(rejected.key + " · " + rejected.reason);
        if (brief.scene?.metrics || brief.scene?.metricsMode || metrics.cards.length) {
          // The visual reference (e.g. a vehicle card) is not the data contract
          // of a different task. Show only the actual reusable card recipes.
          result.design.cards.items = [];
          result.design.cards.guidance = metrics.cards.length
            ? "按各个指标的范围分别挂载原件，保留原件的图形、单位和键盘反馈。避免重复外框或再次展示同一个总数。"
            : "当前没有经过核对的统计卡，保留原始数据和必要的列轴。";
        }
      }
    }
    result.density = result.design.interaction.density;
    if (brief.emphasis && brief.emphasis !== result.design.emphasis.key)
      result.warnings.push(result.design.emphasis.reason);
    result.design.reuse = patterns.reuse(result);
    if (workflow.items.length) {
      const reuse = result.design.reuse;
      if (brief.component || ["conversation", "board", "timeline"].includes(layout))
        reuse.items = workflow.items;
      else reuse.items.push(...workflow.items);
      if (brief.component) {
        const item = workflow.items[0];
        result.design.component.structure = item.apply;
        result.design.component.gates.push(item.fallback);
      }
    }
    if (decision.layout && !brief.component) {
      const c = result.design.component;
      c.structure = admin.composition.join("、");
      c.compact = result.mobile;
      c.example = result.design.reuse.items[0]?.example || null;
      c.gates.push(result.pageLayout.scope);
      if (!read) c.states.push("复核候选", "提交中", "生效或还原");
    }
    const groupExample = result.design.component.example;
    if (groupExample && !groupExample.includes("&") && !brief.component) {
      const direct = result.design.reuse.items.find(i=>i.example?.startsWith(groupExample + "&item="));
      if (direct) result.design.component.example=direct.example;
    }
    if(taskStudy){
      result.design.layoutStudy=read&&access!=="read"?
        library.pageStudy(brief,null,{permission:"read",fixed}):taskStudy;
    }
    arrangePage(result, group, revision);
    if(revision)result.design.revision=revision;
    result.design.library=library.select(result);
    applyStudy(result);
    result.design.style.craft = componentKit.styleCraft(result);
    const policy = modes.forPlan(result);
    const graphic = policy.maxFeatureAreas || policy.functionalOnly ? planGraphic(result) : {
      mode:"none",target:result.design.hierarchy?.primary.title || result.title,
      reason:policy.reason || policy.guidance, motif:null,variants:[],compact:""
    };
    const resolved = modes.forPlan(result,graphic.variants.length > 0);
    resolved.presentation = modes.presentation(resolved, result.pageLayout.mode, graphic);
    result.design.mode = resolved;
    if (revision) result.design.revision = result.design.layoutStudy?.applied ?
      {...revision, directions:result.design.layoutStudy.shortlist.map(c=>({
        focus:c.focus,structure:c.structure,entry:c.entry,craft:c.linkage
      })),select:"固定任务和授权，对照原页复测定位、判断、动作与返回。"}:
      revisionKit.planRevision(result, revision);
    resolved.benchmarks = modes.benchmarks(result);
    if (resolved.benchmarks.length) {
      result.design.acceptance.quality.push(
        "关闭颜色和动效，核实主次与选中状态。切换明暗后，复查内嵌、活动件与浮层的边界，悬停相邻项时原选择仍可辨认。"
      );
    }
    if (resolved.functionalOnly && graphic.variants.length) {
      graphic.mode = "functional";
      graphic.reason = "只在标准控件内保留定位标记，不增加特色区域。";
    }
    if (lock) {
      result.design.acceptance.quality.push(...Object.entries(lock).filter(([key])=>key!=="style").map(([,v])=>"项目锁定 · "+v));
      if (input.theme || input.preferences || (input.style && input.style!==lock.style))
        result.warnings.push("已沿用锁定的项目配色、风格与偏好。调整项目基准前需显式解锁。");
    }
    // Alternatives share the same slot. Never add up the number of variants.
    graphic.activeKey = resolved.maxFeatureAreas ? graphic.variants[0]?.key || null : null;
    result.design.brandGraphic = graphic;
    result.design.acceptance.brandGraphic = graphic.variants.length ? [
      "确认每组定位键只对应一个对象、观测或约定的汇总值。遇到重名或重复记录，补充分组或保留明细，不擅自合计。",
      "同一范围按真实键核对图形、读数和来源。悬停与聚焦只预览，移出恢复选择，确认与返回保留筛选和焦点。",
      "抽掉关键字段或收紧权限后撤去失效标记和入口。只读不写入，图形不触发提交。",
      "去掉装饰、颜色和动效后仍能读数、辨认状态和继续操作。检查命中区、焦点和提示不会遮住数据。",
    ] : [];
    result.warnings.push(...(result.design.library.warnings||[]));
    // Page plans can be shared. Never serialize input sample records into them.
    if (brief.evidence) delete brief.evidence;
    const sys = result.design.system;
    if (result.palette.provisional) {
      result.palette.usage = "缺少项目色值，以下仅供试排。请先读取宿主样式后再应用。";
      result.warnings.push(result.palette.usage);
    }
    if (result.palette.source === "project") {
      const surfaces = ["surface", "canvas", "soft", "tint", "subtle", "recessed", "control", "hover", "selected", "raised"]
        .filter(key => Object.hasOwn(sys, key));
      const pairs = [
        ...["ink", "muted", "accent", "danger-ink", "success-ink", "warning-ink", "info-ink",
          "chart-2-ink", "chart-3-ink", "chart-neutral-ink"].map((key) => [key, surfaces]),
        ["on-primary", ["brand"]],
        ...["accent", "feature", "danger", "success", "warning", "info"].map((key) => ["on-" + key, [key]]),
        ["feature-line", ["feature"], 3],
      ];
      for (const [fg, backgrounds, limit = 4.5] of pairs) {
        const low = backgrounds.filter((bg) => themeKit.contrast(sys[fg], sys[bg]) < limit);
        if (low.length)
          result.warnings.push(`${fg} 在 ${low.join("、")} 上的对比度低于 ${limit}，请复核项目变量。`);
      }
    }
    return result;
  }

  function describe(plan) {
    const { brief: b, title, reason, main, support, action, mobile, density, warnings } = plan;
    const c = plan.design.component;
    const cards = plan.design.cards;
    const { composition, expression, chart, brandGraphic, revision } = plan.design;
    const { style, emphasis, interaction, acceptance, color, material } = plan.design;
    const bindings = (roles) => Object.entries(roles).map(([part, token]) => part + " " + token).join("、");
    const mapping = Object.entries(b.fields)
      .map(([k, v]) => fields[k] + "「" + v + "」")
      .join("、");
    return [
      revision?.deep
        ? "用 $saas-ui-composer 先诊断原页，重新编排首屏，自行比较并选优落地。说明替换的控件与交互，保留业务契约、权限和已确认的设计约定。"
        : b.projectMode === "new"
          ? "用 $saas-ui-composer 按主要业务确定项目主题，建立共用控件，结合数据与权限实现页面。"
          : "用 $saas-ui-composer 检查当前项目，沿用已有组件和权限边界，按本次要求给出方案或实现页面。",
      ...(revision ? [
        ...(b.designRequest ? ["用户改版要求 · " + b.designRequest] : []),
        "改版幅度 · " + revision.level + " " + revision.name + " · " + revision.reason,
        ...(revision.select ? ["原页诊断与选优 · " + revision.select] : []),
        ...revision.directions.map(d => "试排 · " + [d.focus, d.structure, d.entry, d.craft].join(" · ")),
        "改版验收 · " + revision.verify,
      ] : []),
      "岗位与对象 · " + b.role + " / " + b.entity,
      "业务目标 · " + b.goal,
      ...(plan.design.scene ? [
        "场景识别 · " + plan.design.scene.action + " → " + plan.design.scene.layout + " · " + plan.design.scene.reason,
        ...plan.design.scene.cards.map(card =>
          "统计原件 · " + card.key + " · " + card.id + " · " + card.fields.join(" + ") + " · " + card.reason),
      ] : []),
      "主要任务 · " +
        intents[b.intent] +
        " / " +
        (b.device === "mobile" ? "移动端优先" : "桌面端优先") +
        " / " +
        (b.volume === "large" ? "大数据量" : "常规数量"),
      "待核实的字段 · " + (mapping || "未提供"),
      "建议结构 · " + title + " / " + density,
      reason,
      ...(plan.template ? ["后台入口 · " + moduleNames[plan.template][plan.admin.entry]] : []),
      "承载方式 · " + plan.admin.placement,
      ...(plan.admin.reference
        ? [
            "布局参考 · assets/" +
              plan.admin.reference.template +
              ".html#" +
              plan.admin.reference.page +
              "，仅示例，权限和数据以项目为准",
          ]
        : []),
      "页面组合 · " + plan.admin.composition.join(" → "),
      "工作区 · " + plan.admin.context,
      "数据归属 · " + plan.pageLayout.relation + " · " + plan.pageLayout.scope,
      "排版 · " + plan.pageLayout.alignment,
      "页面验收 · " + plan.pageLayout.verify,
      ...(composition ? [
        ...(plan.design.layoutStudy ? [
          "任务依据 · "+plan.design.layoutStudy.model.relation.check,
          "结构试排 · "+plan.design.layoutStudy.ideas.length+" 种思路，"+
            plan.design.layoutStudy.shortlist.length+" 种待渲染。"+(plan.design.layoutStudy.limitation||""),
          "视觉依据 · "+plan.design.visualDirection.reason,
        ]:[]),
        `首屏重心 · ${composition.primary.focus} · ${composition.primary.structure} · ${composition.primary.entry}`,
        ...composition.alternatives.flatMap(a => [
          `同色备选 · ${a.focus} · ${a.structure} · ${a.entry}`,
          "备选组件 · " + a.components.join("、") + " · 窄屏 " + a.hierarchy.compact.join(" → "),
          "备选路径 · " + a.path.join(" → "),
        ]),
        "区域角色 · " + cards.roles.map(r => r.name + " " + r.use).join("。"),
        ...plan.design.hierarchy.regions.map(r =>
          (r.emphasis === "primary" ? "主视觉" : r.emphasis === "secondary" ? "辅助区" : "上下文") +
          " · " + r.title + (r.fields.length ? "〔" + r.fields.join("、") + "〕" : "") + " · " + r.action + " · " + r.fallback),
        "同质化验收 · " + acceptance.distinction.join(" "),
      ] : []),
      "设计模式 · " + (plan.design.mode.reduced ? modes.labels[plan.design.mode.requested]+" → " : "") +
        plan.design.mode.name + " · " + (plan.design.mode.reason ? plan.design.mode.reason+"。" : "") + plan.design.mode.guidance + plan.design.mode.presentation,
      ...plan.design.mode.benchmarks.filter(ref => ref.active).map(ref =>
        "审美基准 · " + ref.name + " · " + ref.role + " · " + ref.rule),
      "视觉复核 · " + acceptance.quality.join(" "),
      `视觉语言 · ${expression.name} · ${expression.type}${expression.surface}沿用项目色板和控件规格。`,
      "业务图形 · " + brandGraphic.target + " · " + brandGraphic.reason,
      ...brandGraphic.variants.map((v, i) =>
        (i ? "图形备选" : "图形推荐") + " · " + v.name + "〔" + Object.values(v.bindings).join("、") +
        "〕按「" + v.keys.join("、") + "」联动。" + v.geometry + v.interaction + v.fallback + " assets/" + (v.href || "launch.html?view=" + v.example)),
      ...(brandGraphic.variants.length ? ["图形验收 · " + brandGraphic.compact + acceptance.brandGraphic.join(" ")] : []),
      ...(chart.kind === "none" ? (b.component?.kind === "chart" && !plan.design.reuse.items.some(i => i.id)
        ? ["图表回退 · " + chart.fallback] : []) : [
        "图表编排 · " + chart.title + "〔" + chart.fields.join("、") + "〕" + chart.geometry + chart.axes + chart.series,
        "图表交互 · " + chart.interaction + chart.fallback + chart.dense,
      ]),
      "视觉风格 · " + style.name + " · " + style.reason + style.description,
      "组件造型 · " + style.craft.components,
      "卡片设计 · " + style.craft.cards,
      "图表表现 · " + style.craft.charts,
      "交互细节 · " + style.craft.interaction,
      "风格验收 · " + style.craft.verify,
      "明暗策略 · " + color.guidance,
      ...(color.series.length ? ["数据系列 · 按需取用，排序或筛选后保留分类与图例对应。" +
        color.series.map(s => s.color + " " + s.mark + " / " + s.shape).join("，")] : []),
      "中性色阶 · " + bindings(color.neutrals),
      "撞色策略 · " + emphasis.name + " · " + emphasis.reason + emphasis.description +
        `可从强调面积 ${emphasis.area}% 和装饰饱和度倍率 ${emphasis.saturation}% 试排，按内容调整。`,
      "操作节奏 · " + interaction.guidance,
      ...(main === plan.admin.composition.join("，") ? [] : ["主区 · " + main]),
      "组件 · " + plan.components.join("、"),
      ...plan.design.reuse.items.map(i => {
        const covered = i.id && brandGraphic.variants.some(v => v.name === i.name && v.interaction === i.apply);
        const detail = covered ? "" : "  " + Object.values(i.bindings).join("、") + "  " + i.apply + i.fallback;
        return `复用 · ${i.name}${detail} assets/orbit.html?tool=${i.example}`;
      }),
      plan.design.reuse.scope + plan.design.reuse.verify,
      ...plan.design.library.automatic.filter(r=>r.candidates.length>1).map(r=>
        "原件候选 · "+r.key+" · "+r.candidates.map(c=>c.id+"（"+c.fit+"）").join(" / ")),
      ...plan.design.library.selection.issues.map(message=>"选型待核 · "+message),
      ...(plan.design.library.command ? [
        "可直接引入 · "+plan.design.library.items.map(i=>i.name).join("、"),
        plan.design.library.command, plan.design.library.imports,
      ] : []),
      ...(cards ? [
        "卡片组合 · " + cards.guidance,
        ...cards.items.map((item) =>
          `${item.role === "辅助" ? "辅卡" : item.role} · ${item.name} · ${item.reason} 参考 assets/orbit.html?tool=${item.example}`),
        ...(cards.reference ? [
          `物流调度参考 · assets/${cards.reference.template}.html#${cards.reference.page === "route-map" ? "routes?view=map" : cards.reference.page}，仅供参考，使用独立模拟数据。`,
        ] : []),
      ] : []),
      "同一工作区 · " + plan.design.baseline,
      "控件参照 · " + c.name + " → " + c.anchor,
      "构成 · " + c.structure,
      "间距与对齐 · " + c.spacing,
      "内部自适应 · " + c.fit.guidance + `仅内部组试用最大宽度 ${c.fit.maxInlineSize}、间距 ${c.fit.gap}，外层随业务布局展开。`,
      "组件材质 · " + material.target + " · " + material.name +
        `（底色 ${material.background}、文字 ${material.foreground}、阴影 ${material.shadow}）。` + material.guidance,
      "视觉层次 · " + c.treatment,
      "状态 · " + c.states.join("、"),
      "等待反馈 · " + c.loading.guidance,
      "交互动效 · " +
        plan.design.motion.feedback +
        (plan.design.motion.durationMs ? "（参考 " + plan.design.motion.durationMs + " ms）" : ""),
      "减少动态效果 · " + plan.design.motion.reduced,
      "动效验收 · " + plan.design.motion.verify,
      ...(plan.design.motion.scene
        ? [
            "场景参考 · assets/orbit.html?tool=motion&case=" +
              plan.design.motion.scene +
              "，使用独立模拟数据，示例操作不代表项目权限",
          ]
        : []),
      ...(c.example ? ["组件参考 · assets/orbit.html?tool=" + c.example] : []),
      "操作与窄屏 · " + c.keyboard + "。" + c.compact,
      ...c.gates.map((g) => "条件 · " + g),
      ...(plan.template
        ? [
            `交互参考 · assets/${plan.template}.html${
              Object.keys(plan.parameters).length
                ? "?" +
                  Object.entries(plan.parameters)
                    .map(([k, v]) => k + "=" + v)
                    .join("&")
                : ""
            }#${plan.admin.entry}，按已确认的字段和权限取舍`,
          ]
        : []),
      "案例索引 · references/square-atlas.md · " + plan.references.join("、"),
      ...support.map((s) => "辅助 · " + s),
      "视觉 · " + plan.visual,
      "配色 · " +
        plan.palette.name +
        " " +
        plan.palette.colors.join(" / ") +
        "。" +
        plan.palette.usage,
      ...(Object.keys(color.page).length ? [
        "本页用色 · " + Object.entries(color.page)
          .map(([role, value]) => (role === "brand" ? "--brand / --primary" : "--" + role) + " " + value).join("、") + "。仅在本页使用，跨页保留项目基色。",
      ] : []),
      "组件用色 · " + bindings(color.bindings),
      "换肤验收 · " + color.verify,
      "首屏验收 · " + acceptance.verify + acceptance.checks.join(" "),
      "对照状态 · " + acceptance.states.join("、"),
      "遮挡检查 · " + acceptance.occlusion,
      "材质验收 · " + acceptance.material,
      "容器验收 · " + acceptance.fit,
      "操作 · " + action,
      "超宽屏 · " + plan.wide,
      "小屏 · " + mobile,
      ...warnings.map((s) => "限制 · " + s),
      "按实际路由、接口和业务规则调整。若需要实现，用真实渲染检查主流程、空态、失败恢复、超宽屏和窄屏。",
    ].join("\n");
  }
  const api = { compose, design, describe, resolveRevision: revisionKit.resolveRevision, lockProject, reviewVariants, intents, fields, layouts, templates, workflowPresets, moduleNames, presets: patterns.presets, resourcePresets: patterns.resourcePresets };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
    if (require.main === module) {
      try {
        const args = process.argv.slice(2);
        const files = args.filter((a) => a !== "--text" && a !== "--css");
        if (args.includes("--css") && args.includes("--text")) throw Error("选择一种输出格式");
        if (files.length > 1 || files[0]?.startsWith("--"))
          throw Error("用法 node compose.js [brief.json|-] [--text|--css]");
        const data = require("node:fs").readFileSync(
          files[0] && files[0] !== "-" ? files[0] : 0,
          "utf8",
        );
        const plan = compose(JSON.parse(data));
        if (plan.css && plan.plan) {
          console.log(args.includes("--css")?plan.css:JSON.stringify(plan.plan));
          return;
        }
        if (args.includes("--css") && plan.palette.provisional) console.error(plan.palette.usage);
        console.log(
          args.includes("--css")
            ? componentKit.css(plan.design.system, plan.design)
            : args.includes("--text")
              ? describe(plan)
              : JSON.stringify(plan, null, 2),
        );
      } catch (e) {
        console.error(e.message);
        process.exitCode = 1;
      }
    }
  } else globalThis.SaaSComposer = api;
})();
