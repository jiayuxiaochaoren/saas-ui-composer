"use strict";
// Finance uses the actual Orbit ledger. The service desk is a separate local shift sample.
const orbitCardLibrary = (() => {
  const ph = Scene.icon;
  const items = [
    ["dc-money", "回款入口卡", "金额 总览 凹角 下钻 财务 KPI", "Wallet"],
    ["dc-volume", "微趋势卡", "接待会话 折线 火花线", "ChartSpline"],
    ["dc-flag", "重点指标卡", "超时 待接手 高优先级", "CircleAlert"],
    ["dc-capacity", "容量刻度卡", "负载 坐席 占用率 分段 进度", "ChartColumn"],
    ["dc-wait", "点阵时段卡", "等待时间 时长 分时 响应", "Timer"],
    ["dc-summary", "AI 摘要卡", "丝带 流线 交接 队列 洞察 处理", "MessageSquare"],
  ].map(([id, title, keywords, icon]) => ({ id, title, keywords, icon }));

  // Completed 1-hour intervals. The weighted average is computed from sessions, not samples.
  const hours = [
    [38, 3],
    [61, 5],
    [87, 7],
    [115, 9],
    [92, 6],
    [72, 4],
    [86, 5],
    [129, 10],
    [146, 12],
    [112, 8],
    [98, 7],
    [76, 4],
    [93, 6],
    [68, 4],
    [41, 3],
  ];
  const cases = [
    ["松果科技", "发票抬头变更", "21 分钟", "发票尚未开具，待核对新的开票信息。"],
    ["折线实验室", "续费后席位未更新", "18 分钟", "客户已续费，需核对授权席位与同步记录。"],
    ["方糖创意", "账单金额差异", "16 分钟", "请对照本月增购明细核实差额。"],
  ];
  const total = hours.reduce((n, [v]) => n + v, 0);
  const mean = hours.reduce((n, [v, t]) => n + v * t, 0) / total;
  const peak = hours.reduce((max, row, i) => (row[1] > hours[max][1] ? i : max), 0);
  const stamp = (i) => (i + 7).toString().padStart(2, "0") + ":00";
  const padded = (n) => String(n).padStart(2, "0");
  function money() {
    return Object.entries(paymentTypes)
      .map(([key, name], i) => {
        const rows = receipts.filter((r) => r.day > -30 && (key === "all" || r.type === key));
        const prior = receipts.filter(
          (r) => r.day <= -30 && r.day > -60 && (key === "all" || r.type === key),
        );
        const diff = (sumAmounts(rows) / sumAmounts(prior) - 1) * 100;
        return `<button type="button" data-dc-type="${key}" title="查看${name}明细" class="dc-account">
        <span class="dc-skin" aria-hidden="true"><i></i></span><span class="dc-entry">${ph("arrow-up-right", 22)}</span>
        <span class="dc-name">${i ? name + "回款" : "全部回款"}<small>${rows.length} 笔</small></span>
        <strong>${currency(sumAmounts(rows))}</strong>
        <span class="dc-change"><b>${ph(diff < 0 ? "arrow-down-right" : "arrow-up-right", 15)}${Math.abs(diff).toFixed(1)}%</b><span>较上期</span></span>
      </button>`;
      })
      .join("");
  }
  function spark() {
    const points = hours.map(([v], i) => [i * 10, 62 - v * 0.36]);
    const path = points.reduce(
      (d, [x, y], i) =>
        i ? d + ` C${x - 5} ${points[i - 1][1]},${x - 5} ${y},${x} ${y}` : `M${x} ${y}`,
      "",
    );
    return `<svg viewBox="-1 0 142 63" aria-hidden="true" preserveAspectRatio="none">
      <defs><linearGradient id="dc-af" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".19"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      <path d="${path}L140 63H0Z" fill="url(#dc-af)"/><path d="${path}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round"/>
    </svg>`;
  }
  // Uneven spacing at the fold gives the lines depth without an illustration or glow.
  function ribbon() {
    const strands = Array.from({ length: 18 }, (_, i) => {
      const t = i / 17;
      const opacity = 0.32 + 0.58 * Math.sin(Math.PI * t) ** 0.7;
      const points = [
        -16,
        40 + 58 * t,
        96,
        41 + 98 * t,
        120 + 10 * t,
        169 - 173 * t,
        254 - 44 * t,
        74 - 52 * t,
        384 - 65 * t,
        10 + 137 * t,
        489,
        86 - 53 * t,
      ].map(Math.round);
      return `<path opacity="${opacity.toFixed(2)}" d="M${points.slice(0, 2).join(" ")} C${points.slice(2, 8).join(" ")} S${points.slice(8).join(" ")}"/>`;
    });
    return `<svg class="dc-ribbon" viewBox="0 0 460 128" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="dc-thread" gradientUnits="userSpaceOnUse" x1="0" x2="460">
          <stop stop-color="var(--dc-thread)" stop-opacity="0"/>
          <stop offset=".26" stop-color="var(--accent)" stop-opacity=".67"/>
          <stop offset=".48" stop-color="var(--dc-tint)"/>
          <stop offset=".67" stop-color="var(--accent)" stop-opacity=".92"/>
          <stop offset=".84" stop-color="var(--dc-thread)" stop-opacity=".56"/>
          <stop offset="1" stop-color="var(--dc-thread)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <g class="dc-strands" stroke="url(#dc-thread)" stroke-width="1.1">${strands.join("")}</g>
    </svg>`;
  }
  function waiting() {
    return `<section id="dc-wait" class="dc-tile" tabindex="-1" aria-label="分时首次响应">
      <div class="dc-line"><h3>首次响应时长</h3><small>高峰 ${stamp(peak)} · ${hours[peak][1]} 分钟</small></div>
      <div class="dc-clock"><strong>${mean.toFixed(1)}</strong><span>分钟<small>今日平均</small></span>
        <div class="dc-controls">
          <button type="button" data-dc-step="-1" aria-label="上一小时">${icon("ChevronLeft", 15)}</button>
          <output aria-live="off"></output>
          <button type="button" data-dc-step="1" aria-label="下一小时">${icon("ChevronRight", 15)}</button>
        </div></div>
      <div class="dc-dots" role="group" aria-label="按小时查看平均首次响应时长">
      ${hours
        .map(
          (
            [v, t],
            i,
          ) => `<button type="button" data-dc-hour="${i}" aria-pressed="false" aria-label="${stamp(i)}，平均 ${t} 分钟，接待 ${v} 次">
          <span aria-hidden="true">${Array.from({ length: t }, (_, k) => `<i style="--tone:${(1 - k / 16).toFixed(2)}"></i>`).join("")}</span>
          <small>${stamp(i).slice(0, 2)}</small></button>`,
        )
        .join("")}
      </div></section>`;
  }
  function queue() {
    return `<section id="dc-summary" tabindex="-1" aria-label="值班摘要">
      <div class="dc-line"><h3>${ph("stack", 21)}AI 值班摘要</h3><small>模拟摘要</small></div>
      <div class="dc-hero"><strong>${padded(cases.length)}</strong><span>条超时会话<small>等待接手</small></span></div>
      ${ribbon()}
      <div class="dc-queue" role="group" aria-label="选择超时会话">
      ${cases
        .map(
          (
            [who, what, when],
            i,
          ) => `<button type="button" data-dc-case="${i}" aria-pressed="${i === 0}" aria-controls="dc-reason">
        <i aria-hidden="true"></i><span><b>${what}</b><small>${who}</small></span><span class="dc-age">${when}</span></button>`,
        )
        .join("")}
      </div>
      <p id="dc-reason">${cases[0][3]}</p>
      <div class="dc-bar"><button type="button" data-dc-claim></button><span role="status"></span></div>
    </section>`;
  }
  function render() {
    return `<div class="dc-stage">
      <div class="dc-sub"><h3>订阅回款</h3><small>11 月 1 日 – 30 日</small>
        <button type="button" class="plain lib-replay" data-card-replay aria-label="重播卡片入场动效" title="重播卡片入场动效">${icon("RotateCcw", 15)}<span>重播动效</span></button>
      </div>
      <div id="dc-money" tabindex="-1" role="group" aria-label="进入对应回款明细">${money()}</div>
      <div class="dc-sub"><h3>客服值班</h3><small>今日 · 07:00 – 22:00 · 模拟数据</small></div>
      <div class="dc-service">
        <div class="dc-overview">
          <section class="dc-tile" id="dc-volume" tabindex="-1" aria-label="接待会话">
            <div class="dc-line"><i>${ph("chats-circle", 19)}</i><small>今日累计</small></div>
            <span>接待会话</span><strong>${total.toLocaleString("en-US")}</strong>
            <small>峰值 ${Math.max(...hours.map(([v]) => v))} 次 / 小时</small>${spark()}
          </section>
          <button type="button" class="dc-tile" id="dc-flag" aria-controls="dc-summary">
            <span class="dc-line"><i>${ph("timer", 19)}</i><span>定位会话 ${ph("arrow-right", 14)}</span></span>
            <span>超时待接手</span><strong>${padded(cases.length)}</strong><small>已等待 15 分钟以上</small>
          </button>
          <section class="dc-tile" id="dc-capacity" tabindex="-1" aria-label="坐席使用情况">
            <div class="dc-line"><i>${ph("users-three", 19)}</i><small>41 / 50 人</small></div>
            <span>坐席占用率</span><strong>82<em>%</em></strong>
            <div class="dc-gauge" role="meter" aria-label="坐席占用率" aria-valuemin="0" aria-valuemax="50" aria-valuenow="41">${"<i></i>".repeat(25)}</div>
          </section>
        </div>
        ${waiting()}${queue()}
      </div></div>`;
  }

  function bind(root) {
    const one = (s) => root.querySelector(s);
    const find = (s) => [...root.querySelectorAll(s)];
    const claim = one("[data-dc-claim]"),
      rows = find("[data-dc-case]"),
      cols = find("[data-dc-hour]");
    function intro(replay = false) {
      for (const card of find("[data-dc-type]"))
        orbitChartIntro.number("card-" + card.dataset.dcType, card.querySelector("strong"), {
          replay,
        });
      orbitChartIntro.number("sessions", one("#dc-volume strong"), { replay });
      orbitChartIntro.number("utilization", one("#dc-capacity strong"), { replay });
      orbitChartIntro.number("response", one(".dc-clock strong"), { replay });
      for (const id of ["dc-flag", "dc-summary"])
        orbitChartIntro.number(id, one("#" + id + " strong"), { roll: false, replay });
      orbitChartIntro("desk-volume", one("#dc-volume"), "trace", ":scope > svg", replay);
      orbitChartIntro("desk-capacity", one("#dc-capacity"), "trace", ".dc-gauge", replay);
      orbitChartIntro("desk-wait", one(".dc-dots"), "rise", "button > span", replay);
    }
    intro();
    one("[data-card-replay]").onclick = () => intro(true);
    const picked = new Set();
    let current = 0,
      locked = peak;
    function showHour(i) {
      const [v, t] = hours[i];
      cols.forEach((col, j) => col.toggleAttribute("data-preview", j === i));
      one(".dc-clock output").textContent = `${stamp(i)} · ${v} 次 · ${t} 分钟`;
    }
    function select(i) {
      locked = i;
      cols.forEach((col, j) => {
        col.setAttribute("aria-pressed", String(i === j));
        col.tabIndex = i === j ? 0 : -1;
      });
      showHour(i);
    }
    for (const button of find("[data-dc-step]"))
      button.onclick = () =>
        select((locked + Number(button.dataset.dcStep) + cols.length) % cols.length);
    select(peak);
    cols.forEach((col, i) => {
      col.onpointerenter = (e) => {
        if (e.pointerType !== "touch") showHour(i);
      };
      col.onpointerleave = () => showHour(locked);
      col.onclick = () => select(i);
      col.onkeydown = (e) => {
        const key = e.key;
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
        e.preventDefault();
        select(
          key === "Home"
            ? 0
            : key === "End"
              ? cols.length - 1
              : Math.min(cols.length - 1, Math.max(0, i + (key === "ArrowRight" ? 1 : -1))),
        );
        cols[locked].focus({ preventScroll: true });
      };
    });
    function choose(i) {
      current = i;
      rows.forEach((r, k) => r.setAttribute("aria-pressed", String(k === i)));
      one("#dc-reason").textContent = cases[i][3];
      claim.innerHTML = picked.has(i)
        ? ph("arrow-u-up-left", 16) + "撤销接手"
        : ph("check", 16) + "接手会话";
      claim.setAttribute(
        "aria-label",
        (picked.has(i) ? "撤销接手" : "接手会话") + " · " + cases[i][0],
      );
      one(".dc-bar [role=status]").textContent = picked.has(i)
        ? "我已接手"
        : "待接手 " + (cases.length - picked.size) + " 条";
    }
    choose(0);
    rows.forEach(
      (r, i) =>
        (r.onclick = () => {
          if (i === current) return;
          choose(i);
          orbitCue(one("#dc-reason"));
        }),
    );
    claim.onclick = () => {
      if (picked.has(current)) picked.delete(current);
      else picked.add(current);
      const count = cases.length - picked.size;
      one("#dc-flag small").textContent = count ? "已等待 15 分钟以上" : "全部已接手";
      one(".dc-hero small").textContent = count ? "等待接手" : "全部已接手";
      one("#dc-flag .dc-line span").innerHTML =
        (count ? "定位会话" : "查看会话") + ph("arrow-right", 14);
      one("#dc-flag").toggleAttribute("data-clear", count === 0);
      for (const el of find(".dc-hero strong,#dc-flag strong")) {
        el.textContent = padded(count);
      }
      const row = rows[current];
      row.toggleAttribute("data-mine", picked.has(current));
      row.querySelector(".dc-age").textContent = picked.has(current)
        ? "我已接手"
        : cases[current][2];
      choose(current);
      one(".dc-bar [role=status]").textContent =
        (picked.has(current) ? "已接手" : "已撤销") + " · 剩 " + count + " 条";
      orbitCue(one(".dc-strands"), "ribbon");
      for (const el of find(".dc-hero strong, #dc-flag strong")) orbitCue(el, "value");
    };
    one("#dc-flag").onclick = () => {
      const idx = rows.findIndex((_, i) => !picked.has(i));
      choose(idx < 0 ? current : idx);
      rows[current].focus({ preventScroll: true });
      one("#dc-summary").scrollIntoView({ block: "nearest" });
      orbitCue(rows[current], "value");
    };
    for (const el of find("[data-dc-type]"))
      el.onclick = () => {
        state.days = 30;
        drill({ type: el.dataset.dcType });
      };
  }
  return { items, render, bind };
})();
