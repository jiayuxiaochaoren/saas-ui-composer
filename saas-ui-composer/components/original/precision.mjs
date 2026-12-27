// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles=".pk-line,\n.pk-qty,\n.pk-meter,\n.pk-money-box,\n.pk-pixels,\n.pk-stars {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  justify-content: space-between;\n}\n.pk-line {\n  font-size: 12px;\n  color: var(--muted);\n  min-height: 24px;\n  line-height: 1.45;\n}\n.pk-line button.plain {\n  font-size: 12px;\n  padding: 4px 8px;\n  min-height: 28px;\n  color: var(--ink);\n  background: var(--soft);\n  border-radius: 7px;\n}\n.pk-line button.plain:hover:enabled {\n  background: var(--tint);\n  color: var(--ink);\n}\n.pk-line output,\n.pk-line b {\n  font-size: 15px;\n  letter-spacing: -0.015em;\n  font-weight: 590;\n  color: var(--ink);\n}\n.pk-line b {\n  font-size: 13px;\n}\n#jump-precision input[type=\"number\"] {\n  appearance: textfield;\n}\n#jump-precision input::-webkit-inner-spin-button {\n  appearance: none;\n  margin: 0;\n}\n.pk-qty {\n  padding: 6px;\n  gap: 4px;\n  background: var(--soft);\n  border-radius: 16px;\n}\n.pk-qty button {\n  border-radius: 12px;\n  height: 44px;\n  width: 44px;\n  padding: 0;\n  font-size: 23px;\n  flex: none;\n  line-height: 1;\n  touch-action: manipulation;\n  user-select: none;\n  -webkit-user-select: none;\n}\n.pk-qty button:active:enabled {\n  transform: scale(0.94);\n}\n.pk-qty input {\n  font-size: 27px;\n  text-align: center;\n  letter-spacing: -0.04em;\n  padding: 0;\n  width: 100%;\n  font-weight: 570;\n  border: 0;\n  box-shadow: none;\n  background: transparent;\n}\n#jump-precision input[aria-invalid=\"true\"] {\n  color: var(--danger-ink);\n}\n#pk-price .kit-body {\n  gap: 5px;\n}\n.pk-distribution {\n  display: flex;\n  align-items: end;\n  gap: 2px;\n  height: 57px;\n  margin: 4px 13px -15px;\n}\n.pk-distribution i,\n.pk-segments i {\n  flex: 1;\n  border-radius: 3px 3px 0 0;\n  background: var(--line);\n  transition: background 0.16s;\n}\n.pk-distribution .pk-in {\n  background: linear-gradient(\n    var(--primary),\n    color-mix(in srgb, var(--primary) 34%, var(--surface))\n  );\n}\n.pk-track {\n  height: 38px;\n  display: flex;\n  position: relative;\n  align-items: center;\n  cursor: pointer;\n  touch-action: none;\n  margin: 0 13px;\n}\n.pk-rail {\n  height: 4px;\n  flex: 1;\n  background: linear-gradient(\n    to right,\n    var(--line) var(--pk-left),\n    var(--primary) var(--pk-left) calc(100% - var(--pk-right)),\n    var(--line) 0\n  );\n  border-radius: 4px;\n}\n.pk-track button[role=\"slider\"] {\n  position: absolute;\n  width: 24px;\n  min-height: 34px;\n  padding: 0;\n  border: none;\n  box-shadow: none;\n  background: none;\n  border-radius: 12px;\n  cursor: grab;\n}\n.pk-track button:first-of-type {\n  left: var(--pk-left);\n  transform: translateX(-50%);\n}\n.pk-track button:last-of-type {\n  right: var(--pk-right);\n  transform: translateX(50%);\n}\n.pk-track button::before {\n  content: \"\";\n  display: block;\n  width: 14px;\n  height: 14px;\n  background: var(--on-primary);\n  border-radius: 50%;\n  border: 2px solid var(--primary);\n  box-shadow: 0 1px 5px var(--kit-shade-deep);\n  transition: transform 0.18s;\n}\n.pk-track button:hover:before,\n.pk-track button:focus-visible:before {\n  transform: scale(1.15);\n}\n.pk-track button:focus-visible {\n  z-index: 1;\n}\n.pk-art {\n  display: grid;\n  place-items: center;\n  background: radial-gradient(circle, var(--orbit-control-hover) 1px, transparent 1px) center / 9px\n    9px;\n  border-radius: 9px;\n  padding: 6px 0;\n}\n.pk-art span {\n  display: grid;\n  place-items: center;\n  width: 90px;\n  aspect-ratio: 16/9;\n}\n.pk-art b {\n  border: 1px solid var(--chart-2-ink);\n  border-radius: 4px;\n  background: repeating-linear-gradient(\n    -45deg,\n    color-mix(in srgb, var(--chart-2-ink) 36%, var(--surface)) 0 2px,\n    color-mix(in srgb, var(--chart-2-ink) 14%, var(--surface)) 2px 6px\n  );\n  transition:\n    width 0.15s,\n    height 0.15s;\n}\n.pk-pixels label {\n  position: relative;\n  display: flex;\n  flex: 1;\n  min-width: 0;\n  align-items: center;\n  font-size: 12px;\n  color: var(--muted);\n  text-indent: 9px;\n}\n.pk-pixels input {\n  position: absolute;\n  width: 100%;\n  padding: 8px 8px 8px 25px;\n  text-align: right;\n  font-size: 14px;\n  font-weight: 550;\n  color: var(--ink);\n  background: transparent;\n}\n.pk-pixels button {\n  width: 34px;\n  height: 36px;\n  padding: 0;\n  flex: none;\n  border: 0;\n  box-shadow: none;\n}\n.pk-pixels button[aria-pressed=\"true\"] {\n  background: var(--tint);\n  color: var(--accent);\n}\n.pk-meter output {\n  font-size: clamp(23px, 10cqi, 30px);\n  font-weight: 570;\n  letter-spacing: -0.04em;\n  line-height: 1.15;\n}\n.pk-meter div {\n  display: flex;\n  border-radius: 10px;\n  padding: 3px;\n  background: var(--soft);\n}\n.pk-meter button {\n  font-size: 12px;\n  padding: 5px 10px;\n  min-height: 31px;\n  border: 0;\n  box-shadow: none;\n  background: transparent;\n}\n.pk-meter button[aria-pressed=\"true\"] {\n  background: var(--surface);\n  box-shadow: 0 1px 4px var(--kit-shade);\n  font-weight: 600;\n}\n.pk-segments {\n  display: flex;\n  gap: 3px;\n  height: 25px;\n}\n.pk-segments i {\n  border-radius: 3px;\n  overflow: hidden;\n}\n.pk-segments i::after {\n  content: \"\";\n  display: block;\n  width: 100%;\n  height: 100%;\n  background: var(--chart-2-ink);\n  transform-origin: left;\n  transform: scaleX(var(--pk-fill));\n  transition: transform 0.2s;\n}\n.pk-money-box {\n  justify-content: flex-start;\n  position: relative;\n}\n.pk-money-box span {\n  position: absolute;\n  left: 12px;\n  font-size: 19px;\n  font-weight: 550;\n  color: var(--muted);\n  pointer-events: none;\n}\n#pk-received {\n  font-size: clamp(19px, 8cqi, 24px);\n  font-weight: 540;\n  letter-spacing: -0.025em;\n  width: 100%;\n  padding: 8px 8px 8px 34px;\n  border-radius: 12px;\n}\n#pk-split {\n  font-size: 12px;\n  color: var(--danger-ink);\n  min-height: 48px;\n}\n.pk-digits {\n  position: relative;\n  display: grid;\n  grid-template-columns: repeat(6, minmax(0, 1fr));\n  gap: clamp(4px, 2cqi, 9px);\n}\n.pk-digits input {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  opacity: 0;\n  z-index: 1;\n  padding: 0;\n  border: 0;\n  cursor: text;\n}\n.pk-digits span {\n  display: grid;\n  place-items: center;\n  background: var(--soft);\n  height: clamp(41px, 19cqi, 56px);\n  border: 1px solid var(--line);\n  border-radius: 9px;\n  font-size: 21px;\n  font-weight: 550;\n  transition:\n    border-color 0.16s,\n    background 0.16s;\n}\n.pk-digits input[aria-invalid=\"true\"] ~ span {\n  border-color: var(--danger-ink);\n}\n.pk-digits input.pk-ok ~ span {\n  border-color: var(--success-ink);\n  background: var(--orbit-good-bg);\n}\n.pk-digits input:focus ~ span.pk-cursor {\n  outline: 2px solid var(--accent);\n  outline-offset: 1px;\n}\n.pk-recorder {\n  min-height: 60px;\n  padding: 8px;\n  gap: 6px;\n  border-style: dashed;\n  background: var(--soft);\n  border-radius: 12px;\n}\n.pk-recorder kbd {\n  margin: 0;\n  color: var(--ink);\n  font: 550 13px/1.6 system-ui;\n  min-width: 30px;\n  background: var(--surface);\n  border: 1px solid var(--orbit-control-hover);\n  border-radius: 7px;\n  box-shadow: 0 2px var(--orbit-control-hover);\n  padding: 4px 8px;\n}\n.pk-recorder[aria-pressed=\"true\"] {\n  border-color: var(--accent);\n  background: var(--tint);\n}\n.pk-stars {\n  gap: 2px;\n}\n.pk-stars button[role=\"radio\"] {\n  flex: 1;\n  border: none;\n  box-shadow: none;\n  padding: 8px 0;\n  background: none;\n  color: var(--orbit-control-hover);\n}\n.pk-stars svg {\n  fill: var(--soft);\n  transition:\n    fill 0.18s,\n    color 0.18s;\n  max-width: 100%;\n}\n.pk-stars .pk-filled svg {\n  fill: var(--primary);\n  color: var(--primary);\n}\n.pk-stars button[aria-checked=\"true\"] svg {\n  animation: pk-flare 0.3s ease-out;\n}\n@keyframes pk-flare {\n  0% {\n    transform: scale(0.85) rotate(-10deg);\n  }\n  50% {\n    transform: scale(1.18);\n  }\n  100% {\n    transform: scale(1);\n  }\n}\n@container kit-body (max-width:250px) {\n  .pk-line output {\n    font-size: 13px;\n  }\n  .pk-pixels {\n    gap: 3px;\n  }\n  .pk-meter button {\n    padding-inline: 8px;\n  }\n  .pk-recorder kbd {\n    padding-inline: 6px;\n  }\n  .pk-line {\n    gap: 4px;\n  }\n}";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;


"use strict";
const orbitPrecisionKit = (() => {
  // One set of renderers serves both the Orbit group and individually mounted controls.
  const props = typeof originalProps === "object" && originalProps ? originalProps : {};
  const emit = typeof originalEmit === "function" ? originalEmit : () => {};
  const number = (v, fallback) => Number.isFinite(v) ? v : fallback;
  const limit = (v, min, max) => Math.min(max, Math.max(min, v));
  const round = n => Number(n.toFixed(10));
  const supplied = ["value","label","min","max","step","unit","unitPrice","totalLabel",
    "gapSteps","bins","countUnit","symbol","currency"].some(k=>Object.hasOwn(props,k));
  // Only the no-input catalog example is priced in yuan. Quantities and
  // intervals can be unitless. A supplied unit price need not imply currency.
  const money = (n) => (supplied ? String(props.symbol ?? (props.currency ? props.currency+" " : "")) : "¥") + n.toLocaleString("zh-CN",{maximumFractionDigits:10}),
    repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const star = `<svg width="31" height="31" viewBox="0 0 32 32" aria-hidden="true"><path d="M14.15 4.5 Q16 .6 17.85 4.5 L21 10.7 L27.5 11.6 Q31.5 12.2 28.5 15.1 L23.9 19.7 L25 26.2 Q25.65 30.5 22.1 28.5 L16 25.25 L9.9 28.5 Q6.35 30.5 7 26.2 L8.1 19.7 L3.5 15.1 Q.5 12.2 4.5 11.6 L11 10.7Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  const prices = Array.isArray(props.bins) ? props.bins.map(n => Math.max(0, number(n, 0))) : supplied ? [] : [2, 4, 5, 6, 4, 9, 11, 14, 10, 8, 6, 9, 13, 9, 5, 6, 9, 8, 6, 4, 5, 3, 3, 2],
    labels = ["很不满意", "不满意", "一般", "满意", "非常满意"];
  const peak = prices.reduce((a, b) => Math.max(a,b), 1);
  const customShortcut = ["value","label","reserved","defaultKeys"].some(k => Object.hasOwn(props,k));
  const items = [
    {
      id: "pk-quantity",
      title: supplied ? "数量步进器" : "席位步进器",
      keywords: "计数器 长按 加减 数量 价格 试算 stepper",
      icon: "Users",
      render: () => supplied ?
        `<div class="pk-line"><span>数量</span><span></span></div><div class="pk-qty"><button type="button" aria-label="减少数量">−</button><input aria-label="数量" type="number" inputmode="decimal"><button type="button" aria-label="增加数量">+</button></div><div class="pk-line"><span>合计</span><output></output></div>` :
        `<div class="pk-line"><span>团队版 · 月付</span><span>¥89 / 席</span></div><div class="pk-qty"><button type="button" aria-label="减少席位">−</button><input aria-label="席位数" type="number" min="1" max="100" inputmode="numeric" value="12"><button type="button" aria-label="增加席位">+</button></div><div class="pk-line"><span>每月合计</span><output></output></div>`,
    },
    {
      id: "pk-price",
      title: supplied ? "数值区间" : "双端价格区间",
      keywords: "价格范围 筛选 双滑块 分布区间 价格过滤 range slider",
      icon: "SlidersHorizontal",
      render: () => `<div class="pk-line"><output></output><span class="pk-hits"></span></div>
<div class="pk-distribution" aria-hidden="true">${prices.map((x) => `<i style="height:${(x / peak) * 100}%"></i>`).join("")}</div>
<div class="pk-track"><div class="pk-rail"></div>${(supplied?["下限","上限"]:["最低价格","最高价格"]).map((s) => `<button type="button" role="slider" aria-label="${s}"></button>`).join("")}</div>
<div class="pk-line"><span></span><button class="plain pk-all" type="button">${supplied?"全部范围":"全部价格"}</button><span></span></div>`,
    },
    {
      id: "pk-aspect",
      title: Object.hasOwn(props,"content") ? "尺寸联动" : "导出比例锁",
      keywords: "锁定 宽高 联动 数字 尺寸 像素 aspect lock",
      icon: "Expand",
      render: () => Object.hasOwn(props,"content") ? dimensions() : `<div class="pk-art"><span><b></b></span></div><div class="pk-pixels">
<label>宽<input type="number" min="1" max="8192" aria-label="宽度像素" inputmode="numeric" value="1920"></label>
<button type="button" aria-label="锁定宽高比" title="锁定宽高比"></button>
<label>高<input type="number" min="1" max="8192" aria-label="高度像素" inputmode="numeric" value="1080"></label></div>
<div class="pk-line"><span class="pk-linked" role="status"></span><button type="button" class="plain pk-reset">还原尺寸</button></div>`,
    },
    {
      id: "pk-storage",
      title: Object.hasOwn(props,"content") ? "容量读数" : "容量换算",
      keywords: "单位 存储 流量 换算 容量 配额 二进制 unit toggle",
      icon: "Database",
      render: () => Object.hasOwn(props,"content") ? capacityReading() : `<div class="pk-line"><span>已用空间</span><span>总计 8 GiB</span></div>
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
        () => `<div class="pk-line"><span>${esc(props.label || (customShortcut ? "设置快捷键" : "新建回款单"))}</span><button class="plain pk-default" type="button">还原默认</button></div>
<button class="pk-recorder" type="button" aria-describedby="pk-shortcut-hint"></button><div class="pk-line" role="status" id="pk-shortcut-hint"></div>`,
    },
    {
      id: "pk-rating",
      title: props.levels || props.label ? "分级评分" : "服务评分",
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
    const min = number(props.min, supplied ? 0 : 1);
    const stepSize = props.step > 0 ? number(props.step, 1) : 1;
    const count = Math.max(0, Math.floor(round((number(props.max, Math.max(100,number(props.value,0))) - min) / stepSize)));
    const snap = n => round(min + limit(Math.round((n - min) / stepSize), 0, count) * stepSize);
    const max = snap(min + count * stepSize);
    const unitPrice = number(props.unitPrice, supplied ? null : 89);
    const unit = props.unit ?? (supplied ? "" : "席");
    input.min = min;
    input.max = max;
    input.step = stepSize;
    input.value = snap(number(props.value, supplied ? min : 12));
    const captions = root.querySelectorAll(".pk-line span");
    if (props.label) captions[0].textContent = props.label;
    captions[1].textContent = unitPrice == null ? unit : unit ? money(unitPrice)+" / "+unit : "单价 "+money(unitPrice);
    if (props.totalLabel || unitPrice == null) captions[2].textContent = props.totalLabel || "已选数量";
    if (props.unit || props.label) {
      input.setAttribute("aria-label", props.label || unit);
      buttons[0].setAttribute("aria-label", "减少" + unit);
      buttons[1].setAttribute("aria-label", "增加" + unit);
    }
    let last = input.valueAsNumber,
      timer,
      held = false;
    function render() {
      const n = input.valueAsNumber,
        valid = Number.isFinite(n) && n === snap(n);
      input.setAttribute("aria-invalid", !valid);
      const changed = valid && n !== last;
      if (valid) last = n;
      const total = unitPrice == null ? null : round(last * unitPrice);
      output.textContent = valid ? total == null ? (n + " " + unit).trim() : money(total) : `请输入 ${min}–${max}`;
      buttons[0].disabled = last === min;
      buttons[1].disabled = last === max;
      if (changed) emit("change", {value: last, total});
    }
    const stop = () => clearTimeout(timer);
    function step(delta) {
      input.value = snap(last + delta * stepSize);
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
        step(e.key === "Home" ? -count : count);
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
    if(supplied && !Number.isFinite(props.max) && !Number.isFinite(props.value?.[1])){
      root.querySelector("output").textContent="请提供区间上限";
      root.querySelectorAll("button").forEach(b=>b.disabled=true);
      root.querySelector(".pk-distribution").hidden=true;
      return;
    }
    const track = root.querySelector(".pk-track"),
      knobs = track.querySelectorAll("button"),
      min = number(props.min, Math.min(0,number(props.value?.[0],0))),
      max = Math.max(min, number(props.max, supplied ? props.value?.[1] : 2400)),
      delta = props.step > 0 ? number(props.step, 1) : supplied ? 1 : 100,
      ticks = Math.max(1, Math.ceil(round((max - min) / delta))),
      gap = limit(Math.round(number(props.gapSteps, supplied ? 1 : 2)), 1, ticks),
      tick = v => v === max ? ticks : Math.round((v - min) / delta),
      value = i => Math.min(max, round(min + i * delta)),
      lower = limit(tick(number(props.value?.[0], supplied ? min : 400)), 0, ticks - gap),
      upper = limit(tick(number(props.value?.[1], supplied ? max : 1700)), lower + gap, ticks),
      positions = [lower, upper],
      amount = i => money(value(i))+(props.unit?" "+props.unit:"");
    const bounds = root.querySelectorAll(".pk-line:last-child span");
    bounds[0].textContent = amount(0);
    bounds[1].textContent = amount(ticks);
    if (props.label || props.unit) {
      root.querySelector(".pk-all").textContent = "全部范围";
      knobs.forEach((el,i) => el.setAttribute("aria-label", (props.label || "范围") + (i ? "上限" : "下限")));
    }
    const bins = prices;
    if (!bins.length) root.querySelector(".pk-distribution").hidden = true;
    const change = () => emit("change", {value: positions.map(value)});
    function render() {
      const [lo, hi] = positions;
      root.querySelector("output").textContent = `${amount(lo)} – ${amount(hi)}`;
      const a = lo * bins.length / ticks, b = hi * bins.length / ticks;
      root.querySelector(".pk-hits").textContent = bins.length && Number.isInteger(a) && Number.isInteger(b)
        ? bins.slice(a, b).reduce((sum, n) => sum + n, 0) + " " + (props.countUnit ?? (supplied ? "条" : "件商品")) : "";
      root
        .querySelectorAll(".pk-distribution i")
        .forEach((bar, i) => bar.classList.toggle("pk-in", i >= a && i < b));
      track.style.setProperty("--pk-left", (lo / ticks) * 100 + "%");
      track.style.setProperty("--pk-right", 100 - (hi / ticks) * 100 + "%");
      knobs.forEach((btn, i) => {
        const v = value(positions[i]);
        btn.setAttribute("aria-valuemin", value(i ? gap : 0));
        btn.setAttribute("aria-valuemax", value(i ? ticks : ticks - gap));
        btn.setAttribute("aria-valuenow", v);
        btn.setAttribute("aria-valuetext", supplied ? amount(positions[i]) : v+" 元");
      });
    }
    function move(i, v) {
      const next = limit(v, i ? gap : 0, i ? ticks : ticks - gap);
      if (next === positions[i]) return;
      positions[i] = next;
      if (positions[1] - positions[0] < gap) positions[1 - i] = next + (i ? -gap : gap);
      render();
      if (!drag) change();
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
          End: ticks,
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
      return Math.round(((e.clientX - box.left) / box.width) * ticks);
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
      const changed = drag && drag.original.some((v,i) => positions[i] !== v);
      drag = null;
      if (changed) change();
    };
    track.onpointercancel = () => {
      if (drag) {
        positions.splice(0, 2, ...drag.original);
        drag = null;
        render();
      }
    };
    root.querySelector(".pk-all").onclick = () => {
      positions.splice(0, 2, 0, ticks);
      render();
      change();
    };
    render();
  }

  function measurement() {
    const c=props.content;
    if(!c || typeof c!=="object") throw TypeError("需要计量配置");
    if([props,c].some(x=>x.visible===false || x.authorized===false)) return null;
    if([c.label,c.unit].some(s=>typeof s!=="string" || !s.trim()))
      throw TypeError("请提供名称和单位");
    return c;
  }
  function dimensions() {
    const c=measurement();
    if(!c)return "";
    const {axes,min,max,step=1,ratio}=c;
    const pair=v=>Array.isArray(v)&&v.length===2;
    if(!pair(axes) || axes[0]===axes[1] || axes.some(s=>typeof s!=="string" || !s.trim()) ||
        ![min,max,step].every(n=>Number.isFinite(n)&&n>0) || min>max || round(step)===0 ||
        !pair(props.value) || !props.value.every(v=>inScale(v,c)) ||
        (ratio!=null && (!pair(ratio) || !ratio.every(n=>Number.isFinite(n)&&n>0) ||
          props.locked===false || round(props.value[0]/props.value[1])!==round(ratio[0]/ratio[1]))))
      throw TypeError("需要两个合法尺寸、同一量程和匹配的联动比例");
    const field=i=>`<label>${esc(axes[i])}<input type="number" min="${min}" max="${max}" step="${step}"
      style="padding-inline-start:${10+14*[...axes[i]].length}px"
      aria-label="${esc(axes[i]+" · "+c.unit)}" inputmode="decimal" value="${props.value[i]}"></label>`;
    return `<div class="pk-line"><span>${esc(c.label)}</span><span>${esc(c.unit)}</span></div>
      <div class="pk-art"><span><b></b></span></div><div class="pk-pixels">${field(0)}
      <button type="button" aria-label="${ratio?"比例固定":"锁定比例"}" ${ratio?"disabled":""}></button>${field(1)}</div>
      <div class="pk-line"><span class="pk-linked" role="status"></span><button type="button" class="plain pk-reset">还原尺寸</button></div>`;
  }
  function inScale(v,{min,max,step=1}) {
    return Number.isFinite(v) && v>=min && v<=max && Number.isInteger(round((v-min)/step));
  }
  function aspect(root) {
    const c=props.content;
    if(c && !measurement())return;
    const writable=()=>![props,c].some(x=>x&&(x.disabled || x.readOnly || x.busy || x.authorized===false || x.visible===false));
    const inputs = [...root.querySelectorAll(".pk-pixels input")],
      lock = root.querySelector(".pk-pixels button"),
      art = root.querySelector(".pk-art b"),
      indicator = root.querySelector(".pk-linked");
    const initial = c ? props.value.slice() : Array.isArray(props.value) && props.value.length === 2 &&
      props.value.every(n => Number.isInteger(n) && n > 0 && n <= 8192) ? props.value.slice() : [1920, 1080];
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    function proportion([a,b]) {
      if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b))return `${a} ∶ ${b}`;
      const d=gcd(a,b);
      return `${a/d} ∶ ${b/d}`;
    }
    let ratio, ratioLabel, previous;
    function restore() {
      previous = initial.slice();
      ratio = props.locked === false ? 0 : initial[0] / initial[1];
      ratioLabel = proportion(c?.ratio??initial);
      inputs.forEach((input,i) => { input.value = initial[i]; });
      draw();
    }
    function draw() {
      const [w, h] = previous,
        r = w / h;
      art.style.width = 100 * Math.min(1, r / (16 / 9)) + "%";
      art.style.height = 100 * Math.min(1, 16 / 9 / r) + "%";
      if (lock.getAttribute("aria-pressed") !== String(!!ratio)) {
        lock.setAttribute("aria-pressed", !!ratio);
        lock.innerHTML = Scene.icon(ratio ? "lock-key" : "lock-key-open", 17);
      }
      if (!ratio) ratioLabel = proportion(previous);
      indicator.textContent = `${ratio ? "锁定" : "自由"} · ${ratioLabel}`;
    }
    function update(i) {
      if(!writable())return;
      const values = inputs.map((el) => el.valueAsNumber);
      if (ratio) values[1 - i] = (c?round:Math.round)(i ? values[i] * ratio : values[i] / ratio);
      const valid = values.every(n=>c?inScale(n,c):Number.isInteger(n) && n > 0 && n <= 8192);
      inputs[i].setAttribute("aria-invalid", !valid);
      if (!valid) {
        indicator.textContent = c ? `两项均需在 ${c.min}–${c.max} ${c.unit} 内，步长 ${c.step??1}` : "宽高需为 1–8192 像素";
        return;
      }
      previous = values;
      if (ratio) inputs[1 - i].value = values[1 - i];
      draw();
      emit("change", {value:values.slice(), locked:!!ratio});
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
      if(!writable() || c?.ratio)return;
      ratio = ratio ? 0 : previous[0] / previous[1];
      draw();
      emit("change", {value:previous.slice(), locked:!!ratio});
    };
    root.querySelector(".pk-reset").onclick = () => {
      if(!writable())return;
      restore();
      emit("change", { value: previous.slice(), locked: !!ratio });
    };
    restore();
    if(!writable())root.querySelectorAll("input,button").forEach(el=>el.disabled=true);
  }
  function capacityReading() {
    const c=measurement();
    if(!c)return "";
    const used=c.value??props.value, total=c.capacity??c.max;
    if(!Number.isFinite(used)||!Number.isFinite(total)||used<0||total<=0||used>total||
       c.sameUnit===false || (c.capacity!=null&&c.max!=null&&c.capacity!==c.max))
      throw TypeError("需要同单位、未超过正容量的非负读数");
    const unit=esc(c.unit), format=n=>n.toLocaleString("zh-CN",{maximumFractionDigits:10});
    return `<div class="pk-line"><span>${esc(c.label)}</span><span>总计 ${format(total)} ${unit}</span></div>
      <div class="pk-meter"><output>${format(used)} ${unit}</output><span>${Math.round(used/total*1000)/10}%</span></div>
      <div class="pk-segments" aria-hidden="true">${repeat(32,i=>`<i style="--pk-fill:${limit(used/total*32-i,0,1)}"></i>`)}</div>
      <div class="pk-line"><span class="pk-remaining">可用 ${format(total-used)} ${unit}</span></div>`;
  }
  function storage(root) {
    if(props.content){
      root.closest(".lib-group").dataset.viewCommands="0";
      return;
    }
    const buttons = root.querySelectorAll(".pk-meter button"),
      toggle = root.querySelector(".pk-toggle");
    const capacity = Math.max(1, number(props.max, 8192));
    const initial = limit(number(props.value, 5504), 0, capacity);
    const cache = limit(number(props.cache, props.value == null ? 1280 : 0), 0, initial);
    let unit = props.unit === "MiB" ? 0 : 1,
      trash = true;
    const labels = root.querySelectorAll(".pk-line:first-child span");
    if (props.label) labels[0].textContent = props.label;
    labels[1].textContent = `总计 ${capacity/1024} GiB`;
    toggle.hidden = !cache;
    function show(notify = true) {
      const used = trash ? initial : initial - cache;
      function fmt(mib) {
        return unit ? (mib / 1024).toFixed(3) : mib.toLocaleString("zh-CN");
      }
      root.querySelector("output").textContent = fmt(used);
      root.querySelector(".pk-remaining").textContent =
        `可用 ${fmt(capacity - used)} ${unit ? "GiB" : "MiB"}`;
      root
        .querySelectorAll(".pk-segments i")
        .forEach((bar, i) =>
          bar.style.setProperty("--pk-fill", Math.max(0, Math.min(1, used / capacity * 32 - i))),
        );
      buttons.forEach((btn, i) => btn.setAttribute("aria-pressed", unit === i));
      toggle.textContent = trash ? "移除缓存" : "恢复缓存";
      if (notify) emit("change", { value: used, unit: unit ? "GiB" : "MiB", cache: trash ? cache : 0 });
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
    show(false);
  }
  function currencyField(root) {
    const field = root.querySelector("input"),
      split = root.querySelector("#pk-split");
    const fmt = (cents) =>
      (cents / 100).toLocaleString("zh-CN", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
    const symbol = String(props.symbol ?? "¥");
    const rate = limit(number(props.taxRate, 6), 0, 100);
    const min = Math.max(-9999999999, number(props.min, 0)), max = Math.min(9999999999, number(props.max, 9999999999));
    if (min < 0) field.inputMode = "text";
    const business = ["value", "label", "symbol", "min", "max", "taxRate"].some(k => Object.hasOwn(props,k));
    field.previousElementSibling.textContent = symbol;
    const captions = root.querySelectorAll("label span");
    if (props.label) captions[0].textContent = props.label;
    const splitTax = !business || props.taxRate != null;
    if(!splitTax && !props.label) captions[0].textContent = "金额";
    captions[1].textContent = splitTax ? "税率 " + rate + "%" : "";
    let cents = number(props.value, business ? null : 1272000), previous = cents;
    field.value = cents == null ? "" : fmt(cents);
    function check() {
      let value = field.value.trim();
      if (!value && business) {
        cents = null;
        field.setAttribute("aria-invalid", "false");
        split.textContent = "";
        return true;
      }
      if (value.startsWith(symbol)) value = value.slice(symbol.length).trimStart();
      else value = value.replace(/^[￥¥]\s*/, "");
      const negative = /^[-−]/.test(value);
      if (negative) value = value.slice(1);
      const valid =
        /^(?:\d{1,8}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{0,2})?$/.test(value) &&
        Number(value.replaceAll(",", "")) < 1e8;
      field.setAttribute("aria-invalid", !valid);
      if (!valid) {
        split.textContent = "请输入 8 位以内金额，最多两位小数";
        return false;
      }
      const [yuan, fraction = ""] = value.replaceAll(",", "").split(".");
      const parsed = (negative ? -1 : 1) * (Number(yuan) * 100 + Number(fraction.padEnd(2, "0")));
      if (parsed < min || parsed > max) {
        field.setAttribute("aria-invalid","true");
        split.textContent = `请输入 ${fmt(min)}–${fmt(max)} 范围内的金额`;
        return false;
      }
      cents = parsed;
      if(!splitTax){ split.textContent = ""; return true; }
      const tax = Math.round((cents * rate) / (100 + rate));
      split.innerHTML = `<div class="pk-line"><span>未税金额</span><b>${esc(symbol)}${fmt(cents - tax)}</b></div><div class="pk-line"><span>税额</span><b>${esc(symbol)}${fmt(tax)}</b></div>`;
      return true;
    }
    field.onfocus = () => {
      if (field.getAttribute("aria-invalid") === "true" || !field.value.includes(",")) return;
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
      if (!check()) return;
      field.value = cents == null ? "" : fmt(cents);
      if (cents === previous) return;
      previous = cents;
      emit("change", { value: cents, tax: cents == null ? null : Math.round((cents * rate) / (100 + rate)) });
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
      reset = root.querySelector(".pk-default");
    const modifiers = ["Ctrl", "⌘", "Alt", "Shift"];
    function combination(input) {
      if (!Array.isArray(input)) throw TypeError("请提供按键数组");
      const mods = input.slice(0,-1), key = input.at(-1);
      if (!mods.some(m => modifiers.slice(0,3).includes(m)) ||
        new Set(mods).size !== mods.length || ![...mods].every(m => modifiers.includes(m)) ||
        typeof key !== "string" || !/^[a-z0-9]$/i.test(key))
        throw TypeError("快捷键需要 Ctrl、⌘ 或 Alt 与一个字母或数字");
      return [...modifiers.filter(m => mods.includes(m)), key.toUpperCase()];
    }
    const reserved = props.reserved ?? [];
    if (!Array.isArray(reserved)) throw TypeError("请提供已占用的快捷键数组");
    const conflicts = new Set([...reserved].map(keys => combination(keys).join("+")));
    const blocked = keys => conflicts.has(keys.join("+")) ||
      (keys.includes("Ctrl") || keys.includes("⌘")) && "WTRNLQPSFZACXV".includes(keys.at(-1));
    const initial = customShortcut ? props.defaultKeys == null ? null : combination(props.defaultKeys) : ["Alt", "Shift", "N"];
    if (initial && blocked(initial)) throw TypeError("默认快捷键已占用");
    reset.hidden = !initial;
    let keys = props.value == null ? initial ?? [] : combination(props.value),
      recording = false;
    function show(msg) {
      rec.setAttribute("aria-pressed", recording);
      rec.innerHTML = recording ? "按下组合键…" : keys.map((k) => `<kbd>${esc(k)}</kbd>`).join("") || "未设置";
      hint.textContent = msg || (recording ? "按 Esc 取消录制" : customShortcut ? "点击录制快捷键" : "点击录制，仅演示组合键设置");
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
      if (!customShortcut && (e.ctrlKey || e.metaKey) && key === "K") return show("与查找组件冲突，请换一组");
      if (blocked([...mods, key])) return show("快捷键冲突，请换一组");
      keys = [...mods, key];
      recording = false;
      show(customShortcut ? "已录制" : "已录制，仅本示例可见");
      emit("change", {value:keys.slice()});
    };
    if (initial) reset.onclick = () => {
      keys = initial;
      recording = false;
      show();
      emit("change", { value: keys.slice() });
    };
    show();
  }
  function rating(root) {
    const stars = [...root.querySelectorAll(".pk-stars button")],
      clear = root.querySelector(".pk-clear");
    const levels=props.levels ?? labels;
    if(!Array.isArray(levels)||levels.length!==5||levels.some(x=>typeof x!=="string"||!x.trim())) throw TypeError("需提供五档评价说明");
    let n = limit(Math.round(number(props.value,props.label||props.levels?0:4)),0,5);
    if(props.levels||props.label) root.querySelector(".pk-stars").setAttribute("aria-label",props.label||"分级评分");
    if(props.levels) stars.forEach((s,i)=>s.setAttribute("aria-label",levels[i]));
    if (props.label) root.querySelector(".pk-line span").textContent = props.label;
    function display(x) {
      root.querySelector("output").textContent = x ? `${x} / 5` : "未评分";
      root.querySelector(".pk-label").textContent = levels[x - 1] || "请选择星级";
      stars.forEach((btn, i) => btn.classList.toggle("pk-filled", x > i));
    }
    function commit(x) {
      const changed = n !== x;
      n = x;
      display(n);
      stars.forEach((btn, i) => {
        btn.tabIndex = Math.max(0, n - 1) === i ? 0 : -1;
        btn.setAttribute("aria-checked", n === i + 1);
      });
      if (changed) emit("change", {value:n});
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
      .map(({ id }, i) => {
        const cell = root.querySelector("#" + id);
        if (cell) return setup[i](cell);
      })
      .filter(Boolean);
    return () => cleanup.forEach((stop) => stop());
  }
  return { items, bind };
})();
  return orbitPrecisionKit;
}
