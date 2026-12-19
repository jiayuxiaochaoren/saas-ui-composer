"use strict";
// Pass a stable chart key, a viewport anchor, a reveal, and the selector for its marks.
// Chart text, hit targets, reference axes and the data itself always have their final values.
const orbitChartIntro = (() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  const seen = new Set();
  const pending = new Map();
  const playing = new Map();
  const startEdges = { trace: "0 100% 0 0", rise: "100% 0 0 0", drop: "0 0 100% 0" };
  // Sweep a mask instead of modifying the proportions or the stroke dashes of the pie.
  const perimeter = [
    "50% 0%",
    "100% 0%",
    "100% 50%",
    "100% 100%",
    "50% 100%",
    "0% 100%",
    "0% 50%",
    "0% 0%",
    "50% 0%",
  ];
  const sweep = perimeter.map((point, index) => ({
    clipPath: "polygon(50% 50%," + perimeter.map((p, j) => (j < index ? p : point)).join(",") + ")",
  }));

  // A group of chart marks or digits shares one lifetime, including early cancellation.
  function group(root, cleanup) {
    const run = { animations: new Set(), cleanup };
    playing.set(root, run);
    return (animation, id) => {
      animation.id = id;
      run.animations.add(animation);
      animation.onfinish = animation.oncancel = () => {
        run.animations.delete(animation);
        if (!run.animations.size && playing.get(root) === run) stop(root);
      };
    };
  }
  function stop(root) {
    const run = playing.get(root);
    if (!run) return;
    playing.delete(root);
    for (const a of run.animations) a.cancel();
    run.cleanup?.();
  }
  function stopAll() {
    for (const root of playing.keys()) stop(root);
  }
  function unwatch(root) {
    observer?.unobserve(root);
    pending.delete(root);
  }
  // Only opt in short, formatted KPI values. The text, event target and line box stay put.
  function number(root, key, roll) {
    const source = root.firstChild;
    if (source?.nodeType !== Node.TEXT_NODE || !/\d/.test(source.data)) return;
    const span = () => document.createElement("span");
    const figure = span(),
      original = span(),
      layer = span();
    figure.className = "orbit-figure";
    original.dataset.original = "";
    layer.setAttribute("aria-hidden", "true");
    figure.append(original, layer);
    const digits = [];
    for (const char of source.data) {
      const glyph = span();
      glyph.dataset.glyph = char;
      if (!/\d/.test(char)) {
        layer.append(glyph);
        continue;
      }
      const slot = span();
      slot.dataset.window = "";
      const steps = roll ? Math.min(Number(char), 3) : 0;
      glyph.dataset.roll = Array.from({ length: steps }, (_, i) =>
        Math.floor((Number(char) * i) / steps),
      ).join("\n");
      slot.append(glyph);
      layer.append(slot);
      digits.push({ glyph, steps });
    }
    source.replaceWith(figure);
    original.append(source);
    const track = group(root, () => {
      // Never put a stale value back after a rerender or a business update.
      if (figure.parentNode === root && source.parentNode === original) figure.replaceWith(source);
    });
    digits.forEach(({ glyph, steps }, index) => {
      const progress = index / Math.max(1, digits.length - 1);
      const animation = glyph.animate(
        [
          {
            transform: "translateY(" + (steps ? steps * 100 : 32) + "%)",
            opacity: steps ? 0.76 : 0.42,
          },
          { transform: "translateY(0)", opacity: 1 },
        ],
        {
          duration: roll ? 440 + progress * 130 : 310,
          easing: "cubic-bezier(.22,.54,.21,1)",
          delay: progress * 48,
          fill: "backwards",
        },
      );
      track(animation, "orbit-number-" + key);
    });
  }

  function enter(root) {
    const spec = pending.get(root);
    if (!spec || !root.isConnected || document.hidden) return;
    const { key, mode, selector } = spec;
    const marks = selector ? [...root.querySelectorAll(selector)] : null;
    unwatch(root);
    if (marks?.length === 0) return;
    seen.add(key);
    if (reduced.matches || root.matches(":focus-within") || root.closest("button:focus")) return;
    if (!marks) return number(root, key, mode === "roll");
    const track = group(root);
    marks.forEach((mark, i) => {
      const kind = typeof mode === "function" ? mode(mark) : mode;
      const frames =
        kind === "ring"
          ? sweep
          : [
              { clipPath: "inset(" + startEdges[kind] + ")", opacity: 0.42 },
              { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 },
            ];
      const animation = mark.animate(frames, {
        duration: kind === "ring" ? 560 : kind === "trace" ? 490 : 370,
        delay:
          kind === "rise" || kind === "drop"
            ? (Math.min(110, 14 * (marks.length - 1)) * i) / Math.max(1, marks.length - 1)
            : 0,
        fill: "backwards",
        easing: "cubic-bezier(.25,.62,.34,1)",
      });
      track(animation, "orbit-intro-" + key);
    });
  }
  const threshold = 0.18;
  const observer =
    typeof IntersectionObserver === "function" && Element.prototype.animate
      ? new IntersectionObserver(
          (entries) => {
            for (const { target, intersectionRatio } of entries) {
              if (!target.isConnected) unwatch(target);
              else if (intersectionRatio >= threshold) enter(target);
            }
          },
          { threshold },
        )
      : null;
  // Start above-the-fold marks before paint. Observe the remainder until scrolled into view.
  let frame;
  function schedule() {
    // The host may restore an anchor or scroll position on load.
    if (!frame && pending.size && document.readyState === "complete") {
      frame = requestAnimationFrame(watch);
    }
  }
  window.addEventListener("load", schedule, { once: true });
  function watch() {
    frame = 0;
    for (const root of pending.keys()) {
      if (!root.isConnected) {
        unwatch(root);
        continue;
      }
      const box = root.getBoundingClientRect();
      const w = Math.min(innerWidth, box.right) - Math.max(0, box.left);
      const h = Math.min(innerHeight, box.bottom) - Math.max(0, box.top);
      if (w > 0 && h > 0 && w * h >= box.width * box.height * threshold) enter(root);
      else if (seen.has(pending.get(root).key))
        unwatch(root); // A manual replay only affects visible charts.
      else observer.observe(root);
    }
  }
  reduced.addEventListener("change", stopAll);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAll();
    else schedule();
  });
  for (const event of ["focusin", "pointerdown", "pointermove"]) {
    document.addEventListener(
      event,
      ({ target }) => {
        for (const root of playing.keys()) {
          if (root.contains(target) || root.closest("button")?.contains(target)) stop(root);
        }
      },
      true,
    );
  }

  function attach(key, root, mode, selector, replay = false) {
    if (!observer) return;
    // A refresh can replace unvisited charts while a different period is selected.
    for (const [old, spec] of pending) if (spec.key === key || !old.isConnected) unwatch(old);
    if (!root || (!replay && seen.has(key))) return;
    stop(root);
    pending.set(root, { key, mode, selector });
    schedule();
  }
  attach.number = (key, root, { replay = false, roll = true } = {}) =>
    attach("value-" + key, root, roll ? "roll" : "settle", null, replay);

  // Releasing the old view must not erase the once-per-visit record.
  attach.dispose = () => {
    observer?.disconnect();
    pending.clear();
    stopAll();
  };
  return attach;
})();
