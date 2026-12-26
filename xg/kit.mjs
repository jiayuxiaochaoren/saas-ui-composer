import {catalog, mount, renderBusiness} from "./ui/index.mjs";

// Keep styling and events at the CRM boundary. A shadow mount is owned by
// one live slot, including when the host replaces just one filtered section.
const pending=new Map(), live=new Map();
let serial=0;
function slot(id, props, region) {
  const key=String(++serial);
  pending.set(key,{id,props});
  return `<div class="xg-mount" data-component="${C.esc(id)}" data-region="${C.esc(region)}" data-slot="${key}"></div>`;
}
function commit(){
  for (const [host,instance] of live) if(!host.isConnected){
    instance.destroy();live.delete(host);
  }
  for(const [key,{id,props}] of pending){
    const host=document.querySelector('[data-slot="'+key+'"]');
    pending.delete(key);
    if(!host)continue;
    const instance=mount(id,host,{showTitle:false,...props});
    fit(instance);
    live.set(host,instance);
  }
}
function fit(instance){
  const button=instance.root.querySelector(".lib-opportunity");
  if(!button)return;
  const title=button.querySelector("strong");
  Object.assign(title.style,{whiteSpace:"normal",overflowWrap:"anywhere"});
  // Use the same CRM identifier, glyph and currency precision in cards and lists.
  const deal=C.db.deals.find(row=>row.id===button.dataset.lead);
  if(!deal)return;
  title.firstChild.textContent=C.money(deal.amount);
  const mark=button.querySelector(".mark");
  const logo=document.createElement("template");
  logo.innerHTML=C.logo(deal.customer,30);
  mark.replaceChildren(logo.content.querySelector("svg"));
  Object.assign(mark.style,{color:logo.content.firstChild.style.getPropertyValue("--lc"),
    background:"color-mix(in srgb,currentColor 11%,var(--surface))",padding:"4px"});
}
// Keep the current page, filters and focused settings dialog while repainting
// the isolated cards with the active light/dark scheme.
function recolor(){
  for(const instance of live.values()){
    instance.update();
    fit(instance);
  }
}
function segment(region, label, action, value, pairs){
  return renderBusiness("ui-segment",{region,label,action,value,items:pairs.map(([value,label])=>({value,label}))})
    .replace('class="segment"','class="tabs"').replaceAll('data-shop=','data-act=').replaceAll('data-value=','data-id=');
}
// The acceptance test compares these IDs with the two workspaces independently.
const transfers={
  "ui-ranking":["商品销售排行","客户签约排行"],
  "ui-donut":["渠道销售占比","按来源、行业或城市查看签约构成"],
  "card-texture":["实付总额","待收总额"],
  "ui-progress":["订单履约进度","签约目标、跟进进度、合同回款"],
  "ui-segment":["统计周期与图形","统计周期、销售管道与回款视图"],
  "ui-filters":["订单筛选","线索、客户与联系人筛选"],
  "ui-search":["搜索订单","搜索客户、商机或合同"],
  "ui-select":["渠道或订单状态","负责人、客户等级或销售阶段"],
  "ui-table":["订单明细","商机、合同台账与回款流水"],
  "ui-status":["履约状态","线索状态、商机阶段与逾期提醒"],
  "list-pagination":["订单翻页","客户队列与业务台账翻页"],
  "ui-detail":["订单详情","客户、商机、合同与跟进详情"],
  "ui-feedback":["导出提示","保存与导出提示"]
};
function list(){
  const rows=new Map();
  for (const el of document.querySelectorAll('[data-orbit-item]')){
    if(!el.getClientRects().length||el.closest('[hidden],dialog:not([open])'))continue;
    if(el.checkVisibility&&!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;
    const key=el.dataset.orbitItem;
    if(key==="ui-feedback"&&!el.textContent.trim())continue;
    rows.set(key,(rows.get(key)||0)+1);
  }
  const info=Array.from(rows,([key,n])=>{
    const item=catalog.find(c=>c.id===key);
    return `<div><span>${key==="ui-ranking"?"客户签约排行":C.esc(item.name)}${n>1?" × "+n:""}</span><code>${key}</code></div>`;
  }).join("");
  const shared=Object.keys(transfers);
  const table=shared.map(key=>`<div data-shared="${key}">
    <span>${transfers[key][0]}</span>${C.icon("arrow-right",15)}<b>${transfers[key][1]}</b></div>`).join("");
  C.modal("组件清单",`<div class="tabs xg-compare" role="group" aria-label="查看组件使用情况">
      <button aria-pressed="true" aria-controls="xg-local">当前页面</button>
      <button aria-pressed="false" aria-controls="xg-across">跨业务复用</button>
    </div><section id="xg-local">
    <p class="muted sm">${C.ui.library?"组件版":"原版"} · ${C.esc(document.querySelector("#main h1").textContent)} · 当前显示 ${rows.size} 种独立组件</p>
    <div class="xg-audit">${info}</div><p class="muted sm">${C.ui.library?"同一种组件按编号合并，× 表示使用次数。仅统计打开清单前页面显示的组件。":"原版沿用 CRM 自带控件。切到组件版可查看独立组件的编号和使用次数。"}</p></section>
    <section id="xg-across" hidden><p class="muted sm">组件版共用到 ${catalog.length} 种独立组件，其中 ${shared.length} 种也用于电商仪表盘。</p>
      <div class="xg-transfer"><div><b>SONO 电商</b><span></span><b>弦光 CRM</b></div>${table}</div>
      <p class="muted sm">另有商机进度组件，用于客户档案和销售管道。跟进时间线与签约回款双线图保留 CRM 原有交互。</p></section>`);
  const tabs=document.querySelectorAll(".xg-compare button");
  for(const tab of tabs)tab.onclick=()=>{
    for(const btn of tabs){
      btn.setAttribute("aria-pressed",String(tab===btn));
      document.getElementById(btn.getAttribute("aria-controls")).hidden=tab!==btn;
    }
  };
}
globalThis.Kit={slot,commit,recolor,render:renderBusiness,segment,list};
const watch=new MutationObserver(()=>{if(pending.size||live.size)commit()});
watch.observe(document.getElementById("main"),{childList:true,subtree:true});
