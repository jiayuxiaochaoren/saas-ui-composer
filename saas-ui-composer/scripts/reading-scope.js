// A nested count has two independent choices: which objects to count and whose state to test.
(function(){
  "use strict";
  function prepare(brief){
    const bindings=[];
    const name=v=>typeof v==="string"&&!!v.trim();
    const object=v=>v&&typeof v==="object"&&!Array.isArray(v);
    const scalar=v=>name(v)||Number.isFinite(v)||typeof v==="boolean";
    for(const [title,s] of Object.entries(brief.scopes??{当前任务:brief})){
      if(s.aggregate===undefined)continue;
      const key=s.id??("s-"+Array.from(title,c=>c.codePointAt(0).toString(36)).join("-"));
      function requireFact(ok,part){if(!ok)throw Error(key+" aggregate 核对"+part)}
      const a=s.aggregate;
      requireFact(object(a)&&object(a.groups),"分组");
      const {source=s.object??key,children,parentLabel,window,groups,total="total",id="id",childId="id"}=a;
      const has=field=>name(field)&&Object.hasOwn(s.fields??{},field)&&name(s.fields[field]);
      const unit=s.fieldMeta?.[total]?.unit??s.unit;
      requireFact(has(total)&&name(unit)&&name(source)&&name(id),"底集、分母字段和单位");
      requireFact(children===undefined||name(children)&&name(childId),"子项键");
      if(window!==undefined)requireFact(object(window)&&name(window.field)&&Number.isFinite(window.from)&&
        Number.isFinite(window.to)&&window.from<window.to,"时间范围");
      const entries=Object.entries(groups).map(([field,g])=>{
        requireFact(field!==total&&has(field)&&object(g)&&name(g.field)&&Array.isArray(g.in)&&
          g.in.length&&g.in.every(scalar),"状态字段 "+field);
        const by=g.by??(children?undefined:"self"),label=s.fields[field];
        requireFact(children?["child","parent"].includes(by):by==="self","状态来源 "+field);
        if(by==="parent")requireFact(name(parentLabel)&&label.includes(parentLabel),"父对象归属 "+field);
        if(by==="child"&&parentLabel)requireFact(!label.includes(parentLabel),"子项归属 "+field);
        requireFact((s.fieldMeta?.[field]?.unit??unit)===unit,"计数单位 "+field);
        return {field,label,by,state:g.field,in:[...g.in]};
      });
      requireFact(entries.length,"分组");
      const fields=[id,children,children&&childId,window?.field,...entries.map(g=>g.state)].filter(Boolean);
      const match=typeof module!=="undefined"&&module.exports?require("./regional-match"):globalThis.OrbitRegional;
      requireFact(match.allowed(s,Object.fromEntries(fields.map(k=>[k,k]))),"记录字段权限");
      bindings.push({key,source,id,total,unit,entries,...(children?{children,childId}:{}),
        ...(window?{window:{field:window.field,from:window.from,to:window.to}}:{})});
    }
    return bindings.length?bindings:undefined;
  }

  // Embedded via toString(). Never serialize records, business keys or observed values.
  function inspect(root,bindings,records){
    const checks=[],blockers=[];
    const own=(o,k)=>o&&typeof o==="object"&&Object.hasOwn(o,k)?o[k]:undefined;
    const valid=v=>Number.isFinite(v)||typeof v==="string"&&v.trim();
    const text=v=>v.replace(/\s+/g,"");
    const visible=n=>n.getClientRects().length&&(n.checkVisibility?
      n.checkVisibility({opacityProperty:true,visibilityProperty:true}):getComputedStyle(n).visibility==="visible");
    function read(n){
      if(n.nodeType===3)return text(n.data);
      if(n.nodeType!==1||!visible(n))return "";
      return Array.from(n.childNodes,read).join("");
    }
    for(const b of bindings||[]){
      const {key,entries,window:w}=b,source=own(records,b.source);
      const inRegion=n=>n.closest("[data-o-region]")?.dataset.oRegion.split(/\s+/).includes(key)&&visible(n);
      const nodes=[...root.querySelectorAll("[data-o-value]")].filter(inRegion);
      const details=[...root.querySelectorAll("[data-o-details]")].filter(inRegion);
      const parents=new Set(),all=new Set(),sets=entries.map(()=>new Set());
      function register(set,id){
        if(!valid(id)||set.has(String(id)))return false;
        set.add(String(id));return true;
      }
      const complete=Array.isArray(source)&&source.every(parent=>{
        if(!register(parents,own(parent,b.id)))return false;
        if(w){
          const at=own(parent,w.field);
          if(!Number.isFinite(at))return false;
          if(at<w.from||at>=w.to)return true;
        }
        const list=b.children?own(parent,b.children):[parent];
        return Array.isArray(list)&&list.every(item=>{
          const id=own(item,b.children?b.childId:b.id);
          if(!register(all,id))return false;
          return entries.every((g,i)=>{
            const state=own(g.by==="parent"?parent:item,g.state);
            if(!valid(state)&&typeof state!=="boolean")return false;
            if(g.in.includes(state))sets[i].add(String(id));
            return true;
          });
        });
      });
      function verify(field,ids,label){
        const found=nodes.filter(n=>n.dataset.oValue===field),n=found[0];
        const faults=[];
        if(source!==undefined&&!complete)faults.push("records");
        if(found.length!==1)faults.push("readout");
        else{
          const value=read(n),unit=text(b.unit);
          if(!/^\d+$/.test(value)||complete&&Number(value)!==ids.size)faults.push("value");
          if(label){
            // The caption must belong to this number, not a neighbour, tooltip or hidden definition.
            const caption=read(n.parentElement),pair=text(label)+value;
            if(caption!==pair&&caption!==pair+unit)faults.push("label");
          }else{
            const suffix=n.nextSibling?.nodeType===3&&read(n.nextSibling)||n.nextElementSibling&&read(n.nextElementSibling);
            if(suffix!==unit)faults.push("unit");
          }
        }
        const panels=details.filter(el=>el.dataset.oDetails===field);
        if(panels.length&&complete){
          const rows=[...panels[0].querySelectorAll("[data-o-item]")].filter(el=>inRegion(el)&&el.closest("[data-o-details]")===panels[0]);
          const found=new Set(rows.map(el=>el.dataset.oItem));
          if(panels.length!==1||rows.length!==ids.size||found.size!==ids.size||[...ids].some(id=>!found.has(id)))
            faults.push("details");
        }
        checks.push({key,field,status:faults.length?"failed":complete?"verified":"unverified",
          details:!complete||!panels.length?"unverified":faults.includes("details")?"failed":"verified"});
        for(const reason of faults)blockers.push({key,code:"scope-"+reason+"-"+field});
      }
      verify(b.total,all);
      entries.forEach((g,i)=>verify(g.field,sets[i],g.label));
    }
    return {checks,blockers};
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={prepare,inspect};
  else globalThis.OrbitReadingScope={prepare,inspect};
})();
