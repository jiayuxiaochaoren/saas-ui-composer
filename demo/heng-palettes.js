// Shared by the standalone finance workspace and Orbit's comparison lab.
function financeThemes(kit) {
  const paper=kit.themes.paper.tokens;
  // The paper surface from the built-in finance brief, with a distinct featured surface and chart roles.
  const palettes={
    mulberry:kit.project({canvas:"#F6F5F2",surface:"#FFFFFF",ink:"#231F24",brand:"#492840",feature:"#432239",
      accent:"#613353",muted:"#716C72",soft:"#FAF9F7",subtle:"#F4F2EF",line:"#E7E4E3",hair:"#EEECE9",
      tint:"#F3ECF1","chart-2":"#E76948","chart-3":"#A294CD","chart-4":"#D7AB66","chart-5":"#669083","on-feature":paper.surface,"on-primary":paper.surface}),
    pine:kit.project({canvas:"#F4F5F0",surface:"#FFFFFF",ink:"#192822",brand:"#194D45",feature:"#103D36",
      "chart-2":"#CE603D","chart-3":"#69A49A","chart-4":"#CAAA70","chart-5":"#8782A3"}),
    night:kit.project({canvas:"#19191E",surface:"#222329",ink:"#FAF7EF",feature:"#CFC3F3",brand:"#D5CAFC",
      "chart-2":"#FF9671","chart-3":"#78C5BC","chart-4":"#E8C778","chart-5":"#96A4BE"}),
  };
  const names={
    mulberry:["桑葚与珊瑚","财务总览 · 主账户与收支对比"],
    pine:["松针与陶土","财务与资产 · 日间核对"],
    night:["夜色与丁香","财务与资产 · 低照度工作区"]
  };
  for (const [key, [name,usage]] of Object.entries(names)) {
    Object.assign(palettes[key], {key,name,usage,colors:Object.values(palettes[key].tokens).slice(0,3)});
  }
  return palettes;
}
if (typeof module !== "undefined" && module.exports) module.exports = financeThemes;
