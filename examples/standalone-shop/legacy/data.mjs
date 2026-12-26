import { define, esc, clamp, number } from "./core.mjs";

// Only a unique business key can drive a drill-down. Indexes stay inside this render.
function dataKeys(rows) {
  const keys = rows.map(row => {
    const id = row?.id;
    return Number.isFinite(id) || (typeof id === "string" && id.trim()) ? id : null;
  });
  const seen = new Set(), duplicates = new Set();
  for (const key of keys) {
    if (seen.has(key)) duplicates.add(key);
    seen.add(key);
  }
  return keys.map(key => duplicates.has(key) ? null : key);
}

function dataValue(value, unit = "") {
  return Number.isFinite(value) ? esc(number(value)) + (unit ? " " + esc(unit) : "") : "—";
}

function dataEmpty(root, props) {
  root.innerHTML = `<div class="ocd-empty" role="status">${esc(props.empty ?? "暂无数据")}</div>`;
}

// Shared with Orbit's chart-path algorithm. Keep isolated measurements and break at gaps.
function dataPath(points, smooth) {
  const commands = [];
  let run = [];
  function draw() {
    if (!run.length) return;
    const slopes = run.slice(1).map(([x, y], i) => (y - run[i][1]) / (x - run[i][0]));
    function tangent(i) {
      if (i === 0) return slopes[0];
      if (i === slopes.length) return slopes[i - 1];
      const a = slopes[i - 1], b = slopes[i];
      return a * b > 0 ? 2 * a * b / (a + b) : 0;
    }
    commands.push("M" + run[0].join(","));
    for (let i = 1; i < run.length; i++) {
      const [x, y] = run[i], [u, v] = run[i - 1], w = (x - u) / 3;
      if (smooth && run.length > 2) commands.push("C" + [u + w, v + tangent(i - 1) * w, x - w, y - tangent(i) * w, x, y].join(","));
      else commands.push("L" + x + "," + y);
    }
    run = [];
  }
  for (const point of points) {
    if (!point) draw();
    else run.push(point);
  }
  draw();
  return commands.join(" ");
}

function dataSeries(points, variant, smooth) {
  // With dense data keep only isolated dots. The active point has its own marker.
  const dots = points.map((point, i) => point && (points.length <= 16 || (!points[i - 1] && !points[i + 1]))
    ? `<circle cx="${point[0]}" cy="${point[1]}" r="2.6"/>` : "").join("");
  return `<g class="ocd-series ${variant}"><path d="${dataPath(points, smooth)}"/>${dots}</g>`;
}

function dataDomain(values) {
  let min = 0, max = 0;
  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  if (min === max) max = 1;
  return {min, max, at: value => (value - min) / (max - min)};
}

export const metric = define({
  id: "metric", name: "指标与微趋势",
  description: "单一关键数字配基期变化与短期走势，适合经营概览或汇总栏。",
  references: ["cards&item=dc-volume", "cards&item=dc-money"],
  props: "label, value, unit?, previous?, values?: (number|null)[], id?。提供 id 可下钻，select → {id}。",
}, (root, props, ctx) => {
  const {label, value, unit, previous, id, readOnly, disabled} = props;
  const values = Array.isArray(props.values) ? props.values : [];
  const clickable = dataKeys([props])[0] !== null && Number.isFinite(value) && !readOnly;
  let change = "", spark = "";
  if (Number.isFinite(previous) && Number.isFinite(value)) {
    const delta = value - previous;
    const text = delta === 0 ? "持平" : (delta > 0 ? "+" : "") +
      (previous > 0 ? dataValue(+(delta / previous * 100).toFixed(1)) + "%" : dataValue(delta, unit));
    change = `<span class="ocd-delta">较上期 <b>${text}</b></span>`;
  }
  const finite = values.filter(Number.isFinite);
  if (finite.length) {
    const min = finite.reduce((a, b) => Math.min(a, b)), max = finite.reduce((a, b) => Math.max(a, b));
    const points = values.map((v, i) => Number.isFinite(v)
      ? [values.length === 1 ? 60 : 5 + 110 * i / (values.length - 1), max === min ? 24 : 42 - 36 * (v - min) / (max - min)] : null);
    spark = `<svg aria-hidden="true" viewBox="0 0 120 48" width="120" height="48">${dataSeries(points, "", true)}</svg>`;
  }
  const tag = clickable ? "button" : "div";
  root.innerHTML = `<${tag} class="ocd-metric"${clickable ? ' type="button"' + (disabled ? " disabled" : "") : ""}>
    <span class="ocd-measure"><span>${esc(label)}</span><strong>${dataValue(value)}${unit && Number.isFinite(value) ? `<small>${esc(unit)}</small>` : ""}</strong>${change}</span>
    ${spark}
  </${tag}>`;
  if (clickable && !disabled) ctx.on(root.firstElementChild, "click", () => ctx.emit("select", {id}));
});

export const trend = define({
  id: "trend", name: "趋势对照",
  description: "核对同一指标的本期与基期，悬停或方向键逐点读值，缺测处断线。",
  references: ["charts&item=chart-quality"],
  props: "label, items: {id, label, value, previous?, time?}[], unit?, kind?: 'line'|'bar', selected?。点击或回车 select → {id}。",
}, (root, props, ctx) => {
  const {items = [], label = "趋势", unit, selected, kind, disabled, readOnly} = props;
  const last = items.length - 1, bar = kind === "bar";
  const values = items.flatMap(item => [item.value, item.previous]);
  if (!values.some(Number.isFinite)) return dataEmpty(root, props);
  const compare = items.some(item => Object.hasOwn(item, "previous"));
  const keys = dataKeys(items), domain = dataDomain(values);
  const timed = items.some(item => item.time != null);
  if (timed && !items.every((item, i) => Number.isFinite(item.time) && (!i || item.time > items[i - 1].time))) {
    throw new RangeError("时间点需完整且严格递增");
  }
  const position = items.map((item, i) => !last ? 0.5 : timed ? (item.time - items[0].time) / (items[last].time - items[0].time) : i / last);
  const current = selected == null ? -1 : keys.indexOf(selected);
  let cursor = current < 0 ? last : current;
  root.innerHTML = `<div class="ocd-readout"><strong>${esc(label)}</strong><span></span></div>
    <div class="ocd-plot" role="slider" tabindex="${disabled ? -1 : 0}" aria-label="${esc(label)}" aria-valuemin="1" aria-valuemax="${last + 1}" aria-disabled="${!!disabled}"></div>`;
  const plot = root.lastElementChild, readout = root.firstElementChild.lastElementChild;
  let xs, ys, marker, index = -1;
  function show(i) {
    if (index === i) return;
    index = i;
    const item = items[i];
    readout.innerHTML = `<span>${esc(item.label)}</span><span class="ocd-now">本期 <b>${dataValue(item.value, unit)}</b></span>` +
      (compare ? `<span class="ocd-previous">上期 <b>${dataValue(item.previous, unit)}</b></span>` : "");
    plot.setAttribute("aria-valuenow", i + 1);
    plot.setAttribute("aria-valuetext", Array.from(readout.children, node => node.textContent.replace("—", "缺测")).join("，"));
    marker.setAttribute("transform", `translate(${xs[i]},0)`);
    marker.innerHTML = `<path d="M0,12V166"/>` + ["previous", "value"].map(field => Number.isFinite(item[field])
      ? `<circle class="ocd-${field}" cy="${ys(item[field])}" r="4"/>` : "").join("");
    plot.classList.toggle("ocd-target", !disabled && !readOnly && keys[i] !== null && Number.isFinite(item.value));
  }
  function draw() {
    const width = Math.max(120, plot.clientWidth), left = Math.min(55, width * .25), right = width - 10;
    const pad = bar ? Math.min(24, (right - left) / items.length * .45) : 0;
    xs = position.map(t => left + pad + t * (right - left - 2 * pad));
    ys = value => 166 - 150 * domain.at(value);
    const series = field => items.map((item, i) => Number.isFinite(item[field]) ? [xs[i], ys(item[field])] : null);
    const gap = xs.reduce((min, x, i) => i ? Math.min(min, x - xs[i - 1]) : min, 48);
    const bw = Math.min(32, gap * .65);
    const bars = bar ? series("value").map(p => !p ? "" :
      `<rect class="ocd-bar" x="${p[0] - bw / 2}" y="${Math.min(p[1], ys(0))}" width="${bw}" height="${Math.max(1, Math.abs(p[1] - ys(0)))}" rx="${Math.min(4, bw / 3)}"/>`).join("") : "";
    const ticks = [domain.max, (domain.max + domain.min) / 2, domain.min];
    const format = new Intl.NumberFormat("zh-CN", {notation: "compact", maximumSignificantDigits: 3});
    const grid = ticks.map(v => `<path class="ocd-grid" d="M${left},${ys(v)}H${right}"/><text x="${left - 9}" y="${ys(v) + 4}" text-anchor="end">${esc(format.format(v))}</text>`).join("");
    // Reserve the two endpoints first. Interior labels may skip samples, never observations.
    const budget = Math.max(1, Math.min(9, Math.floor((right - left - 8) / 24)));
    const labels = items.map(item => {
      const text = Array.from(String(item.label ?? ""));
      return text.length > budget ? text.slice(0, budget - 1).join("") + "…" : text.join("");
    });
    let limit = left;
    const axis = labels.map((text, i) => {
      const w = Array.from(text).length * 12;
      const x = !last ? xs[i] : i === 0 ? left : i === last ? right : xs[i];
      if (i && i !== last && (x - w / 2 < limit || x + w / 2 + 8 > right - Array.from(labels[last]).length * 12)) return "";
      limit = x + (i === 0 ? w : w / 2) + 8;
      return `<text x="${x}" y="190" text-anchor="${!last ? "middle" : i === 0 ? "start" : i === last ? "end" : "middle"}">${esc(text)}</text>`;
    }).join("");
    plot.innerHTML = `<svg width="${width}" height="200" viewBox="0 0 ${width} 200" aria-hidden="true">
      ${grid}<path class="ocd-zero" d="M${left},${ys(0)}H${right}"/>${axis}${bars}
      ${compare ? dataSeries(series("previous"), "ocd-prior", false) : ""}
      ${bar ? "" : dataSeries(series("value"), "", props.curve === "monotone")}
      <g class="ocd-marker"></g></svg>`;
    marker = plot.querySelector(".ocd-marker");
    const next = index < 0 ? cursor : index;
    index = -1;
    show(next);
  }
  draw();
  const Observer = root.ownerDocument.defaultView?.ResizeObserver;
  if (Observer) {
    const observer = new Observer(draw);
    observer.observe(plot);
    ctx.cleanup(() => observer.disconnect());
  }
  if (disabled) return;
  function nearest(event) {
    const x = event.clientX - plot.getBoundingClientRect().left;
    let lo = 0, hi = last;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (x > (xs[mid] + xs[mid + 1]) / 2) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
  function choose(i) {
    show(cursor = i);
    if (!readOnly && keys[i] !== null && Number.isFinite(items[i].value)) {
      props.selected = keys[i];
      ctx.emit("select", {id: keys[i]});
    }
  }
  ctx.on(plot, "pointermove", event => show(nearest(event)));
  ctx.on(plot, "pointerleave", () => show(cursor));
  ctx.on(plot, "click", event => choose(event.detail ? nearest(event) : cursor));
  ctx.on(plot, "keydown", event => {
    const keys = {ArrowLeft: cursor - 1, ArrowDown: cursor - 1, ArrowRight: cursor + 1, ArrowUp: cursor + 1, Home: 0, End: last};
    if (Object.hasOwn(keys, event.key)) show(cursor = clamp(keys[event.key], 0, last));
    else if (event.key === "Enter" || event.key === " ") choose(cursor);
    else return;
    event.preventDefault();
  });
});


function bindDataSelection(root, props, ctx, keys) {
  if (props.disabled || props.readOnly) return;
  const buttons = root.querySelectorAll("button[data-ocd-row]");
  ctx.on(root, "click", event => {
    const button = event.target.closest("button[data-ocd-row]");
    if (!button || !root.contains(button)) return;
    const id = keys[Number(button.dataset.ocdRow)];
    if (id == null) return;
    buttons.forEach(node => node.setAttribute("aria-pressed", String(node === button)));
    props.selected = id;
    ctx.emit("select", {id});
  });
}

function dataButton(i, keys, props) {
  if (keys[i] == null || props.readOnly) return "";
  return `type="button" data-ocd-row="${i}" aria-pressed="${keys[i] === props.selected}"${props.disabled ? " disabled" : ""}`;
}

function breakdown(root, props, ctx, share) {
  const {items = [], label, unit} = props;
  if (!items.length) return dataEmpty(root, props);
  const keys = dataKeys(items), domain = dataDomain(items.map(item => item.value));
  // A missing or negative component would silently change the denominator.
  const total = items.reduce((sum, {value}) => Number.isFinite(value) && value >= 0 ? sum + value : NaN, 0);
  const valid = Number.isFinite(total) && total > 0;
  const zero = domain.at(0) * 100;
  const fragments = [], rows = items.map(({label, value}, i) => {
    const attrs = dataButton(i, keys, props), tag = attrs ? "button" : "div";
    const tone = `ocd-tone-${i % 6}`;
    const marker = share ? `<i class="ocd-key ${tone}" aria-hidden="true"></i>` : `<span class="ocd-index">${i + 1}</span>`;
    let graph;
    if (share) {
      const width = valid ? value / total * 100 : null;
      if (width) fragments.push(`<span class="${tone}" style="width:${width}%"></span>`);
      const text = width == null ? "—" : width > 0 && width < .05 ? "&lt;0.1%" : dataValue(+width.toFixed(1)) + "%";
      graph = `<span class="ocd-share">${text}</span>`;
    } else {
      const stop = Number.isFinite(value) ? domain.at(value) * 100 : zero;
      graph = `<span aria-hidden="true" class="ocd-track"><i style="left:${Math.min(zero, stop)}%;width:${Math.abs(stop - zero)}%"></i>${zero > 0 && zero < 100 ? `<b style="left:${zero}%"></b>` : ""}</span>`;
    }
    const current = props.readOnly && keys[i] != null && props.selected === keys[i] ? ' aria-current="true"' : "";
    return `<li><${tag} ${attrs}${current} class="ocd-row">${marker}<span class="ocd-name">${esc(label)}</span>
      <strong>${dataValue(value, unit)}</strong>${graph}</${tag}></li>`;
  });
  root.innerHTML = `${label ? `<strong class="ocd-label">${esc(label)}</strong>` : ""}
    ${share ? valid ? `<div aria-hidden="true" class="ocd-band">${fragments.join("")}</div>` :
      '<div class="ocd-empty" role="status">暂无有效占比</div>' : ""}
    <ol>${rows.join("")}</ol>`;
  bindDataSelection(root, props, ctx, keys);
}

export const ranking = define({
  id: "ranking", name: "条形排名",
  description: "按业务顺序比较多个对象，正负同轴，选择对象可联动明细。",
  references: ["charts"],
  props: "label, items: {id, label, value}[], unit?, selected?。顺序由调用方提供，select → {id}。",
}, (root, props, ctx) => breakdown(root, props, ctx, false));

export const distribution = define({
  id: "distribution", name: "构成拆分",
  description: "核对同一总体下互斥分类的数量和占比，选择分类可筛选明细。",
  references: ["charts"],
  props: "label, items: {id, label, value}[], unit?, selected?。非负、合计大于零才计算占比，select → {id}。",
}, (root, props, ctx) => breakdown(root, props, ctx, true));

export const dataTable = define({
  id: "data-table", name: "业务明细表",
  description: "按列核对当前页记录并选择对象，窄屏折为带字段名的记录。",
  references: ["widgets"],
  props: "label, columns: {key, label, numeric?}[], rows: {id, …}[], selected?, empty?。传当前页，select → {id}。",
}, (root, props, ctx) => {
  const {rows = [], columns = [], label = "明细"} = props;
  if (!rows.length || !columns.length) return dataEmpty(root, props);
  const keys = dataKeys(rows);
  const th = columns.map(c => `<th scope="col" class="${c.numeric ? "ocd-num" : ""}">${esc(c.label)}</th>`);
  const tr = rows.map((row, i) => {
    const attrs = dataButton(i, keys, props);
    const tag = props.readOnly && keys[i] != null && props.selected === keys[i] ? '<tr aria-current="true">' : "<tr>";
    return tag + columns.map(({key, label, numeric}, j) => {
      const v = Object.hasOwn(row, key) ? row[key] : null;
      const cell = numeric && typeof v === "number" ? dataValue(v) : esc(v ?? "—");
      const text = j === 0 && attrs ? `<button ${attrs}>${cell || "查看"}</button>` : `<span>${cell}</span>`;
      return `<td class="${numeric ? "ocd-num" : ""}"><span class="ocd-field" aria-hidden="true">${esc(label)}</span>${text}</td>`;
    }).join("") + "</tr>";
  }).join("");
  root.innerHTML = `<div class="ocd-scroll" tabindex="0" role="region" aria-label="${esc(label)}">
    <table aria-label="${esc(label)}"><thead><tr>${th.join("")}</tr></thead><tbody>${tr}</tbody></table></div>`;
  bindDataSelection(root, props, ctx, keys);
});

export const pagination = define({
  id: "pagination", name: "列表分页",
  description: "列表或主从导航翻页，保持页容量切换前的首条记录可见，支持服务端总数。",
  references: ["fields&item=list-pagination"],
  props: "total, page?, size?, sizes?, label?, controlled?。change → {page, size, start, end}，区间从零开始，不含 end。",
}, (root, props, ctx) => {
  // Orbit pagination: clamp after filtering, keep both ends reachable, never slice the rows here.
  const {total = 0, sizes = [10, 20, 50], label = "列表", disabled, readOnly} = props;
  if (!Number.isSafeInteger(total) || total < 0 || !Array.isArray(sizes) || !sizes.length ||
      !sizes.every(n => Number.isSafeInteger(n) && n > 0)) throw new RangeError("无效的记录数或分页容量");
  if (!total) return;
  const size = sizes.includes(props.size) ? props.size : sizes[0];
  const count = Math.ceil(total / size);
  const page = clamp(Number.isInteger(props.page) ? props.page : 1, 1, count);
  const start = (page - 1) * size, end = Math.min(total, start + size);
  const blocked = disabled || readOnly;
  const numbers = count <= 7 ? Array.from({length: count}, (_, i) => i + 1)
    : page <= 4 ? [1, 2, 3, 4, 5, null, count]
    : page >= count - 3 ? [1, null, count - 4, count - 3, count - 2, count - 1, count]
    : [1, null, page - 1, page, page + 1, null, count];
  function step(dir) {
    const to = page + dir, prev = dir < 0;
    return `<button type="button" data-page-step="${prev ? "prev" : "next"}" data-page-to="${to}"
      aria-label="${prev ? "上一页" : "下一页"}" ${blocked || to < 1 || to > count ? "disabled" : ""}>
      <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="${prev ? "M10 3 5 8l5 5" : "m6 3 5 5-5 5"}"/></svg></button>`;
  }
  root.innerHTML = `<nav aria-label="${esc(label)}分页">
    <span class="ocd-range" role="status" aria-atomic="true">${start + 1}–${end} / 共 ${total} 条</span>
    <select data-page-size aria-label="每页条数" ${blocked ? "disabled" : ""}>${sizes.map(n =>
      `<option value="${n}" ${n === size ? "selected" : ""}>${n} 条/页</option>`).join("")}</select>
    <div class="ocd-pages">${step(-1)}${numbers.map(n => n === null
      ? '<span aria-hidden="true">…</span>'
      : `<button type="button" class="ocd-number op-number" data-page-to="${n}" aria-label="第 ${n} 页"${n === page ? ' aria-current="page"' : ""}${blocked ? " disabled" : ""}>${n}</button>`
    ).join("")}${step(1)}</div></nav>`;
  if (blocked) return;
  function request(page, size, focus) {
    const start = (page - 1) * size;
    ctx.emit("change", {page, size, start, end: Math.min(total, start + size)});
    if (!props.controlled && !ctx.signal.aborted) ctx.update({page, size});
    (root.querySelector(focus) || root.querySelector("[aria-current]"))?.focus({preventScroll: true});
  }
  const select = root.querySelector("select");
  ctx.on(select, "change", () => {
    const nextSize = Number(select.value);
    select.value = String(size);
    if (sizes.includes(nextSize) && nextSize !== size) request(Math.floor(start / nextSize) + 1, nextSize, "select");
  });
  ctx.on(root, "click", event => {
    const button = event.target.closest("button[data-page-to]:enabled");
    if (!button) return;
    const next = Number(button.dataset.pageTo);
    if (!Number.isInteger(next) || next < 1 || next > count || next === page) return;
    const dir = button.dataset.pageStep;
    request(next, size, dir === "prev" || dir === "next" ? `[data-page-step="${dir}"]:enabled` : "[aria-current]");
  });
});
