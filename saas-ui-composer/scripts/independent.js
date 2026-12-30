// Plan project-owned regions from authorized roles. Never include example values or handlers.
(function () {
  "use strict";
  const node=typeof module!=="undefined"&&module.exports;
  const relations=node?require("./business-relations.js"):globalThis.OrbitBusinessRelations;
  const planner=node?require("./composition-planner.js"):globalThis.OrbitCompositionPlanner;
  const usable = d => d && d.disabled!==true && d.visible!==false && d.authorized!==false &&
    d.readable!==false && d.permission!=="none" && d.access!=="none" && !d.hidden && !d.private && !d.masked && !d.sensitive;
  const valid = k => typeof k==="string" && /^[\p{L}\p{N}_][\p{L}\p{N}_.:-]*$/u.test(k) &&
    !k.split(/[.:]/).some(x=>["__proto__","prototype","constructor"].includes(x));
  const keys = xs => Array.isArray(xs) && xs.every(valid) && new Set(xs).size===xs.length;
  const words = d => typeof d==="string"?d.trim():"";
  const identity = ["record","event","order","resource","project","product","customer","candidate","account","station","run"];
  // A numeric representation does not make a key, timestamp or coordinate
  // into a comparable business quantity.
  const dimensions=new Set([...identity,"group","stage","state","status","title","name","subject","preview",
    "variant","owner","unit","currency","direction","category","step","sequence","related","dependency","target",
    "predecessor","parent","source","origin","destination","time","deadline","start","end","now","stageSince",
    "building","floor","site","zone","room","position","location","geo","track","frame","version","alert"]);
  // Support custom role names in a view only when discovery has vetted those columns.
  function gaps(facts,e={},permission){
    const out=[], found=new Set(facts.requests.map(r=>r.key));
    const allowed=Object.keys(facts.metadata);
    const rawActions=facts.requests.find(r=>r.capability==="actions")?.actions||[];
    const actions=Array.isArray(e.actions)?e.actions.filter(x=>x&&typeof x==="object"):Object.entries(e.actions||{}).map(([key,d])=>({...d,key}));
    function append(key,d,source){
      const slot=e.slots?.[key]||{};
      if(!usable(d)||!usable(slot)||found.has(key))return;
      const roles=d.roles||slot.roles||allowed;
      if(!keys(roles))throw Error(key+" 需要唯一的字段角色");
      const columns=source==="need"?{...facts.visibleColumns,...facts.metadata}:facts.metadata;
      const bindings=Object.fromEntries(roles.filter(k=>Object.hasOwn(columns,k)).map(k=>[k,columns[k].label]));
      const extra=Object.fromEntries(Object.keys(bindings).filter(k=>!Object.hasOwn(facts.metadata,k)).map(k=>[k,columns[k]]));
      const wanted=d.actions||slot.actions||actions.filter(x=>Array.isArray(x.slots)&&x.slots.includes(key)).map(x=>x.key);
      if(!keys(wanted))throw Error(key+" 需要唯一的动作键");
      const granted=rawActions.filter(a=>{
        const def=actions.find(x=>x.key===a.key);
        return wanted.includes(a.key)&&usable(def)&&["record","row"].includes(def.target)&&
          (def.slots==null||Array.isArray(def.slots)&&def.slots.includes(key))&&
          (slot.actions==null||Array.isArray(slot.actions)&&slot.actions.includes(a.key))&&
          (a.readOnly||(permission!=="read"&&def.authorized===true&&a.receipt));
      });
      const incomplete=Object.keys(bindings).length!==roles.length;
      const label=words(d.label)||words(slot.label)||"";
      out.push({key,capability:"unmapped",bindings,source,displayLabel:label,
        ...(Object.keys(extra).length?{extra}:{}),intentKey:d.key,reason:incomplete?"部分角色不可用，仅保留可见字段并核对缺口。":"当前任务没有完整的原件映射，按数据关系和操作单独设计。",
        incomplete,actionKeys:granted.map(a=>a.key),actions:granted,write:granted.some(a=>!a.readOnly)});
      found.add(key);
    }
    const custom=e.needs??[];
    if(!Array.isArray(custom)||!keys(custom.map(d=>d?.key)))throw Error("evidence.needs 需要唯一的任务键");
    const declared=new Set();
    for(const d of custom){
      declared.add(d.key);
      if(!usable(d))continue;
      if(!Array.isArray(d.roles)||!d.roles.length||!words(d.label))throw Error("定制任务需要名称和可见字段角色");
      append("need-"+d.key,d,"need");
    }
    for(const {kind,key} of facts.unhandled||[]){
      if(declared.has(key)||out.some(x=>x.intentKey===key))continue;
      const item=kind==="view"&&e.views?.find(v=>v?.key===key);
      append(kind+"-"+key,item||{key},kind);
    }
    // Missing or forbidden columns in an explicit projection are a denial.
    // Do not reinterpret a rejected projection as another, less restricted task.
    return out;
  }
  const layouts={
    ledger:["共用列轴","先对齐可比较的字段和单位，按对象逐行核对。","保留主对象，同行对齐短读数，长文本单占一行。"],
    calendar:["日期分栏","按完整业务日对齐周一到周日，同日多项逐一列出。","按日分组，同日多项不截断，保留日期上下文。"],
    agenda:["分组日程","沿日期或时间分组，同一时间保留每个独立对象。","时间放在组首，优先显示对象和状态。"],
    timeline:["事件追溯","时间与对象一一对应，事件沿同一纵轴衔接。","时间贴近记录，长描述自然换行。"],
    exceptions:["异常处置","先标出偏差和对象，再并列位置、时限和处理入口。","异常与对象同组，详情和入口跟随本条记录。"],
    directory:["对象索引","用对象名称组织关联属性，已有图像才展示。","单列保留对象识别信息与下一个动作。"],
    detail:["属性分区","按对象组织属性，长内容通栏，保留来源入口。","主值在前，关联属性按阅读顺序换行。"]
  };
  // Decisions describe the user's judgement, not a template name. Headings and
  // arbitrary slot IDs are deliberately absent from this inference path.
  const tasks={
    compare:"在同一视线内核对同口径字段，突出本次要比较的依据。",
    triage:"先找最急的对象，再核对原因和时限。处置入口紧邻依据。",
    schedule:"先按时段辨认并行对象，再看资源和状态。",
    distribution:"先看日期分布和同日多项，再定位单条。",
    trace:"按发生次序追溯一个对象，区分事件与原记录。",
    identify:"先按识别信息找到目标，再核实编号。",
    inspect:"聚合一个对象的属性和证据，避免首屏堆叠次要字段。",
    occupancy:"沿同一日历或时标核对资源占用，按业务定义区分空闲与未知。",
    conflict:"按发生冲突的对象而非显示分组判重，沿同一时间轴核对重叠区间。",
    dependency:"从来源沿关系定位受影响对象，保留方向和返回路径。",
    spatial:"按位置还原相邻关系，保留可检索的对象索引。"
  };
  const bespoke={
    occupancy:["资源区间矩阵","按资源对齐起止区间，核对结束端点、停用范围和连续空档。","按资源查看有界区间，标明范围与端点。"],
    conflict:["跨组区间核对","执行组沿共用时间刻度排布，按冲突对象关联所有受影响区间。","按冲突对象分组展开起止时间和来源。"],
    dependency:["关联路径","沿业务方向排列节点，选中后突出相邻边。","按关联层次查看前后对象和原始证据。"],
    spatial:["位置索引","使用有依据的区域和位置坐标，未知位置单列。","按区域逐层定位，保留对象和返回路径。"]
  };
  const unique=xs=>[...new Set(xs)];
  const integer=n=>Number.isSafeInteger(n)&&n>=0;
  const object=x=>x&&typeof x==="object"&&!Array.isArray(x);
  function profileOf(profile,rows,metadata,roles,time){
    // Only summarize the authorized projection. Sample shape is a design hint,
    // never a total, an occupancy assertion or authority to show source data.
    if(!roles.length)return {};
    const visible=Array.isArray(rows)?rows.filter(usable):[],measured={};
    const long=new Set(roles.filter(k=>metadata[k]?.longLabels));
    if(visible.length){
      measured.count=visible.length;
      const freq=new Map();
      let first=Infinity,last=-Infinity;
      for(const key of roles){
        const field=metadata[key]?.key;
        if(!field)continue;
        for(const row of visible){
          if(!Object.hasOwn(row,field))continue;
          const v=row[field];
          if(typeof v==="string"&&v.length>24)long.add(key);
          if(key!==time||!(words(v)||Number.isFinite(v)))continue;
          freq.set(v,(freq.get(v)||0)+1);
          if(typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)){
            const stamp=Date.parse(v);
            if(Number.isFinite(stamp)&&new Date(stamp).toISOString().slice(0,10)===v){
              first=Math.min(first,stamp);last=Math.max(last,stamp);
            }
          }
        }
      }
      if(freq.size){
        measured.groups=freq.size;
        let peak=0;for(const n of freq.values())peak=Math.max(peak,n);
        measured.maxGroup=peak;
        if(Number.isFinite(last))measured.spanDays=(last-first)/86400000+1;
      }
    }
    const out={};
    for(const k of ["count","groups","maxGroup","spanDays"]){
      if(profile?.[k]!=null&&!integer(profile[k]))throw Error("试排统计必须为非负整数 "+k);
      if(integer(profile?.[k]))out[k]=profile[k];
      else if(measured[k]!=null)out[k]=measured[k];
    }
    if(out.groups>out.count||out.maxGroup>out.count||
      out.groups>0&&out.maxGroup>0&&out.groups+out.maxGroup-1>out.count)
      throw Error("分组数量与试排总量不一致");
    if(keys(profile?.long))for(const k of profile.long)if(roles.includes(k))long.add(k);
    if(long.size)out.long=[...long];
    return out;
  }
  function decide({slot,r,goal,fields,time,rowRole,metadata,context,decision:d,rows,concerns,actions,permission,fixed,single,study:planStudy}){
    if(planStudy&&relations)goal=relations.positive(goal);
    const roles=fields.map(f=>f.key);
    const filter=xs=>unique(xs.filter(k=>roles.includes(k)));
    const has=(...xs)=>xs.some(k=>roles.includes(k));
    const first=(...xs)=>filter(xs)[0];
    const meta=r.fieldMeta?.[time]||r.extra?.[time]||metadata[time]||{};
    const day=time&&(meta.grain==="day"||meta.type==="date"&&!meta.grain);
    const profile=profileOf(d.profile,rows,metadata,roles,time);
    const width=[r.width,d.constraints?.width].filter(n=>Number.isFinite(n)&&n>0).sort((a,b)=>a-b)[0];
    const tight=context.device==="mobile"||width<651;
    const density=d.constraints?.density??context.density;
    const constraints={...(width?{width}:{}),density:density==="compact"?"compact":"normal",narrow:tight};
    const main=first("title","name","product","customer","subject","resource","order","project","group","station");
    const measure=fields.filter(f=>f.numeric).map(f=>f.key);
    const state=first("alert","issue","stage","status","state","description");
    const byName=fields.filter(f=>words(f.label).length>=2&&goal.includes(f.label))
      .sort((a,b)=>goal.indexOf(a.label)-goal.indexOf(b.label)).map(f=>f.key);
    const x=roles.find(k=>/^(?:(?:offset|pos|coord|origin|center|anchor)?[_-]?x|left|col(?:umn)?)$/i.test(k));
    const y=roles.find(k=>/^(?:(?:offset|pos|coord|origin|center|anchor)?[_-]?y|top|row)$/i.test(k));
    const points=first("position","room","geo","location",x,"aisle","zone","floor","site");
    const geometry=roles.filter(k=>/(width|height|inset|angle|rotation|turndeg|margin)$/i.test(k));
    const coords=filter(["building","floor","zone","aisle","position","room","geo","location",x,y]);
    const span=first("end","duration","deadline");
    const axisTime=first("start","time");
    const link=first("dependency","related","parent","source","predecessor","origin");
    // A predecessor key links records. Origin/destination label the route,
    // not the endpoints of a predecessor edge.
    const predecessor=["dependency","parent","predecessor"].includes(link);
    const to=predecessor?rowRole:first("target","destination",rowRole);
    const assets=filter(["resource","station","room","owner","track","site","unit"]);
    const asset=byName.find(k=>assets.includes(k))||assets[0];
    const interval=asset&&axisTime&&span&&axisTime!==span;
    // Explicit view contracts have priority over page-wide goals. Free-form
    // headings may change without changing the required business operation.
    const view=(r.source==="view"||r.source==="task")&&r.intentKey;
    const intent=words(d.task);
    if(intent&&!Object.hasOwn(tasks,intent))throw Error("未知设计任务 "+intent);
    function infer(){
      if(intent)return intent;
      if(r.specialTask&&Object.hasOwn(bespoke,r.specialTask))return r.specialTask;
      if(view==="calendar")return "distribution";
      if(view==="agenda")return "schedule";
      if(view==="timeline")return "trace";
      if((x&&y||has("width","height"))&&/边界|位置|重叠|越界|坐标|overlap|boundar/i.test(goal))return "spatial";
      if(/冲突|重叠|冲撞|overlap|conflict/i.test(goal)||
         interval&&/重[复叠]|同时.{0,12}(安排|执行|分配)|double.book/i.test(goal))return "conflict";
      if(interval&&/占用|空闲|连续空|空档|可用时|空置|闲置|availability|vacan|occupan/i.test(goal))return "occupancy";
      const ask=goal.split(/[。；，、,;]/).filter(v=>!/禁止|不要|不需|无需|不用|不做/.test(v)).join("，");
      if(/影响链|依赖|上下游|传播路径|连锁影响|依存|dependency|downstream/i.test(ask)||
        predecessor&&/前序|后续|受影响|联动|传播|追溯|successor|impact/i.test(ask))return "dependency";
      if(/相邻|空间分布|平面分布|库位图|货位分布|按位置|坐标|spatial|adjacen/i.test(goal)||
         coords.length>1&&/行列|排.{0,4}列|距离|就近|位置|方位|distance|nearest/i.test(goal))return "spatial";
      if(/追溯|日志|发生顺序|变更历史|事件顺序|trace|chronolog/i.test(goal))return "trace";
      if(time&&/跨周|按周|周内|周历|哪几天|按天分布|月历|日期分布|calendar|weekly/i.test(goal))return "distribution";
      if(time&&/时段|同刻|排班|预约|排期|日程|同一时间|schedule|time slot/i.test(goal))return "schedule";
      if(state&&/异常|故障|优先处理|风险|预警|处置|紧急|triage|exception/i.test(goal))return "triage";
      if(/查找|检索|辨认|识别|搜寻|按.{1,8}定位|identify|find by/i.test(goal))return "identify";
      if(/比较|对照|矩阵|对齐|逐单|核对|对账|对比|compare|reconcile/i.test(goal))return "compare";
      if(r.task&&Object.hasOwn(tasks,r.task))return r.task;
      if(has("alert"))return "triage";
      if(measure.length||has("variant"))return "compare";
      if(time&&profile.maxGroup>1)return "schedule";
      if(main&&rowRole&&profile.count!==1)return "identify";
      return "inspect";
    }
    const task=infer(),needsBespoke=Object.hasOwn(bespoke,task);
    const outstanding=has("balance")&&/余额|未收|逾期|欠款|应收|差额|到期|剩余|outstanding|balance|overdue/i.test(goal);
    const namedMeasures=byName.filter(k=>measure.includes(k));
    const signals={
      triage:[state,time,"next",rowRole],
      compare:[...(outstanding?["balance",time]:[]),...namedMeasures,
        ...byName.filter(k=>k!==rowRole),...measure,"variant",main],
      distribution:[time,"quantity",state,main],
      schedule:[time,rowRole,asset,state],
      trace:[time,"event","step",rowRole],
      identify:[main,rowRole,"preview"],
      inspect:[main,rowRole,state],
      occupancy:[asset,axisTime,span],
      conflict:[asset,state,axisTime,span],
      dependency:[link,to],
      spatial:["available","capacity",x,y,points,rowRole]
    };
    const priority=["primary","secondary","defer"];
    for(const k of priority)if(d[k]!=null&&!keys(d[k]))throw Error("优先级需要唯一的字段角色 "+k);
    const assigned=priority.flatMap(k=>d[k]||[]);
    if(unique(assigned).length!==assigned.length)throw Error("同一字段不能同时属于多个优先级");
    if(assigned.some(k=>!roles.includes(k)))concerns.push("部分指定优先字段不可见，已移除，请核对任务能否完成。");
    // A stable record key must remain available. Deferral changes visual
    // hierarchy only, and cannot remove a field from the delivery contract.
    const defer=filter(d.defer||[]).filter(k=>k!==rowRole);
    const preferred=filter(d.primary||[]);
    const candidates=filter([...signals[task],...byName,main,rowRole,...roles]);
    const primary=preferred.length?preferred:candidates.filter(k=>!defer.includes(k)&&!d.secondary?.includes(k)).slice(0,2);
    const secondary=filter([...(d.secondary||[]),...candidates]).filter(k=>!primary.includes(k)&&!defer.includes(k));
    if(roles.length&&!primary.length)throw Error("至少保留一个可见主字段");
    const parts=roles.length?(slot.candidates||[]).filter(c=>c.partial&&valid(c.id)).map(c=>c.id):[];
    const reasons=[tasks[task]];
    if(day&&task==="distribution"&&profile.maxGroup>3)reasons.push("同日对象多，按日纵向分组与分栏对照。");
    if(tight)reasons.push("先在实际窄栏检查对象、主读数和操作能否同时读完。");
    if(profile.long?.length)reasons.push("长值保留自然换行，试排单独说明区，检查详情能否回到本条。");
    if(parts.length)reasons.push("只试接已支持的子任务，整体另行验收。");
    if(task==="spatial"&&geometry.length)reasons.push("按坐标和实际范围绘制对象。复核原点、单位、旋转中心与边界容差，分别标记相交和越界。");
    if(task==="dependency"&&predecessor)reasons.push("按前序键连接原始记录，区分直接与间接影响，检查缺失、重复和环路。不能按相同地点推断传递。");
    if(task==="distribution"&&!day)concerns.push("缺业务日粒度，禁止推算日期或补零。");
    if(["trace","schedule"].includes(task)&&!time)concerns.push("缺少时间角色，先核实分组或事件次序。");
    if(task==="triage"&&!state)concerns.push("没有可见的状态或偏差依据，不可推断异常。");
    // References explain what to inspect. These never authorize an action or count as component adoption.
    const [examples,study,avoid]={
      compare:[["ui-table",outstanding?"dc-money":"ui-matrix"],"同口径数据共享列轴。主读数、单位和零值同屏比较。","不要按数值位数移动同行进度条。"],
      triage:[["ops-exceptions","ops-deadlines"],"把异常原因、对象、时限与后续动作并置。","避免每行重复所有字段名或把普通时间标为成功。"],
      schedule:[["dc-wait","ui-work-queue"],"同刻对象共用组头，状态与当前对象相互定位。","总登记数和待处理数分开标注，组内不重复时间。"],
      distribution:[["live-calendar","weft-gantt"],"保持完整日序与分组轴，突出活动密度和当前状态。","不要在每个格子重复主按钮。区分范围外和有效空档。"],
      occupancy:[["res-timeline","weft-gantt"],"核对起止边界，保留同一资源的连续空档和交接。","不得把离开日误画成完整占用。"],
      conflict:[["weft-gantt","weft-impact"],"区分重叠片段、关联对象和完整持续时间。","冲突纹理不得遮住文字或暗示整段重合。"],
      spatial:[["res-map","res-location"],"保持相对坐标与边界，标记可选与禁用对象，提供等价清单。","避免用颜色单独编码可用性和遮挡。"],
      dependency:[["weft-deps","weft-impact"],"明确起点与影响方向，保留可追查的中间对象。","无依据不推断连接或因果关系。"],
      trace:[["live-timeline","ui-trace"],"时间与事件相邻，保留回到来源的上下文。","区分发生、登记和截止时间。"],
      identify:[["res-cards","ui-master-detail"],"保留对象名称、稳定键和当前选择。","相似名称不能合并，缺少图像不造占位素材。"],
      inspect:[["ui-detail","ui-master-detail"],"按对象关系分区，主要证据优先，保留返回位置。","不要给每个字段增加一层容器。"]
    }[task];
    const reference={examples,study,avoid,guide:"references/independent.md"};
    const decision={task,primary,secondary,defer,reference,subject:main??rowRole??null,
      profile,constraints,reasons,parts,needsBespoke,stage:"trial"};
    const concepts=[];
    if(needsBespoke){
      const [label,desktop,mobile]=bespoke[task];
      const axes=task==="spatial"?filter([...coords,...geometry,"direction","available","capacity","distance",rowRole]):
        task==="dependency"?filter([link,to,"origin","destination"]):filter([asset,axisTime,span,...assets]);
      const complete=task==="conflict"||task==="occupancy"?interval:
        task==="dependency"?link&&link!=="origin"&&to&&link!==to:points&&rowRole&&points!==rowRole&&
          (!(x||y)||x&&y)&&(!geometry.length||x&&y&&has("width")&&has("height"));
      if(complete)concepts.push({key:"project-"+task,label,why:tasks[task],desktop,mobile,axes});
      else concerns.push("缺少专用关系的必要字段，基础试排不能证明任务已覆盖。请核实关联轴。");
    }
    // Freeze the judgment and its minimum simultaneous evidence before any
    // starter is offered. A starter cannot make a missing relationship valid.
    const model=planStudy&&relations?.extract({...decision,fields,rowRole,time,goal,day,actions,permission,
      axes:needsBespoke?concepts[0]?.axes||[]:undefined,context,scope:r.scope,source:r.source});
    const layoutStudy=model&&planner?.study(model,{fixed,single});
    const options=[];
    function offer(key,axes,why){
      const [label,desktop,mobile]=layouts[key];
      options.push({key,label,why,desktop,mobile,axes:filter(axes)});
    }
    const columns=roles.length>1||measure.length;
    if(columns)offer("ledger",[rowRole,...primary],"按稳定对象键对齐各列，比较同口径读数。");
    if(day&&["distribution","schedule"].includes(task))offer("calendar",[time,rowRole],"核对有记录的日期与星期，保留同日多项。");
    if(time&&["distribution","schedule","conflict"].includes(task))offer("agenda",[time,asset,rowRole],"分组后逐条保留同一时段的对象。");
    if(time)offer("timeline",[time,"event",rowRole],"按业务时间定位事件，检查次序是否有依据。");
    if(state&&task==="triage")offer("exceptions",[state,time,rowRole],"先看偏差，再核实对象和时限。");
    if(main&&rowRole&&main!==rowRole)offer("directory",[main,rowRole],"先辨认对象，再查看其属性。");
    offer("detail",[rowRole,...primary],"在一个对象内分层展示相关属性。");
    const agendaFirst=tight||profile.maxGroup>3||profile.spanDays>42;
    const order={
      compare:["ledger","directory"],triage:["exceptions","ledger"],trace:["timeline","ledger"],
      identify:["directory","ledger"],inspect:["detail","directory"],
      schedule:["agenda","calendar"],distribution:agendaFirst?["agenda","calendar"]:["calendar","agenda"],
      occupancy:["ledger","timeline"],conflict:["agenda","ledger"],dependency:["ledger","detail"],spatial:["ledger","directory"]
    }[task];
    const rank=k=>order.includes(k)?order.indexOf(k):order.length;
    options.sort((a,b)=>rank(a.key)-rank(b.key));
    if(d.concepts!=null&&!Array.isArray(d.concepts))throw Error("专用方案需要数组");
    for(const draft of d.concepts||[]){
      if(!valid(draft?.key)||Object.hasOwn(layouts,draft.key)||concepts.some(c=>c.key===draft.key)||
         !keys(draft.axes)||!draft.axes.length||!["label","why","desktop","mobile"].every(k=>words(draft[k])))
        throw Error("专用方案需要唯一键、标题、结构理由、宽窄屏组织和可见业务轴");
      if(draft.axes.some(k=>!roles.includes(k))){
        concerns.push("已移除依赖不可见字段的专用方案。");continue;
      }
      const {key,label,why,desktop,mobile,axes}=draft;
      concepts.push({key,label,why,desktop,mobile,axes:axes.slice()});
    }
    return {decision,...(layoutStudy?{layoutStudy}:{}),alternatives:options,focus:primary[0]??null,structure:options[0].key,
      drafts:[...concepts.map(s=>({...s,kind:"project"})),...options.map(s=>({...s,kind:"starter"}))]};
  }

  function plan(slot,{goal,metadata={},system={},permission="read",reason,decision={},rows,fixed=false,single=false,study=true}={}){
    if(!object(decision))throw Error("decision 需要业务决策对象");
    const r=slot.request||slot;
    const protectedData=!usable(r)||r.requiresMask;
    const b=protectedData?{}:slot.bindings||{},roles=Object.keys(b);
    if(protectedData)decision={};
    goal=words(decision.goal)||words(goal);
    const time=["time","deadline","start"].find(k=>roles.includes(k));
    const rowRole=identity.find(k=>roles.includes(k));
    const fields=roles.map(key=>{
      const meta=r.fieldMeta?.[key]||r.extra?.[key]||metadata[key]||{};
      const numeric=["metric","quantity","amount","balance","count","used","capacity","price","available","total","completed","load"].includes(key)||
        !dimensions.has(key)&&!/(?:Id|Key|Code|[_-](?:id|key|code))$/.test(key)&&
        !/^(?:offset|pos|coord|origin|center|anchor)?[_-]?[xy]$/i.test(key)&&
        ["integer","quantity","number","money","amount","count"].includes(meta.type);
      return {key,label:b[key],numeric,...(meta.unit?{unit:meta.unit}:{}),...(meta.currency?{currency:meta.currency}:{})};
    });
    const evidenceActions=protectedData?[]:r.actions||r.rowActions||[];
    const actions=evidenceActions.filter(a=>a&&valid(a.key)&&(a.readOnly===true||
      (permission!=="read"&&r.write===true&&a.receipt===true))).map(a=>({key:a.key,readOnly:a.readOnly===true}));
    if(!protectedData&&r.capability==="presentation"&&r.readOnly===true&&!r.write&&r.events?.includes("onOpen")&&
      !actions.some(a=>a.key==="open"))actions.push({key:"open",readOnly:true});
    const tokens=Object.fromEntries(["canvas","surface","ink","muted","line","accent","tint","warning","success","panelRadius","controlRadius","controlHeight","space"]
      .filter(k=>system[k]!=null).map(k=>[k,system[k]]));
    const concerns=[];
    if(!roles.length||r.incomplete)concerns.push("字段证据不全，先补齐可见字段并确认口径。");
    if(!rowRole)concerns.push("逐条展示前需由宿主绑定稳定键。");
    const choice=decide({slot,r,goal,fields,time,rowRole,metadata,context:slot.context||{},decision,rows,concerns,
      actions,permission,fixed:fixed||!!system.designLock,single,study});
    if(r.write||r.editable)concerns.push("写入需另接宿主表单、逐行授权、版本校验与真实回执。");
    return {key:slot.key,goal:words(goal),label:words(r.displayLabel)||words(goal)||slot.key,
      reason:reason||slot.reason||"按实际需求定制",roles,fields,rowRole:rowRole??null,time:time??null,actions,...choice,concerns,tokens,starter:"components/independent.mjs",
      review:{fields:roles,actions:actions.map(a=>a.key),states:["ready","empty","error","loading"],
        compare:["对象与数值","首屏完整记录","同列对齐","操作与返回","主题一致性","窄屏重排"]}};
  }
  const api={gaps,plan};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else globalThis.OrbitIndependent=api;
})();
