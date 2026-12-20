"use strict";
const { chromium } = require("playwright"),
  fs = require("node:fs"),
  path = require("node:path"),
  { pathToFileURL } = require("node:url");
const root = path.resolve(__dirname, "..");
async function capture() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1536, height: 1060 },
      reducedMotion: "reduce",
    });
    const thumbs = {},
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const variants = {
      ward: "beds?zone=W01",
      bedcards: "beds?view=cards",
      transfer: "beds?patient=ZY061801",
      turnover: "beds?view=time",
      live: "reports?view=live",
    };
    for (const key of [
      "hospital",
      "overview",
      "appointments",
      "queue",
      "schedule",
      "admissions",
      "beds",
      ...Object.keys(variants),
      "pharmacy",
      "billing",
      "reports",
    ]) {
      const route = variants[key] || key;
      await page.goto(
        pathToFileURL(path.join(root, "saas-ui-composer/assets/medical.html"))
          .href +
          "#" +
          route,
      );
      await page.waitForSelector(`nav a[aria-current][href="#${route.split("?")[0]}"]`, {
        timeout: 4000,
      });
      await page.evaluate(() =>
        Promise.all([...document.images].map((img) => img.decode())),
      );
      const png = await page.screenshot({
        path: path.join(root, "previews", `medical-${key}.png`),
        fullPage: true,
      });
      thumbs[key] = await page.evaluate(
        async (data) => {
          const img = new Image();
          img.src = data;
          await img.decode();
          const c = document.createElement("canvas");
          c.width = 980;
          c.height = Math.round((c.width * img.height) / img.width);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          return c.toDataURL("image/jpeg", 0.88);
        },
        "data:image/png;base64," + png.toString("base64"),
      );
    }
    if (errors.length) throw Error(errors.join("\n"));
    fs.writeFileSync(
      path.join(root, "demo/medical-shots.js"),
      `const medicalShots = ${JSON.stringify(thumbs)};\n`,
    );
  } finally {
    await browser.close();
  }
}
capture().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
