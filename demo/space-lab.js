// The two portable control labs share key checks and a single-flight save.
// Do not commit local state on a request alone or after update/destroy.
const orbitLabInput = (() => {
  const named = s => typeof s === "string" && !!s.trim();
  const visible = r => !!r && r.visible !== false && r.authorized !== false;
  function records(rows) {
    return Array.isArray(rows) && [...rows].every(r => visible(r) && named(r.label) &&
      (named(r.id) || Number.isFinite(r.id)) && (r.note == null || named(r.note))) &&
      new Set(rows.map(r => String(r.id))).size === rows.length;
  }
  function writer(props) {
    const controller = new AbortController();
    const {signal} = controller;
    const enabled = props.authorized === true && !props.readOnly && !props.disabled && typeof props.save === "function";
    let pending = false;
    return {
      enabled,
      get pending() { return pending; },
      async send(payload, paint, finish) {
        if (!enabled || pending || signal.aborted) return;
        pending = true;
        paint();
        let ok = false;
        try {
          const receipt = await props.save({...payload,signal});
          ok = receipt?.ok === true;
        } catch {
          // An unconfirmed request must leave the last acknowledged state intact.
        }
        pending = false;
        if (!signal.aborted) finish(ok);
      },
      dispose: () => controller.abort()
    };
  }
  return {named,visible,records,writer};
})();

// Fictional floor, local settings only. Reuse the same room state across plan and controls.
const orbitSpaceLab = (() => {
  const presets = [
    { label: "办公", level: 85, ac: true, temp: 24 },
    { label: "演示", level: 30, ac: true, temp: 23 },
    { label: "离开", level: 0, ac: false, temp: 24 },
  ];
  const sampleRooms = [
    ["远山会议室", 25.5, 48, 0],
    ["云杉工位区", 23.5, 52, 1],
    ["海湾会客区", 24, 46, 2],
  ];
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  // Pin anchors and boundaries share the coordinates of the 1672 × 941 floor render.
  // One source image is shared by the three illuminated regions and the base layer.
  const floorImage = "demo/office-floor.jpg";
  const zones = [
    [
      [373, 261],
      [
        [139, 149],
        [578, 169],
        [525, 553],
        [526, 785],
        [53, 769],
        [43, 640],
      ],
    ],
    [
      [810, 266],
      [
        [580, 169],
        [1060, 188],
        [1070, 504],
        [1062, 805],
        [535, 792],
        [530, 550],
      ],
    ],
    [
      [1320, 293],
      [
        [1063, 188],
        [1573, 211],
        [1633, 687],
        [1619, 813],
        [1071, 804],
        [1078, 497],
      ],
    ],
  ];
  function floorPlan(rooms, source) {
    const at = ([x, y]) => `${((100 * x) / 1672).toFixed(3)}% ${((100 * y) / 941).toFixed(3)}%`;
    const illustration = `<img src="${floorImage}" width="1672" height="941" alt="" draggable="false">`;
    const name = source ? esc(source.name || "空间") : "澄江总部";
    return `<section class="sl-board" aria-label="${name}分区控制">
      <div class="sl-row sl-floor-head">
        <h3>${icon("Building2", 20)}${name} <span>${source?esc(source.floor??""):"7F"}</span></h3>
        <div class="sl-summary">
          <span>照明 <b class="sl-lights"></b></span>
          <span>空调 <b class="sl-acs"></b></span>
          <span class="sl-online">${source?"3 个区域":"6 台设备在线"}</span>
        </div>
      </div>
      <div class="sl-stage">
        <div class="sl-plan" role="group" aria-label="选择房间查看和调节设备">
          ${illustration}
          ${zones.map(([, edge], i) => `<span class="sl-beam" data-sl-area="${i}" style="clip-path: polygon(${edge.map(at).join(",")})" aria-hidden="true">${illustration}</span>`).join("")}
          ${zones
            .map(([pos], i) => {
              const [left, top] = at(pos).split(" ");
              return `<button class="sl-marker" data-sl-pin="${i}" style="left:${left};top:${top}" type="button" aria-controls="sl-device-panel"><span aria-hidden="true">0${i + 1}</span></button>`;
            })
            .join("")}
        </div>
      </div>
      <div class="sl-rooms" role="group" aria-label="选择房间">
        ${rooms
          .map(
            (
              [name, temp],
              i,
            ) => `<button type="button" class="sl-room" data-sl-room="${i}" aria-controls="sl-device-panel">
          <span class="sl-room-id" aria-hidden="true">0${i + 1}</span>
          <b>${esc(name)}</b>
          <span class="sl-room-stats"><span>${temp}°C</span><span class="sl-lux">${icon("Lightbulb", 15)}<span></span></span></span>
          <span class="sl-condition"></span>
          <span class="sl-selected">${icon("Check", 16)}</span>
        </button>`,
          )
          .join("")}
      </div>
    </section>`;
  }
  function mountZones(root, props, emit) {
    const {named, visible, records, writer} = orbitLabInput;
    const {rows, label, picture} = props.data;
    if (props.authorized === false || !visible(props.data)) {
      root.replaceChildren();
      return;
    }
    if (!named(label) || !records(rows)) throw TypeError("请提供分区名称与可见、唯一的分区记录");
    if (!rows.length) {
      root.textContent = props.emptyLabel || "暂无分区";
      return;
    }
    const coordinate = n => Number.isFinite(n) && n >= 0 && n <= 100;
    if (rows.some(r => typeof r.enabled !== "boolean" ||
      (picture && (!coordinate(r.x) || !coordinate(r.y))))) throw TypeError("分区需提供开关状态，配图时需提供百分比坐标");
    if (picture != null && (!named(picture.src) || !named(picture.alt) ||
      !/^(https?:|blob:)$/.test(new URL(picture.src, "https://local.invalid/").protocol)))
      throw TypeError("请提供有效的分区图与替代文本");
    root.setAttribute("aria-label",label);
    const save = writer(props);
    const num = i => String(i+1).padStart(2,"0");
    const state = rows.map(r => ({...r}));
    let selected = Math.max(0,state.findIndex(r => r.id === props.selected));
    const map = picture ? `<div class="sl-stage"><div class="sl-plan">
      <img alt="${esc(picture.alt)}" draggable="false">
      ${state.map((r,i)=>`<button type="button" class="sl-marker" data-sl-pin="${i}" aria-controls="sl-device-panel"
         style="left:${r.x}%;top:${r.y}%"><span>${num(i)}</span></button>`).join("")}
    </div></div>` : "";
    root.innerHTML = `<div class="sl-console sl-zones"><div class="sl-grid">
      <section class="sl-board">
        <div class="sl-row sl-floor-head"><h3>${icon("Layers3",20)}${esc(label)}</h3>
          <div class="sl-summary"><span>已开启 <b></b></span></div>
        </div>
        ${map}
        <div class="sl-rooms" role="group" aria-label="选择区域">
          ${state.map((r,i)=>`<button type="button" class="sl-room" data-sl-room="${i}" aria-controls="sl-device-panel">
            <span class="sl-room-id" aria-hidden="true">${num(i)}</span><b>${esc(r.label)}</b>
            <span class="sl-room-stats"></span><span class="sl-selected">${icon("Check",16)}</span>
          </button>`).join("")}
        </div>
      </section>
      <section class="sl-inspector" id="sl-device-panel" aria-label="选中区域">
        <h3 class="sl-name"></h3><small class="sl-sensor"></small>
        <label class="sl-row sl-lighting"><span></span><input class="ui-switch" type="checkbox" role="switch"></label>
        <div class="sl-row sl-feedback"><span role="status"></span></div>
      </section>
    </div></div>`;
    const el = s => root.querySelector(s);
    const toggle = el(".ui-switch");
    const buttons = root.querySelectorAll("[data-sl-room],[data-sl-pin]");
    const index = b => Number(b.dataset.slRoom ?? b.dataset.slPin);
    const writable = row => save.enabled && row.editable === true;
    const status = r => r.enabled ? "已开启" : "已关闭";
    const img = el(".sl-plan img");
    if (img) {
      // Keep the lightweight switches adjacent to the selectors when the plan
      // occupies the left panel. A missing image falls back to the two panels.
      const list = el(".sl-rooms");
      el(".sl-inspector").prepend(list);
      img.onerror = () => {
        el(".sl-stage")?.remove();
        el(".sl-board").append(list);
      };
      img.src = picture.src;
    }
    function paint(feedback) {
      el(".sl-summary b").textContent = state.filter(r => r.enabled).length + " / " + state.length;
      buttons.forEach(b => {
        const i = index(b), r = state[i];
        b.setAttribute("aria-pressed",i === selected);
        b.setAttribute("aria-label",r.label + "，" + status(r));
        b.disabled = save.pending;
        const text = b.querySelector(".sl-room-stats");
        if (text) text.textContent = status(r);
      });
      const row = state[selected];
      el(".sl-name").textContent = row.label;
      el(".sl-sensor").textContent = row.note || "";
      el(".sl-lighting span").textContent = status(row);
      toggle.checked = row.enabled;
      toggle.disabled = save.pending || !writable(row);
      toggle.setAttribute("aria-label",row.label);
      el("[role=status]").textContent = feedback || (writable(row) ? "" : "只读");
    }
    buttons.forEach(button => button.onclick = () => {
      if (save.pending) return;
      selected = index(button);
      paint();
      emit("select",{id:state[selected].id});
    });
    toggle.onchange = () => {
      const row = state[selected], enabled = toggle.checked;
      toggle.checked = row.enabled;
      if (!writable(row) || row.enabled === enabled) return;
      const request = {action:"toggle",id:row.id,enabled};
      save.send(request, () => paint("等待确认"), ok => {
        if (ok) row.enabled = enabled;
        paint(ok ? "已确认" : "未确认，保留原状态");
        emit(ok ? "change" : "error",request);
      });
    };
    paint();
    return () => {
      save.dispose();
      buttons.forEach(b => b.onclick = null);
      toggle.onchange = null;
      if (img) img.onerror = null;
    };
  }
  function mount(root, props = {}, emit = () => {}) {
    const source = props.data;
    if (source?.kind === "zones") return mountZones(root,props,emit);
    // Anchors and lighting masks belong to the three zones in this exact illustration.
    if (source && (!Array.isArray(source.rooms) || source.rooms.length!==zones.length ||
      !source.rooms.every(r=>r?.id!=null && r.name && Number.isFinite(r.actual) &&
        Number.isFinite(r.rh) && r.rh>=0 && r.rh<=100 && typeof r.ac==="boolean" &&
        Number.isInteger(r.level) && r.level>=0 && r.level<=100 &&
        Number.isInteger(r.temp) && r.temp>=18 && r.temp<=30) ||
      new Set(source.rooms.map(r=>r.id)).size!==zones.length)) {
      root.textContent = "请提供平面图对应的三个区域";
      return;
    }
    const rooms = source ? source.rooms.map(r=>[r.name,r.actual,r.rh]) : sampleRooms;
    const data = rooms.map(([, , , i],index) => ({
      values: source ? {...source.rooms[index],last:source.rooms[index].level||85} :
        { ...presets[i], last: presets[i].level || 85 },
      undo: null,
    }));
    let selected = source ? Math.max(0,source.rooms.findIndex(r=>r.id===props.selected)) : 0;
    root.innerHTML = `<div class="sl-console">
      <div class="sl-grid">
        ${floorPlan(rooms,source)}
        <section class="sl-inspector" id="sl-device-panel" aria-label="当前空间设备">
          <div class="sl-row"><h3 class="sl-name"></h3><small class="sl-sensor"></small></div>
          <div class="sl-modes" role="group" aria-label="应用场景">
            ${presets.map(({ label }, i) => `<button type="button" data-sl-mode="${i}">${icon(["Sun", "Video", "Moon"][i], 16)}${label}</button>`).join("")}
          </div>
          <div class="sl-air">
            <label class="sl-row">空调 <input class="ui-switch sl-ac" type="checkbox" role="switch"></label>
            <div class="sl-climate">
              <button type="button" data-sl-step="-1" aria-label="降低目标温度">−</button>
              <div class="sl-dial" role="slider" tabindex="0" aria-label="空调目标温度" aria-valuemin="18" aria-valuemax="30">
                <svg viewBox="0 0 204 158" aria-hidden="true" fill="none">
                <path d="M23 139A86 86 0 1 1 181 139" pathLength="100" stroke="var(--line)" stroke-width="5" stroke-linecap="round"/>
                ${repeat(49, (i) => `<path stroke="var(--muted)" stroke-width="${i % 4 === 0 ? 2 : 1}" transform="rotate(${i * 4.7 - 112.8} 102 105)" d="M102 31v${i % 4 === 0 ? 10 : 5}"/>`)}
                <path class="sl-progress" d="M23 139A86 86 0 1 1 181 139" pathLength="100" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
                <circle class="sl-knob" cx="102" cy="19" r="8" fill="currentColor" stroke="var(--surface)" stroke-width="3"/>
                </svg>
                <div><small>目标温度</small><strong></strong><span class="sl-direction"></span></div>
              </div>
              <button type="button" data-sl-step="1" aria-label="提高目标温度">+</button>
            </div>
          </div>
          <div class="sl-lighting">
            <label class="sl-row"><span>照明 <b class="sl-percent"></b></span><input type="checkbox" class="ui-switch sl-light" role="switch" aria-label="照明"></label>
            <div class="sl-track">${icon("Moon", 17)}<input type="range" class="sl-level" min="0" max="100" aria-label="照明亮度">${icon("Sun", 19)}</div>
          </div>
          <div class="sl-row sl-feedback"><span role="status"></span><button type="button" class="sl-undo">${icon("RefreshCcw", 15)}撤销</button></div>
        </section>
      </div>
    </div>`;
    const q = (s) => root.querySelector(".sl-console " + s);
    const dial = q(".sl-dial"),
      level = q(".sl-level");
    function render(message) {
      const { values: v, undo } = data[selected],
        [name, actual, rh] = rooms[selected];
      const mode = presets.find(
        (p) => p.level === v.level && v.ac === p.ac && (!p.ac || p.temp === v.temp),
      );
      rooms.forEach(([room, temp], i) => {
        const btn = q(`[data-sl-room="${i}"]`),
          pin = q(`[data-sl-pin="${i}"]`),
          light = q(`[data-sl-area="${i}"]`),
          { values: state } = data[i];
        const text = state.level ? state.level + "%" : "关闭";
        light.style.setProperty("--level", state.level / 100);
        btn.querySelector(".sl-lux span").textContent = text;
        btn.querySelector(".sl-condition").textContent = state.ac
          ? `空调设定 ${state.temp}°C`
          : "空调已关闭";
        btn.querySelector(".sl-lux").classList.toggle("lit", state.level > 0);
        for (const control of [pin, btn]) {
          control.setAttribute("aria-pressed", i === selected);
          control.setAttribute(
            "aria-label",
            `0${i + 1} ${room}，室温 ${temp}°C，灯光 ${text}，空调${state.ac ? "设定" + state.temp + "°C" : "关闭"}`,
          );
        }
      });
      q(".sl-lights").textContent = data.filter((r) => r.values.level > 0).length + " / 3";
      q(".sl-acs").textContent = data.filter((r) => r.values.ac).length + " / 3";
      q(".sl-name").textContent = name;
      q(".sl-sensor").textContent = `室温 ${actual}°C · 湿度 ${rh}%`;
      presets.forEach((p, i) =>
        q(`[data-sl-mode="${i}"]`).setAttribute("aria-pressed", mode === p),
      );
      q(".sl-ac").checked = v.ac;
      dial.setAttribute("aria-valuenow", v.temp);
      dial.setAttribute("aria-valuetext", v.ac ? v.temp + " 摄氏度" : "已关闭");
      dial.setAttribute("aria-disabled", !v.ac);
      dial.tabIndex = v.ac ? 0 : -1;
      const fraction = (v.temp - 18) / 12;
      q(".sl-knob").style.transform = `rotate(${fraction * 226 - 113}deg)`;
      q(".sl-progress").style.strokeDasharray = fraction * 100 + " 100";
      q(".sl-dial strong").textContent = v.ac ? v.temp + "°" : "—";
      q(".sl-direction").textContent = !v.ac
        ? "已关闭"
        : v.temp < actual
          ? "制冷"
          : v.temp > actual
            ? "制热"
            : "恒温";
      for (const i of [-1, 1])
        q(`[data-sl-step="${i}"]`).disabled = !v.ac || v.temp + i < 18 || v.temp + i > 30;
      level.value = v.level;
      level.setAttribute("aria-valuetext", v.level + "%");
      level.style.setProperty("--sl-fill", v.level + "%");
      q(".sl-light").checked = !!v.level;
      q(".sl-percent").textContent = v.level + "%";
      q(".sl-undo").disabled = !undo;
      q("[role=status]").textContent = message || (source && undo ? "调节预览" : mode ? mode.label + "模式" : "手动调节");
    }
    function request() {
      const {id,temp,ac,level} = data[selected].values;
      if (source) emit("request",{action:"adjust",id,temp,ac,level});
    }
    function apply(changes, start) {
      const room = data[selected];
      const values = { ...room.values, ...changes };
      if (values.level) values.last = values.level;
      if (["level", "ac", "temp"].every((k) => values[k] === room.values[k])) return;
      room.undo = start || room.values;
      room.values = values;
      render();
      if (!start) request();
    }
    const state = () => data[selected].values;
    let before = null,
      previousUndo = null;
    function startDrag() {
      before = state();
      previousUndo = data[selected].undo;
    }
    function finishDrag() {
      const changed = before && ["temp","ac","level"].some(key=>before[key]!==state()[key]);
      before = null;
      if (changed) request();
    }
    function cancelDrag() {
      if (!before) return;
      data[selected].values = before;
      data[selected].undo = previousUndo;
      before = null;
      render("已取消本次调节");
    }
    function adjust(temp, start) {
      if (state().ac) apply({ temp: Math.max(18, Math.min(30, Math.round(temp))) }, start);
    }
    q(".sl-grid").onclick = (e) => {
      const btn = e.target.closest("button, [data-sl-area]");
      if (!btn) return;
      const { slMode, slStep } = btn.dataset;
      const slRoom = btn.dataset.slRoom ?? btn.dataset.slPin ?? btn.dataset.slArea;
      if (slRoom != null) {
        selected = Number(slRoom);
        if (btn.hasAttribute("data-sl-area"))
          q(`[data-sl-pin="${slRoom}"]`).focus({ preventScroll: true });
        before = null;
        render(rooms[selected][0] + " · 已选中");
        emit("select",{id:source ? source.rooms[selected].id : selected});
      } else if (slMode != null) apply(presets[slMode]);
      else if (slStep) adjust(state().temp + Number(slStep));
      else if (btn.classList.contains("sl-undo") && data[selected].undo) {
        data[selected].values = data[selected].undo;
        data[selected].undo = null;
        render(source?"调节预览":"已撤销本区上次调节");
        request();
      }
    };
    q(".sl-ac").onchange = (e) => apply({ ac: e.target.checked });
    q(".sl-light").onchange = (e) => apply({ level: e.target.checked ? state().last : 0 });
    level.onpointerdown = startDrag;
    level.oninput = () => apply({ level: level.valueAsNumber }, before);
    level.onpointerup = level.onblur = finishDrag;
    level.onpointercancel = dial.onpointercancel = cancelDrag;
    dial.onkeydown = (e) => {
      const delta = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: -12, End: 12 };
      if (Object.hasOwn(delta, e.key)) {
        e.preventDefault();
        adjust(state().temp + delta[e.key]);
      }
    };
    function drag(e) {
      if (!dial.hasPointerCapture(e.pointerId)) return;
      const r = dial.querySelector("svg").getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2,
        y = r.top + (r.height * 105) / 158 - e.clientY;
      if (Math.hypot(x, y) < r.width * 0.18) return;
      const angle = (Math.atan2(x, y) * 180) / Math.PI;
      if (Math.abs(angle) < 155) adjust(24 + (angle * 6) / 113, before);
    }
    dial.onpointerdown = (e) => {
      if (!state().ac || e.button !== 0 || !e.isPrimary) return;
      startDrag();
      dial.setPointerCapture(e.pointerId);
      drag(e);
    };
    dial.onpointermove = drag;
    dial.onlostpointercapture = finishDrag;
    render();
    return () => {
      q(".sl-grid").onclick = q(".sl-ac").onchange = q(".sl-light").onchange = null;
      level.onpointerdown = level.oninput = level.onpointerup = level.onblur = level.onpointercancel = null;
      dial.onpointerdown = dial.onpointermove = dial.onpointercancel = dial.onlostpointercapture = dial.onkeydown = null;
    };
  }
  return { mount };
})();
