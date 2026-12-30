"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm");
const file = require.resolve("../saas-ui-composer/scripts/motion.js");
const source = fs.readFileSync(file, "utf8");

test("motion inspection is optional, read-only and safe without Web Animations", () => {
  for (const context of [{}, { document: {}, Element: class {} }]) {
    vm.runInNewContext(source, context);
    const api = context.OrbitMotion, first = api.inspect();
    assert.equal(first.supported, false);
    first.played.panels = 1;
    first.missing.push("charts");
    vm.runInNewContext(source, context);
    assert.equal(context.OrbitMotion, api);
    assert.equal(api.inspect().played.panels, 0);
    assert.equal(api.inspect().missing.length, 0);
  }
});

const engine = process.env.ORBIT_BROWSER || (process.env.DELIVERY_BROWSER === "1" && (process.env.ENGINE || "chromium"));
if (engine) test("local transitions follow actual tab, segment and navigation changes", async t => {
  const browser = await require("playwright")[engine].launch({
    executablePath: engine === "webkit" ? process.env.WEBKIT_PATH : process.env.CHROMIUM_PATH
  });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "no-preference", viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.setContent(`<!doctype html><meta charset="utf-8">
    <nav><button aria-current="page">A</button><button>B</button></nav>
    <main><div class="o-head">Heading</div><section>First view</section></main>
    <div id="tabs" role="tablist">
      <button role="tab" aria-selected="true" aria-controls="first">A</button>
      <button role="tab" aria-selected="false" aria-controls="second">B</button>
    </div>
    <div id="first" role="tabpanel">One</div><div id="second" role="tabpanel" hidden>Two</div>
    <div id="segment"></div><div id="results"><b>One</b></div>
    <button id="pick" aria-controls="detail" aria-pressed="false">Select</button>
    <div id="unrelated">0</div><section id="detail"><span>Before</span></section>
    <div data-o-panel id="asyncResult">Before</div><dialog data-o-overlay="dialog">Details</dialog>
    <strong data-o-number>12</strong><svg><path data-o-chart d="M0 10L10 0"/></svg>`);
  await page.addScriptTag({ content: require("../saas-ui-composer/scripts/offline-controls.cjs")(["ui-segment"]) });
  await page.addScriptTag({ path: file });
  assert.deepEqual(await page.evaluate(() => {
    const initial = OrbitMotion.inspect();
    initial.missing.length = 0;
    initial.played.numbers = 0;
    const {events, ...report} = OrbitMotion.inspect();
    return report;
  }), {
    supported: true, reducedMotion: false,
    status:"verified", route:"",
    played: { numbers: 1, charts: 1, panels: 0, overlays: 0, exits: 0, busy: 0 },
    waiting: ["panels", "overlays"], missing: []
  });

  await page.evaluate(() => {
    const [a, b] = tabs.querySelectorAll("button");
    a.onkeydown = event => {
      if (event.key !== "ArrowRight") return;
      a.setAttribute("aria-selected", "false");
      b.setAttribute("aria-selected", "true");
      first.hidden = true;
      second.hidden = false;
      b.focus();
    };
    const widget = OrbitUI.mount("ui-segment", segment, {
      items: [{ label: "One", value: "One" }, { label: "Two", value: "Two" }], value: "One",
      onEvent(type, event) {
        if (type === "change") {
          widget.update({ value: event.value });
          results.innerHTML = "<b>" + event.value + "</b>";
        }
      }
    });
  });
  await page.getByRole("tab", { name: "A" }).press("ArrowRight");
  assert.deepEqual(await page.evaluate(() => [document.activeElement.textContent, first.hidden, OrbitMotion.inspect().played.panels]), ["B", true, 1]);
  const segment = page.locator("#segment button").last();
  await segment.click();
  await segment.click();
  assert.deepEqual(await page.evaluate(() => [results.textContent, OrbitMotion.inspect().played.panels]), ["Two", 2]);

  assert.deepEqual(await page.evaluate(async () => {
    const nav = document.querySelector("nav"), main = document.querySelector("main");
    nav.lastChild.onclick = () => {
      nav.innerHTML = '<button>A</button><button aria-current="page">B</button>';
      main.innerHTML = '<div class="o-head">New heading</div><section>Second view</section>';
    };
    nav.lastChild.click();
    await Promise.resolve();
    return [document.body, nav, main, main.firstChild, main.lastChild].map(el => el.getAnimations().length);
  }), [0, 0, 0, 0, 1]);
  assert.deepEqual(await page.evaluate(async () => {
    pick.setAttribute("aria-pressed", "true");
    unrelated.textContent = "1";
    detail.firstChild.firstChild.data = "After";
    await Promise.resolve();
    const started = detail.getAnimations().length;
    results.innerHTML = "<b>Background refresh</b>";
    await Promise.resolve();
    return [started, unrelated.getAnimations().length, OrbitMotion.inspect().played.panels];
  }), [1, 0, 4]);
  assert.deepEqual(await page.evaluate(async () => {
    pick.setAttribute("aria-pressed", "false");
    detail.hidden = true;
    await Promise.resolve();
    pick.setAttribute("aria-pressed", "true");
    detail.hidden = false;
    await Promise.resolve();
    return [detail.getAnimations().length, OrbitMotion.inspect().played.panels];
  }), [1, 5]);

  assert.deepEqual(await page.evaluate(async () => {
    const dialog = document.querySelector("dialog");
    dialog.showModal();
    const task = OrbitMotion.busy(asyncResult, () => new Promise(resolve => { window.done = resolve; }));
    await Promise.resolve();
    const busy = asyncResult.getAttribute("aria-busy");
    done("Arrived");
    asyncResult.textContent = await task;
    dialog.textContent = "Updated";
    await Promise.resolve();
    asyncResult.textContent = "Arrived";
    await Promise.resolve();
    const { played, missing } = OrbitMotion.inspect();
    return [busy, asyncResult.hasAttribute("aria-busy"), played.panels, played.overlays, missing];
  }), ["true", false, 6, 1, []]);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  assert.deepEqual(await page.evaluate(async () => {
    first.hidden = false;
    second.hidden = true;
    asyncResult.textContent = "Updated immediately";
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    const { reducedMotion, played, missing } = OrbitMotion.inspect();
    return [reducedMotion, played.panels, missing, document.getAnimations().length, asyncResult.textContent];
  }), [true, 6, [], 0, "Updated immediately"]);
  assert.deepEqual(errors, []);
});
