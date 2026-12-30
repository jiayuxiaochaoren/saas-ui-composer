"use strict";

// The flat issues list stays available for old report readers. Stage results
// explain which checks ran, and preserve every affected sample per cause.
const statuses=["PASS","REVIEW","UNVERIFIED","FAIL","TOOL_ERROR"];
const worst=list=>statuses[Math.max(0,...list.map(x=>statuses.indexOf(x)))];
function normalize(message) {
  return String(message).replace(/^.*? · \d+px · [^·]+ · /,"")
    .replace(/^\S+\/\d+\/[^ ]+ · 定制核验未通过 /,"")
    .replace(/^(前景证据不完整或不符|缺少有效前景证据) \[.*?\]\s*/,"$1 ").trim();
}
function classify(issue) {
  if(/浏览器未完成验收|工具执行异常/.test(issue))return "TOOL_ERROR";
  if(/需人工复核|缺少绑定当前截图的通过记录/.test(issue))return "REVIEW";
  if(/缺少浏览器实测|任务未测|缺少实测|缺少候选试接|缺少有效前景证据|缺少截图|缺少有效交互证据/.test(issue))return "UNVERIFIED";
  return "FAIL";
}
function create(){
  const stages=[],causes=new Map();
  function add(name,issues=[],{status,executed=true,reason}={}){
    const messages=[...new Set(issues.map(String))];
    const result=status??(executed?worst(messages.map(classify)):"UNVERIFIED");
    stages.push({name,status:result,executed,...(reason?{reason}:{}),count:messages.length});
    if(result==="PASS")return;
    for(const detail of messages.length?messages:[reason||name]){
      const message=normalize(detail),kind=status??(executed?classify(detail):"UNVERIFIED");
      const key=JSON.stringify([kind,message]);
      if(!causes.has(key))causes.set(key,{status:kind,message,count:0,stages:[],samples:[]});
      const cause=causes.get(key);
      if(!cause.stages.includes(name))cause.stages.push(name);
      if(!cause.samples.includes(detail)){cause.samples.push(detail);cause.count++}
    }
  }
  function finish(report){
    const unexecuted=stages.filter(s=>!s.executed).map(s=>s.name);
    const measured=worst(stages.map(s=>s.status));
    const status=measured==="PASS"&&!report.ok?"FAIL":measured;
    return {...report,ok:report.ok&&status==="PASS",status,diagnostics:{status,stages,unexecuted,causes:[...causes.values()]}};
  }
  return {add,finish};
}
module.exports={create,statuses};
