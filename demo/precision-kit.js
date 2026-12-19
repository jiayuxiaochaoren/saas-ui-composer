"use strict";
const orbitPrecisionKit = (() => {
  const money = (n) => "¥" + n.toLocaleString("zh-CN"),
    repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const star = `<svg width="31" height="31" viewBox="0 0 32 32" aria-hidden="true"><path d="M14.15 4.5 Q16 .6 17.85 4.5 L21 10.7 L27.5 11.6 Q31.5 12.2 28.5 15.1 L23.9 19.7 L25 26.2 Q25.65 30.5 22.1 28.5 L16 25.25 L9.9 28.5 Q6.35 30.5 7 26.2 L8.1 19.7 L3.5 15.1 Q.5 12.2 4.5 11.6 L11 10.7Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  const prices = [2, 4, 5, 6, 4, 9, 11, 14, 10, 8, 6, 9, 13, 9, 5, 6, 9, 8, 6, 4, 5, 3, 3, 2],
    labels = ["很不满意", "不满意", "一般", "满意", "非常满意"];
  const items = [
    {
      id: "pk-quantity",
      title: "席位步进器",
      keywords: "计数器 长按 加减 数量 价格 试算 stepper",
      icon: "Users",
      render: () =>
        `<div class="pk-line"><span>团队版 · 月付</span><span>¥89 / 席</span></div><div class="pk-qty"><button type="button" aria-label="减少席位">−</button><input aria-label="席位数" type="number" min="1" max="100" inputmode="numeric" value="12"><button type="button" aria-label="增加席位">+</button></div><div class="pk-line"><span>每月合计</span><output></output></div>`,
    },
    {
      id: "pk-price",
      title: "双端价格区间",
      keywords: "价格范围 筛选 双滑块 分布区间 价格过滤 range slider",
      icon: "SlidersHorizontal",
      render: () => `<div class="pk-line"><output></output><span class="pk-hits"></span></div>
<div class="pk-distribution" aria-hidden="true">${prices.map((x) => `<i style="height:${(x / 14) * 100}%"></i>`).join("")}</div>
<div class="pk-track"><div class="pk-rail"></div>${["最低价格", "最高价格"].map((s) => `<button type="button" role="slider" aria-label="${s}"></button>`).join("")}</div>
<div class="pk-line"><span>¥0</span><button class="plain pk-all" type="button">全部价格</button><span>¥2,400</span></div>`,
    },
    {
      id: "pk-aspect",
      title: "导出比例锁",
      keywords: "锁定 宽高 联动 数字 尺寸 像素 aspect lock",
      icon: "Expand",
      render: () => `<div class="pk-art"><span><b></b></span></div><div class="pk-pixels">
<label>宽<input type="number" min="1" max="8192" aria-label="宽度像素" inputmode="numeric" value="1920"></label>
<button type="button" aria-label="锁定宽高比" title="锁定宽高比"></button>
<label>高<input type="number" min="1" max="8192" aria-label="高度像素" inputmode="numeric" value="1080"></label></div>
<div class="pk-line"><span class="pk-linked" role="status"></span><button type="button" class="plain pk-reset">还原尺寸</button></div>`,
    },
    {
      id: "pk-storage",
      title: "容量换算",
      keywords: "单位 存储 流量 换算 容量 配额 二进制 unit toggle",
      icon: "Database",
      render: () => `<div class="pk-line"><span>已用空间</span><span>总计 8 GiB</span></div>
<div class="pk-meter"><output></output><div role="group" aria-label="显示单位">${["MiB", "GiB"].map((x) => `<button type="button">${x}</button>`).join("")}</div></div>
<div class="pk-segments" aria-hidden="true">${repeat(32, () => "<i></i>")}</div>
<div class="pk-line"><span class="pk-remaining"></span><button type="button" class="plain pk-toggle"></button></div>`,
    },
    {
      id: "pk-money",
      title: "金额输入",
      keywords: "人民币 金额 千分位 格式化 精度 税额 校验 currency",
      icon: "Wallet",
      render:
        () => `<label class="pk-line" for="pk-received"><span>含税金额</span><span>税率 6%</span></label>
<div class="pk-money-box"><span>¥</span><input id="pk-received" inputmode="decimal" type="text" autocomplete="off" aria-describedby="pk-split" value="12,720.00"></div><div id="pk-split" role="status"></div>`,
    },
    {
      id: "pk-code",
      title: "分格验证码",
      keywords: "口令 短信 粘贴 校验 一次性 OTP 验证码",
      icon: "Hash",
      render:
        () => `<div class="pk-line"><span>演示码 642 819</span><button class="plain pk-fill" type="button">填入示例</button></div>
<div class="pk-digits"><input type="text" inputmode="numeric" autocomplete="off" aria-label="输入六位演示码" aria-describedby="pk-code-hint" spellcheck="false">${repeat(6, () => '<span aria-hidden="true"></span>')}</div>
<div class="pk-line"><span role="status" id="pk-code-hint">可直接粘贴六位数字</span><button class="plain pk-clear" type="button">清空</button></div>`,
    },
    {
      id: "pk-shortcut",
      title: "快捷键录制",
      keywords: "键盘 快捷键 快捷方式 冲突检测 hotkey shortcut key",
      icon: "CornerDownRight",
      render:
        () => `<div class="pk-line"><span>新建回款单</span><button class="plain pk-default" type="button">还原默认</button></div>
<button class="pk-recorder" type="button" aria-describedby="pk-shortcut-hint"></button><div class="pk-line" role="status" id="pk-shortcut-hint"></div>`,
    },
    {
      id: "pk-rating",
      title: "服务评分",
      keywords: "评价 满意度 反馈 星级 星星 评分 满意打分 stars rating",
      icon: "MessageCircle",
      render:
        () => `<div class="pk-line"><span>本次服务体验</span><button class="plain pk-clear" type="button">清除评分</button></div>
<div class="pk-stars" role="radiogroup" aria-label="服务评分">${labels.map((x, i) => `<button type="button" role="radio" aria-label="${i + 1} 星，${x}">${star}</button>`).join("")}</div>
<div class="pk-line"><output></output><span class="pk-label"></span></div>`,
    },
  ];
  function quantity(root) {
    const input = root.querySelector("input"),
      buttons = root.querySelectorAll(".pk-qty button"),
      output = root.querySelector("output");
    let last = 12,
      timer,
      held = false;
    function render() {
      const n = input.valueAsNumber,
        valid = Number.isInteger(n) && n >= 1 && n <= 100;
      input.setAttribute("aria-invalid", !valid);
      if (valid) last = n;
      output.textContent = valid ? money(n * 89) : "请输入 1–100";
      buttons[0].disabled = last === 1;
      buttons[1].disabled = last === 100;
    }
    const stop = () => clearTimeout(timer);
    function step(delta) {
      input.value = String(Math.min(100, Math.max(1, last + delta)));
      render();
    }
    input.oninput = render;
    input.onblur = () => {
      input.value = last;
      render();
    };
    input.onkeydown = (e) => {
      if (e.key === "Enter") input.blur();
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        step(e.key === "Home" ? -100 : 100);
      }
    };
    buttons.forEach((btn, i) => {
      const direction = i ? 1 : -1;
      btn.onpointerdown = (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        held = false;
        stop();
        btn.setPointerCapture(e.pointerId);
        let ticks = 0;
        const run = () => {
          if (
            !btn.isConnected ||
            !btn.hasPointerCapture(e.pointerId) ||
            btn.disabled ||
            document.hidden ||
            !btn.getClientRects().length
          )
            return;
          held = true;
          step(direction);
          timer = setTimeout(run, ++ticks > 8 ? 60 : 125);
        };
        timer = setTimeout(run, 400);
      };
      btn.onlostpointercapture = btn.onpointerup = btn.onpointercancel = btn.onblur = stop;
      btn.onclick = (e) => {
        if (!held || e.detail === 0) step(direction);
        held = false;
      };
    });
    render();
    return stop;
  }
  function range(root) {
    const track = root.querySelector(".pk-track"),
      knobs = track.querySelectorAll("button"),
      positions = [4, 17],
      amount = (i) => money(i * 100);
    function render() {
      const [lo, hi] = positions;
      root.querySelector("output").textContent = `${amount(lo)} – ${amount(hi)}`;
      root.querySelector(".pk-hits").textContent =
        prices.slice(lo, hi).reduce((a, b) => a + b, 0) + " 件商品";
      root
        .querySelectorAll(".pk-distribution i")
        .forEach((bar, i) => bar.classList.toggle("pk-in", i >= lo && i < hi));
      track.style.setProperty("--pk-left", (lo / 24) * 100 + "%");
      track.style.setProperty("--pk-right", 100 - (hi / 24) * 100 + "%");
      knobs.forEach((btn, i) => {
        const v = positions[i] * 100;
        btn.setAttribute("aria-valuemin", i ? 200 : 0);
        btn.setAttribute("aria-valuemax", i ? 2400 : 2200);
        btn.setAttribute("aria-valuenow", v);
        btn.setAttribute("aria-valuetext", v + " 元");
      });
    }
    function move(i, v) {
      positions[i] = Math.max(i ? 2 : 0, Math.min(i ? 24 : 22, v));
      if (positions[1] - positions[0] < 2) positions[1 - i] = positions[i] + (i ? -2 : 2);
      render();
    }
    knobs.forEach((btn, i) => {
      btn.onkeydown = (e) => {
        const k = positions[i],
          n = e.shiftKey ? 5 : 1;
        const next = {
          ArrowLeft: k - n,
          ArrowDown: k - n,
          ArrowRight: k + n,
          ArrowUp: k + n,
          Home: 0,
          End: 24,
          PageUp: k + 5,
          PageDown: k - 5,
        }[e.key];
        if (next !== undefined) {
          e.preventDefault();
          move(i, next);
        }
      };
    });
    let drag = null;
    const pos = (e) => {
      const box = track.getBoundingClientRect();
      return Math.round(((e.clientX - box.left) / box.width) * 24);
    };
    track.onpointerdown = (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      const x = pos(e),
        hit = Array.from(knobs).indexOf(e.target.closest("button"));
      const i = hit >= 0 ? hit : Number(x > (positions[0] + positions[1]) / 2);
      drag = { i, x, original: positions.slice(), onKnob: hit >= 0 };
      knobs[i].focus({ preventScroll: true });
      track.setPointerCapture(e.pointerId);
      if (hit < 0) move(i, x);
    };
    track.onpointermove = (e) => {
      if (!drag || !track.hasPointerCapture(e.pointerId)) return;
      const { i, x, original, onKnob } = drag;
      move(i, onKnob ? original[i] + pos(e) - x : pos(e));
    };
    track.onpointerup = track.onlostpointercapture = () => {
      drag = null;
    };
    track.onpointercancel = () => {
      if (drag) {
        positions.splice(0, 2, ...drag.original);
        drag = null;
        render();
      }
    };
    root.querySelector(".pk-all").onclick = () => {
      positions.splice(0, 2, 0, 24);
      render();
    };
    render();
  }

  function aspect(root) {
    const inputs = [...root.querySelectorAll(".pk-pixels input")],
      lock = root.querySelector(".pk-pixels button"),
      art = root.querySelector(".pk-art b"),
      indicator = root.querySelector(".pk-linked");
    let ratio = 16 / 9,
      ratioLabel = "16 ∶ 9",
      previous = [1920, 1080];
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    function draw() {
      const [w, h] = previous,
        d = gcd(w, h),
        r = w / h;
      art.style.width = 100 * Math.min(1, r / (16 / 9)) + "%";
      art.style.height = 100 * Math.min(1, 16 / 9 / r) + "%";
      if (lock.getAttribute("aria-pressed") !== String(!!ratio)) {
        lock.setAttribute("aria-pressed", !!ratio);
        lock.innerHTML = Scene.icon(ratio ? "lock-key" : "lock-key-open", 17);
      }
      if (!ratio) ratioLabel = `${w / d} ∶ ${h / d}`;
      indicator.textContent = `${ratio ? "锁定" : "自由"} · ${ratioLabel}`;
    }
    function update(i) {
      const values = inputs.map((el) => el.valueAsNumber);
      if (ratio) values[1 - i] = Math.round(i ? values[i] * ratio : values[i] / ratio);
      const valid = values.every((n) => Number.isInteger(n) && n > 0 && n <= 8192);
      inputs[i].setAttribute("aria-invalid", !valid);
      if (!valid) {
        indicator.textContent = "宽高需为 1–8192 像素";
        return;
      }
      previous = values;
      if (ratio) inputs[1 - i].value = values[1 - i];
      draw();
    }
    inputs.forEach((el, i) => {
      el.oninput = () => update(i);
      el.onblur = () => {
        el.value = previous[i];
        el.setAttribute("aria-invalid", "false");
        draw();
      };
      el.onkeydown = (e) => {
        if (e.key === "Enter") el.blur();
      };
    });
    lock.onclick = () => {
      ratio = ratio ? 0 : previous[0] / previous[1];
      draw();
    };
    root.querySelector(".pk-reset").onclick = () => {
      ratio = 16 / 9;
      ratioLabel = "16 ∶ 9";
      inputs[0].value = 1920;
      update(0);
    };
    draw();
  }
  function storage(root) {
    const buttons = root.querySelectorAll(".pk-meter button"),
      toggle = root.querySelector(".pk-toggle");
    let unit = 1,
      trash = true;
    function show() {
      const used = trash ? 5504 : 4224;
      function fmt(mib) {
        return unit ? (mib / 1024).toFixed(3) : mib.toLocaleString("zh-CN");
      }
      root.querySelector("output").textContent = fmt(used);
      root.querySelector(".pk-remaining").textContent =
        `可用 ${fmt(8192 - used)} ${unit ? "GiB" : "MiB"}`;
      root
        .querySelectorAll(".pk-segments i")
        .forEach((bar, i) =>
          bar.style.setProperty("--pk-fill", Math.max(0, Math.min(1, used / 256 - i))),
        );
      buttons.forEach((btn, i) => btn.setAttribute("aria-pressed", unit === i));
      toggle.textContent = trash ? "移除缓存" : "恢复缓存";
    }
    buttons.forEach(
      (btn, i) =>
        (btn.onclick = () => {
          unit = i;
          show();
        }),
    );
    toggle.onclick = () => {
      trash = !trash;
      show();
    };
    show();
  }
  function currencyField(root) {
    const field = root.querySelector("input"),
      split = root.querySelector("#pk-split");
    const fmt = (cents) =>
      (cents / 100).toLocaleString("zh-CN", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
    let cents = 1272000;
    function check() {
      const value = field.value.trim().replace(/^[￥¥]\s*/, "");
      const valid =
        /^(?:\d{1,8}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{0,2})?$/.test(value) &&
        Number(value.replaceAll(",", "")) < 1e8;
      field.setAttribute("aria-invalid", !valid);
      if (!valid) {
        split.textContent = "请输入 8 位以内金额，最多两位小数";
        return false;
      }
      const [yuan, fraction = ""] = value.replaceAll(",", "").split(".");
      cents = Number(yuan) * 100 + Number(fraction.padEnd(2, "0"));
      const tax = Math.round((cents * 6) / 106);
      split.innerHTML = `<div class="pk-line"><span>未税金额</span><b>¥${fmt(cents - tax)}</b></div><div class="pk-line"><span>税额</span><b>¥${fmt(tax)}</b></div>`;
      return true;
    }
    field.onfocus = () => {
      if (field.getAttribute("aria-invalid") === "true") return;
      const clean = (s) => s.replaceAll(",", "");
      const pos = (i) => clean(field.value.slice(0, i)).length;
      const range = [pos(field.selectionStart), pos(field.selectionEnd)];
      field.value = clean(field.value);
      field.setSelectionRange(...range);
    };
    field.oninput = (e) => {
      if (!e.isComposing) check();
    };
    field.onblur = () => {
      if (check()) field.value = fmt(cents);
    };
    field.onkeydown = (e) => {
      if (!e.isComposing && e.key === "Enter") field.blur();
    };
    check();
  }
  function code(root) {
    const input = root.querySelector("input"),
      digits = root.querySelectorAll(".pk-digits span"),
      hint = root.querySelector("#pk-code-hint");
    const parse = (s) => s.normalize("NFKC").replace(/\D/g, "").slice(0, 6);
    function cursor() {
      digits.forEach((el, i) =>
        el.classList.toggle("pk-cursor", i === Math.min(input.selectionStart, 5)),
      );
    }
    function show() {
      const got = input.value,
        done = got.length === 6,
        ok = got === "642819";
      input.setAttribute("aria-invalid", done && !ok);
      input.classList.toggle("pk-ok", ok);
      digits.forEach((el, i) => {
        el.textContent = got[i] || "";
      });
      hint.textContent = ok
        ? "演示校验通过"
        : done
          ? "演示码不匹配"
          : got.length
            ? `还差 ${6 - got.length} 位`
            : "可直接粘贴六位数字";
      cursor();
    }
    function set(s) {
      input.value = s;
      input.focus({ preventScroll: true });
      show();
    }
    input.oninput = (e) => {
      if (e.isComposing) return;
      const pos = parse(input.value.slice(0, input.selectionStart)).length;
      input.value = parse(input.value);
      input.setSelectionRange(pos, pos);
      show();
    };
    input.onpaste = (e) => {
      const digits = parse(e.clipboardData.getData("text"));
      if (digits.length === 6) {
        e.preventDefault();
        set(digits);
      }
    };
    input.onkeyup = input.onfocus = input.onselect = cursor;
    input.onclick = (e) => {
      const i = Math.min(Math.floor((e.offsetX / input.clientWidth) * 6), input.value.length);
      input.setSelectionRange(i, Math.min(input.value.length, i + 1));
      cursor();
    };
    root.querySelector(".pk-clear").onclick = () => set("");
    root.querySelector(".pk-fill").onclick = () => set("642819");
    show();
  }
  function shortcut(root) {
    const rec = root.querySelector(".pk-recorder"),
      hint = root.querySelector("#pk-shortcut-hint"),
      initial = ["Alt", "Shift", "N"];
    let keys = initial,
      recording = false;
    function show(msg) {
      rec.setAttribute("aria-pressed", recording);
      rec.innerHTML = recording ? "按下组合键…" : keys.map((k) => `<kbd>${k}</kbd>`).join("");
      hint.textContent = msg || (recording ? "按 Esc 取消录制" : "点击录制，仅演示组合键设置");
    }
    rec.onclick = () => {
      rec.focus({ preventScroll: true });
      recording = !recording;
      show();
    };
    rec.onblur = () => {
      if (recording) {
        recording = false;
        show();
      }
    };
    rec.onkeydown = (e) => {
      if (!recording || e.key === "Tab") return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat || e.isComposing) return;
      if (e.key === "Escape") {
        recording = false;
        show();
        return;
      }
      const mods = [
        e.ctrlKey && "Ctrl",
        e.metaKey && "⌘",
        e.altKey && "Alt",
        e.shiftKey && "Shift",
      ].filter(Boolean);
      const key =
        e.code.match(/^(?:Key|Digit)([A-Z0-9])$/)?.[1] ||
        (/^[a-z0-9]$/i.test(e.key) ? e.key.toUpperCase() : null);
      if (!key || !mods.length || mods.join() === "Shift")
        return show("请加 Ctrl、⌘ 或 Alt 和字母或数字");
      if ((e.ctrlKey || e.metaKey) && key === "K") return show("与查找组件冲突，请换一组");
      if ((e.ctrlKey || e.metaKey) && "WTRNLQPSFZACXV".includes(key))
        return show("常用快捷键已占用，请换一组");
      keys = [...mods, key];
      recording = false;
      show("已录制，仅本示例可见");
    };
    root.querySelector(".pk-default").onclick = () => {
      keys = initial;
      recording = false;
      show();
    };
    show();
  }
  function rating(root) {
    const stars = [...root.querySelectorAll(".pk-stars button")],
      clear = root.querySelector(".pk-clear");
    let n = 4;
    function display(x) {
      root.querySelector("output").textContent = x ? `${x} / 5` : "未评分";
      root.querySelector(".pk-label").textContent = labels[x - 1] || "请选择星级";
      stars.forEach((btn, i) => btn.classList.toggle("pk-filled", x > i));
    }
    function commit(x) {
      n = x;
      display(n);
      stars.forEach((btn, i) => {
        btn.tabIndex = Math.max(0, n - 1) === i ? 0 : -1;
        btn.setAttribute("aria-checked", n === i + 1);
      });
    }
    stars.forEach((btn, i) => {
      btn.onclick = () => commit(i + 1);
      btn.onpointerenter = (e) => {
        if (e.pointerType === "mouse") display(i + 1);
      };
      btn.onkeydown = (e) => {
        const index = {
          ArrowLeft: (i + 4) % 5,
          ArrowDown: (i + 4) % 5,
          ArrowRight: (i + 1) % 5,
          ArrowUp: (i + 1) % 5,
          Home: 0,
          End: 4,
        }[e.key];
        if (index === undefined) return;
        e.preventDefault();
        stars[index].focus();
        commit(index + 1);
      };
    });
    root.querySelector(".pk-stars").onpointerleave = () => display(n);
    clear.onclick = () => commit(0);
    commit(n);
  }
  function bind(root) {
    const setup = [quantity, range, aspect, storage, currencyField, code, shortcut, rating];
    const cleanup = items
      .map(({ id }, i) => setup[i](root.querySelector("#" + id)))
      .filter(Boolean);
    return () => cleanup.forEach((stop) => stop());
  }
  return { items, bind };
})();
