// Session actions and historical examples are deliberately kept separate.
const AdminActivity = (() => {
  const kinds = { all: "全部记录", change: "业务变更", view: "浏览", export: "导出" };
  const origins = { all: "全部来源", session: "本次会话", example: "示例历史" };
  const glyphs = { view: "eye", change: "note-pencil", export: "download-simple" };
  const stamp = new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  function examples({ key, params, job }, pages) {
    const data = {
      production: [
        ["alerts", "确认报警", "A-03 · 锁付机械臂 · 电机温度过高"],
        ["monitor", "查看产线监控", "总装一线 · 白班", "view"],
        ["devices", "查看设备台账", "A-02 · 伺服压装机", "view"],
        ["alerts", "完成报警处理", "A-04 · 视觉检测仪 · 已复核"],
        ["devices", "查看设备台账", "A-05 · 自动封箱机", "view"],
        ["alerts", "确认报警", "A-04 · 视觉检测仪 · 检测超时"],
        ["monitor", "查看设备详情", "A-01 · 振动上料机", "view"],
        ["alerts", "完成报警处理", "A-03 · 锁付机械臂 · 已复核"],
        ["devices", "查看设备台账", "A-03 · 锁付机械臂", "view"],
        ["log", "导出操作记录", "14 条 · 业务变更", "export"],
        ["monitor", "查看产线监控", "总装一线 · 晚班", "view"],
      ],
      commerce: [
        ["fulfillment", "标记发货", "#S31267 · 快递配送"],
        ["orders", "查看订单详情", "#S31260 · 已付款", "view"],
        ["products", "查看商品表现", "Mono Air · 近 7 天", "view"],
        ["orders", "导出订单", "26 单 · 待发货", "export"],
        ["fulfillment", "标记发货", "#S31257 · 快递配送"],
        ["overview", "查看店铺概览", "SONO 音频 · 近 30 天", "view"],
        ["orders", "查看订单详情", "#S31257 · 待发货", "view"],
        ["fulfillment", "确认完成", "#S31174 · 已收货"],
        ["orders", "查看订单详情", "#S31174 · 已发货", "view"],
        ["fulfillment", "标记发货", "#S31235 · 快递配送"],
        ["orders", "导出订单", "72 单 · 已发货", "export"],
      ],
      hiring: [
        ["candidates", "推进招聘阶段", "林知夏 · 产品设计师 · 面试"],
        ["jobs", "调整招聘名额", "前端工程师 · 3 人"],
        ["candidates", "查看候选人", "赵一然 · 品牌设计师", "view"],
        ["overview", "导出招聘记录", "团队招聘记录 · 近 30 天", "export"],
        ["schedule", "安排面试", "张清 · 产品经理 · 14:30"],
        ["jobs", "查看招聘岗位", "用户研究员", "view"],
        ["candidates", "添加候选人", "苏杭 · 产品设计师"],
        ["overview", "查看招聘总览", "招聘团队 · 近 7 天", "view"],
        ["candidates", "查看候选人", "周远 · 用户研究员", "view"],
        ["jobs", "调整招聘名额", "产品经理 · 2 人"],
        ["candidates", "添加候选人", "蔡思齐 · 前端工程师"],
      ],
      studio: [
        ["projects", "保存项目草稿", "拂晓，渔港的第一班船 · V3.0"],
        ["music", "试听背景音乐", "潮汐之间", "view"],
        ["timeline", "自动保存草稿", "在群山之间寻找夏天 · 字幕"],
        ["projects", "查看项目列表", "解说工作组 · 进行中", "view"],
        ["projects", "保存项目草稿", "一杯咖啡的价格 · V1.2"],
        ["timeline", "查看项目时间轴", "夜幕下的城市经济", "view"],
        ["projects", "查看项目详情", "云端来信", "view"],
        ["log", "导出操作记录", "18 条 · 本次会话", "export"],
        ["projects", "保存项目草稿", "在群山之间寻找夏天 · V2.1"],
        ["projects", "查看项目详情", "拂晓，渔港的第一班船", "view"],
        ["timeline", "自动保存草稿", "夜幕下的城市经济 · 字幕"],
      ],
    }[key];
    const people = ["陆宁", "许洋", "沈禾", "宋南"];
    const list = [];
    const now = Date.now();
    for (let day = 0; day < 3; day++) {
      data.forEach(([page, label, detail, kind = "change"], i) => {
        if (!pages.has(page) || (page === "schedule" && params.get("schedule") === "view")) return;
        const at =
          now -
          (day * 1440 + [12, 26, 47, 65, 96, 154, 233, 289, 315, 368, 502][i] + day * (i + 3)) *
            60000;
        if (key === "commerce" && detail.startsWith("#S"))
          detail = detail.replace(/\d+/, (n) => Number(n) - day * 23);
        list.push({
          page,
          label,
          detail,
          kind,
          role: job,
          actor: people[(i + day) % people.length],
          id: "H-" + (6832 - day * data.length - i),
          at,
          origin: "example",
        });
      });
    }
    return list;
  }

  function mount(host, ctx, log) {
    const { icon, esc, readOnly } = ctx;
    const pages = new Map(
      [
        ...ctx.pages,
        { id: "access", label: "角色与权限", icon: "identification-card" },
        { id: "log", label: "操作记录", icon: "clock" },
      ].map((p) => [p.id, p]),
    );
    const history = examples(ctx, pages);
    const one = (s) => host.querySelector(s);
    const all = (s) => host.querySelectorAll(s);
    const options = (items) =>
      Array.from(
        items,
        ([value, label]) => `<option value="${esc(value)}">${esc(label)}</option>`,
      ).join("");
    const people = new Set([ctx.user, ...history.map((r) => r.actor)]);
    host.className = "aw-panel al-panel";
    host.innerHTML = `<div class="al-top">
      <div role="group" aria-label="操作类型" class="al-kinds">${Object.entries(kinds)
        .map(([key, name]) => `<button data-al-type="${key}">${name}<span></span></button>`)
        .join("")}</div>
      ${readOnly ? "" : `<button class="aw-btn aw-solid" data-al-download>${icon("download-simple", 16, "bold")}导出 CSV</button>`}
    </div>
    <div class="al-filters">
      <label class="aw-field">${icon("magnifying-glass", 17)}<input type="search" data-al-query aria-label="搜索记录" placeholder="搜索操作、对象、编号或日期"></label>
      <select data-al-page aria-label="所属模块"><option value="">全部模块</option>${options([...pages].map(([k, p]) => [k, p.label]))}</select>
      <select data-al-actor aria-label="操作人"><option value="">全部操作人</option>${options([...people].map((p) => [p, p]))}</select>
      <div class="aw-tabs" role="group" aria-label="记录来源">${Object.entries(origins)
        .map(([k, name]) => `<button data-al-source="${k}">${name}</button>`)
        .join("")}</div>
    </div>
    <div class="al-status" hidden></div>
    <table aria-label="操作记录" class="al-table"><thead><tr>
      <th scope="col">操作事件</th><th scope="col">所属模块</th><th scope="col">操作人</th>
      <th scope="col" class="al-by-time"><button data-al-sort>操作时间 ${icon("caret-down", 14)}</button></th>
      <th scope="col">来源</th><th scope="col" aria-label="详情"></th></tr></thead><tbody></tbody></table>
    <div class="al-none" hidden>${icon("funnel", 25)}<strong>没有符合条件的记录</strong><button class="aw-btn" data-al-clear>清除筛选</button></div>
    <footer class="al-foot">
      <span aria-live="polite" data-al-count></span>
      <select data-al-size aria-label="每页条数">${options([10, 20, 50].map((n) => [n, n + " 条 / 页"]))}</select>
      <div class="al-pager"><button class="aw-btn" data-al-prev aria-label="上一页">${icon("caret-left", 16)}</button>
        <span data-al-current></span><button class="aw-btn" data-al-next aria-label="下一页">${icon("caret-right", 16)}</button></div>
    </footer>
    <p class="al-note">${icon("info", 15)}<span>示例历史仅供演示，本次会话最多保留 100 条记录，刷新后清空。</span></p>`;
    let kind = "all",
      source = "all",
      number = 1,
      ascending = false,
      expanded = "",
      filtered = [];
    const search = one("[data-al-query]"),
      moduleField = one("[data-al-page]"),
      actor = one("[data-al-actor]"),
      size = one("[data-al-size]");
    function row(r) {
      const p = pages.get(r.page);
      const open = expanded === r.id;
      const date = stamp.format(r.at);
      const subject = esc(r.detail ?? "");
      return `<tr class="aw-activity" data-al-id="${r.id}" data-al-origin="${r.origin}" data-al-kind="${r.kind}" data-open="${open}">
        <th scope="row"><button data-al-expand="${r.id}" aria-expanded="${open}" aria-label="${open ? "收起" : "展开"}${esc(r.label)} · ${subject}">
          <i title="${kinds[r.kind]}">${icon(glyphs[r.kind], 18)}</i>
          <span><b>${esc(r.label)}</b><small title="${subject}">${subject}</small></span></button></th>
        <td class="al-module"><span>${icon(p.icon, 16)}${esc(p.label)}</span></td>
        <td class="al-person"><span><i class="aw-avatar" aria-hidden="true" data-tone="${r.actor.charCodeAt(0) % 4}">${esc(r.actor[0])}</i>${esc(r.actor)}</span></td>
        <td class="al-time"><time datetime="${new Date(r.at).toISOString()}">${date.slice(0, 10)} <span>${date.slice(11)}</span></time></td>
        <td class="al-origin"><span>${origins[r.origin]}</span></td>
        <td class="al-arrow">${icon("caret-right", 16)}</td>
      </tr>${
        open
          ? `<tr class="al-more"><td colspan="6"><div>
        <dl><div><dt>记录编号</dt><dd>${r.id}</dd></div><div><dt>操作身份</dt><dd>${esc(r.actor)} · ${esc(r.role)}</dd></div>
          <div><dt>${kinds[r.kind]} · ${esc(r.label)}</dt><dd>${subject}</dd></div></dl>
        ${r.page === "log" ? "" : `<button class="aw-btn" data-al-go="${r.page}">进入${esc(p.label)} ${icon("arrow-up-right", 15)}</button>`}
      </div></td></tr>`
          : ""
      }`;
    }
    function refresh() {
      const hide = document.documentElement.hasAttribute("data-private");
      const q = search.value.trim().toLowerCase();
      const matches = [...log, ...history].filter((r) => {
        if (hide && r.kind === "view") return false;
        if (
          (source !== "all" && source !== r.origin) ||
          (actor.value && actor.value !== r.actor) ||
          (moduleField.value && moduleField.value !== r.page)
        )
          return false;
        return [r.id, r.detail, r.label, r.actor, pages.get(r.page).label, stamp.format(r.at)]
          .join(" ")
          .toLowerCase()
          .includes(q);
      });
      for (const b of all("[data-al-source]"))
        b.setAttribute("aria-pressed", source === b.dataset.alSource);
      for (const b of all("[data-al-type]")) {
        const k = b.dataset.alType;
        b.setAttribute("aria-pressed", kind === k);
        b.querySelector("span").textContent =
          k === "all" ? matches.length : matches.filter((r) => r.kind === k).length;
      }
      filtered = matches.filter((r) => kind === "all" || kind === r.kind);
      if (ascending) filtered.reverse();
      const count = filtered.length,
        limit = Number(size.value);
      const total = Math.max(1, Math.ceil(count / limit));
      number = Math.min(total, Math.max(number, 1));
      const start = (number - 1) * limit;
      one(".al-by-time").setAttribute("aria-sort", ascending ? "ascending" : "descending");
      one("tbody").innerHTML = filtered
        .slice(start, start + limit)
        .map(row)
        .join("");
      one(".al-none").hidden = !!count;
      one("[data-al-current]").textContent = number + " / " + total;
      one("[data-al-count]").textContent = count
        ? `第 ${start + 1}–${Math.min(start + limit, count)} 条，共 ${count} 条`
        : "共 0 条";
      one("[data-al-prev]").disabled = number === 1;
      one("[data-al-next]").disabled = number === total;
      if (!readOnly) one("[data-al-download]").disabled = !count;
      const status = one(".al-status");
      const narrowed = q || moduleField.value || actor.value || kind !== "all" || source !== "all";
      status.hidden = !hide && !narrowed;
      status.innerHTML =
        (hide ? icon("eye-slash", 16) + "已隐藏浏览记录" : "") +
        (narrowed && count ? " <button data-al-clear>清除筛选</button>" : "");
    }
    function download() {
      const cell = (value) => {
        const raw = String(value ?? "");
        return '"' + (/^\s*[=+@-]/.test(raw) ? "'" : "") + raw.replaceAll('"', '""') + '"';
      };
      const rows = [
        ["编号", "时间", "来源", "操作人", "角色", "模块", "类别", "事件", "摘要"],
        ...filtered.map((r) => [
          r.id,
          stamp.format(r.at),
          origins[r.origin],
          r.actor,
          r.role,
          pages.get(r.page).label,
          kinds[r.kind],
          r.label,
          r.detail,
        ]),
      ];
      const url = URL.createObjectURL(
        new Blob(["\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], {
          type: "text/csv;charset=utf-8",
        }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = ctx.org + "-操作记录.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      Admin.record(
        "导出操作记录",
        `${filtered.length} 条 · ${origins[source]} · ${kinds[kind]}`,
        "export",
      );
    }
    function resetPage() {
      number = 1;
      expanded = "";
      refresh();
    }
    search.oninput = resetPage;
    moduleField.onchange = actor.onchange = size.onchange = resetPage;
    host.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      const tr = e.target.closest(".aw-activity");
      if (tr) {
        if (!b && window.getSelection()?.toString()) return;
        const id = tr.dataset.alId;
        expanded = expanded === id ? "" : id;
        refresh();
        one(`[data-al-expand="${id}"]`).focus({ preventScroll: true });
        return;
      }
      if (!b) return;
      const d = b.dataset;
      if (d.alGo) return ctx.go(d.alGo);
      if ("alDownload" in d && !readOnly) {
        download();
        refresh();
        return;
      }
      if ("alPrev" in d || "alNext" in d) {
        number += "alPrev" in d ? -1 : 1;
        expanded = "";
        refresh();
        one("[data-al-expand]")?.focus({ preventScroll: true });
        host.scrollIntoView({ block: "start" });
        return;
      }
      if (d.alType) kind = d.alType;
      else if (d.alSource) source = d.alSource;
      else if ("alClear" in d) {
        search.value = actor.value = moduleField.value = "";
        kind = source = "all";
        search.focus();
      } else if ("alSort" in d) ascending = !ascending;
      else return;
      resetPage();
    });
    return { refresh };
  }
  return { mount };
})();
