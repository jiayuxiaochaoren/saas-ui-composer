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
