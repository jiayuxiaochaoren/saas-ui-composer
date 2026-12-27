// Pass to page.evaluate inside the document that owns the control.
// Read-only. The caller drives real input and chooses the marks that must stay visible.
function auditInteraction({
  target, index = 0, expect, maxAlpha, minContrast, previous, tolerance = 1,
  overlay, passive = false, marks, protect, avoidTarget = false, cleared = false, edges,
}) {
  if (!target || !Number.isInteger(index) || index < 0) throw Error("请指定目标和有效序号");
  const issues = [];
  const id = target + "[" + index + "]";
  const el = document.querySelectorAll(target)[index];
  const rect = node => node.getBoundingClientRect();
  const visible = node => {
    if (!node || !rect(node).width || !rect(node).height) return false;
    if (getComputedStyle(node).visibility !== "visible") return false;
    for (let n = node; n; n = n.parentElement)
      if (Number(getComputedStyle(n).opacity) === 0) return false;
    return true;
  };
  if (!visible(el)) return { issues: [id + " · 未找到可见目标"] };
  if (expect && !el.matches(expect)) issues.push(id + " · 未进入 " + expect);
  const box = rect(el).toJSON();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  const hit = document.elementFromPoint(x, y);
  if (!hit || !el.contains(hit)) issues.push(id + " · 中心被遮挡或未进入视口");
  if (previous && ["x", "y", "width", "height"].some(k => Math.abs(previous[k] - box[k]) > tolerance))
    issues.push(id + " · 命中区位移或变形");

  const style = getComputedStyle(el);
  // A thumbnail in the next row can steal clicks along just one edge while
  // leaving the centre intact. Sample the straight segments, not round corners.
  let edgeSamples = 0;
  if (edges ?? el.matches('input:focus,textarea:focus,select:focus,[role="searchbox"]:focus')) {
    const radius = Math.max(...["TopLeft", "TopRight", "BottomLeft", "BottomRight"]
      .map(key => style["border" + key + "Radius"])
      .map(value => value.includes("%") ? Infinity : parseFloat(value) || 0));
    const inset = Math.max(4, Math.min(radius, box.width / 2, box.height / 2));
    const test = (px, py) => {
      if (px < 0 || py < 0 || px >= innerWidth || py >= innerHeight) return false;
      edgeSamples++;
      const touched = document.elementFromPoint(px, py);
      if (el.contains(touched) ||
          (touched?.closest("label")?.control === el && !touched.closest("button,a[href],[role=button]")))
        return false;
      for (let p = el.parentElement; p; p = p.parentElement) {
        const s = getComputedStyle(p), b = rect(p);
        if ((s.overflowX !== "visible" && (px < b.left || px >= b.right)) ||
            (s.overflowY !== "visible" && (py < b.top || py >= b.bottom))) return false;
      }
      return true;
    };
    for (const horizontal of [true, false]) {
      const length = horizontal ? box.width : box.height;
      if (length < 6) continue;
      const pad = Math.min(inset, length / 2);
      const count = Math.min(48, Math.max(1, Math.ceil((length - 2 * pad) / 20)));
      for (let i = 0; i <= count; i++) {
        const step = pad + (length - 2 * pad) * i / count;
        const covered = horizontal
          ? test(box.left + step, box.top + 2) || test(box.left + step, box.bottom - 2)
          : test(box.left + 2, box.top + step) || test(box.right - 2, box.top + step);
        if (covered) {
          issues.push(id + (horizontal ? " · 上下边缘被遮挡" : " · 左右边缘被遮挡"));
          break;
        }
      }
    }
  }
  if (maxAlpha != null || minContrast != null) {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    function pixel(color) {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      return ctx.getImageData(0, 0, 1, 1).data;
    }
    // Only apply this rule to independent hit layers above artwork, never to normal buttons.
    if (maxAlpha != null) {
      for (const pseudo of [null, "::before", "::after"]) {
        const s = pseudo ? getComputedStyle(el, pseudo) : style;
        if (pseudo && (["none", "normal"].includes(s.content) || s.display === "none" ||
          s.visibility !== "visible" || parseFloat(s.width) < box.width * .8 ||
          parseFloat(s.height) < box.height * .8)) continue;
        const alpha = pixel(s.backgroundColor)[3] / 255;
        if (Number(s.opacity) > 0 && (alpha * Number(s.opacity) > maxAlpha + 1 / 255 || s.backgroundImage !== "none"))
          issues.push(id + (pseudo || "") + " · 热区背景可能遮住底图");
      }
    }
    if (minContrast != null) {
      function lum(rgb) {
        return [.2126, .7152, .0722].reduce((sum, weight, i) => {
          const c = rgb[i] / 255;
          return sum + weight * (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
        }, 0);
      }
      const fg = pixel(style.color), bg = pixel(style.backgroundColor);
      if (fg[3] < 255 || bg[3] < 255 || style.backgroundImage !== "none")
        issues.push(id + " · 需核对合成后的实际颜色");
      else {
        const a = lum(fg), b = lum(bg);
        if ((Math.max(a, b) + .05) / (Math.min(a, b) + .05) < minContrast)
          issues.push(id + " · 文字与交互底色对比不足");
      }
    }
  }

  if (overlay) {
    const bubbles = Array.from(document.querySelectorAll(overlay)).filter(visible);
    if (bubbles.length !== (cleared ? 0 : 1))
      issues.push(overlay + " · 可见浮层数量异常 " + bubbles.length);
    const keep = avoidTarget ? [el] : [];
    if (!cleared) {
      for (const [root, selector] of [[el, marks], [document, protect]]) {
        if (!selector) continue;
        const found = Array.from(root.querySelectorAll(selector)).filter(visible);
        if (!found.length) issues.push(selector + " · 未找到要保护的内容");
        keep.push(...found);
      }
    }
    for (const node of bubbles) {
      const r = rect(node);
      if (passive && [node, ...node.querySelectorAll("*")].some(n => getComputedStyle(n).pointerEvents !== "none"))
        issues.push(overlay + " · 只读提示拦截指针");
      if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)
        issues.push(overlay + " · 浮层超出视口");
      for (let n = node; n.parentElement; n = n.parentElement) {
        if (n.matches(":popover-open,dialog:modal")) break;
        const parent = n.parentElement, s = getComputedStyle(parent), p = rect(parent);
        if ((s.overflowX !== "visible" && (r.left < p.left - 1 || r.right > p.right + 1)) ||
            (s.overflowY !== "visible" && (r.top < p.top - 1 || r.bottom > p.bottom + 1))) {
          issues.push(overlay + " · 浮层可能被父容器裁切");
          break;
        }
      }
      for (const other of keep) {
        const p = rect(other);
        if (Math.min(r.right, p.right) > Math.max(r.left, p.left) &&
            Math.min(r.bottom, p.bottom) > Math.max(r.top, p.top)) {
          issues.push(overlay + " · 遮挡当前数据或操作");
          break;
        }
      }
    }
  }
  return { box, issues, edgeSamples };
}

if (typeof module !== "undefined" && module.exports) module.exports = auditInteraction;
