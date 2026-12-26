// Decorative layers are independent of the axes. The hull, beam and markers
// reference the very same coordinates as the current-period observations.
function sailboat(scale){
 return `<g class="vessel"><g transform="scale(${scale})">
  <path d="M-59 -3Q-36 -7 -17 -4L26 -4 -8 0 -85 0Z" fill="#fff9ea" opacity=".86"/>
  <path d="M-22 -10L5 -78 27 -10M-36 -12L5 -73V-6" fill="none" stroke="#223c47" stroke-width=".95"/>
  <path d="M6 -86L-13 -81 6 -79" fill="var(--accent)"/>
  <path d="M6 -86V-5" stroke="var(--deep)" stroke-width="1.7"/>
  <path d="M3 -76Q-25 -56 -33 -15L3 -19Z" fill="url(#sail-cloth)"/>
  <path d="M3 -76Q-10 -50 -14 -17L3 -19Z" fill="#aa351d" opacity=".45"/>
  <path d="M-30 -26L3 -31M-25 -39L3 -43M-18 -53L3 -55M-9 -66L3 -67" fill="none" stroke="#fff7e0" opacity=".55" stroke-width=".8"/>
  <path d="M9 -64Q27 -45 37 -14L9 -18Z" fill="var(--deep)"/>
  <path d="M9 -64Q21 -39 21 -16L9 -18Z" fill="#376875"/>
  <path d="M10 -54Q19 -35 19 -24L10 -25Z" fill="#fff7e1"/>
  <path d="M-34 -14L4 -18M6 -11H37" stroke="var(--deep)" stroke-width="1.5"/>
  <path d="M-18 -9L-14 -15H-3L3 -10Z" fill="var(--surface)" stroke="var(--ink)"/>
  <path d="M-36 -11Q6 -7 40 -12L24 -2Q-6 2 -29 -2Z" fill="var(--deep)"/>
  <path d="M-33 -8Q8 -5 35 -9" stroke="#fff9e3" fill="none"/>
  <path d="M-55 1h84m-66 2h49m3 0h10" stroke="#fffbea" opacity=".85" stroke-linecap="round"/>
 </g></g>`;
}
function morning(w,h){
 const s=Math.min(w/630,h/260,1.6),x=w*.29,y=h*.27;
 return `<defs>
  <linearGradient id="sail-cloth" x2="1" y2=".35"><stop stop-color="#bc311a"/><stop offset=".58" stop-color="#ff7040"/><stop offset="1" stop-color="#dd4425"/></linearGradient>
  <linearGradient id="sail-sky" x2="0" y2="1"><stop stop-color="var(--surface)"/><stop offset=".45" stop-color="#f8e6ce"/><stop offset=".75" stop-color="#dbdcca"/></linearGradient>
  <linearGradient id="sail-sun" x2="0" y2="1"><stop stop-color="#ff7545"/><stop offset="1" stop-color="#fac38b"/></linearGradient>
  <radialGradient id="sun-haze"><stop stop-color="#ffc075" stop-opacity=".55"/><stop offset="1" stop-color="#ffc075" stop-opacity="0"/></radialGradient>
  <pattern id="sail-engrave" width="4" height="5" patternUnits="userSpaceOnUse"><path d="M0 2h4" stroke="#fef7e5" opacity=".5" stroke-width="1"/></pattern>
 </defs>
 <path d="M0 0H${w}V${h}H0Z" fill="url(#sail-sky)"/>
 <g transform="translate(${x} ${y}) scale(${s})">
  <ellipse rx="122" ry="65" fill="url(#sun-haze)"/>
  <circle r="43" fill="url(#sail-sun)"/>
  <path d="M-157 -16h82m-38 4h123M-53 6H64M-87 11h66m4 0h104m-242 10H42M-35 26h108M-73 31H69M-91 35H32" stroke="#fff8e7" stroke-width="2" opacity=".76"/>
  <g fill="none" stroke="var(--deep)" stroke-width="1.45" stroke-linecap="round" transform="translate(88 -27)">
   <path d="M-17 7Q-8 3 -1 11Q5 1 15 0M30 -8q6 -3 10 1q4 -6 10 -6M43 17q10 -2 14 4q5 -8 12 -8M84 4q4 -2 8 1q4 -5 8 -6"/>
  </g>
 </g>
 <g transform="scale(${w/900} ${h/300})">
  <path d="M0 74L69 87 104 115 129 121 179 142 231 131 295 140 361 118 388 112 430 84 476 101 513 94 590 129 645 110 709 96 789 101 900 49V250H0Z" fill="#d4d4be"/>
  <path d="M0 90L40 99 86 122 152 157 290 166 315 150 404 138 451 110 530 136 604 112 673 139 757 116 900 80V250H0Z" fill="#a8c2b6"/>
  <path d="M0 89L72 113 104 146 173 161 212 196 542 177 651 155 900 78V250H0Z" fill="#81a7a4"/>
  <path d="M0 89L72 113 104 146 173 161 212 196 542 177 651 155 900 78V250H0Z" fill="url(#sail-engrave)"/>
  <path d="M0 144H900V300H0Z" fill="#dae6da"/>
  <path d="M0 144h900M68 151H314M117 155H362M266 162h124M100 171h142" fill="none" stroke="#fff7de" stroke-width="2"/>
 </g>`;
}
function lighthouse(x,y,s){
 return `<g transform="translate(${x} ${y}) scale(${s})">
  <path fill="#0d2332" d="M-94 228l12 -26 14 -9 6 -15 18 -6 4 -12 28 -7 6 -9 25 3 17 15 9 -2 36 -29 66 4v820H-94Z"/>
  <path fill="#486374" d="M-94 228l12 -26 14 -9 6 -15 18 -6 4 -12 28 -7 6 -9 -10 18 -12 5 -5 17 -20 -1 -16 17 -5 17zM20 148l17 14 10 -3 19 -16 -13 24 -16 3 -7 15z"/>
  <path fill="#79909c" d="M-18 154l-20 7 -5 11 11 -7 10 1zM-64 181l15 -5 -8 8z"/>
  <path d="M-35 172l-8 27 -18 19 9 -21zM-21 206l9 -32 22 -12 -16 16zM58 177l11 -11 -7 18 -18 21z" fill="#263f51"/>
  <path d="M-44 158l53 -11 27 10M-41 162v-12m8 10v-12m8 10v-12" stroke="#102535" stroke-width="1.1" fill="none"/>
  <path fill="#ffe7ba" d="M-13 20H13L25 151H-25Z"/>
  <path fill="#d95031" d="M-15 36Q0 42 15 36L17 63Q0 69 -17 63ZM-19 90Q0 96 19 90L22 118Q0 124 -22 118Z"/>
  <path fill="#112f44" opacity=".56" d="M3 20H13L25 151H6Z"/>
  <path fill="#142d3c" d="M-7 150V132a5 5 0 0 1 10 0V150ZM-5 77h5v9h-5zM-5 46h5v9h-5zM-5 103h5v9h-5z"/>
  <path fill="#ffcf82" d="M-4 47h3v6h-3zM-4 104h3v6h-3z"/>
  <path fill="#102434" d="M-23 10H23L13 22H-13Z"/>
  <path d="M-21 12V2H21V12M0 -14V-34M-15 2V12M-8 2V12M15 2V12M8 2V12" stroke="#0a2331" stroke-width="1.7" fill="none"/>
  <path d="M-12 -12H12V10H-12Z" fill="#ffc267" stroke="#152837" stroke-width="2"/>
  <path d="M-18 -11L0 -26 18 -11Z" fill="#fb6941"/>
  <path d="M0 -26L18 -11H5Z" fill="#a63521"/>
  <path d="M-16 -11h32M-6 -10V10M6 -10V10" fill="none" stroke="#0d2434" stroke-width="1.6"/>
  <path d="M23 157v-19h28v20z" fill="#bbc1b8"/>
  <path d="M18 138l12 -14h14l12 14z" fill="#b23c28"/>
  <path d="M29 144h4v6h-4zm10 0h4v6h-4z" fill="#ffcb82"/>
  <circle r="54" fill="url(#lamp-halo)"/><circle r="6" fill="#fff9df"/>
 </g>`;
}
function nightfall(w,h){
 const sky=Array.from({length:Math.round(w/11)},(_,i)=>{
  const x=(i*103.24%239)/239*w,y=(i*i*13.8%109)/109*h*.38;
  return `<circle cx="${x}" cy="${y}" r="${i%7?.65:1.2}" opacity="${.3+i%5*.12}"/>`;
 }).join("");
 return `<defs>
  <linearGradient id="night-sky" x2="0" y2="1"><stop stop-color="#172e40"/><stop offset=".45" stop-color="#31556b"/><stop offset=".75" stop-color="#bb8574"/></linearGradient>
  <radialGradient id="lamp-halo"><stop stop-color="#ffcb72" stop-opacity=".87"/><stop offset="1" stop-color="#ffac54" stop-opacity="0"/></radialGradient>
  <linearGradient id="lamp-beam"><stop stop-color="#ffd19b" stop-opacity=".07"/><stop offset="1" stop-color="#ffe9ac" stop-opacity=".85"/></linearGradient>
 </defs>
 <rect width="${w}" height="${h}" fill="url(#night-sky)"/>
 <g fill="#ffefd0">${sky}<path transform="translate(${w*.23} ${h*.14}) scale(${Math.min(1,w/480)})" d="M5 -18A19 19 0 1 0 19 7A17 17 0 0 1 5 -18Z"/></g>
 <g transform="scale(${w/900} ${h/300})">
  <path d="M0 83L112 140 137 133 169 153 231 166 301 162 380 144 418 153 470 130 564 152 698 156 817 88 900 102V300H0Z" fill="#2b4759"/>
  <path d="M0 116L57 122 90 161 172 182 340 184 413 175 470 157 495 168 535 152 641 165 762 134 900 106V300H0Z" fill="#183243"/>
  <path d="M0 184H900V300H0Z" fill="#436276"/>
 </g>`;
}

function drawSeascape(plot,code,current,prior,m,w,h){
 const svg=plot.querySelector("svg"),days=plot.querySelector(".voyage-days");
 const night=code==="A6.3",mini=code==="A6.2";
 const n=current.length, id="sea"+code.slice(-1);
 const high=Math.max(...current.concat(prior).map(p=>p[m]));
 const step=10**Math.floor(Math.log10((high||1)/2)), gap=Math.max(1,Math.ceil(high/(2*step))*step);
 const top=mini?8:night?h*.26:h*.35, bottom=h-26;
 const scale=Math.min(w/600,h/290,1.45);
 const lamp=[w-78*scale,h*.19];
 const left=Math.max(38,value(m,2*gap).length*6+12),right=night?Math.ceil(142*scale):mini?16:Math.max(22,38*scale);
 days.style.left=left+"px";days.style.right=right+"px";
 const dx=(w-left-right)/n, y=v=>bottom-v/(2*gap)*(bottom-top);
 const points=list=>list.map((p,i)=>[left+dx*(i+.5),y(p[m])]);
 const now=points(current),then=points(prior);
 const line=chartPath(now,"monotone"), prev=chartPath(then,"monotone");
 const area=line+`H${w}V${h}H0V${now[0][1]}Z`;
 const paper=mini?"var(--muted)":"#fffaf0",ticks=w>540?7:w>400?5:3;
 const tone=night?"#ffda92":"var(--accent)",older=night?"#b4e8eb":"#095957";
 const grid=[0,gap,2*gap].map(v=>`<path d="M${left} ${y(v)}h${dx*n}" stroke="${night?"#fffbe6":"#233947"}" stroke-opacity=".16" stroke-dasharray="2 5"/>
  <text fill="${night?paper:mini?"var(--muted)":"#1d3840"}" x="${left-5}" y="${y(v)+3}" text-anchor="end" paint-order="stroke" stroke="${night?"#273f53":mini?"var(--surface)":"#faf3e4"}" stroke-width="3" stroke-linejoin="round">${value(m,v)}</text>`).join("");
 const dates=Array.from({length:ticks},(_,k)=>{
  const i=Math.round(k*(n-1)/(ticks-1));
  return `<text text-anchor="middle" x="${now[i][0]}" y="${h-9}" fill="${paper}">${current[i].date.slice(5).replace("-","/")}</text>`;
 }).join("");
 const sea=mini?`<path d="${line}V${bottom}H${now[0][0]}Z" fill="var(--accent-wash)"/>`:`
  <defs>
   <linearGradient id="${id}" x2="0" y2="1">
    <stop stop-color="${night?"#315569":"#acd6cb"}"/>
    <stop offset=".55" stop-color="${night?"#15364b":"#57999b"}"/>
    <stop offset="1" stop-color="${night?"#0e2130":"#144455"}"/>
   </linearGradient>
   <clipPath id="${id}-surface"><path d="${area}"/></clipPath>
  </defs>
  <path d="${area}" fill="url(#${id})"/>
  <g clip-path="url(#${id}-surface)" fill="none" stroke="#ecf8ea">
   ${Array.from({length:18},(_,k)=>{
    const fraction=.93-k*.051;
    return `<path d="${area}" transform="translate(0 ${(1-fraction)*h+k*1.6}) scale(1 ${fraction})" stroke-width="${k%3?.6:1}" opacity="${.37-k*.016}"/>`;
   }).join("")}
   ${Array.from({length:Math.round(w/5)},(_,i)=>{
    const x=(i*71%137)/137*w,cy=h*(.4+(i*i*13%197)/197*.48);
    return `<path d="M${x} ${cy}h${(i*11%21)+2}" stroke-width="${i%4?.8:1.6}" opacity="${i%5?.31:.56}"/>`;
   }).join("")}
   <g stroke="${night?"#ffefbe":"#fff3cc"}" stroke-linecap="round" opacity=".58">
    ${Array.from({length:28},(_,i)=>{
     const x=w*(night?.23:.29)+Math.sin(i*8)*scale*19;
     const y=h*(.4+i*.015);
     return `<path d="M${x-8*scale} ${y}h${scale*(7+i%6*4)}" stroke-width="${i%3?.85:1.6}"/>`;
    }).join("")}
   </g>
  </g>`;
 svg.setAttribute("viewBox",`0 0 ${w} ${h}`);
 svg.innerHTML=`${mini?"":night?nightfall(w,h):morning(w,h)}
  ${sea}
  ${night?'<path class="beam" fill="url(#lamp-beam)"/>'+lighthouse(...lamp,scale):""}
  <g font-size="${w<460?10:w<850?11:12}">${grid}${dates}</g>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
   <path d="${prev}" stroke="${night?"#20344b":"#fff8e6"}" stroke-width="3.4" opacity=".8" stroke-dasharray="5 5"/>
   <path d="${prev}" stroke="${older}" stroke-width="1.6" stroke-dasharray="5 5"/>
   <path d="${line}" stroke="${night?"#f69a48":"#fff8e6"}" opacity="${night?.2:.96}" stroke-width="${night?7:5}"/>
   <path d="${line}" stroke="${tone}" stroke-width="${mini?1.9:2.45}"/>
  </g>
  ${night?now.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#fff6d9" stroke="#b96632" stroke-width=".7"/>`).join(""):""}
  <path class="soundings" stroke="${paper}" stroke-dasharray="2 3"/>
  <circle class="prior-pin" r="3.3" fill="${older}" stroke="${night?"#233947":"#fffefa"}" stroke-width="1.5"/>
  ${mini||night?"":'<path class="mooring" stroke="var(--accent)" stroke-dasharray="2 3"/>'+sailboat(scale)}
  <g class="current-pin">
   ${night?'<circle r="23" fill="url(#lamp-halo)"/>':""}
   <circle r="4.3" fill="${tone}" stroke="#fffdf7" stroke-width="2"/>
  </g>`;
 const vessel=svg.querySelector(".vessel"),beam=svg.querySelector(".beam");
 // Leave both traces readable, including spikes just beside the selected day.
 const clearance=now.map(([x])=>Math.min(...now.concat(then)
  .filter(([px])=>Math.abs(px-x)<40*scale+dx).map(([,py])=>py)));
 return i=>{
  const [x,y]=now[i], old=then[i][1];
  svg.querySelector(".current-pin").setAttribute("transform",`translate(${x} ${y})`);
  svg.querySelector(".prior-pin").setAttribute("transform",`translate(${x} ${old})`);
  svg.querySelector(".soundings").setAttribute("d",`M${x} ${Math.min(y,old)}V${bottom}`);
  if(vessel){
   const base=clearance[i]-4;
   vessel.setAttribute("transform",`translate(${x} ${base})`);
   svg.querySelector(".mooring").setAttribute("d",`M${x} ${base}V${y}`);
  }
  if(beam){
   const vx=lamp[0]-x,vy=lamp[1]-y;
   const spread=Math.min(.14,52/Math.hypot(vx,vy));
   const sx=vy*spread,sy=vx*spread;
   beam.setAttribute("d",`M${lamp.join(" ")}L${x+sx} ${y-sy}Q${x-sy*.32} ${y-sx*.32} ${x-sx} ${y+sy}Z`);
  }
 };
}
