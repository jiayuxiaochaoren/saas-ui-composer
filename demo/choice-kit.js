// Calendar and meeting samples follow Orbit's fixed business date, independent of browser time.
const orbitChoiceKit = (() => {
  // One set of renderers serves both the Orbit group and individually mounted controls.
  const props = typeof originalProps === "object" && originalProps ? originalProps : {};
  const emit = typeof originalEmit === "function" ? originalEmit : () => {};
  const seq = (len, fn) => Array.from({ length: len }, (_, i) => fn(i)).join("");
  const pad = (n) => String(n).padStart(2, "0");
  const dayName = [..."一二三四五六日"];
  const bookingTimes = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"];
  const members = Array.isArray(props.members) ? props.members :
    ["秦舟", "陈越", "罗琳"].map((label, id) => ({ id, label, note: ["杭州", "苏州", "深圳"][id] }));
  const areas = props.areas || {
    浙江省: { 杭州市: ["滨江区", "西湖区", "余杭区"], 宁波市: ["海曙区", "江北区"] },
    江苏省: { 苏州市: ["姑苏区", "吴中区"], 南京市: ["鼓楼区", "玄武区"] },
    广东省: { 深圳市: ["南山区", "福田区"], 广州市: ["天河区", "海珠区"] },
  };
  const tags = Array.isArray(props.options) ? props.options :
    ["企业版", "续费", "高意向", "试用", "未跟进", "专业版"].map((label, id) => ({label,id}));
  const dayMs = 86400000;
  const iso = day => new Date(day * dayMs).toISOString().slice(0, 10);
  function dayOf(value) {
    const ms = typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value)
      ? Date.parse(value + "T00:00:00Z") : NaN;
    return Number.isFinite(ms) && iso(ms/dayMs) === value ? ms/dayMs : null;
  }
  const dayText = day => iso(day).slice(5).replace("-", "/");
  const monthOf = day => iso(day).slice(0, 7);
  function monthGrid(day,min,max) {
    const month = monthOf(day), first = dayOf(month + "-01");
    const weekday = (new Date(first * dayMs).getUTCDay() + 6) % 7;
    const count = new Date((first+31) * dayMs);
    count.setUTCDate(0);
    return dayName.map(w=>`<small>${w}</small>`).join("") + seq(weekday,()=>"<span></span>")
      + seq(count.getUTCDate(),i=>`<button type="button" data-ck-day="${i+1}" aria-label="${Number(month.slice(5))} 月 ${i+1} 日" ${first+i<min||first+i>max?"disabled":""}>${i+1}</button>`);
  }
  const quarter = (i, step = 15) => `${pad(Math.floor(i * step / 60))}:${pad(i * step % 60)}`;
  // Only the four controls below opt into this contract. Other choice items
  // share the kit and must not validate an unrelated item's data.
  const custom = Object.hasOwn(props, "content");
  const model = props.content;
  const named = text => typeof text === "string" && !!text.trim();
  const clock = value => typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  const minute = value => Number(value.slice(0,2)) * 60 + Number(value.slice(3));
  const list = (values, valid) => Array.isArray(values) && new Set(values).size === values.length && [...values].every(valid);
  const weekday = n => Number.isInteger(n) && n >= 1 && n <= 7;
  const requireInput = (ok, id) => { if (!ok) throw new TypeError(id + " 的 content 或 value 无效"); };
  function schedule() {
    if (!custom) return {label:"周报发送日",asOf:"2026-11-30",time:"09:00",zone:"北京时间"};
    requireInput(named(model?.label) && dayOf(model.asOf) !== null &&
      (model.time == null || clock(model.time)) &&
      (model.zone == null || named(model.zone) && clock(model.time)) &&
      list(model.workdays ?? [1,2,3,4,5], weekday) && list(props.value ?? [], weekday), "ck-repeat");
    return model;
  }
  function interval() {
    if (!custom) return {label:"免打扰",step:15,zone:"北京时间"};
    const step = model?.step ?? 15;
    requireInput(named(model?.label) && (model.zone == null || named(model.zone)) &&
      Number.isInteger(step) && step > 0 && step < 1440 && 1440 % step === 0 &&
      Array.isArray(props.value) && props.value.length === 2 &&
      [...props.value].every(v => clock(v) && minute(v) % step === 0), "ck-quiet");
    return {...model,step};
  }
  function hierarchy() {
    if (!custom) return {levels:["省份","城市","区县"],tree:areas};
    const levels = model?.levels;
    function validBranch(node, depth) {
      if (depth === levels.length - 1) return list(node, named);
      return node && typeof node === "object" && !Array.isArray(node) &&
        Object.entries(node).every(([name, child]) => named(name) && validBranch(child, depth + 1));
    }
    requireInput(list(levels,named) && levels.length && validBranch(model.tree, 0) &&
      Array.isArray(props.value ?? []) && (props.value ?? []).length <= levels.length, "ck-area");
    let cursor = model.tree;
    for (const key of props.value ?? []) {
      requireInput(named(key) && (Array.isArray(cursor) ? cursor.includes(key) : Object.hasOwn(cursor,key)), "ck-area");
      cursor = cursor[key];
    }
    return model;
  }
  function booking() {
    if (!custom) {
      const first = dayOf(props.asOf) ?? dayOf("2026-12-01");
      return {
        label:props.label || "会议室 · 30 分钟",
        dates:[0,1,2].map(i => iso(first + i)),
        slots:bookingTimes.map((start,i) => ({start,end:bookingTimes[i+1] || "12:00"})),
        busy:Array.isArray(props.busy) ? props.busy : [[1,3],[0,2,5],[4,5]]
      };
    }
    const {label,dates,slots,busy} = model ?? {};
    requireInput(named(label) && list(dates,d => dayOf(d) !== null) && dates.length &&
      Array.isArray(slots) && slots.length &&
      [...slots].every((s,i) => clock(s?.start) && clock(s.end) && s.end > s.start &&
        (!i || slots[i-1].end <= s.start)) &&
      (busy == null || Array.isArray(busy) && busy.length === dates.length &&
        [...busy].every(day => list(day,i => Number.isInteger(i) && i >= 0 && i < slots.length))) &&
      (props.value == null || Array.isArray(props.value) && props.value.length === 2 &&
        dates.includes(props.value[0]) && (props.value[1] === null || slots.some(s => s.start === props.value[1]))), "ck-book");
    return {label,dates,slots,busy:busy ?? []};
  }
  const periodName = props.label || (props.value || props.min || props.max || props.presets ? "日期范围" : "");
  const tagName = props.label || (props.options ? "选项" : "客户标签");
  const groupName = props.label || (props.members ? "全部选项" : "客户成功组");
  const items = [
    {
      id: "ck-period",
      title: "日期范围",
      keywords: "选择器 日历 区间 期间 对账 自定义 快捷 date range picker",
      icon: "CalendarRange",
      render: () => `
<div class="ck-row"><small>${esc(periodName || "11 月对账")}</small><small class="ck-length"></small></div>
<button type="button" class="ck-period-open" aria-haspopup="dialog" aria-label="自定义${esc(periodName || "对账范围")}">${icon("CalendarDays", 17)}<b></b>${icon("ChevronDown", 15)}</button>
<div class="ck-stripe" aria-hidden="true">${seq(30, () => "<i></i>")}</div>
<div class="ck-three">${(Array.isArray(props.presets)?props.presets:[7, 14, 30]).filter(n=>Number.isSafeInteger(n)&&n>0).map((n) => `<button type="button" data-ck-last="${n}">近 ${n} 天</button>`).join("")}</div>
<dialog class="ck-dialog" aria-label="${esc(periodName || "对账日期范围")}">
 <div class="ck-row"><b>2026 年 11 月</b><button class="plain" type="button" data-ck-cancel aria-label="取消日期选择">${icon("X", 17)}</button></div>
 <div class="ck-grid"></div>
 <div class="ck-row"><span role="status"></span><button type="button" class="primary" data-ck-confirm>应用</button></div>
</dialog>`,
    },
    {
      id: "ck-repeat",
      title: "每周重复",
      keywords: "重复规则 预约 每周 星期 排期 工作日 提醒 发送 repeat",
      icon: "RefreshCw",
      render: () => `
<div class="ck-row"><small>${esc(schedule().label)}</small><b role="status"></b></div>
<div class="ck-week" role="group" aria-label="${custom ? esc(model.label) : "选择发送日"}">${dayName.map((w, i) => `<button type="button" aria-label="周${w}" aria-pressed="${custom ? (props.value ?? []).includes(i+1) : [0, 2, 4].includes(i)}">${w}</button>`).join("")}</div>
<div class="ck-row"><button class="ck-link" type="button" data-ck-work>工作日</button><button class="ck-link" type="button" data-ck-every>每天</button><button type="button" class="ck-link" data-ck-clear>清空</button></div>
<small class="ck-next"></small>`,
    },
    {
      id: "ck-quiet",
      title: custom ? "起止时间" : "跨日免打扰",
      keywords: "时间区间 时钟 跨午夜 夜间 起止时间 静音 时段 quiet hours",
      icon: custom ? "Clock3" : "Moon",
      render: () => {
        const {label, step, zone} = interval();
        return `
<div class="ck-quiet">
<div class="ck-clock" aria-hidden="true">
  <svg viewBox="0 0 104 104" fill="none">
  <circle cx="52" cy="52" r="44" stroke="var(--line)" stroke-width="7"/>
  <circle cx="52" cy="52" r="44" pathLength="${1440 / step}" transform="rotate(-90 52 52)" stroke="currentColor" stroke-width="7" stroke-linecap="round" class="ck-arc"/>
  ${seq(24, (i) => `<path d="M52 16v${i % 6 ? 2 : 4}" stroke="var(--muted)" transform="rotate(${i * 15} 52 52)"/>`)}
  <circle r="4" fill="var(--surface)" stroke-width="2" stroke="currentColor" class="ck-hand"/>
  <circle r="4" fill="currentColor" stroke-width="2" stroke="var(--surface)" class="ck-hand"/>
  </svg>${icon(custom ? "Clock3" : "Moon", 27)}
</div>
<div class="ck-hours">${["开始", "结束"].map((s, i) => `<label><small>${s}</small><select aria-label="${esc(label)}${s}时间">${seq(1440 / step, (n) => `<option value="${n}" ${(custom ? quarter(n,step) === props.value[i] : n === [88,28][i]) ? "selected" : ""}>${quarter(n,step)}</option>`)}</select></label>`).join("")}</div>
</div>
<div class="ck-row"><small>${esc(custom ? [label,zone].filter(Boolean).join(" · ") : zone)}</small><b role="status"></b></div>`;
      },
    },
    {
      id: "ck-tags",
      title: "搜索多选",
      keywords: "标签 输入筛选 删除 多选框 多选下拉 chip token search",
      icon: "ListFilter",
      render: () => `
<div class="ck-row"><small>${esc(tagName)}</small><small role="status"></small></div>
<div class="ck-query">${icon("Search", 16)}<input type="search" aria-label="搜索${esc(props.label || (props.options ? "选项" : "标签"))}" autocomplete="off" placeholder="${esc(props.placeholder || (props.options ? "查找选项" : "查找标签"))}"></div>
<div class="ck-options" role="group" aria-label="${esc(tagName)}">${tags.map((t, i) => `<button type="button" aria-pressed="${Array.isArray(props.value) ? props.value.includes(t.id) : !props.options && i < 2}">${esc(t.label)}</button>`).join("")}<small hidden>${props.options ? "未找到选项" : "未找到标签"}</small></div>`,
    },
    {
      id: "ck-team",
      title: props.members ? "分组多选" : "组织树多选",
      keywords: "成员 部门 树形 勾选 全选 半选 部分选择 勾选 checkbox tree",
      icon: "Users",
      render: () => `
<div class="ck-row ck-parent"><label><input type="checkbox">${esc(groupName)}</label><button class="ck-link" type="button" aria-controls="ck-members" aria-label="展开或收起${props.members ? "选项" : "成员"}" aria-expanded="true"><span></span>${icon("ChevronDown", 14)}</button></div>
<div id="ck-members">${members.map((member,i) => `<label><input type="checkbox" ${(Array.isArray(props.value) ? props.value.includes(member.id) : !props.members && i !== 1) ? "checked" : ""}><span>${esc(member.label)}</span><small>${esc(member.note ?? "")}</small></label>`).join("")}</div>
<div class="ck-row"><small role="status"></small><button type="button" class="ck-link" data-ck-restore>恢复上次</button></div>`,
    },
    {
      id: "ck-area",
      title: custom ? "逐级选择" : "地址级联",
      keywords: "地域 地区 省市区 所属区域 级联选择器 多级联动 cascader",
      icon: custom ? "Layers3" : "MapPin",
      render: () => `
<div class="ck-path">${hierarchy().levels.map((name) => `<label><span>${esc(name)}</span><select aria-label="选择${esc(name)}"></select></label>`).join("")}</div>
<small role="status"></small>`,
    },
    {
      id: "ck-book",
      title: "预约时段",
      keywords: "时间段 排班 冲突 禁用 已占用 预约面试 会议室 schedule",
      icon: "CalendarCheck",
      render: () => {
        const {label,dates,slots} = booking();
        return `
<div class="ck-row"><small>${esc(label)}</small><small>已占用划线</small></div>
<div class="ck-three" role="group" aria-label="预约日期">${seq(dates.length, (i) => `<button type="button" aria-label="${dates[i]}" data-ck-date="${i}">${dayText(dayOf(dates[i]))}</button>`)}</div>
<div class="ck-slots" role="group" aria-label="${custom ? esc(label) : "会议"}开始时间">${slots.map((s) => `<button type="button">${s.start}</button>`).join("")}</div>
<small role="status"></small>`;
      },
    },
    {
      id: "ck-price",
      title: "套餐单选",
      keywords: "价格 订阅 年付 月付 计费周期 方案比较 单选卡 radio plan",
      icon: "Wallet",
      render: () => `
<div class="ck-row"><small>5 人团队</small><label class="ck-billing"><input type="checkbox">年付享 8 折</label></div>
<div class="ck-offers" role="radiogroup" aria-label="套餐选择">${["基础版", "专业版", "企业版"].map((name, i) => `<label><input type="radio" name="ck-plan" value="${[20, 50, 100][i]}" ${i === 1 ? "checked" : ""}><span>${name}</span><b></b></label>`).join("")}</div>
<small>每人每月单价</small>
<div class="ck-row"><small class="ck-term"></small><strong role="status"></strong></div>`,
    },
  ];
  function bind(root) {
    const q = (selector) => root.querySelector(selector),
      all = (selector) => [...root.querySelectorAll(selector)];
    const pressed = (b, v) => b.setAttribute("aria-pressed", v);
    const checked = (b) => b.getAttribute("aria-pressed") === "true";

    let close;
    if (q("#ck-period")) {
      // Date arithmetic uses calendar days, never the browser's local timezone.
      // Only confirmation (or a shortcut) replaces the applied range.
      const period = q(".ck-period-open"),
        cal = q(".ck-dialog"),
        grid = q(".ck-grid"),
        ok = q("[data-ck-confirm]");
      const start = dayOf(props.value?.[0]), end = dayOf(props.value?.[1]);
      const max = dayOf(props.max) ?? end ?? dayOf("2026-11-30");
      const min = dayOf(props.min) ?? Math.min(start ?? max, dayOf(monthOf(max) + "-01"));
      if (min > max || (props.min != null && dayOf(props.min) == null) || (props.max != null && dayOf(props.max) == null)
        || (props.value != null && (start == null || end == null || start > end || start < min || end > max)))
        throw RangeError("请提供有效日期及可选范围");
      let from, to, anchor, finish, first, last, days;
      const caption = Number(monthOf(max).slice(5)) + " 月对账";
      q("#ck-period .ck-row small").textContent = periodName || caption;
      const periodLabel = (a, b) => iso(a).slice(0,4) === iso(b).slice(0,4)
        ? `${dayText(a)} – ${dayText(b)}` : `${iso(a)} – ${iso(b)}`;
      function commit(a, b, notify = true) {
        from = a;
        to = b;
        const label = periodLabel(a, b);
        period.querySelector("b").textContent = label;
        period.setAttribute("aria-label", `自定义${periodName || "对账范围"}，${label}`);
        q(".ck-length").textContent = `共 ${b - a + 1} 天`;
        const stripes = all(".ck-stripe i");
        const size = (max - min + 1) / stripes.length;
        stripes.forEach((el, i) => el.classList.toggle("ck-on", min + i * size < b + 1 && min + (i+1) * size > a));
        all("[data-ck-last]").forEach((btn) => {
          const n = +btn.dataset.ckLast;
          btn.disabled = n > max - min + 1;
          pressed(btn, b === max && b + 1 - a === n);
        });
        if (notify) emit("change", {value:[iso(a),iso(b)], days:b-a+1});
      }
      function draft() {
        const other = finish ?? anchor;
        const lo = Math.min(anchor, other), hi = Math.max(anchor, other);
        days.forEach((btn, i) => {
          pressed(btn, i + first === anchor || i + first === other);
          btn.classList.toggle("ck-inner", i + first > lo && i + first < hi);
        });
        ok.disabled = finish == null;
        cal.querySelector('[role="status"]').textContent = finish != null
          ? periodLabel(lo, hi)
          : `${dayText(anchor)} · 再选一天`;
      }
      const header = cal.querySelector(".ck-row"), heading = header.querySelector("b");
      const arrows = [];
      if (monthOf(min)!==monthOf(max)) {
        heading.insertAdjacentHTML("afterend", ["上","下"].map((dir,i)=>
          `<button class="plain" type="button" aria-label="${dir}个月">${icon(i ? "ChevronRight" : "ChevronLeft", 16)}</button>`).join(""));
        arrows.push(...header.querySelectorAll("button:not([data-ck-cancel])"));
        arrows[0].onclick = () => month(first - 1);
        arrows[1].onclick = () => month(last + 1);
      }
      function month(day) {
        first = dayOf(monthOf(day) + "-01");
        const [year, m] = monthOf(day).split("-");
        heading.textContent = `${year} 年 ${Number(m)} 月`;
        grid.innerHTML = monthGrid(day,min,max);
        days = all("[data-ck-day]");
        last = first + days.length - 1;
        arrows.forEach((arrow,i) => arrow.disabled = i ? last >= max : first <= min);
        days.forEach((b, i) => {
          b.onclick = () => {
            if (finish != null) {
              anchor = i + first;
              finish = null;
            } else finish = i + first;
            draft();
          };
          b.onkeydown = (e) => {
            const delta = { ArrowDown: 7, ArrowUp: -7, ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!delta) return;
            e.preventDefault();
            const next = first + i + delta;
            if (next < min || next > max) return;
            if (next < first || next > last) month(next);
            days[next - first].focus();
          };
        });
        draft();
      }
      all("[data-ck-last]").forEach(
        (b) => (b.onclick = () => commit(max + 1 - Number(b.dataset.ckLast), max)),
      );
      period.onclick = () => {
        anchor = from;
        finish = to;
        month(from);
        cal.showModal();
        days[from - first].focus();
      };
      q("[data-ck-cancel]").onclick = () => cal.close();
      cal.onclose = () => period.focus({ preventScroll: true });
      ok.onclick = () => {
        cal.close();
        commit(Math.min(anchor, finish), Math.max(anchor, finish));
      };
      commit(start ?? Math.max(min,max - 13), end ?? max, false);
      close = () => {
        cal.onclose = null;
        if (cal.open) cal.close();
      };
    }

    if (q("#ck-repeat")) {
      const week = all(".ck-week button");
      const {asOf,time,zone,workdays = [1,2,3,4,5]} = schedule();
      const referenceDay = dayOf(custom ? asOf : props.asOf) ?? dayOf(asOf);
      if (Array.isArray(props.value)) week.forEach((b,i)=>pressed(b,props.value.includes(i+1)));
      const reportDays = () => emit("change",{value:week.flatMap((b,i)=>checked(b)?[i+1]:[])});
      function repeat() {
        const count = week.filter(checked).length;
        q("#ck-repeat [role=status]").textContent = count ? `每周 ${count} 次` : "已暂停";
        const offset = Array.from({ length: 7 }, (_, i) => i + 1).find((x) =>
          checked(week[(new Date(referenceDay * dayMs).getUTCDay() + x + 6) % 7]),
        );
        q(".ck-next").textContent = count
          ? `${custom ? "下次" : "下次发送"} ${dayText(referenceDay+offset)}${time ? " · " + time : ""}${zone ? " " + zone : ""}`
          : custom ? "请选择重复日" : "选择发送日后恢复周报";
      }
      week.forEach(
        (b) =>
          (b.onclick = () => {
            pressed(b, !checked(b));
            repeat();
            reportDays();
          }),
      );
      ["work", "every", "clear"].forEach((key, k) => {
        q(`[data-ck-${key}]`).onclick = () => {
          week.forEach((b, i) => pressed(b, k === 0 ? workdays.includes(i+1) : k === 1));
          repeat();
          reportDays();
        };
      });
      repeat();
    }

    if (q("#ck-quiet")) {
      const clocks = all(".ck-hours select");
      const {step} = interval(), ticks = 1440 / step;
      function quiet() {
        const [a, b] = clocks.map((el) => Number(el.value)),
          len = (b - a + ticks) % ticks, minutes = len * step;
        const arc = q(".ck-arc");
        arc.style.strokeDasharray = `${len} ${ticks - len}`;
        arc.style.strokeDashoffset = String(-a);
        arc.style.visibility = len ? "visible" : "hidden";
        all(".ck-hand").forEach((hand, i) => {
          const angle = ((i ? b : a) * Math.PI * 2) / ticks;
          hand.setAttribute("cx", 52 + 44 * Math.sin(angle));
          hand.setAttribute("cy", 52 - 44 * Math.cos(angle));
        });
        q("#ck-quiet [role=status]").textContent = len
          ? `${a > b ? "跨日" : "当日"} · ${Math.floor(minutes / 60)} 小时${minutes % 60 ? " " + (minutes % 60) + " 分" : ""}`
          : "同一时刻，已关闭";
      }
      clocks.forEach((sel,i) => {
        const v = props.value?.[i];
        if (clock(v) && minute(v) % step === 0) sel.value = String(minute(v) / step);
        sel.onchange = () => {
          quiet();
          emit("change",{value:clocks.map(el=>quarter(Number(el.value),step))});
        };
      });
      quiet();
    }

    if (q("#ck-tags")) {
      const search = q(".ck-query input"),
        chips = all(".ck-options button");
      const limit = Number.isSafeInteger(props.max) && props.max >= 0 ? props.max : Infinity;
      if (new Set(tags.map(t=>t.id)).size !== tags.length || tags.some(t=>!Number.isFinite(t.id) && !(typeof t.id === "string" && t.id.trim())))
        throw TypeError("请为标签提供唯一的标识");
      function filter() {
        const term = search.value.trim().toLowerCase();
        const selected = chips.filter(checked).length;
        chips.forEach((b, i) => {
          b.hidden = !!term && !String(tags[i].label).toLowerCase().includes(term);
          b.disabled = !!tags[i].disabled || (!checked(b) && selected >= limit);
        });
        q(".ck-options small").hidden = chips.some((b) => !b.hidden);
        q("#ck-tags [role=status]").textContent = `已选 ${selected} 项`;
      }
      chips.forEach(
        (b, i) =>
          (b.onclick = () => {
            pressed(b, !checked(b));
            filter();
            emit("change", {value:tags.filter((_,j)=>checked(chips[j])).map(t=>t.id), id:tags[i].id, selected:checked(b)});
          }),
      );
      search.oninput = filter;
      search.onkeydown = (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        const visible = chips.filter((b) => !b.hidden && !b.disabled);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          visible[0]?.focus();
        } else if (e.key === "Enter" && visible.length === 1) {
          e.preventDefault();
          visible[0].click();
          search.value = "";
          filter();
        }
      };
      filter();
    }

    if (q("#ck-team")) {
      const parent = q(".ck-parent input"),
        expand = q(".ck-parent button"),
        leaves = all("#ck-members input"),
        restore = q("[data-ck-restore]");
      const bits = () => leaves.map((c) => c.checked);
      let snapshot = null,
        current = bits();
      if (props.members && (new Set(members.map(m => String(m.id))).size !== leaves.length ||
        members.some(m => !(Number.isFinite(m.id) || named(m.id)) || !named(m.label) || m.authorized === false || m.visible === false)))
        throw TypeError("分组选项需可见且具有唯一标识与名称");
      parent.disabled = expand.disabled = !leaves.length;
      function summarize(notify = true) {
        current = bits();
        const n = current.filter(Boolean).length;
        parent.indeterminate = n > 0 && n < leaves.length;
        parent.checked = n > 0 && n === leaves.length;
        expand.querySelector("span").textContent = `${n} / ${leaves.length}`;
        restore.disabled = !snapshot;
        const unit = props.unit ?? (props.members ? "项" : "人");
        q("#ck-team [role=status]").textContent = !leaves.length ? props.emptyLabel || "暂无选项" :
          !n ? props.members ? "未选择" : "未选成员" : parent.checked ? "已全选" : `已选 ${n} ${unit}`;
        if (notify) emit("change", { value: members.filter((_, i) => current[i]).map(m => m.id) });
      }
      parent.onchange = () => {
        snapshot = current;
        leaves.forEach((c) => (c.checked = parent.checked));
        summarize();
      };
      leaves.forEach(
        (c) =>
          (c.onchange = () => {
            snapshot = current;
            summarize();
          }),
      );
      expand.onclick = () => {
        const tree = q("#ck-members");
        tree.hidden = !tree.hidden;
        expand.setAttribute("aria-expanded", !tree.hidden);
      };
      restore.onclick = () => {
        leaves.forEach((c, i) => (c.checked = snapshot[i]));
        snapshot = null;
        summarize();
        parent.focus({ preventScroll: true });
      };
      summarize(false);
    }

    if (q("#ck-area")) {
      const location = all(".ck-path select"), {levels,tree} = hierarchy();
      function address(start) {
        let cursor = tree;
        location.forEach((el, i) => {
          if (i >= start) {
            const options = Array.isArray(cursor) ? cursor : Object.keys(cursor || {});
            el.replaceChildren(
              ...[new Option("请选择", ""), ...options.map((name) => new Option(name, name))],
            );
            el.disabled = !options.length;
            if (start === 0 && (custom || Array.isArray(props.value))) {
              el.value = props.value?.[i] ?? "";
              if (el.selectedIndex < 0) el.selectedIndex = 0;
            } else el.selectedIndex = start === 0 && options.length ? 1 : 0;
          }
          cursor = el.value && cursor && Object.hasOwn(cursor,el.value) ? cursor[el.value] : null;
        });
        const path = location.map((el) => el.value).filter(Boolean);
        q("#ck-area [role=status]").textContent = path.length ? path.join(" · ") : "请选择" + levels[0];
        if (start) emit("change",{value:path});
      }
      location.forEach((sel, i) => (sel.onchange = () => address(i + 1)));
      address(0);
    }

    if (q("#ck-book")) {
      const dates = all("[data-ck-date]"),
        slots = all(".ck-slots button"),
        {dates:days, slots:times, busy} = booking();
      const date = days.indexOf(props.value?.[0]);
      let active = Math.max(date, 0);
      let slot = props.value ? times.findIndex(s => s.start === props.value[1]) : custom || props.busy ? null : 2;
      if (slot < 0 || busy[active]?.includes(slot)) slot = null;
      function reserve(notify = true) {
        dates.forEach((b, i) => pressed(b, i === active));
        slots.forEach((b, i) => {
          const taken = !!busy[active]?.includes(i);
          b.disabled = taken;
          b.setAttribute("aria-label", times[i].start + (taken ? " 已占用" : ""));
          pressed(b, i === slot);
        });
        q("#ck-book [role=status]").textContent =
          slot === null
            ? "请选择空闲时段"
            : `${dayText(dayOf(days[active])).split("/").map(Number).join(" 月 ")} 日 · ${times[slot].start} – ${times[slot].end}`;
        if (notify) emit("change", { value: [days[active], times[slot]?.start ?? null] });
      }
      dates.forEach(
        (b, i) =>
          (b.onclick = () => {
            if (i !== active) {
              active = i;
              slot = null;
              reserve();
            }
          }),
      );
      slots.forEach(
        (b, i) =>
          (b.onclick = () => {
            slot = i;
            reserve();
          }),
      );
      reserve(false);
    }

    if (q("#ck-price")) {
      const billing = q(".ck-billing input"),
        offers = all(".ck-offers input");
      const seats = Number.isSafeInteger(props.seats) && props.seats > 0 ? props.seats : 5;
      q("#ck-price .ck-row small").textContent = `${seats} 人团队`;
      if (Number.isInteger(props.value) && offers[props.value]) offers[props.value].checked = true;
      billing.checked = !!props.annual;
      function price(notify) {
        const annual = billing.checked;
        const picked = offers.findIndex((el) => el.checked);
        q(".ck-offers").style.setProperty("--ck-picked", picked);
        const rates = offers.map((el) => (Number(el.value) * (annual ? 8 : 10)) / 10);
        all(".ck-offers b").forEach((b, i) => (b.textContent = "¥" + rates[i]));
        q(".ck-term").textContent = seats + (annual ? " 人全年合计" : " 人每月合计");
        const total = rates[picked] * seats * (annual ? 12 : 1);
        q("#ck-price strong").textContent = "¥" + total.toLocaleString("zh-CN");
        if (notify) emit("change", { value: picked, annual, total });
      }
      [billing, ...offers].forEach((el) => (el.onchange = price));
      price();
    }
    return close;
  }
  return { items, bind };
})();
