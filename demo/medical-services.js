// Shared local charge, receipt, dispensing and lot registers. Currency is in cents internally.
const Services = (() => {
  const methods = ["扫码支付", "银行卡", "现金"];
  const settled = "已结算",
    open = "待结算",
    running = "在院记账";
  const pending = "待发药",
    returning = "待退药",
    closed = "已完成";
  let bills, stock, ledger, desk, alt, chosen, checked, method, search, tab;
  function reset() {
    bills = new Map();
    ledger = [];
    // Each item in this small sample has one dispensing lot and its own replenishment target.
    stock = [
      ["示例胶囊 A", "12 粒 / 盒", 2860, 64, 96, 25, "A-01", "2027-03-31"],
      ["示例片剂 B", "24 片 / 盒", 1680, 82, 100, 20, "A-03", "2026-07-08"],
      ["示例颗粒 C", "10 袋 / 盒", 3240, 24, 88, 28, "B-01", "2027-02-28"],
      ["示例滴剂 D", "1 瓶 / 盒", 2550, 63, 80, 18, "B-03", "2027-01-31"],
      ["示例胶囊 E", "20 粒 / 盒", 4630, 25, 90, 24, "C-02", "2026-07-12"],
      ["示例片剂 F", "16 片 / 盒", 1270, 71, 105, 18, "C-04", "2026-12-31"],
    ].map(([name, spec, price, count, target, limit, shelf, expires], i) => ({
      i,
      name,
      spec,
      price,
      count,
      target,
      limit,
      shelf,
      expires,
      lot: "P260" + (i + 1) + "17",
      near: expires <= "2026-07-18",
      held: 0,
    }));
    desk = null;
    alt = false;
    method = methods[0];
    chosen = search = tab = "";
    checked = new Set();
  }
  reset();
  const sum = (items) => items.reduce((a, x) => a + x.price * x.qty, 0);
  const yuan = (cents) =>
    "¥" +
    (cents / 100).toLocaleString("zh-CN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const make = (name, price, qty = 1) => ({ name, price, qty });
  const outpatients = () => state.visits.filter((v) => v.status === "已完成");
  function outpatient(v) {
    const i = +v.id.slice(-3);
    const doctor = doc(v.doctor);
    const items = [
      make("门诊诊查费", 2500),
      make("检查费", 5000 + (i % 5) * 1200),
    ];
    const goods = [i % 6, (i + 3) % 6, ...(i % 2 ? [(i + 1) % 6] : [])].map(
      (idx, k) => ({
        ...make(stock[idx].name, stock[idx].price, k === 0 ? 2 : 1),
        sku: idx,
      }),
    );
    return {
      id: v.id,
      name: v.name,
      sex: v.sex,
      age: v.age,
      owner: doctor.name,
      dept: doctor.dept,
      kind: "门诊",
      time:
        state.logs.find((l) => l.visit === v.id && l.action === "完成接诊")
          ?.time || Clinic.now,
      items: [...items, ...goods],
      goods,
      advance: 0,
      total: sum(items) + sum(goods),
      status: open,
      rx: "",
    };
  }
  let journalStart = 0;
  const lastBed = (p) =>
    p.bed || p.history.find((e) => e.action === "办理出院")?.bed || "";
  function inpatient(p) {
    const days = Math.max(p.days, 1),
      index = +p.id.slice(-2);
    const items = [
      make("住院诊查费", 3500, days),
      make("床位费", 10800, days),
      make("护理费", 6500, days),
      make("检查费", 24800),
      make("检验费", 11650),
    ];
    const total = sum(items);
    return {
      id: p.id,
      name: p.name,
      sex: p.sex,
      age: p.age,
      kind: "住院",
      bed: lastBed(p),
      time: p.history[0].time,
      dept: p.dept,
      items,
      total,
      goods: [],
      rx: "",
      days,
      attending: p.doctor,
      advance: Math.max(0, total + (index % 2 ? 31760 : -46820)),
      status: p.status === "已出院" ? open : running,
    };
  }
  function transaction(b, cents, channel, label, time = Clinic.now) {
    ledger.unshift({
      id: "LS0618" + String(ledger.length + 1).padStart(3, "0"),
      patient: b.id,
      name: b.name,
      dept: b.dept,
      kind: b.kind,
      time,
      cents,
      channel,
      label,
    });
  }
  function settle(b, channel, time = Clinic.now) {
    const diff = b.total - b.advance;
    transaction(b, diff, channel, diff < 0 ? "退预交金" : "结算收款", time);
    b.status = settled;
    b.channel = channel;
    if (b.goods.length) b.rx = pending;
  }
  // The initial on-hand counts are the snapshot after the seeded transactions.
  function sync() {
    const first = !bills.size;
    outpatients().forEach((v, n) => {
      if (bills.has(v.id)) return;
      const b = outpatient(v);
      bills.set(b.id, b);
      if (first && b.time < "09:50") {
        settle(b, methods[n % 3], b.time);
        if (v.time < "09:20") b.rx = n === 28 ? returning : "已发药";
      }
    });
    for (const p of ward.patients) {
      if (!["在院", "已出院"].includes(p.status)) continue;
      const prev = bills.get(p.id);
      if (!prev || (prev.status === running && p.status === "已出院"))
        bills.set(p.id, inpatient(p));
      else if (prev.status === running) prev.bed = p.bed;
    }
    return Array.from(bills.values());
  }
  function account(id) {
    sync();
    const b = bills.get(id);
    if (!b) return null;
    return {
      advance: b.advance / 100,
      total: b.total / 100,
      status: b.status,
      due: b.status === settled ? 0 : due(b) / 100,
    };
  }
  function summary() {
    const all = sync();
    return {
      dispense: all.filter((b) => b.rx === pending).length,
      unpaid: all.filter((b) => b.status === open).length,
      net: ledger.reduce((n, l) => n + l.cents, 0) / 100,
      refund: ledger.reduce((n, l) => n - Math.min(0, l.cents), 0) / 100,
    };
  }
  const finance = () => page === "billing";
  const phase = (b) =>
    finance() ? b.status : [pending, returning].includes(b.rx) ? b.rx : closed;
  const due = (b) => b.refund || b.total - b.advance;
  function select(id) {
    checked.clear();
    method = methods[0];
    chosen = id;
  }
  function route(params) {
    sync();
    alt = params.get("view") === (finance() ? "ledger" : "stock");
    const b = bills.get(params.get("patient"));
    desk = page;
    journalStart = history.state?.journalStart || 0;
    search = history.state?.svcSearch || "";
    const focus = b && (finance() || b.rx);
    tab = alt
      ? finance()
        ? "全部流水"
        : stockGroups[0]
      : focus
        ? phase(b)
        : finance()
          ? open
          : pending;
    select(focus ? b.id : params.has("patient") ? null : "");
    if (finance() && alt && ["门诊", "住院", "退款"].includes(history.state?.svcTab))
      tab = history.state.svcTab;
  }
  function tools() {
    const names = finance()
      ? ["结算工作台", "当日流水"]
      : ["发退药", "库存与效期"];
    return `<div class="seg svc-mode">${names.map((t, i) => `<button data-svc="mode" data-key="${i}" aria-pressed="${!!i === alt}">${icon((finance() ? ["wallet", "receipt"] : ["list-checks", "package"])[i], 16)}${t}</button>`).join("")}</div>`;
  }
  const tag = (label, tone = "teal") =>
    `<span class="tag ${tone}">${label}</span>`;
  function drugs(b) {
    return b.goods.map((item) => ({ ...stock[item.sku], qty: item.qty }));
  }
  function label(b) {
    if (!finance()) return b.rx;
    if (b.status !== open) return b.status;
    return due(b) < 0 ? "待退款" : open;
  }
  function choice(b) {
    const flag = finance() ? (b.status === running ? b.total : due(b)) : b.rx;
    return `<button class="queue-row svc-choice" aria-pressed="${b.id === chosen}" data-svc="choose" data-key="${b.id}" aria-controls="svc-detail">
      <span><b>${esc(b.name)}</b><small>${b.dept} · ${b.id}</small></span>
      <small class="svc-profile">${b.sex} · ${b.age} 岁</small>
      <span>${finance() ? `<b class="${flag < 0 ? "svc-warm" : ""}">${flag < 0 ? "退 " : ""}${yuan(Math.abs(flag))}</b>` : `<b>${b.rx === "已退药" ? "已退药" : b.rx === "已发药" ? "已发药" : b.goods.length + " 项"}</b>`}<small>${finance() ? b.kind : "门诊"} · ${b.time}</small></span>${icon("caret-right", 14)}
    </button>`;
  }
  const match = (b) =>
    !search ||
    [b.name, b.id, b.dept, b.bed, b.bed && Ward.label(ward, b.bed)].some(
      (k) =>
        k &&
        k
          .toLowerCase()
          .replace(/[ ·]/g, "")
          .includes(search.toLowerCase().replace(/[ ·]/g, "")),
    );
  function queue(all, rows) {
    const groups = finance()
      ? [open, settled, running]
      : [pending, returning, closed];
    const { visible, html } = medicalPage(rows, {
      label: finance() ? "费用单据" : "取药队列",
      sizes: [12, 24, 48],
      compact: true,
      anchor: Math.max(0, rows.findIndex((b) => b.id === chosen)),
      onTurn(first, size, resize) {
        if (!resize) select(rows[first].id);
        content();
        saveView();
      },
    });
    const prompt = finance() ? "姓名、科室、编号或床号" : "姓名、科室或编号";
    return `<section class="panel svc-list">
      ${headline(finance() ? "费用单据" : "取药队列", `<small>${rows.length} ${finance() ? "笔" : "张"}</small>`)}
      <label class="find">${icon("magnifying-glass", 17)}<input type="search" id="svc-query" aria-label="搜索${prompt}" placeholder="搜索${prompt}" value="${esc(search)}"></label>
      <div class="tabs">${groups.map((k) => `<button data-svc="tab" data-key="${k}" aria-pressed="${tab === k}">${k} <small>${all.filter((b) => phase(b) === k && match(b)).length}</small></button>`).join("")}</div>
      <div class="svc-rows">${visible.map(choice).join("") || empty("暂无相符单据")}</div>${html}
    </section>`;
  }
  function identity(b) {
    return `<div class="identity svc-who">
    <span class="initial">${esc(b.name[0])}</span>
    <div><b>${esc(b.name)}</b><small>${b.sex} · ${b.age} 岁 · ${b.dept}</small></div>${tag(label(b), [returning, "待退款"].includes(label(b)) ? "amber" : "teal")}
    </div>
    <div class="svc-pair"><div><small>${b.kind === "门诊" ? "就诊编号" : "住院编号"}</small>${b.id}</div><div><small>${b.kind === "门诊" ? "接诊医生" : "住院天数"}</small>${b.owner || b.days + " 天"}</div>
      <div class="svc-wide">${b.owner ? "<small>完成接诊</small>" + b.time : "<small>住院医生</small>" + b.attending}</div>
    </div>${b.bed ? `<div class="svc-bed">${icon("bed", 16)}<div><small>${b.status === running ? "当前床位" : "出院时床位"}</small>${Ward.label(ward, b.bed)}</div>${b.status === running ? more("beds?bed=" + b.bed, "定位") : ""}</div>` : ""}`;
  }
  function button(action, title, cls = "btn primary", key = "") {
    return `<button class="${cls}" data-svc="${action}" data-key="${key}">${title}</button>`;
  }
  const moneyLine = (name, cents) =>
    `<div class="svc-money"><span>${name}</span><b>${yuan(cents)}</b></div>`;
  function financeDetail(b) {
    const paid = b.status === settled,
      live = b.status === running;
    const refund = due(b) < 0,
      advance = b.advance;
    const tx = ledger.filter((l) => l.patient === b.id);
    const balance = paid ? tx[0].cents : due(b);
    const split = b.items
      .map(
        (x, i) =>
          `<i style="flex:${x.qty * x.price};--key:var(--series-${i % 5})"></i>`,
      )
      .join("");
    const title = paid
      ? balance < 0
        ? "本次已退"
        : "本次已收"
      : live
        ? "记账总额"
        : refund
          ? "本次应退"
          : advance
            ? "本次补收"
            : "本次应收";
    const channel = refund ? b.channel || "原路退回" : method;
    return `<section class="panel svc-bill" id="svc-detail" tabindex="-1">
      ${headline(b.kind + "费用明细", b.kind === "门诊" ? link(b.id, "就诊记录") : more("admissions?patient=" + b.id, "住院记录"))}
      ${identity(b)}
      <div class="table-wrap"><table><thead><tr><th>项目</th><th>数量</th><th>单价</th><th class="svc-wide">费用占比</th><th>金额</th></tr></thead><tbody>
      ${b.items.map((x, i) => `<tr><td><i style="--key:var(--series-${i % 5})"></i>${x.name}</td><td>${x.qty}</td><td>${yuan(x.price)}</td><td class="svc-wide">${(((x.qty * x.price) / b.total) * 100).toFixed(1)}%</td><td>${yuan(x.qty * x.price)}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="svc-breakdown">${moneyLine("费用合计", b.total)}<div aria-hidden="true">${split}</div></div>
      ${b.rx ? `<div class="svc-foot"><small>${b.rx}</small>${more("pharmacy?patient=" + b.id, "药房记录")}</div>` : ""}
    </section>
    <aside class="svc-stack">
    <section class="panel svc-settle">
      <div class="svc-ticket">
        <div class="svc-shape"></div>
        <div>${icon("wallet", 21)} ${title}</div><strong>${yuan(Math.abs(live ? b.total : balance))}</strong>
        <span>${esc(b.name)} · ${b.id}</span>
      </div>
      <div class="svc-pay">
        ${moneyLine("项目合计", b.total)}
        ${advance ? moneyLine("预交金", advance) : ""}
        ${advance ? moneyLine("抵扣金额", Math.min(advance, b.total)) : ""}
        ${b.refund ? moneyLine("退药金额", Math.abs(b.refund)) : ""}
        ${
          live
            ? `<p class="note">出院办理后可结算</p>`
            : paid
              ? `<div class="svc-history">${tx.map((l) => `<div><b>${l.label} · ${l.channel}</b><small>${l.id} · ${l.time} · ${yuan(Math.abs(l.cents))}</small></div>`).join("")}</div>`
              : `
          ${refund ? `<div class="svc-money"><span>退款方式</span><b>${channel}</b></div>` : `<div class="svc-methods">${methods.map((m, i) => `<button aria-pressed="${method === m}" data-svc="pay" data-key="${i}">${icon(["barcode", "wallet", "receipt"][i], 20)}${m}</button>`).join("")}</div>`}
          ${button("review", icon("seal-check", 17) + (refund ? "核对退款" : "核对收款"))}
        `
        }
      </div>
    </section>
    ${tx.length && !paid ? `<section class="panel svc-origin">${headline("原收款")}<small>${tx[0].id} · ${tx[0].channel} · ${yuan(tx[0].cents)}</small></section>` : ""}
    </aside>`;
  }

  // The small illustrations are keyed to the packaging type, never to a patient.
  function pack(s) {
    const type = s.i % 4;
    const paths = [
      '<g transform="rotate(36 24 24)"><rect x="15" y="6" width="18" height="36" rx="9"/><path d="M15 24h18v9a9 9 0 0 1-18 0Z" fill="currentColor"/><path d="M20 18v-2q0-4 4-5"/></g>',
      '<g transform="rotate(28 24 24)"><rect x="11" y="6" width="26" height="36" rx="4"/>' +
        [13, 24, 35]
          .map(
            (y) =>
              `<circle cx="18.5" cy="${y}" r="3.3"/><circle cx="29.5" cy="${y}" r="3.3" fill="currentColor" fill-opacity=".25"/>`,
          )
          .join("") +
        "</g>",
      '<path d="m9 13 11-6 19 5v24l-11 6-19-5Z M9 13l19 5 11-6 M28 18v24"/><path d="m9 24 19 5v9L9 33Z" fill="currentColor" fill-opacity=".35"/>',
      '<path d="M19 10L22 4h4l3 6v7q7 3 7 8v14q0 3-3 3H15q-3 0-3-3V25q0-5 7-8Z M19 11h10 M19 17h10"/><path d="M12 25h24v11H12z" fill="currentColor" fill-opacity=".4"/>',
    ];
    return `<span class="svc-pack" aria-hidden="true" style="--key:var(--${["accent", "chart-2-ink", "chart-3-ink", "accent"][type]})"><svg width="33" height="33" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">${paths[type]}</svg></span>`;
  }
  const low = (s) => s.count < s.limit;
  function meter(s) {
    const pct = (100 * s.count) / s.target;
    return `<div class="svc-meter ${low(s) ? "svc-warm" : ""}"><div><b>${s.count}</b> / ${s.target} 盒</div><div class="svc-rail" style="--ratio:${Math.min(100, pct)}%;--min:${(100 * s.limit) / s.target}%" aria-hidden="true"><i></i></div><small>预警线 ${s.limit} 盒</small></div>`;
  }
  function verified(b) {
    return b.goods.every(
      ({ sku, qty }) =>
        checked.has(sku) && (b.rx === returning || stock[sku].count >= qty),
    );
  }
  function pharmacyDetail(b) {
    const items = drugs(b),
      isReturn = b.rx === returning,
      actionable = phase(b) !== closed;
    const ready = verified(b);
    return `<section class="panel svc-rx" id="svc-detail" tabindex="-1">
      ${headline("门诊处方", more("billing?patient=" + b.id, "费用单据"))}
      ${identity(b)}
      <div class="svc-rx-header"><b>${actionable ? "逐项核对" : "药品明细"}</b><small aria-live="polite">${actionable ? checked.size + " / " + items.length + " 项" : "共 " + items.length + " 项"}</small></div>
      <div class="svc-items">${items
        .map(
          (s) => `<label class="svc-item">
        ${pack(s)}<span><b>${s.name}</b><small>${s.spec} · 货位 ${s.shelf}</small></span>
        <span class="svc-wide"><small>批号</small>${s.lot}</span>
        <span class="svc-wide ${s.near ? "svc-warm" : ""}"><small>有效期至</small>${s.expires}</span>
        <b>${s.qty} 盒</b>
        ${actionable ? `<input type="checkbox" data-verify="${s.i}" aria-label="核对${s.name}" ${checked.has(s.i) ? "checked" : ""}>` : ""}
      </label>`,
        )
        .join("")}</div>
      <div class="svc-commit">
        ${
          actionable
            ? `<small>${isReturn ? "退药后转入待核验区，退款单同步至收费结算。" : items.some((s) => s.count < s.qty) ? "可用库存不足，请先核对批次。" : "核对药品与数量后可登记发药。"}</small>
          <button class="btn primary" data-svc="review" ${ready ? "" : "disabled"}>${icon("seal-check", 17)}${isReturn ? "登记退药" : "登记发药"}</button>`
            : `<span>${icon("check-circle")} ${b.rx} · ${b.rxTime || b.time}</span>${b.rx === "已发药" ? button("review", "申请退药", "btn") : more("billing?patient=" + b.id, b.status === open ? "办理退款" : "查看退款")}`
        }
      </div>
    </section>
    <aside class="svc-stack"><section class="panel">
     ${headline("本单库存", button("stock", "全部库存 " + icon("caret-right", 14), "more"))}
     <div class="svc-hold">${items
       .map(
         (s) => `<div>
       <div class="svc-line"><b>${s.name}</b>${low(s) ? tag("库存偏低", "amber") : tag(s.shelf, "quiet")}</div>
       <small>批号 ${s.lot}</small>
       ${meter(s)}</div>`,
       )
       .join("")}</div>
    </section>
    <section class="panel svc-alert">${headline("库存提醒", icon("warning-circle", 18))}
    ${button("low", `低于预警线 <b>${stock.filter(low).length} 个品种</b>${icon("caret-right", 15)}`, "other-row")}
    ${button("near", `30 天内到期 <b>${stock.filter((s) => s.near).length} 个批次</b>${icon("caret-right", 15)}`, "other-row")}
    </section></aside>`;
  }
  const stockGroups = ["全部批次", "低库存", "临近效期", "待核验"];
  function inventory() {
    const tests = [() => true, low, (s) => s.near, (s) => s.held];
    const rows = stock.filter(tests[stockGroups.indexOf(tab)] || tests[0]);
    return `<section class="panel svc-inventory">
      ${headline("药品库存", "<small>库存水位按各品种目标量计算</small>")}
      <div class="tabs">${stockGroups.map((k, i) => `<button aria-pressed="${tab === k}" data-svc="tab" data-key="${k}">${k} <small>${stock.filter(tests[i]).length}</small></button>`).join("")}</div>
      <div class="svc-lots">${
        rows
          .map(
            (s) => `<article>
      <div class="svc-line">${pack(s)}<div><b>${s.name}</b><small>${s.spec}</small></div>${low(s) ? tag("低库存", "amber") : tag("充足")}</div>
      ${meter(s)}
      <div class="svc-money"><span>货位 · 批号</span><b>${s.shelf} · ${s.lot}</b></div>
      <div class="svc-money"><span>有效期至</span><b class="${s.near ? "svc-warm" : ""}">${s.near ? "临期 · " : ""}${s.expires}</b></div>
      <div class="svc-money"><span>退药待核验</span><b>${s.held} 盒</b></div></article>`,
          )
          .join("") || empty("暂无匹配批次")
      }</div>
    </section>`;
  }
  function saveView() {
    if (alt) {
      history.replaceState({ svcTab: tab, journalStart }, "", location.href);
    } else {
      history.replaceState({ svcSearch: search }, "",
        "#" + page + (chosen ? "?patient=" + chosen : ""));
    }
  }
  function journal() {
    const groups = ["全部流水", "门诊", "住院", "退款"];
    const rows = ledger
      .filter(
        (l) =>
          tab === groups[0] ||
          l.kind === tab ||
          (tab === "退款" && l.cents < 0),
      )
      .sort((a, b) => b.time.localeCompare(a.time));
    const { visible, start, html } = medicalPage(rows, {
      label: "当日流水",
      anchor: journalStart,
      onTurn(first) {
        journalStart = first;
        content();
        saveView();
      },
    });
    journalStart = start;
    return `<section class="panel svc-inventory">
      ${headline(tab + " · " + rows.length + " 笔", `<b>净额 ${yuan(rows.reduce((n, l) => n + l.cents, 0))}</b>`)}
      <div class="tabs">${groups.map((k) => `<button aria-pressed="${k === tab}" data-svc="tab" data-key="${k}">${k}</button>`).join("")}</div>
      ${
        rows.length
          ? `<div class="table-wrap"><table class="svc-journal"><thead><tr><th>时间</th><th>流水号</th><th>姓名</th><th>业务</th><th>方式</th><th>金额</th><th>单据</th></tr></thead><tbody>
      ${visible.map((l) => `<tr><td>${l.time}</td><td>${l.id}</td><td>${esc(l.name)}</td><td>${l.kind} · ${l.label}</td><td>${l.channel}</td><td class="${l.cents < 0 ? "svc-warm" : ""}">${l.cents < 0 ? "−" : "+"}${yuan(Math.abs(l.cents))}</td><td>${more("billing?patient=" + l.patient, l.patient)}</td></tr>`).join("")}
      </tbody></table></div>${html}`
          : empty("暂无流水")
      }
    </section>`;
  }
  function render() {
    if (page !== desk) route(new URLSearchParams());
    const all = sync().filter((b) => finance() || b.rx);
    if (alt) return finance() ? journal() : inventory();
    const rows = all
      .filter((b) => match(b) && phase(b) === tab)
      .sort((a, b) => a.time.localeCompare(b.time));
    if (chosen !== null && !rows.some((b) => b.id === chosen))
      select(rows[0]?.id || "");
    const b = bills.get(chosen);
    return `<div class="svc-grid">${queue(all, rows)}${b ? (finance() ? financeDetail(b) : pharmacyDetail(b)) : `<section class="panel svc-blank">${empty(chosen === null ? "找不到对应单据，请重新选择" : search ? "调整搜索条件以查看其他单据" : "当前队列已处理完毕")}</section>`}</div>`;
  }
  function review(b) {
    const refund = due(b) < 0;
    const op = finance()
      ? refund
        ? "退款"
        : "收款"
      : b.rx === pending
        ? "发药"
        : b.rx === returning
          ? "退药"
          : "申请退药";
    const note = finance()
      ? `${refund ? b.channel || "原路退回" : method} · ${yuan(Math.abs(due(b)))}`
      : op === "申请退药"
        ? "发起整单退药，药品将进入待退药队列。"
        : `${drugs(b)
            .map((s) => s.name + " × " + s.qty + " 盒")
            .join("、")}`;
    openDialog(
      "确认" + op + "？",
      `<p class="note svc-wrap">${esc(b.name)} · ${b.id}<br>${note}</p><footer><button class="btn" data-action="close">取消</button>${button("apply", "确认" + op, "btn primary", b.id)}</footer>`,
    );
  }
  function apply(b) {
    if (!dialog.open || !b || b.id !== chosen) return;
    if (finance() && b.status === open) {
      if (b.refund) {
        transaction(b, b.refund, b.channel, "药品退款");
        b.status = settled;
      } else settle(b, due(b) < 0 ? "原路退回" : method);
    } else if (!finance() && b.rx === "已发药") {
      b.rx = returning;
    } else if (!finance() && [returning, pending].includes(b.rx)) {
      const back = b.rx === returning;
      if (!verified(b)) return;
      b.goods.forEach((item) => {
        if (back) stock[item.sku].held += item.qty;
        else stock[item.sku].count -= item.qty;
      });
      if (back) {
        b.refund = -sum(b.goods);
        b.status = open;
      }
      b.rx = back ? "已退药" : "已发药";
      b.rxTime = Clinic.now;
    } else return;
    dialog.close();
    search = "";
    tab = phase(b);
    select(b.id);
    renderRail();
    content();
    saveView();
    focusSelection();
    toast(
      b.id +
        " · " +
        label(b) +
        (b.rx === "已退药" && !finance() ? "，待退款" : ""),
    );
  }
  function focusSelection() {
    const row = $(".svc-choice[aria-pressed=true]");
    const detail = $("#svc-detail");
    if (detail && matchMedia("(max-width:850px)").matches) {
      detail.focus({ preventScroll: true });
      detail.scrollIntoView({ block: "start" });
    } else if (row) {
      row.focus({ preventScroll: true });
      row.scrollIntoView({ block: "nearest" });
    }
  }
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-svc]");
    if (!target) return;
    const { svc, key } = target.dataset;
    const b = bills.get(chosen);
    if (svc === "review") return review(b);
    if (svc === "apply") return apply(bills.get(key));
    if (["mode", "low", "near", "stock"].includes(svc)) {
      if (svc === "mode" && alt === Boolean(+key)) return;
      alt = key !== "0";
      journalStart = 0;
      tab = alt
        ? finance()
          ? "全部流水"
          : stockGroups[svc === "near" ? 2 : svc === "low" ? 1 : 0]
        : phase(b || { status: open, rx: pending });
      search = "";
      history.replaceState(
        null,
        "",
        "#" +
          page +
          (alt
            ? "?view=" + (finance() ? "ledger" : "stock")
            : chosen
              ? "?patient=" + chosen
              : ""),
      );
      shell();
      $(".svc-mode [aria-pressed=true]").focus({ preventScroll: true });
      main.scrollIntoView({ block: "start" });
      return;
    }
    if (svc === "tab") {
      tab = key;
      if (!alt) select("");
      journalStart = 0;
    }
    if (svc === "choose") select(key);
    if (svc === "pay") method = methods[+key];
    const pos = $(".svc-rows")?.scrollTop;
    content();
    if (svc === "tab" || svc === "choose") saveView();
    if ($(".svc-rows") && svc !== "tab")
      $(".svc-rows").scrollTop = pos;
    if (svc === "choose") focusSelection();
    else
      $(`[data-svc="${svc}"][data-key="${key}"]`)?.focus({
        preventScroll: true,
      });
  });
  document.addEventListener("input", (e) => {
    if (e.target.id !== "svc-query" || e.isComposing) return;
    search = e.target.value;
    select("");
    const pos = e.target.selectionStart;
    content();
    saveView();
    const field = $("#svc-query");
    field.focus({ preventScroll: true });
    field.setSelectionRange(pos, pos);
  });
  document.addEventListener("change", (e) => {
    const key = e.target.dataset.verify;
    if (key === undefined) return;
    if (e.target.checked) checked.add(+key);
    else checked.delete(+key);
    const b = bills.get(chosen);
    $(".svc-rx-header small").textContent =
      checked.size + " / " + b.goods.length + " 项";
    $(".svc-commit button").disabled = !verified(b);
  });
  function afterRender() {
    const row = $(".svc-choice[aria-pressed=true]");
    if (row)
      row.parentElement.scrollTop = Math.max(
        0,
        row.offsetTop -
          row.parentElement.offsetTop -
          row.parentElement.clientHeight / 2,
      );
  }
  return { render, route, reset, tools, summary, account, afterRender };
})();
