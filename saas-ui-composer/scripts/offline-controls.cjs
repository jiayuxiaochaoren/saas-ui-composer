"use strict";
// Package trusted, local ESM sources for file://, without eval, a CDN or a transpiler.
const fs=require("node:fs"),path=require("node:path");
const original=path.resolve(__dirname,"../components/original");
function wrap(name){
  const names=[];
  const source=fs.readFileSync(path.join(original,name+".mjs"),"utf8")
    .replace(/^import \{palettes\} from "\.[/]original[/]shared\.mjs";/m,"const {palettes}=base;")
    .replace(/^import \{ shared, styles, palettes, materials \} from "\.\/shared\.mjs";/m,"const {shared,styles,palettes,materials}=base;")
    .replace(/^export (const|function) (\w+)/gm,(_,type,key)=>{names.push(key);return type+" "+key});
  if(!names.length||/^(?:import|export) /m.test(source))throw Error("组件模块结构已变化 "+name);
  return '(()=>{\n"use strict";\n'+source+'\nreturn {'+names.join(",")+'};\n})()';
}
module.exports=function bundle(ids){
  const {catalog,inspect}=require("./library.js");
  const requested=new Set(ids),byId=new Map(catalog.map(c=>[c.id,c]));
  if(!requested.size)throw Error("请选择需要离线导出的原件");
  // Iterating a Set visits any newly added dependencies, once per ID.
  for(const id of requested){
    if(inspect(id).usage!=="component")throw Error(id+" 仅供演示，不能离线导出");
    for(const dep of byId.get(id).dependencies||[])requested.add(dep);
  }
  const list=Array.from(requested,id=>byId.get(id));
  const groups=new Set(list.map(c=>c.group));
  const packs=Array.from(groups,group=>group+":"+wrap(group));
  if(list.some(c=>c.workflow))packs.push("workflowPack:"+wrap("../workflows"));
  return 'globalThis.OrbitUI=(()=>{\nconst base='+wrap("shared")+';\nconst runtime='+wrap("runtime")+
    ';\nreturn runtime.createLibrary('+JSON.stringify(list)+',{'+packs.join(",\n")+'});\n})();\n';
};
