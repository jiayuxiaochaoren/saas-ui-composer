// Exercise the shared table against each real workspace, including local file downloads.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const audit = require("../saas-ui-composer/scripts/geometry-audit.js");

async function exercise(browser, key) {
  const url = pathToFileURL(
    path.resolve(__dirname, "../saas-ui-composer/assets/" + key + ".html"),
  ).href;
  const p = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 940 },
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.setDefaultTimeout(4000);
  const rows = p.locator(".aw-activity");
  const first = rows.first();
  const id = () => first.getAttribute("data-al-id");
  const click = (s) => p.locator(s).click();
  try {
    await p.goto(url + "#log");
    assert.equal(await rows.count(), 10);
    const newest = await id();
    await click("[data-al-sort]");
    assert.notEqual(await id(), newest);
    assert.equal(await p.getAttribute(".al-by-time", "aria-sort"), "ascending");
    await click("[data-al-sort]");
    await click(".al-panel [data-page-step=next]");
    assert.notEqual(await id(), newest);
    await click(".al-panel [data-page-step=prev]");
    assert.equal(await id(), newest);
    const total = Number(await p.innerText("[data-al-type=all] span"));
    const [csv] = await Promise.all([p.waitForEvent("download"), click("[data-al-download]")]);
    assert.equal(readFileSync(await csv.path(), "utf8").split("\r\n").length, total + 1);
    assert.match(await first.innerText(), /导出操作记录/);
    await click("[data-al-source=example]");
    await p.selectOption(".al-panel [data-page-size]", "50");
    assert.equal(await rows.count(), total);
    await p.selectOption("[data-al-actor]", "陆宁");
    await click("[data-al-type=change]");
    assert.ok((await rows.count()) > 0);
    const rowText = await rows.allInnerTexts();
    assert.ok(rowText.every((s) => s.includes("陆宁")));
    await p.selectOption("[data-al-page]", {
      label: await first.locator(".al-module").innerText(),
    });
    await p.fill("[data-al-query]", newest);
    assert.equal(await rows.count(), 1);
    await first.locator("button").press("Enter");
    assert.match(await p.innerText(".al-more"), new RegExp(newest));
    assert.equal(await p.locator("dialog[open]").count(), 0);
    await click("[data-al-go]");
    assert.notEqual(new URL(p.url()).hash, "#log");
    await p.goBack();
    await p.waitForSelector(".al-more");
    assert.equal(await p.inputValue("[data-al-query]"), newest);
    await p.fill("[data-al-query]", "空记录测试");
    assert.equal(await rows.count(), 0);
    assert(await p.isDisabled("[data-al-download]"));
    await click(".al-none [data-al-clear]");
    await p.selectOption(".al-panel [data-page-size]", "10");
    await click("[data-al-source=example]");
    await first.locator("button").click();
    for (const width of [320, 390, 590, 740, 820, 999, 1024, 1280, 1440, 2560]) {
      await p.setViewportSize({ width, height: 844 });
      await p.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
      const { controlIssues } = await p.evaluate(audit, {
        scope: ".al-panel",
        requiredControls: ["[data-al-page]", "[data-al-actor]", ".al-panel [data-page-size]"],
        minInset: 12,
        minGap: 8,
      });
      assert.deepEqual(controlIssues, [], [key, width, ...controlIssues].join(" "));
      const issues = await p.evaluate(() => {
        const issues = [];
        if (document.documentElement.scrollWidth > innerWidth) issues.push("document");
        const panel = document.querySelector(".al-panel").getBoundingClientRect();
        const find = (s) => document.querySelector(s).getBoundingClientRect();
        for (const el of document.querySelectorAll(
          ".al-panel :is(button,select,.al-table,.orbit-pager,.al-filters,.al-kinds,.al-note)",
        )) {
          const r = el.getBoundingClientRect();
          if (!r.width) continue;
          if (
            r.left < panel.left ||
            r.right > panel.right + 1 ||
            el.scrollWidth > el.clientWidth + 1
          )
            issues.push(el.outerHTML.slice(0, 65));
        }
        const a = find("[data-al-download]"),
          b = find(".al-panel .orbit-pager"),
          note = find(".al-note");
        if (
          a.bottom > note.top ||
          b.bottom > note.top ||
          (a.top < b.bottom && a.bottom > b.top && b.left < a.right && b.right > a.left)
        )
          issues.push("footer");
        const row = find(".aw-activity"),
          body = find("[data-al-expand]"),
          arrow = find(".al-arrow svg");
        if (body.left - row.left < 11 || row.right - arrow.right < 11) issues.push("edge");
        return issues;
      });
      assert.deepEqual(issues, [], key + " " + width + " " + issues.join(","));
    }
    await p.goto(url + "?access=read#log");
    assert.equal(await p.locator("[data-al-download]").count(), 0);
    await click("[data-al-source=session]");
    assert(await p.isVisible(".al-none"));
    await click(".al-none [data-al-clear]");
    assert.equal(await rows.count(), 10);
    assert.deepEqual(errors, []);
    console.log(
      key,
      "activity: search, filters, history, sort, pagination, scoped export, read-only and 10 widths passed",
    );
  } finally {
    await p.close();
  }
}
(async () => {
  const b =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    for (const k of ["production", "commerce", "studio", "hiring"]) await exercise(b, k);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
