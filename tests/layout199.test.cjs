"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const root=process.env.TEST_COMPOSER_DIR||path.resolve(__dirname,"../saas-ui-composer");
const {design}=require(path.join(root,"scripts/design")),{bundle}=require(path.join(root,"scripts/page-plan"));
const b={goal:"查阅",version:"1.9.9",scopes:{
  目录:{id:"source",primary:true,minWidth:270,fields:{record:"编号",image:"封面",stage:"状态",owner:"负责人"}},
  详情:{id:"detail",follows:"目录",placement:"selection",fields:{record:"编号",detail:"文本"}},
  汇总:{id:"facts",placement:"same",fields:{metric:"总数"}}
}};
const free={rows:"host"};
test("当作者接管区域编排时不自动重排，仍服从用户与项目布局约束",()=>{
  const regular=design(b).plan.page;
  assert.equal(regular.layout,"master-detail");
  const p=design(b,free).plan.page;
  assert.equal(p.layout,"free");assert.equal(p.composition,"free");
  assert.equal(p.navigation,regular.navigation);
  assert.deepEqual(p.rows,[]);assert.equal(p.ratio,undefined);
  assert.equal(p.decisions.layout.source,"author");
  assert.deepEqual(p.regions,regular.regions);assert.deepEqual(p.reuse,regular.reuse);
  assert.throws(()=>design({...b,version:"1.9.8"},free),/rows/);
  assert.throws(()=>design(b,{...free,columns:[3,4]}),/columns/);
  const hard=design({...b,constraints:{layout:{source:"project",value:"master-detail",evidence:"双栏"}}},free).plan.page;
  assert.ok(hard.conflicts.some(c=>c.field==="rows"));
  assert.equal(hard.layout,"master-detail");assert.equal(hard.decisions.layout.source,"project");
});
test("亮度由素材的使用关系决定，尊重作者、项目和环境，显式旧简报保留原路径",()=>{
  const read=(brief,proposal)=>design(brief,proposal).plan;
  assert.equal(read(b).mode,"dark");
  assert.equal(read({...b,version:"1.9.8"}).mode,"light");
  assert.equal(read({...b,goal:"另一类业务"}).theme,read(b).theme);
  const sparse=structuredClone(b);delete sparse.scopes.目录.fields.image;
  assert.equal(read(sparse).mode,"light");
  assert.equal(read({...b,environment:"field"}).mode,"light");
  assert.equal(read(b,{theme:"teal"}).theme,"teal");
  assert.equal(read({...b,environment:"dim"},{theme:"teal"}).mode,"dark");
  const hard=read({...b,constraints:{theme:{source:"project",value:"paper",evidence:"项目色板"}}},{theme:"glass"});
  assert.equal(hard.theme,"paper");
});
const engine=process.env.ORBIT_BROWSER;
if(engine)test("自排容器保留空间与交互，窄屏和混排可测出越界、错绑与漏挂",async t=>{
  const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]});
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:1300,height:800}});
  const {css,plan:{page}}=design(b,free);
  await p.setContent(`<!doctype html><body class="o-page"><div class="o-shell"><main data-o-body><section data-o-layout="host">
    <div data-o-region="source"><strong>记录</strong><button>选择</button></div>
    <article><div data-o-region="detail">内容</div><div data-o-region="facts">汇总</div></article>
    </section></main></div></body>`);
  await p.addStyleTag({content:css+'[data-o-layout=host]{display:grid;grid-template-columns:3fr 7fr;gap:13px}@media(max-width:700px){[data-o-layout=host]{grid-template-columns:1fr}}'});
  await p.addScriptTag({content:bundle(page)});
  const check=()=>p.evaluate(()=>OrbitCheck());
  const a=await check();assert.deepEqual(a.page.missing,[]);assert.equal(a.page.arrangedBy,"host");
  assert.deepEqual(a.unseen,[]);assert.deepEqual(a.issues,[]);
  assert.equal(a.regions.find(r=>r.key==="source").operable,true);
  assert.equal(await p.locator('[data-o-flow],[data-o-slot]').count(),0);
  const [left,right]=await p.locator("section>*").evaluateAll(ns=>ns.map(n=>n.offsetWidth));
  assert.ok(Math.abs(left/right-3/7)<.005);
  await p.locator('section').evaluate(n=>n.style.gridTemplateColumns="110px 1500px");
  const errors=(await check()).issues.map(i=>i.code);
  assert.ok(errors.includes("layout-overflow"));assert.ok(errors.includes("min-width"));
  await p.locator('section').evaluate(n=>n.style.removeProperty("grid-template-columns"));
  await p.setViewportSize({width:390,height:844});
  await p.waitForFunction(()=>OrbitPage.inspect().narrow);
  const c=await check();assert.equal(c.page.columns,1);assert.deepEqual(c.issues,[]);
  await p.locator('[data-o-region=source]').evaluate(n=>n.dataset.oRegion="wrong");
  const fail=await check();assert.ok(fail.unseen.includes("source"));assert.ok(fail.issues.some(i=>i.code==="unknown-region"));
  await p.evaluate(()=>{
    document.querySelector("[data-o-region=wrong]").dataset.oRegion="source";
    const auto=document.createElement("div");auto.dataset.oLayout="";
    auto.append(document.querySelector("[data-o-region=facts]"));document.querySelector("main").append(auto);
  });
  const pair=design(b).plan.page;
  await p.evaluate(next=>OrbitPage.apply(next),pair);
  assert.equal(await p.locator("[data-o-region=facts]").getAttribute("data-o-slot"),"wide");
  assert.equal(await p.locator("section [data-o-slot]").count(),0);
  assert.deepEqual((await check()).page.missing,[]);
  assert.deepEqual((await check()).issues,[]);
  await p.locator('section').evaluate(n=>n.after(n.querySelector('[data-o-region=detail]')));
  assert.ok((await check()).issues.some(i=>i.code==="split-group"));
});
