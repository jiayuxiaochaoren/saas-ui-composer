// Orbit's existing command IDs map to specific Phosphor actions, independent of the active palette.
const symbolsByCommand = {
  ChevronRight: "caret-right",
  PanelsTopLeft: "layout",
  Blocks: "shapes",
  SwatchBook: "swatches",
  Layers3: "stack",
  ChevronsUpDown: "caret-up-down",
  Target: "target",
  ArrowUpRight: "arrow-up-right",
  Palette: "palette",
  Lab: "columns",
  PanelLeft: "sidebar",
  ChevronDown: "caret-down",
  Search: "magnifying-glass",
  Database: "database",
  SlidersHorizontal: "sliders-horizontal",
  CalendarDays: "calendar-dots",
  Download: "download-simple",
  Check: "check",
  ArrowDownRight: "arrow-down-right",
  ArrowUpDown: "arrows-down-up",
  X: "x",
  ChevronLeft: "caret-left",
  Wallet: "wallet",
  TrendingUp: "trend-up",
  Expand: "arrows-out-simple",
  Pencil: "pencil-simple",
  Plus: "plus",
  Inbox: "tray",
  CircleAlert: "warning-circle",
  RefreshCw: "arrows-clockwise",
  UserRound: "user",
  ArrowRight: "arrow-right",
  CircleCheck: "check-circle",
  Clock3: "clock",
  Lightbulb: "lightbulb",
  ChartNoAxesCombined: "chart-line-up",
  ReceiptText: "receipt",
  Columns3: "columns",
  Building2: "buildings",
  Copy: "copy",
  ArrowLeft: "arrow-left",
  CalendarCheck: "calendar-check",
  Timer: "timer",
  CalendarClock: "clock-countdown",
  CornerDownRight: "arrow-bend-down-right",
  Hash: "hash",
  Package: "package",
  UserRoundPlus: "user-plus",
  RefreshCcw: "arrows-counter-clockwise",
  PackagePlus: "stack-plus",
  ChartPie: "chart-donut",
  ChartNoAxesColumn: "ranking",
  ListFilter: "funnel",
  ChartBar: "chart-bar-horizontal",
  ChartSpline: "chart-line",
  ChartLine: "chart-line",
  ChartColumn: "chart-bar",
  MessageCircle: "chats-circle",
  FileText: "file-text",
  CircleDashed: "hourglass",
  CircleCheckBig: "signature",
  BadgeCheck: "seal-check",
  Ellipsis: "dots-three",
  Users: "users",
  ListChecks: "list-checks",
  List: "list-bullets",
  RotateCcw: "arrow-counter-clockwise",
  Mail: "envelope",
  PencilLine: "note-pencil",
  Phone: "phone",
  MessageSquare: "chat-text",
  Video: "video-camera",
  MapPin: "map-pin",
  CalendarRange: "calendar-blank",
  Rows3: "rows",
  Rows4: "text-align-justify",
  Moon: "moon",
  Sun: "sun",
  PhoneCall: "phone-call",
  Pipeline: "kanban",
  ViewDetail: "arrow-up-right",
  Approve: "stamp",
};
function icon(id, size = 17) {
  const name = symbolsByCommand[id];
  if (!name) throw Error("Unmapped Orbit command: " + id);
  const weight = [
    "ReceiptText",
    "ChartNoAxesCombined",
    "Pipeline",
    "PhoneCall",
    "CalendarDays",
    "Blocks",
    "PanelsTopLeft",
    "SwatchBook",
    "Layers3",
    "Wallet",
    "BadgeCheck",
    "ChartPie",
    "CalendarCheck",
    "Package",
  ].includes(id)
    ? "duotone"
    : "regular";
  return Scene.icon(name, size, weight);
}
// Client identity is stable under sorting, filtering and import. Never use a generic action as a logo.
const clientSymbols = {
  云杉科技: "tree-evergreen",
  山海互联: "mountains",
  蓝鲸工作室: "waves",
  栖木设计: "bird",
  源点数据: "database",
  微澜网络: "wave-sine",
  织光文化: "sun-dim",
  动格数字: "film-strip",
  方糖创意: "cube",
  无界互动: "infinity",
  远帆咨询: "sailboat",
  合页传媒: "newspaper",
  松果科技: "tree",
  知行教育: "graduation-cap",
  轻舟软件: "boat",
  日升制造: "sun-horizon",
  赤道旅行: "globe-hemisphere-west",
  春禾建筑: "buildings",
  北辰物流: "truck",
  简墨出版: "book-open",
  立方影像: "camera",
  新岸智造: "factory",
  折线实验室: "graph",
  原野空间: "leaf",
};

// Labels describe the action, not the glyph's geometry.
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
document.addEventListener("click", (event) => {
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
