// Three sample files belonging to the outdoor campaign. The print colours stay
// with the artwork in both themes. A detail sheet may repeat the board image.
let weftPrint = 0;
function taskCover(t) {
  if (!["SN-110", "SN-106", "SN-102"].includes(t.id)) return "";
  const id = "weft-print-" + ++weftPrint;
  const ink = key => `url(#${id}-${key})`;
  const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join("");
  const blend = (key, colours, vector='x2="0" y2="1"') =>
    `<linearGradient id="${id}-${key}" ${vector}>${colours.map((fill,i) =>
      `<stop offset="${i/(colours.length-1)}" stop-color="${fill}"/>`).join("")}</linearGradient>`;
  const summit = (x, y, scale, colour) =>
    `<path transform="translate(${x} ${y}) scale(${scale})" fill="${colour}" fill-rule="evenodd"
      d="M0 26 16 0l7 11L30 2l15 24ZM8 22h19L16 8l-2 4 6 8h-5l-3-4ZM25 15l6 7h6l-7-12Z"/>`;
  function poster() {
    // A separate ridgeline and tree line for each distance.
    const trees = (count, from, step, base, size, colour) =>
      `<g fill="${colour}">${repeat(count,i =>
        `<use href="#${id}-fir" transform="translate(${from+step*i} ${base(i)}) scale(${(size*(.54+.46*Math.cos(i*6.9+5.2)**2)).toFixed(2)})"/>`)}</g>`;
    return `<defs>
      ${blend("sky", ["#f7d8a4","#ffe9bf","#e2a878"])}
      ${blend("sun", ["#ef7837","#e3512f"])}
      <path id="${id}-fir" d="M0 0v-13l-14 3 8-9-5 1 7-8-5 2 6-8-4 2 6-11-3 1L0-55l4 15-3-1 6 11-4-2 6 8-5-2 7 8-5-1 8 9-13-3V0Z"/>
    </defs>
    <rect width="620" height="200" fill="${ink("sky")}"/>
    <circle cx="428" cy="88" r="67" fill="${ink("sun")}"/>
    <path d="M298 57h107l-31-3-17-6-24 5Zm168 13h143l-28-2-37-6-23 3-15-2Z" fill="#fff0c6" opacity=".78"/>
    <path fill="#d58a5f" d="M0 98 34 84l33 20 23-4 45 25 43-21 17 3 54-24 18 7 9-5 22 5 48-29 22 19 15-4 36 28 57-10 68 48H0Z"/>
    <path fill="#ab5540" d="M159 147 276 88l15 10 28-9 17 1 35-16 19 7 12-5 36 13 42-22 34 21 23-10 83 18v69H159Z"/>
    <path fill="#475655" d="M206 164 312 99l25 6 63-16 18 7 29-17 19-2 43-41 22 17 8 17 50 28 31-7v94Z"/>
    <path fill="#fde1a8" d="m396 90 22 4 29-17 19-2 43-41 22 17 8 17 19 13-26-6-19-19 10 21-18-26-25 34 4-13-17 12 15-26-16 20-19 2-15 13-8 1-6 5Z"/>
    <path fill="#cf7550" d="m509 34-5 16-24 35 4-13-17 12 15-26Z"/>
    <path fill="#f9b36e" d="M0 133Q220 125 441 117l25 51H0Z"/>
    <path fill="#706445" d="m0 75 44 34 38 3 28 15 40-2 51 11 123-5 28 14H0Z"/>
    <path fill="#d97733" d="M138 173q67-39 130-35t128-13l17 35Z"/>
    <path fill="#2d4b44" d="m229 166 148-51 67-15 46 15 40 8 90-46v123H229Z"/>
    ${trees(26,335,8,i=>i<13?138-2*i:113+(i-13)*2,.46,"#2d4b44")}
    <path fill="#1e3936" d="M0 119q112 4 235 43t181-2l98-21 106-46v107H0Z"/>
    ${trees(22,0,12,i=>134+1.75*i,.67,"#1e3936")}
    ${trees(16,449,12,i=>178-4*i,.61,"#1e3936")}
    <path fill="#102c2c" d="M0 178q161-34 303 5t317-49v66H0Z"/>
    ${trees(7,536,16,i=>181-4*i,1.7,"#102c2c")}
    ${trees(5,8,14,i=>189-i*2,1.35,"#102c2c")}
    ${summit(41,23,.54,"#243934")}
    <text x="75" y="35" fill="#243934" letter-spacing="3" font-size="10" font-weight="700">AUTUMN SERIES</text>
    <text x="38" y="79" fill="#243934" font-family="Georgia,serif" font-size="46" font-style="italic" font-weight="bold" letter-spacing="-2">Trail Notes</text>
    <g transform="rotate(13 560 149)" fill="none" stroke="#f9dcad">
      <circle cx="560" cy="149" r="32" stroke-width="1.6"/><circle cx="560" cy="149" r="27" stroke-dasharray="1 2"/>
      ${summit(544,135,.74,"#f9dcad")}
      <path d="M547 159h27m-21 4h15"/>
    </g>`;
  }
  function pack() {
    const strap = x => `<g transform="translate(${x} 0)">
      <path d="M0 55v56" stroke="#112826" stroke-width="8"/>
      <path d="M-2 58v48" stroke="#647364" stroke-width="1"/>
      <rect x="-7" y="77" width="14" height="16" rx="3" fill="#0e211f" stroke="#748478"/>
      <path d="M-5 81H5M-4 88h8" fill="none" stroke="#91a38f" stroke-width="1.5"/>
    </g>`;
    return `<defs>
      ${blend("sand",["#efe7d7","#f6ead6","#d6b497"],'x2=".98" y2=".4"')}
      ${blend("rock",["#c9af90","#eccfb1","#bb8967"],'x2=".8" y2="1"')}
      ${blend("pack",["#223933","#527363","#365747","#224a40","#183730"],'x2="1" y2=".4"')}
      ${blend("pocket",["#678370","#476b58","#264838"])}
      ${blend("hood",["#879981","#507561","#385849"],'x2=".48" y2="1"')}
      <pattern id="${id}-mesh" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="m0 0 5 5m0-5L0 5" stroke="#91a78c" stroke-width=".7"/>
      </pattern>
    </defs>
    <rect width="620" height="200" fill="${ink("sand")}"/>
    <path d="M470 0h150v200H316ZM104 0h92L0 144V81Z" fill="#fff4dc" opacity=".32"/>
    <path d="M507-5h37L348 202h-38Z" fill="#f4e8d2" opacity=".25"/>
    <g stroke="#b98161" stroke-width=".92" opacity=".52" fill="none">
      ${repeat(18,i=>`<path transform="translate(${i*8} ${i*3})" d="M-156 62C-13 3-3 95 0 115c5 34 44 37 85 31s60 18 74 68"/>`)}
    </g>
    <path d="M93 200 157 182l56-2 35-9 57-3 47-9 59 7 64-20 58-1 49 20 38 1v34Z" fill="${ink("rock")}"/>
    <path d="m138 200 63-12 110-4 84-12 29-1-26 12-60 3-32 14ZM477 147l-34 21 15 6-19 9-22 17h203v-29l-47-3Z" fill="#96684f" opacity=".53"/>
    <path d="m431 162 44-16 58-1 49 20-30-4-35 5-17-4-32 5 12-9Z" fill="#f3d4ac"/>
    <path d="m179 182 69-11 57-3 43-7 41 6-142 15Z" fill="#fbe2be"/>
    <path d="M238 181q9-11 52-11l124-5 13 4-37 10-56 6Z" fill="#704a36" opacity=".73"/>
    <g transform="translate(245 0) rotate(-5 90 100)" stroke-linecap="round" stroke-linejoin="round">
      <path fill="none" stroke="#1d322d" stroke-width="5" d="M79 27Q84 4 96 18l5 13"/>
      <path d="M133 40q22-8 31 16t5 61l-25 40h-12q37-59 22-85l-14-15Z" fill="#1c362c" stroke="#0d2824" stroke-width="3"/>
      <path d="m154 52q18 17 8 60l-18 28" stroke="#5c7a61" fill="none" stroke-width="3"/>
      <path d="M122 37q20 1 23 29l8 77q2 25-20 31l-76 5-27-11-9-84 13-42Z" fill="#14332c"/>
      <path d="m45 28 65 1q25 4 28 19l9 80q7 38-12 42l-84 3q-26-6-26-23l-7-76q-2-38 27-46Z" fill="${ink("pack")}" stroke="#213d31" stroke-width="2"/>
      <path d="M93 47q8 18 10 54l7 67M33 43l-2 71 3 41" fill="none" stroke="#94a28c" stroke-width="1.5"/>
      <path d="M109 41q9 62 18 117m6-114 7 60" stroke="#122c24" stroke-width="3.3" fill="none"/>
      <path d="M111 105l32-4 4 47q1 12-30 17Z" fill="#102e2a" stroke="#233932"/>
      <path d="M111 105l32-4 4 47q1 12-30 17Z" fill="${ink("mesh")}"/>
      <path d="m108 110 37-9m-39-11 38-15" stroke="#101d1c" stroke-width="6"/>
      <rect x="119" y="76" width="10" height="13" rx="2" fill="#112a1d" stroke="#96a58a"/>
      <path d="m121 81 5-1" stroke="#e2a252" stroke-width="2"/>
      <path d="M31 100q28-12 67-8l6 24 2 42q-21 16-71 7Z" fill="${ink("pocket")}" stroke="#20372e" stroke-width="2"/>
      <path d="M36 143q13 19 55 5l12 4 8 17-60 6-17-9Z" fill="#274336"/>
      <path d="M34 102q31-10 62-7m-58 13 3 33m57-38 3 38" fill="none" stroke="#b1c3a4" stroke-width="1.2" stroke-dasharray="2 3"/>
      <path d="M22 72q-7-19-2-31 4-12 25-15l55-3q25 2 31 14l7 16-33 22-48 7Q29 86 22 72Z" fill="${ink("hood")}" stroke="#1f4234" stroke-width="2"/>
      <path d="M19 48q10-16 43-16t47 3q12 10 11 27m-99 5q29 14 78 0" fill="none" stroke="#a4b39a" stroke-width="1.5"/>
      <path d="M51 44h26v17H51Z" fill="#1a382d" stroke="#9ca790"/>
      ${summit(54,46,.44,"#eee0b9")}
      ${strap(32)}${strap(92)}
      <path d="M41 112 91 136 50 153m44-45-52 30 49 10" stroke="#132c25" stroke-width="2.5" fill="none"/>
      <path d="M60 86q9-6 9 0l1 15-6 8-4-3v-8l4-10" stroke="#e98a3f" stroke-width="2.7" fill="none"/>
      <path d="M139 162q28 1 34-13l10 4-17 14-21-1m-101 6-3 8-21-3-14-6 16-3Z" fill="#18342b"/>
    </g>
    <g fill="#274238" transform="translate(11 -5)">
      ${summit(107,49,.8,"#274238")}
      <text x="106" y="100" font-family="Arial, sans-serif" font-size="26" font-weight="900" letter-spacing="1">ALPINE</text>
      <text x="108" y="119" font-size="12" letter-spacing="4" font-weight="700">LITE PACK</text>
    </g>
    <g transform="translate(513 56)" stroke="#72543e" fill="none">
      <path d="M0 18h61M30-13v62" stroke-width=".8"/>
      <circle cx="30" cy="18" r="22" stroke-dasharray="1 2"/>
      <path d="m25 15 19-11-11 19-17 9Z"/><path d="m25 15 19-11-11 19Z" fill="#975c37"/>
    </g>`;
  }
  function map() {
    const hill = (x,y,angle,count) =>
      `<g transform="translate(${x} ${y}) rotate(${angle})" fill="none">${repeat(count,i=>{
        const k=(.1+i*.093).toFixed(3);
        return `<path transform="scale(${k})" stroke="${i%4?"#819998":"#b4cbb7"}" opacity="${i%4?".65":".88"}" stroke-width="${(i%4?1:1.4)/k}"
          d="M-65-47C-13-60 23-25 53-26S95-1 61 8 46 54 13 54 6 29-47 35-99 21-76-9-96-39-65-47Z"/>`;
      })}</g>`;
    const track = "M-22 145C72 117 88 216 137 138S200 34 249 65s28 96 101 78 28-82 122-77 64 95 176 45";
    return `<rect width="620" height="200" fill="#17383a"/>
      ${hill(60,132,-50,22)}${hill(243,-1,15,20)}
      ${hill(335,191,169,20)}${hill(559,43,-43,25)}
      <g stroke="#f5ebce" opacity=".52" fill="none">
        ${repeat(6,i=>`<path transform="translate(${48+i*105} 90)" d="m0-6v12M-6 0H6"/>`)}
      </g>
      <g fill="none" stroke-linejoin="round">
        <path d="${track}" stroke="#133638" stroke-width="24"/>
        <path d="${track}" stroke="#ed703c" stroke-width="16"/>
        <path d="${track}" stroke="#ffb567" stroke-width="8"/>
        <path d="${track}" stroke="#65352b" stroke-width="2" stroke-dasharray="3 5"/>
      </g>
      ${[[137,138],[249,65],[350,143],[472,66]].map(([x,y])=>`<g transform="translate(${x} ${y}) rotate(45)">
        <rect x="-13" y="-13" width="26" height="26" rx="2" fill="#fff0c9" stroke="#163733" stroke-width="4"/>
        <circle r="5" fill="#17383a"/></g>`).join("")}
      <g transform="translate(350 148)">
        <path d="M0 0v-81" stroke="#152f30" stroke-width="10"/><path d="M0 0v-81" stroke="#fff2cd" stroke-width="4"/>
        <path d="M2-78 52-78 43-64 52-50H2Z" fill="#f9e8b8" stroke="#173637" stroke-width="3"/>
        ${summit(10,-72,.62,"#254341")}
      </g>
      <path d="M0 0h158v60H0Z" fill="#17383a"/>
      ${summit(21,19,.77,"#ffedc8")}
      <text x="65" y="36" font-size="14" letter-spacing="2" fill="#ffedc8" font-weight="700">TRAIL 01</text>
      <g transform="translate(472 157)">
        <rect width="132" height="32" rx="3" fill="#193232"/>
        ${["#87a697","#ffedc8","#ffb567","#ed703c"].map((c,i)=>`<path transform="translate(${7+30*i} 6)" d="M0 0h27v20H0Z" fill="${c}"/>`).join("")}
      </g>`;
  }
  return `<svg class="task-cover" aria-hidden="true" width="100%" viewBox="0 0 620 200" preserveAspectRatio="xMidYMid slice" font-family="Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
    ${t.id==="SN-110" ? poster() : t.id==="SN-106" ? pack() : map()}
  </svg>`;
}
