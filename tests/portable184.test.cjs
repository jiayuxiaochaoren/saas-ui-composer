"use strict";
const {test,before}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), os=require("node:os");
const {addTo,match}=require("../saas-ui-composer/scripts/library.js");
const {inspectOriginals}=require("../saas-ui-composer/scripts/original-probe.js");
const base=path.resolve(__dirname,"../saas-ui-composer/components");
const cards=["card-solid","card-cutout","card-glow","card-texture","card-gradient","card-integrated"];
const ids=[...cards,"widgets","res-cards"];
const packs={};
before(async()=>{
  for(const group of ["cards","panels","resources"]) packs[group]=await import(path.join(base,"original",group+".mjs"));
});
const esc=v=>String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
function render(id,content,extra={}) {
  const group=id==="widgets"?"panels":id==="res-cards"?"resources":"cards";
  const kit=packs[group].create({originalProps:{content,...extra},originalEmit:()=>{},esc,Scene:{escape:esc,icon:()=>""}});
  return kit.renderItem(id);
}
const series=[{label:"第 1 批",value:0},{label:"第 2 批",value:19.5}];
const view={id:"detail",label:"查看详情",readOnly:true};
const command={id:"submit",label:"申请复核",authorized:true};
test("184 六种指标原件按明确读数渲染，不带调度灯具、账务或时间假设",()=>{
  const skins=["dsx-face","dc-skin","--power","dsx-foil","dsx-bars","dsx-chart"];
  for(const [i,id] of cards.entries()){
    const model={label:"博物馆 · 本期借展",value:0,unit:"件",note:"<库内>",...(i>=4?{series}:{})};
    const html=render(id,model);
    assert.ok(html.includes(skins[i]));
    assert.match(html,/<strong>0<\/strong>/);
    assert.match(html,/&lt;库内>/);
    assert.doesNotMatch(html,/待分派|月台|入库|运输|物流|空闲车辆|本周|账单|¥|<button|NaN|undefined/);
    if(i>=4)assert.match(html,/第 1 批 0、第 2 批 19.5/);
    assert.throws(()=>render(id,null),TypeError);
    assert.throws(()=>render(id,{}),TypeError);
  }
  assert.equal((render("card-cutout",{label:"馆藏",value:3,capacity:6}).match(/data-free/g)||[]).length,3);
  assert.throws(()=>render("card-glow",{label:"馆藏",value:8,capacity:5}),RangeError);
  for(const id of cards.slice(-2)) {
    for(const invalid of [[],[1,2],[{label:"x",value:-1}],Array(32).fill(series[0])])
      assert.throws(()=>render(id,{label:"试验",value:0,series:invalid}),TypeError);
  }
});
test("184 分组不截断，权限、行键、操作和空态以宿主为准",()=>{
  const rows=Array.from({length:12},(_,i)=>({id:i,label:"设备"+i,value:i,status:"待抽查"}));
  rows[1].action={...command,authorized:false};
  rows[2].action=command;
  rows[3].action=view;
  rows[4].visible=false;
  const c={groups:[{id:0,label:"实验室",rows},{id:1,label:"受限部门",authorized:false}]};
  const html=render("widgets",c);
  assert.match(html,/设备11/);
  assert.doesNotMatch(html,/设备4|受限部门|回款|商机/);
  assert.equal((html.match(/<button/g)||[]).length,2);
  assert.doesNotMatch(render("widgets",c,{readOnly:true}),/申请复核/);
  assert.match(render("widgets",c,{readOnly:true}),/查看详情/);
  assert.match(render("widgets",{groups:[{id:0,label:"部门",rows:[],empty:"无需抽查"}]}),/无需抽查/);
  assert.throws(()=>render("widgets",{groups:[{id:0,label:"部门",rows:[rows[0],rows[0]]}]}),TypeError);
  assert.equal(render("widgets",c,{authorized:false}),"");
});
test("184 图册接收独立图片和真实分格图，校验坐标、权限与对象键",()=>{
  const row={id:0,label:"样品",picture:"/specimen.jpg",action:view,fields:[{label:"来源",value:"甲仓"}]};
  const html=render("res-cards",{rows:[row,{id:1,label:"受限",authorized:false}]},{readOnly:true});
  assert.match(html,/specimen\.jpg/);
  assert.match(html,/甲仓/);
  assert.doesNotMatch(html,/受限|号楼|房间|在住|待清洁|床位/);
  assert.match(render("res-cards",{rows:[{...row,picture:{src:"img.jpg",column:2,row:1,columns:3,rows:3}}]}),/left:-200%;top:-100%/);
  for(const picture of [null,"", "java\nscript:x","javascript:a","data:text/html,x",{src:"x",column:2,row:1,columns:2,rows:3}])
    assert.throws(()=>render("res-cards",{rows:[{...row,picture}]}),/图片/);
  assert.throws(()=>render("res-cards",{rows:[row,{...row,id:"0"}]}),TypeError);
  assert.match(render("res-cards",{rows:[],empty:"无样品"}),/无样品/);
});
if(process.env.ORBIT_BROWSER)test("184 浏览器实测可迁移原件，真实宿主导出、跨行业数据、交互和响应式图片",async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"portable184-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  addTo(ids,dir);
  const browser=await require("playwright")[process.env.ORBIT_BROWSER].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1914,height:950},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  page.on("console",msg=>{if(msg.type()==="error") errors.push(msg.text());});
  await page.route("**/*",r=>{
    const file=new URL(r.request().url()).pathname.slice(1);
    if(!file)return r.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><style>body{background:#f4f5fa;font-family:system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px}aside,footer{margin-top:20px}</style><main></main><aside></aside><footer></footer>'});
    if(file==="tiles.svg")return r.fulfill({contentType:"image/svg+xml",path:path.join(__dirname,"fixtures",file)});
    if(!/^(original\/)?[\w-]+\.mjs$/.test(file))return r.abort();
    return r.fulfill({contentType:"text/javascript",path:path.join(dir,file)});
  });
  await page.goto("http://portable.invalid/");
  await page.evaluate(async ({cards,view,command})=>{
    const {mount}=await import("/index.mjs");
    window.calls=[];
    const onEvent=(type,detail)=>calls.push({type,detail});
    window.models=cards.map((id,i)=>{
      const host=document.createElement("div");
      document.querySelector("main").append(host);
      const content={id:0,label:"本期借阅",value:38,unit:"册",note:"少儿馆 · 本月",action:view};
      if([1,2].includes(i))content.capacity=80;
      if(i>=4)content.series=[8,20,1,21,2,5,38].map((value,j)=>({label:"批次"+(j+1),value}));
      return mount(id,host,{content,readOnly:true,onEvent,theme:"violet"});
    });
    const rows=[{id:0,label:"温控箱",description:"监控室",value:"0 °C",status:"待复核",action:view},
      {id:"z",label:"温度计",description:"库房",status:"待抽查",action:command}];
    window.list=mount("widgets",document.querySelector("aside"),{content:{groups:[{id:1,label:"仪器管理",rows}]},onEvent});
    const labels=Array.from({length:9},(_,i)=>"几何样本 "+(i+1));
    window.data={rows:labels.map((label,i)=>({id:1001+i,label,
      description:i===4?"样本批号 005 · 暖橙色":"样本批号 "+(i+1),
      picture:{src:"/tiles.svg",column:i%3,row:Math.floor(i/3),columns:3,rows:3},
      status:"已登记",action:view}))};
    window.gallery=mount("res-cards",document.querySelector("footer"),{content:data,readOnly:true,onEvent,theme:"violet"});
  },{cards,view,command});
  await page.locator("#card-cutout button").click();
  await page.locator("aside button").first().click();
  await page.locator("aside button").last().click();
  const picture=await page.locator(".rk-picture").first().boundingBox();
  await page.mouse.click(picture.x+picture.width/2,picture.y+picture.height/2);
  assert.deepEqual(await page.evaluate(()=>calls),[
    {type:"navigate",detail:{id:"detail",value:0}},
    {type:"navigate",detail:{id:"detail",group:1,value:0}},
    {type:"request",detail:{id:"submit",group:1,value:"z"}},
    {type:"navigate",detail:{id:"detail",value:1001}}]);
  const sizes=[];
  for(const [width,columns] of [[1914,5],[1040,3],[386,1]]){
    await page.setViewportSize({width,height:900});
    await page.waitForFunction(count=>{
      const cards=[...gallery.root.querySelectorAll(".rk-object")];
      return cards.filter(c=>c.offsetTop===cards[0].offsetTop).length===count;
    },columns,{timeout:2500});
    const size=await page.evaluate(async()=>{
      await Promise.all(Array.from(gallery.root.querySelectorAll("img"),i=>i.decode()));
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const photos=[...gallery.root.querySelectorAll(".rk-picture")];
      return {count:photos.length,firstRow:photos.filter(p=>p.offsetTop===photos[0].offsetTop && p.parentNode.offsetTop===photos[0].parentNode.offsetTop).length,
        size:photos[0].clientWidth,
        overflow:[...models,list,gallery].some(m=>m.root.querySelector(".original-root").scrollWidth>m.root.host.clientWidth+2)};
    });
    if(process.env.PORTABLE_SHOTS)await page.screenshot({path:path.join(process.env.PORTABLE_SHOTS,"portable-"+width+".png"),fullPage:true});
    const probes=await page.evaluate(inspectOriginals);
    assert.deepEqual(probes.flatMap(p=>p.issues),[]);
    assert.equal(size.count,9);
    assert.equal(size.overflow,false,JSON.stringify({width,size}));
    sizes.push(size);
  }
  assert.deepEqual(sizes.map(s=>s.firstRow),[5,3,1]);
  assert.ok(sizes[0].size>sizes[1].size && sizes[1].size>200);
  assert.deepEqual(await page.evaluate(()=>{
    const stale=list.root.querySelector("button");
    list.update({readOnly:true});
    stale.click();
    const n=list.root.querySelectorAll("button").length;
    gallery.update({content:{rows:[{...data.rows[0],disabled:true},{...data.rows[1],visible:false}]}});
    const disabled=gallery.root.querySelector("button");
    disabled.click();
    const rows=gallery.root.querySelectorAll("article").length;
    const hasDisabled=disabled.disabled;
    gallery.destroy();
    return [n,rows,hasDisabled,calls.length,document.querySelector("footer").childElementCount];
  }),[1,1,true,4,0]);
  // Project actual matcher output, with numeric keys and hidden rows, through
  // the exported binding API. A handwritten content object never proves a trial.
  const scenarios=[
    [{task:"metric",bindings:{metric:"数量"},metricType:"count"},[{metric:0}]],
    [{task:"capacity",bindings:{used:"用量",capacity:"总量"},sameUnit:true},[{used:2,capacity:6}]],
    [{task:"overdue",bindings:{record:"样本",alert:"异常"},statistic:true},[{record:7,alert:true},{record:8,alert:false}]],
    [{task:"trend",bindings:{time:"批次",metric:"借阅"},metricType:"count",grain:"day",count:2},
      [{time:"本期第一日",metric:0},{time:"本期第二日",metric:23}]],
    [{task:"inbox",bindings:{group:"组别",count:"数量"},inboxMode:"queue"},[{group:"仪表",count:6},{group:"电气",count:0,busy:true}]],
    [{task:"gallery",bindings:{record:"设计稿",preview:"原图",title:"名称"}},
      [{record:201,preview:"/tiles.svg",title:"图形总览"},
       {record:202,preview:{src:"/tiles.svg",column:1,row:0,columns:2,rows:1},title:"图形右区",disabled:true},
       {record:203,visible:false}]]
  ];
  const candidates=scenarios.flatMap(([request,rows])=>match(request).plans.filter(p=>p.portable).map(plan=>({plan,rows})));
  // The original eight exports must remain reachable as new options are added.
  // Domain component rendering and events are exercised by domain185.test.cjs.
  const matched=new Set(candidates.map(t=>t.plan.component));
  for(const id of [...ids,"ops-deadlines","res-location"])assert.ok(matched.has(id),id);
  const trials=candidates.filter(({plan})=>ids.includes(plan.component));
  await page.exposeFunction("probe",()=>page.evaluate(inspectOriginals));
  const result=await page.evaluate(async trials=>{
    const {mount,bindContent}=await import("/index.mjs");
    const host=document.querySelector("footer"),opened=[],checks=[],disabled=[];
    const verify=i=>i.element[Symbol.for("orbit.content.integrity")]();
    const proof=verify(models[0]);
    for(const {plan,rows} of trials) {
      const props=bindContent(plan,rows,{open:v=>opened.push(v)});
      const i=mount(plan.component,host,props);
      const ok=verify(i);
      await Promise.all(Array.from(i.root.querySelectorAll("img"),image=>image.decode()));
      if(["groups","pictures"].includes(plan.portable.kind))
        disabled.push([...i.root.querySelectorAll("button")].map(b=>b.disabled));
      for(const button of i.root.querySelectorAll("button"))button.click();
      const issues=(await window.probe()).flatMap(p=>p.issues);
      props.content.label="改写";
      checks.push({ok,changed:verify(i),issues});
      i.destroy();
    }
    return {proof,opened,checks,disabled};
  },trials);
  assert.equal(result.proof,false);
  assert.deepEqual(result.opened,[[7],[7],"仪表",201]);
  assert.deepEqual(result.disabled,[[false,true],[false,true]]);
  for(const check of result.checks)assert.deepEqual(check,{ok:true,changed:false,issues:[]});
  assert.deepEqual(errors,[]);
});
