"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      viewport: { width: 1500, height: 1024 },
      reducedMotion: process.env.FLOW_MOTION === "1" ? "no-preference" : "reduce",
    });
    p.setDefaultTimeout(3100);
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    const url = pathToFileURL(path.join(__dirname, "../index.html"));
    url.searchParams.set("tool", "flow");
    await p.goto(url.href);
    const get = (s) => p.locator("#jump-flow " + s);
    await get(".fk-grip").first().waitFor();
    assert.equal(await get(".kit-cell").count(), 8);
    const names = () => get(".fk-job span").allTextContents();
    const initial = await names();
    await get(".fk-grip").first().press("End");
    assert.deepEqual(await names(), [initial[1], initial[2], initial[0]]);
    await p.keyboard.press("Home");
    assert.deepEqual(await names(), initial);
    await get(".fk-nudge[data-shift='1']").first().click();
    assert.deepEqual(await names(), [initial[1], initial[0], initial[2]]);
    const grip = get(".fk-grip");
    await grip.first().scrollIntoViewIfNeeded();
    await get(".fk-list").evaluate((list) =>
      Promise.allSettled(list.getAnimations({ subtree: true }).map((a) => a.finished)),
    );
    const a = await grip.first().boundingBox(),
      b = await grip.nth(1).boundingBox();
    await p.mouse.move(a.x + 12, a.y + 12);
    await p.mouse.down();
    await p.mouse.move(a.x + 12, b.y + 12, { steps: 8 });
    await p.mouse.up();
    assert.deepEqual(await names(), initial);
    const guard = get(".fk-switch");
    await guard.click();
    assert.equal(await guard.getAttribute("aria-checked"), "false");
    await p.keyboard.press("Escape");
    assert(!(await get("#fk-guard-review").isVisible()));
    await guard.click();
    await get("#fk-guard-review .primary").click();
    assert.equal(await guard.getAttribute("aria-checked"), "true");
    await guard.click();
    assert.equal(await guard.getAttribute("aria-checked"), "false");

    const stack = get(".fk-stack");
    const boxes = get("#fk-picker input");
    await stack.click();
    await boxes.first().uncheck();
    await p.keyboard.press("Escape");
    await stack.click();
    assert(await boxes.first().isChecked());
    for (const el of (await boxes.all()).slice(0, 4)) await el.uncheck();
    assert(await get(".fk-apply").isDisabled());
    await boxes.last().check();
    await get(".fk-apply").click();
    assert.equal(await get(".fk-people").textContent(), "叶禾");

    const amount = get(".fk-total");
    await get(".fk-mask").click();
    assert.doesNotMatch(await amount.textContent(), /\d/);
    assert.equal(
      new Set(await get(".fk-bars i").evaluateAll((b) => b.map((el) => el.style.height))).size,
      1,
    );
    await get(".fk-mask").click();
    assert.equal(await amount.textContent(), "¥24,540");

    const history = get(".fk-history button");
    const active = () => get(".fk-shapes [aria-pressed=true]").textContent();
    await get("[data-shape='2']").click();
    await history.first().click();
    assert.equal(await active(), "折线");
    await history.last().click();
    assert.equal(await active(), "面积");
    await history.first().click();
    await get("[data-shape='0']").click();
    assert(await history.last().isDisabled());

    const label = get(".fk-name").first();
    const input = get(".fk-edit input").first();
    await label.click();
    for (const invalid of ["  ", "客户报价"]) {
      await input.fill(invalid);
      await input.press("Enter");
      assert.equal(await input.getAttribute("aria-invalid"), "true");
    }
    await input.press("Escape");
    assert.equal(await label.innerText(), "年度合同");
    await label.click();
    await input.fill("季度账单");
    await input.press("Enter");
    assert.equal(await label.innerText(), "季度账单");

    const unread = () => get("#fk-inbox [role=status]").textContent();
    await get("[data-group='0']").click();
    assert.equal(await unread(), "4 条未读");
    await get(".fk-all").click();
    assert.equal(await unread(), "0 条未读");
    await get("[data-group='1']").click();
    assert.equal(await unread(), "1 条未读");
    await get(".fk-archive").click();
    assert.equal(await get(".fk-stored").count(), 1);
    await get(".fk-archive").click();
    assert.equal(await get(".fk-stored").count(), 0);

    for (const width of [320, 390, 768, 1024, 1290, 1440, 1920, 2560]) {
      await p.setViewportSize({ width, height: 800 });
      await guard.click();
      await label.click();
      const overflow = await get(".kit-body").evaluateAll((nodes) =>
        nodes.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.parentElement.id),
      );
      assert.deepEqual(overflow, [], "overflow at " + width + " " + overflow);
      await input.press("Escape");
      await stack.click();
      await boxes.first().waitFor();
      await p.waitForFunction(() => document.querySelector("#fk-picker").style.top !== "");
      const panel = await get("#fk-picker").boundingBox();
      assert(
        panel.x >= 0 &&
          panel.x + panel.width <= width &&
          panel.y >= 0 &&
          panel.y + panel.height <= 800,
        JSON.stringify({ width, panel }),
      );
      await p.keyboard.press("Escape");
    }
    assert.deepEqual(errors, []);
    console.log("Orbit flow · 8 interactive examples, drag, keyboard and 8 viewport widths passed");
  } finally {
    await browser.close();
  }
}
run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
