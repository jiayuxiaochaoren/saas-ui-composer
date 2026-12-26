import { define, clamp, number } from "./core.mjs";

// Values are kept in the instance's private props. Only committed changes leave the component.
function add(parent, tag, css, label) {
  const el = parent.ownerDocument.createElement(tag);
  if (css) el.className = "occ-" + css;
  if (label != null) el.textContent = label;
  parent.append(el);
  return el;
}

function button(parent, label, css) {
  const el = add(parent, "button", css, label);
  el.type = "button";
  return el;
}

function title(parent, label) {
  const row = add(parent, "div", "title");
  add(row, "b", "", label);
  const note = add(row, "span");
  note.setAttribute("role", "status");
  return note;
}

function locked(p) {
  return Boolean(p.readOnly || p.disabled);
}

function feedback(parent, id) {
  const message = add(parent, "small", "error");
  message.id = id + "-error";
  message.setAttribute("role", "alert");
  return message;
}

function commit(p, ctx, value, detail = {}) {
  p.value = value;
  ctx.emit("change", { value: Array.isArray(value) ? value.slice() : value, ...detail });
}

const DAY = 86400000;

// Treat business dates as calendar keys. Never derive a local timezone from a UTC timestamp.
function day(value) {
  if (typeof value !== "string" || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const ms = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(ms) && iso(ms) === value ? ms : NaN;
}

function iso(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

export const period = define({
  id: "period", name: "日期范围", references: ["choice&item=ck-period"],
  description: "看板、对账和报表筛选。按业务截止日选最近几天，或编辑起止日再应用。",
  props: "label、value:[起日,止日]、min、max。日期用 YYYY-MM-DD（含首尾），presets 为天数数组，以 max 截止。change 返回 value 和 days。",
}, (root, p, ctx) => {
  const min = p.min == null ? day("0001-01-01") : day(p.min);
  const max = p.max == null ? day("9999-12-31") : day(p.max);
  const bad = !(min <= max);
  const valid = (a,b) => min <= day(a) && day(a) <= day(b) && day(b) <= max;
  const label = p.label || "日期范围";
  const count = title(root, label);
  const trigger = button(root, "", "date");
  trigger.disabled = locked(p) || bad;
  const bars = add(root, "div", "days");
  bars.setAttribute("aria-hidden", "true");
  const shortcuts = add(root, "div", "presets");
  const presets = Array.isArray(p.presets) ? p.presets : [7,14,30];
  const choices = [];
  if (p.max != null && !bad) {
    for (const days of new Set(presets)) {
      if (!Number.isSafeInteger(days) || days < 1 || max - DAY * (days - 1) < min) continue;
      const pair = [iso(max - DAY * (days - 1)), iso(max)];
      const btn = button(shortcuts, "近 " + days + " 天");
      btn.disabled = locked(p);
      choices.push({ btn, pair });
      ctx.on(btn, "click", () => apply(pair));
    }
  }
  const editor = add(root, "div", "editor");
  editor.id = ctx.id + "-dates";
  trigger.setAttribute("aria-controls", editor.id);
  const dates = add(editor, "div", "dates");
  const fields = ["开始日期","结束日期"].map(name => {
    const input = add(add(dates, "label", "", name), "input");
    input.type = "date";
    input.disabled = true;
    return input;
  });
  const error = feedback(editor, ctx.id);
  const foot = add(editor, "div", "foot");
  const cancel = button(foot, "取消");
  const confirm = button(foot, "应用", "primary");
  function paint() {
    const [a,b] = Array.isArray(p.value) ? p.value : [];
    const chosen = valid(a,b);
    const n = chosen ? (day(b) - day(a)) / DAY + 1 : 0;
    trigger.textContent = chosen ? a + " – " + b : "选择起止日期";
    trigger.setAttribute("aria-label", label + "，" + trigger.textContent);
    count.textContent = bad ? "日期边界无效" : chosen ? "共 " + n + " 天" : p.value != null ? "日期无效" : "";
    for (const {btn,pair} of choices) btn.setAttribute("aria-pressed", String(pair[0] === a && pair[1] === b));
    bars.replaceChildren();
    if (chosen && p.max && p.min) {
      const total = (max - min) / DAY + 1;
      const groups = Math.min(total, 36);
      for (let i = 0; i < groups; i++) {
        const left = min + Math.floor(i * total / groups) * DAY;
        const right = min + Math.floor((i + 1) * total / groups) * DAY;
        add(bars, "i", left <= day(b) && right > day(a) ? "filled" : "");
      }
    }
  }
  function edit(open) {
    editor.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    error.textContent = "";
    fields.forEach((field, i) => {
      field.disabled = !open;
      field.value = Array.isArray(p.value) ? p.value[i] || "" : "";
      field.removeAttribute("aria-invalid");
      field.setAttribute("aria-describedby", error.id);
    });
    if (open) fields[0].focus();
  }
  function apply(pair) {
    if (locked(p)) return;
    if (!valid(...pair)) {
      error.textContent = "请选择有效起止日，结束日期不能早于开始日期" +
        (p.min ? "，最早 " + p.min : "") + (p.max ? "，最晚 " + p.max : "");
      fields.forEach(field => field.setAttribute("aria-invalid", "true"));
      (fields.find(f => !(min <= day(f.value) && day(f.value) <= max)) ?? fields[1]).focus();
      return;
    }
    if (!editor.hidden) { edit(false); trigger.focus(); }
    if (pair[0] === p.value?.[0] && pair[1] === p.value?.[1]) return;
    p.value = pair.slice();
    paint();
    commit(p, ctx, p.value, {days: (day(pair[1]) - day(pair[0])) / DAY + 1});
  }
  ctx.on(trigger, "click", () => edit(editor.hidden));
  ctx.on(cancel, "click", () => { edit(false); trigger.focus(); });
  ctx.on(confirm, "click", () => apply(fields.map(f => f.value)));
  ctx.on(root, "keydown", e => {
    if (editor.hidden || e.isComposing) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cancel.click(); }
    if (e.key === "Enter" && fields.includes(e.target)) { e.preventDefault(); confirm.click(); }
  });
  edit(false);
  paint();
});

function options(p) {
  const counts = new Map();
  const items = Array.isArray(p.options) ? p.options : [];
  for (const item of items) {
    const id = item?.id;
    if (Number.isFinite(id) || (typeof id === "string" && id.trim())) {
      counts.set(id, (counts.get(id) || 0) + 1);
    }
  }
  return items.filter(item => counts.get(item?.id) === 1);
}

// Shared search surface. Defer IME updates until compositionend and avoid a second input event.
function find(root, p, ctx, initial, input, submit) {
  const row = add(root, "div", "find");
  add(row, "i").setAttribute("aria-hidden", "true");
  const field = add(row, "input");
  field.type = "text";
  field.setAttribute("role", "searchbox");
  field.setAttribute("aria-label", p.label || p.placeholder || "搜索");
  field.placeholder = p.placeholder || "搜索";
  field.value = initial;
  field.disabled = Boolean(p.disabled);
  field.readOnly = Boolean(p.readOnly);
  const clear = button(row, "×");
  clear.setAttribute("aria-label", "清空搜索");
  clear.hidden = !field.value || locked(p);
  let previous = field.value;
  let composing = false;
  function changed() {
    if (composing || locked(p) || field.value === previous) return;
    previous = field.value;
    clear.hidden = !previous;
    input(previous);
  }
  ctx.on(field, "compositionstart", () => { composing = true; });
  ctx.on(field, "compositionend", () => { composing = false; changed(); });
  ctx.on(field, "input", changed);
  ctx.on(clear, "click", () => { field.value = ""; field.focus(); changed(); });
  ctx.on(field, "keydown", e => {
    if (composing || e.isComposing || locked(p)) return;
    if (e.key === "Enter") { e.preventDefault(); submit(field.value); }
    if (e.key === "Escape" && field.value) { e.preventDefault(); e.stopPropagation(); clear.click(); }
  });
  return field;
}

export const multiSelect = define({
  id: "multi-select", name: "搜索多选", references: ["choice&item=ck-tags"],
  description: "筛选标签、渠道或分配对象。搜索时保留已选项，支持数量上限。",
  props: "label、placeholder、options:[{id,label,disabled?}]、value:id[]、max；change 返回 value、id、selected。",
}, (root, p, ctx) => {
  const items = options(p);
  const initial = new Set(Array.isArray(p.value) ? p.value : []);
  const chosen = new Set(items.filter(item => initial.has(item.id)).map(item => item.id));
  const max = Number.isInteger(p.max) && p.max >= 0 ? p.max : Infinity;
  const count = title(root, p.label || "已选项");
  const field = find(root, p, ctx, "", paint, () => {
    const available = buttons.filter(btn => !btn.hidden && !btn.disabled);
    if (available.length === 1) available[0].click();
    else available[0]?.focus();
  });
  const group = add(root, "div", "choices");
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", p.label || "候选项");
  const empty = add(root, "span", "empty", items.length ? "没有匹配项" : "暂无选项");
  const buttons = items.map(item => {
    const btn = button(group, item.label ?? item.id);
    ctx.on(btn, "click", () => {
      const selected = !chosen.has(item.id);
      if (locked(p) || item.disabled || (selected && chosen.size >= max)) return;
      if (selected) chosen.add(item.id);
      else chosen.delete(item.id);
      paint();
      commit(p, ctx, [...chosen], { id:item.id, selected });
    });
    return btn;
  });
  function paint() {
    const query = field.value.trim().toLocaleLowerCase();
    buttons.forEach((btn,i) => {
      const selected = chosen.has(items[i].id);
      btn.hidden = !btn.textContent.toLocaleLowerCase().includes(query);
      btn.disabled = locked(p) || Boolean(items[i].disabled) || (!selected && chosen.size >= max);
      btn.setAttribute("aria-pressed", String(selected));
    });
    empty.hidden = buttons.some(btn => !btn.hidden);
    count.textContent = "已选 " + chosen.size + (max === Infinity ? " 项" : " / " + max);
  }
  ctx.on(field, "keydown", e => {
    if (!e.isComposing && e.key === "ArrowDown") { e.preventDefault(); buttons.find(btn => !btn.hidden && !btn.disabled)?.focus(); }
  });
  ctx.on(group, "keydown", e => {
    if (e.key === "Escape") { e.stopPropagation(); field.focus(); }
  });
  paint();
});

export const search = define({
  id: "search", name: "列表搜索", references: ["fields"],
  description: "检索列表和客户资料，兼容中文输入，Esc 清空。",
  props: "label、placeholder、value；change 返回 value，回车另发 submit。",
}, (root,p,ctx) => {
  find(root, p, ctx, p.value ?? "", value => commit(p,ctx,value), value => ctx.emit("submit", {value}));
});

export const segments = define({
  id: "segments", name: "分段选择", references: ["fields"],
  description: "在看板和列表之间切换视图，或切换统计粒度。方向键选择。",
  props: "label、options:[{id,label,disabled?}]、value:id；change 返回 value。",
}, (root,p,ctx) => {
  const items = options(p);
  const group = add(root, "div", "segments");
  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-label", p.label || "选择");
  if (!items.length) { add(group, "span", "empty", "暂无选项"); return; }
  const buttons = items.map(item => {
    const btn = button(group, item.label ?? item.id);
    btn.setAttribute("role", "radio");
    btn.disabled = locked(p) || Boolean(item.disabled);
    ctx.on(btn, "click", () => {
      if (btn.disabled || p.value === item.id) return;
      p.value = item.id;
      paint();
      commit(p, ctx, item.id);
    });
    return btn;
  });
  const enabled = buttons.filter(btn => !btn.disabled);
  function paint() {
    const selected = buttons[items.findIndex(item => item.id === p.value)];
    buttons.forEach(btn => {
      btn.setAttribute("aria-checked", String(btn === selected));
      btn.tabIndex = btn === (selected && !selected.disabled ? selected : enabled[0]) ? 0 : -1;
    });
  }
  ctx.on(group, "keydown", e => {
    const i = enabled.indexOf(e.target);
    if (i < 0) return;
    const keys = { ArrowRight:i+1, ArrowDown:i+1, ArrowLeft:i-1, ArrowUp:i-1, Home:0, End:enabled.length-1 };
    if (!Object.hasOwn(keys,e.key)) return;
    e.preventDefault();
    const target = enabled[(keys[e.key] + enabled.length) % enabled.length];
    target.focus();
    target.click();
  });
  paint();
});

function bounds(p) {
  const min = Number.isFinite(p.min) ? p.min : 0;
  const step = Number.isFinite(p.step) && p.step > 0 ? p.step : 1;
  const limit = Number.isFinite(p.max) ? p.max : Math.max(100,min);
  const round = n => Number(n.toFixed(12));
  const max = round(min + Math.max(0, Math.floor((limit-min)/step + 1e-10)) * step);
  const snap = n => clamp(round(min + Math.round((n-min)/step) * step), min, max);
  return {min, max, step, snap};
}

export const stepper = define({
  id: "stepper", name: "数量步进器", references: ["precision&item=pk-quantity"],
  description: "调节席位、容量或用量，支持长按连调和直接输入。",
  props: "label、min、max、step、value、unit；change 返回 value。",
}, (root,p,ctx) => {
  const {min,max,step,snap} = bounds(p);
  const label = p.label || "数量";
  const note = title(root, label);
  note.textContent = number(min) + " – " + number(max) + " " + (p.unit || "");
  const row = add(root, "div", "step");
  const minus = button(row, "−");
  const input = add(row, "input");
  const plus = button(row, "+");
  const error = feedback(root,ctx.id);
  input.type = "number";
  input.min = min;
  input.max = max;
  input.step = step;
  input.readOnly = Boolean(p.readOnly);
  input.disabled = Boolean(p.disabled);
  input.setAttribute("aria-label", label);
  input.setAttribute("aria-describedby", error.id);
  let current = snap(Number.isFinite(p.value) ? p.value : min);
  function set(next) {
    const n = snap(next);
    const changed = current !== n;
    current = n;
    input.value = n;
    input.setCustomValidity("");
    input.removeAttribute("aria-invalid");
    error.textContent = "";
    minus.disabled = locked(p) || n <= min;
    plus.disabled = locked(p) || n >= max;
    if (changed) commit(p,ctx,n);
  }
  function validate() {
    if (locked(p)) return;
    if (Number.isFinite(input.valueAsNumber) && input.valueAsNumber >= min && input.valueAsNumber <= max && !input.validity.stepMismatch) {
      set(input.valueAsNumber);
    } else {
      error.textContent = "范围 " + number(min) + " 至 " + number(max) + "，步长 " + number(step);
      input.setAttribute("aria-invalid","true");
      input.setCustomValidity(error.textContent);
    }
  }
  ctx.on(input, "change", validate);
  ctx.on(input, "input", () => input.setCustomValidity(""));
  ctx.on(input, "keydown", e => {
    if (locked(p)) return;
    if (e.key === "Enter") { e.preventDefault(); validate(); }
    if (e.key === "Home" || e.key === "End" || e.key === "Escape") {
      e.preventDefault();
      set(e.key === "Home" ? min : e.key === "End" ? max : current);
    }
  });
  for (const [btn,dir,name] of [[minus,-1,"减少"],[plus,1,"增加"]]) {
    btn.setAttribute("aria-label", name + label);
    let timer;
    let repeats = 0;
    const stop = () => clearTimeout(timer);
    function repeat() {
      if (btn.disabled || ctx.signal.aborted) return;
      repeats++;
      set(current + dir * step);
      if (!btn.disabled && !ctx.signal.aborted) timer = setTimeout(repeat, repeats > 8 ? 60 : 125);
    }
    ctx.on(btn,"pointerdown",e => {
      if (e.button !== 0 || !e.isPrimary || btn.disabled) return;
      stop();
      repeats = 0;
      btn.setPointerCapture(e.pointerId);
      timer = setTimeout(repeat,400);
    });
    for (const type of ["pointerup","pointercancel","lostpointercapture","blur"]) ctx.on(btn,type,stop);
    ctx.on(btn, "click", e => {
      if (!btn.disabled && (!repeats || e.detail === 0)) set(current + dir * step);
      repeats = 0;
    });
    ctx.cleanup(stop);
  }
  set(current);
});

export const range = define({
  id:"range", name:"双端区间", references:["precision&item=pk-price"],
  description:"按价格、库存或时长的实际分布联动筛选，支持拖动两端与键盘微调。",
  props:"label、value:[下限,上限]、min、max、step、unit、bins:等宽区间计数数组；拖动预览，松开或键盘选择后 change 返回 value。",
}, (root,p,ctx) => {
  const {min,max,step,snap} = bounds(p);
  const label = p.label || "区间";
  const display = n => number(n) + (p.unit || "");
  const note = title(root,label);
  const plot = add(root,"div","plot");
  const dist = add(plot,"div","bars");
  dist.setAttribute("aria-hidden","true");
  const counts = Array.isArray(p.bins) ? p.bins.map(n => Number.isFinite(n) ? Math.max(0,n) : 0) : [];
  if (counts.length) dist.style.setProperty("--occ-bin-gap", 32 / counts.length + "%");
  const peak = counts.reduce((a,b) => Math.max(a,b),1);
  const bars = counts.map(n => {
    const bar = add(dist,"i");
    bar.style.height = n/peak*100 + "%";
    return bar;
  });
  const rail = add(plot,"div","rail");
  const fill = add(rail,"i");
  const handles = ["下限","上限"].map(name => {
    const knob = button(rail,"");
    knob.setAttribute("role","slider");
    knob.setAttribute("aria-label", label + name);
    knob.disabled = locked(p) || min === max;
    return knob;
  });
  const scale = add(root,"div","scale");
  add(scale,"span","",display(min));
  add(scale,"span","",display(max));
  const pair = [min,max].map((fallback,i) => {
    const n = p.value?.[i];
    return Number.isFinite(n) ? snap(n) : fallback;
  }).sort((a,b) => a-b);
  const limit = i => i ? [pair[0],max] : [min,pair[1]];
  const pct = n => max === min ? 0 : 100*(n-min)/(max-min);
  function paint() {
    note.textContent = display(pair[0]) + " – " + display(pair[1]);
    fill.style.left = pct(pair[0]) + "%";
    fill.style.right = 100 - pct(pair[1]) + "%";
    handles.forEach((knob,i) => {
      const [start,end] = limit(i);
      knob.style.left = pct(pair[i]) + "%";
      knob.setAttribute("aria-valuemin",start);
      knob.setAttribute("aria-valuemax",end);
      knob.setAttribute("aria-valuenow",pair[i]);
      knob.setAttribute("aria-valuetext",display(pair[i]));
    });
    bars.forEach((bar,i) => bar.classList.toggle("occ-filled", 100*i < pct(pair[1])*bars.length && 100*(i+1) > pct(pair[0])*bars.length));
  }
  let drag;
  function move(i,value) {
    pair[i] = clamp(snap(value), ...limit(i));
    paint();
  }
  function position(e) {
    const box = rail.getBoundingClientRect();
    return min + (max-min)*clamp((e.clientX-box.left)/Math.max(1,box.width),0,1);
  }
  ctx.on(plot,"pointerdown",e => {
    if (drag || e.button !== 0 || locked(p) || min === max) return;
    e.preventDefault();
    const v = position(e);
    const i = handles.includes(e.target) ? handles.indexOf(e.target) : v < (pair[0]+pair[1])/2 ? 0 : 1;
    drag = {i, id:e.pointerId, initial: pair.slice()};
    plot.setPointerCapture(e.pointerId);
    handles[i].focus({preventScroll:true});
    if (!handles.includes(e.target)) move(i,v);
  });
  ctx.on(plot,"pointermove",e => {
    if (e.pointerId !== drag?.id) return;
    const v = position(e);
    if (drag.initial[0] === drag.initial[1]) {
      drag.i = v < drag.initial[0] ? 0 : 1;
      pair[1-drag.i] = drag.initial[0];
    }
    move(drag.i,v);
  });
  function finish(cancel) {
    const {initial} = drag;
    drag = null;
    if (cancel) { pair.splice(0,2,...initial); paint(); }
    else if (initial.some((n,i) => n !== pair[i])) commit(p,ctx,pair.slice());
  }
  for (const type of ["pointerup","pointercancel","lostpointercapture"]) {
    ctx.on(plot,type,e => { if (drag?.id === e.pointerId) finish(type !== "pointerup"); });
  }
  handles.forEach((knob,i) => ctx.on(knob,"keydown",e => {
    if (drag) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(true); }
      return;
    }
    const [start,end] = limit(i);
    const n = pair[i];
    const keys = {Home:start,End:end,ArrowRight:n+step,ArrowLeft:n-step,ArrowUp:n+step,ArrowDown:n-step,PageUp:n+10*step,PageDown:n-10*step};
    if (knob.disabled || !Object.hasOwn(keys,e.key)) return;
    e.preventDefault();
    move(i,keys[e.key]);
    if (pair[i] !== n) commit(p,ctx,pair.slice());
  }));
  paint();
});

function moneyText(cents, grouped) {
  const units = Math.trunc(Math.abs(cents)/100);
  return (cents < 0 ? "−" : "") + (grouped ? number(units) : units) + "." + String(Math.abs(cents)%100).padStart(2,"0");
}

export const money = define({
  id:"money", name:"金额输入", references:["precision&item=pk-money"],
  description:"录入报价、回款与预算。精确到分，支持粘贴千分位与校验边界。",
  props:"label、symbol。value、min（默认 0）、max 用整数分。回车或失焦时 change 返回 value，空值为 null。",
}, (root,p,ctx) => {
  const min = Number.isSafeInteger(p.min) ? p.min : 0;
  const max = Number.isSafeInteger(p.max) ? p.max : Number.MAX_SAFE_INTEGER;
  const label = p.label || "金额";
  const wrap = add(root,"label","money");
  add(wrap,"b","",label);
  const row = add(wrap,"span","sum");
  add(row,"span","",p.symbol ?? "¥");
  const input = add(row,"input");
  input.inputMode = min < 0 ? "text" : "decimal";
  input.readOnly = Boolean(p.readOnly);
  input.disabled = Boolean(p.disabled);
  input.placeholder = "0.00";
  const error = feedback(root,ctx.id);
  input.setAttribute("aria-label",label);
  input.setAttribute("aria-describedby",error.id);
  let invalid = false;
  function message(text) {
    invalid = Boolean(text);
    error.textContent = text;
    input.setCustomValidity(text);
    input.setAttribute("aria-invalid",String(invalid));
  }
  function restore(grouped) {
    input.value = Number.isSafeInteger(p.value) ? moneyText(p.value,grouped) : "";
    message(p.value == null || (Number.isSafeInteger(p.value) && min <= p.value && p.value <= max) ? "" : "金额超出范围或无效");
  }
  function validate() {
    if (locked(p)) return;
    const raw = input.value.trim();
    const match = /^([−-]?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/.exec(raw);
    if (raw && !match) return message("请输入有效金额，最多两位小数");
    const cents = raw ? (match[1] ? -1 : 1) * Number(match[2].replaceAll(",","") + (match[3] || "").padEnd(2,"0")) : null;
    if (raw && (!Number.isSafeInteger(cents) || cents < min || cents > max)) return message("金额范围 " + moneyText(min,true) + " 至 " + moneyText(max,true));
    const changed = cents !== (p.value ?? null);
    p.value = cents;
    restore(true);
    if (changed) commit(p,ctx,cents);
  }
  ctx.on(input,"focus",() => { if (!locked(p) && !invalid) restore(false); });
  ctx.on(input,"input",() => { if (!locked(p)) message(""); });
  ctx.on(input,"blur",validate);
  ctx.on(input,"keydown",e => {
    if (e.isComposing || locked(p)) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); restore(false); }
    if (e.key === "Enter") { e.preventDefault(); input.blur(); }
  });
  restore(true);
});

export const toggle = define({
  id:"switch", name:"回执开关", references:["tactile&item=tk-sync"],
  description:"通知或同步设置。可选接入保存回执，提交时锁定该项，失败恢复上次值。",
  props:"label、description、value:boolean、save({value,signal}) 可选。成功 change 返回 value，拒绝发出 error。",
}, (root,p,ctx) => {
  const row = add(root,"label","toggle");
  const text = add(row,"span");
  add(text,"b","",p.label || "开关");
  if (p.description) add(text,"small","",p.description);
  const input = add(row,"input");
  input.type = "checkbox";
  input.setAttribute("role","switch");
  input.checked = p.value === true;
  input.disabled = locked(p);
  const error = feedback(root,ctx.id);
  input.setAttribute("aria-describedby", error.id);
  ctx.on(input,"change",async () => {
    if (input.disabled || locked(p)) return;
    error.textContent = "";
    const value = input.checked;
    if (typeof p.save === "function") {
      input.disabled = true;
      input.setAttribute("aria-busy","true");
      try {
        await p.save({ value, signal:ctx.signal });
      } catch {
        if (ctx.signal.aborted) return;
        input.checked = p.value === true;
        error.textContent = p.errorLabel || "保存失败，已恢复原设置";
        ctx.emit("error",{value:input.checked});
        return;
      } finally {
        input.disabled = locked(p);
        input.removeAttribute("aria-busy");
      }
    }
    if (!ctx.signal.aborted) commit(p,ctx,value);
  });
});

export const action = define({
  id:"action", name:"操作按钮", references:["actions","flow&item=fk-archive"],
  description:"提交、导出或归档，可要求二次确认，等待回执时防止重复操作。",
  props:"label、tone:primary|secondary|danger、confirm:确认文案、pending、run({signal}) 可选。确认后发出 action，异步回执发出 success 或 error。",
}, (root,p,ctx) => {
  const label = p.label || "确认";
  const trigger = button(root,label,"trigger");
  trigger.dataset.tone = ["secondary","danger"].includes(p.tone) ? p.tone : "primary";
  const review = add(root,"div","review");
  review.hidden = true;
  const error = feedback(root,ctx.id);
  trigger.setAttribute("aria-describedby", error.id);
  function busy(on) {
    trigger.disabled = on || locked(p);
    trigger.setAttribute("aria-busy", String(on));
  }
  busy(Boolean(p.pending));
  async function invoke() {
    if (trigger.disabled) return;
    error.textContent = "";
    const run = p.run;
    if (typeof run === "function") busy(true);
    ctx.emit("action",{});
    if (ctx.signal.aborted || typeof run !== "function") return;
    try {
      await run({signal:ctx.signal});
    } catch {
      if (ctx.signal.aborted) return;
      error.textContent = p.errorLabel || "操作失败，请重试";
      ctx.emit("error",{});
      return;
    } finally {
      busy(false);
    }
    if (!ctx.signal.aborted) ctx.emit("success",{});
  }
  if (!p.confirm) { ctx.on(trigger,"click",invoke); return; }
  review.id = ctx.id + "-review";
  trigger.setAttribute("aria-controls",review.id);
  trigger.setAttribute("aria-expanded","false");
  add(review,"span","",p.confirm).id = ctx.id + "-prompt";
  const row = add(review,"div","foot");
  const cancel = button(row,"取消");
  const accept = button(row,"确认","primary");
  accept.setAttribute("aria-describedby",ctx.id + "-prompt");
  cancel.setAttribute("aria-describedby",ctx.id + "-prompt");
  function show(open) {
    review.hidden = !open;
    trigger.setAttribute("aria-expanded",String(open));
    (open ? cancel : trigger).focus();
  }
  ctx.on(trigger,"click",() => show(review.hidden));
  ctx.on(cancel,"click",() => show(false));
  ctx.on(accept,"click",() => { if (!review.hidden) { show(false); invoke(); } });
  ctx.on(root,"keydown",e => {
    if (e.key === "Escape" && !review.hidden) { e.preventDefault(); e.stopPropagation(); show(false); }
  });
});

function tone(value) {
  return ["success","warning","danger","neutral","accent"].includes(value) ? value : "neutral";
}

export const status = define({
  id:"status", name:"状态标签", references:["fields","actions"],
  description:"订单、任务或合同状态。文字、图形与色彩共同区分异常和完成态。",
  props:"label、tone:neutral|accent|success|warning|danger。",
}, (root,p) => {
  const badge = add(root,"span","badge");
  badge.dataset.tone = tone(p.tone);
  const glyphs = {neutral:"○",accent:"◐",success:"✓",warning:"◆",danger:"!"};
  add(badge,"b","",glyphs[badge.dataset.tone]).setAttribute("aria-hidden","true");
  add(badge,"span","",p.label || "未标注");
});

export const progress = define({
  id:"progress", name:"进度与等待", references:["loading&item=ld-resume","loading&item=ld-stages"],
  description:"批量处理、分片上传和导入进度。总量不明时保留阶段说明。",
  props:"label、value、max（默认 100）、tone、steps:可选分段数、pendingLabel。缺失 value 或 max 为 null 时不展示百分比。",
}, (root,p) => {
  const label = p.label || "进度";
  const note = title(root,label);
  const track = add(root,"div","progress");
  track.setAttribute("role","progressbar");
  track.setAttribute("aria-label",label);
  track.dataset.tone = tone(p.tone || "accent");
  const max = p.max === undefined ? 100 : p.max;
  if (!Number.isFinite(p.value) || !Number.isFinite(max) || max <= 0) {
    note.textContent = p.pendingLabel || "处理中";
    track.setAttribute("aria-valuetext",note.textContent);
    track.classList.add("occ-unknown");
    add(track,"i");
    return;
  }
  const n = clamp(p.value,0,max);
  const percent = n === max ? 100 : Math.min(99, Math.floor(n/max*100 + 1e-10));
  note.textContent = number(n) + " / " + number(max) + " · " + percent + "%";
  track.setAttribute("aria-valuemin","0");
  track.setAttribute("aria-valuemax",max);
  track.setAttribute("aria-valuenow",n);
  const parts = Number.isInteger(p.steps) ? clamp(p.steps,1,64) : 1;
  for (let i=0; i<parts; i++) {
    const segment = add(track,"span");
    add(segment,"i").style.width = 100 * clamp(n/max*parts-i,0,1) + "%";
  }
});
