// Offline workspace. The four compositions use the exact same palette and state.
"use strict";
const fs=require("node:fs"), path=require("node:path");
const file=name=>path.resolve(__dirname,"..",name);
const read=name=>fs.readFileSync(file(name),"utf8").trimEnd();
const assets="saas-ui-composer/assets/";
const symbols=Object.fromEntries(Object.entries(JSON.parse(read("demo/phosphor.json"))).map(([id,g])=>[id,g.regular]));
const paper=require("../saas-ui-composer/scripts/themes.js").themes.paper.tokens;
const tokens=Object.entries(paper).map(([key,value])=>"--"+key+":"+value+";").join("");
// Generate each skin from the project compiler's trusted variables. Scope every
// value to the pane so a side-by-side comparison cannot change its neighbour.
const {compose}=require("../saas-ui-composer/scripts/compose.js");
const brief={
  role:"站点运营", entity:"出海项目", intent:"analyze", goal:"查看经营趋势并回查所选站点",
  fields:{record:"项目 ID",time:"观测日",metric:"所选经营指标",stage:"项目阶段",group:"站点"},
  theme:"paper", preferences:{references:["出海工作台 A"],likes:["原有六个区域与浅色色板"],dislikes:["三个同级大数"]}
};
const {expressions,chartTokens}=require("../saas-ui-composer/scripts/component.js");
const studies={A1:"refined",A2:"airy",A3:"finance",A4:"data",A5:"productivity",A6:"brand"};
const profiles={},styleRules=[];
for(const key of Object.keys(expressions)){
  const {design}=compose({...brief,expression:key,...(key==="brand"?{designMode:"brand"}:{})});
  const lead=design.hierarchy.primary;
  if(lead.role!=="analysis" || !lead.cards?.includes("integrated"))throw Error("请复核 A 版的经营分析区");
  profiles[key]={key,name:design.expression.name,lead:lead.emphasis,curve:chartTokens(key)["chart-curve"]};
  const vars=Object.entries({...design.expression.tokens,...chartTokens(key)}).map(([k,v])=>"--"+k+":"+v+";").join("");
  styleRules.push(`.pane[data-expression="${key}"]{${vars}}`);
}
const html=`<!doctype html>
<html lang="zh-CN" data-template="launch" data-palette="paper-vermillion">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>远帆 · 出海工作台</title>
<!-- ${read("demo/PHOSPHOR-LICENSE.txt")} -->
<style>
:root{color-scheme:light;${tokens}}
${[assets+"controls.css","demo/pagination.css","demo/launch-base.css","demo/launch.css","demo/launch-expressions.css","demo/launch-commercial.css","demo/launch-voyage.css","demo/launch-atlas.css"].map(read).join("\n")}
${styleRules.join("\n")}
</style></head>
<body data-orbit>
<script>
${read("saas-ui-composer/scripts/design-modes.js")}
${read("demo/mode-frame.js")}
</script>
<a class="skip" href="#main">跳到工作区</a>
<aside id="rail" aria-label="工作区导航"></aside>
<button id="shade" data-act="collapse" aria-label="收起导航" tabindex="-1"></button>
<div id="stage"><header id="top"></header><div id="heading"></div><main id="main" tabindex="-1"></main></div>
<dialog id="box" aria-labelledby="box-title"></dialog><div id="notice" role="status"></div>
<script>
"use strict";
const symbols=${JSON.stringify(symbols)};
const launchLanguages=${JSON.stringify(profiles)};
const launchProfiles=Object.fromEntries(Object.entries(${JSON.stringify(studies)}).map(([code,key])=>[code, launchLanguages[key]]));
${read("saas-ui-composer/scripts/chart-path.js")}
${["portraits","pagination","launch-data","launch-core","launch-commercial","launch-views","launch-atlas","launch-voyage","launch-seascape","launch-work","launch-lab","lab-frame"].map(s=>read("demo/"+s+".js")).join("\n")}
</script></body></html>
`;
const out=assets+"launch.html";
if (process.argv.includes("--check")) {
  if (read(out)!==html.trimEnd()) throw Error("Refresh with node scripts/build-launch.cjs");
} else fs.writeFileSync(file(out),html);
console.log("远帆",Buffer.byteLength(html),"bytes");
