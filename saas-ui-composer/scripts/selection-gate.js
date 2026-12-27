"use strict";
// Decisions are built from the replayed brief. Project code supplies exceptions,
// never a second recommendation list. A visible final widget is not a trial.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {isDeepStrictEqual:equal}=require('node:util');
const hash=x=>createHash('sha256').update(Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex');
const clean=x=>JSON.parse(JSON.stringify(x));
const key=(route,slot,id)=>JSON.stringify([route,slot,id]);
const flow=new Set(['ui-master-detail','ui-work-queue','ui-allocation','ui-document','ui-trace']);
const meaningful=x=>typeof x==='string'&&x.trim().length>=6;
const text=x=>typeof x==='string'&&x.trim().length>0;
const modes=new Set(['mount','native','nested','custom','structure']);
const contract=require('./trial-contract.js'),foregroundReview=require('./foreground-review.js');
function prepare(pages,exceptions=[],{review184}={}){
 if(!review184&&exceptions.some(r=>r.requirements))throw Error('缺少新版试接与前景计划 review184');
 const {compose}=require('./compose.js');
 const changes=new Map(),routes=new Set(),records=[];
 if(!Array.isArray(pages)||!pages.length)throw Error('未提供业务简报');
 if(review184){
  contract.validateEnvironments(review184.environments,pages);
  const errors=foregroundReview.validateScenes(review184.scenes,pages,review184.widths);
  if(errors.length)throw Error(errors.join(' / '));
 }
 for(const x of exceptions){
  const k=key(x.route,x.key);
  if(changes.has(k))throw Error('重复改选 '+k);
  changes.set(k,x);
 }
 for(const p of pages){
  if(!text(p.id)||routes.has(p.id)||!p.brief||p.brief.selectionMode!=='business'||p.brief.component||p.brief.regions||p.brief.decisions)
   throw Error('需要唯一页面与未预选组件的业务简报 '+p.id);
  routes.add(p.id);
  const rows=clean(compose(structuredClone(p.brief)).design.library.automatic);
  if(!rows.length||!equal(rows,p.automatic))throw Error(p.id+' 首轮记录与当前简报复算不一致');
  for(const s of rows){
   const k=key(p.id,s.key),change=changes.get(k)||{};
   changes.delete(k);
   const first=s.id,offered=s.candidates.map(c=>c.id),winner=s.plans.find(x=>x.id===s.recommendedPlan);
   if((first||null)!==(offered[0]||null)||winner&&winner.component!==first)throw Error('方案与组件首选冲突 '+k);
   const id=change.id??first??'custom',mode=change.mode??(id==='custom'?'custom':'mount');
   const reason=change.reason||'',region=change.region??s.key,finalRoute=change.finalRoute??p.id;
   const outside=id!=='custom'&&!offered.includes(id);
   if(!modes.has(mode)||(id==='custom')!==(mode==='custom')||!text(region)||!text(finalRoute))throw Error('接入方式或实际区域无效 '+k);
   if(outside&&!require('./library.js').capabilities.some(c=>c.usage==='component'&&c.id===id))throw Error('未知原件 '+id);
   if((!winner||id!==first||mode!=='mount'||finalRoute!==p.id)&&!meaningful(reason))throw Error('需要说明改选、组合、部分覆盖或定制依据 '+k);
   // A comparative trial always includes the highest ranked other component.
   // Include every competing workflow, even if the final project keeps a form.
   const required=[...new Set([...offered.slice(0,2),...offered.filter(v=>flow.has(v)),...(id==='custom'?[]:[id])])];
   const plan=review184&&change.plan?s.plans.find(x=>x.component===id&&x.id===change.plan):
    (winner?.component===id&&review184?winner:s.plans.find(x=>x.component===id&&x.fit==='full')||s.plans.find(x=>x.component===id));
   if(review184&&change.plan&&(!plan||change.plan!==s.recommendedPlan&&!meaningful(reason)))throw Error('方案不存在或缺少变体改选依据 '+k);
   records.push({route:p.id,key:s.key,source:hash([p.id,p.brief,s]),offered,first,preferred:s.recommendedPlan??null,
    id,mode,region,finalRoute,plan:plan?.id??null,required,reason:reason||plan?.reason||s.reason});
   if(review184){
    const row=records.at(-1);
    row.requirements=clean(contract.requirements(row,s,review184.environments));
    row.required=[...new Set(row.requirements.map(x=>x.id))];
    row.source=hash([row.source,row.requirements,review184.scenes]);
   }
  }
 }
 if(changes.size)throw Error('未登记的需求位置 '+[...changes.keys()].join(','));
 for(const r of records)if(!routes.has(r.finalRoute))throw Error('未登记的目标页 '+r.finalRoute);
 if(review184)foregroundReview.validateBindings(pages,records,review184);
 return records;
}
function jobs(records,{all=false}={}){
 return records.flatMap(r=>r.requirements?contract.jobs(r):[...new Set([...(all?r.offered:[]),...r.required])].map(id=>({
   route:r.route,key:r.key,source:r.source,id
 })));
}
function fileHash(base,name){
 const root=fs.realpathSync(base),file=fs.realpathSync(path.resolve(root,name));
 if(!file.startsWith(root+path.sep))throw Error('试接证据越界');
 return hash(fs.readFileSync(file));
}
function validChecks(checks){
 return Array.isArray(checks)&&checks.length&&checks.every(c=>meaningful(c.name)&&typeof c.pass==='boolean');
}
// The caller binds data from the project model and performs safe, reversible
// actions. Never store form values in the ledger. Use an isolated sample account.
async function captureTrial({job,base,locator,script,exercise}){
 const {route,key:slot,id,source}=job;
 if(!text(id)||!text(route)||!text(slot)||!text(source)||!text(script)||typeof exercise!=='function')throw Error('试接输入不完整');
 const geometry=job.environment?await locator.evaluate(contract.inspectTrial,job):await locator.evaluate((host,id)=>{
  const el=host.matches('[data-orbit-native],[data-orbit-item]')?host:
   [...host.querySelectorAll('[data-orbit-native],[data-orbit-item]')].find(e=>(e.dataset.orbitNative||e.dataset.orbitItem)===id);
  if(!el||(el.dataset.orbitNative||el.dataset.orbitItem)!==id)throw Error('未挂载指定候选 '+id);
  if(typeof el[Symbol.for(el.shadowRoot?'orbit.original.integrity':'orbit.native.integrity')]!=='function')throw Error('试接不是原件实例 '+id);
  const root=el.shadowRoot||el,box=host.getBoundingClientRect();
  const visible=[...root.querySelectorAll('*')].filter(n=>n.getClientRects().length&&n.getBoundingClientRect().width&&n.getBoundingClientRect().height&&(!n.checkVisibility||n.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})));
  return {width:Math.round(box.width),height:Math.round(box.height),nodes:visible.length,openShadow:!!el.shadowRoot};
 },id);
 if(!(geometry.width>0&&geometry.height>0&&geometry.nodes>0))throw Error('原件没有可见内容 '+id);
 const bytes=await locator.screenshot({type:'png',animations:'disabled',timeout:8000});
 const monitor=job.events?.length?await locator.evaluateHandle(contract.observeEvents):null;
 let checks;
 try{checks=await exercise(locator)}
 finally{
  if(monitor){
   try{geometry.events=await monitor.evaluate(stop=>stop())}finally{await monitor.dispose()}
  }
 }
 if(!validChecks(checks))throw Error('需要命名的业务断言及实际布尔结果');
 if(job.environment)contract.assertTrial(job,checks,geometry);
 const asset=hash(bytes),image='shots/'+hash([source,job.environment?contract.identity(job):id,asset])+'.png';
 fs.mkdirSync(path.join(base,'shots'),{recursive:true});
 fs.writeFileSync(path.join(base,image),bytes);
 const receipt={route,key:slot,id,source,script,scriptHash:fileHash(base,script),image,asset,geometry,checks:checks.map(({name,pass})=>({name,pass})),
   outcome:checks.every(c=>c.pass)?'accepted':'rejected'};
 if(job.environment)Object.assign(receipt,job,{checks:checks.map(({name,pass,key})=>({name,pass,key}))});
 return {...receipt,sha256:hash(receipt)};
}
function audit({pages,records,trials,positions,review184,foreground,base=process.cwd()}){
 const issues=[],missing=[],weak=[],unseen=[],tested=new Map(),byRow=new Map();
 let expected;
 try{
  expected=prepare(pages,records,{review184});
  if(!equal(expected,records))throw Error('实际决策与候选、取舍或方案不一致');
 }catch(e){return {ok:false,issues:[e.message],tried:0,missing,unseen}}
 for(const r of expected)byRow.set(key(r.route,r.key),r);
 const requiredJobs=jobs(expected),byJob=new Map(requiredJobs.map(x=>[contract.identity(x),x]));
 let front;
 if(review184){
  front=foregroundReview.reviewForeground(review184.scenes,foreground);
  issues.push(...front.issues);
  positions=front.positions;
 }
 for(const t of trials||[]){
  const k=review184?contract.identity(t):key(t.route,t.key,t.id),r=byRow.get(key(t.route,t.key));
  try{
   const {sha256,...data}=t;
   if(!r||tested.has(k)||t.source!==r.source||![...r.offered,...r.required].includes(t.id)||hash(data)!==sha256||
     !validChecks(t.checks)||!(t.geometry?.width>0&&t.geometry.height>0&&t.geometry.nodes>0)||
     (t.checks.every(c=>c.pass)?'accepted':'rejected')!==t.outcome||
     !/\.png$/i.test(t.image)||!/[.][cm]?[jt]sx?$/.test(t.script)||
     fileHash(base,t.script)!==t.scriptHash||fileHash(base,t.image)!==t.asset)throw Error('来源、试接结果、探针或截图不符');
   if(review184){
    const job=byJob.get(k);
    if(!job||Object.keys(job).some(name=>!equal(t[name],job[name])))throw Error('试接方案与计划不一致');
    contract.assertTrial(job,t.checks,t.geometry);
   }
   const png=fs.readFileSync(path.join(base,t.image));
   if(png.length<72||png.readUInt32BE(0)!==0x89504e47||png.toString('ascii',12,16)!=='IHDR')throw Error('缺少真实截图');
   tested.set(k,t);
  }catch(e){issues.push(k+' '+e.message)}
 }
 for(const r of expected){
  const row=key(r.route,r.key);
  if(review184){
   for(const j of contract.jobs(r)){
    const t=tested.get(contract.identity(j));
    if(!t)missing.push({route:j.route,key:j.key,id:j.id,plan:j.plan,environment:j.environment.key});
    else if(r.id===j.id&&(!r.plan||r.plan===j.plan)&&t.outcome==='rejected'&&!weak.includes(row))weak.push(row);
   }
  }else for(const id of r.required)if(!tested.has(key(r.route,r.key,id)))missing.push({route:r.route,key:r.key,id});
  if(r.id!=='custom'&&tested.get(key(r.route,r.key,r.id))?.outcome==='rejected')weak.push(row);
  const page=pages.find(p=>p.id===r.finalRoute),binding=page?.regions?.find(x=>x.key===r.region);
  const state=binding?.state;
  const chosen=review184&&r.requirements.find(j=>j.plan===r.plan);
  const presentation=chosen?.id==="ui-table"&&(chosen.props.view||(chosen.props.groupBy?"grouped":"table"));
  const requiredWidths=review184?[...new Set(review184.scenes.filter(s=>s.route===r.finalRoute).map(s=>s.width))]:[null];
  if(!requiredWidths.length||!requiredWidths.every(w=>(positions||[]).some(p=>(!review184||p.width===w&&(!state||p.state===state)&&
   (!chosen?.contentPlan||p.contentBound)&&(!presentation||p.presentation===presentation))&&p.route===r.finalRoute&&p.region===r.region&&p.id===r.id&&p.mode===r.mode&&p.visible===true&&
   p.integrity!=='failed'&&p.fidelity!=='failed'&&p.integrity!==false&&p.fidelity!==false&&
   (r.id!=='custom'||p.contentVerified===true))))unseen.push(row);
 }
 if(missing.length)issues.push('缺少候选试接 '+missing.length);
 if(weak.length)issues.push('选用了未通过试接的原件 '+weak.join(','));
 if(unseen.length)issues.push('缺少同区域成品证据 '+unseen.length);
 const coverage=review184&&require('./quality-review.js').trialCoverage(expected,[...tested.values()]);
 return {ok:!issues.length,issues,missing,unseen,weak,tried:tested.size,required:requiredJobs.length,
  ...(review184?{foreground:front,coverage}:{}),
  accepted:[...tested.values()].filter(t=>t.outcome==='accepted').length,
  positionsTried:new Set([...tested.values()].map(t=>key(t.route,t.key))).size,positions:records.length,
  comparisons:review184?coverage.checked.multiple:expected.filter(r=>r.offered.filter(id=>tested.has(key(r.route,r.key,id))).length>=2).length};
}
module.exports={prepare,jobs,captureTrial,audit,...foregroundReview};
