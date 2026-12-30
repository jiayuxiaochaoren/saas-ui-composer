// One brief, one shared visual identity. A route owns its data and capabilities.
(function(){
  "use strict";
  const obj=x=>x&&typeof x==="object"&&!Array.isArray(x);
  const slug=k=>typeof k==="string"&&/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(k);
  const scopes=b=>Object.entries(b.scopes??{当前任务:b});
  const id=(name,s)=>s.id??("s-"+Array.from(name,c=>c.codePointAt(0).toString(36)).join("-"));
  const authored=b=>/^v?1\.10\.1[12]$/.test(b.version);
  const autonomous=b=>/^v?1\.10\.1[012]$/.test(b.version);
  // A file next to another product is not evidence of this product's design system.
  function scopedPreferences(b){
    if(!autonomous(b)||!b.preferences)return b;
    const {preferences,preferenceSource:ref,...rest}=b;
    const scoped=typeof b.productId==="string"&&b.productId.trim()&&ref?.product===b.productId&&
      typeof ref.source==="string"&&ref.source.trim()&&!["new","isolated"].includes(b.projectMode);
    const status=scoped?{scope:b.productId,source:ref.source,strength:"advice"}:
      {strength:"ignored",reason:"未确认同一产品或正在独立设计"};
    return {...rest,...(scoped?{preferences,preferenceSource:ref}:{}),[Symbol.for("orbit.preference")]:status};
  }
  function trace(p,brief,v){
    const pick=(key,proposal)=>{
      const decision=p.decisions[key],pref=brief.preferences?.[key];
      const value=decision?.value;
      if(autonomous(brief)){
        const requested=brief.constraints?.[key],source=decision?.source||"auto";
        const matched=pref===value&&source==="auto"&&decision?.reason==="项目的导航偏好";
        return {value,source:matched?"preference":source,...(proposal!=null?{proposed:proposal}:{}),
          ...(requested?{requested:requested.value,requestedBy:requested.source,fulfilled:requested.value===value}:{})};
      }
      const source=brief.system?.designLock?"project":brief.constraints?.[key]?.source||
        (pref&&pref===value?"preference":decision?.source||"auto");
      return {value,source,...(proposal!=null?{proposed:proposal}:{})};
    };
    const accepted=Object.fromEntries(["navigation","theme","expression","style","layout","density","spotlight"].map(k=>
      [k,pick(k,k==="theme"&&v?.palette?"custom":k==="layout"&&v?.rows==="host"?"free":v?.[k])]));
    if(!authored(brief)&&!v?.spotlight&&!v?.answer?.key&&scopes(brief).some(([,s])=>s?.decisive))
      accepted.spotlight.source="brief";
    const shared=p.regions.flatMap(r=>(r.resolved||[]).map(x=>({key:r.key,...x})));
    return {accepted,shared,...(p.intent.reading?{reading:p.intent.reading}:{}),modePreference:brief.preferences?.mode??null,layoutByHost:p.layout==="free",
      ...(autonomous(brief)?{preference:brief[Symbol.for("orbit.preference")]||null,subject:p.intent.subject}: {})};
  }
  // Composition follows the evidence available, not a named business or an arbitrary seed.
  function composition(flow,main,all){
    const f=main.f,anchor=main.region.key;
    const pair=flow.behaviors?.find(x=>x.source===anchor);
    const reading=flow.reading.form;
    const photo=f.image||f.artwork||f.preview||f.video;
    const leader=flow.opening?"queue":photo?"object":reading==="series"?"series":
      f.start&&f.end?"interval":reading;
    const fine=all.filter(a=>a!==main&&!["action","history","module"].includes(a.region.placement));
    const related=fine.find(a=>a.region.key===pair?.detail)||fine.find(a=>a.facts?.trend)||fine[0];
    const scale=leader==="queue"?"row":leader==="object"?"image":leader==="series"?"plot":
      leader==="interval"?"axis":f.metric||f.amount?"number":"type";
    const treatment={
      row:"保持状态与动作同一行，强调色留给下一步。用真实行高决定首屏容量。",
      image:"先确定对象取景和裁切边界。文字按同一轴排，选中态不得干扰原色。",
      plot:"以主曲线和常驻读数建立层次，同期降低明度并以线型区分。辅助图只比较变化。",
      axis:"把冲突和可用时段放到同一尺度，随净宽增加可见时间或资源。",
      number:"按单位、小数、同期与分解设置层级，比较组共用基线。只让主判断占据大面积。",
      type:"以标题、关键字段和次要信息形成连续扫读路径。低频证据留到回查。"
    }[scale];
    return {anchor,scale,treatment,...(related?{adjacent:related.region.key}:{}),
      wide:pair?"并看当前对象和证据，缩窄后保留可返回的来源":flow.space,
      check:photo?"换成最宽和最高的对象，实测裁切与长标题":"隐藏装饰后核对关键值、单位、动作和比较范围"};
  }

  const local=["focus","structure","graphic","answer","spotlight","layout","density","columns","rows","emphasis","why","sync","adapt","surface"];
  const shared=["navigation","theme","palette","tone","style","expression","mode","sizing","why"];
  const enhanced=b=>/^v?1\.10\.(9|10|11|12)$/.test(b.version);
  const head=p=>Object.values(p.scopes||{}).find(x=>x?.primary)||Object.values(p.scopes||{}).find(x=>!x?.placement);
  const subject=s=>s?.object||s?.fields?.record||s?.fields?.resource;
  // Extract only evidence in the request. Free text never confers access or a real data schema.
  function intake(goal,access,current=true){
    const tasks=[],unresolved=[],evidence=String(goal||'').split(/[。；;\n]+/).map(x=>x.trim()).filter(Boolean);
    const cues={
      revisit:/回访|回查|历次|历史记录|跨入口|收藏链接|独立档案/,
      review:/逐[个条项笔单一]|连续核对|对照多|依次处理/,
      decide:/同意|驳回|批准|退回|审核|指派|确认|提交|登记|分配|办理|交接|归还|维护|处理|录入|导出/,
      query:/查看|查询|检索|查找|搜索|筛选|找到/,
      compare:/趋势|变化|对比|比较|占比|同期|增减/,
      limit:/到期|逾期|冲突|上限|不足|受限|不可用/
    };
    for(const line of evidence){
      const role=(current&&line.match(/^(?:由|作为)?(经理|前台|主管|负责人|运营|客服|财务)(?=每天|需|要|核对|录入|按|负责|查看|处理|在|[，, ])/u)?.[1])||line.match(/^(?:由|作为)?([\p{Script=Han}]{1,8}?(?:员|长|师|经理|主管|负责人|专员|运营|同事|人|人员))(?=只能|仅可|只读|不得|查询|核对|维护|每天|需要|要|能|可|按|负责|查看|处理|在|[，, ])/u)?.[1]||line.match(/^([\p{Script=Han}]{2,6}?)(?=核对|录入|维护|逐笔)/u)?.[1];
      const text=role?line.slice(line.indexOf(role)+role.length):line;
      const restricted=access==="read"||/只读|仅可查|只能查看/.test(line);
      const allowed=text.split(/[，,]/).filter(part=>!/无权|不得|禁止|不能|不允许/.test(part)&&!(current&&/刷新|重开|办理结果|保留结果/.test(part))).join("，");
      const facts=Object.keys(cues).filter(k=>cues[k].test(text)&&!(k==="decide"&&(restricted||!cues.decide.test(allowed))));
      if(current&&/刷新|重开|再次打开|持久/.test(text))facts.push("persist");
      if(!facts.length&&!role){if(current)unresolved.push(line);continue}
      const object=(current&&(allowed.match(/回访(?:每.)?([^，、,。]{1,10}?)的(?:档案|资料|记录)/u)?.[1]||
        allowed.match(/(?:看|核对|查找)哪些([^，、,。]{1,10}?)(?:正在|已|需要|[，、,。]|$)/u)?.[1]))||
        allowed.trim().match(/(?:查询|有哪些|核对|找到|检索|查看|搜索|处理|筛选|查找|比较|登记|维护|定位)(?:每[个条件笔]|多[个家条][^，、,。]{1,8}?的)?([^，、。；,的]{1,12})(?=[，、。；,]|$)/)?.[1];
      const surfaces=[];
      if(facts.includes("revisit"))surfaces.push("page");
      if(facts.includes("review"))surfaces.push("master-detail");
      if(facts.includes("decide"))surfaces.push("dialog");
      tasks.push({source:line,role,object,facts,surfaces});
    }
    return {tasks,...(current?{unresolved}:{}),needs:!tasks.length?["role","object","action"]:["objectKey","fields","access"],
      status:"draft",note:"按原文核对对象、操作、归属与回执。缺失字段不推断，动作不赋予写权。"};
  }
  // Both guide and compile consume this copy. Explicit relationships always win.
  function structure(input){
    if(!enhanced(input))return input;
    input=scopedPreferences(input);
    if(!input.pages&&obj(input.scopes)&&!input[Symbol.for("orbit.route")]){
      const grouped=structure({version:input.version,pages:{main:{scopes:input.scopes}}});
      return {...input,scopes:grouped.pages.main.scopes,[Symbol.for("orbit.links")]:grouped[Symbol.for("orbit.links")]};
    }
    if(!obj(input.pages))return input;
    const pages={},links=[];
    for(const [key,p] of Object.entries(input.pages)){
      if(!slug(key)||!obj(p)||!obj(p.scopes))throw Error("核对页面 id 和 scopes");
      const areas=Object.entries(p.scopes).map(([name,s])=>[name,{...s}]);
      for(const [,area] of areas)if(area.object!==undefined&&(typeof area.object!=="string"||!area.object.trim()))
        throw Error("object 需要非空的对象键");
      const lists=areas.filter(([,s])=>!s.placement&&s.count!==1&&(s.queue||s.primary||s.pageSize||s.count>1));
      for(const [name,s] of areas){
        if(s.placement&&s.placement!=="selection"||s.follows||s.primary||!subject(s))continue;
        const from=lists.filter(([n,x])=>n!==name&&subject(x)===subject(s));
        if(from.length!==1)continue;
        const [owner,list]=from[0];
        if(!(s.placement==="selection"||s.continuous||list.queue&&
          (s.fields?.detail||s.fields?.alert||areas.some(([,a])=>a.placement==="action"&&a.follows===name))))continue;
        s.placement="selection";s.follows=owner;
        links.push({route:key,region:id(name,s),source:id(owner,list),surface:"master-detail",reason:"同一对象的连续核对"});
      }
      pages[key]={...p,scopes:Object.fromEntries(areas)};
    }
    for(const [route,p] of Object.entries(pages)){
      if(p.parent!==undefined||route===(input.entry??Object.keys(pages)[0]))continue;
      const item=head(p),object=subject(item);
      if(!object||item.queue||item.count>1||!(item.revisit||item.count===1&&item.related||
        Object.values(p.scopes).some(s=>s.placement==="history"&&s.follows&&p.scopes[s.follows]===item)))continue;
      const sources=Object.entries(pages).filter(([k,q])=>{
        const s=head(q);
        return k!==route&&!q.parent&&subject(s)===object&&s.count!==1&&!s.revisit&&
          !!(s.count>1||s.queue||s.pageSize||s.fields?.query||s.needs?.includes("search"));
      });
      if(sources.length===1){
        p.parent=sources[0][0];
        links.push({route,source:p.parent,surface:"page",reason:"同一档案键有唯一来源，需回访或查关联历史"});
      }
    }
    return {...input,pages,[Symbol.for("orbit.links")]:links};
  }
  function context(b,pages,key){
    if(!enhanced(b))return {};
    return {[Symbol.for("orbit.route")]:{key,parent:pages[key].parent},
      [Symbol.for("orbit.destinations")]:Object.entries(pages).filter(([,p])=>p.parent)
       .map(([route,p])=>({route,parent:p.parent,name:p.name,fields:head(p)?.fields||{},object:head(p)?.object}))};
  }
  // Only same-object selection edges carry actions back to a list. History and related objects are boundaries.
  function chain(b,all,main){
    const object=x=>b.scopes?.[x.name]?.object;
    const nodes=new Map(all.map(({region:x})=>[x.key,x]));
    function reaches(x,write){
      let key=object(x);
      while(x){
        if(write&&x.intent.access==="read"||key&&object(x)&&key!==object(x))return false;
        key??=object(x);
        if(x===main.region)return true;
        x=nodes.get(x.follows);
        if(x!==main.region&&x?.placement!=="selection")return false;
      }
      return false;
    }
    const actions=all.filter(({region:x})=>x.placement==="action"&&x.follows&&reaches(x,true));
    const risk=all.some(({region:x,f})=>x.placement==="selection"&&(f.alert||f.issue||f.deadline)&&reaches(x,false));
    return {actions,risk,via:actions.filter(({region:x})=>x.follows&&x.follows!==main.region.key).map(({region:x})=>x.key)};
  }
  function surfaces(all,b,main,actions){
    return all.flatMap(({region:r,f})=>{
      const s=b.scopes?.[r.name]||b;
      const key=r.key,from=r.follows;
      if(r.placement==="selection")return [{key,from,use:"master-detail",reason:"保留列表，随选中对象核对"}];
      if(r.placement==="action"&&r.intent.access!=="read"){
        let parent=r;
        while(parent.follows){
          parent=all.find(a=>a.region.key===parent.follows)?.region;
          if(!parent||parent.intent.access==="read"||parent===main.region&&!actions.some(a=>a.region===r))return [];
        }
        const long=s.revisit||s.steps>1||Object.keys(f).length>7;
        return [{key,from,use:long?"page":"dialog",reason:long?"多步或可回访，保留进度":"单步办理，完成后回到原对象"}];
      }
      return [];
    });
  }

  function decide(b,v){
    // One fact may determine the answer. Never derive an amount, risk or permission from wording.
    if(authored(b)&&obj(v?.graphic)){
      const {key,role,description,field}=v.graphic;
      const scope=scopes(b).find(([name,s])=>key===id(name,s))?.[1];
      if(!scope||!["identity","data","decoration"].includes(role)||typeof description!=="string"||!description.trim()||
         (field!=null&&(!slug(field)||!Object.hasOwn(scope.fields||{},field)))||role==="data"&&!field)
        throw Error("graphic 需要实际区域 key、role、description，数据图绑定真实 field");
      v={...v,graphic:description,[Symbol.for("orbit.drawing")]:{key,role,field}};
    }
    const named=scopes(b).filter(([,s])=>s?.decisive!==undefined);
    if(!named.length)return v;
    if(named.length!==1)throw Error("每页只标一个决定性字段 decisive");
    const [name,s]=named[0],key=id(name,s),value=s.decisive;
    if(!slug(value)||!obj(s.fields)||!Object.hasOwn(s.fields,value)||s.firstScreen===false)
      throw Error("decisive 需对应首屏可用的字段");
    if(v?.answer?.value!==undefined&&v.answer.value!==value||v?.answer?.key!==undefined&&v.answer.key!==key||
       !authored(b)&&v?.spotlight!==undefined&&![name,key].includes(v.spotlight))throw Error("answer 与业务决定性字段不符");
    return {...v,...(authored(b)?{}:{spotlight:key}),answer:{...v?.answer,key,value}};
  }
  function bind(b,p,w,v,studio){
    p.intent.productVersion=studio?b.version.replace(/^v/,""):"1.10.0";
    if(autonomous(b)){
      const main=w.main,zone=b.scopes?.[main.region.name]??b,scale=w.flow?.composition?.scale;
      const media=zone.mediaRole||((main.f.image||main.f.artwork)&&scale==="image"?"identity":"optional");
      if(!["identity","optional"].includes(media))throw Error("mediaRole 使用 identity 或 optional");
      p.intent.subject={key:p.primary,scale,media,fields:zone.essential||w.flow?.cue||[],
        action:!!w.flow?.opening||!!p.intent.answer?.action,wide:w.flow?.space};
    }
    for(const r of p.regions){
      const s=b.scopes?.[r.name]||b;
      if(s.state!==undefined){
        if(!slug(s.state)||!["action","history"].includes(r.relation))throw Error("state 仅标办理或回查状态");
        r.state=s.state;
      }
      if(s.later!==undefined){
        const a=p.intent.answer,early=[...(s.essential||[]),...(a?.key===r.key?[a.value,a.compare,...(a.evidence||[])]:[])];
        if(!Array.isArray(s.later)||new Set(s.later).size!==s.later.length||
           s.later.some(f=>!slug(f)||!Object.hasOwn(s.fields,f)||early.includes(f)))throw Error("later 应为本区字段，不能与首眼依据重复");
        r.later=[...s.later];
      }
    }
    const a=p.intent.answer;
    if(a&&v?.answer?.to!==undefined){
      if(!slug(v.answer.to))throw Error("answer.to 需要目标页面 id");
      a.action=true;a.to=v.answer.to;
    }
    const key=p.spotlight,source=w.all.find(a=>a.region.key===key);
    p.decisions.reading={source:a?"author":"auto",value:{key,...(a||{}),first:p.visible},
      reason:source?.region.entry||p.rule};
    const answerSource=authored(b)&&a?w.all.find(x=>x.region.key===a.key):source;
    if(b.scopes?.[answerSource?.region.name]?.decisive||b.decisive)p.decisions.reading.source="brief";
    if(authored(b)){
      const facts=(typeof module!=="undefined"&&module.exports?require("./reading-scope"):globalThis.OrbitReadingScope).prepare(b);
      if(facts)p.intent.aggregates=facts;
      const focus=p.spotlight,task=p.primary;
      const deferred=p.regions.filter(r=>r.later?.length).map(r=>[r.key,r.later]);
      p.intent.reading={task,focus,...(a?{required:a,from:p.decisions.reading.source}:{}),
        ...(v?.structure?{structure:v.structure}:{}),...(v?.graphic?{graphic:v.graphic}:{}),
        ...(v?.[Symbol.for("orbit.drawing")]?{drawing:v[Symbol.for("orbit.drawing")]}:{}),
        ...(deferred.length?{deferred}:{}),...(v?.focus?{question:v.focus}:{})};
    }
    if((p.regions.some(r=>r.later?.length)||a&&a.evidence?.length)&&
       !(["1.10.3","1.10.4","1.10.5","1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(p.intent.productVersion)&&p.benchmarks.some(x=>x.id==="strata"&&x.region===key)))
      p.benchmarks.push({region:key,id:"strata",focus:"首眼先给判断，次要依据按需展开。复用行为，按可用宽度组织调查与处理。"});
  }
  // Decide what has to be visible before looking up the controls. Only known role
  // keys reach the runtime. Suggested cues do not create data or permissions.
  function task(b,all,main){
    const {region:r,f,facts}=main,scope=b.scopes?.[r.name]||b;
    const path=enhanced(b)&&chain(b,all,main);
    const linked=path?path.actions:all.filter(({region:x})=>x.placement==="action"&&(!x.follows||x.follows===r.key)&&x.intent.access!=="read");
    const action=r.intent.access!=="read"&&(linked.length>0||r.intent.operation==="process"||
      !!r.intent.simulated?.length);
    const history=(r.kind==="trace"||f.time&&f.event)&&!action;
    const limited=!!(f.deadline||f.alert||f.issue||f.capacity&&(f.time||f.start));
    const art=!!(f.image||f.artwork||f.video||f.preview);
    const match=typeof module!=="undefined"&&module.exports?require("./regional-match"):globalThis.OrbitRegional;
    const {adaptive,taskFirst,crafted}=match.route(b);
    const risk=!!(f.alert||f.issue||f.deadline||path?.risk);
    const key=r.intent.target;
    // Explicit queues cannot lose their subject silently. Ordinary searches stay optional.
    if(taskFirst&&scope.queue!==undefined&&typeof scope.queue!=="boolean")throw Error("queue 应为布尔值");
    if(taskFirst&&scope.queue&&(!key||scope.later?.includes?.(key)))throw Error("queue 需要可见的对象标识字段，如 record 或 resource");
    const queue=taskFirst&&key&&(scope.queue??(!history&&!facts?.trend&&scope.count!==1&&
      (risk||action&&(f.start||f.time)&&(f.capacity||f.used||scope.minItems))));
    const kind=history?"history":action?"process":facts?.trend||r.kind==="signal"?"signals":
      art?"identify":r.kind==="reading"?"read":limited?"monitor":
      ["spatial","occupancy","schedule","conflict","dimension"].includes(r.kind)||f.group&&f.resource?"locate":
      scope.decisive||f.baseline||f.forecast||facts?.capacity||facts?.change?"compare":"lookup";
    const item=kind==="process"&&f.stage&&(!f.query||!f.amount&&f.detail)?"stage":kind;
    const [reference,pattern,roles]={
      process:["strata","核对对象后就地办理，确认状态变化并能回查","record resource stage deadline owner amount"],
      stage:["reelink","按状态找到对象，期限、依据与下一步同组","stage record resource owner deadline detail"],
      history:["strata","以事件串联对象、经办人和处理结果","time event record owner detail"],
      monitor:["reelink","例外对象与紧迫程度同屏，靠近可用量和处置入口","alert issue deadline time capacity record"],
      signals:["waveon","主图精读，辅助图扫变化。选中点与常驻读数同口径","time metric amount quantity baseline"],
      identify:["reelink","用真实对象识别，状态、负责人和期限紧邻对象","record stage owner deadline"],
      locate:["commerce","先看分布或余量，再定位具体对象与限制","group capacity used resource stage"],
      compare:["commerce","突出决定性读数，单位、同期和构成分层对齐","metric amount baseline total used capacity"],
      read:["strata","正文和出处连续，辅助动作不打断阅读","title detail owner"],
      lookup:["strata","先稳定检索和核对列，再就近展开关联证据","record resource stage time owner"]
    }[item];
    const cue=[...new Set([scope.decisive,...(Array.isArray(scope.essential)?scope.essential:[]),...roles.split(" ")])]
      .filter(k=>k&&slug(k)&&Object.hasOwn(f,k)&&!scope.later?.includes?.(k)).slice(0,4);
    const flow={job:r.key,kind,action,reference,pattern,cue};
    if(authored(b)){
      // Evidence must justify each visual relationship. No industry or theme lookup.
      const artwork=!!(f.image||f.artwork||f.preview||f.video);
      const identity=!!(scope.object||f.record||f.resource);
      const historyLink=all.some(x=>x!==main&&(x.f.event||x.f.time&&x.model.types.numeric.length));
      const ranked=!!(f.rank||f.quantity||f.metric||f.amount);
      if(artwork&&ranked&&identity&&!historyLink&&!queue)
        Object.assign(flow,{reference:"ranked-object",pattern:"核对排序依据、当前对象图和下一步的对象键。装饰图不代表排名。"});
      else if(identity&&historyLink&&(scope.revisit||artwork)&&!queue)
        Object.assign(flow,{reference:"object-history",pattern:"回访同一对象，身份、趋势与关联记录按同一范围切换。"});
      else if(f.baseline&&f.forecast)
        Object.assign(flow,{reference:"strata",pattern:"先定位与基准的差距，完整归因下钻核对。"});
    }
    if(path){
      flow.surfaces=surfaces(all,b,main,linked);
      flow.operation={actions:linked.map(a=>a.region.key),viaSelection:path.via,risk};
    }
    if(!adaptive)return flow;
    // Offer behaviour separately from presentation. A write operation by itself
    // is never evidence that clicking a row should run that operation.
    if(match.route(b).interactive){
      const pairs=[];
      for(const {region:source,f:fields} of all){
        const id=source.intent.target,list=b.scopes?.[source.name]||b;
        if(!id||list.count===1)continue;
        for(const {region:dest,f:other} of all){
          if(dest.follows!==source.key)continue;
          const related=!!(fields.related&&other.related);
          if(dest.placement==="selection"||(dest.placement==="action"&&related&&other[id]&&
            (list.queue||list.pageSize||list.minItems||source===r&&queue)))
            pairs.push({source:source.key,detail:dest.key,identity:id,related,behavior:"master-detail",original:"ui-master-detail"});
        }
      }
      if(pairs.length)flow.behaviors=pairs;
    }
    if(queue){
      const limit=["capacity","used","balance","available","stage"].find(k=>f[k]);
      const time=["deadline","start","time"].find(k=>f[k]);
      const fields=[...new Set([key,scope.decisive,...(scope.essential||[]),time,limit,f.issue?"issue":"alert"].filter(k=>k&&f[k]&&!scope.later?.includes(k)))];
      const pinned=all.some(({region:x})=>x.key!==r.key&&b.scopes?.[x.name]?.firstScreen===true);
      flow.opening={fields,action,risk,pinned,...(path?.via?.length?{viaSelection:true}:{})};
      flow.cue=[...new Set([...fields,...cue])];
    }
    // Derive the reading relationship independently of the eventual component.
    const operations={},graphics=[];
    for(const {region:x,f:v,facts:t} of all){
      const ops=match.operationFacts(b,b.scopes?.[x.name]||b);
      if(ops.length)operations[x.key]=ops;
      if(["action","history","module"].includes(x.placement))continue;
      const source=v.image||v.artwork||v.preview||v.video;
      const relation=t?.trend||x.kind==="signal"?"waveon":source?"reelink":
        (t?.capacity||v.group&&(v.metric||v.quantity||v.amount))?"commerce":null;
      if(relation)graphics.push({key:x.key,reference:relation,role:relation==="waveon"?"对照变化，选中后保留同口径读数":
        relation==="commerce"?"分组或总分，核对范围和分母":"识别具体对象，保留名称和状态"});
    }
    const space=queue?"按实际行高先容纳临近或受限对象、判断条件与下一步。高度紧张先压缩辅助区，宽时并看，窄时保住异常。":limited&&action?"让紧迫程度、可行条件与处理动作保持邻近。宽屏并看限制，窄屏先保留紧急对象":
      item==="stage"?"按阶段对照积压与责任。宽屏保留相邻环节，收窄后优先有任务的组":
      kind==="process"?"围绕当前对象连续办理。宽屏就近展示核对依据，收窄时保留身份与回执":
      kind==="locate"?"先扫分布和缺口，再定位对象。宽屏保留可比维度，窄屏保留选中范围":
      history?"按对象串起时间与结果。宽屏并看前因后果，收窄时保留时间顺序":
      kind==="read"?"限制正文行长，额外空间留给出处和关联资料":
      kind==="signals"||kind==="compare"?"为主读数和参照建立共同基线。宽屏比较变化，收窄保留口径":
      "宽屏优先增加可比较的对象和证据，收窄保留首眼判断和入口";
    if(crafted){
      const evidence=graphics.find(x=>x.key===r.key);
      // A reading relationship is not a component id. Preserve the subject
      // when the same table, preview or timeline is used on different routes.
      const form=history?"sequence":queue?(item==="stage"&&f.detail?"casework":"queue"):art?"objects":item==="stage"?"stages":
        evidence?.reference==="waveon"?"series":kind==="locate"?"distribution":
        kind==="compare"||evidence?.reference==="commerce"?"comparison":action?"detail":kind;
      flow.reading={form,anchor:flow.cue[0]||null,
        adjacent:all.filter(a=>a.region.key!==r.key&&["same","selection"].includes(a.region.placement)).map(a=>a.region.key)};
    }
    if(path)flow.composition=composition({...flow,space},main,all);
    return {...flow,space,operations,graphics};
  }
  // Lightweight pre-composition guidance, shared with the actual compilation.
  // No palette is imposed, no controls compiled and no page variants produced.
  // A record workspace is addressable, but it is not another global destination.
  function hierarchy(b,pages,entry){
    const match=typeof module!=="undefined"&&module.exports?require("./regional-match"):globalThis.OrbitRegional;
    const access=["read","local","write"],start=entry??Object.keys(pages)[0];
    for(const [id,p] of Object.entries(pages)){
      if(p?.parent===undefined)continue;
      if(!match.route(b).detailRoutes||!slug(p.parent)||!Object.hasOwn(pages,p.parent)||
          !pages[p.parent]||pages[p.parent].parent!==undefined||id===start)
        throw Error("详情 parent 必须指向一级入口，详情不能是产品起始页");
      if(access.indexOf(p.access??b.access??"read")>access.indexOf(pages[p.parent].access??b.access??"read"))
        throw Error("详情不得扩大所属入口权限");
    }
    return Object.fromEntries(Object.entries(pages).filter(([,p])=>p?.parent===undefined));
  }
  function guide(input,{suggest=false}={}){
    if(input.version===undefined)input={...input,version:(typeof module!=="undefined"&&module.exports?require("./regional-match"):globalThis.OrbitRegional).currentVersion};
    input=structure(input);
    const {pages,vision,observed,entry,...b}=input;
    const mod=(name,key)=>typeof module!=="undefined"&&module.exports?require("./"+name):globalThis["Orbit"+key];
    const m=mod("regional-match","Regional"),w=mod("workspace","Workspace");
    if(b.version===undefined)b.version=m.currentVersion;
    if(!m.route(b).guided)throw Error("设计导引需要 1.10.2 以上简报");
    const parts=pages||{main:{name:"",scopes:b.scopes}};
    const roots=hierarchy(b,parts,entry);
    const routes=Object.entries(parts).map(([route,p])=>{
      const {access=b.access||"read",frequency=b.frequency}=p;
      const order=["read","local","write"];
      if(!slug(route)||!order.includes(access)||order.indexOf(access)>order.indexOf(b.access||"read"))throw Error("核对入口和权限");
      if(pages&&(!obj(p.scopes)||!Object.keys(p.scopes).length))throw Error("缺少页面范围");
      const work=w.prepare({...b,...context(b,parts,route),access,frequency,...(pages&&m.route(b).adaptive?{[Symbol.for("orbit.pageGoal")]:p.goal||""}:{}),goal:p.goal?b.goal+"。"+p.goal:b.goal,scopes:p.scopes},undefined,true);
      return {route,...(p.parent?{parent:p.parent}:{}),...work.flow};
    });
    const d=direction(b,roots,{},routes.find(r=>r.route===entry)||routes[0]);
    const basis=b.system?"沿用已有系统":b.constraints?.theme?.evidence||d.basis;
    // The first pass exposes facts only. A creative direction is an opt-in aid.
    if(authored(b)&&!suggest){
      const conditions={environment:b.environment,frequency:b.frequency,width:d.studio?.width,
        fixed:b.constraints,...(b.system?{system:b.system.name}:{}),entries:Object.keys(roots)};
      const tasks=routes.map(({route,parent,job,action,cue,surfaces,operation,behaviors,opening})=>{
        const facts=Object.entries(parts[route].scopes??b.scopes??{}).flatMap(([n,s])=>
          s.decisive||s.essential?.length?[{key:id(n,s),required:s.decisive,fields:s.essential}]:[]);
        return {route,parent,job,action,cue,required:facts,surfaces,operation,behaviors,opening};
      });
      return {product:conditions,routes:tasks,inferred:b[Symbol.for("orbit.links")]||[],
        ...(!pages&&!b.scopes&&!b.fields?{intake:intake(b.goal,b.access,true)}:{}),preference:b[Symbol.for("orbit.preference")]||null};
    }
    return {product:{basis,mode:b.system?"project":b.constraints?.theme?"依照明确主题":d.reasonedMode?d.readingMode:"自主决定",
      navigation:b.constraints?.navigation?.value||(!pages?"local":d.navigation),
      ...(d.identity?{identity:d.identity}:{}),...(d.studio?{studio:d.studio}:{}),roles:"区分主操作、对照、选中和异常。按判断负荷安排字阶、明暗与留白。"},
      routes,...(enhanced(b)?{inferred:b[Symbol.for("orbit.links")]||[],...(!pages&&!b.scopes&&!b.fields?{intake:intake(b.goal,b.access,autonomous(b))}:{})}:{}),
      ...(autonomous(b)?{preference:b[Symbol.for("orbit.preference")]||null}:{})};
  }
  // Read the entire authorized workspace before compiling its first route.
  // Keep the primary job separate from the visual spotlight and page density.
  function direction(b,pages,v,lead){
    const prefs=b.preferences??{},all=Object.values(pages),n=all.length;
    if(!obj(prefs)||Object.keys(prefs).some(k=>!["mode","navigation"].includes(k))||
      prefs.mode&&!["light","dark"].includes(prefs.mode)||prefs.navigation&&!["top","sidebar"].includes(prefs.navigation))
      throw Error("产品偏好仅含 mode 和 navigation");
    const visible=all.map(p=>Object.values(p.scopes||{}).filter(s=>s&&!s.hidden&&s.authorized!==false&&s.readable!==false));
    const match=typeof module!=="undefined"&&module.exports?require("./regional-match"):globalThis.OrbitRegional;
    const {guided,adaptive,taskFirst,crafted}=match.route(b);
    const zones=visible.flat(),entry=pages[lead?.route];
    const origin=taskFirst&&entry&&Object.entries(entry.scopes||{main:b}).find(([name,s])=>id(name,s)===lead.job)?.[1];
    const focus=origin?[origin]:zones;
    const has=k=>focus.some(s=>s.fields?.[k]);
    const art=["image","artwork","video","preview"].some(has);
    const operations=visible.filter(a=>a.some(s=>s.placement==="action")).length;
    const series=focus.some(s=>s.fields&&match.scopeFacts(s,s.task||"",undefined,undefined,b).trend);
    const changing=has("alert")||has("forecast")||has("deadline")||has("baseline");
    const repeated=b.frequency==="high"||all.some(p=>p.frequency==="high")||operations>1;
    const form=lead?.reading?.form;
    const precision=crafted&&["comparison","series"].includes(form)&&(changing||has("amount")||has("total"));
    // Derive a starting point from viewing conditions and load, not an asset flag.
    const independent=autonomous(b),dataWatch=series&&changing&&repeated;
    const inspection=art&&!origin?.queue&&origin?.mediaRole!=="optional"&&!lead?.action;
    const dense=!!(origin?.pageSize>=8||origin?.minItems>=6||lead?.opening||lead?.action);
    const dark=b.environment==="dim"||b.environment!=="field"&&(prefs.mode?prefs.mode==="dark":
      independent?dataWatch||inspection&&!dense&&b.frequency!=="high"&&has("stage"):
      art&&(has("stage")||series)||dataWatch||precision&&repeated);
    const workflow=taskFirst&&lead&&(lead.opening||lead.action);
    const work=workflow?lead.action?lead.opening?.risk?"先辨例外，再逐项处置":"核对对象与办理结果":"逐项辨认对象和限制":null;
    const locating=taskFirst&&lead?.kind==="locate",history=taskFirst&&lead?.kind==="history";
    const tone=b.constraints?.tone?.value??v.tone??b.tone;
    const theme=independent&&!tone&&!b.environment&&art&&!dark?(dense||repeated?"ink":"paper"):
      crafted&&!tone&&!b.environment&&precision?(dark?form==="comparison"?"commerce":"fleet":form==="series"?"stats":"ink"):
      crafted&&!tone&&!b.environment&&form==="stages"?(dark?"glass":"hiring"):
      taskFirst&&!tone&&!dark&&b.environment!=="field"&&workflow?(lead.opening?.risk?"ink":art?"hiring":"amber"):
      taskFirst&&!tone&&!dark&&b.environment!=="field"&&(history||locating)?"paper":dark?(tone==="neutral"||art?"glass":tone==="warm"?"production":tone==="cool"?"fleet":
      tone==="vivid"||has("completed")?"commerce":operations?"production":"fleet"):
      tone==="warm"?"amber":tone==="quiet"?"paper":tone==="neutral"?"ink":tone==="vivid"||b.environment==="field"?"teal":
      art?"ink":series?"stats":has("owner")&&has("stage")?"hiring":operations?"amber":has("resource")?"logistics":"paper";
    const width=b.viewportWidth??1440,rail=Math.round(Math.max(210,Math.min(254,width*.156)));
    const inline=crafted?zones.filter(z=>!["history","action","module"].includes(z.placement)):zones;
    const minimum=Math.max(0,...inline.map(s=>Number(s.minWidth)||0));
    const required=crafted&&!minimum?null:minimum;
    const top=all.reduce((n,p)=>n+46+Array.from(p.name,c=>c.charCodeAt(0)<128?8:15).reduce((a,b)=>a+b,0),300);
    const pad=crafted?Math.max(28,Math.min(96,width*.042)):width*.05;
    const room=Math.floor(width-pad-(crafted&&width<=860?0:rail)),fits=required===null||room>=required;
    const continuity=independent?n>5||operations>1&&repeated||repeated&&n>3&&(dense||lead?.kind==="locate"):
       repeated&&(n>3||operations>1)||n>5;
    const sidebar=top>width-pad||(prefs.navigation?prefs.navigation==="sidebar":continuity)&&fits;
    // An inferred fallback theme must not override the author's valid choice.
    const identity=crafted&&!b.system?(
      form==="objects"?"让对象可辨认。文字和选态退到第二层，保留原色":
      form==="comparison"?"主值、单位、同期与分解沿基线展开，突出可行动的差异":
      form==="series"?"曲线和读数共用参照。对照系列降级，保留选中点和趋势上下文":
      form==="casework"?"按当前对象串起待办、核对依据、结果与下一项，减少离开上下文":
      form==="queue"?"优先对象、限制、下一步同读；控制重复强调的面积":
      form==="sequence"?"时间、来源和结果连续可追溯":
      form==="stages"?"不同阶段保留对象与期限，先辨当前动作":
      form==="distribution"?"突出分布或缺口，选中区域再联动明细":"用稳定的列轴和主从字阶核对对象与证据"):
      taskFirst&&!b.system?
      (workflow?"以对象分组和操作节奏建立识别度。时间、条件和结果同读，保留风险与选态的差别":
       history?"按对象串起时间、经办与结果，排印和缩进体现先后":
       locating?"从分布到具体对象，用分组、位置与状态定位":
       art?"由可辨认的对象和取景建立节奏，保持原色":
       series||changing?"字阶和刻度区分主读数、参照和变化":"从内容层级、操作距离与状态差异建立识别度")+
       "。品牌与业务色分开，名称和图形不由行业词自动配对":
      adaptive?(b.system?"沿用宿主的品牌、层级和组件语义":
      art?"从可辨认对象提取节奏，保持素材原色，选态另有形状线索":
      series&&changing?"让精确读数与变化分层，主线、参照和风险可独立辨认":
      operations?"从对象到操作再到回执。用字重和邻近性锁定当前项，强调色留给决策":
      has("event")?"突出时间顺序、对象和前后结果。减少容器边界，保留连续阅读":
      "用排印尺度和留白区分入口、正文和动态值，避免行业符号代替身份"):null;
    const language=independent&&art&&(dense||repeated)?(dense?"productivity":"swiss"):
      crafted&&form==="objects"?"brand":crafted&&form==="series"?"instrument":
      crafted&&form==="comparison"?"ledger":workflow?"productivity":history?"editorial":art?"brand":series&&changing?"instrument":
      has("amount")||has("balance")?"ledger":operations?"productivity":has("event")?"editorial":"refined";
    const studio=crafted?{focus:form,frequency:repeated?"high":"normal",
      ...(independent?{evidence:{environment:b.environment||null,media:!!inspection,dense,operations,dataWatch:!!dataWatch,
        scale:lead?.composition?.scale,reference:lead?.reference,adjacent:lead?.composition?.adjacent},
        guidance:"明暗、材质与品牌色由作者结合工作环境定。按实际净宽和切换成本决定导航，参考作品只借用对象与依据的关系。"}:{}),
      base:b.system?"host":b.constraints?.theme?.value||theme,
      expression:b.constraints?.expression?.value||b.system?.preferences?.preferredExpression||language,
      width:{viewport:width,sidebar:room,top:Math.floor(width-pad),minimum:required},
      contrast:precision?"主读数、同期参照、异常须能各自辨认":art?"保留对象原色，以选态和轮廓组织浏览":
        lead?.opening?"先辨优先对象和限制，再辨可执行动作":"先辨对象和当前上下文，再读次要依据"}:null;
    return {...(studio?{studio}:{}),...(identity?{identity}:{}),...(guided?{readingMode:dark?"dark":"light",reasonedMode:!!prefs.mode||!!b.environment||!!(!adaptive&&repeated&&series&&changing)}:{}),navigation:sidebar?"sidebar":"top",theme,expression:language,
      continuous:continuity,rail,available:room,minimum:required,topFits:top<=width-pad,
      reason:top>width-pad?"入口总宽超过可用顶栏":!fits?"关键内容需要连续宽度":prefs.navigation?"项目的导航偏好":
        continuity?"跨页办理，保留当前位置和未结对象":"少量平级入口，共享操作范围",
      basis:work||(history?"沿时间回查":locating?"分布与定位":art?"对象识别与原色":series&&changing?"连续比较与例外":operations?"办理与交接":has("event")?"沿时间回查":"长时阅读与核对")};
  }
  function compile(input,proposal,design,studio){
    input=structure(input);
    const {pages,entry,vision,modules,observed,...base}=input;
    if(!obj(pages)||Object.keys(pages).length<2||!obj(proposal)||!obj(proposal.pages??{}))
      throw Error("多页产品需 pages 对象，单页直接使用 scopes");
    if(base.scopes||base.fields||base.needs||modules)throw Error("pages 已定义各模块，fields、needs 和 scopes 放在所属页");
    const ids=Object.keys(pages),start=entry??ids[0],names=ids.map(k=>pages[k]?.name);
    if(!ids.includes(start)||!ids.every(slug)||names.some(n=>typeof n!=="string"||!n.trim())||new Set(names).size!==names.length)
      throw Error("核对入口、页面 id 和唯一名称");
    const roots=hierarchy(base,pages,entry);
    const {pages:visions={},...common}=proposal;
    const unknownPages=Object.keys(visions).filter(k=>!ids.includes(k));
    if(unknownPages.length)throw Error("vision.pages 中找不到对应页面 "+unknownPages.join(", "));
    const misplaced=Object.keys(common).filter(k=>!shared.includes(k));
    if(misplaced.length){
      const hints=misplaced.map(k=>local.includes(k)?"vision."+k+" 应放入 vision.pages.<页面>."+k:"未知选项 vision."+k);
      throw Error("局部设计放入 vision.pages 对应页，主题与导航全局共享。"+hints.join("，"));
    }
    if(observed!==undefined&&(!Array.isArray(observed)||observed.some(o=>!ids.includes(o?.route))))throw Error("多页回查需标明 route");
    const order=[start,...ids.filter(k=>k!==start)],compiled=new Map(),security=["read","local","write"];
    const globalAccess=security.indexOf(base.access??"read");
    if(globalAccess<0)throw Error("检查产品 access");
    const {guided,taskFirst,crafted}=(typeof module!=="undefined"&&module.exports?require("./regional-match"):globalThis.OrbitRegional).route(base);
    // Navigation sees all entry points. Visual direction only consumes the actual entry job.
    let lead;
    if(taskFirst){
      const w=typeof module!=="undefined"&&module.exports?require("./workspace"):globalThis.OrbitWorkspace;
      const p=pages[start],{access=base.access??"read",frequency=base.frequency}=p;
      lead={route:start,...w.prepare({...base,...context(base,pages,start),access,frequency,scopes:p.scopes,
        [Symbol.for("orbit.pageGoal")]:p.goal||"",goal:p.goal?base.goal+"。"+p.goal:base.goal},undefined,true).flow};
    }
    const profile=studio?direction(base,roots,common,lead):null;
    const origin=crafted?(common.tone?direction(base,roots,{},lead):profile):null;
    let identity;
    for(const key of order){
      const {name,goal,scopes,access=base.access??"read",frequency}=pages[key];
      const part=visions[key]??{};
      if(!obj(scopes)||!Object.keys(scopes).length||!obj(part)||Object.keys(part).some(k=>!local.includes(k)))
        throw Error(key+" 需要本页 scopes 和局部设计");
      if(Object.keys(pages[key]).some(k=>!["name","scopes","goal","access","frequency","parent"].includes(k)))
        throw Error(key+" 的业务范围放在 scopes 内，视觉选择写入 vision.pages");
      if(!security.includes(access)||security.indexOf(access)>globalAccess)throw Error(key+" 不得扩大产品权限");
      if(Object.values(scopes).some(s=>s?.placement==="module"))throw Error(key+" 的独立模块应放入另一页");
      const pageBrief={...base,...context(base,pages,key),scopes,modules:Object.values(roots).map(r=>r.name),access,frequency:frequency??base.frequency,
        goal:goal?base.goal+"。"+goal:base.goal,...(observed?{observed:observed.filter(o=>o.route===key)}:{})};
      const draft={...common,...identity,...part,why:{...common.why,...part.why}};
      // Route rationales cannot override (or supply) a workspace decision.
      if(crafted)for(const k of shared)if(k!=="why"){
        if(common.why?.[k]!==undefined)draft.why[k]=common.why[k];
        else delete draft.why[k];
      }
      if(draft.palette)delete draft.theme;
      if(profile)pageBrief[Symbol.for("orbit.product")]=profile;
      if(profile?.identity)pageBrief[Symbol.for("orbit.pageGoal")]=goal||"";
      const result=design(pageBrief,draft),{plan}=result,p=plan.page;
      if(!studio&&!identity){
        identity={style:plan.style,expression:plan.expression};
        if(p.navigation!=="host")identity.navigation=p.navigation;
        if(!base.system&&plan.theme!=="custom"){identity.theme=plan.theme;delete common.palette}
      }else if(!studio){
        const first=compiled.get(start).plan;
        if(p.navigation!==first.page.navigation){
          p.conflicts.push({field:"navigation",reason:"保留工作区导航，按净宽检查收起与抽屉"});
          p.navigation=first.page.navigation;plan.stage=p.navigation;
        }
        for(const k of ["navigation","style","expression","theme"]){
          if(p.decisions[k].source==="author")p.decisions[k]={value:first.page.decisions[k].value,source:"product",reason:"共用产品设计"};
        }
      }
      const to=p.intent.answer?.to;
      if(to&&(!ids.includes(to)||to===key))throw Error("answer.to 必须指向另一个真实入口");
      p.route=key;p.label=name;p.access=access;
      if(pages[key].parent)p.parent=pages[key].parent;
      // Every page must be reachable. A separate module inside a page needs an explicit home.
      for(const r of p.regions)if(r.relation==="module")p.conflicts.push({field:r.key,reason:"此区被识别为独立入口，请确认同页关系或另设页面"});
      compiled.set(key,result);
    }
    const results=ids.map(id=>compiled.get(id)),first=compiled.get(start).plan;
    const routes=results.map(({plan})=>plan.page);
    const summary=routes.map(r=>({id:r.route,...(r.parent?{parent:r.parent}:{}),name:r.label,primary:r.primary,visible:r.visible,
       reference:r.reference,composition:r.composition,layout:r.layout,density:r.density,emphasis:r.intent.emphasis,access:r.access}));
    const product={entry:start,pages:summary,
      conflicts:routes.flatMap(p=>p.conflicts.map(c=>({...c,route:p.route})))};
    if(studio){
      product.direction={...profile,navigation:first.page.navigation,theme:first.theme,expression:first.expression,
        style:first.style,mode:first.mode,reason:first.page.decisions.navigation.reason};
      if(autonomous(base))product.direction.readingMode=first.mode;
      if(origin){
        product.recommended={...origin.studio,navigation:base.constraints?.navigation?.value||origin.navigation};
        product.direction.source=Object.fromEntries(["theme","navigation","expression","style"].map(k=>[k,first.page.decisions[k].source]));
      }
      if(guided){
        const t=first.page.intent.render.expected;
        product.direction.roles={canvas:t.canvas,surface:t.surface,ink:t.ink,action:t.primary,series:t.accent,compare:t["chart-2"]};
      }
      if(enhanced(base)){
        product.inferred=base[Symbol.for("orbit.links")]||[];
        product.trace={preferences:base.preferences||{},recommended:product.recommended,
          ...(autonomous(base)?{preference:base[Symbol.for("orbit.preference")]||null}:{}),
          direction:Object.fromEntries(["navigation","theme","style","expression"].map(k=>{
            const proposed=k==="theme"&&common.palette?"custom":common[k], value=product.direction[k];
            const advice=k==="theme"?product.recommended?.base:product.recommended?.[k];
            return [k,{advice,proposed,value,source:first.page.trace.accepted[k].source,
              decision:proposed==null?"derived":value!==proposed?"constrained":!advice?"chosen":advice===proposed?"accepted":"overridden"}];
          })),
          pages:Object.fromEntries(routes.map(r=>[r.route,r.trace]))};
      }
      product.reviewRoutes=[];
      product.pairs=[];
      for(const [i,{plan:q}] of results.entries()){
        const page=q.page;
        const mark=page.benchmarks.find(k=>k.region===page.primary)??page.benchmark;
        Object.assign(summary[i],{purpose:page.purpose,spotlight:page.spotlight,focus:q.focus,
          structure:q.structure||page.rule,graphic:q.graphic,referencePoint:mark?.focus});
        if(guided)summary[i].flow=page.flow;
        if(page.layout==="free"&&(!q.structure||page.flow?.opening)||page.attention||profile.identity&&q.graphic&&!page.flow?.graphics?.length)product.reviewRoutes.push(page.route);
        for(const other of routes.slice(0,i)){
          const body=p=>p.candidates?.filter(x=>x.key===p.primary&&["ui-table","ui-work-queue","ui-trace","ui-trend"].includes(x.id)).map(x=>x.id)||[];
          if(guided?body(page).some(k=>body(other).includes(k)):
             page.purpose!==other.purpose&&page.layout===other.layout&&page.visible.length===other.visible.length&&
             sameRows(page)===sameRows(other))product.pairs.push([other.route,page.route]);
        }
      }
      if(product.pairs.length)product.review=guided?"候选主体重叠，按实页操作与关联证据复看一对。同类台账可共用列轴。":"逐对缩看不同任务是否共用了同一种主体。核对操作位置与证据，允许同类台账一致。";
    }else if(new Set(routes.map(r=>r.reference)).size>1&&new Set(routes.map(r=>[r.layout,r.density,r.intent.emphasis,JSON.stringify(r.rows.map(row=>!!row.secondary))].join("/"))).size===1)
      product.review="不同任务共享相同的空间与强调选项。缩看实页，确认比较、查找与办理各有清晰重点。";
    const parts=results.flatMap(({plan})=>plan.parts.map(part=>({...part,route:plan.page.route})));
    // Keep registry entries independent. No cyclic data, no selector derived from user-facing names.
    const plan={...first,access:base.access??"read",parts,product,page:{...first.page,routes}};
    function sameRows(page){return page.rows.map(row=>row.secondary?2:1).join(",")}
    const css=results.map(({plan,css})=>'@scope (:root[data-o-route="'+plan.page.route+'"]) {\n'+
      (studio?css.replace(/:root(?=\s*\{)/g,":scope"):css)+'\n}').join('\n');
    return {plan,css};
  }
  const api={trace,compile,decide,bind,guide,task,intake,structure};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else globalThis.OrbitProduct=api;
})();
