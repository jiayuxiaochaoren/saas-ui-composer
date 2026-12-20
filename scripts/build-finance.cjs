// Keep the interactive finance demo usable directly from the installed skill, offline.
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const project=path.resolve(__dirname,"..");
const file=name=>path.join(project,name);
const read=name=>fs.readFileSync(file(name),"utf8").trimEnd();
const kit=require("../saas-ui-composer/scripts/themes.js");
const dir="saas-ui-composer/assets/";
const palettes=require("../demo/heng-palettes.js")(kit);
const css=Object.entries(palettes).map(([key,p])=>`html[data-palette="${key}"]{color-scheme:${p.mode};${Object.entries(p.tokens).map(([name,v])=>"--"+name+":"+v+";").join("")}}`).join("\n");
const js=["chart-hint","pagination","heng-data","heng-core","heng-ledger","heng-bills","heng-assets","heng-dashboard","heng-shell"];
const styles=["heng","heng-ledger","heng-bills","heng-assets","heng-dashboard","pagination"];
const include=(names,ext)=>names.map(key=>"demo/"+key+"."+ext).map(read).join("\n");
const glyphs=Object.fromEntries(Object.entries(JSON.parse(read("demo/phosphor.json"))).map(([k,v])=>[k,v.regular]));
const output=`<!doctype html>
<html lang="zh-CN" data-template="finance" data-palette="mulberry">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>衡序财务 · 财务总览</title>
<!-- ${read("demo/PHOSPHOR-LICENSE.txt")} -->
<style>
${css}
${read(dir+"controls.css")}
${read(dir+"chart-intro.css")}
${include(styles,"css")}
${read("demo/lab-frame.css")}
</style>
</head>
<body data-orbit>
<a href="#main" class="skip">跳到工作区</a>
<aside id="rail" aria-label="财务导航"></aside><button type="button" id="scrim" data-act="sidebar" aria-label="关闭导航"></button>
<div id="workspace"><header id="top"></header><main id="main" tabindex="-1"></main></div>
<dialog id="dialog" aria-labelledby="dialog-title"></dialog>
<div role="status" id="toast"></div>
<script>
"use strict";
const glyphs=${JSON.stringify(glyphs)};
const financeSkins=${JSON.stringify(Object.fromEntries(Object.entries(palettes).map(([k,p])=>[k,p.name])))};
${read(dir+"chart-intro.js")}
${include(js,"js")}
${read("demo/lab-frame.js")}
</script></body></html>
`;
const out=dir+"finance.html";
if (process.argv.includes("--check")) {
  if(read(out)!==output.trimEnd()) throw Error("Refresh with node scripts/build-finance.cjs");
} else fs.writeFileSync(file(out),output);
console.log("衡序财务",Buffer.byteLength(output),"bytes");
