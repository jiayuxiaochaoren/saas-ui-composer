"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const url = pathToFileURL(path.resolve(__dirname, "../index.html")).href;

async function run() {
  const webKit = process.env.ENGINE === "webkit";
  const browser = webKit
    ? await webkit.launch()
    : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(3200);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push("external request");
    });
    const queue = p.locator(".bx-panel");
    const one = (s) => queue.locator(s);
    const click = (s) => one(s).click();
    const rows = one("tbody tr");
    const selected = one("[data-bx-id]:checked");
    const input = one("[type=search]");
    const submit = one("[data-bx-apply]");
    const master = one("#bx-all");
    const sort = one("th.bx-money");
    const layout = async () => {
      const hazards = await queue.evaluate(async (root) => {
        await document.fonts.ready;
        const box = root.getBoundingClientRect();
        const result = [];
        for (const el of root.querySelectorAll("*")) {
          if (!el.clientWidth) continue;
          const r = el.getBoundingClientRect();
          if (
            el.scrollWidth > el.clientWidth + 1 ||
            r.left < box.left - 1 ||
            r.right > box.right + 1
          )
            result.push(el.outerHTML.slice(0, 60));
        }
        return result;
      });
      assert.deepEqual(hazards, [], p.viewportSize().width + " " + hazards.join(","));
    };
    await p.goto(url + "?tool=batch");
    await queue.waitFor();
    assert.equal(await rows.count(), 6);
    assert.equal(await one("[data-bx-id]:disabled").count(), 2);
    assert(await submit.isDisabled());
    await one("[data-bx-id]").first().press("Space");
    assert(await master.evaluate((e) => e.indeterminate));
    await click("[data-bx-sort]");
    assert.equal(await sort.getAttribute("aria-sort"), "descending");
    await click("[data-bx-sort]");
    assert.equal(await sort.getAttribute("aria-sort"), "ascending");
    assert.equal(await selected.getAttribute("data-bx-id"), "RC-60500");
    assert.equal(await rows.first().locator(".bx-money").innerText(), "¥2,080");
    await master.press("Space");
    assert.equal(await selected.count(), 4);
    assert.match(await one(".bx-summary").innerText(), /¥27,130/);
    await input.fill("云杉");
    assert.equal(await selected.count(), 1);
    await input.fill("");
    assert.equal(await selected.count(), 1);
    await click("[data-bx-clear]");
    assert.equal(await selected.count(), 0);
    await click("[data-bx-filter=pending]");
    await master.check();
    await submit.click();
    assert.equal(await rows.count(), 0);
    assert(await submit.isDisabled());
    assert(await master.isDisabled());
    assert.match(await one(".bx-history").innerText(), /¥27,130/);
    await click("[data-bx-filter=done]");
    assert.equal(await rows.count(), 6);
    assert(await master.isDisabled());
    await click("[data-bx-undo]");
    assert.equal(await rows.count(), 2);
    await input.fill("no result");
    await click("[data-bx-reset-filter]");
    assert.equal(await rows.count(), 6);
    await click("[data-receipt='RC-60500']");
    assert.match(await p.innerText("dialog[open]"), /RC-60500/);
    await p.keyboard.press("Escape");
    for (const width of [320, 345, 390, 520, 610, 768, 980, 1024, 1440, 2560]) {
      await p.setViewportSize({ width, height: 840 });
      await master.check();
      await layout();
      await master.uncheck();
      await layout();
    }
    for (const width of [390, 1440]) {
      await p.setViewportSize({ width, height: 840 });
      await click("#bx-columns");
      await one("#bx-options").waitFor();
      for (const key of ["date", "plan", "type"]) {
        await one("[data-bx-option=" + key + "]").uncheck();
        assert.equal(await one("td[data-bx-col=" + key + "]:visible").count(), 0);
        await layout();
      }
      await click("[data-bx-reset]");
      await p.keyboard.press("Escape");
      await one("#bx-options").waitFor({ state: "hidden" });
      assert.equal(await one("td[data-bx-col]:visible").count(), 18);
    }
    for (const theme of ["hiring", "commerce", "production"]) {
      await p.goto(url + "?theme=" + theme + "&tool=batch");
      await master.check();
      await layout();
    }
    assert.deepEqual(errors, []);
    console.log(
      (webKit ? "webkit" : "chromium") +
        " batch review: tri-state selection, filters, sort, details, undo, column visibility, themes and 10 widths passed",
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
