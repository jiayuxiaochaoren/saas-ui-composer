globalThis.C=(()=>{
  const query=new URLSearchParams(location.search), isolated=query.get("labFrame")==="1"||query.has("preview");
  const ui={owner:"",read:query.get("access")==="read",isolated},actions={},pages={},after=[],route=Object.create(null);
  const store="xg.crm.v1";
  ui.library=query.get("edition")!=="original";
  const db=createCRMData();
  if(!isolated)try{
    const state=JSON.parse(localStorage.getItem(store));
    if(state?.today===db.today&&Object.keys(db).every(k=>k==="today"||Array.isArray(state[k])))Object.assign(db,state);
  }catch{ui.transient=true}
  function persist(){
    if(isolated||ui.read)return;
    try{localStorage.setItem(store,JSON.stringify(db));}catch{ui.transient=true}
  }
  const id=prefix=>prefix+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();
  const scope=rows=>ui.owner?rows.filter(r=>r.owner===ui.owner):rows;
  const company=key=>db.customers.find(r=>r.id===key);
  const short=value=>value?value.slice(5,10).replace("-","/"):"—";
  const date=offset=>new Date(Date.parse(db.today)+86400000*offset).toISOString().slice(0,10);
  const next=(customer,deal="")=>db.tasks.filter(t=>!t.done&&t.customer===customer&&(!deal||t.deal===deal))
    .sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];
  const paid=key=>sum(db.payments.filter(p=>p.contract===key));
  const remaining=r=>round(r.amount-paid(r.id));
  const $=s=>document.querySelector(s);
  const esc=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','>':'&gt;','<':'&lt;','"':'&quot;',"'":'&#39;'}[v]));
  function icon(name,size=18){
    return `<svg class="ph" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor">${glyphs[name]||glyphs.info}</svg>`;
  }
  const round=n=>Math.round((n+Number.EPSILON)*100)/100;
  const num=(n,d=0)=>Number(n).toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d});
  const money=n=>(n<0?'−':'')+'¥'+num(Math.abs(n),Number.isInteger(n)?0:2);
  const sum=(rs,k='amount')=>rs.reduce((s,r)=>s+Math.round(r[k]*100),0)/100;
  const head=(title,sub='',buttons='')=>`<header class="title"><div><h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:''}</div>${buttons?`<div class="row wrap">${buttons}</div>`:''}</header>`;
  const btn=(label,act,id='',g='',variant='')=>`<button type="button" data-act="${esc(act)}" data-id="${esc(id)}" class="${esc(variant)}">${g?icon(g,17):''}${esc(label)}</button>`;
  const tag=(text,tone='neutral')=>ui.library?
    Kit.render("ui-status",{region:"status",label:text}).replace('class="stage"',`class="tag ${esc(tone)}"`):
    `<span class="tag ${esc(tone)}">${esc(text)}</span>`;
  const options=(arr,v)=>arr.map(pair=>{const [key,label]=Array.isArray(pair)?pair:[pair,pair];return `<option value="${esc(key)}" ${String(key)===String(v)?'selected':''}>${esc(label)}</option>`}).join('');
  let toastTimer;
  function toast(msg) {
    const t=$('#toast');
    if(ui.library)t.innerHTML=Kit.render("ui-feedback",{region:"feedback",text:msg});
    else t.textContent=msg;
    t.classList.add('show');clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>t.classList.remove('show'),2600);
    const dlg=$('#dialog');
    if(dlg.open){const err=dlg.querySelector('.notice');if(err)err.textContent=msg}
  }
  const canWrite=()=>!ui.read;
  function csv(name,rows) {
    const data=rows.map(r=>r.map(v=>{let s=String(v??''); if(typeof v==='string'&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}).join(',')).join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv;charset=utf-8'}));
    a.download=name.replace(/\.csv$/,'')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    toast('已导出 '+(rows.length-1)+' 条记录');
  }
  const closeModal=()=>$('#dialog').close();
  function modal(title,html,footer='',wide=false){
    const d=$('#dialog');d.className=wide?'wide':'';
    const content=`<div class="modal-body">${html}</div><div role="alert" class="notice"></div>${footer?`<div class="modal-foot">${footer}</div>`:''}`;
    d.innerHTML=ui.library?Kit.render("ui-detail",{region:"detail",inner:true,title,bodyHTML:()=>content})
      .replace('<div data-orbit-item=','<header data-orbit-item=').replace('</button></div>','</button></header>')
      .replace('id="receipt-title"','id="dialog-title"').replace('data-shop="close"','class="plain square" data-act="close"')
      :`<header><h2 id="dialog-title">${esc(title)}</h2><button type="button" class="plain square" aria-label="关闭" data-act="close">${icon('x')}</button></header>${content}`;
    if(!d.open)d.showModal();else d.querySelector('button').focus();
    d.scrollTop=0;d.querySelector('[autofocus]')?.focus();
  }
  actions.close=closeModal;
  const empty=(label="暂无记录",html="")=>`<div class="empty">${icon("tray",28)}${esc(label)}${html}</div>`;
  function log(action,record,note=""){
    const now=new Date().toTimeString().slice(0,5);
    db.logs.unshift({action,id:record,note,who:db.owners[0],time:db.today+" "+now});
    persist();
  }
  const avatar=(name,size=28)=>`<img class="crm-avatar" alt="" width="${size}" height="${size}" src="${scenePortrait([0,1,2,3,4][db.owners.indexOf(name)]??6)}">`;
  // Company monograms keep their identity across the schedule, the queue and the deal board.
  const marks=[
    "M2 18 12 2l3 5-7 11zm8 0 6-9 6 9z",
    "M3 12a9 9 0 0 1 9-9v9H3Zm9 0h9a9 9 0 0 1-9 9v-9Zm2-2V3l7 7ZM3 14h7v7Z",
    "M3 6 12 1l9 5-9 5zm0 3 8 4v10l-8-5zm10 4 8-4v9l-8 5z",
    "M3 6h5v12H3zm7-4h5v20h-5zm7 4h5v12h-5z",
    "M12 2a9 9 0 0 1 9 9h-9V2zm0 20a9 9 0 0 1-9-9h9v9zM3 11a8 8 0 0 1 7-8v8zm11 2h7a8 8 0 0 1-7 8z",
    "M2 12 12 2l4 4-10 10zm6 6L18 8l4 4-10 10Z",
    "M2 4h20L12 21zm6 3 4 7 4-7h-8Z"
  ];
  function logo(key,size=36){
    const n=(/^KH\d{3}$/.test(key)?Number(key.slice(2))-1:[...String(key)].reduce((n,c)=>n+c.charCodeAt(0),0)),tone=["accent","chart-2-ink","info-ink","chart-3-ink","success-ink","warning-ink"][n%6];
    return `<span class="crm-logo" aria-hidden="true" style="--lc:var(--${tone});width:${size}px;height:${size}px"><svg viewBox="0 0 24 24"><path fill-rule="evenodd" fill="currentColor" d="${marks[n%marks.length]}"/></svg></span>`;
  }
  const keys={customers:"customers",leads:"leads",pipeline:"deals",contracts:"contracts",payments:"contracts",tasks:"tasks"};
  // Only slice the rendered list. Totals, exports and customer stepping retain the entire result.
  const capacities = new Map();
  let paging;
  function paginate(list, {key, label, filter = [], selected, compact = false, sizes = [10,20,50]}) {
    const scopeKey=JSON.stringify([key,ui.owner,filter]);
    const prev=paging?.scopeKey===scopeKey ? paging : null;
    const size=prev?.size || capacities.get(key) || sizes[0];
    const index=selected ? list.findIndex(r=>r.id===selected) : -1;
    const page=index>=0 ? Math.floor(index/size)+1 : prev?.page || 1;
    const result=orbitPagination({total:list.length,page,size,sizes,label,compact});
    paging={key,scopeKey,page:result.page,size:result.size};
    if(ui.library&&list.length){
      result.html=Kit.slot("list-pagination",{
        controlled:true,total:list.length,label,size:result.size,page:result.page,sizes,compact,
        onEvent(type,change) {
          if(type!=="change"||paging?.scopeKey!==scopeKey)return;
          const host=$('[data-component="list-pagination"]')?.firstElementChild;
          const control=host?.shadowRoot?.activeElement;
          updatePage(change.size,change.page,control?.dataset.pageStep,control?.matches(":focus-visible"));
        }
      },"pagination");
    }
    return {...result,rows:list.slice(result.start,result.end)};
  }
  function turnPage(control, keyboard) {
    if(!paging || control.disabled) return;
    const resize=control.matches("[data-page-size]");
    const size=resize?Number(control.value):paging.size;
    const page=resize?Math.floor((paging.page-1)*paging.size/size)+1:Number(control.dataset.pageTo);
    updatePage(size,page,control.dataset.pageStep,keyboard);
  }
  function updatePage(size,page,step,keyboard) {
    if(page===paging.page && size===paging.size) return;
    const resize=size!==paging.size;
    capacities.set(paging.key,size);
    paging={...paging,size,page};
    // An old deep link must not pull the new page back to its former row or reopen a modal.
    if(resize && route.page==="customers" && !route.id){
      route.pick=$(".ac-rows [aria-pressed=true]")?.dataset.id || "";
    }else if(!resize){
      delete route.id;
      delete route.pick;
    }
    const {page:view,...params}=route;
    const query=new URLSearchParams(params).toString();
    history.replaceState({scope:ui.owner,paging},"","#"+view+(query?"?"+query:""));
    render();
    const host=$('[data-component="list-pagination"]');
    const bar=ui.library?host?.firstElementChild?.shadowRoot?.querySelector(".orbit-pager"):$("#main .orbit-pager");
    if(!bar) return;
    const active=bar.querySelector("[aria-current=page]");
    const target=resize?bar.querySelector("select"):step&&bar.querySelector('[data-page-step="'+step+'"]:enabled');
    (target||active)?.focus({preventScroll:true});
    const group=(host||bar).closest(".panel") || (host||bar).previousElementSibling;
    if(keyboard) (target||active)?.scrollIntoView({block:"nearest"});
    else if(group && group.getBoundingClientRect().top<0)
      group.scrollIntoView({block:"start",behavior:"instant"});
  }
  document.addEventListener("click",e=>{
    const button=e.target.closest("#main .orbit-pager [data-page-to]");
    if(button)turnPage(button,e.detail===0);
  });
  document.addEventListener("change",e=>{
    if(e.target.matches("#main .orbit-pager [data-page-size]"))turnPage(e.target,false);
  });
  function go(page,params={},replace=false){
    closeModal();
    const search=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==undefined&&v!==null&&v!=="")).toString();
    const hash="#"+page+(search?"?"+search:"");
    if(!replace)history.replaceState({y:scrollY,scope:ui.owner,paging},"",location.href);
    history[replace?"replaceState":"pushState"]({scope:ui.owner},"",hash);
    navigate(replace);
  }
  function navigate(keep=false){
    const [key,query]=location.hash.slice(1).split("?");
    if(key==="main")return;
    paging=history.state?.paging;
    closeModal();
    for(const k of Object.keys(route))delete route[k];
    for(const [k,v] of new URLSearchParams(query))if(/^[a-z][a-zA-Z0-9]*$/.test(k))route[k]=v;
    route.page=Object.hasOwn(pages,key)?key:"overview";
    if(route.page==="contacts"&&route.id&&ui.owner&&company(db.contacts.find(r=>r.id===route.id)?.customer)?.owner!==ui.owner)ui.owner="";
    if(route.id&&ui.owner&&Object.hasOwn(keys,route.page)){
      const obj=db[keys[route.page]].find(r=>r.id===route.id);
      if(obj&&obj.owner!==ui.owner)ui.owner="";
    }
    document.body.classList.remove("open-nav");
    $("#workspace").inert=false;
    if(!keep){window.scrollTo(0,history.state?.y||0);$("#main").focus({preventScroll:true})}
    render();
    if(!keep&&history.state?.y)window.scrollTo(0,history.state.y);
  }
  function render(){
    const prev=document.activeElement,pos=prev?.selectionStart,top=scrollY;
    const trigger=prev?.closest("[data-act]");
    orbitChartIntro.dispose();
    document.body.dataset.edition=ui.library?"library":"original";
    C.shell();
    $("#main").innerHTML=pages[route.page]();
    Kit.commit();
    if(top&&scrollY!==top)window.scrollTo({top,behavior:"instant"});
    if(!prev?.isConnected){
      const el=prev?.id?document.getElementById(prev.id):trigger&&Array.from(document.querySelectorAll("[data-act]")).find(b=>b.dataset.act===trigger.dataset.act&&b.dataset.id===trigger.dataset.id);
      el?.focus({preventScroll:true});
      if(pos!=null)el?.setSelectionRange?.(pos,pos);
    }
    for(const fn of after)fn();
  }
  actions.go=b=>go(b.dataset.id);
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-act]");
    if(b&&!b.disabled&&Object.hasOwn(actions,b.dataset.act))actions[b.dataset.act](b,e);
  });
  window.addEventListener("hashchange",()=>{
    if(history.state?.scope!==undefined)ui.owner=history.state.scope;
    navigate();
  });
  return {db,ui,route,actions,pages,after,go,render,navigate,paginate,scope,company,short,date,id,paid,remaining,next,
    logo,avatar,log,sum,round,esc,money,num,icon,head,btn,tag,options,empty,modal,closeModal,toast,canWrite,csv};
})();
