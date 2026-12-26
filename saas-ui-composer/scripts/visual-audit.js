// Visual treatments of ONE layout. Capture after fonts, data and transitions settle.
// Self-contained for page.evaluate. No text, form values, URLs or screenshots are read.
function captureVisual(options) {
  const { name, root = "main", sections, palette } = options;
  const scope = document.querySelectorAll(root);
  if (scope.length !== 1) throw Error("请指定唯一的视觉验收范围");
  if (!sections || !sections.length || !Array.isArray(palette) || !palette.length)
    throw Error("请指定分区与固定的色板变量");
  const host = scope[0], vars = getComputedStyle(host), issues = [], warnings = [];
  const colors = { scheme: vars.colorScheme };
  for (const token of palette) {
    const key = token.startsWith("--") ? token : "--" + token;
    const value = vars.getPropertyValue(key).trim();
    if (!value || /url\(/i.test(value)) issues.push("无法读取色板变量 " + key);
    else colors[key] = value;
  }
  function visible(node) {
    const { width, height } = node.getBoundingClientRect();
    return width > 0 && height > 0 && getComputedStyle(node).visibility === "visible" &&
      (!node.checkVisibility || node.checkVisibility({ opacityProperty: true, checkOpacity: true }));
  }
  function nodes(selector, label, single = false) {
    if (!selector) return [];
    const list = Array.from(host.querySelectorAll(selector)).filter(visible);
    if (!list.length || (single && list.length !== 1)) issues.push(label + "缺失或无法唯一定位");
    return list;
  }
  // Neighbor relations fix rows, columns and spanning without freezing padding or row heights.
  const explicit = Array.isArray(sections);
  const regions = explicit
    ? sections.flatMap(s => nodes(s, "分区 " + s, true))
    : nodes(sections, "分区");
  const order = explicit ? sections : regions.map((el, i) => el.dataset.region || el.id || i);
  if (new Set(order).size !== order.length || new Set(regions).size !== regions.length)
    issues.push("分区标识重复");
  const bounds = regions.map(el => el.getBoundingClientRect());
  const axis = (a, b, start, end) => a[end] <= b[start] + 1 ? 1 : b[end] <= a[start] + 1 ? -1 : 0;
  const neighbors = bounds.map((a, i) => bounds.slice(i + 1).map(b =>
    [axis(a, b, "left", "right"), axis(a, b, "top", "bottom")]));
  const titles = nodes(options.title, "标题");
  const primary = nodes(options.primary, "主值", true);
  const secondary = nodes(options.secondary, "辅助值");
  const marks = nodes(options.marks, "图形");
  const buttons = nodes(options.actions, "操作");
  const size = n => parseFloat(getComputedStyle(n).fontSize);
  const weight = n => parseFloat(getComputedStyle(n).fontWeight);
  if (primary.length && secondary.some(s =>
    size(primary[0]) < size(s) || (size(primary[0]) === size(s) && weight(primary[0]) <= weight(s))))
    issues.push("主值在字号与字重上未形成明确层级");
  if (options.secondary && !options.primary) issues.push("比较主次层级需要指定主值");

  // Use computed paint and typography. Ignore class names and unused custom properties.
  const type = ["fontFamily", "fontSize", "fontWeight", "fontVariantNumeric", "letterSpacing", "lineHeight"];
  const edge = ["borderTopWidth", "borderTopStyle", "borderTopColor", "borderRadius", "boxShadow"];
  const surface = [...edge, "backgroundColor", "backgroundImage", "backdropFilter", "opacity"];
  function styles(list, properties) {
    const unique = new Set(list.map(el => {
      const css = getComputedStyle(el);
      return JSON.stringify(properties.map(p => /url\(/i.test(css[p]) ? "image" : css[p]));
    }));
    return [...unique].sort().map(s => JSON.parse(s));
  }
  const look = {
    type: [titles, primary, secondary].map(list => styles(list, type)),
    surfaces: styles(regions, surface),
    rhythm: styles(regions.concat(titles), ["rowGap", "columnGap", "padding", "margin"]),
    graphics: styles(marks, [...surface, "strokeWidth", "strokeDasharray", "fill", "stroke", "width"]),
    controls: styles(buttons, [...surface, ...type]),
  };
  const controls = buttons.map(el => [regions.findIndex(r => r.contains(el)),
    el.getAttribute("role") || el.type || el.tagName, el.matches(":disabled,[aria-disabled=true]"),
    el.matches(":checked,[aria-checked=true],[aria-pressed=true],[aria-selected=true]")]);
  if (!explicit && order.some(key => typeof key === "number"))
    warnings.push("部分分区按文档顺序识别，建议传分区选择器数组或添加 data-region");
  return { name, viewport: [innerWidth, innerHeight], layout: { order, neighbors },
    palette: colors, look, controls, issues, warnings };
}

// records, actions and state are supplied by the caller from de-identified fixtures.
// Compare observations locally and never echo payloads in the report.
function reviewVisuals(samples) {
  if (!Array.isArray(samples) || samples.length < 2) throw Error("请提供至少两次同版式视觉采样");
  const object = x => !!x && typeof x === "object" && !Array.isArray(x);
  const text = x => typeof x === "string" && x.trim().length > 0;
  const serialize = x => JSON.stringify(x, (_, v) => object(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
  const issues = [], warnings = [], seen = new Map();
  let base;
  for (const sample of samples) {
    if (!object(sample) || !text(sample.name) || seen.has(sample.name) ||
        !object(sample.layout) || !object(sample.look) || !object(sample.palette) ||
        !Array.isArray(sample.viewport) || !Array.isArray(sample.controls) ||
        !Array.isArray(sample.issues) || !Array.isArray(sample.warnings))
      throw Error("请提供名称唯一的 captureVisual 采样");
    const { name, records, actions, state, look } = sample;
    if (!Array.isArray(records) || !records.every(object) || !object(state) ||
        !Array.isArray(actions) || !actions.length || !actions.every(text) ||
        new Set(actions).size !== actions.length)
      throw Error("每版需要脱敏记录、唯一操作 ID 列表与共享状态");
    issues.push(...sample.issues.map(item => name + " · " + item));
    warnings.push(...sample.warnings.map(item => name + " · " + item));
    const invariant = {
      视口: serialize(sample.viewport), 分区布局: serialize(sample.layout),
      色板: serialize(sample.palette), 控件状态: serialize(sample.controls),
      业务数据: serialize(records.map(serialize).sort()), 操作: serialize([...actions].sort()),
      共享状态: serialize(state),
    };
    base ||= { name, invariant };
    for (const key of Object.keys(invariant)) {
      if (invariant[key] !== base.invariant[key]) issues.push(name + " 与 " + base.name + " 的" + key + "不同");
    }
    for (const [other, before] of seen) {
      const delta = Object.keys(look).filter(k => serialize(before[k]) !== serialize(look[k]));
      if (!delta.length) issues.push(name + " 与 " + other + " 的实测视觉样式相同");
      else if (delta.length === 1) warnings.push(name + " 与 " + other + " 仅一类样式有变化，需复核可辨性");
    }
    seen.set(name, look);
  }
  return { pass: !issues.length, issues, warnings, manual: [
    "缩至 25%，第一眼落在需要判断的对象上吗？",
    "灰度、静止、无悬停时能读出范围、当前对象、异常和下一步吗？",
    "模糊后图形、深色区域或装饰有没有压过关键数据？",
    "撤掉边框与阴影，标题、数据、操作仍能成组吗？",
    "局部放大核对字重、基线、图表标记和控件边界。原尺寸重放同一任务。",
    "对照项目中认可和排除的细节，换一个业务模板复查设计继承与任务差异。",
  ] };
}

// Temporary screenshot probes. Remove the style element after each capture.
const freezeVisual = "*,*::before,*::after{animation:none!important;transition:none!important}";
// Strip container chrome only. Borders may draw controls, ticks or chart marks.
const surfaces = ":is(main,aside,article,section,[data-region],.panel,.card)";
const previewCSS = {
  gray: freezeVisual + ":root{filter:grayscale(1)!important}",
  blur: freezeVisual + ":root{filter:blur(6px)!important}",
  flat: freezeVisual + surfaces + "," + surfaces + "::before," + surfaces + "::after{border-color:transparent!important;box-shadow:none!important}",
  thumbnail: freezeVisual + ":root{transform-origin:top left!important;transform:scale(.25)!important}",
};

if (typeof module !== "undefined" && module.exports)
  module.exports = { captureVisual, reviewVisuals, previewCSS };
