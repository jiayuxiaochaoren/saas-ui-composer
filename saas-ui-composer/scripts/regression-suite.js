"use strict";
// Repeat independent raw requests without exposing the expected result to a designer.
const {createHash,randomBytes}=require("node:crypto");
const digest=data=>createHash("sha256").update(data).digest("hex");
const seed=()=>randomBytes(8).toString("hex");
function register({cases,revisions,repeats=3}){
  if(!Array.isArray(cases)||!cases.length||!Number.isInteger(repeats)||repeats<2||
     !Array.isArray(revisions)||!revisions.length||new Set(revisions).size!==revisions.length||
     revisions.some(r=>typeof r!=="string"||!r.trim()))throw Error("版本、任务和重复次数须明确");
  const texts=new Set(),jobs=[],keys=new Set();
  for(const {key,brief,cohort,checks} of cases){
    if(typeof key!=="string"||!key.trim()||keys.has(key)||typeof brief!=="string"||!brief.trim()||texts.has(brief.trim())||
      !["holdout","regression"].includes(cohort)||!Array.isArray(checks)||!checks.length||
      checks.some(x=>typeof x!=="string"||!x.trim()))throw Error("任务应互异，需标注集合与可验证条件");
    texts.add(brief.trim());keys.add(key);
    for(const version of revisions)for(let round=0;round<repeats;round++)
      jobs.push({id:seed(),version,key,cohort,round,sha256:digest(brief),checks:digest(JSON.stringify(checks))});
  }
  return {jobs,seal:digest(JSON.stringify(jobs))};
}
function verify(protocol,readBrief){
  if(protocol.seal!==digest(JSON.stringify(protocol.jobs)))throw Error("实验计划变动");
  for(const job of protocol.jobs)if(digest(readBrief(job))!==job.sha256)throw Error("原始需求变动 "+job.id);
  return true;
}
const rate=(n,d)=>d?n/d:null;
function confusion(records) {
  let tp=0,fp=0,tn=0,fn=0,unknown=0;
  for(const {defective,flagged} of records) {
    if(typeof defective!=="boolean"||typeof flagged!=="boolean"){unknown++;continue}
    if(defective)flagged?tp++:fn++;else flagged?fp++:tn++;
  }
  return {tp,fp,tn,fn,unknown,miss:rate(fn,tp+fn),falseAlarm:rate(fp,fp+tn)};
}
function groupBy(rows,key) {
  const groups=Object.create(null);
  for(const r of rows)(groups[key(r)]??=[]).push(r);
  return groups;
}
function summarize(protocol,results,{spread=8}={}) {
  if(protocol.seal!==digest(JSON.stringify(protocol.jobs)))throw Error("实验计划变动");
  const known=new Set(protocol.jobs.map(j=>j.id)),rows=new Map();
  for(const r of results) {
    if(!known.has(r.id)||rows.has(r.id))throw Error("重复或未登记结果");
    rows.set(r.id,r);
  }
  return Object.values(groupBy(protocol.jobs,j=>JSON.stringify([j.cohort,j.version]))).map(jobs=>{
    const scores=jobs.map(j=>rows.get(j.id)||{}),enough=r=>Number.isFinite(r.percent)&&r.percent>=0&&r.percent<=100,
      pairs=scores.filter(r=>typeof r.first==="boolean"&&typeof r.second==="boolean"),
      items=Object.values(groupBy(jobs,x=>x.key)).map(group=>{
        const rs=group.map(j=>rows.get(j.id)||{}),ps=rs.filter(enough).map(r=>r.percent);
        const range=ps.length===group.length?Math.max(...ps)-Math.min(...ps):null;
        return {key:group[0].key,range,stable:range!==null&&range<=spread&&rs.every(r=>r.visual===true)};
      });
    return {cohort:jobs[0].cohort,version:jobs[0].version,n:jobs.length,items,
      stable:items.filter(r=>r.stable).length,missing:jobs.filter(j=>!rows.has(j.id)).length,
      business:scores.filter(r=>r.business===true).length,
      audit:scores.filter(r=>r.audit==="PASS").length,visual:scores.filter(r=>r.visual===true&&enough(r)).length,
      paired:pairs.length,agreement:rate(pairs.filter(r=>r.first===r.second).length,pairs.length),
      visualDefects:confusion(scores.map(r=>({defective:r.knownDefect,flagged:typeof r.visual==="boolean"?!r.visual:null})))};
  });
}
// Synthetic or de-identified records only. Keep stable keys, units and grants.
function variants(rows,{key,label,optional,editable}){
  if(!rows.length||new Set(rows.map(r=>r[key])).size!==rows.length||
    rows.some(r=>!Object.hasOwn(r,key)||typeof r[label]!=="string")||
    ![key,label,optional,editable].every(Boolean)||new Set([key,label,optional,editable]).size!==4)
    throw Error("需唯一对象、展示名、可缺省值与单独行级权限");
  const change=fn=>structuredClone(rows).map((r,i)=>{fn(r,i);return r});
  return {original:structuredClone(rows),permuted:structuredClone(rows).reverse(),
    renamed:change((r,i)=>r[label]="对象 "+(i+1)),long:change(r=>r[label]=r[label].repeat(9)),
    sparse:change((r,i)=>{if(i%2===0)r[optional]=null}),
    denied:change(r=>r[editable]=false),single:structuredClone(rows.slice(0,1)),empty:[]};
}
async function compare({variants,run,assertions}) {
  const result=[];
  for(const [name,data] of Object.entries(variants)){
    try{
      const measured=await run(structuredClone(data),name);
      const issues=await assertions(measured,data,name);
      if(!Array.isArray(issues))throw Error("断言应逐项返回问题");
      result.push({name,status:issues.length?"FAIL":"PASS",issues});
    } catch(error){result.push({name,status:"TOOL_ERROR",message:error.message})}
  }
  return result;
}
module.exports={register,verify,summarize,confusion,variants,compare};
