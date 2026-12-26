// Run from both Orbit entries, through the planner, into actual templates.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { pathToFileURL } = require("node:url");
const { templates, moduleNames } = require("../saas-ui-composer/scripts/compose.js");
const file = (name) => pathToFileURL(path.resolve(__dirname, "..", name)).href;
const local = (name) => file("saas-ui-composer/assets/" + name + ".html");
async function run() {
  const browser =
    process.env.ENGINE === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    ctx.setDefaultTimeout(5000);
    const errors = [];
    ctx.on("page", (p) => {
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
    });
    ctx.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const page = await ctx.newPage(),
      keys = Object.keys(templates);
    const shortcuts = ["production", "commerce", "hiring", "dispatch", "home", "medical", "finance", "crm", "launch", "agent", "project"];
    const agentViews = ["A", "B", "C"].map(id => local("agent") + "?view=" + id);
    const projectViews = ["A", "B", "C"].map(id => local("project") + "?view=" + id);
    const checkLinks = async (container) => {
      const links = page.locator(container + " [data-template-link]");
      assert.deepEqual(await links.evaluateAll((els) => els.map((el) => el.dataset.templateLink)), shortcuts);
      const insets = await links.evaluateAll((buttons) => buttons.map((b) => {
        const right = b.getBoundingClientRect().right;
        return right - b.querySelector("svg:last-child").getBoundingClientRect().right;
      }));
      assert.ok(Math.min(...insets) >= 10 && Math.max(...insets) - Math.min(...insets) < 1, container + " " + insets);
    };
    const testEntry = async (base) => {
      await page.goto(base);
      await checkLinks("#rail");
      await page.click("[data-scene-menu]");
      for (const key of [...shortcuts, "studio"]) {
        const suffix = ["launch", "project"].includes(key) ? "?view=A" : "";
        const path = key + ".html" + suffix;
        const link = page.locator(`#scene-picker a[href$="/${path}"], #scene-picker a[href="${path}"]`);
        assert.equal(await link.evaluate((a) => a.href), local(key) + suffix);
      }
      await page.setViewportSize({ width: 320, height: 530 });
      const picker = page.locator("#scene-picker");
      await picker.locator("a").last().scrollIntoViewIfNeeded();
      assert.ok(await picker.evaluate((el) => {
        const close = el.querySelector("button").getBoundingClientRect();
        return close.top >= el.getBoundingClientRect().top && el.scrollWidth <= el.clientWidth;
      }));
      await page.keyboard.press("Escape");
      await page.click('#top [data-do="menu"]');
      await checkLinks("#sheet");
      await page.locator('#sheet [data-template-link="medical"]').press("Enter");
      await page.waitForURL(local("medical"));
      await page.waitForSelector('#main[data-view="hospital"]');
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(base);
      await page.click('#rail [data-template-link="project"]');
      await page.waitForSelector('html[data-template="project"] #surface');
      assert.equal(new URL(page.url()).searchParams.get("view"), "A");
      await page.goto(base);
      await page.click('#rail [data-template-link="agent"]');
      await page.waitForSelector('html[data-template="agent"]');
      await page.goto(base);
      await page.click('#rail [data-template-link="launch"]');
      await page.waitForSelector('#variants [data-view=A][aria-pressed=true]');
      assert.equal(new URL(page.url()).searchParams.get("view"), "A");
      await page.goto(base);
      await page.click('#rail [data-template-link="crm"]');
      await page.waitForSelector('html[data-template="crm"] #main h1');
      assert.match(await page.innerText("#main h1"), /销售工作台/);
      await page.goto(base);
      await page.click('#rail [data-template-link="home"]');
      await page.waitForURL(local("home"));
      await page.waitForSelector(".floor");
      await page.goto(base);
      await page.click('[data-template-link="production"]');
      for (const key of [...keys, "orbit"]) {
        await page.waitForURL(local(key));
        await page.locator("#scene,#workspace").first().waitFor();
        if (key === "orbit") break;
        await page.click("[data-scene-menu]");
        const next = [...keys, "orbit"][keys.indexOf(key) + 1];
        await page.click('#scene-picker a[href="' + next + '.html"]');
      }
      await page.goto(base + "?tool=templates");
      await page.waitForSelector('[data-lib-tab="templates"][aria-current]');
      const {studio, ...otherModules} = moduleNames;
      const gallery = {
        crm: {overview:1,customers:1,pipeline:1,tasks:1,reports:1},
        finance: {overview:1,accounts:1,reconcile:1,budget:1,assets:1},
        dispatch: {overview:1,dispatch:1,orders:1,tracking:1,exceptions:1,reports:1,depots:1,routes:1,"route-map":1},
        home: {overview:1,devices:1,rules:1,energy:1},
        medical: {hospital:1, beds:1, admissions:1, pharmacy:1, billing:1, reports:1, overview:1,appointments:1,queue:1,schedule:1},
        ...otherModules,
      };
      assert.deepEqual(
        await page.locator(".domain-grid article [data-layout-choice]").evaluateAll((els) => els.map((el) => el.dataset.layoutChoice).sort()),
        shortcuts.filter(key => !["launch", "agent", "project"].includes(key)).sort(),
      );
      assert.deepEqual(
        await page.locator(".launch-views a").evaluateAll(links => links.map(link => link.href)),
        [...projectViews, local("orbit")+"?tool=planner&scene=collaboration",
          ...agentViews, local("orbit")+"?tool=planner&scene=agent",
          ...["A", "B", "C", "D", "A1", "A2", "A3", "A4", "A5", "A6"].map(view => local("launch") + "?view=" + view)]
          .concat(local("orbit")+"?tool=lab&scene=launch", local("orbit")+"?tool=charts&item=chart-quality"),
      );
      for (const id of ["activity", "patients"])
        assert.equal(await page.locator('.domain-links a[href$="medical.html#' + id + '"]').count(), 1);
      for (const id of ["leads", "contracts"])
        assert.equal(await page.locator('.domain-links a[href$="crm.html#' + id + '"]').count(), 1);
      assert.equal(await page.locator('.domain-grid [data-demo-module^="studio#"]').count(), 0);
      assert.ok(!(await page.locator('.domain-grid').innerText()).includes("视频解说"));
      for (const key of Object.keys(gallery))
        assert.equal(
          await page.locator('.domain-grid a[href$="' + key + '.html"]').evaluate((a) => a.href),
          local(key),
        );
      for (const [key, modules] of Object.entries(gallery)) {
        for (const id of Object.keys(modules)) {
          const item = page.locator('[data-demo-module="' + key + "#" + id + '"]');
          await item.click();
          const a = item.locator("xpath=ancestor::article/a");
          assert.equal(await a.evaluate((n) => n.href), local(key) + "#" + (id === "route-map" ? "routes?view=map" : id));
          assert.ok(
            await a.locator("img").evaluate(async (n) => {
              await n.decode();
              return n.naturalWidth > 0;
            }),
          );
        }
      }
      await page.goto(base + "?tool=planner&scene=collaboration");
      const projectLinks = page.locator('#result [aria-label="织序 Weft 项目视图"] a');
      const related = page.locator('#result [aria-label="改期影响"] a');
      const urls = locator => locator.evaluateAll(links => links.map(link => link.href));
      assert.deepEqual(await urls(projectLinks), projectViews.map(url => url + "#gantt"));
      assert.deepEqual(await urls(related), ["load", "deps"].map(hash => projectViews[0] + "#" + hash));
      await page.selectOption("#brief [name=access]", "read");
      assert.deepEqual(await urls(related), ["load", "deps"].map(hash => projectViews[0] + "&access=read#" + hash));
      await page.fill('#brief [name=field-capacity]', "");
      assert.deepEqual(await urls(related), [projectViews[0] + "&access=read#deps"]);
      await page.fill('#brief [name=field-dependency]', "");
      assert.equal(await related.count(), 0);
      for (const [intent, hash] of [["advance", "board"], ["lookup", "list"]]) {
        await page.selectOption("#brief [name=intent]", intent);
        assert.deepEqual(await urls(projectLinks), projectViews.map(url => url + "&access=read#" + hash));
      }
      await page.fill('#brief [name=field-record]', "");
      assert.equal(await projectLinks.count(), 0);
      await page.goto(base + "?tool=planner&scene=agent");
      const agentLinks = page.locator('#result [aria-label="棱镜 Prism 执行视图"] a');
      assert.deepEqual(await agentLinks.evaluateAll(links => links.map(link => link.href)), agentViews);
      await page.selectOption("#brief [name=access]", "read");
      assert.deepEqual(await agentLinks.evaluateAll(links => links.map(link => link.href)), agentViews.map(url => url + "&access=read"));
      await page.fill('#brief [name=field-step]', "");
      assert.equal(await agentLinks.count(), 0);
      await page.goto(base + "?tool=planner&scene=crm");
      const crmPreview = page.locator("#result .example-shot");
      for (const [intent, id] of [["advance", "pipeline"], ["lookup", "customers"], ["schedule", "tasks"]]) {
        await page.selectOption("#brief [name=intent]", intent);
        assert.equal(await crmPreview.evaluate(a => a.href), local("crm")+"#"+id);
        await crmPreview.locator("img").evaluate(img => img.decode());
      }
      await page.selectOption("#brief [name=access]", "read");
      assert.equal(await crmPreview.evaluate(a => a.href), local("crm")+"?access=read#tasks");
      await page.goto(base + "?tool=planner&scene=dispatch");
      for (const [intent, id] of [["triage","exceptions"],["lookup","orders"]]) {
        await page.selectOption("#brief [name=intent]", intent);
        const preview = page.locator("#result .example-shot");
        assert.equal(await preview.evaluate((a) => a.href), local("dispatch")+"#"+id);
        await preview.locator("img").evaluate((img)=>img.decode());
      }
      await page.goto(base + "?tool=templates");
      await page.click("[data-lib-tab=icons]");
      for (const weight of ["regular", "bold", "fill", "duotone"]) {
        await page.click('[data-weight="' + weight + '"]');
        assert.equal(await page.locator("[data-vector] .ph:not(:empty)").count(), 32);
      }
      const [item] = await Promise.all([
        page.waitForEvent("download"),
        page.click('[data-vector="factory"]'),
      ]);
      const svg = fs.readFileSync(await item.path(), "utf8");
      assert.match(svg, /Phosphor Icons/);
      assert.match(svg, /<path/);
      for (const key of keys) {
        await page.goto(base + "?tool=planner&scene=" + key);
        const anchor = page.locator("#result a.example-shot");
        assert.equal(
          await anchor.evaluate((a) => a.href),
          local(key) +
            "#" +
            {
              production: "monitor",
              commerce: "overview",
              hiring: "candidates",
              studio: "projects",
            }[key],
        );
        const defaults = {
          studio: { lookup: "projects", edit: "timeline", browse: "music" },
          production: { monitor: "monitor", lookup: "devices", triage: "alerts" },
          commerce: {
            analyze: "overview",
            lookup: "orders",
            browse: "products",
            triage: "fulfillment",
          },
          hiring: {
            advance: "candidates",
            browse: "jobs",
            schedule: "schedule",
            analyze: "overview",
          },
        }[key];
        if (key === "hiring") {
          await page.locator("#brief details.more-fields:not(.component-form,.visual-form) summary").click();
          await page.fill("[name=field-metric]", "收到的申请数");
          await page.fill("[name=field-time]", "申请时间");
        }
        const sample = await ctx.newPage();
        for (const [intent, id] of Object.entries(defaults)) {
          await page.selectOption("#brief [name=intent]", intent);
          const link = await anchor.evaluate((a) => a.href);
          assert.equal(new URL(link).hash, "#" + id);
          await sample.goto(link);
          assert.equal(
            await sample.getAttribute("[data-admin-page][aria-current]", "data-admin-page"),
            id,
          );
        }
        await sample.close();
        await page.goto(base + "?tool=planner&scene=" + key);
        await page.selectOption("#brief [name=access]", "read");
        if (key === "production") await page.fill("[name=field-time]", "");
        if (key === "commerce") {
          await page.fill("[name=field-group]", "");
          await page.fill("[name=field-product]", "");
          await page.selectOption("#brief [name=intent]", "lookup");
        }
        if (key === "hiring") {
          await page.selectOption("#brief [name=volume]", "large");
          await page.fill("[name=field-start]", "");
        }
        const [child] = await Promise.all([page.waitForEvent("popup"), anchor.click()]);
        await child.waitForSelector("[data-scene-menu]");
        const url = new URL(child.url());
        assert.equal(url.searchParams.get("access"), "read");
        assert.equal(url.searchParams.has("role"), false);
        if (key === "production") {
          assert.equal(await child.locator("#pf-trace").count(), 0);
          assert.match(await child.innerText("[data-pf=event]"), /查看报警/);
        }
        if (key === "commerce") {
          await child.waitForSelector("#query");
          assert.equal(url.searchParams.get("product"), "off");
          assert.equal(url.searchParams.get("channel"), "off");
          assert.equal(url.searchParams.get("view"), "orders");
          assert.doesNotMatch(
            await child.innerText("#shop"),
            /商品表现|热销商品|销售渠道|全部渠道/,
          );
        }
        if (key === "hiring") {
          assert.ok(await child.isVisible("#profiles.rows"));
          assert.ok(!(await child.isVisible("#h-schedule")));
          assert.equal(await child.locator("[data-add]:visible").count(), 0);
        }
        await child.close();
        if (key === "studio") {
          await page.locator("#brief .component-form summary").click();
          await page.fill("[name=customName]", "自动降低配乐音量");
          await page.fill("[name=customAnchor]", "混音面板的静音设置");
          const note = await page.innerText("#result .component-plan");
          assert.match(note, /自动降低配乐音量/);
          assert.match(note, /混音面板的静音设置/);
          assert.match(note, /空格切换/);
          const [file] = await Promise.all([
            page.waitForEvent("download"),
            page.click("#system-export"),
          ]);
          // The planner opens a new project. The original studio's 35px controls are opt-in.
          assert.equal(await page.inputValue('[name="projectMode"]'), "new");
          const height = await page.evaluate(() => activePlan.design.style.controlHeight);
          assert.ok(fs.readFileSync(await file.path(), "utf8").includes(`--control-h: ${height}px;`));
        }
      }
    };
    for (const url of [file("index.html"), local("orbit")]) await testEntry(url);
    assert.deepEqual(errors, []);
    console.log(
      "Both entries: picker, 8 desktop and mobile shortcuts, gallery modules including CRM, smart home, medical and both route views, 32 symbols × 4 weights, SVG license, 4 field & access driven page variants passed.",
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
