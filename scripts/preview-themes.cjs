// Render the same three real example cards in each palette, in isolated documents.
const { chromium } = require("playwright");
const { themes } = require("../saas-ui-composer/scripts/themes.js");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

async function capture() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({
      viewport: { width: 1600, height: 2400 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(6000);
    const file = pathToFileURL(path.resolve(__dirname, "../saas-ui-composer/assets/orbit.html")).href;
    await page.goto(file);
    const samples = Object.values(themes).slice(0, 11);
    await page.setViewportSize({width:1600, height:480 * Math.ceil(samples.length/2)});
    await page.setContent(`<!doctype html><style>
      body {margin:0;display:grid;grid-template-columns:1fr 1fr}
      iframe {width:100%;height:480px;border:none;display:block}
    </style>${samples.map(({ key }) => `<iframe name="${key}" src="${file}?theme=${key}#catalog"></iframe>`).join("")}`);
    for (const { key, name, colors } of samples) {
      const frame = page.frame({ name: key });
      await frame.locator(".live-deck").waitFor();
      await frame.evaluate(
        ({ name, colors }) => {
          const deck = document.querySelector(".live-deck");
          const catalog = document.querySelector("#catalog");
          const content = document.querySelector("#content");
          const heading = document.createElement("div");
          heading.className = "sample-heading";
          heading.innerHTML = `<b>${name}</b>${colors.map((c) => `<span><i style="background:${c}"></i>${c}</span>`).join("")}`;
          catalog.replaceChildren(heading, deck);
          content.replaceChildren(catalog);
          document.body.replaceChildren(content);
          deck.querySelectorAll("#live-timeline, .live-calendar").forEach((el) => el.remove());
          window.scrollTo(0, 0);
        },
        { name, colors },
      );
      await frame.addStyleTag({
        content: `
        body {padding:24px 28px}
        .sample-heading {display:flex;align-items:center;gap:18px;margin-bottom:19px;height:30px}
        .sample-heading b {font-size:21px;letter-spacing:-.03em;margin-right:auto}
        .sample-heading span {display:flex;gap:6px;align-items:center;font:13px ui-monospace,monospace}
        .sample-heading i {width:15px;height:15px;border-radius:50%;box-shadow:0 0 0 1px var(--line)}
        .live-deck {height:380px;grid-template-columns:1fr 1.07fr}
        #catalog .lib-panel {padding:22px}
        #catalog button.live-income strong {font-size:32px}
      `,
      });
      const ok = await frame.evaluate(async (key) => {
        await document.fonts.ready;
        const card = document.querySelector("#live-event").getBoundingClientRect();
        return (
          document.documentElement.dataset.palette === key &&
          card.bottom < innerHeight &&
          card.right < innerWidth
        );
      }, key);
      if (!ok) throw new Error("Check frame " + key);
    }
    await page.screenshot({ path: path.resolve(__dirname, "../previews/theme-comparison.png") });
  } finally {
    await browser.close();
  }
}
capture().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
