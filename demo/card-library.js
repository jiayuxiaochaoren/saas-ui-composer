"use strict";
// Finance uses the actual Orbit ledger. The service desk is a separate local shift sample.
const orbitCardLibrary = (() => {
  const ph = Scene.icon;
  const patterns = [
    ["solid", "纯色强调卡", "任务分派", "待分派运单 物流 派车", "Package"],
    ["cutout", "异形结构卡", "快捷切换", "空闲车辆 物流 选车 凹角", "Layers3"],
    ["glow", "局部光晕卡", "设备控制", "月台照明 亮度 开关 灯光", "Lightbulb"],
    ["gradient", "柔和渐变卡", "周期对比", "运输收入 柱状图 切换", "ChartColumn"],
    ["texture", "纹理装饰卡", "账户摘要", "结算账单 隐私 金额", "Wallet"],
    ["integrated", "内容融合卡", "分时趋势", "入库 货量 面积图", "ChartSpline"],
  ];
  const items = [
    ...patterns.map(([key, title, use, terms, icon]) => [
      "card-" + key,
      title,
      use + " " + terms,
      icon,
    ]),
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

  // The queue and vehicle picker share a single shift. Other panels are readouts
  // for the same depot, independent of dispatches that have not left yet.
  const inbound = [126, 189, 154, 218, 248, 183, 202, 279, 232];
  const busiest = inbound.indexOf(Math.max(...inbound));
  const revenue = [
    [7200, 8100, 6900, 8200, 9600, 8800, 11800],
    [27140, 39600, 32200, 58400, 43200, 51800],
  ];
  const account = "¥26,840.00";

  function lamp() {
    return `<svg class="dsx-lamp" viewBox="0 0 150 147" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      <defs>
        <linearGradient id="dsx-metal">
          <stop stop-color="var(--dsx-dark)"/><stop offset=".14" stop-color="var(--dsx-rim)"/>
          <stop offset=".35" stop-color="var(--dsx-metal)"/><stop offset=".8" stop-color="var(--dsx-dark)"/>
          <stop offset="1" stop-color="var(--dsx-metal)"/>
        </linearGradient>
        <linearGradient id="dsx-beam" x2="0" y2="1">
          <stop stop-color="var(--dsx-light)" stop-opacity=".43"/><stop offset="1" stop-color="var(--dsx-light)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="M75 0V29" stroke="var(--dsx-metal)" stroke-width="2"/>
      <rect x="67" y="27" width="16" height="17" rx="4" fill="url(#dsx-metal)"/>
      <path d="M35 77a40 40 0 0 1 80 0Z" fill="url(#dsx-metal)"/>
      <ellipse cx="75" cy="77" rx="40" ry="5" fill="var(--dsx-metal)"/>
      <g class="dsx-emission"><path d="M37 77h76l37 70H0Z" fill="url(#dsx-beam)"/>
      <ellipse cx="75" cy="77" rx="39" ry="4" fill="var(--dsx-light)" /></g>
    </svg>`;
  }
  function bankPattern() {
    return `<svg class="dsx-foil" viewBox="0 0 240 208" preserveAspectRatio="none" aria-hidden="true">
      ${Array.from(
        { length: 61 },
        (_, i) =>
          `<path d="M${42 + i * 4} -2 C${310 - i * 3} ${45 + i}, ${185 + i} ${175 - i * 2}, ${6 + i * 3.6} 211"/>`,
      ).join("")}</svg>`;
  }
  function arrivalChart() {
    // Smooth each interval with horizontal tangents, passing through every sample.
    const x = (i) => 20 + 40 * i;
    const y = (i) => 100 - (inbound[i] - 100) * 0.45;
    let curve = `M-30 104 Q0 ${y(0)} ${x(0)} ${y(0)}`;
    for (let i = 1; i < inbound.length; i++) {
      const m = x(i) - 20;
      curve += ` C${m} ${y(i - 1)} ${m} ${y(i)} ${x(i)} ${y(i)}`;
    }
    curve += ` Q360 ${y(inbound.length - 1)} 385 59`;
    return `<div class="dsx-plot" role="group" aria-label="入库时段">
      <svg viewBox="0 0 360 130" preserveAspectRatio="none" class="dsx-chart" aria-hidden="true">
        <defs><linearGradient id="dsx-area" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".4"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
        <path d="${curve} V140H-30Z" fill="url(#dsx-area)"/>
        <path d="${curve}" fill="none" stroke="currentColor" stroke-width="2.3" vector-effect="non-scaling-stroke"/>
      </svg>
      ${inbound.map((v, i) => `<button type="button" data-hour-index="${i}" style="--point:${(y(i) * 100) / 130}%" aria-pressed="${i === busiest}" aria-label="${stamp(i)} 入库 ${v} 件" tabindex="${i === busiest ? 0 : -1}"><span>${i % 3 === 1 ? stamp(i) : ""}</span></button>`).join("")}
    </div>`;
  }
  function showcase() {
    const bodies = {
      solid: `<div class="dsx-face">
        <div class="dsx-head">${ph("package", 19)}待分派运单<button type="button" data-recall>撤销</button></div>
        <div class="dsx-value"><strong></strong><span>单</span></div>
        <span class="dsx-caption" role="status"></span>
        <button type="button" data-send aria-controls="card-cutout"></button>
      </div>`,
      cutout: `<button type="button" class="dsx-face" aria-controls="card-solid">
        <span class="dc-skin" aria-hidden="true"><i></i></span>
        <span class="dsx-head">${ph("truck", 19)}空闲车辆</span>
        <span class="dsx-value"><strong></strong><span> / 6 辆</span></span>
        <span class="dsx-meter" aria-hidden="true">${"<i></i>".repeat(6)}</span>
        <span class="dsx-car"></span><span class="dc-entry">${ph("arrows-clockwise", 22)}</span>
      </button>`,
      glow: `<div class="dsx-face">
        ${lamp()}<div class="dsx-head">月台照明<button type="button" role="switch" aria-checked="true" aria-label="月台照明"></button></div>
        <div class="dsx-value"><strong>68</strong><span>%</span></div>
        <span class="dsx-caption">3 号月台 · 亮度</span>
        <label>${ph("sun-dim", 18)}<input type="range" min="1" max="100" value="68" aria-label="月台亮度">${ph("sun", 20)}</label>
      </div>`,
      gradient: `<div class="dsx-face">
        <div class="dsx-head">运输收入<span class="dsx-period"><button type="button">本周</button><button type="button">本月</button></span></div>
        <div class="dsx-value"><strong></strong></div>
        <span class="dsx-caption"></span>
        <div class="dsx-bars" role="img"></div>
      </div>`,
      texture: `<div class="dsx-face">
        ${bankPattern()}<div class="dsx-head">${ph("wallet", 19)}待结算运费<button type="button" aria-label="隐藏结算信息">${ph("eye", 18)}</button></div>
        <div class="dsx-value"><strong>${account}</strong></div>
        <span class="dsx-caption">11 月账单 · 19 笔</span>
        <span class="dsx-ref">HZ · 1182 · 0836</span>
      </div>`,
      integrated: `<div class="dsx-face">
        <div class="dsx-head">分时入库<span></span></div>
        <div class="dsx-value"><strong></strong><span>件</span></div>
        ${arrivalChart()}
      </div>`,
    };
    return `<div class="dsx-grid">${patterns
      .map(
        ([key, title, use]) =>
          `<article id="card-${key}" tabindex="-1" aria-labelledby="card-${key}-heading">
        <h4 id="card-${key}-heading">${title}<span>${use}</span></h4>${bodies[key]}
      </article>`,
      )
      .join("")}</div>`;
  }
  function bindShowcase(one, find) {
    const jobs = ["HZ-0732 · 宁波北仑", "HZ-0741 · 嘉兴桐乡", "HZ-0758 · 苏州吴中"];
    const fleet = ["陈悦 · 浙 A 3682K", "王彬 · 浙 A 6791L", "沈亮 · 浙 A 1307M"];
    const assigned = [];
    const picker = one("#card-cutout button"),
      assign = one("[data-send]"),
      undo = one("[data-recall]");
    function dispatch() {
      const left = fleet.length;
      for (const id of ["solid", "cutout"])
        one("#card-" + id + " strong").textContent = padded(left);
      one("#card-solid .dsx-caption").textContent = jobs[assigned.length] || "本批运单已全部分派";
      undo.disabled = !assigned.length;
      assign.disabled = !left;
      assign.innerHTML = left
        ? `分派给 ${fleet[0].split(" · ")[0]} ${ph("arrow-right", 17)}`
        : `${ph("check", 16)} 分派完成`;
      picker.disabled = left < 2;
      one(".dsx-car").textContent = left
        ? fleet[0] + (left > 1 ? " · 换车" : "")
        : "本班车辆均已安排";
      find("#card-cutout .dsx-meter i").forEach((bar, i) => bar.toggleAttribute("data-free", i < left));
    }
    function updateFleet() {
      dispatch();
      orbitCue(one(".dsx-car"), "value");
      orbitCue(assign, "value");
    }
    picker.onclick = () => {
      fleet.push(fleet.shift());
      updateFleet();
    };
    assign.onclick = () => {
      assigned.push(fleet.shift());
      updateFleet();
      if (!fleet.length) undo.focus();
    };
    undo.onclick = () => {
      fleet.unshift(assigned.pop());
      updateFleet();
      if (!assigned.length) assign.focus();
    };
    dispatch();

    const light = one("#card-glow button"),
      range = one("#card-glow input");
    function illuminate() {
      const value = range.disabled ? 0 : Number(range.value);
      light.setAttribute("aria-checked", String(!range.disabled));
      one("#card-glow strong").textContent = String(value);
      one("#card-glow .dsx-face").style.setProperty("--power", value / 100);
      range.setAttribute("aria-valuetext", range.value + "%");
      range.style.setProperty("--progress", (range.disabled ? 0 : ((value - 1) / 99) * 100) + "%");
    }
    light.onclick = () => {
      range.disabled = !range.disabled;
      illuminate();
    };
    range.oninput = illuminate;
    illuminate();

    const periods = find(".dsx-period button"),
      bars = one(".dsx-bars");
    function period(index) {
      const values = revenue[index],
        sum = values.reduce((a, b) => a + b, 0);
      const delta = (sum / [54800, 233600][index] - 1) * 100;
      periods.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
      one("#card-gradient strong").textContent = "¥" + sum.toLocaleString("en-US");
      one("#card-gradient .dsx-caption").textContent =
        `较上${index ? "月" : "周"}同期 +${delta.toFixed(1)}%`;
      bars.innerHTML = values
        .map((n) => `<i style="height:${(n / Math.max(...values)) * 100}%"></i>`)
        .join("");
      bars.setAttribute(
        "aria-label",
        (index ? "每五天" : "每天") + "运输收入（元） " + values.join("、"),
      );
    }
    periods.forEach(
      (button, i) =>
        (button.onclick = () => {
          period(i);
          orbitCue(bars, "value");
        }),
    );
    period(0);
    const privacy = one("#card-texture button");
    privacy.onclick = () => {
      const hide = privacy.toggleAttribute("data-hidden");
      privacy.setAttribute("aria-label", hide ? "显示结算信息" : "隐藏结算信息");
      privacy.innerHTML = ph(hide ? "eye-slash" : "eye", 18);
      one("#card-texture strong").textContent = hide ? "••••••" : account;
      one(".dsx-ref").textContent = hide ? "HZ · •••• · ••••" : "HZ · 1182 · 0836";
      orbitCue(one(".dsx-ref"), "value");
    };

    const slots = find(".dsx-plot button");
    let chosen = busiest;
    function preview(i) {
      slots.forEach((button, j) => button.toggleAttribute("data-active", i === j));
      one("#card-integrated strong").textContent = String(inbound[i]);
      one("#card-integrated .dsx-head span").textContent =
        (i === busiest ? "峰值 · " : "") + stamp(i) + " – " + stamp(i + 1);
    }
    function choose(i) {
      chosen = i;
      slots.forEach((button, j) => {
        button.setAttribute("aria-pressed", String(i === j));
        button.tabIndex = i === j ? 0 : -1;
      });
      preview(i);
    }
    slots.forEach((button, i) => {
      button.onpointerenter = () => preview(i);
      button.onfocus = () => preview(i);
      button.onclick = () => choose(i);
      button.onkeydown = (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        choose((i + (e.key === "ArrowRight" ? 1 : -1) + slots.length) % slots.length);
        slots[chosen].focus({ preventScroll: true });
      };
    });
    one(".dsx-plot").onpointerleave = () => preview(chosen);
    preview(chosen);
  }
  function render() {
    return `<div class="dc-stage">
      <div class="dc-sub"><h3>杭州分拨中心</h3><small>日班 · 独立模拟数据</small>
        <button type="button" class="plain lib-replay" data-card-replay aria-label="重播卡片入场动效" title="重播卡片入场动效">${icon("RotateCcw", 15)}<span>重播动效</span></button>
      </div>
      ${showcase()}
      <div class="dc-sub"><h3>订阅回款</h3><small>11 月 1 日 – 30 日</small></div>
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
    bindShowcase(one, find);
    function intro(replay = false) {
      orbitChartIntro("dock-inbound", one("#card-integrated"), "trace", ".dsx-chart", replay);
      orbitChartIntro("dock-revenue", one("#card-gradient"), "rise", ".dsx-bars i", replay);
      for (const [id] of patterns)
        orbitChartIntro.number("dock-" + id, one("#card-" + id + " strong"), {
          replay,
          roll: id === "gradient" || id === "integrated",
        });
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
