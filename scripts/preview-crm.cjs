// Build Orbit's CRM catalog thumbnails from the working standalone workspace.
"use strict";
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const root = path.join(__dirname, "..");
const url = pathToFileURL(path.join(root, "saas-ui-composer/assets/crm.html"));

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 920 }, deviceScaleFactor: .5, reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const shots = {};
    for (const route of ["overview", "customers", "pipeline", "tasks", "reports"]) {
      await page.goto(url.href + "#" + route);
      const current = page.locator('nav [aria-current][data-id="' + route + '"]');
      await current.waitFor({ timeout: 4000 });
      if (await page.innerText("#main h1") !== await current.getAttribute("aria-label"))
        throw Error("Unexpected CRM view for " + route);
      await page.evaluate(() => document.fonts.ready);
      const bytes = await page.screenshot({ type: "jpeg", quality: 80, animations: "disabled" });
      if (errors.length) throw Error(errors.join("\n"));
      shots[route] = "data:image/jpeg;base64," + bytes.toString("base64");
    }
    fs.writeFileSync(path.join(root, "demo/crm-shots.js"), "const crmShots = " + JSON.stringify(shots) + ";\n");
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
