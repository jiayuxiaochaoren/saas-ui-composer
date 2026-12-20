"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const load = (f) => fs.readFileSync(path.join(root, f), "utf8").trimEnd();
const { themes } = require("../saas-ui-composer/scripts/themes.js");
const palettes = ["teal", "violet", "glass"];
const styles = palettes.map(
  (k) =>
    `html[data-palette="${k}"] {${Object.entries(themes[k].tokens)
      .map(([name, value]) => `--${name}:${value};`)
      .join("")}}`,
);
const assets = "saas-ui-composer/assets/";
const commands = load("demo/icons.js").split("function icon(")[0];
const js = [
  commands,
  load(assets + "chart-intro.js"),
  ...[
    "pagination",
    "chart-hint",
    "portraits",
    "medical-data",
    "medical-schedule",
    "medical-ward",
    "medical-admissions",
    "medical-services",
    "medical-reports",
    "medical-beds",
    "medical-hospital",
    "medical",
  ].map((k) => load("demo/" + k + ".js")),
].join("\n");
const keys = new Set([...js.matchAll(/["']([a-z-]+)["']/g)].map((m) => m[1]));
const symbols = Object.entries(JSON.parse(load("demo/phosphor.json")))
  .filter(([key]) => keys.has(key))
  .map(([key, v]) => [key, v.regular]);
const css = [
  ...styles,
  load(assets + "controls.css"),
  load(assets + "chart-intro.css"),
  load("demo/card-surfaces.css"),
  load("demo/medical.css"),
  load("demo/pagination.css"),
  ...["schedule", "hospital", "beds", "admissions", "services", "reports"].map(
    (k) => load("demo/medical-" + k + ".css"),
  ),
].join("\n");
const page = `<!doctype html>
<html lang="zh-CN" data-template="medical" data-palette="teal">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>清和医疗 · 全院概览</title>
<!-- ${load("demo/PHOSPHOR-LICENSE.txt")} -->
<style>${css}
${load("demo/lab-frame.css")}</style>
</head>
<body data-orbit>
<a class="skip" href="#main">跳到工作区</a>
<button id="scrim" aria-label="关闭导航" hidden></button>
<aside id="rail" aria-label="医疗导航"></aside>
<div id="workspace"><header id="top"></header><main id="main" tabindex="-1"></main></div>
<dialog id="dialog" aria-labelledby="dialog-title"></dialog>
<div id="toast" role="status"></div>
<script>
"use strict";
const glyphs = ${JSON.stringify(Object.fromEntries(symbols))};
${js}
${load("demo/lab-frame.js")}
</script>
</body></html>
`;
const file = assets + "medical.html";
if (process.argv.includes("--check")) {
  if (load(file) !== page.trimEnd())
    throw new Error("Rebuild with node scripts/build-medical.cjs");
} else fs.writeFileSync(path.join(root, file), page);
console.log("清和医疗", Buffer.byteLength(page), "bytes");
