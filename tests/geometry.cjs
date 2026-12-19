// Run offline with the same Playwright and optional CHROMIUM as tests/browser.cjs.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");

const screens = [
  [320, 700],
  [390, 844],
  [820, 1050],
  [1024, 768],
  [1440, 900],
  [1850, 990],
  [1860, 990],
  [1920, 1080],
  [2540, 1274],
  [2560, 1280],
  [3440, 1440],
];
const expected = {
  overview: ["period"],
  ledger: ["period", "filter", "filter-type"],
  renewal: ["rn-within"],
  pipeline: ["owner", "deal-sort"],
  schedule: ["sc-people"],
  catalog: ["plan"],
  planner: ["examples", "device", "intent", "volume", "access", "scope"],
};
const rightPanel = {
  overview: ".money-grid .ranking",
  ledger: "#ledger-overview",
  pipeline: ".pipe-side",
  renewal: ".rn-side",
  schedule: ".sc-agenda-side",
  catalog: ".live-calendar",
};
const plannerButton = '#top [data-do="planner"]';

// Check the visible right edge, even if an ancestor masks overflow with overflow:hidden.
function inspectEdges({ modal, button, panel }) {
  const errors = [];
  const width = document.documentElement.clientWidth;
  const selectors = modal
    ? "#sheet, .editor, #brief, #result, #sheet footer, #sheet select"
    : "#workspace, #top, #main, #content, .page-head, .actions, .filters, .pipe-tools, #main select, " +
      ".money-grid, .ledger-layout, .board, .rn-grid, .sc-layout";
  for (const el of document.querySelectorAll(selectors)) {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height || getComputedStyle(el).visibility !== "visible") continue;
    const name = el.id || el.name || el.className || el.tagName;
    if (rect.left < -1 || rect.right > width + 1) errors.push(`${name} leaves viewport`);
    // Local scrolling inside charts, calendars and tables is independent of page overflow.
    if (el.scrollWidth > el.clientWidth + 1)
      errors.push(`${name} overflows by ${el.scrollWidth - el.clientWidth}px`);
  }
  const action = document.querySelector(button);
  const box = action?.getBoundingClientRect();
  if (
    !box ||
    box.width < 1 ||
    box.right > width + 1 ||
    box.bottom > innerHeight + 1 ||
    !action.contains(document.elementFromPoint(box.right - 8, box.top + box.height / 2))
  )
    errors.push(`${button} is clipped or covered`);
  if (panel) {
    const side = document.querySelector(panel)?.getBoundingClientRect();
    const main = document.querySelector("#content").getBoundingClientRect();
    if (
      !side?.width ||
      !side.height ||
      side.top >= innerHeight ||
      Math.abs(main.right - side.right) > 2
    )
      errors.push(`${panel} missing from the right side of the first screen`);
    if (panel === "#ledger-overview" || panel === ".pipe-side") {
      const [a, b] = Array.from(document.querySelector(panel).children, (item) =>
        item.getBoundingClientRect(),
      );
      if (
        !a ||
        !b ||
        a.bottom > b.top ||
        b.top - a.bottom > 32 ||
        [a, b].some(
          (item) => Math.abs(item.width - side.width) > 2 || Math.abs(item.left - side.left) > 2,
        )
      )
        errors.push(`${panel} children should share one aligned column`);
    }
  }
  return errors;
}

async function run() {
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(3500);
    const url = pathToFileURL(path.resolve(__dirname, "../index.html")).href;
    const failures = [];
    const ratios = [];
    const insets = [];
    let rowCount = 0;
    let context = "startup";
    const fail = (msg) => failures.push(`${context} ${msg}`);
    page.on("pageerror", (error) => fail(String(error)));
    await page.route(/^https?:/, (route) => {
      fail(`external request ${route.request().url()}`);
      return route.abort();
    });

    async function check(view, modal) {
      const { width, height } = page.viewportSize();
      const key = modal ? "planner" : view;
      context = `${width}×${height} ${view}${modal ? " / planner" : ""}`;
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done(true))),
        );
      });
      const result = await page.evaluate(audit, {
        scope: modal ? "#sheet" : "#main",
        workspace: "#workspace",
        main: "#content",
        minInset: 12,
        minGap: 8,
        minRatio: 0.94,
        discoverRows: true,
      });
      rowCount += result.rows.length;
      result.rowIssues.forEach(fail);
      if (!modal && view === "pipeline") {
        const count = await page.locator(".pipe-side [data-inset-row]:visible").count();
        if (width >= 1860 && count !== 8)
          fail("expected 8 wide-screen pipeline rows, got " + count);
        if (width <= 1850 && count !== 0) fail("unexpected narrow-screen pipeline sidebar");
      }
      if (result.pageOverflow > 1) fail(`page overflow ${result.pageOverflow}px`);
      if (!modal && view === "catalog") {
        const errors = await page.locator(".lib-heat").evaluate((grid) => {
          const dates = Array.from(grid.querySelectorAll("button"), (b) =>
            b.getBoundingClientRect(),
          );
          const rect = grid.getBoundingClientRect();
          return (
            dates.length !== 30 ||
            dates.some(
              (d) =>
                d.width < 23 || d.height < 24 || d.left < rect.left - 1 || d.right > rect.right + 1,
            )
          );
        });
        if (errors) fail("monthly heatmap missing dates or clipping targets");
      }
      if (!modal && width >= 1440) {
        const space = result.whitespace;
        if (
          !space ||
          space.usedRatio <= 0.94 ||
          Math.min(space.left, space.right) < -1 ||
          Math.abs(space.left - space.right) > 3
        )
          fail(`workspace ${JSON.stringify(space)}`);
        if (space) ratios.push(space.usedRatio);
      }
      for (const id of expected[key])
        if (!result.controls.some((control) => control.id === id)) fail(`missing select ${id}`);
      for (const control of result.controls) {
        if (
          control.inset == null ||
          control.inset < 12 ||
          control.overflow > 1 ||
          control.notes.length
        )
          fail(`select ${JSON.stringify(control)}`);
        if (control.inset != null) insets.push(control.inset);
      }
      const edges = await page.evaluate(inspectEdges, {
        modal,
        button: modal ? '#sheet [data-do="copy"]' : plannerButton,
        panel: !modal && width >= 2540 ? rightPanel[view] : null,
      });
      edges.forEach(fail);
    }

    const views = Object.keys(expected).filter((view) => view !== "planner");
    for (const [width, height] of screens) {
      await page.setViewportSize({ width, height });
      for (const view of views) {
        context = `${width}×${height} ${view}`;
        await page.goto(`${url}#${view}`);
        await page.locator(`body[data-view="${view}"] #content:not(:empty)`).waitFor();
        await check(view, false);
        await page.locator(plannerButton).click();
        await page.locator("#sheet.planner[open] #result:not(:empty)").waitFor();
        await check(view, true);
        await page.keyboard.press("Escape");
        await page.locator("#sheet[open]").waitFor({ state: "hidden" });
      }
    }
    assert.equal(failures.length, 0, failures.join("\n"));
    console.log(
      `${screens.length} sizes × ${views.length} views + planner, ${rowCount} row checks, ${insets.length} select checks, ` +
        `min inset ${Math.min(...insets)}px, min wide content ${(100 * Math.min(...ratios)).toFixed(1)}%`,
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
