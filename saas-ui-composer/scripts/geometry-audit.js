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

  // Match an ordinary selector inside each open root. Use "host >>> control"
  // for an explicit boundary. Do not silently fall back to a page-wide match.
  function deepAll(container, selector, includeOpen = true) {
    if (!container || typeof selector !== "string" || !selector.trim()) return [];
    let matches = [container];
    try {
      for (const [index, part] of selector.split(/\s*>>>\s*/).entries()) {
        const hits = new Set();
        const search = node => {
          for (const hit of node.querySelectorAll(part)) hits.add(hit);
          if (!includeOpen && !index) return;
          if (node.shadowRoot) search(node.shadowRoot);
          for (const child of node.querySelectorAll("*")) if (child.shadowRoot) search(child.shadowRoot);
        };
        matches.forEach(search);
        matches = Array.from(hits);
      }
    } catch { return []; }
    return matches.filter(visible);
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
  const modals = deepAll(document,
    CSS.supports("selector(dialog:modal)") ? "dialog:modal" : "dialog[open]",
  );
  const modal = modals.find((el) => {
    const b = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
  }) || modals.at(-1);
  const scope = config.scope ? deepAll(document, config.scope)[0] : modal || document;
  if (!scope) issues.push("未找到指定的控件范围");
  const selectors = 'select:not([multiple]), [role="combobox"], [data-select-trigger], .oe-editor[data-oe=select] > .oe-trigger';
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
  const candidates = deepAll(scope, marked);
  if (config.rows && !candidates.length) rowIssues.push("未找到可见的指定操作行");
  const declared = candidates.length;
  if (config.discoverRows) {
    const controls = 'button,a[href],summary,[role="button"],[role="menuitem"],[role="option"]';
    for (const el of deepAll(scope, controls)) {
      if (candidates.includes(el) || !el.parentElement || !el.textContent.trim())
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

  // Discover content, not template class names. In particular a product photo
  // may be painted on a nested empty <i> or inside an open shadow root.
  const boundaryIssues = [];
  const boundaryChecks = { containers: 0, rows: 0, fields: 0, edgeSamples: 0, insets: 0 };
  const insetRows = [];
  // Measure rendered slots, not declared padding. Negative margins, translated
  // children and narrow container overrides can all defeat a padding rule.
  function auditInsets(container) {
    const trend = ".measures > button,[data-metric-row]";
    const rank = ".ranked > button,[data-ranking-row]";
    const explicit = trend + "," + rank + ",.by-channel > button,[data-action-row],[data-inset-row]";
    const controls = explicit + ',button[aria-pressed],[role="option"],[role="tab"],[role="button"][aria-pressed]';
    for (const el of deepAll(container, controls)) {
      const css = getComputedStyle(el), box = el.getBoundingClientRect();
      const boxes = contentRects(el);
      // Discover split-label/value choices without treating compact toggles,
      // full-bleed charts or a single centred icon as a list row.
      if (!el.matches(explicit) && !(box.width >= 120 && box.height >= 32 && box.height <= 120 &&
          boxes.length >= 2 && css.justifyContent === "space-between" &&
          css.flexDirection.startsWith("row") && css.display.includes("flex") &&
          box.width >= (el.parentElement?.clientWidth || 0) * .86)) continue;
      const kind = el.matches(trend) ? "metric" : el.matches(rank) ? "ranking" :
        el.matches(".by-channel > button") ? "legend" : "action";
      const id = kind + "[" + insetRows.length + "]";
      if (!boxes.length) {
        boundaryIssues.push(id + " · 未找到可测量的行内容");
        continue;
      }
      const left = Math.min(...boxes.map(b => b.left)) - box.left;
      const right = box.right - Math.max(...boxes.map(b => b.right));
      const rtl = css.direction === "rtl";
      const start = round(rtl ? right : left), end = round(rtl ? left : right);
      const top = round(Math.min(...boxes.map(b => b.top)) - box.top);
      const bottom = round(box.bottom - Math.max(...boxes.map(b => b.bottom)));
      const horizontal = css.display.includes("flex") && css.flexDirection.startsWith("row") &&
        css.justifyContent === "space-between" && boxes.length > 1 &&
        Math.max(...boxes.map(b => b.top)) < Math.min(...boxes.map(b => b.bottom));
      let owner = el;
      while (owner && !owner.dataset?.region) owner = owner.parentElement || owner.getRootNode().host;
      const sample = {kind, region:owner?.dataset.region || null, start, end, top, bottom,
        width:round(box.width), height:round(box.height), hover:el.matches(":hover"),
        pressed:el.matches('[aria-pressed=true],[aria-selected=true],[aria-current]:not([aria-current=false])'),
        focused:el.matches(":focus-visible"), disabled:el.matches(":disabled,[aria-disabled=true]"), issues:[]};
      insetRows.push(sample);
      boundaryChecks.insets++;
      if (Math.min(start,end) < 7.5 || Math.min(top,bottom) < 3.5)
        sample.issues.push("行内容贴边，左右 " + start + "/" + end + "px，上下 " + top + "/" + bottom + "px");
      if (horizontal && Math.abs(start-end) > 2)
        sample.issues.push("分列内容两侧留白失衡 " + start + "/" + end + "px");
      for (const issue of sample.issues) boundaryIssues.push(id + " · " + issue);
    }
  }
  const dialogSelector = 'dialog[open],[role="dialog"],[role="alertdialog"]';
  const openPopover = CSS.supports("selector(:popover-open)") ? "[popover]:popover-open" : null;
  if (scope && config.autoBoundaries !== false) {
    const dialogs = scope.matches?.(dialogSelector)
      ? [scope] : deepAll(scope, dialogSelector);
    // A top-layer picker nested in a modal has its own clip and hit targets.
    if (openPopover && dialogs[0]===scope)
      dialogs.push(...deepAll(scope,openPopover+'[role="dialog"]'));
    // A visible overlay intentionally blocks the page behind it.
    if (dialogs.length) dialogs.forEach(scanBoundaries);
    else if (config.autoBoundaries) scanBoundaries(scope);
  }
  issues.push(...boundaryIssues);

  function scanBoundaries(container) {
    boundaryChecks.containers++;
    auditInsets(container);
    const inDialog = container.matches?.(dialogSelector);
    const viewport = { left: 0, top: 0, right: width, bottom: window.innerHeight };
    const field = 'input:not([type="hidden"],[type="radio"],[type="checkbox"],[type="range"]),textarea,select,[role="searchbox"],[role="textbox"],[contenteditable="true"]';
    const row = 'button,a[href],summary,li,tr,[role="option"],[role="listitem"],[role="row"],[role="menuitem"],[role="button"],[data-action-row],[data-inset-row]';
    const records = [];
    const name = (el) => el.localName + "[" + records.length + "]";
    const intersect = (a, b, x = true, y = true) => ({
      left: x ? Math.max(a.left, b.left) : a.left,
      right: x ? Math.min(a.right, b.right) : a.right,
      top: y ? Math.max(a.top, b.top) : a.top,
      bottom: y ? Math.min(a.bottom, b.bottom) : a.bottom,
    });
    const painted = (r) => r.right - r.left > 1 && r.bottom - r.top > 1;
    if (inDialog) {
      const b = container.getBoundingClientRect();
      if (b.left < -1 || b.right > width + 1 || b.top < -1 || b.bottom > innerHeight + 1)
        boundaryIssues.push("弹窗超出视口");
      if (container.scrollWidth > container.clientWidth + 1)
        boundaryIssues.push("弹窗横向溢出 " + (container.scrollWidth - container.clientWidth) + "px");
      if (container.scrollHeight > container.clientHeight + 1 &&
          !/auto|scroll/.test(getComputedStyle(container).overflowY))
        boundaryIssues.push("弹窗内容超高且不能纵向滚动");
    }

    // Probe actual click owners near the perimeter. Skip rounded corners,
    // offscreen points, scroll clips and the field's own label/accessories.
    function probe(rec) {
      const { el, box, area, id } = rec;
      if (el.matches(":disabled") || getComputedStyle(el).pointerEvents === "none") return;
      const css = getComputedStyle(el);
      const radius = Math.max(...["TopLeft", "TopRight", "BottomLeft", "BottomRight"]
        .map(key => css["border" + key + "Radius"])
        .map(value => value.includes("%") ? Infinity : num(value)));
      const inset = Math.max(4, Math.min(radius, box.width / 2, box.height / 2));
      const test = (x, y) => {
        if (x < area.left || x >= area.right || y < area.top || y >= area.bottom) return false;
        let hit = document.elementFromPoint(x, y);
        // At a fractional viewport edge engines may round a subpixel out of the window.
        if (!hit && (x >= window.innerWidth - .5 || y >= window.innerHeight - .5)) return false;
        boundaryChecks.edgeSamples++;
        while (hit?.shadowRoot?.elementFromPoint && hit !== el) {
          const child = hit.shadowRoot.elementFromPoint(x, y);
          if (!child || child === hit) break;
          hit = child;
        }
        if (el.contains(hit) ||
            (hit?.closest("label")?.control === el && !hit.closest("button,a[href],[role=button]")))
          return false;
        // Skip only the points actually covered by a different open popover.
        // Keep testing controls inside it and all other points on the field.
        if (openPopover) {
          const popup = hit?.closest(openPopover);
          if (popup && !popup.contains(el)) return false;
        }
        // An unfocused field can scroll behind an intentional sticky header.
        if (!el.matches(":focus")) {
          for (let p = hit; p && !p.contains(el); p = p.parentElement) {
            const position = getComputedStyle(p).position;
            if (position === "sticky" || (position === "fixed" && p.matches("header,footer"))) return false;
          }
        }
        return true;
      };
      for (const horizontal of [true, false]) {
        const length = horizontal ? box.width : box.height;
        if (length < 6) continue;
        const offset = Math.min(inset, length / 2);
        const steps = Math.min(48, Math.max(1, Math.ceil((length - 2 * offset) / 20)));
        for (let i = 0; i <= steps; i++) {
          const pos = offset + (length - 2 * offset) * i / steps;
          const blocked = horizontal
            ? test(box.left + pos, box.top + 2) || test(box.left + pos, box.bottom - 2)
            : test(box.left + 2, box.top + pos) || test(box.right - 2, box.top + pos);
          if (blocked) {
            boundaryIssues.push(id + " · 输入控件边缘被遮挡，点击可能命中其他对象");
            return;
          }
        }
      }
    }

    function measure(rec, r) {
      if (!painted(r)) return;
      const b = rec.box;
      const exceed = Math.max(b.top - r.top, r.bottom - b.bottom, b.left - r.left, r.right - b.right);
      if (exceed <= 1) return;
      rec.excess = Math.max(rec.excess, exceed);
      rec.pieces.push(r);
    }
    function visit(el, clip, owner, sticky) {
      if (el.matches("script,style,template,[hidden],[inert]")) return;
      if (el !== container && el.matches(dialogSelector)) return;
      const css = getComputedStyle(el);
      if (css.display === "none" || css.visibility !== "visible" || +css.opacity === 0) return;
      // aria-hidden alone is not a visibility hint. Product thumbnails may
      // rely on the adjacent product name for accessible text.
      if (css.pointerEvents === "none" &&
          (el.matches('[role="presentation"],[role="none"],[data-decoration]') ||
           (el.matches('[aria-hidden="true"]') && ["absolute", "fixed"].includes(css.position)))) return;
      const box = el.getBoundingClientRect();
      if (["sticky", "fixed"].includes(css.position)) sticky = el;
      if (css.position === "fixed") clip = viewport;
      const area = intersect(box, clip);
      const isField = el.matches(field);
      if (painted(area) && (isField || (el.matches(row) && (inDialog || (box.width >= 80 && box.height >= 20))))) {
        owner = { el, box, area, id: name(el), sticky, isField, parent: owner, excess: 0, pieces: [area] };
        records.push(owner);
        if (isField) {
          boundaryChecks.fields++;
          const extent = num(css.outlineWidth) + num(css.outlineOffset);
          if (el.matches(":focus") && extent > 0 && !["none", "auto"].includes(css.outlineStyle) &&
              css.outlineColor !== "rgba(0, 0, 0, 0)") {
            owner.ring = {
              top: box.top - extent, bottom: box.bottom + extent,
              left: box.left - extent, right: box.right + extent,
            };
            const r = owner.ring;
            if (r.top < clip.top - 0.5 || r.bottom > clip.bottom + 0.5 ||
                r.left < clip.left - 0.5 || r.right > clip.right + 0.5)
              boundaryIssues.push(owner.id + " · 聚焦轮廓可能被容器裁切");
          }
          probe(owner);
          return;
        }
        boundaryChecks.rows++;
      } else if (owner && painted(area) && (
        el.matches('img,video,[role="img"]') || css.backgroundImage.includes("url(") ||
        (!el.childNodes.length && css.backgroundColor !== "rgba(0, 0, 0, 0)" && box.width >= 16)
      )) measure(owner, area);

      // Only visible content contributes. Nested scroll panes, masks and
      // truncation slots clip descendants independently along each axis.
      if (css.overflowX !== "visible" || css.overflowY !== "visible")
        clip = intersect(clip, box, css.overflowX !== "visible", css.overflowY !== "visible");
      if (!painted(clip) || el.matches("svg,canvas,select,textarea")) return;
      for (const node of (el.shadowRoot || el).childNodes) {
        if (node.nodeType === 1) visit(node, clip, owner, sticky);
        else if (owner && node.nodeType === 3 && node.textContent.trim()) {
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const r of range.getClientRects()) measure(owner, intersect(r, clip));
        }
      }
    }
    visit(container === document ? document.documentElement : container, viewport, null, null);
    for (const rec of records) {
      rec.top = Math.min(...rec.pieces.map(r => r.top));
      rec.bottom = Math.max(...rec.pieces.map(r => r.bottom));
      if (rec.excess)
        boundaryIssues.push(rec.id + " · 行内容越界 " + round(rec.excess) + "px");
    }
    // Compare neighbouring rows and controls, never a row with its own child.
    const nested = (a, b) => {
      for (let p = a.parent; p; p = p.parent) if (p === b) return true;
      return false;
    };
    for (const focused of records.filter(r => r.ring)) {
      for (const other of records) {
        if (focused === other || focused.sticky !== other.sticky || nested(focused, other)) continue;
        if (other.pieces.some(r => painted(intersect(focused.area, r)))) continue;
        if (other.pieces.some(r => painted(intersect(focused.ring, r))))
          boundaryIssues.push(focused.id + " · 聚焦轮廓与 " + other.id + " 重叠");
      }
    }
    records.sort((a, b) => a.top - b.top);
    for (let i = 0; i < records.length; i++) {
      const a = records[i];
      for (let j = i + 1; j < records.length && records[j].top < a.bottom - 1; j++) {
        const b = records[j];
        if (a.sticky !== b.sticky || nested(a, b) || nested(b, a)) continue;
        let depth = 0;
        for (const x of a.pieces) for (const y of b.pieces) {
          const r = intersect(x, y);
          depth = Math.max(depth, Math.min(r.right - r.left, r.bottom - r.top));
        }
        if (depth > 1)
          boundaryIssues.push(a.id + " 与 " + b.id +
            (a.isField || b.isField ? " · 输入区重叠 " : " · 相邻行重叠 ") + round(depth) + "px");
      }
    }
  }
  // Probe the painted container and its stable content slots. Match the same elements
  // in DOM order across states, at a constant scroll position and viewport.
  const surfaces = {};
  for (const [name, rule] of Object.entries(config.surfaces || {})) {
    const targets = deepAll(scope, rule.selector);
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
  const layoutIssues = [], bands = {}, bandChecks = {}, relations = {};
  // "host >>> selector" scopes a lookup to that host, including its nested open
  // shadow trees. A missing or ambiguous target is never treated as aligned.
  function single(selector, label) {
    const matches = deepAll(scope, selector, false);
    if (matches.length === 1) return matches[0];
    layoutIssues.push(label + " · 需要一个可见目标，实际 " + matches.length);
    return null;
  }
  // Read the actual alphabetic baseline, not the bottom of a text box. A zero-size
  // inline block has its bottom at the line baseline. Reject disturbed measurements
  // (e.g. wrapping, generated slots) and always restore the original text node.
  function baseline(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!node.textContent.trim() || !parent || parent.matches("script,style,svg *") ||
          parent.isContentEditable || !visible(parent)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const before = range.getClientRects()[0];
      if (!before?.width || !before.height) continue;
      const marker = document.createElement("span");
      marker.style.cssText = "all:initial!important;display:inline-block!important;width:0!important;height:0!important;vertical-align:baseline!important;overflow:hidden!important";
      const wrapper = /flex|grid/.test(getComputedStyle(parent).display) ? document.createElement("span") : null;
      if (wrapper) {
        wrapper.style.cssText = "all:unset!important";
        node.before(wrapper);
        wrapper.append(node);
      }
      try {
        node.before(marker);
        const y = marker.getBoundingClientRect().bottom;
        range.selectNodeContents(node);
        const after = range.getClientRects()[0];
        return after && Math.abs(before.top-after.top) < .5 && Math.abs(before.left-after.left) < .5 &&
          y >= before.top && y <= before.bottom ? y : null;
      } finally {
        marker.remove();
        if (wrapper) wrapper.replaceWith(node);
      }
    }
    return null;
  }
  function paintedCard(el) {
    const css = getComputedStyle(el);
    return css.backgroundImage !== "none" || !/^(?:transparent|rgba\([^)]*,\s*0\)|.*\/\s*0%?\))$/.test(css.backgroundColor);
  }
  for (const [name, rule] of Object.entries(config.bands || {})) {
    const record = bandChecks[name] = {status:"untested",width,points:{},
      selectors:rule?.selectors,container:rule?.container??null,surface:rule?.surface===true};
    const edges = rule?.edges ?? ["top"];
    const selectors = rule?.selectors;
    if (!Array.isArray(selectors) || selectors.length < 2 || !Array.isArray(edges) ||
        !edges.length || !edges.every(k=>["top","bottom","left","right","centerY","baseline"].includes(k))) {
      layoutIssues.push(name + " · 请指定至少两个区域和有效的对齐边");
      continue;
    }
    if (rule.container) {
      const container = single(rule.container, name+" · 断点容器");
      if (!container) continue;
      const css = getComputedStyle(container);
      record.width = container.getBoundingClientRect().width -
        ["paddingLeft","paddingRight","borderLeftWidth","borderRightWidth"].reduce((s,k)=>s+num(css[k]),0);
    }
    if (record.width < (rule.minWidth ?? 0) || record.width > (rule.maxWidth ?? Infinity)) {
      record.status = "skipped";
      continue;
    }
    const elements = selectors.map((selector, i) => single(selector, name + "[" + i + "]"));
    if (elements.includes(null)) continue;
    if (new Set(elements).size !== elements.length) {
      layoutIssues.push(name + " · 对齐区域重复");
      continue;
    }
    if (rule.surface && !elements.every(paintedCard)) {
      layoutIssues.push(name + " · 目标中含透明外壳，需定位实际着色面");
      continue;
    }
    const rects = elements.map(el=>el.getBoundingClientRect());
    record.status = "passed";
    const distances = bands[name] = {};
    for (const edge of edges) {
      const coords = edge === "baseline" ? elements.map(baseline) :
        rects.map(r=>edge === "centerY" ? r.top+r.height/2 : r[edge]);
      if (!coords.every(Number.isFinite)) {
        record.status = "untested";
        layoutIssues.push(name + " · 未测得可靠的文字基线，请定位直接包含读数的元素");
        continue;
      }
      record.points[edge] = coords;
      const spread = Math.max(...coords) - Math.min(...coords);
      distances[edge] = round(spread);
      if (spread > Math.min(1,rule.tolerance ?? 1)) {
        if (record.status !== "untested") record.status = "failed";
        layoutIssues.push(name + " · " + edge + " 错位 " + round(spread) + "px");
      }
    }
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
    boundaryChecks,
    insetRows,
    boundaryIssues,
    bands,
    bandChecks,
    relations,
    layoutIssues,
    styles,
    surfaces,
    issues,
  };
}

// Validate alignment plans before opening a page. Recompute distances from the
// original CSS coordinates in the saved sample even when its issues were cleared.
function validateBands(bands) {
  if (!bands || typeof bands !== "object" || Array.isArray(bands) || !Object.keys(bands).length)
    return ["请声明至少一个对齐组"];
  const issues = [];
  const selector = s => typeof s==="string" && s.split(">>>").every(part=>part.trim());
  for (const [name,r] of Object.entries(bands)) {
    const edges = r?.edges ?? ["top"];
    if (!name.trim() || ["__proto__","constructor","prototype"].includes(name) ||
        !Array.isArray(r?.selectors) || r.selectors.length<2 || !r.selectors.every(selector) ||
        new Set(r.selectors.map(s=>s.trim())).size!==r.selectors.length ||
        !Array.isArray(edges) || !edges.length ||
        !edges.every(k=>["top","bottom","left","right","centerY","baseline"].includes(k)) ||
        (r.container != null && !selector(r.container)) ||
        (r.surface != null && typeof r.surface !== "boolean") ||
        ![r.minWidth??0,r.maxWidth??0,r.tolerance??1].every(n=>Number.isFinite(n)&&n>=0) ||
        (r.minWidth??0)>(r.maxWidth??Infinity) || (r.tolerance??1)>1)
      issues.push(name+" · 对齐组需要不同的选择器、有效的边和断点，容差不得大于 1px");
  }
  return issues;
}
function reviewBands(bands,layout) {
  const issues = validateBands(bands);
  if (issues.length) return issues;
  if (!Array.isArray(layout?.layoutIssues) || !layout.bandChecks || !layout.bands)
    return ["未取得卡面与对齐线的实测结果"];
  issues.push(...layout.layoutIssues);
  for (const [name,rule] of Object.entries(bands)) {
    const sample = layout.bandChecks[name];
    if (!Number.isFinite(sample?.width) || sample.width<=0) {
      issues.push(name+" · 缺少有效的实测宽度");
      continue;
    }
    if (sample.surface!==(rule.surface===true) || sample.container!==(rule.container??null) ||
        JSON.stringify(sample.selectors)!==JSON.stringify(rule.selectors)) {
      issues.push(name+" · 测量目标与当前对齐计划不符");
      continue;
    }
    const skip = sample.width < (rule.minWidth??0) || sample.width > (rule.maxWidth??Infinity);
    if (skip && sample.status==="skipped") continue;
    if (skip || sample.status!=="passed") {
      issues.push(name+" · 对齐未测、未通过或不符合断点规则");
      continue;
    }
    for (const edge of rule.edges??["top"]) {
      const points = sample.points?.[edge];
      if (!Array.isArray(points) || points.length!==rule.selectors.length || !points.every(Number.isFinite)) {
        issues.push(name+" · "+edge+" 缺少实测坐标");
        continue;
      }
      const spread = Math.max(...points)-Math.min(...points);
      if (spread>(rule.tolerance??1) || Math.round(spread*10)/10!==layout.bands[name]?.[edge])
        issues.push(name+" · "+edge+" 超出容差或与原始坐标不符");
    }
  }
  return [...new Set(issues)];
}

if (typeof module !== "undefined" && module.exports)
  module.exports = Object.assign(auditGeometry,{validateBands,reviewBands});
