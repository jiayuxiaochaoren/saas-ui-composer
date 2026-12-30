// One business interpretation per scope. A graphic never supplies authority.
(function(){
  "use strict";
  const node=typeof module!=="undefined"&&module.exports;
  const use=(name,key)=>node?require("./"+name):globalThis["Orbit"+key];
  const scenes=use("scenes","Scenes"),relations=use("business-relations","BusinessRelations");
  const planner=use("composition-planner","CompositionPlanner"),modes=use("design-modes","DesignModes");
  const language=use("visual-direction","VisualDirection"),graphic=use("brand-graphics","BrandGraphic");
  const library=use("library","Library"),matcher=use("regional-match","Regional");
  const roles="metric quantity amount balance load used total completed capacity before after forecast baseline value".split(" ");
  const own=(o,k)=>Object.hasOwn(o,k);
  const entity="record resource order project station product account customer candidate run".split(" ");
  const hints={
    occupancy:["interval","同一对象的时间区间","flight"],conflict:["interval","重叠与空档","robot"],
    schedule:["calendar","预约与资源","logistics"],distribution:["calendar","同日分布","hiring"],
    trend:["trend","时间序列与基准","stats"],trace:["network","来源与事件","paper"],
    dependency:["network","依赖方向","teal"],spatial:["spatial","位置与范围","fleet"],
    triage:["triage","异常与处理依据","amber"],change:["change","变动对读","ink"],
    group:["list","组内对象与状态","hiring"],compare:["list","同口径对读","blue"],
    inspect:["object","对象与依据","ink"],identify:["media","辨认与选择","paper"],
    capacity:["capacity","已用和上限","violet"],dimension:["matrix","规格与数量","robot"],
    transition:["process","阶段与记录","teal"],
    sequence:["sequence","顺序与步骤","production"],reading:["reading","正文与注释","paper"],
    ledger:["ledger","金额与余额","ink"],signal:["signal","采样与幅度","commerce"],input:["input","录入与校正","blue"]
  };
  // Constraints, actions and lookup evidence have different jobs. Match by
  // those jobs before considering presentation hints such as grouping.
  function decision(s,ok,matches,{entry,process,history,pending,conflict}){
    const has=k=>matches.some(([name])=>name===k);
    const relation=s.relation||(conflict?"conflict":
      entry&&ok.input?"input":
      history&&!process&&ok.trace?"trace":
      (process||pending)&&ok.triage?"triage":
      (s.needs?.includes("trend")||has("trend"))&&ok.trend?"trend":
      has("triage")&&!history?"triage":undefined);
    return {relation,process};
  }
  function analyze(name,s,index,b){
    const f=s?.fields,keys=Object.keys(f||{}).sort();
    if(!name.trim()||!f||typeof f!=="object"||Array.isArray(f)||keys.some(k=>!k.trim()||typeof f[k]!=="string"||!f[k].trim())
      ||s.needs!==undefined&&!Array.isArray(s.needs)||s.task!==undefined&&typeof s.task!=="string"||
      s.primary!==undefined&&typeof s.primary!=="boolean")throw Error("核对业务范围的名称、任务、字段和操作");
    const {page:current,studio,adaptive}=matcher.route(b);
    const raw=adaptive?matcher.taskFor(b,s):s.task||(Object.keys(b.scopes||{}).length>1?(current?"":name):b.goal);
    const goal=relations.positive(current?raw.replace(/(?:不能|不得|不可|禁止|不允许)(?:与[^，。；,;]{0,18})?(冲突|重叠)/g,"检查$1")
      .replace(/(?:不能|不允许|不得|不可(?!用))[^，。；,;]*/g,""):raw);
    const actions=matcher.actionsFor(s,current);
    const ops=current&&matcher.operations(goal,actions,matcher.route(b).crafted?s:null);
    const facts=studio&&matcher.scopeFacts(s,raw,goal,ops,b);
    const pick=list=>list.find(k=>own(f,k)), object=pick(entity),metric=facts?.trend?facts.metric:pick(roles);
    const clock=facts?facts.clock:pick(["time","date","day"]),state=pick(["alert","issue","stage","status","state"]);
    const group=pick(["group","zone","site","category","owner","stage","floor","room"]);
    const order=s.needs||[], have=(...ks)=>ks.every(k=>k&&own(f,k))&&new Set(ks.map(k=>f[k])).size===ks.length;
    const amount=facts?facts.amount:have("used","capacity")?["used","capacity"]:have("load","capacity")?["load","capacity"]:have("completed","total")?["completed","total"]:[];
    const resource=current&&f.resource?"resource":object;
    // Evidence is local. An event time, a category name and an object key cannot create a series.
    const axes={
      trend:[clock,metric,pick(["forecast","baseline"])],change:["before","after"],
      spatial:have("x","y")?["x","y"]:have("lat","lng")?["lat","lng"]:[pick(["geo","geometry","position"])],
      conflict:[resource,"start","end"],occupancy:[resource,"start","end"],capacity:amount,
      dependency:have("source","target")?["source","target"]:[object,"dependency"],
      trace:[clock,"event",object],
      triage:[state,object,clock],schedule:[clock||pick(["start","deadline"]),object],distribution:[clock],
      dimension:have("row","column")?["row","column"]:["variant",metric],transition:[object,"stage"],group:[group,object||metric,state],
      sequence:[pick(["sequence","orderIndex","step"])],reading:[pick(["text","paragraph","document"])],
      signal:have("time","amplitude")?["time","amplitude"]:have("samples","sampleRate")?["samples","sampleRate"]:["wave"],
      ledger:have("currency","value")?["currency","value"]:[pick(["amount","balance"])],input:[pick(["value","field","input"])],
      identify:[pick(["image","preview","artwork","video"])],compare:[object,metric,...keys.slice(0,3)],inspect:[object,...keys.slice(0,3)]
    };
    if(current){
      if(f.resource&&f.zone)axes.group=[group,"resource",state];
      if(have(object,"related")&&!f.event)axes.trace=[object,"related",clock];
      axes.input=[pick(["value","field","input","detail","owner","quantity","amount"]),object,"owner","related"];
      axes.triage.push("event","deadline","start","end","owner");
    }
    const ok=Object.fromEntries(Object.entries(axes).map(([k,v])=>[k,v.length>0&&have(...v.slice(0,({trend:2,triage:2,group:2,schedule:1,trace:2,input:1})[k]||v.length))]));
    if(facts){
      ok.trend=facts.trend;
      ok.change=facts.change;
    }else{
      if(matcher.instant(s,f)||s.sameUnit===false)ok.trend=false;
      if(s.sameUnit===false||s.sameDimension===false)ok.change=ok.capacity=false;
    }
    const rules=[
      ["conflict",/冲突|重叠|相交|overlap/i],["occupancy",/时段|期间|排期|占用|起止|interval/i],
      ["spatial",/定位|位置|范围|坐标|分布|spatial/i],["change",/前后|变更|差异|before/i],
      ["trend",/走势|趋势|逐时|逐日|过去|预测|波动|随时间|trend|series/i],
      ["dependency",/依赖|上下游|传递|dependency/i],["trace",/追溯|回查|记录|历史|事件|trace/i],
      ["triage",/待办|处理|异常|复核|处置|审核|triage/i],["transition",/阶段|推进|流转|stage/i],
      ["schedule",/排班|排程|时刻|日程|预约|安排|schedule/i],
      ["capacity",/容量|用量|进度|上限|余量|capacity/i],["dimension",/规格|维度|分配/],
      ["group",/分组|分区|各组|按组|group/i],["identify",/识别|辨认|照片|预览|图片|image/i],
      ["signal",/采样|波形|幅度|waveform/i],["ledger",/余额|金额|逐笔|对账|ledger/i],
      ["reading",/阅读|批注|原文|文档|document/i],["sequence",/步骤|执行顺序|次序|steps/i],
      ["distribution",/日历|逐天分布|calendar/i],["input",/录入|填写|input/i]
    ];
    if(s.relation!==undefined&&(!own(hints,s.relation)||typeof s.relation!=="string"))throw Error("未知业务关系");
    const matched=rules.filter(([k,re])=>ok[k]&&(facts&&k==="trend"||re.test(goal)));
    if(!current)matched.sort((a,b)=>goal.search(a[1])-goal.search(b[1]));
    const intent=current&&decision(s,ok,matched,ops);
    const legacyScene=current?null:scenes.decide({intent:"lookup",fields:f,goal});
    const suggested=(order.includes("trend")&&ok.trend?"trend":matched[0]?.[0])||
      (ok.capacity?"capacity":ok.occupancy?"occupancy":ok.group&&f.zone?"group":ok.triage&&f.alert?"triage":ok.trace?"trace":facts?.change?"change":
       ["identify","signal","reading","ledger","sequence","dimension"].find(k=>ok[k])||(legacyScene?.action==="inspect"?"inspect":"compare"));
    const wanted=s.relation||intent?.relation||suggested;
    const kind=ok[wanted]||["inspect","compare"].includes(wanted)?wanted:"inspect";
    const primary=[...new Set(axes[kind].filter(k=>k&&own(f,k)))];
    const target=current&&kind==="group"&&f.zone&&f.resource?"resource":object;
    const access=matcher.accessFor(b,s);
    const scene=current?scenes.decide({fields:f,goal:"",scene:{action:({
      triage:"inspect",trend:"analyze",transition:"advance",ledger:"reconcile",group:"group",trace:"trace",identify:"identify"
    })[kind]||"compare"}}):legacyScene;
    const task=({signal:"compare",sequence:"inspect",reading:"inspect",ledger:"compare",input:"inspect"})[kind]||kind;
    const model=relations.extract({task,goal,fields:keys.map(key=>({key,label:f[key],numeric:roles.includes(key)})),
      axes:primary,rowRole:target,subject:target,time:clock,primary,secondary:keys.filter(k=>!primary.includes(k)),defer:[],
      day:kind==="distribution",profile:{long:keys.filter(k=>["text","description","detail"].includes(k))},
      constraints:{narrow:(s.device||b.device)==="mobile"},actions,permission:access==="write"?"write":"read",context:{frequency:b.frequency}});
    if(current){
      if(kind==="group")model.groups=[group];
      if(kind==="conflict")model.relation.check="按「"+f[resource]+"」对齐「"+f.start+"」和「"+f.end+"」，筛选只缩小候选范围，核对完整区间后再选定。";
      if(kind==="trace"&&!f.event&&f.related){
        model.relation.complete=true;
        model.relation.check="按原对象键回查关联记录，保留来源，未提供事件时不推断先后。";
      }
    }
    const [plan]=planner.study(model,{single:true,fixed:!!b.system?.designLock}).shortlist;
    // In studio the selected series already carries the time axis. A wording
    // match must not add another daily card or a scale with incompatible units.
    const metrics=s.sameUnit===false||s.sameDimension===false?[]:scenes.metrics({fields:f,goal},library,"filtered").cards
      .filter(c=>!facts||!(facts.trend&&["volume","daily"].includes(c.kind))&&(c.kind!=="capacity"||facts.usage==="used")).map(c=>c.id);
    const priority=(kind==="compare"||kind==="inspect"?0:3)+(kind==="capacity"?0:1)+(s.task?1:0)+(s.relation?2:0);
    const region={key:"r"+(index+1),name,kind,axes:primary,entry:plan?.entry||model.relation.title,
      composition:plan?.key||"native",mobile:plan?.compact||[],link:plan?.linkage||model.relation.check};
    if(current){
      const operation=intent.process||kind==="input"?"process":kind==="triage"||kind==="conflict"?"review":"inspect";
      const filters=["group","zone","site","category","floor","room"].filter(k=>own(f,k)&&k!==target);
      const evidence=[...new Set([...primary,...keys])];
      const interval=have("start","end")?["start","end"]:[];
      const role=s.role||b.role;
      region.intent={target:target||null,resource:f.resource?"resource":null,interval,filters,evidence,
        operation,access,receipt:operation==="process"&&access!=="read"};
      if(typeof role==="string"&&role.trim())region.intent.role=role;
      if(kind==="conflict"||kind==="occupancy")region.intent.resource=resource;
      if(operation!=="inspect")
        region.intent.constraints=["stage","status","state","alert","issue","detail","related","deadline"].filter(k=>own(f,k));
      const simulated=actions.filter(a=>!a.readOnly).map(a=>a.key);
      if(access==="local"&&target&&simulated.length)region.intent.simulated=simulated;
      if(kind==="conflict"||kind==="trace"&&!f.event)region.link=model.relation.check;
    }
    if(kind!==wanted)region.limit="缺少独立依据，保留原值，省略推算";
    if(model.actions.length)region.actions=model.actions.map(a=>a.key);
    if(metrics.length)region.metrics=metrics;
    if(s.follows!==undefined)region.follows=s.follows;
    // Field-only fallback governs layout. It must not invent a component request.
    const requested=current&&!!(s.relation||intent.relation||matched.length);
    return {region,plan,model,scene,priority,metric,clock,group,f,...(current?{requested}:{}),...(facts?{facts}:{})};
  }
  function prepare(b,v,preview=false){
    const list=Object.entries(b.scopes||{});
    if(b.scopes!==undefined&&(!b.scopes||typeof b.scopes!=="object"||Array.isArray(b.scopes)))throw Error("scopes 需要命名的业务范围");
    if(!list.length)list.push(["当前任务",{...b,fields:b.fields||{}}]);
    if(!matcher.allowed(b)||list.some(([,s])=>!s||!matcher.allowed(s)))throw Error("仅传入当前角色可见的业务范围和字段");
    const all=list.map(([name,s],i)=>analyze(name,s,i,b));
    const structured=matcher.route(b).decisions;
    if(structured){
      const ids=new Set();
      for(const a of all){
        const r=a.region,scope=b.scopes?.[r.name]||b;
        // Persisted IDs are independent of declaration order. Encode code points for attribute safety.
        const key=scope.id??("s-"+Array.from(r.name,c=>c.codePointAt(0).toString(36)).join("-"));
        if(typeof key!=="string"||!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(key)||ids.has(key))throw Error("范围 id 必须稳定、唯一并以字母开头");
        ids.add(key);r.key=key;
        if(scope.placement!==undefined&&!["same","selection","action","history","module"].includes(scope.placement))throw Error("未知 placement");
        if(scope.placement)r.placement=scope.placement;
        for(const k of ["minWidth","minItems"]){
          if(scope[k]===undefined)continue;
          if(!Number.isSafeInteger(scope[k])||scope[k]<1)throw Error("检查 "+k);
          r[k]=scope[k];
        }
      }
    }
    const named=new Map(all.map(a=>[a.region.name,a]));
    for(const {region:r} of all)if(r.follows!==undefined){
      if(!named.has(r.follows)||r.follows===r.name)throw Error("联动来源应指向另一业务范围");
      let at=r;
      const visited=new Set();
      while(at?.follows!==undefined){
        if(visited.has(at))throw Error("联动来源不能循环");
        visited.add(at);
        at=named.get(at.follows)?.region;
      }
    }
    for(const {region:r} of all)if(r.follows!==undefined)r.follows=named.get(r.follows).region.key;
    const marked=list.flatMap(([,s],i)=>s.primary?[all[i]]:[]);
    if(marked.length>1)throw Error("每页只指定一个首要判断");
    if(structured)all.sort((a,b)=>a.region.key<b.region.key?-1:1);
    const candidates=structured?all.filter(a=>!a.region.placement):all;
    if(!candidates.length)throw Error("请保留主判断，其他区域再设 placement");
    const taskFirst=matcher.route(b).taskFirst;
    const immediate=({region:r,f,facts})=>{
      const scope=b.scopes?.[r.name]||b;
      return r.intent.target&&!r.follows&&scope.firstScreen!==false&&
        (scope.queue??(!f.event&&!facts?.trend&&scope.count!==1&&
          (f.alert||f.issue||f.deadline||((f.capacity||f.used)&&(f.start||f.time)))));
    };
    const score=a=>a.priority+(structured&&!a.region.follows?2:0);
    const decisive=matcher.route(b).product&&candidates.find(a=>b.scopes?.[a.region.name]?.decisive);
    const urgent=taskFirst&&candidates.filter(immediate);
    const main=marked[0]||decisive||(urgent?.length?urgent:candidates).reduce((a,x)=>score(x)>score(a)?x:a);
    const flow=matcher.route(b).guided?use("product","Product").task(b,all,main):null;
    if(preview)return {flow};
    const k=main.region.kind,[kind,title,base]=hints[k];
    const mode=modes.resolve({requested:b.system?.preferences?.designMode||v?.mode||"modern",
      pageType:flow?({history:"log",signals:"analysis",lookup:"list",process:"execution",monitor:"overview",compare:"overview"})[flow.kind]||"workspace":({triage:"review",trace:"log",trend:"analysis",compare:"list",capacity:"overview"})[k]||"workspace",
      evidence:main.model.relation.complete,constrained:b.device==="mobile"});
    const frequent=b.frequency==="high",dim=b.environment==="dim",axis=["trend","spatial","occupancy","conflict","dimension"].includes(k);
    const preferred=language.recommend(main.model).find(o=>o.key!=="productivity"||!axis);
    const context={expression:preferred?.key||"refined"};
    if(!structured)Object.assign(context,{palette:dim?(axis?"fleet":"production"):base,
      style:dim?"immersive":frequent?"workstation":k==="identify"?"soft":"minimal",reason:title,frequent});
    const raw=matcher.select(b,matcher.route(b).page?named:undefined);
    const parts=raw.map(p=>{
      const a=p.scope===undefined&&matcher.route(b).page&&!Object.keys(b.scopes||{}).length?main:named.get(p.scope);
      if(a?.region.kind==="inspect"&&a.region.limit&&["trend","resource-map","gantt"].includes(p.capability))
        return {scope:p.scope,capability:p.capability,custom:true,fit:a.region.limit};
      return p;
    });
    return {main,all,kind,title,mode,context,parts,...(flow?{flow}:{})};
  }
  function identity(visual,mode){
    const precise=["instrument","ledger","data","swiss"].includes(visual.expression.key);
    const open=["nordic","airy","editorial","japanese"].includes(visual.expression.key);
    const dense=visual.interaction.frequency==="high"||["industrial","workstation"].includes(visual.style.key);
    const active=mode.effective==="brand"||visual.emphasis.key==="feature";
    return `
:where(.o-page){--o-detail:${dense?10:open?18:14}px;--o-stroke:${precise?1.8:2.4}px;--o-marker:${precise?"2px":"50%"};--o-tick:${precise?12:11}px}
:where(.o-band){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,${dense?146:180}px),1fr));gap:1px;background:var(--hair);border-radius:var(--panel-radius);isolation:isolate}
:where(.o-band>* ){min-width:0;padding:var(--o-detail) var(--o-gap);background:var(--surface);background-clip:padding-box}
:where(.o-stat){display:flex;align-items:baseline;gap:.35em;flex-wrap:wrap;font-variant-numeric:tabular-nums;line-height:1.1}
:where(.o-stat strong){font-family:var(--expr-numeric);font-size:clamp(24px,${dense?"3.2":"3.8"}cqi,${open?56:46}px);font-weight:var(--expr-weight);letter-spacing:var(--expr-tracking);overflow-wrap:anywhere}
:where(.o-stat small,.o-legend){font:500 12px/1.5 system-ui,sans-serif;color:var(--muted)}
:where(.o-legend){display:flex;gap:var(--o-detail);align-items:center;flex-wrap:wrap}
:where(.o-legend i){display:inline-block;width:.7em;height:.7em;background:var(--series,var(--accent));border-radius:var(--o-marker);margin-inline-end:.45em}
:where(.o-trace){stroke:var(--series,var(--accent));stroke-width:var(--o-stroke);vector-effect:non-scaling-stroke;fill:none;stroke-linejoin:round}
:where(.o-scale text){fill:var(--muted);font:var(--o-tick) var(--expr-numeric);font-variant-numeric:tabular-nums}
:where(.o-scale line){stroke:var(--hair);vector-effect:non-scaling-stroke;stroke-dasharray:${precise?"none":"3 4"}}
:where(.o-inset){padding:var(--o-detail);border-radius:var(--control-radius);min-width:0}
:where(.o-nav [aria-current="page"]){${active?"color:var(--on-primary);background:var(--primary)":precise?"box-shadow:inset 3px 0 var(--accent)":"font-weight:var(--expr-weight)"}}
:where(.o-action:enabled:hover){background:color-mix(in srgb,var(--primary) 92%,var(--on-primary))}
`;
  }
  // CSS selectors use generated IDs only. Labels and business text never enter CSS.
  function resolve(b,prepared,visual,system){
    const {main,all,mode}=prepared;
    const r=main.region,locked=!!system.designLock;
    const direction=language.resolve(main.model,{expression:visual.expression,style:visual.style,system});
    const f=main.f,line=r.kind==="trend";
    const encoding=line?{time:f[main.clock],metric:f[main.metric],...(f.group?{series:f.group}:{})}:{};
    const graph=graphic({brief:{fields:f,scope:"filtered"},permission:main.model.permission,admin:{},
      pageLayout:{mode:r.kind==="spatial"?"map":r.kind==="group"&&f.zone&&f.resource?"space":line?"analysis":main.scene?.layout||"table"},
      title:r.name,design:{system,expression:visual.expression,interaction:visual.interaction,reuse:{items:[]},
        chart:{kind:line?"line":"none",encoding},hierarchy:{primary:{title:r.name}}}});
    const g=graph.variants[0];
    const decision={primary:r.key,mode:mode.effective,guidance:mode.guidance,language:direction.expression,
      focus:main.model.relation.check,regions:all.map(a=>a.region)};
    if(g&&!locked)decision.mark=g.key==="equipment"?
      {encoding:Object.fromEntries(r.axes.map(k=>[k,f[k]])),interaction:"按已知归属定位对象，选中后联动原始记录。",
       fallback:"缺少坐标和次序时按组平铺，未知归属单列。"}:
      {encoding:g.bindings,interaction:g.interaction,fallback:g.fallback};
    const rules=[];
    const grid=!matcher.route(b).page||b.regionGrid===true;
    if(grid&&!locked)for(const {region,plan} of all){
      if(!plan)continue;
      const root='.o-work[data-o-region="'+region.key+'"]';
      const width=plan.tracks[0];
      rules.push(':where('+root+'){--o-tracks:'+width.map(w=>'minmax(0,'+w+'fr)').join(' ')+'}');
      // Grid areas can be addressed in any DOM order on wide screens.
      const rows=plan.desktop.map(row=>'"'+row.join(" ")+'"').join(" ");
      rules.push(':where('+root+'){grid-template-areas:'+rows+'}');
      for(const piece of plan.regions){
        const child=root+'>[data-o-part="'+piece.key+'"]';
        rules.push(':where('+child+'){grid-area:'+piece.key+';min-width:0;--o-rank:'+plan.compact.indexOf(piece.key)+'}');
      }
    }
    const css=locked?"":!grid?identity(visual,mode):identity(visual,mode)+'\n:where(.o-work){display:grid;gap:var(--o-gap);align-items:start;grid-template-columns:var(--o-tracks,minmax(0,1fr))}\n'+rules.join('\n')+
      '\n@container (max-width:760px){:where(.o-work[data-o-region]){display:flex;flex-direction:column;align-items:stretch}:where(.o-work>[data-o-part]){order:var(--o-rank)}}\n';
    return {decision,css};
  }
  const api={prepare,resolve};
  if(node)module.exports=api;
  else globalThis.OrbitWorkspace=api;
})();
