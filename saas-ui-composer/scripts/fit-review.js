// Keep adaptation receipts separate from the layout and from the frozen shortlist.
"use strict";
const {createHash}=require("node:crypto");
const text=x=>typeof x==="string" && !!x.trim();
const scalar=x=>typeof x==="boolean" || Number.isFinite(x) || text(x);
const modes=["mount","structure","behavior"];
const digest=rows=>createHash("sha256").update(JSON.stringify(rows)).digest("hex");
const record=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
const checksum=v=>digest([v.candidate,v.mode,v.source,v.check,v.expected,v.actual,
  ...(v.route===undefined && v.slot===undefined ? [] : [v.route,v.slot])]);

// The caller supplies a *real* probe and keeps its test at source. Return only
// non-sensitive assertions, never row values, DOM or callback code in plans.
async function measureTrial({candidate,mode,source,check,expected,route,slot},probe) {
  if(typeof probe!=="function")throw Error("需执行适配探针");
  if((route!==undefined||slot!==undefined)&&(!text(route)||!text(slot)))throw Error("试接位置需要 route 和 slot");
  const actual=await probe();
  const receipt={candidate,mode,source,check,expected,actual,...(slot?{route,slot}:{})};
  if(!scalar(expected)||!scalar(actual))throw Error("试接只记录脱敏的标量断言");
  return {...receipt,sha256:checksum(receipt)};
}
function assess(plan,page,region,fail) {
  if(!Array.isArray(page.automatic))return;
  const slots=page.automatic.filter(x=>x?.request &&
    (page.decisions?.[x.key]?.key || page.regions?.find(r=>r?.from===x.key)?.key ||
     (x.key===region.from ? region.key : x.key))===region.key);
  const scoped=region.adaptations!==undefined || (plan.reviewVersion==="1.8.8" && slots.length>1);
  if(scoped) {
    if(!record(region.adaptations)&&slots.some(s=>s.candidates?.length))
      fail(region.key+" · 合并区域须逐来源登记 adaptations");
    for(const k of Object.keys(region.adaptations||{}))
      if(!slots.some(s=>s.key===k&&s.candidates?.length))fail(region.key+" · 未映射或无候选的试接来源 "+k);
  }
  for(const s of slots) {
    if(!s.candidates?.length)continue;
    const key=s.key+" · ";
    const item=scoped ? (Object.hasOwn(region.adaptations||{},s.key) && region.adaptations[s.key]) : region;
    if(!record(item)){fail(key+"缺少本位置的试接记录");continue}
    const candidate=s.candidates.find(c=>c.id===item.candidate);
    if(!candidate){fail(key+"项目实现必须绑定同位置候选 "+s.candidates.map(c=>c.id).join("/"));continue}
    if(!text(item.attempt)||/未试用|未经试用|没有试用|未尝试|not tested/i.test(item.attempt))
      fail(key+"未试用，不能据此判定原件不兼容");
    const evidence=item.trials;
    if(!evidence || typeof evidence!=="object" || Array.isArray(evidence)) {
      fail(key+"缺少可复核的试接证据 trials");continue;
    }
    let measured=false;
    for(const mode of modes){
      const ref=evidence[mode];
      if(text(ref?.skip)&&ref.skip.trim().length>=6)continue;
      const v=text(ref)&&Object.hasOwn(plan.trials||{},ref)&&plan.trials[ref];
      if(!v||v.mode!==mode || v.candidate!==item.candidate ||
        ((scoped||v.slot!==undefined||v.route!==undefined) && (!text(page.id)||v.route!==page.id||v.slot!==s.key)) ||
        !text(v.source)||!/\.[a-z0-9]+[#:]\S+/i.test(v.source) || !text(v.check)||
        !scalar(v.expected)||!scalar(v.actual)||v.actual===v.expected ||
        v.sha256!==checksum(v))
        fail(key+mode+" 需可复测的不符合项或说明该方式为何不适用");
      else measured=true;
    }
    if(!measured)fail(key+"未取得实际不符合项，不可将未测记录为不兼容");
  }
}
function summarize(pages,positions){
  const count=rows=>rows.reduce((a,k)=>{a[k]=(a[k]||0)+1;return a},{});
  const slots=pages.flatMap(p=>(p.automatic||[]).map(s=>({route:p.id,...s})));
  const ids=rows=>[...new Set(rows)].sort();
  const decisions=pages.flatMap(p=>p.selection?.rows||[]);
  const bySlot=new Map(slots.map(s=>[JSON.stringify([s.route,s.key]),s]));
  const scoped=positions.map(r=>{
    const s=bySlot.get(JSON.stringify([r.route,r.key]));
    const item=s?.candidates?.find(c=>c.id===r.id);
    return {...r,recommended:!!item,partial:!!item?.partial};
  });
  return {slots:slots.length,candidates:ids(slots.flatMap(s=>s.candidates.map(c=>c.id))),
    first:ids(slots.flatMap(s=>s.id?[s.id]:[])),
    alternatives:count(slots.map(s=>s.candidates.length===0?"none":s.candidates.length===1?"one":"multiple")),
    partialOnly:slots.filter(s=>s.candidates.length&&s.candidates.every(c=>c.partial)).length,
    decisions:count(decisions.map(s=>s.status)),
    tried:ids(pages.flatMap(p=>p.regions.flatMap(r=>(r.adaptations?Object.values(r.adaptations):[r])
      .flatMap(a=>Object.values(a?.trials||{}).filter(text))))),
    ids:ids(scoped.map(r=>r.id)),observed:scoped.length,
    matches:scoped.filter(r=>r.recommended).length,partial:scoped.filter(r=>r.partial).length,
    byComponent:count(scoped.map(r=>r.id)),
    byCategoryAndMode:count(scoped.map(r=>r.category+"/"+r.mode))};
}
module.exports={measureTrial,assess,summarize};
