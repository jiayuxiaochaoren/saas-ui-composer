// Render the standalone templates and sample ordinary text on flat, composited backgrounds.
// Excludes artwork, gradients, interactive plot layers, SVG, disabled and hidden elements.
const { chromium, webkit } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const assert = require("node:assert/strict");

async function inspect() {
  await document.fonts.ready;
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true))));
  const scope = document.querySelector("dialog[open]") || document.body;
  const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const colors = new Map();
  function rgba(css) {
    if (!colors.has(css)) {
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = css;
      canvas.fillRect(0, 0, 1, 1);
      colors.set(css, Array.from(canvas.getImageData(0, 0, 1, 1).data));
    }
    return colors.get(css);
  }
  const hex = (c) => "#" + c.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
  function over(fg, bg, a = fg[3] / 255) {
    return bg.map((v, i) => a * fg[i] + (1 - a) * v);
  }
  function luminance(rgb) {
    const [r, g, b] = rgb.map((v) => {
      const x = v / 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const cache = new WeakMap();
  function surface(el) {
    if (!el) return { bg: [255, 255, 255], groups: [] };
    if (cache.has(el)) return cache.get(el);
    const css = getComputedStyle(el);
    const parent = surface(el.parentElement);
    const own = rgba(css.backgroundColor);
    const image = css.backgroundImage !== "none" && !el.matches("select");
    const bg =
      image || (!parent.bg && own[3] < 255)
        ? null
        : own[3] === 255
          ? own.slice(0, 3)
          : over(own, parent.bg);
    // Apply opacity to a complete subtree against its own backdrop only after painting text.
    const groups = +css.opacity < 1 ? [[+css.opacity, parent.bg], ...parent.groups] : parent.groups;
    const result = { bg, groups };
    cache.set(el, result);
    return result;
  }
  let samples = 0;
  let lowest = Infinity;
  const problems = new Map();
  const skip =
    "option,svg,img,.portrait,.avatar,.plot,.pf-bar,.pf-map,.sr-only,[aria-hidden=true],[hidden],:disabled,[aria-disabled=true]";
  for (const el of scope.querySelectorAll("*")) {
    if (
      !(el instanceof HTMLElement) ||
      el.closest(skip) ||
      !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    )
      continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 3 || rect.height < 3) continue;
    const field = el.matches("input:not([type=checkbox],[type=radio]),textarea");
    const label = el.matches("select")
      ? el.selectedOptions[0]?.label
      : field
        ? el.value || el.placeholder
        : Array.from(el.childNodes)
            .filter((n) => n.nodeType === 3)
            .map((n) => n.textContent)
            .join("")
            .trim();
    if (!label || !/[\p{L}\p{N}]/u.test(label)) continue;
    let { bg, groups } = surface(el);
    if (!bg || groups.some(([, backdrop]) => !backdrop)) continue;
    const placeholder = field && !el.value;
    const css = getComputedStyle(el, placeholder ? "::placeholder" : null);
    const ink = rgba(css.color);
    let fg = over(ink, bg, (ink[3] / 255) * (placeholder ? +css.opacity : 1));
    for (const [alpha, backdrop] of groups) {
      fg = over(fg, backdrop, alpha);
      bg = over(bg, backdrop, alpha);
    }
    const a = luminance(fg),
      b = luminance(bg);
    const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const size = parseFloat(css.fontSize);
    const limit = size >= 24 || (size >= 18.6667 && +css.fontWeight >= 700) ? 3 : 4.5;
    lowest = Math.min(lowest, contrast);
    samples++;
    if (contrast < limit) {
      const describe = (n) =>
        n.id ? "#" + n.id : n.classList.length ? "." + Array.from(n.classList).join(".") : n.localName;
      const where =
        describe(el.parentElement.closest("[class],[id]") || el.parentElement) +
        " " +
        describe(el) +
        (field && el.name ? "[name=" + el.name + "]" : "") +
        (placeholder ? "::placeholder" : "");
      problems.set(
        where + " " + hex(fg) + " on " + hex(bg) + " " + contrast.toFixed(2) + " < " + limit,
        label.slice(0, 26),
      );
    }
  }
  return { samples, lowest, problems: Array.from(problems, ([issue, text]) => issue + " (" + text + ")") };
}

async function run() {
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(3500);
    const failures = [];
    page.on("pageerror", (error) => failures.push(String(error)));
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      for (const scene of ["hiring", "production", "commerce"]) {
        const url = pathToFileURL(
          path.resolve(__dirname, "../saas-ui-composer/assets/" + scene + ".html"),
        ).href;
        await page.goto(url);
        let total = 0,
          min = Infinity;
        async function check(name, trigger, modal = true) {
          if (trigger) await page.locator(trigger).first().click();
          assert.equal(await page.locator("dialog[open]").count(), modal ? 1 : 0, scene + " / " + name);
          await page.mouse.move(0, 0);
          const result = await page.evaluate(inspect);
          if (result.samples < 4) failures.push(scene + " / " + name + " insufficient samples");
          for (const issue of result.problems) failures.push([scene, width, name, issue].join(" / "));
          total += result.samples;
          min = Math.min(min, result.lowest);
        }
        async function moduleTest(id) {
          if (width < 1000) await page.click("#admin-mobile [data-admin-toggle]");
          await check(id, '[data-admin-page="' + id + '"]', false);
        }
        await check("home", null, false);
        if (scene === "hiring") {
          await moduleTest("jobs");
          await moduleTest("schedule");
          await moduleTest("candidates");
          await check("profile", '[data-profile="0"]');
          await check("interview", "[data-edit]");
          await page.keyboard.press("Escape");
          await check("add", "[data-add]");
        } else if (scene === "production") {
          await check("event", '.pf-rows [data-record="2"]');
          await check("note", "[data-pf=ack]");
          await page.keyboard.press("Escape");
          await check("equipment", "[data-pf=list]");
          await page.keyboard.press("Escape");
          await moduleTest("devices");
          await moduleTest("alerts");
        } else {
          await moduleTest("products");
          await moduleTest("fulfillment");
          await moduleTest("orders");
          await check("receipt", "[data-shop=order]");
        }
        console.log(scene, width, total + " text samples, minimum " + min.toFixed(2) + ":1");
      }
    }
    assert.equal(failures.length, 0, failures.join("\n"));
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
