// Exercise the published offline artifact. Only browser actions may mutate the demo.
"use strict";
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const { reviewVariants } = require("../saas-ui-composer/scripts/compose.js");
const engine = process.env.ENGINE || "chromium";
const url = pathToFileURL(resolve(__dirname, "../saas-ui-composer/assets/launch.html")).href;

async function exercise(browser, mobile) {
  const page = await browser.newPage({
    viewport: { width: mobile ? 390 : 1512, height: mobile ? 844 : 982 },
    hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
  page.setDefaultTimeout(4000);
  const el = selector => page.locator(selector);
  const click = selector => mobile ? el(selector).tap() : el(selector).click();
  const select = (selector, value) => el(selector).selectOption(value);
  const text = selector => el(selector).textContent();
  const view = async id => {
    await click('#variants [data-view="' + id + '"]');
    assert.deepEqual(errors, []);
    assert.equal(await el("#variants [aria-pressed=true]").getAttribute("data-view"), id);
    assert.equal(await el("#main").getAttribute("data-view"), id);
  };
  const menu = async name => {
    if (mobile) await click("#top [data-act=collapse]");
    await click('#rail nav [data-id="' + name + '"]');
    assert.equal(await el("#rail nav [aria-current=page]").getAttribute("data-id"), name);
    if (mobile) assert(!await el("#rail").isVisible());
  };
  const widths = async () => {
    const issues = await page.evaluate(() => {
      const nodes = document.querySelectorAll("html,#main,.pane,.orbit-pager,.actions,.compare-label");
      return Array.from(nodes).filter(n => {
        const r = n.getBoundingClientRect();
        return r.left < -1 || r.right > innerWidth + 1 || n.scrollWidth > n.clientWidth + 1;
      }).map(n => [n.id || n.className || n.tagName, n.clientWidth, n.scrollWidth]);
    });
    if (issues.length) errors.push(page.url() + " @ " + page.viewportSize().width + " " + JSON.stringify(issues));
  };
  const panes = () => el("#main .pane").evaluateAll(els => els.map(n => n.dataset.composition));
  try {
    await page.goto(url + "?view=A");
    const samples = [];
    const leads = { A: ".feature .column", B: ".bill .bank", C: ".daily .todo", D: ".scatter .bubble" };
    for (const id of Object.keys(leads)) {
      await view(id);
      assert.deepEqual(await panes(), [id]);
      assert(await el(leads[id]).first().isVisible(), "Missing " + id + " entry");
      samples.push(await page.evaluate(() => {
        const pane = document.querySelector("#main .pane");
        const { focus, structure, entry } = pane.dataset;
        const style = getComputedStyle(pane);
        const palette = Object.fromEntries(["canvas", "surface", "ink", "red", "teal", "deep"].map(k =>
          [k, style.getPropertyValue("--" + k).trim()]));
        palette.mode = style.colorScheme;
        const { rows, keywords, tasks, selected } = context();
        return {
          name: pane.getAttribute("aria-label"), focus, structure, entry, palette,
          records: [...rows, ...keywords, ...tasks, ...db.links],
          actions: Array.from(document.querySelectorAll("#rail nav button,#heading button,#top .find"),
            b => b.dataset.act + "/" + b.dataset.id),
          state: { scope: document.querySelector("#scope").value, days: document.querySelector("#days").value,
            query: state.query, selected: selected.id },
        };
      }));
      await widths();
    }
    assert.equal(samples[0].palette.mode, "light");
    assert(samples[0].palette.ink && samples[0].palette.surface);
    assert(samples[0].actions.length >= 12);
    const review = reviewVariants(samples);
    assert(review.pass, review.issues.join("\n"));

    // A group must expose every member, including on a touch screen.
    const points = await el(".plot .bubble").evaluateAll(nodes => nodes.map(n => {
      const r = n.getBoundingClientRect();
      return { ids: n.dataset.id.split(","), x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 };
    }));
    const sites = points.flatMap(p => p.ids);
    assert.equal(sites.length, 24);
    assert.deepEqual(new Set(sites), new Set(samples[0].records.slice(0, 24).map(p => p.id)));
    for (const [i, p] of points.entries()) {
      for (const q of points.slice(i + 1)) {
        assert(Math.hypot(p.x - q.x, p.y - q.y) >= p.r + q.r, "Overlapping sites " + [p.ids, q.ids]);
      }
    }
    const group = points.find(p => p.ids.length > 1);
    assert(group);
    await click('.cluster[data-id="' + group.ids.join(",") + '"]');
    const members = await el("#box .pick-site").evaluateAll(buttons => buttons.map(n => n.dataset.id));
    assert.deepEqual(new Set(members), new Set(group.ids));
    const picked = members.find(id => id !== "p1");
    await click('#box .pick-site[data-id="' + picked + '"]');
    assert.equal(await el(".inspect .site").getAttribute("data-id"), picked);
    assert.equal(await el(".cluster[aria-pressed=true]").getAttribute("data-id"), group.ids.join(","));

    // Inspect one site, change the axis, compare the same period on both sides.
    await click('.bubble[data-id="p5"]');
    await click('.scatter [data-id="ctr"]');
    assert.equal(await text(".inspect .identity b"), "PixNest");
    assert.match(await text(".inspect dl"), /\$342/);
    await click("#top [data-act=compare]");
    assert.deepEqual(await panes(), ["D", "A"]);
    await select("[data-compare='0']", "B");
    await click("[data-act=swap]");
    assert.deepEqual(await panes(), ["A", "B"]);
    assert.equal(await text(".feature [data-id=clicks] strong"), "12,800");
    assert.equal(await text(".bank strong"), "$1,286");
    await select("#scope", "p5");
    assert.equal(await text(".feature [data-id=revenue] strong"), "$342");
    await select("#days", "7");
    assert.equal(await el(".column").count(), 7);
    assert.equal(await el(".curve-spot").count(), 7);
    assert.equal(await text(".feature [data-id=revenue] strong"), await text(".bank strong"));
    await click(".feature [data-id=revenue]");
    if (!mobile) {
      const point = el(".column[data-id='2']");
      await point.hover();
      assert.equal(await text(".bar-readout"), await point.getAttribute("data-hint"));
    }
    await click(".column[data-id='2']");
    assert.match(await text("#box-title"), /2025-01-26/);
    const daily = await text("#box .facts");
    await click("#box [aria-label=关闭]");
    await click(".curve-spot[data-id='2']");
    assert.equal(await text("#box .facts"), daily);
    await page.keyboard.press("Escape");
    await select("#scope", "");
    await select("#days", "30");
    await click(".vA [data-task=t3]");
    assert(await el(".vB [data-task=t3]").isChecked());
    await select("[data-compare='1']", "C");
    assert.equal(await el(".daily [data-task]").getAttribute("data-task"), "t4");
    await click("#top [data-act=compare]");
    await view("D");
    assert(await el(".vD [data-task=t3]").isChecked());

    // One list owner per module. Drill down from the final page and return in place.
    await menu("discover");
    await click("#collection [data-page-step=next]");
    await select("#collection [data-page-size]", "20");
    await click("#collection [data-page-step=next]");
    assert(await el("#collection [data-page-step=next]").isDisabled());
    assert.equal(await el("#collection [data-act=keyword]").count(), 18);
    await click("#collection [data-act=keyword][data-id=k38]");
    await click("#box [aria-label=关闭]");
    assert.equal(await text("#collection [aria-current=page]"), "2");
    await el("#query").fill("no such search term");
    assert.equal(await el("#collection .orbit-pager").count(), 0);
    assert.match(await text("#collection"), /没有匹配/);
    await el("#query").fill("ai image enhancer");
    await click("#collection [data-act=save]");
    await menu("keywords");
    assert.equal(await text("#collection [data-act=keyword]"), "ai image enhancer");
    await widths();
    if (mobile) return;

    // Confirm that the same shared modules are reachable beyond the overview.
    await menu("projects");
    await select("#phase", "3");
    assert.equal(await el("#collection .site").count(), 8);
    await menu("rivals");
    await select("#rival", "2");
    assert.match(await text(".rival section:first-of-type"), /DocEase/);
    await menu("links");
    await click("#main [data-act=add-link]");
    await el("#box [name=domain]").fill("press.example");
    await click("#box form .primary");
    const link = '.link-row:has-text("press.example") [data-act=link-status]';
    await click(link);
    assert.equal(await text(link), "已上线");
    await menu("seo");
    await click("th [data-id=clicks]");
    assert.equal(await text("tbody tr:first-child .identity b"), "PixNest");
    await menu("income");
    assert.equal(await text(".bank strong"), "$1,286");
    await menu("tools");
    await el("[name=campaign]").fill("January launch");
    await click(".tools .primary");
    assert.equal(new URL(await text("#utm")).searchParams.get("utm_campaign"), "January launch");
    await el("#estimate [name=rate]").fill("10");
    assert.equal(await text("#forecast"), "62,800");

    // Validate before committing a new project, advance it, then find it in another view.
    await view("C");
    await click("#heading [data-act=new]");
    await el("#box [name=name]").fill("Preview Lab");
    await el("#box [name=domain]").fill("SITEUD.com");
    await click("#box form .primary");
    assert.match(await text("#box [role=alert]"), /已有项目/);
    await el("#box [name=domain]").fill("preview.example");
    await click("#box form .primary");
    assert.equal(await text("#box .identity b"), "Preview Lab");
    await click("#box [aria-label=关闭]");
    const ticket = '.ticket:has-text("Preview Lab")';
    await click(ticket + " [data-act=advance]");
    await el("#box [name=task]").fill("核对首日点击");
    await click("#box form .primary");
    assert.match(await text(".lane:has(" + ticket + ") h2"), /验证/);
    await view("A");
    assert.equal(await el(".dot").count(), 25);
    await page.keyboard.press("Control+k");
    await el("#lookup").fill("preview.example");
    await click("#hits .site");
    assert.match(await text("#box"), /核对首日点击/);
    await click("#box [data-act=edit]");
    await el("#box [name=market]").fill("英国");
    await click("#box form .primary");
    await click(".projects-block .site:has-text('Preview Lab')");
    assert.match(await text("#box"), /英国/);
    await click("#box [data-act=add-task]");
    await el("#box [name=text]").fill("发布日报");
    await click("#box form .primary");
    await menu("tasks");
    await select("#mode", "open");
    assert.match(await text("#collection .task-entry:first-of-type"), /发布日报.*Preview Lab/s);

    // Include both sides of the sidebar breakpoint and each composition in a narrow pane.
    await view("A");
    await el("#variants [data-view=B]").press("Enter");
    assert.deepEqual(await panes(), ["B"]);
    await page.goBack();
    await el(".vA").waitFor();
    assert.equal(await el(".dot").count(), 25);
    await click("#top [data-act=compare]");
    for (const width of [320, 768, 950, 951, 1024, 1280, 1440, 1920, 2560, 3440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [left, right] of [["A", "B"], ["C", "D"]]) {
        await select("[data-compare='0']", left);
        await select("[data-compare='1']", right);
        assert.deepEqual(await panes(), [left, right]);
        await widths();
      }
    }
  } finally {
    await page.close();
    assert.deepEqual(errors, []);
  }
}

(async () => {
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  try {
    await exercise(browser, true);
    await exercise(browser, false);
    console.log(engine, "launch: four layouts, shared data, comparison, workflow, pagination and touch passed");
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
