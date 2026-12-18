// Offline editing reference. Every screen reads the same project revision.
// Frame intervals are [start, end). Only the locally generated backing track produces audio.
(() => {
  "use strict";
  const { escape: esc, icon: i } = Scene,
    root = document.querySelector("#scene");
  const params = new URLSearchParams(location.search),
    readOnly = params.get("access") === "read";
  const hasPreview = params.get("preview") !== "off";
  const hasEditor = params.get("frames") !== "off",
    hasMusic = params.get("music") !== "off";
  const canApply = hasEditor && params.get("rights") !== "off" && !readOnly;
  const fps = 24,
    seconds = 18,
    duration = fps * seconds,
    span = 72;
  const tracks = [
    ["video", "film-strip", "视频"],
    ["subtitles", "closed-captioning", "字幕"],
    ["tts", "microphone", "TTS 配音"],
    ["bgm", "music-notes", "背景音乐"],
    ["original", "waveform", "原声"],
    ["effects", "magic-wand", "画面效果"],
  ];
  const projects = [
    [
      "harbor",
      "拂晓，渔港的第一班船",
      "电影解说",
      "待审核",
      "林越",
      [
        "潮水退去，第一班渔船回港了。",
        "岸边的鱼筐，已经排成了长队。",
        "渔民们按大小分拣今天的收获。",
        "清晨的市集渐渐热闹起来。",
        "档口的第一笔交易很快敲定。",
        "海港的日常，就从这里开始。",
      ],
    ],
    ["hills", "在群山之间寻找夏天", "电影解说", "制作中", "陈舒"],
    ["city", "夜幕下的城市经济", "财经", "待审核", "叶文"],
    ["coffee", "一杯咖啡的价格从哪来", "财经", "需处理", "陈舒"],
    ["island", "海岛保护区的夏季观察", "新闻", "制作中", "陈舒"],
    ["rainforest", "雨林深处的特别来客", "电影解说", "已发布", "林越"],
    ["workshop", "老城手艺与新的学徒", "新闻", "待审核", "叶文"],
    ["mist", "清晨的雾穿过山谷", "电影解说", "制作中", "林越"],
  ].map(([pic, name, type, status, owner, text], n) => {
    const rev = {
      text: text || [
        name,
        "让我们从眼前的细节说起。",
        "每个变化，都留下了痕迹。",
        "把视角拉远，故事逐渐清晰。",
        "另一段故事正在发生。",
        "这就是今天的观察。",
      ],
      music: n % 2 ? "mist" : "tide",
      locked: {},
      muted: { original: true },
      volume: 24,
    };
    return {
      id: n,
      pic,
      name,
      type,
      status,
      owner,
      version: "V" + (3 - (n % 3)) + ".0",
      frame: 0,
      rev,
      saved: JSON.stringify(rev),
      undo: [],
      images:
        n === 0
          ? ["harbor", "harbor-crates", "harbor-fish", "harbor-market", "harbor-fish", "harbor"]
          : Array(6).fill(pic),
    };
  });
  const $ = (s) => root.querySelector(s),
    pad = (n) => String(n).padStart(2, "0"),
    tc = (n) => "00:" + pad(Math.floor(n / fps)) + ":" + pad(n % fps);
  let page = "projects",
    project = projects[0],
    mode = params.get("volume") === "large" ? "rows" : "grid",
    scope = "全部",
    search = "",
    type = "",
    autoSave = true,
    zoom = 1,
    raf = 0,
    lastY = 0,
    lastSelected = null;
  const current = () => Math.floor(project.frame / span);
  const frozen = () => readOnly || project.status === "已发布";
  const dirty = () => JSON.stringify(project.rev) !== project.saved;
  const song = () => StudioMusic.tracks.find((t) => t.id === project.rev.music);
  const iconButton = (cmd, label, name, attr = "") =>
    `<button class="vs-icon" data-vs="${cmd}" title="${label}" aria-label="${label}" ${attr}>${i(name, 17)}</button>`;
  root.innerHTML = `<div class="vs-top"><div>${i("film-slate", 22, "duotone")} <strong>视频解说工作台</strong><span> / </span><b></b></div><small>${readOnly ? "只读演示" : "演示数据 · 仅本次会话"}</small></div><div id="vs-content"></div><dialog id="vs-info" aria-labelledby="vs-info-title"></dialog><div id="vs-note" role="status"></div>`;
  const host = $("#vs-content"),
    dialog = $("#vs-info");
  let notice,
    mutePreview = false;
  function notify(msg) {
    clearTimeout(notice);
    $("#vs-note").textContent = msg;
    notice = setTimeout(() => ($("#vs-note").textContent = ""), 2600);
  }
  function preserveFocus(fn) {
    const sel = document.activeElement?.closest("[data-vs]");
    const target = sel?.dataset.vs;
    const pos = $("#vs-rail")?.scrollLeft;
    fn();
    if (pos && $("#vs-rail")) $("#vs-rail").scrollLeft = pos;
    if (target) $('[data-vs="' + target + '"]')?.focus({ preventScroll: true });
  }
  function save() {
    project.saved = JSON.stringify(project.rev);
    Admin.record("保存项目草稿", project.name + " · " + project.version);
  }
  function change(fn, merge = false) {
    if (frozen()) return;
    if (!merge) project.undo.push(JSON.stringify(project.rev));
    if (project.undo.length > 40) project.undo.shift();
    fn(project.rev);
    if (autoSave) {
      project.saved = JSON.stringify(project.rev);
      if (!merge) Admin.record("自动保存草稿", project.name);
    }
    updateDraft();
  }
  function updateDraft() {
    if (!$("#vs-draft")) return;
    $("#vs-draft").textContent = frozen()
      ? "当前版本只读"
      : dirty()
        ? "未保存的更改"
        : "草稿已保存";
    if ($("[data-vs=undo]")) $("[data-vs=undo]").disabled = !project.undo.length;
    if ($("[data-vs=save]")) $("[data-vs=save]").disabled = !dirty();
  }
  function list() {
    host.innerHTML = `<div class="vs-title"><h1>项目列表 <small>${projects.length}</small></h1>
 <div class="vs-tools"><label class="vs-search">${i("magnifying-glass", 17)}<input type="search" id="vs-q" value="${esc(search)}" placeholder="搜索项目、负责人" aria-label="搜索项目、负责人"></label>
 <select id="vs-type" aria-label="内容类型">${["", "电影解说", "新闻", "财经"].map((v) => `<option value="${v}" ${v === type ? "selected" : ""}>${v || "全部类型"}</option>`).join("")}</select>
 <div class="vs-views">${hasPreview ? iconButton("grid", "网格视图", "squares-four", `aria-pressed="${mode === "grid"}"`) : ""}${iconButton("rows", "列表视图", "rows", `aria-pressed="${mode === "rows"}"`)}</div></div></div>
 <div class="vs-tabs" role="group" aria-label="项目状态"></div><div id="vs-results"></div>`;
    $("#vs-q").oninput = (e) => {
      search = e.target.value;
      drawList();
    };
    $("#vs-type").onchange = (e) => {
      type = e.target.value;
      drawList();
    };
    drawList();
  }
  function drawList() {
    const records = projects.filter(
      (p) =>
        (!type || p.type === type) &&
        (p.name + p.owner + p.version).toLowerCase().includes(search.toLowerCase().trim()),
    );
    const results = (s) => records.filter((p) => s === "全部" || p.status === s);
    $(".vs-tabs").innerHTML = ["全部", "制作中", "待审核", "需处理", "已发布"]
      .map(
        (s) =>
          `<button data-vs="status:${s}" aria-pressed="${scope === s}">${s} <span>${results(s).length}</span></button>`,
      )
      .join("");
    const el = $("#vs-results");
    el.className = "vs-" + mode;
    el.innerHTML =
      results(scope)
        .map(
          (p) => `<article class="vs-project">
 <button class="vs-open" data-vs="open:${p.id}" aria-label="打开${p.name}">${hasPreview ? `<span class="vs-cover"><img alt="" src="${studioStills[p.pic]}"><small>00:18</small></span>` : ""}
 <span class="vs-name"><strong>${p.name}</strong><small>${p.type} · 中文 · ${p.version}</small>
 ${hasEditor ? `<span class="vs-jump">进入时间轴 ${i("arrow-up-right", 14)}</span>` : ""}</span></button>
 <div class="vs-state"><span data-phase="${p.status}">${p.status}</span><span>${p.owner}</span>
 <button class="vs-link" data-vs="detail:${p.id}" aria-label="${p.name}的项目详情">详情</button></div></article>`,
        )
        .join("") ||
      `<div class="vs-none">未找到符合条件的项目<button class="vs-btn" data-vs="reset">清除筛选</button></div>`;
  }
  function details(p) {
    dialog.innerHTML = `<header class="vs-between"><h2 id="vs-info-title">项目详情</h2>${iconButton("close", "关闭", "x")}</header>
 ${hasPreview ? `<img alt="" src="${studioStills[p.pic]}">` : ""}<h2>${p.name}</h2>
 <dl>${[["当前版本", p.version], ["内容类型", p.type], ["负责人", p.owner], ["制作状态", p.status], ["演示片长", "00:18 · 24 fps"], ...(hasMusic ? [["背景音乐", StudioMusic.tracks.find((t) => t.id === p.rev.music)?.name || "未指定"]] : [])].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
 ${hasEditor ? `<button class="vs-btn primary" data-vs="open:${p.id}">${i("film-strip")}进入时间轴</button>` : ""}`;
    if (!dialog.open) dialog.showModal();
  }
  function halt() {
    cancelAnimationFrame(raf);
    raf = 0;
    StudioMusic.stop();
    const play = $("[data-vs=play]");
    if (play) {
      play.innerHTML = i("play", 17, "fill");
      play.setAttribute("aria-label", "播放分镜");
      play.title = "播放分镜";
    }
  }
  function togglePlay() {
    if (raf) {
      halt();
      return;
    }
    if (project.frame >= duration - 1) seek(0);
    const start = performance.now(),
      from = project.frame;
    if (hasMusic && !mutePreview)
      StudioMusic.play(project.rev.music, from / fps, project.rev.volume / 100);
    const play = $("[data-vs=play]");
    play.innerHTML = i("pause", 17, "fill");
    play.setAttribute("aria-label", "暂停分镜");
    play.title = "暂停分镜";
    const step = (now) => {
      const next = from + Math.floor((Math.max(0, now - start) * fps) / 1000);
      seek(Math.min(duration - 1, next), true);
      if (next >= duration) {
        halt();
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function seek(f, follow = false) {
    if (!follow) halt();
    const prev = current();
    project.frame = Math.max(0, Math.min(duration - 1, Math.round(f)));
    $("#vs-cursor").value = project.frame;
    $("#vs-cursor").setAttribute("aria-valuetext", tc(project.frame));
    $("#vs-code").textContent = tc(project.frame);
    $("#vs-tracks").style.setProperty("--pos", (project.frame / duration) * 100 + "%");
    if (prev !== current() || !$("#vs-frame").getAttribute("src")) {
      $("#vs-frame").src = studioStills[project.images[current()]];
      $("#vs-caption").textContent = project.rev.text[current()];
      renderEditor();
      for (const el of host.querySelectorAll("[data-clip]"))
        el.setAttribute("aria-pressed", String(+el.dataset.clip === current()));
      const chosen = $(".vs-script [aria-pressed=true]");
      const script = $(".vs-script");
      if (
        chosen &&
        (chosen.offsetTop < script.scrollTop ||
          chosen.offsetTop + chosen.offsetHeight > script.scrollTop + script.clientHeight)
      )
        script.scrollTop = chosen.offsetTop;
    }
    const rail = $("#vs-rail"),
      offset = (project.frame / duration) * rail.scrollWidth;
    if (offset < rail.scrollLeft || offset >= rail.scrollLeft + rail.clientWidth)
      rail.scrollLeft = offset - rail.clientWidth * 0.35;
  }
  function renderEditor() {
    const n = current(),
      rev = project.rev;
    const block = frozen() || rev.locked.subtitles;
    $("#vs-properties").innerHTML =
      `<div class="vs-between"><h2>分段字幕</h2><small class="vs-segment">第 ${pad(n + 1)} 段</small></div>
 <div class="vs-time"><span>入点 <b>${tc(n * span)}</b></span><span>出点 <b>${tc((n + 1) * span)}</b></span></div>
 <label class="vs-copy">字幕文本 ${rev.locked.subtitles ? "· 已锁定" : ""}<textarea maxlength="50" rows="2" ${block ? "readonly" : ""}>${esc(rev.text[n])}</textarea></label>
 ${
   hasMusic
     ? `<div class="vs-between vs-mix"><div><h2>全片配乐</h2><strong>${i("music-notes", 17)} ${esc(song().name)}</strong></div><button class="vs-link" data-vs="library">音乐库 ${i("arrow-up-right", 14)}</button></div>
 <label class="vs-range">音量<input type="range" value="${rev.volume}" aria-label="背景音乐音量" ${frozen() || rev.locked.bgm ? "disabled" : ""}><output>${rev.volume}%</output></label>`
     : ""
 }`;
  }
  function waveform(samples) {
    return `<svg viewBox="0 0 ${samples.length * 3} 36" preserveAspectRatio="none" aria-hidden="true"><path stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="${samples.map((a, k) => `M${k * 3 + 1} ${18 - 15 * a}v${30 * a}`).join("")}"/></svg>`;
  }
  function timeline() {
    const r = project.rev;
    const visible = tracks.filter(([k]) => k !== "bgm" || hasMusic);
    const clips = (k) =>
      k === "bgm"
        ? `<div class="vs-audio">${waveform(StudioMusic.wave(r.music, 360).slice(0, Math.round((360 * seconds) / song().seconds)))}<b>${esc(song().name)}</b></div>`
        : ["tts", "original"].includes(k)
          ? `<div class="vs-audio"><b>${k === "tts" ? "未合成" : "未接入音频"}</b></div>`
          : k === "effects"
            ? `<span class="vs-fx">未添加效果</span>`
            : project.images
                .map(
                  (pic, n) =>
                    `<button data-vs="clip:${n}" data-clip="${n}" aria-label="定位${k === "video" ? "视频" : "字幕"}第${n + 1}段">${k === "video" ? `<img src="${studioStills[pic]}" alt=""><span>${pad(n + 1)}</span>` : `<span data-vs-caption="${n}">${esc(r.text[n] || "无字幕")}</span>`}</button>`,
                )
                .join("");
    host.innerHTML = `<div class="vs-title"><div class="vs-heading">${iconButton("back", "返回项目列表", "arrow-left")}<h1>${project.name}</h1><small>${project.version}</small></div>
 <div class="vs-tools"><small id="vs-draft"></small>${
   frozen()
     ? ""
     : `<label class="vs-switch">自动保存<input type="checkbox" class="ui-switch" role="switch" data-vs-auto ${autoSave ? "checked" : ""}></label>
 ${iconButton("undo", "撤销上一次修改", "arrow-u-up-left")}<button class="vs-btn primary" data-vs="save">${i("floppy-disk", 17)}保存草稿</button>`
 }</div></div>
 <div class="vs-edit">
 <section class="vs-panel vs-scriptpanel"><div class="vs-between"><h2>解说文稿</h2><small>6 段 · 中文</small></div>
 <div class="vs-script">${r.text.map((v, n) => `<button data-vs="clip:${n}" data-clip="${n}" aria-controls="vs-frame vs-properties"><time>${tc(n * span).slice(0, 5)}</time><span data-vs-caption="${n}">${esc(v || "无字幕")}</span></button>`).join("")}</div></section>
 <section class="vs-preview"><div><img id="vs-frame" alt="当前分镜"><span id="vs-caption"></span></div>
 <div class="vs-controls">${iconButton("prev", "上一段", "skip-back")}${iconButton("play", "播放分镜", "play")}${iconButton("next", "下一段", "skip-forward")}
 <span id="vs-code"></span><small>/ 00:18:00</small><small>分镜预览 · 24 fps</small></div></section>
 <section class="vs-panel" id="vs-properties"></section></div>
 <section class="vs-panel vs-timeline"><div class="vs-between"><h2>时间轴</h2><span class="vs-zoom">${iconButton("less", "缩小时间轴", "minus")}<output>${zoom * 100}%</output>${iconButton("more", "放大时间轴", "plus")}</span></div>
 <div class="vs-tray"><div class="vs-headers"><div>轨道</div>
 ${visible
   .map(
     ([k, g, label]) => `<div data-kind="${k}">${i(g, 16)}<span>${label}</span>
 ${!frozen() && ["subtitles", "bgm"].includes(k) ? iconButton("lock:" + k, label + (r.locked[k] ? "解锁" : "锁定"), r.locked[k] ? "lock-key" : "lock-key-open", `aria-pressed="${!!r.locked[k]}"`) : ""}
 ${k === "bgm" ? iconButton("mute", mutePreview ? "取消静音" : "静音", mutePreview ? "speaker-slash" : "speaker-high", `aria-pressed="${mutePreview}"`) : ""}</div>`,
   )
   .join("")}</div>
 <div id="vs-rail"><div id="vs-tracks" style="width:${zoom * 100}%">
 <div class="vs-ruler">${Array.from({ length: 6 }, (_, k) => `<span>00:${pad(k * 3)}</span>`).join("")}<input id="vs-cursor" aria-label="定位帧" type="range" min="0" max="${duration - 1}"></div>
 ${visible.map(([k]) => `<div class="vs-channel" data-kind="${k}">${clips(k)}</div>`).join("")}<div class="vs-head"></div>
 </div></div></div></section>`;
    seek(project.frame);
    updateDraft();
    $("[data-vs=less]").disabled = zoom <= 1;
    $("[data-vs=more]").disabled = zoom >= 4;
  }
  const modules = [
    { id: "projects", label: "项目列表", icon: "folder-simple" },
    ...(hasEditor ? [{ id: "timeline", label: "项目时间轴", icon: "film-strip" }] : []),
    ...(hasMusic ? [{ id: "music", label: "背景音乐库", icon: "music-notes" }] : []),
  ];
  function go(next, selected) {
    if (!modules.some((x) => x.id === next)) return;
    if (dialog.open) dialog.close();
    if (page === "projects" && next !== "projects") {
      lastY = window.scrollY;
      lastSelected = selected?.id;
    }
    halt();
    if (selected) project = selected;
    page = next;
    root.dataset.module = page;
    $(".vs-top b").textContent = modules.find((x) => x.id === page).label;
    host.innerHTML = "";
    if (page === "projects") list();
    else if (page === "timeline") timeline();
    else
      StudioMusic.mount(host, {
        project: project.name,
        selected: project.rev.music,
        locked: !!project.rev.locked.bgm,
        readOnly: !canApply || frozen(),
        onApply(id) {
          if (!canApply || frozen() || project.rev.locked.bgm) return;
          change((r) => (r.music = id));
          Admin.record("更换背景音乐", project.name + " · " + song().name);
          go("timeline");
          notify("已将《" + song().name + "》加入背景音乐轨");
        },
      });
    Admin.sync(page);
    window.scrollTo(0, page === "projects" ? lastY : 0);
    if (page === "projects" && lastSelected != null)
      $('[data-vs="open:' + lastSelected + '"]')?.focus({ preventScroll: true });
  }
  host.addEventListener("focusin", (e) => {
    if (e.target.matches(".vs-copy textarea,.vs-range input")) halt();
  });
  host.addEventListener("input", (e) => {
    const el = e.target;
    if (el.id === "vs-cursor") seek(+el.value);
    if (el.matches(".vs-copy textarea,.vs-range input") && !frozen()) {
      halt();
      const n = current();
      if (el.tagName === "TEXTAREA") {
        if (project.rev.locked.subtitles) return;
        change((r) => (r.text[n] = el.value), el.dataset.changed);
        $("#vs-caption").textContent = el.value;
        for (const span of root.querySelectorAll('[data-vs-caption="' + n + '"]'))
          span.textContent = el.value || "无字幕";
      } else {
        if (project.rev.locked.bgm) return;
        change((r) => (r.volume = +el.value), el.dataset.changed);
        $(".vs-range output").textContent = el.value + "%";
      }
      el.dataset.changed = "true";
    }
  });
  host.addEventListener("focusout", (e) => {
    delete e.target.dataset.changed;
  });
  host.addEventListener("change", (e) => {
    if (e.target.matches("[data-vs-auto]")) {
      autoSave = e.target.checked;
      if (autoSave && dirty()) save();
      updateDraft();
      notify(autoSave ? "本次会话已开启自动保存" : "已暂停自动保存，离开项目前请保存草稿");
    }
  });
  root.addEventListener("click", (e) => {
    const button = e.target.closest("[data-vs]");
    if (!button) return;
    const [action, arg] = button.dataset.vs.split(":");
    if (action === "close") dialog.close();
    if (action === "open") hasEditor ? go("timeline", projects[arg]) : details(projects[arg]);
    if (action === "detail") details(projects[arg]);
    if (action === "reset") {
      search = type = "";
      scope = "全部";
      list();
    }
    if (action === "status") {
      scope = arg;
      preserveFocus(drawList);
    }
    if ((action === "grid" && hasPreview) || action === "rows") {
      mode = action;
      preserveFocus(list);
    }
    if (page !== "timeline") return;
    const r = project.rev;
    if (action === "back") go("projects");
    if (action === "library") go("music");
    if (action === "save" && !frozen()) {
      save();
      updateDraft();
      notify("已保存当前演示草稿");
    }
    if (action === "play") togglePlay();
    if (action === "clip") seek(+arg * span);
    if (action === "next" || action === "prev")
      seek(Math.max(0, Math.min(5, current() + (action === "next" ? 1 : -1))) * span);
    if (["less", "more", "mute", "lock", "undo"].includes(action)) {
      halt();
      if (action === "less" || action === "more") zoom *= action === "less" ? 0.5 : 2;
      if (action === "lock" && !frozen()) change((v) => (v.locked[arg] = !v.locked[arg]));
      if (action === "mute") mutePreview = !mutePreview;
      if (action === "undo" && !frozen() && project.undo.length) {
        project.rev = JSON.parse(project.undo.pop());
        if (autoSave) save();
      }
      preserveFocus(timeline);
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) halt();
  });
  go("projects");
  Admin.mount({
    active: "projects",
    pages: modules,
    onNavigate: go,
    onSuspend() {
      $(".vm")?.dispatchEvent(new Event("studio-pause"));
      halt();
    },
    search(q) {
      return projects
        .filter((p) => (p.name + p.owner + p.version).toLowerCase().includes(q))
        .map((p) => ({
          label: p.name,
          detail: p.type + " · " + p.status,
          icon: "film-slate",
          run() {
            if(hasEditor)go("timeline", p); else {go("projects");details(p);}
          },
        }));
    },
  });
})();
