// Station-level totals never change under a drill-down into individual waybills.
const dispatchDepots = (() => {
  const stages = ["异常", "待调度", "待发车", "运输中", "已签收"];
  const intervals = [
    ["10点前", "10:00 前", 0, 10],
    ["10–12", "10:00–12:00", 10, 12],
    ["12–14", "12:00–14:00", 12, 14],
    ["14–16", "14:00–16:00", 14, 16],
    ["16–18", "16:00–18:00", 16, 18],
    ["18点起", "18:00 起", 18, 24],
  ];
  const total = (rows) => rows.reduce((sum, o) => sum + o.kg, 0);
  function station(d) {
    const fleet = db.fleet.filter((v) => v.home === d.id);
    return {
      d,
      fleet,
      free: fleet.filter((v) => availability(v) === "空闲"),
      out: db.orders.filter((o) => o.from === d.id),
      in: db.orders.filter((o) => o.to === d.id),
    };
  }
  function control(key, values, cls, inside, current = false, extra = "") {
    return `<a class="${cls}" href="#${esc(href("depots", values))}" data-depot-key="${key}" aria-controls="${cls === "wh-site" ? "selection" : "wh-orders"}" ${current ? 'aria-current="true"' : ""} ${extra}>${inside}</a>`;
  }
  function picker(sites, selected) {
    const step = Math.max(1, Math.ceil(Math.max(...sites.map((t) => t.out.length)) / 12));
    return `<section class="box wh-picker">${head("选择站点", "", sites.length)}<nav class="wh-list" aria-label="选择仓库与站点">${sites
      .map(({ d, out, in: arrivals, free }) =>
        control(
          "site-" + d.id,
          { id: d.id },
          "wh-site",
          `<b>${d.name}${ic("caret-right", 15)}</b>
       <span>发 ${out.length} · 到 ${arrivals.length}<span>空闲 ${free.length} 辆</span></span>
       <span class="wh-slots" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="--fill:${Math.max(0, Math.min(1, out.length / step - i)) * 100}%"></i>`).join("")}</span>`,
          d.id === selected,
        ),
      )
      .join("")}</nav>
       <small>当班发货量 · 每格 ${step} 单</small></section>`;
  }

  // A decorative depot silhouette, not a diagram of occupied loading bays.
  function building() {
    return `<svg class="wh-art" aria-hidden="true" viewBox="0 0 240 180" fill="none">
      <defs>
        <linearGradient id="wh-roof" x2="1" y2=".6"><stop stop-color="currentColor" stop-opacity=".48"/><stop offset="1" stop-color="currentColor" stop-opacity=".09"/></linearGradient>
        <pattern id="wh-ground" width="36" height="18" patternUnits="userSpaceOnUse"><path d="M0 9 18 0 36 9 18 18Z" stroke="currentColor" stroke-width=".6" opacity=".32"/></pattern>
      </defs>
      <path fill="url(#wh-ground)" d="M0 126 115 64H240V180H0Z"/>
      <g stroke="currentColor" stroke-linejoin="round" stroke-width="1.25">
        <path d="m33 112 105-52 88 44-105 52Z" fill="var(--primary)" opacity=".65"/>
        <path d="m47 65 95-46 68 34-95 46Z" fill="var(--primary)"/><path d="m47 65 95-46 68 34-95 46Z" fill="url(#wh-roof)"/>
        <path d="M47 65v46l68 34V99ZM115 99l95-46v46l-95 46Z" fill="var(--primary)"/>
        <path d="M47 65v46l68 34V99Z" fill="currentColor" opacity=".18"/>
        <path d="M47 72l68 34 95-46M115 106v39"/>
        <path d="m58 60 68 34m-56-40 68 34M82 48l68 34M94 42l68 34M106 36l68 34M118 30l68 34M130 25l68 34" opacity=".42"/>
        <path d="m55 84 52 26v9L55 93Z" fill="currentColor" opacity=".44"/>
        <path d="M64 89v9m9-5v9m9-4v9m9-5v9m9-5v9" stroke="var(--primary)"/>
        ${[0, 1, 2]
          .map(
            (i) => `<g transform="translate(${28 * i} ${-13.6 * i})">
          <path d="M125 140v-27l18-9v27Z" fill="url(#wh-roof)"/>
          <path d="m125 119 18-9m-18 14 18-9m-18 14 18-9" opacity=".6"/>
          <path d="m122 112 22-11 5 2-22 11Z" fill="currentColor"/>
        </g>`,
          )
          .join("")}
        <path d="M34 129v13l14 7 14-7v-13l-14-7Z" fill="var(--primary)"/>
        <path d="m34 129 14 7 14-7-14-7Z" fill="currentColor" opacity=".6"/><path d="M48 136v13m-7-24 14 7v5"/>
      </g></svg>`;
  }
  function identity(d) {
    return `<section class="wh-card wh-id">${building()}<h2>${d.name}</h2>
      <span>${ic("map-pin", 15)}${d.address}</span>
      <div class="wh-facts"><span>${ic("user", 16)}主管 ${d.owner}</span><span>${ic("buildings", 16)}${d.docks} 个月台</span></div></section>`;
  }
  function trucks({ d, free, fleet }) {
    const cap = free.reduce((n, v) => n + v.max, 0);
    return `<a class="wh-card wh-free" href="#${esc(href("fleet", { from: d.id, s: "空闲" }))}" aria-label="查看${d.name}空闲车辆，共 ${free.length} 辆，合计核载 ${weight(cap)}">
      <span class="dc-skin" aria-hidden="true"><i></i></span>
      <strong>${ic("truck", 20)}空闲车辆</strong><span class="wh-value"><b>${free.length}</b> / ${fleet.length} 辆</span>
      <span class="dsx-meter" aria-hidden="true">${fleet.map((v, i) => (i < free.length ? "<i data-free></i>" : "<i></i>")).join("")}</span>
      <span class="wh-load">合计核载 ${weight(cap)}</span>
      <span class="dc-entry">${ic("arrow-up-right", 21)}</span></a>`;
  }
  function volume(rows, dir, base, active, periods) {
    const high = Math.max(...periods.map((b) => b.kg), 1);
    return `<section class="wh-card dsx-gradient wh-volume" aria-label="按要求送达时间筛选运单">
      <h3>${ic("package", 18)}${dir}总重</h3>
      <div class="wh-value"><b>${total(rows).toLocaleString("zh-CN")}</b> kg</div>
      <span class="wh-hint">按要求送达时间 · 点柱筛选</span>
      <div class="wh-bars">${periods
        .map(({ label, range, orders, kg }, i) => {
          const meta = `${range} · ${orders.length} 单 · ${weight(kg)}`;
          const mark = `<i style="--level:${kg / high}" data-kg="${kg ? kg.toLocaleString("zh-CN") : "—"}" ${kg === high ? "data-max" : ""}></i><span>${label}</span>`;
          const key = "time-" + i;
          return orders.length
            ? control(
                key,
                active === key ? base : { ...base, slot: i },
                "wh-bin",
                mark,
                active === key,
                `aria-label="${meta}" data-caption="${meta}"`,
              )
            : `<span class="wh-bin" aria-label="${meta}">${mark}</span>`;
        })
        .join("")}</div></section>`;
  }
  function roster({ fleet, d }) {
    return `<section class="box wh-fleet">${head("驻站车辆", more(href("fleet", { from: d.id })), fleet.length)}
      <div class="wh-stack">${fleet
        .map(
          (
            v,
          ) => `<button class="wh-truck" type="button" data-act="vehicle" data-id="${esc(v.plate)}">
      ${ic("truck", 18)}<b>${esc(v.plate)}</b><span>${esc(v.driver)}</span><span class="wh-limit">核载 ${weight(v.max)}</span>${badge(availability(v))}</button>`,
        )
        .join("")}</div></section>`;
  }
  function ranking(peers, inbound, base, active) {
    const high = Math.max(1, ...peers.map((p) => p.orders.length));
    return `<section class="box wh-ranks">${head(inbound ? "来自各仓" : "发往各仓", "<small>按单量</small>")}
       <div class="wh-stack">${peers
         .map(({ d, orders }) => {
           const key = "peer-" + d.id;
           const content = `<b>${d.short}</b><span><i style="width:${(100 * orders.length) / high}%"></i></span>${orders.length} 单${ic("caret-right", 14)}`;
           return orders.length
             ? control(
                 key,
                 active === key ? base : { ...base, peer: d.id },
                 "wh-peer",
                 content,
                 active === key,
               )
             : `<span class="wh-peer">${content}</span>`;
         })
         .join("")}</div></section>`;
  }
  function records(rows, inbound, base) {
    const dest = inbound ? "发货仓" : "到达仓",
      other = inbound ? "from" : "to";
    const draw = (list) => `<table aria-label="本站当班运单"><thead><tr>
        <th>客户 / 运单号</th><th>${dest}</th><th class="wh-goods">货物 / 重量</th>
        <th class="wh-driver">车辆 / 司机</th><th>要求送达</th><th>状态</th><th>操作</th>
      </tr></thead><tbody>${list
        .map(
          (o) => `<tr>
        <td><button class="wh-client" type="button" data-act="detail" data-id="${esc(o.id)}"><b>${esc(o.client)}</b><small>${esc(o.id)}</small></button></td>
        <td><span>${dest} </span>${depot(o[other]).short}</td>
        <td class="wh-goods">${esc(o.goods)}<small>${weight(o.kg)}</small></td>
        <td class="wh-driver">${esc(plateText(o))}<small>${esc(vehicle(o.plate)?.driver)}</small></td>
        <td><span>要求送达 </span>${time(o.due)}<small class="wh-time">${o.end ? time(o.end) + " 签收" : (db.tick > o.due ? "已超 " : "还剩 ") + Math.abs(o.due - db.tick) + " 分钟"}</small></td>
        <td>${badge(o.status)}</td><td>${orderAction(o)}</td>
       </tr>`,
        )
        .join("")}</tbody></table>`;
    if (!rows.length)
      return empty("暂无符合条件的运单", link(href("depots", base), "返回当班运单", null, "text"));
    return rows.length > 10 ? pager(rows, draw) : draw(rows);
  }
  function page() {
    const sites = depots.map(station),
      selected = sites.find((t) => t.d.id === arg("id")) || sites[0];
    const { d } = selected,
      inbound = arg("s") === "in",
      dir = inbound ? "到货" : "发货";
    const base = { id: d.id, s: inbound ? "in" : "" },
      rows = inbound ? selected.in : selected.out;
    const peers = depots
      .filter((t) => t !== d)
      .map((t) => ({ d: t, orders: rows.filter((o) => o[inbound ? "from" : "to"] === t.id) }))
      .sort((a, b) => b.orders.length - a.orders.length);
    const periods = intervals.map(([label, range, start, end]) => {
      const orders = rows.filter((o) => o.due >= start * 60 && o.due < end * 60);
      return { label, range, orders, kg: total(orders) };
    });
    const peer = peers.find((p) => p.d.id === arg("peer")),
      slot = periods.find((_, i) => String(i) === arg("slot"));
    const states = stages.map((state) => ({
      state,
      orders: rows.filter((o) => o.status === state),
    }));
    const status = states.find((t) => t.state === arg("status"));
    const active = peer
      ? "peer-" + peer.d.id
      : slot
        ? "time-" + arg("slot")
        : status
          ? "status-" + status.state
          : "";
    const detail = peer
      ? (inbound ? "来自" : "发往") + peer.d.short
      : slot
        ? "要求送达 " + slot.range
        : status?.state;
    const visible = [...(peer || slot || status || { orders: rows }).orders].sort(
      (a, b) => stages.indexOf(a.status) - stages.indexOf(b.status) || a.due - b.due,
    );
    const toggle = `<div class="wh-dir" role="group" aria-label="收发方向">
      ${control("out", { id: d.id }, "", "发货 " + selected.out.length, !inbound)}
      ${control("in", { id: d.id, s: "in" }, "", "到货 " + selected.in.length, inbound)}</div>`;
    const filters = active
      ? `<span class="wh-filter">${detail} · ${visible.length} 单</span>${control("clear", base, "text", "清除筛选" + ic("x", 14))}`
      : states
          .filter((t) => t.orders.length && t.state !== "已签收")
          .map(({ state, orders }) =>
            control(
              "status-" + state,
              { ...base, status: state },
              "wh-chip",
              `<i class="${statusClass[state]}"></i>${state} <b>${orders.length}</b>`,
            ),
          )
          .join("");
    const all = more(href("orders", { [inbound ? "to" : "from"]: d.id }), "全部" + dir + "运单");
    return `<div class="wh-board">${picker(sites, d.id)}<div id="selection" class="wh-detail">
      <div class="wh-top">${identity(d)}${volume(rows, dir, base, active, periods)}${trucks(selected)}</div>
      <div class="wh-body"><section class="box wh-orders" id="wh-orders" tabindex="-1">
        ${head(d.short + " · 当班运单", toggle)}
        <div class="wh-tools">${filters}${all}</div>
        ${records(visible, inbound, base)}
      </section><div class="wh-side">${roster(selected)}${ranking(peers, inbound, base, active)}</div></div>
    </div></div>`;
  }
  function revealSite(list) {
    if (list.scrollWidth <= list.clientWidth) return;
    const site = list.querySelector("[aria-current]");
    list.scrollLeft = site.offsetLeft - (list.clientWidth - site.offsetWidth) / 2;
  }
  const stationResize = new ResizeObserver(([entry]) => revealSite(entry.target));
  function mount(old) {
    const list = $(".wh-list");
    revealSite(list);
    stationResize.observe(list);
    const key = old?.dataset.depotKey;
    if (key) {
      const same = Array.from(document.querySelectorAll("[data-depot-key]")).find(
        (a) => a.dataset.depotKey === key,
      );
      const panel = $("#wh-orders");
      const drill = /^(peer-|time-|status-)/.test(key);
      const rect = panel.getBoundingClientRect();
      if (drill && (rect.top < 0 || rect.top > innerHeight * 0.62)) {
        panel.focus({ preventScroll: true });
        panel.scrollIntoView({ block: "start" });
      } else
        (same || $('[data-depot-key="clear"]') || $(".wh-dir [aria-current]")).focus({
          preventScroll: true,
        });
    }
    const caption = $(".wh-hint"),
      initial = caption.textContent;
    for (const el of document.querySelectorAll(".wh-bin[data-caption]")) {
      el.onfocus = el.onpointerenter = () => (caption.textContent = el.dataset.caption);
      el.onblur = el.onpointerleave = () => (caption.textContent = initial);
    }
    orbitChartIntro.number("depot-volume", $(".wh-volume b"), { roll: true });
    orbitChartIntro("depot-bars", $(".wh-bars"), "rise", "i");
  }
  return { page, mount, dispose: () => stationResize.disconnect() };
})();
function depotPage() {
  return dispatchDepots.page();
}
