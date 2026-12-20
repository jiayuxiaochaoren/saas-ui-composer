"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/dispatch.html")).href;
const views = [
  "overview",
  "dispatch",
  "orders",
  "tracking",
  "exceptions",
  "receipts",
  "fleet",
  "drivers",
  "depots",
  "routes",
  "reports",
  "activity",
];
const widths = [320, 390, 840, 1024, 1440, 1920, 2512, 2560, 3440];

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.setDefaultTimeout(4500);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("request", (request) => {
      if (request.url().split(/[?#]/)[0] !== url) errors.push(request.url());
    });
    const field = (selector) => page.locator(selector);
    const click = (selector) => field(selector).click();
    const text = (selector) => field(selector).textContent();
    const shown = (selector) => field(selector).waitFor();
    const close = () => page.keyboard.press("Escape");
    const submit = () => click('dialog button[type="submit"]');
    const expectView = async (key) => {
      const active = field('nav [href="#' + key + '"][aria-current=page]');
      await active.waitFor({ state: "attached" });
      assert.equal(await text("h1"), await active.getAttribute("aria-label"));
    };
    const go = async (key) => {
      if (page.viewportSize().width <= 840) await click('#top [data-act="menu"]');
      await click('nav [href="#' + key + '"]');
      await expectView(key);
    };
    const search = async (query) => {
      await field('#filters [name="q"]').fill(query);
      await click("#filters button[type=submit]");
    };
    const checkMap = async (id) => {
      await shown('.dm-truck[data-dm-id="' + id + '"][aria-pressed="true"]');
      assert.equal(await field(".dm-truck[aria-pressed=true]").count(), 1);
      assert.equal(await field(".dm-start, .dm-end").count(), 2);
      assert((await text("#map-foot")).includes(id));
      if (await field(".track").count()) await shown('.option[aria-current=true][href*="' + id + '"]');
    };

    await page.goto(url);
    await expectView("overview");
    assert.equal(await field("nav a").count(), views.length);
    assert.equal(await field(".dm-truck").count(), 6);
    assert.equal(await field(".dm-store").count(), 5);
    const baseline = await field(".metric > b").allTextContents();
    assert.equal(baseline.length, 4);
    await click('.shift-windows [data-window="1"]');
    assert.equal(await field('#shift-details .shift-detail').count(), 5);
    await click('.shift-windows [data-window="1"]');
    assert.equal(await field('#shift-details .shift-detail').count(), 0);
    await field('.shift-windows [data-window="0"]').press("Enter");
    assert.equal(await field('#shift-details .shift-detail').count(), 1);
    await click('.shift-detail .text');
    await expectView("exceptions");
    await go("overview");
    await click('.metric.rate');
    await expectView("reports");
    assert.equal(await text('[data-stat="count"]'), "25");
    assert.equal(await text('[data-stat="rate"]'), "96.0%");
    await go("overview");
    await click('[data-dm-id="XC06181035"]');
    await checkMap("XC06181035");
    await click("[data-dm-zoom=plus]");
    assert(await field(".dm-map").evaluate((box) => box.classList.contains("dm-movable")));
    await click("[data-dm-zoom=fit]");
    assert(await field("[data-dm-zoom=minus]").isDisabled());
    await field('[data-dm-id="XC06181037"]').press("Enter");
    await checkMap("XC06181037");
    await click(".mapbox .heading a");
    await expectView("tracking");
    await checkMap("XC06181037");
    await click('[data-dm-id="XC06181033"]');
    await checkMap("XC06181033");
    await click('.option[href*="XC06181036"]');
    await checkMap("XC06181036");

    // A new job can only take an available vehicle with adequate rated capacity.
    await go("orders");
    await click('[data-act="new"]');
    await field('dialog [name="client"]').fill("南山展陈");
    await field('dialog [name="goods"]').fill("舞台设备");
    await field('dialog [name="kg"]').fill("7200");
    await field('dialog [name="to"]').selectOption("north");
    await submit();
    assert.match(await text("dialog [role=alert]"), /不能相同/);
    await field('dialog [name="to"]').selectOption("south");
    await submit();
    await expectView("dispatch");
    const id = await text(".option[aria-current=true] b");
    assert.match(id, /^XC\d+$/);
    assert((await text(".inspect h2")).includes(id));
    assert((await text(".inspect")).includes("南山展陈"));
    const trucks = field('.pick [name="truck"]');
    assert.deepEqual(await trucks.evaluateAll((nodes) => nodes.map((node) => node.value)), [
      "浙A·E2067",
      "浙A·G0987",
    ]);
    await trucks.last().check();
    await click(".submit button");
    await expectView("orders");
    assert.equal(await field("tbody tr").count(), 1);
    assert((await text("tbody tr")).includes("浙A·G0987"));
    assert.equal(await text("tbody .badge"), "待发车");
    await click('[data-act="start"]');
    await submit();
    await expectView("tracking");
    await checkMap(id);
    assert.equal(await field(".dm-truck").count(), 7);
    await page.reload();
    await checkMap(id);
    assert.equal(await text("#map-foot strong"), "浙A·G0987");

    await click('#map-foot [data-act="detail"]');
    await click('dialog [data-act="report"]');
    await field('dialog [name="issue"]').selectOption("定位中断");
    await field("dialog textarea").fill("进入隧道，定位暂停");
    await submit();
    await expectView("exceptions");
    assert.match(await text(".inspect .message"), /进入隧道/);
    assert.equal(await text("nav .count.exceptions"), "4");
    await click('[data-act="resolve"]');
    await field("dialog textarea").fill("   ");
    await submit();
    assert.match(await text("dialog [role=alert]"), /补充/);
    await field("dialog textarea").fill("驶出隧道，定位恢复");
    await submit();
    await shown("nav .count.exceptions:text-is('3')");
    await go("tracking");
    // Queue order differs from creation order. A bare route must still select one job.
    const firstId = await field(".dm-truck[aria-pressed=true]").getAttribute("data-dm-id");
    assert((await text(".option[aria-current=true]")).includes(firstId), "map and queue disagree");
    await click('.option[href*="' + id + '"]');
    await checkMap(id);
    assert.equal(await text("#map-foot .badge"), "运输中");
    await click('#map-foot [data-act="detail"]');
    await click('dialog [data-act="sign"]');
    await field('dialog [name="receiver"]').fill("陈工");
    await submit();
    await expectView("receipts");
    assert.equal(await text("tbody .badge"), "未核验");
    await click('[data-act="verify"]');
    assert.match(await text("dialog"), /陈工/);
    await submit();
    await shown('tbody .badge:text-is("已核验")');
    await go("fleet");
    await search("G0987");
    await shown('.op-range:text-is("1–1 / 共 1 条")');
    assert.equal(await text("tbody .badge"), "空闲");
    await go("activity");
    await search(id);
    await shown('.op-range:text-is("1–7 / 共 7 条")');
    assert.deepEqual(await field("tbody td:nth-child(3)").allTextContents(), [
      "回单核验",
      "签收",
      "解除异常",
      "定位中断",
      "发车",
      "派车",
      "新建运单",
    ]);
    await field("#filters select").selectOption("解除异常");
    await shown('.op-range:text-is("1–1 / 共 1 条")');
    assert.match(await text("tbody"), /定位恢复/);
    const [download] = await Promise.all([page.waitForEvent("download"), click('[data-act="export"]')]);
    const csv = await fs.readFile(await download.path(), "utf8");
    assert.equal(csv.trim().split(/\r?\n/).length, 2);
    assert(csv.includes(id) && csv.includes("定位恢复"));

    // Reassigning a broken truck moves it to maintenance without losing the job.
    await go("exceptions");
    assert.match(await text(".inspect .priority"), /优先处理/);
    assert.equal(await field(".history-bars i").count(), 7);
    assert.match(await text(".delay"), /15:28/);
    await click('.option[href*="XC06181036"]');
    await shown('.inspect [data-id="XC06181036"][data-act="reassign"]');
    assert.equal(await field(".delay").count(), 0);
    await click('[data-act="reassign"]');
    const replacement = await field("dialog input:checked").inputValue();
    await field("dialog textarea").fill("安排同级车辆接驳");
    await submit();
    await expectView("tracking");
    await checkMap("XC06181036");
    assert.equal(await text("#map-foot strong"), replacement);
    await go("drivers");
    await search("3D621");
    await shown('.op-range:text-is("1–1 / 共 1 条")');
    assert.equal(await text("tbody .badge"), "维保中");

    await go("routes");
    await field('#filters [name="from"]').selectOption("north");
    await shown('.rt-summary span:text-is("4 组线路 · 4 个方向")');
    assert.equal(await field(".rt-lane[href]").count(), 4);
    await field('#filters [name="to"]').selectOption("south");
    await shown('.rt-summary span:text-is("1 组线路 · 1 个方向")');
    assert.equal(await field(".rt-lane[href]").count(), 1);
    await click("#rt-detail .heading a");
    await expectView("orders");
    assert.equal(await field('#filters [name="from"]').inputValue(), "north");
    assert.equal(await field('#filters [name="to"]').inputValue(), "south");
    assert((await text("tbody")).includes(id));
    await search("未录入的运单");
    await shown(".empty");
    assert.equal(await field("tbody").count(), 0);
    await click(".empty a");
    await shown("tbody");
    await click(".orbit-pager [data-page-step=next]");
    await shown('.op-range:text-is("11–20 / 共 39 条")');
    await go("dispatch");
    await search("未录入的运单");
    await shown(".list .empty");
    assert.equal(await field("#selection form").count(), 0);
    await click(".list .empty a");
    await shown("#selection form");
    await go("reports");
    await click('.report-bars [href="#reports?day=0"]');
    await shown('.summary:has-text("06/12")');
    await click("#top [data-act=search]");
    await field("#search").fill(id);
    await click("#matches [data-act=detail]");
    assert.match(await text("dialog"), /南山展陈/);
    await close();

    // Removing all free 9-tonne capacity must leave the heavy job unassignable.
    await go("fleet");
    for (const [code, action] of [
      ["E2067", "rest"],
      ["G0987", "service"],
    ]) {
      await search(code);
      await click('tbody .ref[data-id="浙A·' + code + '"]');
      await click('dialog [data-act="' + action + '"]');
      assert.equal(await text("tbody .badge"), action === "rest" ? "休班" : "维保中");
    }
    await go("dispatch");
    await click('.option[href*="XC06181029"]');
    await shown(".picks .empty");
    assert(await field(".submit button").isDisabled());

    // Cancel must preserve the saved shift. Confirm must also clear persisted data.
    await click("#top [data-act=demo]");
    await click("dialog [data-act=reset]");
    await close();
    await go("overview");
    assert.notDeepEqual(await field(".metric > b").allTextContents(), baseline);
    await click("#top [data-act=demo]");
    await click("dialog [data-act=reset]");
    await submit();
    await page.reload();
    assert.deepEqual(await field(".metric > b").allTextContents(), baseline);
    assert.equal(await field(".dm-truck").count(), 6);
    assert.equal(await text("nav .count.exceptions"), "3");

    const departure = field(".shift-run [data-act=start]").first();
    const departureId = await departure.getAttribute("data-id");
    await departure.click();
    await submit();
    await expectView("tracking");
    assert((await text("#map-foot")).includes(departureId));
    await go("overview");
    assert.equal(await field(".shift-run").count(), 1);
    await click("#top [data-act=demo]");
    await click("dialog [data-act=reset]");
    await submit();
    await shown(".shift-run:nth-of-type(2)");
    const faults = [];
    async function geometry(view, width) {
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
      const { issues, whitespace } = await page.evaluate(audit, {
        workspace: ".work",
        main: "#main",
        minRatio: 0.85,
        minGap: 8,
        minInset: 12,
      });
      if (issues.length || !whitespace) faults.push([view, width, whitespace, ...issues]);
      if (width >= 1440) {
        const edges = await page.evaluate(() => {
          const area = document.querySelector(".work").getBoundingClientRect();
          const padding = parseFloat(getComputedStyle(document.querySelector("#top")).paddingLeft);
          return [...document.querySelectorAll("#main > *")].flatMap((row) => {
            const box = row.getBoundingClientRect();
            if (Math.abs(box.left - area.left - padding) <= 1 &&
                Math.abs(area.right - box.right - padding) <= 1) return [];
            return [row.className];
          });
        });
        if (edges.length) faults.push([view, width, "top bar alignment", edges]);
      }
      // Tables, queues and tabs scroll locally. The active item must stay in view.
      const over = await page.evaluate(() => {
        const selectors =
          ".work,#top,#main,.title,.box,.map,.filter,.inspect,.option,.metric,.orbit-pager,.op-bar,dialog[open]";
        return [...document.querySelectorAll(selectors)].flatMap((node) => {
          const r = node.getBoundingClientRect();
          if (!r.width) return [];
          if (
            node.matches(".option:not([aria-current])") &&
            getComputedStyle(node.parentElement).overflowX === "auto"
          )
            return node.scrollWidth > node.clientWidth + 1 ? ["clipped queue item"] : [];
          // The intentionally cropped illustration extends past the total card.
          const contentOverflows = node.matches(".metric.total")
            ? [...node.querySelectorAll(":scope > :not(.art)")].some(
                (item) => item.getBoundingClientRect().right > r.right,
              )
            : node.scrollWidth > node.clientWidth + 1;
          return r.left < -1 || r.right > innerWidth + 1 || contentOverflows
            ? [node.className || node.id, node.scrollWidth, node.clientWidth]
            : [];
        });
      });
      if (over.length) faults.push([view, width, ...over]);
    }
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      for (const view of views) {
        await go(view);
        await geometry(view, width);
        if (view === "overview") {
          await click('[data-act="new"]');
          await geometry("new", width);
          await close();
        }
        if (view === "tracking") {
          await click('[data-dm-id="XC06181034"]');
          await checkMap("XC06181034");
          await geometry("tracking-selected", width);
          if (width >= 2512) {
            await shown(".tracking-info");
            assert.match(await text(".tracking-info h2"), /XC06181034/);
          }
        }
      }
    }
    // Crossing the same container breakpoint by resizing or collapsing the rail.
    await go("overview");
    for (const [width, compact, wide] of [
      [2079, false, false], [2080, false, true], [2000, false, false],
      [2000, true, true], [3440, true, true], [2560, false, true],
    ]) {
      await page.setViewportSize({ width, height: 1304 });
      if (await field("body").evaluate((el) => el.classList.contains("compact")) !== compact)
        await click("#top [data-act=menu]");
      await geometry("overview", width);
      assert.equal(await field(".capacity").isVisible(), wide);
      assert.equal(await field(".receipts-panel").isVisible(), wide);
      if (wide) {
        const { layoutIssues } = await page.evaluate(audit, {
          workspace: ".work", main: ".monitoring",
          bands: {
            right: { selectors: [".metric.rate", ".capacity", ".receipts-panel"], edges: ["left", "right"] },
            middle: { selectors: [".mapbox", ".issue-list", ".capacity"], edges: ["top", "bottom"] },
          },
        });
        assert.deepEqual(layoutIssues, []);
      }
    }
    // Reproduce the old cap. It never caused horizontal overflow or broken controls.
    const oldCap = await page.addStyleTag({content: "#main{max-width:1850px;margin-inline:auto}"});
    const limited = await page.evaluate(audit, {workspace: ".work", main: ".monitoring", minRatio: 0.85});
    assert.equal(limited.pageOverflow, 0);
    assert.match(limited.workspaceIssues.join(), /主区占比偏低/);
    const self = await page.evaluate(audit, {workspace: "#main", main: "#main", minRatio: 0.85});
    assert.match(self.workspaceIssues.join(), /工作区与主区相同/);
    await oldCap.evaluate((element) => element.remove());
    await geometry("restored", 2560);
    await click('.station-load[href*="from=north"]');
    await expectView("fleet");
    assert.equal(await field('#filters [name="from"]').inputValue(), "north");
    assert.equal(await field("tbody tr").count(), 2);
    assert.deepEqual(await field("tbody .badge").allTextContents(), ["空闲", "空闲"]);
    await go("overview");
    await field('.receipts-panel [data-act="verify"]').first().click();
    await submit();
    await expectView("receipts");
    await go("overview");
    assert.equal(await text(".receipts-panel .number"), "4");
    assert.deepEqual(faults, [], JSON.stringify(faults));
    assert.deepEqual(errors, []);
    console.log(
      engine.name() +
        " dispatch: " +
        views.length +
        " routes × " +
        widths.length +
        " widths, map, order lifecycle, exceptions, fleet, filters, CSV, persistence and reset OK",
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
