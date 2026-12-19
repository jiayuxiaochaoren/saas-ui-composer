"use strict";
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html")).href;
async function run() {
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 950 },
      reducedMotion: "no-preference",
    });
    const errors = [];
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    await p.goto(url + "?tool=cards");
    const text = (s) => p.locator(s).textContent();
    const clock = () => text(".dc-clock output");
    const peak = "15:00 · 146 次 · 12 分钟";
    assert.equal(await clock(), peak);
    await p.hover('[data-dc-hour="3"]');
    assert.match(await clock(), /10:00 · 115 次 · 9 分钟/);
    await p.mouse.move(1, 1);
    await p.waitForFunction(
      (s) => document.querySelector(".dc-clock output").textContent === s,
      peak,
    );
    await p.click('[data-dc-hour="2"]');
    await p.keyboard.press("ArrowLeft");
    assert.match(await clock(), /^08:00/);
    await p.keyboard.press("End");
    assert.match(await clock(), /^21:00/);
    assert.equal(await p.locator("[data-dc-hour][aria-pressed=true]:focus").count(), 1);
    const cue = (button, target) =>
      p.evaluate(
        ([button, target]) => {
          document.querySelector(button).click();
          return document
            .querySelector(target)
            .getAnimations()
            .map((a) => a.id)
            .filter((id) => id.startsWith("orbit-"));
        },
        [button, target],
      );
    await p.click("#dc-flag");
    await p.waitForSelector('[data-dc-case="0"]:focus');
    assert.deepEqual(await cue("[data-dc-claim]", ".dc-strands"), ["orbit-ribbon"]);
    await p.click("#dc-flag");
    await p.waitForSelector('[data-dc-case="1"]:focus');
    assert.match(await text("#dc-reason"), /席位/);
    await p.keyboard.press("Tab");
    await p.click("[data-dc-claim]");
    await p.click('[data-dc-case="2"]');
    assert.match(await text("#dc-reason"), /增购/);
    await p.click("[data-dc-claim]");
    for (const s of [".dc-hero strong", "#dc-flag strong"]) assert.equal(await text(s), "00");
    assert.equal(await text("#dc-flag small"), "全部已接手");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.waitForFunction(() => matchMedia("(prefers-reduced-motion:reduce)").matches);
    assert.deepEqual(await cue("[data-dc-claim]", ".dc-strands"), []);
    assert.equal(await text("#dc-flag strong"), "01");
    assert.equal(await p.locator("[data-dc-case][data-mine]").count(), 2);
    const widths = [320, 350, 375, 390, 425, 470, 512, 736, 820, 900, 1024, 1280, 1440, 1920, 2560];
    for (const width of widths) {
      await p.setViewportSize({ width, height: 860 });
      const overflow = await p.evaluate(() => {
        const issues = [
          ...document.querySelectorAll(
            ".dc-stage,.dc-account,.dc-line,.dc-clock,.dc-controls,.dc-queue button,.dc-bar,.dc-age",
          ),
        ]
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => [el.className, el.scrollWidth, el.clientWidth]);
        const flag = document.querySelector("#dc-flag");
        const label = document.createRange();
        label.selectNodeContents(flag.querySelector("small"));
        const fold = getComputedStyle(flag, "::before");
        const start = flag.getBoundingClientRect().left + parseFloat(fold.left);
        if (!Number.isFinite(start) || start < label.getBoundingClientRect().right)
          issues.push(["texture overlaps label", start, label.getBoundingClientRect().right]);
        for (const card of document.querySelectorAll(".dc-account")) {
          const bounds = card.getBoundingClientRect();
          const arrow = card.querySelector(".dc-entry").getBoundingClientRect();
          if (
            Math.abs(bounds.bottom - arrow.bottom) > 1 ||
            Math.abs(bounds.right - arrow.right) > 1
          )
            issues.push(["corner", card.dataset.dcType]);
          for (const label of card.querySelectorAll("strong,.dc-change")) {
            const rect = label.getBoundingClientRect();
            if (rect.bottom > arrow.top - 6 && rect.right > arrow.left - 9)
              issues.push([
                "clearance",
                card.dataset.dcType,
                rect.right,
                rect.bottom,
                arrow.left,
                arrow.top,
              ]);
          }
        }
        if (document.documentElement.scrollWidth > innerWidth + 1) issues.push("page");
        return issues;
      });
      assert.deepEqual(overflow, [], String(width) + " " + JSON.stringify(overflow));
      if (width === 320) {
        await p.click('[data-dc-step="1"]');
        assert.match(await clock(), /^07:00/);
        await p.click('[data-dc-step="-1"]');
        assert.match(await clock(), /^21:00/);
      }
    }
    for (const t of ["新购", "续费", "增购", "all"]) {
      await p.goto(url + "?tool=cards&item=dc-money");
      const sel = '[data-dc-type="' + t + '"]';
      const amount = await text(sel + " strong");
      await p.click(sel);
      assert.equal(await p.inputValue("#filter-type"), t);
      assert.equal(await text(".reconciliation strong"), amount);
    }
    await p.goto(url + "?tool=actions");
    const mark = () => cue('[data-qa="save"]', '[data-qa="save"] svg');
    assert.deepEqual(await mark(), []);
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.waitForFunction(() => !matchMedia("(prefers-reduced-motion:reduce)").matches);
    assert.deepEqual(await mark(), ["orbit-mark"]);
    assert.deepEqual(await mark(), ["orbit-mark"]);
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      widths.length,
      "widths, 4 ledger totals, shift queue, undo, hourly navigation and motion settings passed",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
