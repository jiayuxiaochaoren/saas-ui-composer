// Offline probes for stable padding, position and alignment across interaction states.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { chromium, webkit } = require("playwright");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
const file = (name) =>
  pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets", name + ".html")).href;

async function run() {
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({ reducedMotion: "reduce" });
    p.setDefaultTimeout(4000);
    let total = 0;
    const centered = { minInline: 5, minBlock: 3, balance: "both" };
    const pair = { minInline: 12, minBlock: 3, balance: "inline" };
    async function check(
      selector,
      rule,
      { focus = selector, pressed = false, selected = false } = {},
    ) {
      const target = p.locator(selector).filter({ visible: true }).first();
      const control = p.locator(focus).filter({ visible: true }).first();
      await p.mouse.move(1, 1);
      await p.keyboard.press("Tab");
      await p.evaluate(() => document.activeElement.blur());
      await target.evaluate(async (el) => {
        await document.fonts.ready;
        el.scrollIntoView({ block: "center", behavior: "instant" });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      });
      const surfaces = { control: { selector, ...rule } };
      const probe = async (state, previousSurfaces) => {
        const r = await p.evaluate(audit, {
          surfaces,
          previousSurfaces,
          scope: "body",
          main: "body",
          workspace: "body",
          minRatio: 0,
          controls: ".skip-select-probe",
        });
        if (r.issues.length)
          console.log(
            selector,
            state,
            previousSurfaces?.control[0],
            r.surfaces.control[0],
            await p.evaluate(() => [scrollY, document.activeElement.id]),
          );
        assert.deepEqual(
          r.issues,
          [],
          [selector, p.viewportSize().width, state, ...r.issues].join(" · "),
        );
        total++;
        return r.surfaces;
      };
      const restScroll = await p.evaluate(() => ({
        left: scrollX,
        top: scrollY,
        behavior: "instant",
      }));
      const base = await probe("rest");
      await target.hover();
      assert.ok(await target.evaluate((el) => el.matches(":hover")));
      await probe("hover", base);
      if (pressed) {
        await p.mouse.down();
        assert.ok(await target.evaluate((el) => el.matches(":active")));
        await probe("active", base);
        await p.mouse.move(1, 1);
        await p.mouse.up();
      }
      await p.mouse.move(1, 1);
      await p.keyboard.press("Tab");
      // Tab can scroll the previous focus target into view, particularly in WebKit.
      await control.evaluate((el, scroll) => {
        el.focus({ preventScroll: true });
        window.scrollTo(scroll);
      }, restScroll);
      assert.ok(await control.evaluate((el) => el.matches(":focus-visible")), focus);
      await probe("focus", base);
      if (selected) {
        await control.press("Space");
        assert.equal(await control.getAttribute("aria-pressed"), "true");
        await probe("selected", base);
      }
      return base.control[0];
    }
    for (const width of [1440, 390]) {
      await p.setViewportSize({ width, height: width === 1440 ? 980 : 844 });
      await p.goto(file("orbit") + "?tool=access");
      if (width === 1440) {
        await check(".workspace-switch", { ...pair, minBlock: 9, balance: "both" });
        for (const height of [620, 800, 900, 971, 980, 1017, 1031, 1081, 1201, 1251, 1341]) {
          await p.setViewportSize({ width, height });
          assert.ok(
            await p.locator("#rail").evaluate((el) => {
              const nav = el.querySelector("nav");
              return el.scrollHeight <= el.clientHeight + 1 &&
                el.querySelector(".rail-bottom").getBoundingClientRect().bottom <= innerHeight + 1 &&
                (innerHeight < 900 || nav.scrollHeight <= nav.clientHeight + 1);
            }),
            "Orbit rail overflow at height " + height,
          );
        }
        await p.setViewportSize({ width, height: 620 });
        await check(".workspace-switch", { ...pair, minBlock: 9, balance: "both" });
        await p.setViewportSize({ width, height: 980 });
      }
      await check("#ax-reveal", centered);
      await check("#ax-code", { minInline: 12, minBlock: 5, balance: "block" });
      await check(".ax-rule:has(input:enabled)", pairWithSwitch(), {
        focus: ".ax-rule input:enabled",
      });
      await check("#ax-login-form button.primary", centered, { pressed: true });
      // Loading changes the label and removes the icon. Only the frame must stay fixed.
      const login = await p.evaluate(() => {
        const button = document.querySelector("#ax-login-form button.primary");
        const rect = () => JSON.stringify(button.getBoundingClientRect());
        document.querySelector("#ax-fill").click();
        const before = rect();
        button.click();
        return [button.disabled, button.form.getAttribute("aria-busy"), before === rect()];
      });
      assert.deepEqual(login, [true, "true", true]);
      await p.locator("#ax-logout").click();
      await check("#catalog .live-stream button", pair);
      await check("#catalog .lib-entry", pair);
      await p.goto(file("orbit") + "?tool=appearance");
      await check(".look-grid .theme-choice", {
        minInline: 0,
        minBlock: 0,
        content: ".theme-art,.theme-caption",
      });
      await p.goto(file("hiring") + "#overview");
      if (width === 1440) await check(".h-faces", centered);
      await check("button.h-member", pair);
      await check('.h-foot button[data-page="candidates"]', centered);
      await p.goto(file("studio") + "#projects");
      await check(".vs-search", { minInline: 8, minBlock: 3, balance: "both" }, { focus: "#vs-q" });
      await check('[data-vs="rows"]', centered, { selected: true });
    }
    // The pipeline aside only mounts visually when its container reaches 1540px.
    const inset = { ...pair, minBlock: 4 };
    for (const [width, theme] of [
      [1860, "production"],
      [2560, "production"],
      [2560, "stats"],
    ]) {
      await p.setViewportSize({ width, height: 1280 });
      await p.goto(file("orbit") + "?theme=" + theme + "#pipeline");
      const rows = p.locator(".pipe-side [data-inset-row]:visible");
      assert.equal(await rows.count(), 8);
      const edges = await rows.evaluateAll((items) =>
        items.map((el) => {
          const rect = el.getBoundingClientRect();
          const title = el.closest(".card").querySelector("h2").getBoundingClientRect();
          return [
            title.left - rect.left,
            rect.right - title.right,
            el.scrollWidth - el.clientWidth,
          ];
        }),
      );
      for (const [left, right, overflow] of edges) {
        assert.ok(
          Math.abs(left - 14) < 0.5 && Math.abs(right - 14) < 0.5 && overflow <= 1,
          JSON.stringify({ width, left, right, overflow }),
        );
      }
      for (const selector of [
        ".rep-item:first-of-type",
        ".rep-item:nth-of-type(2)",
        ".rep-item:last-of-type",
        ".pipe-task:first-of-type",
        ".pipe-task:nth-of-type(3)",
        ".pipe-task:last-of-type",
      ]) {
        const m = await check(selector, { ...inset, minInline: 14 }, { pressed: true });
        assert.deepEqual([m.start, m.end], [14, 14]);
      }
      await p.locator(".rep-item").first().click();
      await check('.rep-item[aria-pressed="true"]', { ...inset, minInline: 14 });
      // Restore the owner filter before resizing on the same hash route.
      await p.locator('.rep-item[aria-pressed="true"]').click();
      assert.equal(await rows.count(), 8);
    }
    for (const width of [2560, 390]) {
      await p.setViewportSize({ width, height: width === 390 ? 844 : 1280 });
      await p.goto(file("orbit") + "?theme=production#overview");
      await check(".keys button", inset);
      await check(".ranking button.plain", inset);
      if (width === 2560) {
        await check(".movement button.plain", inset);
        await p.goto(file("orbit") + "?theme=production#ledger");
        await check(".ranking button.plain", inset);
        await p.goto(file("orbit") + "?theme=production#renewal");
        await check(".rn-payments button", inset);
        await check(".rn-agenda button", inset);
        await p.locator("button[data-tab=done]").first().click();
        await check(".rn-meeting:last-of-type", inset);
      }
      await p.goto(file("orbit") + "?theme=production#schedule");
      await check(".sc-focus .sc-entry", inset);
    }
    // Negative controls catch defects that checking computed CSS padding alone misses.
    await p.setContent(
      '<main><button id="probe" style="position:relative;display:flex;align-items:center;padding:8px 12px;gap:12px;border:0;direction:rtl">文字<span>图标</span><i>尾部</i></button></main>',
    );
    const surfaces = { probe: { selector: "#probe", ...centered } };
    const { surfaces: baseline, issues } = await p.evaluate(audit, { surfaces });
    assert.deepEqual(issues, []);
    await p.addStyleTag({
      content: "#probe{transform:translateY(-2px)} #probe span{transform:translateX(3px)}",
    });
    const shifted = await p.evaluate(audit, { surfaces, previousSurfaces: baseline });
    assert.match(shifted.issues.join(), /位置或尺寸变化/);
    assert.match(shifted.issues.join(), /相对边界发生位移/);
    await p.addStyleTag({ content: "#probe{padding-right:0!important}" });
    const edge = await p.evaluate(audit, { surfaces });
    assert.equal(edge.surfaces.probe[0].start, 0);
    assert.match(edge.issues.join(), /内距不足/);
    assert.match(edge.issues.join(), /留白失衡/);
    // Even a new unmarked row with a padded parent and bare text must fail.
    await p.setContent(
      '<main style="padding:24px"><button style="display:flex; justify-content:space-between; padding:10px 0; border:0; width:100%; height:52px">客户<span>今天</span></button></main>',
    );
    const missing = await p.evaluate(audit, { discoverRows: true });
    assert.match(missing.rowIssues.join(), /操作行内容贴边/);
    assert.equal(missing.rows[0].start, 0);
    const hidden = await p.evaluate(audit, { rows: ".not-visible" });
    assert.match(hidden.rowIssues.join(), /未找到可见/);
    console.log(
      engine.name(),
      total,
      "state checks passed, including control groups, fields, icons, buttons, cards, navigation, RTL and injected regressions",
    );
  } finally {
    await browser.close();
  }
}
function pairWithSwitch() {
  return { minInline: 12, minBlock: 8, content: "label > span, label > input" };
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
