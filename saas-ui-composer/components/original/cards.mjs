// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* Shared by the component gallery and individual offline workspaces. */\n.dc-skin {\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  pointer-events: none;\n  filter: drop-shadow(0 4px 6px color-mix(in srgb, var(--canvas) 8%, transparent));\n}\n.dc-skin::before,\n.dc-skin::after {\n  position: absolute;\n  content: \"\";\n  background: var(--dc-paper);\n  border-radius: var(--dc-radius);\n}\n.dc-skin::before {\n  inset: 0 var(--cut) 0 0;\n  border-top-right-radius: 0;\n}\n.dc-skin::after {\n  inset: 0 0 var(--cut) 0;\n  border-bottom-left-radius: 0;\n}\n.dc-skin i {\n  position: absolute;\n  right: calc(var(--cut) - 20px);\n  bottom: calc(var(--cut) - 20px);\n  width: 20px;\n  height: 20px;\n  background: radial-gradient(circle at 100% 100%, transparent 19.2px, var(--dc-paper) 20px);\n}\n.dc-entry {\n  position: absolute;\n  right: 0;\n  bottom: 0;\n  width: calc(var(--cut) - 8px);\n  aspect-ratio: 1;\n  justify-content: center;\n  border-radius: 50%;\n  background: var(--dc-flat);\n  box-shadow: var(--dc-lift);\n}\n.dsx-meter {\n  display: flex;\n  gap: 4px;\n  margin-top: 6px;\n}\n.dsx-meter i {\n  flex: 1;\n  height: 8px;\n  background: var(--line);\n  border-radius: 4px;\n}\n.dsx-meter i[data-free] {\n  background: var(--accent);\n}\n#card-gradient .dsx-face,\n.dsx-gradient {\n  background:\n    radial-gradient(\n      100% 140% at 96% 20%,\n      color-mix(in srgb, var(--chart-3) 35%, transparent),\n      transparent 80%\n    ),\n    radial-gradient(\n      85% 100% at 21% 115%,\n      color-mix(in srgb, var(--chart-2) 36%, transparent),\n      transparent 88%\n    ),\n    color-mix(in srgb, var(--accent) 6%, var(--surface));\n}\n/* Emphasis follows the active palette. Only queue status uses warning/success. */\n.dc-stage {\n  --dc-gap: clamp(12px, 1.25cqi, 22px);\n  --dc-pad: clamp(16px, 1.55cqi, 26px);\n  --dc-radius: clamp(19px, 1.7cqi, 27px);\n  --dc-flat: var(--surface);\n  --dc-lift: var(--shadow), 0 7px 17px -9px color-mix(in srgb, var(--ink) 11%, transparent);\n  --dc-spark: var(--primary);\n  font-variant-numeric: tabular-nums;\n}\n[data-mode=\"dark\"] .dc-stage {\n  --dc-flat: color-mix(in srgb, var(--surface) 95%, var(--ink));\n  --dc-lift: inset 0 1px 0 color-mix(in srgb, var(--ink) 5%, transparent), var(--shadow);\n}\n.dc-stage :is([tabindex], button) {\n  scroll-margin-block: 82px 15px;\n}\n.dc-stage :is([tabindex], button):focus-visible {\n  outline: 2px solid var(--accent);\n  outline-offset: 3px;\n}\n.dc-line,\n.dc-sub,\n.dc-change,\n.dc-name,\n.dc-clock,\n.dc-hero,\n.dc-bar,\n.dc-line > i,\n.dc-line > span,\n.dc-entry,\n.dc-queue button,\n.dc-line h3 {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n}\n.dc-sub {\n  gap: 13px;\n  margin: 24px 0 12px;\n  flex-wrap: wrap;\n}\n.dc-sub:first-child {\n  margin-top: 0;\n}\n.dc-line {\n  justify-content: space-between;\n}\n#dc-money {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: var(--dc-gap);\n  border-radius: var(--dc-radius);\n}\n#dc-money .dc-account {\n  display: grid;\n  position: relative;\n  isolation: isolate;\n  --dc-paper: var(--dc-flat);\n  --cut: 55px;\n  gap: 6px;\n  justify-items: start;\n  justify-content: stretch;\n  text-align: left;\n  padding: var(--dc-pad);\n  background: none;\n  border: 0;\n  border-radius: var(--dc-radius);\n  box-shadow: none;\n}\n#dc-money .dc-account:is(:hover, :focus-visible) {\n  --dc-paper: color-mix(in srgb, var(--ink) 4%, var(--dc-flat));\n}\n.dc-account:first-child:not([aria-pressed]) .dc-entry,\n.dc-account[aria-pressed=true] .dc-entry,\n.dc-account:is(:hover, :focus-visible) .dc-entry {\n  background: var(--primary);\n  color: var(--on-primary);\n}\n.dc-account:is(:hover, :focus-visible) .dc-entry svg {\n  transform: rotate(45deg);\n}\n.dc-account:active .dc-entry {\n  transform: scale(0.9);\n}\n.dc-name {\n  font-size: 14px;\n  font-weight: 540;\n  gap: 10px;\n  min-height: 22px;\n}\n.dc-account strong {\n  font-size: clamp(26px, 2.3cqi, 39px);\n  font-weight: 520;\n  letter-spacing: -0.04em;\n  line-height: 1.15;\n  margin-top: 11px;\n}\n.dc-change {\n  min-height: calc(var(--cut) - var(--dc-pad) - 6px);\n  font-size: 12px;\n  color: var(--orbit-secondary);\n  font-weight: 400;\n}\n.dc-change b {\n  font-weight: 540;\n  color: var(--success-ink);\n  display: flex;\n  gap: 3px;\n  align-items: center;\n}\n.dc-service {\n  display: grid;\n  grid-template-columns: minmax(0, 2fr) minmax(320px, 1fr);\n  grid-template-rows: auto 1fr;\n  gap: var(--dc-gap);\n}\n.dc-overview {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: var(--dc-gap);\n}\n.dc-tile,\n#dc-summary {\n  border-radius: var(--dc-radius);\n  min-width: 0;\n  box-shadow: var(--dc-lift);\n  overflow: hidden;\n  position: relative;\n  background: var(--dc-flat);\n  padding: var(--dc-pad);\n}\n.dc-overview .dc-tile,\n#dc-flag {\n  display: flex;\n  flex-direction: column;\n  align-items: stretch;\n  gap: 5px;\n  text-align: left;\n  white-space: normal;\n  border: 0;\n}\n.dc-overview .dc-tile > .dc-line {\n  margin-bottom: 6px;\n}\n.dc-overview .dc-line > i {\n  width: 34px;\n  height: 34px;\n  justify-content: center;\n  border-radius: 50%;\n  background: color-mix(in srgb, var(--ink) 5%, transparent);\n}\n.dc-overview .dc-line > small,\n.dc-overview .dc-line > span {\n  font-size: 12px;\n  border-radius: 50px;\n  padding: 4px 9px;\n  gap: 4px;\n}\n.dc-overview .dc-line > small {\n  color: var(--orbit-secondary);\n  background: color-mix(in srgb, var(--ink) 5%, transparent);\n}\n.dc-overview .dc-tile > span:not(.dc-line) {\n  font-size: 13px;\n  color: var(--orbit-secondary);\n  font-weight: 480;\n}\n.dc-overview strong,\n.dc-clock > strong {\n  font-size: clamp(32px, 3cqi, 46px);\n  letter-spacing: -0.045em;\n  line-height: 1.15;\n  font-weight: 550;\n}\n.dc-tile strong em {\n  font-size: 0.75em;\n  font-style: normal;\n}\n#dc-volume > svg {\n  position: absolute;\n  right: 7%;\n  bottom: 19%;\n  width: min(40%, max(0px, 93% - var(--dc-pad) - 10ch));\n  height: 25%;\n  color: var(--dc-spark);\n}\n#dc-flag {\n  isolation: isolate;\n  position: relative;\n  --dc-panel: var(--accent);\n  --dc-label: var(--on-accent);\n  background-color: var(--dc-panel);\n  color: var(--dc-label);\n  border-radius: var(--dc-radius);\n  padding: var(--dc-pad);\n  box-shadow: var(--dc-lift);\n}\n#dc-flag::before {\n  content: \"\";\n  position: absolute;\n  z-index: -1;\n  /* Reserve the label column even as the fold moves on hover. */\n  inset: 0 -3% 0 max(27%, calc(var(--dc-pad) + 9em));\n  background:\n    repeating-linear-gradient(\n      122deg,\n      transparent 0 5px,\n      color-mix(in srgb, var(--dc-label) 16%, transparent) 5.5px 6px,\n      transparent 6.5px 8px\n    ),\n    repeating-linear-gradient(\n      122deg,\n      color-mix(in srgb, var(--dc-label) 26%, transparent),\n      transparent 14%,\n      color-mix(in srgb, var(--ink) 24%, transparent) 22%,\n      transparent 22.4%\n    );\n  mask-image: linear-gradient(90deg, transparent, #0007 38%, #000 92%);\n  pointer-events: none;\n}\n#dc-flag .dc-line > i,\n#dc-flag .dc-line > span {\n  background: color-mix(in srgb, var(--dc-panel) 85%, var(--ink));\n}\n#dc-flag :is(small, span) {\n  color: inherit;\n}\n#dc-flag[data-clear] {\n  --dc-panel: color-mix(in srgb, var(--success-ink) 8%, var(--dc-flat));\n  --dc-label: var(--ink);\n}\n#dc-flag[data-clear]::before {\n  opacity: 0.18;\n}\n#dc-flag[data-clear] .dc-line > i {\n  color: var(--success-ink);\n  background: var(--surface);\n}\n#dc-flag:is(:hover, :focus-visible)::before {\n  transform: translateX(-3%);\n}\n#dc-flag:is(:hover, :focus-visible) .dc-line > span svg {\n  transform: translateX(2px);\n}\n#dc-flag:active::before {\n  transform: translateX(2%);\n}\n.dc-gauge {\n  display: flex;\n  gap: 3px;\n  height: 14px;\n  margin-top: auto;\n}\n.dc-gauge i {\n  flex: 1;\n  border-radius: 4px;\n  background: var(--line);\n}\n.dc-gauge i:nth-child(-n + 20) {\n  background: var(--dc-spark);\n}\n.dc-gauge i:nth-child(-n + 12) {\n  opacity: 0.64;\n}\n.dc-gauge i:nth-child(-n + 6) {\n  opacity: 0.46;\n}\n.dc-gauge i:nth-child(21) {\n  background: linear-gradient(to right, var(--dc-spark) 50%, var(--line) 50%);\n}\n#dc-wait {\n  display: flex;\n  flex-direction: column;\n  gap: 13px;\n}\n#dc-wait .dc-line {\n  flex-wrap: wrap;\n}\n.dc-clock {\n  gap: 12px;\n  flex-wrap: wrap;\n}\n.dc-clock > span {\n  line-height: 1.4;\n  font-size: 13px;\n}\n.dc-clock span small {\n  display: block;\n}\n.dc-controls {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  margin-inline-start: auto;\n}\n.dc-controls button {\n  display: none;\n  width: 38px;\n  height: 38px;\n  padding: 0;\n  justify-content: center;\n  border-radius: 12px;\n}\n.dc-clock output {\n  text-align: center;\n  background: color-mix(in srgb, var(--dc-spark) 11%, transparent);\n  padding: 7px 12px;\n  border-radius: 12px;\n  font-size: 13px;\n  margin-left: auto;\n}\n.dc-dots {\n  display: grid;\n  grid-template-columns: repeat(15, minmax(0, 1fr));\n  min-height: 191px;\n  flex: 1;\n  gap: 1px;\n}\n.dc-dots button {\n  border: 0;\n  border-radius: 10px;\n  background: none;\n  box-shadow: none;\n  display: flex;\n  flex-direction: column;\n  justify-content: end;\n  align-items: center;\n  gap: 9px;\n  padding: 6px 0;\n  min-height: 0;\n}\n.dc-dots button[aria-pressed=\"true\"] {\n  background: color-mix(in srgb, var(--dc-spark) 11%, transparent);\n}\n.dc-dots button[aria-pressed=\"true\"] small {\n  font-weight: 650;\n  color: var(--ink);\n}\n.dc-dots button span {\n  display: flex;\n  width: 100%;\n  align-items: center;\n  justify-content: start;\n  flex-direction: column-reverse;\n  gap: 3px;\n  opacity: 0.82;\n}\n.dc-dots button[data-preview] span,\n.dc-dots button:is(:hover, :focus-visible) span {\n  opacity: 1;\n}\n.dc-dots button[data-preview] small {\n  color: var(--ink);\n}\n.dc-dots i {\n  display: block;\n  width: clamp(10px, 1.04cqi, 18px);\n  height: clamp(10px, 1.04cqi, 18px);\n  border-radius: 12px;\n  background: var(--dc-spark);\n  opacity: var(--tone);\n}\n#dc-summary {\n  grid-column: 2;\n  grid-row: 1 / span 2;\n  display: flex;\n  flex-direction: column;\n  --dc-ghost: color-mix(in srgb, var(--ink) 74%, var(--surface));\n  --dc-tint: color-mix(in srgb, var(--accent) 69%, var(--ink));\n  --dc-panel: color-mix(in srgb, var(--accent) 5%, var(--surface));\n  --dc-thread: color-mix(in srgb, var(--accent) 68%, var(--chart-2));\n  color: var(--ink);\n  background-color: var(--dc-panel);\n  background-image:\n    radial-gradient(\n      ellipse 70% 28% at 50% 34%,\n      color-mix(in srgb, var(--accent) 6%, transparent),\n      transparent\n    ),\n    linear-gradient(156deg, color-mix(in srgb, var(--accent) 5%, transparent), transparent 72%);\n  box-shadow:\n    var(--dc-lift),\n    inset 0 0 0 1px color-mix(in srgb, var(--accent) 9%, transparent);\n}\n#dc-summary small,\n#dc-summary p,\n#dc-summary .dc-bar span {\n  color: var(--dc-ghost);\n}\n#dc-summary .dc-line {\n  margin: calc(-1 * var(--dc-pad)) calc(-1 * var(--dc-pad)) 0;\n  padding: 16px var(--dc-pad);\n  border-bottom: 1px solid color-mix(in srgb, var(--accent) 12%, transparent);\n}\n#dc-summary .dc-line svg {\n  color: var(--dc-tint);\n}\n.dc-hero {\n  gap: 13px;\n  margin: 10px 0 0;\n}\n.dc-hero strong {\n  font-size: clamp(40px, 4cqi, 60px);\n  line-height: 1.15;\n  font-weight: 420;\n  letter-spacing: -0.055em;\n}\n.dc-hero > span {\n  font-size: 14px;\n}\n.dc-hero small {\n  display: block;\n  margin-top: 1px;\n}\n.dc-strands {\n  transform-box: fill-box;\n  transform-origin: center;\n}\n.dc-ribbon {\n  flex: 1 0 102px;\n  width: calc(100% + 2 * var(--dc-pad));\n  min-height: 102px;\n  max-height: 158px;\n  margin: 0 calc(-1 * var(--dc-pad)) 6px;\n  pointer-events: none;\n}\n.dc-queue {\n  display: grid;\n  gap: 5px;\n}\n.dc-queue button {\n  width: 100%;\n  border: 1px solid transparent;\n  box-shadow: none;\n  border-radius: 13px;\n  text-align: left;\n  font-weight: 400;\n  white-space: normal;\n  gap: 10px;\n  background: var(--surface);\n}\n.dc-queue button:hover:enabled {\n  background: var(--tint);\n  border-color: color-mix(in srgb, var(--dc-tint) 35%, var(--surface));\n}\n.dc-queue button[aria-pressed=\"true\"] {\n  border-color: color-mix(in srgb, var(--dc-tint) 66%, var(--surface));\n  background: color-mix(in srgb, var(--accent) 12%, var(--surface));\n}\n.dc-queue button > i {\n  width: 7px;\n  height: 7px;\n  background: var(--warning-ink);\n  border-radius: 50%;\n  flex: none;\n}\n.dc-queue button[data-mine] > i {\n  background: var(--success-ink);\n}\n.dc-queue b {\n  font-weight: 520;\n  display: block;\n}\n.dc-queue small {\n  display: block;\n  margin-top: 1px;\n}\n.dc-queue .dc-age {\n  font-size: 12px;\n  margin-left: auto;\n  white-space: nowrap;\n  color: var(--dc-tint);\n}\n.dc-queue button[data-mine] .dc-age {\n  color: color-mix(in srgb, var(--success-ink) 72%, var(--ink));\n}\n#dc-reason {\n  font-size: 12px;\n  padding: 10px 1px 8px;\n  min-height: 54px;\n}\n.dc-bar {\n  gap: 12px;\n  flex-wrap: wrap;\n}\n.dc-bar button {\n  border: 0;\n  border-radius: 100px;\n  color: var(--on-primary);\n  background: var(--primary);\n  justify-content: center;\n  min-height: 38px;\n  padding: 8px 16px;\n  font-weight: 560;\n}\n.dc-bar button:hover:enabled {\n  background: color-mix(in srgb, var(--primary) 88%, var(--ink));\n}\n.dc-bar span {\n  font-size: 12px;\n}\n#dc-summary :focus-visible {\n  outline-color: var(--dc-tint);\n}\n@media (prefers-reduced-motion: no-preference) and (forced-colors: none) {\n  .dc-entry,\n  .dc-entry svg,\n  #dc-flag::before,\n  #dc-flag .dc-line svg {\n    transition:\n      transform 0.26s cubic-bezier(0.22, 0.78, 0.19, 1),\n      background-color 0.16s,\n      color 0.15s;\n  }\n  .dc-dots button span,\n  .dc-dots button,\n  .dc-queue button,\n  .dc-queue button i {\n    transition:\n      opacity 0.16s,\n      background-color 0.16s,\n      border-color 0.17s;\n  }\n}\n@container surface (max-width:1159px) {\n  .dc-service {\n    grid-template-columns: minmax(0, 1fr) 310px;\n  }\n  .dc-overview .dc-tile,\n  #dc-flag {\n    padding: 15px;\n  }\n  .dc-overview .dc-line > span {\n    padding: 3px 6px;\n  }\n  #dc-volume > svg {\n    width: 32%;\n    bottom: 22%;\n  }\n  .dc-dots i {\n    min-height: 7px;\n  }\n  .dc-queue button {\n    padding: 9px 11px;\n  }\n}\n@container surface (max-width:1000px) {\n  .dc-service {\n    grid-template-columns: minmax(0, 1fr);\n    grid-template-rows: auto;\n  }\n  .dc-overview {\n    grid-column: 1/-1;\n  }\n  #dc-summary {\n    grid-column: 1;\n    grid-row: auto;\n  }\n\n  .dc-dots i {\n    min-height: 10px;\n    max-width: 15px;\n  }\n  #dc-money {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  #dc-volume > svg {\n    width: 40%;\n    bottom: 19%;\n  }\n}\n@container surface (736px <= width <= 1000px) {\n  #dc-summary {\n    display: grid;\n    grid-template-columns: 2fr 3fr;\n    grid-template-rows: auto auto auto auto;\n    column-gap: 24px;\n  }\n  #dc-summary .dc-line {\n    grid-column: 1/-1;\n    margin-bottom: 14px;\n  }\n  .dc-hero {\n    grid-column: 1;\n    grid-row: 2;\n    align-self: center;\n    justify-content: center;\n  }\n  .dc-ribbon {\n    grid-row: 3/5;\n    grid-column: 1;\n    align-self: center;\n    width: 100%;\n    height: 114px;\n    margin: 0;\n  }\n  .dc-queue {\n    grid-column: 2;\n    grid-row: 2;\n  }\n  #dc-reason,\n  .dc-bar {\n    grid-column: 2;\n  }\n}\n@container surface (max-width:735px) {\n  .dc-service {\n    grid-template-columns: 1fr;\n  }\n  .dc-overview {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  #dc-summary {\n    grid-row: auto;\n    grid-column: 1;\n  }\n  #dc-flag {\n    grid-column: 1/-1;\n    grid-row: 1;\n    display: grid;\n    grid-template-columns: 1fr auto;\n    align-items: center;\n    column-gap: 12px;\n  }\n  #dc-flag .dc-line {\n    margin: 0;\n    grid-area: 1/2/4/3;\n  }\n  #dc-flag .dc-line i {\n    display: none;\n  }\n  #dc-flag::before {\n    opacity: 0.61;\n  }\n  .dc-dots i {\n    min-height: 7px;\n  }\n  .dc-controls button {\n    display: inline-flex;\n  }\n  .dc-dots {\n    min-height: 172px;\n  }\n  .dc-dots button span {\n    gap: 2px;\n  }\n  #dc-money .dc-account {\n    --cut: 44px;\n    gap: 5px;\n  }\n  .dc-account strong {\n    font-size: clamp(21px, 4.65cqi, 29px);\n  }\n  .dc-name {\n    font-size: 13px;\n  }\n  .dc-name small {\n    display: none;\n  }\n  .dc-entry svg {\n    width: 18px;\n  }\n  .dc-ribbon {\n    height: 98px;\n  }\n}\n@container surface (max-width:470px) {\n  .dc-sub {\n    margin-top: 20px;\n    gap: 5px 10px;\n  }\n  .dc-sub > small {\n    font-size: 11px;\n  }\n  #dc-money .dc-account {\n    padding: 13px 12px;\n    --cut: 40px;\n  }\n  .dc-account strong {\n    font-size: clamp(20px, 5.2cqi, 26px);\n  }\n  .dc-change {\n    gap: 4px;\n    font-size: 11px;\n  }\n  .dc-overview .dc-tile {\n    padding: 13px 12px;\n  }\n  .dc-overview .dc-line > i {\n    width: 27px;\n    height: 27px;\n  }\n  .dc-overview .dc-line > small {\n    font-size: 11px;\n    padding: 4px 6px;\n  }\n  #dc-volume > svg {\n    width: 28%;\n    height: 17%;\n    bottom: 25%;\n  }\n  .dc-gauge {\n    gap: 2px;\n  }\n  .dc-dots button {\n    gap: 6px;\n  }\n  .dc-dots i {\n    width: 8px;\n    height: 8px;\n    min-height: 8px;\n  }\n  .dc-dots button small {\n    font-size: 10px;\n  }\n  .dc-controls {\n    flex-basis: 100%;\n    justify-content: space-between;\n  }\n  .dc-clock output {\n    margin: 0;\n    flex: 1;\n    font-size: 12px;\n    padding: 9px 3px;\n  }\n  .dc-dots {\n    min-height: 144px;\n  }\n  .dc-queue button {\n    gap: 7px;\n  }\n}\n@container surface (max-width:355px) {\n  .dc-change {\n    flex-direction: column;\n    align-items: flex-start;\n    gap: 1px;\n  }\n  .dc-overview .dc-line small {\n    padding: 3px;\n    font-size: 10px;\n  }\n  #dc-volume > svg {\n    display: none;\n  }\n  .dc-queue button {\n    padding: 9px 10px;\n  }\n  .dc-queue button b {\n    font-size: 12px;\n  }\n  #dc-flag .dc-line span {\n    padding: 6px;\n  }\n}\n@media (forced-colors: active) {\n  .dc-account,\n  .dc-tile,\n  #dc-summary,\n  .dc-queue button {\n    outline: 1px solid ButtonText;\n  }\n  .dc-dots i,\n  .dc-gauge i:nth-child(-n + 20) {\n    background: CanvasText;\n  }\n  .dc-queue [aria-pressed=\"true\"],\n  .dc-dots [aria-pressed=\"true\"] {\n    outline: 2px solid Highlight;\n  }\n}\n\n/* Six reusable card treatments. Captions live outside the surface so they never\n   read as business data. The shared grid is for comparison in the library. */\n.dsx-grid {\n  display: grid;\n  gap: var(--dc-gap);\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n}\n.dsx-grid article {\n  display: grid;\n  grid-template-rows: auto 1fr;\n  gap: 10px;\n  min-width: 0;\n  border-radius: var(--dc-radius);\n}\n.dsx-grid h4,\n.dsx-head,\n.dsx-value,\n#card-glow label {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n.dsx-grid h4 {\n  margin: 0;\n  font-size: 14px;\n  font-weight: 600;\n  padding-inline: 2px;\n}\n.dsx-grid h4 span,\n#card-integrated .dsx-head span {\n  margin-left: auto;\n  font-size: 12px;\n  font-weight: 450;\n  color: var(--muted);\n}\n.dsx-grid button {\n  color: inherit;\n  border: 0;\n  min-height: 32px;\n  padding: 0;\n  background: none;\n  box-shadow: none;\n}\n.dsx-grid .dsx-face {\n  position: relative;\n  isolation: isolate;\n  display: flex;\n  flex-direction: column;\n  align-items: stretch;\n  justify-content: flex-start;\n  text-align: start;\n  gap: 5px;\n  padding: calc(var(--dc-pad) - 4px) var(--dc-pad) var(--dc-pad);\n  min-height: clamp(194px, 16.3cqi, 226px);\n  background: var(--dc-flat);\n  color: var(--ink);\n  box-shadow: var(--dc-lift);\n  border-radius: var(--dc-radius);\n  min-width: 0;\n}\n.dsx-head {\n  min-height: 32px;\n  font-weight: 580;\n  font-size: 15px;\n}\n.dsx-head button {\n  margin-left: auto;\n  border-radius: 99px;\n}\n.dsx-value {\n  align-items: baseline;\n  margin-top: 2px;\n  gap: 7px;\n}\n.dsx-value strong {\n  font-size: clamp(33px, 3.05cqi, 45px);\n  font-weight: 550;\n  letter-spacing: -0.046em;\n  line-height: 1.12;\n}\n.dsx-value > span,\n.dsx-caption {\n  font-weight: 450;\n  font-size: 13px;\n  line-height: 1.5;\n}\n.dsx-grid button:active:not(:disabled, .dsx-face, .dsx-plot button) {\n  scale: 0.96;\n}\n#card-solid .dsx-face {\n  background: var(--accent);\n  color: var(--on-accent);\n  padding-bottom: calc(var(--dc-pad) - 3px);\n}\n#card-solid button:focus-visible {\n  outline-color: var(--on-accent);\n}\n#card-solid :is([data-send],.dsx-command) {\n  justify-content: space-between;\n  background: var(--on-accent);\n  color: var(--accent);\n  font-size: 13px;\n  margin-top: auto;\n  padding-inline: 16px;\n  min-height: 36px;\n  border-radius: 12px;\n}\n#card-solid :is([data-send],.dsx-command):hover svg {\n  translate: 3px 0;\n}\n#card-solid :is([data-send],.dsx-command):disabled {\n  opacity: 0.8;\n}\n#card-solid [data-recall] {\n  font-size: 12px;\n  padding-inline: 12px;\n  background: color-mix(in srgb, currentColor 10%, transparent);\n}\n#card-solid [data-recall]:disabled {\n  visibility: hidden;\n}\n#card-cutout .dsx-face {\n  --dc-paper: var(--dc-flat);\n  --cut: 56px;\n  background: none;\n  box-shadow: none;\n  white-space: normal;\n}\n#card-cutout button:is(:hover, :focus-visible):enabled {\n  --dc-paper: color-mix(in srgb, var(--dc-flat) 94%, var(--ink));\n}\n#card-cutout .dc-entry {\n  color: var(--on-primary);\n  background: var(--primary);\n}\n#card-cutout button:is(:hover, :focus-visible):enabled .dc-entry svg {\n  rotate: 55deg;\n}\n#card-cutout button:disabled {\n  opacity: 1;\n  cursor: default;\n}\n#card-cutout button:disabled .dc-entry {\n  opacity: 0.35;\n}\n.dsx-car {\n  margin-top: auto;\n  padding-right: var(--cut);\n  font-size: 13px;\n  color: var(--ink);\n}\n#card-glow .dsx-face {\n  --dsx-light: color-mix(in srgb, var(--chart-3) 68%, var(--dsx-rim));\n  --dsx-dark: var(--ink);\n  --dsx-rim: var(--surface);\n  --dsx-metal: color-mix(in srgb, var(--dsx-dark) 62%, var(--dsx-rim));\n  overflow: hidden;\n}\n[data-mode=\"dark\"] #card-glow .dsx-face {\n  --dsx-rim: var(--ink);\n  --dsx-dark: var(--canvas);\n}\n#card-glow .dsx-face::before {\n  content: \"\";\n  position: absolute;\n  z-index: -2;\n  inset: 0;\n  background: radial-gradient(ellipse 52% 70% at 69% 54%, var(--dsx-light), transparent 94%);\n  opacity: calc(var(--power) * 0.6);\n}\n.dsx-lamp {\n  position: absolute;\n  top: 0;\n  height: 77%;\n  width: 46%;\n  right: 8%;\n  z-index: -1;\n}\n.dsx-emission {\n  opacity: calc(var(--power) * 1.5);\n}\n#card-glow [role=\"switch\"] {\n  width: 44px;\n  justify-content: flex-start;\n  position: relative;\n}\n#card-glow [role=\"switch\"]::before {\n  content: \"\";\n  height: 24px;\n  width: 100%;\n  border-radius: 99px;\n  background: var(--line);\n}\n#card-glow [role=\"switch\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 3px;\n  width: 18px;\n  height: 18px;\n  border-radius: 50%;\n  background: var(--ink);\n  box-shadow: var(--shadow);\n}\n#card-glow [aria-checked=\"true\"]::before {\n  background: var(--accent);\n}\n#card-glow [aria-checked=\"true\"]::after {\n  background: var(--on-accent);\n  translate: 20px 0;\n}\n#card-glow label {\n  margin-top: auto;\n  gap: 12px;\n}\n#card-glow input {\n  flex: 1;\n  width: 0;\n  min-width: 0;\n  height: 30px;\n  margin: 0;\n  padding: 0;\n  cursor: pointer;\n  border: 0;\n  appearance: none;\n  box-shadow: none;\n  border-radius: 6px;\n  background: linear-gradient(\n      to right,\n      var(--accent) 0 var(--progress),\n      var(--line) var(--progress) 100%\n    )\n    center / 100% 6px no-repeat;\n}\n#card-glow input:focus-visible {\n  outline: 2px solid var(--accent);\n  outline-offset: 2px;\n}\n#card-glow input::-webkit-slider-thumb {\n  appearance: none;\n  width: 17px;\n  height: 17px;\n  background: var(--accent);\n  border: 2px solid var(--surface);\n  box-shadow: var(--shadow);\n  border-radius: 50%;\n}\n#card-glow input::-moz-range-thumb {\n  width: 14px;\n  height: 14px;\n  background: var(--accent);\n  border: 2px solid var(--surface);\n  box-shadow: var(--shadow);\n  border-radius: 50%;\n}\n#card-glow input:disabled {\n  cursor: default;\n  opacity: 0.5;\n}\n#card-glow input:disabled::-webkit-slider-thumb {\n  opacity: 0;\n}\n#card-glow input:disabled::-moz-range-thumb {\n  opacity: 0;\n}\n.dsx-period {\n  display: flex;\n  margin-left: auto;\n  padding: 2px;\n  border-radius: 99px;\n  background: color-mix(in srgb, var(--ink) 8%, transparent);\n}\n.dsx-period button {\n  min-height: 28px;\n  font-size: 12px;\n  padding-inline: 11px;\n  font-weight: 500;\n}\n.dsx-period [aria-pressed=\"true\"] {\n  background: var(--surface);\n  box-shadow: var(--shadow);\n}\n.dsx-bars {\n  display: flex;\n  align-items: end;\n  gap: 6px;\n  height: 46px;\n  margin-top: auto;\n}\n.dsx-bars i {\n  flex: 1;\n  border-radius: 5px;\n  background: color-mix(in srgb, var(--primary) 32%, transparent);\n}\n.dsx-bars i:last-child {\n  background: var(--primary);\n}\n#card-texture .dsx-face {\n  overflow: hidden;\n  background: linear-gradient(\n    110deg,\n    var(--dc-flat) 20%,\n    color-mix(in srgb, var(--chart-2) 14%, var(--dc-flat))\n  );\n}\n.dsx-foil {\n  position: absolute;\n  z-index: -1;\n  right: 0;\n  top: 0;\n  width: 70%;\n  height: 100%;\n  fill: none;\n  stroke: var(--chart-2-ink);\n  stroke-width: 0.8px;\n  opacity: 0.85;\n  mask-image: linear-gradient(105deg, transparent 18%, currentColor 97%);\n}\n#card-texture button {\n  width: 34px;\n  background: color-mix(in srgb, var(--surface) 85%, transparent);\n}\n.dsx-ref {\n  font:\n    500 13px/24px ui-monospace,\n    monospace;\n  letter-spacing: 1px;\n  margin-top: auto;\n}\n#card-integrated .dsx-face {\n  overflow: hidden;\n}\n.dsx-plot {\n  position: absolute;\n  inset: auto 0 0;\n  height: 52%;\n  display: flex;\n}\n.dsx-chart {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  color: var(--accent);\n  pointer-events: none;\n}\n.dsx-plot button {\n  position: relative;\n  flex: 1;\n  min-width: 0;\n  align-items: end;\n  padding-bottom: 10px;\n  font-size: 11px;\n  white-space: nowrap;\n  color: color-mix(in srgb, var(--ink) 45%, var(--muted));\n}\n.dsx-plot button:is(:hover, :active) {\n  background: none;\n  box-shadow: none;\n}\n.dsx-plot button:focus-visible {\n  outline-offset: -4px;\n}\n.dsx-plot button[data-active]::before {\n  content: \"\";\n  position: absolute;\n  inset: var(--point) auto 28px 50%;\n  border-left: 1px dashed var(--accent);\n}\n.dsx-plot button[data-active]::after {\n  content: \"\";\n  position: absolute;\n  left: 50%;\n  top: var(--point);\n  translate: -50% -50%;\n  height: 8px;\n  width: 8px;\n  border-radius: 50%;\n  background: var(--accent);\n  border: 2px solid var(--dc-flat);\n  box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent) 20%, transparent);\n}\n@media (prefers-reduced-motion: no-preference) {\n  .dsx-emission,\n  #card-glow .dsx-face::before,\n  #card-glow [role=\"switch\"]::after,\n  .dsx-grid button svg {\n    transition:\n      opacity 0.2s,\n      translate 0.18s,\n      rotate 0.22s;\n  }\n}\n@container surface (max-width:950px) {\n  .dsx-grid {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n}\n@container surface (max-width:630px) {\n  .dsx-grid {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\n\n@media (forced-colors: active) {\n  .dsx-grid .dsx-face,\n  .dsx-grid button {\n    outline: 1px solid ButtonText;\n  }\n  #card-glow input {\n    appearance: auto;\n  }\n  #card-glow [aria-checked=\"true\"]::after {\n    background: Highlight;\n  }\n  .dsx-bars i,\n  .dsx-meter i[data-free] {\n    background: CanvasText;\n  }\n}\n\n/* Standalone metric content keeps the six original skins, independent of the\n   dispatch desk fixture. The grid consumes the height allocated by the host. */\n.dc-stage:has(> .dsx-content),\n.dsx-grid.dsx-content {\n  height: 100%;\n  grid-template-columns: minmax(0,1fr);\n}\n.dsx-grid.dsx-content article {\n  grid-template-rows: 1fr;\n  overflow-wrap: anywhere;\n}\n.dsx-content .dsx-value { flex-wrap: wrap; }\n.dsx-content .dsx-value strong { font-size: clamp(22px,10cqi,42px); }\n.dsx-content .dsx-bars { gap: clamp(2px,1cqi,6px); }\n.dsx-content .dsx-command {\n  margin-top: auto;\n  align-self: start;\n  white-space: normal;\n  max-width: 100%;\n  font-size: 13px;\n  gap: 8px;\n}\n.dsx-content #card-texture .dsx-command { width: auto; padding-inline: 10px; }\n.dsx-content #card-solid .dsx-command { align-self: stretch; }\n.dsx-content #card-cutout .dsx-car { min-height: calc(var(--cut) - var(--dc-pad)); }\n.dsx-content #card-cutout .dsx-command::after { content: \"\"; position: absolute; inset: 0; }\n.dsx-content #card-cutout .dc-entry { pointer-events: none; }\n.dsx-content #card-integrated .dsx-plot {\n  position: relative;\n  margin: auto calc(-1 * var(--dc-pad)) calc(-1 * var(--dc-pad));\n  min-height: 72px;\n  height: auto;\n  flex: 1;\n}";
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
// Finance uses the actual Orbit ledger. The service desk is a separate local shift sample.
const orbitCardLibrary = (() => {
  const ph = Scene.icon;
  // Single-card hosts create a new instance of this same library per mount.
  const props = typeof originalProps === "undefined" ? {} : originalProps;
  const standalone = typeof originalEmit === "function";
  const emit = (type, detail) => {
    if (standalone && !props.disabled && !props.readOnly) originalEmit(type, detail);
  };
  const safe = (value) => Scene.escape(String(value ?? ""));
  const validKey = (id) => Number.isFinite(id) || (typeof id === "string" && id.trim() !== "");
  const keyed = (rows) =>
    rows.every((r) => validKey(r?.id)) && new Set(rows.map((r) => r.id)).size === rows.length;
  const validNumber = (value) => Number.isFinite(value) && value >= 0;
  const validSeries = (values) => Array.isArray(values) && values.length && values.every(validNumber);
  const start =
    Number.isInteger(props.startHour) && props.startHour >= 0 && props.startHour <= 23
      ? props.startHour
      : 7;
  const unit = props.unit ?? "件";

  const patterns = [
    ["solid", "纯色强调卡", "任务分派", "待分派运单 物流 派车", "Package"],
    ["cutout", "异形结构卡", "快捷切换", "空闲车辆 物流 选车 凹角", "Layers3"],
    ["glow", "局部光晕卡", "设备控制", "月台照明 亮度 开关 灯光", "Lightbulb"],
    ["gradient", "柔和渐变卡", "周期对比", "运输收入 柱状图 切换", "ChartColumn"],
    ["texture", "纹理装饰卡", "账户摘要", "结算账单 隐私 金额", "Wallet"],
    ["integrated", "内容融合卡", "分时趋势", "入库 货量 面积图", "ChartSpline"],
  ];
  const items = [
    ...patterns.map(([key, title, use, terms, icon]) => ["card-" + key, title, use + " " + terms, icon]),
    ["dc-money", "回款入口卡", "金额 总览 凹角 下钻 财务 KPI", "Wallet"],
    ["dc-volume", "微趋势卡", "接待会话 折线 火花线", "ChartSpline"],
    ["dc-flag", "重点指标卡", "超时 待接手 高优先级", "CircleAlert"],
    ["dc-capacity", "容量刻度卡", "负载 坐席 占用率 分段 进度", "ChartColumn"],
    ["dc-wait", "点阵时段卡", "等待时间 时长 分时 响应", "Timer"],
    ["dc-summary", "AI 摘要卡", "丝带 流线 交接 队列 洞察 处理", "MessageSquare"],
  ].map(([id, title, keywords, icon]) => ({ id, title, keywords, icon }));

  // Explicit content binds business-neutral data before any demo fixtures exist.
  if (Object.hasOwn(props, "content"))
    return portableView(props,renderMetric,bindMetrics);
  // Reuse each surface and its measuring logic, without initializing the
  // fleet, service desk or example payment ledger.
  function businessMetric(id,c,{text,key,records,command,visible}){
    if(!key(c.label))throw TypeError("请提供标题");
    const open=r=>r.action?.readOnly===true && c.navigate!==false ? command(r) : null;
    const stage=body=>`<div class="dc-stage" style="overflow-wrap:anywhere">${body}</div>`;
    const tile=body=>stage(`<div class="dc-overview" style="grid-template-columns:minmax(0,1fr)">${body}</div>`);
    const empty=stage('<div class="dc-tile" role="status">暂无数据</div>');
    const unit=text(c.unit);
    if(id==="dc-capacity"){
      if(!validNumber(c.value)||!validNumber(c.capacity)||!c.capacity||c.value>c.capacity)
        throw RangeError("容量必须大于零且不能小于用量");
      return tile(capacityCard({used:c.value,capacity:c.capacity,label:c.label,unit:c.unit??""},true));
    }
    if(id==="dc-flag"){
      if(!Number.isSafeInteger(c.value)||c.value<0||!key(c.id))throw TypeError("计数需要稳定键和非负整数");
      const a=open(c);
      return tile(`<button ${a?.attrs??'type="button" tabindex="-1" style="cursor:default"'} class="dc-tile" id="dc-flag" ${c.value===0?"data-clear":""}>
        <span class="dc-line"><i>${metricIcon("timer")}</i>${a?`<span>${a.label} ${ph("arrow-right",14)}</span>`:""}</span>
        <span>${text(c.label)}</span><strong>${String(c.value).padStart(2,"0")}</strong><small>${text(c.note)}</small></button>`);
    }
    if(id==="dc-volume"||id==="dc-wait"){
      const s=c.series;
      if(!Array.isArray(s)||s.length>31||!s.every(p=>key(p?.label)&&validNumber(p.value)&&visible(p)))
        throw TypeError("请提供最多31个按序可见的非负读数");
      if(!s.length)return empty;
      const points=s.map(p=>p.value), max=Math.max(...points);
      if(id==="dc-volume"){
        if(c.additive===false)throw TypeError("不可加总的指标不能显示累计量");
        const sum=points.reduce((a,b)=>a+b,0);
        if(!Number.isFinite(sum))throw RangeError("累计量超出范围");
        return tile(`<section class="dc-tile" id="dc-volume" tabindex="-1" aria-label="${text(c.label)}">
          <div class="dc-line"><i>${metricIcon("chart-bar")}</i><small>${text(s[0].label)} – ${text(s.at(-1).label)}</small></div>
          <span>${text(c.label)}</span><strong>${sum.toLocaleString("zh-CN",{maximumFractionDigits:12})}<em>${unit}</em></strong>
          <small>峰值 ${max} ${unit} · ${text(s[points.indexOf(max)].label)}</small>${s.length>1?spark(points.map(v=>[v,0]),true):""}</section>`);
      }
      const last=s.at(-1);
      return stage(`<section id="dc-wait" class="dc-tile" aria-label="${text(c.label)}">
      <div class="dc-line"><h3>${text(c.label)}</h3><small>峰值 ${max} ${unit}</small></div>
      <div class="dc-clock"><strong>${last.value}</strong><span>${unit}<small>${text(last.label)}</small></span></div>
      <div class="dc-dots" style="grid-template-columns:repeat(${s.length},minmax(28px,1fr));overflow-x:auto" role="group" aria-label="${text(c.label)}">
      ${s.map((r,i)=>`<button type="button" data-reading="${i}" aria-pressed="${r===last}" aria-label="${text(r.label)} · ${r.value} ${unit}">
        <span aria-hidden="true">${Array.from({length:max?Math.ceil(r.value/max*12):0},(_,k)=>`<i style="--tone:${(1-k/16).toFixed(2)}"></i>`).join("")}</span>
        <small>${text(r.label)}</small></button>`).join("")}</div></section>`);
    }
    if(!Array.isArray(c.rows))throw TypeError("缺少记录");
    const entries=records(c.rows.map(r=>({...r,label:r?.title??r?.label})));
    if(!entries.length)return empty;
    if(id==="dc-money"){
      if(!entries.every(r=>validNumber(r.value)))throw TypeError("需要非负分组数据");
      return stage(`<div id="dc-money" role="group" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))" aria-label="${text(c.label)}">${money(entries,open,unit)}</div>`);
    }
    if(id!=="dc-summary")throw TypeError("未知的指标原件");
    const current=entries.find(r=>r.id===c.selectedId)??entries.find(r=>!r.disabled&&!r.busy)??entries[0];
    const lines=entries.map(r=>{
      const a=open(r), sub=[r.owner,r.status].filter(v=>v!=null).join(" · ");
      return `<button ${a?.attrs??'type="button"'+(r.disabled||r.busy?" disabled":"")} data-overview="${text(r.description)}" aria-pressed="${current===r}" aria-controls="dc-reason">
       <i aria-hidden="true"></i><span><b>${text(r.label)}</b><small>${text(sub)}</small></span><span class="dc-age">${text(r.time)}</span></button>`;
    }).join("");
    return stage(`<section id="dc-summary" aria-label="${text(c.label)}"><div class="dc-line"><h3>${ph("stack",21)}${text(c.label)}</h3><small>${text(c.subtitle)}</small></div>
      <div class="dc-hero"><strong>${String(entries.length).padStart(2,"0")}</strong><span>${unit||"条记录"}</span></div>
      ${ribbon()}<div class="dc-queue" role="group" aria-label="${text(c.label)}">${lines}</div><p id="dc-reason">${text(current.description)}</p></section>`);
  }
  function bindMetrics(root){
    const nodes=[...root.querySelectorAll("button[data-reading],button[data-overview]")];
    function select({currentTarget:el}){
      if(el.disabled||props.disabled||props.busy||props.content.busy||props.content.disabled)return;
      nodes.forEach(b=>b.setAttribute("aria-pressed",String(b===el)));
      if(el.hasAttribute("data-reading")){
        const r=props.content.series[Number(el.dataset.reading)];
        root.querySelector(".dc-clock strong").textContent=r.value;
        root.querySelector(".dc-clock small").textContent=r.label;
      }else root.querySelector("#dc-reason").textContent=el.dataset.overview;
    }
    nodes.forEach(b=>b.addEventListener("click",select));
    return ()=>nodes.forEach(b=>b.removeEventListener("click",select));
  }
  function renderMetric(id,c,tools) {
    if(id.startsWith("dc-"))return businessMetric(id,c,tools);
    const {text,key,command}=tools;
    if (!patterns.some(([kind]) => id === "card-" + kind))
      throw TypeError("此卡片未定义 content 接口");
    if (!key(c.label) || !key(c.value) || (c.id != null && !key(c.id)))
      throw TypeError("指标需要 label、value 和可选的有效 id");
    const action = command(c);
    const cutout = id === "card-cutout", glow = id === "card-glow";
    const caption = c.note == null ? "" : `<span class="dsx-caption">${text(c.note)}</span>`;
    let suffix = text(c.unit), meter = "", plot = "", power = 0.8;
    if (c.capacity != null) {
      if (!(cutout || glow) || !validNumber(c.capacity) || c.capacity === 0 ||
          !validNumber(c.value) || c.value > c.capacity)
        throw RangeError("刻度仅用于异形与光晕卡，须满足 0 ≤ value ≤ capacity 且 capacity > 0");
      power = c.value / c.capacity;
      suffix = `/ ${text(c.capacity)} ${suffix}`;
      const ticks = Number.isInteger(c.capacity) ? Math.min(c.capacity, 24) : 24;
      meter = `<span class="dsx-meter" aria-hidden="true">${Array.from({length:ticks}, (_,i) =>
        `<i${i < Math.round(power * ticks) ? " data-free" : ""}></i>`).join("")}</span>`;
    }
    if (id === "card-gradient" || id === "card-integrated") {
      if (!Array.isArray(c.series) || !c.series.length || c.series.length > 31 ||
          !c.series.every(p => key(p?.label) && validNumber(p.value)))
        throw TypeError("趋势需要 1 至 31 个含 label 和非负 value 的观测点");
      const points = c.series.map(p => p.value);
      const peak = Math.max(...points) || 1;
      const summary = text(c.series.map(p => p.label + " " + p.value).join("、"));
      plot = id === "card-gradient"
        ? `<div class="dsx-bars" role="img" aria-label="${summary}">${points.map(v =>
          `<i style="height:${v / peak * 100}%"></i>`).join("")}</div>`
        : `<div class="dsx-plot" role="img" aria-label="${summary}">${curveSvg(points, i => 100 - points[i] / peak * 82)}</div>`;
    } else if (c.series != null) throw TypeError("序列仅适用于渐变卡和融合卡");
    const button = action
      ? `<button ${action.attrs} class="dsx-command">${action.label} ${cutout ? "" : ph("arrow-right",16)}</button>`
      : "";
    const corner = cutout
      ? `<span class="dc-skin" aria-hidden="true"><i></i></span><span class="dsx-car">${button}</span><span aria-hidden="true" class="dc-entry">${ph(action ? "arrow-up-right" : "chart-bar",22)}</span>`
      : button;
    return `<div class="dc-stage"><div class="dsx-grid dsx-content">
      <article id="${id}" aria-label="${text(c.label)}"><div class="dsx-face" style="--power:${power}">
        ${id === "card-texture" ? bankPattern() : ""}
        <div class="dsx-head">${text(c.label)}</div>
        <div class="dsx-value"><strong>${text(c.value)}</strong>${suffix ? `<span>${suffix}</span>` : ""}</div>
        ${caption}${meter}${corner}${plot}
      </div></article></div></div>`;
  }

  // Completed 1-hour intervals. The weighted average is computed from sessions, not samples.
  // Daily counts are a separate contract. Never infer a time unit from the array length.
  const daily = props.daily != null;
  if (daily && (props.hours != null || !Array.isArray(props.daily) ||
      props.daily.length > 31 || !props.daily.every(validNumber)))
    throw new TypeError("请单独提供最多 31 天的非负数量");
  const hours = daily ? props.daily.map(value => [value, 0]) : props.hours ?? [
    [38, 3],
    [61, 5],
    [87, 7],
    [115, 9],
    [92, 6],
    [72, 4],
    [86, 5],
    [129, 10],
    [146, 12],
    [112, 8],
    [98, 7],
    [76, 4],
    [93, 6],
    [68, 4],
    [41, 3],
  ];
  const cases = props.cases?.map((r) => [r.customer, r.label, r.age, r.note]) ?? [
    ["松果科技", "发票抬头变更", "21 分钟", "发票尚未开具，待核对新的开票信息。"],
    ["折线实验室", "续费后席位未更新", "18 分钟", "客户已续费，需核对授权席位与同步记录。"],
    ["方糖创意", "账单金额差异", "16 分钟", "请对照本月增购明细核实差额。"],
  ];
  if (
    !Array.isArray(hours) ||
    hours.length > (daily ? 31 : 24) ||
    !hours.every((h) => Array.isArray(h) && validNumber(h[0]) && Number.isSafeInteger(h[1]) && h[1] >= 0)
  )
    throw new TypeError("分时数据应包含非负数量和整分钟");
  const total = hours.reduce((n, [v]) => n + v, 0);
  const mean = total ? hours.reduce((n, [v, t]) => n + v * t, 0) / total : null;
  const peak = hours.reduce((max, row, i) => (row[1] > hours[max][1] ? i : max), 0);
  const stamp = (i) => ((i + start) % 24).toString().padStart(2, "0") + ":00";
  const padded = (n) => String(n).padStart(2, "0");
  function ledger() {
    return (
      props.items ??
      Object.entries(paymentTypes).map(([id, name], i) => {
        const rows = receipts.filter((r) => r.day > -30 && (id === "all" || r.type === id));
        const prior = receipts.filter(
          (r) => r.day <= -30 && r.day > -60 && (id === "all" || r.type === id),
        );
        return {
          id,
          label: i ? name + "回款" : "全部回款",
          value: sumAmounts(rows),
          count: rows.length,
          previous: sumAmounts(prior),
        };
      })
    );
  }
  function money(entries=ledger(),open,unit) {
    const disabled = !keyed(entries);
    return entries
      .map(({ id, label, count, value, previous, note }, i) => {
        const diff =
          Number.isFinite(value) && Number.isFinite(previous) && previous > 0
            ? (value / previous - 1) * 100
            : null;
        const delta =
          diff === null
            ? "—"
            : `${ph(diff < 0 ? "arrow-down-right" : "arrow-up-right", 15)}${Math.abs(diff).toFixed(1)}%`;
        const selected = props.selectedId == null ? "" : ` aria-pressed="${id === props.selectedId}"`;
        const attrs=open ? open(entries[i])?.attrs ?? 'type="button" tabindex="-1" style="cursor:default"' : 'type="button"';
        return `<button ${attrs} data-dc-type="${safe(id)}" data-entry="${i}" title="查看${safe(label)}明细" class="dc-account"${selected}${disabled ? " disabled" : ""}>
        <span class="dc-skin" aria-hidden="true"><i></i></span><span class="dc-entry">${ph("arrow-up-right", 22)}</span>
        <span class="dc-name">${safe(label)}${validNumber(count) ? `<small>${count} 笔</small>` : ""}</span>
        <strong>${Number.isFinite(value) ? open ? value.toLocaleString("zh-CN",{maximumFractionDigits:12})+" "+unit : currency(value) : "—"}</strong>
        ${diff !== null || !open && !props.items ? `<span class="dc-change"><b>${delta}</b><span>较上期</span></span>` : note ? `<span class="dc-change">${safe(note)}</span>` : ""}
      </button>`;
      })
      .join("");
  }
  function spark(source, normalized) {
    const pointsIn = source ?? hours;
    const step = 140 / Math.max(1, pointsIn.length - 1);
    const scale = Math.min((normalized ?? daily) ? Infinity : 0.36, 60 / Math.max(1, ...pointsIn.map(([v]) => v)));
    const points = pointsIn.map(([v], i) => [i * step, 62 - v * scale]);
    const path =
      points.length === 1
        ? `M0 ${points[0][1]}H140`
        : points.reduce(
            (d, [x, y], i) =>
              i
                ? d + ` C${x - step / 2} ${points[i - 1][1]},${x - step / 2} ${y},${x} ${y}`
                : `M${x} ${y}`,
            "",
          );
    return `<svg viewBox="-1 0 142 63" aria-hidden="true" preserveAspectRatio="none">
      <defs><linearGradient id="dc-af" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".19"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      <path d="${path}L140 63H0Z" fill="url(#dc-af)"/><path d="${path}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round"/>
    </svg>`;
  }
  // Uneven spacing at the fold gives the lines depth without an illustration or glow.
  function ribbon() {
    const strands = Array.from({ length: 18 }, (_, i) => {
      const t = i / 17;
      const opacity = 0.32 + 0.58 * Math.sin(Math.PI * t) ** 0.7;
      const points = [
        -16,
        40 + 58 * t,
        96,
        41 + 98 * t,
        120 + 10 * t,
        169 - 173 * t,
        254 - 44 * t,
        74 - 52 * t,
        384 - 65 * t,
        10 + 137 * t,
        489,
        86 - 53 * t,
      ].map(Math.round);
      return `<path opacity="${opacity.toFixed(2)}" d="M${points.slice(0, 2).join(" ")} C${points.slice(2, 8).join(" ")} S${points.slice(8).join(" ")}"/>`;
    });
    return `<svg class="dc-ribbon" viewBox="0 0 460 128" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="dc-thread" gradientUnits="userSpaceOnUse" x1="0" x2="460">
          <stop stop-color="var(--dc-thread)" stop-opacity="0"/>
          <stop offset=".26" stop-color="var(--accent)" stop-opacity=".67"/>
          <stop offset=".48" stop-color="var(--dc-tint)"/>
          <stop offset=".67" stop-color="var(--accent)" stop-opacity=".92"/>
          <stop offset=".84" stop-color="var(--dc-thread)" stop-opacity=".56"/>
          <stop offset="1" stop-color="var(--dc-thread)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <g class="dc-strands" stroke="url(#dc-thread)" stroke-width="1.1">${strands.join("")}</g>
    </svg>`;
  }
  function waiting() {
    const max = Math.max(12, hours[peak][1]);
    return `<section id="dc-wait" class="dc-tile" tabindex="-1" aria-label="${safe(props.label ?? "分时首次响应")}">
      <div class="dc-line"><h3>${safe(props.label ?? "首次响应时长")}</h3><small>高峰 ${stamp(peak)} · ${hours[peak][1]} 分钟</small></div>
      <div class="dc-clock"><strong>${mean == null ? "—" : mean.toFixed(1)}</strong><span>分钟<small>今日平均</small></span>
        <div class="dc-controls">
          <button type="button" data-dc-step="-1" aria-label="上一小时">${icon("ChevronLeft", 15)}</button>
          <output aria-live="off"></output>
          <button type="button" data-dc-step="1" aria-label="下一小时">${icon("ChevronRight", 15)}</button>
        </div></div>
      <div class="dc-dots" style="grid-template-columns:repeat(${hours.length},minmax(${hours.length > 15 ? "16px" : "0"},1fr))${hours.length > 15 ? ";overflow-x:auto" : ""}" role="group" aria-label="按小时查看平均首次响应时长">
      ${hours
        .map(
          (
            [v, t],
            i,
          ) => `<button type="button" data-dc-hour="${i}" aria-pressed="false" aria-label="${stamp(i)}，平均 ${t} 分钟，接待 ${v} 次">
          <span aria-hidden="true">${Array.from({ length: Math.ceil(t * (12 / max)) }, (_, k) => `<i style="--tone:${(1 - k / 16).toFixed(2)}"></i>`).join("")}</span>
          <small>${stamp(i).slice(0, 2)}</small></button>`,
        )
        .join("")}
      </div></section>`;
  }
  function queue() {
    return `<section id="dc-summary" tabindex="-1" aria-label="${safe(props.label ?? "值班摘要")}">
      <div class="dc-line"><h3>${ph("stack", 21)}${safe(props.label ?? "AI 值班摘要")}</h3><small>${safe(props.subtitle ?? (props.cases ? "" : "模拟摘要"))}</small></div>
      <div class="dc-hero"><strong>${padded(cases.length)}</strong><span>条超时会话<small>等待接手</small></span></div>
      ${ribbon()}
      <div class="dc-queue" role="group" aria-label="选择超时会话">
      ${cases
        .map(
          (
            [who, what, when],
            i,
          ) => `<button type="button" data-dc-case="${i}" aria-pressed="${i === 0}" aria-controls="dc-reason">
        <i aria-hidden="true"></i><span><b>${safe(what)}</b><small>${safe(who)}</small></span><span class="dc-age">${safe(when)}</span></button>`,
        )
        .join("")}
      </div>
      <p id="dc-reason">${safe(cases[0]?.[3])}</p>
      <div class="dc-bar"><button type="button" data-dc-claim></button><span role="status"></span></div>
    </section>`;
  }

  // The queue and vehicle picker share a single shift. Other panels are readouts
  // for the same depot, independent of dispatches that have not left yet.
  const inbound = props.values ?? [126, 189, 154, 218, 248, 183, 202, 279, 232];
  const busiest = inbound.indexOf(Math.max(...inbound));
  const revenue = props.revenue ?? [
    [7200, 8100, 6900, 8200, 9600, 8800, 11800],
    [27140, 39600, 32200, 58400, 43200, 51800],
  ];
  const account = props.amount ?? "¥26,840.00";
  const reference = props.reference ?? (props.amount == null ? "HZ · 1182 · 0836" : "");
  const fleetSize = props.fleetSize ?? (props.fleet ? props.fleet.length : 6);

  function lamp() {
    return `<svg class="dsx-lamp" viewBox="0 0 150 147" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      <defs>
        <linearGradient id="dsx-metal">
          <stop stop-color="var(--dsx-dark)"/><stop offset=".14" stop-color="var(--dsx-rim)"/>
          <stop offset=".35" stop-color="var(--dsx-metal)"/><stop offset=".8" stop-color="var(--dsx-dark)"/>
          <stop offset="1" stop-color="var(--dsx-metal)"/>
        </linearGradient>
        <linearGradient id="dsx-beam" x2="0" y2="1">
          <stop stop-color="var(--dsx-light)" stop-opacity=".43"/><stop offset="1" stop-color="var(--dsx-light)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="M75 0V29" stroke="var(--dsx-metal)" stroke-width="2"/>
      <rect x="67" y="27" width="16" height="17" rx="4" fill="url(#dsx-metal)"/>
      <path d="M35 77a40 40 0 0 1 80 0Z" fill="url(#dsx-metal)"/>
      <ellipse cx="75" cy="77" rx="40" ry="5" fill="var(--dsx-metal)"/>
      <g class="dsx-emission"><path d="M37 77h76l37 70H0Z" fill="url(#dsx-beam)"/>
      <ellipse cx="75" cy="77" rx="39" ry="4" fill="var(--dsx-light)" /></g>
    </svg>`;
  }
  function bankPattern() {
    return `<svg class="dsx-foil" viewBox="0 0 240 208" preserveAspectRatio="none" aria-hidden="true">
      ${Array.from(
        { length: 61 },
        (_, i) =>
          `<path d="M${42 + i * 4} -2 C${310 - i * 3} ${45 + i}, ${185 + i} ${175 - i * 2}, ${6 + i * 3.6} 211"/>`,
      ).join("")}</svg>`;
  }
  function curveSvg(points, y, sample = false) {
    // Smooth each interval with horizontal tangents, passing through every sample.
    const step = 360 / points.length;
    const x = (i) => step * (i + 0.5);
    let curve = `M-30 ${sample ? 104 : y(0)} Q0 ${y(0)} ${x(0)} ${y(0)}`;
    for (let i = 1; i < points.length; i++) {
      const m = x(i) - step / 2;
      curve += ` C${m} ${y(i - 1)} ${m} ${y(i)} ${x(i)} ${y(i)}`;
    }
    curve += ` Q360 ${y(points.length - 1)} 385 ${sample ? 59 : y(points.length - 1)}`;
    return `<svg viewBox="0 0 360 130" preserveAspectRatio="none" class="dsx-chart" aria-hidden="true">
        <defs><linearGradient id="dsx-area" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".4"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
        <path d="${curve} V140H-30Z" fill="url(#dsx-area)"/>
        <path d="${curve}" fill="none" stroke="currentColor" stroke-width="2.3" vector-effect="non-scaling-stroke"/>
      </svg>`;
  }
  function arrivalChart() {
    const y = props.values
      ? (i) => 100 - inbound[i] * (82 / Math.max(1, ...inbound))
      : (i) => 100 - (inbound[i] - 100) * 0.45;
    const interval = Math.max(3, Math.ceil(inbound.length / 4));
    return `<div class="dsx-plot" role="group" aria-label="${safe(props.label ?? "入库时段")}">
      ${curveSvg(inbound, y, true)}
      ${inbound.map((v, i) => `<button type="button" data-hour-index="${i}" style="--point:${(y(i) * 100) / 130}%" aria-pressed="${i === busiest}" aria-label="${stamp(i)} ${safe(props.label ?? "入库")} ${v} ${safe(unit)}" tabindex="${i === busiest ? 0 : -1}"><span>${i % interval === Math.floor(interval / 2) && (inbound.length - i) * 2 >= interval ? stamp(i) : ""}</span></button>`).join("")}
    </div>`;
  }
  function showcase(only) {
    const bodies = {
      solid: () => `<div class="dsx-face">
        <div class="dsx-head">${ph("package", 19)}${safe(props.label ?? "待分派运单")}<button type="button" data-recall>撤销</button></div>
        <div class="dsx-value"><strong></strong><span>单</span></div>
        <span class="dsx-caption" role="status"></span>
        <button type="button" data-send${only ? "" : ' aria-controls="card-cutout"'}></button>
      </div>`,
      cutout: () => `<button type="button" class="dsx-face"${only ? "" : ' aria-controls="card-solid"'}>
        <span class="dc-skin" aria-hidden="true"><i></i></span>
        <span class="dsx-head">${ph("truck", 19)}${safe(props.label ?? "空闲车辆")}</span>
        <span class="dsx-value"><strong></strong><span> / ${fleetSize} 辆</span></span>
        <span class="dsx-meter" aria-hidden="true">${"<i></i>".repeat(Math.min(32, fleetSize))}</span>
        <span class="dsx-car"></span><span class="dc-entry">${ph("arrows-clockwise", 22)}</span>
      </button>`,
      glow: () => `<div class="dsx-face">
        ${lamp()}<div class="dsx-head">${safe(props.label ?? "月台照明")}<button type="button" role="switch" aria-checked="true" aria-label="${safe(props.label ?? "月台照明")}"></button></div>
        <div class="dsx-value"><strong>68</strong><span>%</span></div>
        <span class="dsx-caption">${safe(props.note ?? "3 号月台 · 亮度")}</span>
        <label>${ph("sun-dim", 18)}<input type="range" min="1" max="100" value="68" aria-label="${safe(props.note ?? "月台亮度")}">${ph("sun", 20)}</label>
      </div>`,
      gradient: () => `<div class="dsx-face">
        <div class="dsx-head">${safe(props.label ?? "运输收入")}<span class="dsx-period"><button type="button">本周</button><button type="button">本月</button></span></div>
        <div class="dsx-value"><strong></strong></div>
        <span class="dsx-caption"></span>
        <div class="dsx-bars" role="img"></div>
      </div>`,
      texture: () => `<div class="dsx-face">
        ${bankPattern()}<div class="dsx-head">${ph("wallet", 19)}${safe(props.label ?? "待结算运费")}<button type="button" aria-label="隐藏结算信息">${ph("eye", 18)}</button></div>
        <div class="dsx-value"><strong>${safe(account)}</strong></div>
        <span class="dsx-caption">${safe(props.note ?? (props.amount == null ? "11 月账单 · 19 笔" : ""))}</span>
        <span class="dsx-ref">${safe(reference)}</span>
      </div>`,
      integrated: () => `<div class="dsx-face">
        <div class="dsx-head">${safe(props.label ?? "分时入库")}<span></span></div>
        <div class="dsx-value"><strong></strong><span>${safe(unit)}</span></div>
        ${arrivalChart()}
      </div>`,
    };
    return `<div class="dsx-grid"${only ? ' style="grid-template-columns:minmax(0,1fr)"' : ""}>${patterns
      .filter(([key]) => !only || only === "card-" + key)
      .map(
        ([key, title, use]) =>
          `<article id="card-${key}" tabindex="-1" ${only && props.showTitle === false ? `aria-label="${title}" style="grid-template-rows:1fr"` : `aria-labelledby="card-${key}-heading"`}>
        ${only && props.showTitle === false ? "" : `<h4 id="card-${key}-heading">${title}<span>${use}</span></h4>`}${bodies[key]()}
      </article>`,
      )
      .join("")}</div>`;
  }
  function bindShowcase(one, find) {
    const picker = one("#card-cutout button"),
      assign = one("[data-send]"),
      undo = one("[data-recall]");
    if (picker || assign) {
      const jobs =
        props.jobs ??
        (props.fleet
          ? []
          : ["HZ-0732 · 宁波北仑", "HZ-0741 · 嘉兴桐乡", "HZ-0758 · 苏州吴中"].map((label) => ({
              id: label,
              label,
            })));
      const fleet =
        props.fleet?.slice() ??
        (props.jobs
          ? []
          : ["陈悦 · 浙 A 3682K", "王彬 · 浙 A 6791L", "沈亮 · 浙 A 1307M"].map((label) => ({
              id: label,
              label,
            })));
      const assigned = [];
      const controlled = props.fleet != null || props.jobs != null;
      function dispatch() {
        const left = fleet.length,
          pending = jobs.length - assigned.length;
        if (assign) {
          one("#card-solid strong").textContent = padded(pending);
          one("#card-solid .dsx-caption").textContent =
            jobs[assigned.length]?.label ?? "本批运单已全部分派";
          undo.disabled = !assigned.length;
          assign.disabled = !left || !pending || !keyed(jobs) || !keyed(fleet);
          assign.innerHTML = !pending
            ? `${ph("check", 16)} 分派完成`
            : left
              ? `分派给 ${safe(String(fleet[0].label).split(" · ")[0])} ${ph("arrow-right", 17)}`
              : "暂无可用车辆";
        }
        if (picker) {
          one("#card-cutout strong").textContent = padded(left);
          picker.disabled = left < 2 || !keyed(fleet);
          one(".dsx-car").textContent = left
            ? fleet[0].label + (left > 1 ? " · 换车" : "")
            : "本班车辆均已安排";
          const free = fleetSize > 32 ? Math.round((32 * left) / fleetSize) : left;
          find("#card-cutout .dsx-meter i").forEach((bar, i) =>
            bar.toggleAttribute("data-free", i < free),
          );
        }
      }
      function updateFleet() {
        dispatch();
        if (picker) orbitCue(one(".dsx-car"), "value");
        if (assign) orbitCue(assign, "value");
      }
      if (picker)
        picker.onclick = () => {
          fleet.push(fleet.shift());
          updateFleet();
          emit("select", { id: fleet[0].id });
        };
      if (assign)
        assign.onclick = () => {
          const detail = { id: jobs[assigned.length].id, vehicle: fleet[0].id };
          if (!controlled) {
            assigned.push(fleet.shift());
            updateFleet();
            if (assign.disabled) undo.focus();
          }
          emit("request", detail);
        };
      if (undo)
        undo.onclick = () => {
          fleet.unshift(assigned.pop());
          updateFleet();
          if (!assigned.length) assign.focus();
          emit("undo", { id: jobs[assigned.length].id, vehicle: fleet[0].id });
        };
      dispatch();
    }
    const light = one("#card-glow button"),
      range = one("#card-glow input");
    if (light) {
      if (Number.isFinite(props.value)) range.value = props.value;
      range.disabled = props.enabled === false;
      function illuminate(event) {
        const value = range.disabled ? 0 : Number(range.value);
        light.setAttribute("aria-checked", String(!range.disabled));
        one("#card-glow strong").textContent = String(value);
        one("#card-glow .dsx-face").style.setProperty("--power", value / 100);
        range.setAttribute("aria-valuetext", range.value + "%");
        range.style.setProperty("--progress", (range.disabled ? 0 : ((value - 1) / 99) * 100) + "%");
        if (event) emit("change", { enabled: !range.disabled, value: Number(range.value) });
      }
      light.onclick = (event) => {
        range.disabled = !range.disabled;
        illuminate(event);
      };
      range.oninput = illuminate;
      illuminate();
    }

    const periods = find(".dsx-period button"),
      bars = one(".dsx-bars");
    if (bars) {
      function period(index) {
        const values = revenue[index],
          sum = values.reduce((a, b) => a + b, 0);
        const prior = props.revenue ? props.previous?.[index] : [54800, 233600][index];
        const delta = (sum / prior - 1) * 100;
        periods.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
        one("#card-gradient strong").textContent = "¥" + sum.toLocaleString("en-US");
        one("#card-gradient .dsx-caption").textContent =
          validNumber(prior) && prior > 0
            ? `较上${index ? "月" : "周"}同期 ${delta >= 0 ? "+" : ""}${delta.toFixed(1)}%`
            : "暂无同期数据";
        bars.innerHTML = values
          .map((n) => `<i style="height:${(n / Math.max(1, ...values)) * 100}%"></i>`)
          .join("");
        bars.setAttribute(
          "aria-label",
          (index ? "每五天" : "每天") + (props.label ?? "运输收入") + "（元） " + values.join("、"),
        );
      }
      periods.forEach(
        (button, i) =>
          (button.onclick = () => {
            period(i);
            orbitCue(bars, "value");
            emit("change", { period: i });
          }),
      );
      period(props.period === 1 ? 1 : 0);
    }
    const privacy = one("#card-texture button");
    if (privacy)
      privacy.onclick = () => {
        const hide = privacy.toggleAttribute("data-hidden");
        privacy.setAttribute("aria-label", hide ? "显示结算信息" : "隐藏结算信息");
        privacy.innerHTML = ph(hide ? "eye-slash" : "eye", 18);
        one("#card-texture strong").textContent = hide ? "••••••" : account;
        one(".dsx-ref").textContent = hide
          ? props.reference != null || props.amount != null
            ? "••••••"
            : "HZ · •••• · ••••"
          : reference;
        orbitCue(one(".dsx-ref"), "value");
        emit("change", { hidden: hide });
      };

    const slots = find(".dsx-plot button");
    if (!slots.length) return;
    let chosen = busiest;
    function preview(i) {
      slots.forEach((button, j) => button.toggleAttribute("data-active", i === j));
      one("#card-integrated strong").textContent = String(inbound[i]);
      one("#card-integrated .dsx-head span").textContent =
        (i === busiest ? "峰值 · " : "") + stamp(i) + " – " + stamp(i + 1);
    }
    function choose(i) {
      chosen = i;
      slots.forEach((button, j) => {
        button.setAttribute("aria-pressed", String(i === j));
        button.tabIndex = i === j ? 0 : -1;
      });
      preview(i);
      emit("select", { index: i, time: stamp(i), value: inbound[i] });
    }
    slots.forEach((button, i) => {
      button.onpointerenter = () => preview(i);
      button.onfocus = () => preview(i);
      button.onclick = () => choose(i);
      button.onkeydown = (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        choose((i + (e.key === "ArrowRight" ? 1 : -1) + slots.length) % slots.length);
        slots[chosen].focus({ preventScroll: true });
      };
    });
    one(".dsx-plot").onpointerleave = () => preview(chosen);
    preview(chosen);
  }
  function moneyGroup() {
    if (props.items?.length === 0) return "";
    return `<div id="dc-money"${props.items ? ' style="grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))"' : ""} tabindex="-1" role="group" aria-label="${safe(props.label ?? "进入对应回款明细")}">${money()}</div>`;
  }
  function metricIcon(fallback) {
    const choices = ["package", "stack", "chart-bar", "factory", "shopping-bag", "truck", "timer"];
    return ph(choices.includes(props.icon) ? props.icon : fallback, 19);
  }
  function volumeCard() {
    const label = safe(props.label ?? (daily ? "累计数量" : "接待会话"));
    return `<section class="dc-tile" id="dc-volume" tabindex="-1" aria-label="${label}">
            <div class="dc-line"><i>${metricIcon(daily ? "chart-bar" : "chats-circle")}</i><small>${daily ? `近 ${hours.length} 天` : "今日累计"}</small></div>
            <span>${label}</span><strong>${total.toLocaleString("en-US")}</strong>
            <small>峰值 ${Math.max(...hours.map(([v]) => v))} ${safe(props.unit ?? "次")} / ${daily ? "天" : "小时"}</small>${hours.length > 1 ? spark() : ""}
          </section>`;
  }
  function flagCard() {
    return `<button type="button" class="dc-tile" id="dc-flag" ${props.count===0 ? "data-clear" : ""} ${standalone ? "" : 'aria-controls="dc-summary"'}>
            <span class="dc-line"><i>${metricIcon("timer")}</i><span>${safe(props.actionLabel ?? "定位会话")} ${ph("arrow-right", 14)}</span></span>
            <span>${safe(props.label ?? "超时待接手")}</span><strong>${padded(props.count ?? cases.length)}</strong><small>${safe(props.note ?? "已等待 15 分钟以上")}</small>
          </button>`;
  }
  function capacityCard(input=props,portable=false) {
    const used = input.used ?? 41,
      limit = input.capacity ?? 50;
    const label = safe(input.label ?? "坐席占用率"),
      ratio = used / limit;
    const segments = Array.from({ length: 25 }, (_, i) => {
      const fill = Math.round(Math.min(1, Math.max(0, ratio * 25 - i)) * 100);
      const surface =
        fill === 0
          ? "var(--line)"
          : fill === 100
            ? "var(--dc-spark)"
            : `linear-gradient(to right, var(--dc-spark) ${fill}%, var(--line) ${fill}%)`;
      return `<i style="background:${surface}"></i>`;
    }).join("");
    return `<section class="dc-tile" id="dc-capacity" tabindex="-1" aria-label="${safe(input.label ?? "坐席使用情况")}">
            <div class="dc-line"><i>${metricIcon(portable?"stack":"users-three")}</i><small>${used} / ${limit} ${safe(input.unit ?? "人")}</small></div>
            <span>${label}</span><strong>${Math.round(ratio * 100)}<em>%</em></strong>
            <div class="dc-gauge" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="${limit}" aria-valuenow="${used}">${segments}</div>
          </section>`;
  }
  const overviewCards = { "dc-volume": volumeCard, "dc-flag": flagCard, "dc-capacity": capacityCard };
  function renderItem(id) {
    if (!items.some((item) => item.id === id)) throw new RangeError("未知卡片 " + id);
    if (
      id === "card-cutout" &&
      (!Number.isSafeInteger(fleetSize) || fleetSize < (props.fleet?.length ?? 0))
    )
      throw new RangeError("车辆上限无效");
    if (id === "card-gradient" && (revenue.length !== 2 || !revenue.every(validSeries)))
      throw new RangeError("需要本周与本月的非负收入序列");
    if (id === "card-integrated" && (!validSeries(inbound) || inbound.length > 24))
      throw new RangeError("需要 1 至 24 个小时的非负入库数量");
    if (
      id === "dc-capacity" &&
      (props.used != null || props.capacity != null) &&
      !(
        validNumber(props.used) &&
        validNumber(props.capacity) &&
        props.capacity > 0 &&
        props.used <= props.capacity
      )
    )
      throw new RangeError("需要已用量和大于零的容量，且已用量不能超过容量");
    if (
      id === "dc-flag" &&
      props.count != null &&
      !(Number.isSafeInteger(props.count) && props.count >= 0)
    )
      throw new RangeError("需提供非负数量");
    const card = id.startsWith("card-")
      ? showcase(id)
      : id === "dc-money"
        ? moneyGroup()
        : id === "dc-wait"
          ? hours.length
            ? waiting()
            : ""
          : id === "dc-summary"
            ? cases.length
              ? queue()
              : ""
            : id === "dc-volume" && !hours.length
              ? ""
              : `<div class="dc-overview" style="grid-template-columns:minmax(0,1fr)">${overviewCards[id]()}</div>`;
    return `<div class="dc-stage">${card || '<div class="dc-tile" role="status">暂无数据</div>'}</div>`;
  }
  function render() {
    return `<div class="dc-stage">
      <div class="dc-sub"><h3>杭州分拨中心</h3><small>日班 · 独立模拟数据</small>
        <button type="button" class="plain lib-replay" data-card-replay aria-label="重播卡片入场动效" title="重播卡片入场动效">${icon("RotateCcw", 15)}<span>重播动效</span></button>
      </div>
      ${showcase()}
      <div class="dc-sub"><h3>订阅回款</h3><small>11 月 1 日 – 30 日</small></div>
      ${moneyGroup()}
      <div class="dc-sub"><h3>客服值班</h3><small>今日 · 07:00 – 22:00 · 模拟数据</small></div>
      <div class="dc-service">
        <div class="dc-overview">
          ${volumeCard()}
          ${flagCard()}
          ${capacityCard()}
        </div>
        ${waiting()}${queue()}
      </div></div>`;
  }

  function bind(root) {
    const one = (s) => root.querySelector(s);
    const find = (s) => [...root.querySelectorAll(s)];
    const claim = one("[data-dc-claim]"),
      rows = find("[data-dc-case]"),
      cols = find("[data-dc-hour]");
    bindShowcase(one, find);
    function intro(replay = false) {
      orbitChartIntro("dock-inbound", one("#card-integrated"), "trace", ".dsx-chart", replay);
      orbitChartIntro("dock-revenue", one("#card-gradient"), "rise", ".dsx-bars i", replay);
      for (const [id] of patterns)
        orbitChartIntro.number("dock-" + id, one("#card-" + id + " strong"), {
          replay,
          roll: id === "gradient" || id === "integrated",
        });
      for (const card of find("[data-dc-type]"))
        orbitChartIntro.number("card-" + card.dataset.dcType, card.querySelector("strong"), {
          replay,
        });
      orbitChartIntro.number("sessions", one("#dc-volume strong"), { replay });
      orbitChartIntro.number("utilization", one("#dc-capacity strong"), { replay });
      orbitChartIntro.number("response", one(".dc-clock strong"), { replay });
      for (const id of ["dc-flag", "dc-summary"])
        orbitChartIntro.number(id, one("#" + id + " strong"), { roll: false, replay });
      orbitChartIntro("desk-volume", one("#dc-volume"), "trace", ":scope > svg", replay);
      orbitChartIntro("desk-capacity", one("#dc-capacity"), "trace", ".dc-gauge", replay);
      orbitChartIntro("desk-wait", one(".dc-dots"), "rise", "button > span", replay);
    }
    if (typeof orbitChartIntro === "function") {
      intro();
      const replayButton = one("[data-card-replay]");
      if (replayButton) replayButton.onclick = () => intro(true);
    }
    const picked = new Set();
    let current = 0,
      locked = peak;
    function showHour(i) {
      const [v, t] = hours[i];
      cols.forEach((col, j) => col.toggleAttribute("data-preview", j === i));
      one(".dc-clock output").textContent = `${stamp(i)} · ${v} 次 · ${t} 分钟`;
    }
    function select(i, notify = true) {
      locked = i;
      cols.forEach((col, j) => {
        col.setAttribute("aria-pressed", String(i === j));
        col.tabIndex = i === j ? 0 : -1;
      });
      showHour(i);
      if (notify) emit("select", { index: i, time: stamp(i), count: hours[i][0], minutes: hours[i][1] });
    }
    for (const button of find("[data-dc-step]"))
      button.onclick = () => select((locked + Number(button.dataset.dcStep) + cols.length) % cols.length);
    if (cols.length) select(peak, false);
    cols.forEach((col, i) => {
      col.onpointerenter = (e) => {
        if (e.pointerType !== "touch") showHour(i);
      };
      col.onpointerleave = () => showHour(locked);
      col.onclick = () => select(i);
      col.onkeydown = (e) => {
        const key = e.key;
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
        e.preventDefault();
        select(
          key === "Home"
            ? 0
            : key === "End"
              ? cols.length - 1
              : Math.min(cols.length - 1, Math.max(0, i + (key === "ArrowRight" ? 1 : -1))),
        );
        cols[locked].focus({ preventScroll: true });
      };
    });
    function choose(i) {
      current = i;
      rows.forEach((r, k) => r.setAttribute("aria-pressed", String(k === i)));
      one("#dc-reason").textContent = cases[i][3];
      claim.innerHTML = picked.has(i)
        ? ph("arrow-u-up-left", 16) + "撤销接手"
        : ph("check", 16) + "接手会话";
      claim.setAttribute("aria-label", (picked.has(i) ? "撤销接手" : "接手会话") + " · " + cases[i][0]);
      one(".dc-bar [role=status]").textContent = picked.has(i)
        ? "我已接手"
        : "待接手 " + (cases.length - picked.size) + " 条";
    }
    const flag = one("#dc-flag");
    if (claim) {
      choose(0);
      if (props.cases && !keyed(props.cases)) {
        for (const row of rows) row.disabled = true;
        claim.disabled = true;
      }
      rows.forEach(
        (r, i) =>
          (r.onclick = () => {
            if (i === current) return;
            choose(i);
            orbitCue(one("#dc-reason"));
            emit("select", { id: props.cases?.[i].id ?? i });
          }),
      );
      claim.onclick = () => {
        if (props.cases) {
          emit("request", { id: props.cases[current].id, action: "claim" });
          return;
        }
        if (picked.has(current)) picked.delete(current);
        else picked.add(current);
        const count = cases.length - picked.size;
        if (flag) one("#dc-flag small").textContent = count ? "已等待 15 分钟以上" : "全部已接手";
        one(".dc-hero small").textContent = count ? "等待接手" : "全部已接手";
        if (flag)
          one("#dc-flag .dc-line span").innerHTML =
            (count ? "定位会话" : "查看会话") + ph("arrow-right", 14);
        flag?.toggleAttribute("data-clear", count === 0);
        for (const el of find(".dc-hero strong,#dc-flag strong")) {
          el.textContent = padded(count);
        }
        const row = rows[current];
        row.toggleAttribute("data-mine", picked.has(current));
        row.querySelector(".dc-age").textContent = picked.has(current) ? "我已接手" : cases[current][2];
        choose(current);
        one(".dc-bar [role=status]").textContent =
          (picked.has(current) ? "已接手" : "已撤销") + " · 剩 " + count + " 条";
        orbitCue(one(".dc-strands"), "ribbon");
        for (const el of find(".dc-hero strong, #dc-flag strong")) orbitCue(el, "value");
        emit("change", { id: current, claimed: picked.has(current) });
      };
    }
    if (flag)
      flag.onclick = () => {
        if (!claim) {
          emit("select", { count: props.count ?? cases.length });
          return;
        }
        const idx = rows.findIndex((_, i) => !picked.has(i));
        choose(idx < 0 ? current : idx);
        rows[current].focus({ preventScroll: true });
        one("#dc-summary").scrollIntoView({ block: "nearest" });
        orbitCue(rows[current], "value");
      };
    for (const el of find("[data-dc-type]"))
      el.onclick = () => {
        if (standalone) {
          const id = props.items ? props.items[Number(el.dataset.entry)].id : el.dataset.dcType;
          emit("select", { id });
          return;
        }
        state.days = 30;
        drill({ type: el.dataset.dcType });
      };
  }
  function bindItem(root, id) {
    bind(root);
    const targets = [...root.querySelectorAll("button,input,.dsx-plot")];
    if (props.disabled || props.readOnly) {
      targets.forEach((node) => {
        if ("disabled" in node) node.disabled = true;
      });
    }
    return () => {
      for (const node of targets) {
        node.onclick = node.oninput = node.onkeydown = node.onfocus = null;
        node.onpointerenter = node.onpointerleave = null;
      }
    };
  }
  return { items, render, bind, renderItem, bindItem };
})();
  return orbitCardLibrary;
}
