// Queue scope follows the physical bed (last bed on discharge, requested
// ward before placement). Receiving team and requested ward stay on file.
const Admissions = (() => {
  let status, term, patient, region;
  const groups = ["全部", "待入院", "在院", "已出院"];
  const pending = ["待入院", "待分床", "已预留"];
  const belongs = (p, group) =>
    group === "全部" ||
    (group === "待入院"
      ? ["待分床", "已预留"].includes(p.status)
      : group === p.status);
  const tone = {
    在院: "teal",
    已出院: "quiet",
    已预留: "blue",
    待分床: "amber",
  };
  const tag = (p) => `<span class="tag ${tone[p.status]}">${p.status}</span>`;
  const stay = (id) => ward.patients.find((p) => p.id === id);
  const getBed = (p) => ward.beds.find((b) => b.id === p.bed);
  const locationOf = (p) => (p.status === "已出院" ? p.history[0].bed : p.bed);
  const address = (z) => z.tower + " 号楼 · " + z.floor + " 层 · " + z.name;
  const currentZone = (p) =>
    Ward.zone(ward, locationOf(p)) || ward.zones.find((z) => z.id === p.zone);
  const normalize = (value) => value.replace(/\s+/g, "").toLowerCase();
  const matches = (p, z, q) =>
    !q ||
    [p.name, p.id, locationOf(p), address(z), p.dept, p.doctor].some((x) =>
      normalize(x).includes(q),
    );
  const scopeMatch = (z) =>
    !region || region === "T" + z.tower || region === z.id;
  const scopeParam = () =>
    region.startsWith("T")
      ? "tower=" + region.slice(1)
      : region
        ? "zone=" + region
        : "";
  const planned = (bed) =>
    ["今天", "明天", "后天"][bed.leaveDay] + " " + bed.leave;
  function zoneOptions(selected, all = false) {
    const towers = Array.from(new Set(ward.zones.map((z) => z.tower)));
    return (
      (all ? options([["", "全部住院楼与病区"]], selected) : "") +
      towers
        .map((t) => {
          const choices = ward.zones
            .filter((z) => z.tower === t)
            .map((z) => [z.id, address(z)]);
          if (all) choices.unshift(["T" + t, t + " 号楼 · 全部病区"]);
          return (
            '<optgroup label="' +
            t +
            ' 号住院楼">' +
            options(choices, selected) +
            "</optgroup>"
          );
        })
        .join("")
    );
  }
  function reset() {
    status = "全部";
    term = patient = region = "";
  }
  function route(params) {
    reset();
    const zone = ward.zones.find((z) => z.id === params.get("zone"));
    const tower = ward.zones.find(
      (z) => z.tower === Number(params.get("tower")),
    );
    region = zone?.id || (tower ? "T" + tower.tower : "");
    term = history.state?.adSearch || "";
    const target = stay(params.get("patient"));
    if (target) {
      patient = target.id;
      const z = currentZone(target);
      if (!scopeMatch(z)) region = "";
      if (!matches(target, z, normalize(term))) term = "";
    } else if (params.has("patient")) patient = null;
    const group = params.get("status");
    if (
      (groups.includes(group) || pending.includes(group)) &&
      (!target || belongs(target, group))
    )
      status = group;
  }
  function saveSelection() {
    const params = new URLSearchParams(scopeParam());
    if (patient) params.set("patient", patient);
    if (status !== "全部") params.set("status", status);
    // Search terms never appear in the shareable URL.
    history.replaceState(
      { adSearch: term },
      "",
      "#admissions" + (params.size ? "?" + params : ""),
    );
  }
  function tools() {
    return `<div class="tools"><a href="#beds" id="ad-beds" class="btn">${icon("squares-four", 17)}查看床位</a>
      <button class="btn primary" data-ad-new>${icon("plus", 17)}入院登记</button></div>`;
  }
  const timeOf = (event) =>
    event.date === "06/18"
      ? "今天 " + event.time
      : event.date + " " + event.time;
  function picker(rows, filtered, { visible, html }) {
    const group = pending.includes(status) ? "待入院" : status;
    return `<section class="panel ad-picker" aria-label="住院患者">
      <div class="headline"><h2>住院患者<small>${filtered.length} 人</small></h2>
        ${term || region || status !== "全部" ? '<button class="text" data-ad-clear>重置筛选</button>' : ""}</div>
      <select id="ad-zone" aria-label="住院楼与病区">${zoneOptions(region, true)}</select>
      <label class="find">${icon("magnifying-glass", 17)}
        <input type="search" id="ad-query" placeholder="姓名、住院号、病区或床号" aria-label="搜索住院患者" value="${esc(term)}">
      </label>
      <div class="tabs">${groups.map((g) => `<button data-ad-group="${g}" aria-pressed="${g === group}">${g} <small>${rows.filter((p) => belongs(p, g)).length}</small></button>`).join("")}</div>
      ${group === "待入院" ? `<div class="seg ad-pending-filter" role="group" aria-label="待入院进度">${pending.map((g) => `<button data-ad-sub="${g}" aria-pressed="${g === status}">${g === "待入院" ? "全部" : g + " " + rows.filter((p) => p.status === g).length}</button>`).join("")}</div>` : ""}
      <div class="queue-rows ad-rows">${
        visible
          .map((p) => {
            const z = currentZone(p);
            return `<button class="queue-row" data-ad-row="${p.id}" aria-pressed="${p.id === patient}" aria-controls="ad-current">
        <span class="ad-avatar" data-tone="${tone[p.status]}">${esc(Array.from(p.name)[0])}</span>
        <span><b>${esc(p.name)}<small>${p.id}</small></b><small>${z.tower} 号楼 · ${z.floor} 层 · ${z.name}</small></span>
        <span>${tag(p)}<small>${p.bed ? Ward.short(ward, p.bed) : p.status === "已出院" ? p.history[0].time + " 离床" : p.time + " 登记"}</small></span>
        ${icon("caret-right", 15)}
      </button>`;
          })
          .join("") || empty("未找到住院记录")
      }</div>${html}</section>`;
  }

  function next(p) {
    const bedLink = (label) =>
      `<a class="btn primary" href="#beds?patient=${p.id}">${label}${icon("arrow-right", 16)}</a>`;
    const action = (key, name, cls = "") =>
      `<button class="btn ${cls}" data-ad-act="${key}">${name}</button>`;
    if (p.status === "待分床") return bedLink("选择床位");
    if (p.status === "已预留")
      return (
        action("undo", "撤销预留") + action("admit", "确认收住", "primary")
      );
    if (p.status === "在院")
      return action("discharge", "办理出院") + bedLink("办理转床");
    return `<a class="btn primary" href="#billing?patient=${p.id}">${Services.account(p.id)?.status === "已结算" ? "查看结算" : "去结算"}${icon("arrow-right", 16)}</a>`;
  }
  function progress(p) {
    const steps = ["入院登记", "预留床位", "确认收住", "办理出院"];
    const current = ["待分床", "已预留", "在院", "已出院"].indexOf(p.status);
    return `<ol class="ad-progress" aria-label="住院进度">${steps
      .map((step, i) => {
        const event = i <= current && p.history.find((h) => h.action === step);
        return `<li ${event ? "data-done" : ""} ${i === current ? 'aria-current="step"' : ""}>
        <span>${event ? icon("check", 14) : i + 1}</span><b>${step}</b>
        <small>${event ? timeOf(event) : i === 3 && getBed(p)?.leave ? "预计 " + planned(getBed(p)) : "待办理"}</small></li>`;
      })
      .join("")}</ol>`;
  }
  // An abstract view of the ward façade. Actual rooms and occupancy appear only
  // in the labelled bed view, never encoded in these decorative windows.
  function building() {
    return `<svg class="ad-building" viewBox="0 0 204 176" preserveAspectRatio="xMaxYMax meet" fill="none" aria-hidden="true">
      <defs>
        <pattern id="ad-glass" width="16" height="19" patternUnits="userSpaceOnUse" patternTransform="skewY(-22)">
          <rect x="3" y="4" width="10" height="10" rx=".6" fill="currentColor" opacity=".32"/>
        </pattern>
        <linearGradient id="ad-sun" x2="1" y2=".2"><stop stop-color="currentColor" stop-opacity=".05"/><stop offset="1" stop-color="currentColor" stop-opacity=".33"/></linearGradient>
      </defs>
      <path d="M17 177V101L61 82V51L152 14L193 32V89L220 103V178Z" fill="var(--feature)" stroke="currentColor"/>
      <path d="M17 177V101L61 82V51L152 14V177Z" fill="url(#ad-sun)"/>
      <path d="M19 183V112L61 96V83L152 46V182M158 180V109L210 88V176" fill="url(#ad-glass)"/>
      <path d="M17 101L61 119M61 177V82M61 82L152 45L193 62M152 14V89M193 89L155 105V180M155 105L125 93V180M125 93L162 77L193 89" stroke="currentColor" opacity=".55"/>
      <path d="M96 41h7v-7h6v7h7v6h-7v7h-6v-7h-7Z" fill="currentColor" transform="translate(0 43) skewY(-22)"/>
    </svg>`;
  }
  function placement(p) {
    const b = getBed(p),
      old = p.status === "已出院";
    const target = locationOf(p),
      z = currentZone(p);
    const free = ward.beds.filter(
      (x) => x.zone === z.id && x.status === "可分配",
    ).length;
    const title = old
      ? "离院前床位"
      : b
        ? p.status === "在院"
          ? "当前床位"
          : "预留床位"
        : "申请病区余床";
    const detail = old
      ? "已离床"
      : b?.leave
        ? "预计" + planned(b) + " 离床"
        : b
          ? "三人间"
          : free
            ? "选择床位"
            : "查找其他病区";
    return `<a class="ad-place" href="#beds?${target ? "bed=" + target : "patient=" + p.id}">
      ${building()}<span>${icon("buildings", 18)}${z.name} · ${title}</span>
      <strong>${target ? Ward.short(ward, target) : free}<em>${target ? "床" : "张"}</em></strong>
      <small>${z.tower} 号楼 · ${z.floor} 层 · ${detail}</small><i>${icon("arrow-up-right", 19)}</i></a>`;
  }
  function account(p) {
    const bill = Services.account(p.id);
    if (!bill) {
      const pending = p.status === "已预留";
      return `<section class="panel ad-pending">
        <span>${icon("clock", 18)}登记后已等待</span>
        <strong>${clock(Clinic.now) - clock(p.time)}<em>分钟</em></strong>
        <small>${p.time} 登记 · ${pending ? "待确认收住" : "等待分配床位"}</small>
      </section>`;
    }
    const money = (x) =>
      "¥" +
      Math.abs(x).toLocaleString("zh-CN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    const due =
      bill.due === 0
        ? "已抵清"
        : (bill.due < 0 ? "余 " : "差 ") + money(bill.due);
    return `<a class="ad-account" href="#billing?patient=${p.id}" aria-label="查看${esc(p.name)}的住院费用，${bill.status}">
      <span class="dc-skin" aria-hidden="true"><i></i></span><span class="dc-entry">${icon("arrow-up-right", 20)}</span>
      <span>${icon("wallet", 18)}住院费用 · ${bill.status}</span>
      <strong>${money(bill.total)}</strong>
      <small>预交 ${money(bill.advance)}${bill.status === "已结算" ? "" : " · " + due}</small>
    </a>`;
  }
  function historyPanel(p) {
    function eventBeds(h) {
      if (!h.bed)
        return h.action === "入院登记"
          ? "申请 " + ward.zones.find((z) => z.id === p.zone).name
          : "";
      return h.bed
        .split(" → ")
        .map((id) => {
          const z = Ward.zone(ward, id);
          return `${z.tower} 号楼 · ${z.floor} 层 · <span class="ad-history-bed">${z.name} · ${Ward.short(ward, id)} 床</span>`;
        })
        .join("<br>→ ");
    }
    return `<section class="panel ad-record">
      ${headline("办理动态", "", p.history.length + " 条")}
      <ol class="timeline">${p.history.map((h) => `<li><time>${timeOf(h)}</time><span><b>${h.action}</b><small>${eventBeds(h)}</small></span><small>${h.actor}</small></li>`).join("")}</ol>
    </section>`;
  }

  function roomPanel(p) {
    const room = ward.beds.find((b) => b.id === locationOf(p))?.room;
    const z = currentZone(p);
    const beds = ward.beds.filter(
      (b) =>
        b.zone === z.id && (room ? b.room === room : b.status === "可分配"),
    );
    const heading = room
      ? room + " 房 · 当前床况"
      : beds.length > 4
        ? "可分配床位 · 前 4 张"
        : "可分配床位";
    const target = room ? "beds?bed=" + locationOf(p) : "beds?patient=" + p.id;
    return `<section class="ad-room panel">${headline(heading, more(target, room ? "病区分布" : "选床"))}
      <small class="ad-address">${address(z)}</small>
      <div>${
        beds
          .slice(0, 4)
          .map((b) => {
            const self = b.patient === p.id;
            const available =
              b.status === "可分配" && ["在院", "待分床"].includes(p.status);
            const label = self
              ? "当前患者"
              : available
                ? p.bed
                  ? "可转入"
                  : "可预留"
                : b.status;
            const dest =
              "#beds?bed=" + b.id + (available ? "&amp;patient=" + p.id : "");
            return `<a href="${dest}" ${Beds.attr(b.status)} aria-label="查看 ${Ward.label(ward, b.id)} · ${b.status} · ${label}">
          <span>${icon("bed", 23)}${icon("arrow-up-right", 14)}</span><b>${Ward.short(ward, b.id)}</b><small>${Beds.dot(b.status)}${label}</small></a>`;
          })
          .join("") || "<small>病区暂无可分配床位</small>"
      }</div>
    </section>`;
  }

  function requests() {
    const rows = ward.patients.filter(
      (x) => x.status === "待分床" && scopeMatch(currentZone(x)),
    );
    if (!rows.length) return "";
    return `<section class="ad-wait panel">${headline(region ? "当前范围待分床" : "全院待分床", rows.length > 4 ? more("admissions?status=待分床" + (region ? "&amp;" + scopeParam() : ""), "全部申请") : "", rows.length + " 人")}
      ${rows
        .slice(0, 4)
        .map(
          (x) => `<a href="#beds?patient=${x.id}" class="other-row">
        <span class="ad-avatar" data-tone="amber">${esc(Array.from(x.name)[0])}</span>
        <span><b>${esc(x.name)}</b><small>${currentZone(x).name} · ${x.time} 登记</small></span>
        <span>选床 ${icon("caret-right", 14)}</span>
      </a>`,
        )
        .join("")}</section>`;
  }
  function detail(p) {
    if (!p)
      return `<div id="ad-current" class="panel">${empty(patient === null ? "这条住院记录已失效，请重新选择患者" : "没有可查看的住院记录")}<div class="center"><button class="btn" data-ad-clear>查看全部患者</button></div></div>`;
    const d = state.doctors.find((x) => x.name === p.doctor);
    return `<div id="ad-current" data-ad-stay="${p.id}" tabindex="-1" aria-label="${esc(p.name)} · ${p.id}">
      <button class="text ad-back" data-ad-back>${icon("arrow-left", 15)}返回患者列表</button>
      <section class="panel ad-file">
        <div class="ad-title"><div class="identity"><span class="initial">${esc(Array.from(p.name)[0])}</span>
          <div><h2>${esc(p.name)} ${tag(p)}</h2><small>${p.sex} · ${p.age} 岁　${p.id}</small></div></div>
          <div class="ad-actions">${next(p)}</div></div>
        <div class="ad-facts">
          <div>${d ? face(d) : `<span class="ad-avatar" data-tone="teal">${p.doctor[0]}</span>`}<span><small>接收医生</small><b>${p.doctor}</b></span></div>
          <span><small>接收科室</small><b>${p.dept}</b></span>
          <span><small>入院来源</small><b>${p.source}</b></span>
          <span><small>住院天数</small><b>${p.days ? p.days + " 天" : "尚未入住"}</b></span>
        </div>
        ${progress(p)}
      </section>
      <div class="ad-links">${placement(p)}${account(p)}</div>
      <div class="ad-secondary">${historyPanel(p)}${roomPanel(p)}${requests()}</div>
    </div>`;
  }
  function render() {
    const q = normalize(term);
    const rows = ward.patients.filter((p) => {
      const z = currentZone(p);
      return scopeMatch(z) && matches(p, z, q);
    });
    const filtered = rows.filter((p) => belongs(p, status));
    const selected = filtered.findIndex((p) => p.id === patient);
    const result = medicalPage(filtered, {
      label: "住院患者",
      anchor: Math.max(0, selected),
      sizes: [12, 24, 48],
      compact: true,
      onTurn(first, size, resize) {
        if (!resize) patient = filtered[first].id;
        content();
        saveSelection();
      },
    });
    if (selected < 0 && patient !== null) patient = result.visible[0]?.id || "";
    return `<div class="admissions"><div class="ad-layout">${picker(rows, filtered, result)}${detail(stay(patient))}</div></div>`;
  }
  function focusCurrent() {
    $("#ad-beds").href = "#beds" + (region ? "?" + scopeParam() : "");
    const row = $("[data-ad-row][aria-pressed=true]");
    if (!row) return;
    const box = $(".ad-rows");
    box.scrollTop +=
      row.getBoundingClientRect().top -
      box.getBoundingClientRect().top -
      (box.clientHeight - row.clientHeight) / 2;
  }
  function refresh(focusDetail = false) {
    const scroll = $(".ad-rows")?.scrollTop;
    content();
    const current = $("#ad-current");
    if (focusDetail || $(".ad-back")?.offsetWidth) {
      current.focus({ preventScroll: true });
      if ($(".ad-back")?.offsetWidth)
        current.scrollIntoView({ block: "start" });
      else $(".ad-title").scrollIntoView({ block: "nearest" });
    } else {
      if (scroll !== undefined) $(".ad-rows").scrollTop = scroll;
      $("[data-ad-row][aria-pressed=true]")?.focus({ preventScroll: true });
    }
    saveSelection();
  }
  const choices = (list) => options(list.map((v) => [v, v]));
  function register() {
    const target = ward.zones.find(scopeMatch);
    openDialog(
      "入院登记",
      `<form id="ad-form">
      <p class="note">请仅填写虚构信息，刷新后清除。</p>
      <label>模拟姓名<input name="name" autofocus required maxlength="20" placeholder="例如 周小宜" autocomplete="off"></label>
      <div class="pair"><label>性别<select name="sex" required><option value="">请选择</option>${choices(["女", "男"])}</select></label>
      <label>年龄<input name="age" type="number" min="0" max="120" placeholder="周岁" required></label></div>
      <label>申请病区<select name="zone" required>${zoneOptions(target.id)}</select></label>
      <div class="pair"><label>接收医生<select name="doctor">${choices(target.doctors)}</select></label>
      <label>入院来源<select name="source">${choices(Ward.sources)}</select></label></div>
      <p role="alert"></p>
      <footer><button type="button" class="btn" data-action="close">取消</button><button type="submit" class="btn primary">登记并加入待分床</button></footer>
    </form>`,
    );
  }
  const prompts = {
    discharge: [
      "确认办理出院",
      "确认已离床后，该床位会转为待清洁，住院账单进入待结算。",
    ],
    admit: ["确认收住", "确认已入住预留床位，开始记录本次住院。"],
    undo: ["撤销预留", "床位将恢复可分配，申请返回待分床队列。"],
  };
  document.addEventListener("change", (e) => {
    if (e.target.id === "ad-zone") {
      region = e.target.value;
      patient = "";
      content();
      $("#ad-zone").focus({ preventScroll: true });
      saveSelection();
    } else if (e.target.matches("#ad-form select[name=zone]")) {
      const z = ward.zones.find((z) => z.id === e.target.value);
      const doctors = e.target.form.elements.doctor;
      if (z && !z.doctors.includes(doctors.value))
        doctors.innerHTML = choices(z.doctors);
    }
  });
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "ad-form") return;
    e.preventDefault();
    let p;
    try {
      p = Ward.add(ward, Object.fromEntries(new FormData(e.target)));
    } catch (err) {
      e.target.querySelector("[role=alert]").textContent = err.message;
      return;
    }
    dialog.close();
    reset();
    patient = p.id;
    status = "待入院";
    renderRail();
    refresh(true);
    toast("已登记 · " + p.id);
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el || page !== "admissions") return;
    const b = el.dataset;
    if ("adNew" in b) return register();
    if (b.adGroup || b.adSub || "adClear" in b) {
      if (b.adGroup || b.adSub) {
        status = b.adGroup || b.adSub;
        patient = "";
      } else reset();
      content();
      $(`[data-ad-${b.adSub ? "sub" : "group"}="${status}"]`).focus({
        preventScroll: true,
      });
      saveSelection();
    } else if (b.adRow) {
      patient = b.adRow;
      refresh();
    } else if ("adBack" in b) {
      $(".ad-picker").scrollIntoView({ block: "start" });
      $("[data-ad-row][aria-pressed=true]").focus({ preventScroll: true });
    } else if (b.adAct) {
      const p = stay(patient),
        [title, desc] = prompts[b.adAct];
      openDialog(
        title + "？",
        `<p class="note">${esc(p.name)} · ${p.id}<br>${Ward.label(ward, p.bed)}<br>${desc}</p>
        <footer><button class="btn" data-action="close">取消</button>
        <button class="btn primary" data-ad-confirm="${b.adAct}" data-stay="${p.id}" data-bed-id="${p.bed}">${title}</button></footer>`,
      );
    } else if (b.adConfirm) {
      dialog.close();
      if (!performWard(b.adConfirm, b.bedId, b.stay)) return;
      const p = stay(b.stay);
      if (!belongs(p, status)) status = "全部";
      if (!scopeMatch(currentZone(p))) region = "";
      term = "";
      patient = p.id;
      refresh(true);
    }
  });
  function filterPatients(e) {
    if (e.target.id !== "ad-query" || e.isComposing || term === e.target.value)
      return;
    const pos = e.target.selectionStart;
    term = e.target.value;
    patient = "";
    content();
    $("#ad-query").focus({ preventScroll: true });
    $("#ad-query").setSelectionRange(pos, pos);
    saveSelection();
  }
  document.addEventListener("input", filterPatients);
  document.addEventListener("compositionend", filterPatients);
  return { render, tools, route, reset, afterRender: focusCurrent };
})();
