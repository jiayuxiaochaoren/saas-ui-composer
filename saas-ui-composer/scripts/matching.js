// Candidate eligibility is checked independently for each task, never by the
// acceptance of a "primary" component. No business data or props are fabricated.
(function () {
  "use strict";

  const words = s => s ? s.split(" ") : [];
  const sets = s => s.split("|").map(words);
  const owns = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const string = x => typeof x === "string" && x.trim().length > 0;
  const writes = new Set(words(
    "weft-impact prism-review prism-recover res-transfer card-solid card-glow fk-guard fk-archive fk-reorder fk-rename fk-version fk-team fk-inbox " +
    "ui-field tk-hold tk-sync tk-linked tk-vote pk-quantity pk-money pk-aspect pk-rating pk-shortcut ck-book ck-repeat ck-quiet"
  ));

  // A task can collect different visual treatments. The native capability is
  // always a task as well. Other proposals must still bind their own roles.
  const also = {
    "ui-field":"text-input date-input quantity money-input",
    "ui-actions":"action-group",
    "ui-matrix":"dimension-values",
    "ui-table": "compare gallery identify queue inspect history-list trace grouped group picking pick board advance ledger reconcile ranking rank compare-groups breakdown donut group-amounts deadlines exceptions",
    "ui-ranking": "rank compare-groups donut breakdown group-amounts",
    "ui-donut": "breakdown compare-groups ranking group-amounts",
    "dc-money": "reconcile compare-groups ranking donut breakdown",
    "ui-trend": "daily-amount service-volume hourly time-series",
    "chart-panels": "trend time-series",
    "dc-volume": "trend time-series wait-minutes",
    "live-income": "trend time-series amount-summary",
    "card-integrated": "trend time-series",
    "dc-wait": "service-volume hourly",
    "live-calendar": "daily-amount trend time-series",
    "ui-progress": "capacity completion",
    "dc-capacity": "occupancy",
    "dc-flag": "alert exception-count",
    "ui-segment": "select single-select",
    "ui-select": "segment single-select",
    "ui-filters": "filter",
    "ck-tags": "bounded-check reviewers",
    "ck-team": "reviewers multi-select",
    "fk-privacy": "amount-summary",
    "card-texture": "mask",
    "tk-hold": "confirm",
    "fk-inbox": "queue-summary",
    "fk-guard": "hold",
    "ld-spinner": "loading",
    "ld-skeleton": "loading",
    "live-timeline": "history-list trace",
    "weft-board": "advance",
    "weft-deps": "gantt",
    "weft-gantt": "dependencies",
    "prism-steps": "run-path run-progress",
    "prism-factory": "run-steps",
    "prism-ring": "run-steps",
    "ops-deadlines": "queue inspect",
    "ops-exceptions": "queue inspect",
    "ops-routes": "route-map",
    "ops-map": "routes",
    "res-map": "resource-list availability",
    "res-cards": "resource-map availability gallery",
    "res-timeline": "resource-list resource-map"
  };

  // Field roles, not prop names, route-specific labels or catalogue keywords.
  // A control's value may itself be an input model (e.g. a range or selection).
  // A relation and its intended operation can recall alternatives independently
  // of the page type. Each still has to pass its own binding and scope rules.
  const relations = {
    "records/compare": ["table"],
    "images/identify": ["table","resource-list"],
    "dimensions/pick": ["matrix","table"],
    "groups/inspect": ["table"],
    "stages/advance": ["board","table"],
    "events/trace": ["contact-history","table"],
    "exceptions/inspect": ["exceptions","deadlines","table"],
    "groups/compare": ["ranking","donut","group-amounts","table"],
    "time/compare": ["trend","hourly","service-volume","daily-amount","receipt-panels"],
    "capacity/inspect": ["capacity","progress"],
    "dimensions/inspect": ["matrix","table"],
    "steps/trace": ["run-steps","run-path","run-progress"],
    "intervals/trace": ["gantt","dependencies"],
    "resources/locate": ["resource-map","resource-list","availability"]
  };
  const roles = {
    "ui-field":"value|quantity|count|metric|amount|price",
    "ui-actions":"action",
    "ui-matrix":"variant quantity|variant value",
    "ui-search": "query|value|record|product|customer|order|group|owner|account|station|resource|run|project|candidate",
    "ui-select": "value|options|record|stage|group|time|metric|product|owner|resource|site|category|direction|variant|customer|order|currency",
    "ui-segment": "value|options|record|stage|group|time|metric|product|owner|resource|site|category|direction|variant|customer|order|currency",
    "ui-filters": "query|value|stage|group|time|metric|product|owner|resource|site|record|alert|direction|variant",
    "dc-volume": "time quantity|time record elapsed|time metric",
    "weft-board": "record stage|order stage|product stage|resource stage|candidate stage",
    "weft-flow": "project record group stage",
    "weft-ridge": "project record start end load workCalendar",
    "weft-swatches": "project record owner checklist|project record owner checks",
    "widgets": "deals renewals payments visits",
    "chart-panels": "time metric group",
    "motion-revenue": "record time metric group",
    "live-event": "record customer time owner",
    "live-calendar": "time metric",
    "card-solid": "record resource available",
    "card-cutout": "resource available total",
    "card-glow": "brightness enabled|value enabled",
    "dc-summary": "record stage owner",
    "pk-quantity": "value|quantity|count",
    "pk-price": "value|start end|min max|metric",
    "pk-aspect": "value|width height",
    "pk-money": "value|metric|amount|price",
    "pk-rating": "value|rating",
    "ck-period": "value|time|start end|start deadline",
    "ck-team": "members|owner|value",
    "ck-tags": "value|options|members|group|owner|stage|product|variant|tags|customer|resource|site|direction|record|order|currency",
    "ck-area": "value|areas",
    "ck-book": "value|time",
    "fk-team": "members|owner|value",
    "fk-privacy": "metric|amount|value",
    "fk-reorder": "record|value|items",
    "fk-inbox": "value|items|group stage|group count|stage record|stage order|stage product",
    "fk-rename": "value|name",
    "tk-hold": "value|action|record|order|stage|enabled",
    "fk-guard": "value|action|record|order|stage|enabled",
    "fk-archive": "value|record",
    "tk-sync": "value|enabled",
    "tk-focus": "value|enabled",
    "ui-feedback": "value|result|action|record|order|stage|status|message|product|customer|run|candidate|resource|account|project|station",
    "ld-spinner": "value|request|loading|action|record|state",
    "ld-skeleton": "value|request|loading|action|record|state"
  };
  // A useful standalone example isn't automatically safe to populate in a host.
  const fixed = {
    "tk-steps": "交接清单的三项文案固定",
    "tk-deps": "关联的导出项固定",
    "tk-cap": "仅支持预设通知渠道，业务限选可用 ck-tags",
    "tk-tier": "仅有预设五档日志留存天数",
    "tk-tools": "仅有预设三种提醒天数",
    "tk-wave": "波形使用内置样例",
    "tk-split": "前后对照图为内置样例",
    "tk-linked": "子开关的业务文案固定",
    "fk-version": "仅用于预设图表样式历史",
    "ck-price": "套餐价格是内置样例"
  };
  const limits = {
    "ui-table": "按稳定键定位，图册需提供图片列，队列需另接处置动作",
    "ui-ranking": "排序、主数值和占比使用同一指标，不可加时关闭占比",
    "ui-donut": "互斥分组、非负且可加，零总量隐藏占比",
    "weft-board": "绑定真实阶段和稳定键，移项与返工由宿主核验",
    "dc-money": "同币种分组金额，通过稳定分组键筛选同范围明细",
    "dc-flag": "明确命中条件并按记录键去重，未到期不得标为逾期",
    "pk-money": "按整数分提交，由宿主校验币种与精度",
    "pk-quantity": "从业务约束读取上限、下限和步长",
    "ld-spinner": "局部等待时保留原数据，回执到达后销毁",
    "ld-skeleton": "仅在首载按真实内容尺寸占位",
    "tk-hold": "长按和键盘二次确认需要等价，提交由宿主处理",
    "fk-guard": "明确确认文案与撤销边界，提交由宿主处理"
  };
  function profiles(components) {
    return components.filter(c => c.usage === "component").map(c => {
      const {id, capability, name, layout, relation, interaction} = c;
      const tasks = [capability, ...words(also[id])];
      const requires = roles[id] ? sets(roles[id]) :
        c.requires?.length ? c.requires.map(keys => [...keys]) : [["value"]];
      if (["ui-ranking","ui-donut","dc-money"].includes(id)) requires.push(["direction","metric"]);
      if (["ui-ranking","ui-donut"].includes(id))
        requires.push(...requires.map(([dimension])=>[dimension,"quantity"]));
      const relationsFor = Object.keys(relations).filter(k=>relations[k].includes(capability));
      return {
        id, name, capability, layout, tasks, requires, relation, interaction, relations:relationsFor,
        auto: !fixed[id], writeOnly: writes.has(id),
        limits: fixed[id] || limits[id] || c.adapt || relation
      };
    });
  }


  // Explicit metadata outranks a label. A unit price, median or percentage
  // never supplies the denominator of a contribution chart.
  function classify(b, h) {
    const label = b.metric || b.amount || b.quantity || b.value || "";
    const rate = /^(rate|ratio|percent|percentage|price)$/i.test(h.metricType) ||
      /比率|占比|平均|均值|均价|单价|中位|[率%％]$|ratio|rate|average|price/i.test(label);
    const quantity = /^(quantity|count)$/i.test(h.metricType) ||
      /数量|件数|笔数|单数|销量|count|quantity|^qty$/i.test(label) || !!b.quantity && !b.metric;
    const money = !quantity && !rate && (h.currency || b.currency ||
      /^(amount|money|currency)$/i.test(h.metricType) ||
      /金额|实付|收入|收款|回款|成交额|销售额|营收|支出|费用|余额|货款|amount|revenue|income|cost|gmv/i.test(label) ||
      /^(元|¥|￥|cny|rmb|usd|eur|gbp)$/i.test(h.unit));
    const grain = h.grain || b.time || "";
    const hourly = /逐时|每小时|按小时|小时|分时|\b(hour|hourly)\b/i.test(grain);
    const daily = !hourly && /逐日|每日|按日|日期|日$|\b(day|date|daily)\b/i.test(grain);
    return {rate, quantity, money:!!money, hourly, daily};
  }
  const grouped = new Set(words("ranking rank compare-groups donut breakdown group-amounts"));
  const yuan = new Set(words("dc-money live-income live-calendar card-gradient chart-quality chart-panels live-deal motion-cash motion-revenue fk-privacy"));
  const amount = new Set([...yuan,"card-texture"]);
  const nonNegative = new Set(words("ui-trend ui-donut ui-ranking dc-money live-income live-calendar dc-volume dc-wait card-integrated dc-capacity ui-progress"));
  const counts = new Set(words("ui-progress dc-capacity"));
  const controls = new Set(words("ui-select ui-segment"));
  const identities=words("record order product customer resource candidate account project run station");
  function reject(p, task, b, h, m) {
    const {id} = p;
    if (!p.auto) return p.limits + "，不可自动接入业务。";
    if (h.permission === "read" && (p.writeOnly && !(id === "fk-inbox" && h.inboxMode === "queue") || h.write === true))
      return "当前权限只读，不能提交此操作。";
    if ((id==="ui-actions" && h.permission==="read" && h.write!==false && !h.readOnly) ||
        (id==="ui-matrix" && h.permission==="read" && h.editable)) return "只读位置不能发起写操作。";
    if (h.shape==="dimensions" && h.sameUnit===false) return "维度组的数值单位不一致。";
    if ((id==="ui-matrix" || id==="ui-field" && task==="matrix") && (h.sameUnit===false || h.step<=0 ||
        h.max<h.min || h.maxTotal<h.minTotal ||
        h.dimensions && (!Array.isArray(h.dimensions) || h.dimensions.length<2 ||
          !h.dimensions.every(string) || new Set(h.dimensions).size!==h.dimensions.length)))
      return "规格组需要同单位、独立维度和有效数值范围。";
    if (id==="ui-field" && h.inputType && !["text","number","date","money","quantity","email","tel","url","time"].includes(h.inputType))
      return "原生字段不支持指定输入类型。";
    if (id==="ui-field" && h.taxSplit) return "原生单值字段不包含税额拆分。";
    if (id==="ui-field" && ["money-input","quantity"].includes(task) && (h.step<=0 || h.max<h.min))
      return "需要有效步长与上下限。";
    if (id==="ui-field" && task==="quantity" && (m.money || m.rate)) return "金额与比率不可作为数量。";
    if (id==="ui-field" && task==="money-input" && (m.quantity || h.precision>2 ||
      [h.step,h.min,h.max].some(x=>Number.isFinite(x) && Math.abs(x*100-Math.round(x*100))>1e-7)))
      return "金额精度超出整分，禁止自动截断。";
    if (id==="pk-money" && h.live) return "失焦时才提交值，不适合逐键联动。";
    if (h.strictLayout && h.strictLayout !== p.layout) return "不适合指定的 " + h.strictLayout + " 容器。";
    if (!p.requires.some(required => required.every(k => owns(b,k))))
      return "缺少可见的独立字段，需要 " + p.requires.map(a=>a.join(" + ")).join(" 或 ") + "。";
    if (grouped.has(task) && !(b.metric || b.quantity)) return "缺少可核对的指标。";
    if (id === "ck-team" && task === "multi-select" && !b.members && !b.owner)
      return "普通多选没有组织层级。";
    if (["identify","gallery"].includes(task) && !b.preview) return "图文核对需有可见图片。";
    if (id==="ui-matrix" && (task==="pick" || task==="picking" && h.operation!=="inspect" || task==="detail") &&
        (!b.quantity || !identities.some(k=>b[k]))) return "缺少稳定对象键或分项数量。";
    if (id === "ui-table") {
      if (["advance","board"].includes(task) && !b.stage) return "缺少阶段，无法核对工序。";
      if (["trace","history-list"].includes(task) && !b.time) return "缺少可排序的事件时间。";
      if (["inspect","queue"].includes(task) && !(b.alert || b.stage)) return "没有待处置对象的识别条件。";
      if (["pick","picking"].includes(task) && !(b.quantity && b.variant)) return "拣选需同时提供规格与数量。";
      if (["group","grouped"].includes(task) && !b.group) return "缺少分组键。";
    }
    if (controls.has(id) && (h.multiple || h.range === true)) return "多选或连续区间不能绑定单选。";
    if (id === "ui-segment" && (h.optionCount > 5 || h.dynamic || h.longLabels))
      return "选项多、名称长或动态变化，改用下拉。";
    if (id === "ck-period" && (h.presetsOnly || h.range === false)) return "仅允许预设期间。";
    if (id === "list-pagination" && (h.cursor || h.knownTotal === false || h.summary || h.pagination === "cursor"))
      return "摘要或未知总量不能推算总页数。";
    if (id === "weft-board" && (h.exclusive === false || h.stageCount < 2)) return "分栏需要至少两个互斥状态。";
    if (id === "ld-skeleton" && (h.initial === false || h.refresh || b.action)) return "刷新或局部操作时应保留已有内容。";
    if (id === "pk-quantity" && (m.money || m.rate || h.step <= 0 || h.max < h.min))
      return "数量需要可用的步长和上下限，不能用金额或比率代替。";
    if (id === "pk-money" && (m.quantity || h.precision > 2 ||
        [h.step,h.min,h.max].some(x=>Number.isFinite(x) && Math.abs(x*100-Math.round(x*100))>1e-7)))
      return "需要可精确转换为整数分的金额。";
    if (id === "motion-space" && h.count != null && h.count !== 3) return "平面图仅支持三个区域。";
    if (id === "chart-panels" && (!m.daily || !m.money || h.exclusive===false ||
        h.additive===false || h.nonNegative===false || h.mixedCurrency || h.groupCount===0 ||
        h.count!=null && ![7,14,30].includes(h.count))) return "需要逐日、互斥、同币种分组金额，期间为 7、14 或 30 天。";
    if (id === "chart-quality" && (h.groupCount !== 3 || !m.daily || ![14,60].includes(h.count)))
      return "需要三个真实套餐的逐日回款，趋势对照仅支持 14 或 60 天。";
    if (id === "motion-cash" && h.groupCount > 4) return "最多支持四个同月预算科目。";
    if (id === "dc-flag" && !b.alert && !h.condition && !/逾期/.test(b.stage || "") &&
        /逾期|overdue/i.test(h.goal || "")) return "未提供逾期条件，不能只凭状态计算逾期。";
    if (id === "ui-progress" && !(b.completed && b.total || (b.used || b.load) && b.capacity || h.completionRule))
      return "阶段不是完成率，需提供完成规则或可核验分子分母。";
    if (counts.has(id) && (h.sameScope === false || h.denominator <= 0 ||
        h.numeratorUnit && h.denominatorUnit && h.numeratorUnit !== h.denominatorUnit))
      return "分子分母必须同范围、同单位且分母为正。";
    if (h.nonNegative === false && nonNegative.has(id)) return "原件只支持非负量。";
    if (h.sameUnit === false && (grouped.has(task) || counts.has(id) || nonNegative.has(id)))
      return "单位不相同，不能在同一量程比较。";
    if ((h.mixedCurrency || h.sameCurrency === false || Array.isArray(h.currency) && new Set(h.currency).size > 1) &&
        (amount.has(id) || m.money && id !== "ui-table")) return "多个币种须先分组或统一换算。";
    if (yuan.has(id) && h.currency && !/^(CNY|RMB|人民币|元|¥|￥)$/i.test(h.currency))
      return "该原件固定按人民币展示。";
    if (amount.has(id) && (b.metric || b.amount || b.quantity || b.value) && !m.money &&
        !(["mask","amount-summary","daily-amount","group-amounts","month-amount"].includes(task) && !m.rate && !m.quantity))
      return "缺少金额口径，不能用件数、比率或单价作为总额。";
    if (id === "ui-donut" && (h.exclusive === false || h.total === 0 ||
        !(m.money || m.quantity || h.additive === true))) return "没有非零、可加总的互斥分组依据。";
    if ((m.rate || h.additive === false) &&
        ["dc-money","ui-donut","live-income","dc-volume","card-gradient"].includes(id))
      return "该指标不可加总，不能计算贡献或汇总金额。";
    if (id === "live-calendar" && !(h.calendarMonth || b.month || task === "month-amount"))
      return "自然月数据需从当月第一日开始。";
    if (["live-income","live-calendar"].includes(id) && (!m.daily || h.count > 31 || h.complete === false))
      return "需要 1 至 31 天按日对齐的金额。";
    if (id === "dc-volume") {
      if (b.elapsed && b.record && !b.quantity) {
        if (!m.hourly || h.count > 24) return "需同时提供逐小时会话量与平均等待分钟数。";
      } else if (!m.daily || h.count > 31 || h.complete === false || m.money || (!b.quantity && !m.quantity))
        return "需要至多 31 天完整的同单位日业务量。";
    }
    if ((id === "card-integrated" || id === "dc-wait") &&
        (!m.hourly || h.count > 24 || h.complete === false)) return "需要连续 1 至 24 小时的数据。";
    if (id === "card-integrated" && b.elapsed && !b.quantity && !b.metric && !b.load)
      return "等待时长不可替代逐时业务量。";
    return "";
  }


  // Scores express fit, not a probability or a diversity quota. Stable ties
  // preserve catalogue order. Signals make each recommendation replayable.
  function rank(p, task, b, h, m) {
    const {id,name,capability,layout} = p, reasons = [];
    let score = 60;
    function add(points,reason) {
      score += points;
      reasons.push({points,reason});
    }
    if (h.shape && h.operation) add(4,"数据关系与所需操作一致");
    if (h.native && ["ui-field","ui-select"].includes(id)) add(18,"直接参与原生校验与表单提交");
    if (capability === task) add(12,"直接支持目标任务");
    if (grouped.has(task) && id === "ui-ranking") add(3,"保留同尺度逐项核对");
    if (grouped.has(task) && id === "ui-donut") add(2,"保留整体与分组关系");
    if (h.preferredLayout === layout) add(8,"适合当前容器");
    const compact = h.density === "compact" || h.width < 360 || h.device === "mobile";
    if (compact && ["ui-select","ui-progress","ld-spinner","fk-privacy"].includes(id))
      add(8,"紧凑位置操作更短");
    if (compact && id === "ui-segment" && h.optionCount >= 4) add(-8,"窄栏平铺易换行");
    if (!compact && id === "ui-segment" && h.optionCount >= 2 && h.optionCount <= 4)
      add(14,"少量互斥选项可直接并排核对");
    if (h.task === "reconcile" && id === "dc-money" && b.stage) add(10,"按结算状态定位原单");
    if (h.task === "advance" && id === "weft-board") add(10,"按当前工序推进对象");
    if (h.task === "inspect" && ["ops-exceptions","ops-deadlines"].includes(id)) add(8,"先核对待处理队列");
    if (h.task === "trace" && id === "live-timeline") add(8,"按时间定位同一客户记录");
    if (h.task === "analyze" && id === "ui-trend") add(8,"保留各时点读数和下钻");
    if ((h.compare || h.comparison) && id === "ui-trend") add(14,"需要同期对照");
    if (h.initial && id === "ld-skeleton") add(12,"首载按内容占位");
    if (h.refresh && id === "ld-spinner") add(12,"局部刷新保留旧内容");
    if (h.priority === "primary" && ["chart","board","list"].includes(layout)) add(6,"主区域保留可核对细节");
    if ((h.priority === "secondary" || h.summary || h.task === "overview") && layout === "summary")
      add(6,"摘要位置优先概括与定位");
    if (id === "ui-ranking" && (h.groupCount > 6 || h.task === "rank")) add(14,"逐项比较名次和差异");
    if (h.groupCount > 6 && ["ui-donut","dc-money"].includes(id)) add(-9,"分组较多，避免图例与卡片拥挤");
    if (Array.isArray(h.repeated) && h.repeated.includes(id) && ["summary","chart"].includes(layout))
      add(-5,"按同屏相邻区域的表达重复程度调整");
    const fit = [p.relation, p.limits !== p.relation ? p.limits : p.interaction];
    if (id === "ui-ranking" && (m.rate || h.additive === false)) fit.push("必须禁用占比");
    if (id === "fk-inbox" && h.inboxMode === "queue") fit.push("设置 inboxMode 为 queue，仅定位队列");
    const partial = id === "ui-table" && !["compare","table","ledger","reconcile"].includes(task) ||
      !!h.native && ["pk-quantity","pk-money","ui-segment"].includes(id);
    if (partial) add(-10,"部分能力需要宿主另行补足");
    if (partial && id!=="ui-table") fit.push("仅可借用独立交互，仍需适配原生表单提交、校验与重置");
    if (partial && id==="ui-table") fit.push("仅复用行列与定位，主体布局、分组及办理流程须由宿主实现");
    return {id,name,capability,layout,score,fit:fit.filter(Boolean).join("。"),reasons,...(partial ? {partial:true} : {})};
  }

  // Data relationships, target operations and interaction contracts form a
  // union. These signals do not relax the field/permitted-operation checks.
  const taskForRelation = {
    "records/compare":"table","stages/advance":"board","events/trace":"history-list",
    "exceptions/inspect":"queue","groups/compare":"compare-groups","time/compare":"trend",
    "capacity/inspect":"capacity","dimensions/inspect":"picking","steps/trace":"run-steps",
    "intervals/trace":"dependencies","resources/locate":"resource-list",
    "images/identify":"gallery","dimensions/pick":"picking","groups/inspect":"grouped"
  };
  const relationForTask = {
    table:"records/compare", compare:"records/compare", board:"stages/advance", advance:"stages/advance",
    queue:"exceptions/inspect", inspect:"exceptions/inspect", picking:"dimensions/pick", pick:"dimensions/pick",
    gallery:"images/identify", identify:"images/identify", grouped:"groups/inspect", group:"groups/inspect",
    "history-list":"events/trace", trace:"events/trace", ranking:"groups/compare", donut:"groups/compare",
    "group-amounts":"groups/compare", trend:"time/compare", "time-series":"time/compare",
    capacity:"capacity/inspect", progress:"capacity/inspect", "run-steps":"steps/trace",
    gantt:"intervals/trace", dependencies:"intervals/trace", "resource-list":"resources/locate"
  };
  const views = {gallery:"gallery",identify:"gallery",queue:"queue",inspect:"queue",picking:"picking",pick:"picking",
    "history-list":"timeline",trace:"timeline"};
  function recall(p,task,relation,b,h) {
    const sources=[];
    if (p.tasks.includes(task)) sources.push(p.capability===task?"task":"alias");
    if (relation && p.relations.includes(relation)) sources.push("relation:"+relation);
    // A slot can draw from a compatible, independently bound interaction.
    // Do not turn a date into a range or a single button into a workflow.
    if (p.id==="ui-filters" && !h.native && !h.write &&
        (task==="search" && string(h.filterKey) || task==="select" && string(h.searchKey) && !h.multiple && !h.range))
      sources.push("interaction:filter");
    if (p.id==="ui-field" && task==="matrix" && h.editable && Array.isArray(h.dimensions))
      sources.push("composition:fields");
    if (p.id==="ui-ranking" && task==="inbox" && h.inboxMode==="queue" && b.group && b.count)
      sources.push("interaction:group-count");
    if (p.id==="ui-table" && task==="trend" && b.time && (b.metric || b.quantity) && (h.compare || h.comparison))
      sources.push("interaction:period-values");
    if (p.id==="ui-table" && task==="detail" && b.variant && b.quantity)
      sources.push("composition:dimension-rows");
    if (p.id==="ui-matrix" && task==="detail" && b.variant && b.quantity)
      sources.push("composition:dimension-values");
    return sources;
  }

  // A local primitive is not a replacement for the whole operation. Preserve
  // its fit as partial even if a recipe can supply all the missing pieces.
  function localFit(id,task,relation) {
    if (id==="ui-matrix" && relation==="dimensions/pick") return "只能核对单组维度，缺少逐单定位和需求与可用量的比较";
    if (id==="ui-field" && task==="matrix") return "单项录入需宿主另接分组合计与联动校验";
    if (id==="ui-table" && task==="trend") return "仅能逐期核对读数，不含趋势图与比较开关";
    if (task==="detail" && id!=="ui-detail") return "仅展示明细中的维度数量，不能替代对象详情与关闭返回";
    return "";
  }

  const nativeTypes = {"text-input":"text","date-input":"date","money-input":"money",quantity:"quantity"};
  function proposals(candidates,h,b,task,relation,library) {
    const plans=[], unavailable=[];
    const current = Object.hasOwn(views,task) && relation!=="dimensions/inspect" ? views[task] : null;
    const mobile = h.device==="mobile", narrow = mobile || h.width<=520;
    const actions = Array.isArray(h.rowActions) ? h.rowActions.filter(a=>string(a?.key) &&
      (h.permission!=="read" || a.readOnly===true)) : [];
    const readOnly = h.permission==="read";
    const status = !!(b.stage || b.alert);
    const parts = [...(status?["ui-status"]:[]),...(actions.length?["ui-actions"]:[])];
    const key=identities.find(k=>b[k]);
    for(const c of candidates) {
      const id=c.id;
      const renderer=id.startsWith("ui-")?"embedBusiness":"mount";
      const make=(suffix,props,reason,children=[],fit="full",render=renderer,evidence=[])=>{
        const planId=suffix?id+":"+suffix:id;
        if (children.some(k=>!library.has(k))) {
          unavailable.push({id:planId,reason:"缺少组合所需原件。"});
          return;
        }
        const plan={id:planId,component:id,parts:children,renderer:render,props,fit,reason,
          evidence:evidence.length?evidence:c.evidence,...(children.includes("ui-actions")?{rowActionKeys:actions.map(a=>a.key)}:{})};
        plans.push(plan);
        return plan;
      };
      if (id==="ui-table" && current) {
        const picking=current==="picking", timeline=current==="timeline";
        const children=picking?["ui-matrix",...parts]:parts;
        const roles=[key,...(picking?["variant","quantity"]:timeline?["time"]:current==="queue"?[b.stage?"stage":"alert"]:["preview"])];
        const expected = picking ? ["逐单对照各规格需求和实际可用量","dimensions[].requiredQty / availableQty"]
          : timeline ? ["按时间追溯事件，同刻保留稳定次序","time, id 为事件键"]
          : current==="queue" ? ["按状态逐项核对，操作按对象再次核权","status.label"]
          : ["按图辨认并保留缺图时的文字和键盘入口","pictureHTML"];
        const required=roles.filter(Boolean);
        const missing=picking && (!b.available || h.sameUnit===false || h.nonNegative===false || h.availableNonNegative===false);
        if (missing) unavailable.push({id:"ui-table:picking",reason:"需提供与需求量同规格、同单位且非负的可用量。"});
        else make(current,{view:current,...(narrow?{layout:"compact"}:{}),readOnly},
          expected[0]+"，宿主提供 "+expected[1]+"。",children,"full","renderWorkflow",picking?[...required,"available"]:required);
        // The alternate table intentionally keeps the same stable object keys.
        // Without stock evidence this displays order quantities only.
        const kinds=[...(timeline?["time"]:[]),"entity",...(picking?["matrix"]:[]),
          ...(status?["status"]:[]),...(actions.length?["actions"]:[])];
        const tabular=make(current+"-columns",{mobileLabels:true,readOnly},
          missing?"按单据和规格核对各分项数量，库存比较须另接可用量。":
          picking?"规格列传入含 requiredQty 和 availableQty 的维度组，保留逐单拣配与缺货核对。":
          timeline?"按事件键逐行排列时间和来源，宿主稳定排序。":
          current==="gallery"?"用带原图的对象列逐行对照。":"用状态列逐行核对，按权限绑定办理入口。",
          children,missing?"partial":"full","embedBusiness",picking&&!missing?[...required,"available"]:required);
        if(tabular) tabular.columns=kinds;
        continue;
      }
      const props={};
      if (id==="ui-field") {
        props.type=h.inputType || (Object.hasOwn(nativeTypes,task)?nativeTypes[task]:"text");
        if (task==="matrix") props.type="quantity";
        for(const k of ["min","max","step","required"]) if(h[k]!=null)props[k]=h[k];
      }
      if (id==="ui-matrix") {
        props.editable=!!h.editable && !readOnly;
        for(const k of ["min","max","step","minTotal","maxTotal"]) if(h[k]!=null)props[k]=h[k];
      }
      if (id==="ui-table") props.mobileLabels=true;
      if (id==="ui-detail") props.embedded=false;
      if (id==="ui-actions" || id==="ui-detail" || id==="ui-table") props.readOnly=readOnly;
      if (id==="ui-ranking" && task==="inbox") props.metric={field:"count",label:b.count,additive:false};
      if (id==="fk-inbox" && h.inboxMode==="queue") props.inboxMode="queue";
      const group=id==="ui-filters" && ["search","select"].includes(task);
      const children=group?["ui-search","ui-select"]:id==="ui-table" && !c.partial?parts:
        id==="ui-matrix" && props.editable?["ui-field"]:[];
      const basic=make("",props,group?"在同一筛选条内合并搜索、单选和重置，两个位置共用状态。":c.fit,children,c.partial?"partial":"full");
      if (group && basic) basic.combineWith=h.filterKey||h.searchKey;
      if (key && h.partner?.role===key && (id==="ui-detail" && h.partner.key==="table" ||
          id==="ui-table" && task==="table" && h.partner.key==="detail")) {
        const linked=make("master-detail",id==="ui-detail"?{...props,embedded:true}:props,
          "同范围列表与详情并排，选择、筛空、换页时按对象键同步，关闭后回到原行。",
          [...children,id==="ui-detail"?"ui-table":"ui-detail"],"full",renderer,[key]);
        if(linked)linked.combineWith=h.partner.key;
      }
      if (id==="ui-table" && b.group && ["table","compare","grouped","group"].includes(task)) {
        make("grouped",{mobileLabels:true,readOnly,groupBy:"group"},"按可见分组键排列相邻行，保留每条记录和行内入口。",parts,"full",renderer,[key,"group"]);
      }
      if (id==="ui-detail" && b.variant && b.quantity && h.sameUnit!==false)
        make("matrix",{...props},"以稳定维度键对照所选对象的分项，关闭后返回原对象。",["ui-matrix"],"full",renderer,[key,"variant","quantity"]);
    }
    return {plans,unavailable};
  }
  function match(components, request = {}, context = {}, legacy=false) {
    const {bindings:b = {}, capability:requested = request.task} = request;
    const explicit=requested==="relation";
    const relation = explicit ? request.shape+"/"+request.operation :
      !legacy && owns(relationForTask,requested) ? relationForTask[requested] : null;
    const task = explicit && owns(taskForRelation,relation) ? taskForRelation[relation] : requested;
    const h = {...context, ...request, strictLayout:context.layout,
      preferredLayout:request.layout || context.preferredLayout,
      permission:context.permission === "read" || request.permission === "read" ? "read" :
        context.permission || request.permission};
    if (grouped.has(task)) h.groupCount ??= h.count;
    const values = b && typeof b === "object" && !Array.isArray(b) ? Object.values(b) : [];
    let blocked;
    if (h.visible === false || h.authorized === false || h.permission === "none" ||
        context.visible===false || context.authorized === false || context.permission === "none" ||
        [context.hiddenFields,request.hiddenFields].some(fields=>Array.isArray(fields) &&
          fields.some(k=>owns(b || {},k) || values.includes(k))))
      blocked = "字段或操作超出可见范围。";
    else if (!values.length || !values.every(string) || new Set(values.map(x=>x.trim())).size !== values.length)
      blocked = "需要非空且互不重复的字段绑定。";
    const m = classify(b || {},h);
    const inventory=profiles(components), library=new Set(inventory.filter(p=>p.auto).map(p=>p.id));
    const checked=[], eligible=[], rejected=[];
    for (const p of inventory) {
      if (explicit && !owns(taskForRelation,relation)) continue;
      const sources=legacy ? ((explicit?p.relations.includes(relation):p.tasks.includes(task))?["legacy"]:[]) :
        recall(p,task,relation,b||{},h);
      if (!sources.length) continue;
      if (p.auto) checked.push(p.id);
      const bound = sources.includes("interaction:group-count") ? {group:b.group,quantity:b.count} : b;
      const reason=blocked || reject(p,task,bound,h,m);
      if (reason) rejected.push({id:p.id,reason,...(legacy?{}:{sources})});
      else eligible.push({p,sources,bound});
    }
    const rankFor=ctx=>eligible.map(({p,sources,bound})=>{
      const row=rank(p,task,bound,ctx,m);
      if(legacy) return row;
      row.sources=sources;
      row.evidence=sources.includes("interaction:group-count")?["group","count"]:
        p.requires.find(req=>req.every(k=>owns(bound,k)));
      const local=localFit(p.id,task,relation);
      if (local && !row.partial) {
        row.partial=true;
        row.score-=15;
        row.reasons.push({points:-15,reason:local});
      }
      if(local)row.fit=local;
      return row;
    }).sort((a,b)=>b.score-a.score);
    const candidates=rankFor(h);
    if (legacy) return {candidates,rejected};
    const {plans,unavailable}=proposals(candidates,h,b||{},task,relation,library);
    plans.sort((a,b)=>Number(a.fit==="partial")-Number(b.fit==="partial"));
    const responsive={}, variants={};
    for (const [mode,width] of [["desktop",1200],["narrow",480],["mobile",360]]) {
      const ctx={...h,width,device:mode==="mobile"?"mobile":"desktop",density:mode==="desktop"?"normal":"compact"};
      const ordered=rankFor(ctx);
      const best=ordered.map(c=>mode==="desktop" && plans.find(p=>p.id===c.id+":master-detail") ||
        plans.find(p=>p.component===c.id && p.fit==="full")).find(Boolean);
      responsive[mode]=best?.id || null;
      if(best?.renderer==="renderWorkflow") variants[mode]={layout:mode==="desktop"?"default":"compact"};
    }
    return {candidates,rejected,checked,plans,unavailable,responsive,variants};
  }
  const api = {match,profiles,relations};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitMatching = api;
})();
