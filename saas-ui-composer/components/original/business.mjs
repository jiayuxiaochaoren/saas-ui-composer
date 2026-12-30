// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="*,\n*::before,\n*::after {\n  box-sizing: border-box;\n}\nbody {\n  margin: 0;\n  font:\n    14px/1.5 -apple-system,\n    BlinkMacSystemFont,\n    \"Segoe UI\",\n    \"PingFang SC\",\n    \"Microsoft YaHei\",\n    sans-serif;\n  font-variant-numeric: tabular-nums;\n  -webkit-font-smoothing: antialiased;\n}\ninput,\nbutton,\ntextarea,\nselect {\n  font: inherit;\n  color: inherit;\n}\nbutton:enabled {\n  cursor: pointer;\n}\n:focus-visible {\n  outline: 2px solid var(--accent, currentColor);\n  outline-offset: 3px;\n}\nsvg.ph {\n  flex: none;\n  vertical-align: middle;\n  display: inline-block;\n}\n@media (prefers-reduced-motion: reduce) {\n  *,\n  *::before,\n  *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n    scroll-behavior: auto !important;\n  }\n}\n\n/* Optional, scoped field baseline. Keep native keyboard, focus and mobile semantics. */\n:where([data-template]) select:not([multiple]):not([size]) {\n  --select-inset: 12px;\n  appearance: none;\n  -webkit-appearance: none;\n  box-sizing: border-box;\n  text-overflow: ellipsis;\n  min-height: var(--control-h, 36px);\n  padding-block: max(0px, calc((var(--control-h, 36px) - 22px) / 2));\n  padding-inline: 12px calc(var(--select-inset) + 24px);\n  background-color: var(--field-bg, var(--surface, white));\n  background-image: var(--select-arrow, url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2358606c' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\"));\n  background-position: right var(--select-inset) center;\n  background-repeat: no-repeat;\n  background-size: 16px 16px;\n  font: inherit;\n  font-weight: 450;\n  font-size: 13px;\n  line-height: 20px;\n  cursor: pointer;\n  transition:\n    border-color 0.14s,\n    box-shadow 0.14s;\n}\n[data-template] select:not([multiple]):not([size]):dir(rtl) {\n  background-position: left var(--select-inset) center;\n  padding-right: 12px;\n  padding-left: calc(var(--select-inset) + 24px);\n}\n[data-template] :is(input, textarea, select):not(:disabled):not([type=\"checkbox\"]):hover {\n  border-color: var(--control-hover, var(--muted, #bfc4ce));\n}\n[data-template] :is(input, textarea, select):not(:disabled):not([type=\"checkbox\"]):focus-visible,\n[data-template] .find:focus-within {\n  outline: none;\n  border-color: var(--accent, #365ce9);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent, #365ce9) 13%, transparent);\n}\n[data-template] .find input:focus-visible {\n  box-shadow: none !important;\n}\n[data-template] select:disabled {\n  opacity: 0.58;\n  cursor: not-allowed;\n}\n@media (forced-colors: active) {\n  [data-template] select:not([multiple]):not([size]) {\n    appearance: auto;\n    background-image: none;\n    padding-inline: 10px;\n  }\n  [data-template] :focus-visible {\n    outline: 2px solid Highlight !important;\n  }\n}\n\n:root { --select-arrow: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23A7A7A6' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\"); }\n\n\n#scene :is(h1, h2, p) {\n  margin: 0;\n}\n#scene h1 {\n  font-size: 26px;\n  font-weight: 650;\n}\n#scene h1:focus {\n  outline: 0;\n}\n#scene h2 {\n  font-size: 17px;\n  font-weight: 620;\n}\n#scene small {\n  font-size: 12px;\n  color: var(--muted);\n}\n#scene [data-shop] {\n  display: inline-flex;\n  gap: 7px;\n  align-items: center;\n  justify-content: center;\n  background: none;\n  border: 0;\n  padding: 0;\n  color: inherit;\n  transition:\n    background-color 0.14s,\n    color 0.14s;\n}\n#scene [data-shop]:enabled:hover {\n  color: var(--accent);\n}\n#scene [data-shop]:disabled {\n  opacity: 0.5;\n}\n#scene [data-shop].lime {\n  background: var(--accent);\n  color: #101109;\n  font-weight: 600;\n  font-size: 13px;\n  min-height: 38px;\n  padding: 0 15px;\n  border-radius: 9px;\n}\n#scene [data-shop].lime:enabled:hover {\n  background: #d2f336;\n  color: #101109;\n}\n#scene :is(select, input):where(:not([data-page-size])) {\n  min-height: 38px;\n  border: 1px solid #41413f;\n  border-radius: 9px;\n  background-color: var(--field-bg);\n}\n#scene select:not([multiple]):not([size]):where(:not([data-page-size])) {\n  min-width: 116px;\n}\n.toolbar,\n.toolbar > div,\n.range,\n.segment,\n.plot-head,\n.headline,\n.order-filters,\n.sku,\n.stage,\n.order-item,\n.legend,\n.legend span,\n.order-filters label {\n  display: flex;\n  align-items: center;\n}\n#scene .about {\n  color: var(--muted);\n  font-size: 12px;\n  min-height: 28px;\n}\n#shop {\n  padding: 0 var(--gutter) 36px;\n}\n.toolbar {\n  justify-content: space-between;\n  padding: clamp(22px, 1.8vw, 36px) 0;\n  gap: 14px;\n}\n.toolbar > div {\n  gap: 18px;\n}\n.range {\n  gap: 7px;\n  color: var(--muted);\n  font-size: 13px;\n}\n.toolbar .filters {\n  gap: 10px;\n}\n#scene .segment {\n  padding: 3px;\n  background: var(--paper);\n  box-shadow: inset 0 0 0 1px var(--line);\n  border-radius: 10px;\n  font-size: 13px;\n}\n#scene .segment button {\n  min-height: 32px;\n  padding: 0 12px;\n  border-radius: 7px;\n  color: #bcbcb8;\n}\n#scene .segment [aria-pressed=\"true\"] {\n  background: #3a3a39;\n  color: white;\n  box-shadow: 0 1px 2px #0004;\n}\n.dashboard {\n  display: grid;\n\n  gap: var(--gap);\n}\n.panel,\n#receipt {\n  border-radius: 18px;\n  background: var(--paper);\n  border: 1px solid #2d2d2b;\n  min-width: 0;\n  padding: var(--pad);\n}\n.headline {\n  justify-content: space-between;\n  gap: 10px;\n}\n#scene .headline > button,\n.headline > span {\n  color: #c4c4c0;\n  font-size: 13px;\n  min-height: 30px;\n}\n.headline > span {\n  display: flex;\n  align-items: center;\n  color: var(--muted);\n}\n/* The whole metric is a control. Daily targets also support the arrow keys. */\n.trend {\n  grid-area: trend;\n  display: flex;\n  flex-direction: column;\n}\n.measures {\n  display: grid;\n  grid-template-columns: 1fr 0.9fr 1fr;\n}\n#scene .measures button {\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 5px;\n  color: #f7f7f3;\n  position: relative;\n}\n#scene .measures button + button {\n  border-left: 1px solid #383836;\n  padding-left: clamp(20px, 2.8vw, 68px);\n}\n.measures button > span,\n.measures em {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  color: #c3c3be;\n  font-size: 14px;\n  font-weight: 500;\n}\n.measures em {\n  gap: 4px;\n  color: var(--accent);\n  font-size: 12px;\n  font-style: normal;\n}\n.measures .neg {\n  color: var(--orange);\n}\n.measures strong {\n  font-size: clamp(27px, 2.3vw, 42px);\n  letter-spacing: -0.035em;\n  line-height: 1.22;\n  font-weight: 620;\n}\n.measures [aria-pressed=\"true\"] strong {\n  color: var(--accent);\n}\n.plot-head {\n  margin: clamp(14px, 1.4vw, 26px) 0 22px;\n  gap: 22px;\n}\n#scene .series {\n  display: inline-flex;\n  gap: 8px;\n  align-items: center;\n  color: #cacac6;\n  font-size: 13px;\n  min-height: 32px;\n}\n.series::before {\n  content: \"\";\n  width: 20px;\n  border-top: 3px solid var(--accent);\n}\nbutton.series::before {\n  border-top: 2px dashed var(--lilac);\n}\n#scene .series[aria-pressed=\"false\"] {\n  text-decoration: line-through;\n  color: #a6a6a2;\n}\n#scene .series[aria-pressed=\"false\"]::before {\n  border-color: #808080;\n}\n#scene .plot-head .segment {\n  margin-left: auto;\n  background: #121212;\n  border-radius: 8px;\n}\n#scene .plot-head .segment button {\n  padding: 0 10px;\n  min-height: 26px;\n  border-radius: 6px;\n}\n.plot {\n  flex: 1;\n  min-height: clamp(192px, 15vw, 335px);\n  position: relative;\n  margin: 0 7px 30px 54px;\n  font-size: 12px;\n  color: #aeaeaa;\n}\n.plot > svg,\n.points,\n.ticks {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n}\n.ticks > div {\n  position: absolute;\n  left: 0;\n  right: 0;\n  border-top: 1px dashed #3a3a38;\n}\n.ticks > div:last-child {\n  border-top-style: solid;\n}\n.ticks span {\n  position: absolute;\n  right: calc(100% + 12px);\n  transform: translateY(-50%);\n}\n.datelines {\n  position: absolute;\n  top: calc(100% + 12px);\n  width: 100%;\n}\n.datelines span {\n  position: absolute;\n  transform: translateX(-50%);\n}\n.points {\n  display: flex;\n}\n#scene .points button {\n  flex: 1;\n  position: relative;\n  min-width: 0;\n}\n.points i,\n.points button::before {\n  position: absolute;\n  left: 50%;\n  transform: translateX(-50%);\n}\n.points button::before {\n  inset-block: 0;\n  border-left: 1px dashed #deded9;\n}\n.points i {\n  width: 11px;\n  height: 11px;\n  background: var(--accent);\n  border: 2px solid #171717;\n  border-radius: 50%;\n  box-shadow: 0 0 0 4px #bbda252e;\n  margin-top: -5px;\n}\n.day-tip {\n  position: absolute;\n  inset: 0 auto auto 0;\n  transition-property: none;\n  display: grid;\n  gap: 3px;\n  background: #333330;\n  color: var(--accent);\n  border: 1px solid #575752;\n  border-radius: 8px;\n  padding: 8px 11px;\n  white-space: nowrap;\n  z-index: 1;\n  box-shadow: 0 4px 12px #0004;\n}\n.day-tip span {\n  color: #d2caff;\n}\n.day-tip:not([data-compact]) time {\n  margin-right: 0.55em;\n}\n.day-tip[data-compact] {\n  padding: 5px 7px;\n  font-size: 11px;\n  text-align: left;\n}\n.day-tip[data-compact] time {\n  display: block;\n  font-weight: 400;\n}\n.points :is(i, .day-tip),\n.points button::before {\n  display: none;\n  pointer-events: none;\n}\n.points button:is(:hover, :focus-visible) :is(i, .day-tip),\n.points button:is(:hover, :focus-visible)::before,\n.points:not(:hover, :focus-within) button:last-child i {\n  display: block;\n  content: \"\";\n}\n.points button:is(:hover, :focus-visible) .day-tip {\n  display: grid;\n}\n/* Merchandise */\n.ranking {\n  grid-area: ranking;\n  display: flex;\n  flex-direction: column;\n}\n.ranked {\n  flex: 1;\n  display: grid;\n  margin-top: 10px;\n}\n#scene .ranked button {\n  display: flex;\n  justify-content: flex-start;\n  gap: 13px;\n  padding: 9px 0;\n  text-align: left;\n}\n.ranked button + button {\n  box-shadow: 0 -1px #30302e;\n}\n.ordinal {\n  color: #a5a5a1;\n  font-size: 12px;\n  font-weight: 500;\n}\n.product-image {\n  width: clamp(46px, 3.6vw, 62px);\n  aspect-ratio: 1;\n  border-radius: 10px;\n  flex: none;\n  display: block;\n}\n.pname,\n.pvalue,\n.channel-share,\n.product-share,\n.order-item > div {\n  display: grid;\n  gap: 2px;\n  overflow-wrap: anywhere;\n  min-width: 0;\n}\n.pname b,\n.pvalue b {\n  font-weight: 560;\n  font-size: 15px;\n}\n.pvalue {\n  text-align: right;\n  margin-left: auto;\n  flex: none;\n  white-space: nowrap;\n}\n.catalog .unit {\n  flex: 0 0 7em;\n}\n.catalog .units {\n  flex: 0 0 4em;\n  text-align: right;\n}\n.rank-guide {\n  font-weight: 400;\n  margin-inline-start: 12px;\n}\n@container (max-width: 480px) {\n  .rank-guide {\n    display: none;\n  }\n}\n.catalog .ranked {\n  margin-top: 22px;\n}\n#scene .catalog .ranked button {\n  gap: clamp(14px, 2vw, 58px);\n  padding: 18px 14px;\n}\n.catalog .product-image {\n  width: clamp(80px, 7vw, 136px);\n  border-radius: 13px;\n}\n.catalog .pname {\n  width: 19%;\n}\n.catalog :is(.pname, .pvalue) b {\n  font-size: 19px;\n}\n.catalog :is(.channel-share, .product-share) {\n  width: 28%;\n  gap: 9px;\n}\n.strip {\n  display: flex;\n  gap: 2px;\n  height: 7px;\n  border-radius: 4px;\n  overflow: hidden;\n}\n.legend,\n.legend span {\n  gap: 7px;\n}\n.legend {\n  justify-content: center;\n  gap: 16px;\n  flex-wrap: wrap;\n  margin-top: 12px;\n  color: var(--muted);\n  font-size: 13px;\n}\n.legend i,\n.by-channel i {\n  width: 9px;\n  height: 9px;\n  border-radius: 3px;\n}\n/* Channel breakdown, order queue and transaction table */\n.split {\n  grid-area: split;\n  display: flex;\n  flex-direction: column;\n}\n.breakdown {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  justify-content: space-evenly;\n  gap: 12px;\n}\n.donut {\n  margin: 0 auto;\n  position: relative;\n  width: min(200px, 65%);\n  display: grid;\n  place-items: center;\n}\n.donut svg {\n  width: 100%;\n  display: block;\n}\n.donut span {\n  display: grid;\n  position: absolute;\n  text-align: center;\n  gap: 3px;\n  font-size: 13px;\n  color: var(--muted);\n}\n.donut b {\n  font-size: 28px;\n  letter-spacing: -0.04em;\n  color: var(--ink);\n  line-height: 1.2;\n}\n#scene .by-channel button {\n  width: 100%;\n  justify-content: flex-start;\n  gap: 12px;\n  min-height: 38px;\n}\n.by-channel span {\n  color: var(--muted);\n  font-size: 13px;\n}\n.by-channel b {\n  margin-left: auto;\n  font-weight: 550;\n}\n.by-channel svg,\n.queue svg,\n.recent td:last-child,\n.orders td:last-child {\n  color: #93938f;\n}\n.recent {\n  grid-area: recent;\n}\n.recent .headline {\n  margin-bottom: 14px;\n}\n#scene table {\n  width: 100%;\n  border-collapse: collapse;\n  white-space: nowrap;\n  font-size: 14px;\n}\n#scene th {\n  color: var(--muted);\n  font-weight: 450;\n  font-size: 13px;\n  text-align: left;\n  padding: 10px 6px;\n  background: var(--soft);\n}\n#scene td {\n  padding: 10px 6px;\n  border-bottom: 1px solid #2e2e2c;\n  height: 56px;\n}\n#scene table :is(th, td):first-child {\n  padding-left: 12px;\n  border-radius: 7px 0 0 7px;\n}\n#scene table :is(th, td):last-child {\n  padding-right: 12px;\n  border-radius: 0 7px 7px 0;\n  text-align: right;\n}\n#scene table :is(th, td):nth-last-child(3) {\n  text-align: right;\n  font-weight: 530;\n  padding-right: clamp(14px, 1.85vw, 54px);\n}\n#scene table :is(th, td):nth-last-child(2) {\n  text-align: center;\n}\n#scene tr:last-child td {\n  border-bottom: 0;\n}\n#scene tbody tr {\n  cursor: pointer;\n}\n#scene tbody tr:is(:hover, :focus-within) {\n  background: #242423;\n}\n#scene td:nth-last-child(4),\n#scene td.channel-cell {\n  color: #c2c2be;\n  font-size: 13px;\n}\n#scene td button {\n  font-weight: 500;\n}\n.sku {\n  gap: 9px;\n}\n.sku .product-image {\n  width: 34px;\n  border-radius: 6px;\n}\n.stage {\n  display: inline-flex;\n  gap: 7px;\n  font-size: 12px;\n  line-height: 24px;\n  border-radius: 7px;\n  padding: 0 10px;\n  font-weight: 520;\n}\n.stage::before {\n  content: \"\";\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: currentColor;\n}\n.s0 {\n  color: #ffac7c;\n  background: #ff995e1c;\n}\n.s1 {\n  color: #c5baff;\n  background: #b0a1ff1d;\n}\n.s2 {\n  color: #bedd61;\n  background: #c1e70413;\n}\n.order-filters {\n  gap: 10px;\n  flex-wrap: wrap;\n}\n.order-filters label {\n  position: relative;\n  width: clamp(250px, 22vw, 480px);\n}\n.order-filters label svg {\n  position: absolute;\n  left: 12px;\n  color: var(--muted);\n}\n.order-filters input {\n  width: 100%;\n  padding: 0 12px 0 38px;\n  font-size: 13px;\n}\n.order-filters input::placeholder {\n  color: #a7a7a3;\n}\n#scene .order-filters button {\n  min-height: 38px;\n  border-radius: 9px;\n  padding: 0 12px;\n  color: #c5c5c1;\n}\n#scene .order-filters [data-shop=\"clear\"] {\n  background: #323230;\n}\n.summary {\n  font-size: 13px;\n  color: var(--muted);\n  margin: 16px 0;\n}\n.summary b {\n  color: var(--ink);\n}\n#shop .orbit-pager {\n  --surface: var(--paper);\n  --primary: var(--accent);\n  --on-primary: var(--canvas);\n}\n#shop .orbit-pager .op-bar {\n  padding-inline: 0;\n  padding-bottom: 0;\n}\n.no-orders {\n  display: grid;\n  justify-items: center;\n  gap: 16px;\n  padding: 64px 0;\n}\n#receipt {\n  width: min(430px, calc(100% - 24px));\n  padding: 24px;\n  max-height: calc(100dvh - 32px);\n  color: var(--ink);\n  overflow-wrap: anywhere;\n}\n#receipt::backdrop {\n  background: #000a;\n}\n#scene #receipt .headline button {\n  width: 38px;\n  height: 38px;\n  background: #2b2b2a;\n  border-radius: 9px;\n}\n.order-item {\n  gap: 14px;\n  margin: 20px 0;\n}\n.order-item .product-image {\n  width: 68px;\n}\n.order-item b {\n  font-size: 17px;\n}\n.order-item .stage {\n  margin-left: auto;\n  flex: none;\n}\n#receipt dl {\n  border-block: 1px solid #393937;\n  padding: 14px 0;\n  margin: 0;\n}\n#receipt dl > div {\n  display: flex;\n  justify-content: space-between;\n  padding: 6px 0;\n}\n#receipt dt {\n  color: var(--muted);\n}\n#receipt dd {\n  margin: 0;\n  text-align: right;\n}\n#receipt div:last-child dd {\n  color: var(--accent);\n  font-weight: 600;\n}\n#scene #receipt p {\n  margin-top: 15px;\n  font-size: 13px;\n  color: #c2c2bc;\n  line-height: 1.8;\n}\n#scene #receipt button.lime {\n  margin-top: 18px;\n  width: 100%;\n  min-height: 42px;\n}\n#feedback:not(:empty) {\n  position: fixed;\n  z-index: 5;\n  bottom: 24px;\n  left: 50%;\n  transform: translateX(-50%);\n  width: max-content;\n  max-width: 90vw;\n  background: #f5f5f2;\n  color: #131313;\n  padding: 12px 18px;\n  border-radius: 10px;\n  box-shadow: 0 4px 15px #0004;\n  pointer-events: none;\n}\n@media (min-width: 1750px) {\n  #scene .by-channel button {\n    min-height: 44px;\n  }\n}\n@media (max-width: 1250px) {\n  .recent :is(th, td).buyer-cell,\n  .recent :is(th, td).channel-cell {\n    display: none;\n  }\n}\n@media (max-width: 1120px) {\n  :root {\n    --gutter: 20px;\n  }\n  #scene .measures button + button {\n    padding-left: 14px;\n  }\n  .measures button > span {\n    flex-wrap: wrap;\n    gap: 5px;\n    font-size: 13px;\n  }\n  .measures strong {\n    font-size: 23px;\n  }\n  .recent :is(th, td):nth-last-child(4) {\n    display: none;\n  }\n  .catalog .unit {\n    display: none;\n  }\n  .range {\n    font-size: 12px;\n  }\n  .toolbar > div {\n    gap: 9px;\n  }\n}\n@media (max-width: 970px) {\n  .recent :is(th, td).buyer-cell,\n  .recent :is(th, td).channel-cell,\n  .recent :is(th, td):nth-last-child(4) {\n    display: table-cell;\n  }\n  .plot {\n    min-height: 214px;\n  }\n  .toolbar > div:first-child {\n    align-items: flex-start;\n    flex-direction: column;\n    gap: 1px;\n  }\n}\n@media (max-width: 820px) {\n  :root {\n    --gutter: 16px;\n    --pad: 16px;\n  }\n  .toolbar {\n    align-items: flex-start;\n    flex-direction: column;\n    padding: 18px 0;\n  }\n  .toolbar > div:first-child {\n    flex-direction: row;\n    align-items: center;\n    gap: 16px;\n  }\n  .toolbar .filters {\n    width: 100%;\n  }\n  #scene .filters .lime {\n    margin-left: auto;\n  }\n  #scene h1 {\n    font-size: 22px;\n  }\n  .recent :is(th, td).buyer-cell,\n  .orders :is(th, td).buyer-cell,\n  .recent :is(th, td).channel-cell,\n  .orders :is(th, td).channel-cell {\n    display: none;\n  }\n  .catalog :is(.channel-share, .product-share),\n  .catalog .legend,\n  .catalog .units {\n    display: none;\n  }\n  .catalog .pname {\n    width: auto;\n  }\n  #scene .ranked button {\n    gap: 10px;\n  }\n}\n@media (max-width: 680px) {\n  .breakdown {\n    margin-top: 12px;\n  }\n  #scene .by-channel button {\n    min-height: 44px;\n  }\n  #scene table,\n  #scene tbody {\n    display: block;\n  }\n  #scene thead,\n  #scene table td:last-child {\n    display: none;\n  }\n  #scene tbody tr {\n    display: grid;\n    grid-template-columns: 1fr auto auto;\n    gap: 5px 12px;\n    align-items: center;\n    padding: 13px 12px;\n    margin-inline: -8px;\n    border-top: 1px solid var(--line);\n  }\n  #scene table tbody tr td:nth-child(n) {\n    display: block;\n    border: 0;\n    padding: 0;\n    text-align: left;\n    height: auto;\n    font-size: 13px;\n  }\n  #scene table tbody tr td.sku-cell {\n    grid-area: 1/1;\n  }\n  #scene table tbody tr td:nth-child(1) {\n    grid-area: 2/1;\n    color: var(--muted);\n  }\n  #scene table tbody tr td.buyer-cell {\n    grid-area: 2/2;\n    color: var(--muted);\n  }\n  #scene table tbody tr td.channel-cell {\n    display: none;\n  }\n  #scene table tbody tr td:nth-last-child(4) {\n    grid-area: 2/3;\n    text-align: right;\n    color: var(--muted);\n  }\n  #scene table tbody tr td:nth-last-child(3) {\n    grid-area: 1/2;\n    text-align: right;\n    font-size: 14px;\n  }\n  #scene table tbody tr td:nth-last-child(2) {\n    grid-area: 1/3;\n    text-align: right;\n  }\n  #scene table tbody tr td:nth-last-child(1) {\n    display: none;\n  }\n  #scene .dispatch-list tbody tr td:nth-last-child(2) {\n    display: none;\n  }\n  #scene .dispatch-list tbody tr td:last-child {\n    display: block;\n    grid-area: 1/3;\n    text-align: right;\n  }\n  #scene .dispatch-list .dispatch {\n    min-height: 34px;\n  }\n  #scene .measures button {\n    gap: 3px;\n  }\n  #scene .measures button + button {\n    border: 0;\n    padding-left: 0;\n  }\n  .measures {\n    grid-template-columns: 1fr 0.76fr 1fr;\n  }\n  .measures button > span {\n    flex-direction: column;\n    gap: 2px;\n    align-items: flex-start;\n  }\n  .measures em {\n    position: absolute;\n    bottom: 0;\n  }\n  :where(#scene:not([data-kind])) .measures button:has(em) {\n    padding-bottom: 23px !important;\n  }\n  .measures strong {\n    font-size: clamp(17px, 4.8vw, 24px);\n  }\n  .plot {\n    min-height: 162px;\n    margin-left: 44px;\n    margin-right: 7px;\n    font-size: 10px;\n  }\n  .ticks span {\n    right: calc(100% + 7px);\n  }\n  .datelines span:nth-child(even):not(:last-child) {\n    display: none;\n  }\n  .plot-head {\n    gap: 14px;\n  }\n  #scene .series {\n    font-size: 12px;\n  }\n  .series::before {\n    width: 14px;\n  }\n  .day-tip {\n    font-size: 11px;\n  }\n}\n@media (max-width: 530px) {\n  :root {\n    --gutter: 13px;\n    --pad: 14px;\n    --gap: 13px;\n  }\n  .toolbar .filters {\n    flex-wrap: wrap;\n    gap: 9px;\n  }\n  .toolbar .segment {\n    width: 100%;\n  }\n  .toolbar .segment button {\n    flex: 1;\n  }\n  #scene .filters :is(select, .lime) {\n    flex: 1;\n    min-height: 42px;\n  }\n  #scene .catalog .ranked button {\n    padding: 13px 12px;\n    gap: 10px;\n  }\n  .catalog .product-image {\n    width: 53px;\n  }\n  .catalog :is(.pvalue, .pname) b {\n    font-size: 14px;\n  }\n  .catalog .ordinal,\n  .catalog .pname small span {\n    display: none;\n  }\n  .order-filters label {\n    width: 100%;\n  }\n  #receipt {\n    padding: 16px;\n  }\n  .order-item {\n    gap: 9px;\n  }\n  .order-item .product-image {\n    width: 50px;\n  }\n  #scene .headline > button {\n    min-height: 38px;\n  }\n  #scene .segment button {\n    min-height: 36px;\n  }\n}\n@media (max-width: 390px) {\n  .plot-head {\n    gap: 10px;\n  }\n  #scene .plot-head .segment button {\n    padding: 0 7px;\n  }\n  #scene tbody tr {\n    grid-template-columns: 1fr auto;\n    gap: 5px;\n  }\n  #scene table tbody tr td.buyer-cell {\n    display: none;\n  }\n  #scene table tbody tr td:nth-last-child(4) {\n    grid-area: 3/1;\n    text-align: left;\n    font-size: 12px;\n  }\n  #scene .dispatch-list tbody tr td:last-child,\n  #scene table tbody tr td:nth-last-child(2) {\n    grid-area: 2/2/4/3;\n  }\n  #scene .ranked button {\n    gap: 8px;\n  }\n  .stage {\n    padding: 0 8px;\n  }\n  #scene .catalog .segment button {\n    padding: 0 8px;\n  }\n  .measures button > span {\n    font-size: 12px;\n  }\n}\n.order-only #receipt dl {\n  margin-top: 16px;\n}\n@media (max-width: 680px) {\n  #scene.order-only table tbody tr td:first-child {\n    grid-area: 1/1;\n    color: var(--ink);\n  }\n  #scene.order-only table tbody tr td.channel-cell {\n    display: block;\n    grid-area: 2/1;\n  }\n}\n\n@media (max-width: 680px) {\n  #scene.order-only.no-channel table tbody tr td.buyer-cell {\n    display: block;\n    grid-area: 2/1;\n  }\n}\n\n/* A single order ledger supplies both the summary and the hourly view. */\n#scene {\n  min-width: 0;\n  container-type: inline-size;\n}\n.dashboard,\n.operations {\n  display: grid;\n  gap: var(--gap);\n  grid-template-columns: minmax(0, 1.8fr) minmax(334px, 1fr);\n}\n.dashboard {\n  grid-template-areas: \"overview queue\" \"trend ranking\" \"recent split\";\n}\n.operations {\n  grid-template-columns: minmax(0, 1fr);\n}\n.order-only .dashboard {\n  grid-template-areas: \"overview queue\" \"trend split\" \"recent recent\";\n}\n.dashboard.no-split {\n  grid-template-areas: \"overview queue\" \"trend ranking\" \"recent recent\";\n}\n.order-only .dashboard.no-split {\n  grid-template-areas: \"overview queue\" \"trend trend\" \"recent recent\";\n}\n#scene .toolbar :is(.segment, .lime, select, .segment button) {\n  border-radius: 30px;\n}\n#scene .toolbar h1 {\n  font-size: 22px;\n}\n#scene .toolbar > div:first-child {\n  flex-wrap: wrap;\n}\n#scene .toolbar {\n  padding: 22px 0;\n}\n.panel {\n  border-radius: 16px;\n}\n.overview {\n  grid-area: overview;\n  isolation: isolate;\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n  gap: 10px;\n  overflow: hidden;\n  background: radial-gradient(ellipse 54% 100% at 103% 48%, #272c17 0%, transparent 90%), #161616;\n}\n.overview:before {\n  content: \"\";\n  position: absolute;\n  inset: -40% -7%;\n  z-index: -1;\n  background: repeating-radial-gradient(\n    circle at 107% 55%,\n    transparent 0px 3.1px,\n    #e8fa8d 3.85px,\n    transparent 4.45px\n  );\n  mask-image:\n    radial-gradient(ellipse 36% 14% at 90% 67%, #0009 10%, transparent 100%),\n    linear-gradient(105deg, transparent 55%, #0003);\n  transform: skewY(-16deg);\n}\n.overview .headline {\n  justify-content: space-between;\n}\n#scene .overview h2 {\n  font-size: 15px;\n  font-weight: 500;\n  color: #c6c6c2;\n}\n.turnover,\n.turnover em,\n.mix,\n.mix-key,\n.mix-key span,\n.completion,\n.dot-key,\n.dot-key span {\n  display: flex;\n  align-items: center;\n}\n.turnover {\n  flex-wrap: wrap;\n  gap: 15px;\n}\n.turnover strong {\n  font-size: clamp(45px, 5.1cqw, 90px);\n  letter-spacing: -0.055em;\n  line-height: 1.14;\n  font-weight: 580;\n}\n.turnover strong span {\n  color: #999a96;\n}\n.turnover em {\n  font-size: 14px;\n  gap: 5px;\n  color: var(--accent);\n  font-style: normal;\n  font-weight: 600;\n}\n.turnover em.neg {\n  color: var(--orange);\n}\n.delta {\n  font-size: 13px;\n  color: var(--muted);\n}\n.delta b {\n  font-weight: 500;\n  color: var(--ink);\n}\n.delta span {\n  margin-left: 16px;\n}\n.mix {\n  gap: 4px;\n  margin-top: 14px;\n  width: 90%;\n  max-width: 960px;\n}\n.mix i {\n  height: 7px;\n  border-radius: 6px;\n  background: var(--tone);\n}\n.mix-key {\n  gap: clamp(14px, 2cqw, 44px);\n  flex-wrap: wrap;\n}\n#scene .mix-key button {\n  flex-direction: column;\n  align-items: start;\n  gap: 3px;\n}\n.mix-key span,\n.dot-key {\n  font-size: 13px;\n  color: #bcbcb7;\n}\n.mix-key span {\n  gap: 6px;\n}\n.mix-key i,\n.queue i,\n.dot-key i {\n  height: 8px;\n  width: 8px;\n  border-radius: 50%;\n}\n.mix-key b {\n  font-size: 14px;\n  font-weight: 550;\n}\n.queue {\n  grid-area: queue;\n  background: transparent;\n  border-color: var(--line);\n  border-width: 0 0 0 1px;\n  border-radius: 0;\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n  padding: calc(var(--pad) + 1px) var(--pad);\n}\n#scene .queue .headline > button {\n  color: var(--accent);\n}\n.completion {\n  gap: 12px;\n  justify-content: space-between;\n  margin: 6px 0;\n}\n.completion strong {\n  font-size: clamp(28px, 2.5cqw, 42px);\n  letter-spacing: -0.045em;\n  font-weight: 560;\n}\n.completion span {\n  font-size: 13px;\n  color: var(--muted);\n}\n.meter {\n  height: 7px;\n  border-radius: 5px;\n  margin: 0 0 14px;\n  background: linear-gradient(to right, #cacac4 var(--share), #343430 var(--share));\n  mask-image: repeating-linear-gradient(\n    90deg,\n    #000 0 calc(5% - 3px),\n    transparent calc(5% - 3px) 5%\n  );\n}\n#scene .queue > button {\n  width: 100%;\n  min-height: 39px;\n  justify-content: flex-start;\n  gap: 11px;\n  font-size: 14px;\n}\n.queue > button + button {\n  border-top: 1px solid #2a2a28 !important;\n}\n.queue button b {\n  margin-left: auto;\n  color: var(--muted);\n  font-weight: 400;\n}\n.queue button span {\n  width: 27%;\n  text-align: right;\n}\n/* Inset both edges of the actual highlight, including keyboard focus. */\n#scene .queue > button,\n#scene .by-channel button,\n#scene .ranked button {\n  margin-inline: -8px;\n  width: calc(100% + 16px);\n  padding-inline: 12px;\n  border-radius: 8px;\n}\n#scene :is(.queue, .by-channel, .ranked) > button:is(:hover, :focus-visible) {\n  background-color: #242423;\n}\n.dashboard .plot svg path[stroke=\"#c1e704\"] {\n  filter: drop-shadow(0 1px 4px #c1e70448);\n}\n.heatmap {\n  display: grid;\n  grid-template-columns: minmax(210px, 20%) minmax(0, 1fr);\n  gap: var(--pad);\n  padding-bottom: calc(var(--pad) - 5px);\n  min-width: 0;\n}\n.dot-key {\n  justify-content: flex-end;\n  gap: 14px;\n  flex-wrap: wrap;\n  margin: 8px 0 25px;\n}\n.dot-key span {\n  gap: 7px;\n}\n\n.dot-key i {\n  border-radius: 2px;\n}\n.hour-scroll {\n  overflow: auto;\n  padding: 6px;\n}\n.hour-columns {\n  display: grid;\n  grid-template-columns: repeat(17, 1fr);\n  gap: clamp(6px, 0.8cqw, 32px);\n  min-width: 720px;\n  align-items: end;\n}\n.bucket {\n  display: grid;\n  gap: 10px;\n  text-align: center;\n  color: var(--muted);\n  font-size: 12px;\n}\n.bucket > div {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 3px;\n  transform: scaleY(-1);\n  width: 100%;\n  max-width: 115px;\n  margin: auto;\n}\n#scene .order-dot {\n  width: 100%;\n  aspect-ratio: 1;\n  border-radius: 22%;\n  background: var(--tone);\n  opacity: 0.6;\n}\n#scene .bucket:is(:hover, :focus-within) .order-dot {\n  opacity: 1;\n}\n.bucket:is(:hover, :focus-within) > div {\n  outline: 1px solid #70706e;\n  outline-offset: 4px;\n  border-radius: 4px;\n}\n#scene .order-dot:is(:hover, :focus-visible) {\n  box-shadow: 0 0 0 2px var(--ink);\n}\n.cell-info {\n  width: max-content;\n  position: fixed;\n  z-index: 20;\n  background: #2c2d29;\n  color: white;\n  box-shadow: 0 4px 22px #0006;\n  border: 1px solid #565653;\n  border-radius: 10px;\n  max-width: calc(100vw - 16px);\n  font-size: 13px;\n  padding: 10px 14px;\n  pointer-events: none;\n}\n@container (max-width:1350px) {\n  #scene .measures button + button {\n    padding-left: 17px;\n  }\n  .measures strong {\n    font-size: 25px;\n  }\n  .measures button > span {\n    font-size: 13px;\n    gap: 6px;\n  }\n  .recent .buyer-cell,\n  .recent .channel-cell {\n    display: none;\n  }\n}\n@container (max-width:1100px) {\n  .recent :is(th, td):nth-last-child(4) {\n    display: none;\n  }\n  #scene .measures button + button {\n    padding-left: 12px;\n  }\n  .measures button > span {\n    flex-wrap: wrap;\n  }\n  #scene .toolbar > div:first-child {\n    gap: 9px;\n  }\n  #scene .toolbar h1 {\n    font-size: 20px;\n  }\n  .mix-key span {\n    font-size: 12px;\n  }\n}\n@container (min-width:861px) and (max-width:960px) {\n  .measures button > span {\n    flex-direction: column;\n    align-items: flex-start;\n    gap: 3px;\n  }\n  .measures strong {\n    font-size: 21px;\n  }\n  #scene .toolbar .range {\n    display: none;\n  }\n}\n@container (max-width:860px) {\n  .dashboard {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    grid-template-areas: \"overview overview\" \"queue queue\" \"trend trend\" \"ranking split\" \"recent recent\";\n  }\n  .dashboard .queue {\n    display: grid;\n    grid-template-columns: 1fr 1fr;\n    column-gap: 20px;\n    grid-template-rows: repeat(3, 1fr);\n    grid-auto-flow: column;\n  }\n  .order-only .dashboard {\n    grid-template-areas: \"overview overview\" \"queue split\" \"trend trend\" \"recent recent\";\n  }\n  .dashboard.no-split {\n    grid-template-areas: \"overview overview\" \"queue ranking\" \"trend trend\" \"recent recent\";\n  }\n  .order-only .dashboard .queue,\n  .dashboard.no-split .queue {\n    display: flex;\n  }\n  .order-only .dashboard.no-split {\n    grid-template-areas: \"overview overview\" \"queue queue\" \"trend trend\" \"recent recent\";\n  }\n\n  .queue {\n    border: 1px solid var(--line);\n    border-radius: 14px;\n    padding: var(--pad);\n  }\n  #scene .queue > button {\n    gap: 6px;\n  }\n}\n@container (max-width:680px) {\n  .dashboard {\n    grid-template-columns: minmax(0, 1fr);\n    grid-template-areas: \"overview\" \"queue\" \"trend\" \"ranking\" \"recent\" \"split\";\n  }\n  .order-only .dashboard {\n    grid-template-areas: \"overview\" \"queue\" \"trend\" \"recent\" \"split\";\n  }\n  .dashboard.no-split {\n    grid-template-areas: \"overview\" \"queue\" \"trend\" \"ranking\" \"recent\";\n  }\n  .order-only .dashboard.no-split {\n    grid-template-areas: \"overview\" \"queue\" \"trend\" \"recent\";\n  }\n  #scene .toolbar {\n    padding: 14px 0;\n  }\n  #scene .toolbar h1 {\n    font-size: 19px;\n  }\n  .toolbar > div:first-child {\n    justify-content: space-between;\n    width: 100%;\n  }\n  .dashboard .queue {\n    display: flex;\n  }\n  .turnover {\n    gap: 10px;\n  }\n  .turnover strong {\n    font-size: clamp(30px, 8.6cqw, 44px);\n  }\n  .turnover em {\n    font-size: 12px;\n  }\n  .mix {\n    margin-top: 6px;\n    width: 100%;\n  }\n  .mix-key {\n    display: grid;\n    grid-template-columns: repeat(2, 1fr);\n    gap: 10px;\n  }\n  #scene .mix-key button {\n    align-items: flex-start;\n  }\n  .dot-key {\n    justify-content: flex-start;\n    gap: 8px;\n    font-size: 12px;\n  }\n\n  .recent :is(td, th).buyer-cell {\n    display: block;\n  }\n  .measures strong {\n    font-size: clamp(17px, 4.8vw, 24px);\n  }\n  #scene .measures button + button {\n    padding-left: 0;\n  }\n}\n@container (max-width:365px) {\n  .measures {\n    grid-template-columns: 1.17fr 0.67fr 1fr;\n    column-gap: 6px;\n  }\n  .toolbar .range {\n    order: 1;\n    width: 100%;\n  }\n}\n\n.cell-status {\n  display: flex;\n  gap: 12px;\n  margin: 6px 0;\n  font-size: 12px;\n  color: #e7e7e6;\n  font-variant-numeric: tabular-nums;\n}\n.cell-status i {\n  display: inline-block;\n  width: 7px;\n  height: 7px;\n  margin-right: 5px;\n  border-radius: 2px;\n}\n.cell-info > span {\n  font-size: 12px;\n  color: #d2d3d0;\n}\n.cell-info b,\n.cell-info span {\n  display: block;\n}\n.cell-info b {\n  margin-bottom: 5px;\n  color: var(--accent);\n}\n\n.matrix-summary {\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  gap: clamp(16px, 2cqw, 52px);\n  border-right: 1px solid var(--line);\n  padding-right: var(--pad);\n}\n.matrix-summary strong {\n  display: block;\n  font-size: clamp(36px, 4.2cqw, 74px);\n  letter-spacing: -0.05em;\n  line-height: 1.35;\n  font-weight: 550;\n}\n#scene .matrix-summary strong small {\n  font-size: 16px;\n  letter-spacing: 0;\n}\n.matrix-summary span {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  font-size: 13px;\n  color: var(--muted);\n}\n.period-change b {\n  color: var(--accent);\n}\n.period-change b.neg {\n  color: var(--orange);\n}\n.matrix-metrics {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: clamp(12px, 1.2cqw, 28px);\n  border-top: 1px solid var(--line);\n  padding-top: var(--pad);\n}\n#scene .matrix-metrics button {\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 0;\n}\n.matrix-metrics b {\n  font-size: clamp(22px, 1.7cqw, 34px);\n  letter-spacing: -0.03em;\n  font-weight: 530;\n}\n.matrix-chart {\n  align-self: center;\n  min-width: 0;\n}\n.dispatch-list .headline {\n  margin-bottom: 14px;\n}\n#scene .dispatch {\n  background: #273015;\n  color: var(--accent);\n  padding: 4px 10px;\n  font-size: 12px;\n  border: 1px solid #455421;\n  border-radius: 20px;\n}\n#scene .dispatch:hover {\n  color: var(--canvas);\n  background: var(--accent);\n}\n@container (max-width:1050px) {\n  .heatmap {\n    display: block;\n  }\n  .matrix-summary {\n    flex-direction: row;\n    align-items: center;\n    border: 0;\n    border-bottom: 1px solid var(--line);\n    padding: 0 0 14px;\n    margin-bottom: 14px;\n    justify-content: space-between;\n  }\n  .matrix-metrics {\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n    gap: 12px;\n    flex-basis: 70%;\n    border: 0;\n    padding: 0;\n  }\n}\n@container (max-width:680px) {\n  .matrix-summary {\n    padding: 0 0 18px;\n  }\n  .matrix-metrics {\n    grid-template-columns: repeat(2, 1fr);\n    flex-basis: 57%;\n    gap: 8px;\n    border-left: 1px solid var(--line);\n    padding-left: 10px;\n  }\n  .matrix-summary span {\n    font-size: 12px;\n  }\n  .matrix-metrics b {\n    font-size: 18px;\n  }\n  .matrix-summary strong {\n    font-size: 30px;\n  }\n  .matrix-summary .period-change {\n    flex-wrap: wrap;\n  }\n  .matrix-chart .headline {\n    align-items: start;\n    flex-direction: column;\n    gap: 0;\n  }\n  .matrix-chart .dot-key {\n    margin: 0 0 8px;\n  }\n}\n\n/* Stable order columns. Reserve room for the product thumbnail in narrow tables. */\n@media (min-width: 681px) {\n  .orders #results {container: orders / inline-size}\n  .orders #results table {table-layout: fixed}\n  .orders #results th:first-child {width: 13%}\n  .orders #results table:has(td.sku-cell) th:nth-child(2) {width: 21%}\n  .orders #results th:nth-last-child(4) {width: 15%}\n  .orders #results th:nth-last-child(3) {width: 14%}\n  .orders #results th:nth-last-child(2) {width: 13%}\n  .orders #results th:last-child {width: 40px}\n  @container orders (max-width: 744px) {\n    .orders #results th:first-child {width: 86px}\n    .orders #results table:has(td.sku-cell) th:nth-child(2) {width: 145px}\n    .orders #results th:nth-last-child(4) {width: 110px}\n    .orders #results th:nth-last-child(3) {width: 90px}\n    .orders #results th:nth-last-child(2) {width: 86px}\n  }\n}\n/* All editions share the store palette, typography and toolbar. */\n#scene { font-variant-numeric: tabular-nums; }\n#scene .toolbar > div:first-child { gap: clamp(10px, 1.15cqw, 22px); flex-direction:row; align-items:center; }\n.editions {\n  display: inline-flex; align-items: center; padding: 3px;\n  background: var(--paper); border-radius: 10px; box-shadow: inset 0 0 0 1px var(--line);\n}\n.editions button {\n  border: 0; background: transparent; color: var(--muted);\n  font-size: 13px; font-weight: 500; padding: 0 13px; min-height: 32px; border-radius: 7px;\n}\n.editions button:hover { color: var(--ink); }\n.editions button[aria-pressed=true] {\n  background: #353534; color: var(--ink); box-shadow: 0 1px 3px #0006, inset 0 1px #ffffff12;\n}\n.editions button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\n#scene .toolbar .filters, .editions { flex: none; }\n#order-pages:not(:empty) { margin: 8px calc(0px - var(--pad)) calc(0px - var(--pad)); }\n#order-pages { overflow: hidden; border-radius: 0 0 16px 16px; }\n\n/* Reflow the same evidence into one sales and fulfillment view. */\n.workbench {\n  --rail: clamp(329px, 31.5cqw, 1060px);\n  display: grid; grid-template-columns: minmax(0,1fr); gap: var(--gap);\n}\n.sales-board, .details-row {\n  display: grid; gap: var(--gap);\n  grid-template-columns: var(--rail) minmax(0,1fr);\n}\n.sales-board { grid-template-areas: \"amount trend\" \"queue trend\"; grid-template-rows: auto 1fr; }\n[data-widget] { min-width: 0; }\n[data-widget=\"card-texture\"] { grid-area: amount; }\n[data-widget=\"card-texture\"] > div { height: 100%; }\n.sales-board .queue {\n  border: 1px solid #2d2d2b; background: var(--paper); border-radius: 16px;\n  padding: clamp(17px, 1.6cqw, 40px); gap: 3px;\n}\n.sales-board .completion { gap: 6px; }\n.sales-board .meter { height: 8px; margin: 4px 0 10px; }\n.sales-board .queue .headline { margin-bottom: 2px; }\n#scene .sales-board .queue > button {\n  min-height: clamp(38px, 3.3cqw, 55px); gap: clamp(6px, .8cqw, 14px);\n}\n.sales-board .queue button span { width: max(70px, 26%); }\n.sales-board .trend { padding: clamp(19px,1.8cqw,42px) clamp(24px,2cqw,55px); }\n.trend-title { margin: -3px 0 clamp(15px,1.6cqw,34px); }\n.sales-board .measures { grid-template-columns: 1.07fr .95fr 1fr; }\n#scene .sales-board .measures button { gap: 8px; border-radius: 0; }\n#scene .sales-board .measures button + button { padding-left: clamp(16px,2cqw,46px); }\n.sales-board .measures strong { font-size: clamp(25px, 2.65cqw, 53px); letter-spacing: -.045em; font-weight: 560; }\n.sales-board .plot { min-height: clamp(184px,15cqw,372px); margin-right: 14px; }\n.sales-board .plot-head { margin: clamp(18px,1.6cqw,26px) 0 22px; }\n.sales-board .plot svg path[stroke]:not([stroke-dasharray]) { filter: drop-shadow(0 0 4px #c1e70440); }\n.contribution { margin-top: clamp(16px,1.6cqw,36px); }\n.contribution .mix { width: 100%; max-width: none; margin: 0 0 10px; }\n.contribution .mix-key { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; }\n#scene .contribution .mix-key button {\n  align-items: flex-start; padding-block: 3px; min-height: 42px;\n}\n.contribution .mix-key b { font-size: clamp(15px,1.27cqw,26px); letter-spacing: -.02em; }\n.details-row { grid-template-areas: \"split recent\"; }\n.details-row.single { grid-template-columns: minmax(0,1fr); grid-template-areas: \"recent\"; }\n.details-row .breakdown { margin-top: 10px; }\n.details-row .donut { width: min(198px, 56%); }\n#scene .details-row .by-channel button { gap: 9px; }\n#scene .shelf .headline { margin-bottom: clamp(16px,1.65cqw,30px); }\n.shelf-row {\n  display: grid; grid-template-columns: repeat(5,minmax(0,1fr));\n  --spacing: clamp(13px,1.6cqw,42px);\n  gap: calc(2 * var(--spacing));\n}\n#scene .shelf-row button {\n  position: relative; display: grid; align-content: space-between; justify-content: stretch;\n  text-align: left; gap: 14px; padding: 8px; margin: -8px; border-radius: 10px;\n}\n#scene .shelf-row button + button::before {\n  content: \"\"; position: absolute; left: calc(8px - var(--spacing)); top: 8px; bottom: 8px;\n  width: 1px; background: var(--line);\n}\n#scene .shelf-row button:is(:hover,:focus-visible) { background: var(--soft); }\n.sku-top, .sku-stat { display: flex; align-items: center; gap: clamp(9px,1cqw,19px); }\n.sku-top > span:first-of-type { display: grid; gap: 4px; }\n.sku-top b { font-size: clamp(14px,1.14cqw,21px); font-weight: 570; }\n.sku-top .rank { align-self: flex-start; margin-left: auto; color: var(--muted); font-size: 12px; }\n.shelf .product-image { width: clamp(43px,4.65cqw,88px); border-radius: 20%; }\n.sku-stat { align-items: baseline; justify-content: space-between; gap: 5px; }\n.sku-stat strong { font-weight: 535; letter-spacing: -.038em; font-size: clamp(19px,1.68cqw,36px); }\n.sku-track { display: block; height: 4px; background: var(--line); border-radius: 4px; }\n.sku-track i { display: block; background: var(--accent); border-radius: inherit; height: 100%; }\n\n/* Product leader and change over the same preceding interval. */\n.leading-item {\n  display: grid; grid-template-columns: minmax(0,1fr) minmax(300px, 29%);\n  gap: var(--gap); margin-bottom: var(--gap);\n}\n.leading-detail { display: flex; align-items: center; gap: clamp(15px,1.7cqw,35px); padding: var(--pad) 0; }\n.leading-detail .product-image { width: clamp(87px,9cqw,158px); border-radius: 19%; }\n.lead-copy { flex-shrink: 0; }\n#scene .lead-copy h2 { font-size: clamp(24px,2.5cqw,48px); letter-spacing: -.05em; font-weight: 550; }\n.lead-copy span { font-size: 13px; color: var(--muted); }\n#scene .lead-copy small { color: var(--accent); }\n.leading-detail dl { flex: 1; display: grid; grid-template-columns: repeat(3,1fr); margin: 0; padding-left: 2cqw; }\n.leading-detail dl div { display: grid; align-content: center; gap: 7px; border-left: 1px solid var(--line); padding-left: 1.5cqw; }\n.leading-detail dt { font-size: 13px; color: var(--muted); }\n.leading-detail dd { margin: 0; font-size: clamp(19px,1.74cqw,36px); font-weight: 550; letter-spacing: -.03em; }\n[data-widget=live-income] > div { height: 100%; min-height: 166px; }\n[data-widget=dc-money] { margin-bottom: var(--gap); }\n#scene[data-layout=new] .heatmap { grid-template-columns: minmax(310px, 28%) minmax(0,1fr); }\n#scene[data-layout=new] .matrix-summary { gap: 19px; }\n#scene[data-layout=new] .matrix-summary > div:first-child {\n  display: grid; align-items: center; grid-template-columns: 1fr auto;\n}\n#scene[data-layout=new] .matrix-summary strong { font-size: clamp(28px, 3cqw, 54px); grid-row: 1/3; grid-column: 2; }\n#scene[data-layout=new] .bucket.highlight {\n  background: color-mix(in srgb, var(--accent) 7%, transparent);\n  border-radius: 8px;\n}\n#scene[data-layout=new] .bucket.highlight :is(small,span) { color: var(--accent); font-weight: 600; }\n#scene[data-layout=new] .matrix-summary [data-widget] { flex: initial; display: block; min-width: 0; }\n\n@container (max-width: 1130px) {\n  .sku-top .rank { display: none; }\n  .shelf-row { --spacing: 11px; }\n  #scene .toolbar .range { display: flex; font-size: 12px; }\n  #scene .toolbar .about { font-size: 0; gap: 0; }\n  .sales-board .measures button > span { gap: 6px; font-size: 13px; }\n  .sales-board .measures em { font-size: 11px; }\n  #scene .details-row .recent :is(.channel-cell, .buyer-cell) { display: none; }\n  .leading-detail dl { padding-left: 0; }\n}\n@container (max-width: 1050px) {\n  #scene[data-layout=new] .heatmap { grid-template-columns: minmax(0,1fr); }\n  #scene[data-layout=new] .matrix-summary {\n    display: grid; grid-template-columns: 1fr 1fr; border-right: 0;\n    border-bottom: 1px solid var(--line); padding-right: 0; padding-bottom: var(--pad);\n  }\n  #scene[data-layout=new] .matrix-summary [data-widget] { grid-column: 2; grid-row: 1/3; }\n  #scene[data-layout=new] .matrix-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n}\n@container (max-width: 990px) {\n  .sales-board { grid-template-columns: minmax(0,1fr) minmax(0,1fr); grid-template-areas: \"amount queue\" \"trend trend\"; grid-template-rows: auto auto; }\n  #scene .sales-board .queue { display: grid; grid-template-columns: 1fr 1fr; gap: 0 10px; padding: 11px 16px; }\n  .sales-board .queue .headline, .sales-board .meter { grid-column: 1/-1; }\n  .sales-board .queue .completion { grid-column: 1/-1; margin: 3px 0; }\n  .sales-board .meter { margin: 3px 0 5px; height: 6px; }\n  #scene .sales-board .queue > button { grid-column: 1/-1; min-height: 29px; font-size: 13px; }\n  .details-row { grid-template-columns: minmax(0,1fr); grid-template-areas: \"split\" \"recent\"; }\n  .details-row .breakdown { display: grid; grid-template-columns: minmax(135px, 1fr) 2fr; gap: 25px; }\n  .details-row .donut { width: min(158px,100%); }\n  #scene .details-row .recent :is(.channel-cell, .buyer-cell) { display: table-cell; }\n  .leading-detail dl { grid-column: 1/-1; }\n  .leading-detail dl div:first-child { padding-left: 0; border: none; }\n  .leading-detail { display: grid; grid-template-columns: auto 1fr; gap: 12px; padding: 0; }\n  .sales-board .measures button > span { flex-direction: row; align-items:center; }\n}\n@container (max-width: 1040px) {\n  #scene .toolbar { flex-direction: column; align-items: stretch; gap: 12px; }\n  #scene .toolbar .filters { justify-content: flex-start; }\n  #scene .toolbar .filters button.lime { margin-left: auto; }\n  #scene .toolbar > div:first-child { justify-content: flex-start; }\n  #scene .toolbar .about { margin-left: auto; font-size: 12px; gap: 6px; }\n  #scene .toolbar .range { display: flex; }\n}\n@container (max-width: 905px) {\n  .shelf-row { grid-template-columns: 1fr; gap: 0; }\n  #scene .shelf-row button {\n    grid-template-columns: 1fr 1fr auto; align-items: center; padding: 11px 6px; margin: 0;\n    gap: 15px;\n  }\n  #scene .shelf-row button + button { border-top: 1px solid var(--line); }\n  #scene .shelf-row button + button::before { display: none; }\n  .sku-stat { grid-column: 3; grid-row: 1; flex-direction: column; align-items: flex-end; }\n  .sku-stat strong { font-size: 16px; }\n  .sku-track { grid-column: 2; grid-row: 1; margin-right: 14px; }\n  .sku-top .rank { display: block; order: -1; margin-left: 0; align-self: center; }\n}\n@container (max-width: 680px) {\n  .sales-board { grid-template-columns: minmax(0,1fr); grid-template-areas: \"amount\" \"trend\" \"queue\"; }\n  .sales-board .trend { padding: 16px; }\n  .sales-board .plot { margin-left: 42px; font-size: 10px; min-height: 154px; }\n  .sales-board .measures strong { font-size: clamp(16px, 4.65cqw, 23px); }\n  #scene .sales-board .measures button + button { padding-left: 0; }\n  .sales-board .measures { grid-template-columns: 1.15fr .75fr 1fr; }\n  .sales-board .measures button > span { font-size: 12px; }\n  .contribution .mix-key { grid-auto-flow: row; grid-template-columns: repeat(2, 1fr); }\n  #scene .sales-board .queue > button { min-height: 44px; }\n  .details-row .breakdown { display:flex; }\n  #scene .details-row .recent :is(.channel-cell, .buyer-cell) { display: none; }\n  .leading-item { grid-template-columns: minmax(0,1fr); }\n  .leading-detail { padding: 8px; }\n  .leading-detail dl div { padding-left: 12px; }\n  #scene[data-layout=new] .matrix-summary { display:flex; flex-direction:column; align-items:stretch; }\n  #scene[data-layout=new] .matrix-summary [data-widget] { order: 3; }\n  #scene .shelf-row button { grid-template-columns: 1fr auto; }\n  .sku-track { display:none; }\n  .sku-stat { grid-column: 2; }\n}\n@container (max-width: 510px) {\n  #scene .toolbar .range { order: 2; width: 100%; }\n  #scene .toolbar .filters { flex-wrap: wrap; gap: 10px; }\n  .editions button { font-size: 12px; min-height: 28px; padding: 0 10px; }\n  #scene .toolbar .segment { flex: 1 0 100%; }\n  #scene .toolbar .segment button { flex: 1; }\n  #scene .toolbar .filters #channel { flex: 1 1 125px; }\n  #scene .toolbar .filters .lime { flex: 1 0 119px; white-space: nowrap; }\n  .sales-board .measures button > span { flex-direction:column; align-items:flex-start; }\n}\n@container (max-width: 340px) {\n  #scene .toolbar .about { font-size: 0; gap: 0; padding-inline: 4px; }\n  .sku-top .rank { display:none; }\n  .sales-board .measures button > span { font-size: 11px; }\n  #scene .sales-board .queue > button { gap: 6px; }\n  .sales-board .queue button span { width: 65px; }\n  .leading-detail .product-image { width: 70px; }\n}\n\n/* Version tools use the free space alongside the scope, never over the charts. */\n#scene .toolbar .reuse {\n  display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--muted);white-space:nowrap;\n}\n#scene .toolbar .reuse:hover {color:var(--ink)}\n#scene #receipt .usage {font-variant-numeric:tabular-nums}\n#scene #receipt .usage dd {color:var(--muted);font-size:12px}\n@container (min-width: 1040px) and (max-width: 1230px) {\n  #scene .toolbar :is(.reuse,.about) {font-size:0;gap:0;padding-inline:3px}\n  #scene .toolbar .range {font-size:12px}\n  .editions button {padding-inline:9px}\n}\n@container (min-width: 1110px) and (max-width: 1230px) {\n  #scene .toolbar .reuse {font-size:12px;gap:5px}\n}\n@container (max-width: 680px) {\n  #scene .toolbar .range {order:1;width:auto;font-size:12px}\n  #scene .toolbar :is(.about,.reuse) {order:2}\n  #scene .toolbar .editions {margin-left:auto}\n  #scene .toolbar > div:first-child {display:grid;grid-template-columns:auto 1fr auto auto;gap:10px 8px}\n  #scene .toolbar .editions {grid-column:2/-1}\n  #scene .toolbar .range {grid-column:1/3}\n}\n@container (max-width: 400px) {\n  .editions button {padding-inline:7px}\n  #scene .toolbar :is(.about,.reuse) {padding-inline:2px}\n  #scene .toolbar .about {font-size:0;gap:0}\n  #scene .toolbar h1 {font-size:18px}\n}\n/* Shared source for isolated and scoped native business components. */\n#scene[data-kind] {\n  font: 14px/1.5 -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\n  color:var(--ink); --paper:var(--surface); --field-bg:var(--control);\n  --compare:var(--chart-2); --lilac:var(--compare); --orange:var(--chart-3);\n  --pad:clamp(15px,4cqi,22px); --gap:var(--business-gap,clamp(12px,3cqi,18px));\n  font-variant-numeric:tabular-nums; text-align:left; width:100%;\n}\n#scene .ui-frame {min-width:0}\n[data-density=compact] #scene[data-kind] {\n  --business-pad-block:12px;--business-pad-inline:12px;--business-head-height:26px;--gap:10px;\n}\n[data-appearance~=panelInset] #scene[data-kind] {\n  --business-pad-block:var(--orbit-panelInset);--business-pad-inline:var(--orbit-panelInset);\n}\n[data-distribution] #scene[data-kind] .ui-frame>.panel {\n  justify-content:var(--business-distribution);\n}\n[data-distribution] #scene[data-kind] .panel>:is(.breakdown,.ranked) {\n  align-content:var(--business-distribution);\n}\n[data-distribution] #scene[data-kind] .panel>.breakdown {\n  align-items:center;justify-content:var(--business-distribution);\n}\n[data-distribution] #scene[data-kind] .breakdown>.by-channel {width:100%}\n/* Only stretch a pair of charts when its owner supplies the grid row height.\n   Let the chart and the legend absorb that space instead of painting the host. */\n#scene:is([data-kind=ui-trend],[data-kind=ui-donut]),\n#scene:is([data-kind=ui-trend],[data-kind=ui-donut]) > .ui-frame,\n#scene:is([data-kind=ui-trend],[data-kind=ui-donut]) > .ui-frame > .panel {\n  height:var(--business-fill-height,auto);\n}\n/* The host grid owns exterior spacing. The demo .split/.headline rules are for\n   nested sections and must never move a mounted card or lower its title. */\n#scene[data-kind] .ui-frame > .panel {\n  margin:0;grid-area:auto;justify-content:flex-start;\n  padding:var(--business-pad-block,20px) var(--business-pad-inline,var(--pad));\n}\n#scene[data-kind] .ui-frame > .panel > .headline {\n  margin-top:0;min-height:var(--business-head-height,32px);color:var(--ink);\n}\n#scene[data-kind] .ui-frame > .panel > .headline h2 {margin:0;overflow-wrap:anywhere;font-size:16px;line-height:24px}\n#scene[data-kind=ui-donut] .split {gap:var(--gap)}\n#scene[data-kind=ui-donut] .breakdown {padding:0;min-width:0}\n#scene[data-kind=ui-donut] .by-channel {min-width:0}\n#scene[data-kind=ui-donut] .by-channel button {height:auto;overflow-wrap:anywhere;white-space:normal}\n#scene[data-kind=ui-donut] .by-channel button :is(b,span,svg,i) {white-space:nowrap;flex-shrink:0}\n@container surface (min-width:560px) {\n  #scene[data-kind=ui-donut] .breakdown {\n    display:var(--business-donut-layout,grid);grid-template-columns:minmax(140px,32%) minmax(0,1fr);\n    flex-direction:column;gap:var(--gap);align-items:center;\n  }\n  #scene[data-kind=ui-donut] .breakdown .donut {width:min(100%,var(--business-donut-size,190px))}\n  #scene[data-kind=ui-donut] .breakdown .by-channel {width:100%}\n}\n#scene[data-kind] .ui-frame:has(> #feedback) {min-height:16px}\n#scene[data-kind] select {color:var(--ink); background-color:var(--field-bg)}\n#scene[data-kind] :is(input,select,.panel,td,th,.segment,.ranked button,#receipt):not(.oe-shell>input) {border-color:var(--line)}\n#scene[data-kind] .segment {width:fit-content;max-width:100%;flex-wrap:wrap}\n#scene[data-kind] .segment button {border-radius:7px}\n#scene[data-kind] .segment [aria-pressed=true] {background:var(--raised);color:var(--ink);box-shadow:var(--control-shadow)}\n#scene[data-kind] .segment button[aria-pressed=false],#scene[data-kind] .series {color:var(--muted)}\n/* Mutually exclusive counts share one denominator. For small populations one\n   illuminated tick is one record. Larger populations use a continuous scale. */\n#scene[data-kind] .segment[data-variant=counts] {\n  width:100%;padding:0;align-items:stretch;gap:clamp(6px,1.1cqi,16px);\n  background:none;box-shadow:none;\n}\n#scene[data-kind] .segment[data-variant=counts] button[data-shop] {\n  flex:1 1 150px;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) fit-content(48%);\n  gap:clamp(10px,1.25cqi,18px) 6px;padding:clamp(13px,1.5cqi,20px);text-align:start;\n  font-size:14px;line-height:1.35;font-weight:550;color:var(--ink);overflow-wrap:anywhere;\n  background:var(--surface);border:1px solid var(--line);border-radius:var(--orbit-radius,14px);box-shadow:none;\n}\n#scene[data-kind] .segment[data-variant=counts] button:enabled:hover {\n  background:color-mix(in srgb,var(--count-color) 6%,var(--surface));\n  border-color:color-mix(in srgb,var(--count-color) 42%,var(--line));\n}\n#scene[data-kind] .segment[data-variant=counts] button[aria-pressed=true] {\n  background:color-mix(in srgb,var(--count-color) 14%,var(--surface));\n  border-color:color-mix(in srgb,var(--count-color) 78%,var(--ink));\n}\n#scene[data-kind] .segment[data-variant=counts] button:focus-visible {outline:2px solid var(--ink);outline-offset:-4px}\n#scene[data-kind] .count-label {display:flex;align-items:center;gap:clamp(6px,.85cqi,12px)}\n#scene[data-kind] .count-label svg {\n  width:34px;height:34px;padding:6px;border-radius:10px;\n  color:color-mix(in srgb,var(--count-color) 84%,var(--ink));\n  background:color-mix(in srgb,var(--count-color) 12%,transparent);\n}\n#scene[data-kind] .count-label + strong {\n  font:inherit;font-size:clamp(22px,2.4cqi,32px);font-weight:620;line-height:1.1;letter-spacing:-.035em;\n  text-align:end;font-variant-numeric:tabular-nums;\n}\n#scene[data-kind] .count-track {\n  grid-column:1/-1;align-self:end;height:5px;border-radius:2px;\n  background:color-mix(in srgb,var(--ink) 10%,transparent);\n}\n#scene[data-kind] .count-track::before {\n  content:\"\";display:block;width:var(--share);height:100%;background:var(--count-color);border-radius:inherit;\n}\n@container (width >= 800px) {\n  #scene[data-kind] .count-track {\n    mask:linear-gradient(to right,#000 calc(100% - 2px),transparent 0) left / calc(100% / var(--steps)) 100% repeat-x;\n  }\n}\n@container (width < 800px) {\n  #scene[data-kind] .segment[data-variant=counts] button[data-shop] {\n    flex-basis:82px;gap:8px;padding:10px;font-size:13px;grid-template-columns:fit-content(50%) minmax(0,1fr);\n  }\n  #scene[data-kind] .count-label {grid-column:1/-1;gap:4px}\n  #scene[data-kind] .count-label svg {width:18px;height:18px;background:none;padding:0}\n  #scene[data-kind] .count-track {grid-column:2;align-self:center;height:4px}\n}\n@media (forced-colors:active) {\n  #scene[data-kind] .segment[data-variant=counts] button[aria-pressed=true] {border-color:Highlight;outline:1px solid Highlight}\n}\n@container (width < 440px) {\n  #scene[data-kind] .segment[data-variant=counts] button[data-shop] {\n    flex-basis:max(78px,33.33% - 5px);padding:8px;font-size:12px;gap:6px;\n  }\n}\n#scene[data-kind] button.series::before {border-color:var(--compare)}\n#scene[data-kind] .order-filters label {width:auto;flex:1 1 180px;min-width:0}\n#scene[data-kind] .order-filters input {min-width:0;color:var(--ink)}\n#scene[data-kind] .order-filters input::placeholder {color:var(--muted)}\n#scene[data-kind] .order-filters [data-shop=clear] {background:var(--soft);color:var(--ink)}\n#scene[data-kind] .order-filters select {max-width:100%}\n#scene[data-kind] #receipt {inset:0; margin:auto; width:min(430px,calc(100vw - 26px)); background:var(--surface)}\n#scene[data-kind] #receipt .headline button {background:var(--soft)}\n#scene[data-kind] #receipt :is(dt,p) {color:var(--muted)}\n#scene[data-kind] [data-shop].lime {background:var(--accent);color:var(--on-accent)}\n#scene[data-kind] [data-shop].lime:hover {filter:brightness(1.06)}\n#scene[data-kind] .measures button {min-width:0;color:var(--ink);border-color:var(--line)}\n#scene[data-kind] .measures button[aria-pressed=true] strong {color:var(--accent)}\n#scene[data-kind] .measures button > span {flex-wrap:wrap}\n#scene[data-kind] .measures strong {font-size:clamp(16px,3.3cqw,34px);overflow-wrap:anywhere}\n/* A fourth measure must not fall alone below the sample's three-column grid.\n   Align the label and value independently when a comparison wraps. */\n#scene[data-kind=ui-trend] .measures {\n  grid-template-columns:repeat(var(--measure-count,3),minmax(0,1fr));\n  gap:8px;\n}\n#scene[data-kind=ui-trend] .measures button {\n  padding:9px 8px;border:0;border-radius:9px;box-shadow:none;\n  justify-content:space-between;gap:6px;\n}\n#scene[data-kind=ui-trend] .measures button>span {font-size:12px;gap:5px;align-items:baseline;line-height:18px}\n#scene[data-kind=ui-trend] .measures button em {position:static;font-size:11px;white-space:nowrap}\n#scene[data-kind=ui-trend] .measures button[aria-pressed=true] {background:color-mix(in srgb,var(--accent) 9%,var(--paper))}\n#scene[data-kind=ui-trend] .measures button:hover:not([aria-pressed=true]) {background:color-mix(in srgb,var(--accent) 6%,var(--paper))}\n#scene[data-kind=ui-trend] .measures[data-single] {\n  display:flex;align-items:baseline;flex-wrap:wrap;margin:0;overflow-wrap:anywhere\n}\n#scene[data-kind=ui-trend] .measures[data-single] > span {color:var(--muted);font-size:13px}\n#scene[data-kind=ui-trend] .measures[data-single] em {position:static;white-space:nowrap}\n#scene[data-kind=ui-trend] .measures .neutral {color:var(--muted)}\n#scene[data-kind=ui-trend] .measures .neg {color:var(--danger-ink,var(--orange))}\n#scene[data-kind=ui-trend] .measures .pos {color:var(--success-ink,var(--accent))}\n#scene[data-kind] :is(.ranked,.measures,.by-channel) button:focus-visible {outline:2px solid var(--accent);outline-offset:1px}\n@container (max-width:699px) {\n #scene[data-kind=ui-trend] .measures:has(> :nth-child(4)) {grid-template-columns:repeat(2,minmax(0,1fr))}\n}\n@container (max-width:520px) {\n #scene[data-kind=ui-trend] .measures,\n #scene[data-kind=ui-trend] .measures:has(> :nth-child(4)) {\n   grid-template-columns:1fr;gap:3px;\n   /* Keep text on the panel axis. A custom flush panel cannot donate space. */\n   margin-inline:clamp(-8px,4px - var(--business-pad-inline,var(--pad)),0px);\n }\n #scene[data-kind=ui-trend] .measures button {\n   padding:10px 8px;min-height:48px;flex-direction:row;align-items:center;flex-wrap:wrap\n }\n #scene[data-kind=ui-trend] .measures button > span {padding:0;flex-direction:column;align-items:flex-start;gap:2px}\n}\n/* Standalone charts share a sheet with compact progress ticks. Keep axes clear. */\n#scene[data-kind] .trend .plot {overflow:visible}\n#scene[data-kind=ui-trend] .measures + .plot {margin-top:22px}\n#scene[data-kind=ui-trend] .selected-point {\n  display:flex;gap:6px 20px;flex-wrap:wrap;align-items:baseline;overflow-wrap:anywhere;\n  font-size:13px;color:var(--muted);line-height:1.45;font-variant-numeric:tabular-nums\n}\n#scene[data-kind=ui-trend] .selected-point:empty {display:none}\n#scene[data-kind=ui-trend] .selected-point strong {font-weight:600;color:var(--ink)}\n#scene[data-kind=ui-trend] .selected-point span:first-child strong {font-size:var(--orbit-valueSize,21px)}\n#scene[data-kind=ui-trend] .selected-point[data-side=bottom] {margin-top:38px}\n#scene[data-kind=ui-trend] .selected-point + .plot {margin-top:22px}\n#scene[data-kind=ui-trend] .series.prior::before {border-top:2px dashed var(--compare)}\n/* A preview is temporary. The committed day owns the idle marker, including\n   after a pointer click where the button is focused without :focus-visible. */\n/* Hover may have been caused by navigation under a stationary cursor. */\n#scene[data-kind=ui-trend] .points button:not([data-preview],:focus-visible) :is(i,.day-tip),\n#scene[data-kind=ui-trend] .points button:not([data-preview],:focus-visible)::before {display:none}\n#scene[data-kind=ui-trend] .points:not(:has([data-preview]:hover,:focus-visible)) [aria-current] i {display:block}\n#scene[data-kind=ui-trend] .points i {\n  border-color:var(--paper);box-shadow:0 0 0 4px color-mix(in srgb,var(--accent) 18%,transparent)\n}\n#scene[data-kind=ui-trend] .points button::before {border-color:var(--muted)}\n#scene[data-kind=ui-trend] .points [aria-current]:not(:has(i))::before {display:block;content:\"\"}\n#scene[data-kind=ui-trend] .points:has([data-preview]:is(:hover,:focus-visible)) button:not([data-preview]) :is(i,.day-tip),\n#scene[data-kind=ui-trend] .points:has([data-preview]:is(:hover,:focus-visible)) button:not([data-preview])::before {display:none}\n#scene[data-kind=ui-trend] .day-tip {\n  color:var(--ink);background:var(--raised);border-color:var(--line);box-shadow:var(--control-shadow)\n}\n#scene[data-kind=ui-trend] .day-tip span {color:var(--muted)}\n@container surface (min-width:600px) {\n  #scene[data-kind=ui-trend] .trend .plot {min-height:var(--business-plot-min,clamp(192px,15vw,335px))}\n}\n#scene[data-kind] .trend .plot .ticks {background:none;mask:none;overflow:visible}\n#scene[data-kind] .trend .plot .ticks span {white-space:nowrap;width:max-content}\n#scene[data-kind] .trend .plot .datelines span {width:max-content;white-space:nowrap}\n#scene[data-kind] .trend .segment {background:var(--soft)}\n#scene[data-kind] .ticks div {border-color:var(--line)}\n#scene[data-kind] :is(.ticks,.datelines,.by-channel button span,.units,.ordinal,.measures button>span,.ranked small,.ranked .unit) {color:var(--muted)}\n#scene[data-kind] .completion {display:flex;flex-wrap:wrap;align-items:center}\n#scene[data-kind] .completion span {color:var(--muted)}\n#scene[data-kind] .meter {background:linear-gradient(to right,var(--ink) var(--share),var(--line) var(--share))}\n#scene[data-kind] .s0 {color:var(--warning-ink,var(--ink)); background:var(--warning-soft,var(--soft))}\n#scene[data-kind] .s1 {color:var(--chart-2-ink,var(--ink));background:color-mix(in srgb,var(--chart-2) 12%,transparent)}\n#scene[data-kind] .s2 {color:var(--success-ink,var(--ink));background:var(--success-soft,var(--soft))}\n#scene[data-kind] .ranked button:is(:hover,:focus-visible),#scene[data-kind] .by-channel button:is(:hover,:focus-visible){background:var(--soft)}\n#scene[data-kind] .by-channel button {gap:10px;padding-inline:var(--orbit-rowInset,12px)}\n#scene[data-kind] .ranked button:not(:has(.product-image)) {grid-template-columns:24px minmax(0,1fr) auto auto}\n#scene[data-kind] .ranked > button {box-shadow:none;border-radius:0;padding-inline:var(--orbit-rowInset,12px)}\n#scene[data-kind] .ranked > button + button {border-top:1px solid var(--line)}\n/* Measured rankings may contain one field, nine records or no image. */\n#scene[data-kind] .measure-rank .ranked button {\n  display:flex;gap:clamp(6px,1.5cqi,20px);min-width:0;white-space:normal;\n  padding-block:10px;align-items:center;\n}\n#scene[data-kind] .measure-rank img {width:clamp(34px,6cqi,54px);height:auto;object-fit:contain;flex:none}\n#scene[data-kind] .measure-rank .pname {width:auto;flex:1;min-width:0}\n#scene[data-kind] .measure-rank :is(.pname,.pvalue) b {font-size:clamp(13px,1.5cqi,16px)}\n#scene[data-kind] .measure-rank .pvalue {max-width:40%;white-space:normal}\n#scene[data-kind] .measure-rank .shelf-row {\n  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:12px;\n}\n#scene[data-kind] .measure-rank .shelf-row button {\n  display:flex;flex-direction:column;align-items:stretch;justify-content:space-between;\n  margin:0;min-width:0;white-space:normal;text-align:left;border:1px solid var(--line);\n}\n#scene[data-kind] .measure-rank .shelf-row button::before {display:none}\n#scene[data-kind] .measure-rank .sku-top {display:flex;min-width:0}\n#scene[data-kind] .measure-rank .sku-top span {min-width:0;overflow-wrap:anywhere}\n#scene[data-kind] .measure-rank .sku-top .rank {display:block;flex:none}\n#scene[data-kind] .measure-rank .sku-stat {flex-wrap:wrap;align-items:baseline;overflow-wrap:anywhere}\n#scene[data-kind=ui-ranking] .ranking > .ranked:first-child {margin-top:0}\n[data-placement=inline] #scene[data-kind=ui-ranking] .ranked > button {margin-inline:0;width:100%}\n#scene[data-kind=ui-ranking] .ranked :is(.product-share,.channel-share) {display:grid}\n#scene[data-kind=ui-ranking] .product-share .strip {background:var(--line)}\n#scene[data-kind=ui-ranking] .legend {display:flex;flex-wrap:wrap}\n/* Give the complete scale its own line when the value and name need space. */\n@container(max-width:750px) {\n #scene[data-kind=ui-ranking] .catalog .ranked button {\n   flex-wrap:wrap;gap:8px;white-space:normal;min-width:0\n }\n #scene[data-kind=ui-ranking] .catalog .pname {flex:1;min-width:0}\n #scene[data-kind=ui-ranking] .catalog .pvalue {max-width:40%;white-space:normal}\n #scene[data-kind=ui-ranking] .catalog .ranked button :is(.product-share,.channel-share) {\n   order:1;flex:0 0 100%;grid-template-columns:minmax(0,1fr) fit-content(66%);align-items:center;gap:10px\n }\n #scene[data-kind=ui-ranking] .product-share small {min-width:0;overflow-wrap:anywhere;white-space:normal;text-align:end}\n #scene[data-kind=ui-ranking] .catalog .ranked button :is(.unit,.units) {display:none}\n}\n@container (390px <= width <= 750px) {\n #scene[data-kind=ui-ranking] .measure-rank .ranked button:not(:has(img,.product-image)) .product-share {\n   flex-basis:30%;grid-template-columns:minmax(0,1fr);gap:5px;padding-inline-start:8px\n }\n #scene[data-kind=ui-ranking] .measure-rank .ranked button:not(:has(img,.product-image)) > .ph {display:none}\n}\n@container (max-width:540px) {\n #scene[data-kind=ui-ranking] .catalog .ranked button > .ph {display:none}\n}\n#scene[data-kind] .donut {width:min(54%,190px)}\n#scene[data-kind] .trend-title {margin-bottom:15px}\n#scene[data-kind] .plot {margin-right:12px}\n/* Standalone tables allow arbitrary columns. Keep their native axes and\n   scroll within the host instead of applying the mobile order-card layout. */\n#scene[data-kind=ui-table] .ui-frame {overflow:auto}\n#scene[data-kind=ui-table] table {display:table; width:100%; margin:0; table-layout:auto; white-space:nowrap}\n#scene[data-kind=ui-table] thead {display:table-header-group}\n#scene[data-kind=ui-table] tbody {display:table-row-group}\n#scene[data-kind=ui-table] tr {display:table-row}\n#scene[data-kind=ui-table] .ui-frame :is(th,td) {display:table-cell; width:auto; padding:10px; text-align:start; position:static}\n#scene[data-kind=ui-table] .ui-frame th {color:var(--muted)}\n#scene[data-kind=ui-table] .ui-frame td {color:var(--ink); height:var(--orbit-controlHeight,48px)}\n#scene[data-kind=ui-table] tbody tr:not(:last-child) td {border-bottom:1px solid var(--line)}\n#scene[data-kind=ui-table] tbody tr:is(:hover,:focus-within) {background:var(--soft)}\n#scene[data-kind=ui-table] tbody tr:not(:has(button:enabled)) {cursor:default}\n#scene[data-kind=ui-table] :is(th,td)::before {content:none}\n#scene[data-kind=ui-feedback] #feedback.preview {position:static;transform:none;max-width:100%;width:fit-content;white-space:normal}\n@container(max-width:520px) {\n #scene[data-kind] .legend {flex-wrap:wrap}\n #scene[data-kind] .plot-head {flex-wrap:wrap;gap:8px}\n #scene[data-kind] .plot {margin-left:40px;font-size:10px}\n #scene[data-kind] .headline {flex-wrap:wrap;gap:8px}\n #scene[data-kind] .breakdown {display:grid;grid-template-columns:minmax(0,1fr);min-width:0;width:100%;padding-inline:0}\n #scene[data-kind] .by-channel {min-width:0;width:100%;margin-inline:0}\n #scene[data-kind] .by-channel button {font-size:13px;white-space:normal;overflow-wrap:anywhere;gap:6px;line-height:1.45;height:auto}\n #scene[data-kind] .by-channel button :is(b,span,svg,i){flex-shrink:0;white-space:nowrap}\n #scene[data-kind] .ranked button:not(:has(.product-image)) {grid-template-columns:20px 1fr auto}\n #scene[data-kind] .ranked button:not(:has(.product-image)) :is(.unit,.ph) {display:none}\n #scene[data-kind] .ranked button:not(:has(.product-image)) > span {grid-column:auto;grid-row:auto}\n}\n\n/* Native fields and composable read/write groups. The host owns external gaps. */\n#scene[data-kind] .orbit-field {display:grid;gap:6px;min-width:0;color:var(--ink);font-size:14px}\n#scene[data-kind] .orbit-field input {display:block;min-width:0;width:100%;min-height:38px;padding:8px 10px;background:var(--field-bg);color:inherit;border:1px solid var(--line);border-radius:8px;font:inherit;font-variant-numeric:tabular-nums}\n#scene[data-kind] .orbit-field input:user-invalid {border-color:var(--danger)}\n#scene[data-kind] .orbit-matrix {margin:0;border:0;padding:0;min-width:0;display:grid;gap:8px}\n#scene[data-kind] .orbit-matrix :is(legend,output) {color:var(--muted);font-size:13px;padding:0}\n#scene[data-kind] .orbit-matrix legend {margin-bottom:8px}\n#scene[data-kind] .orbit-cells {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(88px,100%),1fr));gap:10px}\n#scene[data-kind] .orbit-cells > div {display:grid;gap:4px;overflow-wrap:anywhere}\n#scene[data-kind] .orbit-actions {display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:var(--business-action-align,normal)}\n#scene[data-kind] .orbit-actions button:not(.lime) {color:var(--ink);background:var(--control);border:1px solid var(--line)}\n#scene[data-kind] .orbit-actions button {border-radius:8px;min-height:36px;padding:7px 12px;max-width:100%;white-space:normal;overflow-wrap:anywhere}\n#scene[data-kind] .orbit-entity {display:inline-flex;align-items:center;gap:10px}\n#scene[data-kind] .orbit-entity small {display:block;color:var(--muted)}\n#scene[data-kind] .orbit-detail {display:grid;gap:16px;min-width:0}\n\n/* A table and a ranked list can share a dashboard row. Fill only by opt-in. */\n#scene[data-kind=ui-ranking],#scene[data-kind=ui-ranking] > .ui-frame,\n#scene[data-kind=ui-ranking] > .ui-frame > .panel,#scene[data-kind=ui-table],\n#scene[data-kind=ui-table] > .ui-frame,#scene[data-kind=ui-table] .ui-frame > table {\n  height:var(--business-fill-height,auto)\n}\n\n/* Keep actual table cells and row keys. The header remains in the accessibility\n   tree. This layout is opt-in and never takes a sortable column out of reach. */\n@container surface (max-width: 560px) {\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] {\n   display:block;white-space:normal;position:relative;min-width:0;\n }\n #scene[data-kind=ui-table] table[data-mobile=records] thead {\n   position:absolute;inline-size:1px;block-size:1px;clip-path:inset(50%);overflow:hidden\n }\n #scene[data-kind=ui-table] table[data-mobile=records] tbody {display:block}\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] tbody tr {\n   display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px;\n   padding:14px 6px;min-width:0;align-items:start;margin:0;grid-auto-flow:row;\n }\n #scene[data-kind=ui-table] table[data-mobile=records] tbody tr+tr {border-top:1px solid var(--line)}\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] tbody tr td {\n   display:flex;flex-direction:column;gap:3px;align-items:start;min-width:0;max-width:100%;\n   height:auto;border:0;padding:0;white-space:normal;overflow-wrap:anywhere;grid-area:auto;\n   order:0;text-align:start;font-size:13px;line-height:1.45;\n }\n #scene[data-kind=ui-table] table[data-mobile=records] tbody td[data-label]::before {\n   display:block;content:attr(data-label);font-size:12px;line-height:18px;color:var(--muted)\n }\n #scene[data-kind=ui-table] table[data-mobile=records] tbody td :is(button,span) {\n   max-width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere;text-align:start\n }\n #scene[data-kind=ui-table] table[data-mobile=records] tbody td button {min-height:36px;height:auto}\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] tbody tr :is(th,.no-orders,td:has(.orbit-entity),td[data-span=full],td:has(img),td:has(.orbit-cells),td:has(.orbit-actions)) {grid-column:1/-1}\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] tbody tr:has(td:nth-child(2)[data-span=full]) td:last-child:not([data-span=full]):has(.stage) {grid-area:1/2}\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] tbody td[data-span=full]::before {line-height:18px}\n}\n\n/* Between a wide table and two-column mobile records, use as many labelled\n   cells as the container actually fits. Never clone actions or hide a field. */\n@container surface (560px < width <= 840px) {\n #scene[data-kind=ui-table] .ui-frame table[data-adaptive] {\n   display:block;white-space:normal;position:relative;min-width:0\n }\n #scene[data-kind=ui-table] table[data-adaptive] thead {\n   position:absolute;inline-size:1px;block-size:1px;clip-path:inset(50%);overflow:hidden\n }\n #scene[data-kind=ui-table] table[data-adaptive] tbody {display:block}\n #scene[data-kind=ui-table] .ui-frame table[data-adaptive] tbody tr {\n   display:grid;grid-template-columns:repeat(auto-fit,minmax(126px,1fr));gap:12px;\n   padding:14px 8px;margin:0;align-items:start\n }\n #scene[data-kind=ui-table] table[data-adaptive] tbody tr+tr {border-top:1px solid var(--line)}\n #scene[data-kind=ui-table] .ui-frame table[data-adaptive] tbody tr td {\n   display:grid;grid-template-columns:minmax(0,1fr);gap:3px;justify-items:start;\n   height:auto;border:0;padding:0;white-space:normal;overflow-wrap:anywhere;min-width:0\n }\n #scene[data-kind=ui-table] table[data-adaptive] td[data-label]::before {\n   display:block;content:attr(data-label);font-size:12px;line-height:18px;color:var(--muted)\n }\n #scene[data-kind=ui-table] table[data-adaptive] tbody td :is(button,span) {\n   max-width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere;text-align:start\n }\n #scene[data-kind=ui-table] table[data-adaptive] tbody td button {min-height:34px;height:auto}\n #scene[data-kind=ui-table] table[data-adaptive] tbody tr :is(th,.no-orders,td:has(.orbit-cells),td:has(.orbit-actions)) {grid-column:1/-1}\n}\n\n/* Fit four dimensions in complete rows using the actual fieldset width. */\n#scene[data-kind] .orbit-matrix:has(.orbit-cells > :nth-child(4):last-child) {\n  container: dimensions / inline-size;\n}\n@container dimensions (186px <= width < 382px) {\n  #scene[data-kind] .orbit-cells:has(> :nth-child(4):last-child) {\n    grid-template-columns:repeat(2,minmax(0,1fr));\n  }\n}\n#scene[data-kind] .orbit-detail > dl {\n  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));\n  gap:14px 24px;margin:0;padding:0;background:transparent;\n}\n#scene[data-kind] .orbit-detail > dl > div {display:grid;gap:3px;align-content:start;min-width:0}\n#scene[data-kind] .orbit-detail > dl dt {color:var(--muted);font-size:12px}\n#scene[data-kind] .orbit-detail > dl dd {\n  margin:0;text-align:start;color:var(--ink);font-weight:540;overflow-wrap:anywhere;\n}\n\n/* Keep feedback across shadow-root redraws as well as in-place selections. */\n@media (prefers-reduced-motion:no-preference) {\n  #scene[data-kind] :is(.segment button,button[aria-pressed],[role=tab]) {\n    transition:background-color .16s,color .16s,box-shadow .16s,scale .11s;\n  }\n  #scene[data-kind] button:enabled:active {scale:.98}\n  #scene[data-kind] .segment button[aria-pressed=true] {animation:orbit-segment-in .16s ease-out}\n}\n@keyframes orbit-segment-in {from{opacity:.62}to{opacity:1}}\n\n@media (prefers-reduced-motion:reduce) {\n  #scene[data-kind] :is(.segment button,button[aria-pressed],[role=tab]) {transition:none}\n}\n/* Same stateless controls in cells, queues, details and native form fields. */\n#scene[data-kind] .stage {align-items:center;max-width:100%;overflow-wrap:anywhere}\n#scene[data-kind] .stage::before {flex:none}\n#scene[data-kind] .stage.s0 {color:var(--warning-ink,var(--warning))}\n#scene[data-kind] .stage.s1 {color:var(--info-ink,var(--info))}\n#scene[data-kind] .stage.s2 {color:var(--success-ink,var(--success))}\n#scene[data-kind] .stage:is(.s0,.s1,.s2) {background:color-mix(in srgb,currentColor 10%,transparent)}\n#scene[data-kind] .orbit-cells > [data-shortage] {\n  line-height:1.45;min-width:0;font-size:13px;background:var(--soft);padding:10px;border-radius:9px;\n}\n#scene[data-kind] [data-shortage] small {color:var(--success-ink,var(--success))}\n#scene[data-kind] [data-shortage=true] small {color:var(--warning-ink,var(--warning));font-weight:600}\n#scene .orbit-workflow {\n  display:grid;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;white-space:normal;column-gap:16px;\n}\n#scene .orbit-record {\n  display:grid;grid-template-columns:minmax(0,1fr);align-items:center;\n  gap:10px 16px;padding:14px 12px;min-width:0;position:relative;\n}\n#scene .orbit-record > * {min-width:0;grid-column:1/-1}\n#scene .orbit-record + .orbit-record {border-top:1px solid var(--line)}\n#scene .orbit-record:has(.orbit-open:enabled):is(:hover,:focus-within) {background:var(--soft);border-radius:10px}\n#scene .orbit-identity {display:flex;align-items:center;gap:10px;flex-wrap:wrap}\n#scene .orbit-identity > div {min-width:0;flex:1 1 90px}\n#scene .orbit-identity small {display:block;margin-top:3px}\n#scene .orbit-identity .orbit-open {font-weight:600;text-align:start;max-width:100%;overflow-wrap:anywhere}\n#scene .orbit-identity .orbit-open:focus-visible {outline-offset:2px}\n#scene .orbit-picture {display:grid;place-items:center;width:46px;aspect-ratio:1;border-radius:8px;overflow:hidden;background:var(--soft)}\n#scene .orbit-picture :is(img,svg) {width:100%;height:100%;min-height:0;object-fit:contain;display:block}\n#scene .orbit-record dl {display:flex;flex-wrap:wrap;gap:6px 16px;margin:0;padding:0;border:0;font-size:13px}\n#scene .orbit-record dl > div {display:flex;flex-wrap:wrap;gap:6px}\n#scene .orbit-record :is(dt,time) {color:var(--muted);font-size:13px}\n#scene .orbit-record dd {margin:0}\n#scene .orbit-record dt {min-width:0;flex-shrink:1}\n#scene .orbit-record > .orbit-actions {justify-content:flex-start}\n#scene .orbit-workflow[data-view=timeline] .orbit-record {\n  padding-inline-start:24px;\n}\n#scene .orbit-workflow[data-view=timeline] time {align-self:start;position:relative}\n#scene .orbit-workflow[data-view=timeline] .orbit-record::before {\n  content:\"\";position:absolute;left:5px;top:21px;height:calc(100% + 1px);border-left:1px solid var(--line);\n}\n#scene .orbit-workflow[data-view=timeline] .orbit-record:last-child::before {display:none}\n#scene .orbit-workflow[data-view=timeline] time::before {\n  content:\"\";position:absolute;left:-22px;top:6px;width:7px;height:7px;border-radius:50%;background:var(--accent);\n}\n@container (width > 520px) {\n  /* The widest permitted action group sets a column shared by all records. */\n  #scene .orbit-workflow[data-layout=auto]:not([data-view=gallery]) {\n    grid-template-columns:minmax(0,1fr) fit-content(40%);\n  }\n  #scene .orbit-workflow[data-layout=auto]:not([data-view=gallery]) .orbit-record {\n    grid-column:1/-1;grid-template-columns:subgrid;\n  }\n  #scene .orbit-workflow[data-layout=auto] .orbit-record > :is(.orbit-identity,dl,time) {grid-column:1}\n  #scene .orbit-workflow[data-layout=auto] .orbit-record > .orbit-actions {grid-area:1/2;justify-content:flex-end}\n  #scene .orbit-workflow[data-view=timeline][data-layout=auto] {\n    grid-template-columns:minmax(115px,20%) minmax(0,1fr) fit-content(34%);\n  }\n  #scene .orbit-workflow[data-view=timeline][data-layout=auto] .orbit-record > :is(.orbit-identity,dl,.orbit-matrix) {grid-column:2}\n  #scene .orbit-workflow[data-view=timeline][data-layout=auto] .orbit-record > .orbit-actions {grid-column:3}\n  #scene .orbit-workflow[data-view=gallery][data-layout=auto] {\n    gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(214px,100%),1fr));\n  }\n  #scene .orbit-workflow[data-view=gallery][data-layout=auto] .orbit-record {\n    display:flex;flex-direction:column;align-items:stretch;\n    padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);\n  }\n  #scene .orbit-workflow[data-view=gallery][data-layout=auto] .orbit-picture {\n    width:100%;height:clamp(160px,22cqi,220px);aspect-ratio:auto;\n  }\n  #scene .orbit-workflow[data-view=gallery][data-layout=auto] .orbit-actions {margin-top:auto}\n}\n\n/* Native submit controls deliberately do not use the request dispatcher. */\n#scene[data-kind] .orbit-actions button[type=submit] {font:inherit;font-weight:600;cursor:pointer}\n#scene[data-kind] .orbit-actions button[type=submit].lime {border:1px solid transparent;color:var(--on-accent);background:var(--accent)}\n#scene[data-kind] .orbit-actions button[type=submit].lime:enabled:hover {filter:brightness(1.06)}\n#scene[data-kind] .orbit-actions button[type=submit]:disabled {opacity:.5;cursor:default}\n#scene[data-kind] .orbit-actions button[type=submit]:focus-visible {outline:2px solid var(--accent);outline-offset:2px}\n#scene[data-kind] .orbit-detail[data-portable] {gap:20px;overflow-wrap:anywhere;grid-template-columns:minmax(0,1fr)}\n#scene[data-kind] .orbit-detail[data-portable] .order-item {margin:0;display:flex;gap:12px;align-items:center;flex-wrap:wrap}\n#scene[data-kind] .orbit-detail[data-portable] .order-item > :is(div,.orbit-item-copy) {min-width:0;flex:1 1 120px;display:grid;gap:3px}\n#scene[data-kind] .orbit-detail[data-portable] button.order-item {font:inherit;text-align:start;color:var(--ink);white-space:normal;overflow-wrap:anywhere}\n#scene[data-kind] .orbit-detail[data-portable] button.order-item:enabled:hover {color:var(--accent)}\n#scene[data-kind] .orbit-detail[data-portable] .order-item small {color:var(--muted)}\n#scene[data-kind] .orbit-record-group {display:grid;grid-template-columns:minmax(0,1fr);gap:10px}\n#scene[data-kind] .orbit-record-group h3 {margin:0;font-size:14px;line-height:1.5;color:var(--ink);font-weight:600}\n#scene[data-kind] .orbit-record-group .orbit-cells {background:var(--soft);border-radius:9px;padding:12px;text-align:center}\n#scene[data-kind] .orbit-record-group .orbit-cells span {font-size:12px;color:var(--muted)}\n#scene[data-kind] .orbit-record-group .orbit-cells strong {font-size:16px}\n#scene[data-kind] .orbit-actions button:has(> span > small) {\n  display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;\n  text-align:start;width:100%;height:auto;padding:10px 12px;\n}\n#scene[data-kind] .orbit-actions button > span:has(small) {display:grid;gap:3px;flex:1 1 180px;min-width:0}\n#scene[data-kind] .orbit-actions button small {font-weight:400;color:var(--muted)}\n#scene[data-kind] .orbit-detail[data-portable] > .orbit-actions {padding-top:16px;border-top:1px solid var(--line)}\n#scene[data-kind] .orbit-history {margin:0;padding:0;display:grid;gap:9px;list-style:none;font-size:13px}\n#scene[data-kind] .orbit-history li {display:flex;gap:4px 16px;flex-wrap:wrap}\n#scene[data-kind] .orbit-history time {color:var(--muted)}\n#scene[data-kind] .orbit-history span {flex:1 1 12em}\n\n/* Opt-in density policy for media-rich collections. Bare HTML still reflows\n   using auto-fit, and mounted collections can balance their last row. */\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] {\n  grid-template-columns:repeat(var(--gallery-columns,auto-fit),minmax(min(290px,100%),1fr));gap:16px;\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-record {\n  display:flex;flex-direction:column;align-items:stretch;gap:12px;\n  padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--surface);\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-record:only-child {width:100%;max-width:440px}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-identity {\n  display:grid;grid-template-columns:minmax(0,1fr) fit-content(38%);gap:10px 8px;align-items:start;\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-picture {\n  grid-column:1/-1;width:100%;height:clamp(188px,17cqi,232px);aspect-ratio:auto;\n  grid-template:minmax(0,1fr) / minmax(0,1fr);\n}\n/* A legacy sprite's inline thumbnail size must not cap the catalog image.\n   Leave background size and position intact so the current tile never changes. */\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-picture > span[style*=\"background\"] {\n  height:88%!important;width:auto!important;max-width:100%;aspect-ratio:var(--gallery-ratio,1);\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-record dl {\n  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,122px),1fr));gap:6px 10px;\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-record dl > div {min-width:0;gap:2px 6px}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-matrix {margin-top:auto}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-matrix + .orbit-actions {margin-top:0}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-cells {\n  grid-template-columns:repeat(auto-fit,minmax(min(48px,100%),1fr));gap:6px;align-items:baseline;\n  padding:10px;background:var(--soft);text-align:center;border-radius:8px;\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-cells span {font-size:12px;color:var(--muted)}\n@container dimensions (width < 230px) {\n  #scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-cells:has(> :nth-child(4):last-child) {\n    grid-template-columns:repeat(2,minmax(0,1fr));\n  }\n}\n/* Underlying inputs remain form-associated. The picker enters the top layer\n   without leaving the host subtree or inheriting a different theme. */\n#scene[data-kind] .oe-editor {\n  --oe-ink:var(--ink,#182237);\n  --oe-accent:var(--primary,var(--accent,#2666b4));\n  --oe-active:color-mix(in srgb,var(--oe-accent) 10%,var(--surface));\n  --oe-focus:color-mix(in srgb,var(--oe-accent) 15%,transparent);\n  --oe-line:var(--line,#d7dfe9);\n  --oe-height:var(--control-h,40px);\n  --oe-error:var(--danger-ink,var(--danger,#b43b36));\n  position:relative;min-width:0;max-width:100%;color:var(--oe-ink);\n  font-size:13px;font-weight:450;line-height:1.5;\n}\n#scene[data-kind] .oe-range {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(162px,100%),1fr));gap:12px}\n#scene[data-kind] .oe-editor button {font:inherit;color:inherit;border:0;background:none;padding:0;min-height:0;min-width:0;border-radius:7px;box-shadow:none}\n#scene[data-kind] .oe-editor :is(.oe-shell,.oe-trigger) {\n  display:flex;align-items:center;gap:8px;width:100%;min-width:0;min-height:var(--oe-height);padding:0 12px;\n  background:var(--editor-surface,var(--surface));border:1px solid var(--oe-line);border-radius:9px;\n  color:var(--oe-ink);text-align:start;transition:border-color .14s,box-shadow .14s\n}\n#scene[data-kind] .oe-editor .oe-trigger{padding-block:6px;justify-content:space-between}\n#scene[data-kind] .oe-editor .oe-trigger>.oe-value{flex:auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#scene[data-kind] .oe-editor .oe-trigger>svg {flex:none;transition:transform .16s;color:var(--muted)}\n#scene[data-kind] .oe-editor .oe-trigger[aria-expanded=true]>svg{transform:rotate(180deg);color:var(--oe-accent)}\n#scene[data-kind] .oe-editor :is(.oe-shell,.oe-trigger):hover {border-color:color-mix(in srgb,var(--oe-accent) 42%,var(--oe-line))}\n#scene[data-kind] .oe-editor :is(.oe-shell:focus-within,.oe-trigger:focus-visible,.oe-trigger[aria-expanded=true],.oe-shell:has([aria-expanded=true])) {\n  border-color:var(--oe-accent);outline:none;box-shadow:0 0 0 3px var(--oe-focus)\n}\n#scene[data-kind] .oe-editor :is(.oe-shell:has(:disabled),.oe-trigger:disabled){opacity:.58;cursor:not-allowed}\n#scene[data-kind] .oe-editor .oe-shell>span {flex:none;color:var(--muted);font-size:13px}\n#scene[data-kind] .oe-editor .oe-shell>input,\n#scene[data-kind] .oe-editor .oe-shell>input:is(:hover,:focus-visible) {\n  box-sizing:border-box;display:block;flex:1;min-width:0;width:100%;height:calc(var(--oe-height) - 2px);\n  padding:6px 8px;margin-inline:-8px;color:inherit;background:transparent;\n  border:1px solid transparent;box-shadow:none;outline:none;font:inherit;appearance:none\n}\n#scene[data-kind] .oe-editor .oe-shell>input::-webkit-calendar-picker-indicator {display:none}\n#scene[data-kind] .oe-editor .oe-shell>input::-webkit-inner-spin-button {appearance:none}\n#scene[data-kind] .oe-editor .oe-clock {display:grid;place-items:center;width:28px;height:28px;color:var(--muted);flex:none;margin-inline-end:-4px}\n#scene[data-kind] .oe-editor .oe-clock:is(:hover,[aria-expanded=true]) {background:var(--oe-active);color:var(--oe-accent)}\n#scene[data-kind] .oe-editor .oe-error {display:block;color:var(--oe-error);font-size:12px;margin-top:3px;overflow-wrap:anywhere}\n#scene[data-kind] .oe-editor .oe-error:empty {display:none}\n#scene[data-kind] .oe-editor:has(.oe-error:not(:empty)) :is(.oe-trigger,.oe-shell) {border-color:var(--oe-error)}\n#scene[data-kind] .oe-choice:has(.oe-trigger)>select {position:absolute;inset:0;pointer-events:none;opacity:0;width:100%;height:var(--oe-height);min-width:0}\n#scene[data-kind] .order-filters>.oe-choice {min-width:min(122px,100%);flex:0 1 auto}\n#scene[data-kind] .oe-editor .oe-pop {\n  box-sizing:border-box;position:fixed;inset:auto;margin:0;z-index:10000;width:308px;\n  max-width:calc(100vw - 16px);height:auto;overflow:auto;overscroll-behavior:contain;\n  background:var(--surface);color:var(--oe-ink);padding:13px;border-radius:14px;border:1px solid var(--oe-line);\n  box-shadow:0 12px 32px #17284320,0 2px 6px #1827420a;font:inherit;line-height:1.4;white-space:normal\n}\n#scene[data-kind] .oe-editor .oe-pop button:disabled {color:var(--muted);opacity:.42;cursor:not-allowed}\n#scene[data-kind] .oe-editor button:not(.oe-trigger):focus-visible {outline:2px solid var(--oe-accent);outline-offset:-2px}\n#scene[data-kind] .oe-editor .oe-pop button:enabled:hover {color:var(--oe-ink);background:color-mix(in srgb,var(--oe-ink) 5%,var(--surface))}\n#scene[data-kind] .oe-editor .oe-month,#scene[data-kind] .oe-editor .oe-bottom {display:flex;justify-content:space-between;align-items:center;gap:8px}\n#scene[data-kind] .oe-editor .oe-month {padding-bottom:6px;font-size:14px}\n#scene[data-kind] .oe-editor .oe-month button {display:grid;place-items:center;width:30px;height:30px}\n#scene[data-kind] .oe-editor .oe-bottom {border-top:1px solid var(--oe-line);margin-top:9px;padding-top:9px}\n#scene[data-kind] .oe-editor .oe-bottom button {padding:5px 8px;font-weight:550;color:var(--oe-accent)}\n#scene[data-kind] .oe-editor .oe-grid {display:grid;gap:3px;grid-template-columns:repeat(7,minmax(0,1fr))}\n#scene[data-kind] .oe-editor .oe-grid>* {display:grid;place-items:center;height:33px;font-size:13px}\n#scene[data-kind] .oe-editor .oe-grid>small {font-weight:500;height:28px;color:var(--muted);font-size:12px}\n#scene[data-kind] .oe-editor .oe-grid [aria-current=date] {box-shadow:inset 0 0 0 1px var(--oe-accent)}\n#scene[data-kind] .oe-editor .oe-grid [aria-pressed=true],\n#scene[data-kind] .oe-editor .oe-grid [aria-pressed=true]:enabled:hover,\n#scene[data-kind] .oe-editor .oe-bottom .oe-apply:enabled {background:var(--oe-accent);color:var(--on-primary,var(--on-accent,#fff));font-weight:650}\n#scene[data-kind] .oe-editor .oe-grid [aria-pressed=true]:focus-visible {outline-offset:1px}\n#scene[data-kind] .oe-editor .oe-time {display:flex;align-items:center;justify-content:center;gap:9px;margin-block:8px}\n#scene[data-kind] .oe-editor .oe-time input {text-align:center;width:74px;font-size:15px}\n#scene[data-kind] .oe-editor .oe-options {padding:6px;max-width:calc(100vw - 16px)}\n#scene[data-kind] .oe-editor .oe-options input {box-sizing:border-box;display:block;position:sticky;top:0;z-index:1;padding:7px 11px;width:100%;min-width:0;min-height:36px;border:1px solid var(--oe-line);border-radius:7px;background:var(--surface);color:var(--oe-ink);box-shadow:0 -6px 0 0 var(--surface);margin:0 0 5px}\n#scene[data-kind] .oe-editor .oe-options [role=option] {display:flex;gap:10px;align-items:center;width:100%;justify-content:space-between;text-align:left;padding:8px 10px;min-height:36px}\n#scene[data-kind] .oe-editor .oe-options [aria-selected=true] {background:var(--oe-active);color:var(--oe-accent)}\n#scene[data-kind] .oe-editor .oe-options [aria-selected=true]::after {content:\"\";width:6px;height:11px;flex:none;margin-right:4px;transform:translateY(-1px) rotate(45deg);border:solid currentColor;border-width:0 2px 2px 0}\n#scene[data-kind] .oe-editor .oe-options [role=status] {text-align:center;color:var(--muted);padding:15px}\n#scene[data-kind] .oe-editor .oe-copy {display:flex;align-items:center;gap:9px;min-width:0;overflow-wrap:anywhere}\n#scene[data-kind] .oe-editor .oe-copy>span:last-child {flex:1;min-width:0}\n#scene[data-kind] .oe-editor .oe-copy :is(b,small) {display:block;overflow:hidden;text-overflow:ellipsis}\n#scene[data-kind] .oe-editor .oe-copy b {font-weight:500}\n#scene[data-kind] .oe-editor .oe-copy>img {width:32px;height:36px;border-radius:6px;object-fit:cover;flex:none}\n@media(forced-colors:active){\n  #scene[data-kind] .oe-editor :is([aria-selected=true],[aria-pressed=true],.oe-trigger:focus-visible){outline:2px solid Highlight}\n}";
/* MIT License

Copyright (c) 2020 Phosphor Icons

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE. */
const symbols = {
  "arrow-left": {"regular": "<path d=\"M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z\"></path>", "duotone": "<path d=\"M112,56V200L40,128Z\" opacity=\"0.2\"></path><path d=\"M216,120H120V56a8,8,0,0,0-13.66-5.66l-72,72a8,8,0,0,0,0,11.32l72,72A8,8,0,0,0,120,200V136h96a8,8,0,0,0,0-16ZM104,180.69,51.31,128,104,75.31Z\"></path>", "bold": "<path d=\"M228,128a12,12,0,0,1-12,12H69l51.52,51.51a12,12,0,0,1-17,17l-72-72a12,12,0,0,1,0-17l72-72a12,12,0,0,1,17,17L69,116H216A12,12,0,0,1,228,128Z\"></path>", "fill": "<path d=\"M224,128a8,8,0,0,1-8,8H120v64a8,8,0,0,1-13.66,5.66l-72-72a8,8,0,0,1,0-11.32l72-72A8,8,0,0,1,120,56v64h96A8,8,0,0,1,224,128Z\"></path>"},
  "arrow-right": {"regular": "<path d=\"M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z\"></path>", "duotone": "<path d=\"M216,128l-72,72V56Z\" opacity=\"0.2\"></path><path d=\"M221.66,122.34l-72-72A8,8,0,0,0,136,56v64H40a8,8,0,0,0,0,16h96v64a8,8,0,0,0,13.66,5.66l72-72A8,8,0,0,0,221.66,122.34ZM152,180.69V75.31L204.69,128Z\"></path>", "bold": "<path d=\"M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z\"></path>", "fill": "<path d=\"M221.66,133.66l-72,72A8,8,0,0,1,136,200V136H40a8,8,0,0,1,0-16h96V56a8,8,0,0,1,13.66-5.66l72,72A8,8,0,0,1,221.66,133.66Z\"></path>"},
  "arrow-up-right": {"regular": "<path d=\"M200,64V168a8,8,0,0,1-16,0V83.31L69.66,197.66a8,8,0,0,1-11.32-11.32L172.69,72H88a8,8,0,0,1,0-16H192A8,8,0,0,1,200,64Z\"></path>", "duotone": "<path d=\"M192,64V168L88,64Z\" opacity=\"0.2\"></path><path d=\"M192,56H88a8,8,0,0,0-5.66,13.66L128.69,116,58.34,186.34a8,8,0,0,0,11.32,11.32L140,127.31l46.34,46.35A8,8,0,0,0,200,168V64A8,8,0,0,0,192,56Zm-8,92.69-38.34-38.34h0L107.31,72H184Z\"></path>", "bold": "<path d=\"M204,64V168a12,12,0,0,1-24,0V93L72.49,200.49a12,12,0,0,1-17-17L163,76H88a12,12,0,0,1,0-24H192A12,12,0,0,1,204,64Z\"></path>", "fill": "<path d=\"M200,64V168a8,8,0,0,1-13.66,5.66L140,127.31,69.66,197.66a8,8,0,0,1-11.32-11.32L128.69,116,82.34,69.66A8,8,0,0,1,88,56H192A8,8,0,0,1,200,64Z\"></path>"},
  "buildings": {"regular": "<path d=\"M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z\"></path>", "duotone": "<path d=\"M136,32V216H40V85.35a8,8,0,0,1,3.56-6.66l80-53.33A8,8,0,0,1,136,32Z\" opacity=\"0.2\"></path><path d=\"M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z\"></path>", "bold": "<path d=\"M240,204H228V96a20,20,0,0,0-20-20H172V32a20,20,0,0,0-28.45-18.12l-104,48.54A20.06,20.06,0,0,0,28,80.55V204H16a12,12,0,0,0,0,24H240a12,12,0,0,0,0-24ZM204,100V204H172V100ZM52,83.09,148,38.3V204H52ZM132,112v12a12,12,0,0,1-24,0V112a12,12,0,0,1,24,0Zm-40,0v12a12,12,0,0,1-24,0V112a12,12,0,0,1,24,0Zm0,52v12a12,12,0,0,1-24,0V164a12,12,0,0,1,24,0Zm40,0v12a12,12,0,0,1-24,0V164a12,12,0,0,1,24,0Z\"></path>", "fill": "<path d=\"M239.73,208H224V96a16,16,0,0,0-16-16H164a4,4,0,0,0-4,4V208H144V32.41a16.43,16.43,0,0,0-6.16-13,16,16,0,0,0-18.72-.69L39.12,72A16,16,0,0,0,32,85.34V208H16.27A8.18,8.18,0,0,0,8,215.47,8,8,0,0,0,16,224H240a8,8,0,0,0,8-8.53A8.18,8.18,0,0,0,239.73,208ZM76,184a8,8,0,0,1-8.53,8A8.18,8.18,0,0,1,60,183.72V168.27A8.19,8.19,0,0,1,67.47,160,8,8,0,0,1,76,168Zm0-56a8,8,0,0,1-8.53,8A8.19,8.19,0,0,1,60,127.72V112.27A8.19,8.19,0,0,1,67.47,104,8,8,0,0,1,76,112Zm40,56a8,8,0,0,1-8.53,8,8.18,8.18,0,0,1-7.47-8.26V168.27a8.19,8.19,0,0,1,7.47-8.26,8,8,0,0,1,8.53,8Zm0-56a8,8,0,0,1-8.53,8,8.19,8.19,0,0,1-7.47-8.26V112.27a8.19,8.19,0,0,1,7.47-8.26,8,8,0,0,1,8.53,8Z\"></path>"},
  "calendar-blank": {"regular": "<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z\"></path>", "duotone": "<path d=\"M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z\" opacity=\"0.2\"></path><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z\"></path>", "bold": "<path d=\"M208,28H188V24a12,12,0,0,0-24,0v4H92V24a12,12,0,0,0-24,0v4H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28ZM68,52a12,12,0,0,0,24,0h72a12,12,0,0,0,24,0h16V76H52V52ZM52,204V100H204V204Z\"></path>", "fill": "<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,48H48V48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24Z\"></path>"},
  "caret-down": {"regular": "<path d=\"M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z\"></path>", "duotone": "<path d=\"M208,96l-80,80L48,96Z\" opacity=\"0.2\"></path><path d=\"M215.39,92.94A8,8,0,0,0,208,88H48a8,8,0,0,0-5.66,13.66l80,80a8,8,0,0,0,11.32,0l80-80A8,8,0,0,0,215.39,92.94ZM128,164.69,67.31,104H188.69Z\"></path>", "bold": "<path d=\"M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z\"></path>", "fill": "<path d=\"M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,48,88H208a8,8,0,0,1,5.66,13.66Z\"></path>"},
  "caret-left": {"regular": "<path d=\"M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z\"></path>", "duotone": "<path d=\"M160,48V208L80,128Z\" opacity=\"0.2\"></path><path d=\"M163.06,40.61a8,8,0,0,0-8.72,1.73l-80,80a8,8,0,0,0,0,11.32l80,80A8,8,0,0,0,168,208V48A8,8,0,0,0,163.06,40.61ZM152,188.69,91.31,128,152,67.31Z\"></path>", "bold": "<path d=\"M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z\"></path>", "fill": "<path d=\"M168,48V208a8,8,0,0,1-13.66,5.66l-80-80a8,8,0,0,1,0-11.32l80-80A8,8,0,0,1,168,48Z\"></path>"},
  "caret-right": {"regular": "<path d=\"M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z\"></path>", "duotone": "<path d=\"M176,128,96,208V48Z\" opacity=\"0.2\"></path><path d=\"M181.66,122.34l-80-80A8,8,0,0,0,88,48V208a8,8,0,0,0,13.66,5.66l80-80A8,8,0,0,0,181.66,122.34ZM104,188.69V67.31L164.69,128Z\"></path>", "bold": "<path d=\"M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z\"></path>", "fill": "<path d=\"M181.66,133.66l-80,80A8,8,0,0,1,88,208V48a8,8,0,0,1,13.66-5.66l80,80A8,8,0,0,1,181.66,133.66Z\"></path>"},
  "caret-up-down": {"regular": "<path d=\"M181.66,170.34a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-48-48a8,8,0,0,1,11.32-11.32L128,212.69l42.34-42.35A8,8,0,0,1,181.66,170.34Zm-96-84.68L128,43.31l42.34,42.35a8,8,0,0,0,11.32-11.32l-48-48a8,8,0,0,0-11.32,0l-48,48A8,8,0,0,0,85.66,85.66Z\"></path>", "duotone": "<path d=\"M80,176h96l-48,48ZM128,32,80,80h96Z\" opacity=\"0.2\"></path><path d=\"M176,168H80a8,8,0,0,0-5.66,13.66l48,48a8,8,0,0,0,11.32,0l48-48A8,8,0,0,0,176,168Zm-48,44.69L99.31,184h57.38ZM80,88h96a8,8,0,0,0,5.66-13.66l-48-48a8,8,0,0,0-11.32,0l-48,48A8,8,0,0,0,80,88Zm48-44.69L156.69,72H99.31Z\"></path>", "bold": "<path d=\"M184.49,167.51a12,12,0,0,1,0,17l-48,48a12,12,0,0,1-17,0l-48-48a12,12,0,0,1,17-17L128,207l39.51-39.52A12,12,0,0,1,184.49,167.51Zm-96-79L128,49l39.51,39.52a12,12,0,0,0,17-17l-48-48a12,12,0,0,0-17,0l-48,48a12,12,0,0,0,17,17Z\"></path>", "fill": "<path d=\"M72.61,83.06a8,8,0,0,1,1.73-8.72l48-48a8,8,0,0,1,11.32,0l48,48A8,8,0,0,1,176,88H80A8,8,0,0,1,72.61,83.06ZM176,168H80a8,8,0,0,0-5.66,13.66l48,48a8,8,0,0,0,11.32,0l48-48A8,8,0,0,0,176,168Z\"></path>"},
  "chart-bar": {"regular": "<path d=\"M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z\"></path>", "duotone": "<path d=\"M208,40V208H152V40Z\" opacity=\"0.2\"></path><path d=\"M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z\"></path>", "bold": "<path d=\"M224,196h-4V40a12,12,0,0,0-12-12H152a12,12,0,0,0-12,12V76H96A12,12,0,0,0,84,88v36H48a12,12,0,0,0-12,12v60H32a12,12,0,0,0,0,24H224a12,12,0,0,0,0-24ZM164,52h32V196H164Zm-56,48h32v96H108ZM60,148H84v48H60Z\"></path>", "fill": "<path d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1,0-16h8V136a8,8,0,0,1,8-8H72a8,8,0,0,1,8,8v64H96V88a8,8,0,0,1,8-8h32a8,8,0,0,1,8,8V200h16V40a8,8,0,0,1,8-8h40a8,8,0,0,1,8,8V200h8A8,8,0,0,1,232,208Z\"></path>"},
  "chart-donut": {"regular": "<path d=\"M128,24a8,8,0,0,0-8,8V88a8,8,0,0,0,8,8,32,32,0,1,1-27.72,16,8,8,0,0,0-2.93-10.93l-48.5-28A8,8,0,0,0,37.92,76,104,104,0,1,0,128,24ZM48.09,91.1,83,111.26A48.09,48.09,0,0,0,80,128c0,1.53.08,3,.22,4.52L41.28,143A88.16,88.16,0,0,1,48.09,91.1Zm-2.67,67.31,39-10.44A48.1,48.1,0,0,0,120,175.32v40.31A88.2,88.2,0,0,1,45.42,158.41ZM136,215.63V175.32a48,48,0,0,0,0-94.65V40.36a88,88,0,0,1,0,175.27Z\"></path>", "duotone": "<path d=\"M224,128a96,96,0,0,1-96,96V168a40,40,0,0,0,0-80V32A96,96,0,0,1,224,128Z\" opacity=\"0.2\"></path><path d=\"M128,24a8,8,0,0,0-8,8V88a8,8,0,0,0,8,8,32,32,0,1,1-27.72,16,8,8,0,0,0-2.93-10.93l-48.5-28A8,8,0,0,0,37.92,76,104,104,0,1,0,128,24ZM48.09,91.1,83,111.26A48.09,48.09,0,0,0,80,128c0,1.53.08,3,.22,4.52L41.28,143A88.16,88.16,0,0,1,48.09,91.1Zm-2.67,67.31,39-10.44A48.1,48.1,0,0,0,120,175.32v40.31A88.2,88.2,0,0,1,45.42,158.41ZM136,215.63V175.32a48,48,0,0,0,0-94.65V40.36a88,88,0,0,1,0,175.27Z\"></path>", "bold": "<path d=\"M128,20a12,12,0,0,0-12,12V88a12,12,0,0,0,12,12,28,28,0,1,1-24.26,14A12,12,0,0,0,99.35,97.6l-48.5-28A12,12,0,0,0,34.46,74,108,108,0,1,0,128,20ZM50,96.81l28.2,16.28A52.08,52.08,0,0,0,76,128c0,.5,0,1,0,1.5l-31.43,8.42A83.21,83.21,0,0,1,44,128,84.35,84.35,0,0,1,50,96.81Zm.83,64.3,31.43-8.43A52.2,52.2,0,0,0,116,178.59v32.54A84.26,84.26,0,0,1,50.81,161.11Zm89.19,50V178.59A52,52,0,0,0,140,77.4V44.85a84,84,0,0,1,0,166.28Z\"></path>", "fill": "<path d=\"M120,161.94v65.34a4,4,0,0,1-4.46,4,104.28,104.28,0,0,1-84-64.5,4,4,0,0,1,2.69-5.34L97.32,144.5a4,4,0,0,1,4.35,1.66,32.25,32.25,0,0,0,15.59,12A4,4,0,0,1,120,161.94ZM128.06,24A8,8,0,0,0,120,32V88a7.94,7.94,0,0,0,7.87,8,32,32,0,0,1,10.86,62.15,4,4,0,0,0-2.73,3.79v65.34a4,4,0,0,0,4.45,4A104,104,0,0,0,128.06,24Zm-32,101.49a32,32,0,0,1,4.15-13.42l0-.07a8,8,0,0,0-.57-8.87A8.36,8.36,0,0,0,97.18,101L48.85,73.06A8,8,0,0,0,37.92,76,104.12,104.12,0,0,0,25,142.68,4,4,0,0,0,30,146L93.22,129A3.94,3.94,0,0,0,96.1,125.49Z\"></path>"},
  "chart-line-up": {"regular": "<path d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0V156.69l50.34-50.35a8,8,0,0,1,11.32,0L128,132.69,180.69,80H160a8,8,0,0,1,0-16h40a8,8,0,0,1,8,8v40a8,8,0,0,1-16,0V91.31l-58.34,58.35a8,8,0,0,1-11.32,0L96,123.31l-56,56V200H224A8,8,0,0,1,232,208Z\"></path>", "duotone": "<path d=\"M224,64V208H32V48H208A16,16,0,0,1,224,64Z\" opacity=\"0.2\"></path><path d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0V156.69l50.34-50.35a8,8,0,0,1,11.32,0L128,132.69,180.69,80H160a8,8,0,0,1,0-16h40a8,8,0,0,1,8,8v40a8,8,0,0,1-16,0V91.31l-58.34,58.35a8,8,0,0,1-11.32,0L96,123.31l-56,56V200H224A8,8,0,0,1,232,208Z\"></path>", "bold": "<path d=\"M236,208a12,12,0,0,1-12,12H32a12,12,0,0,1-12-12V48a12,12,0,0,1,24,0v99l43.51-43.52a12,12,0,0,1,17,0L128,127l43-43H160a12,12,0,0,1,0-24h40a12,12,0,0,1,12,12v40a12,12,0,0,1-24,0V101l-51.51,51.52a12,12,0,0,1-17,0L96,129,44,181v15H224A12,12,0,0,1,236,208Z\"></path>", "fill": "<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM200,192H56a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v76.69l34.34-34.35a8,8,0,0,1,11.32,0L128,132.69,172.69,88H144a8,8,0,0,1,0-16h48a8,8,0,0,1,8,8v48a8,8,0,0,1-16,0V99.31l-50.34,50.35a8,8,0,0,1-11.32,0L104,131.31l-40,40V176H200a8,8,0,0,1,0,16Z\"></path>"},
  "check": {"regular": "<path d=\"M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z\"></path>", "duotone": "<path d=\"M232,56V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56Z\" opacity=\"0.2\"></path><path d=\"M205.66,85.66l-96,96a8,8,0,0,1-11.32,0l-40-40a8,8,0,0,1,11.32-11.32L104,164.69l90.34-90.35a8,8,0,0,1,11.32,11.32Z\"></path>", "bold": "<path d=\"M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z\"></path>", "fill": "<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM205.66,85.66l-96,96a8,8,0,0,1-11.32,0l-40-40a8,8,0,0,1,11.32-11.32L104,164.69l90.34-90.35a8,8,0,0,1,11.32,11.32Z\"></path>"},
  "check-circle": {"regular": "<path d=\"M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"></path>", "duotone": "<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\"0.2\"></path><path d=\"M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"></path>", "bold": "<path d=\"M176.49,95.51a12,12,0,0,1,0,17l-56,56a12,12,0,0,1-17,0l-24-24a12,12,0,1,1,17-17L112,143l47.51-47.52A12,12,0,0,1,176.49,95.51ZM236,128A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z\"></path>", "fill": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z\"></path>"},
  "clock": {"regular": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z\"></path>", "duotone": "<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\"0.2\"></path><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z\"></path>", "bold": "<path d=\"M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm0,192a84,84,0,1,1,84-84A84.09,84.09,0,0,1,128,212Zm68-84a12,12,0,0,1-12,12H128a12,12,0,0,1-12-12V72a12,12,0,0,1,24,0v44h44A12,12,0,0,1,196,128Z\"></path>", "fill": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm56,112H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48a8,8,0,0,1,0,16Z\"></path>"},
  "dots-three": {"regular": "<path d=\"M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z\"></path>", "duotone": "<path d=\"M240,96v64a16,16,0,0,1-16,16H32a16,16,0,0,1-16-16V96A16,16,0,0,1,32,80H224A16,16,0,0,1,240,96Z\" opacity=\"0.2\"></path><path d=\"M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z\"></path>", "bold": "<path d=\"M144,128a16,16,0,1,1-16-16A16,16,0,0,1,144,128ZM60,112a16,16,0,1,0,16,16A16,16,0,0,0,60,112Zm136,0a16,16,0,1,0,16,16A16,16,0,0,0,196,112Z\"></path>", "fill": "<path d=\"M224,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V96A16,16,0,0,0,224,80ZM60,140a12,12,0,1,1,12-12A12,12,0,0,1,60,140Zm68,0a12,12,0,1,1,12-12A12,12,0,0,1,128,140Zm68,0a12,12,0,1,1,12-12A12,12,0,0,1,196,140Z\"></path>"},
  "download-simple": {"regular": "<path d=\"M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z\"></path>", "duotone": "<path d=\"M216,48V208H40V48A16,16,0,0,1,56,32H200A16,16,0,0,1,216,48Z\" opacity=\"0.2\"></path><path d=\"M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z\"></path>", "bold": "<path d=\"M228,144v64a12,12,0,0,1-12,12H40a12,12,0,0,1-12-12V144a12,12,0,0,1,24,0v52H204V144a12,12,0,0,1,24,0Zm-108.49,8.49a12,12,0,0,0,17,0l40-40a12,12,0,0,0-17-17L140,115V32a12,12,0,0,0-24,0v83L96.49,95.51a12,12,0,0,0-17,17Z\"></path>", "fill": "<path d=\"M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40A8,8,0,0,0,168,96H136V32a8,8,0,0,0-16,0V96H88a8,8,0,0,0-5.66,13.66Z\"></path>"},
  "eye": {"regular": "<path d=\"M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z\"></path>", "duotone": "<path d=\"M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Zm0,112a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\" opacity=\"0.2\"></path><path d=\"M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z\"></path>", "bold": "<path d=\"M251,123.13c-.37-.81-9.13-20.26-28.48-39.61C196.63,57.67,164,44,128,44S59.37,57.67,33.51,83.52C14.16,102.87,5.4,122.32,5,123.13a12.08,12.08,0,0,0,0,9.75c.37.82,9.13,20.26,28.49,39.61C59.37,198.34,92,212,128,212s68.63-13.66,94.48-39.51c19.36-19.35,28.12-38.79,28.49-39.61A12.08,12.08,0,0,0,251,123.13Zm-46.06,33C183.47,177.27,157.59,188,128,188s-55.47-10.73-76.91-31.88A130.36,130.36,0,0,1,29.52,128,130.45,130.45,0,0,1,51.09,99.89C72.54,78.73,98.41,68,128,68s55.46,10.73,76.91,31.89A130.36,130.36,0,0,1,226.48,128,130.45,130.45,0,0,1,204.91,156.12ZM128,84a44,44,0,1,0,44,44A44.05,44.05,0,0,0,128,84Zm0,64a20,20,0,1,1,20-20A20,20,0,0,1,128,148Z\"></path>", "fill": "<path d=\"M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\"></path>"},
  "eye-slash": {"regular": "<path d=\"M53.92,34.62A8,8,0,1,0,42.08,45.38L61.32,66.55C25,88.84,9.38,123.2,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208a127.11,127.11,0,0,0,52.07-10.83l22,24.21a8,8,0,1,0,11.84-10.76Zm47.33,75.84,41.67,45.85a32,32,0,0,1-41.67-45.85ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.16,133.16,0,0,1,25,128c4.69-8.79,19.66-33.39,47.35-49.38l18,19.75a48,48,0,0,0,63.66,70l14.73,16.2A112,112,0,0,1,128,192Zm6-95.43a8,8,0,0,1,3-15.72,48.16,48.16,0,0,1,38.77,42.64,8,8,0,0,1-7.22,8.71,6.39,6.39,0,0,1-.75,0,8,8,0,0,1-8-7.26A32.09,32.09,0,0,0,134,96.57Zm113.28,34.69c-.42.94-10.55,23.37-33.36,43.8a8,8,0,1,1-10.67-11.92A132.77,132.77,0,0,0,231.05,128a133.15,133.15,0,0,0-23.12-30.77C185.67,75.19,158.78,64,128,64a118.37,118.37,0,0,0-19.36,1.57A8,8,0,1,1,106,49.79,134,134,0,0,1,128,48c34.88,0,66.57,13.26,91.66,38.35,18.83,18.83,27.3,37.62,27.65,38.41A8,8,0,0,1,247.31,131.26Z\"></path>", "duotone": "<path d=\"M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Zm0,112a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\" opacity=\"0.2\"></path><path d=\"M53.92,34.62A8,8,0,1,0,42.08,45.38L61.32,66.55C25,88.84,9.38,123.2,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208a127.11,127.11,0,0,0,52.07-10.83l22,24.21a8,8,0,1,0,11.84-10.76Zm47.33,75.84,41.67,45.85a32,32,0,0,1-41.67-45.85ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.16,133.16,0,0,1,25,128c4.69-8.79,19.66-33.39,47.35-49.38l18,19.75a48,48,0,0,0,63.66,70l14.73,16.2A112,112,0,0,1,128,192Zm6-95.43a8,8,0,0,1,3-15.72,48.16,48.16,0,0,1,38.77,42.64,8,8,0,0,1-7.22,8.71,6.39,6.39,0,0,1-.75,0,8,8,0,0,1-8-7.26A32.09,32.09,0,0,0,134,96.57Zm113.28,34.69c-.42.94-10.55,23.37-33.36,43.8a8,8,0,1,1-10.67-11.92A132.77,132.77,0,0,0,231.05,128a133.15,133.15,0,0,0-23.12-30.77C185.67,75.19,158.78,64,128,64a118.37,118.37,0,0,0-19.36,1.57A8,8,0,1,1,106,49.79,134,134,0,0,1,128,48c34.88,0,66.57,13.26,91.66,38.35,18.83,18.83,27.3,37.62,27.65,38.41A8,8,0,0,1,247.31,131.26Z\"></path>", "bold": "<path d=\"M56.88,31.93A12,12,0,1,0,39.12,48.07l16,17.65C20.67,88.66,5.72,121.58,5,123.13a12.08,12.08,0,0,0,0,9.75c.37.82,9.13,20.26,28.49,39.61C59.37,198.34,92,212,128,212a131.34,131.34,0,0,0,51-10l20.09,22.1a12,12,0,0,0,17.76-16.14ZM128,188c-29.59,0-55.47-10.73-76.91-31.88A130.69,130.69,0,0,1,29.52,128c5.27-9.31,18.79-29.9,42-44.29l90.09,99.11A109.33,109.33,0,0,1,128,188Zm123-55.12c-.36.81-9,20-28,39.16a12,12,0,1,1-17-16.9A130.48,130.48,0,0,0,226.48,128a130.36,130.36,0,0,0-21.57-28.12C183.46,78.73,157.59,68,128,68c-3.35,0-6.7.14-10,.42a12,12,0,1,1-2-23.91c3.93-.34,8-.51,12-.51,36,0,68.63,13.67,94.49,39.52,19.35,19.35,28.11,38.8,28.48,39.61A12.08,12.08,0,0,1,251,132.88Z\"></path>", "fill": "<path d=\"M96.68,57.87a4,4,0,0,1,2.08-6.6A130.13,130.13,0,0,1,128,48c34.88,0,66.57,13.26,91.66,38.35,18.83,18.83,27.3,37.62,27.65,38.41a8,8,0,0,1,0,6.5c-.35.79-8.82,19.57-27.65,38.4q-4.28,4.26-8.79,8.07a4,4,0,0,1-5.55-.36ZM213.92,210.62a8,8,0,1,1-11.84,10.76L180,197.13A127.21,127.21,0,0,1,128,208c-34.88,0-66.57-13.26-91.66-38.34C17.51,150.83,9,132.05,8.69,131.26a8,8,0,0,1,0-6.5C9,124,17.51,105.18,36.34,86.35a135,135,0,0,1,25-19.78L42.08,45.38A8,8,0,1,1,53.92,34.62Zm-65.49-48.25-52.69-58a40,40,0,0,0,52.69,58Z\"></path>"},
  "file-text": {"regular": "<path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z\"></path>", "duotone": "<path d=\"M208,88H152V32Z\" opacity=\"0.2\"></path><path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z\"></path>", "bold": "<path d=\"M216.49,79.52l-56-56A12,12,0,0,0,152,20H56A20,20,0,0,0,36,40V216a20,20,0,0,0,20,20H200a20,20,0,0,0,20-20V88A12,12,0,0,0,216.49,79.52ZM160,57l23,23H160ZM60,212V44h76V92a12,12,0,0,0,12,12h48V212Zm112-80a12,12,0,0,1-12,12H96a12,12,0,0,1,0-24h64A12,12,0,0,1,172,132Zm0,40a12,12,0,0,1-12,12H96a12,12,0,0,1,0-24h64A12,12,0,0,1,172,172Z\"></path>", "fill": "<path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,176H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm-8-56V44l44,44Z\"></path>"},
  "funnel": {"regular": "<path d=\"M230.6,49.53A15.81,15.81,0,0,0,216,40H40A16,16,0,0,0,28.19,66.76l.08.09L96,139.17V216a16,16,0,0,0,24.87,13.32l32-21.34A16,16,0,0,0,160,194.66V139.17l67.74-72.32.08-.09A15.8,15.8,0,0,0,230.6,49.53ZM40,56h0Zm106.18,74.58A8,8,0,0,0,144,136v58.66L112,216V136a8,8,0,0,0-2.16-5.47L40,56H216Z\"></path>", "duotone": "<path d=\"M221.9,61.38,152,136v58.65a8,8,0,0,1-3.56,6.66l-32,21.33A8,8,0,0,1,104,216V136L34.1,61.38A8,8,0,0,1,40,48H216A8,8,0,0,1,221.9,61.38Z\" opacity=\"0.2\"></path><path d=\"M230.6,49.53A15.81,15.81,0,0,0,216,40H40A16,16,0,0,0,28.19,66.76l.08.09L96,139.17V216a16,16,0,0,0,24.87,13.32l32-21.34A16,16,0,0,0,160,194.66V139.17l67.74-72.32.08-.09A15.8,15.8,0,0,0,230.6,49.53ZM40,56h0Zm106.18,74.58A8,8,0,0,0,144,136v58.66L112,216V136a8,8,0,0,0-2.16-5.47L40,56H216Z\"></path>", "bold": "<path d=\"M234.29,47.91A20,20,0,0,0,216,36H40A20,20,0,0,0,25.2,69.45l.12.14L92,140.75V216a20,20,0,0,0,31.1,16.64l32-21.33A20,20,0,0,0,164,194.66V140.75l66.67-71.16.12-.14A20,20,0,0,0,234.29,47.91Zm-91,79.89A12,12,0,0,0,140,136v56.52l-24,16V136a12,12,0,0,0-3.25-8.2L49.23,60H206.77Z\"></path>", "fill": "<path d=\"M227.81,66.76l-.08.09L160,139.17v55.49A16,16,0,0,1,152.87,208l-32,21.34A16,16,0,0,1,96,216V139.17L28.27,66.85l-.08-.09A16,16,0,0,1,40,40H216a16,16,0,0,1,11.84,26.76Z\"></path>"},
  "identification-card": {"regular": "<path d=\"M200,112a8,8,0,0,1-8,8H152a8,8,0,0,1,0-16h40A8,8,0,0,1,200,112Zm-8,24H152a8,8,0,0,0,0,16h40a8,8,0,0,0,0-16Zm40-80V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM216,200V56H40V200H216Zm-80.26-34a8,8,0,1,1-15.5,4c-2.63-10.26-13.06-18-24.25-18s-21.61,7.74-24.25,18a8,8,0,1,1-15.5-4,39.84,39.84,0,0,1,17.19-23.34,32,32,0,1,1,45.12,0A39.76,39.76,0,0,1,135.75,166ZM96,136a16,16,0,1,0-16-16A16,16,0,0,0,96,136Z\"></path>", "duotone": "<path d=\"M216,48H40a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H216a8,8,0,0,0,8-8V56A8,8,0,0,0,216,48ZM96,144a24,24,0,1,1,24-24A24,24,0,0,1,96,144Z\" opacity=\"0.2\"></path><path d=\"M200,112a8,8,0,0,1-8,8H152a8,8,0,0,1,0-16h40A8,8,0,0,1,200,112Zm-8,24H152a8,8,0,0,0,0,16h40a8,8,0,0,0,0-16Zm40-80V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM216,200V56H40V200H216Zm-80.26-34a8,8,0,1,1-15.5,4c-2.63-10.26-13.06-18-24.25-18s-21.61,7.74-24.25,18a8,8,0,1,1-15.5-4,39.84,39.84,0,0,1,17.19-23.34,32,32,0,1,1,45.12,0A39.76,39.76,0,0,1,135.75,166ZM96,136a16,16,0,1,0-16-16A16,16,0,0,0,96,136Z\"></path>", "bold": "<path d=\"M148,108a12,12,0,0,1,12-12h28a12,12,0,0,1,0,24H160A12,12,0,0,1,148,108Zm40,28H168a12,12,0,0,0,0,24h20a12,12,0,0,0,0-24Zm48-80V200a20,20,0,0,1-20,20H40a20,20,0,0,1-20-20V56A20,20,0,0,1,40,36H216A20,20,0,0,1,236,56Zm-24,4H44V196H212ZM58.28,159.37A43.82,43.82,0,0,1,71.53,142a36,36,0,1,1,56.94,0,43.84,43.84,0,0,1,13.26,17.37,12,12,0,0,1-22.15,9.26C116.48,161.19,108.42,156,100,156s-16.47,5.2-19.59,12.63a12,12,0,1,1-22.13-9.26ZM88,120a12,12,0,1,0,12-12A12,12,0,0,0,88,120Z\"></path>", "fill": "<path d=\"M112,120a16,16,0,1,1-16-16A16,16,0,0,1,112,120ZM232,56V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM135.75,166a39.76,39.76,0,0,0-17.19-23.34,32,32,0,1,0-45.12,0A39.84,39.84,0,0,0,56.25,166a8,8,0,0,0,15.5,4c2.64-10.25,13.06-18,24.25-18s21.62,7.73,24.25,18a8,8,0,1,0,15.5-4ZM200,144a8,8,0,0,0-8-8H152a8,8,0,0,0,0,16h40A8,8,0,0,0,200,144Zm0-32a8,8,0,0,0-8-8H152a8,8,0,0,0,0,16h40A8,8,0,0,0,200,112Z\"></path>"},
  "info": {"regular": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z\"></path>", "duotone": "<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\"0.2\"></path><path d=\"M144,176a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176Zm88-48A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128ZM124,96a12,12,0,1,0-12-12A12,12,0,0,0,124,96Z\"></path>", "bold": "<path d=\"M108,84a16,16,0,1,1,16,16A16,16,0,0,1,108,84Zm128,44A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Zm-72,36.68V132a20,20,0,0,0-20-20,12,12,0,0,0-4,23.32V168a20,20,0,0,0,20,20,12,12,0,0,0,4-23.32Z\"></path>", "fill": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-4,48a12,12,0,1,1-12,12A12,12,0,0,1,124,72Zm12,112a16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40a8,8,0,0,1,0,16Z\"></path>"},
  "key": {"regular": "<path d=\"M216.57,39.43A80,80,0,0,0,83.91,120.78L28.69,176A15.86,15.86,0,0,0,24,187.31V216a16,16,0,0,0,16,16H72a8,8,0,0,0,8-8V208H96a8,8,0,0,0,8-8V184h16a8,8,0,0,0,5.66-2.34l9.56-9.57A79.73,79.73,0,0,0,160,176h.1A80,80,0,0,0,216.57,39.43ZM224,98.1c-1.09,34.09-29.75,61.86-63.89,61.9H160a63.7,63.7,0,0,1-23.65-4.51,8,8,0,0,0-8.84,1.68L116.69,168H96a8,8,0,0,0-8,8v16H72a8,8,0,0,0-8,8v16H40V187.31l58.83-58.82a8,8,0,0,0,1.68-8.84A63.72,63.72,0,0,1,96,95.92c0-34.14,27.81-62.8,61.9-63.89A64,64,0,0,1,224,98.1ZM192,76a12,12,0,1,1-12-12A12,12,0,0,1,192,76Z\"></path>", "duotone": "<path d=\"M232,98.36C230.73,136.92,198.67,168,160.09,168a71.68,71.68,0,0,1-26.92-5.17h0L120,176H96v24H72v24H40a8,8,0,0,1-8-8V187.31a8,8,0,0,1,2.34-5.65l58.83-58.83h0A71.68,71.68,0,0,1,88,95.91c0-38.58,31.08-70.64,69.64-71.87A72,72,0,0,1,232,98.36Z\" opacity=\"0.2\"></path><path d=\"M216.57,39.43A80,80,0,0,0,83.91,120.78L28.69,176A15.86,15.86,0,0,0,24,187.31V216a16,16,0,0,0,16,16H72a8,8,0,0,0,8-8V208H96a8,8,0,0,0,8-8V184h16a8,8,0,0,0,5.66-2.34l9.56-9.57A79.73,79.73,0,0,0,160,176h.1A80,80,0,0,0,216.57,39.43ZM224,98.1c-1.09,34.09-29.75,61.86-63.89,61.9H160a63.7,63.7,0,0,1-23.65-4.51,8,8,0,0,0-8.84,1.68L116.69,168H96a8,8,0,0,0-8,8v16H72a8,8,0,0,0-8,8v16H40V187.31l58.83-58.82a8,8,0,0,0,1.68-8.84A63.72,63.72,0,0,1,96,95.92c0-34.14,27.81-62.8,61.9-63.89A64,64,0,0,1,224,98.1ZM192,76a12,12,0,1,1-12-12A12,12,0,0,1,192,76Z\"></path>", "bold": "<path d=\"M196,76a16,16,0,1,1-16-16A16,16,0,0,1,196,76Zm48,22.74A84.3,84.3,0,0,1,160.11,180H160a83.52,83.52,0,0,1-23.65-3.38l-7.86,7.87A12,12,0,0,1,120,188H108v12a12,12,0,0,1-12,12H84v12a12,12,0,0,1-12,12H40a20,20,0,0,1-20-20V187.31a19.86,19.86,0,0,1,5.86-14.14l53.52-53.52A84,84,0,1,1,244,98.74ZM202.43,53.57A59.48,59.48,0,0,0,158,36c-32,1-58,27.89-58,59.89a59.69,59.69,0,0,0,4.2,22.19,12,12,0,0,1-2.55,13.21L44,189v23H60V200a12,12,0,0,1,12-12H84V176a12,12,0,0,1,12-12h19l9.65-9.65a12,12,0,0,1,13.22-2.55A59.58,59.58,0,0,0,160,156h.08c32,0,58.87-26.07,59.89-58A59.55,59.55,0,0,0,202.43,53.57Z\"></path>", "fill": "<path d=\"M216.57,39.43A80,80,0,0,0,83.91,120.78L28.69,176A15.86,15.86,0,0,0,24,187.31V216a16,16,0,0,0,16,16H72a8,8,0,0,0,8-8V208H96a8,8,0,0,0,8-8V184h16a8,8,0,0,0,5.66-2.34l9.56-9.57A79.73,79.73,0,0,0,160,176h.1A80,80,0,0,0,216.57,39.43ZM180,92a16,16,0,1,1,16-16A16,16,0,0,1,180,92Z\"></path>"},
  "list": {"regular": "<path d=\"M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z\"></path>", "duotone": "<path d=\"M216,64V192H40V64Z\" opacity=\"0.2\"></path><path d=\"M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z\"></path>", "bold": "<path d=\"M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128ZM40,76H216a12,12,0,0,0,0-24H40a12,12,0,0,0,0,24ZM216,180H40a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24Z\"></path>", "fill": "<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM192,184H64a8,8,0,0,1,0-16H192a8,8,0,0,1,0,16Zm0-48H64a8,8,0,0,1,0-16H192a8,8,0,0,1,0,16Zm0-48H64a8,8,0,0,1,0-16H192a8,8,0,0,1,0,16Z\"></path>"},
  "list-bullets": {"regular": "<path d=\"M80,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H88A8,8,0,0,1,80,64Zm136,56H88a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm0,64H88a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16ZM44,52A12,12,0,1,0,56,64,12,12,0,0,0,44,52Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,116Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,180Z\"></path>", "duotone": "<path d=\"M216,64V192H88V64Z\" opacity=\"0.2\"></path><path d=\"M80,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H88A8,8,0,0,1,80,64Zm136,56H88a8,8,0,1,0,0,16H216a8,8,0,0,0,0-16Zm0,64H88a8,8,0,1,0,0,16H216a8,8,0,0,0,0-16ZM44,52A12,12,0,1,0,56,64,12,12,0,0,0,44,52Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,116Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,180Z\"></path>", "bold": "<path d=\"M76,64A12,12,0,0,1,88,52H216a12,12,0,0,1,0,24H88A12,12,0,0,1,76,64Zm140,52H88a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24Zm0,64H88a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24ZM44,112a16,16,0,1,0,16,16A16,16,0,0,0,44,112Zm0-64A16,16,0,1,0,60,64,16,16,0,0,0,44,48Zm0,128a16,16,0,1,0,16,16A16,16,0,0,0,44,176Z\"></path>", "fill": "<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM68,188a12,12,0,1,1,12-12A12,12,0,0,1,68,188Zm0-48a12,12,0,1,1,12-12A12,12,0,0,1,68,140Zm0-48A12,12,0,1,1,80,80,12,12,0,0,1,68,92Zm124,92H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Zm0-48H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Zm0-48H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Z\"></path>"},
  "lock-key": {"regular": "<path d=\"M128,112a28,28,0,0,0-8,54.83V184a8,8,0,0,0,16,0V166.83A28,28,0,0,0,128,112Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,128,152Zm80-72H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z\"></path>", "duotone": "<path d=\"M208,88H48a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V96A8,8,0,0,0,208,88Zm-80,72a20,20,0,1,1,20-20A20,20,0,0,1,128,160Z\" opacity=\"0.2\"></path><path d=\"M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Zm-80-96a28,28,0,0,0-8,54.83V184a8,8,0,0,0,16,0V166.83A28,28,0,0,0,128,112Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,128,152Z\"></path>", "bold": "<path d=\"M208,76H180V56A52,52,0,0,0,76,56V76H48A20,20,0,0,0,28,96V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V96A20,20,0,0,0,208,76ZM100,56a28,28,0,0,1,56,0V76H100ZM204,204H52V100H204Zm-76-92a32,32,0,0,0-12,61.66V180a12,12,0,0,0,24,0v-6.34A32,32,0,0,0,128,112Zm0,24a8,8,0,1,1-8,8A8,8,0,0,1,128,136Z\"></path>", "fill": "<path d=\"M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80Zm-72,78.63V184a8,8,0,0,1-16,0V158.63a24,24,0,1,1,16,0ZM160,80H96V56a32,32,0,0,1,64,0Z\"></path>"},
  "magnifying-glass": {"regular": "<path d=\"M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z\"></path>", "duotone": "<path d=\"M192,112a80,80,0,1,1-80-80A80,80,0,0,1,192,112Z\" opacity=\"0.2\"></path><path d=\"M229.66,218.34,179.6,168.28a88.21,88.21,0,1,0-11.32,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z\"></path>", "bold": "<path d=\"M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z\"></path>", "fill": "<path d=\"M168,112a56,56,0,1,1-56-56A56,56,0,0,1,168,112Zm61.66,117.66a8,8,0,0,1-11.32,0l-50.06-50.07a88,88,0,1,1,11.32-11.31l50.06,50.06A8,8,0,0,1,229.66,229.66ZM112,184a72,72,0,1,0-72-72A72.08,72.08,0,0,0,112,184Z\"></path>"},
  "minus": {"regular": "<path d=\"M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128Z\"></path>", "duotone": "<path d=\"M216,56V200a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40H200A16,16,0,0,1,216,56Z\" opacity=\"0.2\"></path><path d=\"M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128Z\"></path>", "bold": "<path d=\"M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128Z\"></path>", "fill": "<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM184,136H72a8,8,0,0,1,0-16H184a8,8,0,0,1,0,16Z\"></path>"},
  "note-pencil": {"regular": "<path d=\"M229.66,58.34l-32-32a8,8,0,0,0-11.32,0l-96,96A8,8,0,0,0,88,128v32a8,8,0,0,0,8,8h32a8,8,0,0,0,5.66-2.34l96-96A8,8,0,0,0,229.66,58.34ZM124.69,152H104V131.31l64-64L188.69,88ZM200,76.69,179.31,56,192,43.31,212.69,64ZM224,128v80a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32h80a8,8,0,0,1,0,16H48V208H208V128a8,8,0,0,1,16,0Z\"></path>", "duotone": "<path d=\"M200,88l-72,72H96V128l72-72Z\" opacity=\"0.2\"></path><path d=\"M229.66,58.34l-32-32a8,8,0,0,0-11.32,0l-96,96A8,8,0,0,0,88,128v32a8,8,0,0,0,8,8h32a8,8,0,0,0,5.66-2.34l96-96A8,8,0,0,0,229.66,58.34ZM124.69,152H104V131.31l64-64L188.69,88ZM200,76.69,179.31,56,192,43.31,212.69,64ZM224,128v80a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32h80a8,8,0,0,1,0,16H48V208H208V128a8,8,0,0,1,16,0Z\"></path>", "bold": "<path d=\"M232.49,55.51l-32-32a12,12,0,0,0-17,0l-96,96A12,12,0,0,0,84,128v32a12,12,0,0,0,12,12h32a12,12,0,0,0,8.49-3.51l96-96A12,12,0,0,0,232.49,55.51ZM192,49l15,15L196,75,181,60Zm-69,99H108V133l56-56,15,15Zm105-7.43V208a20,20,0,0,1-20,20H48a20,20,0,0,1-20-20V48A20,20,0,0,1,48,28h67.43a12,12,0,0,1,0,24H52V204H204V140.57a12,12,0,0,1,24,0Z\"></path>", "fill": "<path d=\"M224,128v80a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32h80a8,8,0,0,1,0,16H48V208H208V128a8,8,0,0,1,16,0Zm5.66-58.34-96,96A8,8,0,0,1,128,168H96a8,8,0,0,1-8-8V128a8,8,0,0,1,2.34-5.66l96-96a8,8,0,0,1,11.32,0l32,32A8,8,0,0,1,229.66,69.66Zm-17-5.66L192,43.31,179.31,56,200,76.69Z\"></path>"},
  "package": {"regular": "<path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44-29.77,16.3-80.35-44ZM128,120,47.66,76l33.9-18.56,80.34,44ZM40,90l80,43.78v85.79L40,175.82Zm176,85.78h0l-80,43.79V133.82l32-17.51V152a8,8,0,0,0,16,0V107.55L216,90v85.77Z\"></path>", "duotone": "<path d=\"M128,129.09V232a8,8,0,0,1-3.84-1l-88-48.18a8,8,0,0,1-4.16-7V80.18a8,8,0,0,1,.7-3.25Z\" opacity=\"0.2\"></path><path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44-29.77,16.3-80.35-44ZM128,120,47.66,76l33.9-18.56,80.34,44ZM40,90l80,43.78v85.79L40,175.82Zm176,85.78h0l-80,43.79V133.82l32-17.51V152a8,8,0,0,0,16,0V107.55L216,90v85.77Z\"></path>", "bold": "<path d=\"M225.6,62.64l-88-48.17a19.91,19.91,0,0,0-19.2,0l-88,48.17A20,20,0,0,0,20,80.19v95.62a20,20,0,0,0,10.4,17.55l88,48.17a19.89,19.89,0,0,0,19.2,0l88-48.17A20,20,0,0,0,236,175.81V80.19A20,20,0,0,0,225.6,62.64ZM128,36.57,200,76,178.57,87.73l-72-39.42Zm0,78.83L56,76,81.56,62l72,39.41ZM44,96.79l72,39.4v76.67L44,173.44Zm96,116.07V136.19l24-13.13V152a12,12,0,0,0,24,0V109.92l24-13.13v76.65Z\"></path>", "fill": "<path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.35,44L178.57,92.29l-80.35-44Zm0,88L47.65,76,81.56,57.43l80.35,44Zm88,55.85h0l-80,43.79V133.83l32-17.51V152a8,8,0,0,0,16,0V107.56l32-17.51v85.76Z\"></path>"},
  "play": {"regular": "<path d=\"M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,39.87V216.13A15.94,15.94,0,0,0,80,232a16.07,16.07,0,0,0,8.36-2.35L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z\"></path>", "duotone": "<path d=\"M228.23,134.69,84.15,222.81A8,8,0,0,1,72,216.12V39.88a8,8,0,0,1,12.15-6.69l144.08,88.12A7.82,7.82,0,0,1,228.23,134.69Z\" opacity=\"0.2\"></path><path d=\"M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,39.87V216.13A15.94,15.94,0,0,0,80,232a16.07,16.07,0,0,0,8.36-2.35L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z\"></path>", "bold": "<path d=\"M234.49,111.07,90.41,22.94A20,20,0,0,0,60,39.87V216.13a20,20,0,0,0,30.41,16.93l144.08-88.13a19.82,19.82,0,0,0,0-33.86ZM84,208.85V47.15L216.16,128Z\"></path>", "fill": "<path d=\"M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z\"></path>"},
  "pulse": {"regular": "<path d=\"M240,128a8,8,0,0,1-8,8H204.94l-37.78,75.58A8,8,0,0,1,160,216h-.4a8,8,0,0,1-7.08-5.14L95.35,60.76,63.28,131.31A8,8,0,0,1,56,136H24a8,8,0,0,1,0-16H50.85L88.72,36.69a8,8,0,0,1,14.76.46l57.51,151,31.85-63.71A8,8,0,0,1,200,120h32A8,8,0,0,1,240,128Z\"></path>", "duotone": "<path d=\"M96,40l33.52,88H56Zm104,88H129.52L160,208Z\" opacity=\"0.2\"></path><path d=\"M240,128a8,8,0,0,1-8,8H204.94l-37.78,75.58A8,8,0,0,1,160,216h-.4a8,8,0,0,1-7.08-5.14L95.35,60.76,63.28,131.31A8,8,0,0,1,56,136H24a8,8,0,0,1,0-16H50.85L88.72,36.69a8,8,0,0,1,14.76.46l57.51,151,31.85-63.71A8,8,0,0,1,200,120h32A8,8,0,0,1,240,128Z\"></path>", "bold": "<path d=\"M244,128a12,12,0,0,1-12,12H207.42l-36.69,73.37A12,12,0,0,1,160,220h-.6a12,12,0,0,1-10.61-7.72L95,71.15,66.92,133A12,12,0,0,1,56,140H24a12,12,0,0,1,0-24H48.27L85.08,35a12,12,0,0,1,22.13.7l54.28,142.46,27.78-55.56A12,12,0,0,1,200,116h32A12,12,0,0,1,244,128Z\"></path>", "fill": "<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm-8,96H188.64L159,188a8,8,0,0,1-6.95,4h-.46a8,8,0,0,1-6.89-4.84L103,89.92,79,132a8,8,0,0,1-7,4H48a8,8,0,0,1,0-16H67.36L97.05,68a8,8,0,0,1,14.3.82L153,166.08l24-42.05a8,8,0,0,1,6.95-4h24a8,8,0,0,1,0,16Z\"></path>"},
  "receipt": {"regular": "<path d=\"M72,104a8,8,0,0,1,8-8h96a8,8,0,0,1,0,16H80A8,8,0,0,1,72,104Zm8,40h96a8,8,0,0,0,0-16H80a8,8,0,0,0,0,16ZM232,56V208a8,8,0,0,1-11.58,7.15L192,200.94l-28.42,14.21a8,8,0,0,1-7.16,0L128,200.94,99.58,215.15a8,8,0,0,1-7.16,0L64,200.94,35.58,215.15A8,8,0,0,1,24,208V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56Zm-16,0H40V195.06l20.42-10.22a8,8,0,0,1,7.16,0L96,199.06l28.42-14.22a8,8,0,0,1,7.16,0L160,199.06l28.42-14.22a8,8,0,0,1,7.16,0L216,195.06Z\"></path>", "duotone": "<path d=\"M224,56V208l-32-16-32,16-32-16L96,208,64,192,32,208V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z\" opacity=\"0.2\"></path><path d=\"M72,104a8,8,0,0,1,8-8h96a8,8,0,0,1,0,16H80A8,8,0,0,1,72,104Zm8,40h96a8,8,0,0,0,0-16H80a8,8,0,0,0,0,16ZM232,56V208a8,8,0,0,1-11.58,7.15L192,200.94l-28.42,14.21a8,8,0,0,1-7.16,0L128,200.94,99.58,215.15a8,8,0,0,1-7.16,0L64,200.94,35.58,215.15A8,8,0,0,1,24,208V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56Zm-16,0H40V195.06l20.42-10.22a8,8,0,0,1,7.16,0L96,199.06l28.42-14.22a8,8,0,0,1,7.16,0L160,199.06l28.42-14.22a8,8,0,0,1,7.16,0L216,195.06Z\"></path>", "bold": "<path d=\"M68,100A12,12,0,0,1,80,88h96a12,12,0,0,1,0,24H80A12,12,0,0,1,68,100Zm12,52h96a12,12,0,0,0,0-24H80a12,12,0,0,0,0,24ZM236,56V208a12,12,0,0,1-17.37,10.73L192,205.42l-26.63,13.31a12,12,0,0,1-10.74,0L128,205.42l-26.63,13.31a12,12,0,0,1-10.74,0L64,205.42,37.37,218.73A12,12,0,0,1,20,208V56A20,20,0,0,1,40,36H216A20,20,0,0,1,236,56Zm-24,4H44V188.58l14.63-7.31a12,12,0,0,1,10.74,0L96,194.58l26.63-13.31a12,12,0,0,1,10.74,0L160,194.58l26.63-13.31a12,12,0,0,1,10.74,0L212,188.58Z\"></path>", "fill": "<path d=\"M216,40H40A16,16,0,0,0,24,56V208a8,8,0,0,0,11.58,7.15L64,200.94l28.42,14.21a8,8,0,0,0,7.16,0L128,200.94l28.42,14.21a8,8,0,0,0,7.16,0L192,200.94l28.42,14.21A8,8,0,0,0,232,208V56A16,16,0,0,0,216,40ZM176,144H80a8,8,0,0,1,0-16h96a8,8,0,0,1,0,16Zm0-32H80a8,8,0,0,1,0-16h96a8,8,0,0,1,0,16Z\"></path>"},
  "shopping-bag": {"regular": "<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM176,88a48,48,0,0,1-96,0,8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0Z\"></path>", "duotone": "<path d=\"M224,56V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z\" opacity=\"0.2\"></path><path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM176,88a48,48,0,0,1-96,0,8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0Z\"></path>", "bold": "<path d=\"M216,36H40A20,20,0,0,0,20,56V200a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V56A20,20,0,0,0,216,36Zm-4,160H44V60H212ZM76,88a12,12,0,0,1,24,0,28,28,0,0,0,56,0,12,12,0,0,1,24,0A52,52,0,0,1,76,88Z\"></path>", "fill": "<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm-88,96A48.05,48.05,0,0,1,80,88a8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0A48.05,48.05,0,0,1,128,136Z\"></path>"},
  "sidebar": {"regular": "<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM40,152H56a8,8,0,0,0,0-16H40V120H56a8,8,0,0,0,0-16H40V88H56a8,8,0,0,0,0-16H40V56H80V200H40Zm176,48H96V56H216V200Z\"></path>", "duotone": "<path d=\"M88,48V208H40a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8Z\" opacity=\"0.2\"></path><path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM40,152H56a8,8,0,0,0,0-16H40V120H56a8,8,0,0,0,0-16H40V88H56a8,8,0,0,0,0-16H40V56H80V200H40Zm176,48H96V56H216V200Z\"></path>", "bold": "<path d=\"M216,36H40A20,20,0,0,0,20,56V200a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V56A20,20,0,0,0,216,36ZM44,104H72v20H44ZM72,60V80H44V60ZM44,148H72v48H44Zm168,48H96V60H212Z\"></path>", "fill": "<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM64,152H48a8,8,0,0,1,0-16H64a8,8,0,0,1,0,16Zm0-32H48a8,8,0,0,1,0-16H64a8,8,0,0,1,0,16Zm0-32H48a8,8,0,0,1,0-16H64a8,8,0,0,1,0,16ZM216,200H88V56H216V200Z\"></path>"},
  "squares-four": {"regular": "<path d=\"M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z\"></path>", "duotone": "<path d=\"M112,56v48a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8h48A8,8,0,0,1,112,56Zm88-8H152a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V56A8,8,0,0,0,200,48Zm-96,96H56a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V152A8,8,0,0,0,104,144Zm96,0H152a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V152A8,8,0,0,0,200,144Z\" opacity=\"0.2\"></path><path d=\"M200,136H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48ZM104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Z\"></path>", "bold": "<path d=\"M100,36H56A20,20,0,0,0,36,56v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V56A20,20,0,0,0,100,36ZM96,96H60V60H96ZM200,36H156a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V56A20,20,0,0,0,200,36Zm-4,60H160V60h36Zm-96,40H56a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V156A20,20,0,0,0,100,136Zm-4,60H60V160H96Zm104-60H156a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V156A20,20,0,0,0,200,136Zm-4,60H160V160h36Z\"></path>", "fill": "<path d=\"M120,56v48a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40h48A16,16,0,0,1,120,56Zm80-16H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm-96,96H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm96,0H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Z\"></path>"},
  "storefront": {"regular": "<path d=\"M232,96a7.89,7.89,0,0,0-.3-2.2L217.35,43.6A16.07,16.07,0,0,0,202,32H54A16.07,16.07,0,0,0,38.65,43.6L24.31,93.8A7.89,7.89,0,0,0,24,96h0v16a40,40,0,0,0,16,32v72a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V144a40,40,0,0,0,16-32V96ZM54,48H202l11.42,40H42.61Zm50,56h48v8a24,24,0,0,1-48,0Zm-16,0v8a24,24,0,0,1-35.12,21.26,7.88,7.88,0,0,0-1.82-1.06A24,24,0,0,1,40,112v-8ZM200,208H56V151.2a40.57,40.57,0,0,0,8,.8,40,40,0,0,0,32-16,40,40,0,0,0,64,0,40,40,0,0,0,32,16,40.57,40.57,0,0,0,8-.8Zm4.93-75.8a8.08,8.08,0,0,0-1.8,1.05A24,24,0,0,1,168,112v-8h48v8A24,24,0,0,1,204.93,132.2Z\"></path>", "duotone": "<path d=\"M224,96v16a32,32,0,0,1-64,0V96H96v16a32,32,0,0,1-64,0V96L46.34,45.8A8,8,0,0,1,54,40H202a8,8,0,0,1,7.69,5.8Z\" opacity=\"0.2\"></path><path d=\"M231.69,93.81,217.35,43.6A16.07,16.07,0,0,0,202,32H54A16.07,16.07,0,0,0,38.65,43.6L24.31,93.81A7.94,7.94,0,0,0,24,96v16a40,40,0,0,0,16,32v72a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V144a40,40,0,0,0,16-32V96A7.94,7.94,0,0,0,231.69,93.81ZM54,48H202l11.42,40H42.61Zm98,56v8a24,24,0,0,1-48,0v-8ZM51.06,132.2A24,24,0,0,1,40,112v-8H88v8a24,24,0,0,1-35.12,21.26A7.88,7.88,0,0,0,51.06,132.2ZM200,208H56V151.2a40.57,40.57,0,0,0,8,.8,40,40,0,0,0,32-16,40,40,0,0,0,64,0,40,40,0,0,0,32,16,40.57,40.57,0,0,0,8-.8Zm16-96a24,24,0,0,1-11.07,20.2,8.08,8.08,0,0,0-1.8,1.05A24,24,0,0,1,168,112v-8h48Z\"></path>", "bold": "<path d=\"M236,96a12,12,0,0,0-.44-3.3L221.2,42.51A20.08,20.08,0,0,0,202,28H54A20.08,20.08,0,0,0,34.8,42.51L20.46,92.7A12,12,0,0,0,20,96h0v16a43.94,43.94,0,0,0,16,33.92V216a12,12,0,0,0,12,12H208a12,12,0,0,0,12-12V145.92A43.94,43.94,0,0,0,236,112V96ZM57.05,52H199l9.14,32H47.91Zm91,56v4a20,20,0,0,1-40,0v-4ZM53,128.71A20,20,0,0,1,44,112v-4H84v4a20,20,0,0,1-20,20,19.76,19.76,0,0,1-9.07-2.2A11.54,11.54,0,0,0,53,128.71ZM196,204H60V155.81c1.32.12,2.65.19,4,.19a43.86,43.86,0,0,0,32-13.85,43.89,43.89,0,0,0,64,0A43.86,43.86,0,0,0,192,156c1.35,0,2.68-.07,4-.19Zm16-92a20,20,0,0,1-9,16.71,11.66,11.66,0,0,0-1.88,1.09A20,20,0,0,1,172,112v-4h40Z\"></path>", "fill": "<path d=\"M231.69,93.81,217.35,43.6A16.07,16.07,0,0,0,202,32H54A16.07,16.07,0,0,0,38.65,43.6L24.31,93.81A7.94,7.94,0,0,0,24,96v16a40,40,0,0,0,16,32v72a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V144a40,40,0,0,0,16-32V96A7.94,7.94,0,0,0,231.69,93.81ZM88,112a24,24,0,0,1-35.12,21.26,7.88,7.88,0,0,0-1.82-1.06A24,24,0,0,1,40,112v-8H88Zm64,0a24,24,0,0,1-48,0v-8h48Zm64,0a24,24,0,0,1-11.07,20.2,8.08,8.08,0,0,0-1.8,1.05A24,24,0,0,1,168,112v-8h48Z\"></path>"},
  "trend-down": {"regular": "<path d=\"M240,128v64a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h44.69L136,107.31l-34.34,34.35a8,8,0,0,1-11.32,0l-72-72A8,8,0,0,1,29.66,58.34L96,124.69l34.34-34.35a8,8,0,0,1,11.32,0L224,172.69V128a8,8,0,0,1,16,0Z\"></path>", "duotone": "<path d=\"M232,128v64H168Z\" opacity=\"0.2\"></path><path d=\"M235.06,120.61a8,8,0,0,0-8.72,1.73L200,148.69,141.66,90.34a8,8,0,0,0-11.32,0L96,124.69,29.66,58.34A8,8,0,0,0,18.34,69.66l72,72a8,8,0,0,0,11.32,0L136,107.31,188.69,160l-26.35,26.34A8,8,0,0,0,168,200h64a8,8,0,0,0,8-8V128A8,8,0,0,0,235.06,120.61ZM224,184H187.31L224,147.31Z\"></path>", "bold": "<path d=\"M244,128v64a12,12,0,0,1-12,12H168a12,12,0,0,1,0-24h35l-67-67-31.51,31.52a12,12,0,0,1-17,0l-72-72a12,12,0,0,1,17-17L96,119l31.51-31.52a12,12,0,0,1,17,0L220,163V128a12,12,0,0,1,24,0Z\"></path>", "fill": "<path d=\"M240,128v64a8,8,0,0,1-8,8H168a8,8,0,0,1-5.66-13.66L188.69,160,136,107.31l-34.34,34.35a8,8,0,0,1-11.32,0l-72-72A8,8,0,0,1,29.66,58.34L96,124.69l34.34-34.35a8,8,0,0,1,11.32,0L200,148.69l26.34-26.35A8,8,0,0,1,240,128Z\"></path>"},
  "trend-up": {"regular": "<path d=\"M240,56v64a8,8,0,0,1-16,0V75.31l-82.34,82.35a8,8,0,0,1-11.32,0L96,123.31,29.66,189.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0L136,140.69,212.69,64H168a8,8,0,0,1,0-16h64A8,8,0,0,1,240,56Z\"></path>", "duotone": "<path d=\"M232,56v64L168,56Z\" opacity=\"0.2\"></path><path d=\"M232,48H168a8,8,0,0,0-5.66,13.66L188.69,88,136,140.69l-34.34-34.35a8,8,0,0,0-11.32,0l-72,72a8,8,0,0,0,11.32,11.32L96,123.31l34.34,34.35a8,8,0,0,0,11.32,0L200,99.31l26.34,26.35A8,8,0,0,0,240,120V56A8,8,0,0,0,232,48Zm-8,52.69L187.31,64H224Z\"></path>", "bold": "<path d=\"M244,56v64a12,12,0,0,1-24,0V85l-75.51,75.52a12,12,0,0,1-17,0L96,129,32.49,192.49a12,12,0,0,1-17-17l72-72a12,12,0,0,1,17,0L136,135l67-67H168a12,12,0,0,1,0-24h64A12,12,0,0,1,244,56Z\"></path>", "fill": "<path d=\"M240,56v64a8,8,0,0,1-13.66,5.66L200,99.31l-58.34,58.35a8,8,0,0,1-11.32,0L96,123.31,29.66,189.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0L136,140.69,188.69,88,162.34,61.66A8,8,0,0,1,168,48h64A8,8,0,0,1,240,56Z\"></path>"},
  "truck": {"regular": "<path d=\"M255.42,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A7.94,7.94,0,0,0,255.42,117ZM192,88h34.58l9.6,24H192ZM32,72H176v64H32ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208Zm81-24H111a32,32,0,0,0-62,0H32V152H176v12.31A32.11,32.11,0,0,0,161,184Zm31,24a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm48-24H223a32.06,32.06,0,0,0-31-24V128h48Z\"></path>", "duotone": "<path d=\"M248,120v64a8,8,0,0,1-8,8H216a24,24,0,0,0-48,0H104a24,24,0,0,0-48,0H32a8,8,0,0,1-8-8V144H184V120Z\" opacity=\"0.2\"></path><path d=\"M255.42,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A7.94,7.94,0,0,0,255.42,117ZM192,88h34.58l9.6,24H192ZM32,72H176v64H32ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208Zm81-24H111a32,32,0,0,0-62,0H32V152H176v12.31A32.11,32.11,0,0,0,161,184Zm31,24a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm48-24H223a32.06,32.06,0,0,0-31-24V128h48Z\"></path>", "bold": "<path d=\"M255.14,115.54l-14-35A19.89,19.89,0,0,0,222.58,68H196V64a12,12,0,0,0-12-12H32A20,20,0,0,0,12,72V184a20,20,0,0,0,20,20H46.06a36,36,0,0,0,67.88,0h44.12a36,36,0,0,0,67.88,0H236a20,20,0,0,0,20-20V120A21.7,21.7,0,0,0,255.14,115.54ZM196,92h23.88l6.4,16H196ZM80,204a12,12,0,1,1,12-12A12,12,0,0,1,80,204Zm92-41.92A36.32,36.32,0,0,0,158.06,180H113.94a36,36,0,0,0-67.88,0H36V140H172ZM172,116H36V76H172Zm20,88a12,12,0,1,1,12-12A12,12,0,0,1,192,204Zm40-24h-6.06A36.09,36.09,0,0,0,196,156.23V132h36Z\"></path>", "fill": "<path d=\"M255.43,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A8.13,8.13,0,0,0,255.43,117ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208ZM32,136V72H176v64Zm160,72a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm0-96V88h34.58l9.6,24Z\"></path>"},
  "wallet": {"regular": "<path d=\"M216,64H56a8,8,0,0,1,0-16H192a8,8,0,0,0,0-16H56A24,24,0,0,0,32,56V184a24,24,0,0,0,24,24H216a16,16,0,0,0,16-16V80A16,16,0,0,0,216,64Zm0,128H56a8,8,0,0,1-8-8V78.63A23.84,23.84,0,0,0,56,80H216Zm-48-60a12,12,0,1,1,12,12A12,12,0,0,1,168,132Z\"></path>", "duotone": "<path d=\"M224,80V192a8,8,0,0,1-8,8H56a16,16,0,0,1-16-16V56A16,16,0,0,0,56,72H216A8,8,0,0,1,224,80Z\" opacity=\"0.2\"></path><path d=\"M216,64H56a8,8,0,0,1,0-16H192a8,8,0,0,0,0-16H56A24,24,0,0,0,32,56V184a24,24,0,0,0,24,24H216a16,16,0,0,0,16-16V80A16,16,0,0,0,216,64Zm0,128H56a8,8,0,0,1-8-8V78.63A23.84,23.84,0,0,0,56,80H216Zm-48-60a12,12,0,1,1,12,12A12,12,0,0,1,168,132Z\"></path>", "bold": "<path d=\"M196,136a16,16,0,1,1-16-16A16,16,0,0,1,196,136Zm40-36v80a32,32,0,0,1-32,32H60a32,32,0,0,1-32-32V60.92A32,32,0,0,1,60,28H192a12,12,0,0,1,0,24H60a8,8,0,0,0-8,8.26v.08A8.32,8.32,0,0,0,60.48,68H204A32,32,0,0,1,236,100Zm-24,0a8,8,0,0,0-8-8H60.48A33.72,33.72,0,0,1,52,90.92V180a8,8,0,0,0,8,8H204a8,8,0,0,0,8-8Z\"></path>", "fill": "<path d=\"M216,64H56a8,8,0,0,1,0-16H192a8,8,0,0,0,0-16H56A24,24,0,0,0,32,56V184a24,24,0,0,0,24,24H216a16,16,0,0,0,16-16V80A16,16,0,0,0,216,64Zm-36,80a12,12,0,1,1,12-12A12,12,0,0,1,180,144Z\"></path>"},
  "wave-sine": {"regular": "<path d=\"M239.24,131.4c-22,46.8-41.4,68.6-61.2,68.6-25.1,0-40.73-33.32-57.28-68.6C107.7,103.56,92.9,72,78,72c-16.4,0-36.31,37.21-46.72,59.4a8,8,0,0,1-14.48-6.8C38.71,77.8,58.16,56,78,56c25.1,0,40.73,33.32,57.28,68.6C148.3,152.44,163.1,184,178,184c16.4,0,36.31-37.21,46.72-59.4a8,8,0,0,1,14.48,6.8Z\"></path>", "duotone": "<path d=\"M232,128c-52,110.85-78,55.43-104,0ZM24,128H128C102,72.57,76,17.15,24,128Z\" opacity=\"0.2\"></path><path d=\"M239.24,131.4c-22,46.8-41.4,68.6-61.2,68.6-25.1,0-40.73-33.32-57.28-68.6C107.7,103.56,92.9,72,78,72c-16.4,0-36.31,37.21-46.72,59.4a8,8,0,0,1-14.48-6.8C38.71,77.8,58.16,56,78,56c25.1,0,40.73,33.32,57.28,68.6C148.3,152.44,163.1,184,178,184c16.4,0,36.31-37.21,46.72-59.4a8,8,0,0,1,14.48,6.8Z\"></path>", "bold": "<path d=\"M242.86,133.1c-23,49-43,70.9-64.82,70.9-27.64,0-43.8-34.44-60.9-70.9C110,117.78,102.53,102,94.92,90.73,88.39,81.09,82.53,76,78,76c-3.82,0-18.24,4.12-43.09,57.1a12,12,0,0,1-21.73-10.2c23-49,43-70.9,64.82-70.9,27.64,0,43.8,34.44,60.9,70.9,7.19,15.32,14.61,31.15,22.22,42.37,6.53,9.64,12.39,14.73,17,14.73,3.82,0,18.24-4.12,43.09-57.1a12,12,0,0,1,21.73,10.2Z\"></path>", "fill": "<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm-4.78,91.44c-16.68,35-31.06,50.56-46.65,50.56-19.68,0-31.39-24.56-43.79-50.56C112,113,101,90,91.43,90c-3.74,0-14.37,4-32.21,41.44a8,8,0,0,1-14.44-6.88C61.46,89.59,75.84,74,91.43,74c19.68,0,31.39,24.56,43.79,50.56C144,143,155,166,164.57,166c3.74,0,14.37-4,32.21-41.44a8,8,0,1,1,14.44,6.88Z\"></path>"},
  "x": {"regular": "<path d=\"M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z\"></path>", "duotone": "<path d=\"M216,56V200a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40H200A16,16,0,0,1,216,56Z\" opacity=\"0.2\"></path><path d=\"M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z\"></path>", "bold": "<path d=\"M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z\"></path>", "fill": "<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM181.66,170.34a8,8,0,0,1-11.32,11.32L128,139.31,85.66,181.66a8,8,0,0,1-11.32-11.32L116.69,128,74.34,85.66A8,8,0,0,1,85.66,74.34L128,116.69l42.34-42.35a8,8,0,0,1,11.32,11.32L139.31,128Z\"></path>"},
};

const Scene = (() => {
  function escape(value) {
    return String(value).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  }
  function icon(name, size = 18, weight = "regular") {
    const content = symbols[name]?.[weight];
    if (!content) console.error("Missing Phosphor symbol", name, weight);
    return `<svg class="ph" aria-hidden="true" width="${Number(size)}" height="${Number(size)}" viewBox="0 0 256 256" fill="currentColor" stroke="none">${content || ""}</svg>`;
  }
  return { icon, escape };
})();


const placeHint = function ({ trigger, tip, plot, marks = [] }) {
  const rect = node => node.getBoundingClientRect();
  const area = rect(plot), column = rect(trigger);
  const center = column.left + column.width / 2;
  const dots = Array.from(marks, rect).filter(r => r.width && r.height);
  const left = Math.min(center - 8, column.left, ...dots.map(r => r.left)) - 4;
  const right = Math.max(center + 8, column.right, ...dots.map(r => r.right)) + 4;
  tip.style.removeProperty("translate");
  tip.removeAttribute("data-compact");
  let box = rect(tip);
  if (!box.width || !box.height) return;
  const space = Math.max(area.right - right, left - area.left);
  if (space < box.width || box.height > area.height) {
    tip.setAttribute("data-compact", "");
    box = rect(tip);
  }
  const top = Math.max(area.top, 0);
  const bottom = Math.min(area.bottom, innerHeight);
  const start = bottom - top >= box.height ? top : area.top;
  const end = bottom - top >= box.height ? bottom : area.bottom;
  let x, y;
  if (space >= box.width) {
    x = area.right - right >= box.width ? right : left - box.width;
    y = Math.min(start + 6, end - box.height);
  } else {
    x = Math.max(area.left, Math.min(center - box.width / 2, area.right - box.width));
    let edge = start, gap = -Infinity;
    for (const dot of [...dots.sort((a, b) => a.top - b.top), { top: end }]) {
      const height = Math.min(end, dot.top) - edge;
      if (height > gap) {
        gap = height;
        y = edge + (height - box.height) / 2;
      }
      edge = Math.max(edge, dot.bottom);
    }
    y = Math.max(start, Math.min(y, end - box.height));
  }
  tip.style.translate = (x - box.left) + "px " + (y - box.top) + "px";
};


// Markup from SONO's controls, orders, table and receipt. The host owns query
// state, page boundaries, permissions, modal focus and notification lifetime.
function tableCanRead(item) {
  return item && item.visible!==false && item.authorized!==false && item.readable!==false && !item.hidden;
}

export function control(id, p = {}, { esc, icon, button, render }) {
  const name = label => `aria-label="${esc(label)}" title="${esc(label)}"`;
  const disabled = flag => flag ? " disabled" : "";
  const attr = (key, value) => value == null ? "" : ` ${key}="${esc(value)}"`;
  const formAttrs = attr("name",p.name) + attr("form",p.form) + (p.required ? " required" : "");
  const act = (value,row) => attr("data-act",typeof value==="function" ? value(row) : value);
  const visible = part => part && part.visible!==false && part.authorized!==false;
  const primary = action => visible(action) && action.action && action.label
    ? button(action.action, action.value ?? 0, esc(action.label), 'class="lime"' + disabled(p.disabled || action.disabled))
    : "";

  switch (id) {
    case "ui-search": {
      const { id = "query", label = "搜索", value = "", placeholder = p.label ? "搜索" + label : label } = p;
      return `<label>${icon("magnifying-glass", 17)}<input type="search" id="${esc(id)}" aria-label="${esc(label)}" placeholder="${esc(placeholder)}" value="${esc(value ?? "")}"${formAttrs}${disabled(p.disabled)}></label>`;
    }

    case "ui-select": {
      const { id = "choice", label = "筛选", choices = [], all, value } = p;
      const options = choices.map((choice, i) => typeof choice === "object" && choice !== null
        ? choice : { value: i, label: choice });
      if (all != null) options.unshift({ value: -1, label: all });
      const chosen = p.multiple && Array.isArray(value) ? value.map(String) : [String(value)];
      const items = options.map(option => {
        const selected = chosen.includes(String(option.value)) ? " selected" : "";
        return `<option value="${esc(option.value)}"${selected}${disabled(option.disabled)}>${esc(option.label)}</option>`;
      }).join("");
      const select = `<select id="${esc(id)}" aria-label="${esc(label)}"${formAttrs}${p.multiple?" multiple":""}${disabled(p.disabled || !options.length)}>${items}</select>`;
      if (!p.enhanced) return select;
      const media = options.map(o=>`<template><span class="oe-copy">${typeof o.pictureHTML==="function"?o.pictureHTML(o,{esc}):""}<span><b>${esc(o.label)}</b>${o.description?`<small>${esc(o.description)}</small>`:""}</span></span></template>`).join("");
      return `<div class="oe-editor oe-choice${p.showLabel?" orbit-field":""}" data-oe="select"${p.searchable?" data-search":""}${attr("data-placeholder",p.placeholder)}>${p.showLabel?`<span>${esc(label)}</span>`:""}${select}${media}<small class="oe-error" aria-live="polite"></small></div>`;
    }

    case "ui-field": {
      const kind=p.type || "text";
      if (kind==="date-range") {
        if (!p.name || !p.endName || p.name===p.endName) throw new TypeError("日期范围需要不同的 name 与 endName");
        const pair=Array.isArray(p.value)?p.value:[p.value,p.endValue];
        const start=control(id,{...p,type:"date",value:pair[0],label:p.label??"开始日期",enhanced:true},{esc});
        const end=control(id,{...p,type:"date",id:p.endId,name:p.endName,value:pair[1],label:p.endLabel??"结束日期",enhanced:true},{esc});
        return `<div class="oe-range">${start}${end}</div>`;
      }
      const type=["quantity","money"].includes(kind) ? "number" : kind;
      if (!["text","number","date","email","tel","url","time","datetime-local"].includes(type))
        throw new TypeError("不支持的字段类型 " + kind);
      const attrs=formAttrs+attr("id",p.id)+attr("placeholder",p.placeholder)+attr("autocomplete",p.autocomplete)
        +attr("min",p.min)+attr("max",p.max)+attr("step",p.step ?? (kind==="money" ? 0.01 : undefined))
        +attr("maxlength",p.maxLength)+attr("pattern",p.pattern)+disabled(p.disabled)+(p.readOnly?" readonly":"");
      // Native value stays in display units, even while the user is editing.
      // Only the submitted FormData copy may opt in to integer minor units.
      const asCents=kind==="money" && p.submitUnit==="cents";
      const label=p.label??p.name??"输入";
      if (p.enhanced) {
        const prefix=p.prefix??"";
        return `<div class="orbit-field oe-editor" data-oe="${esc(kind)}"><span>${esc(label)}</span><div class="oe-shell">${prefix?`<span aria-hidden="true">${esc(prefix)}</span>`:""}<input type="${type}" aria-label="${esc(label)}" data-kind="${esc(kind)}"${asCents?' data-to-cents=""':""}${attrs} value="${esc(p.value??"")}">${p.unit?`<span>${esc(p.unit)}</span>`:""}</div><small class="oe-error" aria-live="polite"></small></div>`;
      }
      return `<label class="orbit-field"><span>${esc(label)}</span><input type="${type}" data-kind="${esc(kind)}"${asCents?' data-to-cents=""':""}${attrs} value="${esc(p.value??"")}"></label>`;
    }

    case "ui-matrix": {
      const source=p.dimensions||[], label=p.label||"分项数量";
      if(!Array.isArray(source)) throw new TypeError("dimensions 需要数组");
      const dims=source.filter(visible);
      if(!visible(p) || source.length && !dims.length)return "";
      const edit=p.editable && !p.readOnly;
      const compare=p.compare || dims.some(d=>d.requiredQty!==undefined || d.availableQty!==undefined);
      if(compare && edit) throw new TypeError("需求核对为只读，请将实发数量放到独立编辑组");
      const names=new Set();
      const cells=dims.map(d=>{
        const key=d.name??d.key;
        if(edit && (!key || names.has(String(key)))) throw new TypeError("可编辑维度需要唯一字段名");
        names.add(String(key));
        if(compare) {
          const {requiredQty:need,availableQty:available}=d;
          if(![need,available].every(x=>Number.isFinite(x)&&x>=0) || !(d.label??key))
            throw new TypeError("每项需要维度名称和非负的 requiredQty、availableQty");
          const short=need>available;
          const gap=Number(Math.abs(need-available).toPrecision(12));
          const unit=esc(d.unit??p.unit??"");
          return `<div data-shortage="${short}"><span>${esc(d.label??key)}</span><strong>需求 ${esc(need)}${unit}</strong><span>可用 ${esc(available)}${unit}</span><small>${short?"缺口 "+gap+unit:"满足"}</small></div>`;
        }
        if(!edit) return `<div><span>${esc(d.label??key??"")}</span><strong>${esc(d.value??"—")}</strong></div>`;
        return render("ui-field",{min:p.min??0,max:p.max,step:p.step??1,required:p.required,form:p.form,
          enhanced:p.enhanced,...d,type:"quantity",name:key,disabled:p.disabled||d.disabled});
      }).join("");
      const grid=`<div class="orbit-cells">${cells}</div>`;
      if(!edit) return `<div class="orbit-matrix" role="group" aria-label="${esc(label)}">${grid}</div>`;
      return `<fieldset class="orbit-matrix"${attr("data-min-total",p.minTotal)}${attr("data-max-total",p.maxTotal)}${disabled(p.disabled)}><legend>${esc(label)}</legend>${grid}<output aria-live="polite"></output></fieldset>`;
    }

    case "ui-actions": {
      if(!visible(p))return "";
      const items=(p.actions||[]).filter(a=>visible(a) && a.label && (a.action || a.type==="submit") &&
        (a.type==="submit" ? !p.readOnly && !a.readOnly : !p.readOnly || a.readOnly===true));
      const buttons=items.map(a=>{
        const attrs=(a.primary?' class="lime"':"")+attr("form",a.form??p.form)+disabled(p.disabled||p.busy||a.disabled);
        // Native submission has exactly one owner. In particular do not also
        // send a delegated click request or intercept constraint validation.
        if(a.type==="submit")return `<button type="submit"${attrs}${attr("name",a.name)}${attr("value",a.value??a.action)}>${esc(a.label)}</button>`;
        const summary=a.description==null?"":`<small>${esc(a.description)}</small>`;
        const status=visible(a.status)?render("ui-status",a.status):"";
        const content=summary||status?`<span><b>${esc(a.label)}</b>${summary}</span>${status}`:esc(a.label);
        return button(a.action,a.value??p.value??"",content,attrs+(a.readOnly===true?' data-navigation=""':"")+act(a.act,a));
      }).join("");
      if(!buttons) return "";
      return `<div class="orbit-actions" role="group" aria-label="${esc(p.label??"可用操作")}" aria-busy="${!!p.busy}">${buttons}</div>`;
    }

    case "ui-segment": {
      const { action = "select", label, items = [], value } = p;
      const group = label ? ` role="group" aria-label="${esc(label)}"` : "";
      if (p.variant === "counts") {
        // A missing count is not zero. Omit the entire scale if its denominator is unknown.
        const options = items.filter(tableCanRead);
        const known = n => Number.isSafeInteger(n) && n >= 0;
        const total = options.reduce((sum, item) => known(item.count) ? sum + item.count : NaN, 0);
        const scale = known(total) && total > 0;
        const steps = scale && total <= 20 ? ` style="--steps:${total}"` : "";
        const cards = options.map(item => {
          const active = String(value) === String(item.value);
          const count = known(item.count) ? item.count.toLocaleString("zh-CN") : "—";
          const color = typeof item.color === "string" && /^(?:#[a-f\d]{3}(?:[a-f\d]{3})?|var\(--[\w-]+\))$/i.test(item.color)
            ? item.color : "var(--accent)";
          const symbol = item.icon && /^[a-z0-9-]+$/i.test(item.icon) ? icon(item.icon, 20) : "";
          const attrs = `aria-pressed="${active}" style="--count-color:${color}"` + disabled(p.disabled || p.readOnly || item.disabled);
          const track = scale ? `<span class="count-track" aria-hidden="true" style="--share:${item.count / total * 100}%"></span>` : "";
          return button(action, item.value, `<span class="count-label">${symbol}${esc(item.label)}</span><strong data-o-value>${count}</strong>${track}`, attrs);
        }).join("");
        return `<div class="segment" data-variant="counts"${group}${steps}>${cards}</div>`;
      }
      const buttons = items.map(item => {
        const pressed = String(value) === String(item.value);
        const symbol = item.icon && /^[a-z0-9-]+$/i.test(item.icon) ? icon(item.icon, 17) : "";
        const attrs = `aria-pressed="${pressed}"` + (symbol ? " " + name(item.label) : "") + disabled(p.disabled || item.disabled);
        return button(action, item.value, symbol || esc(item.label), attrs);
      }).join("");
      return `<div class="segment"${group}>${buttons}</div>`;
    }

    case "ui-filters": {
      const { search, select, chips = [], resetLabel = "重置" } = p;
      const field = (type, props) => props ? render(type, { enhanced:p.enhanced, ...props, disabled: p.disabled || props.disabled }) : "";
      const clear = chips.map(chip => button("clear", chip.value, esc(chip.label) + icon("x", 14),
        name(chip.ariaLabel ?? "移除" + chip.label + "筛选") + disabled(p.disabled || chip.disabled))).join("");
      const reset = resetLabel ? button("reset", 0, esc(resetLabel), disabled(p.disabled)) : "";
      return `<div class="order-filters">${field("ui-search", search)}${field("ui-select", select)}${clear}${reset}</div>`;
    }

    case "ui-status": {
      const tone = /^[012]$/.test(p.stage) ? " s" + p.stage : "";
      return `<span class="stage${tone}">${esc(p.label ?? "—")}</span>`;
    }

    case "ui-table": {
      if(!tableCanRead(p))return "";
      if(p.view && p.view!=="table") return workflow(p,{esc,button,render,attr,act,disabled,primary});
      const { rowKey = "id", label = "明细", empty = "暂无数据" } = p;
      const rows=(p.rows??[]).filter(tableCanRead),columns=(p.columns??[]).filter(tableCanRead);
      const external=p.sortMode==="external";
      const emptyButton=()=>p.readOnly?"":primary(p.emptyAction);
      if (!columns.length || (!rows.length && p.keepHeaders===false)) {
        return `<div class="no-orders"><h2>${esc(empty)}</h2>${emptyButton()}</div>`;
      }
      const css = cls => cls ? ` class="${esc(cls)}"` : "";
      const headers = columns.map(col => {
        const aria = col.ariaLabel ? ` aria-label="${esc(col.ariaLabel)}"` : "";
        const sortable=col.sortable && col.key!=null && !external;
        const active=(sortable || external && col.key!=null) && p.sort?.key===col.key;
        const order=active ? (p.sort.direction==="desc"?"descending":"ascending") : "none";
        const title=esc(col.label??"");
        return `<th${css(col.headerClass ?? col.className)}${aria}${sortable||active?attr("aria-sort",order):""}>${sortable?button("sort",col.key,title+(!active?"":order==="ascending"?" ↑":" ↓"),disabled(p.disabled||p.readOnly)):title}</th>`;
      }).join("");
      // Mixed string/number keys share the same DOM representation. Keep
      // ambiguous records visible but never open a different matching row.
      const counts=new Map();
      const keys=rows.map(row=>{
        const key=typeof rowKey==="function"?rowKey(row):row[rowKey];
        if(!Number.isFinite(key) && !(typeof key==="string" && key.trim()))return null;
        counts.set(String(key),(counts.get(String(key))||0)+1);
        return key;
      });
      const entries = p.brief ? rows.slice(0, 6) : rows;
      let group;
      const lines = entries.map((row, index) => {
        const key=keys[index],keyed=key!=null && counts.get(String(key))===1;
        const locked=p.disabled||row.disabled, readOnly=p.readOnly||row.readOnly;
        const valueOf=v=>typeof v==="function"?v(row,index):v;
        const next=p.groupBy!=null?(typeof p.groupBy==="function"?p.groupBy(row):row[p.groupBy]):null;
        const groupTitle=next!=null && (index===0||group!==next)
          ? `<tr class="orbit-group"><th colspan="${columns.length}">${esc(next)}</th></tr>` : "";
        group=next;
        const cells = columns.map(col => {
          // Only explicit *HTML callbacks can supply markup. Plain fields and
          // text formatters are always escaped, including the action column.
          let html;
          if (typeof col.renderHTML === "function") html = col.renderHTML(row, index, { esc, icon, render });
          else {
            const val=typeof col.text==="function"?col.text(row,index):row[col.key];
            const data=col.props ? valueOf(col.props) : val;
            if(col.kind==="status")html=render("ui-status",typeof data==="object" && data!=null?data:{label:data});
            else if(col.kind==="matrix")html=render("ui-matrix",{...data,editable:false});
            else if(col.kind==="actions")html=keyed?render("ui-actions",{...data,value:key,disabled:locked||data?.disabled,readOnly:readOnly||col.readOnly||data?.readOnly}):"";
            else if(col.kind==="entity")html=`<span class="orbit-entity">${col.pictureHTML?.(row,index,{esc})??""}<span>${esc(data?.name??val??"—")}${data?.description!=null?"<small>"+esc(data.description)+"</small>":""}</span></span>`;
            else if(col.kind==="amount" && typeof val==="number" && Number.isFinite(val))html=esc(val.toLocaleString(col.locale||"zh-CN",{...(col.currency?{style:"currency",currency:col.currency}:{}),...col.format}) + (col.unit?" "+col.unit:""));
            else html=esc(val??"—");
          }
          // An arbitrary column action or delegated host command is not a
          // read permission. Keep the typed row key on the select path.
          const opens=col.readOnly===true || (col.readOnly!==false && ["open","detail","view","select"].includes(col.action));
          if (keyed && col.action && col.kind!=="actions" && (!readOnly || opens)) {
            const attrs=readOnly?' data-row-select=""':act(col.act,row);
            html=button(col.action,key,html,attrs+disabled(locked || valueOf(col.disabled)));
          }
          const mobile=p.mobileLabels ? attr("data-label",col.mobileLabel??col.label??col.ariaLabel??"")+(col.mobileSpan==="full"?attr("data-span","full"):"") : "";
          return `<td${css(col.className)}${mobile}>${html ?? ""}</td>`;
        }).join("");
        const attrs=keyed ? attr("data-id",key)+(!locked && !readOnly?act(p.rowAct,row):"") : "";
        return `${groupTitle}<tr${attrs}>${cells}</tr>`;
      }).join("");
      const noRows=`<tr><td class="no-orders" colspan="${columns.length}">${esc(empty)}${emptyButton()}</td></tr>`;
      // Reflow only a fully labelled, non-sortable table. Column actions
      // must remain available when the header is needed for sorting.
      const adaptive=p.mobileLayout==="adaptive";
      const reflow=(adaptive || p.mobileLayout==="records") && p.mobileLabels &&
        (external || !p.sort && !columns.some(c=>c.sortable)) &&
        columns.every(c=>String(c.mobileLabel??c.label??c.ariaLabel??"").trim());
      const layout=reflow?' data-mobile="records"'+(adaptive?' data-adaptive':""):'';
      return `<table${layout} aria-label="${esc(label)}"><thead><tr>${headers}</tr></thead><tbody>${lines||noRows}</tbody></table>`;
    }

    case "ui-detail": {
      if(!visible(p))return "";
      const { item, titleStatus, fields = [], title, note } = p;
      const status = props => visible(props) ? render("ui-status", props) : "";
      const portable = p.matrices || p.history || p.hideHeading || item?.act || item?.action;
      const content = [];
      if (title != null || item || fields.length || note || p.bodyHTML || p.primary || p.related || p.actions || p.matrix || portable) {
        const badge = titleStatus ? " " + status(titleStatus) : "";
        const close = p.hideClose?"":button("close", 0, icon("x", 18), name("关闭")+act(p.closeAct));
        if (!(p.embedded && p.hideHeading)) content.push(`<div class="headline"><h2 id="${esc(p._orbitPrefix??"")}receipt-title">${esc(title ?? "详情")}${badge}</h2>${close}</div>`);
        if (visible(item)) {
          const picture = typeof item.pictureHTML === "function" ? item.pictureHTML() : "";
          const description = item.description ? `<small>${esc(item.description)}</small>` : "";
          const text=esc(item.name ?? "");
          if(item.act||item.action)content.push(button(item.action||"open",item.value??p.value??"",
            `${picture}<span class="orbit-item-copy"><b>${text}</b>${description}</span>${status(item.status)}`,
            'class="order-item" data-navigation=""'+act(item.act,item)+disabled(p.disabled||p.busy||item.disabled)));
          else content.push(`<div class="order-item">${picture}<div><b>${text}</b>${description}</div>${status(item.status)}</div>`);
        }
        if (fields.length) {
          const pairs = fields.filter(visible).map(field=>{
            const [key,value]=Array.isArray(field)?field:[field.label,field.value];
            return `<div><dt>${esc(key)}</dt><dd>${esc(value ?? "—")}</dd></div>`;
          });
          if(pairs.length)content.push(`<dl>${pairs.join("")}</dl>`);
        }
        if (visible(p.matrix)) content.push(render("ui-matrix",{...p.matrix,readOnly:p.readOnly||p.matrix.readOnly}));
        const group=(label,html)=>html && label ? `<div class="orbit-record-group"><h3>${esc(label)}</h3>${html}</div>`:html;
        for(const matrix of (p.matrices||[]).filter(visible)){
          const dimensions=(matrix.dimensions||[]).filter(visible);
          if(dimensions.length)content.push(group(matrix.label,render("ui-matrix",{...matrix,dimensions,readOnly:true})));
        }
        const related=p.related?.length?render("ui-actions",{region:p.relatedRegion,label:p.relatedLabel||"关联记录",
          actions:p.related.filter(visible).map(a=>({...a,type:"button",action:"related",readOnly:true})),readOnly:true,disabled:p.disabled,busy:p.busy}):"";
        if(!portable)content.push(related);
        if (typeof p.bodyHTML === "function") content.push(p.bodyHTML());
        if (note) content.push(`<p>${esc(note)}</p>`);
        if (p.actions?.length) content.push(render("ui-actions",{region:p.actionsRegion,actions:p.actions,readOnly:p.readOnly,busy:p.busy,disabled:p.disabled,value:p.value}));
        else if (!p.readOnly) content.push(primary(p.primary));
        if(p.receipt!=null) content.push(`<p role="status">${esc(p.receipt)}</p>`);
        if(portable)content.push(group(p.relatedLabel,related||(p.relatedEmpty?`<small>${esc(p.relatedEmpty)}</small>`:"")));
        const history=(p.history||[]).filter(visible).map(row=>`<li><time>${esc(row.time??"")}</time><span>${esc(row.label??"")}</span></li>`).join("");
        if(history)content.push(group(p.historyLabel||"历史记录",`<ol class="orbit-history">${history}</ol>`));
      }
      const inner = content.join("");
      if(p.embedded) return `<section class="orbit-detail"${attr("data-record",p.value)}${portable?' data-portable=""':""}>${inner}</section>`;
      return p.inner ? inner : `<dialog ${p._orbitPrefix?'data-orbit-part="receipt"':'id="receipt"'} aria-labelledby="${esc(p._orbitPrefix??"")}receipt-title">${inner}</dialog>`;
    }

    case "ui-feedback":
      return `<div ${p._orbitPrefix?'data-orbit-part="feedback"':'id="feedback"'} role="status">${esc(p.text ?? "")}</div>`;

    default:
      throw new RangeError("未知控件 " + id);
  }
}

// These are alternate views of a keyed collection. They share the same nested
// controls, permissions and events as table cells, without inventing new IDs.
function workflow(p,{esc,button,render,attr,act,disabled,primary}) {
  const {view,rows=[],rowKey="id",label="记录",empty="暂无数据"}=p;
  if(!["gallery","queue","picking","timeline"].includes(view))
    throw new RangeError("不支持的集合视图 "+view);
  const keys=new Set();
  const compact=p.layout==="compact" || p.density==="compact";
  const entries=rows.map((r,i)=>{
    if(!tableCanRead(r))return "";
    const key=typeof rowKey==="function"?rowKey(r):r[rowKey];
    if(key==null || key==="" || keys.has(String(key))) throw new TypeError("每条记录需要唯一且稳定的行键");
    keys.add(String(key));
    const locked=p.disabled || r.disabled;
    const readOnly=p.readOnly || r.readOnly;
    const picture=(r.pictureHTML??p.pictureHTML)?.(r,i,{esc});
    if(view==="gallery" && !picture)throw new TypeError("图片目录需要 pictureHTML");
    if(view==="timeline" && (r.time==null || r.time===""))throw new TypeError("事件需要 time");
    if(view==="picking" && !r.dimensions?.length)throw new TypeError("需求核对需要 dimensions");
    const status=r.status==null?"":render("ui-status",{region:r.statusRegion??p.statusRegion,
      ...(typeof r.status==="object"?r.status:{label:r.status})});
    const actions=render("ui-actions",{actions:r.actions,region:r.actionsRegion??p.actionsRegion,
      value:key,readOnly,busy:p.busy||r.busy,disabled:locked});
    if(view==="queue" && !status && !actions)return "";
    const matrix=r.dimensions?.length?render("ui-matrix",{dimensions:r.dimensions,unit:r.unit??p.unit,
      label:r.matrixLabel??p.matrixLabel,compare:view==="picking",region:r.matrixRegion??p.matrixRegion}):"";
    const fields=(r.fields||[]).map(([key,value])=>
      `<div><dt>${esc(key)}</dt><dd>${esc(value??"—")}</dd></div>`).join("");
    const title=esc(r.title??r.name??key);
    const go=p.rowAct || p.rowAction ? button(p.rowAction||"open",key,title,
      'class="orbit-open"'+act(p.rowAct,r)+disabled(locked)+(readOnly?' data-navigation=""':"")):title;
    const time=r.time==null?"":`<time>${esc(r.time)}</time>`;
    const media=picture?`<span class="orbit-picture">${picture}</span>`:"";
    const details=r.description==null?"":`<small>${esc(r.description)}</small>`;
    return `<div class="orbit-record" role="listitem" data-id="${esc(key)}">
      ${time}<div class="orbit-identity">${media}<div><b>${go}</b>${details}</div>${status}</div>
      ${fields?"<dl>"+fields+"</dl>":""}${matrix}${actions}</div>`;
  }).join("");
  const fallback=`<div class="no-orders" role="status">${esc(empty)}${p.readOnly?"":primary(p.emptyAction)}</div>`;
  const gallery=view==="gallery" && p.galleryLayout==="balanced" ? ' data-gallery="balanced"' : "";
  return `<div class="orbit-workflow" data-view="${view}" data-layout="${compact?"compact":"auto"}"${gallery}${entries?attr("role","list")+attr("aria-label",label):""}>${entries||fallback}</div>`;
}
// Storefront originals. The host supplies icons, escaping and the delegated button contract.
const number = n => n.toLocaleString("zh-CN");
const cash = n => "¥" + n.toLocaleString("zh-CN", {
  minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
  maximumFractionDigits: 2,
});
const valid = n => Number.isFinite(n) && n >= 0;
const pressed = on => `aria-pressed="${!!on}"`;
const keyed = item => item?.id != null && item.id !== "";
const priorColor = "var(--compare, var(--lilac, #b0a1ff))";
const seriesColors = ["var(--accent)", priorColor, "var(--chart-3, var(--orange))"];
// The same validated colour is used for a segment and its legend key.
function colorToken(value) {
  if (typeof value === "string" &&
      /^(?:#[a-f\d]{3,8}|[a-z]+|var\(--[\w-]+\)|(?:rgba?|hsla?)\([\d.,% /+-]+\))$/i.test(value))
    return value;
}
const tone = (value, i) => colorToken(value) ?? seriesColors[i] ?? `var(--chart-${i+1}, hsl(${i*137.5} 62% 56%))`;
const empty = (p, esc) => `<p role="status">${esc(p.emptyLabel ?? "暂无数据")}</p>`;
const more = (label, view, {button, esc, icon}) =>
  label ? button("view", view, esc(label) + " " + icon("arrow-up-right", 16)) : "";

let serial = 0;
// Only a committed selection owns this readout. Keep it separate from the
// hover tooltip, and never substitute the range total for an absent reading.
function selectedPoint(p, i, esc) {
  if(i < 0) return "";
  const m = p.metrics[p.index] ?? p.metrics[0], day = p.days[i];
  const amount = v => valid(v) ? esc((m.format || number)(v)) : "—";
  const pair = (label, value) => `<span>${esc(label)} <strong>${amount(value)}</strong></span>`;
  const compare = p.compare !== false && m.previous?.length === p.days.length && m.previous.some(valid);
  return pair(day.label, m.values?.[i]) +
    (compare ? pair(day.previousLabel || p.labels?.previous || "上期", m.previous[i]) : "");
}
function chart(p, ui) {
  const {esc, icon, button} = ui;
  const {days = [], metrics = [], bars = false, labels = {}, title = "销售趋势"} = p;
  const index = metrics[p.index] ? Number(p.index) : 0;
  const metric = metrics[index];
  const n = days.length;
  const heading = p.showTitle === false ? "" :
    `<div class="headline trend-title"><h2>${esc(title)}</h2>${more(p.moreLabel, 2, ui)}</div>`;
  const overrides = ["accent", "compare"].map((key, i) => {
    const value = colorToken(p.colors?.[i]);
    return value && value !== `var(--${key})` ? `--${key}:${value}` : "";
  }).filter(Boolean);
  const colors = overrides.length ? ` style="${overrides.join(";")}"` : "";
  const start = selection => `<section class="panel trend" aria-label="${esc(title)}"${colors}${selection}>${heading}`;
  if (!metric || !n || !days.every(keyed)) return start("") + empty(p, esc) + "</section>";
  const keys = days.map(d => String(d.id));
  if (new Set(keys).size !== n) throw TypeError("趋势时间点需要唯一且稳定的键");

  const sample = value => valid(value) ? value : null;
  const now = days.map((_, i) => sample(metric.values?.[i]));
  const before = days.map((_, i) => sample(metric.previous?.[i]));
  const hasPrevious = m => m.previous?.length === n && m.previous.some(valid);
  const comparable = hasPrevious(metric);
  const compare = comparable && p.compare !== false;
  const format = (m, v) => valid(v) ? (m.format || number)(v) : "—";
  const indicators = metrics.map((m, i) => {
    const pct = m.delta;
    let change = "";
    if (p.compare !== false && hasPrevious(m) && Number.isFinite(pct)) {
      // The sign describes the movement. Only the metric owner knows if it is desirable.
      const effect = m.direction === "lower" ? -pct : m.direction === "neutral" ? 0 : pct;
      const tone = effect === 0 ? "neutral" : effect < 0 ? "neg" : "pos";
      const arrow = pct === 0 ? "" : icon(pct < 0 ? "trend-down" : "trend-up", 15, "bold");
      const direction = pct === 0 ? "持平" : pct < 0 ? "下降" : "上升";
      const text = Math.abs(pct).toFixed(1) + "%";
      change = `<em class="${tone}" aria-label="${direction} ${text}">${arrow}${text}</em>`;
    }
    const summary = typeof m.value === "string" ? m.value : format(m, m.value);
    if (metrics.length === 1) return `<span>${esc(m.title)}</span><strong>${esc(summary)}</strong>${change}`;
    return button("metric", i, `<span>${esc(m.title)}${change}</span><strong>${esc(summary)}</strong>`, pressed(index === i));
  }).join("");
  // The source app uses three columns. Standalone charts size by their own
  // container and can reflow a four-indicator series to two balanced rows.
  const columns = ` style="--measure-count:${metrics.length > 4 ? (metrics.length % 3 === 0 ? 3 : 2) : metrics.length}"`;
  const own = ["top","bottom"].includes(p.selectedReadout);
  const measures = metrics.length === 1 && (own || p.selectedReadout === "host") ? "" :
    `<div class="measures"${metrics.length === 1 ? " data-single" : columns}>${indicators}</div>`;
  if (!now.some(valid)) return start("") + measures + empty(p, esc) + "</section>";
  // An omitted key retains the original last-day readout. Null means the whole
  // range. Never substitute another day for a key lost during filtering.
  const selected = p.selectedId === undefined ? n - 1 : p.selectedId === null ? -1 : keys.indexOf(String(p.selectedId));
  const selection = selected < 0 ? "" : ` data-o-selected-id="${esc(keys[selected])}"`;
  const summary = own ? `<output class="selected-point" data-side="${p.selectedReadout}" aria-live="polite">${selectedPoint(p, selected, esc)}</output>` : "";

  // Keep zero days on the baseline. Break both the line and its area at missing readings.
  const peak = Math.max(...now, ...(compare ? before : []));
  const factor = Math.max(1, Math.pow(10, Math.floor(Math.log10(peak / 4))));
  const step = Math.ceil(peak / 4 / factor) * factor || 1;
  const X = i => ((i + 0.5) * 1000) / n;
  const Y = y => 200 - (y / step) * 50;
  const path = (list, fill = false) => list.map((y, i) => {
    if (y === null) return "";
    const cmd = list[i - 1] == null
      ? fill ? `M${X(i)},200 L` : "M"
      : p.curve === "linear" ? "L" : `C${X(i - 0.55)},${Y(list[i - 1])} ${X(i - 0.45)},${Y(y)} `;
    return cmd + X(i) + "," + Y(y) + (fill && list[i + 1] == null ? ` L${X(i)},200Z` : "");
  }).join(" ");
  const glow = p.id != null && /^[\w-]+$/.test(p.id) ? "orbit-glow-" + p.id : "orbit-glow" + ++serial;
  const lines = bars
    ? now.map((v, i) => v === null ? "" :
        `<rect x="${X(i) - 300 / n}" y="${Y(v)}" width="${600 / n}" height="${200 - Y(v)}" rx="3" fill="var(--accent)"/>`).join("")
    : (p.area === false ? "" : `<linearGradient id="${glow}" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".32"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient>
       <path d="${path(now, true)}" fill="url(#${glow})"/>`) + `<path d="${path(now)}" stroke="var(--accent)" stroke-width="2.6" vector-effect="non-scaling-stroke"/>`;
  const prior = compare
    ? `<path d="${path(before)}" stroke="${priorColor}" stroke-dasharray="5 5" stroke-width="2" vector-effect="non-scaling-stroke"/>`
    : "";
  const ticks = Array.from({length: 5}, (_, i) =>
    `<div style="top:${i * 25}%"><span>${number((4 - i) * step)}</span></div>`).join("");
  const points = now.map((v, i) => {
    const day = days[i];
    const label = esc(day.label);
    const value = esc(format(metric, v));
    const prevLabel = esc(day.previousLabel ?? "");
    const prev = compare ? esc(format(metric, before[i])) : "";
    const detail = label + " " + value + (compare ? `，${esc(labels.previous ?? "上期")} ${prevLabel} ${prev}` : "");
    const tip = `<span class="day-tip"><b><time>${label}</time> ${value}</b>${compare ? `<span><time>${prevLabel}</time> ${prev}</span>` : ""}</span>`;
    return button("day", day.id, (v === null ? "" : `<i style="top:${Y(v) / 2}%"></i>`) + tip,
      `aria-label="${detail}，${esc(labels.point ?? "查看当日订单")}" tabindex="${i === (selected < 0 ? n - 1 : selected) ? 0 : -1}"${i === selected ? ' aria-current="true"' : ""}`);
  }).join("");
  const datelines = days.map((d, i) =>
    (i % Math.max(1, Math.floor(n / 6)) === 0 && i < n - 1 - Math.floor(n / 12)) || i === n - 1
      ? `<span style="left:${X(i) / 10}%">${esc(d.label)}</span>` : "").join("");
  const toolbar = p.showToolbar !== false;
  const current = p.showLegend === false ? "" : `<span class="series">${esc(labels.current ?? "本期")}</span>`;
  const previous = !comparable ? "" : toolbar
    ? button("compare", 0, esc(labels.compare ?? "对比上期"), `class="series" ${pressed(compare)}`)
    : compare && current ? `<span class="series prior">${esc(labels.previous ?? "上期")}</span>` : "";
  const modes = !toolbar ? "" : ui.render("ui-segment", {
    action: "bars", label: labels.mode ?? "图表类型", value: bars ? 1 : 0, region: "chart-mode",
    items: [
      {value: 0, label: labels.line ?? "折线图", icon: "chart-line-up"},
      {value: 1, label: labels.bars ?? "柱状图", icon: "chart-bar"},
    ],
  });
  const plotLabel = labels.plot ?? `${metric.plotTitle ?? metric.title}趋势，方向键切换日期，回车查看订单`;
  const mix = typeof p.contribution === "function" ? p.contribution() : "";
  const tools = current + previous + modes;
  return `${start(selection)}${measures}${p.selectedReadout === "top" ? summary : ""}
    ${tools ? `<div class="plot-head">${tools}</div>` : ""}
    <div class="plot" role="group" aria-label="${esc(plotLabel)}">
      <div class="ticks">${ticks}</div>
      <svg aria-hidden="true" viewBox="0 0 1000 200" fill="none" preserveAspectRatio="none">${lines}${prior}</svg>
      <div class="datelines">${datelines}</div><div class="points">${points}</div>
    </div>
    ${p.selectedReadout === "bottom" ? summary : ""}${mix ? `<div class="contribution">${mix}</div>` : ""}
  </section>`;
}

function donut(p, {esc, button, icon}) {
  const {title = "渠道销售额", items = [], format = cash} = p;
  const active = items.map((item, i) => ({...item, color: tone(item.color, i)}))
    .filter(item => keyed(item) && valid(item.value) && item.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = active.reduce((sum, item) => sum + item.value, 0);
  const count = esc(p.countLabel ?? active.length + " 个渠道");
  const header = `<section class="panel split"><div class="headline"><h2>${esc(title)}</h2><span>${count}</span></div>`;
  if (!total) return header + empty(p, esc) + "</section>";
  let start = 0;
  const arcs = active.map(item => {
    const pct = item.value / total * 100;
    item.percent = pct.toFixed(1) + "%";
    const gap = active.length === 1 ? 0 : Math.min(1.2, pct / 2);
    const line = `<circle cx="100" cy="100" r="83" pathLength="100" stroke="${item.color}" stroke-width="22"
      stroke-dasharray="${pct - gap} 100" stroke-dashoffset="${-start}" />`;
    start += pct;
    return line;
  }).join("");
  const rows = active.map(item => button("channel", item.id,
    `<i style="background:${item.color}"></i>${esc(item.label)}<span>${item.percent}</span><b>${esc(format(item.value))}</b>${icon("caret-right", 14)}`)).join("");
  return `${header}
    <div class="breakdown">
      <div class="donut">
        <svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><g transform="rotate(-90 100 100)">${arcs}</g></svg>
        <span>${esc(active[0].label)}<b>${active[0].percent}</b></span>
      </div>
      <div class="by-channel">${rows}</div>
    </div></section>`;
}

function progress(p, {esc}) {
  const {used, total, label = "已完成", unit = "单", precision = 1} = p;
  const pct = valid(used) && valid(total) && total > 0 ? (100 * used) / total : null;
  const details = [label, valid(used) ? used : "—", "/", valid(total) ? total : "—", unit]
    .filter(s => s !== "").join(" ");
  const display = pct === null ? "—" : pct.toFixed(Math.max(0, Math.min(20, precision))) + "%";
  const readout = `<div class="completion"><strong>${display}</strong><span>${esc(details)}</span></div>`;
  if (pct === null) return readout;
  const share = Math.min(100, pct);
  return readout + `<div class="meter" role="progressbar" aria-label="${esc(label)}" aria-valuenow="${share}" aria-valuetext="${esc(details)}" style="--share:${share}%"></div>`;
}

function ranking(p, ui) {
  const {esc, icon, button} = ui;
  const {items = [], channels = [], colors = [], format = cash, compact, labels = {}} = p;
  const full = !compact && p.full !== false;
  const sort = p.sort === 1 ? 1 : 0;
  // A single measure owns its order, readout and denominator. The original
  // switchable commerce view keeps its two readings and labelled revenue mix.
  const metric = p.metric ?? (sort && (!full || !items.some(x=>valid(x?.amount)))
    ? {field:"qty",label:labels.qty ?? "销量",unit:labels.qtyUnit ?? "件"} : null);
  if (metric !== null && (typeof metric.field !== "string" || !metric.field.trim() ||
      typeof metric.label !== "string" || !metric.label.trim())) throw TypeError("排行指标需要字段和名称");
  const title = p.title ?? (metric ? metric.label + "排行" : full ? "商品排行" : "热销商品");
  const field = metric?.field ?? (sort ? "qty" : "amount");
  const measure = row => Object.hasOwn(row,field) && valid(row[field]) ? row[field] : null;
  const ranked = items.filter(keyed).sort((a, b) => (measure(b) ?? -1) - (measure(a) ?? -1));
  const panel = (compact ? "shelf panel" : "panel ranking" + (full ? " catalog" : "")) + (metric ? " measure-rank" : "");
  const start = `<section class="${panel}" aria-label="${esc(title)}">`;
  const heading = (guide = "", actions = "") => {
    const name = p.showTitle === false ? "" : `<h2>${esc(title)}${guide}</h2>`;
    return name || actions ? `<div class="headline">${name}${actions}</div>` : "";
  };
  if (!ranked.length) return start + heading() + empty(p, esc) + "</section>";
  const read = metric ? measure : item => item.amount;
  const sum = ranked.reduce((n, item) => n + (valid(read(item)) ? read(item) : 0), 0);
  const total = metric ? (metric.total === undefined ? sum : metric.total) : (p.total === undefined ? sum : p.total);
  // Don't infer a denominator from a partial/unknown series or from a rate.
  const showShare = p.showShare !== false && (!metric || (metric.additive !== false &&
    valid(total) && total > 0 && total + Math.abs(total) * 1e-12 >= sum &&
    (metric.total !== undefined || ranked.every(item=>valid(measure(item))))));
  const guide = full && labels.guide !== "" && (!metric || labels.guide) ? `<small class="rank-guide">${esc(labels.guide ?? "选择商品查看订单")}</small>` : "";
  const actions = !full ? more(p.moreLabel ?? (metric ? "" : "全部商品"), 1, ui) : metric || p.showSort === false ? "" : ui.render("ui-segment", {
    action: "sort", label: labels.sort ?? "商品排序", value: sort, region: "sort",
    items: [{value: 0, label: labels.amount ?? "销售额"}, {value: 1, label: labels.qty ?? "销量"}],
  });
  const header = start + heading(guide, actions);
  const mix = !metric && full && showShare && channels.length > 0 && ranked.every(item =>
    item.series?.length === channels.length && item.series.every(valid));
  const channelColors = channels.map((_, i) => tone(colors[i], i));
  const shareLabel = esc(metric ? metric.label+"占比" : labels.share ?? "销售额占比");
  const byChannel = series => {
    const peak = Math.max(...series);
    const best = peak ? `${esc(channels[series.indexOf(peak)])} ${esc(labels.top ?? "贡献最高")} · ${esc(format(peak))}`
      : esc(labels.noSales ?? "暂无销售");
    const segments = series.map((v, i) => v ? `<i style="background:${channelColors[i]};flex:${v}"></i>` : "").join("");
    return `<span class="channel-share"><span class="strip">${segments}</span><small>${best}</small></span>`;
  };
  const entries = ranked.map((item, i) => {
    const {id, qty, price, orders} = item;
    const primary = read(item);
    const sku = esc(item.sku ?? item.label);
    const label = esc(item.sku ? item.label ?? "" : "");
    const art = typeof p.picture === "function" ? p.picture(id) : "";
    const ordinal = String(i + 1).padStart(2, "0");
    const value = !valid(primary) ? "—" : metric
      ? esc((metric.format ?? number)(primary)) + (metric.unit ? " "+esc(metric.unit) : "")
      : esc(format(primary));
    const units = !metric && valid(qty) ? `${qty} ${esc(labels.qtyUnit ?? "件")}` : "";
    const follow = !!(p.followSort && sort && !metric && full);
    const quantity = follow ? `<small>${value}</small>` : units ? `<small>${units}</small>` : "";
    const share = showShare && valid(primary) && valid(total) && total > 0 ? 100 * (primary / total) : null;
    const width = Math.min(100, share ?? 0);
    const ratio = share === null ? "—" : share.toFixed(1) + "%";
    if (compact) {
      const name = [sku, label, value, units, showShare && `${shareLabel} ${ratio}`, esc(labels.open ?? (metric ? "查看明细" : "查看订单"))].filter(Boolean).join(" · ");
      const track = showShare ? `<span class="sku-track" aria-hidden="true"><i style="width:${width}%"></i></span>` : "";
      return button("product", id,
        `<span class="sku-top">${art}<span><b>${sku}</b><small>${label}</small></span>
          <span class="rank">${ordinal}</span></span>
         <span class="sku-stat"><strong>${value}</strong>${quantity}${metric && showShare ? `<small>${shareLabel} ${ratio}</small>` : ""}</span>${track}`,
        `aria-label="${name}" title="${name}"`);
    }
    const color = full && item.color ? `<span> · ${esc(item.color)}</span>` : "";
    const unit = !metric && full && valid(price) ? `<span class="unit">${esc(labels.price ?? "单价")} ${esc(format(price))}</span>` : "";
    const strip = !full || !showShare ? "" : mix ? byChannel(item.series) :
      `<span class="product-share"><span class="strip"><i style="width:${width}%;background:var(--accent)"></i></span>
         <small>${shareLabel} ${ratio}</small></span>`;
    const count = !metric && full && valid(orders) ? `<span class="units">${orders} ${esc(labels.orderUnit ?? "单")}</span>` : "";
    return button("product", id,
      `<span class="ordinal">${ordinal}</span>${art}
        <span class="pname"><b>${sku}</b><small>${label}${color}</small></span>
        ${unit}${strip}${count}
        <span class="pvalue"><b>${follow ? units || "—" : value}</b>${quantity}</span>${full ? icon("caret-right", 16) : ""}`,
      `title="${esc(labels.open ?? (metric ? "查看明细" : "查看该商品的订单"))}"`);
  }).join("");
  const legend = mix ? `<div class="legend">${channels.map((c, i) =>
    `<span><i style="background:${channelColors[i]}"></i>${esc(c)}</span>`).join("")}</div>` : "";
  return `${header}<div class="${compact ? "shelf-row" : "ranked"}">${entries}</div>${legend}</section>`;
}

export function plot(id, props = {}, ui) {
  switch (id) {
    case "ui-trend": return chart(props, ui);
    case "ui-donut": return donut(props, ui);
    case "ui-progress": return progress(props, ui);
    case "ui-ranking": return ranking(props, ui);
    default: throw new RangeError("Unknown plot " + id);
  }
}
// Progressive enhancement. The named input/select stays the source of truth.
// Portalling into body would detach both the form owner and the scoped theme.
const businessEditors = (() => {
    const seq = (len, fn) => Array.from({ length: len }, (_, i) => fn(i)).join("");
  const pad = (n) => String(n).padStart(2, "0");
  const dayName = [..."一二三四五六日"];
  const dayMs = 86400000;
  const iso = day => new Date(day * dayMs).toISOString().slice(0, 10);
  function dayOf(value) {
    const ms = typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value)
      ? Date.parse(value + "T00:00:00Z") : NaN;
    return Number.isFinite(ms) && iso(ms/dayMs) === value ? ms/dayMs : null;
  }
  const dayText = day => iso(day).slice(5).replace("-", "/");
  const monthOf = day => iso(day).slice(0, 7);
  function monthGrid(day,min,max) {
    const month = monthOf(day), first = dayOf(month + "-01");
    const weekday = (new Date(first * dayMs).getUTCDay() + 6) % 7;
    const count = new Date((first+31) * dayMs);
    count.setUTCDate(0);
    return dayName.map(w=>`<small>${w}</small>`).join("") + seq(weekday,()=>"<span></span>")
      + seq(count.getUTCDate(),i=>`<button type="button" data-ck-day="${i+1}" aria-label="${Number(month.slice(5))} 月 ${i+1} 日" ${first+i<min||first+i>max?"disabled":""}>${i+1}</button>`);
  }

  const attached = new WeakMap();
  let serial = 0;
  const glyph = path => '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  const calendar = glyph("M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1");
  const clock = glyph("M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2");
  const down = glyph("m6 9 6 6 6-6");
  const focus = el => el?.focus({preventScroll:true});
  const locked = el => el.matches(":disabled") || el.readOnly;
  const today = () => {
    const now = new Date();
    return dayOf([now.getFullYear(),pad(now.getMonth()+1),pad(now.getDate())].join("-"));
  };

  // Share native validation, including date steps based on min or defaultValue.
  function probeFor(field) {
    const probe=field.cloneNode(false);
    probe.removeAttribute("name");
    probe.removeAttribute("form");
    return value => {
      probe.value=value;
      return !!probe.value && probe.validity.valid;
    };
  }
  function datePicker(panel, field, apply, place) {
    const time=field.type!=="date", date=field.type!=="time";
    const valid=probeFor(field);
    const selected=dayOf(field.value.slice(0,10));
    const min=dayOf(field.min.slice(0,10))??dayOf("0001-01-01");
    const max=dayOf(field.max.slice(0,10))??dayOf("9999-12-31");
    const clamp=n=>Math.max(min,Math.min(max,n));
    let day=clamp(selected??today()), view=day;
    const header='<div class="oe-month"><button type="button" aria-label="上个月">'+glyph('m15 6-6 6 6 6')+'</button><b aria-live="polite"></b><button type="button" aria-label="下个月">'+glyph("m9 6 6 6-6 6")+'</button></div><div class="oe-grid"></div>';
    const parts=(field.value||field.min||"00:00").split("T").pop().split(":");
    const seconds=parts.length>2 || Number(field.step||60)%60!==0;
    const inputs=()=>'<div class="oe-time">'+["时","分","秒"].slice(0,seconds?3:2).map((unit,i)=>
      '<input aria-label="'+unit+'" type="text" inputmode="numeric" maxlength="2" autocomplete="off" value="'+pad(parseInt(parts[i]||0,10))+'">').join("<span>:</span>")+'</div>';
    panel.innerHTML=(date?header:"")+(time?inputs():"")+
      '<div class="oe-bottom">'+(!field.required?'<button type="button" class="oe-clear">清空</button>':"<span></span>")+
      (date?'<button type="button" class="oe-today">今天</button>':"")+
      (time?'<button type="button" class="oe-apply">确定</button>':"")+'</div>';
    const find=selector=>panel.querySelector(selector);
    const controls=[...panel.querySelectorAll("input")];
    const stamp=()=>controls.map(input=>pad(input.value)).join(":");
    const value=()=> date ? iso(day)+(time?"T"+stamp():"") : stamp();
    const refresh=()=>{
      if (time) find(".oe-apply").disabled=controls.some(t=>!/^\d{1,2}$/.test(t.value)) || !valid(value());
    };
    for (const c of controls) {
      c.onfocus=()=>c.select();
      c.oninput=refresh;
      c.onblur=()=>{if(c.value)c.value=pad(c.value);refresh()};
      c.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();find(".oe-apply").click()}};
    }
    const choose=n=>{
      day=n;
      if(!time)apply(value());
      else {draw();focus(controls[0])}
    };
    if(time)find(".oe-apply").onclick=()=>{if(valid(value()))apply(value())};
    if(find(".oe-clear"))find(".oe-clear").onclick=()=>apply("");
    const permitted=n=>n>=min&&n<=max&&(time||valid(iso(n)));
    function draw(target) {
      const first=dayOf(monthOf(view)+"-01");
      const head=find(".oe-month");
      head.querySelector("b").textContent=monthOf(view).replace("-"," 年 ")+" 月";
      const grid=find(".oe-grid");
      grid.innerHTML=monthGrid(view,min,max);
      const cells=Array.from(grid.querySelectorAll("[data-ck-day]"));
      const last=first+cells.length-1;
      const prev=head.firstElementChild, next=head.lastElementChild;
      prev.disabled=first<=min;
      next.disabled=last>=max;
      prev.onclick=()=>{view=first-1;draw()};
      next.onclick=()=>{view=last+1;draw()};
      cells.forEach((cell,i)=>{
        const n=first+i;
        cell.disabled=!permitted(n);
        cell.tabIndex=-1;
        cell.dataset.date=iso(n);
        cell.setAttribute("aria-pressed",String(n===day && (time||selected!=null)));
        if(n===today())cell.setAttribute("aria-current","date");
        cell.onclick=()=>choose(n);
        cell.onkeydown=e=>{
          const weekday=(new Date(n*dayMs).getUTCDay()+6)%7;
          const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-weekday,End:6-weekday,PageUp:first-1-n,PageDown:last+1-n}[e.key];
          if(delta==null)return;
          e.preventDefault();
          let to=clamp(n+delta);
          // A valid step may skip days. Stop at boundaries, even with bad input.
          for(let i=0;i<367&&!permitted(to);i++) {
            to+=Math.sign(delta)||1;
            if(to<min||to>max)return;
          }
          if(!permitted(to))return;
          if(to<first || to>last){view=to;draw(to)}
          else {cell.tabIndex=-1;cells[to-first].tabIndex=0;focus(cells[to-first])}
        };
      });
      const active=cells[(target??day)-first];
      const current=active&&!active.disabled?active:cells.find(b=>!b.disabled);
      if(current)current.tabIndex=0;
      refresh();place();
      // A month change can disable the focused navigation button. Chromium
      // then moves focus to body and Escape would cancel the enclosing form.
      if(target!=null || !panel.matches(":focus-within"))
        focus(current??(!next.disabled?next:!prev.disabled?prev:panel));
    }
    if (date) {
      find(".oe-today").disabled=!permitted(today());
      find(".oe-today").onclick=()=>{view=today();choose(view)};
      draw(day);
    } else {refresh();place();focus(controls[0])}
  }

  function optionBody(box, option) {
    const picture=box.querySelectorAll("template")[option.index];
    return picture?.content.cloneNode(true)??box.ownerDocument.createTextNode(option.label);
  }
  function optionsPicker(box,panel,field,apply,place) {
    const search=box.hasAttribute("data-search");
    panel.classList.add("oe-options");
    panel.innerHTML=(search?'<input type="search" autocomplete="off" aria-label="搜索选项" placeholder="搜索选项">':"")+
      '<div role="listbox"></div>';
    const query=panel.querySelector("input"),list=panel.lastElementChild;
    list.setAttribute("aria-label",field.getAttribute("aria-label"));
    if(field.multiple)list.setAttribute("aria-multiselectable","true");
    let enabled=[];
    function move(button) {
      if(!button)return;
      enabled.forEach(b=>b.tabIndex=b===button?0:-1);
      focus(button);
      const rect=panel.getBoundingClientRect(), target=button.getBoundingClientRect(), top=rect.top+(query?.offsetHeight||0)+7;
      if(target.top<top)panel.scrollTop+=target.top-top;
      else if(target.bottom>rect.bottom-6)panel.scrollTop+=target.bottom-rect.bottom+6;
    }
    function draw() {
      list.replaceChildren();
      const term=query?.value.trim().toLocaleLowerCase()||"";
      for(const o of field.options) {
        const button=box.ownerDocument.createElement("button");
        button.type="button";
        button.append(optionBody(box,o));
        if(term&&!button.textContent.toLocaleLowerCase().includes(term))continue;
        button.setAttribute("role","option");
        button.setAttribute("aria-selected",String(o.selected));
        button.disabled=o.disabled;
        button.onclick=()=>{
          if(locked(field)||o.disabled)return;
          if(field.multiple){
            o.selected=!o.selected;
            button.setAttribute("aria-selected",String(o.selected));
            apply(null,true);
          }else apply(o.value);
        };
        list.append(button);
      }
      if(!list.children.length)list.innerHTML='<div role="status">没有匹配项</div>';
      enabled=Array.from(list.querySelectorAll("button:enabled"));
      const target=enabled.find(b=>b.getAttribute("aria-selected")==="true")||enabled[0];
      enabled.forEach(b=>b.tabIndex=b===target?0:-1);
      place();
      if(!search)move(target);
    }
    panel.onkeydown=e=>{
      if(e.isComposing)return;
      const i=enabled.indexOf(e.target);
      if(i===-1 && e.key==="Enter"){e.preventDefault();enabled[0]?.click();return}
      if(i===-1 && !["ArrowDown","ArrowUp"].includes(e.key))return;
      const dest={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:enabled.length-1}[e.key];
      if(dest==null)return;
      e.preventDefault();
      if(dest<0&&query)focus(query);
      else move(enabled[Math.max(0,Math.min(dest,enabled.length-1))]);
    };
    draw();
    if(query){query.oninput=draw;focus(query)}
  }

  function enhance(box,signal) {
    if(attached.has(box))return;
    const doc=box.ownerDocument,win=doc.defaultView;
    const field=box.querySelector("input[data-kind],select");
    const select=field.localName==="select";
    const picker=select||["time","date","datetime-local"].includes(field.type);
    const label=field.getAttribute("aria-label");
    const error=box.querySelector(".oe-error");
    const id="orbit-editor-"+(++serial);
    const oldIndex=field.getAttribute("tabindex");
    const oldDescription=field.getAttribute("aria-describedby");
    const on=(node,type,handler)=>node.addEventListener(type,handler,{signal});
    const min=field.min;
    let trigger, panel, active, touched=false;
    error.id=id+"-error";
    field.setAttribute("aria-describedby",error.id);
    function report() {
      const v=field.validity;
      const message=(!touched||v.valid||!field.willValidate)?"":v.customError?field.validationMessage:
        v.valueMissing?(select?"请选择":"请填写")+label:v.rangeUnderflow?(field.type==="number"?"不能低于 ":"不能早于 ")+field.min:
        v.rangeOverflow?(field.type==="number"?"不能高于 ":"不能晚于 ")+field.max:v.stepMismatch?"请检查数值间隔":"请检查"+label;
      error.textContent=message;
      field.setAttribute("aria-invalid",String(!!message));
      if(select)trigger.setAttribute("aria-invalid",String(!!message));
    }
    function refresh() {
      const range=box.closest(".oe-range");
      if(range){
        const [from,to]=range.querySelectorAll('input[type=date]');
        if(field===to)to.min=from.value>min?from.value:min;
        else attached.get(to?.closest(".oe-editor"))?.();
      }
      if(select) {
        const caption=trigger.firstElementChild;
        caption.replaceChildren();
        const choices=Array.from(field.selectedOptions);
        if(!choices.length)caption.textContent=box.dataset.placeholder||"请选择";
        else if(choices.length===1)caption.append(optionBody(box,choices[0]));
        else caption.textContent=choices.map(o=>o.label).join("、");
        trigger.setAttribute("aria-label",label+"，"+caption.textContent);
      }
      if(trigger)trigger.disabled=locked(field);
      report();
    }
    function close(restore=false){
      if(!panel)return;
      active.abort();
      if(panel.matches(":popover-open"))panel.hidePopover();
      panel.remove();
      panel=null;
      trigger.setAttribute("aria-expanded","false");
      trigger.removeAttribute("aria-controls");
      if(restore&&trigger.isConnected)focus(select?trigger:field);
    }
    function apply(value,stay=false) {
      if(locked(field))return close();
      if(value!==null)field.value=value;
      if(!stay)close(true);
      field.dispatchEvent(new win.Event("input",{bubbles:true,composed:true}));
      field.dispatchEvent(new win.Event("change",{bubbles:true,composed:true}));
    }
    function open() {
      if(panel)return close(true);
      if(locked(field))return;
      panel=doc.createElement("div");
      panel.id=id;
      panel.className="oe-pop";
      panel.setAttribute("role","dialog");
      panel.setAttribute("aria-label",label);
      panel.setAttribute("popover","manual");
      panel.tabIndex=-1;
      box.append(panel);
      trigger.setAttribute("aria-expanded","true");
      trigger.setAttribute("aria-controls",id);
      if(panel.showPopover)panel.showPopover();
      active=new win.AbortController();
      const within=(el,key,fn,capture=false)=>el.addEventListener(key,fn,{signal:active.signal,capture});
      function place(){
        if(!panel)return;
        const rect=(select?trigger:field.parentElement).getBoundingClientRect();
        const width=doc.documentElement.clientWidth,height=win.visualViewport?.height||win.innerHeight;
        const below=height-rect.bottom-14,above=rect.top-14;
        const css=panel.style;
        if(select)css.width=Math.max(208,Math.min(rect.width,510))+"px";
        css.maxHeight=Math.min(select?340:520,Math.max(above,below,120),Math.max(80,height-16))+"px";
        css.left=Math.max(8,Math.min(rect.left,width-8-panel.offsetWidth))+"px";
        const y=below>=panel.offsetHeight||below>=above?rect.bottom+6:rect.top-panel.offsetHeight-6;
        css.top=Math.max(8,Math.min(y,height-panel.offsetHeight-8))+"px";
      }
      const outside=e=>{if(!e.composedPath().includes(box))close()};
      within(doc,"pointerdown",outside,true);
      within(doc,"focusin",outside,true);
      within(win,"resize",place);
      if(win.visualViewport)within(win.visualViewport,"resize",place);
      const move=e=>{if(!panel.contains(e.target))place()};
      within(win,"scroll",move,true);
      if(box.getRootNode()!==doc)within(box.getRootNode(),"scroll",move,true);
      within(box,"keydown",e=>{
        if(e.key==="Escape"&&!e.isComposing){e.preventDefault();e.stopPropagation();close(true)}
      });
      // A picker search or clock draft is unrelated to business filtering or data.
      for (const type of ["input","change","click"])within(panel,type,e=>e.stopPropagation());
      if(select)optionsPicker(box,panel,field,apply,place);
      else datePicker(panel,field,apply,place);
    }
    if(picker && typeof doc.createElement("div").showPopover==="function") {
      trigger=doc.createElement("button");
      trigger.type="button";
      trigger.setAttribute("aria-haspopup","dialog");
      trigger.setAttribute("aria-expanded","false");
      trigger.setAttribute("aria-describedby",error.id);
      if(select) {
        trigger.className="oe-trigger";
        trigger.innerHTML='<span class="oe-value"></span>'+down;
        box.insertBefore(trigger,error);
        field.tabIndex=-1;
        field.setAttribute("aria-hidden","true");
        on(field,"focus",()=>focus(trigger));
      } else {
        trigger.className="oe-clock";
        trigger.innerHTML=field.type==="time"?clock:calendar;
        trigger.setAttribute("aria-label","选择"+label);
        field.parentElement.append(trigger);
        on(field,"click",e=>{e.preventDefault();if(!panel)open()});
      }
      on(trigger,"click",e=>{e.preventDefault();open()});
      on(select?trigger:field,"keydown",e=>{
        if(!panel && (e.key==="F4"||(e.key==="ArrowDown"&&(select||e.altKey)))) {
          e.preventDefault();open();
        }
      });
      const observer=new win.MutationObserver(()=>{refresh();if(locked(field))close()});
      observer.observe(field,{attributes:true,attributeFilter:["disabled","readonly"]});
      signal.addEventListener("abort",()=>observer.disconnect(),{once:true});
    }else if(select)return;
    attached.set(box,refresh);
    refresh();
    on(field,"input",refresh);
    on(field,"change",()=>{touched=true;refresh()});
    on(field,"blur",()=>{touched=true;report()});
    on(field,"invalid",e=>{
      touched=true;report();
      if(select){e.preventDefault();focus(trigger)}
    });
    if(field.form)on(field.form,"reset",e=>queueMicrotask(()=>{
      if(e.defaultPrevented||signal.aborted)return;
      touched=false;close();refresh();
    }));
    signal.addEventListener("abort",()=>{
      close();
      attached.delete(box);
      trigger?.remove();
      error.textContent="";
      error.removeAttribute("id");
      field.removeAttribute("aria-invalid");
      if(oldDescription==null)field.removeAttribute("aria-describedby");
      else field.setAttribute("aria-describedby",oldDescription);
      if(select){
        field.removeAttribute("aria-hidden");
        if(oldIndex==null)field.removeAttribute("tabindex");else field.setAttribute("tabindex",oldIndex);
      }
    },{once:true});
  }

  function bind(root,signal) {
    for(const box of root.querySelectorAll(".oe-editor"))enhance(box,signal);
    return ()=>{for(const box of root.querySelectorAll(".oe-editor"))attached.get(box)?.()};
  }
  function grid(form,signal) {
    // Form controls named "style" (e.g. a garment style) can shadow properties.
    const styles=[];
    const proto=form.ownerDocument.defaultView.HTMLElement.prototype;
    const css=Object.getOwnPropertyDescriptor(proto,"style").get;
    function set(el,values) {
      const style=css.call(el);
      for(const [key,val] of Object.entries(values)) {
        styles.push([style,key,style[key]]);
        style[key]=val;
      }
    }
    set(form,{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,var(--orbit-form-min,252px)),1fr))",
      alignItems:"start",gap:"var(--orbit-form-gap,16px 20px)"});
    for(const el of form.children) {
      set(el,{minWidth:"0"});
      if(el.matches("footer,header,fieldset,[data-form-full],.oe-range"))set(el,{gridColumn:"1/-1"});
    }
    signal.addEventListener("abort",()=>{for(const [style,key,val] of styles)style[key]=val},{once:true});
  }
  return {bind,grid};
})();
// Isolated mount, styled native embed and bare HTML share this renderer.
const ui = {
  icon: Scene.icon, esc: Scene.escape, render: renderBusiness,
  button(action, value, html, attrs = "") {
    return `<button type="button" data-shop="${Scene.escape(action)}" data-value="${Scene.escape(value)}" ${attrs}>${html}</button>`;
  }
};
export function renderBusiness(id, props = {}) {
  const draw = ["ui-trend","ui-donut","ui-progress","ui-ranking"].includes(id) ? plot : control;
  const markup = draw(id, props, ui);
  const region = props.region ? ` data-region="${Scene.escape(props.region)}"` : "";
  return markup.replace(/^(\s*<[a-z]+)/i, tag => tag + ` data-orbit-item="${id}"${region}`);
}
export function renderWorkflow(view,props={}) {
  return renderBusiness("ui-table",{...props,view});
}
function template(id, p) {
  const prefix=p._orbitPrefix;
  const nativeId=(field,suffix)=>field?{id:prefix+suffix,...field}:field;
  if(prefix) {
    if(id==="ui-search" || id==="ui-select") p=nativeId(p,id);
    if(id==="ui-filters") p={...p,search:nativeId(p.search,"query"),select:nativeId(p.select,"choice")};
  }
  const content=renderBusiness(id,p);
  const open = id==="ui-detail" && content && !p.embedded && !p.inner ? ui.button("show",0,ui.esc(p.triggerLabel || "查看详情"),'class="lime"') : "";
  return `<div ${prefix?'data-orbit-part="scene"':'id="scene"'} data-template="business" data-kind="${id}"><div class="${id==="ui-search"?"order-filters":"ui-frame"}">${open}${content}</div></div>`;
}

function matrixValue(group) {
  const fields=[...group.querySelectorAll('input')].filter(x=>!x.matches(':disabled'));
  const values=fields.map(x=>x.value===""?null:x.valueAsNumber);
  const total=Number(values.reduce((a,b)=>a+(b||0),0).toFixed(10));
  const {minTotal,maxTotal}=group.dataset;
  const message=minTotal!=null && total<Number(minTotal) ? "合计不能低于 "+minTotal :
    maxTotal!=null && total>Number(maxTotal) ? "合计不能超过 "+maxTotal : "";
  fields[0]?.setCustomValidity(message);
  const valid=!message && fields.every(x=>x.validity.valid);
  const output=group.querySelector("output");
  if(output) output.value=message||(valid?"合计 "+total:"请检查分项数值");
  return {total,valid,values};
}

// Use form.elements so a sticky footer outside the scrolling form participates
// as well. Only restore controls we locked; pre-disabled actions stay disabled.
function lockBusinessForm(form) {
  const active=Array.from(form.elements).filter(el=>el.matches(".orbit-actions button:enabled"));
  const groups=[form,...new Set(active.map(b=>b.closest(".orbit-actions")))];
  const previous=groups.map(el=>el.getAttribute("aria-busy"));
  for(const b of active)b.disabled=true;
  for(const el of groups)el.setAttribute("aria-busy","true");
  return ()=>{
    for(const b of active)b.disabled=false;
    groups.forEach((el,i)=>previous[i]===null?el.removeAttribute("aria-busy"):el.setAttribute("aria-busy",previous[i]));
  };
}

// Select, date and quantity fields participate in the host's native form.
// Snapshot and event callbacks use display units, conversion occurs on submit.
export function bindBusinessForm(form, options={}) {
  const controller=new AbortController(), {signal}=controller;
  const syncEditors=businessEditors.bind(form,signal);
  if(options.layout==="grid")businessEditors.grid(form,signal);
  const makeData=submitter=>new form.ownerDocument.defaultView.FormData(form,submitter);
  const stamp=data=>JSON.stringify([...data]);
  let initial=stamp(makeData()), pending=false;
  function refresh(event) {
    const groups=[...form.querySelectorAll("fieldset.orbit-matrix")].map(matrixValue);
    syncEditors();
    const data=makeData();
    options.onInput?.(data,{event,groups,dirty:stamp(data)!==initial});
    return groups;
  }
  form.addEventListener("input",refresh,{signal});
  form.addEventListener("reset",e=>queueMicrotask(()=>{if(!signal.aborted&&!e.defaultPrevented)refresh(e)}),{signal});
  if(options.onSubmit)form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(pending || event.submitter?.disabled || form.getAttribute("aria-busy")==="true" ||
      options.ownerForm?.getAttribute("aria-busy")==="true")return;
    const groups=refresh(event);
    if(!form.reportValidity()||groups.some(g=>!g.valid))return;
    const snapshot=makeData(),raw=stamp(snapshot);
    const data=event.submitter?.name?makeData(event.submitter):snapshot;
    pending=true;
    const restore=[lockBusinessForm(form)];
    if(options.ownerForm && options.ownerForm!==form)restore.push(lockBusinessForm(options.ownerForm));
    const unlock=()=>restore.forEach(fn=>fn());
    signal.addEventListener("abort",unlock,{once:true});
    let failed=false;
    try {
      for(const el of Array.from(form.elements).filter(el=>el.matches('input[data-to-cents]:enabled') && el.name && el.value!=="")) {
        const cents=Math.round(el.valueAsNumber*100);
        if(data.getAll(el.name).length!==1 || !Number.isSafeInteger(cents) || Math.abs(cents/100-el.valueAsNumber)>1e-8)
          throw new Error("请检查金额字段名、范围和精度");
        data.set(el.name,String(cents));
      }
      const result=await options.onSubmit(data,{event,groups,signal});
      if(!signal.aborted && result!==false)initial=raw;
    }catch(error){
      if(!signal.aborted){
        failed=true;
        if(options.onError) options.onError(error);
        else throw error;
      }
    }finally{
      pending=false;
      signal.removeEventListener("abort",unlock);
      if(!signal.aborted) {
        unlock();
        if(failed)event.submitter?.focus();
      }
    }
  },{signal});
  refresh();
  return {refresh,dirty:()=>stamp(makeData())!==initial,
    destroy(){controller.abort()}};
}

// Only a host-provided request can produce a success or failure receipt.
export function bindBusinessActions(root,{onRequest,onSuccess,onError}) {
  if(typeof onRequest!=="function")throw new TypeError("请提供业务请求处理函数");
  const controller=new AbortController(), {signal}=controller;
  let finish;
  root.addEventListener("click",async event=>{
    const trigger=event.target.closest(".orbit-actions button[data-shop]");
    if(!trigger||trigger.disabled||finish)return;
    const group=trigger.closest(".orbit-actions");
    if(group.getAttribute("aria-busy")==="true")return;
    const request={action:trigger.dataset.shop,value:trigger.dataset.value,
      navigate:trigger.hasAttribute("data-navigation"),trigger,signal};
    const active=[...group.querySelectorAll("button:enabled")];
    finish=()=>{for(const b of active)b.disabled=false;group.setAttribute("aria-busy","false");finish=null};
    for(const b of active)b.disabled=true;
    group.setAttribute("aria-busy","true");
    try {
      const result=await onRequest(request);
      if(!signal.aborted && result!==false)onSuccess?.(result,request);
    }catch(error){
      if(signal.aborted)return;
      finish();
      trigger.focus();
      if(onError)onError(error,request);
      else throw error;
      return;
    }finally{finish?.()}
  },{signal});
  return ()=>{controller.abort();finish?.()};
}

function listen(section, id, input, emit) {
  const p={...input}, selector=q=>section.querySelector(q);
  const controller=new AbortController(), signal=controller.signal;
  const syncEditors=businessEditors.bind(section,signal);
  const on=(event,handler)=>section.addEventListener(event,handler,{signal});
  let timer;
  const feedback=selector('#feedback,[data-orbit-part="feedback"]');
  const gallery=selector('.orbit-workflow[data-gallery="balanced"]');
  if(gallery) {
    const count=gallery.querySelectorAll(":scope > .orbit-record").length;
    // Measure the actual host after sidebars, filters and scrollbars. Avoid a
    // one-card tail only when a neighbour count still supports readable cards.
    const balance=width=>{
      if(!width || !count)return;
      const gap=16, fits=n=>(width-gap*(n-1))/n;
      let n=Math.min(count,Math.max(1,Math.floor((width+gap)/(310+gap))));
      if(n>2 && count%n===1){
        if(fits(n+1)>=290)n++;
        else if(fits(n-1)<=435)n--;
      }
      gallery.style.setProperty("--gallery-columns",String(n));
    };
    const view=section.ownerDocument.defaultView, Observer=view.ResizeObserver;
    if(Observer){
      // A new column count changes height. Defer writes to the next frame so
      // WebKit need not deliver nested notifications in this resize cycle.
      let width=gallery.clientWidth, frame;
      const observer=new Observer(([entry])=>{
        if(width===entry.contentRect.width)return;
        width=entry.contentRect.width;
        view.cancelAnimationFrame(frame);
        frame=view.requestAnimationFrame(()=>balance(width));
      });
      observer.observe(gallery);
      signal.addEventListener("abort",()=>{observer.disconnect();view.cancelAnimationFrame(frame)},{once:true});
      balance(width);
    }
  }
  if (id==="ui-feedback" && p.inline) feedback.classList.add("preview");
  if (id==="ui-detail" && selector("dialog")) {
    const modal=selector("dialog");
    modal.addEventListener("close",()=>emit("close",{}),{signal});
    if(p.open && !section.inert) modal.showModal();
  }
  for(const group of section.querySelectorAll("fieldset.orbit-matrix")){
    matrixValue(group);
    group.querySelector("input")?.form?.addEventListener("reset",e=>queueMicrotask(()=>{
      if(!e.defaultPrevented&&!signal.aborted)matrixValue(group);
    }),{signal});
  }
  if (id==="ui-feedback" && (p.duration ?? 3400)>0 && p.text) {
    timer=setTimeout(()=>{
      feedback.textContent="";
      emit("dismiss",{});
    }, p.duration ?? 3400);
  }
  function valueOf(list, v) {
    const item=list?.find((x,i)=>String(typeof x==="object"?x.value:i)===v);
    return item!==undefined ? typeof item==="object"?item.value:Number(v) : v==="-1"?-1:v;
  }
  const keyOf=(row)=>typeof p.rowKey==="function"?p.rowKey(row):row[p.rowKey??"id"];
  function redraw(key,value) {
    section.innerHTML=template(id,p);
    p._orbitRendered?.();
    const focus=[...section.querySelectorAll("button")].find(b=>b.dataset.shop===key&&b.dataset.value===value);
    focus?.focus({preventScroll:true});
  }
  function dayTabStop(point) {
    const current=point.parentElement.querySelector('[tabindex="0"]');
    if(current && current!==point)current.tabIndex=-1;
    point.tabIndex=0;
  }
  on("input",({target:t})=>{
    if(t.type==="search") emit("change",id==="ui-search"?{value:t.value}:{key:t.id,value:t.value});
    else if(t.matches("input[data-kind]")){
      const group=t.closest("fieldset.orbit-matrix");
      emit("input",{key:t.name,value:t.type==="number"?(t.value===""?null:t.valueAsNumber):t.value,
        valid:t.validity.valid,...(group?matrixValue(group):{})});
    }
  });
  on("change",({target:t})=>{
    if(t.matches("input[data-kind]") && t.closest(".oe-editor")){
      emit("change",{key:t.name,value:t.type==="number"?(t.value===""?null:t.valueAsNumber):t.value,valid:t.validity.valid});
    }
    if(t.localName!=="select")return;
    const read=v=>valueOf(id==="ui-select"?p.choices:p.select?.choices,v);
    const value=t.multiple?Array.from(t.selectedOptions,o=>read(o.value)):read(t.value);
    emit("change",id==="ui-select"?{value}:{key:t.id,value});
  });
  on("click",e=>{
    const targetRow=e.target.closest("tr[data-id],.orbit-record[data-id]");
    const row=targetRow && section.contains(targetRow)?targetRow:null;
    const explicit=e.target.closest("[data-shop]");
    if(!explicit && e.target.closest("a,button,input,select,textarea,label,[contenteditable]"))return;
    // Clicking whitespace must never run an action from a multi-action cell.
    const b=explicit||row?.querySelector("button[data-shop]:not(.orbit-actions *)");
    if(!b||b.disabled||p.disabled)return;
    const {shop:action,value}=b.dataset;
    if(id==="ui-table"){
      const item=row&&p.rows.find(r=>tableCanRead(r)&&String(keyOf(r))===row.dataset.id);
      if(row && (!item || item.disabled))return;
      if(b.hasAttribute("data-navigation"))emit("navigate",{action,value});
      else if(p.readOnly||item?.readOnly){
        if(item && b.hasAttribute("data-row-select") && !b.closest(".orbit-actions"))
          emit("select",{id:keyOf(item),action});
      }
      else if(item && b.closest(".orbit-actions"))emit("request",{action,value,id:keyOf(item)});
      else if(item)emit("select",{id:keyOf(item),action});
      else emit("request",{action,value});
    }else if(b.hasAttribute("data-navigation"))emit("navigate",{action,value});
    else if(id==="ui-actions"||b.closest(".orbit-actions")){
      if(!p.readOnly)emit("request",{action,value});
    }else if(id==="ui-detail"){
      if(action==="show")selector("dialog").showModal();
      else if(action==="close"){
        const modal=selector("dialog");
        if(modal)modal.close();else emit("close",{});
      }
      else if(!p.readOnly)emit("request",{action,value:p.primary?.value??value});
    }else if(id==="ui-segment"){
      if(p.readOnly)return;
      const clear=p.allowClear===true && b.getAttribute("aria-pressed")==="true";
      const next=clear?"":valueOf(p.items,value);
      b.parentElement.querySelectorAll("button").forEach(t=>t.setAttribute("aria-pressed",String(!clear&&t===b)));
      if(p.variant==="counts")input.value=next;
      emit("change",{value:next});
    }else if(id==="ui-filters"){
      if(action==="clear") b.remove();
      else if(action==="reset"){
        const search=selector('input'), select=selector('select');
        if(search)search.value="";
        if(select)select.selectedIndex=select.multiple?-1:0;
        syncEditors();
        section.querySelectorAll('[data-shop=clear]').forEach(t=>t.remove());
      }
      emit(action,action==="clear"?{value}:{});
    }else if(["metric","sort","bars","compare"].includes(action)) {
      const key=action==="metric"?"index":action;
      p[key]=key==="compare"?b.getAttribute("aria-pressed")!=="true":key==="bars"?!!Number(value):Number(value);
      redraw(action,value);
      emit("change",{action,value:p[key]});
    }else if(action==="view")emit("open",{view:Number(value)});
    else {
      const items=action==="day"?p.days:p.items;
      const match=items?.find(item=>String(item.id)===value);
      if(id==="ui-trend" && action==="day" && match && !p.controlled && !p.readOnly) {
        // input is the instance's private copy. Keep the key across both local
        // chart-mode redraws and unrelated update(patch) calls from the host.
        p.selectedId=input.selectedId=match.id;
        const trend=b.closest(".trend");
        trend.dataset.oSelectedId=value;
        trend.querySelector('.points [aria-current]')?.removeAttribute("aria-current");
        b.setAttribute("aria-current","true");
        dayTabStop(b);
        const summary=trend.querySelector(".selected-point");
        if(summary)summary.innerHTML=selectedPoint(p,items.indexOf(match),ui.esc);
      }
      emit("select",{action,id:match?.id??value});
    }
  });
  if (id==="ui-segment" && p.variant==="counts") {
    on("keydown",e=>{
      const buttons=[...section.querySelectorAll(".segment button:enabled")];
      const i=buttons.indexOf(e.target), n=buttons.length;
      if (i<0 || e.altKey || e.ctrlKey || e.metaKey) return;
      const step=e.target.matches(":dir(rtl)")?-1:1;
      const index={Home:0,End:n-1,ArrowLeft:(i+n-step)%n,ArrowRight:(i+n+step)%n}[e.key];
      if (index!=null) { e.preventDefault();buttons[index].focus(); }
    });
  }
  if (id==="ui-trend") {
    const show=e=>{
      const t=e.target.closest("[data-shop=day]");
      if(!t || (e.type==="pointermove" && t.hasAttribute("data-preview")))return;
      const plot=t.closest(".points"), active=plot.querySelector("[data-preview]");
      // Re-rendering under a stationary mouse fires pointerover. Only actual
      // movement should take the readout away from the keyboard.
      if(e.type==="focusin"&&!t.matches(":focus-visible"))return;
      active?.removeAttribute("data-preview");
      t.setAttribute("data-preview","");
      if(e.type==="focusin")dayTabStop(t);
      placeHint({trigger:t,tip:t.querySelector(".day-tip"),plot,marks:t.querySelectorAll("i")});
    };
    on("pointermove",show); on("focusin",show);
    on("pointerout",e=>{
      const point=e.target.closest("[data-shop=day][data-preview]");
      if(point&&!point.contains(e.relatedTarget)&&!point.matches(":focus-visible"))point.removeAttribute("data-preview");
    });
    on("focusout",e=>{
      const points=e.target.closest(".points");
      e.target.closest("[data-shop=day]")?.removeAttribute("data-preview");
      if(points && !points.contains(e.relatedTarget))
        dayTabStop(points.querySelector("[aria-current]") || points.lastElementChild);
    });
    on("keydown",e=>{
      const t=e.target.closest("[data-shop=day]");
      if(!t)return;
      const dest={ArrowLeft:t.previousElementSibling,ArrowRight:t.nextElementSibling,
        Home:t.parentNode.firstElementChild,End:t.parentNode.lastElementChild}[e.key];
      if(dest){e.preventDefault();dest.focus();}
    });
  }
  return ()=>{controller.abort();clearTimeout(timer);selector("dialog[open]")?.close();};
}
export function create({originalProps:p,originalEmit:emit}) {
  return {
    renderItem:id=>template(id,p),
    bindItem:(section,id)=>listen(section,id,p,emit)
  };
}
// This material is shared with the actual catalog during the offline build.
// A surface never borrows the ID, state or write handlers of a domain original.
const surfaceRules = `
/* Shared by the component gallery and individual offline workspaces. */
.dc-skin {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  filter: drop-shadow(0 4px 6px color-mix(in srgb, var(--canvas) 8%, transparent));
}
.dc-skin::before,
.dc-skin::after {
  position: absolute;
  content: "";
  background: var(--dc-paper);
  border-radius: var(--dc-radius);
}
.dc-skin::before {
  inset: 0 var(--cut) 0 0;
  border-top-right-radius: 0;
}
.dc-skin::after {
  inset: 0 0 var(--cut) 0;
  border-bottom-left-radius: 0;
}
.dc-skin i {
  position: absolute;
  right: calc(var(--cut) - 20px);
  bottom: calc(var(--cut) - 20px);
  width: 20px;
  height: 20px;
  background: radial-gradient(circle at 100% 100%, transparent 19.2px, var(--dc-paper) 20px);
}
.dc-entry {
  position: absolute;
  right: 0;
  bottom: 0;
  width: calc(var(--cut) - 8px);
  aspect-ratio: 1;
  justify-content: center;
  border-radius: 50%;
  background: var(--dc-flat);
  box-shadow: var(--dc-lift);
}
.dsx-meter {
  display: flex;
  gap: 4px;
  margin-top: 6px;
}
.dsx-meter i {
  flex: 1;
  height: 8px;
  background: var(--line);
  border-radius: 4px;
}
.dsx-meter i[data-free] {
  background: var(--accent);
}
#card-gradient .dsx-face,
.dsx-gradient {
  background:
    radial-gradient(
      100% 140% at 96% 20%,
      color-mix(in srgb, var(--chart-3) 35%, transparent),
      transparent 80%
    ),
    radial-gradient(
      85% 100% at 21% 115%,
      color-mix(in srgb, var(--chart-2) 36%, transparent),
      transparent 88%
    ),
    color-mix(in srgb, var(--accent) 6%, var(--surface));
}
:host{display:block;min-width:0;container:metrics / inline-size;height:100%}
.face{--tone:var(--primary,var(--accent,#515acc));--base:var(--surface,var(--paper,#fff));--t:var(--ink,#212437);
 --edge:var(--line,color-mix(in srgb,var(--t) 12%,transparent));--accent:var(--tone);
 --cut:48px;--dc-paper:var(--base);--dc-radius:16px;--dc-lift:0 2px 7px #182c451c;
 --dc-flat:color-mix(in srgb,var(--tone) 10%,var(--base));--chart-2:var(--tone);--chart-3:var(--compare,var(--tone));
 position:relative;isolation:isolate;display:grid;gap:12px;align-content:center;min-height:120px;min-width:0;width:100%;height:100%;
 padding:clamp(15px,6cqi,24px);border:0;border-radius:var(--dc-radius);background:var(--base);color:var(--t);
 box-sizing:border-box;box-shadow:inset 0 0 0 1px var(--edge);font:inherit;text-align:left;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
button.face{cursor:pointer}button.face:focus-visible{outline:3px solid var(--tone);outline-offset:3px}
.face[aria-pressed=true]{outline:2px solid var(--tone);outline-offset:2px}
.face[data-style=solid],.face[data-style=texture]{color:var(--on-primary,#fff);background:var(--tone);box-shadow:none}
.face[data-style=texture]{background:linear-gradient(112deg,var(--tone) 16%,transparent 110%),repeating-linear-gradient(125deg,#ffffff2e 0 1px,transparent 1px 7px),linear-gradient(125deg,transparent 54%,#ffffff14 54% 70%,transparent 70% 83%,#ffffff23 83%),var(--tone)}
.face[data-style=gradient]{background:radial-gradient(ellipse at 95% 15%,color-mix(in srgb,var(--chart-3) 20%,transparent),transparent 78%),linear-gradient(120deg,var(--base),color-mix(in srgb,var(--tone) 10%,var(--base)))}
.face[data-style=cutout]{background:transparent;box-shadow:none;padding-right:calc(var(--cut) + 10px)}
.face .dc-skin{filter:drop-shadow(0 1px 1px color-mix(in srgb,var(--t) 15%,transparent)) drop-shadow(0 4px 8px #1d283907)}
.face .dc-entry{display:grid;place-items:center;box-sizing:border-box;color:var(--tone);transition:background .15s,color .15s}
.face:is(:hover,:focus-visible,[aria-pressed=true]) .dc-entry{color:var(--on-primary,#fff);background:var(--tone)}
.face strong{font-size:clamp(20px,8.2cqi,34px);line-height:1.14;letter-spacing:-.02em}
.face .caption{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;font-size:14px;font-weight:550}
.face small{font-size:12px;font-weight:450;opacity:.82}
.face .graph{width:100%;height:38px;display:block;color:var(--tone)}
.face .forward{margin-left:auto;align-self:center;display:flex}
.face[disabled]{opacity:.65;cursor:default}
@media(prefers-reduced-motion:reduce){.face .dc-entry{transition:none}}
@media(forced-colors:active){.face{border:1px solid CanvasText}}
`;
export function mountSurface(host, initial) {
  const doc=host.ownerDocument, el=doc.createElement("div"), root=el.attachShadow({mode:"open"});
  const style=doc.createElement("style");style.textContent=surfaceRules;
  let props={},destroyed=false;
  function update(patch) {
    if(destroyed)throw Error("外观已经卸载");
    const p={...props,...patch};
    if(!p.label||![p.label,p.value].every(x=>typeof x==="string"&&x.trim()||Number.isFinite(x)))throw TypeError("需要真实的指标名和读数");
    const kind=p.style||"paper",active=p.authorized===true&&typeof p.onOpen==="function";
    if(!["paper","solid","texture","gradient","cutout","trend"].includes(kind))throw RangeError("未知外观");
    if(kind==="cutout"&&!active)throw Error("凹角需要已授权的业务入口");
    const face=doc.createElement(active?"button":"section");
    face.className="face";face.dataset.style=kind;
    const add=(target,tag,text,cls)=>{
      const n=doc.createElement(tag);if(cls)n.className=cls;
      if(text!=null)n.textContent=String(text);target.append(n);return n;
    };
    const top=add(face,"span",p.label,"caption");
    if(p.count!=null)add(top,"small",p.count);
    add(face,"strong",p.value);
    if(p.note!=null)add(face,"small",p.note);
    if(kind==="cutout")add(add(face,"span",null,"dc-skin"),"i");
    if(kind==="trend"){
      const series=p.series;
      if(!Array.isArray(series)||series.length<2||series.length>10000||!series.every(Number.isFinite))
        throw TypeError("趋势需要可核对的真实序列");
      const lo=Math.min(...series),range=Math.max(...series)-lo;
      const svg=doc.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("class","graph");svg.setAttribute("viewBox","0 0 220 38");
      svg.setAttribute("aria-hidden","true");svg.setAttribute("preserveAspectRatio","none");
      const line=doc.createElementNS(svg.namespaceURI,"polyline");
      line.setAttribute("points",series.map((v,i)=>[i*220/(series.length-1),range?35-32*(v-lo)/range:19].join(",")).join(" "));
      for(const [k,v] of Object.entries({fill:"none",stroke:"currentColor","stroke-width":2,"vector-effect":"non-scaling-stroke"}))line.setAttribute(k,v);
      svg.append(line);face.append(svg);
    }
    if(active){
      face.type="button";face.disabled=!!p.disabled;
      if(typeof p.selected==="boolean")face.setAttribute("aria-pressed",String(p.selected));
      const entry=add(kind==="cutout"?face:top,"span",null,kind==="cutout"?"dc-entry":"forward");
      entry.setAttribute("aria-hidden","true");
      entry.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg>';
      face.onclick=()=>{if(!destroyed && props===p && !p.disabled)p.onOpen(p.key)};
    }
    const focused=!!root.activeElement;
    el.dataset.presentation=kind;el.dataset.region=p.region||p.key||"metric";
    props=p;root.replaceChildren(style,face);
    if(focused&&active)face.focus({preventScroll:true});
  }
  update(initial);host.append(el);
  return {element:el,root,update,destroy(){destroyed=true;el.remove()}};
}
