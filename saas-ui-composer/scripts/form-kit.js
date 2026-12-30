// Light DOM only. The host owns submit, permissions and business validation.
;(() => {
  "use strict";
  const live=new WeakMap();
  globalThis.OrbitForm=(form,definitions)=>{
    if(form?.localName!=="form"||!definitions||typeof definitions!=="object")throw TypeError("OrbitForm 需要表单和具名字段");
    const doc=form.ownerDocument,win=doc.defaultView,dialog=form.closest("dialog");
    const slots=[...form.querySelectorAll("[data-o-field]")];
    const fields=Object.entries(definitions).map(([name,options])=>{
      const found=slots.filter(n=>n.dataset.oField===name);
      if(!name.trim()||found.length!==1)throw Error("请为字段提供唯一挂载点 data-o-field="+name);
      const host=found[0],select=options.type==="select";
      const reason=options.nativeReason??host.dataset.oNativeReason;
      if(options.enhanced===false&&!reason?.trim())throw Error("请用 nativeReason 说明采用原生控件的原因");
      if(options.form&&options.form!==form.getAttribute("id"))throw Error("不能将字段提交到其他表单");
      const id=select?"ui-select":"ui-field";
      if(!globalThis.OrbitUI?.components[id])throw Error("请在简报中声明字段并重新导出 "+id);
      const props={placement:"inline",showLabel:true,label:name,...options,name,enhanced:options.enhanced!==false};
      if(select){
        props.choices=options.choices??options.options??[];
        if(props.readOnly)props.disabled=true;
      }
      if(props.authorized===false)throw Error("不能加载无权访问的字段");
      return {name,id,host,props,reason};
    });
    live.get(form)?.destroy();
    const controls=new Map();
    let observer,disposed=false;
    const closed=()=>{if(!dialog.open)destroy()};
    function destroy(){
      if(disposed)return;
      disposed=true;
      observer?.disconnect();
      dialog?.removeEventListener("close",closed);
      for(const part of controls.values())part.destroy();
      controls.clear();
      live.delete(form);
    }
    function focus(name){
      const part=controls.get(name);
      const input=part?.element.querySelector(".oe-trigger")??form.elements.namedItem(name);
      if(!input?.focus||input.matches(":disabled"))return false;
      input.focus();
      return doc.activeElement===input;
    }
    try{
      for(const {host,id,name,props,reason} of fields){
        const picker=["select","date","time","datetime-local"].includes(props.type);
        const unsupported=picker&&!win.HTMLElement.prototype.showPopover;
        if(!props.enhanced||unsupported){
          props.enhanced=false;
          props.nativeReason=reason||"浏览器不支持 Popover API，使用原生选择器";
          host.dataset.oNativeReason=props.nativeReason;
        }
        else delete host.dataset.oNativeReason;
        const part=OrbitUI.embedBusiness(id,host,globalThis.OrbitMount?.props?.(id,host,props)??props);
        controls.set(name,part);
      }
      observer=new win.MutationObserver(()=>{
        if(!form.isConnected)return destroy();
        for(const [name,part] of controls)if(!form.contains(part.element)){
          part.destroy();
          controls.delete(name);
        }
        if(!controls.size)destroy();
      });
      observer.observe(doc.documentElement,{childList:true,subtree:true});
      dialog?.addEventListener("close",closed);
      const api={focus,destroy};
      live.set(form,api);
      return api;
    }catch(error){destroy();throw error}
  };
})();
