"use strict";
// Assess one captured write journey. Sources are references for inspection, never
// executed or fetched. Keep record IDs, screenshots and snapshots with the caller.
const {route}=require("./regional-match");
const {sampleStatus}=require("./verify-outcomes.cjs");
const progress=["selection","confirmation","submit","receipt","change","refresh"];
const eventTypes=Object.freeze(["click","input","keydown","submit"]);
const text=v=>typeof v==="string"&&!!v.trim();
const combine=statuses=>statuses.includes("failed")?"failed":
  statuses.every(v=>v==="verified")?"verified":"unverified";
// A result from verifyOutcomes is evidence only for the keys it actually sampled.
function outcomes(reports,required,proof,scope){
  const keys=new Map(),statuses=[],nodes=new Map();
  const targets=scope.targets, bound=targets!==undefined;
  if(bound&&(!Array.isArray(targets)||!Array.isArray(required)||targets.length!==required.length||
     !targets.every((t,i)=>text(t?.assertion)&&text(t.phase)&&t.key===required[i])))statuses.push("unverified");
  for(const report of Array.isArray(reports)?reports:[reports]){
    const {samples,viewport,issues,missing,passed}=report||{};
    statuses.push(proof(report));
    if(report?.phase!==undefined&&!bound)statuses.push("unverified");
    if(bound){
      const step=scope.steps.find(s=>s?.phase===report?.phase);
      if(!step||!text(report?.object)||!text(report?.action))statuses.push("unverified");
      else if(step.source!==report.source)statuses.push("failed");
    }
    if(report?.emptySample!==undefined)statuses.push("failed");
    if(issues?.length||passed===false&&report.status==="verified")statuses.push("failed");
    if(passed!==true||!Array.isArray(issues)||!Array.isArray(missing)||missing.length||
       ![viewport?.width,viewport?.height].every(v=>Number.isFinite(v)&&v>0))statuses.push("unverified");
    if(!Array.isArray(samples)||!samples.length){
      statuses.push("unverified");
      continue;
    }
    const local=new Set();
    for(const sample of samples){
      // Check every assertion, including extra observations and failures that
      // follow an incomplete sample. A matching summary alone cannot pass.
      const owner={...report,...scope,source:report.source};
      statuses.push(sample?.status,sampleStatus(sample,viewport,owner,nodes));
      const {key,kind,expected}=sample||{};
      if(!text(key)||key.trim()!==key||local.has(key)||!["count","text","action"].includes(kind))statuses.push("unverified");
      const prior=keys.get(key);
      if(bound){
        const target=Array.isArray(targets)&&targets.find(t=>t?.key===key);
        if(!target||target.phase!==report.phase||prior)statuses.push("failed");
      }
      if(prior&&(prior.kind!==kind||expected!==undefined&&prior.expected!==undefined&&expected!==prior.expected))
        statuses.push("failed");
      local.add(key);keys.set(key,{kind,expected:expected??prior?.expected});
    }
  }
  if(!Array.isArray(required)||!required.length||new Set(required).size!==required.length||
     !required.every(key=>text(key)&&keys.has(key)))statuses.push("unverified");
  return combine(statuses);
}
function assess(input={}){
  input??={};
  const {version,revision,object,action,blockers,checks:proofs,visual}=input;
  const checks={};
  // Unlike a new brief, captured evidence has no default version. Only schemas
  // that defined this evidence format can be assessed.
  let schema;
  try{schema=route({version})}catch{ /* report invalid versions through the same CLI result */ }
  if(!schema?.semantic)checks.version=version==null||version===""?"unverified":"failed";
  const differentVersion=v=>v!==undefined&&(!text(v)||v.replace(/^v/,"")!==version.replace(/^v/,""));
  function proof(p,step=false){
    if(p?.status==="failed")return "failed";
    if(checks.version||!text(revision))return "unverified";
    if(p?.revision!==undefined&&revision!==p.revision||differentVersion(p?.version)||
       text(object)&&p?.object!==undefined&&object!==p.object||text(action)&&p?.action!==undefined&&action!==p.action)return "failed";
    if(step){
      if(!text(object)||!text(action))return "unverified";
      if(!text(p?.object)||!text(p.action))return "unverified";
    }
    return p?.status==="verified"&&text(p.revision)&&text(p.source)?"verified":"unverified";
  }
  checks.blockers=!Array.isArray(blockers)?"unverified":blockers.length?"failed":"verified";
  for(const key of ["running","foundation","interaction","responsive","frozen","regression","independent","package"])
    checks[key]=proof(proofs?.[key]);
  const basic=combine([checks.version??"verified",checks.blockers,checks.running,checks.foundation]);
  const steps=Array.isArray(input.steps)?input.steps:[];
  if(schema?.authored||proofs?.outcomes!==undefined||input.requiredOutcomes!==undefined)
    checks.outcomes=outcomes(proofs?.outcomes,input.requiredOutcomes,proof,{object,action,version,revision,strict:!!schema?.authored,targets:input.targets,steps});
  const byPhase=new Map();
  let previous=-1;
  for(const row of steps){
    const i=progress.indexOf(row?.phase);
    if(i<0&&row?.phase!=="failure"||i>=0&&i<=previous||byPhase.has(row?.phase)){
      checks.sequence="failed";
      continue;
    }
    if(i>=0)previous=i;
    byPhase.set(row.phase,row);
  }
  for(const phase of [...progress,"failure"])checks[phase]=proof(byPhase.get(phase),true);
  if(input.targets!==undefined){
    for(const phase of byPhase.keys()){
      if(!Array.isArray(input.targets)||!input.targets.some(t=>t?.phase===phase))
        checks.outcomes=combine([checks.outcomes,"unverified"]);
    }
    // The browser records trusted events per step. Older, unbound records
    // only supplied an interaction summary.
    for(const phase of ["submit","failure"]){
      const events=byPhase.get(phase)?.events;
      const observed=!Array.isArray(events)||!events.length?"unverified":
        events.every(name=>eventTypes.includes(name))?"verified":"failed";
      checks[phase]=combine([checks[phase],observed]);
      checks.interaction=combine([checks.interaction,observed]);
    }
  }
  const at=phase=>byPhase.get(phase)||{};
  // Every assertion may veto a pass. Absent observations remain unknown.
  function verify(key,known,ok){
    checks[key]=combine([checks[key],!known?"unverified":ok?"verified":"failed"]);
  }
  const authored=schema?.authored;
  if(authored){
    const key=v=>text(v)||Number.isFinite(v);
    const same=(a,b)=>key(a)&&key(b)?(a===b?"verified":"failed"):"unverified";
    // The confirmation issuer may differ from the row and from the next
    // mounted instance. Join only its captured identity and revision.
    const issuer=at("confirmation").origin;
    function targets(ids){
      if(ids==null||!text(object))return "unverified";
      if(!Array.isArray(ids))return "failed";
      if(!ids.length||!ids.every(key))return "unverified";
      const observed=ids.map(String),expected=issuer?.ids??[object];
      return observed.includes(object)&&new Set(observed).size===observed.length&&
        Array.isArray(expected)&&observed.length===expected.length&&
        observed.every((id,i)=>key(expected[i])&&id===String(expected[i]))?"verified":"failed";
    }
    // getOwner() captures identity. The submit callback also supplies the
    // actual action and targets, which the expected journey cannot substitute.
    const submission=at("submit").origin;
    checks.submit=combine([checks.submit,same(action,submission?.action),targets(submission?.ids)]);
    checks.origin=combine(["confirmation","submit","receipt"].flatMap(phase=>{
      const seen=at(phase).origin;
      const evidence=[same(issuer?.instance,seen?.instance),same(issuer?.generation,seen?.generation)];
      if(seen?.action!==undefined)evidence.push(same(action,seen.action));
      if(seen?.ids!==undefined)evidence.push(targets(seen.ids));
      if(seen?.object!==undefined)evidence.push(same(object,seen.object));
      if(seen?.revision!==undefined)evidence.push(same(revision,seen.revision));
      if(differentVersion(seen?.version))evidence.push("failed");
      return evidence;
    }));
    const {entry}=input;
    if(entry){
      const view=at("selection");
      const fields=[same(entry.objectId,view.objectId),same(object,view.selectedId)];
      if(entry.sourceId!=null){
        fields.push(same(entry.sourceId,view.sourceId),same(entry.sourceId,view.returnId));
        if(!text(view.switchReason))fields.push(same(entry.sourceId,view.selectedId));
      }
      if(entry.timeline||view.timelineId!=null)fields.push(same(view.selectedId,view.timelineId));
      checks.context=combine(fields);
    }
  }
  const start=at("selection").state,end=at("change").state,reload=at("refresh").state;
  verify("selection",text(start),true);
  verify("change",text(start)&&text(end),start!==end);
  verify("refresh",text(end)&&text(reload),end===reload);
  const {visible}=at("receipt");
  verify("receipt",typeof visible==="boolean",visible);
  const {before,after,recovered}=at("failure");
  verify("failure",text(before)&&text(after),before===after);
  verify("failure",typeof recovered==="boolean",recovered);
  checks.visual=proof(visual);
  // Record the reviewer's observations. Presence is not a taste score.
  const findings=visual?.findings;
  const reviewed=authored?["first","support","next"].every(k=>text(findings?.[k])):text(findings);
  verify("visual",text(visual?.reviewer)&&reviewed,true);
  const releaseKeys=["frozen","regression","independent","package"];
  const template=combine(Object.keys(checks).filter(k=>!releaseKeys.includes(k)).map(k=>checks[k]));
  const release=combine([template,...releaseKeys.map(k=>checks[k])]);
  const list=status=>Object.keys(checks).filter(k=>checks[k]===status);
  return {version,revision,status:release,levels:{basic,template,release},checks,
    failed:list("failed"),unverified:list("unverified")};
}
module.exports=assess;
module.exports.eventTypes=eventTypes;
if(require.main===module){
  const file=process.argv[2];
  const input=JSON.parse(require("node:fs").readFileSync(!file||file==="-"?0:file,"utf8"));
  const result=assess(input);
  console.log(JSON.stringify(result,null,2));
  const level=process.argv[3];
  if(level&&!["basic","template","release"].includes(level))throw Error("指定 basic、template 或 release");
  if(level&&result.levels[level]!=="verified")process.exitCode=1;
}
