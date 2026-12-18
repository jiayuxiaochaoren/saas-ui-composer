// A local review queue. Receipt details use the actual ledger data and dialog.
// Only visible, pending receipts are eligible for a bulk change.
const orbitBatch = (() => {
  const glyph = Scene.icon;
  const optional = { plan: "订阅套餐", type: "回款类型", date: "入账日期" };
  const filters = { all: "全部", pending: "待复核", done: "已复核" };

  function render() {
    return `<section class="lib-panel bx-panel" aria-labelledby="bx-title">
      <div class="bx-tools">
        <h3 id="bx-title">回款复核</h3>
        <div class="segmented bx-filter" role="group" aria-label="按复核状态筛选">
          ${Object.entries(filters)
            .map(([key, name]) => `<button data-bx-filter="${key}">${name}<span></span></button>`)
            .join("")}
        </div>
        <label class="find">${glyph("magnifying-glass", 16)}
          <input type="search" aria-label="查询待复核与已复核回款" placeholder="搜索客户或单号" maxlength="48">
        </label>
        <button id="bx-columns" popovertarget="bx-options">${glyph("columns", 16)}显示列${glyph("caret-down", 14)}</button>
        <div id="bx-options" popover role="group" aria-label="回款复核显示列">
          ${Object.entries(optional)
            .map(
              ([k, v]) =>
                `<label><input data-bx-option="${k}" type="checkbox" checked>${v}</label>`,
            )
            .join("")}
          <button class="plain" data-bx-reset>${glyph("arrow-counter-clockwise", 15)}恢复默认列</button>
        </div>
      </div>
      <table aria-labelledby="bx-title">
        <thead><tr>
          <th class="bx-check" scope="col"><label><input id="bx-all" type="checkbox" aria-label="全选当前结果中的待复核回款"></label></th>
          <th scope="col">客户与单号</th>
          ${Object.entries(optional)
            .map(([k, v]) => `<th scope="col" data-bx-col="${k}">${v}</th>`)
            .join("")}
          <th scope="col" class="bx-money" aria-sort="none"><button class="plain" data-bx-sort>实收金额${glyph("arrows-down-up", 14)}</button></th>
          <th scope="col" class="bx-state">复核状态</th>
        </tr></thead><tbody></tbody>
      </table>
      <div class="bx-empty" hidden>${glyph("funnel", 21)}<span>没有符合条件的回款单</span><button data-bx-reset-filter>清空筛选</button></div>
      <div class="bx-bottom">
        <div class="bx-summary" aria-live="polite" aria-atomic="true"></div>
        <button class="plain link" data-bx-clear hidden>取消选择</button>
        <button class="primary" data-bx-apply disabled>${glyph("seal-check", 17)}标记已复核</button>
      </div>
      <div class="bx-history" hidden>
        ${glyph("check-circle", 17)}<span role="status"></span>
        <button data-bx-undo class="plain">${glyph("arrow-u-up-left", 15)}撤销</button>
      </div>
    </section>`;
  }

  function bind() {
    const panel = document.querySelector(".bx-panel");
    const get = (selector) => panel.querySelector(selector);
    const each = (selector, fn) => panel.querySelectorAll(selector).forEach(fn);
    const input = get('[type="search"]');
    const master = get("#bx-all");
    const apply = get("[data-bx-apply]");
    const undo = get("[data-bx-undo]");
    const menu = get("#bx-options");
    const sort = get("[data-bx-sort]");
    const batch = receipts.filter((r) => r.day >= -1);
    const reviewed = new Set(["RC-60498", "RC-60496"]);
    const selected = new Set();
    let last = [],
      visible = [],
      filter = "all",
      order = 0;

    function row(r) {
      const done = reviewed.has(r.id);
      const name = clients[r.client];
      return `<tr data-bx-state="${done ? "done" : "pending"}">
        <td class="bx-check"><label><input data-bx-id="${r.id}" type="checkbox"
          aria-label="${done ? "已复核" : "选择"} ${esc(name)} ${r.id}" ${done ? "disabled" : ""}></label></td>
        <td class="bx-object"><button data-receipt="${r.id}" class="plain" aria-label="查看${esc(name)}回款单 ${r.id}">
          ${mark(r.client)}<span>${esc(name)}<small>${r.id}</small></span>
        </button></td>
        <td data-bx-col="plan">${plans[r.plan].name}</td>
        <td data-bx-col="type">${r.type}</td>
        <td data-bx-col="date">${r.date}</td>
        <td class="bx-money">${currency(r.amount)}</td>
        <td class="bx-state"><span>${done ? glyph("check-circle", 15) : glyph("clock", 15)}${done ? filters.done : filters.pending}</span></td>
      </tr>`;
    }
    function syncColumns() {
      each("[data-bx-option]", (field) => {
        each(
          '[data-bx-col="' + field.dataset.bxOption + '"]',
          (cell) => (cell.hidden = !field.checked),
        );
      });
    }
    function syncSelection() {
      const eligible = visible.filter((r) => !reviewed.has(r.id));
      const picked = eligible.filter((r) => selected.has(r.id));
      each("[data-bx-id]", (box) => {
        box.checked = selected.has(box.dataset.bxId);
        box.closest("tr").classList.toggle("bx-picked", box.checked);
      });
      master.disabled = !eligible.length;
      master.checked = !!picked.length && picked.length === eligible.length;
      master.indeterminate = picked.length > 0 && !master.checked;
      apply.disabled = !picked.length;
      get("[data-bx-clear]").hidden = !picked.length;
      get(".bx-summary").innerHTML = picked.length
        ? `<b>已选 ${picked.length} 笔</b><span>合计 ${currency(sumAmounts(picked))}</span>`
        : `<span>共 ${visible.length} 笔</span><span>可选 ${eligible.length} 笔</span>`;
    }
    function draw() {
      const found = batch.filter((r) => matches(r, input.value));
      const groups = {
        all: found,
        pending: found.filter((r) => !reviewed.has(r.id)),
        done: found.filter((r) => reviewed.has(r.id)),
      };
      each("[data-bx-filter]", (b) => {
        const key = b.dataset.bxFilter;
        b.setAttribute("aria-pressed", String(key === filter));
        b.querySelector("span").textContent = groups[key].length;
      });
      visible = groups[filter];
      if (order) visible.sort((a, b) => order * (a.amount - b.amount));
      // A filter can narrow the selection. Widening it must never select more records.
      const eligible = new Set(visible.filter((r) => !reviewed.has(r.id)).map((r) => r.id));
      for (const id of selected) if (!eligible.has(id)) selected.delete(id);
      get("tbody").innerHTML = visible.map(row).join("");
      get(".bx-empty").hidden = !!visible.length;
      sort.disabled = visible.length < 2;
      sort
        .closest("th")
        .setAttribute(
          "aria-sort",
          order === 1 ? "ascending" : order === -1 ? "descending" : "none",
        );
      sort.innerHTML = "实收金额" + glyph(order ? "caret-down" : "arrows-down-up", 14);
      syncColumns();
      syncSelection();
    }
    input.oninput = draw;
    each(
      "[data-bx-filter]",
      (b) =>
        (b.onclick = () => {
          filter = b.dataset.bxFilter;
          draw();
        }),
    );
    get("[data-bx-reset-filter]").onclick = () => {
      filter = "all";
      input.value = "";
      draw();
      input.focus();
    };
    sort.onclick = () => {
      order = order === 0 ? -1 : order === -1 ? 1 : 0;
      draw();
    };
    function selectAll(value) {
      selected.clear();
      if (value) for (const r of visible) if (!reviewed.has(r.id)) selected.add(r.id);
      syncSelection();
    }
    master.onchange = () => selectAll(master.checked);
    get("[data-bx-clear]").onclick = () => {
      selectAll(false);
      master.focus();
    };
    get("tbody").onchange = (event) => {
      const box = event.target;
      if (!box.matches("[data-bx-id]")) return;
      if (box.checked) selected.add(box.dataset.bxId);
      else selected.delete(box.dataset.bxId);
      syncSelection();
    };
    apply.onclick = () => {
      last = visible.filter((r) => selected.has(r.id) && !reviewed.has(r.id));
      if (!last.length) return;
      for (const r of last) reviewed.add(r.id);
      draw();
      get(".bx-history").hidden = false;
      get(".bx-history span").textContent =
        `已复核 ${last.length} 笔，合计 ${currency(sumAmounts(last))}`;
      undo.focus();
    };
    undo.onclick = () => {
      for (const r of last) reviewed.delete(r.id);
      last = [];
      draw();
      get(".bx-history").hidden = true;
      get('[data-bx-filter][aria-pressed="true"]').focus();
    };

    // The native popover handles light dismissal, tab order and Escape.
    menu.ontoggle = () => {
      if (!menu.matches(":popover-open")) return;
      const trigger = get("#bx-columns").getBoundingClientRect();
      menu.style.left =
        Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, trigger.right - menu.offsetWidth)) +
        "px";
      menu.style.top =
        Math.max(8, Math.min(innerHeight - menu.offsetHeight - 8, trigger.bottom + 6)) + "px";
    };
    menu.onchange = syncColumns;
    get("[data-bx-reset]").onclick = () => {
      each("[data-bx-option]", (field) => (field.checked = true));
      syncColumns();
    };
    draw();
  }
  return { render, bind };
})();
