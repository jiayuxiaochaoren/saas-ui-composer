const box=$("#box");
let pendingPlan,backup,editing,logPage=1,logSize=10,searchTerm="",lastOpener,backStack=[];
const projectOf=t=>db.projects.find(p=>p.id===t.project);
const when=()=> "09/15 "+new Date().toTimeString().slice(0,5);
const closeButton='<button type="button" class="btn" data-act="close">取消</button>';
const submit=text=>`<button class="btn primary" type="submit">${text}</button>`;
const field=(title,inner,span=false)=>`<label class="field ${span?"wide":""}">${title}${inner}</label>`;
const input=(name,value,extra="")=>`<input name="${name}" value="${esc(value)}" ${extra}>`;
const select=(name,pairs,v)=>`<select name="${name}">${options(pairs,v)}</select>`;
const check=(name,value,title,on,disabled=false)=>`<label class="choice"><input type="checkbox" name="${name}" value="${esc(value)}" ${on?"checked":""} ${disabled?"disabled":""}>${esc(title)}</label>`;
function modal(title,body,form="",foot="",cls=""){
  if(!box.open)lastOpener=document.activeElement;
  box.className=cls;
  box.innerHTML=`<header><h2 id="box-title">${esc(title)}</h2>${mini("close","","关闭","x")}</header>
    <form data-kind="${form}"><div class="box-body">${body}</div><p role="alert"></p>${foot?`<footer>${foot}</footer>`:""}</form>`;
  if(!box.open)box.showModal();
  $(".box-body",box).scrollTop=0;
  const focus=$("[autofocus]",box)||$("[data-act=close]",box);
  focus.focus({preventScroll:true});
}
function closeBox(){
  box.close();box.innerHTML="";backup=null;pendingPlan=null;backStack=[];
  if(lastOpener?.isConnected)lastOpener.focus({preventScroll:true});
}
function problem(text){
  if(box.open){$("[role=alert]",box).textContent=text;return}
  notify(text);
}
function persist(next,message,id="",p=ui.project){
  if(readOnly)return false;
  if(getLocal(storage)!==revision){problem("其他标签页已更新。请刷新本页后重新操作。");return false}
  next.log=[{text:message,id,project:p,time:when()},...(db.log||[])];
  const raw=JSON.stringify(next);
  if(!setLocal(storage,raw)){problem("浏览器未能保存，请检查本地存储。");return false}
  revision=raw;db=next;return true;
}
function taskRow(t,suffix=""){
  return `<button type="button" class="result-row" data-act="task" data-id="${t.id}">${stateMark(t.status)}
   <span><b>${esc(t.title)}</b><small>${t.id} · ${esc(projectOf(t).name)} · ${dateText(t.end)}</small></span>
   <small>${esc(suffix||statusNames[t.status])}</small>${icon("caret-right",14)}</button>`;
}
function detail(t,scroll=0){
  const related=db.tasks.filter(n=>n.deps.includes(t.id));
  const me=db.people[0];
  const next=stages[stages.indexOf(t.status)+1];
  modal(t.id+" · "+projectOf(t).name,`
    <div class="detail-heading"><h2>${esc(t.title)}</h2>${flags(t)}</div>
    <div class="facts">${member(t.owner)}<span>${stateMark(t.status)} ${statusNames[t.status]}</span><span>${ribbon(t.group)} ${groupNames[t.group]}</span>
    <span>${t.start} – ${t.end}</span><span>${t.priority}优先级</span><span>${hoursText(t.hours)}</span></div>
    <div class="inline"><button type="button" class="btn" data-act="locate" data-route="gantt" data-id="${t.id}">${icon("chart-bar-horizontal")}定位排期</button><button type="button" class="btn" data-act="locate" data-route="deps" data-id="${t.id}">${icon("graph")}查看依赖</button></div>
    ${taskCover(t)}<p class="desc">${esc(t.description||"暂无说明")}</p>
    <h3>检查项 · ${t.checks.filter(c=>c.done).length}/${t.checks.length}</h3>
    ${t.checks.map((c,i)=>check("check-"+t.id,i,c.text,c.done,readOnly||t.status==="done")).join("")}
    ${readOnly||t.status==="done"?"":`<div class="inline"><input name="item" placeholder="新增检查项" aria-label="新增检查项" maxlength="90"><button type="button" class="btn" data-act="item" data-id="${t.id}">添加</button></div>`}
    <h3>前置任务 · ${t.deps.length}</h3>${t.deps.map(id=>taskRow(taskBy(id))).join("")}
    <h3>后续任务 · ${related.length}</h3>${related.map(o=>taskRow(o)).join("")}
    <h3>讨论 · ${t.comments.length}</h3>${t.comments.map(c=>`<div class="comment"><b>${esc(c.author)}</b> <small>${esc(c.time)}</small><p>${esc(c.text)}</p></div>`).join("")}
    ${readOnly?"":`<div class="inline">${avatar(me.id,26)}<input name="comment" placeholder="写下评论…" aria-label="写下评论" maxlength="500"><button class="btn" type="submit">发布</button></div>`}`,
    "comment",`${backStack.length?'<button type="button" class="btn" data-act="back">返回</button>':""}
    <span class="spacer"></span>${readOnly?"":`<button type="button" class="btn" data-act="edit" data-id="${t.id}">${icon("pencil-simple")}编辑任务</button>
    ${next?`<button class="btn primary" type="button" data-act="advance" data-id="${t.id}" ${hasBlock(t)?"disabled":""}>${["开始任务","提交验收","验收完成"][stages.indexOf(t.status)]}</button>`:""}`}`,"drawer");
  box.dataset.id=t.id;
  $(".box-body",box).scrollTop=scroll;
}
function updateDetail(t,delta,msg){
  let scroll=$(".box-body",box).scrollTop;
  const record={...t,...delta};
  if(persist({...db,tasks:db.tasks.map(o=>o.id===t.id?record:o)},msg+" · "+t.title,t.id,t.project)){
    render();detail(record,delta.comments?100000:scroll);
    if(delta.comments)$("[name=comment]").focus();
  }
}
function makeTask(status){
  let n=db.tasks.length+1;
  while(taskBy("WT-"+n))n++;
  return {id:"WT-"+n,project:ui.project,title:"",description:"",owner:ui.owner||project().members[0],status:status||ui.status||"todo",
    group:Number(ui.group)||0,priority:"中",start:ui.day||TODAY,end:ui.day||TODAY,hours:4,deps:[],checks:[],comments:[]};
}
function editTask(t){
  if(readOnly)return;
  editing=t;
  const p=projectOf(t),others=db.tasks.filter(o=>o.project===p.id&&o.id!==t.id);
  modal((taskBy(t.id)?"编辑任务":"新建任务")+" · "+p.name,`<div class="form-grid">
    ${field("任务名称",input("title",t.title,'autofocus required maxlength="80" placeholder="要交付什么？"'),true)}
    ${field("负责人",select("owner",p.members.map(id=>[id,person(id).name]),t.owner))}
    ${field("任务状态",select("status",Object.entries(statusNames),t.status))}
    ${field("开始日期",input("start",t.start,'type="date" required min="2025-01-01" max="2030-12-31"'))}
    ${field("截止日期",input("end",t.end,'type="date" required min="2025-01-01" max="2030-12-31"'))}
    ${field("计划工时（小时）",input("hours",t.hours,'type="number" min="0.5" max="2400" required step="0.5"'))}
    ${field("优先级",select("priority",["高","中","低"].map(k=>[k,k]),t.priority))}
    ${field("任务分组",select("group",Object.entries(groupNames),t.group),true)}

    ${field("任务说明",`<textarea name="description" rows="2" maxlength="1200">${esc(t.description)}</textarea>`,true)}
   </div>
   ${others.length?`<h3>前置任务 <small>完成后次日可开始</small></h3><div class="choices">${others.map(o=>check("deps",o.id,`${o.id}　${o.title} · ${dateText(o.end)}`,t.deps.includes(o.id))).join("")}</div>`:""}`,
   "task",closeButton+submit("保存任务"),"drawer");
}
function proposeShift(id,n){
  const t=taskBy(id);
  if(!t||!n||readOnly)return;
  propose({...t,start:shift(t.start,n),end:shift(t.end,n)},true);
}
function propose(t,force=false){
  if(readOnly)return;
  const old=taskBy(t.id),p=projectOf(t);
  const result=WeftData.plan(db,t);
  if(result.error){problem(result.error);return}
  const {moves,overloads}=result;
  const markDone=t.status==="done"&&t.checks.some(c=>!c.done);
  const lateChanges=[t,...moves].filter(x=>x.end>p.end&&taskBy(x.id)?.end!==x.end);
  pendingPlan={...result,t,markDone};
  if(!(force||moves.length||overloads.length||lateChanges.length||markDone)){savePlan();return}
  backup=$('form[data-kind=task]',box)?t:null;
  const span=x=>dateText(x.start)+" – "+dateText(x.end);
  modal("确认变更影响",`<h2>${esc(t.title)}</h2><p class="desc">${old?span(old)+" → ":""}${span(t)} · ${esc(person(t.owner).name)} · ${hoursText(t.hours)}</p>
   ${markDone?'<p class="warn">验收完成后，将同时勾选剩余检查项。</p>':""}
   ${moves.length?`<h3>顺延 ${moves.length} 项后续任务</h3>${moves.map(m=>`<div class="split"><b>${esc(taskBy(m.id).title)}</b><span>${span(taskBy(m.id))} → ${span(m)}</span></div>`).join("")}`:""}
   ${lateChanges.length?`<p class="warn">${lateChanges.length} 项超过项目截止日 ${p.end}，最晚至 ${lateChanges.map(x=>x.end).sort().at(-1)}。</p>`:""}
   ${overloads.length?`<h3>新增或加重的超载 · 全部项目</h3>${overloads.map(o=>`<div class="split">${member(o.owner)} ${dateText(o.date)}<b class="late">${hoursText(o.hours)} / ${hoursText(o.capacity)}</b></div>`).join("")}`:""}
   <p class="desc">确认后更新任务排期，项目截止日保持不变。</p>`,"confirm",`<button type="button" class="btn" data-act="cancel-plan">${backup?"继续编辑":"取消"}</button>`+submit("确认保存"));
}
function savePlan(){
  if(!pendingPlan||readOnly)return;
  const {t,tasks,moves,markDone}=pendingPlan,old=taskBy(t.id);
  if(markDone)tasks.find(o=>o.id===t.id).checks=t.checks.map(c=>({...c,done:true}));
  const note=!old?"新建任务":t.status!==old.status?"移至"+statusNames[t.status]:t.start!==old.start||t.end!==old.end?"调整排期":"更新任务";
  if(!persist({...db,tasks},note+" · "+t.title+(moves.length?"，顺延 "+moves.length+" 项":""),t.id,t.project))return;
  closeBox();ui.focus=t.id;
  if(t.project===ui.project&&(!old||ui.route==="list")&&!filtered().includes(taskBy(t.id)))Object.assign(ui,defaults());
  if(!old&&ui.route==="list")ui.page=Math.ceil(filtered().length/ui.size);
  render();notify(note+" · "+t.id+(moves.length?"，已顺延 "+moves.length+" 项":""));
}
function filters(){
  modal("筛选项目任务",`<div class="form-grid">
    ${field("负责人",select("owner",[["","全部成员"],...project().members.map(id=>[id,person(id).name])],ui.owner))}
    ${field("分组",select("group",[["","全部分组"],...Object.entries(groupNames)],ui.group))}
    ${field("状态",select("status",[["","全部状态"],...Object.entries(statusNames)],ui.status))}
    ${field("风险",select("risk",[["","全部任务"],["blocked","等待前置"],["late","已逾期"]],ui.risk))}
    ${field("有计划工时的日期",input("day",ui.day,'type="date"'),true)}</div>`,"filter",closeButton+submit("应用筛选"));
}
function dayDetail(owner,date){
  const day=WeftData.load(db,owner,date);
  modal(person(owner).name+" · "+date,`<h3>全部项目 · 计划 ${hoursText(day.hours)} / 可用 ${day.capacity==null?"未知":hoursText(day.capacity)}</h3>
    ${day.tasks.map(t=>taskRow(t,hoursText(t.hours/workdays(t.start,t.end).length))).join("")||"<p>今天没有计划工时。</p>"}
    <p class="desc">按任务内的工作日均分计划工时，包含已完成任务。</p>`,"day");
  box.dataset.owner=owner;box.dataset.day=date;
}
function membersForm(ids,p){
  return db.people.map(m=>{
    const lock=p&&db.tasks.some(t=>t.project===p.id&&t.owner===m.id);
    return `<label class="choice"><input type="checkbox" name="members" value="${m.id}" ${ids.includes(m.id)?"checked":""} ${lock||readOnly?"disabled":""}>${member(m.id)}<small>${m.role} · ${m.capacity} h/日 ${lock?"· 有任务":""}</small></label>`;
  }).join("");
}
function projectForm(create=false,team=false){
  const p=create?null:project();
  modal(create?"新建项目":team?"成员管理":p.name,`${team?"":`<div class="form-grid">
   ${field("项目名称",input("name",p?.name||"",`required maxlength="50" ${readOnly?"disabled":"autofocus"}`),true)}
   ${field("截止日期",input("end",p?.end||shift(TODAY,20),`type="date" required min="2025-01-01" max="2030-12-31" ${readOnly?"disabled":""}`),true)}
   ${field("项目简介",`<textarea name="description" maxlength="500" ${readOnly?"disabled":""}>${esc(p?.description)}</textarea>`,true)}
  </div>`}<h3>项目成员</h3>${membersForm(p?.members||[db.people[0].id],p)}
  <small>移除成员前，请先将其任务改派给其他人。</small>`,create?"create":team?"team":"project",readOnly?"":closeButton+submit(create?"创建项目":"保存"));
}
function searchResults(term){
  const mine=$("form",box).dataset.kind==="mine";
  const tasks=db.tasks.filter(t=>(!mine||t.owner===db.people[0].id&&t.status!=="done")&&
    [t.id,t.title,projectOf(t).name,person(t.owner).name].join(" ").toLowerCase().includes(term.trim().toLowerCase()));
  const page=orbitPagination({total:tasks.length,page:logPage,size:logSize,compact:true,label:"查找结果"});
  $("#matches").innerHTML=tasks.slice(page.start,page.end).map(t=>taskRow(t)).join("")+page.html||'<p class="desc">没有匹配的任务</p>';
}
function showSearch(mine,term="",page=1){
  searchTerm=term;logPage=page;
  modal(mine?"我的未完成任务":"搜索全部任务",`<input id="global-search" type="search" aria-label="任务关键词" placeholder="输入任务名、编号、项目或负责人" autofocus value="${esc(term)}"><div id="matches"></div>`,mine?"mine":"search");searchResults(term);
}
function showLog(page=1){
  logPage=page;
  const logs=[...(db.log||[]),...db.tasks.flatMap(t=>t.comments.filter(c=>c.seed!==false).map(c=>({id:t.id,project:t.project,time:c.time,text:c.author+" 评论了「"+t.title+"」"}))).sort((a,b)=>b.time.localeCompare(a.time))].filter(o=>o.project===ui.project);
  const pg=orbitPagination({total:logs.length,page,size:logSize,label:"项目动态",compact:true});
  modal("项目动态",logs.slice(pg.start,pg.end).map(o=>`<button type="button" class="result-row" data-act="${o.id?"task":"project-edit"}" data-id="${o.id}">${icon("pulse")}<span>${esc(o.text)}<small>${esc(o.time)}</small></span>${icon("caret-right")}</button>`).join("")+pg.html||"暂时没有动态","log");
}
function chooseProject(id){
  closeBox();Object.assign(ui,defaults(),{project:id,focus:"",route:"board"});
  render({push:true});window.scrollTo(0,0);
}
function submitForm(form){
  const kind=form.dataset.kind,data=new FormData(form),values=Object.fromEntries(data.entries());
  if(kind==="filter"){Object.assign(ui,values,{page:1});closeBox();render();return}
  if(readOnly)return;
  if(kind==="task"){
    const t={...editing,...values,group:Number(values.group),hours:Number(values.hours),deps:data.getAll("deps")};
    if(t.end<t.start||days(t.start,t.end).length>366)return problem("请检查起止日期，单项排期最长一年。");
    propose(t);
  }
  if(kind==="confirm")savePlan();
  if(["team","create","project"].includes(kind)){
    const created=kind==="create",p=created?{id:"p"+(db.projects.length+1)}:{...project()};
    if(kind!=="team")Object.assign(p,{name:values.name.trim(),end:values.end,description:values.description});
    p.members=$$("[name=members]:checked",form).map(n=>n.value);
    if(!p.members.length||!p.name)return problem("请填写项目名并保留至少一名成员。");
    const list=created?[...db.projects,p]:db.projects.map(o=>o.id===p.id?p:o);
    if(!persist({...db,projects:list},created?"创建项目":kind==="team"?"更新成员":"更新项目","",p.id))return;
    if(created)chooseProject(p.id);
    else {if(!p.members.includes(ui.owner))ui.owner="";closeBox();render()}
    notify("已保存项目");
  }
  if(kind==="comment"){
    const task=taskBy(box.dataset.id);
    if(!values.comment.trim())return problem("请填写评论内容。");
    updateDetail(task,{comments:[...task.comments,{author:db.people[0].name,time:when(),text:values.comment.trim(),seed:false}]},"发布评论");
  }
  if(kind==="reset"){
    const fresh=WeftData.seed(),raw=JSON.stringify(fresh);
    if(!setLocal(storage,raw))return problem("无法保存到浏览器");
    revision=raw;db=fresh;chooseProject(db.projects[0].id);notify("已恢复示例");
  }
}
function toggleFilter(k,id){
  ui[k]=ui[k]===id?"":id;ui.page=1;render();
}
function handleClick(el){
  const {act,id,field:dimension,owner,date}=el.dataset;
  const t=taskBy(id);
  if(el.closest("#rail")&&act!=="collapse")document.body.classList.remove("open-menu");
  switch(act){
    case "collapse":
      if(matchMedia("(max-width:920px)").matches)document.body.classList.toggle("open-menu");
      else document.body.classList.toggle("is-compact");
      break;
    case "theme":{
      const theme=document.documentElement.dataset.theme==="dark"?"light":"dark";
      document.documentElement.dataset.theme=theme;setLocal("weft-theme",theme);renderShell();break;
    }
    case "settings":
      modal("演示设置",`<p class="desc">虚构团队，演示日期 2026 年 9 月 15 日。任务、排期与评论保存在当前浏览器。每周一至周五为工作日，未接入外部服务。</p>
        <div class="split">${member(db.people[0].id)}${fixedRead?"只读成员":`<button class="btn" data-act="role" type="button">切换为${readOnly?"项目负责人":"只读成员"}</button>`}</div>
        ${readOnly?"":'<button type="button" class="link" data-act="reset">恢复初始示例</button>'}`);break;
    case "role":if(!fixedRead){readOnly=!readOnly;closeBox();render()}break;
    case "reset":if(!readOnly)modal("恢复初始示例","当前浏览器中的织序项目修改将被清除。","reset",closeButton+submit("确认恢复"));break;
    case "find":showSearch(false);break;
    case "mine":showSearch(true);break;
    case "log":showLog();break;
    case "projects":modal("全部项目",db.projects.map(p=>{
      const ts=db.tasks.filter(o=>o.project===p.id);
      return `<button type="button" data-act="project" data-id="${p.id}" class="result-row">${icon("folder-simple",22)}
        <span><b>${esc(p.name)}</b><small>${esc(p.description)}</small><small>${ts.filter(t=>t.status==="done").length} / ${ts.length} 已完成 · 截止 ${p.end}</small></span>${icon("caret-right")}</button>`;
    }).join(""),"",readOnly?"":'<button class="btn primary" type="button" data-act="add-project">新建项目</button>');break;
    case "team":projectForm(false,true);break;
    case "add-project":if(!readOnly)projectForm(true);break;
    case "project-edit":projectForm();break;
    case "project":chooseProject(id);break;
    case "route":ui.route=id;render({push:true});break;
    case "view":case "second":{
      if(act==="second"){if(ui.view===id)ui.view=ui.compare;ui.compare=id}
      else {if(ui.compare===id)ui.compare=ui.view;ui.view=id}
      renderGraphic();syncURL();document.body.dataset.view=ui.view;
      $(`[data-act="${act}"][data-id="${id}"]`)?.focus({preventScroll:true});break;
    }
    case "compare":ui.compare=ui.compare?"":ui.view==="A"?"B":"A";renderGraphic();syncURL();break;
    case "fold":ui.fold=!ui.fold;renderGraphic();renderTools();break;
    case "slice":toggleFilter(dimension,id);break;
    case "range":modal(el.matches(".wf-yarn")?el.dataset.caption:"期间任务",el.dataset.keys.split(" ").filter(Boolean).map(key=>taskRow(taskBy(key))).join("")||"这段时间没有任务");break;
    case "filter":filters();break;
    case "blocked":case "late":toggleFilter("risk",act);break;
    case "clear":Object.assign(ui,defaults());render();break;
    case "task":{
      if(box.open){
        const kind=$("form",box).dataset.kind,old=box.dataset.id,top=$(".box-body",box).scrollTop,page=logPage;
        if(kind==="comment")backStack.push(()=>detail(taskBy(old),top));
        if(["search","mine"].includes(kind))backStack.push(()=>showSearch(kind==="mine",searchTerm,page));
        if(kind==="log")backStack.push(()=>showLog(page));
        if(kind==="day")backStack.push(()=>dayDetail(box.dataset.owner,box.dataset.day));
      }
      if(t)detail(t);break;
    }
    case "locate":locate(t,el.dataset.route);break;
    case "load-day":dayDetail(owner,date);break;
    case "pan":{
      const levels=$$(".level");
      if(levels.length>1)$(".graph-scroll").scrollLeft+=Number(id)*(levels[1].offsetLeft-levels[0].offsetLeft);
      break;
    }
    case "node":{
      ui.focus=id;
      const left=$(".graph-scroll").scrollLeft;
      renderSurface();$(".graph-scroll").scrollLeft=left;
      $(".node[aria-pressed=true]").focus({preventScroll:true});break;
    }
    case "new":editTask(makeTask(id));break;
    case "edit":editTask(t);break;
    case "advance":propose({...t,status:stages[stages.indexOf(t.status)+1]});break;
    case "item":{
      const text=$("[name=item]").value.trim();
      if(text)updateDetail(t,{checks:[...t.checks,{text,done:false}]},"新增检查项");
      else problem("请填写检查项。");
      break;
    }
    case "back":backStack.pop()?.();break;
    case "cancel-plan":if(backup){const task=backup;backup=pendingPlan=null;editTask(task)}else closeBox();break;
    case "close":closeBox();break;
  }
}
function locate(t,route){
  closeBox();
  if(!filtered().some(o=>o.id===t.id))Object.assign(ui,defaults());
  ui.project=t.project;ui.route=route;ui.focus=t.id;
  render({push:true,restoreFocus:false});
  const row=()=>$(`.ws-job[data-key="${t.id}"]`);
  if(route==="gantt")row()?.querySelector("[data-ws-jump]")?.click();
  const target=route==="gantt"?row()?.querySelector(".ws-band"):$(".node[aria-pressed=true]");
  if(target){
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"center",inline:"center"});
    if(route==="gantt"){
      const scroller=$(".ws-scroll"),label=$(".ws-label",row());
      const room=scroller.clientWidth-label.offsetWidth;
      scroller.scrollLeft=target.offsetLeft-Math.max(0,(room-target.offsetWidth)/2);
      row().classList.add("located");
    }
  }
}
function changePage(el,page,size){
  if(box.contains(el)){
    logPage=page;if(size)logSize=size;
    if($("form",box).dataset.kind==="log")showLog(page);
    else searchResults(searchTerm);
    $(".box-body",box).scrollTop=0;return;
  }
  ui.page=page;if(size)ui.size=size;
  renderSurface();
  if($("#tools").getBoundingClientRect().top<0)$("#tools").scrollIntoView();
}
function startWeft(){
  document.documentElement.dataset.theme=getLocal("weft-theme")==="dark"?"dark":"light";
  $("#main").innerHTML='<div class="work-grid"><div id="heading"></div><div id="graphics"></div><div id="tools"></div><div id="chips"></div><div id="surface"></div></div>';
  readURL();render();setupPreview();onDragBoard();
  document.addEventListener("click",e=>{
    const el=e.target.closest("[data-act],[data-page-to]");
    if(!el||el.disabled)return;
    if(el.hasAttribute("data-page-to"))changePage(el,Number(el.dataset.pageTo));
    else handleClick(el);
  });
  box.addEventListener("submit",e=>{e.preventDefault();submitForm(e.target)});
  box.addEventListener("cancel",e=>{e.preventDefault();closeBox()});
  document.addEventListener("keydown",e=>{
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==="Escape")document.body.classList.remove("open-menu");
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"&&!box.open){e.preventDefault();showSearch(false)}
    if(e.target.matches(".strand")&&["Enter"," "].includes(e.key)){e.preventDefault();handleClick(e.target)}
    if(e.target.name==="item"&&e.key==="Enter"){e.preventDefault();$("[data-act=item]").click()}
  });
  document.addEventListener("change",e=>{
    const el=e.target;
    if(el.matches("[data-page-size]"))changePage(el,1,+el.value);
    if(el.name?.startsWith("check-")){
      const t=taskBy(box.dataset.id);
      updateDetail(t,{checks:t.checks.map((c,i)=>+el.value===i?{...c,done:el.checked}:c)},"更新检查项");
    }
  });
  document.addEventListener("input",e=>{
    const el=e.target;
    if(el.id==="global-search"){logPage=1;searchTerm=el.value;searchResults(searchTerm)}
    if(el.id==="quick"){
      ui.q=el.value;ui.page=1;

      // Keep the native input mounted while composing text.
      const hint=$("#chips");
      hint.innerHTML=isFiltered()?`<span>${filtered().length} / ${allTasks().length} 项</span><button class="link" data-act="clear">清除筛选 ${icon("x",13)}</button>`:"";
      renderSurface();markScope();syncURL();
    }
  });
  window.addEventListener("popstate",()=>{closeBox();readURL();render()});
}
startWeft();
