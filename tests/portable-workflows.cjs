"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium, webkit } = require("playwright");

(async () => {
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch({ executablePath: process.env.WEBKIT })
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await browser.newPage({ viewport: { width: 920, height: 960 }, reducedMotion: "reduce" });
    const errors = [];
    p.on("pageerror", (error) => errors.push(error.message));
    p.setDefaultTimeout(4000);
    await p.route("**/*", (route) => {
      const file = new URL(route.request().url()).pathname.slice(1);
      if (!file)
        return route.fulfill({
          contentType: "text/html",
          body: `<!doctype html><meta charset="utf-8">
        <link rel="stylesheet" href="core.css"><link rel="stylesheet" href="workflows.css">
        <style>body{font-family:system-ui}main{margin:auto}section{padding:14px;--accent:#443a91}</style><main></main>`,
        });
      if (!/^(core|workflows)\.(css|mjs)$/.test(file)) return route.abort();
      return route.fulfill({
        path: path.resolve(__dirname, "../examples/standalone-shop/legacy", file),
        contentType: file.endsWith(".css") ? "text/css" : "text/javascript",
      });
    });
    await p.goto("http://local.test/");
    await p.addScriptTag({path:path.resolve(__dirname, "../examples/standalone-shop/legacy/library-examples.js")});
    const names = await p.evaluate(async () => {
      const controls = await import("./workflows.mjs");
      window.handles = {};
      window.events = [];
      for (const [name, control] of Object.entries({ ...controls, other: controls.objects })) {
        const host = document.createElement("section");
        host.id = name;
        document.querySelector("main").append(host);
        handles[name] = control(host, {
          ...OrbitExamples[control.meta.id],
          onEvent: (type, detail) => events.push({ name, type, detail }),
        });
      }
      return Object.keys(controls);
    });
    assert.equal(names.length, 15);
    const set = (name, patch) => p.evaluate(([name, patch]) => handles[name].update(patch), [name, patch]);
    const layout = async (width) => {
      const bad = await p.evaluate((width) => {
        document.querySelector("main").style.width = width + "px";
        return [...document.querySelectorAll(".ocu")]
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.className);
      }, width);
      assert.deepEqual(bad, [], "layout at " + width);
    };
    for (const width of [820, 440, 324, 245]) await layout(width);
    if (process.env.WORKFLOW_CAPTURE) {
      await layout(420);
      await p.screenshot({ path: process.env.WORKFLOW_CAPTURE, fullPage: true });
    }
    const last = () => p.evaluate(() => events.at(-1));
    const count = () => p.evaluate(() => events.length);
    for (const name of names) {
      const before = await count();
      const button = p.locator("#" + name + " button").first();
      await button.hover();
      await button.press("Enter");
      assert.equal(await count(), before + 1, name);
      assert.equal((await last()).name, name);
      assert.equal((await last()).type, "select");
      assert.equal(await button.getAttribute("aria-pressed"), "true", name);
      assert.equal(await button.evaluate((el) => el.matches(":focus")), true, name);
      await set(name, { readOnly: true });
      await button.click();
      assert.equal(await count(), before + 1, name);
      await set(name, { disabled: true });
      assert.ok(await button.isDisabled(), name);
      await set(name, { readOnly: false, disabled: false });
    }
    await p.locator("#routes button").nth(1).click();
    assert.deepEqual((await last()).detail, { id: "west", direction: "inbound" });
    await p.locator("#routeMap input").fill("拱墅");
    assert.equal(await p.locator("#routeMap button:visible").count(), 1);
    await p.locator("#routeMap button:visible").click();
    assert.deepEqual((await last()).detail, { id: 2 });
    await set("routeMap", { stations: [] });
    assert.equal(await p.locator("#routeMap svg").count(), 0);
    await p.locator("#location select").first().selectOption({ label: "二号楼" });
    assert.deepEqual((await last()).detail, { id: "2-3-a", path: ["二号楼", "3 层"] });
    await p.locator("#receipt button").getByText("参数").click();
    assert.equal((await last()).detail.tab, "input");
    assert.match(await p.locator("#receipt pre").innerText(), /本周更新/);
    await p.locator("#workload button").nth(1).click();
    assert.deepEqual((await last()).detail, { id: 1, column: 2 });
    assert.match(await p.locator("#workload [role=status]").innerText(), /超额 2/);
    await p.locator("#objects input").fill("宁波");
    assert.equal(await p.locator("#objects button:visible").count(), 1);
    assert.equal(await p.locator("#other button:visible").count(), 3);
    await p.locator("#objects button:visible").click();
    assert.equal(await p.locator("#objects input").inputValue(), "宁波");
    await set("dependencies", {
      items: [
        { id: 1, label: "上游", dependsOn: [1, "missing"] },
        { id: 2, label: "下游", dependsOn: [1] },
      ],
      selected: 1,
    });
    assert.match(await p.locator("#dependencies").innerText(), /2 项引用待核对/);
    await p.locator("#dependencies .ocu-wf-chain").getByText("下游").click();
    assert.equal((await last()).detail.id, 2);
    await set("gantt", {
      items: [
        { id: 0, label: "同日", start: "2026-02-02", end: "2026-02-02" },
        { id: 1, label: "错误", start: "2026-02-29", end: "2026-03-02" },
        { id: 2, label: "逆序", start: "2026-02-02", end: "2026-02-01" },
      ],
    });
    assert.equal(await p.locator("#gantt .ocu-wf-band").count(), 1);
    assert.match(await p.locator("#gantt").innerText(), /未排期/);
    assert.match(await p.locator("#gantt").innerText(), /起止待核对/);
    await set("capacity", { items: [{ id: 0, label: "核对", capacity: 0, available: true }], demand: 1 });
    assert.match(await p.locator("#capacity").innerText(), /容量不足/);
    await set("slots", { items: [{ id: 1, label: "重复" }, { id: 1, label: "重复" }, { label: "缺键" }] });
    assert.equal(await p.locator("#slots button:enabled").count(), 0);
    const injected = '"><img src=x onerror=alert(1)>';
    for (const name of names) {
      await set(name, {
        items: [
          { id: 0, label: injected.repeat(5), note: injected, status: injected, group: injected, output: injected },
        ],
      });
      assert.equal(await p.locator("#" + name + " img").count(), 0);
    }
    await layout(270);
    for (const name of names) await set(name, { items: [] });
    assert.equal(await p.getByText("暂无记录", { exact: true }).count(), 15);
    const before = await count();
    await p.evaluate(() => {
      const old = document.querySelector("#other button");
      Object.values(handles).forEach((handle) => handle.destroy());
      old.click();
    });
    assert.equal(await count(), before);
    assert.equal(await p.locator("main .ocu").count(), 0);
    assert.deepEqual(errors, []);
    console.log("Portable workflows passed", names.length);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
