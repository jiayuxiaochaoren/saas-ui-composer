// Standalone offline workspace. No credentials, model calls or external resources.
"use strict";
const fs = require("node:fs"), path = require("node:path");
const file = name => path.resolve(__dirname, "..", name);
const read = name => fs.readFileSync(file(name), "utf8").trimEnd();
const {compose,workflowPresets} = require("../saas-ui-composer/scripts/compose.js");
const {themes} = require("../saas-ui-composer/scripts/themes.js");
const assets = "saas-ui-composer/assets/";
const plan = compose({...workflowPresets.agent, projectMode:"new",designMode:"brand",
  preferences:{brandMotif:"棱镜折面与分光线"}});
if (plan.design.brandGraphic.variants[0]?.key!=="execution") throw Error("复核执行节点与回执所需的字段");
const tokens = key => Object.entries(themes[key].tokens).map(([name,val])=>"--"+name+":"+val+";").join("");
const symbols = Object.fromEntries(Object.entries(JSON.parse(read("demo/phosphor.json"))).map(([id,g])=>[id,g.regular]));
const html = `<!doctype html>
<html lang="zh-CN" data-template="agent">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>棱镜 Prism · AI Agent 工作台</title>
<!-- ${read("demo/PHOSPHOR-LICENSE.txt")} -->
<style>
:root{color-scheme:light;${tokens(plan.palette.key)}}
:root[data-theme="dark"]{color-scheme:dark;${tokens("glass")}}
${[assets+"controls.css","demo/pagination.css","demo/agent.css","demo/agent-optics.css","demo/agent-modes.css"].map(read).join("\n")}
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
${["portraits","pagination","agent-data","agent-optics","agent","agent-modes","agent-pages","agent-actions"].map(s=>read("demo/"+s+".js")).join("\n;\n")}
</script></body></html>
`;
const out = assets+"agent.html";
if (process.argv.includes("--check")) {
  if (read(out)!==html.trimEnd()) throw Error("请运行 node scripts/build-agent.cjs");
} else fs.writeFileSync(file(out),html);
console.log("Prism",Buffer.byteLength(html),"bytes");
