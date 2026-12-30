"use strict";
// Score only what a reader saw. A screenshot never contributes to the two
// live axes. Keep unrounded points all the way through ranking and thresholds.
const {createHash}=require("node:crypto");
const fs=require("node:fs"),path=require("node:path");
const benchmark=require("./aesthetic-benchmark");
const weights=Object.freeze({composition:15,hierarchy:15,typography:10,spacing:10,color:10,
  craft:10,task:10,interaction:8,responsive:7,consistency:5});
const liveAxes=Object.freeze(["interaction","responsive"]);
const staticAxes=Object.freeze(Object.keys(weights).filter(k=>!liveAxes.includes(k)));
const critical=Object.freeze(["composition","hierarchy","task",...liveAxes]);
const threshold=88,premium=95;
const sufficient=(v,n=5)=>typeof v==="string"&&v.trim().length>=n;
const ensure=(ok,why)=>{if(!ok)throw Error(why)};
const digest=x=>createHash("sha256").update(Buffer.isBuffer(x)?x:JSON.stringify(x)).digest("hex");
const norm=x=>x.trim().normalize("NFKC").toLowerCase();
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
const median=xs=>xs.length===2?mean(xs):[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
const round=n=>Math.round(n*100)/100;
function staticScore(scores){
  const missing=staticAxes.filter(k=>scores?.[k]==null);
  const invalid=staticAxes.filter(k=>scores?.[k]!=null&&
    (!Number.isFinite(scores[k])||scores[k]<0||scores[k]>weights[k]));
  invalid.push(...Object.keys(scores??{}).filter(k=>!staticAxes.includes(k)));
  const status=invalid.length?"invalid":missing.length?"pending":"measured";
  const points=status==="measured"?staticAxes.reduce((n,k)=>n+scores[k],0):null;
  return {status,points,max:85,percent:points===null?null:points*100/85,missing,invalid,untested:liveAxes};
}
const low=scores=>Object.keys(scores).filter(k=>scores[k]<weights[k]*(critical.includes(k)?.8:.6));
function stats(points){
  const avg=mean(points);
  return {n:points.length,mean:round(avg),median:round(median(points)),range:round(Math.max(...points)-Math.min(...points)),
    sd:round(Math.sqrt(mean(points.map(v=>(v-avg)**2))))};
}

// This is an opt-in experiment on an explicitly reversible primary action.
// No text, selectors, source data or model identifiers go to external readers.
async function captureTrial(page,{candidate,target,feedback,expected,restore,dir,alternateWidth=390,
    base=process.cwd(),key="Enter",scope="main",rows,tabKey}){
  const webkit=page.context().browser()?.browserType().name()==="webkit";
  tabKey??=webkit&&process.platform==="darwin"?"Alt+Tab":"Tab";
  ensure(candidate?.sampleHash&&[target,feedback,expected,dir].every(s=>sufficient(s,1))&&typeof restore==="function"&&
    Number.isInteger(alternateWidth)&&alternateWidth>0&&["Space","Enter"].includes(key)&&
    ["Tab","Alt+Tab"].includes(tabKey),"需指定可恢复操作、真实回执与对照视口");
  const {width,height}=candidate.metrics;
  ensure(digest([scope,rows])===candidate.scopeHash,"响应复测与原截图需使用同一主体和记录范围");
  ensure(Math.min(width,alternateWidth)<=600&&Math.max(width,alternateWidth)>=760,"需核对桌面与窄屏");
  const folder=path.resolve(base,dir);
  fs.mkdirSync(folder,{recursive:true});
  const shot=async name=>{
    const bytes=await page.screenshot({type:"png",scale:"css",animations:"disabled"});
    if(name)fs.writeFileSync(path.join(folder,name+".png"),bytes,{flag:"wx"});
    return digest(bytes);
  };
  const check=async loc=>loc.evaluate(el=>{
    const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return {hit:el.contains(at)&&!el.matches(":disabled,[aria-disabled=true]"),
      visible:r.width>0&&r.height>0&&r.x>=0&&r.y>=0&&r.bottom<=innerHeight&&r.right<=innerWidth,
      focused:el.matches(":focus-visible")};
  });
  ensure(!candidate.fullPage&&await shot()===candidate.sha256,"操作前画面与匿名候选不符");
  const control=page.locator(target),receipt=page.locator(feedback);
  const received=async()=>await receipt.isVisible()&&(await receipt.innerText()).trim()===expected.trim();
  ensure(await control.count()===1&&!await received(),"目标不唯一或预期回执在操作前已经出现");
  const before=await check(control);
  const checks={hit:before.hit&&before.visible,focus:false,result:false,recovery:false};
  let resultImage=null,focusImage=null,recoveryImage=null;
  for(let i=0;i<80&&checks.hit;i++){
    await page.keyboard.press(tabKey);
    if((await check(control)).focused){checks.focus=true;break}
  }
  if(checks.focus){
    focusImage=await shot("focus");
    try{
      await page.keyboard.press(key);
      for(let i=0;i<40&&!await received();i++)await page.waitForTimeout(50);
      checks.result=await received();
      resultImage=await shot("result");
    }finally{
      await restore(page);
    }
    checks.recovery=!await received()&&await control.isVisible()&&(await check(control)).hit;
    recoveryImage=await shot("recovery");
  }
  let alternate;
  try{
    await page.setViewportSize({width:alternateWidth,height});
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
    const {measure}=require("./blind-review");
    const m=await page.evaluate(measure,{scope,rows});
    const t=await control.count()===1?await check(control):{};
    alternate={width:m.width,sha256:await shot("alternate"),checks:{
      width:m.width===alternateWidth,overflow:m.overflow<=1,subject:m.inViewport&&m.atoms.length>0,
      records:m.rows===candidate.metrics.rows&&(!m.rows||m.complete>0),
      target:!!t.visible,hit:!!t.hit,fit:m.scopeWidth<=m.width+1}};
  }finally{await page.setViewportSize({width,height})}
  const proof={sha256:candidate.sha256,sampleHash:candidate.sampleHash,expectedHash:digest(expected),dir,
    checks,tabKey,key,focusImage,resultImage,recoveryImage,alternate};
  return {...proof,fingerprint:digest(proof)};
}
function liveScore(candidate,trial,base){
  if(!trial)return {missing:liveAxes,scores:{},issues:[]};
  const {fingerprint,...proof}=trial;
  ensure(fingerprint===digest(proof)&&trial.sha256===candidate.sha256&&trial.sampleHash===candidate.sampleHash,
    "实机回执已变动或与候选画面、冻结样本不符");
  const {checks,alternate}=trial;
  const count=(obj,keys)=>{
    ensure(keys.every(k=>typeof obj?.[k]==="boolean"),"缺少实测检查项");
    return keys.filter(k=>obj[k]).length;
  };
  const interaction=2*count(checks,["hit","focus","result","recovery"]);
  const responsive=count(alternate?.checks,["width","overflow","subject","records","target","hit","fit"]);
  const verify=(name,sha)=>{
    const data=fs.readFileSync(path.resolve(base,trial.dir,name+".png"));
    ensure(digest(data)===sha&&data.readUInt32BE(16)===(name==="alternate"?alternate.width:candidate.metrics.width)&&
      data.readUInt32BE(20)===candidate.metrics.height,"实机截图或视口不符");
  };
  if(checks.focus){
    verify("focus",trial.focusImage);
    verify("result",trial.resultImage);
    verify("recovery",trial.recoveryImage);
  }
  verify("alternate",alternate.sha256);
  const issues=[];
  if(checks.focus&&trial.focusImage===trial.sha256)issues.push("键盘聚焦后没有可见变化");
  if(checks.result&&[trial.sha256,trial.focusImage,trial.recoveryImage].includes(trial.resultImage))
    issues.push("回执与操作前或恢复后的画面相同");
  for(const [axis,group] of [["interaction",checks],["responsive",alternate.checks]])
    for(const [k,v] of Object.entries(group))if(!v)issues.push("实测失败 · "+axis+"/"+k);
  return {missing:[],scores:{interaction,responsive},issues};
}
function validateReader(pack,b,base){
  ensure(sufficient(b?.reviewer,1)&&norm(b.reviewer)!==norm(pack.author),"需要独立评审，作者不得自评");
  ensure(b.id===pack.public.id&&sufficient(b.reason,6),"需绑定本轮匿名题组并解释取舍");
  const cal=b.calibration;
  ensure(cal?.reply?.reviewer===b.reviewer&&benchmark.verify(cal.pack,cal.reply,{base}).ok,"评审未通过五级盲校准");
  const entries=pack.public.shots.map(({code})=>{
    const scores=b.scores?.[code],notes=b.notes?.[code],blockers=b.blockers?.[code]??[];
    const measured=staticScore(scores);
    ensure(measured.status==="measured",code+" 需完整填写八项静态分，禁止推测交互和响应");
    ensure(staticAxes.every(k=>sufficient(notes?.[k]))&&new Set(staticAxes.map(k=>norm(notes[k]))).size===staticAxes.length,
      code+" 每项需有独立、可定位的画面依据");
    ensure(Array.isArray(blockers)&&blockers.every(x=>sufficient(x,6)),code+" 阻断项需写位置和影响");
    return {code,scores,notes,blockers,points:measured.points,lows:low(scores)};
  });
  ensure(new Set(entries.map(e=>digest(staticAxes.map(k=>norm(e.notes[k]))))).size===entries.length,
    "不能复用整稿评语");
  if(b.pick!==null){
    const eligible=entries.filter(e=>!e.blockers.length&&!e.lows.length);
    const chosen=eligible.find(e=>e.code===b.pick);
    ensure(chosen&&chosen.points===Math.max(...eligible.map(e=>e.points)),"选稿必须为无阻断且静态评分最高的稿件，或全退");
  }
  return entries;
}

// Pure adjudication. Images and calibration are replayed before accepting even
// a resumed packet. Independent static opinions never inherit internal scores.
function adjudicate(pack,bundle,results,base=process.cwd()){
  const readers=bundle.ballots??[];
  ensure(Array.isArray(readers)&&readers.length<=3,"盲评只接收两位初评与一位复核");
  const entries=readers.map(b=>validateReader(pack,b,base));
  ensure(new Set(readers.map(b=>norm(b.reviewer))).size===readers.length,"不能重复计入同一评审");
  ensure(new Set(entries.map(list=>digest(list.map(e=>staticAxes.map(k=>norm(e.notes[k])))))).size===entries.length,
    "多位评审不能复用同一份画面依据");
  const splits=[];
  if(readers.length>=2&&readers[0].pick!==readers[1].pick)splits.push("初评选择分歧");
  const missing=[],outcomes=new Set();
  for(const [i,row] of results.entries()){
    const trial=pack.trials?.[row.id]??bundle.trials?.[row.id];
    const live=liveScore(pack.candidates[i],trial,base);
    if(trial)outcomes.add(trial.expectedHash);
    row.issues.push(...live.issues);
    row.missing=live.missing;
    row.total=null;
    row.scores=live.scores;
    if(live.missing.length)missing.push(row.code);
    if(!readers.length)continue;
    const opinions=entries.map(axes=>axes[i]),points=opinions.map(o=>o.points);
    row.statistics={...stats(points),axes:Object.fromEntries(staticAxes.map(k=>[k,stats(opinions.map(o=>o.scores[k]))]))};
    row.opinions=opinions;
    row.scores={...Object.fromEntries(staticAxes.map(k=>[k,median(opinions.map(o=>o.scores[k]))])),...live.scores};
    row.votes=readers.filter(b=>b.pick===row.code).length;
    row.lows=low(row.scores);
    if(row.lows.length)row.issues.push("低于单项门槛 · "+row.lows.join("/"));
    if(opinions.filter(o=>o.blockers.length).length>=2)row.issues.push(...opinions.flatMap(o=>o.blockers));
    row.total=live.missing.length||readers.length<2?null:Object.values(row.scores).reduce((a,b)=>a+b,0);
    if(row.total!==null&&row.total<threshold)row.issues.push("综合分不足 "+threshold);
    if(readers.length>=2){
      const [a,b]=opinions;
      if(Math.abs(a.points-b.points)>8||!!a.blockers.length!==!!b.blockers.length||
         a.lows.join()!==b.lows.join())splits.push(row.code+" 初评分差或阻断分歧");
    }
  }
  ensure(outcomes.size<=1,"每一稿需核对同一任务回执");
  const ranked=results.filter(r=>Number.isFinite(r.total)&&!r.issues.length).sort((a,b)=>b.total-a.total);
  const top=ranked.filter(r=>r.total===ranked[0].total);
  const winner=top.find(r=>r.votes>=2);
  const first=results.find(r=>r.code===readers[0]?.pick);
  const firstPremium=readers.length>=2&&first&&!first.missing.length&&
    mean(first.opinions.slice(0,2).map(o=>o.points))+first.scores.interaction+first.scores.responsive>=premium;
  const extra=!!splits.length||firstPremium;
  ensure(readers.length<3||extra,"初评无分歧且未达精品条件，禁止追加投票改选");
  const statistics={reviewers:readers.map(b=>b.reviewer),splits,required:extra?3:2,
    initialAgreement:readers.length>=2?readers[0].pick===readers[1].pick:null,
    votes:readers.map(b=>b.pick),missing,ranked:ranked.map(r=>r.code)};
  const issues=[];
  if(readers.length<statistics.required)issues.push(extra?"需第三位独立复核 · "+(splits.join(" / ")||"精品候选"):"待两位独立盲评");
  if(missing.length)issues.push("缺少交互和响应实测 · "+missing.join("/"));
  if(issues.length)return {status:"pending",statistics,issues};
  if(!winner){
    issues.push("没有同时达线、综合分最高且获多数支持的方案");
    for(const row of results)issues.push(...row.issues.map(s=>row.code+" · "+s));
    return {status:"revise",statistics,issues};
  }
  return {status:"accepted",statistics,issues,selected:winner.id,total:winner.total,
    tier:winner.total>=premium&&winner.votes===3?"premium":"qualified",
    sha256:pack.candidates[results.indexOf(winner)].sha256};
}
module.exports={weights,staticAxes,liveAxes,critical,threshold,premium,staticScore,captureTrial,adjudicate,benchmark};
