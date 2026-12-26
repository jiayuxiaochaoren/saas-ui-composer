// Shared by the offline planner and the CLI. Resolve the task before recommending examples.
(function () {
  "use strict";
  const fields = {
    record: "业务记录标识",
    origin: "起点标识",
    destination: "终点标识",
    distance: "方向里程",
    site: "当前站点标识",
    load: "单条需求量",
    resource: "资源标识",
    capacity: "单资源可用上限",
    available: "可用状态",
    now: "当前业务时间",
    building: "楼栋标识",
    floor: "楼层标识",
    room: "房间标识",
    position: "房间内实际位置",
    forecast: "预计释放时刻",
    sourceResource: "当前占用的资源标识",
  };
  const endpoints = {
    record: "运单号",
    origin: "发货仓 ID",
    destination: "到达仓 ID",
    load: "重量 kg",
    stage: "运输状态",
  };
  const shift = {
    record: "运单号",
    deadline: "要求送达时间",
    now: "班次当前时间",
    stage: "履约状态",
    alert: "异常类型",
  };
  const fleet = { resource: "车辆编号", capacity: "核载 kg", available: "当班可派状态" };
  const presets = {
    routes: {
      role: "物流调度员",
      entity: "运输线路",
      goal: "比较各仓往返货量，切换地图定位方向，查关联运单",
      intent: "browse",
      volume: "large",
      fields: { ...endpoints, distance: "里程 km", geo: "同坐标系的站点经纬度" },
    },
    depots: {
      role: "站点主管",
      entity: "物流仓网",
      goal: "选站核对到发货量、忙碌时段与可用车辆",
      intent: "browse",
      fields: { site: "仓库 ID", ...endpoints, deadline: "要求送达时间", ...fleet },
    },
    shift: {
      role: "物流值班长",
      entity: "当班运单",
      goal: "发现未完成任务中最紧急的时限和异常，定位当班记录",
      intent: "monitor",
      fields: shift,
    },
    capacity: {
      role: "物流调度员",
      entity: "待派运单",
      goal: "逐单核对载重和车辆可用性，复核后派车",
      intent: "triage",
      access: "review",
      fields: { record: "运单号", stage: "调度状态", load: "所需载重 kg", ...fleet },
    },
    reports: {
      role: "物流经营主管",
      entity: "履约记录",
      goal: "按日看准时率，再按线路定位晚到运单",
      intent: "analyze",
      fields: {
        record: "运单号",
        time: "实际签收日",
        metric: "按时签收数 / 有效签收数",
        group: "运输线路",
        stage: "签收状态",
      },
    },
  };
  const bedFields = {
    building: "住院楼编号", floor: "楼层编号", zone: "病区 ID", room: "病房 ID",
    position: "床位位置", resource: "全院床位 ID", stage: "床位状态",
    available: "当前可分配标记", now: "当班时间", forecast: "预计离床时间",
  };
  const resourcePresets = {
    beds: {
      role: "床位协调员", entity: "全院床位", intent: "browse", volume: "large",
      goal: "比较各楼余床，逐层查找病区和空床", fields: { ...bedFields },
    },
    turnover: {
      role: "病区护士站", entity: "病区床位", intent: "schedule",
      goal: "按病区查看周转计划，核对实际在住状态", fields: { ...bedFields },
    },
    transfer: {
      role: "住院登记员", entity: "跨病区转床", intent: "triage", access: "review", volume: "large",
      goal: "锁定住院记录和原床，选择目标病区空床并复核",
      fields: { ...bedFields, record: "住院号", sourceResource: "患者原床 ID" },
    },
  };
  const layouts = {
    facility: [
      "分区资源管理",
      "先选范围，再按状态定位资源，详情显示完整归属",
      "范围选择收为可搜索入口，先看分组再看单项，返回恢复筛选和位置",
    ],
    routes: [
      "双向线路对照",
      "起讫点成对分组，按方向查看明细",
      "单列保留去回程，进入详情后返回原方向和页码",
    ],
    hub: [
      "站点与到发任务",
      "站点目录控制到发方向和所选站的记录",
      "先选站再选方向，时段筛选紧邻清单，返回恢复选站",
    ],
    assignment: [
      "需求与资源匹配",
      "先选任务，再对照可用资源和单项上限",
      "保留当前需求和单位，逐项查看可用性与限制",
    ],
    shift: [
      "当班时限总览",
      "先按时限定位未完成记录，再核对单条状态",
      "时限分组置前，展开查看记录，保留原组与位置",
    ],
  };
  const hasPair = (f) => f.origin && f.destination && f.origin !== f.destination;
  const timed = (f) => f.now && f.deadline && f.now !== f.deadline && f.stage;
  const feasible = (f) =>
    f.resource && f.available && f.capacity && f.load && f.capacity !== f.load;
  const distinct = (...values) => values.every(Boolean) && new Set(values).size === values.length;
  // A member's working calendar is evidence of scheduled effort. A capacity
  // column alone must not turn a dependency review into resource assignment.
  const matchesResource = (intent, f) =>
    intent === "triage" && (f.available || f.resource ||
      (f.capacity && !distinct(f.project, f.record, f.owner, f.start, f.end, f.workCalendar, f.load, f.capacity)));
  const spatialTask = (b) =>
    ["browse", "lookup", "locate", "schedule", "triage", "monitor"].includes(b.intent) &&
    (b.fields.zone || b.fields.building || b.fields.sourceResource) &&
    (b.fields.resource || b.fields.position || b.fields.sourceResource);

  // The order doubles as the default view and the order of local examples.
  function resourceOrder({ fields: f, intent, volume, access }) {
    const hierarchy = distinct(f.building, f.floor, f.zone);
    const map = distinct(f.zone, f.room, f.position, f.resource);
    const clock = distinct(f.now, f.forecast);
    const transfer = intent === "triage" && access !== "read" && f.available &&
      distinct(f.record, f.sourceResource, f.resource) &&
      (!(f.load || f.capacity) || feasible(f));
    const keys = ["cards"];
    if (map) keys.push("map");
    if (clock) keys.push("timeline");
    if (hierarchy) keys.push("location");
    if (hierarchy && f.available) keys.push("capacity");
    if (transfer) keys.push("transfer");
    const first = transfer ? "transfer"
      : intent === "schedule" && clock ? "timeline"
      : intent === "locate" && map ? "map"
      : ["browse", "monitor"].includes(intent) && hierarchy && f.available && volume === "large"
        ? "capacity" : "cards";
    return [first, ...keys.filter(k => k !== first)].map(k => "res-" + k);
  }
  function facility(b) {
    const keys = resourceOrder(b);
    const transfer = keys.includes("res-transfer");
    const labels = keys.map(key => operations[key][0]);
    const warnings = [];
    if (b.intent === "triage" && !transfer)
      warnings.push("转移需要变更权限、业务记录、原资源标识及目标可用状态。涉及容量时还要核对同单位需求与上限。保留只读核对。");
    if (b.intent === "schedule" && !keys.includes("res-timeline"))
      warnings.push("缺少业务时钟或预计释放时间，按当前状态分组。");
    if (b.intent === "locate" && !keys.includes("res-map"))
      warnings.push("房间或实际位置不完整，用分组卡片代替平面图。");
    const parts = ["范围与状态筛选", ...labels.slice(0, 3), "选中资源详情"];
    const focus = transfer ? "锁定业务记录与原位置，在授权范围选目标，再核对两端状态。"
      : operations[keys[0]][3];
    return {
      layout: "facility", limited: !transfer, warnings, reason: focus,
      presentation: {
        resourceView: keys[0], title: labels[0], main: focus, mobile: layouts.facility[2], components: parts,
        wide: (b.volume === "large" ? "先按区汇总，按需展开和分页。" : "直接进入负责区域。") +
          "左侧主区随可用宽度增列，选中后并列单项详情。未选时主区占满余宽。",
        visual: "范围路径和选中名称常显，数字与状态文字并列。只对齐可比较的行，不拉伸短属性。",
      },
      admin: {
        entry: null, modules: [], composition: parts,
        placement: b.device === "mobile" ? "逐层进入，返回恢复原位置。" : "范围在上，主视图与详情并列。",
        context: (b.scope === "self" ? "本人" : "已授权") + "范围内聚合。统计来自全量，不能加总当前页代替。",
      },
      page: {
        mode: "facility", relation: layouts.facility[0],
        scope: "视图和位置分开切换。按唯一资源 ID 同步筛选与详情，筛空时撤回选择。" +
          (transfer ? "提交前重查原占用、目标可用性和权限，失败保留原记录。" : ""),
        alignment: "同级状态共用顺序和刻度，详情显示完整路径。",
        verify: "测试不同区域同名资源、零结果、分页返回、切换视图和其他页面的总计。" +
          (transfer ? "测试目标被占用、撤销与成功回写，原资源按实际流程释放。" : ""),
      },
    };
  }
  const special = (b) => {
    const { intent, fields: f } = b;
    if (intent === "browse" && f.site && f.record && (f.origin || f.destination)) return "hub";
    if ((intent === "browse" || intent === "locate") && hasPair(f)) return "routes";
    if (matchesResource(intent, f) && feasible(f) && f.stage && f.record) return "assignment";
    if (intent === "monitor" && f.record && timed(f)) return "shift";
    return null;
  };
  // Omitted evidence removes both the visual and its action. Keep a usable read path.
  function decide(b) {
    const { fields: f, intent, volume, device } = b;
    const layout = special(b);
    const warnings = [];
    if ((!layout || f.sourceResource) && spatialTask(b)) {
      if (distinct(f.zone, f.resource, f.stage)) return facility(b);
      return { limited: true, fallback: "缺少独立的区域、资源标识或状态，仅按现有字段核对记录。", warnings };
    }
    const limited = !!matchesResource(intent, f) && layout !== "assignment";
    if (limited)
      warnings.push("匹配需要任务标识、阶段、需求量、资源、可用状态和同单位上限。当前仅供核对。");
    if (intent === "monitor" && f.record && f.deadline && !timed(f))
      warnings.push("缺少独立的当前时间或阶段，仅显示已知时刻，不能判定未完成任务是否超时。");
    if (!layout) return { limited, warnings };
    const mapFirst = intent === "locate" && !!f.geo;
    const primary = mapFirst ? "线路地图" : "双向线路卡";
    const inbound = hasPair(f) ? "到发方向" : f.origin ? "发出记录" : "到达记录";
    const volumeChart = f.deadline && f.load;
    const both = hasPair(f);
    const filters = ["当前站点", both && "到发方向", volumeChart && "所选时段"]
      .filter(Boolean)
      .join("、");
    const groupSize = volume === "large" ? "按站点对分页" : "按站点对分组";
    const specs = {
      routes: {
        reason: mapFirst
          ? "先选中心站，再用坐标判断方向。点位、清单和详情共享同一对端点。"
          : "往返需要放在一起比较，每个方向保留独立的选中状态。",
        parts: [
          "起讫筛选",
          primary,
          f.geo && (mapFirst ? "双向线路卡" : "线路地图"),
          f.load && "同刻度货量条",
          f.record ? "方向关联记录" : "方向详情",
        ],
        scope:
          "按起点和终点共同选中方向。" +
          (f.geo ? "切换视图保留筛选和选择，" : "") +
          "筛空后清除旧详情。",
        align:
          "同一对内对齐方向和数值。" +
          (f.distance ? "里程不对称时分行显示。" : "") +
          "不同组按内容收尾。",
        wide: `左侧${groupSize}，右侧固定所选方向。单组时扩展明细，无返程时保留单行。`,
        visual: "端点和箭头表达方向，选中底色延续到详情标题。异常色只标受影响的一行。",
        verify: f.geo
          ? "切换去回程、视图和页码，核对相同的两个端点。密集或缺坐标的站点能从清单选中。"
          : "比较去回程，筛到单向后不得补造反向。返回保持原页和方向。",
      },
      hub: {
        reason: "先选站，明细按当前站点在每条记录中承担的角色归属。",
        parts: [
          "站点目录",
          inbound,
          volumeChart && "分时货量",
          feasible(f) && "可用运力",
          "关联记录",
        ],
        scope: filters + "决定明细范围。站点总量只随站点和外层范围变化。",
        align:
          (volumeChart ? "同一时段共享横轴。" : "") +
          "站点资料紧凑成组，记录和资源区各自自然收尾。",
        wide: "左侧限制站点目录列宽，右侧站点标题下按证据排列指标和明细。无资源数据时让明细占满余宽。",
        visual: "选中站名在目录与详情重复。主管等短属性靠近标题，避免几项文字横跨全屏。",
        verify: "切换" + filters + "，清除旧的局部筛选。核对记录的端点与站点身份。",
        main: "站点目录控制" + inbound + "和所选站的记录",
        mobile:
          "先选站，" +
          (both ? "切换方向，" : "") +
          (volumeChart ? "时段筛选紧邻清单，" : "") +
          "返回恢复选站。",
      },
      assignment: {
        reason: "判断能否匹配需要同时核对单条需求、资源状态和单个资源的可用上限。",
        parts: ["待办队列", "所选需求", "可用资源", "匹配限制"],
        scope: "以任务和资源两个标识锁定候选，变更任务时重新计算可用性。",
        align: "需求与上限用同一单位对齐，队列和候选独立增长。",
        wide: "左侧固定任务队列，右侧并列需求和可用候选。无匹配时保留原因与返回位置。",
        visual: "突出当前需求和剩余余量。不可用项显示具体原因，颜色只作辅助。",
        verify: "试等于上限、超出上限和临时占用。多项容量之和不能代替单项适配。",
      },
      shift: {
        reason: "当班先判断哪一组需要关注，再查看组内尚未完成的记录。",
        parts: ["班次范围", "时限分组", f.alert && "异常清单", "任务详情"],
        scope: "时限按同一时区和业务时钟计算。各组仅统计未完成记录，异常可与时限重叠。",
        align: "各组数量按位对齐，独立队列按内容收尾。组级摘要与单条状态分开。",
        wide: "左侧按截止时间分组，右侧保留选中记录。无待办时显示已完成范围，不撑高空组。",
        visual: "警示色留给需关注的状态，组名与数量同时可见。未定时间单列。",
        verify: "核对临界时刻、无时限和已完成项。切换组别后逐条回查来源。",
      },
    };
    const spec = specs[layout];
    if (layout === "routes" && !f.geo) warnings.push("缺少站点坐标，保留方向卡和可搜索的清单。");
    if (layout === "hub" && !volumeChart)
      warnings.push("没有按要求时间汇总的同单位货量，保留到发记录。");
    const parts = spec.parts.filter(Boolean);
    return {
      layout,
      limited: layout !== "assignment",
      warnings,
      reason: spec.reason,
      presentation: {
        components: parts,
        wide: spec.wide,
        visual: spec.visual,
        ...(spec.main ? { main: spec.main, mobile: spec.mobile } : {}),
        ...(layout === "routes" && mapFirst
          ? { title: "线路地图", main: "选中心站与方向，同一选择可切回卡片" }
          : {}),
      },
      admin: {
        entry: null,
        modules: [],
        composition: parts,
        placement:
          device === "mobile"
            ? "列表逐层进入详情，返回保持原选中项。"
            : "独立页面并排展示选择来源与详情。",
        context: (b.scope === "self" ? "本人" : "当前授权") + "范围内保留筛选、选择与返回位置。",
      },
      page: {
        mode: layout,
        relation: layouts[layout][0],
        scope: spec.scope,
        alignment: spec.align,
        verify: spec.verify,
      },
    };
  }

  const operations = {
    "res-capacity": [
      "楼栋楼层容量卡", "chart|collection", "building floor zone resource stage available",
      "先比较各楼层可用量，选层再查分区。按唯一资源去重，区分开放量与当前可用量。",
      "缺层级或可用状态时列出现有分区，不估算余量。",
    ],
    "res-location": [
      "多层级空间选择器", "collection|form", "building floor zone resource stage",
      "按楼栋、楼层和区域逐层定位。同名结果展示完整路径，切换范围清掉失效选择。",
      "层级不完整时按已知区域检索。",
    ],
    "res-map": [
      "房间资源分布图", "collection|chart", "zone room position resource stage",
      "按可靠位置展示房间与资源。选中后在详情重复完整位置和状态。",
      "无位置的对象留在分组清单，不编造平面位置。",
    ],
    "res-cards": [
      "多密度资源卡片", "collection", "zone resource stage",
      "按区分组查找单项，标准与紧凑密度共用选中标识。大批量按组折叠、分页。",
      "标识不可靠时仅核对文字记录，关闭跨页选择。",
    ],
    "res-timeline": [
      "可展开的资源时间轴", "collection|chart|timeline", "zone resource stage now forecast",
      "先按区查看周转计划，展开到单项。当前时刻与预计释放分开，预计释放不计入可用量。",
      "没有可靠时钟或预计时刻时只列已知状态与时刻。",
    ],
    "res-transfer": [
      "跨区域资源转移面板", "command|collection|form", "zone resource stage record sourceResource available",
      "固定业务记录与原位置，跨区选择后核对目标。提交前重验两端状态，成功后同步来源、目标和统计。",
      "缺原占用、目标可用性、权限或提交接口时仅保留核对。",
    ],
    routes: [
      "双向线路卡",
      "collection|chart",
      "origin destination",
      "合并同一对端点，只展示有依据的方向。数量短条共享全范围刻度。",
      "去掉任一端点后用可检索的记录列表。",
    ],
    map: [
      "线路地图",
      "collection|chart",
      "origin destination geo",
      "点位与卡片复用有序端点，密集站点保留可搜索清单。",
      "坐标缺失退回方向卡，缺路网时标直线示意。",
    ],
    volume: [
      "分时货量",
      "chart|collection",
      "site record deadline load",
      "按当前站点、方向和要求时段聚合，点柱查同范围记录。",
      "缺时间或同单位数量时退回到发明细。",
    ],
    capacity: [
      "可用运力",
      "collection|chart|command",
      "resource available capacity load",
      "先确认单位一致，再按单项需求核对每个可用资源的上限。",
      "上限、可用状态或需求不全时停止推荐。",
    ],
    deadlines: [
      "时限分组",
      "collection|chart",
      "record stage deadline now",
      "按同一时区计算剩余时间，已完成项移出，未知时限单列。",
      "缺当前时钟或阶段时仅显示截止时间。",
    ],
    exceptions: [
      "异常处置",
      "collection|command|form",
      "record alert",
      "风险提示关联具体记录，返回恢复筛选和处理位置。",
      "缺判定依据时去掉异常分组，保留普通队列。",
    ],
  };
  // Explicit component requests and automatic suggestions share the same evidence checks.
  function eligible(plan) {
    const {
      brief: { intent, fields: f },
      pageLayout: { mode },
    } = plan;
    if (mode === "facility") return resourceOrder({ ...plan.brief, access: plan.permission });
    const order =
      {
        routes: intent === "locate" ? ["map", "routes"] : ["routes", "map"],
        hub: ["volume", "capacity"],
        assignment: ["capacity"],
      }[mode] || (["shift", "queue", "monitor"].includes(mode) ? ["deadlines", "exceptions"] : []);
    return order.filter(
      (key) =>
        operations[key][2].split(" ").every((k) => f[k]) &&
        (key !== "capacity" || feasible(f)) &&
        (key !== "deadlines" || timed(f)),
    );
  }
  const exampleFor = key => key.startsWith("res-") ? "resources&item=" + key : "operations&item=ops-" + key;
  function named(plan, kind, name) {
    const key = Object.keys(operations).find(
      (k) => operations[k][0] === name && operations[k][1].split("|").includes(kind),
    );
    if (!key) return null;
    const enabled = eligible(plan).includes(key);
    return {
      key,
      enabled,
      example: enabled ? exampleFor(key) : null,
      fallback: operations[key][4],
    };
  }
  // References are local component examples. Never transfer mock data, permissions or copy.
  function reuse(plan) {
    const {
      brief: b,
      pageLayout: { mode },
      design: { component: c },
      permission,
    } = plan;
    const f = b.fields;
    const items = [];
    function add(name, example, keys, apply, fallback) {
      const bindings = Object.fromEntries(
        keys
          .split(" ")
          .filter((k) => f[k] && !(b.scope === "self" && f[k] === f.owner))
          .map((k) => [k, f[k]]),
      );
      items.push({ name, example, bindings, apply, fallback });
    }
    function operation(key) {
      const [name, , keys, apply, fallback] = operations[key];
      if (!keys.split(" ").every((k) => f[k])) return;
      const extra =
        {
          routes: "record load distance stage",
          map: "record",
          volume: "origin destination",
          capacity: "record site",
          "res-transfer": "building floor room load capacity",
          "res-cards": "building floor room available",
          "res-map": "building floor",
          exceptions: "stage deadline",
        }[key] || "";
      add(
        name,
        exampleFor(key),
        keys + " " + extra,
        key === "routes" && !f.load ? "合并同一对端点，按方向查看，不推算货量。" : apply,
        fallback,
      );
    }
    const requested = b.component && named(plan, c.kind, c.name);
    const precise = b.component && !requested && c.example?.includes("&item=");
    if (precise) {
      // A named control is the entire scope, even if its host page also has charts.
      const keys = {
        "fields&item=list-pagination": "record order stage group",
        "choice&item=ck-period": f.time ? "time" : "start deadline",
      };
      add(c.name, c.example, keys[c.example] || "", c.structure, c.gates[0] || c.compact);
    } else if (!b.component || requested || ["chart", "collection"].includes(c.kind)) {
      if (requested?.enabled) operation(requested.key);
      for (const key of eligible(plan)) if (key !== requested?.key) operation(key);
    } else if (c.example) add(c.name, c.example, "", c.structure, c.gates[0] || c.compact);
    // Match the active surface, not every module available in the template.
    const trendControl = b.component && c.example === "charts" && mode === "comparison";
    if (!items.length && (!b.component || trendControl) && !plan.admin.reference) {
      const visible = (...keys) =>
        distinct(...keys.map((k) => f[k])) &&
        !(b.scope === "self" && keys.some((k) => f[k] === f.owner));
      const commerce = !b.component && plan.template === "commerce";
      const id = plan.template === "commerce" ? "order" : "record";
      const fulfillment = commerce && plan.admin.entry === "fulfillment";
      const products = commerce && plan.admin.entry === "products";
      const orders = commerce && plan.admin.entry === "orders";
      const trend = mode === "comparison" && !fulfillment && visible("time", "metric");
      let rows;
      if (trend) {
        const source = visible("time", "metric", id);
        const series = visible("time", "metric", "group") && f.group !== f[id];
        rows = source ? id + " time" + (series ? " group" : "") : "";
        add(
          source ? "趋势与来源明细" : "趋势读数",
          "charts&item=chart-quality",
          "time metric" + (series ? " group" : "") + (source ? " " + id : ""),
          "用指针和方向键查看同一时点，缺测处断开。" +
            (source ? "确认后按当前范围核对来源，返回恢复选点。" : "仅显示汇总读数。"),
          "缺历史时只作分组或明细核对，缺独立标识时隐藏逐条定位。",
        );
      } else if (fulfillment && visible("time", "stage", "order")) {
        rows = "order time stage";
        add(
          "点阵时段卡",
          "cards&item=dc-wait",
          rows,
          "迁移时段选择与前后步进。按时段和阶段去重计单，选择后核对同范围订单。",
          "缺时段、阶段或独立订单标识时保留清单，禁用计数联动。",
        );
      } else if (products && visible("product", "metric", "time", "order")) {
        rows = "order time product";
        add(
          "商品贡献排行",
          "charts",
          "product metric",
          "复用同刻度横条和数值列，按商品核对来源订单。",
          "缺行级归属时只列订单，不把整单金额重复算给每种商品。",
        );
      } else if (orders && visible("order")) {
        rows = visible("order", "stage") ? "order stage" : "order";
      } else if (mode === "table" && b.volume === "large" && visible("record", "time")) {
        rows = "record time";
      }
      if (!b.component && (trend || (rows && (products || fulfillment))))
        add(
          "日期范围",
          "choice&item=ck-period",
          "time",
          "确认期间后同步汇总与明细，比例用同范围分子和分母重算。取消保留原条件。",
          "时间边界不明或仅有快照时保留当前范围。",
        );
      if (rows && !b.component)
        add(
          "列表分页",
          "fields&item=list-pagination",
          rows,
          "仅长明细分页，筛选回首页，汇总覆盖全部结果，详情返回恢复页码与选中行。",
          "单页时收起翻页，缺稳定标识时取消跨页选择，未知总量时不推算末页。",
        );
    }
    if (!items.length) {
      const generic = {
        table: [
          "检索与分页",
          "fields",
          "record order stage group owner",
          "对齐稳定列轴，展开与返回保留条件。",
          "标识不可靠时不做跨页选择。",
        ],
        queue: [
          "主从队列",
          "widgets",
          "record stage owner deadline",
          permission === "read"
            ? "选中行和详情重复同一标识，仅核对已有状态。"
            : "选中行和详情重复同一标识，处置结果回写本行。",
          "无时限时保持原有队列顺序。",
        ],
        comparison: [
          "来源核对",
          "fields",
          "record order stage group",
          "仅核对可见字段与当前范围。",
          "缺独立维度或指标时省略统计联动。",
        ],
        ranking: [
          "同刻度排行",
          "charts",
          "metric group stage owner",
          "名称和数值各守一列，选组后查看来源。",
          "分组不可靠时只显示原始明细。",
        ],
        board: [
          "阶段看板",
          "widgets",
          "stage owner",
          permission === "read" ? "只查看各阶段记录，保留所选分组。" : "阶段变化同步更新两个分组。",
          "阶段缺失或数据量大时用筛选表。",
        ],
        dates: [
          "日期范围",
          "choice&item=ck-period",
          "start deadline",
          "按日期切换清单，今天和所选日期分别标注。",
          "单个时间点不做冲突判定。",
        ],
        time: [
          "日程与区间",
          "widgets",
          "start end interviewer group",
          "共享时间轴，详情回到原区间。",
          "缺任一端点时改用日期或时刻列表。",
        ],
        track: [
          "媒体定位",
          "tactile&item=tk-wave",
          "frame duration fps track",
          "保持游标与预览同步。",
          "缺时基时只列版本。",
        ],
        music: [
          "音频试听定位",
          "tactile&item=tk-wave",
          "music rights",
          "切换曲目停止上一首，试听和应用分开。",
          "无波形采样时改用时间进度条。",
        ],
        space: [
          "空间控制",
          "motion&case=space",
          "zone geo station setting metric",
          "选区只影响对应设备，实测和目标分开。",
          "无位置时保留设备清单。",
        ],
        allocation: [
          "额度试算",
          "motion&case=cash",
          "budget allocated committed group",
          "试算和实际流水隔离。",
          "缺承诺下限时只保留金额。",
        ],
        map: [
          "点位与清单",
          "motion&case=space",
          "geo",
          "只迁移选点联动，清单保留无位置的对象。",
          "无位置依据时仅用清单。",
        ],
        gallery: [
          "资源网格",
          "templates",
          "preview version product",
          "标题与预览共同标识对象，保留文字筛选。",
          "缺图时用属性行。",
        ],
        form: [
          "字段与校验",
          "fields",
          "stage",
          "标签、校验与对应输入紧邻。",
          "无写权限时仅核对字段。",
        ],
        matrix: [
          "层级选择",
          "choice&item=ck-team",
          "",
          "复用部分选中表达，角色和权限维度固定。",
          "无权限关系数据时隐藏推断结果。",
        ],
        conversation: [
          "会话与上下文",
          "widgets",
          "thread",
          "只迁移选择和返回方式，每个对象隔离上下文。",
          "无消息时退回处理队列。",
        ],
        monitor: [
          "异常与状态",
          "feedback",
          "alert station",
          "区分业务异常、加载失败与未采集。",
          "没有可靠判定时只呈现读数。",
        ],
        hub: [
          "站点主从列表",
          "widgets",
          "site origin destination record",
          "选站后重算关联记录。",
          "缺方向信息时只列站点。",
        ],
        jobs: [
          "岗位与申请",
          "widgets",
          "job candidate stage",
          "以岗位和申请共同定位。",
          "缺申请数据时隐藏人数。",
        ],
        profiles: [
          "对象档案",
          "widgets",
          "job candidate stage",
          "切换保留岗位，更新当前对象。",
          "缺阶段时仅核对资料。",
        ],
      };
      const spec = generic[mode];
      if (spec) add(...spec);
    }
    if (
      b.component && c.example &&
      !items.some((i) => i.example === c.example || i.example.startsWith(c.example + "&item="))
    )
      add(c.name, c.example, "", c.structure, c.gates[0] || c.compact);
    return {
      items,
      scope:
        (b.scope === "self" ? "仅本人范围。" : "") +
        {
          read: "保留查询与定位，隐藏写入。",
          review: "变更先复核，提交后等回执。",
          write: "核实可执行状态和接口，失败还原。",
        }[permission],
      verify: "先定位项目已有控件，核对字段、权限和交互。只补缺失能力，验证选中与返回，再移除一项关键依据检查降级。",
    };
  }
  const api = { fields, layouts, presets, resourcePresets, named, decide, reuse };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitPatterns = api;
})();
