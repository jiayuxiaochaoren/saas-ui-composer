// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.
export const styles="";
export function create(env) {
  const {document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet}=env;

  const iconGroups = {
  生产: [
    ["factory", "工厂"],
    ["robot", "自动化"],
    ["gauge", "仪表"],
    ["thermometer-simple", "温度"],
    ["pulse", "监测"],
    ["warning", "异常"],
    ["wrench", "检修"],
    ["gear-six", "设备设置"],
  ],
  电商: [
    ["storefront", "店铺"],
    ["shopping-bag", "订单"],
    ["barcode", "货号"],
    ["package", "商品"],
    ["truck", "配送"],
    ["receipt", "收据"],
    ["chart-donut", "渠道占比"],
    ["trend-up", "增长"],
  ],
  招聘: [
    ["briefcase", "岗位"],
    ["users-three", "候选人"],
    ["identification-card", "人员信息"],
    ["user-plus", "添加人员"],
    ["bookmark-simple", "收藏"],
    ["calendar-plus", "安排面试"],
    ["clock-countdown", "待处理"],
    ["user-check", "录用"],
  ],
  通用: [
    ["magnifying-glass", "搜索"],
    ["funnel", "筛选"],
    ["sliders-horizontal", "显示设置"],
    ["squares-four", "卡片视图"],
    ["list-bullets", "列表视图"],
    ["copy", "复制"],
    ["note-pencil", "编辑"],
    ["download-simple", "下载"],
  ],
};
const iconGallery = () => {
  const weights = { regular: "线性", duotone: "双色", bold: "加粗", fill: "实心" };
  const buttons = (weight) =>
    Object.entries(iconGroups)
      .map(
        ([group, items]) =>
          `<div class="glyph-row"><strong>${group}</strong><div>${items.map(([name, label]) => `<button data-vector="${name}" type="button" title="下载 ${name}.svg" aria-label="下载${label}图标">${Scene.icon(name, 25, weight)}<span>${label}</span></button>`).join("")}</div></div>`,
      )
      .join("");
  return `<div class="lib-panel icon-browser">
    <div class="glyph-title"><span>Phosphor Icons <small>点击图标下载 SVG</small></span>
      <div class="segmented" role="group" aria-label="图标样式">${Object.entries(weights)
        .map(
          ([key, label]) =>
            `<button data-weight="${key}" aria-pressed="${key === "duotone"}">${label}</button>`,
        )
        .join("")}</div>
    </div><div id="glyph-table">${buttons("duotone")}</div></div>`;
};
env.eventRoot.addEventListener("click", (event) => {
  const button = event.target.closest(".icon-browser button");
  if (!button) return;
  const { weight, vector } = button.dataset;
  if (weight) {
    document
      .querySelectorAll(".icon-browser [data-weight]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.weight === weight));
    document
      .querySelectorAll("[data-vector]")
      .forEach((b) => (b.querySelector("svg").outerHTML = Scene.icon(b.dataset.vector, 25, weight)));
  } else if (vector) {
    const selected = document.querySelector('.icon-browser [aria-pressed="true"]').dataset.weight;
    const artwork = OrbitPhosphor[vector][selected];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 256 256" fill="currentColor">\n<!-- ${phosphorLicense} -->\n${artwork}</svg>`;
    download(svg, vector + "-" + selected + ".svg", "image/svg+xml;charset=utf-8");
  }
});
const orbitIcons={render:iconGallery,bind:()=>{}};
  return orbitIcons;
}
