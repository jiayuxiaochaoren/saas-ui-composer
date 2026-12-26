// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* One queue, one selection model. Collapse rows by the remaining workspace width. */\n#jump-batch {\n  container: batch / inline-size;\n}\n#catalog .bx-panel {\n  --bx-pad: clamp(15px, 1.55cqw, 25px);\n  padding: 0;\n  font-variant-numeric: tabular-nums;\n}\n.bx-tools,\n.bx-bottom,\n.bx-history,\n.bx-summary,\n.bx-tools h3,\n#bx-options label,\n.bx-state span {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n.bx-tools,\n.bx-bottom {\n  flex-wrap: wrap;\n  padding: 16px var(--bx-pad);\n}\n.bx-tools h3 {\n  margin-right: 8px;\n}\n.bx-filter button span {\n  font-size: 12px;\n  color: var(--muted);\n}\n.bx-filter [aria-pressed=\"true\"] span {\n  color: var(--accent);\n}\n.bx-tools .find {\n  margin-left: auto;\n  width: clamp(190px, 22cqw, 355px);\n}\n.bx-tools .find input {\n  background: none;\n  box-shadow: none;\n}\n.bx-panel .bx-tools button#bx-columns {\n  gap: 7px;\n  padding-inline: 11px;\n}\n#bx-options {\n  margin: 0;\n  position: fixed;\n  inset: auto;\n  color: var(--ink);\n  background: var(--surface);\n  border: 1px solid var(--line);\n  border-radius: 12px;\n  box-shadow:\n    0 6px 28px var(--kit-shade),\n    0 1px 5px var(--kit-shade-soft);\n  width: 190px;\n  max-height: calc(100dvh - 16px);\n  padding: 7px;\n}\n#bx-options label,\n#bx-options button {\n  padding: 8px 12px;\n  min-height: 38px;\n  width: 100%;\n  cursor: pointer;\n  font-size: 13px;\n  border-radius: 7px;\n}\n#bx-options label:hover,\n#bx-options label:focus-within {\n  background: var(--orbit-row-hover);\n}\n#bx-options button {\n  justify-content: start;\n  color: var(--accent);\n  margin-top: 5px;\n}\n.bx-panel input[type=\"checkbox\"] {\n  width: 16px;\n  height: 16px;\n  border-radius: 4px;\n  cursor: pointer;\n  margin: 0;\n  padding: 0;\n  box-shadow: none;\n  flex: none;\n}\n.bx-panel input[type=\"checkbox\"]:disabled {\n  cursor: not-allowed;\n  opacity: 0.65;\n}\n.bx-panel :is(td, th) {\n  display: table-cell;\n  text-align: left;\n  padding: 0 10px;\n  width: auto;\n  height: 54px;\n}\n.bx-panel th {\n  height: 39px;\n}\n.bx-panel .bx-check {\n  width: calc(32px + var(--bx-pad));\n  padding-inline: calc(var(--bx-pad) - 11px) 0;\n}\n.bx-check label {\n  display: grid;\n  place-items: center;\n  cursor: pointer;\n  min-height: 36px;\n  width: 38px;\n}\n.bx-check label:has(:disabled) {\n  cursor: not-allowed;\n}\n.bx-panel tbody tr {\n  cursor: default;\n}\n.bx-panel tr:focus-within {\n  background: var(--orbit-row-hover);\n}\n.bx-panel tr.bx-picked {\n  background: var(--tint);\n}\n.bx-panel td.bx-object {\n  padding-left: 0;\n}\n.bx-panel th:nth-child(2) {\n  padding-left: 6px;\n}\n.bx-object button.plain {\n  justify-content: start;\n  gap: 10px;\n  text-align: left;\n  color: var(--ink);\n  padding: 4px 7px;\n  line-height: 1.35;\n}\n#catalog .bx-object button.plain:hover {\n  color: var(--accent);\n  background: none;\n}\n.bx-object small {\n  display: block;\n  letter-spacing: 0.02em;\n  margin-top: 1px;\n}\n.bx-panel .bx-money {\n  text-align: right;\n}\n.bx-money button.plain {\n  margin-right: 0;\n  gap: 5px;\n  color: var(--muted);\n  font-weight: 500;\n  padding: 5px 7px;\n  min-height: 30px;\n}\n.bx-panel th.bx-money {\n  padding-right: 3px;\n}\n.bx-money[aria-sort=\"ascending\"] svg {\n  transform: rotate(180deg);\n}\n.bx-money:not([aria-sort=\"none\"]) button {\n  color: var(--accent);\n}\n.bx-panel .bx-state {\n  padding-left: clamp(30px, 5cqw, 120px);\n  padding-right: var(--bx-pad);\n}\n.bx-state span {\n  display: inline-flex;\n  gap: 5px;\n  white-space: nowrap;\n  font-size: 12px;\n  font-weight: 500;\n  padding: 4px 9px;\n  border-radius: 7px;\n  background: var(--orbit-warn-bg);\n  color: var(--warning-ink);\n}\n[data-bx-state=\"done\"] .bx-state span {\n  background: var(--orbit-good-bg);\n  color: var(--success-ink);\n}\n.bx-empty {\n  display: grid;\n  place-items: center;\n  gap: 10px;\n  padding: 25px 0;\n  color: var(--muted);\n  font-size: 13px;\n}\n.bx-bottom {\n  border-top: 1px solid var(--line);\n  padding-block: 13px;\n  gap: 8px;\n}\n.bx-summary {\n  flex-wrap: wrap;\n  color: var(--muted);\n  margin-right: auto;\n  font-size: 13px;\n  gap: 3px 14px;\n}\n.bx-summary b {\n  color: var(--accent);\n  font-weight: 550;\n}\n.bx-history {\n  background: var(--orbit-good-bg);\n  color: var(--success-ink);\n  gap: 7px;\n  font-size: 13px;\n  padding: 7px var(--bx-pad);\n  border-radius: 0 0 15px 15px;\n}\n.bx-history svg {\n  flex: none;\n}\n.bx-history button.plain {\n  margin-left: auto;\n  color: inherit;\n  padding-inline: 10px;\n}\n@container batch (max-width:855px) {\n  .bx-tools {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr) auto;\n  }\n  .bx-tools .find {\n    margin: 0;\n    max-width: none;\n    width: 100%;\n    grid-column: 1;\n    grid-row: 2;\n  }\n  .bx-filter {\n    grid-column: 2;\n    grid-row: 1;\n  }\n  .bx-tools #bx-columns {\n    justify-self: end;\n  }\n  .bx-panel .bx-state {\n    padding-left: 15px;\n  }\n}\n@container batch (max-width:725px) {\n  .bx-panel table,\n  .bx-panel thead,\n  .bx-panel tbody {\n    display: block;\n  }\n  .bx-panel tr {\n    display: grid;\n    align-items: center;\n    grid-template-columns: 38px minmax(0, 1fr) auto auto auto 90px;\n    padding: 9px var(--bx-pad) 9px calc(var(--bx-pad) - 11px);\n    border-bottom: 1px solid var(--line);\n  }\n  .bx-panel thead tr {\n    background: var(--soft);\n    padding-block: 0;\n    padding-right: calc(var(--bx-pad) - 7px);\n  }\n  #catalog .bx-panel tr :is(th, td) {\n    display: block;\n    width: auto;\n    padding: 0;\n    height: auto;\n    border: 0;\n    background: none;\n  }\n  #catalog .bx-panel tr th:is([data-bx-col], .bx-state) {\n    display: none;\n  }\n  .bx-panel tr .bx-check {\n    grid-column: 1;\n    grid-row: 1/3;\n  }\n  .bx-panel tr .bx-money {\n    grid-column: 6;\n    grid-row: 1;\n  }\n  .bx-panel tr .bx-state {\n    grid-column: 6;\n    grid-row: 2;\n    justify-self: end;\n  }\n  .bx-panel tr .bx-object {\n    grid-column: 2;\n    grid-row: 1/3;\n  }\n  .bx-panel tr th:nth-child(2) {\n    margin-left: 7px;\n  }\n  .bx-panel td.bx-money {\n    font-size: 14px;\n  }\n  .bx-panel .bx-object button.plain {\n    gap: 7px;\n  }\n  .bx-panel tr .bx-state span {\n    padding: 3px 6px;\n  }\n  .bx-panel tr td[data-bx-col] {\n    grid-row: 1/3;\n    font-size: 12px;\n    color: var(--muted);\n    margin-left: 10px;\n  }\n}\n@container batch (max-width:540px) {\n  .bx-tools {\n    gap: 10px 8px;\n  }\n  .bx-panel .bx-tools h3 {\n    margin-right: 0;\n  }\n  .bx-tools #bx-columns {\n    grid-column: 2;\n    grid-row: 1;\n  }\n  .bx-tools .find {\n    grid-column: 1/-1;\n  }\n  .bx-tools .bx-filter {\n    grid-column: 1/-1;\n    grid-row: 3;\n  }\n  .bx-filter button {\n    flex: 1;\n    gap: 4px;\n    padding-inline: 4px;\n    min-height: 34px;\n  }\n  .bx-panel tbody tr {\n    grid-template-columns: 38px auto auto auto minmax(0, 1fr) auto;\n  }\n  .bx-panel tbody tr .bx-object {\n    grid-column: 2/6;\n  }\n  .bx-panel tr td[data-bx-col] {\n    grid-row: 3;\n    margin: 4px 0 0 7px;\n  }\n  .bx-panel td[data-bx-col=\"plan\"] {\n    grid-column: 2;\n  }\n  .bx-panel td[data-bx-col=\"type\"] {\n    grid-column: 3;\n  }\n  .bx-panel td[data-bx-col=\"date\"] {\n    grid-column: 4;\n  }\n  .bx-panel .bx-summary:has(b) {\n    flex-basis: 100%;\n  }\n  .bx-panel .bx-bottom button.primary {\n    margin-left: auto;\n  }\n  .bx-panel .bx-bottom button.plain {\n    padding-inline: 6px;\n  }\n  .bx-history {\n    font-size: 12px;\n    gap: 4px;\n  }\n}\n@container batch (max-width:328px) {\n  .bx-panel .bx-object button .mark {\n    display: none;\n  }\n  .bx-panel .bx-state svg {\n    display: none;\n  }\n  .bx-panel .bx-tools .bx-filter button {\n    font-size: 12px;\n    padding-inline: 3px;\n  }\n  .bx-panel .bx-summary {\n    font-size: 12px;\n    gap: 7px;\n  }\n}";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;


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
    bindColumnMenu(get("#bx-columns"), menu);
    menu.onchange = syncColumns;
    get("[data-bx-reset]").onclick = () => {
      each("[data-bx-option]", (field) => (field.checked = true));
      syncColumns();
    };
    draw();
  }
  return { render, bind };
})();
  return orbitBatch;
}
