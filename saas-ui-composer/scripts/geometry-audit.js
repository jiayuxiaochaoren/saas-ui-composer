// Run in the rendered page or pass the exported function to page.evaluate.
// Measurements use CSS pixels. No form values are returned or sent anywhere.
function auditGeometry(config = {}) {
  const root = document.scrollingElement || document.documentElement;
  const width = root.clientWidth;
  const issues = [];
  const round = (n) => Math.round(n * 10) / 10;
  const num = (s) => parseFloat(s) || 0;
  const pageOverflow = Math.max(0, root.scrollWidth - width);
  if (pageOverflow > 1) issues.push("页面横向溢出 " + pageOverflow + "px");

  const workspace = document.querySelector(config.workspace || "[data-workspace], #workspace");
  const main = document.querySelector(config.main || "main, [role=main]");
  const bounds = workspace?.getBoundingClientRect() || { left: 0, right: width, width };
  let whitespace = null;
  if (config.workspace && !workspace) issues.push("未找到指定工作区，暂按视口测量");
  if ((config.minRatio ?? 0.85) > 0 && workspace && workspace === main)
    issues.push("工作区与主区相同，无法识别居中限宽，请分别指定外层与业务网格");
  if (!main?.getClientRects().length || bounds.width < 1) {
    issues.push("主区或工作区不可测，请确认选择器及显示状态");
  } else {
    const box = main.getBoundingClientRect();
    const css = getComputedStyle(main);
    const left = box.left + num(css.paddingLeft) + num(css.borderLeftWidth) - bounds.left;
    const right = bounds.right - box.right + num(css.paddingRight) + num(css.borderRightWidth);
    const usedRatio = 1 - (left + right) / bounds.width;
    whitespace = { left: round(left), right: round(right), usedRatio: +usedRatio.toFixed(3) };
    if (bounds.width >= 1280 && usedRatio < (config.minRatio ?? 0.85))
      issues.push("主区占比偏低，请复查居中限宽和辅助面板");
    if (Math.min(left, right) < -1) issues.push("主区超出工作区边缘");
  }

  // Preserve layout width findings even for callers testing only a subset of controls.
  const workspaceIssues = issues.slice();

  function visible(el) {
    const rect = el.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2 || getComputedStyle(el).visibility !== "visible")
      return false;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, checkOpacity: true }))
      return false;
    return true;
  }

  // Only resolve a single background with a known icon width and a simple edge anchor.
  function backgroundArrow(css, el, rtl) {
    const pos = css.backgroundPositionX;
    const size = css.backgroundSize.split(" ")[0];
    if (css.backgroundOrigin !== "padding-box" || !size.endsWith("px")) return null;
    const w = num(size);
    const offset = pos.match(/^calc\(100% - ([\d.]+)px\)$/);
    let x;
    if (offset) x = el.clientWidth - w - num(offset[1]);
    else if (/^[\d.]+%$/.test(pos)) x = ((el.clientWidth - w) * num(pos)) / 100;
    else if (/^[\d.]+px$/.test(pos)) x = num(pos);
    else if (/^(right|left) [\d.]+px$/.test(pos)) {
      const d = num(pos.split(" ")[1]);
      x = pos.startsWith("right") ? el.clientWidth - w - d : d;
    } else return null;
    return { width: w, inset: rtl ? x : el.clientWidth - w - x };
  }

  const canvas = document.createElement("canvas").getContext("2d");
  const modal = document.querySelector(
    CSS.supports("selector(dialog:modal)") ? "dialog:modal" : "dialog[open]",
  );
  const scope = config.scope ? document.querySelector(config.scope) : modal || document;
  if (!scope) issues.push("未找到指定的控件范围");
  const selectors = 'select:not([multiple]), [role="combobox"], [data-select-trigger]';
  const controlIssues = [];
  const fields = Array.from(scope?.querySelectorAll(config.controls || selectors) || []).filter(
    (el) => visible(el) && !(el.tagName === "SELECT" && el.size > 1),
  );
  // Test coverage against the controls actually measured in this view, including open dialogs.
  for (const selector of config.requiredControls || []) {
    if (!fields.some((el) => el.matches(selector)))
      controlIssues.push(selector + " · 未测到预期控件");
  }
  const controls = fields.map((el, index) => {
    const id = el.id || el.getAttribute("name") || "trigger-" + (index + 1);
    const css = getComputedStyle(el);
    const rtl = css.direction === "rtl";
    const notes = [];
    const box = el.getBoundingClientRect();
    const arrow =
      el.querySelector("[data-select-arrow], [data-slot=select-icon]") ||
      el.parentElement?.querySelector(":scope > [data-select-arrow]") ||
      el.querySelector(":scope > svg:last-child") ||
      (el.nextElementSibling?.matches("svg") && el.nextElementSibling);
    let kind = "unknown";
    let metrics;
    if (el.tagName === "SELECT" && css.appearance !== "none") {
      kind = "native";
      notes.push("原生箭头位置不可测，请检查截图");
    } else if (arrow && visible(arrow)) {
      kind = "element";
      const a = arrow.getBoundingClientRect();
      const shell = el.closest("[data-select-shell]") || el;
      const outer = shell.getBoundingClientRect();
      const edge = getComputedStyle(shell);
      const inset = rtl
        ? a.left - outer.left - num(edge.borderLeftWidth)
        : outer.right - a.right - num(edge.borderRightWidth);
      metrics = { width: a.width, inset };
      if (Math.abs(a.top + a.height / 2 - (box.top + box.height / 2)) > 2)
        notes.push("箭头未垂直居中");
    } else if (css.backgroundImage !== "none") {
      kind = "background";
      metrics = backgroundArrow(css, el, rtl);
    }

    if (!metrics && kind !== "native") notes.push("未识别箭头位置，请检查图标及内缩");
    if (metrics && metrics.inset < (config.minInset ?? 8) - 0.5) notes.push("箭头贴边");
    if (metrics && metrics.inset > box.width / 2)
      notes.push("图标远离选择框末端，请检查书写方向及图标识别");
    let overflow = Math.max(0, el.scrollWidth - el.clientWidth);
    const label = el.selectedOptions?.[0]?.label;
    if (canvas && label) {
      canvas.font = [css.fontStyle, css.fontWeight, css.fontSize, css.fontFamily].join(" ");
      const textWidth = canvas.measureText(label).width + num(css.letterSpacing) * label.length;
      const start = num(css.paddingInlineStart);
      const end = num(css.paddingInlineEnd);
      const reserve = metrics ? metrics.inset + metrics.width + (config.minGap ?? 6) : 0;
      const space = el.clientWidth - start - Math.max(end, reserve);
      overflow = Math.max(overflow, textWidth - space);
      if (kind === "background" && end < reserve - 0.5) notes.push("文字末端未为箭头留足空间");
    }
    if (overflow > 1) notes.push("控件内容可能被截断");
    for (const note of notes) controlIssues.push(id + " · " + note);
    return {
      id,
      kind,
      inset: metrics ? round(metrics.inset) : null,
      overflow: round(overflow),
      notes,
    };
  });
  issues.push(...controlIssues);
  function contentRects(el, content) {
    const boxes = [];
    // Direct text nodes count too. A flex button often contains an SVG plus bare text.
    for (const node of content ? el.querySelectorAll(content) : el.childNodes) {
      if (node.nodeType === 1 && visible(node)) boxes.push(node.getBoundingClientRect());
      if (node.nodeType === 3 && node.textContent.trim()) {
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) if (rect.width && rect.height) boxes.push(rect);
      }
    }
    return boxes;
  }
  // Explicit pairs share an axis. An optional second pass finds unmarked, row-sized
  // controls by geometry. Discovery checks the edges independently, not symmetry.
  const rowIssues = [];
  const marked = config.rows || "[data-action-row],[data-inset-row]";
  const candidates = Array.from(scope?.querySelectorAll(marked) || []).filter(visible);
  if (config.rows && !candidates.length) rowIssues.push("未找到可见的指定操作行");
  const declared = candidates.length;
  if (config.discoverRows) {
    const controls = 'button,a[href],summary,[role="button"],[role="menuitem"],[role="option"]';
    for (const el of scope?.querySelectorAll(controls) || []) {
      if (el.matches(marked) || !visible(el) || !el.parentElement || !el.textContent.trim())
        continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 120 || rect.height < 32 || rect.height > 120) continue;
      const parent = el.parentElement,
        style = getComputedStyle(parent);
      const line = parent.clientWidth - num(style.paddingLeft) - num(style.paddingRight);
      if (line > 0 && rect.width >= line * 0.86) candidates.push(el);
    }
  }
  const rows = candidates.map((row, i) => {
    const discovered = i >= declared;
    const id = row.id || (discovered ? "auto-" + row.localName + "-" : "row-") + (i + 1);
    const area = row.getBoundingClientRect();
    const boxes = contentRects(row);
    if (!boxes.length) {
      rowIssues.push(id + " · 未找到可测量的行内容");
      return { id, start: null, end: null };
    }
    const left = Math.min(...boxes.map((r) => r.left)) - area.left;
    const right = area.right - Math.max(...boxes.map((r) => r.right));
    const rtl = getComputedStyle(row).direction === "rtl";
    const minimum = discovered ? (config.discoveryInset ?? 8) : (config.minRowInset ?? 12);
    const start = round(rtl ? right : left),
      end = round(rtl ? left : right);
    if (Math.min(left, right) < minimum - 0.5)
      rowIssues.push(id + " · 操作行内容贴边 " + start + "/" + end + "px");
    if (!discovered && Math.abs(left - right) > (config.rowTolerance ?? 2))
      rowIssues.push(id + " · 操作行两侧留白不一致 " + start + "/" + end + "px");
    return { id, start, end };
  });
  issues.push(...rowIssues);
  // Probe the painted container and its stable content slots. Match the same elements
  // in DOM order across states, at a constant scroll position and viewport.
  const surfaces = {};
  for (const [name, rule] of Object.entries(config.surfaces || {})) {
    const targets = Array.from(scope?.querySelectorAll(rule.selector) || []).filter(visible);
    const previous = config.previousSurfaces?.[name];
    const records = [];
    surfaces[name] = records;
    if (!targets.length) issues.push(name + " · 未找到可见的交互区域");
    if (previous && previous.length !== targets.length) issues.push(name + " · 可见区域数量变化");
    targets.forEach((el, index) => {
      const box = el.getBoundingClientRect();
      const css = getComputedStyle(el);
      const rtl = css.direction === "rtl";
      const report = (msg) => issues.push(name + "[" + index + "] · " + msg);
      const boxes = contentRects(el, rule.content);
      // Field content slots are defined by the border and padding, without reading user values.
      if (
        !rule.content &&
        el.matches("input,textarea,select") &&
        !el.matches('[type="checkbox"],[type="radio"],[type="range"]')
      ) {
        const edge = (side) => num(css["border" + side + "Width"]) + num(css["padding" + side]);
        boxes.push({
          left: box.left + edge("Left"),
          right: box.right - edge("Right"),
          top: box.top + edge("Top"),
          bottom: box.bottom - edge("Bottom"),
        });
      }
      if (!boxes.length) {
        report("未找到可测内容，请用 content 指定可见元素");
        records.push(null);
        return;
      }
      const slots = boxes.map((r) => ({
        start: round(rtl ? box.right - r.right : r.left - box.left),
        end: round(rtl ? r.left - box.left : box.right - r.right),
        top: round(r.top - box.top),
        bottom: round(box.bottom - r.bottom),
      }));
      const edges = Object.fromEntries(
        ["start", "end", "top", "bottom"].map((k) => [k, Math.min(...slots.map((s) => s[k]))]),
      );
      const geometry = {
        x: round(box.left),
        y: round(box.top),
        width: round(box.width),
        height: round(box.height),
      };
      records.push({ ...edges, geometry, slots });
      for (const [a, b, axis, minimum] of [
        ["start", "end", "inline", rule.minInline],
        ["top", "bottom", "block", rule.minBlock],
      ]) {
        const gap = Math.min(edges[a], edges[b]);
        if (minimum == null ? gap <= 0 : gap < minimum - 0.1)
          report(a + "/" + b + " 内距不足，实测 " + edges[a] + "/" + edges[b] + "px");
        if (
          (rule.balance === "both" || rule.balance === axis) &&
          Math.abs(edges[a] - edges[b]) > (rule.tolerance ?? 2)
        )
          report(a + "/" + b + " 留白失衡，实测 " + edges[a] + "/" + edges[b] + "px");
      }
      const before = previous?.[index];
      if (!before) return;
      const changed = (a, b) =>
        Object.keys(a).some((k) => Math.abs(a[k] - b[k]) > (rule.drift ?? 0.5));
      if (changed(geometry, before.geometry)) report("交互区域位置或尺寸变化");
      if (before.slots.length !== slots.length) report("可见内容数量变化，检查是否预留空间");
      else if (slots.some((slot, i) => changed(slot, before.slots[i])))
        report("内容相对边界发生位移");
    });
  }
  // Only compare explicitly paired regions. A calendar, an independent list and a
  // board column have different axes even when their outer boxes happen to touch.
  const layoutIssues = [],
    bands = {},
    relations = {};
  function single(selector, label) {
    const matches = selector
      ? Array.from(scope?.querySelectorAll(selector) || []).filter(visible)
      : [];
    if (matches.length === 1) return matches[0];
    layoutIssues.push(label + " · 需要一个可见目标，实际 " + matches.length);
    return null;
  }
  for (const [name, rule] of Object.entries(config.bands || {})) {
    const edges = rule.edges || ["top"];
    const selectors = rule.selectors;
    if (
      !Array.isArray(selectors) ||
      selectors.length < 2 ||
      !Array.isArray(edges) ||
      !edges.length ||
      !edges.every((k) => ["top", "bottom", "left", "right", "centerY"].includes(k))
    ) {
      layoutIssues.push(name + " · 请指定至少两个区域和有效的对齐边");
      continue;
    }
    const elements = selectors.map((selector, i) => single(selector, name + "[" + i + "]"));
    if (elements.includes(null)) continue;
    if (new Set(elements).size !== elements.length) {
      layoutIssues.push(name + " · 对齐区域重复");
      continue;
    }
    const rects = elements.map((el) => el.getBoundingClientRect());
    const distances = {};
    for (const edge of edges) {
      const coords = rects.map((r) => (edge === "centerY" ? r.top + r.height / 2 : r[edge]));
      const spread = Math.max(...coords) - Math.min(...coords);
      distances[edge] = round(spread);
      if (spread > (rule.tolerance ?? 1))
        layoutIssues.push(name + " · " + edge + " 错位 " + round(spread) + "px");
    }
    bands[name] = distances;
  }
  // Compare opaque DOM keys locally. Never return identifiers or customer text.
  for (const [name, rule] of Object.entries(config.relations || {})) {
    const source = single(rule.source, name + " · 当前项");
    const detail = single(rule.detail, name + " · 详情");
    const a = source?.getAttribute(rule.sourceKey || "data-id");
    const b = detail?.getAttribute(rule.detailKey || "data-id");
    relations[name] = Boolean(source !== detail && a && a.trim() && a === b);
    if (!relations[name])
      layoutIssues.push(name + " · 请检查来源与详情是否独立、标识是否存在且一致");
  }
  issues.push(...layoutIssues);
  // Optional cross-route comparison. Pass the previous report's styles as baseline.
  // Compare controls of the same role and state only. Never capture labels or values.
  const styles = {};
  for (const [family, selector] of Object.entries(config.families || {})) {
    const elements = Array.from(scope?.querySelectorAll(selector) || []).filter(visible);
    if (!elements.length) issues.push(family + " · 未找到用于对照的控件");
    elements.forEach((el, index) => {
      const s = getComputedStyle(el);
      const measured = { height: round(el.getBoundingClientRect().height) };
      for (const key of [
        "fontFamily",
        "fontSize",
        "fontWeight",
        "lineHeight",
        "borderRadius",
        "paddingInlineStart",
        "paddingInlineEnd",
        "borderWidth",
        "borderColor",
        "backgroundColor",
        "color",
      ])
        measured[key] = s[key];
      if (!index) styles[family] = measured;
      const expected = config.baseline?.[family] || styles[family];
      for (const [key, value] of Object.entries(expected)) {
        if (measured[key] !== value)
          issues.push(
            family + "[" + index + "] · " + key + " 应为 " + value + "，测得 " + measured[key],
          );
      }
    });
  }
  return {
    width,
    pageOverflow,
    whitespace,
    workspaceIssues,
    controls,
    controlIssues,
    rows,
    rowIssues,
    bands,
    relations,
    layoutIssues,
    styles,
    surfaces,
    issues,
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = auditGeometry;
