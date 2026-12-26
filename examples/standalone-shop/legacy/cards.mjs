import { define, esc, clamp, number } from "./core.mjs";

const validId = id => (typeof id === "string" && id.trim() !== "") || Number.isFinite(id);
const tones = new Set(["success","danger","warning"]);
const tone = key => tones.has(key) ? key : "normal";
export const summaryCard = define({
  id:"summary-card", name:"重点摘要卡", references:["cards&item=dc-money","cards&item=dc-flag","cards&item=dc-summary"],
  description:"单一金额、预警或交接摘要。提供对象和动作时，整个卡片只打开这一项。",
  props:"label, value, unit?, note?, id?, action?, variant? (plain / solid / cutout), tone? (warning / danger / success)。select → {id}。",
}, (root,p,ctx)=>{
  const active = validId(p.id) && !!p.action && !p.readOnly;
  const tag = active ? "button" : "div";
  const variant = ["solid","cutout"].includes(p.variant) ? p.variant : "plain";
  root.innerHTML = `<${tag} class="oc-card-face" data-tone="${tone(p.tone)}" data-variant="${variant}"${active?' type="button"':""}>
    <span>${esc(p.label)}</span>
    <strong>${typeof p.value==="number"?number(p.value):esc(p.value ?? "—")} <small>${esc(p.unit)}</small></strong>
    <span class="oc-card-note">${esc(p.note)}${active?`<b>${esc(p.action)} ↗</b>`:""}</span>
    </${tag}>`;
  if (active) ctx.on(root.firstElementChild,"click",()=>ctx.emit("select",{id:p.id}));
});

export const allocation = define({
  id:"allocation", name:"预算与承诺额", references:["motion&case=cash"],
  description:"核对同一账户、同一币种下的分配与承诺金额。超额和缺失值单独提示。",
  props:"label, unit, budget, items[{id,label,allocated,committed}], selected?。金额使用同一最小单位。select → {id}。",
}, (root,p,ctx)=>{
  const items=Array.isArray(p.items)?p.items:[];
  const valid = n=>Number.isSafeInteger(n) && n>=0;
  const total=items.reduce((a,r)=>valid(r.allocated)?a+r.allocated:NaN,0);
  const safe=valid(total) && valid(p.budget) && !!p.unit && items.length;
  const balance=p.budget-total;
  const keys=items.map(r=>r.id);
  const max=Math.max(1,...items.flatMap(r=>[r.allocated,r.committed].filter(valid)));
  root.innerHTML=`<div class="oc-alloc-title"><b>${esc(p.label || "预算分配")}${p.unit?`（${esc(p.unit)}）`:""}</b><span data-tone="${safe&&balance<0?"danger":"normal"}">${safe ? (balance<0?"超出 ":"未分配 ")+number(Math.abs(balance)):"暂不合计"}</span></div>
    ${items.length?`<div class="oc-alloc-head"><span>科目</span><span>已分配</span><span>已承诺</span></div>`:"暂无分配明细"}
    ${items.map(({id,label,allocated:a,committed:c},i)=>{
      const active=validId(id) && keys.indexOf(id)===keys.lastIndexOf(id) && !p.readOnly;
      const tag=active?"button":"div";
      const issue=!(valid(a)&&valid(c))?"待核对":c>a?"超出 "+number(c-a):"";
      return `<${tag} class="oc-alloc-row" ${active?`type="button" data-index="${i}" aria-pressed="${id===p.selected}"`:""}>
        <b>${esc(label)}</b><span>${valid(a)?number(a):"—"}</span><span>${valid(c)?number(c):"—"}</span>
        <i aria-hidden="true">${valid(a)?`<i style="width:${100*a/max}%"></i>`:""}${valid(c)?`<em style="left:${clamp(100*c/max,0,100)}%"></em>`:""}</i>
        ${issue?`<small data-tone="danger">${issue}</small>`:""}</${tag}>`;
    }).join("")}`;
  for (const el of root.querySelectorAll("button")) ctx.on(el,"click",()=>ctx.emit("select",{id:keys[el.dataset.index]}));
});

export const batch = define({
  id:"batch", name:"批量操作栏", references:["fields"],
  description:"对明确选中的记录发出操作请求，保留当前筛选范围。权限与提交由页面管理。",
  props:"ids, label?, actions[{id,label,disabled?}], pending?。request → {id,ids}，clear → {}。只读时隐藏动作。",
},(root,p,ctx)=>{
  const ids=[...new Set((p.ids||[]).filter(validId))];
  const actions=p.readOnly?[]:(p.actions||[]).filter(a=>validId(a.id)&&a.label);
  root.innerHTML=`<div class="oc-batch"><span>已选 <b>${ids.length}</b> ${esc(p.label||"条")}</span>
    ${actions.map((a,i)=>`<button type="button" data-index="${i}" ${!(ids.length&&!a.disabled&&!p.pending)?"disabled":""}>${esc(a.label)}</button>`).join("")}
    <button type="button" data-clear ${p.pending||!ids.length?"disabled":""}>清除选择</button></div>`;
  for (const b of root.querySelectorAll("button")) ctx.on(b,"click",()=>{
    if (b.disabled) return;
    if (b.hasAttribute("data-clear")) ctx.emit("clear");
    else ctx.emit("request",{id:actions[b.dataset.index].id,ids:ids.slice()});
  });
});

export const feedback = define({
  id:"feedback", name:"内容状态", references:["feedback"],
  description:"在原内容区域区分加载中、无匹配、请求失败和无权限。保留下一步操作。",
  props:"state (loading / empty / error / denied), label?, note?, action?。仅空态和失败允许 action → {state}。",
},(root,p,ctx)=>{
  const names={loading:"正在加载",empty:"暂无数据",error:"加载失败",denied:"无权查看"};
  const state=Object.hasOwn(names,p.state)?p.state:"empty";
  root.innerHTML=`<div class="oc-feedback" role="status" aria-live="polite">
    ${state==="loading"?'<i aria-hidden="true"></i>':""}
    <b data-tone="${state==="error"?"danger":"normal"}">${esc(p.label||names[state])}</b>
    ${p.note?`<span>${esc(p.note)}</span>`:""}
    ${["empty","error"].includes(state)&&p.action&&!p.readOnly?`<button type="button">${esc(p.action)}</button>`:""}</div>`;
  const action=root.querySelector("button");
  if (action) ctx.on(action,"click",()=>ctx.emit("action",{state}));
});
