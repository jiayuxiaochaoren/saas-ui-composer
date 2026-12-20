// Take reference images from the runnable templates. Rebuild Orbit after updating the thumbnails.
const { chromium } = require("playwright");
const path = require("node:path");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");
const root = path.resolve(__dirname, "..");
const { moduleNames } = require("../saas-ui-composer/scripts/compose.js");
const examples = Object.keys(moduleNames);
async function capture() {
  fs.mkdirSync(path.join(root, "previews"), { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const thumbs = {};
  try {
    for (const [width, height, dpr, suffix] of [
      [1440, 960, 0.55, "thumb"],
      [1640, 1050, 1, ""],
      [2560, 1280, 1, "-wide"],
      [390, 844, 1, "-mobile"],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor: dpr,
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(4000);
      const targets =
        suffix === "thumb"
          ? examples.flatMap((key) => Object.keys(moduleNames[key]).map((entry) => [key, entry]))
          : examples.map((key) => [key, null]);
      const shared = { log: "operation-log", access: "roles" };
      // Keep the secondary module references in sync with the shipped pages too.
      const screens = {
        production: { overview: "production-overview", devices: "devices", alerts: "alerts" },
        commerce: { overview: "commerce-overview", products: "products", orders: "orders", fulfillment: "fulfillment" },
        hiring: {
          overview: "hiring-overview",
          candidates: "hiring-candidates",
          jobs: "hiring-jobs",
          schedule: "interviews",
        },
        studio: { projects: "projects", timeline: "timeline", music: "music" },
      };
      if (!suffix || suffix === "-mobile") {
        for (const [name, modules] of Object.entries(screens)) {
          if (suffix && name !== "studio") continue;
          for (const entry of Object.keys(modules)) targets.push([name, entry]);
        }
      }
      if (suffix === "thumb" || !suffix) targets.push(["production", "log"], ["hiring", "access"]);
      if (!suffix) targets.push(["commerce", "log"]);
      if (suffix === "-mobile") targets.push(["studio", "log"]);
      for (const [name, entry] of targets) {
        if (!suffix) await page.setViewportSize({width,height});
        await page.goto(
          pathToFileURL(path.join(root, "saas-ui-composer/assets", name + ".html")).href +
            (entry ? "#" + entry : ""),
        );
        await page.locator("[data-scene-menu]").waitFor({ state: "attached" });
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map((i) => i.decode()));
        });
        await page.waitForTimeout(150);
        const expanded = entry === "log" && ["studio", "commerce"].includes(name);
        if (expanded) await page.locator("[data-al-expand]").first().click();
        const file = expanded
          ? (name === "commerce" ? "store" : name) + "-log"
          : shared[entry] || screens[name]?.[entry] || name;
        // Size the viewport to the content so a fixed sidebar reaches the bottom.
        if (!suffix && entry) {
          const full = await page.evaluate(() => document.documentElement.scrollHeight);
          if (full > height) await page.setViewportSize({ width, height: full });
        }
        if (suffix === "thumb")
          thumbs[name + "#" + entry] =
            "data:image/jpeg;base64," +
            (await page.screenshot({ type: "jpeg", quality: 86 })).toString("base64");
        else
          await page.screenshot({
            path: path.join(root, "previews", file + suffix + ".png"),
            fullPage: !!entry && !suffix,
          });
      }
      await page.close();
    }
    const strip = await browser.newPage({ viewport: { width: 2560, height: 458 } });
    const { themes } = require("../saas-ui-composer/scripts/themes.js");
    const captions = [
      ["生产监控", "定位工位 · 处置报警", themes.production.tokens.canvas, themes.production.tokens.primary],
      ["电商仪表盘", "分析销售 · 核对订单", "#0F0F0F", "#C1E704"],
      ["招聘台", "筛选候选人 · 安排面试", themes.hiring.tokens.canvas, themes.hiring.tokens.primary],
      ["视频解说", "选片段 · 校字幕 · 配乐", "#f1f6ff", "#2053dd"],
    ];
    const cards = examples.map((name, i) => {
      const [title, detail, bg, color] = captions[i];
      const src = fs.readFileSync(path.join(root, "previews", name + ".png")).toString("base64");
      return `<section style="background:${bg};color:${color}">
        <header><strong>${title}</strong><span>${detail}</span></header>
        <img src="data:image/png;base64,${src}" alt="${title}"></section>`;
    });
    await strip.setContent(`<style>
      body {margin:0; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px;
        font:18px/1.4 -apple-system, 'PingFang SC', sans-serif; }
      section {height:458px; overflow:hidden; border-radius:14px}
      header {display:flex; justify-content:space-between; align-items:center; margin:0 20px;
        height:68px; border-bottom:1px solid color-mix(in srgb, currentColor 20%, transparent)}
      strong {font-size:26px} span{color:white} section:nth-child(n+3) span {color:inherit}
      img {width:100%;display:block}
      </style>${cards.join("")}`);
    await strip.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
    await strip.screenshot({ path: path.join(root, "previews", "scenes.png") });
    await strip.close();
    fs.writeFileSync(
      path.join(root, "demo/scene-previews.js"),
      "// Generated by scripts/preview-scenes.cjs\nconst scenePreviews = " +
        JSON.stringify(thumbs) +
        ";\n" +
        examples
          .map(
            (name) =>
              "scenePreviews." +
              name +
              " = scenePreviews['" +
              name +
              "#" +
              Object.keys(moduleNames[name])[0] +
              "'];",
          )
          .join("\n") +
        "\n",
    );
  } finally {
    await browser.close();
  }
}
capture().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
