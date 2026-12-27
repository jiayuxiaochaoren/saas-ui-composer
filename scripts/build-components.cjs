// The experience center and standalone exports share the catalog source.
// Compile only local, checked-in modules. Consumers import native ESM, with no eval.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const base=path.resolve(__dirname,".."), target="saas-ui-composer/components/original/";
const get=f=>fs.readFileSync(path.join(base,f),"utf8").trimEnd();
const read=f=>get("demo/"+f);
const js=f=>read(f+".js");
const css=f=>read(f+".css");
const asset=f=>get("saas-ui-composer/assets/"+f);
const json=JSON.stringify;
function part(source, start, end) {
  const a=source.indexOf(start), b=source.indexOf(end,a+start.length);
  if(a<0||b<0) throw Error("Cannot find "+start+" … "+end);
  return source.slice(a,b);
}
function out(name,text) {
  const to=path.resolve(base,name), body=text.trimEnd()+"\n";
  if(process.argv.includes("--check")){
    if(!fs.existsSync(to)||fs.readFileSync(to,"utf8")!==body) throw Error("Regenerate "+name+" with node scripts/build-sample.cjs");
  } else fs.writeFileSync(to,body);
}
const head="// Generated from the original Orbit catalog. Run node scripts/build-sample.cjs to refresh.\n";
const kit={
  forms:["catalog","orbitForms"],panels:["catalog-panels","orbitCatalogPanels"],icons:["icons","orbitIcons"],featured:["featured-library","orbitFeatured"],motion:["motion-lab","orbitMotionLab"],
  tactile:["tactile-kit","orbitTactileKit"],precision:["precision-kit","orbitPrecisionKit"],
  choice:["choice-kit","orbitChoiceKit"],flow:["flow-kit","orbitFlowKit"],
  operations:["operations-kit","orbitOperationsKit"],resources:["resources-kit","orbitResourcesKit"],
  prism:["prism-kit","orbitPrismKit"],weft:["weft-kit","orbitWeftKit"],
  cards:["card-library","orbitCardLibrary"],loading:["loading-library","orbitLoading"],
  charts:["chart-library","orbitCharts"], actions:["action-library","orbitActions"],
  batch:["batch-library","orbitBatch"],imports:["import-library","orbitImport"],access:["access-library","orbitAccess"],
  fields:["pagination","orbitPagination"]
};
const extra={
  forms:[["receipt-filter","回款筛选与分页"],["field-signals","业务状态"]],icons:[["icons","业务图标"]],charts:[["chart-quality","回款趋势对照"]], fields:[["list-pagination","列表分页"]],
  actions:[["actions","按钮与标签"]],batch:[["batch","批量处理"]],
  imports:[["imports","文件导入"]],access:[["access","登录与开关"]]
};
const globals=`document,window,matchMedia,ResizeObserver,IntersectionObserver,setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame`;
const symbols=part(js("icons"),"const symbolsByCommand","// Labels describe");
const data=js("data");
const palette=require("../saas-ui-composer/scripts/themes.js").themes;
const chips=Object.fromEntries(Object.entries(palette).map(([key,p])=>[key,{name:p.name,mode:p.mode,tokens:p.tokens}]));
const sharedCss=[css("styles"),css("workspace"),css("catalog"),asset("controls.css"),css("surfaces"),
 asset("inset-rows.css"),css("themes"),css("details"),css("switcher"),asset("switch.css"),asset("loading.css"),
 css("interaction"),css("kit-shell"),asset("chart-intro.css")].join("\n")
 .replace(/:root\b/g,".original-root").replace(/\bhtml(?=\[)/g,".original-root")
 .replace(/\bbody(?=\[data-view)/g,".original-body").replace(/^body(?=\s|,|$)/gm,".original-body")
 .replace(/\b1\.5cqi/g,"var(--original-unit,1.5cqi)");
const rendering=part(js("scene"),"  function escape(value)","  function mark(key)");
const defaultLedger=part(data,"const plans =", "const stages =")+"\n"+part(data,"const asOf =", "const renewals =")+"\n"+data.slice(data.indexOf("const dailyAmounts ="));
const helpers=part(js("app"),"const clientColors =","const clientName =")+"\n"+part(js("app"),"const avatarFor =", "function renderFrame()")+"\n"+part(js("app"),"function matches(", "const ledgerColumns =");

out(target+"shared.mjs",head+`/* ${read("PHOSPHOR-LICENSE.txt")} */
${js("orbit-symbols")}
export const styles=${json(sharedCss)};
// The original document root is 14px. rem in a shadow tree otherwise uses the other site's root.
export const materials=${json(css("kit-materials").replace(/(\d+(?:\.\d+)?)rem\b/g,(_,n)=>14*n+"px"))};
export const palettes=${json(chips)};
export function shared(env) {
  const { ${globals}, originalProps,originalEmit }=env;
  const Scene=(()=>{
${rendering}
    return {escape,icon,online:false,url:()=>"#"};
  })();
  const esc=Scene.escape;
  ${symbols}
  ${part(js("catalog"),"function orbitKitCell(", "const orbitCatalog =")}
  ${js("feedback")}
  ${asset("chart-intro.js")}
  ${js("portraits")}
  ${part(js("app"),"function placeOrbitPopover(", "function attachDisplay()")}
  ${part(js("planner"),"function options(", "let toastTimer;")}
  ${defaultLedger}
  ${helpers}
  const dateLabel=d=>d.slice(5).replace("-","/");
  const paymentTypes={all:"全部回款",新购:"新购",续费:"续费",增购:"增购"};
  const state={days:30};
  return { ...env,Scene,esc,icon,orbitKitCell,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,
    clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state };
}
`);
const deps=`${globals},originalProps,originalEmit,Scene,icon,esc,orbitCue,orbitChartIntro,scenePortrait,placeOrbitPopover,bindColumnMenu,options,clients,plans,owners,asOf,dayKey,dailyAmounts,receipts,sumAmounts,currency,mark,avatarFor,matches,dateLabel,paymentTypes,state,$,location,download,downloadReceipts,drill,receipt,dialog,sheet`;
const profile=require("../saas-ui-composer/scripts/component.js");
const charts=`const OrbitComponents={expressions:${json(profile.expressions)},chartTokens:key=>(${json(Object.fromEntries(Object.keys(profile.expressions).map(k=>[k,profile.chartTokens(k)])))})[key]};
${get("saas-ui-composer/scripts/chart-path.js")}`;
const percentChange=part(js("finance"),"function percentChange(","function revenueTiles(");
const dep={
  panels:`const {stages,leads,renewals,orbitLoading}=originalProps && Object.hasOwn(originalProps,"content") ? {} : (()=>{
${part(data,"const stages =", "const asOf =")}
${part(data,"const renewals =", "const dailyAmounts =")}
const orbitLoading=(()=>{${part(js("loading-library"),"const indicators =", "const items =")}return {spinner};})();
return {stages,leads,renewals,orbitLoading};})();`,
  featured:`${percentChange}
const {stages,leads}=originalProps && Object.hasOwn(originalProps,"content") ? {} : (()=>{
${part(data,"const stages =", "const asOf =")}
return {stages,leads};})();
const orbitDetails = (()=>{
${part(js("details"),"const fact =", "const identity =")}
${part(js("details"),"function scheduleBody(", "function schedule(e)")}
return {scheduleBody};})();`,
  motion:[percentChange,js("space-lab").replace("demo/office-floor.jpg","data:image/jpeg;base64,"+fs.readFileSync(path.join(base,"demo/office-floor.jpg")).toString("base64")), js("cash-lab")].join("\n"),
  prism:`const PrismData=(()=>{const module={exports:{}};\n${js("agent-data")}\nreturn module.exports;})();\n${js("agent-optics")}`,
  weft:js("weft-data")+"\n"+js("weft-yarn"),charts,
};
const icons=js("icons");
const iconBrowser=icons.slice(icons.indexOf("const iconGroups =")).replace("document.addEventListener", "env.eventRoot.addEventListener")
  +"\nconst orbitIcons={render:iconGallery,bind:()=>{}};";
const forms=`
const {orbitPagination,payments,tokens}=env;
const orbitLook={current:"host"},OrbitThemes={themes:{host:{tokens}}};
${part(js("catalog"),"  function fieldsDemo()", "  const kits =")}
${part(js("catalog"),"  function signals()", "  let bottomTab")}
const orbitForms={
  renderItem:id=>id==="field-signals"?signals():fieldsDemo(),
  bindItem(section,id){
    if(id==="receipt-filter") return bindFields();
    const toggle=section.querySelector("#lib-switch");
    toggle.checked=!!originalProps.exceptionsOnly;
    toggle.onchange=()=>originalEmit("change",{exceptionsOnly:toggle.checked});
    section.querySelector("[data-lib=tokens]").onclick=()=>originalEmit("export",{tokens});
  }
};`;
const catalog=[];
for (const [group,[file,symbol]] of Object.entries(kit)) {
  const body=group==="forms"?forms:group==="icons"?iconBrowser:(dep[group]||"")+"\n"+js(file);
  const setup=["actions","access"].includes(group)?"const {orbitLoading}=env;":
    ["cards","panels","resources","operations","prism","weft","featured","motion","charts"].includes(group)?js("portable-view"):"";
  const styles=group==="panels"?css("portable-panels"):["icons","featured","forms"].includes(group)?"":(["cards","operations"].includes(group)?css("card-surfaces")+"\n":
    group==="motion"?css("space-lab")+"\n"+css("cash-lab")+"\n":"")+css(file);
  const code=`export function create(env) {
  const {${deps}}=env;
  ${setup}
  ${body}
  return ${symbol};
}`.replace(/^[ \t]+$/gm,"");
  out(target+group+".mjs",head+`export const styles=${json(styles)};\n${code}`);
  const demo=extra[group]?{}:vm.runInNewContext(code.slice(7)+"\ncreate({Scene:{icon:()=>'',escape:String,url:()=>''},esc:String,icon:()=>'',scenePortrait:()=>'',asOf:Date.UTC(2026,10,30),dayKey:()=> '2026-11-30',clients:[],owners:[]})");
  const items=demo.items||extra[group].map(([id,title])=>({id,title}));
  for(const {id,title,keywords,icon} of items) {
    const exportName=id.replace(/-([a-z0-9])/g,(_,ch)=>ch.toUpperCase());
    const ref=group==="forms"?"fields":group==="panels"?(id==="chart-panels"?"charts":id)+"&item="+id:group==="motion"?"motion&case="+id.slice(7):extra[group]&&!["charts","fields"].includes(group)?group:group+"&item="+id;
    if (!id || !title || !/^[a-z][a-zA-Z0-9]+$/.test(exportName) || catalog.some(c=>c.id===id)) throw Error(group+" "+id);
    catalog.push({id,name:title,group,exportName,keywords:keywords||title,icon:icon||"Blocks",references:group==="panels"&&id!=="chart-panels"?[ref,id]:[ref]});
  }
}
// Pure renderers are shared by the merchant template, isolated mounts and the
// offline gallery. The latter is the only place demo rows are provided.
const business=require("./build-business.cjs")({get,part,head});
catalog.push(...business.entries);
out(target+"business.mjs",business.module);
out("demo/business-bundle.js",business.gallery);
out("saas-ui-composer/components/manifest.json",json(catalog,null,2));
out("demo/component-bundle.js",head+"globalThis.OrbitUI = Object.freeze({catalog:"+json(catalog)+"});");
out("saas-ui-composer/components/index.mjs",head+require("../saas-ui-composer/scripts/library.js").entry(catalog));
console.log("Original catalog · "+catalog.length+" entries");
