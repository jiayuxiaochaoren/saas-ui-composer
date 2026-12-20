"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const Clinic = require("../demo/medical-data.js");
const geometry = require("../saas-ui-composer/scripts/geometry-audit.js");
const url = pathToFileURL(
  path.resolve(__dirname, "../saas-ui-composer/assets/medical.html"),
).href;
const required = {
  overview: ["#scope"],
  appointments: ["#scope", "#doctor", "[data-page-size]"],
  queue: ["#scope", "#doctor"],
  schedule: ["#scope"],
  patients: ["#scope", "#doctor", "[data-page-size]"],
  activity: ["#scope", "#event-type", "[data-page-size]"],
  filteredActivity: ["#scope", "#event-type"],
  booking: ["sex", "dept", "doctor", "time", "kind"].map(
    (name) => '#booking select[name="' + name + '"]',
  ),
};

async function exercise(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("request", (r) => {
    if (r.url().split(/[?#]/)[0] !== url) errors.push(r.url());
  });
  const el = (selector) => page.locator(selector);
  const click = (selector) => el(selector).click();
  const text = (selector) => el(selector).textContent();
  const show = (selector) => el(selector).waitFor();
  const close = () => page.keyboard.press("Escape");
  const select = (selector, value) => el(selector).selectOption(value);
  const check = async (section) => {
    await page.evaluate(() => document.fonts.ready.then(() => {}));
    const { workspaceIssues, controlIssues, controls } = await page.evaluate(
      geometry,
      {
        workspace: "#workspace",
        main: "#content",
        minInset: 12,
        minGap: 8,
        requiredControls: required[section],
      },
    );
    const context = JSON.stringify({ width, section, controls });
    assert.deepEqual(workspaceIssues, [], context);
    assert.deepEqual(controlIssues, [], context);
    assert.equal(controls.length, required[section].length, context);
  };
  const fieldStates = async (section, selector) => {
    const field = el(selector);
    const initial = await field.boundingBox();
    await field.hover();
    await check(section);
    await page.mouse.move(0, 0);
    await field.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    assert.ok(await field.evaluate((node) => node === document.activeElement));
    await check(section);
    const focused = await field.boundingBox();
    assert.equal(focused.width, initial.width);
    assert.equal(focused.height, initial.height);
  };
  const view = async (key) => {
    await show('#main[data-view="' + key + '"]');
    assert.equal(
      await el("#rail nav [aria-current=page]").getAttribute("href"),
      "#" + key,
    );
    await check(key);
  };
  const go = async (key) => {
    if (width < 600) await click("#top [data-action=menu]");
    await click('#rail nav [href="#' + key + '"]');
    await view(key);
  };
  const seed = Clinic.create();
  const count = (items) => [
    items.filter((v) => v.status !== "已取消").length,
    items.filter((v) => v.arrived).length,
    items.filter((v) => v.status === "候诊中").length,
    items.filter((v) => v.status === "已完成").length,
  ];
  const metrics = async () =>
    (await el(".metric .value").allTextContents()).map(Number);

  await page.goto(url+"#overview");
  await view("overview");
  assert.deepEqual(await metrics(), count(seed.visits));
  assert.equal(await el(".load-row").count(), Clinic.depts.length);
  const doctor = seed.doctors[0];
  await select("#scope", doctor.dept);
  await fieldStates("overview", "#scope");
  const deptDoctors = seed.doctors.filter((d) => d.dept === doctor.dept);
  const scoped = seed.visits.filter((v) =>
    deptDoctors.some((d) => d.id === v.doctor),
  );
  assert.deepEqual(await metrics(), count(scoped));
  assert.equal(await el(".load-row").count(), deptDoctors.length);
  await select("#scope", "");
  await click('[data-interval="30"]');
  const arrived = seed.visits.filter((v) => v.arrived);
  assert.deepEqual(
    (await el(".plot-panel .key b").allTextContents()).map(Number),
    ["初诊", "复诊"].map((k) => arrived.filter((v) => v.kind === k).length),
  );
  await el('[data-slot="480"]').press("Enter");
  const firstHalfHour = arrived.filter(
    (v) => v.arrived >= "08:00" && v.arrived < "08:30",
  );
  assert.deepEqual(
    (
      await el("dialog .matches [data-visit]").evaluateAll((rows) =>
        rows.map((r) => r.dataset.visit),
      )
    ).sort(),
    firstHalfHour.map((v) => v.id).sort(),
  );
  await close();

  await go("appointments");
  await click('[aria-label="下一页"]');
  await show('[aria-label="上一页"]:enabled');
  await el("#query").fill("不存在的记录");
  await show(".directory .empty");
  await click("[data-action=clear]");
  assert.equal(await el("#query").inputValue(), "");
  await select("#doctor", doctor.id);
  await click('[data-filter="预约中"]');
  assert.equal(
    await el("tbody tr").count(),
    seed.visits.filter((v) => v.doctor === doctor.id && v.status === "预约中")
      .length,
  );
  await click("[data-action=new]");
  await show("#booking");
  await select("#booking [name=dept]", "眼科");
  await select("#booking [name=doctor]", "D10");
  await fieldStates("booking", "#booking [name=doctor]");
  assert.deepEqual(
    await el("#booking [name=time] option").allTextContents(),
    Clinic.free(seed, "D10"),
  );
  await close();

  await go("schedule");
  await click("[data-rs-shift=pm]");
  assert.equal(
    await el("[data-rs-doctor]").count(),
    seed.doctors.filter((d) => d.slots.some((t) => t >= "14:00")).length,
  );
  await click("[data-rs-shift=all]");
  assert.equal(await el("[data-rs-doctor]").count(), seed.doctors.length);
  await click('[data-rs-doctor="' + doctor.id + '"]');
  await show('#roster-detail[data-doctor="' + doctor.id + '"]');
  await click("[data-rs-filter=free]");
  const free = Clinic.free(seed, doctor.id);
  assert.deepEqual(await el(".rs-slots time").allTextContents(), free);
  await click('.rs-slots [data-book-time="' + free[0] + '"]');
  await check("booking");
  assert.equal(await el("#booking [name=doctor]").inputValue(), doctor.id);
  assert.equal(await el("#booking [name=time]").inputValue(), free[0]);
  const name = "林＊云";
  await el("#booking [name=name]").fill(name);
  await el("#booking [name=age]").fill("31");
  await select("#booking [name=sex]", "女");
  await select("#booking [name=kind]", "复诊");
  await click("#booking [type=submit]");
  await show("dialog [data-op=arrive]");
  assert.equal(await text("dialog .person b"), name);
  assert.equal(await text("dialog .assigned b"), doctor.name);
  const id = await el("dialog [data-op=arrive]").getAttribute("data-id");
  assert.ok(id && !seed.visits.some((v) => v.id === id));
  await click("dialog [data-op=arrive]");
  await click("dialog [data-open-queue]");
  await view("queue");
  const selected = '#queue-detail[data-key="' + id + '"]';
  await show(selected);
  assert.equal(await text(selected + " .person b"), name);
  const ticket = await text(selected + " .ticket strong");
  assert.match(ticket, /^A\d{3}$/);
  await click(selected + " [data-op=call]");
  // The same physician cannot call two numbers at once. The blocked row
  // must lead back to the active ticket, not a different patient.
  const peer = seed.visits.find(
    (v) => v.doctor === doctor.id && v.status === "候诊中",
  );
  await click('.queue-extra [data-focus-id="' + peer.id + '"]');
  await show('#queue-detail[data-key="' + peer.id + '"] .busy-note');
  assert.equal(await el("#queue-detail [data-op=call]").count(), 0);
  await click('.busy-note [data-focus-id="' + id + '"]');
  await click(selected + " [data-op=recall]");
  await click(selected + " [data-op=return]");
  assert.equal(await text(selected + " .ticket strong"), ticket);
  await click(selected + " [data-op=call]");

  // A change of palette must keep the current queue item and its available actions.
  const colors = new Set();
  for (const theme of ["violet", "glass", "teal"]) {
    await click("#top [data-action=settings]");
    await click('[data-theme="' + theme + '"]');
    if (await el("dialog").isVisible()) await close();
    assert.equal(await el("html").getAttribute("data-palette"), theme);
    const start = el(selected + " [data-op=start]");
    await start.waitFor();
    colors.add(
      await start.evaluate((e) => getComputedStyle(e).backgroundColor),
    );
    await check("queue");
  }
  assert.equal(colors.size, 3);
  await click(selected + " [data-op=start]");
  await click(selected + " [data-op=finish]");
  await click("dialog footer [data-action=close]");
  await show(selected + " [data-op=finish]");
  await click(selected + " [data-op=finish]");
  await click("dialog [data-commit=finish]");
  assert.equal(await el('[data-select="' + id + '"]').count(), 0);
  await go("patients");
  await el("#query").fill(ticket);
  await click('[data-filter="已完成"]');
  assert.equal(await el(".file-row").count(), 1);
  await click('.file-row[data-visit="' + id + '"]');
  assert.equal(await text("dialog .identity .tag"), "已完成");
  const actions = [
    "finish",
    "start",
    "call",
    "return",
    "recall",
    "call",
    "arrive",
    "add",
  ];
  assert.deepEqual(
    await el("dialog .timeline li span").allTextContents(),
    actions.map((key) => Clinic.actions[key]),
  );
  await close();

  await go("activity");
  await el("#query").fill(id);
  assert.equal(await el(".log-row").count(), actions.length);
  await select("#event-type", Clinic.actions.finish);
  await check("filteredActivity");
  assert.equal(await el(".log-row").count(), 1);
  await click('.log-row[data-visit="' + id + '"]');
  assert.equal(await text("dialog .person b"), name);
  await close();
  await page.keyboard.press("Control+k");
  await el("#lookup").fill(id);
  await click('.matches [data-visit="' + id + '"]');
  assert.equal(await text("dialog .identity .tag"), "已完成");
  await close();

  await go("overview");
  const [total, inClinic, waiting, done] = count(seed.visits);
  assert.deepEqual(await metrics(), [
    total + 1,
    inClinic + 1,
    waiting,
    done + 1,
  ]);
  const later = seed.visits.find(
    (v) =>
      v.doctor === doctor.id && v.status === "预约中" && v.time > Clinic.now,
  );
  await click("#top [data-action=search]");
  await el("#lookup").fill(later.id);
  await click('.matches [data-visit="' + later.id + '"]');
  await click("dialog [data-op=cancel]");
  await click("dialog [data-commit=cancel]");
  await click("[data-action=new]");
  assert.equal(await el("#booking [name=doctor]").inputValue(), doctor.id);
  const updated = await el("#booking [name=time] option").allTextContents();
  assert.deepEqual(updated, [...free.slice(1), later.time].sort());
  await close();

  await click("#top [data-action=settings]");
  await click("dialog [data-action=reset]");
  await click("dialog [data-action=confirm-reset]");
  await view("overview");
  assert.deepEqual(await metrics(), count(seed.visits));
  await click("#top [data-action=search]");
  await el("#lookup").fill(id);
  await show("dialog .empty");
  await close();
  assert.deepEqual(errors, []);
  await page.close();
}

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    for (const width of [1440, 390]) {
      await exercise(browser, width);
      console.log(
        engine.name(),
        width,
        "medical overview, slots, check-in, queue, themes, history and reset passed",
      );
    }
  } finally {
    await browser.close();
  }
}

run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
