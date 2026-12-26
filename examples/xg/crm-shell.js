(()=>{
  const {db,ui,route,pages,actions,go,render,esc,icon,options,btn,modal,closeModal,toast,avatar,scope,head,tag,empty,company,money,csv}=C;
  const $=s=>document.querySelector(s);
  const nav=[
    ["销售工作区",["overview","销售工作台","squares-four"],["tasks","跟进日程","calendar-dots"]],
    ["客户运营",["leads","线索管理","funnel"],["customers","客户档案","buildings"],["contacts","联系人","identification-card"]],
    ["交易管理",["pipeline","销售管道","kanban"],["contracts","合同管理","file-text"],["payments","回款管理","wallet"]],
    ["分析与管理",["reports","销售分析","chart-line-up"],["team","团队目标","target"],["log","操作记录","clock"]]
  ];
  const all=nav.flatMap(g=>g.slice(1));
  const mark=`<svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true"><g fill="var(--primary)"><path d="M1 28 16 3h10L11 28Z"/><path d="m12 33 7-12 7 12z"/></g><path d="m21 18 8-13 6 10-8 13z" fill="var(--chart-2)"/></svg>`;
  function sidebar(open){
    const small=innerWidth<=980;
    if(small){
      document.body.classList.toggle("open-nav",open);
      $("#workspace").inert=open;
    }else document.body.classList.toggle("narrow");
    const t=$("#top [data-act=sidebar]");
    t.setAttribute("aria-expanded",small?open:!document.body.classList.contains("narrow"));
    if(small&&open)$("#rail [aria-current]").focus();
    if(small&&!open)t.focus({preventScroll:true});
  }
  actions.sidebar=()=>sidebar(!document.body.classList.contains("open-nav"));
  matchMedia("(max-width:980px)").addEventListener("change",()=>{
    document.body.classList.remove("open-nav");$("#workspace").inert=false;C.shell();
  });
  const late=()=>scope(db.tasks).filter(t=>!t.done&&t.date<db.today);
  const outstanding=()=>scope(db.contracts).filter(c=>C.remaining(c)>0&&c.due<db.today);
  const iconBtn=(act,title,g,add="")=>`<button class="square plain" data-act="${act}" aria-label="${title}" title="${title}">${icon(g,20)}${add}</button>`;
  C.shell=()=>{
    const [,label]=all.find(([key])=>key===route.page),count=late().length;
    const counts={tasks:scope(db.tasks).filter(t=>!t.done&&t.date===db.today).length,leads:scope(db.leads).filter(l=>l.status==="待联系").length};
    document.title=label+" · 弦光 CRM";
    const scroll=$("#rail nav")?.scrollTop||0;
    $("#rail").innerHTML=`<button class="brand plain" aria-label="弦光 CRM 首页" data-act="go" data-id="overview">${mark}<b>弦光 <span>CRM</span></b></button>
      <nav>${nav.map(([group,...rows])=>`<div class="nav-section"><span>${group}</span>${rows.map(([page,title,g])=>`<button class="plain" data-act="go" data-id="${page}" ${route.page===page?'aria-current="page"':""} title="${title}" aria-label="${title}">${icon(g,19)}<span>${title}</span>${counts[page]?`<small title="${page==="tasks"?"今日待跟进":"待联系"}">${counts[page]}</small>`:""}</button>`).join("")}</div>`).join("")}</nav>
      <div class="foot"><button class="plain xg-inspect" data-act="usage" title="组件清单" aria-label="组件清单">${icon("shapes")}<span>组件清单</span>${icon("caret-right",15)}</button>
      <button class="profile plain" aria-label="演示设置" title="演示设置" data-act="settings">${avatar(db.owners[0],34)}<span class="who">林悦<small>${ui.read?"只读访客":"销售主管"}</small></span>${icon("gear-six")}</button></div>`;
    $("#rail nav").scrollTop=scroll;
    $("#top").innerHTML=`<div class="row"><button class="plain square" data-act="sidebar" aria-label="切换导航" aria-controls="rail" aria-expanded="${innerWidth>980&&!document.body.classList.contains("narrow")}">${icon("sidebar",21)}</button><i></i><span class="crm-org">弦光科技</span><span class="crm-crumb">${icon("caret-right",13)}</span><strong>${label}</strong></div>
      <div class="row">
        <div class="tabs xg-editions" role="group" aria-label="切换 CRM 版本">${[["original","原版"],["library","组件版"]].map(([key,text])=>`<button type="button" data-act="edition" data-edition="${key}" aria-pressed="${ui.library===(key==="library")}">${text}</button>`).join("")}</div>
        <button class="finder plain" data-act="search" aria-label="全局搜索">${icon("magnifying-glass",17)}<span>搜索客户、商机或合同</span><kbd>⌘ K</kbd></button>
        <span class="sample">${icon("database",16)}${ui.transient?"临时数据":ui.read?"只读演示":"模拟数据"}</span>
        ${iconBtn("settings","主题与演示设置","palette")}
        ${iconBtn("inbox","待办提醒","bell",count||outstanding().length?"<i></i>":"")}
      </div>`;
    document.body.dataset.page=route.page;
  };
  actions.usage=()=>{if(document.body.classList.contains("open-nav"))sidebar(false);Kit.list()};
  function syncEdition(){
    if(location.protocol==="file:")return;
    const url=new URL(location.href),current=ui.library?"library":"original";
    if(url.searchParams.get("edition")===current)return;
    url.searchParams.set("edition",current);
    history.replaceState(history.state,"",url);
  }
  window.addEventListener("popstate",syncEdition);
  actions.edition=b=>{
    const key=b.dataset.edition;
    if(ui.library===(key==="library"))return;
    ui.library=key==="library";
    syncEdition();
    $("#toast").classList.remove("show");
    $("#toast").replaceChildren();
    render();
    if($("#dialog").open)closeModal();
    $('#top [data-edition="'+key+'"]').focus({preventScroll:true});
  };
  const scopeText=()=>ui.owner||"全部成员";
  C.scopeText=scopeText;
  function addScope(){
    if(["log","team"].includes(route.page))return;
    const title=$("#main .title");if(!title)return;
    let tools=title.querySelector(":scope > .row");
    if(!tools){tools=document.createElement("div");tools.className="row wrap";title.append(tools)}
    const choices=[["","全部成员"],...db.owners.map(v=>[v,v])];
    const picker=ui.library?Kit.render("ui-select",{region:"owner",label:"销售负责人",id:"crm-scope",value:ui.owner,choices:choices.map(([value,label])=>({value,label}))}):`<select aria-label="销售负责人" id="crm-scope">${options(choices,ui.owner)}</select>`;
    tools.insertAdjacentHTML("afterbegin",`<label class="crm-scope">${icon("users",16)}${picker}</label>`);
    $("#crm-scope").onchange=e=>{ui.owner=e.target.value;go(route.page,{},true)};
  }
  C.after.push(addScope);
  function searchResults(q){
    const contacts=db.contacts.map(r=>({...r,owner:company(r.customer)?.owner}));
    const result=[
      ["customers","客户",db.customers,c=>c.name+" · "+c.city],
      ["customers","联系人",contacts,c=>c.name+" · "+company(c.customer)?.name+" · "+c.phone],
      ["pipeline","商机",db.deals,d=>company(d.customer)?.name+" · "+d.title],
      ["contracts","合同",db.contracts,c=>c.id+" · "+company(c.customer)?.name+" · "+c.title],
      ["leads","线索",db.leads,c=>c.name+" · "+c.contact],
      ["tasks","跟进",db.tasks,c=>company(c.customer)?.name+" · "+c.title]
    ].flatMap(([page,kind,rows,label])=>scope(rows).filter(r=>(r.id+label(r)).toLowerCase().includes(q.trim().toLowerCase())).slice(0,q?15:2).map(r=>
      `<button class="plain" data-act="crm-result" data-page="${page}" data-id="${esc(kind==="联系人"?r.customer:r.id)}">${tag(kind)}<span>${esc(label(r))}</span>${icon("arrow-up-right",15)}</button>`));
    $("#crm-results").innerHTML=result.join("")||empty("当前范围没有匹配的记录");
  }
  actions.search=()=>{
    const search=ui.library ? Kit.render("ui-search",{id:"crm-query",region:"global-search",label:"搜索",placeholder:"客户、联系人、线索、商机、合同或跟进"})
      .replace("<label ",'<label class="field xg-search" ').replace("<input ",'<input autofocus ') :
      '<label class="field"><input autofocus type="search" id="crm-query" aria-label="搜索" placeholder="客户、联系人、线索、商机、合同或跟进"></label>';
    modal("全局搜索 · "+scopeText(),search+'<div id="crm-results"></div>');
    searchResults("");
    $("#crm-query").oninput=e=>searchResults(e.target.value);
    $("#crm-query").onkeydown=e=>{const first=$("#crm-results button");if(e.key==="Enter")first?.click();if(e.key==="ArrowDown")first?.focus()};
  };
  actions["crm-result"]=b=>go(b.dataset.page,{id:b.dataset.id});
  actions.inbox=()=>{
    const lines=[...late().map(t=>["tasks",t,t.date,t.title]),...outstanding().map(c=>["payments",c,c.due,"待回款 "+money(C.remaining(c))])];
    modal("逾期提醒 · "+scopeText(),`<div class="stack">${lines.map(([page,r,day,text])=>`<button class="plain between wrap" data-act="crm-result" data-page="${page}" data-id="${r.id}"><b>${esc(company(r.customer).name)}</b>${esc(text)}${tag(C.short(day),"bad")}</button>`).join("")||empty("没有逾期事项")}</div>`);
  };
  actions.settings=()=>{
    modal("主题与演示设置",`<div class="stack"><h3>工作区配色</h3>
      <div class="crm-palettes">${Object.entries(crmSkins).map(([k,v])=>`<button class="skin" data-palette="${k}" data-act="crm-theme" data-id="${k}" aria-pressed="${k===document.documentElement.dataset.palette}"><i></i>${esc(v)}</button>`).join("")}</div>
      <p class="muted sm">演示日期为 2026 年 6 月 18 日。${ui.isolated?"预览中的操作仅在当前页面有效。":ui.transient?"浏览器未开放存储，刷新将恢复示例。":"修改仅保存在本机浏览器，使用虚构数据体验。"}</p>
      ${queryRead()?"":btn(ui.read?"切换到可编辑模式":"切换到只读模式","crm-access","","eye")}
      ${ui.read?"":btn("恢复初始演示数据","crm-reset","","arrow-counter-clockwise","danger")}</div>`);
  };
  function queryRead(){return new URLSearchParams(location.search).get("access")==="read"}
  actions["crm-theme"]=b=>{
    const k=b.dataset.id;if(!Object.hasOwn(crmSkins,k))return;
    document.documentElement.dataset.palette=k;
    Kit.recolor();
    document.querySelectorAll("#dialog .skin").forEach(item=>item.setAttribute("aria-pressed",item===b));
    if(!ui.isolated)try{localStorage.setItem("xg.crm.skin",k)}catch{}
  };
  actions["crm-access"]=()=>{if(!queryRead()){ui.read=!ui.read;closeModal();render();toast(ui.read?"已切换为只读访问":"已恢复编辑权限")}};
  actions["crm-reset"]=()=>modal("恢复演示数据","本地新增和修改的记录将被清除，恢复到初始示例。",btn("取消","close")+btn("确认恢复","crm-restore","","","primary"));
  actions["crm-restore"]=()=>{
    if(ui.read)return;
    if(!ui.isolated)try{localStorage.removeItem("xg.crm.v1")}catch{}
    location.replace(location.pathname+location.search+"#overview");location.reload();
  };
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!$("#dialog").open&&document.body.classList.contains("open-nav"))sidebar(false);
    if(e.key.toLowerCase()==="k"&&(e.metaKey||e.ctrlKey)&&!$("#dialog").open){e.preventDefault();actions.search()}
  });
  pages.log=()=>{
    const page=C.paginate(db.logs,{key:"log",label:"操作记录"});
    if(ui.library) return head("操作记录","全部成员 · 在本机演示中保存的业务变更",btn("导出记录","crm-export","","download-simple"))+
      `<section class="panel"><div class="table-wrap">${Kit.render("ui-table",{region:"table",label:"操作记录",rows:page.rows,rowKey:()=>null,columns:[
        {key:"time",label:"操作时间"},{label:"操作人",renderHTML:r=>`<div class="row">${avatar(r.who,24)}${esc(r.who)}</div>`},
        {label:"业务操作",renderHTML:r=>tag(r.action,"brand")},{key:"id",label:"对象编号"},{key:"note",label:"变更说明",className:"crm-log-note"}
      ]})}</div>${page.html}</section>`;
    return head("操作记录","全部成员 · 在本机演示中保存的业务变更",btn("导出记录","crm-export","","download-simple"))+
    `<section class="panel"><div class="table-wrap"><table><thead><tr>${["操作时间","操作人","业务操作","对象编号","变更说明"].map(s=>`<th>${s}</th>`).join("")}</tr></thead>
      <tbody>${page.rows.map(r=>`<tr><td>${esc(r.time)}</td><td><div class="row">${avatar(r.who,24)}${esc(r.who)}</div></td><td>${tag(r.action,"brand")}</td><td>${esc(r.id)}</td><td class="crm-log-note">${esc(r.note)}</td></tr>`).join("")}</tbody></table></div>${page.html}</section>`;
  };
  actions["crm-export"]=()=>csv("操作记录",[["时间","操作人","操作","编号","变更说明"],...db.logs.map(r=>[r.time,r.who,r.action,r.id,r.note])]);
  const theme=new URLSearchParams(location.search).get("theme");
  let skin;
  if(!ui.isolated)try{skin=localStorage.getItem("xg.crm.skin")}catch{}
  if(Object.hasOwn(crmSkins,theme||skin))document.documentElement.dataset.palette=theme||skin;
  C.navigate();
})();
