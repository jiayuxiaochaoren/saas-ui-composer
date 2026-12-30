"use strict";
// A rejected draft has to be revised in response to its own evidence. An
// absent reader is a pause on the existing packet, never a rejection.
const text=x=>typeof x==="string"&&x.trim().length>=6;
function findings(result,ballots){
  return result.results.flatMap(row=>{
    const readers=ballots.map((b,i)=>({reason:b.reason,notes:row.opinions[i].notes}));
    const issues=row.issues.length?row.issues:["未获多数支持或综合分落后"];
    return issues.map((issue,index)=>({id:row.code+"-"+(index+1),draft:row.id,issue,readers}));
  });
}
function validate(previous,current,pack){
  const repair=pack.repair;
  if(previous?.status!=="revise"||repair?.receipt!==previous.receipt)
    return ["返工需绑定真实退回回执"];
  const required=previous.findings.filter(f=>f.draft===repair.from);
  const target=current.results.find(r=>r.id===repair.to);
  if(!target||current.ok&&current.selected!==target.id||!required.length)
    return ["需明确退回原稿与本轮复测稿，定稿必须来自该次返工"];
  const fixes=repair.fixes;
  if(!Array.isArray(fixes)||required.length!==fixes.length||
    !required.every(f=>fixes.some(x=>x?.finding===f.id&&text(x.change)&&text(x.verification)&&
      x.change.trim()!==x.verification.trim())))return ["返工需逐项记录原问题、实际修改与复测依据"];
  return [];
}
async function collect(pack,{readers=[],ballot={},base=process.cwd()}={}){
  const blind=require("./blind-review");
  if(pack?.reviewVersion!=="1.8.8"||!Array.isArray(readers))throw Error("需要 1.8.8 匿名包与独立评审回调列表");
  const bound={...ballot,ballots:[...(ballot.ballots??[])]},errors=[];
  let result=blind.review(pack,bound,{base}),offset=0;
  while(result.status==="pending"&&offset<readers.length){
    const count=result.statistics.required-bound.ballots.length;
    if(count<=0)break;
    const batch=readers.slice(offset,offset+count);
    const replies=await Promise.allSettled(batch.map(async read=>read(structuredClone(pack.public))));
    for(const reply of replies){
      if(reply.status==="rejected")errors.push(String(reply.reason));
      else if(reply.value!=null)bound.ballots.push(reply.value);
    }
    offset+=batch.length;
    result=blind.review(pack,bound,{base});
    if(replies.some(r=>r.status==="rejected"||r.value==null))break;
  }
  return {round:blind.record(pack,bound,{base}),errors};
}
async function iterate({render,readers=[],rounds:initial=[],limit=3,base=process.cwd()}){
  const blind=require("./blind-review");
  if(!Number.isInteger(limit)||limit<1||!Array.isArray(initial)||initial.length>limit)throw Error("返工轮次或上限错误");
  const rounds=structuredClone(initial),options={base,reviewVersion:"1.8.8"},errors=[];
  let result=blind.history(rounds,options);
  let resume=rounds.length&&result.status==="pending";
  if(resume){
    if(result.reviews.length!==rounds.length||result.reviews.at(-1).receipt!==rounds.at(-1)?.receipt)
      throw Error("待评回执失效，不可覆盖历史");
  }
  while(resume||rounds.length<limit){
    const previous=result.reviews.at(-1);
    if(rounds.length&&!resume&&(result.status!=="revise"||result.issues.length!==previous.issues.length))break;
    const pending=resume?rounds.pop():null;
    const pack=pending?.pack??await render({round:rounds.length+1,previous});
    const collected=await collect(pack,{base,readers,ballot:pending?.ballot});
    errors.push(...collected.errors);
    rounds.push(collected.round);
    result=blind.history(rounds,options);
    resume=false;
    if(result.status!=="revise")break;
  }
  return {...result,rounds,errors};
}
module.exports={findings,validate,collect,iterate};
