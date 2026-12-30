"use strict";
// A foreground receipt belongs to one route, state, viewport and active layer.
// Never satisfy it with a page-wide inventory or a previous modal's children.
const {createHash}=require("node:crypto");
const digest=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const sceneKey=s=>JSON.stringify([s?.route,s?.state,s?.width,s?.view??null]);
const active=v=>v?.visible!==false&&v?.authorized!==false&&v?.permission!=="none"&&!v?.disabled;
const toSlot={list:"table",table:"table",gallery:"gallery",queue:"queue",board:"board",timeline:"history-list",picking:"picking",grouped:"grouped"};
const viewSlot=(page,k)=>Object.hasOwn(toSlot,k)?toSlot[k]:page?.automatic?.find(s=>
 s.request?.intentKey===k&&["view","need"].includes(s.request.source))?.key;
const text=x=>typeof x==="string"&&!!x.trim();
const layers=new Set(["page","dialog","drawer","popover"]);
const isProbe=x=>text(x?.selector)&&text(String(x.value??""))&&
 (!x.attr||/^(data-[\w-]+|aria-[\w-]+|id|name|href|form)$/.test(x.attr));
function validateScenes(scenes,pages=[],widths=[]){
 const issues=[],keys=new Set();
 if(!Array.isArray(scenes)||!scenes.length)return ["缺少前景验收场景"];
 for(const s of scenes){
  const k=sceneKey(s),fail=msg=>issues.push(k+" · "+msg);
  if(!text(s?.route)||!text(s.state)||!Number.isInteger(s.width)||s.width<1||!layers.has(s.layer)||
    !text(s.selector)||keys.has(k)){fail("前景场景不完整或重复");continue}
  keys.add(k);
  const page=pages.find(p=>p.id===s.route);
  if(pages.length&&(!page||page.states&&!page.states.includes(s.state)||
    (page.widths||widths).length&&!(page.widths||widths).includes(s.width)))fail("未登记的前景场景");
  if(page?.layer&&page.layer!==s.layer||page?.state&&!page.states&&page.state!==s.state)fail("与独立状态的前景层声明不符");
  // Standalone capture has no page inventory. Only accept an unregistered
  // view with a safe key and explicit custom target, then bind to the frozen
  // slot in prepare() where page.automatic is available.
  const local=!pages.length&&text(s.view)&&/^[\p{L}\p{N}_][\p{L}\p{N}_.:-]*$/u.test(s.view)&&
    !s.view.split(/[.:]/).some(k=>["constructor","prototype","__proto__"].includes(k))&&
    Array.isArray(s.targets)&&s.targets.some(t=>t?.id==="custom");
  if(s.view!=null&&(!(viewSlot(page,s.view)||local)||!text(s.viewSelector)))fail("切换视图需提供选中控件或当前视图选择器");
  if((s.layer!=="page"||s.object||s.receipt||s.actions?.length)&&!isProbe(s.object))fail("需指定当前业务对象");
  if(s.receipt&&(!isProbe(s.receipt)||(s.receipt.action!=null&&(!text(s.receipt.action)||
    s.receipt.actionAttr!=null&&!/^data-[\w-]+$/.test(s.receipt.actionAttr)))))fail("回执需明确可见状态及来源动作");
  if(s.actions!=null&&(!Array.isArray(s.actions)||s.actions.some(a=>!text(a?.key)||!isProbe({...a,value:a.key}))||
    new Set(s.actions.map(a=>a.key)).size!==s.actions.length))fail("操作需指定唯一动作键和局部选择器");
  if(!Array.isArray(s.targets)||!s.targets.length||s.targets.some(t=>!text(t?.region)||!text(t.id)||!text(t.selector))||
    new Set(s.targets.map(t=>t.region)).size!==s.targets.length)fail("缺少前景区域、原件、选择器或区域重复");
  else if(s.targets.some(t=>t.id==="ui-feedback")&&!s.receipt)fail("反馈区域必须核对回执内容");
 }
 for(const page of pages)for(const state of page.states||[])for(const width of page.widths||widths){
  if(!scenes.some(s=>s?.route===page.id&&s.state===state&&s.width===width))
   issues.push("必测状态没有前景场景 "+sceneKey({route:page.id,state,width}));
 }
 return issues;
}
// Bind each replayed request back to the state that owns it. A shared result
// can cover several requests, but a modal may not move its evidence to a page.
function validateBindings(pages,rows,{scenes,widths=[]}){
 const index=new Map(pages.map(p=>[p.id,p]));
 for(const p of pages){
  for(const sub of (p.surfaces||[]).filter(active)){
   const child=index.get(p.id+"/"+sub.state);
   if(!child||child.layer!==sub.layer)throw Error("未独立登记二级界面 "+p.id+"/"+sub.state);
  }
  const slots=new Set(p.automatic.map(a=>a.key));
  for(const v of (p.brief.evidence?.views||[]).filter(active)){
   const name=v.key||v;
   if(!slots.has(viewSlot(p,name)))throw Error("声明的视图缺少可核对位置 "+p.id+"/"+name);
  }
 }
 for(const row of rows){
  const p=index.get(row.route),dest=index.get(row.finalRoute),slot=p.automatic.find(s=>s.key===row.key);
  const r=dest.regions?.find(r=>r.key===row.region);
  const fail=what=>{throw Error(row.route+"/"+row.key+" · "+what)};
  if(dest.regions&&(!r||(r.status==="project"?"custom":r.id)!==row.id))fail("成品区域与最终选型不一致");
  if(p.layer&&p.layer!=="page"&&p.id!==dest.id)fail("前景业务不能借用其他页面");
  const available=scenes.filter(s=>s.route===dest.id&&(!r?.state||r.state===s.state)&&
    s.targets.some(t=>t.region===row.region&&t.id===row.id));
  if(!available.length)fail("缺少前景区域计划");
  const required=dest.widths||widths;
  const allWidths=required.length?required:[...new Set(scenes.filter(s=>s.route===dest.id).map(s=>s.width))];
  const views=(p.brief.evidence?.views||[]).filter(active).map(v=>v.key||v).filter(name=>viewSlot(p,name)===row.key);
  for(const width of allWidths){
   const at=available.filter(s=>s.width===width);
   if(!at.length)fail("缺少前景区域计划 "+width);
   for(const view of views)if(!at.some(s=>viewSlot(p,s.view)===viewSlot(p,view)))fail("缺少切换视图 "+view+" "+width);
   const h=slot.request||{};
   if(h.capability==="feedback"&&!at.some(s=>s.receipt&&(!h.actionKey||s.receipt.action===h.actionKey)))
    fail("反馈缺少对应业务回执 "+width);
   for(const action of h.actionKeys||[]){
    if(!at.some(s=>s.actions?.some(a=>a.key===action)))fail("前景缺少动作 "+action+" "+width);
    if(h.actions?.find(a=>a.key===action)?.receipt&&!scenes.some(s=>s.route===dest.id&&s.width===width&&
       s.receipt?.action===action&&at.some(x=>x.actions?.some(a=>a.key===action)&&x.object?.value===s.object?.value)))
      fail("缺少同一对象的状态回执 "+action);
   }
  }
 }
}
// Self-contained browser probe, including open shadow roots. Only compare named,
// non-editable identity/status fields. Do not return entered text or form data.
const inspectForeground=require("./component-contract.js").browserProbe(function inspectForeground(scene,contract){
 const issues=[],positions=[],actions=[];
 const parent=n=>n?.parentElement||n?.getRootNode().host;
 const closest=(n,selector)=>{for(;n;n=parent(n))if(n.matches(selector))return n;};
 const rendered=n=>{
  const box=n.getBoundingClientRect();
  if(!box.width||!box.height||closest(n,'[hidden],[aria-hidden="true"],[inert]:not(.lib-group)'))return false;
  for(let e=n;e;e=parent(e)){
   const style=getComputedStyle(e);
   if(+style.opacity===0||style.visibility!=="visible"||style.contentVisibility==="hidden")return false;
  }
  return true;
 };
 function exposed(el,centerOnly=false){
  const r=el.getBoundingClientRect();
  const l=Math.max(r.left,0),t=Math.max(r.top,0),w=Math.min(r.right,innerWidth)-l,h=Math.min(r.bottom,innerHeight)-t;
  if(w<=0||h<=0)return false;
  return (centerOnly?[[.5,.5]]:[[.5,.5],[.2,.2],[.8,.8]]).some(([x,y])=>{
   for(let n=el;n;n=n.getRootNode().host){
    const hit=n.getRootNode().elementFromPoint(l+x*w,t+y*h);
    // Original read-only sections use inert to suppress writes. They can
    // still prove the visible value, never a clickable action.
    if(!n.contains(hit)&&!(n.closest(".lib-group[inert]")&&hit?.contains(n)))return false;
   }
   return true;
  });
 }
 function find(root,selector){
  if(selector===":scope")return [root];
  const roots=[root],nodes=[];
  if(root.shadowRoot)roots.push(root.shadowRoot);
  for(const r of roots){
   nodes.push(...r.querySelectorAll(selector));
   for(const n of r.querySelectorAll("*"))if(n.shadowRoot)roots.push(n.shadowRoot);
  }
  return nodes.filter(rendered);
 }
 function visibleReceipt(n){
  const statuses=find(n,'[role=status],[role=alert],[aria-live]').filter(s=>s.innerText?.trim());
  const content=statuses.length?statuses:[n];
  return content.some(s=>s.innerText?.trim()&&contract.painted(s,()=>exposed(s)));
 }
 function one(root,selector,passive=false){
  const found=find(root,selector);
  if(found.length!==1||!(passive==="disabled"?contract.painted(found[0],()=>exposed(found[0])):
    passive?visibleReceipt(found[0]):exposed(found[0])))throw Error(selector+" 未唯一命中可见前景");
  return found[0];
 }
 const layerTypes={
  dialog:'dialog[open],[role="dialog"],[role="alertdialog"],[aria-modal="true"]',
  drawer:'[data-layer="drawer"],[data-drawer],[role="dialog"],dialog[open]',
  popover:'[popover]:popover-open,[data-layer="popover"],[role="menu"],[role="listbox"]'
 };
 const clean=x=>String(x??"").replace(/\s+/g," ").trim();
 const read=(n,attr)=>attr?clean(n.getAttribute(attr)):clean(n.innerText);
 let object=false,receipt=false,receiptNode;
 try{
  if(innerWidth!==scene.width)throw Error("前景视口宽度不符");
  const root=one(document,scene.selector);
  const layers=find(document,layerTypes.dialog+',[data-layer="drawer"],[data-drawer],[popover]:popover-open,[data-layer="popover"]').filter(n=>exposed(n));
  if(scene.layer==="page"?layers.length:!root.matches(layerTypes[scene.layer])||
    layers.some(n=>n!==root&&closest(n,scene.selector)===root))throw Error("当前活动层与前景计划不符");
  if(scene.viewSelector){
   const view=one(root,scene.viewSelector);
   if(view.matches('[aria-pressed="false"],[aria-selected="false"],[aria-current="false"]'))
    throw Error("切换视图未选中");
  }
  function check(spec,kind){
   const n=one(root,spec.selector,spec===scene.receipt);
   if(n.matches('input,textarea,select,[contenteditable]')||read(n,spec.attr)!==clean(spec.value))throw Error("前景"+kind+"不符");
   return true;
  }
  if(scene.object)object=check(scene.object,"业务对象");
  for(const a of scene.actions||[]){
   const n=one(root,a.selector,a.disabled?"disabled":false);
   if(!n.matches('button,input[type=submit],a[href],[role=button],[role=link],[role=menuitem]')||
    read(n,a.attr)!==clean(a.key)||!!closest(n,':disabled,[aria-disabled=true],[inert]')!==!!a.disabled||
    (!a.disabled&&(getComputedStyle(n).pointerEvents==="none"||!exposed(n,true))))throw Error("前景操作不符 "+a.key);
   if(a.objectAttr&&read(n,a.objectAttr)!==clean(scene.object.value))throw Error("操作指向其他对象");
   actions.push(a.key);
  }
  if(scene.receipt){
   receipt=check(scene.receipt,"回执");
   const status=one(root,scene.receipt.selector,true);
   receiptNode=status;
   if(scene.receipt.action&&read(status,scene.receipt.actionAttr||"data-action")!==scene.receipt.action)
    throw Error("回执来源动作不符");
   if(scene.receipt.objectAttr&&read(status,scene.receipt.objectAttr)!==clean(scene.object.value))
    throw Error("回执指向其他对象");
  }
  const seen=new Set();
  for(const target of scene.targets){
   const {region,id}=target,passive=id==="ui-feedback"||target.selector===scene.receipt?.selector;
   const node=one(root,target.selector,passive);
   const position={region,id,visible:true};
   if(target.variant)one(node,target.variant);
   if(id==="custom"){
    if(!clean(node.innerText)&&!find(node,'input,button,img,select,canvas,svg').length)throw Error("空定制区域 "+region);
    Object.assign(position,{mode:"custom",contentVerified:true});
   }else{
    const selector='[data-orbit-item="'+CSS.escape(id)+'"]';
    const candidates=[...(node.matches(selector)?[node]:[]),...find(node,selector)];
    const current=candidates.filter(n=>!contract.identify(n).wrapper&&(passive?visibleReceipt(n):exposed(n)));
    if(!current.length)throw Error("前景缺少可见原件 "+region);
    for(const el of current){
     if(id==="ui-feedback"){
      const inside=(n,container)=>{for(;n;n=parent(n))if(n===container)return true;return false};
      if(!inside(el,receiptNode)&&!inside(receiptNode,el))throw Error("回执与前景反馈区域不符 "+region);
     }
     const owner=closest(el,"[data-region]");
     if(owner&&owner.dataset.region!==region)throw Error("前景区域归属不符 "+region);
     if(seen.has(el))throw Error("同一实例重复占用区域");
     seen.add(el);
     const {mode,host,integrity}=contract.identify(el);
     if(!integrity)throw Error("前景原件完整性不符 "+region);
     const bound=host?.[Symbol.for("orbit.content.integrity")]?.()===true;
     if(bound)position.contentBound=true;
     if(id==="ui-table"){
      const view=el.matches(".orbit-workflow[data-view]")?el:el.querySelector(".orbit-workflow[data-view]");
      const presentation=view?.dataset.view||(el.querySelector("tr.orbit-group")?"grouped":"table");
      if(position.presentation&&position.presentation!==presentation)throw Error("同一区域混用不同视图");
      position.presentation=presentation;
     }
     if(position.mode&&position.mode!==mode)throw Error("同一前景区域混用接入方式");
     Object.assign(position,{mode,integrity:true});
    }
   }
   positions.push(position);
  }
 }catch(e){issues.push(e.message)}
 return {positions,object,receipt,actions,issues};
});
async function captureForeground(page,scene){
 const problems=validateScenes([scene]);
 if(problems.length)throw Error(problems.join(" / "));
 const {route,state,width,layer}=scene;
 const evidence={route,state,width,layer,...(scene.view?{view:scene.view}:{}),spec:digest(scene),...await page.evaluate(inspectForeground,scene)};
 if(scene.geometry){
  const metrics=await page.evaluate(require("./page-quality.js").measurePage,scene.geometry);
  evidence.geometry={passed:metrics.passed,checks:metrics.checks};
  evidence.issues.push(...metrics.issues.map(i=>"布局不符 "+i.code+" "+i.selector));
 }
 return {...evidence,sha256:digest(evidence)};
}
function reviewForeground(scenes,receipts=[]){
 const issues=validateScenes(scenes),positions=[],used=new Set();
 if(issues.length)return {ok:false,issues,positions,covered:0};
 const expected=new Map(scenes.map(s=>[sceneKey(s),s]));
 for(const row of receipts){
  const k=sceneKey(row),s=expected.get(k);
  if(!s||used.has(k)){issues.push("重复或未登记的前景证据 "+k);continue}
  const {sha256,...data}=row;
  if(s.geometry&&(!row.geometry?.passed||!row.geometry.checks?.length||row.geometry.checks.some(c=>!c.pass))||
    digest(data)!==sha256||row.spec!==digest(s)||row.layer!==s.layer||row.issues?.length!==0||
    (s.object&&!row.object)||(s.receipt&&!row.receipt)||JSON.stringify(row.actions)!==JSON.stringify((s.actions||[]).map(a=>a.key))||
    row.positions?.length!==s.targets.length||s.targets.some((t,i)=>{
     const p=row.positions[i];
     return !p?.visible||p.region!==t.region||p.id!==t.id||(t.id==="custom"?!p.contentVerified:!p.integrity);
    })){
   issues.push("前景证据不完整或不符 "+k+" "+(row.issues||[]).join(" "));continue
  }
  used.add(k);
  positions.push(...row.positions.map(p=>({...p,route:s.route,state:s.state,width:s.width,layer:s.layer})));
 }
 for(const k of expected.keys())if(!used.has(k))issues.push("缺少有效前景证据 "+k);
 return {ok:!issues.length,issues,positions,covered:used.size,required:expected.size};
}
module.exports={validateScenes,validateBindings,captureForeground,reviewForeground,sceneKey};
