"use strict";
// Six views share a small, isolated floor plan. Display numbers alone are not site-wide IDs.
const orbitResourcesKit = (() => {
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  if (Object.hasOwn(props, "content")) {
    let active;
    return {
      renderItem(id) {
        const rows=props.content?.rows;
        // Preserve the existing picture contract, including its validation
        // of incomplete image grids. A status-only card needs no photo.
        const cards=Array.isArray(rows) ? rows.filter(r=>r?.authorized!==false && r?.visible!==false) : [];
        const photos=id==="res-cards" && !(cards.length &&
          cards.every(r=>r?.stage!=null && !Object.hasOwn(r,"picture")));
        active=id==="res-transfer" ? portableReview(props,id) : photos ? portableView(props,gallery,sizeGallery) : portablePanel(props,overview);
        return active.renderItem(id);
      },
      bindItem(root) {return active.bindItem(root)}
    };
  }

  // Reuse resource density, typography and feedback without a floor hierarchy.
  function overview(id,c,rows,{text,key,amount,attrs,note,requireField}) {
    const unit=c.unit==null?"":" "+text(c.unit);
    if(id==="res-capacity") return '<div class="rk-towers">'+rows.map(r=>{
      requireField(amount(r.used)&&amount(r.capacity)&&r.capacity>0&&r.used<=r.capacity,"容量和用量需在同一有效量程内");
      return '<section><button '+attrs(r)+'><span><b>'+text(r.label)+'</b><span>'+r.used+' / '+r.capacity+unit+
        '</span></span><span class="rk-meter" aria-hidden="true"><i style="--usage:'+r.used/r.capacity*100+
        '%"></i></span></button></section>';
    }).join("")+'</div>';
    if(id==="res-location")return '<div class="rk-zones">'+rows.map(r=>{
      requireField(Number.isSafeInteger(r.count)&&r.count>=0,"分组计数需为非负整数");
      return '<button '+attrs(r)+' data-action-row><span><b>'+text(r.label)+'</b><small>'+note(r)+
        '</small></span><span>'+r.count+unit+'</span>'+icon("ChevronRight",17)+'</button>';
    }).join("")+'</div>';
    if(id==="res-timeline") {
      const {start,end,bars}=portableDays(rows);
      return '<div class="rk-time"><div class="rk-line"><small>'+start+'</small><small>'+end+'</small></div>'+
        bars.map(({r,left,width})=>'<button '+attrs(r)+' data-rk-slot="time"><b>'+text(r.label)+
          '</b><span class="rk-track"><i style="left:'+left+'%;width:'+width+'%"></i></span><small>'+
          r.start+' – '+r.end+'</small></button>').join("")+'</div>';
    }
    if(id!=="res-cards" && id!=="res-map")throw TypeError("此原件需要资源与可执行操作");
    const list=items=>items.map(r=>{
      requireField(key(r.stage),"资源队列需要状态");
      return '<button '+attrs(r)+'><span>'+text(r.stage)+'</span><strong>'+text(r.label)+
        '</strong>'+(note(r)?'<small>'+note(r)+'</small>':"")+'</button>';
    }).join("");
    if(id==="res-cards")return '<div class="rk-cards">'+list(rows)+'</div>';
    const zones=new Map();
    for(const r of rows){
      requireField(key(r.group),"区域示意需要分组");
      if(!zones.has(r.group))zones.set(r.group,[]);
      zones.get(r.group).push(r);
    }
    return '<div class="rk-plan"><div class="rk-rooms">'+[...zones].map(([zone,items])=>
      '<div class="rk-room"><div class="rk-cards">'+list(items)+'</div><b>'+text(zone)+'</b></div>').join("")+
      '</div></div>';
  }

  function gallery(id, c, { text, key, records, visible, command }) {
    if (id !== "res-cards") throw TypeError("此资源视图未定义 content 接口");
    const rows = records(c.rows);
    function picture(p) {
      const src = typeof p === "string" ? p : p?.src;
      if (typeof src !== "string" || !src.trim() || /[\u0000-\u001f]/.test(src) ||
          (/^[a-z][\w+.-]*:/i.test(src.trim()) &&
           !/^(?:https?:\/\/|blob:|data:image\/(?:jpeg|png|gif|webp|avif);base64,)/i.test(src.trim())))
        throw TypeError("picture 需要真实图片地址");
      let style = "", grid = "";
      if (typeof p === "object" && ["column","row","columns","rows"].some(k => k in p)) {
        const {column:x, row:y, columns:w, rows:h} = p;
        if (![x,y,w,h].every(Number.isSafeInteger) || x<0 || x>=w || y<0 || y>=h)
          throw RangeError("图片分格坐标从 0 起，必须位于分格内");
        grid = ` data-columns="${w}" data-rows="${h}"`;
        style = ` style="position:absolute;left:-${100*x}%;top:-${100*y}%;width:${100*w}%;height:${100*h}%"`;
      }
      return `<div class="rk-picture"><div class="rk-crop"${grid}><img src="${text(src)}" alt="${text(p?.alt)}"${style}></div></div>`;
    }
    function facts(values, kind) {
      if (values == null) return "";
      if (!Array.isArray(values)) throw TypeError("属性和维度需要数组");
      const list = values.filter(visible).map(f => {
        if (!key(f?.label) || !key(f.value)) throw TypeError("属性和维度需要 label 和 value");
        return `<div><dt>${text(f.label)}</dt><dd>${text(f.value)}</dd></div>`;
      });
      return list.length ? `<dl class="rk-${kind}">${list.join("")}</dl>` : "";
    }
    const title = c.label == null ? "" : `<h3>${text(c.label)}</h3>`;
    const cards = rows.map(row => {
      const a = command(row);
      const status = row.status == null ? "" : `<small class="rk-status">${text(row.status)}</small>`;
      const action = a ? `<button ${a.attrs} class="rk-link" aria-label="${a.label} ${text(row.label)}">
        ${a.label} ${Scene.icon("arrow-right",14)}</button>` : "";
      return `<article class="rk-object"${a?.navigation ? " data-rk-navigate" : ""}>
        ${picture(row.picture)}
        <div class="rk-line"><strong>${text(row.label)}</strong>${status}</div>
        ${row.description == null ? "" : `<small>${text(row.description)}</small>`}
        ${facts(row.fields,"fields")}${facts(row.dimensions,"dimensions")}${action}
      </article>`;
    });
    return title + (cards.length ? `<div id="res-cards" class="rk-cards rk-gallery">${cards.join("")}</div>`
      : `<p>${text(c.empty ?? "暂无记录")}</p>`);
  }
  function sizeGallery(root) {
    const grid = root.querySelector(".rk-gallery");
    if (!grid) return;
    // Clip one actual cell of a contact sheet before fitting it into the tile.
    // Wide/portrait samples must not expose the adjacent object's image.
    const images = grid.querySelectorAll(".rk-crop img");
    for (const image of images) {
      const crop = image.parentElement;
      image.onload = () => {
        if (!crop.dataset.columns) return;
        const ratio = (image.naturalWidth / crop.dataset.columns) / (image.naturalHeight / crop.dataset.rows);
        crop.style.width = Math.min(1, ratio) * 100 + "%";
        crop.style.height = Math.min(1, 1 / ratio) * 100 + "%";
      };
      image.onerror = () => { image.alt = "图片暂不可用"; };
      if (image.complete) image.naturalWidth ? image.onload() : image.onerror();
    }
    const count = grid.children.length;
    const compact = props.density === "compact";
    let frame = 0, previousWidth;
    function fit(available) {
      previousWidth = available;
      // Prefer equally filled rows if another column would leave one orphan.
      let columns = Math.min(count, Math.max(1, Math.floor((available + 16) / (compact ? 256 : 310))));
      const rows = Math.ceil(count / columns);
      columns = Math.ceil(count / rows);
      grid.style.setProperty("--rk-columns", columns);
    }
    // Measuring the capped grid itself would keep it at its one-column fallback.
    fit(grid.parentElement.clientWidth);
    const observer = ResizeObserver && new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      cancelAnimationFrame(frame);
      if (width !== previousWidth) frame = requestAnimationFrame(() => fit(width));
    });
    observer?.observe(grid.parentElement);
    return () => {
      for (const image of images) image.onload = image.onerror = null;
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }


  const sourceData = props.data;
  const emit = (type,detail) => {
    if (typeof originalEmit === "function") originalEmit(type, detail);
  };
  const states = ["在住", "可分配", "已预留", "待清洁", "停用"];
  const now = sourceData?.now ?? 630;
  const allFloors = tower => sourceData ? [...new Set(sourceData.zones.filter(z=>z.tower===tower).map(z=>z.floor))].sort((a,b)=>b-a) : [5,4,3];
  const towers = Array.isArray(sourceData?.zones) ? [...new Set(sourceData.zones.map(z=>z?.tower))] : [1,2];
  const floorKey = (tower,floor) => sourceData ? tower+"-"+floor : String(tower*10+floor);
  const rooms = zone => [...new Set(zone.beds.map(b=>b.room))].map(room=>zone.beds.filter(b=>b.room===room));
  const roomIndex = b => b.zone.beds.findIndex(x=>x.room===b.room);
  const two = (n) => String(n).padStart(2, "0");
  const at = (minutes) => Math.floor(minutes / 60) + ":" + two(minutes % 60);
  const number = (b) => b.room + "-" + b.no;
  const place = (z) => z.tower + " 号楼 · " + z.floor + " 层 · " + z.name;
  const count = (beds, s) => beds.filter((b) => b.s === s).length;
  const tick = (s) => `<i class="rk-dot" data-rk-state="${s}"></i>`;
  const title = (b) =>
    place(b.zone) +
    " · " +
    number(b) +
    " " +
    states[b.s] +
    (b.person ? " " + b.person : "");
  const label = (b) =>
    `<span class="rk-badge" data-rk-state="${b.s}">${states[b.s]}</span>`;
  const button = (key, value, content, attributes = "") =>
    `<button type="button" data-rk-${key}="${value}" ${attributes}>${content}</button>`;
  function demo() {
    const names = [
      "内科三",
      "内科四",
      "心内一",
      "心内二",
      "呼吸一",
      "呼吸二",
      "普外一",
      "普外二",
      "骨科一",
      "骨科二",
      "胸外一",
      "胸外二",
    ];
    const occupancy = [
      "001023",
      "013014",
      "002001",
      "000023",
      "100210",
      "120110",
      "010203",
      "143101",
      "220010",
      "010031",
      "130110",
      "000204",
    ];
    const zones = names.map((name, i) => {
      const floor = 3 + Math.floor((i % 6) / 2),
        tower = 1 + Math.floor(i / 6);
      const z = { id: i, floor, tower, name: name + "病区" };
      z.beds = [...occupancy[i]].map((char, j) => {
        const s = Number(char),
          room = floor * 100 + 1 + (i % 2) * 8 + Math.floor(j / 3);
        const n = i * 6 + j;
        const person =
          s === 0 || s === 2
            ? "沈潘李郑常江刘徐许彭周曲程黄林胡吴陆"[n % 18] +
              "＊" +
              "青南平晖冬安言辰仪阳明清沁帆星乔泽宁竹欣"[n % 20]
            : "";
        const until =
          s === 0 && (j === 0 || j % 3 === 1) ? 670 + ((n * 15) % 250) : 0;
        return {
          id: n,
          zone: z,
          room,
          no: two((j % 3) + 1),
          s,
          person,
          until,
          from: s === 0 || s === 4 ? 480 : 530 + (n % 80),
        };
      });
      return z;
    });
    const beds = zones.flatMap((z) => z.beds);
    return {
      zones,
      beds,
      zone: zones[0],
      selected: beds[0],
      source: beds[0],
      compact: false,
      expanded: 0,
      review: null,
      done: null,
    };
  }
  // Maintain the existing numeric DOM keys inside this instance. Host events always
  // carry the source zone/bed IDs, even when room numbers repeat on different floors.
  function adapt() {
    if (!sourceData) return demo();
    const source = sourceData.zones;
    const valid = list=>Array.isArray(list) && list.length &&
      list.every(v=>Number.isFinite(v?.id) || typeof v?.id==="string" && v.id.trim()) &&
      new Set(list.map(v=>v.id)).size===list.length;
    if (!valid(source) || !source.every(z=>Number.isInteger(z.floor) && Number.isInteger(z.tower) && valid(z.beds))
      || !valid(source.flatMap(z=>z.beds)) || !Number.isFinite(now)) return null;
    const beds=[];
    const zones=source.map((item,id)=>{
      const zone={id, key:item.id, name:String(item.name??""), tower:item.tower, floor:item.floor};
      zone.beds=item.beds.map(b=>{
        const bed={id:beds.length, key:b.id, zone, room:String(b.room??""), no:String(b.no??""), s:b.s,
          person:b.person||"", from:Number.isFinite(b.from)?b.from:480,until:Number.isFinite(b.until)&&b.until>now?b.until:0};
        beds.push(bed);
        return bed;
      });
      return zone;
    });
    if (beds.some(b=>!Number.isInteger(b.s)||!states[b.s]||!b.room||!b.no)) return null;
    const selected=beds.find(b=>b.key===props.selected);
    const zone=selected?.zone||zones.find(z=>z.key===props.zoneId)||zones[0];
    return {beds,zones,selected,zone,source:beds.find(b=>b.key===props.sourceId && b.s===0),
      compact:!!props.compact,expanded:selected?roomIndex(selected):0,review:null,done:null};
  }
  function meter(list) {
    return `<span class="rk-meter" aria-hidden="true">${states.map((_, s) => `<i data-rk-state="${s}"></i>`.repeat(count(list, s))).join("")}</span>`;
  }
  function skyline(t) {
    const blocks =
      t === 1
        ? [
            [1, 30, 24],
            [25, 6, 30],
            [55, 19, 26],
          ]
        : [
            [1, 8, 25],
            [26, 24, 23],
            [49, 12, 29],
          ];
    return `<svg class="rk-sky" viewBox="0 0 86 60" fill="none" stroke="currentColor" aria-hidden="true">${blocks
      .map(
        ([x, y, w], index) =>
          `<g transform="translate(${x} ${y})">
      <path d="M3 0v-3h${w - 6}v3" stroke-opacity=".55"/>
      <rect width="${w}" height="60" fill="var(--surface)" stroke-opacity=".55"/>
      <path d="M0 0h${w}v60H0Z" fill="currentColor" opacity=".08" stroke="none"/>
      ${index === 1 ? `<path d="M${w / 2} 4v8m-4-4h8" stroke-width="2.6"/>` : ""}
      ${Array.from({ length: 24 }, (_, j) => `<rect x="${3 + ((j % 4) * (w - 4)) / 4}" y="${(index === 1 ? 15 : 5) + Math.floor(j / 4) * 8}" width="${(w - 4) / 4 - 2}" height="4.5" rx=".6" fill="currentColor" stroke="none" opacity="${j % 3 ? 0.29 : 0.58}"/>`).join("")}
    </g>`,
      )
      .join("")}</svg>`;
  }
  function capacity({ zones, zone, beds }) {
    return `<div class="rk-line"><small>${sourceData?"住院楼":"模拟住院楼"} · 可分配 / 开放</small><b>${count(beds, 1)} / ${beds.length - count(beds, 4)} 床</b></div>
      <div class="rk-towers">${towers
        .map(
          (t) => `<section>
        <div class="rk-skyline">${skyline(t)}<strong>${t} 号楼</strong></div>
        ${allFloors(t)
          .map((f) => {
            const list = zones
              .filter((z) => z.tower === t && z.floor === f)
              .flatMap((z) => z.beds);
            const n = count(list, 1),
              open = list.length - count(list, 4);
            const active = t === zone.tower && f === zone.floor;
            return button(
              "floor",
              floorKey(t,f),
              `<span><b>${f}F</b><span>${n} / ${open}</span></span>${meter(list)}`,
              `aria-controls="res-location" aria-pressed="${active}" aria-label="${t} 号楼 ${f} 层，可分配 ${n} 张，开放 ${open} 张"`,
            );
          })
          .join("")}</section>`,
        )
        .join("")}</div>
      <div class="rk-legend">${states.map((name, i) => `<span>${tick(i)}${name}</span>`).join("")}</div>`;
  }
  function location({ zones, zone }) {
    const selector = (id, name, values, unit) =>
      `<label>${name}<select data-rk-${id} aria-controls="res-map res-cards res-timeline">${values.map((n) => `<option value="${n}" ${n === (id === "storey" ? zone.floor : zone.tower) ? "selected" : ""}>${n} ${unit}</option>`).join("")}</select></label>`;
    return `<div class="rk-selectors">${selector("tower", "住院楼", towers, "号楼")}${selector("storey", "楼层", allFloors(zone.tower), "层")}</div>
      <div class="rk-zones">${zones
        .filter((z) => z.tower === zone.tower && z.floor === zone.floor)
        .map((z) => {
          const active = zone === z;
          return button(
            "zone",
            z.id,
            `<span><b>${esc(z.name)}</b><small>${esc([...new Set([z.beds[0].room,z.beds.at(-1).room])].join("–"))} 房</small></span><span>余 ${count(z.beds, 1)} 床</span>${icon(active ? "CircleCheck" : "ChevronRight", 17)}`,
            `data-action-row aria-controls="res-map res-cards res-timeline" aria-pressed="${active}"`,
          );
        })
        .join("")}</div>
      <div class="rk-line"><small>${esc(place(zone))}</small>${jump("map", "查看分布")}</div>`;
  }
  const jump = (id, name) =>
    button(
      "jump",
      id,
      name + icon("ArrowRight", 14),
      `class="plain rk-link" aria-controls="res-${id}"`,
    );
  function selectBed(b, selected, slot, markup) {
    return button(
      "bed",
      b.id,
      markup,
      `data-rk-state="${b.s}" data-rk-slot="${slot}" aria-label="${esc(title(b))}${b.until ? " " + at(b.until) + " 预计离床" : ""}" aria-pressed="${selected === b}"`,
    );
  }
  function glyph(b, selected) {
    return `<span class="rk-glyph">
      <svg viewBox="0 0 36 54" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">
        <rect x="1" y="1" width="34" height="52" rx="5"/>
        <rect x="8" y="5" width="20" height="10" rx="3" opacity=".62"/>
        <rect x="4" y="18" width="28" height="31" rx="3" fill="currentColor" stroke="none" opacity=".22"/>
        <path d="M5 23h26" stroke-width="2" opacity=".6"/>
      </svg>
      ${icon(selected === b ? "Check" : ["UserRound", "Plus", "CalendarCheck", "RefreshCw", "X"][b.s], 14)}
    </span>`;
  }
  function map({ zone, selected }) {
    return `<div class="rk-line"><b>${esc(place(zone))}</b><small>位置示意</small></div>
    <div class="rk-plan"><div class="rk-rooms">${rooms(zone)
      .map((list) => {
        return `<div class="rk-room"><div>${list.map((b) => selectBed(b, selected, "map", glyph(b, selected) + esc(b.no))).join("")}</div><b>${esc(list[0].room)} 房</b></div>`;
      })
      .join(
        "",
      )}</div><div class="rk-path"><span>${icon("ArrowLeft", 14)} 西</span><b>护士站</b><span>东 ${icon("ArrowRight", 14)}</span></div></div>
    <div class="rk-line"><span>${selected ? `<b>${esc(number(selected))}</b>　${label(selected)}` : "选择床位查看详情"}</span>${jump("cards", "床位卡片")}</div>`;
  }
  function cards({ zone, selected, compact }) {
    return `<div class="rk-line"><small>${esc(place(zone))}</small>
      <div class="rk-density" role="group" aria-label="床位卡片密度">${["标准", "紧凑"].map((name, i) => button("density", i, name, `aria-pressed="${Boolean(i) === compact}"`)).join("")}</div></div>
      <div class="rk-cards ${compact ? "rk-compact" : ""}">${zone.beds
        .map((b) =>
          selectBed(
            b,
            selected,
            "cards",
            `<span>${tick(b.s)}<b>${esc(number(b))}</b></span>
        <strong>${esc(b.person || states[b.s])}</strong>${compact ? "" : `<small>${b.until ? at(b.until) + " 预计离床" : b.person ? states[b.s] : b.s === 1 ? "空床" : "不可分配"}</small>`}`,
          ),
        )
        .join("")}</div>
      <div class="rk-line"><small>${selected ? esc(number(selected)) + " · " + states[selected.s] + (selected.person ? " · " + esc(selected.person) : "") : "共 " + zone.beds.length + " 张床位"}</small>${jump("timeline", "查看周转")}</div>`;
  }
  function timeline({ zone, selected, expanded }) {
    return `<div class="rk-line"><small>${esc(place(zone))}</small><small>${icon("Clock3", 14)} ${at(now)}</small></div>
    <div class="rk-time">
      <div class="rk-axis"><span>床位</span><span>${[8, 10, 12, 14, 16].map((n) => `<i>${n}</i>`).join("")}</span><span>离床/状态</span></div>
      ${rooms(zone)
        .map((list) => {
          const start = roomIndex(list[0]),
            on = start === expanded;
          return (
            button(
              "room",
              start,
              `<b>${esc(list[0].room)} 房</b><span>${list.filter((b) => b.until).length} 人预计离床</span>${icon("ChevronDown", 14)}`,
              `aria-expanded="${on}" aria-controls="rk-rows-${start}"`,
            ) +
            `<div id="rk-rows-${start}" ${on ? "" : "hidden"}>${list.map((b) => selectBed(b, selected, "time", `<b>${esc(b.no)} 床</b><span class="rk-track">${b.segments ? b.segments : span(b.s, b.from, now)}${b.until ? span(b.s, now, b.until, true) : ""}</span><span>${b.until ? at(b.until) : states[b.s]}</span>`)).join("")}</div>`
          );
        })
        .join("")}
    </div><div class="rk-line"><small>实色为记录，斜纹至预计离床</small>${jump("transfer", "转床核对")}</div>`;
  }
  function span(s, a, b, plan = false) {
    a=Math.max(480,a);
    b=Math.min(960,b);
    if (b<=a) return "";
    return `<i data-rk-state="${s}" class="${plan ? "rk-plan-time" : ""}" style="left:${(a - 480) / 4.8}%;width:${(b - a) / 4.8}%"></i>`;
  }
  function transfer({ beds, selected, source, review, done }) {
    if (!source) return `<small role="status">请先指定在住原床</small>`;
    if (done)
      return `<div class="rk-summary"><b>${icon("CircleCheck", 18)} ${done.name} 已转床</b>
      <small>10:30 · ${place(done.from.zone)} · ${number(done.from)} 待清洁</small>
      <strong>${place(done.to.zone)} · ${number(done.to)} 在住</strong>
      </div><div class="rk-line">${button("show", done.from.id, "查看原床")}${button("show", done.to.id, "查看新床")}</div>${button("reset", 0, icon("RotateCcw", 16) + "重置模拟数据")}`;
    const ready = selected?.s === 1 && source.s === 0;
    const options = beds
      .filter((b) => b.s === 1)
      .map(
        (b) =>
          `<option value="${b.id}" ${b === selected ? "selected" : ""}>${b.zone.tower} 号楼 · ${esc(b.zone.name)} · ${esc(number(b))}</option>`,
      )
      .join("");
    return `<div class="rk-source"><small>原床 · ${esc(source.person)}</small>
     <b>${esc(place(source.zone))} · ${esc(number(source))}</b></div>${
       review
         ? `<div class="rk-target"><small>目标床 · 可分配</small><b>${esc(place(selected.zone))} · ${esc(number(selected))}</b></div>
       <small>确认后原床将转为待清洁。</small>
       <div class="rk-confirm">${button("cancel", 0, "取消")}${button("confirm", 0, "确认转床", 'class="primary"')}</div>`
         : `<label class="rk-target-select">目标床位<select data-rk-target aria-controls="res-map res-location res-cards res-timeline"><option value="" disabled ${ready ? "" : "selected"}>选择可分配的床位</option>${options}</select></label>
      <div class="rk-line"><small>${selected && selected !== source && !ready ? esc(number(selected)) + " " + states[selected.s] + "，不可转入" : "选空床后核对两处位置"}</small>${selected?.s === 0 && selected !== source ? button("source", selected.id, "设为原床") : jump("map", "病房定位")}</div>
      ${button("review", 0, icon("ArrowRight", 15) + "核对转床", `class="primary" ${ready && !props.readOnly ? "" : "disabled"}`)}`
     }`;
  }
  function bind(root) {
    let data = adapt();
    if (!data) {
      for (const host of root.querySelectorAll(".kit-body")) host.textContent = "暂无可定位的床位记录";
      return;
    }
    const events = new AbortController();
    const on = (name, handler) => root.addEventListener(name, handler, {signal:events.signal});
    const selection = () => ({
      id: data.selected?.key ?? data.selected?.id,
      zoneId: data.zone.key ?? data.zone.id,
      compact: data.compact,
    });
    const panes = { capacity, location, map, cards, timeline, transfer };
    const $ = (s) => root.querySelector(s);
    const heading = $("h2");
    if (heading) {
      heading.classList.add("rk-line");
      const titleBar = document.createElement("span");
      titleBar.append(...heading.childNodes);
      heading.append(titleBar);
    }
    if (heading && !Scene.online && !sourceData)
      heading.insertAdjacentHTML(
        "beforeend",
        `<a class="rk-open" href="${Scene.url("medical", "beds")}" target="_blank" rel="noopener">打开床位管理 ${icon("ArrowUpRight", 15)}</a>`,
      );
    const live = document.createElement("span");
    live.className = "rk-live";
    live.setAttribute("role", "status");
    root.append(live);
    function render(focus, changed) {
      for (const [id, draw] of Object.entries(panes)) {
        const host = $("#res-" + id + " .kit-body");
        if (!host) continue;
        // Keep the live native select in place while keyboard users step through its options.
        if (changed && !sourceData && host.contains(changed)) {
          const body = document.createElement("div");
          body.innerHTML = draw(data);
          const next = [...body.children];
          [...host.children].forEach((child, index) => {
            if (!child.contains(changed)) child.replaceWith(next[index]);
          });
        } else host.innerHTML = draw(data);
      }
      if (focus) $(focus)?.focus({ preventScroll: true });
    }
    function select(b) {
      data.selected = b;
      data.zone = b.zone;
      data.expanded = roomIndex(b);
    }
    function locate(z) {
      if (z && z !== data.zone) {
        data.selected = null;
        data.zone = z;
        data.expanded = 0;
      }
    }
    function commit(pair) {
      const { source, selected } = data;
      if (
        !pair ||
        data.done ||
        source !== pair.from ||
        selected !== pair.to ||
        source.s !== 0 ||
        selected.s !== 1 ||
        source.person !== pair.name
      )
        return false;
      for (const b of [source, selected]) b.segments = span(b.s, b.from, now);
      Object.assign(selected, {
        person: source.person,
        until: source.until,
        s: 0,
      });
      Object.assign(source, { person: "", until: 0, s: 3 });
      data.done = pair;
      return true;
    }
    on("change", (e) => {
      const el = e.target;
      const { zone, zones, beds } = data;
      const v = Number(el.value);
      data.review = null;
      if (el.matches("[data-rk-target]")) select(beds[v]);
      else if (el.matches("[data-rk-tower]"))
        locate(zones.find((z) => z.tower === v && z.floor === zone.floor) || zones.find(z => z.tower === v));
      else if (el.matches("[data-rk-storey]"))
        locate(zones.find((z) => z.tower === zone.tower && z.floor === v));
      else return;
      render(
        el.matches("[data-rk-target]")
          ? "[data-rk-target]"
          : el.matches("[data-rk-tower]")
            ? "[data-rk-tower]"
            : "[data-rk-storey]",
        el,
      );
      live.textContent =
        place(data.zone) + (data.selected ? " " + number(data.selected) : "");
      const plan = $("#res-map .rk-plan");
      if (plan) orbitCue(plan);
      emit("select", selection());
    });
    on("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      const d = b.dataset;
      if (d.rkJump) {
        const section = $("#res-" + d.rkJump);
        if (!section) return emit("open", {...selection(), target:"res-" + d.rkJump});
        section.focus({ preventScroll: true });
        section.scrollIntoView({ block: "start" });
        return;
      }
      const name = b
        .getAttributeNames()
        .find(
          (k) =>
            k.startsWith("data-rk-") &&
            k !== "data-rk-state" &&
            k !== "data-rk-slot",
        );
      if (!name) return;
      let focus = `[${name}="${b.getAttribute(name)}"]`;
      if (d.rkFloor) {
        if (floorKey(data.zone.tower, data.zone.floor) !== d.rkFloor)
          locate(data.zones.find((z) => floorKey(z.tower, z.floor) === d.rkFloor));
      } else if (d.rkZone) locate(data.zones[Number(d.rkZone)]);
      else if (d.rkBed) {
        select(data.beds[Number(d.rkBed)]);
        focus += `[data-rk-slot="${d.rkSlot}"]`;
      } else if (d.rkDensity) data.compact = Boolean(Number(d.rkDensity));
      else if (d.rkRoom)
        data.expanded =
          data.expanded === Number(d.rkRoom) ? -1 : Number(d.rkRoom);
      else if (d.rkSource && data.selected?.s === 0) {
        data.source = data.selected;
        focus = "[data-rk-target]";
      } else if (d.rkShow) {
        select(data.beds[Number(d.rkShow)]);
        focus = `[data-rk-bed="${d.rkShow}"][data-rk-slot="map"]`;
      } else if (d.rkReset) {
        data = adapt();
        focus = "[data-rk-target]";
      }
      if (d.rkReview && data.selected?.s === 1 && data.source && !props.readOnly) {
        data.review = {
          from: data.source,
          to: data.selected,
          name: data.source.person,
        };
        focus = "[data-rk-cancel]";
      } else if (d.rkConfirm) {
        if (props.readOnly) return;
        if (sourceData) {
          if (data.review?.from === data.source && data.review?.to === data.selected)
            emit("request", {action:"transfer", from:data.source.key, to:data.selected.key});
          return;
        }
        if (!commit(data.review)) {
          live.textContent = "床位状态已变化，请重新选择";
          data.review = null;
          render("[data-rk-target]");
          return;
        }
        data.review = null;
        focus = "[data-rk-reset]";
      } else if (d.rkCancel || d.rkBed || d.rkFloor || d.rkZone) {
        data.review = null;
        if (d.rkCancel) focus = "[data-rk-review]";
      }
      render(focus);
      if (d.rkShow) $("#res-map")?.scrollIntoView({ block: "nearest" });
      live.textContent = d.rkConfirm
        ? place(data.source.zone) + " " + number(data.source) + " 已转为待清洁"
        : place(data.zone) +
          (data.selected
            ? " " + number(data.selected) + " " + states[data.selected.s]
            : "");
      if ($(focus)) orbitCue($(focus), "value");
      emit("select", selection());
    });
    render();
    return () => {
      events.abort();
      live.remove();
    };
  }
  return {
    items: [
      [
        "capacity",
        "楼栋楼层容量卡",
        "住院楼 楼层 余床 房量 空位 使用率 床位管理",
        "Building2",
      ],
      [
        "location",
        "多层级空间选择器",
        "病区 分层选择 区域 级联查找 仓库 床位管理",
        "MapPin",
      ],
      [
        "map",
        "房间资源分布图",
        "病床 平面图 床位地图 病区分布 工位 空间定位",
        "PanelsTopLeft",
      ],
      [
        "cards",
        "多密度资源卡片",
        "标准 紧凑 明细 房态 床位卡片 床位目录",
        "Blocks",
      ],
      [
        "timeline",
        "可展开的资源时间轴",
        "排期 预计离床 清洁 资源占用 床位周转时间轴",
        "ChartBar",
      ],
      [
        "transfer",
        "跨区域资源转移面板",
        "转床 调仓 换房 迁移 确认 释放 床位管理",
        "ArrowUpDown",
      ],
    ].map(([id, title, keywords, icon]) => ({
      id: "res-" + id,
      title,
      keywords,
      icon,
      render: () => "",
    })),
    bind,
  };
})();
