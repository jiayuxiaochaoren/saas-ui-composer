"use strict";
// A reference set for calibrating readers, not answers for production images.
// All levels use the same records and question. Send screenshots, never the key.
const {createHash,randomInt}=require("node:crypto");
const fs=require("node:fs"),path=require("node:path");
const digest=data=>createHash("sha256").update(data).digest("hex");
const task="找出偏差最大的对象，并定位其核对入口。";
const defects=Object.freeze({
  hierarchy:"标题、关键读数、次要信息同等突出",
  spacing:"各列内距与行距不稳定",
  color:"相同含义的状态混用强调色",
  task:"对象与对应的关键读数分离",
  craft:"重复圆角、阴影与内框挤压内容",
  typography:"同列数字的末位不齐",
  overflow:"内容横向溢出",
  repetition:"普通行操作与主操作同样抢眼"
});
const levels=[
  [1,"不可用",Object.keys(defects)],
  [2,"干扰明显",["hierarchy","spacing","color","repetition","typography"]],
  [3,"可用但粗糙",["spacing","typography","craft"]],
  [4,"成熟",["typography"]],
  [5,"精修参照",[]]
].map(([level,label,keys])=>Object.freeze({level,grade:"DCBAS"[level-1],label,defects:Object.freeze(keys)}));
Object.freeze(levels);
const records=[
  ["K-021","北区",6],["K-034","西区",127],["K-067","东区",15],
  ["K-088","南区",19],["K-103","北区",2],["K-122","南区",31]
];
function render(level=5,options={}){
  const entry=levels.find(x=>x.level===level),keys=options.defects??entry?.defects;
  if(!entry||!Array.isArray(keys)||keys.some(x=>!Object.hasOwn(defects,x)))throw Error("未知基准等级或缺陷");
  const has=k=>keys.includes(k);
  const row=([id,region,value])=>`<section>
    <strong>${id}</strong><span>${region}</span><b>${has("task")?"见附表":"+"+value}</b>
    <em>${value>=100?"优先":"待核"}</em><button>核对</button></section>`;
  return `<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
  <title>偏差复核</title><style>
  *{box-sizing:border-box}body{margin:0;background:#f5f7fa;color:#16273e;font:14px/1.5 system-ui,sans-serif}
  main{max-width:960px;margin:5vh auto;padding:0 4vw}h1{font-size:24px;margin:0}small,header{color:#52657a}
  article{background:white;border:1px solid #dde3ea;border-radius:12px;overflow:hidden;margin-top:22px}
  header,section{display:grid;align-items:center;grid-template-columns:1.4fr 1fr 1fr 1fr 56px;gap:5%;padding:11px 20px}
  header{font-size:13px;background:#f9fafc}section{border-top:1px solid #e9edf2;min-height:58px}
  b{text-align:right;font-variant-numeric:tabular-nums;font-weight:550}section:nth-of-type(2){background:#fff8ed}
  em{font-style:normal;color:#536479}section:nth-of-type(2) em,section:nth-of-type(2) b{color:#9a480b;font-weight:650}
  button{background:white;border-radius:6px;color:#1854b2;font:inherit;border:1px solid #cad6e3;padding:5px 0}
  section:nth-of-type(2) button{background:#1854b2;color:white;border-color:#1854b2}
  @media(max-width:560px){main{margin:24px auto}header,section{padding:10px;gap:6px;grid-template-columns:1.2fr 1fr 1fr 50px}header span:nth-child(2),section span{display:none}}
  ${has("typography")?"section b{text-align:left;font-variant-numeric:normal}":""}
  ${has("spacing")?"section:nth-of-type(odd){padding:25px 34px 8px 8px}section:nth-of-type(even){padding:6px 8px 19px 24px}":""}
  ${has("craft")?"article,section,section>*{margin:6px;padding:8px;border:1px solid #bacada;border-radius:14px;box-shadow:0 2px 8px #30486a33}":""}
  ${has("hierarchy")?"main *{font:14px/1.5 system-ui!important}section:nth-of-type(2){background:white}section:nth-of-type(2) :is(b,em){color:inherit}":""}
  ${has("color")?"main section:nth-child(2n) em{color:#aa1456}main section:nth-child(3n) em{color:#325dce}main section:nth-child(5n) em{color:#00734d}":""}
  ${has("overflow")?"article{min-width:115vw}":""}
  ${has("repetition")?"section button{background:#1854b2;color:white;border-color:#1854b2}":""}
  </style><main><h1>偏差复核</h1><small>本日 · 6 项待核 · 1 项优先</small>
  <article><header><span>对象</span><span>分组</span><b>偏差量</b><span>状态</span><span>操作</span></header>
  ${records.map(row).join("")}</article>
  ${has("task")?"<p>附表　"+records.map(([id,,value])=>id+"　+"+value).reverse().join("　 ")+"</p>":""}</main></html>`;
}

const revision=digest(JSON.stringify(levels.map(({level})=>render(level))));
// Calibrate on absolute observations as well as order. Checking only rank would
// accept perfect scores for broken examples or indiscriminate defect reports.
function calibrate(answers){
  const issues=[],results=[];
  if(!Array.isArray(answers)||answers.length!==levels.length)
    return {ok:false,issues:["校准需完整覆盖五级基准"],results,revision};
  let last=-1;
  for(const {level,grade,defects:expected} of levels){
    const answer=answers.find(x=>x?.level===level),reported=answer?.defects,percent=answer?.percent;
    if(!Number.isFinite(percent)||percent<0||percent>100||!Array.isArray(reported)||
       new Set(reported).size!==reported.length||reported.some(k=>!Object.hasOwn(defects,k))){
      issues.push(level+" 级缺少有效分数和缺陷记录");continue;
    }
    const missed=expected.filter(x=>!reported.includes(x)),extra=reported.filter(x=>!expected.includes(x));
    const recall=expected.length?1-missed.length/expected.length:1;
    results.push({level,grade,percent,recall,missed,extra});
    if(percent<=last)issues.push(level+" 级排序错误");
    if(level<=3&&percent>=88||level===5&&percent<88)issues.push(level+" 级与达标线冲突");
    if(recall<.6||extra.length>1||level===5&&extra.length)issues.push(level+" 级缺陷漏报或误报过多");
    last=percent;
  }
  return {ok:!issues.length,issues,results,revision};
}

// Keep only the neutral directory's basenames in public. Independent readers
// can reuse calibration receipts until this specific benchmark is changed.
async function capture(page,{dir,base=process.cwd()}){
  const order=levels.map(x=>x.level);
  for(let i=order.length-1;i>0;i--){
    const j=randomInt(i+1);
    [order[i],order[j]]=[order[j],order[i]];
  }
  const folder=path.resolve(base,dir);
  fs.mkdirSync(folder,{recursive:true});
  const shots=[],key=[];
  for(const level of order){
    const code=String.fromCharCode(65+shots.length),file=code+".png";
    await page.setContent(render(level));
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    const png=await page.screenshot({type:"png",animations:"disabled",scale:"css",fullPage:true});
    fs.writeFileSync(path.join(folder,file),png,{flag:"wx"});
    shots.push({code,file});
    key.push({level,code,sha256:digest(png)});
  }
  return {dir,key,revision,public:{task,shots,defects,id:digest(JSON.stringify([revision,key]))}};
}
function verify(pack,reply,{base=process.cwd()}={}){
  if(!pack||pack.revision!==revision||reply?.id!==pack.public.id||
     reply.id!==digest(JSON.stringify([revision,pack.key]))||!Array.isArray(reply.answers)||reply.answers.length!==5||
     !levels.every(x=>pack.key.some(k=>k.level===x.level)))throw Error("校准题组或答卷不完整");
  const answers=pack.key.map(({code,level,sha256},i)=>{
    if(code!==String.fromCharCode(65+i)||digest(fs.readFileSync(path.resolve(base,pack.dir,code+".png")))!==sha256)
      throw Error("校准图已替换");
    const answer=reply.answers.find(x=>x?.code===code);
    return {level,percent:answer?.percent,defects:answer?.defects};
  });
  return calibrate(answers);
}
module.exports={levels,defects,render,calibrate,capture,verify,revision,task};
