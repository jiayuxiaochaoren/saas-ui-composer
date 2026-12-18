// Local file fixtures exercise both Orbit entries without any network dependency.
"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

async function run() {
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 910 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const go = async (file, theme) => {
      const url = pathToFileURL(path.resolve(__dirname, "..", file)).href;
      await page.goto(url + "?tool=imports&theme=" + theme);
      await page.waitForSelector("#om-sample");
      assert(await page.locator("[data-lib-tab=imports]").count());
    };
    const click = (s) => page.locator(s).click();
    const reset = () => click("[data-om-reset]");
    const stage = () => page.innerText(".om-head [aria-current=step]");
    const attach = (data, name = "客户.csv") =>
      page.setInputFiles("#om-file", { name, mimeType: "text/csv", buffer: Buffer.from(data) });
    const geometry = async () => {
      const issues = await page.locator(".om-import").evaluate((root) => {
        const bounds = root.getBoundingClientRect();
        const issues = [];
        for (const el of root.querySelectorAll("*")) {
          const rect = el.getBoundingClientRect();
          if (!rect.width || !el.clientWidth) continue;
          if (
            el.scrollWidth > el.clientWidth + 1 ||
            rect.left < bounds.left - 1 ||
            rect.right > bounds.right + 1
          )
            issues.push(el.outerHTML.slice(0, 80));
          if (el.tagName === "SELECT") {
            const s = getComputedStyle(el);
            if (
              parseFloat(s.paddingRight) < 34 ||
              parseFloat(s.getPropertyValue("--select-inset")) < 10
            )
              issues.push("select lacks caret inset");
          }
        }
        return issues;
      });
      assert.deepEqual(issues, [], page.viewportSize().width + " px " + issues.join(","));
    };

    await go("index.html", "production");
    const [template] = await Promise.all([page.waitForEvent("download"), click("#om-download")]);
    const csv = readFileSync(await template.path(), "utf8");
    assert.match(csv, /客户名称,联系邮箱,负责人/);
    await attach(csv);
    await page.waitForSelector("#om-finish:enabled");
    assert.equal(await page.locator("#om-preview li").count(), 3);
    await click("#om-finish");
    assert.match(await stage(), /完成/);
    assert.match(await page.innerText(".om-done"), /通过 3 条，跳过 0 条/);
    await reset();
    for (const [source, name, pattern] of [
      ["plain text", "notes.txt", /CSV 文件/],
      ["x".repeat(256 * 1024 + 1), "big.csv", /超过/],
      [Buffer.from([0xff, 0xee]), "bad.csv", /UTF-8/],
      ["a,a\n1,2", "same.csv", /重复/],
      ["a,b\n1,2,3", "missing.csv", /不一致/],
      ['a,b\n1,"2', "quoted.csv", /引号/],
      ["a,b\n" + "1,2\n".repeat(201), "many.csv", /200 条/],
    ]) {
      await attach(source, name);
      await page.getByRole("alert").filter({ hasText: pattern }).waitFor();
      assert.match(await stage(), /选择文件/);
    }
    await page.locator("#om-drop").evaluate((drop) => {
      const transfer = new DataTransfer();
      const data =
        '邮箱,机构\r\nhello@example.com,"Hi, ""明月"""\r\nbad,<img src=x onerror=alert(0)>';
      transfer.items.add(new File([data], "demo.csv", { type: "text/csv" }));
      drop.dispatchEvent(
        new DragEvent("drop", { dataTransfer: transfer, bubbles: true, cancelable: true }),
      );
    });
    await page.waitForSelector("#om-finish");
    const name = "[data-om-col='0']",
      email = "[data-om-col='1']";
    await page.selectOption(name, "1");
    await page.selectOption(email, "1");
    assert.match(await page.innerText("#om-count"), /同一列/);
    assert.ok(await page.isDisabled("#om-finish"));
    await page.selectOption(email, "0");
    assert.match(await page.innerText("#om-preview"), /Hi, "明月"/);
    assert.match(await page.innerText("#om-preview"), /邮箱格式有误/);
    assert.equal(await page.locator("#om-preview img").count(), 0);
    await page.press("#om-skip", "Space");
    assert.ok(await page.isEnabled("#om-finish"));
    await page.selectOption(name, "-1");
    assert.ok(await page.isDisabled("#om-finish"));
    assert.ok(!(await page.isChecked("#om-skip")));
    await reset();

    for (const [i, width] of [320, 390, 660, 820, 1024, 1280, 1440, 1920, 2560].entries()) {
      await page.setViewportSize({ width, height: 880 });
      if (i === 1) await go("saas-ui-composer/assets/orbit.html", "hiring");
      await geometry();
      await page.press("#om-sample", "Enter");
      assert.match(await stage(), /核对字段/);
      assert.match(await page.innerText("#om-preview"), /邮箱重复/);
      assert.ok(await page.isDisabled("#om-finish"));
      await geometry();
      await page.check("#om-skip");
      await click("#om-finish");
      assert.match(await page.innerText(".om-done"), /通过 3 条，跳过 1 条/);
      await geometry();
      await reset();
      assert.ok(await page.locator("#om-choose:focus").count());
    }
    assert.deepEqual(errors, []);
    console.log(
      "Import passed: offline CSV download, selection, drop, mapping, skipped errors, completion, reset, keyboard, dark/light and nine widths.",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
