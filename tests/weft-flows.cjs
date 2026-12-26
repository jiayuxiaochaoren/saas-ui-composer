// Run the offline collaboration template in a new browser profile. No server or live project writes.
"use strict";
const assert = require("node:assert/strict");
const {pathToFileURL} = require("node:url");
const {resolve} = require("node:path");
const auditGeometry = require("../saas-ui-composer/scripts/geometry-audit.js");
const url = pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets/project.html")).href;
const engine = process.env.ENGINE || "chromium";

(async () => {
  const browser = await require("playwright")[engine].launch({executablePath: process.env[engine.toUpperCase()]});
  try {
    const context = await browser.newContext({viewport:{width:1440, height:940}, reducedMotion:"reduce"});
    const page = await context.newPage();
    const errors = [];
    page.setDefaultTimeout(6400);
    page.on("pageerror", e => errors.push(e.message));
    page.on("request", r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
    const el = selector => page.locator(selector);
    const click = selector => el(selector).click();
    const box = el("#box");
    const form = kind => el('#box[open] form[data-kind="' + kind + '"]').waitFor();
    const submit = () => click("#box button[type=submit]");
    const close = async () => {
      await page.keyboard.press("Escape");
      await box.waitFor({state:"hidden"});
    };
    const row = id => '.record[data-key="' + id + '"]';
    const open = async id => {
      await click(row(id) + " [data-act=task]");
      await form("comment");
      assert.equal(await box.getAttribute("data-id"), id);
    };
    const controls = async (scope, ...requiredControls) => {
      const result = await page.evaluate(auditGeometry, {workspace:"#desk", main:".work-grid", scope, requiredControls});
      assert.deepEqual(result.controlIssues, []);
    };

    await page.goto(url + "?view=A#list");
    await el(".record").first().waitFor();
    await controls("#surface", "[data-page-size]");
    assert.equal(await el(".record").count(), 10);
    assert.ok(await el("[data-page-step=prev]").isDisabled());
    await click("[data-page-step=next]");
    assert.equal(await el(".record").count(), 8);
    assert.ok(await el("[data-page-step=next]").isDisabled());
    await open("SN-111");
    await close();
    assert.equal(await el(".op-pages [aria-current=page]").innerText(), "2");
    await page.selectOption("[data-page-size]", "20");
    assert.equal(await el(".record").count(), 18);
    await page.fill("#quick", "SN-115");
    assert.equal(await el(".record").count(), 1);
    await page.fill("#quick", "no-such-task");
    assert.equal(await el("#surface .empty").count(), 1);
    await click("#surface [data-act=clear]");
    await click("#tools [data-act=filter]");
    await form("filter");
    await controls("#box", "[name=owner]", "[name=group]", "[name=status]", "[name=risk]");
    await page.selectOption("#box [name=risk]", "blocked");
    await submit();
    assert.equal(await el(".record").count(), 4);

    // Blocking applies both to the quick action and to arbitrary status changes in the editor.
    await open("SN-115");
    assert.ok(await el("#box [data-act=advance]").isDisabled());
    await click("#box [data-act=edit]");
    await form("task");
    await controls("#box", "[name=owner]", "[name=status]", "[name=group]", "[name=priority]");
    await page.selectOption("#box [name=status]", "done");
    await submit();
    assert.match(await el("#box [role=alert]").innerText(), /前置任务/);
    await close();
    assert.match(await el(row("SN-115")).innerText(), /待开始/);
    await click("#chips [data-act=clear]");

    const editDeadline = async () => {
      await click(row("SN-111") + " [data-act=edit]");
      await form("task");
      await page.fill("#box [name=end]", "2026-09-21");
      await submit();
      await form("confirm");
    };
    await editDeadline();
    const impact = await box.innerText();
    assert.match(impact, /顺延 3 项/);
    assert.match(impact, /2026-09-29/);
    assert.match(impact, /超载/);
    for (const id of ["SN-115", "SN-117", "SN-118"])
      assert.ok(impact.includes(await el(row(id) + " b").innerText()));
    await click("#box [data-act=cancel-plan]");
    await form("task");
    assert.equal(await el("#box [name=end]").inputValue(), "2026-09-21");
    await close();
    assert.match(await el(row("SN-111")).innerText(), /9\/17/);
    assert.match(await el(row("SN-118")).innerText(), /9\/25/);
    await editDeadline();
    await submit();
    await box.waitFor({state:"hidden"});
    await page.reload();
    await page.selectOption("[data-page-size]", "20");
    for (const [id, range] of [["SN-111", "9/14 – 9/21"], ["SN-115", "9/22 – 9/23"],
      ["SN-117", "9/24 – 9/25"], ["SN-118", "9/28 – 9/29"]])
      assert.ok((await el(row(id)).innerText()).includes(range), id + " incorrect after reload");

    // The shifted dates must also reach the calendar, graph, and cross-project capacity ledger.
    const route = name => click('[data-act=route][data-id="' + name + '"]');
    await route("gantt");
    assert.match(await el('.ws-job-name[data-id="SN-115"]').getAttribute("aria-label"), /9\/22 – 9\/23/);
    await route("deps");
    assert.match(await el('.node[data-id="SN-118"]').innerText(), /9\/28 – 9\/29/);
    await route("load");
    const overloaded = '.ws-cell.ws-over[data-owner=u5][data-date="2026-09-22"]';
    assert.equal(await el(overloaded).innerText(), "11");
    await click(overloaded);
    await form("day");
    assert.match(await box.innerText(), /SN-115/);
    assert.match(await box.innerText(), /IS-206/);
    await click('#box [data-id="IS-206"]');
    await form("comment");
    await click("#box [data-act=back]");
    await form("day");
    assert.match(await el("#box-title").innerText(), /周朔.*2026-09-22/);
    await close();
    await route("list");

    await open("SN-111");
    const item = "核对 <A> & B 图组";
    const comment = "新日期已确认，保留 <A> 这版。";
    await page.fill("#box [name=item]", item);
    await click("#box [data-act=item]");
    const added = box.getByRole("checkbox", {name:item});
    await added.click();
    assert.ok(await added.isChecked());
    await page.fill("#box [name=comment]", comment);
    await submit();
    assert.equal(await box.locator(".comment p").last().innerText(), comment);
    await close();
    await page.reload();
    await page.fill("#quick", "SN-111");
    await open("SN-111");
    assert.ok(await added.isChecked());
    assert.equal(await box.locator(".comment p").last().innerText(), comment);
    await close();

    await click("#top [data-act=projects]");
    await click("#box [data-act=add-project]");
    await form("create");
    const projectName = "竹岭 <A> · 门店共创";
    const taskName = "核验线下试用装";
    await page.fill("#box [name=name]", projectName);
    await el("#box [name=members][value=u5]").check();
    await submit();
    assert.equal(await el("#heading h1").innerText(), projectName);
    assert.equal(await el("#surface .empty").count(), 1);
    await click("#heading [data-act=new]");
    await form("task");
    assert.equal(await el("#box [name=owner] option").count(), 2);
    await page.fill("#box [name=title]", taskName);
    await page.selectOption("#box [name=owner]", "u5");
    await page.fill("#box [name=start]", "2026-09-24");
    await page.fill("#box [name=end]", "2026-09-25");
    await submit();
    await box.waitFor({state:"hidden"});
    await page.reload();
    assert.equal(await el("#heading h1").innerText(), projectName);
    assert.equal(await el(".task-card").count(), 1);
    assert.match(await el(".task-card").innerText(), /周朔/);
    assert.equal(await el(".task-card strong").innerText(), taskName);

    const saved = () => page.evaluate(() => JSON.stringify(db));
    const snapshot = await saved();
    await page.goto(url + "?view=C&project=p1&access=read#board");
    assert.equal(await el("[data-act=new],[data-act=edit],[data-act=add-project]").count(), 0);
    assert.equal(await el('.task-card[draggable=true]').count(), 0);
    await click('.task-card[data-key="SN-111"] .card-hit');
    await form("comment");
    assert.ok(await added.isChecked());
    assert.ok(await added.isDisabled());
    assert.equal(await box.locator("[data-act=edit],[data-act=advance],[name=comment],[name=item]").count(), 0);
    await close();
    await click("#top [data-act=settings]");
    assert.equal(await box.locator("[data-act=role],[data-act=reset]").count(), 0);
    await close();
    assert.equal(await saved(), snapshot);
    assert.deepEqual(errors, []);
    await context.close();
    console.log(engine, "Weft · pagination, dependencies, schedule preview and commit, reload, discussion, project, task and read-only passed");
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
