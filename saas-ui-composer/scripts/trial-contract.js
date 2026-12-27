"use strict";
// Trial identity is representation × interaction × actual container × sample.
// One component may implement several layouts. A passing layout proves only itself.
const text=x=>typeof x==="string"&&!!x.trim();
const uniq=xs=>[...new Set(xs)];
const identity=x=>JSON.stringify([x.route,x.key,x.id,x.plan,x.environment?.key]);
function validateEnvironments(environments,pages){
 if(!Array.isArray(environments)||!environments.length)throw Error("缺少必测试接环境");
 for(const e of environments){
  if(!text(e?.key)||!Number.isInteger(e.width)||e.width<1||!text(e.sample)||
   (e.mode!=null&&!["desktop","narrow","mobile"].includes(e.mode))||
   !Array.isArray(e.semantics)||!e.semantics.length||!e.semantics.every(text)||
   (e.count!=null&&(!Number.isInteger(e.count)||e.count<0||!text(e.items)))||
   (e.ids!=null&&(!Array.isArray(e.ids)||!e.ids.every(text)||e.ids.length!==e.count||uniq(e.ids).length!==e.count))||
   !pages.some(p=>(!e.route||e.route===p.id)&&(!e.slot||p.automatic.some(s=>s.key===e.slot))))
   throw Error("试接环境缺少有效位置、宽度、样本、业务动作或条数依据");
 }
}
function variantSelector(plan){
 if(plan.props?.masterView==="gallery")return '[data-view="gallery"]';
 if(plan.props?.view)return '[data-view="'+plan.props.view+'"]';
 if(plan.id.endsWith("-columns"))return "table";
 if(plan.id==="ui-table:grouped")return "tbody tr.orbit-group";
 if(plan.id==="ui-detail:matrix")return '[data-orbit-item="ui-matrix"]';
 if(plan.id==="ui-detail:receipt")return '[role="status"]';
}
function requirements(row,slot,environments){
 const contexts=environments.filter(e=>(!e.route||e.route===row.route)&&(!e.slot||e.slot===row.key));
 if(!contexts.length||uniq(contexts.map(e=>e.key)).length!==contexts.length)throw Error("试接环境遗漏或重复 "+row.route+"/"+row.key);
 const plans=[...slot.plans];
 // Evidence-only candidates can be tried but never count as a fully compatible plan.
 for(const id of uniq([...row.offered,...row.required]))if(!plans.some(p=>p.component===id))
  plans.push({component:id,id,fit:"partial",props:{}});
 if(uniq(plans.map(p=>p.id)).length!==plans.length)throw Error("试接方案键重复 "+row.key);
 return plans.flatMap(p=>contexts.map(({variants,...context})=>{
  const {selector,items,rowKey}=variants?.[p.id]||{};
  const semantics=uniq([...context.semantics,...(slot.request?.actionKeys||[]),...(p.rowActionKeys||[]),p.submitKey,p.portable?.navigate?"open":null].filter(text));
  const events=semantics.filter(k=>["input","change","click","submit","open"].includes(k));
  const environment={...context,...(items?{items}:{}),...(rowKey?{rowKey}:{})};
  const mode=context.mode||(context.width<=390?"mobile":context.width<=480?"narrow":"desktop");
  const props={...p.props,...(slot.responsive?.[mode]===p.id?slot.variants?.[mode]:{})};
  const layout=props.view&&props.layout?'[data-layout="'+(props.layout==="compact"?"compact":"auto")+'"]':null;
  const selectors=uniq([variantSelector(p),layout,selector].filter(text));
  return {id:p.component,plan:p.id,fit:p.fit,renderer:p.renderer??null,props,...(p.portable?{contentPlan:p}:{}),semantics,events,environment,selectors};
 }));
}
function jobs(row){
 return row.requirements.map(req=>({route:row.route,key:row.key,source:row.source,...req}));
}
// Inlineable browser probe. Reject cloned data attributes, wrong-size wrappers,
// the wrong workflow view, missing records and duplicate identity keys.
function inspectTrial(host,job){
 const {id,environment:e}=job;
 const attr='[data-orbit-item],[data-orbit-native]';
 const candidates=[host,...host.querySelectorAll(attr)].filter(n=>(n.dataset.orbitNative||n.dataset.orbitItem)===id);
 const originals=candidates.filter(n=>typeof n[Symbol.for(n.shadowRoot?"orbit.original.integrity":"orbit.native.integrity")]==="function");
 if(originals.length!==1)throw Error("试接需唯一挂载指定原件 "+id);
 const el=originals[0],root=el.shadowRoot||el;
 if(!el[Symbol.for(el.shadowRoot?"orbit.original.integrity":"orbit.native.integrity")](new Map()))throw Error("试接原件完整性不符 "+id);
 if(job.contentPlan&&el[Symbol.for("orbit.content.integrity")]?.()!==true)
  throw Error("展示方案必须使用 bindContent 绑定本次可见数据");
 const rendered=n=>n.getClientRects().length&&n.getBoundingClientRect().width&&n.getBoundingClientRect().height&&
   (!n.checkVisibility||n.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}));
 const visible=[...root.querySelectorAll("*")].filter(rendered);
 const box=host.getBoundingClientRect();
 if(!rendered(el)||Math.abs(box.width-e.width)>1||host.dataset.trialSample!==e.sample)throw Error("试接容器或样本不符");
 for(const s of job.selectors)if(!visible.some(n=>n.matches(s)))throw Error("未渲染指定方案 "+job.plan+" "+s);
 if(id==="ui-table"&&!job.props.view&&visible.some(n=>n.matches(".orbit-workflow[data-view]")))throw Error("表格试接使用了其他视图");
 if(job.plan.endsWith(":master-detail")){
  const partner=id==="ui-table"?"ui-detail":"ui-table";
  if(![...host.querySelectorAll(attr)].some(n=>(n.dataset.orbitNative||n.dataset.orbitItem)===partner&&rendered(n)&&
    n[Symbol.for(n.shadowRoot?"orbit.original.integrity":"orbit.native.integrity")]?.(new Map())))
   throw Error("主从方案缺少同时可见的另一侧原件 "+partner);
 }
 const rows=e.items?visible.filter(n=>n.matches(e.items)):[];
 if(e.count!=null&&rows.length!==e.count)throw Error("样本条数不符");
 if(e.ids&&rows.some((n,i)=>(e.rowKey?.startsWith("text:")?n.querySelector(e.rowKey.slice(5))?.innerText.trim():n.getAttribute(e.rowKey||"data-id"))!==e.ids[i]))throw Error("样本对象或次序不符");
 return {width:Math.round(box.width),height:Math.round(box.height),nodes:visible.length,openShadow:!!el.shadowRoot,
   sample:host.dataset.trialSample,count:rows.length,selectors:job.selectors,contentBound:!!job.contentPlan};
}
// Browser-side event evidence supplements named readbacks. Never collect
// entered values, keys pressed, event payloads or persistent listeners.
function observeEvents(host){
 const seen=new Set(),controller=new AbortController();
 const roots=[host];
 for(const node of roots)for(const el of node.querySelectorAll("*"))if(el.shadowRoot)roots.push(el.shadowRoot);
 for(const root of roots)for(const type of ["input","change","click","submit","keydown"]){
  root.addEventListener(type,e=>{if(e.isTrusted)seen.add(type)},{capture:true,signal:controller.signal});
 }
 return ()=>{controller.abort();return [...seen].sort()};
}
function assertTrial(job,checks,geometry){
 const {environment:e}=job;
 if(!!job.contentPlan!==geometry.contentBound||Math.abs(geometry.width-e.width)>1||geometry.sample!==e.sample||(e.count!=null&&geometry.count!==e.count)||
    JSON.stringify(geometry.selectors)!==JSON.stringify(job.selectors))throw Error("试接容器、方案或样本不符");
 const missing=job.semantics.filter(key=>!checks.some(c=>c.key===key));
 if(missing.length)throw Error("未测指定业务动作 "+missing.join(","));
 for(const key of job.events){
  if(!checks.some(c=>c.key===key&&c.pass))continue;
  const allowed=key==="open"?["click","keydown"]:key==="submit"?["submit","click","keydown"]:[key];
  if(!allowed.some(type=>geometry.events?.includes(type)))throw Error("未观察到真实交互事件 "+key);
 }
}
module.exports={identity,validateEnvironments,requirements,jobs,inspectTrial,observeEvents,assertTrial};
