"use strict";
// Requests belong to the workflow. A decision belongs to a visible surface.
// Never infer sharing from an ID (two grids may have entirely different jobs).
const fs=require("node:fs");
const {isDeepStrictEqual}=require("node:util");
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
    states[id]={captured:!!r.visual?.positions,issues:[...new Set([...(r.issues||[]),...(r.boundaryIssues||[])])],
      insets:r.boundaryChecks?.insets??null,positions:ps.map((p,i)=>({key:p.region,id:p.id,mode:p.mode,instances:p.instances||1,features:features[i]}))};
  }
  return {env,states};
}
function compare(a,b){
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
  return {env:a.env,paired:paired.length,onlyBefore:only(a,b),onlyAfter:only(b,a),before:metric(a),after:metric(b),
    regressions:paired.filter(k=>{
      const prev=a.states[k],next=b.states[k];
      return (prev.captured&&!next.captured)||next.issues.some(i=>!prev.issues.includes(i))||
        prev.positions.some(x=>x.features==="passed"&&next.positions.some(y=>x.key===y.key&&x.id===y.id&&y.features!=="passed"));
    })};
}
module.exports={choices,replay,summarize,snapshot,compare};
if(require.main===module){
  const [cmd,...args]=process.argv.slice(2);
  const read=p=>JSON.parse(fs.readFileSync(p,"utf8"));
  if(cmd==="compare")console.log(JSON.stringify(compare(read(args[0]),read(args[1])),null,2));
  else if(cmd==="replay")console.log(JSON.stringify(replay(read(args[0])),null,2));
  else throw Error("用法 quality-review.js replay first.json 或 compare before.json after.json");
}
