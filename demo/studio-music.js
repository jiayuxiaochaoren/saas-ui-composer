// Local demo. Generate original PCM once per cue and derive both waveforms from it.
const StudioMusic = (() => {
  const tracks = [
    [
      "tide",
      "潮汐之间",
      96,
      30,
      "宁静",
      "氛围电子",
      "#92d9ff #fbe2ba #5daaca #365a93 #162f69",
      50,
      [0, 3, 7, 14, 10, 5, 7, 12],
    ],
    [
      "mist",
      "云端来信",
      80,
      36,
      "温暖",
      "轻音乐",
      "#f9b5be #fdecc3 #ef9c75 #c46367 #642f56",
      53,
      [7, 12, 4, 7, 16, 14, 12, 7],
    ],
    [
      "flare",
      "飞越山谷",
      120,
      32,
      "动感",
      "电子舞曲",
      "#a19eff #ffcbdf #9c71cd #7047ab #371c73",
      45,
      [0, 12, 7, 12, 0, 15, 10, 7],
    ],
    [
      "pulse",
      "午夜信号",
      108,
      40,
      "悬疑",
      "极简电子",
      "#1c3458 #cf7699 #784377 #322858 #171734",
      43,
      [0, 1, 7, 12, 11, 7, 1, 7],
    ],
    [
      "dawn",
      "晨光漫步",
      72,
      40,
      "温暖",
      "木琴",
      "#ffcd7e #fff2d4 #d5a463 #916f4c #393330",
      55,
      [12, 9, 7, 4, 7, 12, 16, 14],
    ],
    [
      "wind",
      "林间风声",
      90,
      32,
      "宁静",
      "自然氛围",
      "#80daca #eff6d3 #59b5a5 #176662 #103f46",
      48,
      [7, 9, 12, 14, 16, 12, 9, 4],
    ],
    [
      "pending",
      "无尽公路",
      100,
      24,
      "动感",
      "流行",
      "#8fb8f0 #efe1c1 #6c96cc #4564a1 #273858",
      52,
      [4, 7, 9, 7, 12, 14, 16, 19],
    ],
    ["parsing", "落日飞行", null, 30, "", "", "#fabd89 #ffe9cf #e4787c #914976 #512a52"],
  ].map(([id, name, bpm, seconds, mood, style, colors, key, notes], i) => ({
    id,
    name,
    bpm,
    seconds,
    mood,
    style,
    colors: colors.split(" "),
    key,
    notes,
    i,
    status: notes ? "ready" : "analyzing",
    license: id === "pending" ? "pending" : "verified",
  }));
  const byId = (id) => tracks.find((t) => t.id === id);
  const playable = (t) => t?.status === "ready" && !!t.notes;
  const available = (t) => playable(t) && t.license === "verified";
  const clamp = (n, max = 1) => Math.max(0, Math.min(max, Number(n) || 0));
  const rate = 16000;
  const samples = new Map();
  function audio(t) {
    if (samples.has(t.id)) return samples.get(t.id);
    const pcm = new Float32Array(t.seconds * rate);
    const step = 30 / t.bpm;
    const frequency = (n) => 440 * 2 ** ((n - 69) / 12);
    const tau = 2 * Math.PI;
    const decay = Math.exp(-5 / (rate * step));
    const bassDecay = Math.exp(-1.2 / (rate * step));
    for (let n = 0; n < Math.round(t.seconds / step); ++n) {
      const offset = [0, -5, -3, -7][(n >> 3) % 4];
      const f = (tau * frequency(t.key + 12 + offset + t.notes[n % 8])) / rate;
      const bass = (tau * frequency(t.key + offset - 12)) / rate;
      const begin = Math.round(n * step * rate),
        end = Math.round((n + 1) * step * rate);
      const phrase = 0.66 + 0.33 * Math.sin((n + 0.5) * (0.15 + t.i * 0.052) + t.i);
      let loud =
        (0.57 + 0.24 * Math.cos(0.37 * n) + 0.16 * Math.cos(1.6 * n + t.i)) * 0.56 * phrase;
      let low = (n % 2 === 0 ? 0.17 : 0.03) * phrase;
      for (let i = begin; i < end; i++) {
        const p = i - begin;
        const edge = Math.min(1, p / 130, (end - i) / 260);
        pcm[i] =
          edge * (loud * (Math.sin(f * p) + 0.18 * Math.sin(2 * f * p)) + low * Math.sin(bass * p));
        loud *= decay;
        low *= bassDecay;
      }
    }
    samples.set(t.id, pcm);
    return pcm;
  }
  const peaks = new Map();
  function wave(id, count = 64) {
    const t = byId(id);
    if (!playable(t)) return [];
    const key = id + "-" + count;
    if (!peaks.has(key)) {
      const pcm = audio(t);
      const values = Array.from({ length: count }, (_, i) => {
        const end = Math.floor(((i + 1) * pcm.length) / count);
        let energy = 0,
          start = Math.floor((i * pcm.length) / count);
        for (let j = start; j < end; j++) energy += pcm[j] * pcm[j];
        return Math.sqrt(energy / Math.max(1, end - start));
      });
      const high = Math.max(...values, 0.001);
      peaks.set(
        key,
        values.map((v) => v / high),
      );
    }
    return peaks.get(key);
  }
  let context, source, gain, playback, started, offset, update, buffer, bufferedId;
  function position() {
    return source ? offset + context.currentTime - started : offset;
  }
  function stop() {
    if (source) {
      const old = source;
      source = null;
      old.onended = null;
      old.stop();
      old.disconnect();
      gain.disconnect();
    }
    cancelAnimationFrame(update);
    playback = null;
  }
  function play(id, seconds = 0, volume = 0.3, onEnd) {
    stop();
    const t = byId(id);
    if (!playable(t) || seconds >= t.seconds) return false;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      context ||= new Audio();
      // Scrubbing replaces the source, but reuses the last decoded buffer.
      if (bufferedId !== id) {
        const pcm = audio(t);
        buffer = context.createBuffer(1, pcm.length, rate);
        buffer.getChannelData(0).set(pcm);
        bufferedId = id;
      }
      const s = context.createBufferSource();
      gain = context.createGain();
      gain.gain.value = clamp(volume);
      s.buffer = buffer;
      s.connect(gain).connect(context.destination);
      s.onended = () => {
        if (source !== s) return;
        stop();
        onEnd?.();
      };
      offset = clamp(seconds, t.seconds);
      started = context.currentTime;
      s.start(0, offset);
      source = s;
      playback = id;
      if (context.state !== "running")
        context.resume().catch(() => {
          if (source === s) {
            stop();
            onEnd?.(true);
          }
        });
      return true;
    } catch {
      stop();
      return false;
    }
  }

  const saved = new Set(["mist", "dawn"]);
  let volume = 0.35,
    previousVolume = 0.35;
  const icon = Scene.icon;
  const clock = (n) => Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
  const esc = Scene.escape;
  function cover(t, hero = false) {
    const [a, b, c, d, e] = t.colors,
      k = t.i;
    const gradient = "vm-cover-" + t.id + (hero ? "-large" : "");
    const line = (y, j) =>
      Array.from({ length: 41 }, (_, i) => {
        const level =
          y +
          16 * Math.sin(i * 0.17 + j + k) +
          7 * Math.cos(i * 0.45 + j * 2 + k) +
          (k % 2 === 1 ? Math.sin(i * 2.1) * 4 : 0);
        return (i ? "L" : "M") + i * 10 + " " + level.toFixed(1);
      }).join(" ") + "V200H0Z";
    const sun = k % 2 === 0 ? 232 : 160;
    return `<svg class="vm-art" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="${gradient}" x1="0" y1="0" x2="0.2" y2="1"><stop stop-color="${a}"/><stop offset=".7" stop-color="${b}"/></linearGradient></defs>
      <rect width="400" height="200" fill="url(#${gradient})"/>
      <circle cx="${sun}" cy="${83 - (k % 3) * 9}" r="35" fill="#fffae2"/>
      <circle cx="${sun}" cy="${83 - (k % 3) * 9}" r="50" fill="#fffae2" opacity=".2"/>
      <path d="${line(112, 0)}" fill="${c}"/><path d="${line(136, 1)}" fill="${d}"/><path d="${line(159, 2)}" fill="${e}"/>
      <path d="M110 63q6 0 9 5q4-7 11-8m-43 15q5 0 7 3q2-4 8-5m41-23q6 0 8 4q3-5 9-6" fill="none" stroke="${d}" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }
  function bars(t, n) {
    const values = wave(t.id, n);
    const path = values
      .map((value, i) => `M${i * 4 + 2},${(22 - 20 * value).toFixed(1)}v${(40 * value).toFixed(1)}`)
      .join("");
    return `<svg class="vm-bars" viewBox="0 0 ${n * 4} 44" aria-hidden="true" preserveAspectRatio="none"><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  }
  const options = (labels) =>
    labels.map((label, i) => `<option value="${i === 0 ? "" : label}">${label}</option>`).join("");
  const trackState = (t) => (!playable(t) ? "解析中" : available(t) ? "已核验" : "待核验");
  const playIcon = (t) => icon(playback === t.id ? "pause" : "play", 16, "fill");
  function mount(host, { project, selected, locked, readOnly, onApply }) {
    stop();
    let choice = byId(selected) || tracks[0],
      shown = [],
      tab = "all",
      time = 0;
    host.innerHTML = `<section class="vm" aria-label="背景音乐库">
      <header class="vm-heading"><h1>背景音乐库</h1><div class="vm-tabs" role="group" aria-label="音乐视图">
        ${[
          ["all", "全部"],
          ["usable", "可用"],
          ["saved", "收藏"],
        ]
          .map(([key, text]) => `<button data-vm-tab="${key}">${text} <span></span></button>`)
          .join("")}
      </div></header>
      <div class="vm-layout">
        <section class="vm-card vm-library" aria-label="音乐列表">
          <div class="vm-filters">
            <label>${icon("magnifying-glass", 17)}<input data-vm-find type="search" aria-label="搜索名称、情绪或风格" placeholder="搜索名称、情绪或风格" maxlength="64"></label>
            <select data-vm-mood aria-label="按情绪筛选">${options(["全部情绪", "宁静", "温暖", "动感", "悬疑"])}</select>
            <select data-vm-tempo aria-label="按速度筛选">${options(["全部速度", "90 BPM 以下", "90–109 BPM", "110 BPM 以上"])}</select>
          </div>
          <div class="vm-head vm-grid" aria-hidden="true"><span>选择音轨查看详情</span><span>情绪与风格</span><span>波形</span><span>时长</span><span>BPM</span><span></span></div>
          <div data-vm-list></div><div class="vm-count" role="status"></div>
        </section>
        <aside class="vm-card vm-detail" id="vm-detail" aria-label="音轨详情"></aside>
      </div>
    </section>`;
    const root = host.querySelector(".vm"),
      $ = (s) => root.querySelector(s);
    function list() {
      const term = $("[data-vm-find]").value.trim().toLowerCase();
      const mood = $("[data-vm-mood]").value;
      const speed = $("[data-vm-tempo]").selectedIndex;
      shown = tracks.filter(
        (t) =>
          (tab === "all" || (tab === "saved" ? saved.has(t.id) : available(t))) &&
          (!term || [t.name, t.mood, t.style].join(" ").toLowerCase().includes(term)) &&
          (!mood || mood === t.mood) &&
          (!speed || (t.bpm && speed === (t.bpm < 90 ? 1 : t.bpm < 110 ? 2 : 3))),
      );
      // A filter changes the selection range, never the project's applied track.
      if (!shown.includes(choice)) {
        stop();
        time = 0;
        choice = shown[0];
      }
      for (const b of root.querySelectorAll("[data-vm-tab]")) {
        const key = b.dataset.vmTab;
        b.setAttribute("aria-pressed", tab === key);
        b.querySelector("span").textContent =
          key === "all"
            ? tracks.length
            : key === "saved"
              ? saved.size
              : tracks.filter(available).length;
      }
      $("[data-vm-list]").innerHTML =
        shown
          .map((t) => {
            const used = t.id === selected;
            const extra = !available(t) ? trackState(t) : used ? "项目使用中" : "";
            const timing = playable(t) ? clock(t.seconds) : "—";
            return `<div class="vm-row vm-grid" data-vm-row="${t.id}" data-active="${choice === t}">
          <div class="vm-track">
            <button class="vm-play" data-vm-play="${t.id}" aria-label="${playback === t.id ? "暂停" : "试听"} ${t.name}" ${!playable(t) ? "disabled" : ""}>${playIcon(t)}</button>
            <button data-vm-pick="${t.id}" aria-controls="vm-detail" aria-label="查看《${t.name}》详情" aria-pressed="${choice === t}">${cover(t)}<span><b>${t.name}</b>
              ${extra ? `<small class="${used ? "vm-used" : ""}">${extra}</small>` : ""}
              <small class="vm-meta">${playable(t) ? [t.mood, t.style, timing].join(" · ") : ""}</small></span></button>
          </div>
          <span class="vm-kind">${[t.mood, t.style].filter(Boolean).join(" · ") || "—"}</span>
          <span class="vm-wave">${playable(t) ? bars(t, 40) : "—"}</span><span class="vm-time">${timing}</span><span class="vm-bpm">${t.bpm ?? "—"}</span>
          <button class="vm-save" data-vm-star="${t.id}" aria-pressed="${saved.has(t.id)}" aria-label="收藏 ${t.name}" ${readOnly ? "disabled" : ""}>${icon("bookmark-simple", 19, saved.has(t.id) ? "fill" : "regular")}</button>
        </div>`;
          })
          .join("") ||
        `<div class="vm-empty">${icon("funnel", 28)}<span>没有符合条件的音轨</span><button class="vs-btn" data-vm-reset>重置筛选</button></div>`;
      $(".vm-count").textContent = "显示 " + shown.length + " 首，共 " + tracks.length + " 首";
      detail();
    }
    function reason() {
      if (readOnly) return "当前项目只读，可试听已解析音轨。";
      if (locked) return "背景音乐轨已锁定，请先在时间轴解锁。";
      if (!project) return "请先打开目标项目。";
      if (!playable(choice)) return "等待音频解析完成后再添加。";
      if (!available(choice)) return "授权尚未核验，仅可试听。";
      if (choice.id === selected) return "该音轨已用于当前项目。";
      return "";
    }
    function detail() {
      $(".vm-layout").classList.toggle("vm-no-selection", !choice);
      if (!choice) {
        $(".vm-detail").replaceChildren();
        return;
      }
      const t = choice,
        block = reason(),
        index = shown.indexOf(choice);
      $(".vm-detail").innerHTML = `<div class="vm-hero">${cover(t, true)}</div>
        <div class="vm-info">
          <div class="vm-current"><strong>音轨详情</strong><span>${index + 1} / ${shown.length}</span>
            <button data-vm-step="-1" aria-label="上一首" ${index === 0 ? "disabled" : ""}>${icon("caret-left", 16)}</button>
            <button data-vm-step="1" aria-label="下一首" ${index === shown.length - 1 ? "disabled" : ""}>${icon("caret-right", 16)}</button>
          </div>
          <div class="vm-title"><h2>${t.name}</h2><span class="${available(t) ? "vm-verified" : ""}">${icon(available(t) ? "seal-check" : "info", 16)}${playable(t) ? "授权" : ""}${trackState(t)}</span></div>
          <p>${playable(t) ? `${t.mood} · ${t.style} · ${t.bpm} BPM` : "暂无可试听音频"}</p>
          ${
            playable(t)
              ? `<div class="vm-seeker">${bars(t, 96)}<div>${bars(t, 96)}</div><input type="range" min="0" max="${t.seconds}" value="${time}" step="0.1" aria-label="试听进度" data-vm-seek></div>
            <div class="vm-player"><button class="vm-play" data-vm-play="${t.id}" aria-label="试听 ${t.name}">${playIcon(t)}</button><time></time><button data-vm-mute aria-label="试听静音" aria-pressed="${!volume}">${icon(volume ? "speaker-high" : "speaker-slash", 17)}</button><input data-vm-volume type="range" aria-label="试听音量" min="0" max="1" step=".01" value="${volume}"></div>`
              : ""
          }
          <dl><div><dt>目标项目</dt><dd>${esc(project || "未选择")}</dd></div>
          <div><dt>当前配乐</dt><dd>${byId(selected)?.name || "尚未添加"}</dd></div></dl>
          <button class="vs-btn primary" data-vm-apply aria-describedby="vm-message" ${block ? "disabled" : ""}>${icon(selected ? "arrows-clockwise" : "plus", 16)}${selected ? "替换背景音乐" : "加入背景音乐轨"}</button>
          <p id="vm-message" role="status">${block || "配乐将应用到当前项目的时间轴。"}</p>
        </div>`;
      syncPlayer();
    }
    function syncPlayer() {
      for (const b of root.querySelectorAll("[data-vm-play]")) {
        const t = byId(b.dataset.vmPlay);
        b.innerHTML = playIcon(t);
        b.setAttribute("aria-label", (playback === t.id ? "暂停 " : "试听 ") + t.name);
      }
      syncTime();
    }
    function setVolume(level) {
      if (volume) previousVolume = volume;
      volume = level;
      const mute = $("[data-vm-mute]");
      mute.innerHTML = icon(volume ? "speaker-high" : "speaker-slash", 17);
      mute.setAttribute("aria-pressed", String(!volume));
      $("[data-vm-volume]").value = volume;
      if (playback) gain.gain.setTargetAtTime(volume, context.currentTime, 0.012);
    }
    function syncTime() {
      const range = $("[data-vm-seek]");
      if (!range) return;
      range.value = time;
      range.setAttribute("aria-valuetext", clock(time));
      $(".vm-seeker").style.setProperty("--progress", (time / choice.seconds) * 100 + "%");
      $(".vm-player time").textContent = clock(time) + " / " + clock(choice.seconds);
    }
    function preview() {
      if (time >= choice.seconds) time = 0;
      const finish = (failed) => {
        time = 0;
        if (failed) $("#vm-message").textContent = "无法试听，请检查浏览器的音频权限。";
        syncPlayer();
      };
      if (!play(choice.id, time, volume, finish)) {
        finish(true);
        return;
      }
      const tick = () => {
        if (!root.isConnected || playback !== choice.id) return;
        time = clamp(position(), choice.seconds);
        syncTime();
        update = requestAnimationFrame(tick);
      };
      syncPlayer();
      tick();
    }
    function choose(t) {
      if (t === choice) return;
      stop();
      choice = t;
      time = 0;
      for (const row of root.querySelectorAll("[data-vm-row]")) {
        const active = row.dataset.vmRow === t.id;
        row.dataset.active = String(active);
        row.querySelector("[data-vm-pick]").setAttribute("aria-pressed", active);
      }
      detail();
    }
    root.addEventListener("studio-pause", () => {
      if(playback) {
        time=clamp(position(),choice.seconds);
        stop();
        syncPlayer();
      }
    });
    root.addEventListener("input", (e) => {
      const el = e.target;
      if (el.matches("[data-vm-seek]")) {
        time = +el.value;
        if (playback) {
          if (time === choice.seconds) {
            stop();
            syncPlayer();
          } else preview();
        } else syncTime();
      } else if (el.matches("[data-vm-volume]")) {
        setVolume(+el.value);
      } else if (el.matches(".vm-filters input,.vm-filters select")) list();
    });
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      const d = b.dataset;
      if ("vmMute" in d) {
        setVolume(volume ? 0 : previousVolume);
      } else if (d.vmTab) {
        tab = d.vmTab;
        list();
      } else if ("vmReset" in d) {
        tab = "all";
        $("[data-vm-find]").value = "";
        $("[data-vm-mood]").value = "";
        $("[data-vm-tempo]").selectedIndex = 0;
        list();
        $("[data-vm-find]").focus();
      } else if (d.vmStar && !readOnly) {
        const id = d.vmStar;
        if (saved.has(id)) saved.delete(id);
        else saved.add(id);
        list();
        ($(`[data-vm-star="${id}"]`) || $("[data-vm-star]") || $("[data-vm-reset]")).focus({
          preventScroll: true,
        });
      } else if (d.vmStep) {
        const next = shown[shown.indexOf(choice) + Number(d.vmStep)];
        if (!next) return;
        choose(next);
        ($(`[data-vm-step="${d.vmStep}"]:enabled`) || $("[data-vm-step]:enabled"))?.focus({
          preventScroll: true,
        });
        if (root.clientWidth >= 850)
          $(`[data-vm-row="${next.id}"]`).scrollIntoView({ block: "nearest" });
      } else if (d.vmPick) {
        choose(byId(d.vmPick));
        if (root.clientWidth < 850) {
          $(".vm-detail").scrollIntoView({ block: "nearest" });
          const el = $(".vm-title h2");
          el.tabIndex = -1;
          el.focus({ preventScroll: true });
        }
      } else if (d.vmPlay) {
        choose(byId(d.vmPlay));
        if (playback) {
          time = clamp(position(), choice.seconds);
          stop();
          syncPlayer();
        } else preview();
      } else if ("vmApply" in d && !reason()) {
        stop();
        onApply(choice.id);
      }
    });
    list();
  }
  return { mount, stop, tracks, play, wave };
})();
