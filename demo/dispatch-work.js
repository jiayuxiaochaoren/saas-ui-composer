// Each task list and its inspector use the same selected id.
function info(pairs) {
  return `<dl>${pairs.map(([name, v]) => `<div><dt>${name}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
}
function journey(o) {
  return `<div class="journey"><div><small>发货仓</small><b>${depot(o.from).name}</b></div><span>${km(o.from, o.to)} km${ic("arrow-right", 23)}</span><div><small>到达仓</small><b>${depot(o.to).name}</b></div></div>`;
}
function orderInfo(o) {
  return (
    journey(o) +
    info([
      ["客户", o.client],
      ["货物", o.goods],
      ["计费重量", weight(o.kg)],
      ["要求送达", time(o.due)],
      ...(o.plate
        ? [
            ["执行车辆", o.plate],
            ["司机", vehicle(o.plate).driver],
          ]
        : []),
      ...(o.end
        ? [
            ["签收人", o.receiver],
            ["送达时间", time(o.end)],
            ["回单编号", "RC" + o.id.slice(2)],
            ["核验状态", o.checked ? "已核验" : "未核验"],
          ]
        : []),
    ])
  );
}
const historyFor = (o) =>
  `<ol class="events">${db.events
    .filter((ev) => ev.target === o.id)
    .map(
      (ev) =>
        `<li><time>${time(ev.at)}</time><div><b>${esc(ev.action)}</b> · ${ev.by}<p>${esc(ev.text)}</p></div></li>`,
    )
    .join("")}</ol>`;
function vehiclePick(o, current = "") {
  const vs = eligible(o);
  return `<fieldset class="picks"><legend>可用车辆 · ${vs.length}</legend>${
    vs
      .map((v, i) => {
        const distance = km(o.from, v.home);
        return `<label class="pick"><input type="radio" name="truck" required value="${v.plate}" ${current === v.plate || (!current && !i) ? "checked" : ""}>
 <div><b>${v.plate}</b> · ${v.driver}<small>${vehicleTypes[v.max]} · 核载 ${weight(v.max)}</small></div>
 <span>${!distance ? "同仓" : distance + " km"}<small>${depot(v.home).short}驻车</small></span></label>`;
      })
      .join("") || empty("没有满足载重要求的空闲车辆", link("fleet", "检查车辆状态", null, "text"))
  }</fieldset>`;
}
function exceptionDetail(o) {
  const points = o.delays || [],
    delay = points.at(-1)?.[1];
  const trend = points.length > 1 && points.at(-1)[0] === o.reported;
  const badgeText = priority(o) ? "优先处理" : "待核查";
  return `<div class="message ${priority(o) ? "priority" : ""}">
 <div><b>${ic("warning-circle")}${badgeText} · ${o.issue} · ${time(o.reported)}</b>${esc(o.note)}</div>
 ${
   !trend
     ? ""
     : `<div class="delay"><div><strong>预计 ${time(o.due + delay)} 送达</strong><small>近 30 分钟 · 预计延误</small></div>
 <div class="history-bars" role="img" aria-label="${points.map(([at, n]) => time(at) + " 预计延误 " + n + " 分钟").join("，")}">
 ${points.map(([at, n]) => `<i title="${time(at)} · ${n} 分钟" style="height:${Math.max(4, (36 * n) / Math.max(...points.map((item) => item[1])))}px"></i>`).join("")}</div></div>`
 }
 </div>`;
}
function queue() {
  const isTrack = page === "tracking",
    issue = page === "exceptions";
  const all = isTrack ? running() : ordersWith(issue ? "异常" : "待调度");
  const list = all
    .filter((o) => matchesOrder(o, arg("q")) && via(o))
    .sort(issue ? issueOrder : (a, b) => a.due - b.due);
  // Tracking has a continuous map index. Dispatch and exception queues follow the selected order.
  const slice = isTrack ? { rows: list, bar: "" } : listPage(list, {
    key: "queue", label: issue ? "待处理异常" : "待派运单", sizes: [6, 12, 24],
    selected: list.findIndex((o) => o.id === arg("id")),
  });
  const chosen = choose(slice.rows),
    id = chosen?.id;
  const cards = slice.rows
    .map(
      (
        o,
      ) => `<a class="option" data-order="${esc(o.id)}" aria-controls="selection" ${id === o.id ? 'aria-current="true"' : ""} href="#${esc(query({ id: o.id }))}">
 <div class="between"><b>${isTrack ? o.plate : o.id}</b>${issue ? `<span class="badge ${priority(o) ? "risk" : "warn"}">${priority(o) ? "优先" : "核查"} · ${time(o.due)} 前</span>` : isTrack ? badge(o.status) : `<span class="${o.due - db.tick <= 90 ? "urgent" : ""}">${time(o.due)} 前</span>`}</div>
 <div class="between">${line(o)}<span>${issue ? o.issue : isTrack ? vehicle(o.plate).driver : weight(o.kg)}</span></div>
 ${isTrack ? `<progress max="100" value="${o.progress}" aria-label="行程进度"></progress><small>已行驶 ${o.progress}% · ${o.id}</small>` : `<small>${esc(o.client)} · ${esc(o.goods)}${issue ? " · " + o.plate : ""}</small>`}</a>`,
    )
    .join("");
  const side = `<section class="box queue">${head(isTrack ? "在途车辆" : issue ? "待处理异常" : "待派运单", isTrack ? "" : more(issue ? "activity" : "orders", issue ? "处置记录" : "全部运单"), list.length)}
 ${isTrack ? "" : filter({}, issue ? "运单号、车牌或司机" : "运单号或客户")}
 <div class="list">${cards || empty(all.length ? "未找到匹配记录" : "当前队列已清空", link(all.length ? page : "overview", all.length ? "重置" : "返回总览", null, "text"))}</div>${slice.bar}</section>`;
  let task = "";
  if (isTrack) {
    const o = chosen;
    task = mapBlock(true) + (o ? `<section class="box wide-only tracking-info">
      ${head("运输动态 · " + o.id, badge(o.status))}
      <div class="inside">${o.issue ? exceptionDetail(o) : ""}${orderInfo(o)}${historyFor(o)}</div></section>` : "");
  } else if (chosen) {
    const o = chosen,
      compatible = eligible(o);
    task = `<section class="box inspect">${head((issue ? "异常处置 · " : "派车确认 · ") + id, btn("detail", "运单详情", "arrow-up-right", "text", id))}
   <div class="inside"><div class="shipment">${issue ? exceptionDetail(o) : ""}
   ${orderInfo(o)}${issue ? `<div class="actions">${btn("resolve", "记录处置结果", "check", "btn primary", id)}${btn("reassign", "改派车辆", "truck", "btn", id)}${link("tracking?id=" + id, "地图定位", "map-pin")}</div>` : ""}</div>
   ${
     issue
       ? `<div><h3>运输动态</h3>${historyFor(o)}</div>`
       : `<form data-operation="assign" data-id="${id}">${vehiclePick(o, compatible.some((v) => v.plate === arg("v")) ? arg("v") : "")}
     <div class="submit"><small>已排除占用、维保、休班与核载不足的车辆</small><button class="btn primary" ${compatible.length ? "" : "disabled"}>${ic("check")}确认派车</button></div></form>`
   }
   </div></section>`;
  } else task = empty("没有选中的运单");
  return `<div class="split ${isTrack ? "track" : ""}">${side}<div id="selection">${task}</div></div>`;
}
function resources() {
  const drivers = page === "drivers";
  const all = db.fleet.filter(
    (v) => match([v.driver, v.plate, v.phone], arg("q")) && (!arg("from") || v.home === arg("from")),
  );
  const states = ["空闲", "待发车", "运输中", "异常", "维保中", "休班"];
  const rows = all.filter((v) => !arg("s") || availability(v) === arg("s"));
  const headRow = drivers ? ["司机", "联系方式", "驾龄", "绑定车牌"] : ["车牌", "车型", "核载", "司机"];
  return `<section class="box">${tabsFor([["", "全部", all.length], ...states.map((s) => [s, s, all.filter((v) => availability(v) === s).length])])}
 ${filter({ from: ["全部驻车仓", sites] }, "司机或车牌")}
 ${pager(rows, (list) =>
   table(
     [...headRow, "驻车仓", "当前运单", "运力状态", "操作"],
     list.map((v) => {
       const o = job(v),
         status = availability(v);
       return `<tr><td>${btn("vehicle", drivers ? v.driver : v.plate, null, "ref", v.plate)}</td>
   ${drivers ? `<td>${v.phone}</td><td>${v.years} 年</td><td>${v.plate}</td>` : `<td>${vehicleTypes[v.max]}</td><td>${weight(v.max)}</td><td>${v.driver}</td>`}
   <td>${depot(v.home).name}</td><td>${o ? ref(o) : "—"}</td><td>${badge(status)}</td><td>
   ${o ? btn("detail", "任务详情", null, "text", o.id) : btn("vehicle", "管理", null, "text", v.plate)}</td></tr>`;
     }),
   ),
 )}</section>`;
}
function activity() {
  const rows = db.events.filter(
    (e) =>
      (!arg("action") || e.action === arg("action")) &&
      match([e.target, e.text, e.action, e.by], arg("q")),
  );
  downloadRows = [
    ["时间", "执行人", "操作", "对象", "变更内容"],
    ...rows.map((e) => [time(e.at), e.by, e.action, e.target, e.text]),
  ];
  const kinds = [...new Set(db.events.map((e) => e.action))].map((k) => [k, k]);
  return `<section class="box">${filter({ action: ["全部操作", kinds] }, "运单、车牌或执行人")}${pager(
    rows,
    (list) =>
      table(
        downloadRows[0],
        list.map(
          (e) =>
            `<tr><td>${time(e.at)}</td><td>${e.by}</td><td>${e.action}</td><td>${order(e.target) ? ref(order(e.target)) : btn("vehicle", e.target, null, "text", e.target)}</td><td class="wrap">${esc(e.text)}</td></tr>`,
        ),
      ),
  )}</section>`;
}
function orderExport(rows) {
  return [
    [
      "运单",
      "客户",
      "货物",
      "重量 kg",
      "发货仓",
      "到达仓",
      "车牌",
      "要求送达",
      "状态",
      "签收人",
      "回单",
    ],
    ...rows.map((o) => [
      o.id,
      o.client,
      o.goods,
      o.kg,
      depot(o.from).name,
      depot(o.to).name,
      o.plate,
      time(o.due),
      o.status,
      o.receiver || "",
      o.end ? (o.checked ? "已核验" : "未核验") : "",
    ]),
  ];
}

const dialog = $("#dialog");
function modal(title, content, { op = "", id = "", submit = "", drawer = false } = {}) {
  if (!dialog.open) lastFocus = document.activeElement;
  dialog.classList.toggle("drawer", drawer);
  dialog.innerHTML = `<div class="heading"><h2 id="dialog-title">${esc(title)}</h2>${square("close", "关闭", "x")}</div>
 <form data-operation="${op}" data-id="${esc(id)}"><div class="inside">${content}<div class="error" role="alert"></div></div>
 ${submit ? `<footer>${btn("close", "取消")}<button class="btn primary" type="submit">${submit}</button></footer>` : ""}</form>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function openOrder(o) {
  const actions = o.status === "已签收" && o.checked ? "" : orderAction(o);
  modal(
    "运单详情 · " + o.id,
    `<div class="between">${badge(o.status)}<span>${time(o.created)} 录入</span></div>
 ${orderInfo(o)}<div class="actions">${actions}${o.start && !o.end ? link("tracking?id=" + o.id, "在途追踪", "map-pin") : ""}
 ${o.status === "待发车" ? btn("reassign", "改派车辆", null, "btn", o.id) : o.status === "运输中" ? btn("report", "上报异常", "warning-circle", "btn", o.id) : ""}</div>
 <h3>运单动态</h3>${historyFor(o)}`,
    { drawer: true },
  );
}
function openVehicle(v) {
  const o = job(v),
    toggle = v.rest ? "恢复出勤" : "安排休班",
    maint = v.service ? "结束维保" : "登记维保";
  modal(
    "车辆与司机",
    `<div class="between"><h2>${v.plate}</h2>${badge(availability(v))}</div>
 ${info([
   ["车型", vehicleTypes[v.max]],
   ["核载", weight(v.max)],
   ["驻车仓", depot(v.home).name],
   ["司机", v.driver + " · 驾龄 " + v.years + " 年"],
   ["联络号码", v.phone],
   ["当班签收", ordersWith("已签收").filter((r) => r.plate === v.plate).length + " 单"],
 ])}
 <div class="actions">${
   o
     ? btn("detail", "查看当前运单 " + o.id, "package", "btn primary", o.id)
     : (v.service ? "" : btn("rest", toggle, "clock", "btn", v.plate)) +
       (v.rest ? "" : btn("service", maint, "wrench", "btn", v.plate))
 }</div>
 ${o ? "<p>当前有运输任务，完成或改派后可调整维保与出勤。</p>" : ""}`,
  );
}
function orderForm(id) {
  const [from, to] = id.split("-");
  modal(
    "新建运单",
    `<div class="form-grid">
 <label>客户名称<input autofocus name="client" placeholder="输入客户或公司名" required maxlength="32"></label>
 <label>货物名称<input name="goods" placeholder="如日用百货" required maxlength="24"></label>
 <label>发货仓<select name="from">${options(sites, from || "north")}</select></label>
 <label>到达仓<select name="to">${options(sites, to || "south")}</select></label>
 <label>重量（kg）<input name="kg" type="number" required min="1" max="9000" placeholder="1 至 9000"></label>
 <label>要求送达（当日）<input name="due" type="time" required value="17:30" min="${time(db.tick + 1)}"></label></div>
 <p>保存后进入待调度队列，可继续匹配本班可用车辆。</p>`,
    { op: "new", submit: "保存并前往派车" },
  );
}
function noteForm(key, o) {
  const cases = {
    start: [
      "确认发车",
      "车辆 " + o.plate + " · " + vehicle(o.plate).driver + "，发车后进入在途追踪。",
      "确认发车",
    ],
    sign: [
      "登记签收",
      "确认货物已送达 " + depot(o.to).name + "，提交后释放车辆并生成待核验回单。",
      "确认签收",
    ],
    verify: ["核验签收回单", "请核对签收信息，确认后标记为已核验。", "核验通过"],
    resolve: ["记录处置结果", "处理后恢复在途状态，保留异常经过。", "确认恢复运输"],
    reassign: [
      "改派车辆",
      "接驳车辆将接手运单。" + (o.issue === "车辆故障" ? "故障车辆自动转入维保。" : "原车将解除占用。"),
      "确认改派",
    ],
    report: ["上报运输异常", "异常将进入调度员的异常中心。", "提交异常"],
  };
  const [title, text, submit] = cases[key],
    note = ["resolve", "reassign", "report"].includes(key);
  modal(
    title + " · " + o.id,
    `<p>${text}</p>${key === "verify" ? orderInfo(o) : journey(o)}
 ${key === "report" ? `<label>异常类型<select name="issue">${options(Object.keys(issueIcons).map((k) => [k, k]))}</select></label>` : ""}
 ${key === "reassign" ? vehiclePick(o) : ""}
 ${note ? `<label>${key === "reassign" ? "改派原因" : key === "report" ? "异常说明" : "处置说明"}<textarea name="note" required maxlength="150" rows="3" placeholder="填写本次处理信息"></textarea></label>` : ""}
 ${key === "sign" ? '<label>签收人<input name="receiver" maxlength="20" autocomplete="off" required></label>' : ""}`,
    { op: key, id: o.id, submit: key === "reassign" && !eligible(o).length ? "" : submit },
  );
}
function search() {
  modal(
    "全局搜索",
    `<label class="find">${ic("magnifying-glass")}<input autofocus type="search" maxlength="60" id="search" placeholder="运单号、车牌、司机、客户或仓库" aria-label="全局搜索"></label><div id="matches"></div>`,
  );
  const update = () => {
    const q = $("#search").value,
      rows = db.orders.filter((o) => matchesOrder(o, q)).slice(0, 6);
    const vs = db.fleet.filter((v) => q && match([v.plate, v.driver], q)).slice(0, 2);
    $("#matches").innerHTML =
      vs
        .map((v) =>
          btn(
            "vehicle",
            v.plate + " · " + v.driver + " · " + availability(v),
            "truck",
            "result",
            v.plate,
          ),
        )
        .join("") +
        rows
          .map(
            (o) =>
              `<button type="button" class="result" data-act="detail" data-id="${o.id}">${ic("package")}<div>${o.id} · ${esc(o.client)}<small>${line(o)} · ${plateText(o)}</small></div>${badge(o.status)}</button>`,
          )
          .join("") || empty("没有相关记录");
  };
  $("#search").oninput = update;
  update();
}
function exportCsv() {
  const rows = page === "overview" ? orderExport(db.orders) : downloadRows;
  const safe = (v) =>
    '"' +
    String(v)
      .replace(/^[\s]*[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  const blob = new Blob(["\uFEFF", rows.map((row) => row.map(safe).join(",")).join("\r\n")], {
    type: "text/csv;charset=utf-8",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "行川-" + tabs[page][0] + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  notify("已导出 " + (rows.length - 1) + " 条记录");
}
function commit(action, id, note, target, values) {
  const saved = record(action, id, note);
  if (dialog.open) dialog.close();
  if (target) go(target, values);
  else render(false);
  notify(action + " · " + id + (saved ? "" : "（仅本次打开有效）"));
}
function apply(form) {
  const data = Object.fromEntries(new FormData(form)),
    key = form.dataset.operation;
  const id = form.dataset.id,
    o = order(id);
  function invalid(msg) {
    const el = form.querySelector(".error");
    if (el) el.textContent = msg;
    else notify(msg);
  }
  if (key === "reset") {
    db = initialData();
    dispatchRoutes.reset();
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    overviewId = "";
    dialog.close();
    go("overview");
    notify("已恢复初始演示数据");
    return;
  }
  if (key === "new") {
    if (!data.client.trim() || !data.goods.trim()) return invalid("请填写客户和货物名称。");
    if (data.from === data.to) return invalid("发货仓与到达仓不能相同。");
    if (!(stamp(data.due) > db.tick)) return invalid("送达时间应晚于当前演示时间。");
    const number = "XC0618" + (1001 + db.orders.length);
    db.orders.unshift({
      id: number,
      client: data.client.trim(),
      goods: data.goods.trim(),
      from: data.from,
      to: data.to,
      kg: Number(data.kg),
      due: stamp(data.due),
      status: "待调度",
      plate: "",
      created: db.tick,
      progress: 0,
    });
    commit("新建运单", number, data.client.trim(), "dispatch", { id: number });
    return;
  }
  if (!o) return;
  const note = data.note?.trim();
  if (data.note != null && !note) return invalid("请补充文字说明。");
  if (key === "assign" || key === "reassign") {
    const match = eligible(o).find((v) => v.plate === data.truck);
    if (!match) return invalid("请选择可用且符合核载条件的车辆。");
    const old = o.plate;
    if (old && o.issue === "车辆故障") vehicle(old).service = true;
    o.plate = match.plate;
    o.status = o.start ? "运输中" : "待发车";
    o.issue = null;
    o.note = null;
    delete o.delays;
    commit(
      old ? "改派车辆" : "派车",
      id,
      (old ? old + " → " : "") + o.plate + " · " + match.driver + (note ? " · " + note : ""),
      o.start ? "tracking" : "orders",
      o.start ? { id } : { s: "待发车", q: id },
    );
    return;
  }
  if (key === "start" && o.status === "待发车") {
    o.start = db.tick;
    o.status = "运输中";
    o.progress = 0;
    commit("发车", id, o.plate + " · " + depot(o.from).name, "tracking", { id });
  } else if (key === "sign" && o.status === "运输中") {
    if (!data.receiver.trim()) return invalid("请输入签收人。");
    o.status = "已签收";
    o.end = db.tick;
    o.progress = 100;
    o.receiver = data.receiver.trim();
    o.checked = false;
    commit("签收", id, o.receiver + " · " + depot(o.to).name, "receipts", { s: "未核验", q: id });
  } else if (key === "verify" && o.end && !o.checked) {
    o.checked = true;
    commit("回单核验", id, "核验通过", "receipts", { s: "已核验", q: id });
  } else if (key === "resolve" && o.issue) {
    const issue = o.issue;
    o.status = "运输中";
    o.issue = null;
    o.note = null;
    delete o.delays;
    commit("解除异常", id, issue + " · " + note, "exceptions");
  } else if (key === "report" && o.status === "运输中") {
    o.issue = data.issue;
    o.note = note;
    o.status = "异常";
    o.reported = db.tick;
    commit(o.issue, id, note, "exceptions", { id });
  }
}
function showMenu(open) {
  $("#veil").hidden = !open;
  document.body.classList.toggle("open", open);
  document.querySelector(".work").inert = open;
  if (open) $("#rail .brand button").focus();
}
let pageTrigger;
function turnPage(control, keyboard) {
  const { sheet, first } = control.closest("[data-sheet]").dataset;
  const resize = control.matches("select");
  if (control.matches("[aria-current], :disabled")) return;
  const target = resize ? Math.floor(Number(first) / Number(control.value)) + 1 : control.dataset.pageTo;
  pageTrigger = { sheet, keyboard, step: control.dataset.pageStep, resize };
  if (sheet === "shift") {
    const index = $(".shift-windows [aria-expanded=true]").dataset.window;
    const size = $("#shift-details [data-page-size]").value;
    drawWindow(Number(index), Number(target), Number(size));
    restorePage();
    return;
  }
  const values = Object.fromEntries(params);
  if (sheet === "jobs") {
    values.jobs = target;
    if (resize) values.jobSize = control.value;
  } else {
    values.p = target;
    if (resize) values.size = control.value;
    if (sheet === "cards") {
      const lane = $(".rt-lane[aria-current]").dataset;
      values.start = resize ? lane.routeFrom : "";
      values.end = resize ? lane.routeTo : "";
      if (!resize) values.jobs = "";
    }
    if (sheet === "queue") {
      values.id = resize ? $(".option[aria-current]").dataset.order : "";
      if (!resize) values.v = "";
    }
  }
  go(page, values);
}
function restorePage() {
  if (!pageTrigger) return;
  const { sheet, keyboard, step, resize } = pageTrigger;
  pageTrigger = null;
  const wrapper = $(`[data-sheet="${sheet}"]`);
  if (!wrapper) return;
  const button = resize ? "[data-page-size]" : `[data-page-step="${step}"]:enabled`;
  const target = wrapper.querySelector(button) || wrapper.querySelector("[aria-current=page]");
  target.focus({ preventScroll: true });
  if (keyboard) target.scrollIntoView({ block: "nearest" });
  else {
    const region = wrapper.closest(".rt-results, .box");
    if (sheet === "jobs") region.scrollTop = 0;
    if (region.getBoundingClientRect().top < 0) region.scrollIntoView({ block: "start" });
  }
}
function render(top = true) {
  orbitChartIntro.dispose();
  dispatchDepots.dispose();
  const previousFocus = document.activeElement;
  const reportLink = previousFocus?.closest("[data-key]");
  const drill = reportLink?.hasAttribute("data-drill");
  const refocusMap = previousFocus?.matches(".dm-truck:focus-visible");
  const refocusOption = previousFocus?.matches(".option:focus-visible");
  const navY = $("#rail nav")?.scrollTop || 0;
  detachMap?.();
  detachMap = null;
  const [slug, qs] = location.hash.slice(1).split("?");
  page = Object.hasOwn(tabs, slug) ? slug : "overview";
  params = new URLSearchParams(qs || "");
  if (dialog.open) dialog.close();
  showMenu(false);
  sidebar();
  $("#rail nav").scrollTop = navY;
  document.title = tabs[page][0] + " · 行川物流";
  const body = {
    overview,
    dispatch: queue,
    orders: ordersPage,
    tracking: queue,
    exceptions: queue,
    receipts: () => ordersPage(true),
    fleet: resources,
    drivers: resources,
    depots: depotPage,
    routes: dispatchRoutes.renderPage,
    reports,
    activity,
  }[page]();
  $("#main").dataset.view = page;
  $("#main").innerHTML = pageTitle() + body;
  const activeTab = $(".tabs [aria-current]");
  if (activeTab) {
    const bar = activeTab.parentElement;
    bar.scrollLeft = activeTab.offsetLeft - (bar.clientWidth - activeTab.offsetWidth) / 2;
  }
  mountMap();
  const list = $(".list"),
    selected = $('.option[aria-current="true"]');
  if (list && selected) {
    list.scrollTop = selected.offsetTop - (list.clientHeight - selected.offsetHeight) / 2;
    list.scrollLeft = selected.offsetLeft - 6;
  }
  if (refocusMap) $('.dm-truck[aria-pressed="true"]')?.focus({ preventScroll: true });
  if (refocusOption) selected?.focus({ preventScroll: true });
  if (top || lastRoute !== page) window.scrollTo(0, 0);
  if (page === "reports") dispatchReports.mount(reportLink?.dataset.key, drill);
  if (page === "depots") dispatchDepots.mount(previousFocus);
  if (page === "routes") dispatchRoutes.mount(previousFocus);
  if (page === "overview") shiftIntro();
  restorePage();
  lastRoute = page;
}
document.addEventListener("click", (e) => {
  const button = e.target.closest(".orbit-pager [data-page-to]");
  if (button) return turnPage(button, e.detail === 0);
  const a = e.target.closest("a");
  if (a && a.getAttribute("href") === "#main") {
    e.preventDefault();
    $("#main").focus();
    return;
  }
  if (a && a.hash) {
    if (!e.defaultPrevented && a.matches("[data-key], [data-depot-key], [data-rt-key]") && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      a.focus({preventScroll:true});
      if (a.hash === location.hash && a.hasAttribute("data-drill")) dispatchReports.showRecords();
    }
    if (dialog.open) dialog.close();
    showMenu(false);
    if (a.hash === location.hash) e.preventDefault();
  }
  if (e.target === $("#veil")) {
    showMenu(false);
    return;
  }
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const { act: key, id } = b.dataset;
  if (key === "menu") {
    if (matchMedia("(max-width:840px)").matches) showMenu(!document.body.classList.contains("open"));
    else document.body.classList.toggle("compact");
  } else if (key === "close") dialog.close();
  else if (key === "demo")
    modal(
      "演示设置",
      `<div class="message">本地模拟班次 · 6 月 18 日 14:30</div><p>仓库、车辆、客户与里程均为示例，地图用于说明线路。操作会记录在当前浏览器中。恢复示例会清除本模板的本地修改。</p><div class="actions"><a href="orbit.html?tool=templates" class="btn">组件参考</a>${btn("reset", "恢复初始数据", "arrow-counter-clockwise")}</div>`,
    );
  else if (key === "reset")
    modal("恢复初始数据", "仅重置本机的行川物流演示数据，已创建的演示运单及处置记录将被清除。", {
      op: "reset",
      submit: "确认恢复",
    });
  else if (key === "report-basis") dispatchReports.basis();
  else if (key === "report-row") dispatchReports.detail(id);
  else if (key === "export" || key === "report-download") exportCsv();
  else if (key === "search") search();
  else if (key === "coordinates") dispatchRoutes.coordinates();
  else if (key === "new") orderForm(id);
  else if (key === "detail") openOrder(order(id));
  else if (key === "vehicle") openVehicle(vehicle(id));
  else if (key === "service" || key === "rest") {
    const v = vehicle(id);
    if (job(v)) return;
    v[key] = !v[key];
    commit(
      key === "service" ? (v.service ? "登记维保" : "结束维保") : v.rest ? "司机休班" : "恢复出勤",
      id,
      v.driver + " · " + availability(v),
    );
  } else if (["reassign", "start", "sign", "resolve", "verify", "report"].includes(key))
    noteForm(key, order(id));
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.dataset.operation === "coordinates") dispatchRoutes.save(form);
  else if (form.id === "filters" && page === "routes") dispatchRoutes.filter(form);
  else if (form.id === "filters") go(page, { s: arg("s"), size: arg("size"), ...Object.fromEntries(new FormData(form)) });
  else if (form.dataset.operation) apply(form);
  else if ($("#search")) $("#matches button")?.click();
});
document.addEventListener("change", (e) => {
  if (e.target.matches(".orbit-pager [data-page-size]")) return turnPage(e.target, true);
  if (e.target.closest("#filters select")) e.target.form.requestSubmit();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#veil").hidden) {
    showMenu(false);
    $("#top button").focus();
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !dialog.open) {
    e.preventDefault();
    showMenu(false);
    search();
  }
});
dialog.addEventListener("close", () => {
  if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
});
matchMedia("(max-width:840px)").addEventListener("change", () => showMenu(false));
addEventListener("hashchange", () => render(location.hash.split("?")[0] !== "#" + lastRoute));
const collapse = matchMedia("(min-width:841px) and (max-width:1120px)");
const adaptRail = () => document.body.classList.toggle("compact", collapse.matches);
collapse.addEventListener("change", adaptRail);
adaptRail();
render();
