// Exercise the same shell through each standalone page, without a server.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const domains = [
  {
    key: "commerce",
    pages: ["overview", "products", "orders", "fulfillment"],
    query: "s31267",
    result: "S31267",
    target: "orders",
    detail: "#receipt",
    role: "店铺运营",
    org: "SONO 音频",
  },
  {
    key: "production",
    pages: ["monitor", "devices", "alerts", "overview"],
    menu: ["overview", "monitor", "devices", "alerts"],
    query: "a-03",
    result: "锁付机械臂",
    target: "devices",
    detail: "#pf-dialog",
    role: "产线值班长",
    org: "苏州工厂",
  },
  {
    key: "hiring",
    pages: ["overview", "candidates", "jobs", "schedule"],
    query: "林知夏",
    result: "林知夏",
    target: "candidates",
    detail: "#h-dialog",
    role: "招聘专员",
    org: "青禾科技",
  },
  {
    key: "studio",
    pages: ["projects", "timeline", "music"],
    query: "群山",
    result: "在群山之间寻找夏天",
    target: "timeline",
    role: "视频编辑",
    org: "映潮工作室",
  },
];

async function exercise(browser, domain) {
  const { key, pages, query, result, target, detail, role, org } = domain;
  const url = pathToFileURL(
    path.resolve(__dirname, "../saas-ui-composer/assets", key + ".html"),
  ).href;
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
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  const click = (selector) => page.locator(selector).click();
  const press = (key) => page.keyboard.press(key);
  const text = (selector) => page.locator(selector).innerText();
  const nav = (id) => '[data-admin-page="' + id + '"]';
  const side = "#admin-side";
  const drawer = "#admin-drawer";
  const modal = "#admin-modal";
  const work = "#admin-work";
  const views = page.locator(work + " .aw-activity[data-al-origin=session][data-al-kind=view]");
  const shared = { log: "操作记录", access: "角色与权限" };
  const current = async (id) => {
    await page.locator(nav(id) + "[aria-current=page]").waitFor({ state: "attached" });
    assert.equal(await page.locator("[data-admin-page][aria-current]").count(), 1);
    const label = await page.getAttribute(nav(id), "aria-label");
    const inWorkspace = id in shared;
    assert.equal(await page.isVisible(work), inWorkspace);
    assert.equal(await page.isVisible("#scene"), !inWorkspace);
    if (inWorkspace) {
      assert.equal(label, shared[id]);
      assert.equal(await text(work + " h1"), label);
      assert.equal(await page.locator("dialog[open]").count(), 0);
    } else if (key === "studio") {
      // The editor heading displays the selected project name.
      assert.equal(await text("#scene .vs-top b"), label);
      assert(await page.isVisible("#scene h1"));
    } else {
      assert.equal(await text("#scene h1"), label);
    }
    assert((await page.title()).includes(label));
    assert.equal(await page.locator("#admin-mobile b").textContent(), label);
    if (id !== pages[0]) assert.equal(new URL(page.url()).hash, "#" + id);
  };
  const close = async (dialog) => {
    await press("Escape");
    await page.locator(dialog).waitFor({ state: "hidden" });
  };
  try {
    await page.goto(url);
    await current(pages[0]);
    assert.deepEqual(
      await page
        .locator("[data-admin-page]")
        .evaluateAll((els) => els.map((el) => el.dataset.adminPage)),
      [...(domain.menu || pages), ...Object.keys(shared)],
    );
    // The video editor opens with its compact toolbar by default.
    if (await page.locator("html[data-admin-compact]").count())
      await click(side + " [data-admin-toggle]");
    await click(side + " [data-admin-toggle]");
    assert.equal(await page.getAttribute(side + " [data-admin-toggle]", "aria-expanded"), "false");
    assert(await page.locator("html[data-admin-compact]").count());
    await click(nav(pages[1]));
    await current(pages[1]);
    await click(side + " [data-admin-toggle]");
    assert.equal(await page.getAttribute(side + " [data-admin-toggle]", "aria-expanded"), "true");
    assert.equal(await page.locator("html[data-admin-compact]").count(), 0);
    await click(nav(pages[2]));
    await current(pages[2]);

    // Crossing the initial hashless entry must not discard the forward stack.
    await page.goBack();
    await current(pages[1]);
    await page.goBack();
    await current(pages[0]);
    await page.goForward();
    await current(pages[1]);
    await page.goForward();
    await current(pages[2]);

    await click("[data-admin-access]");
    await current("access");
    const access = await text(work);
    assert(access.includes(role) && access.includes(org));
    assert.equal(await text(".ar-current-role"), role);
    await click("[data-admin-log]");
    await current("log");
    await page.goBack();
    await current("access");
    await page.goBack();
    await current(pages[2]);
    await page.goForward();
    await current("access");
    await page.goForward();
    await current("log");
    await click('[data-al-source="session"]');
    assert((await views.count()) > 0);
    assert.match(await views.first().innerText(), /查看/);
    await click("[data-admin-user]");
    await page.check("[data-admin-motion]");
    await page.check("[data-admin-hide]");
    assert.equal(await page.locator("html[data-still][data-private]").count(), 1);
    await close(modal);
    await current("log");
    assert.equal(await views.count(), 0);
    assert.match(await text(work), /隐藏/);
    await click("[data-admin-user]");
    assert(await page.isChecked("[data-admin-motion]"));
    assert(await page.isChecked("[data-admin-hide]"));
    await page.uncheck("[data-admin-hide]");
    await close(modal);
    await current("log");
    assert((await views.count()) > 0);

    await press("Control+k");
    await page.locator("#admin-query:focus").waitFor();
    await page.fill("#admin-query", "找不到的业务条目");
    await page.locator("#admin-results [role=status]").waitFor();
    await page.fill("#admin-query", query);
    await press("ArrowDown");
    assert((await text("[data-admin-result]:focus")).includes(result));
    await press("ArrowUp");
    await page.locator("#admin-query:focus").waitFor();
    await press("ArrowDown");
    await press("Enter");
    if (detail) await page.locator(detail + "[open]").waitFor();
    await current(target);
    if (detail) {
      assert((await text(detail)).includes(result));
      await press("Control+k");
      assert.equal(await page.locator("dialog[open]").count(), 1);
      assert(await page.isVisible(detail));
      await close(detail);
    } else {
      assert.equal(await page.locator("dialog[open]").count(), 0);
      assert.equal(await text("#scene h1"), result);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    const menu = "#admin-mobile [data-admin-toggle]";
    await click(menu);
    await page.locator(drawer + "[open] #admin-side").waitFor();
    await close(drawer);
    await click(menu);
    await click(nav(pages.at(-1)));
    await current(pages.at(-1));
    assert(!(await page.isVisible(drawer)));
    await click("#admin-mobile [data-admin-search]");
    await page.fill("#admin-query", await page.getAttribute(nav(pages[0]), "aria-label"));
    await press("Enter");
    await current(pages[0]);

    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto(url + "?access=read#" + target);
    await current(target);
    assert.equal(await page.locator("html[data-still]").count(), 0);
    await click(menu);
    await click("[data-admin-access]");
    assert(!(await page.isVisible(drawer)));
    await current("access");
    assert.equal(await text(".ar-current-role"), "只读成员");
    assert.match(await text(".ar-summary"), /仅查看和检索/);
    assert.equal(new URL(page.url()).searchParams.get("access"), "read");
    await click(menu);
    await click("[data-admin-log]");
    await current("log");
    await page.reload();
    await current("log");
    await page.goBack();
    await current("access");
    await page.goBack();
    await current(target);
    await click(menu);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator("body > #admin-side").waitFor();
    assert(!(await page.isVisible(drawer)));
    await current(target);
    // Either workspace section must be usable as the first route of a fresh tab.
    await page.goto(url + "?access=read&direct=1#access");
    await current("access");
    assert.equal(await text(".ar-current-role"), "只读成员");
    assert.deepEqual(errors, []);
    console.log(
      key +
        " shared navigation, history, keyboard search, permissions, preferences and mobile drawer passed.",
    );
  } finally {
    await page.close();
  }
}

async function run() {
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    await Promise.all(domains.map((domain) => exercise(browser, domain)));
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
