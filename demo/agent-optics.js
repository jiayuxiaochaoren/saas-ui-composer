// Each optical mark is inside a real step button. Position in the sequence is
// display-only. Selection and linked data always use the run ID and step ID.
// Orbit uses its own action namespace and icon provider for the same readings.
function createPrismOptics({esc, icon, action="data-act", repeatUnit=true}) {
  const fmt = n => n.toLocaleString("en-US");
  const duration = ms => ms==null?"未计时":(ms/1000).toFixed(2)+" s";
  const mark = (size=33) => `<svg aria-hidden="true" width="${size}" height="${size}" class="prism" viewBox="0 0 40 40">
   <path fill="var(--prism)" d="M20 1 39 34H27L14 12Z"/><path fill="var(--axis)" d="M12 15 18 25 13 34H1Z"/>
   <path fill="var(--glass-logo)" d="M20 27 24 34H16Z"/><path fill="var(--glint-logo)" d="M20 1 39 34 26 19Z"/></svg>`;
  const labels = {running:"运行中",done:"已完成",review:"待确认",unknown:"待查证",failed:"失败",rejected:"已退回",waiting:"未开始"};
  const label = s => labels[s];
  const subtotal=(r,field)=>r.steps.reduce((n,s)=>n+(s[field]||0)+(s.previous?.[field]||0),0);

  const grad = (id, name, stops, vector='x2="1" y2=".55"') =>
    `<linearGradient id="${id}-${name}" ${vector}>${stops.map((s,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${s}"/>`).join("")}</linearGradient>`;
  function defs(id) {
    return `<defs>
      ${grad(id,"top",["var(--frost)","var(--halo)","var(--glow)","var(--frost)"])}
      ${grad(id,"edge",["var(--glass)","var(--core)","var(--deep)","var(--glass)","var(--core)"],'x2="1" y2="0"')}
      ${grad(id,"light",["var(--frost)","var(--glow)","var(--glass)","var(--core)"])}
      ${grad(id,"left",["var(--glow)","var(--glass)","var(--core)"])}
      ${grad(id,"right",["var(--glass)","var(--core)","var(--deep)"],'x2=".15" y2="1"')}
      ${grad(id,"front",["var(--frost)","var(--halo)","var(--glass)"],'x2=".6" y2="1"')}
      <radialGradient id="${id}-ball" cx=".3" cy=".16" r=".87">
        <stop stop-color="var(--frost)"/><stop offset=".4" stop-color="var(--glow)"/>
        <stop offset=".84" stop-color="var(--core)"/><stop offset="1" stop-color="var(--deep)"/>
      </radialGradient>
    </defs>`;
  }
  const paint = id => part => `url(#${id}-${part})`;
  function plinth(p) {
    const rim="M22 102 Q18 100 22 98 L75 72 Q80 69.7 85 72 L138 98 Q142 100 138 102 L85 129 Q80 131.6 75 129Z";
    return `<g stroke-linejoin="round">
      <path d="${rim}" transform="translate(0 12)" fill="var(--deep)" opacity=".2" style="filter:blur(6px)"/>
      <path d="M20 100v9q0 2 3 3l52 27q5 2.5 10 0l52-27q3-1 3-3v-9" fill="${p('edge')}"/>
      <path d="${rim}" transform="translate(0 6)" stroke="var(--frost)" fill="none" opacity=".55"/>
      <path d="${rim}" stroke="var(--glass)" fill="${p('top')}"/>
      <path d="${rim}" transform="translate(4 5) scale(.95)" stroke="var(--frost)" stroke-width="1.6" fill="none"/>
      <path d="${rim}" transform="translate(15.2 19) scale(.81)" fill="${p('front')}" stroke="var(--glass)" opacity=".8"/>
      <path d="M95 127l11-5.6m3.5-1.7 3-1.6" stroke-width="2.2" stroke-linecap="round" stroke="var(--frost)"/>
      <ellipse cx="80" cy="99" rx="32" ry="12" fill="var(--deep)" opacity=".22" style="filter:blur(4px)"/>
    </g>`;
  }
  function figure(kind,p) {
    if(kind==="source") return [89,70,51].map((y,i)=>`<g transform="translate(0 ${y})">
      <path d="M48 0v11a32 14 0 0 0 64 0V0" stroke="var(--core)" stroke-width=".7" fill="${p("edge")}"/>
      <ellipse cx="80" rx="32" ry="14" fill="${p("top")}" stroke="var(--frost)" stroke-width="1.2"/>
      ${i===2?`<ellipse cx="80" rx="24" ry="10" fill="${p("front")}" stroke="var(--glass)"/><path d="M70-3Q80-6 90-3M66 1Q80-2 94 1M70 5Q80 2 90 5" fill="none" stroke="var(--core)" stroke-linecap="round" stroke-width="1.7"/>`:""}
      <path d="M55 13l4 2m3 1 3 1" stroke="var(--frost)" stroke-width="1.7" stroke-linecap="round"/>
      <circle cx="100" cy="15" r="1.8" fill="var(--frost)"/></g>`).join("");
    if(kind==="search") return `<g transform="rotate(-17 80 68)">
      <circle cx="80" cy="68" r="35" fill="${p('ball')}" stroke="var(--glass)"/>
      <g fill="none" stroke="var(--frost)" stroke-width="1.2" opacity=".88">
      <ellipse cx="80" cy="68" rx="18" ry="35"/><ellipse cx="80" cy="68" rx="30" ry="35" opacity=".65"/>
      <path d="M80 33v70M45 66Q79 81 115 66M50 50Q80 63 110 50M49 84Q80 97 111 84"/>
      <circle cx="80" cy="68" r="34"/></g></g>
      <path d="M47 67C17 98 59 101 96 81S139 36 107 49" fill="none" stroke="var(--glass)" stroke-width="4"/>
      <path d="M47 66C17 97 59 100 96 80S139 35 107 48" fill="none" stroke="var(--frost)" stroke-width="2"/>
      <circle cx="108" cy="72" r="4.8" fill="var(--deep)" stroke="var(--frost)" stroke-width="1.6"/>`;
    if(kind==="analyze") return [[52,90,30],[73,101,56],[94,90,64],[111,81,38]].map(([x,y,h])=>
      `<g transform="translate(${x} ${y})" stroke-linejoin="round" stroke="var(--frost)" stroke-width=".65">
        <path d="M-10 0v-${h}l10 5v${h}z" fill="${p('left')}"/><path d="M10 0v-${h}l-10 5v${h}z" fill="${p('right')}"/>
        <path transform="translate(0 -${h})" d="M-10 0l10-5 10 5-10 5Z" fill="${p('top')}"/>
      </g>`).join("");
    if(kind==="compose") return `<g stroke-linejoin="round">
      <g transform="translate(63 25) skewY(21)"><rect width="50" height="64" rx="5" fill="${p('right')}"/></g>
      <g transform="translate(54 30) skewY(21)"><rect width="50" height="64" rx="5" fill="${p('light')}" stroke="var(--frost)"/></g>
      <g transform="translate(46 35) skewY(21)">
        <path d="M0 4Q0 0 4 0H34L49 15V59Q49 64 44 64H4Q0 64 0 60Z" fill="${p('front')}" stroke="var(--core)"/>
        <path d="M34 0V11Q34 15 38 15H49" fill="var(--core)"/>
        <path d="M9 14h15M9 43h30M9 50h18" stroke="var(--core)" fill="none" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M9 35l9-9 8 4 12-10" stroke="var(--core)" fill="none" stroke-width="2.6"/>
      </g></g>`;
    return `<g stroke-linejoin="round">
      <path d="M33 65 125 31 72 95 59 77Z" fill="${p("top")}" stroke="var(--core)"/>
      <path d="M59 77 125 31 70 81 72 100Z" fill="var(--deep)"/>
      <path d="M72 100 70 81 89 87Z" fill="var(--core)"/>
      <path d="M70 81 125 31 101 99Z" fill="${p("left")}" stroke="var(--core)"/>
      <path d="M33 65 125 31 70 81M59 77 125 31" stroke="var(--frost)" stroke-width="1.4" fill="none"/>
      <path d="M71 82l30 17 24-68" stroke="var(--deep)" stroke-width="1.5" fill="none"/>
      <path d="M39 83l-9 6m26-2L43 97m17 0-4 3" stroke="var(--core)" fill="none" stroke-width="2.2" stroke-linecap="round"/>
    </g>`;
  }
  const attrs = (s,selected,reading=duration(s.ms)) => `type="button" class="station st-${s.status}" ${action}="step" data-step="${esc(s.id)}" aria-pressed="${selected}" aria-label="${esc(s.name)}，${label(s.status)}，${reading}"`;
  const caption = (s,i,value) => `<span class="optic-label"><b><i>${String(i+1).padStart(2,"0")}</i>${esc(s.name)}</b><small>${value}</small></span>`;
  function factory(r,selected) {
    return `<div class="machines">${r.steps.map((s,i)=>{
      const key="lens-"+i;
      const p=paint(key);
      return `<button ${attrs(s,s.id===selected)}>
        <span class="machine"><svg viewBox="0 0 160 153" aria-hidden="true">${defs(key)}
          ${plinth(p)}<g class="object">${figure(s.kind,p)}</g>
        </svg></span>${caption(s,i,s.status==="done"?icon("check",13)+" "+duration(s.ms):label(s.status))}
      </button>`;
    }).join("")}</div>`;
  }
  function spectrum(r,selected,metric) {
    const time = metric==="ms";
    const total=s=>s[metric]==null&&!s.previous ? null : (s[metric]||0)+(s.previous?.[metric]||0);
    const max=Math.max(1,...r.steps.map(total));
    const measure=s=>time?duration(total(s)):fmt(total(s));
    return `<div class="machines spectrum">${r.steps.map((s,i)=>{
      const key="bar-"+i, p=paint(key);
      const h=total(s)/max*97;
      // Identical cut faces and a common baseline keep the vertical lengths comparable.
      const strips=Array.from({length:13},(_,j)=>{
        const x=26+j*7;
        return `<g transform="translate(${x} 131)">
          <path d="M0 0h6v-${h}H0Z" fill="${p('left')}" opacity=".94"/>
          <path d="M0 -${h}l17-9h6l-17 9Z" stroke="var(--frost)" stroke-width=".6" fill="${p('top')}"/>
          <path d="M6 0l17-9v-${h}l-17 9Z" fill="${p('right')}" opacity=".85"/>
          <path d="M0 0v-${h}h6" fill="none" stroke="var(--frost)" opacity=".68"/>
        </g>`;
      }).join("");
      const peak=total(s)===max;
      const share=Math.round(total(s)/Math.max(1,subtotal(r,metric))*100);
      const reading=total(s)==null?"未记录":measure(s)+(time?"":" tokens");
      return `<button ${attrs(s,s.id===selected,reading)}>
        <span class="machine">
          <svg viewBox="0 0 160 153" aria-hidden="true">${defs(key)}
            <path d="M0 34H160M0 58.25H160M0 82.5H160M0 106.75H160M0 131H160" stroke="var(--gridline)" stroke-dasharray="2 4"/>
            ${h?`<path d="M24 131h94l20-10H44Z" fill="var(--core)" opacity=".24" style="filter:blur(4px)"/>${strips}
            ${peak?`<text x="80" y="16" font-size="13" text-anchor="middle" font-weight="600" fill="var(--accent)">占 ${share}%</text>`:""} `:
            `<path d="M32 131H128" stroke="var(--core)" stroke-width="1.5" stroke-dasharray="${total(s)==null?"4 3":"none"}"/>
            ${total(s)==null?`<g transform="translate(31 50) scale(.62)">${figure(s.kind,p)}</g>`:""}`}
          </svg>
        </span>
        ${caption(s,i,total(s)==null ? label(s.status) : repeatUnit ? reading : measure(s))}
      </button>`;
    }).join("")}</div>`;
  }
  function orbit(r,selected) {
    const n=r.steps.length;
    const xy=(a,d)=>[Math.sin(a)*d,-Math.cos(a)*d];
    const coord=(a,d)=>xy(a,d).join(" ");
    const sectors=r.steps.map((s,i)=>{
      const a=(i+.5)*Math.PI*2/n;
      const t= Math.PI/n-.035;
      const path=(ri,ro)=>`M${coord(a-t,ro)} A${ro} ${ro} 0 0 1 ${coord(a+t,ro)} L${coord(a+t,ri)} A${ri} ${ri} 0 0 0 ${coord(a-t,ri)}Z`;
      const active=s.id===selected;
      return `<g class="sector st-${s.status}" data-step="${esc(s.id)}" ${action}="step">
        <path d="${path(70,101)}" fill="${s.status==="waiting"?"var(--line)":"var(--glow)"}" opacity=".38"/>
        <path d="${path(70,73)}" fill="var(--core)"/>
        ${Array.from({length:16},(_,j)=>{
          const start=a-t+2*t*j/16, end=start+2*t/16;
          return `<path d="M${coord(start,76)}L${coord(start+.03,102)}L${coord(end,99)}L${coord(end-.02,76)}Z" fill="var(--core)" opacity="${.36+.62*j/15}"/>
            <path d="M${coord(start,76)}L${coord(start+.03,102)}L${coord(end,99)}Z" fill="var(--glass)" opacity=".58"/>`;
        }).join("")}
        ${active?`<path d="M${coord(a,68)}L${coord(a-.08,59)}L${coord(a+.08,59)}Z" fill="var(--core)"/>`:""}
        <path class="s-ring" d="${path(105,108)}" fill="var(--core)" opacity="${active?1:0}"/>
        <path d="${path(73,108)}" fill="transparent"/>
      </g>`;
    }).join("");
    const axes=[56,63,114,130].map(r=>`<circle r="${r}" stroke="var(--gridline)" fill="none"/>`).join("");
    const ticks=Array.from({length:100},(_,i)=>{
      const a=i*Math.PI/50;
      return `<path d="M${coord(a,113)}L${coord(a,i%5?116:121)}" stroke="var(--muted)" opacity=".55"/>`;
    }).join("");
    const ports=[-72,72,101,0,-101];
    return `<div class="orbit-stage">
        <svg viewBox="-300 -141 600 282" class="ring" aria-hidden="true">
          ${axes}${ticks}${sectors}
          ${r.steps.map((s,i)=>{
            const a=(i+.5)*Math.PI*2/n, [x,y]=xy(a,122);
            const side=i<2?1:-1;
            return `<g class="st-${s.status}" pointer-events="none"><path d="M${coord(a,101)} L${x} ${y} L${side*149} ${ports[i]} h${22*side}" stroke="var(--core)" stroke-opacity=".63" fill="none"/><circle cx="${side*171}" cy="${ports[i]}" r="3.6" fill="var(--core)"/></g>`;
          }).join("")}
        </svg>
        <div class="core-brand">${mark(42)}<strong>${r.steps.filter(s=>s.status==="done").length} / ${n}</strong><span>已完成</span></div>
        ${r.steps.map((s,i)=>`<button ${attrs(s,s.id===selected)} style="--y:${50+ports[i]/2.82}%" data-side="${i<2?"r":"l"}">${caption(s,i,label(s.status))}</button>`).join("")}
      </div>`;
  }
  return {optical:{A:factory,B:spectrum,C:orbit}, mark, fmt, duration, label, subtotal};
}
