"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm");
const script = require.resolve("../saas-ui-composer/scripts/page-shell.js");
test("page runtime ignores locked hosts and is safe to load twice", () => {
  const context = {}, source = fs.readFileSync(script, "utf8");
  vm.runInNewContext(source, context);
  const api = context.OrbitPage;
  vm.runInNewContext(source, context);
  assert.equal(api, context.OrbitPage);
  assert.equal(api.apply({navigation:"host"}, {}).applied, false);
  assert.equal(api.inspect().applied, false);
});
const engine = process.env.ORBIT_BROWSER;
if (engine) test("one navigation tree across desktop, drawer, local and legacy layouts", async t => {
  const browser = await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()+"_PATH"]});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:1400,height:840}});
  page.setDefaultTimeout(2400);
  const errors = [];
  page.on("pageerror",e => errors.push(e.message));
  await page.setContent(`<!doctype html><body class=o-page style="margin:0">
    <style>:where(.o-shell){display:grid;grid-template-columns:200px 1fr}</style>
    <div class=o-shell><nav data-o-nav><a href="#a">A</a><a href="#b">B</a></nav>
    <div data-o-body><main class=o-content><div data-o-layout>
      <div data-o-slot=wide>Summary</div><div data-o-slot=primary>A</div><div data-o-slot=secondary>B</div>
    </div></main></div></div>
    <dialog><div data-o-body>Other</div></dialog>
    <script>globalThis.OrbitPagePlan={page:{navigation:'sidebar',layout:'split',ratio:[3,2]}}</script>`);
  await page.addScriptTag({path:script});
  const state = () => page.evaluate(() => OrbitPage.inspect());
  const apply = (navigation, layout) => page.evaluate(plan=>OrbitPage.apply(plan), {navigation,layout});
  const box = slot => page.locator("[data-o-slot="+slot+"]").boundingBox();
  const start = await state();
  assert.deepEqual(start.missing,[]);
  assert.equal(start.columns,2);
  assert.ok(Math.abs((await box("primary")).width/(await box("secondary")).width-1.5)<.01);
  assert.equal((await box("wide")).width,start.contentWidth);
  const toggle = page.locator("[data-o-toggle]");
  await toggle.focus();
  await page.keyboard.press("Enter");
  assert.ok((await state()).contentWidth > start.contentWidth);
  assert.equal((await state()).collapsed,true);
  await page.keyboard.press("Space");
  assert.equal((await state()).collapsed,false);
  const top = await apply("top","wide");
  assert.equal(top.columns,1);
  assert.ok(top.contentWidth > start.contentWidth);
  const links = page.locator("nav a");
  assert.equal((await links.first().boundingBox()).y,(await links.last().boundingBox()).y);
  assert.ok((await apply("local","stack")).contentWidth < top.contentWidth);
  await apply("sidebar","master-detail");
  assert.ok((await box("primary")).width < (await box("secondary")).width);
  await page.setViewportSize({width:390,height:844});
  await toggle.waitFor();
  await page.waitForFunction(()=>OrbitPage.inspect().narrow);
  assert.equal((await state()).columns,1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  await toggle.click();
  assert.equal((await state()).drawerOpen,true);
  assert.ok(await page.locator("[data-o-close]:focus").count());
  await page.keyboard.press("Escape");
  assert.equal((await state()).drawerOpen,false);
  assert.ok(await page.locator("[data-o-toggle]:focus").count());
  await toggle.click();
  await links.last().click();
  assert.equal((await state()).drawerOpen,false);
  await toggle.click();
  await page.setViewportSize({width:1400,height:840});
  await page.waitForFunction(()=>!OrbitPage.inspect().narrow);
  assert.equal((await state()).drawerOpen,false);
  assert.equal(await page.locator("nav").count(),1);
  await page.setContent('<body class=o-page><header><div>Brand<nav><a href="#x">X</a></nav><input></div></header><main>Main</main>');
  const old = await apply("sidebar","split");
  assert.deepEqual(old.missing,["layout"]);
  assert.equal(await page.locator("header input").count(),1);
  assert.ok((await apply("top","wide")).contentWidth > old.contentWidth);
  assert.equal(await page.locator("header nav").count(),1);
  assert.deepEqual(errors,[]);
});
