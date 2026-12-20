// One signed consignment is one observation. The trend retains its seven-day context.
const dispatchReports = (() => {
  window.bindChartHint({ trigger: ".rp-day", tip: ".rp-tip", plot: ".rp-plot", marks: "i, .rp-column b" });
  const fmt = (v) => v.toLocaleString("zh-CN", { maximumFractionDigits: 1 });
  const money = (n) => "¥" + fmt(n);
  const percent = (n, total) => (total ? ((100 * n) / total).toFixed(1) + "%" : "—");
  const sum = (rows, key) => rows.reduce((n, o) => n + o[key], 0);
  const colors = ["var(--primary)", "var(--chart-2)", "var(--chart-3)", "var(--chart-neutral)"];
  function totals(rows) {
    const n = rows.length,
      late = rows.filter((o) => o.late).length,
      kg = sum(rows, "kg");
    return {
      n,
      late,
      kg,
      rate: percent(n - late, n),
      load: percent(kg, sum(rows, "maxKg")),
      km: sum(rows, "km"),
      turnover: rows.reduce((n, o) => n + o.km * o.kg, 0) / 1000,
      revenue: sum(rows, "revenue"),
      cost: sum(rows, "cost"),
      margin: sum(rows, "margin"),
    };
  }
  const dimensions = {
    from: ["发货仓", (o) => depot(o.from).name],
    client: ["客户", (o) => o.client],
    driver: ["司机", (o) => o.driver],
    route: ["线路", (o) => depot(o.from).short + " → " + depot(o.to).short],
    type: ["车型", (o) => vehicleTypes[o.maxKg]],
    hour: ["签收时段", (o) => minute(Math.floor(o.end / 60)) + " 时"],
    late: ["履约", (o) => (o.late ? "晚到" : "准时")],
  };
  function groups(rows, key) {
    const by = new Map();
    for (const o of rows) {
      const label = dimensions[key][1](o);
      if (!by.has(label)) by.set(label, []);
      by.get(label).push(o);
    }
    return [...by].map(([label, items]) => ({ label, ...totals(items) }));
  }
  function state() {
    const days = reportDays();
    const day = /^[0-6]$/.test(arg("day")) ? Number(arg("day")) : null;
    const rows = day == null ? days.flatMap((d) => d.rows) : days[day].rows;
    const by = Object.hasOwn(dimensions, arg("by")) ? arg("by") : "";
    const matches = by ? rows.filter((o) => dimensions[by][1](o) === arg("value")) : rows;
    const lateOnly = Boolean(by && by !== "late" && arg("late") === "1");
    const delayed = matches.filter((o) => o.late);
    const selected = lateOnly ? delayed : matches;
    const scope = day == null ? "06/12 – 06/18" : days[day].date;
    return { days, day, rows, by, selected, scope, lateOnly, lateCount: delayed.length };
  }
  const dataLink = (key, values, content, cls = "", active = false, extra = "") =>
    `<a class="${cls}" data-key="${esc(key)}" href="#${esc(query(values))}" ${active ? 'aria-current="true"' : ""} ${extra}>${content}</a>`;
  const reset = { by: "", value: "", view: "", late: "" };
  const drill = (by, value, body, cls, key, extra = "") =>
    dataLink(
      key,
      { by, value, view: "", late: "" },
      body,
      cls,
      arg("by") === by && arg("value") === value,
      "data-drill " + extra,
    );
  const segmented = (label, links) =>
    `<div class="rp-segment" role="group" aria-label="${label}">${links.join("")}</div>`;
  const mode = () => (arg("trend") === "punctual" ? "punctual" : "money");
  let current;
  function title() {
    const { day, scope } = current;
    const dates = segmented("签收日期", [
      dataLink("week", { day: "", ...reset }, "近 7 日", "", day === null),
      ...(day != null && day !== 6 ? [`<span aria-current="true">${scope}</span>`] : []),
      dataLink("today", { day: 6, ...reset }, "今日", "", day === 6),
    ]);
    return `<div class="title rp-title"><div><h1>经营分析</h1><p>${ic("calendar-blank", 15)}${scope}${day === null || day === 6 ? " · 截至 " + time(db.tick) : ""}<span>按签收时间统计</span></p></div>
      <div class="hgroup">${dates}${btn("report-basis", "测算口径", "info")}${btn("export", arg("view") === "daily" ? "导出汇总" : "导出明细", "download-simple", "btn", "", 'title="导出下方筛选范围的全部分页"')}</div></div>`;
  }
  function basis() {
    modal(
      "经营分析 · 测算口径",
      `<div class="message">模拟数据，金额仅用于比较不同运输任务，不用于结算。</div>
    <h3>运费、直接成本与贡献额</h3><p>${reportPricingNote}</p>
    <h3>签收与时效</h3><p>以签收时间归属日期，每张运单只计一次。准时率为按时或提前送达的单数占比，与回单是否核验无关。今日只统计到 ${time(db.tick)}。</p>
    <h3>运力与运量</h3><p>载重利用率为实载总重除以各车次核载之和。周转量按每单吨数乘以仓间示意里程后求和，不含空驶。</p>
    <h3>选取范围</h3><p>点趋势日期切换整页统计范围。点车型、线路、排行或时段筛选下方运单。若有晚到，可再选「只看晚到」。导出内容与底部所选明细一致，包含所有分页。</p>`,
    );
  }
  function detail(id) {
    const o = current.selected.find((o) => o.id === id);
    if (!o) return;
    modal(
      "签收明细 · " + o.id,
      `<div class="between">${badge(o.checked ? "已核验" : "未核验")}<small>${o.date} · ${o.historical ? "模拟历史" : "当班记录"}</small></div>
      ${orderInfo(o)}<h3>运输测算</h3>${info([
        ["预估运费", money(o.revenue)],
        ["直接成本", money(o.cost)],
        ["贡献额", money(o.margin)],
        ["载重利用率", percent(o.kg, o.maxKg)],
        ["运输时长", o.end - o.start + " 分钟"],
        ["时效", o.late ? "晚到 " + o.late + " 分钟" : "准时"],
      ])}
      ${!o.historical ? `<div class="actions">${btn("detail", "当班运单详情", "arrow-up-right", "btn", id)}</div>` : ""}`,
      { drawer: true },
    );
  }
  function stats(rows) {
    const s = totals(rows);
    const ticks = (pct) =>
      `<div class="rp-ticks" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--fill:${Math.max(0, Math.min(100, (parseFloat(pct) || 0) * 26 - 100 * i))}%"></i>`).join("")}</div>`;
    const item = (icon, name, id, value, hint, glyph = "") =>
      `<article class="box rp-stat rp-${id}"><h2>${ic(icon)}${name}</h2><strong data-stat="${id}">${value}</strong>${glyph}<div class="rp-hint">${hint}</div></article>`;
    const ok = s.n ? (100 * (s.n - s.late)) / s.n : 0;
    const onTime = `<div class="rp-gauge" aria-hidden="true" style="--ok:${ok}%">${ic("check", 20)}</div>`;
    const stripes = `<svg class="rp-print" aria-hidden="true" viewBox="0 0 200 130" preserveAspectRatio="none">${Array.from({ length: 28 }, (_, i) => `<path d="M ${i * 5} 150 L ${70 + i * 5} ${75 + i * 1.5} L ${180 + i * 5} ${-30 + i * 2}" />`).join("")}</svg>`;
    return `<div class="rp-kpis">
      ${item("wallet", "预估运费", "money", money(s.revenue), `直接成本 ${money(s.cost)} <span>贡献 ${money(s.margin)}</span>`, stripes)}
      ${item("package", "签收单量", "count", fmt(s.n), `实载 ${fmt(s.kg / 1000)} 吨 <span>单均 ${s.n ? money(Math.round(s.revenue / s.n)) : "—"}</span>`)}
      ${item("seal-check", "准时签收率", "rate", s.rate, `准时 ${s.n - s.late} 单 ${s.late ? drill("late", "晚到", `晚到 ${s.late} 单 ${ic("arrow-up-right", 13)}`, "rp-late", "late") : "无晚到"}`, onTime)}
      ${item("gauge", "载重利用率", "load", s.load, ticks(s.load))}
      ${item("truck", "运输周转量", "km", fmt(s.turnover), `吨公里 <span>合计 ${fmt(s.km)} km</span>`)}
    </div>`;
  }

  function trend(days, day) {
    const cash = mode() === "money";
    const rows = days.map((d) => ({ ...totals(d.rows), date: d.date }));
    const max = Math.max(...rows.map((r) => (cash ? r.revenue : r.n)), 1);
    const unit = cash ? 1000 : 5;
    const step = Math.ceil(max / 4 / unit) * unit,
      peak = step * 4;
    const tabs = segmented("趋势指标", [
      dataLink("money", { trend: "" }, "运费与成本", "", cash),
      dataLink("punctual", { trend: "punctual" }, "签收时效", "", !cash),
    ]);
    const path = (key) =>
      rows.map((r, i) => (i ? "L" : "M") + (i * 100 + 50) + " " + (200 - (200 * r[key]) / peak));
    const chart = cash
      ? `<svg viewBox="0 0 700 200" preserveAspectRatio="none" aria-hidden="true">
     ${["revenue", "cost"]
       .map((key, i) => {
         const p = path(key);
         return `<defs><linearGradient id="rp-${key}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${colors[i]}" stop-opacity=".19"/><stop offset="1" stop-color="${colors[i]}" stop-opacity="0"/></linearGradient></defs>
       <path fill="url(#rp-${key})" d="${p.join(" ")} V200 H50 Z"/>
       <path stroke="${colors[i]}" vector-effect="non-scaling-stroke" stroke-width="2.5" fill="none" d="${p.slice(0, -1).join(" ")}"/>
       <path stroke="${colors[i]}" vector-effect="non-scaling-stroke" stroke-width="2.5" stroke-dasharray="5 5" fill="none" d="${p[5].replace("L", "M")} ${p[6]}"/>`;
       })
       .join("")}</svg>`
      : "";
    const points = rows
      .map((r, i) => {
        const lines = cash
          ? [
              ["预估运费", money(r.revenue)],
              ["直接成本", money(r.cost)],
              ["贡献额", money(r.margin)],
            ]
          : [
              ["准时", r.n - r.late + " 单"],
              ["晚到", r.late + " 单"],
              ["准时率", r.rate],
            ];
        const marker = cash
          ? ["revenue", "cost"]
              .map(
                (key, k) => `<i style="bottom:${(100 * r[key]) / peak}%;--mark:${colors[k]}"></i>`,
              )
              .join("")
          : `<div class="rp-column" style="height:${(100 * r.n) / peak}%;--late:${r.n ? (100 * r.late) / r.n : 0}%"><b>${r.n}</b></div>`;
        const label = r.date + (i === 6 ? " · 截至 " + time(db.tick) : "");
        const tooltip = `<span class="rp-tip" aria-hidden="true"><strong>${label}</strong>${lines.map(([name, v]) => `<span>${name}<b>${v}</b></span>`).join("")}</span>`;
        return dataLink(
          "day-" + i,
          { day: i, ...reset },
          `${marker}<span class="rp-date">${r.date}</span>${tooltip}`,
          "rp-day",
          day === i,
          `aria-label="${label} ${lines.flat().join(" ")}，查看当日分析"`,
        );
      })
      .join("");
    const chosen = day === null ? totals(current.rows) : rows[day];
    return `<section class="box rp-panel rp-trend">${head("近七日趋势", tabs)}
    <div class="rp-legend"><span>${cash ? "预估运费" : "准时"}</span><span style="--color:${cash ? colors[1] : colors[2]}">${cash ? "直接成本" : "晚到"}</span><small>${cash ? "元" : "单"} · 今日截至 ${time(db.tick)}</small></div>
    <div class="rp-plot">${Array.from({ length: 5 }, (_, i) => `<div class="rp-rule" style="bottom:${i * 25}%"><small>${fmt(i * step)}</small></div>`).join("")}${chart}<div class="report-bars">${points}</div></div>
    <div class="summary" aria-live="polite"><b>${current.scope}</b><span>${cash ? "贡献额 " + money(chosen.margin) : "准时率 " + chosen.rate}</span>
    ${day == null ? `<small>点日期查看当天</small>` : dataLink("all-date", { day: "", ...reset }, "返回近 7 日", "text")}</div></section>`;
  }

  function mix(rows) {
    const byCount = arg("mix") === "count",
      field = byCount ? "n" : "revenue";
    const tabs = segmented("车型占比口径", [
      dataLink("mix-money", { mix: "" }, "运费", "", !byCount),
      dataLink("mix-number", { mix: "count" }, "单量", "", byCount),
    ]);
    const groupsByType = groups(rows, "type");
    const total = totals(rows)[field],
      parts = [],
      legends = [];
    let offset = 0;
    Object.values(vehicleTypes)
      .reverse()
      .forEach((label, i) => {
        const value = groupsByType.find((g) => g.label === label)?.[field] || 0;
        const ratio = total ? (100 * value) / total : 0;
        const color = colors[i];
        if (value) {
          parts.push(
            `<circle cx="60" cy="60" r="51" fill="none" stroke="${color}" stroke-width="14" pathLength="100" stroke-dasharray="${Math.max(0.05, ratio - 0.65)} 100" stroke-dashoffset="-${offset}"/>`,
          );
          offset += ratio;
        }
        const content = `<span><i style="--color:${color}"></i>${label}</span><b>${byCount ? value + " 单" : money(value)}</b><small>${percent(value, total)}</small>`;
        legends.push(
          value
            ? drill("type", label, content, "rp-piece", "type-" + i)
            : `<div class="rp-piece">${content}</div>`,
        );
      });
    return `<section class="box rp-panel rp-mix">${head("车型构成", tabs)}
      <div class="rp-composition"><div class="rp-donut">
        <svg viewBox="0 0 120 120" aria-hidden="true">${parts.join("")}</svg>
        <div><small>${byCount ? "签收单量" : "预估运费"}</small><b>${byCount ? total : money(total)}</b></div>
      </div><div class="rp-pieces">${legends.join("")}</div></div></section>`;
  }

  function matrix(rows) {
    const routes = groups(rows, "route");
    const max = Math.max(1, ...routes.map((row) => row.n));
    const columns = depots.map((d) => `<small>${d.short}</small>`).join("");
    const body = depots
      .map(
        (d) =>
          `<small>${d.short}</small>` +
          depots
            .map((t) => {
              const route = d.short + " → " + t.short;
              const value = routes.find((g) => g.label === route)?.n || 0;
              if (!value) return `<span class="rp-cell">${d === t ? "—" : 0}</span>`;
              const depth = value / max;
              const color = depth > 0.62 ? 82 + depth * 18 : 9 + depth * 55;
              return drill(
                "route",
                route,
                value,
                "rp-cell",
                "route-" + d.id + "-" + t.id,
                `aria-label="${route}，签收 ${value} 单" style="--depth:${color}%;--fg:var(--${depth > 0.62 ? "on-primary" : "ink"})"`,
              );
            })
            .join(""),
      )
      .join("");
    return `<section class="box rp-panel rp-matrix">${head("仓间流向", "<small>签收单量</small>")}
      <div class="rp-grid"><small>发 ↓ 到 →</small>${columns}${body}</div>
      <div class="rp-scale"><small>点选线路查看运单</small><span>0</span><i></i><span>${max} 单</span></div>
    </section>`;
  }

  function ranking(rows) {
    const keys = ["from", "client", "driver", "route"];
    const key = keys.includes(arg("rank")) ? arg("rank") : "from";
    const tabs = segmented(
      "排行维度",
      keys.map((k) =>
        dataLink("rank-" + k, { rank: k === "from" ? "" : k }, dimensions[k][0], "", k === key),
      ),
    );
    const list = groups(rows, key).sort((a, b) => b.revenue - a.revenue);
    const top = list[0]?.revenue || 1;
    const body = list
      .map((g, i) =>
        drill(
          key,
          g.label,
          `<span><i>${i + 1}</i>${esc(g.label)}</span>
      <span>${g.n}</span><span class="rp-run"><i style="--span:${(100 * g.revenue) / top}%"></i>${money(g.revenue)}</span>
      <span>${money(g.margin)}</span><span>${g.rate}</span>${ic("caret-right", 14)}`,
          "rp-rank-row",
          "pos-" + i,
        ),
      )
      .join("");
    return `<section class="box rp-panel rp-ranking">${head("运费排行", tabs)}
    <div class="rp-rank-row"><span>${dimensions[key][0]}</span><span>签收</span><span>预估运费 ↓</span><span>贡献额</span><span>准时率</span></div>
    <div class="rp-list">${body || empty("暂无签收运单")}</div></section>`;
  }

  function hourly(rows) {
    const hours = rows.map((o) => Math.floor(o.end / 60));
    const start = Math.min(8, ...hours);
    const end = Math.max(18, ...hours);
    const slots = Array.from({ length: end - start + 1 }, (_, i) => {
      const h = start + i;
      const items = rows.filter((o) => Math.floor(o.end / 60) === h);
      return { h, count: items.length, late: items.filter((o) => o.late).length };
    });
    const peak = slots.reduce((a, b) => (b.count > a.count ? b : a));
    const cols = Math.max(2, Math.ceil(peak.count / 9));
    const tiles = slots
      .map(({ h, count, late }) => {
        const name = minute(h);
        const label = name + " 时";
        const body = `<b>${count || ""}</b><span class="rp-tiles">${Array.from({ length: count }, (_, i) => `<i class="${i >= count - late ? "delayed" : ""}"></i>`).join("")}</span><small>${name}</small>`;
        if (!count) return `<span class="rp-hour">${body}</span>`;
        return drill(
          "hour",
          label,
          body,
          "rp-hour" + (peak.h === h ? " peak" : ""),
          "time-" + h,
          `aria-label="${label}签收 ${count} 单，晚到 ${late} 单"`,
        );
      })
      .join("");
    return `<section class="box rp-panel rp-hours">${head("分时签收", "<small>每格 1 单</small>")}
    <div class="rp-time"><div class="rp-high">
      <span>签收高峰</span><strong>${peak.count ? minute(peak.h) + ":00" : "—"}</strong>
      <small>${peak.count} 单 · 晚到 ${peak.late} 单</small>
      <div class="rp-legend"><span>准时</span><span style="--color:var(--chart-3)">晚到</span></div>
    </div><div class="rp-slots" style="--cols:${cols};--hours:${slots.length}">${tiles}</div></div></section>`;
  }

  function records({ days, selected, scope, by, day, lateOnly, lateCount }) {
    const daily = arg("view") === "daily";
    const tabs = segmented("运单或按日汇总", [
      dataLink("orders", { view: "" }, "运单明细", "", !daily),
      dataLink("daily", { view: "daily" }, "每日履约", "", daily),
    ]);
    const chip = by
      ? dataLink(
          "clear",
          { by: "", value: "", late: "" },
          `${esc(arg("value"))} ${ic("x", 14)}`,
          "rp-clear",
          false,
          'aria-label="清除明细筛选"',
        )
      : "";
    const lateToggle =
      by && by !== "late" && (lateOnly || lateCount)
        ? dataLink(
            "late-only",
            { late: lateOnly ? "" : 1 },
            lateOnly ? "取消只看晚到" : `只看晚到 · ${lateCount}`,
            "rp-late",
            lateOnly,
          )
        : "";
    const item = `<div class="rp-scope"><b>${scope}</b>${chip}<small>共 ${selected.length} 单</small>${lateToggle}</div>`;
    let content;
    if (daily) {
      const labels = [
        "签收日",
        "签收单量",
        "准时",
        "晚到",
        "准时率",
        "实载 (kg)",
        "预估运费 (元)",
        "直接成本 (元)",
        "贡献额 (元)",
      ];
      const list = days
        .filter((d, i) => day === null || day === i)
        .reverse()
        .map((d) => {
          const s = totals(selected.filter((o) => o.date === d.date));
          return [d.date, s.n, s.n - s.late, s.late, s.rate, s.kg, s.revenue, s.cost, s.margin];
        });
      downloadRows = [labels, ...list];
      content = table(
        labels,
        list.map(
          (row) =>
            `<tr>${row.map((v, i) => `<td data-label="${labels[i]}">${typeof v === "number" ? fmt(v) : v}</td>`).join("")}</tr>`,
        ),
      );
    } else {
      const list = selected.slice().sort((a, b) => b.date.localeCompare(a.date) || b.end - a.end);
      const labels = [
        "运单号",
        "签收日期",
        "客户",
        "线路",
        "签收时间",
        "实载 (kg)",
        "时效",
        "预估运费 (元)",
        "直接成本 (元)",
        "贡献额 (元)",
      ];
      const fields = (o) => [
        o.id,
        o.date,
        o.client,
        dimensions.route[1](o),
        time(o.end),
        o.kg,
        o.late ? "晚到 " + o.late + " 分钟" : "准时",
        o.revenue,
        o.cost,
        o.margin,
      ];
      downloadRows = [
        [...labels, "车牌", "司机", "核载 (kg)", "里程 (km)", "回单"],
        ...list.map((o) => [
          ...fields(o),
          o.plate,
          o.driver,
          o.maxKg,
          o.km,
          o.checked ? "已核验" : "未核验",
        ]),
      ];
      content = list.length
        ? pager(list, (items) =>
            table(
              labels,
              items.map((o) => {
                const values = fields(o);
                return `<tr>${values.map((v, i) => `<td data-label="${labels[i]}">${i === 0 ? btn("report-row", v, null, "ref", o.id) : i === 6 ? `<span class="badge ${o.late ? "warn" : "good"}">${v}</span>` : esc(typeof v === "number" ? fmt(v) : v)}</td>`).join("")}</tr>`;
              }),
            ),
          )
        : empty("当前范围内没有签收运单");
    }
    return `<section class="box" data-mode="${daily ? "daily" : "orders"}" tabindex="-1" id="rp-records" aria-label="分析明细"><div class="heading">${tabs}${item}<div class="rp-tools">${more("receipts", "查今日回单")}${btn("report-download", "导出 CSV", "download-simple", "text")}</div></div>${content}</section>`;
  }

  function renderPage() {
    current = state();
    const { rows, days, day } = current;
    return (
      stats(rows) +
      `<div class="rp-charts">${trend(days, day)}${mix(rows)}${matrix(rows)}${ranking(rows)}${hourly(rows)}</div>` +
      records(current)
    );
  }
  function showRecords() {
    const records = $("#rp-records");
    records.focus({ preventScroll: true });
    records.scrollIntoView({ block: "start" });
  }
  function mount(key, drill) {
    if (drill) showRecords();
    else if (key) {
      document
        .querySelector('[data-key="' + CSS.escape(key) + '"]')
        ?.focus({ preventScroll: true });
    }
    document
      .querySelectorAll("[data-stat]")
      .forEach((el) => orbitChartIntro.number("reports-" + el.dataset.stat, el));
    if (mode() === "money") orbitChartIntro("reports-trend", $(".rp-plot"), "trace", "svg");
    else orbitChartIntro("reports-bars", $(".rp-plot"), "rise", ".rp-column");
    orbitChartIntro("reports-mix", $(".rp-donut"), "ring", "svg");
    orbitChartIntro("reports-tiles", $(".rp-slots"), "rise", ".rp-tiles");
  }
  return { title, basis, detail, renderPage, mount, showRecords };
})();
function reports() {
  return dispatchReports.renderPage();
}
