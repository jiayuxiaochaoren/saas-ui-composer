// Standalone offline workspace. No credentials, model calls or external resources.
"use strict";
const fs = require("node:fs"), path = require("node:path");
const file = name => path.resolve(__dirname, "..", name);
const read = name => fs.readFileSync(file(name), "utf8").trimEnd();
const {compose,workflowPresets} = require("../saas-ui-composer/scripts/compose.js");
const {themes} = require("../saas-ui-composer/scripts/themes.js");
const assets = "saas-ui-composer/assets/";
const plan = compose({...workflowPresets.collaboration, projectMode:"new",theme:"teal",designMode:"brand",
  preferences:{brandMotif:"织带交叠与梭形端点"}});
if (plan.design.brandGraphic.variants[0]?.key!=="interval") throw Error("复核任务起止字段");
const tokens = key => Object.entries(themes[key].tokens).map(([name,val])=>"--"+name+":"+val+";").join("");
const symbols = Object.fromEntries(Object.entries(JSON.parse(read("demo/phosphor.json"))).map(([id,g])=>[id,g.regular]));
const html = `<!doctype html>
<html lang="zh-CN" data-theme="light" data-template="project">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>织序 Weft · 项目协作</title>
<!-- ${read("demo/PHOSPHOR-LICENSE.txt")} -->
<style>
:root{color-scheme:light;${tokens(plan.palette.key)}}
:root[data-theme="dark"]{color-scheme:dark;${tokens("glass")}}
${[assets+"controls.css","demo/pagination.css","demo/weft.css","demo/weft-graphics.css","demo/weft-schedule.css","demo/weft-modes.css"].map(read).join("\n")}
</style></head>
<body data-orbit>
<script>
${read("saas-ui-composer/scripts/design-modes.js")}
${read("demo/mode-frame.js")}
</script>
<a class="skip" href="#main">跳到工作区</a>
<aside id="rail" aria-label="主导航"></aside>
<button type="button" aria-label="关闭导航" id="shade" data-act="collapse" tabindex="-1"></button>
<div id="desk"><header id="top"></header><main id="main" tabindex="-1"></main></div>
<dialog id="box" aria-labelledby="box-title"></dialog><div role="status" id="notice"></div>
<script>
"use strict";
const symbols=${JSON.stringify(symbols)};
${["portraits","pagination","weft-data","weft-yarn","weft","weft-graphics","weft-modes","weft-art","weft-schedule","weft-views","weft-actions"].map(s=>read("demo/"+s+".js")).join("\n;\n")}
</script></body></html>
`;
const out = assets+"project.html";
if (process.argv.includes("--check")) {
  if (read(out)!==html.trimEnd()) throw Error("请运行 node scripts/build-project.cjs");
} else fs.writeFileSync(file(out),html);
console.log("Weft",Buffer.byteLength(html),"bytes");
