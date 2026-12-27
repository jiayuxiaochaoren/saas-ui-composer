"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {createHash} = require("node:crypto");
const gate = require("../saas-ui-composer/scripts/delivery-audit.js");

const review = {decision:"advance",main:"#work",action:".open"};
const box = {top:115,left:38,width:400,height:267};
const evidence = {
  ...review,box,content:true,width:1200,enabled:1,inView:1,hit:1,tableFirst:false,
  parts:[],panels:[],distinct:true,cards:[],metricBands:0
};
const row = (route,patch = {}) => ({route,width:1200,structure:{...evidence,...patch}});
const page = (id,patch = {}) => ({id, ...review, ...patch});
const check = (spec,patch) => gate.reviewPages([page("work",spec)],[row("work",patch)]);

test("结构实测要求主体、关联区和可用的主操作，旧采样不能代替新字段", () => {
  assert.ok(check().ok);
  for (const patch of [{main:".title"}, {content:false}, {box:null}, {enabled:0}, {width:390},
    {hit:0}, {parts:[".fake"]}, {cards:undefined}]) assert.equal(check({},patch).ok,false);
  assert.equal(check({firstScreen:true},{inView:0,hit:0}).ok,false);
  const parts = [".list",".current"];
  assert.equal(check({parts},{parts,distinct:false,panels:[box,box]}).ok,false);
  assert.equal(check({parts},{parts,panels:[box,null]}).ok,false);
  assert.ok(check({parts},{parts,panels:[box,{...box,left:440}]}).ok);
  assert.ok(check({action:null,readOnlyReason:"审核锁定后仅能查看"},{action:null,enabled:0,hit:0,inView:0}).ok);
  assert.equal(gate.reviewPages([page("work")],[]).ok,false);
  assert.equal(gate.reviewPages([page("work")],[row("work"),row("work")]).ok,false);
});

test("同一表格承载不同决策需复查，真正按行比对的页面可以共享", () => {
  const rows = ["a","b"].map(id => row(id,{tableFirst:true}));
  const result = (a,b) => gate.reviewPages([page("a",{decision:a}),page("b",{decision:b})],rows);
  assert.match(result("advance","group").issues.join(),/不同决策共用单表/);
  assert.ok(result("compare","reconcile").ok);
  assert.ok(check({sharedReason:"需要对照不同批次同一尺码到货量"},{tableFirst:true}).ok);
  assert.equal(check({sharedReason:"沿用"},{tableFirst:true}).ok,false);
  assert.equal(gate.reviewPages([],rows).pages[0].structure.tableFirst,true);
});

test("未落地的统计卡、无读数的占位和裸指标需要单独复核", () => {
  const cards = [{id:"dc-flag",box,values:1}];
  const casePlan = {cards:["dc-flag"],metrics:true};
  assert.ok(check(casePlan,{cards}).ok);
  for (const part of [{id:"live-income"}, {box:null}, {values:0}, {clipped:1}])
    assert.equal(check(casePlan,{cards:[{...cards[0],...part}]}).ok,false);
  assert.equal(check({...casePlan,cards:["dc-flag","dc-flag"]},{cards}).ok,false);
  assert.equal(check({metrics:true},{}).ok,false);
  assert.equal(check({},{metricBands:1}).ok,false);
  assert.ok(check({metricReason:"同一库位的各尺码需按列对照"},{metricBands:1}).ok);
});

test("交付计划在每个宽度保留独立结构证据，省略计划、宽度、状态或卡片登记不能通过", () => {
  const plan = {routes:["a"],widths:[1200],pageReview:true,pages:[{
    id:"a",task:"定位优先级最高的任务",states:["initial"],regions:[{key:"flag",id:"dc-flag"}]
  }]};
  assert.equal(gate.preflight(plan).ok,false);
  const spec = plan.pages[0].review = {...review, cards:["live-income"]};
  assert.equal(gate.preflight(plan).ok,false);
  spec.cards = ["dc-flag"];
  spec.state = "dialog";
  assert.equal(gate.preflight(plan).ok,false);
  spec.state = "initial";
  assert.ok(gate.preflight(plan).ok);
  plan.pages[0].scene = {action:"overview",cards:[{id:"dc-flag"}]};
  assert.equal(gate.preflight(plan).ok,false);
  delete spec.decision;
  delete spec.cards;
  assert.ok(gate.preflight(plan).ok);
  const screenshot = path.resolve(__dirname,"../previews/catalog.png");
  const sample = {route:"a",state:"initial",width:1200,height:850,issues:[],routes:["a"],manual:[],inventory:[],balanceIssues:[],
    retained:[],observations:[{region:"flag",id:"dc-flag"}],boundaryChecks:{containers:1},boundaryIssues:[],
    screenshot,sha256:createHash("sha256").update(fs.readFileSync(screenshot)).digest("hex")};
  const result = gate.audit(plan,[sample]);
  assert.equal(result.ok,false);
  assert.match(result.pages[0].issues.join(),/缺少该宽度的结构实测/);
  sample.structure = {...evidence,cards:[{region:"flag",id:"dc-flag",box,values:1}]};
  assert.ok(gate.audit(plan,[sample]).ok);
  sample.structure.cards[0].region = "another";
  assert.equal(gate.audit(plan,[sample]).ok,false);
  sample.structure.cards[0].region = "flag";
  plan.widths.push(390);
  assert.equal(gate.audit(plan,[sample]).pages[0].review[1].ok,false);
});

// Optional integration coverage. Serve only the checked-in component library from memory.
if (process.env.DELIVERY_BROWSER === "1") test("浏览器识别原卡片、伪装标记、单表退化、遮挡和隐藏操作",async t => {
  const {chromium} = require("playwright");
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  t.after(() => browser.close());
  const p = await browser.newPage({viewport:{width:1200,height:800},reducedMotion:"reduce"});
  const dir = path.resolve(__dirname,"../saas-ui-composer/components");
  await p.route("**/*",request => {
    const route = new URL(request.request().url()).pathname;
    if (route === "/") return request.fulfill({contentType:"text/html",body:
      '<main><div id="work"><div id="priority" data-region="flag"></div></div></main>'});
    if (!/^\/(?:original\/)?[a-z0-9-]+\.mjs$/.test(route)) return request.abort();
    return request.fulfill({path:path.join(dir,route),contentType:"text/javascript"});
  });
  await p.goto("https://fixture.invalid");
  const spec = {decision:"overview",main:"#work",action:"#dc-flag",cards:["dc-flag"]};
  const read = config => p.evaluate(gate.inspectPage,config);
  await p.evaluate(async () => {
    const {mount} = await import("/index.mjs");
    mount("dc-flag",document.querySelector("#priority"),{count:5,label:"需尽快核对",note:"已等待两天以上"});
  });
  const genuine = await read(spec);
  assert.ok(check(spec,genuine).ok,JSON.stringify(genuine));
  assert.equal(genuine.cards[0].region,"flag");
  assert.equal(JSON.stringify(genuine).includes("已等待两天以上"),false);
  const value = p.locator("#dc-flag strong");
  await value.evaluate(el => el.style.transform = "translateX(1300px)");
  assert.match(check(spec,await read(spec)).issues.join(),/读数越界/);
  await value.evaluate(el => el.style.transform = "");
  await p.addStyleTag({content:"main:after{content:'';position:fixed;inset:0;z-index:99;background:black}"});
  assert.equal((await read(spec)).hit,0);
  await p.setContent('<main><div id="work"><div data-orbit-item="dc-flag"><button id="dc-flag">紧急 5</button></div></div></main>');
  assert.match(check(spec,await read(spec)).issues.join(),/未测到统计卡/);
  await p.setContent('<main><div id="work"><table style="width:100%"><tr><td><button class="open" disabled>打开</button></td></tr></table></div></main>');
  const table = await read(review);
  assert.equal(table.tableFirst,true);
  assert.equal(table.enabled,0);
  await p.setContent('<main><div id="work"><div class="metrics"><div>应收<b>90</b></div><div>应付<b>25</b></div></div><button class="open" hidden>打开</button></div></main>');
  const bare = await read(review);
  assert.equal(bare.metricBands,1);
  assert.equal(bare.enabled,0);
});
