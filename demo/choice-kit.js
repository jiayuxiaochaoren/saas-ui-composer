// Calendar and meeting samples follow Orbit's fixed business date, independent of browser time.
const orbitChoiceKit = (() => {
  const seq = (len, fn) => Array.from({ length: len }, (_, i) => fn(i)).join("");
  const pad = (n) => String(n).padStart(2, "0");
  const dayName = [..."一二三四五六日"];
  const bookingTimes = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"];
  const areas = {
    浙江省: { 杭州市: ["滨江区", "西湖区", "余杭区"], 宁波市: ["海曙区", "江北区"] },
    江苏省: { 苏州市: ["姑苏区", "吴中区"], 南京市: ["鼓楼区", "玄武区"] },
    广东省: { 深圳市: ["南山区", "福田区"], 广州市: ["天河区", "海珠区"] },
  };
  const tags = ["企业版", "续费", "高意向", "试用", "未跟进", "专业版"];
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
<div class="ck-three">${[7, 14, 30].map((n) => `<button type="button" data-ck-last="${n}">近 ${n} 天</button>`).join("")}</div>
<dialog class="ck-dialog" aria-label="对账日期范围">
 <div class="ck-row"><b>2026 年 11 月</b><button class="plain" type="button" data-ck-cancel aria-label="取消日期选择">${icon("X", 17)}</button></div>
 <div class="ck-grid">${dayName.map((w) => `<small>${w}</small>`).join("")}${seq(6, () => "<span></span>")}${seq(30, (i) => `<button type="button" data-ck-day="${i + 1}" aria-label="11 月 ${i + 1} 日">${i + 1}</button>`)}</div>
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
<div class="ck-options" role="group" aria-label="客户标签选项">${tags.map((t, i) => `<button type="button" aria-pressed="${i < 2}">${t}</button>`).join("")}<small hidden>未找到标签</small></div>`,
    },
    {
      id: "ck-team",
      title: "组织树多选",
      keywords: "成员 部门 树形 勾选 全选 半选 部分选择 勾选 checkbox tree",
      icon: "Users",
      render: () => `
<div class="ck-row ck-parent"><label><input type="checkbox">客户成功组</label><button class="ck-link" type="button" aria-controls="ck-members" aria-label="展开或收起成员" aria-expanded="true"><span></span>${icon("ChevronDown", 14)}</button></div>
<div id="ck-members">${["秦舟", "陈越", "罗琳"].map((name, i) => `<label><input type="checkbox" ${i === 1 ? "" : "checked"}><span>${name}</span><small>${["杭州", "苏州", "深圳"][i]}</small></label>`).join("")}</div>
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

    // A draft calendar never replaces the saved range on Escape.
    const period = q(".ck-period-open"),
      cal = q(".ck-dialog"),
      days = all("[data-ck-day]"),
      ok = q("[data-ck-confirm]");
    let from, to, anchor, finish;
    const periodLabel = (a, b) => `11/${pad(a)} – 11/${pad(b)}`;
    function commit(a, b) {
      from = a;
      to = b;
      const label = periodLabel(a, b);
      period.querySelector("b").textContent = label;
      period.setAttribute("aria-label", `自定义对账范围，${label}`);
      q(".ck-length").textContent = `共 ${b - a + 1} 天`;
      all(".ck-stripe i").forEach((el, i) => el.classList.toggle("ck-on", i >= a - 1 && i < b));
      all("[data-ck-last]").forEach((btn) =>
        pressed(btn, b === 30 && 31 - a === +btn.dataset.ckLast),
      );
    }
    function draft() {
      const last = finish ?? anchor;
      const lo = Math.min(anchor, last),
        hi = Math.max(anchor, last);
      days.forEach((btn, i) => {
        pressed(btn, i + 1 === anchor || i + 1 === last);
        btn.classList.toggle("ck-inner", i + 1 > lo && i + 1 < hi);
      });
      ok.disabled = !finish;
      cal.querySelector('[role="status"]').textContent = finish
        ? periodLabel(lo, hi)
        : `11/${pad(anchor)} · 再选一天`;
    }
    all("[data-ck-last]").forEach(
      (b) => (b.onclick = () => commit(31 - Number(b.dataset.ckLast), 30)),
    );
    period.onclick = () => {
      anchor = from;
      finish = to;
      draft();
      cal.showModal();
      days[from - 1].focus();
    };
    q("[data-ck-cancel]").onclick = () => cal.close();
    cal.onclose = () => period.focus({ preventScroll: true });
    days.forEach((b, i) => {
      b.onclick = () => {
        if (finish) {
          anchor = i + 1;
          finish = null;
        } else finish = i + 1;
        draft();
      };
      b.onkeydown = (e) => {
        const delta = { ArrowDown: 7, ArrowUp: -7, ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (delta) {
          e.preventDefault();
          days[i + delta]?.focus();
        }
      };
    });
    ok.onclick = () => {
      commit(Math.min(anchor, finish), Math.max(anchor, finish));
      cal.close();
    };
    commit(17, 30);

    const week = all(".ck-week button");
    function repeat() {
      const count = week.filter(checked).length;
      q("#ck-repeat [role=status]").textContent = count ? `每周 ${count} 次` : "已暂停";
      const offset = Array.from({ length: 7 }, (_, i) => i + 1).find((x) =>
        checked(week[(new Date(asOf).getUTCDay() + x + 6) % 7]),
      );
      q(".ck-next").textContent = count
        ? `下次发送 ${dayKey(offset).slice(5).replace("-", "/")} · 09:00 北京时间`
        : "选择发送日后恢复周报";
    }
    week.forEach(
      (b) =>
        (b.onclick = () => {
          pressed(b, !checked(b));
          repeat();
        }),
    );
    ["work", "every", "clear"].forEach((key, k) => {
      q(`[data-ck-${key}]`).onclick = () => {
        week.forEach((b, i) => pressed(b, i < [5, 7, 0][k]));
        repeat();
      };
    });
    repeat();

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
    clocks.forEach((sel) => (sel.onchange = quiet));
    quiet();

    const search = q(".ck-query input"),
      chips = all(".ck-options button");
    function filter() {
      const term = search.value.trim();
      chips.forEach((b, i) => (b.hidden = !!term && !tags[i].includes(term)));
      q(".ck-options small").hidden = chips.some((b) => !b.hidden);
      const count = chips.filter(checked).length;
      q("#ck-tags [role=status]").textContent = `已选 ${count} 项`;
    }
    chips.forEach(
      (b) =>
        (b.onclick = () => {
          pressed(b, !checked(b));
          filter();
        }),
    );
    search.oninput = filter;
    search.onkeydown = (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      const visible = chips.filter((b) => !b.hidden);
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

    const parent = q(".ck-parent input"),
      expand = q(".ck-parent button"),
      leaves = all("#ck-members input"),
      restore = q("[data-ck-restore]");
    const bits = () => leaves.map((c) => c.checked);
    let snapshot = null,
      current = bits();
    function summarize() {
      current = bits();
      const n = current.filter(Boolean).length;
      parent.indeterminate = n > 0 && n < leaves.length;
      parent.checked = n === leaves.length;
      expand.querySelector("span").textContent = `${n} / ${leaves.length}`;
      restore.disabled = !snapshot;
      q("#ck-team [role=status]").textContent = ["未选成员", "已选 1 人", "已选 2 人", "已全选"][n];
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
    summarize();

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
          el.selectedIndex = start === 0 ? 1 : 0;
        }
        cursor = cursor?.[el.value];
      });
      const path = location.map((el) => el.value).filter(Boolean);
      q("#ck-area [role=status]").textContent = path.length ? path.join(" · ") : "请选择省份";
    }
    location.forEach((sel, i) => (sel.onchange = () => address(i + 1)));
    address(0);

    const dates = all("[data-ck-date]"),
      slots = all(".ck-slots button"),
      busy = [
        [1, 3],
        [0, 2, 5],
        [4, 5],
      ];
    let date = 0,
      slot = 2;
    function reserve() {
      dates.forEach((b, i) => pressed(b, i === date));
      slots.forEach((b, i) => {
        const taken = busy[date].includes(i);
        b.disabled = taken;
        b.setAttribute("aria-label", bookingTimes[i] + (taken ? " 已占用" : ""));
        pressed(b, i === slot);
      });
      q("#ck-book [role=status]").textContent =
        slot === null
          ? "请选择空闲时段"
          : `12 月 ${date + 1} 日 · ${bookingTimes[slot]} – ${bookingTimes[slot + 1] || "12:00"}`;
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
    reserve();

    const billing = q(".ck-billing input"),
      offers = all(".ck-offers input");
    function price() {
      const annual = billing.checked;
      const picked = offers.findIndex((el) => el.checked);
      q(".ck-offers").style.setProperty("--ck-picked", picked);
      const rates = offers.map((el) => (Number(el.value) * (annual ? 8 : 10)) / 10);
      all(".ck-offers b").forEach((b, i) => (b.textContent = "¥" + rates[i]));
      q(".ck-term").textContent = annual ? "5 人全年合计" : "5 人每月合计";
      q("#ck-price strong").textContent =
        "¥" + (rates[picked] * 5 * (annual ? 12 : 1)).toLocaleString("zh-CN");
    }
    [billing, ...offers].forEach((el) => (el.onchange = price));
    price();
  }
  return { items, bind };
})();
