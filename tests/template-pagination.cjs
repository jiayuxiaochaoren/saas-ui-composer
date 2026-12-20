// Exercise the actual offline pages. A short last page must keep the same column axes.
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch({executablePath: engine === chromium ? process.env.CHROMIUM : undefined});
  try {
    const p = await browser.newPage({reducedMotion: "reduce"});
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(4000);
    const el = (s) => p.locator(s);
    const settle = () => p.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    });
    const resize = async (width) => {
      await p.setViewportSize({width, height: 900});
      await settle();
    };
    const open = async (name, hash) => {
      await p.goto(pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets", name + ".html")).href + "#" + hash);
      await settle();
    };
    async function checkPager(selector) {
      const bar = el(selector + " .orbit-pager");
      assert.equal(await bar.locator(".op-number[aria-current=page]").count(), 1, selector);
      assert.deepEqual(await bar.evaluate((b) => {
        const nodes = [...b.querySelectorAll("button, select")].filter(n => n.offsetWidth);
        const {left, right} = b.getBoundingClientRect();
        const problems = [];
        for (const n of nodes) {
          const r = n.getBoundingClientRect();
          if (r.left < left - 1 || r.right > right + 1 || n.scrollWidth > n.clientWidth + 1)
            problems.push(n.outerHTML.slice(0, 80));
        }
        const arrows = [...b.querySelectorAll("[data-page-step]")];
        if (Math.abs(arrows[0].getBoundingClientRect().top - arrows[1].getBoundingClientRect().top) > 1)
          problems.push("arrows wrapped");
        if (document.documentElement.scrollWidth > innerWidth + 1) problems.push("viewport");
        return problems;
      }), [], selector + " " + p.viewportSize().width);
    }
    for (const [app, hash, host, count, tail] of [
      ["commerce", "orders", ".orders", 12, 3],
      ["production", "devices", ".pf-admin", 10, 5],
      ["orbit", "ledger", ".transactions", 10, 10],
    ]) {
      await open(app, hash);
      const headers = () => el(host + " thead th").evaluateAll(nodes =>
        nodes.map(n => Math.round(n.getBoundingClientRect().right)));
      const rows = el(host + " tbody tr");
      const bar = el(host + " .orbit-pager");
      for (const width of [320,390,768,1024,1440,1920,2560,3440]) {
        await resize(width);
        await checkPager(host);
        const columns = await headers();
        assert.equal(await rows.count(), count);
        await bar.locator(".op-number").last().press("Enter");
        await settle();
        assert.equal(await rows.count(), tail);
        assert(await bar.locator("[data-page-step=next]").isDisabled());
        assert(await bar.locator(".op-number[aria-current=page]").evaluate(n => document.activeElement === n));
        assert.deepEqual(await headers(), columns, app + " column drift " + width);
        await checkPager(host);
        await bar.locator(".op-number").first().click();
      }
      console.log(app, "first/last pages, eight widths and keyboard passed");
    }
    await open("orbit", "pipeline");
    await el('[data-pipe="list"]').click();
    await el(".pipe-work [data-page-step=next]").click();
    assert.equal(await el(".deal-list [data-lead]").count(), 2);
    await el("#deal-query").fill("折线");
    assert.equal(await el(".deal-list [data-lead]").count(), 1);
    await el("#deal-query").fill("");
    assert.equal(await el(".pipe-work [aria-current=page]").innerText(), "1");
    await open("hiring", "candidates");
    for (const width of [320,390,1280,1440,1920,2560,3440]) {
      await resize(width);
      await checkPager("#h-pages");
      const diffs = await p.evaluate(() => {
        const boxes = [...document.querySelectorAll("#profiles .profile")].map(n => n.getBoundingClientRect());
        const top = document.querySelector("#h-schedule").getBoundingClientRect();
        return [
          top.width && Math.abs(boxes[0].top - top.top),
          ...boxes.map(b => Math.abs(b.bottom - boxes.find(other => other.top === b.top).bottom)),
        ];
      });
      assert(Math.max(...diffs) < 1, "candidate axes " + width);
    }
    await el("#profiles [data-profile='5']").click();
    await el("[data-sibling='1']").click();
    await p.keyboard.press("Escape");
    assert.equal(await el("#h-pages [aria-current=page]").innerText(), "2");
    assert(await el("[data-profile='6']").isVisible());
    await el("[data-view=rows]").click();
    assert.equal(await el("#h-pages [aria-current=page]").innerText(), "2");
    await el("#h-pages select").selectOption("12");
    assert.equal(await el("#profiles .profile").count(), 12);
    await open("commerce", "orders");
    for (const width of [681, 820, 880, 999, 1000, 1080, 1440]) {
      await resize(width);
      assert(await el("#results .sku-cell").evaluateAll(cells =>
        cells.every(cell => cell.scrollWidth <= cell.clientWidth + 1)), "order products " + width);
    }
    await el(".orders [data-page-step=next]").click();
    await el("#query").fill("zzz-no-matches");
    assert.equal(await el(".orders tbody tr").count(), 0);
    await el("#query").fill("");
    assert.equal(await el(".orders [aria-current=page]").innerText(), "1");
    await el("#admin-side [data-admin-search]").click();
    const first = await el("#admin-results button").first().innerText();
    await el("#admin-pagebar [data-page-step=next]").click();
    assert.notEqual(await el("#admin-results button").first().innerText(), first);
    await el("#admin-query").fill("S31267");
    assert.equal(await el("#admin-results button").count(), 1);
    assert.equal(await el("#admin-pagebar .orbit-pager").count(), 0);
    await open("home", "rules");
    for (let i = 0; i < 4; i++) {
      await el("[data-add]").click();
      await el('dialog [name=at]').fill("13:0" + i);
      await el("dialog .cta").click();
    }
    await checkPager(".plans");
    assert.equal(await el(".plans [aria-current=page]").innerText(), "2");
    assert.match(await el("[data-edit='6']").innerText(), /13:03/);
    await el("[data-edit='6']").click();
    await el(".delete-rule").click();
    await el(".delete-rule").click();
    assert.equal(await el(".plans .entry").count(), 6);
    assert.equal(await el(".plans .orbit-pager").count(), 0);
    await el('nav [href="#overview"]').click();
    // Generate enough history for a second page even with just six plans.
    for (const scene of [1, 2, 0]) await el("[data-scene='" + scene + "']").click();
    assert.equal(await el(".plans .entry").count(), 3);
    await el('nav [href="#log"]').click();
    await el(".home-history [data-page-step=next]").click();
    await el("#history").selectOption("自动化");
    assert.equal(await el(".home-history [aria-current=page]").count(), 0);
    assert.deepEqual(errors, []);
    console.log(engine.name(), "candidate alignment, filtered queues, search, home rule removal and activity passed");
  } finally {
    await browser.close();
  }
}
run().catch(e => {console.error(e); process.exitCode = 1});
