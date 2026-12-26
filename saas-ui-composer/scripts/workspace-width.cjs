// Run against the built templates, optionally passing an installed skill directory.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

const root = require.main === module && process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(__dirname, "..");
const assets = path.join(root, "assets");
const audit = require(path.join(root, "scripts/geometry-audit.js"));
const screens = [[1920, 1080], [2560, 1440], [3440, 1440]];
const minRatio = 0.85;

// The denominator starts at the navigation edge. Measure a working grid and
// the visible panels inside it, so a full-width but empty shell cannot pass.
const templates = {
  modes: { scenes:["agent","project","launch"] },
  launch: { rail: "#rail", workspace: "#stage", main: "#main", panels: ".panel", views: ["A", "B", "C", "D", "A1", "A2", "A3", "A4", "A5", "A6", "A6.1", "A6.2", "A6.3"] },
  project: {
    rail: "#rail", workspace: "main#main", main: "#main .work-grid", panels: "#surface > *",
    views: ["A", "B", "C"], routes: ["board", "gantt", "load", "deps", "list"],
  },
  agent: {
    rail: "#rail", workspace: "main#main", main: "#main .agent-grid", panels: ":scope > *",
    views: ["A", "B", "C"], routes: ["workspace", "runs", "reviews", "agents", "tools", "reports"],
  },
  crm: { rail: "#rail", workspace: "#workspace", main: "#main .cs-stats", panels: ".cs-kpi" },
  finance: { rail: "#rail", workspace: "#workspace", main: "#main .hd-metrics", panels: ".hd-card" },
  commerce: { rail: "#admin-side", workspace: "#scene", main: ".dashboard", panels: ".panel" },
  dispatch: { rail: "#rail", workspace: ".work", main: "#main .duo", panels: ".box" },
  hiring: { rail: "#admin-side", workspace: "#scene", main: "#h-page", panels: ".h-dash .h-box" },
  home: { workspace: "html", main: "#home", panels: ".card" },
  medical: { rail: "#rail", workspace: "#workspace", main: "#main .dashboard", panels: ".panel" },
  orbit: { rail: "#rail", workspace: "#workspace", main: ".money-grid", panels: ".card" },
  production: { rail: "#admin-side", workspace: "#scene", main: ".pf-grid", panels: "section" },
  studio: { rail: "#admin-side", workspace: "#scene", main: "#vs-results", panels: ".vs-project" },
};

function inspectPanels({ rail, workspace, main, panels }) {
  const outer = document.querySelector(workspace);
  const grid = document.querySelector(main);
  if (!outer || !grid || grid === outer || !outer.contains(grid))
    throw new Error("工作区和业务网格必须是不同的外层与内层元素");
  const area = outer.getBoundingClientRect();
  const start = rail ? document.querySelector(rail).getBoundingClientRect().right : 0;
  const end = document.documentElement.clientWidth;
  if (Math.abs(start - area.left) > 1 || Math.abs(area.right - end) > 1)
    throw new Error("工作区未覆盖导航以外的可用宽度");
  const boxes = Array.from(grid.querySelectorAll(panels))
    .filter((el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0);
  if (!boxes.length) throw new Error("首屏没有可见的业务面板");
  const left = Math.min(...boxes.map((r) => r.left)) - area.left;
  const right = area.right - Math.max(...boxes.map((r) => r.right));
  return { left, right, usedRatio: 1 - (left + right) / area.width };
}

async function checkWorkspaces(browser) {
  const pages = fs.readdirSync(assets).filter((f) => /\.html$/i.test(f)).sort();
  const registered = Object.keys(templates).map((key) => key + ".html").sort();
  assert.deepEqual(pages, registered, "请为每份独立 HTML 模板登记工作区、首屏业务网格及实际面板");
  const failures = [];
  const page = await browser.newPage({ reducedMotion: "reduce" });
  try {
    page.setDefaultTimeout(5000);
    for (const [name, config] of Object.entries(templates)) {
      const url = pathToFileURL(path.join(assets, name + ".html")).href;
      const modes = config.scenes
        ? config.scenes.flatMap(scene => ["classic","modern","brand","explore"].map(mode=>({scene,mode})))
        : config.views
        ? config.views.flatMap(view => (config.routes || [""]).flatMap(route =>
            [false, true].map(compact => ({ view, route, compact }))))
        : [{}];
      for (const { view, route, compact, scene, mode } of modes) for (const [width, height] of screens) {
        const label = [name, scene, mode, view, route, compact && "收起", width].filter(Boolean).join(" ");
        try {
          await page.setViewportSize({ width, height });
          await page.goto(url + (scene ? "?scene="+scene+"&mode="+mode : view ? "?view=" + view : "") + (route ? "#" + route : ""));
          // Inspect the real business grid, not the full-width iframe rectangle.
          const spec = scene ? templates[scene] : config;
          const frame = scene ? await (await page.locator("#stage iframe").elementHandle()).contentFrame() : page;
          if (scene) {
            await frame.locator(`html[data-design-mode="${mode}"]`).waitFor();
            assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector("iframe").clientWidth>=innerWidth-1));
          }
          await frame.locator(spec.main).waitFor();
          if (view) {
            if (route) {
              await page.locator(`body[data-view="${view}"][data-page="${route}"]`).waitFor();
            } else {
              const controls = view.includes(".") ? ".brand-switch" : "#variants";
              await page.locator(`${controls} [data-view="${view}"][aria-pressed=true]`).waitFor();
            }
            if (await page.locator("body.is-compact").count() !== Number(compact))
              await page.locator("[data-act=collapse]:visible").first().click();
            await page.locator(compact ? "body.is-compact" : "body:not(.is-compact)").waitFor();
          }
          await frame.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
          });
          const { issues, whitespace, pageOverflow } = await frame.evaluate(audit, {
            ...spec,
            minRatio,
          });
          const panels = await frame.evaluate(inspectPanels, spec);
          if (
            issues.length ||
            pageOverflow > 1 ||
            !whitespace ||
            whitespace.usedRatio < minRatio ||
            panels.usedRatio < minRatio ||
            Math.min(panels.left, panels.right) < -1
          )
            failures.push(label + " " + JSON.stringify({ issues, pageOverflow, whitespace, panels }));
          else console.log(label + " · " + (panels.usedRatio * 100).toFixed(1) + "%" +
            " · 左 " + panels.left.toFixed(1) + "px · 右 " + panels.right.toFixed(1) + "px");
        } catch (error) {
          failures.push(label + " " + error.message);
        }
      }
    }
  } finally {
    await page.close();
  }
  assert.equal(failures.length, 0, failures.join("\n"));
}

module.exports = checkWorkspaces;

async function run() {
  const browser = process.env.ENGINE === "webkit"
    ? await webkit.launch()
    : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    await checkWorkspaces(browser);
  } finally {
    await browser.close();
  }
}

if (require.main === module) run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
