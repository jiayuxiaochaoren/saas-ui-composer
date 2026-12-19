"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const audit = require("../saas-ui-composer/scripts/geometry-audit.js");
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/home.html")).href;

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("request", (r) => {
      if (r.url().split(/[?#]/)[0] !== url) errors.push(r.url());
    });
    const el = (s) => page.locator(s);
    const click = (s) => el(s).click();
    const text = (s) => el(s).textContent();
    const read = (s) => el(s).inputValue();
    const isOn = (s) => el(s).getAttribute("aria-checked");
    const expectView = async (id) => {
      const active = el(`nav a[aria-current="page"][href="#${id}"]`);
      await active.waitFor();
      assert.equal(await active.textContent(), await text("h1"));
    };
    const go = async (id) => {
      await click(`nav a[href="#${id}"]`);
      await expectView(id);
    };
    await page.goto(url);
    assert.deepEqual(errors, []);
    await expectView("overview");
    assert.equal(await el("nav a").count(), 5);
    assert.equal(await el(".back").getAttribute("href"), "orbit.html?tool=templates");
    assert.ok(
      await el(".plan img").evaluateAll(
        (imgs) => imgs.length > 0 && imgs.every((img) => img.naturalWidth > 0),
      ),
    );
    assert.equal(await text("#running"), "8 / 9 台开启");

    const light = '[data-range="0"]',
      blinds = '[data-range="2"]',
      air = '[data-switch="1"]';
    const checkLight = async (i, value) => {
      assert.equal(await read(light), String(value));
      assert.equal(await text(".level output"), value + "%");
      assert.equal(await isOn('[data-switch="0"]'), String(!!value));
      const intensities = await page.evaluate((i) => {
        const lamp = document.querySelector(".lantern .emission");
        const panel = lamp.closest(".control");
        const zone = document.querySelector('[data-zone="' + i + '"]');
        return [
          getComputedStyle(lamp).opacity,
          getComputedStyle(panel, "::before").opacity,
          getComputedStyle(zone).getPropertyValue("--light"),
        ].map(Number);
      }, i);
      assert.deepEqual(intensities, Array(3).fill(value / 100));
    };
    const room = async (i, via = ".pin") => {
      await click(`${via}[data-room="${i}"]`);
      assert.equal(await el(`[data-room="${i}"][aria-pressed=true]`).count(), 2);
      assert((await text("#current")).startsWith(["客厅", "餐厨", "主卧"][i]));
    };
    await room(1);
    await checkLight(1, 68);
    assert.equal(await isOn(air), "false");
    assert(await el('[data-step="1"]').isDisabled());
    await el(air).press("Space");
    const before = await text("#current");
    await click('[data-step="1"]');
    assert.equal(await text(".thermo output"), "25°C");
    assert.equal(await text("#current"), before);
    const dial = el(".dial");
    assert.equal(
      await dial.evaluate((s) => +getComputedStyle(s).getPropertyValue("--level")),
      9 / 14,
    );
    await room(2, ".segments button");
    await el(blinds).press("ArrowRight");
    assert.equal(await read(blinds), "31");
    await room(0);
    await el(light).press("ArrowLeft");
    await checkLight(0, 84);
    assert.equal(await text('.pin[data-room="0"] small'), "84%");
    await click('[data-switch="0"]');
    await checkLight(0, 0);
    await click('[data-switch="0"]');
    await checkLight(0, 84);

    for (const [id, count] of [
      [0, 8],
      [1, 2],
      [2, 2],
      [3, 0],
    ]) {
      await click(`[data-scene="${id}"]`);
      assert.equal(
        await el("[data-scene][aria-pressed=true]").getAttribute("data-scene"),
        String(id),
      );
      assert.equal(await text("#running"), `${count} / 9 台开启`);
      await click("#undo");
      assert(await el("#undo").isDisabled());
      assert.equal(await text("#running"), "9 / 9 台开启");
      assert.equal(await read(light), "84");
    }
    await room(1);
    assert.equal(await text(".thermo output"), "25°C");
    await room(2);
    assert.equal(await read(blinds), "31");
    await click('[data-scene="0"]');
    await click('[data-switch="1"]');
    assert(await el("#undo").isDisabled());

    await click('.floor a[href="#devices"]');
    await expectView("devices");
    assert.equal(await el("#device-grid article").count(), 9);
    const livingLight = el('[data-device="0-0"]');
    await livingLight.press("Space");
    assert.equal(await livingLight.getAttribute("aria-checked"), "false");
    assert.equal(await livingLight.evaluate((s) => document.activeElement === s), true);
    await livingLight.press("Space");
    await el("#filter").selectOption("off");
    assert.equal(await el("#device-grid article").count(), 2);
    await el("#query").fill("主卧");
    await click('[data-device="2-1"]');
    assert.equal(await el("#device-grid article").count(), 0);
    await click("[data-clear]");
    assert.equal(await read("#query"), "");
    assert.equal(await read("#filter"), "all");
    await el("#query").fill("空调");
    assert.equal(await el("#device-grid article").count(), 3);
    await el("#filter").selectOption("on");
    assert.equal(await el("#device-grid article").count(), 2);
    await click('[data-open="2"]');
    await expectView("overview");
    assert.match(await text("#current"), /^主卧/);
    assert.equal(await text(".thermo output"), "25°C");
    await go("devices");
    assert.equal(await read("#query"), "空调");
    assert.equal(await read("#filter"), "on");

    await go("rules");
    const newRule = el("[data-add]");
    const submit = "dialog .cta";
    assert(await el('[data-test="1"]').isDisabled());
    await click('[data-rule="1"]');
    assert(await el('[data-test="1"]').isEnabled());
    await newRule.click();
    await el('[name="at"]').fill("07:00");
    await click(submit);
    assert.match(await text("dialog [role=alert]"), /已有计划/);
    const days = el("dialog fieldset label");
    for (let i = 0; i < 7; i++) await days.nth(i).click();
    await click(submit);
    assert.match(await text("dialog [role=alert]"), /至少选择一天/);
    // An identical time is valid on non-overlapping weekdays.
    await days.nth(6).click();
    await click(submit);
    await el("dialog").waitFor({ state: "hidden" });
    assert.equal(await el("[data-edit]").count(), 4);
    assert.equal(await text('[data-edit="3"] small'), "周日");
    await click('[data-edit="3"]');
    await el('[name="at"]').fill("17:15");
    await el('[name="preset"]').selectOption("2");
    await click(submit);
    assert.equal(await text('[data-edit="3"] strong'), "17:15");
    await click('[data-test="3"]');
    assert.match(await text("#notice"), /模拟执行晚安/);
    await go("overview");
    assert.equal(await el("[data-scene][aria-pressed=true]").getAttribute("data-scene"), "2");
    assert.equal(await read(light), "8");
    await click("#undo");
    assert.equal(await read(light), "20");
    assert.equal(await isOn('[data-rule="1"]'), "true");

    await click('.chart [data-day="0"]');
    assert.equal(await text(".split b:last-child"), "10.8 kWh");
    await click('.usage a[href="#energy"]');
    await expectView("energy");
    assert.equal(await text(".charttop strong"), "73.6");
    assert.equal(await el('[data-day="0"][aria-pressed=true]').count(), 2);
    await el('.measure[data-day="5"]').press("Enter");
    assert.equal(await el('[data-day="5"][aria-pressed=true]').count(), 2);
    assert.equal(await text(".split b:last-child"), "13.1 kWh");
    assert.deepEqual(await el(".legend span").allTextContents(), [
      "空调 8.2",
      "照明 1.9",
      "其他 3.0",
    ]);
    await go("rules");
    await click('[data-edit="3"]');
    await click(".delete-rule");
    await page.keyboard.press("Escape");
    assert.equal(await el("[data-edit]").count(), 4);
    await click('[data-edit="3"]');
    await click(".delete-rule");
    await click(".delete-rule");
    assert.equal(await el("[data-edit]").count(), 3);
    await go("log");
    for (const [type, logged] of [
      ["自动化", "模拟执行晚安"],
      ["设备", "主卧 · 空调"],
      ["场景", "已撤销场景"],
    ]) {
      await el("#history").selectOption(type);
      const labels = await el(".history-row span").allTextContents();
      assert(labels.length && labels.every((v) => v === type));
      assert((await el(".history-row b").allTextContents()).some((v) => v.includes(logged)));
    }
    await el("#history").selectOption("all");
    await go("devices");
    await el("#query").fill("");
    await el("#filter").selectOption("all");

    // The five tabs must fit with single-line labels.
    const issues = [];
    const screens = [320, 390, 670, 671, 768, 1024, 1440, 1475, 1819, 1820, 1920, 2560, 3440];
    const workViews = ["overview", "devices", "energy"];
    const selects = { log: "#history", devices: "#filter", dialog: 'select[name="preset"]' };
    const readFields = (selector) =>
      page.evaluate(audit, {
        workspace: "html",
        main: "#home",
        requiredControls: selector ? [selector] : [],
        minInset: 12,
        minGap: 8,
      });
    async function checkFields(view, width, state = "default") {
      // The auditor scopes to an open modal or the page. A missing field is not a pass.
      const { controls, controlIssues, workspaceIssues, whitespace } = await readFields(selects[view]);
      const context = [view, width, state, JSON.stringify(controls), ...controlIssues].join(" ");
      assert.deepEqual(controlIssues, [], context);
      if (workViews.includes(view)) assert.deepEqual(workspaceIssues, [], context + " workspace");
      if (width >= 1440 && workViews.includes(view)) {
        assert.ok(
          whitespace &&
            whitespace.usedRatio >= 0.94 &&
            Math.abs(whitespace.left - whitespace.right) <= 1 &&
            Math.max(whitespace.left, whitespace.right) <= 49,
          `${context} workspace ${JSON.stringify(whitespace)}`,
        );
      }
      for (const c of controls) {
        assert.equal(c.kind, "background", context);
        assert.equal(c.inset, 12, context);
      }
    }
    async function checkFieldStates(view, width) {
      const field = el(selects[view]);
      const box = await field.boundingBox();
      await field.hover();
      await checkFields(view, width, "hover");
      await page.mouse.move(0, 0);
      // Navigate away and back by keyboard to exercise :focus-visible.
      await field.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      assert(await field.evaluate((s) => s.matches(":focus-visible")));
      assert.equal(await field.evaluate((s) => getComputedStyle(s).outlineWidth), "2px");
      await checkFields(view, width, "keyboard");
      assert.deepEqual(await field.boundingBox(), box);
      await field.evaluate((s) => {
        s.disabled = true;
      });
      await checkFields(view, width, "disabled");
      await field.evaluate((s) => {
        s.disabled = false;
        s.dir = "rtl";
      });
      await checkFields(view, width, "rtl");
      await field.evaluate((s) => s.removeAttribute("dir"));
    }
    async function geometry(view, width) {
      const faults = await page.evaluate(async ({ view, checkWidth }) => {
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const wrong = [];
        const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        if (checkWidth) {
          // Measure the visible panels as well as the wrapper, so a capped inner grid fails.
          const bar = box(".bar");
          const cards = [...document.querySelectorAll("#home .card")].map((c) =>
            c.getBoundingClientRect(),
          );
          if (
            Math.abs(Math.min(...cards.map((r) => r.left)) - bar.left) > 1 ||
            Math.abs(Math.max(...cards.map((r) => r.right)) - bar.right) > 1 ||
            Math.abs(box("#home").left - bar.left) > 1
          )
            wrong.push("cards do not span the workspace");
          const wide = matchMedia("(min-width: 1820px)").matches;
          if (view === "overview") {
            const main = box(".main-grid");
            const usage = box(".usage");
            const plans = box(".plans");
            if (wide) {
              if (
                usage.left <= main.right ||
                Math.abs(usage.top - main.top) > 1 ||
                plans.top <= usage.bottom ||
                Math.abs(usage.right - plans.right) > 1
              )
                wrong.push("overview sidebar");
            } else if (usage.top <= main.bottom || plans.left <= usage.right) {
              wrong.push("overview second row");
            }
          } else if (view === "devices") {
            const rooms = [...document.querySelectorAll(".room-reading")].filter((n) => n.offsetWidth);
            if (rooms.length !== (wide ? 3 : 0)) wrong.push("room readings");
            for (const room of rooms) {
              const heading = room.getBoundingClientRect();
              const device = room.nextElementSibling.getBoundingClientRect();
              if (heading.right > device.left || Math.abs(heading.top - device.top) > 1)
                wrong.push("room reading detached from devices");
            }
          } else if (view === "energy" && box(".usage").right >= box(".usage + .card").left) {
            wrong.push("daily readings not beside the chart");
          }
        }
        if (document.documentElement.scrollWidth > innerWidth + 1) wrong.push("document");
        for (const a of document.querySelectorAll("nav a")) {
          const text = document.createRange();
          text.selectNodeContents(a.lastChild);
          if (text.getClientRects().length > 1) wrong.push("wrapped nav label " + a.textContent);
        }
        for (const node of document.querySelectorAll(
          "#home, .bar, nav, nav a, .card, .control, .thermo, .row, .entry, .history-row, button, select, dialog[open], fieldset, .chart, .legend, .segments, .presets",
        )) {
          const r = node.getBoundingClientRect();
          if (!r.width) continue;
          if (r.left < -1 || r.right > innerWidth + 1 || node.scrollWidth > node.clientWidth + 1)
            wrong.push(`${node.className || node.tagName} ${node.scrollWidth}/${node.clientWidth}`);
        }
        const pins = [...document.querySelectorAll(".pin")].map((el) => el.getBoundingClientRect());
        if (pins.some((r, i) => i && pins[i - 1].right > r.left))
          wrong.push("overlapping room selectors");
        if (document.querySelector(".lantern")) {
          const lamp = box(".lantern");
          if (
            lamp.left < box(".level small").right + 6 ||
            lamp.right > box('[data-switch="0"]').left - 5 ||
            lamp.bottom > box("#light").top
          )
            wrong.push("lamp obscures control");
          const dial = box(".dial");
          if (dial.left < box('[data-step="-1"]').right || dial.right > box('[data-step="1"]').left)
            wrong.push("thermostat dial overlaps buttons");
        }
        return [...new Set(wrong)];
      }, { view, checkWidth: width >= 1440 && workViews.includes(view) });
      if (faults.length) issues.push([view, width, ...faults]);
      await checkFields(view, width);
      if ((width === 390 || width === 1475) && selects[view]) await checkFieldStates(view, width);
    }
    await go("overview");
    await el(light).press("End");
    await checkLight(2, 100);
    for (const width of screens) {
      await page.setViewportSize({ width, height: 900 });
      for (const id of ["overview", "devices", "rules", "energy", "log"]) {
        await go(id);
        await geometry(id, width);
        if (width === 2560 && id === "overview") {
          // Restore the old cap temporarily to prove the width assertion catches it.
          const cap = await page.addStyleTag({ content: "#home { max-width: 1580px }" });
          await assert.rejects(checkFields(id, width), /workspace/);
          await cap.evaluate((style) => style.remove());
        }
        if (width === 2560 && id === "devices") {
          await el("#query").fill("主卧空调");
          assert.equal(await el("#device-grid article").count(), 1);
          assert.equal(await el(".room-reading:visible").count(), 0);
          await el("#query").fill("没有这台设备");
          await click("[data-clear]");
          assert.equal(await el(".room-reading:visible").count(), 3);
        }
        if (id === "rules") {
          await newRule.click();
          await geometry("dialog", width);
          await page.keyboard.press("Escape");
          await el("dialog").waitFor({ state: "hidden" });
        }
      }
    }
    // A forced-colors session needs the OS arrow instead of our background image.
    if (engine === chromium) {
      await page.emulateMedia({ forcedColors: "active" });
      const css = await el("#history").evaluate((s) => {
        const { appearance, backgroundImage } = getComputedStyle(s);
        return [appearance, backgroundImage];
      });
      assert.deepEqual(css, ["auto", "none"]);
      await page.emulateMedia({ forcedColors: "none" });
    }
    // Prove that a missing field, a lost style scope and an edge-hugging arrow all fail.
    assert.match((await readFields("#missing")).controlIssues[0], /未测到预期控件/);
    await page.evaluate(() => document.body.removeAttribute("data-orbit"));
    assert.match((await readFields("#history")).controlIssues[0], /原生箭头位置不可测/);
    await page.evaluate(() => document.body.setAttribute("data-orbit", ""));
    await el("#history").evaluate((s) => {
      s.style.backgroundPositionX = "100%";
    });
    assert.ok((await readFields()).controls[0].notes.includes("箭头贴边"));
    await el("#history").evaluate((s) => s.style.removeProperty("background-position-x"));
    await checkFields("log", page.viewportSize().width, "restored");
    // Verify that the existing visual elements transition, not just the final text.
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const reducedMotion of ["reduce", "no-preference"]) {
      await page.emulateMedia({ reducedMotion });
      await page.goto(url);
      await page.reload();
      const feedback = await page.evaluate(() => {
        const motion = (trigger, area) => {
          const target = document.querySelector(area);
          target.getBoundingClientRect();
          document.querySelector(trigger).click();
          return target
            .getAnimations({ subtree: true })
            .filter((a) => a.effect.getTiming().duration > 1)
            .map((a) => a.transitionProperty);
        };
        return {
          lamp: motion('[data-switch="0"]', '[data-panel="0"]'),
          temperature: motion('[data-step="1"]', ".dial"),
          power: motion('.chart [data-day="0"]', ".track"),
          room: motion('.segments [data-room="2"]', ".segments"),
        };
      });
      if (reducedMotion === "reduce") {
        assert.deepEqual(Object.values(feedback).flat(), []);
      } else {
        assert(feedback.lamp.includes("opacity") && feedback.lamp.includes("transform"));
        assert(feedback.temperature.includes("stroke-dashoffset"));
        assert(feedback.power.includes("flex-grow"));
        assert(feedback.room.includes("transform"));
      }
      assert.equal(await read(light), "20");
      assert.equal(await text(".split b:last-child"), "10.8 kWh");
    }
    assert.deepEqual(issues, [], JSON.stringify(issues));
    assert.deepEqual(errors, []);
    console.log(
      `${engine.name()} home: 5 routes, ${screens.length} widths, select insets + states, rooms + scenes + rules + energy + history OK`,
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
