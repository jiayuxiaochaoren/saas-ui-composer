const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const icon=(name,size=18)=>`<svg class="ph" width="${size}" height="${size}" viewBox="0 0 256 256" aria-hidden="true" fill="currentColor">${symbols[name]}</svg>`;
const fmt=n=>n.toLocaleString("en-US",{maximumFractionDigits:2});
const money=n=>"$"+fmt(n);
const percent=n=>fmt(n)+"%";
const phaseNames=["建站","验证","增长","变现"];
const phaseSymbol=i=>`<i class="phase s${i}" aria-hidden="true"></i>`;
const badge=i=>`<span class="badge">${phaseSymbol(i)}${phaseNames[i]}</span>`;
const views={
 A:["瑞士现代","portfolio","editorial-grid","inspect-traffic"],
 B:["经营分析","revenue","conversion-flow","attribute-revenue"],
 C:["项目运营","projects","phase-board","advance-project"],
 D:["数据探索","outliers","scatter-inspector","select-point"]
};
// The A studies share A's semantics, so they can never masquerade as new layouts.
const layouts=Object.keys(views);
const editions=Object.keys(launchProfiles);
for(const id of editions)views[id]=[launchProfiles[id].name,...views.A.slice(1)];
const voyages={"A6.1":["潮汐航迹","sailboat"],"A6.2":["市场海图","globe-hemisphere-west"],"A6.3":["灯塔夜航","moon"]};
const isVoyage=id=>Object.hasOwn(voyages,id);
for(const [id,[name]] of Object.entries(voyages))views[id]=[name,...views.A.slice(1)];
const samples=["A",...editions,...Object.keys(voyages),...layouts.slice(1)];
const menus={
 overview:["工作概览","squares-four"], projects:["项目管理","folder-simple"], tasks:["今日待办","list-checks"],
 discover:["机会发现","lightbulb"], keywords:["关键词库","bookmark-simple"], rivals:["竞品分析","columns"],
 links:["外链管理","graph"], seo:["SEO 监控","pulse"], income:["收益统计","wallet"], tools:["工具箱","wrench"]
};
let trialLanguage = null;
const params=new URLSearchParams(location.search);
// The design lab owns the comparison controls and keeps one live workspace.
// Standalone workspaces and the theme lab still use their own view selectors.
const launchModeLab=params.get("modeLab")==="1";
function launchModeView(){
 const mode=document.documentElement.dataset.designMode;
 const editions={classic:"A4",modern:"A5",brand:"A6.1",explore:"A6.2"};
 return Object.hasOwn(editions,mode)?editions[mode]:editions.modern;
}
const validView=x=>Object.hasOwn(views,x);
let db=LaunchData.seed();
const state={view:validView(params.get("view"))?params.get("view"):"A",second:null,days:30,scope:"",query:"",phase:-1,
 page:"overview",focus:"p1",metric:"clicks",sort:"default",mode:"all",p:1,size:10,taskIndex:0,compare:"revenue",detail:null};
if(validView(params.get("compare"))&&params.get("compare")!==state.view)state.second=params.get("compare");
const findProject=id=>db.projects.find(p=>p.id===id);
const stats=projects=>LaunchData.stats(projects,state.days);
function context(){
 const projects=db.projects.filter(p=>!state.scope||p.id===state.scope);
 const ids=new Set(projects.map(p=>p.id));
 const keywords=db.keywords.filter(k=>ids.has(k.projectId));
 const tasks=db.tasks.filter(t=>ids.has(t.projectId));
 const rows=projects.map(p=>({...p,...stats([p])}));
 return {projects,keywords,tasks,rows,selected:rows.find(p=>p.id===state.focus)||rows[0],totals:stats(projects)};
}
function act(action,label,cls="",id="",extra=""){
 return `<button type="button" class="${cls}" data-act="${action}" data-id="${esc(id)}" ${extra}>${label}</button>`;
}
function ib(action,glyph,name,id="",cls=""){
 return act(action,icon(glyph),"ico "+cls,id,`title="${esc(name)}" aria-label="${esc(name)}"`);
}
const more=(page,text="查看全部")=>act("go",text+icon("arrow-up-right",14),"more",page);
const options=(arr,value)=>arr.map(([key,label])=>`<option value="${esc(key)}" ${String(key)===String(value)?"selected":""}>${esc(label)}</option>`).join("");
function diff(now,before){
 if(!before) return `<span class="muted">暂无同期</span>`;
 const n=(now/before-1)*100;
 return `<span class="delta ${n<0?"loss":""}">${n===0?"持平":icon(n<0?"arrow-down-right":"arrow-up-right",15)+Math.abs(n).toFixed(1)+"%"}</span>`;
}
function mark(p){
 const shapes=[
 '<path d="M2 22 13 3h5L7 22zm8 0L21 3h4L15 22z"/>',
 '<path d="M3 6q10-6 20 0l-4 6-7-3 10 7-3 6q-9 4-17-2l4-6 8 4L2 10z"/>',
 '<path d="M4 3h7v12h11v7H4zM14 3h8v8h-8z"/>',
 '<path d="M3 3h11a8 8 0 0 1 4 15l5 5h-8L9 15v8H3zm6 6v5h5a2.5 2.5 0 0 0 0-5z" fill-rule="evenodd"/>',
 '<circle cx="8" cy="8" r="6"/><circle cx="18" cy="18" r="6"/><path d="M17 2h6v7h-6ZM2 17h6v6H2z"/>',
 '<path d="m13 2 11 8-11 8L2 10zM2 16l11 5 11-5v4l-11 5-11-5z"/>'
 ];
 const n=(Number(p.id.slice(1))-1)%shapes.length;
 return `<span class="logo l${n}"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 26 26" fill="currentColor">${shapes[n]}</svg></span>`;
}
function identity(p,detail=p.domain){
 return `<span class="identity">${mark(p)}<span><b>${esc(p.name)}</b><small>${esc(detail)}</small></span></span>`;
}
const brand=`<svg width="34" height="34" aria-hidden="true" viewBox="0 0 36 36"><path fill="var(--red)" d="M2 24 23 2l-5 22zM22 24l4-15 8 15z"/><path fill="currentColor" d="M1 27h34l-6 6H7z"/></svg>`;
function rail(data){
 $("#rail").innerHTML=`<div class="brand">${brand}<strong>远帆</strong>${ib("collapse","x","关闭导航","","phone")}</div>
 <nav>${Object.entries(menus).map(([key,[name,sym]],i)=>{
 const count=key==="tasks"?data.tasks.filter(t=>!t.done).length:key==="keywords"?data.keywords.filter(k=>k.saved).length:0;
 return (i===3?'<small>增长研究</small>':i===7?'<small>数据与工具</small>':"")+act("go",icon(sym)+`<span>${name}</span>`+(count?`<small>${count}</small>`:""),"",key,`aria-label="${name}" title="${name}" ${key===state.page?'aria-current="page"':""}`)
 }).join("")}</nav>
 <div class="rail-foot"><a href="orbit.html?tool=templates" title="业务模板">${icon("stack")}<span>业务模板</span>${icon("arrow-up-right",15)}</a>
 ${act("settings",`<img alt="" src="${scenePortrait(0)}" width="34" height="34"><span>林清<small>站点运营</small></span>${icon("gear-six")}`,"profile","",'aria-label="演示设置" title="演示设置"')}</div>`;
}
function header(data){
 const {page,view,second,days,scope}=state;
 const edition=isVoyage(view)?"A6":view;
 const study=editions.includes(edition);
 const choices=study?editions:layouts;
 const compareTo=study?"A":view==="A"?"A1":"";
 const switchName=study?"原版 A":"A1–A6";
 const subSwitch=compareTo?act("editions",icon(study?"arrow-left":"swatches",16)+`<span>${switchName}</span>`,"editions",compareTo,
  `title="${study?"返回原版 A 与其他布局":"试用 A1–A6 六种视觉方案"}" aria-label="${study?"返回原版 A":"切换至 A1–A6 视觉方案"}"`):"";
 $("#top").classList.toggle("has-editions",!launchModeLab&&!!compareTo);
 $("#top").classList.toggle("study",!launchModeLab&&study);
 const variants=launchModeLab?"":`<div id="variants" role="group" aria-label="${study?"A 版视觉方案":"工作台方案"}">${choices.map(id=>
 `<button aria-label="${id} ${views[id][0]}" aria-pressed="${edition===id}" data-view="${id}"><b>${id}</b><span>${views[id][0]}</span></button>`).join("")}</div>${subSwitch}
 ${act("compare",icon("columns",17)+`<span>${second?"退出对照":"左右对照"}</span>`,"compare","","aria-label='左右对照' aria-pressed='"+!!second+"'")}`;
 const collapse=ib("collapse","sidebar","切换导航","","collapse");
 const searchButton=act("search",icon("magnifying-glass",17)+"<span>搜索站点、关键词</span><kbd>⌘ K</kbd>","find","","aria-label='搜索站点、关键词'");
 const brandMode=!launchModeLab&&page==="overview" && edition==="A6";
 const pageHeading=`<div><h1>${page==="overview"?"出海工作台":menus[page][0]}</h1>${brandMode?voyageSwitch(view):!launchModeLab&&page==="overview"&&!second?`<small class="current-name">${views[view][0]}</small>`:""}<small class="scope">${page==="overview"?`${data.projects.length} 个站点<span>·</span>${data.keywords.filter(k=>!k.saved).length} 个待验证机会`:""}</small></div>`;
 const actions=`<div class="actions">${document.documentElement.hasAttribute("data-lab-frame")&&page!=="overview"?act("go","返回概览","btn","overview"):""}<label class="field">${icon("globe-hemisphere-west",16)}<select aria-label="站点范围" id="scope">${options([["","全部站点"],...db.projects.map(p=>[p.id,p.name])],scope)}</select></label>
 <label class="field">${icon("calendar-blank",16)}<select aria-label="统计周期" id="days" title="2025 年 1 月，统计至 1 月 30 日">${options([7,14,30].map(n=>[n,`01.${String(31-n).padStart(2,"0")}–01.30 · ${n}天`]),days)}</select></label>
 ${act("new",icon("plus",17)+"新建项目","btn primary")}</div>`;
 if(launchModeLab){
  $("#stage").classList.add("mode-workspace");
  $("#top").innerHTML=collapse+pageHeading+searchButton+actions;
 }else{
  $("#top").innerHTML=collapse+variants+searchButton;
  $("#heading").innerHTML=`<div class="heading${brandMode?" brand-heading":""}">${pageHeading}${actions}</div>`;
 }
}
function viewContent(code,data){
 const [name,focus,structure,entry]=views[code];
 const sample=isVoyage(code)?launchProfiles.A6:launchProfiles[code]||trialLanguage;
 const renderer=isVoyage(code)?voyageOverview:launchProfiles[code]?compositions.A:compositions[code];
 const appearance=code==="A"&&trialLanguage?editions.find(id=>launchProfiles[id]===sample):code;
 const skin=isVoyage(code)?"vA6 voyage v"+code.replace(".","-"):"v"+(appearance||code);
 return `<section class="pane ${skin}" ${sample?`data-expression="${sample.key}" data-lead="${sample.lead}"`:""} data-composition="${code}" data-focus="${focus}" data-structure="${structure}" data-entry="${entry}" aria-label="${name}">${renderer(data,sample,code)}</section>`;
}
// The two panes are separate size containers. Measure the natural grid rows
// together, after clearing the old minimums, so both can shrink on resize.
function alignStudies(main){
 const grids=main.querySelectorAll(".editor");
 if(grids.length!==2)return;
 const [left,right]=[...grids].map(grid=>[...grid.children]);
 for(const panel of [...left,...right])panel.style.removeProperty("min-height");
 if(!matchMedia("(min-width:951px)").matches)return;
 const heights=left.map((panel,i)=>Math.max(panel.getBoundingClientRect().height,right[i].getBoundingClientRect().height));
 heights.forEach((h,i)=>{left[i].style.minHeight=right[i].style.minHeight=h+"px"});
}
const comparisonSize=new ResizeObserver(([entry])=>{
 if(entry.target.isConnected)alignStudies(entry.target.closest("#main"));
});
function render(){
 comparisonSize.disconnect();
 plotSize.disconnect();
 voyageSize.disconnect();
 const data=context();
 rail(data); header(data);
 const main=$("#main"),{view,second,page}=state;
 const [name,focus,structure,entry]=views[view];
 Object.assign(main.dataset,{view,focus,structure,entry});
 main.className=second&&page==="overview"?"split":"";
 main.innerHTML=page!=="overview"?directory(data):!second?viewContent(view,data):
 [view,second].map((code,i)=>`<div class="compare-pane"><div class="compare-label"><b><span>${i?"右侧":"左侧"}方案</span><span>${i?"下方":"上方"}方案</span></b>
 <select aria-label="${i?"右侧":"左侧"}方案" data-compare="${i}">${options(samples.map(k=>[k,k+"  "+views[k][0]]),code)}</select>${act("jump",icon("arrow-right",15)+"看 "+(i?view:second),"other",i?0:1)}${i?ib("compare","x","结束对照"):ib("swap","arrows-down-up","交换方案")}</div>${viewContent(code,data)}</div>`).join("");
 if(main.querySelector(".voyage"))bindVoyage(main,data);
 if(main.querySelectorAll(".editor").length===2){
  main.classList.add("paired");
  alignStudies(main);
  // Its width follows a pane. Its height does not depend on the aligned rows.
  comparisonSize.observe(main.querySelector(".compare-label"));
 }
 const plot=main.querySelector(".plot");
 if(plot){plotSites(plot,data);plotSize.observe(plot)}
 document.title=(page==="overview"?views[view][0]:menus[page][0])+" · 远帆出海工作台";
}
