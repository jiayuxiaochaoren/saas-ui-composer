// Standalone local comparison. Use the same compiler policy inside the frames.
"use strict";
const fs = require("node:fs"), path = require("node:path");
const file = name => path.resolve(__dirname,"..",name);
const read = name => fs.readFileSync(file(name),"utf8").trimEnd();
const html=`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>设计模式对照 · Orbit</title>
<style>${read("demo/mode-lab.css")}</style></head>
<body>
<header>
  <div class="left">
    <a href="orbit.html" aria-label="返回 Orbit" title="返回 Orbit" class="logo">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="currentColor"/><g transform="rotate(-31 16 16)" fill="none"><path d="M5 13Q-5 18 6 19Q17 23 30 16" stroke="white" stroke-width="3"/><ellipse cx="16" cy="16" rx="16" ry="4" stroke="currentColor" stroke-width="2.2"/></g><circle cx="18" cy="10" r="2.2" fill="white"/></svg><b>Orbit</b>
    </a>
    <label class="workspace"><select aria-label="业务模板" id="scene">
      <option value="agent">AI Agent 工作台</option>
      <option value="project">项目协作</option>
      <option value="launch">出海工作台</option>
    </select><svg viewBox="0 0 16 16" width="14" height="14"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></label>
  </div>
  <nav id="switches" aria-label="设计模式"></nav>
  <div class="right">
    <button id="info" aria-label="查看本页模式" aria-expanded="false" aria-controls="details"></button>
    <button id="pin" title="将所选模式设为当前模板的默认值"></button>
  </div>
  <div id="details" hidden></div>
</header>
<div id="notice" role="status"></div>
<main id="stage"></main>
<script>
${read("saas-ui-composer/scripts/design-modes.js")}
${read("demo/mode-lab.js")}
</script></body></html>
`;
const out=file("saas-ui-composer/assets/modes.html");
if(process.argv.includes("--check")){
 if(fs.readFileSync(out,"utf8")!==html)throw Error("请运行 node scripts/build-modes.cjs");
}else fs.writeFileSync(out,html);
console.log("Modes", Buffer.byteLength(html), "bytes");
