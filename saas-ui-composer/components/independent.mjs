// Copy into a project, or implement the same layout contract in its native stack.
// This is a project-owned surface. It never registers an Orbit component identity.
const css=`
:host{display:block;min-width:0;container-type:inline-size;font:inherit;color:var(--ink,CanvasText)}
*{box-sizing:border-box;min-width:0}
section{--a:var(--primary,var(--action-ink,#3559b3));--l:var(--line,#e0e4ec);--m:var(--muted,#626c80);--s:var(--surface,Canvas);--sub:color-mix(in srgb,var(--a) 6%,var(--s));--gap:var(--space,8px);background:var(--s);color:inherit;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
header,footer{display:flex;align-items:center;gap:var(--gap);flex-wrap:wrap}
header{padding-bottom:calc(var(--gap)*2);justify-content:space-between}
h2{margin:0;font:inherit;font-size:var(--section-title-size,18px);font-weight:var(--section-title-weight,650);line-height:var(--section-line,1.5);letter-spacing:inherit}
header span,.label,.head,.notice{color:var(--m);font-size:12px;font-weight:450}
.notice:not(:empty){padding:12px 0} .notice:empty{display:block;height:0}
.row{position:relative;display:grid;align-items:center;gap:12px;padding:10px 12px;border-bottom:1px solid var(--l)}
.row:focus-within,.row:hover{background:var(--sub)}
.data{display:grid;gap:3px}.value{display:block;font-size:14px;line-height:1.5}
.main .value{font-weight:520}.num{text-align:right}
.row .priority:not(.key):not(.tag) .value{font-weight:640}
.row .support:not(.tag) .value{color:var(--m)}
.tag .value{justify-self:start;font-size:12px;font-weight:550;padding:3px 8px;background:var(--sub);border-radius:5px;color:var(--a)}
.warn .value{color:var(--warning-ink,#965424);background:color-mix(in srgb,currentColor 9%,transparent)}
.good .value{color:var(--success-ink,#187659);background:color-mix(in srgb,currentColor 9%,transparent)}
button{display:inline-flex;justify-content:center;align-items:center;gap:6px;font:inherit;font-size:13px;font-weight:550;cursor:pointer;color:var(--a);background:var(--s);border:1px solid var(--l);border-radius:var(--control-radius,8px);padding:5px 11px;min-height:var(--control-height,36px);max-width:100%}
button:hover{border-color:var(--a);background:var(--sub)}button:disabled{cursor:wait;opacity:.58}button:focus-visible{outline:2px solid var(--a);outline-offset:2px}
footer{justify-content:flex-end}
.head{display:grid;background:color-mix(in srgb,var(--m) 6%,var(--s));border-radius:7px;gap:12px;padding:11px 12px}
.head,.ledger .row,.agenda .row{grid-template-columns:var(--cols)}
.ledger .label,.agenda .label{display:none}
.exceptions .row{grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr));gap:12px 20px;padding:20px 12px 20px 18px}
.exceptions .row::before{content:"";position:absolute;left:0;top:22px;bottom:22px;width:3px;background:var(--warning-ink,#aa6114);border-radius:3px}
.exceptions .wide{grid-column:1/-2}
.exceptions footer{justify-self:end}
.wide{grid-column:1/-1}.wide .value{color:var(--m)}
.exceptions .num,.directory .num,.detail .num,.timeline .num,.calendar .num{text-align:left}
.directory{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px}
.directory .row,.detail .row,.timeline .row{grid-template-columns:repeat(auto-fit,minmax(min(100%,128px),1fr));gap:14px}
.directory .row{padding:18px;border:1px solid var(--l);border-radius:var(--panel-radius,12px)}
.directory .main,.directory footer,.detail .main{grid-column:1/-1}
.timeline .row{border-left:1px solid var(--l);padding-inline-start:26px;margin-left:6px}
.timeline .row::before{content:"";position:absolute;left:-5px;top:23px;border-radius:50%;width:9px;height:9px;background:var(--a);outline:3px solid var(--s)}
.agenda .group-start:not(:first-of-type){margin-top:10px;border-top:2px solid var(--l)}
.agenda .group-start .date-field{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.agenda .group-start .date-field .value{color:var(--a)}
.agenda .group-start .date-field small{color:var(--m);font-size:12px}
.agenda .row:not(.group-start) .date-field.priority:not(.key):not(.tag) .value{color:var(--m);font-weight:400}
.calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;background:var(--l);border:1px solid var(--l);border-radius:10px;overflow:hidden}
.weekday,.day,.pad{background:var(--s);padding:10px}.weekday{color:var(--m);font-size:12px;text-align:center}
.day{min-height:92px}.date{font-size:13px;font-weight:600;color:var(--m)}
.calendar .row{padding:10px;gap:6px;border:none;background:var(--sub);border-radius:7px;margin-top:7px}
.calendar .label{font-size:11px}
.calendar .main .label,.calendar .tag .label,.calendar .date-field .label,.calendar .key .label,.calendar .num .label{display:none}
.calendar .main{order:-2}.calendar .date-field{order:-3}.calendar .date-field .value{font-weight:650;color:var(--a);font-size:13px}
.calendar .pad{background:color-mix(in srgb,var(--m) 4%,var(--s))}
.calendar .day{padding:8px}.calendar .row:first-child{margin-top:0}
.row button[data-navigation]{border-color:transparent;padding-inline:6px;min-width:min(44px,100%)}
.row .key button[data-navigation]{padding-inline:0;justify-content:flex-start;text-align:left;border:0;line-height:1.5}
.row button[data-navigation]:hover{background:var(--sub);text-decoration:underline;text-underline-offset:3px}
.agenda .row{padding-block:6px}
.calendar .value{font-size:14px}.calendar footer{justify-content:flex-start}
.calendar .row:hover,.calendar .row:focus-within{box-shadow:inset 0 0 0 1px var(--a)}
.calendar .undated{grid-column:1/-1}
@container(max-width:1100px){
 .calendar{display:block;background:none;border:0;overflow:visible}
 .calendar .weekday,.calendar .pad{display:none}.calendar .day{padding:0;margin-bottom:15px;min-height:0}
 .calendar .date{color:var(--a);font-weight:650}.calendar .row{grid-template-columns:repeat(auto-fit,minmax(min(100%,110px),1fr));padding:14px}
}
@container(max-width:650px){
 .row,.exceptions .row,.calendar .row,.directory .row,.timeline .row,.detail .row{padding:15px 4px;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
 .calendar .row{padding:14px}.timeline .row,.exceptions .row{padding-left:16px}.directory .row{padding:16px}
 .main,.exceptions .wide{grid-column:1/-1}.exceptions footer{justify-self:stretch}.num{text-align:left}
 footer{grid-column:1/-1;justify-content:flex-start}
 button{min-height:44px;flex:1}
}
.compact .head{display:none}.compact .label{display:block}
.compact .ledger .row,.compact .agenda .row{grid-template-columns:repeat(auto-fit,minmax(min(100%,122px),1fr))}
.compact .main{order:-1;grid-column:1/-1}.compact .num{text-align:left}
.compact footer{grid-column:auto}
.compact .row{gap:8px 14px}
.compact .row:has(.main) .tag{order:-1}
.compact .row:has(.main) .tag .label,.compact .key .label{display:none}
.compact .row:has(.tag) .main{grid-column:auto}
.compact .row:has(.tag) .tag{justify-self:end}
.compact .row:has(.tag) .main,.compact .row:has(.tag) .tag{align-self:center}
.compact .row:has(.tag) footer{grid-column:auto}
@container(max-width:650px){
 .compact .row .wide{grid-column:1/-1}
 .compact .row .wide .label{display:none}
 .compact .row .wide{order:2}
 .compact .exceptions .row:has(.wide) footer{grid-column:1/-1;order:3}
 .compact .exceptions .row{grid-template-columns:repeat(2,minmax(0,1fr))}
 .compact .calendar .row{grid-template-columns:repeat(2,minmax(0,1fr));padding:12px}
 .compact .calendar .date-field{grid-column:1/-1}
 .compact .row:has(.tag) footer{justify-self:stretch}
 .compact .row:has(.tag) .tag{justify-self:start}
 .compact .row .data.key{align-self:center}
}

.compact .row .label{font-size:12px}
.compact .main .label{display:none}
.compact .ledger .row,.compact .agenda .row{padding-block:12px}
@container(min-width:651px) and (max-width:1100px){
 .calendar .day{padding:0;margin-bottom:8px}
 .calendar .row{padding:10px;gap:9px;grid-template-columns:repeat(auto-fit,minmax(min(100%,94px),1fr))}
 .compact .ledger .row{grid-template-columns:repeat(4,minmax(0,1fr))}
 .compact .exceptions .row{padding:12px 10px 12px 16px;gap:7px 14px}
 .compact .exceptions .wide .label{display:none}
 .compact .row:has(.tag) .tag{justify-self:start}
}
@container(min-width:651px){.head,.ledger .row,.agenda .row{column-gap:clamp(14px,1.6cqi,26px)}}
@container(min-width:840px){
 section:not(.compact) :is(.ledger,.agenda) :is(.head,.row)>.num+:not(.num,footer){
  margin-inline-start:clamp(12px,2.5cqi,42px)}
}
.exceptions .head{display:none}
section:not(.compact) .exceptions .head,section:not(.compact) .exceptions .row{
 display:grid;grid-template-columns:var(--cols);gap:16px;padding-inline:14px}
section:not(.compact) .exceptions .row{padding-block:12px}
section:not(.compact) .exceptions .row::before,section:not(.compact) .exceptions .label{display:none}
section:not(.compact) .exceptions .data.wide{grid-column:auto}
section:not(.compact) .exceptions .value{text-wrap:pretty}
.compact .exceptions .row:not(:has(footer)) .wide{grid-column:1/-1}
@container(min-width:651px) and (max-width:1100px){
 .compact .exceptions .row{grid-template-columns:repeat(3,minmax(0,1fr))}
}
.calendar .row{background:var(--s);margin:0;padding:8px;gap:4px}
.calendar .row+.row{border-top:1px solid var(--l);border-radius:0;margin-top:6px}
.calendar .date-field .value{color:var(--m)}
.calendar .main .value{font-weight:620}
.calendar footer button[data-navigation]{padding-inline:0}
.calendar .tag:not(.good):not(.warn) .value{background:none;color:var(--m);padding-inline:0}
@container(max-width:1100px){
 .calendar .row{padding:10px;gap:10px;border-block-end:1px solid var(--l);border-radius:0}
 .calendar .day{margin:0}
}
@container(max-width:650px){
 .calendar .row{padding:14px 4px}
 .calendar .row footer button[data-navigation]{border-color:var(--l)}
}
`;
const validId=x=>(typeof x==="string"&&!!x.trim())||Number.isFinite(x);
const dateKey=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&
  Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function formatted(value,field,format){
  if(value==null||value==="")return "—";
  if(!["number","boolean","string"].includes(typeof value)||typeof value==="number"&&!Number.isFinite(value))
    throw Error("字段请先转换为可核对的标量 "+field.key);
  const result=format?format(value,field):String(value)+(field.unit?" "+field.unit:field.currency?" "+field.currency:"");
  if(!String(result??"").trim())throw Error("格式化后缺少读数 "+field.key);
  return String(result);
}
export function independentView(host,initial){
  const doc=host.ownerDocument;
  const make=(tag,cls,text)=>{const el=doc.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el};
  const element=make("div"),root=element.attachShadow({mode:"open"});
  const style=make("style","",css),jobs=new Map();
  let closed=false,threshold=650,active;
  function adapt(width){active?.classList.toggle("compact",width<threshold)}
  const observer=new doc.defaultView.ResizeObserver(([entry])=>adapt(entry.contentRect.width));
  function clear(){for(const job of jobs.values())job.abort();jobs.clear()}
  function update(p){
    if(closed)throw Error("定制区域已销毁");
    const {design:d,rows,state="ready"}=p;
    if(!d?.label||!d.fields?.length||!Array.isArray(rows))throw Error("请先核对可见字段及数据");
    const shape=p.structure||d.structure;
    if(!d.alternatives.some(a=>a.key===shape))throw Error("缺少布局依据");
    if(!["ready","loading","error","empty"].includes(state)||state!=="ready"&&rows.length)
      throw Error("状态与数据不一致");
    const section=make("section"),header=make("header"),content=make("div",shape),notice=make("div","notice");
    section.setAttribute("aria-label",d.label);section.dataset.structure=shape;
    header.append(make("h2","",d.label));
    if(state==="ready")header.append(make("span","",rows.length+" 条"));
    notice.setAttribute("role","status");section.append(header,notice,content);
    const fields=d.fields,actions=d.actions||[],seen=new Set();
    const subject=d.decision?.subject||d.focus;
    const primary=new Set(d.decision?.primary||[d.focus]);
    const support=new Set(d.decision?.defer||[]);
    for(const row of rows){
      if(row.visible===false||row.authorized===false||row.hidden||row.permission==="none")throw Error("仅传入获准的记录");
      if(!validId(row.id)||seen.has(String(row.id).trim()))throw Error("缺失或重复的业务键");
      seen.add(String(row.id).trim());
      for(const f of fields)if(!Object.hasOwn(row.values,f.key))throw Error("缺少字段 "+f.key);
      if(d.rowRole&&(!validId(row.values[d.rowRole])||String(row.values[d.rowRole])!==String(row.id)))throw Error("记录键与展示对象不符");
    }
    const enabled=(row,a)=>{
      const spec=p.actions?.[a.key];
      return spec&&typeof spec.run==="function"&&spec.label&&spec.readOnly===a.readOnly&&
        Array.isArray(row.allowed)&&row.allowed.includes(a.key)&&!row.disabled&&row.authorized!==false&&row.visible!==false&&!row.hidden&&row.permission!=="none"&&typeof spec.can==="function"&&spec.can(row.id)===true;
    };
    const available=actions.filter(a=>rows.some(row=>enabled(row,a)));
    // A sole, explicitly authorized open operation can travel with the stable
    // record key. Other actions retain distinct controls and labels.
    const inline=d.rowRole&&available.length===1&&available[0].readOnly&&available[0].key==="open"
      &&p.inlineOpen!==false;
    const hasFooter=available.length>0&&!inline;
    function action(row,a){
      const spec=p.actions[a.key],btn=make("button","",spec.label);
      btn.type="button";btn.dataset.action=a.key;
      if(a.readOnly){
        btn.dataset.navigation="";
        btn.setAttribute("aria-label",spec.label+" · "+row.id);
      }
      btn.addEventListener("click",async()=>{
        const id=JSON.stringify([String(row.id),a.key]);
        if(closed||section!==active||jobs.has(id)||!enabled(row,a))return;
        const job=new AbortController();jobs.set(id,job);
        // Preserve focus on local navigation. Disable only a pending submission.
        if(!a.readOnly)btn.disabled=true;
        btn.setAttribute("aria-busy","true");
        try{
          const result=await spec.run(row.id,{signal:job.signal});
          if(!a.readOnly&&!(typeof result==="string"&&result.trim()))throw Error("没有回执");
          if(active===section&&!closed&&typeof result==="string")notice.textContent=result;
        }catch{if(active===section&&!closed)notice.textContent=p.failure||"未取得结果，请核对原记录后重试"}
        finally{if(jobs.get(id)===job){jobs.delete(id);btn.disabled=false;btn.removeAttribute("aria-busy")}}
      });
      return btn;
    }
    const cols=fields.map(f=>{
      if(d.decision?.profile?.long?.includes(f.key)||["description","body","summary","note"].includes(f.key))return "2.2fr";
      if(f.key===subject)return "1.2fr";
      return f.numeric||primary.has(f.key)?"1.1fr":"1fr";
    });
    if(hasFooter)cols.push("minmax(78px,auto)");
    section.style.setProperty("--cols",cols.join(" "));
    if(shape==="ledger"||shape==="agenda"||shape==="exceptions"){
      const line=make("div","head");
      for(const f of fields)line.append(make("span",f.numeric?"num":"",f.label));
      if(hasFooter)line.append(make("span","", ""));
      if(rows.length)content.append(line);
    }
    function record(row,groupSize=0){
      const el=make("article","row");el.dataset.key=row.id;
      if(groupSize)el.classList.add("group-start");
      for(const f of fields){
        const key=f.key,tag=["stage","state","status","alert"].includes(key);
        const tone=tag&&["warn","good"].includes(row.tone)?row.tone:"";
        const cls=["data",d.time===key?"date-field":"",d.rowRole===key?"key":"",f.numeric?"num":"",subject===key?"main":"",tag?"tag":"",tone,
          primary.has(key)?"priority":"",support.has(key)?"support":"",
          ["description","body","summary","note"].includes(key)&&!["ledger","agenda"].includes(shape)?"wide":""].join(" ");
        const cell=make("div",cls),label=make("span","label",f.label);
        const value=make("span","value",formatted(row.values[key],f,p.format));
        value.dataset.field=key;
        if(inline&&key===d.rowRole&&enabled(row,available[0])){
          const nav=action(row,available[0]);
          nav.textContent=value.textContent;
          nav.setAttribute("aria-label",p.actions[available[0].key].label+" · "+nav.textContent);
          value.replaceChildren(nav);
        }else value.setAttribute("aria-label",f.label+" "+value.textContent);
        cell.append(label,value);
        if(groupSize>1&&key===d.time)cell.append(make("small","",groupSize+" 条"));
        el.append(cell);
      }
      if(hasFooter){
        const footer=make("footer");
        for(const a of available)if(enabled(row,a))footer.append(action(row,a));
        el.append(footer);
      }
      if(p.extend){
        const extra=p.extend(row.id,doc);
        if(extra){if(!(extra instanceof doc.defaultView.Element))throw Error("扩展区需要返回节点");extra.classList.add("wide");el.append(extra)}
      }
      return el;
    }
    if(!rows.length){
      notice.textContent=state==="loading"?"加载中":state==="error"?p.failure||"加载失败，请重试":p.empty||"暂无可见记录";
      if(state==="error"&&typeof p.retry==="function"){
        const retry=make("button","","重新加载");retry.type="button";retry.onclick=p.retry;content.append(retry);
      }
    }else if(shape==="agenda"||shape==="calendar"){
      const byTime=new Map();
      for(const r of rows){
        const date=r.values[d.time];if(shape==="calendar"&&date!=null&&!dateKey(date))throw Error("日历需要真实业务日期 YYYY-MM-DD");
        if(!byTime.has(date))byTime.set(date,[]);
        byTime.get(date).push(r);
      }
      if(shape==="calendar")for(const day of "一二三四五六日")content.append(make("div","weekday","周"+day));
      const dates=[...byTime.keys()];
      if(shape==="calendar")dates.sort((a,b)=>String(a??"~").localeCompare(String(b??"~")));
      let prev=-1;
      for(const k of dates){
        let group=content;
        if(shape==="calendar"){
          group=make("div",k==null?"day undated":"day");
          if(k!=null){
            const day=(new Date(k).getUTCDay()+6)%7,tick=Date.parse(k)/86400000;
            // Represent only weeks containing authorized rows. Keep real weekday columns.
            const next=prev<0?0:(new Date(prev*86400000).getUTCDay()+6)%7+1;
            const n=prev<0?day:tick-prev>day?7-next+day:tick-prev-1;
            for(let i=0;i<n;i++)content.append(make("div","pad"));
            prev=tick;
          }
          content.append(group);
        }
        const items=byTime.get(k);
        for(const [i,row] of items.entries())
          group.append(record(row,shape==="agenda"&&i===0?items.length:0));
      }
      if(shape==="calendar"&&prev>=0&&!byTime.has(null))
        for(let i=(new Date(prev*86400000).getUTCDay()+6)%7+1;i<7;i++)content.append(make("div","pad"));
    }else for(const row of rows)content.append(record(row));
    clear();active=section;
    const short=fields.every(f=>!f.numeric&&rows.every(r=>String(r.values[f.key]??"").length<=8));
    threshold=Math.max(651,fields.length*(short?90:114)+(hasFooter?available.length*98:0));
    root.replaceChildren(style,section);adapt(element.clientWidth);
  }
  update(initial);host.append(element);adapt(element.clientWidth);observer.observe(element);
  return {element,root,update,destroy(){closed=true;observer.disconnect();clear();element.remove()}};
}
