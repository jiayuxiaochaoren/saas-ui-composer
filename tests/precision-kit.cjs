"use strict";
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const url =
  require("node:url").pathToFileURL(require("node:path").resolve(__dirname, "../index.html")).href +
  "?tool=precision";

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(
    engine === chromium ? { executablePath: process.env.CHROMIUM } : {},
  );
  try {
    const p = await browser.newPage({
      viewport: { width: 1700, height: 940 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url);
    const one = (s) => p.locator("#jump-precision " + s);
    await one(".pk-qty input").waitFor();
    assert.equal(await one(".kit-cell").count(), 8);
    const plus = one(".pk-qty button").last();
    await plus.click();
    assert.equal(await one("#pk-quantity output").textContent(), "¥1,157");
    await one(".pk-qty input").press("End");
    assert(await plus.isDisabled());
    await one(".pk-qty input").press("Home");
    assert.equal(await one(".pk-qty input").inputValue(), "1");

    const sliders = one(".pk-track button");
    await sliders.first().press("End");
    assert.equal(await one("#pk-price output").textContent(), "¥2,200 – ¥2,400");
    await one(".pk-all").click();
    await sliders.last().press("ArrowLeft");
    assert.equal(await sliders.last().getAttribute("aria-valuenow"), "2300");
    assert.equal(await sliders.first().getAttribute("aria-valuenow"), "0");

    const dimensions = one(".pk-pixels input");
    assert(await one(".pk-pixels button svg").isVisible());
    await dimensions.first().fill("1280");
    assert.equal(await dimensions.last().inputValue(), "720");
    await one(".pk-pixels button").click();
    await dimensions.last().fill("800");
    assert.equal(await dimensions.first().inputValue(), "1280");
    await one(".pk-reset").click();
    assert.equal(await dimensions.first().inputValue(), "1920");
    assert.equal(await dimensions.last().inputValue(), "1080");

    const used = one(".pk-meter output");
    await one(".pk-meter button").first().click();
    assert.equal(await used.textContent(), "5,504");
    await one(".pk-meter button").last().click();
    assert.equal(await used.textContent(), "5.375");
    await one(".pk-toggle").click();
    assert.equal(await used.textContent(), "4.125");

    const amount = one("#pk-received");
    await amount.fill("1.235");
    assert.equal(await amount.getAttribute("aria-invalid"), "true");
    await amount.fill("1060");
    await amount.press("Enter");
    assert.equal(await amount.inputValue(), "1,060.00");
    assert.deepEqual(await one("#pk-split b").allTextContents(), ["¥1,000.00", "¥60.00"]);

    const code = one(".pk-digits input");
    await code.fill("012345");
    assert.equal(await code.getAttribute("aria-invalid"), "true");
    await code.fill("642 819");
    assert.equal(await code.inputValue(), "642819");
    assert.equal(await one("#pk-code-hint").textContent(), "演示校验通过");
    await one("#pk-code .pk-clear").click();
    assert.equal(await code.inputValue(), "");

    const record = one(".pk-recorder");
    await record.click();
    await p.keyboard.press("Control+k");
    assert.match(await one("#pk-shortcut-hint").textContent(), /冲突/);
    await p.keyboard.press("Alt+Shift+j");
    assert.deepEqual(await record.locator("kbd").allTextContents(), ["Alt", "Shift", "J"]);
    await one(".pk-default").click();
    assert.equal(await record.locator("kbd").last().textContent(), "N");

    const ratings = one(".pk-stars [role=radio]");
    await ratings.nth(3).press("ArrowRight");
    assert.equal(await ratings.last().getAttribute("aria-checked"), "true");
    await one("#pk-rating .pk-clear").click();
    assert.equal(await one(".pk-stars [aria-checked=true]").count(), 0);

    for (const width of [320, 390, 768, 1024, 1440, 2560]) {
      await p.setViewportSize({ width, height: 900 });
      await p.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      const bad = await one(".kit-body").evaluateAll((bodies) =>
        bodies
          .filter((body) => {
            const frame = body.getBoundingClientRect();
            return (
              frame.width < 1 ||
              body.scrollWidth > body.clientWidth + 1 ||
              [...body.querySelectorAll("button,input")].some((item) => {
                const box = item.getBoundingClientRect();
                return box.left < frame.left - 1 || box.right > frame.right + 1;
              })
            );
          })
          .map((body) => body.parentNode.id),
      );
      assert.deepEqual(bad, [], `${width}px 溢出 ${bad.join(",")}`);
    }
    assert.deepEqual(errors, []);
    console.log(`${engine.name()} 精细输入 8 项交互与 6 种宽度通过`);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
