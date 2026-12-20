// Run with Playwright installed or on NODE_PATH. No server or persistent account required.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const engine = process.env.ENGINE || "chromium";
const url = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/finance.html")).href;

async function run() {
  const browser = await require("playwright")[engine].launch({ executablePath: process.env[engine.toUpperCase()] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    const find = s => page.locator(s);
    const act = (what, id, scope = "#main") =>
      find(scope + " [data-act=" + what + "]" + (id ? '[data-id="' + id + '"]' : ""));
    const nav = section => act("go", section, "#rail").click();
    const dialog = what => act(what, null, "dialog[open]");
    const submit = form => find('dialog[open] button[form="' + form + '"]').click();
    async function fill(fields) {
      for (const [name, value] of Object.entries(fields)) await find("dialog[open] [name=" + name + "]").fill(value);
    }

    // Assert displayed amounts in cents, independently of the demo's accounting helpers.
    const cents = s => Math.round(Number(s.replace(/[¥,]/g, "").replace("−", "-")) * 100);
    async function totals() {
      await nav("accounts");
      const cash = cents(await act("jl-bank", "a1").locator("strong").innerText());
      await nav("budget");
      const amounts = await find(".hb-ratio-values strong").allTextContents();
      assert.equal(amounts.length, 3);
      return [cash, ...amounts.map(cents)];
    }
    await page.goto(url + "#overview");
    const [cash, spent, due, free] = await totals();
    const check = async (approved, paid) =>
      assert.deepEqual(await totals(), [cash - paid, spent + paid, due + approved - paid, free - approved]);

    await nav("approvals");
    await act("hb-apply").click();
    await fill({ title: "海报印制", owner: "苏芸", dept: "运营部", name: "新光印刷", amount: "530.77" });
    await find("#hb-add [name=cat]").selectOption("市场推广");
    await submit("hb-add");
    assert.equal(await find(".hb-brief h2").innerText(), "海报印制");
    await act("hb-confirm").click();
    await submit("hb-confirm");
    const bill = await act("bill-detail").getAttribute("data-id");
    assert.ok(bill);
    await check(53077, 0);

    async function payables() {
      await nav("bills");
      await act("hb-type", "out").click();
    }
    await payables();
    await act("hb-settle", bill).click();
    await find("#hb-pay [name=account]").selectOption("a1");
    await fill({ amount: "530.78" });
    await submit("hb-pay");
    assert.ok(await find("#hb-pay").isVisible(), "Overpayment should be blocked");
    await fill({ amount: "123.45" });
    await submit("hb-pay");
    await check(53077, 12345);

    await payables();
    await act("bill-detail", bill).click();
    const row = await dialog("row-detail").getAttribute("data-id");
    await dialog("row-detail").click();
    await dialog("jl-verify").click();
    assert.ok(await act("jl-match", row).isDisabled());
    await act("jl-receive", row).click();
    await act("jl-match", row).click();
    await check(53077, 12345); // Matching must never book a second payment.
    await payables();
    await act("bill-detail", bill).click();
    await dialog("row-detail").click();
    assert.match(await find("dialog[open]").innerText(), /已对账/);
    await page.keyboard.press("Escape");
    await act("hb-settle", bill).click();
    assert.equal(await find("#hb-pay [name=amount]").inputValue(), "407.32");
    await submit("hb-pay");
    assert.equal(await act("hb-settle", bill).count(), 0);
    await check(53077, 53077);

    await nav("assets");
    await act("new-asset").click();
    await fill({ name: "设计工作站", vendor: "清风科技", amount: "6000", owner: "苏芸", place: "302" });
    const department = await find("#ha-add [name=dept]").inputValue();
    await submit("ha-add");
    const device = act("asset-detail").filter({ hasText: "设计工作站" });
    const asset = await device.getAttribute("data-id");
    await device.click();
    await dialog("ha-change").click();
    await fill({ owner: "夏玥", note: "项目交接" });
    await submit("ha-handover");
    await device.click();
    assert.match(await find("dialog[open]").innerText(), /夏玥/);
    await dialog("row-detail").click();
    assert.equal(await dialog("asset-detail").getAttribute("data-id"), asset);
    await page.keyboard.press("Escape");
    await check(653077, 653077);

    await nav("inventory");
    await act("ha-cycle").click();
    await fill({ name: "设备交接复盘" });
    await find("#ha-create [name=dept]").selectOption(department);
    await submit("ha-create");
    assert.ok(await act("ha-finish").isDisabled());
    assert.match(await find(".ha-items").innerText(), /夏玥/);
    await act("ha-same", asset).click();
    for (let n = await act("ha-same").count(); n > 0; n--) await act("ha-same").first().click();
    await act("ha-finish").click();
    await dialog("ha-archive").click();
    assert.match(await find(".ha-items").innerText(), /本批次已归档/);

    await act("settings", null, "#top").click();
    await act("identity", "read", "dialog[open]").click();
    await find("dialog[open] button").filter({ hasText: "完成" }).click();
    for (const [section, writes] of Object.entries({
      inventory: ["ha-cycle", "ha-same"], assets: ["new-asset"], approvals: ["hb-apply", "hb-confirm"],
      bills: ["hb-settle"], ledger: ["new-row"], reconcile: ["jl-match", "jl-receive"],
    })) {
      await nav(section);
      assert.equal(await find("#rail [aria-current=page]").getAttribute("data-id"), section);
      for (const write of writes) assert.equal(await act(write).count(), 0, write);
    }
    await check(653077, 653077);
    assert.deepEqual(errors, []);
    console.log("Finance workflows passed (" + engine + ")");
  } finally {
    await browser.close();
  }
}
run().catch(e => { console.error(e); process.exitCode = 1; });
