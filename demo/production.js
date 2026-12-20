(() => {
  "use strict";

  const app = document.querySelector("#scene");
  const options = new URLSearchParams(location.search);
  const readOnly = options.get("access") === "read";
  const hasReadings = options.get("metric") !== "off";
  const hasHistory = hasReadings && options.get("history") !== "off";
  const fixedLine = options.get("line") === "fixed";
  app.classList.toggle("pf-snapshot", !hasHistory);
  const esc = Scene.escape;
  const fmt = (n) => n.toLocaleString("en-US");
  const two = (n) => String(n).padStart(2, "0");
  const machines = [
    {
      name: "振动上料机",
      short: "自动上料",
      field: "送料振幅",
      unit: "mm",
      base: 2.6,
      limit: 4,
      issue: "振幅偏高",
      aux: "送料频率",
      auxVal: "46 Hz",
    },
    {
      name: "伺服压装机",
      short: "精密压装",
      field: "压装力",
      unit: "kN",
      base: 22,
      limit: 26,
      issue: "压装力过高",
      aux: "压头行程",
      auxVal: "126 mm",
    },
    {
      name: "锁付机械臂",
      short: "螺丝锁付",
      field: "电机温度",
      unit: "°C",
      base: 66,
      limit: 80,
      issue: "电机温度过高",
      aux: "锁付扭矩",
      auxVal: "2.4 N·m",
    },
    {
      name: "视觉检测仪",
      short: "视觉检测",
      field: "检测耗时",
      unit: "ms",
      base: 80,
      limit: 110,
      issue: "检测耗时过长",
      aux: "检测精度",
      auxVal: "0.02 mm",
    },
    {
      name: "自动封箱机",
      short: "成品包装",
      field: "封合温度",
      unit: "°C",
      base: 153,
      limit: 175,
      issue: "封合温度偏高",
      aux: "热封时长",
      auxVal: "0.8 s",
    },
  ];
  const lines = ["总装一线", "总装二线", "总装三线"];
  const shifts = ["白班 08:00 – 16:00", "中班 16:00 – 00:00"];
  const cases = [
    [2, 3, 0],
    [1, 4],
    [4, 0],
    [3, 1, 2],
    [0, 4],
    [1, 3, 2],
  ].map((ids, k) => ({
    goal: [6400, 6000, 7200, 6800, 5600, 6400][k],
    // Four completed 15-minute lots per hour, including ramp-up and breaks.
    volume: [
      62, 111, 167, 206, 224, 242, 216, 225, 174, 183, 232, 208, 93, 147, 224, 246, 235, 211, 183,
      212, 239, 224, 141, 111,
    ].map((n, i) =>
      k === 0
        ? n
        : Math.round(
            n * [1, 0.94, 1.125, 1.06, 0.875, 1][k] * (0.98 + 0.1 * Math.sin(i * 0.93 + k)),
          ),
    ),
    alarms: ids.map((id, i) => ({
      id,
      stage: i === 0 ? 0 : i === ids.length - 1 ? 2 : 1,
      since: [3, 13, 28][i],
      peak: +(machines[id].limit * [1.078, 1.044, 1.026][i]).toFixed(1),
      ack: i > 0 ? [-1, -10, -26][i] * 60 : null,
      closed: i === ids.length - 1 ? (ids.length === 2 ? -480 : -1200) : null,
      note: i === ids.length - 1 ? "已复核参数，试运行读数稳定。" : "",
    })),
  }));
  let line = 0,
    shift = 0,
    selected = 2,
    range = 15,
    bucket = 1,
    elapsed = 0,
    playing = true;
  let page = "monitor";
  const filters = {
    devices: { query: "", state: 0, scope: 0 },
    alerts: { query: "", state: 0, scope: 0 },
  };
  const current = (l = line) => cases[l * 2 + shift];
  const code = (id, l = line) => String.fromCharCode(65 + l) + "-" + two(id + 1);
  const alarm = (id, l = line) => current(l).alarms.find((a) => a.id === id);
  const pending = (l = line) => current(l).alarms.filter((a) => a.stage < 2);
  const offline = (id, l = line) => l === 1 && shift === 0 && id === 1;
  const active = (id, l = line) => alarm(id, l)?.stage < 2;
  const clock = (offset, seconds = false) => {
    const t = (14 + shift * 8) * 3600 + offset;
    return (
      two(Math.floor(t / 3600)) +
      ":" +
      two(Math.floor(t / 60) % 60) +
      (seconds ? ":" + two(t % 60) : "")
    );
  };
  function value(id, t = elapsed, l = line) {
    if (offline(id, l)) return "未知";
    const m = machines[id],
      a = alarm(id, l);
    const start = a ? -a.since * 60 : Infinity;
    const high = a && t >= start && (a.closed === null || t < a.closed);
    const x = t / 15 + id * 2 + l + shift;
    const noise =
      Math.sin(x * 0.32) * 0.5 +
      Math.sin(x * 1.83) * 0.4 +
      Math.sin(x * 4.1) * 0.23 +
      Math.cos(x * 7.3) * 0.16;
    const normal = m.base + (m.limit - m.base) * noise * 0.38;
    const v = high
      ? Math.max(m.limit + 0.1, a.peak + noise * m.limit * 0.018)
      : t < start && t >= start - 90
        ? normal + ((m.limit - normal) * (t - start + 90)) / 90
        : normal;
    return v.toFixed(1);
  }

  const reading = (id, l = line) =>
    !hasReadings
      ? status(id, l)
      : offline(id, l)
        ? "未知"
        : value(id, elapsed, l) + " " + machines[id].unit;
  const stateClass = (id, l = line) => (offline(id, l) ? "pf-lost" : active(id, l) ? "pf-hot" : "");
  // Oblique projection. Depth recedes towards the upper right.
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const shades = {
    steel: ["var(--pf-steel)", "var(--pf-alloy)", "var(--pf-glint)"],
    light: ["var(--pf-metal)", "var(--pf-alloy)", "var(--pf-white)"],
    mid: ["var(--pf-iron)", "var(--pf-carbon)", "var(--pf-steel)"],
    dark: ["var(--pf-rim)", "var(--pf-rim)", "var(--pf-iron)"],
    black: ["var(--pf-rim)", "var(--pf-black)", "var(--pf-carbon)"],
  };
  const gradient = (name, from, to, vertical = false) =>
    `<linearGradient id="p-${name}" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;
  const defs = `<defs>
    ${Object.entries(shades)
      .map(([k, [f, s, t]]) => gradient(k, f, s, true) + gradient(k + "lid", t, f))
      .join("")}
    <linearGradient id="p-cylinder"><stop stop-color="var(--pf-iron)"/><stop offset=".33" stop-color="var(--pf-glint)"/><stop offset=".6" stop-color="var(--pf-steel)"/><stop offset="1" stop-color="var(--pf-carbon)"/></linearGradient>
    ${gradient("arm", "var(--pf-arm-lit)", "var(--pf-arm-shade)", true)}
    ${gradient("joint", "var(--pf-alloy)", "var(--pf-rim)", true)}
    <pattern id="p-stripes" width="10" height="10" patternTransform="skewX(-32)" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="var(--pf-rim)"/><rect width="5" height="10" fill="var(--pf-arm)"/></pattern>
  </defs>`;
  function box(x, y, w, d, h, c = "steel") {
    const [, s, t] = shades[c],
      dx = d * 0.66,
      dy = -d * 0.42;
    return `<g transform="translate(${x} ${y})" stroke="var(--pf-black)" stroke-width=".8" stroke-linejoin="round">
      <path d="M0 0h${w}v-${h}H0Z" fill="url(#p-${c})"/>
      <path d="M${w} 0l${dx} ${dy}v-${h}l-${dx} ${-dy}Z" fill="${s}"/>
      <path d="M0 -${h}l${dx} ${dy}h${w}l-${dx} ${-dy}Z" fill="url(#p-${c}lid)"/>
      <path d="M1 ${1 - h}h${w - 1}" stroke="${t}" opacity=".8"/></g>`;
  }
  const cylinder = (x, y, r, h, fill = "url(#p-cylinder)", lid = "var(--pf-metal)") =>
    `<g stroke="var(--pf-black)" stroke-width="1"><path d="M${x - r} ${y - h}v${h}a${r} ${r * 0.36} 0 0 0 ${2 * r} 0v-${h}" fill="${fill}"/><ellipse cx="${x}" cy="${y - h}" rx="${r}" ry="${r * 0.36}" fill="${lid}"/></g>`;
  const boxGroup = (x, y, str) => `<g transform="translate(${x} ${y})">${str}</g>`;
  const path = (d, stroke, width = 1, extra = "") =>
    `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="none" ${extra}/>`;
  const lamp = (x, y) =>
    boxGroup(
      x,
      y,
      `${cylinder(0, 0, 4, 23)}
    <rect x="-5" y="-44" width="10" height="23" rx="2" fill="var(--pf-carbon)"/>
    <circle cy="-40" r="23" fill="currentColor" opacity=".26" style="filter:blur(7px)"/><rect x="-5" y="-45" width="10" height="10" rx="2" fill="currentColor" stroke="var(--pf-glint)" stroke-width=".8"/>
    <path d="M-4 -32h8m-8 5h8" stroke="var(--pf-alloy)" stroke-width="3"/>`,
    );
  const display = (x, y) =>
    boxGroup(
      x,
      y,
      `
    ${box(0, 0, 32, 5, 24, "dark")}
    <rect x="3" y="-21" width="26" height="14" fill="var(--pf-black)"/>
    <path d="M5 -15h4l2 2 3-5 2 6 3-3h7" stroke="var(--pf-beam)" fill="none"/>
    <circle cx="26" cy="-4" r="1.6" fill="currentColor"/>`,
    );
  const vent = (x, y, w) => repeat(5, (i) => path(`M${x} ${y + i * 3}h${w}`, "var(--pf-black)", 1.6));
  const pedestal = (x, y, w, d, h) =>
    boxGroup(
      x,
      y,
      `
    ${box(4, 0, w - 8, d - 6, 9, "black")}${box(0, -8, w, d, h - 10, "mid")}${box(-1, -h + 4, w + 2, d, 6, "steel")}
    ${repeat(2, (i) =>
      boxGroup(
        i * (w / 2 - 2) + 4,
        0,
        `<rect y="${5 - h}" width="${w / 2 - 6}" height="${h - 17}" fill="url(#p-steel)" stroke="var(--pf-carbon)"/>
      <rect x="${w / 2 - 14}" y="${12 - h}" width="3" height="11" rx="1" fill="var(--pf-black)"/>
      ${i ? vent(6, -28, 16) : '<path d="M6 -23h17v7H6z" fill="url(#p-stripes)"/>'}`,
      ),
    )}
  `,
    );
  function feeder() {
    return `${pedestal(-78, 0, 124, 81, 67)}
      ${box(-62, -78, 88, 30, 20, "dark")}${cylinder(-7, -87, 51, 14, "var(--pf-carbon)")}
      ${cylinder(-7, -100, 44, 8, "var(--pf-arm)")}${cylinder(-7, -108, 57, 29)}
      ${cylinder(-7, -136, 65, 9)}${cylinder(-7, -145, 57, 1, "var(--pf-carbon)", "var(--pf-carbon)")}
      ${repeat(4, (i) => `<ellipse cx="-7" cy="${-142 - i}" rx="${51 - i * 9}" ry="${18 - i * 3}" stroke="var(--pf-steel)" fill="none" stroke-width="3"/>`)}
      ${repeat(9, (i) => box(-13 + Math.cos(i * 0.6) * 45, -143 + Math.sin(i * 0.6) * 16, 7, 6, 4, "light"))}
      ${box(34, -116, 51, 17, 12, "mid")}${lamp(61, -82)}${display(-66, -36)}`;
  }
  function press() {
    return `${pedestal(-78, 0, 129, 86, 72)}
      ${box(-28, -105, 109, 14, 112, "mid")}
      ${box(-57, -80, 82, 46, 9, "dark")}${box(-38, -89, 44, 38, 10)}
      ${box(-16, -137, 35, 24, 36, "dark")}${cylinder(-2, -105, 11, 35)}
      ${cylinder(-2, -103, 18, 10, "var(--pf-carbon)")}
      ${[-70, 33].map((x) => box(x, -72, 14, 19, 118, "light") + box(x + 4, -74, 5, 2, 108, "mid")).join("")}
      ${box(-77, -174, 129, 79, 28, "light")}${box(-78, -168, 131, 1, 6, "dark")}
      ${box(-30, -210, 55, 53, 17, "mid")}${box(-23, -227, 41, 45, 15, "dark")}
      ${vent(-59, -196, 20)}${lamp(58, -216)}
      <path d="M-24 -189h59" stroke="var(--pf-rim)" stroke-width="5"/>
      <path d="M-43 -75h65" stroke="url(#p-stripes)" stroke-width="9"/>
      ${display(33, -115)}`;
  }
  function robot() {
    const joint = (x, y, r) =>
      boxGroup(
        x,
        y,
        `
      <circle r="${r}" fill="var(--pf-arm-shade)" stroke="var(--pf-arm-rim)" stroke-width="2"/>
      <circle r="${r - 2}" fill="url(#p-arm)" stroke="var(--pf-arm)" stroke-width="2"/>
      <circle r="${r * 0.67}" fill="url(#p-joint)" stroke="var(--pf-arm-rim)" stroke-width="2"/>
      <circle r="${r * 0.37}" fill="var(--pf-black)" stroke="var(--pf-steel)"/>
      ${repeat(6, (i) => `<circle cx="${Math.cos(i * 1.047) * r * 0.53}" cy="${Math.sin(i * 1.047) * r * 0.53}" r="1.2" fill="var(--pf-metal)"/>`)}`,
      );
    return `${box(-89, 0, 103, 84, 17, "dark")}${box(-86, -17, 98, 80, 10)}
      ${cylinder(-26, -39, 46, 14, "var(--pf-carbon)", "var(--pf-iron)")}${cylinder(-26, -53, 39, 19, "url(#p-arm)", "var(--pf-arm)")}
      ${cylinder(-26, -72, 32, 15, "url(#p-joint)")}
      <g stroke-linejoin="round" stroke-linecap="round">
        ${path("M-47 -89 Q-125 -210 -36 -223 C39 -238 84 -201 86 -174", "var(--pf-black)", 11)}
        ${path("M-47 -91 Q-125 -212 -36 -225 C39 -240 84 -203 86 -176", "var(--pf-alloy)", 2)}
        ${path("M-3 -93L-29 -184", "var(--pf-black)", 12)}
        ${path("M-3 -93L-29 -184", "var(--pf-metal)", 7)}
        <path d="M-49 -72L-74 -191L-51 -214L-28 -201L-2 -91L-16 -72Z" fill="var(--pf-arm-shade)" stroke="var(--pf-arm-rim)"/>
        <path d="M-57 -75L-74 -190L-41 -204L-13 -94L-26 -72Z" fill="url(#p-arm)" stroke="var(--pf-arm-lit)" stroke-width="2"/>
        ${path("M-37 -122L-49 -170", "var(--pf-arm-shade)", 9)}
        ${path("M-38 -124L-49 -170", "var(--pf-arm)", 4)}
        ${joint(-34, -93, 26)}
        <path d="M-50 -210L73 -191L85 -173L66 -158L-53 -173Z" fill="var(--pf-arm-shade)" stroke="var(--pf-arm-rim)"/>
        <path d="M-52 -215L64 -194L69 -165L-52 -182Z" fill="url(#p-arm)" stroke="var(--pf-arm-lit)" stroke-width="2"/>
        ${path("M-17 -195l45 8", "var(--pf-arm-rim)", 8)}${path("M-17 -196l45 8", "var(--pf-arm-shade)", 3)}
        ${joint(-55, -196, 25)}
        ${box(51, -136, 23, 17, 43, "dark")}
        ${cylinder(67, -124, 13, 20)}${cylinder(67, -113, 8, 11, "var(--pf-rim)")}
        ${cylinder(67, -98, 3, 16)}${joint(62, -178, 17)}
      </g>
      ${box(46, -69, 37, 30, 11, "mid")}${box(51, -80, 31, 23, 9, "light")}
      ${box(-86, -18, 33, 32, 58, "steel")}${vent(-80, -43, 19)}${display(-86, -51)}${lamp(-72, -82)}`;
  }
  function vision() {
    return `${pedestal(-71, 0, 116, 84, 68)}
      ${box(-31, -98, 105, 18, 91, "mid")}${box(-19, -105, 82, 11, 78, "black")}
      ${box(-60, -75, 86, 59, 8, "dark")}${box(-32, -86, 43, 28, 8, "steel")}
      ${box(-14, -150, 32, 27, 36, "light")}${cylinder(3, -135, 14, 15, "var(--pf-black)")}${cylinder(3, -130, 11, 5, "var(--pf-beam)")}
      <path d="M-5 -131H11L42 -89H-39Z" fill="var(--pf-beam)" opacity=".22"/>
      ${path("M-37 -89H41", "var(--pf-beam)", 3)}
      ${box(-69, -67, 10, 11, 114, "steel")}${box(31, -67, 10, 11, 114, "steel")}
      <rect x="-58" y="-179" width="88" height="105" fill="var(--pf-beam)" opacity=".12"/>
      <path d="M-54 -170h16l-12 71h-6zM-33 -170h5l-13 71h-5Z" fill="var(--pf-white)" opacity=".15"/>
      ${box(-73, -172, 119, 89, 18, "light")}${box(-36, -200, 55, 46, 10, "dark")}
      ${vent(-35, -208, 36)}${lamp(56, -205)}${display(23, -113)}`;
  }
  const crate = (x, y) =>
    boxGroup(
      x,
      y,
      `${box(0, 0, 42, 37, 36, "steel")}
    ${box(0, -34, 42, 37, 4, "light")}<path d="M21 0v-38l24 -15" fill="none" stroke="var(--pf-carbon)" stroke-width="6"/>
    <path d="M4 -10h12v5H4z" fill="var(--pf-glint)"/>`,
    );
  function pack() {
    return `${pedestal(-79, 0, 134, 82, 67)}${box(-27, -99, 114, 12, 86, "dark")}
      ${box(-69, -68, 11, 14, 94)}${box(35, -68, 11, 14, 94)}
      ${crate(-42, -77)}${box(-76, -152, 125, 79, 19, "steel")}
      ${box(-34, -177, 46, 54, 16, "dark")}${box(-34, -134, 49, 26, 18, "mid")}
      ${box(-44, -126, 69, 36, 8, "light")}
      <path d="M-29 -160h51" stroke="url(#p-stripes)" stroke-width="7"/>
      ${display(30, -100)}${lamp(58, -186)}${crate(69, -66)}`;
  }
  const devices = [feeder(), press(), robot(), vision(), pack()];
  function floor() {
    return `<div class="pf-map">
      <svg viewBox="0 0 1200 422" aria-hidden="true" focusable="false">${defs}
        <g transform="translate(0 -36) skewY(3.45)">
          ${repeat(5, (i) =>
            boxGroup(
              122 + 232 * i,
              352,
              `
            <path d="M-106 7l77 -49h182L76 7Z" fill="var(--pf-black)" opacity=".68"/>
            ${box(-108, 0, 187, 123, 8, "dark")}
            <path d="M-108 -8l81 -52h187L79 -8Z" fill="var(--pf-rim)" stroke="var(--pf-alloy)" stroke-width="1.4"/>
          `,
            ),
          )}
          ${repeat(6, (i) => boxGroup(22 + 227 * i, 307, `${box(0, 0, 10, 64, 55, "mid")}${box(-3, -1, 17, 13, 6, "black")}`))}
          ${box(18, 270, 1135, 59, 19, "mid")}
          ${repeat(111, (i) => box(21 + i * 10.2, 251, 8, 57, 3, "steel"))}
          ${path("M18 260h1135", "var(--pf-rim)", 10)}
          ${path("M18 260h1135", "var(--pf-white)", 3, 'class="pf-flow" stroke-dasharray="40 10"')}
          ${repeat(4, (i) =>
            boxGroup(
              224 + i * 232,
              243,
              `${box(0, 0, 38, 29, 9, "dark")}${box(4, -9, 30, 23, 8, "steel")}
            ${cylinder(26, -21, 10, 5)}${path("M-11 52l8 -5 -8 -5m16 10l8 -5 -8 -5m16 10l8 -5 -8 -5", "var(--accent)", 3)}`,
            ),
          )}
          ${devices
            .map(
              (
                device,
                i,
              ) => `<g data-machine="${i}" transform="translate(${122 + i * 232} 339)" ${selected === i ? "data-selected" : ""} class="${stateClass(i)}">
            <path class="pf-focus" d="M-66 -22L-109 5H80l64 -41" fill="none" stroke="currentColor" stroke-width="2"/>
            ${device}
          </g>`,
            )
            .join("")}
        </g>
        ${repeat(5, (i) => {
          const x = 133 + i * 232,
            y = [146, 74, 109, 127, 143][i];
          return `<path d="M${x} 49v${y - 63}l-13 14" stroke="${active(i) ? "var(--pf-signal)" : "var(--muted)"}" fill="none" stroke-dasharray="4 3"/>
            <circle cx="${x - 13}" cy="${y}" r="4" stroke="var(--pf-card)" fill="${offline(i) ? "var(--muted)" : active(i) ? "var(--pf-signal)" : "var(--accent)"}"/>`;
        })}
      </svg>
      ${machines
        .map(
          (
            m,
            i,
          ) => `<button type="button" data-station="${i}" class="${stateClass(i)}" style="--i:${i}" aria-controls="pf-inspect" aria-pressed="${i === selected}" aria-label="${code(i)}，${m.short}，${m.name}，${status(i)}">
        <span class="pf-tag"><span><i></i>${m.short}</span><small><b class="pf-station-id">${code(i)}</b><span data-meter="${i}">${reading(i)}</span></small></span>
      </button>`,
        )
        .join("")}
    </div>`;
  }
  const { icon } = Scene;
  const q = (sel) => app.querySelector(sel);
  const btn = (id, label, symbol) =>
    `<button type="button" data-pf="${id}" aria-label="${label}" title="${label}" class="pf-icon">${icon(symbol, 18)}</button>`;
  const status = (id, l = line) =>
    offline(id, l)
      ? "未联网"
      : active(id, l)
        ? ["待确认", "处理中"][alarm(id, l).stage]
        : "正常运行";
  const stage = (a) => ["待确认", "处理中", "已恢复"][a.stage];
  const choose = (id, label, opts, index) => `<label class="pf-select">
    <select id="pf-${id}" aria-label="${label}">${opts.map((o, i) => `<option value="${i}" ${index === i ? "selected" : ""}>${o}</option>`).join("")}</select>
    ${icon("caret-down", 16)}
  </label>`;
  function clockButton() {
    const finished = elapsed === 899;
    const text = finished ? "回放结束，刷新后重播" : playing ? "暂停演示回放" : "继续演示回放";
    return `<button data-pf="play" ${finished ? "disabled" : ""} title="${text}" aria-label="${text}">
      <span><i></i>${finished ? "回放结束" : playing ? "演示回放" : "演示暂停"}</span>
      <time>${clock(elapsed, true)}</time>${finished ? "" : icon(playing ? "pause" : "play", 15, "fill")}
    </button>`;
  }
  function stats() {
    if (!hasReadings) {
      const summary = [
        ["未恢复", pending().length],
        ["待确认", pending().filter((a) => a.stage === 0).length],
        ["处理中", pending().filter((a) => a.stage === 1).length],
        ["未联网", machines.filter((_, id) => offline(id)).length],
        ["正常设备", machines.filter((_, id) => !offline(id) && !active(id)).length],
      ];
      return `<div class="pf-stats">${summary
        .map(
          ([label, count]) =>
            `<div><span>${label}</span><strong>${count}<em> 台</em></strong></div>`,
        )
        .join("")}</div>`;
    }
    const { volume, goal } = current(),
      total = volume.reduce((x, y) => x + y, 0);
    const rejects = rejectCount();
    const count = pending().length + machines.filter((_, i) => offline(i)).length;
    return `<div class="pf-stats">
      <div><span>累计产量 / 班次计划</span>
      <strong>${fmt(total)} <em>/ ${fmt(goal)} 件</em></strong>
      <div class="pf-progress" style="--done:${(total / goal) * 100}%"></div></div>
      <div><span>计划达成率</span><strong>${((total / goal) * 100).toFixed(1)}<em> %</em></strong></div>
      <div><span title="合格 ${fmt(total - rejects)} 件，共 ${fmt(total)} 件">产品合格率</span><strong>${(((total - rejects) / total) * 100).toFixed(2)}<em> %</em></strong></div>
      <div><span>平均节拍</span><strong>${((6 * 3600) / total).toFixed(2)}<em> 秒/件</em></strong></div>
      <div><span>正常设备</span><strong>${machines.length - count}<em> / ${machines.length} 台</em></strong></div>
    </div>`;
  }
  function history(id) {
    if (offline(id)) return '<div class="pf-unknown">设备未联网，暂无趋势数据</div>';
    const m = machines[id],
      n = 60,
      dt = (range * 60) / n;
    const vals = Array.from({ length: n + 1 }, (_, i) => +value(id, elapsed - (n - i) * dt));
    const min = m.base - (m.limit - m.base) * 0.8,
      max = m.limit + (m.limit - m.base) * 0.65;
    const y = (v) => 112 - ((v - min) / (max - min)) * 102;
    const linePath = vals.map((v, i) => `${i ? "L" : "M"}${i * 5} ${y(v).toFixed(2)}`).join("");
    return `<svg viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label="过去 ${range} 分钟，最低 ${Math.min(...vals)}，最高 ${Math.max(...vals)} ${m.unit}">
      <defs><linearGradient id="pf-fill" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".3"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      ${repeat(5, (i) => path(`M${i * 75} 0v120`, "var(--line)"))}
      ${repeat(3, (i) => path(`M0 ${i * 59 + 1}h300`, "var(--line)"))}
      <path d="${linePath}V120H0Z" fill="url(#pf-fill)"/>
      ${path(`M0 ${y(m.limit)}H300`, "var(--pf-signal)", 1, "stroke-dasharray='4 4'")}
      ${path(linePath, "currentColor", 2, "vector-effect='non-scaling-stroke' stroke-linejoin='round'")}
      <circle cx="300" cy="${y(vals[n])}" r="3.5" fill="currentColor" stroke="var(--surface)" stroke-width="1"/>
      </svg>
      <div class="pf-axis">${repeat(3, (i) => `<span>${clock(elapsed - (range * 60 * (2 - i)) / 2)}</span>`)}</div>`;
  }
  function measurements(id) {
    const m = machines[id];
    if (!hasReadings) {
      const a = alarm(id);
      const issue = offline(id) ? "等待设备重新连接" : a ? m.issue : "本班暂无报警";
      return `<div class="pf-status-only">${issue}
        ${a ? `<small>${clock(-60 * a.since)} · ${stage(a)}</small>` : ""}
      </div>`;
    }
    return `<div class="pf-read"><div>${m.field}<strong><span data-current>${value(id)}</span> <em>${offline(id) ? "" : m.unit}</em></strong></div>
        ${!hasHistory || offline(id) ? "" : choose("range", "趋势时间范围", ["近 5 分钟", "近 15 分钟", "近 30 分钟"], [5, 15, 30].indexOf(range))}</div>
        ${hasHistory ? `<div id="pf-trace">${history(id)}</div>` : ""}
        <div class="pf-specs"><div><span>报警上限</span>${m.limit} ${m.unit}</div>
          <div><span>${m.aux}</span>${offline(id) ? "未知" : m.auxVal}</div></div>`;
  }
  function inspect() {
    const id = selected,
      m = machines[id],
      a = alarm(id);
    return `<div class="pf-ihead"><h2>${icon("pulse", 20, "bold")} 当前设备${readOnly ? "<small>只读</small>" : ""}</h2>
      <div>${btn("prev", "上一台设备", "caret-left")}${btn("next", "下一台设备", "caret-right")}</div></div>
      <div class="pf-info ${stateClass(id)}">
        <div class="pf-equipment"><h3 id="pf-selected">${m.name} <b>${code(id)}</b></h3><span><i></i>${status(id)}</span></div>
        ${measurements(id)}
        ${
          active(id)
            ? `<button data-pf="event" class="pf-act">${icon(readOnly ? "bell" : a.stage ? "note-pencil" : "check", 18, "bold")}${readOnly ? "查看报警" : a.stage ? "记录处理结果" : "确认报警"}</button>`
            : `<button data-pf="list" class="pf-act pf-secondary">${icon("list-bullets", 18)} 查看设备清单</button>`
        }
      </div>`;
  }
  // The same 24 closed intervals drive the shift total, the matrix and its drill-down.
  const sum = (parts) => parts.reduce((x, y) => x + y, 0);
  const rejectCount = (l = line) => 39 + l * 16 + shift * 21;
  function period(i, span = bucket, l = line) {
    const { volume, goal } = current(l);
    const first = i * span;
    const total = sum(volume.slice(first, first + span));
    const rejectedBefore = (end) =>
      Math.round((rejectCount(l) * sum(volume.slice(0, end))) / sum(volume));
    const rejected = rejectedBefore(first + span) - rejectedBefore(first);
    const from = (first - 24) * 900,
      to = from + span * 900;
    return {
      from,
      to,
      time: clock(from) + " – " + clock(to),
      total,
      rejected,
      passed: total - rejected,
      plan: (goal * span) / 32,
    };
  }
  function matrix(p) {
    const n = Math.ceil(Math.max(p.total, p.plan) / 10);
    const cells = repeat(n, (i) => {
      const fraction = (v) => Math.min(100, Math.max(0, (v - i * 10) * 10));
      const amt = fraction(p.total),
        goal = fraction(p.plan);
      if (amt === 100 && goal === 100) return "<u></u>";
      if (!amt && goal === 100) return '<u class="pf-missing"></u>';
      if (!goal && amt === 100) return '<u class="pf-extra"></u>';
      return `<u style="background:linear-gradient(90deg,var(--accent) ${Math.min(amt, goal)}%,var(--${amt < goal ? "pf-lack" : "pf-over"}) 0 ${Math.max(amt, goal)}%,transparent 0)"></u>`;
    });
    return `<span aria-hidden="true" class="pf-cells">${cells}</span>`;
  }
  function chart() {
    const { volume, goal } = current();
    const periods = Array.from({ length: 24 / bucket }, (_, i) => period(i));
    const total = sum(volume),
      diff = total - goal * 0.75;
    const onPlan = periods.filter((p) => p.total >= p.plan).length;
    return `<div class="pf-summary">
      <span>本线累计产量（件）</span><strong>${fmt(total)}</strong>
      <small><em class="${diff < 0 ? "pf-hot" : ""}">${diff > 0 ? "+" : ""}${diff}</em> 较同期计划</small>
      <dl>
        <div><dt>合格</dt><dd>${fmt(total - rejectCount())}</dd></div>
        <div><dt>不合格</dt><dd>${rejectCount()}</dd></div>
        <div><dt>达标时段</dt><dd>${onPlan}/${periods.length}</dd></div>
        <div><dt>峰值</dt><dd>${Math.max(...periods.map((p) => p.total))}</dd></div>
      </dl></div>
      <div class="pf-matrix">
        <div class="pf-ihead"><h2>分时产量 <small>每格 10 件</small></h2>
        <div class="pf-tabs">${[1, 2, 4].map((k) => `<button data-interval="${k}" aria-pressed="${bucket === k}">${k === 4 ? "1 小时" : k * 15 + " 分钟"}</button>`).join("")}</div></div>
        <div class="pf-leg"><span>计划内</span><span>超计划</span><span>欠产</span></div>
        <div class="pf-chart" style="--cols:${bucket * 2};--groups:${periods.length}">
          ${periods.map((p, i) => `<button type="button" data-period="${i}" class="pf-bar" aria-label="${p.time} 产量 ${p.total} 件，查看明细" aria-haspopup="dialog" aria-controls="pf-tip">${matrix(p)}</button>`).join("")}
          <div class="pf-axis">${repeat(7, (i) => `<span>${clock((i - 6) * 3600)}</span>`)}</div>
        </div>
        <div id="pf-tip">${periodReadout(periods.at(-1))}</div>
      </div>`;
  }
  // Keep values outside the plot so neither the current column nor interval controls disappear.
  function periodReadout(p) {
    return `<div>${p.time}<strong>${p.total} 件</strong></div>
      <div><span>计划 <b>${p.plan}</b></span><span>合格 <b>${p.passed}</b></span><span>不合格 <b>${p.rejected}</b></span></div>`;
  }
  function periodDetail(index) {
    const p = period(index);
    const events = current().alarms.filter((a) => -60 * a.since >= p.from && -60 * a.since < p.to);
    modal(
      "分时产量明细",
      `<p>${lines[line]} · ${shifts[shift].slice(0, 2)} · ${p.time}</p>
      <div class="pf-event"><strong>${p.total} 件</strong><span>计划 ${p.plan} 件 · ${p.total === p.plan ? "按计划完成" : (p.total > p.plan ? "超出 " : "少 ") + Math.abs(p.total - p.plan) + " 件"}</span></div>
      <table class="pf-period-table"><thead><tr><th>开始时间</th><th>产量</th><th>合格</th><th>不合格</th></tr></thead>
      <tbody>${repeat(bucket, (i) => {
        const segment = period(index * bucket + i, 1);
        return `<tr><td>${clock(segment.from)}</td><td>${segment.total}</td><td>${segment.passed}</td><td>${segment.rejected}</td></tr>`;
      })}</tbody></table>
      <p>同期报警 · ${events.length} 条</p>
      ${events.map((a) => `<button class="pf-item" data-record="${a.id}"><span>${clock(-60 * a.since)}　${machines[a.id].issue}</span>${icon("arrow-right", 16)}</button>`).join("")}
      <div class="pf-period-nav"><button data-step="${index - 1}" ${index === 0 ? "disabled" : ""}>${icon("caret-left", 16)}上一时段</button>
      <button data-step="${index + 1}" ${index === 24 / bucket - 1 ? "disabled" : ""}>下一时段${icon("caret-right", 16)}</button></div>`,
    );
  }
  for (const type of ["pointerover", "focusin", "pointerout", "focusout"])
    app.addEventListener(type, (e) => {
      const button = e.target.closest("[data-period], [data-slot]");
      if (!button || button.contains(e.relatedTarget)) return;
      const key = button.hasAttribute("data-period") ? "period" : "slot";
      const active = type === "pointerout" ? q(`[data-${key}]:focus-visible`)
        : type === "focusout" ? q(`[data-${key}]:hover`) : button;
      const index = active ? Number(active.dataset[key]) : 24 / (key === "period" ? bucket : span) - 1;
      q("#pf-tip").innerHTML = key === "period" ? periodReadout(period(index)) : slotReadout(productionSlot(index));
    });
  function alarms() {
    return `<div class="pf-ihead"><h2>${icon("warning", 20, "duotone")} 本线报警 <small>${pending().length} 未恢复</small></h2>
      <button class="pf-plain" data-pf="log">全部记录 ${icon("arrow-up-right", 15)}</button></div>
      <div class="pf-rows">${current()
        .alarms.map(
          (
            a,
          ) => `<button data-record="${a.id}" ${a.id === selected ? "data-selected" : ""} class="${a.stage === 2 ? "" : "pf-hot"}">
        <time>${clock(-60 * a.since)}</time><em>${code(a.id)}</em>
        <span>${machines[a.id].issue}</span><b><i></i>${stage(a)}</b>${icon("caret-right", 15)}
      </button>`,
        )
        .join("")}</div>`;
  }
  const pages = [
    { id: "overview", label: "值班总览", icon: "squares-four", group: "车间管理" },
    { id: "monitor", label: "产线监控", icon: "pulse", group: "车间管理" },
    { id: "devices", label: "设备台账", icon: "hard-drives", group: "车间管理" },
    { id: "alerts", label: "报警处置", icon: "bell", group: "车间管理" },
  ];
  const plantLines = () => (fixedLine ? [0] : lines.map((_, i) => i));
  const countOpen = () => sum(plantLines().map((l) => pending(l).length));
  const states = {
    devices: ["全部设备", "正常运行", "待确认", "处理中", "未联网"],
    alerts: ["全部报警", "待确认", "处理中", "已恢复"],
  };
  const deviceSymbols = ["waves", "gauge", "robot", "camera", "package"];
  const match = (text, query) => text.toLowerCase().includes(query.trim().toLowerCase());
  function records(type) {
    const events = type === "alerts";
    const all = plantLines().flatMap((l) =>
      machines.flatMap((m, id) => {
        const a = alarm(id, l);
        if (events && !a) return [];
        const state = events ? stage(a) : status(id, l);
        const label = events ? m.issue : m.name;
        const hint = events ? m.name : m.short;
        const searchText = [label, code(id, l), lines[l], hint, state].join(" ");
        return [{ m, id, l, a, state, label, hint, searchText }];
      }),
    );
    if (events) all.sort((x, y) => x.a.since - y.a.since);
    return all;
  }
  function toolbar() {
    const title = pages.find((x) => x.id === page).label;
    return `<header class="pf-top">
      <div class="pf-heading"><h1>${title}</h1><div class="pf-location">精密装配车间${readOnly ? " · 只读" : ""}</div></div>
      ${clockButton()}
      ${
        page === "overview"
          ? choose("shift", "切换班次", shifts, shift)
          : page === "monitor"
            ? `<button class="pf-device" data-pf="list">${icon("hard-drives", 18)}设备清单</button>
      <button class="pf-device" data-pf="log">${icon("bell", 18)}本线报警 ${pending().length ? `<b>${pending().length}</b>` : ""}</button>`
            : `
      <button class="pf-device" data-pf="back">${icon("arrow-left", 16)}产线监控</button>`
      }
    </header>`;
  }
  const tablePages = orbitListPages(".pf-admin", "产线记录", () => {
    q(".pf-results").innerHTML = adminTable();
  });
  function adminTable() {
    const f = filters[page],
      events = page === "alerts";
    const source = records(page).filter(
      (row) => (!f.scope || row.l === f.scope - 1) && match(row.searchText, f.query),
    );
    const results = source.filter((row) => !f.state || row.state === states[page][f.state]);
    const batch = tablePages.read(results, [page, shift, f.scope, f.query, f.state]);
    const fields = events
      ? ["报警内容", "设备", "产线", "触发时间", "状态", "操作"]
      : [
          "设备名称",
          "工位编号",
          "产线",
          ...(hasReadings ? ["监测项", "当前读数"] : []),
          "状态",
          "操作",
        ];
    const tabs = states[page]
      .map(
        (label, i) =>
          `<button data-status="${i}" aria-pressed="${i === f.state}">${label}<span>${source.filter((row) => !i || row.state === label).length}</span></button>`,
      )
      .join("");
    return `<div class="pf-filters">${tabs}</div>
      ${
        !results.length
          ? `<div class="pf-empty">${icon("magnifying-glass", 34, "duotone")}没有符合条件的${events ? "报警" : "设备"}<button class="pf-device" data-pf="reset">清除筛选</button></div>`
          : `
        <table class="pf-table"><thead><tr>${fields.map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead>
        <tbody>${batch.items
          .map(({ id, l, m, label, a, hint, state }) => {
            const data = `data-unit="${id}" data-line="${l}"`;
            const group = events ? "case" : "asset";
            const cells = events
              ? [code(id, l) + " · " + hint, lines[l], clock(-60 * a.since, true)]
              : [
                  code(id, l),
                  lines[l],
                  ...(hasReadings
                    ? [
                        m.field,
                        `<span data-meter="${id}" data-line="${l}">${reading(id, l)}</span>`,
                      ]
                    : []),
                ];
            return `<tr class="${stateClass(id, l)}">
            <th scope="row"><button data-pf="${group}" ${data}>${icon(events ? "warning" : deviceSymbols[id], 20, "duotone")}${label}</button></th>
            ${cells.map((cell, i) => `<td data-label="${fields[i + 1]}">${cell}</td>`).join("")}
            <td class="pf-state"><i></i> ${state}</td>
            <td class="pf-actions"><button data-pf="${group}" ${data}>${events && a.stage < 2 && !readOnly ? (a.stage ? "继续处理" : "确认报警") : "详情"}</button>
            <button data-pf="locate" ${data}>定位工位${icon("arrow-up-right", 14)}</button></td></tr>`;
          })
          .join("")}</tbody></table>
        ${batch.html || `<div class="pf-total" role="status">共 ${results.length} ${events ? "条报警" : "台设备"} · ${fixedLine ? lines[0] : f.scope ? lines[f.scope - 1] : "全部产线"} · ${shifts[shift]}</div>`}`
      }
    `;
  }
  function management() {
    const f = filters[page];
    return `<section class="pf-admin">
      <div class="pf-tools">
        <label class="pf-query">${icon("magnifying-glass", 18)}
          <input type="search" id="pf-search" aria-label="检索列表" placeholder="${page === "alerts" ? "报警内容、设备或工位编号" : "设备名称、工序或工位编号"}" value="${esc(f.query)}"></label>
        ${fixedLine ? "" : choose("scope", "按产线筛选", ["全部产线", ...lines], f.scope)}
        ${choose("shift", "切换班次", shifts, shift)}
      </div>
      <div class="pf-results">${adminTable()}</div>
    </section>`;
  }
  function showEquipment(id) {
    const m = machines[id],
      a = alarm(id);
    modal(
      m.name,
      `<p>${lines[line]} · ${code(id)} · ${m.short}</p>
      <div class="pf-equipment ${stateClass(id)}">${shifts[shift]}<span><i></i>${status(id)}</span></div>
      <div class="pf-detail ${stateClass(id)}">${measurements(id)}</div>
      ${a ? `<button data-record="${id}" class="pf-item"><span>${clock(-60 * a.since)}　${m.issue}</span><b>${stage(a)}</b>${icon("caret-right", 16)}</button>` : ""}
      <button data-pf="locate" data-unit="${id}" data-line="${line}" class="pf-act">${icon("map-pin", 18)}定位工位</button>`,
    );
  }
  function navigate(id) {
    if (!pages.some((p) => p.id === id)) return;
    q("#pf-dialog")?.close();
    page = id;
    paint();
    window.scrollTo({ top: 0 });
  }
  function openRow(row, type) {
    line = row.l;
    selected = row.id;
    if (type === "devices") showEquipment(row.id);
    else eventDetail(row.id);
  }
  function search(query) {
    return ["devices", "alerts"].flatMap((type) =>
      records(type)
        .filter((row) => match(row.searchText, query))
        .map((row) => ({
          label: row.label,
          detail: [lines[row.l], code(row.id, row.l), row.state].join(" · "),
          icon: type === "devices" ? deviceSymbols[row.id] : "warning",
          run() {
            filters[type] = { state: 0, scope: 0, query: "" };
            navigate(type);
            openRow(row, type);
          },
        })),
    );
  }
  // Aggregate the same closed lots as the station monitor. A drill-down
  // retains the shift and points at precisely the chosen line and time slot.
  let span = 1;
  function productionSlot(index) {
    const lots = plantLines().map((l) => period(index, span, l));
    return {
      lots,
      time: lots[0].time,
      total: sum(lots.map((lot) => lot.total)),
      plan: sum(lots.map((lot) => lot.plan)),
    };
  }
  function showSlot(index) {
    const { lots, time, total, plan } = productionSlot(index);
    modal(
      "分线产量",
      `<p>${shifts[shift].slice(0, 2)} · ${time}</p>
       <div class="pf-event"><strong>${fmt(total)} 件</strong>计划 ${fmt(plan)} 件</div>
       ${lots
         .map(
           (lot, l) => `<button class="pf-item" data-slot-line="${l}" data-slot-index="${index}">
         <span>${lines[l]}<small>产量 ${fmt(lot.total)} · 计划 ${fmt(lot.plan)} 件</small></span>
         <b>时段明细</b>${icon("caret-right", 15)}</button>`,
         )
         .join("")}`,
    );
  }
  const lineKey = (l) => `<i style="--indicator:var(--line-${l})"></i>${lines[l]}`;
  function shiftChart() {
    const slots = Array.from({ length: 24 / span }, (_, i) => productionSlot(i));
    const plan = slots[0].plan;
    const ceiling =
      Math.ceil(Math.max(plan, ...slots.map((p) => p.total)) / (100 * span)) * (100 * span);
    return `
      <div class="pf-histogram">
        <div class="pf-stack-guide">${plantLines()
          .map((l) => `<span>${lineKey(l)}</span>`)
          .join("")}
          <span>计划 ${fmt(plan)} 件</span>
        </div>
        <div class="pf-stacks" style="--ratio:${(100 * plan) / ceiling}%">
          ${slots
            .map(
              (
                { time, total, lots },
                i,
              ) => `<button data-slot="${i}" aria-controls="pf-tip" aria-haspopup="dialog" aria-label="${time} 产量 ${total} 件，查看分线产量">
            ${lots.map((lot, l) => `<span style="height:${(100 * lot.total) / ceiling}%;background:var(--line-${l})"></span>`).join("")}
          </button>`,
            )
            .join("")}
        </div>
        <div class="pf-axis">${repeat(7, (i) => `<span>${clock((i - 6) * 3600)}</span>`)}</div>
        <div id="pf-tip" class="pf-stack-tip">${slotReadout(slots.at(-1))}</div>
      </div>`;
  }
  function slotReadout({ time, total, lots }) {
    return `<div>${time}<strong>${fmt(total)} 件</strong></div>
      <div>${lots.map((lot, l) => `<span>${lineKey(l)}<b>${fmt(lot.total)}</b></span>`).join("")}</div>`;
  }
  function shiftOutput(scope) {
    const total = sum(scope.map((l) => sum(current(l).volume)));
    const plan = sum(scope.map((l) => current(l).goal));
    const delta = total - plan * 0.75;
    const rejects = sum(scope.map((l) => rejectCount(l)));
    return `<section class="pf-output">
        <div class="pf-ihead"><h2>${icon("chart-bar", 20, "duotone")}班次产量</h2>
          ${hasHistory ? `<div class="pf-tabs">${[1, 2, 4].map((k) => `<button data-span="${k}" aria-pressed="${k === span}">${k === 4 ? "1 小时" : k * 15 + " 分钟"}</button>`).join("")}</div>` : ""}
        </div>
        <div class="pf-output-values">
          <div><strong data-output>${fmt(total)}</strong> 件<small>班次计划 ${fmt(plan)} 件</small></div>
          <div><strong>${((100 * total) / plan).toFixed(1)}</strong> %<small>计划达成率</small></div>
          <div><strong>${((100 * (total - rejects)) / total).toFixed(2)}</strong> %<small>产品合格率</small></div>
          ${hasHistory ? `<div class="${delta < 0 ? "pf-hot" : ""}"><strong>${delta > 0 ? "+" : ""}${fmt(delta)}</strong> 件<small>较同期计划</small></div>` : ""}
        </div>
        ${hasHistory ? shiftChart() : ""}
      </section>`;
  }
  function shiftAlerts() {
    const open = records("alerts")
      .filter((r) => r.a.stage < 2)
      .sort((a, b) => a.a.stage - b.a.stage);
    return `<section class="pf-incidents">
      <div class="pf-ihead"><h2>${icon("warning", 20, "duotone")}未恢复报警 <b>${open.length}</b></h2>
        <button data-register="alerts">全部记录${icon("arrow-up-right", 15)}</button></div>
      <div class="pf-queue">${
        open
          .map(
            ({ id, l, m, state, a }) => `
        <button class="pf-item" data-pf="case" data-unit="${id}" data-line="${l}">
          <span><strong>${code(id, l)}　${m.issue}</strong>
            <small>${lines[l]} · ${m.name}</small></span>
          <span class="pf-ticket-status" data-stage="${a.stage}">${state}<small>${clock(-60 * a.since)}</small></span>
          ${icon("caret-right", 16)}
        </button>`,
          )
          .join("") || `<p>${icon("check-circle", 26, "duotone")}本班报警已全部恢复</p>`
      }</div>
    </section>`;
  }
  function overview() {
    const scope = plantLines();
    const equipment = records("devices");
    const healthy = equipment.filter((r) => r.state === states.devices[1]).length;
    const lost = equipment.filter((r) => r.state === states.devices[4]).length;
    return `<div class="pf-dashboard">
      ${hasReadings ? shiftOutput(scope) : ""}
      ${shiftAlerts()}
      <section class="pf-supervision">
        <div class="pf-ihead"><h2>${icon("factory", 20, "duotone")}产线与工位</h2>
          <button data-register="devices">设备台账${icon("arrow-up-right", 15)}</button></div>
        <div class="pf-health">
          <span><i></i>正常 ${healthy}</span>
          <span class="pf-hot"><i></i>报警 ${countOpen()}</span>
          ${lost ? `<button class="pf-lost" data-register="devices" data-offline><i></i>未联网 ${lost} ${icon("arrow-right", 14)}</button>` : ""}
          <small>${icon("cursor-click", 16)}选择工位进入产线监控</small>
        </div>
        <div class="pf-grid-line pf-line-head">
          <span>产线${hasReadings ? " · 产量 / 计划" : ""}</span>
          ${machines.map((m, id) => `<span><svg viewBox="-100 -280 220 290" aria-hidden="true">${id === 0 ? defs : ""}${devices[id]}</svg>${m.short}</span>`).join("")}
        </div>
        ${scope
          .map((l) => {
            const { goal, volume } = current(l);
            return `<div class="pf-grid-line">
            <button class="pf-line-btn" data-pf="locate" data-unit="${pending(l)[0]?.id ?? 0}" data-line="${l}">
              <span>${lineKey(l)}${icon("arrow-up-right", 16)}</span>
              ${hasReadings ? `<small>${fmt(sum(volume))} / ${fmt(goal)} 件</small>` : ""}
            </button>
            ${machines
              .map(
                (
                  m,
                  id,
                ) => `<button data-pf="locate" class="pf-unit ${stateClass(id, l)}" data-line="${l}" data-unit="${id}"
              aria-label="进入${lines[l]} ${code(id, l)} ${m.name}，${status(id, l)}">
              <span><i></i>${code(id, l)}<em>${m.short}</em></span>
              <small>${hasReadings && !offline(id, l) ? `<span data-meter="${id}" data-line="${l}">${reading(id, l)}</span>` : status(id, l)}</small>
            </button>`,
              )
              .join("")}
          </div>`;
          })
          .join("")}
      </section>
    </div>`;
  }
  function monitor() {
    return `    <div class="pf-grid">
      <section class="pf-floor" aria-label="产线概况">
        <div class="pf-title">
          <h2>${fixedLine ? lines[line] : choose("line", "切换产线", lines, line)}</h2>
          <span class="pf-order">工单 MO-1130-${line + 1}0${shift + 1}</span>
          <div class="pf-shift"><time>2026.11.30</time>${choose("shift", "切换班次", shifts, shift)}</div>
        </div>
        ${stats()}
        <div class="pf-blueprint" tabindex="-1">${floor()}</div>
        <div class="pf-key">
          <span><i></i>正常</span><span class="pf-hot"><i></i>报警</span>${machines.some((_, i) => offline(i)) ? '<span class="pf-lost"><i></i>离线</span>' : ""}
          <span class="pf-hint">${icon("cursor-click", 16)}选择工位查看设备详情</span>
        </div>
      </section>
      <section class="pf-inspect" id="pf-inspect" aria-labelledby="pf-selected">${inspect()}</section>
      ${hasHistory ? `<section class="pf-chartbox">${chart()}</section>` : ""}
      <section class="pf-alerts">${alarms()}</section>
    </div>`;
  }
  function paint() {
    app.classList.toggle("pf-paused", !playing);
    app.dataset.module = page;
    app.innerHTML =
      toolbar() +
      (page === "overview" ? overview() : page === "monitor" ? monitor() : management()) +
      `
    <footer class="pf-footer">模拟数据 · ${!hasReadings ? "仅显示工位状态与报警记录" : hasHistory ? "产量按完整 15 分钟统计" : "仅显示当前读数与班次汇总"} · 刷新后重置</footer>
    <dialog id="pf-dialog" aria-labelledby="pf-heading"></dialog>`;
    positionFloor();
    Admin.sync(page, { alerts: countOpen() });
  }
  function positionFloor() {
    const view = q(".pf-blueprint"),
      btn = q(`[data-station="${selected}"]`);
    if (!view || !btn) return;
    view.scrollLeft = btn.offsetLeft + (btn.offsetWidth - view.clientWidth) / 2;
  }
  new ResizeObserver(positionFloor).observe(app);
  function selectMachine(id, scroll = false) {
    selected = id;
    app
      .querySelectorAll("[data-station]")
      .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.station === id));
    app
      .querySelectorAll("[data-machine],.pf-rows [data-record]")
      .forEach((b) =>
        b.toggleAttribute("data-selected", +(b.dataset.machine ?? b.dataset.record) === id),
      );
    positionFloor();
    if (page !== "monitor") return;
    q(".pf-inspect").innerHTML = inspect();
    if (scroll && !matchMedia("(min-width: 961px)").matches)
      q(".pf-inspect").scrollIntoView({ block: "nearest" });
  }
  function modal(title, body) {
    const dialog = q("#pf-dialog");
    dialog.innerHTML = `<div class="pf-ihead"><h2 id="pf-heading">${title}${readOnly ? "<small>只读</small>" : ""}</h2>${btn("close", "关闭", "x")}</div>
      <div class="pf-content">${body}</div>`;
    if (!dialog.open) dialog.showModal();
    else q("#pf-dialog [data-pf=close]").focus();
  }
  function showList() {
    modal(
      "设备清单",
      `<p>${lines[line]} · ${shifts[shift]}</p>` +
        machines
          .map(
            (m, id) => `
      <button class="pf-item ${stateClass(id)}" data-pick="${id}">
        <span>${code(id)}　${m.name}${hasReadings ? `<small>${m.field}　<span data-meter="${id}">${reading(id)}</span></small>` : ""}</span>
        <b><i></i>${status(id)}</b>${icon("arrow-right", 16)}
      </button>`,
          )
          .join(""),
    );
  }
  function eventDetail(id) {
    const m = machines[id],
      a = alarm(id);
    modal(
      m.issue,
      `
      <p>${lines[line]}　${code(id)}　${m.name}</p>
      <div class="pf-event ${active(id) ? "pf-hot" : ""}"><b><i></i>${stage(a)}</b>
        ${hasReadings ? `<span>当前 <strong data-meter="${id}">${reading(id)}</strong> / 上限 ${m.limit} ${m.unit}</span>` : `<span>${m.short}</span>`}</div>
      <div class="pf-log">
        <p><time>${clock(-60 * a.since, true)}</time> ${hasReadings ? "超过报警上限" : "收到设备报警"}</p>
        ${a.ack === null ? "" : `<p><time>${clock(a.ack, true)}</time> 值班员已确认，开始处理</p>`}
        ${a.closed === null ? "" : `<p><time>${clock(a.closed, true)}</time> 复核完成，设备恢复正常</p><blockquote>${esc(a.note)}</blockquote>`}
      </div>
      ${
        readOnly
          ? `<button data-pf="log" class="pf-act pf-secondary">查看全部记录</button>`
          : a.stage === 0
            ? `<p>确认后此报警将标记为处理中。</p><button data-pf="ack" class="pf-act">确认并开始处理</button>`
            : a.stage === 1
              ? `
        <form id="pf-repair">
          <label>处理记录<textarea name="note" placeholder="填写处理过程和复核结果" required maxlength="300" rows="4"></textarea></label>
          <label><input type="checkbox" name="reviewed" required> 已完成现场复核（演示）</label>
          <button type="submit" class="pf-act" disabled>保存记录并模拟恢复</button>
        </form>`
              : `<button data-pf="log" class="pf-act pf-secondary">查看全部记录</button>`
      }`,
    );
  }
  function refresh(key) {
    paint();
    q(key)?.focus({ preventScroll: true });
  }
  app.addEventListener("change", (e) => {
    const el = e.target;
    if (el.id === "pf-scope") {
      filters[page].scope = +el.value;
      q(".pf-results").innerHTML = adminTable();
      return;
    }
    if (el.id === "pf-line" || el.id === "pf-shift") {
      if (el.id === "pf-line") line = Number(el.value);
      else shift = Number(el.value);
      selected = pending()[0]?.id ?? 0;
      refresh("#" + el.id);
    } else if (el.id === "pf-range") {
      range = [5, 15, 30][+el.value];
      q("#pf-trace").innerHTML = history(selected);
    }
  });
  app.addEventListener("input", (e) => {
    if (e.target.id === "pf-search") {
      filters[page].query = e.target.value;
      q(".pf-results").innerHTML = adminTable();
      return;
    }
    const f = e.target.closest("#pf-repair");
    if (f)
      f.querySelector("button").disabled =
        !f.elements.note.value.trim() || !f.elements.reviewed.checked;
  });
  app.addEventListener("submit", (e) => {
    if (e.target.id !== "pf-repair") return;
    e.preventDefault();
    if (readOnly) return;
    const f = e.target.elements,
      note = f.note.value.trim();
    if (!note || !f.reviewed.checked) return;
    Object.assign(alarm(selected), { stage: 2, note, closed: elapsed });
    Admin.record(
      "完成报警处理",
      [lines[line], code(selected), machines[selected].issue].join(" · "),
    );
    q("#pf-dialog").close();
    refresh("[data-station='" + selected + "']");
    eventDetail(selected);
  });
  app.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { pf, station, interval, record, pick } = b.dataset;
    const { status: state, unit, line: rowLine, period: periodIndex, step } = b.dataset;
    if (b.dataset.register) {
      const type = b.dataset.register;
      filters[type] = { query: "", state: b.hasAttribute("data-offline") ? 4 : 0, scope: 0 };
      navigate(type);
      q("#pf-search").focus({ preventScroll: true });
    }
    if (b.dataset.span) {
      span = +b.dataset.span;
      q(".pf-output").outerHTML = shiftOutput(plantLines());
      q(`[data-span="${span}"]`).focus({ preventScroll: true });
    }
    if (b.dataset.slot !== undefined) {
      showSlot(+b.dataset.slot);
    }
    if (b.dataset.slotLine !== undefined) {
      line = +b.dataset.slotLine;
      selected = pending()[0]?.id ?? 0;
      bucket = span;
      navigate("monitor");
      periodDetail(+b.dataset.slotIndex);
    }
    if (periodIndex !== undefined || step !== undefined) {
      periodDetail(+(periodIndex ?? step));
    }
    if (state !== undefined) {
      filters[page].state = +state;
      q(".pf-results").innerHTML = adminTable();
      q(`[data-status="${state}"]`).focus({ preventScroll: true });
    }
    if (pf === "reset") {
      filters[page] = { state: 0, scope: 0, query: "" };
      refresh("#pf-search");
    }
    if (pf === "back") navigate("monitor");
    if (pf === "locate") {
      line = +rowLine;
      selected = +unit;
      navigate("monitor");
      q(`[data-station="${selected}"]`).focus({ preventScroll: true });
    }
    if (pf === "case" || pf === "asset")
      openRow({ id: +unit, l: +rowLine }, pf === "case" ? "alerts" : "devices");
    if (station !== undefined) selectMachine(+station, e.detail !== 0);
    if (interval !== undefined) {
      bucket = +interval;
      q(".pf-chartbox").innerHTML = chart();
      q("[data-interval='" + interval + "']").focus({ preventScroll: true });
    }
    if (pick !== undefined) {
      q("#pf-dialog").close();
      selectMachine(+pick, true);
      q("[data-station='" + pick + "']").focus({ preventScroll: true });
    }
    if (record !== undefined) {
      selectMachine(+record);
      eventDetail(selected);
    }
    if (pf === "play") {
      playing = !playing;
      app.classList.toggle("pf-paused", !playing);
      b.outerHTML = clockButton();
      q("[data-pf=play]").focus({ preventScroll: true });
    }
    if (pf === "prev" || pf === "next") {
      selectMachine((selected + (pf === "prev" ? 4 : 1)) % 5);
      q("[data-pf='" + pf + "']").focus({ preventScroll: true });
    }
    if (pf === "event") eventDetail(selected);
    if (pf === "ack" && !readOnly) {
      Object.assign(alarm(selected), { stage: 1, ack: elapsed });
      Admin.record("确认报警", [lines[line], code(selected), machines[selected].issue].join(" · "));
      q("#pf-dialog").close();
      refresh("[data-pf=event]");
      eventDetail(selected);
    }
    if (pf === "close") q("#pf-dialog").close();
    if (pf === "list") showList();
    if (pf === "log") {
      filters.alerts = { query: "", state: 0, scope: fixedLine ? 0 : line + 1 };
      navigate("alerts");
    }
  });
  paint();
  Admin.mount({
    pages: pages.map((p) => (p.id === "alerts" ? { ...p, count: countOpen() } : p)),
    active: "monitor",
    onNavigate: navigate,
    search,
  });
  setInterval(() => {
    if (!playing || document.hidden) return;
    elapsed++;
    q("[data-pf=play] time").textContent = clock(elapsed, true);
    app.querySelectorAll("[data-meter]").forEach((el) => {
      const id = +el.dataset.meter;
      el.textContent = reading(id, el.dataset.line === undefined ? line : +el.dataset.line);
    });
    if (hasReadings && q("[data-current]")) q("[data-current]").textContent = value(selected);
    if (hasHistory && q("#pf-trace")) q("#pf-trace").innerHTML = history(selected);
    if (elapsed === 899) {
      playing = false;
      app.classList.add("pf-paused");
      q("[data-pf=play]").outerHTML = clockButton();
    }
  }, 1000);
})();
