// Align readouts inside the actual plot, independently of the card and viewport breakpoints.
// Keep the whole hit column clear when possible. In a narrow plot, use gaps between its marks.
window.placeChartHint = function ({ trigger, tip, plot, marks = [] }) {
  const rect = node => node.getBoundingClientRect();
  const area = rect(plot), column = rect(trigger);
  const center = column.left + column.width / 2;
  const dots = Array.from(marks, rect).filter(r => r.width && r.height);
  const left = Math.min(center - 8, column.left, ...dots.map(r => r.left)) - 4;
  const right = Math.max(center + 8, column.right, ...dots.map(r => r.right)) + 4;
  tip.style.removeProperty("translate");
  tip.removeAttribute("data-compact");
  let box = rect(tip);
  if (!box.width || !box.height) return;
  const space = Math.max(area.right - right, left - area.left);
  if (space < box.width || box.height > area.height) {
    tip.setAttribute("data-compact", "");
    box = rect(tip);
  }
  const top = Math.max(area.top, 0);
  const bottom = Math.min(area.bottom, innerHeight);
  const start = bottom - top >= box.height ? top : area.top;
  const end = bottom - top >= box.height ? bottom : area.bottom;
  let x, y;
  if (space >= box.width) {
    x = area.right - right >= box.width ? right : left - box.width;
    y = Math.min(start + 6, end - box.height);
  } else {
    x = Math.max(area.left, Math.min(center - box.width / 2, area.right - box.width));
    let edge = start, gap = -Infinity;
    for (const dot of [...dots.sort((a, b) => a.top - b.top), { top: end }]) {
      const height = Math.min(end, dot.top) - edge;
      if (height > gap) {
        gap = height;
        y = edge + (height - box.height) / 2;
      }
      edge = Math.max(edge, dot.bottom);
    }
    y = Math.max(start, Math.min(y, end - box.height));
  }
  tip.style.translate = (x - box.left) + "px " + (y - box.top) + "px";
};

// Delegation survives filtering, switching series and rebuilding the chart.
// The last input owns the readout. On exit, restore a still-focused or hovered column.
window.bindChartHint = function ({ trigger, tip, plot, marks }) {
  let active, muted;
  function place() {
    const bubble = active?.querySelector(tip);
    if (bubble && active.isConnected) {
      window.placeChartHint({
        trigger: active, tip: bubble, plot: active.closest(plot),
        marks: marks ? active.querySelectorAll(marks) : [],
      });
    }
  }
  const resize = new ResizeObserver(place);
  function update(event) {
    const target = event.target.closest?.(trigger);
    if (!target || target.contains(event.relatedTarget)) return;
    const frame = target.closest(plot);
    if (!frame) return;
    const hovered = frame.querySelector(":is(" + trigger + "):hover");
    const focused = frame.querySelector(":is(" + trigger + "):focus-visible");
    const current = event.type === "focusin" ? focused || hovered : hovered || focused;
    muted?.style.removeProperty("visibility");
    muted = current && hovered && focused && hovered !== focused
      ? (current === hovered ? focused : hovered).querySelector(tip)
      : null;
    if (muted) muted.style.visibility = "hidden";
    active = current;
    resize.disconnect();
    if (current) {
      place();
      resize.observe(frame);
    }
  }
  for (const name of ["pointerover", "pointerout", "focusin", "focusout"]) {
    document.addEventListener(name, update);
  }
};
