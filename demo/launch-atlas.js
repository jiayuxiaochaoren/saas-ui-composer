// Schematic plate in longitude/latitude. The pins represent site markets, not audience locations.
const atlasLocations = new Map([
 ["加拿大",[180,67,79,48,"CA"]], ["美国",[202,112,100,148,"US"]],
 ["英国",[445,75,347,57,"GB"]], ["德国",[475,82,567,49,"DE"]], ["法国",[455,95,365,157,"FR"]],
 ["日本",[795,120,823,52,"JP"]], ["新加坡",[710,207,590,242,"SG"]], ["澳大利亚",[784,275,678,310,"AU"]]
]);
function atlasPlate(){
 const coast=`M-168 65 -166 69 -157 71 -151 71.5 -143 70 -139 69 -134 70 -129 70 -125 69 -121 70 -116 68 -112 69 -108 67 -104 69 -100 67 -94 70 -91 68 -88 69 -85 67 -88 65 -94 64 -94 60 -90 57 -85 55 -82 55 -80 51 -78 51 -79 56 -75 60 -78 62 -73 63 -69 62 -67 59 -64 61 -60 56 -56 52 -61 50 -66 49 -69 47 -64 48 -62 45 -66 44 -65 46 -69 45 -70 42 -74 40 -76 36 -80 32 -81 30 -80 26 -81 25 -83 27 -84 30 -89 30 -91 29 -94 30 -97 27 -97 23 -95 19 -92 19 -90 21 -87 21 -88 18 -86 16 -83 16 -83 12 -81 9 -79 9 -77 8 -78 7 -82 8 -85 10 -87 13 -91 14 -96 16 -99 16 -105 20 -107 23 -109 26 -112 29 -114 32 -115 31 -112 26 -110 23 -112 23 -114 26 -117 32 -120 34 -123 38 -124 42 -125 48 -123 49 -128 51 -130 55 -132 56 -137 58 -140 60 -145 60 -148 61 -151 59 -155 58 -160 56 -165 55 -161 57 -157 58 -158 60 -164 60 -166 62 -163 64 -160 64 -163 66z
 M-116 76 -111 76 -108 73 -102 74 -101 71 -106 70 -111 71 -117 71z M-102 79 -97 80 -93 79 -96 76 -99 77z M-94 74 -90 75 -86 73 -89 71z M-90 81 -80 83 -67 82 -66 79 -76 77 -82 77 -85 79z M-88 73 -79 73 -73 71 -68 69 -62 65 -65 64 -69 65 -73 64 -74 67 -79 67 -81 69 -85 69z M-59 50 -56 50 -53 47 -57 47z M-85 22 -81 23 -77 21 -74 20 -78 20 -81 22z M-74 19 -71 20 -68 18 -72 18z
 M-73 79 -64 81 -50 82 -41 82 -30 84 -20 81 -18 78 -22 76 -18 73 -23 71 -24 69 -32 67 -37 65 -42 60 -45 60 -51 64 -54 67 -51 69 -55 71 -58 75 -65 76z
 M-77 8 -74 11 -71 11 -68 12 -64 10 -61 10 -58 7 -53 5 -50 2 -49 -1 -45 -1 -42 -3 -37 -5 -35 -8 -38 -13 -39 -17 -41 -21 -44 -23 -48 -24 -49 -28 -52 -32 -54 -34 -58 -35 -57 -39 -62 -41 -65 -41 -65 -45 -68 -48 -68 -51 -65 -54 -69 -55 -74 -52 -75 -48 -73 -45 -75 -40 -73 -36 -71 -30 -70 -24 -71 -18 -76 -14 -80 -7 -81 -4 -80 -1 -79 3 -77 4z
 M-17 15 -16 20 -17 22 -14 25 -10 28 -9 32 -6 35 -2 35 4 37 10 37 11 34 10 33 14 32 19 30 22 33 25 32 29 31 32 31 34 28 36 23 39 19 42 14 43 12 48 11 51 12 49 7 46 3 42 -1 40 -5 40 -11 38 -16 35 -19 35 -23 33 -26 30 -31 25 -34 20 -35 18 -33 15 -28 12 -19 13 -16 12 -10 13 -6 9 -2 10 3 8 5 6 4 4 6 0 5 -4 5 -7 4 -10 6 -14 9z
 M-9.5 37 -9 43 -3 43 -1 46 -5 48 0 49 3 51 7 54 8 57 10 58 10 55 13 54 16 54 21 55 22 58 27 60 22 60 24 64 21 65 17 62 18 59 14 56 11 58 7 58 5 61 8 64 14 67 19 70 25 70 30 71 40 68 38 66 33 67 34 65 41 66 44 68 49 69 54 68 60 70 66 69 69 72 72 69 74 73 81 72 90 76 104 77 109 74 116 73 124 73 128 71 136 72 143 71 148 73 157 71 163 69 173 69 179 66 179 64 173 65 170 62 165 60 161 55 157 51 155 54 158 60 151 59 145 60 139 56 142 52 139 48 135 44 131 42 129 40 129 36 126 34 125 37 125 40 122 40 121 37 119 37 122 32 121 28 117 23 112 22 109 21 106 20 109 16 109 11 105 9 103 11 101 13 99 9 101 5 104 2 102 1 99 5 98 9 97 16 94 16 92 20 89 22 86 20 82 17 80 13 78 8 76 9 74 15 72 20 69 22 66 25 61 25 57 26 54 27 50 30 48 30 51 26 55 24 58 25 60 22 57 18 53 16 48 14 44 12 42 14 40 19 38 22 35 27 35 31 36 35 32 36 29 36 26 39 28 41 33 42 37 41 41 42 38 45 33 45 31 46 28 44 28 41 25 40 23 39 22 36 20 38 19 41 15 44 13 45 14 42 18 40 16 38 15 39 11 43 9 44 5 43 3 42 1 41 -1 38 -5 36z
 M-6 50 -1 50 1 52 0 54 -3 56 -2 58 -6 58 -5 55 -3 53 -5 52z M-10 52 -7 51 -6 55 -9 55z M-24 65 -21 66 -15 66 -14 64 -19 63z M8 41 10 41 9 38 8 39z M12 38 15 38 15 36z M141 54 143 53 143 47 141 49z M130 31 132 34 136 35 140 41 141 38 139 35 136 34 132 33 131 31z M140 44 144 45 146 43 142 42z M121 25 120 22 122 23z
 M95 5 100 4 106 -4 104 -6 98 0z M105 -6 112 -7 115 -8 112 -9 106 -8z M109 1 114 4 117 7 119 4 117 1 116 -3 111 -3z M119 -1 124 2 122 -3 123 -5 120 -5z M120 18 123 17 122 13 120 15z M124 9 127 8 126 5 123 7z M131 -2 134 -1 137 -3 141 -2 145 -4 147 -6 151 -9 145 -8 143 -9 138 -7 136 -4 132 -4z
 M113 -23 118 -20 121 -19 125 -14 129 -15 131 -12 137 -12 136 -15 140 -17 142 -11 145 -16 147 -19 151 -22 153 -27 151 -32 149 -37 145 -38 141 -37 138 -35 136 -33 132 -32 127 -32 123 -34 118 -35 115 -34 115 -29z M145 -40 148 -41 146 -43z M166 -46 173 -41 172 -44 169 -46z M174 -40 173 -35 178 -38z M50 -13 49 -19 46 -25 44 -24 44 -19 48 -16z`;
 const ticks=Array.from({length:48},(_,i)=>`<path transform="rotate(${7.5*i})" d="M0-44v${i%3?3:6}"/>`).join("");
 const rose=Array.from({length:8},(_,i)=>`<g transform="rotate(${i*45}) scale(${i%2?.62:1})" stroke="${i?"#24445a":"#b5361b"}"><path d="M0-38L7 0H-7z" fill="#fffdf4"/><path d="M0-38L7 0H0Z" fill="${i?"#24445a":"#de4827"}"/></g>`).join("");
 return `<defs>
  <pattern id="atlas-grid" width="75" height="75" y="-15" patternUnits="userSpaceOnUse"><path d="M75 0H0V75" fill="none" stroke="#89a3a3" stroke-width="1.25"/><path d="M37.5 0V75M0 37.5H75" fill="none" stroke="#9fb6b8" stroke-dasharray="2 5"/></pattern>
  <pattern id="atlas-etch" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#afcfbe"/><path d="M-1 1l2-2M0 2l2-2M1 3l2-2" stroke="#639e93" stroke-width=".55"/></pattern>
  <pattern id="atlas-grades" width="50" height="7" patternUnits="userSpaceOnUse"><path d="M0 0v7M10 0v3M20 0v3M30 0v3M40 0v3" stroke="#2b5057"/></pattern>
  <path id="atlas-shore" transform="matrix(2.5 0 0 -2.5 450 210)" d="${coast}"/>
 </defs>
 <g stroke-linejoin="round" stroke-linecap="round">
  <use href="#atlas-shore" fill="none" stroke="#c4ddd3" stroke-width="8"/>
  <use href="#atlas-shore" fill="none" stroke="#f4f7ef" stroke-width="7.3"/>
  <use href="#atlas-shore" fill="none" stroke="#b7d4ca" stroke-width="4.6"/>
  <use href="#atlas-shore" fill="none" stroke="#fffdf4" stroke-width="2.7"/>
  <use href="#atlas-shore" fill="url(#atlas-etch)" stroke="#4a8377" stroke-width=".62"/>
 </g>
 <rect width="900" height="360" fill="url(#atlas-grid)" opacity=".56"/>
 <path d="M0 210H900" stroke="#967456" stroke-dasharray="6 4" opacity=".48"/>
 <g stroke="#5b827d" fill="none" opacity=".5">
  <path id="atlas-wave" d="M211 234q5 4 10 0 5 4 10 0 5 4 10 0m-25 6q5 4 10 0 5 4 10 0"/>
  <use href="#atlas-wave" x="164" y="48"/><use href="#atlas-wave" x="345" y="69"/>
  <use href="#atlas-wave" x="628" y="-60"/><use href="#atlas-wave" x="130" y="-136"/>
 </g>
 <g transform="translate(107 263)" stroke-width="1">
  <path stroke="#53716f" opacity=".22" d="M-300 0H850M0-300V100M-200 200 400-400M-300-300 200 200M-250 104 750-311M-250-104 400 166M-104 250 166-400M-104-250 166 400"/>
  <g stroke="#486059" fill="none"><circle r="45"/><circle r="37"/><circle r="25" stroke-dasharray="2 3"/>${ticks}</g>${rose}
  <circle r="5" fill="#fff9e6" stroke="#22445a"/><circle r="2.5" fill="#de4827"/>
  <text y="-50" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#b5361b">N</text>
 </g>
 <rect width="900" height="7" fill="url(#atlas-grades)" opacity=".5"/><rect width="900" height="7" transform="translate(900 360) rotate(180)" fill="url(#atlas-grades)" opacity=".5"/>`;
}

function atlasPlot(d){
 const byMarket=new Map(),metric=state.metric,total=d.totals[metric];
 for(const p of d.rows){
  if(!byMarket.has(p.market))byMarket.set(p.market,{market:p.market,count:0,amount:0,observed:false,point:atlasLocations.get(p.market)});
  const entry=byMarket.get(p.market);
  entry.count++;
  entry.observed ||= p.daily.length>0;
  entry.amount+=p[metric];
 }
 const groups=[...byMarket.values()].sort((a,b)=>b.amount-a.amount);
 if(!groups.length)return empty("暂无市场数据");
 const tags=[],other=[],pins=[];
 groups.forEach(({market,count,point,amount,observed},i)=>{
  const top=i===0&&amount>0;
  const name=market||"未填写";
  const amountLabel=observed?value(metric,amount):"—";
  const share=observed&&total?` · 占 ${percent(Math.round(amount/total*1000)/10)}`:"";
  const detail=`${name} · ${count} 个站点 · ${observed?metrics[metric][0]+" "+amountLabel:"暂无观测"}${share}`;
  const body=`<span>${point?`<i>${point[4]}</i>`:""}${esc(name)}</span><b>${amountLabel}</b>`;
  const position=point?`style="--pin-x:${point[2]/9}%;--pin-y:${point[3]/3.6}%"`:"";
  const tag=act("market",body,"atlas-tag"+(top?" is-top":""),market,`${position} data-index="${i}" data-readout="${esc(detail)}" aria-label="${esc(detail)}，查看站点"`);
  if(!point){other.push(tag);return;}
  tags.push(tag);
  const [x,y,lx,ly,code]=point;
  pins.push(`<g class="atlas-pin${top?" is-top":""}" data-index="${i}" transform="translate(${x} ${y})">
   <path class="atlas-line" d="M0 0L${lx-x} ${ly-y}" stroke="currentColor" fill="none" stroke-width="1.7"/>
   <text class="atlas-code" text-anchor="middle" x="${lx-x}" y="${ly-y+6}" fill="currentColor">${code}</text>
   <circle class="atlas-ring" r="14" fill="none" stroke="currentColor" />
   <circle r="7.5" fill="currentColor" stroke="var(--surface)" stroke-width="3"/>
   ${top?`<path d="M0-5V-42" stroke="var(--ink)" stroke-width="2"/><path d="M1-42h34l-10 10 10 10H1z" fill="var(--red)" stroke="var(--surface)" stroke-width="1.3"/><path d="M6-30l10-10-2 10zM16-30l2-7 4 7zM6-29h16l-3 3H8z" fill="#fff"/>`:""}
   <circle r="11" fill="transparent"/>
  </g>`);
 });
 return `<div class="atlas">
  ${tags.length?`<div class="atlas-field"><svg class="atlas-sea" aria-hidden="true" viewBox="0 0 900 360" preserveAspectRatio="none">${atlasPlate()}${pins.join("")}</svg><div class="atlas-markets">${tags.join("")}</div></div>`:""}
  ${other.length?`<div class="atlas-other"><span>未标注位置</span>${other.join("")}</div>`:""}
  <div class="atlas-caption"><span>站点市场示意</span><strong role="status"></strong></div>
 </div>`;
}
function bindAtlas(root){
 for(const map of root.querySelectorAll(".atlas")){
  const tags=[...map.querySelectorAll(".atlas-tag")],pins=[...map.querySelectorAll(".atlas-pin")];
  const nodes=[...tags,...pins],readout=map.querySelector(".atlas-caption strong");
  const stamps=map.closest(".pane")?.querySelectorAll(".fleet .dot[data-market]")||[];
  const tagFor=node=>tags.find(tag=>node.dataset.market!==undefined
   ? tag.dataset.id===node.dataset.market : tag.dataset.index===node.dataset.index);
  const primary=tags.find(tag=>tag.dataset.index==="0");
  let hovered,focused;
  function show(){
   const active=hovered||focused,tag=active||primary;
   readout.textContent=tag.dataset.readout;
   for(const el of nodes)el.classList.toggle("is-current",el.dataset.index===tag.dataset.index);
   for(const stamp of stamps)stamp.classList.toggle("is-market",stamp.dataset.market===active?.dataset.id);
   map.classList.toggle("is-inspecting",!!active);
  }
  for(const el of [...nodes,...stamps]){
   el.addEventListener("pointerenter",()=>{hovered=tagFor(el);show()});
   el.addEventListener("pointerleave",()=>{hovered=null;show()});
   el.addEventListener("focus",()=>{hovered=null;focused=tagFor(el);show()});
   el.addEventListener("blur",()=>{focused=null;show()});
  }
  for(const pin of pins)pin.addEventListener("click",()=>tagFor(pin).click());
  show();
 }
}
