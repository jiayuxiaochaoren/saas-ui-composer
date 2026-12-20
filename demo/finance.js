"use strict";
const moneyChart = { type: "all", chart: "line" };
const paymentTypes = { all: "全部回款", 新购: "新购", 续费: "续费", 增购: "增购" };
const paymentRows = (type = moneyChart.type, offset = 0) =>
  receipts.filter(
    (r) => r.day <= offset && r.day > offset - state.days && (type === "all" || r.type === type),
  );
const byDay = (rows, offset = 0) =>
  Array.from({ length: state.days }, (_, i) =>
    sumAmounts(rows.filter((r) => r.day === i + 1 - state.days + offset)),
  );
function percentChange(value, base) {
  const n = base ? (100 * (value - base)) / base : null;
  return n === null
    ? `<small>无对照</small>`
    : `<span class="delta ${n < 0 ? "down" : ""}">${icon(n < 0 ? "ArrowDownRight" : "ArrowUpRight", 13)}${Math.abs(n).toFixed(1)}%</span>`;
}
function revenueTiles() {
  return `<div class="card money-tiles">${Object.entries(paymentTypes)
    .map(([key, name], i) => {
      const rows = paymentRows(key),
        daily = byDay(rows),
        min = Math.min(...daily),
        span = Math.max(...daily) - min;
      const pts = daily
        .map(
          (val, idx) =>
            `${(idx * 100) / (state.days - 1)},${32 - (27 * (val - min)) / (span || 1)}`,
        )
        .join(" ");
      return `<button data-money="${key}" aria-pressed="${moneyChart.type === key}">
   <span class="money-name">${icon(["Wallet", "UserRoundPlus", "RefreshCcw", "PackagePlus"][i], 16)}${name}<span>${rows.length} 笔</span></span>
   <span class="headline"><strong>${currency(sumAmounts(rows))}</strong></span>
   <span class="compare">${percentChange(sumAmounts(rows), sumAmounts(paymentRows(key, -state.days)))}较上期</span>
   <svg class="mini-line" aria-hidden="true" viewBox="0 0 100 38" preserveAspectRatio="none"><defs><linearGradient id="tiny${i}" x2="0" y2="1"><stop stop-color="var(--spark)" stop-opacity=".18"/><stop stop-color="var(--spark)" offset="1" stop-opacity=".02"/></linearGradient></defs><polygon points="0,38 ${pts} 100,38" fill="url(#tiny${i})"/><polyline points="${pts}" stroke="var(--spark)" stroke-width="1.7" fill="none" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>
  </button>`;
    })
    .join("")}</div>`;
}
function planChart(rows) {
  const sum = sumAmounts(rows);
  let off = 0;
  const slices = plans.map((plan, i) => {
    const amount = sumAmounts(rows.filter((r) => r.plan === i)),
      pct = sum ? (100 * amount) / sum : 0;
    const part = { ...plan, amount, pct, start: off };
    off += pct;
    return part;
  });
  return `<section class="card breakdown"><h2 class="tit">${icon("ChartPie", 17)}套餐构成<small>${moneyChart.type === "all" ? "" : moneyChart.type + " · "}${rows.length} 笔</small></h2>
 <div class="split">
 <div class="donut"><svg viewBox="0 0 180 180" aria-hidden="true">
 ${slices.map((p, i) => (p.pct ? `<circle r="76" cx="90" cy="90" fill="none" stroke="${p.color}" stroke-width="22" stroke-dasharray="${Math.max(0.1, p.pct - (p.pct === 100 ? 0 : 0.7))} 100" stroke-dashoffset="${-p.start}" pathLength="100" transform="rotate(-90 90 90)" data-plan="${i}"/>` : "")).join("")}</svg><div id="donut-info"></div></div>
 <div class="keys">${slices.map((p, i) => `<button data-inset-row data-plan="${i}" ${!p.pct ? "disabled" : ""}><i style="background:${p.color}"></i>${p.name}<strong>${currency(p.amount)}</strong><span>${p.pct.toFixed(1)}%</span></button>`).join("")}</div>
 </div></section>`;
}
function setupDonut() {
  const container = $(".breakdown");
  const show = (i) => {
    const b = container.querySelector(`button[data-plan="${i}"]`);
    $("#donut-info").innerHTML = `<b>${b.lastElementChild.textContent}</b>${plans[i].name}占比`;
    container
      .querySelectorAll("circle")
      .forEach((el) => el.classList.toggle("dim", el.dataset.plan !== i));
  };
  const reset = () => {
    const first = container.querySelector("button:enabled");
    if (!first) {
      $("#donut-info").textContent = "暂无回款";
      return;
    }
    show(first.dataset.plan);
    container.querySelectorAll("circle").forEach((el) => el.classList.remove("dim"));
  };
  container.querySelectorAll("[data-plan]").forEach((el) => {
    el.onpointerenter = el.onfocus = () => show(el.dataset.plan);
    el.onpointerleave = el.onblur = reset;
  });
  reset();
}
function ranking(rows) {
  const groups = clients
    .map((name, i) => ({ name, i, amount: sumAmounts(rows.filter((r) => r.client === i)) }))
    .filter((g) => g.amount)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  return `<section class="card ranking"><h2 class="tit">${icon("ChartNoAxesColumn", 17)}客户贡献<small>${state.view === "ledger" ? "筛选内" : moneyChart.type === "all" ? "" : moneyChart.type}前 ${groups.length} 名</small></h2>
 ${groups
   .map(
     (g) => `<button data-inset-row data-rank="${g.i}" class="plain" title="查看${g.name}的回款">
 ${mark(g.i)}<span>${g.name}<b>${currency(g.amount)}</b></span><span class="rank-bar"><i style="width:${(g.amount * 100) / groups[0].amount}%"></i></span>
 </button>`,
   )
   .join("")}</section>`;
}
function ledgerSummary(rows) {
  if (!rows.length) return "";
  const sum = sumAmounts(rows);
  return `<section class="card reconciliation"><h2 class="tit">${icon("ListFilter", 17)}筛选汇总</h2>
 <strong>${currency(sum)}</strong><small>${new Set(rows.map((r) => r.client)).size} 家客户 · 平均每笔 ${currency(Math.round(sum / rows.length))}</small>
 ${Object.keys(paymentTypes)
   .slice(1)
   .map((type) => {
     const amount = sumAmounts(rows.filter((r) => r.type === type));
     return `<div><span>${type}</span><b>${currency(amount)}</b><div class="ticks" data-revenue="${type}"><i style="width:${(amount / sum) * 100}%"></i></div></div>`;
   })
   .join("")}</section>${ranking(rows)}`;
}
function movement() {
  const values = Object.keys(paymentTypes)
    .slice(1)
    .map((name) => ({
      name,
      now: sumAmounts(paymentRows(name)),
      past: sumAmounts(paymentRows(name, -state.days)),
    }));
  const peak = Math.max(...values.flatMap((r) => [r.now, r.past]));
  return `<section class="card movement"><h2 class="tit">${icon("ChartBar", 17)}分类对比<small>全部类型</small></h2><div class="money-key"><span>本期</span><span>上期</span></div>${values.map((r) => `<button data-inset-row="divided" class="plain" data-money="${r.name}"><span>${r.name}${percentChange(r.now, r.past)}</span>${["now", "past"].map((key) => `<span class="value-line"><i style="width:${(100 * r[key]) / peak}%"></i>${currency(r[key])}</span>`).join("")}</button>`).join("")}</section>`;
}
function overview() {
  const rows = paymentRows();
  $("#content").innerHTML = `${revenueTiles()}<div class="money-grid">
 <section class="card trend"><div class="card-top"><h2 class="tit">${icon("ChartSpline", 18)}${moneyChart.type === "all" ? "每日实收" : moneyChart.type + "实收"} <span class="unit">元</span></h2><div class="segmented">${[
   ["line", "ChartLine", "折线图"],
   ["bar", "ChartColumn", "柱状图"],
 ]
   .map(
     ([id, ic, name]) =>
       `<button aria-label="${name}" title="${name}" aria-pressed="${id === moneyChart.chart}" data-plot="${id}">${icon(ic, 16)}</button>`,
   )
   .join("")}</div></div>
 <div class="legend"><span>本期</span><span>上期</span><small>${rangeLabel()}</small></div><div class="plot" id="plot"></div></section>
 ${planChart(rows)}${ranking(rows)}
 <section class="card recent-list"><div class="card-head"><h2 class="tit">${icon("ReceiptText", 17)}${moneyChart.type === "all" ? "最新回款" : "最新" + moneyChart.type + "回款"}</h2><button class="plain link" data-current-receipts>查看全部 ${icon("ArrowUpRight", 15)}</button></div>${table(rows.slice(0, 6))}</section>
 ${movement()}</div>`;
  drawPlot();
  setupDonut();
  for (const tile of document.querySelectorAll(".money-tiles [data-money]"))
    orbitChartIntro.number("overview-" + tile.dataset.money, tile.querySelector(".headline strong"));
  orbitChartIntro.number("overview-share", $("#donut-info b"));
  orbitChartIntro("overview-mini", $(".money-tiles"), "trace", ".mini-line");
  orbitChartIntro("overview-mix", $(".donut"), "ring", "svg");
}
function drawPlot() {
  const box = $("#plot");
  if (!box) return;
  const w = box.clientWidth,
    h = box.clientHeight,
    n = state.days,
    left = w < 420 ? 35 : 47;
  if (!w || !h) return;
  // ResizeObserver also runs just after mounting. Keep the original plot alive.
  const layoutKey = [w, h, moneyChart.chart, moneyChart.type, n].join("-");
  if (box.dataset.layout === layoutKey) return;
  box.dataset.layout = layoutKey;
  const now = byDay(paymentRows()),
    past = byDay(paymentRows(moneyChart.type, -n), -n);
  const cap = Math.ceil(Math.max(...now, ...past) / 4000) * 4000;
  const dx = (w - left - 4) / n,
    base = h - 28,
    x = (i) => left + dx * (i + 0.5),
    y = (v) => base - ((base - 20) * v) / cap;
  const coords = (vals) => vals.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const labelStep = Math.max(1, Math.ceil((n * 60) / (w - left)));
  const dates = now.map((_, i) => dateLabel(dayKey(1 - n + i)));
  const chart = moneyChart.chart === "line";
  const max = now.indexOf(Math.max(...now));
  const bar = Math.min(23, dx * 0.33);
  box.innerHTML = `<svg width="100%" height="100%" aria-hidden="true">
 <defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".20"/><stop stop-color="var(--accent)" offset="1" stop-opacity=".012"/></linearGradient></defs>
 ${Array.from({ length: 5 }, (_, i) => {
   const v = (cap * i) / 4;
   return `<line x1="${left}" x2="${w - 3}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="${i ? "4 4" : "0"}"/><text x="${left - 9}" y="${y(v) + 4}" text-anchor="end">${v ? v / 1000 + "k" : 0}</text>`;
 }).join("")}
 ${dates.map((d, i) => (i % labelStep === 0 ? `<text text-anchor="middle" x="${Math.min(w - 19, x(i))}" y="${h - 4}">${d}</text>` : "")).join("")}
 <g class="plot-ink">${
   chart
     ? `<polygon points="${x(0)},${base} ${coords(now)} ${x(n - 1)},${base}" fill="url(#area)"/>
 <polyline points="${coords(past)}" fill="none" stroke="var(--orbit-chart-past)" stroke-width="2" stroke-dasharray="5 5" stroke-linejoin="round"/>
 <polyline points="${coords(now)}" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
 <circle cx="${x(max)}" cy="${y(now[max])}" r="7" fill="var(--tint)"/><circle cx="${x(max)}" cy="${y(now[max])}" r="4.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="1.5"/>`
     : now
         .map((v, i) =>
           [v, past[i]]
             .map(
               (a, k) =>
                 `<rect x="${x(i) + (k ? 1 : -bar - 1)}" y="${y(a)}" height="${base - y(a)}" width="${bar}" fill="${k ? "var(--orbit-chart-past)" : "var(--accent)"}" rx="${Math.min(bar / 3, 4)}"/>`,
             )
             .join(""),
         )
         .join("")
 }</g></svg>
 <div class="points" style="left:${left}px;right:4px">${now.map((v, i) => `<button data-day="${1 - n + i}" aria-label="查看 ${dates[i]} 回款 ${currency(v)}"></button>`).join("")}</div>`;
  const hide = () => box.querySelectorAll(".guide,.tip").forEach((e) => e.remove());
  orbitChartIntro("overview-trend", box, chart ? "trace" : "rise", ".plot-ink");
  box.querySelectorAll("button").forEach((b, i) => {
    b.onfocus = b.onpointerenter = () => {
      hide();
      box.insertAdjacentHTML(
        "beforeend",
        `<div class="guide" style="left:${x(i)}px"><i style="top:${y(now[i]) - 17}px"></i></div><div class="tip"><span>${dates[i]}<span> · ${paymentTypes[moneyChart.type]}</span></span><div>本期<b>${currency(now[i])}</b></div><div>上期<b>${currency(past[i])}</b></div></div>`,
      );
      window.placeChartHint({
        trigger: b,
        plot: b.parentElement,
        tip: box.querySelector(".tip"),
        marks: box.querySelectorAll(".guide i"),
      });
    };
    b.onpointerleave = b.onblur = hide;
  });
}
document.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-money],[data-plot],[data-rank],[data-current-receipts]");
  if (!btn) return;
  const { money, plot, rank } = btn.dataset;
  if (money) {
    moneyChart.type = money;
    overview();
    $(`.money-tiles [data-money="${money}"]`).focus({ preventScroll: true });
  } else if (plot) {
    moneyChart.chart = plot;
    btn.parentElement
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", b === btn));
    drawPlot();
  } else if (rank !== undefined && state.view === "ledger") {
    state.query = clients[rank];
    ledger();
  } else drill({ query: rank === undefined ? "" : clients[rank], type: moneyChart.type });
});
