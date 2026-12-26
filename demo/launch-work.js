const box=$("#box");
const projectOptions=id=>options(db.projects.map(p=>[p.id,p.name]),id||context().selected.id);
const formEnd=(label)=>`<div role="alert"></div><footer>${act("close","取消","btn")}<button class="btn primary">${label}</button></footer>`;
const selectProject=id=>`<label>所属项目<select name="projectId">${projectOptions(id)}</select></label>`;
let returnFocus,seedId=100,noticeTimer;
function message(text){
 const n=$("#notice"); n.textContent=text;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.textContent="",2400);
}
function locationOf(el){
 if(!el?.matches("button,input,select,a"))return;
 const scope=el.closest("[data-composition]")?.dataset.composition;
 const key=["data-act","data-view","data-task","data-page-to","data-page-step","data-page-size","id"].find(k=>el.hasAttribute(k));
 if(!key)return;
 const role=el.matches(".stage-lead")?".stage-lead":el.matches(".dot")?".dot":"";
 return (scope?'[data-composition="'+scope+'"] ':"")+el.localName+role+'['+key+'="'+CSS.escape(el.getAttribute(key))+'"]'+(el.dataset.id?'[data-id="'+CSS.escape(el.dataset.id)+'"]':"");
}
function draw(target=locationOf(document.activeElement)){
 render();
 if(target)$(target)?.focus({preventScroll:true});
}
function modal(label,body){
 if(!box.open)returnFocus=locationOf(document.activeElement);
 box.innerHTML=`<div class="title"><h2 id="box-title">${label}</h2>${ib("close","x","关闭")}</div>${body}`;
 if(!box.open)box.showModal();
 box.scrollTop=0;(box.querySelector("[autofocus]")||box.querySelector("button")).focus();
}
function finish(note){
 if(box.open)box.close();
 draw(returnFocus);returnFocus=null;
 if(note)message(note);
}
function contact(id){
 const p=findProject(id),t=stats([p]);
 const terms=db.keywords.filter(k=>k.projectId===id);
 modal("项目详情",`<div class="summary-line">${identity(p)}${badge(p.phase)}</div>
 <p>${esc(p.market)} · 当前阶段 ${p.age} 天 · 近 ${state.days} 天</p>
 <ol class="path" aria-label="项目进度">${phaseNames.map((name,n)=>`<li ${n===p.phase?'aria-current="step"':""} class="${n<=p.phase?"passed":""}">${n<p.phase?icon("check",14):n+1} ${name}</li>`).join("")}</ol>
 <dl class="facts">${Object.keys(metrics).map(m=>`<div><dt>${metrics[m][0]}</dt><dd>${value(m,t[m])}</dd></div>`).join("")}</dl>
 <div class="subhead">下一步</div><p>${esc(p.task)}</p>
 ${terms.length?`<div class="subhead">关联关键词</div>${terms.map(k=>act("keyword",esc(k.term)+icon("caret-right",15),"result",k.id)).join("")}`:""}
 <footer>${act("edit","编辑项目","btn",id)}${act("add-task","添加待办","btn",id)}${p.phase<3?act("advance","推进至"+phaseNames[p.phase+1],"btn primary",id):act("scope","查看本站","btn primary",id)}</footer>`);
}
function projectForm(id="",phase=0){
 const p=findProject(id);
 modal(p?"编辑项目":"新建项目",`<form data-form="project" data-id="${id}">
 <label>项目名称<input name="name" autofocus required maxlength="42" value="${esc(p?.name)}" placeholder="例如 SiteUD"></label>
 <label>站点域名<input name="domain" autocomplete="off" required maxlength="100" placeholder="siteud.com" value="${esc(p?.domain)}"></label>
 <div class="pair"><label>主要市场<input required name="market" maxlength="16" value="${esc(p?.market||"美国")}"></label>
 <label>当前阶段<select name="phase">${options(phaseNames.map((n,i)=>[i,n]),p?.phase??phase)}</select></label></div>
 <label>下一步任务<input name="task" maxlength="70" placeholder="配置首页与搜索收录" value="${esc(p?.task)}"></label>
 ${formEnd(p?"保存修改":"创建项目")}</form>`);
}
function advance(id){
 const p=findProject(id);
 modal("推进项目",`<div class="summary-line">${identity(p)}${badge(p.phase)}${icon("arrow-right")}${badge(p.phase+1)}</div><form data-form="advance" data-id="${id}">
 <label>下一步任务<input name="task" maxlength="70" required autofocus value="${["","验证首批自然流量","拓展高意图关键词","验证付费转化"][p.phase+1]}"></label>
 ${formEnd("确认推进")}</form>`);
}
function keyword(id){
 const k=db.keywords.find(k=>k.id===id);
 modal("关键词详情",`<h3>${esc(k.term)}</h3><dl class="facts"><div><dt>月搜索量</dt><dd>${fmt(k.volume)}</dd></div><div><dt>难度</dt><dd>${k.difficulty}</dd></div><div><dt>机会评分</dt><dd>${k.score}</dd></div></dl>
 <div class="subhead">近 14 天搜索趋势</div><div class="history">${spark(k.trend)}</div>
 ${openButton(findProject(k.projectId))}<footer>${act("save",k.saved?"移出词库":"加入词库","btn primary",k.id)}</footer>`);
}
function taskForm(id){
 modal("添加待办",`<form data-form="task">${selectProject(id)}
 <label>待办事项<input autofocus name="text" required maxlength="80" placeholder="填写要完成的事项"></label>${formEnd("添加")}</form>`);
}
function dataTable(rows,fields,brief=false){
 const key=fields.includes(state.sort)?state.sort:fields[0];
 const sorted=sortRows(rows,key);
 const list=brief?sorted.slice(0,5):sorted;
 return `<div class="scroll"><table><thead><tr><th>站点</th><th>点击趋势</th>${fields.map(m=>`<th aria-sort="${key===m?state.asc?"ascending":"descending":"none"}">${act("sort",metrics[m][0]+(key===m?state.asc?" ↑":" ↓":""),"",m)}</th>`).join("")}</tr></thead><tbody>
 ${list.map(p=>`<tr>${`<td>${openButton(p)}</td><td>${spark(p.series.map(d=>d.clicks))}</td>`}${fields.map(m=>`<td>${value(m,p[m])}</td>`).join("")}</tr>`).join("")}
 </tbody></table></div>`;
}
const sortRows=(rows,key)=>[...rows].sort((a,b)=>(state.asc?-1:1)*(b[key]-a[key]));
function findMatches(rows,fields){
 const q=state.query.trim().toLowerCase();
 return rows.filter(row=>fields(row).toLowerCase().includes(q));
}
function collection(d){
 const {page}=state;
 const words=page==="keywords"||page==="discover";
 let rows,renderRows;
 if(words){
  rows=findMatches(d.keywords.filter(k=>page==="keywords"?k.saved:!k.saved),k=>k.term+" "+findProject(k.projectId).name);
  renderRows=list=>`<div class="keyword-row tablehead"><span>关键词</span><span>近 14 天</span><span>月搜索量</span><span>难度</span><span>评分</span><span></span></div>`+list.map(keywordRow).join("");
 }else if(page==="tasks"){
  rows=findMatches(d.tasks,t=>t.text+" "+findProject(t.projectId).name).filter(t=>state.mode==="all"||t.done===(state.mode==="done"));
  renderRows=list=>list.map(t=>`<div class="task-entry">${taskRow(t)}<small>${esc(findProject(t.projectId).name)}</small></div>`).join("");
 }else if(page==="links"){
  rows=findMatches(db.links.filter(l=>!state.scope||l.projectId===state.scope),l=>l.domain+" "+findProject(l.projectId).name);
  renderRows=list=>list.map(l=>`<div class="link-row">${openButton(findProject(l.projectId))}<b>${esc(l.domain)}</b>${act("link-status",l.live?"已上线":"待提交","btn",l.id)}</div>`).join("");
 }else{
  rows=findMatches(d.rows,p=>p.name+" "+p.domain+" "+p.market+" "+p.task);
  if(page==="projects"){
   rows=rows.filter(p=>state.phase<0||p.phase===state.phase);
   renderRows=list=>`<div class="project-row tablehead"><span>项目 / 域名</span><span>阶段</span><span class="task-label">下一步</span><span class="amount">点击量</span><span></span></div>`+list.map(p=>projectRow(p)).join("");
  }else{
   const fields=page==="income"?["revenue","conversions","clicks"]:["clicks","impressions","ctr","rank","revenue"];
   rows=sortRows(rows,fields.includes(state.sort)?state.sort:fields[0]);
   renderRows=list=>dataTable(list,fields);
  }
 }
 const bar=orbitPagination({label:menus[page][0],page:state.p,size:state.size,total:rows.length});
 state.p=bar.page;
 return `<small class="count">共 ${rows.length} 条</small>${rows.length?renderRows(rows.slice(bar.start,bar.end)):empty(state.query?"没有匹配结果":"暂无记录")}${rows.length>10?bar.html:""}`;
}
function directory(d){
 const {page}=state;
 if(page==="tools")return `<div class="tools"><section class="panel">${title("UTM 链接生成器")}<form data-form="utm">
 <label>目标网址<input type="url" required name="url" value="https://${esc(d.selected.domain)}/"></label>
 <div class="pair"><label>来源<input required name="source" value="newsletter"></label><label>媒介<input required name="medium" value="email"></label></div>
 <label>活动名称<input name="campaign" required placeholder="launch"></label><button class="btn primary">生成链接</button><div role="alert"></div></form><output id="utm"></output></section>
 <section class="panel">${title("点击率试算")}<form id="estimate"><label>预计曝光量<input type="number" name="impressions" value="${d.totals.impressions}" min="0"></label><label>预计点击率（%）<input type="number" name="rate" value="${d.totals.ctr}" step=".01" min="0" max="100"></label></form><div class="subhead">预计点击量</div><output id="forecast"></output></section></div>`;
 if(page==="rivals")return compareRival(d);
 const above=page==="income"?`<div class="income-grid">${incomeCard(d)}${contributors(d)}</div>`:page==="seo"?`<section class="panel trend">${switchMetrics(d.totals,["clicks","impressions","revenue"])}${bars(d.totals,state.metric)}</section>`:"";
 const filters=page==="tasks"?`<select aria-label="完成状态" id="mode">${options([["all","全部状态"],["open","未完成"],["done","已完成"]],state.mode)}</select>${act("add-task","添加待办","btn")}`:
 page==="projects"?`<select aria-label="项目阶段" id="phase">${options([[-1,"全部阶段"],...phaseNames.map((n,i)=>[i,n])],state.phase)}</select>`:
 page==="links"?act("add-link","登记外链","btn"):"";
 return above+`<section class="panel directory"><div class="filters"><label>${icon("magnifying-glass")}<input id="query" type="search" aria-label="筛选列表" value="${esc(state.query)}" placeholder="搜索${menus[page][0]}"></label>${filters}</div>
 <div id="collection">${collection(d)}</div></section>`;
}
// Fictional competitor observations are separate from owned traffic and revenue.
function compareRival(d){
 const i=state.rival||0,source=[["ToolAtlas",17400,2.12,8.5],["PixelType",10300,1.69,16.2],["DocEase",2600,2.96,11.6]];
 const [name,clicks,ctr,rank]=source[i],t=d.totals;
 return `<section class="panel rival">${title("自然搜索对照",`<select id="rival" aria-label="竞品">${options(source.map(([n],i)=>[i,n]),i)}</select>`)}
 <p>本方与竞品 · 近 ${state.days} 天模拟估算</p>${[["搜索点击",t.clicks,Math.round(clicks*state.days/30)],["点击率",t.ctr,ctr],["平均排名",t.rank,rank]].map(([text,a,b])=>
 `<section><h3>${text}</h3>${[a,b].map((n,j)=>`<div><span>${j?name:state.scope?esc(d.selected.name):"全部站点"}</span><div class="track"><i style="width:${n/Math.max(a,b)*100}%"></i></div><b>${text==="点击率"?percent(n):fmt(n)}</b></div>`).join("")}</section>`).join("")}</section>`;
}
function initLinks(){
 db.links=db.projects.slice(0,5).map((p,i)=>({projectId:p.id,id:"l"+i,live:i%2===0,domain:["producthunt.com","alternativeto.net","indiehackers.com","betalist.com","dev.to"][i]}));
}
function searchResults(q="",p=1,size=10){
 const data=context();
 q=q.trim().toLowerCase();
 const list=[...data.rows.filter(r=>(r.name+" "+r.domain).toLowerCase().includes(q)).map(r=>openButton(r)),
 ...data.keywords.filter(k=>k.term.includes(q)).map(k=>act("keyword",esc(k.term)+icon("caret-right"),"result",k.id))];
 const result=orbitPagination({total:list.length,page:p,size,label:"搜索结果"});
 $("#hits").dataset.size=result.size;
 $("#hits").innerHTML=(list.slice(result.start,result.end).join("")||empty("当前站点范围内没有匹配结果"))+(list.length>10?result.html:"");
 box.scrollTop=0;
}
function dayDetails(i,metric="clicks"){
 const d=context(),t=d.totals.series[i];
 const ranked=d.rows.filter(p=>p.daily.length).sort((a,b)=>b.series[i][metric]-a.series[i][metric]).slice(0,5);
 const label=metric==="clicks"?"点击量":metrics[metric][0];
 modal(t.date+" · 当日表现",`<dl class="facts">${["clicks","impressions","revenue"].map(m=>`<div><dt>${metrics[m][0]}</dt><dd>${value(m,t[m])}</dd></div>`).join("")}</dl>
 <div class="subhead">${label}前五的站点</div>${ranked.map(p=>act("project",identity(p)+value(metric,p.series[i][metric]),"result",p.id)).join("")||empty("暂无观测记录")}`);
}
function setView(code,slot=0){
 if(slot===0){if(code===state.second)state.second=state.view;state.view=code}
 else{if(code===state.view)state.view=state.second;state.second=code}
 go("overview");
}
function go(page,phase=-1){
 if(box.open)box.close();
 document.body.classList.remove("open");
 Object.assign(state,{page,phase,p:1,query:"",sort:"default",asc:false,mode:"all"});
 const url=new URL(location.href);
 if(!launchModeLab)url.searchParams.set("view",state.view);
 if(state.second)url.searchParams.set("compare",state.second);else url.searchParams.delete("compare");
 url.hash=page==="overview"?"":page;
 if(url.href!==location.href)history.pushState(null,"",url);
 render(); window.scrollTo(0,0);
 if(page==="tools")estimate();
}
function restore(){
 const u=new URL(location.href),name=u.hash.slice(1);
 const view=launchModeLab?launchModeView():document.documentElement.hasAttribute("data-lab-frame")?state.view:validView(u.searchParams.get("view"))?u.searchParams.get("view"):"A";
 let second=launchModeLab?null:u.searchParams.get("compare");
 if(!validView(second)||view===second)second=null;
 Object.assign(state,{view,second,page:Object.hasOwn(menus,name)?name:"overview",phase:-1,p:1,query:"",mode:"all"});
 if(box.open)box.close(); render();estimate();
}
function estimate(){
 const form=$("#estimate");
 if(form)$("#forecast").textContent=form.checkValidity()?fmt(Math.round(+form.elements.impressions.value*+form.elements.rate.value/100)):"—";
}
function search(){
 modal("搜索站点和关键词",'<input type="search" autofocus id="lookup" placeholder="输入项目名、域名或关键词" aria-label="搜索关键词或域名"><div id="hits"></div>');searchResults();
}
function saveWord(id){
 const k=db.keywords.find(k=>k.id===id);k.saved=!k.saved;
 const text=k.saved?"已加入关键词库":"已移出关键词库";
 if(box.open)finish(text);else{draw();message(text)}
}
function turn(b){
 const resize=b.hasAttribute("data-page-size"),inDialog=box.contains(b);
 const bar=b.closest(".orbit-pager");
 const current=+bar.querySelector("[aria-current]").dataset.pageTo,capacity=+bar.querySelector("select").value;
 const size=resize?+b.value:capacity;
 const page=resize?Math.floor((current-1)*(inDialog?+$("#hits").dataset.size:state.size)/size)+1:+b.dataset.pageTo;
 if(inDialog)searchResults($("#lookup").value,page,size);
 else{state.p=page;state.size=size;$("#collection").innerHTML=collection(context())}
 const host=inDialog?$("#hits"):$("#collection");
 host.querySelector(resize?"select":"[aria-current=page]")?.focus({preventScroll:true});
 if(!inDialog)host.scrollIntoView({block:"start"});
}

function domainName(str){
 try{
  const url=new URL(/^[a-z]+:\/\//i.test(str)?str:"https://"+str);
  if(!/^https?:$/.test(url.protocol)||!url.hostname.includes(".")||url.username||url.password||url.hostname.split(".").some(s=>!/^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$/i.test(s)))return "";
  return url.hostname.toLowerCase();
 }catch{return ""}
}
document.addEventListener("submit",e=>{
 e.preventDefault();
 const f=e.target,info=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]));
 const error=text=>f.querySelector('[role="alert"]').textContent=text;
 const id=f.dataset.id,p=findProject(id);
 if(f.dataset.form==="project"){
  info.domain=domainName(info.domain);
  if(!info.domain)return error("请输入有效的站点域名，如 example.com");
  if(!info.name||!info.market)return error("请填写项目名称和市场");
  if(db.projects.some(x=>x.domain===info.domain&&x.id!==id))return error("该域名已有项目，请更换域名");
  info.phase=+info.phase;
  if(!info.task)info.task=["配置首页与搜索收录","验证首批自然流量","拓展高意图关键词","验证付费转化"][info.phase];
  if(p){Object.assign(p,{age:p.phase===info.phase?p.age:0},info);finish("已保存项目");return}
  const key="p"+seedId++;
  db.projects.unshift({...info,id:key,age:0,daily:[]});
  Object.assign(state,{scope:"",focus:key,p:1,query:"",phase:-1});
  expanded.add(info.phase);
  finish("已创建 "+info.name);contact(key);
 }else if(f.dataset.form==="advance"){
  if(!info.task)return error("请填写下一步任务");
  Object.assign(p,{phase:p.phase+1,age:0,task:info.task});
  expanded.add(p.phase);finish(p.name+" 已推进至"+phaseNames[p.phase]);
 }else if(f.dataset.form==="task"){
  if(!info.text)return error("请填写待办事项");
  db.tasks.unshift({...info,id:"t"+seedId++,done:false});state.taskIndex=0;state.mode="all";state.p=1;
  if(state.scope)state.scope=info.projectId;
  finish("待办已添加");
 }else if(f.dataset.form==="link"){
  info.domain=domainName(info.domain);
  if(!info.domain)return error("请填写有效的来源域名");
  if(state.scope)state.scope=info.projectId;
  db.links.unshift({...info,id:"l"+seedId++,live:false}); state.p=1; finish("已登记来源");
 }else if(f.dataset.form==="utm"){
  const u=new URL(info.url);
  if(!/^https?:$/.test(u.protocol))return error("请输入 HTTP 或 HTTPS 链接");
  for(const k of ["source","medium","campaign"])u.searchParams.set("utm_"+k,info[k]);
  error("");$("#utm").textContent=u.href;
 }
});
document.addEventListener("input",e=>{
 const b=e.target;
 if(b.id==="query"){
  state.query=b.value;state.p=1;
  $("#collection").innerHTML=collection(context());
 }else if(b.id==="lookup")searchResults(b.value);
 else if(b.closest("#estimate"))estimate();
});
document.addEventListener("change",e=>{
 const b=e.target;
 if(b.matches("[data-compare]")){
  const slot=b.dataset.compare;
  setView(b.value,+slot);
  const field=$('[data-compare="'+slot+'"]');
  if(+slot&&matchMedia("(max-width: 950px)").matches)field.closest(".compare-pane").scrollIntoView({block:"start"});
  field.focus({preventScroll:true});return;
 }
 if(b.matches("[data-page-size]")){turn(b);return}
 if(b.dataset.task){
  db.tasks.find(t=>t.id===b.dataset.task).done=b.checked;draw(locationOf(b));return;
 }
 if(!["scope","days","phase","mode","rival"].includes(b.id))return;
 state[b.id]=["scope","mode"].includes(b.id)?b.value:+b.value;
 state.p=1;
 if(b.id==="scope"){if(state.scope)state.focus=state.scope;state.taskIndex=0}
 draw();estimate();
});
function handle(e){
 const b=e.target.closest("button");if(!b||b.disabled)return;
 const {id,act:action,view}=b.dataset;
 if(view){
  const group=b.closest(".brand-switch")?".brand-switch":"#variants";
  setView(view);
  $(group+' [aria-pressed=true]')?.focus({preventScroll:true});
  return;
 }
 if(b.hasAttribute("data-page-to")){turn(b);return}
 switch(action){
 case "go":go(id);break;
 case "editions":setView(id);$('#variants [aria-pressed=true]').focus({preventScroll:true});break;
 case "compare":{
  const at=editions.indexOf(state.view);
  const next={"A6":"A6.1","A6.1":"A6.2","A6.2":"A6.3","A6.3":"A6.1"};
  state.second=state.second?null:next[state.view]||(at>=0?editions[(at+1)%editions.length]:state.view==="A"?"B":"A");
  go("overview");$("#top .compare").focus({preventScroll:true});break;
 }
 case "swap":setView(state.second);break;
 case "jump":{
  const field=$('[data-compare="'+id+'"]');
  field.closest(".compare-pane").scrollIntoView({block:"start"});field.focus({preventScroll:true});break;
 }
 case "collapse":
  if(matchMedia("(max-width: 950px)").matches){
   const open=document.body.classList.toggle("open");
   if(open)$("#rail [aria-current]")?.focus();else $("#top .collapse").focus();
  }else document.body.classList.toggle("is-compact");
  break;
 case "new":projectForm("",+id);break;
 case "project":contact(id);break;
 case "market":marketDetails(id);break;
 case "edit":projectForm(id);break;
 case "add-task":taskForm(id);break;
 case "advance":advance(id);break;
 case "search":search();break;
 case "keyword":keyword(id);break;
 case "save":saveWord(id);break;
 case "scope":state.scope=id;go("overview");break;
 case "phase":go("projects",+id);break;
 case "day":dayDetails(+id,launchModeLab||b.closest(".vA6")?state.metric:"clicks");break;
 case "cluster":showGroup(id.split(","));break;
 case "select-site":state.focus=id;finish();$("#main .inspect .site")?.focus();break;
 case "focus":state.focus=id;draw(locationOf(b));break;
 case "expand":if(!expanded.delete(+id))expanded.add(+id);draw();break;
 case "sort":state.asc=state.sort===id?!state.asc:false;state.sort=id;state.p=1;draw();break;
 case "axis":state.y=id;draw();break;
 case "metric":state.metric=id;draw();break;
 case "trend":state.compare=id;draw();break;
 case "prev-task":case "next-task":{
  const n=context().tasks.filter(t=>!t.done).length||1;
  state.taskIndex=(state.taskIndex+(action==="next-task"?1:n-1))%n;draw();break}
 case "add-link":modal("登记外链",`<form data-form="link">${selectProject()}<label>来源域名<input required autofocus name="domain" placeholder="example.com"></label>${formEnd("登记")}</form>`);break;
 case "link-status":{const link=db.links.find(l=>l.id===id);link.live=!link.live;draw();message(link.live?"已标为上线":"已改为待提交");break}
 case "settings":modal("演示设置",`<p>林清 · 站点运营</p><p>示例数据截至 2025 年 1 月 30 日。各方案共用本次操作，刷新页面将恢复初始数据。</p>
 <footer>${act("reset","恢复初始数据","btn")}${act("close","完成","btn primary")}</footer>`);break;
 case "reset":modal("恢复初始数据",`<p>将清除本次新增的项目和待办，恢复全部示例数据。</p><footer>${act("close","取消","btn")}${act("confirm","确认恢复","btn primary")}</footer>`);break;
 case "confirm":location.reload();break;
 case "close":box.close();break;
 }
}
document.addEventListener("click",handle);
box.addEventListener("close",()=>{if(returnFocus&&!box.open){$(returnFocus)?.focus({preventScroll:true});returnFocus=null}});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&!box.open&&document.body.classList.contains("open")){
  document.body.classList.remove("open");$("#top .collapse").focus();
 }
 if(e.key.toLowerCase()==="k"&&(e.metaKey||e.ctrlKey)){e.preventDefault();if(!box.open)search()}
});
function preview(e){
 const el=e.target.closest("[data-hint]");if(!el)return;
 const note=el.closest(".columns,.distribution,.curve").querySelector(".matrix-foot,.bar-readout,output");
 if(!note.dataset.original)note.dataset.original=note.textContent;
 if(e.type==="focusout"||e.type==="pointerout"){if(!el.contains(e.relatedTarget))note.textContent=note.dataset.original}
 else note.textContent=el.dataset.hint;
}
for(const event of ["pointerover","pointerout","focusin","focusout"])document.addEventListener(event,preview);
window.addEventListener("popstate",restore);
if(launchModeLab)window.addEventListener("orbit-design-mode",()=>{
 const view=launchModeView();
 if(view===state.view)return;
 // Changing a presentation must not call go(), which resets the active route,
 // its filters and modal. Keep any open form mounted, including unsaved edits.
 const retarget=target=>target?.replace(`[data-composition="${state.view}"]`,`[data-composition="${view}"]`);
 const target=retarget(locationOf(document.activeElement));
 returnFocus=retarget(returnFocus);
 state.view=view;
 if(state.page==="overview")draw(target);
});
initLinks();restore();
