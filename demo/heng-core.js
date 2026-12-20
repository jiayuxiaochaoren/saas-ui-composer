const F=(()=>{
  const db=createFinanceData(),ui={read:new URLSearchParams(location.search).get('access')==='read'},route={},actions={},pages={};
  const $=s=>document.querySelector(s);
  const esc=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','>':'&gt;','<':'&lt;','"':'&quot;',"'":'&#39;'}[v]));
  const glyph={
    bank:'M3 9h18L12 3 3 9Zm2 3v6m5-6v6m4-6v6m5-6v6M3 21h18',
    'arrows-left-right':'M3 7h18l-4-4m4 14H3l4 4',
    swap:'M3 7h18l-4-4m4 14H3l4 4',
    'credit-card':'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 9h18M6 16h4',
    'currency-cny':'M6 3l6 8 6-8M5 11h14m-14 5h14m-7-5v10',
    'hand-coins':'M2 14h4l3-2h4q3 0 3 3H9m7 0 4-2q3-1 1 2l-7 5H8l-3-1H2m9-10a3 3 0 1 1 .01 0m6 1a3 3 0 1 0 0-6',
    'archive-box':'M3 4h18v4H3zM5 8v12h14V8m-9 5h4',
    coins:'M3 6a7 3 0 1 1 14 0a7 3 0 1 1-14 0v4q0 3 6 3M3 10v4q0 3 6 3m8-11v3m-7 4a6 3 0 1 0 12 0a6 3 0 1 0-12 0v5a6 3 0 0 0 12 0v-5',
    'shield-check':'M3 4h18v6q0 7-9 12-9-5-9-12Zm5 7 3 3 5-5',
    calculator:'M5 2h14v20H5ZM8 6h8v3H8Zm0 7h.1M12 13h.1m4 0h.1M8 17h.1M12 17h.1M16 17h.1'
  };
  function icon(name,size=18) {
    const box=`aria-hidden="true" width="${size}" height="${size}" class="ph"`;
    if(glyphs[name])return `<svg ${box} viewBox="0 0 256 256" fill="currentColor">${glyphs[name]}</svg>`;
    return `<svg ${box} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${glyph[name]||glyph.bank}"/></svg>`;
  }
  const round=n=>Math.round((n+Number.EPSILON)*100)/100;
  const num=(n,d=0)=>Number(n).toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d});
  const money=n=>(n<0?'−':'')+'¥'+num(Math.abs(n),2);
  const sum=(rs,k='amount')=>rs.reduce((s,r)=>s+Math.round(r[k]*100),0)/100;
  const balance=id=>round(db.rows.reduce((s,r)=>s+(r.account===id?(r.type==='in'?1:-1)*Math.round(100*r.amount):0),Math.round(db.accounts.find(a=>a.id===id).opening*100))/100);
  const monthRows=()=>db.rows.filter(r=>r.date.startsWith(db.today.slice(0,7)));
  const head=(title,sub='',buttons='')=>`<header class="title"><div><h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:''}</div>${buttons?`<div class="row wrap">${buttons}</div>`:''}</header>`;
  const btn=(label,act,id='',g='',variant='')=>`<button type="button" data-act="${esc(act)}" data-id="${esc(id)}" class="${esc(variant)}">${g?icon(g,17):''}${esc(label)}</button>`;
  const tag=(text,tone='neutral')=>`<span class="tag ${esc(tone)}">${esc(text)}</span>`;
  const options=(arr,v)=>arr.map(pair=>{const [key,label]=Array.isArray(pair)?pair:[pair,pair];return `<option value="${esc(key)}" ${String(key)===String(v)?'selected':''}>${esc(label)}</option>`}).join('');
  // Keep balances out of the native select, including on narrow phone dialogs.
  function bankPicker(label, current=db.accounts[0].id) {
    if(!db.accounts.some(a=>a.id===current)) current=db.accounts[0].id;
    return `<div class="field"><label class="field">${esc(label)}
      <select name="account" data-bank-picker aria-describedby="available-balance">${options(db.accounts.map(a=>[a.id,a.name+" · "+a.code]),current)}</select>
      </label><span id="available-balance" class="muted sm" aria-live="polite">可用余额　${money(balance(current))}</span></div>`;
  }
  document.addEventListener('change',e=>{
    if(e.target.matches('[data-bank-picker]')) $('#available-balance').textContent='可用余额　'+money(balance(e.target.value));
  });
  const empty=(s='暂无记录')=>`<div class="empty">${icon('tray',28)}${esc(s)}</div>`;
  let toastTimer;
  function toast(msg) {
    const t=$('#toast'); t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>t.classList.remove('show'),2600);
    const dlg=$('#dialog');
    if(dlg.open){const err=dlg.querySelector('.notice');if(err)err.textContent=msg}
  }
  const canWrite=()=>!ui.read;
  function post(input) {
    if(!canWrite())return null;
    const {account,type,cat,name,note='',source='',date=db.today}=input, amount=round(Number(input.amount));
    if(!db.accounts.some(a=>a.id===account)||!['in','out'].includes(type)||!(type==='in'?db.inCats:db.cats).includes(cat)||!String(name||'').trim()||!Number.isFinite(amount)||amount<=0||amount>999999999.99||
      !/^\d{4}-\d\d-\d\d$/.test(date)||date>db.today||date<'2026-01-01'||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date) {
      toast('请核对账户、收支类别、金额与日期，演示账期为 2026 年上半年');return null;
    }
    if(type==='out'&&amount>balance(account)){toast('该账户余额不足，请换一个结算账户');return null}
    const row={id:'LS'+date.slice(2,7).replace('-','')+String(db.rows.length+1),date,account,type,cat,name:name.trim(),note,amount,source,matched:false};
    db.rows.unshift(row);db.rows.sort((a,b)=>b.date.localeCompare(a.date));return row;
  }
  function log(action,id,note=''){
    db.logs.unshift({action,id,note,who:'林知夏',time:db.today+' '+new Date().toTimeString().slice(0,8)});
  }
  function csv(name,rows) {
    const data=rows.map(r=>r.map(v=>{let s=String(v??''); if(typeof v==='string'&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}).join(',')).join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv;charset=utf-8'}));
    a.download=name.replace(/\.csv$/,'')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    toast('已导出 '+(rows.length-1)+' 条记录');
  }
  const closeModal=()=>$('#dialog').close();
  function modal(title,html,footer='',wide=false){
    const d=$('#dialog');d.className=wide?'wide':'';
    d.innerHTML=`<header><h2 id="dialog-title">${esc(title)}</h2><button type="button" class="plain square" aria-label="关闭" data-act="close">${icon('x')}</button></header><div class="modal-body">${html}</div><div role="alert" class="notice"></div>${footer?`<div class="modal-foot">${footer}</div>`:''}`;
    if(!d.open)d.showModal();else d.querySelector('button').focus();
    d.scrollTop=0;d.querySelector('[autofocus]')?.focus();
  }
  actions.close=closeModal;
  function go(page,params={},replace=false){
    closeModal();
    const search=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==undefined&&v!==null&&v!=='')).toString();
    if(!replace)history.replaceState({y:scrollY,x:$('#main .table-wrap')?.scrollLeft||0},'',location.href);
    history[replace?'replaceState':'pushState']({},'','#'+page+(search?'?'+search:''));
    navigate(replace);
  }
  function navigate(keep=false){
    const [key,query]=location.hash.slice(1).split('?');
    if(key==='main')return;
    closeModal();
    for(const k of Object.keys(route))delete route[k];
    for (const [k,v] of new URLSearchParams(query)) if(/^[a-z][a-zA-Z0-9]*$/.test(k)&&k!=='constructor')route[k]=v;
    route.page=Object.hasOwn(pages,key)?key:'overview';
    document.body.classList.remove('open-nav');
    render();
    if(!keep){
      const table=$('#main .table-wrap');
      if(table)table.scrollLeft=history.state?.x||0;
      window.scrollTo(0,history.state?.y||0);
      $('#main').focus({preventScroll:true});
    }
  }
  // One result set per finance view. Preserve drill-down scope and the original
  // zero-based reconciliation URLs while rendering all page numbers from 1.
  const capacities=new Map();
  let turnPage;
  function paginate(rows,label,{sizes=[10,20,50],compact=false,selected,params,base=1}={}){
    const {page,id,p,size,...scope}=route;
    const capacity=[Number(size),capacities.get(page)].find(n=>sizes.includes(n))||sizes[0];
    const index=rows.indexOf(selected);
    const current=index<0?Number(p??base)-base+1:Math.floor(index/capacity)+1;
    const bar=orbitPagination({label,total:rows.length,sizes,size:capacity,page:current,compact});
    turnPage=(button)=>{
      const resize=button.hasAttribute('data-page-size');
      const nextSize=resize?Number(button.value):bar.size;
      const next=resize?Math.floor((index<0?bar.start:index)/nextSize)+1:Number(button.dataset.pageTo);
      const target=resize&&compact?(selected||rows[bar.start]).id:resize&&index>=0?id:params?.id;
      go(page,{...(params??scope),id:target,p:next+base-1,size:nextSize},true);
    };
    capacities.set(page,bar.size);
    return {...bar,items:rows.slice(bar.start,bar.end),html:rows.length>sizes[0]?bar.html:''};
  }
  function bindPager(root,turn){
    const navigatePage=e=>{
      const b=e.target.closest(e.type==='change'?'select[data-page-size]':'button[data-page-to]');
      if(!b||b.disabled)return;
      const step=b.dataset.pageStep;
      const focus=e.type==='change'?'[data-page-size]':step?`[data-page-step="${step}"]:enabled`:'[aria-current=page]';
      const keyboard=e.detail===0;
      turn(b);
      const bar=root.querySelector('.orbit-pager');
      const control=bar?.querySelector(focus)||bar?.querySelector('[aria-current=page]');
      control?.focus({preventScroll:true});
      if(keyboard) control?.scrollIntoView({block:'nearest'});
      else {
        const start=root.querySelector('.ha-grid,.jl-tasks,.hb-scroller,.ha-items .panel-head,.table-wrap,#quick-results')||root;
        if(start.getBoundingClientRect().top<0)start.scrollIntoView({block:'start'});
      }
    };
    root.addEventListener('click',navigatePage);
    root.addEventListener('change',navigatePage);
  }
  bindPager($('#main'),button=>turnPage(button));
  function render(){
    const prev=document.activeElement;
    const pos=prev?.selectionStart;
    orbitChartIntro.dispose();
    F.shell();
    $('#main').innerHTML=pages[route.page]();
    // A deep link or capacity change may place the selected queue item below
    // the scroller. Reveal it without moving the surrounding detail panel.
    const picked=$('#main :is(.jl-tasks,.hb-scroller)>[aria-pressed=true]');
    if(picked){
      const list=picked.parentElement;
      list.scrollTop=Math.max(0,picked.getBoundingClientRect().bottom-list.getBoundingClientRect().bottom);
    }
    if(prev?.id&&!prev.isConnected){
      const el=document.getElementById(prev.id);el?.focus({preventScroll:true});
      if(pos!=null)el?.setSelectionRange?.(pos,pos);
    }
    F.afterRender?.();
  }
  actions.go=b=>go(b.dataset.id);
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-act]');
    if(b&&!b.disabled&&Object.hasOwn(actions,b.dataset.act))actions[b.dataset.act](b,e);
  });
  window.addEventListener('hashchange',()=>navigate());
  return {db,ui,route,actions,pages,bankPicker,paginate,bindPager,go,render,navigate,post,log,monthly:monthRows,monthRows,balance,sum,round,esc,money,num,icon,head,btn,tag,options,empty,modal,closeModal,toast,canWrite,csv};
})();
