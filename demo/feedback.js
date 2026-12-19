"use strict";
// Non-blocking feedback on the changed element only. Never delay a commit or start on mount.
const orbitCue = (() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  const live = new Map();
  const motions = {
    value: [
      220,
      [
        { opacity: 0.48, translate: "0 3px" },
        { opacity: 1, translate: "none" },
      ],
    ],
    mark: [300, [{ scale: ".78", opacity: 0.65 }, { scale: "1.12", offset: 0.52 }, { scale: "1" }]],
    fill: [
      250,
      [
        { scale: "0 1", transformOrigin: "left" },
        { scale: "1 1", transformOrigin: "left" },
      ],
    ],
    ribbon: [
      460,
      [
        { scale: "1 1" },
        { scale: "1.035 .84", opacity: 0.72, offset: 0.36 },
        { scale: "1 1", opacity: 1 },
      ],
    ],
  };
  reduced.addEventListener("change", () => {
    if (reduced.matches) for (const animation of live.values()) animation.cancel();
  });
  return (el, key = "value") => {
    if (!el?.animate) return;
    live.get(el)?.cancel();
    if (reduced.matches) return;
    const [duration, frames] = motions[key];
    const animation = el.animate(frames, { duration, easing: "cubic-bezier(.23,.71,.19,1)" });
    animation.id = "orbit-" + key;
    live.set(el, animation);
    animation.onfinish = animation.oncancel = () => {
      if (live.get(el) === animation) live.delete(el);
    };
  };
})();
