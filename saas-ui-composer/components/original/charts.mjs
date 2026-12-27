// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* Extend the catalog's chart section with the product's existing surface and palette roles. */\n#oc-analysis {\n  display: grid;\n  gap: var(--gap);\n  margin-top: 28px;\n  font-variant-numeric: tabular-nums;\n}\n.oc-toolbar,\n.oc-toolbar > div:first-child,\n.oc-head,\n.oc-caption,\n.oc-previous,\n.oc-key,\n.oc-scale {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 6px 12px;\n}\n.oc-toolbar > div:first-child {\n  justify-content: start;\n}\n.oc-toolbar b {\n  font-size: 16px;\n}\n.oc-head {\n  margin-bottom: 14px;\n}\n.oc-pulse,\n.oc-bottom {\n  display: grid;\n  gap: var(--gap);\n  grid-template-columns: minmax(282px, 1fr) minmax(0, 2fr);\n}\n.oc-bottom {\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n}\n.oc-bottom > section,\n.oc-goal,\n.oc-bridge,\n.oc-bins button,\n.oc-step {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n}\n#oc-analysis button[data-chart-source],\n.oc-list button {\n  background: transparent;\n  color: var(--ink);\n  box-shadow: none;\n  padding: 0;\n  border: none;\n  white-space: normal;\n  font-variant-numeric: inherit;\n}\n#oc-analysis button[data-chart-source]:is(:hover:enabled, :focus-visible),\n.oc-list button:is(:hover:enabled, :focus-visible) {\n  background: var(--soft);\n}\n.oc-goal {\n  padding-right: var(--gap);\n  border-right: 1px solid var(--line);\n}\n.oc-goal > button {\n  flex: 1;\n  flex-direction: column;\n  gap: 7px;\n}\n.oc-goal > small {\n  margin-top: 3px;\n  text-align: center;\n}\n.oc-gauge {\n  display: grid;\n  width: min(87%, 240px);\n}\n.oc-gauge > svg,\n.oc-gauge > span {\n  grid-area: 1 / 1;\n  width: 100%;\n}\n.oc-gauge > span {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: end;\n}\n.oc-gauge strong {\n  font-size: clamp(26px, 3.4cqw, 38px);\n  line-height: 1.28;\n  letter-spacing: -0.04em;\n}\n.oc-caption {\n  font-size: 14px;\n  font-weight: 550;\n  letter-spacing: -0.01em;\n}\n.oc-bridge {\n  padding-left: 4px;\n}\n.oc-previous {\n  justify-content: flex-start;\n  font-size: 13px;\n  color: var(--muted);\n  gap: 3px 20px;\n}\n.oc-previous b {\n  color: var(--ink);\n  font-size: 16px;\n  margin-inline-start: 3px;\n}\n.oc-step-grid {\n  flex: 1;\n  min-height: 162px;\n  margin-top: 12px;\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  --oc-top-gap: 29px;\n  --oc-foot-gap: 32px;\n  --oc-h: clamp(30px, 4.5cqw, 90px);\n}\n#oc-analysis .oc-step {\n  position: relative;\n  justify-content: end;\n  gap: 0;\n}\n.oc-step > span {\n  position: absolute;\n  inset: var(--oc-top-gap) 0 var(--oc-foot-gap);\n}\n.oc-step > span::after {\n  content: \"\";\n  position: absolute;\n  inset: auto 0 var(--oc-zero);\n  height: 1px;\n  background: var(--line);\n}\n.oc-step i,\n.oc-step b,\n.oc-step u {\n  position: absolute;\n  display: block;\n}\n.oc-step i {\n  width: var(--oc-h);\n  bottom: var(--oc-floor);\n  height: var(--oc-height);\n  min-height: 2px;\n  background: var(--chart-2);\n  border-radius: 4px;\n  left: 50%;\n  transform: translateX(-50%);\n}\n.oc-step.oc-minus i {\n  background: var(--chart-3);\n}\n.oc-step:last-child i {\n  background: var(--accent);\n}\n.oc-step b {\n  font-size: 13px;\n  bottom: calc(var(--oc-top) + 5px);\n  width: 100%;\n  text-align: center;\n  letter-spacing: -0.01em;\n}\n.oc-step small {\n  line-height: 26px;\n}\n.oc-step u {\n  bottom: var(--oc-stop);\n  left: calc(50% + var(--oc-h) / 2);\n  width: calc(100% - var(--oc-h));\n  border-top: 1px dashed color-mix(in srgb, var(--ink) 40%, transparent);\n}\n.oc-bins {\n  flex: 1;\n  min-height: 164px;\n  display: grid;\n  grid-template-columns: repeat(6, minmax(0, 1fr));\n  position: relative;\n}\n#oc-analysis .oc-bins button {\n  position: relative;\n  justify-content: end;\n  gap: 5px;\n  padding-bottom: 27px;\n}\n.oc-bins button small {\n  position: absolute;\n  bottom: 2px;\n}\n.oc-bins i {\n  display: flex;\n  flex-direction: column;\n  gap: 0;\n  width: clamp(16px, 2.35cqw, 54px);\n  border-radius: 4px 4px 0 0;\n  overflow: hidden;\n}\n.oc-bins::after {\n  content: \"\";\n  position: absolute;\n  inset: auto 0 26px;\n  height: 1px;\n  background: var(--line);\n}\n.oc-key,\n.oc-scale {\n  font-size: 12px;\n  margin-top: 13px;\n  color: var(--muted);\n  gap: 4px 12px;\n}\n.oc-key {\n  justify-content: start;\n}\n.oc-key span {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n}\n.oc-histo .oc-key i {\n  width: 8px;\n  height: 8px;\n  border-radius: 2px;\n}\n.oc-histo .oc-key small {\n  margin-left: auto;\n}\n.oc-boxes {\n  flex: 1;\n  display: grid;\n  gap: 4px;\n}\n#oc-analysis .oc-boxes button {\n  display: grid;\n  grid-template-columns: 1fr;\n  padding: 7px 12px;\n  min-height: 52px;\n  gap: 6px;\n}\n.oc-boxes button > span:first-child {\n  display: flex;\n  justify-content: space-between;\n}\n.oc-box {\n  display: block;\n  height: 14px;\n  position: relative;\n  background: linear-gradient(to right, var(--line), var(--line)) left center / 100% 1px no-repeat;\n}\n.oc-box i,\n.oc-box u,\n.oc-box b {\n  position: absolute;\n}\n.oc-box i {\n  border-inline: 1px solid var(--muted);\n  height: 10px;\n  top: 2px;\n  background: linear-gradient(to right, var(--muted), var(--muted)) left center / 100% 1px no-repeat;\n}\n.oc-box u {\n  background: color-mix(in srgb, var(--oc-color) 56%, var(--surface));\n  border: 1px solid var(--oc-color);\n  border-radius: 3px;\n  top: 0;\n  bottom: 0;\n}\n.oc-box b {\n  background: var(--ink);\n  width: 2px;\n  top: -2px;\n  bottom: -2px;\n}\n.oc-cross {\n  flex: 1;\n  display: grid;\n  grid-template-columns: auto repeat(3, minmax(0, 1fr));\n  grid-template-rows: auto repeat(3, 1fr);\n  text-align: center;\n  gap: 6px;\n  align-items: center;\n}\n.oc-cross > small:nth-child(4n + 1) {\n  padding-right: 4px;\n}\n#oc-analysis .oc-cross button {\n  border-radius: 6px;\n  font-size: 13px;\n  height: 100%;\n  background: color-mix(in srgb, var(--accent) var(--oc-depth), var(--soft));\n}\n#oc-analysis .oc-cross button:is(:hover:enabled, :focus-visible) {\n  background: color-mix(in srgb, var(--accent) var(--oc-depth), var(--soft));\n  box-shadow: inset 0 0 0 1px var(--accent);\n}\n.oc-heat .oc-key {\n  justify-content: end;\n  gap: 7px;\n}\n.oc-heat .oc-key i {\n  width: 80px;\n  height: 8px;\n  border-radius: 3px;\n  background: linear-gradient(\n    to right,\n    var(--soft),\n    color-mix(in srgb, var(--accent) 24%, var(--soft))\n  );\n}\n.oc-detail {\n  padding: 18px 22px;\n}\n.oc-detail > .segmented {\n  margin-bottom: 14px;\n}\n.oc-detail > small,\n.oc-detail > strong {\n  display: block;\n}\n.oc-detail > strong {\n  font-size: 26px;\n  letter-spacing: -0.04em;\n  margin: 3px 0;\n}\n.oc-detail > p {\n  font-size: 13px;\n  color: var(--muted);\n}\n.oc-list {\n  display: grid;\n  gap: 2px;\n  border-top: 1px solid var(--line);\n  padding-top: 8px;\n  margin: 16px -10px 0;\n}\n.oc-list button {\n  padding: 10px 12px;\n  text-align: left;\n  gap: 10px;\n}\n.oc-list button > span:nth-last-child(3) {\n  flex: 1;\n}\n.oc-list b {\n  white-space: nowrap;\n}\n.oc-list small {\n  display: block;\n  margin-top: 2px;\n}\n.oc-list button > svg:last-child {\n  color: var(--muted);\n}\n@container surface (max-width:1050px) {\n  .oc-bottom {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .oc-heat {\n    grid-column: 1/-1;\n  }\n  .oc-cross {\n    gap: 5px;\n  }\n  #oc-analysis .oc-cross button {\n    min-height: 42px;\n  }\n}\n@container surface (max-width:740px) {\n  .oc-pulse {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .oc-goal {\n    border-right: 0;\n    border-bottom: 1px solid var(--line);\n    padding: 0 0 16px;\n  }\n  .oc-bridge {\n    padding: 0;\n  }\n  .oc-bottom {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .oc-toolbar > div:first-child {\n    gap: 4px 12px;\n  }\n  .oc-toolbar .segmented {\n    margin-top: 6px;\n  }\n}\n@container surface (max-width:425px) {\n  .oc-step b {\n    font-size: 12px;\n    letter-spacing: -0.04em;\n  }\n  .oc-previous b {\n    font-size: 14px;\n  }\n  .oc-previous {\n    gap: 3px 9px;\n  }\n  .oc-key {\n    gap: 4px 7px;\n  }\n  .oc-list button {\n    gap: 6px;\n  }\n  .oc-list button > svg:last-child {\n    display: none;\n  }\n}\n@container surface (max-width:345px) {\n  .oc-step b {\n    font-size: 11px;\n    letter-spacing: -0.06em;\n  }\n  #oc-analysis .oc-cross button {\n    font-size: 12px;\n  }\n  .oc-cross {\n    gap: 4px;\n  }\n  .oc-cross > small:nth-child(4n + 1) {\n    padding-right: 0;\n  }\n}\n@media (forced-colors: active) {\n  .oc-step i,\n  .oc-bins u,\n  .oc-box u {\n    background: Highlight;\n    forced-color-adjust: none;\n  }\n  #oc-analysis .oc-cross button {\n    border: 1px solid ButtonText;\n  }\n}\n\n/* Daily comparison. Keep the readout off the marks at every width. */\n#jump-charts .oq-jump {\n  vertical-align: middle;\n  margin-left: 12px;\n  padding: 3px 8px;\n  min-height: 28px;\n  gap: 5px;\n  font-size: 13px;\n  color: var(--accent);\n}\n#oc-quality {\n  margin-block: 28px;\n  scroll-margin-top: 74px;\n  container: daily / inline-size;\n  font-variant-numeric: tabular-nums;\n  border-radius: var(--expr-radius);\n  --oq-rule: color-mix(in srgb, var(--muted) calc(var(--expr-divider) * 39%), transparent);\n}\n#oc-quality + #lib-charts .lib-range {\n  margin-top: 0;\n}\n.oq-toolbar,\n.oq-toolbar label,\n.oq-summary,\n.oq-legend,\n.oq-legend span,\n.oq-day,\n.oq-amount > div > div {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n.oq-toolbar,\n.oq-summary,\n.oq-legend {\n  flex-wrap: wrap;\n  gap: 12px 20px;\n}\n.oq-toolbar {\n  border-bottom: 1px solid var(--oq-rule);\n  padding-bottom: calc(10px + var(--expr-row));\n}\n#oc-quality h3 {\n  margin: 0 auto 0 0;\n  font-size: var(--expr-title);\n  font-weight: var(--expr-weight);\n}\n.oq-toolbar label {\n  color: var(--muted);\n  font-size: 12px;\n}\n.oq-toolbar select {\n  color: var(--ink);\n  min-height: 35px;\n}\n.oq-body {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) clamp(226px, 22%, 310px);\n  margin-top: calc(12px + var(--expr-row));\n  gap: clamp(18px, 2.6cqw, 48px);\n}\n.oq-summary {\n  align-items: end;\n  justify-content: space-between;\n}\n.oq-summary strong,\n.oq-amount strong {\n  display: block;\n  margin-top: 4px;\n  font-family: var(--expr-numeric);\n  font-size: var(--expr-figure);\n  font-weight: var(--expr-weight);\n  letter-spacing: var(--expr-tracking);\n  line-height: 1.15;\n}\n.oq-legend {\n  gap: 6px 16px;\n  font-size: 12px;\n  color: var(--orbit-secondary);\n  margin-bottom: 4px;\n}\n.oq-legend span {\n  gap: 6px;\n}\n.oq-legend span::before {\n  content: \"\";\n  width: 18px;\n  border-top: var(--chart-stroke) solid var(--accent);\n}\n.oq-legend span:nth-child(2)::before {\n  border-top: 2px dashed var(--chart-2-ink);\n}\n.oq-legend span:last-child::before {\n  border-top: 2px dotted var(--muted);\n}\n.oq-main {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  gap: calc(12px + var(--expr-row));\n}\n.oq-plot {\n  flex: 1;\n  position: relative;\n  min-height: clamp(230px, 21cqw, 350px);\n  cursor: crosshair;\n  touch-action: pan-y;\n  border-radius: 4px;\n}\n.oq-plot svg {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n}\n.oq-plot text {\n  font: 12px var(--expr-numeric);\n  fill: var(--muted);\n}\n.oq-reading {\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  padding: clamp(14px, 1.8cqw, 24px);\n  background: color-mix(in srgb, var(--muted) 6%, var(--surface));\n  border-radius: max(0px, var(--expr-radius) - 4px);\n}\n.oq-day {\n  gap: 6px;\n  font-size: 13px;\n}\n.oq-day b {\n  margin-right: auto;\n  font-weight: 550;\n}\n.oq-day button {\n  min-width: 34px;\n  padding: 4px;\n  min-height: 32px;\n}\n.oq-amount strong {\n  font-size: var(--expr-muted-figure);\n  margin: 0 0 3px;\n}\n.oq-amount > div {\n  padding-top: calc(var(--expr-row) + 4px);\n  margin-top: 14px;\n  border-top: 1px solid var(--oq-rule);\n  display: grid;\n  gap: var(--expr-row);\n  color: var(--muted);\n  font-size: 13px;\n}\n.oq-amount > div > div {\n  justify-content: space-between;\n}\n.oq-amount b {\n  color: var(--ink);\n  font-family: var(--expr-numeric);\n  font-weight: var(--expr-weight);\n}\n.oq-drill {\n  margin-top: auto;\n}\n#oc-quality .lib-empty {\n  min-height: 308px;\n}\n@container surface (max-width: 695px) {\n  #lib-charts .lib-range {\n    margin-top: 0;\n    justify-content: start;\n  }\n}\n@container daily (max-width: 780px) {\n  .oq-body {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .oq-reading {\n    display: grid;\n    grid-template-columns: minmax(172px, 1fr) minmax(0, 2fr);\n    gap: 12px 24px;\n  }\n  .oq-day,\n  .oq-drill {\n    grid-column: 1;\n  }\n  .oq-amount {\n    grid-column: 2;\n    grid-row: 1/3;\n  }\n  .oq-amount > div {\n    margin-top: 6px;\n    padding-top: 6px;\n    gap: 3px;\n  }\n  .oq-toolbar {\n    gap: 10px;\n    justify-content: space-between;\n  }\n  #oc-quality h3 {\n    width: 100%;\n  }\n}\n@container daily (max-width: 510px) {\n  .oq-toolbar label {\n    display: grid;\n    gap: 4px;\n    flex: 1;\n    min-width: 0;\n  }\n  .oq-toolbar .segmented {\n    width: 100%;\n  }\n  .oq-toolbar .segmented button {\n    flex: 1;\n  }\n  .oq-summary strong {\n    font-size: min(var(--expr-figure), 39px);\n  }\n  .oq-reading {\n    display: flex;\n  }\n  .oq-main {\n    gap: 10px;\n  }\n  .oq-plot {\n    min-height: 192px;\n  }\n  .oq-legend {\n    gap: 6px 10px;\n  }\n}\n@media (forced-colors: active) {\n  .oq-plot text, .oq-bar { fill: CanvasText; }\n  .oq-plot path:not(.oq-bar, .oq-area) { stroke: CanvasText; }\n  .oq-plot circle { fill: Highlight; }\n  .oq-area { fill: none; }\n}\n\n.oq-window {\n  display: flex;\n  align-items: center;\n  gap: 4px 12px;\n  flex-wrap: wrap;\n  border-top: 1px solid var(--oq-rule);\n  padding-top: 8px;\n  font-size: 12px;\n  color: var(--muted);\n  font-variant-numeric: tabular-nums;\n}\n.oq-window .plain { min-height: 32px; color:var(--accent); font-size: inherit; }\n.oq-window .oq-peak[hidden] { display: none; }\n.oq-window .oq-anchor { margin-left: auto; }\n.oq-window .oq-peak[hidden] + span { color: var(--ink); font-weight: 560; }\n.oq-plot { user-select:none; -webkit-user-select:none; }\n@container daily (max-width:630px) {\n  .oq-window .oq-peak:not([hidden]) + span { display: none; }\n}";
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
  const OrbitComponents={expressions:{"swiss":{"name":"瑞士现代","type":"标题与大数字沿同一基线，单位降一级。","surface":"平面网格用粗细横线分层，轴标签贴近数据。","tokens":{"expr-numeric":"Helvetica Neue,Arial,sans-serif","expr-title":"18px","expr-weight":"650","expr-tracking":"-0.045em","expr-divider":"0.9","expr-stroke":"2px","expr-radius":"2px","expr-row":"8px","expr-figure":"46px","expr-muted-figure":"29px"}},"bauhaus":{"name":"包豪斯","type":"短标题与数字形成明确的大小对比。","surface":"用几何标记区分可比较的类别，保留文字图例和统一尺度。","tokens":{"expr-numeric":"Helvetica Neue,Arial,sans-serif","expr-title":"17px","expr-weight":"700","expr-tracking":"-0.035em","expr-divider":"0.7","expr-stroke":"3px","expr-radius":"6px","expr-row":"10px","expr-figure":"46px","expr-muted-figure":"30px"}},"japanese":{"name":"日式极简","type":"正文轻重两级，短注紧跟对象。","surface":"同组共底，组间留白，边界只用在可操作部位。","tokens":{"expr-numeric":"Helvetica Neue,Arial,sans-serif","expr-title":"16px","expr-weight":"500","expr-tracking":"-0.01em","expr-divider":"0.36","expr-stroke":"1.5px","expr-radius":"8px","expr-row":"12px","expr-figure":"36px","expr-muted-figure":"24px"}},"nordic":{"name":"北欧现代","type":"短标题、舒展行距，说明和主值分行。","surface":"分区用柔和表面，独立控件轻微抬高，行内保持平面。","tokens":{"expr-numeric":"Helvetica Neue,Arial,sans-serif","expr-title":"18px","expr-weight":"550","expr-tracking":"-0.025em","expr-divider":"0.45","expr-stroke":"2px","expr-radius":"18px","expr-row":"11px","expr-figure":"40px","expr-muted-figure":"26px"}},"editorial":{"name":"当代编辑","type":"大标题与短摘要构成导读，正文限制行长。","surface":"用不等宽分栏和细线区分主文、注释与来源。","tokens":{"expr-numeric":"Helvetica Neue,Arial,sans-serif","expr-title":"20px","expr-weight":"600","expr-tracking":"-0.04em","expr-divider":"0.62","expr-stroke":"1.5px","expr-radius":"4px","expr-row":"12px","expr-figure":"48px","expr-muted-figure":"28px"}},"instrument":{"name":"精密仪表","type":"等宽读数，单位和小数位固定。","surface":"面板共享刻度，读数贴近对象，通过形状和文字区分状态。","tokens":{"expr-numeric":"SF Mono,Menlo,Consolas,monospace","expr-title":"15px","expr-weight":"600","expr-tracking":"0em","expr-divider":"0.8","expr-stroke":"1px","expr-radius":"4px","expr-row":"6px","expr-figure":"34px","expr-muted-figure":"27px"}},"ledger":{"name":"金融账簿","type":"金额按小数位对齐，负号、单位与币种留槽。","surface":"流水平铺，合计行加重分隔，差额附上下文。","tokens":{"expr-numeric":"Helvetica Neue,Arial,sans-serif","expr-title":"15px","expr-weight":"550","expr-tracking":"-0.01em","expr-divider":"0.8","expr-stroke":"1px","expr-radius":"5px","expr-row":"7px","expr-figure":"36px","expr-muted-figure":"28px"}},"refined":{"name":"现代精致","type":"主值收紧字距，辅助值降一级，标签与单位对齐。","surface":"同组内容共用表面，轻边界只分隔独立问题。","tokens":{"expr-numeric":"Helvetica Neue,Arial,sans-serif","expr-title":"17px","expr-weight":"600","expr-tracking":"-0.04em","expr-divider":"0.65","expr-stroke":"2px","expr-radius":"14px","expr-row":"9px","expr-figure":"44px","expr-muted-figure":"29px"}},"airy":{"name":"轻盈通透","type":"主值略轻，正文留足行距。","surface":"通过柔和明度和间隔分区，浮层与文字保持可读的实底。","tokens":{"expr-numeric":"Helvetica Neue,Arial,sans-serif","expr-title":"17px","expr-weight":"500","expr-tracking":"-0.035em","expr-divider":"0.34","expr-stroke":"2px","expr-radius":"20px","expr-row":"10px","expr-figure":"43px","expr-muted-figure":"30px"}},"finance":{"name":"高级金融","type":"总额优先，币种与小数点有稳定位置。","surface":"重点表面收于主值，明细以细分隔和固定列轴便于复核。","tokens":{"expr-numeric":"Georgia,Times New Roman,serif","expr-title":"16px","expr-weight":"550","expr-tracking":"-0.025em","expr-divider":"0.72","expr-stroke":"1px","expr-radius":"12px","expr-row":"9px","expr-figure":"42px","expr-muted-figure":"31px"}},"data":{"name":"现代数据","type":"等宽数字紧邻基准和单位，比较值保持可读。","surface":"刻度和细线共用对齐轴，突出选中点并常显关键读数。","tokens":{"expr-numeric":"SF Mono,Menlo,Consolas,monospace","expr-title":"16px","expr-weight":"600","expr-tracking":"-0.03em","expr-divider":"0.55","expr-stroke":"1px","expr-radius":"9px","expr-row":"8px","expr-figure":"39px","expr-muted-figure":"32px"}},"productivity":{"name":"专业生产力","type":"短标题和状态同排，等宽数字便于连续核对。","surface":"工具条沿操作轴对齐，常用列表用细分隔和清晰的选中标记。","tokens":{"expr-numeric":"SF Mono,Menlo,Consolas,monospace","expr-title":"15px","expr-weight":"600","expr-tracking":"-0.02em","expr-divider":"0.58","expr-stroke":"1.5px","expr-radius":"8px","expr-row":"7px","expr-figure":"36px","expr-muted-figure":"27px"}},"brand":{"name":"精品品牌","type":"沿用已确认的品牌字形，主值与短标题拉开字阶。","surface":"让一个主区承载品牌细节，辅助区收敛到正文与分隔，保持业务控件清楚。","tokens":{"expr-numeric":"Georgia,Times New Roman,serif","expr-title":"19px","expr-weight":"550","expr-tracking":"-0.045em","expr-divider":"0.42","expr-stroke":"2.5px","expr-radius":"16px","expr-row":"11px","expr-figure":"48px","expr-muted-figure":"28px"}}},chartTokens:key=>({"swiss":{"chart-stroke":"2px","chart-dot":"3px","chart-bar":"64%","chart-radius":"0px","chart-grid-opacity":"0.3","chart-area-opacity":"0","chart-dash":"6 3","chart-curve":"linear"},"bauhaus":{"chart-stroke":"3px","chart-dot":"4px","chart-bar":"72%","chart-radius":"0px","chart-grid-opacity":"0.22","chart-area-opacity":"0.1","chart-dash":"8 4","chart-curve":"linear"},"japanese":{"chart-stroke":"1.5px","chart-dot":"2.5px","chart-bar":"50%","chart-radius":"1px","chart-grid-opacity":"0.16","chart-area-opacity":"0","chart-dash":"3 3","chart-curve":"linear"},"nordic":{"chart-stroke":"2px","chart-dot":"3px","chart-bar":"56%","chart-radius":"5px","chart-grid-opacity":"0.18","chart-area-opacity":"0.1","chart-dash":"5 4","chart-curve":"monotone"},"editorial":{"chart-stroke":"1.5px","chart-dot":"3px","chart-bar":"62%","chart-radius":"0px","chart-grid-opacity":"0.24","chart-area-opacity":"0.08","chart-dash":"6 4","chart-curve":"linear"},"instrument":{"chart-stroke":"1.5px","chart-dot":"2px","chart-bar":"76%","chart-radius":"0px","chart-grid-opacity":"0.34","chart-area-opacity":"0","chart-dash":"3 2","chart-curve":"linear"},"ledger":{"chart-stroke":"1.5px","chart-dot":"2.5px","chart-bar":"68%","chart-radius":"0px","chart-grid-opacity":"0.25","chart-area-opacity":"0","chart-dash":"4 3","chart-curve":"linear"},"refined":{"chart-stroke":"2px","chart-dot":"3px","chart-bar":"58%","chart-radius":"3px","chart-grid-opacity":"0.2","chart-area-opacity":"0.08","chart-dash":"5 3","chart-curve":"monotone"},"airy":{"chart-stroke":"2px","chart-dot":"3.5px","chart-bar":"52%","chart-radius":"6px","chart-grid-opacity":"0.14","chart-area-opacity":"0.12","chart-dash":"6 4","chart-curve":"monotone"},"finance":{"chart-stroke":"1.5px","chart-dot":"3px","chart-bar":"64%","chart-radius":"0px","chart-grid-opacity":"0.24","chart-area-opacity":"0.05","chart-dash":"6 3","chart-curve":"linear"},"data":{"chart-stroke":"1.5px","chart-dot":"2.5px","chart-bar":"70%","chart-radius":"1px","chart-grid-opacity":"0.3","chart-area-opacity":"0","chart-dash":"4 2","chart-curve":"linear"},"productivity":{"chart-stroke":"1.5px","chart-dot":"2.5px","chart-bar":"66%","chart-radius":"2px","chart-grid-opacity":"0.22","chart-area-opacity":"0","chart-dash":"4 3","chart-curve":"linear"},"brand":{"chart-stroke":"2.5px","chart-dot":"4px","chart-bar":"54%","chart-radius":"4px","chart-grid-opacity":"0.16","chart-area-opacity":"0.09","chart-dash":"7 4","chart-curve":"monotone"}})[key]};
// SVG line through observations in increasing x order. A missing observation
// starts a new subpath. Never bridge a gap or smooth across a local extremum.
function chartPath(points, curve = "linear") {
  const commands = [];
  let run = [];
  function draw() {
    if (!run.length) return;
    const slopes = run.slice(1).map(([x,y],i) => (y-run[i][1])/(x-run[i][0]));
    const tangent = i => {
      if (i===0) return slopes[0];
      if (i===slopes.length) return slopes[i-1];
      const a=slopes[i-1], b=slopes[i];
      return a*b>0 ? 2*a*b/(a+b) : 0;
    };
    commands.push("M"+run[0].join(","));
    for (let i=1;i<run.length;i++) {
      const [x,y]=run[i], [u,v]=run[i-1], w=(x-u)/3;
      if (curve==="monotone" && run.length>2)
        commands.push("C"+[u+w,v+tangent(i-1)*w,x-w,y-tangent(i)*w,x,y].join(","));
      else commands.push("L"+x+","+y);
    }
    run=[];
  }
  for (const point of points) {
    if (!Array.isArray(point) || !Number.isFinite(point[0]) || !Number.isFinite(point[1])) {
      draw();
      continue;
    }
    if (run.length && point[0]<=run[run.length-1][0]) throw RangeError("横坐标须按升序传入");
    run.push([point[0],point[1]]);
  }
  draw();
  return commands.join(" ");
}
if (typeof module!=="undefined" && module.exports) module.exports={ chartPath };
// All marks resolve to the same dated sample receipts used by the ledger.
// The chart selection owns no copy of a receipt and sends nothing off-device.
const orbitCharts = (() => {
  const types = ["新购", "增购", "续费"];
  const period = (days, offset = 0) =>
    receipts.filter((r) => r.day <= -offset && r.day > -days - offset);
  const range = (days, offset = 0) =>
    dateLabel(dayKey(1 - days - offset)) + " – " + dateLabel(dayKey(-offset));
  const pct = (n) => (100 * n).toFixed(1) + "%";
  const signed = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + currency(Math.abs(x));
  const coord = (x) => (x * 100).toFixed(4) + "%";
  const head = (label, caption) =>
    `<div class="oc-head"><h3>${label}</h3><small>${caption}</small></div>`;

  function build(days) {
    const now = period(days);
    const prior = period(days, days);
    const total = sumAmounts(now);
    const references = [];
    function mark(title, rows, note = "", previous = null) {
      const index = references.push({ title, rows, note, previous }) - 1;
      return `data-chart-source="${index}" aria-label="${esc([title, note, rows.length + " 笔", currency(sumAmounts(rows)), "查看明细"].filter(Boolean).join("，"))}"`;
    }

    // The navigation rail defines a ¥450,000 November goal. A sub-period
    // uses a straight-line pace, not an independently invented sales plan.
    function goal() {
      const target = (450000 * days) / 30;
      const completion = total / target;
      const progress = Math.min(1, completion);
      const gap = (total >= target ? "超出 " : "尚差 ") + currency(Math.abs(total - target));
      const note = (days === 30 ? "11 月目标 " : "月目标按天折算 ") + currency(target);
      const ticks = Array.from(
        { length: 61 },
        (_, i) =>
          `<path transform="rotate(${i * 3 - 90} 120 115)" d="M120 13V30" stroke="${i < Math.round(61 * progress) ? "var(--accent)" : "var(--line)"}" />`,
      ).join("");
      return `<div class="oc-goal">${head("回款目标进度", "11 月 · ¥450,000")}
      <button type="button" ${mark("回款目标进度", now, note + "，完成 " + pct(completion) + "，" + gap)}>
        <span class="oc-gauge"><svg viewBox="0 0 240 120" fill="none" stroke-width="3.2" stroke-linecap="round" aria-hidden="true">${ticks}</svg>
        <span><strong>${pct(completion)}</strong><small>${gap}</small></span></span>
        <span class="oc-caption">${currency(total)} / ${currency(target)}</span>
      </button><small>${days === 30 ? "当月实收 / 月目标" : "实收 / 按天折算目标"}</small></div>`;
    }

    function bridge() {
      let running = 0;
      const bars = types.map((type) => {
        const rows = now.filter((r) => r.type === type);
        const previous = prior.filter((r) => r.type === type);
        const start = running;
        running += sumAmounts(rows) - sumAmounts(previous);
        return { label: type, start, end: running, rows, previous };
      });
      bars.push({ label: "实收净变化", start: 0, end: running, rows: now, previous: prior });
      const low = Math.min(0, ...bars.map((b) => b.end));
      const high = Math.max(0, ...bars.map((b) => b.end));
      const scale = high - low || 1;
      const y = (n) => coord((n - low) / scale);
      return `<div class="oc-bridge">${head("回款变化归因", "本期与上期对比")}
        <div class="oc-previous"><span>本期 <b>${currency(total)}</b></span>
        <span>上期 <b>${currency(sumAmounts(prior))}</b></span></div>
        <div class="oc-step-grid" style="--oc-zero:${y(0)}">
        ${bars
          .map(({ label, start, end, rows, previous }, i) => {
            const value = end - start;
            const note = "本期较上期 " + signed(value);
            return `<button type="button" ${mark(label, rows, note, previous)} class="oc-step ${value < 0 ? "oc-minus" : ""}" style="--oc-floor:${y(Math.min(start, end))};--oc-height:${coord(Math.abs(value) / scale)};--oc-top:${y(Math.max(start, end))};--oc-stop:${y(end)}">
            <span aria-hidden="true"><i></i>${i !== 3 ? "<u></u>" : ""}<b>${signed(value)}</b></span><small>${label}</small></button>`;
          })
          .join("")}
        </div></div>`;
    }

    function histogram() {
      const stride = 2000;
      const bins = Array.from({ length: 6 }, (_, i) => {
        const start = i * stride;
        const end = i === 5 ? Infinity : start + stride;
        const label =
          i === 5 ? "1 万元及以上" : currency(start) + " 至 " + currency(end) + "（不含）";
        return { label, rows: now.filter((r) => r.amount >= start && r.amount < end) };
      });
      const max = Math.max(1, ...bins.map((bin) => bin.rows.length));
      return `<section class="lib-panel oc-histo">${head("单笔金额分布", now.length + " 笔")}
        <div class="oc-bins">${bins
          .map(
            ({ label, rows }, i) =>
              `<button type="button" ${mark(label, rows)} ${!rows.length ? "disabled" : ""}>
            <b>${rows.length}</b>
            <i style="height:${coord((0.8 * rows.length) / max)}">${plans
              .map(
                (p, k) =>
                  `<u style="background:${p.color};flex:${rows.filter((r) => r.plan === k).length}"></u>`,
              )
              .join("")}</i>
            <small>${i === 5 ? "10+" : i * 2 + "–" + (i + 1) * 2}</small></button>`,
          )
          .join("")}</div>
        <div class="oc-key">${plans.map((p) => `<span><i style="background:${p.color}"></i>${p.name}</span>`).join("")}<small>千元</small></div>
        </section>`;
    }

    // Linear interpolation over a sorted sample. The whiskers are the exact
    // minimum and maximum. No outlier filtering or hidden observations.
    function ranges() {
      const max = 12000;
      return `<section class="lib-panel oc-ranges">${head("套餐金额区间", "每笔 · 中位数")}
        <div class="oc-boxes">${plans
          .map(({ color, name }, i) => {
            const rows = now.filter((r) => r.plan === i).sort((a, b) => a.amount - b.amount);
            function at(q) {
              const n = (rows.length - 1) * q;
              const x = rows[Math.floor(n)].amount;
              return x + (rows[Math.ceil(n)].amount - x) * (n - Math.floor(n));
            }
            const [min, l, mid, h, high] = [0, 0.25, 0.5, 0.75, 1].map(at);
            const note = `最低 ${currency(min)}，下四分位 ${currency(l)}，中位数 ${currency(mid)}，上四分位 ${currency(h)}，最高 ${currency(high)}`;
            return `<button type="button" ${mark(name, rows, note)} title="${note}">
          <span>${name}<b>${currency(mid)}</b></span>
          <span class="oc-box" style="--oc-color:${color}">
            <i style="left:${coord(min / max)};width:${coord((high - min) / max)}"></i>
            <u style="left:${coord(l / max)};width:${coord((h - l) / max)}"></u>
            <b style="left:${coord(mid / max)}"></b></span></button>`;
          })
          .join("")}</div>
        <div class="oc-scale"><small>¥0</small><small>¥6,000</small><small>¥12,000</small></div></section>`;
    }
    function grid() {
      const matrix = plans.map((_, i) =>
        types.map((type) => now.filter((r) => r.plan === i && r.type === type)),
      );
      const max = Math.max(1, ...matrix.flat().map(sumAmounts));
      return `<section class="lib-panel oc-heat">${head("业务构成", "实收金额 · 元")}
        <div class="oc-cross"><i></i>${types.map((t) => `<small>${t}</small>`).join("")}
        ${matrix
          .map(
            (row, i) =>
              `<small>${plans[i].name}</small>${row
                .map(
                  (list, k) =>
                    `<button type="button" ${mark(plans[i].name + " · " + types[k], list)} ${!list.length ? "disabled" : ""} style="--oc-depth:${coord((sumAmounts(list) / max) * 0.24)}">${sumAmounts(list).toLocaleString("zh-CN")}</button>`,
                )
                .join("")}`,
          )
          .join("")}</div>
        <div class="oc-key"><small>低</small><i></i><small>高</small></div></section>`;
    }

    const markup = `<div class="oc-toolbar"><div aria-live="polite"><b>回款分析</b><small>${range(days)} · 对比 ${range(days, days)}</small></div>
      <div class="segmented" role="group" aria-label="回款分析时段">${[7, 14, 30].map((n) => `<button type="button" aria-pressed="${days === n}" data-chart-span="${n}">近 ${n} 天</button>`).join("")}</div></div>
      <section class="lib-panel oc-pulse">${goal()}${bridge()}</section>
      <div class="oc-bottom">${histogram()}${ranges()}${grid()}</div>`;
    return { markup, references };
  }

  function inspect({ title, rows, note, previous, date, paginate = false }, days) {
    function show(last, page = 1, size = 10) {
      const list = last ? previous : rows;
      const pager = paginate && list.length > 10
        ? orbitPagination({ total:list.length, size, page, label:title, compact:true }) : null;
      dialog(
        title,
        `<div class="oc-detail">${previous ? `<div class="segmented" role="group" aria-label="明细期间">${["本期", "上期"].map((p, i) => `<button type="button" data-oc-compare="${i}" aria-pressed="${Boolean(i) === last}">${p}</button>`).join("")}</div>` : ""}
        <small>${date || range(days, last ? days : 0)} · ${list.length} 笔</small>
        <strong>${currency(sumAmounts(list))}</strong>
        ${note ? `<p>${note}</p>` : ""}
        <div class="oc-list">${
          (pager ? list.slice(pager.start,pager.end) : list)
            .map(
              (r) => `<button type="button" data-oc-receipt="${r.id}">
          ${mark(r.client)}<span>${esc(clients[r.client])}<small>${dateLabel(r.date)} · ${plans[r.plan].name} · ${r.type}</small></span>
          <b>${currency(r.amount)}</b>${icon("ChevronRight", 15)}</button>`,
            )
            .join("") || "<p>当期没有匹配的回款单</p>"
        }</div>${pager?.html || ""}</div>`,
        "oc-dialog",
      );
      if (pager) {
        const navigation = sheet.querySelector(".orbit-pager");
        navigation.onclick = event => {
          const button = event.target.closest("[data-page-to]");
          if (!button) return;
          show(last, Number(button.dataset.pageTo), pager.size);
          sheet.querySelector('.orbit-pager [aria-current="page"]').focus();
        };
        navigation.onchange = event => {
          const next = Number(event.target.value);
          show(last, Math.floor(pager.start/next)+1, next);
          sheet.querySelector("[data-page-size]").focus();
        };
      }
      for (const b of sheet.querySelectorAll("[data-oc-compare]")) {
        b.onclick = () => {
          show(b.dataset.ocCompare === "1");
          sheet
            .querySelector("[data-oc-compare][aria-pressed=true]")
            .focus({ preventScroll: true });
        };
      }
      // Scope the receipt footer to this comparison, including the previous period.
      sheet.querySelector(".oc-list").onclick = (e) => {
        const row = e.target.closest("[data-oc-receipt]");
        if (!row) return;
        const id = row.dataset.ocReceipt;
        const scroll = sheet.scrollTop;
        receipt(id);
        sheet.querySelector("footer").innerHTML =
          `<button type="button" data-oc-back>${icon("ChevronLeft", 15)}返回明细</button>
          <button type="button" class="primary" data-do="close">关闭</button>`;
        sheet.querySelector("[data-oc-back]").onclick = () => {
          show(last,page,size);
          sheet.scrollTop = scroll;
          sheet.querySelector(`[data-oc-receipt="${id}"]`).focus({ preventScroll: true });
        };
      };
    }
    show(false);
  }

  function intro(replay = false) {
    const draw = (id, root, mode, marks) =>
      orbitChartIntro("library-" + id, $(root), mode, marks, replay);
    orbitChartIntro.number("library-amount", $("#lib-charts .lib-kpi > b"), { replay });
    orbitChartIntro.number("library-count", $("#lib-charts .lib-ring > b"), { replay });
    orbitChartIntro.number("library-goal", $(".oc-gauge strong"), { replay });
    draw("line", "#lib-charts .lib-line", "trace", "path:not(:first-child)");
    draw("mix", "#lib-charts .lib-ring", "ring", "i");
    draw("days", "#lib-charts .lib-columns", "rise", "button > i");
    draw("plans", "#lib-charts .lib-bars", "trace", "i");
    draw("goal", ".oc-gauge", "trace", "svg");
    draw("bridge", ".oc-step-grid", (el) => el.closest(".oc-minus") ? "drop" : "rise", ".oc-step > span > i");
    draw("bins", ".oc-bins", "rise", "button > i");
    draw("range", ".oc-boxes", "trace", ".oc-box");
  }

  // The comparison is independent of the catalog's shared 7 / 14 / 30 day range.
  // Simulate availability on the view only. Drill-down always uses original IDs.
  function quality(single=false) {
    const root = $("#oc-quality");
    const measured = single && Object.hasOwn(originalProps, "unit");
    if (measured) {
      const {unit,asOf,rows,days,plans:groups}=originalProps;
      const keys = new Set();
      if (typeof unit!=="string" || !unit.trim() || /[<>&"']/.test(unit) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(asOf) || !Number.isFinite(Date.parse(asOf)) ||
          new Date(asOf).toISOString().slice(0,10)!==asOf || ![14,60].includes(days) ||
          !Array.isArray(groups) || groups.length!==3 || new Set(groups).size!==3 ||
          groups.some(g=>typeof g!=="string" || !g.trim()) || !Array.isArray(rows) ||
          originalProps.additive===false || originalProps.mixedCurrency || originalProps.exclusive===false)
        throw TypeError("趋势对照需要三组可累计读数、有效截止日和 14 或 60 天范围");
      for(const r of rows) {
        const key = String(r.id);
        if (keys.has(key) || !(Number.isFinite(r.id) || (typeof r.id==="string" && key.trim())) ||
            r.day>0 || r.amount<0 || r.visible===false || r.authorized===false)
          throw TypeError("记录需要唯一编号、非负数值和可见权限");
        keys.add(key);
      }
    }
    const measure = measured ? value=>value.toLocaleString("zh-CN",{maximumFractionDigits:10})+
      (originalProps.unit?" "+originalProps.unit:"") : currency;
    const amountLabel = measured ? "合计" : "实收";
    const average = n=> measured ? Number(n.toFixed(2)) : Math.round(n);
    const params = new URLSearchParams(location.search);
    const direct = params.get("item") === "chart-quality";
    const languages = OrbitComponents.expressions;
    const kinds = { line: "折线", area: "面积", bar: "柱形" };
    const scenarios = { normal: "常规", dense: "高密度", gaps: "部分缺报", empty: "无数据" };
    const choice = (key, options, fallback) =>
      direct && Object.hasOwn(options, params.get(key)) ? params.get(key) : fallback;
    const entries = (options) => Object.entries(options)
      .map(([key, o]) => `<option value="${key}">${o.name || o}</option>`).join("");
    let kind = choice("kind", kinds, "area");
    if (direct && !single) $("#lib-charts").before(root);
    else if (!single) {
      const jump = document.createElement("button");
      jump.type = "button";
      jump.className = "plain oq-jump";
      jump.innerHTML = `图表对照 ${icon("ChevronDown", 14)}`;
      $("#jump-charts h2").append(jump);
      jump.onclick = () => {
        root.scrollIntoView({ block: "start" });
        root.focus({ preventScroll: true });
      };
    }

    root.innerHTML = `<div class="oq-toolbar">
      <h3 id="oq-title">回款趋势对照</h3>
      <label>视觉语言<select id="oq-expression">${entries(languages)}</select></label>
      <label>数据<select id="oq-scenario">${entries(scenarios)}</select></label>
      <div class="segmented" role="group" aria-label="切换图形">
        ${Object.entries(kinds).map(([k, title]) =>
          `<button type="button" data-oq-kind="${k}">${title}</button>`).join("")}
      </div>
    </div>
    <div class="oq-body">
      <div class="oq-main">
        <div class="oq-summary"></div>
        <div class="oq-plot" tabindex="0" role="slider" aria-label="每日回款，方向键选日期，按住 Shift 选区间，回车查看明细，Esc 取消区间" aria-valuemin="1"></div>
        <div class="oq-window">
          <button type="button" class="plain oq-peak"></button>
          <span role="status"></span>
          <button type="button" class="plain oq-anchor">选择区间</button>
        </div>
      </div>
      <div class="oq-reading">
        <div class="oq-day"><b></b>
          <button type="button" aria-label="前一天" data-oq-step="-1">${icon("ChevronLeft", 16)}</button>
          <button type="button" aria-label="后一天" data-oq-step="1">${icon("ChevronRight", 16)}</button>
        </div>
        <div class="oq-amount"></div>
        <button type="button" class="oq-drill"><span>查看明细</span>${icon("ArrowRight", 15)}</button>
      </div>
    </div>
    <div class="lib-empty" hidden>${icon("Inbox", 26)}
      <strong>暂无回款数据</strong><small>当前为无数据示例</small>
      <button type="button">恢复常规数据</button>
    </div>`;

    const language = $("#oq-expression");
    const scenario = $("#oq-scenario");
    language.value = choice("expression", languages, "airy");
    scenario.value = choice("scenario", scenarios, "normal");
    const plot = root.querySelector(".oq-plot");
    const empty = root.querySelector(".lib-empty");
    const drill = root.querySelector(".oq-drill");
    const anchorButton = root.querySelector(".oq-anchor");
    const peakButton = root.querySelector(".oq-peak");
    const status = root.querySelector(".oq-window span");
    let anchor = null, drag = null;
    const steps = root.querySelectorAll("[data-oq-step]");
    let days, mean, tokens, xAt, yAt, indexAt;
    let selected = 0;
    let shown = null;

    const bound = single && Array.isArray(originalProps.rows);
    if (bound) {
      root.querySelector("#oq-title").textContent = originalProps.title ?? (measured?"指标趋势":"回款趋势");
      scenario.value = originalProps.days === 60 ? "dense" : "normal";
      scenario.closest("label").remove();
      language.closest("label").remove();
      if(measured){
        empty.querySelector("strong").textContent = "暂无数据";
        plot.setAttribute("aria-label","每日读数，方向键选日期，按住 Shift 选区间，回车查看明细，Esc 取消区间");
      }
      empty.querySelector("small").textContent = measured?"当前范围暂无记录":"当前范围暂无入账记录";
      empty.querySelector("button").hidden = true;
    }
    function render() {
      tokens = OrbitComponents.chartTokens(language.value);
      for (const [k, v] of Object.entries({ ...languages[language.value].tokens, ...tokens }))
        root.style.setProperty("--" + k, v);
      root.querySelectorAll("[data-oq-kind]").forEach(button =>
        button.setAttribute("aria-pressed", button.dataset.oqKind === kind));
      empty.hidden = scenario.value !== "empty";
      root.querySelector(".oq-body").hidden = !empty.hidden;
      if (!empty.hidden) {
        anchor = null;
        days = null;
        selected = 0;
        plot.replaceChildren();
        return;
      }

      const count = scenario.value === "dense" ? 60 : 14;
      const offset = days?.[selected]?.offset ?? 0;
      selected = Math.max(0, count - 1 + offset);
      days = Array.from({ length: count }, (_, i) => {
        const offset = i + 1 - count;
        const date = dateLabel(dayKey(offset));
        const rows = period(1, -offset);
        if (!rows.length || scenario.value === "gaps" && [-9, -8, -3].includes(offset))
          return { date, offset };
        const amounts = plans.map((_, idx) => sumAmounts(rows.filter(r => r.plan === idx)));
        return { date, offset, rows, amounts, value: sumAmounts(rows) };
      });
      const valid = days.filter(day => day.rows);
      if (!valid.length) {
        empty.hidden=false;
        root.querySelector(".oq-body").hidden=true;
        plot.replaceChildren();
        days=null;
        return;
      }
      const total = valid.reduce((sum, day) => sum + day.value, 0);
      mean = total / valid.length;
      const missing = count - valid.length;
      const peak = valid.reduce((a,b) => a.value >= b.value ? a : b);
      peakButton.textContent = "峰值 " + peak.date + " · " + measure(peak.value);
      peakButton.onclick = () => { anchor = null; choose(days.indexOf(peak)); plot.focus(); };
      root.querySelector(".oq-summary").innerHTML = `<div>
        <small>${range(count)} · ${missing ? `${valid.length} 天${amountLabel}，${single && originalProps.rows ? "缺报" : "模拟缺报"} ${missing} 天` : `近 ${count} 天${amountLabel}`}</small>
        <strong>${measure(total)}</strong>
      </div>
      <div class="oq-legend"><span>${amountLabel}</span><span>其中${plans[0].name}</span>
        <span>${missing ? "已报日均" : "日均"} ${measure(average(mean))}</span>
      </div>`;
      draw();
    }

    // Draw in CSS pixels so stroke widths, labels and end caps survive resizing.
    function draw() {
      const w = plot.clientWidth, h = plot.clientHeight;
      if (!w || !h || !days) return;
      const left = measured ? 54 : 39, right = 18, bottom = h - 30, top = 13;
      const space = w - left - right;
      const slot = space / days.length;
      const inset = kind === "bar" ? slot / 2 : 0;
      const stride = (space - 2 * inset) / (days.length - 1);
      xAt = i => left + inset + stride * i;
      indexAt = x => Math.max(0, Math.min(days.length - 1, Math.round((x - left - inset) / stride)));
      const max = Math.max(...days.map(d => d.value ?? 0));
      const step = measured ? (max/4 || 1) : (Math.ceil(max / 4000) * 1000 || 1000);
      yAt = value => bottom - (bottom - top) * value / (step * 4);
      const grid = Array.from({ length: 5 }, (_, i) => {
        const y = yAt(i * step);
        return `<text x="${left - 10}" y="${y + 4}" text-anchor="end">${i ? measured ? (i*step).toLocaleString("zh-CN",{notation:"compact",maximumSignificantDigits:3}) : i * step / 1000 + "k" : "0"}</text>
          <path d="M${left} ${y} H${w - right}" stroke="var(--muted)" opacity="var(--chart-grid-opacity)"/>`;
      }).join("");
      const intervals = Math.max(1, Math.min(6, Math.floor((space - 2 * inset) / 64)));
      const dates = Array.from({ length: intervals + 1 }, (_, i) => {
        const idx = Math.round((days.length - 1) * i / intervals);
        return `<text x="${xAt(idx)}" y="${h - 6}" text-anchor="middle">${days[idx].date}</text>`;
      }).join("");
      const points = days.map((d, i) => d.rows ? [xAt(i), yAt(d.value)] : null);
      const subset = days.map((d, i) => d.rows ? [xAt(i), yAt(d.amounts[0])] : null);
      const curve = tokens["chart-curve"];
      const bar = Math.min(52, slot * parseFloat(tokens["chart-bar"]) / 100);
      const r = Math.min(bar / 2, parseFloat(tokens["chart-radius"]));
      // Each fill closes at its own endpoints. An absent day stays blank in every mode.
      let marks = "";
      for (let i = 0; i < points.length; i++) {
        if (!points[i]) {
          marks += `<path d="M${xAt(i)-3} ${bottom} h6" stroke="var(--muted)" stroke-width="2"/>`;
          continue;
        }
        const [x, y] = points[i];
        if (kind === "bar") {
          marks += `<path class="oq-bar" fill="url(#oq-column)" d="M${x-bar/2} ${bottom} V${y+r} q0 -${r} ${r} -${r} h${bar-2*r} q${r} 0 ${r} ${r} V${bottom} Z"/>`;
          continue;
        }
        if (!points[i+1]) {
          let start = i;
          while (points[start-1]) start--;
          const path = chartPath(points.slice(start,i+1), curve);
          if (kind === "area")
            marks += `<path class="oq-area" d="${path} V${bottom} H${xAt(start)} Z" fill="url(#oq-fill)"/>`;
          marks += `<path class="oq-line" d="${path}" fill="none" stroke="var(--accent)" stroke-width="var(--chart-stroke)"/>`;
        }
      }
      plot.innerHTML = `<svg aria-hidden="true" width="${w}" height="${h}">
        <defs><linearGradient id="oq-column" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="var(--accent)" stop-opacity=".94"/>
          <stop offset=".39" stop-color="var(--accent)" stop-opacity=".31"/>
          <stop offset="1" stop-color="var(--accent)" stop-opacity=".15"/>
        </linearGradient>
        <linearGradient id="oq-fill" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="var(--accent)" stop-opacity="${Math.max(.06, Number(tokens["chart-area-opacity"]))}"/>
          <stop offset="1" stop-color="var(--accent)" stop-opacity=".01"/>
        </linearGradient></defs>
        ${grid} ${dates}
        <g class="oq-band"></g>
        <g stroke-linejoin="round" stroke-linecap="round">${marks}
          <path d="M${left} ${yAt(mean)} H${w-right}" stroke="var(--muted)" stroke-dasharray="1 4"/>
          <path class="oq-subset" d="${chartPath(subset,curve)}" fill="none" stroke="var(--chart-2-ink)" stroke-width="1.75" stroke-dasharray="var(--chart-dash)"/>
        </g>
        <g class="oq-marker"></g>
      </svg>`;
      shown = null;
      plot.setAttribute("aria-valuemax", days.length);
      choose(selected);
    }

    function read(i) {
      if (shown === i) return;
      shown = i;
      const day = days[i];
      const x = xAt(i), dot = parseFloat(tokens["chart-dot"]);
      const y = day.rows ? yAt(day.value) : 0;
      const match = day.rows ? yAt(day.amounts[0]) : 0;
      const pinned = days[selected];
      plot.querySelector(".oq-marker").innerHTML = `
        ${i !== selected && pinned.rows
          ? `<circle cx="${xAt(selected)}" cy="${yAt(pinned.value)}" r="${dot}" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>` : ""}
        <path d="M${x} 7 V${plot.clientHeight-30}" stroke="var(--ink)" opacity=".4" stroke-dasharray="${i === selected ? "none" : "3 3"}"/>
        ${day.rows ? `<circle cx="${x}" cy="${y}" r="${dot+5}" fill="var(--accent)" opacity=".14"/>
          <circle cx="${x}" cy="${y}" r="${dot+1}" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>
          <path d="M${x} ${match-dot-1} l${dot+1} ${dot+1} l-${dot+1} ${dot+1} l-${dot+1} -${dot+1} Z" fill="var(--chart-2-ink)" stroke="var(--surface)" stroke-width="1.5"/>` : ""}`;
      root.querySelector(".oq-day b").textContent = day.date + (i === selected ? " · 已选" : " · 预览");
      const preview = i !== selected;
      const group = selection();
      drill.disabled = preview || !group.rows.length;
      const caption = preview ? "点击图表选中日期" : group.multiple ? "查看区间明细" : "查看明细";
      drill.setAttribute("aria-label", preview ? caption : "查看 " + group.date + (measured?" 明细":" 回款明细"));
      drill.querySelector("span").textContent = caption;
      // Reserve the same rows for missing days. Resizing under the pointer
      // would otherwise move the plot and cancel the temporary reading.
      root.querySelector(".oq-amount").innerHTML = `
        <strong>${day.rows ? measure(day.value) : "—"}</strong>
        <small>${day.rows ? "较日均 " + (measured ? ((average(day.value-mean)>0?"+":"")+measure(average(day.value-mean))) : signed(day.value - Math.round(mean))) : "当日缺报，未计入日均"}</small>
        <div>${plans.map((plan,k) =>
          `<div><span>${plan.name}</span><b>${day.rows ? measure(day.amounts[k]) : "—"}</b></div>`).join("")}</div>`;
    }

    function selection() {
      const start = Math.min(anchor ?? selected, selected);
      const end = Math.max(anchor ?? selected, selected);
      const range = days.slice(start,end+1);
      const date = days[start].date + (start === end ? "" : "–" + days[end].date);
      return { start,end,date, multiple:start!==end,
        rows:range.flatMap(day=>day.rows || []), missing:range.filter(day=>!day.rows).length };
    }
    function choose(i) {
      selected = i;
      const { start,end,date,rows,missing,multiple } = selection();
      const band = plot.querySelector(".oq-band");
      const half = (xAt(1)-xAt(0))/2;
      const x = Math.max(measured ? 54 : 39, xAt(start)-half);
      const x2 = Math.min(plot.clientWidth-18,xAt(end)+half);
      band.innerHTML = multiple
        ? `<rect x="${x}" y="8" width="${x2-x}" height="${plot.clientHeight-38}" fill="var(--accent)" opacity=".1"/>
           <path d="M${xAt(anchor)} 8 V${plot.clientHeight-30}" stroke="var(--accent)" stroke-dasharray="3 3"/>` : "";
      peakButton.hidden = anchor !== null;
      anchorButton.textContent = anchor === null ? "选择区间" : "清除区间";
      status.textContent = multiple
        ? date + " · " + (rows.length ? measure(sumAmounts(rows)) : "—") + (missing ? " · 缺报 " + missing + " 天" : "")
        : anchor === null ? "拖选或 Shift + 方向键" : date + " 起，选择另一日";
      const day = days[i];
      plot.setAttribute("aria-valuenow", i+1);
      plot.setAttribute("aria-valuetext", day.date + (day.rows
        ? `，${amountLabel} ${measure(day.value)}，其中${bound && originalProps.plans ? originalProps.plans[0] : "企业版"} ${measure(day.amounts[0])}` : "，缺报"));
      steps[0].disabled = !i;
      steps[1].disabled = i === days.length - 1;
      shown = null;
      read(i);
    }
    anchorButton.onclick = () => {
      anchor = anchor === null ? selected : null;
      choose(selected);
      plot.focus({preventScroll:true});
    };
    const pointAt = e => indexAt(e.clientX - plot.getBoundingClientRect().left);
    plot.onpointerdown = e => {
      if (e.button || !e.isPrimary) return;
      drag = {id:e.pointerId, start:pointAt(e), x:e.clientX, moved:false, anchor, selected};
      plot.setPointerCapture(e.pointerId);
    };
    plot.onpointermove = e => {
      if (drag?.id === e.pointerId && (drag.moved || Math.abs(e.clientX-drag.x)>5)) {
        drag.moved = true;
        anchor = drag.start;
        choose(pointAt(e));
      } else if (e.pointerType === "mouse") read(pointAt(e));
    };
    plot.onpointerup = e => {
      if (drag?.id !== e.pointerId) return;
      choose(pointAt(e));
      drag = null;
    };
    plot.onpointercancel = () => {
      if (!drag) return;
      anchor = drag.anchor;
      choose(drag.selected);
      drag = null;
    };
    plot.onpointerleave = () => read(selected);
    plot.onclick = e => {
      if (!e.detail) drill.click();
    };
    plot.onkeydown = e => {
      if (e.key === "Escape") {
        anchor = null;
        return choose(selected);
      }
      const keys = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1, Home: -days.length, End: days.length };
      if (e.key === "Enter") {
        e.preventDefault();
        read(selected);
        return drill.click();
      }
      if (!Object.hasOwn(keys, e.key)) return;
      e.preventDefault();
      if (e.shiftKey && anchor === null) anchor = selected;
      choose(Math.min(days.length-1, Math.max(0, selected + keys[e.key])));
    };
    drill.onclick = () => {
      const {date,rows,multiple,missing} = selection();
      if (single && rows.length) return originalEmit("select",{date,ids:rows.map(row=>row.id),missing});
      if (rows.length) inspect({ title: multiple ? "区间回款" : "当日回款", rows, date,
        note: missing ? missing + " 天缺报，仅统计已报日期。" : "", paginate:multiple });
    };
    steps.forEach(button => button.onclick = () => choose(selected + Number(button.dataset.oqStep)));
    root.querySelectorAll("[data-oq-kind]").forEach(button => button.onclick = () => {
      kind = button.dataset.oqKind;
      render();
    });
    language.onchange = render;
    scenario.onchange = () => { anchor = null; render(); };
    empty.querySelector("button").onclick = () => {
      scenario.value = "normal";
      render();
      plot.focus({ preventScroll: true });
    };
    render();
    const observer = new ResizeObserver(draw);
    observer.observe(plot);
    return () => observer.disconnect();
  }

  function bind() {
    quality();
    const host = $("#oc-analysis");
    let days = 14;
    let view;
    function refresh(n) {
      days = n;
      view = build(n);
      host.innerHTML = view.markup;
    }
    refresh(days);
    intro();
    // Both period selectors operate on the upper and lower charts together.
    $("#lib-charts").addEventListener("click", (e) => {
      if (e.target.closest("[data-chart-replay]")) return intro(true);
      const b = e.target.closest("[data-lib-days]");
      if (b) refresh(Number(b.dataset.libDays));
    });
    host.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const { chartSource, chartSpan } = b.dataset;
      if (chartSpan) {
        document.querySelector(`[data-lib-days="${chartSpan}"]`).click();
        host.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
      }
      if (chartSource != null) inspect(view.references[chartSource], days);
    };
  }
  const renderItem = () => '<section id="oc-quality" class="lib-panel" tabindex="-1" aria-labelledby="oq-title"></section>';
  return { render: () => '<div id="oc-analysis"></div>'+renderItem(), bind, intro, renderItem, bindItem:()=>quality(true) };
})();
  return orbitCharts;
}
