// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* Shared by the component gallery and individual offline workspaces. */\n.dc-skin {\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  pointer-events: none;\n  filter: drop-shadow(0 4px 6px color-mix(in srgb, var(--canvas) 8%, transparent));\n}\n.dc-skin::before,\n.dc-skin::after {\n  position: absolute;\n  content: \"\";\n  background: var(--dc-paper);\n  border-radius: var(--dc-radius);\n}\n.dc-skin::before {\n  inset: 0 var(--cut) 0 0;\n  border-top-right-radius: 0;\n}\n.dc-skin::after {\n  inset: 0 0 var(--cut) 0;\n  border-bottom-left-radius: 0;\n}\n.dc-skin i {\n  position: absolute;\n  right: calc(var(--cut) - 20px);\n  bottom: calc(var(--cut) - 20px);\n  width: 20px;\n  height: 20px;\n  background: radial-gradient(circle at 100% 100%, transparent 19.2px, var(--dc-paper) 20px);\n}\n.dc-entry {\n  position: absolute;\n  right: 0;\n  bottom: 0;\n  width: calc(var(--cut) - 8px);\n  aspect-ratio: 1;\n  justify-content: center;\n  border-radius: 50%;\n  background: var(--dc-flat);\n  box-shadow: var(--dc-lift);\n}\n.dsx-meter {\n  display: flex;\n  gap: 4px;\n  margin-top: 6px;\n}\n.dsx-meter i {\n  flex: 1;\n  height: 8px;\n  background: var(--line);\n  border-radius: 4px;\n}\n.dsx-meter i[data-free] {\n  background: var(--accent);\n}\n#card-gradient .dsx-face,\n.dsx-gradient {\n  background:\n    radial-gradient(\n      100% 140% at 96% 20%,\n      color-mix(in srgb, var(--chart-3) 35%, transparent),\n      transparent 80%\n    ),\n    radial-gradient(\n      85% 100% at 21% 115%,\n      color-mix(in srgb, var(--chart-2) 36%, transparent),\n      transparent 88%\n    ),\n    color-mix(in srgb, var(--accent) 6%, var(--surface));\n}\n/* Each pair uses the same selection and stays adjacent in reading order. */\n#jump-operations .kit-grid {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n@container surface (min-width:1040px) {\n  #jump-operations .kit-grid {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n    grid-template-rows: auto auto;\n    grid-auto-flow: column;\n  }\n}\n@container surface (max-width:685px) {\n  #jump-operations .kit-grid {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\n#jump-operations .kit-cell {\n  scroll-margin-top: 84px;\n}\n.ops-heading {\n  margin-block: -6px;\n}\n.ops-heading h3 {\n  display: flex;\n  align-items: center;\n  font-size: 15px;\n  gap: 9px;\n}\n.ops-heading h3 svg {\n  color: var(--muted);\n}\n.ops-heading button {\n  min-height: 34px;\n  padding: 6px 8px;\n  background: none;\n  border: 1px solid transparent;\n  box-shadow: none;\n  color: var(--orbit-secondary);\n  font-size: 12px;\n  gap: 5px;\n}\n.ops-heading button:is(:hover, :focus-visible) {\n  color: var(--accent);\n}\n@container surface (min-width:1040px) {\n  .ops-heading button svg {\n    transform: rotate(90deg);\n  }\n}\n@container surface (max-width:685px) {\n  .ops-heading button svg {\n    transform: rotate(90deg);\n  }\n}\n#jump-operations .kit-body {\n  justify-content: space-between;\n  gap: 14px;\n}\n#jump-operations .kit-body > .lib-between {\n  min-height: 36px;\n  flex-wrap: wrap;\n}\n#jump-operations .ops-choices {\n  display: grid;\n  gap: 6px;\n  flex: 1;\n}\n#jump-operations [data-action-row] {\n  background: var(--soft);\n  box-shadow: none;\n  gap: 10px;\n  border-radius: 10px;\n  padding: 9px 12px;\n}\n#jump-operations [data-action-row]:enabled:is(:hover, :focus-visible) {\n  background: var(--orbit-row-hover);\n  border-color: var(--orbit-control-hover);\n}\n#jump-operations [data-action-row][aria-pressed=\"true\"] {\n  background: var(--tint);\n  border-color: color-mix(in srgb, var(--accent) 45%, var(--line));\n  color: var(--accent);\n}\n#jump-operations [data-action-row]:disabled {\n  opacity: 1;\n  color: var(--muted);\n}\n#jump-operations [data-action-row]:enabled:active {\n  background: var(--subtle);\n}\n#jump-operations [data-action-row] b {\n  font-weight: 580;\n}\n.ops-kg {\n  font-size: 12px;\n  text-align: end;\n}\n.ops-kg i {\n  background: var(--line);\n  display: block;\n  border-radius: 4px;\n  min-width: 66px;\n  margin-top: 4px;\n}\n.ops-kg i:before {\n  content: \"\";\n  display: block;\n  background: var(--accent);\n  height: 4px;\n  border-radius: inherit;\n  width: var(--fill);\n  transition: width 0.2s;\n}\n[aria-pressed=\"false\"] .ops-kg i:before {\n  opacity: 0.55;\n}\n.ops-road {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 12px;\n  color: var(--muted);\n}\n.ops-road svg {\n  color: var(--accent);\n}\n.ops-road i {\n  position: relative;\n  flex: 1;\n  border-top: 1px dashed var(--chart-neutral-ink);\n  margin-inline: 6px;\n}\n.ops-road i:before {\n  position: absolute;\n  content: \"\";\n  border: 2px solid var(--accent);\n  border-radius: 50%;\n  width: 5px;\n  height: 5px;\n  top: -5px;\n  left: -4px;\n  background: var(--surface);\n}\n.ops-road i:last-child:before {\n  left: auto;\n  right: 0;\n}\n#ops-map a {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  min-height: 32px;\n  color: var(--accent);\n  text-underline-offset: 4px;\n  font-size: 12px;\n}\n.ops-map {\n  position: relative;\n  border: 1px solid var(--line);\n  border-radius: 12px;\n  min-height: 152px;\n  flex: 1;\n  background-color: var(--soft);\n  background-image:\n    radial-gradient(circle at 1px 1px, var(--line) 1px, transparent 1.5px),\n    radial-gradient(ellipse at bottom left, var(--tint), transparent 80%);\n  background-size:\n    13px 13px,\n    100% 100%;\n}\n.ops-map > svg {\n  width: 100%;\n  height: 100%;\n  position: absolute;\n  inset: 0;\n}\n.ops-direction {\n  position: absolute;\n  display: grid;\n  place-items: center;\n  color: var(--on-accent);\n  background: var(--accent);\n  width: 21px;\n  height: 21px;\n  border-radius: 50%;\n  pointer-events: none;\n}\n.ops-map line {\n  stroke: var(--chart-neutral);\n  stroke-width: 1.8;\n}\n.ops-map line.ops-selected {\n  stroke: var(--accent);\n  stroke-width: 3;\n  stroke-dasharray: 7 4;\n}\n.ops-map :is(button, span) {\n  display: flex;\n  align-items: center;\n  position: absolute;\n  transform: translate(-50%, -50%);\n  min-height: 36px;\n  padding: 6px 11px;\n  background: var(--surface);\n  font-size: 12px;\n  border-radius: 20px;\n  box-shadow: 0 3px 9px var(--kit-shade);\n}\n#ops-map .ops-map span {\n  color: var(--on-primary);\n  background: var(--primary);\n  font-weight: 600;\n}\n#ops-map .ops-map button[aria-pressed=\"true\"] {\n  color: var(--accent);\n  border-color: var(--accent);\n  box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 16%, transparent);\n}\n#ops-map button[data-reverse] svg {\n  transform: rotate(90deg);\n}\n@media (prefers-reduced-motion: no-preference) and (forced-colors: none) {\n  .ops-map line.ops-selected {\n    animation: ops-route 0.65s ease-out;\n  }\n  .ops-back .ops-map line.ops-selected {\n    animation-direction: reverse;\n  }\n  @keyframes ops-route {\n    from {\n      stroke-dashoffset: 33;\n    }\n  }\n}\n.ops-total {\n  display: flex;\n  align-items: baseline;\n  gap: 12px;\n  flex-wrap: wrap;\n}\n.ops-total strong {\n  font-size: clamp(25px, 9cqi, 34px);\n  line-height: 1.15;\n  letter-spacing: -0.04em;\n}\n.ops-bars {\n  display: grid;\n  grid-template-columns: repeat(6, minmax(0, 1fr));\n  flex: 1;\n}\n.ops-bars button {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 8px;\n  padding: 2px 1px;\n  background: none;\n  border: 1px solid transparent;\n  box-shadow: none;\n  color: var(--muted);\n  font-size: 12px;\n}\n.ops-bars button span {\n  flex: 1;\n  display: flex;\n  align-items: end;\n  justify-content: center;\n  width: 100%;\n  min-height: 100px;\n  background: repeating-linear-gradient(to top, var(--line) 0 1px, transparent 1px 33.33%);\n}\n.ops-bars i {\n  display: block;\n  height: var(--height);\n  width: 53%;\n  max-width: 50px;\n  background: var(--chart-neutral);\n  border-radius: 5px 5px 2px 2px;\n  transition: background-color 0.16s;\n}\n#ops-volume button[aria-pressed=\"true\"] {\n  color: var(--accent);\n  font-weight: 600;\n}\n.ops-bars [aria-pressed=\"true\"] i {\n  background: linear-gradient(\n    180deg,\n    var(--accent),\n    color-mix(in srgb, var(--accent) 65%, var(--surface))\n  );\n}\n#ops-capacity [data-action-row] span {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n}\n#ops-capacity [data-action-row] b {\n  font-size: 12px;\n  min-width: 4em;\n  text-align: end;\n}\n#ops-capacity [data-action-row]:enabled b {\n  color: var(--accent);\n}\n#ops-capacity [role=\"status\"] {\n  color: var(--orbit-secondary);\n}\n#ops-deadlines .dsx-meter {\n  margin: 0 6px;\n  flex: 1;\n  max-width: 128px;\n  --accent: var(--danger);\n}\n#ops-deadlines .dsx-meter i {\n  height: 6px;\n}\n#ops-deadlines [data-action-row]:nth-child(2) .dsx-meter {\n  --accent: var(--warning);\n}\n#ops-deadlines [data-action-row]:last-child .dsx-meter {\n  --accent: var(--chart-2);\n}\n#ops-deadlines [data-action-row] b {\n  min-width: 3em;\n  text-align: right;\n}\n.ops-ticket {\n  display: grid;\n  align-content: center;\n  gap: 9px;\n  padding: 16px;\n  border-radius: 12px;\n  flex: 1;\n  background: linear-gradient(115deg, var(--orbit-warn-bg), var(--soft));\n}\n.ops-ticket b {\n  font-size: clamp(15px, 5.1cqi, 22px);\n}\n.ops-ticket span {\n  font-size: 13px;\n  color: var(--warning-ink);\n}\n.ops-owned .ops-ticket {\n  background: linear-gradient(115deg, var(--orbit-good-bg), var(--soft));\n}\n.ops-owned .ops-ticket span {\n  color: var(--success-ink);\n}\n#ops-exceptions [data-claim] {\n  min-height: 40px;\n}\n@container kit-body (max-width:285px) {\n  #jump-operations [data-action-row] {\n    gap: 6px;\n    font-size: 12px;\n  }\n  .ops-bars button {\n    font-size: 11px;\n  }\n  #ops-capacity [data-action-row] svg {\n    display: none;\n  }\n  #ops-deadlines .dsx-meter {\n    margin-inline: 0;\n    flex: 0.6;\n  }\n  #ops-map .ops-map :is(button, span) {\n    padding-inline: 9px;\n  }\n}\n@media (forced-colors: active) {\n  #jump-operations [aria-pressed=\"true\"] {\n    outline: 2px solid Highlight;\n    outline-offset: -3px;\n  }\n  #jump-operations .ops-bars i,\n  #jump-operations .dsx-meter i[data-free] {\n    background: CanvasText;\n  }\n  #jump-operations .ops-map line {\n    stroke: CanvasText;\n  }\n}";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;


"use strict";
// Each pair shares one selection. Demo actions stay inside the pair and never write to dispatch.
const orbitOperationsKit = (() => {
  const props = typeof originalProps === "undefined" ? {} : originalProps;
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
    if (!station?.name || !peers.length || !sites.every(p => p.name && Number.isFinite(p.lat) && Number.isFinite(p.lng)))
      return empty("暂无可定位线路");
    const url = data ? "" : Scene.url("dispatch", "route-map");
    return (
      row(
        `<small>${data ? esc(data.label || "仓网") : "杭州仓网"} · 直线示意</small>`,
        `<a ${url?`href="${url}" target="_blank" rel="noopener"`:'href="#" data-open-map'}>打开线路地图 ${icon("ArrowUpRight", 14)}</a>`,
      ) +
      `<div class="ops-map" role="group" aria-label="选择对端仓">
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
  return orbitOperationsKit;
}
