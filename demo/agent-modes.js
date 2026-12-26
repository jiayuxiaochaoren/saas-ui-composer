// The lab shares the workspace's selected run, inspection, permissions and receipts.
// Replace just the execution visual, leaving draft inputs, scroll and dialogs alone.
const prismModeLab=query.get("modeLab")==="1";
function prismLabMode(){
  const mode=document.documentElement.dataset.designMode;
  return ["classic","modern","brand","explore"].includes(mode)?mode:"modern";
}
function replaceModeLens(){
  const old=$(".prism-lab");
  if(!old)return;
  const focused=old.contains(document.activeElement)?document.activeElement:null;
  old.outerHTML=modeLens(current());
  if(focused){
    const next=$$(".prism-lab button").find(b=>b.dataset.step===focused.dataset.step&&b.dataset.act===focused.dataset.act);
    next?.focus({preventScroll:true});
  }
}
if(prismModeLab)window.addEventListener("orbit-design-mode",()=>{
  if($(".prism-lab")?.dataset.mode!==prismLabMode())replaceModeLens();
});

// The same material palette is derived from each step's status and theme.
// No bitmap layers, platform pedestals or disconnected animation.
function cutGlass(kind,i){
  const id="crystal-"+i;
  const paint=token=>`url(#${id}-${token})`;
  const rgb=token=>`var(--${token})`;
  const gradient=(token,colors,dir='x2="1" y2="0"')=>`<linearGradient id="${id}-${token}" ${dir}>${colors.split(' ').map((key,i,ls)=>`<stop offset="${i/(ls.length-1)}" stop-color="${rgb(key)}"/>`).join("")}</linearGradient>`;
  const gloss="var(--polish)";
  const defs=`<defs>
    ${gradient('edge','wash mist wash wash glow edge')}
    ${gradient('top','mist polish mist wash','x2=".82" y2="1"')}
    ${gradient('spine','glow crystal facet core crystal glow')}
    ${gradient('light','polish mist wash glow crystal','x2=".65" y2=".96"')}
    ${gradient('dark','wash crystal facet','x2=".3" y2="1"')}
    ${gradient('front','mist wash glow wash','x2=".87" y2=".76"')}
    <radialGradient id="${id}-orb" cx=".21" cy=".23" r=".89">
      <stop stop-color="${gloss}"/><stop offset=".34" stop-color="var(--mist)"/><stop offset=".79" stop-color="var(--wash)"/><stop offset=".98" stop-color="var(--edge)"/><stop offset="1" stop-color="var(--mist)"/>
    </radialGradient>
    <radialGradient id="${id}-shadow"><stop stop-color="var(--facet)" stop-opacity=".4"/><stop offset="1" stop-color="var(--facet)" stop-opacity="0"/></radialGradient>
  </defs>`;
  function object(){
    if(kind==="source")return [73,51,29].map((y,j)=>`<g transform="translate(60 ${y})">
      ${j===0?"":`<path d="M-24 9H24V22A24 9 0 0 1-24 22Z" fill="${paint('spine')}"/>`}
      <path d="M-31 0H31V11A31 11 0 0 1-31 11Z" fill="${paint('edge')}" stroke="var(--edge)" stroke-width=".45"/>
      <ellipse rx="31" ry="11" fill="${paint('top')}" stroke="${gloss}"/>
      <ellipse rx="29" ry="9.5" fill="none" stroke="var(--edge)" opacity=".52" stroke-width=".5"/>
      <path d="M-28 15Q-7 27 23 18" stroke="${gloss}" stroke-width=".7" fill="none"/>
      <path d="M16 14l5-1v3l-5 1z" fill="var(--facet)" opacity=".44"/>
      ${j!==2?"":`<ellipse rx="14" ry="5.1" fill="${paint('dark')}" stroke="${gloss}"/><ellipse cy="1.3" rx="12.5" ry="3.7" fill="${paint('front')}" stroke="var(--mist)"/>`}
    </g>`).join("");
    if(kind==="search")return `<g transform="translate(60 57)">
      <g transform="rotate(-16)">
        <circle r="36" fill="${paint('orb')}" stroke="var(--edge)" stroke-width=".7"/>
        <g stroke="${gloss}" stroke-width=".85" fill="none">
          <circle r="35.4"/><ellipse rx="17" ry="35.5"/><ellipse rx="30" ry="35.5"/><path d="M0-36V36M-36 0Q0 16 36 0M-32-17Q0 -3 32-17M-31 18Q0 32 31 18"/>
        </g>
      </g>
      <path d="M-36 1C-63 29 -37 34 10 16S65 -29 32-15" fill="none" stroke="${paint('spine')}" stroke-width="3"/>
      <path d="M-36 0C-63 28 -37 33 10 15S65 -30 32-16" fill="none" stroke="${gloss}" stroke-width=".7"/>
      <circle cx="29" cy="7" r="4.2" fill="${paint('dark')}" stroke="${gloss}" stroke-width=".9"/><circle cx="28" cy="5.8" r="1.3" fill="${gloss}"/>
    </g>`;
    if(kind==="analyze")return [[30,83,27],[49,88,50],[70,82,66],[90,78,43]].map(([x,y,h])=>`<g transform="translate(${x} ${y})" stroke-width=".75" stroke="${gloss}">
      <path d="M-10 0v-${h}l10 5v${h}Z" fill="${paint("light")}"/><path d="M9 1v-${h}l-9 4v${h}Z" fill="${paint("dark")}"/>
      <path d="M-8-${h-2}V-1L0 3l6-2" stroke="var(--mist)" opacity=".52" fill="none"/>
      <path transform="translate(0 -${h})" d="M-10 0l9-4 10 5-9 4Z" fill="${paint("top")}"/>
    </g>`).join("");
    if(kind==="compose")return `<g>
      <rect transform="translate(48 15) skewY(13)" width="44" height="62" rx="5" fill="${paint('light')}" stroke="var(--edge)"/>
      <rect transform="translate(44 17) skewY(13)" width="45" height="62" rx="5" fill="${paint('dark')}" stroke="${gloss}"/>
      <g transform="translate(29 23) skewY(13)">
        <path d="M5 0H35L48 13V57q0 5-5 5H5q-5 0-5-5V5q0-5 5-5" fill="${paint('front')}" stroke="var(--edge)"/>
        <path d="M5 1H34L47 14V57q0 4-4 4H5q-4 0-4-4V5q0-4 4-4Z" fill="none" stroke="${gloss}"/>
        <path d="M33 0V11Q33 15 37 15H47" stroke="${gloss}" fill="${paint('dark')}"/>
        <g stroke="var(--facet)" stroke-width="1.7" stroke-linecap="round" fill="none">
          <path d="M9 40h27M9 46h27M9 52h18M9 31l9-8 8 4 10-10"/>
          <circle cx="9" cy="31" r="1"/><circle cx="18" cy="23" r="1"/><circle cx="26" cy="27" r="1"/><circle cx="36" cy="17" r="1"/>
        </g>
      </g>
    </g>`;
    return `<g stroke="${gloss}" stroke-width=".85">
      <path d="M12 47 103 17 41 63Z" fill="${paint("light")}"/>
      <path d="M41 63 103 17 54 68 39 89Z" fill="${paint("dark")}"/>
      <path d="M39 89 54 68 65 75Z" fill="var(--facet)"/>
      <path d="M54 68 103 17 78 86Z" fill="${paint("light")}"/>
      <path d="M55 68 78 86 103 17M12 47 41 63 39 89" stroke="var(--core)" fill="none"/>
    </g>`;
  }
  return `<svg class="crystal" viewBox="0 0 120 108" aria-hidden="true" stroke-linejoin="round">${defs}
    <ellipse cx="66" cy="93" rx="50" ry="12" fill="${paint('shadow')}" opacity=".6"/>
    <ellipse cx="57" cy="93" rx="${kind==="search"?19:32}" ry="${kind==="send"?4:6}" fill="${paint('shadow')}" opacity="${kind==="send"?.28:.84}"/>
    <g class="cut-object">${object()}</g></svg>`;
}

function modeLens(run){
  const mode=prismLabMode(),selected=focusStep(run),metric=state.metric,time=metric==="ms";
  const total=subtotal(run,metric);
  const reading=n=>time?duration(n):fmt(n);
  const steps=run.steps.map((s,i)=>{
    const measured=s[metric]!=null||s.previous?.[metric]!=null;
    const value=measured?(s[metric]||0)+(s.previous?.[metric]||0):null;
    const share=total&&measured?100*value/total:0;
    const amount=measured?reading(value):"未记录";
    const shown=s.status==="done"?amount:label(s.status);
    const index=String(i+1).padStart(2,"0");
    const attrs=`type="button" class="pm-step pm-${s.status}" data-act="step" data-step="${esc(s.id)}" aria-pressed="${s===selected}" aria-label="${esc(s.name)}，${label(s.status)}，${amount}${!time&&measured?" tokens":""}"`;
    return {s,i,value,share,amount,shown,index,attrs};
  });
  let content;
  if(mode==="explore"){
    let offset=0;
    const rows=steps.map(({s,value,index,share,shown,attrs})=>{
      const start=offset;
      offset+=share;
      const hint=value==null?"未记录":!total?"—":share.toFixed(1)+"%";
      return `<button ${attrs} style="--start:${start}%;--share:${share}%">
        <b><span class="pm-index">${index}</span>${esc(s.name)}</b>
        <span class="pm-range">${value==null?`<span class="pm-nodata">${icon(stateIcons[s.status],13)}</span>`:`<span class="pm-block"></span>`}</span>
        <span class="pm-read">${shown}</span><span class="pm-weight">${hint}</span>
      </button>`;
    }).join("");
    content=`<div class="pm-waterfall">${rows}</div>`;
  }else{
    content=`<div class="pm-sequence">${steps.map(({s,i,attrs,shown,share,value})=>{
      const symbol=mode==="brand"?cutGlass(s.kind,i):mode==="classic"?icon(stateIcons[s.status],14):icon(toolGlyph[s.kind],24);
      return `<button ${attrs}>
        <span class="pm-art"><span class="pm-object">${symbol}${mode==="modern"?`<i>${icon(stateIcons[s.status],11)}</i>`:""}</span></span>
        <b>${esc(s.name)}</b>
        <span class="pm-read">${s.status==="done"&&mode==="brand"?icon("check",13):""}${shown}</span>
        ${mode==="modern"?`<span aria-hidden="true" class="pm-share ${value==null?"pm-missing":""}" style="--share:${share}%"></span>`:""}
      </button>`;
    }).join("")}</div>`;
  }
  const headline=mode==="explore"?(time?"累计耗时":"累计用量"):"执行过程";
  const peak=steps.reduce((a,b)=>a.share>b.share?a:b);
  const note=mode==="explore"?"按调用顺序累计":mode==="modern"&&total>0?
    esc(peak.s.name)+"占"+(time?"调用耗时":"用量")+" "+peak.share.toFixed(1)+"%":"";
  return `<article class="card lens prism-lab" data-view="${state.view}" data-mode="${mode}" aria-label="${headline}">
    <header class="lens-head">
      <h2>${mode==="brand"?mark(20):""}${headline}</h2>
      ${note?`<span class="pm-note">${note}</span>`:""}
      <button type="button" class="pm-switch" data-act="metric" aria-label="切换为${time?"用量":"耗时"}" title="切换为${time?"用量":"耗时"}">${icon("arrows-down-up",14)}${time?"耗时":"Tokens"}</button>
    </header>
    ${content}
    <div class="lens-end">
      <button type="button" class="peek-btn" data-act="jump" aria-label="查看所选步骤详情"><span class="peek">${icon("cursor-click",15)}${esc(selected.name)} · ${label(selected.status)}</span>${icon("arrow-up-right",13)}</button>
      <span title="已记录的各次工具调用耗时之和">${icon("timer",15)}调用耗时 <b>${duration(subtotal(run,"ms"))}</b></span>
      <span>${icon("stack",15)}<b>${fmt(subtotal(run,"tokens"))}</b> Tokens</span>
    </div></article>`;
}
