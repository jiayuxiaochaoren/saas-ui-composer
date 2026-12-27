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

  function inspect({ title, rows, note, previous, date, paginate = false }, days) {
    function show(last, page = 1, size = 10) {
      const list = last ? previous : rows;
      const pager = paginate && list.length > 10
        ? orbitPagination({ total:list.length, size, page, label:title, compact:true }) : null;
      dialog(
        title,
        `<div class="oc-detail">${previous ? `<div class="segmented" role="group" aria-label="明细期间">${["本期", "上期"].map((p, i) => `<button type="button" data-oc-compare="${i}" aria-pressed="${Boolean(i) === last}">${p}</button>`).join("")}</div>` : ""}
        <small>${date || range(days, last ? days : 0)} · ${list.length} 笔</small>
        <strong>${currency(sumAmounts(list))}</strong>
        ${note ? `<p>${note}</p>` : ""}
        <div class="oc-list">${
          (pager ? list.slice(pager.start,pager.end) : list)
            .map(
              (r) => `<button type="button" data-oc-receipt="${r.id}">
          ${mark(r.client)}<span>${esc(clients[r.client])}<small>${dateLabel(r.date)} · ${plans[r.plan].name} · ${r.type}</small></span>
          <b>${currency(r.amount)}</b>${icon("ChevronRight", 15)}</button>`,
            )
            .join("") || "<p>当期没有匹配的回款单</p>"
        }</div>${pager?.html || ""}</div>`,
        "oc-dialog",
      );
      if (pager) {
        const navigation = sheet.querySelector(".orbit-pager");
        navigation.onclick = event => {
          const button = event.target.closest("[data-page-to]");
          if (!button) return;
          show(last, Number(button.dataset.pageTo), pager.size);
          sheet.querySelector('.orbit-pager [aria-current="page"]').focus();
        };
        navigation.onchange = event => {
          const next = Number(event.target.value);
          show(last, Math.floor(pager.start/next)+1, next);
          sheet.querySelector("[data-page-size]").focus();
        };
      }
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
          show(last,page,size);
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

  // The comparison is independent of the catalog's shared 7 / 14 / 30 day range.
  // Simulate availability on the view only. Drill-down always uses original IDs.
  function quality(single=false) {
    const root = $("#oc-quality");
    const measured = single && Object.hasOwn(originalProps, "unit");
    if (measured) {
      const {unit,asOf,rows,days,plans:groups}=originalProps;
      const keys = new Set();
      if (typeof unit!=="string" || !unit.trim() || /[<>&"']/.test(unit) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(asOf) || !Number.isFinite(Date.parse(asOf)) ||
          new Date(asOf).toISOString().slice(0,10)!==asOf || ![14,60].includes(days) ||
          !Array.isArray(groups) || groups.length!==3 || new Set(groups).size!==3 ||
          groups.some(g=>typeof g!=="string" || !g.trim()) || !Array.isArray(rows) ||
          originalProps.additive===false || originalProps.mixedCurrency || originalProps.exclusive===false)
        throw TypeError("趋势对照需要三组可累计读数、有效截止日和 14 或 60 天范围");
      for(const r of rows) {
        const key = String(r.id);
        if (keys.has(key) || !(Number.isFinite(r.id) || (typeof r.id==="string" && key.trim())) ||
            r.day>0 || r.amount<0 || r.visible===false || r.authorized===false)
          throw TypeError("记录需要唯一编号、非负数值和可见权限");
        keys.add(key);
      }
    }
    const measure = measured ? value=>value.toLocaleString("zh-CN",{maximumFractionDigits:10})+
      (originalProps.unit?" "+originalProps.unit:"") : currency;
    const amountLabel = measured ? "合计" : "实收";
    const average = n=> measured ? Number(n.toFixed(2)) : Math.round(n);
    const params = new URLSearchParams(location.search);
    const direct = params.get("item") === "chart-quality";
    const languages = OrbitComponents.expressions;
    const kinds = { line: "折线", area: "面积", bar: "柱形" };
    const scenarios = { normal: "常规", dense: "高密度", gaps: "部分缺报", empty: "无数据" };
    const choice = (key, options, fallback) =>
      direct && Object.hasOwn(options, params.get(key)) ? params.get(key) : fallback;
    const entries = (options) => Object.entries(options)
      .map(([key, o]) => `<option value="${key}">${o.name || o}</option>`).join("");
    let kind = choice("kind", kinds, "area");
    if (direct && !single) $("#lib-charts").before(root);
    else if (!single) {
      const jump = document.createElement("button");
      jump.type = "button";
      jump.className = "plain oq-jump";
      jump.innerHTML = `图表对照 ${icon("ChevronDown", 14)}`;
      $("#jump-charts h2").append(jump);
      jump.onclick = () => {
        root.scrollIntoView({ block: "start" });
        root.focus({ preventScroll: true });
      };
    }

    root.innerHTML = `<div class="oq-toolbar">
      <h3 id="oq-title">回款趋势对照</h3>
      <label>视觉语言<select id="oq-expression">${entries(languages)}</select></label>
      <label>数据<select id="oq-scenario">${entries(scenarios)}</select></label>
      <div class="segmented" role="group" aria-label="切换图形">
        ${Object.entries(kinds).map(([k, title]) =>
          `<button type="button" data-oq-kind="${k}">${title}</button>`).join("")}
      </div>
    </div>
    <div class="oq-body">
      <div class="oq-main">
        <div class="oq-summary"></div>
        <div class="oq-plot" tabindex="0" role="slider" aria-label="每日回款，方向键选日期，按住 Shift 选区间，回车查看明细，Esc 取消区间" aria-valuemin="1"></div>
        <div class="oq-window">
          <button type="button" class="plain oq-peak"></button>
          <span role="status"></span>
          <button type="button" class="plain oq-anchor">选择区间</button>
        </div>
      </div>
      <div class="oq-reading">
        <div class="oq-day"><b></b>
          <button type="button" aria-label="前一天" data-oq-step="-1">${icon("ChevronLeft", 16)}</button>
          <button type="button" aria-label="后一天" data-oq-step="1">${icon("ChevronRight", 16)}</button>
        </div>
        <div class="oq-amount"></div>
        <button type="button" class="oq-drill"><span>查看明细</span>${icon("ArrowRight", 15)}</button>
      </div>
    </div>
    <div class="lib-empty" hidden>${icon("Inbox", 26)}
      <strong>暂无回款数据</strong><small>当前为无数据示例</small>
      <button type="button">恢复常规数据</button>
    </div>`;

    const language = $("#oq-expression");
    const scenario = $("#oq-scenario");
    language.value = choice("expression", languages, "airy");
    scenario.value = choice("scenario", scenarios, "normal");
    const plot = root.querySelector(".oq-plot");
    const empty = root.querySelector(".lib-empty");
    const drill = root.querySelector(".oq-drill");
    const anchorButton = root.querySelector(".oq-anchor");
    const peakButton = root.querySelector(".oq-peak");
    const status = root.querySelector(".oq-window span");
    let anchor = null, drag = null;
    const steps = root.querySelectorAll("[data-oq-step]");
    let days, mean, tokens, xAt, yAt, indexAt;
    let selected = 0;
    let shown = null;

    const bound = single && Array.isArray(originalProps.rows);
    if (bound) {
      root.querySelector("#oq-title").textContent = originalProps.title ?? (measured?"指标趋势":"回款趋势");
      scenario.value = originalProps.days === 60 ? "dense" : "normal";
      scenario.closest("label").remove();
      language.closest("label").remove();
      if(measured){
        empty.querySelector("strong").textContent = "暂无数据";
        plot.setAttribute("aria-label","每日读数，方向键选日期，按住 Shift 选区间，回车查看明细，Esc 取消区间");
      }
      empty.querySelector("small").textContent = measured?"当前范围暂无记录":"当前范围暂无入账记录";
      empty.querySelector("button").hidden = true;
    }
    function render() {
      tokens = OrbitComponents.chartTokens(language.value);
      for (const [k, v] of Object.entries({ ...languages[language.value].tokens, ...tokens }))
        root.style.setProperty("--" + k, v);
      root.querySelectorAll("[data-oq-kind]").forEach(button =>
        button.setAttribute("aria-pressed", button.dataset.oqKind === kind));
      empty.hidden = scenario.value !== "empty";
      root.querySelector(".oq-body").hidden = !empty.hidden;
      if (!empty.hidden) {
        anchor = null;
        days = null;
        selected = 0;
        plot.replaceChildren();
        return;
      }

      const count = scenario.value === "dense" ? 60 : 14;
      const offset = days?.[selected]?.offset ?? 0;
      selected = Math.max(0, count - 1 + offset);
      days = Array.from({ length: count }, (_, i) => {
        const offset = i + 1 - count;
        const date = dateLabel(dayKey(offset));
        const rows = period(1, -offset);
        if (!rows.length || scenario.value === "gaps" && [-9, -8, -3].includes(offset))
          return { date, offset };
        const amounts = plans.map((_, idx) => sumAmounts(rows.filter(r => r.plan === idx)));
        return { date, offset, rows, amounts, value: sumAmounts(rows) };
      });
      const valid = days.filter(day => day.rows);
      if (!valid.length) {
        empty.hidden=false;
        root.querySelector(".oq-body").hidden=true;
        plot.replaceChildren();
        days=null;
        return;
      }
      const total = valid.reduce((sum, day) => sum + day.value, 0);
      mean = total / valid.length;
      const missing = count - valid.length;
      const peak = valid.reduce((a,b) => a.value >= b.value ? a : b);
      peakButton.textContent = "峰值 " + peak.date + " · " + measure(peak.value);
      peakButton.onclick = () => { anchor = null; choose(days.indexOf(peak)); plot.focus(); };
      root.querySelector(".oq-summary").innerHTML = `<div>
        <small>${range(count)} · ${missing ? `${valid.length} 天${amountLabel}，${single && originalProps.rows ? "缺报" : "模拟缺报"} ${missing} 天` : `近 ${count} 天${amountLabel}`}</small>
        <strong>${measure(total)}</strong>
      </div>
      <div class="oq-legend"><span>${amountLabel}</span><span>其中${plans[0].name}</span>
        <span>${missing ? "已报日均" : "日均"} ${measure(average(mean))}</span>
      </div>`;
      draw();
    }

    // Draw in CSS pixels so stroke widths, labels and end caps survive resizing.
    function draw() {
      const w = plot.clientWidth, h = plot.clientHeight;
      if (!w || !h || !days) return;
      const left = measured ? 54 : 39, right = 18, bottom = h - 30, top = 13;
      const space = w - left - right;
      const slot = space / days.length;
      const inset = kind === "bar" ? slot / 2 : 0;
      const stride = (space - 2 * inset) / (days.length - 1);
      xAt = i => left + inset + stride * i;
      indexAt = x => Math.max(0, Math.min(days.length - 1, Math.round((x - left - inset) / stride)));
      const max = Math.max(...days.map(d => d.value ?? 0));
      const step = measured ? (max/4 || 1) : (Math.ceil(max / 4000) * 1000 || 1000);
      yAt = value => bottom - (bottom - top) * value / (step * 4);
      const grid = Array.from({ length: 5 }, (_, i) => {
        const y = yAt(i * step);
        return `<text x="${left - 10}" y="${y + 4}" text-anchor="end">${i ? measured ? (i*step).toLocaleString("zh-CN",{notation:"compact",maximumSignificantDigits:3}) : i * step / 1000 + "k" : "0"}</text>
          <path d="M${left} ${y} H${w - right}" stroke="var(--muted)" opacity="var(--chart-grid-opacity)"/>`;
      }).join("");
      const intervals = Math.max(1, Math.min(6, Math.floor((space - 2 * inset) / 64)));
      const dates = Array.from({ length: intervals + 1 }, (_, i) => {
        const idx = Math.round((days.length - 1) * i / intervals);
        return `<text x="${xAt(idx)}" y="${h - 6}" text-anchor="middle">${days[idx].date}</text>`;
      }).join("");
      const points = days.map((d, i) => d.rows ? [xAt(i), yAt(d.value)] : null);
      const subset = days.map((d, i) => d.rows ? [xAt(i), yAt(d.amounts[0])] : null);
      const curve = tokens["chart-curve"];
      const bar = Math.min(52, slot * parseFloat(tokens["chart-bar"]) / 100);
      const r = Math.min(bar / 2, parseFloat(tokens["chart-radius"]));
      // Each fill closes at its own endpoints. An absent day stays blank in every mode.
      let marks = "";
      for (let i = 0; i < points.length; i++) {
        if (!points[i]) {
          marks += `<path d="M${xAt(i)-3} ${bottom} h6" stroke="var(--muted)" stroke-width="2"/>`;
          continue;
        }
        const [x, y] = points[i];
        if (kind === "bar") {
          marks += `<path class="oq-bar" fill="url(#oq-column)" d="M${x-bar/2} ${bottom} V${y+r} q0 -${r} ${r} -${r} h${bar-2*r} q${r} 0 ${r} ${r} V${bottom} Z"/>`;
          continue;
        }
        if (!points[i+1]) {
          let start = i;
          while (points[start-1]) start--;
          const path = chartPath(points.slice(start,i+1), curve);
          if (kind === "area")
            marks += `<path class="oq-area" d="${path} V${bottom} H${xAt(start)} Z" fill="url(#oq-fill)"/>`;
          marks += `<path class="oq-line" d="${path}" fill="none" stroke="var(--accent)" stroke-width="var(--chart-stroke)"/>`;
        }
      }
      plot.innerHTML = `<svg aria-hidden="true" width="${w}" height="${h}">
        <defs><linearGradient id="oq-column" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="var(--accent)" stop-opacity=".94"/>
          <stop offset=".39" stop-color="var(--accent)" stop-opacity=".31"/>
          <stop offset="1" stop-color="var(--accent)" stop-opacity=".15"/>
        </linearGradient>
        <linearGradient id="oq-fill" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="var(--accent)" stop-opacity="${Math.max(.06, Number(tokens["chart-area-opacity"]))}"/>
          <stop offset="1" stop-color="var(--accent)" stop-opacity=".01"/>
        </linearGradient></defs>
        ${grid} ${dates}
        <g class="oq-band"></g>
        <g stroke-linejoin="round" stroke-linecap="round">${marks}
          <path d="M${left} ${yAt(mean)} H${w-right}" stroke="var(--muted)" stroke-dasharray="1 4"/>
          <path class="oq-subset" d="${chartPath(subset,curve)}" fill="none" stroke="var(--chart-2-ink)" stroke-width="1.75" stroke-dasharray="var(--chart-dash)"/>
        </g>
        <g class="oq-marker"></g>
      </svg>`;
      shown = null;
      plot.setAttribute("aria-valuemax", days.length);
      choose(selected);
    }

    function read(i) {
      if (shown === i) return;
      shown = i;
      const day = days[i];
      const x = xAt(i), dot = parseFloat(tokens["chart-dot"]);
      const y = day.rows ? yAt(day.value) : 0;
      const match = day.rows ? yAt(day.amounts[0]) : 0;
      const pinned = days[selected];
      plot.querySelector(".oq-marker").innerHTML = `
        ${i !== selected && pinned.rows
          ? `<circle cx="${xAt(selected)}" cy="${yAt(pinned.value)}" r="${dot}" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>` : ""}
        <path d="M${x} 7 V${plot.clientHeight-30}" stroke="var(--ink)" opacity=".4" stroke-dasharray="${i === selected ? "none" : "3 3"}"/>
        ${day.rows ? `<circle cx="${x}" cy="${y}" r="${dot+5}" fill="var(--accent)" opacity=".14"/>
          <circle cx="${x}" cy="${y}" r="${dot+1}" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>
          <path d="M${x} ${match-dot-1} l${dot+1} ${dot+1} l-${dot+1} ${dot+1} l-${dot+1} -${dot+1} Z" fill="var(--chart-2-ink)" stroke="var(--surface)" stroke-width="1.5"/>` : ""}`;
      root.querySelector(".oq-day b").textContent = day.date + (i === selected ? " · 已选" : " · 预览");
      const preview = i !== selected;
      const group = selection();
      drill.disabled = preview || !group.rows.length;
      const caption = preview ? "点击图表选中日期" : group.multiple ? "查看区间明细" : "查看明细";
      drill.setAttribute("aria-label", preview ? caption : "查看 " + group.date + (measured?" 明细":" 回款明细"));
      drill.querySelector("span").textContent = caption;
      // Reserve the same rows for missing days. Resizing under the pointer
      // would otherwise move the plot and cancel the temporary reading.
      root.querySelector(".oq-amount").innerHTML = `
        <strong>${day.rows ? measure(day.value) : "—"}</strong>
        <small>${day.rows ? "较日均 " + (measured ? ((average(day.value-mean)>0?"+":"")+measure(average(day.value-mean))) : signed(day.value - Math.round(mean))) : "当日缺报，未计入日均"}</small>
        <div>${plans.map((plan,k) =>
          `<div><span>${plan.name}</span><b>${day.rows ? measure(day.amounts[k]) : "—"}</b></div>`).join("")}</div>`;
    }

    function selection() {
      const start = Math.min(anchor ?? selected, selected);
      const end = Math.max(anchor ?? selected, selected);
      const range = days.slice(start,end+1);
      const date = days[start].date + (start === end ? "" : "–" + days[end].date);
      return { start,end,date, multiple:start!==end,
        rows:range.flatMap(day=>day.rows || []), missing:range.filter(day=>!day.rows).length };
    }
    function choose(i) {
      selected = i;
      const { start,end,date,rows,missing,multiple } = selection();
      const band = plot.querySelector(".oq-band");
      const half = (xAt(1)-xAt(0))/2;
      const x = Math.max(measured ? 54 : 39, xAt(start)-half);
      const x2 = Math.min(plot.clientWidth-18,xAt(end)+half);
      band.innerHTML = multiple
        ? `<rect x="${x}" y="8" width="${x2-x}" height="${plot.clientHeight-38}" fill="var(--accent)" opacity=".1"/>
           <path d="M${xAt(anchor)} 8 V${plot.clientHeight-30}" stroke="var(--accent)" stroke-dasharray="3 3"/>` : "";
      peakButton.hidden = anchor !== null;
      anchorButton.textContent = anchor === null ? "选择区间" : "清除区间";
      status.textContent = multiple
        ? date + " · " + (rows.length ? measure(sumAmounts(rows)) : "—") + (missing ? " · 缺报 " + missing + " 天" : "")
        : anchor === null ? "拖选或 Shift + 方向键" : date + " 起，选择另一日";
      const day = days[i];
      plot.setAttribute("aria-valuenow", i+1);
      plot.setAttribute("aria-valuetext", day.date + (day.rows
        ? `，${amountLabel} ${measure(day.value)}，其中${bound && originalProps.plans ? originalProps.plans[0] : "企业版"} ${measure(day.amounts[0])}` : "，缺报"));
      steps[0].disabled = !i;
      steps[1].disabled = i === days.length - 1;
      shown = null;
      read(i);
    }
    anchorButton.onclick = () => {
      anchor = anchor === null ? selected : null;
      choose(selected);
      plot.focus({preventScroll:true});
    };
    const pointAt = e => indexAt(e.clientX - plot.getBoundingClientRect().left);
    plot.onpointerdown = e => {
      if (e.button || !e.isPrimary) return;
      drag = {id:e.pointerId, start:pointAt(e), x:e.clientX, moved:false, anchor, selected};
      plot.setPointerCapture(e.pointerId);
    };
    plot.onpointermove = e => {
      if (drag?.id === e.pointerId && (drag.moved || Math.abs(e.clientX-drag.x)>5)) {
        drag.moved = true;
        anchor = drag.start;
        choose(pointAt(e));
      } else if (e.pointerType === "mouse") read(pointAt(e));
    };
    plot.onpointerup = e => {
      if (drag?.id !== e.pointerId) return;
      choose(pointAt(e));
      drag = null;
    };
    plot.onpointercancel = () => {
      if (!drag) return;
      anchor = drag.anchor;
      choose(drag.selected);
      drag = null;
    };
    plot.onpointerleave = () => read(selected);
    plot.onclick = e => {
      if (!e.detail) drill.click();
    };
    plot.onkeydown = e => {
      if (e.key === "Escape") {
        anchor = null;
        return choose(selected);
      }
      const keys = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1, Home: -days.length, End: days.length };
      if (e.key === "Enter") {
        e.preventDefault();
        read(selected);
        return drill.click();
      }
      if (!Object.hasOwn(keys, e.key)) return;
      e.preventDefault();
      if (e.shiftKey && anchor === null) anchor = selected;
      choose(Math.min(days.length-1, Math.max(0, selected + keys[e.key])));
    };
    drill.onclick = () => {
      const {date,rows,multiple,missing} = selection();
      if (single && rows.length) return originalEmit("select",{date,ids:rows.map(row=>row.id),missing});
      if (rows.length) inspect({ title: multiple ? "区间回款" : "当日回款", rows, date,
        note: missing ? missing + " 天缺报，仅统计已报日期。" : "", paginate:multiple });
    };
    steps.forEach(button => button.onclick = () => choose(selected + Number(button.dataset.oqStep)));
    root.querySelectorAll("[data-oq-kind]").forEach(button => button.onclick = () => {
      kind = button.dataset.oqKind;
      render();
    });
    language.onchange = render;
    scenario.onchange = () => { anchor = null; render(); };
    empty.querySelector("button").onclick = () => {
      scenario.value = "normal";
      render();
      plot.focus({ preventScroll: true });
    };
    render();
    const observer = new ResizeObserver(draw);
    observer.observe(plot);
    return () => observer.disconnect();
  }

  function bind() {
    quality();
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
  const renderItem = () => '<section id="oc-quality" class="lib-panel" tabindex="-1" aria-labelledby="oq-title"></section>';
  return { render: () => '<div id="oc-analysis"></div>'+renderItem(), bind, intro, renderItem, bindItem:()=>quality(true) };
})();
