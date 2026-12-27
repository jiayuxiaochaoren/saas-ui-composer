"use strict";
// Keep physical regions, logical requests and shared decisions separate.
// A state, viewport, dataset or row count must never multiply a location.
const quality=require("./quality-review.js");
const stable=(...parts)=>JSON.stringify(parts);
const distinct=xs=>[...new Set(xs)].sort();
const frequency=xs=>Object.fromEntries(distinct(xs).map(x=>[x,xs.filter(y=>x===y).length]));
const full=(s)=>s.candidates?.filter(c=>!c.partial && c.trial?.status!=="failed")||[];
const business=id=>! /^(ui-(search|select|segment|filters|status|feedback|field|progress)|list-pagination|ld-|ck-|fk-|tk-|pk-)/.test(id);
function review(pages,{positions=[],feedbackTarget,scope="proposed"}={}) {
  const partsByTarget=new Map(), requests=new Map(), buckets=new Map(), rows=[], substitutions=[],missing=[];
  const physical=new Map(),conflicts=new Set();
  for(const x of positions){
    const key=stable(x.route,x.key);
    const prev=physical.get(key);
    if(prev && (prev.id!==x.id||prev.mode!==x.mode)){
      conflicts.add(key);physical.delete(key);continue;
    }
    if(conflicts.has(key))continue;
    physical.set(key,x);
  }
  for(const page of pages){
    const choices=new Map((page.selection?.rows||[]).map(d=>[d.key,d]));
    for(const s of page.automatic||[]){
      const key=stable(page.id,s.key);
      if(requests.has(key))throw Error("重复需求键 "+key);
      const choice=choices.get(s.key), end=choice?.finalKey||s.key;
      const match=physical.get(stable(page.id,end));
      const id=match?.id||choice?.finalId||s.id;
      const candidates=full(s), source=s.request||s;
      const task=page.taskKeys?.[s.key]||source.task||stable(source.capability,source.relation,source.measure,source.scope);
      const shared=page.sharedTargets?.[s.key]||(source.capability==="feedback" && feedbackTarget);
      const target=shared?stable("shared",shared):stable("route",page.id,end);
      const shapes=partsByTarget.get(target)||new Map();
      for(const plan of s.plans||[]){
        if(plan.fit!=="full")continue;
        const parts=shapes.get(plan.id)||[];
        parts.push(stable(plan.component||plan.id.split(":")[0],distinct(plan.parts||[])));
        shapes.set(plan.id,parts);
      }
      partsByTarget.set(target,shapes);
      const row={route:page.id,key:s.key,target,id,task,decision:choice?.status||"pending",
        observed:!!match,full:distinct(candidates.map(c=>c.id)),partial:(s.candidates||[]).filter(c=>c.partial).map(c=>c.id),
        final:match?.id||null,needsDesign:source.visible!==false && !candidates.length && !(s.plans||[]).some(p=>p.fit==="full")};
      rows.push(row);requests.set(key,row);
      if(row.needsDesign && !page.regions?.some(r=>(r.key===end || r.from===s.key || r.completes===s.key) && r.status==="project" && r.source && r.selector))missing.push({route:page.id,key:s.key});
      if(row.decision==="omitted"||!id||!business(id)||row.decision==="project")continue;
      const list=buckets.get(id)||[];
      list.push({row,candidates,score:candidates.find(c=>c.id===id)?.score});buckets.set(id,list);
    }
  }
  // Show an independent runner-up only for repeated components solving
  // different jobs. Preserve same-purpose comparisons, reject partial fits.
  for(const [id,list] of buckets){
    if(new Set(list.map(i=>i.row.route)).size<2||new Set(list.map(i=>i.row.task)).size<2)continue;
    for(const {row,candidates,score} of list){
      const alternate=candidates.find(c=>c.id!==id && business(c.id) && !buckets.get(c.id)?.some(i=>i.row.task===row.task));
      if(alternate)substitutions.push({route:row.route,key:row.key,selected:id,
        other:alternate.id,reason:alternate.fit,delta:Number.isFinite(score-alternate.score)?score-alternate.score:null,
        instruction:"按同一批字段、权限和回执试接，核对首屏及操作成本，保留有比较依据的一致呈现。"});
    }
  }
  const q=quality.choices(pages,{feedbackTarget});
  const surfaces=q.surfaces.map(s=>{
    const families=distinct(s.plans.map(x=>x.split(":")[0]));
    const formats=distinct(s.plans.map(x=>stable(...partsByTarget.get(s.target).get(x))));
    const kind=!s.plans.length?"unproven":families.length>1?"alternative":formats.length>1?"combination":s.plans.length>1?"layout":"one";
    return {target:s.target,kind,families,requirements:s.requirements};
  });
  const seen=[...physical.values()], roots=seen.filter(x=>x.parent===null);
  const ids=distinct(seen.map(x=>x.id)), used=seen.filter(x=>x.category==="business");
  const primary=roots.filter(x=>x.category==="business");
  const byTask=new Map();
  for(const row of rows){
    if(!row.id || !business(row.id) || ["omitted","project"].includes(row.decision))continue;
    const task=byTask.get(row.task)||new Map();
    if(!task.has(row.target))task.set(row.target,new Set());
    task.get(row.target).add(row.id);byTask.set(row.task,task);
  }
  const concentration=[...byTask].map(([task,targets])=>{
    const ids=[...targets.values()].filter(s=>s.size===1).map(s=>[...s][0]);
    const counts=frequency(ids);
    return {task,targets:targets.size,conflicting:targets.size-ids.length,counts,
      topShare:ids.length?Math.max(...Object.values(counts))/ids.length:null};
  });
  return {scope,requests:rows.length,sharedDecisions:surfaces.length,planKinds:frequency(surfaces.map(s=>s.kind)),
    concentration,surfaces,rows,missing,conflicts:[...conflicts],substitutions,usage:{positions:seen.length,roots:roots.length,children:seen.filter(x=>x.parent).length,
      unclassified:seen.filter(x=>x.parent===undefined).length,ids,businessIds:distinct(used.map(x=>x.id)),
      modes:frequency(used.map(x=>x.mode)),byParent:frequency(primary.map(x=>x.id))}};
}
function benchmark(groups){
  if(!Array.isArray(groups)||!groups.length)throw Error("缺少固定需求集");
  return groups.map(({name,pages,feedbackTarget})=>{
    if(!name||!pages?.length||pages.some(p=>!p.id||!p.brief||!Array.isArray(p.automatic)))throw Error("需保留原始简报与首轮推荐");
    const {before,after,paired,added,removed}=quality.replay(pages,{feedbackTarget});
    if(before.requests!==new Set(before.ledger.map(x=>stable(x.route,x.key))).size)throw Error("旧版需求键不唯一");
    const byKey=new Map(after.ledger.map(r=>[stable(r.route,r.key),r]));
    const singles=before.ledger.filter(r=>r.ids.length===1).map(r=>{
      const next=byKey.get(stable(r.route,r.key));
      return {route:r.route,key:r.key,was:r.ids,now:next?.ids,full:next?.full,
        status:!next?"absent":!next.ids.length?"lost":next.ids.length===1?"one":next.full.length>1?"multiple":"partial"};
    });
    const summary=q=>({raw:q.raw,complete:q.complete,shared:q.components,ids:q.candidates});
    const narrative=name+" 的 "+before.requests+" 项固定需求中，单候选由 "+before.raw.one+" 项变为 "+after.raw.one+" 项。"
      +"按共用位置合并后，具备多个完整候选的决策由 "+before.components.multiple+" 项变为 "+after.components.multiple+" 项。"
      +"配对 "+paired.length+" 项，新增 "+added.length+" 项，移除 "+removed.length+" 项。";
    return {name,narrative,before:summary(before),after:summary(after),outcomes:frequency(singles.map(s=>s.status)),singles,added,removed,
      lostComplete:paired.filter(s=>s.before.length&&!s.after.length)};
  });
}
module.exports={review,benchmark};
if(require.main===module){
  const [op,file]=process.argv.slice(2),input=JSON.parse(require("fs").readFileSync(file,"utf8"));
  if(!["review","benchmark"].includes(op))throw Error("请指定 review 或 benchmark");
  console.log(JSON.stringify(op==="benchmark"?benchmark(input):review(input.pages,input),null,2));
}
