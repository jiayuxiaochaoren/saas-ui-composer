"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {review,benchmark}=require("../saas-ui-composer/scripts/portfolio");
const {compose}=require("../saas-ui-composer/scripts/compose");
const path=require("node:path");
test("业务定制不因缺少可用量而抹掉有权查看的单据与需求量",()=>{
  const brief=structuredClone(require("./fixtures/briefs.cjs").find(p=>p.id==="distribution").brief);
  delete brief.evidence.schema.availableQty;
  const lib=compose(brief).design.library;
  const gap=lib.contentPlan.find(p=>p.key==="picking");
  assert.ok(gap.roles.includes("quantity") && gap.roles.includes("record"));
  assert.equal(gap.mode,"compose");
  const p={id:"ship",automatic:lib.automatic.filter(s=>s.key===gap.key)};
  const mounted={route:p.id,key:gap.key,id:"ui-table",category:"business",parent:null,mode:"mount"};
  assert.equal(review([p],{positions:[mounted]}).missing.length,1);
  p.regions=[{status:"project",key:"note",completes:gap.key,source:"src/shipping.js",selector:".notice"}];
  assert.equal(review([p]).missing.length,0);
});
test("父子位置、共享需求、布局与跨任务替代各自独立",()=>{
  const slot=(task)=>({key:"list",capability:task,id:"ui-table",
    candidates:[{id:"ui-table"},{id:"ui-master-detail",partial:true},{id:"ui-work-queue"}],
    plans:[{id:"ui-table",fit:"full"},{id:"ui-table:grouped",fit:"full"}]});
  const feedback={key:"result",capability:"feedback",candidates:[{id:"ui-feedback"}],plans:[{id:"ui-feedback",fit:"full"}]};
  const pages=["queue","compare"].map(id=>({id,automatic:[slot(id),feedback]}));
  const positions=[{route:"queue",key:"list",id:"ui-table",category:"business",parent:null,mode:"mount"},
    {route:"queue",key:"status",id:"ui-status",category:"basic",parent:{id:"ui-table"},mode:"nested"}];
  const r=review(pages,{feedbackTarget:"root",positions:[...positions,...positions]});
  assert.deepEqual([r.requests,r.sharedDecisions,r.usage.roots,r.usage.children,r.usage.positions],[4,3,1,1,2]);
  assert.deepEqual(r.planKinds,{layout:2,one:1});
  assert.deepEqual(r.substitutions.map(x=>x.other),["ui-work-queue","ui-work-queue"]);
  pages[1].automatic[0]=slot("queue");
  assert.equal(review(pages).substitutions.length,0);
  assert.equal(review(pages,{positions:[...positions,{...positions[0],id:"ui-detail"}]}).conflicts.length,1);
  assert.throws(()=>benchmark([{name:"空白",pages}]),/简报/);
});
if(process.env.ORBIT_BROWSER)test("专用内容区保留零与缺失值、权限、键盘、错误重试，禁用重复提交且不计原件",async t=>{
  const browser=await require("playwright")[process.env.ORBIT_BROWSER].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:320,height:720}});
  await page.route("**/*",r=>r.request().url().endsWith(".mjs")?
    r.fulfill({contentType:"text/javascript",path:path.resolve(__dirname,"../saas-ui-composer/components/content-view.mjs")}):
    r.fulfill({contentType:"text/html",body:'<!doctype html><main></main>'}));
  await page.goto("http://content.test/");
  await page.evaluate(async()=>{
    const {contentView}=await import("/view.mjs");
    window.attempt=0;
    window.view=contentView(document.querySelector("main"),{title:"到货差异",rows:[{id:0,title:"<b>到货</b>",fields:[
      {key:"actual",label:"实到",value:0,unit:"米"},{key:"expected",label:"应到",value:null}],
      actions:[{key:"forbidden"},{key:"verify",label:"核对原单",authorized:true,async run(id){
        if(++attempt===1)throw Error("不公开");
        await new Promise(r=>window.finish=r);return "已核对 "+id;
      }}]}]});
  });
  assert.deepEqual(await page.locator("dd").allTextContents(),["0 米","—"]);
  assert.equal(await page.locator("button").count(),1);
  assert.equal(await page.locator("b,[data-orbit-item]").count(),0);
  await page.locator("button").focus();await page.keyboard.press("Enter");
  await page.locator("[role=status]").filter({hasText:"未取得"}).waitFor();
  await page.locator("button").click();
  assert.ok(await page.locator("button").isDisabled());
  await page.evaluate(()=>{view.root.querySelector("button").click();finish()});
  await page.locator("[role=status]").filter({hasText:"已核对 0"}).waitFor();
  assert.equal(await page.evaluate(()=>attempt),2);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=320));
  await page.evaluate(()=>view.destroy());
  assert.equal(await page.locator("button").count(),0);
});
test("同时有金额和规格数量时，币种只绑定金额，拣配仍按件",()=>{
  const brief=structuredClone(require("./fixtures/briefs.cjs").find(p=>p.id==="distribution").brief);
  const picking=compose(brief).design.library.automatic.find(x=>x.key==="picking");
  assert.ok(picking.candidates.some(c=>c.id==="ui-allocation"));
  for(const c of picking.candidates)assert.equal(c.contract.fields.quantity?.currency,undefined);
});
