"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const blind=require("../saas-ui-composer/scripts/blind-review");
const {weights,staticAxes,staticScore,benchmark,captureTrial}=blind.aesthetic;
const revision={reviewVersion:"1.8.8"};
const sample=[3,14,0,22];
const scene={route:"compare",region:"objects",state:"ready",theme:"light",width:960,
  reference:"相邻区域的数字末位和操作区",task:"找出偏差最大的对象并查看详情",sampleHash:blind.hash(sample)};
const staticMarks=n=>Object.fromEntries(staticAxes.map(k=>[k,weights[k]-n]));
test("188 静态量表禁止推测动态得分，总分不因漏项重新配权",()=>{
  assert.equal(Object.values(weights).reduce((a,b)=>a+b,0),100);
  assert.equal(Object.keys(weights).length,10);
  assert.equal(staticScore(staticMarks(0)).points,85);
  assert.equal(staticScore(staticMarks(0)).percent,100);
  assert.deepEqual(staticScore(staticMarks(0)).untested,["interaction","responsive"]);
  assert.equal(staticScore(weights).status,"invalid");
  for(const value of [-1,16,NaN,"13",Infinity])assert.equal(staticScore({...staticMarks(0),hierarchy:value}).status,"invalid");
  const missing=staticScore({...staticMarks(0),task:null});
  assert.equal(missing.points,null);assert.equal(missing.status,"pending");
  assert.deepEqual(missing.missing,["task"]);
  assert(blind.enabled({...revision,designReview:false}));
  assert(!blind.history([],revision).ok);
});
test("188 五级基准保持相同对象，校准同时检查错序、漏报、误报和泛化缺陷",()=>{
  const answers=benchmark.levels.map(({level,defects})=>({level,defects,percent:level*16+16}));
  assert(benchmark.calibrate(answers).ok);
  assert(!benchmark.calibrate(answers.slice(1)).ok);
  assert(!benchmark.calibrate(answers.map(a=>({...a,percent:100}))).ok);
  assert(!benchmark.calibrate(answers.map(a=>({...a,defects:[]}))).ok);
  assert(!benchmark.calibrate(answers.map(a=>({...a,defects:Object.keys(benchmark.defects)}))).ok);
  const clean=benchmark.render();
  for(const defect of Object.keys(benchmark.defects)){
    const broken=benchmark.render(5,{defects:[defect]});
    assert.notEqual(broken,clean);
    for(const key of clean.match(/K-\d+/g))assert(broken.includes(key));
  }
  assert.throws(()=>benchmark.render(6));assert.throws(()=>benchmark.render(1,{defects:["bogus"]}));
});
test("188 返工必须定位到原问题、修复和复测，不能另挑无关稿",()=>{
  const previous={status:"revise",receipt:"frozen",findings:[{id:"A-1",draft:"old"}]};
  const current={ok:true,selected:"new",results:[{id:"new"},{id:"other"}]};
  const repair={receipt:"frozen",from:"old",to:"new",
    fixes:[{finding:"A-1",change:"将读数改为等宽数字",verification:"逐行重测末位横坐标"}]};
  const validate=patch=>blind.refinement.validate(previous,current,{repair:{...repair,...patch}});
  assert.deepEqual(validate({}),[]);
  for(const patch of [{from:"other"},{to:"other"},{receipt:"else"},{fixes:[]}])assert(validate(patch).length);
});

const browser={skip:process.env.DELIVERY_BROWSER!=="1"&&!process.env.ORBIT_BROWSER};
// Fictional readers and calibration answers are protocol fixtures only.
async function fixture(t){
  const engine=process.env.ORBIT_BROWSER||process.env.ENGINE||"chromium";
  const b=await require("playwright")[engine].launch({executablePath:process.env[(engine).toUpperCase()+"_PATH"]});
  t.after(()=>b.close());
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"aesthetic-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const page=await b.newPage({viewport:{width:scene.width,height:720}});
  const bank=await benchmark.capture(page,{dir:path.join(dir,"bank")});
  const trials={};
  const capture=async(id,variant=id)=>{
    await page.setContent(`<!doctype html><html><style>
      *{box-sizing:border-box}body{margin:0;color:#23344a;font:14px/1.5 system-ui}main{padding:16px}
      section{padding:12px;display:grid;grid-template-columns:2fr 1fr 1fr;border-top:1px solid #abb}
      button{min-height:36px} .cards article{display:grid;grid-template-columns:repeat(2,1fr)}
      .cards section{grid-template-columns:1fr;gap:12px}
      .rail article{display:flex;gap:6px}.rail section{flex:1;grid-template-columns:1fr;gap:32px}
      .fixed section{grid-template-columns:1fr 1fr 1fr}.fixed strong{text-align:right;padding-right:16px}
      .tweak section{padding:13px;background:#def}
      @media(max-width:600px){.rail article,.cards article{display:block} .rail section{gap:0}}
      </style><main class="${variant}"><h2>偏差核对</h2><article>
      ${sample.map((v,i)=>`<section><span>对象 ${i}</span><strong>${v}</strong><button id="b${i}"
         onclick="document.querySelector('output').textContent='详情 ${i}'">查看</button></section>`).join("")}
      </article><output></output></main></html>`);
    const c=await blind.capture(page,{id,structure:id,rows:"section",sample,file:path.join(dir,id+".png")});
    trials[id]=await captureTrial(page,{candidate:c,target:"#b0",feedback:"output",expected:"详情 0",
      restore:async p=>p.locator("output").evaluate(el=>el.textContent=""),dir:path.join(dir,id),rows:"section"});
    assert.deepEqual(trials[id].checks,{hit:true,focus:true,result:true,recovery:true});
    return c;
  };
  const cs=[];
  for(const id of ["line","cards","rail"])cs.push(await capture(id));
  const prepare=(name,patch={})=>blind.prepare({...revision,...scene,sample,author:"maker",trials:structuredClone(trials),
    dir:path.join(dir,name),candidates:cs,...patch});
  const ballot=(pack,person,{pick="line",deduct=1}={})=>{
    const reply={reviewer:person,id:bank.public.id,answers:bank.key.map(({code,level})=>({
      code,percent:level*16+16,defects:benchmark.levels[level-1].defects}))};
    const scores={},notes={};
    pack.public.shots.forEach(({code},i)=>{
      scores[code]=staticMarks(pack.candidates[i].id===pick?deduct:2);
      notes[code]=Object.fromEntries(staticAxes.map(k=>[k,person+" 在 "+code+" 核对 "+k+" 位置与层次"]));
    });
    return {id:pack.public.id,reviewer:person,calibration:{pack:bank,reply},scores,notes,
      pick:pick===null?null:pack.public.shots[pack.candidates.findIndex(c=>c.id===pick)].code,
      reason:"读数和对象能沿同一条轴线核对"};
  };
  const bundle=(pack,options,count=2)=>({ballots:["one","two","third"].slice(0,count).map(p=>ballot(pack,p,options))});
  return {cs,dir,page,prepare,ballot,bundle,capture,bank,trials};
}
test("188 盲评从真实图、操作与窄屏复测到交付，拒绝单人、旧稿回执、低分选稿和截图偷换",browser,async t=>{
  const {cs,prepare,bundle,capture,bank}=await fixture(t);
  const pack=JSON.parse(JSON.stringify(prepare("frozen")));
  assert(!JSON.stringify(pack.public).includes("maker"));
  assert(pack.public.shots.every(s=>/^[A-C]\.png$/.test(s.file)));
  const empty=blind.review(pack);
  assert.equal(empty.status,"pending");assert.deepEqual(empty.statistics.ranked,[]);
  assert(empty.results.every(r=>r.total===null));
  const input=bundle(pack),ok=blind.review(pack,input);
  assert(ok.ok,ok.issues.join());assert.equal(ok.total,92);assert.equal(ok.selected,"line");
  assert.equal(blind.review(pack,bundle(pack,{deduct:1.5})).total,88);
  assert.equal(blind.review(pack,bundle(pack,{deduct:1.51})).status,"revise");
  assert.equal(blind.review(pack,bundle(pack,{},3)).status,"invalid");
  const round=blind.record(pack,input);
  const plan={...revision,routes:[scene.route],widths:[scene.width],pages:[{id:scene.route,
    states:[scene.state],regions:[{key:scene.region,status:"project"}]}],customScenes:[scene],
    designScenes:[{...scene,disposition:"已核对并保留相邻信息",rounds:[round]}]};
  const rows=[{...scene,sha256:cs[0].sha256}];
  assert(blind.auditPlan(plan,rows).ok);
  assert(!blind.auditPlan(plan,[{...rows[0],sha256:cs[1].sha256}]).ok);
  assert(!blind.history([{...round,receipt:"wrong"}]).ok);
  assert.equal(blind.review(pack,bundle(pack,{},1)).status,"pending");
  assert.equal(blind.review(pack,{ballots:[input.ballots[0],input.ballots[0]]}).status,"invalid");
  const code=input.ballots[0].pick;
  for(const mutation of [b=>b.reviewer=" MAkER ",b=>b.id="other",b=>b.scores[code].interaction=8,
    b=>delete b.notes[code].spacing,b=>b.pick=code==="A"?"B":"A",b=>b.calibration.reply.answers.pop()]){
    const copy=structuredClone(input);mutation(copy.ballots[0]);
    assert.equal(blind.review(pack,copy).status,"invalid");
  }
  const untested=prepare("missing",{trials:{}});
  const pending=blind.review(untested,bundle(untested));
  assert.equal(pending.status,"pending");assert(pending.results.every(r=>r.total===null));
  const mismatched=structuredClone(pack.trials);
  mismatched.line=mismatched.cards;
  assert.equal(blind.review(untested,{...bundle(untested),trials:mismatched}).status,"invalid");
  assert(blind.review(untested,{...bundle(untested),trials:pack.trials}).ok);
  const near=await capture("tweak");
  assert.throws(()=>prepare("near",{candidates:[cs[0],cs[1],near]}),/过近|重复/);
  const old=prepare("old",{reviewVersion:"1.8.7"});
  assert.match(blind.review(old,{},revision).issues.join(),/旧版/);
  fs.appendFileSync(path.join(bank.dir,"A.png"),"tampered");
  assert(!blind.history([round]).ok);
});
test("188 缺席与异常回调保留原包，分歧需第三评，95 分需复核，关键低分不可补偿",browser,async t=>{
  const {prepare,ballot,bundle}=await fixture(t),pack=prepare("tie");
  const initial=await blind.iterate({...revision,render:()=>pack,readers:[()=>ballot(pack,"one"),()=>{throw Error("offline")}]});
  assert.equal(initial.status,"pending");assert.equal(initial.rounds.length,1);assert.equal(initial.errors.length,1);
  assert.equal(blind.history([{...initial.rounds[0],receipt:"changed"}]).status,"invalid");
  assert.equal(blind.history([...initial.rounds,...initial.rounds]).status,"invalid");
  const tie=await blind.iterate({...revision,rounds:initial.rounds,readers:[()=>ballot(pack,"two",{pick:"cards"})]});
  assert.equal(tie.status,"pending");assert.equal(tie.reviews[0].statistics.required,3);
  const done=await blind.iterate({...revision,rounds:tie.rounds,readers:[()=>ballot(pack,"three")]});
  assert(done.ok,done.issues.join());assert.equal(done.rounds.length,1);
  assert.equal(blind.review(pack,bundle(pack,{deduct:0})).status,"pending");
  const premium=blind.review(pack,bundle(pack,{deduct:0},3));
  assert.equal(premium.tier,"premium");assert.equal(premium.total,100);
  const low=bundle(pack,{deduct:0});
  for(const b of low.ballots){b.scores[b.pick].hierarchy=11;b.pick=null}
  const failure=blind.review(pack,low);
  assert.equal(failure.status,"revise");assert.match(failure.issues.join(),/hierarchy/);
});
test("188 按上轮证据修复后重新匿名评审，重用失败画面或跳过验证不通过",browser,async t=>{
  const {prepare,cs,bundle,capture}=await fixture(t),first=prepare("first");
  const failed=blind.record(first,bundle(first,{pick:null}));
  const verdict=blind.history([failed]).reviews[0];
  assert.equal(verdict.status,"revise");
  const fixed=await capture("fixed");
  const repair={from:"line",to:"fixed",receipt:verdict.receipt,
    fixes:verdict.findings.filter(f=>f.draft==="line").map(f=>({finding:f.id,
      change:"改用共同列轴和数字右对齐",verification:"重测各行数字末位与按钮边界"}))};
  const options={repair,candidates:[fixed,...cs.slice(1)]};
  const second=prepare("second",options);
  const accepted=blind.record(second,bundle(second,{pick:"fixed"}));
  const done=blind.history([failed,accepted]);
  assert(done.ok,done.issues.join());
  assert(!blind.history([accepted]).ok);
  const missing=prepare("incomplete",{...options,repair:{...repair,fixes:[]}});
  assert(!blind.history([failed,blind.record(missing,bundle(missing,{pick:"fixed"}))]).ok);
});
