// A user-triggered, offline demonstration. These timers never delay real page content.
const orbitLoading = (() => {
  const glyph = Scene.icon;
  const indicators = [
    ["spin", "环形旋转", "按钮提交"],
    ["spokes", "刻度转轮", "局部刷新"],
    ["dots", "跳动圆点", "等待响应"],
    ["line", "往返进度条", "总量未知"],
  ];
  function spinner(size = 16, style = "spin") {
    const ticks = style === "dots" ? 3 : style === "spokes" ? 10 : 0;
    const blocks = Array.from({ length: ticks }, (_, i) => `<i style="--i:${i}"></i>`).join("");
    return `<span class="ui-${style === "line" ? "wait-line" : style}" style="--ui-size:${size}px" aria-hidden="true">${blocks}</span>`;
  }
  function preview(placeholder) {
    return receipts
      .slice(0, 3)
      .map((row, i) => {
        if (placeholder)
          return `<div class="ld-row ld-skeleton" aria-hidden="true">
        <i class="ui-skeleton"></i><span><i class="ui-skeleton" style="width:${[42, 50, 37][i]}%"></i>
          <i class="ui-skeleton" style="width:${[63, 53, 60][i]}%"></i></span>
        <i class="ui-skeleton"></i><i class="ui-skeleton"></i></div>`;
        return `<button class="ld-row" data-receipt="${row.id}">${mark(row.client)}
        <span><b>${clients[row.client]}</b><small>${row.id} · ${plans[row.plan].name}</small></span>
        <span class="type ${row.type}">${row.type}</span><b>${currency(row.amount)}</b></button>`;
      })
      .join("");
  }
  function render() {
    return `<div class="ld-grid">
    <section class="lib-panel ld-preview">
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
    <section class="lib-panel ld-icons">
      <div class="ld-head"><h3>加载指示器</h3>
      <button class="plain" data-ld-motion></button></div>
      <div class="ld-types">${indicators
        .map(
          ([k, title, detail]) => `<div>
        <span class="ld-symbol">${spinner(23, k)}</span>
        <span><b>${title}</b><small>${detail}</small></span></div>`,
        )
        .join("")}</div>
    </section></div>`;
  }
  function bind() {
    const root = document.querySelector("#jump-loading");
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
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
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
    };
  }
  return { render, bind, spinner };
})();
