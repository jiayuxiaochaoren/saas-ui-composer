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
