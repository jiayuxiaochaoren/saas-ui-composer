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
  const layouts = {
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
  const matchesResource = (intent, f) =>
    intent === "triage" && (f.capacity || f.available || f.resource);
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
  function named(plan, kind, name) {
    const key = Object.keys(operations).find(
      (k) => operations[k][0] === name && operations[k][1].split("|").includes(kind),
    );
    if (!key) return null;
    const enabled = eligible(plan).includes(key);
    return {
      key,
      enabled,
      example: enabled ? "operations&item=ops-" + key : null,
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
          exceptions: "stage deadline",
        }[key] || "";
      add(
        name,
        "operations&item=ops-" + key,
        keys + " " + extra,
        key === "routes" && !f.load ? "合并同一对端点，按方向查看，不推算货量。" : apply,
        fallback,
      );
    }
    const requested = b.component && named(plan, c.kind, c.name);
    if (requested?.enabled) operation(requested.key);
    if (!b.component || requested || ["chart", "collection"].includes(c.kind)) {
      for (const key of eligible(plan)) if (key !== requested?.key) operation(key);
    } else if (c.example) add(c.name, c.example, "", c.structure, c.gates[0] || c.compact);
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
          "趋势与来源明细",
          "charts",
          "metric time group record order",
          "点选日期联动同一范围的来源行。",
          "缺历史时只作分组或明细核对。",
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
      if (
        mode === "comparison" &&
        f.record &&
        f.time &&
        f.metric &&
        f.group &&
        !(b.scope === "self" && f.group === f.owner)
      )
        add(
          "期间与分组筛选",
          "choice&item=ck-period",
          "time group record",
          "切换期间后同步分组结果与来源记录，比例按同范围分子、分母重算。",
          "缺明细标识时保留汇总并隐藏逐条定位。",
        );
    }
    if (b.component && c.example && !items.some((i) => i.example === c.example))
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
      verify: "对照实际控件的来源、字段、选中与返回。移除一项关键依据，再验证降级路径。",
    };
  }
  const api = { fields, layouts, presets, named, decide, reuse };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitPatterns = api;
})();
