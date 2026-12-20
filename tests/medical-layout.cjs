"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const widths = [
  320, 375, 390, 650, 651, 768, 850, 851, 955, 956, 995, 996, 1024, 1090, 1091,
  1280, 1281, 1440, 1699, 1700, 1920, 2019, 2020, 2560, 3440,
];
const pages = [
  "hospital",
  "beds",
  "beds?view=cards",
  "beds?view=time",
  "beds?zone=W05&status=已预留",
  "beds?bed=303-02",
  "beds?view=time&bed=W02-309-01",
  "beds?view=cards&density=compact",
  "beds?view=cards&status=可分配",
  "beds?view=cards&status=已预留&density=compact",
  "beds?tower=1&floor=3",
  "beds?tower=2",
  "reports?view=live",
  "admissions",
  "pharmacy",
  "pharmacy?view=stock",
  "billing",
  "billing?view=ledger",
  "reports",
  "overview",
  "appointments",
  "queue",
  "schedule",
  "patients",
  "activity",
  "activity?view=wards",
];
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
(async () => {
  const b = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await b.newPage({ reducedMotion: "reduce" }),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(4500);
    const url = pathToFileURL(
      path.resolve(__dirname, "../saas-ui-composer/assets/medical.html"),
    ).href;
    for (const page of pages) {
      await p.goto(url + "#" + page);
      await p
        .locator('#main[data-view="' + page.split("?")[0] + '"]')
        .waitFor();
      for (const width of widths) {
        await p.setViewportSize({ width, height: 980 });
        const check = async (collapsed) => {
          const test = await p.evaluate(audit, {
            workspace: "#workspace",
            main: "#content",
            minRatio: 0.85,
            discoverRows: true,
          });
          const problems = await p.evaluate(() => {
            const targets =
              ".orbit-pager,.op-bar,.wc-controls,.wc-tile,.wc-floor,.wc-group,.wc-config,.wc-path,.wc-minirooms,.wb-grid,.wb-beds,.wb-room,.wb-actions,.wb-counts,.wb-head,.wb-groups,.wb-directory button,.wb-switch,.hp-beds,.metric,.panel,.queue-row,.tools,.headline,.file-row,.heading,.ticket,.room-row,.load-row,.tabs button,.btn,.rs-layout,.rs-summary,.rs-board,.queue-layout";
            const out = [];
            for (const el of document.querySelectorAll(targets)) {
              if (el.offsetWidth && el.scrollWidth > el.clientWidth + 2)
                out.push(
                  el.className +
                    " overflow " +
                    (el.scrollWidth - el.clientWidth),
                );
            }
            const bounds = (s) =>
              document.querySelector(s).getBoundingClientRect();
            if (document.querySelector("#main[data-view=overview] .metrics")) {
              const cards = Array.from(
                document.querySelectorAll(".metric"),
              ).map((el) => el.getBoundingClientRect());
              if (
                Math.abs(cards[0].top - cards[1].top) > 1 ||
                Math.abs(cards[0].bottom - cards[1].bottom) > 1
              )
                out.push("KPI alignment");
              if (
                Math.abs(bounds(".plot-panel").top - bounds(".workload").top) <
                  1 &&
                Math.abs(
                  bounds(".plot-panel").bottom - bounds(".workload").bottom,
                ) > 1
              )
                out.push("unaligned workload");
            }
            if (innerWidth >= 1920) {
              for (const [left, right] of [
                [".hp-resource", ".hp-leave"],
                [".rooms", ".upcoming"],
                [".ad-file", ".ad-record"],
                [".ad-picker", ".ad-room"],
                [".queue-list", ".queue-extra"],
                [".svc-list", "#svc-detail"],
                [".rs-board", ".rs-detail"],
                [".mr-rank", ".mr-traffic"],
              ]) {
                if (document.querySelector(left) && document.querySelector(right) &&
                    Math.abs(bounds(left).bottom - bounds(right).bottom) > 1)
                  out.push("unaligned " + left + " and " + right);
              }
            }
            return out;
          });
          if (
            problems.length ||
            test.pageOverflow ||
            test.whitespace?.usedRatio < 0.85 ||
            test.workspaceIssues?.length
          )
            errors.push({
              width,
              collapsed,
              page,
              problems,
              overflow: test.pageOverflow,
              workspace: test.workspaceIssues,
            });
        };
        await check(false);
        if (width >= 1920) {
          await p.click("#top [data-action=menu]");
          await check(true);
          await p.click("#top [data-action=menu]");
        }
      }
    }
    assert.deepEqual(errors, [], JSON.stringify(errors.slice(0, 12)));
    console.log(
      engine.name(),
      pages.length,
      "medical pages ×",
      widths.length,
      "widths and wide collapsed layouts OK",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
