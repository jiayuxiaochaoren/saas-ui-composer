// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;


const {orbitPagination,payments,tokens}=env;
const orbitLook={current:"host"},OrbitThemes={themes:{host:{tokens}}};
  function fieldsDemo() {
    return `<article class="lib-demo" id="list-pagination" tabindex="-1" aria-labelledby="lib-page-title">
      <div class="lib-between"><h3 id="lib-page-title">列表分页</h3><small id="lib-total" aria-live="polite"></small></div>
      <form id="lib-filter">
        <label class="find">${icon("Search", 16)}<input name="term" type="search" aria-label="查找客户或单号" placeholder="查找客户或单号" maxlength="48"></label>
        <select aria-label="筛选订阅套餐" name="plan"><option value="all">全部套餐</option>${options(plans.map((p) => p.name))}</select>
        <label class="lib-check"><input type="checkbox" name="fresh">仅新购</label>
        <button type="reset">重置</button>
        <button type="submit" class="primary">${icon("Download", 15)}导出结果</button>
      </form>
      <div id="lib-matches"></div></article>`;
  }
  function bindFields() {
    const form = $("#lib-filter");
    const area = $("#lib-matches");
    let result, pager;
    function show(page, size) {
      pager = orbitPagination({ total: result.length, page, size, sizes: [5, 10, 20], label: "回款记录" });
      area.innerHTML = result.length
        ? `<div class="lib-page-rows">${payments(result.slice(pager.start, pager.end))}</div>${pager.html}`
        : `<div class="lib-empty">${icon("Search", 22)}没有匹配的回款记录<button type="reset" form="lib-filter">清空筛选</button></div>`;
    }
    area.onclick = (event) => {
      const button = event.target.closest("button[data-page-to]");
      if (!button) return;
      const step = button.dataset.pageStep;
      show(Number(button.dataset.pageTo), pager.size);
      const repeat = step && area.querySelector(`[data-page-step="${step}"]:enabled`);
      (repeat || area.querySelector('[aria-current="page"]'))?.focus();
    };
    area.onchange = (event) => {
      if (!event.target.matches("select[data-page-size]")) return;
      const first = pager.start;
      const size = Number(event.target.value);
      show(Math.floor(first / size) + 1, size);
      // Retain the previous first receipt inside the scrollable example.
      const rows = area.querySelector(".lib-page-rows");
      rows.scrollTop = rows.children[first - pager.start].offsetTop;
      area.querySelector("select[data-page-size]").focus();
    };
    function filter() {
      const input = Object.fromEntries(new FormData(form));
      result = receipts.filter(
        (r) =>
          r.day > -30 &&
          matches(r, input.term) &&
          (input.plan === "all" || r.plan === Number(input.plan)) &&
          (!input.fresh || r.type === "新购"),
      );
      form.querySelector("[type=submit]").disabled = !result.length;
      $("#lib-total").textContent = `近 30 天回款 · ${result.length} 笔 · ${currency(sumAmounts(result))}`;
      show(1, pager?.size || 5);
    }
    form.oninput = filter;
    form.onreset = (event) => {
      event.preventDefault();
      form.elements.term.value = "";
      form.elements.plan.value = "all";
      form.elements.fresh.checked = false;
      filter();
      form.elements.term.focus();
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!result.length) return;
      const csv = [
        "回款单号,客户,套餐,类型,入账日期,实收金额",
        ...result.map((r) =>
          [r.id, clients[r.client], plans[r.plan].name, r.type, r.date, r.amount].join(","),
        ),
      ].join("\r\n");
      download("\ufeff" + csv, "回款筛选结果.csv", "text/csv;charset=utf-8");
    };
    filter();
  }

  function signals() {
    return `<section class="lib-panel lib-signals">
      <div class="lib-between"><h3>业务状态</h3><label>仅看异常<input role="switch" type="checkbox" id="lib-switch"></label></div>
      ${[
        ["danger", "CircleAlert", "告警", "合同审批超时"],
        ["warning", "Clock3", "警告", "订阅即将到期"],
        ["success", "CircleCheck", "成功", "款项已入账"],
        ["info", "Lightbulb", "提示", "有一条新的日程邀请"],
      ]
        .map(
          ([
            id,
            ic,
            tag,
            description,
          ]) => `<div class="lib-signal" data-status="${id}" style="--signal:var(--${id});--on-signal:var(--on-${id});--readable:var(--${id}-ink)">
        <div>${icon(ic, 18)}<b>${tag}</b><small>${OrbitThemes.themes[orbitLook.current].tokens[id]}</small></div>
        <span>${description}</span></div>`,
        )
        .join("")}
      <button class="plain link" data-lib="tokens">导出主题与功能色 ${icon("Download", 15)}</button>
    </section>`;
  }

const orbitForms={
  renderItem:id=>id==="field-signals"?signals():fieldsDemo(),
  bindItem(section,id){
    if(id==="receipt-filter") return bindFields();
    const toggle=section.querySelector("#lib-switch");
    toggle.checked=!!originalProps.exceptionsOnly;
    toggle.onchange=()=>originalEmit("change",{exceptionsOnly:toggle.checked});
    section.querySelector("[data-lib=tokens]").onclick=()=>originalEmit("export",{tokens});
  }
};
  return orbitForms;
}
