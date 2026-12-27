// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* Keep the mechanics of the native controls. Only their indicators and the\n   preview belonging to the current action move. */\n#jump-tactile {\n  --tk-ease: cubic-bezier(0.21, 0.78, 0.22, 1);\n  --tk-border: color-mix(in srgb, var(--ink) 17%, var(--surface));\n  --tk-deep: color-mix(in srgb, var(--ink) 6%, var(--surface));\n  --tk-bright: color-mix(in srgb, var(--ink) 14%, var(--surface));\n}\n#jump-tactile .kit-body {\n  min-height: 160px;\n  gap: 9px;\n  font-size: 13px;\n}\n#jump-tactile .kit-cell {\n  transition:\n    border-color 200ms,\n    box-shadow 220ms;\n}\n#jump-tactile .kit-cell:focus-within {\n  border-color: var(--orbit-control-hover);\n  box-shadow:\n    var(--shadow),\n    0 6px 18px var(--kit-shade-soft);\n}\n.tk-row,\n.tk-check,\n.tk-estimate,\n.tk-sync-note,\n.tk-hold-footer,\n.tk-tools,\n.tk-vote-box {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n.tk-row,\n.tk-sync-note,\n.tk-hold-footer,\n.tk-vote-box,\n.tk-estimate {\n  justify-content: space-between;\n}\n.tk-row > small,\n.tk-row > output {\n  font-size: 12px;\n}\n#jump-tactile :is(button, label) {\n  touch-action: manipulation;\n  user-select: none;\n  -webkit-user-select: none;\n}\n#jump-tactile button {\n  transition:\n    background-color 140ms,\n    color 140ms,\n    box-shadow 150ms,\n    border-color 160ms;\n}\n#jump-tactile button:active:enabled svg {\n  scale: 0.89;\n}\n#jump-tactile button svg {\n  transition: scale 130ms var(--tk-ease);\n}\n#jump-tactile :is(.tk-row, .tk-hold-footer, .tk-sync-note) > button {\n  min-width: 64px;\n  padding: 7px 10px;\n  font-size: 12px;\n  border-radius: 10px;\n}\n#jump-tactile .tk-row > button:enabled:active {\n  background: var(--tk-bright);\n  box-shadow: inset 0 2px 3px var(--kit-shade);\n}\n#jump-tactile label {\n  cursor: pointer;\n}\n#jump-tactile label:has(:disabled) {\n  cursor: not-allowed;\n}\n.tk-toggle {\n  min-height: 44px;\n  padding: 0 12px;\n  border-radius: 11px;\n  background: var(--soft);\n  font-weight: 550;\n  transition: background-color 180ms;\n}\n.tk-toggle:has(:enabled):hover,\n.tk-check:has(:enabled):hover {\n  background: var(--tk-deep);\n}\n.tk-toggle:has(:disabled) {\n  color: var(--muted);\n}\n#jump-tactile .ui-switch:before {\n  transition:\n    margin-inline-start 0.21s var(--tk-ease),\n    scale 0.17s;\n  box-shadow: 0 1px 3px var(--kit-shade);\n}\n#jump-tactile .ui-switch:active:enabled:before {\n  scale: 1.11 0.93;\n}\n#jump-tactile .ui-switch:checked:not([aria-busy]) {\n  box-shadow:\n    inset 0 1px 2px var(--kit-shade),\n    0 1px 5px color-mix(in srgb, var(--accent) 10%, transparent);\n}\n.tk-options {\n  display: grid;\n  gap: 1px;\n}\n.tk-options .tk-toggle {\n  font-weight: 450;\n  background: transparent;\n}\n.tk-options .ui-switch:disabled {\n  opacity: 0.45;\n}\n#tk-linked .kit-body,\n#tk-steps .kit-body {\n  gap: 0;\n}\n#tk-linked [role=\"status\"] {\n  margin: 8px 12px 0;\n}\n/* Quiet hours use an illustrated preview. No such scene appears on the\n   permission or backup switches, where a positive acknowledgement matters. */\n.tk-sky {\n  position: relative;\n  background: linear-gradient(#73b8da, #f3e8ba 83%);\n  height: 81px;\n  border-radius: 12px;\n  overflow: hidden;\n  isolation: isolate;\n}\n.tk-sky:before,\n.tk-sky > span,\n.tk-sky > svg {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  transition:\n    opacity 380ms,\n    color 400ms;\n}\n.tk-sky:before {\n  background: linear-gradient(#152449, #354893 43%, #b987b4 91%);\n  opacity: 0;\n}\n.tk-sky > span {\n  opacity: 0;\n  background:\n    radial-gradient(circle at 14% 24%, #fffc 1px, transparent 1.3px),\n    radial-gradient(circle at 33% 46%, #fff 1px, transparent 1.2px),\n    radial-gradient(circle at 57% 31%, #fffd 0.7px, transparent 1px);\n  background-size:\n    105px 51px,\n    134px 64px,\n    169px 52px;\n}\n.tk-sky > i {\n  position: absolute;\n  left: 26%;\n  top: 19%;\n  width: 28px;\n  height: 28px;\n  background: #fff1ab;\n  box-shadow:\n    0 0 0 6px #ffedba49,\n    0 0 0 12px #ffdd8e25,\n    0 0 22px 10px #ffdc83a6;\n  border-radius: 50%;\n  transition:\n    left 450ms var(--tk-ease),\n    box-shadow 400ms,\n    background-color 300ms;\n}\n.tk-sky > svg {\n  fill: currentColor;\n  color: #245661;\n}\n#tk-focus:has(:checked) .tk-sky:before,\n#tk-focus:has(:checked) .tk-sky > span {\n  opacity: 1;\n}\n#tk-focus:has(:checked) .tk-sky > i {\n  left: 71%;\n  background: #fffae6;\n  box-shadow:\n    0 0 0 6px #d9e5ff12,\n    0 0 0 12px #c7d2ff10,\n    0 0 20px 8px #c8d5ff50;\n}\n#tk-focus:has(:checked) .tk-sky > svg {\n  color: #141935;\n}\n#tk-focus .tk-toggle {\n  background: transparent;\n  padding: 0 3px;\n}\n#tk-focus [role=\"status\"] {\n  padding-inline: 3px;\n}\n/* Native indeterminate state, drawn check and circular completion marker. */\n.tk-check {\n  min-height: 39px;\n  padding: 0 10px;\n  gap: 10px;\n  border-radius: 9px;\n  transition: background 160ms;\n}\n.tk-check small,\n.tk-all output {\n  margin-inline-start: auto;\n}\n.tk-all {\n  background: var(--soft);\n  margin-bottom: 3px;\n}\n.tk-all > svg:last-child {\n  transform: rotate(-90deg);\n}\n.tk-all circle {\n  stroke: var(--tk-border);\n  stroke-width: 2.5;\n  fill: none;\n}\n.tk-all circle:last-child {\n  stroke: var(--accent);\n  stroke-linecap: round;\n  stroke-dasharray: 1;\n  transition: stroke-dashoffset 260ms var(--tk-ease);\n}\n.tk-tick {\n  position: relative;\n  display: grid;\n  width: 19px;\n  height: 19px;\n  flex: none;\n}\n.tk-tick input {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  padding: 0;\n  margin: 0;\n  opacity: 0;\n  z-index: 1;\n  cursor: inherit;\n}\n.tk-tick > span {\n  display: grid;\n  place-items: center;\n  position: relative;\n  border-radius: 6px;\n  background: var(--surface);\n  border: 1.5px solid var(--muted);\n  color: var(--on-accent);\n  transition:\n    background-color 160ms,\n    border-color 160ms,\n    scale 150ms;\n}\n.tk-tick svg {\n  scale: 0.7;\n  clip-path: inset(0 100% 0 0);\n  transition:\n    scale 180ms var(--tk-ease),\n    clip-path 170ms;\n}\n.tk-tick input:focus-visible + span {\n  outline: 2px solid var(--accent);\n  outline-offset: 3px;\n}\n.tk-tick input:is(:checked, :indeterminate) + span {\n  background: var(--accent);\n  border-color: var(--accent);\n}\n.tk-tick input:checked + span svg {\n  scale: 1;\n  clip-path: inset(0);\n}\n.tk-tick input:indeterminate + span:after {\n  content: \"\";\n  width: 9px;\n  height: 2px;\n  position: absolute;\n  background: currentColor;\n  border-radius: 4px;\n}\nlabel:active .tk-tick input:enabled + span {\n  scale: 0.89;\n}\n#tk-steps .tk-check:not(.tk-all) > span:last-child {\n  position: relative;\n  transition: color 180ms;\n}\n#tk-steps .tk-check:not(.tk-all) > span:last-child:after {\n  content: \"\";\n  inset: 49% 0 auto;\n  height: 1px;\n  background: currentColor;\n  position: absolute;\n  transform: scaleX(0);\n  transform-origin: left;\n  transition: transform 230ms var(--tk-ease);\n}\n#tk-steps .tk-check:not(.tk-all):has(:checked) > span:last-child {\n  color: var(--muted);\n}\n#tk-steps .tk-check:not(.tk-all):has(:checked) > span:last-child:after {\n  transform: scaleX(1);\n}\n.tk-channels {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 8px;\n}\n.tk-channels label {\n  display: flex;\n  position: relative;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  padding: 26px 8px 10px;\n  border: 1px solid var(--tk-border);\n  border-radius: 12px;\n  transition:\n    border-color 180ms,\n    background-color 180ms;\n}\n.tk-channels label > .ph {\n  transition: scale 220ms var(--tk-ease);\n  color: var(--muted);\n}\n.tk-channels label:has(:checked) > .ph {\n  color: var(--accent);\n  scale: 1.08;\n}\n.tk-channels label:has(:checked) {\n  border-color: var(--accent);\n  background: var(--tint);\n}\n.tk-channels label:hover:has(:enabled) {\n  border-color: var(--accent);\n}\n.tk-channels .tk-tick {\n  position: absolute;\n  right: 7px;\n  top: 7px;\n  width: 16px;\n  height: 16px;\n}\n.tk-channels .tk-tick > span {\n  border-radius: 100%;\n}\n.tk-channels .tk-tick svg {\n  width: 12px;\n  height: 12px;\n}\n#tk-deps .tk-check:has(:disabled),\n.tk-channels label:has(:disabled) {\n  color: var(--muted);\n  background: var(--soft);\n}\n#tk-deps .tk-check:has(:disabled) .tk-tick,\n.tk-channels label:has(:disabled) .tk-tick {\n  opacity: 0.45;\n}\n#tk-deps .tk-check:first-child {\n  background: var(--soft);\n}\n#tk-deps .tk-check + label {\n  padding-inline-start: 26px;\n}\n#tk-deps [role=\"status\"] {\n  padding-inline: 10px;\n}\n/* The native slider takes pointer and keyboard input over the entire preview.\n   Its visual marker alone is clamped to the inner edge at either endpoint. */\n.tk-seek {\n  position: relative;\n  border-radius: 10px;\n  direction: ltr;\n}\n#jump-tactile .tk-seek input[type=\"range\"] {\n  position: absolute;\n  z-index: 1;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  margin: 0;\n  padding: 0;\n  border: 0;\n  opacity: 0;\n  cursor: ew-resize;\n  touch-action: pan-y;\n}\n.tk-seek:has(:focus-visible) {\n  outline: 2px solid var(--accent);\n  outline-offset: 3px;\n}\n.tk-wave {\n  height: 68px;\n}\n.tk-bars {\n  height: 100%;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 1px;\n}\n.tk-bars i {\n  flex: 1;\n  transition: background-color 120ms;\n  background: var(--tk-border);\n  border-radius: 100px;\n}\n.tk-bars i.tk-before {\n  background: var(--tk-wave);\n}\n.tk-playhead {\n  background: var(--ink);\n  position: absolute;\n  width: 2px;\n  top: 0;\n  bottom: 0;\n  left: clamp(4px, var(--tk-position), 100% - 4px);\n  border-radius: 2px;\n  box-shadow: 0 0 0 2px var(--surface);\n}\n.tk-playhead:before,\n.tk-playhead:after {\n  content: \"\";\n  position: absolute;\n  left: -3px;\n  width: 8px;\n  height: 4px;\n  background: inherit;\n  border-radius: 5px;\n}\n.tk-playhead:after {\n  bottom: 0;\n}\n#tk-wave {\n  --tk-wave: var(--chart-2-ink);\n}\n#tk-wave button:last-child svg {\n  transform: scaleX(-1);\n}\n#tk-wave output {\n  font-weight: 570;\n}\n.tk-estimate output,\n#tk-tools output,\n.tk-vote-box output {\n  font-size: 24px;\n  letter-spacing: -0.03em;\n  font-weight: 560;\n  line-height: 1.2;\n}\n.tk-tier {\n  height: 60px;\n}\n.tk-tier input {\n  appearance: none;\n}\n.tk-tier input::-webkit-slider-thumb {\n  appearance: none;\n  width: 36px;\n}\n.tk-tier input::-moz-range-thumb {\n  width: 36px;\n}\n.tk-rail {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  position: absolute;\n  inset: 0 18px;\n  pointer-events: none;\n}\n.tk-rail:before {\n  content: \"\";\n  height: 6px;\n  border-radius: 8px;\n  position: absolute;\n  top: 13px;\n  inset-inline: 0;\n  background: linear-gradient(\n    to right,\n    var(--accent) var(--tk-position),\n    var(--tk-border) var(--tk-position)\n  );\n}\n.tk-rail span {\n  display: flex;\n  position: relative;\n  align-items: center;\n  flex-direction: column;\n  gap: 10px;\n  width: 0;\n  white-space: nowrap;\n  font-size: 12px;\n  color: var(--muted);\n}\n.tk-rail i {\n  display: block;\n  width: 12px;\n  height: 12px;\n  background: var(--muted);\n  border-radius: 50%;\n  border: 2px solid var(--surface);\n  box-shadow: 0 0 0 1px var(--tk-border);\n  transition: scale 180ms var(--tk-ease);\n}\n.tk-rail .tk-reached i {\n  background: var(--accent);\n}\n.tk-rail .tk-chosen {\n  color: var(--ink);\n  font-weight: 600;\n}\n.tk-rail .tk-chosen i {\n  scale: 1.56;\n  box-shadow:\n    0 0 0 1px var(--accent),\n    0 2px 4px var(--kit-shade);\n}\n.tk-split {\n  height: 124px;\n}\n.tk-poster {\n  position: relative;\n  height: 100%;\n  border-radius: 12px;\n  overflow: hidden;\n}\n.tk-poster > svg {\n  width: 100%;\n  height: 100%;\n  position: absolute;\n  inset: 0;\n}\n.tk-poster > svg:last-child {\n  filter: grayscale(1);\n  clip-path: inset(0 0 0 var(--tk-position));\n}\n.tk-divider {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n}\n.tk-divider:before {\n  content: \"\";\n  position: absolute;\n  left: clamp(1px, var(--tk-position), 100% - 1px);\n  top: 0;\n  bottom: 0;\n  transform: translateX(-50%);\n  width: 2px;\n  background: var(--primary);\n  box-shadow: 0 0 0 1px var(--on-primary);\n}\n.tk-divider svg {\n  position: absolute;\n  top: 50%;\n  left: clamp(19px, var(--tk-position), 100% - 19px);\n  translate: -50% -50%;\n  rotate: 90deg;\n  width: 30px;\n  height: 30px;\n  padding: 6px;\n  border-radius: 100%;\n  background: var(--primary);\n  color: var(--on-primary);\n  border: 1px solid var(--on-primary);\n  box-shadow: 0 3px 8px var(--kit-shade-deep);\n  transition: scale 0.16s;\n}\n.tk-split:active svg.ph {\n  scale: 1.1;\n}\n\n/* Backup status is independent of the optimistic switch position. */\n#tk-sync .tk-row > span:nth-child(2) {\n  display: grid;\n  flex: 1;\n}\n.tk-server {\n  width: 42px;\n  height: 42px;\n  display: grid;\n  place-items: center;\n  border-radius: 13px;\n  color: var(--accent);\n  background: var(--tint);\n  transition:\n    background-color 170ms,\n    color 170ms;\n}\n#tk-sync[data-backup=\"failed\"] .tk-server {\n  background: var(--orbit-alert-bg);\n  color: var(--danger-ink);\n}\n#tk-sync[data-backup=\"failed\"] [role=\"status\"] {\n  color: var(--danger-ink);\n}\n#tk-sync[data-backup=\"enabled\"] .tk-server {\n  background: var(--orbit-good-bg);\n  color: var(--success-ink);\n}\n.tk-sync-note,\n.tk-hold-footer {\n  min-height: 40px;\n}\n.tk-state {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 12px;\n}\n.tk-state:before {\n  content: \"\";\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--success-ink);\n}\n.tk-state.tk-paused:before {\n  background: var(--warning-ink);\n}\n#jump-tactile .tk-hold {\n  background: var(--tk-deep);\n  color: var(--ink);\n  border: 1px solid var(--tk-border);\n  position: relative;\n  min-height: 52px;\n  overflow: hidden;\n  border-radius: 15px;\n  isolation: isolate;\n  touch-action: pan-y;\n  box-shadow:\n    inset 0 1px color-mix(in srgb, var(--kit-light) 7%, transparent),\n    0 2px 0 var(--line);\n  -webkit-touch-callout: none;\n}\n#jump-tactile .tk-hold:hover {\n  background: var(--tk-bright);\n}\n#jump-tactile .tk-hold[data-progress] {\n  box-shadow: inset 0 2px 6px var(--kit-shade-soft);\n}\n.tk-hold span {\n  display: flex;\n  gap: 8px;\n  align-items: center;\n  pointer-events: none;\n}\n.tk-hold:before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  background: color-mix(in srgb, var(--accent) 20%, var(--surface));\n  transform-origin: left;\n  transform: scaleX(0);\n}\n.tk-hold[data-progress=\"holding\"]:before {\n  transform: scaleX(1);\n  transition: transform 1s linear;\n}\n#jump-tactile .tk-hold[data-progress=\"ready\"] {\n  color: var(--on-accent);\n  background: var(--accent);\n}\n.tk-tools {\n  position: relative;\n}\n#jump-tactile .tk-open,\n#jump-tactile .tk-vote {\n  border-radius: 50%;\n  background: var(--accent);\n  color: var(--on-accent);\n  border: 0;\n  width: 44px;\n  height: 44px;\n  flex: none;\n  padding: 0;\n  box-shadow:\n    inset 0 1px color-mix(in srgb, var(--kit-light) 23%, transparent),\n    0 2px 4px var(--kit-shade),\n    0 3px 12px color-mix(in srgb, var(--accent) 9%, transparent);\n  transition:\n    background 180ms,\n    color 180ms,\n    box-shadow 180ms;\n}\n#jump-tactile .tk-open:hover,\n#jump-tactile .tk-vote:hover {\n  box-shadow: 0 0 0 5px var(--tint);\n}\n#tk-tools .tk-open svg {\n  transition: transform 220ms var(--tk-ease);\n}\n#tk-tools .tk-open[aria-expanded=\"true\"] {\n  background: var(--tk-bright);\n  color: var(--ink);\n}\n.tk-open[aria-expanded=\"true\"] svg {\n  transform: rotate(45deg);\n}\n.tk-tools small {\n  position: absolute;\n  left: 58px;\n  transition: opacity 140ms;\n}\n.tk-open[aria-expanded=\"true\"] + small {\n  opacity: 0;\n}\n#tk-dates {\n  display: flex;\n  gap: 6px;\n}\n#tk-dates button {\n  width: 44px;\n  min-height: 44px;\n  padding: 0;\n  font-size: 12px;\n  border-radius: 100%;\n  transition:\n    translate 260ms var(--tk-ease),\n    opacity 150ms,\n    background-color 180ms;\n}\n#tk-dates button[aria-pressed=\"true\"] {\n  background: var(--tint);\n  border-color: var(--accent);\n  color: var(--ink);\n}\n#tk-dates button:nth-child(2) {\n  transition-delay: 30ms;\n}\n#tk-dates button:nth-child(3) {\n  transition-delay: 60ms;\n}\n#tk-dates[inert] button {\n  opacity: 0;\n  translate: -20px 0;\n  transition-delay: 0ms;\n}\n#tk-dates[inert] {\n  pointer-events: none;\n}\n.tk-vote-box {\n  background: linear-gradient(115deg, var(--soft), var(--tint));\n  border-radius: 15px;\n  padding: 12px 16px;\n}\n.tk-vote-box > span {\n  display: grid;\n  gap: 2px;\n}\n#jump-tactile .tk-vote {\n  position: relative;\n}\n#jump-tactile .tk-vote[aria-disabled=\"true\"] {\n  background: var(--tk-bright);\n  color: var(--muted);\n  cursor: default;\n  box-shadow: none;\n}\n.tk-vote span {\n  position: absolute;\n  top: -4px;\n  pointer-events: none;\n  background: var(--ink);\n  color: var(--surface);\n  padding: 3px 7px;\n  border-radius: 30px;\n  font-size: 12px;\n}\n@media (pointer: coarse), (max-width: 760px) {\n  #jump-tactile .tk-check,\n  #jump-tactile button,\n  .tk-hold-footer,\n  .tk-sync-note {\n    min-height: 44px;\n  }\n}\n@media (prefers-reduced-motion: reduce), (forced-colors: active) {\n  #jump-tactile .kit-cell,\n  #jump-tactile .kit-cell *,\n  #jump-tactile .kit-cell *::after,\n  #jump-tactile .kit-cell *::before {\n    transition: none !important;\n  }\n}\n@media (forced-colors: active) {\n  .tk-sky {\n    display: none;\n  }\n  #jump-tactile .tk-seek input[type=\"range\"] {\n    height: 36px;\n    top: calc(50% - 18px);\n  }\n  #jump-tactile .tk-tier input[type=\"range\"] {\n    top: 0;\n  }\n  .tk-tier input::-webkit-slider-thumb {\n    appearance: auto;\n    width: auto;\n  }\n  .tk-tick input,\n  .tk-seek input[type=\"range\"] {\n    opacity: 1 !important;\n    appearance: auto !important;\n  }\n  .tk-tick > span,\n  .tk-bars,\n  .tk-playhead,\n  .tk-divider,\n  .tk-rail i {\n    visibility: hidden;\n  }\n  .tk-tick input:focus-visible + span {\n    visibility: visible;\n  }\n  #jump-tactile button {\n    border: 1px solid ButtonText !important;\n  }\n  #jump-tactile button[aria-pressed=\"true\"] {\n    outline: 2px solid Highlight;\n  }\n}";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;


"use strict";
// Each control owns a local demo. No data is submitted to a remote service.
const orbitTactileKit = (() => {
  // One set of renderers serves both the Orbit group and individually mounted controls.
  const props = typeof originalProps === "object" && originalProps ? originalProps : {};
  const emit = typeof originalEmit === "function" ? originalEmit : () => {};
  const glyph = Scene.icon;
  const item = (key, title, keywords, icon, render, setup) => ({
    id: "tk-" + key,
    title,
    keywords,
    icon,
    render,
    setup,
  });
  const row = (start, end) => `<div class="tk-row">${start}${end}</div>`;
  const toggle = (title, initial = false) => `<label class="tk-row tk-toggle"><span>${title}</span>
    <input role="switch" type="checkbox" class="ui-switch" aria-label="${title}" ${initial ? "checked" : ""}></label>`;
  const check = (title, checked = false) => `<span class="tk-tick">
    <input type="checkbox" aria-label="${title}" ${checked ? "checked" : ""}>
    <span aria-hidden="true">${glyph("check", 14, "bold")}</span></span>`;
  const range = (title, value, max) =>
    `<input type="range" min="0" max="${max}" value="${value}" aria-label="${title}">`;
  const tiers = [1, 7, 14, 30, 90];
  const channels = ["邮件", "短信", "站内信"];
  const wave = [
    1, 2, 4, 3, 5, 9, 12, 13, 7, 9, 6, 10, 7, 9, 5, 2, 1, 3, 4, 7, 10, 8, 4, 5, 7, 8, 4, 3, 5, 3, 2,
    1, 1, 3, 6, 3, 4, 7, 12, 15, 13, 7, 9, 14, 10, 11, 9, 7, 11, 6, 3, 2, 5, 3, 6, 8, 6, 3, 4, 1, 2,
    1,
  ];
  // A tiny landscape keeps preview changes local to this card.
  const sky = () => `<div class="tk-sky" aria-hidden="true">
    <i></i><span></span>
    <svg viewBox="0 0 320 90" preserveAspectRatio="none">
      <path d="M0 46 25 39 39 40 76 24 112 44 140 35 171 53 212 40 272 62 320 43V90H0Z" opacity=".38"/>
      <path d="M0 50 33 45 60 50 82 61 118 55 152 60 183 47 196 46 264 60 320 50V90H0Z" opacity=".55"/>
      <path d="M0 68Q55 37 125 74T242 66Q273 52 320 49V90H0Z" opacity=".7"/>
      <path d="M0 72Q52 87 114 76T232 81Q274 89 320 61V90H0Z"/>
    </svg>
  </div>`;
  // The treatment is a live filter over the same poster, not two unrelated images.
  const poster = `<svg viewBox="0 0 332 116" preserveAspectRatio="xMidYMid slice">
    <rect fill="#173855" width="332" height="116"/>
    <circle r="98" fill="#285f7a" cx="103" cy="57"/>
    <circle r="77" fill="#4994a4" cx="103" cy="57"/>
    <circle r="57" fill="#91d8cb" cx="103" cy="57"/>
    <path d="M65 116V76Q65 34 103 34T141 76V116Z" fill="#fcdaac"/>
    <circle r="23" fill="#ff7739" cx="103" cy="77"/>
    <path d="M0 99Q76 75 146 89T332 20V116H0Z" fill="#ebac77"/>
    <path d="M0 86Q118 130 205 74T332 48V116H0Z" fill="#ec6e40"/>
    <path d="M0 91Q98 138 210 81Q284 48 332 66V116H0Z" fill="#af2d39"/>
    <path d="M0 109Q82 120 199 95T332 83V116H0Z" fill="#621c46"/>
  </svg>`;
  const items = [
    item(
      "focus",
      props.label ? "状态开关" : "专注开关",
      "日夜 免打扰 模式 情景 通知 打断 switch focus",
      "Moon",
      () => sky() + toggle("专注模式", true) + '<small role="status"></small>',
      focusMode,
    ),
    item(
      "steps",
      "三态勾选",
      "全选 半选 清单 交接 完成 checkbox indeterminate",
      "ListChecks",
      () => `<label class="tk-check tk-all">${check("全选交接项")}<b>交接清单</b><output></output>
      <svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9" pathLength="1"/></svg></label>
      ${["核对款项", "归档合同", "移交客户"].map((task, i) => `<label class="tk-check">${check(task, i === 0)}<span>${task}</span></label>`).join("")}`,
      checklist,
    ),
    item(
      "wave",
      "波形滑块",
      "音轨 音频 时间轴 进度 定位 拖动 波形 waveform slider",
      "Clock3",
      () =>
        row(`<b>访谈片段</b>`, `<small>时间定位</small>`) +
        `<div class="tk-seek tk-wave"><div aria-hidden="true" class="tk-bars">${wave.map((n) => `<i style="height:${n * 6}%"></i>`).join("")}</div><span class="tk-playhead"></span>${range("音频位置", 43, 120)}</div>` +
        row(
          `<button type="button" aria-label="后退 5 秒">${glyph("arrow-counter-clockwise", 16)}5s</button>`,
          `<span><output></output><small> / 02:00</small></span><button type="button" aria-label="前进 5 秒">5s${glyph("arrow-counter-clockwise", 16)}</button>`,
        ),
      seekWave,
    ),
    item(
      "hold",
      "长按按钮",
      "按住 松开 取消 持续 按压 确认 暂停 队列 hold press",
      "Timer",
      () =>
        row(`<b>${Scene.escape(props.label ?? (props.labels || props.requestOnly ? "操作确认" : "工单自动分配"))}</b>`, '<span class="tk-state"></span>') +
        `<button type="button" class="tk-hold" aria-describedby="tk-hold-hint"><span></span></button>
      <div class="tk-hold-footer"><small id="tk-hold-hint" role="status"></small><button type="button" hidden>取消</button></div>`,
      holdButton,
    ),
    item(
      "sync",
      "回执开关",
      "自动备份 保存失败 异步 回退 回滚 重试 switch retry",
      "Database",
      () =>
        row(
          `<div class="tk-server">${glyph("database", 26, "duotone")}</div><span><b>项目备份</b><small>每天 02:00</small></span>`,
          "<small>模拟回执</small>",
        ) +
        toggle("自动备份") +
        `<div class="tk-sync-note"><small role="status">首次保存会模拟连接中断</small><button type="button" hidden>重试</button></div>`,
      backup,
    ),
    item(
      "cap",
      "限选勾选",
      "多选 限制 通知渠道 复选框 checkbox limit",
      "Mail",
      () =>
        row("<b>故障提醒</b>", "<small>最多 2 种</small>") +
        `<div class="tk-channels">${channels.map((name, i) => `<label>${check(name, i === 0)}${glyph(["envelope", "chat-text", "tray"][i], 23, "duotone")}<span>${name}</span></label>`).join("")}</div><small role="status"></small>`,
      cap,
    ),
    item(
      "tier",
      "档位滑块",
      "档位 离散 刻度 吸附 保留天数 阶梯 slider steps",
      "SlidersHorizontal",
      () =>
        row("<b>日志留存</b>", "<small>每天 2 GB</small>") +
        `<div class="tk-estimate"><output></output><small></small></div><div class="tk-seek tk-tier">
      <div aria-hidden="true" class="tk-rail">${tiers.map((n) => `<span><i></i>${n} 天</span>`).join("")}</div>${range("保留天数", 2, tiers.length - 1)}</div>`,
      tier,
    ),
    item(
      "tools",
      "快捷操作组",
      "展开 收起 悬浮按钮 快捷菜单 稍后提醒 快速操作 speed dial",
      "CalendarClock",
      () =>
        row("<b>合同到期</b>", glyph("clock-countdown", 20)) +
        `<output></output><div class="tk-tools">
        <button class="tk-open" type="button" aria-label="设置提前提醒" aria-expanded="false" aria-controls="tk-dates">${glyph("plus", 22, "bold")}</button>
        <small>调整提醒时间</small>
        <div id="tk-dates" role="group" aria-label="提前天数" inert>${[1, 3, 7].map((d) => `<button type="button" data-days="${d}">${d} 天</button>`).join("")}</div>
      </div>`,
      tools,
    ),
    item(
      "linked",
      "联动开关",
      "总开关 记忆 父子设置 屏蔽 禁用 switch parent",
      "Clock3",
      () =>
        toggle("下班后提醒", true) +
        `<div class="tk-options">${toggle("服务到期", true)}${toggle("合同变更")}</div><small role="status"></small>`,
      linked,
    ),
    item(
      "deps",
      "依赖勾选",
      "依赖关系 互锁 前置条件 导出 复选框 checkbox",
      "Download",
      () =>
        row("<b>导出内容</b>", "<small>基础报表必选</small>") +
        `<div>${["包含附件", "生成附件清单"].map((x, i) => `<label class="tk-check">${check(x, true)}<span>${x}</span><small>${i === 0 ? "3.4 MB" : "12 KB"}</small></label>`).join("")}</div>
      <small role="status"></small>`,
      deps,
    ),
    item(
      "split",
      "对比滑块",
      "前后 分屏 原图 滤镜 预览 对比条 拖动 slider compare",
      "Columns3",
      () =>
        `<div class="tk-seek tk-split"><div aria-hidden="true" class="tk-poster">${poster}${poster}</div>
      <span aria-hidden="true" class="tk-divider">${glyph("arrows-down-up", 17)}</span>${range("原图占比", 44, 100)}</div>` +
        row("<small>原图</small>", "<output></output><small>黑白</small>"),
      split,
    ),
    item(
      "vote",
      "连点按钮",
      "累计 加票 提案 点赞 上限 撤回投票 vote repeat",
      "TrendingUp",
      () =>
        row("<b>需求投票</b>", "<small>每人 5 票</small>") +
        `<div class="tk-vote-box">
        <span><small>批量改价</small><output></output></span>
        <button type="button" class="tk-vote" aria-label="给批量改价投票">${glyph("plus", 22, "bold")}</button>
      </div>
      <div class="tk-row"><small></small><button type="button" disabled>撤回一票</button></div>`,
      vote,
    ),
  ];

  function focusMode(root) {
    const sw = root.querySelector("input");
    const status = root.querySelector("small");
    if (typeof props.value === "boolean") sw.checked = props.value;
    if (props.label) {
      root.querySelector(".tk-toggle span").textContent = props.label;
      sw.setAttribute("aria-label", props.label);
    }
    const draw = () => {
      status.textContent = sw.checked ? (props.onLabel ?? (props.label ? "已启用" : "已静音 · 仅接收紧急提醒")) : (props.offLabel ?? (props.label ? "已停用" : "已恢复全部通知"));
    };
    sw.onchange = () => {
      draw();
      emit("change", { value: sw.checked });
    };
    draw();
  }

  function checklist(root) {
    const [all, ...tasks] = root.querySelectorAll("input");
    const ring = root.querySelector("circle:last-child");
    if (props.label) root.querySelector(".tk-all b").textContent = props.label;
    if (Array.isArray(props.value)) tasks.forEach((el, i) => { el.checked = !!props.value[i]; });
    const draw = () => {
      const count = tasks.filter((i) => i.checked).length;
      all.checked = count === tasks.length;
      all.indeterminate = count > 0 && !all.checked;
      ring.style.strokeDashoffset = 1 - count / tasks.length;
      root.querySelector("output").textContent = `${count} / ${tasks.length}`;
    };
    root.onchange = (e) => {
      if (e.target === all)
        tasks.forEach((t) => {
          t.checked = all.checked;
        });
      draw();
      emit("change", { value: tasks.map(t => t.checked) });
    };
    draw();
  }

  function slider(root, draw) {
    const input = root.querySelector("input");
    const rail = input.parentElement;
    const isTier = root.id === "tk-tier";
    const position = isTier ? tiers.indexOf(props.value) : props.value;
    if (Number.isFinite(position) && position >= 0) input.valueAsNumber = position;
    input.oninput = (event) => {
      const value = input.valueAsNumber;
      rail.style.setProperty("--tk-position", (value / Number(input.max)) * 100 + "%");
      input.setAttribute("aria-valuetext", draw(value));
      if (event) emit("change", { value: isTier ? tiers[value] : value });
    };
    input.oninput();
    return input;
  }

  function seekWave(root) {
    const [back, forward] = root.querySelectorAll("button");
    const samples = root.querySelectorAll(".tk-bars i");
    const clock = root.querySelector("output");
    const fmt = (n) => String(n).padStart(2, "0");
    const input = slider(root, (value) => {
      samples.forEach((bar, i) =>
        bar.classList.toggle("tk-before", i < (value / 120) * samples.length),
      );
      clock.textContent = fmt(Math.floor(value / 60)) + ":" + fmt(value % 60);
      back.disabled = value === 0;
      forward.disabled = value === 120;
      return value + " 秒";
    });
    [back, forward].forEach(
      (button, i) =>
        (button.onclick = (event) => {
          input.valueAsNumber += i ? 5 : -5;
          input.oninput(event);
        }),
    );
  }

  function tier(root) {
    const marks = root.querySelectorAll(".tk-rail span");
    slider(root, (value) => {
      const days = tiers[value];
      root.querySelector("output").textContent = days + " 天";
      root.querySelector(".tk-estimate small").textContent = "预计 " + days * 2 + " GB";
      marks.forEach((m, i) => {
        m.classList.toggle("tk-chosen", i === value);
        m.classList.toggle("tk-reached", i <= value);
      });
      return days + " 天";
    });
  }

  function split(root) {
    slider(root, (value) => {
      root.querySelector("output").textContent = `${value}% · ${100 - value}%`;
      return `原图 ${value}%，黑白 ${100 - value}%`;
    });
  }

  function backup(root) {
    const sw = root.querySelector("input"),
      status = root.querySelector("[role=status]"),
      retry = root.querySelector("button");
    const controller = new AbortController();
    const { signal } = controller;
    const custom = typeof props.save === "function" || props.label != null ||
      props.description != null || typeof props.value === "boolean";
    if (custom) {
      const label = props.label || "自动备份";
      root.querySelector(".tk-row b").textContent = label;
      root.querySelector(".tk-row span small").textContent = props.description || "";
      root.querySelector(".tk-row > small").textContent = props.save ? "自动保存" : "本地设置";
      root.querySelector(".tk-toggle span").textContent = "启用";
      sw.setAttribute("aria-label", label);
      sw.checked = !!props.value;
      status.textContent = sw.checked ? "已启用" : "已关闭";
    }
    let confirmed = sw.checked,
      fail = true,
      timer;
    const busy = () => sw.hasAttribute("aria-busy");
    // Keep focus during the request. The previous confirmed value survives failure.
    sw.onclick = (e) => {
      if (busy()) e.preventDefault();
    };
    function save(value) {
      if (busy() || signal.aborted) return;
      retry.hidden = true;
      sw.checked = value;
      sw.setAttribute("aria-disabled", "true");
      sw.setAttribute("aria-busy", "true");
      status.textContent = "正在保存设置…";
      root.dataset.backup = "saving";
      function finish(ok) {
        if (signal.aborted) return;
        sw.removeAttribute("aria-busy");
        sw.removeAttribute("aria-disabled");
        if (!ok) {
          sw.checked = confirmed;
          status.textContent = custom ? "保存失败，已恢复原设置" : "连接中断，已恢复原设置";
          root.dataset.backup = "failed";
          retry.hidden = false;
          emit("error", { value: confirmed, attempted: value });
        } else {
          confirmed = value;
          status.textContent = custom ? (value ? "已启用" : "已关闭")
            : (value ? "已启用 · 每日自动备份" : "已关闭 · 现有备份保留");
          root.dataset.backup = value ? "enabled" : "off";
          emit("change", { value });
        }
      }
      if (custom) {
        Promise.resolve().then(() => {
          if (!signal.aborted) return props.save?.({ value, signal });
        }).then(() => finish(true), () => finish(false));
      } else {
        timer = setTimeout(() => {
          finish(!fail);
          fail = false;
        }, 820);
      }
    }
    sw.onchange = () => save(sw.checked);
    retry.onclick = () => {
      sw.focus({ preventScroll: true });
      save(!confirmed);
    };
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }

  function cap(root) {
    const boxes = [...root.querySelectorAll("input")];
    const status = root.querySelector("[role=status]");
    if (props.label) root.querySelector(".tk-row b").textContent = props.label;
    if (Array.isArray(props.value)) {
      const selected = new Set(props.value.filter(x => channels.includes(x)).slice(0, 2));
      boxes.forEach((box, i) => { box.checked = selected.has(channels[i]); });
    }
    const draw = () => {
      const count = boxes.filter((x) => x.checked).length;
      boxes.forEach((x) => (x.disabled = !x.checked && count === 2));
      status.textContent =
        count === 2
          ? "已达上限，取消一项可更换"
          : count
            ? "已选 1 种，可再选 1 种"
            : "未选择提醒渠道";
    };
    root.onchange = () => {
      draw();
      emit("change", { value: channels.filter((_, i) => boxes[i].checked) });
    };
    draw();
  }
  function linked(root) {
    const [master, ...children] = root.querySelectorAll("input");
    if (typeof props.value === "boolean") master.checked = props.value;
    if (props.label) {
      root.querySelector(".tk-toggle span").textContent = props.label;
      master.setAttribute("aria-label", props.label);
    }
    if (Array.isArray(props.children)) children.forEach((el, i) => {
      if (typeof props.children[i] === "boolean") el.checked = props.children[i];
    });
    const draw = () => {
      children.forEach((x) => (x.disabled = !master.checked));
      const count = children.filter((x) => x.checked).length;
      root.querySelector("[role=status]").textContent = master.checked
        ? `非工作时间接收 ${count} 类提醒`
        : "提醒已暂停，保留下级设置";
    };
    root.onchange = () => {
      draw();
      emit("change", { value: master.checked, children: children.map(x => x.checked) });
    };
    draw();
  }

  function deps(root) {
    const [files, list] = root.querySelectorAll("input");
    if (Array.isArray(props.value)) {
      files.checked = !!props.value[0];
      list.checked = !!props.value[1];
    }
    const draw = () => {
      if (!files.checked) list.checked = false;
      list.disabled = !files.checked;
      root.querySelector("[role=status]").textContent = files.checked
        ? list.checked
          ? "附加 3 个文件和 1 份清单"
          : "仅附加 3 个文件"
        : "勾选附件后可生成清单";
    };
    root.onchange = () => {
      draw();
      emit("change", { value: [files.checked, list.checked] });
    };
    draw();
  }

  // Release inside the original button to commit. A short press or keyboard activation
  // offers an explicit confirmation so holding is never required.
  function holdButton(root) {
    const [button, cancel] = root.querySelectorAll("button");
    const hint = root.querySelector("small");
    let pointer,
      timer,
      ready = false,
      paused = !!props.value,
      reviewing = false;
    const custom = props.label || props.labels || props.requestOnly;
    const labels = props.labels ?? {};
    const paint = () => {
      const label = custom ? paused ? labels.disable ?? "关闭" : labels.enable ?? "开启"
        : paused ? "恢复" : "暂停";
      const state = root.querySelector(".tk-state");
      state.textContent = custom ? paused ? labels.on ?? "已开启" : labels.off ?? "未开启"
        : paused ? "已暂停" : "分配中";
      state.classList.toggle("tk-paused", paused);
      const caption = reviewing ? labels.confirm ?? "确认" + label : "长按" + label;
      button.firstElementChild.innerHTML = glyph(custom ? "check" : paused ? "play" : "pause", 17, "fill") + Scene.escape(caption);
      hint.textContent = reviewing ? custom ? labels.description ?? "请确认操作" : "将影响新工单"
        : "按住 1 秒，或点按后确认";
      cancel.hidden = !reviewing;
    };
    function stop() {
      clearTimeout(timer);
      pointer = undefined;
      ready = false;
      button.removeAttribute("data-progress");
    }
    function reset() {
      stop();
      reviewing = false;
      paint();
    }
    button.onpointerdown = (e) => {
      if (e.button !== 0 || !e.isPrimary || reviewing) return;
      pointer = e.pointerId;
      button.setPointerCapture(pointer);
      button.dataset.progress = "holding";
      hint.textContent = "保持按压 · 移出可取消";
      timer = setTimeout(() => {
        ready = true;
        button.dataset.progress = "ready";
        hint.textContent = "松开确认 · 移出可取消";
      }, 1000);
    };
    button.onpointermove = (e) => {
      if (e.pointerId !== pointer) return;
      const r = button.getBoundingClientRect();
      if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom)
        reset();
    };
    button.onpointercancel = reset;
    button.oncontextmenu = (e) => e.preventDefault();
    button.onclick = (e) => {
      if (e.detail && !reviewing && pointer === undefined) return;
      if (ready || reviewing) {
        const value = !paused;
        if (!props.requestOnly) paused = value;
        reset();
        emit(props.requestOnly ? "request" : "change", { value });
      } else {
        stop();
        reviewing = true;
        paint();
      }
    };
    const dismiss = () => {
      reset();
      button.focus({ preventScroll: true });
    };
    cancel.onclick = dismiss;
    root.onkeydown = (e) => {
      if (e.key === "Escape") dismiss();
    };
    root.onfocusout = (e) => {
      if (!root.contains(e.relatedTarget)) reset();
    };
    window.addEventListener("blur", reset);
    paint();
    return () => {
      clearTimeout(timer);
      window.removeEventListener("blur", reset);
    };
  }

  function tools(root) {
    const opener = root.querySelector(".tk-open"),
      options = root.querySelector("#tk-dates");
    function choose(days) {
      root.querySelector("output").textContent = "提前 " + days + " 天提醒";
      for (const b of options.children) b.setAttribute("aria-pressed", b.dataset.days === days);
    }
    function expand(show, restore = false) {
      opener.setAttribute("aria-expanded", show);
      options.inert = !show;
      if (restore) opener.focus({ preventScroll: true });
    }
    if (props.label) root.querySelector(".tk-row b").textContent = props.label;
    choose([1, 3, 7].includes(props.value) ? String(props.value) : "3");
    opener.onclick = () => expand(options.inert);
    for (const b of options.children)
      b.onclick = () => {
        choose(b.dataset.days);
        expand(false, true);
        emit("change", { value: Number(b.dataset.days) });
      };
    root.onkeydown = (e) => {
      if (e.key === "Escape") expand(false, true);
    };
    root.onfocusout = (e) => {
      if (!root.contains(e.relatedTarget)) expand(false);
    };
  }

  function vote(root) {
    const [plus, undo] = root.querySelectorAll("button");
    const total = root.querySelector("output"),
      balance = root.querySelector(".tk-row:last-child small");
    const max = Number.isSafeInteger(props.max) && props.max > 0 ? props.max : 5;
    const base = Number.isSafeInteger(props.base) && props.base >= 0 ? props.base : (props.label || props.unit ? 0 : 28);
    const unit = props.unit || "票";
    let votes = Number.isSafeInteger(props.value) ? Math.max(0, Math.min(props.value, max)) : 0;
    if (props.label) {
      root.querySelector(".tk-vote-box small").textContent = props.label;
      plus.setAttribute("aria-label", "给" + props.label + "投票");
    }
    if (props.unit || props.title) {
      root.querySelector(".tk-row b").textContent = props.title || "累计数量";
      undo.textContent = props.undoLabel || "撤回一次";
      plus.setAttribute("aria-label", props.addLabel || "增加一" + unit);
    }
    root.querySelector(".tk-row small").textContent = `每人 ${max} ${unit}`;
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    const clearMarks = () => {
      for (const mark of plus.querySelectorAll("span")) {
        for (const burst of mark.getAnimations()) burst.cancel();
        mark.remove();
      }
    };
    reduced.addEventListener("change", clearMarks);
    function draw() {
      total.textContent = base + votes + " " + unit;
      balance.textContent = `${props.unit ? "已用" : "我的投票"} ${votes} / ${max}`;
      undo.disabled = !votes;
      plus.setAttribute("aria-disabled", votes === max);
    }
    plus.onclick = () => {
      if (votes === max) return;
      votes++;
      draw();
      emit("change", { value: votes, total: base + votes });
      if (plus.animate && !reduced.matches) {
        const mark = document.createElement("span");
        mark.textContent = "+1";
        mark.setAttribute("aria-hidden", "true");
        plus.appendChild(mark);
        const delta = votes % 2 ? 12 : -12;
        const burst = mark.animate(
          [
            { opacity: 0 },
            { opacity: 1, offset: 0.24 },
            { opacity: 0, transform: `translate(${delta}px,-37px)` },
          ],
          { duration: 540, easing: "ease-out" },
        );
        burst.onfinish = burst.oncancel = () => mark.remove();
      }
    };
    undo.onclick = () => {
      if (!votes) return;
      votes--;
      clearMarks();
      draw();
      emit("change", { value: votes, total: base + votes });
      if (!votes) plus.focus({ preventScroll: true });
    };
    draw();
    return () => {
      reduced.removeEventListener("change", clearMarks);
      clearMarks();
    };
  }

  function bind(root) {
    const disposers = items.map(({ id, setup }) => {
      const cell = root.querySelector("#" + id);
      if (cell) return setup(cell);
    });
    return () => disposers.forEach((dispose) => dispose?.());
  }
  return { items, bind };
})();
  return orbitTactileKit;
}
