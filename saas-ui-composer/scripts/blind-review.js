// The designer renders alternatives. A different reviewer receives ONLY pack.public.
// Store image digests and geometry, never the source model, input values or DOM text.
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const {createHash,randomInt,randomUUID}=require("node:crypto");
const modern=x=>x?.reviewVersion==="1.8.8";
const hash=x=>createHash("sha256").update(Buffer.isBuffer(x)?x:JSON.stringify(x)).digest("hex");
const text=x=>typeof x==="string"&&!!x.trim();
const array=x=>Array.isArray(x)?x:[];
const distinct=xs=>new Set(xs).size===xs.length;
const weights={hierarchy:15,composition:15,typography:15,task:15,color:10,craft:10,consistency:10,interaction:10};
const signature=/^[a-f\d]{64}$/;
const ensure=(ok,why)=>{if(!ok)throw Error(why)};
const seal=data=>({...data,fingerprint:hash(data)});
function intact(item){
  if(!item||typeof item!=="object")return false;
  const {fingerprint,...data}=item;
  return fingerprint===hash(data);
}

// Standalone Playwright probe. Clues trigger review, not a universal taste score.
function measure({scope,rows,labels,themeProbe}){
  const style=n=>getComputedStyle(n);
  const rect=n=>n.getBoundingClientRect();
  const visible=n=>rect(n).width>0&&rect(n).height>0&&style(n).visibility==="visible"&&
    (!n.checkVisibility||n.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}));
  function all(start,selector){
    const roots=[start],out=[];
    if(start.shadowRoot)roots.push(start.shadowRoot);
    for(const r of roots){
      for(const n of r.querySelectorAll("*"))if(n.shadowRoot)roots.push(n.shadowRoot);
      out.push(...r.querySelectorAll(selector));
    }
    return out.filter(visible);
  }
  const hosts=all(document,scope);
  if(hosts.length!==1)throw Error("需要唯一可见的试排区域 "+scope);
  const host=hosts[0],bounds=rect(host);
  const elements=all(host,"*");
  const list=rows?all(host,rows):[];
  if(rows&&!list.length)throw Error("找不到试排记录 "+rows);
  const controls=elements.filter(n=>n.matches('button,a[href],[role=button]'));
  function repeats(nodes){
    const counts=new Map();
    for(const n of nodes){
      const name=n.textContent.trim().replace(/\s+/g," ");
      if(name)counts.set(name,(counts.get(name)||0)+1);
    }
    return [...counts.values()].filter(x=>x>=3).sort((a,b)=>b-a);
  }
  const actions=repeats(controls);
  const labelRepeats=repeats(all(host,labels||".label,dt,label,[data-field-label]"));
  const surface=n=>+parseFloat(style(n).borderRadius)>0&&(parseFloat(style(n).borderTopWidth)>0||
    style(n).boxShadow!=="none"||!["transparent","rgba(0, 0, 0, 0)"].includes(style(n).backgroundColor));
  const parent=n=>n.parentElement||n.getRootNode().host;
  let nested=0;
  const atoms=[],fonts=new Set();
  for(const n of elements) {
    if(n.matches("script,style,option,noscript"))continue;
    const hasText=[...n.childNodes].some(x=>x.nodeType===3&&x.nodeValue.trim());
    if(!hasText&&!n.matches('svg,canvas,img,input,a[href],button,[role="button"]'))continue;
    const box=rect(n);
    if(hasText)fonts.add([style(n).fontSize,style(n).fontWeight].join("/"));
    if(atoms.length<500)atoms.push([n.matches("svg,canvas,img")?"art":n.matches("button,a,input,[role=button]")?"control":"text",
      Math.round(16*(box.x-bounds.x)/bounds.width),Math.round(16*(box.y-bounds.y)/bounds.height),
      Math.round(16*box.width/bounds.width),Math.round(16*box.height/bounds.height)]);
    let layers=0;
    for(let e=parent(n);e;e=parent(e)){
      if(surface(e))layers++;
      if(e===host)break;
    }
    nested=Math.max(nested,layers);
  }
  const occupied=Array.from({length:12},()=>false);
  for(const [,x,,w] of atoms)for(let i=0;i<occupied.length;i++){
    const center=(i+.5)*16/occupied.length;
    if(x-.4<=center&&center<=x+w+.4)occupied[i]=true;
  }
  const sizes=list.map(rect);
  const median=values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)]??null;
  const root=themeProbe?document.querySelector(themeProbe.selector):document.documentElement;
  const observedTheme=root?.getAttribute(themeProbe?.attr||"data-theme")||null;
  return {width:innerWidth,height:innerHeight,observedTheme,scrollX,scrollY,
    overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
    inViewport:bounds.right>0&&bounds.left<innerWidth&&bounds.bottom>0&&bounds.top<innerHeight,
    scopeWidth:Math.round(bounds.width),scopeHeight:Math.round(bounds.height),
    rows:sizes.length,complete:sizes.filter(n=>n.top>=0&&n.bottom<=innerHeight&&n.left>=0&&n.right<=innerWidth).length,
    medianRow:median(sizes.map(n=>Math.round(n.height))),repeatedLabels:labelRepeats.length,
    repeatedActions:actions[0]||0,emptyColumns:occupied.filter(x=>!x).length,
    layers:nested,fontStyles:fonts.size,atoms};
}
async function capture(page,{id,structure,composition,file,scope="main",rows,labels,theme,themeProbe,fullPage=false,sample}={}){
  ensure([id,structure,file,scope].every(text)&&/\.png$/i.test(file),"需要稿名、结构、范围和 PNG 文件名");
  await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
  const {atoms,...metrics}=await page.evaluate(measure,{scope,rows,labels,themeProbe});
  if(themeProbe)ensure(metrics.observedTheme===(themeProbe.value??theme),"主题探针与计划不符");
  else if(theme&&metrics.observedTheme&&["light","dark"].includes(metrics.observedTheme))
    ensure(theme===metrics.observedTheme,"实测主题与计划不符");
  const bytes=await page.screenshot({path:file,type:"png",fullPage,animations:"disabled",scale:"css"});
  return seal({id,structure,file,sha256:hash(bytes),theme:theme||metrics.observedTheme||"light",fullPage,
    sampleHash:sample===undefined?null:hash(sample),layout:hash(atoms),marks:atoms.length,metrics,atoms,composition,
    scopeHash:hash([scope,rows])});
}
function image(candidate,base,file=candidate.file){
  const data=fs.readFileSync(path.resolve(base,file));
  ensure(data.length>24&&data.subarray(0,8).toString("hex")==="89504e470d0a1a0a"&&hash(data)===candidate.sha256,
    "截图被替换或格式错误 "+file);
  if(!candidate.fullPage)ensure(data.readUInt32BE(16)===candidate.metrics.width&&data.readUInt32BE(20)===candidate.metrics.height,
    "截图尺寸与实测不符 "+file);
  return data;
}
function compare(candidates,sampleHash,min=3,options={}){
  ensure(Array.isArray(candidates)&&candidates.length>=min&&candidates.length<=26,"需要 "+min+" 份以上真实试排截图");
  ensure(candidates.every(intact),"试排测量记录已改变");
  for(const k of ["id","structure","sha256","layout"]){
    ensure(candidates.every(c=>text(c[k]))&&distinct(candidates.map(c=>c[k].trim())),"稿件重复，需不同结构、截图与版面分布 · "+k);
  }
  const context=c=>{
    const {width,height,scrollX,scrollY}=c.metrics;
    return JSON.stringify([width,height,scrollX,scrollY,c.theme,c.fullPage]);
  };
  ensure(candidates.every(c=>context(c)===context(candidates[0])),"请在同主题、同视口、同滚动位置试排");
  ensure(candidates.every(c=>c.sampleHash===null||c.sampleHash===sampleHash),"各稿数据范围有变化");
  if(modern(options)){
    const similarity=require("./layout-similarity");
    for(const [i,c] of candidates.entries()){
      ensure(c.sampleHash===sampleHash&&!c.fullPage&&array(c.atoms).length&&c.layout===hash(c.atoms),
        "每稿需真实样本、首屏与实测几何");
      for(const other of candidates.slice(0,i)){
        const pair=similarity.compare(c,other);
        ensure(pair.comparable&&!pair.nearDuplicate,"试排结构过近 · "+c.id+"/"+other.id+" · "+pair.reasons.join(" / "));
      }
    }
  }
}
function prepare(options){
  const {route,region,task,sample,author,dir,candidates,base=process.cwd(),minimum=3,reference,state,view,
    reviewVersion,trials,repair}=options;
  ensure([route,region,task,author,dir].every(text)&&sample!=null&&[2,3].includes(minimum),"缺少任务、冻结样本、作者或盲评输出路径");
  if(modern(options))ensure(text(reference)&&text(state),"需冻结参照和状态");
  const sampleHash=hash(sample);
  compare(candidates,sampleHash,minimum,options);
  const ordered=[...candidates];
  for(let i=ordered.length-1;i>0;i--){
    const j=randomInt(i+1);
    [ordered[i],ordered[j]]=[ordered[j],ordered[i]];
  }
  const shots=ordered.map((_,i)=>{
    const code=String.fromCharCode(65+i);
    return {code,file:path.join(dir,code+".png")};
  });
  const files=shots.map(s=>path.resolve(base,s.file));
  ensure(!files.some(f=>fs.existsSync(f)),"请使用新的匿名目录，避免覆盖历史评审");
  const images=ordered.map(c=>image(c,base));
  fs.mkdirSync(path.resolve(base,dir),{recursive:true});
  images.forEach((bytes,i)=>fs.writeFileSync(files[i],bytes,{flag:"wx"}));
  if(modern(options)){
    const aesthetic=require("./aesthetic-review");
    const rubric=Object.fromEntries(aesthetic.staticAxes.map(k=>[k,aesthetic.weights[k]]));
    return seal({reviewVersion,route,region,author,minimum,sampleHash,candidates:ordered,dir,state,view,trials,repair,
      public:{id:randomUUID(),task,reference,rubric,shots:shots.map(({code})=>({code,file:code+".png"}))}});
  }
  return seal({route,region,author,minimum,sampleHash,candidates:ordered,public:{task,shots}});
}

function check(c,all){
  const {metrics:m}=c,warnings=[],issues=[];
  if(!m.inViewport||!c.marks)issues.push("初始视口缺少有效主体");
  if(m.overflow>1)issues.push("页面横向溢出 "+m.overflow+"px");
  if(m.layers>=3)warnings.push("嵌套表面达到 "+m.layers+" 层，检查每层的分组用途");
  if(m.repeatedLabels>=3)warnings.push("至少三行重复 "+m.repeatedLabels+" 个标签，考虑共用表头");
  if(m.repeatedActions>=5)warnings.push("同一动作出现 "+m.repeatedActions+" 次，检查是否抢占阅读重心");
  if(m.emptyColumns>=4)warnings.push("沿横轴存在较大空白，核对时间或空间语义");
  if(m.fontStyles<2&&c.marks>=12)warnings.push("正文与主次字段的字号字重相同，核对阅读顺序");
  const heights=all.map(x=>x.metrics).filter(x=>m.rows>=3&&x.rows===m.rows&&x.medianRow).map(x=>x.medianRow);
  if(heights.length>1&&m.medianRow>1.7*Math.min(...heights))
    warnings.push("同条数下典型记录高度明显增加，核对新增信息价值与首屏密度");
  if(m.rows>0&&!m.complete)warnings.push("首屏没有完整记录，检查分区留白和操作位置");
  return {warnings,issues};
}
function review(pack,ballot={},options={}){
  const issues=[],warnings=[],results=[],base=options.base||process.cwd();
  let status="invalid",selected=null,sha256=null;
  try {
    ensure(intact(pack),"试排清单已变动，重新冻结截图");
    const {candidates,public:{shots}}=pack;
    if(modern(options))ensure(modern(pack),"新版计划不能回放旧版盲评代替十项验收");
    compare(candidates,pack.sampleHash,pack.minimum,pack);
    ensure(shots.length===candidates.length,"缺少匿名稿件");
    shots.forEach(({code,file},i)=>{
      const c=candidates[i];
      image(c,base);image(c,base,modern(pack)?path.join(pack.dir,file):file);
      const checks=check(c,candidates);
      results.push({code,id:c.id,...checks});
      warnings.push(...checks.warnings.map(w=>code+" · "+w));
    });
    if(modern(pack)){
      const aesthetic=require("./aesthetic-review");
      if(ballot?.fingerprint!=null)ensure(ballot.fingerprint===pack.fingerprint,"评审绑定了另一组稿件");
      const verdict=aesthetic.adjudicate(pack,ballot??{},results,base);
      const decision={ok:verdict.status==="accepted",selected,sha256,results,warnings,...verdict,
        fingerprint:pack.fingerprint,ballotHash:hash(ballot??{})};
      if(verdict.status==="revise")decision.findings=require("./refinement-loop").findings(decision,ballot.ballots);
      return {...decision,receipt:hash(decision)};
    }
    if(!text(ballot?.reviewer)){status="pending";throw Error("缺少独立读图结论")}
    ensure(ballot.reviewer.trim().toLowerCase()!==pack.author.trim().toLowerCase(),"作者不得替自己签发盲评");
    if(ballot.fingerprint!=null)ensure(ballot.fingerprint===pack.fingerprint,"评审对应的是另一组稿件");
    ensure(text(ballot.reason)&&ballot.reason.trim().length>=6,"需结合任务解释取舍或返工原因");
    ensure(shots.every(s=>text(ballot.notes?.[s.code])&&ballot.notes[s.code].trim().length>=4)&&
      distinct(shots.map(s=>ballot.notes[s.code].trim())),"每一稿都需独立的可定位读图意见");
    for(const entry of results){
      entry.note=ballot.notes[entry.code];
      if(ballot.scores!=null){
        const scores=ballot.scores[entry.code],axes=Object.keys(weights);
        ensure(axes.every(k=>Number.isInteger(scores?.[k])&&scores[k]>=1&&scores[k]<=5),"辅助评分需覆盖八个维度，逐项 1 到 5 分");
        entry.weighted=axes.reduce((n,k)=>n+scores[k]*weights[k],0)/5;
      }
    }
    const i=shots.findIndex(s=>s.code===ballot.pick);
    ensure(i!==-1||ballot.pick===null,"请选择实际稿件代号，全部不通过请明确 pick 为 null");
    if(i===-1){status="revise";issues.push("方案退回 · "+ballot.reason)}
    else {
      issues.push(...results[i].issues);
      if(issues.length)status="revise";
      else {
        selected=candidates[i].id;sha256=candidates[i].sha256;status="accepted";
      }
    }
  }catch(e){issues.push(e.message)}
  const decision={status,ok:status==="accepted",selected,sha256,results,issues,warnings,
    fingerprint:pack?.fingerprint,reviewer:ballot?.reviewer,reason:ballot?.reason};
  return {...decision,receipt:hash(decision)};
}

// Save both opinions and the original receipt. Verification replays the ballot
// against the original, the anonymized screenshots and the final rendered page.
function record(pack,ballot,options={}){
  const bound={...ballot,fingerprint:ballot?.fingerprint??pack.fingerprint};
  const result=review(pack,bound,options);
  return {pack,ballot:bound,receipt:result.receipt};
}
function scopeOf(pack){
  const c=pack.candidates[0];
  return JSON.stringify([pack.route,pack.region,pack.public.task,pack.sampleHash,pack.author,
    c.metrics.width,c.metrics.height,c.theme,c.fullPage,pack.reviewVersion,pack.state,pack.view,
    pack.public.reference,c.metrics.scrollX,c.metrics.scrollY]);
}
function history(rounds,options={}){
  const issues=[],reviews=[];
  let previous,invalid=false;
  if(!Array.isArray(rounds)||!rounds.length)return {ok:false,status:"pending",issues:["缺少独立截图评审"],reviews};
  const seen=new Set();
  for(const [i,record] of rounds.entries()){
    const {pack,ballot,receipt}=record||{};
    const result=review(pack,ballot,options);
    reviews.push(result);
    const note=msg=>issues.push("第 "+(i+1)+" 轮 · "+msg);
    const fail=msg=>{invalid=true;note(msg)};
    if(result.status==="invalid"){result.issues.forEach(fail);break}
    if((modern(pack)||result.status!=="pending")&&(result.receipt!==receipt||ballot?.fingerprint!==pack.fingerprint))
      fail("评审回执或绑定不符");
    if(modern(pack)){
      if(i===0&&pack.repair)fail("返工缺少上轮证据");
      if(i)require("./refinement-loop").validate(previous,result,pack).forEach(fail);
    }
    if(i&&scopeOf(rounds[0].pack)!==scopeOf(pack))fail("返工改变了任务、样本或对照条件");
    if(previous&&previous.status!=="revise")fail("此前方案已通过，改需求请另建对照");
    if(i&&pack.candidates.every(c=>seen.has(c.sha256)))fail("返工需要更新截图");
    if(i&&result.selected&&seen.has(result.sha256))fail("不可重选已退回的原稿");
    if(result.status==="pending"){
      if(i!==rounds.length-1)fail("待评期间不能新增轮次");
      result.issues.forEach(note);break;
    }
    pack.candidates.forEach(c=>seen.add(c.sha256));
    if(i===rounds.length-1)result.issues.forEach(note);
    previous=result;
  }
  const last=reviews.at(-1);
  const ok=!issues.length&&last?.ok===true;
  return {ok,status:invalid?"invalid":last?.status??"invalid",
    issues,reviews,selected:ok?last.selected:null,sha256:ok?last.sha256:null};
}
// Re-render only after an explicit rejection. Missing review, changed files or
// an invalid ballot must not start a loop that fabricates approvals.
async function iterate(options){
  if(modern(options))return require("./refinement-loop").iterate(options);
  const {render,read,limit=3,base=process.cwd()}=options;
  ensure(typeof render==="function"&&typeof read==="function"&&Number.isInteger(limit)&&limit>0,
    "请提供试排与独立读图回调和整数轮次上限");
  const rounds=[];
  let result;
  for(let n=1;n<=limit;n++){
    const pack=await render({round:n,previous:result?.reviews.at(-1)});
    const ballot=await read(structuredClone(pack.public));
    rounds.push(record(pack,ballot,{base}));
    result=history(rounds,{base});
    if(result.status!=="revise"||result.issues.length!==result.reviews.at(-1).issues.length)break;
  }
  return {...result,rounds};
}

const enabled=plan=>modern(plan)||plan.reviewVersion==="1.8.7"||plan.designReview===true;
const sameContext=(a,b)=>a?.route===b.route&&a.state===b.state&&a.width===b.width&&
  (a.theme??"light")===(b.theme??"light")&&(a.view??null)===(b.view??null);
function validatePlan(plan){
  if(!enabled(plan))return [];
  const issues=[],scenes=array(plan.designScenes),seen=new Set();
  if(plan.designScenes!=null&&!Array.isArray(plan.designScenes))issues.push("designScenes 需为数组");
  for(const s of scenes){
    const p=array(plan.pages).find(p=>p?.id===s?.route);
    const r=array(p?.regions).find(r=>r?.key===s?.region);
    if(!s||!p||r?.status!=="project"||!array(p.states).includes(s.state)||
      !array(p.widths??plan.widths).includes(s.width)||(r.state&&r.state!==s.state)){
      issues.push("视觉试排须对应真实定制区、路由、宽度与状态");continue;
    }
    const fail=msg=>issues.push(p.id+"/"+r.key+" · "+msg);
    if(!text(s.task)||!text(s.reference)||!signature.test(s.sampleHash))fail("需冻结读图任务、审美参照与样本摘要");
    if(!array(plan.customScenes).some(c=>sameContext(c,s)&&c.region===s.region&&!c.empty))
      fail("未关联同场景的非空定制区验收");
    const key=JSON.stringify([s.route,s.region,s.state,s.width,s.theme??"light",s.view??null]);
    if(seen.has(key))fail("重复的试排场景");
    seen.add(key);
  }
  for(const p of array(plan.pages))for(const r of array(p?.regions)){
    if(r?.status!=="project")continue;
    // A retained button is not a new layout. A project-owned work area,
    // primary region or table still needs an independently chosen composition.
    const core=!r.kind||["region","table","chart","form","dialog"].includes(r.kind)||
      r.primary===true||p.review?.main===r.selector;
    if(core&&!scenes.some(s=>s?.route===p.id&&s.region===r.key))
      issues.push(p.id+"/"+r.key+" · 主定制区缺少多稿试排 designScenes");
  }
  return issues;
}
function auditPlan(plan,rows,{base=process.cwd(),routes=plan.routes}={}){
  const issues=validatePlan(plan),results=[],warnings=[];
  if(issues.length)return {ok:false,status:"invalid",issues,results,warnings};
  for(const s of array(plan.designScenes)){
    if(!routes.includes(s.route))continue;
    const label=s.route+"/"+s.region+" · ";
    const fail=msg=>issues.push(label+msg);
    const result=history(s.rounds,{base,reviewVersion:plan.reviewVersion});
    results.push({route:s.route,region:s.region,width:s.width,...result});
    if(!result.ok){result.issues.forEach(fail);continue}
    for(const {pack} of s.rounds){
      const c=pack.candidates[0];
      if(pack.route!==s.route||pack.region!==s.region||pack.public.task!==s.task||
        pack.sampleHash!==s.sampleHash||c.metrics.width!==s.width||c.theme!==(s.theme??"light"))
        fail("试排与原任务、场景或冻结样本不符");
      if(modern(plan)&&(pack.public.reference!==s.reference||pack.state!==s.state||(pack.view??null)!==(s.view??null)))
        fail("试排参照、状态或视图与冻结计划不符");
      if(pack.candidates.length<3&&!text(s.twoDraftReason))fail("仅两稿需说明其他结构会损失的必要信息");
      if(pack.candidates.some(c=>c.sampleHash!==s.sampleHash))
        fail("各稿需分别传入实际渲染数据的冻结样本");
    }
    const chosen=result.reviews.at(-1).results.find(c=>c.id===result.selected);
    if(chosen.warnings.length){
      warnings.push(...chosen.warnings.map(w=>label+w));
      if(!text(s.disposition))fail("请复核选中稿的版面风险并记录处理依据 disposition");
    }
    const actual=rows.filter(row=>sameContext(row,s));
    if(!actual.some(row=>row.sha256===result.sha256))
      fail("交付页与选中稿截图不一致，请重新评审或恢复已选方案");
  }
  const status=!issues.length?(results.length?"accepted":"not-applicable"):results.find(r=>!r.ok)?.status??"invalid";
  return {ok:!issues.length,status,issues,warnings,results};
}
module.exports={capture,prepare,review,measure,weights,hash,record,history,iterate,enabled,validatePlan,auditPlan,
  compare,get aesthetic(){return require("./aesthetic-review")},get refinement(){return require("./refinement-loop")}};
