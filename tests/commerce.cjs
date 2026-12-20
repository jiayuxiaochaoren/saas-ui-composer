// Exercise the standalone file. Verify all aggregates against exported order rows.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");

async function run() {
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  const url = pathToFileURL(
    path.resolve(__dirname, "../saas-ui-composer/assets/commerce.html"),
  ).href;
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 960 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on("request", (req) => {
      if (req.url().split(/[?#]/)[0] !== url && !req.url().startsWith("blob:"))
        errors.push(req.url());
    });
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    const find = (key, value) =>
      page
        .locator(
          '[data-shop="' + key + '"]' + (value === undefined ? "" : '[data-value="' + value + '"]'),
        )
        .first();
    const click = async (key, value) => {
      if (key !== "view") return find(key, value).click();
      if (page.viewportSize().width < 1000) await page.click("[data-admin-toggle]:visible");
      const id = ["overview", "products", "orders", "fulfillment"][value];
      await page
        .locator('[data-admin-page="' + id + '"]:visible')
        .first()
        .click();
    };
    const geometry = async () => {
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      const result = await page.evaluate(audit, { main: "#shop", workspace: "#scene" });
      assert.deepEqual(result.issues, [], JSON.stringify(result));
      assert(result.controls.every((c) => c.inset === 12));
      const misaligned = await page.evaluate(() => {
        const issues = [];
        const box = (s) => document.querySelector(s)?.getBoundingClientRect();
        const total = box(".overview .headline"),
          queue = box(".queue .headline");
        if (total && queue && total.right < queue.left && Math.abs(total.top - queue.top) > 1)
          issues.push("Overview and fulfillment headings");
        for (const row of document.querySelectorAll(
          ".queue > button, .ranked button, .by-channel button",
        )) {
          const children = [...row.children].filter((item) => item.getClientRects().length);
          const r = row.getBoundingClientRect();
          const l = children[0].getBoundingClientRect().left - r.left;
          const end = r.right - children.at(-1).getBoundingClientRect().right;
          if (Math.min(l, end) < 11.9 || Math.abs(l - end) > 1)
            issues.push([row.textContent, l, end]);
        }
        return issues;
      });
      assert.deepEqual(misaligned, [], JSON.stringify([result.width, misaligned]));
    };
    const number = (text) => Number(text.replace(/[^.\d]/g, ""));
    const total = (rows) => rows.reduce((n, r) => n + Number(r[6]), 0);
    const exported = async () => {
      const [file] = await Promise.all([page.waitForEvent("download"), click("export")]);
      const lines = fs
        .readFileSync(await file.path(), "utf8")
        .trim()
        .split(/\r?\n/);
      assert.match(lines.shift(), /实付金额/);
      return lines.map((line) => line.split(","));
    };
    await page.goto(url);
    await click("about");
    assert.match(await page.innerText("#receipt"), /模拟订单/);
    await page.keyboard.press("Escape");
    const all = await exported();
    assert.equal(all.length, 627);
    assert.equal(total(all), 493497);
    const metrics = (await page.locator(".measures strong").allTextContents()).map(number);
    assert.deepEqual(metrics, [
      Number((total(all) / 30).toFixed(2)),
      all.length,
      Number((total(all) / all.length).toFixed(2)),
    ]);
    assert.equal(number(await page.innerText(".turnover strong")), total(all));
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const day of [30, 40, 44, 57, 59]) {
        const trigger = find("day", day);
        await trigger.hover();
        const clear = await trigger.evaluate((el) => {
          const dot = el.querySelector("i").getBoundingClientRect();
          const tip = el.querySelector(".day-tip").getBoundingClientRect();
          const plot = el.parentElement.getBoundingClientRect();
          return tip.width && tip.left >= plot.left - 1 && tip.right <= plot.right + 1 &&
            (tip.right <= dot.left || tip.left >= dot.right);
        });
        assert.ok(clear, "Sales readout must leave the selected point visible: " + width + "/" + day);
      }
    }
    await page.mouse.move(0, 0);
    assert.equal(await page.innerText('[data-admin-page="fulfillment"] .ad-count'), "18");
    assert.equal(await page.locator(".sku-trend").count(), 5);
    await click("mode", 1);
    const cells = page.locator('[data-shop="sku-channel"]');
    assert.equal(await cells.count(), 20);
    for (const width of [320, 390, 761, 960, 1440, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      await geometry();
    }
    await page.setViewportSize({ width: 1440, height: 960 });
    const cell = find("sku-channel", "0-1");
    const skuOrders = all.filter((r) => r[2] === "微信小店" && r[3] === "Arc 01");
    const value = async () => number(await cell.locator("b").innerText());
    assert.equal(await value(), total(skuOrders));
    await click("channelMetric", 1);
    assert.equal(await value(), skuOrders.length);
    await click("channelMetric", 2);
    assert.equal(await value(), Number((total(skuOrders) / skuOrders.length).toFixed(2)));
    await cell.click();
    assert.deepEqual(await exported(), skuOrders);
    await click("back-cross");
    assert.equal(await page.inputValue("#channel"), "-1");
    assert.equal(await page.getAttribute(":focus", "data-value"), "0-1");
    await click("mode", 0);
    await click("view", 0);
    for (const selector of [
      ".ranked .pvalue b",
      ".by-channel b",
      ".queue button>span:nth-child(3)",
    ]) {
      const values = (await page.locator(selector).allTextContents()).map(number);
      assert.equal(
        values.reduce((a, b) => a + b, 0),
        total(all),
      );
    }
    for (const width of [
      320, 390, 680, 768, 820, 971, 1024, 1121, 1280, 1440, 1750, 1920, 2560, 3440,
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await geometry();
      if (process.env.SHOP_SHOTS)
        await page.screenshot({
          path: path.join(process.env.SHOP_SHOTS, "sonoshop" + width + ".png"),
          fullPage: true,
        });
    }
    await page.setViewportSize({ width: 1440, height: 960 });
    await click("view", 3);
    const dots = await page
      .locator(".order-dot")
      .evaluateAll((items) =>
        items.map((el) => [
          el.dataset.value,
          el.closest(".bucket").querySelector(":scope > span").textContent,
        ]),
      );
    assert.equal(dots.length, all.length);
    const byHour = new Map(dots);
    for (const row of all) assert.equal(byHour.get(row[0]), row[1].slice(11, 13) + ":00");
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 820 });
      await geometry();
      assert(await page.locator(".dispatch").first().isVisible());
      const dot = page.locator(".order-dot").last();
      await dot.hover();
      const box = await page.locator(".cell-info:visible").boundingBox();
      const split = await page.locator(".cell-status strong").allTextContents();
      assert.equal(split.length, 3);
      assert.equal(
        split.reduce((total, n) => total + Number(n), 0),
        await dot.locator("xpath=ancestor::div[@data-hour]//button").count(),
      );
      assert(
        box &&
          box.x >= 0 &&
          box.x + box.width <= width &&
          box.y >= 0 &&
          box.height <= 100 &&
          box.y + box.height <= 820,
      );
      await dot.focus();
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press("Enter");
      assert.match(await page.innerText("#receipt-title"), new RegExp(dots.at(-2)[0]));
      await page.keyboard.press("Escape");
    }
    await page.setViewportSize({ width: 1440, height: 960 });
    const dispatch = page.locator(".dispatch").first();
    const sent = await dispatch.getAttribute("data-value");
    await dispatch.click();
    assert.match(await page.innerText(".delivery-steps [aria-current]"), /已付款/);
    await click("advance", sent);
    assert.equal(await page.locator(".dispatch-list [data-id='" + sent + "']").count(), 0);
    assert.match(
      await page.getAttribute(".order-dot[data-value='" + sent + "']", "aria-label"),
      /配送中/,
    );
    assert.equal(await page.innerText('[data-admin-page="fulfillment"] .ad-count'), "17");
    await page.click("[data-admin-log]");
    assert.equal(await page.innerText("#admin-work h1"), "操作记录");
    await page
      .locator(".aw-activity[data-al-origin=session]")
      .filter({ hasText: sent })
      .first()
      .waitFor();
    await page.goBack();
    await page.locator("[data-admin-page=fulfillment][aria-current=page]").waitFor();
    assert.equal(await page.innerText('[data-admin-page="fulfillment"] .ad-count'), "17");
    assert.match(
      await page.getAttribute(".order-dot[data-value='" + sent + "']", "aria-label"),
      /配送中/,
    );
    await page.reload();
    await click("days", 7);
    await page.selectOption("#channel", "1");
    assert.equal(
      await page.locator(".order-dot").count(),
      all.filter((r) => r[1].slice(0, 10) >= "2026-11-24" && r[2] === "微信小店").length,
    );
    await click("view", 0);
    await click("days", 30);
    await page.selectOption("#channel", "3");
    assert.equal(await page.locator(".split").count(), 0);
    await geometry();
    await click("metric", 2);
    assert.match(await find("day", 32).getAttribute("aria-label"), /11\/03 —/);
    await click("metric", 0);
    assert.match(await find("day", 32).getAttribute("aria-label"), /11\/03 ¥0/);
    await click("day", 32);
    assert.equal(await find("export").isDisabled(), true);
    await click("reset");
    await click("view", 0);
    await click("compare");
    assert.equal(await page.locator(".measures em").count(), 0);
    await click("compare");
    await click("days", 7);
    await page.selectOption("#channel", "1");
    const group = all.filter((r) => r[1].slice(0, 10) >= "2026-11-24" && r[2] === "微信小店");
    assert.deepEqual(await exported(), group);
    await click("metric", 1);
    await click("bars", 1);
    assert.equal(await page.locator(".plot rect").count(), 7);
    await find("day", 59).focus();
    await page.keyboard.press("ArrowLeft");
    assert.equal(await page.getAttribute(":focus", "data-value"), "58");
    await page.keyboard.press("Enter");
    assert.deepEqual(
      await exported(),
      group.filter((r) => r[1].includes("11-29")),
    );
    await click("clear", "day");
    await page.locator(".orders [data-page-step=next]").click();
    assert.equal(await find("order").getAttribute("data-value"), group[12][0]);
    await click("view", 1);
    await click("sort", 1);
    assert.equal(await page.locator(".product-share").count(), 5);
    assert.doesNotMatch(await page.innerText(".catalog"), /贡献最高/);
    await geometry();
    const qty = (await page.locator(".pvalue small").allTextContents()).map(number);
    assert.deepEqual(
      qty,
      qty.slice().sort((a, b) => b - a),
    );
    await click("product", 0);
    assert.deepEqual(
      await exported(),
      group.filter((r) => r[3] === "Arc 01"),
    );
    await click("clear", "product");
    await page.fill("#query", '<img onerror="alert(1)">超长'.repeat(50));
    await page.selectOption("#stage", "2");
    assert.equal(await page.locator("#shop img").count(), 0);
    assert.match(await page.innerText("#results"), /没有匹配/);
    await click("reset");
    await click("view", 0);
    await page.selectOption("#channel", "-1");
    await click("channel", 0);
    assert.equal(await page.inputValue("#channel"), "0");
    await click("view", 0);
    await click("stage", 0);
    const pending = await exported();
    assert(pending.length > 0 && pending.every((r) => r[7] === "待发货"));
    const id = pending[0][0];
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 768 });
      await geometry();
      await click("order", id);
      await geometry();
      assert.match(await page.innerText("#receipt"), /确认发货/);
      await page.keyboard.press("Escape");
      assert.equal(await page.getAttribute(":focus", "data-value"), id);
      await click("view", 1);
      await geometry();
      await click("view", 2);
      await page.selectOption("#stage", "0");
    }
    await click("order", id);
    await click("advance", id);
    assert.equal(await find("order", id).count(), 0);
    await click("reset");
    await page.fill("#query", id);
    assert.equal((await exported())[0][7], "配送中");
    await click("order", id);
    await click("advance", id);
    assert.equal((await exported())[0][7], "已完成");
    await click("order", id);
    assert.equal(await find("advance").count(), 0);
    await page.keyboard.press("Escape");
    await page.reload();
    assert.deepEqual(await exported(), all);
    await page.goto(url + "?access=read");
    await click("order", id);
    assert.match(await page.innerText("#receipt"), /只读/);
    assert.equal(await find("advance").count(), 0);
    assert.equal(await page.locator(".order-item .product-image").count(), 1);
    await page.keyboard.press("Escape");
    await page.goto(url + "?view=orders");
    assert.equal(await page.innerText("h1"), "订单管理");
    await click("order", id);
    assert.equal(await find("advance").count(), 1);
    await page.keyboard.press("Escape");
    await page.goto(url + "?product=off");
    assert.equal(await page.locator(".product-image,.ranking,[data-shop=product]").count(), 0);
    assert.equal(await find("view", 1).count(), 0);
    for (const width of [320, 390, 681, 970, 971, 1250, 1440, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      await geometry();
      const areas = await page
        .locator(".dashboard")
        .evaluate((el) => getComputedStyle(el).gridTemplateAreas);
      assert(!areas.includes("ranking") && areas.includes("split"));
      if (process.env.SHOP_SHOTS)
        await page.screenshot({
          path: path.join(process.env.SHOP_SHOTS, "sonoshopNo" + width + ".png"),
          fullPage: true,
        });
    }
    await click("order", id);
    assert.equal(await find("advance").count(), 1);
    assert.doesNotMatch(await page.innerText("#receipt"), /单价|数量|undefined/);
    await page.keyboard.press("Escape");
    await page.goto(url + "?view=orders&product=off&access=read");
    assert.equal(await page.innerText("h1"), "订单管理");
    assert.doesNotMatch(await page.innerText("#scene"), /商品|Arc 01/);
    const withoutProducts = all.map(([id, date, channel, product, qty, ...rest]) => [
      id,
      date,
      channel,
      ...rest,
    ]);
    assert.deepEqual(await exported(), withoutProducts);
    await page.fill("#query", "Arc 01");
    assert.equal(await find("export").isDisabled(), true);
    await page.fill("#query", id);
    await click("order", id);
    assert.match(await page.innerText("#receipt"), /只读/);
    assert.equal(await find("advance").count(), 0);
    await page.keyboard.press("Escape");
    await click("view", 0);
    await click("day", 59);
    assert.deepEqual(
      await exported(),
      withoutProducts.filter((row) => row[1].startsWith("2026-11-30")),
    );
    const omitChannel = (rows) => rows.map(([id, date, channel, ...rest]) => [id, date, ...rest]);
    await page.goto(url + "?preview=off");
    assert.equal(await page.locator(".product-image").count(), 0);
    assert.match(await page.innerText(".ranking"), /Arc 01/);
    assert.equal(await page.locator("#channel").count(), 1);
    await click("order", id);
    assert.equal(await page.locator("#receipt .product-image").count(), 0);
    assert.match(await page.innerText("#receipt"), /单价.*数量/);
    await page.keyboard.press("Escape");
    await page.goto(url + "?channel=off");
    assert.equal(await page.locator(".ranking .product-image").count(), 5);
    assert.deepEqual(await exported(), omitChannel(all));
    await click("view", 1);
    assert.equal(await page.locator(".channel-share,.legend").count(), 0);
    await click("product", 0);
    assert.deepEqual(await exported(), omitChannel(all.filter((row) => row[3] === "Arc 01")));
    for (const noProducts of [false, true]) {
      await page.goto(
        url + "?access=read&preview=off&channel=off" + (noProducts ? "&product=off" : ""),
      );
      assert.equal(await page.locator("#channel,.split,.channel-cell,.product-image").count(), 0);
      assert.equal(await page.locator(".ranking").count(), noProducts ? 0 : 1);
      for (const width of [320, 681, 971, 1440, 2560]) {
        await page.setViewportSize({ width, height: 900 });
        await geometry();
        const areas = await page
          .locator(".dashboard")
          .evaluate((el) => getComputedStyle(el).gridTemplateAreas);
        assert(!areas.includes("split") && areas.includes("ranking") === !noProducts);
      }
      await click("view", 2);
      assert.deepEqual(await exported(), omitChannel(noProducts ? withoutProducts : all));
      await click("order", id);
      assert.match(await page.innerText("#receipt"), /只读/);
      assert.doesNotMatch(
        await page.innerText("#scene"),
        /渠道|品牌官网|微信小店|抖音商城|线下门店|undefined/,
      );
      await page.keyboard.press("Escape");
    }
    assert.deepEqual(errors, []);
    console.log(
      "Commerce: offline ledger totals, keyboard trend, channel/product filters, fulfillment, CSV, mobile and wide geometry passed.",
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
