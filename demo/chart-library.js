// All marks resolve to the same dated sample receipts used by the ledger.
// The chart selection owns no copy of a receipt and sends nothing off-device.
const orbitCharts = (() => {
  const types = ["新购", "增购", "续费"];
  const period = (days, offset = 0) =>
    receipts.filter((r) => r.day <= -offset && r.day > -days - offset);
  const range = (days, offset = 0) =>
    dateLabel(dayKey(1 - days - offset)) + " – " + dateLabel(dayKey(-offset));
  const pct = (n) => (100 * n).toFixed(1) + "%";
  const signed = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + currency(Math.abs(x));
  const coord = (x) => (x * 100).toFixed(4) + "%";
  const head = (label, caption) =>
    `<div class="oc-head"><h3>${label}</h3><small>${caption}</small></div>`;

  function build(days) {
    const now = period(days);
    const prior = period(days, days);
    const total = sumAmounts(now);
    const references = [];
    function mark(title, rows, note = "", previous = null) {
      const index = references.push({ title, rows, note, previous }) - 1;
      return `data-chart-source="${index}" aria-label="${esc([title, note, rows.length + " 笔", currency(sumAmounts(rows)), "查看明细"].filter(Boolean).join("，"))}"`;
    }

    // The navigation rail defines a ¥450,000 November goal. A sub-period
    // uses a straight-line pace, not an independently invented sales plan.
    function goal() {
      const target = (450000 * days) / 30;
      const completion = total / target;
      const progress = Math.min(1, completion);
      const gap = (total >= target ? "超出 " : "尚差 ") + currency(Math.abs(total - target));
      const note = (days === 30 ? "11 月目标 " : "月目标按天折算 ") + currency(target);
      const ticks = Array.from(
        { length: 61 },
        (_, i) =>
          `<path transform="rotate(${i * 3 - 90} 120 115)" d="M120 13V30" stroke="${i < Math.round(61 * progress) ? "var(--accent)" : "var(--line)"}" />`,
      ).join("");
      return `<div class="oc-goal">${head("回款目标进度", "11 月 · ¥450,000")}
      <button type="button" ${mark("回款目标进度", now, note + "，完成 " + pct(completion) + "，" + gap)}>
        <span class="oc-gauge"><svg viewBox="0 0 240 120" fill="none" stroke-width="3.2" stroke-linecap="round" aria-hidden="true">${ticks}</svg>
        <span><strong>${pct(completion)}</strong><small>${gap}</small></span></span>
        <span class="oc-caption">${currency(total)} / ${currency(target)}</span>
      </button><small>${days === 30 ? "当月实收 / 月目标" : "实收 / 按天折算目标"}</small></div>`;
    }

    function bridge() {
      let running = 0;
      const bars = types.map((type) => {
        const rows = now.filter((r) => r.type === type);
        const previous = prior.filter((r) => r.type === type);
        const start = running;
        running += sumAmounts(rows) - sumAmounts(previous);
        return { label: type, start, end: running, rows, previous };
      });
      bars.push({ label: "实收净变化", start: 0, end: running, rows: now, previous: prior });
      const low = Math.min(0, ...bars.map((b) => b.end));
      const high = Math.max(0, ...bars.map((b) => b.end));
      const scale = high - low || 1;
      const y = (n) => coord((n - low) / scale);
      return `<div class="oc-bridge">${head("回款变化归因", "本期与上期对比")}
        <div class="oc-previous"><span>本期 <b>${currency(total)}</b></span>
        <span>上期 <b>${currency(sumAmounts(prior))}</b></span></div>
        <div class="oc-step-grid" style="--oc-zero:${y(0)}">
        ${bars
          .map(({ label, start, end, rows, previous }, i) => {
            const value = end - start;
            const note = "本期较上期 " + signed(value);
            return `<button type="button" ${mark(label, rows, note, previous)} class="oc-step ${value < 0 ? "oc-minus" : ""}" style="--oc-floor:${y(Math.min(start, end))};--oc-height:${coord(Math.abs(value) / scale)};--oc-top:${y(Math.max(start, end))};--oc-stop:${y(end)}">
            <span aria-hidden="true"><i></i>${i !== 3 ? "<u></u>" : ""}<b>${signed(value)}</b></span><small>${label}</small></button>`;
          })
          .join("")}
        </div></div>`;
    }

    function histogram() {
      const stride = 2000;
      const bins = Array.from({ length: 6 }, (_, i) => {
        const start = i * stride;
        const end = i === 5 ? Infinity : start + stride;
        const label =
          i === 5 ? "1 万元及以上" : currency(start) + " 至 " + currency(end) + "（不含）";
        return { label, rows: now.filter((r) => r.amount >= start && r.amount < end) };
      });
      const max = Math.max(1, ...bins.map((bin) => bin.rows.length));
      return `<section class="lib-panel oc-histo">${head("单笔金额分布", now.length + " 笔")}
        <div class="oc-bins">${bins
          .map(
            ({ label, rows }, i) =>
              `<button type="button" ${mark(label, rows)} ${!rows.length ? "disabled" : ""}>
            <b>${rows.length}</b>
            <i style="height:${coord((0.8 * rows.length) / max)}">${plans
              .map(
                (p, k) =>
                  `<u style="background:${p.color};flex:${rows.filter((r) => r.plan === k).length}"></u>`,
              )
              .join("")}</i>
            <small>${i === 5 ? "10+" : i * 2 + "–" + (i + 1) * 2}</small></button>`,
          )
          .join("")}</div>
        <div class="oc-key">${plans.map((p) => `<span><i style="background:${p.color}"></i>${p.name}</span>`).join("")}<small>千元</small></div>
        </section>`;
    }

    // Linear interpolation over a sorted sample. The whiskers are the exact
    // minimum and maximum. No outlier filtering or hidden observations.
    function ranges() {
      const max = 12000;
      return `<section class="lib-panel oc-ranges">${head("套餐金额区间", "每笔 · 中位数")}
        <div class="oc-boxes">${plans
          .map(({ color, name }, i) => {
            const rows = now.filter((r) => r.plan === i).sort((a, b) => a.amount - b.amount);
            function at(q) {
              const n = (rows.length - 1) * q;
              const x = rows[Math.floor(n)].amount;
              return x + (rows[Math.ceil(n)].amount - x) * (n - Math.floor(n));
            }
            const [min, l, mid, h, high] = [0, 0.25, 0.5, 0.75, 1].map(at);
            const note = `最低 ${currency(min)}，下四分位 ${currency(l)}，中位数 ${currency(mid)}，上四分位 ${currency(h)}，最高 ${currency(high)}`;
            return `<button type="button" ${mark(name, rows, note)} title="${note}">
          <span>${name}<b>${currency(mid)}</b></span>
          <span class="oc-box" style="--oc-color:${color}">
            <i style="left:${coord(min / max)};width:${coord((high - min) / max)}"></i>
            <u style="left:${coord(l / max)};width:${coord((h - l) / max)}"></u>
            <b style="left:${coord(mid / max)}"></b></span></button>`;
          })
          .join("")}</div>
        <div class="oc-scale"><small>¥0</small><small>¥6,000</small><small>¥12,000</small></div></section>`;
    }
    function grid() {
      const matrix = plans.map((_, i) =>
        types.map((type) => now.filter((r) => r.plan === i && r.type === type)),
      );
      const max = Math.max(1, ...matrix.flat().map(sumAmounts));
      return `<section class="lib-panel oc-heat">${head("业务构成", "实收金额 · 元")}
        <div class="oc-cross"><i></i>${types.map((t) => `<small>${t}</small>`).join("")}
        ${matrix
          .map(
            (row, i) =>
              `<small>${plans[i].name}</small>${row
                .map(
                  (list, k) =>
                    `<button type="button" ${mark(plans[i].name + " · " + types[k], list)} ${!list.length ? "disabled" : ""} style="--oc-depth:${coord((sumAmounts(list) / max) * 0.24)}">${sumAmounts(list).toLocaleString("zh-CN")}</button>`,
                )
                .join("")}`,
          )
          .join("")}</div>
        <div class="oc-key"><small>低</small><i></i><small>高</small></div></section>`;
    }

    const markup = `<div class="oc-toolbar"><div aria-live="polite"><b>回款分析</b><small>${range(days)} · 对比 ${range(days, days)}</small></div>
      <div class="segmented" role="group" aria-label="回款分析时段">${[7, 14, 30].map((n) => `<button type="button" aria-pressed="${days === n}" data-chart-span="${n}">近 ${n} 天</button>`).join("")}</div></div>
      <section class="lib-panel oc-pulse">${goal()}${bridge()}</section>
      <div class="oc-bottom">${histogram()}${ranges()}${grid()}</div>`;
    return { markup, references };
  }

  function inspect({ title, rows, note, previous }, days) {
    function show(last) {
      const list = last ? previous : rows;
      dialog(
        title,
        `<div class="oc-detail">${previous ? `<div class="segmented" role="group" aria-label="明细期间">${["本期", "上期"].map((p, i) => `<button type="button" data-oc-compare="${i}" aria-pressed="${Boolean(i) === last}">${p}</button>`).join("")}</div>` : ""}
        <small>${range(days, last ? days : 0)} · ${list.length} 笔</small>
        <strong>${currency(sumAmounts(list))}</strong>
        ${note ? `<p>${note}</p>` : ""}
        <div class="oc-list">${
          list
            .map(
              (r) => `<button type="button" data-oc-receipt="${r.id}">
          ${mark(r.client)}<span>${esc(clients[r.client])}<small>${dateLabel(r.date)} · ${plans[r.plan].name} · ${r.type}</small></span>
          <b>${currency(r.amount)}</b>${icon("ChevronRight", 15)}</button>`,
            )
            .join("") || "<p>当期没有匹配的回款单</p>"
        }</div></div>`,
        "oc-dialog",
      );
      for (const b of sheet.querySelectorAll("[data-oc-compare]")) {
        b.onclick = () => {
          show(b.dataset.ocCompare === "1");
          sheet
            .querySelector("[data-oc-compare][aria-pressed=true]")
            .focus({ preventScroll: true });
        };
      }
      // Scope the receipt footer to this comparison, including the previous period.
      sheet.querySelector(".oc-list").onclick = (e) => {
        const row = e.target.closest("[data-oc-receipt]");
        if (!row) return;
        const id = row.dataset.ocReceipt;
        const scroll = sheet.scrollTop;
        receipt(id);
        sheet.querySelector("footer").innerHTML =
          `<button type="button" data-oc-back>${icon("ChevronLeft", 15)}返回明细</button>
          <button type="button" class="primary" data-do="close">关闭</button>`;
        sheet.querySelector("[data-oc-back]").onclick = () => {
          show(last);
          sheet.scrollTop = scroll;
          sheet.querySelector(`[data-oc-receipt="${id}"]`).focus({ preventScroll: true });
        };
      };
    }
    show(false);
  }

  function intro(replay = false) {
    const draw = (id, root, mode, marks) =>
      orbitChartIntro("library-" + id, $(root), mode, marks, replay);
    orbitChartIntro.number("library-amount", $("#lib-charts .lib-kpi > b"), { replay });
    orbitChartIntro.number("library-count", $("#lib-charts .lib-ring > b"), { replay });
    orbitChartIntro.number("library-goal", $(".oc-gauge strong"), { replay });
    draw("line", "#lib-charts .lib-line", "trace", "path:not(:first-child)");
    draw("mix", "#lib-charts .lib-ring", "ring", "i");
    draw("days", "#lib-charts .lib-columns", "rise", "button > i");
    draw("plans", "#lib-charts .lib-bars", "trace", "i");
    draw("goal", ".oc-gauge", "trace", "svg");
    draw("bridge", ".oc-step-grid", (el) => el.closest(".oc-minus") ? "drop" : "rise", ".oc-step > span > i");
    draw("bins", ".oc-bins", "rise", "button > i");
    draw("range", ".oc-boxes", "trace", ".oc-box");
  }

  function bind() {
    const host = $("#oc-analysis");
    let days = 14;
    let view;
    function refresh(n) {
      days = n;
      view = build(n);
      host.innerHTML = view.markup;
    }
    refresh(days);
    intro();
    // Both period selectors operate on the upper and lower charts together.
    $("#lib-charts").addEventListener("click", (e) => {
      if (e.target.closest("[data-chart-replay]")) return intro(true);
      const b = e.target.closest("[data-lib-days]");
      if (b) refresh(Number(b.dataset.libDays));
    });
    host.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const { chartSource, chartSpan } = b.dataset;
      if (chartSpan) {
        document.querySelector(`[data-lib-days="${chartSpan}"]`).click();
        host.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
      }
      if (chartSource != null) inspect(view.references[chartSource], days);
    };
  }
  return { render: () => '<div id="oc-analysis"></div>', bind, intro };
})();
