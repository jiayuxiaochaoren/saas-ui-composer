(()=>{
  const {db,ui,route,go,esc,btn,tag,head,money,num,icon,empty,actions,render,modal,closeModal,canWrite}=F;
  const $=s=>document.querySelector(s);
  const nav=[
    ['工作台',['overview','财务总览','squares-four'],['reports','经营分析','chart-line-up']],
    ['资金管理',['accounts','资金账户','bank'],['ledger','收支流水','rows'],['reconcile','银行对账','arrows-left-right'],['bills','应收应付','hand-coins']],
    ['费用与预算',['approvals','费用审批','receipt'],['budget','预算管理','chart-donut']],
    ['固定资产',['assets','资产台账','cube'],['inventory','资产盘点','list-checks'],['depreciation','折旧分析','chart-bar']],
    ['管理',['log','操作记录','clock']]
  ];
  const all=nav.flatMap(x=>x.slice(1));
  const mark=`<svg viewBox="0 0 36 36" width="33" height="33" aria-hidden="true"><g fill="var(--primary)"><path d="M1 9 16 1v16L1 25Z"/><path d="m20 19 15-8v16l-15 8Z"/></g><g fill="var(--chart-2)"><path d="M20 1 35 1 20 9Z"/><path d="M1 35h15V27Z"/></g></svg>`;
  const avatar=`<span class="avatar">林</span><span class="who">林知夏<small>${ui.read?'只读访客':'财务主管'}</small></span>`;
  const palette=financeSkins;
  actions.sidebar=()=>{
    const mobile=innerWidth<=980;
    document.body.classList.toggle(mobile?'open-nav':'narrow');
    const toggle=$('[data-act="sidebar"][aria-controls]');
    toggle?.setAttribute('aria-expanded', mobile?document.body.classList.contains('open-nav'):!document.body.classList.contains('narrow'));
    if(mobile&&document.body.classList.contains('open-nav'))$('#rail [aria-current]')?.focus();
  };
  actions.settings=()=>{
    modal('演示设置',`<div class="stack"><section class="profile">${avatar}<span class="muted sm">澜序文化科技</span></section>
    <h3>工作区配色</h3>${Object.entries(palette).map(([k,name])=>`<button class="skin between" data-act="skin" data-id="${k}" aria-pressed="${k===document.documentElement.dataset.palette}"><span class="row"><span class="swatch ${k}"></span>${name}</span>${k===document.documentElement.dataset.palette?icon('check'):''}</button>`).join('')}
    <h3>演示身份</h3><div class="tabs"><button data-act="identity" data-id="write" aria-pressed="${!ui.read}">财务主管</button><button data-act="identity" data-id="read" aria-pressed="${ui.read}">只读访客</button></div>
    <p class="sm muted">账期固定在 2026 年 6 月 30 日，所有收付款均为模拟。刷新后恢复初始数据。</p></div>`,
    btn('重置演示','reset','','arrow-counter-clockwise','plain')+btn('完成','close','','','primary'));
  };
  actions.reset=()=>modal('重置演示数据','本次新增的记录与操作将被清空，恢复初始账本。',btn('取消','close')+btn('确认重置','confirm-reset','','','danger'));
  actions['confirm-reset']=()=>location.reload();
  actions.skin=b=>{document.documentElement.dataset.palette=b.dataset.id;actions.settings();$('#dialog .skin[aria-pressed=true]').focus()};
  actions.identity=b=>{ui.read=b.dataset.id==='read';render();actions.settings();$('#dialog .tabs [aria-pressed=true]').focus()};
  actions.search=()=>{
    modal('查找业务记录',`<div class="stack"><input autofocus id="keyword" placeholder="搜索模块、流水号、往来单位或资产名称" aria-label="关键词"><div id="quick"></div></div>`);
    let current;
    const find=(number=1,size=current?.size)=>{
      const s=$('#keyword').value.trim().toLowerCase();
      const sources=[
        ...all.map(([page,title,g])=>[page,title,'业务模块',g,'']),
        ...db.bills.map(b=>['bills',b.name,b.id+' · '+money(b.amount),'receipt',b.id]),
        ...db.assets.map(a=>['assets',a.name,a.id+' · '+a.dept,'cube',a.id]),
        ...db.approvals.map(a=>['approvals',a.title,a.id+' · '+a.owner,'stamp',a.id]),
        ...db.rows.map(r=>['ledger',r.name,r.id+' · '+r.date+' · '+money(r.amount),'rows',r.id])
      ];
      const matches=sources.filter(([,label,detail])=>(label+' '+detail).toLowerCase().includes(s));
      current=orbitPagination({total:matches.length,page:number,size,sizes:[8,16,24],label:'搜索结果'});
      const buttons=matches.slice(current.start,current.end).map(([page,label,detail,g,id])=>`<button type="button" class="plain" data-act="find" data-page="${page}" data-id="${esc(id)}">${icon(g)}<strong>${esc(label)}</strong><span class="muted sm">${esc(detail)}</span>${icon('caret-right',14)}</button>`).join('');
      $('#quick').innerHTML=buttons?`<div id="quick-results">${buttons}</div>${matches.length>8?current.html:''}`:empty('没有匹配的记录');
    };
    F.bindPager($('#quick'),button=>{
      if(button.dataset.pageTo)find(Number(button.dataset.pageTo));
      else find(Math.floor(current.start/Number(button.value))+1,Number(button.value));
    });
    find();$('#keyword').oninput=()=>find();
    $('#keyword').onkeydown=e=>{if(['Enter','ArrowDown'].includes(e.key)){e.preventDefault();const first=$('#quick button');e.key==='Enter'?first?.click():first?.focus()}};
  };
  actions.find=b=>go(b.dataset.page,{id:b.dataset.id});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('#dialog').open)document.body.classList.remove('open-nav');
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('#dialog').open){e.preventDefault();actions.search()}
  });
  db.logs.push(...db.rows.slice(0,12).map((r,i)=>({action:r.matched?'流水对账':'登记流水',id:r.id,note:r.name+' · '+money(r.amount),time:r.date+' '+(17-i%3)+':'+(51-i*2),who:i%2?'周尧':'林知夏'})));
  const logRows=()=>db.logs.filter(l=>!route.q||[l.action,l.id,l.note,l.who].some(s=>String(s).includes(route.q)));
  F.pages.log=()=>{
    const logs=logRows(), page=F.paginate(logs,'操作记录');
    return head('操作记录','本次演示的业务变更与近期历史',btn('导出记录','log-export','','download-simple'))+`<section class="panel"><form id="log-search" class="toolbar"><input name="q" value="${esc(route.q)}" placeholder="操作人、对象编号或变更内容" aria-label="检索操作记录"><button>查询</button>${btn('清空','go','log','','plain')}<span class="sm muted">共 ${logs.length} 条</span></form>
    <div class="table-wrap"><table id="log-table"><thead><tr><th>发生时间</th><th>操作人</th><th>操作</th><th>对象</th><th>变更摘要</th></tr></thead><tbody>${page.items.map(l=>`<tr><td class="muted">${esc(l.time)}</td><td>${esc(l.who)}</td><td>${esc(l.action)}</td><td>${esc(l.id)}</td><td>${esc(l.note)}</td></tr>`).join('')}</tbody></table></div>${logs.length?page.html:empty('未找到操作记录')}</section>`
  };
  actions['log-export']=()=>F.csv('操作记录',[['发生时间','操作人','操作','对象','变更摘要'],
    ...logRows().map(l=>[l.time,l.who,l.action,l.id,l.note])]);
  document.addEventListener('submit',e=>{if(e.target.id==='log-search'){e.preventDefault();go('log',{q:new FormData(e.target).get('q').trim()})}});
  actions.inbox=()=>modal('待处理事项',F.tasks());
  F.shell=()=>{
    const counts={approvals:db.approvals.filter(a=>a.status==='待审批').length,reconcile:db.rows.filter(r=>!r.matched).length};
    const name=all.find(([k])=>k===route.page)[1];
    document.title=name+' · 衡序财务';
    const oldScroll=$('#rail nav')?.scrollTop||0;
    $('#rail').innerHTML=`<button class="brand plain" data-act="go" data-id="overview" aria-label="衡序财务首页">${mark}<b>衡序财务</b></button>
      <nav>${nav.map(([header,...items])=>`<div class="nav-section"><span>${header}</span>${items.map(([id,title,g])=>`<button data-act="go" data-id="${id}" title="${title}" class="plain" ${route.page===id?'aria-current="page"':''}>${icon(g,19)}<span>${title}</span>${counts[id]?`<small>${counts[id]}</small>`:''}</button>`).join('')}</div>`).join('')}</nav>
      <div class="foot"><a class="to-orbit" title="切换业务模板" href="orbit.html?tool=templates">${icon('stack',19)}<span>业务模板</span>${icon('arrow-up-right',15)}</a><button class="profile plain" data-act="settings" aria-label="身份与演示设置">${avatar}${icon('gear-six')}</button></div>`;
    $('#rail nav').scrollTop=oldScroll;
    $('#top').innerHTML=`<div class="row"><button class="square plain" data-act="sidebar" aria-label="切换导航" aria-controls="rail" aria-expanded="${innerWidth>980&&!document.body.classList.contains('narrow')}">${icon('sidebar',20)}</button><i></i><strong>澜序文化科技</strong>${tag('企业版')}</div>
      <div class="row"><button class="finder" data-act="search" aria-label="全局搜索">${icon('magnifying-glass')}<span>搜索流水、单据或资产</span><kbd>⌘ K</kbd></button>
      <span class="sample">${icon('database',15)}${ui.read?'只读演示':'模拟数据'}</span>
      <button class="plain square" data-act="settings" aria-label="配色与演示设置" title="配色与演示设置">${icon('palette',20)}</button>
      <button class="plain square" data-act="inbox" aria-label="待办通知">${icon('bell',20)}${counts.approvals+counts.reconcile?'<i></i>':''}</button></div>`;
  };
  F.navigate();
})();
