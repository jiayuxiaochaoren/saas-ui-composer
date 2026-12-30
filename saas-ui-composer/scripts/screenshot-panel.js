"use strict";
// Common post-delivery static panel. Never issue a product acceptance receipt.
const {weights,staticScore,staticAxes,critical,threshold,premium,benchmark}=require("./aesthetic-review");
const combine=values=>values.length===2?(values[0]+values[1])/2:[...values].sort((a,b)=>a-b)[1];
const low=scores=>staticAxes.filter(k=>scores[k]<weights[k]*(critical.includes(k)?.8:.6));
function decision(scores,blocked){
  const r=staticScore(scores);
  if(r.status!=="measured")return {...r,pass:null};
  const lows=low(scores);
  return {...r,lows,pass:!blocked&&!lows.length&&r.percent>=threshold};
}
function review(ballots,{base=process.cwd()}={}){
  const rows=[],ids=new Set(),qualified=[];
  for(const b of ballots){
    const result=decision(b.scores,!!b.blocker),issues=[];
    const {reviewer:id,calibration}=b;
    if(!id?.trim()||ids.has(id.trim().toLowerCase())||calibration?.reply?.reviewer!==id)
      issues.push("缺少独立身份或未绑定校准");
    if(id)ids.add(id.trim().toLowerCase());
    if(result.pass===null||typeof b.note!=="string"||b.note.trim().length<8)issues.push("评分或画面依据不全");
    try{issues.push(...benchmark.verify(calibration.pack,calibration.reply,{base}).issues)}
    catch(error){issues.push(error.message)}
    const row={id,scores:b.scores,note:b.note,blocker:b.blocker,...result,issues};
    if(!issues.length)qualified.push(row);
    rows.push(row);
  }
  const [a,b]=qualified,reasons=[];
  if(b){
    if(a.pass!==b.pass||!!a.blocker!==!!b.blocker)reasons.push("达线或阻断意见不一");
    if(Math.abs(a.points-b.points)>8)reasons.push("原始分差超过 8 分");
    if(a.lows.join()!==b.lows.join())reasons.push("单项跨线");
    if((a.percent+b.percent)/2>=premium)reasons.push("高分复核");
  }
  const required=reasons.length?3:2;
  const stats={rows,required,reasons,qualified:qualified.length,agreement:b?a.pass===b.pass:null,untested:["interaction","responsive"]};
  if(qualified.length!==required)return {...stats,status:qualified.length<required?"pending":"invalid",pass:null,points:null,percent:null};
  const scores=Object.fromEntries(staticAxes.map(k=>[k,combine(qualified.map(x=>x.scores[k]))]));
  const result=decision(scores,qualified.filter(x=>x.blocker).length>=2);
  return {...stats,...result,scores,status:"measured",pass:result.pass&&qualified.filter(x=>x.pass).length>=2};
}
module.exports={review,decision};
