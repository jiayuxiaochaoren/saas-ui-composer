// Exercise the offline build with real input and fresh storage per scenario.
"use strict";
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const auditInteraction = require("../saas-ui-composer/scripts/interaction-audit.js");
const auditGeometry = require("../saas-ui-composer/scripts/geometry-audit.js");
const { seed } = require("../demo/agent-data.js");
const engine = process.env.ENGINE || "chromium";
const entry = pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets/agent.html")).href;
const [review, failed, unknown] = seed().runs;
const mark = (v, s) => '.lens[data-view="' + v + '"] button.station[data-step="' + s.id + '"]';

async function layout(page) {
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  const geometry = await page.evaluate(auditGeometry, {workspace:"#desk", main:".agent-grid.workspace"});
  assert.deepEqual(geometry.workspaceIssues, [], "Workspace at " + page.viewportSize().width);
  const issues = await page.evaluate(() => {
    const all = sel => [...document.querySelectorAll(sel)];
    const problems = [];
    for (const el of all(".lens,.lens-head,.lens-end,.lens-plot,.chat,.trace,.step-info,#composer")) {
      if (el.scrollWidth > el.clientWidth + 2) problems.push([el.className, "overflow", el.scrollWidth - el.clientWidth]);
    }
    const ids = all(".lens svg [id]").map(el => el.id);
    if (new Set(ids).size !== ids.length) problems.push("Duplicate SVG IDs");
    const nodes = all(".lens button.station").map(el => el.getBoundingClientRect());
    nodes.forEach((box, i) => {
      if (!box.width || !box.height || box.x < -1 || box.right > innerWidth + 1) problems.push(["Invisible step", i]);
      if (nodes.slice(i+1).some(b => Math.min(b.right,box.right) > Math.max(b.x,box.x) + 1 &&
          Math.min(b.bottom,box.bottom) > Math.max(b.y,box.y) + 1)) problems.push(["Overlapping steps", i]);
    });
    return problems;
  });
  assert.deepEqual(issues, [], "Prism at " + page.viewportSize().width + " " + JSON.stringify(issues));
}

async function exercise(browser, mode) {
  const mobile = mode === "touch";
  const context = await browser.newContext({
    viewport:mobile ? {width:390, height:844} : {width:1512, height:982},
    isMobile:mobile, hasTouch:mobile, reducedMotion:"reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", req => { if (/^https?:/.test(req.url())) errors.push(req.url()); });
  page.setDefaultTimeout(6000);
  const el = selector => page.locator(selector);
  const act = selector => mobile ? el(selector).tap() : el(selector).click();
  async function controls(...requiredControls) {
    await el(requiredControls[0]).waitFor();
    const audit = await page.evaluate(auditGeometry, {workspace:"#desk", main:".agent-grid", scope:"main", requiredControls});
    assert.deepEqual(audit.workspaceIssues, []);
    assert.deepEqual(audit.controlIssues, []);
  }
  async function confirm() {
    await act("#box[open] form button[type=submit]");
    await el("#box[open]").waitFor({state:"hidden"});
  }
  async function selected(step, count = 1) {
    const ids = await el(".lens button.station[aria-pressed=true]").evaluateAll(nodes => nodes.map(n => n.dataset.step));
    assert.deepEqual(ids, Array(count).fill(step.id));
    assert.equal(await el("#trace .step[aria-pressed=true]").getAttribute("data-step"), step.id);
    assert.equal(await el(".lens button.station").count(), count * 5);
  }
  async function view(key) {
    await act('[data-act=view][data-view="' + key + '"]');
    await el('.lens[data-view="' + key + '"]').waitFor();
    assert.equal(await el("[data-act=view][aria-pressed=true]").getAttribute("data-view"), key);
    await layout(page);
  }
  async function open(run) {
    await act('.thread[data-id="' + run.id + '"]');
    await el(".title-row .badge." + run.status).waitFor();
    assert.equal(await el(".title-row h1").textContent(), run.title);
    await selected(run.steps.find(s => s.status !== "done") || run.steps.at(-1));
  }
  async function inspect(step, key, count = 1) {
    const target = mark(key, step);
    if (mobile) await act(target);
    else {
      await el(target).scrollIntoViewIfNeeded();
      const before = await page.evaluate(auditInteraction, {target});
      assert.deepEqual(before.issues, []);
      await el(target).hover();
      const hover = await page.evaluate(auditInteraction, {target, expect:":hover", previous:before.box});
      assert.deepEqual(hover.issues, []);
      await el(target).press("Enter");
    }
    await selected(step, count);
    await act('[data-act=detail][data-value=output]');
    assert.equal(await el("#trace .snippet").textContent(), step.output);
  }

  try {
    await page.goto(entry + (mode === "read" ? "?access=read" : "?view=A"));
    await el(".lens").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    await selected(review.steps.at(-1));
    assert.equal(await el(".title-row h1").textContent(), review.title);
    assert.equal(await el("nav [href='#reviews'] em").textContent(), "3");
    if (mode === "read") {
      assert.ok(await el("#composer textarea").isDisabled());
      assert.equal(await el('[data-act=new]:enabled,#trace [data-act=approve],#trace [data-act=reject]').count(), 0);
      await inspect(review.steps[1], "A");
      await open(failed);
      assert.equal(await el("#trace [data-act=retry]").count(), 0);
      await act("nav [href='#tools']");
      await el('[data-act=toggle][data-id=library]').waitFor({state:"attached"});
      assert.equal(await el("[data-act=toggle]:enabled").count(), 0);
      assert.deepEqual(errors, []);
      return;
    }
    await layout(page);
    await inspect(review.steps[1], "A");
    await el("#composer textarea").fill("请保留标注的来源");
    await view("B");
    await selected(review.steps[1]);
    await act("[data-act=metric]");
    const tokens = await el(mark("B", review.steps[2]) + " small").textContent();
    assert.ok(tokens.includes(review.steps[2].tokens.toLocaleString("en-US")), tokens);
    await inspect(review.steps[2], "B");
    await view("C");
    await selected(review.steps[2]);
    assert.equal(await el(".core-brand strong").textContent(), "4 / 5");
    await inspect(review.steps[0], "C");
    await view("A");
    await act("[data-act=compare]");
    await el(".compare .lens").nth(1).waitFor();
    await act("[data-act=second][data-view=C]");
    await selected(review.steps[0], 2);
    await inspect(review.steps[2], "C", 2);
    await layout(page);
    assert.equal(await el("#composer textarea").inputValue(), "请保留标注的来源");
    if (mobile) {
      await page.setViewportSize({width:320,height:768});
      await layout(page);
      await inspect(review.steps[1], "A", 2);
      await page.setViewportSize({width:390,height:844});
    }
    await act(".lens[data-view=A] [data-act=compare]");
    await act(mark("A", review.steps.at(-1)));
    await selected(review.steps.at(-1));
    await act("#trace [data-act=approve]");
    await el("#box[open] form").waitFor();
    assert.ok((await el("#box").innerText()).includes(review.target));
    await confirm();
    await el(".title-row .badge.done").waitFor();
    await act('[data-act=detail][data-value=output]');
    assert.match(await el("#trace .snippet").textContent(), /模拟回执/);
    assert.equal(await el("nav [href='#reviews'] em").textContent(), "2");
    if (!mobile) {
      await open(failed);
      assert.equal(await el("#composer textarea").inputValue(), "");
      await act("#trace [data-act=retry]");
      if (await el("#box[open] form").count()) await confirm();
      await el(".title-row .badge.review").waitFor({timeout:12000});
      assert.equal(await el("#trace .step.done").count(), 4);
      await act('#trace .step[data-step="' + failed.steps[1].id + '"]');
      assert.match(await el("#trace .step-meta").textContent(), /2 次调用/);
      await open(unknown);
      assert.equal(await el("[data-act=retry]").count(), 0);
      await act("#trace [data-act=verify]");
      if (await el("#box[open] form").count()) await confirm();
      await el(".title-row .badge.done").waitFor();
      assert.match(await el("#trace .step-meta").textContent(), /1 次调用/);
      await act("nav [href='#runs']");
      await controls("#filter-status", "#filter-agent", "[data-page-size]");
      await act("main .op-number[data-page-to='3']");
      assert.equal(await el(".record-name").count(), seed().runs.length - 20);
      await el("#filter-status").selectOption("review");
      assert.equal(await el(".record-name").count(), 3);
      await el("#record-query").fill("不存在的记录");
      await el(".records").waitFor({state:"detached"});
      await act("[data-act=clear]");
      await el(".record-name").first().waitFor();
      assert.equal(await el(".record-name").count(), 10);
      await act("nav [href='#tools']");
      await controls("#tool-filter");
      await act("[data-act=toggle][data-id=library]");
      if (await el("#box[open] form").count()) await confirm();
      assert.equal(await el("[data-act=toggle][data-id=library]").getAttribute("aria-checked"), "false");
      await open({...review, status:"done"});
      await el("#composer textarea").fill("再核实一次竞品动态");
      await act("#composer [type=submit]");
      await el("#trace [data-act=manage]").waitFor();
      assert.match(await el("#trace .snippet").textContent(), /停用/);
      await act("#trace [data-act=manage]");
      await act("[data-act=toggle][data-id=library]");
      if (await el("#box[open] form").count()) await confirm();
      assert.equal(await el("[data-act=toggle][data-id=library]").getAttribute("aria-checked"), "true");
      await act(".thread:first-of-type");
      await el("#trace [data-act=retry]").waitFor();
    }
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
}

(async () => {
  const browser = await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try {
    for (const mode of ["desktop", "touch", "read"]) await exercise(browser, mode);
    console.log(engine, "Prism · linked views, approval, retry, receipt verification, tool access, touch and read-only passed");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
