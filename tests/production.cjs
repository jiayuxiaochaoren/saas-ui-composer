// Exercise the self-contained production template with no server or external assets.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");

async function run() {
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const url = pathToFileURL(
      path.resolve(__dirname, "../saas-ui-composer/assets/production.html"),
    ).href;
    const errors = [];
    page.setDefaultTimeout(4000);
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("request", (request) => {
      if (request.url().split(/[?#]/)[0] !== url) errors.push(request.url());
    });
    const click = (selector) => page.locator(selector).first().click();
    const text = (selector) => page.locator(selector).first().innerText();
    const close = () => page.keyboard.press("Escape");
    const checkLayout = async () => {
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      const result = await page.evaluate(audit, { workspace: "#scene", main: ".pf-dashboard, .pf-grid, .pf-admin" });
      assert.deepEqual(result.issues, [], String(result.width) + " " + result.issues.join());
      const selected = page.locator("[data-station][aria-pressed=true]");
      if (await selected.count()) {
        assert.equal(await selected.getAttribute("aria-controls"), "pf-inspect");
        assert.equal(
          await selected.locator(".pf-station-id").textContent(),
          await text("#pf-selected b"),
        );
        if (await page.locator(".pf-chartbox").count()) {
          for (const [a, b] of [
            [".pf-floor", ".pf-inspect"],
            [".pf-chartbox", ".pf-alerts"],
          ]) {
            const [left, right] = await page.evaluate(
              (pair) =>
                pair.map((selector) =>
                  document.querySelector(selector).getBoundingClientRect().toJSON(),
                ),
              [a, b],
            );
            if (left.x + left.width <= right.x) {
              assert.ok(
                Math.abs(left.y - right.y) < 1,
                a + " and " + b + " top at " + result.width,
              );
              assert.ok(
                Math.abs(left.height - right.height) < 1,
                a + " and " + b + " bottom at " + result.width,
              );
            }
          }
        }
      }
      result.controls.forEach((c) => assert.equal(c.inset, 12, JSON.stringify(c)));
      const broken = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            "#scene button,#pf-dialog[open],#scene section:not(.pf-floor),.pf-stats,.pf-title,.pf-key",
          ),
        )
          .filter((el) => el.clientWidth && el.scrollWidth - el.clientWidth > 1)
          .map((el) => el.outerHTML.slice(0, 120)),
      );
      assert.deepEqual(broken, [], "Overflow at width " + result.width + ": " + broken.join());
    };
    const nav = async (id) => {
      if (page.viewportSize().width < 1000) await click("#admin-mobile [data-admin-toggle]");
      await click(`[data-admin-page="${id}"]`);
      await page.locator(`#scene[data-module="${id}"]`).waitFor();
    };
    const rows = page.locator(".pf-table tbody tr");
    const lineAlerts = async (from, line, shift) => {
      await click(`${from} [data-pf=log]`);
      await page.locator("#scene[data-module=alerts]").waitFor();
      assert.equal(new URL(page.url()).hash, "#alerts");
      assert.equal(await page.locator("dialog[open]").count(), 0);
      assert.equal(await page.inputValue("#pf-shift"), shift);
      assert.equal(await page.inputValue("#pf-search"), "");
      assert.equal(await page.locator("[data-status='0']").getAttribute("aria-pressed"), "true");
      assert.equal(await rows.count(), 3);
      assert.equal(await rows.locator(`th [data-pf=case][data-line="${line}"]`).count(), 3);
    };
    const hitArea = async (selector) => {
      const row = page.locator(selector).first();
      const measure = () =>
        row.evaluate((el) => {
          const children = [...el.children].filter((c) => c.getClientRects().length);
          const first = children[0].getBoundingClientRect(),
            last = children.at(-1).getBoundingClientRect();
          const rect = el.getBoundingClientRect();
          return {
            left: first.left - rect.left,
            right: rect.right - last.right,
            bg: getComputedStyle(el).backgroundColor,
          };
        });
      await row.hover();
      await page.waitForTimeout(175);
      const hover = await measure();
      const report = await page.evaluate(audit, { rows: selector });
      assert.ok(report.rows.length);
      assert.deepEqual(report.rows[0], { id: "row-1", start: hover.left, end: hover.right });
      assert.ok(!report.issues.some((issue) => issue.includes("操作行")), report.issues.join("\n"));
      assert.ok(
        hover.left >= 12 && hover.left <= 16 && Math.abs(hover.left - hover.right) <= 1,
        selector + JSON.stringify(hover),
      );
      await page.mouse.move(1, 1);
      await page.keyboard.press("Tab");
      await row.focus();
      await page.waitForTimeout(175);
      const focus = await measure();
      assert.notEqual(hover.bg, "rgba(0, 0, 0, 0)");
      assert.deepEqual(
        focus,
        hover,
        "Focus and hover must use identical insets and fill on " + selector,
      );
    };
    await page.goto(url + "#overview");
    assert.equal(await text("[data-output]"), "13,335");
    assert.equal(await page.locator(".pf-unit").count(), 15);
    assert.equal(await page.locator(".pf-queue button").count(), 4);
    for (const width of [320, 390, 680, 768, 920, 1024, 1280, 1440, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      await checkLayout();
    }
    await hitArea(".pf-queue button");
    await click("[data-span='4']");
    assert.equal(await page.locator("[data-slot]").count(), 6);
    await page.locator("[data-slot='2']").hover();
    assert.match(await text(".pf-stack-tip"), /10:00 – 11:00/);
    assert.ok(await page.locator(".pf-stack-tip").evaluate((el) =>
      el.getBoundingClientRect().top >= document.querySelector(".pf-histogram .pf-axis").getBoundingClientRect().bottom));
    await click("[data-slot='2']");
    await click("[data-slot-line='1']");
    assert.match(await text("#pf-dialog"), /总装二线 · 白班 · 10:00 – 11:00/);
    assert.equal(await page.locator(".pf-period-table tbody tr").count(), 4);
    await close();
    await page.goBack();
    await click("[data-offline]");
    assert.equal(await rows.count(), 1);
    assert.match(await text(".pf-table tbody"), /B-02/);
    await nav("overview");
    await click(".pf-queue button");
    await click("[data-pf=ack]");
    await close();
    assert.equal(await page.locator(".pf-queue [data-stage='0']").count(), 2);
    await page.selectOption("#pf-shift", "1");
    assert.equal(await page.locator("[data-offline]").count(), 0);
    await click(".pf-unit[data-unit='3'][data-line='2']");
    assert.match(await text(".pf-equipment"), /C-04/);
    assert.equal(await page.inputValue("#pf-shift"), "1");
    await page.goto(url + "?access=read&line=fixed&metric=off#overview");
    assert.equal(await page.locator(".pf-unit").count(), 5);
    assert.equal(await page.locator(".pf-stacks,[data-output]").count(), 0);
    await click(".pf-queue button");
    assert.equal(await page.locator("[data-pf=ack],#pf-repair").count(), 0);
    await close();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(url);
    const before = await text("[data-pf=play] time");
    await page.waitForFunction(
      (t) => document.querySelector("[data-pf=play] time").textContent !== t,
      before,
    );
    await click("[data-pf=play]");
    assert.match(await text("[data-pf=play]"), /暂停/);
    const frozen = await text("[data-pf=play] time");
    for (const width of [320, 360, 390, 610, 730, 768, 961, 1024, 1201, 1280, 1440, 1920, 2560]) {
      await page.setViewportSize({ width, height: Math.max(790, Math.round((width * 9) / 16)) });
      await checkLayout();
      assert.ok(
        await page.locator("[data-station][aria-pressed=true]").evaluate((el) => {
          const r = el.getBoundingClientRect();
          return r.left >= 0 && r.right <= window.innerWidth;
        }),
      );
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    // 工位按钮覆盖整台设备，悬浮时只高亮标签和设备，点击区保持透明。
    const stations = page.locator(".pf-map [data-station]");
    const selectedId = await text("#pf-selected b");
    assert.equal(await stations.count(), 5);
    for (const station of await stations.all()) {
      await station.hover();
      await page.waitForTimeout(175);
      const fill = await station.evaluate((el) => {
        const style = getComputedStyle(el);
        return [style.backgroundColor, style.backgroundImage];
      });
      assert.deepEqual(fill, ["rgba(0, 0, 0, 0)", "none"], await station.getAttribute("aria-label"));
      const tag = station.locator(".pf-tag");
      assert.ok(await tag.isVisible());
      const border = await tag.evaluate((el) => getComputedStyle(el).borderTopColor);
      assert.notEqual(border, "rgba(0, 0, 0, 0)");
      assert.equal(await text("[data-station][aria-pressed=true] .pf-station-id"), selectedId);
      assert.equal(await text("#pf-selected b"), selectedId);
    }
    for (const interval of [2, 4, 1]) {
      await click('[data-interval="' + interval + '"]');
      const bars = page.locator(".pf-bar");
      assert.equal(await bars.count(), 24 / interval);
      const total = await bars.evaluateAll((b) =>
        b.reduce(
          (sum, el) => sum + Number(el.getAttribute("aria-label").match(/产量 (\d+) 件/)[1]),
          0,
        ),
      );
      assert.equal(total, 4516);
      await bars.first().focus();
      assert.ok(await page.isVisible("#pf-tip"));
      assert.match(await text("#pf-tip"), /08:00/);
      assert.ok(await page.locator("#pf-tip").evaluate((el) => {
        const axis = document.querySelector(".pf-chart .pf-axis").getBoundingClientRect();
        return el.getBoundingClientRect().top >= axis.bottom && el.scrollWidth <= el.clientWidth;
      }), "The period readout must leave the controls, matrix and axis uncovered");
      await page.keyboard.press("Enter");
      assert.equal(await page.locator(".pf-period-table tbody tr").count(), interval);
      await click("[data-step='1']");
      assert.ok(await page.isVisible("[data-step='0']"));
      await close();
    }
    assert.equal(await text("[data-pf=play] time"), frozen);
    await click("[data-station='3']");
    assert.match(await text(".pf-equipment"), /视觉检测仪/);
    await checkLayout();
    assert.equal(await page.locator(".pf-rows [data-selected]").getAttribute("data-record"), "3");
    await click("[data-pf=prev]");
    assert.match(await text(".pf-equipment"), /锁付机械臂/);
    assert.equal(
      await page.locator("[data-machine][data-selected]").getAttribute("data-machine"),
      "2",
    );
    await page.selectOption("#pf-range", "2");
    assert.match(await text("#pf-trace"), /13:30/);
    await hitArea(".pf-rows button");
    await click("[data-pf=list]");
    await hitArea("#pf-dialog .pf-item");
    assert.equal(await page.locator("[data-pick]").count(), 5);
    await click("[data-pick='1']");
    assert.match(await text(".pf-equipment"), /伺服压装机/);
    await click("[data-record='2']");
    await click("[data-pf=ack]");
    assert.match(await text(".pf-equipment"), /处理中/);
    assert.match(await text("#pf-dialog"), /已确认/);
    await close();
    await page.setViewportSize({ width: 320, height: 780 });
    await click("[data-pf=event]");
    await checkLayout();
    await page.fill("[name=note]", "   ");
    await page.check("[name=reviewed]");
    assert.ok(await page.isDisabled("#pf-repair button"));
    const note = "复核读数".repeat(36) + "<img src=x> & " + "A".repeat(95);
    await page.fill("[name=note]", note);
    await click("#pf-repair button");
    await checkLayout();
    assert.equal(await text("blockquote"), note);
    assert.equal(await page.locator("blockquote img").count(), 0);
    await close();
    assert.match(await text(".pf-equipment"), /正常运行/);
    assert.match(await text(".pf-alerts"), /1 未恢复/);
    assert.equal(await page.locator("[data-station].pf-hot").count(), 1);
    await lineAlerts(".pf-top", 0, "0");
    assert.equal(await page.inputValue("#pf-scope"), "1");
    await checkLayout();
    await click(".pf-actions [data-pf=case][data-unit='3']");
    await page.fill("[name=note]", "复核正常");
    await page.check("[name=reviewed]");
    await click("#pf-repair button");
    await close();
    assert.equal(await rows.locator(".pf-state").filter({ hasText: "已恢复" }).count(), 3);
    await page.fill("#pf-search", "A-04");
    await click("[data-status='3']");
    assert.equal(await rows.count(), 1);
    await click("[data-pf=back]");
    assert.match(await text(".pf-alerts"), /0 未恢复/);
    await page.selectOption("#pf-line", "1");
    await click("[data-pf=list]");
    await checkLayout();
    await click("[data-pick='1']");
    assert.match(await text(".pf-info"), /未联网/);
    assert.match(await text(".pf-info"), /未知/);
    assert.equal(await page.locator("#pf-trace svg").count(), 0);
    await page.selectOption("#pf-shift", "1");
    assert.match(await text("[data-pf=play]"), /22:00/);
    assert.match(await text(".pf-alerts"), /2 未恢复/);
    await click("[data-station='0']");
    await lineAlerts(".pf-alerts", 1, "1");
    assert.equal(await page.inputValue("#pf-scope"), "2");
    await page.goBack();
    await page.locator("#scene[data-module=monitor]").waitFor();
    assert.match(await text(".pf-equipment"), /B-01/);
    assert.equal(await page.inputValue("#pf-shift"), "1");
    await page.selectOption("#pf-line", "0");
    await page.selectOption("#pf-shift", "0");
    assert.match(await text(".pf-alerts"), /0 未恢复/);
    await click("[data-pf=play]");
    await page.waitForFunction(
      (t) => document.querySelector("[data-pf=play] time").textContent !== t,
      frozen,
    );
    await page.reload();
    assert.match(await text(".pf-alerts"), /2 未恢复/);
    await click("[data-pf=list]");
    await hitArea("#pf-dialog .pf-item");
    await close();
    await hitArea(".pf-rows button");
    await nav("devices");
    for (const width of [320, 390, 768, 961, 1024, 1280, 1440, 1920, 2560]) {
      await page.setViewportSize({ width, height: Math.max(800, Math.round((width * 9) / 16)) });
      await checkLayout();
    }
    assert.equal(await rows.count(), 10);
    assert.match(await text(".pf-admin .op-range"), /1–10 \/ 共 15 条/);
    await click(".pf-admin [data-page-step=next]");
    assert.equal(await rows.count(), 5);
    assert.ok(await page.isDisabled(".pf-admin [data-page-step=next]"));
    await page.fill("#pf-search", "锁付");
    assert.equal(await rows.count(), 3);
    await page.selectOption("#pf-scope", "1");
    assert.equal(await rows.count(), 1);
    await click("[data-status='1']");
    assert.ok(await page.isVisible(".pf-empty"));
    await click("[data-pf=reset]");
    assert.equal(await rows.count(), 10);
    assert.match(await text(".pf-admin .op-range"), /1–10 \/ 共 15 条/);
    await click("[data-status='4']");
    assert.equal(await rows.count(), 1);
    await click(".pf-table [data-pf=asset]");
    assert.match(await text("#pf-dialog"), /未联网/);
    await click("#pf-dialog [data-pf=locate]");
    assert.match(await text(".pf-equipment"), /B-02/);
    await nav("alerts");
    assert.equal(await rows.count(), 7);
    assert.equal(await text("[data-admin-page=alerts] .ad-count"), "4");
    await page.fill("#pf-search", "A-03");
    assert.equal(await rows.count(), 1);
    await click(".pf-table [data-pf=case]");
    await click("[data-pf=ack]");
    await page.fill("[name=note]", "现场复核通过");
    await page.check("[name=reviewed]");
    await click("#pf-repair button");
    await close();
    assert.match(await text(".pf-table tbody"), /已恢复/);
    assert.equal(await text("[data-admin-page=alerts] .ad-count"), "3");
    await click("[data-admin-log]");
    assert.equal(await text("#admin-work h1"), "操作记录");
    await page
      .locator(".aw-activity[data-al-origin=session]")
      .filter({ hasText: "完成报警处理" })
      .first()
      .waitFor();
    await page.goBack();
    await page.locator("[data-admin-page=alerts][aria-current=page]").waitFor();
    assert.equal(await page.inputValue("#pf-search"), "A-03");
    assert.equal(await rows.count(), 1);
    assert.match(await text(".pf-table tbody"), /已恢复/);
    await click(".pf-table [data-pf=locate]");
    assert.match(await text(".pf-equipment"), /A-03/);
    assert.match(await text(".pf-equipment"), /正常运行/);
    await click("[data-admin-search]:visible");
    await page.fill("#admin-query", "B-01");
    await click("[data-admin-result]");
    assert.match(await text("#pf-dialog"), /B-01/);
    await close();
    await nav("alerts");
    await page.setViewportSize({ width: 320, height: 780 });
    await checkLayout();
    await click("[data-pf=back]");
    assert.equal(await page.locator("[data-station]").count(), 5);
    for (const query of ["access=read", "history=off", "access=read&history=off"]) {
      await page.goto(url + "?" + query);
      const readOnly = query.includes("access=read");
      const history = !query.includes("history=off");
      for (const width of [320, 390, 768, 961, 1201, 1440, 2560]) {
        await page.setViewportSize({ width, height: Math.max(790, Math.round((width * 9) / 16)) });
        await checkLayout();
      }
      assert.equal(await page.locator("#pf-trace,#pf-range,.pf-chartbox").count(), history ? 3 : 0);
      assert.equal(await page.locator(".pf-rows [data-record]").count(), 3);
      const initial = await text("[data-current]");
      await page.waitForFunction(
        (t) => document.querySelector("[data-current]").textContent !== t,
        initial,
      );
      assert.match(await text("[data-pf=event]"), readOnly ? /查看报警/ : /确认报警/);
      if (readOnly) {
        for (const sel of ["[data-pf=event]", "[data-record='3']", "[data-record='0']"]) {
          await click(sel);
          assert.match(await text("#pf-dialog"), /只读/);
          assert.equal(await page.locator("#pf-repair,[data-pf=ack],textarea").count(), 0);
          await close();
        }
        assert.match(await text(".pf-alerts"), /2 未恢复/);
        await click(".pf-rows [data-record='2']");
        await lineAlerts("#pf-dialog", 0, "0");
        await click("[data-pf=case]");
        assert.equal(await page.locator("#pf-repair,[data-pf=ack],textarea").count(), 0);
        await close();
        await nav("monitor");
      } else {
        await click("[data-pf=event]");
        await click("[data-pf=ack]");
        assert.equal(await page.locator("#pf-repair").count(), 1);
        await close();
      }
      await page.selectOption("#pf-shift", "1");
      assert.equal(await page.locator("#pf-trace,#pf-range,.pf-chartbox").count(), history ? 3 : 0);
      assert.match(await text("[data-pf=event]"), readOnly ? /查看报警/ : /确认报警/);
    }
    await page.goto(url + "?line=fixed&metric=off");
    for (const width of [320, 390, 768, 961, 1201, 1440, 2560]) {
      await page.setViewportSize({ width, height: Math.max(790, Math.round((width * 9) / 16)) });
      await checkLayout();
    }
    assert.equal(await page.locator("#pf-line,#pf-trace,[data-current],.pf-chartbox").count(), 0);
    assert.match(await text(".pf-status-only"), /电机温度过高/);
    assert.doesNotMatch(await text("#scene"), /°C|kN|节拍|产量/);
    await click("[data-pf=event]");
    assert.doesNotMatch(await text("#pf-dialog"), /°C|上限/);
    await click("[data-pf=ack]");
    await close();
    assert.match(await text(".pf-info"), /处理中/);
    await click("[data-station='1']");
    assert.match(await text(".pf-status-only"), /暂无报警/);
    const clock = await text("[data-pf=play] time");
    await page.waitForFunction(
      (t) => document.querySelector("[data-pf=play] time").textContent !== t,
      clock,
    );
    await lineAlerts(".pf-alerts", 0, "0");
    assert.equal(await page.locator("#pf-scope").count(), 0);
    await nav("devices");
    assert.equal(await rows.count(), 5);
    assert.equal(await page.locator("#pf-scope").count(), 0);
    assert.doesNotMatch(await text("#scene"), /°C|kN|节拍|产量/);
    assert.deepEqual(errors, []);
    console.log(
      "Production passed: offline assets, 13 widths, telemetry, line / shift, station selection, totals, acknowledgement, validation, recovery, disconnected device, read-only current-only modes, matrix drill-down, equipment register, alert queue, search and hover geometry.",
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
