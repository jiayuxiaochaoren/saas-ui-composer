// Offline recruiting workspace. Shared team calendar, one upcoming interview per person.
(() => {
  const root = document.getElementById("scene");
  const $ = (sel) => root.querySelector(sel);
  const { icon, escape: esc, avatar } = Scene;
  // Preview options from the planner; a connected app must enforce access on its server.
  const params = new URLSearchParams(window.location.search);
  const readOnly = params.get("access") === "read";
  const hasCalendar = params.get("schedule") !== "off";
  const canSchedule = hasCalendar && !readOnly && params.get("schedule") !== "view";
  root.toggleAttribute("data-no-calendar", !hasCalendar);
  root.toggleAttribute("data-read-only", readOnly);
  const jobs = ["全部岗位", "产品设计师", "前端工程师", "产品经理", "用户研究员", "品牌设计师"];
  const jobIcons = ["squares-four", "pen-nib", "code", "cube", "users-three", "palette"];
  const stages = ["待筛选", "初试", "复试", "待录用", "已录用"];
  const sources = ["主动投递", "内部推荐", "人才寻访"];
  const days = ["11 月 30 日", "12 月 1 日", "12 月 2 日", "12 月 3 日", "12 月 4 日"];
  const week = ["一", "二", "三", "四", "五"];
  const date = (d) => (d === 0 ? "今天" : d === 1 ? "明天" : "12 月 " + d + " 日");
  const time = (n) =>
    String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0");
  const when = (m) => date(m.day) + " " + time(m.start);
  const roster = [
    [
      "林知夏",
      1,
      "上海",
      5,
      1,
      2,
      "设计系统 / 交互动效",
      "曾负责协作工具的设计系统，从零搭建跨端组件库。复试可重点讨论设计规范如何在开发侧落地。",
      [0, 600, 45],
    ],
    [
      "许之恒",
      2,
      "杭州",
      4,
      0,
      0,
      "React / TypeScript",
      "主导过低代码编辑器的性能优化，熟悉大规模表格虚拟滚动与可访问性。",
    ],
    [
      "徐意",
      3,
      "北京",
      7,
      2,
      1,
      "增长策略 / 数据分析",
      "曾带领六人团队优化新用户入门流程，有企业软件和消费端产品的增长经验。",
      [0, 840, 60],
    ],
    [
      "陈嘉树",
      1,
      "深圳",
      3,
      0,
      0,
      "原型设计 / Figma",
      "参与多个消费电子品牌官网改版。作品集包含从访谈、原型验证到交付的完整案例。",
    ],
    [
      "苏晓棠",
      4,
      "杭州",
      6,
      1,
      3,
      "深度访谈 / 可用性测试",
      "完成出海产品多地区用户研究，擅长把研究发现拆成可验证的功能假设。",
    ],
    [
      "周远",
      5,
      "上海",
      5,
      2,
      1,
      "视觉识别 / 插画",
      "曾负责生活方式品牌的整套视觉识别系统，熟悉插画、包装与线下展陈。",
      [0, 990, 30],
    ],
    [
      "何清禾",
      2,
      "广州",
      4,
      0,
      2,
      "Vue / WebGL",
      "开发过三维空间标注工具，熟悉画布交互与资源调度。",
      [1, 570, 45],
    ],
    [
      "方以南",
      3,
      "北京",
      6,
      1,
      0,
      "用户增长 / 商业化",
      "负责知识管理产品商业化，参与过从个人订阅到团队订阅的版本迁移。",
    ],
    [
      "梁安",
      5,
      "成都",
      3,
      0,
      1,
      "字体设计 / 图形创意",
      "参与连锁书店品牌升级，擅长中英文字体搭配与导视系统设计。",
    ],
    [
      "贺明川",
      2,
      "深圳",
      8,
      1,
      4,
      "工程架构 / Node.js",
      "负责多端前端基础设施建设，持续推动团队质量规范和自动化测试。",
    ],
    [
      "蒋欣然",
      1,
      "北京",
      5,
      2,
      0,
      "信息架构 / 用户体验",
      "做过企业服务后台和移动端工作台，关注跨端操作一致性。",
    ],
    [
      "沈岳",
      4,
      "上海",
      4,
      0,
      2,
      "定量研究 / 问卷设计",
      "擅长大样本分层和行为分析，曾搭建电商品牌用户满意度追踪体系。",
      [2, 900, 60],
    ],
  ];
  const people = roster.map(([name, job, city, years, source, stage, skills, bio, slot], id) => ({
    id,
    name,
    job,
    city,
    years,
    source,
    stage,
    skills,
    bio,
    saved: [0, 4, 6].includes(id),
    meeting:
      hasCalendar && slot ? { day: slot[0], start: slot[1], duration: slot[2], stage } : null,
  }));
  const filter = { job: 0, stage: -1, saved: false, query: "" };
  let day = 0;
  let view = params.get("volume") === "large" || params.get("view") === "rows" ? "rows" : "cards";
  let active = null;
  let queue = [];
  let returnTo = "";
  let notifyTimer;
  const options = (labels, selected) =>
    labels
      .map((v, i) => `<option value="${i}" ${selected === i ? "selected" : ""}>${esc(v)}</option>`)
      .join("");
  const current = (v) => `aria-pressed="${v}"`;
  const portrait = (p) =>
    p.id < roster.length
      ? `<img class="portrait" src="${avatar(p.id)}" alt="">`
      : `<span class="portrait" aria-hidden="true">${esc(Array.from(p.name)[0])}</span>`;
  const status = (p) => `<span class="phase step-${p.stage}">${stages[p.stage]}</span>`;
  const location = (p) =>
    `<span class="location">${icon("map-pin", 15)}${esc(p.city)}<i></i>${p.years ? p.years + " 年经验" : "应届生"}</span>`;
  const tags = (p) =>
    `<span class="tags">${p.skills
      .split(" / ")
      .filter(Boolean)
      .map((s) => `<span>${esc(s)}</span>`)
      .join("")}</span>`;
  const saveButton = (p) =>
    readOnly
      ? ""
      : `<button type="button" class="save" data-save="${p.id}" ${current(p.saved)}
    aria-label="收藏${esc(p.name)}" title="${p.saved ? "取消收藏" : "收藏"}">${icon("bookmark-simple", 21, p.saved ? "fill" : "regular")}</button>`;

  let page = ["access", "volume", "schedule"].some((key) => params.has(key))
    ? "candidates"
    : "overview";
  const goals = [0, 2, 3, 2, 1, 1];
  const managed = jobs.slice(1).map((_, i) => i + 1);
  const held = [4, 2, 2, 1, 5, 3, 4, 2, 6, 1, 1, 3];
  function interviewees() {
    return people.filter((p) => p.stage === 1 || p.stage === 2);
  }
  function waiting() {
    return interviewees().filter((p) => !p.meeting);
  }
  function agenda() {
    return days.flatMap((_, i) => meetings(i));
  }
  root.innerHTML = `<div id="h-page"></div>
    <dialog id="h-dialog" aria-labelledby="h-dialog-title"></dialog>
    <span id="h-toast" role="status"></span>`;
  const dialog = $("#h-dialog");
  function candidatePage() {
    return `<div class="candidates">
    <header class="h-header">
      <div class="h-title"><h1>候选人</h1><span id="h-total" role="status"></span></div>
      ${hasCalendar ? `<button class="mobile-calendar h-btn" data-calendar title="面试日程" aria-label="面试日程">${icon("calendar-blank", 19)}</button>` : ""}
      <label class="h-search">${icon("magnifying-glass", 18)}
        <input id="h-query" aria-label="搜索姓名、城市或技能" type="search" autocomplete="off" placeholder="搜索姓名、城市或技能" aria-keyshortcuts="/">
        <kbd>/</kbd>
      </label>
      ${
        readOnly
          ? '<span class="read-mode">只读演示</span>'
          : `<button class="h-btn primary" data-add>${icon("plus", 18, "bold")}添加候选人</button>`
      }
    </header>
    ${hasCalendar ? '<aside id="h-schedule" aria-label="我的面试日程"></aside>' : ""}
    <section class="library" aria-label="候选人库">
      <div class="tools">
        <div id="phases"></div>
        <div class="m-filter">
          <select id="h-job" aria-label="按岗位筛选">${options(jobs, 0)}</select>
          <select id="h-stage" aria-label="按阶段筛选"></select>
        </div>
        <div class="view-tools">
          ${readOnly ? "" : `<button data-saved aria-label="只看收藏" title="只看收藏" aria-pressed="false">${icon("bookmark-simple", 18)}<span>只看收藏</span></button>`}
          <div class="modes">
            <button data-view="cards" aria-label="卡片视图" title="卡片视图" ${current(view === "cards")}>${icon("squares-four", 19, "fill")}</button>
            <button data-view="rows" aria-label="列表视图" title="列表视图" ${current(view === "rows")}>${icon("list", 19, "bold")}</button>
          </div>
        </div>
      </div>
      <div id="h-results"><div id="profiles"></div><div id="h-pages"></div></div>
    </section>
</div>`;
  }
  function flash(msg) {
    clearTimeout(notifyTimer);
    $("#h-toast").textContent = msg;
    notifyTimer = setTimeout(() => {
      $("#h-toast").textContent = "";
    }, 3200);
  }
  function meetings(d) {
    return people
      .filter((p) => p.meeting?.day === d)
      .sort((a, b) => a.meeting.start - b.meeting.start);
  }
  function calendar(daily = false) {
    const events = meetings(day);
    return `<div class="calendar" ${daily ? 'id="h-day-detail"' : ""}>
      <div class="cal-title"><h2>${daily ? "当日面试" : "我的面试"}${canSchedule ? "" : " · 只读"}</h2><span>${daily ? "周" + week[day] + " · " + days[day] : "全部岗位"}</span></div>
      <div class="week">${days
        .map(
          (d, i) => `<button data-day="${i}" ${current(day === i)}
        aria-label="${d}，${meetings(i).length} 场面试">
        周${week[i]}<b>${i || 30}</b><i class="${meetings(i).length ? "booked" : ""}"></i></button>`,
        )
        .join("")}</div>
      <div class="cal-note">${daily ? "已安排 " + events.length + " 场" : days[day] + " · " + events.length + " 场"}<span>${daily ? "共 " + events.reduce((sum, p) => sum + p.meeting.duration, 0) + " 分钟" : "北京时间"}</span></div>
      ${
        events
          .map(
            (p) => `<button class="event" data-event="${p.id}">
        <strong>${time(p.meeting.start)}</strong>${portrait(p)}
        <span class="event-name"><b>${esc(p.name)}</b><small>${jobs[p.job]} · ${stages[p.meeting.stage]}</small></span>
        ${icon("caret-right", 15)}</button>`,
          )
          .join("") || '<p class="free">当天暂无面试</p>'
      }
    </div>`;
  }
  function drawSide() {
    if (hasCalendar && $("#h-schedule")) $("#h-schedule").innerHTML = calendar();
  }
  // Completed team activity, including archived applications. This is not a cohort funnel.
  const metricNames = ["收到简历", "完成初筛", "面试反馈", "发出录用通知"];
  const recent = [
    [42, 37, 38, 29, 26, 18, 21, 22, 25, 34, 31, 23, 27, 24],
    [12, 13, 11, 16, 19, 21, 23, 24, 26, 28, 27, 28, 30, 32],
    [4, 5, 7, 4, 5, 6, 7, 9, 8, 10, 7, 8, 10, 6],
    [1, 1, 0, 0, 2, 0, 1, 0, 0, 2, 0, 2, 0, 1],
  ];
  const historyRows = Array.from({ length: 60 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 10, i - 30)).toISOString().slice(0, 10);
    const prior = [
      Math.round(31 + 8 * Math.sin(i * 0.7)),
      Math.round(18 + 4 * Math.cos(i * 0.51)),
      Math.round(6 + 2 * Math.sin(i * 0.34)),
      [1, 1, 0, 2, 0, 1, 1][i % 7],
    ];
    return {
      date,
      label: date.slice(5).replace("-", "/"),
      values: i < 46 ? prior : recent.map((metric) => metric[i - 46]),
    };
  });
  let span = 14,
    metric = 1,
    point = span - 1;
  const fmt = (n) => n.toLocaleString("en-US");
  const series = () => historyRows.slice(-span);
  const measure = (row) => row.values[metric];
  function growth(now, prior) {
    if (!prior) return `<strong>${now ? "新增 " + now : "持平"}</strong>`;
    const percent = (now / prior - 1) * 100;
    return `<strong class="${percent < 0 ? "down" : "up"}">${percent > 0 ? "+" : ""}${percent.toFixed(1)}%</strong>`;
  }
  function tiles() {
    const rows = series(),
      prior = historyRows.slice(-2 * span, -span);
    return metricNames
      .map((label, i) => {
        const total = (list) => list.reduce((n, r) => n + r.values[i], 0);
        const stride = span === 30 ? 2 : 1;
        const spark = Array.from({ length: span / stride }, (_, n) =>
          total(rows.slice(n * stride, (n + 1) * stride)),
        );
        const max = Math.max(...spark);
        return `<button data-metric="${i}" aria-controls="h-trend" title="查看${label}趋势" ${current(i === metric)}>
        <span>${label}</span><b>${fmt(total(rows))}</b>
        <small>${growth(total(rows), total(prior))} 较上期</small>
        <span class="ticks" aria-hidden="true">${spark.map((n) => `<i style="height:${(n / max) * 100}%"></i>`).join("")}</span></button>`;
      })
      .join("");
  }
  function trend() {
    const rows = series();
    const max = Math.max(...rows.map(measure));
    const round = max > 20 ? 2 : 1;
    const top = Math.ceil(max / (round * 3)) * round * 3;
    const y = (r) => 100 - (100 * measure(r)) / top;
    const x = (i) => (100 * i) / (span - 1);
    const path = rows
      .map((r, i) => {
        if (!i) return "M0 " + y(r);
        const dx = (x(i) - x(i - 1)) / 3;
        const slope = (k) => {
          const prev = y(rows[k]) - y(rows[Math.max(0, k - 1)]);
          const next = y(rows[Math.min(span - 1, k + 1)]) - y(rows[k]);
          return prev * next <= 0 ? 0 : (2 * prev * next) / (prev + next);
        };
        return `C${x(i - 1) + dx} ${y(rows[i - 1]) + slope(i - 1) / 3} ${x(i) - dx} ${y(r) - slope(i) / 3} ${x(i)} ${y(r)}`;
      })
      .join(" ");
    const value = rows.at(-1).values[metric];
    const marker = rows.findIndex((r) => r.date === "2026-11-19");
    return `<div class="h-head"><h2>${metricNames[metric]}趋势</h2><small><i class="key"></i>近 ${span} 天</small></div>
      <div class="h-latest"><b>${fmt(value)}</b><span>${growth(value, measure(rows.at(-2)))} 较前日</span><small>昨日</small></div>
      <div class="h-plot">
        ${[0, 1, 2, 3].map((n) => `<div class="h-gridline" style="top:${(100 * n) / 3}%"><span>${fmt((top * (3 - n)) / 3)}</span></div>`).join("")}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="h-spectrum"><stop stop-color="var(--chart-2-ink)"/><stop offset="1" stop-color="var(--accent)"/></linearGradient>
            <linearGradient id="h-fade" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".2"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient>
          </defs>
          <path d="${path} L100 100 L0 100 Z" fill="url(#h-fade)"/>
          <path d="${path}" fill="none" stroke="url(#h-spectrum)" stroke-width="3" vector-effect="non-scaling-stroke"/>
        </svg>
        ${marker >= 0 ? `<span class="h-marker" style="left:${x(marker)}%"><span>启动集中初筛</span></span>` : ""}
        ${rows.map((r, i) => `<button data-point="${i}" tabindex="${i === point ? 0 : -1}" style="left:${x(i)}%;width:${100 / (span - 1)}%;--y:${y(r)}%" aria-label="${r.label} ${metricNames[metric]} ${measure(r)}，查看当日数据"></button>`).join("")}
        ${[0, 1, 2, 3, 4, 5]
          .map((n) => {
            const i = Math.round((n * (span - 1)) / 5);
            return `<span class="h-tick" style="left:${x(i)}%">${rows[i].label}</span>`;
          })
          .join("")}
        <div id="h-pop"></div>
      </div>`;
  }
  function highlight(i) {
    point = i;
    const row = series()[i],
      target = $(`[data-point="${i}"]`);
    const pop = $("#h-pop"),
      x = (i / (span - 1)) * 100;
    root.querySelectorAll("[data-point]").forEach((b) => {
      b.tabIndex = b === target ? 0 : -1;
      b.toggleAttribute("data-lit", b === target);
    });
    pop.style.left =
      x > 50
        ? `max(0px, calc(${x}% - var(--pop) - 16px))`
        : `min(calc(100% - var(--pop)), calc(${x}% + 16px))`;
    pop.classList.toggle("higher", parseFloat(target.style.getPropertyValue("--y")) > 48);
    const secondary = metric === 0 ? 1 : 0;
    pop.innerHTML = `<small>${row.label}</small><span>${metricNames[metric]}<b>${fmt(measure(row))}</b></span><span>${metricNames[secondary]}<b>${fmt(row.values[secondary])}</b></span>`;
  }
  function dwell() {
    const group = interviewees().filter(inScope).sort(byWait);
    const avg = group.reduce((s, p) => s + held[p.id], 0) / (group.length || 1);
    const unit = 100 / Math.max(1, ...group.map((p) => held[p.id]));
    return `<div class="h-head"><h2>面试阶段停留</h2><small>我跟进的 ${group.length} 人</small></div>
      <div class="h-rank"><div class="h-member"><span>候选人</span><span>平均 ${avg.toFixed(1)} 天</span><span>天数</span></div>
      ${
        group
          .slice(0, 6)
          .map(
            (
              p,
            ) => `<button class="h-member" data-profile="${p.id}"><span>${portrait(p)}<b>${esc(p.name)}</b></span>
        <span class="h-track" style="--avg:${avg * unit}%"><i style="width:${held[p.id] * unit}%"></i></span>
        <span>${held[p.id]}</span></button>`,
          )
          .join("") || "<p>暂无面试中的候选人</p>"
      }</div>
      <div class="h-foot"><span>按停留天数排序</span><button data-page="candidates">${portfolio ? "本岗位候选人" : "全部候选人"} ${icon("arrow-up-right", 15)}</button></div>`;
  }
  function upcoming(list) {
    if (!hasCalendar) list = people.filter((p) => inScope(p) && p.stage < 4);
    return `<div class="h-head"><h2>${hasCalendar ? "我的面试 · 本周" : "我跟进的候选人"}</h2><button data-page="${hasCalendar ? "schedule" : "candidates"}">${list.length} ${hasCalendar ? "场" : "人"} ${icon("arrow-up-right", 15)}</button></div>
      <div class="h-table"><div><span>候选人</span><span>应聘岗位</span><span>阶段</span><span>${hasCalendar ? "面试时间" : "所在城市"}</span><span>${hasCalendar ? "时长" : "来源"}</span></div>
      ${
        list
          .slice(0, 5)
          .map(
            (
              p,
            ) => `<button data-upcoming="${p.id}"><span>${portrait(p)}<b>${esc(p.name)}</b></span><span>${jobs[p.job]}</span>
      <span>${stages[p.meeting?.stage ?? p.stage]}</span><span>${hasCalendar ? when(p.meeting) : esc(p.city)}</span><span>${hasCalendar ? p.meeting.duration + " 分钟" : sources[p.source]}</span></button>`,
          )
          .join("") || (hasCalendar ? "<p>本周暂无面试</p>" : "<p>暂无跟进中的候选人</p>")
      }</div>
      ${hasCalendar ? `<div class="h-foot"><span>今日 ${list.filter((p) => p.meeting.day === 0).length} 场 · 北京时间</span><span>本周共 ${list.reduce((s, p) => s + p.meeting.duration, 0)} 分钟</span></div>` : ""}`;
  }
  // A live snapshot of this recruiter's portfolio, separate from the historical team series.
  let portfolio = 0;
  let taskIndex = 0;
  const inScope = (p) => !portfolio || p.job === portfolio;
  const byWait = (a, b) => held[b.id] - held[a.id] || a.id - b.id;
  function capacity(group) {
    const roles = portfolio ? [portfolio] : managed;
    const target = roles.reduce((sum, job) => sum + goals[job], 0);
    // A surplus hire in one role cannot cover vacancies in another.
    const vacancies = roles.reduce((n, job) => {
      const hired = group.filter((p) => p.job === job && p.stage === 4).length;
      return n + Math.max(0, goals[job] - hired);
    }, 0);
    const filled = target - vacancies;
    const rate = (100 * filled) / target;
    const count = stages.map((_, i) => group.filter((p) => p.stage === i).length);
    return `<section class="h-capacity h-box">
      <div class="h-quota">
        <div class="h-head"><h2>招聘计划</h2><button data-page="jobs">岗位名额 ${icon("arrow-up-right", 15)}</button></div>
        <div class="h-gauge">
          <div class="h-dial">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="44" fill="none" stroke="var(--on-feature)" stroke-opacity=".18" stroke-width="9"/>
              <circle cx="50" cy="50" r="44" fill="none" stroke="var(--feature-line)" stroke-width="9" transform="rotate(-90 50 50)" pathLength="100" stroke-dasharray="${rate} 100"/>
              <circle cx="50" cy="50" r="35" fill="none" stroke="var(--on-feature)" stroke-opacity=".48" pathLength="120" stroke-dasharray=".55 1.45" stroke-width="2.5"/>
            </svg>
            <b>${+rate.toFixed(1)}%</b>
          </div>
          <div><span>已填补名额</span><strong>${filled}<small> / ${fmt(target)}</small></strong>
            <span>${vacancies ? "还需录用 " + fmt(vacancies) + " 人" : "全部名额已填补"}</span></div>
        </div>
      </div>
      <div class="h-stage-summary">
        <div class="h-head"><h2>候选人分布</h2><button data-pool="-1">查看 ${group.length} 人 ${icon("arrow-up-right", 15)}</button></div>
        <div class="h-stage-strip" aria-hidden="true">${count.map((n, i) => (n ? `<i class="step-${i}" style="flex:${n}"></i>` : "")).join("")}</div>
        <div class="h-stage-cells">${stages
          .map(
            (
              label,
              i,
            ) => `<button data-pool="${i}" aria-label="查看${jobs[portfolio]} · ${label} ${count[i]} 人">
          <span><i class="step-${i}"></i>${label}</span><strong>${count[i]}</strong>
        </button>`,
          )
          .join("")}</div>
      </div>
    </section>`;
  }
  function recommendation(group) {
    const pending = canSchedule ? waiting().filter(inScope).sort(byWait) : [];
    const queueItems = [
      ...pending,
      ...group.filter((p) => p.stage === 3).sort(byWait),
      ...group.filter((p) => p.stage === 0).sort(byWait),
    ];
    taskIndex = Math.max(0, Math.min(taskIndex, queueItems.length - 1));
    const p = queueItems[taskIndex];
    if (!p)
      return `<div class="h-head"><h2>待办事项</h2><small>已清空</small></div>
      <p class="h-clear">${icon("check-circle", 26)}暂无需要跟进的申请</p>`;
    const plan = pending.includes(p);
    const task = plan ? "安排" + stages[p.stage] : p.stage === 3 ? "确认录用意向" : "筛选简历";
    return `<div class="h-head"><h2>${readOnly ? "待查阅申请" : "待办事项"}</h2>
      <div class="h-page-turn"><button data-task="-1" aria-label="上一项待办" ${taskIndex === 0 ? "disabled" : ""}>${icon("caret-left", 15)}</button>
        <span>${taskIndex + 1} / ${queueItems.length}</span>
        <button data-task="1" aria-label="下一项待办" ${taskIndex + 1 === queueItems.length ? "disabled" : ""}>${icon("caret-right", 15)}</button></div></div>
      <div class="h-action">
        <button data-advice="${p.id}" aria-label="查看${esc(p.name)}的资料">${portrait(p)}
          <span><b>${esc(p.name)}</b><small>${jobs[p.job]} · ${sources[p.source]}</small></span>
          ${icon("caret-right", 16)}</button>
        <div class="h-foot"><span>${task} · ${held[p.id] ? "已等 " + held[p.id] + " 天" : "今天新增"}</span>
          <button class="h-btn primary" ${plan ? "data-plan" : "data-detail"}="${p.id}">${plan ? "安排面试" : "查看资料"}${icon("arrow-right", 15)}</button></div>
      </div>`;
  }
  function periodSummary() {
    const rows = series();
    const prior = historyRows.slice(-2 * span, -span);
    const avg = (list, i) =>
      (list.reduce((sum, r) => sum + r.values[i], 0) / list.length).toFixed(1);
    const peak = rows.reduce((best, row) => (measure(row) >= measure(best) ? row : best));
    return `<div class="h-head"><h2>日均工作量</h2><small>团队 · 全部岗位</small></div>
      <table><thead><tr><th>统计项</th><th>本期</th><th>上期</th></tr></thead>
      <tbody>${metricNames.map((label, i) => `<tr ${metric === i ? 'class="chosen"' : ""}><th scope="row">${label}</th><td>${avg(rows, i)}</td><td>${avg(prior, i)}</td></tr>`).join("")}</tbody></table>
      <button class="h-peak" data-peak="${rows.indexOf(peak)}">${icon("trend-up", 20)}<span>${metricNames[metric]}峰值 · ${peak.label}</span><b>${fmt(measure(peak))}</b>${icon("caret-right", 15)}</button>`;
  }
  function overview() {
    const group = people.filter(inScope);
    const list = agenda().filter(inScope);
    return `<header class="h-home-head">
      <div><h1>招聘总览</h1><p>2026 年 11 月 30 日 · 周一${readOnly ? " · 只读演示" : ""}</p></div>
      ${hasCalendar && list.length ? `<button class="h-faces" data-page="schedule" aria-label="查看本周面试日程">${list.slice(0, 5).map(portrait).join("")}<span>本周 ${list.length} 场面试</span></button>` : ""}
      <select id="h-scope" aria-label="按岗位查看我的招聘进度" aria-controls="h-portfolio">${options(jobs, portfolio)}</select>
      ${readOnly ? "" : `<button class="h-btn primary" data-add>${icon("plus", 17, "bold")}添加候选人</button>`}
    </header>
    <div class="h-dash" id="h-portfolio" aria-label="${jobs[portfolio]} · 我的招聘进度">
      ${capacity(group)}
      <section class="h-box advice" aria-live="polite">${recommendation(group)}</section>
      <section class="h-box upcoming">${upcoming(list)}</section>
      <section class="h-box dwell">${dwell()}</section>
    </div>
    <header class="h-over-head h-history"><div><h2>团队历史汇总</h2><p>全部岗位 · ${series()[0].label} – 11/29 · 含已归档申请</p></div>
      <div class="h-range">${[7, 14, 30].map((n) => `<button data-span="${n}" ${current(span === n)}>近 ${n} 天</button>`).join("")}</div>
      <button class="h-export" data-export>${icon("download-simple", 18)}导出</button></header>
      <section id="h-metrics" class="h-box">${tiles()}</section>
      <div class="h-dash"><section id="h-trend" class="h-box trend">${trend()}</section>
      <section class="h-box h-averages">${periodSummary()}</section></div>`;
  }
  function jobPage() {
    return `<header class="h-over-head"><div><h1>招聘岗位</h1><p>${jobs.length - 1} 个岗位 · 计划招聘 ${goals.reduce((a, b) => a + b, 0)} 人</p></div></header>
      <div class="h-job-grid">${managed
        .map((i) => {
          const group = people.filter((p) => p.job === i);
          return `<section class="h-box h-job-card"><div class="h-head"><h2>${icon(jobIcons[i], 22, "duotone")} ${jobs[i]}</h2><small>${group.length} 人</small></div>
          <div class="h-lineup">${group.map((p) => `<button data-job-person="${p.id}">${portrait(p)}<b>${esc(p.name)}</b>${status(p)}</button>`).join("")}</div>
          <div class="h-foot"><span>计划 ${goals[i]} 人 ${readOnly ? "" : `<button data-goal="${i}" aria-label="修改${jobs[i]}名额">${icon("pencil-simple", 17)}</button>`}</span><button data-open-job="${i}">查看候选人 ${icon("arrow-right", 16)}</button></div>
        </section>`;
        })
        .join("")}</div>`;
  }
  function calendarPage() {
    const occupancy = days
      .map((label, i) => {
        const list = meetings(i);
        const free = 540 - list.reduce((n, p) => n + p.meeting.duration, 0);
        const slots = list
          .map(
            (p) =>
              `<i style="left:${(p.meeting.start - 540) / 5.4}%;width:${p.meeting.duration / 5.4}%"></i>`,
          )
          .join("");
        const text = list.map((p) => time(p.meeting.start) + " " + esc(p.name)).join("　");
        return `<button data-weekday="${i}" aria-controls="h-day-detail" ${current(day === i)}>
        <span class="h-day-key">周${week[i]} · ${i ? "12/" + i : "11/30"} ${icon("caret-right", 14)}</span>
        <span class="h-timebar">${slots}</span>
        <span>空闲 ${Math.floor(free / 60)} 小时${free % 60 ? " " + (free % 60) + " 分" : ""}</span>
        <small>${text || "全天可约"}</small>
      </button>`;
      })
      .join("");
    return `<header class="h-over-head"><div><h1>面试日程</h1><p>北京时间 · 我的本周面试 ${agenda().length} 场</p></div></header>
      <div class="h-agenda">
        <section class="h-box h-week"><div class="h-head"><h2>本周占用</h2><small>09:00 – 18:00</small></div>
          <div class="h-busy">${occupancy}</div></section>
        ${calendar(true)}
        <section class="h-box h-waiting"><div class="h-head"><h2>待安排面试</h2><small>全部岗位 · ${waiting().length} 人</small></div>
        <div class="h-lineup">${
          waiting()
            .map(
              (p) =>
                `<button ${canSchedule ? "data-plan" : "data-job-person"}="${p.id}">${portrait(p)}<b>${esc(p.name)}</b><span>${jobs[p.job]}</span>${status(p)}<em>${canSchedule ? "约面试" : "资料"}</em>${icon("caret-right", 14)}</button>`,
            )
            .join("") || "<p>所有面试均已安排</p>"
        }</div></section>
      </div>`;
  }
  function render() {
    // Keep the selected range in sight when WebKit replaces the full page on touch.
    const top = window.scrollY;
    $("#h-page").innerHTML =
      page === "overview"
        ? overview()
        : page === "jobs"
          ? jobPage()
          : page === "schedule"
            ? calendarPage()
            : candidatePage();
    if (page === "candidates") {
      $("#h-query").value = filter.query;
      drawPeople();
      drawSide();
    } else if (page === "overview") highlight(point);
    $("h1").tabIndex = -1;
    Admin.sync(page, { candidates: people.length, schedule: agenda().length });
    if (top && window.scrollY !== top) window.scrollTo({ top, behavior: "instant" });
  }
  function go(id) {
    if (!["overview", "candidates", "jobs", ...(hasCalendar ? ["schedule"] : [])].includes(id))
      return;
    page = id;
    render();
    window.scrollTo(0, 0);
  }
  function openJob(i) {
    reset(i);
    go("candidates");
  }
  function moduleAction(b) {
    const d = b.dataset;
    if ("task" in d) {
      taskIndex += +d.task;
      $(".advice").innerHTML = recommendation(people.filter(inScope));
      ($(`[data-task="${d.task}"]:enabled`) || $("[data-task]:enabled"))?.focus({
        preventScroll: true,
      });
    } else if ("peak" in d) {
      $(`[data-point="${d.peak}"]`).click();
      returnTo = "[data-peak]";
    } else if ("pool" in d) {
      reset(portfolio);
      filter.stage = +d.pool;
      go("candidates");
      $("h1").focus({ preventScroll: true });
    } else if ("page" in d) {
      if (d.page === "candidates") reset(portfolio);
      go(d.page);
    } else if ("openJob" in d) openJob(+d.openJob);
    else if ("weekday" in d) {
      day = +d.weekday;
      render();
      $(`[data-weekday="${day}"]`).focus({ preventScroll: true });
      const detail = $("#h-day-detail");
      if (detail.getBoundingClientRect().top >= $(".h-week").getBoundingClientRect().bottom)
        detail.scrollIntoView({ block: "nearest" });
    } else if ("goal" in d && !readOnly) {
      const i = +d.goal;
      returnTo = `[data-goal="${i}"]`;
      show(
        jobs[i],
        `<form id="h-goals" class="h-content"><label>计划招聘人数<input type="number" name="goal" min="1" max="999" step="1" value="${goals[i]}" required autofocus></label><button class="h-btn primary">保存名额</button></form>`,
      );
    } else if ("span" in d || "metric" in d) {
      if ("span" in d) span = +d.span;
      else metric = +d.metric;
      point = span - 1;
      render();
      $(`[data-${"span" in d ? "span" : "metric"}="${d.span ?? d.metric}"]`).focus({
        preventScroll: true,
      });
    } else if ("export" in d) {
      const text = [["日期", ...metricNames], ...series().map((r) => [r.date, ...r.values])]
        .map((r) => r.join(","))
        .join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }));
      a.download = "团队招聘记录-近" + span + "天.csv";
      a.click();
      Admin.record("导出招聘记录", "团队招聘记录 · 近 " + span + " 天", "export");
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    } else if ("point" in d) {
      highlight(+d.point);
      const row = series()[point];
      returnTo = `[data-point="${point}"]`;
      show(
        row.label + " · 团队招聘记录",
        `<div class="h-content">${metricNames.map((s, i) => `<div class="h-foot"><span>${s}</span><b>${fmt(row.values[i])}</b></div>`).join("")}</div>`,
      );
    } else if ("upcoming" in d || "advice" in d || "jobPerson" in d) {
      const key = "upcoming" in d ? "upcoming" : "advice" in d ? "advice" : "jobPerson";
      const p = people.find((p) => p.id === +d[key]);
      queue =
        page === "overview"
          ? (key === "upcoming" && hasCalendar ? agenda() : people).filter(inScope)
          : people;
      returnTo = `[data-${key === "jobPerson" ? "job-person" : key}="${p.id}"]`;
      details(p);
    } else return false;
    return true;
  }
  for (const event of ["pointerover", "focusin"])
    root.addEventListener(event, (e) => {
      if (e.target.matches("[data-point]")) highlight(+e.target.dataset.point);
    });
  root.addEventListener("keydown", (e) => {
    if (e.target.matches("[data-point]") && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      const next = +e.target.dataset.point + (e.key === "ArrowRight" ? 1 : -1);
      $(`[data-point="${next}"]`)?.focus();
    }
  });
  function card(p) {
    const plan = canSchedule && (p.stage === 1 || p.stage === 2);
    const slot = p.meeting?.stage === p.stage ? p.meeting : null;
    const hint = slot
      ? when(slot)
      : plan
        ? "安排" + stages[p.stage]
        : p.stage === 3 && !readOnly
          ? "确认录用"
          : p.stage === 0
            ? "查看简历"
            : "查看档案";
    return `<article class="profile">
      <div class="card-meta">${status(p)}${saveButton(p)}</div>
      <button type="button" class="person" data-profile="${p.id}" aria-label="查看${esc(p.name)}的资料">
        ${portrait(p)}<span class="identity"><b>${esc(p.name)}</b><span>${jobs[p.job]}</span>${location(p)}</span>
      </button>
      ${tags(p)}
      ${view === "rows" ? `<p class="row-bio">${esc(p.bio)}</p>` : ""}
      <footer>
        <span class="source">${icon("users-three", 16)}${sources[p.source]}</span>
        <button class="next" ${plan ? "data-plan" : "data-detail"}="${p.id}">
          ${slot ? icon("calendar-blank", 16) : ""}${hint}${icon("arrow-up-right", 15, "bold")}
        </button>
      </footer></article>`;
  }
  function matches(includeStage = true) {
    const q = filter.query.trim().toLowerCase();
    return people.filter(
      (p) =>
        (!filter.job || p.job === filter.job) &&
        (!includeStage || filter.stage === -1 || p.stage === filter.stage) &&
        (!filter.saved || p.saved) &&
        (!q || [p.name, p.city, p.skills, jobs[p.job]].some((v) => v.toLowerCase().includes(q))),
    );
  }
  const peoplePages = orbitListPages("#h-results", "候选人", drawPeople, [6, 12, 24]);
  function drawPeople(revealId) {
    if (page !== "candidates") return;
    const found = matches();
    const all = matches(false);
    const labels = ["全部", ...stages].map((s, i) => [
      s,
      i === 0 ? all.length : all.filter((p) => p.stage === i - 1).length,
    ]);
    $("#h-total").textContent = found.length + " 人";
    $("#phases").innerHTML = labels
      .map(
        ([name, n], i) =>
          `<button data-stage="${i - 1}" ${current(filter.stage === i - 1)}>${name}<span>${n}</span></button>`,
      )
      .join("");
    $("#h-stage").innerHTML = options(
      labels.map(([s, n], i) => (i ? s + " " + n : "全部阶段")),
      filter.stage + 1,
    );
    $("#h-job").value = filter.job;
    $("[data-saved]")?.setAttribute("aria-pressed", filter.saved);
    const batch = peoplePages.read(found, filter, found.findIndex((person) => person.id === revealId));
    $("#h-pages").innerHTML = batch.html;
    $("#profiles").className = view;
    $("#profiles").innerHTML =
      batch.items.map(card).join("") ||
      `<div class="h-empty">${icon("users-three", 42, "duotone")}<h2>没有匹配的候选人</h2>
        <button class="h-btn" data-reset>清空筛选</button></div>`;
  }
  function reset(job = 0) {
    peoplePages.reset();
    Object.assign(filter, { job, stage: -1, saved: false, query: "" });
    if ($("#h-query")) $("#h-query").value = "";
    drawSide();
    drawPeople();
  }
  function show(title, content, controls = "") {
    dialog.innerHTML = `<div class="h-dialog-header"><h2 id="h-dialog-title">${title}</h2>${controls}
      <button data-dismiss aria-label="关闭" title="关闭 (Esc)">${icon("x", 19)}</button></div>${content}`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    (dialog.querySelector("[autofocus]") || dialog.querySelector("[data-dismiss]")).focus({
      preventScroll: true,
    });
  }
  function details(p) {
    active = p;
    const pos = queue.indexOf(p);
    const change =
      queue.length < 2
        ? ""
        : `
      <span class="position">${pos + 1} / ${queue.length}</span>
      <button data-sibling="-1" aria-label="上一位" title="上一位 (←)" ${pos <= 0 ? "disabled" : ""}>${icon("caret-left", 16)}</button>
      <button data-sibling="1" aria-label="下一位" title="下一位 (→)" ${pos >= queue.length - 1 ? "disabled" : ""}>${icon("caret-right", 16)}</button>`;
    const m = p.meeting;
    const slot = m
      ? `<p class="booking">${icon("calendar-blank", 20)}${m.stage === p.stage ? "" : "原" + stages[m.stage] + "预约 · "}${when(m)} – ${time(m.start + m.duration)} · 北京时间</p>`
      : "";
    show(
      "候选人资料",
      `<div class="h-content">
      <div class="person">${portrait(p)}<div class="identity"><b>${esc(p.name)}</b><span>${jobs[p.job]} · ${sources[p.source]}</span>${location(p)}</div>${saveButton(p)}</div>
      ${tags(p)}
      ${p.bio ? `<h3>经历摘要</h3><p class="bio">${esc(p.bio)}</p>` : ""}
      <h3>招聘进度</h3>
      <ol>${stages.map((s, i) => `<li ${i === p.stage ? 'aria-current="step"' : ""} class="${i <= p.stage ? "reached" : ""}">${s}</li>`).join("")}</ol>
      ${slot}
      ${
        p.stage === 4
          ? '<p class="booking">已完成全部招聘阶段</p>'
          : readOnly
            ? ""
            : `<div class="foot-actions">
        ${canSchedule && p.stage >= 1 && p.stage <= 2 ? `<button class="h-btn" data-edit>${m ? "调整时间" : "安排面试"}</button>` : ""}
        <button class="h-btn primary" data-progress>${["通过筛选", "通过初试", "通过复试", "确认录用"][p.stage]}${icon("arrow-right", 16)}</button>
      </div>`
      }</div>`,
      change,
    );
  }
  function progress() {
    const { name, stage, meeting } = active;
    show(
      "推进招聘阶段",
      `<div class="h-content">
      <p class="bio">将 <strong>${esc(name)}</strong> 从「${stages[stage]}」移至「${stages[stage + 1]}」？${!meeting ? "" : canSchedule ? "确认后会释放" + when(meeting) + " 的面试时段。" : "团队日程为只读，原预约保持不变。"}</p>
      <div class="foot-actions"><button class="h-btn" data-back>返回资料</button>
      <button class="h-btn primary" data-advance>确认推进</button></div></div>`,
    );
  }
  function booking(p) {
    const m = p.meeting || { day, start: 540, duration: 45 };
    const starts = Array.from({ length: 35 }, (_, i) => time(540 + i * 15));
    show(
      p.meeting ? "调整面试" : "安排面试",
      `<form id="h-plan" class="h-content">
      <div class="mini-person">${portrait(p)}<div><b>${esc(p.name)}</b><p>${jobs[p.job]} · ${stages[p.stage]}</p></div></div>
      <label>面试日期（北京时间）<select name="day" autofocus>${options(
        days.map((d, i) => d + " 周" + week[i]),
        m.day,
      )}</select></label>
      <div class="field-row"><label>开始时间<select name="start">${options(starts, (m.start - 540) / 15)}</select></label>
      <label>时长<select name="duration">${options(["30 分钟", "45 分钟", "60 分钟"], (m.duration - 30) / 15)}</select></label></div>
      <p class="validation" role="status"></p>
      <div class="foot-actions">
      ${p.meeting ? '<button type="button" data-release>取消面试</button>' : ""}
      <button class="h-btn" type="button" data-back>返回资料</button>
      <button class="h-btn primary" type="submit">保存面试</button></div>
    </form>`,
    );
    validate();
  }
  function release() {
    show(
      "取消面试",
      `<div class="h-content">
      <p class="bio">取消 <strong>${esc(active.name)}</strong> ${when(active.meeting)} 的面试？候选人将保留在「${stages[active.stage]}」，可重新安排时间。</p>
      <div class="foot-actions"><button class="h-btn" data-edit>保留面试</button>
      <button class="h-btn primary" data-release-confirm>确认取消</button></div></div>`,
    );
  }
  function validate() {
    const form = $("#h-plan");
    const fields = new FormData(form);
    const d = +fields.get("day"),
      start = 540 + 15 * fields.get("start"),
      duration = 30 + 15 * fields.get("duration");
    const end = start + duration;
    const occupied = meetings(d).find(
      (p) => p !== active && p.meeting.start < end && p.meeting.start + p.meeting.duration > start,
    );
    const error =
      end > 1080
        ? "请在 18:00 前结束面试。"
        : occupied
          ? `时间冲突，${occupied.name} 已预约 ${time(occupied.meeting.start)} – ${time(occupied.meeting.start + occupied.meeting.duration)}。`
          : "";
    const hint = form.querySelector(".validation");
    hint.textContent = error || `团队日程可用，预计 ${time(end)} 结束。仅保存到本次演示。`;
    hint.classList.toggle("invalid", !!error);
    form.querySelector("button[type=submit]").disabled = !!error;
    return error ? null : { day: d, start, duration };
  }
  function addForm() {
    show(
      "添加候选人",
      `<form id="h-add" class="h-content">
      <label>姓名<input required autofocus autocomplete="off" name="name" placeholder="请输入姓名" maxlength="50"></label>
      <label>应聘岗位<select name="job">${options(jobs.slice(1), Math.max(0, (page === "overview" ? portfolio : filter.job) - 1))}</select></label>
      <div class="field-row"><label>常驻城市<input name="city" required maxlength="24" autocomplete="off"></label>
      <label>工作年限<input name="years" type="number" min="0" max="60" required placeholder="0 表示应届生"></label></div>
      <label>来源<select name="source">${options(sources, 0)}</select></label>
      <label>技能（选填）<input name="skills" maxlength="64" placeholder="用逗号分隔，多项技能可搜索"></label>
      <label>经历摘要（选填）<textarea name="bio" rows="3" maxlength="500"></textarea></label>
      <p class="validation" role="alert">仅用于演示，请填写虚构资料。</p>
      <div class="foot-actions"><button class="h-btn" type="button" data-dismiss>取消</button>
      <button class="h-btn primary" type="submit">添加到待筛选</button></div></form>`,
    );
  }
  function finish(message, focus = returnTo) {
    dialog.close();
    render();
    ($(focus) || $("h1")).focus({ preventScroll: page !== "candidates" });
    flash(message);
  }
  function dismiss() {
    dialog.close();
    ($(returnTo) || $("h1")).focus({ preventScroll: true });
  }
  function submitPerson(form) {
    const fields = Object.fromEntries(new FormData(form));
    const job = +fields.job + 1;
    const { name, city, skills, bio } = Object.fromEntries(
      ["name", "city", "skills", "bio"].map((k) => [k, fields[k].trim()]),
    );
    const error =
      !name || !city
        ? "请填写姓名和城市。"
        : people.some((p) => p.name === name && p.job === job)
          ? "该岗位已有同名候选人，请补充区分信息。"
          : "";
    if (error) {
      const hint = form.querySelector(".validation");
      hint.classList.add("invalid");
      hint.textContent = error;
      return;
    }
    const id = people.length;
    held[id] = 0;
    people.unshift({
      id,
      name,
      job,
      city,
      years: +fields.years,
      source: +fields.source,
      stage: 0,
      saved: false,
      skills: skills
        .split(/[,，、]/)
        .map((x) => x.trim())
        .filter(Boolean)
        .join(" / "),
      bio,
    });
    if (page === "overview") {
      if (portfolio) portfolio = job;
      taskIndex = 0;
      reset(job);
      go("candidates");
    } else reset(filter.job === job ? job : 0);
    Admin.record("添加候选人", name + " · " + jobs[job]);
    finish(name + " 已添加到待筛选", `[data-profile="${id}"]`);
  }
  function sibling(n) {
    const p = queue[queue.indexOf(active) + n];
    if (!p) return;
    if (page === "candidates" && /^\[data-(profile|detail|plan)=/.test(returnTo)) {
      drawPeople(p.id);
      returnTo = `[data-profile="${p.id}"]`;
    }
    details(p);
  }
  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (readOnly && b.matches("[data-save],[data-saved],[data-add],[data-progress],[data-advance]"))
      return;
    if (!canSchedule && b.matches("[data-plan],[data-edit],[data-release],[data-release-confirm]"))
      return;
    if (moduleAction(b)) return;
    if ("stage" in d) {
      filter.stage = +d.stage;
      drawPeople();
      $(`[data-stage="${d.stage}"]`).focus();
    } else if ("reset" in d) {
      reset();
      $("#h-query").focus();
    } else if ("saved" in d) {
      filter.saved = !filter.saved;
      drawPeople();
    } else if ("save" in d) {
      const p = people.find((p) => p.id === +d.save);
      p.saved = !p.saved;
      if (dialog.open) {
        b.outerHTML = saveButton(p);
        dialog.querySelector("[data-save]").focus();
      }
      drawPeople();
      if (!dialog.open) ($(`[data-save="${p.id}"]`) || $("[data-saved]")).focus();
    } else if ("view" in d) {
      view = d.view;
      root
        .querySelectorAll("[data-view]")
        .forEach((v) => v.setAttribute("aria-pressed", v.dataset.view === view));
      drawPeople();
    } else if ("day" in d) {
      day = +d.day;
      drawSide();
      if (dialog.open) show("面试日程", calendar());
      else if (page === "schedule") render();
      (dialog.open ? dialog : root).querySelector(`[data-day="${day}"]`).focus();
    } else if ("calendar" in d) {
      returnTo = "[data-calendar]";
      show("面试日程", calendar());
    } else if ("add" in d) {
      returnTo = "[data-add]";
      addForm();
    } else if ("profile" in d || "detail" in d || "event" in d || "plan" in d) {
      const id = +(d.profile ?? d.detail ?? d.event ?? d.plan);
      active = people.find((p) => p.id === id);
      queue =
        "event" in d
          ? meetings(day)
          : page === "candidates"
            ? matches()
            : page === "overview" && "profile" in d
              ? interviewees().filter(inScope).sort(byWait)
              : page === "overview"
                ? people.filter(inScope)
                : people;
      const trigger = ["event", "profile", "plan", "detail"].find((k) => k in d);
      returnTo = dialog.open ? "[data-calendar]" : `[data-${trigger}="${id}"]`;
      if ("plan" in d) booking(active);
      else details(active);
    } else if ("sibling" in d) sibling(+d.sibling);
    else if ("edit" in d) booking(active);
    else if ("release" in d) release();
    else if ("releaseConfirm" in d) {
      Admin.record("取消面试", active.name + " · " + when(active.meeting));
      day = active.meeting.day;
      active.meeting = null;
      finish(active.name + " 的面试已取消");
    } else if ("progress" in d) progress();
    else if ("back" in d) details(active);
    else if ("advance" in d) {
      active.stage++;
      held[active.id] = 0;
      Admin.record("推进招聘阶段", active.name + " · " + stages[active.stage]);
      if (canSchedule) active.meeting = null;
      finish(active.name + " 已进入" + stages[active.stage] + "阶段");
    } else if ("dismiss" in d) dismiss();
  });
  root.addEventListener("input", (e) => {
    if (e.target.id === "h-query") {
      filter.query = e.target.value;
      drawPeople();
    }
  });
  root.addEventListener("change", (e) => {
    if (e.target.id === "h-scope") {
      portfolio = +e.target.value;
      taskIndex = 0;
      render();
      $("#h-scope").focus({ preventScroll: true });
    }
    if (e.target.id === "h-job") {
      filter.job = +e.target.value;
      drawPeople();
    }
    if (e.target.id === "h-stage") {
      filter.stage = +e.target.value - 1;
      drawPeople();
    }
  });
  dialog.addEventListener("change", () => {
    if ($("#h-plan")) validate();
  });
  dialog.addEventListener("submit", (e) => {
    e.preventDefault();
    if (e.target.id === "h-goals" && !readOnly) {
      const i = +$(returnTo).dataset.goal;
      goals[i] = +new FormData(e.target).get("goal");
      Admin.record("调整招聘名额", jobs[i] + " · " + goals[i] + " 人");
      finish("招聘名额已更新");
    } else if (e.target.id === "h-add" && !readOnly) submitPerson(e.target);
    else if (e.target.id === "h-plan" && canSchedule) {
      const next = validate();
      if (!next) return;
      Admin.record(active.meeting ? "面试改期" : "安排面试", active.name + " · " + when(next));
      active.meeting = { ...next, stage: active.stage };
      day = next.day;
      finish(active.name + " 的面试已安排在" + when(next));
    }
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    dismiss();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open) dialog.innerHTML = "";
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target.matches("input, textarea, select, [contenteditable]")
    )
      return;
    if (dialog.open && dialog.querySelector("[data-sibling]")) {
      if (e.key === "ArrowLeft") sibling(-1);
      if (e.key === "ArrowRight") sibling(1);
    } else if (
      !root.hidden &&
      page === "candidates" &&
      e.key === "/" &&
      !document.querySelector("dialog[open]")
    ) {
      e.preventDefault();
      $("#h-query").focus();
    }
  });
  render();
  Admin.mount({
    pages: [
      { id: "overview", label: "招聘总览", icon: "squares-four", group: "招聘管理" },
      { id: "candidates", label: "候选人", icon: "users", count: people.length, group: "招聘管理" },
      { id: "jobs", label: "招聘岗位", icon: "briefcase", group: "招聘管理" },
      ...(hasCalendar
        ? [
            {
              id: "schedule",
              label: "面试日程",
              icon: "calendar-blank",
              count: agenda().length,
              group: "招聘管理",
            },
          ]
        : []),
    ],
    active: page,
    onNavigate: go,
    search(q) {
      const query = q.trim().toLowerCase();
      return [
        ...managed
          .filter((i) => jobs[i].includes(query))
          .map((i) => ({
            label: jobs[i],
            detail: "在招岗位",
            icon: jobIcons[i],
            run() {
              openJob(i);
            },
          })),
        ...people
          .filter((p) =>
            [p.name, p.city, p.skills, jobs[p.job], stages[p.stage]].some((x) =>
              x.toLowerCase().includes(query),
            ),
          )
          .map((p) => ({
            label: p.name,
            detail: jobs[p.job] + " · " + stages[p.stage],
            icon: "user",
            run() {
              reset();
              go("candidates");
              drawPeople(p.id);
              returnTo = `[data-profile="${p.id}"]`;
              queue = people;
              details(p);
            },
          })),
      ];
    },
  });
})();
