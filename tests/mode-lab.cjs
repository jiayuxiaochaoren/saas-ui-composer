// Exercise the actual local shell, including opaque file origins and retained frames.
"use strict";
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const url = pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets/modes.html")).href;
const engine = process.env.ENGINE || "chromium";
const modes = ["classic", "modern", "brand", "explore"];
const templates = ["agent", "project", "launch"];
const projectMarks = {classic:".wf-plain", modern:".wf-progress", brand:".wf-fan", explore:".wf-quilt"};
const launchViews = {classic:"A4", modern:"A5", brand:"A6.1", explore:"A6.2"};

(async () => {
  const browser = await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:920},reducedMotion:"reduce"});
    page.setDefaultTimeout(5000);
    const failures = [];
    page.on("pageerror",e=>failures.push(e.message));
    page.on("request",r=>{if(/^https?:/.test(r.url())) failures.push(r.url());});
    const outer = selector => page.locator(selector);
    const inner = selector => page.frameLocator("#stage iframe:not([hidden])").locator(selector);
    const choose = async scene => {
      if (await outer("#scene").inputValue() !== scene) await outer("#scene").selectOption(scene);
      await inner(`html[data-template="${scene}"]`).waitFor();
    };
    async function verify(scene, requested, effective=requested) {
      await inner(`html[data-template="${scene}"][data-design-mode="${effective}"]`).waitFor();
      assert.equal(await outer("#switches [aria-pressed=true]").getAttribute("data-mode"),requested);
      await outer(effective===requested?"#info:not(.active)":"#info.active").waitFor();
      if (effective!==requested) return;
      const selector = {
        agent:`.prism-lab[data-mode="${requested}"] .pm-step`,
        project:`#graphics[data-reading="${requested}"] ${projectMarks[requested]}`,
        launch:`.pane[data-composition="${launchViews[requested]}"]`
      }[scene];
      await inner(selector).first().waitFor();
    }
    async function switchTo(scene,mode) {
      await outer(`#switches [data-mode="${mode}"]`).click();
      await verify(scene,mode);
    }
    async function checkWidth(scene,mode,width) {
      const key = `${width}px ${scene} ${mode}`;
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      for(const [scope,root] of [["shell",outer("html")],["frame",inner("html")]]) {
        const dx = await root.evaluate(n=>n.scrollWidth-n.clientWidth);
        if(dx>1) failures.push(`${key} ${scope} overflow by ${dx}px`);
      }
      const clipped=await outer("header").evaluate(node=>[...node.querySelectorAll("button,select")]
        .filter(b=>b.offsetWidth && (b.getBoundingClientRect().left < -1 || b.getBoundingClientRect().right>innerWidth+1 || b.scrollWidth>b.clientWidth+1))
        .map(b=>b.id||b.dataset.mode));
      if(clipped.length)failures.push(`${key} clipped: ${clipped.join(", ")}`);
    }

    await page.goto(url);
    assert.equal(await outer("#scene").inputValue(),"agent");
    assert.equal(await outer("#switches button").count(),4);
    for(const width of [1440,390,320]) {
      await page.setViewportSize({width,height:width===1440?920:844});
      for(const scene of templates) {
        await choose(scene);
        if(width===1440) {
          await verify(scene,"modern");
          assert.equal(await outer("#pin").getAttribute("aria-pressed"),"false");
          if(scene==="agent")await inner('.pm-step[data-step="R-260618-1024-2"]').click();
          if(scene==="project")await inner('.wf-filter[data-field="group"][data-id="2"]').click();
          if(scene==="launch")await inner("#scope").selectOption("p1");
        }
        for(const mode of modes) {
          await switchTo(scene,mode);
          await checkWidth(scene,mode,width);
          if(scene==="agent")assert.equal(await inner(".prism-lab [data-step][aria-pressed=true]").getAttribute("data-step"),"R-260618-1024-2");
          if(scene==="project")assert.equal(await inner(".task-card").count(),4);
          if(scene==="launch")assert.equal(await inner("#scope").inputValue(),"p1");
        }
      }
    }

    await page.setViewportSize({width:1440,height:920});
    const locks={agent:"brand",project:"explore",launch:"classic"};
    for(const scene of templates){
      await choose(scene);
      await switchTo(scene,locks[scene]);
      await outer("#pin").click();
      assert.equal(await outer("#pin").getAttribute("aria-pressed"),"true");
      await switchTo(scene,"modern");
    }
    await page.reload();
    for(const scene of templates){
      await choose(scene);
      await verify(scene,locks[scene]);
      assert.equal(await outer("#pin").getAttribute("aria-pressed"),"true");
      await switchTo(scene,"modern");
      await outer("#info").click();
      await outer("#restore").click();
      await verify(scene,locks[scene]);
      if(scene==="launch")continue;
      const target=scene==="agent"?'.nav-item[href="#runs"]':'.routes [data-id="list"]';
      const home=scene==="agent"?'.nav-item[href="#workspace"]':'.routes [data-id="board"]';
      await inner(target).click();
      await verify(scene,locks[scene],"classic");
      assert.match(await outer("#info").getAttribute("aria-label"),/经典稳健/);
      await inner(home).click();
      await verify(scene,locks[scene]);
    }
    await outer("#pin").click();
    await page.reload();
    await verify("launch","modern");
    assert.equal(await outer("#pin").getAttribute("aria-pressed"),"false");
    await choose("project");
    await verify("project","explore");
    assert.deepEqual(failures,[]);
    console.log(engine,"mode lab · 3 templates × 4 modes × 3 widths, retained state, isolated locks, route fallback and restore passed");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
