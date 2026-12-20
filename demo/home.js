const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const own = {
  home: '<path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  air: '<path d="M3 5h18v9H3zM7 11h10M7 17l-1 3m6-3v4m5-4 1 3"/>',
  shades: '<path d="M2 4h20M4 5v15h16V5M8 6v12M16 6v12"/>',
  bolt: '<path d="m13.5 2-10 12H11l-.5 8 10-12H13z"/>',
};
function I(k, size = 18) {
  if (!own[k] && !glyphs[k]) throw new Error("Missing icon " + k);
  return `<svg aria-hidden="true" width="${size}" height="${size}" ${own[k] ? 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"' : 'viewBox="0 0 256 256" fill="currentColor"'}>${own[k] || glyphs[k]}</svg>`;
}
const tabs = {
  overview: ["全屋总览", "squares-four"],
  devices: ["设备管理", "sliders-horizontal"],
  rules: ["自动化", "clock"],
  energy: ["用电分析", "bolt"],
  log: ["操作记录", "list-bullets"],
};
const roomInfo = [
  ["客厅", 25.5, 52, 23, "5.6% 22.5%,42.8% 22.5%,43% 77.3%,2% 77.3%,2% 52%"],
  ["餐厨", 26, 49, 56, "44.2% 22.5%,68.9% 22.5%,70.4% 52%,70.4% 77.3%,44.2% 77.3%"],
  ["主卧", 24.5, 55, 83, "70.1% 22.5%,94% 22.5%,98% 54%,97.8% 77.3%,72% 77.3%,72% 52%"],
];
const presets = [
  [
    "居家",
    "home",
    [
      [85, 24, 65],
      [68, 0, 80],
      [20, 25, 30],
    ],
  ],
  [
    "观影",
    "film-slate",
    [
      [20, 24, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
  ],
  [
    "晚安",
    "moon",
    [
      [0, 0, 0],
      [0, 0, 0],
      [8, 26, 0],
    ],
  ],
  [
    "离家",
    "sign-out",
    [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
  ],
];
const channel = [
  ["照明", "lightbulb"],
  ["空调", "air"],
  ["窗帘", "shades"],
];
const rooms = presets[0][2].map((values) => ({
  v: [...values],
  memory: values.map((n, i) => n || [70, 24, 60][i]),
}));
const schedules = [
  { time: "07:00", days: [0, 1, 2, 3, 4], preset: 0, on: true },
  { time: "08:45", days: [0, 1, 2, 3, 4], preset: 3, on: false },
  { time: "22:30", days: [0, 1, 2, 3, 4, 5, 6], preset: 2, on: true },
];
let chosen = 0,
  manual = null,
  page,
  filter = "all",
  query = "",
  selectedDay = 6,
  logKind = "all";
const dayNames = ["一", "二", "三", "四", "五", "六", "日"];
const power = [
  [62, 19, 27],
  [71, 13, 28],
  [46, 16, 30],
  [54, 12, 22],
  [66, 14, 31],
  [82, 19, 30],
  [53, 16, 25],
];
const d = (n) => String(n).padStart(2, "0");
const sum = (a) => a.reduce((s, n) => s + n, 0);
const kWh = (n) => (n / 10).toFixed(1);
const used = (i) => sum(power[i]);
const weekly = sum(power.map(sum));
const actions = [
  ["18:30", "场景", "切换到居家模式", "客厅、餐厨、主卧"],
  ["08:45", "自动化", "暂停离家计划", "工作日 08:45"],
  ["07:00", "自动化", "运行居家计划", "工作日 07:00"],
];
let lastNotice;
function toast(text) {
  const el = $("#notice");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(lastNotice);
  lastNotice = setTimeout(() => el.classList.remove("show"), 2200);
}
function add(kind, title, msg) {
  const t = new Date();
  historyPages.reset();
  actions.unshift([`${d(t.getHours())}:${d(t.getMinutes())}`, kind, title, msg]);
}
function setVal(i, k, v) {
  const room = rooms[i];
  if (v) room.memory[k] = v;
  room.v[k] = v;
}
const reading = (k, v) => (v ? v + (k === 1 ? "°C" : "%") : k === 2 ? "已合拢" : "已关闭");
const presetId = () =>
  presets.findIndex((p) => p[2].every((r, i) => r.every((n, k) => rooms[i].v[k] === n)));
function runScene(j, timer = false) {
  manual = rooms.map((r) => ({ v: r.v.slice(), memory: r.memory.slice() }));
  presets[j][2].forEach((list, i) => list.forEach((v, k) => setVal(i, k, v)));
  const title = (timer ? "模拟执行" : "已切换到") + presets[j][0] + "模式";
  add(timer ? "自动化" : "场景", title, "客厅、餐厨、主卧");
  if (page === "overview") update();
  else render();
  toast(title);
}
function revert() {
  if (!manual) return;
  rooms.splice(0, rooms.length, ...manual);
  manual = null;
  add("场景", "已撤销场景切换", "恢复三个房间的设备状态");
  update();
  toast("已恢复切换前的状态");
}
function record(i, k) {
  manual = null;
  add("设备", `${roomInfo[i][0]} · ${channel[k][0]}`, reading(k, rooms[i].v[k]));
  if (page === "overview") update();
}
function sw(label, on, attrs) {
  return `<button class="toggle" role="switch" aria-checked="${on}" aria-label="${label}" ${attrs}></button>`;
}
function infoHead(title, detail, extra = "") {
  return `<div class="row intro"><div><h1>${title}</h1><p>${detail}</p></div>${extra}</div>`;
}
const next = (link, text) => `<a class="more" href="#${link}">${text} ${I("caret-right", 14)}</a>`;
function scenePicker() {
  return `<section class="card floor"><div class="row pad"><div class="floor-id"><h2>云杉公寓</h2><span id="running"></span></div>${next("devices", "设备管理")}</div>
 <div class="plan" role="group" aria-label="选择控制房间">
 <img alt="" src="${floor}" draggable="false">
 ${roomInfo
   .map(
     (
       [name, t, h, x, shape],
       i,
     ) => `<div class="light" aria-hidden="true" data-zone="${i}" style="clip-path:polygon(${shape})"><img src="${floor}" alt="" draggable="false"></div>
 <button class="pin" data-room="${i}" style="left:${x}%" aria-controls="remote"><span>${name}</span><small></small></button>`,
   )
   .join("")}
 </div>
 <div class="row preset-label"><b>全屋场景</b><button id="undo" class="muted" disabled>${I("arrow-counter-clockwise", 15)}撤销切换</button></div>
 <div class="presets">${presets.map(([name, k], i) => `<button data-scene="${i}">${I(k, 19)}${name}</button>`).join("")}</div></section>`;
}
// Light, its paper shade and the floor plan share a single brightness reading.
function lantern() {
  const ribs = Array.from({ length: 25 }, (_, i) => {
    const lat = ((i - 12) * Math.PI) / 27;
    const y = (44 + 38 * Math.sin(lat)).toFixed(1);
    const dx = 38 * Math.cos(lat);
    return `<path d="M${(46 - dx).toFixed(1)} ${y}q${dx.toFixed(1)} ${(dx * 0.15).toFixed(1)} ${(2 * dx).toFixed(1)} 0"/>`;
  }).join("");
  return `<svg class="lantern" viewBox="0 0 92 105" aria-hidden="true">
  <defs>
    <radialGradient id="paper" cx=".38" cy=".32" r=".68">
      <stop stop-color="#bdb7aa"/><stop offset=".82" stop-color="#736b61"/><stop offset="1" stop-color="#433b33"/>
    </radialGradient>
    <radialGradient id="lit">
      <stop stop-color="#fffef3"/><stop offset=".38" stop-color="#fff4c7"/>
      <stop offset=".83" stop-color="#ffc573"/><stop offset="1" stop-color="#dd8736"/>
    </radialGradient>
  </defs>
  <ellipse cx="46" cy="97" rx="36" ry="4" opacity=".38"/>
  <path fill="none" stroke="#1e1711" stroke-width="2.6" stroke-linecap="round" d="M32 73l-6 23m34-23 6 23M46 77v22"/>
  <path fill="none" stroke="#ffdfaa" stroke-opacity=".46" d="M32 73l-6 23m34-23 6 23M46 77v22"/>
  <ellipse cx="46" cy="7" rx="10" ry="2.6" fill="#503f26"/>
  <circle cx="46" cy="44" r="38" fill="url(#paper)"/>
  <circle class="emission" cx="46" cy="44" r="38" fill="url(#lit)"/>
  <g fill="none" stroke-width=".8" stroke="#573106" opacity=".41">${ribs}</g>
  <path d="M42 7Q31 42 42 82M50 7Q61 42 50 82" stroke="#704619" fill="none" opacity=".2"/>
  </svg>`;
}
const minTemp = 16,
  maxTemp = 30;
function thermostat() {
  const ticks = Array.from(
    { length: maxTemp - minTemp + 1 },
    (_, i) =>
      `<path transform="rotate(${(180 * i) / (maxTemp - minTemp)} 88 88)" d="M20 88h${i % 2 ? 3 : 6}"/>`,
  ).join("");
  return `<div class="thermo">
    <button data-step="-1" aria-label="降低一度">${I("minus")}</button>
    <div class="dial">
      <svg viewBox="0 0 176 98" aria-hidden="true">
        <g fill="none" stroke-linecap="round">
          <g stroke="#676e6e" stroke-width="1.5">${ticks}</g>
          <path d="M10 88a78 78 0 0 1 156 0" stroke="#404545" stroke-width="8"/>
          <path class="arc" pathLength="100" d="M10 88a78 78 0 0 1 156 0" stroke="currentColor" stroke-width="8"/>
        </g>
        <circle class="knob" cx="10" cy="88" r="7" fill="white" stroke="currentColor" stroke-width="3"/>
      </svg>
      <output aria-label="设定温度"></output><small>设定温度</small>
    </div>
    <button data-step="1" aria-label="提高一度">${I("plus")}</button>
  </div>`;
}
function controls() {
  return `<section class="card remote" id="remote">
 <div class="row"><h2 id="current" aria-live="polite"></h2><span class="ok">设备在线</span></div>
 <div class="segments">${roomInfo.map(([name], i) => `<button data-room="${i}">${name}</button>`).join("")}</div>
 ${channel
   .map(
     ([label, g], k) => `<div class="control" data-panel="${k}">
 <div class="row"><b>${I(g, 19)}${label}</b>${sw(label, false, `data-switch="${k}"`)}</div>
 ${
   k === 1
     ? thermostat()
     : `${k === 0 ? lantern() + '<div class="level"><output for="light"></output><small>亮度</small></div>' : ""}
       <div class="row slider"><input type="range" id="${k === 0 ? "light" : "shades"}" aria-label="${k === 0 ? "灯光亮度" : "窗帘开合度"}" data-range="${k}" min="0" max="100">${k === 2 ? '<output for="shades"></output>' : ""}</div>`
 }</div>`,
   )
   .join("")}
 </section>`;
}
function update() {
  const [name, temp, humidity] = roomInfo[chosen];
  const currentRoom = $("#current");
  if (currentRoom.dataset.roomId !== String(chosen)) {
    currentRoom.dataset.roomId = chosen;
    currentRoom.innerHTML = `${name} <small>实测 ${temp}°C · 湿度 ${humidity}%</small>`;
    $(".segments").style.setProperty("--room", chosen);
  }
  $("#running").textContent = `${sum(rooms.map((r) => r.v.filter(Boolean).length))} / 9 台开启`;
  for (const el of $$("[data-room]")) {
    const i = +el.dataset.room;
    el.setAttribute("aria-pressed", chosen === i);
    if (el.matches(".pin")) {
      const value = rooms[i].v[0];
      el.querySelector("small").textContent = value ? value + "%" : "关灯";
      el.setAttribute("aria-label", roomInfo[i][0] + " · 照明" + (value ? value + "%" : "已关闭"));
    }
  }
  for (const layer of $$(".light")) {
    const v = rooms[+layer.dataset.zone].v;
    layer.style.setProperty("--light", v[0] / 100);
  }
  const current = presetId();
  for (const el of $$("[data-scene]"))
    el.setAttribute("aria-pressed", current === +el.dataset.scene);
  $("#undo").disabled = !manual;
  rooms[chosen].v.forEach((v, k) => {
    const button = $(`[data-switch="${k}"]`);
    button.setAttribute("aria-checked", !!v);
    button.setAttribute("aria-label", name + channel[k][0]);
    const panel = button.closest(".control");
    if (k === 1) {
      const output = panel.querySelector("output");
      if (output.textContent !== (v ? v + "°C" : "关闭")) {
        output.innerHTML = v ? v + "<small>°C</small>" : "关闭";
        panel.style.setProperty("--level", v ? (v - minTemp) / (maxTemp - minTemp) : 0);
      }
      panel.querySelector(".dial > small").textContent = v
        ? "设定温度"
        : "上次 " + rooms[chosen].memory[k] + "°C";
      panel.querySelector('[data-step="-1"]').disabled = !v || v <= minTemp;
      panel.querySelector('[data-step="1"]').disabled = !v || v >= maxTemp;
    } else {
      const range = panel.querySelector("input");
      range.value = v;
      range.style.setProperty("--value", v + "%");
      range.setAttribute("aria-valuetext", v + "%");
      if (k === 0) panel.style.setProperty("--light", v / 100);
      const output = panel.querySelector("output");
      if (output.value !== v + "%") output.value = v + "%";
    }
  });
}
function energy(full = false) {
  const names = ["空调", "照明", "其他"];
  return `<section class="card pad usage${full ? " full" : ""}"><div class="row"><h2>近七天用电</h2>${full ? '<span class="muted">11 月 24 日 – 30 日</span>' : next("energy", "用电分析")}</div>
 <div class="charttop"><div><strong>${kWh(weekly)}</strong> kWh<p>${full ? `日均 ${kWh(weekly / 7)} kWh` : "11.24 – 11.30"}</p></div>
 <div class="chart">${power.map((a, i) => `<button aria-label="11 月 ${24 + i} 日，${kWh(used(i))} 千瓦时" data-day="${i}" aria-pressed="${selectedDay === i}" style="--h:${used(i) / (full ? 2 : 1.4)}%">${full ? `<em>${kWh(used(i))}</em><i>${a.map((v, k) => `<span style="flex:${v};background:var(--p${k})"></span>`).join("")}</i>` : "<i></i>"}<span>${24 + i}</span></button>`).join("")}</div></div>
 <div class="split row" aria-live="polite"><b>11 月 ${24 + selectedDay} 日</b><b>${kWh(used(selectedDay))} kWh</b></div>
 <div class="track">${power[selectedDay].map((n, i) => `<i style="flex:${n};background:var(--p${i})"></i>`).join("")}</div>
 <div class="legend">${names.map((name, i) => `<span><i style="background:var(--p${i})"></i>${name} <em>${kWh(power[selectedDay][i])}</em></span>`).join("")}</div>
 </section>`;
}
function energyRecords() {
  return `<section class="card pad"><div class="row"><h2>每日用量</h2><span class="muted">单位 kWh</span></div>
 <div class="measure"><span>日期</span><span>空调</span><span>照明</span><span>其他</span><span>合计</span></div>
 ${power.map((items, i) => `<button class="measure" data-day="${i}" aria-pressed="${i === selectedDay}"><span>11/${24 + i}</span>${[...items, used(i)].map((v) => `<span>${kWh(v)}</span>`).join("")}</button>`).join("")}</section>`;
}
const repeatDays = (days) =>
  days.length === 7
    ? "每天"
    : days.join() === "0,1,2,3,4"
      ? "工作日"
      : "周" + days.map((n) => dayNames[n]).join("、");
const planPages = orbitListPages(".plans", "自动化计划", render, [6, 12, 24]);
const historyPages = orbitListPages(".home-history", "操作记录", render);
let savedPlan = -1;
function rules(full = false) {
  const batch = full ? planPages.read(schedules, null, savedPlan) : {start: 0, items: schedules.slice(0, 3), html: ""};
  savedPlan = -1;
  return `<section class="card pad plans"><div class="row"><h2>${full ? "全屋定时场景" : "自动化"}</h2>${full ? `<button class="cta" data-add>${I("plus", 16)}新建计划</button>` : next("rules", schedules.length > 3 ? `全部 ${schedules.length} 项计划` : "管理计划")}</div>
 ${schedules.length ? "" : '<p class="blank">暂无定时计划</p>'}${batch.items
   .map(
     (r, offset) => {
       const i = batch.start + offset;
       return `<div class="entry">
 <button data-edit="${i}" aria-label="编辑${r.time}的计划"><span class="emblem">${I(presets[r.preset][1], 20)}</span><span><b>${presets[r.preset][0]}模式</b><small>${repeatDays(r.days)}</small></span><strong>${r.time}</strong>${I("pencil-simple", 14)}</button>
 ${sw(r.time + " 定时计划", r.on, `data-rule="${i}"`)}
 ${full ? `<button class="trial" data-test="${i}" ${r.on ? "" : "disabled"}>模拟执行</button>` : ""}</div>`;
     }
   )
   .join("")}${batch.html}</section>`;
}
function openRule(i) {
  const r = schedules[i] || { time: "19:30", preset: 1, days: [0, 1, 2, 3, 4, 5, 6] };
  const dialog = $("dialog");
  dialog.innerHTML = `<form><div class="row"><h2 id="rule-title">${schedules[i] ? "编辑" : "新建"}自动化</h2><button type="button" aria-label="关闭" data-close>${I("x")}</button></div>
 <label>执行场景<select name="preset">${presets.map(([s], k) => `<option value="${k}" ${r.preset === k ? "selected" : ""}>${s}模式</option>`).join("")}</select></label>
 <label>时间<input name="at" type="time" required value="${r.time}"></label>
 <fieldset><legend>重复日期</legend>${dayNames.map((name, k) => `<label><input type="checkbox" value="${k}" name="day" ${r.days.includes(k) ? "checked" : ""}><span>${name}</span></label>`).join("")}</fieldset>
 <p role="alert"></p><div class="end">${schedules[i] ? `<button type="button" class="delete-rule">删除</button>` : ""}<button type="button" data-close>取消</button><button class="cta">保存计划</button></div></form>`;
  const remove = dialog.querySelector(".delete-rule");
  if (remove)
    remove.onclick = () => {
      if (!remove.hasAttribute("data-confirm")) {
        remove.setAttribute("data-confirm", "");
        remove.textContent = "确认删除";
        dialog.querySelector('[role="alert"]').textContent =
          "将删除 " + r.time + " 的" + presets[r.preset][0] + "计划";
        return;
      }
      schedules.splice(i, 1);
      add("自动化", "删除" + presets[r.preset][0] + "计划", repeatDays(r.days) + " " + r.time);
      dialog.close();
      render();
      ($(`[data-edit="${i}"]`) || $("[data-add]") || $(".plans .more")).focus({
        preventScroll: true,
      });
      toast("已删除定时计划");
    };
  dialog.querySelector("form").oninput = () => {
    if (remove) {
      remove.textContent = "删除";
      remove.removeAttribute("data-confirm");
    }
    dialog.querySelector('[role="alert"]').textContent = "";
  };
  dialog.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const days = data.getAll("day").map(Number),
      time = data.get("at"),
      preset = +data.get("preset");
    const problem = dialog.querySelector('[role="alert"]');
    if (!days.length) {
      problem.textContent = "请至少选择一天";
      return;
    }
    if (
      schedules.some((s, n) => n !== i && s.time === time && days.some((d) => s.days.includes(d)))
    ) {
      problem.textContent = "同一时间已有计划，请调整日期或时间";
      return;
    }
    schedules[i] = { days, time, preset, on: r.on ?? true };
    savedPlan = i;
    add("自动化", "保存" + presets[preset][0] + "计划", repeatDays(days) + " " + time);
    dialog.close();
    render();
    $(`[data-edit="${i}"]`).focus({ preventScroll: true });
    toast("定时计划已保存");
  };
  dialog.showModal();
}
function devices() {
  return `<section class="card pad"><div class="row intro"><h2>全屋设备</h2><div class="tools"><input type="search" placeholder="搜索房间或设备" aria-label="搜索房间或设备" id="query"><select id="filter" aria-label="运行状态"><option value="all">全部状态</option><option value="on">已开启</option><option value="off">已关闭</option></select></div></div><section id="device-grid"></section></section>`;
}
function deviceGrid() {
  const showRooms = filter === "all" && !query.trim();
  const matches = rooms
    .flatMap(({ v }, i) =>
      v.map((val, k) => {
        const [room, temp, humidity] = roomInfo[i];
        const name = room + channel[k][0];
        if (!name.includes(query.trim()) || (filter !== "all" && (filter === "on") !== !!val))
          return "";
        const heading = showRooms && k === 0
          ? `<div class="room-reading"><b>${room}</b><small>实测 ${temp}°C · 湿度 ${humidity}%</small></div>`
          : "";
        return `${heading}<article><div class="row"><b>${I(channel[k][1])}${room} · ${channel[k][0]}</b>${sw(name, !!val, `data-device="${i}-${k}"`)}</div><div class="row"><strong>${reading(k, val)}</strong><button class="more" data-open="${i}">调节设备 ${I("caret-right", 14)}</button></div></article>`;
      }),
    )
    .join("");
  $("#device-grid").innerHTML =
    matches || '<p class="blank">没有匹配的设备 <button data-clear>重置筛选</button></p>';
}
function logList() {
  const batch = historyPages.read(actions.filter((a) => logKind === "all" || a[1] === logKind), logKind);
  return `<section class="card pad home-history"><div class="row intro"><h2>本次演示</h2><select aria-label="筛选记录" id="history">${["全部记录", "场景", "设备", "自动化"].map((s, i) => `<option value="${i ? s : "all"}">${s}</option>`).join("")}</select></div>
 ${batch.items
   .map(
     ([time, kind, title, msg]) =>
       `<div class="history-row"><small>${time}</small><span>${kind}</span><b>${title}</b><p>${msg}</p></div>`,
   )
   .join("") || '<p class="blank">暂无匹配记录</p>'}${batch.html}</section>`;
}
function render() {
  page = location.hash.slice(1);
  if (!Object.hasOwn(tabs, page)) page = "overview";
  document.title = tabs[page][0] + " · 栖光智能家居";
  document.querySelector("dialog").close();
  $("#topbar").innerHTML =
    `<div class="bar"><div class="brand"><span>${I("home", 22)}</span>栖光</div>
 <nav>${Object.entries(tabs)
   .map(
     ([key, [label, g]]) =>
       `<a href="#${key}" ${page === key ? 'aria-current="page"' : ""}>${I(g, 16)}${label}</a>`,
   )
   .join("")}</nav>
 <a class="back" href="orbit.html?tool=templates">${I("arrow-left", 16)}组件参考</a></div>`;
  const views = {
    overview: () =>
      `<div class="main-grid">${scenePicker()}${controls()}</div><div class="two">${energy()}${rules()}</div>`,
    devices,
    energy: () => `<div class="two">${energy(true)}${energyRecords()}</div>`,
    rules: () => rules(true),
    log: logList,
  };
  const hints = {
    overview: "按房间调节，或切换全屋场景",
    devices: "按房间核对设备状态",
    rules: "计划仅支持手动模拟执行",
    energy: "按天对比历史用电构成",
    log: "查看设备、场景与计划变更",
  };
  orbitChartIntro.dispose();
  $("#home").innerHTML =
    infoHead(tabs[page][0], hints[page], `<span class="demo">${I("database", 15)}模拟数据</span>`) +
    views[page]();
  orbitChartIntro.number("home-week-" + page, $(".usage .charttop strong"));
  orbitChartIntro("home-" + page, $(".usage .chart"), "rise", "button > i");
  if (page === "overview") update();
  if (page === "devices") {
    $("#query").value = query;
    $("#filter").value = filter;
    deviceGrid();
  }
  if (page === "log") $("#history").value = logKind;
}
function action(e) {
  const b = e.target.closest("button,[data-zone]");
  if (!b || b.disabled) return;
  const d = b.dataset;
  if ("room" in d || "zone" in d) {
    chosen = +(d.room ?? d.zone);
    update();
    if ("zone" in d) $(`.pin[data-room="${chosen}"]`).focus({ preventScroll: true });
  } else if ("scene" in d) runScene(+d.scene);
  else if (b.id === "undo") revert();
  else if ("switch" in d || "device" in d) {
    const [i, k] = d.device ? d.device.split("-").map(Number) : [chosen, +d.switch];
    const r = rooms[i];
    setVal(i, k, r.v[k] ? 0 : r.memory[k]);
    record(i, k);
    if (d.device && filter === "all") {
      b.setAttribute("aria-checked", !!r.v[k]);
      b.closest("article").querySelector("strong").textContent = reading(k, r.v[k]);
    } else if (d.device) {
      deviceGrid();
      ($(`[data-device="${d.device}"]`) || $("#filter")).focus({ preventScroll: true });
    }
  } else if ("step" in d) {
    setVal(chosen, 1, Math.min(maxTemp, Math.max(minTemp, rooms[chosen].v[1] + Number(d.step))));
    record(chosen, 1);
  } else if ("day" in d) {
    selectedDay = +d.day;
    for (const day of $$("[data-day]"))
      day.setAttribute("aria-pressed", +day.dataset.day === selectedDay);
    $(".split b:first-child").textContent = `11 月 ${24 + selectedDay} 日`;
    $(".split b:last-child").textContent = kWh(used(selectedDay)) + " kWh";
    const amounts = $$(".legend em");
    $$(".track i").forEach((bar, i) => {
      bar.style.flexGrow = power[selectedDay][i];
      amounts[i].textContent = kWh(power[selectedDay][i]);
    });
  } else if ("edit" in d || "add" in d) openRule(d.edit == null ? schedules.length : +d.edit);
  else if ("close" in d) $("dialog").close();
  else if ("test" in d) {
    runScene(schedules[d.test].preset, true);
    $(`[data-test="${d.test}"]`).focus({ preventScroll: true });
  } else if ("rule" in d) {
    const r = schedules[d.rule];
    r.on = !r.on;
    b.setAttribute("aria-checked", r.on);
    const test = b.parentElement.querySelector("[data-test]");
    if (test) test.disabled = !r.on;
    add(
      "自动化",
      (r.on ? "开启" : "暂停") + presets[r.preset][0] + "计划",
      repeatDays(r.days) + " " + r.time,
    );
  } else if ("open" in d) {
    chosen = +d.open;
    location.hash = "overview";
  } else if ("clear" in d) {
    filter = "all";
    query = "";
    render();
    $("#query").focus();
  }
}
document.addEventListener("click", action);
document.addEventListener("input", ({ target: t }) => {
  if (t.matches("[data-range]")) {
    setVal(chosen, +t.dataset.range, t.valueAsNumber);
    manual = null;
    update();
  } else if (t.id === "query") {
    query = t.value;
    deviceGrid();
  }
});
document.addEventListener("change", ({ target: t }) => {
  if (t.matches("[data-range]")) record(chosen, +t.dataset.range);
  else if (t.id === "filter") {
    filter = t.value;
    deviceGrid();
  } else if (t.id === "history") {
    logKind = t.value;
    render();
    $("#history").focus({ preventScroll: true });
  }
});
window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
  $("nav a[aria-current]").scrollIntoView({ inline: "nearest", block: "nearest" });
});
render();
