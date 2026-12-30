// The host renders content, owns history and authorizes actions. Never fake a visit by switching a tab.
((root,api,initial)=>{
  "use strict";
  const routes=initial.routes??[],visited=new Set(),samples=new Map();
  const modern=[initial,routes[0]].some(p=>["1.10.3","1.10.4","1.10.5","1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(p?.intent?.productVersion));
  const mark="[data-o-region]",rendered=n=>!!n.getClientRects().length&&
    !n.closest("[hidden],[inert],dialog:not([open])")&&(!n.checkVisibility||n.checkVisibility({visibilityProperty:true,opacityProperty:true}));
  const dest=el=>el.dataset.oTo||el.dataset.oDestination||el.getAttribute("href")?.replace(/^#/,"");
  function open(id,context){
    const plan=routes.find(r=>r.route===id);
    if(!plan)throw Error("未知页面 "+id);
    root.documentElement.dataset.oRoute=id;
    const result=api.apply(plan,root,context);
    for(const a of root.querySelectorAll("[data-o-nav] [data-o-destination]")){
      if(dest(a)===(plan.parent||id))a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    }
    return result;
  }
  // Measure the common work surface, not the width of a single panel or form.
  function workspace(content){
    const band=root.querySelector("[data-o-band][data-o-vertical]");
    const rail=band&&rendered(band)?band.getBoundingClientRect():null;
    const leftEdge=rail&&rail.left<innerWidth/2?rail.right:0;
    const rightEdge=rail&&rail.left>=innerWidth/2?rail.left:innerWidth;
    const frame=content.querySelector(".o-content")||content;
    const layouts=[...frame.querySelectorAll(":scope > [data-o-layout]")].filter(rendered);
    const area=layouts.length===1&&[...frame.querySelectorAll(mark)].every(n=>layouts[0].contains(n)||!rendered(n))?layouts[0]:frame;
    const rect=area.getBoundingClientRect(),css=getComputedStyle(area);
    const available=Math.round(rightEdge-leftEdge);
    const left=Math.round(rect.left+parseFloat(css.paddingLeft)-leftEdge);
    const right=Math.round(rightEdge-rect.right+parseFloat(css.paddingRight));
    const used=available-left-right;
    return {available,used,left,right,ratio:+(used/available).toFixed(3)};
  }
  // Keep only role names, viewport tenths and the visible share in percent.
  function snapshot(plan,nodes,reuse){
    const content=root.querySelector("[data-o-body],main")||root.body;
    const instance="[data-orbit-native],[data-orbit-item]", custom=[],regions=[],bodies=[];
    const selected=new Set(),actions=new Set(),tenth=v=>Math.round(v*10);
    const live=modern||plan.intent.productVersion==="1.10.2",groups=new Map(),graphics=[];
    const job=plan.flow?.job||plan.primary,steps=new Set(),evidence=new Map();
    function bounds(el,graphic=false){
      if(!rendered(el)||el.closest(graphic?"[data-o-nav]":"[data-o-nav],[aria-hidden=true]"))return;
      const r=el.getBoundingClientRect(),x=Math.max(0,r.left)/innerWidth,y=Math.max(0,r.top)/innerHeight;
      const w=Math.min(1,r.right/innerWidth)-x,h=Math.min(1,r.bottom/innerHeight)-y;
      if(w>0&&h>0)return {box:[x,y,w,h].map(tenth),share:Math.round(100*w*h)};
    }
    function positions(scope,host){
      const chosen='[data-o-selected-id]:not([data-o-selected-id=""]),[aria-selected=true],[aria-current=true],[data-o-select][aria-pressed=true]';
      const next='[data-o-next],[data-o-action-id],tbody button,.orbit-record button,[data-wf-footer] button,[data-wf-detail] button';
      for(const el of scope.querySelectorAll(chosen+","+next)){
        if(!bounds(el))continue;
        const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
        const hit=scope.getRootNode().elementFromPoint(x,y);
        if(!el.contains(hit)||modern&&host&&root.elementFromPoint(x,y)!==host)continue;
        const point=[tenth(x/innerWidth),tenth(y/innerHeight)].join(",");
        if(el.matches(chosen))selected.add(point);
        if(el.matches(next)&&!el.matches(":disabled,[aria-disabled=true]")){
          actions.add(point);
          if(live&&(host||el).closest(mark)?.dataset.oRegion.split(/\s+/).includes(job)&&
             el.matches("button,a[href],summary,input[type=submit],[role=button][tabindex]")&&
             !el.closest("[inert],[aria-disabled=true]")&&getComputedStyle(el).pointerEvents!=="none")steps.add(point);
        }
      }
    }
    function values(scope,owner){
      for(const n of scope.querySelectorAll("[data-o-value]")){
        const field=n.dataset.oValue;
        if(n.closest(mark)!==owner||!plan.flow?.cue?.includes(field)||evidence.has(field))continue;
        const b=bounds(n);
        if(b&&OrbitMeasure199(n).inViewport&&(n.textContent.trim()||n.matches("img[alt],canvas[aria-label],svg[aria-label]")))
          evidence.set(field,b.box);
      }
    }
    function pictures(scope,key,id){
      for(const el of scope.querySelectorAll("img,canvas,svg")){
        const size=bounds(el,true);
        if(!size||size.share<1)continue;
        const data=el.closest("[data-o-value],[data-o-next]")||el.querySelector("[data-o-value],[data-o-next]")||id==="ui-trend";
        const role=data?"data":el.closest("[aria-hidden=true],[role=presentation],img[alt='']")?"decoration":"unknown";
        graphics.push({key:key??el.closest(mark)?.dataset.oRegion??null,type:el.localName,role,...size});
      }
    }
    positions(content);
    if(modern)pictures(content);
    for(const el of nodes){
      const size=bounds(el);
      if(size&&OrbitMeasure199(el).inViewport)regions.push({key:el.dataset.oRegion,...size});
      if(live&&size&&el.dataset.oRegion.split(/\s+/).includes(job))values(el,el);
    }
    const shapes="[data-o-custom],canvas,svg,table,[role=table],[role=grid],ol,ul,[role=list],:has(> [data-o-item] + [data-o-item]),:has(> button + button + button)";
    for(const el of content.querySelectorAll(instance+","+shapes+(live?",:has(> [data-o-item])":""))){
      if(el.parentElement?.closest(instance))continue;
      const size=bounds(el);
      if(!size||!OrbitMeasure199(el).inViewport)continue;
      const keys=el.closest(mark)?.dataset.oRegion.split(/\s+/)??[];
      const key=keys.includes(plan.primary)?plan.primary:keys[0]||null;
      let type;
      if(el.matches(instance)){
        type=globalThis.OrbitUI?.identify?.(el);
        if(!type||!reuse.mounted.some(m=>m.id===type&&m.visible&&m.integrity&&(m.key===key||keys.includes(m.key))))continue;
        if(el.shadowRoot){
          positions(el.shadowRoot,el);
          if(modern&&keys.includes(job))values(el.shadowRoot,null);
          if(modern)pictures(el.shadowRoot,key,type);
        }
        if(["ui-search","ui-segment","ui-select","ui-filters","list-pagination","ui-field","ui-actions"].includes(type))continue;
        if(type==="ui-table")type=(el.shadowRoot||el).querySelector(".orbit-workflow[data-view]")?.dataset.view||type;
      }else{
        const role=el.dataset.oCustom;
        if(role&&/^[a-zA-Z][\w-]*$/.test(role))type="custom-"+role;
        else if(el.matches("canvas,svg")){
          if(size.share<1)continue; // omit icons
          type=el.localName;
        }else if(el.matches("table,[role=table]"))type="table";
        else if(el.matches("[role=grid]")||getComputedStyle(el).display==="grid")type="grid";
        else if(el.matches("ol,ul,[role=list],:has(> [data-o-item])"))type="list";
        else continue;
        custom.push({key,type,...size});
        // Two unlabelled pictures alone do not establish a common subject.
        if(type==="canvas"||type==="svg")continue;
      }
      if(key===plan.primary||!key){
        bodies.push({key,type,...size});
        if(live&&key&&(type==="list"||type==="grid"&&el.matches("ol,ul,[role=list],:has(> [data-o-item])"))){
          const parent=el.parentElement;
          if(!groups.has(parent))groups.set(parent,[]);
          groups.get(parent).push(el.getBoundingClientRect());
        }
      }
    }
    // Adjacent, aligned lists form a single work surface. Preserve an explicit host role.
    for(const [parent,rects] of groups){
      if(parent.hasAttribute("data-o-custom")||rects.length<2)continue;
      const first=rects[0],lanes=rects.filter(r=>Math.abs(r.top-first.top)<8);
      const size=bounds(parent);
      if(!size||lanes.length<2||!lanes.some(r=>r.left>=first.right||r.right<=first.left))continue;
      const group={key:plan.primary,type:"columns",count:lanes.length,...size};
      custom.push(group);bodies.unshift(group);
    }
    const body=bodies.sort((a,b)=>b.share-a.share)[0]??null;
    return {body,regions,custom,selected:[...selected].sort(),actions:[...actions].sort(),
      ...(modern?{workspace:workspace(content),graphics:graphics.sort((a,b)=>b.share-a.share).slice(0,6)}:{}),
      ...(live?{steps:[...steps],evidence:Object.fromEntries(evidence)}:{})};
  }
  // Compare workflow evidence even when both pages received the same broad purpose.
  function work(p){
    return JSON.stringify([p.purpose,p.flow?.pattern,p.flow?.kind,p.flow?.action,[...(p.flow?.cue||[])].sort(),
      p.regions.find(r=>r.key===p.primary)?.kind,p.regions.filter(r=>r.relation==="action").length]);
  }
  function compare(live){
    const review=[],prior=[];
    for(const p of routes){
      const s=samples.get(p.route);
      if(!s?.structure?.body||s.width!==innerWidth||s.height!==innerHeight)continue;
      const purpose=live?work(p):p.purpose||p.regions.find(r=>r.key===p.primary)?.kind;
      const a=s.structure;
      for(const {page,task,view:b} of prior){
        if(!purpose||!task||task===purpose||a.body.type!==b.body.type)continue;
        const geometry=value=>JSON.stringify(value,["type","box","share","count"]);
        const different=["body","regions","selected","actions","custom"].filter(k=>geometry(a[k])!==geometry(b[k]));
        if(live){
          // Require comparable footprints, not just a common widget or one shared column.
          const left=a.body,right=b.body;
          if(left.count!==right.count||left.box.some((n,i)=>Math.abs(n-right.box[i])>2)||
              Math.min(left.share,right.share)<.65*Math.max(left.share,right.share)||
              different.length===5)continue;
        }
        if(modern&&JSON.stringify(a.evidence)!==JSON.stringify(b.evidence))different.push("evidence");
        review.push({routes:[page.route,p.route],keys:[b.body.key,a.body.key],body:a.body.type,different,
          ...(modern?{tasks:[page,p].map(r=>({kind:r.flow?.kind,cue:r.flow?.cue,action:r.flow?.action}))}:{})});
      }
      prior.push({page:p,task:purpose,view:a});
    }
    if(!live)return review;
    const pair=review.sort((a,b)=>a.different.length-b.different.length)[0];
    if(modern&&pair)return [{...pair,reason:"对照两页首屏的判断依据和下一步，说明共用主体的理由，或调整妨碍任务的部分"}];
    return pair?[{...pair,reason:"不同工作共用相近的主体与位置，复看对象、依据及办理路径能否区分"}]:[];
  }
  function attention(plan,view,{paint,outcomes}={}){
    const hints=[],job=plan.flow?.job||plan.primary,lead=plan.spotlight;
    if(!modern&&(!lead||job===lead))return hints;
    const flag=(code,key,reason)=>hints.push({code,key,reason});
    if(modern){
      const {available,used,ratio}=view.workspace;
      if(available>=1440&&ratio<.85)flag("workspace-width",job,
        "工作区净宽 "+available+" px，内容 "+used+" px。核对整页限宽，优先恢复折叠信息或增加可比较维度");
      const picture=view.graphics.find(g=>g.role!=="data");
      if(plan.intent.reading){
        const key=plan.intent.answer?.key;
        const original=key&&view.regions.find(r=>r.key.split(/\s+/).includes(key));
        const focus=view.regions.find(r=>r.key.split(/\s+/).includes(lead));
        if(focus&&original&&original.share>focus.share&&original!==focus)
          flag("reading-balance",key,"必读值所占区域大于提案的视觉重点。实看两者能否一眼区分，并核对最先能办的对象。");
      }
      if(picture)flag("graphic-review",picture.key,"遮住图形，复看主读数和动作是否更清楚。业务图形核对数据依据与选中结果");
      if(outcomes?.[job])return hints;
    }
    const area=view.regions.find(r=>r.key.split(/\s+/).includes(job));
    if(!area)flag("job-offscreen",job,modern?"首屏未见主任务，核对区域位置":"视觉重点与主任务分离，首屏未见主任务");
    else{
      if(plan.flow?.action&&!view.steps.length)
        flag("job-action",job,"主任务区未定位到首屏可操作的下一步，核对实页和动作标记");
      const boxes=Object.values(view.evidence);
      if(plan.flow?.cue?.length&&!boxes.length)
        flag("job-evidence",job,"主任务区未定位到标注的首眼依据，复看对象和判断条件是否相邻");
      // Coordinates use viewport tenths. Ignore ordinary left/right separation within a row.
      if(plan.flow?.action&&boxes.length&&view.steps.length&&boxes.every(([,y,,h])=>
        view.steps.every(p=>Math.abs(Number(p.split(",")[1])-y-h/2)>3+h/2)))
        flag("job-distance",job,"可见依据和下一步相距较远，复看动作是否属于当前对象");
    }
    if(paint?.some(x=>x.key===lead&&x.layers?.some(l=>l.includes("image")||l.includes("gradient"))))
      flag("lead-layer",lead,"视觉重点有背景图层，复看移去装饰后能否识别主任务和操作");
    return hints;
  }
  // First-screen evidence belongs to one object. Never export keys, text or business values.
  function opening(plan,nodes,top,outcomes,flag,expected,state){
    const {job=plan.primary,opening:spec}=plan.flow;
    const keyed=["1.10.5","1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent.productVersion);
    const report={status:"unverified",complete:0,usable:0,blocked:0,fields:spec.fields,rows:[]};
    if(state==="readonly"&&spec.action)report.readonly=0;
    if(["detail","loading","error"].includes(state))return {...report,outcome:state,missing:["list"]};
    if(!top)return {...report,missing:["page-top"]};
    if(!keyed&&outcomes?.[job])return {...report,status:"verified",outcome:outcomes[job]};
    const areas=nodes.filter(n=>n.dataset.oRegion.split(/\s+/).includes(job));
    const missing=new Set(),faults=new Set(),items=[],details=new Map();
    const row="[data-o-item],tbody>tr:has(td):not(:has(.no-orders)),.orbit-record[data-id],[role=row]:has([role=cell],[role=gridcell])";
    const next="[data-o-next],button[data-shop][data-value]"+(spec.viaSelection?",[data-o-choice],[data-o-select]":"");
    // Traverse open component trees, respecting region boundaries and nested objects.
    function collect(el,item){
      if(el.matches(row)){
        item={el,key:el.dataset.oItem||el.dataset.id,parts:[]};
        items.push(item);
      }else if(!item&&el.dataset.oSelectedId){
        const key=el.dataset.oSelectedId;
        if(!details.has(key))details.set(key,[]);
        item={parts:details.get(key)};
      }
      if(item&&el.matches(next+",[data-o-value],[data-o-blocked],[data-o-reason]"))item.parts.push(el);
      for(const child of (el.shadowRoot||el).children)if(!child.matches(mark))collect(child,item);
    }
    for(const area of areas)collect(area);
    // An inner scroller can move the primary records while the page stays at zero.
    if(["1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent.productVersion)){
      const seen=new Set();
      for(const {el} of items){
        for(let n=el.parentElement||el.getRootNode().host;n&&!seen.has(n);n=n.parentElement||n.getRootNode().host){
          seen.add(n);
          if(n.scrollTop>1&&n.scrollHeight>n.clientHeight+1)return {...report,missing:["list-top"]};
        }
      }
    }
    // Only compare the rendered page with the caller's independent sample.
    // Business keys and values never leave this call.
    const sample=new Map(),text=v=>String(v).trim().replace(/\s+/g," ");
    const valid=v=>typeof v==="string"&&text(v)||Number.isFinite(v);
    if(keyed){
      if(expected===undefined)missing.add("rows");
      else if(!Array.isArray(expected))faults.add("expectation");
      else for(const r of expected){
        if(!valid(r?.id)||sample.has(String(r.id))||
           Object.keys(r).some(k=>!["id","values","urgent","actionId","blocked"].includes(k))||
           ["urgent","blocked"].some(k=>k in r&&typeof r[k]!=="boolean")||
           "actionId" in r&&!valid(r.actionId)||
           "values" in r&&(!r.values||typeof r.values!=="object"||Array.isArray(r.values)||
             Object.entries(r.values).some(([k,v])=>!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(k)||!valid(v)))){
          faults.add("expectation");continue;
        }
        sample.set(String(r.id),r);
      }
      if(items.length&&expected?.length===0||!items.length&&sample.size)faults.add("binding");
    }
    function finish(){
      for(const code of faults)flag("opening-"+code,job);
      if(missing.size)report.missing=[...missing];
      report.status=faults.size?"failed":missing.size?"unverified":"verified";
      return report;
    }
    if(!items.length){
      if(outcomes?.[job])report.outcome=outcomes[job];
      else missing.add("items");
      return finish();
    }
    for(const n of nodes){
      if(n.dataset.oSelectedId&&!areas.includes(n)&&plan.regions.some(r=>r.follows===job&&
          n.dataset.oRegion.split(/\s+/).includes(r.key)))collect(n);
    }
    const shown=n=>rendered(n)&&!n.closest("[aria-hidden=true]")&&n.getBoundingClientRect().height>0;
    const readable=n=>shown(n)&&(n.innerText?.trim()||n.matches("img[alt],canvas[aria-label],svg[aria-label]"));
    const enabled=n=>shown(n)&&n.matches("button,a[href],summary,input[type=submit],[role=button][tabindex]")&&
      !n.closest(":disabled,[aria-disabled=true],[inert]")&&getComputedStyle(n).pointerEvents!=="none";
    const full=n=>OrbitMeasure199(n).complete;
    // With separate table borders the centre of a row may hit the table between two cells.
    function entire(n){
      if(full(n))return true;
      const cells=n.matches("tr")?[...n.cells].filter(shown):[];
      return cells.length>0&&cells.every(full);
    }
    const keys=new Set();
    for(const {el,key,parts} of items){
      const box=el.getBoundingClientRect(),complete=shown(el)&&entire(el),urgent=el.matches("[data-o-urgent]:not([data-o-urgent=false])");
      const want=sample.get(key);
      if(keyed&&!want)missing.add("rows");
      if(want){
        if(spec.risk&&want.urgent===undefined)missing.add("risk");
        if(want.urgent!==undefined&&want.urgent!==urgent)faults.add("urgent");
        if(el.dataset.id&&el.dataset.id!==key)faults.add("binding");
      }
      const info={top:Math.round(box.top),height:Math.round(box.height),complete,urgent:want?.urgent??urgent,usable:false};
      report.rows.push(info);
      if(complete)report.complete++;
      if(!key?.trim())missing.add("item-id");
      if(key&&keys.has(key))faults.add("binding");
      if(key)keys.add(key);
      if(!shown(el)){faults.add("hidden");continue}
      // An ordinary row crossing the fold is neither a complete row nor a hidden control.
      const fits=box.top>=-.5&&box.bottom<=innerHeight+.5;
      if(fits&&!complete)faults.add("clipped");
      const paired=key&&details.get(key)||[];
      const evidence=[...parts,...paired];
      const requirePart=(all,test,label,code)=>{
        if(!all.length){missing.add(label);return false}
        if(all.some(n=>test(n)&&full(n)))return true;
        if(fits||!all.some(test))faults.add(code);
        return false;
      };
      info.visible=spec.fields.filter(f=>requirePart(evidence.filter(n=>n.dataset.oValue===f),readable,f,"field"));
      const blocked=parts.some(n=>n.hasAttribute("data-o-blocked"));
      const actions=parts.filter(n=>n.matches(next)).concat(paired.filter(n=>n.matches("[data-o-next][data-o-action-id]")));
      const targetOf=n=>n.dataset.oActionId??(spec.viaSelection?n.dataset.oSelect:undefined)??(n.hasAttribute("data-shop")?n.dataset.value:undefined);
      const bound=actions.filter(n=>{
        const target=targetOf(n);
        if(keyed&&n.hasAttribute("data-shop")&&n.dataset.value!==key)faults.add("binding");
        if(target===undefined)return true;
        if(!key)return false;
        if(key!==target){faults.add("binding");return false}
        return true;
      });
      if(want){
        if(spec.fields.some(f=>!Object.hasOwn(want.values??{},f)))missing.add("values");
        for(const [name,value] of Object.entries(want.values??{})){
          const cells=evidence.filter(n=>n.dataset.oValue===name&&readable(n));
          if(!cells.length||cells.some(n=>text(n.innerText??n.textContent)!==text(value)))faults.add("value");
        }
        if(blocked!==!!want.blocked)faults.add("blocked");
        if(spec.action&&state!=="readonly"&&!blocked&&want.actionId===undefined)missing.add("action-id");
        if(want.actionId!==undefined&&(!bound.some(enabled)||
          bound.filter(enabled).some(n=>targetOf(n)!==String(want.actionId))))faults.add("binding");
      }
      if(blocked){
        const reasons=parts.filter(n=>n.matches("[data-o-reason],[data-o-value=reason]")||n!==el&&n.hasAttribute("data-o-blocked"));
        info.reason=requirePart(reasons,readable,"reason","reason");
        if(actions.some(enabled))faults.add("blocked");
        if(complete&&info.reason&&info.visible.length===spec.fields.length)report.blocked++;
      }else if(spec.action&&state==="readonly"){
        if(complete&&info.visible.length===spec.fields.length)report.readonly++;
      }else{
        if(spec.action)info.action=requirePart(bound,enabled,"action","action");
        info.usable=complete&&info.action!==false&&info.visible.length===spec.fields.length;
        if(info.usable)report.usable++;
      }
    }
    for(const id of sample.keys())if(!keys.has(id))faults.add("binding");
    if(!report.complete){
      if(spec.pinned)missing.add("complete");
      else faults.add("offscreen");
    }
    const priority=report.rows.find(r=>r.urgent);
    if(priority){
      report.urgent=report.rows.indexOf(priority)+1;
      if(!priority.complete||keyed&&areas.some(n=>n.dataset.oUrgent==="none"))faults.add("urgent");
    }else if(spec.risk&&!areas.some(n=>n.dataset.oUrgent==="none"))missing.add("urgent");
    const first=report.rows.find(r=>r.height);
    if(first){
      report.first=first.top;
      report.height=first.height;
      // Compare the real space occupied by preceding regions with the actual overflow.
      // A short list or a tall object alone is not evidence of a displaced task.
      const start=Math.min(...areas.map(n=>n.getBoundingClientRect().top));
      const before=nodes.filter(n=>!areas.includes(n)&&!areas.some(a=>n.contains(a)||a.contains(n)))
        .map(n=>n.getBoundingClientRect()).filter(b=>b.bottom<=start+.5&&b.top>=0&&b.left<innerWidth&&b.right>0)
        .sort((a,b)=>a.top-b.top);
      let displaced=0,edge=0;
      for(const b of before){
        displaced+=Math.max(0,b.bottom-Math.max(edge,b.top));
        edge=Math.max(edge,b.bottom);
      }
      const end=Math.max(...report.rows.map(r=>r.top+r.height));
      report.displaced=Math.round(displaced);
      if(!spec.pinned&&first.top>innerHeight/2&&displaced>0&&
         Math.min(displaced,end-innerHeight)>=Math.max(first.height,(innerHeight-first.top)/2))faults.add("space");
    }
    return finish();
  }
  // Check each visible object separately. A logo elsewhere cannot stand in for
  // a missing subject. CSS/illustration composition still needs visual review.
  function subjects(spec,zones,flag){
    const roots=zones.flatMap(zone=>[...zone.querySelectorAll("[data-o-item]")].filter(n=>
      rendered(n)&&n.closest(mark)===zone&&OrbitMeasure199(n).inViewport));
    const selector="img,video,svg[role=img],canvas[role=img],[data-o-media],[role=img]";
    const visible=n=>rendered(n)&&n.getBoundingClientRect().width>0&&n.getBoundingClientRect().height>0&&OrbitMeasure199(n).inViewport;
    const picture=n=>[null,"::before","::after"].some(layer=>{
      const s=getComputedStyle(n,layer);
      return (!layer||!["none","normal"].includes(s.content))&&s.display!=="none"&&
        s.visibility==="visible"&&Number(s.opacity)>0&&/url\(/.test(s.backgroundImage);
    });
    const modes=(roots.length?roots:[...zones]).map(el=>{
      const all=[...(el.matches(selector)?[el]:[]),...el.querySelectorAll(selector)];
      const ok=all.filter(n=>visible(n)&&!n.closest('[aria-hidden="true"]'));
      if(ok.some(n=>n.matches("img")&&n.complete&&n.naturalWidth>0||
             n.matches("video")&&n.readyState>=2&&n.videoWidth>0))return "loaded";
      if(ok.some(n=>n.matches("svg,canvas")&&(!n.matches("svg")||n.children.length)||
          picture(n)))return "review";
      return "missing";
    });
    const missing=roots.length?modes.filter(m=>m==="missing").length:Number(!modes.some(m=>m!=="missing"));
    if(missing)flag("subject-media",spec.key);
    return {objects:roots.length,missing,review:modes.includes("review")};
  }
  // Identify painted children, not just the box carrying the declaration.
  api.drawingNodes=(scope,key,first)=>{
    const media="img,video,svg,canvas,[data-o-media]";
    const hit=[];
    for(const n of scope.querySelectorAll('[data-o-graphic="identity"]')){
      if(!rendered(n))continue;
      for(const el of [n,...n.querySelectorAll(media)]){
        const rect=el.getBoundingClientRect();
        if(!el.closest(mark)?.dataset.oRegion.split(/\s+/).includes(key)||
           !rendered(el)||!rect.width||!rect.height||first&&!OrbitMeasure199(el).inViewport)continue;
        const painted=el.matches("img")?el.complete&&el.naturalWidth:el.matches("video")?el.readyState>=2:
          el.matches("canvas")||el.matches("svg")&&el.children.length||
          [null,"::before","::after"].some(layer=>{
            const s=getComputedStyle(el,layer);
            return (!layer||!["none","normal"].includes(s.content))&&s.display!=="none"&&
              s.visibility==="visible"&&Number(s.opacity)>0&&/url\(/.test(s.backgroundImage);
          });
        if(painted)hit.push(el);
      }
    }
    return [...new Set(hit)];
  };
  function review(plan,result,options){
    const usable=(n,first=false)=>{
      if(!["1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent.productVersion))return true;
      if(n.closest(":disabled,[aria-disabled=true],[inert]")||getComputedStyle(n).pointerEvents==="none")return false;
      if(!first)return true;
      const r=n.getBoundingClientRect();
      return r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1&&
        n.contains(root.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    };
    const route=plan.route,issues=[],flag=(code,key)=>issues.push({code,key});
    const surface=["1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent.productVersion)&&globalThis.OrbitSurface109?.()||root;
    const nodes=[...surface.querySelectorAll(mark)].filter(rendered);
    if(surface.matches?.(mark))nodes.unshift(surface);
    const owns=(el,k)=>el.closest(mark)?.dataset.oRegion.split(/\s+/).includes(k);
    const owners=k=>nodes.filter(n=>owns(n,k));
    const page=result.state==="page",top=page&&scrollY<=1&&!(root.querySelector(".o-content")?.scrollTop);
    const required=result.reuse?.active??[];
    for(const r of plan.regions){
      if(!required.includes(r.key))continue;
      if(r.state&&!owners(r.key).some(n=>n.closest("[data-o-state]")?.dataset.oState===r.state))flag("action-state",r.key);
      if(top&&r.later)for(const f of r.later){
        if(owners(r.key).some(n=>[...n.querySelectorAll("[data-o-value]")].some(el=>
          el.dataset.oValue===f&&owns(el,r.key)&&rendered(el)&&OrbitMeasure199(el).inViewport)))flag("deferred-visible",r.key);
      }
    }
    const a=plan.intent.answer;
    const observed=result.intent?.observed;
    const subject=plan.intent.subject;
    if(top&&subject?.media==="identity"&&required.includes(subject.key)&&
      !observed?.outcomes?.[subject.key]&&!["loading","error","empty"].includes(result.states?.[subject.key])){
      const panel=globalThis.OrbitPrimaryNode?.(subject.key);
      const media=subjects(subject,panel?[panel]:owners(subject.key),flag);
      if(observed)observed.media=media;
    }
    const keyed=["1.10.5","1.10.6","1.10.7","1.10.8","1.10.9","1.10.10","1.10.11","1.10.12"].includes(plan.intent.productVersion),job=plan.flow?.job;
    const rows=keyed&&Object.hasOwn(options?.expect??{},job)?options.expect[job]?.rows:undefined;
    const measured=page&&(keyed||plan.intent.productVersion==="1.10.4")&&plan.flow?.opening&&opening(plan,nodes,top,observed?.outcomes,flag,rows,result.states?.[job]);
    if(measured&&rows!==undefined){
      const v=result.intent.verification;
      const status=measured.status==="verified"?"matched":measured.status==="failed"?"mismatch":"unverified";
      v.fields.push({key:job,type:"rows",status});
      if(status==="mismatch")v.status="failed";
      else if(v.status!=="failed"&&v.fields.some(f=>f.status==="matched"))
        v.status=v.fields.every(f=>f.status==="matched")?"matched":"partial";
    }
    if(modern&&observed?.outcomes)result.issues=result.issues.filter(i=>i.code!=="min-items"||!observed.outcomes[i.key]);
    if(page&&a?.to&&!observed?.outcomes?.[a.key]&&!owners(a.key).some(n=>[...n.querySelectorAll("[data-o-next]")].some(el=>
        owns(el,a.key)&&rendered(el)&&usable(el)&&!el.matches(":disabled,[aria-disabled=true]")&&dest(el)===a.to)))flag("action-destination",a.key);
    const live=modern||plan.intent.productVersion==="1.10.2",current=live||plan.intent.productVersion==="1.10.1";
    let silhouette,structure;
    if(live&&top)structure=snapshot(plan,nodes,result.reuse);
    // Reconcile the proposal with rendered regions. Evidence describes the
    // reading path. It cannot infer taste, or translate prose into layout.
    let reading;
    if(top&&plan.intent.reading){
      const {task,focus,required:fact,drawing}=plan.intent.reading;
      const boxes=Object.create(null),order=[];
      const box=n=>{const r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
      for(const key of new Set([task,focus,fact?.key,drawing?.key].filter(Boolean))){
        const group=owners(key);
        const target=globalThis.OrbitPrimaryNode?.(key);
        const node=group.includes(target)?target:group.sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
        if(!node)continue;
        const [x,y,w,h]=box(node);
        const share=Math.max(0,Math.min(y+h,innerHeight)-Math.max(y,0))*Math.max(0,Math.min(x+w,innerWidth)-Math.max(x,0));
        boxes[key]={box:[x,y,w,h],percent:Math.round(share*100/(innerWidth*innerHeight))};
        if(share)order.push(key);
      }
      order.sort((a,b)=>boxes[a].box[1]-boxes[b].box[1]||boxes[a].box[0]-boxes[b].box[0]);
      reading={order,boxes,steps:structure.steps.length,review:"pending"};
      // Surface actual tradeoffs, not an aesthetic score.
      if(fact){
        const copies=owners(fact.key).flatMap(n=>[...n.querySelectorAll("[data-o-value]")])
          .filter(n=>n.dataset.oValue===fact.value&&owns(n,fact.key)&&rendered(n)&&OrbitMeasure199(n).inViewport);
        reading.readouts=new Set(copies).size;
      }
      if(fact)reading.fact=observed?.readings?.[fact.value]?"located":"unverified";
      if(plan.intent.reading.graphic)reading.drawings=structure.graphics.filter(x=>x.key&&[task,focus,fact?.key,drawing?.key].includes(x.key));
      const ready=key=>!observed?.outcomes?.[key]&&!["empty","loading","error","detail"].includes(result.states?.[key]);
      if(ready(focus)&&!order.includes(focus)&&result.states?.[task]!=="detail")flag("focus-outside",focus);
      if(drawing&&ready(drawing.key)){
        const {key,role,field}=drawing;
        const marks=owners(key).flatMap(n=>[n,...n.querySelectorAll("[data-o-graphic]")]).filter(n=>
          owns(n,key)&&n.dataset.oGraphic===role&&rendered(n)&&n.clientWidth>0&&n.clientHeight>0);
        const match=role==="identity"?api.drawingNodes(surface,key,plan.visible.includes(key)):
          marks.filter(n=>!n.matches("img")||n.complete&&n.naturalWidth);
        const wanted=options?.expect?.[key]?.objectId;
        const available=match.filter(n=>!plan.visible.includes(key)||OrbitMeasure199(n).inViewport);
        if(!available.length)flag("drawing-missing",key);
        if(role==="identity"&&wanted!=null&&(!available.length||!available.every(n=>
          n.closest("[data-o-object],[data-o-item]")?.matches("[data-o-object]")?
          n.closest("[data-o-object]").dataset.oObject===String(wanted):
          n.closest("[data-o-item]")?.dataset.oItem===String(wanted))))flag("drawing-object",key);
        if(role==="data"&&!available.some(n=>[n,...n.querySelectorAll("[data-o-value]")].some(el=>
          owns(el,key)&&el.dataset.oValue===field&&rendered(el))))flag("drawing-field",key);
        reading.drawing={key,role,targets:available.map(box),status:issues.some(i=>i.key===key&&i.code.startsWith("drawing-"))?"failed":"review"};
      }
    }
    if(routes.length&&page){
      if(root.documentElement.dataset.oRoute!==route)flag("route-style",route);
      const links=[...root.querySelectorAll("[data-o-nav] [data-o-destination]")];
      for(const r of routes)if(!r.parent&&!links.some(n=>dest(n)===r.route&&n.matches("a[href],button,[role=link][tabindex],[role=tab][tabindex]")&&
          !n.matches(":disabled,[aria-disabled=true]")))flag("route-link",r.route);
      if(!links.some(l=>dest(l)===(plan.parent||route)&&l.getAttribute("aria-current")==="page"))flag("route-current",route);
      if(plan.parent){
        if(![...root.querySelectorAll("[data-o-back]")].some(n=>rendered(n)&&usable(n,top||options?.entry===true)&&dest(n)===plan.parent&&n.matches("a[href],button:not(:disabled)")))
          flag("detail-return",route);
        if(![...root.querySelectorAll("[data-o-object]")].some(n=>rendered(n)&&n.dataset.oObject.trim()))
          flag("detail-object",route);
      }
      for(const r of routes)if(r.parent===route&&nodes.some(n=>n.querySelector("[data-o-item]"))&&
        ![...root.querySelectorAll("a[data-o-to][href],button[data-o-to]:enabled")].some(n=>rendered(n)&&usable(n)&&dest(n)===r.route))
        flag("detail-entry",r.route);
      if(!required.includes(plan.primary)&&result.states?.[plan.primary]!=="detail")flag("route-content",route);
      if(top&&owners(plan.primary).some(n=>OrbitMeasure199(n).inViewport)&&!issues.length){
        visited.add(route);
        // Coarse geometry for comparison, never an automatic originality or beauty score.
        silhouette=nodes.filter(n=>OrbitMeasure199(n).inViewport).map(n=>{
          const box=n.getBoundingClientRect();
          return [box.left/innerWidth,box.top/innerHeight,box.width/innerWidth,Math.min(1,box.height/innerHeight)].map(f=>Math.round(10*f));
        }).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
        if(current&&!live)structure=snapshot(plan,nodes,result.reuse);
        // A subsequent detail view must not replace the route's first usable page.
        const prior=samples.get(route);
        if(!observed?.outcomes?.[plan.primary]&&(!live||!prior?.structure?.body||prior.width!==innerWidth||prior.height!==innerHeight))
          samples.set(route,{width:innerWidth,height:innerHeight,shape:JSON.stringify(silhouette),structure});
      }
    }
    const sameGeometry=silhouette?routes.filter(r=>{
      const s=samples.get(r.route);
      return r.route!==route&&s?.width===innerWidth&&s.height===innerHeight&&s.shape===JSON.stringify(silhouette);
    }).map(r=>r.route):[];
    result.issues.push(...issues);
    return {route,issues,...(reading?{reading}:{}),visited:[...visited],unseen:routes.filter(p=>!visited.has(p.route)).map(p=>p.route),silhouette,sameGeometry,
      ...(result.states?{states:result.states}:{}),
      ...(measured?{opening:measured}:{}),
      ...(current?{structure,review:compare(live)}:{}),
      ...(live?{attention:structure?attention(plan,structure,observed):[]}:{})};
  }
  api.review=review;
  if(routes.length){
    api.open=open;
    const start=()=>open(api.current()?.route||initial.route);
    if(root.readyState==="loading")root.addEventListener("DOMContentLoaded",start,{once:true});
    else start();
  }
})(document,OrbitPage,OrbitPagePlan);
