"use strict";
const fs = require("node:fs"),
  path = require("node:path");
const base = path.join(__dirname, ".."),
  read = (p) => fs.readFileSync(path.join(base, p), "utf8").trimEnd();
const js = read("demo/home.js");
const homeCSS = read("demo/home.css");
const muted = homeCSS.match(/--muted:\s*(#[a-f0-9]{6});/i)?.[1];
if (!muted) throw Error("Missing home muted color");
const arrow = require("../saas-ui-composer/scripts/themes.js").project({ muted }).tokens["select-arrow"];
const all = JSON.parse(read("demo/phosphor.json"));
const paths = Object.fromEntries(
  Object.keys(all)
    .filter((k) => js.includes('"' + k + '"') || js.includes("'" + k + "'"))
    .map((k) => [k, all[k].regular]),
);
const jpeg = fs.readFileSync(path.join(base, "demo/home-floor.jpg")).toString("base64");
const html = `<!doctype html>
<html lang="zh-CN" data-template="home">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>栖光 · 智能家居</title>
<!-- ${read("demo/PHOSPHOR-LICENSE.txt")} -->
<style>${read("demo/scene.css")}
${read("saas-ui-composer/assets/controls.css")}
${homeCSS}
${read("demo/pagination.css")}
:root { --select-arrow: ${arrow}; }
${read("saas-ui-composer/assets/chart-intro.css")}
${read("demo/lab-frame.css")}</style>
</head>
<body data-orbit><header id="topbar"></header><main id="home"></main><dialog aria-labelledby="rule-title"></dialog><div role="status" id="notice"></div>
<script>
"use strict";
const glyphs=${JSON.stringify(paths)};
const floor="data:image/jpeg;base64,${jpeg}";
${read("saas-ui-composer/assets/chart-intro.js")}
${read("demo/pagination.js")}
${read("demo/list-pages.js")}
${js}
${read("demo/lab-frame.js")}
</script></body></html>
`;
const out = path.join(base, "saas-ui-composer/assets/home.html");
if (process.argv.includes("--check")) {
  if (read("saas-ui-composer/assets/home.html") !== html.trimEnd())
    throw Error("Rebuild home with node scripts/build-home.cjs");
} else fs.writeFileSync(out, html);
console.log("智能家居", Buffer.byteLength(html), "bytes");
