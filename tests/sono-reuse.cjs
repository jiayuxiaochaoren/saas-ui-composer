// Serve examples/sono at BASE_URL. REPORT_PATH optionally saves the measured region matrix.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { compose } = require("../saas-ui-composer/scripts/compose.js");
const { audit, observe } = require("../saas-ui-composer/scripts/library.js");
const brief = require("../examples/sono/brief.json");

const engine = process.env.ENGINE || "chromium";
const base = new URL(process.env.BASE_URL || "http://127.0.0.1:55209/");
const views = [
  {view: "overview", title: "店铺概览", intent: "analyze", count: 12},
  {view: "products", title: "商品表现", intent: "browse", count: 6},
  {view: "orders", title: "订单管理", intent: "lookup", count: 11},
  {view: "fulfillment", title: "订单履约", intent: "triage", count: 8},
];
const names = {
  period: "统计周期", channel: "销售渠道", summary: "实付总额", trend: "销售趋势",
  "chart-mode": "图形切换", breakdown: "渠道占比", ranking: "商品排行", progress: "履约进度",
  table: "订单表格", status: "订单状态", detail: "订单详情", feedback: "导出提示",
  sort: "排序口径", leader: "首位商品", amounts: "渠道金额", search: "搜索",
  stage: "状态筛选", filters: "筛选工具栏", pagination: "分页", hourly: "分时付款", matrix: "逐单矩阵",
};

// At rounded edges Chromium can round a composited channel up or down by one.
// Decode differing PNGs, reject size differences, and report all changed pixels.
async function compareSurfaces(page, a, b) {
  if (a.equals(b)) return {changed:0,maxDelta:0};
  return page.evaluate(async sources => {
    const read = async src => {
      const img = new Image();
      img.src = "data:image/png;base64," + src;
      await img.decode();
      const canvas = document.createElement("canvas");
      const w=canvas.width=img.naturalWidth, h=canvas.height=img.naturalHeight;
      const ctx=canvas.getContext("2d");
      ctx.drawImage(img,0,0);
      return {w,h,data:ctx.getImageData(0,0,w,h).data};
    };
    const [left,right]=await Promise.all(sources.map(read));
    if(left.w!==right.w || left.h!==right.h) throw Error("对照区域尺寸变化");
    let changed=0,maxDelta=0;
    for(let i=0;i<left.data.length;i+=4){
      let delta=0;
      for(let k=i;k<i+4;k++) delta=Math.max(delta,Math.abs(left.data[k]-right.data[k]));
      if(delta) changed++;
      maxDelta=Math.max(maxDelta,delta);
    }
    return {changed,maxDelta,pixels:left.w*left.h};
  }, [a.toString("base64"), b.toString("base64")]);
}

async function inspectPage(page, edition, {view, title}) {
  const url = new URL(base);
  url.search = new URLSearchParams({edition, view});
  await page.mouse.move(0, 0);
  await page.goto(url.href);
  await page.getByRole("heading", {name: title, exact: true}).first().waitFor();
  await page.locator(`[data-edition="${edition}"][aria-pressed=true]`).waitFor();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  // Exclude the switcher itself. Compare the business surface using a single
  // engine, scale and system font set within this run, without stored goldens.
  const region = {overview:".workbench", products:".catalog", orders:".orders", fulfillment:".operations"}[view];
  const surface=page.locator("#shop "+region);
  const capture=()=>surface.screenshot({animations:"disabled"});
  let screenshot=await capture();
  for (let n=0;n<5;n++) {
    const next=await capture();
    if (next.equals(screenshot)) break;
    assert.ok(n<4,title+" 未稳定，无法对比截图");
    screenshot=next;
  }
  if (process.env.SHOTS_DIR) await fs.writeFile(path.join(process.env.SHOTS_DIR, view+"-"+edition+".png"),screenshot);
  const rows = await page.evaluate(observe);
  assert.ok(!rows.some(r => ["ui-detail", "ui-feedback"].includes(r.id)), title + " 初始状态不应计入弹窗和提示");
  const observations = rows.map(item => ({...item, reason: "页面载入后可见。"}));

  // Scope each temporary state to its own visible surface. Repeated status badges count once.
  async function openOrder(button) {
    const id = await button.getAttribute("data-value");
    assert.ok(id, title + " 缺少订单号");
    await button.click();
    const modal = page.locator("#receipt:modal");
    await modal.waitFor();
    assert.equal(await modal.locator("#receipt-title").textContent(), "#" + id);
    const items = await modal.evaluate(observe);
    for (const item of items) {
      if (!observations.some(r => r.region === item.region && r.id === item.id))
        observations.push({...item, reason: `打开订单 ${id} 后在详情弹窗中可见。`});
    }
    await page.keyboard.press("Escape");
    await modal.waitFor({state: "hidden"});
    return id;
  }
  if (view !== "products") await openOrder(page.locator("table [data-shop=order]:visible").first());
  if (view === "fulfillment") {
    const dots = page.locator(".matrix-chart .order-dot[data-shop=order]:visible");
    const keys = await dots.evaluateAll(nodes => nodes.map(node => node.dataset.value));
    assert.equal(keys.length, 627);
    assert.equal(new Set(keys).size, keys.length);
    const selected = await openOrder(dots.first());
    if (edition === "library") observations.push({
      region: "matrix", status: "project",
      reason: `627 个点按订单号独立定位，点击 ${selected} 打开同号订单。保留店铺逐单矩阵，库内等待时长点阵没有逐单操作。`,
    });
  }

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("[data-shop=export]:visible").first().click(),
  ]);
  const feedback = page.locator("#feedback:not(:empty)");
  await feedback.waitFor();
  const message = await feedback.innerText();
  assert.match(message, /CSV.*627\s*单/);
  for (const item of await feedback.evaluate(observe))
    observations.push({...item, reason: "导出成功后可见，CSV 含 627 笔订单。"});
  const records = (await fs.readFile(await download.path(), "utf8")).trim().split(/\r?\n/).slice(1);
  assert.equal(records.length, 627);
  assert.equal(records.reduce((total, row) => total + Number(row.split(",")[6]), 0), 493497);
  return {observations,screenshot,records};
}

function reportMarkdown(reports, ids, previous) {
  const statuses = {reused: "复用通过", project: "项目实现", omitted: "未观察到", adapt: "需适配", missing: "缺少原件"};
  const count = key => reports.reduce((n, page) => n + page.result.counts[key], 0);
  const total = reports.reduce((n, page) => n + page.result.regions.length, 0);
  const lines = [
    "# SONO 店铺组件复用验收", "",
    `组件版共核对 ${total} 个区域，其中 ${count("reused")} 个区域复用原件，${count("project")} 个沿用项目实现。跨页去重后，组件版使用 ${ids.size} 个原件，重排版使用 ${previous.size} 个。`, "",
    `在 ${engine} 的 1440 × 960 视口核对四个页面。仅记录有可见尺寸的组件，重复行按区域合并。详情在打开订单后记录，导出提示在下载时记录。每页均核对 627 笔模拟订单，实付合计 493,497 元。`, "",
    `重排版原件为 ${[...previous].sort().join("、")}。`, "",
    "四页订单导出逐行一致。截图对比覆盖概览主体、商品排行、订单列表和履约区域，排除版本切换器和侧栏。单个颜色通道最多允许相差 1 级，差异像素最多占万分之一。", "",
    ...reports.map(({title,diff})=>"- "+title+"　"+(diff.changed ? `${diff.changed} / ${diff.pixels} 像素有差异，最大通道差 ${diff.maxDelta}。` : "逐像素一致。")), "",
  ];
  const cell = value => String(value || "—").replaceAll("|", "\\|").replace(/\s*\n\s*/g, " ");
  for (const {title, intent, result} of reports) {
    lines.push(`## ${title}（${intent}）`, "",
      "| 区域 | 区域键 | 计划原件 | 实际原件 | 验收 | 页面依据 |",
      "| --- | --- | --- | --- | --- | --- |");
    for (const r of [...result.regions, ...result.unexpected]) {
      const values = [names[r.region], r.region, r.expected, r.id, statuses[r.status] || "计划外", r.reason];
      lines.push("| " + values.map(cell).join(" | ") + " |");
    }
    lines.push("");
  }
  return lines.join("\n");
}

async function run() {
  const browser = await require("playwright")[engine].launch({executablePath: process.env[engine.toUpperCase()]});
  try {
    const page = await browser.newPage({viewport: {width: 1440, height: 960}, reducedMotion: "reduce"});
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => {
      if (response.status() >= 400) errors.push(response.status() + " " + response.url());
    });
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin === base.origin && !/\/(orbit|commerce)\.html$/.test(url.pathname)) return route.continue();
      errors.push("页面请求了外部依赖 " + url.href);
      return route.abort();
    });
    const reports = [], ids = new Set(), previous = new Set();
    for (const spec of views) {
      const plan = compose({...brief, intent: spec.intent}).design.library;
      const {observations:actual,screenshot,records} = await inspectPage(page, "library", spec);
      const result = audit(plan, actual);
      for (const row of actual) if (row.id) ids.add(row.id);
      const baseline = await inspectPage(page, "new", spec);
      for (const row of baseline.observations) previous.add(row.id);
      assert.deepEqual(records,baseline.records,spec.title+" 导出明细发生变化");
      const diff=await compareSurfaces(page, screenshot, baseline.screenshot);
      assert.ok(!diff.changed || (diff.maxDelta<=1 && diff.changed<=diff.pixels/10000),spec.title+" 主体截图与重排版不同 "+JSON.stringify(diff));
      reports.push({...spec,result,diff});
    }
    assert.deepEqual(errors, []);
    for (const {title, count, view, result} of reports) {
      assert.equal(result.regions.length, count, title);
      assert.deepEqual(result.issues, [], title + " 区域与原件不匹配");
      const project = view === "fulfillment" ? 1 : 0;
      assert.equal(result.counts.project, project, title);
      assert.equal(result.counts.reused, count - project, title);
    }
    assert.equal(ids.size, 17);
    assert.deepEqual(previous, new Set(["card-texture", "dc-money", "live-income", "card-integrated", "list-pagination"]));
    if (process.env.REPORT_PATH) {
      const output = path.resolve(process.env.REPORT_PATH);
      await fs.mkdir(path.dirname(output), {recursive: true});
      await fs.writeFile(output, reportMarkdown(reports, ids, previous), "utf8");
    }
    console.log("SONO 四页 37 个区域通过验收。36 个复用区域，1 个项目矩阵，组件版 17 个独立原件，重排版 5 个。");
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
