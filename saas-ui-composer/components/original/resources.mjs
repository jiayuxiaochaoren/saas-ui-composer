// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* Local palette roles distinguish use, availability and holds. Keep capacity and status\n   keys consistent from the whole building down to an individual track. */\n#jump-resources .kit-grid {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n@container surface (min-width:1260px) {\n  #jump-resources .kit-grid {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n}\n@container surface (max-width:770px) {\n  #jump-resources .kit-grid {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\n#jump-resources .kit-body {\n  justify-content: space-between;\n  gap: 14px;\n}\n#jump-resources .kit-cell {\n  scroll-margin-top: 84px;\n}\n[data-rk-state=\"0\"] {\n  --rk: color-mix(in srgb, var(--chart-2) 82%, var(--chart-neutral));\n}\n[data-rk-state=\"1\"] {\n  --rk: var(--accent);\n}\n[data-rk-state=\"2\"] {\n  --rk: color-mix(in oklch, var(--chart-2) 67%, var(--danger));\n}\n[data-rk-state=\"3\"] {\n  --rk: var(--warning-ink);\n}\n[data-rk-state=\"4\"] {\n  --rk: var(--chart-neutral);\n}\n#jump-resources button:enabled:not(.primary):is(:hover, :focus-visible) {\n  background-color: var(--orbit-row-hover);\n  border-color: var(--orbit-control-hover);\n}\n#jump-resources button[aria-pressed=\"true\"] {\n  border-color: color-mix(in srgb, var(--accent) 70%, var(--line));\n  background: var(--tint);\n  color: var(--accent);\n}\n#jump-resources .rk-link,\n.rk-open {\n  color: var(--accent);\n  font-size: 12px;\n  font-weight: 530;\n  letter-spacing: 0;\n  text-decoration: none;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  min-height: 32px;\n  border: 1px solid transparent;\n  box-shadow: none;\n  padding: 5px 8px;\n  border-radius: 8px;\n}\n.rk-open:is(:hover, :focus-visible) {\n  background: var(--orbit-row-hover);\n  border-color: var(--orbit-control-hover);\n}\n.rk-line,\n.rk-legend,\n.rk-path {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  justify-content: space-between;\n  flex-wrap: wrap;\n}\n.rk-line {\n  font-size: 13px;\n}\n.rk-line small {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n}\n.rk-live {\n  position: absolute;\n  clip-path: inset(50%);\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n}\n.rk-towers,\n.rk-selectors,\n.rk-confirm {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 10px;\n}\n.rk-towers {\n  flex: 1;\n}\n.rk-towers section {\n  background: var(--subtle);\n  border: 1px solid var(--line);\n  border-radius: 12px;\n  display: grid;\n  grid-template-rows: 56px repeat(3, 1fr);\n  padding: 0 5px 5px;\n  gap: 3px;\n}\n.rk-skyline {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  flex-direction: row-reverse;\n  gap: 6px;\n  padding-inline: 7px 2px;\n  background: linear-gradient(\n    110deg,\n    var(--subtle) 5%,\n    color-mix(in srgb, var(--tint), var(--surface))\n  );\n  border-radius: 10px 10px 0 0;\n  border-bottom: 1px solid var(--line);\n}\n.rk-sky {\n  width: 55%;\n  max-width: 82px;\n  align-self: flex-end;\n  color: var(--accent);\n}\n.rk-skyline strong {\n  font-size: 15px;\n  white-space: nowrap;\n}\n.rk-towers button {\n  flex-direction: column;\n  align-items: stretch;\n  gap: 6px;\n  box-shadow: none;\n  border-color: transparent;\n  background: none;\n  font-size: 12px;\n  min-height: 45px;\n  padding: 6px 10px;\n}\n.rk-towers button span:first-child {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n.rk-meter {\n  display: flex;\n  gap: 2px;\n  height: 6px;\n}\n.rk-meter i {\n  background: var(--rk);\n  border-radius: 2px;\n  flex: 1;\n}\n.rk-legend {\n  font-size: 12px;\n  color: var(--orbit-secondary);\n  gap: 7px;\n}\n.rk-dot {\n  display: inline-block;\n  background: var(--rk);\n  width: 7px;\n  height: 7px;\n  border-radius: 2px;\n  vertical-align: 1px;\n  margin-inline-end: 5px;\n}\n#jump-resources label {\n  display: grid;\n  min-width: 0;\n  gap: 7px;\n  font-size: 12px;\n  color: var(--muted);\n}\n#jump-resources select {\n  color: var(--ink);\n  width: 100%;\n  max-width: 100%;\n}\n.rk-zones {\n  display: grid;\n  gap: 8px;\n  flex: 1;\n}\n#jump-resources [data-rk-zone] {\n  gap: 10px;\n  padding: 12px;\n  white-space: normal;\n  background-color: var(--subtle);\n  border-radius: 10px;\n  box-shadow: none;\n}\n[data-rk-zone] span:first-child {\n  display: grid;\n  gap: 3px;\n  justify-items: start;\n}\n[data-rk-zone] span:nth-child(2) {\n  font-size: 12px;\n  white-space: nowrap;\n}\n.rk-plan {\n  background: radial-gradient(circle, var(--line) 0.9px, transparent 1px) 0\n    0/11px 11px var(--subtle);\n  border-radius: 12px;\n  padding: 16px 12px;\n  flex: 1;\n  display: grid;\n  grid-template-rows: 1fr auto;\n  align-items: stretch;\n}\n.rk-rooms {\n  --rk-wall: color-mix(in srgb, var(--accent) 26%, var(--line));\n  background: var(--rk-wall);\n  padding: 2px;\n  gap: 2px;\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  border-radius: 6px 6px 0 0;\n}\n.rk-room {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  background: var(--surface);\n  padding: 13px 5px 9px;\n  gap: 10px;\n}\n.rk-room::before {\n  position: absolute;\n  content: \"\";\n  left: 20%;\n  right: 20%;\n  top: -3px;\n  height: 3px;\n  border: 1px solid var(--rk-wall);\n  background: var(--surface);\n}\n.rk-room::after {\n  position: absolute;\n  content: \"\";\n  right: 10%;\n  bottom: -2px;\n  height: 20px;\n  width: 20px;\n  border-radius: 0 100% 0 0;\n  border: 1px dashed var(--rk-wall);\n  border-bottom: 0;\n  background: var(--surface);\n  border-left: 2px solid var(--rk-wall);\n}\n.rk-room > div {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 3px;\n}\n.rk-room > b {\n  margin-left: 8px;\n  font-size: 12px;\n}\n[data-rk-slot=\"map\"] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  padding: 6px 2px 4px;\n  gap: 3px;\n  font-size: 12px;\n  box-shadow: none;\n  border-color: transparent;\n}\n.rk-glyph {\n  width: 88%;\n  max-width: 36px;\n  color: color-mix(in srgb, var(--rk) 78%, var(--ink));\n  position: relative;\n  line-height: 0;\n}\n.rk-glyph svg:first-child {\n  width: 100%;\n  height: auto;\n}\n.rk-glyph svg:last-child {\n  position: absolute;\n  left: 50%;\n  top: 66%;\n  transform: translate(-50%, -50%);\n  max-width: 68%;\n}\n.rk-path {\n  padding: 9px 12px;\n  background: var(--tint);\n  color: var(--orbit-secondary);\n  border-radius: 0 0 7px 7px;\n  font-size: 12px;\n}\n.rk-path span {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n}\n.rk-path b {\n  font-weight: 550;\n  color: var(--accent);\n  padding: 4px 9px;\n  background: var(--surface);\n  box-shadow: var(--shadow);\n  border-radius: 6px;\n}\n.rk-badge {\n  color: color-mix(in srgb, var(--rk) 39%, var(--ink));\n  background: color-mix(in srgb, var(--rk) 14%, var(--surface));\n  padding: 4px 7px;\n  font-size: 12px;\n  border-radius: 6px;\n}\n.rk-density {\n  display: flex;\n  gap: 3px;\n  border-radius: 9px;\n  background: var(--soft);\n  padding: 3px;\n}\n.rk-density button {\n  min-height: 29px;\n  border-color: transparent;\n  background: none;\n  box-shadow: none;\n  font-size: 12px;\n  padding: 4px 9px;\n  border-radius: 6px;\n}\n#jump-resources .rk-density button[aria-pressed=\"true\"] {\n  background: var(--surface);\n  border-color: transparent;\n  box-shadow: var(--shadow);\n}\n.rk-cards {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 9px;\n  flex: 1;\n}\n.rk-cards button {\n  flex-direction: column;\n  align-items: start;\n  text-align: start;\n  white-space: normal;\n  font-size: 13px;\n  box-shadow: none;\n  background: var(--subtle);\n  gap: 4px;\n  padding: 11px;\n  min-width: 0;\n}\n.rk-cards span:first-child {\n  font-size: 12px;\n  white-space: nowrap;\n  display: flex;\n  align-items: center;\n}\n.rk-cards strong {\n  font-size: 14px;\n}\n.rk-cards button small {\n  font-size: 11px;\n}\n.rk-cards.rk-compact {\n  align-content: start;\n  gap: 5px;\n}\n.rk-compact button {\n  padding: 7px 10px;\n  min-height: 46px;\n}\n.rk-compact strong {\n  font-size: 12px;\n  font-weight: 500;\n}\n@container kit-body (min-width:334px) {\n  .rk-cards.rk-compact {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .rk-cards.rk-compact button {\n    flex-direction: row;\n    align-items: center;\n    justify-content: space-between;\n  }\n}\n.rk-time {\n  display: flex;\n  flex-direction: column;\n  flex: 1;\n  gap: 4px;\n}\n[data-rk-room] {\n  padding: 7px 11px;\n  background: var(--soft);\n  border-color: transparent;\n  justify-content: space-between;\n  box-shadow: none;\n}\n[data-rk-room] span {\n  font-size: 12px;\n  color: var(--muted);\n  margin-inline-start: auto;\n}\n[data-rk-room][aria-expanded=\"true\"] svg {\n  transform: rotate(-180deg);\n}\n.rk-axis,\n[data-rk-slot=\"time\"] {\n  display: grid;\n  align-items: center;\n  width: 100%;\n  padding: 7px 10px;\n  gap: 10px;\n  grid-template-columns: 40px minmax(0, 1fr) 56px;\n  font-size: 12px;\n}\n.rk-axis {\n  color: var(--muted);\n  padding-block: 1px 6px;\n}\n.rk-axis span:nth-child(2) {\n  display: flex;\n  justify-content: space-between;\n}\n.rk-axis i {\n  font-style: normal;\n}\n[data-rk-slot=\"time\"] {\n  min-height: 36px;\n  box-shadow: none;\n  border-color: transparent;\n  text-align: start;\n}\n[data-rk-slot=\"time\"] > span:last-child,\n.rk-axis span:last-child {\n  text-align: end;\n}\n.rk-track {\n  height: 18px;\n  display: block;\n  position: relative;\n  background: repeating-linear-gradient(\n    to right,\n    var(--line) 0 1px,\n    transparent 1px 25%\n  );\n  border-inline-end: 1px solid var(--line);\n}\n.rk-track::after {\n  content: \"\";\n  position: absolute;\n  left: 31.25%;\n  top: -6px;\n  bottom: -6px;\n  width: 1px;\n  background: var(--ink);\n}\n.rk-track i {\n  display: block;\n  position: absolute;\n  top: 2px;\n  height: 14px;\n  background-color: var(--rk);\n  border-radius: 3px;\n}\n.rk-track i.rk-plan-time {\n  background: repeating-linear-gradient(\n      135deg,\n      var(--rk) 0 1px,\n      transparent 1px 4px\n    )\n    color-mix(in srgb, var(--rk) 15%, transparent);\n}\n.rk-source,\n.rk-target,\n.rk-summary {\n  background: var(--subtle);\n  padding: 15px;\n  border-radius: 11px;\n  display: grid;\n  gap: 6px;\n  align-content: center;\n  font-size: 13px;\n}\n.rk-source {\n  background: linear-gradient(135deg, var(--tint), var(--subtle));\n  border: 1px solid color-mix(in srgb, var(--accent) 24%, var(--line));\n}\n.rk-source small {\n  color: var(--accent);\n  font-weight: 600;\n}\n.rk-summary {\n  gap: 12px;\n}\n.rk-summary b {\n  color: var(--success-ink);\n  display: flex;\n  align-items: center;\n  gap: 7px;\n}\n.rk-summary strong {\n  font-weight: 520;\n}\n@container kit-body (max-width:359px) {\n  .rk-cards {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 7px;\n  }\n  .rk-cards button {\n    padding: 8px 10px;\n  }\n  .rk-legend {\n    font-size: 11px;\n  }\n  .rk-skyline strong {\n    font-size: 13px;\n  }\n  .rk-plan {\n    padding: 12px 7px;\n  }\n  .rk-room {\n    padding: 10px 2px;\n  }\n  .rk-room > div {\n    gap: 1px;\n  }\n}\n@container kit-body (max-width:265px) {\n  .rk-room::after {\n    width: 13px;\n    height: 13px;\n  }\n  .rk-towers {\n    gap: 6px;\n  }\n  .rk-skyline {\n    padding-inline: 3px;\n  }\n  .rk-towers button {\n    padding-inline: 8px;\n  }\n  .rk-meter {\n    gap: 1px;\n  }\n  .rk-room > b {\n    font-size: 11px;\n  }\n}\n@media (pointer: coarse) {\n  #jump-resources :is(button, select) {\n    min-height: 44px;\n  }\n}\n\n/* Object gallery. Fit based on usable content width rather than the window. */\n.rk-cards.rk-gallery {\n  grid-template-columns: repeat(var(--rk-columns,1),minmax(0,1fr));\n  gap: 16px;\n  max-width: calc(var(--rk-columns,1) * 470px);\n  margin-top: 2px;\n}\n.rk-gallery .rk-object {\n  container-type: inline-size;\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n  padding: 14px;\n  border: 1px solid var(--line);\n  border-radius: var(--panel-radius,14px);\n  color: var(--ink);\n  background: var(--surface);\n  min-width: 0;\n  font-size: 13px;\n  font-variant-numeric: tabular-nums;\n  overflow-wrap: anywhere;\n}\n.rk-gallery .rk-line { margin-top: 6px; }\n.rk-gallery .rk-object > small,\n.rk-gallery dt { color: var(--muted); font-size: 12px; }\n.rk-gallery .rk-status {\n  border-radius: 6px;\n  padding: 3px 7px;\n  color: var(--accent);\n  background: var(--tint);\n}\n.rk-gallery .rk-picture {\n  display: grid;\n  place-items: center;\n  position: relative;\n  align-self: center;\n  width: min(100%,320px);\n  aspect-ratio: 1;\n  border-radius: 9px;\n  overflow: hidden;\n  background: var(--subtle);\n}\n.rk-gallery .rk-crop {\n  position: relative;\n  width: 100%;\n  height: 100%;\n  overflow: hidden;\n}\n.rk-gallery .rk-picture img {\n  display: block;\n  width: 100%;\n  height: 100%;\n  max-width: none;\n  object-fit: contain;\n}\n.rk-gallery dl {\n  margin: 0;\n  display: grid;\n  grid-template-columns: repeat(auto-fit,minmax(min(100%,112px),1fr));\n  gap: 10px 8px;\n  padding-top: 6px;\n}\n.rk-gallery dd { margin: 3px 0 0; }\n.rk-gallery .rk-dimensions {\n  margin-top: auto;\n  grid-template-columns: repeat(auto-fit,minmax(min(100%,46px),1fr));\n  text-align: center;\n  padding: 10px 8px;\n  border-radius: 8px;\n  background: var(--subtle);\n}\n.rk-gallery .rk-dimensions dd { font-weight: 580; }\n.rk-gallery .rk-link {\n  align-self: end;\n  flex-direction: row;\n  align-items: center;\n  max-width: 100%;\n}\n.rk-gallery [data-rk-navigate] .rk-link::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  border-radius: var(--panel-radius,14px);\n}\n.rk-gallery [data-rk-navigate]:has(.rk-link:enabled):is(:hover,:focus-within) {\n  border-color: var(--orbit-control-hover);\n  box-shadow: var(--shadow);\n}\n[data-density=\"compact\"] .rk-gallery .rk-object { padding: 10px; gap: 5px; }\n[data-density=\"compact\"] .rk-gallery .rk-picture { width: min(100%,206px); }\n\n\n#jump-resources [data-portable-panel] button {white-space:normal;overflow-wrap:anywhere}\n#jump-resources [data-portable-panel] .rk-towers section {display:grid;grid-template-rows:auto;padding:6px}\n#jump-resources [data-portable-panel] .rk-towers button span:first-child {gap:6px;flex-wrap:wrap}\n#jump-resources [data-portable-panel] .rk-towers button {gap:12px}\n#jump-resources [data-portable-panel] .rk-meter {display:flex}\n#jump-resources [data-portable-panel] .rk-meter i {\n  background:linear-gradient(90deg,var(--accent) var(--usage),var(--line) var(--usage));\n  mask:repeating-linear-gradient(90deg,black 0 calc(5% - 1px),transparent calc(5% - 1px) 5%);\n}\n#jump-resources [data-portable-panel] .rk-track::after {display:none}\n#jump-resources [data-portable-panel] .rk-track i {background-color:var(--accent)}\n#jump-resources [data-portable-panel] [data-rk-slot=\"time\"] {grid-template-columns:minmax(0,1fr) minmax(0,2fr)}\n#jump-resources [data-portable-panel] [data-rk-slot=\"time\"] small {grid-column:1/-1;text-align:end}\n#jump-resources [data-portable-panel] .rk-rooms,\n#jump-resources [data-portable-panel] .rk-towers,\n#jump-resources [data-portable-panel] .rk-cards {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,166px),1fr));gap:10px}\n#jump-resources [data-portable-panel] .rk-room .rk-cards {grid-template-columns:repeat(auto-fit,minmax(min(100%,115px),1fr))}\n#jump-resources [data-portable-panel] .rk-cards span {white-space:normal}\n#jump-resources [data-portable-panel] .rk-cards button {height:auto;min-height:62px}\n#jump-resources [data-portable-panel] .rk-room::before, #jump-resources [data-portable-panel] .rk-room::after {display:none}\n#jump-resources [data-portable-panel] button[data-static] {opacity:1;cursor:default}\n#jump-resources [data-portable-panel] .rk-zones button>span:first-child {display:grid;text-align:start;gap:2px}\n#jump-resources [data-portable-panel] .rk-towers,\n#jump-resources #res-cards[data-portable-panel] .rk-cards {grid-template-columns:repeat(auto-fit,minmax(min(100%,138px),1fr))}";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;
  // Inlined into the standalone packs. The catalog never supplies content.
// Keep business commands out of the visual surface. Only the host may execute one.
function portableView(props, render, afterMount) {
  const content = props.content;
  const commands = [];
  const text = (value) => esc(String(value ?? ""));
  const key = (v) => Number.isFinite(v) || (typeof v === "string" && v.trim().length > 0);
  const visible = (item) => item?.visible !== false && item?.authorized !== false && item?.readable !== false && !item?.private && !item?.masked && !item?.hidden && !item?.sensitive;
  if (!content || typeof content !== "object" || Array.isArray(content))
    throw TypeError("content 需要对象，不能回退到演示数据");
  function records(rows) {
    if (!Array.isArray(rows)) throw TypeError("请提供数组");
    const keys = new Set();
    return rows.filter(visible).map((r) => {
      if (!key(r?.id) || keys.has(String(r.id)) || !key(r.label))
        throw TypeError("每项都需要唯一 id 和非空 label");
      keys.add(String(r.id));
      return r;
    });
  }
  function command(row, group) {
    const a = row.action;
    if (!a || !visible(a)) return null;
    const scopes = [props, content, group, row, a];
    const navigation = a.readOnly === true;
    if (!navigation && (a.authorized !== true || scopes.some(s => s?.readOnly))) return null;
    if (!key(a.id) || !key(a.label)) throw TypeError("操作需要 id 和 label");
    const detail = { id:a.id };
    if (row.id != null) detail.value = row.id;
    if (group) detail.group = group.id;
    const enabled = () => scopes.every(s => visible(s) && !s?.disabled && !s?.busy)
      && (navigation ? a.readOnly === true : a.authorized === true && !scopes.some(s => s?.readOnly));
    const index = commands.push(() => {
      if (enabled() && typeof originalEmit === "function")
        originalEmit(navigation ? "navigate" : "request", { ...detail });
    }) - 1;
    return {
      label: text(a.label), navigation,
      attrs: `type="button" data-view-command="${index}"${enabled() ? "" : " disabled"}`,
    };
  }
  return {
    renderItem(id) {
      commands.length = 0;
      if (!visible(props) || !visible(content)) return "";
      return render(id, content, { text, key, records, command, visible });
    },
    bindItem(root) {
      const buttons = root.querySelectorAll("[data-view-command]");
      root.dataset.viewCommands = String(commands.length);
      buttons.forEach(b => b.onclick = commands[Number(b.dataset.viewCommand)]);
      const dispose = afterMount?.(root);
      return () => {
        buttons.forEach(b => b.onclick = null);
        dispose?.();
      };
    },
  };
}

// Reuse the catalog frame, including its container breakpoints. A context
// switch may change the row labels, never grant the source demo's actions.
function portablePanel(props, render, afterMount) {
  let rows;
  return portableView(props, (id, c, tools) => {
    const { text, key, records, command } = tools;
    rows = records(c.rows);
    function requireField(ok, message) {
      if (!ok) throw TypeError(id+" · "+message);
    }
    const controls = new Map();
    for (const row of rows) {
      const a = row.action;
      requireField(!a || (a.id==="open" && a.readOnly===true), "仅支持按对象键打开");
      const handle = command(row);
      const pressed = row.id===props.selected;
      controls.set(row, (handle?.attrs ?? 'type="button" disabled data-static')+
        ' data-id="'+text(row.id)+'" aria-pressed="'+pressed+'"');
    }
    const label = props.title ?? c.label;
    const title = key(label) && props.showTitle!==false ? '<h3>'+text(label)+'</h3>' : "";
    const body = rows.length ? render(id, c, rows, {
      ...tools, requireField, attrs:r=>controls.get(r),
      amount:n=>Number.isFinite(n) && n>=0,
      note:r=>key(r.note) ? text(r.note) : ""
    }) : '<small role="status">'+text(c.empty ?? "暂无记录")+'</small>';
    return '<div class="kit-grid" style="grid-template-columns:minmax(0,1fr)">'+
      '<article class="kit-cell'+(title?"":" original-bare")+'" id="'+id+'" data-portable-panel>'+
      title+'<div class="kit-body">'+body+'</div></article></div>';
  }, root => afterMount?.(root,rows));
}

// Shared by both calendar views. Positions use civil days in UTC and an
// inclusive end. Neither office hours nor weekdays are presumed.
function portableDays(rows) {
  function day(value) {
    const stamp=Date.parse(value);
    if(typeof value!=="string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0,10)!==value)
      throw TypeError("区间需提供有效的 YYYY-MM-DD 日期");
    return stamp/86400000;
  }
  const bars=rows.map(r=>{
    const begin=day(r.start), end=day(r.end);
    if(end<begin)throw TypeError("结束日期不能早于开始日期");
    return {r,begin,end};
  });
  const min=bars.reduce((n,b)=>Math.min(n,b.begin),Infinity);
  const max=bars.reduce((n,b)=>Math.max(n,b.end),-Infinity);
  const size=max-min+1;
  return {start:new Date(min*86400000).toISOString().slice(0,10),end:new Date(max*86400000).toISOString().slice(0,10),
    size,bars:bars.map(({r,begin,end})=>({r,left:(begin-min)/size*100,width:(end-begin+1)/size*100}))};
}

// A review is a request to the host, never a local change of business state.
// The source system re-checks version, permissions and conflicts on submission.
function portableReview(props,id){
  let rows, origin, c, request;
  const allowed=o=>o && o.authorized!==false && o.visible!==false && o.readable!==false &&
    !o.hidden && !o.private && !o.masked && !o.sensitive && !o.busy && !o.disabled;
  const transfer=id==="res-transfer";
  return portableView(props, (component,data,{records,key,text})=>{
    c=data;
    const label=key(c.label)?text(c.label):"";
    if(component!==id || !label || !Array.isArray(c.rows) || !key(c.version))throw TypeError("请提供标题、版本和待复核数据");
    rows=records(c.rows.filter(allowed));
    let body;
    if(transfer){
      origin=c.source;
      if(!allowed(origin)||!key(origin.id)||!key(origin.label)||!key(c.record))
        throw TypeError("请提供可见的当前归属和对象");
      rows=rows.filter(r=>r.available===true && r.authorized===true && String(r.id)!==String(origin.id));
      body='<div class="rk-source"><small>当前归属</small><b>'+text(origin.label)+'</b></div>'+
        '<label class="rk-target-select">目标<select data-target><option disabled selected value="">请选择</option>'+
        rows.map((r,i)=>'<option value="'+i+'">'+text(r.label)+'</option>').join("")+'</select></label>';
    }else {
      if(rows.length!==c.rows.length || rows.some(r=>!key(r.before)||!key(r.after)))throw TypeError("必须能够核对全部变更");
      body='<div class="wf-changes"><div><small>对象</small><small>当前</small><small>拟变更</small></div>'+
        rows.map(r=>'<div><span>'+text(r.label)+'</span><span>'+text(r.before)+'</span><b>'+text(r.after)+'</b></div>').join("")+'</div>';
    }
    const empty=transfer?"暂无可选目标":"暂无变更";
    const title=props.showTitle===false?"":'<h3>'+label+'</h3>';
    request=transfer?"转移":"变更";
    return '<div class="kit-grid" style="grid-template-columns:minmax(0,1fr)"><article class="kit-cell" id="'+id+'">'+title+
      '<div class="kit-body">'+body+'<small role="status">'+text(rows.length?c.note||"":empty)+'</small>'+
      '<div class="'+(transfer?"rk-confirm":"wf-line")+'"><button type="button" data-cancel hidden>取消</button>'+
      '<button class="'+(transfer?"primary":"wf-primary")+'" type="button" data-confirm disabled>核对'+request+'</button></div></div></article></div>';
  },root=>{
    const select=root.querySelector("[data-target]"),accept=root.querySelector("[data-confirm]"),cancel=root.querySelector("[data-cancel]");
    if(!accept)return;
    const sourceKey=origin?.id,recordKey=c.record;
    const snapshot=rows.map(({id,before,after})=>({id,before,after}));
    const stillCurrent=(r,i)=>c.rows?.includes(r) && r.id===snapshot[i].id &&
      r.before===snapshot[i].before && r.after===snapshot[i].after;
    const status=root.querySelector("[role=status]");
    const writable=o=>allowed(o) && !o.readOnly;
    const version=c.version, target=()=>select?.value?rows[Number(select.value)]:null;
    const permitted=()=>writable(props)&&writable(c)&&c.authorized===true && c.version===version && rows.length>0 &&
      (transfer ? writable(origin)&&c.source===origin&&origin.id===sourceKey&&c.record===recordKey&&
        writable(target())&&target().available===true&&target().authorized===true&&stillCurrent(target(),Number(select.value)) :
        rows.every(writable)&&c.rows.length===rows.length&&rows.every(stillCurrent));
    const reset=()=>{
      cancel.hidden=true; accept.textContent="核对"+request;accept.disabled=!permitted();
      if(select)select.disabled=!writable(c)||!writable(props)||c.authorized!==true||!rows.length;
      if(rows.length)status.textContent=c.note||"";
    };
    reset();
    if(select)select.onchange=reset;
    cancel.onclick=reset;
    accept.onclick=()=>{
      if(!permitted())return reset();
      if(cancel.hidden){
        if(select)select.disabled=true;
        status.textContent=transfer?origin.label+" → "+target().label:"待确认 "+rows.length+" 项";
        cancel.hidden=false;accept.textContent="确认"+request;
        return;
      }
      const payload=transfer?{action:"transfer",version,id:c.record,from:origin.id,to:target().id}:
        {action:"apply",version,changes:rows.map(({id,before,after})=>({id,before,after}))};
      accept.disabled=true;cancel.hidden=true;
      status.textContent="等待业务系统确认";
      originalEmit("request",payload);
    };
    return ()=>{accept.onclick=cancel.onclick=null;if(select)select.onchange=null;};
  });
}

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
  return orbitResourcesKit;
}
