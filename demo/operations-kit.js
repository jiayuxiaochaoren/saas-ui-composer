"use strict";
// Each pair shares one selection. Demo actions stay inside the pair and never write to dispatch.
const orbitOperationsKit = (() => {
  const item = (name, title, keywords, glyph, render) => ({
    id: "ops-" + name,
    title,
    keywords,
    icon: glyph,
    render,
  });
  const row = (left, right) => `<div class="lib-between">${left}${right}</div>`;
  const truck = Scene.icon("truck", 18, "duotone");
  const station = { name: "西湖", lng: 120.09, lat: 30.26 };
  // Local illustration with three peers. Keep the same scale when changing direction or destination.
  const peers = [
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
  const max = Math.max(...peers.flatMap((p) => p.kg.map(total)));
  const tonnes = (kg) => (kg / 1000).toFixed(1) + " t";
  function routes() {
    return (
      row(
        `<b>西湖转运仓</b>`,
        `<select id="ops-peer" aria-label="对端仓" aria-controls="ops-map">${peers.map((p, i) => `<option value="${i}">${p.name}仓</option>`).join("")}</select>`,
      ) +
      `<div class="ops-road"><i></i>${truck}<span></span><i></i></div>
      <div class="ops-choices">${[0, 1].map((i) => `<button type="button" data-action-row data-leg="${i}" aria-controls="ops-map"><b></b><span></span><span class="ops-kg"><span></span><i></i></span>${icon("ChevronRight", 14)}</button>`).join("")}</div>`
    );
  }
  const sites = [station, ...peers];
  const axis = (key, start, end) => {
    const values = sites.map((p) => p[key]);
    const min = Math.min(...values),
      span = Math.max(...values) - min;
    return (p) => (span ? start + ((end - start) * (p[key] - min)) / span : 50);
  };
  const x = axis("lng", 13, 87);
  const y = axis("lat", 84, 16);
  function map() {
    const url = Scene.url("dispatch", "route-map");
    return (
      row(
        `<small>杭州仓网 · 直线示意</small>`,
        `<a href="${url}" target="_blank" rel="noopener">${Scene.online ? "查看地图截图" : "打开线路地图"} ${icon("ArrowUpRight", 14)}</a>`,
      ) +
      `<div class="ops-map" role="group" aria-label="选择对端仓">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${peers.map((p) => `<line x1="${x(station)}" y1="${y(station)}" x2="${x(p)}" y2="${y(p)}" vector-effect="non-scaling-stroke"/>`).join("")}</svg>
        <i class="ops-direction" aria-hidden="true">${icon("ArrowRight", 14)}</i>
        <span style="left:${x(station)}%;top:${y(station)}%">西湖</span>
        ${peers.map((p, i) => `<button type="button" data-pin="${i}" aria-controls="ops-routes" style="left:${x(p)}%;top:${y(p)}%">${p.name}</button>`).join("")}
      </div>` +
      row(
        `<b role="status"></b>`,
        `<button type="button" data-reverse aria-controls="ops-routes">${icon("ArrowUpDown", 14)}反向</button>`,
      )
    );
  }
  function bindRoutes(root) {
    const select = root.querySelector("#ops-peer");
    const lines = root.querySelectorAll(".ops-map line");
    const pins = root.querySelectorAll("[data-pin]");
    const legs = root.querySelectorAll("[data-leg]");
    let inbound = false;
    function update() {
      const peer = peers[select.selectedIndex];
      const names = [station.name, peer.name];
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
      root.querySelector(".ops-road span").textContent = peer.km + " km";
      const label = root.querySelector("#ops-map [role=status]");
      label.textContent =
        legs[Number(inbound)].querySelector("b").textContent +
        " · " +
        peer.kg[Number(inbound)].length +
        " 单";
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
    select.onchange = update;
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
    root.querySelector("[data-reverse]").onclick = () => {
      inbound = !inbound;
      update();
    };
    update();
  }

  // Compare the largest indivisible shipment with individual free vehicles, never the fleet total.
  const slots = [[1200, 1100], [1400, 3350], [1250], [3200, 2100, 1100], [6100], [960, 1700]];
  const fleet = [
    { plate: "浙 A·7K268", limit: 2500, free: true },
    { plate: "浙 A·6B717", limit: 5000, free: true },
    { plate: "浙 A·3D621", limit: 9000, free: false },
  ];
  const hour = (index) => 15 + index + ":00";
  function volume() {
    const peak = Math.max(...slots.map(total));
    return (
      row("<b>拱墅分拨中心</b>", "<small>要求送达时段</small>") +
      `<div class="ops-total"><strong></strong><small></small></div>
      <div class="ops-bars" role="group" aria-label="按时段查看最大单票重量和可用车辆">${slots.map((orders, i) => `<button type="button" aria-label="${hour(i)} 至 ${hour(i + 1)}，${total(orders)} kg" aria-controls="ops-capacity" style="--height:${(100 * total(orders)) / peak}%"><span><i></i></span>${hour(i)}</button>`).join("")}</div>`
    );
  }
  function capacity() {
    return (
      row("<small>拱墅 · 最大单票</small>", "<b></b>") +
      `<div class="ops-choices">${fleet.map((v) => `<button type="button" data-action-row><span>${truck}${v.plate}</span><small>${tonnes(v.limit)}</small><b></b></button>`).join("")}</div>
      <small role="status"></small>`
    );
  }
  function bindCapacity(root) {
    const bars = root.querySelectorAll(".ops-bars button");
    const rows = root.querySelectorAll("#ops-capacity [data-action-row]");
    const status = root.querySelector("#ops-capacity [role=status]");
    let slot = 3;
    function show(i) {
      slot = i;
      const weight = Math.max(...slots[i]);
      bars.forEach((el, j) => el.setAttribute("aria-pressed", String(j === i)));
      root.querySelector(".ops-total strong").textContent = tonnes(total(slots[i]));
      root.querySelector(".ops-total small").textContent =
        hour(i) + "–" + hour(i + 1) + " · " + slots[i].length + " 单";
      root.querySelector("#ops-capacity .lib-between b").textContent =
        hour(i) + " · " + weight.toLocaleString("zh-CN") + " kg";
      let count = 0;
      rows.forEach((el, j) => {
        const v = fleet[j];
        el.disabled = !v.free || v.limit < weight;
        if (!el.disabled) count++;
        el.setAttribute("aria-pressed", "false");
        el.querySelector("b").textContent = !v.free ? "在途" : el.disabled ? "核载不足" : "预选";
      });
      status.textContent = count ? `${count} 辆可选 · 仅模拟配载` : "当前无匹配车辆，需调入运力";
    }
    bars.forEach(
      (el, i) =>
        (el.onclick = () => {
          show(i);
          orbitCue(root.querySelector(".ops-total"));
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
        }),
    );
    show(slot);
    orbitChartIntro.number("ops-volume", root.querySelector(".ops-total strong"));
    orbitChartIntro("ops-hours", root.querySelector(".ops-bars"), "rise", "i");
  }

  const now = 14 * 60 + 30;
  const windows = ["已逾期", "30 分钟内", "30 分钟后"];
  const tickets = [
    ["XC06181011", 14 * 60 + 16, "车辆故障", "钱塘 → 滨江", "安排接驳车辆"],
    ["XC06181038", 14 * 60 + 45, "线路拥堵", "西湖 → 钱塘", "复核收货时间"],
    ["XC06181012", 14 * 60 + 57, "定位中断", "拱墅 → 滨江", "联系司机确认位置"],
    ["XC06181017", 15 * 60 + 25, "装货延迟", "滨江 → 西湖", "核对月台排队情况"],
  ].map(([id, due, title, path, next]) => ({ id, due, title, path, next }));
  const groups = windows.map((_, i) =>
    tickets.filter((t) => (t.due < now ? 0 : t.due <= now + 30 ? 1 : 2) === i),
  );
  function deadlines() {
    return (
      row("<small>14:30 · 未接手异常</small>", "<b role='status'></b>") +
      `<div class="ops-choices">${windows.map((label, i) => `<button type="button" data-action-row aria-controls="ops-exceptions"><span>${label}</span><span class="dsx-meter" aria-hidden="true">${"<i></i>".repeat(Math.max(...groups.map((g) => g.length)))}</span><b></b>${icon("ChevronRight", 15)}</button>`).join("")}</div>`
    );
  }
  function exceptions() {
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
    const claimed = new Set();
    const rows = root.querySelectorAll("#ops-deadlines [data-action-row]");
    const panel = root.querySelector("#ops-exceptions");
    const next = panel.querySelector("[data-next]"),
      claim = panel.querySelector("[data-claim]");
    let group = 1,
      index = 0;
    function paint() {
      const list = groups[group],
        t = list[index],
        owned = claimed.has(t.id);
      root.querySelector("#ops-deadlines [role=status]").textContent =
        tickets.length - claimed.size + " 单";
      rows.forEach((row, i) => {
        const pending = groups[i].filter((o) => !claimed.has(o.id)).length;
        row.setAttribute("aria-pressed", String(group === i));
        row.querySelector("b").textContent = pending + " 单";
        row.querySelectorAll("i").forEach((el, n) => el.toggleAttribute("data-free", n < pending));
      });
      panel.querySelector(".lib-between small").textContent =
        windows[group] + " · 第 " + (index + 1) + " 单，共 " + list.length + " 单";
      next.disabled = list.length === 1;
      const time = Math.floor(t.due / 60) + ":" + String(t.due % 60).padStart(2, "0");
      panel.querySelector(".ops-ticket small").textContent = t.id + " · " + time + " 前送达";
      panel.querySelector(".ops-ticket b").textContent = t.title + " · " + t.path;
      panel.querySelector(".ops-ticket span").textContent =
        (owned ? "已接手" : "待接手") + " · " + t.next;
      claim.textContent = owned ? "撤销接手" : "接手处理";
      claim.classList.toggle("primary", !owned);
      panel.classList.toggle("ops-owned", owned);
    }
    rows.forEach(
      (el, i) =>
        (el.onclick = () => {
          group = i;
          index = 0;
          paint();
          orbitCue(panel.querySelector(".ops-ticket"));
        }),
    );
    next.onclick = () => {
      index = (index + 1) % groups[group].length;
      paint();
      orbitCue(panel.querySelector(".ops-ticket"));
    };
    claim.onclick = () => {
      const id = groups[group][index].id;
      if (claimed.has(id)) claimed.delete(id);
      else claimed.add(id);
      paint();
      orbitCue(root.querySelector("#ops-deadlines [role=status]"));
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
        const bar = document.createElement("div");
        bar.className = "lib-between ops-heading";
        heading.replaceWith(bar);
        bar.append(heading);
        const jump = document.createElement("button");
        jump.type = "button";
        jump.setAttribute("aria-controls", destination.id);
        jump.innerHTML = label + icon("ArrowRight", 14);
        jump.onclick = () => {
          destination.focus({ preventScroll: true });
          destination.scrollIntoView({ block: "nearest" });
        };
        bar.append(jump);
      }
    },
  };
})();
