// The entire schematic is local. Its coordinates describe a drawing, not a GPS feed.
(() => {
  "use strict";
  let instance = 0;
  const width = 860,
    height = 420;
  const anchors = {
    west: [127, 148],
    north: [363, 64],
    east: [735, 97],
    center: [435, 325],
    south: [695, 333],
  };

  // Roads and route traces share vertices, including river crossings.
  const corridors = {
    "west-north": [
      [156, 143],
      [181, 112],
      [226, 105],
      [260, 75],
      [319, 78],
    ],
    "west-east": [
      [156, 143],
      [228, 133],
      [282, 146],
      [356, 142],
      [422, 129],
      [465, 139],
      [532, 100],
      [578, 80],
      [649, 77],
      [704, 104],
    ],
    "west-center": [
      [156, 143],
      [228, 133],
      [282, 146],
      [296, 177],
      [294, 215],
      [318, 238],
      [324, 284],
      [355, 304],
      [411, 336],
    ],
    "west-south": [
      [156, 143],
      [228, 133],
      [282, 146],
      [356, 142],
      [374, 199],
      [424, 196],
      [460, 241],
      [512, 294],
      [549, 309],
      [649, 305],
    ],
    "north-east": [
      [413, 55],
      [470, 64],
      [530, 43],
      [577, 45],
      [603, 57],
      [644, 54],
      [694, 73],
    ],
    "north-center": [
      [354, 108],
      [356, 142],
      [374, 199],
      [424, 196],
      [460, 241],
      [473, 255],
      [424, 300],
    ],
    "north-south": [
      [413, 55],
      [470, 64],
      [532, 100],
      [554, 125],
      [595, 225],
      [612, 236],
      [673, 229],
    ],
    "east-center": [
      [704, 104],
      [649, 118],
      [603, 125],
      [554, 125],
      [518, 149],
      [465, 139],
      [424, 196],
      [460, 241],
      [473, 255],
      [424, 300],
    ],
    "east-south": [
      [704, 104],
      [715, 146],
      [717, 214],
      [735, 246],
      [737, 270],
      [703, 293],
    ],
    "center-south": [
      [472, 309],
      [512, 294],
      [549, 309],
      [649, 305],
    ],
  };

  function route(a, b) {
    const forward = corridors[a + "-" + b],
      reverse = corridors[b + "-" + a];
    if (!forward && !reverse) return "";
    const points = [anchors[a], ...(forward || reverse.slice().reverse()), anchors[b]];
    return points.reduce((d, [x, y], i) => {
      if (i === 0) return "M" + x + " " + y;
      if (i === points.length - 1) return d + "L" + x + " " + y;
      const bend = ([u, v]) => [x + (u - x) * 0.15, y + (v - y) * 0.15].join(" ");
      return d + "L" + bend(points[i - 1]) + "Q" + x + " " + y + " " + bend(points[i + 1]);
    }, "");
  }

  // Local streets follow neighborhood bearings. Each block uses different
  // through streets and lanes, with a quieter street density near the lake.
  function streets(id) {
    const districts = [
      ["M-15 -15H327L309 88L269 180L-15 192Z", -10, 26, 21],
      ["M327 -15H545L514 83L415 154L356 142L269 180L309 88Z", 9, 21, 30],
      ["M545 -15H880V178L513 220L415 154L514 83Z", -6, 34, 19],
      ["M258 181L355 144L453 137L539 229L345 394L265 311Z", -16, 19, 27],
      ["M255 435L539 183L591 290L500 435Z", -34, 21, 26],
      ["M539 183L880 132V435H500L591 290Z", -11, 32, 24],
    ];
    return districts
      .map(([boundary, angle, dx, dy], i) => {
        let lanes = "",
          roads = "";
        for (let y = -200, j = 0; y < 660; y += dy, j++) {
          roads += `M-200 ${y}h1260`;
          for (let x = -200 + dx * (j % 3); x < 1100; x += dx * 3)
            lanes += `M${x} ${y + dy * 0.51}h${dx * 2}m${-dx * 1.59} 0v${dy * 0.49}m${dx} 0v${-dy}`;
        }
        for (let x = -200; x < 1100; x += dx) roads += `M${x} -200v860`;
        return `<clipPath id="${id}-d${i}"><path d="${boundary}"/></clipPath>
        <g clip-path="url(#${id}-d${i})"><g transform="rotate(${angle} 430 210)">
        <path class="dm-street" d="${roads}"/><path class="dm-lane" d="${lanes}"/></g></g>`;
      })
      .join("");
  }
  const parks = [
    "M-32 112L29 103L47 122L63 110L66 86L103 94L86 139L18 149L5 171L-32 171Z",
    "M-20 307L20 311L39 326L73 311L100 325L143 284L167 288L185 330L231 322L263 338L285 385L208 422L-21 445Z",
    "M74 228L96 213L113 228L163 208L203 223L216 274L200 298L158 306L135 277L108 287L83 267Z",
    "M32 179Q68 155 77 171T84 193L46 199L31 190Z M24 254L49 261L59 280L45 305L28 287Z M1 20L3 71L48 65L60 58L49 28L24 34Z M143 47L151 69L191 56L189 33Z M152 152L180 148L182 167L166 171Z",
    "M222 18L268 11L264 43L256 57L222 51Z M295 91L325 86L305 112L292 113Z M327 97L340 94L335 111L326 116Z",
    "M334 172L341 195L356 192L351 163Z M291 236L301 253L289 258L281 246Z M344 261L373 249L380 265L354 275Z",
    "M437 93L457 99L451 117L441 113L430 120Z M390 23L402 10L430 9L425 30L406 27Z M563 -5L554 13L607 23L625 5Z",
    "M513 108L495 124L508 128L534 115Z M607 87L625 85L627 108L615 108Z M752 15L772 15L779 41L763 58L739 54Z",
    "M809 61L818 83L848 76L841 53L823 48Z M788 222L817 221L824 246L801 249L795 238L782 240Z",
    "M382 394L404 385L416 420L390 423Z M504 358L536 332L550 364L521 382Z M679 423L671 400L711 379L728 407L755 377L811 391L828 437Z",
    "M580 329L602 324L612 348L596 354Z M629 270L641 253L653 263L659 284L625 292Z",
  ].join("");
  const lake =
    "M230 199Q235 211 246 201L259 204L256 218L280 233Q286 264 268 277L276 290L257 293L253 304L230 302L229 285L212 286L198 268L206 254L202 231L222 223L215 212Z";
  const river = "M234 460C267 397 350 377 393 302S481 239 560 201S664 185 742 162S822 112 907 54";
  const highways = [
    "M-18 54L103 63Q124 63 141 54L223 8L311 -12",
    "M-10 172L127 148M-12 261L67 246Q79 242 91 212L127 148L113 68L96 -15",
    "M145 -11L181 112L190 138Q195 177 164 193L81 209L-15 250",
    "M187 -12L206 32L226 105L228 133L243 170L292 176L369 181L414 174L453 154",
    "M285 -18L260 75L282 146M387 -8L363 64M490 -22L470 64L433 126L374 199L403 250L379 278L359 301L325 333L295 371L275 437",
    "M-10 358Q82 377 143 340L173 326L202 328L257 319L324 284L370 281L416 247L441 221L488 184L577 147L705 131L832 114L886 65",
    "M67 246Q104 261 154 271C158 309 212 331 241 333L259 348L307 354",
    "M295 215L340 212L374 199 M290 324L302 287L318 238L362 223L402 250",
    "M397 -20L413 55L422 129L424 196M535 -11L530 43L532 100L549 128",
    "M632 -18L649 77L649 118L647 166L676 229L631 240L600 258L516 293L483 270L423 214",
    "M705 -12L694 73L704 104M800 -10L774 80L735 97L874 90",
    "M282 434L332 380L435 325L505 402L501 442M387 442L411 336L473 257L546 211L579 219L602 257L626 326L669 421",
    "M440 431L498 374L560 342L647 325L695 333L749 329L879 305M649 305L678 359L715 385L739 434",
    "M472 441L550 401L568 382L578 342L566 314L611 288L688 272L737 270L807 255L798 116L786 81L871 25",
    "M531 444L576 389L638 366L697 352L755 361L879 338M715 213L823 181L878 149M707 295L768 275L814 269L860 287",
    "M-10 295Q19 311 45 281L67 246L50 204L57 162 M-20 212L79 177L119 191 M111 275L87 306Q130 320 161 291L180 291 M24 405L48 360L94 354",
    "M746 150L780 208L777 313L803 435M695 333L736 372L796 382L866 420M570 145L590 71L633 33L717 -16",
  ].join("");
  const rails =
    "M280 -8C308 57 280 100 313 148Q323 163 324 181L329 219L347 248L371 285L500 412L550 440 M324 181Q332 171 390 168Q454 165 488 122C544 55 679 38 720 -11";
  function background(id) {
    const trunk = Object.keys(corridors)
      .map((key) => route(...key.split("-")))
      .join("");
    return `<defs>
      <linearGradient id="${id}-tide" x1="0" y1="1" x2="1" y2="0">
        <stop stop-color="var(--dm-lake)"/><stop offset=".41" stop-color="var(--dm-river)"/><stop offset="1" stop-color="var(--dm-lake)"/>
      </linearGradient>
      <path id="${id}-canal" d="M345 -15Q352 28 331 69L326 95Q326 142 341 153L404 147L452 159L505 131L540 104L656 95L716 130L758 142 M622 433L603 368L551 324L542 276L517 239 M859 227L671 312L627 350L615 433"/>
      <path id="${id}-roads" d="${highways}"/>
      <path id="${id}-trunk" d="${trunk}"/>
      <path id="${id}-river" d="${river}"/>
    </defs>
    <g stroke-linejoin="round" fill="none">
      ${streets(id)}
      <path fill="var(--dm-park)" d="${parks}"/>
      <path class="dm-hills" d="M-10 368Q67 340 92 349T167 339T246 402L200 458H0ZM105 248L131 235L161 241L169 266L144 282Z"/>
      <use href="#${id}-canal" stroke="var(--dm-lake)" stroke-width="4"/>
      <path d="${lake}" stroke="var(--dm-park)" stroke-width="11" fill="var(--dm-lake)"/>
      <path d="M216 206L244 215L264 214M228 205L218 244L219 265L236 305M249 255L241 260L243 267L250 264Z" stroke="var(--dm-park)" stroke-width="2.7"/>
      <path d="M201 226L218 235L214 254L203 249L194 237L195 226ZM262 274L259 285L247 288L244 278L251 274Z" fill="var(--dm-park)"/>
      <path d="M-12 313C69 294 83 338 123 337S148 307 153 294S129 250 168 229 M28 420Q64 308 86 361T158 372T190 295 M120 266Q93 250 67 256L31 276 M4 395C92 299 176 429 213 387Q235 365 197 329" stroke="var(--dm-road)" stroke-width="1.8" opacity=".8"/>
      <use href="#${id}-river" stroke="var(--dm-park)" stroke-width="42"/>
      <use href="#${id}-river" stroke="url(#${id}-tide)" stroke-width="32"/>
      <use href="#${id}-roads" stroke="var(--dm-kerb)" stroke-width="4.8"/>
      <use href="#${id}-roads" stroke="var(--dm-road)" stroke-width="3.6"/>
      <path stroke="var(--dm-rail)" stroke-width="2.3" stroke-dasharray="6 1" d="${rails}"/>
      <path stroke="var(--dm-road)" stroke-width=".8" d="${rails}"/>
      <use href="#${id}-trunk" stroke="var(--dm-kerb)" stroke-width="7"/>
      <use href="#${id}-trunk" stroke="var(--dm-road)" stroke-width="5.5"/>
    </g>`;
  }

  const symbols = {
    truck:
      '<path d="M3 17V6h11v11H8m6-8h4l3 4v4h-2m-4 0h-1M3 17h1"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    store: '<path d="M3 20V9l9-5 9 5v11H3Zm5 0v-8h8v8m-8-4h8"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    fit: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  };
  function icon(key) {
    return `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[key]}</svg>`;
  }
  const names = [
    [237, 247, "西湖", "water"],
    [491, 224, "钱塘江", "water"],
    [259, 123, "西湖区"],
    [395, 91, "拱墅区"],
    [386, 181, "杭州市", "city"],
    [387, 245, "上城区"],
    [526, 345, "滨江区"],
    [731, 293, "萧山区"],
    [691, 51, "钱塘区"],
    [136, 251, "灵隐"],
    [532, 149, "杭州东站"],
    [88, 75, "余杭区"],
    [631, 280, "奥体中心"],
    [796, 350, "新街"],
    [52, 215, "西溪湿地"],
    [792, 125, "下沙"],
    [172, 367, "九溪"],
  ];
  const mounts = new WeakMap();

  function mount(el, { orders, depots, selectedId, onSelect }) {
    mounts.get(el)?.();
    const id = "dm-" + ++instance;
    const vehicles = orders
      .map((order) => ({ ...order, d: route(order.from, order.to) }))
      .filter((v) => v.d && Number.isFinite(v.progress) && v.progress >= 0 && v.progress <= 100);
    const selected = vehicles.find((v) => v.id === selectedId);
    el.innerHTML = `<div class="dm-map" role="group" aria-label="杭州车辆与仓点示意图">
      <div class="dm-viewport" tabindex="0" aria-label="地图，可用方向键平移，加减键缩放，Home 键复位">
        <svg class="dm-plan" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
          ${background(id)}
          <g class="dm-routes" fill="none" stroke-linecap="round">
            ${vehicles.map((v) => `<path class="dm-measure" d="${v.d}"/>`).join("")}
            ${
              selected
                ? `<path d="${selected.d}" stroke="var(--surface)" stroke-width="8"/>
              <path d="${selected.d}" stroke="var(--primary)" stroke-width="3.4" stroke-dasharray="5 7"/>
              <path d="${selected.d}" stroke="var(--primary)" stroke-width="4.5" pathLength="100" stroke-dasharray="${selected.progress} 100"/>`
                : ""
            }
          </g>
        </svg>
      </div>
      <div class="dm-legend"><span>示意路线</span>${selected ? "<span>已行驶</span><span>待行驶</span>" : ""}</div>
      <div class="dm-actions">
        ${[
          ["fit", "复位地图"],
          ["minus", "缩小地图"],
          ["plus", "放大地图"],
        ]
          .map(
            ([k, t]) =>
              `<button type="button" data-dm-zoom="${k}" aria-label="${t}" title="${t}">${icon(k)}</button>`,
          )
          .join("")}
      </div>
    </div>`;
    const box = el.firstElementChild,
      view = box.firstElementChild;
    const buttons = box.querySelectorAll("[data-dm-zoom]");
    let zoom = 1,
      dx = 0,
      dy = 0,
      dragging;
    const shapes = [...box.querySelectorAll(".dm-measure")];
    const activeRoute = shapes[vehicles.indexOf(selected)];
    const routeLength = activeRoute?.getTotalLength();
    const trace = activeRoute
      ? Array.from({ length: 41 }, (_, i) => activeRoute.getPointAtLength((routeLength * i) / 40))
      : [];
    const make = (cls, text = "", tag = "span") => {
      const node = document.createElement(tag);
      node.className = "dm-" + cls;
      node.textContent = text;
      view.append(node);
      return node;
    };
    const movers = vehicles
      .map((v, i) => {
        const p = shapes[i].getPointAtLength((shapes[i].getTotalLength() * v.progress) / 100);
        const active = v === selected;
        const pin = make("truck", "", "button");
        pin.type = "button";
        pin.innerHTML = icon("truck");
        pin.dataset.dmId = v.id;
        pin.setAttribute("aria-pressed", String(active));
        pin.setAttribute(
          "aria-label",
          [v.plate, v.driver, v.status, "已行驶 " + v.progress + "%"].filter(Boolean).join("，"),
        );
        pin.classList.toggle("dm-alert", v.status === "异常");
        const label = make("tag", v.plate + " · " + v.progress + "%");
        label.classList.toggle("dm-current", active);
        pin.addEventListener("click", (event) => {
          onSelect(v.id);
          if (!event.detail && el.isConnected)
            el.querySelector('.dm-truck[aria-pressed="true"]')?.focus({ preventScroll: true });
        });
        return { x: p.x, y: p.y, pin, label, active };
      })
      .sort((a, b) => Number(b.active) - Number(a.active));
    const sites = depots
      .filter((d) => Object.hasOwn(anchors, d.id))
      .map((d) => {
        const [x, y] = anchors[d.id],
          start = d.id === selected?.from,
          end = d.id === selected?.to;
        const pin = make("store");
        if (start || end) {
          pin.classList.add(start ? "dm-start" : "dm-end");
          pin.textContent = start ? "始" : "终";
        } else pin.innerHTML = icon("store");
        const label = make("site", d.name);
        if (start || end) label.classList.add("dm-selected");
        pin.title = d.name;
        return { x, y, pin, label, active: start || end };
      })
      .sort((a, b) => Number(b.active) - Number(a.active));
    const places = names.map(([x, y, t, k]) => ({
      x,
      y,
      label: make("place" + (k ? " dm-" + k : ""), t),
    }));
    const position = (node, x, y) => {
      node.style.left = x + "px";
      node.style.top = y + "px";
    };
    const limit = (value, min, max) => Math.min(max, Math.max(min, value));
    const pins = [...movers, ...sites].sort((a, b) => Number(b.active) - Number(a.active));
    const controls = [box.querySelector(".dm-legend"), box.querySelector(".dm-actions")];
    function draw() {
      const w = box.clientWidth,
        h = box.clientHeight;
      if (!w || !h) return;
      dx = limit(dx, w * (1 - zoom), 0);
      dy = limit(dy, h * (1 - zoom), 0);
      view.firstElementChild.style.transform = `translate(${dx}px,${dy}px) scale(${zoom})`;
      const getX = (x) => ((x * w) / width) * zoom + dx,
        getY = (y) => ((y * h) / height) * zoom + dy;
      const reserved = controls.map((n) => [
        n.offsetLeft + n.offsetWidth / 2,
        n.offsetTop + n.offsetHeight / 2,
        n.offsetWidth,
        n.offsetHeight,
      ]);
      const free = ([x, y, b, t]) =>
        x >= b / 2 + 3 &&
        y >= t / 2 + 3 &&
        x <= w - b / 2 - 3 &&
        y <= h - t / 2 - 3 &&
        reserved.every(
          ([a, c, r, s]) => Math.abs(x - a) >= (b + r) / 2 + 3 || Math.abs(y - c) >= (t + s) / 2 + 3,
        );
      for (const item of pins) {
        const { pin, label, x, y } = item,
          isVehicle = pin.tagName === "BUTTON";
        const size = pin.offsetWidth,
          px = getX(x),
          py = getY(y);
        const outside = px < 0 || px > w || py < 0 || py > h;
        pin.style.visibility = outside ? "hidden" : "";
        label.style.visibility = outside ? "hidden" : "";
        item.shown = !outside;
        if (outside) continue;
        const offsets = [
          [0, 0],
          [0, -1],
          [1, 0],
          [-1, 0],
          [0, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
          [1, 1],
        ];
        const [cx, cy] = offsets
          .map(([u, v]) => [px + u * (size + 9), py + v * (size + 9), size, size])
          .find(free) || [px, py];
        position(pin, cx, cy);
        reserved.push([cx, cy, size, size]);
        Object.assign(item, { cx, cy, size, isVehicle });
      }
      // Set text only in clear space. Keep the road and all clickable vehicles visible.
      const clearOfRoute = ([x, y, b, t]) =>
        trace.every((p) => Math.abs(x - getX(p.x)) > b / 2 + 4 || Math.abs(y - getY(p.y)) > t / 2 + 4);
      for (const { label, active, cx, cy, size, isVehicle, shown } of pins) {
        if (!shown) continue;
        const b = label.offsetWidth,
          t = label.offsetHeight;
        const tx = limit(cx, b / 2 + 6, w - b / 2 - 6),
          ty = limit(cy, t / 2 + 5, h - t / 2 - 5);
        const horizontal = (size + b) / 2 + 5,
          vertical = (size + t) / 2 + 6;
        const choices = [
          [tx, cy - vertical],
          [tx, cy + vertical],
          [cx + horizontal, ty],
          [cx - horizontal, ty],
        ];
        for (const side of [-1, 1]) {
          choices.push([cx + side * b * 0.39, cy - vertical], [cx + side * b * 0.39, cy + vertical]);
        }
        const available = choices.map(([a, c]) => [a, c, b, t]).filter(free);
        const fit = available.find(clearOfRoute) || available[0];
        if (!fit && !isVehicle) {
          label.style.visibility = "hidden";
          continue;
        }
        // If every local position is taken, find the nearest open slot in the frame.
        const slots = [];
        if (!fit) {
          for (let a = b / 2 + 7; a < w - b / 2 - 4; a += 12)
            for (let c = t / 2 + 7; c < h - t / 2 - 4; c += 10)
              if (free([a, c, b, t])) slots.push([a, c, Math.hypot(cx - a, cy - c)]);
          slots.sort((l, r) => l[2] - r[2]);
        }
        const [x, y] = fit || slots[0] || choices[Number(cy < vertical + 20)];
        position(label, x, y);
        if (active || !isVehicle) reserved.push([x, y, b, t]);
      }
      for (const { x, y, label } of places) {
        const rect = [getX(x), getY(y), label.offsetWidth, label.offsetHeight];
        const shown = free(rect) && clearOfRoute(rect);
        label.style.visibility = shown ? "" : "hidden";
        if (shown) {
          position(label, rect[0], rect[1]);
          reserved.push(rect);
        }
      }
      buttons[1].disabled = zoom <= 1;
      buttons[2].disabled = zoom >= 3;
      box.classList.toggle("dm-movable", zoom > 1);
    }
    function adjust(key) {
      const next = key === "fit" ? 1 : limit(zoom + (key === "plus" ? 0.5 : -0.5), 1, 3);
      const focus = movers.find((v) => v.active);
      dx = box.clientWidth * (0.5 - (focus ? focus.x / width : 0.5) * next);
      dy = box.clientHeight * (0.5 - (focus ? focus.y / height : 0.5) * next);
      zoom = next;
      draw();
    }
    buttons.forEach((b) => b.addEventListener("click", () => adjust(b.dataset.dmZoom)));
    view.addEventListener("keydown", (e) => {
      if (e.target !== view) return;
      const key = { "+": "plus", "=": "plus", "-": "minus", Home: "fit" }[e.key];
      if (key) {
        adjust(key);
        e.preventDefault();
        return;
      }
      const move = { ArrowLeft: [35, 0], ArrowRight: [-35, 0], ArrowUp: [0, 35], ArrowDown: [0, -35] }[
        e.key
      ];
      if (move && zoom > 1) {
        e.preventDefault();
        dx += move[0];
        dy += move[1];
        draw();
      }
    });
    view.addEventListener("pointerdown", (e) => {
      if (zoom === 1 || e.button !== 0 || e.target.closest("button")) return;
      dragging = { x: e.clientX - dx, y: e.clientY - dy };
      view.setPointerCapture(e.pointerId);
    });
    view.addEventListener("pointermove", (e) => {
      if (!dragging || !view.hasPointerCapture(e.pointerId)) return;
      dx = e.clientX - dragging.x;
      dy = e.clientY - dragging.y;
      draw();
    });
    view.addEventListener("lostpointercapture", () => (dragging = null));
    const observer = new ResizeObserver(draw);
    observer.observe(box);
    const destroy = () => observer.disconnect();
    mounts.set(el, destroy);
    draw();
    return destroy;
  }
  globalThis.DispatchMap = {
    mount,
    schematic: { width, height, anchors, names, route, background, icon },
  };
})();
