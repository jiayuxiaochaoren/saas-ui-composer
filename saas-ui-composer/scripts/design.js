// One working surface. The old structured compose API remains available to existing clients.
(function(){
  "use strict";
  const node=typeof module!=="undefined" && module.exports;
  if(node && require.main===module && require("./version-entry.cjs")(__filename))return;
  const kit=node?require("./component"):globalThis.OrbitComponents;
  const colors=node?require("./themes"):globalThis.OrbitThemes;
  const own=(obj,key)=>Object.hasOwn(obj,key);
  // This ordered set describes data relationships, never industry names or sample IDs.
  // Each entry controls the actual CSS grid, the reading axis and the responsive priority.
  const forms={
    change:["前后对读","以同一对象和相同单位对齐两侧，突出变动项。","1fr 1fr","ink","swiss","minimal"],
    spatial:["位置与范围","把位置和边界作为主操作面，选中位置显示该对象，未知位置单列。","minmax(0,1fr) minmax(16rem,24%)","fleet","instrument","immersive"],
    network:["路径与依赖","沿有向边说明来源和影响，选择节点时只强调相关路径。","1fr","teal","bauhaus","minimal"],
    signal:["连续信号","让时间和幅度占据主体，游标共用刻度，缺失区间断开。","1fr","commerce","instrument","workstation"],
    interval:["资源占用","同一资源共用时间尺，标出起止、空档和相交原因。","1fr","flight","data","workstation"],
    sequence:["顺序与操作","按真实先后或可调整顺序组织，当前项与下一步就近出现。","minmax(14rem,28%) minmax(0,1fr)","production","productivity","workstation"],
    media:["视觉识别","以可辨识内容为主，按原始比例呈现，选择与查看细节保持上下文。","repeat(auto-fit,minmax(min(100%,16rem),1fr))","paper","editorial","minimal"],
    reading:["阅读与标注","正文保留舒适行长，注释定位到原段，窄屏随文阅读。","minmax(0,42rem) minmax(14rem,1fr)","paper","japanese","minimal"],
    ledger:["金额与余额","让金额按币种和小数位对齐，分清明细与结余。","1fr","ink","ledger","industrial"],
    matrix:["交叉约束","共享行列轴，在交叉处直接判断数值和限制。","1fr","robot","swiss","industrial"],
    process:["阶段流转","按实际阶段组织对象，位置变化后保留对象身份与处理回执。","repeat(auto-fit,minmax(min(100%,17rem),1fr))","violet","bauhaus","soft"],
    capacity:["容量与余量","从用量和上限直接读出还可容纳多少，分母无效时只展示原数。","repeat(auto-fit,minmax(min(100%,20rem),1fr))","teal","nordic","spatial"],
    calendar:["日期和分布","以业务日期组织事件，同日多项保留独立入口。","1fr","hiring","airy","soft"],
    trend:["变化与异常","按测量时刻共享刻度，优先解释突变和异常，保留原值。","1fr","stats","data","minimal"],
    triage:["异常处置","按待判断事项定位对象，证据和操作跟随当前对象。","minmax(15rem,32%) minmax(0,1fr)","amber","productivity","minimal"],
    input:["连续录入","按输入顺序就近分组，派生结果跟随来源，保留就地校正。","minmax(0,42rem)","blue","refined","soft"],
    list:["集合比对","跨记录比较共用列轴，筛选作用域清楚，行级动作不分离。","1fr","logistics","swiss","minimal"],
    object:["对象与任务","让当前对象中最有辨识度的内容占主体，操作随对象出现。","1fr","ink","refined","minimal"]
  };
  // A cue can resolve several valid relationships. Never invent data for a mark.
  const cues={
    change:/前后对照|改动|差异|变更前|before and after/i,
    spatial:/坐标|位置分布|空间范围|选位|区域定位|平面位置|定位.*位置|coordinates/i,
    network:/依赖|影响路径|溯源|追溯|流向|上下游|来源和去向|trace back/i,
    signal:/波形|幅度|振幅|采样点|waveform/i,
    interval:/重叠|时间冲突|空档|起止|排期|排班|时间段|可用时段|overlap|time slot/i,
    sequence:/按顺序|调序|顺序调整|顺序播放|前后顺序|reorder/i,
    media:/看图|图像|照片|图片|实拍|图样|预览|样片|画面|photograph|preview/i,
    reading:/阅读|原文|段落|批注|逐字|全文|annotate/i,
    ledger:/对账|收支|核销|余额|结算|流水|差额|reconcile/i,
    matrix:/交叉|行列|规格组合|交配关系|cross.tab/i,
    process:/阶段|流转|推进|转移|stage/i,
    capacity:/余量|容量|可用量|满载|占用率|剩余名额|capacity/i,
    calendar:/按日|日历|每天|每日安排|跨周|calendar/i,
    trend:/变化趋势|趋势|走势|环比|同比|变化曲线|随时间|波动|trend/i,
    triage:/逐条处理|待办|待处理|逐项复核|处理异常|告警处置|triage/i,
    input:/录入|填写|建档|登记|填报|register|create a/i,
    list:/逐行|清单|批量|多条|检索|batch/i
  };
  function request(goal){
    return goal.split(/[，,。；;\n]/).filter(s=>!/^\s*(?:不需要|不要|禁止|无需|不允许|不能|不用|不做|without|do not)/i.test(s)).join(" ");
  }
  function relation(brief,fields={}){
    const ask=request(brief.goal),has=(...keys)=>keys.every(k=>own(fields,k));
    const valid={
      change:has("before","after"),signal:has("wave")||has("time","amplitude")||has("sampleRate","samples"),
      spatial:has("x","y")||has("lat","lng")||has("row","column","position")||has("geometry"),
      network:has("source","target")||has("from","to")||has("dependency")||has("related","record"),
      interval:has("start","end")||has("start","duration"),
      sequence:has("sequence")||has("orderIndex")||has("step")||cues.sequence.test(ask),
      media:has("image")||has("artwork")||has("preview")||has("video"),
      reading:has("text")||has("paragraph")||has("document"),
      ledger:has("amount")||has("balance")||has("currency","value"),
      matrix:has("row","column")||has("variant","quantity"),process:has("stage")&&cues.process.test(ask),
      capacity:has("capacity")&&(has("load")||has("used")),
      calendar:has("day")||has("date")&&cues.calendar.test(ask),
      trend:has("time")&&(has("metric")||has("quantity")||has("value")),
      triage:has("issue")||has("alert")||cues.triage.test(ask)
    };
    const eligible=Object.keys(valid).filter(k=>valid[k]);
    const choices=eligible.length?eligible:!Object.keys(fields).length?Object.keys(cues):[];
    // First declared priority wins. Order of JSON properties has no effect.
    const priority=ask.match(/(?:首要|重点|主要|优先|核心需求|首先|primarily|first priority)\s*([^ ]+)/i)?.[1];
    for(const text of [priority,ask])if(text){
      let first=Infinity,key;
      for(const k of choices){const i=text.search(cues[k]);if(i>=0&&i<first){first=i;key=k}}
      if(key)return key;
    }
    return eligible[0]||(cues.input.test(ask)?"input":cues.list.test(ask)||/对比|比较|compare/i.test(ask)?"list":"object");
  }
  function direction(brief,kind){
    const [title,,,base,language,finish]=forms[kind];
    const watch=/实时监控|持续监测|实时监测|持续监看|live monitoring/i.test(request(brief.goal));
    const dim=brief.environment==="dim",frequent=brief.frequency==="high";
    return {palette:watch?"production":dim&&colors.themes[base].mode!=="dark"?"glass":base,
      expression:watch?"instrument":language,style:brief.environment==="field"?"spatial":frequent||watch?"workstation":finish,
      reason:watch?"连续监看，关键读数和异常位置保持稳定":title,frequent};
  }
  // The main visual has a data source, a reading axis and an interaction.
  const marks={
    change:"同尺度并置，变化处直接标注，选中时两侧同步。",
    spatial:"按坐标或几何画可选区域，边界与命中区一致，保留方向和尺度。",
    network:"只连接已知关系，点选后沿真实方向追到源头。",
    signal:"按采样画连续线和共用游标，读数锚定时间。",
    interval:"按起止比例绘制区间，空缺和重叠直接可查。",
    sequence:"保留顺序标记，用相邻内容预示下一步。",
    media:"同类素材统一视角与光线，保留比例，选中后能检查局部。",
    reading:"用实际段落和边注建立节奏，证据锚定原句。",
    ledger:"用小数位和分隔线组织金额，选中差额可查构成。",
    matrix:"交点保留双轴上下文，用文字和形状共同表达可用性。",
    process:"让对象在阶段间保持可识别，移动后标出归属和结果。",
    capacity:"按共同分母绘制已用与可用段，阈值直接贴在分界。",
    calendar:"用日期网格承载事件密度，点选后展开当日事项。",
    trend:"用真实序列画主走势，比较线降阶，异常点可追到明细。",
    triage:"把异常证据放在处置动作旁，选择后只更新对应记录。",
    input:"用已填值生成即时结果或实物预览，错误贴近来源。",
    list:"比较列固定阅读轴，选中状态延伸到对应操作。",
    object:"用关键属性或对象结构组织主区，连接当前状态和下一步。"
  };
  function stage(kind,fields,locked){
    if(locked)return "host";
    if(["signal","trend","network","interval","calendar","capacity"].includes(kind)&&(fields.issue||fields.alert||fields.detail))return "split";
    if(["signal","trend","interval","sequence","network","calendar","matrix","ledger","list","change","process","spatial","reading","triage"].includes(kind))return "wide";
    return (["media","input"].includes(kind)||fields.issue||fields.related||fields.detail)?"split":"single";
  }
  // A scope is one comparable data set. Never join unrelated fields to fill a contract.
  function select(brief,fields,kind,permission){
    const ask=request(brief.goal);
    const parts=[];
    const lib=node?require("./library"):globalThis.OrbitLibrary;
    function region(data,requested,scope){
      const uses=new Set(requested);
      function suggest(capability,...roles){
        if(roles.every(k=>own(data,k)))uses.add(capability);
      }
      if(!scope){
        if(/搜索|检索|搜索框|search/i.test(ask))uses.add("search");
        if(/切换|分组查看|只看|switch/i.test(ask))uses.add("segment");
        const primary={change:"detail",ledger:"table",list:"table",matrix:"matrix",input:"field"};
        if(primary[kind])uses.add(primary[kind]);
      }
      // Infer independently. A comparison, an object and its history may all be visible.
      if(data.metric||data.quantity)suggest("trend","time");
      if(data.metric&&(data.group||data.product||data.resource||data.site))suggest("ranking");
      if(data.used||data.load)suggest("capacity","capacity");
      if(data.completed)suggest("progress","total");
      if(data.alert||data.stage)suggest("work-queue","record");
      if(data.related||data.event&&data.time)suggest("trace-records","record");
      if(data.detail||data.owner||data.issue)suggest("detail","record");
      if(data.resource&&data.zone&&data.stage){
        if(data.room&&data.position)suggest("resource-map");
        else suggest("resource-list");
      }
      suggest("gantt","project","record","start","end");
      suggest("board","project","record","stage");
      suggest("run-path","run","step","stage","tool","sequence");
      suggest("document","record","items");
      for(const capability of uses){
        if(typeof capability!=="string")throw Error("能力名应为字符串");
        const contract=lib.capabilities.find(c=>c.capability===capability);
        // Bind only roles consumed by this task, without guessing missing values.
        const roles=contract?.requires.flat()||[];
        const bindings=Object.fromEntries(Object.entries(data).filter(([r])=>roles.includes(r)||r==="currency"));
        const [entry]=lib.recommend(capability,bindings,{permission});
        const item={capability,...(scope?{scope}:{})};
        if(!entry){
          if(requested.includes(capability))parts.push({...item,custom:true});
          continue;
        }
        const {id,name,guide,interaction}=lib.inspect(entry.id);
        parts.push({...item,id,name,guide,interaction});
      }
    }
    region(fields,brief.needs||[]);
    if(own(brief,"scopes")){
      if(!brief.scopes||typeof brief.scopes!=="object"||Array.isArray(brief.scopes))throw Error("scopes 需要按业务范围命名");
      for(const [scope,group] of Object.entries(brief.scopes)){
        if(!scope.trim()||!group?.fields||!validFields(group.fields)||
          (group.needs!==undefined&&!Array.isArray(group.needs)))throw Error("业务范围需要 fields，可附 needs");
        region(group.fields,group.needs||[],scope);
      }
    }
    return parts;
  }
  const validFields=f=>typeof f==="object"&&!Array.isArray(f)&&Object.values(f).every(v=>typeof v==="string"&&v.trim());
  // Business facts and the author's choices are independent inputs. Only the latter
  // may supply a new palette. Keep untrusted free text out of CSS.
  function validateVision(v,page,decisions,intent,craft){
    if(!v||typeof v!=="object"||Array.isArray(v))throw Error("vision 需要一份设计决定");
    for(const k of ["focus","structure","graphic","style","expression","emphasis"])
      if(!(page&&v[k]===undefined)&&(typeof v[k]!=="string"||!v[k].trim()))throw Error("请确定 "+k);
    for(const k of Object.keys(v))if(!(craft&&k==="surface")&&!(intent&&["answer","sync","adapt"].includes(k))&&!(decisions&&["rows","why","sizing","spotlight"].includes(k))&&!(page&&["layout","navigation","density","tone"].includes(k))&&!["focus","structure","graphic","columns","mode","palette","theme","style","expression","emphasis"].includes(k))throw Error("未知设计选项 "+k);
    kit.validate(v);
    if(v.theme!==undefined&&!own(colors.themes,v.theme))throw Error("主题名无效");
    if(v.palette!==undefined){
      if(v.theme!==undefined||!v.palette||!["name","canvas","surface","ink","brand"].every(k=>own(v.palette,k))
        ||v.palette.designLock||v.palette.preferences)throw Error("自定 palette 需名称和四个基础色，与 theme 二选一");
      kit.validate({system:v.palette});
    }
    if(v.columns!==undefined&&(!Array.isArray(v.columns)||!v.columns.length||v.columns.length>6||
       !v.columns.every(x=>Number.isFinite(x)&&x>=.01&&x<=1000)))throw Error("columns 使用 1 至 6 个正数权重");
  }
  function emphasisFor(kind,f){
    if(kind==="change"||f.forecast||f.baseline)return "dual";
    if((kind==="trend"||kind==="signal")&&f.group)return "series";
    if(kind==="media"||kind==="capacity"||kind==="triage")return "feature";
    if(kind==="spatial"&&f.state)return "glow";
    return kind==="reading"?"muted":"micro";
  }
  // Author choices can refine the representation, never introduce fields,
  // capabilities, events or permissions. Only validated roles reach selectors.
  function validatedGap(key,id,zone,why,gap){
    const {kind,field,check,available,required}=gap||{};
    if(!["data","interaction","space","permission","expression"].includes(kind)||
       typeof field!=="string"||!own(zone.f,field)||
       typeof check!=="string"||!check.trim()||check.trim()===why.trim())
      throw Error(key+" 已匹配 "+id+"，先试内嵌、公开参数或外置操作。放弃整件时 gap 需写 kind、本区 field 和可复现的 check");
    if(kind==="space"&&!(Number.isFinite(available)&&Number.isFinite(required)&&required>available&&available>0))
      throw Error("空间缺口须提供实际净宽 available 和更大的必要宽度 required");
    return {kind,field,check,...(kind==="space"?{available,required}:{})};
  }
  function visualIntent(v,work,page,emphasis,craft,brief){
    const area=key=>work.all.find(x=>x.region.key===key);
    const intent={emphasis};
    if(v?.answer!==undefined){
      const a=v.answer,key=a?.key??page.spotlight,zone=area(key);
      const field=k=>typeof k==="string"&&/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(k)&&own(zone.f,k);
      const separate=(node?require("./regional-match"):globalThis.OrbitRegional).route(brief).authored;
      if(!zone||(separate?!page.visible.includes(key)||brief.scopes?.[zone.region.name]?.firstScreen===false:key!==page.spotlight)||!field(a?.value)||a.compare!==undefined&&(!field(a.compare)||a.compare===a.value))
        throw Error("answer 需要重点区内可用的 value 和可选的独立 compare 字段");
      intent.answer={key,value:a.value,...(a.compare?{compare:a.compare}:{})};
      if(craft){
        const evidence=a.evidence??[];
        if(!Array.isArray(evidence)||evidence.some(k=>!field(k)||k===a.value||k===a.compare)||
           new Set(evidence).size!==evidence.length||a.action!==undefined&&typeof a.action!=="boolean")
          throw Error("answer.evidence 只能列本区其余关键字段，action 使用布尔值");
        if(evidence.length)intent.answer.evidence=evidence.slice();
        if(a.action)intent.answer.action=true;
      }
    }
    // The author's focus cannot silently remove facts the task needs on first view.
    if(craft)for(const {region:{name,key},f} of work.all){
      const fields=(brief.scopes?.[name]??brief).essential;
      if(fields===undefined)continue;
      if(!Array.isArray(fields)||new Set(fields).size!==fields.length||
         fields.some(k=>typeof k!=="string"||!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(k)||!own(f,k)))
        throw Error("essential 使用同一可见区域内的字段角色键");
      // A supporting fact remains required in its section. Only an explicit
      // co-visibility requirement may displace the urgent item at small sizes.
      const local=work.flow?.opening&&key!==work.flow.job&&brief.scopes?.[name]?.firstScreen!==true;
      if(fields.length)(intent.essential??=[]).push({key,fields:[...fields],...(local?{local:true}:{})});
    }
    if(v?.sync!==undefined){
      if(!Array.isArray(v.sync))throw Error("sync 应为区域对数组");
      intent.sync=v.sync.map(pair=>{
        if(!Array.isArray(pair)||pair.length!==2||pair[0]===pair[1]||!pair.every(area))
          throw Error("sync 需要两个不同的区域键");
        return [...pair];
      });
    }
    if(v?.adapt!==undefined){
      if(!Array.isArray(v.adapt))throw Error("adapt 需要区域能力数组");
      const seen=new Set();
      intent.adapt=v.adapt.map(a=>{
        const {key,capability,mode,why}=a||{},zone=area(key);
        const part=zone&&work.parts.find(p=>p.capability===capability&&p.source!=="dependency"&&
          (p.scope===zone.region.name||!p.scope&&zone===work.main));
        const partial=craft&&mode==="parts",token=JSON.stringify([key,capability]);
        const independent=partial&&Array.isArray(a.parts)&&typeof capability==="string"&&/^[a-z][a-z0-9_-]*$/i.test(capability);
        const covered=!part&&mode==="custom"&&zone?.region.resolved?.find(r=>r.capability===capability);
        const valid=part ? mode==="custom"||!part.portable&&(part.id||partial) : independent||covered;
        if(!zone||!valid||seen.has(token)||!["whole","inline","parts","custom"].includes(mode)||
           typeof why!=="string"||!why.trim()||craft&&a.parts!==undefined&&!partial)
          throw Error("adapt 仅接受本区已有候选、唯一适配方式和具体依据");
        seen.add(token);
        if(covered){
          validatedGap(key,capability,zone,why,a.gap);
          return null; // Already satisfied by a shared control or link. No second mount.
        }
        return {key,capability,mode,why,...(part?.id?{id:part.id}:{}),...(partial?{parts:a.parts}:{})};
      }).filter(Boolean);
    }
    return intent;
  }
  function adaptParts(plan,product,work,vision){
    const changes=plan.page.intent.adapt||[];
    if(product){
      // Snapshot matching before adaptation. Internal children never earn a second mount.
      plan.page.candidates=[];
      for(const p of plan.parts){
        if(!p.id||!p.region||p.source==="dependency")continue;
        const {region:key,id,capability,source}=p;
        const choice=changes.find(a=>a.key===key&&a.capability===capability);
        const retained=!["custom","parts"].includes(choice?.mode);
        const candidate={key,id,capability,source,retained,...(p.sharedWith?{sharedWith:p.sharedWith}:{}),...(p.portable?{portable:true}:{})};
        if(p.fields)Object.assign(candidate,{fields:p.fields,access:p.access});
        if(choice)Object.assign(candidate,{mode:choice.mode,why:choice.why});
        if(!retained){
          const {gap}=vision.adapt.find(a=>a.key===key&&a.capability===capability);
          candidate.gap=validatedGap(key,id,work.all.find(a=>a.region.key===key),choice.why,gap);
        }
        plan.page.candidates.push(candidate);
      }
    }
    for(const p of plan.parts){
      let choice=changes.find(a=>a.key===p.region&&a.capability===p.capability);
      if(p.source==="dependency")continue;
      if(!p.id){
        if(choice&&own(choice,"parts")){p.source="author";p.fit=choice.why}
        continue;
      }
      if(choice&&["parts","custom"].includes(choice.mode)){
        p.custom=true;p.source="author";p.fit=choice.why;p.alternative=p.id;
        delete p.id;delete p.portable;delete p.guide;continue;
      }
      const mode=choice?.mode;
      // Only send documented properties. Keep the original controls and their event contract.
      if(!p.portable){
        if(mode==="inline")p.props={...p.props,placement:"inline"};
        if(!mode&&["ui-trend","ui-ranking","list-pagination"].includes(p.id))p.props={...p.props,placement:"inline"};
        if(p.id==="ck-period"&&mode!=="whole"&&plan.parts.some(q=>q.region===p.region&&
            ["ui-search","ui-table","ui-filters"].includes(q.id)))p.props={...p.props,density:"compact"};
      }
    }
  }
  function design(brief,vision){
    if(typeof brief==="string")brief={goal:brief};
    if(!brief||typeof brief.goal!=="string"||!brief.goal.trim())throw Error("请说明用户要完成的业务动作");
    const routes=node?require("./regional-match"):globalThis.OrbitRegional;
    const schema=routes.route(brief,vision);
    if(brief.version===undefined&&schema.decisions)brief={...brief,version:routes.currentVersion};
    if(schema.decisions&&vision===undefined)vision=brief.vision;
    const products=schema.product&&(node?require("./product"):globalThis.OrbitProduct);
    if(products&&brief.pages!==undefined)return products.compile(brief,vision??{},design,schema.studio);
    if(schema.coordinated)brief=products.structure(brief);
    const originalVision=vision;
    if(products)vision=products.decide(brief,vision);
    if(schema.crafted&&vision){
      for(const k of ["palette","surface"]){
        const p=vision[k];
        if(p&&typeof p==="object"&&!Array.isArray(p)&&!own(p,"name"))
          vision={...vision,[k]:{name:"自定色板",...p}};
      }
    }
    const fields=brief.fields||{};
    if(!validFields(fields))throw Error("fields 使用业务角色和真实字段名");
    if(brief.needs&&!Array.isArray(brief.needs))throw Error("needs 使用能力名数组");
    const access=brief.access??"read";
    if(!["read","local","write"].includes(access))throw Error("access 使用 read、local 或 write");
    const host=brief.system,locked=!!host?.designLock;
    if(host)kit.validate({system:host});
    if(brief.projectMode==="existing"&&!host)throw Error("请沿用项目样式或提供 system");
    const latest=schema.page;
    if(vision!==undefined)validateVision(vision,latest,schema.decisions,schema.intent,schema.craft);
    const v=locked?null:schema.intent&&!schema.authored&&vision?.answer?.key&&!vision.spotlight?{...vision,spotlight:vision.answer.key}:vision;
    // Preserve old unscoped integrations. Current briefs use the same scoped compiler
    // from Node, compose() and the offline catalog, including author-supplied vision.
    const current=schema.workspace;
    const engine=current&&(node?require("./workspace"):globalThis.OrbitWorkspace);
    const work=current?engine.prepare(brief,v):null;
    const kind=work?.kind||relation(brief,fields);
    const [title,focus,columns]=forms[kind];
    // The old single-input API remains a fallback, not the author's design brief.
    const designer=latest&&(node?require("./page-plan"):globalThis.OrbitPageDesigner);
    const decision=latest&&designer.resolve(brief,v,work);
    const resolvedChoice=decision?.choice;
    const context=decision?.context||work?.context||(v?{}:direction(brief,kind));
    const palette=resolvedChoice?resolvedChoice.palette:!host&&!brief.theme&&v?.palette;
    const theme=resolvedChoice?resolvedChoice.theme:host?"project":brief.theme||(palette?"custom":v?.theme||context.palette||"ink");
    if(!host&&!palette&&!own(colors.themes,theme))throw Error("主题名无效");
    const selected=host||palette?colors.project(host||palette):colors.themes[theme];
    const {tokens,mode}=selected;
    const style=resolvedChoice?resolvedChoice.style:host?.designLock?.style||brief.style||v?.style||(mode==="dark"&&context.style==="minimal"?"immersive":context.style);
    const avoid=host?.preferences?.avoidExpressions||[];
    const preferred=resolvedChoice?resolvedChoice.expression:(!locked&&brief.expression)||host?.preferences?.preferredExpression||v?.expression;
    if(preferred&&avoid.includes(preferred))throw Error("指定的视觉语言被项目排除");
    const expression=preferred||[context.expression,"refined",...Object.keys(kit.expressions)].find(k=>k&&!avoid.includes(k));
    const emphasis=resolvedChoice?resolvedChoice.emphasis:locked?"micro":brief.emphasis??v?.emphasis??context.emphasis??emphasisFor(kind,work?.main.f||fields);
    if(!own(kit.styles,style)||!own(kit.expressions,expression)||!own(kit.emphases,emphasis))throw Error("未知的材质、视觉语言或强调方式");
    const {space,controlHeight,controlRadius,panelRadius,craft}=kit.styles[style];
    const system={name:selected.name,space,controlHeight,controlRadius,panelRadius,...kit.colorRoles(tokens),...resolvedChoice?.sizing,...(host||palette)};
    const frequency=brief.frequency||(context.frequent?"high":"normal");
    const visual={style:{key:style,inherited:!!host},expression:{key:expression,source:resolvedChoice?(decision.page.decisions.expression.source==="auto"?"recommended":"given"):preferred?"given":"recommended"},
      chart:{kind:["trend","signal","capacity","interval","matrix"].includes(kind)?kind:"none"},emphasis:{key:emphasis},
      color:{inherited:resolvedChoice?resolvedChoice.inherited:!!(host||palette||brief.theme||v?.theme)},interaction:{frequency}};
    const stageMode=resolvedChoice?"custom":work&&!v&&!locked?"custom":v?(v.columns?"grid":"custom"):stage(kind,fields,locked),lang=kit.expressions[expression];
    const tracks=(resolvedChoice?decision.page.ratio:v?.columns)?.map(n=>"minmax(0,"+n+"fr)").join(" ");
    const tempo=frequency==="high"?180:frequency==="low"?400:["workstation","industrial"].includes(style)?240:style==="immersive"?380:300;
    const resolved=work&&engine.resolve(brief,work,visual,system);
    if(schema.intent)decision.page.intent=visualIntent(v,work,decision.page,emphasis,schema.craft,brief);
    if(products)products.bind(brief,decision.page,work,v,schema.studio);
    let localCSS="";
    if(schema.craft){
      const page=decision.page,modeKey=work.mode.effective;
      // Keep advice separate from testable visual choices. Do not expose sample data to the browser.
      page.intent.render={mode,theme,style,expression,advice:modeKey,
        source:Object.fromEntries(["theme","style","expression","sizing"].map(k=>[k,page.decisions[k].source])),
        expected:{brand:system.brand,canvas:system.canvas,surface:system.surface,
          "control-h":system.controlHeight+"px","panel-radius":system.panelRadius+"px"},
        sizing:page.decisions.sizing.value};
      if(schema.studio){
        const {tokens:t}=kit.pageColors(system,visual);
        Object.assign(page.intent.render.expected,{brand:t.primary,primary:t.primary,ink:t.ink,accent:t.accent,
          "chart-2":t["chart-2"],space:system.space+"px","control-radius":system.controlRadius+"px"});
      }
      if(v?.surface!==undefined){
        const input=v.surface;
        if(typeof input!=="string"){
          if(!input||!["name","canvas","surface","ink","brand"].every(k=>own(input,k))||
            Object.keys(input).some(k=>k!=="name"&&!own(kit.colorRoles(tokens),k)))throw Error("局部色板需要名称和基础色");
          kit.validate({system:input});
        }else if(!own(colors.themes,input))throw Error("未知局部色板");
        const patch=typeof input==="string"?colors.themes[input]:colors.project(input);
        const {ink,surface}=patch.tokens;
        if(host||brief.constraints?.theme||brief.environment==="dim"&&patch.mode!=="dark"||colors.contrast(ink,surface)<4.5){
          page.conflicts.push({field:"surface",reason:"宿主、明确色板、暗环境或读数对比度限制，保留原色板"});
        }else{
          const vars=Object.entries({brand:patch.tokens.primary,...patch.tokens}).map(([k,val])=>"--"+k+":"+val).join(";");
          localCSS='\n.o-page [data-o-region~="'+page.spotlight+'"]:not([data-o-own]){'+vars+';--o-local-mode:'+patch.mode+';color-scheme:'+patch.mode+';color:var(--ink);background-color:var(--surface)}\n';
          page.intent.render.local={key:page.spotlight,mode:patch.mode,ink,surface};
          page.decisions.surface={source:"author",value:typeof input==="string"?input:"custom",reason:"重点区独立色板"};
        }
      }
      page.decisions.mode={value:modeKey,source:brief.system?.preferences?.designMode?"project":v?.mode?"author":"auto",reason:"创作提示，实际样式以构图、色板、排印和挂载参数为准"};
      if(modeKey==="modern")resolved.decision.guidance="先在可见样本上辨明对象、变化和动作，再用主次、尺度与留白组织层级。";
    }
    // Beat bare button resets, but allow even a single host class to override
    // both colors. Keep the coordinated presentation independent of proposal semantics.
    const actionCSS=`body :is(button,a,input):where(.o-action){background:var(--primary);color:var(--on-primary)}
body :is(button,input):where(.o-action:enabled:hover){background:color-mix(in srgb,var(--primary) 92%,var(--on-primary))}
`;
    const css=kit.css(system,visual)+rules(locked||v||work?"":columns,expression,stageMode,tracks,emphasis,tempo,schema.adaptive&&!host)+(resolved?.css||"")+(latest?designer.css(decision.page,expression):"")+
      (schema.crafted&&!host?readingStyles(expression,style):"")+localCSS+(schema.coordinated?':is([data-o-motion=off],[data-o-motion=off] *):is(.o-skeleton,[role=tab],.o-control),:is([data-o-motion=off],[data-o-motion=off] *)[aria-busy=true]::after{animation:none}\n'+actionCSS:"");
    const art=marks[kind]+(kind!=="media"&&(fields.image||fields.preview||fields.artwork)?"原图仅辅助辨认当前对象。":"");
    const basis=host?"沿用项目":brief.theme||brief.style||brief.expression?"依照指定约束":context.reason;
    const plan={layout:locked?"project":v?"custom":kind,title:v?.focus||title,focus:v?.focus||focus,theme,mode,expression,style,access,
      direction:(v?.structure||basis)+"。"+lang.surface,typography:lang.type,emphasis,
      stage:stageMode,graphic:v?.graphic||art,detail:craft.components,
      check:craft.verify+" 缩小后应先看到"+(locked?"项目主操作":v?.focus||title)+"，去掉标志后仍能辨认任务。",
      parts:work?.parts||select(brief,fields,kind,access==="write"?"write":"read")};
    if(work){
      plan.workspace=resolved.decision;
      if(!locked){
        plan.title=work.title;
        plan.layout=work.main.region.composition;
        plan.focus=v?.focus||work.main.region.entry;
        plan.graphic=v?.graphic||work.main.model.relation.check;
      }
    }
    if(latest){
      plan.page=decision.page;
      plan.layout=decision.page.layout;
      plan.stage=decision.page.navigation;
      plan.check=craft.verify+" "+decision.page.rule;
      plan.direction=decision.page.reason+"。"+lang.surface;
      if(!locked&&v?.structure)plan.structure=v.structure;
    }
    if(resolvedChoice){
      plan.check+="。"+(decision.page.conflicts.length?"先核对 page.conflicts。":"")+"核对主区和同屏证据的完整对象数、可用操作和视觉主次。";
      if(decision.page.ratio)plan.columns=decision.page.ratio;
      plan.workspace.regions.forEach((r,i)=>{r.placement=decision.page.regions[i].relation});
      plan.parts=plan.parts.map(part=>{
        const region=work.all.find(a=>part.scope===a.region.name)?.region||(!part.scope?work.main.region:null);
        return region?{...part,region:region.key}:part;
      });
      if(schema.intent)adaptParts(plan,schema.product,work,v);
      if(schema.foundation)for(const region of plan.page.regions){
        const scope=brief.scopes?.[region.name]??brief;
        if((region.relation==="action"||region.kind==="input")&&routes.allowed(scope)&&routes.allowed(brief)&&routes.accessFor(brief,scope)!=="read")
          region.fieldRoles=Object.keys(scope.fields||{});
      }
      if(schema.reuse){
        // Record top-level expectations only. Dependencies instantiated inside a component are not extra mounts.
        const ids=new Set();
        plan.page.reuse=plan.parts.filter(p=>{
          if(!p.id||!p.region||p.source==="dependency")return false;
          const key=p.region+"/"+p.id;
          if(ids.has(key))return false;
          ids.add(key);return true;
        }).map(p=>({key:p.region,id:p.id,capability:p.capability,...(p.sharedWith?{sharedWith:p.sharedWith}:{}),...(schema.intent&&p.props?{props:p.props}:{}),
          ...(p.fields?{fields:p.fields,access:p.access}:{}),...(p.portable?{portable:true}:{})}))
          .sort((a,b)=>a.key===b.key?(a.id<b.id?-1:1):(a.key<b.key?-1:1));
        if(schema.product)for(const c of plan.page.candidates){
          const selected=plan.page.reuse.find(p=>p.key===c.key&&p.id===c.id);
          c.mode??=selected?.props?.placement||"whole";
          if(schema.semantic){
            const source=plan.parts.find(p=>p.region===c.key&&p.capability===c.capability);
            const strategy=c.mode==="parts"?"behavior":c.mode==="custom"?"custom":c.mode==="inline"?"appearance":"whole";
            const details={strategy,...(source?.binding?{binding:source.binding}:{}),
              ...(source?.requiredBehaviors?{requiredBehaviors:source.requiredBehaviors}:{})};
            Object.assign(c,details);
            if(selected)Object.assign(selected,details);
          }
        }
        // Resolve against surviving top-level matches, never against components in a different scope.
        if(schema.craft)for(const a of plan.page.intent.adapt||[])if(a.mode==="parts"){
          const ids=plan.page.reuse.filter(p=>p.key===a.key&&!p.portable).map(p=>p.id);
          if(a.parts===undefined&&ids.length===1)a.parts=ids;
          if(!Array.isArray(a.parts)||!a.parts.length||new Set(a.parts).size!==a.parts.length||a.parts.some(id=>!ids.includes(id)))
            throw Error("parts 请列出本区实际保留的顶层组件 id");
        }
      }
    }else if(v)plan.columns=v.columns||[];
    if(locked)plan.focus=host.designLock.layout||"保留项目布局与现有导航";
    if(schema.coordinated&&plan.page)plan.page.trace=products.trace(plan.page,brief,originalVision);
    return {plan,css};
  }
  // Ordinary markup participates in the same type scale on authored and automatic rows.
  // Preserve the author's layout, status colours and opt-outs. Class selectors can override these defaults.
  function readingStyles(expression,style){
    const reading=["editorial","japanese"].includes(expression);
    const flat=["editorial","japanese","swiss","ledger","instrument"].includes(expression);
    const rule=(selector,body)=>'.o-page :where('+selector+'):where(:not([data-o-own],[data-o-own] *)){'+body+'}\n';
    return rule('h1,h2,h3,[data-o-type=title],.o-title',
      (reading?'font-family:"Iowan Old Style","Songti SC",serif;':'')+
      'font-weight:var(--expr-weight);letter-spacing:var(--expr-tracking);text-wrap:balance')+
      rule('h1','font-size:clamp(23px,calc(var(--expr-title) + .65vw),32px);line-height:1.25')+
      rule('h2','font-size:var(--expr-title)')+
      rule('h3','font-size:max(15px,calc(var(--expr-title) - 2px))')+
      rule('time,output,[data-o-value=metric],[data-o-value=baseline],[data-o-value=total],[data-o-value=completed],[data-o-value=capacity]',
        'font-family:var(--expr-numeric);font-variant-numeric:tabular-nums')+
      rule('.o-panel,.o-row,[data-o-row]',
        '--o-keyline:color-mix(in srgb,var(--line) calc(var(--expr-divider) * 100%),var(--surface));'+
        (flat&&style==="minimal"?'--surface-shadow:none;':''))+
      rule('li,th,td,[role=row],[data-o-item],.o-item','font-variant-numeric:tabular-nums;letter-spacing:calc(var(--expr-tracking) * .35)')+
      rule('th,legend,label,button,[role=button],.o-action,.o-control','letter-spacing:calc(var(--expr-tracking) * .55);font-weight:var(--expr-weight)')+
      rule('input,select,textarea','font-variant-numeric:tabular-nums;letter-spacing:calc(var(--expr-tracking) * .35)')+
      (flat?rule(':is(.o-control,.o-action):not(:hover,:active,[aria-pressed=true])','box-shadow:none'):'')+
      rule('button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible',
        'outline:2px solid var(--accent);outline-offset:clamp(2px,calc(var(--expr-radius) * .4),4px)');
  }
  function rules(columns,expression,stageMode,tracks,emphasis,tempo,fluid){
    const emphasisCSS={
      micro:".o-key{color:var(--accent);font-weight:var(--expr-weight)}",
      dual:".o-key{color:var(--accent)} .o-compare{color:var(--chart-2-ink);stroke-dasharray:var(--chart-dash)}",
      feature:".o-focal{background:var(--feature);color:var(--on-feature);--o-mark:var(--feature-line)}",
      glow:".o-focal{background:radial-gradient(ellipse at var(--o-light,75% 24%),color-mix(in srgb,var(--primary) var(--emphasis-area),var(--surface)),var(--surface) 74%);color:var(--ink)}",
      series:"[data-o-series]{color:var(--accent)} [data-o-series='2']{color:var(--chart-2-ink)} [data-o-series='3']{color:var(--chart-3-ink)}",
      muted:".o-focal{background:var(--subtle);color:var(--ink)} .o-graphic{filter:saturate(var(--emphasis-saturation))}"
    }[emphasis];
    const reading=["editorial","japanese"].includes(expression);
    const heading=reading?'"Iowan Old Style","Songti SC",serif':'inherit';
    return `
/* Optional hooks. Scoped classes leave existing pages untouched. */
:where(.o-page){--o-enter-ms:${tempo};margin:0;background:var(--canvas);color:var(--ink);font:14px/${reading?1.72:1.5} system-ui,"PingFang SC",sans-serif}
:where(.o-page,.o-page *){box-sizing:border-box}
:where(.o-page :focus-visible){outline:2px solid var(--accent);outline-offset:3px}
:where(.o-title){font-family:${heading};font-weight:var(--expr-weight);font-size:var(--expr-title);letter-spacing:var(--expr-tracking);line-height:1.25}
:where(.o-num){font-family:var(--expr-numeric);font-variant-numeric:tabular-nums}
:where(.o-value){font:var(--expr-weight) var(--expr-figure)/1.1 var(--expr-numeric);letter-spacing:var(--expr-tracking);font-variant-numeric:tabular-nums}
:where(.o-control,.o-action){min-block-size:var(--control-h);border-radius:var(--control-radius);font:inherit;padding-inline:calc(1.5 * var(--space));border:1px solid var(--line);background:var(--control);color:var(--ink)}
:where(.o-action){background:var(--primary);border-color:transparent;color:var(--on-primary)}
:where(.o-control:hover){background:var(--hover)}
:where(.o-panel){border:1px solid var(--panel-border);border-radius:var(--panel-radius);background:var(--surface);box-shadow:var(--panel-shadow);padding:clamp(16px,2.4 * var(--space),24px);min-width:0}
:where(.o-row){padding-block:var(--expr-row);border-bottom:1px solid var(--hair)}
${columns?`:where(.o-layout){display:grid;grid-template-columns:${columns};gap:calc(2 * var(--space));align-items:start}
:where(.o-layout>*){min-width:0}
@media(max-width:720px){:where(.o-layout){grid-template-columns:minmax(0,1fr)}}`:""}
${["host","custom"].includes(stageMode)?"":`:where(.o-stage){display:grid;grid-template-columns:${tracks||(stageMode==="split"?"minmax(0,2fr) minmax(16rem,1fr)":"minmax(0,1fr)")};gap:clamp(16px,2vw,32px);align-items:start}
:where(.o-stage>*){min-inline-size:0}
@media(max-width:800px){:where(.o-stage){grid-template-columns:minmax(0,1fr)}}`}
/* Workspaces opt into individual pieces. Place content according to its scope. */
:where(.o-page){--o-gap:clamp(12px,calc(2 * var(--space)),20px);--o-pad:clamp(16px,1.65vw,32px);--o-inset:clamp(10px,1.5 * var(--space),16px);--o-rail:clamp(204px,15vw,260px)}
:where(.o-shell){min-height:100dvh;display:grid;grid-template-columns:var(--o-rail) minmax(0,1fr)}
:where(.o-rail){position:sticky;top:0;max-height:100dvh;overflow:auto;display:flex;flex-direction:column;gap:var(--o-gap);padding:var(--o-gap);background:var(--surface);border-inline-end:1px solid var(--hair)}
:where(.o-nav){display:flex;flex-wrap:wrap;gap:4px}
:where(.o-rail .o-nav){display:grid;grid-template-columns:minmax(0,1fr)}
:where(.o-nav :is(a,button),.o-item){display:flex;align-items:center;gap:10px;min-height:max(36px,var(--control-h));padding:8px var(--o-inset);border:0;border-radius:var(--control-radius);background:transparent;color:inherit;font:inherit;text-align:start;text-decoration:none;cursor:pointer}
:where(.o-nav svg,.o-item svg){flex:none}
:where(.o-nav :is(a,button):hover,.o-item:hover){background:var(--hover)}
:where(.o-nav [aria-current=page],.o-item[aria-selected=true]){color:var(--accent);background:var(--tint);font-weight:600}
:where(.o-bar,.o-head){display:flex;flex-wrap:wrap;gap:var(--space);justify-content:space-between;align-items:center}
:where(.o-bar){padding:var(--o-inset) var(--o-pad);background:var(--surface);border-bottom:1px solid var(--hair)}
:where(.o-content){width:100%;min-width:0;max-width:var(--o-limit,${fluid?"none":"1840px"});margin-inline:auto;display:grid;grid-template-columns:minmax(0,1fr);align-content:start;gap:var(--o-gap);padding:var(--o-pad);container-type:inline-size}
:where(.o-content h1){margin:0;font-size:clamp(22px,1.6vw,30px);font-weight:var(--expr-weight);line-height:1.3;letter-spacing:var(--expr-tracking)}
:where(.o-title){margin:0}
:where(.o-meta){font-size:13px;color:var(--muted)}
:where(.o-list){display:grid;grid-template-columns:minmax(0,1fr);gap:2px}
:where(.o-list>.o-item){padding-block:max(10px,var(--expr-row));justify-content:space-between}
:where(.o-control,.o-action){box-shadow:var(--control-shadow)}
:where(button.o-control,button.o-action){display:inline-flex;align-items:center;justify-content:center;gap:var(--space);cursor:pointer}
:where(.o-page button:disabled){opacity:.55;cursor:not-allowed}
:where(.o-action:hover:enabled){box-shadow:var(--control-shadow),inset 0 0 0 999px color-mix(in srgb,var(--on-primary) 8%,transparent)}
@media(max-width:860px){
 :where(.o-shell){grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr}
 :where(.o-rail){position:static;max-height:none;border-inline-end:0;border-bottom:1px solid var(--hair)}
 :where(.o-rail .o-nav){display:flex}
 :where(.o-page){--o-pad:14px;--o-gap:12px}
}
:where(.o-graphic){display:block;max-inline-size:100%;height:auto;object-fit:contain}
${emphasisCSS}
:where(.o-mark){color:var(--o-mark,var(--accent));stroke-width:var(--chart-stroke)}
:where(.o-page [aria-busy=true],.o-skeleton){position:relative;cursor:progress}
:where(.o-page [aria-busy=true])::after{content:"";position:absolute;pointer-events:none;inset:auto 5% 0;height:3px;border-radius:3px;background:linear-gradient(90deg,transparent,var(--accent),transparent) center/50% 100% no-repeat}
:where(.o-action[aria-busy=true])::after{background-image:linear-gradient(90deg,transparent,currentColor,transparent)}
:where(.o-skeleton){background:linear-gradient(105deg,var(--recessed) 30%,var(--raised) 48%,var(--recessed) 66%) center/220% 100%;border-radius:var(--control-radius);min-block-size:1em}
:where(.o-page [role=tab][aria-selected=true],.o-control[aria-pressed=true]){background:var(--tint);color:var(--accent);box-shadow:inset 0 -2px var(--accent)}
@media(prefers-reduced-motion:no-preference){
 :where(.o-page :is(button,[role=tab],[role=switch],a[aria-current]),.o-control,.o-action){transition:background-color var(--feedback-limit),color var(--feedback-limit),border-color var(--feedback-limit),box-shadow var(--feedback-limit),scale 110ms}
 :where(.o-page button:enabled:active,.o-page [role=tab]:active,.o-action:active):not([aria-disabled=true]){scale:.98}
 :where(.o-page [role=tab][aria-selected=true],.o-control[aria-pressed=true]){animation:orbit-select var(--feedback-limit) ease-out}
 :where(.o-page [aria-busy=true])::after,.o-skeleton{animation:orbit-load 1.15s ease-in-out infinite alternate}
}
@media(prefers-reduced-motion:reduce){
 :where(.o-page :is(button,[role=tab],[role=switch],a[aria-current]),.o-control,.o-action){transition:none}
}
@keyframes orbit-load{from{background-position:0% 0}to{background-position:100% 0}}
@keyframes orbit-select{from{opacity:.68}to{opacity:1}}
`;
  }
  function icons(){
    // The original catalog already carries licensed, single-family SVG paths.
    const src=require("node:fs").readFileSync(require.resolve("../components/original/shared.mjs"),"utf8");
    const license=JSON.parse(src.match(/^const phosphorLicense=(.+);$/m)[1]);
    const glyphs=JSON.parse(src.match(/^const OrbitPhosphor = (.+);$/m)[1]);
    const map=Object.fromEntries(Object.entries(glyphs).map(([key,g])=>[key,g.regular]));
    return `/* ${license} */
globalThis.OrbitIcon=(()=>{
 const paths=${JSON.stringify(map)};
 function icon(name,size=18){
   if(!Object.hasOwn(paths,name)||!Number.isFinite(size)||size<=0)throw Error("检查图标名与尺寸");
   return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 256 256" aria-hidden="true" fill="currentColor">'+paths[name]+'</svg>';
 }
 icon.names=Object.keys(paths);
 return icon;
})();\n`;
  }
  const api={design,relation,forms};
  if(node){
    module.exports=api;
    if(require.main===module){
      try{
        const fs=require("node:fs"),args=process.argv.slice(2);
        function take(key){
          const i=args.indexOf(key);
          if(i<0)return;
          if(!args[i+1]||args[i+1].startsWith("--"))throw Error("缺少输出文件");
          return args.splice(i,2)[1];
        }
        let plot=take("--plot-out"),glyphs=take("--icons-out"),pageFile=take("--page-out");
        let observed=take("--observed"),decision=take("--vision"),dest=take("--css-out"),scripts=take("--controls-out"),motion=take("--motion-out");
        const path=require("node:path"),out=take("--out");
        if(out){
          if([plot,glyphs,pageFile,dest,scripts,motion].some(Boolean))throw Error("--out 不能与其他输出路径混用");
          [dest,pageFile,scripts,motion,plot,glyphs]=["design.css","page.js","controls.js","motion.js","plot.js","icons.js"].map(name=>path.join(out,name));
        }
        const suggest=args.includes("--suggest");
        const help=args.indexOf(suggest?"--suggest":"--guide");
        if(help>=0)args.splice(help,1);
        if(args.length>1||args[0]?.startsWith("--"))throw Error("node design.js [brief.json|-] [--guide|--suggest] [--out DIR] [--vision vision.json] [--observed reuse.json] [--css-out design.css] [--controls-out controls.js] [--page-out page.js] [--motion-out motion.js] [--plot-out plot.js] [--icons-out icons.js]");
        const raw=fs.readFileSync(!args.length||args[0]==="-"?0:args[0],"utf8").trim();
        const parsed=raw.startsWith("{")?JSON.parse(raw):{goal:raw};
        if(help>=0){
          if([plot,glyphs,pageFile,observed,decision,dest,scripts,motion].some(Boolean))throw Error("导引只读简报，无需视觉提案或导出路径");
          process.stdout.write(JSON.stringify(require("./product").guide(parsed,{suggest}),null,2)+"\n");
          return;
        }
        if(out&&!parsed.pages&&!parsed.scopes&&!parsed.fields)
          throw Error("请先用 --guide 核对原文，补充实际范围和字段后再整套导出");
        if(pageFile&&parsed.version===undefined)parsed.version=require("./regional-match").currentVersion;
        if(observed){
          const report=JSON.parse(fs.readFileSync(observed,"utf8"));
          if(parsed.version&&!require("./regional-match").route(parsed).reuse)throw Error("回查需要 v1.9.7 或更高版本");
          const data=Array.isArray(report)?report:[report];
          const list=data.flatMap(item=>item?.reuse?.suggestions??item?.suggestions??[item]);
          parsed.observed=[...(parsed.observed||[]),...list];
        }
        const proposal=decision?JSON.parse(fs.readFileSync(decision,"utf8")):parsed.vision;
        const {plan,css}=design(parsed,proposal);
        const ids=plan.parts.filter(p=>p.id&&!p.portable).map(p=>p.id);
        if(scripts&&!ids.length)console.error("没有匹配原件，跳过控件文件");
        const kit=scripts&&["1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.page?.intent?.productVersion)&&ids.some(id=>["ui-field","ui-select"].includes(id))
          ?fs.readFileSync(path.join(__dirname,"form-kit.js"),"utf8"):"";
        const outputs=[[dest,css],[pageFile,pageFile&&require("./page-plan").bundle(plan.page)],[ids.length&&scripts,scripts&&ids.length&&require("./offline-controls.cjs")(ids)+kit],
          [glyphs,glyphs&&icons()],[plot,plot&&fs.readFileSync(path.join(__dirname,"plot.js"))],
          [motion,motion&&fs.readFileSync(path.join(__dirname,"motion.js"))]].filter(([f])=>f);
        if(out){
          const hash=data=>require("node:crypto").createHash("sha256").update(data).digest("hex");
          plan.export={version:parsed.version,brief:hash(JSON.stringify(parsed)),proposal:proposal&&hash(JSON.stringify(proposal)),
            artifacts:Object.fromEntries(outputs.map(([name,data])=>[path.basename(name),hash(data)]))};
          outputs.push([path.join(out,"decision.json"),JSON.stringify({export:plan.export,
            trace:plan.product?.trace||plan.page?.trace},null,2)+"\n"]);
          fs.mkdirSync(out,{recursive:true});
        }
        const targets=outputs.map(([file])=>path.resolve(file));
        if(new Set(targets).size!==targets.length||targets.some(f=>fs.existsSync(f)))throw Error("输出文件应使用各自的新路径");
        for(const [file,data] of outputs)fs.writeFileSync(file,data,{flag:"wx"});
        console.log(JSON.stringify(plan));
      }catch(e){console.error(e.message);process.exitCode=1}
    }
  }else globalThis.OrbitDesign=api;
})();
