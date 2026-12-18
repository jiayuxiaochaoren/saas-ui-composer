// The six harbor shots reuse these four self-contained vector illustrations.
"use strict";
const ink = "#082e3a", deep = "#104855", jade = "#227578", mint = "#90c9b7";
const paper = "#fff0c4", gold = "#ffb34d", red = "#ec5736", rust = "#a43929";
const path = (fill,d) => `<path fill="${fill}" d="${d}"/>`;
const pen = (s,w,d) => `<path fill="none" stroke="${s}" stroke-width="${w}" d="${d}"/>`;
const disk = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const at = (x,y,s,art) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join("");
const use = (id,x,y,s=1,a=0) => `<use href="#${id}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`;
const frame = (body,defs="") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360"><defs>
<linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#ef6548"/><stop offset="1" stop-color="#ffcc77"/></linearGradient>
<linearGradient id="sea" x2="0" y2="1"><stop stop-color="#51a69c"/><stop offset="1" stop-color="${deep}"/></linearGradient>
<pattern id="shade" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="${ink}" opacity=".32"/></pattern>
${defs}</defs>${body}</svg>`;

function coast(sun) {
  return path("url(#dawn)","M0 0H640V219H0Z") + disk(sun,130,71,paper) +
    path("#ffdb91","M0 66H94l22 6h52l-45 4H0ZM640 106h-134l30-6h32l13-5h59Z") +
    path("#d07a53","M0 120l88 10 51 20 56-11 44 15 58 5 58 27 49 4 115-44 35 6 86-31V220H0Z") +
    path("#866260","M0 148l43 1 68 15 38-6 39 16 58-4 63 21 121 7 89-20 82-24 39-3v68H0Z") +
    path(deep,"M0 186h42v-10l25-8 24 8v18h25v-9h21v12h34v-17h10v17h27v6h76v8H0ZM640 174h-42v13h-21v-13h-34v16h-24v10h-77v10h198Z") +
    pen(ink,3,"M61 178V99l47 22h-47M67 124l-6 22M583 196v-76l-38 19h38") +
    pen(deep,1,"M102 121v39m-4-39v32m452-14v30") +
    path("url(#sea)","M0 210H640V360H0Z") +
    repeat(13,i=>path(i%3===0?paper:gold,`M${sun-38+(i*27)%46} ${213+i*11}h${58+i%4*13}l-14 ${2+i%3}h-53Z`)) +
    repeat(16,i=>path(i%2===0?mint:deep,`M${(i*197)%639-45} ${221+8*i}l33-3 72 3-51 3Z`)) +
    pen(ink,3,"M139 95q11-3 18 7 4-10 14-10M178 64q15-4 23 10 6-12 23-12M116 55q8-1 12 6 4-7 12-7");
}

const trawler =
  pen(ink,3,"M165 185V4m-33 25h61m-47 19h51M40 185V93l77 30M235 183V87l77 63h38v27M235 98l-70-70")+
  pen(ink,1.5,"M40 96L1 182M165 4L53 178M165 30l107 148M40 111l125-82m70 58 64 96m26-33v30")+
  path(red,"M166 7q13-6 26 0l17-3-17 17-26-4Z")+
  path(ink,"M72 112h26V84H76ZM99 177l11-75h98l12 78Z")+
  path(gold,"M75 86h24v13H75ZM111 110h94l10 65H99Z")+
  path(paper,"M111 110h94l3 21h-99Z")+
  path(ink,"M104 97h113v10H99ZM112 115h16v15h-17Zm22 0h20v15h-20Zm26 0h20v15h-20Zm26 0h16l3 15h-19ZM118 145h19v30h-19Zm31 0h26v22h-26Z")+
  path(rust,"M8 169h75v24H8Zm212-12h38v27h-38Z")+
  path(ink,"M0 166q193 29 374-23l-39 74-306 5Z")+
  path(red,"M20 203q165 22 327-9l-12 23-306 5Z")+
  pen(paper,4,"M2 166q193 29 372-23")+
  repeat(4,i=>disk(60+i*63,186-i,13,ink)+disk(60+i*63,186-i,7,deep))+
  disk(339,167,4,paper)+path("url(#shade)","M30 183h158l-9 30H30Z");

const boat = frame(coast(415) + at(109,38,1.13,trawler) +
  path(ink,"M62 296l96-9 253 3 95-7-98 18 25 11-134-5-89 13 9-11Z")+
  path(mint,"M0 280h91l52 9-77-1ZM396 283l85-17 9 6 49-3 50 15-33-1-19-7-42 12ZM188 332l28-8 73 4Z")+
  path(ink,"M0 311l84 7 79 19-58-4 82 27H0ZM640 268l-76 13 76 10ZM640 318l-122 22-29 20h151Z"));

const fish = `<g id="fish">`+
  path(jade,"M58-6L100-31l11 19 38 3 45-21-9 30 9 30-46-20-54 8-5 14-21-14Z")+
  path(paper,"M0 0Q36-51 149-8l13 8-13 8Q48 52 0 0Z")+
  path(mint,"M0 0q36-51 149-8l13 8Q75 4 35 12Z")+
  path(deep,"M0 0Q36-51 149-8Q70-26 0 0ZM53-4l39 9-24 6Z")+
  pen(jade,2,"M35-17q18 14 1 33M80-15l-5 8m15-7-4 8m15-6-5 7M1 0l15 4")+
  disk(22,-3,6,ink)+disk(20,-5,2,paper)+"</g>";
const box = `<g id="basket">`+
  path(rust,"M0 0l65-40h167l-70 43Z")+path(ink,"M13-2l55-31h144L158-2Z")+
  use("fish",27,-14,.8,-8)+use("fish",49,-5,.77,-5)+
  path(gold,"M0 0h164l-6 79H9Z")+path(red,"M164 0l68-40-11 78-63 41Z")+
  path("url(#shade)","M164 0l68-40-11 78-63 41Z")+
  path(rust,"M0 8h164v8H0ZM48 23h65v10H48Z")+
  repeat(10,i=>path(rust,`M${16+i*14} 41h8v25h-8Z`))+
  pen(ink,4,"M0 0h164l68-40M164 0l-6 79")+"</g>";
const crates = frame(coast(352)+at(27,60,.67,trawler)+
  path(deep,"M0 207l332 13 308 84v56H0Z")+
  path(ink,"M0 222l499 117 123 21H0Z")+
  repeat(6,i=>use("basket",-48+i*97,211+i*11,.37+i*.057))+
  use("basket",-98,282,1.32)+use("basket",172,285,1.27)+use("basket",454,317,1.52),fish+box);

const catchArt = frame(path(jade,"M0 0h640v360H0Z")+
  path(deep,"M0 0h640L0 181Z")+
  pen(mint,1.5,"M0 251l640-170M0 322l640-170M0 181L640 11M113 360l527-140M380 360l260-70")+
  path(ink,"M125 128L553 6l79 237-441 112Z")+
  path(gold,"M108 120L545 0l79 237-445 112Z")+
  path(deep,"M128 135L536 19l66 203-410 107Z")+
  repeat(4,i=>use("fish",368-i*20,90+i*58,1.02,-16))+
  path(ink,"M0 9l90 37 101 134-84 38L0 117Z")+
  path(red,"M0 0h54l92 113-87 55L0 92Z")+
  path("url(#shade)","M0 21l88 128-29 19L0 92Z")+
  path("#e68b52","M79 158l55-35 33 9 50-21 8 20-38 47 52 10-13 21-81-7Z")+
  path(rust,"M640 342l-110-45-63-42-58-9-24-39 49-28 48 37 158 24Z")+
  path(red,"M640 360h-19l-121-69 43-77 97 28Z")+
  at(118,142,1.92,use("fish",0,0,1,8))+
  path("#ffb167","M129 149q-3-20 14-16l32 24 36 7q13 12-9 18l-45-1Z M405 206l41-9 23-27 11-34q-14-8-27 15l-11 8-40 14q-17 17 3 33Z")+
  pen(rust,3,"M416 198l27-10 26-25m-61 26 25-10"),fish);

const vendor = `<g id="vendor">`+
  path(ink,"M-39 124l4-57q6-26 24-27h27q25 1 28 37l8 47Z")+
  path(gold,"M-13 34v21l14 8 12-11v-18Z")+
  path("#ffaf69","M-25 1h47l-3 28q-8 19-26 15l-15-14Z")+
  path(ink,"M-27 2l3-13q10-19 28-13 29 1 27 28L8 1l-13 8-11 1v11l-5-2Z")+
  path(red,"M-29 1l5-16q29-22 53 5l1 7 12 5-77 4Z")+
  path(jade,"M-20 42l8-2 4 32h20l5-31 6 2 1 28 9 53h-62l10-56Z")+
  disk(1,18,2,ink)+disk(15,18,2,ink)+pen(rust,2,"M4 32q4 4 10-2")+"</g>";
const market = frame(coast(377)+path(ink,"M0 0h35v360H0ZM88 0h16v330H88ZM536 0h16v330h-16ZM607 0h33v360h-33Z")+
  repeat(11,i=>path(i%2?paper:red,`M${46*i+66} 0h47l${i*15-64} 62q-28 44-62 0Z`))+
  pen(ink,3,"M146 80v39m311-43v34")+disk(146,127,13,paper)+disk(457,118,13,paper)+
  path(ink,"M117 125q27-38 57 0ZM428 117q26-38 57 0Z")+
  use("vendor",207,161,.81)+use("vendor",320,123,1.13)+use("vendor",461,169,.75)+
  path(rust,"M0 240h640v120H0Z")+path(ink,"M0 297h640v63H0Z")+
  repeat(5,i=>use("basket",i*145-26,262,.83))+
  path(ink,"M0 129q66-30 94 38l-10 57q53 23 60 136H0ZM640 111q-80-30-88 56l11 59q-67 30-72 134h149Z")+
  path(jade,"M0 211q90 14 94 149H0ZM640 220q-75 18-88 140h88Z"),fish+box+vendor);

module.exports = {harbor: boat, "harbor-crates": crates, "harbor-fish": catchArt, "harbor-market": market};
