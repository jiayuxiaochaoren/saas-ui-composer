// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles=".ld-grid {\n  display: grid;\n  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);\n  gap: var(--gap);\n}\n.ld-grid .lib-panel {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  padding: clamp(16px, 1.5cqw, 25px);\n}\n.ld-head,\n.ld-grid .ld-bottom,\n.ld-stats,\n.ld-figure,\n.ld-badge,\n.ld-tools,\n.ld-types > div,\n.ld-symbol,\n.ld-icons button {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n.ld-head,\n.ld-grid .ld-bottom {\n  justify-content: space-between;\n  flex-wrap: wrap;\n}\n.ld-head {\n  min-height: 36px;\n  margin-bottom: 14px;\n}\n.ld-grid .ld-bottom {\n  padding-top: 14px;\n  border-top: 1px solid var(--line);\n  font-size: 13px;\n  color: var(--muted);\n}\n.ld-preview .ld-bottom button {\n  min-width: 114px;\n  color: var(--ink);\n}\n.ld-grid .ld-bottom button[aria-disabled=\"true\"] {\n  cursor: wait;\n  background: var(--subtle);\n  color: var(--muted);\n}\n[data-ld-body] {\n  margin-block: auto;\n  display: grid;\n  padding-bottom: 10px;\n  gap: 2px;\n}\n#catalog .ld-row {\n  display: grid;\n  grid-template-columns: 32px minmax(0, 1fr) 58px minmax(68px, 18%);\n  gap: 10px;\n  align-items: center;\n  min-height: 62px;\n  width: 100%;\n  text-align: start;\n  border-radius: 9px;\n  padding: 9px 12px;\n  border: 0;\n  background: none;\n  box-shadow: none;\n}\n#catalog button.ld-row:is(:focus-visible, :hover) {\n  background: var(--orbit-row-hover);\n}\n.ld-row .mark {\n  width: 32px;\n  height: 32px;\n}\n.ld-row b {\n  font-size: 14px;\n  font-weight: 550;\n}\n.ld-row > span:nth-child(2) {\n  display: grid;\n  min-width: 0;\n  gap: 2px;\n}\n.ld-row small {\n  white-space: normal;\n  line-height: 18px;\n}\n.ld-row .type {\n  justify-self: center;\n}\n.ld-row b:last-child {\n  justify-self: end;\n}\n.ld-skeleton > span {\n  align-content: center;\n}\n.ld-skeleton > i:first-child {\n  width: 32px;\n  height: 32px;\n  --ui-corner: 9px;\n}\n.ld-skeleton span i:first-child {\n  height: 13px;\n  max-width: 140px;\n}\n.ld-skeleton span i:last-child {\n  max-width: 180px;\n  height: 10px;\n  margin-top: 6px;\n}\n.ld-skeleton > i:nth-child(3) {\n  width: 40px;\n  height: 20px;\n  justify-self: center;\n}\n.ld-skeleton > i:last-child {\n  width: 80%;\n  max-width: 95px;\n  height: 14px;\n  justify-self: end;\n}\n.ld-figure {\n  justify-content: center;\n  gap: clamp(22px, 3cqw, 70px);\n  flex: 1;\n  padding-bottom: 14px;\n}\n.ld-ring {\n  position: relative;\n  width: clamp(116px, 13cqw, 164px);\n  aspect-ratio: 1;\n  display: grid;\n  place-items: center;\n  flex: none;\n}\n.ld-ring svg {\n  position: absolute;\n  inset: 0;\n  transform: rotate(-90deg);\n  width: 100%;\n  height: 100%;\n}\n.ld-ring circle {\n  fill: none;\n  stroke: color-mix(in srgb, var(--ink) 9%, var(--surface));\n  stroke-width: 9;\n}\n.ld-ring circle:last-child {\n  stroke: var(--accent);\n  stroke-linecap: round;\n}\n.ld-ring circle[stroke-dashoffset=\"100\"] {\n  stroke: transparent;\n}\n.ld-ring b {\n  font-size: clamp(25px, 2.3cqw, 34px);\n  letter-spacing: -0.04em;\n}\n.ld-ring small {\n  color: var(--muted);\n  font-size: 0.6em;\n  margin-left: 2px;\n}\n.ld-badge {\n  border-radius: 99px;\n  background: var(--subtle);\n  color: var(--orbit-secondary);\n  gap: 6px;\n  padding: 5px 10px;\n  font-size: 12px;\n}\n.ld-badge[data-running=\"true\"] {\n  color: var(--accent);\n  background: var(--tint);\n}\n.ld-stats {\n  flex-direction: column;\n  align-items: start;\n  gap: 4px;\n  min-width: 0;\n}\n.ld-stats strong {\n  letter-spacing: -0.02em;\n  font-size: clamp(22px, 2.1cqw, 32px);\n  font-weight: 580;\n}\n.ld-stats :is(small, span) {\n  font-size: 13px;\n  color: var(--muted);\n}\n.ld-tools {\n  gap: 6px;\n}\n.ld-tools button.primary {\n  min-width: 86px;\n}\n.ld-icons {\n  grid-column: 1/-1;\n}\n.ld-icons .ld-head {\n  margin-bottom: 13px;\n}\n.ld-icons .ld-head button {\n  min-height: 34px;\n  font-size: 13px;\n  gap: 6px;\n  padding-inline: 10px;\n}\n.ld-types {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 14px;\n}\n.ld-types > div {\n  gap: clamp(10px, 1.25cqw, 24px);\n  padding: 16px clamp(10px, 1.7cqw, 38px);\n  background: var(--soft);\n  border-radius: 10px;\n}\n.ld-types b,\n.ld-types small {\n  display: block;\n}\n.ld-types b {\n  font-weight: 550;\n}\n.ld-types small {\n  margin-top: 3px;\n}\n.ld-symbol {\n  justify-content: center;\n  width: clamp(38px, 4cqw, 62px);\n  height: 32px;\n  flex: none;\n  color: var(--accent);\n  font-size: 18px;\n}\n#jump-loading[data-ld-static] .ui-spin::after,\n#jump-loading[data-ld-static] .ui-spokes,\n#jump-loading[data-ld-static] .ui-dots i,\n#jump-loading[data-ld-static] .ui-skeleton::before,\n#jump-loading[data-ld-static] .ui-wait-line::before {\n  animation: none;\n}\n#jump-loading[data-ld-static] .ui-wait-line::before {\n  transform: translateX(64%);\n}\n@container surface (max-width:850px) {\n  .ld-grid {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .ld-figure {\n    gap: clamp(24px, 6cqw, 54px);\n  }\n  .ld-types {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 10px;\n  }\n}\n@container surface (max-width:480px) {\n  #catalog .ld-row {\n    grid-template-columns: 28px 1fr auto;\n    gap: 9px;\n    padding-inline: 8px;\n  }\n  .ld-row .mark,\n  .ld-skeleton > i:first-child {\n    width: 28px !important;\n    height: 28px !important;\n  }\n  .ld-row :is(.type, i:nth-child(3)) {\n    display: none;\n  }\n  .ld-preview .ld-bottom {\n    font-size: 12px;\n  }\n  .ld-preview [data-ld-status] {\n    flex: 1;\n    min-width: 74px;\n  }\n  .ld-figure {\n    gap: 14px;\n  }\n  .ld-ring {\n    width: clamp(90px, 31cqw, 128px);\n  }\n  .ld-stats strong {\n    font-size: clamp(18px, 6cqw, 23px);\n  }\n  .ld-grid .lib-panel {\n    padding: 14px;\n  }\n  .ld-types > div {\n    padding: 12px 6px;\n    gap: 7px;\n  }\n  .ld-types > div b {\n    font-size: 13px;\n  }\n  .ld-types > div small {\n    font-size: 11.5px;\n  }\n  .ld-symbol {\n    width: 31px;\n    font-size: 15px;\n  }\n  .ld-grid .ld-bottom {\n    gap: 5px;\n  }\n}\n@container surface (max-width:335px) {\n  .ld-types > div {\n    flex-direction: column;\n    text-align: center;\n    gap: 3px;\n  }\n  .ld-tools button.primary {\n    min-width: 69px;\n    padding-inline: 8px;\n  }\n  .ld-head {\n    gap: 6px;\n  }\n  .ld-grid .ld-head button {\n    font-size: 12px;\n    padding-inline: 7px;\n  }\n  .ld-row small {\n    font-size: 11px;\n  }\n}\n\n.ld-symbol .ui-equalizer {\n  color: var(--chart-2-ink);\n}\n.ld-symbol .ui-pixels {\n  color: var(--primary);\n}\n.ld-symbol .ui-orbit {\n  --ui-highlight: var(--chart-2-ink);\n}\n.ld-symbol .ui-scan {\n  color: var(--muted);\n  --ui-highlight: var(--primary);\n}\n\n/* Offline jobs share an action baseline, but show different evidence of completion. */\n.ld-jobs {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  margin-top: var(--gap);\n  gap: var(--gap);\n}\n.ld-job {\n  container: ld-job / inline-size;\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  scroll-margin-top: 84px;\n  --ld-tone: var(--primary);\n}\n.ld-job:focus {\n  outline: 2px solid var(--accent);\n  outline-offset: 3px;\n}\n.ld-job h3,\n.ld-foot,\n.ld-foot small,\n.ld-file,\n.ld-trend-total {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n.ld-job h3 svg {\n  color: var(--muted);\n  flex: none;\n}\n.ld-output {\n  flex: 1;\n  min-height: 92px;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  gap: 14px;\n}\n.ld-foot {\n  justify-content: space-between;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.ld-foot small {\n  gap: 6px;\n  color: var(--orbit-secondary);\n  font-size: 13px;\n}\n.ld-foot small::before {\n  content: \"\";\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--muted);\n}\n.ld-job:is([data-state=\"failed\"], [data-state=\"paused\"]) .ld-foot small::before {\n  background: var(--warning-ink);\n}\n.ld-job[data-state=\"done\"] .ld-foot small::before {\n  background: var(--success-ink);\n}\n.ld-job[data-state=\"busy\"] .ld-foot small::before {\n  background: var(--ld-tone);\n  animation: ld-ping 1.35s ease-out infinite;\n}\n@keyframes ld-ping {\n  from {\n    box-shadow: 0 0 0 0 color-mix(in srgb, var(--ld-tone) 40%, transparent);\n  }\n  to {\n    box-shadow: 0 0 0 6px transparent;\n  }\n}\n.ld-foot button {\n  border-radius: 99px;\n  min-width: 104px;\n  gap: 6px;\n}\n#ld-batch .ld-foot button {\n  min-width: 130px;\n}\n.ld-foot button[aria-disabled=\"true\"] {\n  background: var(--soft);\n  color: var(--muted);\n  cursor: wait;\n}\n.ld-job[data-state=\"done\"] .ld-output {\n  animation: ld-arrive 0.26s ease-out;\n}\n@keyframes ld-arrive {\n  from {\n    opacity: 0.54;\n  }\n  to {\n    opacity: 1;\n  }\n}\n\n.ld-file {\n  gap: 12px;\n}\n.ld-file svg {\n  color: var(--ld-tone);\n  flex: none;\n}\n.ld-file > div {\n  display: grid;\n  gap: 2px;\n  margin-inline-end: auto;\n}\n.ld-file > div b {\n  font-weight: 550;\n  overflow-wrap: anywhere;\n}\n.ld-output strong,\n.ld-batch-count b {\n  font-size: clamp(24px, 8cqi, 31px);\n  font-weight: 540;\n  letter-spacing: -0.04em;\n  line-height: 1.1;\n}\n.ld-strips,\n.ld-spark,\n.ld-signal {\n  display: flex;\n  gap: clamp(3px, 1.2cqi, 7px);\n}\n.ld-strips i,\n.ld-spark i,\n.ld-signal i {\n  flex: 1;\n  height: 20px;\n  border-radius: 4px;\n}\n.ld-strips i {\n  background: var(--line);\n  transition:\n    background-color 0.18s,\n    box-shadow 0.25s;\n}\n.ld-strips i[data-filled] {\n  background: var(--ld-tone);\n}\n.ld-strips i[data-filled]:has(+ i:not([data-filled])) {\n  box-shadow: 0 0 10px color-mix(in srgb, var(--ld-tone) 52%, transparent);\n}\n#ld-batch {\n  --ld-tone: var(--chart-2-ink);\n}\n.ld-batch-count small,\n.ld-trend-total small {\n  font-size: 13px;\n}\n.ld-matrix {\n  display: grid;\n  grid-template-columns: repeat(16, 1fr);\n  gap: 4px;\n}\n.ld-matrix i {\n  height: 11px;\n  background: var(--ld-tone);\n  border-radius: 4px;\n  opacity: 0.74;\n  transition:\n    background-color 0.28s,\n    opacity 0.28s;\n}\n.ld-matrix .ld-failed {\n  /* The failed subset is recognizable even when its hue and the new palette overlap. */\n  background: var(--warning-ink);\n  border-radius: 99px;\n  box-shadow: inset 0 0 0 2px var(--surface), 0 0 0 1px var(--warning-ink);\n  opacity: 1;\n}\n.ld-matrix .ld-working {\n  opacity: 1;\n  outline: 1px solid var(--ink);\n  outline-offset: 1px;\n}\n.ld-stages {\n  list-style: none;\n  display: flex;\n  margin: 0;\n  padding: 0;\n  justify-content: space-between;\n}\n.ld-stages li {\n  flex: 1;\n  display: grid;\n  justify-items: center;\n  gap: 12px;\n  font-size: 13px;\n  position: relative;\n  color: var(--muted);\n}\n.ld-stages li:not(:last-child)::after {\n  content: \"\";\n  height: 2px;\n  position: absolute;\n  top: 19px;\n  left: calc(50% + 24px);\n  width: calc(100% - 48px);\n  background: var(--line);\n  border-radius: 4px;\n  transition: background-color 0.2s;\n}\n.ld-stages b {\n  display: grid;\n  place-items: center;\n  width: 40px;\n  height: 40px;\n  background: var(--soft);\n  border-radius: 50%;\n  border: 1px solid var(--line);\n  color: var(--orbit-secondary);\n  font-weight: 520;\n  font-size: 15px;\n  transition:\n    background-color 0.2s,\n    box-shadow 0.2s;\n}\n.ld-stages :is([aria-current], [data-filled]) {\n  color: var(--ink);\n}\n.ld-stages li[aria-current] b {\n  border-color: var(--ld-tone);\n  color: var(--ld-tone);\n  box-shadow: 0 0 0 5px color-mix(in srgb, var(--ld-tone) 16%, transparent);\n}\n.ld-stages [data-filled] b,\n.ld-stages [data-filled]:not(:last-child)::after {\n  background: var(--ld-tone);\n  border-color: transparent;\n  color: var(--on-primary);\n}\n.ld-stages [data-filled] svg {\n  animation: ld-checked 0.23s ease-out;\n}\n@keyframes ld-checked {\n  from {\n    clip-path: inset(0 100% 0 0);\n  }\n  to {\n    clip-path: inset(0);\n  }\n}\n#ld-stream {\n  --ld-tone: var(--chart-3-ink);\n  background:\n    radial-gradient(\n      ellipse at 76% 13%,\n      color-mix(in srgb, var(--ld-tone) 10%, transparent),\n      transparent 60%\n    ),\n    var(--surface);\n}\n#ld-stream .ld-output {\n  gap: 9px;\n}\n#ld-stream p {\n  font-size: 13px;\n  line-height: 1.6;\n  min-height: 3.2em;\n  color: var(--orbit-secondary);\n}\n#ld-stream[data-state=\"busy\"] p::after {\n  content: \"\";\n  display: inline-block;\n  width: 2px;\n  height: 1em;\n  margin-inline-start: 2px;\n  vertical-align: text-bottom;\n  background: var(--ld-tone);\n}\n.ld-signal {\n  height: 40px;\n  align-items: center;\n  gap: 3px;\n  mask-image: linear-gradient(90deg, transparent, #000 14% 86%, transparent);\n}\n.ld-signal i {\n  background: var(--ld-tone);\n}\n#ld-stream[data-state=\"busy\"] .ld-signal i {\n  animation: ld-pulse 0.86s ease-in-out infinite;\n  animation-delay: calc(-56ms * var(--i));\n}\n#ld-trend {\n  --ld-tone: var(--chart-2-ink);\n}\n.ld-trend-total {\n  align-items: baseline;\n  flex-wrap: wrap;\n}\n.ld-spark {\n  height: 48px;\n  align-items: end;\n  position: relative;\n  overflow: hidden;\n  gap: clamp(4px, 1.8cqi, 12px);\n}\n.ld-spark i {\n  border-radius: 4px 4px 1px 1px;\n  background: var(--ld-tone);\n  opacity: 0.5;\n  transition:\n    height 0.35s ease,\n    opacity 0.3s;\n}\n.ld-spark i:last-child {\n  opacity: 1;\n}\n#ld-trend[data-state=\"busy\"] .ld-spark i {\n  opacity: 0.35;\n}\n#ld-trend[data-state=\"busy\"] .ld-spark::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  background: linear-gradient(\n    90deg,\n    transparent 25%,\n    color-mix(in srgb, var(--ld-tone) 28%, transparent),\n    transparent 75%\n  );\n  animation: orbit-sweep 1.08s ease-in-out infinite;\n}\n.ld-results {\n  list-style: none;\n  padding: 0 8px 0 0;\n  margin: 0;\n  height: 96px;\n  overflow: auto;\n  scrollbar-width: thin;\n  scroll-snap-type: y proximity;\n}\n.ld-results li {\n  display: flex;\n  gap: 9px;\n  align-items: center;\n  height: 48px;\n  scroll-snap-align: start;\n  animation: ld-arrive 0.22s ease-out;\n  font-size: 13px;\n}\n.ld-results li + li {\n  border-top: 1px solid var(--line);\n}\n#ld-more .ld-results .mark {\n  width: 28px;\n  height: 28px;\n}\n.ld-results b {\n  margin-inline-start: auto;\n  font-weight: 550;\n}\n#ld-more[data-state=\"busy\"] .ld-results {\n  opacity: 0.72;\n}\n.ld-ring circle:last-child {\n  transition: stroke-dashoffset 210ms ease-out;\n}\n#jump-loading button:not([aria-disabled=\"true\"]):active:enabled svg {\n  transform: scale(0.86);\n}\n#jump-loading button svg {\n  transition: transform 0.14s ease-out;\n}\n@container surface (max-width:960px) {\n  .ld-jobs {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n}\n@container surface (max-width:630px) {\n  .ld-jobs {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .ld-foot button {\n    min-height: 42px;\n  }\n}\n@container ld-job (max-width:320px) {\n  #ld-stream p {\n    min-height: 4.8em;\n  }\n}\n@media (prefers-reduced-motion: reduce), (forced-colors: active) {\n  #jump-loading *,\n  #jump-loading *::before,\n  #jump-loading *::after {\n    transition: none !important;\n    animation: none !important;\n  }\n}\n#jump-loading[data-ld-static] *,\n#jump-loading[data-ld-static] *::before,\n#jump-loading[data-ld-static] *::after {\n  transition: none !important;\n  animation: none !important;\n}\n#jump-loading[data-ld-static] button:active:enabled svg {\n  transform: none !important;\n}\n@media (forced-colors: active) {\n  .ld-strips i,\n  .ld-matrix i,\n  .ld-signal i,\n  .ld-spark i {\n    border: 1px solid CanvasText;\n  }\n  .ld-strips [data-filled],\n  .ld-spark i,\n  .ld-signal i,\n  .ld-matrix i:not(.ld-failed) {\n    forced-color-adjust: none;\n    background: Highlight;\n  }\n}";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;


// A user-triggered, offline demonstration. These timers never delay real page content.
const orbitLoading = (() => {
  const glyph = Scene.icon;
  const indicators = [
    ["spin", "环形旋转", "按钮提交"],
    ["spokes", "刻度转轮", "局部刷新", 10],
    ["dots", "跳动圆点", "等待响应", 3],
    ["line", "往返进度条", "总量未知"],
    ["equalizer", "脉冲波形", "流式生成", 5],
    ["pixels", "点阵扫描", "批量处理", 9],
    ["orbit", "双星轨迹", "同步数据", 2],
    ["scan", "逐行扫描", "检索文档", 3],
  ];
  function spinner(size = 16, style = "spin") {
    const ticks = indicators.find(([key]) => key === style)?.[3] || 0;
    const blocks = Array.from({ length: ticks }, (_, i) => `<i style="--i:${i}"></i>`).join("");
    return `<span class="ui-${style === "line" ? "wait-line" : style}" style="--ui-size:${size}px" aria-hidden="true">${blocks}</span>`;
  }
  const items = [
    ["ld-resume", "分片续传", "文件 上传 中断 暂停 断点续传 分段进度 upload", "Layers3"],
    ["ld-batch", "失败项重试", "批次 同步 局部失败 点阵 retry", "RefreshCw"],
    ["ld-stages", "阶段进度", "对账 归档 不定进度 取消 任务 stages", "ListChecks"],
    ["ld-stream", "流式摘要", "文字 流式生成 AI 输出 暂停 续写 生成中 streaming", "MessageSquare"],
    ["ld-trend", "趋势刷新", "保留旧值 局部刷新 图表 增量更新 refresh", "ChartLine"],
    ["ld-more", "按需加载", "客户 分页 加载更多 滚动 追加 load more", "Rows3"],
    ["ld-spinner", "加载指示器", "加载 转轮 动效 spinner " + indicators.flat().join(" "), "RefreshCw"],
    ["ld-skeleton", "骨架屏", "首次加载 内容占位 列表 skeleton placeholder", "Rows3"],
  ].map(([id, title, keywords, icon]) => ({ id, title, keywords, icon }));

  // Each job has a separate local clock. Stop or navigation invalidates its next update.
  function jobDemo(card) {
    const body = card.querySelector(".ld-output");
    const status = card.querySelector("[role=status]");
    const button = card.querySelector("button");
    let timer;
    function cancel() {
      clearTimeout(timer);
    }
    function next(ms, task) {
      cancel();
      timer = setTimeout(() => {
        if (card.isConnected) task();
      }, ms);
    }
    function show(state, message, label, symbol, action) {
      card.dataset.state = state;
      body.setAttribute("aria-busy", String(state === "busy"));
      status.textContent = message;
      button.setAttribute("aria-disabled", String(!action));
      button.innerHTML = (action ? glyph(symbol, 16) : spinner(15, "spokes")) + label;
      button.onclick = action;
    }
    const reset = (start) => show("done", "已完成", "重新演示", "arrow-counter-clockwise", start);
    switch (card.id) {
      case "ld-resume": {
        const parts = 24;
        let done;
        body.innerHTML = `<div class="ld-file">${glyph("folder-simple", 32, "duotone")}
          <div><b>回款凭证.zip</b><small></small></div><strong></strong></div>
          <div class="ld-strips" role="progressbar" aria-label="已传输分片" aria-valuemin="0" aria-valuemax="${parts}">
          ${"<i></i>".repeat(parts)}</div>`;
        const track = body.querySelector(".ld-strips");
        function draw() {
          track.setAttribute("aria-valuenow", done);
          [...track.children].forEach((el, i) => el.toggleAttribute("data-filled", i < done));
          body.querySelector("strong").textContent = Math.round((done / parts) * 100) + "%";
          body.querySelector("small").textContent = done * 4 + " / " + parts * 4 + " MB";
        }
        function begin() {
          done = 15;
          draw();
          show("paused", "连接中断", "继续上传", "play", resume);
        }
        function resume() {
          show("busy", "上传中", "暂停上传", "pause", () => {
            cancel();
            show("paused", "已暂停", "继续上传", "play", resume);
          });
          next(310, function upload() {
            done++;
            draw();
            if (done < parts) next(310, upload);
            else {
              show("busy", "写入文件", "校验中");
              next(650, () => reset(begin));
            }
          });
        }
        begin();
        break;
      }
      case "ld-batch": {
        const batch = receipts.slice(0, 48);
        const failed = [3, 8, 14, 27, 32, 44];
        body.innerHTML = `<div class="ld-batch-count"><b></b><small> / ${batch.length} 笔已同步</small></div>
          <div class="ld-matrix" aria-hidden="true">${"<i></i>".repeat(batch.length)}</div>`;
        const dots = body.querySelector(".ld-matrix").children;
        const count = body.querySelector("b");
        function begin() {
          for (const i of failed) dots[i].className = "ld-failed";
          count.textContent = batch.length - failed.length;
          show("failed", failed.length + " 笔失败", "仅重试失败项", "arrows-clockwise", retry);
        }
        function retry() {
          let index = 0;
          show("busy", "逐笔同步", "重试中");
          function attempt() {
            dots[failed[index]].className = "ld-working";
            next(410, () => {
              dots[failed[index++]].className = "";
              count.textContent = batch.length - failed.length + index;
              if (index < failed.length) attempt();
              else reset(begin);
            });
          }
          attempt();
        }
        begin();
        break;
      }
      case "ld-stages": {
        const labels = ["读入账单", "核对回款", "归档结果"];
        body.innerHTML = `<ol class="ld-stages">${labels.map((label, i) => `<li><b>${i + 1}</b>${label}</li>`).join("")}</ol>`;
        const steps = body.querySelectorAll("li");
        function draw(step) {
          steps.forEach((e, i) => {
            const changed = e.hasAttribute("data-filled") !== i < step;
            e.toggleAttribute("data-filled", i < step);
            if (i === step) e.setAttribute("aria-current", "step");
            else e.removeAttribute("aria-current");
            if (changed)
              e.firstElementChild.innerHTML = i < step ? glyph("check", 17, "bold") : i + 1;
          });
        }
        function stop() {
          cancel();
          draw(-1);
          show("idle", "已取消", "重新对账", "play", start);
        }
        function start() {
          let step = 0;
          function advance() {
            draw(step);
            if (step === labels.length)
              show("done", "已归档", "重新对账", "arrow-counter-clockwise", start);
            else {
              show("busy", "正在" + labels[step++], "取消", "x", stop);
              next(1100, advance);
            }
          }
          advance();
        }
        show("idle", "准备就绪", "开始对账", "play", start);
        break;
      }
      case "ld-stream": {
        const rows = receipts.filter((r) => r.day === 0);
        const chunks = [
          "今日",
          "回款 ",
          currency(sumAmounts(rows)),
          "，共 ",
          rows.length + " 笔。",
          ...plans.flatMap((p, i) => [
            p.name,
            "贡献 ",
            currency(sumAmounts(rows.filter((r) => r.plan === i))),
            i === plans.length - 1 ? "。" : "，",
          ]),
        ];
        body.innerHTML = `<div class="ld-signal" aria-hidden="true">${Array.from(
          { length: 46 },
          (_, i) => {
            const a = Math.sin(i / 6.8);
            return `<i style="--i:${i};height:${18 + (0.6 + 0.4 * Math.sin(i / 2)) * a * a * 82}%"></i>`;
          },
        ).join("")}</div><p>根据今日回款，生成各套餐实收摘要。</p>`;
        const output = body.querySelector("p");
        let index = 0;
        function stream() {
          if (index === chunks.length) index = 0;
          if (!index) output.textContent = "";
          show("busy", "正在生成", "暂停", "pause", () => {
            cancel();
            show("paused", "已暂停", "继续生成", "play", stream);
          });
          next(210, function append() {
            output.textContent += chunks[index++];
            if (index < chunks.length) next(210, append);
            else show("done", "已生成", "重新生成", "arrow-counter-clockwise", stream);
          });
        }
        show("idle", "本地演示", "生成摘要", "play", stream);
        break;
      }
      case "ld-trend": {
        const amounts = dailyAmounts.slice(-15);
        body.innerHTML = `<div class="ld-trend-total"><strong></strong><small>近 14 天回款</small></div>
          <div class="ld-spark" aria-hidden="true">${"<i></i>".repeat(14)}</div>`;
        const bars = body.querySelector(".ld-spark").children;
        function draw(offset) {
          const data = amounts.slice(offset, offset + 14);
          body.querySelector("strong").textContent = currency(data.reduce((a, b) => a + b, 0));
          data.forEach((v, i) => (bars[i].style.height = (100 * v) / Math.max(...amounts) + "%"));
        }
        function begin() {
          draw(0);
          const day = (offset) => dayKey(offset).slice(5).replace("-", "/");
          show("idle", "截至 " + day(-1), "刷新数据", "arrows-clockwise", () => {
            show("busy", "仍显示 " + day(-1), "刷新中");
            next(1550, () => {
              draw(1);
              show("done", "截至 " + day(0), "重新演示", "arrow-counter-clockwise", begin);
            });
          });
        }
        begin();
        break;
      }
      case "ld-more": {
        const sample = receipts.slice(0, 6);
        body.innerHTML = '<ul class="ld-results" aria-label="最近回款" tabindex="0"></ul>';
        const list = body.firstElementChild;
        function append() {
          const n = list.children.length;
          list.insertAdjacentHTML(
            "beforeend",
            sample
              .slice(n, n + 2)
              .map(
                (r) =>
                  `<li>${mark(r.client)}<span>${clients[r.client]}</span><b>${currency(r.amount)}</b></li>`,
              )
              .join(""),
          );
          list.scrollTop = list.scrollHeight;
          const count = list.children.length;
          if (count === sample.length)
            show("done", "已加载 " + count + " 笔", "收起", "arrow-counter-clockwise", () => {
              list.replaceChildren();
              append();
            });
          else
            show("idle", count + " / " + sample.length + " 笔", "加载更多", "caret-down", () => {
              show("busy", "保留 " + count + " 笔", "加载中");
              next(900, append);
            });
        }
        append();
        break;
      }
    }
    return cancel;
  }
  // Standalone placeholders and the preview share the same structure and width rhythm.
  function skeletonRow(i, height) {
    const style = height ? ` style="min-height:${height}px"` : "";
    return `<div class="ld-row ld-skeleton" aria-hidden="true"${style}>
        <i class="ui-skeleton"></i><span><i class="ui-skeleton" style="width:${[42, 50, 37][i % 3]}%"></i>
          <i class="ui-skeleton" style="width:${[63, 53, 60][i % 3]}%"></i></span>
        <i class="ui-skeleton"></i><i class="ui-skeleton"></i></div>`;
  }
  function preview(placeholder) {
    return receipts
      .slice(0, 3)
      .map((row, i) => {
        if (placeholder) return skeletonRow(i);
        return `<button class="ld-row" data-receipt="${row.id}">${mark(row.client)}
        <span><b>${clients[row.client]}</b><small>${row.id} · ${plans[row.plan].name}</small></span>
        <span class="type ${row.type}">${row.type}</span><b>${currency(row.amount)}</b></button>`;
      })
      .join("");
  }
  const jobMarkup = ({
          id,
          title,
          icon: command,
        }) => `<article tabindex="-1" id="${id}" class="lib-panel ld-job" aria-labelledby="${id}-heading">
      <h3 id="${id}-heading">${icon(command, 18)}${title}</h3>
      <div class="ld-output"></div>
      <div class="ld-foot"><small role="status"></small><button type="button"></button></div>
    </article>`;
  const props = typeof originalProps === "object" && originalProps ? originalProps : {};
  const jobs = items.filter(({ id }) => id !== "ld-spinner" && id !== "ld-skeleton");
  function renderItem(id) {
    const size = Number.isFinite(props.size) && props.size > 0 ? props.size : null;
    if (id === "ld-spinner") {
      const type = indicators.find(([key]) => key === props.type)?.[0] || "spin";
      // Dots scale with their inherited em. The line fills its container.
      const dimensions = size ? ` style="font-size:${size}px;width:${type === "dots" ? size * 1.65 : size}px;height:${type === "line" ? 4 : size}px"` : "";
      return `<span id="ld-spinner" class="ld-symbol" role="status" aria-label="${esc(props.label || "加载中")}"${dimensions}>${spinner(size || 23, type)}</span>`;
    }
    if (id === "ld-skeleton") {
      const list = !["line", "avatar", "block"].includes(props.type);
      const rows = Number.isSafeInteger(props.rows) ? Math.max(1, Math.min(props.rows, 100)) : list ? 3 : 1;
      const avatar = props.type === "avatar";
      const height = size || (avatar ? 32 : props.type === "block" ? 96 : 13);
      const placeholder = `<i class="ui-skeleton" aria-hidden="true" style="height:${height}px;${avatar ? `width:${height}px;--ui-corner:50%` : ""}"></i>`;
      const body = Array.from({ length: rows }, (_, i) => list ? skeletonRow(i, size) : placeholder).join("");
      return `<div id="ld-skeleton" role="status" aria-label="${esc(props.label || "加载中")}" ${list ? "data-ld-body" : 'style="display:grid;gap:6px"'}>${body}</div>`;
    }
    return jobMarkup(jobs.find(item => item.id === id));
  }
  function bindItem(root) {
    const card = root.querySelector(".ld-job");
    if (card) return jobDemo(card);
    root.toggleAttribute("data-ld-static", props.motion === false);
  }
  function render() {
    return `<div class="ld-grid">
    <section class="lib-panel ld-preview" id="ld-skeleton" tabindex="-1">
      <div class="ld-head"><h3>回款列表</h3>
      <div class="segmented" role="group" aria-label="回款列表状态">
      <button data-ld-mode="skeleton" aria-pressed="true">骨架屏</button>
      <button data-ld-mode="loaded" aria-pressed="false">已加载</button></div></div>
      <div data-ld-body>${preview(true)}</div>
      <div class="ld-bottom"><span role="status" data-ld-status>首次加载预览</span>
      <button data-ld-replay>${glyph("arrows-clockwise", 16)}演示加载</button></div>
    </section>
    <section class="lib-panel ld-report">
      <div class="ld-head"><h3>生成回款报表</h3>
        <span class="ld-badge" role="status" data-ld-state></span></div>
      <div class="ld-figure">
        <div class="ld-ring" role="progressbar" aria-label="报表生成进度" aria-valuemin="0" aria-valuemax="100">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="51"></circle>
            <circle cx="60" cy="60" r="51" pathLength="100" stroke-dasharray="100" data-ld-arc></circle>
          </svg>
          <b><span data-ld-percent></span><small>%</small></b>
        </div>
        <div class="ld-stats"><small>已整理回款</small><strong data-ld-amount></strong>
        <span data-ld-total></span></div>
      </div>
      <div class="ld-bottom"><small>近 30 天 · 本地演示</small>
        <div class="ld-tools"><button data-ld-reset class="icon-btn" aria-label="重置报表进度" title="重置报表进度">${glyph("arrow-counter-clockwise", 17)}</button>
        <button class="primary" data-ld-run></button></div>
      </div>
    </section>
    <section class="lib-panel ld-icons" id="ld-spinner" tabindex="-1">
      <div class="ld-head"><h3>加载指示器</h3>
      <button class="plain" data-ld-motion></button></div>
      <div class="ld-types">${indicators
        .map(
          ([k, title, detail]) => `<div>
        <span class="ld-symbol">${spinner(23, k)}</span>
        <span><b>${title}</b><small>${detail}</small></span></div>`,
        )
        .join("")}</div>
    </section></div>
    <div class="ld-jobs">
    ${jobs.map(jobMarkup).join("")}
    </div>`;
  }
  function bind() {
    const root = document.querySelector("#jump-loading");
    const disposeJobs = [...root.querySelectorAll(".ld-job")].map(jobDemo);
    const find = (q) => root.querySelector(q);
    const body = find("[data-ld-body]"),
      status = find("[data-ld-status]"),
      replay = find("[data-ld-replay]");
    let delay,
      mode = "skeleton";
    function select(next, done = false) {
      clearTimeout(delay);
      const empty = next === "skeleton";
      if (mode !== next) body.innerHTML = preview(empty);
      mode = next;
      body.setAttribute("aria-busy", "false");
      root
        .querySelectorAll("[data-ld-mode]")
        .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ldMode === mode)));
      status.textContent = empty ? "首次加载预览" : done ? "已更新 3 笔回款" : "最近 3 笔回款";
      replay.removeAttribute("aria-disabled");
      replay.innerHTML = glyph("arrows-clockwise", 16) + (empty ? "演示加载" : "刷新列表");
    }
    for (const b of root.querySelectorAll("[data-ld-mode]"))
      b.onclick = () => select(b.dataset.ldMode);
    replay.onclick = () => {
      if (replay.hasAttribute("aria-disabled")) return;
      replay.setAttribute("aria-disabled", "true");
      body.setAttribute("aria-busy", "true");
      status.textContent = mode === "skeleton" ? "正在加载回款…" : "正在刷新回款…";
      replay.innerHTML = spinner(16, "spokes") + (mode === "skeleton" ? "加载中" : "刷新中");
      delay = setTimeout(() => {
        if (root.isConnected) select("loaded", true);
      }, 1500);
    };

    // Each tick processes one actual sample day. Pausing never advances the numerator.
    const rows = receipts.filter((r) => r.day > -30);
    const run = find("[data-ld-run]"),
      reset = find("[data-ld-reset]"),
      ring = find(".ld-ring");
    let count = Math.floor(rows.length * 0.6),
      timer = 0;
    function display() {
      const percent = Math.round((count / rows.length) * 100);
      find("[data-ld-arc]").setAttribute("stroke-dashoffset", 100 - percent);
      ring.setAttribute("aria-valuenow", String(percent));
      find("[data-ld-percent]").textContent = percent;
      find("[data-ld-amount]").textContent = currency(sumAmounts(rows.slice(0, count)));
      find("[data-ld-total]").textContent = `${count} / ${rows.length} 笔`;
    }
    function state() {
      const done = count === rows.length;
      const action = timer ? "暂停" : done ? "下载" : count ? "继续" : "开始";
      run.innerHTML =
        glyph(timer ? "pause" : done ? "download-simple" : "play", 15, "fill") + action;
      const badge = find("[data-ld-state]");
      badge.dataset.running = String(!!timer);
      badge.innerHTML =
        (timer ? spinner(14) : glyph(done ? "check-circle" : count ? "pause" : "clock", 15)) +
        (timer ? "生成中" : done ? "可下载" : count ? "已暂停" : "待生成");
      reset.disabled = !count && !timer;
      display();
    }
    function pause() {
      clearInterval(timer);
      timer = 0;
    }
    run.onclick = () => {
      if (timer) pause();
      else if (count === rows.length) downloadReceipts(rows, "Orbit-回款报表.csv");
      else
        timer = setInterval(() => {
          if (!root.isConnected) return pause();
          count = Math.min(rows.length, count + 3);
          if (count === rows.length) {
            pause();
            state();
          } else display();
        }, 260);
      state();
    };
    reset.onclick = () => {
      pause();
      count = 0;
      state();
      run.focus();
    };
    state();
    const motion = find("[data-ld-motion]");
    const reduce = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    function setMotion(off) {
      root.toggleAttribute("data-ld-static", off);
      motion.disabled = reduce.matches;
      motion.innerHTML =
        glyph(off ? "play" : "pause", 14) +
        (reduce.matches ? "已跟随系统减少动态" : off ? "播放动效" : "暂停动效");
    }
    setMotion(reduce.matches);
    motion.onclick = () => setMotion(!root.hasAttribute("data-ld-static"));
    const change = () => setMotion(reduce.matches);
    reduce.addEventListener("change", change);
    return () => {
      clearTimeout(delay);
      pause();
      reduce.removeEventListener("change", change);
      for (const stop of disposeJobs) stop();
    };
  }
  return { render, bind, spinner, items, renderItem, bindItem };
})();
  return orbitLoading;
}
