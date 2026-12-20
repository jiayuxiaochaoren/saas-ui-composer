// Build one fully offline workspace, including the schematic map and icon subset.
"use strict";
const fs = require("node:fs"),
  path = require("node:path");
const base = path.resolve(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(base, name), "utf8").trimEnd();
const { tokens } = require("../saas-ui-composer/scripts/themes").themes.logistics;
const files = [
  "pagination",
  "chart-hint",
  "dispatch-map",
  "dispatch-data",
  "dispatch-analytics",
  "dispatch",
  "dispatch-reports",
  "dispatch-depots",
  "route-plot",
  "dispatch-routes",
  "dispatch-work",
];
const js =
  read("saas-ui-composer/assets/chart-intro.js") +
  "\n" +
  files.map((key) => read("demo/" + key + ".js")).join("\n");
const icons = Object.entries(JSON.parse(read("demo/phosphor.json"))).filter(([k]) =>
  js.includes('"' + k + '"'),
);
const glyphs = Object.fromEntries(icons.map(([k, v]) => [k, v.regular]));
const css = [
  ":root{" +
    Object.entries(tokens)
      .map(([k, v]) => "--" + k + ":" + v + ";")
      .join("") +
    "}",
  read("saas-ui-composer/assets/controls.css"),
  read("saas-ui-composer/assets/chart-intro.css"),
  read("demo/dispatch.css"),
  read("demo/dispatch-reports.css"),
  read("demo/dispatch-shift.css"),
  read("demo/card-surfaces.css"),
  read("demo/dispatch-depots.css"),
  read("demo/dispatch-map.css"),
  read("demo/route-plot.css"),
  read("demo/dispatch-routes.css"),
  read("demo/pagination.css"),
].join("\n");
const html = `<!doctype html>
<html lang="zh-CN" data-template="dispatch">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>行川物流 · 调度总览</title>
<!-- ${read("demo/PHOSPHOR-LICENSE.txt")} -->
<style>${css}
${read("demo/lab-frame.css")}</style>
</head>
<body data-orbit>
<a class="skip" href="#main">跳到工作区</a>
<div id="veil" hidden></div><aside id="rail" aria-label="主导航"></aside>
<div class="work"><header id="top"></header><main tabindex="-1" id="main"></main></div>
<dialog id="dialog" aria-labelledby="dialog-title"></dialog><div role="status" id="toast"></div>
<script>
"use strict";
const glyphs=${JSON.stringify(glyphs)};
${js}
${read("demo/lab-frame.js")}
</script></body></html>
`;
const asset = "saas-ui-composer/assets/dispatch.html";
if (process.argv.includes("--check")) {
  if (read(asset) !== html.trimEnd()) throw Error("Rebuild with node scripts/build-dispatch.cjs");
} else fs.writeFileSync(path.join(base, asset), html);
console.log("物流调度", Buffer.byteLength(html), "bytes");
