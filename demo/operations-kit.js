"use strict";
// Each pair shares one selection. Demo actions stay inside the pair and never write to dispatch.
const orbitOperationsKit = (() => {
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  if (Object.hasOwn(props,"content")) return portablePanel(props, operations);
  // The host supplies the quantities in its actual unit. No conversion to
  // tonnes, dispatch time windows, vehicle selection or implicit claim action.
  function operations(id,c,rows,{text,key,amount,attrs,note,requireField}) {
    const unit=c.unit==null?"":" "+text(c.unit);
    const header=r=>'<span>'+text(r.label)+'</span>';
    const arrow=icon("ChevronRight",15);
    const choices=html=>'<div class="ops-choices">'+html+'</div>';
    if(id==="ops-routes")return choices(rows.map(r=>{
      requireField(key(r.from)&&key(r.to),"需要可见的起点和终点");
      return '<button '+attrs(r)+' data-action-row class="ops-link"><b>'+text(r.label)+
        '</b><span class="ops-road">'+text(r.from)+'<i></i>'+icon("ArrowRight",16)+'<i></i>'+text(r.to)+'</span></button>';
    }).join(""));
    if(id==="ops-volume") {
      requireField(rows.every(r=>amount(r.value)), "读数必须为非负数");
      const peak=rows.reduce((n,r)=>Math.max(n,r.value),0)||1;
      const current=rows.find(r=>r.id===props.selected) || rows.at(-1);
      const columns=rows.map(r=>
        '<button '+attrs(r)+' style="--height:'+r.value/peak*100+'%" aria-label="'+
        text(r.label)+' · '+r.value+unit+'"><b>'+r.value+'</b><span><i></i></span><small>'+
        text(r.label)+'</small></button>').join("");
      return '<div class="ops-total"><strong>'+current.value+unit+'</strong><small>'+text(current.label)+
        '</small></div><div class="ops-range"><div class="ops-bars" style="--slots:'+rows.length+'">'+columns+'</div></div>';
    }
    if(id==="ops-capacity") return choices(rows.map(r=>{
      requireField(amount(r.used)&&amount(r.capacity)&&r.capacity>0&&r.used<=r.capacity, "用量须处于有效量程");
      return '<button '+attrs(r)+' data-action-row>'+header(r)+'<small>'+r.used+' / '+r.capacity+unit+
        '</small><b>'+Math.round(r.used/r.capacity*100)+'%</b></button>';
    }).join(""));
    if(id==="ops-deadlines"){
      requireField(rows.every(r=>Number.isSafeInteger(r.count)&&r.count>=0),"需要非负整数计数");
      const max=rows.reduce((n,r)=>Math.max(n,r.count),0)||1;
      // A fixed meter costs the same for ten records and ten million.
      return choices(rows.map(r=>'<button '+attrs(r)+' data-action-row>'+header(r)+
        '<span class="dsx-meter" aria-hidden="true"><i style="--portion:'+r.count/max*100+'%"></i></span><b>'+
        r.count+unit+'</b>'+arrow+'</button>').join(""));
    }
    if(id==="ops-exceptions") return choices(rows.map(r=>{
      requireField(key(r.stage),"异常列表需提供状态");
      return '<button '+attrs(r)+' class="ops-ticket"><small>'+text(r.stage)+'</small><b>'+
        text(r.label)+'</b>'+(note(r)?'<span>'+note(r)+'</span>':"")+'</button>';
    }).join(""));
    throw TypeError("此原件需要实际站点或线路数据");
  }
  const data = props.data;
  const emit = (type, payload) => {
    if (typeof originalEmit === "function") originalEmit(type, payload);
  };
  const mass = value => Number.isFinite(value) && value >= 0;
  const measures = list => Array.isArray(list) && list.every(mass);
  const empty = reason => `<small role="status">${reason}</small>`;
  const item = (name, title, keywords, glyph, render) => ({
    id: "ops-" + name,
    title,
    keywords,
    icon: glyph,
    render,
  });
  const row = (left, right) => `<div class="lib-between">${left}${right}</div>`;
  const truck = Scene.icon("truck", 18, "duotone");
  const station = data ? data.station : { name: "西湖", lng: 120.09, lat: 30.26 };
  // Local illustration with three peers. Keep the same scale when changing direction or destination.
  const peers = data ? Array.isArray(data.peers) ? data.peers.filter(Boolean) : [] : [
    {
      name: "钱塘",
      lng: 120.41,
      lat: 30.29,
      km: 46,
      kg: [
        [3450, 2470],
        [1600, 4600, 5000, 6000],
      ],
    },
    {
      name: "拱墅",
      lng: 120.21,
      lat: 30.37,
      km: 16,
      kg: [
        [6700, 1700],
        [4850, 4429],
      ],
    },
    { name: "萧山", lng: 120.35, lat: 30.13, km: 32, kg: [[4600], [1140, 5100]] },
  ];
  const total = (a) => a.reduce((n, kg) => n + kg, 0);
  const hasRoutes = station?.name && peers.length && peers.every(p => p.name &&
    p.kg?.length === 2 && measures(p.kg[0]) && measures(p.kg[1]));
  const max = hasRoutes ? Math.max(...peers.flatMap((p) => p.kg.map(total))) || 1 : 1;
  const tonnes = (kg) => (kg / 1000).toFixed(1) + " t";
  function routes() {
    if (!hasRoutes) return empty("暂无双向线路数据");
    return (
      row(
        `<b>${esc(station.title || station.name+"转运仓")}</b>`,
        `<select id="ops-peer" aria-label="对端仓" aria-controls="ops-map">${peers.map((p, i) => `<option value="${i}">${esc(p.title || p.name+"仓")}</option>`).join("")}</select>`,
      ) +
      `<div class="ops-road"><i></i>${truck}<span></span><i></i></div>
      <div class="ops-choices">${[0, 1].map((i) => `<button type="button" data-action-row data-leg="${i}" aria-controls="ops-map"><b></b><span></span><span class="ops-kg"><span></span><i></i></span>${icon("ChevronRight", 14)}</button>`).join("")}</div>`
    );
  }
  const sites = [station, ...peers].filter(Boolean);
  const axis = (key, start, end) => {
    const values = sites.map((p) => p[key]).filter(Number.isFinite);
    const min = Math.min(...values),
      span = Math.max(...values) - min;
    return (p) => (span ? start + ((end - start) * (p[key] - min)) / span : 50);
  };
  const x = axis("lng", 13, 87);
  const y = axis("lat", 84, 16);
  function map() {
    if (data && (new Set(peers.map(p=>String(p.id ?? p.name))).size!==peers.length || sites.some(p=>!p || Math.abs(p.lat)>90 || Math.abs(p.lng)>180))) throw TypeError("需要唯一站点及有效经纬度");
    if (!station?.name || !peers.length || !sites.every(p => p.name && Number.isFinite(p.lat) && Number.isFinite(p.lng)))
      return empty("暂无可定位线路");
    const url = data ? "" : Scene.url("dispatch", "route-map");
    return (
      row(
        `<small>${data ? esc(data.label || "站点分布") : "杭州仓网"} · 直线示意</small>`,
        `<a ${url?`href="${url}" target="_blank" rel="noopener"`:'href="#" data-open-map'}>打开线路地图 ${icon("ArrowUpRight", 14)}</a>`,
      ) +
      `<div class="ops-map" role="group" aria-label="${data ? "选择目标站点" : "选择对端仓"}">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${peers.map((p) => `<line x1="${x(station)}" y1="${y(station)}" x2="${x(p)}" y2="${y(p)}" vector-effect="non-scaling-stroke"/>`).join("")}</svg>
        <i class="ops-direction" aria-hidden="true">${icon("ArrowRight", 14)}</i>
        <span style="left:${x(station)}%;top:${y(station)}%">${esc(station.name)}</span>
        ${peers.map((p, i) => `<button type="button" data-pin="${i}" aria-controls="ops-routes" style="left:${x(p)}%;top:${y(p)}%">${esc(p.name)}</button>`).join("")}
      </div>` +
      row(
        `<b role="status"></b>`,
        `<button type="button" data-reverse aria-controls="ops-routes">${icon("ArrowUpDown", 14)}反向</button>`,
      )
    );
  }
  function bindRoutes(root) {
    const select = root.querySelector("#ops-peer") || {};
    const lines = root.querySelectorAll(".ops-map line");
    const pins = root.querySelectorAll("[data-pin]");
    const legs = root.querySelectorAll("[data-leg]");
    if (!pins.length && !legs.length) return;
    const open = root.querySelector("[data-open-map]");
    if (open) open.onclick = event => {
      event.preventDefault();
      event.stopPropagation();
      const peer = peers[select.selectedIndex];
      emit("open",{id:peer.id ?? peer.name, inbound, target:"ops-map"});
    };
    select.selectedIndex = Math.max(0, peers.findIndex(p=>(p.id ?? p.name)===props.selected));
    let inbound = props.inbound === true;
    function update(initial = false) {
      const peer = peers[select.selectedIndex];
      const names = [station.name, peer.name];
      if (!initial) emit("select",{id:peer.id ?? peer.name, inbound});
      pins.forEach((pin, i) => {
        const active = select.selectedIndex === i;
        pin.setAttribute("aria-pressed", String(active));
        lines[i].classList.toggle("ops-selected", active);
      });
      legs.forEach((button, i) => {
        const kg = total(peer.kg[i]);
        button.setAttribute("aria-pressed", String(i === Number(inbound)));
        button.querySelector("b").textContent = names[i] + " → " + names[1 - i];
        button.querySelector("span").textContent = peer.kg[i].length + " 单";
        button.querySelector(".ops-kg span").textContent = kg.toLocaleString("zh-CN") + " kg";
        button.querySelector("i").style.setProperty("--fill", (100 * kg) / max + "%");
      });
      if (legs.length) root.querySelector(".ops-road span").textContent = mass(peer.km) ? peer.km + " km" : "—";
      if (!pins.length) return;
      const label = root.querySelector("#ops-map [role=status]");
      label.textContent = (inbound ? names.reverse() : names).join(" → ") +
        (peer.kg?.[Number(inbound)] ? " · "+peer.kg[Number(inbound)].length+" 单" : "");
      label.closest("article").classList.toggle("ops-back", inbound);
      const arrow = root.querySelector(".ops-direction");
      arrow.style.left = (x(station) + x(peer)) / 2 + "%";
      arrow.style.top = (y(station) + y(peer)) / 2 + "%";
      const angle = Math.atan2(
        (y(peer) - y(station)) * arrow.parentNode.clientHeight,
        (x(peer) - x(station)) * arrow.parentNode.clientWidth,
      );
      arrow.style.transform =
        "translate(-50%, -50%) rotate(" + (angle + (inbound ? Math.PI : 0)) + "rad)";
      orbitCue(label);
    }
    select.onchange = () => update();
    legs.forEach(
      (el, i) =>
        (el.onclick = () => {
          inbound = !!i;
          update();
        }),
    );
    pins.forEach(
      (el, i) =>
        (el.onclick = () => {
          select.selectedIndex = i;
          update();
        }),
    );
    const reverse = root.querySelector("[data-reverse]");
    if (reverse) reverse.onclick = () => {
      inbound = !inbound;
      update();
    };
    update(true);
  }

  // Compare the largest indivisible shipment with individual free vehicles, never the fleet total.
  const slots = data ? Array.isArray(data.slots) ? data.slots : [] : [[1200, 1100], [1400, 3350], [1250], [3200, 2100, 1100], [6100], [960, 1700]];
  const fleet = data ? Array.isArray(data.fleet) ? data.fleet : [] : [
    { plate: "浙 A·7K268", limit: 2500, free: true },
    { plate: "浙 A·6B717", limit: 5000, free: true },
    { plate: "浙 A·3D621", limit: 9000, free: false },
  ];
  const hour = (index) => ((Number.isInteger(data?.startHour) ? data.startHour : 15) + index) % 24 + ":00";
  const hasSlots = slots.length && slots.every(measures);
  function volume() {
    if (!hasSlots) return empty("暂无时段货量");
    const peak = Math.max(...slots.map(total)) || 1;
    return (
      row(`<b>${data?esc(data.label||"分时货量"):"拱墅分拨中心"}</b>`, "<small>要求送达时段</small>") +
      `<div class="ops-total"><strong></strong><small></small></div>
      <div class="ops-bars" role="group" aria-label="按时段查看最大单票重量和可用车辆">${slots.map((orders, i) => `<button type="button" aria-label="${hour(i)} 至 ${hour(i + 1)}，${total(orders)} kg" aria-controls="ops-capacity" style="--height:${(100 * total(orders)) / peak}%"><span><i></i></span>${hour(i)}</button>`).join("")}</div>`
    );
  }
  function capacity() {
    if (!hasSlots || !fleet.length || !fleet.every(v=>v?.plate && mass(v.limit))) return empty("暂无可核对的运力数据");
    return (
      row(`<small>${data?esc(data.label||"当前时段"):"拱墅"} · 最大单票</small>`, "<b></b>") +
      `<div class="ops-choices">${fleet.map((v) => `<button type="button" data-action-row><span>${truck}${esc(v.plate)}</span><small>${tonnes(v.limit)}</small><b></b></button>`).join("")}</div>
      <small role="status"></small>`
    );
  }
  function bindCapacity(root) {
    const bars = root.querySelectorAll(".ops-bars button");
    const rows = root.querySelectorAll("#ops-capacity [data-action-row]");
    const status = root.querySelector("#ops-capacity [role=status]");
    if (!bars.length && !rows.length) return;
    let slot = Number.isInteger(props.slot) && slots[props.slot] ? props.slot : data ? 0 : 3;
    function show(i) {
      slot = i;
      const weight = Math.max(0,...slots[i]);
      bars.forEach((el, j) => el.setAttribute("aria-pressed", String(j === i)));
      if (bars.length) {
        root.querySelector(".ops-total strong").textContent = tonnes(total(slots[i]));
        root.querySelector(".ops-total small").textContent =
          hour(i) + "–" + hour(i + 1) + " · " + slots[i].length + " 单";
      }
      if (!rows.length) return;
      root.querySelector("#ops-capacity .lib-between b").textContent =
        hour(i) + " · " + weight.toLocaleString("zh-CN") + " kg";
      let count = 0;
      rows.forEach((el, j) => {
        const v = fleet[j];
        el.disabled = !v.free || v.limit < weight || !slots[i].length;
        if (!el.disabled) count++;
        el.setAttribute("aria-pressed", "false");
        el.querySelector("b").textContent = !v.free ? "在途" : !slots[i].length ? "无货物" : el.disabled ? "核载不足" : "预选";
      });
      status.textContent = !slots[i].length ? "本时段暂无货物" : count ? `${count} 辆可选 · ${data?"尚未派车":"仅模拟配载"}` : "当前无匹配车辆，需调入运力";
    }
    bars.forEach(
      (el, i) =>
        (el.onclick = () => {
          show(i);
          orbitCue(root.querySelector(".ops-total"));
          emit("select",{slot});
        }),
    );
    rows.forEach(
      (el, i) =>
        (el.onclick = () => {
          const clear = el.getAttribute("aria-pressed") === "true";
          show(slot);
          if (!clear) {
            el.setAttribute("aria-pressed", "true");
            el.querySelector("b").textContent = "取消";
            status.textContent = "已预选 " + fleet[i].plate + " · 尚未派车";
          }
          orbitCue(status);
          emit("select",{slot,id:clear ? null : fleet[i].id ?? fleet[i].plate});
        }),
    );
    show(slot);
    if (!bars.length) return;
    orbitChartIntro.number("ops-volume", root.querySelector(".ops-total strong"));
    orbitChartIntro("ops-hours", root.querySelector(".ops-bars"), "rise", "i");
  }

  const now = data ? data.now : 14 * 60 + 30;
  const time = n => Math.floor(n/60)+":"+String(n%60).padStart(2,"0");
  const windows = ["已逾期", "30 分钟内", "30 分钟后"];
  const tickets = data ? Number.isFinite(now) && Array.isArray(data.tickets) ? data.tickets.filter(t=>t?.id!=null && Number.isFinite(t.due)) : [] : [
    ["XC06181011", 14 * 60 + 16, "车辆故障", "钱塘 → 滨江", "安排接驳车辆"],
    ["XC06181038", 14 * 60 + 45, "线路拥堵", "西湖 → 钱塘", "复核收货时间"],
    ["XC06181012", 14 * 60 + 57, "定位中断", "拱墅 → 滨江", "联系司机确认位置"],
    ["XC06181017", 15 * 60 + 25, "装货延迟", "滨江 → 西湖", "核对月台排队情况"],
  ].map(([id, due, title, path, next]) => ({ id, due, title, path, next }));
  const groups = windows.map((_, i) =>
    tickets.filter((t) => (t.due < now ? 0 : t.due <= now + 30 ? 1 : 2) === i),
  );
  function deadlines() {
    if (!tickets.length) return empty("暂无异常记录");
    return (
      row(`<small>${time(now)} · 未接手异常</small>`, "<b role='status'></b>") +
      `<div class="ops-choices">${windows.map((label, i) => `<button type="button" data-action-row aria-controls="ops-exceptions"><span>${label}</span><span class="dsx-meter" aria-hidden="true">${"<i></i>".repeat(Math.max(...groups.map((g) => g.length)))}</span><b></b>${icon("ChevronRight", 15)}</button>`).join("")}</div>`
    );
  }
  function exceptions() {
    if (!tickets.length) return empty("暂无异常记录");
    return (
      row(
        `<small></small>`,
        `<button type="button" data-next>下一单 ${icon("ArrowRight", 14)}</button>`,
      ) +
      `<div class="ops-ticket"><small></small><b></b><span></span></div>
       <button type="button" class="primary" data-claim aria-controls="ops-deadlines"></button>`
    );
  }
  function bindTickets(root) {
    if (!tickets.length) return;
    const claimed = new Set(tickets.filter(t=>t.claimed).map(t=>t.id));
    const rows = root.querySelectorAll("#ops-deadlines [data-action-row]");
    const panel = root.querySelector("#ops-exceptions");
    const next = panel?.querySelector("[data-next]"),
      claim = panel?.querySelector("[data-claim]");
    if (!panel && !rows.length) return;
    const selectedGroup=groups.findIndex(list=>list.some(t=>t.id===props.selected));
    let group = selectedGroup>=0 ? selectedGroup : data ? groups.findIndex(list=>list.length) : 1,
      index = Math.max(0,groups[group].findIndex(t=>t.id===props.selected));
    function paint() {
      const list = groups[group],
        t = list[index],
        owned = claimed.has(t.id);
      if (rows.length) root.querySelector("#ops-deadlines [role=status]").textContent =
        tickets.length - claimed.size + " 单";
      rows.forEach((row, i) => {
        const pending = groups[i].filter((o) => !claimed.has(o.id)).length;
        row.disabled = !groups[i].length;
        row.setAttribute("aria-pressed", String(group === i));
        row.querySelector("b").textContent = pending + " 单";
        row.querySelectorAll("i").forEach((el, n) => el.toggleAttribute("data-free", n < pending));
      });
      if (!panel) return;
      panel.querySelector(".lib-between small").textContent =
        windows[group] + " · 第 " + (index + 1) + " 单，共 " + list.length + " 单";
      next.disabled = list.length === 1;
      const time = Math.floor(t.due / 60) + ":" + String(t.due % 60).padStart(2, "0");
      panel.querySelector(".ops-ticket small").textContent = t.id + " · " + time + " 前送达";
      panel.querySelector(".ops-ticket b").textContent = t.title + " · " + t.path;
      panel.querySelector(".ops-ticket span").textContent =
        (owned ? "已接手" : "待接手") + " · " + t.next;
      claim.textContent = owned ? "撤销接手" : "接手处理";
      claim.disabled=!!props.readOnly;
      claim.classList.toggle("primary", !owned);
      panel.classList.toggle("ops-owned", owned);
    }
    rows.forEach(
      (el, i) =>
        (el.onclick = () => {
          group = i;
          index = 0;
          paint();
          if (panel) orbitCue(panel.querySelector(".ops-ticket"));
          emit("select",{group,id:groups[group][index].id});
        }),
    );
    if (next) next.onclick = () => {
      index = (index + 1) % groups[group].length;
      paint();
      orbitCue(panel.querySelector(".ops-ticket"));
      emit("select",{group,id:groups[group][index].id});
    };
    if (claim) claim.onclick = () => {
      const id = groups[group][index].id;
      if (data) return emit("request",{id,action:claimed.has(id)?"release":"claim"});
      if (claimed.has(id)) claimed.delete(id);
      else claimed.add(id);
      paint();
      if (rows.length) orbitCue(root.querySelector("#ops-deadlines [role=status]"));
    };
    paint();
  }

  return {
    items: [
      item(
        "routes",
        "双向线路卡",
        "往返 运输线路 双向卡片 重量 去程 回程 配载",
        "ArrowUpDown",
        routes,
      ),
      item("map", "线路地图", "仓网 运输线路 位置 经纬度 站点 流向 地图联动", "MapPin", map),
      item(
        "volume",
        "分时货量",
        "分时段 到货 仓网 站点 吞吐 送达 货量柱状图",
        "ChartColumn",
        volume,
      ),
      item(
        "capacity",
        "可用运力",
        "空闲运力 核载 重量 站点 驻站 车辆匹配 派车",
        "Package",
        capacity,
      ),
      item(
        "deadlines",
        "时限分组",
        "送达时限 逾期 任务 队列 风险 截止时间",
        "CalendarClock",
        deadlines,
      ),
      item(
        "exceptions",
        "异常处置",
        "异常 处理 接手 撤销 工单 运单 反馈",
        "CircleAlert",
        exceptions,
      ),
    ],
    bind(root) {
      bindRoutes(root);
      bindCapacity(root);
      bindTickets(root);
      // Make each relationship discoverable before interaction and reachable on narrow screens.
      for (const [source, target, label] of [
        ["routes", "map", "查看地图"],
        ["volume", "capacity", "匹配运力"],
        ["deadlines", "exceptions", "查看异常"],
      ]) {
        const heading = root.querySelector("#ops-" + source + " h3");
        const destination = root.querySelector("#ops-" + target);
        if (!heading || (!destination && typeof originalEmit!=="function")) continue;
        const bar = document.createElement("div");
        bar.className = "lib-between ops-heading";
        heading.replaceWith(bar);
        bar.append(heading);
        const jump = document.createElement("button");
        jump.type = "button";
        if (destination) jump.setAttribute("aria-controls", destination.id);
        jump.innerHTML = label + icon("ArrowRight", 14);
        jump.onclick = () => {
          if (!destination) return emit("open",{target:"ops-"+target});
          destination.focus({ preventScroll: true });
          destination.scrollIntoView({ block: "nearest" });
        };
        bar.append(jump);
      }
      return () => root.querySelectorAll("button, a, select").forEach(el => { el.onclick = el.onchange = null; });
    },
  };
})();
