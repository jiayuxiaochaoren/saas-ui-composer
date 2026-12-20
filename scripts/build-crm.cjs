// Self-contained, local CRM workspace, no remote fonts, services or image fetches.
"use strict";
const fs = require("node:fs"), path = require("node:path");
const file = name => path.resolve(__dirname, "..", name);
const read = name => fs.readFileSync(file(name), "utf8").trimEnd();
const dir = "saas-ui-composer/assets/";
const kit = require("../saas-ui-composer/scripts/themes.js");
const {ink, glass, stats, hiring, flight} = kit.themes;
const palettes = {...require("../demo/crm-palettes.js")(kit), ink, glass, stats, hiring, flight};
const themeCSS = Object.entries(palettes).map(([key,p]) => `html[data-palette="${key}"]{color-scheme:${p.mode};${Object.entries(p.tokens).map(([k,v])=>"--"+k+":"+v+";").join("")}}`).join("\n");
const glyphs = Object.fromEntries(Object.entries(JSON.parse(read("demo/phosphor.json"))).map(([k,v])=>[k,v.regular]));
const include = (names,ext) => names.map(key=>read("demo/"+key+"."+ext)).join("\n");
const modules = ["crm-accounts","crm-pipeline","crm-tasks","crm-dashboard","crm-reports"];
const output = `<!doctype html>
<html lang="zh-CN" data-template="crm" data-palette="iris">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>弦光 CRM · 销售工作台</title>
<!-- ${read("demo/PHOSPHOR-LICENSE.txt")} -->
<style>
${themeCSS}
${Object.entries(palettes).map(([key,p])=>`.skin[data-palette="${key}"]{--sw1:${p.tokens.primary};--sw2:${p.tokens["chart-2"]}}`).join("\n")}
${read(dir+"controls.css")}
${read(dir+"chart-intro.css")}
${include(["heng","crm", ...modules,"pagination","lab-frame"],"css")}
</style>
</head>
<body data-orbit>
<a href="#main" class="skip">跳到工作区</a>
<aside id="rail" aria-label="客户管理导航"></aside><button type="button" id="scrim" data-act="sidebar" aria-label="关闭导航"></button>
<div id="workspace"><header id="top"></header><main id="main" tabindex="-1"></main></div>
<dialog id="dialog" aria-labelledby="dialog-title"></dialog><div role="status" id="toast"></div>
<script>
"use strict";
const glyphs=${JSON.stringify(glyphs)};
const crmSkins=${JSON.stringify(Object.fromEntries(Object.entries(palettes).map(([k,p])=>[k,p.name])))};
${read(dir+"chart-intro.js")}
${include(["portraits","chart-hint","pagination","crm-data","crm-core",...modules,"crm-shell","lab-frame"],"js")}
</script></body></html>
`;
const out=dir+"crm.html";
if (process.argv.includes("--check")) {
  if(read(out)!==output.trimEnd()) throw Error("Refresh with node scripts/build-crm.cjs");
} else fs.writeFileSync(file(out),output);
console.log("弦光 CRM",Buffer.byteLength(output),"bytes");
