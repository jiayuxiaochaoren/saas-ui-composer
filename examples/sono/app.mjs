import { artwork } from "./products.mjs";
import { sample, count, pad, date, short, channels, colors, stages, products, metrics, sum } from "./ledger.mjs";
import { mountPager, createCards, layoutSwitch, editions } from "./widgets.mjs";
import { renderBusiness as ui, catalog } from "./ui/index.mjs";

// All editions share one ledger, scope, event handlers and current page.
const {Scene, Admin} = window;
const root = document.querySelector("#scene");
window.bindChartHint({ trigger: "[data-shop=day]", plot: ".points", tip: ".day-tip", marks: "i" });
const options = new URLSearchParams(location.search);
function currentEdition() {
  const key = new URLSearchParams(location.search).get("edition");
  return Object.hasOwn(editions,key) ? key : "library";
}
let edition = currentEdition(), modern = edition !== "original", integrated = edition === "library";
function changeEdition(key) {
  edition = key;
  modern = edition !== "original";
  integrated = edition === "library";
  clearFeedback();
  render();
}
const cards = createCards();
const readOnly = options.get("access") === "read";
const hasProducts = options.get("product") !== "off";
const hasChannels = options.get("channel") !== "off";
const hasPreview = hasProducts && options.get("preview") !== "off";
root.classList.toggle("order-only", !hasProducts);
root.classList.toggle("no-channel", !hasChannels);
const $ = (q) => root.querySelector(q);
const esc = Scene.escape;
const cash = (n) =>
  "¥" +
  n.toLocaleString("zh-CN", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
const picture = (id) =>
  hasPreview
    ? `<svg aria-hidden="true" class="product-image" viewBox="0 0 100 100"><use href="#item${id}"/></svg>`
    : "";
const db = sample({hasChannels, hasProducts});
const titles = ["销售额", "订单数", "平均订单金额"];
const views = ["店铺概览", "商品表现", "订单管理", "订单履约"];
const orderPages = Admin.pagesFor(mountPager, "订单", refreshTable, [12, 24, 48]);
const state = {
  view:
    options.get("view") === "orders"
      ? 2
      : options.get("view") === "fulfillment"
        ? 3
        : hasProducts && options.get("view") === "products"
          ? 1
          : 0,
  days: 30,
  channel: -1,
  metric: 0,
  compare: true,
  bars: false,
  sort: 0,
  stage: -1,
  search: "",
  day: -1,
  product: -1,
};
const filtered = (offset = 0) =>
  db.filter(
    (o) =>
      o.d < 60 - offset &&
      o.d >= 60 - offset - state.days &&
      (state.channel < 0 || state.channel === o.channel),
  );
const matches = (offset = 0) =>
  filtered(offset).filter(
    (o) =>
      (state.stage < 0 || o.stage === state.stage) &&
      (state.day < 0 || o.d === state.day - offset) &&
      (state.product < 0 || o.product === state.product) &&
      [
        o.id,
        "#" + o.id,
        o.buyer,
        hasProducts ? products[o.product].slice(0, 3).join(" ") : "",
      ].some((s) => s.toLowerCase().includes(state.search.trim().toLowerCase())),
  );
const btn = (key, value, label, attrs = "") =>
  `<button type="button" data-shop="${key}" data-value="${value}" ${attrs}>${label}</button>`;
const pressed = (bool) => `aria-pressed="${bool}"`;
const name = (label) => `aria-label="${esc(label)}" title="${esc(label)}"`;
const chooser = (id, label, all, choices) =>
  integrated ? ui("ui-select", {region:id, id, label, all, choices, value:state[id]}) :
  `<select id="${id}" aria-label="${label}">${[all, ...choices]
    .map(
      (text, i) =>
        `<option value="${i - 1}" ${state[id] === i - 1 ? "selected" : ""}>${text}</option>`,
    )
    .join("")}</select>`;
const dayLabel = () => short(60 - state.days) + " – " + short(59);
const badge = o => ({region:"status",stage:o.stage,label:stages[o.stage]});
const status = (o) => integrated ? ui("ui-status",badge(o)) : `<span class="stage s${o.stage}">${stages[o.stage]}</span>`;
const more = (label) => `${label} ${Scene.icon("arrow-up-right", 16)}`;

root.innerHTML = `${hasPreview ? artwork() : ""}<section id="shop"></section><dialog id="receipt" aria-labelledby="receipt-title"></dialog><div class="cell-info" role="tooltip" hidden></div><div id="feedback" role="status"></div>`;

function controls() {
  return `<div class="toolbar">
    <div><h1 tabindex="-1">${views[state.view]}</h1>${layoutSwitch(edition)}<span class="range">${Scene.icon("calendar-blank", 16)}2026 · ${dayLabel()}</span>
    ${btn("about", 0, `演示数据 ${Scene.icon("info", 16)}`, 'class="about" aria-label="演示数据与指标说明"')}
    ${btn("reuse",0,`${Scene.icon("squares-four",16)}组件清单`,'class="reuse" '+name("查看本页组件清单"))}</div>
    <div class="filters">
      ${integrated ? ui("ui-segment", {region:"period", action:"days", label:"统计周期", value:state.days,
        items:[7,14,30].map(value=>({value,label:"近 "+value+" 天"}))}) :
        `<div class="segment" role="group" aria-label="统计周期">${[7, 14, 30].map((n) => btn("days", n, "近 " + n + " 天", pressed(state.days === n))).join("")}</div>`}
      ${hasChannels ? chooser("channel", "销售渠道", "全部渠道", channels) : ""}
      ${btn("export", 0, Scene.icon("download-simple", 17, "bold") + "导出订单", 'class="lime"')}
    </div>
  </div>`;
}

const format = (value, index) =>
  value === null ? "—" : index === 1 ? count(value) : cash(value);
function chart(rows, mix = "") {
  const { metric: m, days: n, compare, bars } = state;
  const prior = filtered(n);
  const last = metrics(prior);
  if (integrated) {
    const days = Array.from({length:n},(_,i)=>{
      const id = 60-n+i;
      return {id, label:short(id), previousLabel:short(id-n)};
    });
    const now = days.map(({id})=>metrics(rows.filter(o=>o.d===id)));
    const before = days.map(({id})=>metrics(prior.filter(o=>o.d===id-n)));
    return ui("ui-trend", {
      region:"trend", title:"销售趋势", moreLabel:"查看订单", index:m, compare, bars, days,
      colors:colors.slice(0,2), contribution:()=>mix,
      metrics:metrics(rows).map((x,i)=>({
        title:i===0?"日均销售额":titles[i], plotTitle:titles[i], value:format(i===0?x/n:x,i),
        delta:last[i]?(x/last[i]-1)*100:0, format:v=>format(v,i),
        values:now.map(row=>row[i]), previous:before.map(row=>row[i])
      }))
    });
  }
  const indicators = metrics(rows)
    .map((x, i) => {
      const pct = last[i] ? (x / last[i] - 1) * 100 : 0;
      const change =
        pct < 0 ? Scene.icon("trend-down", 15, "bold") : Scene.icon("trend-up", 15, "bold");
      return btn(
        "metric",
        i,
        `<span>${i === 0 ? "日均销售额" : titles[i]}${compare ? `<em class="${pct < 0 ? "neg" : "pos"}">${change}${Math.abs(pct).toFixed(1)}%</em>` : ""}</span>
      <strong>${format(i === 0 ? x / n : x, i)}</strong>`,
        pressed(m === i),
      );
    })
    .join("");
  const data = (group, start) =>
    Array.from({ length: n }, (_, i) => metrics(group.filter((o) => o.d === start + i))[m]);
  const now = data(rows, 60 - n),
    before = data(prior, 60 - 2 * n);
  const peak = Math.max(...now, ...(compare ? before : []));
  const factor = Math.max(1, Math.pow(10, Math.floor(Math.log10(peak / 4))));
  const step = Math.ceil(peak / 4 / factor) * factor;
  const X = (i) => ((i + 0.5) * 1000) / n;
  const Y = (y) => 200 - (y / step) * 50;
  // An empty day has zero sales, but an undefined average. Break the curve at these gaps.
  const path = (list, fill = false) =>
    list
      .map((y, i) => {
        if (y === null) return "";
        const start = list[i - 1] == null;
        const cmd = start
          ? fill
            ? `M${X(i)},200 L`
            : "M"
          : `C${X(i - 0.55)},${Y(list[i - 1])} ${X(i - 0.45)},${Y(y)} `;
        return cmd + X(i) + "," + Y(y) + (fill && list[i + 1] == null ? ` L${X(i)},200Z` : "");
      })
      .join(" ");
  const lines = `<linearGradient id="glow" x2="0" y2="1"><stop stop-color="#c1e704" stop-opacity=".32"/><stop offset="1" stop-color="#c1e704" stop-opacity="0"/></linearGradient>
    ${
      bars
        ? now
            .map(
              (a, i) =>
                a === null ? "" : `<rect x="${X(i) - 300 / n}" y="${Y(a)}" width="${600 / n}" height="${200 - Y(a)}" rx="3" fill="#c1e704"/>`,
            )
            .join("")
        : `<path d="${path(now, true)}" fill="url(#glow)"/><path d="${path(now)}" stroke="#c1e704" stroke-width="2.6" vector-effect="non-scaling-stroke"/>`
    }
    ${compare ? `<path d="${path(before)}" stroke="#b0a1ff" stroke-dasharray="5 5" stroke-width="2" vector-effect="non-scaling-stroke"/>` : ""}`;
  const ticks = Array.from(
    { length: 5 },
    (_, i) => `<div style="top:${i * 25}%"><span>${count((4 - i) * step)}</span></div>`,
  ).join("");
  const points = now
    .map((v, i) => {
      const d = 60 - n + i;
      const detail =
        short(d) +
        " " +
        format(v, m) +
        (compare ? "，上期 " + short(d - n) + " " + format(before[i], m) : "");
      const tip = `<span class="day-tip"><b><time>${short(d)}</time> ${format(v, m)}</b>${compare ? `<span><time>${short(d - n)}</time> ${format(before[i], m)}</span>` : ""}</span>`;
      return btn(
        "day",
        d,
        `${v === null ? "" : `<i style="top:${Y(v) / 2}%"></i>`}${tip}`,
        `aria-label="${detail}，查看当日订单" tabindex="${i === n - 1 ? 0 : -1}"`,
      );
    })
    .join("");
  const labels = now
    .map((_, i) =>
      (i % Math.floor(n / 6) === 0 && i < n - 1 - Math.floor(n / 12)) || i === n - 1
        ? `<span style="left:${X(i) / 10}%">${short(60 - n + i)}</span>`
        : "",
    )
    .join("");
  return `<section class="panel trend" aria-label="销售趋势">
    ${modern ? `<div class="headline trend-title"><h2>销售趋势</h2>${btn("view", 2, more("查看订单"))}</div>` : ""}
    <div class="measures">${indicators}</div>
    <div class="plot-head"><span class="series">本期</span>
      ${btn("compare", 0, "对比上期", `class="series" ${pressed(compare)}`)}
      <div class="segment">${btn("bars", 0, Scene.icon("chart-line-up", 17), pressed(!bars) + " " + name("折线图"))}${btn("bars", 1, Scene.icon("chart-bar", 17), pressed(bars) + " " + name("柱状图"))}</div>
    </div>
    <div class="plot" role="group" aria-label="${titles[m]}趋势，方向键切换日期，回车查看订单">
      <div class="ticks">${ticks}</div>
      <svg aria-hidden="true" viewBox="0 0 1000 200" fill="none" preserveAspectRatio="none">${lines}</svg>
      <div class="datelines">${labels}</div><div class="points">${points}</div>
    </div>
    ${mix ? `<div class="contribution">${mix}</div>` : ""}
  </section>`;
}

// The overview uses the same product art and stable product keys as the order drawer.
function shelf(ranked, total) {
  const entries = ranked.map((p, i) => btn(
    "product", p.id,
    `<span class="sku-top">${picture(p.id)}<span><b>${p.sku}</b><small>${p.label}</small></span>
       <span class="rank">0${i+1}</span></span>
     <span class="sku-stat"><strong>${cash(p.amount)}</strong><small>${p.qty} 件</small></span>
     <span class="sku-track" aria-hidden="true"><i style="width:${total ? 100*p.amount/total : 0}%"></i></span>`,
    name(`${p.sku} · ${p.label} · ${cash(p.amount)} · ${p.qty} 件 · 销售额占比 ${total ? (100*p.amount/total).toFixed(1) : 0}% · 查看订单`)
  )).join("");
  return `<section class="shelf panel">
    <div class="headline"><h2>热销商品</h2>${btn("view",1,more("全部商品"))}</div>
    <div class="shelf-row">${entries}</div>
  </section>`;
}

function featureProduct(p, rows) {
  const lead = cards.leader(p, rows, filtered(state.days), state.days,
    product => switchView(2, {product}));
  const total = sum(rows, state.sort ? "qty" : "amount");
  const share = total ? ((state.sort ? p.qty : p.amount)*100/total).toFixed(1)+"%" : "—";
  return `<section class="leading-item">
    <div class="leading-detail">
      ${picture(p.id)}
      <div class="lead-copy"><small>${state.sort ? "销量" : "销售额"}第一</small>
        <h2>${p.sku}</h2><span>${p.label} · ${p.color}</span></div>
      <dl>${[["付款订单",p.orders+" 单"],["销量",p.qty+" 件"],[state.sort ? "销量占比" : "销售额占比",share]]
        .map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
    </div>
    ${lead}
  </section>`;
}

function ranking(rows, full = false) {
  const mix = hasChannels && state.channel < 0;
  const total = sum(rows);
  const ranked = products
    .map(([sku, label, color, price], id) => {
      const group = rows.filter((o) => o.product === id);
      return {
        id,
        sku,
        label,
        color,
        price,
        amount: sum(group),
        qty: sum(group, "qty"),
        orders: group.length,
        series:
          mix && full ? channels.map((_, c) => sum(group.filter((o) => o.channel === c))) : [],
      };
    })
    .sort((a, b) => (full && state.sort ? b.qty - a.qty : b.amount - a.amount));
  if (integrated) return (full ? featureProduct(ranked[0],rows) : "") + ui("ui-ranking", {
    region:"ranking", items:ranked, compact:!full, sort:state.sort, picture,
    channels:mix && full ? channels : [], colors, total,
  });
  if (modern && !full) return shelf(ranked, total);
  const spotlight = modern && full ? featureProduct(ranked[0], rows) : "";
  return `${spotlight}<section class="panel ranking ${full ? "catalog" : ""}">
    <div class="headline"><h2>${full ? '商品排行<small class="rank-guide">选择商品查看订单</small>' : "热销商品"}</h2>${
      full
        ? `<div class="segment">${["销售额", "销量"].map((label, i) => btn("sort", i, label, pressed(state.sort === i))).join("")}</div>`
        : btn("view", 1, more("全部商品"))
    }</div>
    <div class="ranked">${ranked
      .map((p, i) =>
        btn(
          "product",
          p.id,
          `<span class="ordinal">0${i + 1}</span>${picture(p.id)}
        <span class="pname"><b>${p.sku}</b><small>${p.label}${full ? `<span> · ${p.color}</span>` : ""}</small></span>
        ${
          full
            ? `<span class="unit">单价 ${cash(p.price)}</span>${
                mix
                  ? `<span class="channel-share">
          <span class="strip">${p.series.map((v, c) => (v ? `<i style="background:${colors[c]};flex:${v}"></i>` : "")).join("")}</span>
          <small>${p.amount ? channels[p.series.indexOf(Math.max(...p.series))] + " 贡献最高 · " + cash(Math.max(...p.series)) : "暂无销售"}</small>
        </span>`
                  : `<span class="product-share">
          <span class="strip"><i style="width:${total ? (100 * p.amount) / total : 0}%;background:var(--accent)"></i></span>
          <small>销售额占比 ${total ? ((100 * p.amount) / total).toFixed(1) + "%" : "—"}</small>
        </span>`
              }<span class="units">${p.orders} 单</span>`
            : ""
        }
        <span class="pvalue"><b>${cash(p.amount)}</b><small>${p.qty} 件</small></span>${full ? Scene.icon("caret-right", 16) : ""}`,
          'title="查看该商品的订单"',
        ),
      )
      .join("")}</div>
    ${full && mix ? `<div class="legend">${channels.map((c, i) => `<span><i style="background:${colors[i]}"></i>${c}</span>`).join("")}</div>` : ""}
  </section>`;
}
function channelSplit() {
  const data = filtered();
  if (integrated) return ui("ui-donut", {
    region:"breakdown", title:"渠道销售额", items:channels.map((label,id)=>({
      id, label, color:colors[id], value:sum(data.filter(o=>o.channel===id))
    }))
  });
  const total = sum(data);
  const active = channels
    .map((title, i) => {
      const amount = sum(data.filter((o) => o.channel === i));
      return { title, i, amount, pct: (amount / total) * 100 };
    })
    .filter((g) => g.amount)
    .sort((a, b) => b.amount - a.amount);
  let start = 0;
  const arcs = active
    .map(({ pct, i }) => {
      const line = `<circle cx="100" cy="100" r="83" pathLength="100" stroke="${colors[i]}" stroke-width="22"
      stroke-dasharray="${active.length === 1 ? 100 : Math.max(0, pct - 1.2)} 100" stroke-dashoffset="${-start}" />`;
      start += pct;
      return line;
    })
    .join("");
  return `<section class="panel split">
    <div class="headline"><h2>渠道销售额</h2><span>${active.length} 个渠道</span></div>
    <div class="breakdown">
      <div class="donut">
        <svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><g transform="rotate(-90 100 100)">${arcs}</g></svg>
        <span>${active[0].title}<b>${active[0].pct.toFixed(1)}%</b></span>
      </div>
      <div class="by-channel">${active
        .map(({ title, i, amount, pct }) =>
          btn(
            "channel",
            i,
            `<i style="background:${colors[i]}"></i>${title}<span>${pct.toFixed(1)}%</span><b>${cash(amount)}</b>${Scene.icon("caret-right", 14)}`,
          ),
        )
        .join("")}
      </div>
    </div></section>`;
}
const stageColors = [colors[2], colors[1], colors[0]];
function distribution(groups,byChannel,total) {
  return `<div class="mix" aria-hidden="true">${groups.map((g) => `<i style="flex:${g.value};--tone:${g.color}"></i>`).join("")}</div>
    <div class="mix-key">${groups.map((g) => btn(byChannel ? "channel" : "stage", g.i, `<span><i style="background:${g.color}"></i>${g.label}</span><b>${cash(g.value)}</b>`, name(g.label + " " + ((g.value * 100) / total).toFixed(1) + "% · 查看订单"))).join("")}</div>`;
}
function overview(rows) {
  const total = sum(rows),
    prior = sum(filtered(state.days));
  const delta = total - prior;
  // Preserve the revenue mix when filtering to just one source.
  const byChannel = hasChannels && state.channel === -1;
  const groups = (byChannel ? channels : stages)
    .map((label, i) => ({
      label,
      i,
      value: sum(rows.filter((o) => o[byChannel ? "channel" : "stage"] === i)),
      color: (byChannel ? colors : stageColors)[i],
    }))
    .filter((g) => g.value)
    .sort((a, b) => b.value - a.value);
  if (modern) {
    const amountCard = cards.revenue(total,prior);
    return `<div class="sales-board">
      ${amountCard}
      ${chart(rows, distribution(groups,byChannel,total))}
      ${queue(rows)}
    </div>`;
  }
  return `<section class="panel overview">
    <div class="headline"><h2>实付总额</h2>${btn("view", 2, more("查看订单"))}</div>
    <div class="turnover"><strong>${cash(total)}<span>.00</span></strong>
      <em class="${delta < 0 ? "neg" : ""}">${delta < 0 ? Scene.icon("trend-down", 17, "bold") : Scene.icon("trend-up", 17, "bold")}${Math.abs((100 * delta) / prior).toFixed(1)}%</em>

    </div>
    <div class="delta">较上期${delta < 0 ? "减少" : "增加"} <b>${cash(Math.abs(delta))}</b><span>上期 ${cash(prior)}</span></div>
    ${distribution(groups,byChannel,total)}
  </section>`;
}
function queue(rows) {
  const done = rows.filter((o) => o.stage === 2).length;
  const pct = (100 * done) / rows.length;
  return `<section class="panel queue"><div class="headline"><h2>履约进度</h2>${btn("view", 3, more("按小时查看"))}</div>
  ${integrated ? ui("ui-progress", {region:"progress",used:done,total:rows.length,unit:"单"}) :
    `<div class="completion"><strong>${pct.toFixed(1)}%</strong><span>已完成 ${done} / ${rows.length} 单</span></div>
  <div class="meter" style="--share:${pct}%"></div>`}
    ${stages
      .map((stage, i) => {
        const group = rows.filter((o) => o.stage === i);
        return btn(
          "stage",
          i,
          `<i style="background:${stageColors[i]}"></i>${stage}<b>${group.length} 单</b><span>${cash(sum(group))}</span>${Scene.icon("caret-right", 14)}`,
        );
      })
      .join("")}</section>`;
}

function matrix(rows) {
  let first = true;
  const hours = Array.from({ length: 17 }, (_, i) => pad(i + 7));
  const tiles = hours
    .map((hour) => {
      const bucket = rows
        .filter((o) => o.time.slice(0, 2) === hour)
        .sort((a, b) => b.stage - a.stage);
      return `<div class="bucket" data-counts="${stages.map((_, i) => bucket.filter((o) => o.stage === i).length).join(",")}" data-hour="${hour}:00 – ${pad(+hour + 1)}:00 · ${bucket.length} 单"><small>${bucket.length}</small><div>${bucket
        .map((o) => {
          const label = `#${o.id} · ${short(o.d)} ${o.time} · ${cash(o.amount)} · ${stages[o.stage]}`;
          const tile = btn(
            "order",
            o.id,
            "",
            `class="order-dot" tabindex="${first ? 0 : -1}" style="--tone:${stageColors[o.stage]}" aria-label="${label}"`,
          );
          first = false;
          return tile;
        })
        .join("")}</div><span>${hour}:00</span></div>`;
    })
    .join("");
  const counts = stages.map((_, i) => rows.filter((o) => o.stage === i).length);
  const prior = filtered(state.days).length,
    delta = ((rows.length - prior) * 100) / prior;
  const hourly = modern ? cards.byHour(rows) : "";
  return `<section class="panel heatmap">
    <div class="matrix-summary">
      <div><span>期内付款订单</span><strong>${count(rows.length)} <small>单</small></strong>
      <span class="period-change">较上期 <b class="${delta < 0 ? "neg" : ""}">${delta > 0 ? "+" : ""}${delta.toFixed(1)}%</b></span></div>
      ${hourly}<div class="matrix-metrics"><div><span>完成率</span><b>${((counts[2] * 100) / rows.length).toFixed(1)}%</b></div>
      ${[2, 1, 0].map((i) => btn("stage", i, `<span>${stages[i]}${Scene.icon("arrow-up-right", 12)}</span><b style="color:${stageColors[i]}">${counts[i]}</b>`)).join("")}</div>
    </div>
    <div class="matrix-chart" data-region="matrix">
      <div class="headline"><h2>付款时段与履约状态</h2><span>北京时间 · 每格 1 单</span></div>
      <div class="dot-key">${stages.map((s, i) => `<span><i style="background:${stageColors[i]}"></i>${s}</span>`).join("")}</div>
      <div class="hour-scroll" role="group" aria-label="订单明细，方向键切换订单，回车查看"><div class="hour-columns">${tiles}</div></div>
    </div>
  </section>`;
}
const tooltip = $(".cell-info");
document.body.append(tooltip);
function hideTip() {
  tooltip.hidden = true;
}
function showTip(event) {
  const cell = event.target.closest(".order-dot");
  if (!cell) return;
  const { hour, counts } = cell.closest(".bucket").dataset;
  const status = counts
    .split(",")
    .map(
      (n, i) =>
        `<span><i style="background:${stageColors[i]}"></i>${stages[i]} <strong>${n}</strong></span>`,
    )
    .join("");
  tooltip.innerHTML = `<b>${hour}</b><div class="cell-status">${status}</div><span>${esc(cell.getAttribute("aria-label"))}</span>`;
  tooltip.hidden = false;
  const box = cell.getBoundingClientRect(),
    width = tooltip.offsetWidth,
    height = tooltip.offsetHeight;
  tooltip.style.left =
    Math.max(8, Math.min(innerWidth - width - 8, box.x + box.width / 2 - width / 2)) + "px";
  tooltip.style.top = (box.top > height + 20 ? box.top - height - 9 : box.bottom + 9) + "px";
}
root.addEventListener("pointerover", showTip);
root.addEventListener("pointerout", hideTip);
root.addEventListener("focusin", showTip);
root.addEventListener("focusout", hideTip);
function repositionTip() {
  hideTip();
  if (state.view !== 3 || document.querySelector("dialog[open]")) return;
  const target = $(".order-dot:hover") || $(".order-dot:focus-visible");
  if (!target) return;
  const box = target.getBoundingClientRect();
  if (document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === target)
    showTip({ target });
}
window.addEventListener("resize", repositionTip);
window.addEventListener("scroll", repositionTip, true);
root.addEventListener("pointermove", (e) => {
  if (tooltip.hidden) showTip(e);
});

function table(rows, brief) {
  if (integrated) return ui("ui-table", {
    region:"table", rows, brief, label:state.view===3?"待发货订单":brief?"最新订单":"订单列表",
    empty:"没有匹配的订单", emptyAction:{action:"reset", label:"清除订单筛选"},
    columns:[
      {label:"订单号", action:"order", text:o=>"#"+o.id},
      ...(hasProducts ? [{label:"商品", className:"sku-cell", headerClass:"",
        renderHTML:o=>`<span class="sku">${picture(o.product)}${esc(products[o.product][0])}<small>×${o.qty}</small></span>`}] : []),
      {label:"买家", className:"buyer-cell", key:"buyer"},
      ...(hasChannels ? [{label:"渠道", className:"channel-cell", text:o=>channels[o.channel]}] : []),
      {label:"付款时间", text:o=>short(o.d)+" "+o.time},
      {label:"实付金额", text:o=>cash(o.amount)},
      {label:"订单状态", renderHTML:status},
      {label:state.view===3?"操作":"", ariaLabel:"查看订单",
       renderHTML:o=>state.view===3?btn("order",o.id,readOnly?"查看":"去发货",'class="dispatch"'):Scene.icon("caret-right",15)}
    ]
  });

  if (!rows.length)
    return `<div class="no-orders"><h2>没有匹配的订单</h2>${btn("reset", 0, "清除订单筛选", 'class="lime"')}</div>`;
  const entries = brief ? rows.slice(0, 6) : rows;
  const lines = entries
    .map(
      (o) =>
        `<tr data-id="${o.id}"><td>${btn("order", o.id, "#" + o.id)}</td>
      ${hasProducts ? `<td class="sku-cell"><span class="sku">${picture(o.product)}${products[o.product][0]}<small>×${o.qty}</small></span></td>` : ""}
      <td class="buyer-cell">${o.buyer}</td>${hasChannels ? `<td class="channel-cell">${channels[o.channel]}</td>` : ""}<td>${short(o.d)} ${o.time}</td>
      <td>${cash(o.amount)}</td><td>${status(o)}</td><td>${state.view === 3 ? btn("order", o.id, readOnly ? "查看" : "去发货", 'class="dispatch"') : Scene.icon("caret-right", 15)}</td></tr>`,
    )
    .join("");
  return `<table aria-label="${state.view === 3 ? "待发货订单" : brief ? "最新订单" : "订单列表"}"><thead><tr>
    <th>订单号</th>${hasProducts ? "<th>商品</th>" : ""}<th class="buyer-cell">买家</th>${hasChannels ? '<th class="channel-cell">渠道</th>' : ""}<th>付款时间</th><th>实付金额</th><th>订单状态</th><th aria-label="查看订单">${state.view === 3 ? "操作" : ""}</th>
    </tr></thead><tbody>${lines}</tbody></table>`;
}
function orders() {
  const searchLabel = hasProducts ? "订单号、商品或买家" : "订单号或买家";
  const summary = modern && hasChannels && state.channel === -1
    ? cards.channels(id => {
        state.channel = Number(id);
        render();
        $("#channel").focus({preventScroll:true});
      }) : "";
  return `${summary}<section class="panel orders">
    ${integrated ? ui("ui-filters", {
      region:"filters",
      search:{region:"search", id:"query", label:searchLabel, value:state.search},
      select:{region:"stage", id:"stage", label:"订单状态", all:"全部状态", choices:stages, value:state.stage},
      chips:[
        ...(state.day>=0?[{value:"day",label:short(state.day),ariaLabel:"移除日期筛选"}]:[]),
        ...(state.product>=0?[{value:"product",label:products[state.product][0],ariaLabel:"移除商品筛选"}]:[])
      ]
    }) : `<div class="order-filters">
      <label>${Scene.icon("magnifying-glass", 17)}<input type="search" id="query" aria-label="${searchLabel}" placeholder="搜索${searchLabel}" value="${esc(state.search)}"></label>
      ${chooser("stage", "订单状态", "全部状态", stages)}
      ${state.day >= 0 ? btn("clear", "day", short(state.day) + Scene.icon("x", 14), name("移除日期筛选")) : ""}
      ${state.product >= 0 ? btn("clear", "product", products[state.product][0] + Scene.icon("x", 14), name("移除商品筛选")) : ""}
      ${btn("reset", 0, "重置")}
    </div>`}
    <div id="results"></div><div id="order-pages" data-region="pagination"></div>
  </section>`;
}
function refreshTable() {
  const list = matches();
  if (modern && hasChannels && state.channel < 0) cards.filterChannels(list, matches(state.days));
  $('[data-shop="export"]').disabled = list.length === 0;
  const {items} = orderPages.read($("#order-pages"), list, JSON.stringify([
    state.days, state.channel, state.stage, state.search, state.product, state.day
  ]));
  $("#results").innerHTML =
    `<div class="summary" role="status">${list.length} 单　销售额 <b>${cash(sum(list))}</b></div>${table(items, false)}`;
}
function dashboard(list, showSplit) {
  const recent = `<section class="panel recent"><div class="headline"><h2>最新订单</h2>${btn("view",2,more("全部订单"))}</div>${table(list,true)}</section>`;
  const split = showSplit ? channelSplit() : "";
  const ranked = hasProducts ? ranking(list) : "";
  if (!modern) return `<div class="dashboard${showSplit ? "" : " no-split"}">${overview(list)}${queue(list)}${chart(list)}${ranked}${recent}${split}</div>`;
  return `<div class="workbench">${overview(list)}${ranked}
    <div class="details-row${showSplit ? "" : " single"}">${split}${recent}</div>
  </div>`;
}

const pageIds = ["overview", "products", "orders", "fulfillment"];
function render() {
  // WebKit can reset the viewport while replacing the dashboard on touch.
  const top = window.scrollY;
  root.dataset.layout = modern ? "new" : "original";
  root.dataset.shopEdition = edition;
  orderPages.destroy();
  hideTip();
  const list = filtered();
  Admin.sync(pageIds[state.view], { fulfillment: list.filter((o) => o.stage === 0).length });
  const pending = list.filter((o) => o.stage === 0);
  // A single channel cannot provide a breakdown. Give its latest orders the full row.
  const showSplit = hasChannels && state.channel < 0;
  $("#shop").innerHTML =
    controls() +
    (state.view === 2
      ? orders()
      : state.view === 1
        ? ranking(list, true)
        : state.view === 3
          ? `<div class="operations">${matrix(list)}
      <section class="panel orders dispatch-list"><div class="headline"><h2>待发货订单 · ${pending.length}${pending.length > 6 ? '<small class="rank-guide">最近 6 单</small>' : ""}</h2>${btn("stage", 0, more("全部待发货"))}</div>
      ${pending.length ? table(pending, true) : "<p>当前范围内没有待发货订单</p>"}</section></div>`
          : dashboard(list, showSplit));
  cards.commit(root);
  if (state.view === 2) refreshTable();
  if (top && window.scrollY !== top) window.scrollTo({ top, behavior: "instant" });
}
function switchView(view, filters = {}) {
  resetOrders();
  Object.assign(state, { view }, filters);
  render();
  window.scrollTo(0, 0);
  $("h1").focus({ preventScroll: true });
}
let receipt = $("#receipt");
function modal(title, detail) {
  delete receipt.dataset.orbitItem;
  delete receipt.dataset.region;
  receipt.innerHTML = `<div class="headline"><h2 id="receipt-title">${title}</h2>${btn("close", 0, Scene.icon("x", 18), name("关闭"))}</div>${detail}`;
  if (!receipt.open) receipt.showModal();
}
function inspect(o) {
  const [sku, label, color, price] = products[o.product] || [];
  if (integrated) {
    receipt.outerHTML = ui("ui-detail", {
      region:"detail", title:"#"+o.id, titleStatus:hasProducts?null:badge(o),
      item:hasProducts?{pictureHTML:()=>picture(o.product),name:sku,description:label+" · "+color,status:badge(o)}:null,
      fields:[
        ["买家",o.buyer], ...(hasChannels?[["销售渠道",channels[o.channel]]]:[]),
        ["付款时间",date(o.d)+" "+o.time],
        ...(hasProducts?[["单价 × 数量",cash(price)+" × "+o.qty]]:[]),
        ["实付金额",cash(o.amount)]
      ],
      readOnly, note:readOnly?"演示订单 · 只读，当前无法更改订单状态。":"演示订单 · 操作仅在当前页面生效，刷新后还原。",
      primary:o.stage<2?{action:"advance",value:o.id,label:o.stage===0?"确认发货":"标记已完成"}:null
    });
    receipt = $("#receipt");
    receipt.showModal();
    return;
  }
  modal(
    "#" + o.id + (hasProducts ? "" : " " + status(o)),
    `${hasProducts ? `<div class="order-item">${picture(o.product)}<div><b>${sku}</b><small>${label} · ${color}</small></div>${status(o)}</div>` : ""}
    <dl>${[
      ["买家", o.buyer],
      ...(hasChannels ? [["销售渠道", channels[o.channel]]] : []),
      ["付款时间", date(o.d) + " " + o.time],
      ...(hasProducts ? [["单价 × 数量", cash(price) + " × " + o.qty]] : []),
      ["实付金额", cash(o.amount)],
    ]
      .map(([key, v]) => `<div><dt>${key}</dt><dd>${v}</dd></div>`)
      .join("")}</dl>
    <p>${readOnly ? "演示订单 · 只读，当前无法更改订单状态。" : "演示订单 · 操作仅在当前页面生效，刷新后还原。"}</p>
    ${!readOnly && o.stage < 2 ? btn("advance", o.id, o.stage === 0 ? "确认发货" : "标记已完成", 'class="lime"') : ""}`,
  );
}
let timeout;
function clearFeedback() {
  clearTimeout(timeout);
  $("#feedback").outerHTML = '<div id="feedback" role="status"></div>';
}
function notify(text) {
  clearTimeout(timeout);
  if (integrated) $("#feedback").outerHTML = ui("ui-feedback",{region:"feedback",text});
  else $("#feedback").textContent = text;
  timeout = setTimeout(clearFeedback, 3400);
}
function listComponents() {
  const ids = new Map();
  for (const el of root.querySelectorAll("[data-orbit-item]")) {
    if (!el.getClientRects().length) continue;
    const id = el.dataset.orbitItem;
    ids.set(id,(ids.get(id)||0)+1);
  }
  const rows = Array.from(ids,([id,n])=>{
    const label = catalog.find(item=>item.id===id)?.name || id;
    return `<div><dt>${esc(label)}${n>1?" × "+n:""}</dt><dd>${esc(id)}</dd></div>`;
  }).join("");
  modal("组件清单", `<p>${editions[edition]} · ${views[state.view]} · 当前可见 ${ids.size} 种独立组件</p>
    ${rows?`<dl class="usage">${rows}</dl>`:""}
    <p>按组件编号去重，重复出现的实例合并显示。仅统计当前界面，未打开的详情与未触发的提示不计入。${state.view===3?"履约矩阵每格对应一笔订单，保留专用交互。":""}</p>`);
}
function exportCSV() {
  const list = state.view === 2 ? matches() : filtered();
  const rows = [
    [
      "订单号",
      "付款时间（北京时间）",
      ...(hasChannels ? ["渠道"] : []),
      ...(hasProducts ? ["商品", "数量"] : []),
      "买家",
      "实付金额（元）",
      "状态",
    ],
    ...list.map((o) => [
      o.id,
      date(o.d) + " " + o.time,
      ...(hasChannels ? [channels[o.channel]] : []),
      ...(hasProducts ? [products[o.product][0], o.qty] : []),
      o.buyer,
      o.amount,
      stages[o.stage],
    ]),
  ];
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + rows.map((row) => row.join(",")).join("\r\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "SONO-演示订单-" + date(60 - state.days) + "-至-" + date(59) + ".csv";
  a.click();
  Admin.record("导出订单", list.length + " 单 · " + cash(sum(list)), "export");
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  notify("已生成 CSV · " + list.length + " 单 · " + cash(sum(list)));
}
function resetOrders() {
  orderPages.reset();
  Object.assign(state, { day: -1, product: -1, stage: -1, search: "" });
}
function focusFirst() {
  ($("#results [data-shop=order]") || $("#query") || $("h1")).focus();
}
// Keep browser back/forward consistent with links to a specific layout.
window.addEventListener("popstate", () => {
  if (location.protocol === "file:") return;
  const next = currentEdition();
  if (next !== edition) changeEdition(next);
});
root.addEventListener("click", (event) => {
  const chosen = event.target.closest("[data-edition]")?.dataset.edition;
  if (chosen) {
    if (edition === chosen) return;
    if (location.protocol !== "file:") {
      const url = new URL(location.href);
      url.searchParams.set("edition", chosen);
      history.replaceState(history.state, "", url);
    }
    changeEdition(chosen);
    $(`[data-edition="${edition}"]`).focus({preventScroll:true});
    return;
  }
  const target =
    event.target.closest("[data-shop]") ||
    event.target.closest("tr[data-id]")?.querySelector("button");
  if (!target) return;
  const { shop: action, value } = target.dataset;
  const n = Number(value);
  const selector = `[data-shop="${action}"][data-value="${value}"]`;
  if (action === "reuse") return listComponents();
  if (action === "about")
    return modal(
      "演示数据与指标说明",
      `
    <p>SONO 音频商店使用模拟订单，数据截止 2026 年 11 月 30 日，北京时间按自然日统计。${readOnly ? "当前订单为只读。" : "刷新后还原订单状态。"}</p>
    <p>按付款日期汇总实付金额，币种为人民币。${hasProducts ? "每单含一种商品，数量为 1 或 2 件，" : ""}样本无退款。平均订单金额为销售额除以订单数。</p>
    <p>上期为紧邻本期之前的同等天数。图中按相对天数对齐，点选日期可查看本期订单。${hasChannels ? "渠道和周期" : "周期"}适用于整个店铺。导出范围为当前筛选的所有订单，包含其他分页。</p>`,
    );
  if (action === "close") return receipt.close();
  if (action === "export") return exportCSV();
  if (action === "order") {
    hideTip();
    target.focus({ preventScroll: true });
    return inspect(db.find((o) => o.id === value));
  }
  if (action === "advance") {
    if (readOnly) return;
    const o = db.find((o) => o.id === value);
    if (!o || o.stage >= 2 || !receipt.open) return;
    o.stage++;
    Admin.record(
      o.stage === 1 ? "确认发货" : "标记已完成",
      "#" + o.id + " · " + o.buyer + " · " + cash(o.amount),
    );
    receipt.close();
    render();
    const anchor = $(`[data-value="${value}"]`);
    if (anchor) anchor.focus({ preventScroll: true });
    else focusFirst();
    return notify("#" + value + " · " + stages[o.stage]);
  }
  if (["day", "channel", "product", "stage", "view"].includes(action)) {
    if (!hasChannels && action === "channel") return;
    if (!hasProducts && (action === "product" || (action === "view" && n === 1))) return;
    switchView(action === "view" ? n : 2, action === "view" ? {} : { [action]: n });
    return;
  }
  if (action === "reset") resetOrders();
  if (action === "clear") {
    state[value] = -1;
  }
  if (action === "days") {
    state.days = n;
    state.day = -1;
  }
  if (action === "sort" || action === "metric") state[action] = n;
  if (action === "compare") state.compare = !state.compare;
  if (action === "bars") state.bars = Boolean(n);
  render();
  ($(selector) || $("#query")).focus({ preventScroll: true });
});
root.addEventListener("change", (e) => {
  const id = e.target.id;
  if (!["stage", "channel"].includes(id)) return;
  state[id] = Number(e.target.value);
  render();
  $("#" + id).focus({ preventScroll: true });
});
root.addEventListener("input", (e) => {
  if (e.target.id !== "query") return;
  state.search = e.target.value;
  refreshTable();
});
root.addEventListener("keydown", (e) => {
  if (e.target.matches(".order-dot")) {
    if (e.key === "Escape") return hideTip();
    const dots = [...root.querySelectorAll(".order-dot")];
    const pos = dots.indexOf(e.target);
    const next = {
      ArrowLeft: pos - 1,
      ArrowRight: pos + 1,
      ArrowUp: pos + 4,
      ArrowDown: pos - 4,
      End: dots.length - 1,
      Home: 0,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    if (dots[next]) {
      e.target.tabIndex = -1;
      dots[next].tabIndex = 0;
      dots[next].focus();
    }
    return;
  }
  if (
    !e.target.matches("[data-shop=day]") ||
    !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
  )
    return;
  e.preventDefault();
  const group = e.target.parentElement;
  const dest = {
    ArrowLeft: e.target.previousElementSibling,
    ArrowRight: e.target.nextElementSibling,
    Home: group.firstElementChild,
    End: group.lastElementChild,
  }[e.key];
  if (dest) {
    e.target.tabIndex = -1;
    dest.tabIndex = 0;
    dest.focus();
  }
});
render();
Admin.mount({
  mountPager,
  pages: views
    .map((label, i) => ({
      id: pageIds[i],
      count: i === 3 ? filtered().filter(o => o.stage === 0).length : undefined,
      label,
      icon: ["squares-four", "package", "receipt", "truck"][i],
      group: i < 2 ? "经营分析" : "交易管理",
    }))
    .filter((p) => hasProducts || p.id !== "products"),
  active: pageIds[state.view],
  onNavigate(id) {
    const i = pageIds.indexOf(id);
    if (i >= 0 && (i !== 1 || hasProducts)) switchView(i);
  },
  search(query) {
    const q = query.trim().toLowerCase();
    return db
      .filter((o) => o.d >= 30)
      .filter((o) =>
        ["#" + o.id, o.buyer, hasProducts ? products[o.product][0] : ""].some((v) =>
          v.toLowerCase().includes(q),
        ),
      )
      .map((o) => ({
        label: "#" + o.id + " · " + o.buyer,
        detail: [short(o.d), cash(o.amount), stages[o.stage]].join(" · "),
        icon: "receipt",
        run() {
          switchView(2, {
            search: o.id,
            days: 60 - o.d > state.days ? 30 : state.days,
            channel: state.channel === o.channel ? state.channel : -1,
          });
          $("[data-shop=order]").focus();
          inspect(o);
        },
      }));
  },
});
