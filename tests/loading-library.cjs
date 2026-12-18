"use strict";
const { chromium, webkit } = require("playwright");
const { readFileSync } = require("node:fs");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const assert = require("node:assert/strict");

async function run() {
  const web = process.env.ENGINE === "webkit";
  const b = web
    ? await webkit.launch()
    : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await b.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "no-preference",
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const open = async (file, tool) => {
      await p.goto(pathToFileURL(path.resolve(__dirname, "..", file)).href + "?tool=" + tool);
      await p.waitForSelector("[data-lib-tab=" + tool + "][aria-current]");
    };
    const root = p.locator("#jump-loading");
    const one = (s) => root.locator(s);
    const click = (s) => one(s).click();
    const checkMotion = () =>
      root.evaluate((r) =>
        [
          [".ui-spin", "::after"],
          [".ui-spokes"],
          [".ui-dots i"],
          [".ui-skeleton", "::before"],
          [".ui-wait-line", "::before"],
        ].map(([q, ps]) => getComputedStyle(r.querySelector(q), ps).animationName),
      );
    await open("index.html", "loading");
    assert((await checkMotion()).every((x) => x !== "none"));
    await click("[data-ld-motion]");
    assert((await checkMotion()).every((x) => x === "none"));
    await click("[data-ld-motion]");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.waitForSelector("[data-ld-motion]:disabled");
    assert((await checkMotion()).every((x) => x === "none"));
    for (const width of [320, 375, 390, 640, 768, 900, 1024, 1152, 1280, 1440, 1920, 2560]) {
      await p.setViewportSize({ width, height: 900 });
      const check = async (mode) => {
        await click("[data-ld-mode=" + mode + "]");
        return root.evaluate(async (el) => {
          await document.fonts.ready;
          const r = el.getBoundingClientRect(),
            fail = [];
          for (const e of el.querySelectorAll(
            ".ld-grid,button,.ld-types>div,.ld-row,.ld-stats,.ld-bottom,.ld-head,.ld-stats strong",
          )) {
            const box = e.getBoundingClientRect();
            if (!e.clientWidth) continue;
            if (
              e.scrollWidth > e.clientWidth + 1 ||
              box.left < r.left - 1 ||
              box.right > r.right + 1
            )
              fail.push(e.className + " " + e.textContent.slice(0, 15));
          }
          return {
            fail,
            heights: [...el.querySelectorAll(".ld-row,.ld-preview,.ld-grid")].map(
              (e) => e.offsetHeight,
            ),
          };
        });
      };
      const skeleton = await check("skeleton"),
        loaded = await check("loaded");
      assert.deepEqual(skeleton.fail, [], width + "px skeleton " + skeleton.fail);
      assert.deepEqual(loaded.fail, [], width + "px loaded " + loaded.fail);
      assert.deepEqual(skeleton.heights, loaded.heights, width + "px skeleton shift");
    }
    await p.setViewportSize({ width: 1440, height: 920 });
    await open("saas-ui-composer/assets/orbit.html", "actions");
    await p.keyboard.press("Control+k");
    const input = p.locator(".lib-find-body input");
    await input.fill("骨架屏");
    await p.keyboard.press("Enter");
    await p.waitForSelector("[data-lib-tab=loading][aria-current]");
    assert.equal(await one(".ld-skeleton[aria-hidden=true]").count(), 3);
    await click("[data-ld-replay]");
    assert.equal(await one("[data-ld-body]").getAttribute("aria-busy"), "true");
    await one("[data-ld-body][aria-busy=false] [data-receipt]").first().waitFor();
    await click("[data-ld-replay]");
    await one("[data-ld-body] [data-receipt]").first().focus();
    assert.equal(await one("[data-ld-body][aria-busy=true] [data-receipt]").count(), 3);
    await one("[data-ld-body][aria-busy=false] [data-receipt]:focus").waitFor();
    await p.keyboard.press("Enter");
    await p.waitForSelector("#sheet[open]");
    await p.keyboard.press("Escape");
    await click("[data-ld-mode=skeleton]");
    await click("[data-ld-replay]");
    await click("[data-ld-mode=skeleton]");
    assert.equal(await one("[data-ld-body]").getAttribute("aria-busy"), "false");
    const percent = async () =>
      Number(await one("[role=progressbar]").getAttribute("aria-valuenow"));
    assert.equal(await percent(), 60);
    await click("[data-ld-run]");
    await p.waitForFunction(
      () => Number(document.querySelector("[data-ld-percent]").innerText) > 60,
    );
    await click("[data-ld-run]");
    const paused = await percent();
    await p.waitForTimeout(400);
    assert.equal(await percent(), paused);
    await click("[data-ld-run]");
    await one("[aria-valuenow='100']").waitFor();
    const [file] = await Promise.all([p.waitForEvent("download"), click("[data-ld-run]")]);
    const rows = readFileSync(await file.path(), "utf8")
      .split("\r\n")
      .slice(1);
    assert.equal(rows.length, 90);
    assert.equal(
      rows.reduce((s, row) => s + Number(row.split(",").pop()), 0),
      395600,
    );
    assert.equal(await one("[data-ld-amount]").innerText(), "¥395,600");
    await click("[data-ld-reset]");
    assert.equal(await percent(), 0);
    assert.equal(await one(".ld-skeleton").count(), 3);
    await p.setViewportSize({ width: 375, height: 800 });
    for (const [term, key] of [
      ["步骤条", "imports"],
      ["批量导入", "imports"],
      ["配音", "templates"],
      ["半选", "batch"],
      ["标签", "actions"],
      ["spinner", "loading"],
    ]) {
      await p.click("[data-lib-find]");
      await input.fill(term);
      await p.keyboard.press("ArrowDown");
      await p.keyboard.press("Enter");
      const tab = p.locator("[data-lib-tab=" + key + "][aria-current]");
      await tab.waitFor();
      const visible = await tab.evaluate((e) => {
        const t = e.getBoundingClientRect(),
          nav = e.parentElement.getBoundingClientRect();
        return t.left >= nav.left - 1 && t.right <= nav.right + 1;
      });
      assert(visible, key + " index clipped");
    }
    await p.setViewportSize({ width: 1440, height: 900 });
    await p.goto(
      pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html")).href +
        "?tool=planner&scene=studio",
    );
    await p.waitForSelector("#brief");
    await p.evaluate(() =>
      document.querySelectorAll("#brief details").forEach((el) => (el.open = true)),
    );
    const field = (k) => p.locator("#brief [name=" + k + "]");
    await field("customName").fill("片段核对");
    await field("customKind").selectOption("import");
    await field("field-completed").fill("已核对片段数");
    await field("field-total").fill("本批片段数");
    assert.match(await p.innerText("#result"), /已核对片段数/);
    await field("customName").fill("合成配音");
    await field("customKind").selectOption("loading");
    assert.equal(await field("field-completed").inputValue(), "");
    assert.equal(await field("field-total").inputValue(), "");
    assert.match(await p.innerText("#result"), /不定进度/);
    await field("customKind").selectOption("import");
    await field("customName").fill("片段核对");
    assert.equal(await field("field-completed").inputValue(), "已核对片段数");
    await p.click("[data-do=clear-fields]");
    await field("customName").fill("合成配音");
    await field("customName").fill("片段核对");
    assert.equal(await field("field-completed").inputValue(), "");
    assert.deepEqual(errors, []);
    console.log(
      (web ? "WebKit" : "Chromium") +
        " loading: 12 widths, skeleton stability, reduced motion, refresh focus, task controls and CSV, searchable component navigation passed",
    );
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
