// A scope owns its fields, evidence and interactions. Never join scopes to satisfy a plan.
(function(){
  "use strict";
  const node=typeof module!=="undefined"&&module.exports;
  const library=node?require("./library"):globalThis.OrbitLibrary;
  const text=s=>typeof s==="string"&&!!s.trim();
  const object=o=>o&&typeof o==="object"&&!Array.isArray(o);
  const negative=/不要|不需|禁止|无需|不允许|不能|不用|不做|without|do not/i;
  const positive=s=>s.split(/[，,。；;！!\n]/).filter(x=>!negative.test(x)).join(" ");
  const point=/(?:当前|所选|选中|选定|指定|单个|单一|某个|最新)(?:的)?(?:时段|小时|时点|时刻|时间|日期|分钟)|(?:selected|current|single) (?:hour|date|instant|time)/i;
  function instant(r,f=r.fields||{},series){
    const clock=f.time||f.date||f.day||"",ask=positive(r.task||r.goal||"");
    return Number.isFinite(r.count)&&r.count<=1||point.test(clock)||
      /时间点|(?:发生|创建|更新|提交|登记|截止|预约|完成)(?:时间|时刻|日期)|到期|timestamp|created.?at|updated.?at/i.test(clock)||
      point.test(ask)&&!(series??/逐时|逐日|趋势|时序|走势|趋势线|trend|series/i.test(ask));
  }
  const visible=r=>r.authorized!==false&&r.readable!==false&&r.visible!==false&&
    !r.hidden&&!r.sensitive&&!r.masked&&!r.private&&!r.requiresMask&&r.permission!=="none"&&r.access!=="none";
  function allowed(r,f=r.fields||{}){
    const hidden=new Set(Array.isArray(r.hiddenFields)?r.hiddenFields:[]);
    return visible(r)&&Object.entries(f).every(([k,label])=>
      !hidden.has(k)&&!hidden.has(label)&&visible(r.fieldMeta?.[k]||{}));
  }
  function accessFor(b,r){
    if(b.readOnly||r.readOnly||b.permission==="read"||r.permission==="read")return "read";
    if(route(b).page&&(b.access==="local"||b.access==="write"&&r.access==="local")&&r.access!=="read")return "local";
    return b.access==="write"&&(!r.access||r.access==="write")?"write":"read";
  }
  function actionsFor(s,current=true){
    return Array.isArray(s.actions)?s.actions.filter(a=>a&&typeof a.key==="string"&&typeof a.readOnly==="boolean"&&
      (!current||allowed(a)&&!a.disabled&&(a.readOnly||a.permission!=="read"&&a.access!=="read"))):[];
  }
  function operations(goal,actions,scope){
    // In an event log the verb can describe the historical event. A current
    // command, writable action or explicit form is still a separate operation.
    if(scope?.fields?.event&&(scope.fields.time||scope.fields.date||scope.fields.day)&&
       /追溯|历史|检索|查询|回查|查看|回看|trace|history|look up/i.test(goal))
      goal=goal.replace(/(?:办理|处理|处置|登记|派单|指派|提交|编辑|分配|操作|审核|调整)(?=的?(?:事件|经过|明细|轨迹|人员|结果|情况|流水|记录|日志|历史|时间|日期|信息|回执))/g,"");
    // A past action is evidence when it qualifies a receipt or a log.
    const verbs=goal.replace(/(?:办理|处理|处置|登记|派单|指派|提交|编辑|分配|操作|任务)(?=的?(?:记录|日志|历史|时间|日期|信息|回执))/g,"");
    const entry=/填写|录入|登记|指派|指定负责|派单|提交|新建|编辑|填报|assign|submit|input/i.test(verbs);
    const process=entry||actions.some(a=>!a.readOnly)||/办理|标记|办结|处置|处理(?:异常|待办)|记录(?:任务|本|已|完成|结果|进度|状态)|确认完成|分配|approve|resolve|mark (?:as )?done/i.test(verbs);
    const history=verbs!==goal||/追溯|回查|找回|溯源|历史|已处理|原始记录|trace|history/i.test(goal);
    const pending=/待办|待处理|未完成|队列|逐项|任务|复核|triage|pending|queue/i.test(goal);
    const conflict=/冲突|重叠|相交|overlap|conflict/i.test(goal);
    return {entry,process,history,pending,conflict};
  }
  // A time column on a list is not a series. Check the projected roles and
  // measurement metadata first, then use the task to disambiguate the data.
  const periods=["minute|minutely|分钟","hour|hourly|小时|时","day|daily|日|天","week|weekly|周",
    "month|monthly|月","quarter|quarterly|季|季度","year|yearly|年"].map(s=>s.split("|"));
  const grainKey=g=>periods.find(a=>a.includes(g))?.[0]||g;
  const consistent=(...values)=>new Set(values.flat().filter(text)).size<=1;
  // Normalize only known capability names. Keep unrecognized custom requests intact.
  const canonical=cap=>cap==="time-series"?"trend":cap==="filter"?"filters":cap==="dateRange"?"date-range":cap;
  const rangePattern=/日期范围|起止日期|时间范围|时间段|起止时间|日期区间|时间区间|\bdate[ -]?range\b/i;
  function periodInput(r,goal){
    return (r.needs||[]).some(c=>canonical(c)==="date-range")||
      rangePattern.test(goal)&&/筛选|过滤|查询|选择|切换|日期范围|\b(?:filter|date range)\b/i.test(goal);
  }
  function scopeFacts(r,raw,goal=positive(raw),ops=operations(goal,actionsFor(r)),brief){
    const f=r.fields||{},meta=r.fieldMeta||{},keys=Object.keys(f);
    const pick=list=>list.find(k=>keys.includes(k));
    const clock=pick(["time","date","day"]),metric=pick(["metric","quantity","amount","balance","load","used","value"]);
    const grain=[r.grain,meta[clock]?.grain].filter(text).map(grainKey);
    const comparable=r.sameUnit!==false&&r.sameDimension!==false&&r.sameCurrency!==false&&!r.mixedCurrency&&
      consistent(r.currency)&&consistent(r.unit);
    const distinct=(...ks)=>ks.every(k=>k&&keys.includes(k))&&new Set(ks.map(k=>f[k].trim())).size===ks.length;
    const numeric=k=>{
      const type=meta[k]?.type||(k===metric&&r.metricType);
      return !type||/^(number|integer|quantity|count|amount|money|currency|decimal|ratio|percent|rate|percentage|price)$/i.test(type);
    };
    const aligned=(...ks)=>comparable&&distinct(...ks)&&ks.every(numeric)&&
      consistent(r.unit,...ks.map(k=>meta[k]?.unit))&&consistent(r.currency,...ks.map(k=>meta[k]?.currency))&&
      consistent(...ks.map(k=>meta[k]?.grain).map(grainKey));
    const ratio=(k,total)=>!(r.denominator<=0)&&r.sameScope!==false&&aligned(k,total)&&
      consistent(r.unit,r.numeratorUnit,r.denominatorUnit,meta[k]?.unit,meta[total]?.unit);
    const usage=["used","load"].find(k=>ratio(k,"capacity"));
    const progress=ratio("completed","total");
    const amount=usage?[usage,"capacity"]:progress?["completed","total"]:[];
    const paired=["forecast","baseline"].filter(k=>keys.includes(k));
    const periodic=/逐时|(?:按|每|逐)(?:分钟|小时|天|日(?!期)|周|月|季|年)|\b(?:hourly|daily|weekly|monthly|quarterly|yearly)\b/i;
    const series=/趋势|走势|时序|波动|同期|随时间|时间序列|trend|time series/i;
    const denied=raw.split(/[，,。；;！!\n]/).some(s=>(negative.test(s)||/不看|不显示|不展示|不得/.test(s))&&(series.test(s)||/曲线/.test(s)));
    const requested=r.relation==="trend"||r.needs?.some(k=>["trend","time-series"].includes(k));
    const byTime=series.test(goal)||periodic.test(goal)&&!/筛选|过滤|filter/i.test(goal);
    const explicit=requested||byTime;
    const rows=f.event||r.placement==="history"||r.placement==="action"||ops.process||ops.conflict||
      (f.record||f.resource)&&(ops.history||ops.pending||r.columns?.length||r.pageSize||/列表|逐行|清单|筛选|rows|filter/i.test(goal));
    const evidence=grain.length||paired.length||periodic.test(f[clock]||"");
    // A period picker on a total is not a sampling axis. Preserve real time
    // series, including ones that also expose a date range control.
    const summary=brief&&route(brief).coordinated&&periodInput(r,goal)&&!explicit&&!grain.length&&
      (!(r.count>1)||rangePattern.test(f[clock]))&&
      !periodic.test(f[clock]||"")&&!meta[metric]?.grain;
    const trend=!!(!summary&&distinct(clock,metric,...paired)&&aligned(metric,...paired)&&!denied&&
      consistent(...grain,...[metric,...paired].map(k=>grainKey(meta[k]?.grain)))&&
      !/^(?:instant|timestamp|event|point|时点|时间戳)$/i.test(grain[0])&&!instant({...r,task:goal},f,byTime)&&
      (!r.relation||r.relation==="trend")&&(requested||!rows&&(explicit||evidence)));
    return {goal,ops,trend,metric,clock,explicit,...(summary?{summary:true}:{}),capacity:!!amount.length,amount,progress,usage,change:aligned("before","after")};
  }
  // These are optional facts understood by library.match. Never turn intent into
  // an event, a measurement type, a count, a unit or an authorization.
  const facts=("unit currency metricType fieldMeta grain count groupCount optionCount dynamic longLabels "+
    "sameUnit sameDimension nonNegative numeratorUnit denominatorUnit denominator exclusive additive complete "+
    "sameCurrency mixedCurrency precision month span asOf previousComplete outcome stages compare comparison "+
    "events receipt external externalAuthorized invalidEvent columns actions rowActions authorized submit write "+
    "hasNavigation editable statistic initial refresh width density device hiddenFields").split(" ");

  function requests(r,ask,f,profiles,scope,legacy,evidence){
    const uses=new Set(r.needs),kind=r.relation;
    if(uses.has("presentation"))return uses;
    const has=k=>Object.hasOwn(f,k);
    const ready=cap=>profiles.get(cap)?.requires.some(roles=>roles.every(has));
    const chosen=(relation,test)=>kind?relation.split(" ").includes(kind):test.test(ask);
    const record=ready("table");
    const suggest=(cap,when)=>{if(when&&ready(cap))uses.add(cap)};
    if(ask){
      if(/搜索|检索|search/i.test(ask))uses.add("search");
      if(/切换|分组查看|只看|switch/i.test(ask))uses.add("segment");
      if(/筛选|过滤|filters?/i.test(ask))uses.add("filters");
      if(/多选|multiple select/i.test(ask))uses.add("multi-select");
      if(/日期范围|起止日期筛选|date range/i.test(ask))uses.add("date-range");
      if(/首次加载|局部刷新|loading/i.test(ask))uses.add("loading");
    }
    const series=chosen("trend",/趋势|走势|逐日|逐时|波动|同期|随时间|时间序列|trend|time series/i);
    const groups=chosen("group",/排名|排行|名次|各组|组间|按组|分组比较|ranking/i);
    const divide=(!kind||kind==="group")&&/构成|贡献|占比|breakdown/i.test(ask);
    const board=chosen("transition",/按阶段|推进|流转|看板|kanban/i);
    const queue=chosen("triage",/待办|待处理|异常处理|处理异常|处置|逐项复核|队列|triage|queue/i);
    const history=chosen("trace",/追溯|回溯|关联记录|回查|溯源|历史事件|时间线|trace|history/i);
    const dimensions=chosen("dimension",/规格|维度|分项数量|matrix/i);
    const detail=chosen("change inspect",/详情|原始记录|前后对照|明细|details?/i);
    const list=chosen("compare",/逐行|清单|列表|批量|对账|list|compare rows/i);
    const sequence=chosen("sequence",/步骤|执行路径|步骤顺序|steps?/i);
    const recurring=!scope||r.grain||r.count>1||/月份|周期|逐日|逐时|每日|每小时|按周|按月|month|daily|hourly/i.test(f.time||"");
    if(evidence){
      if(evidence.trend&&evidence.explicit)uses.add("trend");
    }else suggest("trend",!instant(r,f)&&(series||legacy&&recurring&&!has("event")&&!history));
    if(divide&&!uses.has("ranking"))suggest("donut",true);
    suggest("ranking",!uses.has("donut")&&(groups||legacy&&["group","product","resource","site"].some(has)));
    suggest("capacity",legacy||chosen("capacity",/用量|余量|上限|负载|容量|capacity|usage/i));
    suggest("progress",has("completed")&&has("total")&&(legacy||chosen("capacity",/进度|完成|progress/i)));
    suggest("work-queue",queue||legacy&&!board&&!list&&!ready("resource-list")&&!has("project"));
    suggest("trace-records",history||legacy);
    if(groups&&record&&has("group")&&!ready("ranking"))uses.add("grouped");
    if(record&&detail&&list)uses.add("master-detail");
    else {
      suggest("table",list);
      suggest("detail",detail||legacy&&(has("detail")||has("issue")||has("owner")));
    }
    if(ready("resource-list")&&(legacy||kind==="spatial"||/位置|分区|资源|可用时刻|占用|locate/i.test(ask)))
      uses.add(ready("availability")&&/时刻|时段|占用/.test(ask)?"availability":ready("resource-map")?"resource-map":"resource-list");
    suggest("gantt",legacy||chosen("occupancy conflict schedule",/排期|起止|甘特|区间|gantt/i));
    suggest("dependencies",chosen("dependency",/依赖|前置|dependencies/i));
    suggest("board",board||legacy&&has("project")&&!uses.has("gantt"));
    if(ready("run-steps")&&(sequence||legacy))uses.add(ready("run-path")?"run-path":"run-steps");
    suggest("document",legacy||chosen("input",/单据|表头|录入/i));
    suggest("field",chosen("input",/录入|填写|登记|input/i));
    if(record&&has("preview")&&chosen("identify",/看图|辨认|图册|预览|gallery/i))uses.add("gallery");
    if(dimensions&&has("variant")&&has("quantity")&&record&&/分配|拣|需求|可用量|pick/i.test(ask))uses.add("picking");
    else suggest("matrix",dimensions);
    return uses;
  }

  // Read operations have one owner. Never copy a product goal to every page,
  // or infer a new field or a write action from a control seen in the DOM.
  const reads={
    search:/搜索|检索|查找|查询|搜寻|\b(?:search|find|query|look ?up)\b/i,
    filters:/筛选|过滤|筛出|限定范围|\bfilters?\b/i,
    "trace-records":/追溯|回溯|关联记录|回查|溯源|历史事件|时间线|历次操作|每次(?:操作|事件|办理)|\b(?:trace|history|timeline)\b/i
  };
  const deniedRead=/不要|不需|无需|禁止|不允许|不能|不得|不可|不用|不做|不提供|不支持|不显示|不含|不带|不(?:查|搜|筛|追|回|过滤)|排除|禁用|\b(?:no|without|never|do not|don't)\b/i;
  const taskFor=(b,r)=>r.task||(Object.keys(b.scopes||{}).length>1?"":b[Symbol.for("orbit.pageGoal")]??b.goal??"");
  function readFacts(b,r,rows=[]){
    const coordinated=route(b).coordinated;
    const f=r.fields||{},needs=new Set(coordinated?r.needs?.map(canonical):r.needs),result=new Map(),extra=new Set();
    const raw=taskFor(b,r);
    const clauses=raw.split(/[，,。；;！!\n]|但是?|\bbut\b/i),denied=new Set();
    const positive=clauses.filter(c=>!deniedRead.test(c));
    for(const [cap,re] of Object.entries(reads))
      if(clauses.some(c=>deniedRead.test(c)&&re.test(c)))denied.add(cap);
    const add=(cap,source)=>{if(!denied.has(cap)&&!result.has(cap))result.set(cap,source)};
    if(!allowed(b)||!allowed(r)||needs.has("presentation"))return {result,extra,denied};
    for(const cap of Object.keys(reads))if(needs.has(cap))add(cap,"request");
    const byGroup=/按[^，。；,;]{0,24}(?:状态|类型|类别|分组|阶段|期间|日期)[^，。；,;]{0,8}(?:查询|查找|只看|分别查看)/;
    if(positive.some(c=>reads.search.test(c)&&!byGroup.test(c)&&
        !/查询(?:总数|统计|汇总|趋势|总量|占比|结果)/.test(c)))add("search","task");
    if(f.query)add("search","facts");
    if(positive.some(c=>reads.filters.test(c)||byGroup.test(c)))add("filters","task");
    if(positive.some(c=>reads["trace-records"].test(c))||r.relation==="trace"||r.placement==="history"&&r.follows)add("trace-records","task");
    const collection=r.placement!=="action"&&(result.has("filters")||r.pageSize||r.columns?.length||needs.has("table"));
    for(const row of rows){
      let cap=row.capability;
      if(row.state&&row.state!==r.state&&(r.state||!["table","queue","trace"].includes(row.state)))continue;
      if(row.target&&!Object.hasOwn(f,row.target))continue;
      if(row.operation&&row.operation!==cap&&!(row.operation==="filters"&&["segment","select"].includes(cap)))continue;
      // A choice in an editor, or an explicit view switch, is independent.
      if(["segment","select"].includes(cap)&&!needs.has(cap)&&
          (row.operation==="filters"||!row.operation&&collection&&
            (cap==="select"||result.has("filters"))&&!/切换(?:视图|口径|指标)/.test(raw)))cap="filters";
      if(Object.hasOwn(reads,cap))add(cap,"observed");
      else extra.add(cap);
    }
    const supported=cap=>library.match({
      ...Object.fromEntries(facts.filter(k=>Object.hasOwn(r,k)).map(k=>[k,r[k]])),task:cap,bindings:f
    },{permission:"read"}).plans.some(p=>library.inspect(p.component).capability===cap);
    for(const cap of result.keys())if(cap==="trace-records"&&r.sameScope===false||!supported(cap))result.delete(cap);
    // Keep filters on a second dimension or a separately requested control.
    // Only the time condition itself is covered by the period chooser.
    const period=coordinated&&!denied.has("filters")&&periodInput(r,positive.join(" "))&&supported("date-range");
    const covered=period&&result.get("filters")==="task"&&!rows.some(o=>o.operation==="filters"||o.capability==="filters")&&
      !positive.some(c=>(reads.filters.test(c)||byGroup.test(c))&&
        (!rangePattern.test(c)||/状态|类型|类别|分组|阶段|\b(?:status|type|group|stage)\b/i.test(c)||
          Object.entries(f).some(([k,label])=>!["date","day","time","start","end"].includes(k)&&c.includes(label))));
    if(covered)result.delete("filters");
    return {result,extra,denied,period,covered};
  }
  function countedChoice(r,ask,read,form){
    const f=r.fields||{};
    return !form&&r.exclusive===true&&(f.group||f.stage)&&f.count&&r.placement!=="action"&&
      !r.dynamic&&!r.longLabels&&!(r.optionCount>5)&&
      !read.denied.has("filters")&&/切换|筛选|过滤|\b(?:switch|filter)\b/i.test(ask);
  }
  function operationFacts(b,r){
    const read=readFacts(b,r),ops=new Set(read.result.keys());
    if(read.period)ops.add("date-range");
    if(route(b).foundation&&allowed(b)&&allowed(r)&&!r.needs?.includes("presentation")){
      const ask=positive(taskFor(b,r)),form=formFields(b,r,[],operations(ask,actionsFor(r),r));
      if(form)for(const cap of form.keys())ops.add(cap);
      if(countedChoice(r,ask,read,form)){
        ops.add("segment");
        if(!r.needs?.includes("filters"))ops.delete("filters");
      }
    }
    return [...ops];
  }

  // A business field is bound to its actual role. A calendar is not a numeric
  // metric, and local data entry never grants a write contract to the matcher.
  function formFields(b,r,rows,ops,fixed){
    const raw=taskFor(b,r),f=r.fields||{},meta=r.fieldMeta||{};
    const verbs=/填报|录入|填写|新建|编辑|送审|提交|建档|修改|表单|\b(?:create|edit|submit|form|enter|input)\b/i;
    const denied=/只读|仅查看|\bread[ -]?only\b/i.test(raw)||raw.split(/[，,。；;！!\n]/).some(c=>deniedRead.test(c)&&verbs.test(c));
    const explicit=r.relation==="input"||r.needs?.includes("field")||r.editable===true;
    const entry=explicit||ops?.entry||/送审|建档|修改资料|表单|\b(?:create|edit|form|enter)\b/i.test(positive(raw));
    if(!entry&&r.placement!=="action")return;
    const groups=new Map(),names=new Set();
    if(denied||!allowed(b)||!allowed(r)||accessFor(b,r)==="read"||b.disabled||r.disabled||b.editable===false||r.editable===false)return groups;
    const coordinated=route(b).coordinated;
    const inherited=new Map(),visited=new Set();
    if(coordinated&&r.placement==="action")for(let name=r.follows;name&&!visited.has(name);){
      visited.add(name);
      const source=Object.hasOwn(b.scopes||{},name)&&b.scopes[name];
      if(!source||!allowed(source)||!consistent(r.object,source.object)||["action","history","module"].includes(source.placement))break;
      for(const [role,label] of Object.entries(source.fields||{}))if(!inherited.has(role))inherited.set(role,label);
      name=source.placement==="selection"&&source.follows;
    }
    const choice=["owner","group","category","variant","site"];
    const supported=["select","date","datetime-local","time","number","quantity","money","text","email","tel","url"];
    for(const [target,label] of Object.entries(f)){
      const m=meta[target]||{};
      if(m.readOnly||m.access==="read"||m.permission==="read"||m.disabled||m.editable===false||
         coordinated&&(m.fixed||m.writable===false))continue;
      const declaration=m.control??m.type;
      // A repeated role belongs to the selected record until this form actually
      // asks to edit it. Observing an accidental input never creates authority.
      const edit=coordinated&&(m.editable===true||m.writable===true);
      if(inherited.get(target)===label&&!declaration&&!edit&&
         r.editable!==true&&!raw.split(/[，,。；;！!\n]/).filter(c=>!deniedRead.test(c)).some(clause=>
           clause.includes(label)&&/选(?:择|取)|修改|填写|指定|更改|编辑|变更|切换|\b(?:select|change|edit|choose)\b/i.test(clause)||
           target==="owner"&&/指派|派单|分配|指定负责|\bassign\b/i.test(clause))){
        if(entry&&choice.includes(target))fixed?.push(target);
        continue;
      }
      const seen=rows.find(o=>o.target===target&&(!o.state||o.state===r.state)&&
        (!o.operation||o.operation===o.capability)&&["select","field"].includes(o.capability));
      let type=declaration,source="facts";
      if(!type&&seen){
        type=seen.capability==="select"?"select":/^input-(date|time|datetime-local|number)$/.exec(seen.evidence)?.[1];
        if(type)source="observed";
      }
      if(!type&&(entry||edit)){
        if(["date","day"].includes(target)||/日期|年月日|\bdate\b/i.test(label))type="date";
        else if(choice.includes(target))type="select";
        else if(target==="stage"&&/选择|切换|下拉|select/i.test(raw))type="select";
        else if(["time","start","end"].includes(target)&&/时间|时刻|\btime\b/i.test(label))type="datetime-local";
        if(type&&!edit)source="task";
      }
      if(!supported.includes(type))continue;
      const name=m.name??target;
      if(!text(name)||names.has(name))throw Error("表单字段需要本区唯一的 name");
      names.add(name);
      const cap=type==="select"?"select":"field";
      if(!groups.has(cap))groups.set(cap,[]);
      groups.get(cap).push({target,name,type,source});
    }
    return groups;
  }

  // Resolve source roles before adapting the two axes for the component library.
  // A field's spelling in the brief is also its stable address in the host.
  const numericType=/^(number|integer|quantity|count|amount|money|currency|decimal|ratio|percent|rate|percentage|price)$/i;
  function comparison(r,ask,cap){
    const f=r.fields,keys=Object.keys(f),meta=r.fieldMeta||{},donut=cap==="donut";
    if(r.sameScope===false||r.sameDimension===false||r.sameUnit===false||r.sameCurrency===false||r.mixedCurrency||
       !consistent(r.unit)||!consistent(r.currency)||new Set(Object.values(f).map(v=>v.trim())).size!==keys.length)return;
    const choose=xs=>xs.length===1?xs[0]:null;
    const dims=keys.filter(k=>/^(record|group|product|stage|owner|resource|customer|site|direction|project|account|station|category|name)$/.test(k)||
      /(?:名称|(?<!排)名|\bname)$/i.test(f[k]));
    const identity=r.activeDimension??choose(dims.filter(k=>ask.includes(f[k])))??choose(dims);
    if(!dims.includes(identity)||meta[identity]?.unique===false)return;
    const shares=keys.filter(k=>k==="share"||/占比$|\bshare$/i.test(f[k]));
    const share=choose(shares);
    if(donut&&(shares.length>1||share&&(meta[share]?.nonNegative===false||meta[share]?.type&&
       !/^(number|decimal|percent|percentage|ratio|rate)$/i.test(meta[share].type))))return;
    const monetary=/金额|收入|费用|销售额|营收|支出|成本|^(amount|revenue|income|fee|cost|sales)$/i;
    const count=/数量|次数|件数|笔数|销量|^(quantity|count|qty)$/i;
    // Identify the requested source before filtering by component support.
    // An unsupported named measure must never fall through to a different one.
    const measures=keys.filter(k=>!dims.includes(k)&&!(donut&&shares.includes(k)));
    const named=measures.filter(k=>ask.includes(f[k]));
    const nonAdditive=/率$|平均|均价|单价|中位|占比|[%％]|^(ratio|percent|rate|percentage|price|share)$/i;
    const values=measures.filter(k=>/^(metric|value)$/.test(k)||[k,f[k]].some(x=>monetary.test(x)||count.test(x)||nonAdditive.test(x))||
      numericType.test(meta[k]?.type)&&(named.includes(k)||r.activeMetric===k||/^(quantity|count|money|amount|currency)$/i.test(meta[k].type)));
    const raw=donut&&!values.length&&share;
    if(raw){
      if(r.complete!==true||r.exclusive!==true)return;
      values.push(share);
    }
    const activeMetric=r.activeMetric??(values.includes(r.decisive)?r.decisive:null)??
      choose(named.length?named:values);
    if(!activeMetric&&named.some(k=>!values.includes(k)))return;
    if(!values.length||activeMetric!==null&&!values.includes(activeMetric)||
       donut&&(!activeMetric||r.complete===false||r.exclusive===false||r.total===0||r.denominator<=0))return;
    const metrics=[];
    for(const field of values.sort()){
      const m=meta[field]||{},label=f[field],active=field===activeMetric;
      const type=m.type??(active?r.metricType:undefined);
      const unit=m.unit??(active?r.unit:undefined),currency=m.currency??(active?r.currency:undefined);
      const ratio=[field,label,type].some(x=>nonAdditive.test(x))||/ratio|rate|average|price/i.test(label);
      const additive=!ratio&&!raw&&m.additive!==false&&r.additive!==false&&
        (m.additive===true||r.additive===true||[field,label,type].some(x=>monetary.test(x)||count.test(x))||!!currency||/^(money|currency)$/i.test(type));
      if(type&&!numericType.test(type)||m.nonNegative===false||m.mixedCurrency||m.sameUnit===false||m.sameCurrency===false||
         !consistent(unit,active&&r.unit)||!consistent(currency,active&&r.currency)||donut&&!raw&&active&&!additive)return;
      metrics.push({field,label,additive,...(unit?{unit}:{}),...(currency?{currency}:{})});
    }
    return {identity,metrics,activeMetric,...(donut?{share:share?{field:share,source:"raw"}:{source:"computed"}}:{})};
  }
  function rowUse(brief,r,scope,ask,uses){
    const f=r.fields,identity=["record","order","candidate","project","run","resource","station","customer","account","product"].find(k=>f[k]);
    if(!identity)return;
    const single=r.count===1||["action","selection"].includes(r.placement);
    const link=!single&&scope&&Object.values(brief.scopes).some(t=>t.follows===scope&&t.placement==="selection"&&
      allowed(t)&&consistent(t.object,r.object)&&t.fields?.[identity]===f[identity]&&r.sameScope!==false&&t.sameScope!==false);
    const queue=!single&&r.placement!=="history"&&r.queue!==false&&
      (r.queue||uses.has("work-queue")||/逐(?:单|条|项|笔)|连续核对|\btriage\b/i.test(ask)&&/核对|复核|办理|处理|triage/i.test(ask));
    if(!queue&&!r.needs?.includes("work-queue")&&uses.delete("work-queue")&&
       (r.placement==="history"||r.pageSize||r.columns?.length||/列表|按列/.test(ask)))uses.add("table");
    // Selection links also connect galleries, maps and custom review panels.
    // flow.behaviors owns that link. It is never evidence of extra columns.
    if(!link&&queue&&!uses.has("master-detail")&&!uses.has("table")&&!uses.has("work-queue")&&
       !uses.has("board")&&(f.stage||f.alert))uses.add("work-queue");
    const workflow=link||uses.has("master-detail")?"master-detail":queue?"work-queue":
      single||uses.has("detail")&&!uses.has("table")?"object":"table";
    return {binding:{identity,workflow,original:"ui-"+(workflow==="object"?"detail":workflow)},
      requiredBehaviors:["stable-key",...(link||queue||workflow==="master-detail"?
        ["row-select","selection-sync","keyboard","return-focus","separate-actions"]:[])]};
  }

  // Discover capabilities within one authorised scope. DOM evidence may ask
  // for a capability again, never supply component IDs, actions or bindings.
  const rediscoverable=new Set("table pagination search select segment filters multi-select date-range field progress status trend".split(" "));
  function enrich(r,ask,f,kind,uses,observed,intent,evidence) {
    const sources=new Map([...uses].map(k=>[k,r.needs?.includes(k)?"request":"task"]));
    const add=(cap,source="facts")=>{if(!uses.has(cap)){uses.add(cap);sources.set(cap,source)}};
    const raw=r.task||r.goal||"";
    const denied=re=>raw.split(/[，,。；;！!\n]/).some(x=>negative.test(x)&&re.test(x));
    const {pageSize,count}=r;
    if(pageSize!==undefined&&(!Number.isSafeInteger(pageSize)||pageSize<=0))throw Error("pageSize 应为正整数");
    const blocksPager=r.cursor||r.pagination===false||r.pagination==="cursor"||denied(/分页|翻页|pag(e|ination)/i)
      ||count!==undefined&&count<=(pageSize||1);
    const paged=!blocksPager&&(pageSize||r.pagination===true||/分页|翻页|页码|每页|分页浏览|pag(inat|e )/i.test(ask)
      ||observed.includes("pagination"));
    const records=!!(f.record||f.order||f.account||f.product||f.customer||f.project||f.run||f.candidate||f.resource||f.station);
    const list=records&&(paged||r.placement==="history"||r.placement==="module"&&f.stage&&f.time||
      r.columns?.length||/逐条|多条|逐行|检索明细|批量核对|按列|记录明细|列表|rows|tabular/i.test(ask));
    // A filter value ("待办") is not an instruction to replace the result list with a queue.
    if(list&&uses.has("work-queue")&&!r.needs?.includes("work-queue")&&
       !/逐项|处理|处置|复核|队列|triage|queue/i.test(ask))uses.delete("work-queue");
    // Object history is already a timeline. A separately requested list still counts.
    const trace=intent&&uses.has("trace-records")&&r.placement==="history"&&r.follows&&!paged&&!r.columns?.length&&!observed.includes("table");
    if(list&&!trace&&!uses.has("master-detail")&&!uses.has("work-queue")&&!uses.has("board")&&!denied(/表格|列表|table/i))add("table");
    if(records&&paged)add("pagination",observed.includes("pagination")?"observed":"facts");
    if(blocksPager)uses.delete("pagination");
    if(f.query)add("search");
    if((evidence?evidence.progress:f.completed&&f.total&&f.completed!==f.total)&&!denied(/进度|progress/i))add("progress");
    if(evidence?.usage&&(!kind||kind==="capacity")&&!evidence.ops.process&&!denied(/用量|容量|capacity/i))add("capacity");
    if(evidence?evidence.trend:f.time&&(f.metric||f.quantity)&&!instant(r,f)&&
       (r.grain||f.baseline||f.forecast||/逐日|按天|趋势|每日|随时间|时序|daily|trend/i.test(ask))&&
       !denied(/趋势|曲线|trend/i)&&!["trace","schedule","occupancy","conflict"].includes(kind))add("trend");
    // A status already rendered in a table or queue is not a second standalone widget.
    if(f.stage&&!list&&!uses.has("work-queue")&&/状态标记|状态说明|状态标签|status label/i.test(ask))add("status");
    if((f.stage||f.group)&&/分别查看|分组切换|分开查看|按状态切换/.test(ask))add("segment","task");
    if(/区间筛选|按日期范围|按起止时间|按时间段筛选/.test(ask))add("date-range","task");
    for(const cap of observed)if(cap!=="pagination"&&!(cap==="trend"&&(evidence?!evidence.trend:instant(r,f))))add(cap,"observed");
    return sources;
  }

  // Navigate only when the task names one compatible archive. A coincident
  // role (e.g. two unrelated record columns) cannot identify a destination.
  function destination(b,r,ask){
    const current=b[Symbol.for("orbit.route")]?.key;
    const start=ask.search(/进入|跳转|直达|回访|打开|\b(?:open|visit)\b/i);
    if(start<0||/就地|同页|并排|联动|弹层|抽屉|inline/i.test(ask))return;
    const goal=ask.slice(start).toLowerCase();
    const names=label=>label&&["详情","档案","明细","资料"," detail"," profile"].some(s=>goal.includes(label.toLowerCase()+s));
    const candidates=(b[Symbol.for("orbit.destinations")]||[]).filter(d=>{
      if(!d.parent||d.route===current||!d.fields||!consistent(r.object,d.object))return false;
      if(r.object&&r.object===d.object)return true;
      const noun=d.name.replace(/(?:详情|档案|明细|资料|details?|profile)\s*$/i,"").trim();
      return ["record","resource","product","project","order","account","customer","candidate","run","station"]
        .some(role=>r.fields[role]&&d.fields[role]&&
          (names(noun)||d.fields[role]===r.fields[role]&&names(d.fields[role])));
    });
    if(candidates.length===1)return candidates[0].route;
  }

  // Coordinate ownership only after each region has a valid local match.
  // A shared period may cover several series. It never merges their data.
  function coordinate(result,zones){
    const owners=new Map(),removed=new Set(),series=[];
    const link=(row,z,other)=>{
      const owner=zones.get(row.part.scope);
      (row.part.sharedWith??=[]).push(z.key);
      z.resolve(row.part.capability,{owner:owner.key});
      if(other)removed.add(other);
    };
    const common=(a,b)=>a.r.sameScope!==false&&b.r.sameScope!==false&&
      consistent(a.r.object,b.r.object)&&consistent(a.r.period,b.r.period)&&consistent(a.r.timeZone,b.r.timeZone);
    const ordered=result.filter(({part:p})=>p.source!=="dependency"&&["ck-period","ui-trend","ui-filters"].includes(p.id)&&zones.has(p.scope))
      .sort((a,b)=>{
        const x=zones.get(a.part.scope),y=zones.get(b.part.scope);
        return Number(!!y.r.primary)-Number(!!x.r.primary)||String(x.key).localeCompare(y.key);
      });
    // A follows edge alone is insufficient. Share only the same named
    // condition, never a form, a selection-dependent panel or another field.
    const targets=({r,evidence})=>Object.keys(r.fields).filter(k=>
      evidence.goal.includes(r.fields[k])&&["stage","group","owner","category","zone","site","variant","resource"].includes(k)).sort();
    for(const row of ordered){
      const z=zones.get(row.part.scope);
      const source=zones.get(z.r.follows);
      if(source&&!source.r.follows&&common(z,source)){
        const prior=ordered.find(({part:p})=>p.scope===z.r.follows&&p.id===row.part.id);
        const roles=targets(z);
        if(prior&&row.part.id==="ui-filters"&&roles.length&&roles.join()===targets(source).join()&&
           roles.every(k=>z.r.fields[k]===source.r.fields[k])&&!z.observed){
          link(prior,z,row);continue;
        }
        if(prior&&row.part.id==="ck-period"&&!z.r.period&&!source.r.period&&
           z.r.fields.time&&z.r.fields.time===source.r.fields.time){
          link(prior,z,row);continue;
        }
      }
      if(row.part.id==="ui-filters")continue;
      if(row.part.id==="ui-trend"){series.push(row);continue}
      if(!text(z.r.period))continue;
      const owner=owners.get(z.r.period);
      if(!owner)owners.set(z.r.period,row);
      else if(common(z,zones.get(owner.part.scope)))link(owner,z,row);
    }
    for(const [name,z] of zones){
      const {r,evidence}=z;
      if(!evidence.summary||!evidence.metric||!r.fields[evidence.clock]||!r.fields.baseline||
         !ordered.some(row=>row.part.scope===name&&row.part.id==="ck-period"))continue;
      const matches=series.filter(row=>{
        const candidate=zones.get(row.part.scope),t=candidate.r;
        if(!common(z,candidate)||!consistent(r.unit,t.unit,r.fieldMeta?.[evidence.metric]?.unit,t.fieldMeta?.[candidate.evidence.metric]?.unit)||
           !consistent(r.currency,t.currency,r.fieldMeta?.[evidence.metric]?.currency,t.fieldMeta?.[candidate.evidence.metric]?.currency)||
           !consistent(r.fields.baseline,t.fields.baseline))return false;
        return r.period||t.period?r.period===t.period:
          (!t.follows||t.follows===name)&&r.primary&&r.decisive===evidence.metric&&
          r.fields.baseline===t.fields.baseline&&candidate.evidence.explicit;
      });
      if(matches.length===1)link(matches[0],z);
    }
    return result.filter(row=>!removed.has(row));
  }

  function evaluate(brief,regions){
    if(!object(brief)||!text(brief.goal))throw Error("请说明用户要完成的业务动作");
    const access=brief.access??"read";
    if(!["read","local","write"].includes(access))throw Error("access 使用 read、local 或 write");
    if(brief.scopes!==undefined&&!object(brief.scopes))throw Error("scopes 需要按业务范围命名");
    const profiles=new Map(library.profiles().filter(p=>p.auto).map(p=>[p.capability,p]));
    const result=[],scopes=Object.entries(brief.scopes||{});
    const {page:current,reuse,intent:modernIntent,studio,adaptive,foundation,coordinated,semantic}=route(brief);
    const seenKeys=new Set(),observations=new Map(),zones=new Map();
    if(reuse&&brief.observed!==undefined){
      if(!Array.isArray(brief.observed))throw Error("observed 应为区域能力数组");
      for(const input of brief.observed){
        const row=coordinated?{...input,capability:canonical(input?.capability)}:input;
        if(!text(row?.key)||!rediscoverable.has(row.capability)&&!(adaptive&&row.capability==="trace-records"))throw Error("只接受可回查的区域能力");
        if(!observations.has(row.key))observations.set(row.key,[]);
        observations.get(row.key).push(adaptive?row:row.capability);
      }
    }
    function region(r,scope){
      if(!object(r)||scope!==undefined&&(!text(scope)||!r.fields))throw Error("业务范围需要名称和 fields");
      const f=r.fields===undefined?{}:r.fields;
      if(!object(f)||!Object.entries(f).every(([k,v])=>text(k)&&text(v)))throw Error("fields 使用业务角色和真实字段名");
      if(r.needs!==undefined&&(!Array.isArray(r.needs)||!r.needs.every(text)))throw Error("needs 使用能力名数组");
      if(coordinated&&r.needs)r={...r,needs:[...new Set(r.needs.map(cap=>{
        const name=cap.replace(/[A-Z]/g,c=>"-"+c.toLowerCase());
        return canonical(profiles.has(name)?name:cap);
      }))]};
      if(r.task!==undefined&&!text(r.task)||r.relation!==undefined&&!text(r.relation)||
        r.primary!==undefined&&typeof r.primary!=="boolean")throw Error("task 和 relation 用文本，primary 用布尔值");
      const intent=adaptive?taskFor(brief,r):r.task||(scope&&scopes.length>1?"":brief.goal);
      const legacy=!current&&!r.task&&!r.relation&&(!route(brief).workspace||!brief.version)&&!negative.test(intent);
      const analysis=scope?regions?.get(scope):scopes.length?undefined:regions?.values().next().value;
      const evidence=studio?(analysis?.facts||scopeFacts(r,intent,undefined,undefined,brief)):undefined;
      const ask=evidence?.goal??positive(intent);
      const relation=r.relation||(analysis?.requested&&analysis.region.kind);
      const operation=analysis?.region.intent.operation||(evidence?.ops.process?"process":"inspect");
      const useDecision=relation&&!["compare","inspect"].includes(relation);
      const uses=requests(useDecision?{...r,relation}:r,ask,f,profiles,scope,legacy,evidence);
      const key=analysis?.region.key||r.id;
      if(key)seenKeys.add(key);
      const local=Object.keys(f).length&&(!scopes.length||scope)&&!uses.has("presentation");
      const resolve=(capability,via)=>{
        if(analysis)(analysis.region.resolved??=[]).push({capability,...via});
      };
      const incoming=observations.get(key)||[];
      if(coordinated&&scope&&local&&(!r.placement||r.placement==="same")&&!r.state)
        zones.set(scope,{r,evidence,key:key||scope,resolve,observed:incoming.length>0});
      const read=adaptive&&local?readFacts(brief,r,incoming):null;
      const observed=read?[...read.extra]:incoming;
      if(read){
        for(const cap of Object.keys(reads))uses.delete(cap);
        for(const cap of read.result.keys())uses.add(cap);
        if(read.period)uses.add("date-range");
      }
      const sources=reuse&&local?enrich(r,ask,f,relation,uses,observed,modernIntent,evidence):null;
      if(read){
        for(const cap of Object.keys(reads))if(!read.result.has(cap))uses.delete(cap);
        for(const [cap,source] of read.result)sources.set(cap,source);
        if(read.denied.has("trace-records"))for(const alias of ["trace","history-list"])uses.delete(alias);
        if(read.denied.has("filters"))uses.delete("filter");
        if(read.result.has("filters")&&!r.needs?.includes("segment")&&!/切换|switch/i.test(ask)&&!observed.includes("segment"))uses.delete("segment");
      }
      const permission=accessFor(brief,r)==="write"?"write":"read";
      const hints=Object.fromEntries(facts.filter(k=>Object.hasOwn(r,k)).map(k=>[k,r[k]]));
      if(current)for(const key of ["actions","rowActions"])if(Array.isArray(hints[key]))
        hints[key]=hints[key].filter(a=>a&&allowed(a)&&!a.disabled&&(a.readOnly===true||permission==="write"&&a.permission!=="read"&&a.access!=="read"));
      const context={permission,priority:r.primary?"primary":r.primary===false?"secondary":undefined};
      if(/流向|去向|flow/i.test(ask))context.preferredLayout="process";
      if(/路线|线路|双向|route/i.test(ask))context.preferredLayout="comparison";
      if(/首次加载|initial load/i.test(ask))hints.initial=true;
      if(/局部刷新|refresh/i.test(ask))hints.refresh=true;
      if(/长选项|动态选项|dynamic options/i.test(ask))hints.dynamic=true;
      const permitted=visible(brief)&&allowed(r);
      const charts=new Map();
      let rows,omitShare;
      if(semantic&&permitted&&local){
        const add=cap=>{if(!uses.has(cap)){uses.add(cap);sources.set(cap,"task")}};
        const patterns={ranking:/排名|排行|名次|\brank(?:ing)?\b/i,donut:/占比|构成|环图|\b(?:donut|breakdown)\b/i};
        const clauses=intent.split(/[，,。；;！!\n]|但是?|\bbut\b/i);
        const denied=c=>deniedRead.test(c)||/不展示|不看|不按|不排名|不排行/.test(c);
        const comparisonTask=clauses.filter(c=>!denied(c)).join(" ");
        for(const [cap,re] of Object.entries(patterns))
          if(!re.test(comparisonTask)&&clauses.some(c=>denied(c)&&re.test(c)))uses.delete(cap);
        omitShare=clauses.some(c=>denied(c)&&/占比|\bshare\b/i.test(c));
        if(!r.relation||r.relation==="group"){
          if(patterns.ranking.test(comparisonTask))add("ranking");
          else if(!uses.has("ranking")&&patterns.donut.test(comparisonTask))add("donut");
        }
        for(const cap of ["ranking","donut"])if(uses.has(cap)){
          charts.set(cap,comparison(r,comparisonTask,cap));
          if(!r.needs?.includes("grouped"))uses.delete("grouped");
        }
        rows=rowUse(brief,r,scope,ask,uses);
      }
      const fixed=[];
      const form=foundation&&local?formFields(brief,r,incoming,evidence?.ops,fixed):null;
      if(coordinated&&permitted&&local){
        if(fixed.length&&!form.has("select"))resolve("select",{fixed});
        if(read.covered)resolve("filters",{by:"date-range"});
        const target=destination(brief,r,ask);
        if(target&&uses.has("detail")&&!r.needs?.includes("detail")){
          uses.delete("detail");
          resolve("detail",{route:target});
        }
        if(uses.has("master-detail")&&!r.needs?.includes("master-detail")&&
           (target||(/(?:明细|详情)(?:清单|列表|表格)/.test(ask)&&
           (uses.has("table")||brief[Symbol.for("orbit.route")]?.parent&&r.placement==="same")&&
           !/联动|并排|选中|逐项|逐条|主从|master.?detail/i.test(ask)))){
          uses.delete("master-detail");
          if(!uses.has("table")){uses.add("table");sources.set("table","task")}
          resolve("master-detail",target?{route:target}:{by:"table"});
        }
      }
      if(form){
        // Preserve independent reads. A disabled editor or a rejected target
        // must not fall back to a selector matched against an unrelated key.
        for(const cap of ["field","select"]){
          if(form.has(cap)){
            const fields=form.get(cap);
            uses.add(cap);
            sources.set(cap,fields.find(d=>d.source==="facts")?.source||fields[0].source);
          }else if(cap==="select"||accessFor(brief,r)!=="write"||sources.get(cap)==="observed"||
            r.fieldMeta||r.disabled||r.editable===false||brief.disabled||brief.editable===false)uses.delete(cap);
        }
      }
      const counted=foundation&&local&&countedChoice(r,ask,read,form);
      if(counted){
        uses.add("segment");sources.set("segment","facts");
        if(!r.needs?.includes("filters"))uses.delete("filters");
      }
      function match(task){
        const request={...hints,goal:ask,task,bindings:f};
        if(charts.has(task)){
          const b=charts.get(task),empty={plans:[],candidates:[]};
          if(!b)return empty;
          let selected;
          for(const metric of b.metrics){
            if(b.activeMetric&&metric.field!==b.activeMetric)continue;
            const k=metric.field,raw=b.share?.field===k;
            const candidate=library.match({...request,bindings:{group:f[b.identity],metric:f[k]},
              fieldMeta:{group:hints.fieldMeta?.[b.identity],metric:hints.fieldMeta?.[k]},
              metricType:hints.fieldMeta?.[k]?.type??(b.activeMetric===k?hints.metricType:undefined),
              unit:metric.unit,currency:metric.currency,additive:metric.additive,...(raw?{shareSource:"raw"}:{})},context);
            if(!candidate.plans.some(p=>p.component===profiles.get(task).id))return empty;
            selected=candidate;
          }
          return selected;
        }
        // Adapt only the chart's axes. Keep all labels, metadata and access checks on their source roles.
        if(evidence?.trend&&["trend","time-series"].includes(task)){
          const {clock,metric}=evidence;
          const rename=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>
            [k===clock?"time":k===metric&&k!=="quantity"?"metric":k,v]));
          request.bindings=rename(f);
          if(hints.fieldMeta)request.fieldMeta=rename(hints.fieldMeta);
        }
        return library.match(request,context);
      }
      function blocked(cap){
        if(["trend","time-series","series","slots","comparison"].includes(cap))
          return evidence?!evidence.trend:instant(r,f);
        if(!evidence)return false;
        if(cap==="progress"&&f.completed&&f.total)return !evidence.progress;
        return ["capacity","scale","resources","progress"].includes(cap)&&!evidence.usage;
      }
      const display=permitted&&operation!=="process"&&Object.keys(f).length&&!/提交|写入|编辑|审批|变更|分配|submit|edit|save/i.test(ask)
        ?match("presentation").plans.filter(p=>p.portable&&!blocked(p.portable.kind)):[];
      // A portable display consumes the complete projection. It must not replace
      // an existing task, such as processing a queue or comparing two series.
      const view=display.find(p=>p.portable.kind===r.relation)||display.find(p=>p.fit==="full");
      const support=c=>["search","select","segment","filters","feedback","loading"].includes(c);
      // A complete, bound display carries identity and read-only events that
      // a primitive inferred from its numeric fields would otherwise discard.
      const weaker=c=>sources?.get(c)==="facts"&&["progress","trend","capacity"].includes(c)&&!observed.includes(c);
      if(view&&[...uses].every(c=>support(c)||weaker(c))){
        for(const c of uses)if(weaker(c))uses.delete(c);
        uses.add(view.portable.kind);
      }
      const seen=new Set(),children=new Set();
      function emit(capability,part,plan){
        if(adaptive&&part.id&&seen.has(part.id))return;
        if(part.id&&rows&&["table","work-queue","master-detail","detail"].includes(capability))Object.assign(part,rows);
        if(part.id&&charts.has(capability)){
          const binding=charts.get(capability);
          if(capability==="ranking"&&omitShare)part.props={showShare:false};
          Object.assign(part,{binding,requiredBehaviors:["stable-key","same-unit",...(capability==="ranking"?
            ["sort-by-metric",...(binding.metrics.length>1?["select-metric"]:[])]:["verify-total","hide-zero-share"])]});
          if(!binding.activeMetric)part.fit+="由宿主先指定当前指标，切换时同步排序、读数、单位和分母。";
        }
        if(reuse)part.source=sources?.get(capability)||(part.portable?"projection":uses.has(capability)?"task":"dependency");
        if((relation==="conflict"||/冲突|重叠|overlap/i.test(ask))&&
          (plan?.portable.kind==="intervals"||part.id&&capability==="gantt"))
          part.fit="局部复用。仅展示区间，宿主核对重叠范围。"+part.fit;
        result.push({part:{...(scope?{scope}:{}),capability,...part},plan});
        if(part.id)seen.add(part.id);
      }
      function portable(capability,plan){
        const q=plan.portable;
        emit(capability,{id:plan.component,portable:true,guide:"components/transfer185.md",
          fit:"ESM bindContent 只读。"+(plan.reason||q.kind)+(q.navigate?"，按稳定键提供 open":"")},plan);
      }
      for(const capability of uses){
        const explicit=r.needs?.includes(capability);
        const unavailable=()=>{if(explicit||sources?.get(capability)==="observed")emit(capability,{custom:true})};
        if(!permitted||blocked(capability)){unavailable();continue}
        if(form?.has(capability)){
          const {id}=profiles.get(capability),{guide}=library.inspect(id);
          const access=accessFor(brief,r);
          emit(capability,{id,guide,access,fields:form.get(capability),
            props:{placement:"inline",enhanced:true},
            fit:"使用 OrbitForm 或 embedBusiness 接入具名字段和原生校验。"+
              (access==="local"?"仅本地录入，不提交到服务端。":"提交由宿主复核权限。")});
          continue;
        }
        const projected=capability==="presentation"?view:display.find(p=>p.portable.kind===capability);
        if(projected){portable(capability,projected);continue}
        const {plans,candidates}=match(capability);
        const direct=profiles.get(capability);
        const valid=plans.filter(p=>{
          const c=candidates.find(c=>c.id===p.component);
          if(!c||permission==="read"&&c.contract.permission==="write")return false;
          if(!evidence&&["trend","time-series"].includes(capability)&&(!f.time||!f.metric&&!f.quantity))return false;
          if(["history-list","trace"].includes(capability)&&!(f.event&&f.time))return false;
          if(p.portable)return !direct&&p.fit==="full"&&display.some(d=>d.id===p.id);
          return !direct||direct.id===p.component||["select","segment"].includes(capability)&&["select","segment"].includes(c.capability);
        });
        const selected=valid.find(p=>p.fit==="full"&&(
          p.id.endsWith(":matrix")&&/规格|分项|维度/.test(ask)||
          p.id.endsWith(":grouped")&&/分组|逐组|组内/.test(ask)))||
          valid.find(p=>p.fit==="full")||valid.find(p=>p.fit==="partial");
        if(!selected){unavailable();continue}
        if(selected.portable){portable(capability,selected);continue}
        const {component:id,parts}=selected;
        const entry=library.inspect(id);
        const reason=selected.id===id&&selected.fit==="full"?profiles.get(entry.capability).limits:selected.reason;
        const flags=[selected.props.readOnly&&"readOnly:true",selected.props.authorized===false&&
          (current?"只读核对，省略 onSubmit":"authorized:false")].filter(Boolean);
        const fit=(selected.fit==="partial"?"局部复用。":"")+(parts.length?"组合 "+parts.join("、")+"。":"")+
          (flags.length?flags.join("、")+"。":"")+reason;
        emit(capability,{id,guide:entry.guide,fit,...(counted&&id==="ui-segment"?
          {props:{variant:"counts",placement:"inline",allowClear:true}}:{})});
        for(const child of parts)children.add(child);
      }
      for(const id of children)if(!seen.has(id)){
        const {capability,guide,adapt}=library.inspect(id);
        emit(capability,{id,guide,fit:adapt});
      }
    }
    region(brief);
    for(const [name,r] of scopes)region(r,name);
    if(regions)for(const key of observations.keys())if(!seenKeys.has(key))throw Error("无法回查未知区域 "+key);
    return coordinated?coordinate(result,zones):result;
  }
  const select=(brief,regions)=>evaluate(brief,regions).map(row=>row.part);
  // Re-check the current scope and permissions before handing a real plan to bindContent.
  function projection(brief,part){
    if(!part?.portable)return;
    if(brief.pages){
      const {pages,entry,vision,observed,...base}=brief;
      if(!route(brief).product||!Object.hasOwn(pages,part.route))return;
      const {goal,scopes,access=base.access??"read"}=pages[part.route];
      const levels=["read","local","write"];
      if(!object(scopes)||!levels.includes(access)||levels.indexOf(access)>levels.indexOf(base.access??"read")||
        !allowed(brief)||!Object.hasOwn(scopes,part.scope)||!allowed(scopes[part.scope]))return;
      brief={...base,[Symbol.for("orbit.pageGoal")]:goal||"",version:base.version===undefined?currentVersion:base.version,goal:goal?base.goal+"。"+goal:base.goal,scopes,access,
        ...(observed?{observed:observed.filter(o=>o.route===part.route)}:{})};
    }
    return evaluate(brief).find(({part:p})=>p.portable&&p.scope===part.scope&&p.id===part.id&&p.capability===part.capability)?.plan;
  }
  // One schema gate for scope matching, workspace, CLI, compose and offline use.
  const currentVersion="1.10.12";
  const [,latestMinor,latestPatch]=currentVersion.split(".").map(Number);
  function route(b,vision=b?.vision){
    const modern=b?.version===undefined&&b?.goal&&(b.pages||b.constraints||b.modules||b.navigation||b.observed||b.pageSize||
      ["layout","navigation","tone","density","spotlight","rows","why","sizing","answer","adapt","sync","surface"].some(k=>vision?.[k]!==undefined)||
      Object.values(b.scopes||{}).some(r=>r?.id!==undefined||r?.placement||r?.minItems!==undefined||r?.queue!==undefined||r?.minWidth!==undefined||r?.pageSize!==undefined||r?.firstScreen!==undefined||r?.essential!==undefined||r?.decisive!==undefined||r?.later!==undefined||r?.state!==undefined||r?.object||r?.period||r?.continuous||r?.revisit));
    const v=modern?currentVersion:b?.version,match=typeof v==="string"&&/^v?1\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(v);
    if(v!==undefined&&!match)throw Error("设计版本格式错误");
    const minor=match?Number(match[1]):-1,patch=match?Number(match[2]):-1;
    if(minor>latestMinor||minor===latestMinor&&patch>latestPatch||minor===9&&patch>9)throw Error("不支持此设计版本 "+v);
    const product=minor===10,n=product?10:minor===9?patch:-1;
    if(b?.pages!==undefined&&!product)throw Error("pages 需要 v1.10.0");
    return {design:n>=0,vision:n>=2,workspace:n>=4||(!v&&(b?.scopes!==undefined||b?.task!==undefined)),page:n>=5,decisions:n>=6,reuse:n>=7,intent:n>=8,craft:n>=9,...(product?{product:true,studio:patch>=1,...(patch>=2?{guided:true}:{}),...(patch>=3?{adaptive:true}:{}),...(patch>=4?{taskFirst:true}:{}),...(patch>=5?{crafted:true}:{}),...(patch>=6?{interactive:true}:{}),...(patch>=7?{foundation:true}:{}),...(patch>=8?{detailRoutes:true}:{}),...(patch>=9?{coordinated:true}:{}),...(patch>=10?{semantic:true}:{}),...(patch>=11?{authored:true}:{})}:{})};
  }
  const api={select,projection,instant,allowed,accessFor,actionsFor,operations,operationFacts,taskFor,scopeFacts,route,currentVersion};
  if(node)module.exports=api;
  else globalThis.OrbitRegional=api;
})();
