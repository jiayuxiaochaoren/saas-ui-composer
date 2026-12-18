// Original 16:9 print-style covers for the public video workspace.
// Each drawing is self-contained, with a central subject safe for square crops.
"use strict";

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const color = c => c.startsWith("@") ? "url(#" + c.slice(1) + ")" : "#" + c;
const path = (c, d) => `<path fill="${color(c)}" d="${d}"/>`;
const ink = (c, w, d) => `<path fill="none" stroke="${color(c)}" stroke-linecap="round" stroke-width="${w}" d="${d}"/>`;
const rect = (c, x, y, w, h) => `<rect fill="${color(c)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const oval = (c, x, y, w, h = w) => `<ellipse fill="${color(c)}" cx="${x}" cy="${y}" rx="${w}" ry="${h}"/>`;
const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
const place = (id, transform) => `<use xlink:href="#${id}" transform="${transform}"/>`;
const fade = (id, colors, horizontal = false) =>
  `<linearGradient id="${id}" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">` +
  colors.map((c, i) => `<stop offset="${i/(colors.length - 1)}" stop-color="#${c}"/>`).join("") +
  "</linearGradient>";
const svg = (defs, ...layers) =>
  '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="800" height="450" viewBox="0 0 800 450"><defs>' +
  defs + '</defs>' + layers.join("") + '</svg>';

// Windows in the financial district reflected in the water below.
function skyline() {
  const blocks = [
    [-18,91,100],[52,41,137],[103,74,88],[179,42,172],[231,58,208],[296,48,129],
    [350,40,105],[403,46,179],[458,69,241],[539,40,147],[579,46,115],
    [632,58,186],[698,43,106],[751,62,163]
  ];
  return svg(
    fade("dusk",["171f55","4659a0","cb7796","ffbd77"]) +
    fade("water",["365985","17305b","101936"]) +
    fade("glass",["3f7fad","283563","1a234d"]) +
    '<pattern id="lit" width="23" height="29" patternUnits="userSpaceOnUse">' +
      path("73a1c6","M2 2h9v2H2zM15 8h5v2h-5zM3 14h5v2H3zM9 20h12v2H9z") +
      path("ffcd77","M16 2h4v2h-4zM1 8h5v2H1zM11 14h9v2h-9zM2 20h3v2H2z") +
      '</pattern><g id="bank">' + path("15224a","M0 0v-44h16v-9h6v-8h11v8h8v29h4v-9h19v-13h9V0z") +
      path("ffb366","M1-8h68v2H1zM18-46h17v3H18zM24-55h6v2h-6z") +
      rect("@lit",4,-26,61,14) + '</g>',
    rect("@dusk",0,0,800,284), rect("@water",0,284,800,166),
    oval("ffe6a3",552,135,51),
    path("ef9c8b","M529 167h194l-63-5-29-7-30-2-16 7zM0 144h287l-78-5-25-8-57 4-23-9-35 10z"),
    ink("ffbe99",2,"M564 145h96m-46-5h78M45 139h48m-15 14h109M326 157h68"),
    path("fff5ce",repeat(34,i=>`M${(i*139+43)%800} ${8+(i*i*27)%115}h2v2h-2z`)),
    path("80558a","M0 243l47-33 51 12 92-53 60 36 62-23 36 27 77-26 56 19 54-17 65 24 66-53 45 13 89-33v145H0z"),
    path("523e76",repeat(31,i=>`M${i*26} 258v-${48+i*29%69}h${12+i*13%17}V258z`)),
    ...blocks.map(([x,w,h],i) => group(`translate(${x} ${260-h})`,
      rect(i%3 ? "1c2959" : "@glass",0,0,w,h) +
      path(i%2 ? "a75b87" : "50739d",`M${w} 0l10 6v${h-6}h-10z`) +
      rect("@lit",4,9,w-8,h-14) + rect("e99578",0,0,w,3) +
      (i%2 ? "" : rect("212951",7,-7,w-12,7)))),
    // Slender observation tower and stepped crown.
    path("111a3e","M329 244l-16-75 8-4 4-96 4-2 3-53 4 53 4 2 3 96 8 4-12 74z"),
    path("f37d5c","M332 18h2v51h-2zM325 98h4v74h-4zM337 98h3v69h-3z"),
    oval("141c46",332,83,22,18), oval("d95575",332,80,22,12),
    path("ffe195","M310 79h44l-2 5h-40zM313 87h38l-3 3h-32z"),
    oval("ffc47b",332,15,3),
    path("111933","M462 29h9V20h6V9h4v11h8v9h8v5h-35zM479 50h4v187h-4z"),
    path("f2af70","M457 40h47v3h-47zM461 46h39v2h-39z"),
    repeat(12,i=>place("bank",`translate(${i*70-12} 274) scale(1 ${[1,0.76,1.3][i%3]})`)),
    rect("131d42",0,272,800,13),rect("eba778",0,274,800,2),
    repeat(4,i=>path(["ef9974","7a8fca","ffcd85","4866a3"][i],repeat(38,j=>{
      const x=[182,260,332,487,592,721,56][(j*2+i)%7] + (j*57+i*19)%61-30;
      return `M${x} ${287+(j*23+i*29)%128}h${7+(j*17)%42}v${1+(j+i)%3}h-${7+(j*17)%42}z`;
    }))),
    // A commuter ferry and its wake.
    path("7296bb","M55 371l309-26 122 7-142 1zM212 387l174-28-31 11z"),
    path("111932","M295 331h84v-19h57v19h75l-33 22H324z"),
    path("ee8053","M307 337h192l-7 5H315z"),rect("ffdf8e",343,322,112,7),
    rect("dec6a7",371,310,75,4),path("18254c",repeat(11,i=>`M${349+i*10} 321h3v10h-3z`)),
    ink("ffe39b",2,"M428 307v-14m-5 6h12M312 351h179m-52 6h48"),
    path("0a122b","M0 414l103-23 87 24 72 4 129 31H0zM602 450l111-44 87-19v63z"),
    ink("0b142c",6,"M0 365l197 50M0 382l198 47M28 366v38m63-17v22m57-9v19M668 418l132-56m-83 36v22m56-47v31")
  );
}

// A latte and a sprig of ripe coffee cherries against a sunlit window.
function cafe() {
  return svg(
    fade("morning",["f69956","ffcc79","ffe3a2"]) +
    fade("wood",["964637","d57443","803328"]) +
    fade("china",["607d7b","f2cf99","fff0bc","dfac70","6b625a"],true) +
    '<g id="bean">' + oval("411e24",0,0,18,10) +
      path("895035","M-17 1Q-14-12 1-8Q14-6 17 0Q-6-4-16 4Z") +
      ink("251627",3,"M-15 3C-7-4 6 4 15-3") + '</g>' +
    '<g id="leaf">' + path("124441","M0 0Q29-59 106-28Q80 11 0 0Z") +
      path("39775f","M0 0Q39-55 106-28Q56-28 0 0Z") +
      ink("99a35f",1.5,"M2 0Q41-24 98-28M44-17L55-32M34-13L60-5M70-23L84-18") + '</g>',
    rect("@morning",0,0,800,300),oval("ffedb5",574,81,62),
    path("cb7547","M0 178q95-50 173-2t146 7l62 29q110-8 153-49t109-13l90-49 67 24v190H0Z"),
    path("6a5540","M0 180l85 12 62-20 158 40 109-18 66 14 50-15 49-22 221 26v108H0Z"),
    path("284b44","M0 219q93-47 164-18t144 2q115-8 229 27t263-52v132H0Z"),
    path("152e31","M0 0h96v259H0zM247 0h15v259h-15zM663 0h19v259h-19zM718 0h82v259h-82zM0 248h800v17H0z"),
    rect("@wood",0,265,800,185),
    path("562d2d","M0 266h195L0 384zM229 266h20L52 450H19zM602 266h76L502 450H364zM713 266h87v184H590z"),
    ink("72332a",3,"M0 283h800M0 326h800M0 397h800"),
    ink("e08547",1.5,"M10 315h85m16 0h96M589 332h151M58 410h127M11 420h123M99 430h154M670 289h98"),
    // Saucer and deep shadow.
    oval("48272b",363,356,282,67), oval("937159",406,339,242,69),
    oval("e7bc82",406,331,244,68), oval("fff1bc",406,324,241,64),
    oval("a98560",404,325,212,49), oval("ffdb98",407,328,207,48),
    oval("9c6543",388,329,153,36),
    ink("8a5a42",29,"M531 214C655 144 665 287 509 292"),
    ink("ffdf9d",20,"M531 209C657 144 645 275 518 283"),
    ink("fff2cc",7,"M549 198Q623 167 621 211"),
    oval("694136",402,331,99,21),oval("c89460",402,326,98,20),
    path("@china","M240 182C252 320 321 337 402 337S547 315 560 182Z"),
    path("ad744b","M244 209q9 104 109 124q-61-31-62-105Z"),
    path("fff2c9","M304 231q37 7 93 7l-4 92q-66-5-89-99Z"),
    oval("fff1c1",400,184,160,55), oval("b57443",400,184,151,47),
    oval("693225",400,187,146,43),oval("be602b",400,190,139,38),
    oval("de9346",400,189,117,32),
    group("translate(401 186) scale(1 .42) rotate(-11)",path("fff1c7",
      "M0 71C-189 9-99-67-71-44Q-115-5-19 26Q-131-26-57-48Q-81-14-13 6Q-80-48-32-52Q0-83 32-52Q80-48 13 6Q81-14 57-48Q131-26 19 26Q115-5 71-44C99-67 189 9 0 71Z")+
      path("c77236","M1 68Q-7 27-1-32Q9 30 1 68Z")),
    '<g opacity=".72">' + path("fff4d8","M376 132C401 87 307 78 375 17C333 77 444 85 376 132ZM417 144C456 106 388 82 436 45C410 93 478 94 417 144Z") + '</g>',
    // Diagonal coffee branch.
    ink("273331",7,"M-32 13Q117 42 214 207M86 69L27 165M159 137L191 49"),
    ...[[51,51,61],[45,66,-23],[130,91,-50],[111,96,126],[125,112,83],[156,149,24],[184,173,75],[789,170,182],[764,153,137],[770,156,226]].map(([x,y,r])=>place("leaf",`translate(${x} ${y}) rotate(${r})`)),
    ...[[88,69],[107,81],[132,107],[161,122],[174,147],[197,156]].map(([x,y])=>
      oval("7c2126",x,y,14,15)+oval("e54722",x+2,y-3,11,12)+oval("ffa253",x+5,y-8,3)),
    ...[[168,375,23],[206,389,-10],[153,405,-29],[651,366,35],[683,350,9],[669,399,75],[722,364,-48]].map(([x,y,r])=>place("bean",`translate(${x} ${y}) rotate(${r})`))
  );
}

// Two artisans at the wheel. The vessel and the arched window share a centerline.
function potters() {
  return svg(
    fade("sky",["eba152","ffe5a1","fff0ba"]) +
    fade("pot",["733333","cf6034","f9994b","b34526","682e2b"],true) +
    fade("apron",["408785","143e45"]) +
    '<g id="jar">' + path("@pot","M-11 0h22l-3 10C38 24 19 38 16 48h-32c-3-10-22-24 8-38Z") +
      oval("ffb358",0,0,12,3) + ink("75322b",3,"M-20 21q20 5 40 0M-22 27q22 5 44 0") + '</g>',
    rect("291c28",0,0,800,450), rect("77362b",136,0,529,360),
    path("@sky","M188 346V218a212 212 0 1 1 424 0v128Z"),
    oval("fff5bc",422,120,68),
    path("df8550","M188 249l67-62 68 26 29-15 84 26 84-52 92 30v148H188z"),
    path("ab5132","M217 259l90-36 35 3 23-25 48 14 44-19 51 31 40-20 53 20v145H217z"),
    path("824432","M355 238h78v-41h-78ZM351 200q36-12 43-30q8 18 44 30ZM359 177q29-10 35-28q9 18 35 28ZM365 155q29-12 29-29q1 17 29 29z"),
    ink("733129",3,"M394 131v-20m-4 7h8M335 196q59 16 118 0m-102-24q43 11 86 0m-74-21q31 9 62 0"),
    ink("ffcd70",4,"M366 211v14m13-14v14m15-14v14m16-14v14m12-14v14"),
    path("713533","M187 272l78-36 101 28 97-34 94 14 59-20v124H187Z"),
    ink("f5a051",4,"M188 247V213a212 212 0 1 1 424 0v34"),
    path("471f20","M139 0h18v320h-18ZM642 0h17v310h-17zM0 223h208v13H0zM590 223h210v13H590zM0 102h204v14H0zM600 102h200v14H600z"),
    ink("b75d36",3,"M0 102h204M600 102h200M0 223h208M590 223h210"),
    ...[[17,29,1.5],[82,49,1.1],[149,44,1.2],[45,130,1.9],[122,151,1.45],[675,31,1.45],[736,44,1.15],[789,20,1.65],[696,163,1.2],[774,127,1.9]].map(([x,y,s])=>place("jar",`translate(${x} ${y}) scale(${s})`)),
    // Apprentice, facing the wheel.
    path("ed8941","M484 146q62-50 78 15l-17 53 13 33-51 5-2-28-19-12-3-13-14-7 11-15Z"),
    path("a64a2c","M488 208q26 8 48-24l13 52-46 16 3-28Z"),
    path("211c2b","M477 165q-18-33 24-46q65-23 85 37q6 31-13 65l-28-3-8-34-17-4-13-26Z"),
    path("fc9d4d","M471 156q2-40 63-42-46 6-55 42Z"),
    oval("d26937",537,183,9,12),
    ink("63302c",3,"M485 180l6 5"),
    path("164248","M500 241l37-21 18-14 27 14q72 2 96 122v73H472l11-93z"),
    path("@apron","M535 243l52-23q37 10 50 72l-33 36-79-10Z"),
    path("e89b48","M545 217l-35 82-13-2 31-73Z"),
    path("fbd28a","M580 228q-29 3-41 57l-7 27-19-6q4-80 67-78Z"),
    // Potter, grey hair and rolled sleeves.
    path("e38a4b","M217 138l66-29 40 43-3 20 12 21-17 5-7 24-21 3-14 31-62-36 25-38Z"),
    path("98422c","M218 138l63 25-6 38 25 17-33 32-64-24 27-49z"),
    path("39343a","M225 197q-34-1-35-67q1-37 46-49 41-14 78 18q23 28 8 54l-15-10-34-6-13 22-5 31-13-12Z"),
    path("e4ae74","M193 147q-18-53 42-69q80-18 94 66l-17-20q-3 17-36 18l-13-15-12 33-11 10-1-22Z"),
    path("fff1ab","M202 107q27-48 81-27l29 23-36-10 19 15-38-7 4 10-34-6-25 17Z"),
    oval("dc7740",253,173,11,13),
    path("dec290","M267 172l23 19 25 8-7 33-23-5-22-36Z"),
    ink("40272c",3,"M274 155l43 17m-19-3q9 23 21 3m-16 33l9 1"),
    path("10343c","M0 400q62-130 178-178l30-23q8 37 56 44l37 90-15 89Z"),
    path("387674","M185 210l21-16q9 37 61 46l4 19Z"),
    path("@apron","M91 342q19-134 102-112q52 20 67 86l-43 40Z"),
    path("e5bb75","M148 225l20-8q75 0 108 114l-15 10q-48-116-113-116Z"),
    rect("402029",0,375,800,75),path("a35133","M0 379h800v8H0zM86 423h621v5H86z"),
    // Wheel, reflected rim and clay.
    oval("231827",397,410,186,27),oval("c16b3c",398,395,160,29),
    oval("faba6a",398,382,163,27),oval("6e382e",398,381,148,18),
    path("@pot","M342 253h112l-21 27c-9 28 78 52 16 102q-51 12-102 0c-62-50 25-74 16-102Z"),
    oval("ffb566",398,253,57,10),oval("8b3f2d",398,253,48,6),
    ink("faad55",3,"M360 273q38 6 76 0m-70 14q32 5 64 0M326 338q35 12 60 9m-56 7q24 8 57 7"),
    // Hands, cuffs and aprons in the foreground.
    path("b04d2e","M551 290l-42 24-39-21-27-13-23 10 18 30 72 36 64-21z"),
    path("f09249","M542 282l-38 25-55-23-22-5-17 14 18 2 27 9 53 28 66-23z"),
    path("d5c087","M578 262l-48 21 22 60 52-20Z"),
    path("88402d","M213 301l103 12 36-13 33 25-14 20-65 12-99-5Z"),
    path("eb8b42","M212 303l100 10 41-18 36 27-16 9-30-13-30 17-95 1Z"),
    path("ffe39a","M181 294l55-9-3 75-61-8Z"),
    ink("7d3527",3,"M344 307l29 19m-29-7 25 13m73-39-13-5m12 9-17-4"),
    place("jar","translate(62 311) scale(2.3)"), place("jar","translate(742 288) scale(2.8)"),
    path("1b1924","M0 376l27 49h127l44 25H0zM800 349l-17 68-117 4-51 29h185z")
  );
}

module.exports = { city: skyline(), coffee: cafe(), workshop: potters() };
