// Equally spaced observations. SVG output also works at build time without a DOM.
(() => {
  "use strict";
  const primary = "var(--o-mark,var(--accent,#2866d4))", secondary = "var(--chart-2-ink,#687487)";
  const muted = "var(--muted,#647083)", surface = "var(--surface,#fff)";
  const numeric = "font-family:var(--expr-numeric,system-ui,sans-serif);font-variant-numeric:tabular-nums";
  const dash = 'stroke-dasharray="var(--chart-dash,5 4)"';
  const number = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 16 });
  const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumSignificantDigits: 4 });
  const tick = n => n && (Math.abs(n) < .001 || Math.abs(n) >= 1e15) ? n.toExponential() :
    Math.abs(n) >= 1e5 ? compact.format(n) : number.format(n);
  const escape = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const px = n => +n.toFixed(2);
  let serial = 0;

  // Bound the axis labels, never the actual values in the readout.
  function fit(value, room) {
    const chars = Array.from(String(value));
    const size = c => /[0-9a-ln-z.,:/ -]/.test(c) ? 8 : 13;
    const width = chars.reduce((sum,c)=>sum+size(c),0);
    if (width <= room) return { text:chars.join(""), width };
    let start = "", end = "", left = room-13;
    for (let i=0; i<chars.length; i++) {
      const c = i%2 ? chars[(i-1)/2] : chars.at(-1-i/2);
      if ((left -= size(c)) < 0) break;
      if (i%2) start += c;
      else end = c+end;
    }
    return { text:start+"…"+end, width:room };
  }

  // Limit cubic tangents to the smaller neighbouring slope. A peak stays a peak.
  function trace(points, smooth) {
    const slope = i => points[i+1][1] - points[i][1];
    function tangent(i) {
      if (!i) return slope(i);
      if (i === points.length-1) return slope(i-1);
      const a = slope(i-1), b = slope(i);
      return a*b > 0 ? Math.sign(a)*Math.min(Math.abs(a), Math.abs(b)) : 0;
    }
    return points.map(([x,y],i) => {
      if (!i) return 'M'+px(x)+','+px(y);
      if (!smooth || points.length === 2) return 'L'+px(x)+','+px(y);
      const [u,v] = points[i-1], d = (x-u)/3;
      return 'C'+[u+d,v+tangent(i-1)/3,x-d,y-tangent(i)/3,x,y].map(px).join(',');
    }).join('');
  }

  function draw(o, mini = false, animate = true) {
    const { values, labels, compare, format = number.format } = o;
    if (!Array.isArray(values) || [labels,compare].some(a => a != null && (!Array.isArray(a) || a.length !== values.length)))
      throw new TypeError("values、labels、compare 须为等长数组，后两项可省略");
    const n = values.length, data = [values.slice()];
    if (compare?.some(Number.isFinite)) data.push(compare.slice());
    const names = data.map((_,i) => String(o.names?.[i] ?? (i ? "对照" : "数值")));
    const keys = labels?.slice();
    const label = i => String(keys?.[i] ?? i+1);
    const w = Number.isFinite(o.width) ? Math.max(24, o.width) : mini ? 88 : 560;
    const h = Number.isFinite(o.height) ? Math.max(mini ? 14 : 112, o.height) : mini ? 28 : 216;
    const title = o.label ?? names.join(" / ");
    const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escape(title)}" style="max-width:100%;height:auto;vertical-align:middle;${mini ? "" : "display:block;"}${numeric};font-size:12px;letter-spacing:0" fill="${muted}">${body}</svg>`;
    let lo = Infinity, hi = -Infinity, integral = true;
    for (const row of data) for (const v of row) if (Number.isFinite(v)) {
      lo = Math.min(lo,v);
      hi = Math.max(hi,v);
      if (!Number.isInteger(v)) integral = false;
    }
    if (lo === Infinity) {
      const empty = mini ? "—" : o.emptyLabel ?? "暂无数据";
      return { w, html: svg(`<text x="50%" y="50%" dy=".35em" text-anchor="middle">${escape(fit(empty,w).text)}</text>`) };
    }
    // Keep both the range and step representable, including at JS number limits.
    const magnitude = Math.max(Math.abs(lo),Math.abs(hi));
    const scale = magnitude > 1e300 || magnitude < 1e-300 ? magnitude || 1 : 1;
    lo /= scale;
    hi /= scale;

    let axes = "", top = mini ? 4 : 12, left = mini ? 4 : 7;
    const right = w-left, bottom = h-(mini ? 4 : 28);
    if (!mini && data.length > 1 && o.legend !== false && w >= 120) {
      let offset = 2;
      names.forEach((name,i) => {
        const item = fit(name,w/2-40);
        axes += `<line x1="${offset}" x2="${offset+17}" y1="9" y2="9" stroke="${i ? secondary : primary}" stroke-width="2" ${i ? dash : ""}/><text x="${offset+23}" y="13">${escape(item.text)}</text>`;
        offset += item.width + 40;
      });
      top += 26;
    }
    if (!mini) {
      lo = Math.min(lo,0);
      hi = Math.max(hi,0);
      if (hi === lo) hi = 1;
      const intervals = Math.max(1,Math.min(6,Math.round((bottom-top)/42)));
      const raw = (hi-lo)/intervals, order = 10**Math.floor(Math.log10(raw));
      const step = Math.max(integral || scale!==1 ? 1 : 0, order*[1,2,2.5,5,10].find(k => k*order >= raw*.8));
      const first = Math.floor(lo/step), last = Math.ceil(hi/step);
      lo = first*step;
      hi = last*step;
      const ticks = Array.from({length:last-first+1},(_,i) => {
        const v = +((first+i)*step).toPrecision(14)*scale;
        return { v, ...fit((o.format ?? tick)(v),w*.35) };
      });
      if (w >= 120) left = Math.max(...ticks.map(t=>t.width))+12;
      ticks.forEach(({v,text},i) => {
        const y = px(bottom-(bottom-top)*i/(ticks.length-1));
        axes += `<line x1="${left}" x2="${right}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity="${v===0 ? ".27" : "var(--chart-grid-opacity,.14)"}" ${v===0 ? "" : 'stroke-dasharray="2 4"'}/>`;
        if (w >= 120) axes += `<text x="${left-10}" y="${y}" dy=".35em" text-anchor="end">${escape(text)}</text>`;
      });
    }
    const x = i => n > 1 ? left+(right-left)*i/(n-1) : (left+right)/2;
    const y = v => hi === lo ? (top+bottom)/2 : bottom-(v/scale-lo)/(hi-lo)*(bottom-top);
    if (!mini && w >= 80) {
      // Thin the entire axis evenly, retaining both endpoints and true positions.
      let stops = Math.min(n,Math.max(2,Math.floor((right-left)/50)+1)), ticks;
      do {
        ticks = Array.from({length:stops},(_,j) => {
          const i = stops === 1 ? 0 : Math.round(j*(n-1)/(stops-1));
          const {text,width} = fit(label(i),(right-left)*.44);
          const start = Math.max(1,Math.min(x(i)-width/2,w-width-1));
          return { text, start, width };
        });
      } while (stops-- > 2 && ticks.some((t,i) => i && t.start < ticks[i-1].start+ticks[i-1].width+12));
      ticks.forEach(({text,start,width}) => {
        axes += `<text x="${px(start+width/2)}" y="${h-5}" text-anchor="middle">${escape(text)}</text>`;
      });
    }

    let fill = "", lines = "";
    const id = "orbit-fill-"+(++serial);
    data.forEach((row,i) => {
      let points = [], line = "", area = "", dots = "";
      function flush() {
        if (!points.length) return;
        const start = px(points[0][0]);
        if (points.length === 1) dots += `<circle cx="${start}" cy="${px(points[0][1])}" r="${mini ? 2 : 'var(--chart-dot,3px)'}" fill="currentColor"/>`;
        else {
          const segment = trace(points,o.curve==="monotone");
          line += segment;
          if (!i && !mini && o.area !== false && lo === 0) area += segment+`V${bottom}H${start}Z`;
        }
        points = [];
      }
      for (let j=0;j<n;j++) {
        if (Number.isFinite(row[j])) points.push([x(j),y(row[j])]);
        else flush();
      }
      flush();
      if (area) fill = `<defs><linearGradient id="${id}" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${primary}"/><stop offset="1" stop-color="${primary}" stop-opacity=".06"/></linearGradient></defs><path d="${area}" fill="url(#${id})" opacity="var(--chart-area-opacity,.15)"/>`;
      const stroke = mini ? "1.7" : i ? "1.6" : "var(--chart-stroke,2.4)";
      lines = `<g color="${i ? secondary : primary}" data-o-series="${i+1}">${line ? `<path d="${line}" fill="none" stroke="currentColor" stroke-width="${stroke}" ${i ? dash : ""}/>` : ""}${dots}</g>` + lines;
    });
    const html = svg(axes+`<g ${animate ? 'data-o-chart="line"' : ""} stroke-linecap="round" stroke-linejoin="round">${fill}${lines}</g>`);
    return { html, n, title, names, label, data, x, y, w, top, bottom, format };
  }

  function mount(host, options) {
    const root = host.ownerDocument.createElement("div");
    root.style.cssText = "position:relative;min-width:0;width:100%;contain:inline-size";
    let plot, index = 0, visible = false, tip, cursor;
    function show(i, reveal = true) {
      if (!plot.n) return;
      const {n,names,label,data,x,y,w,top,bottom,format} = plot;
      index = Math.max(0,Math.min(n-1,i));
      const values = data.map(row=>Number.isFinite(row[index]) ? row[index] : null);
      const texts = values.map(v=>v===null ? "—" : format(v));
      const detail = { index, label:label(index), value:values[0], compare:values[1] ?? null };
      root.setAttribute("aria-valuenow",index+1);
      root.setAttribute("aria-valuetext",[detail.label,...names.map((s,k)=>s+" "+texts[k])].join("，"));
      visible = reveal;
      tip.hidden = !visible;
      cursor.style.display = visible ? "" : "none";
      if (visible) {
        const at = px(x(index));
        cursor.innerHTML = `<line x1="${at}" x2="${at}" y1="${top}" y2="${bottom}" stroke="${muted}" stroke-dasharray="3 3"/>` +
          values.map((v,k)=>v===null ? "" : `<circle cx="${at}" cy="${px(y(v))}" r="4.5" fill="${k ? secondary : primary}" stroke="${surface}" stroke-width="2"/>`).join("");
        tip.innerHTML = escape(detail.label)+names.map((s,k)=>`<div style="display:flex;justify-content:space-between;gap:14px"><span style="color:${k ? secondary : primary}">${escape(s)}</span><b class="o-num">${escape(texts[k])}</b></div>`).join("");
        tip.style.left = Math.max(0,Math.min(w-tip.offsetWidth,at>w/2 ? at-tip.offsetWidth-14 : at+14))+"px";
        tip.style.top = Math.max(0,Math.min(top-4,root.clientHeight-tip.offsetHeight))+"px";
      }
      return detail;
    }
    function render(next, resize = false) {
      const width = root.clientWidth || host.clientWidth || next.width;
      const curve = next.curve ?? getComputedStyle(host).getPropertyValue("--chart-curve").trim();
      plot = draw({...next,width,curve},false,!resize);
      options = next;
      root.innerHTML = plot.html;
      // Mounted charts redraw to fit. Auto height would resize the observed box again during that redraw.
      const svg = root.firstChild;
      svg.style.height = svg.getAttribute("height")+"px";
      root.style.cursor = plot.n ? next.onSelect ? "pointer" : "crosshair" : "";
      if (!plot.n) {
        for (const attr of ["role","tabindex","aria-label","aria-valuemin","aria-valuemax","aria-valuenow","aria-valuetext"]) root.removeAttribute(attr);
        return;
      }
      root.tabIndex = 0;
      root.setAttribute("role","slider");
      root.setAttribute("aria-label",plot.title);
      root.setAttribute("aria-valuemin","1");
      root.setAttribute("aria-valuemax",plot.n);
      svg.setAttribute("aria-hidden","true");
      cursor = svg.appendChild(svg.ownerDocument.createElementNS(svg.namespaceURI,"g"));
      tip = root.appendChild(host.ownerDocument.createElement("div"));
      tip.setAttribute("aria-hidden","true");
      tip.style.cssText = `position:absolute;pointer-events:none;max-width:min(96%,250px);max-height:100%;overflow:hidden;box-sizing:border-box;overflow-wrap:anywhere;font-size:12px;line-height:1.6;padding:7px 11px;background:${surface};color:var(--ink,#253142);border:1px solid var(--line,#dae0e7);border-radius:var(--control-radius,7px);box-shadow:var(--surface-shadow,0 3px 12px #18213018);${numeric}`;
      show(index,visible);
    }
    function point(e) {
      const box = root.getBoundingClientRect(), {x,w,n,top} = plot;
      if (e.clientY-box.top < top-10) return null;
      return n===1 ? 0 : Math.max(0, Math.min(n-1,Math.round(((e.clientX-box.left)*w/box.width-x(0))/(x(1)-x(0)))));
    }
    function select(i) {
      if (i===null) return;
      const row = show(i);
      if (row && (row.value!==null || row.compare!==null)) options.onSelect?.(row);
    }
    root.onpointermove = e => {
      if (!plot.n) return;
      const i = point(e);
      if (i===null) show(index,false);
      else if (!visible || i!==index) show(i);
    };
    root.onpointerleave = root.onblur = () => show(index,false);
    root.onfocus = () => show(index);
    root.onclick = e => { if (plot.n) select(e.detail ? point(e) : index); };
    root.onkeydown = e => {
      if (!plot.n) return;
      const moves = {ArrowLeft:index-1,ArrowRight:index+1,ArrowUp:index+1,ArrowDown:index-1,Home:0,End:plot.n-1};
      if (Object.hasOwn(moves,e.key)) show(moves[e.key]);
      else if (e.key==="Enter" || e.key===" ") select(index);
      else if (e.key==="Escape") show(index,false);
      else return;
      e.preventDefault();
    };
    render(options);
    host.replaceChildren(root);
    const observer = new ResizeObserver(() => {
      if (root.clientWidth && root.clientWidth !== plot.w) render(options,true);
    });
    observer.observe(root);
    return { update:patch=>render({...options,...patch}), destroy(){ observer.disconnect(); root.remove(); } };
  }

  const api = { mount, svg:options=>draw(options).html, spark:(values,options)=>draw({...options,values},true).html };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.OrbitPlot ??= api;
})();
