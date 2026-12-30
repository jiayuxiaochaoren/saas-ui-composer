// Candidate eligibility is checked independently for each task, never by the
// acceptance of a "primary" component. No business data or props are fabricated.
(function () {
  "use strict";

  const transfer=typeof module!=="undefined"&&module.exports?require("./transfer.js"):globalThis.OrbitTransfer;
  const words = s => s ? s.split(" ") : [];
  const sets = s => s.split("|").map(words);
  const owns = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const string = x => typeof x === "string" && x.trim().length > 0;
  const writes = new Set(words(
    "weft-impact prism-review prism-recover res-transfer card-solid card-glow fk-guard fk-archive fk-reorder fk-rename fk-version fk-team fk-inbox " +
    "ui-field tk-hold tk-sync tk-linked tk-vote pk-quantity pk-money pk-aspect pk-rating pk-shortcut ck-book ck-repeat ck-quiet ops-exceptions dc-summary"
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
    "chart-quality":"trend time-series",
    "motion-space":"zone-switch",
    "motion-cash":"allocate-budget",
    "weft-impact":"review-changes",
    "res-transfer":"reassign",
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
    "records/compare": ["table","master-detail"],
    "records/inspect": ["master-detail","detail"],
    "documents/edit": ["document"],
    "links/trace": ["trace-records"],
    "images/identify": ["table","resource-list"],
    "dimensions/pick": ["matrix","table","allocation"],
    "groups/inspect": ["table"],
    "stages/advance": ["board","table"],
    "events/trace": ["contact-history","table","trace-records"],
    "exceptions/inspect": ["exceptions","deadlines","table","work-queue"],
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
    "motion-space":"zone enabled|zone",
    "motion-cash":"budget allocated committed group|budget allocated group",
    "res-transfer":"zone resource stage record sourceResource available|record sourceResource resource available version",
    "weft-impact":"project record start end dependency stage workCalendar|record before after version",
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
    "ops-deadlines":"按业务日零点起算的分钟筛选未接手记录，日期或时间戳不能直接替代。",
    "ops-exceptions":"仅适用于当天分钟时限和有权接手、撤销的路单，收到回执后刷新归属。",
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
  // A view declares what it can *render*. A projector declares what evidence
  // turns a task into that shape. Neither may enable the original domain actions.
  const presentations={
    scalar: ["card-solid","card-cutout","card-texture"],
    flag: ["card-solid","card-glow"],
    scale: ["card-cutout","card-glow"],
    series: ["card-integrated","card-gradient"],
    pictures: ["res-cards"],
    groups: ["widgets"]
  };
  function shapes(id){return [...new Set([...Object.keys(presentations).filter(k=>presentations[k].includes(id)),...(transfer?.shapes(id)||[])])];}
  function projection(task,b,h,m) {
    const key=identities.find(k=>string(b[k]));
    const value=b.metric?"metric":b.quantity?"quantity":b.value?"value":null;
    const typed=string(h.metricType)||!!h.fieldMeta?.[value]?.type;
    const unit=h.currency||h.unit||h.fieldMeta?.[value]?.currency||h.fieldMeta?.[value]?.unit;
    const view=(kind,required,label,extra={})=>({kind,required,label,...extra});
    // A separately observed read-only region can be specified entirely by
    // roles. Do not guess a domain, or silently omit the rest of a record.
    if(task==="presentation"){
      const exact=(...roles)=>roles.length===Object.keys(b).length && roles.every(k=>k && string(b[k]));
      const imageRoles=[key,"preview",...["title","stage"].filter(k=>b[k])];
      const opens=h.hasNavigation===true || Array.isArray(h.events) && (h.events.includes("onOpen") || h.events.includes("navigate"));
      if(opens && exact(...imageRoles))return view("pictures",imageRoles,b[key],{key,navigate:true});
      if(opens && exact(key,"alert") && (h.fieldMeta?.alert?.type==="boolean" || h.statistic===true))
        return view("flag",[key,"alert"],b.alert,{key,navigate:true});
      if(opens && exact("group","count") && h.exclusive===true && h.fieldMeta?.count?.type)
        return view("groups",["group","count"],b.count,{key:"group",navigate:true});
      const a=h.fieldMeta?.used?.unit, z=h.fieldMeta?.capacity?.unit;
      if(exact("used","capacity") && (h.sameUnit===true || a && a===z) && !(a && z && a!==z))
        return view("scale",["used","capacity"],b.used,{unit:a||z||unit});
      if(typed && exact(value))return view("scalar",[value],b[value],{value,unit});
      if(typed && exact("time",value) && (h.grain||h.fieldMeta?.time?.grain))
        return view("series",["time",value],b[value],{value,unit});
      return;
    }
    if (task==="gallery" && key && b.preview)
      return view("pictures",[key,"preview",...["stage","title"].filter(k=>b[k])],b[key],{key,navigate:true,
        ...(!h.hasNavigation && !rowsFor(h).some(a=>a.readOnly) && !h.events?.includes("onOpen")?
          {partial:"尚未核实按对象打开详情的入口。"}:{})});
    if(task==="inbox" && b.group && b.count && h.inboxMode==="queue")
      return view("groups",["group","count"],b.count,{key:"group",navigate:true});
    if(task==="overdue" && key && b.alert && h.statistic)
      return view("flag",[key,"alert"],b.alert,{key,navigate:true});
    if(["capacity","progress"].includes(task) && b.used && b.capacity && (h.sameUnit===true ||
        h.numeratorUnit && h.numeratorUnit===h.denominatorUnit))
      return view("scale",["used","capacity"],b.used,{unit:h.numeratorUnit||unit});
    if(!typed || !value)return;
    if(["trend","service-volume","time-series"].includes(task) && b.time && (h.grain||h.fieldMeta?.time?.grain))
      return view("series",["time",value],b[value],{value,unit,partial:"小型趋势只展示同粒度序列，不能替代对照、精确读数与来源导航。"});
    if(["amount-summary","metric","summary"].includes(task))
      return view("scalar",[value,...(b.time?["time"]:[])],b[value],{value,unit,
        ...(task==="amount-summary"?{partial:"只展示已获准公开的汇总值，金额遮盖和揭示由宿主另行提供。"}:{})});
  }
  function projectionIssue(q,p,b,h,m,task) {
    if(task==="presentation"){
      if(h.complete===false || h.sameCurrency===false || h.sameUnit===false || h.mixedCurrency || h.sameDimension===false)
        return "展示区的数据范围、单位或维度不一致。";
      if(h.compare || h.comparison || h.receipt===true || h.onSubmit || rowsFor(h).length>Number(q.navigate===true) ||
        h.events!=null && (!Array.isArray(h.events) || h.events.some(e=>!q.navigate || !["navigate","onOpen"].includes(e))))
        return "此展示区还需对照、办理或回执，不能用只读展示独立承接。";
      if(q.value && ["money","amount","currency"].includes(h.fieldMeta?.[q.value]?.type) && !q.unit)
        return "金额必须标明币种。";
      if(q.kind==="flag" && h.fieldMeta?.alert?.type && h.fieldMeta.alert.type!=="boolean")
        return "预警需使用布尔判定。";
      if(q.value && !h.fieldMeta?.[q.value]?.type &&
        !["money","currency","amount","number","integer","count","quantity","decimal","percent","ratio","rate"].includes(h.metricType))
        return "需提供已核实的数值类型。";
    }
    if (h.strictLayout && h.strictLayout!==p.layout) return "容器无法承载这个视图。";
    if (h.editable || h.write || rowsFor(h).some(a=>!a.readOnly) || h.requiresMask || h.sensitive)
      return "只读展示不能接管写入、隐私揭示或敏感数据。";
    if (q.navigate && Array.isArray(h.events) && !h.events.includes("onOpen") && !h.events.includes("navigate"))
      return "缺少可用的定位入口。";
    if (q.kind==="pictures" && (rowsFor(h).length>1 || Object.keys(b).some(k=>!q.required.includes(k))))
      return "图片简表不能承载所有字段或多个逐行操作。";
    if(q.kind==="groups" && (h.exclusive===false || !measured(h,"count")))return "需提供可核对的分组计数。";
    if(q.kind==="scale" && (h.sameUnit===false || h.sameDimension===false || h.numeratorUnit && h.denominatorUnit &&
      h.numeratorUnit!==h.denominatorUnit || !measured(h,"used") || !measured(h,"capacity")))return "用量与上限单位、维度必须相同。";
    if (!q.value)return "";
    const type=h.fieldMeta?.[q.value]?.type;
    if (type && !["money","currency","amount","number","integer","count","quantity","decimal","percent","ratio","rate"].includes(type))
      return "只有数值可用于读数或趋势。";
    if (h.mixedCurrency || m.money && !q.unit || h.complete===false ||
      task==="amount-summary" && (!m.money || m.rate || h.additive===false))
      return "只接受同币种、同口径的有效读数。";
    if (q.kind==="series" && (h.nonNegative===false || h.count<2 || h.count>31 || h.fieldMeta?.[q.value]?.nonNegative===false))
      return "需提供2 至 31 点非负的真实序列。";
    return "";
  }
  function projected(p,q,task,h,sources) {
    const partial=!!q.partial;
    const fit=q.partial||q.fitText||({flag:"以稳定对象键去重，按原判定定位异常。",scale:"对照同单位用量和上限。",
      pictures:"按原图浏览并按对象键打开详情。",groups:"按分类计数并进入原队列。",scalar:"展示宿主已核定的读数。"})[q.kind];
    const points=(h.preferredLayout===p.layout?8:0)+(partial?-18:0);
    return {id:p.id,name:p.name,capability:task,layout:p.layout,sources,fit,score:60+points,
      reasons:[{points,reason:fit}],partial,portable:q,evidence:q.required,
      contract:{required:q.required,optional:[],fields:Object.fromEntries(q.required.filter(k=>h.fieldMeta?.[k]).map(k=>[k,h.fieldMeta[k]])),
        events:q.navigate?["navigate"]:[],permission:"read",receipt:false,host:partial?fit:""}};
  }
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
        presentations:shapes(id), auto: !fixed[id], writeOnly: writes.has(id),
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
  const workflowIds=new Set(words("ui-document ui-master-detail ui-work-queue ui-allocation ui-trace"));
  const ticketIds=new Set(["ops-deadlines","ops-exceptions"]);
  const writable=h=>["write","review"].includes(h.permission) && !h.readOnly;
  const rowsFor=h=>(Array.isArray(h.rowActions)?h.rowActions:[]).filter(a=>string(a?.key) &&
    a.visible!==false && a.authorized!==false && !a.disabled && (a.readOnly===true || writable(h)));
  const minute=value=>/^(minute|minutes|min|分钟|分)$/i.test(value);
  const resultRole=b=>b.receipt || b.result;
  const measured=(h,k)=>!h.fieldMeta?.[k]?.type || ["number","integer","quantity","count","decimal"].includes(h.fieldMeta[k].type);
  const comparable=h=>h.sameUnit===true && h.sameDimension!==false && h.nonNegative!==false &&
    h.availableNonNegative!==false && measured(h,"quantity") && measured(h,"available");
  // Only a declared editable matrix with its own header and submit event
  // can replace the usual line-item document. Keep the matrix and form slots.
  const hasMatrix=(p,task,h)=>p.id==="ui-document" && task==="matrix" && !!h.document;
  const roleSets=(p,task,h)=>hasMatrix(p,task,h) ? [["variant","quantity"]] : p.requires;
  const constraints=["min","max","step","required","minTotal","maxTotal"];
  function verifiedPartner(h,b,task) {
    const other=h.partner;
    return !!other && h.sameScope!==false && other.role===identities.find(k=>b[k]) &&
      (other.sharedKey==null || other.sharedKey===b[other.role]) &&
      (h.scope==null || other.scope==null || h.scope===other.scope) &&
      (task==="detail"?["table","gallery"].includes(other.key):other.key==="detail");
  }
  function documentIssue(h) {
    const {fields,dimensions,submit,sources}=h.document;
    if (!h.editable || !h.write || !writable(h) || !string(submit?.key) ||
        submit.target!=="form" || submit.readOnly!==false || submit.receipt!==true || h.receipt===false)
      return "表头和数量组没有同一表单的写入权限、提交动作及真实回执。";
    if (!Array.isArray(fields) || !fields.length || !Array.isArray(dimensions) || dimensions.length<2 ||
        !Array.isArray(h.dimensions) || h.dimensions.length!==dimensions.length ||
        !Array.isArray(sources) || !sources.includes(h.key) || fields.some(d=>!sources.includes("form-"+d?.name)))
      return "数量组需要同一表单内可核对的表头与维度来源。";
    const all=[...fields,...dimensions];
    if (all.some(d=>!string(d?.name) || !string(d.label) || d.step<=0 || d.max<d.min ||
          ["__proto__","prototype","constructor"].includes(d.name)) ||
        new Set(all.map(d=>d.name)).size!==all.length ||
        dimensions.some((d,i)=>d.type!=="quantity" || h.dimensions[i]!==d.name) ||
        fields.some(d=>!["select","text","email","tel","url","date","time","money","quantity"].includes(d.type) ||
          d.type==="money" && (d.precision>2 || [d.min,d.max,d.step].some(v=>Number.isFinite(v) &&
            Math.abs(v*100-Math.round(v*100))>1e-7))))
      return "表头字段、范围、精度或维度与整单录入不兼容。";
    return "";
  }
  // The registry is independent of any page's field labels. A single relation
  // can have a narrow control, a complete workflow or a host-assisted fallback.
  const eventMap={
    "ui-search":"change","ui-select":"change","ui-segment":"change","ui-filters":"change reset",
    "ui-field":"input","ui-table":"select","ui-detail":"close","ui-trend":"select",
    "ui-master-detail":"select","ui-work-queue":"select",
    "ui-ranking":"select","ui-donut":"select","ops-deadlines":"select","ops-exceptions":"select request",
    "dc-flag":"select","dc-money":"select","ui-actions":"request","tk-hold":"request","fk-guard":"request"
  };
  const staticHistory=(task,h)=>views[task]==="timeline" && h.external===true && !rowsFor(h).length;
  function contract(p,task,b,h) {
    const {id}=p;
    const feedback=task==="feedback";
    const events=new Set(words(eventMap[id]));
    if (b.version && ["res-transfer","weft-impact"].includes(id)) events.add("request");
    if(["zone-switch","allocate-budget"].includes(task)&&h.write)events.add("save");
    if (id==="ui-table" && staticHistory(task,h)) events.clear();
    const rowActions=rowsFor(h);
    const inlineActions=id==="ui-actions" || id==="ui-table" && rowActions.length;
    if(inlineActions){
      const actions=id==="ui-actions"?h.actions:rowActions;
      if (Array.isArray(actions) && actions.some(a=>a.readOnly)) events.add("navigate");
      if ((id==="ui-actions" && h.write===false) || Array.isArray(actions) && actions.every(a=>a.readOnly)) events.delete("request");
      else events.add("request");
    }
    if (feedback) events.clear();
    if (id==="ui-matrix" && h.editable) events.add("input");
    const submits=["ui-document","ui-work-queue","ui-allocation"].includes(id) &&
      (h.write || id==="ui-work-queue" && rowActions.some(a=>!a.readOnly));
    if (submits) events.add("onSubmit");
    if (id==="ui-trace" && b.related) events.add(h.external?"onExternal":"onNavigate");
    const minimum=feedback && id==="ui-detail"?["action"]:roleSets(p,task,h).find(a=>a.every(k=>owns(b,k))) || [];
    const requires=[...minimum];
    if (id==="ui-table") {
      const extra={gallery:["preview"],queue:[b.alert?"alert":"stage"],timeline:["time"],picking:["variant","quantity"]};
      if (owns(views,task)) requires.push(...extra[views[task]]);
      if (["advance","board"].includes(task)) requires.push("stage");
      if (["group","grouped"].includes(task)) requires.push("group");
    }
    if (id==="ui-master-detail") {
      if(task==="gallery" && b.preview)requires.push("preview");
      const context=Object.keys(b).find(k=>!requires.includes(k) && !identities.includes(k)) ||
        Object.keys(b).find(k=>!requires.includes(k));
      if (context) requires.push(context);
    }
    const fields=Object.fromEntries(requires.filter(k=>h.fieldMeta?.[k]).map(k=>[k,h.fieldMeta[k]]));
    if (h.metricType || h.unit || h.precision!=null || h.grain || h.inputType || h.currency) {
      // Summary hints describe the selected measure. They must not leak a
      // currency or precision into an adjacent stock / count dimension.
      const measure=h.measure || (b.metric?"metric":b.quantity?"quantity":null);
      const value=requires.find(k=>["value","quantity","metric","amount"].includes(k) &&
        !(k==="quantity" && measure && measure!=="quantity"));
      if (value) fields[value]={...fields[value],...Object.fromEntries(["unit","precision","currency"]
        .filter(k=>h[k]!=null).map(k=>[k,h[k]]))};
      if (value && (h.inputType || h.metricType)) fields[value].type??=h.inputType || h.metricType;
      if (requires.includes("time") && h.grain) fields.time={...fields.time,grain:h.grain};
    }
    if(ticketIds.has(id)) for(const role of ["deadline","now"]) fields[role]={...fields[role],grain:"minute",unit:"minute"};
    const receipt=!!(feedback || submits || events.has("request") || id==="tk-sync");
    const host=feedback?"绑定该动作的真实结果，失败与成功分开播报。":
      receipt?"按对象和动作复核权限，等待实际回执，失败恢复输入和焦点。":p.limits;
    return {required:requires,optional:Object.keys(b).filter(k=>!requires.includes(k)),fields,events:[...events],
      permission:submits || p.writeOnly && h.inboxMode!=="queue" || h.write || events.has("request")?"write":"read",receipt,host};
  }
  function checkContract(p,task,b,h) {
    const {id}=p, c=contract(p,task,b,h);
    if (Array.isArray(h.events)) {
      const missing=c.events.filter(event=>!h.events.includes(event));
      if(missing.length) return "宿主未提供必需事件 "+missing.join("、")+"。";
    }
    if (h.receipt===false && c.receipt) return "缺少该操作的真实回执通道。";
    const numeric=["number","integer","quantity","count","amount","money","currency","decimal","ratio","percent","rate","percentage","price"];
    for(const k of c.required){
      const spec=c.fields[k];
      if(!spec) continue;
      if(["metric","quantity","completed","used","capacity","total","available"].includes(k) &&
         (nonNegative.has(id) || amount.has(id) || id==="ui-allocation" || id==="ui-matrix") &&
         spec.type && !numeric.includes(spec.type)) return k+" 需要可核对的数值类型。";
      if(spec.precision!=null && (!Number.isInteger(spec.precision) || spec.precision<0)) return k+" 的精度声明无效。";
      if(k==="metric" && yuan.has(id) && spec.precision>2) return "金额超过整分精度，不能无损接入。";
      if(["now","deadline"].includes(k) && ticketIds.has(id) && /date|timestamp/i.test(spec.type))
        return "日期或时间戳不能直接替代同一业务日的分钟数。";
    }
    if (ticketIds.has(id)) {
      if (!h.sameDay || ![h.deadlineGrain,h.nowGrain].every(minute) ||
          [h.deadlineUnit,h.nowUnit].some(v=>v && !minute(v)))
        return "业务时钟和截止时间须为同一业务日内的分钟数，跨日交期不能用于当天时限。";
      if (id==="ops-exceptions") {
        if (!writable(h)) return "接手与撤销需要明确的写入权限。";
        for(const op of ["claim","release"]) {
          const action=rowsFor(h).find(a=>a.operation===op && a.readOnly===false);
          if (!action) return "未授权行级 "+op+" 事件，接手和撤销须成对提供。";
          if (!action.receipt && !resultRole(b) && h.receipt!==true) return "缺少 "+op+" 的真实回执。";
        }
      }
    }
    if (id==="ui-detail" && task==="feedback") {
      if (!b.action || !string(h.actionKey) || !(h.receipt===true || resultRole(b)))
        return "常驻回执需要独立动作键、动作名称和真实操作结果。";
      if(h.transient) return "位置只允许临时播报，不能常驻操作详情。";
    }
    if (id==="ui-feedback" && h.persistent) return "需要保留动作标题和结果供稍后核对。";
    if (id==="ui-master-detail") {
      if (Object.keys(b).length<2) return "需稳定对象键及可核对的详情字段。";
      if (task!=="master-detail" && !h.partner) return "没有同范围、同对象键的列表或详情位置。";
      if (h.sameScope===false || h.partner && !verifiedPartner(h,b,task)) return "列表和详情的数据范围或对象键不一致。";
    }
    if (id==="ui-allocation" && !comparable(h))
      return "逐项需求和可用量须按同一维度、同一单位提供非负读数。";
    if (id==="ui-trace" && ["trace","history-list"].includes(task) && !(b.event && b.time))
      return "按事件回溯需独立的事件键和发生时间，关联键无法代替。";
    if (id==="ui-trace" && h.external && (!b.related || !h.externalAuthorized || h.authorized!==true ||
        !Array.isArray(h.events) || !h.events.includes("onExternal"))) return "跨页跳转需独立关联键、目标授权与 onExternal。";
    if (h.invalidEvent && ["trace","history-list","trace-records"].includes(task) &&
        !(id==="ui-table" && staticHistory(task,h)))
      return "事件键缺失或重复，不能稳定回到同一条记录。";
    if (hasMatrix(p,task,h)) return documentIssue(h);
    if (workflowIds.has(id) && c.events.includes("onSubmit")) {
      if (!writable(h)) return "提交需明确的写入或复核权限。";
      const actions=rowsFor(h).filter(a=>!a.readOnly);
      if (!(actions.length || h.submit===true)) return "缺少已授权的提交事件。";
      if (!resultRole(b) && h.receipt!==true && !(actions.length && actions.every(a=>a.receipt)))
        return "写入动作必须各有可核对的回执。";
    }
    if (id==="ui-document" && (!Array.isArray(h.columns) || !h.columns.length ||
        h.columns.some(d=>!string(d?.name) || !string(d.label) || d.name==="id" || d.step<=0 || d.max<d.min ||
          d.type && !["text","number","quantity","money","date","time","email","tel","url"].includes(d.type) ||
          d.type==="money" && (d.precision>2 || [d.min,d.max,d.step].some(v=>Number.isFinite(v) && Math.abs(v*100-Math.round(v*100))>1e-7))) ||
        new Set(h.columns.map(d=>d.name)).size!==h.columns.length)) return "缺少独立的明细列、有效范围或提交名。";
    return "";
  }
  function reject(p, task, b, h, m) {
    const {id} = p;
    if (!p.auto) return p.limits + "，不可自动接入业务。";
    if ((h.permission === "read" || h.readOnly) && (p.writeOnly && !(id === "fk-inbox" && h.inboxMode === "queue") || h.write === true))
      return "当前权限只读，不能提交此操作。";
    if ((id==="ui-actions" && h.permission==="read" && h.write!==false && !h.readOnly) ||
        (id==="ui-matrix" && h.permission==="read" && h.editable)) return "只读位置不能发起写操作。";
    if ((b.version || ["review-changes","reassign"].includes(task)) && ["res-transfer","weft-impact"].includes(id) &&
        (!b.version || h.authorized!==true || h.write!==true || h.receipt!==true || !h.events?.includes("request")))
      return "复核与提交需要明确授权、稳定版本、请求与回执通道。";
    if (h.shape==="dimensions" && h.sameUnit===false) return "维度组的数值单位不一致。";
    if ((id==="ui-matrix" || id==="ui-field" && task==="matrix" || hasMatrix(p,task,h)) && (h.sameUnit===false || h.step<=0 ||
        h.max<h.min || h.maxTotal<h.minTotal ||
        h.dimensions && (!Array.isArray(h.dimensions) || h.dimensions.length<2 ||
          !h.dimensions.every(string) || new Set(h.dimensions).size!==h.dimensions.length)))
      return "规格组需要同单位、独立维度和有效数值范围。";
    if (id==="ui-field" && h.inputType && !["text","number","date","datetime-local","money","quantity","email","tel","url","time"].includes(h.inputType))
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
    const required=roleSets(p,task,h);
    if (!(id==="ui-detail" && task==="feedback") && !required.some(set => set.every(k => owns(b,k))))
      return "缺少可见的独立字段，需要 " + required.map(a=>a.join(" + ")).join(" 或 ") + "。";
    const constraint=checkContract(p,task,b,h);
    if (constraint) return constraint;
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
    if (controls.has(id) && (h.multiple && !(id==="ui-select" && task==="multi-select") || h.range === true)) return "多选或连续区间不能绑定单选。";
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
    if (id==="motion-space" && task==="zone-switch" && !b.enabled) return "需要明确的区域开关值。";
    if (id==="motion-cash" && (!b.committed || task==="allocate-budget") &&
        (!string(h.unit)||h.sameUnit!==true || h.mixedCurrency || h.nonNegative===false || h.groupCount<1 || h.precision>0))
      return "按类别分配需要同单位的非负整数和总额。";
    if (["allocate-budget","zone-switch"].includes(task) && h.write &&
        (h.authorized!==true||h.receipt!==true||!h.events?.includes("save")))return "写入需要授权和保存回执。";
    if (id === "motion-space" && !b.enabled && h.count != null && h.count !== 3) return "平面图仅支持三个区域。";
    const chartUnit=["chart-quality","chart-panels"].includes(id) && !m.rate && string(h.unit) &&
        h.additive===true && h.exclusive===true && h.nonNegative!==false && !h.currency && !m.money &&
        (measured(h,"metric") && (m.quantity || ["integer","number","decimal"].includes(h.metricType)));
    if(["chart-quality","chart-panels"].includes(id)&&(!m.money&&!chartUnit || h.sameUnit===false || h.additive===false ||
       h.exclusive===false||h.nonNegative===false))return "需提供可累加的同单位逐日读数和互斥分组。";
    if (id === "chart-panels" && (!m.daily || !m.money && !chartUnit || h.exclusive===false ||
        h.additive===false || h.nonNegative===false || h.mixedCurrency || h.groupCount===0 ||
        h.count!=null && ![7,14,30].includes(h.count))) return "需要逐日、互斥、同币种分组金额，期间为 7、14 或 30 天。";
    if (id === "chart-quality" && (h.groupCount !== 3 || !m.daily || ![14,60].includes(h.count)))
      return "需要三个互斥分组的逐日读数，趋势对照仅支持 14 或 60 天。";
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
    if (!chartUnit && !(id==="fk-privacy" && h.unit && measured(h,"metric")) && amount.has(id) && (b.metric || b.amount || b.quantity || b.value) && !m.money &&
        !(["mask","amount-summary","daily-amount","group-amounts","month-amount"].includes(task) && !m.rate && !m.quantity))
      return "缺少金额口径，不能用件数、比率或单价作为总额。";
    // Only a complete partition of the same whole can use supplied shares as
    // slice weights. An arbitrary rate, average or partial result cannot.
    const shares=id==="ui-donut"&&h.shareSource==="raw"&&h.complete===true&&h.exclusive===true&&h.sameScope!==false;
    if (id === "ui-donut" && (h.exclusive === false || h.total === 0 || !shares&&
        !(m.money || m.quantity || h.additive === true))) return "没有非零、可加总的互斥分组依据。";
    if (!shares&&(m.rate || h.additive === false) &&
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


  // Scores express fit, not a probability or a diversity quota. Resolve
  // equal scores by stable keys, never insertion order or localized names.
  const byId=(a,b)=>a.id===b.id?0:a.id<b.id?-1:1;
  function rank(p, task, b, h, m) {
    const {id,name,capability,layout} = p, reasons = [];
    let score = 60;
    function add(points,reason) {
      score += points;
      reasons.push({points,reason});
    }
    if (h.shape && h.operation) add(4,"数据关系与所需操作一致");
    if (h.native && ["ui-field","ui-select"].includes(id)) add(18,"直接参与原生校验与表单提交");
    // Credit a verified joint task as a real capability. Splitting a page
    // into slots must not penalize the component which owns the whole flow.
    const compact = h.density === "compact" || h.width < 360 || h.device === "mobile";
    const split = h.device!=="mobile" && !(h.width<=720);
    if (capability === task) add(12,"直接支持目标任务");
    else if (id==="ui-master-detail" && h.partner && !h.partner.hasWrites && !rowsFor(h).some(a=>!a.readOnly)) {
      add(12,"同一范围和对象键的列表与详情构成完整核对任务");
      if (split && h.partner.hasNavigation) add(8,"已声明逐行定位，联动组件统一处理换选、翻页和筛空");
      if (!split) add(-6,"窄栏优先单独打开并返回原行");
    } else if (hasMatrix(p,task,h)) {
      add(12,"表头与分项均属于同一提交");
      add(8,"统一联动试算、整单校验与回执");
    } else if (id==="ui-allocation" && comparable(h) && !rowsFor(h).some(a=>!a.readOnly && a.operation!=="allocate"))
      add(12,h.write?"同规格逐单分配并确认":"同规格逐单只读核对");
    else if (id==="ui-trace" && b.event && b.time)
      add(12,"事件与来源可分别定位");
    if (grouped.has(task) && id === "ui-ranking") add(3,"保留同尺度逐项核对");
    if (grouped.has(task) && id === "ui-donut") add(2,"保留整体与分组关系");
    if (h.preferredLayout === layout) add(8,"适合当前容器");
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
      !!h.native && ["pk-quantity","pk-money","ui-segment","ck-period","ck-tags"].includes(id);
    if (partial) add(-10,"部分能力需要宿主另行补足");
    if (partial && id!=="ui-table") fit.push("仅可借用独立交互，仍需适配原生表单提交、校验与重置");
    if (partial && id==="ui-table") fit.push("仅复用行列与定位，主体布局、分组及办理流程须由宿主实现");
    return {id,name,capability,layout,score,fit:fit.filter(Boolean).join("。"),reasons,...(partial ? {partial:true} : {})};
  }

  // Data relationships, target operations and interaction contracts form a
  // union. These signals do not relax the field/permitted-operation checks.
  const taskForRelation = {
    "records/inspect":"master-detail","documents/edit":"document","links/trace":"trace-records",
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
  const workflowByTask={
    "master-detail":["table","compare","detail"],
    "work-queue":["queue","inspect"],
    allocation:["pick","picking"],
    "trace-records":["history-list","trace"]
  };
  function recall(p,task,relation,b,h) {
    const sources=[];
    if (p.tasks.includes(task)) sources.push(p.capability===task?"task":"alias");
    if (relation && p.relations.includes(relation)) sources.push("relation:"+relation);
    if (p.id==="ui-master-detail" && task==="gallery" && b.preview && verifiedPartner(h,b,task))
      sources.push("composition:picture-inspector");
    if (workflowByTask[p.capability]?.includes(task)) sources.push("workflow:"+p.capability);
    if (hasMatrix(p,task,h)) sources.push("composition:header-matrix-submit");
    if (p.id==="ui-field" && task==="date-range" && h.native && string(h.endName) && h.range!==false)
      sources.push("interaction:paired-dates");
    if (p.id==="ui-select" && task==="multi-select" && h.multiple)
      sources.push("interaction:multiple");
    if (p.id==="ui-detail" && task==="feedback") sources.push("operation:receipt");
    // A compact status mark does not provide a live region. Do not use
    // reception of a message as authorization to launch another operation.
    if(p.id==="ui-work-queue" && ["table","compare"].includes(task) &&
       (b.alert || b.stage) && ["queue","inspector"].includes(h.preferredLayout))
      sources.push("container:"+h.preferredLayout);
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
  function localFit(id,task,relation,h) {
    if(id==="ops-deadlines" && ["queue","inspect"].includes(task))
      return "时限分组可筛选待接手记录，需宿主补足逐单内容与办理。";
    if(id==="ui-detail" && task==="master-detail")
      return "可展示当前对象详情，仍需宿主提供列表和切换选择。";
    if(id==="ui-master-detail" && (h.partner?.hasWrites || rowsFor(h).some(a=>!a.readOnly)))
      return "主从核对可定位记录，写入动作和回执须由宿主另接。";
    if(id==="ui-work-queue" && ["table","compare"].includes(task))
      return "可逐项核验，跨记录核对仍需宿主提供稳定列轴。";
    if(id==="ui-allocation" && rowsFor(h).some(a=>!a.readOnly && a.operation!=="allocate"))
      return "按规格比较库存和需求，其他行级操作须另接。";
    if (id==="ui-matrix" && relation==="dimensions/pick") return "只能核对单组维度，缺少逐单定位和需求与可用量的比较";
    if (id==="ui-field" && task==="matrix") return "单项录入需宿主另接分组合计与联动校验";
    if (id==="ui-table" && task==="trend") return "仅能逐期核对读数，不含趋势图与比较开关";
    if (task==="detail" && ["ui-table","ui-matrix"].includes(id)) return "仅展示明细中的维度数量，不能替代对象详情与关闭返回";
    return "";
  }

  const nativeTypes = {"text-input":"text","date-input":"date","date-range":"date-range","money-input":"money",quantity:"quantity"};
  function proposals(candidates,h,b,task,relation,library) {
    const plans=[], unavailable=[];
    const current = Object.hasOwn(views,task) && relation!=="dimensions/inspect" ? views[task] : null;
    const mobile = h.device==="mobile", narrow = mobile || h.width<=520;
    const actions=rowsFor(h);
    const readOnly = h.permission==="read" || !!h.readOnly;
    const status = !!(b.stage || b.alert);
    const parts = [...(status?["ui-status"]:[]),...(actions.length?["ui-actions"]:[])];
    const key=identities.find(k=>b[k]);
    for(const c of candidates) {
      const id=c.id;
      const renderer=workflowIds.has(id)?"mountWorkflow":id.startsWith("ui-")?"embedBusiness":"mount";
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
      if(c.portable){
        const plan=make("content",{readOnly:true},c.fit,[],c.partial?"partial":"full","mount");
        plan.portable=c.portable;
        continue;
      }
      if (workflowIds.has(id)) {
        const props=id==="ui-work-queue"?{queueWidth:"host"}:{};
        if (["ui-work-queue","ui-allocation","ui-document"].includes(id))
          props.authorized=c.contract.events.includes("onSubmit");
        if (id==="ui-allocation" && !props.authorized) props.checkOnly=props.readOnly=true;
        if (id==="ui-document") {
          if (hasMatrix(c,task,h)) {
            props.fields=h.document.fields.map(d=>({...d,enhanced:true}));
            props.matrix={label:b.variant,dimensions:h.document.dimensions,enhanced:true};
            for(const k of constraints) if(h[k]!=null)props.matrix[k]=h[k];
          } else props.columns=h.columns;
        }
        const plan=make("",props,c.fit,[],c.partial?"partial":"full");
        if(hasMatrix(c,task,h)) {
          plan.sources=h.document.sources;
          plan.submitKey=h.document.submit.key;
          plan.bindChoices=props.fields.filter(d=>d.type==="select").map(d=>d.name);
          plan.reason="表头和分项共用一次校验与提交。按 bindChoices 提供真实选项，并按 submitKey 复核权限和回执。";
        }
        if (id==="ui-trace" && h.external)
          plan.reason="逐目标核验 external 与 authorized，经 onExternal 跳转并保留原对象。";
        if (id==="ui-allocation" && props.checkOnly)
          plan.reason="按对象核对同规格的需求量与可用量。只读核对不生成分配数。";
        if (id==="ui-master-detail" && h.partner) {
          plan.combineWith=h.partner.key;
          if(task==="gallery" || h.partner.key==="gallery"){
            props.masterView="gallery";
            plan.reason="用原图与对象键浏览，按同一个键联动详情。逐项提供可见 item.pictureHTML。";
          }
        }
        if (id==="ui-work-queue" && actions.length) plan.rowActionKeys=actions.map(a=>a.key);
        continue;
      }
      if (id==="ui-detail" && task==="feedback") {
        const plan=make("receipt",{embedded:true,hideClose:true,readOnly:true,title:b.action},
          "将真实结果传给 receipt，常驻展示动作与结果，同一请求只播报一次。");
        plan.actionKey=h.actionKey;
        continue;
      }
      if (id==="ui-table" && current) {
        if(staticHistory(task,h)){
          make("history-rows",{readOnly:true,disabled:true,mobileLabels:true},
            "按时间保留原始只读列。缺少跨页来源导航，不能用业务编号、数组下标或页序推断事件键。",
            [],"partial","embedBusiness",[key,"time"].filter(Boolean));
          continue;
        }
        const picking=current==="picking", timeline=current==="timeline";
        const children=picking?["ui-matrix",...parts]:parts;
        const roles=[key,...(picking?["variant","quantity"]:timeline?["time"]:current==="queue"?[b.stage?"stage":"alert"]:["preview"])];
        const expected = picking ? ["逐单对照各规格需求和实际可用量","dimensions[].requiredQty / availableQty"]
          : timeline ? ["按时间追溯事件，同刻保留稳定次序","time, id 为事件键"]
          : current==="queue" ? ["按状态逐项核对，操作按对象再次核权","status.label"]
          : ["按图辨认并保留缺图时的文字和键盘入口","pictureHTML"];
        const required=roles.filter(Boolean);
        const missing=picking && (!b.available || !comparable(h));
        if (missing) unavailable.push({id:"ui-table:picking",reason:"需提供与需求量同规格、同单位且非负的可用量。"});
        else make(current,{view:current,...(current==="gallery"?{galleryLayout:"balanced"}:{}),...(narrow?{layout:"compact"}:{}),readOnly},
          expected[0]+"，宿主提供 "+expected[1]+"。",children,timeline && h.external?"partial":"full","renderWorkflow",picking?[...required,"available"]:required);
        // The alternate table intentionally keeps the same stable object keys.
        // Without stock evidence this displays order quantities only.
        const kinds=[...(timeline?["time"]:[]),"entity",...(picking?["matrix"]:[]),
          ...(status?["status"]:[]),...(actions.length?["actions"]:[])];
        const tabular=make(current+"-columns",{mobileLabels:true,readOnly},
          missing?"按单据和规格核对各分项数量，库存比较须另接可用量。":
          picking?"规格列传入含 requiredQty 和 availableQty 的维度组，保留逐单拣配与缺货核对。":
          timeline?"按事件键逐行排列时间和来源，宿主稳定排序。":
          current==="gallery"?"用带原图的对象列逐行对照。":"用状态列逐行核对，按权限绑定办理入口。",
          children,missing || timeline && h.external?"partial":"full","embedBusiness",picking&&!missing?[...required,"available"]:required);
        if(tabular) tabular.columns=kinds;
        continue;
      }
      const props={};
      if (["ui-field","ui-select","ui-matrix"].includes(id)) props.enhanced=true;
      if (id==="ui-select") {
        if (task==="multi-select") props.multiple=true;
        if (h.searchable || h.optionCount>8 || h.dynamic) props.searchable=true;
        if (h.required!=null) props.required=h.required;
      }
      if (id==="weft-board") props.readOnly=readOnly || !actions.some(a=>!a.readOnly);
      if (id==="ui-field") {
        props.type=h.inputType || (Object.hasOwn(nativeTypes,task)?nativeTypes[task]:"text");
        if (task==="matrix") props.type="quantity";
        for(const k of ["min","max","step","required","endName"]) if(h[k]!=null)props[k]=h[k];
      }
      if (id==="ui-matrix") {
        props.editable=!!h.editable && !readOnly;
        for(const k of constraints) if(h[k]!=null)props[k]=h[k];
      }
      if (id==="ui-table") props.mobileLabels=true;
      if (id==="ui-detail") props.embedded=false;
      if(id==="ui-actions" && h.submitKey && writable(h) && h.actions?.some(d=>d.key===h.submitKey && !d.readOnly))
        props.submitKey=h.submitKey;
      if (id==="ui-actions" || id==="ui-detail" || id==="ui-table") props.readOnly=readOnly;
      if (id==="ui-ranking" && task==="inbox") props.metric={field:"count",label:b.count,additive:false};
      if (id==="fk-inbox" && h.inboxMode==="queue") props.inboxMode="queue";
      const group=id==="ui-filters" && ["search","select"].includes(task);
      const children=group?["ui-search","ui-select"]:id==="ui-table" && !c.partial?parts:
        id==="ui-matrix" && props.editable?["ui-field"]:[];
      const basic=make("",props,group?"在同一筛选条内合并搜索、单选和重置，两个位置共用状态。":c.fit,children,c.partial?"partial":"full");
      if (group && basic) basic.combineWith=h.filterKey||h.searchKey;
      if (key && verifiedPartner(h,b,task) && (id==="ui-detail" && ["table","gallery"].includes(h.partner.key) ||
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

  // Score complete alternatives in their own right. Plan scores are not
  // component usage counts, and multiple representations never add votes.
  function comparePlans(plans,candidates,h) {
    const rank=new Map(candidates.map(c=>[c.id,c]));
    return plans.map(plan=>{
      const component=rank.get(plan.component), reasons=[...component.reasons];
      const split=h.device!=="mobile" && !(h.width<=720);
      let score=component.score;
      const add=(points,reason)=>{score+=points;reasons.push({points,reason});};
      if (plan.fit==="full" && component.partial && plan.component==="ui-table") {
        add(10,"按完整方案核对，组合已补齐表格单件未提供的视图");
      }
      if (plan.combineWith && h.partner &&
          (plan.component==="ui-master-detail" || plan.id.endsWith(":master-detail"))) {
        if (split) add(4,"同一范围和对象键，可并排核对列表与详情");
        else add(-8,"并排区域空间不足，移动端独立查看详情");
      }
      if (plan.fit==="full" && plan.renderer==="renderWorkflow" && h.preferredLayout===plan.props.view)
        add(4,"视图直接符合当前核对方式");
      if (plan.fit==="full" && plan.id.endsWith(":grouped") && h.preferredLayout==="grouped")
        add(4,"同一分组键下逐行核对");
      return {...plan,score,reasons};
    }).sort((a,b)=>Number(a.fit==="partial")-Number(b.fit==="partial") || b.score-a.score ||
      // A standalone interaction should not silently gain control of unrelated
      // navigation. Among equal fits prefer the direct task over an alias.
      Number(rank.get(b.component).sources.includes("task"))-Number(rank.get(a.component).sources.includes("task")) ||
      byId(a,b));
  }

  // Keep the source bindings intact for permission checks and replay.
  // Only collapse identities on a record surface, never two measures or
  // the endpoints of a link. Aliases cannot satisfy an additional role.
  function identitiesFor(task,input) {
    if(!["table","compare","detail","master-detail"].includes(task) || !string(input?.record)) return [];
    return identities.filter(k=>k!=="record" && input[k]===input.record);
  }

  function match(components, request = {}, context = {}, legacy=false) {
    const {bindings:raw = {}, capability:requested = request.task} = request;
    const explicit=requested==="relation";
    const relation = explicit ? request.shape+"/"+request.operation :
      !legacy && owns(relationForTask,requested) ? relationForTask[requested] : null;
    const task=explicit && owns(taskForRelation,relation)?taskForRelation[relation]:
      !legacy && (!requested || requested==="relation") && request.operation==="display" && !request.shape?"presentation":requested;
    const aliases=legacy?[]:identitiesFor(task,raw);
    const b=aliases.length?Object.fromEntries(Object.entries(raw).filter(([k])=>!aliases.includes(k))):raw;
    const h = {...context, ...request, strictLayout:context.layout || context.container || request.container,
      preferredLayout:context.container || request.container || request.layout || context.preferredLayout,
      permission:context.permission === "read" || request.permission === "read" ? "read" :
        context.permission || request.permission};
    if (context.readOnly) h.readOnly=true;
    if(!legacy)for(const k of ["sensitive","requiresMask","masked","mixedCurrency"])if(context[k])h[k]=true;
    if (context.receipt===false) h.receipt=false;
    if (Array.isArray(context.events)) h.events=context.events.filter(e=>!Array.isArray(request.events)||request.events.includes(e));
    if (h.fieldMeta?.quantity && h.fieldMeta?.available) {
      const {quantity:q,available:a}=h.fieldMeta;
      if (q.unit && a.unit) h.sameUnit=h.sameUnit!==false && q.unit===a.unit;
      if (q.grain && a.grain && q.grain!==a.grain) h.sameDimension=false;
      if (q.nonNegative===false || a.nonNegative===false) h.availableNonNegative=false;
    }
    if (grouped.has(task)) h.groupCount ??= h.count;
    const values = b && typeof b === "object" && !Array.isArray(b) ? Object.values(b) : [];
    let blocked;
    if (h.visible === false || h.authorized === false || h.permission === "none" ||
        h.hidden || h.private || h.readable===false || h.access==="none" ||
        Object.keys(b||{}).some(k=>{const d=h.fieldMeta?.[k];return d && (d.visible===false ||
          d.authorized===false || d.hidden || d.private || d.readable===false || d.sensitive || d.masked);}) ||
        context.visible===false || context.authorized === false || context.permission === "none" ||
        [context.hiddenFields,request.hiddenFields].some(fields=>Array.isArray(fields) &&
          fields.some(k=>owns(raw || {},k) || values.includes(k) ||
            [h.document?.fields,h.document?.dimensions].some(ds=>Array.isArray(ds) &&
              ds.some(d=>d?.name===k || d?.label===k)))))
      blocked = "字段或操作超出可见范围。";
    else if (!values.length || !values.every(string) || new Set(values.map(x=>x.trim())).size !== values.length)
      blocked = "需要非空且互不重复的字段绑定。";
    const m = classify(b || {},h);
    const inventory=profiles(components), library=new Set(inventory.filter(p=>p.auto).map(p=>p.id));
    const checked=[], eligible=[], rejected=[];
    const shape=!legacy && (!explicit||task==="presentation") && projection(task,b||{},h,m);
    const surfaces=!legacy&&transfer?transfer.resolve(task,b||{},h,relation):new Map();
    // This cheap pass covers the full eligible registry. The three partitions
    // are disjoint. Missing roles are the closest *one* of the valid role sets,
    // not proof that a candidate would fit if the fields were made available.
    const scan={total:library.size,missingRoles:{},taskMismatch:[],aliases};
    if (blocked) scan.blocked=blocked;
    for (const p of inventory) {
      const sources=explicit && !owns(taskForRelation,relation) ? [] :
        legacy ? ((explicit?p.relations.includes(relation):p.tasks.includes(task))?["legacy"]:[]) :
        recall(p,task,relation,b||{},h);
      // Keep the original interaction for native matches. A different
      // industry may reuse the renderer only via its own validated binder.
      const adapted=surfaces.get(p.id);
      const classic=shape && presentations[shape.kind]?.includes(p.id) ? shape : null;
      const nativeMatch=(adapted||classic) && sources.length && p.requires.some(set=>set.every(k=>b?.[k])) && !reject(p,task,b,h,m);
      const portable=p.auto && (!nativeMatch || task==="presentation") && (classic||adapted);
      if(portable)sources.push("content:"+portable.kind);
      if (!sources.length) {
        if (!legacy && p.auto) {
          let missing;
          for (const roles of roleSets(p,task,h)) {
            const absent=roles.filter(k=>!string(b?.[k]));
            if(!missing || absent.length<missing.length)missing=absent;
            if(!missing.length)break;
          }
          if (missing?.length) scan.missingRoles[p.id]=missing;
          else scan.taskMismatch.push(p.id);
        }
        continue;
      }
      if (p.auto) checked.push(p.id);
      const bound = sources.includes("interaction:group-count") ? {group:b.group,quantity:b.count} : b;
      const reason=blocked || (portable?(portable.issue ||
        (portable.transfer ? (h.strictLayout&&h.strictLayout!==p.layout?"容器无法承载这个视图。":""):
           projectionIssue(portable,p,bound,h,m,task))):reject(p,task,bound,h,m));
      if (reason) rejected.push({id:p.id,reason,...(legacy?{}:{sources})});
      else eligible.push({p,sources,bound,portable});
    }
    const rankFor=ctx=>eligible.map(({p,sources,bound,portable})=>{
      if(portable)return projected(p,portable,task,ctx,sources);
      const row=rank(p,task,bound,ctx,m);
      if(legacy) return row;
      row.sources=sources;
      row.contract=contract(p,task,bound,ctx);
      if(sources.includes("interaction:group-count")) {
        row.contract.required=["group","count"];
        row.contract.fields={count:{type:"count"}};
      }
      row.evidence=sources.includes("interaction:group-count")?["group","count"]:row.contract.required;
      const local=localFit(p.id,task,relation,ctx);
      if (local && !row.partial) {
        row.partial=true;
        row.score-=15;
        row.reasons.push({points:-15,reason:local});
      }
      if(local)row.fit=local;
      if(row.partial) row.contract.host=row.fit;
      return row;
    }).sort((a,b)=>b.score-a.score || (legacy?0:byId(a,b)));
    const local=rankFor(h);
    if (legacy) return {candidates:local,rejected};
    const {plans:recipes,unavailable}=proposals(local,h,b||{},task,relation,library);
    const plans=comparePlans(recipes,local,h);
    // Only rank once. Project the ordered plans to a distinct component
    // list, retaining local limitations when a composite supplies the rest.
    const byComponent=new Map(local.map(c=>[c.id,c])),candidates=[];
    for(const plan of plans){
      const c=byComponent.get(plan.component);
      if(!c)continue;
      candidates.push({...c,planId:plan.id,planFit:plan.fit,score:plan.score,reasons:plan.reasons});
      byComponent.delete(plan.component);
    }
    for(const c of byComponent.values())
      rejected.push({id:c.id,sources:c.sources,reason:"该任务的方案缺少所需原件，无法接入。"});
    const recommendedPlan=plans.find(p=>p.fit==="full")?.id || null;
    const responsive={}, variants={};
    for (const [mode,width] of [["desktop",1200],["narrow",480],["mobile",360]]) {
      const ctx={...h,width,device:mode==="mobile"?"mobile":"desktop",density:mode==="desktop"?"normal":"compact"};
      const ordered=rankFor(ctx);
      const best=comparePlans(recipes,ordered,ctx).find(p=>p.fit==="full");
      responsive[mode]=best?.id || null;
      if(best?.renderer==="renderWorkflow") variants[mode]={layout:mode==="desktop"?"default":"compact"};
    }
    const solo=candidates.length===1?candidates[0]:null;
    const singleReason=solo ? (solo.partial?"仅有局部支持。":"")+solo.name+"满足 "+solo.contract.required.join(" + ")+
      (rejected.length?"。其他候选未通过检查。"+rejected[0].reason:"。"+solo.fit) : null;
    return {candidates,rejected,checked,scan,plans,recommendedPlan,unavailable,responsive,variants,singleReason};
  }
  // Check a host's actual probe independently of the frozen recommendation.
  // Never retain DOM, exception text, row values or the result payload.
  async function trial(slot,candidate,probe) {
    const row=slot?.candidates?.find(c=>c.id===candidate);
    if (!row?.contract || !string(slot.key)) throw Error("试接必须属于此位置的首轮候选。");
    const issues=[],missing=[],contract=row.contract;
    const report={key:slot.key,candidate,partial:!!row.partial,issues,missing};
    const finish=()=>({...report,status:issues.length?"failed":missing.length?"untested":"passed"});
    if (typeof probe!=="function") {
      missing.push("未执行试接");
      return finish();
    }
    let observed;
    try { observed=await probe(); }
    catch { issues.push("试接执行失败，检查宿主记录。");return finish(); }
    if (!observed || typeof observed!=="object") {missing.push("没有试接观测");return finish();}
    const check=(value,expected,name)=>{
      if(value==null)missing.push(name);
      else if(value!==expected)issues.push(name+" 不符合约定");
    };
    check(observed.key,slot.key,"位置键");
    check(observed.candidate,candidate,"原件");
    if(string(observed.source) && /\.[a-z0-9]+[#:][^\s]+$/i.test(observed.source)) report.source=observed.source;
    else missing.push("试接来源");
    check(observed.mounted,true,"实际接入");
    const access=observed.permission==="review"?"write":observed.permission;
    if(!access)missing.push("操作权限");
    else if(!["read","write"].includes(access) || contract.permission==="write" && access!=="write" ||
        (slot.context?.permission==="read" || slot.request?.readOnly) && access!=="read")
      issues.push("操作权限与任务或宿主不符");
    for (const k of contract.required) {
      const actual=observed.fields?.[k];
      check(actual?.binding,slot.bindings?.[k],k+" 字段绑定");
      for(const [name,expected] of Object.entries(contract.fields[k]||{}))
        check(actual?.[name],expected,k+"."+name);
    }
    for (const name of contract.events) {
      if(!Array.isArray(observed.events))missing.push(name+" 事件");
      else if(!observed.events.includes(name))issues.push("没有观察到 "+name+" 事件");
    }
    if(contract.receipt)check(observed.receipt,true,"真实回执");
    if(row.partial)check(observed.host,true,"宿主补足行为");
    return finish();
  }
  const api = {match,profiles,relations,trial,shapes};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitMatching = api;
})();
