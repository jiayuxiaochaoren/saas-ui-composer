"use strict";
// Requests belong to the workflow. A decision belongs to a visible surface.
// Never infer sharing from an ID (two grids may have entirely different jobs).
const fs=require("node:fs");
const {isDeepStrictEqual}=require("node:util");
const {inspectTask,reviewTasks,idOf,businessKinds}=require("./task-review.js");
const key=(...parts)=>JSON.stringify(parts);
const unique=a=>[...new Set(a)].sort();
const by=a=>Object.fromEntries(unique(a).map(k=>[k,a.filter(v=>v===k).length]));
const breadth=slots=>({
  total:slots.length,
  none:slots.filter(x=>!x.length).length,
  one:slots.filter(x=>x.length===1).length,
  multiple:slots.filter(x=>x.length>1).length
});
function choices(pages,options={}){
  const requests=[],actions=new Set(),groups=new Map();
  for(const p of pages){
    const decisions=new Map((p.selection?.rows||[]).map(x=>[x.key,x]));
    for(const a of p.brief?.evidence?.actions||[])if(a.key)actions.add(key(p.id,a.key));
    for(const s of p.automatic||[]){
      const feedback=(s.request?.capability||s.capability)==="feedback";
      for(const k of s.request?.actionKeys||[]) actions.add(key(p.id,k));
      const d=decisions.get(s.key);
      const shared=p.sharedTargets?.[s.key] || (feedback && options.feedbackTarget);
      const target=typeof shared==="string"&&shared.trim()?key("shared",shared):key("route",p.id,d?.finalKey||s.key);
      const ids=unique((s.candidates||[]).map(c=>c.id));
      const full=unique((s.candidates||[]).filter(c=>!c.partial).map(c=>c.id));
      const plans=unique((s.plans||[]).filter(t=>t.fit==="full").map(t=>t.id));
      const row={route:p.id,key:s.key,feedback,target,ids,full,plans,
        decision:d?.status||"pending",finalKey:d?.finalKey||null};
      requests.push(row);
      if(d?.status==="omitted")continue;
      if(!groups.has(target))groups.set(target,[]);
      groups.get(target).push(row);
    }
  }
  // A shared solution must cover every requirement that maps to the target.
  const surfaces=[...groups].map(([target,rows])=>{
    const common=k=>rows[0][k].filter(id=>rows.every(r=>r[k].includes(id)));
    return {target,requirements:rows.length,full:common("full"),plans:common("plans")};
  });
  return {requests:requests.length,actions:actions.size,receipts:requests.filter(r=>r.feedback).length,
    feedbackTargets:new Set(requests.filter(r=>r.feedback&&r.decision!=="omitted").map(r=>r.target)).size,
    omitted:requests.filter(r=>r.decision==="omitted").length,
    raw:breadth(requests.map(s=>s.ids)),complete:breadth(requests.map(s=>s.full)),
    components:breadth(surfaces.map(s=>s.full)),solutions:breadth(surfaces.map(s=>s.plans)),
    candidates:unique(requests.flatMap(r=>r.ids)),ledger:requests,surfaces};
}
// Only validated trial receipts enter this count. A plan must cover the
// complete interaction, every required width and each registered sample.
function trialCoverage(records,trials){
  const contract=require("./trial-contract.js");
  const lookup=new Map(trials.map(t=>[contract.identity(t),t]));
  const ledger=records.map(row=>{
    const groups=new Map();
    for(const j of contract.jobs(row)){
      if(!groups.has(j.plan))groups.set(j.plan,{id:j.id,plan:j.plan,fit:j.fit,required:0,tested:0,accepted:0,failed:[]});
      const g=groups.get(j.plan),t=lookup.get(contract.identity(j));
      g.required++;
      if(t)g.tested++;
      if(t?.outcome==="accepted")g.accepted++;
      else g.failed.push({environment:j.environment.key,reason:t?"rejected":"untested"});
    }
    const plans=[...groups.values()];
    const checked=plans.filter(p=>p.required===p.tested);
    const valid=checked.filter(p=>p.fit==="full"&&p.required===p.accepted);
    return {route:row.route,key:row.key,target:key(row.finalRoute,row.region),plans,checked:unique(checked.map(p=>p.id)),valid:unique(valid.map(p=>p.id)),
      validPlans:valid.map(p=>p.plan),selected:row.id,chosenPlan:row.plan};
  });
  const targets=new Map();
  for(const row of ledger){
    const ids=targets.get(row.target);
    targets.set(row.target,ids?ids.filter(id=>row.valid.includes(id)):row.valid);
  }
  return {effectiveTargets:breadth([...targets.values()]),
    chosenComponents:unique(ledger.map(r=>r.selected).filter(id=>id!=="custom")),
    chosenEffective:ledger.filter(r=>r.validPlans.includes(r.chosenPlan)).length,
    checked:breadth(ledger.map(r=>r.checked)),effective:breadth(ledger.map(r=>r.valid)),
    effectiveSolutions:breadth(ledger.map(r=>r.validPlans)),testedComponents:unique(trials.map(t=>t.id)),
    effectiveComponents:unique(ledger.flatMap(r=>r.valid)),ledger};
}
function replay(pages,options={}){
  const {compose}=require("./compose.js");
  const next=pages.map(p=>{
    if(!p.brief||p.brief.component||p.brief.regions||p.brief.decisions)throw Error(p.id+" 必须使用无预选的原始简报");
    return {id:p.id,brief:p.brief,sharedTargets:p.sharedTargets,automatic:compose(p.brief).design.library.automatic};
  });
  const before=choices(pages.map(({selection,...p})=>p),options),after=choices(next,options);
  const index=q=>new Map(q.ledger.map(s=>[key(s.route,s.key),s]));
  const old=index(before),now=index(after);
  const paired=[...old].filter(([k])=>now.has(k)).map(([k,s])=>({route:s.route,key:s.key,before:s.full,after:now.get(k).full}));
  return {before,after,paired,added:[...now.keys()].filter(k=>!old.has(k)),removed:[...old.keys()].filter(k=>!now.has(k))};
}
function summarize(plan,pages,positions,rows){
  const planned=new Map(plan.pages.map(p=>[p.id,p]));
  const selected=pages.map(p=>({...planned.get(p.id),selection:p.selection}));
  const actual=rows.filter(r=>selected.some(p=>p.id===r.route));
  const models=positions.filter(p=>p.mode==="mount"||p.mode==="native");
  const roots=positions.filter(p=>p.parent===null);
  return {selection:choices(selected,plan),positions:positions.length,byMode:by(positions.map(p=>p.mode)),
    roots:roots.length,children:positions.filter(p=>p.parent).length,unknownParent:positions.filter(p=>p.parent===undefined).length,
    peakVisible:actual.reduce((n,r)=>Math.max(n,(r.visual?.positions||[]).reduce((total,p)=>total+(p.instances||1),0)),0),
    full:models.length,fullBusiness:models.filter(x=>x.category==="business").length,
    boundaries:actual.reduce((n,r)=>n+(r.boundaryChecks?.insets||0),0)};
}
function snapshot(samples,env){
  for(const k of ["engine","theme","dataset"])if(typeof env?.[k]!=="string"||!env[k].trim())throw Error("缺少可比条件 "+k);
  const states={};
  for(const r of samples){
    if(!r.route||!r.state||!r.width||!r.height)throw Error("缺少路由、状态或视口信息");
    const id=key(r.route,r.state,r.width,r.height);
    if(states[id])throw Error("重复场景 "+id);
    const ps=r.visual?.positions||[], originals=r.visual?.originals||[];
    const features=ps.map(p=>{
      const tests=originals.filter(t=>t.region===p.region&&t.id===p.id);
      if(tests.some(t=>t.issues?.length||t.integrity==="failed"))return "failed";
      if(!["mount","native","nested"].includes(p.mode) || tests.length!==(p.instances||1))return "untested";
      return tests.length&&tests.every(t=>t.tested===true && t.checks?.some(c=>c!=="sheets"))?"passed":"untested";
    });
    const interactions=(r.interactions || []).map(t=>({
      key:t.key,state:t.state,status:t.issues?.length || t.actual?.ok===false ? "failed" :
        t.actual?.ok && (t.actual.hit || (t.state==="disabled" && t.actual.inert)) &&
        /^[a-f0-9]{64}$/.test(t.sha256) ? "passed" : "untested"
    }));
    states[id]={captured:Array.isArray(r.visual?.positions),task:r.task,interactions,projects:unique(r.retained || []),
      issues:unique([...(r.issues||[]),...(r.visual?.issues||[]),...(r.boundaryIssues||[])]),
      insets:r.boundaryChecks?.insets??null,positions:ps.map((p,i)=>({key:p.region,id:p.id,mode:p.mode,instances:p.instances||1,features:features[i]}))};
  }
  // Callers often reuse one page and mutable fixture for both editions.
  // A later mutation must not alter the stored baseline.
  return structuredClone({env,states});
}
function compare(a,b,{replacements=[],requiredScenes=[]}={}){
  if(!isDeepStrictEqual(a.env,b.env))throw Error("浏览器、主题或数据版本不一致");
  const only=(a,b)=>Object.keys(a.states).filter(k=>!(k in b.states));
  const paired=Object.keys(a.states).filter(k=>k in b.states);
  function metric(sample){
    const rows=paired.map(k=>sample.states[k]), map=new Map();
    for(const k of paired)for(const x of sample.states[k].positions){
      const id=key(JSON.parse(k)[0],x.key,x.id,x.mode);
      const prev=map.get(id);
      if(!prev||["passed","untested","failed"].indexOf(x.features)>["passed","untested","failed"].indexOf(prev.features))map.set(id,x);
    }
    const entries=[...map.values()];
    return {positions:entries.length,byMode:by(entries.map(x=>x.mode)),features:by(entries.map(x=>x.features)),
      ids:unique(entries.map(x=>x.id)),invalid:rows.filter(r=>!r.captured||r.issues.length).length};
  }
  const onlyBefore=only(a,b),onlyAfter=only(b,a),details=[],verified=[],regressions=new Set();
  const record=(scene,reason,subject={},status="failed",regression=true)=>{
    const {kind,key,record,state,id}=subject;
    details.push({scene,kind,key,id,record,state,status,reason});
    if (regression && paired.includes(scene)) regressions.add(scene);
  };
  for(const scene of onlyBefore) record(scene,"新版缺少旧场景",{},"untested");
  for(const scene of onlyAfter) record(scene,"旧版没有可比场景",{},"untested");
  if(!paired.length) record(null,"无可比场景",{},"untested");
  if(!a.env.role || !Array.isArray(a.env.permissions))
    record(null,"缺少固定角色或权限清单",{},"untested");
  // Check the frozen test matrix even for states absent in both editions.
  for(const [side,snapshot] of [["before",a],["after",b]]){
    const rows=Object.entries(snapshot.states).map(([k,v])=>{
      const [route,state,width,height]=JSON.parse(k);
      return {route,state,width,height,task:v.task};
    });
    for(const d of reviewTasks(rows,requiredScenes).details) {
      if(side==="before" && d.status==="failed") continue; // a repaired defect can pass
      record(d.scene,side+" · "+d.reason,d,d.status,false);
    }
  }
  for(const scene of paired) {
    const [route]=JSON.parse(scene),prev=a.states[scene],next=b.states[scene];
    if(!prev.captured || !next.captured)
      record(scene,"缺少组件实测",{},"untested",prev.captured && !next.captured);
    for(const issue of next.issues) record(scene,issue,{},"failed",!prev.issues.includes(issue));
    const before=prev.task?.checks || [],after=next.task?.checks || [];
    const now=new Map(after.map(c=>[idOf(c),c]));
    const retained=new Set();
    for(const x of before) {
      const y=now.get(idOf(x));
      if(!y) record(scene,"原业务检查消失或改名",x);
      else if(y.status!=="passed") {
        if(x.status==="passed") record(scene,"原检查不再通过",x,y.status==="failed"?"failed":"untested");
      } else if(x.status==="passed" && !isDeepStrictEqual(x.value,y.value))
        record(scene,"记录、读数、权限、跳转或操作结果改变",x);
      else if(x.status==="passed" && x.value!=null && businessKinds.includes(x.kind))
        retained.add(idOf(x));
    }
    if(!before.some(c=>businessKinds.includes(c.kind)) || !after.some(c=>businessKinds.includes(c.kind)))
      record(scene,"缺少业务保留证据",{},"untested",false);
    for(const x of prev.interactions || []) {
      const y=next.interactions?.find(y=>x.key===y.key && x.state===y.state);
      if(!y || (x.status==="passed" && y.status!=="passed"))
        record(scene,"原交互状态消失或不再通过",{...x,kind:"interaction"},y?.status || "untested");
    }
    for(const y of next.interactions || []) if(y.status!=="passed")
      record(scene,"新版交互未通过",{...y,kind:"interaction"},y.status,false);
    for(const y of next.positions) if(y.features!=="passed")
      record(scene,"新版原件专项未通过",{...y,kind:"position"},y.features,false);
    const positions=s=>[...s.positions,...(s.projects || []).map(key=>({key,id:"project",mode:"project"}))];
    const targets=positions(next);
    for(const x of positions(prev)) {
      const same=targets.find(y=>x.key===y.key && x.id===y.id);
      const subject={...x,kind:"position"};
      if(same) {
        if(x.features==="passed" && same.features!=="passed")
          record(scene,"原件专项失去通过证据",subject,same.features);
        if((same.instances || 1)<(x.instances || 1)) record(scene,"同位置可见实例减少",subject);
        continue;
      }
      // A different component elsewhere cannot pay for this position. An
      // explicit substitution must identify independently retained business facts.
      const match=replacements.filter(r=>r.route===route && r.from?.key===x.key && r.from?.id===x.id);
      const change=match[0];
      const target=targets.find(y=>y.key===change?.to?.key && y.id===change?.to?.id);
      const proven=change?.checks?.every(c=>{
        const facts=before.filter(f=>f.kind===c.kind && f.key===c.key);
        return facts.length && facts.every(f=>retained.has(idOf(f)) &&
          f.regions?.includes(x.key) && now.get(idOf(f)).regions?.includes(change.to.key));
      });
      if(match.length===1 && (target?.features==="passed" || target?.mode==="project") &&
          change.reason?.trim() && change.checks?.length && proven)
        verified.push({scene,...change});
      else record(scene,targets.some(y=>y.key===x.key)?"原位置组件被替换，未经核对":"原位置消失或改名，未经核对",subject);
    }
  }
  return {env:a.env,paired:paired.length,onlyBefore,onlyAfter,before:metric(a),after:metric(b),
    ok:details.length===0,details,verified,untested:details.filter(d=>d.status==="untested"),regressions:[...regressions]};
}
module.exports={...require("./experience-review.js"),choices,trialCoverage,replay,summarize,snapshot,compare,inspectTask,reviewTasks};
if(require.main===module){
  const [cmd,...args]=process.argv.slice(2);
  const read=p=>JSON.parse(fs.readFileSync(p,"utf8"));
  if(cmd==="compare" || cmd==="tasks") {
    const result=cmd==="compare" ? compare(read(args[0]),read(args[1]),args[2] && read(args[2])) :
      reviewTasks(read(args[0]),args[1] && read(args[1]));
    console.log(JSON.stringify(result,null,2));
    if(!result.ok)process.exitCode=1;
  }
  else if(cmd==="replay")console.log(JSON.stringify(replay(read(args[0])),null,2));
  else throw Error("用法 quality-review.js replay first.json 或 compare before.json after.json [rules.json] 或 tasks samples.json [required.json]");
}
