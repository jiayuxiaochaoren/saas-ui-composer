"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(process.env.TEST_COMPOSER_DIR||path.join(__dirname,"../saas-ui-composer"));
const lib=file=>require(path.join(root,"scripts",file));
const engine=process.env.CHROMIUM_PATH,runner=path.join(root,"scripts/verify-page.cjs");
test("默认走查从首稿到复测运行浏览器并串联结果",()=>{
  const skill=fs.readFileSync(path.join(root,"SKILL.md"),"utf8");
  assert.match(skill,/verify-page\.cjs/);assert.ok(fs.existsSync(runner));
});
test("表格高度有可查边界，错误指向挂载点，重挂失败保留原内容，高内容自然撑开",{skip:!engine},async t=>{
  const b=await require("playwright").chromium.launch({executablePath:engine,args:["--disable-gpu"]});
  t.after(()=>b.close());const p=await b.newPage();
  await p.setContent('<div id="mount" data-o-region="list"></div>');await p.addScriptTag({content:lib("offline-controls.cjs")(["ui-table"])});
  const r=await p.evaluate(()=>{
    const host=document.querySelector("#mount"),props={rows:[{id:"A",title:"主标题"}],columns:[{key:"title",label:"标题",renderHTML:()=>"第一行<br>第二行<br>第三行"}]};
    const mount=height=>OrbitUI.mount("ui-table",host,{...props,appearance:{controlHeight:height}});
    const row=()=>host.firstElementChild?.shadowRoot?.querySelector('tbody tr');
    const messages=[],heights=[],kept=[];
    for(const [ok,bad] of [[32,54],[52,68],[40,31]]){
      const part=mount(ok);const old=row();heights.push(old.getBoundingClientRect().height);
      for(const fn of [()=>part.update({appearance:{controlHeight:bad}}),()=>mount(bad)]){
        try{fn()}catch(e){messages.push(e.message)}
        kept.push(old===row());
      }
    }
    return {messages,heights,kept,limits:OrbitUI.appearanceSizes?.controlHeight}
  });
  assert.equal(r.messages.length,6);
  for(const msg of r.messages){assert.match(msg,/ui-table/);assert.match(msg,/#mount/);assert.match(msg,/appearance.controlHeight.*32–52/)}
  assert.deepEqual(r.limits,[32,52]);assert.ok(r.heights.every(h=>h>52));assert.ok(r.kept.every(Boolean));
});
test("静止指针落在重绘后的趋势点不预览，主动移动与键盘仍预览",{skip:!engine},async t=>{
  const b=await require("playwright").chromium.launch({executablePath:engine,args:["--disable-gpu"]});
  t.after(()=>b.close());const p=await b.newPage();await p.setContent('<div id="chart" style="width:600px"></div>');
  await p.addScriptTag({content:lib("offline-controls.cjs")(["ui-trend"])});
  await p.evaluate(()=>{globalThis.plot=OrbitUI.mount("ui-trend",document.querySelector("#chart"),{placement:"inline",selectedId:1,
    days:[{id:1,label:"一"},{id:2,label:"二"}],metrics:[{title:"小时",values:[8,9],value:17}]})});
  const buttons=p.locator('.points button'),point=buttons.last(),tip=point.locator('.day-tip');
  await point.hover();await tip.waitFor({timeout:1300});const box=await point.boundingBox();
  await p.evaluate(()=>plot.update({selectedId:1}));await p.waitForTimeout(250);
  assert.equal(await tip.isVisible(),false);assert.equal(await point.getAttribute('data-preview'),null);
  await p.mouse.move(box.x+box.width/2+4,box.y+box.height/2);
  await tip.waitFor({timeout:1300});await p.mouse.move(1,1);
  await buttons.first().focus();await p.keyboard.press("ArrowRight");
  await tip.waitFor({timeout:1300});assert.equal(await buttons.first().getAttribute('aria-current'),'true');
  await p.keyboard.press('Tab');assert.equal(await point.getAttribute('data-preview'),null);
});
test("默认走查保留首稿脚本错误和实测缺口，复测不能跳过业务步骤",{skip:!engine},async t=>{
  const {verifyPage}=require(runner);
  const dir=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"product-run-"));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const file=path.join(dir,"index.html"),walk=path.join(dir,"walk.cjs");
  const version=lib("regional-match.js").currentVersion;
  const html='<main data-o-region="panel" data-o-object="a" data-o-action="set"><strong>状态</strong></main>'+
    '<script>window.OrbitPagePlan={intent:{productVersion:"'+version+'"}};window.OrbitCheck=()=>({blockers:[],product:{route:"home"}})</script>';
  fs.writeFileSync(walk,'module.exports={object:"a",action:"set",steps:[{phase:"selection",checks:[{region:"panel",key:"read",locator:"strong",text:"状态"}],run:async()=>({object:"a",action:"set",state:"初始"})}]}');
  fs.writeFileSync(path.join(dir,"controls.js"),lib("offline-controls.cjs")(["ui-table"]));
  fs.writeFileSync(file,html+'<script>const top=0</script><section id="list"></section>'+
    '<script src="controls.js"></script><script>try{OrbitUI.mount("ui-table",document.querySelector("#list"),{appearance:{controlHeight:54}})}catch{}</script>');
  const call=stage=>verifyPage({file,walk,stage,output:dir});
  const one=await call("first");assert.equal(one.status,"failed");
  assert.ok(one.errors.some(e=>e.code==="pageerror"));
  assert.ok(one.errors.some(e=>e.code==="contract"&&e.message.includes("#list")));
  fs.writeFileSync(file,html);const two=await call("retest");
  assert.equal(two.status,"unverified");assert.equal(two.decision.checks.outcomes,"verified");
  assert.equal(two.decision.checks.submit,"unverified");
  assert.notEqual(two.revision,one.revision);assert.equal(two.previous,one.revision);
  assert.equal(JSON.parse(fs.readFileSync(one.path)).status,"failed");
  fs.writeFileSync(file,html.replace('data-o-object="a"','data-o-object="b"'));const three=await call("retest");
  assert.equal(three.status,"failed");assert.equal(three.decision.checks.outcomes,"failed");
});


test("同修订实图与完整实点可通过模板，不能自动发布，也不能改换复测目标",{skip:!engine},async t=>{
  const {verifyPage}=require(runner),assess=lib("page-evidence.js");
  const dir=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"walk-ok-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const file=path.join(dir,"index.html"),walk=path.join(dir,"walk.cjs"),visual=path.join(dir,"review.json");
  const version=lib("regional-match.js").currentVersion;
  // Compile the page variables and real browser inspector from the same local brief.
  const {css,plan:{page}}=lib("design.js").design({version,goal:"核对当前状态",access:"local",
    scopes:{记录:{id:"panel",fields:{state:"状态"}}}},{});
  const body=lib("page-plan.js").bundle(page);
  assert.ok(body.includes("scripts/verify-page.cjs"));
  fs.writeFileSync(path.join(dir,"page.js"),body);
  const html=`<style>${css}</style><main style="padding:16px;min-height:160px" data-o-region="panel" data-o-object="A" data-o-action="save">
    <button id="select">选择</button><button id="ask">确认</button><button id="commit">提交</button>
    <output data-o-value="state"></output><button id="reject">重试</button></main>
    <script src="page.js"></script><script>
    const area=document.querySelector("main"),node=document.querySelector("output");
    node.textContent=localStorage.record||"未处理";
    document.querySelector("#select").onclick=()=>node.textContent="当前记录";
    document.querySelector("#ask").onclick=()=>{
      window.visit={instance:"confirm",generation:1};node.textContent="确认变更"};
    document.querySelector("#commit").onclick=()=>{
      window.sent={...visit,ids:[area.dataset.oObject],action:area.dataset.oAction};
      localStorage.record="已保存";node.textContent=localStorage.record};
    document.querySelector("#reject").onclick=()=>node.textContent="请勿重复提交";
    </script>`;
  const script=`module.exports={object:"A",action:"save",steps:[
    ["selection","当前记录","#select"],["confirmation","确认变更","#ask"],
    ["submit","已保存","#commit"],["receipt","已保存"],["change","已保存"],
    ["refresh","已保存"],["failure","请勿重复提交","#reject"]
  ].map(([phase,text,button])=>({phase,checks:[{region:"panel",key:phase,locator:"output",text}],
    run:async p=>{
      const before=await p.evaluate(()=>localStorage.record);
      if(button)await p.locator(button).click();
      return p.evaluate(({phase,before})=>{
        const {oObject:object,oAction:action}=document.querySelector("main").dataset;
        const state=localStorage.record||"未处理";
        return {object,action,state,origin:window.sent||window.visit,
          visible:document.querySelector("output").checkVisibility(),before,after:state,
          recovered:!document.querySelector("#select").disabled};
      },{phase,before})
    }}))}`;
  fs.writeFileSync(file,html);fs.writeFileSync(walk,script);
  const call=stage=>verifyPage({file,walk,stage,output:dir,visual:stage==="retest"?visual:undefined});
  const first=await call("first");assert.equal(first.status,"unverified");
  assert.equal(first.decision.checks.outcomes,"verified",JSON.stringify(first));
  const source=path.join(path.dirname(first.path),"00-opening.png");
  const review={revision:first.revision,source,status:"verified",reviewer:"fixture",
    findings:{first:"未处理",support:"当前状态",next:"选择"}};
  fs.writeFileSync(visual,JSON.stringify(review));
  const second=await call("retest");
  assert.deepEqual(second.decision.levels,{basic:"verified",template:"verified",release:"unverified"},JSON.stringify(second));
  const evidence=JSON.parse(fs.readFileSync(path.join(path.dirname(second.path),"evidence.json")));
  for(const mutate of [v=>v.checks.outcomes[0].phase="change",v=>v.steps[0].source="other",
    v=>v.checks.outcomes[2].samples[0].assertion="other",v=>v.checks.outcomes.pop(),
    v=>v.steps[2].origin.action="other",v=>v.targets=null,v=>delete v.targets]){
    const copy=structuredClone(evidence);mutate(copy);assert.notEqual(assess(copy).levels.template,"verified");
  }
  for(const old of ["当前记录","save"]){
    for(const [f,s] of [[file,html],[walk,script]])fs.writeFileSync(f,s.replaceAll(old,"other"));
    const changed=await call("retest");
    assert.ok(changed.missing.includes("first-or-contract"));
    assert.ok(changed.errors.some(e=>e.code==="visual-source"));
    assert.notEqual(changed.status,"verified");
  }
});
test("金额分行与矮屏截断实测，保留正常和滚动可达对照",{skip:!engine},async t=>{
  const {surface}=require(runner),{verifyOutcomes}=lib("verify-outcomes.cjs");
  const b=await require("playwright").chromium.launch({executablePath:engine,args:["--disable-gpu"]});
  t.after(()=>b.close());const p=await b.newPage({viewport:{width:1280,height:620}});
  await p.setContent('<main style="height:900px"><span data-o-value="amount">1,000<br>.50</span><button style="position:absolute;top:600px;height:40px">继续</button></main>');
  const read=()=>p.evaluate(surface),act=()=>verifyOutcomes(p,{checks:[{key:"next",locator:"button",action:true}]});
  assert.ok((await read()).issues.some(e=>e.code==="number-wrap"));
  assert.equal((await act()).status,"failed");
  await p.locator("span").evaluate(x=>x.innerHTML="<small>¥</small>1,000.50");
  await p.locator("button").scrollIntoViewIfNeeded();
  assert.deepEqual((await read()).issues,[]);assert.equal((await act()).status,"verified");
});
