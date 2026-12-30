// Resolve facts before presentation. Proposals never grant permission or become project locks.
(function(){
  "use strict";
  const node=typeof module!=="undefined"&&module.exports;
  const colors=node?require("./themes"):globalThis.OrbitThemes;
  const kit=node?require("./component"):globalThis.OrbitComponents;
  const matcher=node?require("./regional-match"):globalThis.OrbitRegional;
  const own=(o,k)=>Object.hasOwn(o,k),text=s=>typeof s==="string"&&s.trim();
  const geometry=["space","controlHeight","controlRadius","panelRadius"];
  const axes=new Set(["trend","signal","dimension","dependency","spatial","occupancy","conflict","ledger"]);
  const ratioOK=a=>Array.isArray(a)&&a.length===2&&a.every(n=>Number.isFinite(n)&&n>=.01&&n<=1000);
  const allowed={navigation:["sidebar","top","local"],layout:["wide","stack","split","master-detail"],
    density:["compact","regular","open"],tone:["warm","cool","neutral","vivid","quiet"],
    theme:Object.keys(colors.themes),style:Object.keys(kit.styles),expression:Object.keys(kit.expressions),emphasis:Object.keys(kit.emphases)};
  function validate(k,val){
    if(!own(allowed,k)||!allowed[k].includes(val))throw Error("无效设计决定 "+k);
  }
  function record(x,key){
    if(!x||typeof x!=="object"||Array.isArray(x))throw Error("检查 "+key);
    return x;
  }
  // Automatic colour is a fallback. Look at the focal object and the relationships
  // on this surface only. A module on another route cannot change the recommendation.
  function paletteFor(anchor,surface,{dim,field,density,editing,tone,openLight}){
    const {f,region:{kind}}=anchor;
    const art=f.image||f.preview||f.artwork||f.video;
    const contrast=f.baseline||f.forecast||kind==="change";
    const series=surface.some(a=>["trend","signal"].includes(a.region.kind));
    const paired=surface.some(a=>surface.some(z=>a.region.follows===z.region.key));
    const timing=["occupancy","conflict","schedule","distribution"].includes(kind);
    const steps=f.stage&&(f.owner||f.deadline)||kind==="transition";
    const progress=f.completed&&f.total||f.used&&f.capacity;
    const quiet=tone==="quiet",neutral=tone==="neutral",vivid=tone==="vivid";
    // No explicit viewing condition. Consider the visual evidence, never the industry.
    const contrastSurface=openLight&&!tone&&(art&&(steps||f.video||series)||
      kind==="signal"&&(contrast||f.alert)||series&&paired&&contrast&&!editing);
    if(dim||contrastSurface){
      if(neutral||!tone&&(art||kind==="reading"))return ["glass","neutral","暗底保留内容原色，靠明度和线型分层"];
      if(vivid||!tone&&(kind==="signal"||progress&&!contrast))return ["commerce","vivid","暗底只提亮关键读数，对照色留给辅助系列"];
      if(tone==="cool"||!tone&&(series||contrast||timing||paired))return ["fleet","cool","暗底用浅金与蓝区分选中对象和对照依据"];
      return ["production","warm","长时查看用暖白读数，铜杏只标当前项"];
    }
    if(neutral||!tone&&art)return f.alert||f.issue?["robot","neutral","石墨操作与风险标记分离"]:["ink","neutral","中性表面保留对象原色与读数层级"];
    if(quiet)return steps?["hiring","quiet","柔和分组底区分阶段，深绿标当前项"]:["paper","quiet","暖白底减少连续阅读干扰"];
    if(tone==="warm")return editing||contrast?["amber","warm","陶土标当前项，靛蓝保留给对照"]:["paper","quiet","暖白底与深墨文字区分阅读层次"];
    if(vivid||!tone&&field)return progress&&!field?["violet","vivid","突出当前进度，辅色只标对照"]:["teal","vivid","高辨识主色定位触控目标，反馈另标状态"];
    if(timing)return ["flight","cool","靛色标定位对象，赤陶标对照时段，重叠另加边界"];
    if(!tone&&(f.alert||f.issue||kind==="signal"))return ["robot","neutral","石墨读数区分告警，异常另配文字和形状"];
    if(contrast||series&&paired)return ["stats","cool","主值与对照分别用深紫和琥珀，联动读数沿用系列色"];
    if(paired||["spatial","dependency"].includes(kind))return ["logistics","cool","统一来源与明细的选中色，独立比较另用陶土"];
    if(series||tone==="cool")return ["blue","cool","群青标主线或当前项，其余信息按明度降阶"];
    if(progress)return ["violet","vivid","鸢尾紫标进度与当前值，分母保留深色文字"];
    if(steps)return ["hiring","quiet","按阶段用低饱和底分组，负责人和主操作就近辨认"];
    if(editing)return ["amber","warm","待办理对象与下一步共用陶土强调"];
    return density==="compact"?["ink","neutral","密集核对以灰阶和字重突出当前行"]:["paper","quiet","连续阅读用暖白底与深墨文字"];
  }
  function benchmarkFor({region:{kind,key},f,facts},surface,scope){
    const detail=surface.find(a=>a.region.follows===key);
    const hint=(id,focus)=>({region:key,id,focus});
    if(f.image||f.artwork||f.preview||f.video)
      return hint("reelink","原图与名称共用识别区，阶段和操作紧邻所属对象。缺图时保留名称与位置");
    if(kind==="signal"||(facts?facts.trend:kind==="trend"||f.time&&f.metric&&(f.baseline||f.forecast)&&
      scope.sameUnit!==false&&scope.sameDimension!==false&&!matcher.instant(scope,f)))
      return hint("waveon",(f.baseline||f.forecast?"同量纲主线和对照共用刻度，线型与图例一致":"主图标明刻度与精确读数，缺测处断开")+
        (detail?"。移开指针后选中点与「"+detail.region.name+"」仍定位同一时刻":"。单指标省去切换，选中后保留读数和单位"));
    if(facts?facts.capacity:f.total&&f.completed||f.capacity&&(f.used||f.load))
      return hint("commerce",f.forecast?"主值、预测和上限就近对读，差额带方向和时间范围，超限另标状态":
        "主值与分母共用范围，单位贴近读数，缺少分母时保留实际值并撤去比例");
    if(f.group&&(!f.record||kind==="group")&&(f.metric||f.amount||f.quantity))
      return hint("commerce","分组值与总量共用范围，占比注明分母并在窄栏保留读数，缺分母时仅显示原值");
    if(f.record&&f.stage&&(f.owner||f.deadline))
      return hint("reelink","编号与阶段同组，负责人或期限紧邻对应对象。切换记录后核对状态与可用动作");
  }
  function resolve(b,v,w){
    const {reuse:current,intent,craft,product,studio,coordinated}=matcher.route(b);
    const suite=studio&&b[Symbol.for("orbit.product")];
    const crafted=matcher.route(b).crafted;
    const independent=/^v?1\.10\.1[012]$/.test(b.version);
    const authoredFirst=matcher.route(b).authored;
    const decisions={},conflicts=[],constraints=record(b.constraints??{},"constraints"),why={...record(v.why??{},"why")};
    for(const [k,c] of Object.entries(constraints)){
      validate(k,c?.value);
      if(!["user","project"].includes(c.source)||!text(c.evidence)||c.source==="user"&&!b.goal.includes(c.evidence))
        throw Error("请给出用户原文或项目依据 "+k);
    }
    for(const [k,r] of Object.entries(why))if(!(own(allowed,k)||current&&k==="rows"||w.flow&&k==="spotlight")||!text(r))throw Error("核对设计依据 "+k);
    const issue=(field,reason)=>conflicts.push({field,reason});
    if(crafted)for(const k of Object.keys(why)){
      if(!/\p{L}/u.test(why[k])){if(k!=="navigation")issue(k,"依据缺少有效内容");delete why[k]}
    }
    function use(field,value,source,reason){
      decisions[field]={value,source,reason};return value;
    }
    // A conflicting hard request is surfaced. Never silently demote it to a recommendation.
    function pick(k,auto,reason,blocked=()=>"",justify=false){
      const hard=constraints[k],candidate=hard?.value??v[k]??b[k];
      if(candidate===undefined)return use(k,auto,"auto",reason);
      validate(k,candidate);
      const problem=blocked(candidate);
      if(problem)issue(k,problem);
      if(hard)return use(k,candidate,hard.source,hard.evidence);
      const basis=why[k]||(current&&v[k]!==undefined&&(k==="layout"||k==="navigation")&&v.structure);
      if(!problem&&candidate!==auto&&justify&&!basis&&!intent)issue(k,"建议与任务推导冲突，缺少取舍依据");
      else if(!problem)return use(k,candidate,"author",basis||"自主选择");
      return use(k,auto,"auto",reason);
    }
    const modules=b.modules??[];
    if(!Array.isArray(modules)||modules.some(m=>!text(m))||new Set(modules).size!==modules.length)throw Error("模块名必须唯一");
    if(b.viewportWidth!==undefined&&(!Number.isSafeInteger(b.viewportWidth)||b.viewportWidth<240))throw Error("请核对设计视口");
    const host=b.system,locked=!!host?.designLock||b.projectMode==="existing";
    const main=w.main.region,axis=axes.has(main.kind),frequent=b.frequency==="high",field=b.environment==="field",dim=b.environment==="dim";
    const f=w.main.f,art=!!(f.image||f.artwork||f.preview||f.video),numeric=w.main.model.types.numeric.length;
    // A follow edge alone does not make its target a permanent detail pane.
    function placement(r){
      if(r===main)return "main";
      if(r.placement)return r.placement;
      if(r.kind==="trace")return "history";
      // An exclusive count filter for the main list stays with that list.
      // Never absorb another record set on the strength of a status column.
      if(coordinated&&!r.intent.target&&!r.follows&&main.intent.target&&
         w.parts.some(p=>p.scope===r.name&&p.id==="ui-segment"&&p.props?.variant==="counts")){
        const filter=b.scopes[r.name],list=b.scopes[main.name];
        if((!filter.object||!list.object||filter.object===list.object)&&
           ["stage","group"].some(k=>filter.fields[k]&&list.fields[k]))return "same";
      }
      const linked=r.follows===main.key||main.follows===r.key;
      if(intent&&r.follows&&!linked){
        const source=w.all.find(a=>a.region.key===r.follows).region;
        const parent=placement(source);
        if(parent==="action"||parent==="history")return parent;
        return r.kind==="input"?"action":"same";
      }
      if(linked&&r.intent.resource&&r.intent.interval.length&&["schedule","conflict","occupancy"].includes(r.kind))return "action";
      if(r.intent.operation==="process"&&!linked)return r.kind==="input"?"action":"module";
      if(linked&&["inspect","reading","identify"].includes(r.kind))return "selection";
      if(linked||r.kind==="capacity"||r.kind==="group"&&r.intent.resource&&main.intent.resource)return "same";
      return "module";
    }
    if(main.placement)throw Error("主判断不能另设 placement");
    const regions=w.all.map(({region:r})=>({key:r.key,name:r.name,kind:r.kind,relation:placement(r),
      ...(r.resolved?{resolved:r.resolved}:{}),
      ...(r.follows?{follows:r.follows}:{}),...(r.minItems?{minItems:r.minItems}:{}),...(r.minWidth?{minWidth:r.minWidth}:{})}));
    const inline=r=>r.relation==="same"||r.relation==="selection";
    const available=regions.filter(inline);
    const areas=new Map(w.all.map(a=>[a.region.key,a]));
    const area=r=>areas.get(r.key);
    const rank=r=>{
      const a=area(r);
      return (r.relation==="selection"?60:0)+(a.region.placement==="same"?30:0)+(r.follows===main.key?14:0)+
        (a.f.zone&&a.f.stage?6:0)+(a.region.intent.operation==="process"?0:4)+(r.kind==="capacity"?-8:0);
    };
    // Workspace is already sorted by stable ID. Ties are not decided by input order.
    available.sort((a,b)=>rank(b)-rank(a));
    const byName=n=>regions.find(r=>r.name===n)||regions.find(r=>r.key===n);
    if(regions.some(r=>byName(r.key)!==r))throw Error("区域名称和 id 存在歧义");
    const proposal=v.spotlight===undefined?byName(main.key):byName(v.spotlight);
    const substitute=!authoredFirst&&proposal&&w.flow&&proposal.key!==main.key&&!v.answer&&!why.spotlight&&
      (w.flow.action||w.flow.kind==="monitor")&&!(b.scopes?.[proposal.name]?.decisive);
    const spot=substitute?byName(main.key):proposal;
    if(!proposal||proposal.key!==main.key&&!inline(proposal))throw Error("视觉重点需要可见的具体区域");
    use("spotlight",spot.key,substitute?"auto":v.spotlight?"author":"auto",
      substitute?"优先首要对象与动作。另设主角时用 why.spotlight 说明两者的关系":w.flow&&why.spotlight||v.focus||spot.name);
    const used=new Set();
    const bind=n=>{
      const r=byName(n);
      if(!r||used.has(r.key)||!(inline(r)||r.relation==="main"))throw Error("区域重复、未知或仅办理时可见 "+n);
      used.add(r.key);return r.key;
    };
    // The author can own placement while the shell keeps routes and navigation.
    const handoff=craft&&v.rows==="host";
    const freeLayout=handoff&&!locked&&!constraints.layout;
    if(handoff&&!freeLayout)issue("rows","自排与明确的布局约束冲突，保留原约束");
    if(freeLayout&&(v.layout||v.columns))throw Error("自排 rows 不同时指定 layout 或 columns");
    if(!handoff&&v.rows!==undefined&&(!Array.isArray(v.rows)||!v.rows.length))throw Error("rows 需要真实区域");
    const rows=(handoff?[]:v.rows||[]).map(row=>{
      if(row.ratio!==undefined&&(!row.secondary||!ratioOK(row.ratio)))throw Error("检查分区比例");
      return {primary:bind(row.primary),...(row.secondary?{secondary:bind(row.secondary),ratio:row.ratio}:{})};
    });
    // A local row can be the entire proposal. Keep the main work surface free.
    if(current&&rows.length&&!used.has(main.key))rows.unshift({primary:bind(main.key)});
    const lead=rows.find(r=>r.primary===main.key);
    if(rows.length&&!lead)throw Error("主判断须放在一行的主区");
    const selection=available.find(r=>r.relation==="selection"&&(!current||!r.follows||r.follows===main.key));
    if(lead&&selection&&lead.secondary!==selection.key){
      if(current&&used.delete(selection.key)){
        const i=rows.findIndex(r=>r.primary===selection.key||r.secondary===selection.key);
        const other=[rows[i].primary,rows[i].secondary].find(key=>key&&key!==selection.key);
        rows.splice(i,1,...(other?[{primary:other}]:[]));
      }
      if(!used.has(selection.key)){
        issue("rows","保留当前选择和详情的绑定，其他证据另行显示");
        used.delete(lead.secondary);lead.secondary=selection.key;used.add(selection.key);delete lead.ratio;
      }else issue("rows","联动详情已单独排布，须自行验证联动和返回");
    }
    if(current&&lead&&constraints.layout?.value==="split"&&!rows.some(r=>r.secondary)&&available.length){
      const peer=available[0].key,index=rows.findIndex(r=>r.primary===peer);
      if(index>=0)rows.splice(index,1);
      lead.secondary=peer;used.add(peer);
      issue("rows","按明确的双栏要求重排单列建议");
    }
    // A record's history is reached through that record. Independent archives are modules.
    const workspaces=regions.filter(r=>r.relation==="module"||!intent&&r.relation==="history");
    const multiple=modules.length?modules.length>1:workspaces.length>0;
    const fact=b.scopes?.[spot.name]||b;
    const mainRead=product&&(fact.decisive||v.answer?.value);
    const narrative=product&&["reading","identify","media"].includes(spot.kind);
    const task=b.scopes?.[main.name]||b;
    const purpose=w.flow?w.flow.kind:main.kind==="trace"||f.event&&f.time?"history":art?"identify":
      ["spatial","occupancy","schedule","conflict","dimension"].includes(main.kind)||f.group&&f.resource?"locate":
      ["signal","trend"].includes(main.kind)?"signals":main.kind==="reading"?"read":
      available.length&&(f.alert||available.some(r=>area(r).facts?.trend))?"monitor":
      f.query&&(task.count??task.pageSize)>8?"lookup":
      regions.some(r=>r.relation==="action")||main.intent.operation==="process"?"process":
      mainRead||f.baseline||f.forecast||w.main.facts?.capacity?"compare":"lookup";
    const pattern=w.flow?.pattern||{history:"按事件前后与对象回溯，关联明细按需展开",identify:"用可辨识对象建立主次，阶段、期限和行动紧邻对象",
      locate:"先按位置或维度辨认分布，再定位具体对象",signals:"连续刻度与精确读数相邻，当前点联动证据",
      read:"控制阅读宽度，操作不打断正文",monitor:"先看异常与影响，保留趋势和处置入口",
      lookup:"稳定列轴便于扫描，核对对象后就近操作",process:"保留正在处理的对象、依据、动作和返回位置",
      compare:"主值与同口径依据就近对读，次要解释按需展开"}[purpose];
    const volume=task.count??task.pageSize;
    const localDensity=purpose==="identify"||purpose==="read"?"open":
      ["lookup","history"].includes(purpose)&&(volume>8||task.pageSize>=8||Object.keys(f).length>6)?"compact":"regular";
    const density=pick("density",field?"open":suite?localDensity:narrative?"open":mainRead&&spot.kind!=="ledger"?"regular":frequent||w.main.model.density==="compact"?"compact":art?"open":"regular",suite?pattern:"内容密度、使用频率和操作环境");
    const gap=(craft?host?.space??v.sizing?.space:undefined)??(density==="compact"?14:density==="open"?24:18);
    const min=r=>r?.minWidth||(axes.has(r?.kind)?480:r?.kind==="triage"?380:300);
    const first=regions.find(r=>r.key===main.key);
    const width=b.viewportWidth||1440,rail=Math.min(254,Math.max(210,width*.156));
    // Match .o-content, the density-specific padding in page-plan and page-shell's drawer.
    const pad=Math.max(28,Math.min(crafted?96:76,width*(intent&&density==="open"?.049:intent&&density==="compact"?.033:crafted?.042:.04)));
    const space=aside=>intent?Math.floor(Math.min(width-(width<=860?0:aside),crafted?Infinity:1840)-pad):width-aside-pad;
    const labels=intent&&!modules.length&&multiple?[main.name,...workspaces.map(r=>r.name)]:modules;
    const labelWidth=labels.reduce((n,m)=>n+Array.from(m).reduce((s,c)=>s+(/[\x00-\x7f]/.test(c)?8:15),0)+46,300);
    const topFits=labelWidth<=width-pad;
    const request=constraints.layout?.value??v.layout??b.layout;
    const linked=r=>r.follows===main.key||main.follows===r.key||main.intent.resource&&area(r).region.intent.resource;
    const splitMin=current?44*16:0; // page-shell resolves 44rem again against the actual root size.
    const canPair=(a,z)=>space(intent&&!topFits&&multiple?52:0)>=Math.max(splitMin,min(a)+min(z)+gap);
    const peers=(a,z)=>a!==z&&canPair(a,z)&&["time","resource","group"].some(k=>area(a).f[k]&&area(z).f[k]);
    // Concurrent evidence need not share either a selection or a row with the main object.
    let pair=lead?regions.find(r=>r.key===lead.secondary):(current&&selection)||available[0];
    if(freeLayout)pair=undefined;
    else if(intent&&!locked&&!["wide","stack"].includes(request)){
      // Reserve source and dependent together, even when they need consecutive rows.
      // Only unattached regions may subsequently be paired on a shared reading axis.
      const free=new Set([first,...available].filter(r=>!used.has(r.key)));
      const groups=[];
      const group=(a,z,required=false)=>{
        free.delete(a);free.delete(z);
        groups.push({a,z,beside:required||a===first&&!!v.columns||canPair(a,z)});
      };
      if(!lead&&selection)group(first,selection,true);
      for(const a of [first,...available]){
        if(!free.has(a))continue;
        const z=available.find(r=>free.has(r)&&(r.follows===a.key||a===first&&a.follows===r.key));
        if(z)group(a,z);
      }
      if(free.has(first)){
        const resource=available.find(r=>free.has(r)&&linked(r));
        if(resource)group(first,resource);
      }
      for(const a of [...free].sort((x,y)=>min(y)-min(x))){
        if(!free.has(a))continue;
        const z=[...free].find(r=>peers(a,r));
        if(z)group(z===first?z:a,z===first?a:z);
      }
      if(free.has(first)&&free.size>1&&(v.columns||request==="split"&&!groups.some(g=>g.beside)))
        group(first,available.find(r=>free.has(r)),true);
      if(!lead){
        const mainRow=groups.find(g=>g.a===first);
        pair=mainRow?.beside?mainRow.z:undefined;
        rows.push({primary:bind(first.key),...(pair?{secondary:bind(pair.key)}:{})});
        if(mainRow&&!pair)rows.push({primary:bind(mainRow.z.key)});
      }
      for(const {a,z,beside} of groups)if(a!==first){
        rows.push({primary:bind(a.key),...(beside?{secondary:bind(z.key)}:{})});
        if(!beside)rows.push({primary:bind(z.key)});
      }
    }else if(current&&!intent&&!lead&&!selection&&request!=="split"&&!v.columns){
      const others=available.filter(r=>r.relation==="same"&&!linked(r)).sort((x,y)=>min(y)-min(x));
      pair=available.find(r=>linked(r)&&canPair(first,r))||others.find(r=>peers(first,r));
      if(!pair&&!request){
        for(const a of others){
          const z=others.find(r=>peers(a,r));
          if(!z)continue;
          rows.push({primary:bind(main.key)},{primary:bind(a.key),secondary:bind(z.key)});
          break;
        }
      }
    }
    const selected=current?!!pair&&pair===selection:pair?.relation==="selection";
    const target=selected?"master-detail":rows.some(r=>r.secondary)||pair&&(current||pair.kind!=="capacity"||!axis)?"split":main.kind==="reading"?"stack":"wide";
    const layoutReason=selected?"选择对象后联动并能返回":target!=="split"?"保证单一内容的阅读宽度":
      current&&!pair?"主体独占一行，其他证据局部并排":current&&!linked(pair)?"并排核对，保留各自的范围":"相互依赖的证据同屏";
    const layout=locked?use("layout","host","project","沿用宿主"):
      freeLayout?use("layout","free","author",why.rows||v.structure||(suite?pattern:"按对象关系自主排布")):pick("layout",target,
      layoutReason,
      l=>selected&&l!=="master-detail"?"保留选择联动和返回，强制其他结构需自行实现":l==="master-detail"&&!selected?"无选中联动关系":l==="split"&&!pair&&!rows.some(r=>r.secondary)?"缺少可同屏次区":
        (l==="stack"||l==="wide")&&rows.some(r=>r.secondary)?"局部并排与布局冲突":"",selected||axis);
    const paired=["split","master-detail"].includes(layout)&&pair;
    if(v.columns!==undefined&&!ratioOK(v.columns))throw Error("整页双栏需要两个正数权重");
    if(!locked&&["wide","stack"].includes(layout))for(const row of rows){
      used.delete(row.secondary);delete row.secondary;delete row.ratio;
    }
    const minContentWidth=Math.max(paired||rows.some(r=>r.secondary)?splitMin:0,min(first)+(paired?min(pair)+gap:0),
      ...(intent?available.map(min):[]),
      ...rows.map(row=>min(byName(row.primary))+(row.secondary?min(byName(row.secondary))+gap:0)));
    const fits=space(rail)>=minContentWidth;
    const switchOften=frequent&&(modules.length>3||workspaces.length>0&&!axis)||workspaces.length>2;
    const nav=!multiple?"local":suite?suite.navigation:!topFits||switchOften&&fits?"sidebar":"top";
    const navigation=locked?use("navigation","host","project","沿用宿主"):pick("navigation",nav,
      suite?suite.reason:!multiple?"保留本任务上下文":!topFits?"入口宽度超出顶栏":nav==="sidebar"?"频繁切换且常驻入口后仍能同屏":"共享工作面，保留连续内容净宽",
      n=>n==="local"&&multiple?"多个独立入口需要导航":n==="top"&&!(suite?suite.topFits:topFits)?"导航标题超过可用宽度":
        !independent&&crafted&&suite&&b.preferences?.navigation&&n!==nav&&!constraints.navigation?"保留项目导航偏好与必要净宽":
        !authoredFirst&&crafted&&suite&&n!==nav&&!constraints.navigation&&!why.navigation?"改变导航应说明需要保留的证据、切换路径或净宽":
        !crafted&&suite&&n==="top"&&nav==="sidebar"&&suite.continuous&&!why.navigation&&!constraints.navigation?"高频切换时保留工作区入口，核对必要列宽和改用顶部的依据":
        crafted&&suite&&n==="sidebar"&&suite.minimum!=null&&suite.minimum>suite.available&&suite.topFits?"必要工作区在侧栏展开后不足":
        !suite&&n==="sidebar"&&!fits&&topFits?"常驻侧栏会压缩主工作面":"",true);
    const net=space(navigation==="sidebar"?(fits?rail:intent?52:0):0)-gap;
    function balance(a,z,weights){
      const left=min(a),right=min(z);
      if(net<left+right||intent&&net+gap<splitMin){issue("columns","净宽不足，按容器宽度重排");return intent?weights:[left,right]}
      const proportion=weights[0]/(weights[0]+weights[1]);
      if(net*proportion>=left&&net*(1-proportion)>=right)return weights;
      const x=Math.max(left,Math.min(net-right,Math.round(net*proportion)));
      issue("columns","已按两区阅读下限调整比例");return [x,Math.round(net-x)];
    }
    const authored=paired&&(lead?.ratio||v.columns);
    let ratio=paired?(authored||(selected?[2,3]:current&&!linked(pair)?[1,1]:axis?[2,1]:[7,6])):[1,1];
    if(!freeLayout){
      if(!rows.length)rows.push({primary:main.key,...(paired?{secondary:pair.key}:{})});
      for(const a of available)if(!used.has(a.key)&&(!paired||a!==pair))rows.push({primary:a.key});
    }
    for(const row of rows)if(row.secondary){
      row.ratio=balance(byName(row.primary),byName(row.secondary),row.ratio||(row.primary===main.key?ratio:[1,1]));
      if(row.primary===main.key)ratio=row.ratio;
    }
    if(current){
      if(!paired)pair=undefined;
      const composition=freeLayout?"free":selected&&paired?"master-detail":pair&&linked(pair)?"primary-secondary":
        rows.some(r=>r.secondary)?"parallel":"independent";
      const source=locked?"project":v.rows&&!conflicts.some(c=>c.field==="rows")&&layout===target?"author":decisions.layout.source;
      const reason=source==="author"&&v.rows&&!handoff?(why.rows||why.layout||v.structure||v.focus||"按对象指定各行和局部比例"):decisions.layout.reason;
      if(decisions.layout.source==="auto"&&source==="author")use("layout",layout,source,reason);
      use("rows",rows,source,reason);
      use("composition",composition,source,reason);
    }
    const surface=[area(spot),...[first,...available].filter(r=>r!==spot).map(area)];
    const comparison=f.baseline||f.forecast||axis&&f.group||main.kind==="change";
    let tone,fallback,colourReason;
    if(intent){
      const editing=surface.some(a=>a.region.intent.receipt)||
        regions.some(r=>r.relation==="action"&&area(r).region.intent.access!=="read");
      const [key,mood,reason]=paletteFor(area(spot),surface,{dim,field,density,editing,openLight:craft&&!b.environment,
        tone:constraints.tone?.value??v.tone??b.tone});
      tone=pick("tone",mood,"依据重点对象、使用环境与同页证据");
      fallback=key;colourReason=reason;
    }else{
      const editing=main.intent.access!=="read"&&(main.intent.operation==="process"||regions.some(r=>r.relation==="action"));
      const purpose=field?["vivid","现场操作要能迅速定位控件"]:art?["neutral","中性底保留图像原色"]:
        comparison?["cool","区分当前值和对照系列"]:editing?["warm","突出办理动作和当前记录"]:
        density==="compact"?["neutral","密集核对只强调当前项"]:["quiet","连续阅读减少底色干扰"];
      const themeTone=art?"neutral":field?"vivid":axis||numeric>1?"cool":frequent&&workspaces.length?"warm":frequent?"neutral":"quiet";
      tone=pick("tone",current?purpose[0]:themeTone,current?purpose[1]:"内容、环境和比较关系");
      const defaults=dim?{neutral:"glass",cool:"fleet",warm:"production",vivid:"commerce",quiet:"production"}:
        {neutral:art?"robot":"ink",cool:numeric>1?"stats":axis?"logistics":"blue",warm:frequent?"amber":"paper",vivid:field?"teal":numeric?"flight":"violet",quiet:frequent?"hiring":"paper"};
      fallback=current&&!dim?{neutral:"ink",cool:"blue",warm:density==="compact"?"amber":"paper",vivid:"teal",quiet:"paper"}[tone]:defaults[tone];
      colourReason=current?(dim?"暗环境，":"")+decisions.tone.reason:"依据明度、内容和色调";
    }
    if(suite){fallback=suite.theme;colourReason=suite.basis}
    const prefer=w.flow&&!constraints.theme&&!host&&(!why.theme||!independent&&crafted&&b.preferences?.mode)&&(b.preferences?.mode||suite?.reasonedMode&&suite.readingMode);
    if(w.flow&&!suite&&b.preferences?.mode&&!dim&&!field&&!constraints.theme&&!host&&colors.themes[fallback].mode!==b.preferences.mode)
      fallback=b.preferences.mode==="dark"?"glass":"ink";
    const clash=t=>!authoredFirst&&prefer&&t.mode!==prefer&&!dim&&!field;
    let theme,palette;
    const unsafe=t=>[t.canvas,t.surface].some(bg=>colors.contrast(t.ink,bg)<4.5);
    if(host){
      theme=use("theme","project","project","项目色板");
      if(constraints.theme)issue("theme","项目色板与明确主题需协调");
    }else if(v.palette&&!constraints.theme){
      const candidate=Object.fromEntries(Object.entries(v.palette).filter(([k])=>!geometry.includes(k)));
      const check=colors.project(candidate);
      if(unsafe(candidate)||dim&&check.mode!=="dark"){
        issue("theme","自配色与内容可读性或明确的暗环境冲突");
        theme=use("theme",fallback,"auto","环境或前景对比");
      }else if(clash(check)){
        theme=use("theme",fallback,"auto","按整套阅读环境补全明度，另选明度可写 why.theme");
      }else{
        palette=candidate;theme=use("theme","custom","author",why.theme||(crafted?"作者自配，复核选态、文字与数据标识":candidate.name));
      }
    }else if(v.theme&&clash(colors.themes[v.theme]))theme=use("theme",fallback,"auto","沿用整套阅读明度，另选明度可写 why.theme");
    else theme=pick("theme",fallback,colourReason,k=>dim&&colors.themes[k].mode!=="dark"?"暗环境下需要复核明度":"");
    const style=host?.designLock?use("style",host.designLock.style,"project","锁定材质"):pick("style",
      field?"spatial":dim||craft&&colors.themes[theme]?.mode==="dark"||suite&&palette&&colors.project(palette).mode==="dark"?"immersive":
      suite?suite.continuous?"workstation":"minimal":art||density==="open"?"soft":density==="compact"?numeric>1?"industrial":"workstation":"minimal","操作密度及内容材质");
    const avoid=host?.preferences?.avoidExpressions||[];
    const initial=[suite?.expression,suite?null:w.context.expression,"refined",...Object.keys(kit.expressions)].find(k=>k&&!avoid.includes(k));
    if(constraints.expression&&avoid.includes(constraints.expression.value))throw Error("指定字阶与项目排除项冲突");
    const expression=!constraints.expression&&host?.preferences?.preferredExpression?use("expression",host.preferences.preferredExpression,"project","项目字阶"):
      pick("expression",initial,"主体读数与内容类型",k=>avoid.includes(k)?"项目排除该表达":"");
    const emphasis=host?.designLock?use("emphasis","micro","project","沿用宿主"):pick("emphasis",
      mainRead&&!v.answer?.compare?"feature":f.baseline||f.forecast||main.kind==="change"?"dual":art?"feature":
      suite&&["monitor","signals","locate"].includes(purpose)||axis&&f.group?"series":suite&&purpose==="history"||main.kind==="reading"?"muted":"micro","区分比较、对象和附属信息");
    const sizing={...record(v.sizing??{},"sizing")};
    if(Object.keys(sizing).some(k=>!geometry.includes(k)))throw Error("sizing 仅设置间距和尺寸");
    kit.validate({system:{name:"尺寸",...sizing}});
    if(host)for(const k of geometry)if(host[k]!==undefined)sizing[k]=host[k];
    if(field&&!host)sizing.controlHeight=Math.max(44,sizing.controlHeight||kit.styles[style].controlHeight);
    if(!freeLayout)use("columns",ratio,authored?"author":"auto","应用分区净宽下限后的主行比例");
    use("sizing",sizing,host?"project":v.sizing?"author":"auto","控件和面板尺寸独立于颜色");
    if(locked)for(const k of ["layout","navigation"])if(constraints[k])issue(k,"请核对项目锁定结构与要求");
    if(host?.designLock)for(const k of ["style","emphasis"])if(constraints[k]&&constraints[k].value!==decisions[k].value)issue(k,"要求与宿主设计锁冲突");
    const visible=regions.filter(r=>{
      const early=intent?b.scopes?.[r.name]?.firstScreen:undefined;
      if(early!==undefined&&typeof early!=="boolean")throw Error("firstScreen 使用布尔值");
      if(authoredFirst&&r.key===v.answer?.key&&inline(r))return true;
      if(r.relation==="main"||r===spot||r.relation==="selection"&&!(product&&early===false))return true;
      if(early!==undefined)return early&&inline(r);
      return r===pair||r.relation==="same"&&(r.minItems||r.minWidth||area(r).region.placement==="same");
    }).map(r=>r.key);
    const page={navigation,layout,density,...(freeLayout?{}:{ratio}),regions,rows,visible,spotlight:spot.key,primary:main.key,
      ...(craft&&constraints.layout?{layoutRequired:true}:{}),
      ...(pair?{secondary:pair.key}:{}),minContentWidth,modules,decisions,conflicts,
      reason:decisions.navigation.reason,rule:decisions.layout.reason,color:tone,
      reference:axis?"series":art?"object":main.intent.operation==="process"?"queue":numeric?"measure":"collection",
      ...(dim||field?{environment:b.environment}:{})};
    if(studio){
      if(crafted)page.fit={recommended:constraints.navigation?.value||nav,selected:navigation,
        usable:net+gap,minimum:minContentWidth,source:decisions.navigation.source};
      page.purpose=purpose;
      if(w.flow)page.flow={...w.flow,...(w.mode.reduced?{modeReason:w.mode.reason}:{})};
      if(suite&&spot.key!==main.key&&!v.answer?.action)
        page.attention={primary:main.key,spotlight:spot.key,review:"核对视觉重点旁能否找到首要任务、对应对象和下一步"};
    }
    if(current){
      page.composition=decisions.composition.value;
      if(intent){
        page.benchmarks=surface.map(a=>benchmarkFor(a,surface,b.scopes?.[a.region.name]||b)).filter(Boolean);
        if(w.flow){
          const same=page.benchmarks.find(item=>item.region===main.key&&item.id===w.flow.reference);
          page.benchmarks=[same||{id:w.flow.reference,region:main.key,focus:w.flow.pattern},
            ...page.benchmarks.filter(item=>item!==same&&item.region!==main.key)];
        }
        if(suite&&!page.benchmarks.some(mark=>mark.region===main.key)){
          const id=({compare:"commerce",locate:"commerce",signals:"waveon",monitor:"waveon",identify:"reelink",process:"reelink"})[purpose]||"strata";
          page.benchmarks.push({id,region:main.key,focus:pattern});
        }
        if(page.benchmarks.length){
          const {id,focus}=page.benchmarks[0];
          page.benchmark={id,focus};
        }
      }else if(art)page.benchmark={id:"reelink",focus:"以原图辨认对象，名称、阶段和下一步紧邻对应对象"};
      else if(f.time&&(axis||comparison&&f.metric))page.benchmark={id:"waveon",focus:"弱化网格，游标和明细定位到同一时刻，保留读数与单位"};
      else if(numeric&&(f.total||f.capacity||f.group))page.benchmark={id:"commerce",focus:"主值与同范围的分解就近对读，核对分母和单位"};
    }
    return {page,choice:{theme,palette,style,expression,emphasis,sizing,inherited:!!host||decisions.theme.source!=="auto"},
      context:{frequent,reason:page.reason}};
  }
  const api={resolve};
  if(node)module.exports=api;else globalThis.OrbitDecision=api;
})();
