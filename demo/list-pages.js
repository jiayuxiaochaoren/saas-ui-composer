// Keep each offline list independent. Its caller still owns the full filtered rows.
function orbitListPages(owner, label, redraw, sizes = [10, 20, 50]) {
  let page = 1, size = sizes[0], scope;
  function reset() {
    page = 1;
  }
  function read(rows, filters = null, reveal = -1) {
    const key = JSON.stringify(filters);
    if (scope !== key) reset();
    scope = key;
    if (reveal >= 0) page = Math.floor(reveal / size) + 1;
    const result = orbitPagination({ total: rows.length, page, size, sizes, label });
    page = result.page;
    return {
      start: result.start,
      items: rows.slice(result.start, result.end),
      html: rows.length > sizes[0] ? result.html : "",
    };
  }

  // The templates replace the table, occasionally the whole workspace, on every change.
  function turn(event) {
    const resize = event.type === "change";
    const control = event.target.closest(resize ? "select[data-page-size]" : "button[data-page-to]");
    if (!control || control.disabled || !control.closest(owner + " .orbit-pager")) return;
    if (resize) {
      const start = (page - 1) * size;
      size = Number(control.value);
      page = Math.floor(start / size) + 1;
    } else page = Number(control.dataset.pageTo);
    redraw();
    const area = document.querySelector(owner);
    if (!area) return;
    const step = control.dataset.pageStep;
    const next = resize ? "[data-page-size]" : step ? `[data-page-step="${step}"]:enabled` : "[aria-current=page]";
    const focus = area.querySelector(".orbit-pager " + next) || area.querySelector(".op-number[aria-current=page]");
    // When the footer is below the fold, mouse users start at the new records.
    // Keyboard users can continue turning pages without losing the focused control.
    if (event.detail && area.getBoundingClientRect().top < 0) {
      area.scrollIntoView({ block: "start", behavior: "instant" });
      focus?.focus({ preventScroll: true });
    } else focus?.focus();
  }
  document.addEventListener("click", turn);
  document.addEventListener("change", turn);
  return { read, reset };
}
