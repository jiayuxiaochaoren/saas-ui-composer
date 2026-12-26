// Exercise the three A6 studies through the controls in the offline workspace.
"use strict";
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const auditInteraction = require("../saas-ui-composer/scripts/interaction-audit.js");
const { seed } = require("../demo/launch-data.js");
const engine = process.env.ENGINE || "chromium";
const url = pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets/launch.html")).href;
const studies = ["A6.1", "A6.2", "A6.3"];
const pane = key => '.pane[data-composition="' + key + '"]';

// Wait for the comparison grid to remeasure after a resize, including at the
// breakpoint where a left/right comparison becomes an upper/lower comparison.
async function bounds(page) {
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  const issues = await page.evaluate(() => {
    const problems = [];
    const rect = el => el.getBoundingClientRect();
    const all = selector => [...document.querySelectorAll(selector)];
    const overlaps = (r,s) => Math.min(r.right,s.right) > Math.max(r.x,s.x)+1 &&
      Math.min(r.bottom,s.bottom) > Math.max(r.y,s.y)+1;
    const grid = all(".pane .editor").map(el => [...el.children].map(rect));
    const ids = all(".pane svg [id]").map(el => el.id);
    if (new Set(ids).size !== ids.length) problems.push("Duplicate SVG references");
    for (const el of all("html,#main,#top,.brand-switch,.compare-label,.pane,.panel,.metric,.voyage-readout,.stage-row,.matrix-foot")) {
      if (el.scrollWidth > el.clientWidth + 2) problems.push([el.id || el.className, el.scrollWidth - el.clientWidth]);
    }
    for (const group of ["#heading button,#heading select,#heading h1", ".metric strong", ".day-target", "[data-act=market]", ".stage-row button"]) {
      const boxes = all(group).map(rect).filter(r => r.width && r.height);
      if (boxes.some((r,i) => boxes.slice(i+1).some(s => overlaps(r,s)))) problems.push(["Overlap", group]);
    }
    for (const rows of grid) {
      if (rows.length !== 6 || rows.some(r => !r.width || !r.height || r.left < -1 || r.right > innerWidth + 1))
        problems.push("Six visible panels expected");
      for (const [i, r] of rows.entries()) {
        if (rows.slice(i+1).some(s => overlaps(r,s))) problems.push(["Overlap", i]);
      }
    }
    if (grid.length === 2) {
      const [a,b] = grid;
      if (innerWidth >= 951) {
        if (a.some((r,i) => Math.abs(r.y-b[i].y) > 1 || Math.abs(r.height-b[i].height) > 1))
          problems.push(["Comparison rows", a.map(r => r.y), b.map(r => r.y)]);
      } else if (a.at(-1).bottom > b[0].top) problems.push("Stacked comparison overlaps");
    }
    const panels = grid.flat(), stage = rect(document.querySelector("#stage"));
    const width = Math.max(...panels.map(r => r.right)) - Math.min(...panels.map(r => r.left));
    if (stage.width >= 1280 && width < stage.width * .85) problems.push(["Unused workspace", width, stage.width]);
    return problems;
  });
  assert.deepEqual(issues, [], page.url() + " @ " + page.viewportSize().width + " " + JSON.stringify(issues));
}

async function exercise(browser, mobile) {
  const viewport = mobile ? { width:390, height:844 } : { width:1512, height:982 };
  const page = await browser.newPage({ viewport, isMobile:mobile, hasTouch:mobile, reducedMotion:"reduce" });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
  page.setDefaultTimeout(4000);
  const ui = selector => page.locator(selector);
  const act = selector => mobile ? ui(selector).tap() : ui(selector).click();
  const close = () => mobile ? act("#box [aria-label=关闭]") : page.keyboard.press("Escape");
  const panes = () => ui(".pane").evaluateAll(nodes => nodes.map(el => el.dataset.composition));
  const projects = seed().projects;
  async function inspectMarket(rows) {
    const target = '.vA6-2 [data-act=market][data-id="美国"]';
    if (mobile) await act(target);
    else {
      if (rows.length > 1) {
        await ui('.vA6-2 [data-act=market][data-id="日本"]').hover();
        assert.match(await ui(".atlas-caption strong").textContent(), /日本.*3 个站点/);
        assert.equal(await ui('.fleet .dot.is-market[data-market="日本"]').count(), 3);
        await ui('.fleet .dot[data-id="p5"]').hover();
        assert.match(await ui(".atlas-caption strong").textContent(), /美国.*6 个站点/);
        await page.mouse.move(0,0);
        assert.equal(await ui(".fleet .dot.is-market").count(), 0);
      }
      await ui(target).focus();
      assert.match(await ui(".atlas-caption strong").textContent(), /美国/);
      await ui(target).press("Enter");
    }
    const projectsInMarket = await ui("#box [data-act=project]").evaluateAll(nodes => nodes.map(n => n.dataset.id).sort());
    assert.deepEqual(projectsInMarket, rows.filter(p => p.market === "美国").map(p => p.id).sort());
    assert.match(await ui("#box").innerText(), /美国/);
    await act("#box [data-act=project][data-id=p5]");
    assert.equal(await ui("#box .summary-line b").textContent(), "PixNest");
    await close();
    if (!mobile) await ui(target + ":focus").waitFor();
  }
  async function snapshot(key, days=30, site="", metric="clicks") {
    const root = ui(pane(key));
    const rows = projects.filter(p => !site || p.id === site);
    const daily = rows.flatMap(p => p.daily.slice(-days));
    const sum = (items,name) => (name === "revenue" ? "$" : "") + items.reduce((n,d) => n+d[name],0).toLocaleString("en-US");
    const metrics = ["clicks","impressions","revenue"].map(name => sum(daily,name));
    assert.equal(await root.locator(".editor > .panel").count(), 6);
    assert.deepEqual(await root.locator("[data-act=metric] strong").allTextContents(), metrics);
    assert.equal(await root.locator("[data-act=metric][aria-pressed=true]").getAttribute("data-id"), metric);
    assert.equal(await root.locator("[data-act=day]").count(), days);
    const stages = await root.locator(".stage-row").evaluateAll(nodes => nodes.map(el => ({
      count:+el.querySelector(".stage-name strong").textContent,
      ids:[...el.querySelectorAll(".dot")].map(b => b.dataset.id).sort(),
    })));
    assert.deepEqual(stages, [0,1,2,3].map(i => {
      const ids = rows.filter(p => p.phase === i).map(p => p.id).sort();
      return { count:ids.length, ids };
    }));
    const lead = rows.filter(p => p.phase < 3).sort((a,b) => b.age-a.age)[0];
    if (lead) assert.equal(await root.locator(".stage-lead").getAttribute("data-id"), lead.id);
    else assert.equal(await root.locator(".stage-lead").count(), 0);
    if (key === "A6.1") assert.equal(await root.locator(".stage-row .dot svg").count(),rows.length);
    if (key === "A6.3") {
      const heights = await root.locator(".dot .beacon").evaluateAll(bars =>
        Object.fromEntries(bars.map(bar => [bar.parentElement.dataset.id,parseFloat(bar.style.height)])));
      const longest = Math.max(...rows.map(p => p.age));
      for (const p of rows) assert.equal(heights[p.id], Math.round(100*p.age/longest));
    }
    if (key === "A6.2") {
      assert.equal(await root.locator(".dot .port").count(),rows.length);
      assert.equal(await root.locator("[data-id=p5] .port").textContent(),"US");
      const markets = [...new Set(rows.map(p => p.market))];
      const values = await root.locator("[data-act=market]").evaluateAll(tags =>
        Object.fromEntries(tags.map(tag => [tag.dataset.id,tag.querySelector("b").textContent])));
      assert.deepEqual(Object.keys(values).sort(),markets.sort());
      for (const market of markets) {
        const data = rows.filter(p => p.market === market).flatMap(p => p.daily.slice(-days));
        assert.equal(values[market],sum(data,metric));
      }
    }
  }
  async function inspectDay(key) {
    const day = pane(key) + " .voyage-plot .day-target";
    const target = day + '[data-id="2"]';
    if (mobile) await act(target);
    else {
      const position = key === "A6.1" ? () => ui(".vA6-1 .voyage-plot .vessel").getAttribute("transform")
        : key === "A6.3" ? () => ui(".vA6-3 .voyage-plot .beam").getAttribute("d") : null;
      await ui(day + '[data-id="1"]').hover();
      const initial = position && await position();
      await ui(target).hover();
      if (position) {
        assert.ok(initial, key + " missing plot mark");
        assert.notEqual(await position(), initial, key + " graphic did not follow date");
      }
      const before = await page.evaluate(auditInteraction, {target, expect:":hover", maxAlpha:.12});
      assert.deepEqual(before.issues, []);
      await page.mouse.move(0,0);
      if (engine === "webkit") await ui(target).focus();
      else await ui(day + '[data-id="1"]').press("Tab");
      const focused = await page.evaluate(auditInteraction, {target, expect:":focus", maxAlpha:.12, previous:before.box});
      assert.deepEqual(focused.issues, []);
      assert.match(await ui(pane(key) + " .voyage-readout").textContent(), /01\/26.*80.*01\/19.*57/);
      assert.deepEqual(await ui(".voyage-readout").allTextContents(),Array(2).fill(await ui(pane(key)+" .voyage-readout").textContent()));
      assert.equal(await ui(".fleet .day-leader[data-id=p5]").count(),2);
      await page.keyboard.press("ArrowRight");
      for(const text of await ui(".voyage-readout").allTextContents()) assert.match(text,/01\/27/);
      await page.keyboard.press("ArrowLeft");
      await ui(target).press("Enter");
    }
    assert.match(await ui("#box-title").textContent(), /2025-01-26.*当日表现/);
    assert.deepEqual(await ui("#box .facts dd").allTextContents(), ["80","3,620","$19"]);
    await act("#box [data-act=project][data-id=p5]");
    assert.equal(await ui("#box .summary-line b").textContent(), "PixNest");
    await close();
    if (!mobile) await ui(target + ":focus").waitFor();
  }
  try {
    await page.goto(url + "?view=A6");
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await ui("#variants [data-view]").evaluateAll(nodes => nodes.map(el => el.dataset.view)),
      ["A1","A2","A3","A4","A5","A6"]);
    assert.ok(await ui(".vA6 .crossing").isVisible());
    await snapshot("A6");
    await act("[data-task=t3]");
    for (const key of studies) {
      const button = '.brand-switch [data-view="' + key + '"]';
      if (mobile) await act(button);
      else await ui(button).press("Enter");
      assert.deepEqual(await panes(), [key]);
      assert.equal(new URL(page.url()).searchParams.get("view"), key);
      assert.equal(await ui(button).getAttribute("aria-pressed"), "true");
      if (!mobile) assert.ok(await ui(button).evaluate(el => el.matches(":focus")));
      assert.ok(await ui("[data-task=t3]").isChecked());
      await snapshot(key);
      await bounds(page);
      if (mobile) {
        const picker = ui(".pick-date select");
        assert.ok(await picker.isVisible());
        await picker.selectOption("0");
        assert.match(await ui("#box-title").textContent(), /2025-01-01.*当日表现/);
        await close();
      }
      if (key === "A6.2") await inspectMarket(projects);
    }
    await act("#top .compare");
    assert.deepEqual(await panes(), ["A6.3","A6.1"]);
    await ui('[data-compare="1"]').selectOption("A6.2");
    assert.deepEqual(await panes(), ["A6.3","A6.2"]);
    await act("[data-act=swap]");
    assert.deepEqual(await panes(), ["A6.2","A6.3"]);
    if (mobile) {
      await act('[data-act=jump][data-id="1"]');
      await ui('[data-compare="1"]:focus').waitFor();
    }
    await act(".vA6-3 [data-act=metric][data-id=revenue]");
    await ui("#days").selectOption("14");
    for (const key of ["A6.2","A6.3"]) await snapshot(key,14,"","revenue");
    await ui("#scope").selectOption("p5");
    await ui("#days").selectOption("7");
    await act(".vA6-2 [data-act=metric][data-id=impressions]");
    for (const key of ["A6.2","A6.3"]) await snapshot(key,7,"p5","impressions");
    await inspectMarket(projects.filter(p => p.id === "p5"));
    await act(".vA6-3 [data-act=metric][data-id=clicks]");
    for (const key of ["A6.2","A6.3","A6.1"]) {
      if (key === "A6.1") await ui('[data-compare="0"]').selectOption(key);
      await snapshot(key,7,"p5");
      await inspectDay(key);
    }
    await ui("#scope").selectOption("");
    await act(".vA6-3 .stage-lead");
    assert.match(await ui("#box").innerText(), /Cropdeck[\s\S]*当前阶段 31 天/);
    await act("#box [data-act=advance]");
    await act("#box [data-form=advance] .primary");
    Object.assign(projects.find(p => p.id === "p18"), {phase:3, age:0});
    for (const key of ["A6.1","A6.3"]) await snapshot(key,7);
    await act('.vA6-3 .stage-name[data-id="3"]');
    assert.equal(await ui("#phase").inputValue(), "3");
    await page.goBack();
    await ui(".vA6-3").waitFor();
    assert.deepEqual(await panes(), ["A6.1","A6.3"]);
    await act(".vA6-1 [data-task=t3]");
    assert.equal(await ui(".vA6-3 [data-task=t3]").isChecked(), false);
    await act("#top .compare");
    await act("#variants [data-view=A6]");
    await snapshot("A6",7);
    await act("#variants [data-view=A5]");
    await snapshot("A5",7);

    // A newly registered market without coordinates or observations must
    // remain reachable without a fabricated marker on the map.
    await page.goto(url + "?view=A6.2");
    await act("#heading [data-act=new]");
    await ui("#box [name=name]").fill("Andes");
    await ui("#box [name=domain]").fill("andes.example");
    await ui("#box [name=market]").fill("智利");
    await act("#box [data-form=project] .primary");
    await close();
    await ui("#scope").selectOption({label:"Andes"});
    assert.equal(await ui(".atlas-pin").count(),0);
    assert.equal(await ui("[data-act=day]").count(),0);
    const uncharted = '.atlas-other [data-act=market][data-id="智利"]';
    assert.match(await ui(uncharted).getAttribute("aria-label"), /暂无观测/);
    await act(uncharted);
    assert.match(await ui("#box").innerText(), /Andes/);
    await close();

    if (!mobile) {
      for (const [i,key] of studies.entries()) {
        for (const query of ["", "&compare=" + studies[(i+1)%studies.length]]) {
          await page.goto(url + "?view=" + key + query);
          assert.deepEqual(await panes(), query ? [key,studies[(i+1)%studies.length]] : [key]);
          for (const width of [320,390,760,950,951,1060,1280,1512,1920,2560,3440]) {
            await page.setViewportSize({width,height:982});
            await bounds(page);
          }
          await act("#top .collapse");
          await bounds(page);
        }
      }
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

(async () => {
  const browser = await require("playwright")[engine].launch({ executablePath:process.env[engine.toUpperCase()] });
  try {
    await exercise(browser,false);
    await exercise(browser,true);
    console.log(engine, "A6.1–A6.3 desktop and touch · comparisons, filters, drill-down and responsive layout passed");
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
