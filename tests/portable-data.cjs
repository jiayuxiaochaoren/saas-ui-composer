"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const {chromium, webkit} = require("playwright");

(async () => {
  const browser = process.env.ENGINE === "webkit"
    ? await webkit.launch({executablePath: process.env.WEBKIT})
    : await chromium.launch({executablePath: process.env.CHROMIUM});
  try {
    const p = await browser.newPage({viewport: {width: 820, height: 1180}, reducedMotion: "reduce"});
    const errors = [];
    p.on("pageerror", error => errors.push(error.message));
    p.setDefaultTimeout(4000);
    await p.route("**/*", route => {
      const file = new URL(route.request().url()).pathname.slice(1);
      if (!file) return route.fulfill({contentType: "text/html", body: `<!doctype html><meta charset=utf-8>
        <link rel="stylesheet" href="core.css"><link rel="stylesheet" href="data.css">
        <style>body{font-family:system-ui}main{margin:auto}section{padding:14px;--accent:#443a91}</style><main></main>`});
      if (!/^(core|data)\.(css|mjs)$/.test(file)) return route.abort();
      return route.fulfill({path: path.resolve(__dirname, "../examples/standalone-shop/legacy", file),
        contentType: file.endsWith(".css") ? "text/css" : "text/javascript"});
    });
    await p.goto("http://local.test/");
    await p.addScriptTag({path:path.resolve(__dirname, "../examples/standalone-shop/legacy/library-examples.js")});
    await p.evaluate(async () => {
      window.controls = await import("./data.mjs");
      window.handles = {};
      window.events = [];
      for (const [name, control] of Object.entries(controls)) {
        const host = document.createElement("section");
        document.querySelector("main").append(host);
        handles[name] = control(host, {...OrbitExamples[control.meta.id], onEvent: (type, detail) => events.push({name, type, detail})});
      }
    });
    const last = () => p.evaluate(() => events.at(-1));
    const count = () => p.evaluate(() => events.length);
    const patch = (name, props) => p.evaluate(([name, props]) => handles[name].update(props), [name, props]);
    const plot = p.getByRole("slider");
    for (const width of [790, 520, 348, 248]) {
      const overflow = await p.evaluate(async width => {
        document.querySelector("main").style.width = width + "px";
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
        const bad = [...document.querySelectorAll(".ocu")].filter(n => n.scrollWidth > n.clientWidth + 1).map(n => n.className);
        const boundary = document.querySelector(".ocd-plot").getBoundingClientRect();
        const ticks = [...document.querySelectorAll(".ocd-plot text")].map(t => t.getBoundingClientRect());
        for (const [i, r] of ticks.entries()) {
          if (r.left < boundary.left - 1 || r.right > boundary.right + 1) bad.push("cut tick " + i);
          if (ticks.slice(i + 1).some(b => b.left < r.right && r.left < b.right && b.top < r.bottom && r.top < b.bottom)) bad.push("tick overlap " + i);
        }
        return bad;
      }, width);
      assert.deepEqual(overflow, [], "layout at " + width);
    }
    await p.evaluate(() => document.querySelector("main").style.width = "740px");
    await plot.press("Home");
    assert.equal(await plot.getAttribute("aria-valuenow"), "1");
    await plot.hover({position: {x: 675, y: 35}});
    assert.equal(await plot.getAttribute("aria-valuenow"), "7");
    await p.mouse.move(0, 0);
    assert.equal(await plot.getAttribute("aria-valuenow"), "1");
    await plot.press("ArrowRight");
    await plot.press("Enter");
    assert.deepEqual(await last(), {name: "trend", type: "select", detail: {id: 2}});
    assert.equal((await p.locator(".ocd-prior path").getAttribute("d")).match(/M/g).length, 2);
    const injected = '"><img src=x onerror=alert(1)>';
    await patch("trend", {items: [{id: 7, label: injected, value: 10, time: 1}, {id: 8, label: "n/a", value: null, time: 70},
      {id: 9, label: "末日", value: -6, time: 80}], selected: 7});
    assert.ok((await plot.getAttribute("aria-valuetext")).includes(injected));
    assert.equal((await plot.locator(".ocd-series path").getAttribute("d")).match(/M/g).length, 2);
    await plot.press("ArrowRight");
    await plot.press("Enter");
    assert.equal(await count(), 1);
    assert.match(await plot.getAttribute("aria-valuetext"), /缺测/);
    await patch("trend", {kind: "bar", readOnly: true});
    assert.equal(await plot.locator("rect").count(), 2);
    await plot.press("End");
    await plot.press("Enter");
    assert.equal(await count(), 1);

    await p.locator(".ocu-metric button").click();
    assert.equal((await last()).detail.id, "orders");
    await patch("metric", {previous: 0, value: 20});
    assert.match(await p.locator(".ocu-metric").innerText(), /\+20/);
    await p.locator(".ocu-ranking button").nth(2).click();
    assert.equal((await last()).detail.id, "binjiang");
    await patch("ranking", {items: [{id: "dup", label: "一", value: 10}, {id: "dup", label: "二", value: 11}]});
    assert.equal(await p.locator(".ocu-ranking button").count(), 0);
    await p.locator(".ocu-distribution button").nth(1).click();
    assert.equal((await last()).detail.id, "mini");
    await patch("distribution", {items: [{id: 0, label: "A", value: -1}, {id: 1, label: "B", value: 2}]});
    assert.equal(await p.locator(".ocd-band").count(), 0);
    await patch("dataTable", {columns: [{key: "text", label: injected}, {key: "toString", label: "原型"}], rows: [{id: 0, text: injected}]});
    await p.locator(".ocu-data-table button").press("Enter");
    assert.equal((await last()).detail.id, 0);
    assert.equal(await p.locator(".ocu-data-table img, .ocu-trend img").count(), 0);
    assert.doesNotMatch(await p.locator(".ocu-data-table").innerText(), /function/);
    await patch("dataTable", {rows: []});
    assert.match(await p.locator(".ocu-data-table").innerText(), /暂无数据/);

    const pager = p.locator(".ocu-pagination");
    await pager.getByLabel("下一页").click();
    assert.deepEqual(await last(), {name: "pagination", type: "change", detail: {page: 6, size: 10, start: 50, end: 60}});
    assert.equal(await pager.locator(":focus").getAttribute("aria-label"), "下一页");
    await pager.locator("select").selectOption("20");
    assert.equal((await last()).detail.page, 3);
    assert.equal(await pager.locator("select:focus").count(), 1);
    await patch("pagination", {total: 33});
    assert.equal(await pager.locator("[aria-current]").innerText(), "2");
    assert.ok(await pager.getByLabel("下一页").isDisabled());
    await patch("pagination", {controlled: true});
    await pager.getByLabel("上一页").click();
    assert.equal((await last()).detail.page, 1);
    assert.equal(await pager.locator("[aria-current]").innerText(), "2");
    await patch("pagination", {total: 0});
    assert.equal(await pager.locator("button").count(), 0);
    const before = await count();
    await p.evaluate(() => {
      const stale = handles.metric.element.querySelector("button");
      for (const handle of Object.values(handles)) handle.destroy();
      stale.click();
    });
    assert.equal(await count(), before);
    assert.equal(await p.locator(".ocu").count(), 0);
    assert.deepEqual(errors, []);
    console.log("OK · 6 standalone data controls · responsive, keyboard, hover, selection, paging, lifecycle");
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error); process.exitCode = 1});
