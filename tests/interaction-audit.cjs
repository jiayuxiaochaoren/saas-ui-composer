// Negative controls for the checks used in the skill. No changes to the built examples.
"use strict";
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const audit = require("../saas-ui-composer/scripts/interaction-audit.js");
const engine = process.env.ENGINE || "chromium";

async function run() {
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  try {
    const page = await browser.newPage({ viewport: { width: 1680, height: 1020 }, reducedMotion: "reduce" });
    const url = pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets/production.html")).href;
    await page.goto(url + "#monitor");
    const target = '[data-station="2"]';
    const station = page.locator(target);
    const check = options => page.evaluate(audit, { target, maxAlpha: 0, ...options });
    await station.hover();
    const start = await check({ expect: ":hover" });
    assert.deepEqual(start.issues, []);
    const inject = async (css, pattern, options) => {
      const tag = await page.addStyleTag({ content: css });
      const result = await check(options);
      assert.match(result.issues.join(), pattern);
      await tag.evaluate(el => el.remove());
    };
    // Reproduce the original regression and variants on the same rendered target.
    await inject("#scene button:enabled:hover { background: var(--pf-hover); transition: none }", /热区背景/);
    await inject(target + "::after { content:''; position:absolute; inset:0; background:linear-gradient(black,grey); pointer-events:none }", /::after.*热区背景/);
    await inject(target + " { translate: 8px }", /位移/, { previous: start.box });
    await inject("body::before { content:''; position:fixed; inset:0; z-index:99999 }", /中心被遮挡/);
    const popup = { overlay: "#fake", marks: ".pf-tag", passive: true };
    await station.evaluate(el => {
      const hint = document.createElement("span");
      hint.id = "fake";
      hint.style.cssText = "position:absolute;inset:0;pointer-events:none;background:white";
      el.appendChild(hint);
    });
    assert.match((await check(popup)).issues.join(), /遮挡当前数据/);
    await inject("#fake {pointer-events:auto!important}", /拦截指针/, popup);
    await inject("#fake {left:-200vw!important;transition:none!important}", /超出视口/, popup);
    assert.match((await check({ ...popup, cleared: true })).issues.join(), /数量异常/);
    assert.match((await check({ target: ".missing" })).issues.join(), /未找到/);
    console.log(engine + " interaction audit caught the opaque hover and eight related failures");
  } finally { await browser.close(); }
}
run().catch(e => { console.error(e); process.exitCode = 1; });
