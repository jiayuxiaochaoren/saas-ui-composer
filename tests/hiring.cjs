// Uses the portable HTML only. Run with node tests/hiring.cjs after rebuilding hiring.
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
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
    const errors = [];
    const url = pathToFileURL(
      path.resolve(__dirname, "../saas-ui-composer/assets/hiring.html"),
    ).href;
    page.on("request", (r) => {
      if (!r.url().startsWith("blob:") && r.url().split(/[?#]/)[0] !== url) errors.push(r.url());
    });
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (c) => {
      if (c.type() === "error") errors.push(c.text());
    });
    page.setDefaultTimeout(3600);
    const click = (sel) => page.locator(sel).click();
    const text = (sel) => page.innerText(sel);
    const count = async (n) => {
      assert.equal(await page.locator("#profiles .profile").count(), Math.min(n, 6));
      assert.equal(await text("#h-total"), n + " 人");
    };
    const close = async () => {
      await page.keyboard.press("Escape");
      await page.waitForSelector("#h-dialog", { state: "hidden" });
    };
    const size = async (width) => {
      await page.setViewportSize({ width, height: width < 500 ? 760 : 940 });
      // A phone resize may clamp scrollY to the new document height after the first paint.
      await page.evaluate(
        () =>
          new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
      );
    };
    const check = async () => {
      const result = await page.evaluate(audit, { workspace: "#scene", main: "#h-page" });
      assert.deepEqual(
        result.issues,
        [],
        "geometry at " + result.width + "px: " + result.issues.join(", "),
      );
      assert.ok(
        result.controls.every((c) => c.inset === 12),
        JSON.stringify(result.controls),
      );
      const crowded = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            "dialog[open], article, .event, .person, .tools, .field-row, .identity, .tags",
          ),
        )
          .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.className),
      );
      assert.deepEqual(crowded, [], "clipped content at " + result.width + "px: " + crowded);
    };

    const nav = (id) => click(`[data-admin-page="${id}"]`);
    await page.goto(url);
    assert.equal(await text("#scene h1"), "招聘总览");
    assert.equal(await page.locator("[data-metric]").count(), 4);
    assert.equal(await page.locator("[data-upcoming]").count(), 5);
    assert.equal(await page.locator(".dwell [data-profile]").count(), 6);
    assert.match(await text(".h-rank"), /平均 3.7 天/);
    for (const width of [320, 390, 680, 864, 1000, 1280, 1440, 1920, 2560, 3440]) {
      await size(width);
      await check();
    }
    await size(1440);
    assert.match(await text(".h-gauge"), /11.1%/);
    assert.match(await text(".upcoming"), /240 分钟/);
    await click('[data-task="1"]');
    assert.match(await text(".advice"), /苏晓棠/);
    await page.selectOption("#h-scope","2");
    assert.match(await text(".h-gauge"), /33.3%/);
    assert.match(await text(".upcoming"), /何清禾/);
    assert.match(await text(".advice"), /许之恒/);
    assert.equal(await text('[data-metric="0"] b'),"397");
    await click('[data-pool="4"]');
    await count(1);
    assert.match(await text("#profiles"), /贺明川/);
    await nav("overview");
    assert.equal(await page.inputValue("#h-scope"),"2");
    await page.selectOption("#h-scope","0");
    await click("[data-peak]");
    assert.match(await text("#h-dialog"), /11\/29/);
    await close();
    const [download] = await Promise.all([page.waitForEvent("download"), click("[data-export]")]);
    const rows = fs
      .readFileSync(await download.path(), "utf8")
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .map((r) => r.split(","));
    assert.equal(rows.length, 14);
    for (let i = 0; i < 4; i++) {
      const total = rows.reduce((s, row) => s + Number(row[i + 1]), 0);
      assert.equal(total, Number((await text(`[data-metric="${i}"] b`)).replaceAll(",", "")));
    }
    assert.match(await text(".h-over-head"), /团队历史汇总/);
    assert.equal(rows.at(-1)[0], "2026-11-29");
    await click('[data-span="30"]');
    assert.equal(await page.locator("[data-point]").count(), 30);
    await click('[data-metric="0"]');
    assert.match(await text(".trend h2"), /收到简历/);
    assert.equal(await page.locator('[data-metric][aria-pressed=true]').getAttribute("aria-controls"), "h-trend");
    await click('[data-span="7"]');
    assert.equal(await page.locator("[data-point]").count(), 7);
    await size(320);
    const middle = page.locator('[data-point="3"]');
    await middle.hover();
    assert.ok(await middle.evaluate((el) => {
      const tip = document.querySelector("#h-pop").getBoundingClientRect();
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2;
      return el.hasAttribute("data-lit") && (tip.left >= x + 7 || tip.right <= x - 7);
    }), "The narrow trend label must clear the highlighted day");
    await page.mouse.move(0, 0);
    await size(1440);
    await page.focus('[data-point="6"]');
    await page.keyboard.press("ArrowLeft");
    assert.match(await text("#h-pop"), /11\/28/);
    await page.keyboard.press("Enter");
    assert.match(await text("#h-dialog"), /11\/28/);
    await close();
    await click("[data-advice]");
    assert.match(await text("#h-dialog"), /梁安/);
    await close();
    await click("[data-plan='8']");
    await click("#h-plan [type=submit]");
    assert.match(await text(".upcoming"), /6 场/);
    await click(".h-faces");
    assert.equal(await text("#scene h1"), "面试日程");
    // Read both panels in the same frame while the page transition settles.
    const [weekBox, dayBox] = await page.evaluate(() =>
      [".h-week", "#h-day-detail"].map((selector) => {
        const { y, height } = document.querySelector(selector).getBoundingClientRect();
        return { y, height };
      }),
    );
    assert.ok(Math.abs(weekBox.y - dayBox.y) <= 1 && Math.abs(weekBox.height - dayBox.height) <= 1);
    const waiting = await text(".h-waiting");
    await click("[data-weekday='4']");
    assert.match(await text("#h-day-detail .cal-title"), /周五/);
    assert.match(await text("#h-day-detail .cal-note"), /已安排 0 场/);
    assert.equal(await text(".h-waiting"), waiting);
    assert.ok((await page.locator("#h-day-detail").boundingBox()).height < weekBox.height);
    await click("[data-weekday='1']");
    assert.match(await text(".h-agenda .calendar"), /何清禾/);
    assert.equal(await page.locator("[data-weekday][aria-pressed=true]").getAttribute("aria-controls"), "h-day-detail");
    await click("[data-weekday='0']");
    assert.match(await text("[data-weekday='0']"), /09:00 梁安/);
    await click("[data-event='8']");
    await click("[data-edit]");
    await click("[data-release]");
    await click("[data-release-confirm]");
    assert.match(await text(".h-agenda"), /梁安/);
    await nav("jobs");
    await size(1920);
    const feet = await page.locator(".h-job-card .h-foot").evaluateAll(els => els.map(el => el.getBoundingClientRect().bottom));
    assert.equal(feet.length, 5);
    assert.ok(Math.max(...feet) - Math.min(...feet) <= 1, feet.join(","));
    await size(1440);
    await click("[data-goal='1']");
    await page.fill("[name=goal]", "7");
    await click("#h-goals button");
    assert.match(await text(".h-job-grid"), /计划 7 人/);
    await click("[data-admin-log]");
    assert.equal(await text("#admin-work h1"), "操作记录");
    await page
      .locator(".aw-activity[data-al-origin=session]")
      .filter({ hasText: "调整招聘名额" })
      .first()
      .waitFor();
    await page.goBack();
    await page.locator("[data-admin-page=jobs][aria-current=page]").waitFor();
    assert.match(await text(".h-job-grid"), /计划 7 人/);
    await click("[data-open-job='1']");
    await count(3);
    await page.selectOption("#h-job", "0");
    await page.keyboard.press("Control+k");
    await page.fill("#admin-query", "林知夏");
    await page.keyboard.press("Enter");
    assert.match(await text("#h-dialog"), /林知夏/);
    await close();
    await count(12);
    const portraits = new Set();
    for (const number of [1, 2]) {
      await click(`#h-pages [data-page-to="${number}"].op-number`);
      await page.locator("#profiles img").evaluateAll(images => Promise.all(images.map(img => img.decode())));
      for (const src of await page.locator("#profiles img").evaluateAll(images => images.map(img => img.src)))
        portraits.add(src);
    }
    assert.equal(portraits.size, 12);
    await click("#h-pages [data-page-step=prev]");
    for (const width of [320, 390, 680, 864, 1031, 1280, 1440, 1920, 2150, 2560, 3440]) {
      await size(width);
      await check();
    }
    await size(1440);
    await page.keyboard.press("/");
    assert.ok(await page.locator("#h-query:focus").count());
    await page.fill("#h-query", "typescript");
    await count(1);
    await page.selectOption("#h-job", "1");
    await count(0);
    await click("[data-reset]");
    await click("[data-saved]");
    await count(3);
    await click("#profiles [data-save='4']");
    await count(2);
    await click("[data-saved]");
    await page.selectOption("#h-job", "2");
    await count(3);
    await click("[data-view=rows]");
    await check();
    await click("[data-stage='0']");
    await count(1);
    await click("[data-profile='1']");
    assert.match(await text("#h-dialog"), /低代码编辑器/);
    await click("[data-progress]");
    await click("[data-back]");
    assert.equal(await text("#h-dialog [aria-current=step]"), "待筛选");
    await click("[data-progress]");
    await click("[data-advance]");
    await count(0);
    await click("[data-reset]");
    await click("[data-view=cards]");
    await click("[data-profile='1']");
    assert.equal(await text("#h-dialog [aria-current=step]"), "初试");
    await page.keyboard.press("ArrowRight");
    assert.match(await text("#h-dialog"), /徐意/);
    await page.keyboard.press("ArrowLeft");
    await click("[data-edit]");
    await check();

    // Existing booking runs 10:00–10:45. Overlapping requests fail; adjacent bookings are valid.
    const start = (label) => page.selectOption("[name=start]", { label });
    const blocked = () => page.isDisabled("#h-plan [type=submit]");
    await start("09:30");
    assert.ok(await blocked());
    assert.match(await text(".validation"), /林知夏.*10:00.*10:45/);
    await start("10:30");
    assert.ok(await blocked());
    await start("17:30");
    assert.ok(await blocked());
    await start("10:45");
    assert.ok(!(await blocked()));
    await click("#h-plan [type=submit]");
    assert.equal(await page.locator("#h-schedule [data-event]").count(), 4);
    await click("[data-plan='1']");
    assert.ok(!(await blocked()));
    await page.selectOption("[name=day]", "1");
    await start("09:30");
    assert.ok(await blocked());
    await start("11:30");
    await click("#h-plan [type=submit]");
    assert.match(await text("#h-schedule"), /11:30/);
    await click("[data-event='1']");
    await click("[data-progress]");
    assert.match(await text("#h-dialog"), /释放明天 11:30/);
    await click("[data-advance]");
    assert.doesNotMatch(await text("#h-schedule"), /11:30/);
    await click("[data-profile='1']");
    assert.equal(await text("#h-dialog [aria-current=step]"), "复试");
    await close();
    assert.ok(await page.locator("[data-profile='1']:focus").count());
    await size(320);
    await click("[data-calendar]");
    await click("#h-dialog [data-day='4']");
    assert.match(await text("#h-dialog"), /暂无面试/);
    await click("#h-dialog [data-day='0']");
    await click("#h-dialog [data-event='2']");
    await check();
    await click("[data-edit]");
    await check();
    await click("[data-release]");
    await click("[data-release-confirm]");
    await click("[data-calendar]");
    assert.doesNotMatch(await text("#h-dialog"), /徐意/);
    await close();
    await page.selectOption("#h-job", "2");
    await page.selectOption("#h-stage", "3");
    await count(2);
    await check();

    await click("[data-add]");
    await check();
    await page.fill("[name=name]", "许之恒");
    await page.fill("[name=city]", "上海");
    await page.fill("[name=years]", "0");
    await click("#h-add [type=submit]");
    assert.match(await text(".validation"), /同名/);
    const longName = "南方工作室".repeat(8);
    await page.fill("[name=name]", longName);
    await page.fill("[name=city]", "LongCity".repeat(3));
    await page.fill("[name=skills]", "Typescript".repeat(5) + ", 研究");
    await page.fill("[name=bio]", "<img src=error onerror=alert(1)>" + "任".repeat(300));
    await click("#h-add [type=submit]");
    await count(4);
    await check();
    await click("[data-profile='12']");
    assert.match(await text("#h-dialog"), /<img src=error/);
    assert.equal(await page.locator("#h-dialog img").count(), 0);
    await check();
    await close();
    await size(390);
    await check();
    await size(2560);
    await check();
    await click("[data-view=rows]");
    await check();
    await page.reload();
    await count(12);
    const absent = async (selector) =>
      assert.equal(await page.locator(selector).count(), 0, selector);
    const writes =
      "[data-save],[data-saved],[data-plan],[data-add],[data-edit],[data-progress],[data-advance],[data-release]";
    const calendar = "#h-schedule,[data-day],[data-event],[data-plan],[data-calendar],[data-edit]";
    await page.goto(url + "?access=read");
    await absent(writes);
    assert.equal(await text(".read-mode"), "只读演示");
    await click("[data-day='1']");
    await click("[data-event='6']");
    await absent(writes);
    assert.match(await text("#h-dialog"), /明天 09:30/);
    await close();
    await click("[data-detail='0']");
    assert.match(await text("#h-dialog"), /今天 10:00/);
    await close();
    await size(390);
    await click("[data-calendar]");
    await click("#h-dialog [data-event='6']");
    await absent(writes);
    await check();
    await close();
    await size(1440);
    await page.goto(url + "?schedule=view");
    await absent("[data-plan]");
    assert.ok(await page.isVisible("[data-add]"));
    await click("[data-profile='0']");
    await absent("[data-edit]");
    await click("[data-progress]");
    assert.match(await text("#h-dialog"), /原预约保持不变/);
    await click("[data-advance]");
    assert.match(await text("[data-event='0']"), /复试/);
    await click("[data-event='0']");
    assert.equal(await text("#h-dialog [aria-current=step]"), "待录用");
    assert.match(await text("#h-dialog"), /原复试预约/);
    await close();
    await page.goto(url + "?schedule=off");
    await absent(calendar);
    assert.doesNotMatch(await text("#profiles"), /安排初试|安排复试|10:00/);
    await click("[data-profile='0']");
    await absent(calendar);
    assert.doesNotMatch(await text("#h-dialog"), /10:00/);
    await click("[data-progress]");
    assert.doesNotMatch(await text("#h-dialog"), /释放/);
    await close();
    await page.goto(url + "?access=read&volume=large&schedule=off");
    await absent(writes + "," + calendar);
    assert.equal(await page.getAttribute("#profiles", "class"), "rows");
    assert.equal(await page.getAttribute("[data-view=rows]", "aria-pressed"), "true");
    for (const width of [320, 390, 1024, 1440, 1920, 2560]) {
      await size(width);
      await check();
      if (width === 390) {
        await click("#h-pages [data-page-step=next]");
        await page
          .locator("[data-profile='9']")
          .evaluate((el) => el.scrollIntoView({ block: "center" }));
        const scroll = await page.evaluate(() => window.scrollY);
        assert.ok(scroll > 0);
        await click("[data-profile='9']");
        await close();
        assert.ok(Math.abs((await page.evaluate(() => window.scrollY)) - scroll) < 2);
      }
    }
    assert.ok(
      await page
        .locator(".library")
        .evaluate((el) => window.innerWidth - el.getBoundingClientRect().right < 80),
    );
    await click("[data-view=cards]");
    await check();
    await page.fill("#h-query", "杭州");
    await count(2);
    await click("[data-profile='1']");
    await absent(writes + "," + calendar);
    await check();
    await close();
    await page.goto(url + "?volume=large");
    await click("[data-plan='0']");
    await check();
    await close();
    await click("[data-view=cards]");
    assert.equal(await page.getAttribute("#profiles", "class"), "cards");
    await size(390);
    await click("[data-admin-toggle]:visible");
    await nav("overview");
    await check();
    await click("[data-admin-toggle]:visible");
    await nav("jobs");
    await check();
    await click("[data-admin-toggle]:visible");
    await nav("schedule");
    await check();
    assert.deepEqual(errors, []);
    console.log(
      "Hiring passed: overview, historical totals, export, jobs, availability, admin navigation, offline portraits, search, role and stage filters, favorites, details, scheduling conflicts, stage changes, mobile forms, geometry, reset and planner options.",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
