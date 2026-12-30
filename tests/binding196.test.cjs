"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const script = path.join(process.env.TEST_COMPOSER_DIR || path.resolve(__dirname,"../saas-ui-composer"),"scripts/page-shell.js");
const engine = process.env.ORBIT_BROWSER || (process.env.DELIVERY_BROWSER==="1" && (process.env.ENGINE || "chromium"));
const rows = [
  {primary:"queue",secondary:"proof",ratio:[1,2]},
  {primary:"chart",secondary:"list",ratio:[3,1]},
  {primary:"summary"}
];
const regions = ["queue","proof","chart","list","summary"].map((key,i) => ({
  key,name:"Private "+key,relation:i?"same":"main",minWidth:230
}));
const plan = {regions,rows,navigation:"sidebar",layout:"split",primary:"queue",secondary:"proof",ratio:[1,1],minContentWidth:920};

test("the current plan is scoped to the applied shell", () => {
  const ctx = {};
  require("node:vm").runInNewContext(require("node:fs").readFileSync(script,"utf8"), ctx);
  assert.equal(ctx.OrbitPage.current(), undefined);
});

if (engine) test("1.9.6 region bindings, live widths and master-detail", async t => {
  const browser = await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  page.setDefaultTimeout(3000);
  const errors = [];
  page.on("pageerror",e=>errors.push(e.message));
  const apply = p => page.evaluate(p=>OrbitPage.apply({page:p}),p);
  const inspect = () => page.evaluate(()=>OrbitPage.inspect());
  const size = async width => {
    await page.setViewportSize({width,height:820});
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))));
  };
  const loc = sel => page.locator(sel);
  const region = id => loc('[data-o-region="'+id+'"]');
  const box = id => region(id).boundingBox();
  const pair = async (a,b,ratio) => {
    const left = await box(a), right = await box(b);
    assert.ok(left.x < right.x && left.y === right.y);
    assert.ok(Math.abs(left.width/right.width-ratio)<.01,JSON.stringify({left,right,ratio}));
  };
  await page.setContent(`<!doctype html><body style="margin:0;--o-rail:240px">
    <div class=o-shell><nav data-o-nav><a href="#a">A</a></nav>
    <main data-o-body style="padding-inline:40px">
      <section data-o-layout id=one>
        <div data-o-region=proof><input value="draft"></div>
        <div data-o-region=queue data-o-slot=wide>Q</div>
      </section>
      <section data-o-layout id=two>
        <div data-o-region=chart>Chart</div>
        <div data-o-region=list>List</div>
        <div data-o-region=summary>Summary</div>
        <div data-o-region></div>
      </section>
      <section data-o-layout data-o-custom><button data-o-region=queue data-o-select=b>Custom</button></section>
    </main></div>`);
  await page.addScriptTag({path:script});
  await page.evaluate(()=>{
    window.input=document.querySelector("input");
    input.addEventListener("change",()=>input.dataset.changed="yes");
  });
  await t.test("stable keys bind independent rows across separate and shared containers",async()=>{
    const first = await apply(plan);
    assert.deepEqual(first.missing,[]);
    assert.equal(first.columns,2);
    assert.equal(await loc("#one [data-o-region=queue]").getAttribute("data-o-slot"),"primary");
    assert.equal(await loc("[data-o-custom] button").getAttribute("data-o-slot"),null);
    assert.equal(await page.evaluate(()=>OrbitPage.current().primary),"queue");
    assert.ok(!(await page.content()).includes("Private "));
    await pair("chart","list",3);
    assert.equal((await box("summary")).width,first.contentWidth);
    await page.evaluate(()=>{
      document.querySelector("[data-o-custom]").remove();
      document.querySelector("#one").append(...document.querySelector("#two").children);
    });
    await apply({...plan,regions:[...regions].reverse()});
    await pair("queue","proof",.5);
    await pair("chart","list",3);
    assert.ok((await box("chart")).y>(await box("queue")).y);
    await loc("input").fill("stay");
    await loc("input").blur();
    assert.ok(await page.evaluate(()=>document.querySelector("input")===input && input.dataset.changed==="yes"));
    await size(1050);
    assert.equal((await box("chart")).width,(await box("list")).width);
    await pair("queue","proof",.5);
    await size(390);
    assert.equal((await inspect()).columns,1);
    assert.ok((await box("queue")).y<(await box("proof")).y);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
    await size(1440);
  });
  await t.test("rail responds to net content width, supports manual choice and the narrow drawer",async()=>{
    await apply(plan);
    const toggle = loc("[data-o-toggle]");
    assert.equal((await inspect()).collapsed,false);
    await size(1200);
    assert.equal((await inspect()).collapsed,true);
    await size(1300);
    assert.equal((await inspect()).collapsed,false);
    await page.evaluate(()=>document.querySelector("main").style.paddingInline="100px");
    await page.waitForFunction(()=>OrbitPage.inspect().collapsed);
    await toggle.click();
    assert.equal((await inspect()).collapsed,false);
    await toggle.click();
    await size(1440);
    assert.equal((await inspect()).collapsed,true);
    await size(390);
    await toggle.click();
    assert.equal((await inspect()).drawerOpen,true);
    await page.keyboard.press("Escape");
    await size(1440);
    assert.equal((await inspect()).collapsed,true);
    await toggle.click();
    assert.equal((await inspect()).collapsed,false);
    assert.equal(await loc("nav").count(),1);
    await size(1200);
    assert.equal((await inspect()).collapsed,true);
    await size(1440);
  });
  await t.test("select, switch and return to the same live object on both sides of the breakpoint",async()=>{
    await loc("main").evaluate(el=>{
      el.style.paddingInline="20px";
      el.innerHTML=`<div data-o-layout>
        <div data-o-region=queue><button data-o-select=a>A</button><button data-o-select='b"]'><span>B</span></button></div>
        <div data-o-region=proof>
          <section data-o-detail=a><button data-o-back>Back A</button></section>
          <section data-o-detail='b"]' hidden><button data-o-back>Back B</button><input></section>
        </div></div>`;
    });
    const master = {...plan,layout:"master-detail",regions:[regions[0],{...regions[1],relation:"selection"}],rows:rows.slice(0,1)};
    await apply(master);
    const a = loc("[data-o-select]").first(), b = loc("[data-o-select]").last();
    const back = loc("[data-o-back]").last();
    assert.equal(await a.getAttribute("aria-pressed"),"true");
    await b.locator("span").click();
    assert.equal(await b.getAttribute("aria-pressed"),"true");
    assert.equal(await a.getAttribute("aria-pressed"),"false");
    await pair("queue","proof",.5);
    await loc("input").fill("draft B");
    await a.click();
    assert.equal(await back.isVisible(),false);
    await b.click();
    assert.equal(await loc("input").inputValue(),"draft B");
    await back.click();
    assert.ok(await b.evaluate(el=>el===document.activeElement));
    await size(390);
    assert.deepEqual((await inspect()).master,{compact:true,detail:false});
    assert.ok(await region("queue").isVisible());
    assert.equal(await region("proof").isVisible(),false);
    await page.keyboard.press("Enter");
    assert.deepEqual((await inspect()).master,{compact:true,detail:true});
    assert.equal(await region("queue").isVisible(),false);
    assert.ok(await back.evaluate(el=>el===document.activeElement));
    await region("queue").evaluate(el=>el.innerHTML=`<button data-o-select=a>A</button><button data-o-select='b"]'>B</button>`);
    assert.equal(await b.getAttribute("aria-pressed"),"true");
    await back.click();
    assert.ok(await b.evaluate(el=>el===document.activeElement));
    await b.click();
    await size(1440);
    await pair("queue","proof",.5);
    assert.equal(await loc("input").inputValue(),"draft B");
    await back.evaluate(el=>el.remove());
    await size(390);
    assert.ok(await region("queue").isVisible(),"a missing return button must not trap the user");
    await size(1440);
    await apply(plan);
    assert.equal((await inspect()).master,undefined);
    assert.equal(await a.getAttribute("aria-pressed"),null);
    assert.ok(await loc("[data-o-detail]").first().isVisible());
    await b.click();
    assert.equal(await loc("input").isVisible(),false);
    await apply({navigation:"top",layout:"wide"});
    assert.equal(await region("queue").getAttribute("data-o-slot"),null);
  });
  await t.test("late mounting, malformed ratio, empty markers and custom sections",async()=>{
    await loc("main").evaluate(el=>el.innerHTML="<div data-o-layout></div>");
    await apply({...plan,navigation:"local",rows:[{...rows[0],ratio:['1);background:red',3]}]});
    await loc("main > div").evaluate(el=>{
      el.innerHTML=`<div data-o-region></div><div data-o-region=proof>Proof</div>
        <div data-o-region=queue>Queue</div><div data-o-region=list data-o-custom>Own</div>`;
    });
    await pair("queue","proof",1);
    assert.equal(await loc("[data-o-region='']").getAttribute("data-o-slot"),null);
    assert.equal(await region("list").getAttribute("style"),null);
    assert.ok(!(await page.content()).includes("background:red"));
    await loc("main > div").evaluate(el=>el.replaceChildren());
    assert.deepEqual((await inspect()).missing,["slots"]);
  });
  assert.deepEqual(errors,[]);
});
