// Resolve the first business decision before matching controls. These are task
// relationships, independent of module labels, industry, brand and theme.
(function () {
  "use strict";
  const scopes = { all: "授权全集", filtered: "全部筛选结果", page: "当前页", selected: "当前对象" };
  const fields = {
    variant: "规格维度", quantity: "业务数量", quantityPlan: "计划数量", unit: "统一计量单位",
    direction: "收付方向", balance: "剩余金额", used: "当前已用量",
    weekMetric: "本周逐日金额", monthMetric: "本月按五天分组金额",
  };
  // layout is the concrete arrangement. Family reuses the existing renderer,
  // colour policy, permissions and keyboard behaviours for this type of task.
  const rules = {
    identify: {
      layout: "gallery", family: "gallery", need: ["@ preview"],
      clue: /识别|选款|看图|按图|辨认|图册|挑选|预览|\b(?:preview|identify|gallery)\b/i,
      title: "图册与当前对象", parts: ["检索", "预览网格", "所选对象资料"],
      align: "统一预览比例、资料起始线和标识位置。换列后核对长名称、选中轮廓与资料栏。",
      wide: "先为资料栏保留可读宽度。按最小图宽和可扫读列数换行，超宽屏避免把全部图片挤在一排。",
      check: "换选对象核对图片、标识和属性。缺图仍有文字入口，窄屏返回原选中项。",
    },
    inspect: {
      layout: "queue", family: "queue", need: ["@ alert", "@ stage"],
      clue: /待检|质检|检验|复检|逐(?:条|件|笔|单).{0,5}(?:核验|审核|复核)|\b(?:inspect|triage)\b/i,
      title: "待核队列与所选依据", parts: ["待核范围", "对象队列", "当前记录与核对依据"],
      align: "队列与资料栏顶边对齐。依据与原值按单位对读，长内容单独滚动，操作按钮不压住末行。",
      wide: "队列常显当前项和状态。判断依据紧邻所选对象，核对前后值时保留单位和原始记录。",
      check: "连续选择两条记录，核对依据与操作对象同步。筛选为空时撤回旧详情。",
    },
    pick: {
      layout: "picking", family: "table", need: ["@ variant quantity"],
      clue: /拣货|配货|按规格备货|按尺码.{0,6}(?:发货|核对)|\b(?:pick|pack) orders?\b/i,
      title: "逐单分拣", parts: ["定位单号", "逐单分组", "规格与拣选量"],
      align: "跨单据保持规格列顺序，数量右对齐，缺少某规格时保留原位置。",
      wide: "每单独立分组，组内按规格对齐数量，单据状态只跟随本单。单据较多时整组分页。",
      check: "两单含相同规格时分别核对数量。检查尾页、零数量及不支持的规格。",
    },
    trace: {
      layout: "history", family: "table", need: ["@ time"],
      clue: /按时间追|追溯(?:操作|变更|事件)|操作轨迹|操作历程|时间顺序|变更历史|\b(?:event history|audit trail)\b/i,
      title: "事件轨迹", parts: ["时间范围", "按日分组的事件", "关联来源"],
      align: "时间与对象标识使用稳定的起点。跨日分隔清晰，展开摘要不挤压时间。",
      wide: "日期分组内按发生时间排列，标识对齐，长摘要在原处展开。先确定同一时刻的稳定次序。",
      check: "检查同一时间的多条事件及跨日翻页，从关联来源返回原事件。",
    },
    reconcile: {
      layout: "ledger", family: "table", need: ["@ direction metric", "@ stage metric"],
      clue: /对账|核销|收付|收款与付款|付款与收款|应收.{0,4}应付|分清.{0,4}收支|\breconcil(?:e|iation)\b/i,
      title: "分类账与逐笔核对", parts: ["分类及统计范围", "原单与金额列", "结算依据"],
      align: "汇总与明细共用同一货币格式，金额列右对齐。合计与行级操作分区。",
      wide: "按已知分类区分账目，金额和单位对齐。未确认币种、方向或加总口径时不展示净额。",
      check: "切换分类核对金额和笔数与原单一致，排除重复记录和跨币种合计。",
    },
    advance: {
      layout: "board", family: "board", need: ["@ stage"],
      clue: /按(?:阶段|工序|进度)|推进阶段|工序.{0,5}交期|阶段积压|流转进度|\b(?:kanban|by stage)\b/i,
      title: "阶段与在途对象", parts: ["范围", "互斥阶段分栏", "当前对象与阶段依据"],
      align: "列头顶边和阶段计数对齐。不同列按内容收尾，窄屏切换阶段时保留当前对象。",
      wide: "每个对象只进入当前阶段一栏，空列保留标题。未知阶段另列，未给顺序不得推断前后依赖。",
      check: "以稳定键逐列查重，合计与标示的范围一致。只读时锁定移项，复核时先确认。",
    },
    group: {
      layout: "grouped", family: "table", need: ["@ group"],
      clue: /逐组|分组(?:收货|核对|处理|汇总)|按.{1,9}(?:分组|收货|验收|批次汇总)|\bgroup(?:ed)? by\b/i,
      title: "分组摘要与组内单据", parts: ["分组入口", "组内记录", "选中单据"],
      align: "分组标题、小计和组内记录分层。分组共用数量列，行数不同的组按内容收尾。",
      wide: "分组标题汇聚同一范围的记录。行内保留原单标识与数量，跨页小计标明范围。",
      check: "选择另一组并定位原单。缺失组单列，跨页不得把局部小计当全量。",
    },
    overview: {
      layout: "overview", family: "trend", need: ["time metric"],
      clue: /经营总览|概览|先看.{0,5}(?:全局|趋势)|\boverview\b/i,
      title: "概览与行动入口", parts: ["口径与期间", "首要指标与变化", "可定位的依据"],
      align: "同口径读数使用共同基线。不同任务的入口各自靠近来源，避免等高填充空白。",
      wide: "主指标解释当前范围，相关趋势共用同一时间轴。后续行动紧邻其来源，不重复展示相同读数。",
      check: "切换期间后从重点数据追溯来源。空期、缺测和零值分别核对。",
    },
    analyze: {
      layout: "comparison", family: "trend", need: ["time metric"],
      clue: /分析走势|逐日对比|对比同期|趋势分析|\btrend analysis\b/i,
      title: "趋势与来源对照", parts: ["时间范围", "同口径指标对比", "所选时段明细"],
      align: "共用时间刻度并为单位预留空间，来源按最常比较的列对齐。",
      wide: "主图与证据共用期间，按时间定位原始观测。缺少分组时取消构成图。",
      check: "核算区间首尾和来源总量，核对切换指标后的单位与明细。",
    },
    compare: {
      layout: "table", family: "table", need: [""],
      title: "逐行核对", parts: ["筛选条件", "稳定列轴", "来源详情"],
      align: "固定对照列的次序和数值基线。行操作不挤压主值，长字段允许展开查全。",
      wide: "对齐同一字段与单位，标识靠近记录。没有稳定标识时只读核对，停用行级操作。",
      check: "筛选到单条、筛空再恢复。检查数字列对齐与返回页码。",
    },
  };
  const types = {
    amount: "card-texture", daily: "live-income", groups: "dc-money", period: "card-gradient",
    capacity: "dc-capacity", progress: "ui-progress", hourly: "card-integrated",
    volume: "dc-volume", flag: "dc-flag",
  };
  const record = x => x && typeof x === "object" && !Array.isArray(x);
  const valid = (map, x) => typeof x === "string" && Object.hasOwn(map, x);
  function validate(scene, knownFields) {
    if (!record(scene) || Object.keys(scene).some(k => !["action", "scope", "metrics", "metricsMode"].includes(k))
        || scene.metricsMode !== undefined && !["auto","append","replace","off"].includes(scene.metricsMode)
        || scene.action !== undefined && !valid(rules, scene.action)
        || scene.scope !== undefined && !valid(scopes, scene.scope))
      throw Error("scene 需使用已知的 action、scope、metricsMode 和 metrics。");
    if (["auto","off"].includes(scene.metricsMode) && scene.metrics?.length)
      throw Error("scene 若提供指标请使用 append 或 replace。");
    if (scene.metricsMode === "replace" && !scene.metrics?.length)
      throw Error("scene.replace 需明确指标，关闭请用 off。");
    if (scene.metrics === undefined) return;
    const keys = new Set();
    if (!Array.isArray(scene.metrics)) throw Error("scene.metrics 需要数组");
    for (const m of scene.metrics) {
      if (!record(m) || typeof m.key !== "string" || !m.key.trim() || m.key !== m.key.trim() || keys.has(m.key)
          || !valid(types, m.kind) || m.scope !== undefined && !valid(scopes, m.scope)
          || !Array.isArray(m.fields) || !m.fields.every(k => valid(knownFields, k))
          || new Set(m.fields).size !== m.fields.length)
        throw Error("scene.metrics 需要唯一区域 key、已知 kind 和 fields 字段角色数组，可另指定 scope。");
      keys.add(m.key);
    }
  }
  function visible(b) {
    return Object.fromEntries(Object.entries(b.fields).filter(([, v]) => b.scope !== "self" || v !== b.fields.owner));
  }
  const distinct = (f, keys) => keys.every(k => f[k]) && new Set(keys.map(k => f[k])).size === keys.length;

  // A noun (e.g. "products") cannot decide whether the user wants to recognise
  // an item, compare columns or process a queue. Prefer the first actionable
  // clause; an explicit relationship takes precedence over text inference.
  function decide(b) {
    const f = visible(b);
    const requested = b.scene?.action;
    const key = ["record", "order", "product", "resource", "account", "customer"].find(k => f[k]);
    const options = [];
    const add = action => {
      if (options.some(o => o.action === action)) return;
      const rule = rules[action];
      const sets = rule.need.map(s => s ? s.split(" ").map(k => k === "@" ? key || "record" : k) : []);
      const evidence = action === "compare"
        ? [key,"time","group","stage","variant","quantity","metric"].filter((k,i,all) =>
          k && f[k] && all.findIndex(label => f[label] === f[k]) === i)
        : sets.find(keys => distinct(f, keys));
      const supported = !!evidence;
      options.push({ action, layout: rule.layout, supported, evidence: evidence || [],
        reason: supported ? rule.title : "缺少可独立核对的 " + sets.map(a => a.join(" + ")).join(" 或 ") });
    };
    if (requested) add(requested);
    if (b.intent === "lookup" || b.scene) {
      for (const clause of b.goal.split(/[，。；、,]|再|然后/)) {
        if (/(?:不要|不需|无需|禁止|不用|不做)/.test(clause)) continue;
        const matches = Object.entries(rules).filter(([, rule]) => rule.clue?.test(clause));
        matches.sort(([,a],[,z]) => clause.search(a.clue) - clause.search(z.clue));
        for (const [action] of matches) add(action);
      }
    }
    if (b.scene && !options.length)
      add(({analyze:"analyze", advance:"advance", triage:"inspect", browse:"identify"})[b.intent] || "compare");
    if (!options.length && b.intent === "lookup" && (f.record || f.product)) add("compare");
    if (!options.length) return null;
    add("compare");
    const wanted = options[0];
    const chosen = wanted.supported ? wanted : options.find(c => c.action === "compare");
    chosen.selected = true;
    const scope = b.scene?.scope || (b.volume === "large" && ["advance","group","pick"].includes(chosen.action) ? "page" : "filtered");
    const rule = rules[chosen.action];
    const detail = chosen.evidence.length ? "，依据 " + chosen.evidence.map(k => "「" + f[k] + "」").join("、") : "";
    const { layout, family, title, parts, wide, align } = rule;
    return { layout, family, title, parts:[...parts], wide, align, action:chosen.action, scope, scopeLabel:scopes[scope], evidence:chosen.evidence,
      candidates:options, reason:title + detail + "。", fallback:wanted.supported ? null : wanted.reason + "，改为逐行核对。",
      checks:[rule.check, "核对" + scopes[scope] + "与操作对象。窄屏进入详情再返回，保留查询、选中项和原位置。"] };
  }

  function metricsMode(scene) {
    return scene?.metricsMode ?? (scene?.metrics === undefined ? "auto" : scene.metrics.length ? "replace" : "off");
  }
  function metrics(b, library, scope) {
    const f = visible(b);
    const entries = b.scene?.metrics ? [...b.scene.metrics] : [];
    if (["auto","append"].includes(metricsMode(b.scene))) {
      function add(key, kind, ...fields) {
        if (!entries.some(m=>m.key===key || m.kind===kind && (m.scope??scope)===scope &&
          m.fields.length===fields.length && fields.every(f=>m.fields.includes(f)))) entries.push({key,kind,fields});
      }
      if (f.used && f.capacity) add("capacity", "capacity", "used", "capacity");
      if (f.weekMetric && f.monthMetric) add("natural-period", "period", "weekMetric", "monthMetric");
      if (f.time && f.quantity && /逐日|按日|每日|\bdaily\b/i.test(b.goal)) add("volume", "volume", "time", "quantity");
      if (f.record && f.alert && /异常|告警|超时|预警|\balerts?\b/i.test(b.goal)) add("exception-count", "flag", "record", "alert");
      if (f.metric && f.time && /逐日金额|每日收入|按日回款|逐日销售额/i.test(b.goal)) add("daily", "daily", "time", "metric");
    }
    const cards = [], rejected = [];
    for (const { key, kind, fields, scope:bound = scope } of entries) {
      const id = types[kind], contract = library.inspect(id);
      const base = { key, kind, fields, id, scope:bound, capability:contract.capability };
      let reason;
      if (!distinct(f, fields) || !contract.requires.some(keys => keys.every(k => fields.includes(k))))
        reason = "缺少独立、授权的字段 " + contract.requires.map(a => a.join(" + ")).join(" 或 ");
      else if (["amount","groups","daily"].includes(kind) && /比率|占比|件数|笔数|数量|百分|[%％]|[率数]$|\b(?:rate|ratio|count)\b/i.test(f.metric))
        reason = "数量或比例不可当作金额。";
      else if (kind === "hourly" && /日期|按日|逐日|时间范围|月份|季度|\b(?:day|date|month)\b/i.test(f.time))
        reason = "日、月观测不能推算逐小时序列。";
      else if (bound === "selected" && ![f.record,f.product,f.resource,f.customer,f.order,f.account].some(Boolean))
        reason = "所选对象缺少稳定标识。";
      if (reason) rejected.push({ ...base, reason });
      else {
        const bindings=Object.fromEntries(fields.map(k=>[k,f[k]]));
        const candidates=library.recommend(contract.capability,bindings);
        if (candidates.length) cards.push({ ...base, name:contract.name, candidates, reason:scopes[bound] + " · " + contract.adapt });
        else rejected.push({...base,reason:"统计口径与原件不相符。"});
      }
    }
    return { cards, rejected };
  }
  const api = { fields, validate, decide, metrics, metricsMode };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitScenes = api;
})();
