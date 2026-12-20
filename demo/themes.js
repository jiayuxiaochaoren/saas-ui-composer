"use strict";
const orbitLook = (() => {
  const { themes } = OrbitThemes;
  const root = document.documentElement;
  const requested = new URLSearchParams(location.search).get("theme");
  const defaultTheme = "glass";
  let current = Object.hasOwn(themes, requested) ? requested : defaultTheme;
  let density = "normal";
  const classic = ["blue", "violet", "teal", "amber"];
  const main = Object.keys(themes).filter(k => !classic.includes(k));
  function swatch(key) {
    const { colors, tokens: t } = themes[key];
    return `<span class="orb-colors" aria-hidden="true">${[colors[0], colors[1] || t["chart-2"], colors[2] || t.primary].map((c) => `<i style="background:${c}"></i>`).join("")}</span>`;
  }
  function quick() {
    return `<div role="group" class="theme-quick" aria-label="业务主题">${main.map((k) => `<button class="theme-chip" title="${themes[k].name}" data-palette-choice="${k}" aria-label="${themes[k].name}" aria-pressed="${current === k}">${swatch(k)}</button>`).join("")}
    <button class="look-switch" data-do="appearance">${icon("Palette", 16)}<span data-look-name>${themes[current].name}</span>${icon("ChevronDown", 14)}</button></div>`;
  }
  function apply(key = current, save = false) {
    if (!Object.hasOwn(themes, key)) return;
    current = key;
    const { name, tokens, mode, colors, usage } = themes[key];
    for (const [token, value] of Object.entries(tokens)) root.style.setProperty("--" + token, value);
    root.style.colorScheme = mode;
    Object.assign(root.dataset, { density, palette: key, mode });
    document
      .querySelectorAll("[data-palette-choice]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.paletteChoice === key));
    document
      .querySelectorAll("[data-density-choice]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.densityChoice === density));
    document.querySelectorAll("[data-look-name]").forEach((el) => (el.textContent = name));
    document.querySelectorAll(".lib-signal[data-status]").forEach((el) => {
      el.querySelector("small").textContent = tokens[el.dataset.status];
    });
    if ($("#look-current"))
      $("#look-current").innerHTML =
        `${swatch(key)}<b>${name}</b><span>${colors.join(" · ")}</span><small>${usage}</small>`;
    if (save) {
      const url = new URL(location.href);
      url.searchParams.set("theme", current);
      try {
        history.replaceState(history.state, "", url);
      } catch {}
    }
  }
  function exportTokens() {
    const { name, mode, tokens } = themes[current];
    const css =
      `/* Orbit · ${name} */\n:root {\n  color-scheme: ${mode};\n` +
      Object.entries(tokens)
        .map(([k, v]) => `  --${k}: ${v};`)
        .join("\n") +
      "\n}\n";
    download(css, `orbit-${current}.css`, "text/css;charset=utf-8");
  }
  function preview(key) {
    const { tokens: t, name, colors } = themes[key];
    const highlight = t.primary;
    const sample = dailyAmounts.slice(-12);
    return `<button class="theme-choice" data-palette-choice="${key}" aria-pressed="${current === key}" title="${colors.join(" · ")}">
      <span class="theme-art" style="--art:${t.canvas};--paper:${t.surface};--paint:${t.primary};--text:${t.ink};--quiet:${t.muted};--frame:${t.line}">
       <span><small>本月回款</small><b>${currency(sumAmounts(receipts.filter((r) => r.day > -30)))}</b><i>${sample.map((h, i) => `<em style="height:${(h * 100) / Math.max(...sample)}%;background:${i === 11 ? highlight : i % 3 === 0 ? t["chart-2"] : t["chart-neutral"]}"></em>`).join("")}</i></span>
      </span><span class="theme-caption">${name}${icon("Check", 15)}</span></button>`;
  }
  function open() {
    dialog(
      "外观设置",
      `<div class="look-body">
    <div class="look-controls"><div id="look-current" aria-live="polite"></div><div class="segmented" role="group" aria-label="信息密度">${[
      ["normal", "Rows3", "舒适"],
      ["compact", "Rows4", "紧凑"],
    ]
      .map(([k, ic, label]) => `<button data-density-choice="${k}">${icon(ic, 15)}${label}</button>`)
      .join("")}</div></div>
    ${[
      ["深色", main.filter(k => themes[k].mode === "dark"), "Moon"],
      ["浅色", main.filter(k => themes[k].mode === "light"), "Sun"],
    ]
      .map(
        ([name, group, ic]) =>
          `<h3>${icon(ic, 15)}${name}</h3><div class="look-grid">${group.map(preview).join("")}</div>`,
      )
      .join("")}
    <div class="look-original"><h3>经典配色</h3>${classic
      .map((k) => `<button data-palette-choice="${k}">${swatch(k)}${themes[k].name}</button>`)
      .join("")}</div>
    </div><footer><button class="plain" data-look-reset>${icon("RotateCcw", 15)}恢复默认</button><div class="spacer"></div>${Scene.online ? "" : `<button data-do="lab">${icon("Lab", 15)}主题实验室</button>`}<button data-lib="tokens">${icon("Download", 15)}导出 CSS</button><button class="primary" data-do="close">完成</button></footer>`,
      "look-dialog",
    );
    apply();
  }
  document.addEventListener("click", (event) => {
    const b = event.target.closest("button");
    if (!b) return;
    if (b.dataset.paletteChoice) apply(b.dataset.paletteChoice, true);
    if (b.dataset.densityChoice) {
      density = b.dataset.densityChoice;
      apply();
    }
    if (b.hasAttribute("data-look-reset")) {
      density = "normal";
      apply(defaultTheme, true);
    }
    if (b.dataset.lib === "tokens") exportTokens();
  });
  apply();
  return {
    apply,
    open,
    quick,
    swatch,
    exportTokens,
    get current() {
      return current;
    },
  };
})();
function appearance() {
  orbitLook.open();
}
