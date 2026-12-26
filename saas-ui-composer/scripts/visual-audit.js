// Capture after fonts, data and transitions settle, at the same scroll position.
// Self-contained for page.evaluate. No text, form values, URLs or screenshots are read.
function captureVisual(options) {
  const { name, root = "main", sections, palette } = options;
  const scope = document.querySelectorAll(root);
  if (scope.length !== 1) throw Error("请指定唯一的视觉验收范围");
  // The same business region may have different selectors before and after a rebuild.
  const mapped = sections && typeof sections === "object" && !Array.isArray(sections);
  const selectors = mapped ? Object.values(sections) : sections;
  if (!selectors?.length || (Array.isArray(selectors) && selectors.some(s => typeof s !== "string" || !s.trim())) ||
      !Array.isArray(palette) || !palette.length)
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
  const explicit = Array.isArray(selectors);
  const regions = explicit
    ? selectors.flatMap(s => nodes(s, "分区 " + s, true))
    : nodes(sections, "分区");
  const order = mapped ? Object.keys(sections) : explicit ? sections : regions.map((el, i) => el.dataset.region || el.id || i);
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
  const weak = primary.length && secondary.some(s =>
    size(primary[0]) < size(s) || (size(primary[0]) === size(s) && weight(primary[0]) <= weight(s)));
  const hierarchyIssue = weak ? "主值在字号与字重上未形成明确层级" : "";
  if (hierarchyIssue) issues.push(hierarchyIssue);
  if (options.secondary && !options.primary) issues.push("比较主次层级需要指定主值");
  const box = primary[0]?.getBoundingClientRect();
  const focus = {
    areas: bounds.map(r => r.width * r.height),
    region: primary.length ? order[regions.findIndex(r => r.contains(primary[0]))] : undefined,
    inView: !!box && box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight,
    measured: primary.length === 1 && secondary.length > 0 &&
      [...primary, ...secondary].every(n => Number.isFinite(size(n)) && Number.isFinite(weight(n))),
    hierarchyIssue,
  };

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
    palette: colors, look, controls, issues, warnings, focus };
}

// records, actions and state are supplied by the caller from de-identified fixtures.
// Compare observations locally and never echo payloads in the report.
const visualRecord = x => !!x && typeof x === "object" && !Array.isArray(x);
const visualLabel = x => typeof x === "string" && x.trim().length > 0;
const visualKey = x => JSON.stringify(x, (_, v) => visualRecord(v)
  ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
function visualFacts(sample, duplicate) {
  if (!visualRecord(sample) || !visualLabel(sample.name) || duplicate ||
      !visualRecord(sample.layout) || !visualRecord(sample.look) || !visualRecord(sample.palette) ||
      !Array.isArray(sample.viewport) || !Array.isArray(sample.controls) ||
      !Array.isArray(sample.issues) || !Array.isArray(sample.warnings))
    throw Error("请提供名称唯一的 captureVisual 采样");
  const { records, actions, state } = sample;
  if (!Array.isArray(records) || !records.every(visualRecord) || !visualRecord(state) ||
      !Array.isArray(actions) || !actions.length || !actions.every(visualLabel) ||
      new Set(actions).size !== actions.length)
    throw Error("每版需要脱敏记录、唯一操作 ID 列表与共享状态");
  return {
    视口: visualKey(sample.viewport), 色板: visualKey(sample.palette),
    业务数据: visualKey(records.map(visualKey).sort()), 操作: visualKey([...actions].sort()),
    共享状态: visualKey(state),
  };
}

function reviewVisuals(samples) {
  if (!Array.isArray(samples) || samples.length < 2) throw Error("请提供至少两次同版式视觉采样");
  const issues = [], warnings = [], seen = new Map();
  let base;
  for (const sample of samples) {
    const invariant = visualFacts(sample, seen.has(sample?.name));
    const { name, look } = sample;
    issues.push(...sample.issues.map(item => name + " · " + item));
    warnings.push(...sample.warnings.map(item => name + " · " + item));
    invariant.分区布局 = visualKey(sample.layout);
    invariant.控件状态 = visualKey(sample.controls);
    base ||= { name, invariant };
    for (const key of Object.keys(invariant)) {
      if (invariant[key] !== base.invariant[key]) issues.push(name + " 与 " + base.name + " 的" + key + "不同");
    }
    for (const [other, before] of seen) {
      const delta = Object.keys(look).filter(k => visualKey(before[k]) !== visualKey(look[k]));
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

// Count horizontal and vertical relationships only among matched business regions.
// Ignoring direction and DOM order prevents a simple card swap from counting.
function compositionEvidence(sample, shared) {
  const { layout: { order, neighbors }, focus } = sample;
  const indices = order.flatMap((id, i) => shared.has(id) ? [i] : []);
  const areas = indices.map(i => focus.areas[i]);
  const total = areas.reduce((a, b) => a + b, 0);
  let rows = 0, columns = 0, overlap = false;
  for (const i of indices) for (const j of indices) if (i < j) {
    const [x, y] = neighbors[i][j - i - 1];
    if (x && !y) rows++;
    if (y && !x) columns++;
    if (!x && !y) overlap = true;
  }
  return {
    rows, columns, overlap, peak: Math.max(...areas) / total,
    share: focus.areas[order.indexOf(focus.region)] / total,
  };
}

function reviewRedesign(before, after, { level = "L3", preservePalette = true } = {}) {
  if (!["L1", "L2", "L3", "L4"].includes(level) || typeof preservePalette !== "boolean")
    throw Error("level 需选 L1–L4，preservePalette 需要布尔值");
  const original = visualFacts(before), current = visualFacts(after, before.name === after?.name);
  const issues = [], warnings = [...before.warnings, ...after.warnings];
  for (const sample of [before, after]) {
    if (!visualLabel(sample.state.permission)) throw Error("请在 state.permission 标明两版实测权限");
    for (const item of sample.issues) {
      // A weak original is a reason to redesign. Missing measurements still fail.
      const target = sample === before && item === sample.focus?.hierarchyIssue ? warnings : issues;
      target.push(sample.name + " · " + item);
    }
  }
  for (const key of Object.keys(original)) {
    if (key === "色板" && !preservePalette) continue;
    if (original[key] !== current[key]) issues.push("改版前后的" + key + "不同");
  }
  const changes = {
    styles: Object.keys(before.look).filter(k => visualKey(before.look[k]) !== visualKey(after.look[k])),
    palette: original.色板 !== current.色板,
  };
  if (level === "L3" || level === "L4") {
    const { order } = before.layout, next = after.layout.order;
    const shared = new Set(order.filter(id => visualLabel(id) && next.includes(id)));
    if (![before, after].every(s => s.focus?.measured && shared.has(s.focus.region)) ||
        before.focus.region !== after.focus.region || shared.size < 2) {
      issues.push("需用稳定标识映射至少两个共同分区，并在同一业务分区实测主值和辅助值");
    } else if (!issues.length) {
      const a = compositionEvidence(before, shared), b = compositionEvidence(after, shared);
      if (a.overlap || b.overlap) issues.push("共同分区重叠，请核对遮挡并改测互不嵌套的业务区");
      changes.reflow = a.rows !== b.rows || a.columns !== b.columns;
      changes.focusShare = [a.share, b.share];
      // A significant gain in both the focal share and the dominant share
      // excludes uniform scaling, a new shortcut rail and unchanged slot swaps.
      const dominant = b.share === b.peak && order.length === shared.size && next.length === shared.size &&
        b.share - a.share >= .15 && b.peak - a.peak >= .15;
      if (!changes.reflow && !dominant)
        issues.push("共同分区的行列关系和主区占比未明显重构。请复核首屏任务与分组");
      if (!after.focus.inView) issues.push("改版后主值未完整进入首屏");
    }
  } else if (!changes.styles.length && !changes.palette &&
      visualKey(before.layout.neighbors) === visualKey(after.layout.neighbors)) {
    issues.push("未测到视觉或布局变化，请核对采样目标");
  }
  return { pass: !issues.length, issues, warnings, changes, manual: [
    "同一视口并排看截图，灰度缩小后能否看清首要判断和下一步？",
    "重放同一任务，比较查找、回跳与误操作风险，复查遮挡、键盘、空态和窄屏。",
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
  module.exports = { captureVisual, reviewVisuals, reviewRedesign, previewCSS };
