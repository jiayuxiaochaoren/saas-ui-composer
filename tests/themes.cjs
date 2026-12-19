// Uses the same Playwright and optional CHROMIUM as tests/browser.cjs. No network or snapshots.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { themes } = require("../saas-ui-composer/scripts/themes.js");

const keys = Object.keys(themes);
const views = {
  overview: "#plot svg",
  ledger: ".transactions tbody",
  pipeline: ".board .deal",
  renewal: ".rn-grid .ticket",
  schedule: ".sc-calendar [data-sc=details]",
  catalog: "#catalog .lib-panel",
};

// Sample rendered controls, labels and ordinary text. Nonuniform backgrounds need screenshot review.
async function inspect({ theme, modal }) {
  await document.fonts.ready;
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true))));
  const root = document.documentElement;
  const styles = getComputedStyle(root);
  const scope = modal ? document.querySelector("dialog[open]") : document.body;
  const errors = new Set();
  if (root.dataset.palette !== theme.key || root.dataset.mode !== theme.mode)
    errors.add(`expected ${theme.key}/${theme.mode}, got ${root.dataset.palette}/${root.dataset.mode}`);
  if (styles.colorScheme !== theme.mode) errors.add(`color-scheme ${styles.colorScheme}`);

  // Chromium serializes color-mix() as color(srgb ...). Convert to sRGB bytes before compositing.
  const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const cache = new Map();
  function rgba(css) {
    if (!cache.has(css)) {
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = css;
      canvas.fillRect(0, 0, 1, 1);
      cache.set(css, Array.from(canvas.getImageData(0, 0, 1, 1).data));
    }
    return cache.get(css);
  }
  function over(fg, bg, opacity = 1) {
    const a = (fg[3] / 255) * opacity;
    return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a));
  }
  function luminance(rgb) {
    const [r, g, b] = rgb.map((x) => {
      x /= 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const hex = (color) =>
    "#" +
    color
      .slice(0, 3)
      .map((v) => Math.round(v).toString(16).padStart(2, "0"))
      .join("");
  const verify = (where, value, token) => {
    if (!CSS.supports("color", value) || rgba(value).join() !== rgba(theme.tokens[token]).join())
      errors.add(`${where} expected ${theme.tokens[token]}, got ${value || "missing"}`);
  };
  for (const token of ["canvas", "surface", "ink", "muted", "accent", "primary", "tint"]) {
    verify(`--${token}`, styles.getPropertyValue(`--${token}`).trim(), token);
  }
  verify("body", getComputedStyle(document.body).backgroundColor, "canvas");
  verify(
    "workspace",
    getComputedStyle(document.querySelector("#workspace")).backgroundColor,
    document.body.dataset.view === "catalog" ? (theme.mode === "dark" ? "canvas" : "soft") : "surface",
  );
  if (modal) verify("dialog", getComputedStyle(scope).backgroundColor, "surface");
  const cardRoles = new Set();
  const feature = scope.querySelector(".live-income");
  if (feature) {
    verify("featured card", getComputedStyle(feature).backgroundColor, "feature");
    verify("featured value", getComputedStyle(feature.querySelector("strong")).color, "on-feature");
    verify(
      "featured chart",
      getComputedStyle(feature.querySelector("polyline")).stroke,
      "feature-line",
    );
    // A bright surface is intentional only with the matching theme foreground and background.
    for (const [selector, token] of [
      ["#card-solid .dsx-face", "accent"],
      ["#dc-flag:not([data-clear])", "accent"],
      ["[data-dc-claim]", "primary"],
    ]) {
      const el = scope.querySelector(selector);
      if (!el) {
        errors.add("missing " + selector);
        continue;
      }
      const css = getComputedStyle(el);
      verify(selector, css.backgroundColor, token);
      verify(selector + " text", css.color, "on-" + token);
      cardRoles.add(el);
    }
    verify("summary ribbon", getComputedStyle(scope.querySelector("#dc-thread stop:nth-child(2)")).stopColor, "accent");
    verify("service trend", getComputedStyle(scope.querySelector("#dc-volume path[stroke]")).stroke, "primary");
  }
  const backgrounds = new WeakMap();
  function background(el) {
    if (!el) return [255, 255, 255];
    if (backgrounds.has(el)) return backgrounds.get(el);
    const css = getComputedStyle(el);
    const own = rgba(css.backgroundColor);
    let result = null;
    if (css.backgroundImage === "none" || el.matches("select")) {
      if (own[3] === 255) result = own;
      else {
        const under = background(el.parentElement);
        if (under) result = over(own, under);
      }
    }
    backgrounds.set(el, result);
    return result;
  }

  let checked = 0;
  let minimum = Infinity;
  for (const el of scope.querySelectorAll("*")) {
    if (
      !(el instanceof HTMLElement) ||
      el.closest(
        "option, .theme-chip, .theme-art, .lib-tones, .avatar, .mark, [hidden], .sr-only, [aria-hidden=true]",
      ) ||
      !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    )
      continue;
    const box = el.getBoundingClientRect();
    if (box.width < 3 || box.height < 3) continue;
    const css = getComputedStyle(el);
    const name = el.id
      ? "#" + el.id
      : el.localName + (el.classList.length ? "." + [...el.classList].join(".") : "");
    const color = rgba(css.backgroundColor);
    // Intentional inverted CTA buttons and tiny swatches are not broken dark surfaces.
    if (
      theme.mode === "dark" &&
      box.width >= 80 &&
      box.height >= 28 &&
      color[3] === 255 &&
      Math.min(...color.slice(0, 3)) >= 218 &&
      !cardRoles.has(el) &&
      !(
        el.matches(".primary, .live-income, [aria-pressed=true]") &&
        hex(color) === theme.tokens.primary.toLowerCase()
      ) &&
      css.backgroundImage === "none"
    )
      errors.add(`light block ${name} ${hex(color)}`);

    if (el.closest(":disabled, [aria-disabled=true]")) continue;
    const field = el.matches(
      "select, textarea, input:not([type=checkbox],[type=radio],[type=range],[type=color])",
    );
    const text = el.matches("select")
      ? el.selectedOptions[0]?.label
      : field
        ? el.value || el.placeholder
        : Array.from(el.childNodes)
            .filter((node) => node.nodeType === Node.TEXT_NODE)
            .map((node) => node.textContent)
            .join("")
            .trim();
    if (!text || !/[\p{L}\p{N}]/u.test(text)) continue;
    const bg = background(el);
    if (!bg) continue;
    const fgStyle = field && !el.value && el.placeholder ? getComputedStyle(el, "::placeholder") : css;
    const fg = over(rgba(fgStyle.color), bg, Number(fgStyle.opacity));
    const l1 = luminance(fg),
      l2 = luminance(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const size = parseFloat(css.fontSize);
    const limit = size >= 24 || (size >= 18.66 && Number(css.fontWeight) >= 700) ? 3 : 4.5;
    checked++;
    minimum = Math.min(minimum, ratio);
    if (ratio < limit) {
      const parent = el.parentElement.closest("[id],[class]");
      const section = parent?.id || parent?.classList[0] || "body";
      errors.add(`${section} / ${name} ${hex(fg)} on ${hex(bg)} ${ratio.toFixed(2)} < ${limit}`);
    }
  }
  if (checked < 5) errors.add(`only ${checked} text samples`);
  return { errors: [...errors], checked, minimum };
}

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(3500);
    const url = pathToFileURL(path.resolve(__dirname, "../index.html")).href;
    const failures = [];
    let context,
      samples = 0,
      minimum = Infinity;
    page.on("pageerror", (error) => failures.push(`${context} ${error.message}`));
    await page.route(/^https?:/, (route) => {
      failures.push(`${context} unexpected external request`);
      return route.abort();
    });
    async function check(theme, modal = false) {
      const result = await page.evaluate(inspect, { theme, modal });
      samples += result.checked;
      minimum = Math.min(minimum, result.minimum);
      for (const issue of result.errors) failures.push(`${context} ${issue}`);
    }
    for (const key of keys) {
      const theme = themes[key];
      assert.ok(theme, `missing palette ${key}`);
      for (const [view, marker] of Object.entries(views)) {
        context = `${key} / ${view}`;
        await page.goto(`${url}?theme=${key}#${view}`);
        await page.locator(marker).first().waitFor();
        assert.equal(await page.locator("body").getAttribute("data-view"), view, context);
        await check(theme);
        if (view === "catalog") {
          for (const scene of ["space", "cash"]) {
            context = `${key} / catalog / ${scene}`;
            await page.locator(`[data-ml-scene="${scene}"]`).press("Enter");
            await page.locator(`#ml-${scene}`).waitFor();
            await check(theme);
          }
        }
        if (view !== "schedule") continue;

        context += " / details";
        await page.locator(".sc-calendar [data-sc=details]:visible").first().click();
        const subject = await page.locator("#sheet[open] .od-subject h3").innerText();
        await check(theme, true);
        context += " / edit";
        await page.locator("#sheet [data-sc=edit]").click();
        assert.equal(await page.inputValue("#sc-form [name=title]"), subject, context);
        await check(theme, true);
        await page.keyboard.press("Escape");
        await page.locator("dialog[open]").waitFor({ state: "hidden" });
        await page.mouse.move(0, 0);
      }
    }
    // A fresh URL exercises initialization. These clicks also test live changes without a reload.
    for (const key of keys) {
      context = `catalog switch to ${key}`;
      const chip = page.locator(`.theme-chip[data-palette-choice="${key}"]:visible`).first();
      if (await chip.count()) {
        await chip.click();
        assert.equal(await chip.getAttribute("aria-pressed"), "true", context);
      } else {
        await page.locator('#top [data-do="appearance"]').click();
        await page.locator(`.look-dialog [data-palette-choice="${key}"]`).click();
        await page.keyboard.press("Escape");
      }
      assert.equal(await page.locator("html").getAttribute("data-palette"), key, context);
      assert.equal(await page.locator("html").getAttribute("data-mode"), themes[key].mode, context);
      assert.equal(new URL(page.url()).searchParams.get("theme"), key, context);
    }
    assert.equal(failures.length, 0, failures.join("\n"));
    console.log(
      `${keys.length} themes × ${Object.keys(views).length} pages + schedule details and editor, ` +
        `${samples} text checks, minimum sampled contrast ${minimum.toFixed(2)}:1`,
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
