// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* Local palette roles distinguish use, availability and holds. Keep capacity and status\n   keys consistent from the whole building down to an individual track. */\n#jump-resources .kit-grid {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n@container surface (min-width:1260px) {\n  #jump-resources .kit-grid {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n}\n@container surface (max-width:770px) {\n  #jump-resources .kit-grid {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\n#jump-resources .kit-body {\n  justify-content: space-between;\n  gap: 14px;\n}\n#jump-resources .kit-cell {\n  scroll-margin-top: 84px;\n}\n[data-rk-state=\"0\"] {\n  --rk: color-mix(in srgb, var(--chart-2) 82%, var(--chart-neutral));\n}\n[data-rk-state=\"1\"] {\n  --rk: var(--accent);\n}\n[data-rk-state=\"2\"] {\n  --rk: color-mix(in oklch, var(--chart-2) 67%, var(--danger));\n}\n[data-rk-state=\"3\"] {\n  --rk: var(--warning-ink);\n}\n[data-rk-state=\"4\"] {\n  --rk: var(--chart-neutral);\n}\n#jump-resources button:enabled:not(.primary):is(:hover, :focus-visible) {\n  background-color: var(--orbit-row-hover);\n  border-color: var(--orbit-control-hover);\n}\n#jump-resources button[aria-pressed=\"true\"] {\n  border-color: color-mix(in srgb, var(--accent) 70%, var(--line));\n  background: var(--tint);\n  color: var(--accent);\n}\n#jump-resources .rk-link,\n.rk-open {\n  color: var(--accent);\n  font-size: 12px;\n  font-weight: 530;\n  letter-spacing: 0;\n  text-decoration: none;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  min-height: 32px;\n  border: 1px solid transparent;\n  box-shadow: none;\n  padding: 5px 8px;\n  border-radius: 8px;\n}\n.rk-open:is(:hover, :focus-visible) {\n  background: var(--orbit-row-hover);\n  border-color: var(--orbit-control-hover);\n}\n.rk-line,\n.rk-legend,\n.rk-path {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  justify-content: space-between;\n  flex-wrap: wrap;\n}\n.rk-line {\n  font-size: 13px;\n}\n.rk-line small {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n}\n.rk-live {\n  position: absolute;\n  clip-path: inset(50%);\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n}\n.rk-towers,\n.rk-selectors,\n.rk-confirm {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 10px;\n}\n.rk-towers {\n  flex: 1;\n}\n.rk-towers section {\n  background: var(--subtle);\n  border: 1px solid var(--line);\n  border-radius: 12px;\n  display: grid;\n  grid-template-rows: 56px repeat(3, 1fr);\n  padding: 0 5px 5px;\n  gap: 3px;\n}\n.rk-skyline {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  flex-direction: row-reverse;\n  gap: 6px;\n  padding-inline: 7px 2px;\n  background: linear-gradient(\n    110deg,\n    var(--subtle) 5%,\n    color-mix(in srgb, var(--tint), var(--surface))\n  );\n  border-radius: 10px 10px 0 0;\n  border-bottom: 1px solid var(--line);\n}\n.rk-sky {\n  width: 55%;\n  max-width: 82px;\n  align-self: flex-end;\n  color: var(--accent);\n}\n.rk-skyline strong {\n  font-size: 15px;\n  white-space: nowrap;\n}\n.rk-towers button {\n  flex-direction: column;\n  align-items: stretch;\n  gap: 6px;\n  box-shadow: none;\n  border-color: transparent;\n  background: none;\n  font-size: 12px;\n  min-height: 45px;\n  padding: 6px 10px;\n}\n.rk-towers button span:first-child {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n.rk-meter {\n  display: flex;\n  gap: 2px;\n  height: 6px;\n}\n.rk-meter i {\n  background: var(--rk);\n  border-radius: 2px;\n  flex: 1;\n}\n.rk-legend {\n  font-size: 12px;\n  color: var(--orbit-secondary);\n  gap: 7px;\n}\n.rk-dot {\n  display: inline-block;\n  background: var(--rk);\n  width: 7px;\n  height: 7px;\n  border-radius: 2px;\n  vertical-align: 1px;\n  margin-inline-end: 5px;\n}\n#jump-resources label {\n  display: grid;\n  min-width: 0;\n  gap: 7px;\n  font-size: 12px;\n  color: var(--muted);\n}\n#jump-resources select {\n  color: var(--ink);\n  width: 100%;\n  max-width: 100%;\n}\n.rk-zones {\n  display: grid;\n  gap: 8px;\n  flex: 1;\n}\n#jump-resources [data-rk-zone] {\n  gap: 10px;\n  padding: 12px;\n  white-space: normal;\n  background-color: var(--subtle);\n  border-radius: 10px;\n  box-shadow: none;\n}\n[data-rk-zone] span:first-child {\n  display: grid;\n  gap: 3px;\n  justify-items: start;\n}\n[data-rk-zone] span:nth-child(2) {\n  font-size: 12px;\n  white-space: nowrap;\n}\n.rk-plan {\n  background: radial-gradient(circle, var(--line) 0.9px, transparent 1px) 0\n    0/11px 11px var(--subtle);\n  border-radius: 12px;\n  padding: 16px 12px;\n  flex: 1;\n  display: grid;\n  grid-template-rows: 1fr auto;\n  align-items: stretch;\n}\n.rk-rooms {\n  --rk-wall: color-mix(in srgb, var(--accent) 26%, var(--line));\n  background: var(--rk-wall);\n  padding: 2px;\n  gap: 2px;\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  border-radius: 6px 6px 0 0;\n}\n.rk-room {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  background: var(--surface);\n  padding: 13px 5px 9px;\n  gap: 10px;\n}\n.rk-room::before {\n  position: absolute;\n  content: \"\";\n  left: 20%;\n  right: 20%;\n  top: -3px;\n  height: 3px;\n  border: 1px solid var(--rk-wall);\n  background: var(--surface);\n}\n.rk-room::after {\n  position: absolute;\n  content: \"\";\n  right: 10%;\n  bottom: -2px;\n  height: 20px;\n  width: 20px;\n  border-radius: 0 100% 0 0;\n  border: 1px dashed var(--rk-wall);\n  border-bottom: 0;\n  background: var(--surface);\n  border-left: 2px solid var(--rk-wall);\n}\n.rk-room > div {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 3px;\n}\n.rk-room > b {\n  margin-left: 8px;\n  font-size: 12px;\n}\n[data-rk-slot=\"map\"] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  padding: 6px 2px 4px;\n  gap: 3px;\n  font-size: 12px;\n  box-shadow: none;\n  border-color: transparent;\n}\n.rk-glyph {\n  width: 88%;\n  max-width: 36px;\n  color: color-mix(in srgb, var(--rk) 78%, var(--ink));\n  position: relative;\n  line-height: 0;\n}\n.rk-glyph svg:first-child {\n  width: 100%;\n  height: auto;\n}\n.rk-glyph svg:last-child {\n  position: absolute;\n  left: 50%;\n  top: 66%;\n  transform: translate(-50%, -50%);\n  max-width: 68%;\n}\n.rk-path {\n  padding: 9px 12px;\n  background: var(--tint);\n  color: var(--orbit-secondary);\n  border-radius: 0 0 7px 7px;\n  font-size: 12px;\n}\n.rk-path span {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n}\n.rk-path b {\n  font-weight: 550;\n  color: var(--accent);\n  padding: 4px 9px;\n  background: var(--surface);\n  box-shadow: var(--shadow);\n  border-radius: 6px;\n}\n.rk-badge {\n  color: color-mix(in srgb, var(--rk) 39%, var(--ink));\n  background: color-mix(in srgb, var(--rk) 14%, var(--surface));\n  padding: 4px 7px;\n  font-size: 12px;\n  border-radius: 6px;\n}\n.rk-density {\n  display: flex;\n  gap: 3px;\n  border-radius: 9px;\n  background: var(--soft);\n  padding: 3px;\n}\n.rk-density button {\n  min-height: 29px;\n  border-color: transparent;\n  background: none;\n  box-shadow: none;\n  font-size: 12px;\n  padding: 4px 9px;\n  border-radius: 6px;\n}\n#jump-resources .rk-density button[aria-pressed=\"true\"] {\n  background: var(--surface);\n  border-color: transparent;\n  box-shadow: var(--shadow);\n}\n.rk-cards {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 9px;\n  flex: 1;\n}\n.rk-cards button {\n  flex-direction: column;\n  align-items: start;\n  text-align: start;\n  white-space: normal;\n  font-size: 13px;\n  box-shadow: none;\n  background: var(--subtle);\n  gap: 4px;\n  padding: 11px;\n  min-width: 0;\n}\n.rk-cards span:first-child {\n  font-size: 12px;\n  white-space: nowrap;\n  display: flex;\n  align-items: center;\n}\n.rk-cards strong {\n  font-size: 14px;\n}\n.rk-cards button small {\n  font-size: 11px;\n}\n.rk-cards.rk-compact {\n  align-content: start;\n  gap: 5px;\n}\n.rk-compact button {\n  padding: 7px 10px;\n  min-height: 46px;\n}\n.rk-compact strong {\n  font-size: 12px;\n  font-weight: 500;\n}\n@container kit-body (min-width:334px) {\n  .rk-cards.rk-compact {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .rk-cards.rk-compact button {\n    flex-direction: row;\n    align-items: center;\n    justify-content: space-between;\n  }\n}\n.rk-time {\n  display: flex;\n  flex-direction: column;\n  flex: 1;\n  gap: 4px;\n}\n[data-rk-room] {\n  padding: 7px 11px;\n  background: var(--soft);\n  border-color: transparent;\n  justify-content: space-between;\n  box-shadow: none;\n}\n[data-rk-room] span {\n  font-size: 12px;\n  color: var(--muted);\n  margin-inline-start: auto;\n}\n[data-rk-room][aria-expanded=\"true\"] svg {\n  transform: rotate(-180deg);\n}\n.rk-axis,\n[data-rk-slot=\"time\"] {\n  display: grid;\n  align-items: center;\n  width: 100%;\n  padding: 7px 10px;\n  gap: 10px;\n  grid-template-columns: 40px minmax(0, 1fr) 56px;\n  font-size: 12px;\n}\n.rk-axis {\n  color: var(--muted);\n  padding-block: 1px 6px;\n}\n.rk-axis span:nth-child(2) {\n  display: flex;\n  justify-content: space-between;\n}\n.rk-axis i {\n  font-style: normal;\n}\n[data-rk-slot=\"time\"] {\n  min-height: 36px;\n  box-shadow: none;\n  border-color: transparent;\n  text-align: start;\n}\n[data-rk-slot=\"time\"] > span:last-child,\n.rk-axis span:last-child {\n  text-align: end;\n}\n.rk-track {\n  height: 18px;\n  display: block;\n  position: relative;\n  background: repeating-linear-gradient(\n    to right,\n    var(--line) 0 1px,\n    transparent 1px 25%\n  );\n  border-inline-end: 1px solid var(--line);\n}\n.rk-track::after {\n  content: \"\";\n  position: absolute;\n  left: 31.25%;\n  top: -6px;\n  bottom: -6px;\n  width: 1px;\n  background: var(--ink);\n}\n.rk-track i {\n  display: block;\n  position: absolute;\n  top: 2px;\n  height: 14px;\n  background-color: var(--rk);\n  border-radius: 3px;\n}\n.rk-track i.rk-plan-time {\n  background: repeating-linear-gradient(\n      135deg,\n      var(--rk) 0 1px,\n      transparent 1px 4px\n    )\n    color-mix(in srgb, var(--rk) 15%, transparent);\n}\n.rk-source,\n.rk-target,\n.rk-summary {\n  background: var(--subtle);\n  padding: 15px;\n  border-radius: 11px;\n  display: grid;\n  gap: 6px;\n  align-content: center;\n  font-size: 13px;\n}\n.rk-source {\n  background: linear-gradient(135deg, var(--tint), var(--subtle));\n  border: 1px solid color-mix(in srgb, var(--accent) 24%, var(--line));\n}\n.rk-source small {\n  color: var(--accent);\n  font-weight: 600;\n}\n.rk-summary {\n  gap: 12px;\n}\n.rk-summary b {\n  color: var(--success-ink);\n  display: flex;\n  align-items: center;\n  gap: 7px;\n}\n.rk-summary strong {\n  font-weight: 520;\n}\n@container kit-body (max-width:359px) {\n  .rk-cards {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 7px;\n  }\n  .rk-cards button {\n    padding: 8px 10px;\n  }\n  .rk-legend {\n    font-size: 11px;\n  }\n  .rk-skyline strong {\n    font-size: 13px;\n  }\n  .rk-plan {\n    padding: 12px 7px;\n  }\n  .rk-room {\n    padding: 10px 2px;\n  }\n  .rk-room > div {\n    gap: 1px;\n  }\n}\n@container kit-body (max-width:265px) {\n  .rk-room::after {\n    width: 13px;\n    height: 13px;\n  }\n  .rk-towers {\n    gap: 6px;\n  }\n  .rk-skyline {\n    padding-inline: 3px;\n  }\n  .rk-towers button {\n    padding-inline: 8px;\n  }\n  .rk-meter {\n    gap: 1px;\n  }\n  .rk-room > b {\n    font-size: 11px;\n  }\n}\n@media (pointer: coarse) {\n  #jump-resources :is(button, select) {\n    min-height: 44px;\n  }\n}";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;


"use strict";
// Six views share a small, isolated floor plan. Display numbers alone are not site-wide IDs.
const orbitResourcesKit = (() => {
  const props = typeof originalProps === "undefined" ? {} : originalProps;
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
  return orbitResourcesKit;
}
