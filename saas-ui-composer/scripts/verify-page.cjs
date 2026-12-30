"use strict";
// A trusted local business script drives an isolated browser. It supplies
// business values, never verdicts for the browser or for other reviewers.
const fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url");
const {createHash}=require("node:crypto");
const {verifyOutcomes,assertion}=require("./verify-outcomes.cjs");
const assess=require("./page-evidence.js");
const {currentVersion}=require("./regional-match.js");
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const json=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+"\n",{flag:"wx"});
const phases=["selection","confirmation","submit","receipt","change","refresh","failure"];

function local(dir,file){
  const rel=path.relative(dir,file);
  return !path.isAbsolute(rel)&&!rel.split(path.sep).some(p=>p===".."||p==="node_modules");
}
// Follow only the walk's own CommonJS graph, including cycles and lazy requires.
function dependencies(entry,dirs){
  const files=new Set();
  function visit(mod){
    const f=mod?.filename;
    if(!f||files.has(f)||!dirs.some(dir=>local(dir,f)))return;
    files.add(f);
    mod.children.forEach(visit);
  }
  visit(entry);
  return files;
}

// Screens are measured before interaction, and again at the actual destination.
// Keep scrollable records outside the viewport legal. Only an explicit result
// assertion requires an element to be fully inside the current frame.
function surface(){
  const issues=[],roots=[document],visible=el=>el.getClientRects().length&&
    el.checkVisibility({opacityProperty:true,visibilityProperty:true});
  const main=document.querySelector("main")||document.body;
  if(!main?.innerText.trim()&&!main?.querySelector("canvas,svg,[data-orbit-item]"))issues.push({code:"blank-page"});
  if(document.documentElement.scrollWidth>innerWidth+1)issues.push({code:"page-overflow"});
  for(const root of roots){
    for(const el of root.querySelectorAll("*"))if(el.shadowRoot)roots.push(el.shadowRoot);
    for(const el of root.querySelectorAll('[data-o-number],[data-o-value="amount"]')){
      if(!visible(el)||!/\d/.test(el.innerText||""))continue;
      // Check digit runs. Smaller currency symbols and superscript units
      // can share a baseline even when their top edges differ.
      const range=document.createRange(),it=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      let top=-Infinity,bottom=Infinity;
      for(let n=it.nextNode();n;n=it.nextNode()){
        if(!/\d/.test(n.data)||!visible(n.parentElement))continue;
        for(const m of n.data.matchAll(/\d+/g)){
          range.setStart(n,m.index);range.setEnd(n,m.index+m[0].length);
          for(const r of range.getClientRects())if(r.width&&r.height){
            top=Math.max(top,r.top);bottom=Math.min(bottom,r.bottom);
          }
        }
      }
      if(bottom<=top)issues.push({code:"number-wrap",key:el.dataset.oValue||el.id});
    }
  }
  const q=typeof globalThis.OrbitCheck==="function"?globalThis.OrbitCheck({entry:true}):null;
  const version=globalThis.OrbitPagePlan?.intent?.productVersion;
  return {version,route:q?.product?.route,issues,blockers:q?.blockers,delivery:q?.delivery?.status,
    viewport:{width:innerWidth,height:innerHeight}};
}
function targets(steps){
  return steps.flatMap(({phase,checks})=>(checks||[]).map(c=>({
    phase,key:c.key,region:c.region||c.key,lines:c.lines,
    kind:Object.hasOwn(c,"count")?"count":Object.hasOwn(c,"text")?"text":"action",
    expected:c.count??c.enabled,assertion:assertion(c)
  })));
}
async function verifyPage({file,walk,stage,output,visual}){
  if(!file||!walk||!["first","retest"].includes(stage))
    throw Error("node verify-page.cjs app/index.html walk.cjs first|retest [output] [visual.json]");
  file=fs.realpathSync(file);walk=fs.realpathSync(walk);
  output=path.resolve(output||"walk-proof");
  const dirs=[path.dirname(file),path.dirname(walk)];
  for(const f of dependencies(require.cache[walk],dirs))delete require.cache[f];
  const spec=require(walk),{object,action}=spec,steps=spec.steps||[];
  const entry=require.cache[walk];
  const required=targets(steps),contract=hash(JSON.stringify({object,action,entry:spec.entry,
    views:steps.map(s=>[s.phase,s.viewport]),required}));
  const base=hash(file+"\n"+walk).slice(0,16);
  const root=path.join(output,base);
  fs.mkdirSync(root,{recursive:true});
  const folder=fs.mkdtempSync(path.join(root,stage+"-"));
  const sources=path.join(folder,"sources");
  fs.mkdirSync(sources);
  const first=path.join(root,"first.json"),previous=fs.existsSync(first)?JSON.parse(fs.readFileSync(first)):null;
  const frames=[],errors=[],missing=[],records=[],reports=[],files=new Map();
  const error=(code,e)=>errors.push({code,message:String(e?.message||e).slice(0,500)});
  const remember=f=>{
    const actual=fs.realpathSync(f);
    const bytes=fs.readFileSync(actual),digest=hash(bytes);
    if(files.has(f)){
      if(files.get(f)!==digest)error("changed-file",path.basename(f));
      return;
    }
    // Shared assets outside these roots keep their original digest only.
    // Never write through a relative manifest path (which may contain ../).
    if(dirs.some(dir=>local(dir,actual))){
      const copy=path.join(sources,digest);
      if(!fs.existsSync(copy))fs.writeFileSync(copy,bytes,{flag:"wx"});
    }
    files.set(f,digest);
  };
  const rememberWalk=()=>{
    for(const f of dependencies(entry,dirs))if(!files.has(f))remember(f);
  };
  remember(file);rememberWalk();
  const version=currentVersion;
  let chromium;
  try{chromium=require("playwright").chromium}
  catch{chromium=require("node:module").createRequire(walk)("playwright").chromium}
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||undefined,args:["--disable-gpu","--disable-background-networking"]
  });
  const page=await browser.newPage({viewport:{width:1440,height:900},locale:"zh-CN",serviceWorkers:"block"});
  page.setDefaultTimeout(4500);
  page.on("pageerror",e=>error("pageerror",e));
  page.on("requestfailed",r=>error("requestfailed",r.failure()?.errorText));
  page.on("requestfinished",r=>{
    if(r.url().startsWith("file:"))try{remember(require("node:url").fileURLToPath(r.url()))}catch(e){error("local-file",e)}
  });
  const trusted=[];
  await page.exposeFunction("__orbitEvent",(name,detail)=>{
    if(name==="contract")error("contract",detail);
    else if(assess.eventTypes.includes(name))trusted.push(name);
  });
  await page.addInitScript(eventTypes=>{
    window.addEventListener("orbit:contract-error",e=>window.__orbitEvent("contract",e.detail?.message));
    for(const k of eventTypes)window.addEventListener(k,e=>{
      if(e.isTrusted)window.__orbitEvent(k);
    },true);
  },assess.eventTypes);
  await page.route(/^https?:/,r=>r.abort());
  await page.routeWebSocket(/.*/,ws=>ws.close());
  async function capture(phase,checks){
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    await page.waitForTimeout(280);
    const source=String(frames.length).padStart(2,"0")+"-"+phase+".png";
    const frame=await page.evaluate(surface);
    const snapshot={source,phase,...frame};
    frames.push(snapshot);
    if(!Array.isArray(frame.blockers)||!frame.version)missing.push("runtime:"+phase);
    if(frame.version&&frame.version.replace(/^v/,"")!==version)error("runtime-version",frame.version);
    if(frame.delivery==="failed")error("delivery",phase);
    await page.screenshot({path:path.join(folder,source)});
    snapshot.digest=hash(fs.readFileSync(path.join(folder,source)));
    if(checks){
      const report=await verifyOutcomes(page,{version,source,object,action,scoped:true,checks});
      reports.push({...report,phase});
      return {source,status:report.status};
    }
  }
  try{
    await page.goto(pathToFileURL(file).href);
    await page.waitForTimeout(500);
    await capture("opening");
    for(const [width,height] of [[1280,620],[390,844]]){
      await page.setViewportSize({width,height});await capture("viewport-"+width);
    }
    await page.setViewportSize({width:1440,height:900});
    for(const step of steps){
      const {phase,checks,run}=step;
      if(!phases.includes(phase)||typeof run!=="function")throw Error("缺少有效步骤及操作");
      if(!checks?.length)missing.push("checks:"+phase);
      if(step.viewport)await page.setViewportSize(step.viewport);
      const n=trusted.length;
      if(phase==="refresh")await page.reload();
      const seen=await run(page);
      rememberWalk();
      const proof=await capture(phase,checks||[]);
      const events=trusted.slice(n);
      if(["submit","failure"].includes(phase)&&!events.length)missing.push("interaction:"+phase);
      records.push({...seen,phase,events,...proof,
        status:seen?.status==="failed"||seen?.passed===false?"failed":
          seen?.status&&seen.status!=="verified"?"unverified":proof.status});
    }
  }catch(e){
    error("journey",e);
    await page.screenshot({path:path.join(folder,"failure.png"),timeout:1800}).catch(()=>{});
  }finally{
    await browser.close();
    // Another walk in this process may share a helper with this one.
    for(const f of dependencies(entry,dirs))delete require.cache[f];
  }
  try{rememberWalk()}catch(e){error("local-file",e)}
  for(const f of files.keys())try{remember(f)}catch(e){error("changed-file",e)}
  const manifest=[...files].map(([f,digest])=>[path.relative(path.dirname(file),f),digest]).sort();
  const revision=hash(JSON.stringify(manifest)),source="frames.json";
  // The review is a separate receipt. Never include it in the digest of the
  // application or walk, and never accept a screenshot of another revision.
  let review;
  if(visual&&stage==="retest")try{
    review=JSON.parse(fs.readFileSync(visual));
    const picture=path.resolve(path.dirname(visual),review.source);
    const trail=JSON.parse(fs.readFileSync(path.join(path.dirname(picture),"frames.json")));
    if(trail.revision!==revision||review.revision!==revision||
       !trail.frames?.some(f=>f.source===path.basename(picture)&&f.digest===hash(fs.readFileSync(picture))))
      error("visual-source","实图或走查记录不属于本修订");
    review.source=path.relative(folder,picture);
  }catch(e){error("visual-source",e);review=undefined}
  const proof=ok=>({revision,source,status:ok?"verified":"unverified"});
  if(previous?previous.contract!==contract:stage==="retest")missing.push("first-or-contract");
  json(path.join(folder,source),{revision,manifest,stage,frames,errors,missing});
  const blockers=frames.flatMap(f=>[...(f.blockers||[]),...f.issues]).concat(errors);
  const checks={running:proof(frames.length>0),foundation:proof(!missing.length),
    responsive:proof(frames.length>=3&&!missing.length),interaction:proof(!missing.length&&trusted.length>0),
    outcomes:reports.map(r=>({...r,revision}))};
  const evidence={version,revision,object,action,checks,blockers,targets:required,
    requiredOutcomes:required.map(t=>t.key),steps:records.map(r=>({...r,revision})),
    visual:review,entry:spec.entry};
  if(missing.includes("first-or-contract"))checks.running=proof(false);
  const decision=assess(evidence);
  const result={stage,revision,contract,previous:previous?.revision,path:path.join(folder,"result.json"),
    decision,status:decision.levels.template,errors,missing,blockers};
  json(path.join(folder,"evidence.json"),evidence);
  json(result.path,result);
  if(stage==="first"&&!previous)json(first,{contract,revision,path:result.path});
  return result;
}
module.exports={verifyPage,surface};
if(require.main===module){
  const [file,walk,stage,output,visual]=process.argv.slice(2);
  verifyPage({file,walk,stage,output,visual}).then(result=>{
    console.log(JSON.stringify(result,null,2));
    if(result.status!=="verified")process.exitCode=1;
  }).catch(e=>{console.error(e.message);process.exitCode=1});
}
