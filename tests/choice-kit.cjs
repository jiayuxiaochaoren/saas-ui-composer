"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const url = pathToFileURL(path.resolve(__dirname, "../index.html")).href + "?tool=choice";

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https?:/, (route) => {
      errors.push(route.request().url());
      return route.abort();
    });
    const section = page.locator("#jump-choice");
    const one = (s) => section.locator(s);
    const status = (id) => one(`#ck-${id} [role=status]`).textContent();
    await page.goto(url);
    await one("#ck-period").waitFor();
    assert.equal(await one(".kit-cell").count(), 8);
    for (const width of [1750, 1290, 978, 750, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const leaks = await section.evaluate(async (el) => {
        await document.fonts.ready;
        const problems = [];
        if (el.scrollWidth > el.clientWidth + 1) problems.push("section");
        for (const cell of el.querySelectorAll(".kit-cell")) {
          const { left, right } = cell.getBoundingClientRect();
          for (const child of cell.querySelectorAll(
            ".kit-body,button,select,label,input,[role=status]",
          )) {
            const r = child.getBoundingClientRect();
            if (!r.width) continue;
            if (r.left < left || r.right > right || child.scrollWidth > child.clientWidth + 1)
              problems.push([
                cell.id,
                child.className || child.nodeName,
                child.scrollWidth,
                child.clientWidth,
              ]);
          }
        }
        return problems;
      });
      assert.deepEqual(leaks, [], `width ${width}: ${JSON.stringify(leaks)}`);
    }
    const open = one(".ck-period-open");
    await one('[data-ck-last="7"]').click();
    assert.equal(await one(".ck-length").textContent(), "共 7 天");
    await open.press("Enter");
    await page.keyboard.press("ArrowUp");
    assert.equal(await one("[data-ck-day]:focus").getAttribute("data-ck-day"), "17");
    await page.keyboard.press("Enter");
    assert(await one("[data-ck-confirm]").isDisabled());
    await page.keyboard.press("Escape");
    await one(".ck-period-open:focus").waitFor();
    assert.equal(await one(".ck-length").textContent(), "共 7 天");
    await open.click();
    await one('[data-ck-day="15"]').click();
    await one('[data-ck-day="9"]').click();
    await one("[data-ck-confirm]").click();
    assert.equal(await open.textContent(), "11/09 – 11/15");
    assert.equal(await one(".ck-stripe .ck-on").count(), 7);

    await one("[data-ck-clear]").click();
    assert.equal(await status("repeat"), "已暂停");
    await one("[data-ck-work]").click();
    await one(".ck-week button").last().press("Space");
    assert.equal(await status("repeat"), "每周 6 次");
    assert.match(await one(".ck-next").textContent(), /12\/01/);
    assert.equal(await status("quiet"), "跨日 · 9 小时");
    const start = one(".ck-hours select").first();
    await start.selectOption("28");
    assert.match(await status("quiet"), /关闭/);
    await start.selectOption("25");
    assert.match(await status("quiet"), /当日.*45 分/);
    const input = one(".ck-query input");
    await input.fill("不存在");
    assert(await one(".ck-options small").isVisible());
    await input.fill("专业版");
    assert.equal(await one(".ck-options button:visible").count(), 1);
    await input.press("Enter");
    assert.equal(await status("tags"), "已选 3 项");
    assert.equal(await input.inputValue(), "");
    const parent = one(".ck-parent input");
    assert(await parent.evaluate((el) => el.indeterminate));
    await parent.press("Space");
    assert.equal(await one("#ck-members input:checked").count(), 3);
    await one("[data-ck-restore]").click();
    assert(await parent.evaluate((el) => el.indeterminate));
    await one(".ck-parent button").click();
    assert(await one("#ck-members").isHidden());
    await one(".ck-parent button").press("Enter");
    assert(await one("#ck-members").isVisible());

    const places = one(".ck-path select");
    await places.first().selectOption("广东省");
    assert.equal(await places.nth(1).inputValue(), "");
    assert(await places.last().isDisabled());
    await places.nth(1).selectOption("深圳市");
    await places.last().selectOption("福田区");
    assert.equal(await status("area"), "广东省 · 深圳市 · 福田区");
    await one('[data-ck-date="1"]').click();
    assert.match(await status("book"), /请选择/);
    assert(await one(".ck-slots button").first().isDisabled());
    await one(".ck-slots button").nth(1).click();
    assert.match(await status("book"), /09:30 – 10:00/);
    assert.equal(await status("price"), "¥250");
    await one(".ck-billing input").check();
    assert.equal(await status("price"), "¥2,400");
    await one(".ck-offers input").nth(1).press("ArrowRight");
    assert.equal(await status("price"), "¥4,800");
    assert.deepEqual(errors, []);
    console.log(`${engine.name()} choice: 8 widgets, 6 widths, pointer + keyboard OK`);
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
