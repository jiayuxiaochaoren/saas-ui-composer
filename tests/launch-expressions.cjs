// Exercise the same A workspace in four skins, with no synthetic writes to store or DOM.
"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { captureVisual, reviewVisuals, previewCSS } = require("../saas-ui-composer/scripts/visual-audit.js");
const { expressionTokens } = require("../saas-ui-composer/scripts/component.js");
const engine = process.env.ENGINE || "chromium";
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/launch.html")).href;
const studies = { A1:"refined", A2:"airy", A3:"finance", A4:"data" };
const palette = ["canvas","surface","soft","line","hair","ink","deep","accent","muted","slate","red","teal","sea"];
const sections = [".feature",".distribution",".projects-block",".todo-block",".key-block",".rank-block"];
async function sample(page, name) {
  await page.evaluate(() => document.fonts.ready);
  const snap = await page.evaluate(captureVisual, {
    root: ".pane", name, sections, palette, title: ".title h2",
    primary: ".metric[aria-pressed=true] strong", secondary: ".metric[aria-pressed=false] strong",
    marks: ".column i, .dot .phase", actions: "[data-act], [data-task]",
  });
  const shared = await page.evaluate(() => {
    const d = context();
    const controls = [...document.querySelectorAll("#rail nav button,#heading button,.pane button,.pane input")];
    const actions = [...new Set(controls.map(b => b.dataset.task || b.dataset.act+"/"+b.dataset.id))];
    const displayed = sel => [...document.querySelectorAll(".pane "+sel)].map(n => n.innerText);
    return {
      records: [...d.rows, ...d.keywords, ...d.tasks, ...db.links], actions,
      state: { days: state.days, scope: state.scope, selected: d.selected.id, metric: state.metric,
        metrics:displayed(".metric strong"), tasks:displayed(".todo label"),
        keys:displayed(".key-name"), sites:displayed(".identity b"), dates: displayed(".column small"),
        labels: [...document.querySelectorAll(".pane .dot,.pane .column")].map(n => n.ariaLabel || n.getAttribute("aria-label")) },
    };
  });
  if (name !== "A") {
    const expected = expressionTokens(studies[name]);
    const tokens = await page.locator(".pane").evaluate((el, keys) => {
      const css = getComputedStyle(el);
      return Object.fromEntries(keys.map(k => [k, css.getPropertyValue("--"+k).trim()]));
    }, Object.keys(expected));
    assert.deepEqual(tokens, expected);
  }
  return { ...snap, ...shared };
}
async function bounds(page) {
  const problems = await page.evaluate(() => {
    const bad = [];
    if (innerWidth>=951 && document.querySelectorAll(".split .editor").length===2) {
      const [a,b]=[...document.querySelectorAll(".split .editor")].map(el=>
        [...el.children].map(child=>child.getBoundingClientRect()));
      if (a.length!==6 || b.length!==6 || a.some((r,i)=>Math.abs(r.y-b[i].y)>1 || Math.abs(r.height-b[i].height)>1))
        bad.push(["paired rows",a.map(r=>r.y),b.map(r=>r.y)]);
    }
    const queries = "html, #top, #main, .pane, .panel, .compare-label, .metric, .legend, .keyword-row, .project-row, .matrix, .todo";
    for (const n of document.querySelectorAll(queries)) {
      if (n.scrollWidth > n.clientWidth+2) bad.push([n.id || n.className, n.scrollWidth - n.clientWidth]);
    }
    for (const n of document.querySelectorAll(".metric strong, .column small")) {
      if(!n.offsetWidth) continue;
      const r = n.getBoundingClientRect(), p = n.closest(".feature").getBoundingClientRect();
      if (r.right>p.right || r.left<p.left) bad.push(["label",n.innerText]);
      const next = n.parentElement.nextElementSibling?.querySelector(n.tagName);
      if(next?.offsetWidth && r.right > next.getBoundingClientRect().left) bad.push(["overlap", n.innerText]);
    }
    return bad;
  });
  assert.deepEqual(problems, [], page.url()+" at "+page.viewportSize().width+" "+JSON.stringify(problems));
}
async function run(browser) {
  const page = await browser.newPage({reducedMotion:"reduce", viewport:{width:1512,height:982}});
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", e=>errors.push(e.message));
  try {
    const ui = s => page.locator(s);
    const view = async key => {
      await ui('#variants [data-view="'+key+'"]').click();
      assert.equal(await ui("#main").getAttribute("data-view"),key);
    };
    await page.goto(url+"?view=A");
    const original=await sample(page,"A");
    await ui('[data-act="editions"]').press("Enter");
    for(const width of [1512,390,320,775,1024,1440,2560]){
      await page.setViewportSize({width,height:950});
      await ui(".editions").click();
      const base=await sample(page,"A");
      await ui(".editions").click();
      const samples=[];
      for(const key of Object.keys(studies)){
        await view(key);
        const s=await sample(page,key);
        for(const invariant of ["palette","records","actions","state"])
          assert.deepEqual(s[invariant],original[invariant],key+" changed "+invariant);
        assert.deepEqual(s.layout,base.layout);
        samples.push(s);
        await bounds(page);
        if(width<=390) {
          for (const id of ["impressions","revenue","clicks"]) {
            await ui('.metric[data-id="'+id+'"]').click();
            await bounds(page);
          }
        }
      }
      const result=reviewVisuals(samples);
      assert(result.pass, width+" "+result.issues.join("\n"));
      assert.deepEqual(result.warnings,[]);
    }
    await page.setViewportSize({width:1512,height:950});
    const outlines = () => page.evaluate(() => [".todo input:not(:checked)", ".dot .s0"].map(
      sel=>getComputedStyle(document.querySelector(sel)).borderTopColor));
    const visibleBorders = await outlines();
    const flat=await page.addStyleTag({content:previewCSS.flat});
    assert.deepEqual(await outlines(),visibleBorders);
    assert.equal(await ui(".feature").evaluate(n=>getComputedStyle(n).borderTopColor),"rgba(0, 0, 0, 0)");
    await flat.evaluate(n=>n.remove());
    await ui(".editions").click();
    assert.equal(await ui("#main").getAttribute("data-view"),"A");
    await ui(".editions").click();
    await ui("#top .compare").click();
    const panes=()=>ui(".pane").evaluateAll(nodes=>nodes.map(n=>n.dataset.composition));
    assert.deepEqual(await panes(),["A1","A2"]);
    await ui(".vA1 [data-task=t3]").check();
    assert(await ui(".vA2 [data-task=t3]").isChecked());
    await ui(".vA2 [data-act=metric][data-id=revenue]").click();
    assert.equal(await ui(".metric[aria-pressed=true][data-id=revenue]").count(),2);
    await ui("[data-compare='1']").selectOption("A3");
    await ui("[data-act=swap]").click();
    assert.deepEqual(await panes(),["A3","A1"]);
    await view("A4");
    await ui("#days").selectOption("7");
    await ui("#scope").selectOption("p5");
    assert.equal(await ui(".column").count(),14);
    assert.equal(await ui(".dot").count(),2);
    await ui(".vA4 .column").first().press("Enter");
    assert.match(await ui("#box-title").textContent(),/当日表现/);
    await page.keyboard.press("Escape");
    await ui(".vA1 .dot").click();
    assert.match(await ui("#box").innerText(),/PixNest/);
    await page.keyboard.press("Escape");
    await ui("#scope").selectOption("");
    assert(await ui(".vA4 [data-task=t3]").isChecked());
    await ui(".vA1 [data-act=save]").first().click();
    assert.equal(await ui(".vA4 [data-act=save][data-id=k1]").count(),0);
    for(const [l,r] of [["A1","A2"],["A3","A4"],["A5","A6"]]){
      await ui("[data-compare='0']").selectOption(l);
      await ui("[data-compare='1']").selectOption(r);
      for(const w of [320,390,760,950,951,1060,1280,1512,1920,2560,3440]){
        await page.setViewportSize({width:w,height:940});
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        await bounds(page);
      }
    }
    assert.deepEqual(errors,[]);
  } finally {await page.close()}
}

(async()=>{
  const browser=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try{await run(browser);console.log(engine,"A1–A4 · palette, content, actions, hierarchy and drill-down. A1–A6 · aligned pairs and viewport passed")}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
