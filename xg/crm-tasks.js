(()=>{
  const {db,ui,pages,route,actions,scope,company,logo,avatar,head,btn,tag,options,esc,icon,empty,go,modal,closeModal,toast,log,render,canWrite,date,short}=C;
  const $=s=>document.querySelector(s),today=db.today;
  const task=id=>db.tasks.find(t=>t.id===id),deal=id=>db.deals.find(d=>d.id===id);
  const order=(a,b)=>(a.date+a.time).localeCompare(b.date+b.time);
  const add=(key,n)=>new Date(Date.parse(key)+n*86400000).toISOString().slice(0,10);
  const delta=key=>Math.round((Date.parse(key)-Date.parse(today))/86400000);
  const rowDay=d=>delta(d)===0?"今天":delta(d)===1?"明天":short(d);
  const current=()=>task(route.id)?.date||(/^20\d\d-\d\d-\d\d$/.test(route.day)&&Number.isFinite(Date.parse(route.day))?route.day:today);
  const label=t=>t.done?tag("已完成","ok"):t.date<today?tag("逾期 "+-delta(t.date)+" 天","bad"):tag(rowDay(t.date),t.date===today?"brand":"");
  const name=t=>esc(company(t.customer)?.name);
  const write=(...args)=>ui.read?"":btn(...args);
  const summary=t=>`<div class="ct-about">${logo(t.customer,42)}<div><h2>${name(t)}</h2><p>${esc(deal(t.deal)?.title||"客户跟进")} · ${esc(t.owner)}</p></div></div>`;
  const slot=()=>`<label class="field">跟进日期<input name="date" type="date" required min="${today}" max="2030-12-31"></label>
    <label class="field">时间<input name="time" type="time" required></label>`;
  const checkSlot=(t,skip)=>db.tasks.some(r=>!r.done&&r.id!==skip&&r.owner===t.owner&&r.date===t.date&&r.time===t.time);
  const err=text=>{$("#dialog .notice").textContent=text};
  const footer=label=>btn("取消","close")+`<button type="submit" form="ct-edit" class="primary">${label}</button>`;
  function plan(customerId="",dealId="",preset={},old=null){
    if(!canWrite())return;
    const choices=customerId?[company(customerId)]:scope(db.customers);
    if(!choices[0])return toast("请先建立客户档案");
    modal(old?"调整跟进安排":"安排跟进",`<form class="form-grid" id="ct-edit">
      <label class="field full">客户<select name="customer" ${customerId?"disabled":""}>${options(choices.map(c=>[c.id,c.name+" · "+c.owner]),customerId)}</select></label>
      <label class="field full">关联商机<select name="deal"></select></label>
      <label class="field full">跟进事项<input name="title" maxlength="80" required value="${esc(preset.title)}" placeholder="例如，复核合同付款条款" autofocus></label>
      ${slot()}</form>`,footer(old?"保存调整":"确认安排"));
    const form=$("#ct-edit"),f=form.elements;
    const update=()=>{
      const rows=db.deals.filter(d=>d.customer===f.customer.value&&(d.stage<4||d.id===dealId));
      f.deal.innerHTML=options([["","仅关联客户"],...rows.map(d=>[d.id,d.title+" · "+db.stages[d.stage]])],dealId);
    };
    f.customer.onchange=update;update();
    f.date.value=preset.date>=today?preset.date:today;f.time.value=preset.time||"14:00";
    form.onsubmit=e=>{
      e.preventDefault();if(!canWrite())return;
      const obj={customer:f.customer.value,deal:f.deal.value,title:f.title.value.trim(),date:f.date.value,time:f.time.value,done:false};
      obj.owner=company(obj.customer).owner;
      if(!obj.title)return err("请填写跟进事项");
      if(checkSlot(obj,old?.id))return err(obj.owner+" 在该时间已有安排，请调整时间。");
      const item=old||{id:C.id("RW")};
      Object.assign(item,obj);
      if(!old)db.tasks.push(item);
      const msg=old?"调整跟进":"安排跟进";
      log(msg,item.id,company(item.customer).name+" · "+item.date+" "+item.time+" · "+item.title);
      closeModal();
      if(route.page==="tasks")go("tasks",{id:item.id},true);else render();
      toast("已安排 "+short(item.date)+" "+item.time+" 的跟进");
    };
  }
  C.newTask=plan;
  const drafts=new Map();
  function follow(customerId,dealId="",taskId=""){
    if(!canWrite()||!company(customerId))return;
    const t=task(taskId);
    if(t?.done)return toast("该事项已完成");
    const c=company(customerId);
    const key=[customerId,dealId,taskId].join("/");
    const draft=drafts.get(key)||{};
    const rows=db.deals.filter(d=>d.customer===customerId&&(d.stage<4||d.id===dealId));
    modal(t?"完成跟进":"记录跟进",`<form id="ct-edit" class="form-grid">
      <div class="full">${summary({customer:customerId,owner:c.owner,deal:dealId})}${t?`<p class="ct-context">${esc(t.title)}</p>`:""}</div>
      <label class="field">联系方式<select name="method">${options(["电话","微信","会议","拜访","邮件"],draft.method)}</select></label>
      <label class="field">关联商机<select name="deal" ${dealId?"disabled":""}>${options([["","仅关联客户"],...rows.map(d=>[d.id,d.title])],draft.deal??dealId)}</select></label>
      <label class="field full">沟通结果<textarea rows="3" name="note" required maxlength="500" placeholder="记录客户反馈与下一步共识" autofocus>${esc(draft.note)}</textarea></label>
      <label class="row full"><input type="checkbox" name="again" ${draft.again?"checked":""}> 同时安排下次跟进</label>
      <fieldset id="ct-next" class="form-grid full"><label class="field full">下一步事项<input name="title" required maxlength="80" value="${esc(draft.title)}" placeholder="填写下次跟进的具体事项"></label>${slot()}</fieldset>
      </form>`,footer(t?"保存并完成":"保存记录"));
    const form=$("#ct-edit"),f=form.elements;
    f.date.value=draft.date||date(1);f.time.value=draft.time||"10:00";
    const toggle=()=>{ $("#ct-next").disabled=$("#ct-next").hidden=!f.again.checked };
    toggle();f.again.onchange=toggle;
    form.oninput=()=>drafts.set(key,{note:f.note.value,again:f.again.checked,method:f.method.value,deal:f.deal.value,title:f.title.value,date:f.date.value,time:f.time.value});
    form.onsubmit=e=>{
      e.preventDefault();
      if(!canWrite()||t?.done)return;
      const note=f.note.value.trim(),target=f.deal.value;
      if(!note)return err("请填写沟通结果");
      const link={owner:c.owner,customer:c.id,deal:target};
      if(f.again.checked){
        const next={...link,id:C.id("RW"),date:f.date.value,time:f.time.value,title:f.title.value.trim(),done:false};
        if(!next.title)return err("请填写下一步事项");
        if(checkSlot(next,t?.id))return err(next.owner+" 在该时间已有安排，请调整时间。");
        db.tasks.push(next);
      }
      const time=new Date().toTimeString().slice(0,5);
      db.activities.unshift({...link,id:C.id("GJ"),date:today,time,type:f.method.value,note});
      if(t){t.done=true;t.result=note}
      if(target)deal(target).updated=today;
      drafts.delete(key);
      log(t?"完成跟进":"记录跟进",t?.id||target||c.id,c.name+" · "+f.method.value+" · "+note);
      closeModal();
      if(route.id===t?.id&&t&&route.page==="tasks")go("tasks",{day:t.date},true);else render();
      toast(f.again.checked?"已保存记录并安排下次跟进":"已写入客户时间线");
    };
  }
  C.follow=follow;
  actions["ct-new"]=()=>plan("","",{date:current()});
  actions["ct-call"]=b=>{const t=task(b.dataset.id);follow(t.customer,t.deal,t.id)};
  actions["ct-move"]=b=>{const t=task(b.dataset.id);if(!t.done)plan(t.customer,t.deal,t,t)};
  actions["ct-customer"]=b=>go("customers",{id:b.dataset.id});
  actions["ct-deal"]=b=>C.deal(b.dataset.id);
  actions["ct-select"]=b=>go("tasks",{day:b.dataset.id},true);
  actions["ct-mode"]=b=>go("tasks",{day:current(),show:b.dataset.id},true);
  actions["ct-open"]=b=>C.taskDetail(b.dataset.id);
  C.taskDetail=key=>{
    const t=task(key);if(!t)return;
    const c=company(t.customer),contact=db.contacts.find(p=>p.customer===t.customer&&p.primary);
    const a=db.activities.filter(a=>a.customer===c.id&&a.type!=="系统"&&(!t.deal||a.deal===t.deal)).sort(order).at(-1);
    modal("跟进详情",`<div class="stack">${summary(t)}
      <div class="between wrap">${label(t)}<span>${t.date}　${t.time}</span></div><h2>${esc(t.title)}</h2>
      ${contact?`<div class="row wrap">${icon("phone",16)}${esc(contact.name)} · ${esc(contact.title)}　${esc(contact.phone)}</div>`:""}
      ${a||t.result?`<div class="ct-context"><b>${t.result?"本次沟通结果":"最近沟通 · "+short(a.date)}</b><p>${esc(t.result||a.note)}</p></div>`:""}
      <div class="row wrap">${btn("客户档案","ct-customer",t.customer,"arrow-up-right","link")}${t.deal?btn("查看商机","ct-deal",t.deal,"kanban","link"):""}</div>
      </div>`,t.done||ui.read?btn("关闭","close"):btn("调整安排","ct-move",key)+btn("完成跟进","ct-call",key,"check","primary"));
  };
  C.after.push(()=>{
    if(route.page==="tasks"&&route.id&&task(route.id)&&!$("#dialog").open)C.taskDetail(route.id);
  });
  function week(day,all){
    const start=add(day,-((new Date(day).getUTCDay()+6)%7));
    return `<section class="panel ct-week"><header class="panel-head"><h2>${short(start)} – ${short(add(start,6))} · 跟进安排</h2>
      <div class="row">${btn("上周","ct-select",add(day,-7),"caret-left","small")}${btn("今天","ct-select",today,"","small")}${btn("下周","ct-select",add(day,7),"caret-right","small")}</div></header>
      <div class="ct-days">${Array.from("一二三四五六日",(name,i)=>{
        const d=add(start,i),ts=all.filter(t=>t.date===d),count=ts.filter(t=>!t.done).length;
        return `<button class="plain" data-act="ct-select" data-id="${d}" aria-pressed="${day===d}"><span>${d===today?"今天":"周"+name}</span><b>${Number(d.slice(-2))}</b>
          <span class="ct-load">${ts.slice(0,8).map(t=>`<i class="${t.done?"done":d<today?"late":""}"></i>`).join("")}</span>
          <small>${count||"—"}<span> 待办</span></small></button>`;
      }).join("")}</div></section>`;
  }
  function taskRow(t){
    return `<article class="ct-row">
      <button class="plain ct-read" data-act="ct-open" data-id="${t.id}"><time>${t.time}</time>${logo(t.customer,38)}<span><b>${name(t)}</b><small>${esc(t.title)}</small></span></button>
      <div class="row ct-agent">${avatar(t.owner,23)}${esc(t.owner)}</div>
      <div class="row wrap ct-buttons">${t.done?tag("已完成","ok"):ui.read?label(t):write("改期","ct-move",t.id,"","small plain")+write("完成跟进","ct-call",t.id,"check","small")}</div>
    </article>`;
  }
  pages.tasks=()=>{
    const day=current(),all=scope(db.tasks).slice().sort(order);
    const dayRows=all.filter(t=>t.date===day),late=all.filter(t=>!t.done&&t.date<today);
    const filtered=dayRows.filter(t=>route.show==="done"?t.done:route.show==="open"?!t.done:true);
    const more=late.length?late:all.filter(t=>!t.done&&t.date>today).slice(0,5);
    const title=head("跟进日程","今天待办 "+all.filter(t=>t.date===today&&!t.done).length+" 项 · 逾期 "+late.length+" 项",write("安排跟进","ct-new","","plus","primary"));
    const tabs=[["all","全部"],["open","待办"],["done","已完成"]];
    const alerts=`<section class="panel"><header class="panel-head"><h2>${late.length?"逾期待办":"接下来"}</h2>${tag(more.length+" 项",late.length?"bad":"brand")}</header>
        <div class="ct-alerts">${more.map(t=>`<button class="plain" data-act="ct-open" data-id="${t.id}">${logo(t.customer,34)}<span><b>${name(t)}</b><small>${esc(t.title)}</small></span>${label(t)}</button>`).join("")||empty("已处理所有待办")}</div></section>`;
    if(ui.library){
      const completed=dayRows.filter(t=>t.done).length;
      return title+`<div class="ct-layout xg-days"><div class="panel xg-week">${week(day,all)}
       <header class="panel-head"><h2>${short(day)} · ${dayRows.length} 项跟进</h2>
       ${Kit.segment("task-mode","跟进筛选","ct-mode",route.show||"all",tabs)}</header>
       ${filtered.map(taskRow).join("")||empty("当天没有符合条件的安排")}</div>
       <aside class="xg-queue"><section class="panel"><header class="panel-head"><h2>${rowDay(day)}跟进进度</h2></header>
       <div class="xg-meter">${Kit.render("ui-progress",{region:"day-progress",used:completed,total:dayRows.length,unit:"项",label:"已完成",precision:0})}</div></section>
       ${alerts}</aside></div>`;
    }
    return title+
      week(day,all)+`<div class="ct-layout"><section class="panel"><header class="panel-head"><h2>${short(day)} · ${dayRows.length} 项跟进</h2>
        <div class="tabs">${tabs.map(([id,title])=>`<button data-act="ct-mode" data-id="${id}" aria-pressed="${(route.show||"all")===id}">${title}</button>`).join("")}</div>
        </header>${filtered.map(taskRow).join("")||empty("当天没有符合条件的安排")}</section>
        ${alerts}</div>`;
  };
})();
