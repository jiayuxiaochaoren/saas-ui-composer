// Exercise the same exported browser functions used by a consuming project.
// No app build, network, live records or example-specific selectors required.
"use strict";
const assert = require("node:assert/strict");
const geometry = require("../saas-ui-composer/scripts/geometry-audit.js");
const interaction = require("../saas-ui-composer/scripts/interaction-audit.js");
const engine = process.env.ENGINE || "chromium";

const fixture = `<!doctype html>
<style>
* {box-sizing:border-box}
dialog {width:min(480px,90vw);padding:20px;border:0}
input,button {display:flex;align-items:center;width:100%;height:40px;margin:0;border:none}
input {border:1px solid;border-radius:10px}
button {height:45px;gap:12px;padding-inline:4px;position:relative}
i {width:55px;height:56px;flex:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E")}
button>span {display:flex;align-items:center}
.fixed button {height:auto;padding-block:8px}
.fixed .rows {margin-top:12px}
.fixed .rows button:hover {background:#ccc}
.scroller {height:124px;overflow:auto}
.art {position:absolute;top:-16px;height:102px;width:44px;pointer-events:none;background:red}
</style>
<main><button>Search</button></main><dialog>
 <input type="search" autofocus>
 <div class="rows"><button><span><i aria-hidden="true"></i>Item</span></button>
 <button><span><i></i>Item</span></button>
 <button><span><i></i>Item</span></button>
 <button style="display:none"><i></i>Hidden</button>
 </div>
</dialog>`;

async function run() {
  const browser = await require("playwright")[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await browser.newPage({ offline: true, reducedMotion: "reduce" });
    const audit = options => page.evaluate(geometry, options);
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 770 });
      await page.setContent(fixture);
      await page.locator("dialog").evaluate(el => el.showModal());
      const failed = await audit();
      assert.equal(failed.pageOverflow, 0);
      assert.equal(failed.boundaryChecks.fields, 1);
      assert.equal(failed.boundaryChecks.rows, 3);
      // WebKit rounds the 5.5px half-gap to a device pixel.
      assert.equal(failed.boundaryIssues.filter(x => /越界 (5\.5|6)px/.test(x)).length, 3);
      assert.match(failed.boundaryIssues.join(), /输入区重叠 (5|5\.5|6)px/);
      assert.match(failed.boundaryIssues.join(), /相邻行重叠 11px/);
      assert.match(failed.issues.join(), /边缘被遮挡/);
      const input = { target: 'input[type="search"]' };
      const edges = await page.evaluate(interaction, input);
      assert.ok(edges.edgeSamples > 0);
      assert.match(edges.issues.join(), /上下边缘被遮挡/);
      assert.doesNotMatch(edges.issues.join(), /中心/);

      await page.locator("dialog").evaluate(el => el.classList.add("fixed"));
      const fixed = await audit();
      assert.deepEqual(fixed.boundaryIssues, []);
      assert.ok(fixed.boundaryChecks.edgeSamples > 8);
      assert.deepEqual((await page.evaluate(interaction, input)).issues, []);
      const tight = await page.addStyleTag({ content:
        "input:focus{outline:3px solid;outline-offset:2px}.fixed .rows{margin-top:2px}" });
      const outline = await audit();
      assert.match(outline.boundaryIssues.join(), /聚焦轮廓.*重叠/);
      assert.doesNotMatch(outline.boundaryIssues.join(), /输入区重叠/);
      await tight.evaluate(el => el.remove());
      await page.locator("button:visible").nth(1).hover();
      await page.keyboard.press("Tab");
      assert.deepEqual((await audit()).boundaryIssues, []);
      await page.locator(".rows").evaluate(el => {
        el.classList.add("scroller");
        el.children[1].insertAdjacentHTML("beforeend", '<i aria-hidden="true" class="art"></i>');
        el.children[2].insertAdjacentHTML("beforeend", '<i class="art" role="presentation"></i>');
        el.scrollTop = 53;
      });
      assert.deepEqual((await audit()).boundaryIssues, []);
      await page.locator(".rows").evaluate(el => {el.scrollTop = el.scrollHeight;});
      assert.deepEqual((await audit()).boundaryIssues, []);
      await page.locator("dialog").evaluate(el => {
        el.innerHTML = '<div style="width:125%;height:30px"></div>';
      });
      assert.match((await audit()).boundaryIssues.join(), /弹窗横向溢出/);
    }

    // An input in a library shadow tree with an unrelated overlay above it.
    await page.setContent('<main><div id="host"></div></main>');
    await page.locator("#host").evaluate(host => {
      host.attachShadow({mode:"open"}).innerHTML = '<input style="height:44px;width:90%" type="search">';
    });
    const before = await audit({autoBoundaries:true});
    assert.equal(before.boundaryChecks.fields, 1);
    assert.deepEqual(before.boundaryIssues, []);
    await page.evaluate(() => {
      const mask = document.createElement("div");
      mask.style.cssText = "position:fixed;top:48px;left:18px;width:42px;height:7px";
      document.body.appendChild(mask);
    });
    assert.match((await audit({autoBoundaries:true})).boundaryIssues.join(), /边缘被遮挡/);
    console.log(engine + " auto boundaries · desktop and mobile, scroll clipping, decoration, input edges, shadow DOM passed");
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
