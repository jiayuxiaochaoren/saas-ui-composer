// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="/* Outside the horizontal table scroller. Scope these rules to list navigation only. */\n.orbit-pager{\n  container:pagebar / inline-size;\n  min-width:0;\n  color:var(--muted);\n  border-top:1px solid var(--hair,var(--line));\n  font-size:12px;\n  font-variant-numeric:tabular-nums;\n  white-space:nowrap;\n  --op-height:32px;\n}\n.orbit-pager .op-bar,.orbit-pager .op-pages{display:flex;align-items:center;flex-wrap:wrap}\n.orbit-pager .op-bar{gap:10px 18px;padding:14px var(--pad,18px);justify-content:space-between}\n.orbit-pager .op-range{margin-right:auto}\n.orbit-pager .op-pages{gap:4px;justify-content:center}\n.orbit-pager .op-pages button,.orbit-pager select[data-page-size]{\n  display:inline-flex;justify-content:center;align-items:center;box-sizing:border-box;\n  height:var(--op-height);min-height:var(--op-height);font-size:12px;\n  margin:0;line-height:18px;border:1px solid var(--line);border-radius:7px;\n  background-color:var(--surface);color:var(--ink);box-shadow:none;font-weight:500;\n}\n.orbit-pager select[data-page-size]{width:auto;min-width:94px;max-width:100%;padding-block:4px;--select-inset:12px}\n.orbit-pager .op-pages button{min-width:var(--op-height);width:auto;padding:0 6px;cursor:pointer}\n.orbit-pager .op-pages .op-number{border-color:transparent;background:transparent}\n.orbit-pager .op-pages button:hover:enabled{background:var(--soft,var(--tint));border-color:var(--line)}\n.orbit-pager .op-pages button[aria-current=page],\n.orbit-pager .op-pages button[aria-current=page]:hover:enabled{font-weight:650;color:var(--on-primary);background:var(--primary);border-color:var(--primary)}\n.orbit-pager .op-pages button:disabled{opacity:.48;cursor:default}\n.orbit-pager .op-pages button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}\n.orbit-pager .op-ellipsis{display:inline-block;text-align:center;width:20px}\n.op-compact .op-bar{padding:12px 14px;gap:9px}\n@container pagebar (max-width:610px){\n  .orbit-pager .op-bar{padding:12px;gap:10px}\n  .orbit-pager .op-pages{width:100%}\n}\n@container pagebar (min-width:360px) and (max-width:610px){\n  .op-compact .op-range{display:none}\n  .op-compact .op-pages{width:auto}\n}\n@container pagebar (max-width:359px){\n  .orbit-pager .op-pages{gap:2px}\n  .orbit-pager .op-pages button{min-width:min(31px,11cqi);padding-inline:4px}\n  .orbit-pager .op-pages:has(> :nth-child(8)) .op-number:not([aria-current=page], :nth-child(2), :nth-last-child(2)){display:none}\n}\n@media(max-width:760px){\n  .orbit-pager{--op-height:36px}\n}\n@media(forced-colors:active){\n  .orbit-pager .op-pages button[aria-current=page]{outline:2px solid Highlight;outline-offset:-3px}\n}\n/* Keep both arrows on the same line when larger result sets reveal the ellipsis. */\n@container pagebar (min-width:360px) and (max-width:500px){\n  .orbit-pager:has(.op-pages > :nth-child(8)) .op-range{display:inline}\n  .orbit-pager .op-pages:has(> :nth-child(8)){width:100%;gap:2px}\n  .orbit-pager .op-pages:has(> :nth-child(8)) button{min-width:31px;padding-inline:4px}\n}";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;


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
  return orbitPagination;
}
