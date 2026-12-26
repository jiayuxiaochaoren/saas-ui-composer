// Load only the published ES modules, with no Orbit page or template assets.
"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const engine = process.env.ENGINE || "chromium";
const components = path.resolve(__dirname, "../saas-ui-composer/components");

async function run() {
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  const issues = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1180, height: 860 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(5000);
    page.on("pageerror", error => issues.push(error.message));
    page.on("console", msg => { if (msg.type() === "error") issues.push(msg.text().slice(0, 180)); });
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin === "http://business.invalid") {
        if (url.pathname === "/") return route.fulfill({
          contentType: "text/html",
          body: '<!doctype html><meta charset="utf-8"><style>body{margin:12px}article{margin-block:16px}</style><body></body>',
        });
        if (/^\/(original\/)?[a-z-]+\.mjs$/.test(url.pathname)) return route.fulfill({
          contentType: "text/javascript", path: path.join(components, url.pathname),
        });
      }
      issues.push("Unexpected request " + url.href);
      return route.abort();
    });
    await page.goto("http://business.invalid/");
    await page.evaluate(async () => {
      const lib = await import("./index.mjs");
      const search = { id: "term", label: "设备编号", value: "A" };
      const select = { id: "area", label: "区域", all: "全部", value: -1,
        choices: [{ value: 0, label: "东区" }, { value: 12, label: "西区" }] };
      const props = {
        search, select,
        segment: { label: "间隔", action: "period", value: 2, items: [
          { label: "两周", value: 2 }, { label: "四周", value: 4 }, { label: "八周", value: 8, disabled: true },
        ] },
        status: { label: "运行中", stage: 1 },
        filters: { search, select, chips: [{ value: "site", label: "一号仓" }] },
        table: {
          label: "设备列表", rowKey: "code",
          rows: [{ code: 0, owner: "张岚" }, { code: 13, owner: "孙文 · 西区一号仓设备日常维护与巡检工作组" }],
          columns: [{ key: "code", label: "设备编号", action: "inspect" }, { key: "owner", label: "负责人" }],
        },
        detail: {
          title: "设备 13", fields: [["负责人", "孙文"]], note: "计划维修",
          primary: { action: "confirm", value: 13, label: "确认" },
        },
        feedback: { text: "已记入台账", duration: 0 },
        progress: { used: 3, total: 4, unit: "台", label: "已检查" },
        trend: {
          title: "巡检数", days: [1, 2, 3].map(i => ({ id: "d" + i, label: "03/0" + i })),
          metrics: [
            { title: "巡检", value: 7, values: [2, 0, 5], previous: [1, 3, 2] },
            { title: "异常", value: 1, values: [0, 0, 1], previous: [0, 1, 2] },
          ],
        },
        donut: { title: "区域分布", items: [{ id: "west", label: "西区", value: 30 }, { id: "east", label: "东区", value: 70 }] },
        ranking: { title: "备件", items: [
          { id: 8, sku: "R6", label: "连接件", amount: 200, qty: 1 },
          { id: 3, sku: "K4", label: "接头", amount: 100, qty: 4 },
        ] },
      };
      window.handles = {};
      window.events = [];
      window.bubbled = [];
      for (const type of ["change", "clear", "reset", "request", "close", "select", "dismiss"])
        document.addEventListener("orbit:" + type, e => bubbled.push([e.target.closest("article").id, type, e.detail]));
      for (const prefix of ["a", "b"]) for (const [name, data] of Object.entries(props)) {
        const key = prefix + "-" + name;
        const host = document.createElement("article");
        host.id = key;
        document.body.append(host);
        const id = "ui-" + name;
        const options = { ...data, theme: prefix === "a" ? "commerce" : "ink",
          onEvent: (type, detail) => events.push([key, type, detail]) };
        const instance = prefix === "a" ? lib.mount(id, host, options) : lib.components[id](host, options);
        handles[key] = instance;
        if (!instance.root.querySelector('[data-kind="' + id + '"]')) throw Error("Missing original " + key);
      }
      window.other = () => Object.keys(handles).filter(k => k.startsWith("b-")).map(k =>
        handles[k].root.querySelector("#scene").innerHTML);
      window.pristine = other();
      if (window.OrbitUI || window.SaaSComposer) throw Error("Unexpected page dependency");
    });
    const el = (name, sel) => page.locator("#a-" + name + " " + sel);
    const update = (name, patch) => page.evaluate(([name, patch]) => handles["a-" + name].update(patch), [name, patch]);
    async function next(name, type, detail, prefix = "a") {
      const expected = [prefix + "-" + name, type, detail];
      await page.waitForFunction(() => events.length > 0);
      assert.deepEqual(await page.evaluate(() => events.shift()), expected);
      assert.deepEqual(await page.evaluate(() => bubbled.shift()), expected);
    }
    const verifyIsolation = async () => {
      const checks = await page.evaluate(() => ({
        modified: other().map((html, i) => html === pristine[i] ? null : i).filter(i => i !== null),
        events, bubbled,
      }));
      assert.deepEqual(checks, { modified: [], events: [], bubbled: [] });
    };
    for (const width of [1180, 375, 320]) {
      await page.setViewportSize({ width, height: 860 });
      const layout = await page.evaluate(async () => {
        await document.fonts.ready;
        const overflow = [...document.querySelectorAll("article")]
          .filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.id);
        const cells = [...handles["a-table"].root.querySelectorAll("tbody td")];
        const visible = cells.filter(td => td.offsetWidth && getComputedStyle(td).display === "table-cell");
        return { overflow, page: document.documentElement.scrollWidth, cells: visible.length };
      });
      if (layout.overflow.length || layout.page !== width || layout.cells !== 4)
        issues.push("Layout at " + width + "px " + JSON.stringify(layout));
    }
    await el("search", "input").fill("K4");
    await next("search", "change", { value: "K4" });
    await el("select", "select").selectOption("0");
    await next("select", "change", { value: 0 });
    await el("segment", "button").nth(1).press("Enter");
    await next("segment", "change", { value: 4 });
    assert.equal(await el("segment", '[aria-pressed="true"]').textContent(), "四周");
    assert.ok(await el("segment", "button").last().isDisabled());
    await el("filters", "input").fill("X");
    await next("filters", "change", { key: "term", value: "X" });
    await el("filters", "select").selectOption("12");
    await next("filters", "change", { key: "area", value: 12 });
    await el("filters", "[data-shop=clear]").click();
    await next("filters", "clear", { value: "site" });
    assert.equal(await el("filters", "[data-shop=clear]").count(), 0);
    await el("filters", "[data-shop=reset]").click();
    await next("filters", "reset", {});
    assert.equal(await el("filters", "input").inputValue(), "");
    assert.equal(await el("filters", "select").inputValue(), "-1");
    assert.ok(await el("table", ".ui-frame").evaluate(frame => {
      frame.scrollLeft = frame.scrollWidth;
      return frame.scrollLeft > 0 && frame.querySelector("tbody td:last-child").getBoundingClientRect().right <= frame.getBoundingClientRect().right + 1;
    }), "Wide records scroll within the 320px table");
    await page.setViewportSize({ width: 1180, height: 860 });
    await el("table", "tbody td").nth(1).click();
    await next("table", "select", { id: 0, action: "inspect" });
    await el("table", "tbody button").last().press("Enter");
    await next("table", "select", { id: 13, action: "inspect" });
    await page.setViewportSize({ width: 320, height: 860 });
    await el("detail", "[data-shop=show]").click();
    const rect = await el("detail", "dialog[open]").boundingBox();
    assert.ok(rect.x >= 0 && rect.x + rect.width <= 320, "Dialog fits the viewport");
    await el("detail", "[data-shop=confirm]").click();
    await next("detail", "request", { action: "confirm", value: 13 });
    await page.keyboard.press("Escape");
    await next("detail", "close", {});
    assert.equal(await el("progress", "[role=progressbar]").getAttribute("aria-valuenow"), "75");
    await el("trend", "[data-shop=metric]").last().click();
    await next("trend", "change", { action: "metric", value: 1 });
    await el("trend", "[data-shop=bars]").last().click();
    await next("trend", "change", { action: "bars", value: true });
    assert.equal(await el("trend", ".plot svg rect").count(), 3);
    await el("trend", "[data-shop=compare]").click();
    await next("trend", "change", { action: "compare", value: false });
    await el("trend", "[data-shop=day]").last().press("ArrowLeft");
    await page.keyboard.press("Enter");
    await next("trend", "select", { action: "day", id: "d2" });
    await el("donut", "[data-shop=channel]").first().click();
    await next("donut", "select", { action: "channel", id: "east" });
    await el("ranking", "[data-shop=sort]").last().click();
    await next("ranking", "change", { action: "sort", value: 1 });
    await el("ranking", "[data-shop=product]").first().click();
    await next("ranking", "select", { action: "product", id: 3 });
    await verifyIsolation();

    // All twelve mounts accept independent patches. Earlier listeners must be gone.
    await update("search", { value: "<输入>" });
    assert.equal(await el("search", "input").inputValue(), "<输入>");
    await update("select", { value: 12 });
    assert.equal(await el("select", "select").inputValue(), "12");
    await update("segment", { value: 2 });
    assert.equal(await el("segment", '[aria-pressed=true]').textContent(), "两周");
    await update("filters", { search: { id: "term", value: "复核" }, chips: [] });
    await el("filters", "input").fill("X2");
    await next("filters", "change", { key: "term", value: "X2" });
    await update("status", { stage: 2, label: "<完成>" });
    assert.equal(await el("status", ".stage.s2").textContent(), "<完成>");
    await update("table", { rows: [], empty: "没有设备", emptyAction: { action: "reset", value: "all", label: "清除筛选" } });
    assert.equal(await el("table", ".no-orders h2").textContent(), "没有设备");
    await el("table", ".no-orders button").click();
    await next("table", "request", { action: "reset", value: "all" });
    await update("detail", { primary: null, open: true });
    assert.equal(await el("detail", "dialog[open] [data-shop=confirm]").count(), 0);
    await el("detail", "dialog[open] [data-shop=close]").click();
    await next("detail", "close", {});
    await update("feedback", { text: "已处理", duration: 35 });
    await next("feedback", "dismiss", {});
    assert.equal(await el("feedback", "[role=status]").textContent(), "");
    await update("progress", { total: 0 });
    assert.equal(await el("progress", "[role=progressbar]").count(), 0);
    await update("trend", { metrics: [{ title: "巡检", value: 7, values: [2, null, 5] }] });
    assert.equal(await el("trend", "[data-shop=compare]").count(), 0);
    assert.equal(await el("trend", ".points i").count(), 2);
    await update("donut", { items: [] });
    await update("ranking", { items: [] });
    for (const key of ["donut", "ranking"]) assert.equal(await el(key, "[role=status]").textContent(), "暂无数据");
    await verifyIsolation();

    await page.evaluate(() => {
      handles["a-feedback"].update({ text: "旧提示", duration: 30 });
      for (const [key, instance] of Object.entries(handles)) if (key.startsWith("a-")) {
        instance.destroy();
        if (instance.element.isConnected) throw Error("Leaked host " + key);
      }
    });
    await page.waitForTimeout(80);
    await verifyIsolation();
    await page.locator("#b-segment button").nth(1).press("Enter");
    await next("segment", "change", { value: 4 }, "b");
    await page.evaluate(() => Object.values(handles).forEach(instance => instance.destroy()));
    assert.equal(await page.locator("article > *").count(), 0);
    assert.deepEqual(issues, []);
    console.log(engine, "12 standalone controls, charts, isolated instances, events, mobile layout and teardown passed");
  } catch (error) {
    if (issues.length) console.error(issues);
    throw error;
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
