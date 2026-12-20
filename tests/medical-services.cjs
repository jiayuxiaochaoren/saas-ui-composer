"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const url = pathToFileURL(
  path.resolve(__dirname, "../saas-ui-composer/assets/medical.html"),
).href;
const geometry = require("../saas-ui-composer/scripts/geometry-audit.js");

async function desk(browser, width) {
  const p = await browser.newPage({
    viewport: { width, height: 930 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(3200);
  const action = (k) => p.locator('[data-svc="' + k + '"]');
  const key = (k) => p.locator('[data-key="' + k + '"]');
  const summary = () => p.evaluate(() => Services.summary());
  const apply = async () => {
    await action("review").click();
    await action("apply").click();
  };
  const check = async () => {
    const audit = await p.evaluate(geometry, {
      workspace: "#workspace",
      main: "#content",
      requiredControls: [],
    });
    assert.deepEqual(audit.workspaceIssues, []);
    assert.deepEqual(audit.controlIssues, []);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth === innerWidth,
      ),
    );
  };
  const verify = async () => {
    assert(await action("review").isDisabled());
    for (const c of await p.locator("[data-verify]").all()) await c.check();
    assert(await action("review").isEnabled());
  };
  await p.goto(url + "#billing?patient=ZY061818");
  await check();
  const before = await summary();
  await action("review").click();
  await p.keyboard.press("Escape");
  assert.deepEqual(await summary(), before);
  await apply();
  const collected = await summary();
  assert.equal(collected.unpaid, before.unpaid - 1);
  assert.equal(Math.round(100 * (collected.net - before.net)), 46820);
  await key("待结算").click();
  await key("ZY061819").click();
  await apply();
  assert.equal((await summary()).refund, 317.6);
  await key("待结算").click();
  const id = await p
    .locator(".svc-choice[aria-pressed=true]")
    .getAttribute("data-key");
  await apply();
  assert.equal((await summary()).dispense, before.dispense + 1);
  await p.click(".svc-foot a");
  await p.waitForSelector(".svc-rx");
  await check();
  assert.match(await p.innerText(".svc-rx"), new RegExp(id));
  const count = () =>
    p
      .locator(".svc-hold .svc-meter b")
      .evaluateAll((nodes) => nodes.map((n) => Number(n.textContent)));
  const available = await count();
  await verify();
  await apply();
  assert.equal((await summary()).dispense, before.dispense);
  const left = await count();
  assert.equal(left[0], available[0] - 2);
  await apply();
  await verify();
  await apply();
  assert.deepEqual(await count(), left);
  await p.click(".svc-commit a");
  await p.waitForSelector(".svc-bill");
  await apply();
  assert((await summary()).refund > 317.6);
  await p.click('[data-svc="mode"][data-key="1"]');
  await key("退款").click();
  assert.equal(await p.locator("tbody tr").count(), 2);
  await check();
  await p.goto(url + "#pharmacy?view=stock");
  await key("待核验").click();
  assert.equal(await p.locator(".svc-lots article").count(), available.length);
  await check();
  await p.click('[data-svc="mode"][data-key="0"]');
  await p.fill("#svc-query", "missing");
  assert.equal(await action("review").count(), 0);
  await p.goto(url + "#hospital");
  await p.waitForSelector("#hp-zone");
  await check();
  assert.equal(await p.locator(".hp-beds a").count(), 24);
  assert.equal(await p.locator(".hp-matrix i").count(), 24);
  await p.selectOption("#hp-zone", "W09");
  assert.equal(
    await p.locator('.hp-beds a[href^="#beds?bed=W09-"]').count(),
    24,
  );
  const links = await p
    .locator(".hp-leave>a")
    .evaluateAll((nodes) => nodes.map((n) => n.hash.split("bed=")[1]));
  assert.deepEqual(
    links,
    await p.evaluate(() =>
      ward.beds
        .filter((b) => b.zone === "W09" && b.leave && !b.leaveDay)
        .sort((a, b) => a.leave.localeCompare(b.leave))
        .map((b) => b.id),
    ),
  );
  await p.keyboard.press("Control+k");
  await p.fill("#lookup", "303-02");
  const labels = await p.locator('.hp-hit[href^="#beds?bed="]').allInnerTexts();
  assert.equal(labels.length, 3);
  assert.equal(new Set(labels).size, 3);
  await p.fill("#lookup", "号楼");
  assert.equal(await p.locator(".hp-hit").count(), 8);
  await p.click('.matches [data-page-step=next]');
  assert.match(await p.innerText(".matches .orbit-pager"), /9–16/);
  await p.keyboard.press("Escape");
  const { patient, bed, location } = await p.evaluate(() => {
    const patient = ward.patients.find(
      (p) => p.status === "在院" && p.zone === "W23",
    );
    const bed = ward.beds.find(
      (b) => b.zone === "W09" && b.status === "可分配",
    );
    return {
      patient: patient.id,
      bed: bed.id,
      location: Ward.label(ward, bed.id),
    };
  });
  await p.goto(url + "#billing?patient=" + patient);
  await p.waitForSelector(".svc-bed");
  await check();
  assert.equal((await p.locator(".svc-choice").count()) <= 12, true);
  assert.equal(
    await p.locator(".svc-choice[aria-pressed=true]").getAttribute("data-key"),
    patient,
  );
  assert.equal(await action("review").count(), 0);
  await p.evaluate(
    ([id, bed]) => {
      Ward.act(ward, "transfer", bed, id);
      content();
    },
    [patient, bed],
  );
  assert((await p.innerText(".svc-bed")).includes(location));
  assert.equal(await p.getAttribute(".svc-bed a", "href"), "#beds?bed=" + bed);
  await p.fill("#svc-query", bed);
  assert.equal(await p.locator(".svc-choice").count(), 1);
  await p.evaluate(
    ([id, bed]) => {
      Ward.act(ward, "discharge", bed, id);
      Ward.act(ward, "clean", bed);
      Ward.act(
        ward,
        "reserve",
        bed,
        ward.patients.find((p) => p.status === "待分床").id,
      );
    },
    [patient, bed],
  );
  await p.goto(url + "#hospital");
  await p.waitForSelector("#hp-zone");
  assert.equal(await p.innerText(".hp-metrics .cool .value"), "440");
  await p.goto(url + "#billing?patient=" + patient);
  await p.waitForSelector(".svc-bed");
  assert((await p.innerText(".svc-bed")).includes(location));
  assert.equal(await p.locator(".svc-bed a").count(), 0);
  await apply();
  assert.match(await p.innerText(".svc-bed"), /出院时床位/);
  await p.goto(url + "#billing?patient=missing");
  await p.waitForSelector(".svc-blank");
  assert.equal(await action("review").count(), 0);
  assert.deepEqual(errors, []);
  await p.close();
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    for (const width of [1440, 390]) await desk(browser, width);
  } finally {
    await browser.close();
  }
  console.log("Cashier & pharmacy OK");
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
