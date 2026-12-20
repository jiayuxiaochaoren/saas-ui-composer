// One physical bed key drives all three projections. Scope is independent of filters.
const Beds = (() => {
  const states = ["在住", "可分配", "已预留", "待清洁", "停用"];
  const modes = {
    map: ["病区分布", "layout"],
    cards: ["床位卡片", "squares-four"],
    time: ["周转时间轴", "chart-bar-horizontal"],
  };
  const roles = {
    coord: "床位协调员",
    nurse: "病区护士站",
    desk: "住院登记员",
  };
  let role = "coord",
    homeZone = "W01",
    mode,
    selectedBed,
    applicant,
    status,
    moving,
    term,
    source,
    tower,
    level,
    zone,
    compact,
    period,
    pageNo,
    cardSize,
    expanded,
    folded,
    origin,
    locked,
    session = 0;
  function reset() {
    role = "coord";
    homeZone = "W01";
    session++;
    clear();
  }
  function clear() {
    mode = "map";
    selectedBed =
      applicant =
      status =
      moving =
      term =
      source =
      zone =
      expanded =
        "";
    tower = level = pageNo = 0;
    cardSize = 24;
    period = "day";
    compact = locked = false;
    folded = new Set();
    origin = null;
  }
  clear();
  const patient = (id) => id && ward.patients.find((p) => p.id === id);
  const bed = (id) => id && ward.beds.find((b) => b.id === id);
  const area = (id) => ward.zones.find((z) => z.id === id);
  const locationText = (z) =>
    z.tower + " 号楼 · " + z.floor + " 层 · " + z.name;
  const placement = (b) => locationText(area(b.zone));
  const short = (b) => b.room + "-" + b.number;
  const label = (b) => placement(b) + " · " + short(b) + " 床";
  const leave = (b) =>
    b.leave ? ["今日", "明日", "后天"][b.leaveDay || 0] + " " + b.leave : "";
  const pending = () =>
    ward.patients
      .filter((p) => p.status === "待分床")
      .sort((a, b) => Number(b.zone === zone) - Number(a.zone === zone));
  const attr = (s) => `data-bs="${states.indexOf(s)}"`;
  const dot = (s) => `<i class="wb-dot" ${attr(s)}></i>`;
  const chip = (s) => `<span class="wb-chip" ${attr(s)}>${dot(s)}${s}</span>`;
  const active = (b) =>
    `data-bed="${b.id}" ${selectedBed ? 'aria-controls="ward-detail"' : ""} ${attr(b.status)} aria-pressed="${b.id === selectedBed}"`;
  const button = (action, caption, cls = "btn primary", extra = "") =>
    `<button class="${cls}" data-ward-act="${action}" ${extra}>${caption}</button>`;
  const zones = () =>
    ward.zones.filter(
      (z) =>
        (!tower || z.tower === tower) &&
        (!level || z.floor === level) &&
        (!zone || zone === z.id),
    );
  const group = (list, by) => {
    const g = new Map();
    for (const item of list) {
      const k = by(item);
      if (!g.has(k)) g.set(k, []);
      g.get(k).push(item);
    }
    return g;
  };
  const counts = (beds) =>
    states.map((s) => beds.filter((b) => b.status === s).length);
  const bar = (numbers, units = false) =>
    `<span aria-hidden="true" class="dsx-meter wc-bar">${numbers.map((n, i) => (n ? `<i ${attr(states[i])} style="flex:${units ? 1 : n}"></i>`.repeat(units ? n : 1) : "")).join("")}</span>`;
  function matches(b) {
    if (status && status !== b.status) return false;
    if (!term.trim()) return true;
    const s = [
      short(b),
      b.room + "房" + b.number + "床",
      patient(b.patient)?.name,
      b.patient,
      placement(b),
      area(b.zone).dept,
    ]
      .join("|")
      .replaceAll(" ", "")
      .toLowerCase();
    return term
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((t) => s.includes(t));
  }
  function locate(z) {
    zone = z.id;
    tower = z.tower;
    level = z.floor;
  }
  function snapshot() {
    return {
      tower,
      level,
      zone,
      mode,
      term,
      status,
      pageNo,
      cardSize,
      compact,
      period,
      expanded,
      folded: [...folded],
      scroll: window.scrollY,
      inner: $(".wb-scroll")?.scrollTop || 0,
    };
  }
  function restore(o) {
    ({
      tower,
      level,
      zone,
      mode,
      term,
      status,
      pageNo,
      cardSize,
      compact,
      period,
      expanded,
    } = o);
    folded = new Set(o.folded);
    selectedBed = "";
    origin = null;
  }
  function route(params) {
    clear();
    const id = params.get("bed"),
      p = patient(params.get("patient")),
      z = area(params.get("zone"));
    if (Object.hasOwn(modes, params.get("view"))) mode = params.get("view");
    if (states.includes(params.get("status"))) status = params.get("status");
    if (["next", "three"].includes(params.get("period")))
      period = params.get("period");
    compact = params.get("density") === "compact";
    cardSize = [24, 48, 96].includes(+params.get("size"))
      ? +params.get("size")
      : compact ? 48 : 24;
    pageNo = Math.max(0, Number.parseInt(params.get("part"), 10) - 1 || 0);
    if (z) locate(z);
    else if (ward.zones.some((a) => a.tower === +params.get("tower"))) {
      tower = +params.get("tower");
      if (zones().some((a) => a.floor === +params.get("floor")))
        level = +params.get("floor");
    }
    if (![...params].length) {
      if (role === "nurse") locate(area(homeZone));
      if (role === "desk") {
        mode = "cards";
        status = "可分配";
      }
    }
    if (p && ["在院", "待分床"].includes(p.status)) {
      if (p.status === "在院") {
        moving = p.id;
        source = p.bed;
      } else {
        applicant = p.id;
        locked = true;
      }
      status = "可分配";
      if (!params.has("view") && !id) mode = "cards";
    }
    const s = history.state;
    if (s?.workspace === "beds" && s.session === session) {
      term = s.term;
      origin = s.origin;
      folded = new Set(s.folded);
      expanded = s.expanded;
      if (!moving && !locked && patient(s.applicant)?.status === "待分床")
        applicant = s.applicant;
      if (moving && source !== s.source) {
        moving = source = "";
        status = "";
        return;
      }
    }
    const b = bed(id);
    if (b && matches(b) && (!params.has("patient") || moving || locked)) {
      selectedBed = id;
      locate(area(b.zone));
    }
  }
  function settings() {
    return `<h3>床位管理默认入口</h3><div class="wc-role"><label>演示岗位<select id="wc-role">${options(Object.entries(roles), role)}</select></label>
    <label>负责病区<select id="wc-home" ${role === "nurse" ? "" : "disabled"}>${options(
      ward.zones.map((z) => [z.id, locationText(z)]),
      homeZone,
    )}</select></label></div><p class="note">协调员看全院，护士站看负责病区，登记员看可分配床位。切换仅改变入口。</p><button class="btn" data-ward-act="role">按此岗位进入床位管理</button>`;
  }
  function subtitle() {
    return `${roles[role]} <i></i> ${zones().length} 个病区 <span>·</span> ${scopedBeds().length} 张床`;
  }
  function scopedBeds() {
    const ids = new Set(zones().map((z) => z.id));
    return ward.beds.filter((b) => ids.has(b.zone));
  }
  function scopeLabel() {
    return zone
      ? area(zone).name
      : level
        ? tower + " 号楼 " + level + " 层"
        : tower
          ? tower + " 号住院楼"
          : "全院";
  }
  function scopeParams() {
    return zone
      ? "&zone=" + zone
      : tower
        ? "&tower=" + tower + (level ? "&floor=" + level : "")
        : "";
  }
  function scopeBar() {
    const crumbs = [
      ["全院", "all"],
      ...(tower ? [[tower + " 号楼", "tower-" + tower]] : []),
      ...(level ? [[level + " 层", "floor-" + tower + "-" + level]] : []),
      ...(zone ? [[area(zone).name, "zone-" + zone]] : []),
    ];
    return `<div class="wc-controls"><div class="wc-path">${icon("map-pin", 17)}${crumbs.map(([name, k], i) => (i === crumbs.length - 1 ? `<strong>${name}</strong>` : `<button data-place="${k}">${name}</button>`)).join(icon("caret-right", 12))}
    ${origin ? button("return", icon("arrow-left", 14) + " 返回查找结果", "text") : ""}</div>
    <div class="wc-find"><label>${icon("magnifying-glass", 16)}<input type="search" id="bed-search" aria-label="在当前范围搜索病区、床号、姓名或住院号" value="${esc(term)}" placeholder="病区、床号、姓名或住院号"></label>
    <div class="wc-anchor">${button("picker", icon("buildings", 16) + " 切换病区 " + icon("caret-down", 14), "btn", 'aria-expanded="false" aria-controls="wc-locations"')}
    <div id="wc-locations" class="panel" hidden></div></div></div></div>`;
  }
  function pickerResults(query) {
    const g = group(ward.beds, (b) => b.zone);
    const chars = query.trim().replaceAll(" ", "").toLowerCase();
    return (
      ward.zones
        .filter((z) =>
          (locationText(z) + z.id + z.dept)
            .replaceAll(" ", "")
            .toLowerCase()
            .includes(chars),
        )
        .map(
          (z) =>
            `<button data-place="zone-${z.id}" data-action-row aria-pressed="${zone === z.id}"><span>${z.name}<small>${z.tower} 号楼 · ${z.floor} 层</small></span><b>余 ${counts(g.get(z.id))[1]} 床</b>${icon(zone === z.id ? "check" : "caret-right", 15)}</button>`,
        )
        .join("") || empty("未找到病区")
    );
  }
  function showPicker() {
    const box = $("#wc-locations");
    if (!box.hidden) return closePicker(true);
    box.hidden = false;
    box.innerHTML = `<input type="search" aria-label="快速定位病区" placeholder="搜索楼栋、楼层或病区" id="wc-query"><div>${pickerResults("")}</div>`;
    $('[data-ward-act="picker"]').setAttribute("aria-expanded", "true");
    $("#wc-query").focus();
  }
  function closePicker(focus = false) {
    const box = $("#wc-locations");
    if (!box || box.hidden) return;
    box.hidden = true;
    box.replaceChildren();
    const btn = $('[data-ward-act="picker"]');
    btn.setAttribute("aria-expanded", "false");
    if (focus) btn.focus();
  }

  function tools() {
    return `<div class="seg wb-switch" role="group" aria-label="床位视图">${Object.entries(
      modes,
    )
      .map(
        ([key, [name, sym]]) =>
          `<button aria-pressed="${mode === key}" data-ward-view="${key}">${icon(sym, 16)}${name}</button>`,
      )
      .join("")}</div>`;
  }
  function meter(used, open) {
    return `<svg viewBox="0 0 104 104" class="wb-meter" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round">
    ${Array.from({ length: 48 }, (_, i) => `<path transform="rotate(${-135 + (i * 270) / 47} 52 52)" d="M52 6v${i % 4 ? 10 : 15}" stroke-width="2.8" opacity="${i < Math.round((48 * used) / open) ? 1 : 0.24}"/>`).join("")}
    <g transform="translate(40 40)" stroke-width="1.6">${hospitalIcons.bed}</g></svg>`;
  }

  function summary(beds) {
    const numbers = counts(beds),
      open = beds.length - numbers[4];
    return `<div class="wb-over"><a class="wb-total panel" href="#reports?view=live${scopeParams()}" aria-label="${scopeLabel()} 在住 ${numbers[0]} 张，开放 ${open} 张，查看床位实况"><div>床位使用率 ${icon("arrow-up-right", 15)}<strong><b>${open ? ((numbers[0] * 100) / open).toFixed(1) : "—"}</b>${open ? "%" : ""}</strong><span>在住 ${numbers[0]} / 开放 ${open} 张</span></div>${meter(numbers[0], open || 1)}</a>
    <section class="wb-counts panel" aria-label="按状态筛选床位"><div class="wb-groups">${states.map((s, i) => `<button ${attr(s)} data-ward-status="${s}" ${(moving || locked) && s !== "可分配" ? "disabled" : ""} aria-pressed="${status === s}"><span>${dot(s)}${s}</span><strong>${numbers[i]}</strong><small>张</small></button>`).join("")}</div><div class="wb-strips">${bar(numbers, !!zone)}</div></section></div>`;
  }
  const arr = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  function building(t) {
    const blocks = [
      [
        [6, 34, 35, 4],
        [34, 9, 46, 4],
        [77, 29, 33, 3],
      ],
      [
        [7, 22, 32, 3],
        [39, 32, 35, 3],
        [73, 6, 35, 3],
      ],
      [
        [5, 34, 24, 2],
        [27, 13, 41, 4],
        [68, 22, 41, 4],
      ],
    ][t - 1];
    return `<svg aria-hidden="true" class="wc-tower" viewBox="0 0 120 79" stroke="currentColor" stroke-width="1.1" fill="none">${blocks.map(([x, y, w, n], j) => `<g transform="translate(${x},${y})"><rect x="3" y="-4" width="${w - 6}" height="4" fill="var(--surface)" stroke-opacity=".48"/><rect width="${w}" height="${80 - y}" fill="var(--surface)" stroke-opacity=".55"/><rect width="${w}" height="${80 - y}" fill="currentColor" opacity=".05"/><path d="M${w} 0l6 5v80h-6z" fill="currentColor" opacity=".24"/>${j === 1 ? `<path d="M${w / 2} 5v10m-5-5h10" stroke-width="3"/>` : ""}${arr(7, (r) => arr(n, (c) => `<rect x="${5 + (c * (w - 7)) / n}" y="${(j === 1 ? 20 : 6) + r * 9}" width="${(w - 7) / n - 3}" height="5" rx=".7" fill="currentColor" stroke="none" opacity="${(r + c + t) % 4 === 1 ? 0.52 : 0.22}"/>`).join("")).join("")}</g>`).join("")}<path d="M0 77h120M52 78V64h10v14M57 65v13" fill="var(--surface)" stroke-opacity=".48"/></svg>`;
  }
  // Separate layers for headboard, pillow, quilt and footboard. Every glyph also has a non-color state.
  function footprint(b) {
    const mark = ["user", "plus", "bookmark-simple", "spark", "minus"][
      states.indexOf(b.status)
    ];
    return `<span class="wb-unit">
      <svg viewBox="0 0 52 76" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="48" height="72" rx="7" fill="var(--surface)" stroke="currentColor" stroke-width="1.6"/>
        <rect x="6" y="6" width="40" height="63" rx="5" fill="currentColor" opacity=".15"/>
        <rect x="11" y="7" width="30" height="14" rx="4" fill="var(--surface)" stroke="currentColor" stroke-opacity=".48"/>
        <rect x="5" y="24" width="42" height="44" rx="4" fill="currentColor" opacity=".87"/>
        <path d="M6 31h40" stroke="var(--surface)" stroke-width="3" opacity=".55"/>
        <path d="M8 70h36" stroke="currentColor" opacity=".25" stroke-linecap="round" stroke-width="2"/>
      </svg>${icon(b.id === selectedBed ? "check" : mark, 17)}</span>`;
  }
  function occupant(b) {
    const p = patient(b.patient);
    return p ? esc(p.name) : b.status;
  }
  function room(beds) {
    const occupied = beds.filter((b) => b.status === "可分配").length;
    return `<section class="wb-room" data-picked="${beds.some((b) => b.id === selectedBed)}">
      <div class="wb-window"></div>
      <div class="wb-beds">${beds
        .map(
          (
            b,
          ) => `<button ${active(b)} aria-label="${label(b)} ${b.status}" title="${label(b)} · ${b.status}" ${!matches(b) ? "disabled" : ""}>
        ${footprint(b)}<b>${b.number}</b><small>${occupant(b)}</small></button>`,
        )
        .join("")}</div>
      <h3>${beds[0].room}<small>房</small>${occupied ? `<span>余 ${occupied} 床</span>` : ""}</h3>
      <svg class="wb-door" width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M1 36V2" stroke="currentColor" stroke-width="3"/><path d="M1 2Q33 3 34 36" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2"/></svg>
    </section>`;
  }

  function campus(beds, list) {
    const byArea = group(beds, (b) => b.zone),
      byTower = group(zones(), (z) => z.tower);
    const ids = new Set(list.map((b) => b.id)),
      metric = term ? "匹配" : status || "可分配";
    const count = (bs) =>
      bs.filter(
        (b) => ids.has(b.id) && (term || status || b.status === "可分配"),
      ).length;
    const miniRooms = (bs) =>
      `<span class="wc-minirooms">${[...group(bs, (b) => b.room)].map(([room, rooms]) => `<span>${room} 房<i>${rooms.map((b) => `<em ${attr(b.status)} class="${ids.has(b.id) ? "" : "dim"}"></em>`).join("")}</i></span>`).join("")}</span>`;
    const areaTile = (z) => {
      const bs = byArea.get(z.id),
        n = count(bs),
        nums = counts(bs);
      return `<button class="wc-tile" data-place="zone-${z.id}" data-match="${n}" aria-label="${locationText(z)} · ${metric} ${n} 张">
      <span class="wc-zone"><b>${z.name}</b><strong>${n} <small>${metric}</small>${icon("caret-right", 14)}</strong></span>
      ${level ? miniRooms(bs) : bar(nums, !!tower)}
      ${tower ? `<small>在住 ${nums[0]}　已预留 ${nums[2]}　待清洁 ${nums[3]}　停用 ${nums[4]}</small>` : ""}</button>`;
    };
    return `<div class="wc-towers ${tower ? "wc-one" : ""}">${[...byTower]
      .map(([t, zs]) => {
        const bs = zs.flatMap((z) => byArea.get(z.id));
        return `<article class="panel wc-house">${
          tower
            ? ""
            : `<button class="wc-building" data-place="tower-${t}">
      <b>${t} 号住院楼 ${icon("arrow-up-right", 17)}</b><span>${metric} <strong>${count(bs)}</strong> 张</span><small>${zs.length} 个病区 · 共 ${bs.length} 床</small>${building(t)}</button>`
        }
      ${[...group(zs, (z) => z.floor)]
        .sort(([a], [b]) => b - a)
        .map(
          ([
            f,
            items,
          ]) => `<div class="wc-floor">${level ? "" : `<button data-place="floor-${t}-${f}" aria-label="进入 ${t} 号楼 ${f} 层">${f}F${icon("caret-right", 12)}</button>`}
      <div>${items.map(areaTile).join("")}</div></div>`,
        )
        .join("")}</article>`;
      })
      .join("")}</div>`;
  }
  function floor(bs) {
    const rooms = [...group(bs, (b) => b.room).values()].map(room),
      mid = Math.ceil(rooms.length / 2);
    return `<div class="wb-blueprint"><div class="wb-plan">
    <div class="wb-wing">${rooms.slice(0, mid).join("")}</div><div class="wb-hall"><span>${icon("arrow-left", 16)}西侧</span><i></i><strong>${icon("hospital", 18)}护士站</strong><i></i><span>东侧${icon("arrow-right", 16)}</span></div>
    <div class="wb-wing wb-south">${rooms.slice(mid).join("")}</div></div></div>`;
  }
  function cards(list) {
    const { visible: rows, start, html } = medicalPage(list, {
      label: "床位目录",
      sizes: [24, 48, 96],
      size: cardSize,
      anchor: pageNo * cardSize,
      onTurn(first, size) {
        cardSize = size;
        pageNo = Math.floor(first / size);
        folded.clear();
        redraw();
      },
    });
    pageNo = start / cardSize;
    const groups = [...group(rows, (b) => b.zone)];
    // Small filtered matches should not consume a full row for each ward.
    const sparse =
      !zone && groups.length > 1 && rows.length / groups.length <= 8;
    return `<div class="${sparse ? "wc-clusters" : "wc-stacks"}">${groups
        .map(
          ([
            id,
            bs,
          ]) => `<section class="wc-cardgroup">${zone ? "" : `<div class="wc-group"><button data-fold="${id}" aria-expanded="${!folded.has(id)}">${icon(folded.has(id) ? "caret-right" : "caret-down", 14)} ${locationText(area(id))} <em>${bs.length}</em></button><button class="text" data-place="zone-${id}">进入病区 ${icon("arrow-right", 15)}</button></div>`}
      ${
        folded.has(id)
          ? ""
          : `<div class="wb-directory ${compact ? "wc-compact" : ""}">${bs
              .map((b) => {
                const p = patient(b.patient);
                const note = p
                  ? `${p.sex} · ${p.age} 岁 · ${b.leave ? leave(b) + " 预计离床" : p.days ? "住院 " + p.days + " 天" : b.since + " 预留"}`
                  : b.since === "00:00"
                    ? "三人间"
                    : b.since +
                      (b.status === "可分配"
                        ? b.history.at(-2)?.status === "待清洁"
                          ? " 清洁完成"
                          : " 撤销预留"
                        : " 更新");
                return `<button ${active(b)} aria-label="${label(b)} · ${occupant(b)} · ${b.status}"><div><b>${icon("bed", 17)} ${short(b)}</b>${chip(b.status)}</div>
        <span>${p ? esc(p.name) : b.status === "可分配" ? "空床" : b.status === "待清洁" ? "等待清洁确认" : "暂停使用"}</span>${compact ? "" : `<small>${note}</small><div class="wb-subline">${p ? icon("user", 15) + " " + p.doctor + "医生" : b.status === "可分配" ? icon("plus", 15) + (moving ? " 可转入" : " 可预留") : b.status === "待清洁" ? icon("clock", 15) + " 等待 " + (clock(Clinic.now) - clock(b.since)) + " 分钟" : icon("wrench", 15) + " 维护中"}${icon("caret-right", 14)}</div>`}</button>`;
              })
              .join("")}</div>`
      }</section>`,
        )
        .join("")}</div>${html}`;
  }
  const periods = { day: "今日", next: "未来 24 小时", three: "未来 3 天" };
  function schedule(list) {
    const now = clock(Clinic.now),
      start = period === "day" ? 0 : now,
      end = period === "day" ? 1440 : now + (period === "next" ? 1440 : 4320);
    const pos = (n) => ((n - start) * 100) / (end - start);
    const departure = (b) =>
      b.leave ? (b.leaveDay || 0) * 1440 + clock(b.leave) : null;
    const within = (b) =>
      b.leave && departure(b) >= start && departure(b) < end;
    const ticks =
      period === "day"
        ? ["00:00", "06:00", "12:00", "18:00", "24:00"]
        : period === "next"
          ? ["10:30", "16:30", "22:30", "次日 04:30", "10:30"]
          : ["今日 10:30", "19 日 10:30", "20 日 10:30", "21 日 10:30"];
    const axis = `<div>${ticks.map((h, i) => `<span style="left:${(100 * i) / (ticks.length - 1)}%">${h}</span>`).join("")}<b>${period === "day" ? "10:30" : ""}</b></div>`;
    function span(from, to, state, plan = false) {
      const x = Math.max(start, from),
        y = Math.min(end, to);
      return y > x
        ? `<i ${attr(state)} style="left:${pos(x)}%;width:${pos(y) - pos(x)}%" class="${plan ? "wb-plan-time" : ""}"></i>`
        : "";
    }
    function row(b) {
      const actual = b.history
        .map((h, i) =>
          span(
            clock(h.time),
            b.history[i + 1] ? clock(b.history[i + 1].time) : now,
            h.status,
          ),
        )
        .join("");
      const forecast = b.leave ? span(now, departure(b), "在住", true) : "";
      return `<button ${active(b)} aria-label="${label(b)} · ${b.status} ${leave(b)}"><b>${short(b)}</b><span class="wb-who">${b.patient ? occupant(b) : "—"}</span><div class="wb-line">${actual}${forecast}${within(b) ? `<small style="left:${Math.min(75, pos(departure(b)))}%">${b.leaveDay || 0 ? "+" + b.leaveDay + "日 " : ""}${b.leave}</small>` : ""}</div>${chip(b.status)}</button>`;
    }
    function aggregate([id, bs]) {
      const z = area(id),
        planned = bs.filter(within),
        open = expanded === id;
      const slots = Array(period === "three" ? 12 : 24).fill(0);
      planned.forEach(
        (b) => slots[Math.floor((pos(departure(b)) * slots.length) / 100)]++,
      );
      return `<button class="wc-aggregate" data-expand="${id}" aria-expanded="${open}"><span>${icon(open ? "caret-down" : "caret-right", 14)}<b>${z.name}<small>${z.tower} 号楼 · ${z.floor} 层</small></b></span>
      <span class="wc-heat">${slots.map((n, i) => `<i style="--heat:${n ? Math.min(80, 12 + 14 * n) : 0}%" aria-label="${n} 张">${n || ""}</i>`).join("")}</span><b>${planned.length} 张</b></button>
      ${open ? `<div class="wc-open"><div class="wc-group"><b>${locationText(z)} · ${bs.length} 张</b><button class="text" data-place="zone-${id}">进入病区 ${icon("arrow-right", 14)}</button></div>${bs.map(row).join("")}</div>` : ""}`;
    }
    return `<div class="wb-scroll"><div class="wb-time ${zone ? "" : "wc-multi"}" style="--now:${pos(now)}%;--grid:${period === "three" ? 100 / 12 : 100 / 24}%">
      <div class="wb-ticks"><span>${zone ? "床号" : "病区"}</span>${zone ? '<span class="wb-who">使用人</span>' : ""}${axis}<span>${zone ? "当前" : "预计离床"}</span></div>
      ${zone ? list.map(row).join("") : [...group(list, (b) => b.zone)].map(aggregate).join("")}
    </div></div>`;
  }

  // Isometric side view in the selected bed's status color. No bitmap or external request.
  function illustration() {
    return `<svg class="wb-iso" viewBox="0 0 180 141" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <defs><linearGradient id="wb-quilt" x1="0" x2="1" y1="0" y2="1"><stop stop-color="var(--surface)"/><stop offset="1" stop-color="currentColor" stop-opacity=".55"/></linearGradient></defs>
    <path d="m8 89 59-28 100 43-61 33Z" fill="currentColor" opacity=".1"/>
    <g stroke="currentColor" stroke-width="3.5">${[
      [27, 84],
      [105, 120],
      [149, 98],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y}v-14"/><circle cx="${x}" cy="${y}" r="4" fill="var(--surface)"/>`,
      )
      .join("")}</g>
    <path d="M16 65V27Q16 22 21 20L64 2Q70 0 73 4V50L24 73Z" fill="currentColor" opacity=".78"/>
    <path d="M20 66V29Q20 24 25 22L68 4Q74 2 74 9V53L20 76Z" fill="currentColor"/>
    <path d="m28 30 38-17" stroke="var(--surface)" opacity=".72" stroke-width="4"/>
    <path d="M20 62 76 37l85 39v22l-56 26-85-42Z" fill="currentColor"/>
    <path d="M20 62 76 37l85 39-56 27Z" fill="var(--surface)"/>
    <path d="m20 62 85 41v21L20 82Z" fill="var(--ink)" opacity=".16"/>
    <path d="m23 59 52-24 82 38v15l-52 25-82-40Z" fill="var(--surface)"/>
    <path d="m23 59 82 40v14L23 73Z" fill="currentColor" opacity=".19"/>
    <path d="M30 54 37 36Q38 34 42 32L66 21Q70 19 73 22L90 38Q91 42 88 44L57 58Q52 61 47 60Z" fill="var(--surface)" stroke="currentColor" stroke-opacity=".3"/>
    <path d="m31 54 24-4 32-14q5 6 0 8L55 59q-6 3-24-5" fill="currentColor" opacity=".1"/>
    <path d="M46 70 98 45l60 28-52 26Z" fill="currentColor" opacity=".84"/>
    <path d="M46 70 98 45l60 28-52 26Z" fill="url(#wb-quilt)"/>
    <path d="M46 70 106 99v14L46 84Z" fill="currentColor" opacity=".53"/>
    <path d="M50 85V72l52-25" stroke="var(--surface)" stroke-width="5" opacity=".83"/>
    <path d="M105 120V89Q105 85 110 83l45-21q6-2 6 4v31Z" fill="currentColor"/>
    <path d="m114 91 39-18" stroke="var(--surface)" stroke-width="4" opacity=".75"/>
    <path d="M31 79V59q0-4 4-2l44 21q4 2 4 7v19m-52-37 51 25" stroke="var(--surface)" stroke-width="5"/>
    <path d="M31 79V59q0-4 4-2l44 21q4 2 4 7v19m-52-37 51 25" stroke="currentColor" stroke-width="2" stroke-opacity=".6"/>
    </svg>`;
  }

  function requests() {
    const applicants = pending(),
      p = applicants.find((x) => x.id === applicant);
    if (locked && p)
      return `<div class="wb-person"><h3>预留确认</h3><b>${esc(p.name)} · ${p.id}</b><small>申请病区 · ${area(p.zone)?.name || p.dept}</small></div><div class="wb-actions">${button("reserve", "为 " + esc(p.name) + " 预留此床")}</div>`;
    return `<div class="wb-head"><h3>待分床申请 <em>${applicants.length}</em></h3>${more("admissions?status=待分床", "住院管理")}</div>${
      applicants.length
        ? `<div class="wb-queue">${applicants
            .map(
              (
                x,
                i,
              ) => `<button data-applicant="${x.id}" aria-pressed="${x.id === applicant}"><span class="wb-initial" style="--initial:var(--series-${[0, 2, 4][i % 3]})">${esc(Array.from(x.name)[0])}</span>
    <span><b>${esc(x.name)}</b><small>${area(x.zone)?.name || x.dept} · ${x.age} 岁</small></span><time>${x.time}</time><i>${x.id === applicant ? icon("check", 12) : ""}</i></button>`,
            )
            .join(
              "",
            )}</div><div class="wb-actions">${p ? button("reserve", `为 ${esc(p.name)} 预留此床 ${icon("arrow-right", 17)}`) : '<button class="btn" disabled>请先选择申请人</button>'}</div>`
        : empty("暂无待分床申请")
    }`;
  }
  function detailBody(b) {
    const p = patient(b.patient),
      from = patient(moving);
    if (b.status === "可分配") {
      if (from)
        return `<div class="wb-person"><h3>转床确认</h3><b>${esc(from.name)} · ${from.id}</b>
        <p>原床 · ${Ward.label(ward, source)}</p><p>转入 · ${label(b)}</p><small>确认后原床位转为待清洁。</small></div>
        <div class="wb-actions">${button("transfer", "确认转床")}<a class="btn" href="#admissions?patient=${from.id}">返回住院管理</a></div>`;
      return requests();
    }
    if (p)
      return `<div class="wb-head"><h3>${p.status === "在院" ? "在院患者" : "预留人"}</h3>${more("admissions?patient=" + p.id, "住院详情")}</div>
      <div class="wb-person"><b>${esc(p.name)} · ${p.sex} · ${p.age} 岁</b><small>${p.id} · ${p.doctor}医生</small>
        <p>${p.days ? "住院第 " + p.days + " 天" : b.since + " 预留"}</p>
        ${b.leave ? `<small>预计 ${leave(b)} 离床 · 尚未确认</small>` : ""}</div>
      <div class="wb-actions">${p.status === "已预留" ? button("admit", "确认收住") + button("undo", "撤销预留", "btn") : `<a class="btn primary" href="#beds?patient=${p.id}">选择转入床位 ${icon("arrow-right")}</a>`}</div>`;
    if (b.status === "待清洁")
      return `<div class="wb-person"><h3>等待清洁确认</h3><small>${b.since} 起 · 完成清洁后才能分配</small></div><div class="wb-actions">${button("clean", "确认已清洁")}</div>`;
    return empty("维护中，暂不开放");
  }
  function detail(b) {
    const back = button(
      "back",
      `${icon("arrow-left", 16)} 返回床位`,
      "text wb-back",
    );
    const last = b.history.at(-1),
      previous = b.history.at(-2);
    const change =
      last.status === "可分配" && previous?.status === "待清洁"
        ? "清洁完成"
        : last.status;
    const timing =
      last.time === "00:00"
        ? "今日 00:00 起" + last.status
        : last.time + " " + change;
    return `<aside id="ward-detail" class="panel wb-side" tabindex="-1" aria-label="${label(b)}详情" data-detail="${b.id}">${back}
      <div class="wb-snapshot" ${attr(b.status)}>
        <div>${chip(b.status)}<h2>${b.room}<small>房</small>${b.number}<small>床</small></h2>
          <small>${placement(b)}</small></div>${illustration()}
      </div>${detailBody(b)}
      <div class="wb-events"><span>${icon("clock", 15)} ${timing}</span>
      ${mode !== "time" ? button("history", "查看周转", "text") : button("history", "病区定位", "text")}</div>
    </aside>`;
  }

  function displayControls() {
    if (mode === "map") return "";
    const choices =
      mode === "cards" ? { standard: "标准", compact: "紧凑" } : periods;
    return `<div class="seg wc-config" role="group" aria-label="${mode === "cards" ? "卡片密度" : "时间范围"}">${Object.entries(
      choices,
    )
      .map(
        ([k, title]) =>
          `<button data-wc-option="${k}" aria-pressed="${k === (mode === "cards" ? (compact ? "compact" : "standard") : period)}">${title}</button>`,
      )
      .join("")}</div>`;
  }
  function render() {
    const bs = scopedBeds(),
      list = bs.filter(matches);
    if (!list.some((b) => b.id === selectedBed)) selectedBed = "";
    const p = patient(moving || (locked && applicant));
    const title =
      mode === "map"
        ? zone
          ? "病房分布"
          : level
            ? "病区与房间"
            : tower
              ? "楼层容量"
              : "楼层与病区"
        : mode === "cards"
          ? "床位目录"
          : zone
            ? "床位周转"
            : "病区周转";
    const controls =
      term || status
        ? `<div class="wb-criteria" role="status">${esc(term)} ${status} · 匹配 ${list.length} 张 ${term || !p ? button("clear", "清除筛选", "text") : ""}</div>`
        : "";
    const tip =
      mode === "map"
        ? zone
          ? icon("map-pin", 16) + " " + locationText(area(zone)) + " · 位置示意"
          : level
            ? "按房号排列 · 每格代表一张床"
            : "按楼层查看病区"
        : mode === "time"
          ? zone
            ? period === "day"
              ? "实色为已发生时段，斜纹为预计在住时段"
              : "斜纹为预计在住时段，空白表示没有离床计划"
            : `每格 ${period === "three" ? 6 : 1} 小时 · 预计离床不计入可分配`
          : "按楼栋、楼层、病区和床号排列";
    const overview = mode === "map" && !zone;
    return `<div class="wb">${scopeBar()}${summary(bs)}
    ${
      p
        ? `<div class="wb-transfer panel">${icon("arrows-down-up")}<b>${moving ? "转床" : "待分床"} · ${esc(p.name)} · ${p.id}</b><span>${moving ? "原床　" + Ward.label(ward, source) : "申请病区　" + (area(p.zone)?.name || p.dept)}</span>
    <a class="text" href="#admissions?patient=${p.id}">${moving ? "取消转床" : "返回住院详情"}</a></div>`
        : ""
    }
    <div class="wb-grid ${selectedBed ? "" : "wc-wide"}"><section class="wb-board ${overview ? "wc-overview" : "panel"}">
    <div class="wb-head"><h2>${title} <em>${overview ? zones().length + " 个病区" : list.length + " 张"}</em></h2>${overview ? `<small>${term ? "当前搜索匹配的床数" : "突出显示" + (status || "可分配") + "床数"} · 选择病区查看床位</small>` : displayControls()}</div>
    ${controls}${!list.length ? empty("当前范围内没有符合条件的床位") : overview ? campus(bs, list) : mode === "map" ? floor(bs) : mode === "cards" ? cards(list) : schedule(list)}
    <footer><span>${tip}</span><span>${icon("clock", 15)} 6 月 18 日 10:30</span></footer></section>
    ${selectedBed ? detail(bed(selectedBed)) : ""}</div></div>`;
  }
  function afterRender() {
    orbitChartIntro.number("ward-usage", $(".wb-total b"));
    orbitChartIntro("ward-breakdown", $(".wb-strips"), "trace", "i");
    for (const k of document.querySelectorAll("[data-ward-view]"))
      k.setAttribute("aria-pressed", k.dataset.wardView === mode);
    const row = $(".wb-scroll [aria-pressed=true]");
    if (row)
      $(".wb-scroll").scrollTop = Math.max(
        0,
        row.offsetTop - 52 - row.offsetHeight * 3,
      );
    const current = $(".wb-queue [aria-pressed=true]");
    if (current) $(".wb-queue").scrollTop = Math.max(0, current.offsetTop - 70);
  }

  function redraw(selector, goSide = false, back = null) {
    const scroll = $(".wb-scroll")?.scrollTop;
    content();
    $(".heading p").innerHTML = subtitle();
    const params = new URLSearchParams({ view: mode });
    if (selectedBed) params.set("bed", selectedBed);
    if (status) params.set("status", status);
    if (moving || locked) params.set("patient", moving || applicant);
    if (period !== "day") params.set("period", period);
    if (compact) params.set("density", "compact");
    if (pageNo) params.set("part", pageNo + 1);
    if (cardSize !== (compact ? 48 : 24)) params.set("size", cardSize);
    history.replaceState(
      {
        workspace: "beds",
        session,
        term,
        origin,
        folded: [...folded],
        expanded,
        source,
        applicant,
      },
      "",
      "#beds?" + params + scopeParams(),
    );
    const box = $(".wb-scroll");
    if (box) {
      if (back) box.scrollTop = back.inner;
      else if (scroll !== undefined && selector?.startsWith("[data-expand"))
        box.scrollTop = scroll;
    }
    const side = $(".wb-side"),
      narrow = $(".wb-back")?.offsetWidth;
    const target = goSide && narrow ? side : selector && $(selector);
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
      const node = selector?.startsWith("[data-ward-view")
        ? $(".wb-board")
        : selector?.startsWith("[data-applicant")
          ? $(".wb-actions")
          : goSide
            ? $(".wb-snapshot")
            : null;
      node?.animate(
        [
          { opacity: 0.55, transform: "translateY(3px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 180, easing: "ease-out" },
      );
    }
    target?.focus({ preventScroll: true });
    if (back) window.scrollTo(0, back.scroll);
    else if (goSide && narrow) side?.scrollIntoView({ block: "start" });
    else if (goSide && side) side.scrollIntoView({ block: "nearest" });
  }
  function changeScope(target) {
    const [key, a, b] = target.split("-");
    if (key === "zone" && mode !== "map" && !zone) origin = snapshot();
    else origin = null;
    zone = expanded = selectedBed = "";
    if (!locked) applicant = "";
    pageNo = tower = level = 0;
    folded.clear();
    if (key === "zone") locate(area(a));
    if (key === "floor") {
      tower = +a;
      level = +b;
    }
    if (key === "tower") tower = +a;
    redraw('[data-ward-act="picker"]');
    window.scrollTo(0, 0);
  }
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (el?.dataset.wardAct === "role") {
      role = $("#wc-role").value;
      homeZone = $("#wc-home").value;
      dialog.close();
      if (location.hash === "#beds") {
        history.replaceState(null, "", "#beds");
        window.dispatchEvent(new Event("hashchange"));
      } else location.hash = "beds";
      return;
    }
    if (page !== "beds") return;
    if (!e.target.closest(".wc-anchor")) closePicker();
    if (!el) return;
    const d = el.dataset,
      act = d.wardAct;
    if (d.place) return changeScope(d.place);
    if (act === "picker") return showPicker();
    if (act === "return" && origin) {
      const previous = origin;
      restore(previous);
      redraw("#bed-search", false, previous);
    } else if (d.wardView || act === "history") {
      mode = d.wardView || (mode === "time" ? "map" : "time");
      redraw(`[data-ward-view="${mode}"]`);
      if (selectedBed)
        $("[data-bed][aria-pressed=true]")?.scrollIntoView({
          block: "nearest",
        });
    } else if (d.wardStatus) {
      status =
        !moving && !locked && status === d.wardStatus ? "" : d.wardStatus;
      pageNo = 0;
      folded.clear();
      redraw(`[data-ward-status="${d.wardStatus}"]`);
    } else if (d.wcOption) {
      if (mode === "cards") {
        const start = pageNo * cardSize;
        compact = d.wcOption === "compact";
        cardSize = compact ? 48 : 24;
        pageNo = Math.floor(start / cardSize);
      } else period = d.wcOption;
      redraw(`[data-wc-option="${d.wcOption}"]`);
    } else if (d.expand) {
      expanded = expanded === d.expand ? "" : d.expand;
      redraw(`[data-expand="${d.expand}"]`);
      elScroll(`[data-expand="${d.expand}"]`);
    } else if (d.fold) {
      if (folded.has(d.fold)) folded.delete(d.fold);
      else folded.add(d.fold);
      redraw(`[data-fold="${d.fold}"]`);
    } else if (d.bed) {
      if (!zone) {
        origin = snapshot();
        locate(area(bed(d.bed).zone));
        pageNo = 0;
        folded.clear();
      }
      selectedBed = d.bed;
      redraw(`[data-bed="${selectedBed}"]`, true);
    } else if (d.applicant) {
      applicant = d.applicant;
      redraw(`[data-applicant="${applicant}"]`);
    } else if (act === "clear") {
      status = moving || locked ? "可分配" : "";
      term = "";
      pageNo = 0;
      folded.clear();
      redraw("#bed-search");
    } else if (act === "back") {
      $(".wb-board").scrollIntoView({ block: "start" });
      $('[data-bed][aria-pressed="true"]')?.focus({ preventScroll: true });
    } else if (act) {
      const b = bed(selectedBed),
        id =
          act === "transfer"
            ? moving
            : act === "reserve"
              ? applicant
              : b?.patient;
      if (act === "transfer" && patient(id)?.bed !== source)
        return toast("原床已变化，请返回住院管理重新核对");
      if (!b || !performWard(act, b.id, id)) return;
      if (moving || locked) origin = null;
      status = term = moving = source = "";
      locked = false;
      applicant = act === "undo" ? id : "";
      redraw(".wb-side", true);
    }
  });
  function elScroll(s) {
    $(s)?.scrollIntoView({ block: "nearest" });
  }
  document.addEventListener("keydown", (e) => {
    if (
      page === "beds" &&
      e.key === "Escape" &&
      $("#wc-locations") &&
      !$("#wc-locations").hidden
    ) {
      e.stopImmediatePropagation();
      closePicker(true);
    }
  });
  // WebKit can move focus to main on mousedown and remove the list before click.
  document.addEventListener("mousedown", (e) => {
    if (e.button === 0 && e.target.closest("#wc-locations button"))
      e.preventDefault();
  });
  document.addEventListener("focusin", (e) => {
    if (page === "beds" && !e.target.closest(".wc-anchor")) closePicker();
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "wc-role")
      $("#wc-home").disabled = e.target.value !== "nurse";
  });
  function filterBeds(e) {
    if (e.isComposing) return;
    if (e.target.id === "wc-query") {
      $("#wc-locations > div").innerHTML = pickerResults(e.target.value);
      return;
    }
    if (e.target.id !== "bed-search" || e.target.value === term) return;
    term = e.target.value;
    pageNo = 0;
    folded.clear();
    const pos = e.target.selectionStart;
    redraw("#bed-search");
    $("#bed-search").setSelectionRange(pos, pos);
  }
  document.addEventListener("input", filterBeds);
  document.addEventListener("compositionend", filterBeds);
  return {
    render,
    tools,
    subtitle,
    route,
    reset,
    afterRender,
    states,
    dot,
    attr,
    settings,
    bar,
    counts,
  };
})();
