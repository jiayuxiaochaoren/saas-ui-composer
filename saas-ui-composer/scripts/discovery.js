// Extract business needs before component matching. Sample values never become
// bindings, demonstrations are never data sources, and a hint cannot grant access.
(function () {
  "use strict";
  const isObject = v => v && typeof v === "object" && !Array.isArray(v);
  const text = v => typeof v === "string" ? v.trim() : "";
  const safe = k => !!text(k) && !["__proto__", "constructor", "prototype"].includes(k);
  const allowed = d => d.visible !== false && d.authorized !== false && d.readable !== false &&
    !d.hidden && !d.private && !d.sensitive && !d.masked && d.access !== "none";
  const distinct = a => a.length && a.every(Boolean) && new Set(a).size === a.length;
  const objectKeys = ["record", "order", "product", "customer", "resource", "candidate", "account", "project", "run", "station"];
  // The planner and the schema reader share these roles. Extra bindable roles
  // require an explicit role. In particular an ordinary "amount" column must
  // still supply a metric, and "status" must still map to stage.
  const explicit = {
    deals:"商机记录",renewals:"续费记录",payments:"收款记录",visits:"回访记录",
    value:"控件值",enabled:"启用状态",action:"业务动作",count:"计数",min:"下限",max:"上限",
    width:"宽度",height:"高度",amount:"金额值",price:"单价",rating:"评分",options:"选项",
    members:"成员",tags:"标签",areas:"地区",items:"条目",name:"名称",checks:"核验项",
    brightness:"亮度",request:"请求",loading:"加载状态",state:"当前状态",query:"查询",
    category:"分类",result:"处理结果",status:"状态值",message:"提示"
  };
  const roles = new Set([...objectKeys, "group","stage","metric","quantity","time","preview",
    "variant","direction","alert","deadline","currency","unit","owner","total","completed",
    "capacity","used","balance","start","end","quantityPlan","weekMetric","monthMetric",
    ...("origin destination distance site load available now building floor room position forecast sourceResource "+
        "version track frame duration fps music rights lock stageSince geo zone setting budget allocated committed "+
        "thread sequence job interviewer step tool input receipt elapsed tokens artifact target dependency workCalendar checklist").split(" ")]);
  const fieldRoles = Object.freeze({...Object.fromEntries([...roles].map(k=>[k,k])), ...explicit});
  const aliases = {
    record: /^(?:id|key|record[_-]?id|order[_-]?(?:id|no)|transaction[_-]?id|流水号|单号|单据编号|工单号|订单号|记录编号)$/i,
    product: /^(?:sku|product[_-]?(?:id|code)|style[_-]?(?:id|code)|款号|商品编号|货号|产品编码)$/i,
    metric: /^(?:sales[_-]?amount|gmv|revenue|amount|income|金额|收款额|销售额|成交额|记账金额|营收)$/i,
    quantity: /^(?:qty|unitsSold|sales[_-]?qty|stock|数量|销售件数|销量|件数|库存量|库存件数)$/i,
    group: /^(?:channel|vendor|category|渠道|销售渠道|品类|供应商|往来单位|分组)$/i,
    stage: /^(?:status|state|phase|payment[_-]?status|状态|工序|阶段|收付状态|结算状态|订单状态)$/i,
    preview: /^(?:thumb(?:nail)?|image(?:Url)?|photo|图片|缩略图|款色图片)$/i,
    variant: /^(?:sizes?|variants?|规格|尺码|型号)$/i,
    time: /^(?:date|timestamp|day|created[_-]?at|时间|日期|业务日|记账日|创建时间)$/i,
    deadline: /^(?:due[_-]?date|交期|截止时间)$/i,
    direction: /^(?:收付方向|收支方向|payment[_-]?direction)$/i,
    alert: /^(?:warning|is[_-]?low|is[_-]?overdue|异常标记|库存预警|低库存|是否逾期)$/i,
    owner: /^(?:owner[_-]?id|负责人|经办人)$/i,
  };
  const roleOf = d => {
    if (d.role) return Object.hasOwn(fieldRoles,d.role) ? d.role : undefined;
    if (roles.has(d.key)) return d.key;
    return Object.keys(aliases).find(k => aliases[k].test(d.key) || aliases[k].test(d.label)) ||
      (["money","amount","currency"].includes(d.type) ? "metric" : undefined);
  };
  function descriptors(value, name) {
    if (value == null || value === false) return [];
    if (isObject(value)) value = Object.entries(value).map(([key,spec]) =>
      isObject(spec) ? { ...spec, key } : {key,label:spec});
    if (!Array.isArray(value)) throw Error("evidence." + name + " 需要字段数组或映射");
    const seen = new Set();
    return value.map(v => {
      const d = typeof v === "string" ? {key:v} : v;
      const key = text(d?.key ?? d?.name);
      if (!safe(key) || seen.has(key)) throw Error("evidence." + name + " 需要唯一的字段键");
      seen.add(key);
      return { ...d, key, label:text(d.label) || key };
    });
  }
  const metricType = (type,label) => {
    if (/^(?:rate|ratio|percent|percentage|price)$/i.test(type) || /占比|比率|单价|均价|平均|[率%％]$/.test(label)) return "rate";
    if (/^(?:quantity|count)$/i.test(type) || /数量|件数|销量|笔数|单数|count|quantity|^qty$/i.test(label)) return "quantity";
    if (/^(?:amount|money|currency)$/i.test(type) || /金额|销售额|成交额|收入|支出|货款|余额|费用|营收|回款|amount|revenue|gmv/i.test(label)) return "amount";
  };
  const measures = ["unit","currency","additive","exclusive","nonNegative","grain","count","optionCount","min","max","step","precision","dynamic","longLabels","sameUnit","complete"];
  const hints = d => Object.fromEntries(measures.filter(k => d && Object.hasOwn(d,k) &&
    ["string","number","boolean"].includes(typeof d[k])).map(k => [k,d[k]]));
  function inspect(brief, e, warnings) {
    const rows = e.rows ?? [];
    if (!Array.isArray(rows) || !rows.every(isObject)) throw Error("evidence.rows 需要对象数组");
    const schema = descriptors(e.schema ?? e.columns, "schema");
    // With no explicit allow-list, only recognise known roles from sample keys.
    if (e.schema == null && e.columns == null && rows.length) {
      for (const key of Object.keys(rows[0]))
        if (safe(key) && roleOf({key})) schema.push({key,label:key});
    }
    const base = brief.fields || {}, blocked = new Set();
    if (brief.scope === "self") blocked.add(base.owner || "owner");
    for (const d of schema) {
      if (d.role && !Object.hasOwn(fieldRoles,d.role) && allowed(d))
        warnings.push("存在未登记的字段角色，已跳过自动绑定。");
      d.role = roleOf(d);
      if (!allowed(d) || (brief.scope === "self" && d.role === "owner")) {
        blocked.add(d.key);
        blocked.add(d.label);
        if (d.role && base[d.role]) blocked.add(base[d.role]);
      }
    }
    const visible = d => allowed(d) && !blocked.has(d.key) && !blocked.has(d.label) &&
      !(brief.scope === "self" && roleOf(d) === "owner");
    const fields = Object.fromEntries(Object.entries(base).filter(([k,v]) => safe(k) && !blocked.has(v)
      && !(brief.scope === "self" && k === "owner")));
    const columns = new Map(), metadata = {}, taken = new Set();
    for (const d of schema.filter(visible)) {
      const values = rows.map(r=>Object.hasOwn(r,d.key) ? r[d.key] : undefined).filter(v=>v!=null);
      const role = d.role;
      const type = text(d.type) || (values.length && values.every(Number.isFinite) ? "number" : "");
      const meta = {key:d.key, label:d.label, type, ...hints(d)};
      if (role) meta.role = role;
      const kind = metricType(type,d.label) || metricType(type,d.key) || (role==="metric" && text(d.currency) ? "amount" : undefined);
      if (kind) meta.metricType = kind;
      if (Array.isArray(d.options)) meta.optionCount = d.options.length;
      if (values.length && values.every(Number.isFinite)) {
        // A counterexample invalidates a guarantee. A sample cannot establish one.
        if (values.some(v=>v<0)) meta.nonNegative = false;
        else if (e.complete === true && values.length === rows.length) meta.nonNegative = true;
      }
      if (role === "currency" && new Set(values).size>1) meta.mixed = true;
      if (role === "time" && !meta.grain && /业务日|逐日|按日|日期|date$|^day$/i.test(d.label)) meta.grain = "day";
      columns.set(d.key,d);
      if (!role) continue;
      if (taken.has(role) && !base[role]) {
        warnings.push("多个字段都可能是 " + role + "，请在 fields 中指定本页口径。");
        delete fields[role]; delete metadata[role];
        continue;
      }
      // A role used by two columns must match the caller's key or label.
      if (base[role] && ![d.label,d.key].includes(base[role]) &&
          schema.some(v=>v!==d && v.role===role && visible(v))) continue;
      taken.add(role);
      fields[role] ||= d.label;
      metadata[role] = {...meta,label:fields[role]};
    }
    for (const [role,label] of Object.entries(fields)) {
      if (metadata[role]) continue;
      const type = metricType("",label);
      metadata[role] = {role,label,...(type ? {metricType:type} : {})};
      if (role==="time" && /业务日|逐日|按日|日期|date$|^day$/i.test(label)) metadata.time.grain="day";
    }
    if (metadata.stage && Array.isArray(e.stages)) metadata.stage.optionCount=e.stages.length;
    const rule = e.alert;
    if (isObject(rule)) {
      const ref = columns.get(rule.field) || (Object.hasOwn(metadata,rule.field) && metadata[rule.field]);
      const op = text(rule.op);
      const mode = rule.mode || "single";
      if (ref && ["<","<=",">",">=","=","!="].includes(op) && Number.isFinite(rule.value)
          && ["any","all","single"].includes(mode) && !blocked.has(rule.field) && allowed(rule)) {
        const comparison = {"<":"低于","<=":"不高于",">":"高于",">=":"不低于","=":"等于","!=":"不等于"}[op];
        const label = text(rule.label) || ref.label + (mode==="any" ? "中任一值" : mode==="all" ? "全部" : "") + comparison + " " + rule.value;
        fields.alert = label;
        metadata.alert = {role:"alert",label,field:ref.key || rule.field,op,mode,value:rule.value};
      } else warnings.push("预警规则缺少可见来源、有效比较符或阈值，未推断受影响记录。");
    }
    return {fields,metadata,columns,visible};
  }

  function discover(brief, scene, context = {}) {
    if (brief.evidence != null && !isObject(brief.evidence)) throw Error("evidence 需要对象");
    const e = brief.evidence || {}, requests = [], warnings = [], suppress = new Set();
    const {fields:f, metadata:m, columns, visible} = inspect(brief,e,warnings);
    const result = () => ({fields:f,metadata:m,requests,warnings,suppress:[...suppress]});
    if (brief.component) return result();
    const access = context.permission || brief.access || "read";
    const writable = ["write","review"].includes(access) && brief.access !== "read" && !scene?.fallback;
    const action = scene?.action || brief.scene?.action || (brief.intent==="analyze" ? "analyze" : undefined);
    if (e.tasks != null && !Array.isArray(e.tasks)) throw Error("evidence.tasks 需要业务动作数组");
    const tasks = new Set([action,...(e.tasks || []).map(text)].filter(Boolean));
    const scope = scene?.scope || brief.scene?.scope || "filtered";
    const goal = text(brief.goal).split(/[。；，、,;]/).filter(v=>!/禁止|不要|不需|无需|不用|不做/.test(v)).join("，");
    const key = objectKeys.find(k=>f[k]);
    const bind = (...keys) => {
      const values = new Set();
      return Object.fromEntries(keys.filter(k=>k && f[k] && !values.has(f[k]) && values.add(f[k])).map(k=>[k,f[k]]));
    };
    function add(key, capability, bindings, reason, more = {}) {
      if (!distinct(Object.values(bindings))) return;
      if (requests.some(r=>r.key===key)) throw Error("evidence 产生重复位置 " + key);
      requests.push({key, capability, bindings, reason, ...more});
    }
    const stageHints = m.stage?.optionCount==null ? {} : {optionCount:m.stage.optionCount,stageCount:m.stage.optionCount};
    const bodies = {
      identify: ["gallery","preview","以图像辨认对象，保留键盘入口和缺图时的文字依据。"],
      advance: ["board","stage","按真实阶段分栏，保留返工与空阶段，仅提供已授权的状态转换。"],
      inspect: ["queue",f.alert?"alert":"stage","逐项核验当前对象与依据，换选和筛空后同步详情。"],
      trace: ["history-list","time","按时间排序并保留同刻的稳定顺序与关联来源。"],
      pick: ["picking","variant","按规格对齐逐单数量，订单与数量均保留原键。"],
      group: ["grouped","group","同组核对明细，局部小计须标明范围。"],
    };
    // Secondary tasks get independent slots. A status column alone does not
    // request a board or allow any transition. Repeated task names merge.
    for (const task of tasks) {
      const body = Object.hasOwn(bodies,task) && bodies[task];
      if (!body) {
        if (!["overview","compare","reconcile","analyze","group-trend"].includes(task) && task!==action)
          warnings.push("未识别的次要任务，未自动生成位置。");
        continue;
      }
      if (!key || !distinct([f[key],f[body[1]]]) || task==="pick" && !f.quantity) {
        warnings.push(task+" 缺少可见对象、维度或必要度量，未生成对应区域。");
        continue;
      }
      add(body[0],body[0],bind(key,body[1],"stage","group","product","variant","quantity","preview","time","metric",
        "customer","thread","owner","alert","project","deadline","now","resource","zone",task==="pick"?"available":null),body[2],
        {task,scope,...hints(m.stage),...stageHints});
    }
    if (key && (tasks.has("reconcile") || tasks.has("compare")) && !e.summary)
      add("table","table",bind(key,"group","stage","metric","time","product","quantity","variant","preview","alert","direction","deadline"),
        "按稳定对象键逐行核对实际可见字段。",{scope});
    if (e.queue && allowed(e.queue)) {
      const b = isObject(e.queue) && text(e.queue.group) && text(e.queue.count)
        ? {group:text(e.queue.group),count:text(e.queue.count)} : key && f.stage ? bind(key,"stage") : {};
      if (Object.keys(b).length===2 && Object.values(b).every(label=>visible({key:label,label})))
        add("inbox","inbox",b,"按已知待办分类和数量进入同口径队列。",{inboxMode:"queue",scope});
    }

    // Keep independent dimensions and measures bound to each decision.
    const amount = m.metric?.metricType === "amount";
    const sumHints = (role,dimension) => {
      const meta = m[role] || {};
      const h = {...hints(meta)};
      if (meta.metricType) h.metricType = meta.metricType;
      if (role==="quantity") h.metricType = "quantity";
      if (dimension && m[dimension]?.exclusive!==undefined) h.exclusive=m[dimension].exclusive;
      if (dimension && m[dimension]?.optionCount!=null) h.groupCount=m[dimension].optionCount;
      if (h.metricType==="amount" && text(e.currency)) h.currency=text(e.currency);
      if (h.metricType==="amount" && m.currency?.mixed) h.mixedCurrency=true;
      return h;
    };
    const stats = {statistic:true,scope};
    // Restrict each relationship to the requested, visible role subset.
    // Never borrow a hidden column or the whole schema to satisfy a candidate.
    for (const r of descriptors(e.relations,"relations").filter(visible)) {
      const fields=r.fields, shape=text(r.shape), operation=text(r.operation);
      if (!Array.isArray(fields) || !fields.every(k=>safe(k) && Object.hasOwn(f,k)) ||
          !distinct(fields.map(k=>f[k])) || !shape || !operation) {
        warnings.push("关系位置缺少可见且独立的角色、数据形态或动作，未生成候选。");
        continue;
      }
      const refs=bind(...fields);
      const specs=refs.metric ? sumHints("metric",refs.group?"group":undefined)
        : refs.quantity ? sumHints("quantity") : {};
      if (refs.time && m.time.grain) specs.grain=m.time.grain;
      if (refs.stage) Object.assign(specs,stageHints);
      if (refs.stage && m.stage.exclusive!==undefined) specs.exclusive=m.stage.exclusive;
      if (refs.time && refs.metric && refs.group && m.group?.exclusive===false) specs.exclusive=false;
      if (refs.quantity && refs.available) {
        if(m.quantity.unit && m.available.unit) specs.sameUnit=m.quantity.unit===m.available.unit;
        if(m.quantity.nonNegative===false || m.available.nonNegative===false) specs.availableNonNegative=false;
      }
      if (refs.capacity && (refs.used||refs.load)) {
        const a=m[refs.used?"used":"load"].unit,b=m.capacity.unit;
        if (a && b) specs.sameUnit=a===b;
      }
      add("relation-"+r.key,"relation",refs,"按可见字段和关联操作比较可用的原件。",
        {shape,operation,scope,...hints(r),...specs});
    }
    if (tasks.has("reconcile")) {
      suppress.add("amounts"); // Counterparty and payment state answer different questions.
      const dim = f.stage ? "stage" : f.direction ? "direction" : null;
      if (dim && key && amount && distinct([f[dim],f.metric,f[key]]) && !m.currency?.mixed) {
        add("amounts","group-amounts",bind(dim,"metric",key,"direction","currency"),
          "按账务状态或收付方向核对金额和笔数，空分类保留零值，点选后与明细共用筛选。",
          {...stats,...sumHints("metric",dim),...stageHints,task:action});
      } else warnings.push("分类账缺少可核对的收付分组、单据键或同币种金额，保留明细。");
    }
    const analysis = tasks.has("analyze") || tasks.has("overview") || brief.intent==="analyze";
    if (tasks.has("group-trend")) {
      if (distinct([f.time,f.metric,f.group]) && amount && !m.currency?.mixed &&
          m.metric.additive!==false && m.group.exclusive!==false && m.metric.nonNegative!==false)
        add("group-trend","receipt-panels",bind("time","metric","group","currency"),
          "按同期真实分组核对逐日金额，保留单独的双期对照。",
          {...stats,...sumHints("metric","group"),grain:m.time?.grain,...(e.days!=null?{count:e.days}:{})});
      else warnings.push("分组趋势缺少同口径时间、非负金额和互斥分组。");
    }
    if (analysis && distinct([f.group,f.metric]) && amount) {
      if (m.currency?.mixed || m.metric?.additive===false || m.group?.exclusive===false || m.metric?.nonNegative===false) {
        suppress.add("breakdown");
        warnings.push("分组金额含混合币种、负值或不可加总的组，撤回整体贡献图。");
      } else {
        add("breakdown","donut",bind("group","metric",key,"currency"),
          "核对各分组对同一总量的贡献，共同分母需验证。",sumHints("metric","group"));
      }
    }
    const rankClue = /排名|排行|名次|热销|销量榜|rank|top\s*\d+/i;
    const byProduct = /款号|款式|商品|货号|单品|\b(?:sku|products?)\b/i;
    const quantities = /件数|销量|数量|units sold|quantit(?:y|ies)|\bqty\b/i;
    const clause = goal.split("，").find(v=>rankClue.test(v) || byProduct.test(v) && quantities.test(v));
    const productRank = byProduct.test(clause || goal);
    const quantityRank = quantities.test(clause || goal);
    if (analysis && f.group && f.metric && !f.product && !clause) suppress.add("ranking");
    if (analysis && (clause || productRank)) {
      const dim = productRank ? "product" : "group";
      const role = quantityRank && m.metric?.metricType!=="quantity" ? "quantity" : "metric";
      if (distinct([f[dim],f[role]]) && !(role==="metric" && amount && m.currency?.mixed)) {
        const bindings = {[dim]:f[dim],metric:f[role]};
        for (const k of [key,"preview"]) if (k && f[k] && !Object.values(bindings).includes(f[k])) bindings[k]=f[k];
        add("ranking","ranking",bindings,"按「"+f[dim]+"」核对「"+f[role]+"」，排序、读数与占比沿用同一单位。",
          {...sumHints(role,dim),measure:role});
      } else {
        suppress.add("ranking");
        warnings.push("排行缺少指定维度或度量，不能用其他分组和指标替代。");
      }
    }
    if (analysis && distinct([f.time,f.quantity]) && /逐日|按日|每日|daily/i.test(goal) &&
        /件数|数量|销量|units|volume|quantity/i.test(goal) && (!m.time?.grain || m.time.grain==="day"))
      add("volume","service-volume",bind("time","quantity"),"逐日核对同一单位的数量，缺测不补零。",
        {...stats,...sumHints("quantity"),grain:"day"});
    if (key && distinct([f[key],f.alert]) && (e.alert || m.alert?.key || /异常|预警|超时|告警|不足|alerts?/i.test(goal))) {
      add("exception-count","overdue",bind(key,"alert"),"按稳定对象键去重，预警与定位明细使用同一判定条件。",stats);
    }
    for (const [name,num,den,reason] of [
      ["progress","completed","total","核验同范围的已完成数量和总量，不从阶段序号推导比例。"],
      ["capacity","used","capacity","仅比较同单位实际用量和真实上限。"]
    ]) {
      if (!distinct([f[num],f[den]])) continue;
      const units = m[num].unit && m[den].unit ?
        {numeratorUnit:m[num].unit,denominatorUnit:m[den].unit,sameUnit:m[num].unit===m[den].unit} : {};
      add(name,name,bind(num,den),reason,{...stats,...units});
    }

    const page = e.pagination;
    const mode = isObject(page) ? page.mode : page;
    const paged = mode===true || ["page","paged","offset"].includes(mode) ||
      (isObject(page) && mode==null && Number.isInteger(page.total) && page.total>=0 && Number.isInteger(page.pageSize) && page.pageSize>0);
    if (e.summary || page!=null || ["overview","analyze"].includes(action)) suppress.add("pagination");
    const validPage = !isObject(page) || (page.knownTotal!==false &&
      (page.total===undefined || Number.isInteger(page.total) && page.total>=0) &&
      (page.pageSize===undefined || Number.isInteger(page.pageSize) && page.pageSize>0));
    if (paged && validPage && key && !e.summary)
      add("pagination","pagination",bind(key),"按筛选后的总量与页容量翻页，变更条件后回首页。");
    else if (paged) warnings.push("摘要或缺少对象标识、可靠总数，未加入列表分页。");
    else if (mode==="cursor") warnings.push("游标列表保留宿主加载方式，不能据此计算总页数。");
    else if (mode!=null && mode!==false && mode!=="none") warnings.push("分页方式未明确，保留原列表行为。");

    const getField = k => columns.get(k) || (Object.hasOwn(m,k) && m[k]) || Object.values(m).find(v=>v.label===k);
    if (e.search===false) suppress.add("search");
    else if (e.search || [...columns.values()].some(d=>d.searchable)) {
      const requested = Array.isArray(e.search) ? e.search : [...columns.values()].filter(d=>d.searchable).map(d=>d.key);
      const matches = requested.map(getField).filter(Boolean);
      if (!requested.length && key) add("search","search",bind(key,"product","customer"),"仅检索可见业务字段。");
      else if (matches.length) add("search","search",{query:matches.map(c=>c.label).join("、")},"按已声明的检索范围查找。");
      else suppress.add("search");
    }
    const filters = Array.isArray(e.filters) ? e.filters : [...columns.values()].filter(d=>d.filterable).map(d=>d.key);
    if (e.filters===false || Array.isArray(e.filters)) {
      for (const k of ["filters","stage","group"]) suppress.add(k);
    }
    if (e.filters!==false) for (const k of new Set(filters)) {
      const d = getField(k);
      if (!d) continue;
      const role = d.role || "value";
      const slot = ["stage","group"].includes(role) ? role : "filter-"+k;
      const options = Array.isArray(d.options) ? d.options.length : m[role]?.optionCount;
      add(slot,d.multiple?"multi-select":d.type==="date-range"?"date-range":"select",
        {[role]:d.label},"按已授权条件筛选，保留全部选项和重置。",options==null?{}:{optionCount:options});
    }

    const inputs = {
      amount:"money-input", currency:"money-input", money:"money-input", price:"money-input", number:"quantity", integer:"quantity",
      date:"date-input",
      quantity:"quantity", range:"interval", dateRange:"date-range", "date-range":"date-range", enum:"select", select:"select",
      tags:"multi-select", multi:"multi-select", "multi-select":"multi-select", rating:"rating", tree:"tree-select",
      cascade:"cascade", boolean:"ack-switch", switch:"ack-switch", rename:"rename", shortcut:"shortcut",
      timeRange:"overnight", ratio:"aspect", booking:"booking", weekly:"weekly", reviewers:"reviewers",
    };
    const inputsByKey = new Map();
    if (writable) {
      const form = e.form ?? [...columns.values()].filter(d=>d.editable);
      for (const spec of descriptors(form,"form")) {
        const source = getField(spec.key);
        const d = {...source,...spec};
        if (!visible(d) || source?.editable===false || d.readOnly || d.disabled) continue;
        const label = spec.label===spec.key && source ? source.label : d.label;
        const role = roleOf(d);
        const type = d.type || (d.options ? "select" : role==="quantity" ? "quantity" :
          role==="metric" && (m.metric?.metricType==="amount" || metricType("",label)==="amount") ? "money" : "");
        // Native numeric controls also encode currency. A unit price is a
        // monetary input without being an additive amount in a chart.
        const numeric = type==="number" || type==="integer";
        const price = numeric && metricType("",label)!=="quantity" &&
          !/比率|占比|[率%％]$|[％%]/.test(label) &&
          (d.currency || /^(?:元|¥|￥|cny|rmb|usd|eur|gbp)(?:\s*\/|$)/i.test(d.unit) ||
            metricType("",label)==="amount" ||
            /单价|售价|原价|进价|均价|价格|价款|成本价|加工费|服务费|运费|费用|[（(]元[）)\/]|\b(?:price|amount|fee)\b/i.test(label));
        const capability = d.multiple ? "multi-select" : price ? "money-input" :
          Object.hasOwn(inputs,type) ? inputs[type] :
          ["","text","email","tel","url","time"].includes(type) ? "text-input" : "custom-input";
        const options = Array.isArray(d.options) ? {optionCount:d.options.length} : {};
        const field = {key:spec.key,capability,label,meta:{...hints(d),...options,write:true,
          native:e.nativeForm!==false,required:!!d.required,
          ...(capability==="text-input"?{inputType:type||"text"}:{}),
          ...(d.live?{live:true}:{}),...(d.taxSplit?{taxSplit:true}:{})}};
        inputsByKey.set(spec.key,field);
      }
    }
    // A submitted group is one decision, not one hit for every input.
    const consumed = new Set();
    for (const group of descriptors(e.matrices,"matrices").filter(visible)) {
      const editable=group.editable===true;
      if (editable && !writable) continue;
      const refs=group.fields;
      if (!Array.isArray(refs) || refs.length < 2 || !refs.every(safe) || !distinct(refs)) {
        warnings.push("数量组需要至少两个独立维度，未合并。");
        continue;
      }
      const fields=refs.map(k=>editable ? inputsByKey.get(k) : getField(k));
      const units=new Set(fields.filter(Boolean).map(d=>d.meta?.unit||d.unit).concat(group.unit).filter(Boolean));
      if (units.size>1 || fields.some((d,i)=>!d || editable && (consumed.has(refs[i]) || d.capability!=="quantity") ||
          !editable && !["number","integer","quantity","count"].includes(d.type) && d.role!=="quantity")) {
        warnings.push("维度缺失、重复、只读或数值口径不一致，保留可用的单项。");
        continue;
      }
      const labels=fields.map(d=>d.label);
      if (!distinct(labels) || group.label===labels.join("、")) {
        warnings.push("维度名称重复，未自动合并。");
        continue;
      }
      add("matrix-"+group.key,"matrix",{variant:group.label,quantity:labels.join("、")},
        "按稳定维度键对照同单位的数值，验证分项和合计。",
        {write:editable,editable,dimensions:refs.slice(),...hints(group),
          ...(Number.isFinite(group.minTotal)?{minTotal:group.minTotal}:{}),
          ...(Number.isFinite(group.maxTotal)?{maxTotal:group.maxTotal}:{})});
      if (editable) for (const ref of refs) consumed.add(ref);
    }
    for (const [name,field] of inputsByKey) if (!consumed.has(name))
      add("form-"+name,field.capability,{value:field.label},"按「"+field.label+"」的值类型、单位和可编辑范围录入。",field.meta);
    const actions=descriptors(e.actions,"actions").filter(d=>visible(d) && !d.disabled && (writable || d.readOnly===true));
    if (actions.length) {
      const labels=actions.map(d=>d.label);
      add("actions","actions",{action:labels.join("、")},"按对象和权限显示可用动作，执行与回执均由业务方提供。",
        {write:actions.some(d=>!d.readOnly),actionKeys:actions.map(d=>d.key),scope});
    }
    for (const d of actions) {
      const label = d.label;
      if (writable && !d.readOnly && (d.confirm || d.destructive || d.type==="confirm" || d.type==="hold"))
        add("confirm-"+d.key,d.type==="hold" ? "hold":"confirm",{action:label},
          "确认「"+label+"」影响的对象和范围，以实际回执更新状态。",{write:true});
      if (d.loading || d.async)
        add("loading-"+d.key,"loading",{action:label},"处理期间避免重复提交，结束后撤回等待状态。");
      if (d.feedback || d.async)
        add("feedback-"+d.key,"feedback",{action:label},"只在收到「"+label+"」结果后反馈。");
    }
    if (e.loading) add("loading",["spinner","skeleton"].includes(e.loading) ? e.loading : "loading",
      {request:text(brief.entity) || "当前请求"},"加载占位与结果互斥，失败后恢复操作。",
      {initial:["initial","skeleton"].includes(e.loading),refresh:e.loading==="refresh"});
    // Co-location is explicit. Never move page actions (create, export, ...)
    // onto an individual row, or pull hidden roles into a secondary task.
    const search=requests.find(r=>r.key==="search");
    const select=requests.find(r=>r.capability==="select" && !r.write);
    if (search && select) {
      search.filterKey=select.key;
      select.searchKey=search.key;
    }
    const rowActions=actions.filter(d=>d.target==="row" || d.target==="record");
    for (const r of requests) {
      if (!["gallery","picking","queue","history-list","table","grouped","board"].includes(r.capability)) continue;
      if (rowActions.length) r.rowActions=rowActions.map(d=>({key:d.key,readOnly:d.readOnly===true}));
      if (r.capability==="picking") {
        if (m.quantity?.unit && m.available?.unit) r.sameUnit=m.quantity.unit===m.available.unit;
        if (m.quantity?.nonNegative===false || m.available?.nonNegative===false) r.availableNonNegative=false;
      }
    }
    return result();
  }
  const api = {discover,fieldRoles};
  if (typeof module !== "undefined" && module.exports) module.exports=api;
  else globalThis.OrbitDiscovery=api;
})();
