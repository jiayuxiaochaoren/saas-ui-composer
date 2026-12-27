"use strict";
// Live gallery and isolated mounts share the same grouped panels and feedback states.
const orbitCatalogPanels = (() => {
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  const standalone = typeof originalEmit === "function";
  if (Object.hasOwn(props, "content"))
    return portableView(props, renderGroups);
  function renderGroups(id, c, { text, records, command }) {
    if (id !== "widgets") throw TypeError("此面板未定义 content 接口");
    const empty = (message) => `<small>${text(message ?? "暂无记录")}</small>`;
    const groups = records(c.groups);
    if (!groups.length) return empty(c.empty);
    return `<div class="lib-pairs lib-content" id="widgets">${groups.map(group => {
      const rows = records(group.rows).map(row => {
        const a = command(row, group);
        const start = a?.navigation ? `<button ${a.attrs}` : "<div";
        const end = a?.navigation ? "</button>" : "</div>";
        const detail = row.description == null ? "" : `<small>${text(row.description)}</small>`;
        const value = row.value == null ? "" : `<strong>${text(row.value)}</strong>`;
        const status = row.status == null ? "" : `<small>${text(row.status)}</small>`;
        const action = !a ? "" : a.navigation
          ? `<span class="sr-only">${a.label}</span>${Scene.icon("caret-right",14)}`
          : `<button ${a.attrs}>${a.label}</button>`;
        return `${start} class="lib-entry">${Scene.icon("stack",17)}
          <span><b>${text(row.label)}</b>${detail}</span>
          ${value || status ? `<span class="lib-readout">${value}${status}</span>` : ""}${action}${end}`;
      }).join("");
      return `<section class="lib-panel"><div class="lib-between"><h3>${text(group.label)}</h3></div>
        ${rows || empty(group.empty ?? c.empty)}</section>`;
    }).join("")}</div>`;
  }
  const items = [
    { id: "widgets", title: "业务列表", keywords: "商机排行 到期队列 最近回款 近期回访", icon: "Rows3" },
    {
      id: "feedback",
      title: "反馈状态",
      keywords: "空结果 请求失败 重试 字段校验 只读权限 示例",
      icon: "CircleAlert",
    },
    {
      id: "chart-panels",
      title: "回款图表组",
      keywords: "实收趋势 套餐回款占比 每日入账 套餐贡献",
      icon: "ChartColumn",
    },
  ];
  const safe = (v) => esc(String(v ?? ""));
  const known = new Map();
  function remember(s, key) {
    if (!((typeof key === "string" && key.trim()) || Number.isFinite(key)))
      throw TypeError("缺少记录编号");
    const id = s + "-" + String(key);
    if (known.has(id)) throw TypeError("记录编号重复");
    known.set(id, key);
    return safe(key);
  }
  function customer(name) {
    if (typeof name !== "string" || !name.trim()) throw TypeError("缺少客户名称");
    const i = clients.indexOf(name);
    return i < 0 ? clients.push(name) - 1 : i;
  }
  function localAmount(n) {
    if (!Number.isFinite(n) || n < 0) throw TypeError("请提供非负金额");
    return n;
  }
  function defaultVisits() {
    return [
      { id: 7, day: 0, title: "续费报价确认", time: "09:30–10:30", client: 15 },
      { id: 12, day: 1, title: "采购进度回访", time: "11:30–12:30", client: 10 },
      { id: 17, day: 2, title: "席位需求确认", time: "17:00–18:00", client: 11 },
    ];
  }
  const link = (key, label) =>
    `<button class="plain link" data-view="${key}">${label}${icon("ArrowUpRight", 14)}</button>`;
  const panel = (title, body, action = "") =>
    `<section class="lib-panel"><div class="lib-between"><h3>${title}</h3>${action}</div>${body}</section>`;
  const entry = (left, label, sub, right, attr) =>
    `<button class="lib-entry" ${attr}>${left}<span><b>${esc(label)}</b><small>${esc(sub)}</small></span>${right}${icon("ChevronRight", 14)}</button>`;
  function payments(rows, custom = false) {
    return rows
      .map((r) =>
        entry(
          mark(r.client),
          clients[r.client],
          r.id + " · " + (custom ? r.plan : plans[r.plan].name),
          `<span class="type ${safe(r.type)}">${safe(r.type)}</span><b>${currency(r.amount)}</b>`,
          custom ? `data-lib-payment="${remember("payment", r.id)}"` : `data-receipt="${r.id}"`,
        ),
      )
      .join("");
  }
  function lineChart(data) {
    const max = Math.max(...data),
      min = Math.min(...data);
    const scale = Math.max(1, max - min);
    const points = data
      .map((y, i) => [(i * 320) / (data.length - 1), 76 - ((y - min) / scale) * 61].join(" "))
      .join(" L");
    return `<svg viewBox="0 0 320 100" preserveAspectRatio="none" aria-hidden="true" class="lib-line">
      <path d="M0 15H320 M0 45H320 M0 75H320" fill="none" stroke="var(--line)" stroke-dasharray="3 5"/>
      <path d="M${points} V100 H0 Z" fill="url(#lib-fill)"/>
      <defs><linearGradient id="lib-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".22"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".015"/></linearGradient></defs>
      <path d="M${points}" stroke="var(--accent)" stroke-width="2.3" fill="none" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    </svg>`;
  }
  function distribution(rows) {
    const overall = sumAmounts(rows);
    const names = props.plans ?? plans.map(p=>p.name);
    return names.map((name, i) => {
      const amount = sumAmounts(rows.filter((r) => r.plan === i));
      const fraction = overall ? amount / overall : 0;
      const color = props.colors?.[i];
      return {
        name: safe(name),
        color: typeof color === "string" && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color)
          ? color : plans[i]?.color ?? `var(--chart-${i+1},hsl(${Math.round(i*137.5)%360} 55% 49%))`,
        amount,
        fraction,
        share: overall ? (fraction * 100).toFixed(1) + "%" : "—",
      };
    });
  }
  const measured = Object.hasOwn(props, "unit");
  const measure = measured ? value=>value.toLocaleString("zh-CN",{maximumFractionDigits:10})+
    (props.unit?" "+safe(props.unit):"") : value=>currency(value);
  function bars(parts) {
    return `<div class="lib-bars">${parts.map((p) => `<div><span>${p.name}</span><div><i style="background:${p.color};width:${p.fraction*100}%"></i></div><b>${measure(p.amount)}</b></div>`).join("")}</div>`;
  }
  function widgets() {
    const data = props.data;
    known.clear();
    const top = (rows) => (rows ?? []).slice(0, 3).map((r) => ({ ...r, client: customer(r.client) }));
    const empty = data ? '<div class="lib-empty">暂无记录</div>' : "";
    const ranked = (data ? (data.deals ?? []) : leads)
      .slice()
      .sort((a, b) => localAmount(b.amount) - localAmount(a.amount))
      .slice(0, 3);
    const first = data ? top(ranked) : ranked;
    const visits = data
      ? top(data.visits)
      : standalone
        ? defaultVisits()
        : orbitSchedule.upcoming().slice(0, 3);
    const due = data ? top(data.renewals) : renewals;
    const paid = data
      ? top(data.payments).map((r) => ({ ...r, amount: localAmount(r.amount) }))
      : receipts.slice(0, 3);
    return `<div id="widgets" tabindex="-1" class="lib-pairs">
      ${panel("商机排行", first.map((l) => entry(avatarFor(l.owner), clients[l.client], l.owner + " · " + (data ? l.stage : stages[l.stage]), `<b>${currency(localAmount(l.amount))}</b>`, `data-lib-lead="${remember("lead", l.id ?? leads.indexOf(l))}"`)).join("") || empty, link("pipeline", "销售管道"))}
      ${panel(
        "到期队列",
        due
          .slice(0, 3)
          .map((r, i) =>
            entry(
              mark(r.client),
              clients[r.client],
              r.name + " · " + dateLabel(data ? r.date : dayKey(r.days)) + " 到期",
              `<span class="type ${r.note ? "is-followed" : "is-pending"}">${r.note ? "已跟进" : "待跟进"}</span>`,
              `data-lib-ticket="${remember("ticket", data ? r.id : i)}"`,
            ),
          )
          .join("") || empty,
        link("renewal", "续费跟进"),
      )}
      ${panel("最近回款", payments(paid, !!data) || empty, link("ledger", "回款明细"))}
      ${panel("近期回访", visits.map((e) => entry(`<span class="lib-date">${safe(dateLabel(data ? e.date : dayKey(e.day)))}</span>`, e.title, clients[e.client], `<small>${safe(e.time)}</small>`, `data-lib-visit="${remember("visit", e.id)}"`)).join("") || '<div class="lib-empty">暂无回访安排</div>', link("schedule", "跟进日程"))}
    </div>`;
  }
  let days = [7, 14, 30].includes(props.days) ? props.days : 14;
  function dateAt(offset) {
    if (!props.asOf) return dayKey(offset);
    const start = Date.parse(props.asOf + "T00:00:00Z");
    if (!Number.isFinite(start)) throw TypeError("请提供 YYYY-MM-DD 格式的截止日期");
    return new Date(start + offset * 86400000).toISOString().slice(0, 10);
  }
  function charts(n = days) {
    const custom = ["rows","plans","labels"].some(k=>Object.hasOwn(props,k));
    const ledger = custom ? props.rows ?? [] : receipts;
    if(measured && (!Array.isArray(props.rows) || !Array.isArray(props.plans) ||
        typeof props.unit!=="string" || !props.unit.trim() || ![7,14,30].includes(props.days) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(props.asOf) || dateAt(0)!==props.asOf ||
        props.complete===false || props.additive===false || props.mixedCurrency || props.exclusive===false ||
        props.rows.some(r=>r?.authorized===false || r?.visible===false)))
      throw TypeError("分组图表需要同一单位、两期完整可累计明细及有效截止日");
    const labels = measured ? {trend:props.title??"合计趋势",share:"分组占比",daily:"每日合计",
      contribution:"分组贡献", ...props.labels,overview:""} : props.labels ?? {};
    const spans=[7,14,30].filter(d=>!measured || d<=props.days);
    if (props.plans !== undefined && (!Array.isArray(props.plans) || !props.plans.length ||
        !props.plans.every(s=>typeof s==="string" && s.trim()) ||
        new Set(props.plans).size!==props.plans.length)) throw TypeError("请提供独立且不重复的分组名称");
    const count = props.plans?.length ?? plans.length;
    if (
      custom &&
      (!Array.isArray(ledger) ||
        ledger.some(
          (r) =>
            !Number.isInteger(r?.day) ||
            r.day > 0 ||
            !Number.isFinite(r.amount) ||
            r.amount < 0 ||
            !Number.isInteger(r.plan) || r.plan<0 || r.plan>=count,
        ))
    )
      throw TypeError("回款记录需包含 day、amount 和 plan");
    const rows = ledger.filter((r) => r.day > -n);
    const amounts = custom
      ? Array.from({ length: n }, (_, i) => sumAmounts(rows.filter((r) => r.day === 1 - n + i)))
      : dailyAmounts.slice(-n);
    const parts = distribution(rows);
    const highest = Math.max(...amounts);
    const gap = sumAmounts(rows) - sumAmounts(ledger.filter((r) => r.day <= -n && r.day > -2 * n));
    let cursor = 0;
    const stops = parts.map(p=>{
      const start=cursor;
      cursor+=p.fraction*100;
      return `${p.color} ${start}% ${cursor}%`;
    });
    const fill = !highest ? "var(--line)" : parts.length===1 ? parts[0].color : `conic-gradient(${stops.join(",")})`;
    return `<div class="lib-range" id="chart-panels" tabindex="-1"${measured?' style="margin-top:0"':""}><button class="plain lib-replay" type="button" data-chart-replay aria-label="重播图表入场动效" title="重播图表入场动效">${icon("RotateCcw", 15)}<span>重播动效</span></button><div class="segmented">${spans.map((k) => `<button data-lib-days="${k}" aria-pressed="${k === n}">近 ${k} 天</button>`).join("")}</div></div>
      <div class="lib-pairs">
      ${panel(
        safe(labels.trend ?? "实收趋势"),
        `<div class="lib-kpi"><b>${measure(sumAmounts(rows))}</b><small>较上期 ${gap >= 0 ? "+" : ""}${measure(gap)}</small></div>${lineChart(amounts)}
        <div class="lib-between"><small>${dateLabel(dateAt(1 - n))}</small><small>${dateLabel(dateAt(0))}</small></div>`,
      )}
      ${panel(safe(labels.share ?? (custom ? "分组金额占比" : "套餐回款占比")), `<div class="lib-share"><div class="lib-ring"><i aria-hidden="true" style="background:${fill}"></i><b>${rows.length} ${measured?"条":"笔"}</b></div><div>${parts.map((p, i) => `<button data-lib-plan="${i}" data-range="${n}"><i style="background:${p.color}"></i>${p.name}<b>${p.share}</b>${icon("ChevronRight", 13)}</button>`).join("")}</div></div>`)}
      ${panel(
        safe(labels.daily ?? "每日入账"),
        `<div class="lib-columns">${amounts.map((a, i) => `<button data-lib-date="${1 - n + i}" data-range="${n}" aria-label="${dateAt(1 - n + i)} · ${measure(a)}" title="${dateLabel(dateAt(1 - n + i))} · ${measure(a)}"><i style="height:${(a / Math.max(1, highest)) * 100}%"></i></button>`).join("")}</div>
        <div class="lib-between"><small>${dateLabel(dateAt(1 - n))}</small><small>${dateLabel(dateAt(0))}</small></div>`,
        `<small>最高 ${measure(highest)}</small>`,
      )}
      ${panel(safe(labels.contribution ?? (custom ? "分组贡献" : "套餐贡献")), bars(parts), labels.overview==="" ? "" : link("overview", safe(labels.overview ?? "回款概览")))}
      </div>`;
  }
  function feedback() {
    return `<div class="lib-pairs" id="feedback" tabindex="-1">
      ${panel("空结果", `<div id="lib-zero"><div class="lib-empty">${icon("Inbox", 25)}没有匹配的回款记录<button data-lib="clear">清空筛选</button></div></div>`, '<small id="lib-scope">客户 · 星河网络</small>')}
      ${panel("请求失败与重试", `<div id="lib-fail" role="status"><div class="lib-empty">${icon("CircleAlert", 25)}暂时无法加载最近回款<button data-lib="retry">${icon("RefreshCw", 15)}重新加载</button></div></div>`, "<small>本地模拟</small>")}
      ${panel(
        "字段校验",
        `<label class="lib-verify">回款单号<input id="lib-receipt" maxlength="16" value="RC-" aria-describedby="lib-message" autocomplete="off"></label>
        <div id="lib-message" role="status"></div>`,
        `<button class="plain link" data-lib="fill">填入示例</button>`,
      )}
      ${panel(
        "只读权限",
        `<label class="lib-verify">订阅套餐<select disabled><option>企业版</option></select></label>
        <small class="lib-info">${icon("UserRound", 14)}当前岗位仅可查看套餐</small>`,
        `<button class="plain link" data-lib-form>编排权限页 ${icon("ArrowRight", 14)}</button>`,
      )}
    </div>`;
  }
  function validate() {
    const input = $("#lib-receipt");
    const record = receipts.find((r) => r.id === input.value.trim().toUpperCase());
    input.setAttribute("aria-invalid", String(!record));
    $("#lib-message").innerHTML = record
      ? `<button class="plain link" data-receipt="${record.id}">${icon("CircleCheck", 15)}${clients[record.client]} · ${currency(record.amount)}${icon("ArrowRight", 14)}</button>`
      : `<small class="lib-info lib-red">${icon("CircleAlert", 14)}${/^RC-\d{5}$/i.test(input.value.trim()) ? "未找到对应单号" : "请输入 RC- 和 5 位数字"}</small>`;
  }
  function feedbackAction(action) {
    switch (action) {
      case "clear":
        $("#lib-zero").innerHTML = payments(receipts.slice(0, 2));
        $("#lib-scope").textContent = "全部客户";
        break;
      case "retry": {
        const mount = $("#lib-fail");
        mount.setAttribute("aria-busy", "true");
        mount.innerHTML =
          '<div class="lib-empty">' + orbitLoading.spinner(23, "spokes") + "正在重新加载…</div>";
        setTimeout(() => {
          if (mount.isConnected) {
            mount.innerHTML = payments(receipts.slice(0, 2));
            mount.setAttribute("aria-busy", "false");
          }
        }, 1200);
        break;
      }
      case "fill":
        $("#lib-receipt").value = receipts[0].id;
        validate();
        break;
    }
  }
  function renderItem(id) {
    if (id === "widgets") return `<div id="live-lists">${widgets()}</div>`;
    if (id === "feedback") return feedback();
    if (id === "chart-panels") return `<div id="lib-charts">${charts()}</div>`;
    throw new RangeError("未知组件 " + id);
  }
  function bindItem(section, id) {
    function intro(replay = false) {
      const draw = (id, root, mode, marks) =>
        orbitChartIntro("library-" + id, $(root), mode, marks, replay);
      orbitChartIntro.number("library-amount", $("#lib-charts .lib-kpi > b"), { replay });
      orbitChartIntro.number("library-count", $("#lib-charts .lib-ring > b"), { replay });
      draw("line", "#lib-charts .lib-line", "trace", "path:not(:first-child)");
      draw("mix", "#lib-charts .lib-ring", "ring", "i");
      draw("days", "#lib-charts .lib-columns", "rise", "button > i");
      draw("plans", "#lib-charts .lib-bars", "trace", "i");
    }
    if (id === "chart-panels") intro();
    const input = section.querySelector("#lib-receipt");
    if (input) {
      input.oninput = validate;
      validate();
    }
    const click = (event) => {
      const b = event.target.closest("button");
      if (!b || props.disabled || (props.readOnly && !(measured && id==="chart-panels"))) return;
      const d = b.dataset;
      if (d.view) return originalEmit("open", { view: d.view });
      if ("libForm" in d) return originalEmit("open", { view: "permissions" });
      if (d.lib) return feedbackAction(d.lib);
      if ("chartReplay" in d) return intro(true);
      if (d.libDays) {
        days = Number(d.libDays);
        $("#lib-charts").innerHTML = charts(days);
        intro();
        section.querySelector('[data-lib-days="' + days + '"]').focus({ preventScroll: true });
        return originalEmit("change", { days });
      }
      if (d.range)
        return originalEmit(
          "select",
          d.libPlan !== undefined
            ? { days, plan: Number(d.libPlan) }
            : { days, day: Number(d.libDate), date: dateAt(Number(d.libDate)) },
        );
      for (const [key, type] of [
        ["libLead", "lead"],
        ["libTicket", "ticket"],
        ["libVisit", "visit"],
        ["libPayment", "payment"],
      ]) {
        if (d[key] !== undefined)
          return originalEmit("select", { type, id: known.get(type + "-" + d[key]) });
      }
    };
    section.addEventListener("click", click);
    return () => {
      section.removeEventListener("click", click);
      if (input) input.oninput = null;
    };
  }
  return { items, renderItem, bindItem, widgets, payments, charts, feedback, validate, feedbackAction };
})();
