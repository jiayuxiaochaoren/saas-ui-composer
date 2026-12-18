// Offline-project integration: track changes must follow the same version through all three pages.
const { chromium, webkit } = require("playwright");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const { studio: system } = require("../saas-ui-composer/scripts/component.js");

const entry = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/studio.html")).href;
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
async function run() {
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 960 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(4000);
    const faults = [];
    page.on("pageerror", (e) => faults.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") faults.push(m.text());
    });
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) faults.push(r.url());
    });
    const loc = (s) => page.locator(s),
      txt = (s) => loc(s).innerText();
    const vs = (action) => '[data-vs="' + action + '"]',
      nav = (name) => '[data-admin-page="' + name + '"]';
    const click = (action) => loc("#vs-content " + vs(action)).click();
    const show = async (name) => {
      await loc('#scene[data-module="' + name + '"]').waitFor();
      assert.equal(await loc(nav(name)).getAttribute("aria-current"), "page");
      assert.ok(await loc("#vs-content h1").isVisible());
    };
    const geometry = async () => {
      const result = await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((img) => img.decode()));
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const doc = document.documentElement;
        const over = [
          ...document.querySelectorAll(
            "#vs-content,.vs-title,.vm-filters,.vm-grid,.vm-info,.vm-player,.vs-project,.vs-tools,.vs-controls,.vs-timeline,.vs-heading,.vs-headers,.vs-edit,.vs-title button",
          ),
        ].filter((n) => n.clientWidth && n.scrollWidth > n.clientWidth + 1);
        return {
          width: doc.clientWidth,
          screen: document.querySelector("#scene").dataset.module,
          horizontal: doc.scrollWidth - doc.clientWidth,
          over: over.map((n) => [n.className || n.id, n.clientWidth, n.scrollWidth]),
        };
      });
      assert.ok(result.horizontal <= 1 && !result.over.length, JSON.stringify(result));
    };
    const timeline = async () => {
      await click("open:0");
      await show("timeline");
    };
    const cardName = ".vs-mix strong";
    const input = ".vs-copy textarea",
      apply = "[data-vm-apply]",
      needle = "#vs-cursor",
      pick = '[data-vm-pick="mist"]';
    const styles = {};
    async function compareControls(families) {
      const result = await page.evaluate(audit, {
        main: "#vs-content",
        workspace: "#scene",
        scope: "#vs-content",
        families,
        baseline: styles,
        minInset: 12,
      });
      assert.deepEqual(result.issues, []);
      for (const spec of Object.values(result.styles)) {
        assert.equal(spec.height, system.controlHeight);
        assert.equal(spec.borderRadius, system.controlRadius + "px");
      }
      Object.assign(styles, result.styles);
    }
    await page.goto(entry + "#projects");
    await show("projects");
    await compareControls({ search: ".vs-search", filter: ".vs-tools select" });
    assert.equal(await loc(".vs-project").count(), 8);
    await page.fill("#vs-q", "无结果的查询");
    assert.equal(await loc(".vs-project").count(), 0);
    await click("reset");
    await click("rows");
    await page.selectOption("#vs-type", "电影解说");
    await page.fill("#vs-q", "渔港");
    await click("status:待审核");
    assert.equal(await loc(".vs-project").count(), 1);
    await click("detail:0");
    assert.match(await txt("#vs-info"), /潮汐之间/);
    await page.keyboard.press("Escape");
    await timeline();
    await compareControls({ primary: ".vs-btn.primary" });
    const title = await txt("#vs-content h1");
    assert.match(title, /渔港/);
    assert.equal(await loc(".vs-channel").count(), 6);
    assert.equal(await txt("#vs-code"), "00:00:00");
    assert.ok(await loc("[data-vs-auto]").isChecked());
    await loc("[data-vs-auto]").uncheck();
    const old = await page.inputValue(input);
    const copy = "海港 <序章> & 城市的晨曦";
    await page.fill(input, copy);
    assert.equal(await txt("#vs-caption"), copy);
    assert.deepEqual(await loc('[data-vs-caption="0"]').allTextContents(), [copy, copy]);
    assert.ok(await loc(vs("save")).isEnabled());
    await click("undo");
    assert.equal(await page.inputValue(input), old);
    await page.fill(input, copy);
    await click("save");
    assert.ok(await loc(vs("save")).isDisabled());
    await click("mute");
    assert.ok(await loc(vs("save")).isDisabled(), "Preview mute must not dirty saved content");
    await click("mute");
    await click("lock:subtitles");
    assert.ok(await loc(input).evaluate((n) => n.readOnly));
    await click("lock:subtitles");
    assert.ok(await loc(input).isEditable());
    await click("next");
    assert.equal(await txt("#vs-code"), "00:03:00");
    assert.equal(await txt(".vs-segment"), "第 02 段");
    assert.equal(await loc(".vs-script [aria-pressed=true]").getAttribute("data-clip"), "1");
    assert.equal(await txt(".vs-mix h2"), "全片配乐");
    await click("prev");
    assert.equal(await page.inputValue(input), copy);
    const cursor = loc(needle);
    await cursor.scrollIntoViewIfNeeded();
    const box = await cursor.boundingBox();
    await page.mouse.move(box.x + 7, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.58, box.y + box.height / 2, { steps: 8 });
    await page.mouse.up();
    assert.ok(Number(await cursor.inputValue()) > 200, "Scrub ruler to a later scene");
    await cursor.press("End");
    assert.equal(await txt("#vs-code"), "00:17:23");
    await cursor.press("Home");
    await cursor.press("ArrowRight");
    assert.equal(await txt("#vs-code"), "00:00:01");
    await click("play");
    await page.waitForFunction(() => Number(document.querySelector("#vs-cursor").value) > 3);
    await click("play");
    await click("more");
    assert.equal(await txt(".vs-zoom output"), "200%");
    await click("less");
    await loc('.vs-script [data-clip="2"]').click();
    assert.equal(await txt("#vs-code"), "00:06:00");
    await click("lock:bgm");
    assert.ok(await loc(".vs-range input").isDisabled());
    await click("library");
    await show("music");
    await compareControls({
      primary: ".vs-btn.primary",
      search: ".vm-filters label",
      filter: ".vm-filters select",
    });
    await loc(pick).click();
    assert.ok(await loc(apply).isDisabled());
    assert.match(await txt("#vm-message"), /锁定/);
    await loc(nav("timeline")).click();
    await click("lock:bgm");
    await loc("[data-vs-auto]").check();
    await loc(".vs-range input").press("ArrowRight");
    const mix = await txt(".vs-range output");
    assert.equal(mix, "25%");
    await click("library");
    await show("music");
    assert.equal(await loc(".vm-row").count(), 8);
    await loc("[data-vm-tab=usable]").click();
    assert.equal(await loc(".vm-row").count(), 6);
    await loc("[data-vm-star=tide]").click();
    await loc("[data-vm-tab=saved]").click();
    assert.equal(await loc("[data-vm-star=tide]").getAttribute("aria-pressed"), "true");
    await loc("[data-vm-star=tide]").click();
    assert.equal(await loc("[data-vm-row=tide]").count(), 0);
    await loc("[data-vm-tab=all]").click();
    await loc("[data-vm-find]").fill("云端");
    assert.equal(await loc(".vm-row").count(), 1);
    assert.equal(await loc(pick).getAttribute("aria-pressed"), "true");
    assert.equal(await txt(".vm-title h2"), "云端来信");
    assert.equal(await loc("[data-vm-step]:enabled").count(), 0);
    assert.equal(await loc(".vm-info dd").last().innerText(), "潮汐之间");
    await loc("[data-vm-find]").fill("无此音轨");
    assert.ok(await loc("#vm-detail").isHidden());
    assert.equal(await loc(apply).count(), 0);
    await loc("[data-vm-find]").fill("");
    await loc('[data-vm-step="1"]').click();
    assert.equal(await loc(pick).getAttribute("aria-pressed"), "true");
    assert.equal(await txt(".vm-title h2"), "云端来信");
    await loc('[data-vm-step="-1"]').click();
    assert.equal(await txt(".vm-title h2"), "潮汐之间");
    await loc("[data-vm-pick=pending]").click();
    assert.ok(await loc(apply).isDisabled());
    assert.match(await txt("#vm-message"), /授权/);
    await loc("[data-vm-pick=parsing]").click();
    assert.ok(await loc(apply).isDisabled());
    assert.ok(await loc("[data-vm-play=parsing]").isDisabled());
    await loc(pick).click();
    assert.ok(await loc(apply).isEnabled());
    await loc(".vm-player [data-vm-play]").click();
    await page.waitForFunction(() => Number(document.querySelector("[data-vm-seek]").value) > 0);
    const level = await loc("[data-vm-volume]").inputValue();
    await loc("[data-vm-mute]").click();
    assert.equal(await loc("[data-vm-volume]").inputValue(), "0");
    await loc("[data-vm-mute]").click();
    assert.equal(await loc("[data-vm-volume]").inputValue(), level);
    await loc(".vm-player [data-vm-play]").click();
    await loc("[data-vm-seek]").press("End");
    assert.equal(await loc("[data-vm-seek]").inputValue(), "36");
    await loc(apply).click();
    await show("timeline");
    assert.equal(await txt("#vs-content h1"), title);
    assert.equal(await txt("#vs-code"), "00:06:00");
    assert.equal(await txt(cardName), "云端来信");
    assert.equal(
      await txt(".vs-range output"),
      mix,
      "Preview volume must not change the project mix",
    );
    assert.equal(await txt("[data-kind=bgm] .vs-audio b"), "云端来信");
    await click("back");
    await show("projects");
    assert.equal(await page.inputValue("#vs-q"), "渔港");
    assert.equal(await page.inputValue("#vs-type"), "电影解说");
    assert.equal(await loc(vs("status:待审核")).getAttribute("aria-pressed"), "true");
    assert.equal(await loc(".vs-rows .vs-project").count(), 1);
    await timeline();
    await loc('.vs-script [data-clip="0"]').click();
    assert.equal(await page.inputValue(input), copy);
    assert.equal(await txt(cardName), "云端来信");
    // Switching the project must not leak the first project's selection, text or revision.
    await click("back");
    await click("status:全部");
    await page.selectOption("#vs-type", "");
    await page.fill("#vs-q", "");
    await click("open:2");
    assert.equal(await txt(cardName), "潮汐之间");
    assert.notEqual(await page.inputValue(input), copy);
    assert.equal(await loc(vs("undo")).isDisabled(), true);
    await page.goto(entry + "?access=read#timeline");
    await show("timeline");
    assert.ok(await loc(input).evaluate((n) => n.readOnly));
    assert.equal(await loc("[data-vs-auto], [data-vs=save], [data-vs^='lock:']").count(), 0);
    await click("library");
    await loc(pick).click();
    assert.ok(await loc(apply).isDisabled());
    assert.ok(await loc("[data-vm-star=mist]").isDisabled());
    await page.goto(entry + "?rights=off#music");
    await loc(pick).click();
    assert.ok(await loc(apply).isDisabled());
    await page.goto(entry + "?frames=off#timeline");
    await show("projects");
    assert.equal(await loc(nav("timeline")).count(), 0);
    await click("open:0");
    assert.ok(await loc("#vs-info").isVisible());
    await page.goto(entry + "?music=off#timeline");
    await show("timeline");
    assert.equal(await loc("[data-kind=bgm],[data-vs=library],[data-admin-page=music]").count(), 0);
    await page.goto(entry + "?volume=large");
    assert.equal(await loc(".vs-rows .vs-project").count(), 8);
    await click("open:5");
    assert.ok(await loc(input).evaluate((n) => n.readOnly), "Published version must be read-only");
    for (const [module, views] of [
      ["projects", ["grid", "rows"]],
      ["timeline", ["more"]],
      ["music", [""]],
    ]) {
      await page.goto(entry + "#" + module);
      await show(module);
      for (const view of views) {
        if (view) await click(view);
        for (const width of [320, 390, 768, 999, 1000, 1280, 1440, 1920, 2560, 3440]) {
          await page.setViewportSize({ width, height: width < 600 ? 844 : 960 });
          await geometry();
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(entry + "?mobile-test=1#projects");
    await timeline();
    await click("library");
    await loc(pick).click();
    await loc(apply).click();
    await show("timeline");
    assert.equal(await txt(cardName), "云端来信");
    await click("back");
    await show("projects");
    assert.deepEqual(faults, []);
    console.log(
      engine.name() +
        ": studio projects, frame seeking, locks, subtitle revision, music preview, licensing, filters, read-only, mobile and 10 viewport widths passed.",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
