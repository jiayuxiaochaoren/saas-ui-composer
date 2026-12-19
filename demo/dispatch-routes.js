// Cards and map are projections of the same filtered directions. A selection
// names both endpoints; it must remain stable when the ordering changes.
const dispatchRoutes = (() => {
  const stages = ["异常", "待调度", "待发车", "运输中", "已签收"];
  const size = 12;
  const byMap = () => arg("view") === "map";
  const fields = () => ({
    q: arg("q").trim(),
    from: arg("from"),
    to: arg("to"),
    s: arg("s"),
    view: byMap() ? "map" : "",
    basis: arg("basis") === "in" ? "in" : "",
  });
  const chosen = (route) => (route ? { start: route.from, end: route.to } : {});
  const url = (values) => "#" + esc(href("routes", values));
  const distance = (route) => (Number.isFinite(route.km) ? route.km + " km" : "里程待补");
  const short = (site) => esc(site.short || site.name);
  let current, plot, override, returnToEditor = false;

  function network() {
    const sites = new Map(
      depots.map((d, i) => [
        d.id,
        { ...d, index: i, ...(override && (override.get(d.id) || { lng: null, lat: null })) },
      ]),
    );
    const pairs = new Map();
    function direction(from, to) {
      const a = sites.get(from),
        b = sites.get(to);
      if (!a || !b || a === b) return;
      const start = Math.min(a.index, b.index),
        end = Math.max(a.index, b.index);
      const id = start + ":" + end;
      if (!pairs.has(id)) pairs.set(id, { id, start, end, lanes: [] });
      const pair = pairs.get(id);
      let lane = pair.lanes.find((r) => r.from === from);
      if (!lane) {
        lane = {
          a,
          b,
          from,
          to,
          km: kmTable[a.index]?.[b.index],
          orders: [],
          kg: 0,
          counts: {},
          priority: stages.length,
        };
        pair.lanes.push(lane);
      }
      return lane;
    }
    // A configured kilometer entry may have zero jobs. Don't create a fictitious
    // connection for every possible pair when extra sites are supplied.
    kmTable.forEach((row, i) =>
      row?.forEach((length, j) => {
        if (i !== j && Number.isFinite(length) && length > 0)
          direction(depots[i]?.id, depots[j]?.id);
      }),
    );
    for (const o of db.orders) {
      const r = direction(o.from, o.to);
      if (!r) continue;
      r.orders.push(o);
      r.kg += o.kg;
      r.counts[o.status] = (r.counts[o.status] || 0) + 1;
      r.priority = Math.min(r.priority, stages.indexOf(o.status));
    }
    const counts = { "": 0, 异常: 0, 待调度: 0, 待发车: 0 };
    const filter = Object.hasOwn(counts, arg("s")) ? arg("s") : "";
    const matches = [];
    // Keep one scale for the entire shift, including other pages and filtered directions.
    let maxKg = 0;
    for (const pair of pairs.values()) {
      pair.lanes.sort((a, b) => a.a.index - b.a.index);
      for (const r of pair.lanes) {
        maxKg = Math.max(maxKg, r.kg);
        if (!via(r) || !match([r.a.name, r.b.name, r.a.short, r.b.short], arg("q"))) continue;
        counts[""]++;
        for (const key of stages.slice(0, 3)) if (r.counts[key]) counts[key]++;
        r.visible = !filter || !!r.counts[filter];
      }
      const visible = pair.lanes
        .filter((l) => l.visible)
        .sort((a, b) => a.priority - b.priority || b.orders.length - a.orders.length);
      if (!visible.length) continue;
      pair.first = visible[0];
      pair.total = visible.reduce((n, r) => n + r.orders.length, 0);
      matches.push(pair);
    }
    matches.sort(
      (a, b) =>
        a.first.priority - b.first.priority ||
        b.total - a.total ||
        a.start - b.start ||
        a.end - b.end,
    );
    const all = matches.flatMap((p) => p.lanes.filter((r) => r.visible));
    const requested = matches.findIndex((p) =>
      p.lanes.some((r) => r.visible && r.from === arg("start") && r.to === arg("end")),
    );
    const pages = Math.ceil(matches.length / size);
    const p =
      requested >= 0
        ? Math.floor(requested / size)
        : Math.max(0, Math.min(pages - 1, (parseInt(arg("p"), 10) || 1) - 1));
    const pair = matches[requested >= 0 ? requested : p * size];
    const selected = requested >= 0 ? pair.lanes.find((r) => r.from === arg("start")) : pair?.first;
    return {
      all,
      counts,
      filter,
      selected,
      maxKg,
      reverse: pair?.lanes.find((r) => r !== selected),
      matches,
      p,
      pages,
    };
  }
  function title() {
    const links = [
      ["cards", "双向卡片", "cards"],
      ["map", "线路地图", "map-pin"],
    ]
      .map(
        ([id, label, icon]) =>
          `<a href="${url({ ...fields(), ...chosen(current.selected), view: id === "cards" ? "" : id })}" data-route-view="${id}" data-rt-key="${id}" aria-controls="rt-work" ${(id === "map") === byMap() ? 'aria-current="true"' : ""}>${ic(icon, 17)}${label}</a>`,
      )
      .join("");
    return `<div class="title rt-title"><div><h1>运输线路</h1><p>杭州城配中心 · 6 月 18 日白班<span class="tick">${time(db.tick)} 更新</span></p></div>
    <div class="rt-toggle" role="group" aria-label="线路视图">${links}</div></div>`;
  }
  function toolbar({ counts, filter, selected }) {
    const tabs = Object.entries(counts)
      .map(
        ([s, count]) =>
          `<a href="${url({ ...fields(), ...chosen(selected), s })}" data-rt-key="status-${s}" ${s === filter ? 'aria-current="true"' : ""} aria-label="${s ? "含" + s + "运单的方向" : "全部方向"} ${count}">${s || "全部方向"}<b>${count}</b></a>`,
      )
      .join("");
    const select = (name, label) =>
      `<select name="${name}" data-rt-key="${name}" aria-label="${label}">${options([["", "全部" + label], ...depots.map((d) => [d.id, d.name])], arg(name))}</select>`;
    return `<section class="rt-tools box"><div class="rt-filters" role="group" aria-label="按方向筛选">${tabs}</div>
      <form id="filters" class="rt-form">
      <label class="find"><input name="q" type="search" placeholder="搜索站点" maxlength="60" value="${esc(arg("q"))}" aria-label="发货仓或到达仓" data-rt-key="q"><button type="submit" aria-label="搜索站点" data-rt-key="search">${ic("magnifying-glass", 17)}</button></label>
      ${select("from", "发货仓")}${select("to", "到达仓")}
      <a class="text" data-rt-key="reset" href="${url({ view: fields().view })}">重置</a>
      </form></section>`;
  }
  function signals(r) {
    const states = stages.filter(
      (s) => r.counts[s] && (s !== "已签收" || r.orders.length === r.counts[s]),
    );
    if (states.indexOf(current.filter) > 1) states[1] = current.filter;
    if (!states.length) return "<small>暂无运单</small>";
    return states
      .slice(0, 2)
      .map(
        (s) =>
          `<span class="badge ${statusClass[s]}">${s === "待调度" ? "待派" : s}${r.orders.length > 1 ? " " + r.counts[s] : ""}</span>`,
      )
      .join("");
  }
  function pick(r, cls, content) {
    const active = r === current.selected;
    const key = "dir-" + r.a.index + "-" + r.b.index;
    const text = esc(
      r.a.name +
        " 至 " +
        r.b.name +
        "，" +
        r.orders.length +
        " 单，" +
        weight(r.kg) +
        "，" +
        stages
          .filter((s) => r.counts[s])
          .map((s) => s + " " + r.counts[s])
          .join("，"),
    );
    return `<a class="${cls}" data-rt-key="${key}" href="${url({ ...fields(), ...chosen(r) })}" data-route-from="${esc(r.from)}" data-route-to="${esc(r.to)}" aria-controls="rt-detail" ${active ? 'aria-current="true"' : ""} aria-label="${text}">${content}</a>`;
  }
  function card(pair) {
    const first = pair.lanes[0];
    const local = pair.lanes.includes(current.selected);
    const rows = pair.lanes
      .map((r) => {
        const path = `<span class="rt-name"><span>${short(r.a)}</span>${ic("arrow-right", 15)}<span>${short(r.b)}</span></span>`;
        if (!r.visible)
          return `<span class="rt-lane rt-off">${path}<small>不在筛选范围</small></span>`;
        return pick(
          r,
          "rt-lane",
          `${path}<span class="rt-load"><b>${r.orders.length}</b> 单</span><span class="rt-kg" title="当班单向货量最高 ${weight(current.maxKg)}">${weight(r.kg)}<i aria-hidden="true" style="--load:${r.kg / (current.maxKg || 1)}"></i></span>
      <span class="rt-tags">${signals(r)}</span>${ic(r === current.selected ? "check-circle" : "caret-right", 16)}`,
        );
      })
      .join("");
    return `<article class="box rt-card${local ? " rt-active" : ""}">
      <h2><span>${short(first.a)}</span><i></i><small>${ic("truck", 16)}${distance(first)}</small><i></i><span>${short(first.b)}</span></h2>
      <div class="rt-legs">${rows}</div></article>`;
  }
  function cards({ matches, p, pages, all }) {
    const next = (page, label) =>
      `<a class="btn" data-rt-key="pager" href="${url({ ...fields(), p: page + 1 })}">${label}</a>`;
    return `<div><div class="rt-cards">${matches
      .slice(p * size, (p + 1) * size)
      .map(card)
      .join("")}</div>
    <div class="rt-pager"><span>${matches.length} 组线路 · ${all.length} 个方向</span>
    ${pages > 1 ? `<div>${p ? next(p - 1, "上一页") : ""}${p + 1} / ${pages}${p + 1 < pages ? next(p + 1, "下一页") : ""}</div>` : ""}</div></div>`;
  }

  function mapView({ all, selected }) {
    const inbound = fields().basis === "in";
    const hubKey = inbound ? "b" : "a",
      peerKey = inbound ? "a" : "b";
    const hub = selected[hubKey];
    const hubs = new Map();
    for (const r of all) if (!hubs.has(r[hubKey].id)) hubs.set(r[hubKey].id, r);
    const peers = all
      .filter((r) => r[hubKey] === hub)
      .map((r) => ({ site: r[peerKey], count: r.orders.length, r }));
    const kind = RoutePlot.mode(hub, peers);
    plot = {
      hub,
      inbound,
      peers,
      selected: selected[peerKey].id,
      onPick(id) {
        const { r } = peers.find((p) => p.site.id === id);
        if (r === selected) return revealDetail();
        go("routes", { ...fields(), ...chosen(r) });
      },
    };
    const group = [
      ["", "按发货仓"],
      ["in", "按到达仓"],
    ]
      .map(
        ([basis, label]) =>
          `<a href="${url({ ...fields(), ...chosen(selected), basis })}" data-rt-key="basis-${basis}" ${fields().basis === basis ? 'aria-current="true"' : ""}>${label}</a>`,
      )
      .join("");
    const tiles = peers
      .map(({ site, count, r }) =>
        pick(
          r,
          "rt-peer",
          `<b>${short(site)}</b><strong>${count} 单</strong><span class="rt-peer-meta"><small>${distance(r)}</small><span class="rt-tags">${signals(r)}</span></span>`,
        ),
      )
      .join("");
    const label =
      kind === "schematic"
        ? "杭州仓网示意图"
        : kind === "coordinates"
          ? "站点坐标 · 直线示意"
          : "站点坐标待补";
    return `<section class="rt-atlas box">
      <div class="rt-map-bar"><div class="rt-toggle" role="group" aria-label="地图中心仓">${group}</div>
      <select id="rt-hub" data-rt-key="hub" aria-label="${inbound ? "中心到达仓" : "中心发货仓"}">${options(
        [...hubs.values()].map((r) => [r[hubKey].id, r[hubKey].name]),
        hub.id,
      )}</select>
      ${btn("coordinates", "站点坐标", "map-pin", "text")}</div>
      <div class="rt-plot"></div>
      <div class="rt-peer-head"><h2>${inbound ? "选择发货仓" : "选择到达仓"}<span class="number">${peers.length}</span></h2><small>${label}</small></div>
      <div class="rt-peers">${tiles}</div></section>`;
  }
  function jobRow(o) {
    const status = o.status === "已签收";
    const info = `<div class="rt-job-title"><button class="rt-client" data-act="detail" data-id="${esc(o.id)}"><b>${esc(o.client)}</b><small>${esc(o.id)}</small></button>${badge(o.status)}</div>
       <p>${esc(o.goods)} · ${weight(o.kg)}</p>
       ${o.issue ? `<div class="rt-alert"><b>${ic("warning-circle", 16)}${esc(o.issue)}</b>${esc(o.note)}</div>` : ""}
       <div class="rt-job-foot"><span>${ic("clock", 15)}${status ? time(o.end) + " 已签收" : time(o.due) + " 前送达"}</span>${orderAction(o)}</div>`;
    return `<div class="rt-job">${info}</div>`;
  }
  function detail({ selected: r, reverse }) {
    const orders = r.orders
      .slice()
      .sort((a, b) => stages.indexOf(a.status) - stages.indexOf(b.status) || a.due - b.due);
    const stats = [
      ["当班运单", orders.length, "单"],
      ["总重量", r.kg.toLocaleString("zh-CN"), "kg"],
      ["已签收", r.counts["已签收"] || 0, "单"],
    ];
    const meters = stages
      .filter((s) => r.counts[s])
      .map((s) => `<i class="${statusClass[s]}" style="flex:${r.counts[s]}"></i>`)
      .join("");
    const flip = reverse?.visible
      ? `<a data-rt-key="reverse" href="${url({ ...fields(), ...chosen(reverse) })}">${ic("arrows-down-up", 15)}查看反向</a>`
      : reverse
        ? "<span>反向不在筛选内</span>"
        : "";
    return `<section class="rt-detail box" id="rt-detail" data-from="${esc(r.from)}" data-to="${esc(r.to)}" aria-label="所选方向的运单" tabindex="-1">
     <button class="rt-back text" type="button">${ic("arrow-left", 15)}返回所选线路</button>
     <div class="rt-hero">
       <div class="between"><span>当前方向 · ${distance(r)}</span>${flip}</div>
       <h2><span>${short(r.a)}</span><span class="rt-road">${ic("truck", 24)}${ic("arrow-right", 17)}</span><span>${short(r.b)}</span></h2>
       <div class="between"><span>${esc(r.a.name)}</span><span>${esc(r.b.name)}</span></div>
     </div>
     <div class="rt-stat">${stats.map(([s, n, u]) => `<div><small>${s}</small><b>${n}</b> ${u}</div>`).join("")}</div>
     ${
       meters
         ? `<div class="rt-meter" role="img" aria-label="${stages
             .filter((s) => r.counts[s])
             .map((s) => s + " " + r.counts[s] + " 单")
             .join("，")}">${meters}</div>`
         : ""
     }
     ${
       orders.length
         ? `${head(ic("package", 18) + "关联运单", more(href("orders", { from: r.from, to: r.to }), "查看全部"))}
       <div class="rt-jobs">${orders.map(jobRow).join("")}</div>`
         : empty("该方向当班暂无运单", btn("new", "新建运单", "plus", "btn", r.from + "-" + r.to))
     }
    </section>`;
  }
  function renderPage() {
    current = network();
    plot = null;
    if (!current.selected)
      return (
        toolbar(current) +
        `<section class="box">${empty("没有匹配的线路", link(href("routes", { view: fields().view }), "清除筛选", null, "text"))}</section>`
      );
    return (
      toolbar(current) +
      `<div class="rt-work" id="rt-work" data-mode="${byMap() ? "map" : "cards"}" data-pairs="${current.matches.length}">${byMap() ? mapView(current) : cards(current)}${detail(current)}</div>`
    );
  }

  function revealDetail() {
    const panel = $("#rt-detail");
    if (!panel) return;
    if (getComputedStyle($(".rt-back")).display !== "none") {
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ block: "start" });
    } else if (panel.getBoundingClientRect().top > innerHeight - 100)
      panel.scrollIntoView({ block: "start" });
  }
  function coordinates() {
    const items = depots
      .map((d, i) => {
        const source = override?.get(d.id) || (!override ? d : null);
        return `<div><b>${esc(d.name)}</b>${["lng", "lat"].map((key, k) => `<input aria-label="${esc(d.name)}${k ? "纬度" : "经度"}" type="number" step="any" min="-${k ? 90 : 180}" max="${k ? 90 : 180}" name="${key + i}" placeholder="${k ? "纬度" : "经度"}" value="${esc(source?.[key])}">`).join("")}</div>`;
      })
      .join("");
    modal(
      "站点坐标",
      `<p>使用同一坐标系的十进制度数。仅在本页临时预览站点和直线方向，刷新后恢复。原有里程仍为模拟数据。</p>
    <div class="rt-editor"><div><small>站点</small><small>经度</small><small>纬度</small></div>${items}</div>
    <button class="text" type="button" id="rt-restore">恢复默认地图</button>`,
      { op: "coordinates", submit: "预览坐标" },
    );
    $("#rt-restore").onclick = () => setCoords(null);
  }
  function setCoords(next) {
    override = next;
    dialog.close();
    render(false);
    $('.rt-map-bar [data-act="coordinates"]').focus({ preventScroll: true });
  }
  function save(form) {
    const data = new FormData(form),
      next = new Map();
    for (const [i, d] of depots.entries()) {
      const lng = data.get("lng" + i),
        lat = data.get("lat" + i);
      if (!lng && !lat) continue;
      if (!lat || !lng) {
        form.querySelector(".error").textContent = d.name + " 需要同时填写经度和纬度";
        form.elements[(lng ? "lat" : "lng") + i].focus();
        return;
      }
      next.set(d.id, { lng: Number(lng), lat: Number(lat) });
    }
    if (next.size < 2)
      return (form.querySelector(".error").textContent = "请至少填写两个站点的经纬度。");
    const complete = (r) => next.has(r.from) && next.has(r.to);
    if (!complete(current.selected)) {
      const alternative = current.all.find(complete);
      if (!alternative)
        return (form.querySelector(".error").textContent =
          "当前筛选下没有坐标完整的线路。请补全同一线路的两个站点，或先清除筛选。");
      override = next;
      returnToEditor = true;
      dialog.close();
      go("routes", { ...fields(), ...chosen(alternative) });
      notify("已定位到 " + alternative.a.name + " → " + alternative.b.name);
      return;
    }
    setCoords(next);
  }
  function filter(form) {
    const dest = {
      ...fields(),
      ...chosen(current.selected),
      ...Object.fromEntries(new FormData(form)),
    };
    go("routes", dest);
  }
  function mount(old) {
    const key = old?.dataset.rtKey,
      pin = old?.dataset.routePin;
    if (plot) {
      detachMap = RoutePlot.mount($(".rt-plot"), plot);

      $("#rt-hub").onchange = (e) => {
        const r = current.all.find((d) => d[plot.inbound ? "to" : "from"] === e.target.value);
        if (r) go("routes", { ...fields(), ...chosen(r) });
      };
    }
    const active = $("[data-route-from][aria-current]");
    if (plot && active) {
      const list = $(".rt-peers");
      list.scrollTop = active.offsetTop - (list.clientHeight - active.offsetHeight) / 2;
    }
    if (active) {
      $(".rt-back").onclick = () => {
        active.focus({ preventScroll: true });
        active.scrollIntoView({ block: "center" });
      };
      active.onclick = (e) => {
        if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
        e.preventDefault();
        revealDetail();
      };
    }
    const focus = pin
      ? Array.from(document.querySelectorAll("[data-route-pin]")).find(
          (n) => n.dataset.routePin === pin,
        )
      : key
        ? Array.from(document.querySelectorAll("[data-rt-key]")).find(
            (n) => n.dataset.rtKey === key,
          )
        : null;
    if (returnToEditor) {
      returnToEditor = false;
      $('.rt-map-bar [data-act="coordinates"]')?.focus({ preventScroll: true });
      return;
    }
    focus?.focus({ preventScroll: true });
    if (!current.selected) return;
    if (key === "pager") {
      active.focus({ preventScroll: true });
      $(".rt-work").scrollIntoView({ block: "start" });
    } else if (pin || key?.startsWith("dir-")) revealDetail();
    else if (key === "cards" || (key === "reverse" && !byMap())) {
      const rect = active.getBoundingClientRect();
      if (rect.bottom > innerHeight || rect.top < 0) active.scrollIntoView({ block: "center" });
    }
  }
  return {
    renderPage,
    title,
    mount,
    filter,
    coordinates,
    save,
    reset() {
      override = null;
    },
  };
})();
