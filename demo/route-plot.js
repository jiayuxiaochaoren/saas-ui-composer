// Direction map. A real position is only displayed on the coordinate grid.
// The local street drawing is reserved for the fixture's five known anchors.
globalThis.RoutePlot = (() => {
  const map = DispatchMap.schematic;
  let instance = 0;
  function located({ lng, lat }) {
    return (
      Number.isFinite(lng) && Math.abs(lng) <= 180 && Number.isFinite(lat) && Math.abs(lat) <= 90
    );
  }
  function mode(hub, peers) {
    if (!hub) return "unavailable";
    if ([hub, ...peers.map((p) => p.site)].some((d) => "lng" in d || "lat" in d))
      return located(hub) && peers.some((p) => located(p.site)) ? "coordinates" : "unavailable";
    return Object.hasOwn(map.anchors, hub.id) &&
      peers.some((p) => Object.hasOwn(map.anchors, p.site.id))
      ? "schematic"
      : "unavailable";
  }

  // Local equirectangular projection, fitted without independently stretching x/y.
  function position(site, origin) {
    const dx = ((site.lng - origin.lng + 540) % 360) - 180;
    return [dx * Math.cos((origin.lat * Math.PI) / 180), origin.lat - site.lat];
  }

  function mount(el, { hub, peers, inbound, selected, onPick }) {
    const kind = mode(hub, peers),
      fixture = kind === "schematic";
    const canPlot = (d) => (fixture ? Object.hasOwn(map.anchors, d.id) : located(d));
    const current = peers.find((p) => p.site.id === selected);
    if (kind === "unavailable" || !current || !canPlot(current.site)) {
      el.innerHTML =
        '<div class="rt-unmapped">' +
        ic("map-pin", 26) +
        "<b>所选线路缺少有效坐标</b><span>可从列表查看站点和运单</span></div>";
      return () => {};
    }
    const id = "line-map-" + ++instance;
    const candidates = peers
      .filter((p) => p !== current && canPlot(p.site))
      .sort((a, b) => b.count - a.count);
    const points = [{ site: hub }, current, ...candidates].map((p) => ({
      ...p,
      xy: fixture ? map.anchors[p.site.id] : position(p.site, hub),
    }));
    const path = (site) => {
      const [a, b] = inbound ? [site.id, hub.id] : [hub.id, site.id];
      return fixture ? map.route(a, b) : "";
    };
    el.innerHTML = `<div class="dm-map rt-geo" data-plot-mode="${kind}" role="group" aria-label="${fixture ? "杭州仓网示意图" : "站点坐标与直线方向示意图"}">
      <svg class="dm-plan" aria-hidden="true" preserveAspectRatio="none">${fixture ? map.background(id) : ""}
        <g class="dm-routes" fill="none" stroke-linejoin="round" stroke-linecap="round"></g>
      </svg>
      <svg class="rt-connectors" aria-hidden="true"></svg>
      <span class="rt-bearing" aria-hidden="true">${ic("arrow-right", 16)}</span>
      <div class="rt-key"><span>选中线路</span><span>其他线路</span></div>
      <button type="button" class="rt-fit">${map.icon("fit")}<span>聚焦本线</span></button></div>`;
    const box = el.firstElementChild,
      svg = box.querySelector(".dm-plan"),
      roads = box.querySelector(".dm-routes"),
      leaders = box.querySelector(".rt-connectors"),
      arrow = box.querySelector(".rt-bearing"),
      fit = box.querySelector(".rt-fit"),
      legend = box.querySelector(".rt-key");
    let focused = false;
    // Keep a bounded number of DOM labels. Outside the selected pair, display
    // different coordinates first even when many depots share one address.
    const occupied = new Set();
    const markers = points
      .filter(({ xy }, i) => {
        const key = xy.join(",");
        if (i > 1 && occupied.has(key)) return false;
        occupied.add(key);
        return true;
      })
      .slice(0, 40)
      .map(({ site, count, xy }, i) => {
        const pin = document.createElement(i ? "button" : "span");
        pin.className = "rt-pin";
        const role = (i ? !inbound : inbound) ? "到达仓" : "发货仓";
        pin.title = [role, site.name, i ? count + " 单" : ""].join(" ").trim();
        pin.setAttribute("aria-label", pin.title);
        if (i) {
          pin.type = "button";
          pin.dataset.routePin = site.id;
          pin.setAttribute("aria-pressed", String(i === 1));
          pin.onclick = () => {
            pin.focus({ preventScroll: true });
            onPick(site.id);
          };
        }
        pin.innerHTML = (i ? ic("map-pin", 16) : map.icon("store")) + "<b></b><span></span>";
        pin.querySelector("b").textContent = site.short || site.name;
        pin.querySelector("span").textContent = i ? count + " 单" : role;
        box.append(pin);
        return { pin, xy, trace: path(site) };
      });

    const words = fixture
      ? map.names.map(([x, y, name, kind]) => {
          const label = document.createElement("span");
          label.className = "dm-place " + (kind ? "dm-" + kind : "");
          label.textContent = name;
          label.setAttribute("aria-hidden", "true");
          box.append(label);
          return { x, y, label };
        })
      : [];

    function draw() {
      const w = box.clientWidth,
        h = box.clientHeight;
      if (!w || !h) return;
      const rects = [];
      const free = (x, y, width, height) =>
        x - width / 2 >= 7 &&
        x + width / 2 <= w - 7 &&
        y - height / 2 >= 7 &&
        y + height / 2 <= h - 55 &&
        rects.every(
          (r) =>
            Math.abs(x - r.x) > (width + r.width) / 2 + 7 ||
            Math.abs(y - r.y) > (height + r.height) / 2 + 7,
        );
      function place(node, x, y, width, height) {
        node.style.left = x + "px";
        node.style.top = y + "px";
        node.style.visibility = "visible";
        rects.push({ x, y, width, height });
      }
      const sx = w / map.width,
        sy = h / map.height;
      let project = ([x, y]) => [x * sx, y * sy];
      svg.setAttribute("viewBox", fixture ? `0 0 ${map.width} ${map.height}` : `0 0 ${w} ${h}`);
      if (focused || !fixture) {
        const target = focused ? points.slice(0, 2) : points;
        const xs = target.map((p) => p.xy[0]),
          ys = target.map((p) => p.xy[1]);
        const left = Math.min(...xs),
          right = Math.max(...xs),
          top = Math.min(...ys),
          bottom = Math.max(...ys);
        const cx = (left + right) / 2,
          cy = (top + bottom) / 2;
        const scale = Math.min(
          (w - 150) / Math.max(right - left, 1e-9),
          (h - 132) / Math.max(bottom - top, 1e-9),
        );
        if (fixture) {
          const zoom = Math.max(
            1,
            Math.min(2.6, (w - 150) / (sx * (right - left)), (h - 128) / (sy * (bottom - top))),
          );
          const vw = map.width / zoom,
            vh = map.height / zoom;
          const x0 = Math.max(0, Math.min(map.width - vw, cx - vw / 2)),
            y0 = Math.max(0, Math.min(map.height - vh, cy - vh * 0.45));
          svg.setAttribute("viewBox", `${x0} ${y0} ${vw} ${vh}`);
          project = ([x, y]) => [(x - x0) * sx * zoom, (y - y0) * sy * zoom];
        } else project = ([x, y]) => [w / 2 + (x - cx) * scale, (h - 48) / 2 + (y - cy) * scale];
      }
      const sizes = markers.map(({ pin }) => [pin.offsetWidth, pin.offsetHeight]);
      const [hx, hy] = project(points[0].xy);
      const point = (p) => (fixture ? project([p.x, p.y]) : [p.x, p.y]);
      function drawSelected(chosen) {
        roads.innerHTML = `<path d="" stroke="var(--rt-muted)" stroke-width="3"/>
        <path d="${chosen}" stroke="var(--surface)" stroke-width="9"/>
        <path d="${chosen}" stroke="var(--primary)" stroke-width="5.5"/>
        <path d="${chosen}" class="rt-trace" stroke="var(--on-primary)" stroke-width="1.6" stroke-dasharray="7 16"/>`;
        arrow.style.visibility = "hidden";
        const active = roads.lastElementChild,
          length = active.getTotalLength();
        for (const fraction of [0.5, 0.42, 0.58, 0.34, 0.66, 0.25, 0.75]) {
          if (length < 1) break;
          const at = length * fraction,
            p = active.getPointAtLength(at),
            q = active.getPointAtLength(at + Math.min(3, length / 8));
          const [x, y] = point(p),
            [a, b] = point(q);
          if (!free(x, y, 26, 26)) continue;
          place(arrow, x, y, 26, 26);
          arrow.firstChild.style.rotate = Math.atan2(b - y, a - x) + "rad";
          break;
        }
      }
      let lines = "",
        stems = "",
        visible = 0;
      markers.forEach(({ pin, xy, trace }, i) => {
        const [x, y] = project(xy),
          [pw, ph] = sizes[i];
        pin.style.visibility = "hidden";
        if (i > 1 && focused) return;
        const px = Math.max(9 + pw / 2, Math.min(w - 9 - pw / 2, x));
        const py = Math.max(9 + ph / 2, Math.min(h - ph / 2 - 57, y));
        const offsets = i < 2 ? [0, 1, -1, 2, -2] : [0, 1, -1];
        const step = offsets.find((d) => free(px, py + d * (ph + 12), pw, ph));
        if (step == null) return;
        const ly = py + step * (ph + 12);
        place(pin, px, ly, pw, ph);
        if (step !== 0)
          stems += `<path d="M${x},${y}L${px},${ly}"/><circle cx="${x}" cy="${y}" r="3"/>`;
        if (!i) return;
        visible++;
        const d = trace || (inbound ? `M${x} ${y}L${hx} ${hy}` : `M${hx} ${hy}L${x} ${y}`);
        if (i === 1) drawSelected(d);
        else lines += d;
      });
      leaders.innerHTML = stems;
      roads.firstElementChild?.setAttribute("d", lines);
      words.forEach(({ label, x, y }) => {
        const [px, py] = project([x, y]);
        label.style.visibility = "hidden";
        if (free(px, py, label.offsetWidth, label.offsetHeight))
          place(label, px, py, label.offsetWidth, label.offsetHeight);
      });
      const hidden = peers.length - visible;
      const coincident = points[1].xy.every((v, i) => v === points[0].xy[i]);
      const useLabel =
        fixture && arrow.style.visibility === "hidden" &&
        hub.short?.length <= 2 && current.site.short?.length <= 2;
      const direction = inbound ? [current.site.short, hub.short] : [hub.short, current.site.short];
      legend.firstElementChild.textContent = useLabel
        ? direction.join(" → ")
        : fixture
          ? "选中线路"
          : coincident
            ? "坐标重合"
            : "直线示意";
      legend.lastElementChild.textContent = focused
        ? ""
        : hidden
          ? `另 ${hidden} 条见列表`
          : visible > 1 && (!useLabel || w > 300)
            ? "其他线路"
            : "";
      legend.classList.toggle("rt-overflow", !focused && hidden > 0);
      box.dataset.visible = visible;
    }
    fit.onclick = () => {
      focused = !focused;
      fit.lastElementChild.textContent = focused ? "恢复全图" : "聚焦本线";
      draw();
    };
    const observer = new ResizeObserver(draw);
    observer.observe(box);
    draw();
    return () => observer.disconnect();
  }
  return { mode, mount };
})();
