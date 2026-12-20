// A result set has one page owner. Call after filtering and sorting, before rendering rows.
function orbitPagination({total, page = 1, sizes = [10, 20, 50], size = sizes[0], label = "列表", compact = false}) {
  if (!Number.isSafeInteger(total) || total < 0 || !sizes.length ||
      !sizes.every(n => Number.isSafeInteger(n) && n > 0)) throw new RangeError("无效的记录数或分页容量");
  if (!sizes.includes(size)) size = sizes[0];
  const count = Math.max(1, Math.ceil(total / size));
  page = Math.max(1, Math.min(count, Number.isInteger(page) ? page : 1));
  const start = (page - 1) * size, end = Math.min(total, start + size);
  const result = {page, size, count, start, end};
  if (!total) return {...result, html: ""};

  // Keep both ends reachable, even with thousands of pages.
  const numbers = count <= 7 ? Array.from({length: count}, (_, i) => i + 1)
    : page <= 4 ? [1, 2, 3, 4, 5, null, count]
    : page >= count - 3 ? [1, null, count-4, count-3, count-2, count-1, count]
    : [1, null, page-1, page, page+1, null, count];
  function step(dir) {
    const to = page + dir, prev = dir < 0;
    return `<button type="button" data-page-step="${prev ? 'prev' : 'next'}" data-page-to="${to}"
      aria-label="${prev ? '上一页' : '下一页'}" ${to < 1 || to > count ? 'disabled' : ''}>
      <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="${prev ? 'M10 3 5 8l5 5' : 'm6 3 5 5-5 5'}"/></svg></button>`;
  }
  const name = String(label).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  const html = `<div class="orbit-pager${compact ? ' op-compact' : ''}" role="navigation" aria-label="${name}分页">
    <div class="op-bar">
      <span class="op-range" role="status" aria-atomic="true">${start+1}–${end} / 共 ${total} 条</span>
      <select data-page-size aria-label="每页条数">${sizes.map(n =>
        `<option value="${n}" ${n === size ? 'selected' : ''}>${n} 条/页</option>`).join("")}</select>
      <div class="op-pages">${step(-1)}${numbers.map(n => n === null
        ? '<span class="op-ellipsis" aria-hidden="true">…</span>'
        : `<button type="button" class="op-number" data-page-to="${n}" aria-label="第 ${n} 页"${n === page ? ' aria-current="page"' : ''}>${n}</button>`
      ).join("")}${step(1)}</div>
    </div>
  </div>`;
  return {...result, html};
}
if (typeof module !== "undefined" && module.exports) module.exports = orbitPagination;
