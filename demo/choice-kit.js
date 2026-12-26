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
  const quarter = (i) => `${pad(Math.floor(i / 4))}:${pad((i % 4) * 15)}`;
  const items = [
    {
      id: "ck-period",
      title: "日期范围",
      keywords: "选择器 日历 区间 期间 对账 自定义 快捷 date range picker",
      icon: "CalendarRange",
      render: () => `
<div class="ck-row"><small>11 月对账</small><small class="ck-length"></small></div>
<button type="button" class="ck-period-open" aria-haspopup="dialog" aria-label="自定义对账范围">${icon("CalendarDays", 17)}<b></b>${icon("ChevronDown", 15)}</button>
<div class="ck-stripe" aria-hidden="true">${seq(30, () => "<i></i>")}</div>
<div class="ck-three">${(Array.isArray(props.presets)?props.presets:[7, 14, 30]).filter(n=>Number.isSafeInteger(n)&&n>0).map((n) => `<button type="button" data-ck-last="${n}">近 ${n} 天</button>`).join("")}</div>
<dialog class="ck-dialog" aria-label="对账日期范围">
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
<div class="ck-row"><small>周报发送日</small><b role="status"></b></div>
<div class="ck-week" role="group" aria-label="选择发送日">${dayName.map((w, i) => `<button type="button" aria-label="周${w}" aria-pressed="${[0, 2, 4].includes(i)}">${w}</button>`).join("")}</div>
<div class="ck-row"><button class="ck-link" type="button" data-ck-work>工作日</button><button class="ck-link" type="button" data-ck-every>每天</button><button type="button" class="ck-link" data-ck-clear>清空</button></div>
<small class="ck-next"></small>`,
    },
    {
      id: "ck-quiet",
      title: "跨日免打扰",
      keywords: "时间区间 时钟 跨午夜 夜间 起止时间 静音 时段 quiet hours",
      icon: "Moon",
      render: () => `
<div class="ck-quiet">
<div class="ck-clock" aria-hidden="true">
  <svg viewBox="0 0 104 104" fill="none">
  <circle cx="52" cy="52" r="44" stroke="var(--line)" stroke-width="7"/>
  <circle cx="52" cy="52" r="44" pathLength="96" transform="rotate(-90 52 52)" stroke="currentColor" stroke-width="7" stroke-linecap="round" class="ck-arc"/>
  ${seq(24, (i) => `<path d="M52 16v${i % 6 ? 2 : 4}" stroke="var(--muted)" transform="rotate(${i * 15} 52 52)"/>`)}
  <circle r="4" fill="var(--surface)" stroke-width="2" stroke="currentColor" class="ck-hand"/>
  <circle r="4" fill="currentColor" stroke-width="2" stroke="var(--surface)" class="ck-hand"/>
  </svg>${icon("Moon", 27)}
</div>
<div class="ck-hours">${["开始", "结束"].map((s, i) => `<label><small>${s}</small><select aria-label="免打扰${s}时间">${seq(96, (n) => `<option value="${n}" ${n === [88, 28][i] ? "selected" : ""}>${quarter(n)}</option>`)}</select></label>`).join("")}</div>
</div>
<div class="ck-row"><small>北京时间</small><b role="status"></b></div>`,
    },
    {
      id: "ck-tags",
      title: "搜索多选",
      keywords: "标签 输入筛选 删除 多选框 多选下拉 chip token search",
      icon: "ListFilter",
      render: () => `
<div class="ck-row"><small>客户标签</small><small role="status"></small></div>
<div class="ck-query">${icon("Search", 16)}<input type="search" aria-label="搜索标签" autocomplete="off" placeholder="查找标签"></div>
<div class="ck-options" role="group" aria-label="客户标签选项">${tags.map((t, i) => `<button type="button" aria-pressed="${Array.isArray(props.value) ? props.value.includes(t.id) : !props.options && i < 2}">${esc(t.label)}</button>`).join("")}<small hidden>未找到标签</small></div>`,
    },
    {
      id: "ck-team",
      title: "组织树多选",
      keywords: "成员 部门 树形 勾选 全选 半选 部分选择 勾选 checkbox tree",
      icon: "Users",
      render: () => `
<div class="ck-row ck-parent"><label><input type="checkbox">${esc(props.label || "客户成功组")}</label><button class="ck-link" type="button" aria-controls="ck-members" aria-label="展开或收起成员" aria-expanded="true"><span></span>${icon("ChevronDown", 14)}</button></div>
<div id="ck-members">${members.map((member,i) => `<label><input type="checkbox" ${(Array.isArray(props.value) ? props.value.includes(member.id) : !props.members && i !== 1) ? "checked" : ""}><span>${esc(member.label)}</span><small>${esc(member.note ?? "")}</small></label>`).join("")}</div>
<div class="ck-row"><small role="status"></small><button type="button" class="ck-link" data-ck-restore>恢复上次</button></div>`,
    },
    {
      id: "ck-area",
      title: "地址级联",
      keywords: "地域 地区 省市区 所属区域 级联选择器 多级联动 cascader",
      icon: "MapPin",
      render: () => `
<div class="ck-path">${["省份", "城市", "区县"].map((name) => `<label><span>${name}</span><select aria-label="选择${name}"></select></label>`).join("")}</div>
<small role="status"></small>`,
    },
    {
      id: "ck-book",
      title: "预约时段",
      keywords: "时间段 排班 冲突 禁用 已占用 预约面试 会议室 schedule",
      icon: "CalendarCheck",
      render: () => `
<div class="ck-row"><small>会议室 · 30 分钟</small><small>已占用划线</small></div>
<div class="ck-three" role="group" aria-label="预约日期">${seq(3, (i) => `<button type="button" data-ck-date="${i}">12/0${i + 1}</button>`)}</div>
<div class="ck-slots" role="group" aria-label="会议开始时间">${bookingTimes.map((s) => `<button type="button">${s}</button>`).join("")}</div>
<small role="status"></small>`,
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
      q("#ck-period .ck-row small").textContent = props.label || (props.value || props.max || props.min ? "日期范围" : caption);
      if (props.label) cal.setAttribute("aria-label", props.label);
      const periodLabel = (a, b) => iso(a).slice(0,4) === iso(b).slice(0,4)
        ? `${dayText(a)} – ${dayText(b)}` : `${iso(a)} – ${iso(b)}`;
      function commit(a, b, notify = true) {
        from = a;
        to = b;
        const label = periodLabel(a, b);
        period.querySelector("b").textContent = label;
        period.setAttribute("aria-label", `自定义${props.label || "对账范围"}，${label}`);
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
      const referenceDay = dayOf(props.asOf) ?? dayOf("2026-11-30");
      if (Array.isArray(props.value)) week.forEach((b,i)=>pressed(b,props.value.includes(i+1)));
      const reportDays = () => emit("change",{value:week.flatMap((b,i)=>checked(b)?[i+1]:[])});
      function repeat() {
        const count = week.filter(checked).length;
        q("#ck-repeat [role=status]").textContent = count ? `每周 ${count} 次` : "已暂停";
        const offset = Array.from({ length: 7 }, (_, i) => i + 1).find((x) =>
          checked(week[(new Date(referenceDay * dayMs).getUTCDay() + x + 6) % 7]),
        );
        q(".ck-next").textContent = count
          ? `下次发送 ${dayText(referenceDay+offset)} · 09:00 北京时间`
          : "选择发送日后恢复周报";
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
          week.forEach((b, i) => pressed(b, i < [5, 7, 0][k]));
          repeat();
          reportDays();
        };
      });
      repeat();
    }

    if (q("#ck-quiet")) {
      const clocks = all(".ck-hours select");
      function quiet() {
        const [a, b] = clocks.map((el) => Number(el.value)),
          len = (b - a + 96) % 96;
        const arc = q(".ck-arc");
        arc.style.strokeDasharray = `${len} ${96 - len}`;
        arc.style.strokeDashoffset = String(-a);
        arc.style.visibility = len ? "visible" : "hidden";
        all(".ck-hand").forEach((hand, i) => {
          const angle = ((i ? b : a) * Math.PI) / 48;
          hand.setAttribute("cx", 52 + 44 * Math.sin(angle));
          hand.setAttribute("cy", 52 - 44 * Math.cos(angle));
        });
        q("#ck-quiet [role=status]").textContent = len
          ? `${a > b ? "跨日" : "当日"} · ${Math.floor(len / 4)} 小时${len % 4 ? " " + (len % 4) * 15 + " 分" : ""}`
          : "同一时刻，已关闭";
      }
      clocks.forEach((sel,i) => {
        const v = props.value?.[i];
        if (typeof v === "string" && /^([01]\d|2[0-3]):(00|15|30|45)$/.test(v))
          sel.value = String(parseInt(v,10)*4 + Number(v.slice(3))/15);
        sel.onchange = () => {
          quiet();
          emit("change",{value:clocks.map(el=>quarter(Number(el.value)))});
        };
      });
      quiet();
    }

    if (q("#ck-tags")) {
      const search = q(".ck-query input"),
        chips = all(".ck-options button");
      const limit = Number.isSafeInteger(props.max) && props.max >= 0 ? props.max : Infinity;
      if (props.label) {
        q("#ck-tags .ck-row small").textContent = props.label;
        q(".ck-options").setAttribute("aria-label", props.label);
        search.setAttribute("aria-label", "搜索" + props.label);
      }
      if (props.placeholder) search.placeholder = props.placeholder;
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
      parent.disabled = !leaves.length;
      function summarize(notify = true) {
        current = bits();
        const n = current.filter(Boolean).length;
        parent.indeterminate = n > 0 && n < leaves.length;
        parent.checked = n > 0 && n === leaves.length;
        expand.querySelector("span").textContent = `${n} / ${leaves.length}`;
        restore.disabled = !snapshot;
        q("#ck-team [role=status]").textContent = !n ? "未选成员" : parent.checked ? "已全选" : `已选 ${n} 人`;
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
      const location = all(".ck-path select");
      function address(start) {
        let cursor = areas;
        location.forEach((el, i) => {
          if (i >= start) {
            const options = Array.isArray(cursor) ? cursor : Object.keys(cursor || {});
            el.replaceChildren(
              ...[new Option("请选择", ""), ...options.map((name) => new Option(name, name))],
            );
            el.disabled = !options.length;
            if (start === 0 && Array.isArray(props.value)) {
              el.value = props.value[i] ?? "";
              if (el.selectedIndex < 0) el.selectedIndex = 0;
            } else el.selectedIndex = start === 0 && options.length ? 1 : 0;
          }
          cursor = cursor?.[el.value];
        });
        const path = location.map((el) => el.value).filter(Boolean);
        q("#ck-area [role=status]").textContent = path.length ? path.join(" · ") : "请选择省份";
        if (start) emit("change",{value:path});
      }
      location.forEach((sel, i) => (sel.onchange = () => address(i + 1)));
      address(0);
    }

    if (q("#ck-book")) {
      const dates = all("[data-ck-date]"),
        slots = all(".ck-slots button"),
        busy = Array.isArray(props.busy) ? props.busy : [
          [1, 3],
          [0, 2, 5],
          [4, 5],
        ];
      const first = dayOf(props.asOf) ?? dayOf("2026-12-01");
      if (props.label) q("#ck-book .ck-row small").textContent = props.label;
      dates.forEach((b, i) => { b.textContent = dayText(first + i); });
      let date = dates.findIndex((_, i) => iso(first + i) === props.value?.[0]);
      if (date < 0) date = 0;
      let slot = props.value ? bookingTimes.indexOf(props.value[1]) : props.busy ? null : 2;
      if (slot < 0 || busy[date]?.includes(slot)) slot = null;
      function reserve(notify = true) {
        dates.forEach((b, i) => pressed(b, i === date));
        slots.forEach((b, i) => {
          const taken = !!busy[date]?.includes(i);
          b.disabled = taken;
          b.setAttribute("aria-label", bookingTimes[i] + (taken ? " 已占用" : ""));
          pressed(b, i === slot);
        });
        q("#ck-book [role=status]").textContent =
          slot === null
            ? "请选择空闲时段"
            : `${dayText(first + date).split("/").map(Number).join(" 月 ")} 日 · ${bookingTimes[slot]} – ${bookingTimes[slot + 1] || "12:00"}`;
        if (notify) emit("change", { value: [iso(first + date), bookingTimes[slot] ?? null] });
      }
      dates.forEach(
        (b, i) =>
          (b.onclick = () => {
            if (i !== date) {
              date = i;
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
