"use strict";
const orbitCashLab = (() => {
  const sampleGroups = [
    [
      "云端服务",
      "Database",
      38000,
      [
        ["华东计算集群", 3, 13600, true],
        ["对象存储", 10, 4900, true],
        ["边缘加速", 16, 5300, true],
        ["容灾备份", 26, 3200, false],
      ],
    ],
    [
      "市场推广",
      "TrendingUp",
      28000,
      [
        ["渠道投放", 5, 9600, true],
        ["峰会场地", 12, 6800, true],
        ["物料印制", 22, 2100, false],
        ["活动摄影", 24, 2500, false],
      ],
    ],
    [
      "软件订阅",
      "Blocks",
      21000,
      [
        ["设计协作", 2, 6200, true],
        ["销售管理", 8, 4500, true],
        ["工单系统", 11, 2400, true],
        ["安全审计", 25, 2900, false],
      ],
    ],
    [
      "团队差旅",
      "MapPin",
      15000,
      [
        ["杭州 · 客户回访", 3, 3800, true],
        ["苏州 · 技术支持", 8, 2600, true],
        ["北京 · 商务洽谈", 23, 2900, false],
        ["深圳 · 项目验收", 28, 2200, false],
      ],
    ],
  ].map(([name, iconName, amount, items]) => ({ name, iconName, amount, items }));
  const total = (values) => values.reduce((a, b) => a + b, 0);
  const sum = (rows) => total(rows.map((row) => row[2]));
  const money = (value) => "¥" + value.toLocaleString("zh-CN");
  function scale(groups) {
    // Map the entire budget onto 120 arc units. Pending changes shift downstream boundaries.
    const arc = 'd="M 18 160 a142 142 0 0 1 284 0" stroke-width="31" fill="none" pathLength="120"';
    return `<svg viewBox="0 0 320 180" aria-hidden="true">
      <defs><mask id="cl-scale-mask" style="mask-type:alpha"><path ${arc} stroke="currentColor" stroke-dasharray="0.63 0.37"/></mask></defs>
      <g mask="url(#cl-scale-mask)">
      <path ${arc} stroke="var(--line)"/>
      ${groups.map((_, i) => `<path class="cl-piece" ${arc} stroke="var(--cl-${i})"/>`).join("")}
      </g>
      <g class="cl-needle"><path d="M34 160l9 -4v8Z" fill="var(--ink)"/></g>
    </svg>`;
  }
  function mount(root, props = {}, emit = () => {}) {
    const data = props.data;
    const limit = data ? data.limit : 120000;
    const groups = data ? data.groups : sampleGroups;
    const date = data ? data.month : "2026-11";
    const [year,month] = String(date).split("-");
    const last = new Date(Date.UTC(+year,+month,0)).getUTCDate();
    const amount = n => Number.isSafeInteger(n) && n>=0;
    if (data && (!/^\d{4}-(0[1-9]|1[0-2])$/.test(date) || !amount(limit) || !limit ||
      !Array.isArray(groups) || !groups.length || groups.length>4 ||
      !groups.every(g=>g?.id!=null && g.name && amount(g.amount) && Array.isArray(g.items) &&
        g.items.every(t=>Array.isArray(t) && t[0] && Number.isInteger(t[1]) && t[1]>0 && t[1]<=last &&
          amount(t[2]) && typeof t[3]==="boolean") && sum(g.items)<=g.amount) ||
      new Set(groups.map(g=>g.id)).size!==groups.length || total(groups.map(g=>g.amount))>limit)) {
      root.textContent = "暂无可试算的预算记录";
      return;
    }
    let selected = Math.max(0,groups.findIndex(g=>g.id===props.selected)),
      filter = "all",
      undo = null;
    let saved = groups.map((g) => g.amount);
    let plan = saved.slice();
    root.innerHTML = `<div class="cl-wrap">
      <div class="cl-grid">
        <section class="cl-wallet">
          <div class="cl-line"><h3>${icon("Wallet", 19)}${data?esc(data.name||"预算计划"):"运营部预算"}</h3><small>${year} 年 ${month} 月</small></div>
          <div class="cl-arc">${scale(groups)}
            <div><small class="cl-free-label"></small><strong class="cl-reserve"></strong><span>总额 ${money(limit)}</span></div>
          </div>
          <div class="cl-line cl-breakdown"><small>预算科目</small><small class="cl-total"></small></div>
          <div class="cl-choices" role="group" aria-label="选择预算科目">
          ${groups
            .map(
              (
                group,
                i,
              ) => `<button type="button" data-cl-group="${i}" style="--cl-color:var(--cl-${i})">
            <span class="cl-token">${icon(data?sampleGroups[i].iconName:group.iconName, 18)}</span>
            <span class="cl-subject">${esc(group.name)}<small>应付合计 ${money(sum(group.items))}</small></span>
            <b></b>${icon("ChevronRight", 15)}
            </button>`,
            )
            .join("")}
          </div>
        </section>
        <div class="cl-active">
          <section class="cl-edit">
            <div class="cl-line"><h3 class="cl-name"></h3><small class="cl-start"></small></div>
            <div class="cl-line cl-value"><strong class="cl-budget"></strong><span class="cl-note"></span></div>
            <input class="cl-range" type="range" step="${data?1:500}">
            <div class="cl-line"><small class="cl-min"></small><small class="cl-max"></small></div>
            <div class="cl-line cl-controls">
              <small role="status" class="cl-result"></small>
              <button type="button" class="plain" data-cl-undo>${icon("RotateCcw", 15)}<span>还原试算</span></button>
              <button type="button" class="primary" data-cl-save>保存计划</button>
            </div>
          </section>
          <section class="cl-invoices">
            <div class="cl-line"><h3 class="cl-ledger-name"></h3>
              <div class="cl-filter" role="group" aria-label="按支付状态筛选">
              ${[
                ["all", "全部"],
                ["paid", "已付"],
                ["unpaid", "待付"],
              ]
                .map(
                  ([key, name]) => `<button type="button" data-cl-filter="${key}">${name}</button>`,
                )
                .join("")}
              </div>
            </div>
            <ul class="cl-list"></ul>
            <div class="cl-line cl-foot"><small></small><strong></strong></div>
          </section>
        </div>
      </div>
    </div>`;
    const el = (s) => root.querySelector(s);
    const all = (s) => root.querySelectorAll(s);
    const range = el(".cl-range");
    const apply = el("[data-cl-save]");
    const back = el("[data-cl-undo]");
    const result = el(".cl-result");
    function update(message) {
      const group = groups[selected];
      const spent = sum(group.items);
      const free = limit - total(plan);
      const amount = plan[selected];
      const dirty = plan.filter((v, i) => v !== saved[i]).length;
      const steps = +range.max - +range.min;
      range.style.setProperty(
        "--cl-pos",
        steps ? `${((amount - +range.min) * 100) / steps}%` : "0%",
      );
      range.setAttribute("aria-valuetext", money(amount));
      el(".cl-budget").textContent = money(amount);
      el(".cl-note").textContent = "科目结余 " + money(amount - spent);
      el(".cl-start").textContent = "已保存 " + money(saved[selected]);
      el(".cl-total").textContent = "已分配 " + money(limit - free);
      el(".cl-free-label").textContent = dirty ? "试算后待分配" : "待分配";
      el(".cl-reserve").textContent = money(free);
      let from = 0;
      all(".cl-piece").forEach((part, i) => {
        part.style.strokeDashoffset = String(-from);
        const width = plan[i] * 120 / limit;
        part.style.strokeDasharray = `${width} 121`;
        part.toggleAttribute("data-selected", i === selected);
        from += width;
      });
      el(".cl-needle").style.transform = `rotate(${((limit - free) / limit) * 180}deg)`;
      all("[data-cl-group]").forEach((choice, i) => {
        choice.setAttribute("aria-pressed", String(i === selected));
        choice.querySelector("b").textContent = money(plan[i]);
      });
      back.disabled = !dirty && !undo;
      back.querySelector("span").textContent = dirty || !undo ? "还原试算" : "撤销保存";
      apply.disabled = !dirty || !!props.readOnly;
      const status = message || (dirty ? `${dirty} 项待保存` : "计划已保存");
      if (result.textContent !== status) result.textContent = status;
    }
    function ledger() {
      const group = groups[selected];
      const items = group.items.filter((t) => filter === "all" || t[3] === (filter === "paid"));
      el(".cl-ledger-name").textContent = group.name + " · 应付明细";
      all("[data-cl-filter]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.clFilter === filter)),
      );
      el(".cl-list").innerHTML = items
        .map(
          ([name, date, amount, paid], index) =>
            `<li style="--cl-i:${index}"><small>${month}/${String(date).padStart(2, "0")}</small><span>${esc(name)}</span><span class="cl-state ${paid ? "" : "cl-due"}">${paid ? "已付" : "待付"}</span><b>${money(amount)}</b></li>`,
        )
        .join("");
      el(".cl-foot small").textContent = `${items.length} 笔合计`;
      el(".cl-foot strong").textContent = money(sum(items));
    }
    function show(message) {
      const group = groups[selected];
      el(".cl-active").style.setProperty("--cl-color", `var(--cl-${selected})`);
      el(".cl-name").textContent = group.name + " · 预算试算";
      range.setAttribute("aria-label", group.name + "预算（元）");
      // Committed payments set the floor. Other subjects retain their pending allocations.
      range.min = String(sum(group.items));
      range.max = String(limit - total(plan) + plan[selected]);
      range.value = String(plan[selected]);
      range.disabled = range.min === range.max;
      el(".cl-min").textContent = "应付 " + money(+range.min);
      el(".cl-max").textContent = "可调至 " + money(+range.max);
      update(message);
      ledger();
    }
    range.oninput = () => {
      plan[selected] = range.valueAsNumber;
      update();
    };
    all("[data-cl-group]").forEach(
      (button, i) =>
        (button.onclick = () => {
          selected = i;
          show();
          emit("select", {id:groups[selected].id??selected,filter});
        }),
    );
    all("[data-cl-filter]").forEach(
      (button) =>
        (button.onclick = () => {
          if (button.dataset.clFilter === filter) return;
          filter = button.dataset.clFilter;
          ledger();
          emit("select", {id:groups[selected].id??selected,filter});
        }),
    );
    apply.onclick = () => {
      if (data) return emit("request",{action:"save",month:date,
        groups:groups.map((g,i)=>({id:g.id,amount:plan[i]}))});
      undo = saved;
      saved = plan.slice();
      update("计划已保存");
      back.focus({ preventScroll: true });
    };
    back.onclick = () => {
      const cancel = plan.some((v, i) => v !== saved[i]);
      if (!cancel) {
        saved = undo;
        undo = null;
      }
      plan = saved.slice();
      show(cancel ? "已还原试算" : "已撤销保存");
      if (back.disabled)
        (range.disabled ? el("[data-cl-group][aria-pressed=true]") : range).focus();
    };
    show();
    return () => {
      range.oninput = apply.onclick = back.onclick = null;
      all("[data-cl-group],[data-cl-filter]").forEach(b=>b.onclick=null);
    };
  }
  return { mount };
})();
