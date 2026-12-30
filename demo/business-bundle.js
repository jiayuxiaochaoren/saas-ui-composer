// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
const orbitBusiness=(()=>{
const styles="*,\n*::before,\n*::after {\n  box-sizing: border-box;\n}\nbody {\n  margin: 0;\n  font:\n    14px/1.5 -apple-system,\n    BlinkMacSystemFont,\n    \"Segoe UI\",\n    \"PingFang SC\",\n    \"Microsoft YaHei\",\n    sans-serif;\n  font-variant-numeric: tabular-nums;\n  -webkit-font-smoothing: antialiased;\n}\ninput,\nbutton,\ntextarea,\nselect {\n  font: inherit;\n  color: inherit;\n}\nbutton:enabled {\n  cursor: pointer;\n}\n:focus-visible {\n  outline: 2px solid var(--accent, currentColor);\n  outline-offset: 3px;\n}\nsvg.ph {\n  flex: none;\n  vertical-align: middle;\n  display: inline-block;\n}\n@media (prefers-reduced-motion: reduce) {\n  *,\n  *::before,\n  *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n    scroll-behavior: auto !important;\n  }\n}\n\n/* Optional, scoped field baseline. Keep native keyboard, focus and mobile semantics. */\n:where([data-template]) select:not([multiple]):not([size]) {\n  --select-inset: 12px;\n  appearance: none;\n  -webkit-appearance: none;\n  box-sizing: border-box;\n  text-overflow: ellipsis;\n  min-height: var(--control-h, 36px);\n  padding-block: max(0px, calc((var(--control-h, 36px) - 22px) / 2));\n  padding-inline: 12px calc(var(--select-inset) + 24px);\n  background-color: var(--field-bg, var(--surface, white));\n  background-image: var(--select-arrow, url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2358606c' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\"));\n  background-position: right var(--select-inset) center;\n  background-repeat: no-repeat;\n  background-size: 16px 16px;\n  font: inherit;\n  font-weight: 450;\n  font-size: 13px;\n  line-height: 20px;\n  cursor: pointer;\n  transition:\n    border-color 0.14s,\n    box-shadow 0.14s;\n}\n[data-template] select:not([multiple]):not([size]):dir(rtl) {\n  background-position: left var(--select-inset) center;\n  padding-right: 12px;\n  padding-left: calc(var(--select-inset) + 24px);\n}\n[data-template] :is(input, textarea, select):not(:disabled):not([type=\"checkbox\"]):hover {\n  border-color: var(--control-hover, var(--muted, #bfc4ce));\n}\n[data-template] :is(input, textarea, select):not(:disabled):not([type=\"checkbox\"]):focus-visible,\n[data-template] .find:focus-within {\n  outline: none;\n  border-color: var(--accent, #365ce9);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent, #365ce9) 13%, transparent);\n}\n[data-template] .find input:focus-visible {\n  box-shadow: none !important;\n}\n[data-template] select:disabled {\n  opacity: 0.58;\n  cursor: not-allowed;\n}\n@media (forced-colors: active) {\n  [data-template] select:not([multiple]):not([size]) {\n    appearance: auto;\n    background-image: none;\n    padding-inline: 10px;\n  }\n  [data-template] :focus-visible {\n    outline: 2px solid Highlight !important;\n  }\n}\n\n:root { --select-arrow: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23A7A7A6' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\"); }\n\n\n#scene :is(h1, h2, p) {\n  margin: 0;\n}\n#scene h1 {\n  font-size: 26px;\n  font-weight: 650;\n}\n#scene h1:focus {\n  outline: 0;\n}\n#scene h2 {\n  font-size: 17px;\n  font-weight: 620;\n}\n#scene small {\n  font-size: 12px;\n  color: var(--muted);\n}\n#scene [data-shop] {\n  display: inline-flex;\n  gap: 7px;\n  align-items: center;\n  justify-content: center;\n  background: none;\n  border: 0;\n  padding: 0;\n  color: inherit;\n  transition:\n    background-color 0.14s,\n    color 0.14s;\n}\n#scene [data-shop]:enabled:hover {\n  color: var(--accent);\n}\n#scene [data-shop]:disabled {\n  opacity: 0.5;\n}\n#scene [data-shop].lime {\n  background: var(--accent);\n  color: #101109;\n  font-weight: 600;\n  font-size: 13px;\n  min-height: 38px;\n  padding: 0 15px;\n  border-radius: 9px;\n}\n#scene [data-shop].lime:enabled:hover {\n  background: #d2f336;\n  color: #101109;\n}\n#scene :is(select, input):where(:not([data-page-size])) {\n  min-height: 38px;\n  border: 1px solid #41413f;\n  border-radius: 9px;\n  background-color: var(--field-bg);\n}\n#scene select:not([multiple]):not([size]):where(:not([data-page-size])) {\n  min-width: 116px;\n}\n.toolbar,\n.toolbar > div,\n.range,\n.segment,\n.plot-head,\n.headline,\n.order-filters,\n.sku,\n.stage,\n.order-item,\n.legend,\n.legend span,\n.order-filters label {\n  display: flex;\n  align-items: center;\n}\n#scene .about {\n  color: var(--muted);\n  font-size: 12px;\n  min-height: 28px;\n}\n#shop {\n  padding: 0 var(--gutter) 36px;\n}\n.toolbar {\n  justify-content: space-between;\n  padding: clamp(22px, 1.8vw, 36px) 0;\n  gap: 14px;\n}\n.toolbar > div {\n  gap: 18px;\n}\n.range {\n  gap: 7px;\n  color: var(--muted);\n  font-size: 13px;\n}\n.toolbar .filters {\n  gap: 10px;\n}\n#scene .segment {\n  padding: 3px;\n  background: var(--paper);\n  box-shadow: inset 0 0 0 1px var(--line);\n  border-radius: 10px;\n  font-size: 13px;\n}\n#scene .segment button {\n  min-height: 32px;\n  padding: 0 12px;\n  border-radius: 7px;\n  color: #bcbcb8;\n}\n#scene .segment [aria-pressed=\"true\"] {\n  background: #3a3a39;\n  color: white;\n  box-shadow: 0 1px 2px #0004;\n}\n.dashboard {\n  display: grid;\n\n  gap: var(--gap);\n}\n.panel,\n#receipt {\n  border-radius: 18px;\n  background: var(--paper);\n  border: 1px solid #2d2d2b;\n  min-width: 0;\n  padding: var(--pad);\n}\n.headline {\n  justify-content: space-between;\n  gap: 10px;\n}\n#scene .headline > button,\n.headline > span {\n  color: #c4c4c0;\n  font-size: 13px;\n  min-height: 30px;\n}\n.headline > span {\n  display: flex;\n  align-items: center;\n  color: var(--muted);\n}\n/* The whole metric is a control. Daily targets also support the arrow keys. */\n.trend {\n  grid-area: trend;\n  display: flex;\n  flex-direction: column;\n}\n.measures {\n  display: grid;\n  grid-template-columns: 1fr 0.9fr 1fr;\n}\n#scene .measures button {\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 5px;\n  color: #f7f7f3;\n  position: relative;\n}\n#scene .measures button + button {\n  border-left: 1px solid #383836;\n  padding-left: clamp(20px, 2.8vw, 68px);\n}\n.measures button > span,\n.measures em {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  color: #c3c3be;\n  font-size: 14px;\n  font-weight: 500;\n}\n.measures em {\n  gap: 4px;\n  color: var(--accent);\n  font-size: 12px;\n  font-style: normal;\n}\n.measures .neg {\n  color: var(--orange);\n}\n.measures strong {\n  font-size: clamp(27px, 2.3vw, 42px);\n  letter-spacing: -0.035em;\n  line-height: 1.22;\n  font-weight: 620;\n}\n.measures [aria-pressed=\"true\"] strong {\n  color: var(--accent);\n}\n.plot-head {\n  margin: clamp(14px, 1.4vw, 26px) 0 22px;\n  gap: 22px;\n}\n#scene .series {\n  display: inline-flex;\n  gap: 8px;\n  align-items: center;\n  color: #cacac6;\n  font-size: 13px;\n  min-height: 32px;\n}\n.series::before {\n  content: \"\";\n  width: 20px;\n  border-top: 3px solid var(--accent);\n}\nbutton.series::before {\n  border-top: 2px dashed var(--lilac);\n}\n#scene .series[aria-pressed=\"false\"] {\n  text-decoration: line-through;\n  color: #a6a6a2;\n}\n#scene .series[aria-pressed=\"false\"]::before {\n  border-color: #808080;\n}\n#scene .plot-head .segment {\n  margin-left: auto;\n  background: #121212;\n  border-radius: 8px;\n}\n#scene .plot-head .segment button {\n  padding: 0 10px;\n  min-height: 26px;\n  border-radius: 6px;\n}\n.plot {\n  flex: 1;\n  min-height: clamp(192px, 15vw, 335px);\n  position: relative;\n  margin: 0 7px 30px 54px;\n  font-size: 12px;\n  color: #aeaeaa;\n}\n.plot > svg,\n.points,\n.ticks {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n}\n.ticks > div {\n  position: absolute;\n  left: 0;\n  right: 0;\n  border-top: 1px dashed #3a3a38;\n}\n.ticks > div:last-child {\n  border-top-style: solid;\n}\n.ticks span {\n  position: absolute;\n  right: calc(100% + 12px);\n  transform: translateY(-50%);\n}\n.datelines {\n  position: absolute;\n  top: calc(100% + 12px);\n  width: 100%;\n}\n.datelines span {\n  position: absolute;\n  transform: translateX(-50%);\n}\n.points {\n  display: flex;\n}\n#scene .points button {\n  flex: 1;\n  position: relative;\n  min-width: 0;\n}\n.points i,\n.points button::before {\n  position: absolute;\n  left: 50%;\n  transform: translateX(-50%);\n}\n.points button::before {\n  inset-block: 0;\n  border-left: 1px dashed #deded9;\n}\n.points i {\n  width: 11px;\n  height: 11px;\n  background: var(--accent);\n  border: 2px solid #171717;\n  border-radius: 50%;\n  box-shadow: 0 0 0 4px #bbda252e;\n  margin-top: -5px;\n}\n.day-tip {\n  position: absolute;\n  inset: 0 auto auto 0;\n  transition-property: none;\n  display: grid;\n  gap: 3px;\n  background: #333330;\n  color: var(--accent);\n  border: 1px solid #575752;\n  border-radius: 8px;\n  padding: 8px 11px;\n  white-space: nowrap;\n  z-index: 1;\n  box-shadow: 0 4px 12px #0004;\n}\n.day-tip span {\n  color: #d2caff;\n}\n.day-tip:not([data-compact]) time {\n  margin-right: 0.55em;\n}\n.day-tip[data-compact] {\n  padding: 5px 7px;\n  font-size: 11px;\n  text-align: left;\n}\n.day-tip[data-compact] time {\n  display: block;\n  font-weight: 400;\n}\n.points :is(i, .day-tip),\n.points button::before {\n  display: none;\n  pointer-events: none;\n}\n.points button:is(:hover, :focus-visible) :is(i, .day-tip),\n.points button:is(:hover, :focus-visible)::before,\n.points:not(:hover, :focus-within) button:last-child i {\n  display: block;\n  content: \"\";\n}\n.points button:is(:hover, :focus-visible) .day-tip {\n  display: grid;\n}\n/* Merchandise */\n.ranking {\n  grid-area: ranking;\n  display: flex;\n  flex-direction: column;\n}\n.ranked {\n  flex: 1;\n  display: grid;\n  margin-top: 10px;\n}\n#scene .ranked button {\n  display: flex;\n  justify-content: flex-start;\n  gap: 13px;\n  padding: 9px 0;\n  text-align: left;\n}\n.ranked button + button {\n  box-shadow: 0 -1px #30302e;\n}\n.ordinal {\n  color: #a5a5a1;\n  font-size: 12px;\n  font-weight: 500;\n}\n.product-image {\n  width: clamp(46px, 3.6vw, 62px);\n  aspect-ratio: 1;\n  border-radius: 10px;\n  flex: none;\n  display: block;\n}\n.pname,\n.pvalue,\n.channel-share,\n.product-share,\n.order-item > div {\n  display: grid;\n  gap: 2px;\n  overflow-wrap: anywhere;\n  min-width: 0;\n}\n.pname b,\n.pvalue b {\n  font-weight: 560;\n  font-size: 15px;\n}\n.pvalue {\n  text-align: right;\n  margin-left: auto;\n  flex: none;\n  white-space: nowrap;\n}\n.catalog .unit {\n  flex: 0 0 7em;\n}\n.catalog .units {\n  flex: 0 0 4em;\n  text-align: right;\n}\n.rank-guide {\n  font-weight: 400;\n  margin-inline-start: 12px;\n}\n@container (max-width: 480px) {\n  .rank-guide {\n    display: none;\n  }\n}\n.catalog .ranked {\n  margin-top: 22px;\n}\n#scene .catalog .ranked button {\n  gap: clamp(14px, 2vw, 58px);\n  padding: 18px 14px;\n}\n.catalog .product-image {\n  width: clamp(80px, 7vw, 136px);\n  border-radius: 13px;\n}\n.catalog .pname {\n  width: 19%;\n}\n.catalog :is(.pname, .pvalue) b {\n  font-size: 19px;\n}\n.catalog :is(.channel-share, .product-share) {\n  width: 28%;\n  gap: 9px;\n}\n.strip {\n  display: flex;\n  gap: 2px;\n  height: 7px;\n  border-radius: 4px;\n  overflow: hidden;\n}\n.legend,\n.legend span {\n  gap: 7px;\n}\n.legend {\n  justify-content: center;\n  gap: 16px;\n  flex-wrap: wrap;\n  margin-top: 12px;\n  color: var(--muted);\n  font-size: 13px;\n}\n.legend i,\n.by-channel i {\n  width: 9px;\n  height: 9px;\n  border-radius: 3px;\n}\n/* Channel breakdown, order queue and transaction table */\n.split {\n  grid-area: split;\n  display: flex;\n  flex-direction: column;\n}\n.breakdown {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  justify-content: space-evenly;\n  gap: 12px;\n}\n.donut {\n  margin: 0 auto;\n  position: relative;\n  width: min(200px, 65%);\n  display: grid;\n  place-items: center;\n}\n.donut svg {\n  width: 100%;\n  display: block;\n}\n.donut span {\n  display: grid;\n  position: absolute;\n  text-align: center;\n  gap: 3px;\n  font-size: 13px;\n  color: var(--muted);\n}\n.donut b {\n  font-size: 28px;\n  letter-spacing: -0.04em;\n  color: var(--ink);\n  line-height: 1.2;\n}\n#scene .by-channel button {\n  width: 100%;\n  justify-content: flex-start;\n  gap: 12px;\n  min-height: 38px;\n}\n.by-channel span {\n  color: var(--muted);\n  font-size: 13px;\n}\n.by-channel b {\n  margin-left: auto;\n  font-weight: 550;\n}\n.by-channel svg,\n.queue svg,\n.recent td:last-child,\n.orders td:last-child {\n  color: #93938f;\n}\n.recent {\n  grid-area: recent;\n}\n.recent .headline {\n  margin-bottom: 14px;\n}\n#scene table {\n  width: 100%;\n  border-collapse: collapse;\n  white-space: nowrap;\n  font-size: 14px;\n}\n#scene th {\n  color: var(--muted);\n  font-weight: 450;\n  font-size: 13px;\n  text-align: left;\n  padding: 10px 6px;\n  background: var(--soft);\n}\n#scene td {\n  padding: 10px 6px;\n  border-bottom: 1px solid #2e2e2c;\n  height: 56px;\n}\n#scene table :is(th, td):first-child {\n  padding-left: 12px;\n  border-radius: 7px 0 0 7px;\n}\n#scene table :is(th, td):last-child {\n  padding-right: 12px;\n  border-radius: 0 7px 7px 0;\n  text-align: right;\n}\n#scene table :is(th, td):nth-last-child(3) {\n  text-align: right;\n  font-weight: 530;\n  padding-right: clamp(14px, 1.85vw, 54px);\n}\n#scene table :is(th, td):nth-last-child(2) {\n  text-align: center;\n}\n#scene tr:last-child td {\n  border-bottom: 0;\n}\n#scene tbody tr {\n  cursor: pointer;\n}\n#scene tbody tr:is(:hover, :focus-within) {\n  background: #242423;\n}\n#scene td:nth-last-child(4),\n#scene td.channel-cell {\n  color: #c2c2be;\n  font-size: 13px;\n}\n#scene td button {\n  font-weight: 500;\n}\n.sku {\n  gap: 9px;\n}\n.sku .product-image {\n  width: 34px;\n  border-radius: 6px;\n}\n.stage {\n  display: inline-flex;\n  gap: 7px;\n  font-size: 12px;\n  line-height: 24px;\n  border-radius: 7px;\n  padding: 0 10px;\n  font-weight: 520;\n}\n.stage::before {\n  content: \"\";\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: currentColor;\n}\n.s0 {\n  color: #ffac7c;\n  background: #ff995e1c;\n}\n.s1 {\n  color: #c5baff;\n  background: #b0a1ff1d;\n}\n.s2 {\n  color: #bedd61;\n  background: #c1e70413;\n}\n.order-filters {\n  gap: 10px;\n  flex-wrap: wrap;\n}\n.order-filters label {\n  position: relative;\n  width: clamp(250px, 22vw, 480px);\n}\n.order-filters label svg {\n  position: absolute;\n  left: 12px;\n  color: var(--muted);\n}\n.order-filters input {\n  width: 100%;\n  padding: 0 12px 0 38px;\n  font-size: 13px;\n}\n.order-filters input::placeholder {\n  color: #a7a7a3;\n}\n#scene .order-filters button {\n  min-height: 38px;\n  border-radius: 9px;\n  padding: 0 12px;\n  color: #c5c5c1;\n}\n#scene .order-filters [data-shop=\"clear\"] {\n  background: #323230;\n}\n.summary {\n  font-size: 13px;\n  color: var(--muted);\n  margin: 16px 0;\n}\n.summary b {\n  color: var(--ink);\n}\n#shop .orbit-pager {\n  --surface: var(--paper);\n  --primary: var(--accent);\n  --on-primary: var(--canvas);\n}\n#shop .orbit-pager .op-bar {\n  padding-inline: 0;\n  padding-bottom: 0;\n}\n.no-orders {\n  display: grid;\n  justify-items: center;\n  gap: 16px;\n  padding: 64px 0;\n}\n#receipt {\n  width: min(430px, calc(100% - 24px));\n  padding: 24px;\n  max-height: calc(100dvh - 32px);\n  color: var(--ink);\n  overflow-wrap: anywhere;\n}\n#receipt::backdrop {\n  background: #000a;\n}\n#scene #receipt .headline button {\n  width: 38px;\n  height: 38px;\n  background: #2b2b2a;\n  border-radius: 9px;\n}\n.order-item {\n  gap: 14px;\n  margin: 20px 0;\n}\n.order-item .product-image {\n  width: 68px;\n}\n.order-item b {\n  font-size: 17px;\n}\n.order-item .stage {\n  margin-left: auto;\n  flex: none;\n}\n#receipt dl {\n  border-block: 1px solid #393937;\n  padding: 14px 0;\n  margin: 0;\n}\n#receipt dl > div {\n  display: flex;\n  justify-content: space-between;\n  padding: 6px 0;\n}\n#receipt dt {\n  color: var(--muted);\n}\n#receipt dd {\n  margin: 0;\n  text-align: right;\n}\n#receipt div:last-child dd {\n  color: var(--accent);\n  font-weight: 600;\n}\n#scene #receipt p {\n  margin-top: 15px;\n  font-size: 13px;\n  color: #c2c2bc;\n  line-height: 1.8;\n}\n#scene #receipt button.lime {\n  margin-top: 18px;\n  width: 100%;\n  min-height: 42px;\n}\n#feedback:not(:empty) {\n  position: fixed;\n  z-index: 5;\n  bottom: 24px;\n  left: 50%;\n  transform: translateX(-50%);\n  width: max-content;\n  max-width: 90vw;\n  background: #f5f5f2;\n  color: #131313;\n  padding: 12px 18px;\n  border-radius: 10px;\n  box-shadow: 0 4px 15px #0004;\n  pointer-events: none;\n}\n@media (min-width: 1750px) {\n  #scene .by-channel button {\n    min-height: 44px;\n  }\n}\n@media (max-width: 1250px) {\n  .recent :is(th, td).buyer-cell,\n  .recent :is(th, td).channel-cell {\n    display: none;\n  }\n}\n@media (max-width: 1120px) {\n  :root {\n    --gutter: 20px;\n  }\n  #scene .measures button + button {\n    padding-left: 14px;\n  }\n  .measures button > span {\n    flex-wrap: wrap;\n    gap: 5px;\n    font-size: 13px;\n  }\n  .measures strong {\n    font-size: 23px;\n  }\n  .recent :is(th, td):nth-last-child(4) {\n    display: none;\n  }\n  .catalog .unit {\n    display: none;\n  }\n  .range {\n    font-size: 12px;\n  }\n  .toolbar > div {\n    gap: 9px;\n  }\n}\n@media (max-width: 970px) {\n  .recent :is(th, td).buyer-cell,\n  .recent :is(th, td).channel-cell,\n  .recent :is(th, td):nth-last-child(4) {\n    display: table-cell;\n  }\n  .plot {\n    min-height: 214px;\n  }\n  .toolbar > div:first-child {\n    align-items: flex-start;\n    flex-direction: column;\n    gap: 1px;\n  }\n}\n@media (max-width: 820px) {\n  :root {\n    --gutter: 16px;\n    --pad: 16px;\n  }\n  .toolbar {\n    align-items: flex-start;\n    flex-direction: column;\n    padding: 18px 0;\n  }\n  .toolbar > div:first-child {\n    flex-direction: row;\n    align-items: center;\n    gap: 16px;\n  }\n  .toolbar .filters {\n    width: 100%;\n  }\n  #scene .filters .lime {\n    margin-left: auto;\n  }\n  #scene h1 {\n    font-size: 22px;\n  }\n  .recent :is(th, td).buyer-cell,\n  .orders :is(th, td).buyer-cell,\n  .recent :is(th, td).channel-cell,\n  .orders :is(th, td).channel-cell {\n    display: none;\n  }\n  .catalog :is(.channel-share, .product-share),\n  .catalog .legend,\n  .catalog .units {\n    display: none;\n  }\n  .catalog .pname {\n    width: auto;\n  }\n  #scene .ranked button {\n    gap: 10px;\n  }\n}\n@media (max-width: 680px) {\n  .breakdown {\n    margin-top: 12px;\n  }\n  #scene .by-channel button {\n    min-height: 44px;\n  }\n  #scene table,\n  #scene tbody {\n    display: block;\n  }\n  #scene thead,\n  #scene table td:last-child {\n    display: none;\n  }\n  #scene tbody tr {\n    display: grid;\n    grid-template-columns: 1fr auto auto;\n    gap: 5px 12px;\n    align-items: center;\n    padding: 13px 12px;\n    margin-inline: -8px;\n    border-top: 1px solid var(--line);\n  }\n  #scene table tbody tr td:nth-child(n) {\n    display: block;\n    border: 0;\n    padding: 0;\n    text-align: left;\n    height: auto;\n    font-size: 13px;\n  }\n  #scene table tbody tr td.sku-cell {\n    grid-area: 1/1;\n  }\n  #scene table tbody tr td:nth-child(1) {\n    grid-area: 2/1;\n    color: var(--muted);\n  }\n  #scene table tbody tr td.buyer-cell {\n    grid-area: 2/2;\n    color: var(--muted);\n  }\n  #scene table tbody tr td.channel-cell {\n    display: none;\n  }\n  #scene table tbody tr td:nth-last-child(4) {\n    grid-area: 2/3;\n    text-align: right;\n    color: var(--muted);\n  }\n  #scene table tbody tr td:nth-last-child(3) {\n    grid-area: 1/2;\n    text-align: right;\n    font-size: 14px;\n  }\n  #scene table tbody tr td:nth-last-child(2) {\n    grid-area: 1/3;\n    text-align: right;\n  }\n  #scene table tbody tr td:nth-last-child(1) {\n    display: none;\n  }\n  #scene .dispatch-list tbody tr td:nth-last-child(2) {\n    display: none;\n  }\n  #scene .dispatch-list tbody tr td:last-child {\n    display: block;\n    grid-area: 1/3;\n    text-align: right;\n  }\n  #scene .dispatch-list .dispatch {\n    min-height: 34px;\n  }\n  #scene .measures button {\n    gap: 3px;\n  }\n  #scene .measures button + button {\n    border: 0;\n    padding-left: 0;\n  }\n  .measures {\n    grid-template-columns: 1fr 0.76fr 1fr;\n  }\n  .measures button > span {\n    flex-direction: column;\n    gap: 2px;\n    align-items: flex-start;\n  }\n  .measures em {\n    position: absolute;\n    bottom: 0;\n  }\n  :where(#scene:not([data-kind])) .measures button:has(em) {\n    padding-bottom: 23px !important;\n  }\n  .measures strong {\n    font-size: clamp(17px, 4.8vw, 24px);\n  }\n  .plot {\n    min-height: 162px;\n    margin-left: 44px;\n    margin-right: 7px;\n    font-size: 10px;\n  }\n  .ticks span {\n    right: calc(100% + 7px);\n  }\n  .datelines span:nth-child(even):not(:last-child) {\n    display: none;\n  }\n  .plot-head {\n    gap: 14px;\n  }\n  #scene .series {\n    font-size: 12px;\n  }\n  .series::before {\n    width: 14px;\n  }\n  .day-tip {\n    font-size: 11px;\n  }\n}\n@media (max-width: 530px) {\n  :root {\n    --gutter: 13px;\n    --pad: 14px;\n    --gap: 13px;\n  }\n  .toolbar .filters {\n    flex-wrap: wrap;\n    gap: 9px;\n  }\n  .toolbar .segment {\n    width: 100%;\n  }\n  .toolbar .segment button {\n    flex: 1;\n  }\n  #scene .filters :is(select, .lime) {\n    flex: 1;\n    min-height: 42px;\n  }\n  #scene .catalog .ranked button {\n    padding: 13px 12px;\n    gap: 10px;\n  }\n  .catalog .product-image {\n    width: 53px;\n  }\n  .catalog :is(.pvalue, .pname) b {\n    font-size: 14px;\n  }\n  .catalog .ordinal,\n  .catalog .pname small span {\n    display: none;\n  }\n  .order-filters label {\n    width: 100%;\n  }\n  #receipt {\n    padding: 16px;\n  }\n  .order-item {\n    gap: 9px;\n  }\n  .order-item .product-image {\n    width: 50px;\n  }\n  #scene .headline > button {\n    min-height: 38px;\n  }\n  #scene .segment button {\n    min-height: 36px;\n  }\n}\n@media (max-width: 390px) {\n  .plot-head {\n    gap: 10px;\n  }\n  #scene .plot-head .segment button {\n    padding: 0 7px;\n  }\n  #scene tbody tr {\n    grid-template-columns: 1fr auto;\n    gap: 5px;\n  }\n  #scene table tbody tr td.buyer-cell {\n    display: none;\n  }\n  #scene table tbody tr td:nth-last-child(4) {\n    grid-area: 3/1;\n    text-align: left;\n    font-size: 12px;\n  }\n  #scene .dispatch-list tbody tr td:last-child,\n  #scene table tbody tr td:nth-last-child(2) {\n    grid-area: 2/2/4/3;\n  }\n  #scene .ranked button {\n    gap: 8px;\n  }\n  .stage {\n    padding: 0 8px;\n  }\n  #scene .catalog .segment button {\n    padding: 0 8px;\n  }\n  .measures button > span {\n    font-size: 12px;\n  }\n}\n.order-only #receipt dl {\n  margin-top: 16px;\n}\n@media (max-width: 680px) {\n  #scene.order-only table tbody tr td:first-child {\n    grid-area: 1/1;\n    color: var(--ink);\n  }\n  #scene.order-only table tbody tr td.channel-cell {\n    display: block;\n    grid-area: 2/1;\n  }\n}\n\n@media (max-width: 680px) {\n  #scene.order-only.no-channel table tbody tr td.buyer-cell {\n    display: block;\n    grid-area: 2/1;\n  }\n}\n\n/* A single order ledger supplies both the summary and the hourly view. */\n#scene {\n  min-width: 0;\n  container-type: inline-size;\n}\n.dashboard,\n.operations {\n  display: grid;\n  gap: var(--gap);\n  grid-template-columns: minmax(0, 1.8fr) minmax(334px, 1fr);\n}\n.dashboard {\n  grid-template-areas: \"overview queue\" \"trend ranking\" \"recent split\";\n}\n.operations {\n  grid-template-columns: minmax(0, 1fr);\n}\n.order-only .dashboard {\n  grid-template-areas: \"overview queue\" \"trend split\" \"recent recent\";\n}\n.dashboard.no-split {\n  grid-template-areas: \"overview queue\" \"trend ranking\" \"recent recent\";\n}\n.order-only .dashboard.no-split {\n  grid-template-areas: \"overview queue\" \"trend trend\" \"recent recent\";\n}\n#scene .toolbar :is(.segment, .lime, select, .segment button) {\n  border-radius: 30px;\n}\n#scene .toolbar h1 {\n  font-size: 22px;\n}\n#scene .toolbar > div:first-child {\n  flex-wrap: wrap;\n}\n#scene .toolbar {\n  padding: 22px 0;\n}\n.panel {\n  border-radius: 16px;\n}\n.overview {\n  grid-area: overview;\n  isolation: isolate;\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n  gap: 10px;\n  overflow: hidden;\n  background: radial-gradient(ellipse 54% 100% at 103% 48%, #272c17 0%, transparent 90%), #161616;\n}\n.overview:before {\n  content: \"\";\n  position: absolute;\n  inset: -40% -7%;\n  z-index: -1;\n  background: repeating-radial-gradient(\n    circle at 107% 55%,\n    transparent 0px 3.1px,\n    #e8fa8d 3.85px,\n    transparent 4.45px\n  );\n  mask-image:\n    radial-gradient(ellipse 36% 14% at 90% 67%, #0009 10%, transparent 100%),\n    linear-gradient(105deg, transparent 55%, #0003);\n  transform: skewY(-16deg);\n}\n.overview .headline {\n  justify-content: space-between;\n}\n#scene .overview h2 {\n  font-size: 15px;\n  font-weight: 500;\n  color: #c6c6c2;\n}\n.turnover,\n.turnover em,\n.mix,\n.mix-key,\n.mix-key span,\n.completion,\n.dot-key,\n.dot-key span {\n  display: flex;\n  align-items: center;\n}\n.turnover {\n  flex-wrap: wrap;\n  gap: 15px;\n}\n.turnover strong {\n  font-size: clamp(45px, 5.1cqw, 90px);\n  letter-spacing: -0.055em;\n  line-height: 1.14;\n  font-weight: 580;\n}\n.turnover strong span {\n  color: #999a96;\n}\n.turnover em {\n  font-size: 14px;\n  gap: 5px;\n  color: var(--accent);\n  font-style: normal;\n  font-weight: 600;\n}\n.turnover em.neg {\n  color: var(--orange);\n}\n.delta {\n  font-size: 13px;\n  color: var(--muted);\n}\n.delta b {\n  font-weight: 500;\n  color: var(--ink);\n}\n.delta span {\n  margin-left: 16px;\n}\n.mix {\n  gap: 4px;\n  margin-top: 14px;\n  width: 90%;\n  max-width: 960px;\n}\n.mix i {\n  height: 7px;\n  border-radius: 6px;\n  background: var(--tone);\n}\n.mix-key {\n  gap: clamp(14px, 2cqw, 44px);\n  flex-wrap: wrap;\n}\n#scene .mix-key button {\n  flex-direction: column;\n  align-items: start;\n  gap: 3px;\n}\n.mix-key span,\n.dot-key {\n  font-size: 13px;\n  color: #bcbcb7;\n}\n.mix-key span {\n  gap: 6px;\n}\n.mix-key i,\n.queue i,\n.dot-key i {\n  height: 8px;\n  width: 8px;\n  border-radius: 50%;\n}\n.mix-key b {\n  font-size: 14px;\n  font-weight: 550;\n}\n.queue {\n  grid-area: queue;\n  background: transparent;\n  border-color: var(--line);\n  border-width: 0 0 0 1px;\n  border-radius: 0;\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n  padding: calc(var(--pad) + 1px) var(--pad);\n}\n#scene .queue .headline > button {\n  color: var(--accent);\n}\n.completion {\n  gap: 12px;\n  justify-content: space-between;\n  margin: 6px 0;\n}\n.completion strong {\n  font-size: clamp(28px, 2.5cqw, 42px);\n  letter-spacing: -0.045em;\n  font-weight: 560;\n}\n.completion span {\n  font-size: 13px;\n  color: var(--muted);\n}\n.meter {\n  height: 7px;\n  border-radius: 5px;\n  margin: 0 0 14px;\n  background: linear-gradient(to right, #cacac4 var(--share), #343430 var(--share));\n  mask-image: repeating-linear-gradient(\n    90deg,\n    #000 0 calc(5% - 3px),\n    transparent calc(5% - 3px) 5%\n  );\n}\n#scene .queue > button {\n  width: 100%;\n  min-height: 39px;\n  justify-content: flex-start;\n  gap: 11px;\n  font-size: 14px;\n}\n.queue > button + button {\n  border-top: 1px solid #2a2a28 !important;\n}\n.queue button b {\n  margin-left: auto;\n  color: var(--muted);\n  font-weight: 400;\n}\n.queue button span {\n  width: 27%;\n  text-align: right;\n}\n/* Inset both edges of the actual highlight, including keyboard focus. */\n#scene .queue > button,\n#scene .by-channel button,\n#scene .ranked button {\n  margin-inline: -8px;\n  width: calc(100% + 16px);\n  padding-inline: 12px;\n  border-radius: 8px;\n}\n#scene :is(.queue, .by-channel, .ranked) > button:is(:hover, :focus-visible) {\n  background-color: #242423;\n}\n.dashboard .plot svg path[stroke=\"#c1e704\"] {\n  filter: drop-shadow(0 1px 4px #c1e70448);\n}\n.heatmap {\n  display: grid;\n  grid-template-columns: minmax(210px, 20%) minmax(0, 1fr);\n  gap: var(--pad);\n  padding-bottom: calc(var(--pad) - 5px);\n  min-width: 0;\n}\n.dot-key {\n  justify-content: flex-end;\n  gap: 14px;\n  flex-wrap: wrap;\n  margin: 8px 0 25px;\n}\n.dot-key span {\n  gap: 7px;\n}\n\n.dot-key i {\n  border-radius: 2px;\n}\n.hour-scroll {\n  overflow: auto;\n  padding: 6px;\n}\n.hour-columns {\n  display: grid;\n  grid-template-columns: repeat(17, 1fr);\n  gap: clamp(6px, 0.8cqw, 32px);\n  min-width: 720px;\n  align-items: end;\n}\n.bucket {\n  display: grid;\n  gap: 10px;\n  text-align: center;\n  color: var(--muted);\n  font-size: 12px;\n}\n.bucket > div {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 3px;\n  transform: scaleY(-1);\n  width: 100%;\n  max-width: 115px;\n  margin: auto;\n}\n#scene .order-dot {\n  width: 100%;\n  aspect-ratio: 1;\n  border-radius: 22%;\n  background: var(--tone);\n  opacity: 0.6;\n}\n#scene .bucket:is(:hover, :focus-within) .order-dot {\n  opacity: 1;\n}\n.bucket:is(:hover, :focus-within) > div {\n  outline: 1px solid #70706e;\n  outline-offset: 4px;\n  border-radius: 4px;\n}\n#scene .order-dot:is(:hover, :focus-visible) {\n  box-shadow: 0 0 0 2px var(--ink);\n}\n.cell-info {\n  width: max-content;\n  position: fixed;\n  z-index: 20;\n  background: #2c2d29;\n  color: white;\n  box-shadow: 0 4px 22px #0006;\n  border: 1px solid #565653;\n  border-radius: 10px;\n  max-width: calc(100vw - 16px);\n  font-size: 13px;\n  padding: 10px 14px;\n  pointer-events: none;\n}\n@container (max-width:1350px) {\n  #scene .measures button + button {\n    padding-left: 17px;\n  }\n  .measures strong {\n    font-size: 25px;\n  }\n  .measures button > span {\n    font-size: 13px;\n    gap: 6px;\n  }\n  .recent .buyer-cell,\n  .recent .channel-cell {\n    display: none;\n  }\n}\n@container (max-width:1100px) {\n  .recent :is(th, td):nth-last-child(4) {\n    display: none;\n  }\n  #scene .measures button + button {\n    padding-left: 12px;\n  }\n  .measures button > span {\n    flex-wrap: wrap;\n  }\n  #scene .toolbar > div:first-child {\n    gap: 9px;\n  }\n  #scene .toolbar h1 {\n    font-size: 20px;\n  }\n  .mix-key span {\n    font-size: 12px;\n  }\n}\n@container (min-width:861px) and (max-width:960px) {\n  .measures button > span {\n    flex-direction: column;\n    align-items: flex-start;\n    gap: 3px;\n  }\n  .measures strong {\n    font-size: 21px;\n  }\n  #scene .toolbar .range {\n    display: none;\n  }\n}\n@container (max-width:860px) {\n  .dashboard {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    grid-template-areas: \"overview overview\" \"queue queue\" \"trend trend\" \"ranking split\" \"recent recent\";\n  }\n  .dashboard .queue {\n    display: grid;\n    grid-template-columns: 1fr 1fr;\n    column-gap: 20px;\n    grid-template-rows: repeat(3, 1fr);\n    grid-auto-flow: column;\n  }\n  .order-only .dashboard {\n    grid-template-areas: \"overview overview\" \"queue split\" \"trend trend\" \"recent recent\";\n  }\n  .dashboard.no-split {\n    grid-template-areas: \"overview overview\" \"queue ranking\" \"trend trend\" \"recent recent\";\n  }\n  .order-only .dashboard .queue,\n  .dashboard.no-split .queue {\n    display: flex;\n  }\n  .order-only .dashboard.no-split {\n    grid-template-areas: \"overview overview\" \"queue queue\" \"trend trend\" \"recent recent\";\n  }\n\n  .queue {\n    border: 1px solid var(--line);\n    border-radius: 14px;\n    padding: var(--pad);\n  }\n  #scene .queue > button {\n    gap: 6px;\n  }\n}\n@container (max-width:680px) {\n  .dashboard {\n    grid-template-columns: minmax(0, 1fr);\n    grid-template-areas: \"overview\" \"queue\" \"trend\" \"ranking\" \"recent\" \"split\";\n  }\n  .order-only .dashboard {\n    grid-template-areas: \"overview\" \"queue\" \"trend\" \"recent\" \"split\";\n  }\n  .dashboard.no-split {\n    grid-template-areas: \"overview\" \"queue\" \"trend\" \"ranking\" \"recent\";\n  }\n  .order-only .dashboard.no-split {\n    grid-template-areas: \"overview\" \"queue\" \"trend\" \"recent\";\n  }\n  #scene .toolbar {\n    padding: 14px 0;\n  }\n  #scene .toolbar h1 {\n    font-size: 19px;\n  }\n  .toolbar > div:first-child {\n    justify-content: space-between;\n    width: 100%;\n  }\n  .dashboard .queue {\n    display: flex;\n  }\n  .turnover {\n    gap: 10px;\n  }\n  .turnover strong {\n    font-size: clamp(30px, 8.6cqw, 44px);\n  }\n  .turnover em {\n    font-size: 12px;\n  }\n  .mix {\n    margin-top: 6px;\n    width: 100%;\n  }\n  .mix-key {\n    display: grid;\n    grid-template-columns: repeat(2, 1fr);\n    gap: 10px;\n  }\n  #scene .mix-key button {\n    align-items: flex-start;\n  }\n  .dot-key {\n    justify-content: flex-start;\n    gap: 8px;\n    font-size: 12px;\n  }\n\n  .recent :is(td, th).buyer-cell {\n    display: block;\n  }\n  .measures strong {\n    font-size: clamp(17px, 4.8vw, 24px);\n  }\n  #scene .measures button + button {\n    padding-left: 0;\n  }\n}\n@container (max-width:365px) {\n  .measures {\n    grid-template-columns: 1.17fr 0.67fr 1fr;\n    column-gap: 6px;\n  }\n  .toolbar .range {\n    order: 1;\n    width: 100%;\n  }\n}\n\n.cell-status {\n  display: flex;\n  gap: 12px;\n  margin: 6px 0;\n  font-size: 12px;\n  color: #e7e7e6;\n  font-variant-numeric: tabular-nums;\n}\n.cell-status i {\n  display: inline-block;\n  width: 7px;\n  height: 7px;\n  margin-right: 5px;\n  border-radius: 2px;\n}\n.cell-info > span {\n  font-size: 12px;\n  color: #d2d3d0;\n}\n.cell-info b,\n.cell-info span {\n  display: block;\n}\n.cell-info b {\n  margin-bottom: 5px;\n  color: var(--accent);\n}\n\n.matrix-summary {\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  gap: clamp(16px, 2cqw, 52px);\n  border-right: 1px solid var(--line);\n  padding-right: var(--pad);\n}\n.matrix-summary strong {\n  display: block;\n  font-size: clamp(36px, 4.2cqw, 74px);\n  letter-spacing: -0.05em;\n  line-height: 1.35;\n  font-weight: 550;\n}\n#scene .matrix-summary strong small {\n  font-size: 16px;\n  letter-spacing: 0;\n}\n.matrix-summary span {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  font-size: 13px;\n  color: var(--muted);\n}\n.period-change b {\n  color: var(--accent);\n}\n.period-change b.neg {\n  color: var(--orange);\n}\n.matrix-metrics {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: clamp(12px, 1.2cqw, 28px);\n  border-top: 1px solid var(--line);\n  padding-top: var(--pad);\n}\n#scene .matrix-metrics button {\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 0;\n}\n.matrix-metrics b {\n  font-size: clamp(22px, 1.7cqw, 34px);\n  letter-spacing: -0.03em;\n  font-weight: 530;\n}\n.matrix-chart {\n  align-self: center;\n  min-width: 0;\n}\n.dispatch-list .headline {\n  margin-bottom: 14px;\n}\n#scene .dispatch {\n  background: #273015;\n  color: var(--accent);\n  padding: 4px 10px;\n  font-size: 12px;\n  border: 1px solid #455421;\n  border-radius: 20px;\n}\n#scene .dispatch:hover {\n  color: var(--canvas);\n  background: var(--accent);\n}\n@container (max-width:1050px) {\n  .heatmap {\n    display: block;\n  }\n  .matrix-summary {\n    flex-direction: row;\n    align-items: center;\n    border: 0;\n    border-bottom: 1px solid var(--line);\n    padding: 0 0 14px;\n    margin-bottom: 14px;\n    justify-content: space-between;\n  }\n  .matrix-metrics {\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n    gap: 12px;\n    flex-basis: 70%;\n    border: 0;\n    padding: 0;\n  }\n}\n@container (max-width:680px) {\n  .matrix-summary {\n    padding: 0 0 18px;\n  }\n  .matrix-metrics {\n    grid-template-columns: repeat(2, 1fr);\n    flex-basis: 57%;\n    gap: 8px;\n    border-left: 1px solid var(--line);\n    padding-left: 10px;\n  }\n  .matrix-summary span {\n    font-size: 12px;\n  }\n  .matrix-metrics b {\n    font-size: 18px;\n  }\n  .matrix-summary strong {\n    font-size: 30px;\n  }\n  .matrix-summary .period-change {\n    flex-wrap: wrap;\n  }\n  .matrix-chart .headline {\n    align-items: start;\n    flex-direction: column;\n    gap: 0;\n  }\n  .matrix-chart .dot-key {\n    margin: 0 0 8px;\n  }\n}\n\n/* Stable order columns. Reserve room for the product thumbnail in narrow tables. */\n@media (min-width: 681px) {\n  .orders #results {container: orders / inline-size}\n  .orders #results table {table-layout: fixed}\n  .orders #results th:first-child {width: 13%}\n  .orders #results table:has(td.sku-cell) th:nth-child(2) {width: 21%}\n  .orders #results th:nth-last-child(4) {width: 15%}\n  .orders #results th:nth-last-child(3) {width: 14%}\n  .orders #results th:nth-last-child(2) {width: 13%}\n  .orders #results th:last-child {width: 40px}\n  @container orders (max-width: 744px) {\n    .orders #results th:first-child {width: 86px}\n    .orders #results table:has(td.sku-cell) th:nth-child(2) {width: 145px}\n    .orders #results th:nth-last-child(4) {width: 110px}\n    .orders #results th:nth-last-child(3) {width: 90px}\n    .orders #results th:nth-last-child(2) {width: 86px}\n  }\n}\n/* All editions share the store palette, typography and toolbar. */\n#scene { font-variant-numeric: tabular-nums; }\n#scene .toolbar > div:first-child { gap: clamp(10px, 1.15cqw, 22px); flex-direction:row; align-items:center; }\n.editions {\n  display: inline-flex; align-items: center; padding: 3px;\n  background: var(--paper); border-radius: 10px; box-shadow: inset 0 0 0 1px var(--line);\n}\n.editions button {\n  border: 0; background: transparent; color: var(--muted);\n  font-size: 13px; font-weight: 500; padding: 0 13px; min-height: 32px; border-radius: 7px;\n}\n.editions button:hover { color: var(--ink); }\n.editions button[aria-pressed=true] {\n  background: #353534; color: var(--ink); box-shadow: 0 1px 3px #0006, inset 0 1px #ffffff12;\n}\n.editions button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\n#scene .toolbar .filters, .editions { flex: none; }\n#order-pages:not(:empty) { margin: 8px calc(0px - var(--pad)) calc(0px - var(--pad)); }\n#order-pages { overflow: hidden; border-radius: 0 0 16px 16px; }\n\n/* Reflow the same evidence into one sales and fulfillment view. */\n.workbench {\n  --rail: clamp(329px, 31.5cqw, 1060px);\n  display: grid; grid-template-columns: minmax(0,1fr); gap: var(--gap);\n}\n.sales-board, .details-row {\n  display: grid; gap: var(--gap);\n  grid-template-columns: var(--rail) minmax(0,1fr);\n}\n.sales-board { grid-template-areas: \"amount trend\" \"queue trend\"; grid-template-rows: auto 1fr; }\n[data-widget] { min-width: 0; }\n[data-widget=\"card-texture\"] { grid-area: amount; }\n[data-widget=\"card-texture\"] > div { height: 100%; }\n.sales-board .queue {\n  border: 1px solid #2d2d2b; background: var(--paper); border-radius: 16px;\n  padding: clamp(17px, 1.6cqw, 40px); gap: 3px;\n}\n.sales-board .completion { gap: 6px; }\n.sales-board .meter { height: 8px; margin: 4px 0 10px; }\n.sales-board .queue .headline { margin-bottom: 2px; }\n#scene .sales-board .queue > button {\n  min-height: clamp(38px, 3.3cqw, 55px); gap: clamp(6px, .8cqw, 14px);\n}\n.sales-board .queue button span { width: max(70px, 26%); }\n.sales-board .trend { padding: clamp(19px,1.8cqw,42px) clamp(24px,2cqw,55px); }\n.trend-title { margin: -3px 0 clamp(15px,1.6cqw,34px); }\n.sales-board .measures { grid-template-columns: 1.07fr .95fr 1fr; }\n#scene .sales-board .measures button { gap: 8px; border-radius: 0; }\n#scene .sales-board .measures button + button { padding-left: clamp(16px,2cqw,46px); }\n.sales-board .measures strong { font-size: clamp(25px, 2.65cqw, 53px); letter-spacing: -.045em; font-weight: 560; }\n.sales-board .plot { min-height: clamp(184px,15cqw,372px); margin-right: 14px; }\n.sales-board .plot-head { margin: clamp(18px,1.6cqw,26px) 0 22px; }\n.sales-board .plot svg path[stroke]:not([stroke-dasharray]) { filter: drop-shadow(0 0 4px #c1e70440); }\n.contribution { margin-top: clamp(16px,1.6cqw,36px); }\n.contribution .mix { width: 100%; max-width: none; margin: 0 0 10px; }\n.contribution .mix-key { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; }\n#scene .contribution .mix-key button {\n  align-items: flex-start; padding-block: 3px; min-height: 42px;\n}\n.contribution .mix-key b { font-size: clamp(15px,1.27cqw,26px); letter-spacing: -.02em; }\n.details-row { grid-template-areas: \"split recent\"; }\n.details-row.single { grid-template-columns: minmax(0,1fr); grid-template-areas: \"recent\"; }\n.details-row .breakdown { margin-top: 10px; }\n.details-row .donut { width: min(198px, 56%); }\n#scene .details-row .by-channel button { gap: 9px; }\n#scene .shelf .headline { margin-bottom: clamp(16px,1.65cqw,30px); }\n.shelf-row {\n  display: grid; grid-template-columns: repeat(5,minmax(0,1fr));\n  --spacing: clamp(13px,1.6cqw,42px);\n  gap: calc(2 * var(--spacing));\n}\n#scene .shelf-row button {\n  position: relative; display: grid; align-content: space-between; justify-content: stretch;\n  text-align: left; gap: 14px; padding: 8px; margin: -8px; border-radius: 10px;\n}\n#scene .shelf-row button + button::before {\n  content: \"\"; position: absolute; left: calc(8px - var(--spacing)); top: 8px; bottom: 8px;\n  width: 1px; background: var(--line);\n}\n#scene .shelf-row button:is(:hover,:focus-visible) { background: var(--soft); }\n.sku-top, .sku-stat { display: flex; align-items: center; gap: clamp(9px,1cqw,19px); }\n.sku-top > span:first-of-type { display: grid; gap: 4px; }\n.sku-top b { font-size: clamp(14px,1.14cqw,21px); font-weight: 570; }\n.sku-top .rank { align-self: flex-start; margin-left: auto; color: var(--muted); font-size: 12px; }\n.shelf .product-image { width: clamp(43px,4.65cqw,88px); border-radius: 20%; }\n.sku-stat { align-items: baseline; justify-content: space-between; gap: 5px; }\n.sku-stat strong { font-weight: 535; letter-spacing: -.038em; font-size: clamp(19px,1.68cqw,36px); }\n.sku-track { display: block; height: 4px; background: var(--line); border-radius: 4px; }\n.sku-track i { display: block; background: var(--accent); border-radius: inherit; height: 100%; }\n\n/* Product leader and change over the same preceding interval. */\n.leading-item {\n  display: grid; grid-template-columns: minmax(0,1fr) minmax(300px, 29%);\n  gap: var(--gap); margin-bottom: var(--gap);\n}\n.leading-detail { display: flex; align-items: center; gap: clamp(15px,1.7cqw,35px); padding: var(--pad) 0; }\n.leading-detail .product-image { width: clamp(87px,9cqw,158px); border-radius: 19%; }\n.lead-copy { flex-shrink: 0; }\n#scene .lead-copy h2 { font-size: clamp(24px,2.5cqw,48px); letter-spacing: -.05em; font-weight: 550; }\n.lead-copy span { font-size: 13px; color: var(--muted); }\n#scene .lead-copy small { color: var(--accent); }\n.leading-detail dl { flex: 1; display: grid; grid-template-columns: repeat(3,1fr); margin: 0; padding-left: 2cqw; }\n.leading-detail dl div { display: grid; align-content: center; gap: 7px; border-left: 1px solid var(--line); padding-left: 1.5cqw; }\n.leading-detail dt { font-size: 13px; color: var(--muted); }\n.leading-detail dd { margin: 0; font-size: clamp(19px,1.74cqw,36px); font-weight: 550; letter-spacing: -.03em; }\n[data-widget=live-income] > div { height: 100%; min-height: 166px; }\n[data-widget=dc-money] { margin-bottom: var(--gap); }\n#scene[data-layout=new] .heatmap { grid-template-columns: minmax(310px, 28%) minmax(0,1fr); }\n#scene[data-layout=new] .matrix-summary { gap: 19px; }\n#scene[data-layout=new] .matrix-summary > div:first-child {\n  display: grid; align-items: center; grid-template-columns: 1fr auto;\n}\n#scene[data-layout=new] .matrix-summary strong { font-size: clamp(28px, 3cqw, 54px); grid-row: 1/3; grid-column: 2; }\n#scene[data-layout=new] .bucket.highlight {\n  background: color-mix(in srgb, var(--accent) 7%, transparent);\n  border-radius: 8px;\n}\n#scene[data-layout=new] .bucket.highlight :is(small,span) { color: var(--accent); font-weight: 600; }\n#scene[data-layout=new] .matrix-summary [data-widget] { flex: initial; display: block; min-width: 0; }\n\n@container (max-width: 1130px) {\n  .sku-top .rank { display: none; }\n  .shelf-row { --spacing: 11px; }\n  #scene .toolbar .range { display: flex; font-size: 12px; }\n  #scene .toolbar .about { font-size: 0; gap: 0; }\n  .sales-board .measures button > span { gap: 6px; font-size: 13px; }\n  .sales-board .measures em { font-size: 11px; }\n  #scene .details-row .recent :is(.channel-cell, .buyer-cell) { display: none; }\n  .leading-detail dl { padding-left: 0; }\n}\n@container (max-width: 1050px) {\n  #scene[data-layout=new] .heatmap { grid-template-columns: minmax(0,1fr); }\n  #scene[data-layout=new] .matrix-summary {\n    display: grid; grid-template-columns: 1fr 1fr; border-right: 0;\n    border-bottom: 1px solid var(--line); padding-right: 0; padding-bottom: var(--pad);\n  }\n  #scene[data-layout=new] .matrix-summary [data-widget] { grid-column: 2; grid-row: 1/3; }\n  #scene[data-layout=new] .matrix-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n}\n@container (max-width: 990px) {\n  .sales-board { grid-template-columns: minmax(0,1fr) minmax(0,1fr); grid-template-areas: \"amount queue\" \"trend trend\"; grid-template-rows: auto auto; }\n  #scene .sales-board .queue { display: grid; grid-template-columns: 1fr 1fr; gap: 0 10px; padding: 11px 16px; }\n  .sales-board .queue .headline, .sales-board .meter { grid-column: 1/-1; }\n  .sales-board .queue .completion { grid-column: 1/-1; margin: 3px 0; }\n  .sales-board .meter { margin: 3px 0 5px; height: 6px; }\n  #scene .sales-board .queue > button { grid-column: 1/-1; min-height: 29px; font-size: 13px; }\n  .details-row { grid-template-columns: minmax(0,1fr); grid-template-areas: \"split\" \"recent\"; }\n  .details-row .breakdown { display: grid; grid-template-columns: minmax(135px, 1fr) 2fr; gap: 25px; }\n  .details-row .donut { width: min(158px,100%); }\n  #scene .details-row .recent :is(.channel-cell, .buyer-cell) { display: table-cell; }\n  .leading-detail dl { grid-column: 1/-1; }\n  .leading-detail dl div:first-child { padding-left: 0; border: none; }\n  .leading-detail { display: grid; grid-template-columns: auto 1fr; gap: 12px; padding: 0; }\n  .sales-board .measures button > span { flex-direction: row; align-items:center; }\n}\n@container (max-width: 1040px) {\n  #scene .toolbar { flex-direction: column; align-items: stretch; gap: 12px; }\n  #scene .toolbar .filters { justify-content: flex-start; }\n  #scene .toolbar .filters button.lime { margin-left: auto; }\n  #scene .toolbar > div:first-child { justify-content: flex-start; }\n  #scene .toolbar .about { margin-left: auto; font-size: 12px; gap: 6px; }\n  #scene .toolbar .range { display: flex; }\n}\n@container (max-width: 905px) {\n  .shelf-row { grid-template-columns: 1fr; gap: 0; }\n  #scene .shelf-row button {\n    grid-template-columns: 1fr 1fr auto; align-items: center; padding: 11px 6px; margin: 0;\n    gap: 15px;\n  }\n  #scene .shelf-row button + button { border-top: 1px solid var(--line); }\n  #scene .shelf-row button + button::before { display: none; }\n  .sku-stat { grid-column: 3; grid-row: 1; flex-direction: column; align-items: flex-end; }\n  .sku-stat strong { font-size: 16px; }\n  .sku-track { grid-column: 2; grid-row: 1; margin-right: 14px; }\n  .sku-top .rank { display: block; order: -1; margin-left: 0; align-self: center; }\n}\n@container (max-width: 680px) {\n  .sales-board { grid-template-columns: minmax(0,1fr); grid-template-areas: \"amount\" \"trend\" \"queue\"; }\n  .sales-board .trend { padding: 16px; }\n  .sales-board .plot { margin-left: 42px; font-size: 10px; min-height: 154px; }\n  .sales-board .measures strong { font-size: clamp(16px, 4.65cqw, 23px); }\n  #scene .sales-board .measures button + button { padding-left: 0; }\n  .sales-board .measures { grid-template-columns: 1.15fr .75fr 1fr; }\n  .sales-board .measures button > span { font-size: 12px; }\n  .contribution .mix-key { grid-auto-flow: row; grid-template-columns: repeat(2, 1fr); }\n  #scene .sales-board .queue > button { min-height: 44px; }\n  .details-row .breakdown { display:flex; }\n  #scene .details-row .recent :is(.channel-cell, .buyer-cell) { display: none; }\n  .leading-item { grid-template-columns: minmax(0,1fr); }\n  .leading-detail { padding: 8px; }\n  .leading-detail dl div { padding-left: 12px; }\n  #scene[data-layout=new] .matrix-summary { display:flex; flex-direction:column; align-items:stretch; }\n  #scene[data-layout=new] .matrix-summary [data-widget] { order: 3; }\n  #scene .shelf-row button { grid-template-columns: 1fr auto; }\n  .sku-track { display:none; }\n  .sku-stat { grid-column: 2; }\n}\n@container (max-width: 510px) {\n  #scene .toolbar .range { order: 2; width: 100%; }\n  #scene .toolbar .filters { flex-wrap: wrap; gap: 10px; }\n  .editions button { font-size: 12px; min-height: 28px; padding: 0 10px; }\n  #scene .toolbar .segment { flex: 1 0 100%; }\n  #scene .toolbar .segment button { flex: 1; }\n  #scene .toolbar .filters #channel { flex: 1 1 125px; }\n  #scene .toolbar .filters .lime { flex: 1 0 119px; white-space: nowrap; }\n  .sales-board .measures button > span { flex-direction:column; align-items:flex-start; }\n}\n@container (max-width: 340px) {\n  #scene .toolbar .about { font-size: 0; gap: 0; padding-inline: 4px; }\n  .sku-top .rank { display:none; }\n  .sales-board .measures button > span { font-size: 11px; }\n  #scene .sales-board .queue > button { gap: 6px; }\n  .sales-board .queue button span { width: 65px; }\n  .leading-detail .product-image { width: 70px; }\n}\n\n/* Version tools use the free space alongside the scope, never over the charts. */\n#scene .toolbar .reuse {\n  display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--muted);white-space:nowrap;\n}\n#scene .toolbar .reuse:hover {color:var(--ink)}\n#scene #receipt .usage {font-variant-numeric:tabular-nums}\n#scene #receipt .usage dd {color:var(--muted);font-size:12px}\n@container (min-width: 1040px) and (max-width: 1230px) {\n  #scene .toolbar :is(.reuse,.about) {font-size:0;gap:0;padding-inline:3px}\n  #scene .toolbar .range {font-size:12px}\n  .editions button {padding-inline:9px}\n}\n@container (min-width: 1110px) and (max-width: 1230px) {\n  #scene .toolbar .reuse {font-size:12px;gap:5px}\n}\n@container (max-width: 680px) {\n  #scene .toolbar .range {order:1;width:auto;font-size:12px}\n  #scene .toolbar :is(.about,.reuse) {order:2}\n  #scene .toolbar .editions {margin-left:auto}\n  #scene .toolbar > div:first-child {display:grid;grid-template-columns:auto 1fr auto auto;gap:10px 8px}\n  #scene .toolbar .editions {grid-column:2/-1}\n  #scene .toolbar .range {grid-column:1/3}\n}\n@container (max-width: 400px) {\n  .editions button {padding-inline:7px}\n  #scene .toolbar :is(.about,.reuse) {padding-inline:2px}\n  #scene .toolbar .about {font-size:0;gap:0}\n  #scene .toolbar h1 {font-size:18px}\n}\n/* Shared source for isolated and scoped native business components. */\n#scene[data-kind] {\n  font: 14px/1.5 -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\n  color:var(--ink); --paper:var(--surface); --field-bg:var(--control);\n  --compare:var(--chart-2); --lilac:var(--compare); --orange:var(--chart-3);\n  --pad:clamp(15px,4cqi,22px); --gap:var(--business-gap,clamp(12px,3cqi,18px));\n  font-variant-numeric:tabular-nums; text-align:left; width:100%;\n}\n#scene .ui-frame {min-width:0}\n[data-density=compact] #scene[data-kind] {\n  --business-pad-block:12px;--business-pad-inline:12px;--business-head-height:26px;--gap:10px;\n}\n[data-appearance~=panelInset] #scene[data-kind] {\n  --business-pad-block:var(--orbit-panelInset);--business-pad-inline:var(--orbit-panelInset);\n}\n[data-distribution] #scene[data-kind] .ui-frame>.panel {\n  justify-content:var(--business-distribution);\n}\n[data-distribution] #scene[data-kind] .panel>:is(.breakdown,.ranked) {\n  align-content:var(--business-distribution);\n}\n[data-distribution] #scene[data-kind] .panel>.breakdown {\n  align-items:center;justify-content:var(--business-distribution);\n}\n[data-distribution] #scene[data-kind] .breakdown>.by-channel {width:100%}\n/* Only stretch a pair of charts when its owner supplies the grid row height.\n   Let the chart and the legend absorb that space instead of painting the host. */\n#scene:is([data-kind=ui-trend],[data-kind=ui-donut]),\n#scene:is([data-kind=ui-trend],[data-kind=ui-donut]) > .ui-frame,\n#scene:is([data-kind=ui-trend],[data-kind=ui-donut]) > .ui-frame > .panel {\n  height:var(--business-fill-height,auto);\n}\n/* The host grid owns exterior spacing. The demo .split/.headline rules are for\n   nested sections and must never move a mounted card or lower its title. */\n#scene[data-kind] .ui-frame > .panel {\n  margin:0;grid-area:auto;justify-content:flex-start;\n  padding:var(--business-pad-block,20px) var(--business-pad-inline,var(--pad));\n}\n#scene[data-kind] .ui-frame > .panel > .headline {\n  margin-top:0;min-height:var(--business-head-height,32px);color:var(--ink);\n}\n#scene[data-kind] .ui-frame > .panel > .headline h2 {margin:0;overflow-wrap:anywhere;font-size:16px;line-height:24px}\n#scene[data-kind=ui-donut] .split {gap:var(--gap)}\n#scene[data-kind=ui-donut] .breakdown {padding:0;min-width:0}\n#scene[data-kind=ui-donut] .by-channel {min-width:0}\n#scene[data-kind=ui-donut] .by-channel button {height:auto;overflow-wrap:anywhere;white-space:normal}\n#scene[data-kind=ui-donut] .by-channel button :is(b,span,svg,i) {white-space:nowrap;flex-shrink:0}\n@container surface (min-width:560px) {\n  #scene[data-kind=ui-donut] .breakdown {\n    display:var(--business-donut-layout,grid);grid-template-columns:minmax(140px,32%) minmax(0,1fr);\n    flex-direction:column;gap:var(--gap);align-items:center;\n  }\n  #scene[data-kind=ui-donut] .breakdown .donut {width:min(100%,var(--business-donut-size,190px))}\n  #scene[data-kind=ui-donut] .breakdown .by-channel {width:100%}\n}\n#scene[data-kind] .ui-frame:has(> #feedback) {min-height:16px}\n#scene[data-kind] select {color:var(--ink); background-color:var(--field-bg)}\n#scene[data-kind] :is(input,select,.panel,td,th,.segment,.ranked button,#receipt):not(.oe-shell>input) {border-color:var(--line)}\n#scene[data-kind] .segment {width:fit-content;max-width:100%;flex-wrap:wrap}\n#scene[data-kind] .segment button {border-radius:7px}\n#scene[data-kind] .segment [aria-pressed=true] {background:var(--raised);color:var(--ink);box-shadow:var(--control-shadow)}\n#scene[data-kind] .segment button[aria-pressed=false],#scene[data-kind] .series {color:var(--muted)}\n/* Mutually exclusive counts share one denominator. For small populations one\n   illuminated tick is one record. Larger populations use a continuous scale. */\n#scene[data-kind] .segment[data-variant=counts] {\n  width:100%;padding:0;align-items:stretch;gap:clamp(6px,1.1cqi,16px);\n  background:none;box-shadow:none;\n}\n#scene[data-kind] .segment[data-variant=counts] button[data-shop] {\n  flex:1 1 150px;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) fit-content(48%);\n  gap:clamp(10px,1.25cqi,18px) 6px;padding:clamp(13px,1.5cqi,20px);text-align:start;\n  font-size:14px;line-height:1.35;font-weight:550;color:var(--ink);overflow-wrap:anywhere;\n  background:var(--surface);border:1px solid var(--line);border-radius:var(--orbit-radius,14px);box-shadow:none;\n}\n#scene[data-kind] .segment[data-variant=counts] button:enabled:hover {\n  background:color-mix(in srgb,var(--count-color) 6%,var(--surface));\n  border-color:color-mix(in srgb,var(--count-color) 42%,var(--line));\n}\n#scene[data-kind] .segment[data-variant=counts] button[aria-pressed=true] {\n  background:color-mix(in srgb,var(--count-color) 14%,var(--surface));\n  border-color:color-mix(in srgb,var(--count-color) 78%,var(--ink));\n}\n#scene[data-kind] .segment[data-variant=counts] button:focus-visible {outline:2px solid var(--ink);outline-offset:-4px}\n#scene[data-kind] .count-label {display:flex;align-items:center;gap:clamp(6px,.85cqi,12px)}\n#scene[data-kind] .count-label svg {\n  width:34px;height:34px;padding:6px;border-radius:10px;\n  color:color-mix(in srgb,var(--count-color) 84%,var(--ink));\n  background:color-mix(in srgb,var(--count-color) 12%,transparent);\n}\n#scene[data-kind] .count-label + strong {\n  font:inherit;font-size:clamp(22px,2.4cqi,32px);font-weight:620;line-height:1.1;letter-spacing:-.035em;\n  text-align:end;font-variant-numeric:tabular-nums;\n}\n#scene[data-kind] .count-track {\n  grid-column:1/-1;align-self:end;height:5px;border-radius:2px;\n  background:color-mix(in srgb,var(--ink) 10%,transparent);\n}\n#scene[data-kind] .count-track::before {\n  content:\"\";display:block;width:var(--share);height:100%;background:var(--count-color);border-radius:inherit;\n}\n@container (width >= 800px) {\n  #scene[data-kind] .count-track {\n    mask:linear-gradient(to right,#000 calc(100% - 2px),transparent 0) left / calc(100% / var(--steps)) 100% repeat-x;\n  }\n}\n@container (width < 800px) {\n  #scene[data-kind] .segment[data-variant=counts] button[data-shop] {\n    flex-basis:82px;gap:8px;padding:10px;font-size:13px;grid-template-columns:fit-content(50%) minmax(0,1fr);\n  }\n  #scene[data-kind] .count-label {grid-column:1/-1;gap:4px}\n  #scene[data-kind] .count-label svg {width:18px;height:18px;background:none;padding:0}\n  #scene[data-kind] .count-track {grid-column:2;align-self:center;height:4px}\n}\n@media (forced-colors:active) {\n  #scene[data-kind] .segment[data-variant=counts] button[aria-pressed=true] {border-color:Highlight;outline:1px solid Highlight}\n}\n@container (width < 440px) {\n  #scene[data-kind] .segment[data-variant=counts] button[data-shop] {\n    flex-basis:max(78px,33.33% - 5px);padding:8px;font-size:12px;gap:6px;\n  }\n}\n#scene[data-kind] button.series::before {border-color:var(--compare)}\n#scene[data-kind] .order-filters label {width:auto;flex:1 1 180px;min-width:0}\n#scene[data-kind] .order-filters input {min-width:0;color:var(--ink)}\n#scene[data-kind] .order-filters input::placeholder {color:var(--muted)}\n#scene[data-kind] .order-filters [data-shop=clear] {background:var(--soft);color:var(--ink)}\n#scene[data-kind] .order-filters select {max-width:100%}\n#scene[data-kind] #receipt {inset:0; margin:auto; width:min(430px,calc(100vw - 26px)); background:var(--surface)}\n#scene[data-kind] #receipt .headline button {background:var(--soft)}\n#scene[data-kind] #receipt :is(dt,p) {color:var(--muted)}\n#scene[data-kind] [data-shop].lime {background:var(--accent);color:var(--on-accent)}\n#scene[data-kind] [data-shop].lime:hover {filter:brightness(1.06)}\n#scene[data-kind] .measures button {min-width:0;color:var(--ink);border-color:var(--line)}\n#scene[data-kind] .measures button[aria-pressed=true] strong {color:var(--accent)}\n#scene[data-kind] .measures button > span {flex-wrap:wrap}\n#scene[data-kind] .measures strong {font-size:clamp(16px,3.3cqw,34px);overflow-wrap:anywhere}\n/* A fourth measure must not fall alone below the sample's three-column grid.\n   Align the label and value independently when a comparison wraps. */\n#scene[data-kind=ui-trend] .measures {\n  grid-template-columns:repeat(var(--measure-count,3),minmax(0,1fr));\n  gap:8px;\n}\n#scene[data-kind=ui-trend] .measures button {\n  padding:9px 8px;border:0;border-radius:9px;box-shadow:none;\n  justify-content:space-between;gap:6px;\n}\n#scene[data-kind=ui-trend] .measures button>span {font-size:12px;gap:5px;align-items:baseline;line-height:18px}\n#scene[data-kind=ui-trend] .measures button em {position:static;font-size:11px;white-space:nowrap}\n#scene[data-kind=ui-trend] .measures button[aria-pressed=true] {background:color-mix(in srgb,var(--accent) 9%,var(--paper))}\n#scene[data-kind=ui-trend] .measures button:hover:not([aria-pressed=true]) {background:color-mix(in srgb,var(--accent) 6%,var(--paper))}\n#scene[data-kind=ui-trend] .measures[data-single] {\n  display:flex;align-items:baseline;flex-wrap:wrap;margin:0;overflow-wrap:anywhere\n}\n#scene[data-kind=ui-trend] .measures[data-single] > span {color:var(--muted);font-size:13px}\n#scene[data-kind=ui-trend] .measures[data-single] em {position:static;white-space:nowrap}\n#scene[data-kind=ui-trend] .measures .neutral {color:var(--muted)}\n#scene[data-kind=ui-trend] .measures .neg {color:var(--danger-ink,var(--orange))}\n#scene[data-kind=ui-trend] .measures .pos {color:var(--success-ink,var(--accent))}\n#scene[data-kind] :is(.ranked,.measures,.by-channel) button:focus-visible {outline:2px solid var(--accent);outline-offset:1px}\n@container (max-width:699px) {\n #scene[data-kind=ui-trend] .measures:has(> :nth-child(4)) {grid-template-columns:repeat(2,minmax(0,1fr))}\n}\n@container (max-width:520px) {\n #scene[data-kind=ui-trend] .measures,\n #scene[data-kind=ui-trend] .measures:has(> :nth-child(4)) {\n   grid-template-columns:1fr;gap:3px;\n   /* Keep text on the panel axis. A custom flush panel cannot donate space. */\n   margin-inline:clamp(-8px,4px - var(--business-pad-inline,var(--pad)),0px);\n }\n #scene[data-kind=ui-trend] .measures button {\n   padding:10px 8px;min-height:48px;flex-direction:row;align-items:center;flex-wrap:wrap\n }\n #scene[data-kind=ui-trend] .measures button > span {padding:0;flex-direction:column;align-items:flex-start;gap:2px}\n}\n/* Standalone charts share a sheet with compact progress ticks. Keep axes clear. */\n#scene[data-kind] .trend .plot {overflow:visible}\n#scene[data-kind=ui-trend] .measures + .plot {margin-top:22px}\n#scene[data-kind=ui-trend] .selected-point {\n  display:flex;gap:6px 20px;flex-wrap:wrap;align-items:baseline;overflow-wrap:anywhere;\n  font-size:13px;color:var(--muted);line-height:1.45;font-variant-numeric:tabular-nums\n}\n#scene[data-kind=ui-trend] .selected-point:empty {display:none}\n#scene[data-kind=ui-trend] .selected-point strong {font-weight:600;color:var(--ink)}\n#scene[data-kind=ui-trend] .selected-point span:first-child strong {font-size:var(--orbit-valueSize,21px)}\n#scene[data-kind=ui-trend] .selected-point[data-side=bottom] {margin-top:38px}\n#scene[data-kind=ui-trend] .selected-point + .plot {margin-top:22px}\n#scene[data-kind=ui-trend] .series.prior::before {border-top:2px dashed var(--compare)}\n/* A preview is temporary. The committed day owns the idle marker, including\n   after a pointer click where the button is focused without :focus-visible. */\n/* Hover may have been caused by navigation under a stationary cursor. */\n#scene[data-kind=ui-trend] .points button:not([data-preview],:focus-visible) :is(i,.day-tip),\n#scene[data-kind=ui-trend] .points button:not([data-preview],:focus-visible)::before {display:none}\n#scene[data-kind=ui-trend] .points:not(:has([data-preview]:hover,:focus-visible)) [aria-current] i {display:block}\n#scene[data-kind=ui-trend] .points i {\n  border-color:var(--paper);box-shadow:0 0 0 4px color-mix(in srgb,var(--accent) 18%,transparent)\n}\n#scene[data-kind=ui-trend] .points button::before {border-color:var(--muted)}\n#scene[data-kind=ui-trend] .points [aria-current]:not(:has(i))::before {display:block;content:\"\"}\n#scene[data-kind=ui-trend] .points:has([data-preview]:is(:hover,:focus-visible)) button:not([data-preview]) :is(i,.day-tip),\n#scene[data-kind=ui-trend] .points:has([data-preview]:is(:hover,:focus-visible)) button:not([data-preview])::before {display:none}\n#scene[data-kind=ui-trend] .day-tip {\n  color:var(--ink);background:var(--raised);border-color:var(--line);box-shadow:var(--control-shadow)\n}\n#scene[data-kind=ui-trend] .day-tip span {color:var(--muted)}\n@container surface (min-width:600px) {\n  #scene[data-kind=ui-trend] .trend .plot {min-height:var(--business-plot-min,clamp(192px,15vw,335px))}\n}\n#scene[data-kind] .trend .plot .ticks {background:none;mask:none;overflow:visible}\n#scene[data-kind] .trend .plot .ticks span {white-space:nowrap;width:max-content}\n#scene[data-kind] .trend .plot .datelines span {width:max-content;white-space:nowrap}\n#scene[data-kind] .trend .segment {background:var(--soft)}\n#scene[data-kind] .ticks div {border-color:var(--line)}\n#scene[data-kind] :is(.ticks,.datelines,.by-channel button span,.units,.ordinal,.measures button>span,.ranked small,.ranked .unit) {color:var(--muted)}\n#scene[data-kind] .completion {display:flex;flex-wrap:wrap;align-items:center}\n#scene[data-kind] .completion span {color:var(--muted)}\n#scene[data-kind] .meter {background:linear-gradient(to right,var(--ink) var(--share),var(--line) var(--share))}\n#scene[data-kind] .s0 {color:var(--warning-ink,var(--ink)); background:var(--warning-soft,var(--soft))}\n#scene[data-kind] .s1 {color:var(--chart-2-ink,var(--ink));background:color-mix(in srgb,var(--chart-2) 12%,transparent)}\n#scene[data-kind] .s2 {color:var(--success-ink,var(--ink));background:var(--success-soft,var(--soft))}\n#scene[data-kind] .ranked button:is(:hover,:focus-visible),#scene[data-kind] .by-channel button:is(:hover,:focus-visible){background:var(--soft)}\n#scene[data-kind] .by-channel button {gap:10px;padding-inline:var(--orbit-rowInset,12px)}\n#scene[data-kind] .ranked button:not(:has(.product-image)) {grid-template-columns:24px minmax(0,1fr) auto auto}\n#scene[data-kind] .ranked > button {box-shadow:none;border-radius:0;padding-inline:var(--orbit-rowInset,12px)}\n#scene[data-kind] .ranked > button + button {border-top:1px solid var(--line)}\n/* Measured rankings may contain one field, nine records or no image. */\n#scene[data-kind] .measure-rank .ranked button {\n  display:flex;gap:clamp(6px,1.5cqi,20px);min-width:0;white-space:normal;\n  padding-block:10px;align-items:center;\n}\n#scene[data-kind] .measure-rank img {width:clamp(34px,6cqi,54px);height:auto;object-fit:contain;flex:none}\n#scene[data-kind] .measure-rank .pname {width:auto;flex:1;min-width:0}\n#scene[data-kind] .measure-rank :is(.pname,.pvalue) b {font-size:clamp(13px,1.5cqi,16px)}\n#scene[data-kind] .measure-rank .pvalue {max-width:40%;white-space:normal}\n#scene[data-kind] .measure-rank .shelf-row {\n  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:12px;\n}\n#scene[data-kind] .measure-rank .shelf-row button {\n  display:flex;flex-direction:column;align-items:stretch;justify-content:space-between;\n  margin:0;min-width:0;white-space:normal;text-align:left;border:1px solid var(--line);\n}\n#scene[data-kind] .measure-rank .shelf-row button::before {display:none}\n#scene[data-kind] .measure-rank .sku-top {display:flex;min-width:0}\n#scene[data-kind] .measure-rank .sku-top span {min-width:0;overflow-wrap:anywhere}\n#scene[data-kind] .measure-rank .sku-top .rank {display:block;flex:none}\n#scene[data-kind] .measure-rank .sku-stat {flex-wrap:wrap;align-items:baseline;overflow-wrap:anywhere}\n#scene[data-kind=ui-ranking] .ranking > .ranked:first-child {margin-top:0}\n[data-placement=inline] #scene[data-kind=ui-ranking] .ranked > button {margin-inline:0;width:100%}\n#scene[data-kind=ui-ranking] .ranked :is(.product-share,.channel-share) {display:grid}\n#scene[data-kind=ui-ranking] .product-share .strip {background:var(--line)}\n#scene[data-kind=ui-ranking] .legend {display:flex;flex-wrap:wrap}\n/* Give the complete scale its own line when the value and name need space. */\n@container(max-width:750px) {\n #scene[data-kind=ui-ranking] .catalog .ranked button {\n   flex-wrap:wrap;gap:8px;white-space:normal;min-width:0\n }\n #scene[data-kind=ui-ranking] .catalog .pname {flex:1;min-width:0}\n #scene[data-kind=ui-ranking] .catalog .pvalue {max-width:40%;white-space:normal}\n #scene[data-kind=ui-ranking] .catalog .ranked button :is(.product-share,.channel-share) {\n   order:1;flex:0 0 100%;grid-template-columns:minmax(0,1fr) fit-content(66%);align-items:center;gap:10px\n }\n #scene[data-kind=ui-ranking] .product-share small {min-width:0;overflow-wrap:anywhere;white-space:normal;text-align:end}\n #scene[data-kind=ui-ranking] .catalog .ranked button :is(.unit,.units) {display:none}\n}\n@container (390px <= width <= 750px) {\n #scene[data-kind=ui-ranking] .measure-rank .ranked button:not(:has(img,.product-image)) .product-share {\n   flex-basis:30%;grid-template-columns:minmax(0,1fr);gap:5px;padding-inline-start:8px\n }\n #scene[data-kind=ui-ranking] .measure-rank .ranked button:not(:has(img,.product-image)) > .ph {display:none}\n}\n@container (max-width:540px) {\n #scene[data-kind=ui-ranking] .catalog .ranked button > .ph {display:none}\n}\n#scene[data-kind] .donut {width:min(54%,190px)}\n#scene[data-kind] .trend-title {margin-bottom:15px}\n#scene[data-kind] .plot {margin-right:12px}\n/* Standalone tables allow arbitrary columns. Keep their native axes and\n   scroll within the host instead of applying the mobile order-card layout. */\n#scene[data-kind=ui-table] .ui-frame {overflow:auto}\n#scene[data-kind=ui-table] table {display:table; width:100%; margin:0; table-layout:auto; white-space:nowrap}\n#scene[data-kind=ui-table] thead {display:table-header-group}\n#scene[data-kind=ui-table] tbody {display:table-row-group}\n#scene[data-kind=ui-table] tr {display:table-row}\n#scene[data-kind=ui-table] .ui-frame :is(th,td) {display:table-cell; width:auto; padding:10px; text-align:start; position:static}\n#scene[data-kind=ui-table] .ui-frame th {color:var(--muted)}\n#scene[data-kind=ui-table] .ui-frame td {color:var(--ink); height:var(--orbit-controlHeight,48px)}\n#scene[data-kind=ui-table] tbody tr:not(:last-child) td {border-bottom:1px solid var(--line)}\n#scene[data-kind=ui-table] tbody tr:is(:hover,:focus-within) {background:var(--soft)}\n#scene[data-kind=ui-table] tbody tr:not(:has(button:enabled)) {cursor:default}\n#scene[data-kind=ui-table] :is(th,td)::before {content:none}\n#scene[data-kind=ui-feedback] #feedback.preview {position:static;transform:none;max-width:100%;width:fit-content;white-space:normal}\n@container(max-width:520px) {\n #scene[data-kind] .legend {flex-wrap:wrap}\n #scene[data-kind] .plot-head {flex-wrap:wrap;gap:8px}\n #scene[data-kind] .plot {margin-left:40px;font-size:10px}\n #scene[data-kind] .headline {flex-wrap:wrap;gap:8px}\n #scene[data-kind] .breakdown {display:grid;grid-template-columns:minmax(0,1fr);min-width:0;width:100%;padding-inline:0}\n #scene[data-kind] .by-channel {min-width:0;width:100%;margin-inline:0}\n #scene[data-kind] .by-channel button {font-size:13px;white-space:normal;overflow-wrap:anywhere;gap:6px;line-height:1.45;height:auto}\n #scene[data-kind] .by-channel button :is(b,span,svg,i){flex-shrink:0;white-space:nowrap}\n #scene[data-kind] .ranked button:not(:has(.product-image)) {grid-template-columns:20px 1fr auto}\n #scene[data-kind] .ranked button:not(:has(.product-image)) :is(.unit,.ph) {display:none}\n #scene[data-kind] .ranked button:not(:has(.product-image)) > span {grid-column:auto;grid-row:auto}\n}\n\n/* Native fields and composable read/write groups. The host owns external gaps. */\n#scene[data-kind] .orbit-field {display:grid;gap:6px;min-width:0;color:var(--ink);font-size:14px}\n#scene[data-kind] .orbit-field input {display:block;min-width:0;width:100%;min-height:38px;padding:8px 10px;background:var(--field-bg);color:inherit;border:1px solid var(--line);border-radius:8px;font:inherit;font-variant-numeric:tabular-nums}\n#scene[data-kind] .orbit-field input:user-invalid {border-color:var(--danger)}\n#scene[data-kind] .orbit-matrix {margin:0;border:0;padding:0;min-width:0;display:grid;gap:8px}\n#scene[data-kind] .orbit-matrix :is(legend,output) {color:var(--muted);font-size:13px;padding:0}\n#scene[data-kind] .orbit-matrix legend {margin-bottom:8px}\n#scene[data-kind] .orbit-cells {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(88px,100%),1fr));gap:10px}\n#scene[data-kind] .orbit-cells > div {display:grid;gap:4px;overflow-wrap:anywhere}\n#scene[data-kind] .orbit-actions {display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:var(--business-action-align,normal)}\n#scene[data-kind] .orbit-actions button:not(.lime) {color:var(--ink);background:var(--control);border:1px solid var(--line)}\n#scene[data-kind] .orbit-actions button {border-radius:8px;min-height:36px;padding:7px 12px;max-width:100%;white-space:normal;overflow-wrap:anywhere}\n#scene[data-kind] .orbit-entity {display:inline-flex;align-items:center;gap:10px}\n#scene[data-kind] .orbit-entity small {display:block;color:var(--muted)}\n#scene[data-kind] .orbit-detail {display:grid;gap:16px;min-width:0}\n\n/* A table and a ranked list can share a dashboard row. Fill only by opt-in. */\n#scene[data-kind=ui-ranking],#scene[data-kind=ui-ranking] > .ui-frame,\n#scene[data-kind=ui-ranking] > .ui-frame > .panel,#scene[data-kind=ui-table],\n#scene[data-kind=ui-table] > .ui-frame,#scene[data-kind=ui-table] .ui-frame > table {\n  height:var(--business-fill-height,auto)\n}\n\n/* Keep actual table cells and row keys. The header remains in the accessibility\n   tree. This layout is opt-in and never takes a sortable column out of reach. */\n@container surface (max-width: 560px) {\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] {\n   display:block;white-space:normal;position:relative;min-width:0;\n }\n #scene[data-kind=ui-table] table[data-mobile=records] thead {\n   position:absolute;inline-size:1px;block-size:1px;clip-path:inset(50%);overflow:hidden\n }\n #scene[data-kind=ui-table] table[data-mobile=records] tbody {display:block}\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] tbody tr {\n   display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px;\n   padding:14px 6px;min-width:0;align-items:start;margin:0;grid-auto-flow:row;\n }\n #scene[data-kind=ui-table] table[data-mobile=records] tbody tr+tr {border-top:1px solid var(--line)}\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] tbody tr td {\n   display:flex;flex-direction:column;gap:3px;align-items:start;min-width:0;max-width:100%;\n   height:auto;border:0;padding:0;white-space:normal;overflow-wrap:anywhere;grid-area:auto;\n   order:0;text-align:start;font-size:13px;line-height:1.45;\n }\n #scene[data-kind=ui-table] table[data-mobile=records] tbody td[data-label]::before {\n   display:block;content:attr(data-label);font-size:12px;line-height:18px;color:var(--muted)\n }\n #scene[data-kind=ui-table] table[data-mobile=records] tbody td :is(button,span) {\n   max-width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere;text-align:start\n }\n #scene[data-kind=ui-table] table[data-mobile=records] tbody td button {min-height:36px;height:auto}\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] tbody tr :is(th,.no-orders,td:has(.orbit-entity),td[data-span=full],td:has(img),td:has(.orbit-cells),td:has(.orbit-actions)) {grid-column:1/-1}\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] tbody tr:has(td:nth-child(2)[data-span=full]) td:last-child:not([data-span=full]):has(.stage) {grid-area:1/2}\n #scene[data-kind=ui-table] .ui-frame table[data-mobile=records] tbody td[data-span=full]::before {line-height:18px}\n}\n\n/* Between a wide table and two-column mobile records, use as many labelled\n   cells as the container actually fits. Never clone actions or hide a field. */\n@container surface (560px < width <= 840px) {\n #scene[data-kind=ui-table] .ui-frame table[data-adaptive] {\n   display:block;white-space:normal;position:relative;min-width:0\n }\n #scene[data-kind=ui-table] table[data-adaptive] thead {\n   position:absolute;inline-size:1px;block-size:1px;clip-path:inset(50%);overflow:hidden\n }\n #scene[data-kind=ui-table] table[data-adaptive] tbody {display:block}\n #scene[data-kind=ui-table] .ui-frame table[data-adaptive] tbody tr {\n   display:grid;grid-template-columns:repeat(auto-fit,minmax(126px,1fr));gap:12px;\n   padding:14px 8px;margin:0;align-items:start\n }\n #scene[data-kind=ui-table] table[data-adaptive] tbody tr+tr {border-top:1px solid var(--line)}\n #scene[data-kind=ui-table] .ui-frame table[data-adaptive] tbody tr td {\n   display:grid;grid-template-columns:minmax(0,1fr);gap:3px;justify-items:start;\n   height:auto;border:0;padding:0;white-space:normal;overflow-wrap:anywhere;min-width:0\n }\n #scene[data-kind=ui-table] table[data-adaptive] td[data-label]::before {\n   display:block;content:attr(data-label);font-size:12px;line-height:18px;color:var(--muted)\n }\n #scene[data-kind=ui-table] table[data-adaptive] tbody td :is(button,span) {\n   max-width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere;text-align:start\n }\n #scene[data-kind=ui-table] table[data-adaptive] tbody td button {min-height:34px;height:auto}\n #scene[data-kind=ui-table] table[data-adaptive] tbody tr :is(th,.no-orders,td:has(.orbit-cells),td:has(.orbit-actions)) {grid-column:1/-1}\n}\n\n/* Fit four dimensions in complete rows using the actual fieldset width. */\n#scene[data-kind] .orbit-matrix:has(.orbit-cells > :nth-child(4):last-child) {\n  container: dimensions / inline-size;\n}\n@container dimensions (186px <= width < 382px) {\n  #scene[data-kind] .orbit-cells:has(> :nth-child(4):last-child) {\n    grid-template-columns:repeat(2,minmax(0,1fr));\n  }\n}\n#scene[data-kind] .orbit-detail > dl {\n  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));\n  gap:14px 24px;margin:0;padding:0;background:transparent;\n}\n#scene[data-kind] .orbit-detail > dl > div {display:grid;gap:3px;align-content:start;min-width:0}\n#scene[data-kind] .orbit-detail > dl dt {color:var(--muted);font-size:12px}\n#scene[data-kind] .orbit-detail > dl dd {\n  margin:0;text-align:start;color:var(--ink);font-weight:540;overflow-wrap:anywhere;\n}\n\n/* Keep feedback across shadow-root redraws as well as in-place selections. */\n@media (prefers-reduced-motion:no-preference) {\n  #scene[data-kind] :is(.segment button,button[aria-pressed],[role=tab]) {\n    transition:background-color .16s,color .16s,box-shadow .16s,scale .11s;\n  }\n  #scene[data-kind] button:enabled:active {scale:.98}\n  #scene[data-kind] .segment button[aria-pressed=true] {animation:orbit-segment-in .16s ease-out}\n}\n@keyframes orbit-segment-in {from{opacity:.62}to{opacity:1}}\n\n@media (prefers-reduced-motion:reduce) {\n  #scene[data-kind] :is(.segment button,button[aria-pressed],[role=tab]) {transition:none}\n}\n/* Same stateless controls in cells, queues, details and native form fields. */\n#scene[data-kind] .stage {align-items:center;max-width:100%;overflow-wrap:anywhere}\n#scene[data-kind] .stage::before {flex:none}\n#scene[data-kind] .stage.s0 {color:var(--warning-ink,var(--warning))}\n#scene[data-kind] .stage.s1 {color:var(--info-ink,var(--info))}\n#scene[data-kind] .stage.s2 {color:var(--success-ink,var(--success))}\n#scene[data-kind] .stage:is(.s0,.s1,.s2) {background:color-mix(in srgb,currentColor 10%,transparent)}\n#scene[data-kind] .orbit-cells > [data-shortage] {\n  line-height:1.45;min-width:0;font-size:13px;background:var(--soft);padding:10px;border-radius:9px;\n}\n#scene[data-kind] [data-shortage] small {color:var(--success-ink,var(--success))}\n#scene[data-kind] [data-shortage=true] small {color:var(--warning-ink,var(--warning));font-weight:600}\n#scene .orbit-workflow {\n  display:grid;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;white-space:normal;column-gap:16px;\n}\n#scene .orbit-record {\n  display:grid;grid-template-columns:minmax(0,1fr);align-items:center;\n  gap:10px 16px;padding:14px 12px;min-width:0;position:relative;\n}\n#scene .orbit-record > * {min-width:0;grid-column:1/-1}\n#scene .orbit-record + .orbit-record {border-top:1px solid var(--line)}\n#scene .orbit-record:has(.orbit-open:enabled):is(:hover,:focus-within) {background:var(--soft);border-radius:10px}\n#scene .orbit-identity {display:flex;align-items:center;gap:10px;flex-wrap:wrap}\n#scene .orbit-identity > div {min-width:0;flex:1 1 90px}\n#scene .orbit-identity small {display:block;margin-top:3px}\n#scene .orbit-identity .orbit-open {font-weight:600;text-align:start;max-width:100%;overflow-wrap:anywhere}\n#scene .orbit-identity .orbit-open:focus-visible {outline-offset:2px}\n#scene .orbit-picture {display:grid;place-items:center;width:46px;aspect-ratio:1;border-radius:8px;overflow:hidden;background:var(--soft)}\n#scene .orbit-picture :is(img,svg) {width:100%;height:100%;min-height:0;object-fit:contain;display:block}\n#scene .orbit-record dl {display:flex;flex-wrap:wrap;gap:6px 16px;margin:0;padding:0;border:0;font-size:13px}\n#scene .orbit-record dl > div {display:flex;flex-wrap:wrap;gap:6px}\n#scene .orbit-record :is(dt,time) {color:var(--muted);font-size:13px}\n#scene .orbit-record dd {margin:0}\n#scene .orbit-record dt {min-width:0;flex-shrink:1}\n#scene .orbit-record > .orbit-actions {justify-content:flex-start}\n#scene .orbit-workflow[data-view=timeline] .orbit-record {\n  padding-inline-start:24px;\n}\n#scene .orbit-workflow[data-view=timeline] time {align-self:start;position:relative}\n#scene .orbit-workflow[data-view=timeline] .orbit-record::before {\n  content:\"\";position:absolute;left:5px;top:21px;height:calc(100% + 1px);border-left:1px solid var(--line);\n}\n#scene .orbit-workflow[data-view=timeline] .orbit-record:last-child::before {display:none}\n#scene .orbit-workflow[data-view=timeline] time::before {\n  content:\"\";position:absolute;left:-22px;top:6px;width:7px;height:7px;border-radius:50%;background:var(--accent);\n}\n@container (width > 520px) {\n  /* The widest permitted action group sets a column shared by all records. */\n  #scene .orbit-workflow[data-layout=auto]:not([data-view=gallery]) {\n    grid-template-columns:minmax(0,1fr) fit-content(40%);\n  }\n  #scene .orbit-workflow[data-layout=auto]:not([data-view=gallery]) .orbit-record {\n    grid-column:1/-1;grid-template-columns:subgrid;\n  }\n  #scene .orbit-workflow[data-layout=auto] .orbit-record > :is(.orbit-identity,dl,time) {grid-column:1}\n  #scene .orbit-workflow[data-layout=auto] .orbit-record > .orbit-actions {grid-area:1/2;justify-content:flex-end}\n  #scene .orbit-workflow[data-view=timeline][data-layout=auto] {\n    grid-template-columns:minmax(115px,20%) minmax(0,1fr) fit-content(34%);\n  }\n  #scene .orbit-workflow[data-view=timeline][data-layout=auto] .orbit-record > :is(.orbit-identity,dl,.orbit-matrix) {grid-column:2}\n  #scene .orbit-workflow[data-view=timeline][data-layout=auto] .orbit-record > .orbit-actions {grid-column:3}\n  #scene .orbit-workflow[data-view=gallery][data-layout=auto] {\n    gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(214px,100%),1fr));\n  }\n  #scene .orbit-workflow[data-view=gallery][data-layout=auto] .orbit-record {\n    display:flex;flex-direction:column;align-items:stretch;\n    padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);\n  }\n  #scene .orbit-workflow[data-view=gallery][data-layout=auto] .orbit-picture {\n    width:100%;height:clamp(160px,22cqi,220px);aspect-ratio:auto;\n  }\n  #scene .orbit-workflow[data-view=gallery][data-layout=auto] .orbit-actions {margin-top:auto}\n}\n\n/* Native submit controls deliberately do not use the request dispatcher. */\n#scene[data-kind] .orbit-actions button[type=submit] {font:inherit;font-weight:600;cursor:pointer}\n#scene[data-kind] .orbit-actions button[type=submit].lime {border:1px solid transparent;color:var(--on-accent);background:var(--accent)}\n#scene[data-kind] .orbit-actions button[type=submit].lime:enabled:hover {filter:brightness(1.06)}\n#scene[data-kind] .orbit-actions button[type=submit]:disabled {opacity:.5;cursor:default}\n#scene[data-kind] .orbit-actions button[type=submit]:focus-visible {outline:2px solid var(--accent);outline-offset:2px}\n#scene[data-kind] .orbit-detail[data-portable] {gap:20px;overflow-wrap:anywhere;grid-template-columns:minmax(0,1fr)}\n#scene[data-kind] .orbit-detail[data-portable] .order-item {margin:0;display:flex;gap:12px;align-items:center;flex-wrap:wrap}\n#scene[data-kind] .orbit-detail[data-portable] .order-item > :is(div,.orbit-item-copy) {min-width:0;flex:1 1 120px;display:grid;gap:3px}\n#scene[data-kind] .orbit-detail[data-portable] button.order-item {font:inherit;text-align:start;color:var(--ink);white-space:normal;overflow-wrap:anywhere}\n#scene[data-kind] .orbit-detail[data-portable] button.order-item:enabled:hover {color:var(--accent)}\n#scene[data-kind] .orbit-detail[data-portable] .order-item small {color:var(--muted)}\n#scene[data-kind] .orbit-record-group {display:grid;grid-template-columns:minmax(0,1fr);gap:10px}\n#scene[data-kind] .orbit-record-group h3 {margin:0;font-size:14px;line-height:1.5;color:var(--ink);font-weight:600}\n#scene[data-kind] .orbit-record-group .orbit-cells {background:var(--soft);border-radius:9px;padding:12px;text-align:center}\n#scene[data-kind] .orbit-record-group .orbit-cells span {font-size:12px;color:var(--muted)}\n#scene[data-kind] .orbit-record-group .orbit-cells strong {font-size:16px}\n#scene[data-kind] .orbit-actions button:has(> span > small) {\n  display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;\n  text-align:start;width:100%;height:auto;padding:10px 12px;\n}\n#scene[data-kind] .orbit-actions button > span:has(small) {display:grid;gap:3px;flex:1 1 180px;min-width:0}\n#scene[data-kind] .orbit-actions button small {font-weight:400;color:var(--muted)}\n#scene[data-kind] .orbit-detail[data-portable] > .orbit-actions {padding-top:16px;border-top:1px solid var(--line)}\n#scene[data-kind] .orbit-history {margin:0;padding:0;display:grid;gap:9px;list-style:none;font-size:13px}\n#scene[data-kind] .orbit-history li {display:flex;gap:4px 16px;flex-wrap:wrap}\n#scene[data-kind] .orbit-history time {color:var(--muted)}\n#scene[data-kind] .orbit-history span {flex:1 1 12em}\n\n/* Opt-in density policy for media-rich collections. Bare HTML still reflows\n   using auto-fit, and mounted collections can balance their last row. */\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] {\n  grid-template-columns:repeat(var(--gallery-columns,auto-fit),minmax(min(290px,100%),1fr));gap:16px;\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-record {\n  display:flex;flex-direction:column;align-items:stretch;gap:12px;\n  padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--surface);\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-record:only-child {width:100%;max-width:440px}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-identity {\n  display:grid;grid-template-columns:minmax(0,1fr) fit-content(38%);gap:10px 8px;align-items:start;\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-picture {\n  grid-column:1/-1;width:100%;height:clamp(188px,17cqi,232px);aspect-ratio:auto;\n  grid-template:minmax(0,1fr) / minmax(0,1fr);\n}\n/* A legacy sprite's inline thumbnail size must not cap the catalog image.\n   Leave background size and position intact so the current tile never changes. */\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-picture > span[style*=\"background\"] {\n  height:88%!important;width:auto!important;max-width:100%;aspect-ratio:var(--gallery-ratio,1);\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-record dl {\n  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,122px),1fr));gap:6px 10px;\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-record dl > div {min-width:0;gap:2px 6px}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-matrix {margin-top:auto}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-matrix + .orbit-actions {margin-top:0}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-cells {\n  grid-template-columns:repeat(auto-fit,minmax(min(48px,100%),1fr));gap:6px;align-items:baseline;\n  padding:10px;background:var(--soft);text-align:center;border-radius:8px;\n}\n#scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-cells span {font-size:12px;color:var(--muted)}\n@container dimensions (width < 230px) {\n  #scene[data-kind] .orbit-workflow[data-gallery=balanced] .orbit-cells:has(> :nth-child(4):last-child) {\n    grid-template-columns:repeat(2,minmax(0,1fr));\n  }\n}\n/* Underlying inputs remain form-associated. The picker enters the top layer\n   without leaving the host subtree or inheriting a different theme. */\n#scene[data-kind] .oe-editor {\n  --oe-ink:var(--ink,#182237);\n  --oe-accent:var(--primary,var(--accent,#2666b4));\n  --oe-active:color-mix(in srgb,var(--oe-accent) 10%,var(--surface));\n  --oe-focus:color-mix(in srgb,var(--oe-accent) 15%,transparent);\n  --oe-line:var(--line,#d7dfe9);\n  --oe-height:var(--control-h,40px);\n  --oe-error:var(--danger-ink,var(--danger,#b43b36));\n  position:relative;min-width:0;max-width:100%;color:var(--oe-ink);\n  font-size:13px;font-weight:450;line-height:1.5;\n}\n#scene[data-kind] .oe-range {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(162px,100%),1fr));gap:12px}\n#scene[data-kind] .oe-editor button {font:inherit;color:inherit;border:0;background:none;padding:0;min-height:0;min-width:0;border-radius:7px;box-shadow:none}\n#scene[data-kind] .oe-editor :is(.oe-shell,.oe-trigger) {\n  display:flex;align-items:center;gap:8px;width:100%;min-width:0;min-height:var(--oe-height);padding:0 12px;\n  background:var(--editor-surface,var(--surface));border:1px solid var(--oe-line);border-radius:9px;\n  color:var(--oe-ink);text-align:start;transition:border-color .14s,box-shadow .14s\n}\n#scene[data-kind] .oe-editor .oe-trigger{padding-block:6px;justify-content:space-between}\n#scene[data-kind] .oe-editor .oe-trigger>.oe-value{flex:auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#scene[data-kind] .oe-editor .oe-trigger>svg {flex:none;transition:transform .16s;color:var(--muted)}\n#scene[data-kind] .oe-editor .oe-trigger[aria-expanded=true]>svg{transform:rotate(180deg);color:var(--oe-accent)}\n#scene[data-kind] .oe-editor :is(.oe-shell,.oe-trigger):hover {border-color:color-mix(in srgb,var(--oe-accent) 42%,var(--oe-line))}\n#scene[data-kind] .oe-editor :is(.oe-shell:focus-within,.oe-trigger:focus-visible,.oe-trigger[aria-expanded=true],.oe-shell:has([aria-expanded=true])) {\n  border-color:var(--oe-accent);outline:none;box-shadow:0 0 0 3px var(--oe-focus)\n}\n#scene[data-kind] .oe-editor :is(.oe-shell:has(:disabled),.oe-trigger:disabled){opacity:.58;cursor:not-allowed}\n#scene[data-kind] .oe-editor .oe-shell>span {flex:none;color:var(--muted);font-size:13px}\n#scene[data-kind] .oe-editor .oe-shell>input,\n#scene[data-kind] .oe-editor .oe-shell>input:is(:hover,:focus-visible) {\n  box-sizing:border-box;display:block;flex:1;min-width:0;width:100%;height:calc(var(--oe-height) - 2px);\n  padding:6px 8px;margin-inline:-8px;color:inherit;background:transparent;\n  border:1px solid transparent;box-shadow:none;outline:none;font:inherit;appearance:none\n}\n#scene[data-kind] .oe-editor .oe-shell>input::-webkit-calendar-picker-indicator {display:none}\n#scene[data-kind] .oe-editor .oe-shell>input::-webkit-inner-spin-button {appearance:none}\n#scene[data-kind] .oe-editor .oe-clock {display:grid;place-items:center;width:28px;height:28px;color:var(--muted);flex:none;margin-inline-end:-4px}\n#scene[data-kind] .oe-editor .oe-clock:is(:hover,[aria-expanded=true]) {background:var(--oe-active);color:var(--oe-accent)}\n#scene[data-kind] .oe-editor .oe-error {display:block;color:var(--oe-error);font-size:12px;margin-top:3px;overflow-wrap:anywhere}\n#scene[data-kind] .oe-editor .oe-error:empty {display:none}\n#scene[data-kind] .oe-editor:has(.oe-error:not(:empty)) :is(.oe-trigger,.oe-shell) {border-color:var(--oe-error)}\n#scene[data-kind] .oe-choice:has(.oe-trigger)>select {position:absolute;inset:0;pointer-events:none;opacity:0;width:100%;height:var(--oe-height);min-width:0}\n#scene[data-kind] .order-filters>.oe-choice {min-width:min(122px,100%);flex:0 1 auto}\n#scene[data-kind] .oe-editor .oe-pop {\n  box-sizing:border-box;position:fixed;inset:auto;margin:0;z-index:10000;width:308px;\n  max-width:calc(100vw - 16px);height:auto;overflow:auto;overscroll-behavior:contain;\n  background:var(--surface);color:var(--oe-ink);padding:13px;border-radius:14px;border:1px solid var(--oe-line);\n  box-shadow:0 12px 32px #17284320,0 2px 6px #1827420a;font:inherit;line-height:1.4;white-space:normal\n}\n#scene[data-kind] .oe-editor .oe-pop button:disabled {color:var(--muted);opacity:.42;cursor:not-allowed}\n#scene[data-kind] .oe-editor button:not(.oe-trigger):focus-visible {outline:2px solid var(--oe-accent);outline-offset:-2px}\n#scene[data-kind] .oe-editor .oe-pop button:enabled:hover {color:var(--oe-ink);background:color-mix(in srgb,var(--oe-ink) 5%,var(--surface))}\n#scene[data-kind] .oe-editor .oe-month,#scene[data-kind] .oe-editor .oe-bottom {display:flex;justify-content:space-between;align-items:center;gap:8px}\n#scene[data-kind] .oe-editor .oe-month {padding-bottom:6px;font-size:14px}\n#scene[data-kind] .oe-editor .oe-month button {display:grid;place-items:center;width:30px;height:30px}\n#scene[data-kind] .oe-editor .oe-bottom {border-top:1px solid var(--oe-line);margin-top:9px;padding-top:9px}\n#scene[data-kind] .oe-editor .oe-bottom button {padding:5px 8px;font-weight:550;color:var(--oe-accent)}\n#scene[data-kind] .oe-editor .oe-grid {display:grid;gap:3px;grid-template-columns:repeat(7,minmax(0,1fr))}\n#scene[data-kind] .oe-editor .oe-grid>* {display:grid;place-items:center;height:33px;font-size:13px}\n#scene[data-kind] .oe-editor .oe-grid>small {font-weight:500;height:28px;color:var(--muted);font-size:12px}\n#scene[data-kind] .oe-editor .oe-grid [aria-current=date] {box-shadow:inset 0 0 0 1px var(--oe-accent)}\n#scene[data-kind] .oe-editor .oe-grid [aria-pressed=true],\n#scene[data-kind] .oe-editor .oe-grid [aria-pressed=true]:enabled:hover,\n#scene[data-kind] .oe-editor .oe-bottom .oe-apply:enabled {background:var(--oe-accent);color:var(--on-primary,var(--on-accent,#fff));font-weight:650}\n#scene[data-kind] .oe-editor .oe-grid [aria-pressed=true]:focus-visible {outline-offset:1px}\n#scene[data-kind] .oe-editor .oe-time {display:flex;align-items:center;justify-content:center;gap:9px;margin-block:8px}\n#scene[data-kind] .oe-editor .oe-time input {text-align:center;width:74px;font-size:15px}\n#scene[data-kind] .oe-editor .oe-options {padding:6px;max-width:calc(100vw - 16px)}\n#scene[data-kind] .oe-editor .oe-options input {box-sizing:border-box;display:block;position:sticky;top:0;z-index:1;padding:7px 11px;width:100%;min-width:0;min-height:36px;border:1px solid var(--oe-line);border-radius:7px;background:var(--surface);color:var(--oe-ink);box-shadow:0 -6px 0 0 var(--surface);margin:0 0 5px}\n#scene[data-kind] .oe-editor .oe-options [role=option] {display:flex;gap:10px;align-items:center;width:100%;justify-content:space-between;text-align:left;padding:8px 10px;min-height:36px}\n#scene[data-kind] .oe-editor .oe-options [aria-selected=true] {background:var(--oe-active);color:var(--oe-accent)}\n#scene[data-kind] .oe-editor .oe-options [aria-selected=true]::after {content:\"\";width:6px;height:11px;flex:none;margin-right:4px;transform:translateY(-1px) rotate(45deg);border:solid currentColor;border-width:0 2px 2px 0}\n#scene[data-kind] .oe-editor .oe-options [role=status] {text-align:center;color:var(--muted);padding:15px}\n#scene[data-kind] .oe-editor .oe-copy {display:flex;align-items:center;gap:9px;min-width:0;overflow-wrap:anywhere}\n#scene[data-kind] .oe-editor .oe-copy>span:last-child {flex:1;min-width:0}\n#scene[data-kind] .oe-editor .oe-copy :is(b,small) {display:block;overflow:hidden;text-overflow:ellipsis}\n#scene[data-kind] .oe-editor .oe-copy b {font-weight:500}\n#scene[data-kind] .oe-editor .oe-copy>img {width:32px;height:36px;border-radius:6px;object-fit:cover;flex:none}\n@media(forced-colors:active){\n  #scene[data-kind] .oe-editor :is([aria-selected=true],[aria-pressed=true],.oe-trigger:focus-visible){outline:2px solid Highlight}\n}";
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

function control(id, p = {}, { esc, icon, button, render }) {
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

function plot(id, props = {}, ui) {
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
function renderBusiness(id, props = {}) {
  const draw = ["ui-trend","ui-donut","ui-progress","ui-ranking"].includes(id) ? plot : control;
  const markup = draw(id, props, ui);
  const region = props.region ? ` data-region="${Scene.escape(props.region)}"` : "";
  return markup.replace(/^(\s*<[a-z]+)/i, tag => tag + ` data-orbit-item="${id}"${region}`);
}
function renderWorkflow(view,props={}) {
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
function bindBusinessForm(form, options={}) {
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
function bindBusinessActions(root,{onRequest,onSuccess,onError}) {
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
function create({originalProps:p,originalEmit:emit}) {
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
function mountSurface(host, initial) {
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
const workflowPreview=(()=>{const business={styles,create,bindBusinessForm};return (()=>{
// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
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
const phosphorLicense="MIT License\n\nCopyright (c) 2020 Phosphor Icons\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.";
const OrbitPhosphor = {"arrow-bend-down-right":{"regular":"<path d=\"M229.66,157.66l-48,48a8,8,0,0,1-11.32-11.32L204.69,160H128A104.11,104.11,0,0,1,24,56a8,8,0,0,1,16,0,88.1,88.1,0,0,0,88,88h76.69l-34.35-34.34a8,8,0,0,1,11.32-11.32l48,48A8,8,0,0,1,229.66,157.66Z\"></path>","duotone":"<path d=\"M224,152l-48,48V104Z\" opacity=\"0.2\"></path><path d=\"M229.66,146.34l-48-48A8,8,0,0,0,168,104v40H128A88.1,88.1,0,0,1,40,56a8,8,0,0,0-16,0A104.11,104.11,0,0,0,128,160h40v40a8,8,0,0,0,13.66,5.66l48-48A8,8,0,0,0,229.66,146.34ZM184,180.69V123.31L212.69,152Z\"></path>","bold":"<path d=\"M232.49,160.49l-48,48a12,12,0,0,1-17-17L195,164H128A108.12,108.12,0,0,1,20,56a12,12,0,0,1,24,0,84.09,84.09,0,0,0,84,84h67l-27.52-27.51a12,12,0,0,1,17-17l48,48A12,12,0,0,1,232.49,160.49Z\"></path>","fill":"<path d=\"M229.66,157.66l-48,48A8,8,0,0,1,168,200V160H128A104.11,104.11,0,0,1,24,56a8,8,0,0,1,16,0,88.1,88.1,0,0,0,88,88h40V104a8,8,0,0,1,13.66-5.66l48,48A8,8,0,0,1,229.66,157.66Z\"></path>"},"arrow-counter-clockwise":{"regular":"<path d=\"M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L44.59,96H72a8,8,0,0,1,0,16H24a8,8,0,0,1-8-8V56a8,8,0,0,1,16,0V85.8L60.25,60A96,96,0,0,1,224,128Z\"></path>","duotone":"<path d=\"M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z\" opacity=\"0.2\"></path><path d=\"M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L44.59,96H72a8,8,0,0,1,0,16H24a8,8,0,0,1-8-8V56a8,8,0,0,1,16,0V85.8L60.25,60A96,96,0,0,1,224,128Z\"></path>","bold":"<path d=\"M228,128a100,100,0,0,1-98.66,100H128a99.39,99.39,0,0,1-68.62-27.29,12,12,0,0,1,16.48-17.45,76,76,0,1,0-1.57-109c-.13.13-.25.25-.39.37L54.89,92H72a12,12,0,0,1,0,24H24a12,12,0,0,1-12-12V56a12,12,0,0,1,24,0V76.72L57.48,57.06A100,100,0,0,1,228,128Z\"></path>","fill":"<path d=\"M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L60.63,81.29l17,17A8,8,0,0,1,72,112H24a8,8,0,0,1-8-8V56A8,8,0,0,1,29.66,50.3L49.31,70,60.25,60A96,96,0,0,1,224,128Z\"></path>"},"arrow-down-right":{"regular":"<path d=\"M200,88V192a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h84.69L58.34,69.66A8,8,0,0,1,69.66,58.34L184,172.69V88a8,8,0,0,1,16,0Z\"></path>","duotone":"<path d=\"M192,88V192H88Z\" opacity=\"0.2\"></path><path d=\"M195.06,80.61a8,8,0,0,0-8.72,1.73L140,128.69,69.66,58.34A8,8,0,0,0,58.34,69.66L128.69,140,82.34,186.34A8,8,0,0,0,88,200H192a8,8,0,0,0,8-8V88A8,8,0,0,0,195.06,80.61ZM184,184H107.31l38.34-38.34h0L184,107.31Z\"></path>","bold":"<path d=\"M204,88V192a12,12,0,0,1-12,12H88a12,12,0,0,1,0-24h75L55.51,72.48a12,12,0,0,1,17-17L180,163V88a12,12,0,0,1,24,0Z\"></path>","fill":"<path d=\"M200,88V192a8,8,0,0,1-8,8H88a8,8,0,0,1-5.66-13.66L128.69,140,58.34,69.66A8,8,0,0,1,69.66,58.34L140,128.69l46.34-46.35A8,8,0,0,1,200,88Z\"></path>"},"arrow-left":{"regular":"<path d=\"M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z\"></path>","duotone":"<path d=\"M112,56V200L40,128Z\" opacity=\"0.2\"></path><path d=\"M216,120H120V56a8,8,0,0,0-13.66-5.66l-72,72a8,8,0,0,0,0,11.32l72,72A8,8,0,0,0,120,200V136h96a8,8,0,0,0,0-16ZM104,180.69,51.31,128,104,75.31Z\"></path>","bold":"<path d=\"M228,128a12,12,0,0,1-12,12H69l51.52,51.51a12,12,0,0,1-17,17l-72-72a12,12,0,0,1,0-17l72-72a12,12,0,0,1,17,17L69,116H216A12,12,0,0,1,228,128Z\"></path>","fill":"<path d=\"M224,128a8,8,0,0,1-8,8H120v64a8,8,0,0,1-13.66,5.66l-72-72a8,8,0,0,1,0-11.32l72-72A8,8,0,0,1,120,56v64h96A8,8,0,0,1,224,128Z\"></path>"},"arrow-right":{"regular":"<path d=\"M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z\"></path>","duotone":"<path d=\"M216,128l-72,72V56Z\" opacity=\"0.2\"></path><path d=\"M221.66,122.34l-72-72A8,8,0,0,0,136,56v64H40a8,8,0,0,0,0,16h96v64a8,8,0,0,0,13.66,5.66l72-72A8,8,0,0,0,221.66,122.34ZM152,180.69V75.31L204.69,128Z\"></path>","bold":"<path d=\"M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z\"></path>","fill":"<path d=\"M221.66,133.66l-72,72A8,8,0,0,1,136,200V136H40a8,8,0,0,1,0-16h96V56a8,8,0,0,1,13.66-5.66l72,72A8,8,0,0,1,221.66,133.66Z\"></path>"},"arrow-u-up-left":{"regular":"<path d=\"M232,144a64.07,64.07,0,0,1-64,64H80a8,8,0,0,1,0-16h88a48,48,0,0,0,0-96H51.31l34.35,34.34a8,8,0,0,1-11.32,11.32l-48-48a8,8,0,0,1,0-11.32l48-48A8,8,0,0,1,85.66,45.66L51.31,80H168A64.07,64.07,0,0,1,232,144Z\"></path>","duotone":"<path d=\"M80,40v96L32,88Z\" opacity=\"0.2\"></path><path d=\"M168,80H88V40a8,8,0,0,0-13.66-5.66l-48,48a8,8,0,0,0,0,11.32l48,48A8,8,0,0,0,88,136V96h80a48,48,0,0,1,0,96H80a8,8,0,0,0,0,16h88a64,64,0,0,0,0-128ZM72,116.69,43.31,88,72,59.31Z\"></path>","bold":"<path d=\"M236,144a68.07,68.07,0,0,1-68,68H80a12,12,0,0,1,0-24h88a44,44,0,0,0,0-88H61l27.52,27.51a12,12,0,0,1-17,17l-48-48a12,12,0,0,1,0-17l48-48a12,12,0,1,1,17,17L61,76H168A68.08,68.08,0,0,1,236,144Z\"></path>","fill":"<path d=\"M232,144a64.07,64.07,0,0,1-64,64H80a8,8,0,0,1,0-16h88a48,48,0,0,0,0-96H88v40a8,8,0,0,1-13.66,5.66l-48-48a8,8,0,0,1,0-11.32l48-48A8,8,0,0,1,88,40V80h80A64.07,64.07,0,0,1,232,144Z\"></path>"},"arrow-up-right":{"regular":"<path d=\"M200,64V168a8,8,0,0,1-16,0V83.31L69.66,197.66a8,8,0,0,1-11.32-11.32L172.69,72H88a8,8,0,0,1,0-16H192A8,8,0,0,1,200,64Z\"></path>","duotone":"<path d=\"M192,64V168L88,64Z\" opacity=\"0.2\"></path><path d=\"M192,56H88a8,8,0,0,0-5.66,13.66L128.69,116,58.34,186.34a8,8,0,0,0,11.32,11.32L140,127.31l46.34,46.35A8,8,0,0,0,200,168V64A8,8,0,0,0,192,56Zm-8,92.69-38.34-38.34h0L107.31,72H184Z\"></path>","bold":"<path d=\"M204,64V168a12,12,0,0,1-24,0V93L72.49,200.49a12,12,0,0,1-17-17L163,76H88a12,12,0,0,1,0-24H192A12,12,0,0,1,204,64Z\"></path>","fill":"<path d=\"M200,64V168a8,8,0,0,1-13.66,5.66L140,127.31,69.66,197.66a8,8,0,0,1-11.32-11.32L128.69,116,82.34,69.66A8,8,0,0,1,88,56H192A8,8,0,0,1,200,64Z\"></path>"},"arrows-clockwise":{"regular":"<path d=\"M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z\"></path>","duotone":"<path d=\"M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z\" opacity=\"0.2\"></path><path d=\"M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z\"></path>","bold":"<path d=\"M228,48V96a12,12,0,0,1-12,12H168a12,12,0,0,1,0-24h19l-7.8-7.8a75.55,75.55,0,0,0-53.32-22.26h-.43A75.49,75.49,0,0,0,72.39,75.57,12,12,0,1,1,55.61,58.41a99.38,99.38,0,0,1,69.87-28.47H126A99.42,99.42,0,0,1,196.2,59.23L204,67V48a12,12,0,0,1,24,0ZM183.61,180.43a75.49,75.49,0,0,1-53.09,21.63h-.43A75.55,75.55,0,0,1,76.77,179.8L69,172H88a12,12,0,0,0,0-24H40a12,12,0,0,0-12,12v48a12,12,0,0,0,24,0V189l7.8,7.8A99.42,99.42,0,0,0,130,226.06h.56a99.38,99.38,0,0,0,69.87-28.47,12,12,0,0,0-16.78-17.16Z\"></path>","fill":"<path d=\"M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1-5.66-13.66L180.65,72a79.48,79.48,0,0,0-54.72-22.09h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27,96,96,0,0,1,192,60.7l18.36-18.36A8,8,0,0,1,224,48ZM186.41,183.29A80,80,0,0,1,75.35,184l18.31-18.31A8,8,0,0,0,88,152H40a8,8,0,0,0-8,8v48a8,8,0,0,0,13.66,5.66L64,195.3a95.42,95.42,0,0,0,66,26.76h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z\"></path>"},"arrows-counter-clockwise":{"regular":"<path d=\"M88,104H40a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0V76.69L62.63,62.06A95.43,95.43,0,0,1,130,33.94h.53a95.36,95.36,0,0,1,67.07,27.33,8,8,0,0,1-11.18,11.44,79.52,79.52,0,0,0-55.89-22.77h-.45A79.56,79.56,0,0,0,73.94,73.37L59.31,88H88a8,8,0,0,1,0,16Zm128,48H168a8,8,0,0,0,0,16h28.69l-14.63,14.63a79.56,79.56,0,0,1-56.13,23.43h-.45a79.52,79.52,0,0,1-55.89-22.77,8,8,0,1,0-11.18,11.44,95.36,95.36,0,0,0,67.07,27.33H126a95.43,95.43,0,0,0,67.36-28.12L208,179.31V208a8,8,0,0,0,16,0V160A8,8,0,0,0,216,152Z\"></path>","duotone":"<path d=\"M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z\" opacity=\"0.2\"></path><path d=\"M88,104H40a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0V76.69L62.63,62.06A95.43,95.43,0,0,1,130,33.94h.53a95.36,95.36,0,0,1,67.07,27.33,8,8,0,0,1-11.18,11.44,79.52,79.52,0,0,0-55.89-22.77h-.45A79.56,79.56,0,0,0,73.94,73.37L59.31,88H88a8,8,0,0,1,0,16Zm128,48H168a8,8,0,0,0,0,16h28.69l-14.63,14.63a79.56,79.56,0,0,1-56.13,23.43h-.45a79.52,79.52,0,0,1-55.89-22.77,8,8,0,1,0-11.18,11.44,95.36,95.36,0,0,0,67.07,27.33H126a95.43,95.43,0,0,0,67.36-28.12L208,179.31V208a8,8,0,0,0,16,0V160A8,8,0,0,0,216,152Z\"></path>","bold":"<path d=\"M88,108H40A12,12,0,0,1,28,96V48a12,12,0,0,1,24,0V67l7.8-7.8A99.42,99.42,0,0,1,130,29.94h.56a99.38,99.38,0,0,1,69.87,28.47,12,12,0,0,1-16.78,17.16,76,76,0,0,0-106.84.63L69,84H88a12,12,0,0,1,0,24Zm128,40H168a12,12,0,0,0,0,24h19l-7.8,7.8a75.55,75.55,0,0,1-53.32,22.26h-.43a75.49,75.49,0,0,1-53.09-21.63,12,12,0,0,0-16.78,17.16,99.38,99.38,0,0,0,69.87,28.47H126a99.42,99.42,0,0,0,70.16-29.29L204,189v19a12,12,0,0,0,24,0V160A12,12,0,0,0,216,148Z\"></path>","fill":"<path d=\"M88,104H40a8,8,0,0,1-8-8V48a8,8,0,0,1,13.66-5.66L64,60.7a95.42,95.42,0,0,1,66-26.76h.53a95.36,95.36,0,0,1,67.07,27.33,8,8,0,0,1-11.18,11.44,79.52,79.52,0,0,0-55.89-22.77h-.45A79.48,79.48,0,0,0,75.35,72L93.66,90.34A8,8,0,0,1,88,104Zm128,48H168a8,8,0,0,0-5.66,13.66L180.65,184a79.48,79.48,0,0,1-54.72,22.09h-.45a79.52,79.52,0,0,1-55.89-22.77,8,8,0,1,0-11.18,11.44,95.36,95.36,0,0,0,67.07,27.33H126a95.42,95.42,0,0,0,66-26.76l18.36,18.36A8,8,0,0,0,224,208V160A8,8,0,0,0,216,152Z\"></path>"},"arrows-down-up":{"regular":"<path d=\"M117.66,170.34a8,8,0,0,1,0,11.32l-32,32a8,8,0,0,1-11.32,0l-32-32a8,8,0,0,1,11.32-11.32L72,188.69V48a8,8,0,0,1,16,0V188.69l18.34-18.35A8,8,0,0,1,117.66,170.34Zm96-96-32-32a8,8,0,0,0-11.32,0l-32,32a8,8,0,0,0,11.32,11.32L168,67.31V208a8,8,0,0,0,16,0V67.31l18.34,18.35a8,8,0,0,0,11.32-11.32Z\"></path>","duotone":"<path d=\"M176,48V208H80V48Z\" opacity=\"0.2\"></path><path d=\"M117.66,170.34a8,8,0,0,1,0,11.32l-32,32a8,8,0,0,1-11.32,0l-32-32a8,8,0,0,1,11.32-11.32L72,188.69V48a8,8,0,0,1,16,0V188.69l18.34-18.35A8,8,0,0,1,117.66,170.34Zm96-96-32-32a8,8,0,0,0-11.32,0l-32,32a8,8,0,0,0,11.32,11.32L168,67.31V208a8,8,0,0,0,16,0V67.31l18.34,18.35a8,8,0,0,0,11.32-11.32Z\"></path>","bold":"<path d=\"M120.49,167.51a12,12,0,0,1,0,17l-32,32a12,12,0,0,1-17,0l-32-32a12,12,0,1,1,17-17L68,179V48a12,12,0,0,1,24,0V179l11.51-11.52A12,12,0,0,1,120.49,167.51Zm96-96-32-32a12,12,0,0,0-17,0l-32,32a12,12,0,0,0,17,17L164,77V208a12,12,0,0,0,24,0V77l11.51,11.52a12,12,0,0,0,17-17Z\"></path>","fill":"<path d=\"M119.39,172.94a8,8,0,0,1-1.73,8.72l-32,32a8,8,0,0,1-11.32,0l-32-32A8,8,0,0,1,48,168H72V48a8,8,0,0,1,16,0V168h24A8,8,0,0,1,119.39,172.94Zm94.27-98.6-32-32a8,8,0,0,0-11.32,0l-32,32A8,8,0,0,0,144,88h24V208a8,8,0,0,0,16,0V88h24a8,8,0,0,0,5.66-13.66Z\"></path>"},"arrows-out-simple":{"regular":"<path d=\"M216,48V96a8,8,0,0,1-16,0V67.31l-50.34,50.35a8,8,0,0,1-11.32-11.32L188.69,56H160a8,8,0,0,1,0-16h48A8,8,0,0,1,216,48ZM106.34,138.34,56,188.69V160a8,8,0,0,0-16,0v48a8,8,0,0,0,8,8H96a8,8,0,0,0,0-16H67.31l50.35-50.34a8,8,0,0,0-11.32-11.32Z\"></path>","duotone":"<path d=\"M224,48V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48Z\" opacity=\"0.2\"></path><path d=\"M216,48V96a8,8,0,0,1-16,0V67.31l-50.34,50.35a8,8,0,0,1-11.32-11.32L188.69,56H160a8,8,0,0,1,0-16h48A8,8,0,0,1,216,48ZM106.34,138.34,56,188.69V160a8,8,0,0,0-16,0v48a8,8,0,0,0,8,8H96a8,8,0,0,0,0-16H67.31l50.35-50.34a8,8,0,0,0-11.32-11.32Z\"></path>","bold":"<path d=\"M220,48V96a12,12,0,0,1-24,0V77l-39.51,39.52a12,12,0,0,1-17-17L179,60H160a12,12,0,0,1,0-24h48A12,12,0,0,1,220,48ZM99.51,139.51,60,179V160a12,12,0,0,0-24,0v48a12,12,0,0,0,12,12H96a12,12,0,0,0,0-24H77l39.52-39.51a12,12,0,0,0-17-17Z\"></path>","fill":"<path d=\"M117.66,138.34a8,8,0,0,1,0,11.32L83.31,184l18.35,18.34A8,8,0,0,1,96,216H48a8,8,0,0,1-8-8V160a8,8,0,0,1,13.66-5.66L72,172.69l34.34-34.35A8,8,0,0,1,117.66,138.34ZM208,40H160a8,8,0,0,0-5.66,13.66L172.69,72l-34.35,34.34a8,8,0,0,0,11.32,11.32L184,83.31l18.34,18.35A8,8,0,0,0,216,96V48A8,8,0,0,0,208,40Z\"></path>"},"barcode":{"regular":"<path d=\"M232,48V88a8,8,0,0,1-16,0V56H184a8,8,0,0,1,0-16h40A8,8,0,0,1,232,48ZM72,200H40V168a8,8,0,0,0-16,0v40a8,8,0,0,0,8,8H72a8,8,0,0,0,0-16Zm152-40a8,8,0,0,0-8,8v32H184a8,8,0,0,0,0,16h40a8,8,0,0,0,8-8V168A8,8,0,0,0,224,160ZM32,96a8,8,0,0,0,8-8V56H72a8,8,0,0,0,0-16H32a8,8,0,0,0-8,8V88A8,8,0,0,0,32,96ZM80,80a8,8,0,0,0-8,8v80a8,8,0,0,0,16,0V88A8,8,0,0,0,80,80Zm104,88V88a8,8,0,0,0-16,0v80a8,8,0,0,0,16,0ZM144,80a8,8,0,0,0-8,8v80a8,8,0,0,0,16,0V88A8,8,0,0,0,144,80Zm-32,0a8,8,0,0,0-8,8v80a8,8,0,0,0,16,0V88A8,8,0,0,0,112,80Z\"></path>","duotone":"<path d=\"M224,48V208H32V48Z\" opacity=\"0.2\"></path><path d=\"M232,48V88a8,8,0,0,1-16,0V56H184a8,8,0,0,1,0-16h40A8,8,0,0,1,232,48ZM72,200H40V168a8,8,0,0,0-16,0v40a8,8,0,0,0,8,8H72a8,8,0,0,0,0-16Zm152-40a8,8,0,0,0-8,8v32H184a8,8,0,0,0,0,16h40a8,8,0,0,0,8-8V168A8,8,0,0,0,224,160ZM32,96a8,8,0,0,0,8-8V56H72a8,8,0,0,0,0-16H32a8,8,0,0,0-8,8V88A8,8,0,0,0,32,96ZM80,80a8,8,0,0,0-8,8v80a8,8,0,0,0,16,0V88A8,8,0,0,0,80,80Zm104,88V88a8,8,0,0,0-16,0v80a8,8,0,0,0,16,0ZM144,80a8,8,0,0,0-8,8v80a8,8,0,0,0,16,0V88A8,8,0,0,0,144,80Zm-32,0a8,8,0,0,0-8,8v80a8,8,0,0,0,16,0V88A8,8,0,0,0,112,80Z\"></path>","bold":"<path d=\"M232,52V92a12,12,0,0,1-24,0V64H180a12,12,0,0,1,0-24h40A12,12,0,0,1,232,52ZM76,192H48V164a12,12,0,0,0-24,0v40a12,12,0,0,0,12,12H76a12,12,0,0,0,0-24Zm144-40a12,12,0,0,0-12,12v28H180a12,12,0,0,0,0,24h40a12,12,0,0,0,12-12V164A12,12,0,0,0,220,152ZM36,104A12,12,0,0,0,48,92V64H76a12,12,0,0,0,0-24H36A12,12,0,0,0,24,52V92A12,12,0,0,0,36,104ZM88,80A12,12,0,0,0,76,92v72a12,12,0,0,0,24,0V92A12,12,0,0,0,88,80Zm92,84V92a12,12,0,0,0-24,0v72a12,12,0,0,0,24,0ZM128,80a12,12,0,0,0-12,12v72a12,12,0,0,0,24,0V92A12,12,0,0,0,128,80Z\"></path>","fill":"<path d=\"M224,40H32a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8H224a8,8,0,0,0,8-8V48A8,8,0,0,0,224,40ZM40,64a8,8,0,0,1,8-8H80a8,8,0,0,1,0,16H56V96a8,8,0,0,1-16,0ZM80,200H48a8,8,0,0,1-8-8V160a8,8,0,0,1,16,0v24H80a8,8,0,0,1,0,16Zm24-48a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm32,0a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm24,8a8,8,0,0,1-8-8V104a8,8,0,0,1,16,0v48A8,8,0,0,1,160,160Zm56,32a8,8,0,0,1-8,8H176a8,8,0,0,1,0-16h24V160a8,8,0,0,1,16,0Zm0-96a8,8,0,0,1-16,0V72H176a8,8,0,0,1,0-16h32a8,8,0,0,1,8,8Z\"></path>"},"bird":{"regular":"<path d=\"M176,68a12,12,0,1,1-12-12A12,12,0,0,1,176,68Zm64,12a8,8,0,0,1-3.56,6.66L216,100.28V120A104.11,104.11,0,0,1,112,224H24a16,16,0,0,1-12.49-26l.1-.12L96,96.63V76.89C96,43.47,122.79,16.16,155.71,16H156a60,60,0,0,1,57.21,41.86l23.23,15.48A8,8,0,0,1,240,80Zm-22.42,0L201.9,69.54a8,8,0,0,1-3.31-4.64A44,44,0,0,0,156,32h-.22C131.64,32.12,112,52.25,112,76.89V99.52a8,8,0,0,1-1.85,5.13L24,208h26.9l70.94-85.12a8,8,0,1,1,12.29,10.24L71.75,208H112a88.1,88.1,0,0,0,88-88V96a8,8,0,0,1,3.56-6.66Z\"></path>","duotone":"<path d=\"M232,80,208,96v24a96,96,0,0,1-96,96H24a8,8,0,0,1-6.25-13L104,99.52V76.89c0-28.77,23-52.75,51.74-52.89a52,52,0,0,1,50.59,38.89Z\" opacity=\"0.2\"></path><path d=\"M176,68a12,12,0,1,1-12-12A12,12,0,0,1,176,68Zm64,12a8,8,0,0,1-3.56,6.66L216,100.28V120A104.11,104.11,0,0,1,112,224H24a16,16,0,0,1-12.49-26l.1-.12L96,96.63V76.89C96,43.47,122.79,16.16,155.71,16H156a60,60,0,0,1,57.21,41.86l23.23,15.48A8,8,0,0,1,240,80Zm-22.42,0L201.9,69.54a8,8,0,0,1-3.31-4.64A44,44,0,0,0,156,32h-.22C131.64,32.12,112,52.25,112,76.89V99.52a8,8,0,0,1-1.85,5.13L24,208h26.9l70.94-85.12a8,8,0,1,1,12.29,10.24L71.75,208H112a88.1,88.1,0,0,0,88-88V96a8,8,0,0,1,3.56-6.66Z\"></path>","bold":"<path d=\"M176,72a16,16,0,1,1-16-16A16,16,0,0,1,176,72Zm68,8a12,12,0,0,1-5.34,10L220,102.42V120A108.12,108.12,0,0,1,112,228H24A20,20,0,0,1,8.41,195.5l.15-.18L92,95.18V76.89C92,41.28,120.57,12.17,155.69,12H156a63.94,63.94,0,0,1,60.58,43.29L238.66,70A12,12,0,0,1,244,80Zm-33.63,0-10.69-7.13a12,12,0,0,1-5-7A40,40,0,0,0,156,36h-.19c-21.95.11-39.8,18.45-39.8,40.89V99.52a12,12,0,0,1-2.79,7.69L32.57,204H53.05l69.74-83.68a12,12,0,1,1,18.43,15.36L84.29,204H112a84.09,84.09,0,0,0,84-84V96a12,12,0,0,1,5.35-10Z\"></path>","fill":"<path d=\"M236.44,73.34,213.21,57.86A60,60,0,0,0,156,16h-.29C122.79,16.16,96,43.47,96,76.89V96.63L11.63,197.88l-.1.12A16,16,0,0,0,24,224h88A104.11,104.11,0,0,0,216,120V100.28l20.44-13.62a8,8,0,0,0,0-13.32ZM126.15,133.12l-60,72a8,8,0,1,1-12.29-10.24l60-72a8,8,0,1,1,12.29,10.24ZM164,80a12,12,0,1,1,12-12A12,12,0,0,1,164,80Z\"></path>"},"boat":{"regular":"<path d=\"M221.06,110.59,208,106.23V56a16,16,0,0,0-16-16H136V24a8,8,0,0,0-16,0V40H64A16,16,0,0,0,48,56v50.23l-13.06,4.36A16,16,0,0,0,24,125.77V152c0,61.54,97.89,86.72,102.06,87.76a8,8,0,0,0,3.88,0C134.11,238.72,232,213.54,232,152V125.77A16,16,0,0,0,221.06,110.59ZM64,56H192v44.9L130.53,80.41a8,8,0,0,0-5.06,0L64,100.9Zm152,96c0,24.91-23.68,43-43.55,53.83A228.13,228.13,0,0,1,128,223.72,226.85,226.85,0,0,1,83.81,206C47.6,186.35,40,165.79,40,152V125.77L120,99.1V168a8,8,0,0,0,16,0V99.1l80,26.67Z\"></path>","duotone":"<path d=\"M224,125.77V152c0,56-96,80-96,80s-96-24-96-80V125.77a8,8,0,0,1,5.47-7.59L128,88l90.53,30.18A8,8,0,0,1,224,125.77Z\" opacity=\"0.2\"></path><path d=\"M221.06,110.59,208,106.23V56a16,16,0,0,0-16-16H136V24a8,8,0,0,0-16,0V40H64A16,16,0,0,0,48,56v50.23l-13.06,4.36A16,16,0,0,0,24,125.77V152c0,61.54,97.89,86.72,102.06,87.76a8,8,0,0,0,3.88,0C134.11,238.72,232,213.54,232,152V125.77A16,16,0,0,0,221.06,110.59ZM64,56H192v44.9L130.53,80.41a8,8,0,0,0-5.06,0L64,100.9Zm152,96c0,24.91-23.68,43-43.55,53.83A228.13,228.13,0,0,1,128,223.72,226.85,226.85,0,0,1,83.81,206C47.6,186.35,40,165.79,40,152V125.77L120,99.1V168a8,8,0,0,0,16,0V99.1l80,26.67Z\"></path>","bold":"<path d=\"M222.33,106.79,212,103.35V56a20,20,0,0,0-20-20H140V24a12,12,0,0,0-24,0V36H64A20,20,0,0,0,44,56v47.35l-10.33,3.44a20,20,0,0,0-13.67,19V152c0,64.63,100.8,90.57,105.09,91.64a11.94,11.94,0,0,0,5.82,0C135.2,242.57,236,216.63,236,152V125.77A20,20,0,0,0,222.33,106.79ZM68,60H188V95.35L131.79,76.62a11.85,11.85,0,0,0-7.58,0L68,95.35Zm144,92c0,36.69-58.08,60.43-84,67.59-25.94-7.17-84-30.9-84-67.59V128.65l72-24V168a12,12,0,0,0,24,0V104.65l72,24Z\"></path>","fill":"<path d=\"M221.06,110.59,208,106.23V56a16,16,0,0,0-16-16H136V24a8,8,0,0,0-16,0V40H64A16,16,0,0,0,48,56v50.23l-13.06,4.36A16,16,0,0,0,24,125.77V152c0,61.54,97.89,86.72,102.06,87.76a8,8,0,0,0,3.88,0C134.11,238.72,232,213.54,232,152V125.77A16,16,0,0,0,221.06,110.59ZM136,168a8,8,0,0,1-16,0V104.87a8,8,0,0,1,16,0Zm56-67.1L130.53,80.41a8,8,0,0,0-5.06,0L64,100.9V56H192Z\"></path>"},"book-open":{"regular":"<path d=\"M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64Z\"></path>","duotone":"<path d=\"M232,56V200H160a32,32,0,0,0-32,32,32,32,0,0,0-32-32H24V56H96a32,32,0,0,1,32,32,32,32,0,0,1,32-32Z\" opacity=\"0.2\"></path><path d=\"M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64Z\"></path>","bold":"<path d=\"M232,44H160a43.86,43.86,0,0,0-32,13.85A43.86,43.86,0,0,0,96,44H24A12,12,0,0,0,12,56V200a12,12,0,0,0,12,12H96a20,20,0,0,1,20,20,12,12,0,0,0,24,0,20,20,0,0,1,20-20h72a12,12,0,0,0,12-12V56A12,12,0,0,0,232,44ZM96,188H36V68H96a20,20,0,0,1,20,20V192.81A43.79,43.79,0,0,0,96,188Zm124,0H160a43.71,43.71,0,0,0-20,4.83V88a20,20,0,0,1,20-20h60Z\"></path>","fill":"<path d=\"M240,56V200a8,8,0,0,1-8,8H160a24,24,0,0,0-24,23.94,7.9,7.9,0,0,1-5.12,7.55A8,8,0,0,1,120,232a24,24,0,0,0-24-24H24a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H88a32,32,0,0,1,32,32v87.73a8.17,8.17,0,0,0,7.47,8.25,8,8,0,0,0,8.53-8V80a32,32,0,0,1,32-32h64A8,8,0,0,1,240,56Z\"></path>"},"bookmark-simple":{"regular":"<path d=\"M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z\"></path>","duotone":"<path d=\"M192,48V224l-64-40L64,224V48a8,8,0,0,1,8-8H184A8,8,0,0,1,192,48Z\" opacity=\"0.2\"></path><path d=\"M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z\"></path>","bold":"<path d=\"M184,28H72A20,20,0,0,0,52,48V224a12,12,0,0,0,18.36,10.18l57.63-36,57.65,36A12,12,0,0,0,204,224V48A20,20,0,0,0,184,28Zm-4,174.35-45.65-28.53a12,12,0,0,0-12.72,0L76,202.35V52H180Z\"></path>","fill":"<path d=\"M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Z\"></path>"},"briefcase":{"regular":"<path d=\"M216,56H176V48a24,24,0,0,0-24-24H104A24,24,0,0,0,80,48v8H40A16,16,0,0,0,24,72V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V72A16,16,0,0,0,216,56ZM96,48a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96ZM216,72v41.61A184,184,0,0,1,128,136a184.07,184.07,0,0,1-88-22.38V72Zm0,128H40V131.64A200.19,200.19,0,0,0,128,152a200.25,200.25,0,0,0,88-20.37V200ZM104,112a8,8,0,0,1,8-8h32a8,8,0,0,1,0,16H112A8,8,0,0,1,104,112Z\"></path>","duotone":"<path d=\"M224,118.31V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V118.31h0A191.14,191.14,0,0,0,128,144,191.08,191.08,0,0,0,224,118.31Z\" opacity=\"0.2\"></path><path d=\"M104,112a8,8,0,0,1,8-8h32a8,8,0,0,1,0,16H112A8,8,0,0,1,104,112ZM232,72V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V72A16,16,0,0,1,40,56H80V48a24,24,0,0,1,24-24h48a24,24,0,0,1,24,24v8h40A16,16,0,0,1,232,72ZM96,56h64V48a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8ZM40,72v41.62A184.07,184.07,0,0,0,128,136a184,184,0,0,0,88-22.39V72ZM216,200V131.63A200.25,200.25,0,0,1,128,152a200.19,200.19,0,0,1-88-20.36V200H216Z\"></path>","bold":"<path d=\"M100,100a12,12,0,0,1,12-12h32a12,12,0,0,1,0,24H112A12,12,0,0,1,100,100ZM236,68V196a20,20,0,0,1-20,20H40a20,20,0,0,1-20-20V68A20,20,0,0,1,40,48H76V40a28,28,0,0,1,28-28h48a28,28,0,0,1,28,28v8h36A20,20,0,0,1,236,68ZM100,48h56V40a4,4,0,0,0-4-4H104a4,4,0,0,0-4,4ZM44,72v35.23A180.06,180.06,0,0,0,128,128a180,180,0,0,0,84-20.78V72ZM212,192V133.94A204.27,204.27,0,0,1,128,152a204.21,204.21,0,0,1-84-18.06V192Z\"></path>","fill":"<path d=\"M152,112a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h32A8,8,0,0,1,152,112Zm80-40V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V72A16,16,0,0,1,40,56H80V48a24,24,0,0,1,24-24h48a24,24,0,0,1,24,24v8h40A16,16,0,0,1,232,72ZM96,56h64V48a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8Zm120,57.61V72H40v41.61A184,184,0,0,0,128,136,184,184,0,0,0,216,113.61Z\"></path>"},"buildings":{"regular":"<path d=\"M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z\"></path>","duotone":"<path d=\"M136,32V216H40V85.35a8,8,0,0,1,3.56-6.66l80-53.33A8,8,0,0,1,136,32Z\" opacity=\"0.2\"></path><path d=\"M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z\"></path>","bold":"<path d=\"M240,204H228V96a20,20,0,0,0-20-20H172V32a20,20,0,0,0-28.45-18.12l-104,48.54A20.06,20.06,0,0,0,28,80.55V204H16a12,12,0,0,0,0,24H240a12,12,0,0,0,0-24ZM204,100V204H172V100ZM52,83.09,148,38.3V204H52ZM132,112v12a12,12,0,0,1-24,0V112a12,12,0,0,1,24,0Zm-40,0v12a12,12,0,0,1-24,0V112a12,12,0,0,1,24,0Zm0,52v12a12,12,0,0,1-24,0V164a12,12,0,0,1,24,0Zm40,0v12a12,12,0,0,1-24,0V164a12,12,0,0,1,24,0Z\"></path>","fill":"<path d=\"M239.73,208H224V96a16,16,0,0,0-16-16H164a4,4,0,0,0-4,4V208H144V32.41a16.43,16.43,0,0,0-6.16-13,16,16,0,0,0-18.72-.69L39.12,72A16,16,0,0,0,32,85.34V208H16.27A8.18,8.18,0,0,0,8,215.47,8,8,0,0,0,16,224H240a8,8,0,0,0,8-8.53A8.18,8.18,0,0,0,239.73,208ZM76,184a8,8,0,0,1-8.53,8A8.18,8.18,0,0,1,60,183.72V168.27A8.19,8.19,0,0,1,67.47,160,8,8,0,0,1,76,168Zm0-56a8,8,0,0,1-8.53,8A8.19,8.19,0,0,1,60,127.72V112.27A8.19,8.19,0,0,1,67.47,104,8,8,0,0,1,76,112Zm40,56a8,8,0,0,1-8.53,8,8.18,8.18,0,0,1-7.47-8.26V168.27a8.19,8.19,0,0,1,7.47-8.26,8,8,0,0,1,8.53,8Zm0-56a8,8,0,0,1-8.53,8,8.19,8.19,0,0,1-7.47-8.26V112.27a8.19,8.19,0,0,1,7.47-8.26,8,8,0,0,1,8.53,8Z\"></path>"},"calendar-blank":{"regular":"<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z\"></path>","duotone":"<path d=\"M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z\" opacity=\"0.2\"></path><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z\"></path>","bold":"<path d=\"M208,28H188V24a12,12,0,0,0-24,0v4H92V24a12,12,0,0,0-24,0v4H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28ZM68,52a12,12,0,0,0,24,0h72a12,12,0,0,0,24,0h16V76H52V52ZM52,204V100H204V204Z\"></path>","fill":"<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,48H48V48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24Z\"></path>"},"calendar-check":{"regular":"<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z\"></path>","duotone":"<path d=\"M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z\" opacity=\"0.2\"></path><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z\"></path>","bold":"<path d=\"M208,28H188V24a12,12,0,0,0-24,0v4H92V24a12,12,0,0,0-24,0v4H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28ZM68,52a12,12,0,0,0,24,0h72a12,12,0,0,0,24,0h16V76H52V52ZM52,204V100H204V204Zm120.49-84.49a12,12,0,0,1,0,17l-48,48a12,12,0,0,1-17,0l-24-24a12,12,0,0,1,17-17L116,159l39.51-39.52A12,12,0,0,1,172.49,119.51Z\"></path>","fill":"<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM169.66,133.66l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35a8,8,0,0,1,11.32,11.32ZM48,80V48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80Z\"></path>"},"calendar-dots":{"regular":"<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-68-76a12,12,0,1,1-12-12A12,12,0,0,1,140,132Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,132ZM96,172a12,12,0,1,1-12-12A12,12,0,0,1,96,172Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,140,172Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,172Z\"></path>","duotone":"<path d=\"M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z\" opacity=\"0.2\"></path><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-68-76a12,12,0,1,1-12-12A12,12,0,0,1,140,132Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,132ZM96,172a12,12,0,1,1-12-12A12,12,0,0,1,96,172Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,140,172Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,172Z\"></path>","bold":"<path d=\"M208,28H188V24a12,12,0,0,0-24,0v4H92V24a12,12,0,0,0-24,0v4H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28ZM68,52a12,12,0,0,0,24,0h72a12,12,0,0,0,24,0h16V76H52V52ZM52,204V100H204V204Zm92-76a16,16,0,1,1-16-16A16,16,0,0,1,144,128Zm48,0a16,16,0,1,1-16-16A16,16,0,0,1,192,128ZM96,176a16,16,0,1,1-16-16A16,16,0,0,1,96,176Zm48,0a16,16,0,1,1-16-16A16,16,0,0,1,144,176Zm48,0a16,16,0,1,1-16-16A16,16,0,0,1,192,176Z\"></path>","fill":"<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM84,184a12,12,0,1,1,12-12A12,12,0,0,1,84,184Zm44,0a12,12,0,1,1,12-12A12,12,0,0,1,128,184Zm0-40a12,12,0,1,1,12-12A12,12,0,0,1,128,144Zm44,40a12,12,0,1,1,12-12A12,12,0,0,1,172,184Zm0-40a12,12,0,1,1,12-12A12,12,0,0,1,172,144Zm36-64H48V48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24Z\"></path>"},"calendar-plus":{"regular":"<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-48-56a8,8,0,0,1-8,8H136v16a8,8,0,0,1-16,0V160H104a8,8,0,0,1,0-16h16V128a8,8,0,0,1,16,0v16h16A8,8,0,0,1,160,152Z\"></path>","duotone":"<path d=\"M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z\" opacity=\"0.2\"></path><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-48-56a8,8,0,0,1-8,8H136v16a8,8,0,0,1-16,0V160H104a8,8,0,0,1,0-16h16V128a8,8,0,0,1,16,0v16h16A8,8,0,0,1,160,152Z\"></path>","bold":"<path d=\"M208,28H188V24a12,12,0,0,0-24,0v4H92V24a12,12,0,0,0-24,0v4H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28ZM68,52a12,12,0,0,0,24,0h72a12,12,0,0,0,24,0h16V76H52V52ZM52,204V100H204V204Zm112-52a12,12,0,0,1-12,12H140v12a12,12,0,0,1-24,0V164H104a12,12,0,0,1,0-24h12V128a12,12,0,0,1,24,0v12h12A12,12,0,0,1,164,152Z\"></path>","fill":"<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM152,160H136v16a8,8,0,0,1-16,0V160H104a8,8,0,0,1,0-16h16V128a8,8,0,0,1,16,0v16h16a8,8,0,0,1,0,16ZM48,80V48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80Z\"></path>"},"camera":{"regular":"<path d=\"M208,56H180.28L166.65,35.56A8,8,0,0,0,160,32H96a8,8,0,0,0-6.65,3.56L75.71,56H48A24,24,0,0,0,24,80V192a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V80A24,24,0,0,0,208,56Zm8,136a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8H80a8,8,0,0,0,6.66-3.56L100.28,48h55.43l13.63,20.44A8,8,0,0,0,176,72h32a8,8,0,0,1,8,8ZM128,88a44,44,0,1,0,44,44A44.05,44.05,0,0,0,128,88Zm0,72a28,28,0,1,1,28-28A28,28,0,0,1,128,160Z\"></path>","duotone":"<path d=\"M208,64H176L160,40H96L80,64H48A16,16,0,0,0,32,80V192a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V80A16,16,0,0,0,208,64ZM128,168a36,36,0,1,1,36-36A36,36,0,0,1,128,168Z\" opacity=\"0.2\"></path><path d=\"M208,56H180.28L166.65,35.56A8,8,0,0,0,160,32H96a8,8,0,0,0-6.65,3.56L75.71,56H48A24,24,0,0,0,24,80V192a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V80A24,24,0,0,0,208,56Zm8,136a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8H80a8,8,0,0,0,6.66-3.56L100.28,48h55.43l13.63,20.44A8,8,0,0,0,176,72h32a8,8,0,0,1,8,8ZM128,88a44,44,0,1,0,44,44A44.05,44.05,0,0,0,128,88Zm0,72a28,28,0,1,1,28-28A28,28,0,0,1,128,160Z\"></path>","bold":"<path d=\"M208,52H182.42L170,33.34A12,12,0,0,0,160,28H96a12,12,0,0,0-10,5.34L73.57,52H48A28,28,0,0,0,20,80V192a28,28,0,0,0,28,28H208a28,28,0,0,0,28-28V80A28,28,0,0,0,208,52Zm4,140a4,4,0,0,1-4,4H48a4,4,0,0,1-4-4V80a4,4,0,0,1,4-4H80a12,12,0,0,0,10-5.34L102.42,52h51.15L166,70.66A12,12,0,0,0,176,76h32a4,4,0,0,1,4,4ZM128,84a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,84Zm0,72a24,24,0,1,1,24-24A24,24,0,0,1,128,156Z\"></path>","fill":"<path d=\"M208,56H180.28L166.65,35.56A8,8,0,0,0,160,32H96a8,8,0,0,0-6.65,3.56L75.71,56H48A24,24,0,0,0,24,80V192a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V80A24,24,0,0,0,208,56Zm-44,76a36,36,0,1,1-36-36A36,36,0,0,1,164,132Z\"></path>"},"cards":{"regular":"<path d=\"M184,72H40A16,16,0,0,0,24,88V200a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V88A16,16,0,0,0,184,72Zm0,128H40V88H184V200ZM232,56V176a8,8,0,0,1-16,0V56H64a8,8,0,0,1,0-16H216A16,16,0,0,1,232,56Z\"></path>","duotone":"<path d=\"M192,88V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V88a8,8,0,0,1,8-8H184A8,8,0,0,1,192,88Z\" opacity=\"0.2\"></path><path d=\"M184,72H40A16,16,0,0,0,24,88V200a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V88A16,16,0,0,0,184,72Zm0,128H40V88H184V200ZM232,56V176a8,8,0,0,1-16,0V56H64a8,8,0,0,1,0-16H216A16,16,0,0,1,232,56Z\"></path>","bold":"<path d=\"M180,72H36A20,20,0,0,0,16,92V204a20,20,0,0,0,20,20H180a20,20,0,0,0,20-20V92A20,20,0,0,0,180,72Zm-4,128H40V96H176ZM240,52V176a12,12,0,0,1-24,0V56H64a12,12,0,0,1,0-24H220A20,20,0,0,1,240,52Z\"></path>","fill":"<path d=\"M200,88V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V88A16,16,0,0,1,40,72H184A16,16,0,0,1,200,88Zm16-48H64a8,8,0,0,0,0,16H216V176a8,8,0,0,0,16,0V56A16,16,0,0,0,216,40Z\"></path>"},"caret-down":{"regular":"<path d=\"M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z\"></path>","duotone":"<path d=\"M208,96l-80,80L48,96Z\" opacity=\"0.2\"></path><path d=\"M215.39,92.94A8,8,0,0,0,208,88H48a8,8,0,0,0-5.66,13.66l80,80a8,8,0,0,0,11.32,0l80-80A8,8,0,0,0,215.39,92.94ZM128,164.69,67.31,104H188.69Z\"></path>","bold":"<path d=\"M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z\"></path>","fill":"<path d=\"M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,48,88H208a8,8,0,0,1,5.66,13.66Z\"></path>"},"caret-left":{"regular":"<path d=\"M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z\"></path>","duotone":"<path d=\"M160,48V208L80,128Z\" opacity=\"0.2\"></path><path d=\"M163.06,40.61a8,8,0,0,0-8.72,1.73l-80,80a8,8,0,0,0,0,11.32l80,80A8,8,0,0,0,168,208V48A8,8,0,0,0,163.06,40.61ZM152,188.69,91.31,128,152,67.31Z\"></path>","bold":"<path d=\"M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z\"></path>","fill":"<path d=\"M168,48V208a8,8,0,0,1-13.66,5.66l-80-80a8,8,0,0,1,0-11.32l80-80A8,8,0,0,1,168,48Z\"></path>"},"caret-right":{"regular":"<path d=\"M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z\"></path>","duotone":"<path d=\"M176,128,96,208V48Z\" opacity=\"0.2\"></path><path d=\"M181.66,122.34l-80-80A8,8,0,0,0,88,48V208a8,8,0,0,0,13.66,5.66l80-80A8,8,0,0,0,181.66,122.34ZM104,188.69V67.31L164.69,128Z\"></path>","bold":"<path d=\"M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z\"></path>","fill":"<path d=\"M181.66,133.66l-80,80A8,8,0,0,1,88,208V48a8,8,0,0,1,13.66-5.66l80,80A8,8,0,0,1,181.66,133.66Z\"></path>"},"caret-up-down":{"regular":"<path d=\"M181.66,170.34a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-48-48a8,8,0,0,1,11.32-11.32L128,212.69l42.34-42.35A8,8,0,0,1,181.66,170.34Zm-96-84.68L128,43.31l42.34,42.35a8,8,0,0,0,11.32-11.32l-48-48a8,8,0,0,0-11.32,0l-48,48A8,8,0,0,0,85.66,85.66Z\"></path>","duotone":"<path d=\"M80,176h96l-48,48ZM128,32,80,80h96Z\" opacity=\"0.2\"></path><path d=\"M176,168H80a8,8,0,0,0-5.66,13.66l48,48a8,8,0,0,0,11.32,0l48-48A8,8,0,0,0,176,168Zm-48,44.69L99.31,184h57.38ZM80,88h96a8,8,0,0,0,5.66-13.66l-48-48a8,8,0,0,0-11.32,0l-48,48A8,8,0,0,0,80,88Zm48-44.69L156.69,72H99.31Z\"></path>","bold":"<path d=\"M184.49,167.51a12,12,0,0,1,0,17l-48,48a12,12,0,0,1-17,0l-48-48a12,12,0,0,1,17-17L128,207l39.51-39.52A12,12,0,0,1,184.49,167.51Zm-96-79L128,49l39.51,39.52a12,12,0,0,0,17-17l-48-48a12,12,0,0,0-17,0l-48,48a12,12,0,0,0,17,17Z\"></path>","fill":"<path d=\"M72.61,83.06a8,8,0,0,1,1.73-8.72l48-48a8,8,0,0,1,11.32,0l48,48A8,8,0,0,1,176,88H80A8,8,0,0,1,72.61,83.06ZM176,168H80a8,8,0,0,0-5.66,13.66l48,48a8,8,0,0,0,11.32,0l48-48A8,8,0,0,0,176,168Z\"></path>"},"chart-bar":{"regular":"<path d=\"M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z\"></path>","duotone":"<path d=\"M208,40V208H152V40Z\" opacity=\"0.2\"></path><path d=\"M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z\"></path>","bold":"<path d=\"M224,196h-4V40a12,12,0,0,0-12-12H152a12,12,0,0,0-12,12V76H96A12,12,0,0,0,84,88v36H48a12,12,0,0,0-12,12v60H32a12,12,0,0,0,0,24H224a12,12,0,0,0,0-24ZM164,52h32V196H164Zm-56,48h32v96H108ZM60,148H84v48H60Z\"></path>","fill":"<path d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1,0-16h8V136a8,8,0,0,1,8-8H72a8,8,0,0,1,8,8v64H96V88a8,8,0,0,1,8-8h32a8,8,0,0,1,8,8V200h16V40a8,8,0,0,1,8-8h40a8,8,0,0,1,8,8V200h8A8,8,0,0,1,232,208Z\"></path>"},"chart-bar-horizontal":{"regular":"<path d=\"M224,96H184V56a8,8,0,0,0-8-8H56V40a8,8,0,0,0-16,0V216a8,8,0,0,0,16,0v-8h88a8,8,0,0,0,8-8V160h72a8,8,0,0,0,8-8V104A8,8,0,0,0,224,96ZM168,64V96H56V64ZM136,192H56V160h80Zm80-48H56V112H216Z\"></path>","duotone":"<path d=\"M224,104v48H48V104Z\" opacity=\"0.2\"></path><path d=\"M224,96H184V56a8,8,0,0,0-8-8H56V40a8,8,0,0,0-16,0V216a8,8,0,0,0,16,0v-8h88a8,8,0,0,0,8-8V160h72a8,8,0,0,0,8-8V104A8,8,0,0,0,224,96ZM168,64V96H56V64ZM136,192H56V160h80Zm80-48H56V112H216Z\"></path>","bold":"<path d=\"M224,92H188V56a12,12,0,0,0-12-12H60V40a12,12,0,0,0-24,0V216a12,12,0,0,0,24,0v-4h84a12,12,0,0,0,12-12V164h68a12,12,0,0,0,12-12V104A12,12,0,0,0,224,92ZM164,68V92H60V68ZM132,188H60V164h72Zm80-48H60V116H212Z\"></path>","fill":"<path d=\"M232,112v32a8,8,0,0,1-8,8H56v16h88a8,8,0,0,1,8,8v24a8,8,0,0,1-8,8H56v8a8,8,0,0,1-16,0V40a8,8,0,0,1,16,0v8H176a8,8,0,0,1,8,8V80a8,8,0,0,1-8,8H56v16H224A8,8,0,0,1,232,112Z\"></path>"},"chart-donut":{"regular":"<path d=\"M128,24a8,8,0,0,0-8,8V88a8,8,0,0,0,8,8,32,32,0,1,1-27.72,16,8,8,0,0,0-2.93-10.93l-48.5-28A8,8,0,0,0,37.92,76,104,104,0,1,0,128,24ZM48.09,91.1,83,111.26A48.09,48.09,0,0,0,80,128c0,1.53.08,3,.22,4.52L41.28,143A88.16,88.16,0,0,1,48.09,91.1Zm-2.67,67.31,39-10.44A48.1,48.1,0,0,0,120,175.32v40.31A88.2,88.2,0,0,1,45.42,158.41ZM136,215.63V175.32a48,48,0,0,0,0-94.65V40.36a88,88,0,0,1,0,175.27Z\"></path>","duotone":"<path d=\"M224,128a96,96,0,0,1-96,96V168a40,40,0,0,0,0-80V32A96,96,0,0,1,224,128Z\" opacity=\"0.2\"></path><path d=\"M128,24a8,8,0,0,0-8,8V88a8,8,0,0,0,8,8,32,32,0,1,1-27.72,16,8,8,0,0,0-2.93-10.93l-48.5-28A8,8,0,0,0,37.92,76,104,104,0,1,0,128,24ZM48.09,91.1,83,111.26A48.09,48.09,0,0,0,80,128c0,1.53.08,3,.22,4.52L41.28,143A88.16,88.16,0,0,1,48.09,91.1Zm-2.67,67.31,39-10.44A48.1,48.1,0,0,0,120,175.32v40.31A88.2,88.2,0,0,1,45.42,158.41ZM136,215.63V175.32a48,48,0,0,0,0-94.65V40.36a88,88,0,0,1,0,175.27Z\"></path>","bold":"<path d=\"M128,20a12,12,0,0,0-12,12V88a12,12,0,0,0,12,12,28,28,0,1,1-24.26,14A12,12,0,0,0,99.35,97.6l-48.5-28A12,12,0,0,0,34.46,74,108,108,0,1,0,128,20ZM50,96.81l28.2,16.28A52.08,52.08,0,0,0,76,128c0,.5,0,1,0,1.5l-31.43,8.42A83.21,83.21,0,0,1,44,128,84.35,84.35,0,0,1,50,96.81Zm.83,64.3,31.43-8.43A52.2,52.2,0,0,0,116,178.59v32.54A84.26,84.26,0,0,1,50.81,161.11Zm89.19,50V178.59A52,52,0,0,0,140,77.4V44.85a84,84,0,0,1,0,166.28Z\"></path>","fill":"<path d=\"M120,161.94v65.34a4,4,0,0,1-4.46,4,104.28,104.28,0,0,1-84-64.5,4,4,0,0,1,2.69-5.34L97.32,144.5a4,4,0,0,1,4.35,1.66,32.25,32.25,0,0,0,15.59,12A4,4,0,0,1,120,161.94ZM128.06,24A8,8,0,0,0,120,32V88a7.94,7.94,0,0,0,7.87,8,32,32,0,0,1,10.86,62.15,4,4,0,0,0-2.73,3.79v65.34a4,4,0,0,0,4.45,4A104,104,0,0,0,128.06,24Zm-32,101.49a32,32,0,0,1,4.15-13.42l0-.07a8,8,0,0,0-.57-8.87A8.36,8.36,0,0,0,97.18,101L48.85,73.06A8,8,0,0,0,37.92,76,104.12,104.12,0,0,0,25,142.68,4,4,0,0,0,30,146L93.22,129A3.94,3.94,0,0,0,96.1,125.49Z\"></path>"},"chart-line":{"regular":"<path d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0v94.37L90.73,98a8,8,0,0,1,10.07-.38l58.81,44.11L218.73,90a8,8,0,1,1,10.54,12l-64,56a8,8,0,0,1-10.07.38L96.39,114.29,40,163.63V200H224A8,8,0,0,1,232,208Z\"></path>","duotone":"<path d=\"M224,64V208H32V48H208A16,16,0,0,1,224,64Z\" opacity=\"0.2\"></path><path d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0v94.37L90.73,98a8,8,0,0,1,10.07-.38l58.81,44.11L218.73,90a8,8,0,1,1,10.54,12l-64,56a8,8,0,0,1-10.07.38L96.39,114.29,40,163.63V200H224A8,8,0,0,1,232,208Z\"></path>","bold":"<path d=\"M236,208a12,12,0,0,1-12,12H32a12,12,0,0,1-12-12V48a12,12,0,0,1,24,0v85.55L88.1,95a12,12,0,0,1,15.1-.57l56.22,42.16L216.1,87A12,12,0,1,1,231.9,105l-64,56a12,12,0,0,1-15.1.57L96.58,119.44,44,165.45V196H224A12,12,0,0,1,236,208Z\"></path>","fill":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM200,176a8,8,0,0,1,0,16H56a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v62.92l34.88-29.07a8,8,0,0,1,9.56-.51l43,28.69,43.41-36.18a8,8,0,0,1,10.24,12.3l-48,40a8,8,0,0,1-9.56.51l-43-28.69L64,155.75V176Z\"></path>"},"chart-line-up":{"regular":"<path d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0V156.69l50.34-50.35a8,8,0,0,1,11.32,0L128,132.69,180.69,80H160a8,8,0,0,1,0-16h40a8,8,0,0,1,8,8v40a8,8,0,0,1-16,0V91.31l-58.34,58.35a8,8,0,0,1-11.32,0L96,123.31l-56,56V200H224A8,8,0,0,1,232,208Z\"></path>","duotone":"<path d=\"M224,64V208H32V48H208A16,16,0,0,1,224,64Z\" opacity=\"0.2\"></path><path d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0V156.69l50.34-50.35a8,8,0,0,1,11.32,0L128,132.69,180.69,80H160a8,8,0,0,1,0-16h40a8,8,0,0,1,8,8v40a8,8,0,0,1-16,0V91.31l-58.34,58.35a8,8,0,0,1-11.32,0L96,123.31l-56,56V200H224A8,8,0,0,1,232,208Z\"></path>","bold":"<path d=\"M236,208a12,12,0,0,1-12,12H32a12,12,0,0,1-12-12V48a12,12,0,0,1,24,0v99l43.51-43.52a12,12,0,0,1,17,0L128,127l43-43H160a12,12,0,0,1,0-24h40a12,12,0,0,1,12,12v40a12,12,0,0,1-24,0V101l-51.51,51.52a12,12,0,0,1-17,0L96,129,44,181v15H224A12,12,0,0,1,236,208Z\"></path>","fill":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM200,192H56a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v76.69l34.34-34.35a8,8,0,0,1,11.32,0L128,132.69,172.69,88H144a8,8,0,0,1,0-16h48a8,8,0,0,1,8,8v48a8,8,0,0,1-16,0V99.31l-50.34,50.35a8,8,0,0,1-11.32,0L104,131.31l-40,40V176H200a8,8,0,0,1,0,16Z\"></path>"},"chat-text":{"regular":"<path d=\"M216,48H40A16,16,0,0,0,24,64V224a15.85,15.85,0,0,0,9.24,14.5A16.13,16.13,0,0,0,40,240a15.89,15.89,0,0,0,10.25-3.78l.09-.07L83,208H216a16,16,0,0,0,16-16V64A16,16,0,0,0,216,48ZM40,224h0ZM216,192H80a8,8,0,0,0-5.23,1.95L40,224V64H216ZM88,112a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H96A8,8,0,0,1,88,112Zm0,32a8,8,0,0,1,8-8h64a8,8,0,1,1,0,16H96A8,8,0,0,1,88,144Z\"></path>","duotone":"<path d=\"M224,64V192a8,8,0,0,1-8,8H80L45.15,230.11A8,8,0,0,1,32,224V64a8,8,0,0,1,8-8H216A8,8,0,0,1,224,64Z\" opacity=\"0.2\"></path><path d=\"M216,48H40A16,16,0,0,0,24,64V224a15.85,15.85,0,0,0,9.24,14.5A16.13,16.13,0,0,0,40,240a15.89,15.89,0,0,0,10.25-3.78l.09-.07L83,208H216a16,16,0,0,0,16-16V64A16,16,0,0,0,216,48ZM40,224h0ZM216,192H80a8,8,0,0,0-5.23,1.95L40,224V64H216ZM88,112a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H96A8,8,0,0,1,88,112Zm0,32a8,8,0,0,1,8-8h64a8,8,0,1,1,0,16H96A8,8,0,0,1,88,144Z\"></path>","bold":"<path d=\"M216,44H40A20,20,0,0,0,20,64V224A19.82,19.82,0,0,0,31.56,242.1a20.14,20.14,0,0,0,8.49,1.9,19.91,19.91,0,0,0,12.82-4.72l.12-.11L84.47,212H216a20,20,0,0,0,20-20V64A20,20,0,0,0,216,44Zm-4,144H80a11.93,11.93,0,0,0-7.84,2.92L44,215.23V68H212ZM84,108A12,12,0,0,1,96,96h64a12,12,0,1,1,0,24H96A12,12,0,0,1,84,108Zm0,40a12,12,0,0,1,12-12h64a12,12,0,0,1,0,24H96A12,12,0,0,1,84,148Z\"></path>","fill":"<path d=\"M216,48H40A16,16,0,0,0,24,64V224a15.84,15.84,0,0,0,9.25,14.5A16.05,16.05,0,0,0,40,240a15.89,15.89,0,0,0,10.25-3.78l.09-.07L83,208H216a16,16,0,0,0,16-16V64A16,16,0,0,0,216,48ZM160,152H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Z\"></path>"},"chats-circle":{"regular":"<path d=\"M232.07,186.76a80,80,0,0,0-62.5-114.17A80,80,0,1,0,23.93,138.76l-7.27,24.71a16,16,0,0,0,19.87,19.87l24.71-7.27a80.39,80.39,0,0,0,25.18,7.35,80,80,0,0,0,108.34,40.65l24.71,7.27a16,16,0,0,0,19.87-19.86ZM62,159.5a8.28,8.28,0,0,0-2.26.32L32,168l8.17-27.76a8,8,0,0,0-.63-6,64,64,0,1,1,26.26,26.26A8,8,0,0,0,62,159.5Zm153.79,28.73L224,216l-27.76-8.17a8,8,0,0,0-6,.63,64.05,64.05,0,0,1-85.87-24.88A79.93,79.93,0,0,0,174.7,89.71a64,64,0,0,1,41.75,92.48A8,8,0,0,0,215.82,188.23Z\"></path>","duotone":"<path d=\"M231.66,213.73a8,8,0,0,1-9.93,9.93L194,215.5A72.05,72.05,0,0,1,92.06,175.89h0c1.31.07,2.62.11,3.94.11a72,72,0,0,0,67.93-95.88h0A72,72,0,0,1,223.5,186Z\" opacity=\"0.2\"></path><path d=\"M232.07,186.76a80,80,0,0,0-62.5-114.17A80,80,0,1,0,23.93,138.76l-7.27,24.71a16,16,0,0,0,19.87,19.87l24.71-7.27a80.39,80.39,0,0,0,25.18,7.35,80,80,0,0,0,108.34,40.65l24.71,7.27a16,16,0,0,0,19.87-19.86ZM62,159.5a8.28,8.28,0,0,0-2.26.32L32,168l8.17-27.76a8,8,0,0,0-.63-6,64,64,0,1,1,26.26,26.26A8,8,0,0,0,62,159.5Zm153.79,28.73L224,216l-27.76-8.17a8,8,0,0,0-6,.63,64.05,64.05,0,0,1-85.87-24.88A79.93,79.93,0,0,0,174.7,89.71a64,64,0,0,1,41.75,92.48A8,8,0,0,0,215.82,188.23Z\"></path>","bold":"<path d=\"M236.34,187.09A84,84,0,0,0,172.29,68.9,84,84,0,0,0,19.66,139.09l-6.84,23.26a20,20,0,0,0,24.83,24.83l23.26-6.84a83.94,83.94,0,0,0,22.76,6.74,84.06,84.06,0,0,0,111.42,41.26l23.26,6.84a20,20,0,0,0,24.83-24.83ZM62,155.5a11.88,11.88,0,0,0-3.39.49l-20.72,6.09L44,141.35a12,12,0,0,0-.93-9A60,60,0,1,1,67.7,156.92,12,12,0,0,0,62,155.5Zm150.89,24.8a12,12,0,0,0-.93,9l6.09,20.73L197.36,204a12,12,0,0,0-9.06.93A60,60,0,0,1,111,186.63a83.93,83.93,0,0,0,68.55-91.37,60,60,0,0,1,33.38,85Z\"></path>","fill":"<path d=\"M232.07,186.76a80,80,0,0,0-62.5-114.17A80,80,0,1,0,23.93,138.76l-7.27,24.71a16,16,0,0,0,19.87,19.87l24.71-7.27a80.39,80.39,0,0,0,25.18,7.35,80,80,0,0,0,108.34,40.65l24.71,7.27a16,16,0,0,0,19.87-19.86Zm-16.25,1.47L224,216l-27.76-8.17a8,8,0,0,0-6,.63,64.05,64.05,0,0,1-85.87-24.88A79.93,79.93,0,0,0,174.7,89.71a64,64,0,0,1,41.75,92.48A8,8,0,0,0,215.82,188.23Z\"></path>"},"check":{"regular":"<path d=\"M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z\"></path>","duotone":"<path d=\"M232,56V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56Z\" opacity=\"0.2\"></path><path d=\"M205.66,85.66l-96,96a8,8,0,0,1-11.32,0l-40-40a8,8,0,0,1,11.32-11.32L104,164.69l90.34-90.35a8,8,0,0,1,11.32,11.32Z\"></path>","bold":"<path d=\"M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z\"></path>","fill":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM205.66,85.66l-96,96a8,8,0,0,1-11.32,0l-40-40a8,8,0,0,1,11.32-11.32L104,164.69l90.34-90.35a8,8,0,0,1,11.32,11.32Z\"></path>"},"check-circle":{"regular":"<path d=\"M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"></path>","duotone":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\"0.2\"></path><path d=\"M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"></path>","bold":"<path d=\"M176.49,95.51a12,12,0,0,1,0,17l-56,56a12,12,0,0,1-17,0l-24-24a12,12,0,1,1,17-17L112,143l47.51-47.52A12,12,0,0,1,176.49,95.51ZM236,128A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z\"></path>","fill":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z\"></path>"},"clock":{"regular":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z\"></path>","duotone":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\"0.2\"></path><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z\"></path>","bold":"<path d=\"M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm0,192a84,84,0,1,1,84-84A84.09,84.09,0,0,1,128,212Zm68-84a12,12,0,0,1-12,12H128a12,12,0,0,1-12-12V72a12,12,0,0,1,24,0v44h44A12,12,0,0,1,196,128Z\"></path>","fill":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm56,112H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48a8,8,0,0,1,0,16Z\"></path>"},"clock-countdown":{"regular":"<path d=\"M232,136.66A104.12,104.12,0,1,1,119.34,24,8,8,0,0,1,120.66,40,88.12,88.12,0,1,0,216,135.34,8,8,0,0,1,232,136.66ZM120,72v56a8,8,0,0,0,8,8h56a8,8,0,0,0,0-16H136V72a8,8,0,0,0-16,0Zm40-24a12,12,0,1,0-12-12A12,12,0,0,0,160,48Zm36,24a12,12,0,1,0-12-12A12,12,0,0,0,196,72Zm24,36a12,12,0,1,0-12-12A12,12,0,0,0,220,108Z\"></path>","duotone":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\"0.2\"></path><path d=\"M232,136.66A104.12,104.12,0,1,1,119.34,24,8,8,0,0,1,120.66,40,88.12,88.12,0,1,0,216,135.34,8,8,0,0,1,232,136.66ZM120,72v56a8,8,0,0,0,8,8h56a8,8,0,0,0,0-16H136V72a8,8,0,0,0-16,0Zm40-24a12,12,0,1,0-12-12A12,12,0,0,0,160,48Zm36,24a12,12,0,1,0-12-12A12,12,0,0,0,196,72Zm24,36a12,12,0,1,0-12-12A12,12,0,0,0,220,108Z\"></path>","bold":"<path d=\"M236,137A108.13,108.13,0,1,1,119,20,12,12,0,0,1,121,44,84.12,84.12,0,1,0,212,135,12,12,0,1,1,236,137ZM116,76v52a12,12,0,0,0,12,12h52a12,12,0,0,0,0-24H140V76a12,12,0,0,0-24,0Zm92,20a16,16,0,1,0-16-16A16,16,0,0,0,208,96ZM176,64a16,16,0,1,0-16-16A16,16,0,0,0,176,64Z\"></path>","fill":"<path d=\"M208,96a12,12,0,1,1,12,12A12,12,0,0,1,208,96ZM196,72a12,12,0,1,0-12-12A12,12,0,0,0,196,72Zm28.66,56a8,8,0,0,0-8.63,7.31A88.12,88.12,0,1,1,120.66,40,8,8,0,0,0,119.34,24,104.12,104.12,0,1,0,232,136.66,8,8,0,0,0,224.66,128ZM128,56a72,72,0,1,1-72,72A72.08,72.08,0,0,1,128,56Zm-8,72a8,8,0,0,0,8,8h48a8,8,0,0,0,0-16H136V80a8,8,0,0,0-16,0Zm40-80a12,12,0,1,0-12-12A12,12,0,0,0,160,48Z\"></path>"},"columns":{"regular":"<path d=\"M104,32H64A16,16,0,0,0,48,48V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32Zm0,176H64V48h40ZM192,32H152a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,192,32Zm0,176H152V48h40Z\"></path>","duotone":"<path d=\"M112,48V208a8,8,0,0,1-8,8H64a8,8,0,0,1-8-8V48a8,8,0,0,1,8-8h40A8,8,0,0,1,112,48Zm80-8H152a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8h40a8,8,0,0,0,8-8V48A8,8,0,0,0,192,40Z\" opacity=\"0.2\"></path><path d=\"M104,32H64A16,16,0,0,0,48,48V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32Zm0,176H64V48h40ZM192,32H152a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,192,32Zm0,176H152V48h40Z\"></path>","bold":"<path d=\"M100,28H64A20,20,0,0,0,44,48V208a20,20,0,0,0,20,20h36a20,20,0,0,0,20-20V48A20,20,0,0,0,100,28ZM96,204H68V52H96ZM192,28H156a20,20,0,0,0-20,20V208a20,20,0,0,0,20,20h36a20,20,0,0,0,20-20V48A20,20,0,0,0,192,28Zm-4,176H160V52h28Z\"></path>","fill":"<path d=\"M120,48V208a16,16,0,0,1-16,16H64a16,16,0,0,1-16-16V48A16,16,0,0,1,64,32h40A16,16,0,0,1,120,48Zm72-16H152a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,192,32Z\"></path>"},"copy":{"regular":"<path d=\"M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z\"></path>","duotone":"<path d=\"M216,40V168H168V88H88V40Z\" opacity=\"0.2\"></path><path d=\"M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z\"></path>","bold":"<path d=\"M216,28H88A12,12,0,0,0,76,40V76H40A12,12,0,0,0,28,88V216a12,12,0,0,0,12,12H168a12,12,0,0,0,12-12V180h36a12,12,0,0,0,12-12V40A12,12,0,0,0,216,28ZM156,204H52V100H156Zm48-48H180V88a12,12,0,0,0-12-12H100V52H204Z\"></path>","fill":"<path d=\"M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32Zm-8,128H176V88a8,8,0,0,0-8-8H96V48H208Z\"></path>"},"cube":{"regular":"<path d=\"M223.68,66.15,135.68,18h0a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32h0l80.34,44L128,120,47.66,76ZM40,90l80,43.78v85.79L40,175.82Zm96,129.57V133.82L216,90v85.78Z\"></path>","duotone":"<path d=\"M128,129.09V232a8,8,0,0,1-3.84-1l-88-48.16a8,8,0,0,1-4.16-7V80.2a8,8,0,0,1,.7-3.27Z\" opacity=\"0.2\"></path><path d=\"M223.68,66.15,135.68,18h0a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32h0l80.34,44L128,120,47.66,76ZM40,90l80,43.78v85.79L40,175.82Zm96,129.57V133.82L216,90v85.78Z\"></path>","bold":"<path d=\"M225.6,62.64l-88-48.17a19.91,19.91,0,0,0-19.2,0l-88,48.17A20,20,0,0,0,20,80.19v95.62a20,20,0,0,0,10.4,17.55l88,48.17a19.89,19.89,0,0,0,19.2,0l88-48.17A20,20,0,0,0,236,175.81V80.19A20,20,0,0,0,225.6,62.64ZM128,36.57,200,76,128,115.4,56,76ZM44,96.79l72,39.4v76.67L44,173.44Zm96,116.07V136.19l72-39.4v76.65Z\"></path>","fill":"<path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,120,47.65,76,128,32l80.35,44Zm8,99.64V133.83l80-43.78v85.76Z\"></path>"},"database":{"regular":"<path d=\"M128,24C74.17,24,32,48.6,32,80v96c0,31.4,42.17,56,96,56s96-24.6,96-56V80C224,48.6,181.83,24,128,24Zm80,104c0,9.62-7.88,19.43-21.61,26.92C170.93,163.35,150.19,168,128,168s-42.93-4.65-58.39-13.08C55.88,147.43,48,137.62,48,128V111.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64ZM69.61,53.08C85.07,44.65,105.81,40,128,40s42.93,4.65,58.39,13.08C200.12,60.57,208,70.38,208,80s-7.88,19.43-21.61,26.92C170.93,115.35,150.19,120,128,120s-42.93-4.65-58.39-13.08C55.88,99.43,48,89.62,48,80S55.88,60.57,69.61,53.08ZM186.39,202.92C170.93,211.35,150.19,216,128,216s-42.93-4.65-58.39-13.08C55.88,195.43,48,185.62,48,176V159.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64V176C208,185.62,200.12,195.43,186.39,202.92Z\"></path>","duotone":"<path d=\"M216,80c0,26.51-39.4,48-88,48S40,106.51,40,80s39.4-48,88-48S216,53.49,216,80Z\" opacity=\"0.2\"></path><path d=\"M128,24C74.17,24,32,48.6,32,80v96c0,31.4,42.17,56,96,56s96-24.6,96-56V80C224,48.6,181.83,24,128,24Zm80,104c0,9.62-7.88,19.43-21.61,26.92C170.93,163.35,150.19,168,128,168s-42.93-4.65-58.39-13.08C55.88,147.43,48,137.62,48,128V111.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64ZM69.61,53.08C85.07,44.65,105.81,40,128,40s42.93,4.65,58.39,13.08C200.12,60.57,208,70.38,208,80s-7.88,19.43-21.61,26.92C170.93,115.35,150.19,120,128,120s-42.93-4.65-58.39-13.08C55.88,99.43,48,89.62,48,80S55.88,60.57,69.61,53.08ZM186.39,202.92C170.93,211.35,150.19,216,128,216s-42.93-4.65-58.39-13.08C55.88,195.43,48,185.62,48,176V159.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64V176C208,185.62,200.12,195.43,186.39,202.92Z\"></path>","bold":"<path d=\"M196,35.52C177.62,25.51,153.48,20,128,20S78.38,25.51,60,35.52C39.37,46.79,28,62.58,28,80v96c0,17.42,11.37,33.21,32,44.48,18.35,10,42.49,15.52,68,15.52s49.62-5.51,68-15.52c20.66-11.27,32-27.06,32-44.48V80C228,62.58,216.63,46.79,196,35.52ZM204,128c0,17-31.21,36-76,36s-76-19-76-36v-8.46a88.9,88.9,0,0,0,8,4.94c18.35,10,42.49,15.52,68,15.52s49.62-5.51,68-15.52a88.9,88.9,0,0,0,8-4.94ZM128,44c44.79,0,76,19,76,36s-31.21,36-76,36S52,97,52,80,83.21,44,128,44Zm0,168c-44.79,0-76-19-76-36v-8.46a88.9,88.9,0,0,0,8,4.94c18.35,10,42.49,15.52,68,15.52s49.62-5.51,68-15.52a88.9,88.9,0,0,0,8-4.94V176C204,193,172.79,212,128,212Z\"></path>","fill":"<path d=\"M128,24C74.17,24,32,48.6,32,80v96c0,31.4,42.17,56,96,56s96-24.6,96-56V80C224,48.6,181.83,24,128,24Zm80,104c0,9.62-7.88,19.43-21.61,26.92C170.93,163.35,150.19,168,128,168s-42.93-4.65-58.39-13.08C55.88,147.43,48,137.62,48,128V111.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64Zm-21.61,74.92C170.93,211.35,150.19,216,128,216s-42.93-4.65-58.39-13.08C55.88,195.43,48,185.62,48,176V159.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64V176C208,185.62,200.12,195.43,186.39,202.92Z\"></path>"},"dots-three":{"regular":"<path d=\"M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z\"></path>","duotone":"<path d=\"M240,96v64a16,16,0,0,1-16,16H32a16,16,0,0,1-16-16V96A16,16,0,0,1,32,80H224A16,16,0,0,1,240,96Z\" opacity=\"0.2\"></path><path d=\"M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z\"></path>","bold":"<path d=\"M144,128a16,16,0,1,1-16-16A16,16,0,0,1,144,128ZM60,112a16,16,0,1,0,16,16A16,16,0,0,0,60,112Zm136,0a16,16,0,1,0,16,16A16,16,0,0,0,196,112Z\"></path>","fill":"<path d=\"M224,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V96A16,16,0,0,0,224,80ZM60,140a12,12,0,1,1,12-12A12,12,0,0,1,60,140Zm68,0a12,12,0,1,1,12-12A12,12,0,0,1,128,140Zm68,0a12,12,0,1,1,12-12A12,12,0,0,1,196,140Z\"></path>"},"download-simple":{"regular":"<path d=\"M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z\"></path>","duotone":"<path d=\"M216,48V208H40V48A16,16,0,0,1,56,32H200A16,16,0,0,1,216,48Z\" opacity=\"0.2\"></path><path d=\"M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z\"></path>","bold":"<path d=\"M228,144v64a12,12,0,0,1-12,12H40a12,12,0,0,1-12-12V144a12,12,0,0,1,24,0v52H204V144a12,12,0,0,1,24,0Zm-108.49,8.49a12,12,0,0,0,17,0l40-40a12,12,0,0,0-17-17L140,115V32a12,12,0,0,0-24,0v83L96.49,95.51a12,12,0,0,0-17,17Z\"></path>","fill":"<path d=\"M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40A8,8,0,0,0,168,96H136V32a8,8,0,0,0-16,0V96H88a8,8,0,0,0-5.66,13.66Z\"></path>"},"envelope":{"regular":"<path d=\"M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48Zm-96,85.15L52.57,64H203.43ZM98.71,128,40,181.81V74.19Zm11.84,10.85,12,11.05a8,8,0,0,0,10.82,0l12-11.05,58,53.15H52.57ZM157.29,128,216,74.18V181.82Z\"></path>","duotone":"<path d=\"M224,56l-96,88L32,56Z\" opacity=\"0.2\"></path><path d=\"M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48Zm-96,85.15L52.57,64H203.43ZM98.71,128,40,181.81V74.19Zm11.84,10.85,12,11.05a8,8,0,0,0,10.82,0l12-11.05,58,53.15H52.57ZM157.29,128,216,74.18V181.82Z\"></path>","bold":"<path d=\"M224,44H32A12,12,0,0,0,20,56V192a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V56A12,12,0,0,0,224,44Zm-96,83.72L62.85,68h130.3ZM92.79,128,44,172.72V83.28Zm17.76,16.28,9.34,8.57a12,12,0,0,0,16.22,0l9.34-8.57L193.15,188H62.85ZM163.21,128,212,83.28v89.44Z\"></path>","fill":"<path d=\"M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM98.71,128,40,181.81V74.19Zm11.84,10.85,12,11.05a8,8,0,0,0,10.82,0l12-11.05,58,53.15H52.57ZM157.29,128,216,74.18V181.82Z\"></path>"},"export":{"regular":"<path d=\"M216,112v96a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V112A16,16,0,0,1,56,96H80a8,8,0,0,1,0,16H56v96H200V112H176a8,8,0,0,1,0-16h24A16,16,0,0,1,216,112ZM93.66,69.66,120,43.31V136a8,8,0,0,0,16,0V43.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,69.66Z\"></path>","duotone":"<path d=\"M208,104V216H48V104Z\" opacity=\"0.2\"></path><path d=\"M216,112v96a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V112A16,16,0,0,1,56,96H80a8,8,0,0,1,0,16H56v96H200V112H176a8,8,0,0,1,0-16h24A16,16,0,0,1,216,112ZM93.66,69.66,120,43.31V136a8,8,0,0,0,16,0V43.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,69.66Z\"></path>","bold":"<path d=\"M220,112v96a20,20,0,0,1-20,20H56a20,20,0,0,1-20-20V112A20,20,0,0,1,56,92H76a12,12,0,0,1,0,24H60v88H196V116H180a12,12,0,0,1,0-24h20A20,20,0,0,1,220,112ZM96.49,72.49,116,53v83a12,12,0,0,0,24,0V53l19.51,19.52a12,12,0,1,0,17-17l-40-40a12,12,0,0,0-17,0l-40,40a12,12,0,1,0,17,17Z\"></path>","fill":"<path d=\"M216,112v96a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V112A16,16,0,0,1,56,96h64v48a8,8,0,0,0,16,0V96h64A16,16,0,0,1,216,112ZM136,43.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,69.66L120,43.31V96h16Z\"></path>"},"eye":{"regular":"<path d=\"M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z\"></path>","duotone":"<path d=\"M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Zm0,112a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\" opacity=\"0.2\"></path><path d=\"M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z\"></path>","bold":"<path d=\"M251,123.13c-.37-.81-9.13-20.26-28.48-39.61C196.63,57.67,164,44,128,44S59.37,57.67,33.51,83.52C14.16,102.87,5.4,122.32,5,123.13a12.08,12.08,0,0,0,0,9.75c.37.82,9.13,20.26,28.49,39.61C59.37,198.34,92,212,128,212s68.63-13.66,94.48-39.51c19.36-19.35,28.12-38.79,28.49-39.61A12.08,12.08,0,0,0,251,123.13Zm-46.06,33C183.47,177.27,157.59,188,128,188s-55.47-10.73-76.91-31.88A130.36,130.36,0,0,1,29.52,128,130.45,130.45,0,0,1,51.09,99.89C72.54,78.73,98.41,68,128,68s55.46,10.73,76.91,31.89A130.36,130.36,0,0,1,226.48,128,130.45,130.45,0,0,1,204.91,156.12ZM128,84a44,44,0,1,0,44,44A44.05,44.05,0,0,0,128,84Zm0,64a20,20,0,1,1,20-20A20,20,0,0,1,128,148Z\"></path>","fill":"<path d=\"M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\"></path>"},"eye-slash":{"regular":"<path d=\"M53.92,34.62A8,8,0,1,0,42.08,45.38L61.32,66.55C25,88.84,9.38,123.2,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208a127.11,127.11,0,0,0,52.07-10.83l22,24.21a8,8,0,1,0,11.84-10.76Zm47.33,75.84,41.67,45.85a32,32,0,0,1-41.67-45.85ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.16,133.16,0,0,1,25,128c4.69-8.79,19.66-33.39,47.35-49.38l18,19.75a48,48,0,0,0,63.66,70l14.73,16.2A112,112,0,0,1,128,192Zm6-95.43a8,8,0,0,1,3-15.72,48.16,48.16,0,0,1,38.77,42.64,8,8,0,0,1-7.22,8.71,6.39,6.39,0,0,1-.75,0,8,8,0,0,1-8-7.26A32.09,32.09,0,0,0,134,96.57Zm113.28,34.69c-.42.94-10.55,23.37-33.36,43.8a8,8,0,1,1-10.67-11.92A132.77,132.77,0,0,0,231.05,128a133.15,133.15,0,0,0-23.12-30.77C185.67,75.19,158.78,64,128,64a118.37,118.37,0,0,0-19.36,1.57A8,8,0,1,1,106,49.79,134,134,0,0,1,128,48c34.88,0,66.57,13.26,91.66,38.35,18.83,18.83,27.3,37.62,27.65,38.41A8,8,0,0,1,247.31,131.26Z\"></path>","duotone":"<path d=\"M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Zm0,112a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\" opacity=\"0.2\"></path><path d=\"M53.92,34.62A8,8,0,1,0,42.08,45.38L61.32,66.55C25,88.84,9.38,123.2,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208a127.11,127.11,0,0,0,52.07-10.83l22,24.21a8,8,0,1,0,11.84-10.76Zm47.33,75.84,41.67,45.85a32,32,0,0,1-41.67-45.85ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.16,133.16,0,0,1,25,128c4.69-8.79,19.66-33.39,47.35-49.38l18,19.75a48,48,0,0,0,63.66,70l14.73,16.2A112,112,0,0,1,128,192Zm6-95.43a8,8,0,0,1,3-15.72,48.16,48.16,0,0,1,38.77,42.64,8,8,0,0,1-7.22,8.71,6.39,6.39,0,0,1-.75,0,8,8,0,0,1-8-7.26A32.09,32.09,0,0,0,134,96.57Zm113.28,34.69c-.42.94-10.55,23.37-33.36,43.8a8,8,0,1,1-10.67-11.92A132.77,132.77,0,0,0,231.05,128a133.15,133.15,0,0,0-23.12-30.77C185.67,75.19,158.78,64,128,64a118.37,118.37,0,0,0-19.36,1.57A8,8,0,1,1,106,49.79,134,134,0,0,1,128,48c34.88,0,66.57,13.26,91.66,38.35,18.83,18.83,27.3,37.62,27.65,38.41A8,8,0,0,1,247.31,131.26Z\"></path>","bold":"<path d=\"M56.88,31.93A12,12,0,1,0,39.12,48.07l16,17.65C20.67,88.66,5.72,121.58,5,123.13a12.08,12.08,0,0,0,0,9.75c.37.82,9.13,20.26,28.49,39.61C59.37,198.34,92,212,128,212a131.34,131.34,0,0,0,51-10l20.09,22.1a12,12,0,0,0,17.76-16.14ZM128,188c-29.59,0-55.47-10.73-76.91-31.88A130.69,130.69,0,0,1,29.52,128c5.27-9.31,18.79-29.9,42-44.29l90.09,99.11A109.33,109.33,0,0,1,128,188Zm123-55.12c-.36.81-9,20-28,39.16a12,12,0,1,1-17-16.9A130.48,130.48,0,0,0,226.48,128a130.36,130.36,0,0,0-21.57-28.12C183.46,78.73,157.59,68,128,68c-3.35,0-6.7.14-10,.42a12,12,0,1,1-2-23.91c3.93-.34,8-.51,12-.51,36,0,68.63,13.67,94.49,39.52,19.35,19.35,28.11,38.8,28.48,39.61A12.08,12.08,0,0,1,251,132.88Z\"></path>","fill":"<path d=\"M96.68,57.87a4,4,0,0,1,2.08-6.6A130.13,130.13,0,0,1,128,48c34.88,0,66.57,13.26,91.66,38.35,18.83,18.83,27.3,37.62,27.65,38.41a8,8,0,0,1,0,6.5c-.35.79-8.82,19.57-27.65,38.4q-4.28,4.26-8.79,8.07a4,4,0,0,1-5.55-.36ZM213.92,210.62a8,8,0,1,1-11.84,10.76L180,197.13A127.21,127.21,0,0,1,128,208c-34.88,0-66.57-13.26-91.66-38.34C17.51,150.83,9,132.05,8.69,131.26a8,8,0,0,1,0-6.5C9,124,17.51,105.18,36.34,86.35a135,135,0,0,1,25-19.78L42.08,45.38A8,8,0,1,1,53.92,34.62Zm-65.49-48.25-52.69-58a40,40,0,0,0,52.69,58Z\"></path>"},"factory":{"regular":"<path d=\"M116,176a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h28A8,8,0,0,1,116,176Zm60-8H148a8,8,0,0,0,0,16h28a8,8,0,0,0,0-16Zm64,48a8,8,0,0,1-8,8H24a8,8,0,0,1,0-16h8V88a8,8,0,0,1,12.8-6.4L96,120V88a8,8,0,0,1,12.8-6.4l38.74,29.05L159.1,29.74A16.08,16.08,0,0,1,174.94,16h18.12A16.08,16.08,0,0,1,208.9,29.74l15,105.13s.08.78.08,1.13v72h8A8,8,0,0,1,240,216Zm-77.86-94.4,8.53,6.4h36.11L193.06,32H174.94ZM48,208H208V144H168a8,8,0,0,1-4.8-1.6l-14.4-10.8,0,0L112,104v32a8,8,0,0,1-12.8,6.4L48,104Z\"></path>","duotone":"<path d=\"M216,136v80H40V88l64,48V88l64,48Z\" opacity=\"0.2\"></path><path d=\"M116,176a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h28A8,8,0,0,1,116,176Zm60-8H148a8,8,0,0,0,0,16h28a8,8,0,0,0,0-16Zm64,48a8,8,0,0,1-8,8H24a8,8,0,0,1,0-16h8V88a8,8,0,0,1,12.8-6.4L96,120V88a8,8,0,0,1,12.8-6.4l38.74,29.05L159.1,29.74A16.08,16.08,0,0,1,174.94,16h18.12A16.08,16.08,0,0,1,208.9,29.74l15,105.13s.08.78.08,1.13v72h8A8,8,0,0,1,240,216Zm-77.86-94.4,8.53,6.4h36.11L193.06,32H174.94ZM48,208H208V144H168a8,8,0,0,1-4.8-1.6l-14.4-10.8,0,0L112,104v32a8,8,0,0,1-12.8,6.4L48,104Z\"></path>","bold":"<path d=\"M120,176a12,12,0,0,1-12,12H80a12,12,0,0,1,0-24h28A12,12,0,0,1,120,176Zm56-12H148a12,12,0,0,0,0,24h28a12,12,0,0,0,0-24Zm68,52a12,12,0,0,1-12,12H24a12,12,0,0,1,0-24h4V88a12,12,0,0,1,19.2-9.6L92,112V88a12,12,0,0,1,19.2-9.6l33.33,25,10.61-74.23A20.1,20.1,0,0,1,174.94,12h18.12a20.1,20.1,0,0,1,19.8,17.17l15,105.13c0,.1.12,1.34.12,1.7v68h4A12,12,0,0,1,244,216Zm-77.57-96.17L172,124h30.16L189.59,36H178.41ZM52,204H204V148H168a12,12,0,0,1-7.2-2.4l-14.38-10.78-.06,0L116,112v24a12,12,0,0,1-19.2,9.6L52,112Z\"></path>","fill":"<path d=\"M232,208h-8V136c0-.05,0-.09,0-.14s0-.29,0-.43,0-.28,0-.41a.76.76,0,0,0,0-.15l-15-105.13A16.08,16.08,0,0,0,193.06,16H174.94A16.08,16.08,0,0,0,159.1,29.74l-11.56,80.91L108.8,81.6A8,8,0,0,0,96,88v32L44.8,81.6A8,8,0,0,0,32,88V208H24a8,8,0,0,0,0,16H232a8,8,0,0,0,0-16ZM108,184H80a8,8,0,0,1,0-16h28a8,8,0,0,1,0,16Zm68,0H148a8,8,0,0,1,0-16h28a8,8,0,0,1,0,16Zm-5.33-56-8.53-6.4L174.94,32h18.12l13.72,96Z\"></path>"},"file-text":{"regular":"<path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z\"></path>","duotone":"<path d=\"M208,88H152V32Z\" opacity=\"0.2\"></path><path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z\"></path>","bold":"<path d=\"M216.49,79.52l-56-56A12,12,0,0,0,152,20H56A20,20,0,0,0,36,40V216a20,20,0,0,0,20,20H200a20,20,0,0,0,20-20V88A12,12,0,0,0,216.49,79.52ZM160,57l23,23H160ZM60,212V44h76V92a12,12,0,0,0,12,12h48V212Zm112-80a12,12,0,0,1-12,12H96a12,12,0,0,1,0-24h64A12,12,0,0,1,172,132Zm0,40a12,12,0,0,1-12,12H96a12,12,0,0,1,0-24h64A12,12,0,0,1,172,172Z\"></path>","fill":"<path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,176H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm-8-56V44l44,44Z\"></path>"},"film-slate":{"regular":"<path d=\"M216,104H102.09L210,75.51a8,8,0,0,0,5.68-9.84l-8.16-30a15.93,15.93,0,0,0-19.42-11.13L35.81,64.74a15.75,15.75,0,0,0-9.7,7.4,15.51,15.51,0,0,0-1.55,12L32,111.56c0,.14,0,.29,0,.44v88a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V112A8,8,0,0,0,216,104ZM192.16,40l6,22.07-22.62,6L147.42,51.83Zm-66.69,17.6,28.12,16.24-36.94,9.75L88.53,67.37Zm-79.4,44.62-6-22.08,26.5-7L94.69,89.4ZM208,200H48V120H208v80Z\"></path>","duotone":"<path d=\"M67.71,64.59l47.79,27.6L40.43,112,32.27,82a7.76,7.76,0,0,1,5.58-9.52ZM199.84,37.76a7.9,7.9,0,0,0-9.66-5.49L126.61,49.05,174.4,76.64,208,67.77Z\" opacity=\"0.2\"></path><path d=\"M216,104H102.09L210,75.51a8,8,0,0,0,5.68-9.84l-8.16-30a15.93,15.93,0,0,0-19.42-11.13L35.81,64.74a15.75,15.75,0,0,0-9.7,7.4,15.51,15.51,0,0,0-1.55,12L32,111.56c0,.14,0,.29,0,.44v88a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V112A8,8,0,0,0,216,104ZM192.16,40l6,22.07-22.62,6L147.42,51.83Zm-66.69,17.6,28.12,16.24-36.94,9.75L88.53,67.37Zm-79.4,44.62-6-22.08,26.5-7L94.69,89.4ZM208,200H48V120H208v80Z\"></path>","bold":"<path d=\"M216,100H132.92l78.14-20.63a12,12,0,0,0,8.52-14.75l-8.16-30a19.94,19.94,0,0,0-24.3-13.95L34.79,60.87a19.74,19.74,0,0,0-12.14,9.27,19.48,19.48,0,0,0-1.95,15L28,112v88a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V112A12,12,0,0,0,216,100ZM124.89,61.91l18.29,10.56-25.95,6.85L98.94,68.76Zm64.45-17,3.91,14.35-17.13,4.52L157.83,53.21ZM66,77.46,84.29,88l-35.4,9.35L45,83ZM204,196H52V124H204Z\"></path>","fill":"<path d=\"M216,104H102.09L210,75.51a8,8,0,0,0,5.68-9.84l-8.16-30a15.93,15.93,0,0,0-19.42-11.13L35.81,64.74a15.75,15.75,0,0,0-9.7,7.4,15.51,15.51,0,0,0-1.55,12L32,111.56c0,.14,0,.29,0,.44v88a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V112A8,8,0,0,0,216,104ZM192.16,40l6,22.07L164.57,71,136.44,54.72ZM77.55,70.27l28.12,16.24-59.6,15.73-6-22.08Z\"></path>"},"film-strip":{"regular":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM40,88h80v80H40Zm96-16V56h32V72Zm-16,0H88V56h32Zm0,112v16H88V184Zm16,0h32v16H136Zm0-16V88h80v80Zm80-96H184V56h32ZM72,56V72H40V56ZM40,184H72v16H40Zm176,16H184V184h32v16Z\"></path>","duotone":"<path d=\"M32,176H224v24a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8ZM216,48H40a8,8,0,0,0-8,8V80H224V56A8,8,0,0,0,216,48Z\" opacity=\"0.2\"></path><path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM40,88h80v80H40Zm96-16V56h32V72Zm-16,0H88V56h32Zm0,112v16H88V184Zm16,0h32v16H136Zm0-16V88h80v80Zm80-96H184V56h32ZM72,56V72H40V56ZM40,184H72v16H40Zm176,16H184V184h32v16Z\"></path>","bold":"<path d=\"M216,36H40A20,20,0,0,0,20,56V200a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V56A20,20,0,0,0,216,36ZM44,100h72v56H44Zm96-24V60h24V76Zm-24,0H92V60h24Zm0,104v16H92V180Zm24,0h24v16H140Zm0-24V100h72v56Zm72-80H188V60h24ZM68,60V76H44V60ZM44,180H68v16H44Zm144,16V180h24v16Z\"></path>","fill":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM184,56h32V72H184ZM72,200H40V184H72ZM72,72H40V56H72Zm48,128H88V184h32Zm0-128H88V56h32Zm48,128H136V184h32Zm0-128H136V56h32Zm48,128H184V184h32v16Z\"></path>"},"floppy-disk":{"regular":"<path d=\"M219.31,72,184,36.69A15.86,15.86,0,0,0,172.69,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V83.31A15.86,15.86,0,0,0,219.31,72ZM168,208H88V152h80Zm40,0H184V152a16,16,0,0,0-16-16H88a16,16,0,0,0-16,16v56H48V48H172.69L208,83.31ZM160,72a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h56A8,8,0,0,1,160,72Z\"></path>","duotone":"<path d=\"M216,83.31V208a8,8,0,0,1-8,8H176V152a8,8,0,0,0-8-8H88a8,8,0,0,0-8,8v64H48a8,8,0,0,1-8-8V48a8,8,0,0,1,8-8H172.69a8,8,0,0,1,5.65,2.34l35.32,35.32A8,8,0,0,1,216,83.31Z\" opacity=\"0.2\"></path><path d=\"M219.31,72,184,36.69A15.86,15.86,0,0,0,172.69,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V83.31A15.86,15.86,0,0,0,219.31,72ZM168,208H88V152h80Zm40,0H184V152a16,16,0,0,0-16-16H88a16,16,0,0,0-16,16v56H48V48H172.69L208,83.31ZM160,72a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h56A8,8,0,0,1,160,72Z\"></path>","bold":"<path d=\"M222.14,69.17,186.83,33.86A19.86,19.86,0,0,0,172.69,28H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V83.31A19.86,19.86,0,0,0,222.14,69.17ZM164,204H92V160h72Zm40,0H188V156a20,20,0,0,0-20-20H88a20,20,0,0,0-20,20v48H52V52H171l33,33ZM164,84a12,12,0,0,1-12,12H96a12,12,0,0,1,0-24h56A12,12,0,0,1,164,84Z\"></path>","fill":"<path d=\"M219.31,72,184,36.69A15.86,15.86,0,0,0,172.69,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V83.31A15.86,15.86,0,0,0,219.31,72ZM208,208H184V152a16,16,0,0,0-16-16H88a16,16,0,0,0-16,16v56H48V48H172.69L208,83.31ZM160,72a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h56A8,8,0,0,1,160,72Z\"></path>"},"folder-simple":{"regular":"<path d=\"M216,72H130.67L102.93,51.2a16.12,16.12,0,0,0-9.6-3.2H40A16,16,0,0,0,24,64V200a16,16,0,0,0,16,16H216.89A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72Zm0,128H40V64H93.33L123.2,86.4A8,8,0,0,0,128,88h88Z\"></path>","duotone":"<path d=\"M224,88V200.89a7.11,7.11,0,0,1-7.11,7.11H40a8,8,0,0,1-8-8V64a8,8,0,0,1,8-8H93.33a8,8,0,0,1,4.8,1.6L128,80h88A8,8,0,0,1,224,88Z\" opacity=\"0.2\"></path><path d=\"M216,72H130.67L102.93,51.2a16.12,16.12,0,0,0-9.6-3.2H40A16,16,0,0,0,24,64V200a16,16,0,0,0,16,16H216.89A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72Zm0,128H40V64H93.33L123.2,86.4A8,8,0,0,0,128,88h88Z\"></path>","bold":"<path d=\"M216,68H132L105.33,48a20.12,20.12,0,0,0-12-4H40A20,20,0,0,0,20,64V200a20,20,0,0,0,20,20H216.89A19.13,19.13,0,0,0,236,200.89V88A20,20,0,0,0,216,68Zm-4,128H44V68H92l28.8,21.6A12,12,0,0,0,128,92h84Z\"></path>","fill":"<path d=\"M232,88V200.89A15.13,15.13,0,0,1,216.89,216H40a16,16,0,0,1-16-16V64A16,16,0,0,1,40,48H93.33a16.12,16.12,0,0,1,9.6,3.2L130.67,72H216A16,16,0,0,1,232,88Z\"></path>"},"funnel":{"regular":"<path d=\"M230.6,49.53A15.81,15.81,0,0,0,216,40H40A16,16,0,0,0,28.19,66.76l.08.09L96,139.17V216a16,16,0,0,0,24.87,13.32l32-21.34A16,16,0,0,0,160,194.66V139.17l67.74-72.32.08-.09A15.8,15.8,0,0,0,230.6,49.53ZM40,56h0Zm106.18,74.58A8,8,0,0,0,144,136v58.66L112,216V136a8,8,0,0,0-2.16-5.47L40,56H216Z\"></path>","duotone":"<path d=\"M221.9,61.38,152,136v58.65a8,8,0,0,1-3.56,6.66l-32,21.33A8,8,0,0,1,104,216V136L34.1,61.38A8,8,0,0,1,40,48H216A8,8,0,0,1,221.9,61.38Z\" opacity=\"0.2\"></path><path d=\"M230.6,49.53A15.81,15.81,0,0,0,216,40H40A16,16,0,0,0,28.19,66.76l.08.09L96,139.17V216a16,16,0,0,0,24.87,13.32l32-21.34A16,16,0,0,0,160,194.66V139.17l67.74-72.32.08-.09A15.8,15.8,0,0,0,230.6,49.53ZM40,56h0Zm106.18,74.58A8,8,0,0,0,144,136v58.66L112,216V136a8,8,0,0,0-2.16-5.47L40,56H216Z\"></path>","bold":"<path d=\"M234.29,47.91A20,20,0,0,0,216,36H40A20,20,0,0,0,25.2,69.45l.12.14L92,140.75V216a20,20,0,0,0,31.1,16.64l32-21.33A20,20,0,0,0,164,194.66V140.75l66.67-71.16.12-.14A20,20,0,0,0,234.29,47.91Zm-91,79.89A12,12,0,0,0,140,136v56.52l-24,16V136a12,12,0,0,0-3.25-8.2L49.23,60H206.77Z\"></path>","fill":"<path d=\"M227.81,66.76l-.08.09L160,139.17v55.49A16,16,0,0,1,152.87,208l-32,21.34A16,16,0,0,1,96,216V139.17L28.27,66.85l-.08-.09A16,16,0,0,1,40,40H216a16,16,0,0,1,11.84,26.76Z\"></path>"},"gauge":{"regular":"<path d=\"M207.06,72.67A111.24,111.24,0,0,0,128,40h-.4C66.07,40.21,16,91,16,153.13V176a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V152A111.25,111.25,0,0,0,207.06,72.67ZM224,176H119.71l54.76-75.3a8,8,0,0,0-12.94-9.42L99.92,176H32V153.13c0-3.08.15-6.12.43-9.13H56a8,8,0,0,0,0-16H35.27c10.32-38.86,44-68.24,84.73-71.66V80a8,8,0,0,0,16,0V56.33A96.14,96.14,0,0,1,221,128H200a8,8,0,0,0,0,16h23.67c.21,2.65.33,5.31.33,8Z\"></path>","duotone":"<path d=\"M232,152v24a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V153.13C24,95.65,70.15,48.2,127.63,48A104,104,0,0,1,232,152Z\" opacity=\"0.2\"></path><path d=\"M207.06,72.67A111.24,111.24,0,0,0,128,40h-.4C66.07,40.21,16,91,16,153.13V176a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V152A111.25,111.25,0,0,0,207.06,72.67ZM224,176H119.71l54.76-75.3a8,8,0,0,0-12.94-9.42L99.92,176H32V153.13c0-3.08.15-6.12.43-9.13H56a8,8,0,0,0,0-16H35.27c10.32-38.86,44-68.24,84.73-71.66V80a8,8,0,0,0,16,0V56.33A96.14,96.14,0,0,1,221,128H200a8,8,0,0,0,0,16h23.67c.21,2.65.33,5.31.33,8Z\"></path>","bold":"<path d=\"M209.88,69.83A115.19,115.19,0,0,0,128,36h-.41C63.85,36.22,12,88.76,12,153.13V176a20,20,0,0,0,20,20H224a20,20,0,0,0,20-20V152A115.25,115.25,0,0,0,209.88,69.83ZM220,172H127.32l46.44-65A12,12,0,1,0,154.24,93L97.82,172H36V153.13c0-1.72,0-3.43.14-5.13H56a12,12,0,0,0,0-24H40.62c10.91-33.39,40-58.52,75.38-63.21V80a12,12,0,0,0,24,0V60.8A92,92,0,0,1,215.66,124H200a12,12,0,0,0,0,24h19.9c.06,1.33.1,2.66.1,4Z\"></path>","fill":"<path d=\"M240,152v24a16,16,0,0,1-16,16H115.93a4,4,0,0,1-3.24-6.35L174.27,101a8.21,8.21,0,0,0-1.37-11.3,8,8,0,0,0-11.37,1.61l-72,99.06A4,4,0,0,1,86.25,192H32a16,16,0,0,1-16-16V153.13c0-1.79,0-3.57.13-5.33a4,4,0,0,1,4-3.8H48a8,8,0,0,0,8-8.53A8.17,8.17,0,0,0,47.73,128H23.92a4,4,0,0,1-3.87-5c12-43.84,49.66-77.13,95.52-82.28a4,4,0,0,1,4.43,4V72a8,8,0,0,0,8.53,8A8.17,8.17,0,0,0,136,71.73V44.67a4,4,0,0,1,4.43-4A112.18,112.18,0,0,1,236.23,123a4,4,0,0,1-3.88,5H208.27a8.17,8.17,0,0,0-8.25,7.47,8,8,0,0,0,8,8.53h27.92a4,4,0,0,1,4,3.86C240,149.23,240,150.61,240,152Z\"></path>"},"gear-six":{"regular":"<path d=\"M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm109.94-52.79a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A112.1,112.1,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.62a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21Zm-15,34.91-28.57,16.25a8,8,0,0,0-3,3c-.58,1-1.19,2.06-1.81,3.06a7.94,7.94,0,0,0-1.22,4.21l-.15,32.25a95.89,95.89,0,0,1-25.37,14.3L134,199.13a8,8,0,0,0-3.91-1h-.19c-1.21,0-2.43,0-3.64,0a8.08,8.08,0,0,0-4.1,1l-28.84,16.1A96,96,0,0,1,67.88,201l-.11-32.2a8,8,0,0,0-1.22-4.22c-.62-1-1.23-2-1.8-3.06a8.09,8.09,0,0,0-3-3.06l-28.6-16.29a90.49,90.49,0,0,1,0-28.26L61.67,97.63a8,8,0,0,0,3-3c.58-1,1.19-2.06,1.81-3.06a7.94,7.94,0,0,0,1.22-4.21l.15-32.25a95.89,95.89,0,0,1,25.37-14.3L122,56.87a8,8,0,0,0,4.1,1c1.21,0,2.43,0,3.64,0a8.08,8.08,0,0,0,4.1-1l28.84-16.1A96,96,0,0,1,188.12,55l.11,32.2a8,8,0,0,0,1.22,4.22c.62,1,1.23,2,1.8,3.06a8.09,8.09,0,0,0,3,3.06l28.6,16.29A90.49,90.49,0,0,1,222.9,142.12Z\"></path>","duotone":"<path d=\"M230.1,108.76,198.25,90.62c-.64-1.16-1.31-2.29-2-3.41l-.12-36A104.61,104.61,0,0,0,162,32L130,49.89c-1.34,0-2.69,0-4,0L94,32A104.58,104.58,0,0,0,59.89,51.25l-.16,36c-.7,1.12-1.37,2.26-2,3.41l-31.84,18.1a99.15,99.15,0,0,0,0,38.46l31.85,18.14c.64,1.16,1.31,2.29,2,3.41l.12,36A104.61,104.61,0,0,0,94,224l32-17.87c1.34,0,2.69,0,4,0L162,224a104.58,104.58,0,0,0,34.08-19.25l.16-36c.7-1.12,1.37-2.26,2-3.41l31.84-18.1A99.15,99.15,0,0,0,230.1,108.76ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\" opacity=\"0.2\"></path><path d=\"M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm109.94-52.79a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A111.92,111.92,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.63a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21Zm-15,34.91-28.57,16.25a8,8,0,0,0-3,3c-.58,1-1.19,2.06-1.81,3.06a7.94,7.94,0,0,0-1.22,4.21l-.15,32.25a95.89,95.89,0,0,1-25.37,14.3L134,199.13a8,8,0,0,0-3.91-1h-.19c-1.21,0-2.43,0-3.64,0a8.1,8.1,0,0,0-4.1,1l-28.84,16.1A96,96,0,0,1,67.88,201l-.11-32.2a8,8,0,0,0-1.22-4.22c-.62-1-1.23-2-1.8-3.06a8.09,8.09,0,0,0-3-3.06l-28.6-16.29a90.49,90.49,0,0,1,0-28.26L61.67,97.63a8,8,0,0,0,3-3c.58-1,1.19-2.06,1.81-3.06a7.94,7.94,0,0,0,1.22-4.21l.15-32.25a95.89,95.89,0,0,1,25.37-14.3L122,56.87a8,8,0,0,0,4.1,1c1.21,0,2.43,0,3.64,0a8,8,0,0,0,4.1-1l28.84-16.1A96,96,0,0,1,188.12,55l.11,32.2a8,8,0,0,0,1.22,4.22c.62,1,1.23,2,1.8,3.06a8.09,8.09,0,0,0,3,3.06l28.6,16.29A90.49,90.49,0,0,1,222.9,142.12Z\"></path>","bold":"<path d=\"M128,76a52,52,0,1,0,52,52A52.06,52.06,0,0,0,128,76Zm0,80a28,28,0,1,1,28-28A28,28,0,0,1,128,156Zm113.86-49.57A12,12,0,0,0,236,98.34L208.21,82.49l-.11-31.31a12,12,0,0,0-4.25-9.12,116,116,0,0,0-38-21.41,12,12,0,0,0-9.68.89L128,37.27,99.83,21.53a12,12,0,0,0-9.7-.9,116.06,116.06,0,0,0-38,21.47,12,12,0,0,0-4.24,9.1l-.14,31.34L20,98.35a12,12,0,0,0-5.85,8.11,110.7,110.7,0,0,0,0,43.11A12,12,0,0,0,20,157.66l27.82,15.85.11,31.31a12,12,0,0,0,4.25,9.12,116,116,0,0,0,38,21.41,12,12,0,0,0,9.68-.89L128,218.73l28.14,15.74a12,12,0,0,0,9.7.9,116.06,116.06,0,0,0,38-21.47,12,12,0,0,0,4.24-9.1l.14-31.34,27.81-15.81a12,12,0,0,0,5.85-8.11A110.7,110.7,0,0,0,241.86,106.43Zm-22.63,33.18-26.88,15.28a11.94,11.94,0,0,0-4.55,4.59c-.54,1-1.11,1.93-1.7,2.88a12,12,0,0,0-1.83,6.31L184.13,199a91.83,91.83,0,0,1-21.07,11.87l-27.15-15.19a12,12,0,0,0-5.86-1.53h-.29c-1.14,0-2.3,0-3.44,0a12.08,12.08,0,0,0-6.14,1.51L93,210.82A92.27,92.27,0,0,1,71.88,199l-.11-30.24a12,12,0,0,0-1.83-6.32c-.58-.94-1.16-1.91-1.7-2.88A11.92,11.92,0,0,0,63.7,155L36.8,139.63a86.53,86.53,0,0,1,0-23.24l26.88-15.28a12,12,0,0,0,4.55-4.58c.54-1,1.11-1.94,1.7-2.89a12,12,0,0,0,1.83-6.31L71.87,57A91.83,91.83,0,0,1,92.94,45.17l27.15,15.19a11.92,11.92,0,0,0,6.15,1.52c1.14,0,2.3,0,3.44,0a12.08,12.08,0,0,0,6.14-1.51L163,45.18A92.27,92.27,0,0,1,184.12,57l.11,30.24a12,12,0,0,0,1.83,6.32c.58.94,1.16,1.91,1.7,2.88A11.92,11.92,0,0,0,192.3,101l26.9,15.33A86.53,86.53,0,0,1,219.23,139.61Z\"></path>","fill":"<path d=\"M237.94,107.21a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A111.92,111.92,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.63a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\"></path>"},"globe-hemisphere-west":{"regular":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.62,87.62,0,0,1-6.4,32.94l-44.7-27.49a15.92,15.92,0,0,0-6.24-2.23l-22.82-3.08a16.11,16.11,0,0,0-16,7.86h-8.72l-3.8-7.86a15.91,15.91,0,0,0-11-8.67l-8-1.73L96.14,104h16.71a16.06,16.06,0,0,0,7.73-2l12.25-6.76a16.62,16.62,0,0,0,3-2.14l26.91-24.34A15.93,15.93,0,0,0,166,49.1l-.36-.65A88.11,88.11,0,0,1,216,128ZM143.31,41.34,152,56.9,125.09,81.24,112.85,88H96.14a16,16,0,0,0-13.88,8l-8.73,15.23L63.38,84.19,74.32,58.32a87.87,87.87,0,0,1,69-17ZM40,128a87.53,87.53,0,0,1,8.54-37.8l11.34,30.27a16,16,0,0,0,11.62,10l21.43,4.61L96.74,143a16.09,16.09,0,0,0,14.4,9h1.48l-7.23,16.23a16,16,0,0,0,2.86,17.37l.14.14L128,205.94l-1.94,10A88.11,88.11,0,0,1,40,128Zm102.58,86.78,1.13-5.81a16.09,16.09,0,0,0-4-13.9,1.85,1.85,0,0,1-.14-.14L120,174.74,133.7,144l22.82,3.08,45.72,28.12A88.18,88.18,0,0,1,142.58,214.78Z\"></path>","duotone":"<path d=\"M213.09,172.48a96,96,0,0,1-80.41,51.41l3.17-16.44a8,8,0,0,0-2-6.95l-19.74-20.33a8,8,0,0,1-1.44-8.69l13.7-30.74a8,8,0,0,1,8.38-4.67l22.82,3.08a8.11,8.11,0,0,1,3.12,1.11ZM116.71,95,129,88.24a7.46,7.46,0,0,0,1.5-1.07l26.91-24.33A8,8,0,0,0,159,53l-10.5-18.81A96.62,96.62,0,0,0,128,32,95.61,95.61,0,0,0,67.78,53.23L56,81.08A8,8,0,0,0,55.88,87l11.5,30.67a8,8,0,0,0,5.81,5l2.69.58L89.2,100a8,8,0,0,1,6.94-4h16.71A7.9,7.9,0,0,0,116.71,95Z\" opacity=\"0.2\"></path><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.62,87.62,0,0,1-6.4,32.94l-44.7-27.49a15.92,15.92,0,0,0-6.24-2.23l-22.82-3.08a16.11,16.11,0,0,0-16,7.86h-8.72l-3.8-7.86a15.91,15.91,0,0,0-11-8.67l-8-1.73L96.14,104h16.71a16.06,16.06,0,0,0,7.73-2l12.25-6.76a16.62,16.62,0,0,0,3-2.14l26.91-24.34A15.93,15.93,0,0,0,166,49.1l-.36-.65A88.11,88.11,0,0,1,216,128ZM143.31,41.34,152,56.9,125.09,81.24,112.85,88H96.14a16,16,0,0,0-13.88,8l-8.73,15.23L63.38,84.19,74.32,58.32a87.87,87.87,0,0,1,69-17ZM40,128a87.53,87.53,0,0,1,8.54-37.8l11.34,30.27a16,16,0,0,0,11.62,10l21.43,4.61L96.74,143a16.09,16.09,0,0,0,14.4,9h1.48l-7.23,16.23a16,16,0,0,0,2.86,17.37l.14.14L128,205.94l-1.94,10A88.11,88.11,0,0,1,40,128Zm102.58,86.78,1.13-5.81a16.09,16.09,0,0,0-4-13.9,1.85,1.85,0,0,1-.14-.14L120,174.74,133.7,144l22.82,3.08,45.72,28.12A88.18,88.18,0,0,1,142.58,214.78Z\"></path>","bold":"<path d=\"M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm84,108a83.64,83.64,0,0,1-4.47,27L167,130a19.65,19.65,0,0,0-7.8-2.78l-22.82-3.08A20.14,20.14,0,0,0,117.72,132h-4.07l-2.71-5.6a19.88,19.88,0,0,0-13.8-10.84L94.46,115l4-7h14.39a20,20,0,0,0,9.66-2.49l12.25-6.76a20.57,20.57,0,0,0,3.74-2.68l26.92-24.33A20,20,0,0,0,172,56.49,84,84,0,0,1,212,128ZM140.76,45l6.2,11.1L122.75,78l-10.93,6H96.14A20.05,20.05,0,0,0,78.78,94.06l-4.49,7.85L67.68,84.28l9.91-23.42A83.91,83.91,0,0,1,140.76,45ZM44,128a83.52,83.52,0,0,1,4.4-26.77l7.74,20.65a19.89,19.89,0,0,0,14.52,12.53l19.53,4.2,3,6.1a20.11,20.11,0,0,0,13.55,10.77l-5,11.12a20,20,0,0,0,3.58,21.71l.21.22,18.16,18.7-.89,4.59A84.09,84.09,0,0,1,44,128Zm103.65,81.66a20.11,20.11,0,0,0-5-17.3l-.21-.22-17.72-18.25,11.37-25.52,19,2.56,41.43,25.48A84.2,84.2,0,0,1,147.65,209.66Z\"></path>","fill":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.62,87.62,0,0,1-6.4,32.94l-44.7-27.49a15.92,15.92,0,0,0-6.24-2.23l-22.82-3.08a16.11,16.11,0,0,0-16,7.86h-8.72l-3.8-7.86a15.91,15.91,0,0,0-11-8.67l-8-1.73L96.14,104h16.71a16.06,16.06,0,0,0,7.73-2l12.25-6.76a16.62,16.62,0,0,0,3-2.14l26.91-24.34A15.93,15.93,0,0,0,166,49.1l-.36-.65A88.11,88.11,0,0,1,216,128ZM40,128a87.53,87.53,0,0,1,8.54-37.8l11.34,30.27a16,16,0,0,0,11.62,10l21.43,4.61L96.74,143a16.09,16.09,0,0,0,14.4,9h1.48l-7.23,16.23a16,16,0,0,0,2.86,17.37l.14.14L128,205.94l-1.94,10A88.11,88.11,0,0,1,40,128Z\"></path>"},"graduation-cap":{"regular":"<path d=\"M251.76,88.94l-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V240a8,8,0,0,0,16,0V199.51a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12ZM128,200c-43.27,0-68.72-21.14-80-33.71V126.4l76.24,40.66a8,8,0,0,0,7.52,0L176,143.47v46.34C163.4,195.69,147.52,200,128,200Zm80-33.75a97.83,97.83,0,0,1-16,14.25V134.93l16-8.53ZM188,118.94l-.22-.13-56-29.87a8,8,0,0,0-7.52,14.12L171,128l-43,22.93L25,96,128,41.07,231,96Z\"></path>","duotone":"<path d=\"M216,113.07v53.22a8,8,0,0,1-2,5.31c-11.3,12.59-38.9,36.4-86,36.4s-74.68-23.81-86-36.4a8,8,0,0,1-2-5.31V113.07L128,160Z\" opacity=\"0.2\"></path><path d=\"M251.76,88.94l-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V240a8,8,0,0,0,16,0V199.51a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12ZM128,200c-43.27,0-68.72-21.14-80-33.71V126.4l76.24,40.66a8,8,0,0,0,7.52,0L176,143.47v46.34C163.4,195.69,147.52,200,128,200Zm80-33.75a97.83,97.83,0,0,1-16,14.25V134.93l16-8.53ZM188,118.94l-.22-.13-56-29.87a8,8,0,0,0-7.52,14.12L171,128l-43,22.93L25,96,128,41.07,231,96Z\"></path>","bold":"<path d=\"M249.8,85.49l-116-64a12,12,0,0,0-11.6,0l-116,64a12,12,0,0,0,0,21l21.8,12v47.76a19.89,19.89,0,0,0,5.09,13.32C46.63,194.7,77,220,128,220a136.88,136.88,0,0,0,40-5.75V240a12,12,0,0,0,24,0V204.12a119.53,119.53,0,0,0,30.91-24.51A19.89,19.89,0,0,0,228,166.29V118.53l21.8-12a12,12,0,0,0,0-21ZM128,45.71,219.16,96,186,114.3a1.88,1.88,0,0,1-.18-.12l-52-28.69a12,12,0,0,0-11.6,21l39,21.49L128,146.3,36.84,96ZM128,196c-40.42,0-64.65-19.07-76-31.27v-33l70.2,38.74a12,12,0,0,0,11.6,0L168,151.64v37.23A110.46,110.46,0,0,1,128,196Zm76-31.27a93.21,93.21,0,0,1-12,10.81V138.39l12-6.62Z\"></path>","fill":"<path d=\"M176,207.24a119,119,0,0,0,16-7.73V240a8,8,0,0,1-16,0Zm11.76-88.43-56-29.87a8,8,0,0,0-7.52,14.12L171,128l17-9.06Zm64-29.87-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V130.67L171,128l-43,22.93L43.83,106l0,0L25,96,128,41.07,231,96l-18.78,10-.06,0L188,118.94a8,8,0,0,1,4,6.93v73.64a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12Z\"></path>"},"graph":{"regular":"<path d=\"M200,152a31.84,31.84,0,0,0-19.53,6.68l-23.11-18A31.65,31.65,0,0,0,160,128c0-.74,0-1.48-.08-2.21l13.23-4.41A32,32,0,1,0,168,104c0,.74,0,1.48.08,2.21l-13.23,4.41A32,32,0,0,0,128,96a32.59,32.59,0,0,0-5.27.44L115.89,81A32,32,0,1,0,96,88a32.59,32.59,0,0,0,5.27-.44l6.84,15.4a31.92,31.92,0,0,0-8.57,39.64L73.83,165.44a32.06,32.06,0,1,0,10.63,12l25.71-22.84a31.91,31.91,0,0,0,37.36-1.24l23.11,18A31.65,31.65,0,0,0,168,184a32,32,0,1,0,32-32Zm0-64a16,16,0,1,1-16,16A16,16,0,0,1,200,88ZM80,56A16,16,0,1,1,96,72,16,16,0,0,1,80,56ZM56,208a16,16,0,1,1,16-16A16,16,0,0,1,56,208Zm56-80a16,16,0,1,1,16,16A16,16,0,0,1,112,128Zm88,72a16,16,0,1,1,16-16A16,16,0,0,1,200,200Z\"></path>","duotone":"<path d=\"M152,128a24,24,0,1,1-24-24A24,24,0,0,1,152,128Z\" opacity=\"0.2\"></path><path d=\"M200,152a31.84,31.84,0,0,0-19.53,6.68l-23.11-18A31.65,31.65,0,0,0,160,128c0-.74,0-1.48-.08-2.21l13.23-4.41A32,32,0,1,0,168,104c0,.74,0,1.48.08,2.21l-13.23,4.41A32,32,0,0,0,128,96a32.59,32.59,0,0,0-5.27.44L115.89,81A32,32,0,1,0,96,88a32.59,32.59,0,0,0,5.27-.44l6.84,15.4a31.92,31.92,0,0,0-8.57,39.64L73.83,165.44a32.06,32.06,0,1,0,10.63,12l25.71-22.84a31.91,31.91,0,0,0,37.36-1.24l23.11,18A31.65,31.65,0,0,0,168,184a32,32,0,1,0,32-32Zm0-64a16,16,0,1,1-16,16A16,16,0,0,1,200,88ZM80,56A16,16,0,1,1,96,72,16,16,0,0,1,80,56ZM56,208a16,16,0,1,1,16-16A16,16,0,0,1,56,208Zm56-80a16,16,0,1,1,16,16A16,16,0,0,1,112,128Zm88,72a16,16,0,1,1,16-16A16,16,0,0,1,200,200Z\"></path>","bold":"<path d=\"M200,152a35.77,35.77,0,0,0-16.46,4l-21.39-16.64A35.49,35.49,0,0,0,164,128.65l10.35-3.44A36,36,0,1,0,164,100c0,1.11.06,2.21.16,3.3l-7.78,2.59A36,36,0,0,0,128,92c-1,0-1.88,0-2.81.12l-4.45-10A36,36,0,1,0,96,92c1,0,1.88,0,2.81-.12l4.45,10a35.91,35.91,0,0,0-8.59,39.7L73.39,160.49a36,36,0,1,0,15.94,17.93l21.28-18.91a35.91,35.91,0,0,0,36.8-1.21L167,173.56A36,36,0,1,0,200,152Zm0-64a12,12,0,1,1-12,12A12,12,0,0,1,200,88ZM84,56A12,12,0,1,1,96,68,12,12,0,0,1,84,56ZM56,204a12,12,0,1,1,12-12A12,12,0,0,1,56,204Zm60-76a12,12,0,1,1,12,12A12,12,0,0,1,116,128Zm84,72a12,12,0,1,1,12-12A12,12,0,0,1,200,200Z\"></path>","fill":"<path d=\"M200,152a31.84,31.84,0,0,0-19.53,6.68l-23.11-18A31.65,31.65,0,0,0,160,128c0-.74,0-1.48-.08-2.21l13.23-4.41A32,32,0,1,0,168,104c0,.74,0,1.48.08,2.21l-13.23,4.41A32,32,0,0,0,128,96a32.59,32.59,0,0,0-5.27.44L115.89,81A32,32,0,1,0,96,88a32.59,32.59,0,0,0,5.27-.44l6.84,15.4a31.92,31.92,0,0,0-8.57,39.64L73.83,165.44a32.06,32.06,0,1,0,10.63,12l25.71-22.84a31.91,31.91,0,0,0,37.36-1.24l23.11,18A31.65,31.65,0,0,0,168,184a32,32,0,1,0,32-32Zm0-64a16,16,0,1,1-16,16A16,16,0,0,1,200,88ZM80,56A16,16,0,1,1,96,72,16,16,0,0,1,80,56ZM56,208a16,16,0,1,1,16-16A16,16,0,0,1,56,208Zm144-8a16,16,0,1,1,16-16A16,16,0,0,1,200,200Z\"></path>"},"hash":{"regular":"<path d=\"M224,88H175.4l8.47-46.57a8,8,0,0,0-15.74-2.86l-9,49.43H111.4l8.47-46.57a8,8,0,0,0-15.74-2.86L95.14,88H48a8,8,0,0,0,0,16H92.23L83.5,152H32a8,8,0,0,0,0,16H80.6l-8.47,46.57a8,8,0,0,0,6.44,9.3A7.79,7.79,0,0,0,80,224a8,8,0,0,0,7.86-6.57l9-49.43H144.6l-8.47,46.57a8,8,0,0,0,6.44,9.3A7.79,7.79,0,0,0,144,224a8,8,0,0,0,7.86-6.57l9-49.43H208a8,8,0,0,0,0-16H163.77l8.73-48H224a8,8,0,0,0,0-16Zm-76.5,64H99.77l8.73-48h47.73Z\"></path>","duotone":"<path d=\"M165.82,96l-11.64,64h-64l11.64-64Z\" opacity=\"0.2\"></path><path d=\"M224,88H175.4l8.47-46.57a8,8,0,0,0-15.74-2.86l-9,49.43H111.4l8.47-46.57a8,8,0,0,0-15.74-2.86L95.14,88H48a8,8,0,0,0,0,16H92.23L83.5,152H32a8,8,0,0,0,0,16H80.6l-8.47,46.57a8,8,0,0,0,6.44,9.3A7.79,7.79,0,0,0,80,224a8,8,0,0,0,7.86-6.57l9-49.43H144.6l-8.47,46.57a8,8,0,0,0,6.44,9.3A7.79,7.79,0,0,0,144,224a8,8,0,0,0,7.86-6.57l9-49.43H208a8,8,0,0,0,0-16H163.77l8.73-48H224a8,8,0,0,0,0-16Zm-76.5,64H99.77l8.73-48h47.73Z\"></path>","bold":"<path d=\"M224,84H180.2l7.61-41.85a12,12,0,0,0-23.62-4.3L155.8,84H116.2l7.61-41.85a12,12,0,1,0-23.62-4.3L91.8,84H48a12,12,0,0,0,0,24H87.44l-7.27,40H32a12,12,0,0,0,0,24H75.8l-7.61,41.85a12,12,0,0,0,9.66,14A11.43,11.43,0,0,0,80,228a12,12,0,0,0,11.8-9.86L100.2,172h39.6l-7.61,41.85a12,12,0,0,0,9.66,14,11.43,11.43,0,0,0,2.16.2,12,12,0,0,0,11.8-9.86L164.2,172H208a12,12,0,0,0,0-24H168.56l7.27-40H224a12,12,0,0,0,0-24Zm-79.83,64H104.56l7.27-40h39.61Z\"></path>","fill":"<path d=\"M116.25,112h31.5l-8,32h-31.5ZM224,48V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48Zm-16,56a8,8,0,0,0-8-8H168.25l7.51-30.06a8,8,0,0,0-15.52-3.88L151.75,96h-31.5l7.51-30.06a8,8,0,0,0-15.52-3.88L103.75,96H64a8,8,0,0,0,0,16H99.75l-8,32H56a8,8,0,0,0,0,16H87.75l-7.51,30.06a8,8,0,0,0,5.82,9.7,8.13,8.13,0,0,0,2,.24,8,8,0,0,0,7.75-6.06L104.25,160h31.5l-7.51,30.06a8,8,0,0,0,5.82,9.7A8.13,8.13,0,0,0,136,200a8,8,0,0,0,7.75-6.06L152.25,160H192a8,8,0,0,0,0-16H156.25l8-32H200A8,8,0,0,0,208,104Z\"></path>"},"hourglass":{"regular":"<path d=\"M200,75.64V40a16,16,0,0,0-16-16H72A16,16,0,0,0,56,40V76a16.07,16.07,0,0,0,6.4,12.8L114.67,128,62.4,167.2A16.07,16.07,0,0,0,56,180v36a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V180.36a16.09,16.09,0,0,0-6.35-12.77L141.27,128l52.38-39.6A16.05,16.05,0,0,0,200,75.64ZM184,216H72V180l56-42,56,42.35Zm0-140.36L128,118,72,76V40H184Z\"></path>","duotone":"<path d=\"M188.82,82,128,128,67.2,82.4A8,8,0,0,1,64,76V40a8,8,0,0,1,8-8H184a8,8,0,0,1,8,8V75.64A8,8,0,0,1,188.82,82ZM64,180v36a8,8,0,0,0,8,8H184a8,8,0,0,0,8-8V180.36a8,8,0,0,0-3.18-6.38L128,128,67.2,173.6A8,8,0,0,0,64,180Z\" opacity=\"0.2\"></path><path d=\"M200,75.64V40a16,16,0,0,0-16-16H72A16,16,0,0,0,56,40V76a16.07,16.07,0,0,0,6.4,12.8L114.67,128,62.4,167.2A16.07,16.07,0,0,0,56,180v36a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V180.36a16.09,16.09,0,0,0-6.35-12.77L141.27,128l52.38-39.59A16.09,16.09,0,0,0,200,75.64ZM184,216H72V180l56-42,56,42.35Zm0-140.36L128,118,72,76V40H184Z\"></path>","bold":"<path d=\"M204,75.64V40a20,20,0,0,0-20-20H72A20,20,0,0,0,52,40V76a20.1,20.1,0,0,0,8,16l48,36L60,164a20.1,20.1,0,0,0-8,16v36a20,20,0,0,0,20,20H184a20,20,0,0,0,20-20V180.36a20.13,20.13,0,0,0-7.94-16L147.9,128l48.16-36.4A20.13,20.13,0,0,0,204,75.64ZM180,212H76V182l52-39,52,39.33Zm0-138.35L128,113,76,74V44H180Z\"></path>","fill":"<path d=\"M200,75.64V40a16,16,0,0,0-16-16H72A16,16,0,0,0,56,40V76a16.08,16.08,0,0,0,6.41,12.8L114.67,128,62.4,167.2A16.07,16.07,0,0,0,56,180v36a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V180.36a16,16,0,0,0-6.36-12.77L141.26,128l52.38-39.59A16.05,16.05,0,0,0,200,75.64Z\"></path>"},"identification-card":{"regular":"<path d=\"M200,112a8,8,0,0,1-8,8H152a8,8,0,0,1,0-16h40A8,8,0,0,1,200,112Zm-8,24H152a8,8,0,0,0,0,16h40a8,8,0,0,0,0-16Zm40-80V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM216,200V56H40V200H216Zm-80.26-34a8,8,0,1,1-15.5,4c-2.63-10.26-13.06-18-24.25-18s-21.61,7.74-24.25,18a8,8,0,1,1-15.5-4,39.84,39.84,0,0,1,17.19-23.34,32,32,0,1,1,45.12,0A39.76,39.76,0,0,1,135.75,166ZM96,136a16,16,0,1,0-16-16A16,16,0,0,0,96,136Z\"></path>","duotone":"<path d=\"M216,48H40a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H216a8,8,0,0,0,8-8V56A8,8,0,0,0,216,48ZM96,144a24,24,0,1,1,24-24A24,24,0,0,1,96,144Z\" opacity=\"0.2\"></path><path d=\"M200,112a8,8,0,0,1-8,8H152a8,8,0,0,1,0-16h40A8,8,0,0,1,200,112Zm-8,24H152a8,8,0,0,0,0,16h40a8,8,0,0,0,0-16Zm40-80V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM216,200V56H40V200H216Zm-80.26-34a8,8,0,1,1-15.5,4c-2.63-10.26-13.06-18-24.25-18s-21.61,7.74-24.25,18a8,8,0,1,1-15.5-4,39.84,39.84,0,0,1,17.19-23.34,32,32,0,1,1,45.12,0A39.76,39.76,0,0,1,135.75,166ZM96,136a16,16,0,1,0-16-16A16,16,0,0,0,96,136Z\"></path>","bold":"<path d=\"M148,108a12,12,0,0,1,12-12h28a12,12,0,0,1,0,24H160A12,12,0,0,1,148,108Zm40,28H168a12,12,0,0,0,0,24h20a12,12,0,0,0,0-24Zm48-80V200a20,20,0,0,1-20,20H40a20,20,0,0,1-20-20V56A20,20,0,0,1,40,36H216A20,20,0,0,1,236,56Zm-24,4H44V196H212ZM58.28,159.37A43.82,43.82,0,0,1,71.53,142a36,36,0,1,1,56.94,0,43.84,43.84,0,0,1,13.26,17.37,12,12,0,0,1-22.15,9.26C116.48,161.19,108.42,156,100,156s-16.47,5.2-19.59,12.63a12,12,0,1,1-22.13-9.26ZM88,120a12,12,0,1,0,12-12A12,12,0,0,0,88,120Z\"></path>","fill":"<path d=\"M112,120a16,16,0,1,1-16-16A16,16,0,0,1,112,120ZM232,56V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM135.75,166a39.76,39.76,0,0,0-17.19-23.34,32,32,0,1,0-45.12,0A39.84,39.84,0,0,0,56.25,166a8,8,0,0,0,15.5,4c2.64-10.25,13.06-18,24.25-18s21.62,7.73,24.25,18a8,8,0,1,0,15.5-4ZM200,144a8,8,0,0,0-8-8H152a8,8,0,0,0,0,16h40A8,8,0,0,0,200,144Zm0-32a8,8,0,0,0-8-8H152a8,8,0,0,0,0,16h40A8,8,0,0,0,200,112Z\"></path>"},"infinity":{"regular":"<path d=\"M248,128a56,56,0,0,1-95.6,39.6l-.33-.35L92.12,99.55a40,40,0,1,0,0,56.9l8.52-9.62a8,8,0,1,1,12,10.61l-8.69,9.81-.33.35a56,56,0,1,1,0-79.2l.33.35,59.95,67.7a40,40,0,1,0,0-56.9l-8.52,9.62a8,8,0,1,1-12-10.61l8.69-9.81.33-.35A56,56,0,0,1,248,128Z\"></path>","duotone":"<path d=\"M225.94,161.94a48,48,0,0,1-67.88,0L128,128l30.06-33.94a48,48,0,0,1,67.88,67.88ZM30.06,94.06a48,48,0,0,0,67.88,67.88L128,128,97.94,94.06A48,48,0,0,0,30.06,94.06Z\" opacity=\"0.2\"></path><path d=\"M248,128a56,56,0,0,1-95.6,39.6l-.33-.35L92.12,99.55a40,40,0,1,0,0,56.9l8.52-9.62a8,8,0,1,1,12,10.61l-8.69,9.81-.33.35a56,56,0,1,1,0-79.2l.33.35,59.95,67.7a40,40,0,1,0,0-56.9l-8.52,9.62a8,8,0,1,1-12-10.61l8.69-9.81.33-.35A56,56,0,0,1,248,128Z\"></path>","bold":"<path d=\"M252,128a60,60,0,0,1-102.43,42.43l-.49-.53L89.22,102.31a36,36,0,1,0,0,51.38l3.08-3.48a12,12,0,1,1,18,15.91l-3.35,3.78-.49.53a60,60,0,1,1,0-84.86l.49.53,59.86,67.59a36,36,0,1,0,0-51.38l-3.08,3.48a12,12,0,1,1-18-15.91l3.35-3.78.49-.53A60,60,0,0,1,252,128Z\"></path>","fill":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM204.28,156.28a40,40,0,0,1-56.4.17L97.29,111.34,97,111A24,24,0,1,0,97,145c.36-.36.71-.73,1-1.1a8,8,0,1,1,12,10.6c-.55.62-1.13,1.23-1.71,1.81a40,40,0,1,1-.17-56.73l50.58,45.11.33.31A24,24,0,1,0,159,111c-.36.36-.7.72-1,1.1a8,8,0,0,1-12-10.59c.54-.62,1.12-1.24,1.71-1.82a40,40,0,0,1,56.57,56.56Z\"></path>"},"info":{"regular":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z\"></path>","duotone":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\"0.2\"></path><path d=\"M144,176a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176Zm88-48A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128ZM124,96a12,12,0,1,0-12-12A12,12,0,0,0,124,96Z\"></path>","bold":"<path d=\"M108,84a16,16,0,1,1,16,16A16,16,0,0,1,108,84Zm128,44A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Zm-72,36.68V132a20,20,0,0,0-20-20,12,12,0,0,0-4,23.32V168a20,20,0,0,0,20,20,12,12,0,0,0,4-23.32Z\"></path>","fill":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-4,48a12,12,0,1,1-12,12A12,12,0,0,1,124,72Zm12,112a16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40a8,8,0,0,1,0,16Z\"></path>"},"kanban":{"regular":"<path d=\"M216,48H40a8,8,0,0,0-8,8V208a16,16,0,0,0,16,16H88a16,16,0,0,0,16-16V160h48v16a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V56A8,8,0,0,0,216,48ZM88,208H48V128H88Zm0-96H48V64H88Zm64,32H104V64h48Zm56,32H168V128h40Zm0-64H168V64h40Z\"></path>","duotone":"<path d=\"M216,56v64H160V56ZM40,208a8,8,0,0,0,8,8H88a8,8,0,0,0,8-8V120H40Z\" opacity=\"0.2\"></path><path d=\"M216,48H40a8,8,0,0,0-8,8V208a16,16,0,0,0,16,16H88a16,16,0,0,0,16-16V160h48v16a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V56A8,8,0,0,0,216,48Zm-8,64H168V64h40ZM88,64v48H48V64Zm0,144H48V128H88Zm16-64V64h48v80Zm64,32V128h40v48Z\"></path>","bold":"<path d=\"M216,44H40A12,12,0,0,0,28,56V208a20,20,0,0,0,20,20H88a20,20,0,0,0,20-20V164h40v12a20,20,0,0,0,20,20h40a20,20,0,0,0,20-20V56A12,12,0,0,0,216,44Zm-12,64H172V68h32ZM84,68v40H52V68Zm0,136H52V132H84Zm24-64V68h40v72Zm64,32V132h32v40Z\"></path>","fill":"<path d=\"M160,56v96a8,8,0,0,1-8,8H112a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8h40A8,8,0,0,1,160,56Zm64-8H184a8,8,0,0,0-8,8v52a4,4,0,0,0,4,4h48a4,4,0,0,0,4-4V56A8,8,0,0,0,224,48Zm4,80H180a4,4,0,0,0-4,4v44a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V132A4,4,0,0,0,228,128ZM80,48H40a8,8,0,0,0-8,8v52a4,4,0,0,0,4,4H84a4,4,0,0,0,4-4V56A8,8,0,0,0,80,48Zm4,80H36a4,4,0,0,0-4,4v76a16,16,0,0,0,16,16H72a16,16,0,0,0,16-16V132A4,4,0,0,0,84,128Z\"></path>"},"layout":{"regular":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,16V96H40V56ZM40,112H96v88H40Zm176,88H112V112H216v88Z\"></path>","duotone":"<path d=\"M104,104V208H40a8,8,0,0,1-8-8V104Z\" opacity=\"0.2\"></path><path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,16V96H40V56ZM40,112H96v88H40Zm176,88H112V112H216v88Z\"></path>","bold":"<path d=\"M216,36H40A20,20,0,0,0,20,56V200a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V56A20,20,0,0,0,216,36Zm-4,24V92H44V60ZM44,116H92v80H44Zm72,80V116h96v80Z\"></path>","fill":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM40,56H216V96H40ZM216,200H112V112H216v88Z\"></path>"},"leaf":{"regular":"<path d=\"M223.45,40.07a8,8,0,0,0-7.52-7.52C139.8,28.08,78.82,51,52.82,94a87.09,87.09,0,0,0-12.76,49c.57,15.92,5.21,32,13.79,47.85l-19.51,19.5a8,8,0,0,0,11.32,11.32l19.5-19.51C81,210.73,97.09,215.37,113,215.94q1.67.06,3.33.06A86.93,86.93,0,0,0,162,203.18C205,177.18,227.93,116.21,223.45,40.07ZM153.75,189.5c-22.75,13.78-49.68,14-76.71.77l88.63-88.62a8,8,0,0,0-11.32-11.32L65.73,179c-13.19-27-13-54,.77-76.71,22.09-36.47,74.6-56.44,141.31-54.06C210.2,114.89,190.22,167.41,153.75,189.5Z\"></path>","duotone":"<path d=\"M63.81,192.19c-47.89-79.81,16-159.62,151.64-151.64C223.43,176.23,143.62,240.08,63.81,192.19Z\" opacity=\"0.2\"></path><path d=\"M223.45,40.07a8,8,0,0,0-7.52-7.52C139.8,28.08,78.82,51,52.82,94a87.09,87.09,0,0,0-12.76,49c.57,15.92,5.21,32,13.79,47.85l-19.51,19.5a8,8,0,0,0,11.32,11.32l19.5-19.51C81,210.73,97.09,215.37,113,215.94q1.67.06,3.33.06A86.93,86.93,0,0,0,162,203.18C205,177.18,227.93,116.21,223.45,40.07ZM153.75,189.5c-22.75,13.78-49.68,14-76.71.77l88.63-88.62a8,8,0,0,0-11.32-11.32L65.73,179c-13.19-27-13-54,.77-76.71,22.09-36.47,74.6-56.44,141.31-54.06C210.2,114.89,190.22,167.41,153.75,189.5Z\"></path>","bold":"<path d=\"M227.42,39.86a12,12,0,0,0-11.28-11.28c-39.6-2.33-74.59,2.34-104,13.87C84,53.48,62.31,70.58,49.39,91.9c-17.62,29.11-17.66,64.45-.45,98.19L31.51,207.52a12,12,0,0,0,17,17l17.43-17.43c16.74,8.54,33.88,12.85,50.45,12.85a91.31,91.31,0,0,0,47.74-13.3c21.32-12.92,38.42-34.62,49.45-62.75C225.08,114.46,229.75,79.46,227.42,39.86ZM151.66,186.08C131.57,198.25,108,199.17,83.94,189l84.54-84.54a12,12,0,1,0-17-17L67,172.06c-10.14-24-9.22-47.63,3-67.72,20.91-34.53,70.54-53.72,134-52.25C205.38,115.53,186.19,165.17,151.66,186.08Z\"></path>","fill":"<path d=\"M223.45,40.07a8,8,0,0,0-7.52-7.52C139.8,28.08,78.82,51,52.82,94a87.09,87.09,0,0,0-12.76,49A101.72,101.72,0,0,0,46.7,175.2a4,4,0,0,0,6.61,1.43l85-86.3a8,8,0,0,1,11.32,11.32L56.74,195.94,42.55,210.13a8.2,8.2,0,0,0-.6,11.1,8,8,0,0,0,11.71.43l16.79-16.79c14.14,6.84,28.41,10.57,42.56,11.07q1.67.06,3.33.06A86.93,86.93,0,0,0,162,203.18C205,177.18,227.93,116.21,223.45,40.07Z\"></path>"},"lightbulb":{"regular":"<path d=\"M176,232a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,232Zm40-128a87.55,87.55,0,0,1-33.64,69.21A16.24,16.24,0,0,0,176,186v6a16,16,0,0,1-16,16H96a16,16,0,0,1-16-16v-6a16,16,0,0,0-6.23-12.66A87.59,87.59,0,0,1,40,104.49C39.74,56.83,78.26,17.14,125.88,16A88,88,0,0,1,216,104Zm-16,0a72,72,0,0,0-73.74-72c-39,.92-70.47,33.39-70.26,72.39a71.65,71.65,0,0,0,27.64,56.3A32,32,0,0,1,96,186v6h64v-6a32.15,32.15,0,0,1,12.47-25.35A71.65,71.65,0,0,0,200,104Zm-16.11-9.34a57.6,57.6,0,0,0-46.56-46.55,8,8,0,0,0-2.66,15.78c16.57,2.79,30.63,16.85,33.44,33.45A8,8,0,0,0,176,104a9,9,0,0,0,1.35-.11A8,8,0,0,0,183.89,94.66Z\"></path>","duotone":"<path d=\"M208,104a79.86,79.86,0,0,1-30.59,62.92A24.29,24.29,0,0,0,168,186v6a8,8,0,0,1-8,8H96a8,8,0,0,1-8-8v-6a24.11,24.11,0,0,0-9.3-19A79.87,79.87,0,0,1,48,104.45C47.76,61.09,82.72,25,126.07,24A80,80,0,0,1,208,104Z\" opacity=\"0.2\"></path><path d=\"M176,232a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,232Zm40-128a87.55,87.55,0,0,1-33.64,69.21A16.24,16.24,0,0,0,176,186v6a16,16,0,0,1-16,16H96a16,16,0,0,1-16-16v-6a16,16,0,0,0-6.23-12.66A87.59,87.59,0,0,1,40,104.49C39.74,56.83,78.26,17.14,125.88,16A88,88,0,0,1,216,104Zm-16,0a72,72,0,0,0-73.74-72c-39,.92-70.47,33.39-70.26,72.39a71.65,71.65,0,0,0,27.64,56.3A32,32,0,0,1,96,186v6h64v-6a32.15,32.15,0,0,1,12.47-25.35A71.65,71.65,0,0,0,200,104Zm-16.11-9.34a57.6,57.6,0,0,0-46.56-46.55,8,8,0,0,0-2.66,15.78c16.57,2.79,30.63,16.85,33.44,33.45A8,8,0,0,0,176,104a9,9,0,0,0,1.35-.11A8,8,0,0,0,183.89,94.66Z\"></path>","bold":"<path d=\"M180,232a12,12,0,0,1-12,12H88a12,12,0,0,1,0-24h80A12,12,0,0,1,180,232Zm40-128a91.51,91.51,0,0,1-35.17,72.35A12.26,12.26,0,0,0,180,186v2a20,20,0,0,1-20,20H96a20,20,0,0,1-20-20v-2a12,12,0,0,0-4.7-9.51A91.57,91.57,0,0,1,36,104.52C35.73,54.69,76,13.2,125.79,12A92,92,0,0,1,220,104Zm-24,0a68,68,0,0,0-69.65-68C89.56,36.88,59.8,67.55,60,104.38a67.71,67.71,0,0,0,26.1,53.19A35.87,35.87,0,0,1,100,184h56.1A36.13,36.13,0,0,1,170,157.49,67.68,67.68,0,0,0,196,104Zm-20.07-5.32a48.5,48.5,0,0,0-31.91-40,12,12,0,0,0-8,22.62,24.31,24.31,0,0,1,16.09,20,12,12,0,0,0,23.86-2.64Z\"></path>","fill":"<path d=\"M176,232a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,232Zm40-128a87.55,87.55,0,0,1-33.64,69.21A16.24,16.24,0,0,0,176,186v6a16,16,0,0,1-16,16H96a16,16,0,0,1-16-16v-6a16,16,0,0,0-6.23-12.66A87.59,87.59,0,0,1,40,104.49C39.74,56.83,78.26,17.14,125.88,16A88,88,0,0,1,216,104Zm-32.11-9.34a57.6,57.6,0,0,0-46.56-46.55,8,8,0,0,0-2.66,15.78c16.57,2.79,30.63,16.85,33.44,33.45A8,8,0,0,0,176,104a9,9,0,0,0,1.35-.11A8,8,0,0,0,183.89,94.66Z\"></path>"},"list-bullets":{"regular":"<path d=\"M80,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H88A8,8,0,0,1,80,64Zm136,56H88a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm0,64H88a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16ZM44,52A12,12,0,1,0,56,64,12,12,0,0,0,44,52Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,116Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,180Z\"></path>","duotone":"<path d=\"M216,64V192H88V64Z\" opacity=\"0.2\"></path><path d=\"M80,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H88A8,8,0,0,1,80,64Zm136,56H88a8,8,0,1,0,0,16H216a8,8,0,0,0,0-16Zm0,64H88a8,8,0,1,0,0,16H216a8,8,0,0,0,0-16ZM44,52A12,12,0,1,0,56,64,12,12,0,0,0,44,52Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,116Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,180Z\"></path>","bold":"<path d=\"M76,64A12,12,0,0,1,88,52H216a12,12,0,0,1,0,24H88A12,12,0,0,1,76,64Zm140,52H88a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24Zm0,64H88a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24ZM44,112a16,16,0,1,0,16,16A16,16,0,0,0,44,112Zm0-64A16,16,0,1,0,60,64,16,16,0,0,0,44,48Zm0,128a16,16,0,1,0,16,16A16,16,0,0,0,44,176Z\"></path>","fill":"<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM68,188a12,12,0,1,1,12-12A12,12,0,0,1,68,188Zm0-48a12,12,0,1,1,12-12A12,12,0,0,1,68,140Zm0-48A12,12,0,1,1,80,80,12,12,0,0,1,68,92Zm124,92H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Zm0-48H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Zm0-48H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Z\"></path>"},"list-checks":{"regular":"<path d=\"M224,128a8,8,0,0,1-8,8H128a8,8,0,0,1,0-16h88A8,8,0,0,1,224,128ZM128,72h88a8,8,0,0,0,0-16H128a8,8,0,0,0,0,16Zm88,112H128a8,8,0,0,0,0,16h88a8,8,0,0,0,0-16ZM82.34,42.34,56,68.69,45.66,58.34A8,8,0,0,0,34.34,69.66l16,16a8,8,0,0,0,11.32,0l32-32A8,8,0,0,0,82.34,42.34Zm0,64L56,132.69,45.66,122.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Zm0,64L56,196.69,45.66,186.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Z\"></path>","duotone":"<path d=\"M216,64V192H128V64Z\" opacity=\"0.2\"></path><path d=\"M224,128a8,8,0,0,1-8,8H128a8,8,0,0,1,0-16h88A8,8,0,0,1,224,128ZM128,72h88a8,8,0,0,0,0-16H128a8,8,0,0,0,0,16Zm88,112H128a8,8,0,0,0,0,16h88a8,8,0,0,0,0-16ZM82.34,42.34,56,68.69,45.66,58.34A8,8,0,0,0,34.34,69.66l16,16a8,8,0,0,0,11.32,0l32-32A8,8,0,0,0,82.34,42.34Zm0,64L56,132.69,45.66,122.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Zm0,64L56,196.69,45.66,186.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Z\"></path>","bold":"<path d=\"M228,128a12,12,0,0,1-12,12H128a12,12,0,0,1,0-24h88A12,12,0,0,1,228,128ZM128,76h88a12,12,0,0,0,0-24H128a12,12,0,0,0,0,24Zm88,104H128a12,12,0,0,0,0,24h88a12,12,0,0,0,0-24ZM79.51,39.51,56,63l-7.51-7.52a12,12,0,0,0-17,17l16,16a12,12,0,0,0,17,0l32-32a12,12,0,0,0-17-17Zm0,64L56,127l-7.51-7.52a12,12,0,1,0-17,17l16,16a12,12,0,0,0,17,0l32-32a12,12,0,0,0-17-17Zm0,64L56,191l-7.51-7.52a12,12,0,1,0-17,17l16,16a12,12,0,0,0,17,0l32-32a12,12,0,0,0-17-17Z\"></path>","fill":"<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM117.66,149.66l-32,32a8,8,0,0,1-11.32,0l-16-16a8,8,0,0,1,11.32-11.32L80,164.69l26.34-26.35a8,8,0,0,1,11.32,11.32Zm0-64-32,32a8,8,0,0,1-11.32,0l-16-16A8,8,0,0,1,69.66,90.34L80,100.69l26.34-26.35a8,8,0,0,1,11.32,11.32ZM192,168H144a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Zm0-64H144a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Z\"></path>"},"lock-key":{"regular":"<path d=\"M128,112a28,28,0,0,0-8,54.83V184a8,8,0,0,0,16,0V166.83A28,28,0,0,0,128,112Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,128,152Zm80-72H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z\"></path>","duotone":"<path d=\"M208,88H48a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V96A8,8,0,0,0,208,88Zm-80,72a20,20,0,1,1,20-20A20,20,0,0,1,128,160Z\" opacity=\"0.2\"></path><path d=\"M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Zm-80-96a28,28,0,0,0-8,54.83V184a8,8,0,0,0,16,0V166.83A28,28,0,0,0,128,112Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,128,152Z\"></path>","bold":"<path d=\"M208,76H180V56A52,52,0,0,0,76,56V76H48A20,20,0,0,0,28,96V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V96A20,20,0,0,0,208,76ZM100,56a28,28,0,0,1,56,0V76H100ZM204,204H52V100H204Zm-76-92a32,32,0,0,0-12,61.66V180a12,12,0,0,0,24,0v-6.34A32,32,0,0,0,128,112Zm0,24a8,8,0,1,1-8,8A8,8,0,0,1,128,136Z\"></path>","fill":"<path d=\"M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80Zm-72,78.63V184a8,8,0,0,1-16,0V158.63a24,24,0,1,1,16,0ZM160,80H96V56a32,32,0,0,1,64,0Z\"></path>"},"lock-key-open":{"regular":"<path d=\"M208,80H96V56a32,32,0,0,1,32-32c15.37,0,29.2,11,32.16,25.59a8,8,0,0,0,15.68-3.18C171.32,24.15,151.2,8,128,8A48.05,48.05,0,0,0,80,56V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80Zm0,128H48V96H208V208Zm-80-96a28,28,0,0,0-8,54.83V184a8,8,0,0,0,16,0V166.83A28,28,0,0,0,128,112Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,128,152Z\"></path>","duotone":"<path d=\"M208,88H48a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V96A8,8,0,0,0,208,88Zm-80,72a20,20,0,1,1,20-20A20,20,0,0,1,128,160Z\" opacity=\"0.2\"></path><path d=\"M208,80H96V56a32,32,0,0,1,32-32c15.37,0,29.2,11,32.16,25.59a8,8,0,0,0,15.68-3.18C171.32,24.15,151.2,8,128,8A48.05,48.05,0,0,0,80,56V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80Zm0,128H48V96H208V208Zm-80-96a28,28,0,0,0-8,54.83V184a8,8,0,0,0,16,0V166.83A28,28,0,0,0,128,112Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,128,152Z\"></path>","bold":"<path d=\"M208,76H100V56a28,28,0,0,1,28-28c13.51,0,25.65,9.62,28.24,22.39a12,12,0,1,0,23.52-4.78C174.87,21.5,153.1,4,128,4A52.06,52.06,0,0,0,76,56V76H48A20,20,0,0,0,28,96V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V96A20,20,0,0,0,208,76Zm-4,128H52V100H204Zm-88-30.34V180a12,12,0,0,0,24,0v-6.34a32,32,0,1,0-24,0ZM128,136a8,8,0,1,1-8,8A8,8,0,0,1,128,136Z\"></path>","fill":"<path d=\"M208,80H96V56a32,32,0,0,1,32-32c15.37,0,29.2,11,32.16,25.59a8,8,0,0,0,15.68-3.18C171.32,24.15,151.2,8,128,8A48.05,48.05,0,0,0,80,56V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80Zm-72,78.63V184a8,8,0,0,1-16,0V158.63a24,24,0,1,1,16,0Z\"></path>"},"log":{"regular":"<path d=\"M212,136a12,12,0,1,1-12-12A12,12,0,0,1,212,136Zm36,0c0,40.37-21.08,72-48,72H56c-26.92,0-48-31.63-48-72S29.08,64,56,64H92.69l37.65-37.66A8,8,0,0,1,136,24h32a8,8,0,0,1,0,16H139.31l-24,24H200C226.92,64,248,95.63,248,136ZM56,192H169.51a73.46,73.46,0,0,1-12.67-24H80a8,8,0,0,1,0-16h73.16A110.63,110.63,0,0,1,152,136c0-22.86,6.76-42.9,17.51-56H56c-12.47,0-23.55,13.26-28.8,32H104a8,8,0,0,1,0,16H24.35q-.34,3.93-.35,8C24,166.36,38.65,192,56,192Zm176-56c0-30.36-14.65-56-32-56s-32,25.64-32,56,14.65,56,32,56S232,166.36,232,136Z\"></path>","duotone":"<path d=\"M240,136c0,35.35-17.91,64-40,64s-40-28.65-40-64,17.91-64,40-64S240,100.65,240,136Z\" opacity=\"0.2\"></path><path d=\"M212,136a12,12,0,1,1-12-12A12,12,0,0,1,212,136Zm36,0c0,40.37-21.08,72-48,72H56c-26.92,0-48-31.63-48-72S29.08,64,56,64H92.69l37.65-37.66A8,8,0,0,1,136,24h32a8,8,0,0,1,0,16H139.31l-24,24H200C226.92,64,248,95.63,248,136ZM56,192H169.51a73.46,73.46,0,0,1-12.67-24H80a8,8,0,0,1,0-16h73.16A110.63,110.63,0,0,1,152,136c0-22.86,6.76-42.9,17.51-56H56c-12.47,0-23.55,13.26-28.8,32H104a8,8,0,0,1,0,16H24.35q-.34,3.93-.35,8C24,166.36,38.65,192,56,192Zm176-56c0-30.36-14.65-56-32-56s-32,25.64-32,56,14.65,56,32,56S232,166.36,232,136Z\"></path>","bold":"<path d=\"M216,136a16,16,0,1,1-16-16A16,16,0,0,1,216,136Zm36,0c0,42.62-22.84,76-52,76H56c-29.16,0-52-33.38-52-76S26.84,60,56,60H91l36.48-36.49A12,12,0,0,1,136,20h32a12,12,0,0,1,0,24H141L125,60h75C229.16,60,252,93.38,252,136ZM56,188H161.77a83.3,83.3,0,0,1-9.09-20H80a12,12,0,0,1,0-24h68.27c-.18-2.63-.27-5.29-.27-8,0-20.3,5.19-38.5,13.77-52H56c-7.85,0-16.23,7.51-21.76,20H104a12,12,0,0,1,0,24H28.35c-.23,2.59-.35,5.25-.35,8C28,166.64,42.76,188,56,188Zm172-52c0-30.64-14.76-52-28-52s-28,21.36-28,52,14.76,52,28,52S228,166.64,228,136Z\"></path>","fill":"<path d=\"M212,136a12,12,0,1,1-12-12A12,12,0,0,1,212,136Zm36,0c0,40.37-21.08,72-48,72H56c-26.92,0-48-31.63-48-72S29.08,64,56,64H92.69l37.65-37.66A8,8,0,0,1,136,24h32a8,8,0,0,1,0,16H139.31l-24,24H200C226.92,64,248,95.63,248,136Zm-144-8a8,8,0,0,0,0-16H33.26a8,8,0,1,0,0,16Zm50.91,32a8,8,0,0,0-8-8H80a8,8,0,0,0,0,16h66.91A8,8,0,0,0,154.91,160ZM232,136c0-30.36-14.65-56-32-56s-32,25.64-32,56,14.65,56,32,56S232,166.36,232,136Z\"></path>"},"magnifying-glass":{"regular":"<path d=\"M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z\"></path>","duotone":"<path d=\"M192,112a80,80,0,1,1-80-80A80,80,0,0,1,192,112Z\" opacity=\"0.2\"></path><path d=\"M229.66,218.34,179.6,168.28a88.21,88.21,0,1,0-11.32,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z\"></path>","bold":"<path d=\"M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z\"></path>","fill":"<path d=\"M168,112a56,56,0,1,1-56-56A56,56,0,0,1,168,112Zm61.66,117.66a8,8,0,0,1-11.32,0l-50.06-50.07a88,88,0,1,1,11.32-11.31l50.06,50.06A8,8,0,0,1,229.66,229.66ZM112,184a72,72,0,1,0-72-72A72.08,72.08,0,0,0,112,184Z\"></path>"},"map-pin":{"regular":"<path d=\"M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z\"></path>","duotone":"<path d=\"M128,24a80,80,0,0,0-80,80c0,72,80,128,80,128s80-56,80-128A80,80,0,0,0,128,24Zm0,112a32,32,0,1,1,32-32A32,32,0,0,1,128,136Z\" opacity=\"0.2\"></path><path d=\"M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z\"></path>","bold":"<path d=\"M128,60a44,44,0,1,0,44,44A44.05,44.05,0,0,0,128,60Zm0,64a20,20,0,1,1,20-20A20,20,0,0,1,128,124Zm0-112a92.1,92.1,0,0,0-92,92c0,77.36,81.64,135.4,85.12,137.83a12,12,0,0,0,13.76,0,259,259,0,0,0,42.18-39C205.15,170.57,220,136.37,220,104A92.1,92.1,0,0,0,128,12Zm31.3,174.71A249.35,249.35,0,0,1,128,216.89a249.35,249.35,0,0,1-31.3-30.18C80,167.37,60,137.31,60,104a68,68,0,0,1,136,0C196,137.31,176,167.37,159.3,186.71Z\"></path>","fill":"<path d=\"M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z\"></path>"},"monitor":{"regular":"<path d=\"M208,40H48A24,24,0,0,0,24,64V176a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V64A24,24,0,0,0,208,40Zm8,136a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V64a8,8,0,0,1,8-8H208a8,8,0,0,1,8,8Zm-48,48a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,224Z\"></path>","duotone":"<path d=\"M224,64V176a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V64A16,16,0,0,1,48,48H208A16,16,0,0,1,224,64Z\" opacity=\"0.2\"></path><path d=\"M208,40H48A24,24,0,0,0,24,64V176a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V64A24,24,0,0,0,208,40Zm8,136a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V64a8,8,0,0,1,8-8H208a8,8,0,0,1,8,8Zm-48,48a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,224Z\"></path>","bold":"<path d=\"M208,36H48A28,28,0,0,0,20,64V176a28,28,0,0,0,28,28H208a28,28,0,0,0,28-28V64A28,28,0,0,0,208,36Zm4,140a4,4,0,0,1-4,4H48a4,4,0,0,1-4-4V64a4,4,0,0,1,4-4H208a4,4,0,0,1,4,4Zm-40,52a12,12,0,0,1-12,12H96a12,12,0,0,1,0-24h64A12,12,0,0,1,172,228Z\"></path>","fill":"<path d=\"M232,64V176a24,24,0,0,1-24,24H48a24,24,0,0,1-24-24V64A24,24,0,0,1,48,40H208A24,24,0,0,1,232,64ZM160,216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Z\"></path>"},"moon":{"regular":"<path d=\"M233.54,142.23a8,8,0,0,0-8-2,88.08,88.08,0,0,1-109.8-109.8,8,8,0,0,0-10-10,104.84,104.84,0,0,0-52.91,37A104,104,0,0,0,136,224a103.09,103.09,0,0,0,62.52-20.88,104.84,104.84,0,0,0,37-52.91A8,8,0,0,0,233.54,142.23ZM188.9,190.34A88,88,0,0,1,65.66,67.11a89,89,0,0,1,31.4-26A106,106,0,0,0,96,56,104.11,104.11,0,0,0,200,160a106,106,0,0,0,14.92-1.06A89,89,0,0,1,188.9,190.34Z\"></path>","duotone":"<path d=\"M227.89,147.89A96,96,0,1,1,108.11,28.11,96.09,96.09,0,0,0,227.89,147.89Z\" opacity=\"0.2\"></path><path d=\"M233.54,142.23a8,8,0,0,0-8-2,88.08,88.08,0,0,1-109.8-109.8,8,8,0,0,0-10-10,104.84,104.84,0,0,0-52.91,37A104,104,0,0,0,136,224a103.09,103.09,0,0,0,62.52-20.88,104.84,104.84,0,0,0,37-52.91A8,8,0,0,0,233.54,142.23ZM188.9,190.34A88,88,0,0,1,65.66,67.11a89,89,0,0,1,31.4-26A106,106,0,0,0,96,56,104.11,104.11,0,0,0,200,160a106,106,0,0,0,14.92-1.06A89,89,0,0,1,188.9,190.34Z\"></path>","bold":"<path d=\"M236.37,139.4a12,12,0,0,0-12-3A84.07,84.07,0,0,1,119.6,31.59a12,12,0,0,0-15-15A108.86,108.86,0,0,0,49.69,55.07,108,108,0,0,0,136,228a107.09,107.09,0,0,0,64.93-21.69,108.86,108.86,0,0,0,38.44-54.94A12,12,0,0,0,236.37,139.4Zm-49.88,47.74A84,84,0,0,1,68.86,69.51,84.93,84.93,0,0,1,92.27,48.29Q92,52.13,92,56A108.12,108.12,0,0,0,200,164q3.87,0,7.71-.27A84.79,84.79,0,0,1,186.49,187.14Z\"></path>","fill":"<path d=\"M235.54,150.21a104.84,104.84,0,0,1-37,52.91A104,104,0,0,1,32,120,103.09,103.09,0,0,1,52.88,57.48a104.84,104.84,0,0,1,52.91-37,8,8,0,0,1,10,10,88.08,88.08,0,0,0,109.8,109.8,8,8,0,0,1,10,10Z\"></path>"},"mountains":{"regular":"<path d=\"M164,80a28,28,0,1,0-28-28A28,28,0,0,0,164,80Zm0-40a12,12,0,1,1-12,12A12,12,0,0,1,164,40Zm90.88,155.92-54.56-92.08A15.87,15.87,0,0,0,186.55,96h0a15.85,15.85,0,0,0-13.76,7.84L146.63,148l-44.84-76.1a16,16,0,0,0-27.58,0L1.11,195.94A8,8,0,0,0,8,208H248a8,8,0,0,0,6.88-12.08ZM88,80l23.57,40H64.43ZM22,192l33-56h66l18.74,31.8,0,0L154,192Zm150.57,0-16.66-28.28L186.55,112,234,192Z\"></path>","duotone":"<path d=\"M144,52a20,20,0,1,1,20,20A20,20,0,0,1,144,52Zm49.44,55.92a8,8,0,0,0-13.77,0l-33,55.75-21-35.67H50.35L8,200H248Z\" opacity=\"0.2\"></path><path d=\"M164,80a28,28,0,1,0-28-28A28,28,0,0,0,164,80Zm0-40a12,12,0,1,1-12,12A12,12,0,0,1,164,40Zm90.88,155.92-54.56-92.08A15.87,15.87,0,0,0,186.55,96h0a15.85,15.85,0,0,0-13.76,7.84L146.63,148l-44.84-76.1a16,16,0,0,0-27.58,0L1.11,195.94A8,8,0,0,0,8,208H248a8,8,0,0,0,6.88-12.08ZM88,80l23.57,40H64.43ZM22,192l33-56h66l33,56Zm150.57,0-16.66-28.28L186.55,112,234,192Z\"></path>","bold":"<path d=\"M160,80a32,32,0,1,0-32-32A32,32,0,0,0,160,80Zm0-40a8,8,0,1,1-8,8A8,8,0,0,1,160,40Zm94.32,153.88L199.76,101.8A19.85,19.85,0,0,0,182.55,92h0a19.83,19.83,0,0,0-17.2,9.8l-18.7,31.55-37.42-63.5a20,20,0,0,0-34.46,0L1.66,193.91A12,12,0,0,0,12,212H244a12,12,0,0,0,10.32-18.12ZM92,87.87,108.57,116H75.43ZM33,188l28.28-48h61.44L151,188Zm145.86,0L160.56,157l22-37.1L222.94,188Z\"></path>","fill":"<path d=\"M254.88,195.92l-54.56-92.08A15.87,15.87,0,0,0,186.55,96h0a15.85,15.85,0,0,0-13.76,7.84l-15.64,26.39a4,4,0,0,0,0,4.07l26.8,45.47a8.13,8.13,0,0,1-1.89,10.55,8,8,0,0,1-11.8-2.26L101.79,71.88a16,16,0,0,0-27.58,0L1.11,195.94a8,8,0,0,0,1,9.52A8.23,8.23,0,0,0,8.23,208H247.77a8.29,8.29,0,0,0,6.09-2.55A8,8,0,0,0,254.88,195.92ZM64.43,120,88,80l23.57,40ZM140,52a24,24,0,1,1,24,24A24,24,0,0,1,140,52Z\"></path>"},"newspaper":{"regular":"<path d=\"M88,112a8,8,0,0,1,8-8h80a8,8,0,0,1,0,16H96A8,8,0,0,1,88,112Zm8,40h80a8,8,0,0,0,0-16H96a8,8,0,0,0,0,16ZM232,64V184a24,24,0,0,1-24,24H32A24,24,0,0,1,8,184.11V88a8,8,0,0,1,16,0v96a8,8,0,0,0,16,0V64A16,16,0,0,1,56,48H216A16,16,0,0,1,232,64Zm-16,0H56V184a23.84,23.84,0,0,1-1.37,8H208a8,8,0,0,0,8-8Z\"></path>","duotone":"<path d=\"M224,64V184a16,16,0,0,1-16,16H32a16,16,0,0,0,16-16V64a8,8,0,0,1,8-8H216A8,8,0,0,1,224,64Z\" opacity=\"0.2\"></path><path d=\"M88,112a8,8,0,0,1,8-8h80a8,8,0,0,1,0,16H96A8,8,0,0,1,88,112Zm8,40h80a8,8,0,0,0,0-16H96a8,8,0,0,0,0,16ZM232,64V184a24,24,0,0,1-24,24H32A24,24,0,0,1,8,184.11V88a8,8,0,0,1,16,0v96a8,8,0,0,0,16,0V64A16,16,0,0,1,56,48H216A16,16,0,0,1,232,64Zm-16,0H56V184a23.84,23.84,0,0,1-1.37,8H208a8,8,0,0,0,8-8Z\"></path>","bold":"<path d=\"M92,108a12,12,0,0,1,12-12h72a12,12,0,0,1,0,24H104A12,12,0,0,1,92,108Zm12,52h72a12,12,0,0,0,0-24H104a12,12,0,0,0,0,24ZM236,64V184a28,28,0,0,1-28,28H36A32,32,0,0,1,4,180V88a12,12,0,0,1,24,0v92a8,8,0,0,0,16,0V64A20,20,0,0,1,64,44H216A20,20,0,0,1,236,64Zm-24,4H68V180a32,32,0,0,1-1,8H208a4,4,0,0,0,4-4Z\"></path>","fill":"<path d=\"M216,48H56A16,16,0,0,0,40,64V184a8,8,0,0,1-16,0V88A8,8,0,0,0,8,88v96.11A24,24,0,0,0,32,208H208a24,24,0,0,0,24-24V64A16,16,0,0,0,216,48ZM176,152H96a8,8,0,0,1,0-16h80a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h80a8,8,0,0,1,0,16Z\"></path>"},"note-pencil":{"regular":"<path d=\"M229.66,58.34l-32-32a8,8,0,0,0-11.32,0l-96,96A8,8,0,0,0,88,128v32a8,8,0,0,0,8,8h32a8,8,0,0,0,5.66-2.34l96-96A8,8,0,0,0,229.66,58.34ZM124.69,152H104V131.31l64-64L188.69,88ZM200,76.69,179.31,56,192,43.31,212.69,64ZM224,128v80a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32h80a8,8,0,0,1,0,16H48V208H208V128a8,8,0,0,1,16,0Z\"></path>","duotone":"<path d=\"M200,88l-72,72H96V128l72-72Z\" opacity=\"0.2\"></path><path d=\"M229.66,58.34l-32-32a8,8,0,0,0-11.32,0l-96,96A8,8,0,0,0,88,128v32a8,8,0,0,0,8,8h32a8,8,0,0,0,5.66-2.34l96-96A8,8,0,0,0,229.66,58.34ZM124.69,152H104V131.31l64-64L188.69,88ZM200,76.69,179.31,56,192,43.31,212.69,64ZM224,128v80a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32h80a8,8,0,0,1,0,16H48V208H208V128a8,8,0,0,1,16,0Z\"></path>","bold":"<path d=\"M232.49,55.51l-32-32a12,12,0,0,0-17,0l-96,96A12,12,0,0,0,84,128v32a12,12,0,0,0,12,12h32a12,12,0,0,0,8.49-3.51l96-96A12,12,0,0,0,232.49,55.51ZM192,49l15,15L196,75,181,60Zm-69,99H108V133l56-56,15,15Zm105-7.43V208a20,20,0,0,1-20,20H48a20,20,0,0,1-20-20V48A20,20,0,0,1,48,28h67.43a12,12,0,0,1,0,24H52V204H204V140.57a12,12,0,0,1,24,0Z\"></path>","fill":"<path d=\"M224,128v80a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32h80a8,8,0,0,1,0,16H48V208H208V128a8,8,0,0,1,16,0Zm5.66-58.34-96,96A8,8,0,0,1,128,168H96a8,8,0,0,1-8-8V128a8,8,0,0,1,2.34-5.66l96-96a8,8,0,0,1,11.32,0l32,32A8,8,0,0,1,229.66,69.66Zm-17-5.66L192,43.31,179.31,56,200,76.69Z\"></path>"},"package":{"regular":"<path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44-29.77,16.3-80.35-44ZM128,120,47.66,76l33.9-18.56,80.34,44ZM40,90l80,43.78v85.79L40,175.82Zm176,85.78h0l-80,43.79V133.82l32-17.51V152a8,8,0,0,0,16,0V107.55L216,90v85.77Z\"></path>","duotone":"<path d=\"M128,129.09V232a8,8,0,0,1-3.84-1l-88-48.18a8,8,0,0,1-4.16-7V80.18a8,8,0,0,1,.7-3.25Z\" opacity=\"0.2\"></path><path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44-29.77,16.3-80.35-44ZM128,120,47.66,76l33.9-18.56,80.34,44ZM40,90l80,43.78v85.79L40,175.82Zm176,85.78h0l-80,43.79V133.82l32-17.51V152a8,8,0,0,0,16,0V107.55L216,90v85.77Z\"></path>","bold":"<path d=\"M225.6,62.64l-88-48.17a19.91,19.91,0,0,0-19.2,0l-88,48.17A20,20,0,0,0,20,80.19v95.62a20,20,0,0,0,10.4,17.55l88,48.17a19.89,19.89,0,0,0,19.2,0l88-48.17A20,20,0,0,0,236,175.81V80.19A20,20,0,0,0,225.6,62.64ZM128,36.57,200,76,178.57,87.73l-72-39.42Zm0,78.83L56,76,81.56,62l72,39.41ZM44,96.79l72,39.4v76.67L44,173.44Zm96,116.07V136.19l24-13.13V152a12,12,0,0,0,24,0V109.92l24-13.13v76.65Z\"></path>","fill":"<path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.35,44L178.57,92.29l-80.35-44Zm0,88L47.65,76,81.56,57.43l80.35,44Zm88,55.85h0l-80,43.79V133.83l32-17.51V152a8,8,0,0,0,16,0V107.56l32-17.51v85.76Z\"></path>"},"palette":{"regular":"<path d=\"M200.77,53.89A103.27,103.27,0,0,0,128,24h-1.07A104,104,0,0,0,24,128c0,43,26.58,79.06,69.36,94.17A32,32,0,0,0,136,192a16,16,0,0,1,16-16h46.21a31.81,31.81,0,0,0,31.2-24.88,104.43,104.43,0,0,0,2.59-24A103.28,103.28,0,0,0,200.77,53.89Zm13,93.71A15.89,15.89,0,0,1,198.21,160H152a32,32,0,0,0-32,32,16,16,0,0,1-21.31,15.07C62.49,194.3,40,164,40,128a88,88,0,0,1,87.09-88h.9a88.35,88.35,0,0,1,88,87.25A88.86,88.86,0,0,1,213.81,147.6ZM140,76a12,12,0,1,1-12-12A12,12,0,0,1,140,76ZM96,100A12,12,0,1,1,84,88,12,12,0,0,1,96,100Zm0,56a12,12,0,1,1-12-12A12,12,0,0,1,96,156Zm88-56a12,12,0,1,1-12-12A12,12,0,0,1,184,100Z\"></path>","duotone":"<path d=\"M224,127.17a96.48,96.48,0,0,1-2.39,22.18A24,24,0,0,1,198.21,168H152a24,24,0,0,0-24,24,24,24,0,0,1-32,22.61C58.73,201.44,32,169.81,32,128a96,96,0,0,1,95-96C179.84,31.47,223.55,74.35,224,127.17Z\" opacity=\"0.2\"></path><path d=\"M200.77,53.89A103.27,103.27,0,0,0,128,24h-1.07A104,104,0,0,0,24,128c0,43,26.58,79.06,69.36,94.17A32,32,0,0,0,136,192a16,16,0,0,1,16-16h46.21a31.81,31.81,0,0,0,31.2-24.88,104.43,104.43,0,0,0,2.59-24A103.28,103.28,0,0,0,200.77,53.89Zm13,93.71A15.89,15.89,0,0,1,198.21,160H152a32,32,0,0,0-32,32,16,16,0,0,1-21.31,15.07C62.49,194.3,40,164,40,128a88,88,0,0,1,87.09-88h.9a88.35,88.35,0,0,1,88,87.25A88.86,88.86,0,0,1,213.81,147.6ZM140,76a12,12,0,1,1-12-12A12,12,0,0,1,140,76ZM96,100A12,12,0,1,1,84,88,12,12,0,0,1,96,100Zm0,56a12,12,0,1,1-12-12A12,12,0,0,1,96,156Zm88-56a12,12,0,1,1-12-12A12,12,0,0,1,184,100Z\"></path>","bold":"<path d=\"M203.57,51A107.9,107.9,0,0,0,20,128c0,44.72,27.6,82.25,72,97.94A36,36,0,0,0,140,192a12,12,0,0,1,12-12h46.21a35.79,35.79,0,0,0,35.1-28A108.6,108.6,0,0,0,236,127.09,107.23,107.23,0,0,0,203.57,51Zm6.34,95.67a11.91,11.91,0,0,1-11.7,9.3H152a36,36,0,0,0-36,36,12,12,0,0,1-16,11.3c-16.65-5.88-30.65-15.76-40.48-28.56A76,76,0,0,1,44,128a84,84,0,0,1,83.13-84H128a84.35,84.35,0,0,1,84,83.29A84.72,84.72,0,0,1,209.91,146.71ZM144,76a16,16,0,1,1-16-16A16,16,0,0,1,144,76Zm-44,24A16,16,0,1,1,84,84,16,16,0,0,1,100,100Zm0,56a16,16,0,1,1-16-16A16,16,0,0,1,100,156Zm88-56a16,16,0,1,1-16-16A16,16,0,0,1,188,100Z\"></path>","fill":"<path d=\"M200.77,53.89A103.27,103.27,0,0,0,128,24h-1.07A104,104,0,0,0,24,128c0,43,26.58,79.06,69.36,94.17A32,32,0,0,0,136,192a16,16,0,0,1,16-16h46.21a31.81,31.81,0,0,0,31.2-24.88,104.43,104.43,0,0,0,2.59-24A103.28,103.28,0,0,0,200.77,53.89ZM84,168a12,12,0,1,1,12-12A12,12,0,0,1,84,168Zm0-56a12,12,0,1,1,12-12A12,12,0,0,1,84,112Zm44-24a12,12,0,1,1,12-12A12,12,0,0,1,128,88Zm44,24a12,12,0,1,1,12-12A12,12,0,0,1,172,112Z\"></path>"},"pause":{"regular":"<path d=\"M200,32H160a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm0,176H160V48h40ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Zm0,176H56V48H96Z\"></path>","duotone":"<path d=\"M208,48V208a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V48a8,8,0,0,1,8-8h40A8,8,0,0,1,208,48ZM96,40H56a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8H96a8,8,0,0,0,8-8V48A8,8,0,0,0,96,40Z\" opacity=\"0.2\"></path><path d=\"M200,32H160a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm0,176H160V48h40ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Zm0,176H56V48H96Z\"></path>","bold":"<path d=\"M200,28H160a20,20,0,0,0-20,20V208a20,20,0,0,0,20,20h40a20,20,0,0,0,20-20V48A20,20,0,0,0,200,28Zm-4,176H164V52h32ZM96,28H56A20,20,0,0,0,36,48V208a20,20,0,0,0,20,20H96a20,20,0,0,0,20-20V48A20,20,0,0,0,96,28ZM92,204H60V52H92Z\"></path>","fill":"<path d=\"M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z\"></path>"},"pencil-simple":{"regular":"<path d=\"M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM92.69,208H48V163.31l88-88L180.69,120ZM192,108.68,147.31,64l24-24L216,84.68Z\"></path>","duotone":"<path d=\"M221.66,90.34,192,120,136,64l29.66-29.66a8,8,0,0,1,11.31,0L221.66,79A8,8,0,0,1,221.66,90.34Z\" opacity=\"0.2\"></path><path d=\"M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM92.69,208H48V163.31l88-88L180.69,120ZM192,108.68,147.31,64l24-24L216,84.68Z\"></path>","bold":"<path d=\"M230.14,70.54,185.46,25.85a20,20,0,0,0-28.29,0L33.86,149.17A19.85,19.85,0,0,0,28,163.31V208a20,20,0,0,0,20,20H92.69a19.86,19.86,0,0,0,14.14-5.86L230.14,98.82a20,20,0,0,0,0-28.28ZM91,204H52V165l84-84,39,39ZM192,103,153,64l18.34-18.34,39,39Z\"></path>","fill":"<path d=\"M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM192,108.68,147.31,64l24-24L216,84.68Z\"></path>"},"phone":{"regular":"<path d=\"M222.37,158.46l-47.11-21.11-.13-.06a16,16,0,0,0-15.17,1.4,8.12,8.12,0,0,0-.75.56L134.87,160c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16,16,0,0,0,1.32-15.06l0-.12L97.54,33.64a16,16,0,0,0-16.62-9.52A56.26,56.26,0,0,0,32,80c0,79.4,64.6,144,144,144a56.26,56.26,0,0,0,55.88-48.92A16,16,0,0,0,222.37,158.46ZM176,208A128.14,128.14,0,0,1,48,80,40.2,40.2,0,0,1,82.87,40a.61.61,0,0,0,0,.12l21,47L83.2,111.86a6.13,6.13,0,0,0-.57.77,16,16,0,0,0-1,15.7c9.06,18.53,27.73,37.06,46.46,46.11a16,16,0,0,0,15.75-1.14,8.44,8.44,0,0,0,.74-.56L168.89,152l47,21.05h0s.08,0,.11,0A40.21,40.21,0,0,1,176,208Z\"></path>","duotone":"<path d=\"M223.94,174.08A48.33,48.33,0,0,1,176,216,136,136,0,0,1,40,80,48.33,48.33,0,0,1,81.92,32.06a8,8,0,0,1,8.3,4.8l21.13,47.2a8,8,0,0,1-.66,7.53L89.32,117a7.93,7.93,0,0,0-.54,7.81c8.27,16.93,25.77,34.22,42.75,42.41a7.92,7.92,0,0,0,7.83-.59l25-21.3a8,8,0,0,1,7.59-.69l47.16,21.13A8,8,0,0,1,223.94,174.08Z\" opacity=\"0.2\"></path><path d=\"M222.37,158.46l-47.11-21.11-.13-.06a16,16,0,0,0-15.17,1.4,8.12,8.12,0,0,0-.75.56L134.87,160c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16,16,0,0,0,1.32-15.06l0-.12L97.54,33.64a16,16,0,0,0-16.62-9.52A56.26,56.26,0,0,0,32,80c0,79.4,64.6,144,144,144a56.26,56.26,0,0,0,55.88-48.92A16,16,0,0,0,222.37,158.46ZM176,208A128.14,128.14,0,0,1,48,80,40.2,40.2,0,0,1,82.87,40a.61.61,0,0,0,0,.12l21,47L83.2,111.86a6.13,6.13,0,0,0-.57.77,16,16,0,0,0-1,15.7c9.06,18.53,27.73,37.06,46.46,46.11a16,16,0,0,0,15.75-1.14,8.44,8.44,0,0,0,.74-.56L168.89,152l47,21.05h0s.08,0,.11,0A40.21,40.21,0,0,1,176,208Z\"></path>","bold":"<path d=\"M224,154.8l-47.09-21.11-.18-.08a19.94,19.94,0,0,0-19,1.75,13.08,13.08,0,0,0-1.12.84l-22.31,19c-13-7.05-26.43-20.37-33.49-33.21l19.06-22.66a11.76,11.76,0,0,0,.85-1.15,20,20,0,0,0,1.66-18.83,1.42,1.42,0,0,1-.08-.18L101.2,32A20.06,20.06,0,0,0,80.42,20.15,60.27,60.27,0,0,0,28,80c0,81.61,66.39,148,148,148a60.27,60.27,0,0,0,59.85-52.42A20.06,20.06,0,0,0,224,154.8ZM176,204A124.15,124.15,0,0,1,52,80,36.29,36.29,0,0,1,80.48,44.46l18.82,42L80.14,109.28a12,12,0,0,0-.86,1.16A20,20,0,0,0,78,130.08c9.42,19.28,28.83,38.56,48.31,48A20,20,0,0,0,146,176.63a11.63,11.63,0,0,0,1.11-.85l22.43-19.07,42,18.81A36.29,36.29,0,0,1,176,204Z\"></path>","fill":"<path d=\"M231.88,175.08A56.26,56.26,0,0,1,176,224C96.6,224,32,159.4,32,80A56.26,56.26,0,0,1,80.92,24.12a16,16,0,0,1,16.62,9.52l21.12,47.15,0,.12A16,16,0,0,1,117.39,96c-.18.27-.37.52-.57.77L96,121.45c7.49,15.22,23.41,31,38.83,38.51l24.34-20.71a8.12,8.12,0,0,1,.75-.56,16,16,0,0,1,15.17-1.4l.13.06,47.11,21.11A16,16,0,0,1,231.88,175.08Z\"></path>"},"phone-call":{"regular":"<path d=\"M144.27,45.93a8,8,0,0,1,9.8-5.66,86.22,86.22,0,0,1,61.66,61.66,8,8,0,0,1-5.66,9.8A8.23,8.23,0,0,1,208,112a8,8,0,0,1-7.73-5.94,70.35,70.35,0,0,0-50.33-50.33A8,8,0,0,1,144.27,45.93Zm-2.33,41.8c13.79,3.68,22.65,12.54,26.33,26.33A8,8,0,0,0,176,120a8.23,8.23,0,0,0,2.07-.27,8,8,0,0,0,5.66-9.8c-5.12-19.16-18.5-32.54-37.66-37.66a8,8,0,1,0-4.13,15.46Zm81.94,95.35A56.26,56.26,0,0,1,168,232C88.6,232,24,167.4,24,88A56.26,56.26,0,0,1,72.92,32.12a16,16,0,0,1,16.62,9.52l21.12,47.15,0,.12A16,16,0,0,1,109.39,104c-.18.27-.37.52-.57.77L88,129.45c7.49,15.22,23.41,31,38.83,38.51l24.34-20.71a8.12,8.12,0,0,1,.75-.56,16,16,0,0,1,15.17-1.4l.13.06,47.11,21.11A16,16,0,0,1,223.88,183.08Zm-15.88-2s-.07,0-.11,0h0l-47-21.05-24.35,20.71a8.44,8.44,0,0,1-.74.56,16,16,0,0,1-15.75,1.14c-18.73-9.05-37.4-27.58-46.46-46.11a16,16,0,0,1,1-15.7,6.13,6.13,0,0,1,.57-.77L96,95.15l-21-47a.61.61,0,0,1,0-.12A40.2,40.2,0,0,0,40,88,128.14,128.14,0,0,0,168,216,40.21,40.21,0,0,0,208,181.07Z\"></path>","duotone":"<path d=\"M215.94,182.08A48.33,48.33,0,0,1,168,224,136,136,0,0,1,32,88,48.33,48.33,0,0,1,73.92,40.06a8,8,0,0,1,8.3,4.8l21.13,47.2a8,8,0,0,1-.66,7.53L81.32,125a7.93,7.93,0,0,0-.54,7.81c8.27,16.93,25.77,34.22,42.75,42.41a7.92,7.92,0,0,0,7.83-.59l25-21.3a8,8,0,0,1,7.59-.69l47.16,21.13A8,8,0,0,1,215.94,182.08Z\" opacity=\"0.2\"></path><path d=\"M144.27,45.93a8,8,0,0,1,9.8-5.66,86.22,86.22,0,0,1,61.66,61.66,8,8,0,0,1-5.66,9.8A8.23,8.23,0,0,1,208,112a8,8,0,0,1-7.73-5.94,70.35,70.35,0,0,0-50.33-50.33A8,8,0,0,1,144.27,45.93Zm-2.33,41.8c13.79,3.68,22.65,12.54,26.33,26.33A8,8,0,0,0,176,120a8.23,8.23,0,0,0,2.07-.27,8,8,0,0,0,5.66-9.8c-5.12-19.16-18.5-32.54-37.66-37.66a8,8,0,1,0-4.13,15.46Zm81.94,95.35A56.26,56.26,0,0,1,168,232C88.6,232,24,167.4,24,88A56.26,56.26,0,0,1,72.92,32.12a16,16,0,0,1,16.62,9.52l21.12,47.15,0,.12A16,16,0,0,1,109.39,104c-.18.27-.37.52-.57.77L88,129.45c7.49,15.22,23.41,31,38.83,38.51l24.34-20.71a8.12,8.12,0,0,1,.75-.56,16,16,0,0,1,15.17-1.4l.13.06,47.11,21.11A16,16,0,0,1,223.88,183.08Zm-15.88-2s-.07,0-.11,0h0l-47-21.05-24.35,20.71a8.44,8.44,0,0,1-.74.56,16,16,0,0,1-15.75,1.14c-18.73-9.05-37.4-27.58-46.46-46.11a16,16,0,0,1,1-15.7,6.13,6.13,0,0,1,.57-.77L96,95.15l-21-47a.61.61,0,0,1,0-.12A40.2,40.2,0,0,0,40,88,128.14,128.14,0,0,0,168,216,40.21,40.21,0,0,0,208,181.07Z\"></path>","bold":"<path d=\"M140.41,44.9a12,12,0,0,1,14.69-8.49,90.12,90.12,0,0,1,64.49,64.49,12,12,0,1,1-23.18,6.2A66.42,66.42,0,0,0,148.9,59.59,12,12,0,0,1,140.41,44.9Zm87.44,138.68A60.27,60.27,0,0,1,168,236C86.39,236,20,169.61,20,88A60.27,60.27,0,0,1,72.42,28.15,20.05,20.05,0,0,1,93.2,40l21.11,47.13a1.42,1.42,0,0,0,.08.18,20,20,0,0,1-1.66,18.83,10.67,10.67,0,0,1-.85,1.15L92.82,130c7.06,12.84,20.5,26.16,33.49,33.21l22.31-19a13.08,13.08,0,0,1,1.12-.84,19.91,19.91,0,0,1,19-1.74l.18.08L216,162.8A20.06,20.06,0,0,1,227.85,183.58Zm-24.31-.06-42-18.81-22.43,19.07a11.63,11.63,0,0,1-1.11.85A20,20,0,0,1,118.31,186c-19.48-9.4-38.89-28.68-48.31-48a20,20,0,0,1,1.28-19.64,10.75,10.75,0,0,1,.86-1.15L91.3,94.49l-18.82-42A36.29,36.29,0,0,0,44,88,124.15,124.15,0,0,0,168,212,36.29,36.29,0,0,0,203.54,183.52ZM137.63,97.47a32,32,0,0,1,20.9,20.9,12,12,0,0,0,11.44,8.4,12.22,12.22,0,0,0,3.61-.55,12,12,0,0,0,7.84-15,56,56,0,0,0-36.59-36.59,12,12,0,1,0-7.2,22.89Z\"></path>","fill":"<path d=\"M144.27,45.93a8,8,0,0,1,9.8-5.66,86.22,86.22,0,0,1,61.66,61.66,8,8,0,0,1-5.66,9.8A8.23,8.23,0,0,1,208,112a8,8,0,0,1-7.73-5.93,70.35,70.35,0,0,0-50.33-50.34A8,8,0,0,1,144.27,45.93Zm-2.33,41.8c13.79,3.68,22.65,12.55,26.33,26.34A8,8,0,0,0,176,120a8.23,8.23,0,0,0,2.07-.27,8,8,0,0,0,5.66-9.8c-5.12-19.16-18.5-32.54-37.66-37.66a8,8,0,1,0-4.13,15.46Zm72.43,78.73-47.11-21.11-.13-.06a16,16,0,0,0-15.17,1.4,8.12,8.12,0,0,0-.75.56L126.87,168c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16,16,0,0,0,1.32-15.06l0-.12L89.54,41.64a16,16,0,0,0-16.62-9.52A56.26,56.26,0,0,0,24,88c0,79.4,64.6,144,144,144a56.26,56.26,0,0,0,55.88-48.92A16,16,0,0,0,214.37,166.46Z\"></path>"},"planet":{"regular":"<path d=\"M245.11,60.68c-7.65-13.19-27.84-16.16-58.5-8.66A95.93,95.93,0,0,0,32,128a98,98,0,0,0,.78,12.31C5.09,169,5.49,186,10.9,195.32,16,204.16,26.64,208,40.64,208a124.11,124.11,0,0,0,28.79-4A95.93,95.93,0,0,0,224,128a97.08,97.08,0,0,0-.77-12.25c12.5-13,20.82-25.35,23.65-35.92C248.83,72.51,248.24,66.07,245.11,60.68ZM128,48a80.11,80.11,0,0,1,78,62.2c-17.06,16.06-40.15,32.53-62.07,45.13C116.38,171.14,92.48,181,73.42,186.4A79.94,79.94,0,0,1,128,48ZM24.74,187.29c-1.46-2.51-.65-7.24,2.22-13a79.05,79.05,0,0,1,10.29-15.05,96,96,0,0,0,18,31.32C38,193.46,27.24,191.61,24.74,187.29ZM128,208a79.45,79.45,0,0,1-38.56-9.94,370,370,0,0,0,62.43-28.86c21.58-12.39,40.68-25.82,56.07-39.08A80.07,80.07,0,0,1,128,208ZM231.42,75.69c-1.7,6.31-6.19,13.53-12.63,21.13a95.69,95.69,0,0,0-18-31.35c14.21-2.35,27.37-2.17,30.5,3.24C232.19,70.28,232.24,72.63,231.42,75.69Z\"></path>","duotone":"<path d=\"M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z\" opacity=\"0.2\"></path><path d=\"M245.11,60.68c-7.65-13.19-27.84-16.16-58.5-8.66A95.93,95.93,0,0,0,32,128a98,98,0,0,0,.78,12.31C5.09,169,5.49,186,10.9,195.32,16,204.16,26.64,208,40.64,208a124.11,124.11,0,0,0,28.79-4A95.93,95.93,0,0,0,224,128a97.08,97.08,0,0,0-.77-12.25c12.5-13,20.82-25.35,23.65-35.92C248.83,72.51,248.24,66.07,245.11,60.68ZM128,48a80.11,80.11,0,0,1,78,62.2c-17.06,16.06-40.15,32.53-62.07,45.13C116.38,171.14,92.48,181,73.42,186.4A79.94,79.94,0,0,1,128,48ZM24.74,187.29c-1.46-2.51-.65-7.24,2.22-13a79.05,79.05,0,0,1,10.29-15.05,96,96,0,0,0,18,31.32C38,193.46,27.24,191.61,24.74,187.29ZM128,208a79.45,79.45,0,0,1-38.56-9.94,370,370,0,0,0,62.43-28.86c21.58-12.39,40.68-25.82,56.07-39.08A80.07,80.07,0,0,1,128,208ZM231.42,75.69c-1.7,6.31-6.19,13.53-12.63,21.13a95.69,95.69,0,0,0-18-31.35c14.21-2.35,27.37-2.17,30.5,3.24C232.19,70.28,232.24,72.63,231.42,75.69Z\"></path>","bold":"<path d=\"M248.59,58.67c-6.31-10.87-23-21.06-66.16-9.71A95.94,95.94,0,0,0,32,128q0,3.6.26,7.14C.56,166.86,1.1,186.4,7.44,197.33,13.4,207.61,25.3,212,40.68,212c9.79,0,21-1.78,32.95-4.91A95.94,95.94,0,0,0,224,128c0-2.41-.09-4.79-.27-7.16,14.31-14.38,23.86-28.21,27-40C253.55,70.42,251.12,63,248.59,58.67ZM128,56a72.11,72.11,0,0,1,70.19,56C184,124.73,165,138.59,141.92,151.86c-21.74,12.49-43.55,22.36-63.09,28.65A72,72,0,0,1,128,56ZM28.19,185.29c-.61-1.07-.17-8.22,10.67-21.71A95.77,95.77,0,0,0,52.35,187C35.12,189.61,28.85,186.41,28.19,185.29ZM128,200a71.66,71.66,0,0,1-22.56-3.64,394.1,394.1,0,0,0,48.42-23.69A388.11,388.11,0,0,0,198.43,143,72.12,72.12,0,0,1,128,200ZM227.57,74.65c-1.28,4.78-4.81,10.87-10.39,17.8A95.74,95.74,0,0,0,203.68,69c15.83-2.37,23.17,0,24.15,1.71C228,71,228.21,72.28,227.57,74.65Z\"></path>","fill":"<path d=\"M245.11,60.68c-7.65-13.19-27.85-16.16-58.5-8.66A96,96,0,0,0,32.81,140.3C5.09,169,5.49,186,10.9,195.32,16,204.16,26.64,208,40.64,208a124.11,124.11,0,0,0,28.79-4,96,96,0,0,0,153.78-88.25c12.51-13,20.83-25.35,23.66-35.92C248.83,72.51,248.24,66.07,245.11,60.68Zm-13.69,15c-6.11,22.78-48.65,57.31-87.52,79.64-67.81,39-113.62,41.52-119.16,32-1.46-2.51-.65-7.24,2.22-13a80.06,80.06,0,0,1,10.28-15.05,95.53,95.53,0,0,0,6.23,14.18,4,4,0,0,0,4,2.12,122.14,122.14,0,0,0,16.95-3.32c21.23-5.55,46.63-16.48,71.52-30.78s47-30.66,62.45-46.15A122.74,122.74,0,0,0,209.7,82.45a4,4,0,0,0,.17-4.52,96.26,96.26,0,0,0-9.1-12.46c14.21-2.35,27.37-2.17,30.5,3.24C232.19,70.28,232.24,72.63,231.42,75.69Z\"></path>"},"play":{"regular":"<path d=\"M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,39.87V216.13A15.94,15.94,0,0,0,80,232a16.07,16.07,0,0,0,8.36-2.35L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z\"></path>","duotone":"<path d=\"M228.23,134.69,84.15,222.81A8,8,0,0,1,72,216.12V39.88a8,8,0,0,1,12.15-6.69l144.08,88.12A7.82,7.82,0,0,1,228.23,134.69Z\" opacity=\"0.2\"></path><path d=\"M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,39.87V216.13A15.94,15.94,0,0,0,80,232a16.07,16.07,0,0,0,8.36-2.35L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z\"></path>","bold":"<path d=\"M234.49,111.07,90.41,22.94A20,20,0,0,0,60,39.87V216.13a20,20,0,0,0,30.41,16.93l144.08-88.13a19.82,19.82,0,0,0,0-33.86ZM84,208.85V47.15L216.16,128Z\"></path>","fill":"<path d=\"M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z\"></path>"},"plus":{"regular":"<path d=\"M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z\"></path>","duotone":"<path d=\"M216,56V200a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40H200A16,16,0,0,1,216,56Z\" opacity=\"0.2\"></path><path d=\"M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z\"></path>","bold":"<path d=\"M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z\"></path>","fill":"<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM184,136H136v48a8,8,0,0,1-16,0V136H72a8,8,0,0,1,0-16h48V72a8,8,0,0,1,16,0v48h48a8,8,0,0,1,0,16Z\"></path>"},"pulse":{"regular":"<path d=\"M240,128a8,8,0,0,1-8,8H204.94l-37.78,75.58A8,8,0,0,1,160,216h-.4a8,8,0,0,1-7.08-5.14L95.35,60.76,63.28,131.31A8,8,0,0,1,56,136H24a8,8,0,0,1,0-16H50.85L88.72,36.69a8,8,0,0,1,14.76.46l57.51,151,31.85-63.71A8,8,0,0,1,200,120h32A8,8,0,0,1,240,128Z\"></path>","duotone":"<path d=\"M96,40l33.52,88H56Zm104,88H129.52L160,208Z\" opacity=\"0.2\"></path><path d=\"M240,128a8,8,0,0,1-8,8H204.94l-37.78,75.58A8,8,0,0,1,160,216h-.4a8,8,0,0,1-7.08-5.14L95.35,60.76,63.28,131.31A8,8,0,0,1,56,136H24a8,8,0,0,1,0-16H50.85L88.72,36.69a8,8,0,0,1,14.76.46l57.51,151,31.85-63.71A8,8,0,0,1,200,120h32A8,8,0,0,1,240,128Z\"></path>","bold":"<path d=\"M244,128a12,12,0,0,1-12,12H207.42l-36.69,73.37A12,12,0,0,1,160,220h-.6a12,12,0,0,1-10.61-7.72L95,71.15,66.92,133A12,12,0,0,1,56,140H24a12,12,0,0,1,0-24H48.27L85.08,35a12,12,0,0,1,22.13.7l54.28,142.46,27.78-55.56A12,12,0,0,1,200,116h32A12,12,0,0,1,244,128Z\"></path>","fill":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm-8,96H188.64L159,188a8,8,0,0,1-6.95,4h-.46a8,8,0,0,1-6.89-4.84L103,89.92,79,132a8,8,0,0,1-7,4H48a8,8,0,0,1,0-16H67.36L97.05,68a8,8,0,0,1,14.3.82L153,166.08l24-42.05a8,8,0,0,1,6.95-4h24a8,8,0,0,1,0,16Z\"></path>"},"ranking":{"regular":"<path d=\"M112.41,102.53a8,8,0,0,1,5.06-10.12l12-4A8,8,0,0,1,140,96v40a8,8,0,0,1-16,0V107.1l-1.47.49A8,8,0,0,1,112.41,102.53ZM248,208a8,8,0,0,1-8,8H16a8,8,0,0,1,0-16h8V104A16,16,0,0,1,40,88H80V56A16,16,0,0,1,96,40h64a16,16,0,0,1,16,16v72h40a16,16,0,0,1,16,16v56h8A8,8,0,0,1,248,208Zm-72-64v56h40V144ZM96,200h64V56H96Zm-56,0H80V104H40Z\"></path>","duotone":"<path d=\"M40,96H88V208H32V104A8,8,0,0,1,40,96Zm176,40H168v72h56V144A8,8,0,0,0,216,136Z\" opacity=\"0.2\"></path><path d=\"M112.41,102.53a8,8,0,0,1,5.06-10.12l12-4A8,8,0,0,1,140,96v40a8,8,0,0,1-16,0V107.1l-1.47.49A8,8,0,0,1,112.41,102.53ZM248,208a8,8,0,0,1-8,8H16a8,8,0,0,1,0-16h8V104A16,16,0,0,1,40,88H80V56A16,16,0,0,1,96,40h64a16,16,0,0,1,16,16v72h40a16,16,0,0,1,16,16v56h8A8,8,0,0,1,248,208Zm-72-64v56h40V144ZM96,200h64V56H96Zm-56,0H80V104H40Z\"></path>","bold":"<path d=\"M108.62,103.79a12,12,0,0,1,7.59-15.17l12-4A12,12,0,0,1,144,96v40a12,12,0,0,1-24,0V112h0A12,12,0,0,1,108.62,103.79ZM252,208a12,12,0,0,1-12,12H16a12,12,0,0,1,0-24h4V104A20,20,0,0,1,40,84H76V56A20,20,0,0,1,96,36h64a20,20,0,0,1,20,20v68h36a20,20,0,0,1,20,20v52h4A12,12,0,0,1,252,208Zm-72-60v48h32V148Zm-80,48h56V60H100Zm-56,0H76V108H44Z\"></path>","fill":"<path d=\"M240,200h-8V144a16,16,0,0,0-16-16H176V56a16,16,0,0,0-16-16H96A16,16,0,0,0,80,56V88H40a16,16,0,0,0-16,16v96H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM80,200H40V104H80Zm60-64a8,8,0,0,1-16,0V107.1l-1.47.49a8,8,0,0,1-5.06-15.18l12-4A8,8,0,0,1,140,96Zm76,64H176V144h40Z\"></path>"},"receipt":{"regular":"<path d=\"M72,104a8,8,0,0,1,8-8h96a8,8,0,0,1,0,16H80A8,8,0,0,1,72,104Zm8,40h96a8,8,0,0,0,0-16H80a8,8,0,0,0,0,16ZM232,56V208a8,8,0,0,1-11.58,7.15L192,200.94l-28.42,14.21a8,8,0,0,1-7.16,0L128,200.94,99.58,215.15a8,8,0,0,1-7.16,0L64,200.94,35.58,215.15A8,8,0,0,1,24,208V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56Zm-16,0H40V195.06l20.42-10.22a8,8,0,0,1,7.16,0L96,199.06l28.42-14.22a8,8,0,0,1,7.16,0L160,199.06l28.42-14.22a8,8,0,0,1,7.16,0L216,195.06Z\"></path>","duotone":"<path d=\"M224,56V208l-32-16-32,16-32-16L96,208,64,192,32,208V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z\" opacity=\"0.2\"></path><path d=\"M72,104a8,8,0,0,1,8-8h96a8,8,0,0,1,0,16H80A8,8,0,0,1,72,104Zm8,40h96a8,8,0,0,0,0-16H80a8,8,0,0,0,0,16ZM232,56V208a8,8,0,0,1-11.58,7.15L192,200.94l-28.42,14.21a8,8,0,0,1-7.16,0L128,200.94,99.58,215.15a8,8,0,0,1-7.16,0L64,200.94,35.58,215.15A8,8,0,0,1,24,208V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56Zm-16,0H40V195.06l20.42-10.22a8,8,0,0,1,7.16,0L96,199.06l28.42-14.22a8,8,0,0,1,7.16,0L160,199.06l28.42-14.22a8,8,0,0,1,7.16,0L216,195.06Z\"></path>","bold":"<path d=\"M68,100A12,12,0,0,1,80,88h96a12,12,0,0,1,0,24H80A12,12,0,0,1,68,100Zm12,52h96a12,12,0,0,0,0-24H80a12,12,0,0,0,0,24ZM236,56V208a12,12,0,0,1-17.37,10.73L192,205.42l-26.63,13.31a12,12,0,0,1-10.74,0L128,205.42l-26.63,13.31a12,12,0,0,1-10.74,0L64,205.42,37.37,218.73A12,12,0,0,1,20,208V56A20,20,0,0,1,40,36H216A20,20,0,0,1,236,56Zm-24,4H44V188.58l14.63-7.31a12,12,0,0,1,10.74,0L96,194.58l26.63-13.31a12,12,0,0,1,10.74,0L160,194.58l26.63-13.31a12,12,0,0,1,10.74,0L212,188.58Z\"></path>","fill":"<path d=\"M216,40H40A16,16,0,0,0,24,56V208a8,8,0,0,0,11.58,7.15L64,200.94l28.42,14.21a8,8,0,0,0,7.16,0L128,200.94l28.42,14.21a8,8,0,0,0,7.16,0L192,200.94l28.42,14.21A8,8,0,0,0,232,208V56A16,16,0,0,0,216,40ZM176,144H80a8,8,0,0,1,0-16h96a8,8,0,0,1,0,16Zm0-32H80a8,8,0,0,1,0-16h96a8,8,0,0,1,0,16Z\"></path>"},"resize":{"regular":"<path d=\"M136,112H48a8,8,0,0,0-8,8v88a8,8,0,0,0,8,8h88a8,8,0,0,0,8-8V120A8,8,0,0,0,136,112Zm-8,88H56V128h72Zm88-16v16a16,16,0,0,1-16,16H176a8,8,0,0,1,0-16h24V184a8,8,0,0,1,16,0Zm0-72v32a8,8,0,0,1-16,0V112a8,8,0,0,1,16,0Zm0-56V72a8,8,0,0,1-16,0V56H184a8,8,0,0,1,0-16h16A16,16,0,0,1,216,56Zm-64-8a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h32A8,8,0,0,1,152,48ZM40,80V56A16,16,0,0,1,56,40H72a8,8,0,0,1,0,16H56V80a8,8,0,0,1-16,0Z\"></path>","duotone":"<path d=\"M136,120v88H48V120Z\" opacity=\"0.2\"></path><path d=\"M136,112H48a8,8,0,0,0-8,8v88a8,8,0,0,0,8,8h88a8,8,0,0,0,8-8V120A8,8,0,0,0,136,112Zm-8,88H56V128h72Zm88-16v16a16,16,0,0,1-16,16H176a8,8,0,0,1,0-16h24V184a8,8,0,0,1,16,0Zm0-72v32a8,8,0,0,1-16,0V112a8,8,0,0,1,16,0Zm0-56V72a8,8,0,0,1-16,0V56H184a8,8,0,0,1,0-16h16A16,16,0,0,1,216,56Zm-64-8a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h32A8,8,0,0,1,152,48ZM40,80V56A16,16,0,0,1,56,40H72a8,8,0,0,1,0,16H56V80a8,8,0,0,1-16,0Z\"></path>","bold":"<path d=\"M136,108H48a12,12,0,0,0-12,12v88a12,12,0,0,0,12,12h88a12,12,0,0,0,12-12V120A12,12,0,0,0,136,108Zm-12,88H60V132h64Zm96-8v12a20,20,0,0,1-20,20H180a12,12,0,0,1,0-24h16v-8a12,12,0,0,1,24,0Zm0-72v24a12,12,0,0,1-24,0V116a12,12,0,0,1,24,0Zm0-60V72a12,12,0,0,1-24,0V60H184a12,12,0,0,1,0-24h16A20,20,0,0,1,220,56Zm-68-8a12,12,0,0,1-12,12H116a12,12,0,0,1,0-24h24A12,12,0,0,1,152,48ZM36,76V56A20,20,0,0,1,56,36H68a12,12,0,0,1,0,24H60V76a12,12,0,0,1-24,0Z\"></path>","fill":"<path d=\"M144,120v88a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V120a8,8,0,0,1,8-8h88A8,8,0,0,1,144,120Zm64,56a8,8,0,0,0-8,8v16H176a8,8,0,0,0,0,16h24a16,16,0,0,0,16-16V184A8,8,0,0,0,208,176Zm0-72a8,8,0,0,0-8,8v32a8,8,0,0,0,16,0V112A8,8,0,0,0,208,104Zm-8-64H184a8,8,0,0,0,0,16h16V72a8,8,0,0,0,16,0V56A16,16,0,0,0,200,40Zm-56,0H112a8,8,0,0,0,0,16h32a8,8,0,0,0,0-16ZM48,88a8,8,0,0,0,8-8V56H72a8,8,0,0,0,0-16H56A16,16,0,0,0,40,56V80A8,8,0,0,0,48,88Z\"></path>"},"robot":{"regular":"<path d=\"M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48Zm16,144a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V80A16,16,0,0,1,56,64H200a16,16,0,0,1,16,16Zm-52-56H92a28,28,0,0,0,0,56h72a28,28,0,0,0,0-56Zm-24,16v24H116V152ZM80,164a12,12,0,0,1,12-12h8v24H92A12,12,0,0,1,80,164Zm84,12h-8V152h8a12,12,0,0,1,0,24ZM72,108a12,12,0,1,1,12,12A12,12,0,0,1,72,108Zm88,0a12,12,0,1,1,12,12A12,12,0,0,1,160,108Z\"></path>","duotone":"<path d=\"M200,56H56A24,24,0,0,0,32,80V192a24,24,0,0,0,24,24H200a24,24,0,0,0,24-24V80A24,24,0,0,0,200,56ZM164,184H92a20,20,0,0,1,0-40h72a20,20,0,0,1,0,40Z\" opacity=\"0.2\"></path><path d=\"M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48Zm16,144a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V80A16,16,0,0,1,56,64H200a16,16,0,0,1,16,16ZM72,108a12,12,0,1,1,12,12A12,12,0,0,1,72,108Zm88,0a12,12,0,1,1,12,12A12,12,0,0,1,160,108Zm4,28H92a28,28,0,0,0,0,56h72a28,28,0,0,0,0-56Zm-24,16v24H116V152ZM80,164a12,12,0,0,1,12-12h8v24H92A12,12,0,0,1,80,164Zm84,12h-8V152h8a12,12,0,0,1,0,24Z\"></path>","bold":"<path d=\"M72,104a16,16,0,1,1,16,16A16,16,0,0,1,72,104Zm96,16a16,16,0,1,0-16-16A16,16,0,0,0,168,120Zm68-40V192a36,36,0,0,1-36,36H56a36,36,0,0,1-36-36V80A36,36,0,0,1,56,44h60V16a12,12,0,0,1,24,0V44h60A36,36,0,0,1,236,80Zm-24,0a12,12,0,0,0-12-12H56A12,12,0,0,0,44,80V192a12,12,0,0,0,12,12H200a12,12,0,0,0,12-12Zm-12,82a30,30,0,0,1-30,30H86a30,30,0,0,1,0-60h84A30,30,0,0,1,200,162Zm-80-6v12h16V156ZM86,168H96V156H86a6,6,0,0,0,0,12Zm90-6a6,6,0,0,0-6-6H160v12h10A6,6,0,0,0,176,162Z\"></path>","fill":"<path d=\"M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48ZM172,96a12,12,0,1,1-12,12A12,12,0,0,1,172,96ZM96,184H80a16,16,0,0,1,0-32H96ZM84,120a12,12,0,1,1,12-12A12,12,0,0,1,84,120Zm60,64H112V152h32Zm32,0H160V152h16a16,16,0,0,1,0,32Z\"></path>"},"rows":{"regular":"<path d=\"M208,136H48a16,16,0,0,0-16,16v40a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V152A16,16,0,0,0,208,136Zm0,56H48V152H208v40Zm0-144H48A16,16,0,0,0,32,64v40a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V64A16,16,0,0,0,208,48Zm0,56H48V64H208v40Z\"></path>","duotone":"<path d=\"M216,152v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V152a8,8,0,0,1,8-8H208A8,8,0,0,1,216,152Zm-8-96H48a8,8,0,0,0-8,8v40a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V64A8,8,0,0,0,208,56Z\" opacity=\"0.2\"></path><path d=\"M208,136H48a16,16,0,0,0-16,16v40a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V152A16,16,0,0,0,208,136Zm0,56H48V152H208v40Zm0-144H48A16,16,0,0,0,32,64v40a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V64A16,16,0,0,0,208,48Zm0,56H48V64H208v40Z\"></path>","bold":"<path d=\"M208,136H48a20,20,0,0,0-20,20v36a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V156A20,20,0,0,0,208,136Zm-4,52H52V160H204Zm4-144H48A20,20,0,0,0,28,64v36a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V64A20,20,0,0,0,208,44Zm-4,52H52V68H204Z\"></path>","fill":"<path d=\"M224,152v40a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V152a16,16,0,0,1,16-16H208A16,16,0,0,1,224,152ZM208,48H48A16,16,0,0,0,32,64v40a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V64A16,16,0,0,0,208,48Z\"></path>"},"sailboat":{"regular":"<path d=\"M247.21,172.53A8,8,0,0,0,240,168H144V144h72a8,8,0,0,0,5.92-13.38L144,44.91V8a8,8,0,0,0-14.21-5l-104,128A8,8,0,0,0,32,144h96v24H16a8,8,0,0,0-6.25,13l29.6,37a15.93,15.93,0,0,0,12.49,6H204.16a15.93,15.93,0,0,0,12.49-6l29.6-37A8,8,0,0,0,247.21,172.53ZM197.92,128H144V68.69ZM48.81,128,128,30.53V128Zm155.35,80H51.84l-19.2-24H223.36Z\"></path>","duotone":"<path d=\"M240,176l-29.6,37a8,8,0,0,1-6.24,3H51.84a8,8,0,0,1-6.24-3L16,176ZM136,8,32,136H136Z\" opacity=\"0.2\"></path><path d=\"M247.21,172.53A8,8,0,0,0,240,168H144V144h72a8,8,0,0,0,5.92-13.38L144,44.91V8a8,8,0,0,0-14.21-5l-104,128A8,8,0,0,0,32,144h96v24H16a8,8,0,0,0-6.25,13l29.6,37a15.93,15.93,0,0,0,12.49,6H204.16a15.93,15.93,0,0,0,12.49-6l29.6-37A8,8,0,0,0,247.21,172.53ZM197.92,128H144V68.69ZM48.81,128,128,30.53V128Zm155.35,80H51.84l-19.2-24H223.36Z\"></path>","bold":"<path d=\"M250.82,170.8A12,12,0,0,0,240,164H148V148h68a12,12,0,0,0,8.88-20.07L148,43.36V12a12,12,0,0,0-21.19-7.71l-104,124A12,12,0,0,0,32,148h92v16H16a12,12,0,0,0-9.37,19.5l29.6,37A19.9,19.9,0,0,0,51.84,228H204.16a19.9,19.9,0,0,0,15.61-7.51l29.6-37A12,12,0,0,0,250.82,170.8ZM188.87,124H148V79ZM57.73,124,124,45v79Zm144.5,80H53.77L41,188H215Z\"></path>","fill":"<path d=\"M160,140V72.85a4,4,0,0,1,7-2.69l55,60.46a8,8,0,0,1,.43,10.26,8.24,8.24,0,0,1-6.58,3.12H164A4,4,0,0,1,160,140Zm87.21,32.53A8,8,0,0,0,240,168H144V8a8,8,0,0,0-14.21-5l-104,128A8,8,0,0,0,32,144h96v24H16a8,8,0,0,0-6.25,13l29.6,37a15.93,15.93,0,0,0,12.49,6H204.16a15.93,15.93,0,0,0,12.49-6l29.6-37A8,8,0,0,0,247.21,172.53Z\"></path>"},"scroll":{"regular":"<path d=\"M96,104a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H104A8,8,0,0,1,96,104Zm8,40h64a8,8,0,0,0,0-16H104a8,8,0,0,0,0,16Zm128,48a32,32,0,0,1-32,32H88a32,32,0,0,1-32-32V64a16,16,0,0,0-32,0c0,5.74,4.83,9.62,4.88,9.66h0A8,8,0,0,1,24,88a7.89,7.89,0,0,1-4.79-1.61h0C18.05,85.54,8,77.61,8,64A32,32,0,0,1,40,32H176a32,32,0,0,1,32,32V168h8a8,8,0,0,1,4.8,1.6C222,170.46,232,178.39,232,192ZM96.26,173.48A8.07,8.07,0,0,1,104,168h88V64a16,16,0,0,0-16-16H67.69A31.71,31.71,0,0,1,72,64V192a16,16,0,0,0,32,0c0-5.74-4.83-9.62-4.88-9.66A7.82,7.82,0,0,1,96.26,173.48ZM216,192a12.58,12.58,0,0,0-3.23-8h-94a26.92,26.92,0,0,1,1.21,8,31.82,31.82,0,0,1-4.29,16H200A16,16,0,0,0,216,192Z\"></path>","duotone":"<path d=\"M200,176H104s8,6,8,16a24,24,0,0,1-48,0V64A24,24,0,0,0,40,40H176a24,24,0,0,1,24,24Z\" opacity=\"0.2\"></path><path d=\"M96,104a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H104A8,8,0,0,1,96,104Zm8,40h64a8,8,0,0,0,0-16H104a8,8,0,0,0,0,16Zm128,48a32,32,0,0,1-32,32H88a32,32,0,0,1-32-32V64a16,16,0,0,0-32,0c0,5.74,4.83,9.62,4.88,9.66h0A8,8,0,0,1,24,88a7.89,7.89,0,0,1-4.79-1.61h0C18.05,85.54,8,77.61,8,64A32,32,0,0,1,40,32H176a32,32,0,0,1,32,32V168h8a8,8,0,0,1,4.8,1.6C222,170.46,232,178.39,232,192ZM96.26,173.48A8.07,8.07,0,0,1,104,168h88V64a16,16,0,0,0-16-16H67.69A31.71,31.71,0,0,1,72,64V192a16,16,0,0,0,32,0c0-5.74-4.83-9.62-4.88-9.66A7.82,7.82,0,0,1,96.26,173.48ZM216,192a12.58,12.58,0,0,0-3.23-8h-94a26.92,26.92,0,0,1,1.21,8,31.82,31.82,0,0,1-4.29,16H200A16,16,0,0,0,216,192Z\"></path>","bold":"<path d=\"M92,92a12,12,0,0,1,12-12h60a12,12,0,0,1,0,24H104A12,12,0,0,1,92,92Zm12,52h60a12,12,0,0,0,0-24H104a12,12,0,0,0,0,24Zm132,48a36,36,0,0,1-36,36H88a36,36,0,0,1-36-36V64a12,12,0,0,0-24,0c0,3.73,3.35,6.51,3.38,6.54l-.18-.14h0A12,12,0,1,1,16.81,89.59h0C15.49,88.62,4,79.55,4,64A36,36,0,0,1,40,28H176a36,36,0,0,1,36,36V164h4a12,12,0,0,1,7.2,2.4C224.51,167.38,236,176.45,236,192ZM92.62,172.2A12,12,0,0,1,104,164h84V64a12,12,0,0,0-12-12H73.94A35.88,35.88,0,0,1,76,64V192a12,12,0,0,0,24,0c0-3.58-3.17-6.38-3.2-6.4A12,12,0,0,1,92.62,172.2ZM212,192a7.69,7.69,0,0,0-1.24-4h-87a30.32,30.32,0,0,1,.26,4,35.84,35.84,0,0,1-2.06,12H200A12,12,0,0,0,212,192Z\"></path>","fill":"<path d=\"M220.8,169.6A8,8,0,0,0,216,168h-8V64a32,32,0,0,0-32-32H40A32,32,0,0,0,8,64C8,77.61,18.05,85.54,19.2,86.4h0A7.89,7.89,0,0,0,24,88a8,8,0,0,0,4.87-14.33h0C28.83,73.62,24,69.74,24,64a16,16,0,0,1,32,0V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32C232,178.39,222,170.46,220.8,169.6ZM104,96h64a8,8,0,0,1,0,16H104a8,8,0,0,1,0-16Zm-8,40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H104A8,8,0,0,1,96,136Zm104,72H107.71A31.82,31.82,0,0,0,112,192a26.92,26.92,0,0,0-1.21-8h102a12.58,12.58,0,0,1,3.23,8A16,16,0,0,1,200,208Z\"></path>"},"seal-check":{"regular":"<path d=\"M225.86,102.82c-3.77-3.94-7.67-8-9.14-11.57-1.36-3.27-1.44-8.69-1.52-13.94-.15-9.76-.31-20.82-8-28.51s-18.75-7.85-28.51-8c-5.25-.08-10.67-.16-13.94-1.52-3.56-1.47-7.63-5.37-11.57-9.14C146.28,23.51,138.44,16,128,16s-18.27,7.51-25.18,14.14c-3.94,3.77-8,7.67-11.57,9.14C88,40.64,82.56,40.72,77.31,40.8c-9.76.15-20.82.31-28.51,8S41,67.55,40.8,77.31c-.08,5.25-.16,10.67-1.52,13.94-1.47,3.56-5.37,7.63-9.14,11.57C23.51,109.72,16,117.56,16,128s7.51,18.27,14.14,25.18c3.77,3.94,7.67,8,9.14,11.57,1.36,3.27,1.44,8.69,1.52,13.94.15,9.76.31,20.82,8,28.51s18.75,7.85,28.51,8c5.25.08,10.67.16,13.94,1.52,3.56,1.47,7.63,5.37,11.57,9.14C109.72,232.49,117.56,240,128,240s18.27-7.51,25.18-14.14c3.94-3.77,8-7.67,11.57-9.14,3.27-1.36,8.69-1.44,13.94-1.52,9.76-.15,20.82-.31,28.51-8s7.85-18.75,8-28.51c.08-5.25.16-10.67,1.52-13.94,1.47-3.56,5.37-7.63,9.14-11.57C232.49,146.28,240,138.44,240,128S232.49,109.73,225.86,102.82Zm-11.55,39.29c-4.79,5-9.75,10.17-12.38,16.52-2.52,6.1-2.63,13.07-2.73,19.82-.1,7-.21,14.33-3.32,17.43s-10.39,3.22-17.43,3.32c-6.75.1-13.72.21-19.82,2.73-6.35,2.63-11.52,7.59-16.52,12.38S132,224,128,224s-9.15-4.92-14.11-9.69-10.17-9.75-16.52-12.38c-6.1-2.52-13.07-2.63-19.82-2.73-7-.1-14.33-.21-17.43-3.32s-3.22-10.39-3.32-17.43c-.1-6.75-.21-13.72-2.73-19.82-2.63-6.35-7.59-11.52-12.38-16.52S32,132,32,128s4.92-9.15,9.69-14.11,9.75-10.17,12.38-16.52c2.52-6.1,2.63-13.07,2.73-19.82.1-7,.21-14.33,3.32-17.43S70.51,56.9,77.55,56.8c6.75-.1,13.72-.21,19.82-2.73,6.35-2.63,11.52-7.59,16.52-12.38S124,32,128,32s9.15,4.92,14.11,9.69,10.17,9.75,16.52,12.38c6.1,2.52,13.07,2.63,19.82,2.73,7,.1,14.33.21,17.43,3.32s3.22,10.39,3.32,17.43c.1,6.75.21,13.72,2.73,19.82,2.63,6.35,7.59,11.52,12.38,16.52S224,124,224,128,219.08,137.15,214.31,142.11ZM173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34Z\"></path>","duotone":"<path d=\"M232,128c0,12.51-17.82,21.95-22.68,33.69-4.68,11.32,1.42,30.65-7.78,39.85s-28.53,3.1-39.85,7.78C150,214.18,140.5,232,128,232s-22-17.82-33.69-22.68c-11.32-4.68-30.65,1.42-39.85-7.78s-3.1-28.53-7.78-39.85C41.82,150,24,140.5,24,128s17.82-22,22.68-33.69C51.36,83,45.26,63.66,54.46,54.46S83,51.36,94.31,46.68C106.05,41.82,115.5,24,128,24S150,41.82,161.69,46.68c11.32,4.68,30.65-1.42,39.85,7.78s3.1,28.53,7.78,39.85C214.18,106.05,232,115.5,232,128Z\" opacity=\"0.2\"></path><path d=\"M225.86,102.82c-3.77-3.94-7.67-8-9.14-11.57-1.36-3.27-1.44-8.69-1.52-13.94-.15-9.76-.31-20.82-8-28.51s-18.75-7.85-28.51-8c-5.25-.08-10.67-.16-13.94-1.52-3.56-1.47-7.63-5.37-11.57-9.14C146.28,23.51,138.44,16,128,16s-18.27,7.51-25.18,14.14c-3.94,3.77-8,7.67-11.57,9.14C88,40.64,82.56,40.72,77.31,40.8c-9.76.15-20.82.31-28.51,8S41,67.55,40.8,77.31c-.08,5.25-.16,10.67-1.52,13.94-1.47,3.56-5.37,7.63-9.14,11.57C23.51,109.72,16,117.56,16,128s7.51,18.27,14.14,25.18c3.77,3.94,7.67,8,9.14,11.57,1.36,3.27,1.44,8.69,1.52,13.94.15,9.76.31,20.82,8,28.51s18.75,7.85,28.51,8c5.25.08,10.67.16,13.94,1.52,3.56,1.47,7.63,5.37,11.57,9.14C109.72,232.49,117.56,240,128,240s18.27-7.51,25.18-14.14c3.94-3.77,8-7.67,11.57-9.14,3.27-1.36,8.69-1.44,13.94-1.52,9.76-.15,20.82-.31,28.51-8s7.85-18.75,8-28.51c.08-5.25.16-10.67,1.52-13.94,1.47-3.56,5.37-7.63,9.14-11.57C232.49,146.28,240,138.44,240,128S232.49,109.73,225.86,102.82Zm-11.55,39.29c-4.79,5-9.75,10.17-12.38,16.52-2.52,6.1-2.63,13.07-2.73,19.82-.1,7-.21,14.33-3.32,17.43s-10.39,3.22-17.43,3.32c-6.75.1-13.72.21-19.82,2.73-6.35,2.63-11.52,7.59-16.52,12.38S132,224,128,224s-9.15-4.92-14.11-9.69-10.17-9.75-16.52-12.38c-6.1-2.52-13.07-2.63-19.82-2.73-7-.1-14.33-.21-17.43-3.32s-3.22-10.39-3.32-17.43c-.1-6.75-.21-13.72-2.73-19.82-2.63-6.35-7.59-11.52-12.38-16.52S32,132,32,128s4.92-9.15,9.69-14.11,9.75-10.17,12.38-16.52c2.52-6.1,2.63-13.07,2.73-19.82.1-7,.21-14.33,3.32-17.43S70.51,56.9,77.55,56.8c6.75-.1,13.72-.21,19.82-2.73,6.35-2.63,11.52-7.59,16.52-12.38S124,32,128,32s9.15,4.92,14.11,9.69,10.17,9.75,16.52,12.38c6.1,2.52,13.07,2.63,19.82,2.73,7,.1,14.33.21,17.43,3.32s3.22,10.39,3.32,17.43c.1,6.75.21,13.72,2.73,19.82,2.63,6.35,7.59,11.52,12.38,16.52S224,124,224,128,219.08,137.15,214.31,142.11ZM173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34Z\"></path>","bold":"<path d=\"M228.75,100.05c-3.52-3.67-7.15-7.46-8.34-10.33-1.06-2.56-1.14-7.83-1.21-12.47-.15-10-.34-22.44-9.18-31.27s-21.27-9-31.27-9.18c-4.64-.07-9.91-.15-12.47-1.21-2.87-1.19-6.66-4.82-10.33-8.34C148.87,20.46,140.05,12,128,12s-20.87,8.46-27.95,15.25c-3.67,3.52-7.46,7.15-10.33,8.34-2.56,1.06-7.83,1.14-12.47,1.21C67.25,37,54.81,37.14,46,46S37,67.25,36.8,77.25c-.07,4.64-.15,9.91-1.21,12.47-1.19,2.87-4.82,6.66-8.34,10.33C20.46,107.13,12,116,12,128S20.46,148.87,27.25,156c3.52,3.67,7.15,7.46,8.34,10.33,1.06,2.56,1.14,7.83,1.21,12.47.15,10,.34,22.44,9.18,31.27s21.27,9,31.27,9.18c4.64.07,9.91.15,12.47,1.21,2.87,1.19,6.66,4.82,10.33,8.34C107.13,235.54,116,244,128,244s20.87-8.46,27.95-15.25c3.67-3.52,7.46-7.15,10.33-8.34,2.56-1.06,7.83-1.14,12.47-1.21,10-.15,22.44-.34,31.27-9.18s9-21.27,9.18-31.27c.07-4.64.15-9.91,1.21-12.47,1.19-2.87,4.82-6.66,8.34-10.33C235.54,148.87,244,140.05,244,128S235.54,107.13,228.75,100.05Zm-17.32,39.29c-4.82,5-10.28,10.72-13.19,17.76-2.82,6.8-2.93,14.16-3,21.29-.08,5.36-.19,12.71-2.15,14.66s-9.3,2.07-14.66,2.15c-7.13.11-14.49.22-21.29,3-7,2.91-12.73,8.37-17.76,13.19C135.78,214.84,130.4,220,128,220s-7.78-5.16-11.34-8.57c-5-4.82-10.72-10.28-17.76-13.19-6.8-2.82-14.16-2.93-21.29-3-5.36-.08-12.71-.19-14.66-2.15s-2.07-9.3-2.15-14.66c-.11-7.13-.22-14.49-3-21.29-2.91-7-8.37-12.73-13.19-17.76C41.16,135.78,36,130.4,36,128s5.16-7.78,8.57-11.34c4.82-5,10.28-10.72,13.19-17.76,2.82-6.8,2.93-14.16,3-21.29C60.88,72.25,61,64.9,63,63s9.3-2.07,14.66-2.15c7.13-.11,14.49-.22,21.29-3,7-2.91,12.73-8.37,17.76-13.19C120.22,41.16,125.6,36,128,36s7.78,5.16,11.34,8.57c5,4.82,10.72,10.28,17.76,13.19,6.8,2.82,14.16,2.93,21.29,3,5.36.08,12.71.19,14.66,2.15s2.07,9.3,2.15,14.66c.11,7.13.22,14.49,3,21.29,2.91,7,8.37,12.73,13.19,17.76,3.41,3.56,8.57,8.94,8.57,11.34S214.84,135.78,211.43,139.34ZM176.49,95.51a12,12,0,0,1,0,17l-56,56a12,12,0,0,1-17,0l-24-24a12,12,0,1,1,17-17L112,143l47.51-47.52A12,12,0,0,1,176.49,95.51Z\"></path>","fill":"<path d=\"M225.86,102.82c-3.77-3.94-7.67-8-9.14-11.57-1.36-3.27-1.44-8.69-1.52-13.94-.15-9.76-.31-20.82-8-28.51s-18.75-7.85-28.51-8c-5.25-.08-10.67-.16-13.94-1.52-3.56-1.47-7.63-5.37-11.57-9.14C146.28,23.51,138.44,16,128,16s-18.27,7.51-25.18,14.14c-3.94,3.77-8,7.67-11.57,9.14C88,40.64,82.56,40.72,77.31,40.8c-9.76.15-20.82.31-28.51,8S41,67.55,40.8,77.31c-.08,5.25-.16,10.67-1.52,13.94-1.47,3.56-5.37,7.63-9.14,11.57C23.51,109.72,16,117.56,16,128s7.51,18.27,14.14,25.18c3.77,3.94,7.67,8,9.14,11.57,1.36,3.27,1.44,8.69,1.52,13.94.15,9.76.31,20.82,8,28.51s18.75,7.85,28.51,8c5.25.08,10.67.16,13.94,1.52,3.56,1.47,7.63,5.37,11.57,9.14C109.72,232.49,117.56,240,128,240s18.27-7.51,25.18-14.14c3.94-3.77,8-7.67,11.57-9.14,3.27-1.36,8.69-1.44,13.94-1.52,9.76-.15,20.82-.31,28.51-8s7.85-18.75,8-28.51c.08-5.25.16-10.67,1.52-13.94,1.47-3.56,5.37-7.63,9.14-11.57C232.49,146.28,240,138.44,240,128S232.49,109.73,225.86,102.82Zm-52.2,6.84-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z\"></path>"},"shapes":{"regular":"<path d=\"M71.59,61.47a8,8,0,0,0-15.18,0l-40,120A8,8,0,0,0,24,192h80a8,8,0,0,0,7.59-10.53ZM35.1,176,64,89.3,92.9,176ZM208,76a52,52,0,1,0-52,52A52.06,52.06,0,0,0,208,76Zm-88,0a36,36,0,1,1,36,36A36,36,0,0,1,120,76Zm104,68H136a8,8,0,0,0-8,8v56a8,8,0,0,0,8,8h88a8,8,0,0,0,8-8V152A8,8,0,0,0,224,144Zm-8,56H144V160h72Z\"></path>","duotone":"<path d=\"M64,64l40,120H24ZM200,76a44,44,0,1,0-44,44A44,44,0,0,0,200,76Zm-64,76v56h88V152Z\" opacity=\"0.2\"></path><path d=\"M224,144H136a8,8,0,0,0-8,8v56a8,8,0,0,0,8,8h88a8,8,0,0,0,8-8V152A8,8,0,0,0,224,144Zm-8,56H144V160h72ZM71.59,61.47a8,8,0,0,0-15.18,0l-40,120A8,8,0,0,0,24,192h80a8,8,0,0,0,7.59-10.53ZM35.1,176,64,89.3,92.9,176ZM208,76a52,52,0,1,0-52,52A52.06,52.06,0,0,0,208,76Zm-88,0a36,36,0,1,1,36,36A36,36,0,0,1,120,76Z\"></path>","bold":"<path d=\"M71.49,60.55a12,12,0,0,0-23,0l-36,120A12,12,0,0,0,24,196H96a12,12,0,0,0,11.49-15.45ZM40.13,172,60,105.76,79.87,172ZM212,74a54,54,0,1,0-54,54A54.06,54.06,0,0,0,212,74Zm-84,0a30,30,0,1,1,30,30A30,30,0,0,1,128,74Zm96,70H136a12,12,0,0,0-12,12v52a12,12,0,0,0,12,12h88a12,12,0,0,0,12-12V156A12,12,0,0,0,224,144Zm-12,52H148V168h64Z\"></path>","fill":"<path d=\"M111.59,181.47A8,8,0,0,1,104,192H24a8,8,0,0,1-7.59-10.53l40-120a8,8,0,0,1,15.18,0ZM208,76a52,52,0,1,0-52,52A52.06,52.06,0,0,0,208,76Zm16,68H136a8,8,0,0,0-8,8v56a8,8,0,0,0,8,8h88a8,8,0,0,0,8-8V152A8,8,0,0,0,224,144Z\"></path>"},"shopping-bag":{"regular":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM176,88a48,48,0,0,1-96,0,8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0Z\"></path>","duotone":"<path d=\"M224,56V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z\" opacity=\"0.2\"></path><path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM176,88a48,48,0,0,1-96,0,8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0Z\"></path>","bold":"<path d=\"M216,36H40A20,20,0,0,0,20,56V200a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V56A20,20,0,0,0,216,36Zm-4,160H44V60H212ZM76,88a12,12,0,0,1,24,0,28,28,0,0,0,56,0,12,12,0,0,1,24,0A52,52,0,0,1,76,88Z\"></path>","fill":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm-88,96A48.05,48.05,0,0,1,80,88a8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0A48.05,48.05,0,0,1,128,136Z\"></path>"},"sidebar":{"regular":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM40,152H56a8,8,0,0,0,0-16H40V120H56a8,8,0,0,0,0-16H40V88H56a8,8,0,0,0,0-16H40V56H80V200H40Zm176,48H96V56H216V200Z\"></path>","duotone":"<path d=\"M88,48V208H40a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8Z\" opacity=\"0.2\"></path><path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM40,152H56a8,8,0,0,0,0-16H40V120H56a8,8,0,0,0,0-16H40V88H56a8,8,0,0,0,0-16H40V56H80V200H40Zm176,48H96V56H216V200Z\"></path>","bold":"<path d=\"M216,36H40A20,20,0,0,0,20,56V200a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V56A20,20,0,0,0,216,36ZM44,104H72v20H44ZM72,60V80H44V60ZM44,148H72v48H44Zm168,48H96V60H212Z\"></path>","fill":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM64,152H48a8,8,0,0,1,0-16H64a8,8,0,0,1,0,16Zm0-32H48a8,8,0,0,1,0-16H64a8,8,0,0,1,0,16Zm0-32H48a8,8,0,0,1,0-16H64a8,8,0,0,1,0,16ZM216,200H88V56H216V200Z\"></path>"},"sign-in":{"regular":"<path d=\"M141.66,133.66l-40,40a8,8,0,0,1-11.32-11.32L116.69,136H24a8,8,0,0,1,0-16h92.69L90.34,93.66a8,8,0,0,1,11.32-11.32l40,40A8,8,0,0,1,141.66,133.66ZM200,32H136a8,8,0,0,0,0,16h56V208H136a8,8,0,0,0,0,16h64a8,8,0,0,0,8-8V40A8,8,0,0,0,200,32Z\"></path>","duotone":"<path d=\"M200,40V216H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40Z\" opacity=\"0.2\"></path><path d=\"M141.66,133.66l-40,40a8,8,0,0,1-11.32-11.32L116.69,136H24a8,8,0,0,1,0-16h92.69L90.34,93.66a8,8,0,0,1,11.32-11.32l40,40A8,8,0,0,1,141.66,133.66ZM200,32H136a8,8,0,0,0,0,16h56V208H136a8,8,0,0,0,0,16h64a8,8,0,0,0,8-8V40A8,8,0,0,0,200,32Z\"></path>","bold":"<path d=\"M144.49,136.49l-40,40a12,12,0,0,1-17-17L107,140H24a12,12,0,0,1,0-24h83L87.51,96.49a12,12,0,0,1,17-17l40,40A12,12,0,0,1,144.49,136.49ZM200,28H136a12,12,0,0,0,0,24h52V204H136a12,12,0,0,0,0,24h64a12,12,0,0,0,12-12V40A12,12,0,0,0,200,28Z\"></path>","fill":"<path d=\"M141.66,133.66l-40,40A8,8,0,0,1,88,168V136H24a8,8,0,0,1,0-16H88V88a8,8,0,0,1,13.66-5.66l40,40A8,8,0,0,1,141.66,133.66ZM200,32H136a8,8,0,0,0,0,16h56V208H136a8,8,0,0,0,0,16h64a8,8,0,0,0,8-8V40A8,8,0,0,0,200,32Z\"></path>"},"sign-out":{"regular":"<path d=\"M120,216a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H56V208h56A8,8,0,0,1,120,216Zm109.66-93.66-40-40a8,8,0,0,0-11.32,11.32L204.69,120H112a8,8,0,0,0,0,16h92.69l-26.35,26.34a8,8,0,0,0,11.32,11.32l40-40A8,8,0,0,0,229.66,122.34Z\"></path>","duotone":"<path d=\"M224,56V200a16,16,0,0,1-16,16H48V40H208A16,16,0,0,1,224,56Z\" opacity=\"0.2\"></path><path d=\"M120,216a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H56V208h56A8,8,0,0,1,120,216Zm109.66-93.66-40-40a8,8,0,0,0-11.32,11.32L204.69,120H112a8,8,0,0,0,0,16h92.69l-26.35,26.34a8,8,0,0,0,11.32,11.32l40-40A8,8,0,0,0,229.66,122.34Z\"></path>","bold":"<path d=\"M124,216a12,12,0,0,1-12,12H48a12,12,0,0,1-12-12V40A12,12,0,0,1,48,28h64a12,12,0,0,1,0,24H60V204h52A12,12,0,0,1,124,216Zm108.49-96.49-40-40a12,12,0,0,0-17,17L195,116H112a12,12,0,0,0,0,24h83l-19.52,19.51a12,12,0,0,0,17,17l40-40A12,12,0,0,0,232.49,119.51Z\"></path>","fill":"<path d=\"M120,216a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H56V208h56A8,8,0,0,1,120,216Zm109.66-93.66-40-40A8,8,0,0,0,176,88v32H112a8,8,0,0,0,0,16h64v32a8,8,0,0,0,13.66,5.66l40-40A8,8,0,0,0,229.66,122.34Z\"></path>"},"signature":{"regular":"<path d=\"M232,168H63.86c2.66-5.24,5.33-10.63,8-16.11,15,1.65,32.58-8.78,52.66-31.14,5,13.46,14.45,30.93,30.58,31.25,9.06.18,18.11-5.2,27.42-16.37C189.31,143.75,203.3,152,232,152a8,8,0,0,0,0-16c-30.43,0-39.43-10.45-40-16.11a7.67,7.67,0,0,0-5.46-7.75,8.14,8.14,0,0,0-9.25,3.49c-12.07,18.54-19.38,20.43-21.92,20.37-8.26-.16-16.66-19.52-19.54-33.42a8,8,0,0,0-14.09-3.37C101.54,124.55,88,133.08,79.57,135.29,88.06,116.42,94.4,99.85,98.46,85.9c6.82-23.44,7.32-39.83,1.51-50.1-3-5.38-9.34-11.8-22.06-11.8C61.85,24,49.18,39.18,43.14,65.65c-3.59,15.71-4.18,33.21-1.62,48s7.87,25.55,15.59,31.94c-3.73,7.72-7.53,15.26-11.23,22.41H24a8,8,0,0,0,0,16H37.41c-11.32,21-20.12,35.64-20.26,35.88a8,8,0,1,0,13.71,8.24c.15-.26,11.27-18.79,24.7-44.12H232a8,8,0,0,0,0-16ZM58.74,69.21C62.72,51.74,70.43,40,77.91,40c5.33,0,7.1,1.86,8.13,3.67,3,5.33,6.52,24.19-21.66,86.39C56.12,118.78,53.31,93,58.74,69.21Z\"></path>","duotone":"<path d=\"M67.41,142.56C35.71,129.52,45.41,32.07,78,32,111.82,32.05,92,90.26,67.41,142.56Z\" opacity=\"0.2\"></path><path d=\"M232,168H63.86c2.66-5.24,5.33-10.63,8-16.11,14.94,1.65,32.58-8.78,52.66-31.14,5,13.46,14.45,30.93,30.58,31.25,9.09.18,18.11-5.2,27.42-16.37C189.31,143.75,203.3,152,232,152a8,8,0,0,0,0-16c-30.43,0-39.43-10.45-40-16.11a7.67,7.67,0,0,0-5.46-7.75,8.14,8.14,0,0,0-9.25,3.49C165.23,134.17,158,136.06,155.38,136c-8.26-.16-16.66-19.52-19.54-33.42a8,8,0,0,0-14.09-3.37C101.54,124.55,88,133.08,79.57,135.29,88.06,116.42,94.4,99.85,98.46,85.9c6.82-23.44,7.32-39.83,1.51-50.1-3-5.38-9.34-11.8-22.06-11.8C61.85,24,49.18,39.18,43.14,65.65c-3.59,15.71-4.18,33.21-1.62,48s7.87,25.55,15.59,31.94c-3.73,7.72-7.53,15.26-11.23,22.41H24a8,8,0,0,0,0,16H37.41c-11.32,21-20.12,35.64-20.26,35.88a8,8,0,1,0,13.71,8.24c.15-.26,11.27-18.79,24.7-44.12H232a8,8,0,0,0,0-16ZM58.74,69.21C62.72,51.74,70.43,40,77.91,40c5.33,0,7.1,1.86,8.13,3.67,3,5.33,6.52,24.19-21.66,86.39C56.12,118.78,53.31,93,58.74,69.21Z\"></path>","bold":"<path d=\"M232,164H70.38c2.2-4.42,4.41-8.94,6.59-13.52l.79-1.66c13.52-1.65,28.69-11.3,45.38-28.87,5.31,12,14,24.73,27.59,27.29,5.26,1,13.51.79,22.93-5.82a57.86,57.86,0,0,0,9-7.91C190.9,141.2,205.68,148,232,148a12,12,0,0,0,0-24c-31,0-35.42-10.49-36-12.38.49-5.37-2.75-9.76-7.88-11.63s-11.17.78-14.22,5.46c-10,15.32-16.62,18.62-18.75,18.21-4.88-.91-12.39-15.54-15.44-30.09a12,12,0,0,0-21.13-5c-10.3,12.92-19.16,21.79-26.47,27.56,21.19-52.94,17-72.22,11.37-82.25C98.48,24.91,89.41,20,78,20,59.92,20,45.36,36.55,39,64.26c-3.45,15.1-4,31.81-1.46,45.85,2.65,14.71,8.36,25.7,16.68,32.23C50.69,149.78,47,157.06,43.47,164H24a12,12,0,0,0,0,24h6.7c-9.7,17.67-16.85,29.6-17,29.81a12,12,0,1,0,20.56,12.38C34.91,229.15,45.23,212,58,188H232a12,12,0,0,0,0-24ZM62.43,69.6C65.77,55,72.45,44,78,44c3.71,0,4.29,1,4.64,1.64,1.43,2.53,6.55,17.07-17.44,72.78a44.64,44.64,0,0,1-4-12.56C59.23,94.89,59.68,81.67,62.43,69.6Z\"></path>","fill":"<path d=\"M80.3,120.26A58.29,58.29,0,0,1,81,97.07C83.32,87,87.89,80,92.1,80c2.57,0,2.94.67,3.12,1,.88,1.61,4,10.93-12.63,46.52A28.87,28.87,0,0,1,80.3,120.26ZM232,56V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM84,160c2-3.59,3.94-7.32,5.9-11.14,10.34-.32,22.21-7.57,35.47-21.68,5,9.69,11.38,15.25,18.87,16.55,8,1.38,16-2.38,23.94-11.2,6,5.53,16.15,11.47,31.8,11.47a8,8,0,0,0,0-16c-17.91,0-24.3-10.88-24.84-11.86a7.83,7.83,0,0,0-6.54-4.51,8,8,0,0,0-7.25,3.6c-6.78,10-11.87,13.16-14.39,12.73-4-.69-9.15-10-11.23-18a8,8,0,0,0-14-3c-8.88,10.94-16.3,17.79-22.13,21.66,15.8-35.65,13.27-48.59,9.6-55.3C107.35,69.84,102.59,64,92.1,64,79.66,64,69.68,75,65.41,93.46a75,75,0,0,0-.83,29.81c1.7,8.9,5.17,15.73,10.16,20.12-3,5.81-6.09,11.43-9,16.61H56a8,8,0,0,0,0,16h.44c-4.26,7.12-7.11,11.59-7.18,11.69a8,8,0,0,0,13.48,8.62c.36-.55,5.47-8.57,12.29-20.31H200a8,8,0,0,0,0-16Z\"></path>"},"sliders-horizontal":{"regular":"<path d=\"M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Zm64-24A16,16,0,1,1,88,80,16,16,0,0,1,104,64ZM216,168H199a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16h97a32,32,0,0,0,62,0h17a8,8,0,0,0,0-16Zm-48,24a16,16,0,1,1,16-16A16,16,0,0,1,168,192Z\"></path>","duotone":"<path d=\"M128,80a24,24,0,1,1-24-24A24,24,0,0,1,128,80Zm40,72a24,24,0,1,0,24,24A24,24,0,0,0,168,152Z\" opacity=\"0.2\"></path><path d=\"M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Zm64-24A16,16,0,1,1,88,80,16,16,0,0,1,104,64ZM216,168H199a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16h97a32,32,0,0,0,62,0h17a8,8,0,0,0,0-16Zm-48,24a16,16,0,1,1,16-16A16,16,0,0,1,168,192Z\"></path>","bold":"<path d=\"M40,92H70.06a36,36,0,0,0,67.88,0H216a12,12,0,0,0,0-24H137.94a36,36,0,0,0-67.88,0H40a12,12,0,0,0,0,24Zm64-24A12,12,0,1,1,92,80,12,12,0,0,1,104,68Zm112,96H201.94a36,36,0,0,0-67.88,0H40a12,12,0,0,0,0,24h94.06a36,36,0,0,0,67.88,0H216a12,12,0,0,0,0-24Zm-48,24a12,12,0,1,1,12-12A12,12,0,0,1,168,188Z\"></path>","fill":"<path d=\"M32,80a8,8,0,0,1,8-8H77.17a28,28,0,0,1,53.66,0H216a8,8,0,0,1,0,16H130.83a28,28,0,0,1-53.66,0H40A8,8,0,0,1,32,80Zm184,88H194.83a28,28,0,0,0-53.66,0H40a8,8,0,0,0,0,16H141.17a28,28,0,0,0,53.66,0H216a8,8,0,0,0,0-16Z\"></path>"},"squares-four":{"regular":"<path d=\"M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z\"></path>","duotone":"<path d=\"M112,56v48a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8h48A8,8,0,0,1,112,56Zm88-8H152a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V56A8,8,0,0,0,200,48Zm-96,96H56a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V152A8,8,0,0,0,104,144Zm96,0H152a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V152A8,8,0,0,0,200,144Z\" opacity=\"0.2\"></path><path d=\"M200,136H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48ZM104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Z\"></path>","bold":"<path d=\"M100,36H56A20,20,0,0,0,36,56v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V56A20,20,0,0,0,100,36ZM96,96H60V60H96ZM200,36H156a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V56A20,20,0,0,0,200,36Zm-4,60H160V60h36Zm-96,40H56a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V156A20,20,0,0,0,100,136Zm-4,60H60V160H96Zm104-60H156a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V156A20,20,0,0,0,200,136Zm-4,60H160V160h36Z\"></path>","fill":"<path d=\"M120,56v48a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40h48A16,16,0,0,1,120,56Zm80-16H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm-96,96H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm96,0H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Z\"></path>"},"stack":{"regular":"<path d=\"M230.91,172A8,8,0,0,1,228,182.91l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,36,169.09l92,53.65,92-53.65A8,8,0,0,1,230.91,172ZM220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26Z\"></path>","duotone":"<path d=\"M224,80l-96,56L32,80l96-56Z\" opacity=\"0.2\"></path><path d=\"M230.91,172A8,8,0,0,1,228,182.91l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,36,169.09l92,53.65,92-53.65A8,8,0,0,1,230.91,172ZM220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26Z\"></path>","bold":"<path d=\"M234.36,170A12,12,0,0,1,230,186.37l-96,56a12,12,0,0,1-12.1,0l-96-56a12,12,0,0,1,12.09-20.74l90,52.48L218,165.63A12,12,0,0,1,234.36,170ZM218,117.63,128,170.11,38.05,117.63A12,12,0,0,0,26,138.37l96,56a12,12,0,0,0,12.1,0l96-56A12,12,0,0,0,218,117.63ZM20,80a12,12,0,0,1,6-10.37l96-56a12.06,12.06,0,0,1,12.1,0l96,56a12,12,0,0,1,0,20.74l-96,56a12,12,0,0,1-12.1,0l-96-56A12,12,0,0,1,20,80Zm35.82,0L128,122.11,200.18,80,128,37.89Z\"></path>","fill":"<path d=\"M220,169.09l-92,53.65L36,169.09A8,8,0,0,0,28,182.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,169.09Z\"></path><path d=\"M220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09Z\"></path><path d=\"M28,86.91l96,56a8,8,0,0,0,8.06,0l96-56a8,8,0,0,0,0-13.82l-96-56a8,8,0,0,0-8.06,0l-96,56a8,8,0,0,0,0,13.82Z\"></path>"},"stack-plus":{"regular":"<path d=\"M230.91,124A8,8,0,0,1,228,134.91l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,36,121.09l92,53.65,92-53.65A8,8,0,0,1,230.91,124ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26ZM232,192H216V176a8,8,0,0,0-16,0v16H184a8,8,0,0,0,0,16h16v16a8,8,0,0,0,16,0V208h16a8,8,0,0,0,0-16Zm-92,23.76-12,7L36,169.09A8,8,0,0,0,28,182.91l96,56a8,8,0,0,0,8.06,0l16-9.33A8,8,0,1,0,140,215.76Z\"></path>","duotone":"<path d=\"M224,80l-96,56L32,80l96-56Z\" opacity=\"0.2\"></path><path d=\"M240,200a8,8,0,0,1-8,8H216v16a8,8,0,0,1-16,0V208H184a8,8,0,0,1,0-16h16V176a8,8,0,0,1,16,0v16h16A8,8,0,0,1,240,200Zm-20-78.91-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26ZM140,215.76l-12,7L36,169.09A8,8,0,0,0,28,182.91l96,56a8,8,0,0,0,8.06,0l16-9.33A8,8,0,1,0,140,215.76Z\"></path>","bold":"<path d=\"M240,200a12,12,0,0,1-12,12h-8v8a12,12,0,0,1-24,0v-8h-8a12,12,0,0,1,0-24h8v-8a12,12,0,0,1,24,0v8h8A12,12,0,0,1,240,200ZM218,117.63,128,170.11,38.05,117.63A12,12,0,0,0,26,138.37l96,56a12,12,0,0,0,12.1,0l96-56A12,12,0,1,0,218,117.63ZM20,80a12,12,0,0,1,6-10.37l96-56a12.06,12.06,0,0,1,12.1,0l96,56a12,12,0,0,1,0,20.74l-96,56a12,12,0,0,1-12.1,0l-96-56A12,12,0,0,1,20,80Zm35.82,0L128,122.11,200.18,80,128,37.89ZM138,212.3,128,218.11,38.05,165.63A12,12,0,0,0,26,186.37l96,56a12,12,0,0,0,12.1,0l16-9.34A12,12,0,1,0,138,212.3Z\"></path>","fill":"<path d=\"M24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm196,41.09-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM232,192H216V176a8,8,0,0,0-16,0v16H184a8,8,0,0,0,0,16h16v16a8,8,0,0,0,16,0V208h16a8,8,0,0,0,0-16Zm-92,23.76-12,7L36,169.09A8,8,0,0,0,28,182.91l96,56a8,8,0,0,0,8.06,0l16-9.33A8,8,0,1,0,140,215.76Z\"></path>"},"stamp":{"regular":"<path d=\"M224,224a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,224Zm0-80v40a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V144a16,16,0,0,1,16-16h56.43L88.72,54.71A32,32,0,0,1,120,16h16a32,32,0,0,1,31.29,38.71L151.57,128H208A16,16,0,0,1,224,144ZM120.79,128h14.42l16.43-76.65A16,16,0,0,0,136,32H120a16,16,0,0,0-15.65,19.35ZM208,184V144H48v40H208Z\"></path>","duotone":"<path d=\"M159.46,53l-17.78,83H114.32L96.54,53A24,24,0,0,1,120,24h16A24,24,0,0,1,159.46,53Z\" opacity=\"0.2\"></path><path d=\"M224,224a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,224Zm0-80v40a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V144a16,16,0,0,1,16-16h56.43L88.72,54.71A32,32,0,0,1,120,16h16a32,32,0,0,1,31.29,38.71L151.57,128H208A16,16,0,0,1,224,144ZM120.79,128h14.42l16.43-76.65A16,16,0,0,0,136,32H120a16,16,0,0,0-15.65,19.35ZM208,184V144H48v40H208Z\"></path>","bold":"<path d=\"M228,224a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,224Zm0-80v32a20,20,0,0,1-20,20H48a20,20,0,0,1-20-20V144a20,20,0,0,1,20-20H96L83.55,54.33A36,36,0,0,1,119,12h18a36,36,0,0,1,35.44,42.33L160,124h48A20,20,0,0,1,228,144ZM107.17,50.11,120.37,124h15.26l13.2-73.89A12,12,0,0,0,137,36H119a12,12,0,0,0-11.82,14.11ZM204,148H52v24H204Z\"></path>","fill":"<path d=\"M224,224a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,224Zm-16-96H151.57l15.71-73.29A32,32,0,0,0,136,16H120A32,32,0,0,0,88.72,54.71L104.43,128H48a16,16,0,0,0-16,16v40a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V144A16,16,0,0,0,208,128Z\"></path>"},"storefront":{"regular":"<path d=\"M232,96a7.89,7.89,0,0,0-.3-2.2L217.35,43.6A16.07,16.07,0,0,0,202,32H54A16.07,16.07,0,0,0,38.65,43.6L24.31,93.8A7.89,7.89,0,0,0,24,96h0v16a40,40,0,0,0,16,32v72a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V144a40,40,0,0,0,16-32V96ZM54,48H202l11.42,40H42.61Zm50,56h48v8a24,24,0,0,1-48,0Zm-16,0v8a24,24,0,0,1-35.12,21.26,7.88,7.88,0,0,0-1.82-1.06A24,24,0,0,1,40,112v-8ZM200,208H56V151.2a40.57,40.57,0,0,0,8,.8,40,40,0,0,0,32-16,40,40,0,0,0,64,0,40,40,0,0,0,32,16,40.57,40.57,0,0,0,8-.8Zm4.93-75.8a8.08,8.08,0,0,0-1.8,1.05A24,24,0,0,1,168,112v-8h48v8A24,24,0,0,1,204.93,132.2Z\"></path>","duotone":"<path d=\"M224,96v16a32,32,0,0,1-64,0V96H96v16a32,32,0,0,1-64,0V96L46.34,45.8A8,8,0,0,1,54,40H202a8,8,0,0,1,7.69,5.8Z\" opacity=\"0.2\"></path><path d=\"M231.69,93.81,217.35,43.6A16.07,16.07,0,0,0,202,32H54A16.07,16.07,0,0,0,38.65,43.6L24.31,93.81A7.94,7.94,0,0,0,24,96v16a40,40,0,0,0,16,32v72a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V144a40,40,0,0,0,16-32V96A7.94,7.94,0,0,0,231.69,93.81ZM54,48H202l11.42,40H42.61Zm98,56v8a24,24,0,0,1-48,0v-8ZM51.06,132.2A24,24,0,0,1,40,112v-8H88v8a24,24,0,0,1-35.12,21.26A7.88,7.88,0,0,0,51.06,132.2ZM200,208H56V151.2a40.57,40.57,0,0,0,8,.8,40,40,0,0,0,32-16,40,40,0,0,0,64,0,40,40,0,0,0,32,16,40.57,40.57,0,0,0,8-.8Zm16-96a24,24,0,0,1-11.07,20.2,8.08,8.08,0,0,0-1.8,1.05A24,24,0,0,1,168,112v-8h48Z\"></path>","bold":"<path d=\"M236,96a12,12,0,0,0-.44-3.3L221.2,42.51A20.08,20.08,0,0,0,202,28H54A20.08,20.08,0,0,0,34.8,42.51L20.46,92.7A12,12,0,0,0,20,96h0v16a43.94,43.94,0,0,0,16,33.92V216a12,12,0,0,0,12,12H208a12,12,0,0,0,12-12V145.92A43.94,43.94,0,0,0,236,112V96ZM57.05,52H199l9.14,32H47.91Zm91,56v4a20,20,0,0,1-40,0v-4ZM53,128.71A20,20,0,0,1,44,112v-4H84v4a20,20,0,0,1-20,20,19.76,19.76,0,0,1-9.07-2.2A11.54,11.54,0,0,0,53,128.71ZM196,204H60V155.81c1.32.12,2.65.19,4,.19a43.86,43.86,0,0,0,32-13.85,43.89,43.89,0,0,0,64,0A43.86,43.86,0,0,0,192,156c1.35,0,2.68-.07,4-.19Zm16-92a20,20,0,0,1-9,16.71,11.66,11.66,0,0,0-1.88,1.09A20,20,0,0,1,172,112v-4h40Z\"></path>","fill":"<path d=\"M231.69,93.81,217.35,43.6A16.07,16.07,0,0,0,202,32H54A16.07,16.07,0,0,0,38.65,43.6L24.31,93.81A7.94,7.94,0,0,0,24,96v16a40,40,0,0,0,16,32v72a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V144a40,40,0,0,0,16-32V96A7.94,7.94,0,0,0,231.69,93.81ZM88,112a24,24,0,0,1-35.12,21.26,7.88,7.88,0,0,0-1.82-1.06A24,24,0,0,1,40,112v-8H88Zm64,0a24,24,0,0,1-48,0v-8h48Zm64,0a24,24,0,0,1-11.07,20.2,8.08,8.08,0,0,0-1.8,1.05A24,24,0,0,1,168,112v-8h48Z\"></path>"},"sun":{"regular":"<path d=\"M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z\"></path>","duotone":"<path d=\"M184,128a56,56,0,1,1-56-56A56,56,0,0,1,184,128Z\" opacity=\"0.2\"></path><path d=\"M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z\"></path>","bold":"<path d=\"M116,36V20a12,12,0,0,1,24,0V36a12,12,0,0,1-24,0Zm80,92a68,68,0,1,1-68-68A68.07,68.07,0,0,1,196,128Zm-24,0a44,44,0,1,0-44,44A44.05,44.05,0,0,0,172,128ZM51.51,68.49a12,12,0,1,0,17-17l-12-12a12,12,0,0,0-17,17Zm0,119-12,12a12,12,0,0,0,17,17l12-12a12,12,0,1,0-17-17ZM196,72a12,12,0,0,0,8.49-3.51l12-12a12,12,0,0,0-17-17l-12,12A12,12,0,0,0,196,72Zm8.49,115.51a12,12,0,0,0-17,17l12,12a12,12,0,0,0,17-17ZM48,128a12,12,0,0,0-12-12H20a12,12,0,0,0,0,24H36A12,12,0,0,0,48,128Zm80,80a12,12,0,0,0-12,12v16a12,12,0,0,0,24,0V220A12,12,0,0,0,128,208Zm108-92H220a12,12,0,0,0,0,24h16a12,12,0,0,0,0-24Z\"></path>","fill":"<path d=\"M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm8,24a64,64,0,1,0,64,64A64.07,64.07,0,0,0,128,64ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z\"></path>"},"sun-dim":{"regular":"<path d=\"M120,40V32a8,8,0,0,1,16,0v8a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-8-8A8,8,0,0,0,50.34,61.66Zm0,116.68-8,8a8,8,0,0,0,11.32,11.32l8-8a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l8-8a8,8,0,0,0-11.32-11.32l-8,8A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l8,8a8,8,0,0,0,11.32-11.32ZM40,120H32a8,8,0,0,0,0,16h8a8,8,0,0,0,0-16Zm88,88a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-8A8,8,0,0,0,128,208Zm96-88h-8a8,8,0,0,0,0,16h8a8,8,0,0,0,0-16Z\"></path>","duotone":"<path d=\"M184,128a56,56,0,1,1-56-56A56,56,0,0,1,184,128Z\" opacity=\"0.2\"></path><path d=\"M120,40V32a8,8,0,0,1,16,0v8a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-8-8A8,8,0,0,0,50.34,61.66Zm0,116.68-8,8a8,8,0,0,0,11.32,11.32l8-8a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l8-8a8,8,0,0,0-11.32-11.32l-8,8A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l8,8a8,8,0,0,0,11.32-11.32ZM40,120H32a8,8,0,0,0,0,16h8a8,8,0,0,0,0-16Zm88,88a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-8A8,8,0,0,0,128,208Zm96-88h-8a8,8,0,0,0,0,16h8a8,8,0,0,0,0-16Z\"></path>","bold":"<path d=\"M116,36V32a12,12,0,0,1,24,0v4a12,12,0,0,1-24,0Zm80,92a68,68,0,1,1-68-68A68.07,68.07,0,0,1,196,128Zm-24,0a44,44,0,1,0-44,44A44.05,44.05,0,0,0,172,128ZM51.51,68.49a12,12,0,1,0,17-17l-4-4a12,12,0,0,0-17,17Zm0,119-4,4a12,12,0,0,0,17,17l4-4a12,12,0,1,0-17-17ZM196,72a12,12,0,0,0,8.49-3.51l4-4a12,12,0,0,0-17-17l-4,4A12,12,0,0,0,196,72Zm8.49,115.51a12,12,0,0,0-17,17l4,4a12,12,0,0,0,17-17ZM48,128a12,12,0,0,0-12-12H32a12,12,0,0,0,0,24h4A12,12,0,0,0,48,128Zm80,80a12,12,0,0,0-12,12v4a12,12,0,0,0,24,0v-4A12,12,0,0,0,128,208Zm96-92h-4a12,12,0,0,0,0,24h4a12,12,0,0,0,0-24Z\"></path>","fill":"<path d=\"M120,40V32a8,8,0,0,1,16,0v8a8,8,0,0,1-16,0Zm8,24a64,64,0,1,0,64,64A64.07,64.07,0,0,0,128,64ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-8-8A8,8,0,0,0,50.34,61.66Zm0,116.68-8,8a8,8,0,0,0,11.32,11.32l8-8a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l8-8a8,8,0,0,0-11.32-11.32l-8,8A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l8,8a8,8,0,0,0,11.32-11.32ZM40,120H32a8,8,0,0,0,0,16h8a8,8,0,0,0,0-16Zm88,88a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-8A8,8,0,0,0,128,208Zm96-88h-8a8,8,0,0,0,0,16h8a8,8,0,0,0,0-16Z\"></path>"},"sun-horizon":{"regular":"<path d=\"M240,152H199.55a73.54,73.54,0,0,0,.45-8,72,72,0,0,0-144,0,73.54,73.54,0,0,0,.45,8H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM72,144a56,56,0,1,1,111.41,8H72.59A56.13,56.13,0,0,1,72,144Zm144,56a8,8,0,0,1-8,8H48a8,8,0,0,1,0-16H208A8,8,0,0,1,216,200ZM72.84,43.58a8,8,0,0,1,14.32-7.16l8,16a8,8,0,0,1-14.32,7.16Zm-56,48.84a8,8,0,0,1,10.74-3.57l16,8a8,8,0,0,1-7.16,14.31l-16-8A8,8,0,0,1,16.84,92.42Zm192,15.16a8,8,0,0,1,3.58-10.73l16-8a8,8,0,1,1,7.16,14.31l-16,8a8,8,0,0,1-10.74-3.58Zm-48-55.16,8-16a8,8,0,0,1,14.32,7.16l-8,16a8,8,0,1,1-14.32-7.16Z\"></path>","duotone":"<path d=\"M192,144a64.33,64.33,0,0,1-2,16H66a64,64,0,1,1,126-16Z\" opacity=\"0.2\"></path><path d=\"M240,152H199.55a73.54,73.54,0,0,0,.45-8,72,72,0,0,0-144,0,73.54,73.54,0,0,0,.45,8H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM72,144a56,56,0,1,1,111.41,8H72.59A56.13,56.13,0,0,1,72,144Zm144,56a8,8,0,0,1-8,8H48a8,8,0,0,1,0-16H208A8,8,0,0,1,216,200ZM72.84,43.58a8,8,0,0,1,14.32-7.16l8,16a8,8,0,0,1-14.32,7.16Zm-56,48.84a8,8,0,0,1,10.74-3.57l16,8a8,8,0,0,1-7.16,14.31l-16-8A8,8,0,0,1,16.84,92.42Zm192,15.16a8,8,0,0,1,3.58-10.73l16-8a8,8,0,1,1,7.16,14.31l-16,8a8,8,0,0,1-10.74-3.58Zm-48-55.16,8-16a8,8,0,0,1,14.32,7.16l-8,16a8,8,0,1,1-14.32-7.16Z\"></path>","bold":"<path d=\"M240,148H203.89c.07-1.33.11-2.66.11-4a76,76,0,0,0-152,0c0,1.34,0,2.67.11,4H16a12,12,0,0,0,0,24H240a12,12,0,0,0,0-24ZM76,144a52,52,0,0,1,104,0c0,1.34-.07,2.67-.17,4H76.17C76.07,146.67,76,145.34,76,144Zm144,56a12,12,0,0,1-12,12H48a12,12,0,0,1,0-24H208A12,12,0,0,1,220,200ZM12.62,92.21a12,12,0,0,1,15.17-7.59l12,4a12,12,0,1,1-7.58,22.77l-12-4A12,12,0,0,1,12.62,92.21Zm56-48.41a12,12,0,1,1,22.76-7.59l4,12A12,12,0,1,1,72.62,55.8Zm140,60a12,12,0,0,1,7.59-15.18l12-4a12,12,0,0,1,7.58,22.77l-12,4a12,12,0,0,1-15.17-7.59Zm-48-55.59,4-12a12,12,0,1,1,22.76,7.59l-4,12a12,12,0,1,1-22.76-7.59Z\"></path>","fill":"<path d=\"M248,160a8,8,0,0,1-8,8H16a8,8,0,0,1,0-16H56.45a73.54,73.54,0,0,1-.45-8,72,72,0,0,1,144,0,73.54,73.54,0,0,1-.45,8H240A8,8,0,0,1,248,160Zm-40,32H48a8,8,0,0,0,0,16H208a8,8,0,0,0,0-16ZM80.84,59.58a8,8,0,0,0,14.32-7.16l-8-16a8,8,0,0,0-14.32,7.16ZM20.42,103.16l16,8a8,8,0,1,0,7.16-14.31l-16-8a8,8,0,1,0-7.16,14.31ZM216,112a8,8,0,0,0,3.57-.84l16-8a8,8,0,1,0-7.16-14.31l-16,8A8,8,0,0,0,216,112ZM164.42,63.16a8,8,0,0,0,10.74-3.58l8-16a8,8,0,0,0-14.32-7.16l-8,16A8,8,0,0,0,164.42,63.16Z\"></path>"},"swatches":{"regular":"<path d=\"M88,180a12,12,0,1,1-12-12A12,12,0,0,1,88,180Zm152-23.81V208a16,16,0,0,1-16,16H76a46.36,46.36,0,0,1-7.94-.68,44,44,0,0,1-35.43-50.95l25-143.13a15.94,15.94,0,0,1,18.47-13L130.84,26a16,16,0,0,1,12.92,18.52l-12.08,69L199.49,89a16,16,0,0,1,20.45,9.52L239,150.69A18.35,18.35,0,0,1,240,156.19ZM103,184.87,128,41.74,73.46,32l-25,143.1A28,28,0,0,0,70.9,207.57,27.29,27.29,0,0,0,91.46,203,27.84,27.84,0,0,0,103,184.87ZM116.78,195,224,156.11,204.92,104,128.5,131.7l-9.78,55.92A44.63,44.63,0,0,1,116.78,195ZM224,173.12,127.74,208H224Z\"></path>","duotone":"<path d=\"M135.88,43.11l-25,143.14a35.71,35.71,0,0,1-41.34,29.2h0a36,36,0,0,1-28.95-41.71l25-143.13a8,8,0,0,1,9.19-6.49l54.67,9.73A8,8,0,0,1,135.88,43.11Z\" opacity=\"0.2\"></path><path d=\"M88,180a12,12,0,1,1-12-12A12,12,0,0,1,88,180Zm152-23.81V208a16,16,0,0,1-16,16H76a46.36,46.36,0,0,1-7.94-.68,44,44,0,0,1-35.43-50.95l25-143.13a15.94,15.94,0,0,1,18.47-13L130.84,26a16,16,0,0,1,12.92,18.52l-12.08,69L199.49,89a16,16,0,0,1,20.45,9.52L239,150.69A18.35,18.35,0,0,1,240,156.19ZM103,184.87,128,41.74,73.46,32l-25,143.1A28,28,0,0,0,70.9,207.57,27.29,27.29,0,0,0,91.46,203,27.84,27.84,0,0,0,103,184.87ZM116.78,195,224,156.11,204.92,104,128.5,131.7l-9.78,55.92A44.63,44.63,0,0,1,116.78,195ZM224,173.12,127.74,208H224Z\"></path>","bold":"<path d=\"M242.79,149.32,223.7,97.11A20,20,0,0,0,198.12,85.2l-61.31,22.22L147.7,45.18A20,20,0,0,0,131.55,22L76.87,12.31A19.94,19.94,0,0,0,53.76,28.55l-25,143.13A48,48,0,0,0,67.4,227.26a51.19,51.19,0,0,0,8.7.74H224a20,20,0,0,0,20-20V156.19A21.74,21.74,0,0,0,242.79,149.32ZM99,184.18a23.84,23.84,0,0,1-9.86,15.56,23.28,23.28,0,0,1-17.56,3.89,24,24,0,0,1-19.23-27.82L76.71,36.66,123.37,45,99,184.18Zm23.64,4.13,9.39-53.64,70.49-25.54,16.3,44.59-96.23,34.87C122.62,188.5,122.65,188.41,122.66,188.31ZM220,204H150.52L220,178.82ZM89.22,174.07l-1.4,8A12,12,0,0,1,76,192a12.35,12.35,0,0,1-2.08-.18,12,12,0,0,1-9.75-13.89l1.4-8a12,12,0,0,1,23.64,4.14Z\"></path>","fill":"<path d=\"M240,155.91a16,16,0,0,0-1-5.22L219.94,98.48A16,16,0,0,0,199.49,89l-67.81,24.57,12.08-69A16,16,0,0,0,130.84,26L76.17,16.25a15.94,15.94,0,0,0-18.47,13l-25,143.12A43.82,43.82,0,0,0,75.78,224H224a16,16,0,0,0,16-16ZM76,196a16,16,0,1,1,16-16A16,16,0,0,1,76,196Zm42.72-8.38,9.78-55.92L204.92,104,224,156.11,116.78,195A44.89,44.89,0,0,0,118.72,187.62ZM224,208H127.74L224,173.11Z\"></path>"},"target":{"regular":"<path d=\"M221.87,83.16A104.1,104.1,0,1,1,195.67,49l22.67-22.68a8,8,0,0,1,11.32,11.32l-96,96a8,8,0,0,1-11.32-11.32l27.72-27.72a40,40,0,1,0,17.87,31.09,8,8,0,1,1,16-.9,56,56,0,1,1-22.38-41.65L184.3,60.39a87.88,87.88,0,1,0,23.13,29.67,8,8,0,0,1,14.44-6.9Z\"></path>","duotone":"<path d=\"M176,128a48,48,0,1,1-48-48A48,48,0,0,1,176,128Z\" opacity=\"0.2\"></path><path d=\"M221.87,83.16A104.1,104.1,0,1,1,195.67,49l22.67-22.68a8,8,0,0,1,11.32,11.32l-96,96a8,8,0,0,1-11.32-11.32l27.72-27.72a40,40,0,1,0,17.87,31.09,8,8,0,1,1,16-.9,56,56,0,1,1-22.38-41.65L184.3,60.39a87.88,87.88,0,1,0,23.13,29.67,8,8,0,0,1,14.44-6.9Z\"></path>","bold":"<path d=\"M229.26,90.4a108,108,0,0,1-177.63,114A108,108,0,0,1,195.41,43.63l20.1-20.11a12,12,0,0,1,17,17l-96,96a12,12,0,1,1-17-17l24-24a36,36,0,1,0,19.76,39.65,12,12,0,0,1,23.53,4.74,60,60,0,1,1-25.73-62L178.3,60.74a84,84,0,1,0,28.46,38,12,12,0,1,1,22.5-8.35Z\"></path>","fill":"<path d=\"M221.87,83.16A104.1,104.1,0,1,1,195.67,49l22.67-22.68a8,8,0,0,1,11.32,11.32L167.6,99.71h0l-37.71,37.71-23.95,23.95a40,40,0,0,0,62-35.67,8,8,0,1,1,16-.9,56,56,0,0,1-95.5,42.79h0a56,56,0,0,1,73.13-84.43L184.3,60.39a87.88,87.88,0,1,0,23.13,29.67,8,8,0,0,1,14.44-6.9Z\"></path>"},"text-align-justify":{"regular":"<path d=\"M32,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H40A8,8,0,0,1,32,64ZM216,96H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm0,40H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm0,40H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z\"></path>","duotone":"<path d=\"M216,64V184H40V64Z\" opacity=\"0.2\"></path><path d=\"M32,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H40A8,8,0,0,1,32,64ZM216,96H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm0,40H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm0,40H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z\"></path>","bold":"<path d=\"M28,64A12,12,0,0,1,40,52H216a12,12,0,0,1,0,24H40A12,12,0,0,1,28,64ZM216,92H40a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24Zm0,40H40a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24Zm0,40H40a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24Z\"></path>","fill":"<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM192,184H64a8,8,0,0,1,0-16H192a8,8,0,0,1,0,16Zm0-32H64a8,8,0,0,1,0-16H192a8,8,0,0,1,0,16Zm0-32H64a8,8,0,0,1,0-16H192a8,8,0,0,1,0,16Zm0-32H64a8,8,0,0,1,0-16H192a8,8,0,0,1,0,16Z\"></path>"},"thermometer-simple":{"regular":"<path d=\"M136,153V88a8,8,0,0,0-16,0v65a32,32,0,1,0,16,0Zm-8,47a16,16,0,1,1,16-16A16,16,0,0,1,128,200Zm40-66V48a40,40,0,0,0-80,0v86a64,64,0,1,0,80,0Zm-40,98a48,48,0,0,1-27.42-87.4A8,8,0,0,0,104,138V48a24,24,0,0,1,48,0v90a8,8,0,0,0,3.42,6.56A48,48,0,0,1,128,232Z\"></path>","duotone":"<path d=\"M160,138V48a32,32,0,0,0-64,0v90a56,56,0,1,0,64,0Zm-32,70a24,24,0,1,1,24-24A24,24,0,0,1,128,208Z\" opacity=\"0.2\"></path><path d=\"M136,153V88a8,8,0,0,0-16,0v65a32,32,0,1,0,16,0Zm-8,47a16,16,0,1,1,16-16A16,16,0,0,1,128,200Zm40-66V48a40,40,0,0,0-80,0v86a64,64,0,1,0,80,0Zm-40,98a48,48,0,0,1-27.42-87.4A8,8,0,0,0,104,138V48a24,24,0,0,1,48,0v90a8,8,0,0,0,3.42,6.56A48,48,0,0,1,128,232Z\"></path>","bold":"<path d=\"M180,150.69V56A52,52,0,0,0,76,56v94.69a64,64,0,1,0,104,0ZM128,228a40,40,0,0,1-30.91-65.39,12,12,0,0,0,2.91-7.83V56a28,28,0,0,1,56,0v98.77a12,12,0,0,0,2.77,7.68A40,40,0,0,1,128,228Zm24-40a24,24,0,1,1-36-20.78V92a12,12,0,0,1,24,0v75.22A24,24,0,0,1,152,188Z\"></path>","fill":"<path d=\"M160,146.08V40a32,32,0,0,0-64,0V146.08a56,56,0,1,0,64,0ZM128,24a16,16,0,0,1,16,16v64H112V40A16,16,0,0,1,128,24Z\"></path>"},"timer":{"regular":"<path d=\"M128,40a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,40Zm0,176a80,80,0,1,1,80-80A80.09,80.09,0,0,1,128,216ZM173.66,90.34a8,8,0,0,1,0,11.32l-40,40a8,8,0,0,1-11.32-11.32l40-40A8,8,0,0,1,173.66,90.34ZM96,16a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H104A8,8,0,0,1,96,16Z\"></path>","duotone":"<path d=\"M216,136a88,88,0,1,1-88-88A88,88,0,0,1,216,136Z\" opacity=\"0.2\"></path><path d=\"M128,40a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,40Zm0,176a80,80,0,1,1,80-80A80.09,80.09,0,0,1,128,216ZM173.66,90.34a8,8,0,0,1,0,11.32l-40,40a8,8,0,0,1-11.32-11.32l40-40A8,8,0,0,1,173.66,90.34ZM96,16a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H104A8,8,0,0,1,96,16Z\"></path>","bold":"<path d=\"M128,44a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,44Zm0,168a72,72,0,1,1,72-72A72.08,72.08,0,0,1,128,212ZM164.49,99.51a12,12,0,0,1,0,17l-28,28a12,12,0,0,1-17-17l28-28A12,12,0,0,1,164.49,99.51ZM92,16A12,12,0,0,1,104,4h48a12,12,0,0,1,0,24H104A12,12,0,0,1,92,16Z\"></path>","fill":"<path d=\"M128,40a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,40Zm45.66,61.66-40,40a8,8,0,0,1-11.32-11.32l40-40a8,8,0,0,1,11.32,11.32ZM96,16a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H104A8,8,0,0,1,96,16Z\"></path>"},"tray":{"regular":"<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,16V152h-28.7A15.86,15.86,0,0,0,168,156.69L148.69,176H107.31L88,156.69A15.86,15.86,0,0,0,76.69,152H48V48Zm0,160H48V168H76.69L96,187.31A15.86,15.86,0,0,0,107.31,192h41.38A15.86,15.86,0,0,0,160,187.31L179.31,168H208v40Z\"></path>","duotone":"<path d=\"M216,48V160H179.31a8,8,0,0,0-5.66,2.34l-19.31,19.32a8,8,0,0,1-5.66,2.34H107.31a8,8,0,0,1-5.66-2.34L82.34,162.34A8,8,0,0,0,76.68,160H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z\" opacity=\"0.2\"></path><path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,16V152h-28.7A15.86,15.86,0,0,0,168,156.69L148.69,176H107.31L88,156.68A15.89,15.89,0,0,0,76.69,152H48V48Zm0,160H48V168H76.69L96,187.32A15.89,15.89,0,0,0,107.31,192h41.38A15.86,15.86,0,0,0,160,187.31L179.31,168H208v40Z\"></path>","bold":"<path d=\"M208,28H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28Zm-4,24v92H179.31a19.86,19.86,0,0,0-14.14,5.86L147,168H109L90.83,149.86A19.86,19.86,0,0,0,76.69,144H52V52ZM52,204V168H75l18.14,18.14A19.86,19.86,0,0,0,107.31,192h41.38a19.86,19.86,0,0,0,14.14-5.86L181,168h23v36Z\"></path>","fill":"<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,176H48V168H76.69L96,187.32A15.89,15.89,0,0,0,107.31,192h41.38A15.86,15.86,0,0,0,160,187.31L179.31,168H208v40Z\"></path>"},"tree":{"regular":"<path d=\"M198.1,62.59a76,76,0,0,0-140.2,0A71.71,71.71,0,0,0,16,127.8C15.9,166,48,199,86.14,200A72.09,72.09,0,0,0,120,192.47V232a8,8,0,0,0,16,0V192.47A72.17,72.17,0,0,0,168,200l1.82,0C208,199,240.11,166,240,127.8A71.71,71.71,0,0,0,198.1,62.59ZM169.45,184a56.08,56.08,0,0,1-33.45-10v-41l43.58-21.78a8,8,0,1,0-7.16-14.32L136,115.06V88a8,8,0,0,0-16,0v51.06L83.58,120.84a8,8,0,1,0-7.16,14.32L120,156.94v17a56,56,0,0,1-33.45,10C56.9,183.23,31.92,157.52,32,127.84A55.77,55.77,0,0,1,67.11,76a8,8,0,0,0,4.53-4.67,60,60,0,0,1,112.72,0A8,8,0,0,0,188.89,76,55.79,55.79,0,0,1,224,127.84C224.08,157.52,199.1,183.23,169.45,184Z\"></path>","duotone":"<path d=\"M232,127.82c.09,33.94-28.41,63.3-62.34,64.16a63.72,63.72,0,0,1-41.66-14,63.71,63.71,0,0,1-41.65,14c-33.93-.86-62.44-30.22-62.35-64.16a64,64,0,0,1,40.13-59.2,68,68,0,0,1,127.74,0A64,64,0,0,1,232,127.82Z\" opacity=\"0.2\"></path><path d=\"M198.1,62.59a76,76,0,0,0-140.2,0A71.71,71.71,0,0,0,16,127.8C15.9,166,48,199,86.14,200A72.22,72.22,0,0,0,120,192.47V232a8,8,0,0,0,16,0V192.47A72.17,72.17,0,0,0,168,200l1.82,0C208,199,240.11,166,240,127.8A71.71,71.71,0,0,0,198.1,62.59ZM169.45,184a56.08,56.08,0,0,1-33.45-10v-41l43.58-21.78a8,8,0,1,0-7.16-14.32L136,115.06V88a8,8,0,0,0-16,0v51.06L83.58,120.84a8,8,0,1,0-7.16,14.32L120,156.94v17a56,56,0,0,1-33.45,10C56.9,183.23,31.92,157.52,32,127.84A55.79,55.79,0,0,1,67.11,76a8,8,0,0,0,4.53-4.67,60,60,0,0,1,112.72,0A8,8,0,0,0,188.89,76,55.79,55.79,0,0,1,224,127.84C224.08,157.52,199.1,183.23,169.45,184Z\"></path>","bold":"<path d=\"M201.17,59.62a80,80,0,0,0-146.34,0,76,76,0,0,0,61.17,139V232a12,12,0,0,0,24,0V198.64A76.26,76.26,0,0,0,168,204l1.92,0A76,76,0,0,0,201.17,59.62ZM169.35,180A52,52,0,0,1,140,171.79V135.42l41.37-20.69a12,12,0,1,0-10.74-21.46L140,108.58V88a12,12,0,0,0-24,0v44.58L85.37,117.27a12,12,0,0,0-10.74,21.46L116,159.42v12.37A52.24,52.24,0,0,1,86.65,180c-27.53-.69-50.72-24.56-50.65-52.13a51.81,51.81,0,0,1,32.61-48.1,12,12,0,0,0,6.78-7,56,56,0,0,1,105.22,0,12,12,0,0,0,6.78,7A51.81,51.81,0,0,1,220,127.85C220.08,155.41,196.88,179.29,169.35,180Z\"></path>","fill":"<path d=\"M128,187.85a72.44,72.44,0,0,0,8,4.62V232a8,8,0,0,1-16,0V192.47A72.44,72.44,0,0,0,128,187.85ZM198.1,62.59a76,76,0,0,0-140.2,0A71.71,71.71,0,0,0,16,127.8C15.9,166,48,199,86.14,200A72.22,72.22,0,0,0,120,192.47V156.94L76.42,135.16a8,8,0,1,1,7.16-14.32L120,139.06V88a8,8,0,0,1,16,0v27.06l36.42-18.22a8,8,0,1,1,7.16,14.32L136,132.94v59.53A72.17,72.17,0,0,0,168,200l1.82,0C208,199,240.11,166,240,127.8A71.71,71.71,0,0,0,198.1,62.59Z\"></path>"},"tree-evergreen":{"regular":"<path d=\"M230.32,187.09l-46-59.09H208a8,8,0,0,0,6.34-12.88l-80-104a8,8,0,0,0-12.68,0l-80,104A8,8,0,0,0,48,128H71.64l-46,59.09A8,8,0,0,0,32,200h88v40a8,8,0,0,0,16,0V200h88a8,8,0,0,0,6.32-12.91ZM48.36,184l46-59.09A8,8,0,0,0,88,112H64.25L128,29.12,191.75,112H168a8,8,0,0,0-6.31,12.91L207.64,184Z\"></path>","duotone":"<path d=\"M32,192l56-72H48L128,16l80,104H168l56,72Z\" opacity=\"0.2\"></path><path d=\"M230.31,187.09,184.36,128H208a8,8,0,0,0,6.34-12.88l-80-104a8,8,0,0,0-12.68,0l-80,104A8,8,0,0,0,48,128H71.64L25.69,187.09A8,8,0,0,0,32,200h88v40a8,8,0,0,0,16,0V200h88a8,8,0,0,0,6.31-12.91ZM48.36,184l46-59.09A8,8,0,0,0,88,112H64.25L128,29.12,191.75,112H168a8,8,0,0,0-6.31,12.91L207.64,184Z\"></path>","bold":"<path d=\"M233.47,184.63,192.54,132H208a12,12,0,0,0,9.51-19.32l-80-104a12,12,0,0,0-19,0l-80,104A12,12,0,0,0,48,132H63.46L22.53,184.63A12,12,0,0,0,32,204h84v36a12,12,0,0,0,24,0V204h84a12,12,0,0,0,9.47-19.37ZM56.54,180l40.93-52.63A12,12,0,0,0,88,108H72.37L128,35.68,183.63,108H168a12,12,0,0,0-9.47,19.37L199.46,180Z\"></path>","fill":"<path d=\"M231.19,195.51A8,8,0,0,1,224,200H136v40a8,8,0,0,1-16,0V200H32a8,8,0,0,1-6.31-12.91l46-59.09H48a8,8,0,0,1-6.34-12.88l80-104a8,8,0,0,1,12.68,0l80,104A8,8,0,0,1,208,128H184.36l45.95,59.09A8,8,0,0,1,231.19,195.51Z\"></path>"},"trend-up":{"regular":"<path d=\"M240,56v64a8,8,0,0,1-16,0V75.31l-82.34,82.35a8,8,0,0,1-11.32,0L96,123.31,29.66,189.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0L136,140.69,212.69,64H168a8,8,0,0,1,0-16h64A8,8,0,0,1,240,56Z\"></path>","duotone":"<path d=\"M232,56v64L168,56Z\" opacity=\"0.2\"></path><path d=\"M232,48H168a8,8,0,0,0-5.66,13.66L188.69,88,136,140.69l-34.34-34.35a8,8,0,0,0-11.32,0l-72,72a8,8,0,0,0,11.32,11.32L96,123.31l34.34,34.35a8,8,0,0,0,11.32,0L200,99.31l26.34,26.35A8,8,0,0,0,240,120V56A8,8,0,0,0,232,48Zm-8,52.69L187.31,64H224Z\"></path>","bold":"<path d=\"M244,56v64a12,12,0,0,1-24,0V85l-75.51,75.52a12,12,0,0,1-17,0L96,129,32.49,192.49a12,12,0,0,1-17-17l72-72a12,12,0,0,1,17,0L136,135l67-67H168a12,12,0,0,1,0-24h64A12,12,0,0,1,244,56Z\"></path>","fill":"<path d=\"M240,56v64a8,8,0,0,1-13.66,5.66L200,99.31l-58.34,58.35a8,8,0,0,1-11.32,0L96,123.31,29.66,189.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0L136,140.69,188.69,88,162.34,61.66A8,8,0,0,1,168,48h64A8,8,0,0,1,240,56Z\"></path>"},"truck":{"regular":"<path d=\"M255.42,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A7.94,7.94,0,0,0,255.42,117ZM192,88h34.58l9.6,24H192ZM32,72H176v64H32ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208Zm81-24H111a32,32,0,0,0-62,0H32V152H176v12.31A32.11,32.11,0,0,0,161,184Zm31,24a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm48-24H223a32.06,32.06,0,0,0-31-24V128h48Z\"></path>","duotone":"<path d=\"M248,120v64a8,8,0,0,1-8,8H216a24,24,0,0,0-48,0H104a24,24,0,0,0-48,0H32a8,8,0,0,1-8-8V144H184V120Z\" opacity=\"0.2\"></path><path d=\"M255.42,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A7.94,7.94,0,0,0,255.42,117ZM192,88h34.58l9.6,24H192ZM32,72H176v64H32ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208Zm81-24H111a32,32,0,0,0-62,0H32V152H176v12.31A32.11,32.11,0,0,0,161,184Zm31,24a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm48-24H223a32.06,32.06,0,0,0-31-24V128h48Z\"></path>","bold":"<path d=\"M255.14,115.54l-14-35A19.89,19.89,0,0,0,222.58,68H196V64a12,12,0,0,0-12-12H32A20,20,0,0,0,12,72V184a20,20,0,0,0,20,20H46.06a36,36,0,0,0,67.88,0h44.12a36,36,0,0,0,67.88,0H236a20,20,0,0,0,20-20V120A21.7,21.7,0,0,0,255.14,115.54ZM196,92h23.88l6.4,16H196ZM80,204a12,12,0,1,1,12-12A12,12,0,0,1,80,204Zm92-41.92A36.32,36.32,0,0,0,158.06,180H113.94a36,36,0,0,0-67.88,0H36V140H172ZM172,116H36V76H172Zm20,88a12,12,0,1,1,12-12A12,12,0,0,1,192,204Zm40-24h-6.06A36.09,36.09,0,0,0,196,156.23V132h36Z\"></path>","fill":"<path d=\"M255.43,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A8.13,8.13,0,0,0,255.43,117ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208ZM32,136V72H176v64Zm160,72a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm0-96V88h34.58l9.6,24Z\"></path>"},"user":{"regular":"<path d=\"M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z\"></path>","duotone":"<path d=\"M192,96a64,64,0,1,1-64-64A64,64,0,0,1,192,96Z\" opacity=\"0.2\"></path><path d=\"M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z\"></path>","bold":"<path d=\"M234.38,210a123.36,123.36,0,0,0-60.78-53.23,76,76,0,1,0-91.2,0A123.36,123.36,0,0,0,21.62,210a12,12,0,1,0,20.77,12c18.12-31.32,50.12-50,85.61-50s67.49,18.69,85.61,50a12,12,0,0,0,20.77-12ZM76,96a52,52,0,1,1,52,52A52.06,52.06,0,0,1,76,96Z\"></path>","fill":"<path d=\"M230.93,220a8,8,0,0,1-6.93,4H32a8,8,0,0,1-6.92-12c15.23-26.33,38.7-45.21,66.09-54.16a72,72,0,1,1,73.66,0c27.39,8.95,50.86,27.83,66.09,54.16A8,8,0,0,1,230.93,220Z\"></path>"},"user-check":{"regular":"<path d=\"M144,157.68a68,68,0,1,0-71.9,0c-20.65,6.76-39.23,19.39-54.17,37.17a8,8,0,0,0,12.25,10.3C50.25,181.19,77.91,168,108,168s57.75,13.19,77.87,37.15a8,8,0,0,0,12.25-10.3C183.18,177.07,164.6,164.44,144,157.68ZM56,100a52,52,0,1,1,52,52A52.06,52.06,0,0,1,56,100Zm197.66,33.66-32,32a8,8,0,0,1-11.32,0l-16-16a8,8,0,0,1,11.32-11.32L216,148.69l26.34-26.35a8,8,0,0,1,11.32,11.32Z\"></path>","duotone":"<path d=\"M168,100a60,60,0,1,1-60-60A60,60,0,0,1,168,100Z\" opacity=\"0.2\"></path><path d=\"M144,157.68a68,68,0,1,0-71.9,0c-20.65,6.76-39.23,19.39-54.17,37.17a8,8,0,0,0,12.25,10.3C50.25,181.19,77.91,168,108,168s57.75,13.19,77.87,37.15a8,8,0,0,0,12.25-10.3C183.18,177.07,164.6,164.44,144,157.68ZM56,100a52,52,0,1,1,52,52A52.06,52.06,0,0,1,56,100Zm197.66,33.66-32,32a8,8,0,0,1-11.32,0l-16-16a8,8,0,0,1,11.32-11.32L216,148.69l26.34-26.35a8,8,0,0,1,11.32,11.32Z\"></path>","bold":"<path d=\"M152.5,156.54a72,72,0,1,0-89,0,124,124,0,0,0-48.69,35.74,12,12,0,0,0,18.38,15.44C46.88,191.42,71,172,108,172s61.12,19.42,74.81,35.72a12,12,0,1,0,18.38-15.44A123.89,123.89,0,0,0,152.5,156.54ZM60,100a48,48,0,1,1,48,48A48.05,48.05,0,0,1,60,100Zm192.49,36.49-32,32a12,12,0,0,1-17,0l-16-16a12,12,0,0,1,17-17L212,143l23.51-23.52a12,12,0,1,1,17,17Z\"></path>","fill":"<path d=\"M253.66,133.66l-32,32a8,8,0,0,1-11.32,0l-16-16a8,8,0,0,1,11.32-11.32L216,148.69l26.34-26.35a8,8,0,0,1,11.32,11.32ZM144,157.68a68,68,0,1,0-71.9,0c-20.65,6.76-39.23,19.39-54.17,37.17A8,8,0,0,0,24,208H192a8,8,0,0,0,6.13-13.15C183.18,177.07,164.6,164.44,144,157.68Z\"></path>"},"user-plus":{"regular":"<path d=\"M256,136a8,8,0,0,1-8,8H232v16a8,8,0,0,1-16,0V144H200a8,8,0,0,1,0-16h16V112a8,8,0,0,1,16,0v16h16A8,8,0,0,1,256,136Zm-57.87,58.85a8,8,0,0,1-12.26,10.3C165.75,181.19,138.09,168,108,168s-57.75,13.19-77.87,37.15a8,8,0,0,1-12.25-10.3c14.94-17.78,33.52-30.41,54.17-37.17a68,68,0,1,1,71.9,0C164.6,164.44,183.18,177.07,198.13,194.85ZM108,152a52,52,0,1,0-52-52A52.06,52.06,0,0,0,108,152Z\"></path>","duotone":"<path d=\"M168,100a60,60,0,1,1-60-60A60,60,0,0,1,168,100Z\" opacity=\"0.2\"></path><path d=\"M256,136a8,8,0,0,1-8,8H232v16a8,8,0,0,1-16,0V144H200a8,8,0,0,1,0-16h16V112a8,8,0,0,1,16,0v16h16A8,8,0,0,1,256,136Zm-57.87,58.85a8,8,0,0,1-12.26,10.3C165.75,181.19,138.09,168,108,168s-57.75,13.19-77.87,37.15a8,8,0,0,1-12.25-10.3c14.94-17.78,33.52-30.41,54.17-37.17a68,68,0,1,1,71.9,0C164.6,164.44,183.18,177.07,198.13,194.85ZM108,152a52,52,0,1,0-52-52A52.06,52.06,0,0,0,108,152Z\"></path>","bold":"<path d=\"M256,136a12,12,0,0,1-12,12h-8v8a12,12,0,0,1-24,0v-8h-8a12,12,0,0,1,0-24h8v-8a12,12,0,0,1,24,0v8h8A12,12,0,0,1,256,136Zm-54.81,56.28a12,12,0,1,1-18.38,15.44C169.12,191.42,145,172,108,172c-28.89,0-55.46,12.68-74.81,35.72a12,12,0,0,1-18.38-15.44A124.08,124.08,0,0,1,63.5,156.53a72,72,0,1,1,89,0A124,124,0,0,1,201.19,192.28ZM108,148a48,48,0,1,0-48-48A48.05,48.05,0,0,0,108,148Z\"></path>","fill":"<path d=\"M256,136a8,8,0,0,1-8,8H232v16a8,8,0,0,1-16,0V144H200a8,8,0,0,1,0-16h16V112a8,8,0,0,1,16,0v16h16A8,8,0,0,1,256,136ZM144,157.68a68,68,0,1,0-71.9,0c-20.65,6.76-39.23,19.39-54.17,37.17A8,8,0,0,0,24,208H192a8,8,0,0,0,6.13-13.15C183.18,177.07,164.6,164.44,144,157.68Z\"></path>"},"users":{"regular":"<path d=\"M117.25,157.92a60,60,0,1,0-66.5,0A95.83,95.83,0,0,0,3.53,195.63a8,8,0,1,0,13.4,8.74,80,80,0,0,1,134.14,0,8,8,0,0,0,13.4-8.74A95.83,95.83,0,0,0,117.25,157.92ZM40,108a44,44,0,1,1,44,44A44.05,44.05,0,0,1,40,108Zm210.14,98.7a8,8,0,0,1-11.07-2.33A79.83,79.83,0,0,0,172,168a8,8,0,0,1,0-16,44,44,0,1,0-16.34-84.87,8,8,0,1,1-5.94-14.85,60,60,0,0,1,55.53,105.64,95.83,95.83,0,0,1,47.22,37.71A8,8,0,0,1,250.14,206.7Z\"></path>","duotone":"<path d=\"M136,108A52,52,0,1,1,84,56,52,52,0,0,1,136,108Z\" opacity=\"0.2\"></path><path d=\"M117.25,157.92a60,60,0,1,0-66.5,0A95.83,95.83,0,0,0,3.53,195.63a8,8,0,1,0,13.4,8.74,80,80,0,0,1,134.14,0,8,8,0,0,0,13.4-8.74A95.83,95.83,0,0,0,117.25,157.92ZM40,108a44,44,0,1,1,44,44A44.05,44.05,0,0,1,40,108Zm210.14,98.7a8,8,0,0,1-11.07-2.33A79.83,79.83,0,0,0,172,168a8,8,0,0,1,0-16,44,44,0,1,0-16.34-84.87,8,8,0,1,1-5.94-14.85,60,60,0,0,1,55.53,105.64,95.83,95.83,0,0,1,47.22,37.71A8,8,0,0,1,250.14,206.7Z\"></path>","bold":"<path d=\"M125.18,156.94a64,64,0,1,0-82.36,0,100.23,100.23,0,0,0-39.49,32,12,12,0,0,0,19.35,14.2,76,76,0,0,1,122.64,0,12,12,0,0,0,19.36-14.2A100.33,100.33,0,0,0,125.18,156.94ZM44,108a40,40,0,1,1,40,40A40,40,0,0,1,44,108Zm206.1,97.67a12,12,0,0,1-16.78-2.57A76.31,76.31,0,0,0,172,172a12,12,0,0,1,0-24,40,40,0,1,0-10.3-78.67,12,12,0,1,1-6.16-23.19,64,64,0,0,1,57.64,110.8,100.23,100.23,0,0,1,39.49,32A12,12,0,0,1,250.1,205.67Z\"></path>","fill":"<path d=\"M164.47,195.63a8,8,0,0,1-6.7,12.37H10.23a8,8,0,0,1-6.7-12.37,95.83,95.83,0,0,1,47.22-37.71,60,60,0,1,1,66.5,0A95.83,95.83,0,0,1,164.47,195.63Zm87.91-.15a95.87,95.87,0,0,0-47.13-37.56A60,60,0,0,0,144.7,54.59a4,4,0,0,0-1.33,6A75.83,75.83,0,0,1,147,150.53a4,4,0,0,0,1.07,5.53,112.32,112.32,0,0,1,29.85,30.83,23.92,23.92,0,0,1,3.65,16.47,4,4,0,0,0,3.95,4.64h60.3a8,8,0,0,0,7.73-5.93A8.22,8.22,0,0,0,252.38,195.48Z\"></path>"},"users-three":{"regular":"<path d=\"M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1-7.37-4.89,8,8,0,0,1,0-6.22A8,8,0,0,1,192,112a24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.84,8,57,57,0,0,0-98.16,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z\"></path>","duotone":"<path d=\"M168,144a40,40,0,1,1-40-40A40,40,0,0,1,168,144ZM64,56A32,32,0,1,0,96,88,32,32,0,0,0,64,56Zm128,0a32,32,0,1,0,32,32A32,32,0,0,0,192,56Z\" opacity=\"0.2\"></path><path d=\"M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1,0-16,24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.85,8,57,57,0,0,0-98.15,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z\"></path>","bold":"<path d=\"M164.38,181.1a52,52,0,1,0-72.76,0,75.89,75.89,0,0,0-30,28.89,12,12,0,0,0,20.78,12,53,53,0,0,1,91.22,0,12,12,0,1,0,20.78-12A75.89,75.89,0,0,0,164.38,181.1ZM100,144a28,28,0,1,1,28,28A28,28,0,0,1,100,144Zm147.21,9.59a12,12,0,0,1-16.81-2.39c-8.33-11.09-19.85-19.59-29.33-21.64a12,12,0,0,1-1.82-22.91,20,20,0,1,0-24.78-28.3,12,12,0,1,1-21-11.6,44,44,0,1,1,73.28,48.35,92.18,92.18,0,0,1,22.85,21.69A12,12,0,0,1,247.21,153.59Zm-192.28-24c-9.48,2.05-21,10.55-29.33,21.65A12,12,0,0,1,6.41,136.79,92.37,92.37,0,0,1,29.26,115.1a44,44,0,1,1,73.28-48.35,12,12,0,1,1-21,11.6,20,20,0,1,0-24.78,28.3,12,12,0,0,1-1.82,22.91Z\"></path>","fill":"<path d=\"M64.12,147.8a4,4,0,0,1-4,4.2H16a8,8,0,0,1-7.8-6.17,8.35,8.35,0,0,1,1.62-6.93A67.79,67.79,0,0,1,37,117.51a40,40,0,1,1,66.46-35.8,3.94,3.94,0,0,1-2.27,4.18A64.08,64.08,0,0,0,64,144C64,145.28,64,146.54,64.12,147.8Zm182-8.91A67.76,67.76,0,0,0,219,117.51a40,40,0,1,0-66.46-35.8,3.94,3.94,0,0,0,2.27,4.18A64.08,64.08,0,0,1,192,144c0,1.28,0,2.54-.12,3.8a4,4,0,0,0,4,4.2H240a8,8,0,0,0,7.8-6.17A8.33,8.33,0,0,0,246.17,138.89Zm-89,43.18a48,48,0,1,0-58.37,0A72.13,72.13,0,0,0,65.07,212,8,8,0,0,0,72,224H184a8,8,0,0,0,6.93-12A72.15,72.15,0,0,0,157.19,182.07Z\"></path>"},"video-camera":{"regular":"<path d=\"M251.77,73a8,8,0,0,0-8.21.39L208,97.05V72a16,16,0,0,0-16-16H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V159l35.56,23.71A8,8,0,0,0,248,184a8,8,0,0,0,8-8V80A8,8,0,0,0,251.77,73ZM192,184H32V72H192V184Zm48-22.95-32-21.33V116.28L240,95Z\"></path>","duotone":"<path d=\"M200,72V184a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V72a8,8,0,0,1,8-8H192A8,8,0,0,1,200,72Z\" opacity=\"0.2\"></path><path d=\"M251.77,73a8,8,0,0,0-8.21.39L208,97.05V72a16,16,0,0,0-16-16H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V159l35.56,23.71A8,8,0,0,0,248,184a8,8,0,0,0,8-8V80A8,8,0,0,0,251.77,73ZM192,184H32V72H192V184Zm48-22.95-32-21.33V116.28L240,95Z\"></path>","bold":"<path d=\"M249.45,69.31a12,12,0,0,0-12.51,1L212,88.43V72a20,20,0,0,0-20-20H32A20,20,0,0,0,12,72V184a20,20,0,0,0,20,20H192a20,20,0,0,0,20-20V167.57l24.94,18.14A12,12,0,0,0,256,176V80A12,12,0,0,0,249.45,69.31ZM188,180H36V76H188Zm44-27.57-20-14.54V118.11l20-14.54Z\"></path>","fill":"<path d=\"M192,72V184a16,16,0,0,1-16,16H32a16,16,0,0,1-16-16V72A16,16,0,0,1,32,56H176A16,16,0,0,1,192,72Zm58,.25a8.23,8.23,0,0,0-6.63,1.22L209.78,95.86A4,4,0,0,0,208,99.19v57.62a4,4,0,0,0,1.78,3.33l33.78,22.52a8,8,0,0,0,8.58.19,8.33,8.33,0,0,0,3.86-7.17V80A8,8,0,0,0,250,72.25Z\"></path>"},"wallet":{"regular":"<path d=\"M216,64H56a8,8,0,0,1,0-16H192a8,8,0,0,0,0-16H56A24,24,0,0,0,32,56V184a24,24,0,0,0,24,24H216a16,16,0,0,0,16-16V80A16,16,0,0,0,216,64Zm0,128H56a8,8,0,0,1-8-8V78.63A23.84,23.84,0,0,0,56,80H216Zm-48-60a12,12,0,1,1,12,12A12,12,0,0,1,168,132Z\"></path>","duotone":"<path d=\"M224,80V192a8,8,0,0,1-8,8H56a16,16,0,0,1-16-16V56A16,16,0,0,0,56,72H216A8,8,0,0,1,224,80Z\" opacity=\"0.2\"></path><path d=\"M216,64H56a8,8,0,0,1,0-16H192a8,8,0,0,0,0-16H56A24,24,0,0,0,32,56V184a24,24,0,0,0,24,24H216a16,16,0,0,0,16-16V80A16,16,0,0,0,216,64Zm0,128H56a8,8,0,0,1-8-8V78.63A23.84,23.84,0,0,0,56,80H216Zm-48-60a12,12,0,1,1,12,12A12,12,0,0,1,168,132Z\"></path>","bold":"<path d=\"M196,136a16,16,0,1,1-16-16A16,16,0,0,1,196,136Zm40-36v80a32,32,0,0,1-32,32H60a32,32,0,0,1-32-32V60.92A32,32,0,0,1,60,28H192a12,12,0,0,1,0,24H60a8,8,0,0,0-8,8.26v.08A8.32,8.32,0,0,0,60.48,68H204A32,32,0,0,1,236,100Zm-24,0a8,8,0,0,0-8-8H60.48A33.72,33.72,0,0,1,52,90.92V180a8,8,0,0,0,8,8H204a8,8,0,0,0,8-8Z\"></path>","fill":"<path d=\"M216,64H56a8,8,0,0,1,0-16H192a8,8,0,0,0,0-16H56A24,24,0,0,0,32,56V184a24,24,0,0,0,24,24H216a16,16,0,0,0,16-16V80A16,16,0,0,0,216,64Zm-36,80a12,12,0,1,1,12-12A12,12,0,0,1,180,144Z\"></path>"},"warning":{"regular":"<path d=\"M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM222.93,203.8a8.5,8.5,0,0,1-7.48,4.2H40.55a8.5,8.5,0,0,1-7.48-4.2,7.59,7.59,0,0,1,0-7.72L120.52,44.21a8.75,8.75,0,0,1,15,0l87.45,151.87A7.59,7.59,0,0,1,222.93,203.8ZM120,144V104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,180Z\"></path>","duotone":"<path d=\"M215.46,216H40.54C27.92,216,20,202.79,26.13,192.09L113.59,40.22c6.3-11,22.52-11,28.82,0l87.46,151.87C236,202.79,228.08,216,215.46,216Z\" opacity=\"0.2\"></path><path d=\"M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM222.93,203.8a8.5,8.5,0,0,1-7.48,4.2H40.55a8.5,8.5,0,0,1-7.48-4.2,7.59,7.59,0,0,1,0-7.72L120.52,44.21a8.75,8.75,0,0,1,15,0l87.45,151.87A7.59,7.59,0,0,1,222.93,203.8ZM120,144V104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,180Z\"></path>","bold":"<path d=\"M240.26,186.1,152.81,34.23h0a28.74,28.74,0,0,0-49.62,0L15.74,186.1a27.45,27.45,0,0,0,0,27.71A28.31,28.31,0,0,0,40.55,228h174.9a28.31,28.31,0,0,0,24.79-14.19A27.45,27.45,0,0,0,240.26,186.1Zm-20.8,15.7a4.46,4.46,0,0,1-4,2.2H40.55a4.46,4.46,0,0,1-4-2.2,3.56,3.56,0,0,1,0-3.73L124,46.2a4.77,4.77,0,0,1,8,0l87.44,151.87A3.56,3.56,0,0,1,219.46,201.8ZM116,136V104a12,12,0,0,1,24,0v32a12,12,0,0,1-24,0Zm28,40a16,16,0,1,1-16-16A16,16,0,0,1,144,176Z\"></path>","fill":"<path d=\"M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z\"></path>"},"warning-circle":{"regular":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm-8-80V80a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,172Z\"></path>","duotone":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\"0.2\"></path><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm-8-80V80a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,172Z\"></path>","bold":"<path d=\"M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm0,192a84,84,0,1,1,84-84A84.09,84.09,0,0,1,128,212Zm-12-80V80a12,12,0,0,1,24,0v52a12,12,0,0,1-24,0Zm28,40a16,16,0,1,1-16-16A16,16,0,0,1,144,172Z\"></path>","fill":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-8,56a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm8,104a12,12,0,1,1,12-12A12,12,0,0,1,128,184Z\"></path>"},"wave-sine":{"regular":"<path d=\"M239.24,131.4c-22,46.8-41.4,68.6-61.2,68.6-25.1,0-40.73-33.32-57.28-68.6C107.7,103.56,92.9,72,78,72c-16.4,0-36.31,37.21-46.72,59.4a8,8,0,0,1-14.48-6.8C38.71,77.8,58.16,56,78,56c25.1,0,40.73,33.32,57.28,68.6C148.3,152.44,163.1,184,178,184c16.4,0,36.31-37.21,46.72-59.4a8,8,0,0,1,14.48,6.8Z\"></path>","duotone":"<path d=\"M232,128c-52,110.85-78,55.43-104,0ZM24,128H128C102,72.57,76,17.15,24,128Z\" opacity=\"0.2\"></path><path d=\"M239.24,131.4c-22,46.8-41.4,68.6-61.2,68.6-25.1,0-40.73-33.32-57.28-68.6C107.7,103.56,92.9,72,78,72c-16.4,0-36.31,37.21-46.72,59.4a8,8,0,0,1-14.48-6.8C38.71,77.8,58.16,56,78,56c25.1,0,40.73,33.32,57.28,68.6C148.3,152.44,163.1,184,178,184c16.4,0,36.31-37.21,46.72-59.4a8,8,0,0,1,14.48,6.8Z\"></path>","bold":"<path d=\"M242.86,133.1c-23,49-43,70.9-64.82,70.9-27.64,0-43.8-34.44-60.9-70.9C110,117.78,102.53,102,94.92,90.73,88.39,81.09,82.53,76,78,76c-3.82,0-18.24,4.12-43.09,57.1a12,12,0,0,1-21.73-10.2c23-49,43-70.9,64.82-70.9,27.64,0,43.8,34.44,60.9,70.9,7.19,15.32,14.61,31.15,22.22,42.37,6.53,9.64,12.39,14.73,17,14.73,3.82,0,18.24-4.12,43.09-57.1a12,12,0,0,1,21.73,10.2Z\"></path>","fill":"<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm-4.78,91.44c-16.68,35-31.06,50.56-46.65,50.56-19.68,0-31.39-24.56-43.79-50.56C112,113,101,90,91.43,90c-3.74,0-14.37,4-32.21,41.44a8,8,0,0,1-14.44-6.88C61.46,89.59,75.84,74,91.43,74c19.68,0,31.39,24.56,43.79,50.56C144,143,155,166,164.57,166c3.74,0,14.37-4,32.21-41.44a8,8,0,1,1,14.44,6.88Z\"></path>"},"waves":{"regular":"<path d=\"M222.16,177.25a8,8,0,0,1-1,11.25c-17.36,14.39-32.86,19.5-47,19.5-18.58,0-34.82-8.82-49.93-17-25.35-13.76-47.24-25.64-79.07.74a8,8,0,1,1-10.22-12.31c40.17-33.28,70.32-16.92,96.93-2.48,25.35,13.75,47.24,25.63,79.07-.74A8,8,0,0,1,222.16,177.25Zm-11.27-57c-31.83,26.38-53.72,14.5-79.07.74-26.61-14.43-56.76-30.79-96.93,2.49a8,8,0,0,0,10.22,12.31c31.83-26.38,53.72-14.5,79.07-.74,15.11,8.19,31.35,17,49.93,17,14.14,0,29.64-5.11,47-19.5a8,8,0,1,0-10.22-12.31ZM45.11,79.8c31.83-26.37,53.72-14.49,79.07-.74,15.11,8.2,31.35,17,49.93,17,14.14,0,29.64-5.12,47-19.5a8,8,0,1,0-10.22-12.31c-31.83,26.38-53.72,14.5-79.07.74C105.21,50.58,75.06,34.22,34.89,67.5A8,8,0,1,0,45.11,79.8Z\"></path>","duotone":"<path d=\"M216,70.39v112c-72,59.69-104-56.47-176,3.22v-112C112,13.92,144,130.08,216,70.39Z\" opacity=\"0.2\"></path><path d=\"M222.16,177.25a8,8,0,0,1-1,11.25c-17.36,14.39-32.86,19.5-47,19.5-18.58,0-34.82-8.82-49.93-17-25.35-13.76-47.24-25.64-79.07.74a8,8,0,1,1-10.22-12.31c40.17-33.28,70.32-16.92,96.93-2.48,25.35,13.75,47.24,25.63,79.07-.74A8,8,0,0,1,222.16,177.25Zm-11.27-57c-31.83,26.38-53.72,14.5-79.07.74-26.61-14.43-56.76-30.79-96.93,2.49a8,8,0,0,0,10.22,12.31c31.83-26.38,53.72-14.5,79.07-.74,15.11,8.19,31.35,17,49.93,17,14.14,0,29.64-5.11,47-19.5a8,8,0,1,0-10.22-12.31ZM45.11,79.8c31.83-26.37,53.72-14.49,79.07-.74,15.11,8.2,31.35,17,49.93,17,14.14,0,29.64-5.12,47-19.5a8,8,0,1,0-10.22-12.31c-31.83,26.38-53.72,14.5-79.07.74C105.21,50.58,75.06,34.22,34.89,67.5A8,8,0,1,0,45.11,79.8Z\"></path>","bold":"<path d=\"M225.24,174.74a12,12,0,0,1-1.58,16.89C205.49,206.71,189.06,212,174.15,212c-19.76,0-36.86-9.29-51.88-17.44-25.06-13.62-44.86-24.37-74.61.3a12,12,0,1,1-15.32-18.48c42.25-35,75-17.23,101.39-2.92,25.06,13.61,44.86,24.37,74.61-.3A12,12,0,0,1,225.24,174.74Zm-16.9-57.59c-29.75,24.67-49.55,13.91-74.61.3-26.35-14.3-59.14-32.11-101.39,2.92a12,12,0,0,0,15.32,18.48c29.75-24.67,49.55-13.92,74.61-.3,15,8.15,32.12,17.44,51.88,17.44,14.91,0,31.34-5.29,49.51-20.36a12,12,0,0,0-15.32-18.48ZM47.66,82.84c29.75-24.67,49.55-13.92,74.61-.3,15,8.15,32.12,17.44,51.88,17.44,14.91,0,31.34-5.29,49.51-20.36a12,12,0,0,0-15.32-18.48c-29.75,24.67-49.55,13.92-74.61.3-26.35-14.3-59.14-32.11-101.39,2.93A12,12,0,1,0,47.66,82.84Z\"></path>","fill":"<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM197.2,176.87c-13.07,11.18-24.9,15.1-35.64,15.1-14.26,0-26.62-6.92-37.47-13-18.41-10.31-32.95-18.45-54.89.31a8,8,0,1,1-10.4-12.16c30.42-26,54.09-12.76,73.11-2.11,18.41,10.31,33,18.45,54.89-.31a8,8,0,0,1,10.4,12.16Zm0-44c-13.07,11.18-24.9,15.1-35.64,15.1-14.26,0-26.62-6.92-37.47-13-18.41-10.31-32.95-18.45-54.89.31a8,8,0,0,1-10.4-12.16c30.42-26,54.09-12.76,73.11-2.11,18.41,10.31,33,18.45,54.89-.31a8,8,0,1,1,10.4,12.16Zm0-44c-13.07,11.18-24.9,15.1-35.64,15.1-14.26,0-26.62-6.92-37.47-13-18.41-10.31-32.95-18.45-54.89.31A8,8,0,0,1,58.8,79.13c30.42-26,54.09-12.76,73.11-2.11,18.41,10.31,33,18.45,54.89-.31a8,8,0,1,1,10.4,12.16Z\"></path>"},"wrench":{"regular":"<path d=\"M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z\"></path>","duotone":"<path d=\"M224,96a64,64,0,0,1-94.94,56L73,217A24,24,0,0,1,39,183L104,126.94a64,64,0,0,1,80-90.29L144,80l5.66,26.34L176,112l43.35-40A63.8,63.8,0,0,1,224,96Z\" opacity=\"0.2\"></path><path d=\"M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z\"></path>","bold":"<path d=\"M230.47,67.5a12,12,0,0,0-19.26-4.32L172.43,99l-12.68-2.72L157,83.57l35.79-38.78a12,12,0,0,0-4.32-19.26A76.07,76.07,0,0,0,88.41,121.64L30.92,174.18a4.68,4.68,0,0,0-.39.38,36,36,0,0,0,50.91,50.91l.38-.39,52.54-57.49A76.05,76.05,0,0,0,230.47,67.5ZM160,148a51.5,51.5,0,0,1-23.35-5.52,12,12,0,0,0-14.26,2.62L64.31,208.66a12,12,0,0,1-17-17l63.55-58.07a12,12,0,0,0,2.62-14.26A51.5,51.5,0,0,1,108,96a52.06,52.06,0,0,1,52-52h.89L135.17,71.87a12,12,0,0,0-2.91,10.65l5.66,26.35a12,12,0,0,0,9.21,9.21l26.35,5.66a12,12,0,0,0,10.65-2.91L212,95.12c0,.3,0,.59,0,.89A52.06,52.06,0,0,1,160,148Z\"></path>","fill":"<path d=\"M232,96a72,72,0,0,1-100.94,66L79,222.22c-.12.14-.26.29-.39.42a32,32,0,0,1-45.26-45.26c.14-.13.28-.27.43-.39L94,124.94a72.07,72.07,0,0,1,83.54-98.78,8,8,0,0,1,3.93,13.19L144,80l5.66,26.35L176,112l40.65-37.52a8,8,0,0,1,13.19,3.93A72.6,72.6,0,0,1,232,96Z\"></path>"},"x":{"regular":"<path d=\"M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z\"></path>","duotone":"<path d=\"M216,56V200a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40H200A16,16,0,0,1,216,56Z\" opacity=\"0.2\"></path><path d=\"M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z\"></path>","bold":"<path d=\"M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z\"></path>","fill":"<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM181.66,170.34a8,8,0,0,1-11.32,11.32L128,139.31,85.66,181.66a8,8,0,0,1-11.32-11.32L116.69,128,74.34,85.66A8,8,0,0,1,85.66,74.34L128,116.69l42.34-42.35a8,8,0,0,1,11.32,11.32L139.31,128Z\"></path>"}};
const styles="* {\n  box-sizing: border-box;\n}\n.original-root {\n  --rail: 226px;\n  font:\n    14px/1.5 -apple-system,\n    BlinkMacSystemFont,\n    \"Segoe UI\",\n    \"PingFang SC\",\n    \"Microsoft YaHei\",\n    sans-serif;\n  color: var(--ink);\n  font-variant-numeric: tabular-nums;\n  -webkit-font-smoothing: antialiased;\n}\n.original-body,\nh1,\nh2,\nh3,\np,\ndl,\ndd {\n  margin: 0;\n}\nh1,\nh2,\nh3,\nb,\nstrong {\n  font-weight: 600;\n}\nh1 {\n  font-size: 25px;\n  letter-spacing: -0.6px;\n}\nh2 {\n  font-size: 16px;\n  letter-spacing: -0.2px;\n}\nh3 {\n  font-size: 15px;\n}\nspan,\ntd,\ndd,\np {\n  overflow-wrap: anywhere;\n}\nsmall {\n  font-size: 12px;\n  color: var(--muted);\n  font-weight: 400;\n}\nbutton,\ninput,\ntextarea,\nselect {\n  font: inherit;\n  color: inherit;\n  min-width: 0;\n}\nbutton,\ninput,\ntextarea,\nselect,\n.find {\n  border-radius: 8px;\n  border: 1px solid;\n  font-size: 13px;\n}\nbutton,\n.find {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n}\nbutton,\nselect {\n  min-height: 36px;\n  padding: 7px 13px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n}\nbutton {\n  justify-content: center;\n  transition:\n    background-color 0.14s,\n    color 0.14s,\n    border-color 0.14s;\n}\n\nbutton:disabled {\n  opacity: 0.46;\n  cursor: default;\n}\ninput,\ntextarea {\n  padding: 9px 11px;\n  line-height: 1.5;\n}\n\ntextarea {\n  resize: vertical;\n  width: 100%;\n}\ninput[type=\"search\"]::-webkit-search-cancel-button {\n  cursor: pointer;\n}\n:focus-visible,\n.find:focus-within {\n  outline: 2px solid var(--accent);\n  outline-offset: 2px;\n}\n[hidden] {\n  display: none !important;\n}\nbutton svg,\n.sample svg,\n.find svg,\n.date-note svg {\n  flex-shrink: 0;\n}\n\nbutton.plain,\n.icon-btn,\nnav button,\n.explain,\n.keys button,\n.ticket,\n.tabs button,\n.role-list button,\n.points button {\n  background: transparent;\n  border: 0;\n  box-shadow: none;\n}\nbutton.plain {\n  padding: 0;\n  min-height: 0;\n  border-radius: 4px;\n}\nbutton.plain:hover:enabled {\n  color: var(--accent);\n  background: transparent;\n}\n.icon-btn {\n  padding: 6px;\n  min-width: 32px;\n  min-height: 32px;\n}\n.spacer {\n  flex: 1;\n}\n.count {\n  font-size: 12px;\n  font-weight: 500;\n  border-radius: 6px;\n  min-width: 21px;\n  text-align: center;\n  padding: 1px 6px;\n}\n.dot {\n  width: 9px;\n  height: 9px;\n  flex: none;\n  background: var(--color);\n  border-radius: 3px;\n}\n.mark,\n.avatar {\n  display: inline-grid;\n  place-items: center;\n  flex: none;\n  width: 30px;\n  height: 30px;\n  border-radius: 8px;\n}\n.mark {\n  background: var(--color);\n  color: white;\n}\n.mark svg {\n  stroke-width: 2.3;\n}\n.avatar {\n  font-size: 13px;\n  font-weight: 600;\n  border-radius: 50%;\n}\n.client {\n  display: flex;\n  align-items: center;\n  gap: 11px;\n  font-weight: 500;\n  font-size: 14px;\n  color: var(--ink);\n}\n\n/* Navigation */\n#rail {\n  position: fixed;\n  inset: 0 auto 0 0;\n  display: flex;\n  flex-direction: column;\n  width: var(--rail);\n  border-right: 1px solid var(--line);\n  padding: 0 14px;\n  overflow: auto;\n}\n.brand {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  font-size: 24px;\n  letter-spacing: -1px;\n  font-weight: 700;\n  height: 70px;\n  flex: none;\n  padding: 0 10px;\n}\n.search {\n  width: 100%;\n  justify-content: flex-start;\n  padding: 7px 10px;\n  color: var(--muted);\n  margin: 12px 0 2px;\n}\nkbd {\n  margin-left: auto;\n  border: 1px solid var(--line);\n  line-height: 17px;\n  font-family: inherit;\n  font-size: 11px;\n  border-radius: 4px;\n  padding: 0 4px;\n  white-space: nowrap;\n}\nnav {\n  padding-bottom: 18px;\n}\n.section-label {\n  font-size: 12px;\n  font-weight: 500;\n  padding: 0 12px;\n  margin: 29px 0 9px;\n}\nnav button,\n.explain {\n  width: 100%;\n  justify-content: flex-start;\n  gap: 11px;\n  padding: 10px 12px;\n  margin-bottom: 3px;\n  font-size: 14px;\n}\n\nnav button[aria-current],\nnav button[aria-current]:hover:enabled {\n  font-weight: 600;\n}\nnav .count,\n.explain > svg:last-child {\n  margin-left: auto;\n}\n\n.rail-bottom {\n  margin-top: auto;\n  padding-bottom: 10px;\n}\n.role-list small,\n#suggest small {\n  display: block;\n  margin-top: 2px;\n}\n#workspace {\n  margin-left: var(--rail);\n}\n#top {\n  height: 62px;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 0 34px 0 25px;\n  border-bottom: 1px solid var(--line);\n  color: var(--muted);\n  font-size: 13px;\n}\n\n.divider {\n  height: 16px;\n  width: 1px;\n  background: var(--line);\n  margin-right: 4px;\n}\n.role-label {\n  color: var(--ink);\n  gap: 5px;\n}\n.btn-small {\n  padding: 6px 11px;\n  min-height: 32px;\n  color: var(--ink);\n}\n.sample,\n.date-note {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--muted);\n  font-size: 12px;\n  white-space: nowrap;\n}\n.sample {\n  margin-right: 5px;\n}\n.compact {\n  display: none;\n}\n.collapsed #rail {\n  display: none;\n}\n.collapsed #workspace {\n  margin-left: 0;\n}\n.collapsed .compact {\n  display: inline-flex;\n}\n\n/* Analytics */\n#main {\n  width: 100%;\n  margin: auto;\n  padding: 28px clamp(24px, 2.75vw, 48px) 40px;\n}\n.page-head,\n.card-top,\n.card-head,\n.total,\n.stage-head,\n.sheet-head,\n.fields-head,\n.plan-title {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n}\n.page-head {\n  margin-bottom: 24px;\n}\n.actions {\n  display: flex;\n  gap: 10px;\n}\n.card {\n  border: 1px solid var(--line);\n  box-shadow: var(--shadow);\n  border-radius: 15px;\n  min-width: 0;\n}\n.trend,\n.breakdown {\n  padding: 22px 24px 17px;\n}\n.card-top {\n  align-items: baseline;\n}\n.headline {\n  display: flex;\n  align-items: center;\n  font-size: 12px;\n  color: var(--muted);\n  gap: 7px;\n  margin-top: 6px;\n}\n.headline strong {\n  font-size: 35px;\n  color: var(--ink);\n  font-weight: 630;\n  letter-spacing: -1.35px;\n  line-height: 1.36;\n  margin-right: 5px;\n}\n.delta,\n.type {\n  font-weight: 500;\n  border-radius: 6px;\n  padding: 2px 7px;\n  display: inline-flex;\n  align-items: center;\n  font-size: 12px;\n  gap: 2px;\n}\n\n.legend {\n  display: flex;\n  gap: 17px;\n  align-items: center;\n  margin: 12px 0 12px;\n  font-size: 12px;\n  color: var(--muted);\n}\n.legend span {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n}\n.legend span:before {\n  content: \"\";\n  width: 17px;\n  border-top: 2.5px solid var(--accent);\n}\n.legend span + span:before {\n  border-top: 2px dashed;\n}\n.plot {\n  height: clamp(215px, 25vh, 310px);\n  position: relative;\n  overflow: hidden;\n}\n.plot text {\n  font-size: 11.5px;\n}\n.points {\n  position: absolute;\n  top: 0;\n  bottom: 21px;\n  display: flex;\n}\n.points button {\n  flex: 1;\n  padding: 0;\n  border-radius: 0;\n  cursor: crosshair;\n}\n.points button:hover:enabled {\n  background: none;\n}\n.points button:focus-visible {\n  outline-offset: -2px;\n}\n.tip,\n.guide {\n  position: absolute;\n  pointer-events: none;\n  z-index: 1;\n}\n.tip {\n  display: grid;\n  gap: 5px;\n  top: 6px;\n  font-size: 12px;\n  width: 142px;\n  padding: 10px;\n  border-radius: 8px;\n}\n.tip div {\n  display: flex;\n  justify-content: space-between;\n}\n\n.guide {\n  width: 0;\n  top: 12px;\n  bottom: 31px;\n  border-left: 1px dashed;\n}\n.guide i {\n  position: absolute;\n  left: -6px;\n  width: 10px;\n  height: 10px;\n  background: var(--accent);\n  border: 2px solid;\n  border-radius: 10px;\n}\n.breakdown,\n.split {\n  display: flex;\n  flex-direction: column;\n}\n.split {\n  flex: 1;\n  justify-content: space-around;\n  gap: 12px;\n  margin-top: 18px;\n}\n.donut {\n  position: relative;\n  width: clamp(150px, 19vh, 203px);\n  margin: auto;\n}\n.donut svg {\n  display: block;\n  width: 100%;\n  overflow: visible;\n}\n.donut circle {\n  cursor: pointer;\n  transition: stroke-width 0.15s;\n}\n.donut circle:hover {\n  stroke-width: 26px;\n}\n.donut > div {\n  position: absolute;\n  inset: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex-direction: column;\n  pointer-events: none;\n  font-size: 12px;\n  color: var(--muted);\n}\n.donut b {\n  font-size: 29px;\n  font-weight: 630;\n  color: var(--ink);\n  line-height: 1.25;\n}\n.keys {\n  display: grid;\n  gap: 2px;\n}\n.keys button {\n  justify-content: flex-start;\n  gap: 9px;\n  min-height: 34px;\n  padding-block: 6px;\n  font-weight: 400;\n}\n.keys strong {\n  margin-left: auto;\n  font-weight: 550;\n}\n.keys button span:last-child {\n  width: 45px;\n  text-align: right;\n  color: var(--muted);\n}\n\n/* Ledger */\n.card-head {\n  padding: 19px 23px;\n}\n.link {\n  color: var(--accent);\n  gap: 5px;\n}\n.table-wrap {\n  overflow-x: auto;\n  border-radius: 0 0 15px 15px;\n}\ntable {\n  border-collapse: collapse;\n  width: 100%;\n  white-space: nowrap;\n  text-align: left;\n  font-size: 13px;\n}\nth,\ntd {\n  padding: 0 12px;\n  border-bottom: 1px solid var(--hair);\n}\nth {\n  font-size: 12px;\n  font-weight: 500;\n  color: var(--muted);\n  border-top: 1px solid var(--hair);\n  height: 38px;\n}\ntd {\n  height: 55px;\n}\nth:first-child,\ntd:first-child {\n  padding-left: 23px;\n  width: 28%;\n}\nth:last-child,\ntd:last-child {\n  padding-right: 21px;\n  text-align: right;\n  width: 38px;\n}\nth:nth-last-child(2),\ntd:nth-last-child(2) {\n  text-align: right;\n}\ntd:nth-last-child(2) {\n  font-weight: 550;\n  color: var(--ink);\n  font-size: 14px;\n}\ntr:last-child td {\n  border-bottom: none;\n}\ntbody tr {\n  cursor: pointer;\n}\n\ntd svg {\n  vertical-align: middle;\n}\nth button {\n  font-size: 12px;\n}\n.filters,\n.tabs {\n  display: flex;\n  gap: 10px;\n  align-items: center;\n  padding: 16px 22px;\n  flex-wrap: wrap;\n}\n.filters .plain {\n  color: var(--muted);\n  margin-left: auto;\n}\n.find {\n  padding: 0 10px;\n  color: var(--muted);\n  max-width: 100%;\n}\n.find input {\n  width: 100%;\n  border: 0;\n  padding: 8px 0;\n  outline: 0;\n  box-shadow: none;\n  background: none;\n  color: var(--ink);\n}\n.total {\n  padding: 0 23px 14px;\n  font-size: 12px;\n  color: var(--muted);\n  flex-wrap: wrap;\n}\n.total b {\n  font-size: 14px;\n  color: var(--ink);\n}\n#suggest {\n  max-height: min(420px, 46dvh);\n  overflow-y: auto;\n  overscroll-behavior: contain;\n}\n.empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 16px;\n  padding: 60px 12px;\n  color: var(--muted);\n  font-size: 13px;\n}\n\n.case h2,\n.detail h3 {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  font-size: 19px;\n  margin-bottom: 22px;\n}\n.case h3,\n.case label {\n  font-weight: 550;\n  font-size: 14px;\n  margin-top: 25px;\n}\n.case p {\n  margin: 8px 0;\n  white-space: pre-wrap;\n}\n.case textarea {\n  margin: 5px 0 14px;\n  font-size: 14px;\n}\n.case dl,\n.detail dl {\n  background: var(--soft);\n  border: 0;\n  padding: 16px 19px;\n  border-radius: 10px;\n  margin-bottom: 20px;\n}\n.case dt,\n.detail dt {\n  min-width: 78px;\n}\n.case dd,\n.detail dd {\n  color: var(--ink);\n  font-weight: 500;\n}\n/* Dialogs and layout planner */\nhtml:has(dialog[open]) {\n  overflow: hidden;\n}\ndialog {\n  padding: 0;\n  border: 0;\n  border-radius: 17px;\n  color: inherit;\n  width: min(490px, 95vw);\n  max-width: 96vw;\n  max-height: 92dvh;\n  overscroll-behavior: contain;\n}\ndialog::backdrop {\n  backdrop-filter: blur(3px);\n}\n.sheet-head,\nfooter {\n  padding: 15px 23px;\n  border-bottom: 1px solid var(--line);\n  position: sticky;\n  top: 0;\n  z-index: 2;\n}\n.sheet-head h2 {\n  font-size: 17px;\n}\nfooter {\n  display: flex;\n  justify-content: flex-end;\n  gap: 10px;\n  bottom: 0;\n  top: auto;\n  border: none;\n  border-top: 1px solid var(--line);\n}\nfooter .plain {\n  margin-right: auto;\n  color: var(--muted);\n}\ndialog nav {\n  padding: 0 16px 18px;\n}\n.role-list {\n  padding: 12px;\n}\n.role-list button,\n#suggest button.plain {\n  width: 100%;\n  text-align: left;\n  justify-content: flex-start;\n  padding: 13px;\n  gap: 14px;\n  font-size: 14px;\n}\n.role-list button > svg:last-child,\n#suggest button b {\n  margin-left: auto;\n}\n\n.search-box .find {\n  width: 100%;\n  margin-bottom: 10px;\n}\n#suggest button b {\n  font-size: 13px;\n}\n.planner {\n  width: min(950px, 95vw);\n}\n.editor {\n  display: grid;\n  grid-template-columns: 1.08fr 1fr;\n}\n.editor > * {\n  min-width: 0;\n}\n.editor form {\n  border-right: 1px solid var(--line);\n}\n.plan,\n.editor form {\n  padding: 22px 26px;\n}\n.editor .plan,\n.editor form {\n  overflow: auto;\n  max-height: min(66dvh, 680px);\n}\n.plan svg {\n  display: block;\n}\n.plan p,\n.editor p {\n  font-size: 13px;\n  line-height: 1.7;\n  color: var(--muted);\n  margin-bottom: 17px;\n}\n.plan svg + p {\n  margin-top: 14px;\n}\n.plan-title {\n  margin: 0 0 15px;\n}\n.plan-title h3 {\n  font-size: 18px;\n}\n.plan-title span {\n  background: var(--tint);\n  font-size: 12px;\n  padding: 3px 9px;\n  border-radius: 6px;\n}\ndl {\n  border-top: 1px solid var(--line);\n  padding-top: 15px;\n  display: grid;\n  gap: 13px;\n}\ndl div {\n  display: flex;\n  gap: 12px;\n  font-size: 13px;\n  line-height: 1.6;\n}\n\ndt {\n  color: var(--muted);\n  flex: none;\n  min-width: 36px;\n}\n.warning {\n  border-radius: 7px;\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  font-size: 13px;\n  padding: 10px;\n  margin: 12px 0;\n}\n.warning svg {\n  flex: none;\n  margin-top: 2px;\n}\n.fields-head {\n  margin: 20px 0 12px;\n  padding-top: 18px;\n  border-top: 1px solid var(--line);\n}\n.fields-head button {\n  font-size: 12px;\n  color: var(--muted);\n}\n.field-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 14px;\n}\n.field-grid .span {\n  grid-column: 1/-1;\n}\n.field-grid label,\n.detail label,\n.case label {\n  display: grid;\n  gap: 5px;\n  font-size: 13px;\n  font-weight: 500;\n}\n.field-grid input,\n.field-grid select,\n.detail select {\n  font-weight: 400;\n  width: 100%;\n  height: 38px;\n}\n#notice {\n  position: fixed;\n  bottom: 23px;\n  left: 50%;\n  border-radius: 10px;\n  padding: 11px 16px;\n  font-size: 13px;\n  transform: translate(-50%, 20px);\n  opacity: 0;\n  transition: 0.15s ease;\n  pointer-events: none;\n  white-space: nowrap;\n  z-index: 10;\n}\n#notice.visible {\n  transform: translate(-50%, 0);\n  opacity: 1;\n}\n\n@media (max-width: 980px) {\n  #rail {\n    display: none;\n  }\n  .compact {\n    display: inline-flex;\n  }\n}\n@media (max-width: 760px) {\n  #main {\n    padding: 20px 16px 28px;\n  }\n  #top {\n    padding: 0 16px 0 10px;\n    gap: 8px;\n    height: 56px;\n  }\n  .sample,\n  .crumb,\n  .divider,\n  #top > svg {\n    display: none;\n  }\n  h1 {\n    font-size: 21px;\n  }\n  .page-head {\n    margin-bottom: 17px;\n    gap: 8px;\n  }\n  .actions {\n    gap: 6px;\n  }\n  .actions button {\n    padding: 7px 10px;\n    gap: 5px;\n  }\n  .editor {\n    display: block;\n  }\n  h2 {\n    font-size: 15px;\n  }\n  .date-note {\n    font-size: 11px;\n  }\n  .legend {\n    margin: 11px 0 8px;\n  }\n  .filters {\n    padding: 15px 14px;\n    gap: 8px;\n  }\n  .filters .find {\n    width: 100%;\n  }\n  .total {\n    padding: 0 14px 12px;\n    gap: 5px;\n  }\n  td,\n  th {\n    padding: 0 7px;\n  }\n  td:first-child,\n  th:first-child {\n    padding-left: 14px;\n    width: auto;\n  }\n  td:nth-child(2),\n  th:nth-child(2),\n  td:nth-child(4),\n  th:nth-child(4) {\n    display: none;\n  }\n  td:nth-last-child(2) {\n    font-size: 13px;\n  }\n  td:last-child,\n  th:last-child {\n    padding-right: 12px;\n    width: 24px;\n  }\n  .client {\n    font-size: 13px;\n    gap: 7px;\n  }\n  .mark {\n    width: 26px;\n    height: 26px;\n  }\n  .client span {\n    white-space: normal;\n  }\n  #stage-filter {\n    display: block;\n    margin-bottom: 13px;\n    width: 100%;\n  }\n  .sheet-head,\n  footer {\n    padding: 12px 14px;\n    gap: 7px;\n  }\n  .sheet-head h2 {\n    font-size: 16px;\n  }\n  .plan,\n  .editor form,\n  .case {\n    padding: 17px;\n  }\n  .editor form {\n    border: 0;\n    border-bottom: 1px solid var(--line);\n  }\n  .editor .plan,\n  .editor form {\n    max-height: none;\n    overflow: visible;\n  }\n  .planner footer button {\n    font-size: 12px;\n    gap: 4px;\n  }\n  .planner footer button:not(.plain) {\n    padding: 7px;\n  }\n  .planner footer button svg {\n    display: none;\n  }\n  .field-grid {\n    gap: 10px;\n  }\n  .role-list button {\n    padding: 11px;\n  }\n  .icon-btn {\n    min-width: 36px;\n    min-height: 36px;\n  }\n}\n@media (max-width: 365px) {\n  #main {\n    padding: 16px 10px;\n  }\n  .actions button svg {\n    display: none;\n  }\n  .btn-small svg {\n    display: none;\n  }\n  .date-note {\n    font-size: 10px;\n  }\n  .type {\n    padding: 1px 4px;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  * {\n    transition: none !important;\n  }\n}\n\n#result {\n  scroll-margin-top: 56px;\n}\n.mobile-sample {\n  display: none;\n  font-size: 11px;\n  font-weight: 400;\n  color: var(--muted);\n  letter-spacing: 0;\n}\n.receipt-count {\n  border-left: 1px solid var(--line);\n  margin-left: 4px;\n  padding-left: 11px;\n}\n@media (max-width: 1120px) {\n  .receipt-count {\n    display: none;\n  }\n}\n@media (max-width: 760px) {\n  .mobile-sample {\n    display: block;\n  }\n  .donut b {\n    font-size: clamp(15px, 4.4vw, 22px);\n  }\n  .editor p {\n    margin-bottom: 14px;\n  }\n}\n@media (min-width: 761px) {\n  .planner .compact {\n    display: none;\n  }\n}\n@media (max-width: 365px) {\n  .planner footer button {\n    font-size: 11px;\n  }\n}\n.original-root {\n  --rail: 222px;\n  --gap: 18px;\n  --edge: clamp(20px, 1.9vw, 38px);\n}\n\n#rail {\n  border: 0;\n  background: transparent;\n  padding: 0 16px;\n}\n#workspace {\n  border-radius: 17px 0 0 0;\n  border: 1px solid;\n  border-right: 0;\n  margin-top: 8px;\n  min-height: calc(100dvh - 8px);\n}\n#main {\n  margin: 0;\n  max-width: none;\n  padding: 24px var(--edge) 30px;\n}\n#content {\n  container-type: inline-size;\n  container-name: surface;\n}\n#top {\n  padding: 0 var(--edge) 0 calc(var(--edge) - 6px);\n  height: 60px;\n  gap: 12px;\n}\n#top .search {\n  margin: 0;\n  width: clamp(190px, 16vw, 300px);\n  min-height: 33px;\n  padding: 5px 9px;\n}\n\n#top .sample {\n  margin: 0 2px 0 7px;\n}\n\n.brand {\n  font-size: 23px;\n  height: 72px;\n  padding-left: 6px;\n  gap: 9px;\n}\n.brand svg {\n  width: 30px;\n  height: 30px;\n}\n.workspace-switch {\n  flex: none;\n  width: 100%;\n  justify-content: flex-start;\n  gap: 10px;\n  padding: 10px 11px;\n  text-align: left;\n  border-radius: 11px;\n  border-color: var(--line);\n  font-size: 14px;\n  font-weight: 550;\n}\n.workspace-switch small {\n  display: block;\n}\n\n.workspace-switch .avatar {\n  width: 34px;\n  height: 34px;\n}\n.workspace-switch > svg:last-child,\nnav button > svg:nth-child(2) {\n  margin-left: auto;\n  color: var(--muted);\n}\n.template-target {\n  display: inline-flex;\n  align-items: center;\n  margin-left: auto;\n  gap: 6px;\n  color: var(--muted);\n}\n.template-live {\n  color: var(--accent);\n  white-space: nowrap;\n  background: var(--tint);\n  padding: 1px 5px;\n  font-size: 11px;\n  line-height: 16px;\n  border-radius: 5px;\n}\n@media (min-width: 981px) and (max-width: 1160px) {\n  #rail .template-live {\n    display: none;\n  }\n}\n.section-label {\n  margin: 25px 0 8px;\n}\nnav button {\n  gap: 12px;\n  padding: 9px 12px;\n  font-size: 13.5px;\n  min-height: 39px;\n  border: 1px solid transparent;\n  margin-bottom: 2px;\n}\nnav button[aria-current],\nnav button[aria-current]:hover:enabled {\n  border-color: var(--line);\n  color: var(--ink);\n}\nnav button[aria-current] > svg:first-child,\nnav button[aria-current] > svg:last-child {\n  color: var(--accent);\n}\nnav [aria-current] .count {\n  background: var(--tint);\n  color: var(--accent);\n}\n.page-head {\n  margin-bottom: 20px;\n}\n.page-head h1 {\n  font-size: clamp(22px, 1.6vw, 26px);\n  letter-spacing: -0.4px;\n  font-weight: 620;\n}\n\nbutton.primary:disabled {\n  opacity: 0.46;\n}\n.actions {\n  align-items: center;\n  gap: 9px;\n}\n.date-control {\n  display: flex;\n  position: relative;\n  align-items: center;\n}\n.date-control > svg {\n  position: absolute;\n  left: 12px;\n  pointer-events: none;\n}\n[data-orbit] select#period {\n  padding-left: 36px;\n}\n.card {\n  border-radius: 13px;\n  box-shadow: var(--shadow);\n}\n.month {\n  display: block;\n  width: 100%;\n  text-align: left;\n  border-color: var(--line);\n  border-radius: 12px;\n  padding: 13px;\n  margin-bottom: 11px;\n  white-space: normal;\n}\n.month span {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 12px;\n}\n.month span > svg:last-child {\n  margin-left: auto;\n  color: var(--muted);\n}\n.month b {\n  font-size: 21px;\n  display: block;\n  padding: 7px 0 6px;\n  letter-spacing: -0.5px;\n}\n.month small {\n  font-size: 11.5px;\n}\n.ticks {\n  mask: repeating-linear-gradient(90deg, currentColor 0 3px, transparent 3px 6px);\n  height: 19px;\n  margin-bottom: 6px;\n}\n.ticks i {\n  display: block;\n  background: var(--accent);\n  height: 100%;\n}\n.swatch-mini {\n  margin-left: auto;\n  width: 12px;\n  height: 12px;\n  background: var(--accent);\n  border-radius: 50%;\n  box-shadow: 0 0 0 3px var(--tint);\n}\n.rail-bottom {\n  padding-bottom: 15px;\n}\n.explain {\n  font-size: 13px;\n}\n.segmented {\n  border-radius: 9px;\n  display: inline-flex;\n  gap: 2px;\n  padding: 3px;\n  align-items: stretch;\n}\n.segmented button {\n  background: none;\n  border: 1px solid transparent;\n  box-shadow: none;\n  min-height: 29px;\n  padding: 4px 9px;\n  border-radius: 7px;\n  font-size: 12.5px;\n  gap: 6px;\n}\n.tit {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  font-size: 15px;\n  font-weight: 580;\n}\n.tit > svg {\n  flex: none;\n}\nbutton.link {\n  color: var(--accent);\n}\n.tiny-tag {\n  background: var(--soft);\n  color: var(--muted);\n  border: 1px solid var(--hair);\n  padding: 2px 6px;\n  border-radius: 5px;\n  font-size: 11px;\n}\nbutton:focus-visible {\n  outline-offset: 1px;\n}\n@media (min-width: 1650px) {\n  .original-root {\n    --rail: 242px;\n    --gap: 22px;\n  }\n  #rail {\n    padding: 0 19px;\n  }\n  nav button {\n    font-size: 14px;\n    min-height: 42px;\n  }\n  #main {\n    padding-top: 28px;\n  }\n  .page-head {\n    margin-bottom: 23px;\n  }\n}\n@media (min-width: 2200px) {\n  .original-root {\n    --rail: 264px;\n    --edge: 36px;\n  }\n  #top {\n    height: 66px;\n  }\n  .tit {\n    font-size: 16px;\n  }\n}\n@media (max-width: 1160px) {\n  .original-root {\n    --rail: 190px;\n    --gap: 14px;\n  }\n  #rail {\n    padding: 0 10px;\n  }\n  #top .sample {\n    display: none;\n  }\n}\n@media (max-width: 980px) {\n  .original-root {\n    --rail: 0px;\n  }\n  #workspace {\n    margin: 0;\n    border: 0;\n    border-radius: 0;\n    min-height: 100dvh;\n  }\n}\n@media (max-width: 760px) {\n  .original-root {\n    --edge: 15px;\n  }\n  #main {\n    padding-top: 17px;\n  }\n  #top {\n    gap: 7px;\n    height: 55px;\n  }\n  #top .search {\n    border: 0;\n    box-shadow: none;\n    width: auto;\n    padding: 7px;\n  }\n  #top .search span,\n  #top .search kbd,\n  #top [data-do=\"appearance\"] {\n    display: none;\n  }\n  .page-head {\n    margin-bottom: 16px;\n    flex-wrap: wrap;\n    row-gap: 12px;\n  }\n  .page-head h1 {\n    font-size: 20px;\n  }\n  .actions {\n    gap: 7px;\n    flex-wrap: wrap;\n  }\n  .actions button {\n    padding: 7px 10px;\n  }\n  .card {\n    border-radius: 12px;\n  }\n  .segmented button {\n    min-height: 33px;\n  }\n}\n@media (max-width: 380px) {\n  #top {\n    gap: 3px;\n  }\n  .date-control svg {\n    display: none;\n  }\n  [data-orbit] select#period {\n    padding-left: 10px;\n  }\n}\n@media (min-width: 981px) and (max-height: 750px) {\n  .month {\n    display: none;\n  }\n  .section-label {\n    margin-top: 17px;\n  }\n}\n@media (max-width: 365px) {\n  .planner .field-grid {\n    grid-template-columns: 1fr;\n  }\n}\n#examples,\n.plan-title span {\n  color: var(--accent);\n}\n.planner {\n  width: min(1130px, 95vw);\n}\n.planner .sheet-head,\n.planner footer {\n  padding-block: 14px;\n}\n.plan-title h3 {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n}\n.plan-title h3 svg,\n.editor .tit svg {\n  color: var(--accent);\n}\n.planner .editor > form > h3 {\n  margin-bottom: 17px;\n}\n.planner .fields-head {\n  margin: 18px 0 10px;\n  padding-top: 14px;\n}\n\n.planner .field-grid :is(input, select) {\n  color: var(--ink);\n  font-size: 13.5px;\n}\n.planner .field-grid input::placeholder {\n  font-size: 13px;\n}\n.planner .field-grid label {\n  gap: 6px;\n}\n.more-fields {\n  margin-top: 12px;\n}\n.more-fields summary {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  cursor: pointer;\n  color: var(--accent);\n  font-size: 13px;\n  padding: 8px 12px;\n  margin-inline: -10px;\n  border-radius: 8px;\n  font-weight: 500;\n  list-style: none;\n}\n:is(.more-fields, .component-plan) summary:is(:hover, :focus-visible) {\n  background: var(--orbit-hover);\n  outline-offset: -2px;\n}\n.more-fields summary::-webkit-details-marker {\n  display: none;\n}\n.more-fields[open] summary svg,\n.planner #profile-toggle[aria-expanded=\"true\"] svg {\n  transform: rotate(90deg);\n}\n.more-fields[open] summary {\n  margin-bottom: 7px;\n}\n.planner .plan-preferences {\n  min-width: 0;\n  padding-block: 2px;\n  border-block: 1px solid var(--line);\n}\n.planner #profile-toggle {\n  margin-left: -10px;\n  padding-inline: 12px;\n  gap: 6px;\n  color: var(--accent);\n}\n.planner #profile-details {\n  margin-top: 7px;\n}\n.planner .profile-exclude {\n  display: grid;\n  gap: 5px 10px;\n  grid-template-columns: repeat(auto-fit, minmax(max(94px, 20%), 1fr));\n}\n.planner .profile-exclude strong {\n  grid-column: 1/-1;\n  font-size: 13px;\n  font-weight: 500;\n}\n.planner .profile-exclude label {\n  display: flex;\n  align-items: center;\n  min-height: 28px;\n  cursor: pointer;\n}\n.planner .profile-exclude input[type=checkbox] {\n  width: 15px;\n  height: 15px;\n  margin: 0;\n  padding: 0;\n  accent-color: var(--accent);\n}\n.planner .profile-actions {\n  margin-top: 14px;\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n  justify-content: flex-end;\n}\n.planner .profile-actions [hidden] {\n  display: none;\n}\n.planner #profile-note {\n  display: block;\n  color: var(--muted);\n  font-size: 12px;\n  line-height: 1.6;\n  margin: 8px 0 12px;\n  overflow-wrap: anywhere;\n}\n.plan :is(.plan-visual, .revision-result) {\n  font-size: 13px;\n  line-height: 1.65;\n  overflow-wrap: anywhere;\n  margin-bottom: 18px;\n  border-block: 1px solid var(--line);\n  padding: 14px 0 8px;\n}\n.plan .revision-direction dl {\n  gap: 6px;\n  border: 0;\n  padding: 2px 0 8px;\n}\n.plan .revision-verify {\n  margin: 8px 0 6px;\n}\n.plan .visual-name,\n.plan .profile-sample {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 6px 12px;\n}\n.plan .visual-name strong {\n  font-size: 15px;\n}\n.plan .visual-name small {\n  color: var(--muted);\n  font-size: 12px;\n}\n.plan .profile-sample {\n  background: var(--surface);\n  padding: calc(var(--expr-row) + 4px) 14px;\n  border-radius: var(--expr-radius);\n  border: 1px solid var(--line);\n  font-size: var(--expr-title);\n  line-height: 1.25;\n  margin-block: 10px;\n  font-variant-numeric: tabular-nums;\n}\n.plan .profile-sample :is(strong,b) {\n  font-family: var(--expr-numeric);\n  font-weight: var(--expr-weight);\n  letter-spacing: var(--expr-tracking);\n}\n.plan .profile-sample strong {\n  font-size: var(--expr-figure);\n  margin-left: auto;\n}\n.plan .profile-sample b {\n  font-size: var(--expr-muted-figure);\n  color: var(--muted);\n}\n.plan .plan-lead {\n  margin-bottom: 10px;\n}\n.plan .plan-visual nav {\n  padding: 0;\n}\n.plan .plan-rows, .plan .plan-rows span {\n  display: grid;\n  gap: 4px;\n}\n.plan .plan-rows span {\n  grid-auto-flow: column;\n  grid-auto-columns: minmax(0,1fr);\n}\n.plan .plan-rows b {\n  padding: 6px 9px;\n  border: 1px solid var(--line);\n  background: var(--soft);\n  border-radius: 5px;\n  text-align: center;\n  font-size: 12px;\n  font-weight: 500;\n}\n.plan :is(.visual-review, .revision-direction) summary {\n  color: var(--accent);\n  cursor: pointer;\n  padding-block: 6px;\n}\n.plan :is(.visual-review, .revision-direction) summary:hover {\n  text-decoration: underline;\n  text-underline-offset: 3px;\n}\n.plan .visual-review dl > div {\n  display: block;\n}\n.plan .visual-review ol {\n  padding-left: 1.4em;\n  margin-block: 10px;\n}\n.plan .visual-review li + li {\n  margin-top: 5px;\n}\n@media (max-width: 854px) {\n  .plan .profile-sample span { flex-basis: 100%; }\n  .plan .profile-sample strong { margin-left: 0; }\n}\n.recipe {\n  display: flex;\n  gap: 7px;\n  flex-wrap: wrap;\n  margin: 0 0 18px;\n}\n.recipe span {\n  border-radius: 6px;\n  border: 1px solid;\n  padding: 4px 9px;\n  font-size: 12px;\n}\n.plan > svg {\n  border: 1px solid;\n  border-radius: 11px;\n}\n.plan-title span {\n  font-weight: 500;\n}\n.planner .plan p {\n  margin-bottom: 12px;\n}\n.planner .plan dl > div {\n  gap: 10px;\n}\n\n@media (min-width: 761px) {\n  .planner .editor {\n    grid-template-columns: 1.04fr 1fr;\n  }\n  .planner .editor > form,\n  .planner .plan {\n    max-height: min(74dvh, 850px);\n    padding: 24px 28px;\n  }\n\n  .planner .field-grid {\n    gap: 15px 16px;\n  }\n}\n@media (min-width: 1640px) {\n  .planner {\n    width: min(1290px, 82vw);\n  }\n  .planner .editor > form,\n  .planner .plan {\n    padding: 28px 34px;\n  }\n  .planner :is(dd, dt, .plan p, .field-grid label) {\n    font-size: 14px;\n  }\n  .planner .plan dl {\n    gap: 15px;\n  }\n}\n@media (max-width: 760px) {\n  .planner .editor {\n    display: block;\n  }\n  .planner .sheet-head,\n  .planner footer {\n    padding-block: 10px;\n  }\n\n}\n@media (max-width: 374px) {\n  .planner .field-grid,\n  #new-lead .field-grid {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\ndialog > nav {\n  padding: 0 14px 18px;\n}\ndialog > nav .section-label {\n  margin-top: 12px;\n}\n\n.plan-reuse {\n  display: grid;\n  gap: 10px;\n  margin-bottom: 18px;\n  font-size: 13px;\n  line-height: 1.65;\n  overflow-wrap: anywhere;\n}\n.plan-reuse > div {\n  min-width: 0;\n  padding: 12px 14px;\n  border: 1px solid var(--line);\n  border-radius: 10px;\n  background: var(--surface);\n}\n.plan-reuse a {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  color: var(--accent);\n  font-weight: 600;\n}\n.plan-reuse a:is(:hover, :focus-visible) {\n  text-decoration: underline;\n  text-underline-offset: 3px;\n}\n.plan-reuse :is(span, small) {\n  display: block;\n  font-size: 12px;\n  color: var(--muted);\n}\n.plan-reuse span:not(:empty) {\n  margin: 4px 0 6px;\n}\n/* Density trims row spacing on desktop while keeping touch targets intact. */\n@media (min-width: 761px) {\n  .original-root[data-density=\"compact\"] {\n    --gap: 12px;\n  }\n  [data-density=\"compact\"] #main {\n    padding-top: 16px;\n  }\n  [data-density=\"compact\"] .page-head {\n    margin-bottom: 14px;\n  }\n  [data-density=\"compact\"] #rail nav button {\n    padding-block: 6px;\n    min-height: 34px;\n  }\n  [data-density=\"compact\"] #main :is(.card-top, .filters, .paging) {\n    padding-block: 10px;\n  }\n  [data-density=\"compact\"] #main td {\n    height: 42px;\n  }\n  [data-density=\"compact\"] #main th {\n    height: 32px;\n  }\n  [data-density=\"compact\"] #main .deal {\n    padding: 11px;\n    gap: 7px;\n    margin-top: 8px;\n  }\n  [data-density=\"compact\"] #main .deal-foot {\n    padding-top: 8px;\n    margin-top: 4px;\n  }\n  [data-density=\"compact\"] #main .rn-ticket {\n    padding-block: 8px;\n    min-height: 54px;\n  }\n  [data-density=\"compact\"] #main .sc-calendar {\n    --sc-h: clamp(60px, calc((100dvh - 395px) / 9), 100px);\n  }\n  [data-density=\"compact\"] #main .sc-entry {\n    min-height: 48px;\n    padding-block: 9px;\n  }\n  [data-density=\"compact\"] .lib-entry {\n    min-height: 46px;\n    padding-block: 7px;\n  }\n}\n[data-density=\"compact\"] .lib-bars {\n  gap: 9px;\n}\n.lib-between {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n.lib-panel,\n.lib-demo {\n  padding: 19px 21px;\n}\n.lib-panel > .lib-between:first-child,\n.lib-demo > .lib-between {\n  margin-bottom: 12px;\n}\n.lib-entry {\n  border: 0;\n  border-radius: 0;\n  background: none;\n  box-shadow: none;\n  display: flex;\n  align-items: center;\n  width: calc(100% + 18px);\n  margin-inline: -9px;\n  gap: 12px;\n  min-height: 61px;\n  padding: 11px 12px;\n  text-align: left;\n}\n.lib-entry + .lib-entry {\n  border-top: 1px solid var(--hair);\n}\n.lib-entry:is(:hover, :focus-visible):enabled {\n  background: var(--soft);\n  border-color: var(--hair);\n}\n.lib-entry > svg {\n  color: var(--muted);\n}\n.lib-entry > span:nth-child(2) {\n  display: grid;\n  gap: 3px;\n  min-width: 0;\n  flex: 1;\n}\n.lib-entry > span:nth-child(2) > * {\n  white-space: nowrap;\n  text-overflow: ellipsis;\n  overflow: hidden;\n}\n.lib-entry > span:nth-child(2) > b {\n  font-weight: 550;\n}\n.lib-date {\n  background: var(--tint);\n  color: var(--accent);\n  padding: 5px 7px;\n  border-radius: 6px;\n  font-size: 12px;\n}\n.lib-entry > .avatar {\n  width: 29px;\n  height: 29px;\n}\n#lib-filter,\n.lib-check,\n.lib-range,\n.lib-info,\n.lib-kpi {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n#list-pagination {\n  container: list-page / inline-size;\n  scroll-margin-top: 120px;\n}\n#lib-filter {\n  padding-bottom: 12px;\n  border-bottom: 1px solid var(--hair);\n  flex-wrap: wrap;\n  margin-bottom: 0;\n}\n#lib-filter .find {\n  flex: 1;\n  min-width: 175px;\n}\n.lib-check {\n  gap: 7px;\n  margin-right: 8px;\n  cursor: pointer;\n  font-size: 13px;\n}\n.lib-check input {\n  width: 16px;\n  height: 16px;\n  margin: 0;\n  accent-color: var(--accent);\n  cursor: pointer;\n}\n.lib-page-rows {\n  position: relative;\n  max-height: 358px;\n  overflow: auto;\n}\n.lib-page-rows .lib-entry {\n  width: 100%;\n  margin-inline: 0;\n}\n.lib-page-rows button:focus-visible {\n  outline-offset: -2px;\n}\n#list-pagination .op-bar {\n  padding: 14px 0 0;\n}\n@container list-page (max-width: 560px) {\n  #lib-filter .find {\n    min-width: 100%;\n  }\n  #lib-filter select {\n    flex: 1;\n  }\n}\n@container list-page (max-width: 375px) {\n  #lib-filter {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  #lib-filter .find {\n    grid-column: 1 / -1;\n  }\n  .lib-demo > .lib-between {\n    flex-wrap: wrap;\n    row-gap: 3px;\n  }\n}\n.lib-range {\n  margin-bottom: 15px;\n  flex-wrap: wrap;\n}\n#catalog .lib-replay {\n  min-height: 34px;\n  padding: 7px 10px;\n  color: var(--orbit-secondary);\n  gap: 6px;\n  font-size: 12px;\n}\n#jump-cards .lib-replay {\n  margin-inline-start: auto;\n}\n#catalog .lib-replay:is(:hover,:focus-visible) {\n  color: var(--ink);\n  background: var(--soft);\n}\n@container surface (max-width: 408px) {\n  #catalog .lib-replay { order: 1; }\n  .lib-replay span { display: none; }\n}\n@media (prefers-reduced-motion: reduce), (forced-colors: active) {\n  #catalog .lib-replay { display: none; }\n}\n.lib-range .segmented {\n  border: 1px solid var(--line);\n}\n.lib-kpi {\n  align-items: baseline;\n  gap: 13px;\n  flex-wrap: wrap;\n}\n.lib-kpi b {\n  font-size: 25px;\n  letter-spacing: -0.6px;\n}\n.lib-line {\n  width: 100%;\n  height: 112px;\n  display: block;\n  margin-bottom: 6px;\n}\n.lib-share {\n  display: flex;\n  align-items: center;\n  gap: 22px;\n  min-height: 175px;\n  justify-content: space-around;\n}\n.lib-share > div:last-child {\n  display: grid;\n  gap: 5px;\n  min-width: 0;\n  flex: 1;\n  max-width: 230px;\n}\n.lib-share button {\n  background: none;\n  border: none;\n  box-shadow: none;\n  padding: 8px;\n  gap: 9px;\n}\n.lib-share button i {\n  width: 9px;\n  height: 9px;\n  border-radius: 3px;\n}\n.lib-share button b {\n  margin-left: auto;\n}\n.lib-share button svg {\n  color: var(--muted);\n}\n.lib-ring > i {\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  background: conic-gradient(\n    var(--accent) 0 var(--lib-angle),\n    var(--chart-2) 0 var(--lib-stop),\n    var(--chart-3) 0\n  );\n}\n.lib-ring {\n  position: relative;\n  border-radius: 50%;\n  width: min(40%, 150px);\n  aspect-ratio: 1;\n  display: grid;\n  place-items: center;\n}\n.lib-ring b {\n  position: relative;\n  background: var(--surface);\n  width: 74%;\n  aspect-ratio: 1;\n  border-radius: 50%;\n  display: grid;\n  place-items: center;\n  font-size: 16px;\n  letter-spacing: -0.3px;\n}\n.lib-columns {\n  display: flex;\n  align-items: stretch;\n  gap: clamp(2px, 0.5cqi, 6px);\n  height: 110px;\n  margin: 20px 0 6px;\n}\n.lib-columns button {\n  background: none;\n  box-shadow: none;\n  align-items: end;\n  padding: 0;\n  border: 0;\n  flex: 1;\n  border-radius: 4px;\n  overflow: hidden;\n}\n.lib-columns button i {\n  width: 100%;\n  border-radius: 4px 4px 0 0;\n  background: color-mix(in srgb, var(--accent), var(--surface) 54%);\n}\n.lib-columns button:is(:last-child, :hover, :focus-visible) i {\n  background: var(--accent);\n}\n.lib-bars {\n  display: grid;\n  gap: 20px;\n  font-size: 13px;\n}\n.lib-panel .lib-bars {\n  margin-top: 29px;\n}\n.lib-bars > div {\n  display: grid;\n  grid-template-columns: max-content minmax(0, 1fr) 75px;\n  align-items: center;\n  gap: 12px;\n}\n.lib-bars > div > div {\n  height: 8px;\n  border-radius: 8px;\n  background: var(--soft);\n}\n.lib-bars i {\n  display: block;\n  height: 100%;\n  border-radius: inherit;\n}\n.lib-bars b {\n  text-align: right;\n  font-weight: 550;\n}\n.lib-empty {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 12px;\n  flex-direction: column;\n  min-height: 148px;\n  color: var(--muted);\n  font-size: 13px;\n}\n.lib-verify {\n  display: grid;\n  gap: 6px;\n  font-size: 13px;\n  padding-block: 7px 12px;\n  min-width: 0;\n}\n.lib-verify input[aria-invalid=\"true\"] {\n  border-color: var(--danger);\n}\n.lib-info {\n  gap: 6px;\n}\n.lib-red {\n  color: var(--danger-ink);\n}\n.original-body[data-view=\"catalog\"] {\n  --gallery-bg: var(--soft);\n}\n[data-mode=\"dark\"] .original-body[data-view=\"catalog\"] {\n  --gallery-bg: var(--canvas);\n}\n.original-body[data-view=\"catalog\"] #workspace {\n  background: var(--gallery-bg);\n}\n#catalog {\n  scroll-margin-top: 260px;\n}\n.original-body[data-view=\"catalog\"] #main {\n  padding-bottom: 54px;\n}\n.original-body[data-view=\"catalog\"] .page-head {\n  margin-bottom: 8px;\n}\n.lib-directory {\n  position: sticky;\n  top: 0;\n  z-index: 4;\n  background: var(--gallery-bg);\n  border-bottom: 1px solid var(--line);\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  margin-bottom: 24px;\n}\n.lib-index {\n  flex: 1;\n  min-width: 0;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: clamp(14px, 1.35cqw, 28px);\n  --fade-before: 0px;\n  --fade-after: 0px;\n  mask-image: linear-gradient(\n    to right,\n    transparent,\n    black var(--fade-before),\n    black calc(100% - var(--fade-after)),\n    transparent\n  );\n  overflow-x: auto;\n  scrollbar-width: none;\n}\n#catalog .lib-index button {\n  font-size: 14px;\n  color: var(--muted);\n  border: 0;\n  background: transparent;\n  border-radius: 0;\n  box-shadow: none;\n  padding: 15px 0;\n  min-width: max-content;\n  border-bottom: 2px solid transparent;\n}\n#catalog .lib-index button[aria-current],\n#catalog .lib-index button:hover {\n  border-color: var(--accent);\n  color: var(--accent);\n}\n.lib-index[data-before] {\n  --fade-before: 18px;\n}\n.lib-index[data-after] {\n  --fade-after: 18px;\n}\n#catalog .lib-index button:focus-visible {\n  outline-offset: -2px;\n  border-radius: 6px;\n}\n#catalog .lib-directory > button {\n  min-width: 36px;\n  min-height: 34px;\n  flex: none;\n  font-size: 13px;\n  gap: 7px;\n  color: var(--muted);\n  padding-inline: 9px;\n}\n#catalog .lib-directory > button:hover {\n  color: var(--ink);\n  background: var(--orbit-hover);\n}\n#catalog .lib-directory .lib-find {\n  background: var(--surface);\n  border: 1px solid var(--orbit-control-line);\n  color: var(--ink);\n}\n@container surface (max-width:1190px) {\n  .lib-token span {\n    display: none;\n  }\n}\n@container surface (max-width:1090px) {\n  .lib-find span {\n    display: none;\n  }\n  #catalog .lib-index button {\n    font-size: 13px;\n  }\n}\n.lib-finder {\n  width: min(540px, calc(100vw - 24px));\n}\n.lib-find-body {\n  padding: 16px 18px;\n}\n.lib-find-body .find {\n  width: 100%;\n}\n.lib-find-body input {\n  width: 100%;\n  height: 38px;\n}\n.lib-found {\n  max-height: min(48dvh, 428px);\n  overflow: auto;\n  overscroll-behavior: contain;\n  margin: 14px -6px -4px;\n  padding: 4px;\n}\n.lib-found p {\n  text-align: center;\n  padding: 30px 8px;\n  color: var(--muted);\n}\n.lib-found button {\n  display: grid;\n  grid-template-columns: auto 1fr auto;\n  width: 100%;\n  padding: 12px;\n  gap: 12px;\n  white-space: normal;\n  text-align: start;\n  margin-bottom: 2px;\n  background: none;\n  box-shadow: none;\n  border-color: transparent;\n}\n.lib-found button small {\n  display: block;\n  margin-top: 3px;\n}\n.lib-found button svg:first-child {\n  color: var(--accent);\n}\n.lib-found button svg:last-child {\n  color: var(--muted);\n}\n.lib-found button:is(:hover, :focus-visible) {\n  border-color: transparent;\n  background: var(--orbit-row-hover);\n}\n.lib-found button:focus-visible {\n  outline-offset: -1px;\n}\n@media (max-width: 430px) {\n  .lib-find-body {\n    padding-inline: 13px;\n  }\n  .lib-found button {\n    padding-inline: 9px;\n    gap: 9px;\n  }\n}\n.live-deck,\n.lib-group {\n  scroll-margin-top: 74px;\n}\n.lib-group {\n  margin: 34px 0 0;\n}\n/* Keep reverse keyboard navigation below the sticky component directory. */\n#catalog :is(.lib-group, .live-deck) :focus-visible:not([popover] *) {\n  scroll-margin-top: 68px;\n}\n.lib-group h2 {\n  font-size: 19px;\n  font-weight: 620;\n  margin-bottom: 18px;\n}\n.live-deck,\n.lib-pairs,\n.lib-forms,\n.live-stack {\n  display: grid;\n  gap: var(--gap);\n  min-width: 0;\n}\n.live-deck {\n  grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr) minmax(0, 1fr);\n}\n.live-stack {\n  grid-template-rows: minmax(164px, 1fr) auto;\n}\n.lib-pairs {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n.lib-forms {\n  align-items: start;\n  grid-template-columns: minmax(0, 1.85fr) minmax(305px, 1fr);\n}\n.lib-panel,\n.lib-demo,\n#catalog button.lib-opportunity {\n  background: var(--surface);\n  border: 0;\n  box-shadow:\n    0 0 0 1px color-mix(in srgb, var(--ink) 9%, transparent),\n    var(--shadow);\n  border-radius: 15px;\n  min-width: 0;\n  padding: clamp(17px, 1.55cqw, 25px);\n}\n#catalog h3 {\n  font-size: 15px;\n}\n#catalog button.live-income {\n  display: flex;\n  flex-direction: column;\n  justify-content: flex-start;\n  align-items: stretch;\n  position: relative;\n  overflow: hidden;\n  padding: 19px 22px 54px;\n  background: var(--feature);\n  color: var(--on-feature);\n  border: 0;\n  box-shadow: none;\n  border-radius: 15px;\n  width: 100%;\n  text-align: left;\n  gap: 4px;\n}\n[data-palette=\"stats\"] #catalog button.live-income {\n  box-shadow:\n    0 0 0 1px var(--line),\n    var(--shadow);\n}\n.live-income > span {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  color: inherit;\n  font-size: 13px;\n}\n.live-income > span:first-child svg:last-child {\n  margin-left: auto;\n}\n.live-income strong {\n  font-weight: 640;\n  font-size: clamp(28px, 2.4cqw, 38px);\n  letter-spacing: -0.8px;\n}\n.live-income .delta {\n  font-size: 13px;\n  font-weight: 640;\n  background: none !important;\n  color: inherit !important;\n  padding: 0;\n}\n.live-income .delta svg {\n  display: none;\n}\n.live-income > svg {\n  color: var(--feature-line);\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  width: 100%;\n  height: 38%;\n  transition: height 0.18s;\n}\n.live-income:hover > svg {\n  height: 42%;\n}\n#catalog button.lib-opportunity {\n  display: flex;\n  flex-direction: column;\n  width: 100%;\n  text-align: left;\n  align-items: stretch;\n  gap: 11px;\n}\n.lib-opportunity strong {\n  font-size: 22px;\n  letter-spacing: -0.45px;\n}\n.lib-opportunity small {\n  margin-left: 10px;\n  letter-spacing: 0;\n}\n.lib-steps {\n  display: grid;\n  gap: 5px;\n  grid-template-columns: repeat(4, 1fr);\n  font-size: 11px;\n  color: var(--muted);\n}\n.lib-steps i {\n  display: block;\n  margin-bottom: 7px;\n  border-radius: 5px;\n  height: 6px;\n  background: var(--line);\n}\n.lib-steps .filled i {\n  background: var(--accent);\n}\n.lib-steps .filled {\n  color: var(--accent);\n}\n#catalog button.lib-opportunity:hover {\n  box-shadow: 0 0 0 1px var(--accent);\n}\n#live-event,\n#live-timeline {\n  display: flex;\n  flex-direction: column;\n}\n#live-event > .lib-between > span {\n  display: flex;\n  gap: 7px;\n  align-items: center;\n  color: var(--muted);\n  font-size: 13px;\n  font-weight: 520;\n}\n#live-event .od-subject h3 {\n  font-size: 20px;\n}\n#live-event .od-body {\n  padding: 0 0 14px;\n  margin: auto 0;\n}\n.lib-event-bottom {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding-top: 15px;\n  border-top: 1px solid var(--hair);\n}\n.live-stream {\n  display: grid;\n  flex: 1;\n  grid-template-rows: repeat(4, 1fr);\n}\n#catalog .live-stream button {\n  border: 0;\n  background: none;\n  box-shadow: none;\n  display: grid;\n  grid-template-columns: auto 30px minmax(0, 1fr) auto;\n  gap: 12px;\n  text-align: left;\n  align-items: center;\n  color: var(--ink);\n  padding: 10px 12px;\n  margin-inline: -9px;\n  min-height: 66px;\n}\n.live-stream button > span:not(.avatar) {\n  display: grid;\n  gap: 5px;\n  min-width: 0;\n}\n.live-stream b {\n  font-weight: 570;\n}\n.live-stream button small,\n.live-stream button b {\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.live-stream button > span:first-child small {\n  font-size: 11px;\n}\n.live-stream i {\n  position: relative;\n  display: grid;\n  place-items: center;\n  width: 30px;\n  height: 30px;\n  color: var(--sc-deep);\n  background: var(--sc-pale);\n  border-radius: 50%;\n}\n.live-stream button:not(:last-child) i:after {\n  content: \"\";\n  position: absolute;\n  top: calc(100% + 5px);\n  height: 38px;\n  width: 1px;\n  background: var(--line);\n}\n.live-stream .avatar {\n  width: 25px;\n  height: 25px;\n  font-size: 11px;\n}\n#catalog .live-stream button:is(:hover, :focus-visible),\n#catalog .live-stream button[aria-pressed=\"true\"] {\n  background: var(--orbit-row-hover);\n}\n.live-calendar {\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n}\n.lib-heat {\n  display: grid;\n  grid-template-columns: repeat(7, 1fr);\n  gap: 6px;\n  text-align: center;\n  align-items: center;\n}\n.lib-heat small {\n  padding: 4px;\n}\n.lib-heat button:first-of-type {\n  grid-column: 7;\n}\n#catalog .lib-heat button,\n.heat-key i {\n  border: none;\n  box-shadow: none;\n  background: color-mix(in srgb, var(--accent) var(--depth), var(--surface));\n  color: var(--ink);\n  border-radius: 6px;\n  padding: 0;\n  min-height: 33px;\n  font-size: 12px;\n}\n#catalog .lib-heat button[data-intensity=\"100\"] {\n  color: var(--on-accent);\n}\n#catalog .lib-heat button:hover {\n  outline: 1px solid var(--accent);\n}\n.heat-key {\n  display: flex;\n  justify-content: end;\n  align-items: center;\n  gap: 6px;\n  font-size: 12px;\n  color: var(--muted);\n  margin-top: 15px;\n}\n.heat-key i {\n  min-height: 13px;\n  height: 13px;\n  width: 13px;\n  border-radius: 3px;\n}\n.lib-range {\n  justify-content: end;\n  margin-top: -53px;\n  margin-bottom: 18px;\n}\n.lib-signal {\n  display: grid;\n  gap: 7px;\n  padding: 15px 0;\n  border-top: 1px solid var(--hair);\n}\n.lib-signal > div,\n.lib-signals label {\n  display: flex;\n  gap: 8px;\n  align-items: center;\n  font-size: 13px;\n}\n.lib-signal b {\n  color: var(--readable);\n}\n.lib-signal svg {\n  background: var(--signal);\n  color: var(--on-signal);\n  padding: 5px;\n  width: 26px;\n  height: 26px;\n  border-radius: 7px;\n}\n.lib-signal small {\n  margin-left: auto;\n}\n.lib-signals:has(input:checked) :is([data-status=\"info\"], [data-status=\"success\"]) {\n  display: none;\n}\n#lib-switch {\n  appearance: none;\n  width: 35px;\n  height: 21px;\n  border-radius: 20px;\n  background: var(--muted);\n  padding: 3px;\n  border: 0;\n  margin: 0;\n  cursor: pointer;\n}\n#lib-switch:checked {\n  background: var(--accent);\n}\n#lib-switch:before {\n  content: \"\";\n  display: block;\n  width: 15px;\n  height: 15px;\n  border-radius: 50%;\n  background: var(--surface);\n}\n#lib-switch:checked:before {\n  transform: translateX(14px);\n  background: var(--on-accent);\n}\n.lib-recipes {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 0 28px;\n}\n#catalog .lib-recipes button {\n  justify-content: space-between;\n  box-shadow: none;\n  border: 0;\n  border-top: 1px solid var(--line);\n  padding: 16px 12px;\n  text-align: left;\n  border-radius: 0;\n  background: none;\n}\n.lib-recipes button span {\n  display: grid;\n  gap: 6px;\n}\n.lib-recipes svg {\n  color: var(--muted);\n}\n.lib-recipes button:hover b {\n  color: var(--accent);\n}\n.lib-entry > span:nth-child(2) {\n  text-overflow: ellipsis;\n  overflow: hidden;\n}\n.lib-verify input {\n  width: 100%;\n}\n.lib-info {\n  flex-wrap: wrap;\n}\n.lib-panel > .lib-between h3 {\n  font-size: 14px;\n}\n@container surface (min-width:1430px) {\n  .live-deck,\n  .lib-pairs {\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n  }\n  .lib-heat {\n    flex: 1;\n    align-items: stretch;\n  }\n  .lib-heat small {\n    align-self: center;\n  }\n  .lib-share {\n    gap: 7px;\n  }\n  .lib-share button {\n    gap: 6px;\n    padding: 6px 8px;\n    margin-inline: -8px;\n  }\n}\n@container surface (max-width:1429px) {\n  .lib-forms {\n    grid-template-columns: minmax(0, 1.8fr) minmax(280px, 1fr);\n  }\n}\n/* When there is room for three detail cards, keep all 30 dates within reach. */\n@container surface (980px < width < 1430px) {\n  .live-calendar {\n    grid-column: 1 / -1;\n    display: grid;\n    grid-template-columns: 1fr auto;\n    align-items: center;\n    gap: 12px;\n  }\n  .live-calendar > .lib-between:first-child {\n    justify-content: start;\n    margin: 0;\n  }\n  .live-calendar .heat-key {\n    grid-area: 1 / 2;\n    margin: 0;\n  }\n  .lib-heat {\n    grid-column: 1 / -1;\n    grid-template-columns: repeat(30, minmax(0, 1fr));\n    gap: 4px;\n  }\n  .lib-heat small {\n    display: none;\n  }\n  .lib-heat button:first-of-type {\n    grid-column: auto;\n  }\n}\n@container surface (max-width:980px) {\n  .live-deck {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .lib-forms {\n    grid-template-columns: 1fr;\n  }\n  .lib-recipes {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n  .lib-share {\n    gap: 10px;\n  }\n  .lib-share button {\n    padding: 6px 8px;\n    margin-inline: -8px;\n    gap: 6px;\n  }\n  .lib-directory {\n    gap: 9px;\n  }\n}\n@container surface (max-width:685px) {\n  .live-deck,\n  .lib-forms,\n  .lib-pairs {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .live-stack {\n    grid-template-rows: auto auto;\n  }\n  .lib-recipes {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .lib-directory {\n    margin-bottom: 15px;\n    gap: 8px;\n  }\n  .lib-index {\n    gap: 18px;\n  }\n  #catalog .lib-directory .lib-token {\n    display: none;\n  }\n  #catalog .lib-index button {\n    font-size: 13px;\n    padding: 12px 0;\n  }\n  .lib-range {\n    margin-top: 0;\n    justify-content: start;\n  }\n  .lib-group {\n    margin-top: 26px;\n  }\n  .lib-share button {\n    font-size: 12px;\n    gap: 5px;\n  }\n  .lib-ring b {\n    font-size: 13px;\n  }\n  .lib-share button svg {\n    display: none;\n  }\n  .lib-entry {\n    gap: 7px;\n    font-size: 12px;\n  }\n  .lib-entry > svg {\n    display: none;\n  }\n  .lib-entry .mark {\n    width: 24px;\n    height: 24px;\n  }\n  .lib-pairs .lib-entry {\n    min-height: 57px;\n  }\n  .lib-bars > div {\n    gap: 7px;\n  }\n  .lib-steps {\n    font-size: 10px;\n  }\n}\n.launch-views {\n  display: grid;\n  grid-template-columns: auto repeat(4, minmax(0, 1fr));\n  gap: 10px;\n  align-items: center;\n  padding: 14px 16px;\n  margin-bottom: var(--gap);\n  background: var(--surface);\n  border: 1px solid var(--line);\n  border-radius: 16px;\n}\n.launch-views :is(div, a) {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n}\n.launch-views div {\n  flex-wrap: wrap;\n  margin-inline: 4px 10px;\n}\n.launch-views small {\n  color: var(--muted);\n  font-size: 13px;\n}\n.launch-views a {\n  padding: 9px 12px;\n  min-height: 42px;\n  font-size: 13px;\n  font-weight: 550;\n  text-decoration: none;\n  background: var(--soft);\n  color: var(--ink);\n  border-radius: 9px;\n}\n.launch-views a svg {\n  margin-left: auto;\n  color: var(--muted);\n}\n.launch-views a b, .launch-views div svg {\n  color: var(--accent);\n}\n.launch-views a:is(:hover, :focus-visible) {\n  color: var(--accent);\n  background: var(--tint);\n}\n@container surface (max-width: 930px) {\n  .launch-views {grid-template-columns: repeat(4, minmax(0, 1fr))}\n  .launch-views div {grid-column: 1 / -1}\n}\n@container surface (max-width: 590px) {\n  .launch-views {grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 12px; gap: 8px}\n  .launch-views a {min-height: 44px; gap: 6px; padding-inline: 8px}\n}\n.domain-grid {\n  --domain-control-h: 36px;\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: var(--gap);\n}\n@container surface (min-width: 1560px) {\n  .domain-grid {\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n  }\n}\n.domain-grid article {\n  background: var(--surface);\n  box-shadow: 0 0 0 1px var(--line);\n  border-radius: 16px;\n  padding: 10px;\n  display: flex;\n  flex-direction: column;\n}\n.domain-grid article > a {\n  color: var(--ink);\n  display: block;\n  text-decoration: none;\n  border-radius: 10px;\n  flex: 1;\n}\n.domain-grid article > a:is(:hover, :focus-visible) {\n  color: var(--accent);\n}\n.domain-links {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 4px;\n  border-top: 1px solid var(--line);\n  padding-top: 7px;\n}\n.domain-links a {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  gap: 6px;\n  min-height: var(--domain-control-h);\n  padding: 7px 9px;\n  text-decoration: none;\n  color: var(--ink);\n  border-radius: 8px;\n  font-size: 13px;\n  font-weight: 530;\n}\n.domain-links a svg:last-child {\n  color: var(--muted);\n}\n.domain-links a:is(:hover, :focus-visible) {\n  color: var(--accent);\n  background: var(--tint);\n}\n@media (pointer: coarse), (max-width: 760px) {\n  .domain-grid {\n    --domain-control-h: 44px;\n  }\n}\n.domain-grid article a img,\n.example-shot img {\n  display: block;\n  width: 100%;\n  border-radius: 10px;\n  outline: 1px solid var(--line);\n  outline-offset: -1px;\n}\n.domain-grid article a span {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  font-size: 16px;\n  margin: 16px 8px 5px;\n}\n.domain-grid article a span svg:last-child {\n  margin-left: auto;\n}\n.domain-grid article a small {\n  display: block;\n  color: var(--muted);\n  padding: 0 8px 10px;\n  font-size: 13px;\n}\n#catalog .domain-grid article button {\n  width: 100%;\n  background: var(--soft);\n  min-height: var(--domain-control-h);\n  border-radius: 8px;\n  margin-top: 5px;\n  font-size: 13px;\n}\n#catalog .domain-grid article button:hover {\n  background: var(--tint);\n  color: var(--accent);\n}\na.example-shot {\n  display: block;\n  position: relative;\n  border-radius: 10px;\n  margin: 16px 0 10px;\n}\n.example-shot span {\n  position: absolute;\n  right: 10px;\n  bottom: 10px;\n  background: var(--ink);\n  color: var(--surface);\n  border-radius: 7px;\n  padding: 7px 12px;\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  font-size: 13px;\n  font-weight: 600;\n  box-shadow: 0 2px 12px #0003;\n}\n#result .example-shot svg {\n  margin: 0;\n  width: 14px;\n  min-height: 0;\n  height: 14px;\n}\n@container surface (max-width:910px) {\n  .domain-grid {\n    grid-template-columns: 1fr;\n  }\n  .domain-grid article {\n    padding: 12px;\n  }\n  .domain-grid article > a {\n    display: grid;\n    grid-template-columns: minmax(128px, 30%) 1fr;\n    align-items: center;\n    gap: 8px;\n    margin-bottom: 10px;\n  }\n  .domain-grid article a span {\n    align-self: end;\n    margin: 0 0 0 8px;\n  }\n  .domain-grid article a img {\n    grid-row: span 2;\n  }\n  .domain-grid article a small {\n    align-self: start;\n    padding: 0 0 0 8px;\n  }\n}\n@container surface (max-width:580px) {\n  .domain-grid article > a {\n    display: block;\n  }\n  .domain-grid article a span {\n    margin: 14px 6px 5px;\n  }\n  .domain-grid article a small {\n    margin: 0 0 7px;\n    padding-left: 6px;\n  }\n}\n@container surface (max-width: 300px) {\n  .domain-links a svg:last-child {\n    display: none;\n  }\n}\n.example-changes {\n  display: block;\n  color: var(--accent);\n  margin: 8px 0;\n}\n.glyph-title,\n.glyph-title > span {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  flex-wrap: wrap;\n  font-weight: 600;\n}\n.glyph-title small {\n  font-weight: 400;\n  color: var(--muted);\n}\n.glyph-title {\n  margin-bottom: 16px;\n}\n.glyph-row {\n  display: grid;\n  grid-template-columns: 76px 1fr;\n  align-items: center;\n  padding-block: 9px;\n  border-top: 1px solid var(--line);\n}\n.glyph-row:last-child {\n  padding-bottom: 0;\n}\n.glyph-row > div {\n  display: grid;\n  grid-template-columns: repeat(8, minmax(0, 1fr));\n  gap: 6px;\n}\n#catalog [data-vector] {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  padding: 11px 0;\n  border: 0;\n  background: transparent;\n  box-shadow: none;\n  color: var(--ink);\n  font-size: 12px;\n}\n#catalog [data-vector] span {\n  color: var(--muted);\n}\n#catalog [data-vector]:hover {\n  background: var(--tint);\n  color: var(--accent);\n}\n@container surface (max-width:815px) {\n  .glyph-row {\n    grid-template-columns: 1fr;\n    gap: 5px;\n  }\n  .glyph-row > div {\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n  }\n  .glyph-title {\n    flex-direction: column;\n    align-items: start;\n  }\n}\n@container surface (max-width:400px) {\n  #catalog [data-vector] {\n    font-size: 11px;\n  }\n  .glyph-title > span {\n    gap: 5px;\n  }\n  .glyph-title .segmented button {\n    padding-inline: 9px;\n  }\n}\n\n#catalog .domain-grid .module-options,\n.plan-modules {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 4px;\n  grid-column: 1/-1;\n  margin: 2px 0 8px;\n}\n@container surface (max-width: 320px) {\n  #catalog .domain-grid .module-options:has(> button:nth-child(4)) {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n}\n#catalog .domain-grid article .module-options button,\n.plan-modules a {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 4px;\n  flex: auto;\n  padding: 6px 8px;\n  border-radius: 7px;\n  color: var(--muted);\n  margin: 0;\n  width: auto;\n  min-height: var(--domain-control-h, 33px);\n  background: transparent;\n  text-decoration: none;\n  font-size: 12px;\n  font-weight: 550;\n}\n#catalog .domain-grid article .module-options button:is(:hover, [aria-pressed=\"true\"]),\n.plan-modules a:hover {\n  color: var(--accent);\n  background: var(--tint);\n}\n.plan-modules a {\n  background: var(--soft);\n  color: var(--ink);\n}\n.system-colors {\n  display: flex;\n  gap: 2px;\n}\n.system-colors i {\n  width: 15px;\n  height: 20px;\n  border-radius: 4px;\n  border: 1px solid var(--line);\n}\n.component-plan {\n  margin: 14px 0 8px;\n  padding: 12px 14px;\n  border: 1px solid var(--line);\n  border-radius: 10px;\n}\n.component-plan summary {\n  padding: 8px 12px;\n  margin: -6px -8px;\n  border-radius: 8px;\n  cursor: pointer;\n  font-weight: 600;\n  overflow-wrap: anywhere;\n}\n.component-plan dd {\n  overflow-wrap: anywhere;\n}\n.component-plan .plain {\n  font-size: 13px;\n  margin-top: 8px;\n  color: var(--accent);\n}\n.component-form {\n  margin-top: 14px;\n}\n/* Optional, scoped field baseline. Keep native keyboard, focus and mobile semantics. */\n:where([data-orbit]) select:not([multiple]):not([size]) {\n  --select-inset: 12px;\n  appearance: none;\n  -webkit-appearance: none;\n  box-sizing: border-box;\n  text-overflow: ellipsis;\n  min-height: var(--control-h, 36px);\n  padding-block: max(0px, calc((var(--control-h, 36px) - 22px) / 2));\n  padding-inline: 12px calc(var(--select-inset) + 24px);\n  background-color: var(--field-bg, var(--surface, white));\n  background-image: var(--select-arrow, url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2358606c' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\"));\n  background-position: right var(--select-inset) center;\n  background-repeat: no-repeat;\n  background-size: 16px 16px;\n  font: inherit;\n  font-weight: 450;\n  font-size: 13px;\n  line-height: 20px;\n  cursor: pointer;\n  transition:\n    border-color 0.14s,\n    box-shadow 0.14s;\n}\n[data-orbit] select:not([multiple]):not([size]):dir(rtl) {\n  background-position: left var(--select-inset) center;\n  padding-right: 12px;\n  padding-left: calc(var(--select-inset) + 24px);\n}\n[data-orbit] :is(input, textarea, select):not(:disabled):not([type=\"checkbox\"]):hover {\n  border-color: var(--orbit-control-hover, var(--muted, #bfc4ce));\n}\n[data-orbit] :is(input, textarea, select):not(:disabled):not([type=\"checkbox\"]):focus-visible,\n[data-orbit] .find:focus-within {\n  outline: none;\n  border-color: var(--accent, #365ce9);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent, #365ce9) 13%, transparent);\n}\n[data-orbit] .find input:focus-visible {\n  box-shadow: none !important;\n}\n[data-orbit] select:disabled {\n  opacity: 0.58;\n  cursor: not-allowed;\n}\n@media (forced-colors: active) {\n  [data-orbit] select:not([multiple]):not([size]) {\n    appearance: auto;\n    background-image: none;\n    padding-inline: 10px;\n  }\n  [data-orbit] :focus-visible {\n    outline: 2px solid Highlight !important;\n  }\n}\n\n/* Opt in on a button with a label span, optional status and a trailing icon. */\n[data-orbit] [data-action-row] {\n  box-sizing: border-box;\n  display: flex;\n  gap: 10px;\n  align-items: center;\n  width: 100%;\n  min-height: 44px;\n  text-align: start;\n  background: transparent;\n  padding: 12px clamp(12px, 1vw, 16px);\n  border: 1px solid transparent;\n  border-radius: 8px;\n  color: inherit;\n}\n[data-orbit] [data-action-row] > :first-child {\n  flex: 1;\n  min-width: 0;\n  overflow-wrap: anywhere;\n}\n[data-orbit] [data-action-row] > svg:last-child {\n  flex: none;\n}\n[data-orbit] [data-action-row]:is(:hover, :focus-visible):not(:disabled) {\n  background: var(--row-hover, color-mix(in srgb, currentColor 8%, transparent));\n}\n[data-orbit] [data-action-row]:focus-visible {\n  outline: 2px solid var(--accent, currentColor);\n  outline-offset: -2px;\n}\n/* Keep the page hierarchy independent of the palette. The same controls appear in\n   the workspace, the planner, native dialogs and the single-file offline template. */\n.original-root[data-mode=\"light\"] {\n  color-scheme: light;\n}\n.original-root[data-mode=\"dark\"] {\n  color-scheme: dark;\n}\n.original-root {\n  --field-bg: var(--surface);\n  --orbit-secondary: color-mix(in srgb, var(--ink) 52%, var(--muted));\n  --orbit-hover: color-mix(in srgb, var(--ink) 4.5%, var(--surface));\n  --orbit-row-hover: color-mix(in srgb, var(--accent) 6%, var(--surface));\n  --orbit-control-line: color-mix(in srgb, var(--muted) 9%, var(--line));\n  --orbit-control-hover: color-mix(in srgb, var(--muted) 35%, var(--line));\n  --orbit-chart-past: var(--chart-neutral, color-mix(in srgb, var(--muted) 59%, var(--surface)));\n  --orbit-wire-muted: color-mix(in srgb, var(--muted) 28%, var(--surface));\n  /* Keep the shared aliases theme-aware, including accessible label variants. */\n  --orbit-blue: var(--chart-2);\n  --orbit-blue-ink: var(--chart-2-ink);\n  --orbit-violet: var(--chart-3);\n  --orbit-violet-ink: var(--chart-3-ink);\n  --orbit-backdrop: color-mix(in srgb, var(--ink) 31%, transparent);\n  --orbit-good-bg: color-mix(in srgb, var(--success) 10%, var(--surface));\n  --orbit-warn-bg: color-mix(in srgb, var(--warning) 11%, var(--surface));\n  --orbit-alert-bg: color-mix(in srgb, var(--danger) 9%, var(--surface));\n  --orbit-overlay: var(--ink);\n  --orbit-overlay-text: var(--surface);\n}\n.original-root[data-mode=\"dark\"] {\n  --orbit-hover: color-mix(in srgb, var(--ink) 7%, var(--surface));\n  --orbit-row-hover: color-mix(in srgb, var(--accent) 9%, var(--surface));\n  --orbit-control-line: color-mix(in srgb, var(--muted) 17%, var(--line));\n  --orbit-backdrop: rgb(0 0 0 / 55%);\n  --orbit-overlay: color-mix(in srgb, var(--ink) 12%, var(--surface));\n  --orbit-overlay-text: var(--ink);\n}\n.original-body {\n  color: var(--ink);\n  background: var(--canvas);\n  accent-color: var(--accent);\n}\n::selection {\n  color: var(--on-accent);\n  background: var(--accent);\n}\n#workspace {\n  background: var(--surface);\n  border-color: var(--line);\n}\n.card,\ndialog,\n.sheet-head,\nfooter,\n.rn-panel,\n.sc-main,\n.sc-month,\n.sc-focus,\n.sc-stats,\n.sc-availability,\n.sc-labels {\n  background-color: var(--surface);\n}\ndialog {\n  box-shadow:\n    0 0 0 1px var(--line),\n    0 18px 66px rgb(0 0 0 / 22%);\n}\ndialog::backdrop {\n  background: var(--orbit-backdrop);\n}\n.tip,\n#notice {\n  color: var(--orbit-overlay-text);\n  background: var(--orbit-overlay);\n  box-shadow:\n    0 3px 15px rgb(0 0 0 / 18%),\n    0 0 0 1px color-mix(in srgb, var(--muted) 24%, transparent);\n}\n.tip b {\n  color: inherit;\n}\n\n/* Use background-color on fields to preserve the native select replacement in controls.css. */\nbutton,\ninput,\ntextarea,\nselect,\n.find {\n  background-color: var(--surface);\n  border-color: var(--orbit-control-line);\n  box-shadow: var(--shadow);\n}\ninput::placeholder,\ntextarea::placeholder,\n.planner .field-grid input::placeholder {\n  color: var(--muted);\n  opacity: 1;\n}\nbutton:hover:enabled,\nselect:enabled:hover {\n  background-color: var(--orbit-hover);\n  border-color: var(--orbit-control-hover);\n}\n[data-orbit]\n  :is(input, textarea, select):not(:disabled):not([type=\"checkbox\"]):hover:not(:focus-visible),\n.find:hover:not(:focus-within) {\n  border-color: var(--orbit-control-hover);\n}\nbutton.primary,\nbutton.primary:hover:enabled {\n  color: var(--on-primary);\n  background: var(--primary);\n  border-color: var(--primary);\n  box-shadow:\n    inset 0 1px 0 rgb(255 255 255 / 10%),\n    0 1px 2px rgb(0 0 0 / 10%);\n}\nbutton.primary:enabled:hover {\n  background: color-mix(in srgb, var(--primary) 93%, var(--on-primary));\n}\nbutton.primary:enabled:active {\n  background: color-mix(in srgb, var(--primary) 88%, var(--on-primary));\n}\n.icon-btn,\nkbd,\n.section-label,\n.tit > svg,\n.date-control > svg,\n#top > svg {\n  color: var(--muted);\n}\n#top .icon-btn,\nnav button,\n.explain,\ndd,\n.case p,\n.plan svg + p,\n.planner label,\n.planner .plan p,\n.money-name,\n.pipe-rollup > * > span,\n.stage-sum {\n  color: var(--orbit-secondary);\n}\n.icon-btn:hover:enabled,\n#top .icon-btn:hover:enabled,\nnav button:hover:enabled,\n.explain:hover:enabled {\n  color: var(--ink);\n  background: var(--orbit-hover);\n}\n.brand {\n  color: var(--ink);\n}\n#top .search {\n  background: var(--soft);\n  border-color: var(--line);\n}\n#top .search:hover {\n  background: var(--orbit-hover);\n  border-color: var(--orbit-control-hover);\n}\n.count {\n  color: var(--orbit-secondary);\n  background: var(--hair);\n}\nnav button[aria-current],\nnav button[aria-current]:hover:enabled {\n  background: var(--surface);\n  border-color: var(--line);\n  box-shadow: var(--shadow);\n}\n.month {\n  background: color-mix(in srgb, var(--surface) 70%, var(--canvas));\n}\n.ticks,\n.rank-bar,\n.rep-item span:last-child {\n  background: var(--hair);\n}\n.segmented,\n.sc-switch {\n  background: var(--recessed);\n  box-shadow: var(--inset-shadow);\n}\n.segmented button {\n  color: var(--muted);\n}\n:is(.segmented, .sc-switch, .rn-channels) button[aria-pressed=\"false\"]:hover {\n  color: var(--ink);\n  background: color-mix(in srgb, var(--ink) 6%, var(--subtle));\n  border-color: transparent;\n}\n:is(.segmented, .sc-switch, .rn-channels) button[aria-pressed=\"true\"] {\n  background: var(--control);\n  color: var(--ink);\n  border-color: var(--surface-edge);\n  box-shadow: var(--control-shadow);\n}\n.original-root[data-mode=\"dark\"] :is(.segmented, .sc-switch, .rn-channels) button[aria-pressed=\"true\"] {\n  background: color-mix(in srgb, var(--ink) 10%, var(--surface));\n  border-color: var(--orbit-control-line);\n}\n.original-root[data-mode=\"dark\"] .mark {\n  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 16%);\n}\n.avatar {\n  --avatar-ink: var(--orbit-blue-ink);\n  --avatar-bg: var(--orbit-blue);\n  color: color-mix(in srgb, var(--avatar-ink) 62%, var(--ink));\n  background: linear-gradient(\n    135deg,\n    color-mix(in srgb, var(--avatar-bg) 12%, var(--surface)),\n    color-mix(in srgb, var(--avatar-bg) 21%, var(--surface))\n  );\n}\n.avatar[data-tone=\"1\"] {\n  --avatar-ink: var(--accent);\n  --avatar-bg: var(--accent);\n}\n.avatar[data-tone=\"2\"] {\n  --avatar-ink: var(--chart-neutral-ink);\n  --avatar-bg: var(--chart-neutral);\n}\n.avatar[data-tone=\"3\"] {\n  --avatar-ink: var(--ink);\n  --avatar-bg: var(--ink);\n}\n.avatar[data-tone=\"4\"] {\n  --avatar-ink: var(--orbit-violet-ink);\n  --avatar-bg: var(--orbit-violet);\n}\n\n/* Dialogs, recommendations and form validation. */\n#suggest button.plain:hover,\n.role-list button:enabled:hover,\ntbody tr:hover {\n  background: var(--orbit-row-hover);\n}\n.planner .editor > form {\n  background: color-mix(in srgb, var(--subtle) 56%, var(--surface));\n}\n.recipe span {\n  color: var(--orbit-secondary);\n  background: var(--soft);\n  border-color: var(--line);\n}\n.plan > svg {\n  border-color: var(--line);\n}\n.planner .plan dl dt {\n  color: var(--muted);\n}\n.planner .plan dl dd {\n  color: var(--ink);\n}\n.warning {\n  color: var(--warning-ink);\n  background: var(--orbit-warn-bg);\n}\n\n/* Receipts and charts. Keep the legend in sync with the prior-period series. */\nth {\n  background: var(--soft);\n}\ntd {\n  color: var(--orbit-secondary);\n}\nth:last-child,\ntd:last-child {\n  color: var(--muted);\n}\n.delta,\n.type.is-followed {\n  color: var(--success-ink);\n  background: var(--orbit-good-bg);\n}\n.delta.down {\n  color: var(--danger-ink);\n  background: var(--orbit-alert-bg);\n}\n/* Keep the same category on cards, summaries and table labels. */\n.type.新购,\n[data-money=\"新购\"],\n[data-revenue=\"新购\"] {\n  --spark: var(--accent);\n  --spark-label: var(--accent);\n}\n.type.续费,\n[data-money=\"续费\"],\n[data-revenue=\"续费\"] {\n  --spark: var(--chart-2);\n  --spark-label: var(--chart-2-ink);\n}\n.type.增购,\n[data-money=\"增购\"],\n[data-revenue=\"增购\"] {\n  --spark: var(--chart-3);\n  --spark-label: var(--chart-3-ink);\n}\n.type:is(.新购, .续费, .增购) {\n  color: color-mix(in srgb, var(--spark-label) 90%, var(--ink));\n  background: color-mix(in srgb, var(--spark) 10%, var(--surface));\n}\n.type.is-pending {\n  color: var(--warning-ink);\n  background: var(--orbit-warn-bg);\n}\n[data-money=\"all\"] {\n  --spark: var(--ink);\n  --spark-label: var(--ink);\n}\n.ticks[data-revenue] i {\n  background: var(--spark);\n}\n.money-tiles button[aria-pressed=\"true\"] {\n  background: linear-gradient(to top, var(--tint), var(--surface));\n}\n.original-root[data-mode=\"light\"]:not([data-lab-frame]) .original-body[data-view=\"overview\"] #main {\n  background: var(--canvas);\n  & .card {\n    border-color: var(--surface-edge);\n    box-shadow: var(--surface-shadow);\n  }\n  & .money-tiles button[aria-pressed=\"true\"] {\n    background: var(--feature);\n    color: var(--on-feature);\n    --spark: var(--feature-line);\n    --spark-label: var(--on-feature);\n    & :is(.headline, strong, .compare, .money-name, .money-name span, .money-name svg, .delta) { color: var(--on-feature); }\n    & .delta { background: transparent; padding-left: 0; }\n    &:focus-visible { outline-color: var(--on-feature); outline-offset: -4px; }\n  }\n}\n.plot text {\n  fill: var(--muted);\n}\n.legend span + span:before {\n  border-color: var(--orbit-chart-past);\n}\n.guide {\n  border-color: color-mix(in srgb, var(--accent) 68%, var(--surface));\n}\n.guide i {\n  border-color: var(--surface);\n}\n.value-line:last-child i,\n.money-key span:last-child:before {\n  background: repeating-linear-gradient(-55deg, var(--orbit-wire-muted) 0 2px, var(--soft) 2px 4px);\n}\n.ranking button:enabled:hover > span:nth-child(2),\n.movement button:enabled:hover > span:first-child {\n  color: var(--accent);\n}\n\n/* Pipeline. The stage label, drag target and miniature chart share --tone. */\n.column {\n  background: var(--subtle);\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--line) 42%, transparent);\n}\n.stage-head h2 {\n  color: color-mix(in srgb, var(--tone) 89%, var(--ink));\n  background: color-mix(in srgb, var(--tone) 10%, var(--surface));\n}\n.stage-head h2 span {\n  border-color: color-mix(in srgb, var(--tone) 27%, var(--surface));\n}\n.stage-head .icon-btn:hover:enabled {\n  background: color-mix(in srgb, var(--ink) 8%, var(--subtle));\n}\n.column.drop-over {\n  background: color-mix(in srgb, var(--tone) 9%, var(--subtle));\n}\n.deal {\n  background: var(--surface);\n  border-color: var(--line);\n  box-shadow: var(--shadow);\n}\n.deal:hover:enabled {\n  background: color-mix(in srgb, var(--tone) 3%, var(--surface));\n  border-color: color-mix(in srgb, var(--tone) 40%, var(--line));\n  box-shadow: 0 3px 10px rgb(0 0 0 / 8%);\n}\n.deal .client > svg,\n.follow-line > svg,\n.follow-line,\n.deal-foot,\n.deal-due {\n  color: var(--muted);\n}\n.deal-value span {\n  background: var(--soft);\n  color: var(--orbit-secondary);\n}\n.deal-due.late,\n.sc-fields .sc-error {\n  color: var(--danger-ink);\n}\n.deal-due.now,\n.pipe-rollup .urgent-card > span svg:first-child {\n  color: var(--warning-ink);\n}\n.deal-due.won,\n.pipe-rollup .won-ratio {\n  color: var(--success-ink);\n}\n.pipe-rollup .urgent-card[aria-pressed=\"true\"],\n.follow-line small,\n.pipe-tools .due-reset {\n  background: var(--orbit-warn-bg);\n}\n.follow-line small,\n.pipe-tools .due-reset {\n  color: var(--warning-ink);\n}\n.pipe-tools .due-reset {\n  border-color: color-mix(in srgb, var(--warning) 35%, var(--line));\n}\n.pipe-tools .due-reset:hover:enabled {\n  background: color-mix(in srgb, var(--warning) 16%, var(--surface));\n  border-color: var(--warning);\n}\n.due-counts b {\n  color: var(--orbit-secondary);\n}\n.due-counts span:first-child b {\n  color: var(--danger-ink);\n  background: var(--orbit-alert-bg);\n}\n.pipe-rollup .won-ratio {\n  background: conic-gradient(var(--success) var(--won), var(--orbit-good-bg) 0);\n}\n.won-ratio svg {\n  background: var(--surface);\n}\n.rep-item[aria-pressed=\"true\"] .avatar {\n  box-shadow:\n    0 0 0 2px var(--surface),\n    0 0 0 4px var(--accent);\n}\n\n/* Renewal queue and its narrow-screen detail sheet. */\n.rn-desk,\n.rn-mobile {\n  --rn-wash: var(--tint);\n  --rn-warn: var(--warning-ink);\n  --rn-good: var(--success-ink);\n  --rn-good-bg: var(--orbit-good-bg);\n}\n.ticket.rn-ticket .rn-badge.is-urgent,\n.rn-due.is-urgent {\n  background: var(--orbit-warn-bg);\n}\n@media (min-width: 761px) {\n  .ticket.rn-ticket[aria-current=\"true\"],\n  .ticket.rn-ticket[aria-current=\"true\"]:hover:enabled {\n    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 25%, var(--surface));\n  }\n}\n.rn-bars i {\n  background: color-mix(in srgb, var(--accent) 27%, var(--surface));\n}\n.rn-bars i:nth-last-child(-n + 7) {\n  background: color-mix(in srgb, var(--accent) 73%, var(--surface));\n}\n.rn-bars i[data-selected] {\n  background: var(--accent);\n}\n.rn-days button[aria-current=\"true\"],\n.rn-days button[aria-current=\"true\"]:hover:enabled,\n.sc-date[aria-pressed=\"true\"] b,\n.sc-dates button[aria-pressed=\"true\"] span {\n  color: var(--on-accent);\n}\n.rn-days button.is-done[aria-current=\"true\"],\n.rn-days button.is-done[aria-current=\"true\"]:hover:enabled {\n  background: var(--success-ink);\n  color: var(--surface);\n}\n\n/* Calendar, timeline and appointment detail use the same categories. */\n.sc-t0 {\n  --sc-label: var(--accent);\n  --sc-dot: var(--accent);\n}\n.sc-t1 {\n  --sc-label: var(--chart-2-ink);\n  --sc-dot: var(--chart-2);\n}\n.sc-t2 {\n  --sc-label: var(--chart-3-ink);\n  --sc-dot: var(--chart-3);\n}\n.sc-t3 {\n  --sc-label: var(--chart-neutral-ink);\n  --sc-dot: var(--chart-neutral);\n}\n:is(.sc-t0, .sc-t1, .sc-t2, .sc-t3) {\n  --sc-pale: color-mix(in srgb, var(--sc-dot) 10%, var(--surface));\n  --sc-deep: color-mix(in srgb, var(--sc-label) 80%, var(--ink));\n}\n.sc-weekend {\n  background: color-mix(in srgb, var(--muted) 5%, transparent);\n}\n.sc-column.sc-selected {\n  background: color-mix(in srgb, var(--accent) 5%, transparent);\n}\nbutton.sc-block:enabled:hover {\n  background: color-mix(in srgb, var(--sc-dot) 16%, var(--surface));\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--sc-dot) 45%, transparent);\n}\n.sc-dates button.sc-faint {\n  color: var(--muted);\n}\n.sc-dates .sc-in-week.sc-faint {\n  color: var(--accent);\n}\n/* A row inside an already padded card. Extend the hit area only into known\n   free space. Preserve the host's flex/grid, typography and block sizing. */\n[data-orbit] button[data-inset-row] {\n  --row-space: var(--row-inset, 12px);\n  --row-out: clamp(0px, var(--row-extend, 0px), var(--row-space));\n  position: relative;\n  box-sizing: border-box;\n  width: calc(100% + 2 * var(--row-out));\n  margin-inline: calc(-1 * var(--row-out));\n  padding-inline: var(--row-space);\n  background: transparent;\n  border: 0;\n  border-radius: 9px;\n  box-shadow: none;\n}\n[data-orbit] button[data-inset-row]:is(:hover, :focus-visible):enabled {\n  background: var(--orbit-hover, color-mix(in srgb, currentColor 7%, transparent));\n}\n[data-orbit] button[data-inset-row]:is(:active, [aria-pressed=\"true\"]):enabled {\n  background: var(--orbit-row-hover, color-mix(in srgb, currentColor 10%, transparent));\n}\n[data-orbit] button[data-inset-row]:focus-visible {\n  outline: 2px solid var(--accent, currentColor);\n  outline-offset: -2px;\n}\n/* Keep dividers on the content axis. Remove only the hairlines that touch a\n   highlighted row, without changing its box or the positions of its siblings. */\n[data-orbit] button[data-inset-row=\"divided\"] + button[data-inset-row=\"divided\"]::before {\n  content: \"\";\n  position: absolute;\n  inset-inline: var(--row-space);\n  inset-block-start: 0;\n  height: 1px;\n  background: var(--hair, currentColor);\n  pointer-events: none;\n}\n[data-orbit] button[data-inset-row=\"divided\"]:is(:hover, :focus-visible, :active, [aria-pressed=\"true\"])::before,\n[data-orbit] button[data-inset-row=\"divided\"]:is(:hover, :focus-visible, :active, [aria-pressed=\"true\"]) + button[data-inset-row=\"divided\"]::before {\n  opacity: 0;\n}\n.original-root {\n  accent-color: var(--accent);\n}\n.look-dialog {\n  width: min(980px, 95vw);\n}\n.look-body {\n  padding: 20px 25px 25px;\n}\n.look-controls,\n.look-original,\n.theme-quick,\n.theme-caption,\n#look-current,\n.look-body h3 {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n.look-controls {\n  justify-content: space-between;\n  border-bottom: 1px solid var(--line);\n  padding-bottom: 17px;\n}\n#look-current {\n  flex-wrap: wrap;\n  row-gap: 6px;\n}\n#look-current > span:not(.orb-colors) {\n  font-size: 12px;\n  color: var(--muted);\n}\n#look-current small {\n  width: 100%;\n  flex-basis: 100%;\n}\n.look-body h3 {\n  font-size: 14px;\n  font-weight: 600;\n  gap: 7px;\n}\n.look-body > h3 {\n  margin: 21px 0 12px;\n}\n.look-grid {\n  display: grid;\n  grid-template-columns: repeat(7, minmax(0, 1fr));\n  gap: 12px;\n}\n.look-grid:first-of-type {\n  margin: 0;\n}\n.look-grid:has(:nth-child(4):last-child) {\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n}\n.look-grid button.theme-choice {\n  position: relative;\n  display: block;\n  width: 100%;\n  text-align: left;\n  padding: 0;\n  border-radius: 12px;\n  box-shadow: none;\n  background: var(--surface);\n  color: var(--ink);\n  border: 1px solid var(--line);\n  white-space: normal;\n  overflow: hidden;\n  transition:\n    box-shadow 0.14s,\n    border-color 0.14s;\n}\n.look-grid .theme-choice:hover:enabled {\n  box-shadow: 0 2px 8px color-mix(in srgb, var(--ink) 10%, transparent);\n  border-color: var(--muted);\n}\n.look-grid button.theme-choice[aria-pressed=\"true\"] {\n  border-color: var(--accent);\n  box-shadow: 0 0 0 2px var(--accent);\n}\n.theme-art {\n  display: block;\n  background: var(--art);\n  padding: 10px;\n  border-bottom: 1px solid var(--line);\n}\n.theme-art > span {\n  display: grid;\n  gap: 2px;\n  padding: 10px;\n  border-radius: 7px;\n  background: var(--paper);\n  border: 1px solid var(--frame);\n  color: var(--text);\n}\n.theme-art > span small {\n  color: var(--quiet);\n  font-size: 10px;\n}\n.theme-art > span b {\n  font-size: 15px;\n  letter-spacing: -0.45px;\n  color: var(--text);\n}\n.theme-art > span i {\n  display: flex;\n  gap: 3px;\n  align-items: end;\n  height: 28px;\n  margin-top: 4px;\n}\n.theme-art em {\n  display: block;\n  flex: 1;\n  border-radius: 2px 2px 0 0;\n}\n.theme-caption {\n  padding: 9px 11px;\n  font-weight: 540;\n  font-size: 13px;\n  justify-content: space-between;\n  gap: 3px;\n}\n.theme-caption svg {\n  color: var(--accent);\n  stroke-width: 2.7;\n}\n[aria-pressed=\"false\"] > .theme-caption svg {\n  visibility: hidden;\n}\n.look-original {\n  margin-top: 22px;\n  flex-wrap: wrap;\n}\n.look-original h3 {\n  margin-right: 6px;\n}\n.look-original button {\n  border-color: var(--line);\n  font-size: 12px;\n  min-height: 33px;\n  padding: 4px 9px;\n}\n.look-original button[aria-pressed=\"true\"] {\n  border-color: var(--accent);\n  background: var(--tint);\n}\n.theme-quick {\n  gap: 6px;\n  flex-wrap: wrap;\n}\n.orb-colors {\n  display: inline-flex;\n  flex: none;\n  background: transparent;\n  width: 26px;\n  height: 22px;\n  border-radius: 6px;\n  overflow: hidden;\n  box-shadow: 0 0 0 1px color-mix(in srgb, var(--ink) 18%, transparent);\n}\n.orb-colors i {\n  display: block;\n  flex: 1;\n}\n.orb-colors i:first-child {\n  flex: 1.4;\n}\n.theme-quick .theme-chip {\n  padding: 4px;\n  min-height: 32px;\n  background: transparent;\n  box-shadow: none;\n  border: 1px solid transparent;\n  border-radius: 9px;\n}\n.theme-quick .theme-chip[aria-pressed=\"true\"] {\n  border-color: var(--accent);\n  background: var(--tint);\n}\n.theme-quick .look-switch {\n  margin-left: 8px;\n}\n.theme-quick .look-switch svg:last-child {\n  margin-left: 4px;\n  color: var(--muted);\n}\n.plan-theme {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  font-size: 13px;\n  border-top: 1px solid var(--line);\n  padding: 14px 0;\n  flex-wrap: wrap;\n}\n.plan-theme a {\n  display: inline-flex;\n  gap: 6px;\n  align-items: center;\n  padding: 9px 12px;\n  border-radius: 8px;\n  background: var(--soft);\n  overflow-wrap: anywhere;\n}\n.plan-theme a svg {flex: none}\n.plan-theme select {\n  margin-left: auto;\n}\n.plan-theme small {\n  width: 100%;\n}\n.plan-bindings {\n  display: grid;\n  gap: 6px 14px;\n  grid-template-columns: repeat(auto-fit, minmax(min(170px, 100%), 1fr));\n  margin-block: 12px;\n}\n.plan-bindings > span {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 12px;\n  flex-wrap: wrap;\n}\n.plan-bindings i {\n  width: 13px;\n  height: 13px;\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 20%, transparent);\n  border-radius: 4px;\n}\n.plan-bindings code {\n  margin-left: auto;\n  color: var(--muted);\n  font-size: 11px;\n  overflow-wrap: anywhere;\n}\n.look-dialog footer .plain {\n  color: var(--muted);\n}\n@media (max-width: 910px) {\n  .look-grid {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n  .theme-quick {\n    gap: 4px;\n  }\n  .theme-quick .look-switch {\n    margin-left: 0;\n  }\n}\n@media (max-width: 760px) {\n  .look-controls {\n    align-items: flex-start;\n    flex-direction: column;\n  }\n  .look-body {\n    padding: 15px;\n  }\n  .theme-quick .theme-chip {\n    display: none;\n  }\n  .look-grid,\n  .look-grid:has(:nth-child(4):last-child) {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 10px;\n  }\n  .look-dialog footer button {\n    font-size: 12px;\n    padding: 7px 9px;\n  }\n  .look-original h3 {\n    width: 100%;\n  }\n}\n@media (max-width: 405px) {\n  .look-dialog footer button svg {\n    display: none;\n  }\n  .look-dialog footer {\n    gap: 5px;\n  }\n  .look-dialog footer button {\n    padding-inline: 6px;\n  }\n  .theme-caption {\n    padding: 8px;\n    font-size: 12px;\n  }\n}\n/* Detail surfaces use a single title, a primary fact and a quiet action bar.\n   The body can also live in a narrower component gallery without the dialog. */\n.od-dialog {\n  --od-space: clamp(17px, 4.6vw, 25px);\n  width: min(476px, 94vw);\n  background: var(--surface);\n  color: var(--ink);\n  border: 1px solid var(--line);\n  border-radius: 17px;\n}\n.od-dialog .sheet-head,\n.od-dialog footer {\n  padding: 14px var(--od-space);\n  background: var(--surface);\n  border-color: var(--line);\n}\n.od-dialog .sheet-head {\n  border: 0;\n  padding-bottom: 6px;\n}\n.od-dialog .sheet-head h2 {\n  color: var(--muted);\n  display: inline-flex;\n  gap: 8px;\n  align-items: center;\n  font-size: 14px;\n  font-weight: 500;\n  outline: 0;\n}\n.od-dialog .sheet-head > button {\n  margin-right: -6px;\n  color: var(--muted);\n}\n.od-browse {\n  flex: none;\n  display: flex;\n  gap: 3px;\n  align-items: center;\n  margin-left: auto;\n  color: var(--muted);\n  font-size: 12px;\n  padding-right: 7px;\n  position: relative;\n}\n.od-browse button {\n  color: inherit;\n}\n.od-browse span {\n  min-width: 3.5em;\n  text-align: center;\n}\n.od-browse::after {\n  content: \"\";\n  position: absolute;\n  right: 0;\n  height: 16px;\n  border-right: 1px solid var(--line);\n}\n.od-dialog .od-body {\n  padding: 9px var(--od-space) 22px;\n}\n.od-body {\n  container: od / inline-size;\n  color: var(--ink);\n  font-size: 14px;\n}\n.od-subject,\n.od-kind,\n.od-appointment,\n.od-client,\n.od-who,\n.od-facts dt,\n.od-facts dd,\n.od-plan,\n.od-appointment small {\n  display: flex;\n  align-items: center;\n  min-width: 0;\n}\n.od-body h3 {\n  display: block;\n  margin: 0;\n  font-size: 20px;\n  font-weight: 610;\n  letter-spacing: -0.4px;\n  line-height: 1.4;\n  overflow-wrap: anywhere;\n}\n.od-subject {\n  gap: 9px 14px;\n  justify-content: space-between;\n  align-items: baseline;\n  flex-wrap: wrap;\n}\n.od-subject h3 {\n  flex: 1 1 10em;\n}\n.od-kind {\n  font-size: 12px;\n  font-weight: 540;\n  gap: 6px;\n  padding: 4px 8px;\n  border-radius: 7px;\n  color: var(--sc-deep);\n  background: var(--sc-pale);\n}\n.od-appointment {\n  margin-top: 19px;\n  gap: 15px;\n}\n.od-page {\n  width: 64px;\n  flex: none;\n  display: grid;\n  align-items: center;\n  text-align: center;\n  border-radius: 10px;\n  overflow: hidden;\n  border: 1px solid var(--line);\n  background: var(--surface);\n  color: var(--ink);\n  box-shadow: var(--shadow);\n}\n.od-page span {\n  background: var(--tint);\n  color: var(--accent);\n  font-size: 11px;\n  letter-spacing: 0.15px;\n  font-weight: 600;\n  line-height: 21px;\n}\n.od-page b {\n  font-size: 21px;\n  letter-spacing: -0.5px;\n  font-weight: 620;\n  line-height: 34px;\n}\n.od-appointment strong {\n  font-size: 16px;\n  font-weight: 570;\n  line-height: 1.35;\n  letter-spacing: -0.4px;\n}\n.od-appointment small {\n  gap: 8px;\n  margin-top: 4px;\n  color: var(--muted);\n  font-size: 13px;\n}\n.od-appointment small i {\n  width: 3px;\n  height: 3px;\n  border-radius: 100%;\n  background: currentColor;\n  opacity: 0.65;\n}\n.od-body .od-facts {\n  margin: 22px 0 0;\n  border-top: 1px solid var(--hair);\n  background: none;\n  border-radius: 0;\n  padding: 18px 0 0;\n  gap: 15px;\n}\n.od-facts > div {\n  display: grid;\n  grid-template-columns: 28% minmax(0, 1fr);\n  gap: 12px;\n  align-items: center;\n  font-size: 14px;\n  line-height: 1.5;\n}\n.od-facts dt {\n  color: var(--muted);\n  gap: 8px;\n  font-size: 13px;\n}\n.od-facts dd {\n  gap: 8px;\n  color: var(--ink);\n  font-weight: 500;\n  flex-wrap: wrap;\n}\n.od-facts svg {\n  flex: none;\n}\n.od-who {\n  gap: 9px;\n}\n.od-who .avatar,\n.od-who .mark {\n  width: 26px;\n  height: 26px;\n  font-size: 12px;\n}\n.od-who .mark {\n  border-radius: 7px;\n}\n.od-who .mark svg {\n  width: 16px;\n  height: 16px;\n}\n.od-client {\n  gap: 12px;\n}\n.od-client > .mark {\n  width: 44px;\n  height: 44px;\n  border-radius: 12px;\n}\n.od-client > .mark svg {\n  width: 25px;\n  height: 25px;\n}\n.od-client > div {\n  display: grid;\n  gap: 4px;\n  min-width: 0;\n}\n.od-client small {\n  color: var(--muted);\n  font-size: 13px;\n  line-height: 1.4;\n  overflow-wrap: anywhere;\n}\n.od-amount {\n  margin-left: auto;\n  text-align: right;\n  flex: none;\n}\n.od-amount strong {\n  line-height: 1.35;\n  font-weight: 625;\n  font-size: 22px;\n  letter-spacing: -0.55px;\n}\n.od-progress {\n  --od-color: var(--accent);\n  margin: 23px 0 0;\n  padding: 0;\n  list-style: none;\n  display: grid;\n  grid-template-columns: repeat(4, 1fr);\n  gap: 5px;\n}\n.od-progress li {\n  display: grid;\n  gap: 7px;\n  text-align: center;\n  font-size: 12px;\n  color: var(--muted);\n}\n.od-progress li::before {\n  content: \"\";\n  height: 5px;\n  border-radius: 2px;\n  background: var(--line);\n}\n.od-progress .od-filled::before {\n  background: color-mix(in srgb, var(--od-color) 45%, var(--surface));\n}\n.od-progress [aria-current] {\n  color: var(--od-color);\n  font-weight: 600;\n}\n.od-progress [aria-current]::before {\n  background: var(--od-color);\n}\n.od-progress.od-won {\n  --od-color: var(--success-ink);\n}\n.od-status {\n  font-size: 12px;\n  font-weight: 500;\n  padding: 2px 7px;\n  border-radius: 6px;\n  background: color-mix(in srgb, currentColor 10%, var(--surface));\n}\n.od-late {\n  color: var(--danger-ink);\n}\n.od-soon {\n  color: var(--warning-ink);\n}\n.od-plan {\n  gap: 7px;\n}\n.od-plan:before {\n  content: \"\";\n  width: 8px;\n  height: 8px;\n  border-radius: 3px;\n  background: var(--od-dot);\n}\n.od-id {\n  font-variant-numeric: tabular-nums;\n  letter-spacing: 0.3px;\n}\n.od-facts button.icon-btn {\n  min-width: 28px;\n  min-height: 28px;\n  padding: 5px;\n  color: var(--muted);\n}\n.od-body textarea {\n  margin-top: 15px;\n  color: var(--ink);\n  background: var(--surface);\n}\n.od-dialog footer {\n  align-items: center;\n  gap: 10px;\n  padding-block: 16px;\n}\n.od-dialog footer small {\n  margin-right: auto;\n  color: var(--muted);\n}\n.od-dialog footer :is(label, .plain) {\n  color: var(--muted);\n  font-size: 13px;\n  white-space: nowrap;\n}\n.od-dialog footer > .plain {\n  min-height: 32px;\n  padding-inline: 3px;\n}\n.od-dialog .od-copied {\n  color: var(--success-ink);\n}\n.od-dialog footer select {\n  flex: 1;\n  min-width: 0;\n  max-width: 180px;\n  margin-right: auto;\n}\n.od-dialog footer .primary {\n  flex: none;\n}\n@container od (max-width:344px) {\n  .od-body h3 {\n    font-size: 18px;\n  }\n  .od-subject h3 {\n    flex-basis: 8em;\n  }\n  .od-kind {\n    font-size: 12px;\n  }\n  .od-client {\n    gap: 9px;\n    flex-wrap: wrap;\n  }\n  .od-client > .mark {\n    width: 36px;\n    height: 36px;\n    border-radius: 10px;\n  }\n  .od-client > .mark svg {\n    width: 21px;\n    height: 21px;\n  }\n  .od-client > div:nth-child(2) {\n    flex: 1 1 94px;\n  }\n  .od-client .od-amount {\n    margin-left: 0;\n    text-align: left;\n  }\n  .od-amount strong {\n    font-size: 18px;\n  }\n  .od-page {\n    width: 58px;\n  }\n  .od-appointment {\n    gap: 11px;\n  }\n  .od-appointment small {\n    font-size: 12px;\n    gap: 6px;\n  }\n  .od-facts > div {\n    grid-template-columns: 82px minmax(0, 1fr);\n    gap: 9px;\n  }\n  .od-facts dt {\n    gap: 6px;\n  }\n  .od-facts dd {\n    gap: 6px;\n    font-size: 13px;\n  }\n}\n@media (max-width: 380px) {\n  .od-browse {\n    padding-right: 4px;\n    gap: 0;\n  }\n  .od-dialog .sheet-head {\n    gap: 4px;\n  }\n  .od-dialog .sheet-head button {\n    min-width: 30px;\n  }\n  .od-dialog footer {\n    gap: 7px;\n  }\n  .od-dialog footer label {\n    font-size: 12px;\n  }\n  .od-dialog footer .primary {\n    padding-inline: 10px;\n    gap: 6px;\n  }\n}\n.original-body button[data-scene-menu] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: flex-start;\n  gap: 9px;\n  max-width: 100%;\n  height: 38px;\n  min-height: 36px;\n  font:\n    650 17px/1.25 -apple-system,\n    BlinkMacSystemFont,\n    \"PingFang SC\",\n    \"Microsoft Yahei\",\n    sans-serif;\n  color: inherit;\n  border: 0;\n  background: none;\n  border-radius: 9px;\n  box-shadow: none;\n  padding: 2px 4px;\n  white-space: nowrap;\n  letter-spacing: -0.45px;\n}\n.original-body button[data-scene-menu]:hover {\n  background: color-mix(in srgb, currentColor 7%, transparent);\n}\nbutton[data-scene-menu] .scene-mark,\n#scene-picker .scene-mark {\n  flex-shrink: 0;\n  width: 32px;\n  height: 32px;\n  border-radius: 9px;\n  display: inline-grid;\n  place-items: center;\n  background: var(--logo-bg);\n  color: var(--logo-ink);\n}\n.original-body button[data-scene-menu] > svg.ph {\n  opacity: 0.7;\n}\n.original-body #scene-picker {\n  --pick-bg: var(--aw-surface, var(--surface));\n  --pick-text: var(--aw-ink, var(--ink));\n  --pick-muted: var(--aw-muted, var(--muted));\n  --pick-row: var(--aw-tint, var(--tint));\n  margin: auto;\n  position: fixed;\n  inset: 0;\n  padding: 12px;\n  border: 1px solid color-mix(in srgb, var(--pick-text) 13%, transparent);\n  width: min(440px, calc(100vw - 26px));\n  height: fit-content;\n  max-height: 90dvh;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  scroll-padding-block: 65px 12px;\n  border-radius: 20px;\n  background: var(--pick-bg);\n  color: var(--pick-text);\n  text-align: left;\n  box-shadow: 0 25px 90px #0003;\n  font:\n    14px/1.45 -apple-system,\n    BlinkMacSystemFont,\n    \"Segoe UI\",\n    \"PingFang SC\",\n    \"Microsoft YaHei\",\n    sans-serif;\n}\n#scene-picker::backdrop {\n  background: var(--orbit-backdrop, rgb(0 0 0 / 45%));\n  backdrop-filter: blur(5px);\n}\n.original-root[data-palette] #scene-picker a[aria-current] .scene-mark {\n  background: var(--accent);\n  color: var(--on-accent);\n}\n#scene-picker .pick-head {\n  position: sticky;\n  z-index: 1;\n  top: -12px;\n  margin-top: -12px;\n  background: var(--pick-bg);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 17px 8px 11px 12px;\n  font-weight: 600;\n  font-size: 17px;\n}\n#scene-picker button {\n  background: none;\n  border: none;\n  box-shadow: none;\n  display: grid;\n  place-items: center;\n  width: 33px;\n  height: 33px;\n  color: inherit;\n  min-height: 30px;\n  padding: 0;\n  border-radius: 8px;\n}\n#scene-picker a {\n  display: flex;\n  align-items: center;\n  gap: 13px;\n  padding: 13px 12px;\n  text-decoration: none;\n  color: inherit;\n  border-radius: 12px;\n  font-size: 15px;\n}\n#scene-picker a:is(:hover, :focus-visible, [aria-current]),\n#scene-picker button:hover {\n  background: var(--pick-row);\n}\n#scene-picker .scene-mark {\n  width: 40px;\n  height: 40px;\n  border-radius: 12px;\n}\n#scene-picker a span:nth-child(2) {\n  flex: 1;\n  min-width: 0;\n}\n#scene-picker a b {\n  font-size: 15px;\n  color: inherit;\n  font-weight: 600;\n}\n#scene-picker a small {\n  color: var(--pick-muted);\n  font-size: 12px;\n  display: block;\n  margin-top: 3px;\n  line-height: 1.5;\n}\n#scene-picker .pick-foot {\n  font-size: 12px;\n  color: var(--pick-muted);\n  margin: 8px 12px 5px;\n}\nbody:has(#scene-picker[open]) {\n  overflow: hidden;\n}\n@media (max-width: 600px) {\n  #scene-picker a {\n    gap: 10px;\n    padding: 10px;\n  }\n  #scene-picker .scene-mark {\n    width: 34px;\n    height: 34px;\n  }\n  body button[data-scene-menu] {\n    font-size: 15px;\n    gap: 6px;\n  }\n  button[data-scene-menu] .scene-mark {\n    height: 28px;\n    width: 28px;\n  }\n}\nnav [data-template-link] > svg:last-child {\n  margin-left: auto;\n  color: var(--muted);\n}\nnav [data-template-link] > svg:first-child {\n  color: var(--accent);\n}\n#sheet:has(nav [data-template-link]) {\n  scroll-padding-top: 76px;\n}\n#rail .section-label {\n  margin-top: 17px;\n  margin-bottom: 6px;\n}\n#rail .section-label:first-child {\n  margin-top: 18px;\n}\n#rail nav {\n  /* Only the link list scrolls on short screens. Keep keyboard focus rings inside it. */\n  min-height: 0;\n  overflow-y: auto;\n  scrollbar-width: thin;\n  margin-inline: -4px;\n  padding-inline: 4px;\n  padding-bottom: 8px;\n}\n#rail .rail-bottom {\n  padding-top: 8px;\n}\n#top button.crumb {\n  gap: 6px;\n  min-height: 32px;\n  color: var(--muted);\n  font-size: 13px;\n  padding: 5px;\n}\n@media (max-height: 1410px) {\n  #rail nav button {\n    min-height: 34px;\n    padding-block: 7px;\n  }\n  #rail .section-label {\n    margin-top: 14px;\n  }\n}\n/* Keep the monthly target reachable when the template menu grows. */\n@media (max-height: 1320px) {\n  #rail .month {\n    padding-block: 9px;\n  }\n  #rail .month b {\n    padding-block: 2px;\n  }\n  #rail .month .ticks {\n    height: 10px;\n    margin-bottom: 3px;\n  }\n  #rail .section-label,\n  #rail .section-label:first-child {\n    margin-top: 10px;\n  }\n}\n@media (max-height: 1270px) {\n  #rail .month {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    margin-bottom: 4px;\n    padding: 7px 10px;\n  }\n  #rail .month b {\n    font-size: 14px;\n    padding: 0;\n  }\n  #rail .month :is(.ticks, small, svg) {\n    display: none;\n  }\n  #rail .brand {\n    height: 60px;\n  }\n  #rail nav button {\n    margin-bottom: 1px;\n  }\n  #rail .rail-bottom {\n    padding-block: 5px 8px;\n  }\n}\n@media (max-height: 1150px) {\n  #rail nav button {\n    min-height: 32px;\n    padding-block: 5px;\n  }\n}\n@media (max-height: 1070px) {\n  #rail .month {\n    display: none;\n  }\n}\n@media (max-height: 1030px) {\n  #rail nav button {\n    min-height: 31px;\n    padding-block: 4px;\n    margin-bottom: 0;\n  }\n  #rail .section-label,\n  #rail .section-label:first-child {\n    margin-block: 8px 4px;\n  }\n  #rail nav {\n    padding-bottom: 4px;\n  }\n}\n/* Keep all 21 destinations visible on 900px-tall desktop displays. */\n@media (min-height: 900px) and (max-height: 960px) {\n  #rail nav button { min-height: 28px; padding-block: 3px; }\n}\n@media (max-width: 760px) {\n  #top button.crumb {\n    display: none;\n  }\n}\n/* Opt-in native switch. Pair with a labelled row ≥44px tall, an explicit\n   save status and rollback. The host owns state and async cancellation. */\ninput[type=\"checkbox\"][role=\"switch\"].ui-switch {\n  -webkit-appearance: none;\n  appearance: none;\n  box-sizing: border-box;\n  display: inline-flex;\n  flex: none;\n  position: relative;\n  align-items: center;\n  vertical-align: middle;\n  cursor: pointer;\n  margin: 0;\n  padding: 0;\n  width: 40px;\n  height: 24px;\n  border: 1px solid var(--muted, #606975);\n  border-radius: 24px;\n  background: var(--line, #dfe4ea);\n  background: color-mix(in srgb, var(--line, #dfe4ea) 55%, var(--surface, white));\n  color: var(--muted, #606975);\n  box-shadow: none;\n  transition:\n    background-color 0.15s,\n    border-color 0.15s;\n}\ninput[type=\"checkbox\"][role=\"switch\"].ui-switch::before {\n  content: \"\";\n  display: block;\n  box-sizing: border-box;\n  width: 16px;\n  height: 16px;\n  margin-inline-start: 3px;\n  border-radius: 50%;\n  background: currentColor;\n  transition: margin-inline-start 0.15s;\n}\ninput[type=\"checkbox\"][role=\"switch\"].ui-switch:checked {\n  border-color: var(--accent, #345cf0);\n  background: var(--accent, #345cf0);\n  color: var(--on-accent, var(--surface, white));\n}\ninput[type=\"checkbox\"][role=\"switch\"].ui-switch:checked::before {\n  margin-inline-start: 19px;\n}\ninput[type=\"checkbox\"][role=\"switch\"].ui-switch:focus-visible {\n  outline: 2px solid var(--accent, #345cf0);\n  outline-offset: 3px;\n}\ninput[type=\"checkbox\"][role=\"switch\"].ui-switch:is(:disabled, [aria-disabled=\"true\"]) {\n  opacity: 0.54;\n  cursor: not-allowed;\n}\ninput[type=\"checkbox\"][role=\"switch\"].ui-switch[aria-busy=\"true\"] {\n  opacity: 1;\n  cursor: progress;\n}\ninput[type=\"checkbox\"][role=\"switch\"].ui-switch[aria-busy=\"true\"]::before {\n  background: none;\n  border: 2px solid currentColor;\n  border-inline-end-color: transparent;\n  animation: ui-switch-spin 0.65s linear infinite;\n}\n@keyframes ui-switch-spin {\n  to {\n    transform: rotate(360deg);\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  input[type=\"checkbox\"][role=\"switch\"].ui-switch,\n  input[type=\"checkbox\"][role=\"switch\"].ui-switch::before,\n  input[type=\"checkbox\"][role=\"switch\"].ui-switch[aria-busy=\"true\"]::before {\n    animation: none;\n    transition: none;\n  }\n}\n@media (forced-colors: active) {\n  input[type=\"checkbox\"][role=\"switch\"].ui-switch {\n    appearance: auto;\n    width: 24px;\n    accent-color: auto;\n  }\n  input[type=\"checkbox\"][role=\"switch\"].ui-switch::before {\n    content: none;\n  }\n}\n/* Reusable, decorative indicators. Each consumer supplies the live status text.\n   Determinate progress uses a measured value on the host progressbar. */\n.ui-spin,\n.ui-dots,\n.ui-spokes,\n.ui-wait-line,\n.ui-skeleton {\n  box-sizing: border-box;\n  display: inline-block;\n  position: relative;\n  flex: none;\n  vertical-align: middle;\n  pointer-events: none;\n}\n.ui-spin,\n.ui-spokes {\n  width: var(--ui-size, 1em);\n  height: var(--ui-size, 1em);\n  color: inherit;\n}\n.ui-spin {\n  overflow: clip;\n}\n.ui-spin::before,\n.ui-spin::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  border-radius: 50%;\n  border: var(--ui-stroke, 2px) solid currentColor;\n}\n.ui-spin::before {\n  opacity: 0.22;\n}\n.ui-spin::after {\n  border-inline-start-color: transparent;\n  border-bottom-color: transparent;\n  animation: orbit-spin 0.78s linear infinite;\n}\n.ui-spokes {\n  animation: orbit-spin 1s steps(10) infinite;\n}\n.ui-spokes > i {\n  position: absolute;\n  top: 0;\n  left: 44.5%;\n  height: 26%;\n  width: 11%;\n  border-radius: 99px;\n  background: currentColor;\n  transform: rotate(calc(var(--i) * 36deg));\n  transform-origin: center 192.3077%;\n  opacity: calc(0.19 + var(--i) * 0.09);\n}\n.ui-dots {\n  width: 1.65em;\n  display: inline-flex;\n  gap: 0.2em;\n  align-items: center;\n  justify-content: center;\n  height: 1em;\n}\n.ui-dots i {\n  width: 0.4em;\n  height: 0.4em;\n  border-radius: 50%;\n  background: currentColor;\n  animation: orbit-dot 1.1s ease-in-out infinite;\n  animation-delay: calc(var(--i) * 0.14s - 0.4s);\n}\n.ui-wait-line,\n.ui-skeleton {\n  overflow: hidden;\n  border-radius: var(--ui-corner, 5px);\n}\n.ui-wait-line {\n  display: block;\n  width: 100%;\n  height: 4px;\n  background: color-mix(in srgb, currentColor 16%, transparent);\n}\n.ui-skeleton {\n  width: 100%;\n  height: 0.85em;\n  background: var(\n    --ui-placeholder,\n    color-mix(in srgb, var(--ink, CanvasText) 10%, var(--surface, Canvas))\n  );\n}\n.ui-skeleton::before,\n.ui-wait-line::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  transform: translateX(-100%);\n  animation: orbit-sweep 1.8s ease-in-out infinite;\n}\n.ui-skeleton::before {\n  background: linear-gradient(\n    100deg,\n    transparent,\n    color-mix(in srgb, var(--surface, Canvas) 62%, transparent),\n    transparent\n  );\n}\n.ui-wait-line::before {\n  width: 44%;\n  background: currentColor;\n  transform: translateX(0);\n  animation: orbit-slide 1.1s ease-in-out infinite alternate;\n}\n@keyframes orbit-spin {\n  to {\n    transform: rotate(1turn);\n  }\n}\n@keyframes orbit-dot {\n  0%,\n  65%,\n  100% {\n    opacity: 0.3;\n    transform: translateY(0);\n  }\n  32% {\n    opacity: 1;\n    transform: translateY(-0.22em);\n  }\n}\n@keyframes orbit-sweep {\n  to {\n    transform: translateX(100%);\n  }\n}\n@keyframes orbit-slide {\n  to {\n    transform: translateX(127%);\n  }\n}\n/* Four distinct indeterminate cues, each with a recognisable still frame. */\n.ui-equalizer,\n.ui-pixels,\n.ui-orbit,\n.ui-scan {\n  box-sizing: border-box;\n  font-size: var(--ui-size, 1em);\n  display: inline-flex;\n  flex: none;\n  vertical-align: middle;\n  pointer-events: none;\n  align-items: center;\n  justify-content: center;\n  position: relative;\n  width: 1em;\n  height: 1em;\n  gap: 0.125em;\n}\n.ui-equalizer i {\n  width: 0.125em;\n  height: 100%;\n  border-radius: 0.0833em;\n  background: currentColor;\n  transform: scaleY(0.36);\n  animation: orbit-pulse 1.04s ease-in-out infinite;\n  animation-delay: calc(-142ms * var(--i));\n}\n.ui-equalizer i:nth-child(even) {\n  transform: scaleY(0.82);\n}\n.ui-equalizer i:nth-child(3) {\n  transform: scaleY(0.6);\n}\n@keyframes orbit-pulse {\n  0%,\n  100% {\n    transform: scaleY(0.25);\n  }\n  50% {\n    transform: scaleY(1);\n  }\n}\n.ui-pixels {\n  display: inline-grid;\n  align-items: stretch;\n  grid-template-columns: repeat(3, 1fr);\n  grid-template-rows: repeat(3, 1fr);\n}\n.ui-pixels i {\n  border-radius: 0.0833em;\n  background: currentColor;\n  opacity: 0.7;\n  animation: orbit-flash 1.75s ease-in-out infinite;\n  animation-delay: calc(var(--i) * 110ms - 1.75s);\n}\n@keyframes orbit-flash {\n  0%,\n  100% {\n    opacity: 0.25;\n    transform: scale(0.82);\n  }\n  24%,\n  43% {\n    opacity: 1;\n    transform: scale(1);\n  }\n}\n.ui-orbit {\n  border-radius: 50%;\n  border: 0.0833em solid color-mix(in srgb, currentColor 22%, transparent);\n  animation: orbit-spin 1.5s linear infinite;\n}\n.ui-orbit i {\n  position: absolute;\n  inset: auto -0.1667em auto auto;\n  width: 0.2917em;\n  height: 0.2917em;\n  border-radius: 50%;\n  background: currentColor;\n}\n.ui-orbit i:nth-child(2) {\n  inset: auto auto auto -0.1667em;\n  background: var(--ui-highlight, currentColor);\n}\n.ui-scan {\n  border: 0.0625em solid currentColor;\n  border-radius: 0.2083em;\n  flex-direction: column;\n  gap: 0.125em;\n  width: 0.875em;\n}\n.ui-scan i {\n  width: 0.4583em;\n  height: 0.0833em;\n  background: currentColor;\n  opacity: 0.65;\n  border-radius: 0.0833em;\n}\n.ui-scan::after {\n  content: \"\";\n  position: absolute;\n  left: -0.2083em;\n  right: -0.2083em;\n  height: 0.0833em;\n  background: var(--ui-highlight, currentColor);\n  box-shadow: 0 0 0.25em var(--ui-highlight, currentColor);\n  border-radius: 0.1667em;\n  animation: orbit-scan 1.4s ease-in-out infinite alternate;\n}\n@keyframes orbit-scan {\n  from {\n    transform: translateY(-0.375em);\n  }\n  to {\n    transform: translateY(0.375em);\n  }\n}\n\n@media (prefers-reduced-motion: reduce), (forced-colors: active) {\n  .ui-equalizer i,\n  .ui-pixels i,\n  .ui-orbit,\n  .ui-scan::after,\n  .ui-spin::after,\n  .ui-spokes,\n  .ui-dots i,\n  .ui-wait-line::before,\n  .ui-skeleton::before {\n    animation: none;\n  }\n  .ui-wait-line::before {\n    transform: translateX(64%);\n  }\n}\n@media (forced-colors: active) {\n  :is(.ui-equalizer, .ui-pixels, .ui-orbit, .ui-scan, .ui-dots, .ui-spokes) i,\n  .ui-scan::after {\n    forced-color-adjust: none;\n    background: CanvasText;\n  }\n  .ui-skeleton,\n  .ui-wait-line {\n    outline: 1px solid GrayText;\n    outline-offset: -1px;\n  }\n}\n/* Orbit changes only the marks that carry selection or feedback. Keep the\n   static affordances for reduced motion, forced colors and older engines. */\n@media (prefers-reduced-motion: no-preference) and (forced-colors: none) {\n  /* Overview restores focus after rebuilding the rows. Reveal the indicator\n     for the active metric on focus, leaving the original line at rest. */\n  .money-tiles button[data-money][aria-pressed=\"true\"]:focus {\n    box-shadow: none;\n  }\n  .money-tiles button[data-money][aria-pressed=\"true\"]:focus::after {\n    content: \"\";\n    position: absolute;\n    pointer-events: none;\n    inset: auto 0 0;\n    height: 3px;\n    background: var(--accent);\n    animation: orbit-active-metric 220ms cubic-bezier(0.2, 0.8, 0.24, 1);\n  }\n  @keyframes orbit-active-metric {\n    from {\n      transform: scaleX(0.12);\n    }\n    to {\n      transform: scaleX(1);\n    }\n  }\n\n  /* The queue keeps the same buttons while the detail is replaced. Extend\n     the existing leading rule to the off state so fast changes can reverse. */\n  .rn-ticket[aria-current=\"false\"]::before {\n    content: \"\";\n    position: absolute;\n    pointer-events: none;\n    inset: 23% auto 23% 0;\n    width: 3px;\n    border-radius: 5px;\n    background: var(--accent);\n    transform: scaleY(0);\n    opacity: 0;\n  }\n  .rn-ticket[aria-current]::before {\n    transition:\n      transform 180ms cubic-bezier(0.2, 0.8, 0.25, 1),\n      opacity 120ms ease-out;\n  }\n\n  /* The selected timeline button regains focus after both panels update.\n     The date highlight belongs to this handoff, never to the initial deck. */\n  #jump-featured:has([data-lib-jump][aria-pressed=\"true\"]:focus) #live-event .od-page {\n    animation: orbit-linked-date 320ms ease-out;\n  }\n  @keyframes orbit-linked-date {\n    from {\n      border-color: var(--accent);\n      box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 15%, transparent);\n    }\n  }\n\n  #lib-switch {\n    transition: background-color 160ms ease-out;\n  }\n  #lib-switch::before {\n    transition:\n      transform 190ms cubic-bezier(0.24, 0.86, 0.36, 1),\n      background-color 140ms ease;\n  }\n\n  /* The app adds this class only after the clipboard operation succeeds. */\n  .od-dialog [data-od-copy].od-copied svg {\n    animation: orbit-copy-check 180ms cubic-bezier(0.3, 0.65, 0.4, 1);\n  }\n  @keyframes orbit-copy-check {\n    from {\n      clip-path: inset(0 100% 0 0);\n    }\n    to {\n      clip-path: inset(0);\n    }\n  }\n}\n\n/* Reveal actions and status where the result appears. Keep dense lists, tables\n   and the actual targets fixed, including on short pointer / keyboard presses. */\n@media (prefers-reduced-motion: no-preference) and (forced-colors: none) {\n  .qa-list button[data-qa-row],\n  .qa-demo .qa-chips button,\n  #jump-featured .live-stream button,\n  .lib-directory [data-lib-tab],\n  .lib-heat button {\n    transition:\n      background-color 0.16s ease,\n      border-color 0.17s ease,\n      color 0.16s;\n  }\n  #catalog :is(.qa-actions, .qa-chips, .ld-buttons, .dc-bar, .ax-actions) button:enabled > svg,\n  #catalog\n    :is(.icon-btn, [data-qa-choice], .live-income, .lib-opportunity):enabled\n    > svg:first-child,\n  #catalog :is(.live-income, .lib-opportunity):enabled > span:first-child > svg:last-child {\n    transition:\n      scale 0.15s ease,\n      translate 0.2s ease,\n      rotate 0.18s ease;\n  }\n  #catalog\n    :is(.qa-actions, .qa-chips, .ld-buttons, .dc-bar, .ax-actions)\n    button:enabled:active\n    > svg,\n  #catalog :is(.icon-btn, [data-qa-choice]):enabled:active > svg {\n    scale: 0.84;\n  }\n  #catalog\n    :is(.live-income, .lib-opportunity):enabled:is(:hover, :focus-visible)\n    > span:first-child\n    > svg:last-child {\n    translate: 2px -2px;\n  }\n  [data-qa=\"menu\"][aria-expanded=\"true\"] svg {\n    rotate: 180deg;\n  }\n  #qa-menu:not([hidden]),\n  #qa-add:not([hidden]) {\n    animation: orbit-reveal 0.16s ease-out;\n  }\n  @keyframes orbit-reveal {\n    from {\n      opacity: 0.3;\n      translate: 0 -3px;\n    }\n  }\n}\n/* Cast shadows and inset highlights follow the host's light direction. */\n#catalog {\n  --kit-dark: var(--ink);\n  --kit-light: var(--surface);\n  --kit-shade-soft: color-mix(in srgb, var(--kit-dark) 7%, transparent);\n  --kit-shade: color-mix(in srgb, var(--kit-dark) 13%, transparent);\n  --kit-shade-deep: color-mix(in srgb, var(--kit-dark) 20%, transparent);\n}\n[data-mode=\"dark\"] #catalog {\n  --kit-dark: var(--canvas);\n  --kit-light: var(--ink);\n}\n.kit-grid {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: var(--gap);\n  align-items: stretch;\n}\n@container surface (max-width:1329px) {\n  .kit-grid {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n}\n@container surface (max-width:979px) {\n  .kit-grid {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n}\n@container surface (max-width:641px) {\n  .kit-grid {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\n.kit-cell {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 18px;\n  background: var(--surface);\n  border: 1px solid var(--line);\n  border-radius: 16px;\n  box-shadow: var(--shadow);\n  padding: clamp(16px, var(--original-unit,1.5cqi), 24px);\n  scroll-margin-top: 80px;\n}\n.kit-cell > h3 {\n  display: flex;\n  align-items: center;\n  font-size: 15px;\n  line-height: 1.4;\n  font-weight: 590;\n  gap: 9px;\n}\n.kit-cell > h3 svg {\n  color: var(--muted);\n  flex: none;\n}\n.kit-cell:focus {\n  outline: 2px solid var(--accent);\n  outline-offset: 3px;\n}\n.kit-body {\n  container: kit-body / inline-size;\n  min-height: 150px;\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  gap: 12px;\n  min-width: 0;\n}\n.kit-count {\n  display: inline-block;\n  font-size: 12px;\n  font-weight: 500;\n  vertical-align: middle;\n  color: var(--muted);\n  margin-inline-start: 10px;\n}\n.kit-body :is(button, input, select) {\n  font-variant-numeric: tabular-nums;\n}\n@media (prefers-reduced-motion: reduce) {\n  .kit-body *,\n  .kit-body *::before,\n  .kit-body *::after {\n    transition: none !important;\n    animation: none !important;\n    scroll-behavior: auto !important;\n  }\n}\n.domain-grid article > a img {\n  aspect-ratio: 3/2;\n  object-fit: cover;\n  object-position: top;\n}\n.page-head .lib-templates {\n  font-size: 13px;\n  gap: 5px;\n  display: flex;\n  align-items: center;\n  padding: 8px 12px;\n  background: var(--surface);\n  border: 1px solid var(--line);\n  border-radius: 9px;\n}\n.page-head .lib-templates:hover {\n  background: var(--hover);\n}\n@media (max-width:355px) {\n  .page-head .lib-templates {font-size:12px;padding-inline:7px}\n  .page-head .lib-templates svg {display:none}\n}\n\n/* The first row and standalone panels can also be reached through catalog search. */\n#catalog .live-deck [id^=\"live-\"], #catalog :is(#ld-spinner,#ld-skeleton,#widgets,#feedback,#chart-panels) {\n  scroll-margin-top: 80px;\n}\n/* Numeric entrances. The original text still determines every position and accessible name.\n   Only the aria-hidden layer moves. No counter replaces the value on the page. */\n.orbit-figure {\n  position: relative;\n  display: inline-block;\n  white-space: pre;\n  pointer-events: none;\n}\n.orbit-figure > [data-original] {\n  opacity: 0;\n}\n.orbit-figure > [aria-hidden] {\n  position: absolute;\n  inset: 0;\n  user-select: none;\n}\n.orbit-figure [data-window] {\n  display: inline-block;\n  clip-path: inset(0 -0.04em);\n  mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent);\n}\n.orbit-figure [data-roll] {\n  display: block;\n  position: relative;\n}\n.orbit-figure [data-glyph]::after {\n  content: attr(data-glyph);\n}\n.orbit-figure [data-roll]::before {\n  content: attr(data-roll);\n  position: absolute;\n  inset: auto 0 100%;\n  text-align: center;\n  opacity: 0.62;\n}\n@media print, (prefers-reduced-motion: reduce), (forced-colors: active) {\n  .orbit-figure > [data-original] {\n    opacity: 1;\n  }\n  .orbit-figure > [aria-hidden] {\n    display: none;\n  }\n}";
// The original document root is 14px. rem in a shadow tree otherwise uses the other site's root.
const materials="/* Keep the full grid fluid. Bound only controls whose value or hit count has a fixed length. */\n.kit-cell {\n  border-color: var(--surface-edge);\n  box-shadow: var(--surface-shadow);\n}\n.kit-cell > h3 { letter-spacing: -.015em }\n.pk-qty, .pk-stars, .pk-digits, .pk-recorder {\n  align-self: center;\n  max-width: 100%;\n}\n.pk-qty {\n  width: min(100%, calc(2 * 44px + 10ch + 40px));\n  padding: 6px;\n  background: var(--recessed);\n  box-shadow: var(--inset-shadow);\n}\n.pk-qty input { min-width: 0; font-variant-numeric: tabular-nums }\n.pk-qty button, .pk-meter button[aria-pressed=\"true\"] {\n  background: var(--control);\n  border-color: var(--surface-edge);\n  box-shadow: var(--control-shadow);\n  transition: transform .15s, background-color .15s, box-shadow .15s;\n}\n.pk-qty button:hover:enabled {\n  background: var(--raised);\n  border-color: var(--orbit-control-hover);\n  transform: translateY(-1px);\n}\n.pk-qty button:active:enabled {\n  box-shadow: var(--inset-shadow);\n  background: var(--selected);\n}\n.pk-stars { width: min(100%, 244px); gap: clamp(0px, 1.5cqi, 6px) }\n.pk-stars button[role=\"radio\"] { min-width: 0; min-height: 44px }\n.pk-digits { width: min(100%, 280px) }\n.pk-recorder { width: min(100%, 322px) }\n.pk-recorder kbd { background: var(--control); box-shadow: 0 2px var(--surface-edge), var(--control-shadow) }\n.pk-meter div, .pk-recorder:not([aria-pressed=true]), .pk-digits input:not(.pk-ok) ~ span {\n  background: var(--recessed);\n  box-shadow: var(--inset-shadow);\n}\n#pk-money .kit-body { width: min(100%, 336px); align-self: center }\n#jump-tactile .kit-body { width: min(100%, 448px); align-self: center }\n#jump-choice .kit-body { width: min(100%, 336px); align-self: center }\n#jump-choice .ck-three button[aria-pressed=true] { background: var(--selected); font-weight: 600 }\n#jump-choice .ck-options button[aria-pressed=true] { font-weight: 600 }\n#jump-tactile .tk-toggle:has(:enabled):hover, #jump-tactile .tk-check:has(:enabled):hover {\n  background: var(--hover);\n}\n#jump-tactile .ui-switch:before, .tk-tick > span { box-shadow: var(--control-shadow) }\n#jump-tactile .ui-switch:not(:checked) { box-shadow: var(--inset-shadow) }\n#jump-tactile .tk-vote-box { background: var(--recessed); box-shadow: var(--inset-shadow) }\n#jump-tactile .tk-vote { box-shadow: var(--control-shadow) }\n#jump-tactile .tk-vote:active { scale: .95 }\n#jump-precision .pk-track button:active::before { transform: scale(1.18); box-shadow: var(--control-shadow) }\n\n/* The stand-alone catalog and the lab use exactly the same cards and control mechanics. */\n[data-lab-frame] #main:has(.kit-compare) { padding: clamp(14px, 2.4vw, 26px) }\n.kit-compare > h1 {\n  position: absolute; width: 1px; height: 1px;\n  overflow: hidden; clip-path: inset(50%);\n}\n.kit-compare .lib-group:first-of-type { margin-top: 0 }\n.kit-compare .lib-group h2 { font-size: 17px; margin-bottom: 14px }\n.kit-compare .kit-grid {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: clamp(10px, calc(1.6 * var(--space)), 20px);\n}\n.kit-compare .kit-cell {\n  border-radius: var(--panel-radius);\n  padding: clamp(14px, calc(1.4 * var(--space) + .55vw), 25px);\n  gap: clamp(12px, calc(1.6 * var(--space)), 20px);\n  box-shadow: var(--panel-shadow);\n  border-color: var(--border);\n}\n.kit-compare .kit-body { gap: clamp(8px, calc(1.2 * var(--space)), 14px) }\n@media (min-width: 1200px) {\n  .kit-compare .kit-grid { grid-template-columns: repeat(4, minmax(0, 1fr)) }\n}\n@media (max-width: 619px) {\n  .kit-compare .kit-grid { grid-template-columns: minmax(0, 1fr) }\n}";
const palettes={"production":{"name":"生产监控","mode":"dark","tokens":{"canvas":"#161616","surface":"#212120","soft":"#2F2F2E","subtle":"#2B2B2A","recessed":"#2F2F2E","control":"#242423","raised":"#353534","hover":"#313130","selected":"#3A3A39","surface-edge":"#3B3A39","surface-shadow":"inset 0 1px 0 #FFFFFF06, 0 3px 9px #00000020","control-shadow":"inset 0 1px 0 #FFFFFF0D, 0 2px 4px #00000033","inset-shadow":"inset 0 1px 2px #00000033","ink":"#F8F6F1","muted":"#A8A7A4","line":"#40403E","hair":"#353533","accent":"#EFE8DB","tint":"#363533","primary":"#EFE8DB","feature":"#EFE8DB","on-feature":"#161616","feature-line":"#161616","on-accent":"#161616","on-primary":"#161616","chart-2":"#D69C70","chart-3":"#9386B3","chart-4":"#73726F","chart-5":"#4E4E4C","chart-neutral":"#777674","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #0000001a","danger":"#F38B84","success":"#88C39F","warning":"#F1B266","info":"#98AFE9","chart-2-ink":"#D69C70","chart-3-ink":"#ACA2C3","chart-neutral-ink":"#A7A6A3","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23A8A7A4' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#000000","danger-ink":"#F38B84","on-success":"#000000","success-ink":"#88C39F","on-warning":"#000000","warning-ink":"#F1B266","on-info":"#000000","info-ink":"#98AFE9"}},"commerce":{"name":"电商仪表盘","mode":"dark","tokens":{"canvas":"#0F0F0F","surface":"#1B1B1B","soft":"#292929","subtle":"#282828","recessed":"#2A2A2A","control":"#1E1E1E","raised":"#303030","hover":"#2C2C2C","selected":"#353535","surface-edge":"#363635","surface-shadow":"inset 0 1px 0 #FFFFFF06, 0 3px 9px #00000020","control-shadow":"inset 0 1px 0 #FFFFFF0D, 0 2px 4px #00000033","inset-shadow":"inset 0 1px 2px #00000033","ink":"#FAFAF7","muted":"#A7A7A6","line":"#3B3B3B","hair":"#30302F","accent":"#C1E704","tint":"#2C3019","primary":"#C1E704","feature":"#C1E704","on-feature":"#0F0F0F","feature-line":"#0F0F0F","on-accent":"#0F0F0F","on-primary":"#0F0F0F","chart-2":"#9E92FF","chart-3":"#FF9057","chart-4":"#70706F","chart-5":"#4A4A49","chart-neutral":"#747473","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #0000001a","danger":"#F38B84","success":"#88C39F","warning":"#F1B266","info":"#98AFE9","chart-2-ink":"#9E92FF","chart-3-ink":"#FF9057","chart-neutral-ink":"#A0A09E","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23A7A7A6' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#000000","danger-ink":"#F38B84","on-success":"#000000","success-ink":"#88C39F","on-warning":"#000000","warning-ink":"#F1B266","on-info":"#000000","info-ink":"#98AFE9"}},"glass":{"name":"黑透白","mode":"dark","tokens":{"canvas":"#000000","surface":"#101012","soft":"#1F1F21","subtle":"#1B1B1D","recessed":"#1F1F21","control":"#131315","raised":"#262628","hover":"#212123","selected":"#2B2B2D","surface-edge":"#2B2B2E","surface-shadow":"inset 0 1px 0 #FFFFFF06, 0 3px 9px #00000020","control-shadow":"inset 0 1px 0 #FFFFFF0D, 0 2px 4px #00000033","inset-shadow":"inset 0 1px 2px #00000033","ink":"#F7F7FA","muted":"#A2A2A4","line":"#313134","hair":"#252528","accent":"#E4E4E8","tint":"#262628","primary":"#E4E4E8","feature":"#E4E4E8","on-feature":"#000000","feature-line":"#000000","on-accent":"#000000","on-primary":"#000000","chart-2":"#A5A5B2","chart-3":"#797986","chart-4":"#68686A","chart-5":"#414143","chart-neutral":"#6C6C6F","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #0000001a","danger":"#F38B84","success":"#88C39F","warning":"#F1B266","info":"#98AFE9","chart-2-ink":"#A5A5B2","chart-3-ink":"#9595A0","chart-neutral-ink":"#969699","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23A2A2A4' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#000000","danger-ink":"#F38B84","on-success":"#000000","success-ink":"#88C39F","on-warning":"#000000","warning-ink":"#F1B266","on-info":"#000000","info-ink":"#98AFE9"}},"ink":{"name":"白透黑","mode":"light","tokens":{"canvas":"#F1F1F2","surface":"#FFFFFF","soft":"#F1F1F2","subtle":"#F5F5F5","recessed":"#EAEAEA","control":"#FFFFFF","raised":"#FFFFFF","hover":"#ECECEC","selected":"#E7E7E7","surface-edge":"#EBEBEC","surface-shadow":"0 1px 3px #19191B0A, 0 7px 18px #19191B07","control-shadow":"0 1px 2px #19191B16, 0 3px 7px #19191B0C","inset-shadow":"inset 0 1px 2px #19191B0E","ink":"#19191B","muted":"#656566","line":"#E3E3E4","hair":"#EDEDED","accent":"#202023","tint":"#ECECEC","primary":"#202023","feature":"#202023","on-feature":"#F1F1F2","feature-line":"#F1F1F2","on-accent":"#F1F1F2","on-primary":"#F1F1F2","chart-2":"#57575B","chart-3":"#838389","chart-4":"#A8A8A8","chart-5":"#CFCFCF","chart-neutral":"#818182","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #19191B0A","danger":"#BF3D42","success":"#287458","warning":"#B56122","info":"#496695","chart-2-ink":"#57575B","chart-3-ink":"#66666B","chart-neutral-ink":"#646466","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23656566' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#FFFFFF","danger-ink":"#B33A3F","on-success":"#FFFFFF","success-ink":"#287256","on-warning":"#000000","warning-ink":"#9A5421","on-info":"#FFFFFF","info-ink":"#496695"}},"fleet":{"name":"船舶监控","mode":"dark","tokens":{"canvas":"#101721","surface":"#1A2330","soft":"#28313C","subtle":"#242D39","recessed":"#29313D","control":"#1D2632","raised":"#2F3742","hover":"#2B333E","selected":"#343C47","surface-edge":"#343C47","surface-shadow":"inset 0 1px 0 #FFFFFF06, 0 3px 9px #00000020","control-shadow":"inset 0 1px 0 #FFFFFF0D, 0 2px 4px #00000033","inset-shadow":"inset 0 1px 2px #00000033","ink":"#F8F6F0","muted":"#A6A8A9","line":"#3A424C","hair":"#2F3742","accent":"#E7CCA1","tint":"#2F343C","primary":"#E7CCA1","feature":"#E7CCA1","on-feature":"#101721","feature-line":"#101721","on-accent":"#101721","on-primary":"#101721","chart-2":"#92A4E5","chart-3":"#BC7C84","chart-4":"#6E7379","chart-5":"#494F58","chart-neutral":"#73777D","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #0000001a","danger":"#F38B84","success":"#88C39F","warning":"#F1B266","info":"#98AFE9","chart-2-ink":"#92A4E5","chart-3-ink":"#CB9B9F","chart-neutral-ink":"#A5A7A8","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23A6A8A9' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#000000","danger-ink":"#F38B84","on-success":"#000000","success-ink":"#88C39F","on-warning":"#000000","warning-ink":"#F1B266","on-info":"#000000","info-ink":"#98AFE9"}},"robot":{"name":"机械臂监控","mode":"light","tokens":{"canvas":"#EFEFEE","surface":"#FFFFFF","soft":"#EFEFEE","subtle":"#F5F5F5","recessed":"#EBEBEB","control":"#FFFFFF","raised":"#FFFFFF","hover":"#ECEDED","selected":"#E8E8E8","surface-edge":"#ECECEC","surface-shadow":"0 1px 3px #2021230A, 0 7px 18px #20212307","control-shadow":"0 1px 2px #20212316, 0 3px 7px #2021230C","inset-shadow":"inset 0 1px 2px #2021230E","ink":"#202123","muted":"#656667","line":"#E4E4E5","hair":"#EDEDED","accent":"#313236","tint":"#EDEEEE","primary":"#313236","feature":"#313236","on-feature":"#EFEFEE","feature-line":"#EFEFEE","on-accent":"#EFEFEE","on-primary":"#EFEFEE","chart-2":"#A37249","chart-3":"#596681","chart-4":"#AAABAB","chart-5":"#D0D0D1","chart-neutral":"#848586","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #2021230A","danger":"#BF3D42","success":"#287458","warning":"#B56122","info":"#496695","chart-2-ink":"#825E40","chart-3-ink":"#596681","chart-neutral-ink":"#666768","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23656667' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#FFFFFF","danger-ink":"#B33B40","on-success":"#FFFFFF","success-ink":"#287257","on-warning":"#000000","warning-ink":"#975422","on-info":"#FFFFFF","info-ink":"#496695"}},"logistics":{"name":"物流工作台","mode":"light","tokens":{"canvas":"#EFF0F2","surface":"#FFFFFF","soft":"#EFF0F2","subtle":"#F5F5F6","recessed":"#EBEBEC","control":"#FFFFFF","raised":"#FFFFFF","hover":"#ECEDED","selected":"#E7E8E9","surface-edge":"#ECECED","surface-shadow":"0 1px 3px #1C222C0A, 0 7px 18px #1C222C07","control-shadow":"0 1px 2px #1C222C16, 0 3px 7px #1C222C0C","inset-shadow":"inset 0 1px 2px #1C222C0E","ink":"#1C222C","muted":"#63666D","line":"#E4E4E6","hair":"#EDEDEE","accent":"#254776","tint":"#ECEFF3","primary":"#254776","feature":"#254776","on-feature":"#EFF0F2","feature-line":"#EFF0F2","on-accent":"#EFF0F2","on-primary":"#EFF0F2","chart-2":"#B46D4E","chart-3":"#506962","chart-4":"#A9ABAF","chart-5":"#CFD1D3","chart-neutral":"#82858B","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #1C222C0A","danger":"#BF3D42","success":"#287458","warning":"#B56122","info":"#496695","chart-2-ink":"#8E5A46","chart-3-ink":"#506962","chart-neutral-ink":"#63676F","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2363666D' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#FFFFFF","danger-ink":"#B33B40","on-success":"#FFFFFF","success-ink":"#287257","on-warning":"#000000","warning-ink":"#965424","on-info":"#FFFFFF","info-ink":"#496695"}},"hiring":{"name":"招聘台","mode":"light","tokens":{"canvas":"#EFF1ED","surface":"#FFFFFF","soft":"#EFF1ED","subtle":"#F5F5F5","recessed":"#EBECEB","control":"#FFFFFF","raised":"#FFFFFF","hover":"#ECEDED","selected":"#E8E9E8","surface-edge":"#ECEDEC","surface-shadow":"0 1px 3px #1F28220A, 0 7px 18px #1F282207","control-shadow":"0 1px 2px #1F282216, 0 3px 7px #1F28220C","inset-shadow":"inset 0 1px 2px #1F28220E","ink":"#1F2822","muted":"#636964","line":"#E4E5E4","hair":"#EDEEED","accent":"#244A3B","tint":"#ECF0EE","primary":"#244A3B","feature":"#244A3B","on-feature":"#EFF1ED","feature-line":"#EFF1ED","on-accent":"#EFF1ED","on-primary":"#EFF1ED","chart-2":"#63816F","chart-3":"#AC7846","chart-4":"#AAADAB","chart-5":"#D0D2D1","chart-neutral":"#848985","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #1F28220A","danger":"#BF3D42","success":"#287458","warning":"#B56122","info":"#496695","chart-2-ink":"#546D5E","chart-3-ink":"#82603B","chart-neutral-ink":"#636965","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23636964' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#FFFFFF","danger-ink":"#B73C40","on-success":"#FFFFFF","success-ink":"#287458","on-warning":"#000000","warning-ink":"#975622","on-info":"#FFFFFF","info-ink":"#496695"}},"flight":{"name":"航空调度","mode":"light","tokens":{"canvas":"#F1F0EF","surface":"#FFFFFF","soft":"#F1F0EF","subtle":"#F5F5F6","recessed":"#EBEBEC","control":"#FFFFFF","raised":"#FFFFFF","hover":"#ECEDEE","selected":"#E8E8E9","surface-edge":"#ECECED","surface-shadow":"0 1px 3px #20222E0A, 0 7px 18px #20222E07","control-shadow":"0 1px 2px #20222E16, 0 3px 7px #20222E0C","inset-shadow":"inset 0 1px 2px #20222E0E","ink":"#20222E","muted":"#65666F","line":"#E4E4E6","hair":"#EDEDEE","accent":"#30385F","tint":"#EDEEF1","primary":"#30385F","feature":"#30385F","on-feature":"#F1F0EF","feature-line":"#F1F0EF","on-accent":"#F1F0EF","on-primary":"#F1F0EF","chart-2":"#B36047","chart-3":"#82749F","chart-4":"#AAABB0","chart-5":"#D0D1D3","chart-neutral":"#84858C","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #20222E0A","danger":"#BF3D42","success":"#287458","warning":"#B56122","info":"#496695","chart-2-ink":"#965442","chart-3-ink":"#6A6083","chart-neutral-ink":"#64656D","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2365666F' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#FFFFFF","danger-ink":"#B33B41","on-success":"#FFFFFF","success-ink":"#287257","on-warning":"#000000","warning-ink":"#975424","on-info":"#FFFFFF","info-ink":"#496695"}},"paper":{"name":"轻量后台","mode":"light","tokens":{"canvas":"#F1EFEA","surface":"#FFFEFB","soft":"#F1EFEA","subtle":"#F5F4F1","recessed":"#EBEAE7","control":"#FFFEFB","raised":"#FFFEFB","hover":"#EDECE9","selected":"#E8E7E4","surface-edge":"#ECEBE8","surface-shadow":"0 1px 3px #25231F0A, 0 7px 18px #25231F07","control-shadow":"0 1px 2px #25231F16, 0 3px 7px #25231F0C","inset-shadow":"inset 0 1px 2px #25231F0E","ink":"#25231F","muted":"#666561","line":"#E5E4E1","hair":"#EEECE9","accent":"#302D29","tint":"#EDECE9","primary":"#302D29","feature":"#302D29","on-feature":"#F1EFEA","feature-line":"#F1EFEA","on-accent":"#F1EFEA","on-primary":"#F1EFEA","chart-2":"#786956","chart-3":"#987562","chart-4":"#ACABA7","chart-5":"#D1D0CD","chart-neutral":"#878682","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #25231F0A","danger":"#BF3D42","success":"#287458","warning":"#B56122","info":"#496695","chart-2-ink":"#726452","chart-3-ink":"#7B6151","chart-neutral-ink":"#676662","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23666561' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#FFFFFF","danger-ink":"#B33B3F","on-success":"#FFFFFF","success-ink":"#287257","on-warning":"#000000","warning-ink":"#985521","on-info":"#FFFFFF","info-ink":"#496695"}},"stats":{"name":"数据统计","mode":"light","tokens":{"canvas":"#F1F0F3","surface":"#FFFFFF","soft":"#F1F0F3","subtle":"#F5F5F5","recessed":"#EBEBEC","control":"#FFFFFF","raised":"#FFFFFF","hover":"#EDEDED","selected":"#E8E8E9","surface-edge":"#ECECED","surface-shadow":"0 1px 3px #24222A0A, 0 7px 18px #24222A07","control-shadow":"0 1px 2px #24222A16, 0 3px 7px #24222A0C","inset-shadow":"inset 0 1px 2px #24222A0E","ink":"#24222A","muted":"#68666C","line":"#E5E4E5","hair":"#EDEDEE","accent":"#483966","tint":"#EFEEF2","primary":"#483966","feature":"#483966","on-feature":"#F1F0F3","feature-line":"#F1F0F3","on-accent":"#F1F0F3","on-primary":"#F1F0F3","chart-2":"#A67837","chart-3":"#657888","chart-4":"#ACABAE","chart-5":"#D1D1D2","chart-neutral":"#87858A","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #24222A0A","danger":"#BF3D42","success":"#287458","warning":"#B56122","info":"#496695","chart-2-ink":"#826033","chart-3-ink":"#5A6978","chart-neutral-ink":"#67656B","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2368666C' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#FFFFFF","danger-ink":"#B33B40","on-success":"#FFFFFF","success-ink":"#287257","on-warning":"#000000","warning-ink":"#985424","on-info":"#FFFFFF","info-ink":"#496695"}},"blue":{"name":"群青蓝","mode":"light","tokens":{"canvas":"#EFF0F4","surface":"#FFFFFF","soft":"#EFF0F4","subtle":"#F5F5F5","recessed":"#EBEBEC","control":"#FFFFFF","raised":"#FFFFFF","hover":"#ECECED","selected":"#E7E8E9","surface-edge":"#ECECED","surface-shadow":"0 1px 3px #1D202B0A, 0 7px 18px #1D202B07","control-shadow":"0 1px 2px #1D202B16, 0 3px 7px #1D202B0C","inset-shadow":"inset 0 1px 2px #1D202B0E","ink":"#1D202B","muted":"#63656D","line":"#E4E4E6","hair":"#EDEDEE","accent":"#304FA8","tint":"#EDF0F8","primary":"#304FA8","feature":"#304FA8","on-feature":"#EFF0F4","feature-line":"#EFF0F4","on-accent":"#EFF0F4","on-primary":"#EFF0F4","chart-2":"#AB7448","chart-3":"#696891","chart-4":"#A9AAAE","chart-5":"#D0D0D2","chart-neutral":"#83848A","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #1D202B0A","danger":"#BF3D42","success":"#287458","warning":"#B56122","info":"#496695","chart-2-ink":"#845D40","chart-3-ink":"#636389","chart-neutral-ink":"#64666E","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2363656D' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#FFFFFF","danger-ink":"#B33B40","on-success":"#FFFFFF","success-ink":"#287257","on-warning":"#000000","warning-ink":"#975424","on-info":"#FFFFFF","info-ink":"#496695"}},"violet":{"name":"鸢尾紫","mode":"light","tokens":{"canvas":"#F2EFF3","surface":"#FFFFFF","soft":"#F2EFF3","subtle":"#F5F5F6","recessed":"#ECEBEC","control":"#FFFFFF","raised":"#FFFFFF","hover":"#EDEDEE","selected":"#E9E8E9","surface-edge":"#EDECED","surface-shadow":"0 1px 3px #27232E0A, 0 7px 18px #27232E07","control-shadow":"0 1px 2px #27232E16, 0 3px 7px #27232E0C","inset-shadow":"inset 0 1px 2px #27232E0E","ink":"#27232E","muted":"#68656D","line":"#E5E5E6","hair":"#EEEDEE","accent":"#624393","tint":"#F2EFF6","primary":"#624393","feature":"#624393","on-feature":"#F2EFF3","feature-line":"#F2EFF3","on-accent":"#F2EFF3","on-primary":"#F2EFF3","chart-2":"#B56676","chart-3":"#51646F","chart-4":"#ADABB0","chart-5":"#D2D1D3","chart-neutral":"#88868C","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #27232E0A","danger":"#BF3D42","success":"#287458","warning":"#B56122","info":"#496695","chart-2-ink":"#925564","chart-3-ink":"#51646F","chart-neutral-ink":"#68666D","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2368656D' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#FFFFFF","danger-ink":"#B43B41","on-success":"#FFFFFF","success-ink":"#287458","on-warning":"#000000","warning-ink":"#995524","on-info":"#FFFFFF","info-ink":"#496695"}},"teal":{"name":"松石青","mode":"light","tokens":{"canvas":"#EDF1EF","surface":"#FFFFFF","soft":"#EDF1EF","subtle":"#F5F5F5","recessed":"#EAECEB","control":"#FFFFFF","raised":"#FFFFFF","hover":"#ECEDED","selected":"#E7E9E8","surface-edge":"#EBEDED","surface-shadow":"0 1px 3px #1928260A, 0 7px 18px #19282607","control-shadow":"0 1px 2px #19282616, 0 3px 7px #1928260C","inset-shadow":"inset 0 1px 2px #1928260E","ink":"#192826","muted":"#5E6967","line":"#E3E5E5","hair":"#EDEEEE","accent":"#155F55","tint":"#EBF1F1","primary":"#155F55","feature":"#155F55","on-feature":"#EDF1EF","feature-line":"#EDF1EF","on-accent":"#EDF1EF","on-primary":"#EDF1EF","chart-2":"#AC7056","chart-3":"#666C96","chart-4":"#A8ADAD","chart-5":"#CFD2D1","chart-neutral":"#818988","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #1928260A","danger":"#BF3D42","success":"#287458","warning":"#B56122","info":"#496695","chart-2-ink":"#875E4A","chart-3-ink":"#5E658B","chart-neutral-ink":"#5F6968","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%235E6967' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#FFFFFF","danger-ink":"#B73C41","on-success":"#FFFFFF","success-ink":"#287458","on-warning":"#000000","warning-ink":"#965623","on-info":"#FFFFFF","info-ink":"#496695"}},"amber":{"name":"陶土橙","mode":"light","tokens":{"canvas":"#F3EFEB","surface":"#FFFFFF","soft":"#F3EFEB","subtle":"#F5F5F5","recessed":"#ECEBEB","control":"#FFFFFF","raised":"#FFFFFF","hover":"#EDEDEC","selected":"#E9E8E8","surface-edge":"#EDECEC","surface-shadow":"0 1px 3px #2B211F0A, 0 7px 18px #2B211F07","control-shadow":"0 1px 2px #2B211F16, 0 3px 7px #2B211F0C","inset-shadow":"inset 0 1px 2px #2B211F0E","ink":"#2B211F","muted":"#6B6463","line":"#E6E4E4","hair":"#EEEDED","accent":"#94452A","tint":"#F6EFED","primary":"#94452A","feature":"#94452A","on-feature":"#F3EFEB","feature-line":"#F3EFEB","on-accent":"#F3EFEB","on-primary":"#F3EFEB","chart-2":"#535E87","chart-3":"#817451","chart-4":"#AEABAA","chart-5":"#D2D0D0","chart-neutral":"#8A8584","series-stripes":"repeating-linear-gradient(125deg, var(--chart-2) 0 1.2px, var(--chart-4) 1.2px 4px)","series-dots":"radial-gradient(circle, var(--chart-2) 1px, transparent 1.2px) 0 0/4px 4px var(--chart-5)","shadow":"0 1px 3px #2B211F0A","danger":"#BF3D42","success":"#287458","warning":"#B56122","info":"#496695","chart-2-ink":"#535E87","chart-3-ink":"#726548","chart-neutral-ink":"#6B6563","select-arrow":"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%236B6463' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")","on-danger":"#FFFFFF","danger-ink":"#B43B3F","on-success":"#FFFFFF","success-ink":"#287458","on-warning":"#000000","warning-ink":"#995421","on-info":"#FFFFFF","info-ink":"#496695"}}};
function shared(env) {
  const { document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame, originalProps,originalEmit }=env;
  const Scene=(()=>{
  function escape(value) {
    return String(value).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  }
  function icon(name, size = 18, weight = "regular") {
    const content = OrbitPhosphor[name]?.[weight];
    if (!content) console.error("Missing Phosphor symbol", name, weight);
    return `<svg class="ph" aria-hidden="true" width="${Number(size)}" height="${Number(size)}" viewBox="0 0 256 256" fill="currentColor" stroke="none">${content || ""}</svg>`;
  }

    return {escape,icon,online:false,url:()=>"#"};
  })();
  const esc=Scene.escape;
  const symbolsByCommand = {
  ChevronRight: "caret-right",
  PanelsTopLeft: "layout",
  Blocks: "shapes",
  SwatchBook: "swatches",
  Layers3: "stack",
  ChevronsUpDown: "caret-up-down",
  Target: "target",
  ArrowUpRight: "arrow-up-right",
  Palette: "palette",
  Lab: "columns",
  PanelLeft: "sidebar",
  ChevronDown: "caret-down",
  Search: "magnifying-glass",
  Database: "database",
  SlidersHorizontal: "sliders-horizontal",
  CalendarDays: "calendar-dots",
  Download: "download-simple",
  Check: "check",
  ArrowDownRight: "arrow-down-right",
  ArrowUpDown: "arrows-down-up",
  X: "x",
  ChevronLeft: "caret-left",
  Wallet: "wallet",
  TrendingUp: "trend-up",
  Expand: "arrows-out-simple",
  Pencil: "pencil-simple",
  Plus: "plus",
  Inbox: "tray",
  CircleAlert: "warning-circle",
  RefreshCw: "arrows-clockwise",
  UserRound: "user",
  ArrowRight: "arrow-right",
  CircleCheck: "check-circle",
  Clock3: "clock",
  Lightbulb: "lightbulb",
  ChartNoAxesCombined: "chart-line-up",
  ReceiptText: "receipt",
  Columns3: "columns",
  Building2: "buildings",
  Copy: "copy",
  ArrowLeft: "arrow-left",
  CalendarCheck: "calendar-check",
  Timer: "timer",
  CalendarClock: "clock-countdown",
  CornerDownRight: "arrow-bend-down-right",
  Hash: "hash",
  Package: "package",
  UserRoundPlus: "user-plus",
  RefreshCcw: "arrows-counter-clockwise",
  PackagePlus: "stack-plus",
  ChartPie: "chart-donut",
  ChartNoAxesColumn: "ranking",
  ListFilter: "funnel",
  ChartBar: "chart-bar-horizontal",
  ChartSpline: "chart-line",
  ChartLine: "chart-line",
  ChartColumn: "chart-bar",
  MessageCircle: "chats-circle",
  FileText: "file-text",
  CircleDashed: "hourglass",
  CircleCheckBig: "signature",
  BadgeCheck: "seal-check",
  Ellipsis: "dots-three",
  Users: "users",
  ListChecks: "list-checks",
  List: "list-bullets",
  RotateCcw: "arrow-counter-clockwise",
  Mail: "envelope",
  PencilLine: "note-pencil",
  Phone: "phone",
  MessageSquare: "chat-text",
  Video: "video-camera",
  MapPin: "map-pin",
  CalendarRange: "calendar-blank",
  Rows3: "rows",
  Rows4: "text-align-justify",
  Moon: "moon",
  Sun: "sun",
  PhoneCall: "phone-call",
  Pipeline: "kanban",
  ViewDetail: "arrow-up-right",
  Approve: "stamp",
};
function icon(id, size = 17) {
  const name = symbolsByCommand[id];
  if (!name) throw Error("Unmapped Orbit command: " + id);
  const weight = [
    "ReceiptText",
    "ChartNoAxesCombined",
    "Pipeline",
    "PhoneCall",
    "CalendarDays",
    "Blocks",
    "PanelsTopLeft",
    "SwatchBook",
    "Layers3",
    "Wallet",
    "BadgeCheck",
    "ChartPie",
    "CalendarCheck",
    "Package",
  ].includes(id)
    ? "duotone"
    : "regular";
  return Scene.icon(name, size, weight);
}
// Client identity is stable under sorting, filtering and import. Never use a generic action as a logo.
const clientSymbols = {
  云杉科技: "tree-evergreen",
  山海互联: "mountains",
  蓝鲸工作室: "waves",
  栖木设计: "bird",
  源点数据: "database",
  微澜网络: "wave-sine",
  织光文化: "sun-dim",
  动格数字: "film-strip",
  方糖创意: "cube",
  无界互动: "infinity",
  远帆咨询: "sailboat",
  合页传媒: "newspaper",
  松果科技: "tree",
  知行教育: "graduation-cap",
  轻舟软件: "boat",
  日升制造: "sun-horizon",
  赤道旅行: "globe-hemisphere-west",
  春禾建筑: "buildings",
  北辰物流: "truck",
  简墨出版: "book-open",
  立方影像: "camera",
  新岸智造: "factory",
  折线实验室: "graph",
  原野空间: "leaf",
};


  function orbitKitCell(item) {
  return `<article tabindex="-1" class="kit-cell" id="${item.id}" aria-labelledby="${item.id}-heading"><h3 id="${item.id}-heading">${icon(item.icon,18)}${esc(item.title)}</h3><div class="kit-body">${item.render()}</div></article>`;
}

  "use strict";
// Non-blocking feedback on the changed element only. Never delay a commit or start on mount.
const orbitCue = (() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  const live = new Map();
  const motions = {
    value: [
      220,
      [
        { opacity: 0.48, translate: "0 3px" },
        { opacity: 1, translate: "none" },
      ],
    ],
    mark: [300, [{ scale: ".78", opacity: 0.65 }, { scale: "1.12", offset: 0.52 }, { scale: "1" }]],
    fill: [
      250,
      [
        { scale: "0 1", transformOrigin: "left" },
        { scale: "1 1", transformOrigin: "left" },
      ],
    ],
    ribbon: [
      460,
      [
        { scale: "1 1" },
        { scale: "1.035 .84", opacity: 0.72, offset: 0.36 },
        { scale: "1 1", opacity: 1 },
      ],
    ],
  };
  reduced.addEventListener("change", () => {
    if (reduced.matches) for (const animation of live.values()) animation.cancel();
  });
  return (el, key = "value") => {
    if (!el?.animate) return;
    live.get(el)?.cancel();
    if (reduced.matches) return;
    const [duration, frames] = motions[key];
    const animation = el.animate(frames, { duration, easing: "cubic-bezier(.23,.71,.19,1)" });
    animation.id = "orbit-" + key;
    live.set(el, animation);
    animation.onfinish = animation.oncancel = () => {
      if (live.get(el) === animation) live.delete(el);
    };
  };
})();
  "use strict";
// Pass a stable chart key, a viewport anchor, a reveal, and the selector for its marks.
// Chart text, hit targets, reference axes and the data itself always have their final values.
const orbitChartIntro = (() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  const seen = new Set();
  const pending = new Map();
  const playing = new Map();
  const startEdges = { trace: "0 100% 0 0", rise: "100% 0 0 0", drop: "0 0 100% 0" };
  // Sweep a mask instead of modifying the proportions or the stroke dashes of the pie.
  const perimeter = [
    "50% 0%",
    "100% 0%",
    "100% 50%",
    "100% 100%",
    "50% 100%",
    "0% 100%",
    "0% 50%",
    "0% 0%",
    "50% 0%",
  ];
  const sweep = perimeter.map((point, index) => ({
    clipPath: "polygon(50% 50%," + perimeter.map((p, j) => (j < index ? p : point)).join(",") + ")",
  }));

  // A group of chart marks or digits shares one lifetime, including early cancellation.
  function group(root, cleanup) {
    const run = { animations: new Set(), cleanup };
    playing.set(root, run);
    return (animation, id) => {
      animation.id = id;
      run.animations.add(animation);
      animation.onfinish = animation.oncancel = () => {
        run.animations.delete(animation);
        if (!run.animations.size && playing.get(root) === run) stop(root);
      };
    };
  }
  function stop(root) {
    const run = playing.get(root);
    if (!run) return;
    playing.delete(root);
    for (const a of run.animations) a.cancel();
    run.cleanup?.();
  }
  function stopAll() {
    for (const root of playing.keys()) stop(root);
  }
  function unwatch(root) {
    observer?.unobserve(root);
    pending.delete(root);
  }
  // Only opt in short, formatted KPI values. The text, event target and line box stay put.
  function number(root, key, roll) {
    const source = root.firstChild;
    if (source?.nodeType !== Node.TEXT_NODE || !/\d/.test(source.data)) return;
    const span = () => document.createElement("span");
    const figure = span(),
      original = span(),
      layer = span();
    figure.className = "orbit-figure";
    original.dataset.original = "";
    layer.setAttribute("aria-hidden", "true");
    figure.append(original, layer);
    const digits = [];
    for (const char of source.data) {
      const glyph = span();
      glyph.dataset.glyph = char;
      if (!/\d/.test(char)) {
        layer.append(glyph);
        continue;
      }
      const slot = span();
      slot.dataset.window = "";
      const steps = roll ? Math.min(Number(char), 3) : 0;
      glyph.dataset.roll = Array.from({ length: steps }, (_, i) =>
        Math.floor((Number(char) * i) / steps),
      ).join("\n");
      slot.append(glyph);
      layer.append(slot);
      digits.push({ glyph, steps });
    }
    source.replaceWith(figure);
    original.append(source);
    const track = group(root, () => {
      // Never put a stale value back after a rerender or a business update.
      if (figure.parentNode === root && source.parentNode === original) figure.replaceWith(source);
    });
    digits.forEach(({ glyph, steps }, index) => {
      const progress = index / Math.max(1, digits.length - 1);
      const animation = glyph.animate(
        [
          {
            transform: "translateY(" + (steps ? steps * 100 : 32) + "%)",
            opacity: steps ? 0.76 : 0.42,
          },
          { transform: "translateY(0)", opacity: 1 },
        ],
        {
          duration: roll ? 440 + progress * 130 : 310,
          easing: "cubic-bezier(.22,.54,.21,1)",
          delay: progress * 48,
          fill: "backwards",
        },
      );
      track(animation, "orbit-number-" + key);
    });
  }

  function enter(root) {
    const spec = pending.get(root);
    if (!spec || !root.isConnected || document.hidden) return;
    const { key, mode, selector } = spec;
    const marks = selector ? [...root.querySelectorAll(selector)] : null;
    unwatch(root);
    if (marks?.length === 0) return;
    seen.add(key);
    if (reduced.matches || root.matches(":focus-within") || root.closest("button:focus")) return;
    if (!marks) return number(root, key, mode === "roll");
    const track = group(root);
    marks.forEach((mark, i) => {
      const kind = typeof mode === "function" ? mode(mark) : mode;
      const frames =
        kind === "ring"
          ? sweep
          : [
              { clipPath: "inset(" + startEdges[kind] + ")", opacity: 0.42 },
              { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 },
            ];
      const animation = mark.animate(frames, {
        duration: kind === "ring" ? 560 : kind === "trace" ? 490 : 370,
        delay:
          kind === "rise" || kind === "drop"
            ? (Math.min(110, 14 * (marks.length - 1)) * i) / Math.max(1, marks.length - 1)
            : 0,
        fill: "backwards",
        easing: "cubic-bezier(.25,.62,.34,1)",
      });
      track(animation, "orbit-intro-" + key);
    });
  }
  const threshold = 0.18;
  const observer =
    typeof IntersectionObserver === "function" && Element.prototype.animate
      ? new IntersectionObserver(
          (entries) => {
            for (const { target, intersectionRatio } of entries) {
              if (!target.isConnected) unwatch(target);
              else if (intersectionRatio >= threshold) enter(target);
            }
          },
          { threshold },
        )
      : null;
  // Start above-the-fold marks before paint. Observe the remainder until scrolled into view.
  let frame;
  function schedule() {
    // The host may restore an anchor or scroll position on load.
    if (!frame && pending.size && document.readyState === "complete") {
      frame = requestAnimationFrame(watch);
    }
  }
  window.addEventListener("load", schedule, { once: true });
  function watch() {
    frame = 0;
    for (const root of pending.keys()) {
      if (!root.isConnected) {
        unwatch(root);
        continue;
      }
      const box = root.getBoundingClientRect();
      const w = Math.min(innerWidth, box.right) - Math.max(0, box.left);
      const h = Math.min(innerHeight, box.bottom) - Math.max(0, box.top);
      if (w > 0 && h > 0 && w * h >= box.width * box.height * threshold) enter(root);
      else if (seen.has(pending.get(root).key))
        unwatch(root); // A manual replay only affects visible charts.
      else observer.observe(root);
    }
  }
  reduced.addEventListener("change", stopAll);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAll();
    else schedule();
  });
  for (const event of ["focusin", "pointerdown", "pointermove"]) {
    document.addEventListener(
      event,
      ({ target }) => {
        for (const root of playing.keys()) {
          if (root.contains(target) || root.closest("button")?.contains(target)) stop(root);
        }
      },
      true,
    );
  }

  function attach(key, root, mode, selector, replay = false) {
    if (!observer) return;
    // A refresh can replace unvisited charts while a different period is selected.
    for (const [old, spec] of pending) if (spec.key === key || !old.isConnected) unwatch(old);
    if (!root || (!replay && seen.has(key))) return;
    stop(root);
    pending.set(root, { key, mode, selector });
    schedule();
  }
  attach.number = (key, root, { replay = false, roll = true } = {}) =>
    attach("value-" + key, root, roll ? "roll" : "settle", null, replay);

  // Releasing the old view must not erase the once-per-visit record.
  attach.dispose = () => {
    observer?.disconnect();
    pending.clear();
    stopAll();
  };
  return attach;
})();
  // Twelve original demo portraits, indexed by a stable record ID. No external photos.
const scenePortrait = (() => {
  const palettes = [
    ["#f9d7c3", "#2d2226", "#ffca9e", "#ce5b36"],
    ["#cadff1", "#292632", "#e9a775", "#233e6a"],
    ["#f2deb4", "#773a27", "#ffcfaa", "#efefdf"],
    ["#dedaf6", "#25252c", "#ffc797", "#695eaf"],
    ["#ceebde", "#23222e", "#b77750", "#fff9e5"],
    ["#f9dcd9", "#562d21", "#f5b68a", "#21584b"],
    ["#d8ddf7", "#282132", "#f3ad84", "#8b4b77"],
    ["#c6e1d7", "#211f21", "#ac6749", "#efa73c"],
    ["#ffd7c6", "#552820", "#f9b98b", "#233b5f"],
    ["#fbe5b6", "#202832", "#e6a478", "#2e6272"],
    ["#d6e6e9", "#a54b27", "#fed4b0", "#d65445"],
    ["#e8d2bb", "#362933", "#eabb96", "#7e5c46"],
  ];
  const styles = [
    "M24 54C20 43 15 9 49 9S80 42 75 52C73 35 64 39 55 22Q51 34 28 40L26 57Z",
    "M23 49L20 29L25 29L22 20L33 21Q50 4 73 16L69 19Q83 25 75 50L70 51L66 32Q51 38 31 33L27 50Z",
    "M23 54C8 34 24 10 50 10S85 38 76 58L72 40L63 29L63 41L54 40L50 31L49 40L29 40Z",
    "M24 52Q11 25 37 18Q43 8 63 11L62 16L74 15L71 19Q83 26 75 51L71 50L66 30Q52 37 42 34L50 27Q44 32 30 36L28 50Z",
    "M23 55C15 53 16 30 23 26Q21 17 34 17Q36 10 49 12Q62 7 65 18Q86 19 75 54L70 52L66 35Q53 36 45 30Q36 38 31 36L28 53Z",
    "M24 51Q8 18 45 14Q69 5 76 27L79 48L72 51L66 30L61 33L57 26Q43 38 30 35L28 51Z",
    "M23 62C0 38 21 8 49 9C80 6 92 34 75 63L69 54L67 37L56 30L60 39L39 36L40 27Q22 40 30 64Z",
    "M23 51L21 41C14 30 21 25 24 25Q22 18 33 19Q44 8 53 13Q66 9 70 20Q82 20 77 32Q82 39 74 53L69 38Q63 30 55 36Q50 31 43 35Q36 32 30 37L27 52Z",
    "M23 55Q10 10 50 12Q81 10 77 55L72 53L68 31Q63 23 50 21Q44 34 28 40L27 53Z",
    "M23 52L19 33Q15 8 47 13Q79 5 77 38L75 52L70 50L66 30L58 36L60 27Q51 36 33 32L28 51Z",
    "M24 57Q9 7 52 10Q80 11 78 53L71 54Q70 31 51 24Q44 33 28 36L28 53Z",
    "M23 50Q14 22 33 21C39 9 63 9 70 19Q84 21 75 54L70 49L67 29L55 36L48 30L31 38L28 50Z",
  ];
  const cache = palettes.map(([bg, hair, skin, shirt], i) => {
    const glasses = [1, 4, 6, 9, 11].includes(i),
      long = [0, 2, 6, 8, 10].includes(i);
    const ink = "#28222a";
    const drawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <path fill="${bg}" d="M0 0H100V100H0Z"/>
      <g transform="rotate(${[5, -4, -6, 5, 4, -6, 1, -2, -6, 0, 5, 3][i]} 50 50)">
      ${long ? `<path fill="${hair}" d="M50 11Q22 9 18 41L${i === 2 ? 16 : 12} ${i === 2 ? 68 : 95}Q50 83 89 ${i === 2 ? 68 : 97}L80 38Q76 11 50 11Z"/>` : ""}
      ${i === 4 || i === 8 ? `<circle cx="${i === 4 ? 47 : 71}" cy="19" r="16" fill="${hair}"/>` : ""}
      <path fill="${shirt}" d="M7 109Q12 78 42 77H58Q89 78 94 109Z"/>
      <path d="M41 63V79Q49 90 59 79V62" fill="${skin}"/>
      <path d="M41 68V77Q57 76 59 65" fill="#8d4434" opacity=".35"/>
      <path fill="${skin}" d="M26 46C20 39 16 47 21 55Q24 59 28 57C35 79 66 79 72 57C84 58 84 38 74 45L71 29L56 20L30 24Z"/>
      <path d="${styles[i]}" fill="${hair}"/>
      ${i === 0 || i === 8 || i === 10 ? `<g fill="#fff6df"><circle cx="24" cy="57" r="3"/><circle cx="76" cy="57" r="3"/></g>` : ""}
      <g fill="none" stroke="${ink}" stroke-linecap="round" stroke-width="2.3">
      <path d="M34 44Q38 42 42 44M57 44Q62 42 66 44"/>
      <path d="M39 50v2M61 50v2" stroke-width="3.6"/>
      <path d="M49 51L47 56L50 57" stroke="#934732" opacity=".7" stroke-width="1.7"/>
      ${glasses ? `<g stroke-width="2"><circle cx="38" cy="51" r="9"/><circle cx="62" cy="51" r="9"/><path d="M47 50Q50 48 53 50M29 50L25 48M71 50L75 48"/></g>` : ""}
      ${[0, 3, 4, 7, 10].includes(i) ? '<path d="M44 62Q50 71 57 62Z" fill="#fff" stroke-width="1.6"/>' : '<path d="M45 62Q50 66 55 62"/>'}
      </g>
      ${[1, 5, 8].includes(i) ? '<path d="M28 80L40 76L50 83L60 76L72 80L60 92L50 84L40 92Z" fill="#fffaf2"/>' : ""}
      </g></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(drawing).replaceAll("'", "%27");
  });
  return (index) => cache[index % cache.length];
})();
  function placeOrbitPopover(trigger, panel, align = "end") {
  const rect = trigger.getBoundingClientRect();
  const edge = 8, gap = 6;
  const top = Math.min(innerHeight - edge, rect.top - gap);
  const bottom = Math.max(edge, rect.bottom + gap);
  const above = top - edge;
  const below = innerHeight - edge - bottom;
  const width = panel.offsetWidth;
  const x = align === "center" ? rect.left + (rect.width - width) / 2 : rect.right - width;
  const height = panel.scrollHeight + panel.offsetHeight - panel.clientHeight;
  const up = below < height && above > below;
  panel.style.maxHeight = Math.max(0, up ? above : below) + "px";
  panel.style.left = Math.max(edge, Math.min(x, innerWidth - width - edge)) + "px";
  panel.style.top = (up ? top - panel.offsetHeight : bottom) + "px";
}
function bindColumnMenu(trigger, menu) {
  menu.addEventListener("beforetoggle", (event) => {
    if (event.newState === "open") menu.style.visibility = "hidden";
  });
  menu.addEventListener("toggle", () => {
    if (!menu.matches(":popover-open")) return;
    placeOrbitPopover(trigger, menu);
    menu.style.visibility = "";
  });
}

  function options(choices, current) {
  return Object.entries(choices)
    .map(
      ([key, label]) =>
        `<option value="${esc(key)}" ${key === String(current) ? "selected" : ""}>${esc(label)}</option>`,
    )
    .join("");
}

  const plans = [
  { name: "企业版", color: "var(--accent)" },
  { name: "专业版", color: "var(--chart-2)" },
  { name: "基础版", color: "var(--chart-3)" },
];
const clients = [
  "云杉科技",
  "山海互联",
  "蓝鲸工作室",
  "栖木设计",
  "源点数据",
  "微澜网络",
  "织光文化",
  "动格数字",
  "方糖创意",
  "无界互动",
  "远帆咨询",
  "合页传媒",
  "松果科技",
  "知行教育",
  "轻舟软件",
  "日升制造",
  "赤道旅行",
  "春禾建筑",
  "北辰物流",
  "简墨出版",
  "立方影像",
  "新岸智造",
  "折线实验室",
  "原野空间",
];
const owners = ["秦舟", "陈越", "罗琳"];

const asOf = Date.UTC(2026, 10, 30);
const dayKey = (offset) => new Date(asOf + offset * 86400000).toISOString().slice(0, 10);

const dailyAmounts = [
  6100, 7400, 5500, 6800, 6900, 8700, 9800, 8500, 9300, 9900, 13200, 11700, 8600, 9100, 10700, 12500,
  12000, 9900, 10200, 9400, 11000, 12900, 10800, 11300, 11900, 14500, 11200, 10300, 12800, 13100, 7800,
  9300, 7900, 10400, 11600, 10500, 9200, 12300, 15100, 12600, 11900, 9600, 11500, 14100, 13500, 15900,
  16600, 13800, 12300, 14100, 11400, 12500, 14600, 17200, 15900, 14400, 16800, 18700, 16000, 18100,
];
const receipts = dailyAmounts
  .flatMap((total, idx) => {
    const day = idx - 59;
    const first = Math.round((total * (0.48 + 0.03 * (idx % 5))) / 10) * 10;
    const second = Math.round((total * (0.32 - 0.02 * (idx % 3))) / 10) * 10;
    return [first, second, total - first - second].map((amount, plan) => ({
      id: "RC-" + (60321 + idx * 3 + 2 - plan),
      day,
      date: dayKey(day),
      amount,
      plan,
      client: ((-day * 5) % 8) * 3 + plan,
      type: (idx + plan) % 4 === 0 ? "新购" : (idx + plan) % 3 === 0 ? "增购" : "续费",
    }));
  })
  .sort((a, b) => b.day - a.day);
const sumAmounts = (items) => items.reduce((s, x) => s + x.amount, 0);
const currency = (n) => "¥" + n.toLocaleString("zh-CN");
  const clientColors = [
  "#227265",
  "#ff7043",
  "#2574dd",
  "#24252c",
  "#6d5bd0",
  "#0b849d",
  "#bb5471",
  "#525a69",
  "#c67902",
  "#c75437",
  "#5977a7",
  "#36836e",
];
const mark = (id) => {
  const name = clients[id],
    symbol = clientSymbols[name];
  const color = clientColors[(name.codePointAt(0) + name.codePointAt(1)) % clientColors.length];
  return `<span class="mark" aria-hidden="true" style="--color:${color}">${symbol ? Scene.icon(symbol, 19, "duotone") : esc(name[0])}</span>`;
};

const avatarFor = (name) =>
  `<span class="avatar" data-tone="${name.codePointAt(0) % 5}">${esc(name[0])}</span>`;

function matches(r, q) {
  return (clients[r.client] + " " + r.id).toLowerCase().includes(q.trim().toLowerCase());
}

  const dateLabel=d=>d.slice(5).replace("-","/");
  const paymentTypes={all:"全部回款",新购:"新购",续费:"续费",增购:"增购"};
  const state={days:30};
  return { ...env,Scene,esc,icon,orbitKitCell,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,
    clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state };
}


// All IDs, element lookups and document listeners belong to this instance.
// Native DOM methods are always called on their actual receiver.
const instances=new WeakMap();
const sheets=new WeakMap();
// An adopted sheet is shared across instances. Check its actual rules as well
// as its identity so replaceSync/insertRule cannot silently change every card.
const originals=new WeakMap();
const rules=sheet=>Array.from(sheet.cssRules,rule=>rule.cssText).join("\n");
function watchSheet(sheet) {
  originals.set(sheet,rules(sheet));
  return sheet;
}
function styleRoot(root,view,css) {
  if ("adoptedStyleSheets" in root && view.CSSStyleSheet.prototype.replaceSync) {
    let cache=sheets.get(view);
    if (!cache) sheets.set(view,cache=new Map());
    root.adoptedStyleSheets=css.map(text=>{
      if (!cache.has(text)) {
        const sheet=new view.CSSStyleSheet();
        sheet.replaceSync(text);
        cache.set(text,watchSheet(sheet));
      }
      return cache.get(text);
    });
  } else {
    const style=root.ownerDocument.createElement("style");
    style.textContent=css.join("\n");
    root.prepend(style);
    if(style.sheet) watchSheet(style.sheet);
  }
  const current=()=>[...root.styleSheets,...(root.adoptedStyleSheets||[])];
  const installed=current();
  return (checked=new WeakMap())=>{
    const actual=current();
    return actual.length===installed.length && actual.length>0 && actual.every((sheet,i)=>{
      if(installed[i]!==sheet || sheet.disabled) return false;
      if(!checked.has(sheet)) checked.set(sheet,rules(sheet));
      return checked.get(sheet)===originals.get(sheet);
    });
  };
}

// The light-DOM path keeps browser form ownership, constraint validation and
// event delegation intact. Never inject the catalog's global reset unscoped.
const nativeSheets=new WeakMap();
const nativeScope="orbit-"+Math.random().toString(36).slice(2);
let nativeSerial=0;
function styleNative(element,view,css) {
  const tree=element.getRootNode();
  const owner=tree.adoptedStyleSheets ? tree : element.ownerDocument;
  let entry=nativeSheets.get(owner);
  if(!entry) {
    if(!owner.adoptedStyleSheets || !view.CSSStyleSheet?.prototype.replaceSync)
      throw Error("原生嵌入需要可构造样式表。可改用 mount 或 renderBusiness。");
    const sheet=new view.CSSStyleSheet();
    // Preserve the specificity of instance-local IDs without duplicating IDs
    // in the host document. @scope also stops at a nested native instance.
    const body=css.join("\n").replace(/#(catalog|jump-business|scene|receipt|feedback)(?![\w-])/g,
      (_,part)=>':is(#orbit-scope-reserved,[data-orbit-part="'+part+'"])');
    sheet.replaceSync('@scope ([data-orbit-scope="'+nativeScope+'"]) to ([data-orbit-native]) {\n'+body+'\n}');
    if(!sheet.cssRules[0]?.cssRules?.length)
      throw Error("原生嵌入需要 CSS @scope。可改用 mount 或 renderBusiness。");
    owner.adoptedStyleSheets=[...owner.adoptedStyleSheets,sheet];
    entry={sheet:watchSheet(sheet),count:0};
    nativeSheets.set(owner,entry);
  }
  entry.count++;
  const {sheet}=entry;
  return {
    check(checked=new WeakMap()) {
      if(element.getRootNode()!==owner || element.dataset.orbitScope!==nativeScope ||
         !owner.adoptedStyleSheets.includes(sheet) || sheet.disabled) return false;
      if(!checked.has(sheet)) checked.set(sheet,rules(sheet));
      return checked.get(sheet)===originals.get(sheet);
    },
    remove(){
      if(--entry.count===0) {
        owner.adoptedStyleSheets=owner.adoptedStyleSheets.filter(s=>s!==sheet);
        nativeSheets.delete(owner);
      }
    }
  };
}
function environment(root,props,emit,cleanup) {
  const doc=root.ownerDocument, w=doc.defaultView;
  function scoped(target,values={}) {
    const listen=(type,handler,options)=>{
      target.addEventListener(type,handler,options);
      cleanup(()=>target.removeEventListener(type,handler,options));
    };
    return new Proxy(target,{get(obj,key){
      if (Object.hasOwn(values,key)) return values[key];
      if (key==="addEventListener") return listen;
      const value=Reflect.get(obj,key,obj);
      return typeof value==="function" && !value.prototype?value.bind(obj):value;
    }});
  }
  const $=s=>root.querySelector(s);
  const document=scoped(doc,{
    querySelector:$,querySelectorAll:s=>root.querySelectorAll(s),getElementById:id=>root.getElementById(id),
    get activeElement(){return root.activeElement;},
    createElement:(...args)=>doc.createElement(...args),
  });
  const timer=(set,clear)=>{
    const ids=new Set();
    cleanup(()=>{for(const id of ids) w[clear](id);ids.clear();});
    return (fn,...args)=>{
      const id=w[set]((...a)=>{if(set!=="setInterval") ids.delete(id);fn(...a);},...args);
      ids.add(id);
      return id;
    };
  };
  const monitor=Observer=>Observer && class extends Observer {
    constructor(...args){super(...args);cleanup(()=>this.disconnect());}
  };
  const params=new URLSearchParams({item:"chart-quality"});
  for(const key of ["expression","kind","scenario"]) if(props[key]) params.set(key,props[key]);
  return {document,eventRoot:root.querySelector(".lib-group"),window:scoped(w),$: $,originalProps:props,originalEmit:emit,
    location:{search:"?"+params},matchMedia:q=>scoped(w.matchMedia(q)),
    ResizeObserver:monitor(w.ResizeObserver),IntersectionObserver:monitor(w.IntersectionObserver),
    setTimeout:timer("setTimeout","clearTimeout"),clearTimeout:w.clearTimeout.bind(w),
    requestAnimationFrame:timer("requestAnimationFrame","cancelAnimationFrame"),cancelAnimationFrame:w.cancelAnimationFrame.bind(w),
    setInterval:timer("setInterval","clearInterval"),clearInterval:w.clearInterval.bind(w),
    download:(content,name,type)=>emit("download",{name,content,type}),
    downloadReceipts:(rows,name)=>emit("download",{rows,name}),
    drill:detail=>emit("select",detail),receipt:id=>emit("select",{id}),
    dialog:title=>emit("open",{title})
  };
}
function pager(section,render,props,emit) {
  let state;
  const sizes=props.sizes||[10,20,50];
  function paint(page,size,focus) {
    state=render({total:props.total??186,sizes,size,page,label:props.label,compact:props.compact??(props.density==="compact")});
    section.innerHTML=state.html;
    if(props.fixedSize&&sizes.length===1){
      const choice=section.querySelector("select[data-page-size]");
      if(choice){
        const text=section.ownerDocument.createElement("span");
        text.className="op-range";
        text.textContent=choice.selectedOptions[0].textContent;
        choice.replaceWith(text);
      }
    }
    if(focus) (section.querySelector(focus)||section.querySelector('[aria-current="page"]'))?.focus({preventScroll:true});
  }
  function request(page,size,focus){
    const start=(page-1)*size;
    if (!props.controlled) paint(page,size,focus);
    emit("change",{page,size,start,end:Math.min(start+size,props.total??186)});
  }
  section.onclick=e=>{
    const b=e.target.closest("[data-page-to]:enabled");
    if (!b||Number(b.dataset.pageTo)===state.page) return;
    request(Number(b.dataset.pageTo),state.size,b.dataset.pageStep?
      '[data-page-step="'+b.dataset.pageStep+'"]:enabled':'[aria-current="page"]');
  };
  section.onchange=e=>{
    const size=Number(e.target.value);
    if(!sizes.includes(size)||size===state.size) return;
    e.target.value=String(state.size);
    request(Math.floor(state.start/size)+1,size,"select");
  };
  paint(props.page??1,props.size??sizes[0]);
}

function renderItem(section,meta,kit,env) {
  const {id,group}=meta, {originalProps:props,originalEmit:emit}=env;
  if (group==="fields") return pager(section,kit,props,emit);
  if (kit.renderItem) {
    section.innerHTML=kit.renderItem(id);
    return kit.bindItem(section,id);
  }
  if (!kit.items) {
    section.innerHTML=kit.render();
    return kit.bind(section);
  }
  const item=kit.items.find(item=>item.id===id);
  const cell=env.orbitKitCell({...item,title:props.title??item.title});
  section.innerHTML=`<div class="kit-grid" style="grid-template-columns:minmax(0,1fr)">${cell}</div>`;
  const compactPeriod=id==="ck-period" && props.density==="compact";
  if(props.showTitle===false || (compactPeriod && props.showTitle!==true)) {
    const h=section.querySelector("h3");
    h.classList.add("sr-only");
    section.querySelector("article").classList.add("original-bare");
  }
  if(compactPeriod) {
    // Move the actual shortcuts. The choice kit still owns range validation,
    // disabled dates, commits, cancellation and calendar keyboard navigation.
    const dialog=section.querySelector(".ck-dialog");
    const presets=section.querySelector(".ck-three");
    dialog.querySelector(".ck-grid").before(presets);
    presets.addEventListener("click",event=>{
      if(dialog.open && event.target.closest("[data-ck-last]:enabled")) dialog.close();
    });
    section.querySelector(".ck-period-open").disabled=section.inert;
  }
  return kit.bindItem ? kit.bindItem(section,id) : kit.bind(section);
}
// Only named font stacks and finite pixel sizes enter the shared stylesheet.
// Validate before teardown so a rejected update keeps the current controls live.
const appearanceSizes={valueSize:[12,40],spacing:[4,20],radius:[0,20],controlHeight:[32,52],plotHeight:[132,480],
  panelInset:[0,48],rowInset:[12,40]};
for(const range of Object.values(appearanceSizes))Object.freeze(range);
Object.freeze(appearanceSizes);
function checkedAppearance(input,host,id) {
  try { return appearanceValues(input); }
  catch(error){
    const region=host.closest("[data-o-region]")?.dataset.oRegion;
    const where=[id,region&&"region="+region,host.id&&"#"+host.id].filter(Boolean).join(" ");
    error.message=where+" · "+error.message;
    const win=host.ownerDocument.defaultView;
    win.dispatchEvent(new win.CustomEvent("orbit:contract-error",{detail:{id,region,message:error.message}}));
    throw error;
  }
}
function appearanceValues(input) {
  if(input==null) return [];
  if(typeof input!=="object" || Array.isArray(input)) throw TypeError("appearance 需要参数对象");
  return Object.entries(input).map(([key,value])=>{
    if(key==="fontFamily") {
      if(typeof value!=="string" || value.length>200 || !value.split(",").every(name=>
        /^(?:[\p{L}\p{N}_ -]+|"[\p{L}\p{N}_ -]+"|'[\p{L}\p{N}_ -]+')$/u.test(name.trim())))
        throw TypeError("appearance.fontFamily 只接受逗号分隔的字体名称");
      return [key,value];
    }
    if(!Object.hasOwn(appearanceSizes,key)) throw RangeError("未知 appearance 参数 "+key);
    const [min,max]=appearanceSizes[key];
    if(!Number.isFinite(value) || value<min || value>max)
      throw RangeError("appearance."+key+" 需要 "+min+"–"+max+" 之间的像素数值"+
        (typeof value==="number"?"，收到 "+value:"")+(key==="controlHeight"?"。较高内容由表格行自然撑开":""));
    return [key,value+"px"];
  });
}
function mountInto(host,meta,packs,initial={},native=false) {
  if(host?.nodeType!==1) throw TypeError("组件需要一个专用的挂载元素");
  checkedAppearance(initial.appearance,host,meta.id);
  instances.get(host)?.destroy();
  const doc=host.ownerDocument, w=doc.defaultView;
  const element=doc.createElement("div");
  if(native) Object.assign(element.dataset,{orbitNative:meta.id,orbitScope:nativeScope});
  else element.dataset.orbitItem=meta.id;
  element.style.minWidth="0";
  element.style.height="100%";
  const root=native?element:element.attachShadow({mode:"open"});
  const pack=packs[meta.group];
  const props={...initial};
  let disposed=false,release,checkStyles,nativeStyle;
  // A zero-result pager deliberately has no controls. Bind this fact to the
  // last successfully rendered section, never to caller-supplied markup.
  let pagerSection;
  if(meta.id==="list-pagination") Object.defineProperty(element,Symbol.for("orbit.pagination.empty"),{
    value:node=>!disposed&&node&&node===pagerSection ? props.total===0 : null
  });
  const prefix=nativeScope+"-"+(++nativeSerial)+"-";
  let rendered;
  function recordNative() {
    rendered=new WeakMap([...element.querySelectorAll("[data-orbit-item]")].map(el=>[el,el.dataset.orbitItem]));
  }
  if(native) Object.defineProperty(element,Symbol.for("orbit.native.integrity"),{
    value:(checked,node=element.querySelector("[data-orbit-item]"))=>!disposed &&
      element.dataset.orbitNative===meta.id && !!node && element.contains(node) &&
      !!rendered?.has(node) && rendered.get(node)===node.dataset.orbitItem && nativeStyle.check(checked)
  });
  else Object.defineProperty(element,Symbol.for("orbit.original.integrity"),{
    value:checked=>!disposed && checkStyles(checked)
  });
  if(!native) Object.defineProperty(element,Symbol.for("orbit.content.integrity"),{
    value:()=>{
      const verify=props.content?.[Symbol.for("orbit.content.binding")];
      if(disposed || props.readOnly!==true || element.dataset.orbitItem!==meta.id ||
         !root.querySelector(".lib-group[data-view-commands]") || typeof verify!=="function") return false;
      try {return verify(meta.id,props.content)===true;}
      catch {return false;}
    }
  });
  const instance={element,root,update,destroy};
  function destroy(){
    if (disposed) return;
    disposed=true;
    try {release?.();} finally {
      if(instances.get(host)===instance) instances.delete(host);
      nativeStyle?.remove();
      element.remove();
    }
  }
  function update(patch={}) {
    if (disposed) return;
    const appearance=checkedAppearance(Object.hasOwn(patch,"appearance")?patch.appearance:props.appearance,host,meta.id);
    const placement=patch.placement??props.placement??(meta.id==="list-pagination"?"inline":"standalone");
    if(!["inline","standalone"].includes(placement)) throw RangeError("placement 仅支持 inline、standalone");
    const fill=Object.hasOwn(patch,"fillHeight")?patch.fillHeight:props.fillHeight;
    const distribution=Object.hasOwn(patch,"distribution")?patch.distribution:props.distribution;
    if(fill!==undefined&&typeof fill!=="boolean") throw TypeError("fillHeight 需要布尔值");
    if(distribution!==undefined&&!["start","center","space-between","space-evenly"].includes(distribution))
      throw RangeError("distribution 仅支持 start、center、space-between、space-evenly");
    const segmentFocus=meta.id==="ui-segment" && element.matches(":focus-within");
    const countFocus=segmentFocus && root.querySelector('.segment[data-variant="counts"] button:focus')?.dataset.value;
    const pointFocus=meta.id==="ui-trend" && root.querySelector(".points button:focus");
    const periodFocus=meta.id==="ck-period" && element.matches(":focus-within");
    release?.();
    Object.assign(props,patch);
    if(native) Object.assign(props,{_orbitPrefix:prefix,_orbitRendered:recordNative});
    const clean=[];
    let active=true;
    release=()=>{
      active=false;
      for(const fn of clean.splice(0).reverse()) fn();
    };
    const cleanup=fn=>{if(typeof fn==="function") clean.push(fn);};
    const localChart=["chart-quality","chart-panels"].includes(meta.id) && Array.isArray(props.rows) && !!props.unit;
    const localControl=(meta.id==="motion-space" && props.data?.kind==="zones") ||
      (meta.id==="motion-cash" && props.data?.kind==="allocation") ||
      (meta.id==="ops-map" && !!props.data);
    // The ordinary ledger and the data-backed stage board have a keyed
    // selection event. Demo/project boards have a different command model.
    const rowSelection=meta.id==="ui-table" && (!props.view || props.view==="table") ||
      meta.id==="weft-board" && Array.isArray(props.data?.stages) && Array.isArray(props.data?.items);
    const canNavigate=rowSelection || localChart || localControl || ["ui-detail","ui-actions"].includes(meta.id) ||
      (props.content && ["widgets","res-cards","card-solid","card-cutout","card-glow",
        "card-gradient","card-texture","card-integrated","live-timeline","live-event","live-deal",
        "live-income","live-calendar","dc-volume","dc-flag","dc-capacity","dc-money","dc-summary",
        "dc-wait","motion-revenue","ops-capacity","ops-volume","ops-deadlines","ops-exceptions",
        "res-capacity","res-location","prism-factory","prism-steps","prism-ring","prism-spectrum",
        "weft-swatches","weft-flow","weft-gantt","weft-deps","weft-load","weft-ridge","res-map","res-timeline","ops-routes","prism-receipt","prism-review","prism-recover","prism-artifact"].includes(meta.id)) ||
      (meta.id==="ui-table" && ["gallery","queue","picking","timeline"].includes(props.view));
    const emit=(type,detail={})=>{
      const readEvent=(rowSelection && type==="select") || (meta.id==="ui-detail" && type==="close") ||
        (canNavigate && type==="navigate") || (localChart && ["select","change"].includes(type)) ||
        (localControl && meta.id==="ops-map" && ["select","open"].includes(type));
      if (!active||props.disabled||(props.readOnly&&!readEvent)) return;
      element.dispatchEvent(new w.CustomEvent("orbit:"+type,{detail,bubbles:true,composed:true}));
      props.onEvent?.(type,detail);
    };
    const part=native?"data-orbit-part":"id";
    root.innerHTML=`<div class="original-root"><div class="original-body" data-orbit data-view="catalog"><div class="original-content"><div ${part}="catalog"><section class="lib-group" ${part}="jump-${meta.group}"></section></div></div></div></div>`;
    const frame=root.firstElementChild, section=frame.querySelector("section");
    const theme=Object.hasOwn(palettes,props.theme)?props.theme:null;
    const inherited=w.getComputedStyle(host);
    const local=inherited.getPropertyValue("--o-local-mode").trim();
    const mode=theme?palettes[theme].mode:props.mode||(["light","dark"].includes(local)&&local)||host.closest("[data-mode]")?.dataset.mode||palettes[host.closest("[data-palette]")?.dataset.palette]?.mode||"light";
    const inheritedPalette=host.closest("[data-palette]")?.dataset.palette;
    const palette=theme||(palettes[inheritedPalette]?.mode===mode && inheritedPalette)||(mode==="dark"?"glass":"ink");
    Object.assign(frame.dataset,{mode,palette,placement,density:props.density||"normal"});
    if(meta.id==="ui-segment" && props.variant!=="counts") frame.dataset.plainSegment="";
    if(fill!==undefined) frame.style.setProperty("--business-fill-height",fill?"100%":"auto");
    if(distribution||fill) {
      frame.dataset.distribution=distribution||"space-evenly";
      frame.style.setProperty("--business-distribution",frame.dataset.distribution);
    }
    if (meta.id==="list-pagination" && placement==="inline") {
      const css=w.getComputedStyle(host);
      const line=parseFloat(css.borderTopWidth)>0 && !/^(transparent|rgba\(.+, 0\))$/.test(css.borderTopColor);
      if (line && !parseFloat(css.borderBottomWidth) && ![...host.children].some(x=>x!==element))
        frame.dataset.divider="host";
    }
    const preset=Object.hasOwn(palettes,palette)?palettes[palette]:palettes[mode==="dark"?"glass":"ink"];
    for(const [k,v] of Object.entries(preset.tokens))
      if(theme||props.mode||!inherited.getPropertyValue("--"+k).trim()) frame.style.setProperty("--"+k,v);
    for(const [k,v] of Object.entries(props.tokens||{})) if(/^[a-z][a-z0-9-]*$/.test(k)) frame.style.setProperty("--"+k,v);
    if(appearance.length) {
      frame.dataset.appearance=appearance.map(([key])=>key).join(" ");
      for(const [key,value] of appearance) frame.style.setProperty("--orbit-"+key,value);
    }
    if(Number.isFinite(props.surfaceWidth)) frame.style.setProperty("--original-unit",props.surfaceWidth*.015+"px");
    // Read-only renderers remove write controls. The event gate above still
    // blocks all requests, including clicks triggered programmatically.
    section.inert=!!(props.disabled||(props.readOnly&&!canNavigate));
    if(props.disabled) section.setAttribute("aria-disabled","true");
    const css=[styles,pack.styles,materials,hostStyles];
    if(native) nativeStyle??=styleNative(element,w,css);
    else checkStyles=styleRoot(root,w,css);
    const env=shared(environment(root,props,emit,cleanup));
    cleanup(env.orbitChartIntro.dispose);
    if(meta.group==="forms"){
      env.orbitPagination=packs.fields.create(env);
      env.payments=packs.panels.create(env).payments;
      const computed=w.getComputedStyle(frame);
      env.tokens=Object.fromEntries(Object.keys(preset.tokens).map(k=>[k,computed.getPropertyValue("--"+k).trim()]));
    }
    if (meta.group==="actions"||meta.group==="access") env.orbitLoading=packs.loading.create(env);
    if(meta.group==="charts" && props.rows) {
      if(!Array.isArray(props.rows)||props.rows.some(r=>!Number.isFinite(r.amount)||!Number.isInteger(r.day)||![0,1,2].includes(r.plan)))
        throw TypeError("请提供 day、amount 和 plan 对应的回款明细");
      env.receipts=props.rows;
    }
    if(meta.group==="charts"&&props.plans) {
      if(!Array.isArray(props.plans)||props.plans.length!==3) throw TypeError("需要 3 个分组名称");
      env.plans=props.plans.map((name,i)=>({...env.plans[i],name:env.esc(name)}));
    }
    if (meta.group==="charts"&&props.asOf) {
      const start=Date.parse(props.asOf+"T00:00:00Z");
      env.dayKey=d=>new Date(start+d*86400000).toISOString().slice(0,10);
    }
    section.addEventListener("click",event=>{
      const target=event.target.closest("a[href],[data-receipt]");
      if(!target) return;
      event.preventDefault();
      if(rowSelection && props.readOnly) return;
      if(target.dataset.receipt) emit("select",{id:target.dataset.receipt});
      else emit("open",{label:target.textContent.trim()});
    });
    cleanup(renderItem(section,meta,pack.create(env),env));
    if(meta.id==="list-pagination")pagerSection=section;
    if(segmentFocus) {
      const selected=section.querySelector('.segment button[aria-pressed="true"]:enabled');
      const previous=!selected && countFocus!=null && [...section.querySelectorAll('.segment[data-variant="counts"] button:enabled')]
        .find(b=>b.dataset.value===countFocus);
      (selected || previous || null)?.focus({preventScroll:true});
    }
    if(pointFocus) section.querySelector('.points button[tabindex="0"]:enabled')?.focus({preventScroll:true});
    if(periodFocus) section.querySelector(".ck-period-open:enabled")?.focus({preventScroll:true});
    if(native) recordNative();
    if(meta.id==="dc-money" && props.items) {
      frame.dataset.ledger=String(props.items.length);
      frame.toggleAttribute("data-compact-pairs",props.compactPairs===true);
    }
  }
  instances.set(host,instance);
  host.replaceChildren(element);
  try {update();} catch(e) {destroy();throw e;}
  return instance;
}
const toolbarFields="#scene:is([data-kind=ui-search],[data-kind=ui-select],[data-kind=ui-filters]) :is(.order-filters label>input,.order-filters>button,select:not([multiple]),.oe-choice .oe-trigger)";
const hostStyles=`
.original-root,.original-body,.original-content,#catalog,.lib-group {min-width:0}
.original-body {min-height:0;margin:0;background:transparent;color:var(--ink);font:inherit}
.original-content {container:surface / inline-size}
/* A flex/grid toolbar measures its children before assigning width. Both query
   containers hide intrinsic label widths. Count cards still query the column. */
[data-plain-segment] .original-content,
[data-plain-segment] #scene[data-kind=ui-segment] {container-type:normal}
[data-plain-segment] #scene .segment button {max-width:100%;white-space:normal;overflow-wrap:anywhere}
.original-root,.original-body,.original-content,#catalog,#catalog>.lib-group,#catalog>.lib-group>.kit-grid {height:100%}
#jump-featured > :is(.live-income,#live-deal,.lib-panel),#jump-featured #live-deal>.lib-opportunity,
#jump-cards>.dc-stage:has(>.dc-overview),#jump-cards>.dc-stage>.dc-overview {height:100%}
#catalog>.lib-group {margin:0;padding:0}
#catalog .original-bare {padding:0;border:0;box-shadow:none;background:none}
.original-bare > h3.sr-only {position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#catalog>.lib-group[aria-disabled=true] {opacity:.52}
/* Opt in per parameter. Keep the original mobile table cards, page wrapping,
   focus states, plot hit targets and comparison layers. */
[data-appearance~=fontFamily] :is(#scene[data-kind],.orbit-pager,#ck-period),
[data-appearance~=fontFamily] :is(#scene[data-kind],.orbit-pager,#ck-period) :is(input,select,button) {
  font-family:var(--orbit-fontFamily);
}
[data-placement=inline] #scene:is([data-kind=ui-trend],[data-kind=ui-ranking]) .ui-frame>.panel {
  --business-pad-inline:0px;padding:0;background:none;box-shadow:none;border:0;
}
[data-appearance~=valueSize] #scene[data-kind=ui-trend] .measures strong {font-size:var(--orbit-valueSize)}
[data-appearance~=valueSize] #scene[data-kind=ui-ranking] .panel :is(.pvalue b,.sku-stat strong),
[data-appearance~=valueSize] #ck-period .ck-period-open b,
[data-appearance~=valueSize] ${toolbarFields},
[data-appearance~=valueSize] #scene[data-kind=ui-table] .ui-frame tbody td,
[data-appearance~=valueSize] .orbit-pager :is(.op-range,.op-pages button,select[data-page-size]) {
  font-size:min(var(--orbit-valueSize),18px);
}
[data-appearance~=spacing] #scene[data-kind=ui-ranking] .panel .ranked>button {
  padding-block:var(--orbit-spacing);column-gap:var(--orbit-spacing);
}
[data-appearance~=spacing] #scene[data-kind] .order-filters {gap:var(--orbit-spacing)}
[data-appearance~=spacing] #ck-period .ck-period-open {padding-inline:var(--orbit-spacing)}
[data-appearance~=spacing] #scene[data-kind=ui-trend] .measures {gap:var(--orbit-spacing)}
[data-appearance~=spacing] #scene[data-kind=ui-trend] .measures button,
[data-appearance~=spacing] #scene[data-kind=ui-table] .ui-frame :is(td,th),
[data-appearance~=spacing] .orbit-pager .op-bar {padding:var(--orbit-spacing)}
[data-appearance~=spacing] .orbit-pager .op-bar {gap:var(--orbit-spacing)}
[data-appearance~=radius] #ck-period .ck-period-open,
[data-appearance~=panelInset][data-appearance~=radius] #scene[data-kind=ui-donut] .panel,
[data-appearance~=radius] #scene[data-kind=ui-ranking] :is(.panel,.shelf-row button),
[data-appearance~=radius] ${toolbarFields},
[data-appearance~=radius] #scene[data-kind] :is(.trend,.measures button,.segment,.segment button),
[data-appearance~=radius] .orbit-pager :is(.op-pages button,select[data-page-size]) {border-radius:var(--orbit-radius)}
[data-appearance~=radius] #scene[data-kind=ui-table] table th:first-child {border-radius:var(--orbit-radius) 0 0 var(--orbit-radius)}
[data-appearance~=radius] #scene[data-kind=ui-table] table th:last-child {border-radius:0 var(--orbit-radius) var(--orbit-radius) 0}
[data-appearance~=controlHeight] #scene[data-kind=ui-table] .ui-frame td {height:var(--orbit-controlHeight)}
[data-appearance~=controlHeight] #scene:is([data-kind=ui-select],[data-kind=ui-filters]) .oe-choice {--oe-height:var(--orbit-controlHeight)}
[data-appearance~=controlHeight] ${toolbarFields},
[data-appearance~=controlHeight] #ck-period .ck-period-open {min-height:var(--orbit-controlHeight);padding-block:0}
[data-appearance~=controlHeight] #scene[data-kind] .segment button {min-height:var(--orbit-controlHeight)}
[data-appearance~=controlHeight] .orbit-pager {--op-height:var(--orbit-controlHeight)}
[data-appearance~=plotHeight] #scene[data-kind=ui-trend] .trend .plot {
  flex:none;height:var(--orbit-plotHeight);min-height:var(--orbit-plotHeight);
}
/* The carrier owns the outer border. Only a table footer has a divider. */
[data-divider=host] #jump-fields .orbit-pager{border-top:0!important}
[data-placement=standalone] #jump-fields .orbit-pager {
  border-top:0!important;background:var(--surface);border-radius:var(--panel-radius,14px);
}
[data-placement=inline] #catalog .kit-grid>article:not(.original-bare) {
  background:none;border:0;box-shadow:none;padding:0;
}
/* Only the trigger occupies toolbar space. Keep both endpoints legible when
   a cross-year date range must wrap inside a narrow filter column. */
[data-density=compact] #ck-period .kit-body {min-height:0;width:100%}
[data-density=compact] #ck-period .kit-body>:is(.ck-row,.ck-stripe) {display:none}
[data-density=compact] #ck-period .ck-period-open {
  min-height:var(--orbit-controlHeight,38px);padding-block:0;
  border-color:var(--line);background-color:var(--control);
}
[data-density=compact] #ck-period .ck-period-open b {white-space:normal;line-height:1.3}
[data-density=compact] #ck-period .ck-period-open:hover:enabled {border-color:var(--ck-edge)}
[data-density=compact] #ck-period .ck-dialog .ck-three:not(:empty) {
  margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(76px,1fr));
}
[data-density=compact] #ck-period .ck-dialog .ck-three button {white-space:normal;overflow-wrap:anywhere}
.original-root[data-density=compact] .dc-stage {--dc-pad:15px;--dc-gap:12px;--dc-radius:16px}
/* Reserve one corner even when no previous-period line is available. */
[data-ledger] #dc-money .dc-account {
  grid-template-columns:minmax(0,1fr);min-width:0;white-space:normal;
  container:ledger / inline-size;
}
@container surface (470px <= width < 986px) {
  [data-ledger="4"] #dc-money {grid-template-columns:repeat(2,minmax(0,1fr))!important}
}
@container surface (290px <= width < 470px) {
  [data-ledger="4"][data-compact-pairs] #dc-money {grid-template-columns:repeat(2,minmax(0,1fr))!important}
  [data-ledger="4"][data-compact-pairs] #dc-money .dc-account {--dc-pad:10px;--cut:36px}
  [data-ledger="4"][data-compact-pairs] #dc-money .dc-account strong {font-size:clamp(16px,11cqi,19px)}
}
[data-ledger] #dc-money .dc-name {flex-wrap:wrap;gap:3px 9px;overflow-wrap:anywhere}
[data-ledger] #dc-money .dc-name small {display:inline}
[data-ledger] #dc-money strong {
  font-size:clamp(20px,10cqi,36px);overflow-wrap:anywhere;max-width:100%;
}
[data-ledger] #dc-money .dc-account>:last-child {
  max-width:calc(100% - var(--cut) + var(--dc-pad) - 2px);overflow-wrap:anywhere;
}
[data-ledger] #dc-money .dc-change {white-space:normal;flex-wrap:wrap}
[data-ledger][data-density=compact] #dc-money .dc-account {--cut:42px;gap:4px}
[data-ledger][data-density=compact] #dc-money strong {font-size:clamp(19px,9cqi,29px);margin-top:5px}
[data-ledger] #dc-money .dc-account[aria-pressed=true] {
  --dc-paper:color-mix(in srgb,var(--primary) 12%,var(--dc-flat));
}
/* Outline the union of the two rounded planes and the radial join.
   A rectangular background on the button fills in the concave corner. */
[data-ledger] #dc-money .dc-skin, [data-placement=inline] #card-cutout .dc-skin {
  filter:drop-shadow(0 0 1px color-mix(in srgb,var(--ink) 28%, transparent))
         drop-shadow(0 3px 5px color-mix(in srgb,var(--ink) 5%,transparent));
}
[data-ledger][data-placement=inline] .dc-stage {--dc-flat:color-mix(in srgb,var(--surface) 95%,var(--ink))}
@layer orbitShape {
  :is(#dc-money .dc-account,#card-cutout .dsx-face) {
    position:relative!important;isolation:isolate!important;
    background:none!important;box-shadow:none!important;border:0!important;
  }
  :is(#dc-money,#card-cutout) .dc-entry {
    position:absolute!important;inset:auto 0 0 auto!important;
    width:calc(var(--cut) - 8px)!important;height:auto!important;aspect-ratio:1!important;
    border-radius:50%!important;box-shadow:var(--dc-lift)!important;
  }
}
`;
function createLibrary(catalog,packs) {
  const components=Object.create(null);
  const owners=new WeakMap();
  const workflow=packs.workflowPack?.createWorkflows({embedBusiness,bindBusinessForm:packs.business.bindBusinessForm});
  function start(meta,host,props,native=false) {
    // Workflows have their own child lifecycle. Also register their host so
    // switching between workflows and ordinary components disposes both ways.
    if(meta.workflow) instances.get(host)?.destroy();
    const instance=meta.workflow?workflow(meta.id,host,props):mountInto(host,meta,packs,props,native);
    const {element,destroy}=instance;
    owners.set(element,meta.id);
    if(meta.workflow) instances.set(host,instance);
    instance.destroy=()=>{
      owners.delete(element);
      if(meta.workflow && instances.get(host)===instance) instances.delete(host);
      destroy();
    };
    return instance;
  }
  for(const meta of catalog) {
    const component=(host,props)=>start(meta,host,props);
    component.meta=Object.freeze(meta);
    components[meta.id]=component;
  }
  function mount(id,host,props) {
    if(!components[id]) throw RangeError("未知组件 "+id);
    return components[id](host,props);
  }
  function embedBusiness(id,host,props) {
    const meta=components[id]?.meta;
    if(meta?.group!=="business" || meta.workflow) throw RangeError("请先导出对应的业务原件，完整流程使用 mount "+id);
    return start(meta,host,props,true);
  }
  const library={mount,embedBusiness,appearanceSizes,components:Object.freeze(components),catalog:Object.freeze(catalog)};
  return Object.defineProperty(library,"identify",{enumerable:true,value:element=>owners.get(element)});
}
const workflowPack=(()=>{
// Workflow surfaces coordinate the same native controls as embedBusiness.
// All examples are opt-in. A missing service or grant always means browse only.


const flows = {
  "ui-document": ["编辑单据", documentEditor],
  "ui-master-detail": ["核对记录", masterDetail],
  "ui-work-queue": ["待办队列", workQueue],
  "ui-allocation": ["分配数量", allocation],
  "ui-trace": ["关联追溯", trace]
};
const workflowIds = Object.freeze(Object.keys(flows));
const instances = new WeakMap();
let workflowSerial=0;
const nativeCheck = Symbol.for("orbit.native.integrity");
const originalCheck = Symbol.for("orbit.original.integrity");
const visible = row => row.visible !== false && row.authorized !== false;
const editable = row => visible(row) && !row.readOnly && !row.disabled;
const labelOf = row => row.title ?? row.name ?? row.id;
const statusOf = status => typeof status === "string" ? {label:status} : status;
const find = (rows,id) => rows.find(row => String(row.id) === String(id));
const copyRows = rows => rows.map(row => ({...row}));
const stamp = value => JSON.stringify(value);

function keyed(rows, key="id") {
  const keys = new Set();
  for (const row of rows) {
    const value = row[key];
    if (!(typeof value === "string" && value.trim() || Number.isFinite(value)) || keys.has(String(value)))
      throw TypeError("需要唯一且稳定的 "+key);
    keys.add(String(value));
  }
  return rows;
}
// Bind only caller-provided business keys. Sorting or filtering must never
// manufacture a different identity or bring an invisible row back into scope.
function bindRows(id,props) {
  const adapter=props.adapter??{};
  return keyed((props.rows??[]).filter(visible).map(row=>{
    if (!props.adapter) return row;
    const mapped={...row,id:adapter.key?adapter.key(row):row.id};
    if (id==="ui-allocation" && adapter.dimensions)
      mapped.dimensions=adapter.dimensions(row);
    return mapped;
  }));
}
function canOpen(ctx,target,row) {
  const allow=ctx.props.adapter?.canOpen;
  return visible(target) && !target.disabled && (!allow || allow(target.value,row,target)===true);
}
function add(parent, tag, cls, text) {
  const node = parent.ownerDocument.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  parent.append(node);
  return node;
}
function area(parent, key, cls="wf-stack") {
  const el = add(parent,"div",cls);
  el.setAttribute("data-wf-"+key,"");
  return el;
}
function button(parent, label, onClick, cls="") {
  const b = add(parent,"button","wf-btn "+cls,label);
  b.type = "button";
  b.onclick = onClick;
  return b;
}
function empty(parent, text) {
  const el = area(parent,"empty","wf-empty");
  el.textContent = text || "暂无记录";
}
// Image markup comes only from a trusted renderer. String data such as a
// supplier name or a description is always sent to textContent/esc.
function itemOf(row) {
  return row.item && visible(row.item) ? row.item : null;
}
function imageOf(row) {
  const item=itemOf(row);
  return typeof item?.pictureHTML==="function" ? item.pictureHTML() : "";
}
function thumbnail(parent,row) {
  const html=imageOf(row);
  if (html) add(parent,"span","wf-photo").innerHTML=html;
}
function paging(parent,page,size,count,select) {
  if (count<=size) return;
  const nav=area(parent,"pages","wf-bar wf-pages");
  const pages=Math.ceil(count/size);
  const go=target=>()=>{
    const root=parent.getRootNode();
    select(target);
    root.querySelector('[aria-current="true"]')?.focus();
  };
  button(nav,"上一页",go(page-1)).disabled=page===0;
  add(nav,"span","wf-muted",(page+1)+" / "+pages);
  button(nav,"下一页",go(page+1)).disabled=page+1>=pages;
}
const styles = `
:host {display:block;min-width:0;container:workflow / inline-size}
[data-workflow] {--wf-space:18px;--wf-active:var(--selected-surface,color-mix(in srgb,var(--primary) 9%,var(--surface)));
  --wf-over:color-mix(in srgb,var(--primary) 4%,var(--surface));display:grid;gap:var(--wf-space);min-width:0;grid-template-columns:minmax(0,1fr);
  color:var(--ink);background:var(--surface);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  font-variant-numeric:tabular-nums;overflow-wrap:anywhere;color-scheme:light}
[data-workflow][data-mode=dark] {color-scheme:dark}
[data-workflow][data-density=compact] {--wf-space:12px}
[data-workflow][data-placement=standalone] {padding:var(--wf-space);border:1px solid var(--line);border-radius:14px}
.wf-title,.wf-subtitle {margin:0;line-height:1.4;font-weight:650}
.wf-title {font-size:18px}.wf-subtitle {font-size:15px}
.wf-stack,.wf-split,.wf-grid {display:grid;align-content:start;gap:var(--wf-space);min-width:0;grid-template-columns:minmax(0,1fr)}
.wf-split {grid-template-columns:minmax(0,1.6fr) minmax(248px,1fr);align-items:start}
.wf-split.wf-queue {grid-template-columns:clamp(232px,30%,352px) minmax(0,1fr)}
[data-workflow="ui-work-queue"] > * {max-width:1320px;width:100%;margin-inline:auto;box-sizing:border-box}
[data-workflow][data-queue-width=host] > * {max-width:none}
[data-queue-width=host] .wf-list {padding-inline:0}
[data-queue-width=host] .wf-list .wf-choice:focus-visible {outline-offset:-3px}
@container workflow (width > 1050px) {
  [data-queue-width=host] .wf-split.wf-queue {grid-template-columns:clamp(304px,28%,410px) minmax(0,1fr);gap:24px}
}
.wf-grid {grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));align-items:start;gap:12px}
.wf-grid[data-wf-header] {grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 20px}
.wf-grid [data-orbit-native="ui-select"] select {width:100%}
.wf-grid .wf-control > span {font-size:13px}
#wf-content .wf-grid .oe-editor.oe-choice:has(.oe-value :is(img,small)) {--oe-height:52px}
.wf-bar,.wf-buttons,.wf-task {display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}
.wf-bar {justify-content:space-between}
.wf-bar[hidden],.wf-btn[hidden] {display:none}
.wf-bar output {white-space:pre-line;max-width:100%}
.wf-task {flex-wrap:nowrap}
.wf-block {padding-top:var(--wf-space);border-top:1px solid var(--line)}
.wf-muted,.wf-empty {color:var(--muted)}
.wf-empty {padding:24px 8px;text-align:center}
.wf-inset,.wf-message:not(:empty) {border-radius:10px;padding:12px;background:var(--subtle);min-width:0}
.wf-message:empty {display:none}
.wf-message[data-error=true] {color:var(--danger-ink);border-inline-start:3px solid currentColor}
.wf-btn,.wf-search {font:inherit;color:var(--ink);background:var(--control);border:1px solid var(--line);border-radius:8px;
  min-width:0;max-width:100%;min-height:36px;padding:7px 13px;box-sizing:border-box;overflow-wrap:anywhere}
.wf-btn,.wf-check {cursor:pointer}
.wf-btn:hover:enabled {background:var(--wf-over)}
.wf-btn.wf-main {background:var(--primary);border-color:var(--primary);color:var(--on-primary)}
.wf-btn.wf-main:hover:enabled {background:color-mix(in srgb,var(--primary) 86%,var(--ink))}
.wf-btn:disabled {cursor:default;color:var(--muted);background:var(--soft);border-color:var(--line)}
.wf-btn.wf-choice {display:flex;text-align:start;align-items:center;flex:1;gap:12px;padding:12px;
  border-radius:10px;border-color:transparent;background:var(--surface)}
.wf-choice .wf-identity {display:grid;gap:4px;min-width:0;flex:1}
.wf-identity small {font-size:12px;line-height:1.45;color:var(--muted)}
.wf-photo {display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:8px;overflow:hidden}
.wf-photo > img,.wf-panel .order-item > img {display:block;object-fit:cover;width:48px;height:54px;border-radius:8px}
.wf-panel .order-item > img {width:66px;height:74px}
.wf-btn.wf-choice:hover:enabled {background:var(--wf-over);border-color:var(--line)}
.wf-btn.wf-choice[aria-current=true] {background:var(--wf-active);border-color:color-mix(in srgb,var(--primary) 48%,var(--surface))}
.wf-choice[aria-current=true] b {color:color-mix(in srgb,var(--primary) 83%,var(--ink))}
.wf-choice[aria-current=true]::after {content:"";flex:none;inline-size:6px;block-size:11px;margin-inline:4px;
  border:solid var(--primary);border-width:0 2px 2px 0;transform:rotate(45deg)}
.wf-choice[aria-current=true]:hover:enabled {border-color:var(--primary)}
.wf-check {accent-color:var(--primary);width:19px;height:19px;flex:none}
:is(.wf-btn,.wf-search,.wf-check):focus-visible {outline:2px solid var(--primary);outline-offset:2px}
.wf-list {min-width:0;max-height:65vh;overflow:auto;padding:4px;gap:10px}
.wf-list .wf-subtitle {padding-inline:8px}
.wf-pages {font-size:13px;padding:4px}
.wf-pages .wf-btn {padding:6px 10px}
.wf-panel {min-width:0;padding:var(--wf-space);border:1px solid var(--line);border-radius:12px}
.wf-panel .orbit-detail .headline h2 {display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;color:var(--ink)}
.wf-panel .order-item {margin:0}
.wf-panel .orbit-detail dl {display:grid;gap:16px 22px;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));
  margin:0;padding:0;border:0}
.wf-panel .orbit-detail dl > div {display:grid;align-content:start;gap:4px;padding:0;min-width:0}
.wf-panel .orbit-detail dt,.wf-panel .orbit-matrix span {color:var(--muted);font-size:12px}
.wf-panel .orbit-detail dd {margin:0;color:var(--ink);font-size:14px;font-weight:550}
.wf-panel .orbit-cells {padding:12px;background:var(--soft);border:1px solid var(--line);border-radius:10px}
.wf-panel .orbit-cells > div {text-align:center}
.wf-panel .orbit-cells strong {font-size:17px}
/* A four-part size breakdown should not leave one orphan under three. */
#wf-content .orbit-detail .orbit-matrix .orbit-cells:has(> div:nth-child(4):last-child):not(:has([data-shortage])) {
  grid-template-columns:repeat(4,minmax(0,1fr))
}
@container surface (max-width:300px) {
  #wf-content .orbit-detail .orbit-matrix .orbit-cells:has(> div:nth-child(4):last-child):not(:has([data-shortage])) {
    grid-template-columns:repeat(2,minmax(0,1fr))
  }
}
.wf-footer {display:flex;gap:12px;align-items:center;justify-content:flex-end;flex-wrap:wrap}
.wf-footer:empty {display:none}
.wf-links {min-width:0;flex:1 1 120px}
.wf-footer > .wf-control {flex:2 1 202px;--business-action-align:flex-end}
.wf-check-row + .wf-links {--business-action-align:flex-end}
.wf-footer .wf-links [data-navigation] {font-size:13px;font-weight:500}
.wf-panel .orbit-detail .headline {border:0;padding:0}
.wf-grid .wf-wide {grid-column:1/-1}
.wf-back {display:none;justify-self:start}
.wf-lines .wf-block:first-child {border-top:0;padding-top:0}
.wf-check-row {display:flex;align-items:center;gap:12px;min-width:0}
.wf-search {width:min(100%,350px)}
.wf-split [data-id]:has([aria-current=true]) {background:var(--wf-active)}
.wf-split [aria-current=true] .orbit-entity {font-weight:600}
.wf-control {min-width:0;display:grid;gap:6px;grid-template-columns:minmax(0,1fr)}
@container workflow (max-width:720px) {
  .wf-split,.wf-split.wf-queue {grid-template-columns:minmax(0,1fr)}
  .wf-back {display:inline-flex}
  .wf-list {max-height:35vh}
  [data-workflow] {--wf-space:12px}
}
@container workflow (max-width:420px) {
  .wf-search {width:100%}.wf-panel {padding:10px}
  .wf-grid,.wf-grid[data-wf-header] {grid-template-columns:minmax(0,1fr);gap:12px}
  .wf-panel .orbit-detail dl {grid-template-columns:repeat(auto-fit,minmax(min(111px,100%),1fr));gap:12px}
  .wf-panel .orbit-cells {padding:8px}
  .wf-footer {gap:6px}
}
`;

function createWorkflows({embedBusiness,bindBusinessForm}) {
  return function mountWorkflow(id,host,initial={}) {
    if (!workflowIds.includes(id)) throw RangeError("未知流程 "+id);
    if (host?.nodeType !== 1) throw TypeError("流程需要一个专用挂载元素");
    instances.get(host)?.destroy();
    const element = host.ownerDocument.createElement("div");
    element.dataset.orbitItem = id;
    element.dataset.orbitWorkflow = id;
    const root = element.attachShadow({mode:"open"});
    host.replaceChildren(element);
    const style = add(root,"style","",styles);
    const sheet = style.sheet;
    const rules = () => Array.from(sheet.cssRules,r=>r.cssText).join("\n");
    const originalRules = rules();
    const props = {...initial}, children = [], cleanup = [];
    const localInstance="workflow-"+(++workflowSerial);
    let generation=0;
    const owner=()=>globalThis.OrbitReuse197?.identity?.(element)??localInstance;
    let disposed=false, panel, body, notice, current, controller, busy=false, anchors;
    const instance = {element,root,update,destroy,
      getOwner:()=>({instance:owner(),generation}),
      getState:()=>({...current?.state(),busy}),
      focusSelected(){
        if (disposed || busy || props.disabled) return false;
        const target=body.querySelector('[aria-current="true"]:enabled');
        target?.focus({preventScroll:true});
        target?.scrollIntoView({block:"nearest"});
        return !!target && root.activeElement===target;
      }
    };
    instances.set(host,instance);
    Object.defineProperty(element,originalCheck,{value:(checked=new WeakMap())=>{
      if (disposed || element.dataset.orbitItem!==id || style.sheet!==sheet || sheet.disabled ||
          root.styleSheets.length!==1 || (root.adoptedStyleSheets?.length??0)!==(children.length?1:0) ||
          root.firstElementChild!==style || panel.parentNode!==root ||
          panel.dataset.workflow!==id || body.parentNode!==panel || !anchors?.every(el=>body.contains(el))) return false;
      if (!checked.has(sheet)) checked.set(sheet,rules());
      return checked.get(sheet)===originalRules && children.every(child=>
        body.contains(child.element) && child.element[nativeCheck]?.(checked) === true);
    }});
    function clear() {
      for (const dispose of cleanup.splice(0)) dispose();
      for (const child of children.splice(0)) child.destroy();
    }
    function destroy() {
      if (disposed) return;
      disposed=true;
      controller?.abort();
      clear();
      element.remove();
      if (instances.get(host)===instance) instances.delete(host);
    }
    function update(patch={}) {
      if (disposed) return;
      if ((id==="ui-master-detail"||id==="ui-work-queue"||id==="ui-trace"&&props.sourceId!=null) && current) {
        const previous=current.state();
        props.selectedId=Object.hasOwn(patch,"sourceId") ? patch.sourceId : previous.selectedId;
        if (id==="ui-master-detail") {
          props.query=previous.query;
          props.sort=previous.sort;
        }
      }
      controller?.abort();
      clear();
      busy=false;
      controller=new AbortController();
      const {signal}=controller;
      Object.assign(props,patch);
      const {region,mode,theme,tokens,density,placement="standalone",disabled}=props;
      if (region) element.dataset.region=region;
      else delete element.dataset.region;
      panel?.remove();
      panel=add(root,"section");
      const inherited=host.ownerDocument.defaultView.getComputedStyle(host);
      const dark=(mode||host.closest("[data-mode]")?.dataset.mode)==="dark";
      const preset=Object.hasOwn(palettes,theme) ? palettes[theme] : palettes[dark?"glass":"ink"];
      Object.assign(panel.dataset,{workflow:id,mode:preset.mode,density:density||"normal",placement});
      if(id==="ui-work-queue" && props.queueWidth==="host")panel.dataset.queueWidth="host";
      for (const [k,v] of Object.entries(preset.tokens))
        if (theme||mode||!inherited.getPropertyValue("--"+k).trim()) panel.style.setProperty("--"+k,v);
      for (const [k,v] of Object.entries(tokens||{}))
        if (/^[a-z][a-z0-9-]*$/.test(k)) panel.style.setProperty("--"+k,v);
      const checkOnly=id==="ui-allocation" && props.checkOnly===true;
      const write=!checkOnly && props.authorized===true && !disabled && !props.readOnly && typeof props.onSubmit==="function";
      const label=props.label || (id==="ui-allocation"&&!write?"核对数量":flows[id][0]);
      panel.setAttribute("aria-label",label);
      const title=add(panel,"div","wf-bar");
      add(title,"h2","wf-title",label);
      if (!write && ["ui-document","ui-allocation","ui-work-queue"].includes(id))
        add(title,"span","wf-muted","只读");
      if (props.adapter?.hideTitle && (write||id==="ui-master-detail"||id==="ui-trace")) title.remove();
      body=area(panel,"content");
      body.id="wf-content";
      body.inert=!!disabled;
      notice=add(panel,"div","wf-message");
      notice.setAttribute("role","status");
      function message(text="",error=false) {
        notice.dataset.error=String(error);
        notice.textContent=text;
      }
      function emit(type,detail) {
        if (!signal.aborted) props.onEvent?.(type,detail);
      }
      function embed(parent,part,key,options) {
        const slot=add(parent,"div","wf-control");
        const child=embedBusiness(part,slot,{theme,mode,tokens:{
          ...(tokens?.primary?{accent:tokens.primary}:{}),...(tokens?.["on-primary"]?{"on-accent":tokens["on-primary"]}:{}),...tokens
        },density,placement:"inline",...options,
          region:props.regions?.[key] || (region||id)+"."+key});
        children.push(child);
        return child;
      }
      function paint() {
        if (signal.aborted) return;
        generation++;
        // A synchronous reflow while embedded controls unmount must not collapse the page scroll range.
        const reserve=body.offsetHeight;
        if(reserve) body.style.minHeight=reserve+"px";
        try {
          // WebKit can combine the reserve and release into one style update.
          // Commit both layouts before restoring focus, without moving the viewport.
          if(reserve) void body.offsetHeight;
          clear();
          body.replaceChildren();
          current.render();
          if(reserve) void body.offsetHeight;
        } finally {
          if(reserve) body.style.removeProperty("min-height");
        }
        anchors=[...body.querySelectorAll("[data-wf-list],[data-wf-lines],[data-wf-detail],[data-wf-line],[data-wf-history],form,[data-wf-empty]")];
      }
      async function submit(payload,accept,context={}) {
        if (!write || signal.aborted || busy) return false;
        const trigger=root.activeElement;
        const origin=Object.freeze({...instance.getOwner(),action:payload.action??props.action,
          ids:Object.freeze(Array.isArray(payload.ids)?[...payload.ids]:[payload.id??props.objectId].filter(v=>v!=null))});
        busy=true;
        body.inert=true;
        panel.setAttribute("aria-busy","true");
        message("正在提交…");
        let receipt;
        try {
          receipt=await props.onSubmit(payload,{...context,signal,origin});
          if (signal.aborted || !host.contains(element)) return false;
          if (receipt===false) {message();return false;}
          if (receipt?.ok!==true) throw Error(receipt?.message||"尚未收到成功回执，请核对处理结果");
          if (receipt.origin && typeof receipt.origin==="object" &&
              (receipt.origin.instance!==origin.instance || receipt.origin.generation!==origin.generation ||
              receipt.origin.action!=null && receipt.origin.action!==origin.action ||
              receipt.origin.ids!=null && stamp(receipt.origin.ids)!==stamp(origin.ids)))
            throw Error("回执与发起窗口不符，请核对处理结果");
          accept(receipt);
          message(receipt.message||"已提交");
        } catch (error) {
          if (!signal.aborted) {
            message(error.message||"提交失败，请重试",true);
            props.onError?.(error);
          }
          return false;
        } finally {
          if (!signal.aborted) {
            busy=false;
            body.inert=false;
            panel.removeAttribute("aria-busy");
            if (trigger?.isConnected) trigger.focus({preventScroll:true});
            else body.querySelector('[aria-current=true],button:enabled')?.focus({preventScroll:true});
          }
        }
        emit("success",receipt);
        return true;
      }
      const rows=bindRows(id,props);
      if (!generation && !Object.hasOwn(props,"sourceId") && ["ui-trace","ui-master-detail"].includes(id)) {
        const entry=globalThis.OrbitPage?.context?.(host.closest(".o-shell"));
        const regionKey=host.closest("[data-o-region]")?.dataset.oRegion;
        const object=host.closest("[data-o-object]")?.dataset.oObject;
        if (entry?.sourceId!=null && entry.region && entry.region===regionKey &&
            object && object===String(entry.objectId) && find(rows,entry.sourceId)) props.sourceId=entry.sourceId;
      }
      if (props.sourceId!=null && props.selectedId==null) props.selectedId=props.sourceId;
      current=flows[id][1]({props,body,rows,write,embed,paint,emit,message,submit,bindBusinessForm,
        dispose:fn=>cleanup.push(fn),active:()=>!signal.aborted&&!busy&&!disabled});
      paint();
    }
    try { update(); } catch (error) { destroy(); throw error; }
    return instance;
  };
}

// Explicit opt-in examples. These callbacks never run for a plain mount.
function workflowExample(id) {
  const write={authorized:true,onSubmit:async()=>({ok:true,message:"演示数据已提交"})};
  const rows=[
    {id:"R-17",title:"R-17 · 防护手套",qty:12,status:{stage:1,label:"待复核"},fields:[["申请人","周林"],["申请数量","12 双"]]},
    {id:"R-18",title:"R-18 · 防护镜",qty:6,status:{stage:0,label:"需核对"},fields:[["申请人","许辰"],["申请数量","6 副"]]}
  ];
  switch (id) {
    case "ui-document": return {...write,label:"领用申请",submitLabel:"提交申请",
      fields:[{name:"site",label:"领用点",choices:["东区","西区"],required:true},
        {name:"owner",label:"申请人",required:true}],
      header:{site:"东区",owner:"周林"},
      columns:[{name:"item",label:"物品",required:true,choices:({header})=>header.site==="东区"?["防护手套","防护镜"]:["安全帽"]},
        {name:"qty",type:"quantity",label:"数量",min:1,required:true}],
      rows:[{id:"L-3",item:"防护手套",qty:12}],
      summary:({rows})=>"申请数量合计 "+rows.reduce((n,row)=>n+(row.qty||0),0),
      validate:({rows})=>new Set(rows.map(r=>r.item)).size!==rows.length?"请合并相同物品":""};
    case "ui-master-detail": return {label:"核对申请",rows,columns:[
      {key:"title",label:"申请",sortable:true},{key:"qty",label:"数量",sortable:true},{key:"status",label:"进度",kind:"status"}]};
    case "ui-work-queue": return {...write,label:"复核领用申请",rows,
      actions:[{action:"confirm",label:"确认领用",authorized:true,batch:true,primary:true},
        {action:"return",label:"退回",authorized:true}]};
    case "ui-allocation": return {...write,label:"按规格拣配",submitLabel:"提交实发数量",allowPartial:true,
      rows:[{id:"L-3",title:"防护手套",unit:"双",dimensions:[
        {name:"M",label:"中号",requiredQty:8,availableQty:6},
        {name:"L",label:"大号",requiredQty:4,availableQty:9}]}]};
    case "ui-trace": return {label:"追溯领用记录",rows:[
      {...rows[0],related:[{label:"查看出库单 O-5",value:"O-5"}],
        events:[{id:"e-3",time:"09:15",title:"发起申请",description:"周林"}]},
      {id:"O-5",title:"O-5 · 出库单",fields:[["实发","10 双"]],events:[{id:"e-5",time:"10:18",title:"仓库登记"}]}]};
    default: throw RangeError("未知流程 "+id);
  }
}

function links(ctx,parent,row,data,navigate) {
  const related=typeof navigate==="function" ? (data.related||[]).filter(t=>visible(t)&&
    (!ctx.props.adapter?.canOpen || canOpen(ctx,t,row))) : [];
  if (!related.length) return;
  const slot=add(parent,"div","wf-links");
  ctx.embed(slot,"ui-actions","related",{
    readOnly:true,label:data.relatedLabel||"关联记录",
    actions:related.map(link=>({...link,action:"related",readOnly:true})),
    onEvent(type,{value}) {
      const link=related.find(r=>!r.disabled && String(r.value)===value);
      if (ctx.active() && type==="navigate" && link && canOpen(ctx,link,row)) navigate(link.value,row,link);
    }
  });
}
function detail(ctx,parent,row,navigate=ctx.props.onNavigate) {
  const {props,embed}=ctx, data=props.detail?.(row)??row;
  const panel=area(parent,"detail","wf-panel wf-stack");
  if (props.sourceId!=null) {
    panel.dataset.oSelectedId=row.id;
    if (String(row.id)!==String(props.sourceId)) {
      const reason=find(ctx.rows,props.sourceId)?"已切换关联记录":"来源记录已不在当前范围";
      add(panel,"div","wf-muted",reason+"，当前查看 "+labelOf(row)).setAttribute("role","status");
    }
  }
  embed(panel,"ui-detail","detail",{
    value:row.id,title:data.title??labelOf(row),titleStatus:statusOf(data.titleStatus??data.status),
    item:Object.hasOwn(data,"item")?itemOf(data):itemOf(row),
    fields:data.fields,note:data.note??data.description,matrix:data.matrix,
    matrices:data.matrices,history:data.history,historyLabel:data.historyLabel,
    embedded:true,hideClose:true,readOnly:true
  });
  const footer=area(panel,"footer","wf-footer wf-block");
  links(ctx,footer,row,data,navigate);
  return panel;
}

function masterDetail(ctx) {
  const {props,body,rows,paint,embed,emit}=ctx;
  const columns=props.columns?.length ? props.columns : [{label:"记录",key:"id",text:labelOf}];
  const size=props.pageSize===0?Infinity:Number.isInteger(props.pageSize)&&props.pageSize>0?props.pageSize:10;
  const value=(col,row)=>col.text ? col.text(row) : row[col.key];
  let selected=find(rows,props.selectedId)??rows[0], query=props.search===false?"":String(props.query??"");
  let sort=props.sort&&columns.some(c=>c.key===props.sort.key&&c.sortable)?{...props.sort}:null;
  let page=Math.max(0,Math.floor(filtered().indexOf(selected)/size));
  function filtered() {
    const q=query.trim().toLowerCase();
    const list=rows.filter(row=>!q || columns.some(c=>{
      const v=value(c,row);
      return String(v?.label??v??"").toLowerCase().includes(q);
    }));
    if (sort) {
      const c=columns.find(c=>c.key===sort.key);
      list.sort((a,b)=>{
        const x=value(c,a),y=value(c,b);
        const delta=typeof x==="number"&&typeof y==="number" ? x-y :
          String(x?.label??x??"").localeCompare(String(y?.label??y??""),undefined,{numeric:true});
        return sort.direction==="desc" ? -delta : delta;
      });
    }
    return list;
  }
  function render() {
    const top=add(body,"div","wf-bar");
    const search=add(top,"input","wf-search");
    search.type="search";
    search.placeholder=props.searchLabel||"筛选当前记录";
    search.setAttribute("aria-label",search.placeholder);
    search.value=query;
    search.oninput=e=>{
      if (e.isComposing) return;
      query=search.value;
      const caret=search.selectionStart;
      page=0;
      paint();
      const input=body.querySelector(".wf-search");
      input.focus();
      input.setSelectionRange(caret,caret);
    };
    if (props.search===false) search.remove();
    const list=filtered(), entries=Number.isFinite(size)?list.slice(page*size,(page+1)*size):list;
    if (!entries.includes(selected)) selected=entries[0];
    if (props.showCount!==false) add(top,"span","wf-muted","共 "+list.length+" 条");
    else if (!top.childElementCount) top.remove();
    if (!entries.length) return empty(body,query?"没有匹配的记录":props.empty);
    const split=add(body,"div","wf-split");
    const master=area(split,"list");
    const gallery=props.masterView==="gallery";
    // The same filter, selection, page, permissions and return path are used
    // for both representations. Row mutations stay in the current inspector.
    const table=embed(master,"ui-table","table",{
      label:props.label||"核对记录",sort,mobileLabels:true,
      ...(gallery?{view:"gallery",galleryLayout:"balanced",rowAction:"open",
        rows:entries.map(row=>({id:row.id,title:itemOf(row)?.name??labelOf(row),
          description:row.subtitle??itemOf(row)?.description,status:row.status,
          pictureHTML:()=>imageOf(row),disabled:row.disabled||row.busy}))}:{rows:entries}),
      columns:columns.map((column,i)=>{
        const {key,label,kind,text,sortable,currency,unit,format}=column;
        const base={key,label,kind:["status","amount"].includes(kind)?kind:undefined,text,sortable,currency,unit,format};
        if (i===0) {
          base.action="open";
          base.renderHTML=(row,index,{esc})=>{
            const v=value(column,row);
            const name=(row===selected?"✓ ":"")+esc(v?.label??v?.name??v??row.id);
            const media=imageOf(row), subtitle=row.subtitle;
            if(!media&&subtitle==null)return name;
            const caption=subtitle==null?"":"<small>"+esc(subtitle)+"</small>";
            return '<span class="orbit-entity">'+(media?'<span class="wf-photo">'+media+'</span>':'')+"<span>"+name+caption+"</span></span>";
          };
        }
        return base;
      }),
      onEvent(type,d) {
        if (!ctx.active()) return;
        if (type==="request" && d.action==="sort") {
          const col=columns.find(c=>String(c.key)===d.value && c.sortable);
          if (!col) return;
          sort={key:col.key,direction:sort?.key===col.key&&sort.direction==="asc"?"desc":"asc"};
          page=Math.floor(filtered().indexOf(selected)/size);
          paint();
          [...body.querySelectorAll("th button")].find(b=>b.dataset.value===d.value)?.focus();
        } else if (type==="select") {
          selected=find(entries,d.id);
          paint();
          const back=body.querySelector(".wf-back");
          if(back?.offsetWidth) {
            back.focus({preventScroll:true});
            back.scrollIntoView({block:"start"});
          } else body.querySelector('[aria-current="true"]')?.focus();
          emit("select",{id:selected.id});
        }
      }
    });
    for (const b of table.root.querySelectorAll('[data-shop="open"]')) {
      if (b.dataset.value===String(selected.id)) {
        b.setAttribute("aria-current","true");
      }
    }
    paging(master,page,size,list.length,target=>{page=target;paint();emit("select",{id:selected.id});});
    const aside=add(split,"div","wf-stack");
    button(aside,props.backLabel||"返回当前行",()=>{
      const selectedButton=master.querySelector('[aria-current=true]');
      selectedButton?.focus({preventScroll:true});
      selectedButton?.scrollIntoView({block:"center"});
    },"wf-back");
    detail(ctx,aside,selected);
  }
  return {render,state:()=>({selectedId:selected?.id,query,sort:sort&&{...sort},page:page+1})};
}

function trace(ctx) {
  const {rows,props,body,embed,emit,paint}=ctx;
  let current=find(rows,props.selectedId)??rows[0];
  const history=[];
  const external=target=>target?.external===true && target.authorized===true && canOpen(ctx,target,current) &&
    !target.disabled && typeof props.onExternal==="function" && !!target.label &&
    (Number.isFinite(target.value) || typeof target.value==="string" && !!target.value.trim());
  function open(target,event) {
    if (ctx.active() && external(target)) props.onExternal(target.value,current,{event});
  }
  function navigate(id,back=false) {
    const target=find(rows,id);
    if (!target || target===current) return;
    if (!back) history.push(current);
    current=target;
    paint();
    body.querySelector("[data-wf-detail]").focus();
    emit("select",{id:current.id,back});
    props.onNavigate?.(current.id,current,{back});
  }
  function render() {
    if (!current) return empty(body,props.empty);
    if (history.length) {
      const back=button(add(body,"div","wf-buttons"),"返回 "+labelOf(history.at(-1)),()=>navigate(history.pop().id,true));
      back.dataset.wfBack="";
    }
    const data=props.detail?.(current)??current;
    const related=(data.related??[]).filter(l=>l.external?external(l):
      visible(l)&&find(rows,l.value)&&String(l.value)!==String(current.id));
    const local={...ctx,props:{...props,detail:()=>({...data,related})}};
    detail(local,body,current,(id,row,target)=>target.external?open(target):navigate(id)).tabIndex=-1;
    const events=data.events??current.events;
    if (events) {
      const panel=area(body,"history","wf-stack wf-block");
      if (props.sourceId!=null) panel.dataset.oSelectedId=current.id;
      add(panel,"h3","wf-subtitle",props.historyLabel||"办理记录");
      const eventKey=props.adapter?.eventKey;
      const sequence=events.filter(visible).map(e=>eventKey?{...e,id:eventKey(e,current)}:e);
      if (props.adapter) keyed(sequence);
      if (props.adapter && sequence.some(e=>e.time==null||!String(e.time).trim()))
        throw TypeError("追溯需要事件时间");
      embed(panel,"ui-table","history",{view:"timeline",readOnly:true,
        rows:sequence.map(({id,title,time,description,status,fields,target})=>({id,title,time,description,status,fields,
          actions:external(target)?[{action:"target",value:id,label:target.label,readOnly:true}]:[]})),
        empty:"暂无办理记录",onEvent(type,d){
          if(type!=="navigate"||d.action!=="target")return;
          const event=find(sequence,d.value);
          if(event)open(event.target,event);
        }});
    }
  }
  return {render,state:()=>({...(props.sourceId!=null?{sourceId:props.sourceId}:{}),selectedId:current?.id,history:history.map(r=>r.id)})};
}

function workQueue(ctx) {
  const {props,body,write,embed,paint,emit,submit,message}=ctx;
  // The queue owns its pending set. Never page through completed history
  // before resolving eligibility. Only this local array shrinks on receipt.
  const rows=ctx.rows.filter(row=>props.isPending?props.isPending(row):row.pending!==false);
  const size=Number.isInteger(props.pageSize)&&props.pageSize>0?props.pageSize:Math.max(1,rows.length);
  const checked=new Set();
  let current=find(rows,props.selectedId)??rows[0], confirm=null;
  const pageIndex=()=>Math.max(0,Math.floor(rows.indexOf(current)/size));
  const allowed=r=>write&&editable(r) ?
    keyed((r.actions??props.actions??[]).filter(a=>editable(a)&&a.authorized===true&&a.label),"action") : [];
  const common=items=>allowed(items[0]).filter(a=>items.every(r=>
    allowed(r).some(b=>b.action===a.action&&b.batch&&b.label===a.label)));
  function run(action,items) {
    if (!ctx.active() || !items.length || !items.every(r=>rows.includes(r)&&allowed(r).some(a=>a.action===action.action))) return;
    const ids=items.map(r=>r.id);
    return submit({action:action.action,ids},receipt=>{
      const done=receipt.completedIds??ids;
      if (!Array.isArray(done)||!done.length||new Set(done).size!==done.length||!done.every(id=>ids.includes(id)))
        throw Error("回执中的记录与提交范围不符");
      const next=rows.slice(rows.indexOf(current)+1).find(row=>!done.includes(row.id));
      for (const id of done) {
        const row=find(rows,id);
        checked.delete(row);
        rows.splice(rows.indexOf(row),1);
      }
      if (!rows.includes(current)) current=next??rows.at(-1);
      confirm=null;
      paint();
    });
  }
  function actions(parent,items,batch=false) {
    const choices=batch ? common(items) : allowed(items[0]);
    if (!choices.length) {
      if (batch) add(parent,"span","wf-muted","所选记录没有可共同执行的操作");
      return;
    }
    embed(parent,"ui-actions",batch?"batch":"actions",{
      actions:choices.map(a=>({...a,label:(batch?"批量":"")+a.label})),
      onEvent(type,d) {
        const action=choices.find(a=>String(a.action)===d.action);
        if (type!=="request" || !ctx.active() || !action) return;
        if (!batch && !action.confirm) return run(action,items);
        confirm={action,items};
        paint();
        body.querySelector("[data-wf-cancel]")?.focus();
      }
    });
  }
  function render() {
    if (!rows.length) return empty(body,props.empty||"暂无待办");
    const page=pageIndex(), entries=rows.slice(page*size,(page+1)*size);
    const split=add(body,"div","wf-split wf-queue"), rail=add(split,"div","wf-stack");
    const list=area(rail,"list","wf-stack wf-list");
    add(list,"h3","wf-subtitle","待办 "+rows.length);
    for (const row of entries) {
      const entry=add(list,"div","wf-task");
      if (allowed(row).some(a=>a.batch)) {
        const check=add(entry,"input","wf-check");
        check.type="checkbox";
        check.setAttribute("aria-label","选择 "+labelOf(row));
        check.checked=checked.has(row);
        check.onchange=()=>{
          if (check.checked) checked.add(row);
          else checked.delete(row);
          confirm=null;
          message();
          const position=list.scrollTop;
          paint();
          body.querySelector("[data-wf-list]").scrollTop=position;
          body.querySelectorAll(".wf-check")[[...list.querySelectorAll(".wf-check")].indexOf(check)]?.focus({preventScroll:true});
        };
      }
      const open=button(entry,null,()=>{
        current=row;
        confirm=null;
        message();
        const position=list.scrollTop;
        paint();
        body.querySelector("[data-wf-list]").scrollTop=position;
        body.querySelector('[aria-current=true]')?.focus({preventScroll:true});
        emit("select",{id:row.id});
      },"wf-choice");
      thumbnail(open,row);
      const identity=add(open,"span","wf-identity");
      add(identity,"b",null,row.queueTitle??labelOf(row));
      if (row.subtitle!=null) add(identity,"small",null,row.subtitle);
      if (row.status) add(identity,"small",null,statusOf(row.status).label);
      open.setAttribute("aria-current",String(current===row));
    }
    paging(rail,page,size,rows.length,target=>{
      if (!ctx.active()) return;
      current=rows[target*size];
      confirm=null;
      message();
      paint();
      emit("select",{id:current.id});
    });
    const aside=add(split,"div","wf-stack");
    if (confirm) {
      const {action,items}=confirm, panel=area(aside,"batch","wf-stack wf-inset");
      add(panel,"strong",null,"确认"+action.label+" "+items.length+" 条记录？");
      add(panel,"span",null,items.map(labelOf).join("、"));
      const buttons=add(panel,"div","wf-buttons");
      button(buttons,"取消",()=>{confirm=null;paint();body.querySelector('[aria-current=true]')?.focus();}).dataset.wfCancel="";
      const approve=button(buttons,action.label,()=>{
        if (body.contains(approve) && confirm?.items===items && confirm.action===action) run(action,items);
      },"wf-main");
      approve.dataset.wfConfirm="";
    } else if (checked.size) {
      const batch=area(aside,"batch","wf-stack wf-inset");
      add(batch,"strong",null,"已选择 "+checked.size+" 条");
      actions(batch,[...checked],true);
    }
    const panel=detail(ctx,aside,current);
    if (!confirm&&!checked.size) actions(panel.querySelector("[data-wf-footer]"),[current]);
  }
  return {render,state:()=>({selectedId:current?.id,checkedIds:[...checked].map(r=>r.id),ids:rows.map(r=>r.id),
    page:rows.length?pageIndex()+1:0,total:rows.length})};
}

// Native controls stay in one form. Preserve drafts across structural edits,
// never use a row's current display index as its business key.
// A form outside a shadow tree cannot see its controls. Append successful
// controls to the native FormData event instead of maintaining a second draft
// in hidden inputs. The host owns any extra values, e.g. warehouse and CSRF.
const formOwners=new WeakMap();
function connectForm(ctx,inner,outer,adapter) {
  if (!outer) {
    if(adapter.externalActions)throw TypeError("外部操作需要提供 adapter.form");
    return data=>data;
  }
  const view=inner.ownerDocument.defaultView;
  if (!(outer instanceof view.HTMLFormElement) || !outer.contains(inner.getRootNode().host))
    throw TypeError("adapter.form 必须是流程容器所在的表单");
  if (formOwners.has(outer)) throw TypeError("同一表单只能接入一个完整编辑流程");
  const names=new Set([...inner.elements].map(x=>x.name).filter(Boolean));
  const collision=()=>[...outer.elements].some(el=>names.has(el.name));
  if (collision()) throw TypeError("表单控件与原单字段重名");
  const controller=new view.AbortController(),{signal}=controller;
  formOwners.set(outer,inner);
  ctx.dispose(()=>{controller.abort();formOwners.delete(outer);});
  let converted;
  outer.addEventListener("formdata",e=>{
    if(!outer.contains(inner.getRootNode().host)) return;
    for (const [name,value] of converted??new view.FormData(inner)) e.formData.append(name,value);
  },{signal});
  outer.addEventListener("submit",e=>{
    if(e.defaultPrevented)return;
    e.preventDefault();
    if (ctx.active()&&ctx.write) inner.requestSubmit();
  },{signal});
  outer.addEventListener("reset",e=>queueMicrotask(()=>{
    if(!e.defaultPrevented&&!signal.aborted&&ctx.active()) inner.reset();
  }),{signal});
  return data=>{
    if(collision()) throw TypeError("表单控件与原单字段重名");
    converted=data;
    try{return new view.FormData(outer);}
    finally{converted=undefined;}
  };
}

function editor(ctx,snapshot,build) {
  const {body,props,write,bindBusinessForm,submit,message,emit,dispose}=ctx;
  const adapter=props.adapter??{}, outer=adapter.form;
  let baseline,accepted;
  function fingerprint(draft) {
    if (!outer) return stamp(draft);
    const raw=new outer.ownerDocument.defaultView.FormData(outer);
    return stamp([draft,[...raw].map(([k,v])=>[k,typeof v==="string"?v:[v.name,v.size,v.type,v.lastModified]])]);
  }
  function render() {
    const form=add(body,"form","wf-stack");
    const {sync,validate,canSubmit=true,convert}=build(form);
    const collect=connectForm(ctx,form,outer,adapter);
    const footer=add(form,"div","wf-bar wf-block");
    const summary=add(footer,"output","wf-muted");
    const buttons=add(footer,"div","wf-buttons");
    if (props.onCancel&&!adapter.externalActions) button(buttons,props.cancelLabel||"取消",()=>{
      if (ctx.active()) props.onCancel(snapshot());
    }).dataset.wfCancel="";
    const send=write&&canSubmit ? button(buttons,props.submitLabel||"提交",null,"wf-main") : null;
    if (send) {
      send.type="submit";
      send.hidden=!!adapter.externalActions;
    }
    buttons.hidden=!!adapter.externalActions;
    const binding=bindBusinessForm(form,{
      ownerForm:outer,
      onInput(data,{event}) {
        sync(data);
        const draft=snapshot();
        const current=fingerprint(draft);
        baseline??=current;
        if (send) send.disabled=accepted===current;
        summary.value=props.summary?.(draft)??(draft.dimensions?"共 "+draft.dimensions.length+" 项":"明细 "+draft.rows.length+" 行");
        footer.hidden=!summary.value&&(buttons.hidden||!buttons.childElementCount);
        if (event?.type==="input") {message();emit("change",draft);}
      },
      async onSubmit(data) {
        if (!send || send.disabled || !ctx.active()) return false;
        if (outer && !outer.reportValidity()) return false;
        const draft=snapshot(), raw=fingerprint(draft);
        const error=validate?.(draft)||props.validate?.(draft);
        if (error) {message(error,true);return false;}
        const payload=convert ? convert(draft,data) : draft;
        return submit(payload,()=>{
          accepted=baseline=raw;
          send.disabled=true;
        },{formData:collect(data),form:outer||form});
      },
      onError:error=>message(error.message,true)
    });
    dispose(binding.destroy);
    if(outer) {
      const refresh=e=>{
        if(e.target!==form.getRootNode().host && ctx.active()) binding.refresh(e);
      };
      outer.addEventListener("input",refresh);
      dispose(()=>outer.removeEventListener("input",refresh));
    }
    form.addEventListener("invalid",()=>message("请检查标记的必填项和数值范围",true),true);
  }
  return {render,state:()=>({...snapshot(),dirty:fingerprint(snapshot())!==baseline})};
}

function documentEditor(ctx) {
  const {props,write,paint,embed,message,emit}=ctx;
  const adapter=props.adapter??{};
  const fields=keyed((props.fields??[]).filter(visible),"name"), columns=keyed((props.columns??[]).filter(visible),"name");
  const matrix=props.matrix && visible(props.matrix)?props.matrix:null;
  const dimensions=matrix?copyRows(keyed((matrix.dimensions||[]).filter(visible),"name")):[];
  if (!columns.length && (!dimensions.length || ctx.rows.length) || columns.some(c=>c.name==="id"))
    throw TypeError("明细需要 columns，id 是保留行键。单款单据请提供 matrix.dimensions");
  if (matrix && !dimensions.length) throw TypeError("请提供可见的 matrix.dimensions");
  if(adapter.flat) {
    if(columns.length)throw TypeError("多行明细请保留带行键的原始结构");
    const names=[...fields.flatMap(f=>f.type==="date-range"?[f.name,f.endName]:[f.name]),...dimensions.map(d=>d.name)];
    if(new Set(names.map(String)).size!==names.length)throw TypeError("表头与分码字段重名");
  }
  const minRows=props.minRows??(columns.length?1:0);
  const header={...props.header}, rows=copyRows(ctx.rows);
  const used=new Set(rows.map(r=>String(r.id)));
  const pick=(row,defs)=>Object.fromEntries(defs.flatMap(({name,endName,type})=>
    type==="date-range"&&endName ? [[name,row[name]],[endName,row[endName]]]:[[name,row[name]]]));
  const snapshot=()=>({header:pick(header,fields),rows:rows.map(r=>({id:r.id,...pick(r,columns)})),
    ...(matrix?{dimensions:dimensions.map(({name,value})=>({name,value}))}:{})});
  let serial=0;
  function change(focus) {
    message();
    paint();
    focus()?.focus();
    emit("change",snapshot());
  }
  return editor(ctx,snapshot,form=>{
    const controls=[];
    function field(parent,definition,target,key,prefix) {
      const {name,choices,label=name}=definition;
      const entry=add(parent,"div",definition.fullWidth?"wf-control wf-wide":"wf-control");
      const disabled=!write||!editable(definition)||(target!==header&&!editable(target));
      const fieldName=adapter.flat?name:prefix+"."+name;
      const args={enhanced:props.enhanced!==false,...definition,name:fieldName,label,disabled,value:target[name]??definition.value??""};
      if (definition.type==="date-range") {
        if (!definition.endName || definition.endName===name || definition.endName==="id" ||
            (target===header?fields:columns).some(f=>f.name===definition.endName||f!==definition&&f.endName===definition.endName))
          throw TypeError("日期区间需要独立的结束字段 endName");
        args.endName=adapter.flat?definition.endName:prefix+"."+definition.endName;
        args.endValue=target[definition.endName]??definition.endValue??"";
      }
      const context=()=>({header,row:target===header?null:target,rows});
      const options=()=>[...(definition.multiple?[]:[{value:"",label:definition.placeholder||"请选择"}]),...(typeof choices==="function"?choices(context()):choices)
        .map(choice=>typeof choice==="object"?choice:{value:choice,label:choice}).filter(visible)];
      if (choices) {
        add(entry,"span",null,label);
        args.choices=options();
      }
      const part=embed(entry,choices?"ui-select":"ui-field",key,args);
      controls.push({definition,part,target,fieldName,options,previous:stamp(args.choices)});
    }
    if (fields.length) {
      const head=area(form,"header","wf-grid");
      for (const f of fields) field(head,f,header,"header."+f.name,"header");
    }
    const lines=area(form,"lines","wf-stack wf-lines");
    let inputs=[];
    if (matrix) {
      const canEdit=write&&editable(matrix)&&dimensions.some(editable);
      const part=embed(lines,"ui-matrix","matrix",{enhanced:props.enhanced!==false,...matrix,editable:canEdit,required:matrix.required??true,
        dimensions:dimensions.map((d,index)=>({...d,label:d.label??d.name,name:adapter.flat?d.name:"matrix."+index,disabled:!editable(d)}))});
      if (canEdit) inputs=[...part.root.querySelectorAll(".orbit-matrix input[data-kind]")];
    }
    rows.forEach((row,index)=>{
      const line=area(lines,"line","wf-stack wf-block");
      const top=add(line,"div","wf-bar");
      add(top,"h3","wf-subtitle","明细 "+(index+1));
      if (write&&editable(row)) {
        const remove=button(top,"移除",()=>{
          if (!ctx.active()) return;
          rows.splice(index,1);
          change(()=>ctx.body.querySelectorAll("[data-wf-remove]")[Math.min(index,rows.length-1)]||ctx.body.querySelector("[data-wf-add]"));
        });
        remove.dataset.wfRemove="";
        remove.setAttribute("aria-label","移除明细 "+(index+1));
      }
      const grid=add(line,"div","wf-grid");
      for (const c of columns) field(grid,c,row,"line."+c.name,"line."+index);
    });
    if (columns.length&&!rows.length) empty(lines,props.empty||"暂无明细");
    if (write&&columns.length) {
      button(add(form,"div","wf-buttons"),props.addLabel||"添加明细",()=>{
        if (!ctx.active()) return;
        let id;
        do {id="new-"+(++serial);} while (used.has(id));
        const row={id,...props.createRow?.(snapshot())};
        keyed([row]);
        if (used.has(String(row.id))) return message("明细键已使用，请重新分配",true);
        used.add(String(row.id));
        rows.push(row);
        change(()=>ctx.body.querySelector("[data-wf-line]:last-child .wf-grid :is(input,select):enabled"));
      }).dataset.wfAdd="";
    }
    function read(c) {
      const input=c.part.root.querySelector("input[data-kind],select");
      c.target[c.definition.name]=input.multiple&&input.selectedOptions ? [...input.selectedOptions].map(o=>o.value)
        :input.type==="number" ? (input.value===""?null:input.valueAsNumber) : input.value;
      if(c.definition.type==="date-range")
        c.target[c.definition.endName]=c.part.root.querySelectorAll("input[data-kind]")[1].value;
    }
    function sync() {
      controls.forEach(read);
      inputs.forEach((input,index)=>{dimensions[index].value=input.value===""?null:input.valueAsNumber;});
      for (const c of controls.filter(c=>typeof c.definition.choices==="function")) {
        const choices=c.options(), next=stamp(choices);
        if (c.previous!==next) {
          const value=c.target[c.definition.name];
          const valid=v=>choices.some(o=>!o.disabled&&String(o.value)===v);
          c.part.update({choices,value:Array.isArray(value)?value.filter(valid):valid(value)?value:""});
          c.previous=next;
          read(c);
        }
      }
    }
    function convert(draft,data) {
      for (const c of controls) {
        const {name,type,submitUnit}=c.definition;
        if (type!=="money" || submitUnit!=="cents" || !data.has(c.fieldName) || data.get(c.fieldName)==="") continue;
        const record=c.target===header?draft.header:find(draft.rows,c.target.id);
        record[name]=Number(data.get(c.fieldName));
      }
      return draft;
    }
    return {sync,convert,validate:()=>rows.length<minRows?"请补充明细，至少 "+minRows+" 行":""};
  });
}

function allocation(ctx) {
  const {props,rows,write,embed}=ctx;
  const lines=rows.map(r=>{
    if (!r.dimensions?.length) throw TypeError("请提供规格 dimensions");
    const dimensions=keyed(r.dimensions.filter(visible),"name").map(d=>{
      const units=[d.unit,r.unit,d.requiredUnit,d.availableUnit].filter(v=>v!=null);
      if (new Set(units).size>1 || units.some(u=>!String(u).trim()))
        throw TypeError("同一规格的需求和可用量需要相同单位");
      if(d.requiredAt!=null && d.availableAt!=null && d.requiredAt!==d.availableAt)
        throw TypeError("同一规格请提供同一库存时点");
      if (![d.requiredQty,d.availableQty].every(n=>Number.isFinite(n)&&n>=0))
        throw TypeError("需要非负的 requiredQty 和 availableQty");
      const max=Math.min(d.requiredQty,d.availableQty);
      const step=d.step??r.step??1;
      if (!Number.isFinite(step)||step<=0) throw TypeError("步长 step 必须大于零");
      const fill=Number((Math.floor(Number((max/step).toPrecision(12)))*step).toPrecision(12));
      return {...d,max,step,fill,value:d.value??0};
    });
    return {...r,dimensions};
  }).filter(row=>row.dimensions.length);
  const snapshot=()=>({rows:lines.filter(r=>!write||editable(r)&&r.dimensions.some(editable)).map(r=>({id:r.id,
    dimensions:r.dimensions.filter(d=>!write||editable(d)).map(({name,value,requiredQty,availableQty})=>
      write?{name,value}:{name,requiredQty,availableQty})}))});
  return editor(ctx,snapshot,form=>{
    const controls=[];
    if (!lines.length) empty(form,props.empty||(write?"暂无分配需求":"暂无核对记录"));
    for (const [index,row] of lines.entries()) {
      const line=area(form,"line","wf-stack wf-block");
      const bar=add(line,"div","wf-bar");
      const identity=add(bar,"div","wf-check-row");
      thumbnail(identity,row);
      const subject=add(identity,"div");
      add(subject,"h3","wf-subtitle",labelOf(row));
      if(row.subtitle!=null)add(subject,"small","wf-muted",row.subtitle);
      links(ctx,bar,row,row,props.onNavigate);
      const canEdit=write&&editable(row)&&row.dimensions.some(editable);
      const {dimensions,unit}=row;
      if (canEdit) button(bar,"按可用量填入",()=>{
        if (!ctx.active()) return;
        const fields=controls.filter(c=>c.row===row);
        for (const {input,dim} of fields) if (!input.disabled) input.value=dim.fill;
        fields[0].input.dispatchEvent(new form.ownerDocument.defaultView.Event("input",{bubbles:true}));
      }).dataset.wfFill="";
      embed(line,"ui-matrix","needs",{label:"需求与可用量",dimensions,unit,compare:true});
      if (!canEdit) continue;
      const item=embed(line,"ui-matrix","actual",{label:props.actualLabel||"本次分配",editable:true,enhanced:props.enhanced!==false,
        required:true,dimensions:dimensions.map((d,i)=>({name:"pick."+index+"."+i,label:(d.label??d.name)+(unit?"（"+unit+"）":""),
          disabled:!editable(d),min:0,max:d.max,step:d.step,value:d.value}))});
      if (canEdit) item.root.querySelectorAll("input").forEach((input,i)=>controls.push({row,dim:dimensions[i],input}));
    }
    return {
      canSubmit:controls.some(c=>!c.input.disabled),
      sync(){ for (const {input,dim} of controls) dim.value=input.value===""?null:input.valueAsNumber; },
      validate() {
        if (!controls.some(c=>!c.input.disabled&&c.dim.value>0)) return "请填写本次分配数量";
        if (!props.allowPartial&&controls.some(c=>!c.input.disabled&&c.dim.value!==c.dim.requiredQty))
          return "本次需要足额分配，请检查各规格的需求与库存";
      }
    };
  });
}
return {createWorkflows,workflowExample};})();
const kit=createLibrary(OrbitUI.catalog.filter(c=>c.group==='business'),{business,workflowPack});
return id=>host=>kit.mount(id,host,workflowPack.workflowExample(id));})();})();
// Original vector product illustrations. Reuse the same symbols in the list and drawer.
function artwork() {
  const gradient = (id, stops, axis = 'x2="1" y2=".35"') =>
    '<linearGradient id="' +
    id +
    '" ' +
    axis +
    ">" +
    stops
      .map((c, i) => '<stop offset="' + i / (stops.length - 1) + '" stop-color="#' + c + '"/>')
      .join("") +
    "</linearGradient>";
  const base = (id, bg, art) =>
    '<symbol id="item' +
    id +
    '" viewBox="0 0 100 100"><rect width="100" height="100" fill="#' +
    bg +
    '"/><ellipse cx="52" cy="83" rx="30" ry="5" fill="#110414" opacity=".2" filter="url(#soft)"/>' +
    art +
    "</symbol>";
  return `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
    <filter id="soft" x="-50%" y="-150%" width="200%" height="400%"><feGaussianBlur stdDeviation="3"/></filter>
    ${gradient("coal", ["080808", "474745", "232321", "0a0909", "181716"])}
    ${gradient("steel", ["787a80", "e9e8e2", "8e9191", "31322f", "777777"])}
    ${gradient("ruby", ["ffb655", "ff692a", "ff5500", "a9380e"], 'x2=".1" y2="1"')}
    ${gradient("lilac", ["fcf7ff", "e3daff", "ad96ec", "6e55ac"], 'x2=".2" y2="1"')}
    ${gradient("pearl", ["f4f1e3", "fffdee", "ded9c6"])}
    ${gradient("ocean", ["93deee", "4193b9", "317490", "1b4763"], 'x2=".2" y2="1"')}
    <pattern id="mesh" patternUnits="userSpaceOnUse" width="4" height="4"><circle cx="1" cy="1" r=".8" fill="#2c0900"/><circle cx="3" cy="3" r=".8" fill="#2c0900"/></pattern>
    <g id="pad">
      <rect x="-13" y="-17" width="19" height="37" rx="9.5" fill="url(#coal)" stroke="#050506" stroke-width=".9"/>
      <ellipse cy="1" rx="10" ry="18" fill="#0a0909" stroke="#686866" stroke-width=".7"/>
      <ellipse cx="3" rx="9" ry="16" fill="url(#coal)"/><ellipse cx="6" rx="6.6" ry="12.7" fill="#171716" stroke="#393936"/>
      <path d="M-1 -22v12q0 5 6 8" stroke="#777671" stroke-width="2.5" fill="none"/>
    </g>
    ${base(
      0,
      "e0decf",
      `<g transform="rotate(-21 50 50)">
      <path d="M22 56C5 -1 93 -9 79 58" stroke="#121212" stroke-width="9" fill="none"/>
      <path d="M22 56C6 0 93 -9 79 58" stroke="url(#steel)" stroke-width="3.5" fill="none"/>
      <path d="M20 39C24 10 68 4 78 33" stroke="url(#coal)" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M21 34Q27 15 47 14" fill="none" stroke="#686868" stroke-width=".8"/>
      <use href="#pad" transform="translate(28 65) rotate(-15) scale(-1 1)"/>
      <use href="#pad" transform="translate(71 65) rotate(19) scale(1.3 1.12)"/>
    </g>`,
    )}
    ${base(
      1,
      "ffcfaf",
      `<g transform="rotate(-13 50 50)">
      <path d="M66 29q19 -32 20 -5q0 11 -14 17" fill="none" stroke="#412410" stroke-width="4"/>
      <rect x="12" y="25" width="77" height="49" rx="13" fill="#b43108"/>
      <rect x="12" y="23" width="75" height="46" rx="12" fill="url(#ruby)"/>
      <rect x="12" y="32" width="72" height="41" rx="11" fill="url(#ruby)"/>
      <rect x="14" y="34" width="68" height="37" rx="10" fill="url(#mesh)"/>
      <rect x="39" y="48" width="18" height="9" rx="2" fill="#2a211a"/><path d="M42 52h12M44 54h8" fill="none" stroke="#fff2eb" stroke-width="1"/>
      <path d="M32 26h7m5 0h7m6 0h7" stroke="#8e2c04" stroke-width="2.6" stroke-linecap="round"/>
    </g>`,
    )}
    <g id="bud">
      <rect x="-5" y="-4" width="10" height="25" rx="5" fill="url(#lilac)" stroke="#725ba9" stroke-width=".5"/>
      <ellipse cx="-9" cy="-3" rx="7" ry="6" fill="#8064bb"/><circle cx="-4" cy="-5" r="10" fill="url(#lilac)"/>
      <circle cx="-1" cy="-5" r="6" fill="url(#lilac)" stroke="#aa92da"/><circle cy="-6" r="1.8" fill="#322c4c"/>
    </g>
    ${base(
      2,
      "d8d1f3",
      `<g transform="rotate(12 50 50)">
      <rect x="18" y="31" width="64" height="51" rx="21" fill="url(#lilac)" stroke="#9882c2"/>
      <rect x="21" y="34" width="58" height="33" rx="17" fill="#675693"/>
      <rect x="16" y="45" width="68" height="39" rx="17" fill="url(#lilac)"/>
      <path d="M17 55q34 7 66 0" stroke="#7e68b9" fill="none"/><circle cx="50" cy="65" r="1.5" fill="#fffbd6"/>
      <use href="#bud" transform="translate(35 30) rotate(26)"/><use href="#bud" transform="translate(62 25) rotate(-23) scale(-1 1)"/>
    </g>`,
    )}
    ${base(
      3,
      "e5d4af",
      `<g transform="rotate(-12 50 50) skewX(2)">
      <rect x="9" y="20" width="78" height="66" rx="5" fill="#93785b"/>
      <rect x="9" y="16" width="78" height="65" rx="5" fill="url(#pearl)"/>
      <circle cx="41" cy="47" r="28" fill="url(#coal)" stroke="#a59984" stroke-width="1.5"/>
      <circle cx="41" cy="47" r="21" fill="none" stroke="#494842"/><circle cx="41" cy="47" r="10" fill="#e5632b"/>
      <circle cx="41" cy="47" r="2" fill="white"/>
      <circle cx="76" cy="25" r="6" fill="url(#steel)"/><path d="M76 24v25L61 63" fill="none" stroke="#282727" stroke-width="3"/>
      <path d="M64 57l-7 7" stroke="#d2d0cc" stroke-width="6"/><circle cx="77" cy="70" r="4" fill="#1d1e20"/>
    </g>`,
    )}
    ${base(
      4,
      "c1e2e6",
      `<g transform="rotate(-7 50 50)">
      <path d="M20 40L73 10" stroke="#58656c" stroke-width="2"/><circle cx="73" cy="10" r="2" fill="#40545d"/>
      <rect x="64" y="27" width="13" height="9" rx="2" fill="url(#steel)"/>
      <rect x="10" y="30" width="81" height="52" rx="9" fill="#163c50"/><rect x="10" y="28" width="79" height="50" rx="9" fill="url(#ocean)"/>
      <rect x="14" y="33" width="70" height="41" rx="6" fill="url(#pearl)"/><rect x="17" y="36" width="40" height="35" rx="4" fill="url(#mesh)"/>
      <circle cx="70" cy="46" r="9" fill="url(#coal)"/><circle cx="70" cy="46" r="6" fill="url(#steel)"/>
      <rect x="61" y="59" width="18" height="6" rx="1" fill="#2a3332"/><path d="M68 59v6" stroke="orange" stroke-width="2"/>
    </g>`,
    )}
  </defs></svg>`;
}
// Reference-page props only. The portable controls have no sample order data.
function controlDemo(id) {
  const stages = ["待发货", "配送中", "已完成"];
  const status = stage => ({ stage, label: stages[stage] });
  switch (id) {
    case "ui-field":
      return { name:"unitPrice", type:"money", label:"采购单价（元）", value:59.5, min:0, required:true };
    case "ui-matrix":
      return { label:"各仓分配数量", editable:true, minTotal:1, dimensions:[
        {name:"north",label:"北仓",value:15},{name:"east",label:"东仓",value:0},
        {name:"south",label:"南仓",value:24}] };
    case "ui-actions":
      return { label:"质检操作", actions:[
        {action:"view",label:"查看原单",readOnly:true},{action:"return",label:"退回返工"},
        {action:"pass",label:"合格入库",primary:true}] };
    case "ui-search":
      return { id: "query", label: "订单号、商品或买家", value: "" };
    case "ui-select":
      return { id: "stage", label: "订单状态", all: "全部状态", choices: stages, value: -1 };
    case "ui-segment":
      return {
        action: "days", label: "统计周期", value: 30,
        items: [7, 14, 30].map(value => ({ value, label: "近 " + value + " 天" })),
      };
    case "ui-filters":
      return {
        search: controlDemo("ui-search"),
        select: controlDemo("ui-select"),
        chips: [
          { value: "day", label: "11/30", ariaLabel: "移除日期筛选" },
          { value: "product", label: "Block S", ariaLabel: "移除商品筛选" },
        ],
      };
    case "ui-status":
      return status(0);
    case "ui-table":
      return {
        label: "最新订单", brief: true,
        rows: [
          { id: "S31267", sku: "Block S", qty: 1, buyer: "唐宁", channel: "品牌官网", time: "11/30 23:00", amount: "¥559", stage: 0 },
          { id: "S31266", sku: "Deck 33", qty: 1, buyer: "田欣", channel: "品牌官网", time: "11/30 21:45", amount: "¥1,299", stage: 0 },
          { id: "S31265", sku: "Arc 01", qty: 2, buyer: "麦琳", channel: "微信小店", time: "11/30 21:16", amount: "¥1,798", stage: 0 },
          { id: "S31264", sku: "Block S", qty: 1, buyer: "顾时雨", channel: "线下门店", time: "11/30 21:02", amount: "¥559", stage: 2 },
        ],
        columns: [
          { label: "订单号", action: "order", text: row => "#" + row.id },
          { label: "商品", className: "sku-cell", headerClass: "", renderHTML: (row, i, { esc }) =>
            `<span class="sku">${esc(row.sku)}<small>×${esc(row.qty)}</small></span>` },
          { label: "买家", key: "buyer", className: "buyer-cell" },
          { label: "渠道", key: "channel", className: "channel-cell" },
          { label: "付款时间", key: "time" },
          { label: "实付金额", key: "amount" },
          { label: "订单状态", renderHTML: (row, i, { render }) => render("ui-status", status(row.stage)) },
          { ariaLabel: "查看订单", renderHTML: (row, i, { icon }) => icon("caret-right", 15) },
        ],
      };
    case "ui-detail":
      return {
        title: "#S31267",
        item: { name: "Block S", description: "便携蓝牙音箱 · 日落橙", status: status(0) },
        fields: [
          ["买家", "唐宁"], ["销售渠道", "品牌官网"], ["付款时间", "2026-11-30 23:00"],
          ["单价 × 数量", "¥559 × 1"], ["实付金额", "¥559"],
        ],
        note: "演示订单 · 只读，当前无法更改订单状态。",
      };
    case "ui-feedback":
      return { text: "已生成 CSV · 627 单 · ¥493,497", duration: 0 };
  }
}
// Reference gallery only. Aggregates of the same two 30-day periods as the SONO ledger.
function plotDemo(id) {
  if (id === "ui-progress") return { label: "已完成", used: 579, total: 627, unit: "单", precision: 1 };
  if (id === "ui-trend") {
    const totals = [
      6948,5391,10724,9587,8269,6170,7088,9804,12819,8228,8806,7230,13222,14200,9026,
      13940,12941,7427,12304,8946,11283,14740,9665,10223,13399,13240,9403,12922,11780,10503,
      11703,15301,8247,14463,15280,15658,12841,10066,10765,20555,27019,22447,17456,11983,12380,
      12963,15236,20854,8283,17535,20550,15557,17254,12463,13657,18774,21989,30079,18374,23765,
    ];
    const counts = [
      11,9,15,12,11,9,10,15,18,12,13,9,15,16,13,20,16,12,15,12,16,17,14,16,20,17,14,17,20,16,
      14,17,12,16,18,21,16,12,14,23,35,28,20,14,18,17,22,20,15,21,28,22,26,17,19,24,30,35,24,29,
    ];
    const sum = values => values.reduce((a, b) => a + b, 0);
    const period = start => {
      const amount = sum(totals.slice(start, start + 30));
      const count = sum(counts.slice(start, start + 30));
      return [amount / 30, count, amount / count];
    };
    const current = period(30), last = period(0);
    const names = ["日均销售额", "订单数", "平均订单金额"];
    const money = n => "¥" + n.toLocaleString("zh-CN", {
      maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    });
    const metrics = [totals, counts, totals.map((v, i) => v / counts[i])].map((series, i) => ({
      title: names[i], plotTitle: i ? names[i] : "销售额", value: current[i],
      delta: (current[i] / last[i] - 1) * 100, format: i === 1 ? undefined : money,
      values: series.slice(30), previous: series.slice(0, 30),
    }));
    const pad = n => String(n).padStart(2, "0");
    const days = Array.from({length: 30}, (_, i) => ({
      id: 30 + i, label: "11/" + pad(i + 1), previousLabel: "10/" + pad(i + 2),
    }));
    return {title: "销售趋势", days, metrics, index: 0, compare: true, bars: false, moreLabel: "查看订单"};
  }
  const channels = ["品牌官网", "微信小店", "抖音商城", "线下门店"];
  const items = [
    ["Arc 01", "头戴式降噪耳机", "石墨黑", 899, 184, [85405, 41354, 36859, 15283]],
    ["Block S", "便携蓝牙音箱", "日落橙", 559, 154, [38012, 29068, 19006, 12298]],
    ["Mono Air", "真无线耳机", "雾紫色", 499, 127, [31936, 17465, 12974, 10479]],
    ["Deck 33", "黑胶唱片机", "象牙白", 1299, 74, [46764, 28578, 20784, 11691]],
    ["Wave FM", "复古收音机", "海湾蓝", 359, 88, [15437, 10052, 6103, 3949]],
  ].map(([sku, label, color, price, orders, series], id) => {
    const amount = series.reduce((a, b) => a + b, 0);
    return {id, sku, label, color, price, amount, qty: amount / price, orders, series};
  });
  if (id === "ui-ranking") return {items, channels, sort: 0};
  if (id === "ui-donut") return {
    title: "渠道销售额",
    items: channels.map((label, id) => ({
      id, label, value: items.reduce((sum, item) => sum + item.series[id], 0),
    })),
  };
}
// Each preview is scoped to its own ShadowRoot, even in the offline file.
const gallery = {
  items: OrbitUI.catalog.filter(c=>c.group==="business").map(c=>({...c,title:c.name})),
  render() {
    return '<div class="business-samples">'+this.items.map(c=>
      `<article id="${c.id}" tabindex="-1"><h3>${c.name}</h3><div data-sample="${c.id}"></div><output aria-live="polite"></output></article>`
    ).join("")+'</div>';
  },
  bind(group) {
    const cleanup=[];
    for (const host of group.querySelectorAll("[data-sample]")) {
      const id=host.dataset.sample;
      if (this.items.some(item=>item.id===id && item.workflow)) {
        const instance=workflowPreview(id)(host);
        cleanup.push(()=>instance.destroy());
        continue;
      }
      const props=controlDemo(id) || plotDemo(id);
      if (id==="ui-ranking") props.picture=key=>`<svg class="product-image" aria-hidden="true" viewBox="0 0 100 100"><use href="#item${key}"/></svg>`;
      const root=host.attachShadow({mode:"open"});
      root.innerHTML="<style>"+styles+"</style>"+(id==="ui-ranking"?artwork():"")+"<div></div>";
      const surface=root.lastElementChild;
      const report=host.nextElementSibling;
      const label=value=>value===-1?"全部":value;
      surface.innerHTML=template(id,props);
      surface.querySelector("#feedback")?.classList.add("preview");
      cleanup.push(listen(surface,id,props,(type,info)=>{
        let text="";
        if(type==="select")text="已选择 "+info.id;
        if(type==="change"){
          const field=props.select||props;
          const item=props.items?.find(i=>i.value===info.value)?.label;
          text=info.action ? "已切换显示方式" : String(item||field.choices?.[info.value]||label(info.value)||"");
        }
        if(type==="open")text="已请求查看明细";
        if(type==="request"||type==="navigate")text="已请求"+(props.actions?.find(a=>a.action===info.action)?.label||"查看");
        if(id==="ui-matrix"&&type==="input")text=info.valid?"合计 "+info.total:"请检查数量";
        if(id==="ui-field"&&type==="input")text=info.valid?"当前输入 "+info.value:"请检查单价";
        if(type==="reset")text="已重置";
        if(type==="clear")text="已移除筛选";
        report.textContent=text;
      }));
    }
    return ()=>cleanup.forEach(dispose=>dispose());
  }
};
return gallery;
})();
