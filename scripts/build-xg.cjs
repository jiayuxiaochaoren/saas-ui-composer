// Only the original CRM assets and local modules, never the showcase application.
const fs=require("node:fs"), path=require("node:path"), root=path.resolve(__dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f),"utf8").trimEnd();
const kit=require("../saas-ui-composer/scripts/themes.js");
const {ink,glass,stats,hiring,flight}=kit.themes;
const palette={...require("../demo/crm-palettes.js")(kit),ink,glass,stats,hiring,flight};
const glyphs=Object.fromEntries(Object.entries(JSON.parse(read("demo/phosphor.json"))).map(([k,v])=>[k,v.regular]));
const css=[
  ...Object.entries(palette).map(([key,p])=>`html[data-palette="${key}"]{color-scheme:${p.mode};${Object.entries(p.tokens).map(([k,v])=>"--"+k+":"+v+";").join("")}}`),
  ...Object.entries(palette).map(([key,p])=>`.skin[data-palette="${key}"]{--sw1:${p.tokens.primary};--sw2:${p.tokens["chart-2"]}}`),
  ...["controls","chart-intro"].map(s=>read("saas-ui-composer/assets/"+s+".css")),
  ...["heng","crm","crm-accounts","crm-pipeline","crm-tasks","crm-dashboard","crm-reports","pagination"].map(s=>read("demo/"+s+".css"))
].join("\n").replaceAll("[data-orbit]","[data-xg]");
const vendor=[`// Glyphs from Phosphor. See PHOSPHOR-LICENSE.txt.
"use strict";
const glyphs=${JSON.stringify(glyphs)};
const crmSkins=${JSON.stringify(Object.fromEntries(Object.entries(palette).map(([k,p])=>[k,p.name])))};
`,read("saas-ui-composer/assets/chart-intro.js"),...["portraits","chart-hint","pagination"].map(s=>read("demo/"+s+".js"))].join("\n");
for (const [file,src] of Object.entries({"foundation.js":vendor,"baseline.css":css,"crm-data.js":read("demo/crm-data.js")})) {
  const output=path.join(root,"examples/xg",file);
  if(process.argv.includes("--check"))require("node:assert/strict").ok(fs.readFileSync(output,"utf8").trimEnd()===src,file);
  else fs.writeFileSync(output,src+"\n");
}

const directory=path.join(root,"examples/xg");
const manifest=require("../examples/xg/ui/orbit-ui.json");
for(const [file,expected] of Object.entries(manifest.hashes)){
  const content=fs.readFileSync(path.join(directory,"ui",file));
  const hash=require("node:crypto").createHash("sha256").update(content).digest("hex");
  require("node:assert/strict").equal(hash,expected,"独立组件文件与导出清单不符 "+file);
}
// Optional single-file distribution. The directory preview needs no compiler.
const arg=process.argv.indexOf("--offline");
if(arg!==-1){
  const dest=process.argv[arg+1];
  if(!dest?.endsWith(".html"))throw Error("请在 --offline 后指定 .html 输出文件");
  const load=f=>fs.readFileSync(path.join(directory,f),"utf8");
  const bundle=require("node:child_process").execFileSync(process.env.ESBUILD||"esbuild",
    ["start.mjs","--bundle","--target=es2021","--format=iife","--define:module=undefined","--charset=utf8"],
    {cwd:directory,encoding:"utf8",maxBuffer:4*1024*1024});
  const html=load("index.html")
    .replace(/<link rel="stylesheet" href="\.\/([^"]+)">/g,(_,file)=>"<style>\n"+load(file)+"\n</style>")
    .replace(/<script[^>]*src="\.\/([^"]+)"><\/script>/g,(_,file)=>{
      const source=file==="start.mjs"?bundle:load(file);
      return "<script>\n"+source.replace(/<\/script/gi,"<\\/script")+"\n</script>";
    })
    .replace("<head>",()=>"<head>\n<!--\n"+load("ui/LICENSE")+"\n"+load("PHOSPHOR-LICENSE.txt")+"\n-->");
  fs.writeFileSync(dest,html);
}
