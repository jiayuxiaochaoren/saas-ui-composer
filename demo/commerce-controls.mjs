// Markup from SONO's controls, orders, table and receipt. The host owns query
// state, page boundaries, permissions, modal focus and notification lifetime.
export function control(id, p = {}, { esc, icon, button, render }) {
  const name = label => `aria-label="${esc(label)}" title="${esc(label)}"`;
  const disabled = flag => flag ? " disabled" : "";
  const primary = action => action?.action && action.label
    ? button(action.action, action.value ?? 0, esc(action.label), 'class="lime"' + disabled(p.disabled || action.disabled))
    : "";

  switch (id) {
    case "ui-search": {
      const { id = "query", label = "搜索", value = "", placeholder = p.label ? "搜索" + label : label } = p;
      return `<label>${icon("magnifying-glass", 17)}<input type="search" id="${esc(id)}" aria-label="${esc(label)}" placeholder="${esc(placeholder)}" value="${esc(value ?? "")}"${disabled(p.disabled)}></label>`;
    }

    case "ui-select": {
      const { id = "choice", label = "筛选", choices = [], all, value } = p;
      const options = choices.map((choice, i) => typeof choice === "object" && choice !== null
        ? choice : { value: i, label: choice });
      if (all != null) options.unshift({ value: -1, label: all });
      const items = options.map(option => {
        const selected = String(value) === String(option.value) ? " selected" : "";
        return `<option value="${esc(option.value)}"${selected}${disabled(option.disabled)}>${esc(option.label)}</option>`;
      }).join("");
      return `<select id="${esc(id)}" aria-label="${esc(label)}"${disabled(p.disabled || !options.length)}>${items}</select>`;
    }

    case "ui-segment": {
      const { action = "select", label, items = [], value } = p;
      const group = label ? ` role="group" aria-label="${esc(label)}"` : "";
      const buttons = items.map(item => {
        const pressed = String(value) === String(item.value);
        const symbol = item.icon && /^[a-z0-9-]+$/i.test(item.icon) ? icon(item.icon, 17) : "";
        const attrs = `aria-pressed="${pressed}"` + (symbol ? " " + name(item.label) : "") + disabled(p.disabled || item.disabled);
        return button(action, item.value, symbol || esc(item.label), attrs);
      }).join("");
      return `<div class="segment"${group}>${buttons}</div>`;
    }

    case "ui-filters": {
      const { search, select, chips = [], resetLabel = "重置" } = p;
      const field = (type, props) => props ? render(type, { ...props, disabled: p.disabled || props.disabled }) : "";
      const clear = chips.map(chip => button("clear", chip.value, esc(chip.label) + icon("x", 14),
        name(chip.ariaLabel ?? "移除" + chip.label + "筛选") + disabled(p.disabled || chip.disabled))).join("");
      const reset = resetLabel ? button("reset", 0, esc(resetLabel), disabled(p.disabled)) : "";
      return `<div class="order-filters">${field("ui-search", search)}${field("ui-select", select)}${clear}${reset}</div>`;
    }

    case "ui-status": {
      const tone = /^[012]$/.test(p.stage) ? " s" + p.stage : "";
      return `<span class="stage${tone}">${esc(p.label ?? "—")}</span>`;
    }

    case "ui-table": {
      const { rows = [], columns = [], rowKey = "id", label = "明细", empty = "暂无数据" } = p;
      if (!rows.length || !columns.length) {
        return `<div class="no-orders"><h2>${esc(empty)}</h2>${primary(p.emptyAction)}</div>`;
      }
      const css = cls => cls ? ` class="${esc(cls)}"` : "";
      const headers = columns.map(col => {
        const aria = col.ariaLabel ? ` aria-label="${esc(col.ariaLabel)}"` : "";
        return `<th${css(col.headerClass ?? col.className)}${aria}>${esc(col.label ?? "")}</th>`;
      }).join("");
      const entries = p.brief ? rows.slice(0, 6) : rows;
      const lines = entries.map((row, index) => {
        const key = typeof rowKey === "function" ? rowKey(row) : row[rowKey];
        const keyed = key != null && key !== "";
        const cells = columns.map(col => {
          // Only explicit *HTML callbacks can supply markup. Plain fields and
          // text formatters are always escaped, including the action column.
          let html;
          if (typeof col.renderHTML === "function") html = col.renderHTML(row, index, { esc, icon, render });
          else html = esc((typeof col.text === "function" ? col.text(row, index) : row[col.key]) ?? "—");
          if (keyed && col.action) html = button(col.action, key, html, disabled(p.disabled || col.disabled));
          return `<td${css(col.className)}>${html ?? ""}</td>`;
        }).join("");
        return `<tr${keyed ? ` data-id="${esc(key)}"` : ""}>${cells}</tr>`;
      }).join("");
      return `<table aria-label="${esc(label)}"><thead><tr>${headers}</tr></thead><tbody>${lines}</tbody></table>`;
    }

    case "ui-detail": {
      const { item, titleStatus, fields = [], title, note } = p;
      const status = props => props ? render("ui-status", props) : "";
      const content = [];
      if (title != null || item || fields.length || note || p.bodyHTML || p.primary) {
        const badge = titleStatus ? " " + status(titleStatus) : "";
        const close = button("close", 0, icon("x", 18), name("关闭"));
        content.push(`<div class="headline"><h2 id="receipt-title">${esc(title ?? "详情")}${badge}</h2>${close}</div>`);
        if (item) {
          const picture = typeof item.pictureHTML === "function" ? item.pictureHTML() : "";
          const description = item.description ? `<small>${esc(item.description)}</small>` : "";
          content.push(`<div class="order-item">${picture}<div><b>${esc(item.name ?? "")}</b>${description}</div>${status(item.status)}</div>`);
        }
        if (fields.length) {
          const pairs = fields.map(([key, value]) => `<div><dt>${esc(key)}</dt><dd>${esc(value ?? "—")}</dd></div>`);
          content.push(`<dl>${pairs.join("")}</dl>`);
        }
        if (typeof p.bodyHTML === "function") content.push(p.bodyHTML());
        if (note) content.push(`<p>${esc(note)}</p>`);
        if (!p.readOnly) content.push(primary(p.primary));
      }
      const inner = content.join("");
      return p.inner ? inner : `<dialog id="receipt" aria-labelledby="receipt-title">${inner}</dialog>`;
    }

    case "ui-feedback":
      return `<div id="feedback" role="status">${esc(p.text ?? "")}</div>`;

    default:
      throw new RangeError("未知控件 " + id);
  }
}
