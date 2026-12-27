"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { spawnSync } = require("node:child_process");
const cli = require.resolve("../saas-ui-composer/scripts/delivery-audit.js");
const { preflight, capture, audit } = require(cli);
const workspace = t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),"delivery-gate-"));
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}));
  return dir;
};
const search = { key:"query", id:"ui-search" };
const own = { key:"panel", status:"project", source:"app.mjs#edit", selector:"dialog[open]",
  kind:"dialog",candidate:"ui-detail",attempt:"接入字段明细后无法同步还原多尺码编辑值",
  reason:"主料与尺码需要同时编辑和还原草稿", state:"edit" };
const fixture = () => ({
  routes:["styles","stock"], pilots:["styles"], widths:[1280,390],
  pages:[
    { id:"styles", task:"以款号定位款式", states:["initial","edit"], regions:[search,own] },
    { id:"stock", task:"查看入库记录", states:["initial"], regions:[{key:"rows",id:"ui-table"}] }
  ]
});
function samples(dir,plan) {
  // File replay fixture for the CLI. The browser test below generates fresh evidence.
  const bytes = fs.readFileSync(path.resolve(__dirname,"../previews/catalog.png"));
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const rows = [];
  for (const p of plan.pages) for (const state of p.states) for (const width of plan.widths) {
    const screenshot = path.join(dir,[p.id,state,width].join("-")+".png");
    fs.writeFileSync(screenshot,bytes);
    rows.push({ route:p.id, state, width, height:820, screenshot, sha256, routes:plan.routes,
      current:p.id, issues:[], inventory:[], balanceIssues:[], manual:state==="edit" ?
        [{kind:"dialog",at:"dialog",project:"panel",count:1}] : [], boundaryIssues:[],boundaryChecks:{containers:1},
      retained:state==="edit"?["panel"]:[],
      observations:[{ region:p.regions[0].key, id:p.regions[0].id }] });
  }
  return rows;
}
test("预检对照路由清单，拒绝漏页、遗漏区域、参考件和没有定位依据的保留理由", () => {
  assert.ok(preflight(fixture()).ok);
  for (const mutate of [
    p => p.pages.pop(), p => p.pages[0].regions = [], p => p.pages[0].regions.push(search),
    p => p.pages[0].regions.push({key:"bad",id:"receipt-filter"}),
    p => p.pages[0].regions.push({key:"bad",id:"ui-search",status:"adapt"}),
    p => p.pages[0].regions[1]={...own,reason:"new"},
    p => p.pages[0].regions[1]={...own,selector:"body"},
    p => p.pages[0].regions[1]={...own,source:""},
    p => p.pages[0].states = ["initial"], p => p.widths=[0]
  ]) {
    const plan = fixture();
    mutate(plan);
    assert.equal(preflight(plan).ok,false,String(mutate));
  }
  const large = fixture();
  for (let i=0;i<4;i++) {
    large.routes.push("more"+i);
    large.pages.push({...large.pages[0],id:"more"+i});
  }
  delete large.pilots;
  assert.equal(preflight(large).ok,false);
});

test("试点和完整交付分开审，不重复计算相同位置与跨状态观察", t => {
  const plan=fixture(), rows=samples(workspace(t),plan);
  const partial=rows.filter(r => r.route==="styles");
  assert.ok(audit(plan,partial,{phase:"pilot"}).ok);
  assert.equal(audit(plan,partial).ok,false);
  assert.equal(audit(plan,rows.slice(1)).ok,false);
  const result=audit(plan,rows);
  assert.ok(result.ok,result.issues.join("\n"));
  assert.equal(result.reused,2);
  assert.deepEqual(result.ids,["ui-search","ui-table"]);
  assert.equal(result.pages[0].counts.project,1);
  assert.equal(result.pages[0].counts.reused,1);
  const narrow=rows.filter(r => r.width===390 && r.route==="styles");
  narrow.forEach(r => r.observations=[]);
  assert.equal(audit(plan,rows).pages[0].counts.omitted,1);
});

test("截图、实测状态、独立边界检查、导航和原件记录每项缺一不可", t => {
  const plan=fixture(), rows=samples(workspace(t),plan);
  for (const patch of [
    {routes:[...plan.routes,"missed"]}, {current:"stock"}, {screenshot:null}, {sha256:"bad"},
    {inventory:undefined}, {balanceIssues:undefined}, {balanceIssues:["过宽"]},
    {manual:[{kind:"select",at:"#filter",project:"panel",count:1}]},
    {observations:[{region:"query",id:"ui-table"}]}, {manual:[{kind:"table",at:"#forgotten",count:1}]},
    {issues:["输入后未保留焦点"]}, {boundaryIssues:undefined}, {boundaryChecks:{containers:0}}, {retained:[]},
    {boundaryIssues:["图片超出行高"]}, {observations:[{region:"query",status:"project",reason:"fake"}]}
  ]) {
    const data = rows.map((r,i) => i===2 ? {...r,...patch} : r);
    assert.equal(audit(plan,data).ok,false,JSON.stringify(patch));
  }
  fs.appendFileSync(rows[0].screenshot,"tampered");
  assert.equal(audit(plan,rows).ok,false);
});

test("没有指定出现时机的自有实现也必须实际测到", t => {
  const plan = fixture();
  plan.pages[0].regions[1] = {...own,state:undefined};
  const rows = samples(workspace(t),plan);
  rows.forEach(row => row.retained=[]);
  const failed = audit(plan,rows);
  assert.equal(failed.ok,false);
  assert.equal(failed.pages[0].counts.omitted,1);
});

test("其他状态的挂载记录不计入指定状态的复用位置", t => {
  const plan=fixture(), rows=samples(workspace(t),plan);
  plan.pages[0].regions[0]={...search,state:"initial"};
  rows[0].observations=[];
  const result=audit(plan,rows);
  assert.equal(result.ok,false);
  assert.equal(result.pages[0].counts.reused,0);
  assert.equal(result.pages[0].counts.omitted,1);
});

test("浏览器不可用记录为未验收，命令行不能放行", async t => {
  const dir = workspace(t), plan=fixture();
  const unavailable = await capture({evaluate(){throw Error("browser unavailable")}},
    {plan,route:"styles",state:"initial"});
  assert.match(unavailable.issues.join(),/browser unavailable/);
  fs.writeFileSync(path.join(dir,"plan.json"),JSON.stringify(plan));
  fs.writeFileSync(path.join(dir,"samples.json"),JSON.stringify([unavailable]));
  const run = action => spawnSync(process.execPath,[cli,action,"plan.json","samples.json"],{cwd:dir});
  assert.equal(run("preflight").status,0);
  assert.equal(run("audit").status,1);
});

// Opt in explicitly. The installed skill and normal unit suite need no browser dependency.
if (process.env.DELIVERY_BROWSER === "1") {
  test("真实渲染反查未登记搜索、弹窗和越界，不把库内搜索框重复计作手写", async t => {
    const { chromium } = require("playwright");
    const { renderBusiness } = await import("../saas-ui-composer/components/index.mjs");
    const dir=workspace(t);
    const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
    t.after(() => browser.close());
    const page = await browser.newPage({viewport:{width:1280,height:800},offline:true});
    const plan={routes:["styles"],widths:[1280],pages:[fixture().pages[0]]};
    const probe=(name,state) => capture(page,{plan,route:"styles",state,screenshot:path.join(dir,name+".jpg")});
    await page.setContent('<main>'+renderBusiness("ui-search",{region:"query",label:"款号"})+
      '</main><dialog><h2>编辑</h2><input type="search"><button><img width="56" height="56"></button></dialog>');
    const first = await probe("start","initial");
    assert.deepEqual(first.observations,[{region:"query",id:"ui-search"}]);
    assert.deepEqual(first.manual,[]);
    await page.addStyleTag({content:"dialog input,dialog button {display:flex;align-items:center;width:240px;height:45px}"});
    await page.evaluate(() => document.querySelector("dialog").showModal());
    const broken = await probe("broken","edit");
    assert.ok(broken.manual.some(c => c.kind==="search" && !c.project));
    assert.ok(broken.boundaryIssues.length);
    assert.ok(broken.issues.includes(broken.boundaryIssues[0]));
    assert.equal(audit(plan,[first,broken]).ok,false);
    await page.locator("dialog").evaluate(el => el.querySelector("button").remove());
    const unmapped = await probe("unmapped","edit");
    assert.deepEqual(unmapped.boundaryIssues,[]);
    assert.equal(audit(plan,[first,unmapped]).ok,false);
    await page.locator("dialog input").evaluate(el => el.remove());
    const good = await probe("fixed","edit");
    const report = audit(plan,[first,good]);
    assert.ok(report.ok,report.issues.join("\n"));
  });
}
