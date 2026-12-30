// Storefront originals. The host supplies icons, escaping and the delegated button contract.
const number = n => n.toLocaleString("zh-CN");
const cash = n => "¥" + n.toLocaleString("zh-CN", {
  minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
  maximumFractionDigits: 2,
});
const valid = n => Number.isFinite(n) && n >= 0;
const pressed = on => `aria-pressed="${!!on}"`;
const keyed = item => item?.id != null && item.id !== "";
const priorColor = "var(--compare, var(--lilac, #b0a1ff))";
const seriesColors = ["var(--accent)", priorColor, "var(--chart-3, var(--orange))"];
// The same validated colour is used for a segment and its legend key.
function colorToken(value) {
  if (typeof value === "string" &&
      /^(?:#[a-f\d]{3,8}|[a-z]+|var\(--[\w-]+\)|(?:rgba?|hsla?)\([\d.,% /+-]+\))$/i.test(value))
    return value;
}
const tone = (value, i) => colorToken(value) ?? seriesColors[i] ?? `var(--chart-${i+1}, hsl(${i*137.5} 62% 56%))`;
const empty = (p, esc) => `<p role="status">${esc(p.emptyLabel ?? "暂无数据")}</p>`;
const more = (label, view, {button, esc, icon}) =>
  label ? button("view", view, esc(label) + " " + icon("arrow-up-right", 16)) : "";

let serial = 0;
// Only a committed selection owns this readout. Keep it separate from the
// hover tooltip, and never substitute the range total for an absent reading.
function selectedPoint(p, i, esc) {
  if(i < 0) return "";
  const m = p.metrics[p.index] ?? p.metrics[0], day = p.days[i];
  const amount = v => valid(v) ? esc((m.format || number)(v)) : "—";
  const pair = (label, value) => `<span>${esc(label)} <strong>${amount(value)}</strong></span>`;
  const compare = p.compare !== false && m.previous?.length === p.days.length && m.previous.some(valid);
  return pair(day.label, m.values?.[i]) +
    (compare ? pair(day.previousLabel || p.labels?.previous || "上期", m.previous[i]) : "");
}
function chart(p, ui) {
  const {esc, icon, button} = ui;
  const {days = [], metrics = [], bars = false, labels = {}, title = "销售趋势"} = p;
  const index = metrics[p.index] ? Number(p.index) : 0;
  const metric = metrics[index];
  const n = days.length;
  const heading = p.showTitle === false ? "" :
    `<div class="headline trend-title"><h2>${esc(title)}</h2>${more(p.moreLabel, 2, ui)}</div>`;
  const overrides = ["accent", "compare"].map((key, i) => {
    const value = colorToken(p.colors?.[i]);
    return value && value !== `var(--${key})` ? `--${key}:${value}` : "";
  }).filter(Boolean);
  const colors = overrides.length ? ` style="${overrides.join(";")}"` : "";
  const start = selection => `<section class="panel trend" aria-label="${esc(title)}"${colors}${selection}>${heading}`;
  if (!metric || !n || !days.every(keyed)) return start("") + empty(p, esc) + "</section>";
  const keys = days.map(d => String(d.id));
  if (new Set(keys).size !== n) throw TypeError("趋势时间点需要唯一且稳定的键");

  const sample = value => valid(value) ? value : null;
  const now = days.map((_, i) => sample(metric.values?.[i]));
  const before = days.map((_, i) => sample(metric.previous?.[i]));
  const hasPrevious = m => m.previous?.length === n && m.previous.some(valid);
  const comparable = hasPrevious(metric);
  const compare = comparable && p.compare !== false;
  const format = (m, v) => valid(v) ? (m.format || number)(v) : "—";
  const indicators = metrics.map((m, i) => {
    const pct = m.delta;
    let change = "";
    if (p.compare !== false && hasPrevious(m) && Number.isFinite(pct)) {
      // The sign describes the movement. Only the metric owner knows if it is desirable.
      const effect = m.direction === "lower" ? -pct : m.direction === "neutral" ? 0 : pct;
      const tone = effect === 0 ? "neutral" : effect < 0 ? "neg" : "pos";
      const arrow = pct === 0 ? "" : icon(pct < 0 ? "trend-down" : "trend-up", 15, "bold");
      const direction = pct === 0 ? "持平" : pct < 0 ? "下降" : "上升";
      const text = Math.abs(pct).toFixed(1) + "%";
      change = `<em class="${tone}" aria-label="${direction} ${text}">${arrow}${text}</em>`;
    }
    const summary = typeof m.value === "string" ? m.value : format(m, m.value);
    if (metrics.length === 1) return `<span>${esc(m.title)}</span><strong>${esc(summary)}</strong>${change}`;
    return button("metric", i, `<span>${esc(m.title)}${change}</span><strong>${esc(summary)}</strong>`, pressed(index === i));
  }).join("");
  // The source app uses three columns. Standalone charts size by their own
  // container and can reflow a four-indicator series to two balanced rows.
  const columns = ` style="--measure-count:${metrics.length > 4 ? (metrics.length % 3 === 0 ? 3 : 2) : metrics.length}"`;
  const own = ["top","bottom"].includes(p.selectedReadout);
  const measures = metrics.length === 1 && (own || p.selectedReadout === "host") ? "" :
    `<div class="measures"${metrics.length === 1 ? " data-single" : columns}>${indicators}</div>`;
  if (!now.some(valid)) return start("") + measures + empty(p, esc) + "</section>";
  // An omitted key retains the original last-day readout. Null means the whole
  // range. Never substitute another day for a key lost during filtering.
  const selected = p.selectedId === undefined ? n - 1 : p.selectedId === null ? -1 : keys.indexOf(String(p.selectedId));
  const selection = selected < 0 ? "" : ` data-o-selected-id="${esc(keys[selected])}"`;
  const summary = own ? `<output class="selected-point" data-side="${p.selectedReadout}" aria-live="polite">${selectedPoint(p, selected, esc)}</output>` : "";

  // Keep zero days on the baseline. Break both the line and its area at missing readings.
  const peak = Math.max(...now, ...(compare ? before : []));
  const factor = Math.max(1, Math.pow(10, Math.floor(Math.log10(peak / 4))));
  const step = Math.ceil(peak / 4 / factor) * factor || 1;
  const X = i => ((i + 0.5) * 1000) / n;
  const Y = y => 200 - (y / step) * 50;
  const path = (list, fill = false) => list.map((y, i) => {
    if (y === null) return "";
    const cmd = list[i - 1] == null
      ? fill ? `M${X(i)},200 L` : "M"
      : p.curve === "linear" ? "L" : `C${X(i - 0.55)},${Y(list[i - 1])} ${X(i - 0.45)},${Y(y)} `;
    return cmd + X(i) + "," + Y(y) + (fill && list[i + 1] == null ? ` L${X(i)},200Z` : "");
  }).join(" ");
  const glow = p.id != null && /^[\w-]+$/.test(p.id) ? "orbit-glow-" + p.id : "orbit-glow" + ++serial;
  const lines = bars
    ? now.map((v, i) => v === null ? "" :
        `<rect x="${X(i) - 300 / n}" y="${Y(v)}" width="${600 / n}" height="${200 - Y(v)}" rx="3" fill="var(--accent)"/>`).join("")
    : (p.area === false ? "" : `<linearGradient id="${glow}" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".32"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient>
       <path d="${path(now, true)}" fill="url(#${glow})"/>`) + `<path d="${path(now)}" stroke="var(--accent)" stroke-width="2.6" vector-effect="non-scaling-stroke"/>`;
  const prior = compare
    ? `<path d="${path(before)}" stroke="${priorColor}" stroke-dasharray="5 5" stroke-width="2" vector-effect="non-scaling-stroke"/>`
    : "";
  const ticks = Array.from({length: 5}, (_, i) =>
    `<div style="top:${i * 25}%"><span>${number((4 - i) * step)}</span></div>`).join("");
  const points = now.map((v, i) => {
    const day = days[i];
    const label = esc(day.label);
    const value = esc(format(metric, v));
    const prevLabel = esc(day.previousLabel ?? "");
    const prev = compare ? esc(format(metric, before[i])) : "";
    const detail = label + " " + value + (compare ? `，${esc(labels.previous ?? "上期")} ${prevLabel} ${prev}` : "");
    const tip = `<span class="day-tip"><b><time>${label}</time> ${value}</b>${compare ? `<span><time>${prevLabel}</time> ${prev}</span>` : ""}</span>`;
    return button("day", day.id, (v === null ? "" : `<i style="top:${Y(v) / 2}%"></i>`) + tip,
      `aria-label="${detail}，${esc(labels.point ?? "查看当日订单")}" tabindex="${i === (selected < 0 ? n - 1 : selected) ? 0 : -1}"${i === selected ? ' aria-current="true"' : ""}`);
  }).join("");
  const datelines = days.map((d, i) =>
    (i % Math.max(1, Math.floor(n / 6)) === 0 && i < n - 1 - Math.floor(n / 12)) || i === n - 1
      ? `<span style="left:${X(i) / 10}%">${esc(d.label)}</span>` : "").join("");
  const toolbar = p.showToolbar !== false;
  const current = p.showLegend === false ? "" : `<span class="series">${esc(labels.current ?? "本期")}</span>`;
  const previous = !comparable ? "" : toolbar
    ? button("compare", 0, esc(labels.compare ?? "对比上期"), `class="series" ${pressed(compare)}`)
    : compare && current ? `<span class="series prior">${esc(labels.previous ?? "上期")}</span>` : "";
  const modes = !toolbar ? "" : ui.render("ui-segment", {
    action: "bars", label: labels.mode ?? "图表类型", value: bars ? 1 : 0, region: "chart-mode",
    items: [
      {value: 0, label: labels.line ?? "折线图", icon: "chart-line-up"},
      {value: 1, label: labels.bars ?? "柱状图", icon: "chart-bar"},
    ],
  });
  const plotLabel = labels.plot ?? `${metric.plotTitle ?? metric.title}趋势，方向键切换日期，回车查看订单`;
  const mix = typeof p.contribution === "function" ? p.contribution() : "";
  const tools = current + previous + modes;
  return `${start(selection)}${measures}${p.selectedReadout === "top" ? summary : ""}
    ${tools ? `<div class="plot-head">${tools}</div>` : ""}
    <div class="plot" role="group" aria-label="${esc(plotLabel)}">
      <div class="ticks">${ticks}</div>
      <svg aria-hidden="true" viewBox="0 0 1000 200" fill="none" preserveAspectRatio="none">${lines}${prior}</svg>
      <div class="datelines">${datelines}</div><div class="points">${points}</div>
    </div>
    ${p.selectedReadout === "bottom" ? summary : ""}${mix ? `<div class="contribution">${mix}</div>` : ""}
  </section>`;
}

function donut(p, {esc, button, icon}) {
  const {title = "渠道销售额", items = [], format = cash} = p;
  const active = items.map((item, i) => ({...item, color: tone(item.color, i)}))
    .filter(item => keyed(item) && valid(item.value) && item.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = active.reduce((sum, item) => sum + item.value, 0);
  const count = esc(p.countLabel ?? active.length + " 个渠道");
  const header = `<section class="panel split"><div class="headline"><h2>${esc(title)}</h2><span>${count}</span></div>`;
  if (!total) return header + empty(p, esc) + "</section>";
  let start = 0;
  const arcs = active.map(item => {
    const pct = item.value / total * 100;
    item.percent = pct.toFixed(1) + "%";
    const gap = active.length === 1 ? 0 : Math.min(1.2, pct / 2);
    const line = `<circle cx="100" cy="100" r="83" pathLength="100" stroke="${item.color}" stroke-width="22"
      stroke-dasharray="${pct - gap} 100" stroke-dashoffset="${-start}" />`;
    start += pct;
    return line;
  }).join("");
  const rows = active.map(item => button("channel", item.id,
    `<i style="background:${item.color}"></i>${esc(item.label)}<span>${item.percent}</span><b>${esc(format(item.value))}</b>${icon("caret-right", 14)}`)).join("");
  return `${header}
    <div class="breakdown">
      <div class="donut">
        <svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><g transform="rotate(-90 100 100)">${arcs}</g></svg>
        <span>${esc(active[0].label)}<b>${active[0].percent}</b></span>
      </div>
      <div class="by-channel">${rows}</div>
    </div></section>`;
}

function progress(p, {esc}) {
  const {used, total, label = "已完成", unit = "单", precision = 1} = p;
  const pct = valid(used) && valid(total) && total > 0 ? (100 * used) / total : null;
  const details = [label, valid(used) ? used : "—", "/", valid(total) ? total : "—", unit]
    .filter(s => s !== "").join(" ");
  const display = pct === null ? "—" : pct.toFixed(Math.max(0, Math.min(20, precision))) + "%";
  const readout = `<div class="completion"><strong>${display}</strong><span>${esc(details)}</span></div>`;
  if (pct === null) return readout;
  const share = Math.min(100, pct);
  return readout + `<div class="meter" role="progressbar" aria-label="${esc(label)}" aria-valuenow="${share}" aria-valuetext="${esc(details)}" style="--share:${share}%"></div>`;
}

function ranking(p, ui) {
  const {esc, icon, button} = ui;
  const {items = [], channels = [], colors = [], format = cash, compact, labels = {}} = p;
  const full = !compact && p.full !== false;
  const sort = p.sort === 1 ? 1 : 0;
  // A single measure owns its order, readout and denominator. The original
  // switchable commerce view keeps its two readings and labelled revenue mix.
  const metric = p.metric ?? (sort && (!full || !items.some(x=>valid(x?.amount)))
    ? {field:"qty",label:labels.qty ?? "销量",unit:labels.qtyUnit ?? "件"} : null);
  if (metric !== null && (typeof metric.field !== "string" || !metric.field.trim() ||
      typeof metric.label !== "string" || !metric.label.trim())) throw TypeError("排行指标需要字段和名称");
  const title = p.title ?? (metric ? metric.label + "排行" : full ? "商品排行" : "热销商品");
  const field = metric?.field ?? (sort ? "qty" : "amount");
  const measure = row => Object.hasOwn(row,field) && valid(row[field]) ? row[field] : null;
  const ranked = items.filter(keyed).sort((a, b) => (measure(b) ?? -1) - (measure(a) ?? -1));
  const panel = (compact ? "shelf panel" : "panel ranking" + (full ? " catalog" : "")) + (metric ? " measure-rank" : "");
  const start = `<section class="${panel}" aria-label="${esc(title)}">`;
  const heading = (guide = "", actions = "") => {
    const name = p.showTitle === false ? "" : `<h2>${esc(title)}${guide}</h2>`;
    return name || actions ? `<div class="headline">${name}${actions}</div>` : "";
  };
  if (!ranked.length) return start + heading() + empty(p, esc) + "</section>";
  const read = metric ? measure : item => item.amount;
  const sum = ranked.reduce((n, item) => n + (valid(read(item)) ? read(item) : 0), 0);
  const total = metric ? (metric.total === undefined ? sum : metric.total) : (p.total === undefined ? sum : p.total);
  // Don't infer a denominator from a partial/unknown series or from a rate.
  const showShare = p.showShare !== false && (!metric || (metric.additive !== false &&
    valid(total) && total > 0 && total + Math.abs(total) * 1e-12 >= sum &&
    (metric.total !== undefined || ranked.every(item=>valid(measure(item))))));
  const guide = full && labels.guide !== "" && (!metric || labels.guide) ? `<small class="rank-guide">${esc(labels.guide ?? "选择商品查看订单")}</small>` : "";
  const actions = !full ? more(p.moreLabel ?? (metric ? "" : "全部商品"), 1, ui) : metric || p.showSort === false ? "" : ui.render("ui-segment", {
    action: "sort", label: labels.sort ?? "商品排序", value: sort, region: "sort",
    items: [{value: 0, label: labels.amount ?? "销售额"}, {value: 1, label: labels.qty ?? "销量"}],
  });
  const header = start + heading(guide, actions);
  const mix = !metric && full && showShare && channels.length > 0 && ranked.every(item =>
    item.series?.length === channels.length && item.series.every(valid));
  const channelColors = channels.map((_, i) => tone(colors[i], i));
  const shareLabel = esc(metric ? metric.label+"占比" : labels.share ?? "销售额占比");
  const byChannel = series => {
    const peak = Math.max(...series);
    const best = peak ? `${esc(channels[series.indexOf(peak)])} ${esc(labels.top ?? "贡献最高")} · ${esc(format(peak))}`
      : esc(labels.noSales ?? "暂无销售");
    const segments = series.map((v, i) => v ? `<i style="background:${channelColors[i]};flex:${v}"></i>` : "").join("");
    return `<span class="channel-share"><span class="strip">${segments}</span><small>${best}</small></span>`;
  };
  const entries = ranked.map((item, i) => {
    const {id, qty, price, orders} = item;
    const primary = read(item);
    const sku = esc(item.sku ?? item.label);
    const label = esc(item.sku ? item.label ?? "" : "");
    const art = typeof p.picture === "function" ? p.picture(id) : "";
    const ordinal = String(i + 1).padStart(2, "0");
    const value = !valid(primary) ? "—" : metric
      ? esc((metric.format ?? number)(primary)) + (metric.unit ? " "+esc(metric.unit) : "")
      : esc(format(primary));
    const units = !metric && valid(qty) ? `${qty} ${esc(labels.qtyUnit ?? "件")}` : "";
    const follow = !!(p.followSort && sort && !metric && full);
    const quantity = follow ? `<small>${value}</small>` : units ? `<small>${units}</small>` : "";
    const share = showShare && valid(primary) && valid(total) && total > 0 ? 100 * (primary / total) : null;
    const width = Math.min(100, share ?? 0);
    const ratio = share === null ? "—" : share.toFixed(1) + "%";
    if (compact) {
      const name = [sku, label, value, units, showShare && `${shareLabel} ${ratio}`, esc(labels.open ?? (metric ? "查看明细" : "查看订单"))].filter(Boolean).join(" · ");
      const track = showShare ? `<span class="sku-track" aria-hidden="true"><i style="width:${width}%"></i></span>` : "";
      return button("product", id,
        `<span class="sku-top">${art}<span><b>${sku}</b><small>${label}</small></span>
          <span class="rank">${ordinal}</span></span>
         <span class="sku-stat"><strong>${value}</strong>${quantity}${metric && showShare ? `<small>${shareLabel} ${ratio}</small>` : ""}</span>${track}`,
        `aria-label="${name}" title="${name}"`);
    }
    const color = full && item.color ? `<span> · ${esc(item.color)}</span>` : "";
    const unit = !metric && full && valid(price) ? `<span class="unit">${esc(labels.price ?? "单价")} ${esc(format(price))}</span>` : "";
    const strip = !full || !showShare ? "" : mix ? byChannel(item.series) :
      `<span class="product-share"><span class="strip"><i style="width:${width}%;background:var(--accent)"></i></span>
         <small>${shareLabel} ${ratio}</small></span>`;
    const count = !metric && full && valid(orders) ? `<span class="units">${orders} ${esc(labels.orderUnit ?? "单")}</span>` : "";
    return button("product", id,
      `<span class="ordinal">${ordinal}</span>${art}
        <span class="pname"><b>${sku}</b><small>${label}${color}</small></span>
        ${unit}${strip}${count}
        <span class="pvalue"><b>${follow ? units || "—" : value}</b>${quantity}</span>${full ? icon("caret-right", 16) : ""}`,
      `title="${esc(labels.open ?? (metric ? "查看明细" : "查看该商品的订单"))}"`);
  }).join("");
  const legend = mix ? `<div class="legend">${channels.map((c, i) =>
    `<span><i style="background:${channelColors[i]}"></i>${esc(c)}</span>`).join("")}</div>` : "";
  return `${header}<div class="${compact ? "shelf-row" : "ranked"}">${entries}</div>${legend}</section>`;
}

export function plot(id, props = {}, ui) {
  switch (id) {
    case "ui-trend": return chart(props, ui);
    case "ui-donut": return donut(props, ui);
    case "ui-progress": return progress(props, ui);
    case "ui-ranking": return ranking(props, ui);
    default: throw new RangeError("Unknown plot " + id);
  }
}
