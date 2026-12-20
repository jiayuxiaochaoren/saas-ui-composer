// Run with Playwright installed or on NODE_PATH. The bundled demo must work offline.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { createFinanceData } = require("../demo/heng-data.js");
const engine = process.env.ENGINE || "chromium";
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/finance.html")).href;
const widths = [320, 390, 768, 981, 1161, 1440, 1920, 2560, 3440];
const sections = "overview reports accounts ledger reconcile bills approvals budget assets inventory depreciation log".split(" ");

function layout() {
  const problems = [];
  const main = document.querySelector("#main");
  const width = document.documentElement.clientWidth;
  const rail = document.querySelector("#rail");
  const start = getComputedStyle(rail).visibility === "visible" ? rail.getBoundingClientRect().right : 0;
  const bounds = main.getBoundingClientRect();
  if (Math.abs(bounds.left - start) > 1 || Math.abs(bounds.right - width) > 1) problems.push("workspace width");
  const title = main.querySelector("h1")?.innerText;
  if (!title || main.clientHeight < 100) problems.push("missing page");
  const header = main.querySelector(".title").getBoundingClientRect();
  if (header.left - start > 48 || width - header.right > 48) problems.push("excessive gutters");
  for(const selector of [".hd-grid", ".hd-metrics", ".jl-cards", ".jl-bank-body", ".ha-grid", ".ha-dep", ".hb-summary", ".hb-budget-grid"]){
    for(const group of main.querySelectorAll(selector)){
      const rows=new Map();
      for(const card of group.children){
        const box=card.getBoundingClientRect();
        const y=Math.round(box.top);
        if(rows.has(y)&&Math.abs(rows.get(y)-box.bottom)>1)problems.push(selector+" row bottom");
        rows.set(y,box.bottom);
      }
      if(selector===".ha-grid"&&group.children.length===12&&new Set(Array.from(group.children,c=>c.offsetLeft)).size*rows.size!==12)
        problems.push("incomplete asset row");
    }
  }
  if(width>=1200){
    const amounts=[...main.querySelectorAll(".hb-period b.amount")].map(el=>el.getBoundingClientRect().top);
    if(Math.max(...amounts)-Math.min(...amounts)>1)problems.push("aging amount axis");
  }
  const containers = "html,body,#workspace,#top,#rail,#rail nav,#main,#main>*,.toolbar,.panel,.panel-head,.tabs," +
    ".table-wrap,.ha-cycles,.jl-tasks,.hb-scroller,#main strong,#main .amount,#main button:not(.hd-bin,[data-act=jl-day])";
  for (const el of document.querySelectorAll(containers)) {
    if (!el.clientWidth) continue;
    const dx = el.scrollWidth - el.clientWidth;
    const dy = el.scrollHeight - el.clientHeight;
    const css = getComputedStyle(el);
    const name = el.id || el.className || el.tagName;
    // These backgrounds deliberately bleed beyond the card. Still check the numbers inside.
    if (dx > 1 && !el.matches(".hd-main,.jl-card,.hb-cover")) {
      if (el.matches(".table-wrap,.ha-cycles") && /auto|scroll/.test(css.overflowX)) {
        el.scrollLeft = dx;
        if (el.scrollLeft < dx - 1) problems.push(name + " blocked horizontal scroll");
        el.scrollLeft = 0;
      } else problems.push(name + " +" + dx + "px");
    }
    if (dy > 1 && /auto|scroll/.test(css.overflowY)) {
      el.scrollTop = dy;
      if (el.scrollTop < dy - 1) problems.push(name + " blocked vertical scroll");
      el.scrollTop = 0;
    }
  }
  window.scrollTo(0, document.documentElement.scrollHeight);
  if (main.lastElementChild.getBoundingClientRect().bottom > innerHeight + 1) problems.push("unreachable bottom");
  window.scrollTo(0, 0);
  return problems;
}

async function run() {
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    const find = s => page.locator(s);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 780 });
      for (const section of sections) {
        await page.goto(url + "#" + section);
        await find("#rail [aria-current=page][data-id=" + section + "]").waitFor({ state: "attached" });
        const issues = await page.evaluate(layout);
        if (issues.length) errors.push(width + " " + section + " " + issues.join(", "));
      }
      await find("#top [data-act=sidebar]").click();
      await find("#rail nav [data-id=overview]").click();
      if (width > 980) {
        for (const issue of await page.evaluate(layout)) errors.push(width + " collapsed " + issue);
        await find("#top [data-act=sidebar]").click();
      }
    }
    console.log(widths.length * sections.length + " layout checks", errors);

    // Recompute from the seeded transactions, independent of dashboard and ledger helpers.
    const { rows, today } = createFinanceData();
    const cents = s => Math.round(Number(s.replace(/[¥,]/g, "").replace("−", "-")) * 100);
    function amounts(from, to, type = "", cat = "") {
      const list = rows.filter(r => r.date >= from && r.date <= to && (!type || r.type === type) && (!cat || r.cat === cat));
      const total = side => list.reduce((n, r) => n + (r.type === side ? Math.round(100 * r.amount) : 0), 0);
      const income = total("in"), expense = total("out");
      return [income, expense, income - expense, list.length];
    }
    async function drill(control, from, to, type = "", cat = "", position) {
      await control.click({ position });
      const filters = await find("#jl-filter").evaluate(form =>
        ["from", "to", "type", "cat"].map(name => form.elements.namedItem(name).value));
      assert.deepEqual(filters, [from, to, type, cat]);
      const values = (await find(".jl-totals strong").allTextContents()).map(cents);
      const count = Number((await find(".jl-sort").innerText()).match(/共 (\d+) 笔/)[1]);
      assert.deepEqual([...values, count], amounts(from, to, type, cat));
      await page.goBack();
      await find("#dash-period").waitFor();
    }
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(url + "#overview");
    for (const [period, start, n] of [["month", "2026-06-01", 30], ["week", "2026-06-24", 7], ["quarter", "2026-04-01", 13]]) {
      await find("#dash-period").selectOption(period);
      const all = amounts(start, today);
      const values = (await find("[data-act=drill-money] strong").allTextContents()).map(cents);
      assert.deepEqual(values, all.slice(0, 3));
      for (const key of ["in", "out", "net"]) {
        await drill(find("[data-act=drill-money][data-id=" + key + "]"), start, today, key === "net" ? "" : key);
      }
      await find("[data-act=chartType][data-id=" + (period === "week" ? "bar" : "line") + "]").click();
      const bins = find(".hd-bin");
      assert.equal(await bins.count(), n);
      const bin = bins.last(), from = period === "quarter" ? "2026-06-24" : today;
      await bin.hover();
      const tip = (await bin.locator(".hd-tip span").allInnerTexts()).map(s => cents(s.slice(2)));
      assert.deepEqual(tip, amounts(from, today).slice(0, 2));
      await drill(bin, from, today);
      const categories = find(".hd-categories button");
      const entries = await categories.evaluateAll(list => list.map(b => [b.dataset.id, b.querySelector("small").textContent]));
      for (const [cat, value] of entries) assert.equal(cents(value), amounts(start, today, "out", cat)[1]);
      assert.equal(entries.reduce((sum, [, v]) => sum + cents(v), 0), all[1]);
      await drill(categories.first(), start, today, "out", entries[0][0]);
      // Hit the first sector itself, near 1 o'clock on the ring.
      const ring = find(".hd-wheel svg"), { width } = await ring.boundingBox();
      await drill(ring, start, today, "out", entries[0][0], { x: width * 0.7075, y: width * 0.141 });
    }
    assert.deepEqual(errors, []);
    console.log("Finance dashboard drill-downs passed (" + engine + ")");
  } finally {
    await browser.close();
  }
}
run().catch(e => { console.error(e); process.exitCode = 1; });
