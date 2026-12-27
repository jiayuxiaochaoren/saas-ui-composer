// Progressive enhancement. The named input/select stays the source of truth.
// Portalling into body would detach both the form owner and the scoped theme.
const businessEditors = (() => {
  /* @orbit-calendar */
  const attached = new WeakMap();
  let serial = 0;
  const glyph = path => '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  const calendar = glyph("M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1");
  const clock = glyph("M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2");
  const down = glyph("m6 9 6 6 6-6");
  const focus = el => el?.focus({preventScroll:true});
  const locked = el => el.matches(":disabled") || el.readOnly;
  const today = () => {
    const now = new Date();
    return dayOf([now.getFullYear(),pad(now.getMonth()+1),pad(now.getDate())].join("-"));
  };

  // Share native validation, including date steps based on min or defaultValue.
  function probeFor(field) {
    const probe=field.cloneNode(false);
    probe.removeAttribute("name");
    probe.removeAttribute("form");
    return value => {
      probe.value=value;
      return !!probe.value && probe.validity.valid;
    };
  }
  function datePicker(panel, field, apply, place) {
    const time=field.type!=="date", date=field.type!=="time";
    const valid=probeFor(field);
    const selected=dayOf(field.value.slice(0,10));
    const min=dayOf(field.min.slice(0,10))??dayOf("0001-01-01");
    const max=dayOf(field.max.slice(0,10))??dayOf("9999-12-31");
    const clamp=n=>Math.max(min,Math.min(max,n));
    let day=clamp(selected??today()), view=day;
    const header='<div class="oe-month"><button type="button" aria-label="上个月">'+glyph('m15 6-6 6 6 6')+'</button><b aria-live="polite"></b><button type="button" aria-label="下个月">'+glyph("m9 6 6 6-6 6")+'</button></div><div class="oe-grid"></div>';
    const parts=(field.value||field.min||"00:00").split("T").pop().split(":");
    const seconds=parts.length>2 || Number(field.step||60)%60!==0;
    const inputs=()=>'<div class="oe-time">'+["时","分","秒"].slice(0,seconds?3:2).map((unit,i)=>
      '<input aria-label="'+unit+'" type="text" inputmode="numeric" maxlength="2" autocomplete="off" value="'+pad(parseInt(parts[i]||0,10))+'">').join("<span>:</span>")+'</div>';
    panel.innerHTML=(date?header:"")+(time?inputs():"")+
      '<div class="oe-bottom">'+(!field.required?'<button type="button" class="oe-clear">清空</button>':"<span></span>")+
      (date?'<button type="button" class="oe-today">今天</button>':"")+
      (time?'<button type="button" class="oe-apply">确定</button>':"")+'</div>';
    const find=selector=>panel.querySelector(selector);
    const controls=[...panel.querySelectorAll("input")];
    const stamp=()=>controls.map(input=>pad(input.value)).join(":");
    const value=()=> date ? iso(day)+(time?"T"+stamp():"") : stamp();
    const refresh=()=>{
      if (time) find(".oe-apply").disabled=controls.some(t=>!/^\d{1,2}$/.test(t.value)) || !valid(value());
    };
    for (const c of controls) {
      c.onfocus=()=>c.select();
      c.oninput=refresh;
      c.onblur=()=>{if(c.value)c.value=pad(c.value);refresh()};
      c.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();find(".oe-apply").click()}};
    }
    const choose=n=>{
      day=n;
      if(!time)apply(value());
      else {draw();focus(controls[0])}
    };
    if(time)find(".oe-apply").onclick=()=>{if(valid(value()))apply(value())};
    if(find(".oe-clear"))find(".oe-clear").onclick=()=>apply("");
    const permitted=n=>n>=min&&n<=max&&(time||valid(iso(n)));
    function draw(target) {
      const first=dayOf(monthOf(view)+"-01");
      const head=find(".oe-month");
      head.querySelector("b").textContent=monthOf(view).replace("-"," 年 ")+" 月";
      const grid=find(".oe-grid");
      grid.innerHTML=monthGrid(view,min,max);
      const cells=Array.from(grid.querySelectorAll("[data-ck-day]"));
      const last=first+cells.length-1;
      const prev=head.firstElementChild, next=head.lastElementChild;
      prev.disabled=first<=min;
      next.disabled=last>=max;
      prev.onclick=()=>{view=first-1;draw()};
      next.onclick=()=>{view=last+1;draw()};
      cells.forEach((cell,i)=>{
        const n=first+i;
        cell.disabled=!permitted(n);
        cell.tabIndex=-1;
        cell.dataset.date=iso(n);
        cell.setAttribute("aria-pressed",String(n===day && (time||selected!=null)));
        if(n===today())cell.setAttribute("aria-current","date");
        cell.onclick=()=>choose(n);
        cell.onkeydown=e=>{
          const weekday=(new Date(n*dayMs).getUTCDay()+6)%7;
          const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-weekday,End:6-weekday,PageUp:first-1-n,PageDown:last+1-n}[e.key];
          if(delta==null)return;
          e.preventDefault();
          let to=clamp(n+delta);
          // A valid step may skip days. Stop at boundaries, even with bad input.
          for(let i=0;i<367&&!permitted(to);i++) {
            to+=Math.sign(delta)||1;
            if(to<min||to>max)return;
          }
          if(!permitted(to))return;
          if(to<first || to>last){view=to;draw(to)}
          else {cell.tabIndex=-1;cells[to-first].tabIndex=0;focus(cells[to-first])}
        };
      });
      const active=cells[(target??day)-first];
      const current=active&&!active.disabled?active:cells.find(b=>!b.disabled);
      if(current)current.tabIndex=0;
      refresh();place();
      // A month change can disable the focused navigation button. Chromium
      // then moves focus to body and Escape would cancel the enclosing form.
      if(target!=null || !panel.matches(":focus-within"))
        focus(current??(!next.disabled?next:!prev.disabled?prev:panel));
    }
    if (date) {
      find(".oe-today").disabled=!permitted(today());
      find(".oe-today").onclick=()=>{view=today();choose(view)};
      draw(day);
    } else {refresh();place();focus(controls[0])}
  }

  function optionBody(box, option) {
    const picture=box.querySelectorAll("template")[option.index];
    return picture?.content.cloneNode(true)??box.ownerDocument.createTextNode(option.label);
  }
  function optionsPicker(box,panel,field,apply,place) {
    const search=box.hasAttribute("data-search");
    panel.classList.add("oe-options");
    panel.innerHTML=(search?'<input type="search" autocomplete="off" aria-label="搜索选项" placeholder="搜索选项">':"")+
      '<div role="listbox"></div>';
    const query=panel.querySelector("input"),list=panel.lastElementChild;
    list.setAttribute("aria-label",field.getAttribute("aria-label"));
    if(field.multiple)list.setAttribute("aria-multiselectable","true");
    let enabled=[];
    function move(button) {
      if(!button)return;
      enabled.forEach(b=>b.tabIndex=b===button?0:-1);
      focus(button);
      const rect=panel.getBoundingClientRect(), target=button.getBoundingClientRect(), top=rect.top+(query?.offsetHeight||0)+7;
      if(target.top<top)panel.scrollTop+=target.top-top;
      else if(target.bottom>rect.bottom-6)panel.scrollTop+=target.bottom-rect.bottom+6;
    }
    function draw() {
      list.replaceChildren();
      const term=query?.value.trim().toLocaleLowerCase()||"";
      for(const o of field.options) {
        const button=box.ownerDocument.createElement("button");
        button.type="button";
        button.append(optionBody(box,o));
        if(term&&!button.textContent.toLocaleLowerCase().includes(term))continue;
        button.setAttribute("role","option");
        button.setAttribute("aria-selected",String(o.selected));
        button.disabled=o.disabled;
        button.onclick=()=>{
          if(locked(field)||o.disabled)return;
          if(field.multiple){
            o.selected=!o.selected;
            button.setAttribute("aria-selected",String(o.selected));
            apply(null,true);
          }else apply(o.value);
        };
        list.append(button);
      }
      if(!list.children.length)list.innerHTML='<div role="status">没有匹配项</div>';
      enabled=Array.from(list.querySelectorAll("button:enabled"));
      const target=enabled.find(b=>b.getAttribute("aria-selected")==="true")||enabled[0];
      enabled.forEach(b=>b.tabIndex=b===target?0:-1);
      place();
      if(!search)move(target);
    }
    panel.onkeydown=e=>{
      if(e.isComposing)return;
      const i=enabled.indexOf(e.target);
      if(i===-1 && e.key==="Enter"){e.preventDefault();enabled[0]?.click();return}
      if(i===-1 && !["ArrowDown","ArrowUp"].includes(e.key))return;
      const dest={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:enabled.length-1}[e.key];
      if(dest==null)return;
      e.preventDefault();
      if(dest<0&&query)focus(query);
      else move(enabled[Math.max(0,Math.min(dest,enabled.length-1))]);
    };
    draw();
    if(query){query.oninput=draw;focus(query)}
  }

  function enhance(box,signal) {
    if(attached.has(box))return;
    const doc=box.ownerDocument,win=doc.defaultView;
    const field=box.querySelector("input[data-kind],select");
    const select=field.localName==="select";
    const picker=select||["time","date","datetime-local"].includes(field.type);
    const label=field.getAttribute("aria-label");
    const error=box.querySelector(".oe-error");
    const id="orbit-editor-"+(++serial);
    const oldIndex=field.getAttribute("tabindex");
    const oldDescription=field.getAttribute("aria-describedby");
    const on=(node,type,handler)=>node.addEventListener(type,handler,{signal});
    const min=field.min;
    let trigger, panel, active, touched=false;
    error.id=id+"-error";
    field.setAttribute("aria-describedby",error.id);
    function report() {
      const v=field.validity;
      const message=(!touched||v.valid||!field.willValidate)?"":v.customError?field.validationMessage:
        v.valueMissing?(select?"请选择":"请填写")+label:v.rangeUnderflow?(field.type==="number"?"不能低于 ":"不能早于 ")+field.min:
        v.rangeOverflow?(field.type==="number"?"不能高于 ":"不能晚于 ")+field.max:v.stepMismatch?"请检查数值间隔":"请检查"+label;
      error.textContent=message;
      field.setAttribute("aria-invalid",String(!!message));
      if(select)trigger.setAttribute("aria-invalid",String(!!message));
    }
    function refresh() {
      const range=box.closest(".oe-range");
      if(range){
        const [from,to]=range.querySelectorAll('input[type=date]');
        if(field===to)to.min=from.value>min?from.value:min;
        else attached.get(to?.closest(".oe-editor"))?.();
      }
      if(select) {
        const caption=trigger.firstElementChild;
        caption.replaceChildren();
        const choices=Array.from(field.selectedOptions);
        if(!choices.length)caption.textContent=box.dataset.placeholder||"请选择";
        else if(choices.length===1)caption.append(optionBody(box,choices[0]));
        else caption.textContent=choices.map(o=>o.label).join("、");
        trigger.setAttribute("aria-label",label+"，"+caption.textContent);
      }
      if(trigger)trigger.disabled=locked(field);
      report();
    }
    function close(restore=false){
      if(!panel)return;
      active.abort();
      if(panel.matches(":popover-open"))panel.hidePopover();
      panel.remove();
      panel=null;
      trigger.setAttribute("aria-expanded","false");
      trigger.removeAttribute("aria-controls");
      if(restore&&trigger.isConnected)focus(select?trigger:field);
    }
    function apply(value,stay=false) {
      if(locked(field))return close();
      if(value!==null)field.value=value;
      if(!stay)close(true);
      field.dispatchEvent(new win.Event("input",{bubbles:true,composed:true}));
      field.dispatchEvent(new win.Event("change",{bubbles:true,composed:true}));
    }
    function open() {
      if(panel)return close(true);
      if(locked(field))return;
      panel=doc.createElement("div");
      panel.id=id;
      panel.className="oe-pop";
      panel.setAttribute("role","dialog");
      panel.setAttribute("aria-label",label);
      panel.setAttribute("popover","manual");
      panel.tabIndex=-1;
      box.append(panel);
      trigger.setAttribute("aria-expanded","true");
      trigger.setAttribute("aria-controls",id);
      if(panel.showPopover)panel.showPopover();
      active=new win.AbortController();
      const within=(el,key,fn,capture=false)=>el.addEventListener(key,fn,{signal:active.signal,capture});
      function place(){
        if(!panel)return;
        const rect=(select?trigger:field.parentElement).getBoundingClientRect();
        const width=doc.documentElement.clientWidth,height=win.visualViewport?.height||win.innerHeight;
        const below=height-rect.bottom-14,above=rect.top-14;
        const css=panel.style;
        if(select)css.width=Math.max(208,Math.min(rect.width,510))+"px";
        css.maxHeight=Math.min(select?340:520,Math.max(above,below,120),Math.max(80,height-16))+"px";
        css.left=Math.max(8,Math.min(rect.left,width-8-panel.offsetWidth))+"px";
        const y=below>=panel.offsetHeight||below>=above?rect.bottom+6:rect.top-panel.offsetHeight-6;
        css.top=Math.max(8,Math.min(y,height-panel.offsetHeight-8))+"px";
      }
      const outside=e=>{if(!e.composedPath().includes(box))close()};
      within(doc,"pointerdown",outside,true);
      within(doc,"focusin",outside,true);
      within(win,"resize",place);
      if(win.visualViewport)within(win.visualViewport,"resize",place);
      const move=e=>{if(!panel.contains(e.target))place()};
      within(win,"scroll",move,true);
      if(box.getRootNode()!==doc)within(box.getRootNode(),"scroll",move,true);
      within(box,"keydown",e=>{
        if(e.key==="Escape"&&!e.isComposing){e.preventDefault();e.stopPropagation();close(true)}
      });
      // A picker search or clock draft is unrelated to business filtering or data.
      for (const type of ["input","change","click"])within(panel,type,e=>e.stopPropagation());
      if(select)optionsPicker(box,panel,field,apply,place);
      else datePicker(panel,field,apply,place);
    }
    if(picker && typeof doc.createElement("div").showPopover==="function") {
      trigger=doc.createElement("button");
      trigger.type="button";
      trigger.setAttribute("aria-haspopup","dialog");
      trigger.setAttribute("aria-expanded","false");
      trigger.setAttribute("aria-describedby",error.id);
      if(select) {
        trigger.className="oe-trigger";
        trigger.innerHTML='<span class="oe-value"></span>'+down;
        box.insertBefore(trigger,error);
        field.tabIndex=-1;
        field.setAttribute("aria-hidden","true");
        on(field,"focus",()=>focus(trigger));
      } else {
        trigger.className="oe-clock";
        trigger.innerHTML=field.type==="time"?clock:calendar;
        trigger.setAttribute("aria-label","选择"+label);
        field.parentElement.append(trigger);
        on(field,"click",e=>{e.preventDefault();if(!panel)open()});
      }
      on(trigger,"click",e=>{e.preventDefault();open()});
      on(select?trigger:field,"keydown",e=>{
        if(!panel && (e.key==="F4"||(e.key==="ArrowDown"&&(select||e.altKey)))) {
          e.preventDefault();open();
        }
      });
      const observer=new win.MutationObserver(()=>{refresh();if(locked(field))close()});
      observer.observe(field,{attributes:true,attributeFilter:["disabled","readonly"]});
      signal.addEventListener("abort",()=>observer.disconnect(),{once:true});
    }else if(select)return;
    attached.set(box,refresh);
    refresh();
    on(field,"input",refresh);
    on(field,"change",()=>{touched=true;refresh()});
    on(field,"blur",()=>{touched=true;report()});
    on(field,"invalid",e=>{
      touched=true;report();
      if(select){e.preventDefault();focus(trigger)}
    });
    if(field.form)on(field.form,"reset",e=>queueMicrotask(()=>{
      if(e.defaultPrevented||signal.aborted)return;
      touched=false;close();refresh();
    }));
    signal.addEventListener("abort",()=>{
      close();
      attached.delete(box);
      trigger?.remove();
      error.textContent="";
      error.removeAttribute("id");
      field.removeAttribute("aria-invalid");
      if(oldDescription==null)field.removeAttribute("aria-describedby");
      else field.setAttribute("aria-describedby",oldDescription);
      if(select){
        field.removeAttribute("aria-hidden");
        if(oldIndex==null)field.removeAttribute("tabindex");else field.setAttribute("tabindex",oldIndex);
      }
    },{once:true});
  }

  function bind(root,signal) {
    for(const box of root.querySelectorAll(".oe-editor"))enhance(box,signal);
    return ()=>{for(const box of root.querySelectorAll(".oe-editor"))attached.get(box)?.()};
  }
  function grid(form,signal) {
    // Form controls named "style" (e.g. a garment style) can shadow properties.
    const styles=[];
    const proto=form.ownerDocument.defaultView.HTMLElement.prototype;
    const css=Object.getOwnPropertyDescriptor(proto,"style").get;
    function set(el,values) {
      const style=css.call(el);
      for(const [key,val] of Object.entries(values)) {
        styles.push([style,key,style[key]]);
        style[key]=val;
      }
    }
    set(form,{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,var(--orbit-form-min,252px)),1fr))",
      alignItems:"start",gap:"var(--orbit-form-gap,16px 20px)"});
    for(const el of form.children) {
      set(el,{minWidth:"0"});
      if(el.matches("footer,header,fieldset,[data-form-full],.oe-range"))set(el,{gridColumn:"1/-1"});
    }
    signal.addEventListener("abort",()=>{for(const [style,key,val] of styles)style[key]=val},{once:true});
  }
  return {bind,grid};
})();
