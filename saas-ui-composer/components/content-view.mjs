// An application surface, not a catalog original. Pass authorized data only.
// The host owns business computation. Zero and false are real field values.
export function contentView(host, initial) {
  const d=host.ownerDocument, el=d.createElement("div"), root=el.attachShadow({mode:"open"});
  const make=(tag,text)=>{const n=d.createElement(tag);if(text!=null)n.textContent=String(text);return n};
  const style=make("style",`
    :host{display:block;min-width:0;container-type:inline-size;font:inherit}
    *{box-sizing:border-box}
    section{color:var(--ink,CanvasText);background:var(--surface,Canvas);border:1px solid var(--line,#d9deea);border-radius:var(--radius,14px);padding:clamp(14px,3cqi,24px);overflow-wrap:anywhere}
    h2,h3,p,dl,dd{margin:0}h2{font-size:1.12em}h3{font-size:1em}
    article{padding-block:15px;display:grid;gap:10px}article+article{border-block-start:1px solid var(--line,#d9deea)}
    article:last-of-type{padding-bottom:0}dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:14px}
    dt,p{color:var(--muted,currentColor);font-size:.9em}p:not(:empty){margin-block:8px}
    dd{font-variant-numeric:tabular-nums;font-weight:550}footer{display:flex;flex-wrap:wrap;gap:8px}
    button{background:transparent;font:inherit;color:inherit;min-height:36px;max-width:100%;padding:7px 13px;border-radius:9px;border:1px solid var(--line,#d9deea);cursor:pointer;overflow-wrap:anywhere}
    button:enabled:hover{background:color-mix(in srgb,var(--primary,#6048da) 10%,transparent)}
    button:disabled{opacity:.55;cursor:default}button:focus-visible{outline:2px solid var(--primary,#6048da);outline-offset:2px}
    @container(max-width:440px){button{min-height:44px}dl{grid-template-columns:repeat(2,minmax(0,1fr))}dl>div:last-child:nth-child(odd){grid-column:1/-1}}
  `);
  let disposed=false, generation=0, pending;
  function update(p) {
    if(disposed)throw Error("内容区已移除");
    if(!p.title || !Array.isArray(p.rows))throw Error("需要可见标题与记录");
    const node=make("section"), message=make("p"), ids=new Set();
    node.setAttribute("aria-label",p.title);message.setAttribute("role","status");
    node.append(make("h2",p.title),message);
    if(!p.rows.length)node.append(make("p",p.empty||"暂无可见记录"));
    for(const row of p.rows){
      if(row.id==null||!String(row.id).trim()||ids.has(String(row.id))||!row.title)throw Error("需要唯一记录键与名称");
      ids.add(String(row.id));
      const item=make("article"), fields=make("dl"), actions=make("footer");
      item.dataset.key=row.id;item.append(make("h3",row.title));
      const keys=new Set();
      for(const field of row.fields||[]){
        if(!field.key||keys.has(field.key)||!field.label)throw Error("字段需稳定键和标签");
        keys.add(field.key);
        const entry=make("div"),value=field.value;
        entry.dataset.field=field.key;
        entry.append(make("dt",field.label),make("dd",value==null||value===""?field.empty||"—":value+(field.unit?" "+field.unit:"")));
        fields.append(entry);
      }
      if(fields.childElementCount)item.append(fields);
      if(row.render){
        const extra=row.render(d);
        if(!(extra instanceof d.defaultView.Element))throw Error("定制区域需返回真实元素");
        item.append(extra);
      }
      const acts=new Set();
      for(const a of row.actions||[]){
        if(a.authorized!==true)continue;
        if(!a.key||acts.has(a.key)||!a.label||typeof a.run!=="function")throw Error("操作需要唯一键、名称和处理函数");
        acts.add(a.key);
        const btn=make("button",a.label);
        btn.type="button";btn.dataset.action=a.key;btn.disabled=!!a.disabled;
        btn.onclick=async()=>{
          if(disposed||pending||!node.isConnected||a.authorized!==true||a.disabled)return;
          const epoch=generation;
          pending=new AbortController();
          btn.disabled=true;node.setAttribute("aria-busy","true");message.textContent=p.busy||"处理中";
          try{
            const result=await a.run(row.id,{signal:pending.signal});
            if(epoch===generation)message.textContent=typeof result==="string"?result:"";
          }catch{
            if(epoch===generation)message.textContent=p.failure||"未取得结果，请核对原记录";
          }finally{
            if(epoch===generation){btn.disabled=!!a.disabled;node.removeAttribute("aria-busy");pending=null}
          }
        };
        actions.append(btn);
      }
      if(actions.childElementCount)item.append(actions);
      node.append(item);
    }
    generation++;pending?.abort();pending=null;
    el.dataset.contentView=p.key||"custom";root.replaceChildren(style,node);
  }
  update(initial);host.append(el);
  return {root,element:el,update,destroy(){disposed=true;generation++;pending?.abort();el.remove()}};
}
