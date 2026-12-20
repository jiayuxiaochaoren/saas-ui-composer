// The sketches share the page chrome. All geometry is local to this SVG.
function wireframe(layout, tokens) {
  const { soft: bg, line: edge, surface: paper, muted: ink, accent: blue, tint } = tokens;
  const grey = tokens["chart-neutral"],
    muted = `color-mix(in srgb, ${ink} 28%, ${paper})`,
    lilac = `color-mix(in srgb, ${blue} 48%, ${paper})`;
  const shapes = [];
  const rect = (x, y, w, h, fill = paper, r = 3, stroke = "none") =>
    shapes.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`,
    );
  const dot = (x, y, r, fill = grey) =>
    shapes.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`);
  const path = (d, stroke = edge, width = 1, fill = "none", dash = "none") =>
    shapes.push(
      `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}"/>`,
    );
  const panel = (x, y, w, h, stroke = edge) => rect(x + 0.5, y + 0.5, w - 1, h - 1, paper, 6, stroke);
  const bar = (x, y, w, color = muted, h = 4) => rect(x, y, w, h, color, h / 2);
  const row = (x, y, w) => path(`M${x} ${y + 0.5}h${w}`);
  const repeat = (count, draw) => {
    for (let i = 0; i < count; i++) draw(i);
  };
  const lengths = [43, 32, 49, 38, 45, 34];

  rect(0, 0, 440, 185, bg, 9);
  bar(13, 13, 70, ink, 7);
  rect(334.5, 9.5, 42, 15, paper, 4, edge);
  bar(343, 15, 19, grey, 3);
  path("M367 16l2 2 2-2", grey);
  rect(383, 9, 45, 16, blue, 4);
  bar(393, 15, 25, paper);

  switch (layout) {
    case "facility":
      panel(12,36,416,29);
      repeat(5,i=>{
        dot(26+i*83,50,3,i===1?blue:lilac);
        bar(33+i*83,48,24,grey);
        bar(64+i*83,47,14,ink,6);
      });
      repeat(3,i=>{
        const x=12+i*141;
        panel(x,73,134,100);
        bar(x+10,84,50,ink,5);
        bar(x+100,84,22,blue,5);
        repeat(4,j=>{
          const y=100+j*17;
          bar(x+10,y,10,grey);
          repeat(2,k=>{
            const left=x+27+k*51;
            rect(left,y-3,46,11,i===0&&j===1&&k===0?tint:bg);
            bar(left+4,y,16,grey,3);
            bar(left+26,y,6+((i+j+k)*5%10),blue,3);
          });
        });
      });
      break;
    case "trend":
      panel(12, 36, 268, 137);
      bar(26, 49, 40, grey);
      bar(26, 60, 66, ink, 9);
      bar(99, 62, 23, tint, 7);
      repeat(4, (i) => row(26, 85 + i * 24, 240));
      {
        const curve =
          "M26 140L42 130 58 133 74 119 90 123 106 112 122 108 138 121 154 112 170 93 186 99 202 95 218 78 234 84 250 70 266 74";
        path(curve + "V157H26Z", "none", 0, tint);
        path(
          "M26 146L56 148 86 131 116 137 146 122 176 128 206 115 236 119 266 98",
          grey,
          1.5,
          "none",
          "3 4",
        );
        path(curve, blue, 2.5);
      }
      path("M218 54V157", lilac, 1, "none", "2 3");
      dot(218, 78, 5, paper);
      dot(218, 78, 3, blue);
      panel(288, 36, 140, 137);
      bar(301, 49, 51, ink, 5);
      [114, 86, 69, 48, 26].forEach((w, i) => {
        const y = 66 + i * 20;
        bar(301, y, lengths[i], grey);
        bar(400, y, 15, grey);
        bar(301, y + 8, 114, bg);
        bar(301, y + 8, w, i === 0 ? blue : lilac);
      });
      break;
    case "ranking":
      panel(12, 36, 416, 137);
      repeat(5, (i) => path(`M${102.5 + 68 * i} 48v113`, edge, 1, "none", i ? "2 3" : "none"));
      [258, 224, 183, 130, 93, 49].forEach((w, i) => {
        const y = 50 + 20 * i;
        dot(30, y + 5, 4, i === 0 ? blue : muted);
        bar(43, y + 3, lengths[i], i === 0 ? ink : grey);
        rect(103, y, w, 10, i === 0 ? blue : lilac, 2);
        bar(111 + w, y + 3, 18, ink);
      });
      break;
    case "queue":
    case "conversation": {
      const chat = layout === "conversation";
      const left = chat ? 134 : 164;
      const x = left + 32;
      panel(12, 36, left, 137);
      repeat(4, (i) => {
        const y = 40 + 32 * i;
        if (i === 1) rect(17, y, left - 10, 32, tint, 4);
        dot(30, y + 16, chat ? 7 : 3, i === 1 ? blue : muted);
        bar(43, y + 9, lengths[i], i === 1 ? blue : ink);
        bar(43, y + 19, lengths[i] + 17, i === 1 ? lilac : muted, 3);
        bar(left - 12, y + 10, 12, grey, 3);
      });
      panel(x - 12, 36, 416 - left - 8, 137);
      bar(x, 49, 71, ink, 6);
      bar(390, 48, 25, tint, 8);
      row(x, 65, 415 - x);
      if (chat) {
        dot(x + 6, 88, 6, muted);
        rect(x + 17, 76, 129, 25, bg, 6);
        bar(x + 27, 82, 102, grey);
        bar(x + 27, 90, 65);
        rect(302, 108, 113, 20, blue, 6);
        bar(314, 116, 89, paper);
        rect(x, 139, 415 - x, 22, paper, 5, edge);
        bar(x + 10, 148, 42);
        dot(404, 150, 6, blue);
        path("M402 150h4m-2-2 2 2-2 2", paper);
      } else {
        repeat(3, (i) => {
          bar(x, 79 + i * 16, lengths[i], grey);
          bar(x + 73, 79 + i * 16, lengths[3 - i] + 36, ink);
        });
        row(x, 130, 415 - x);
        bar(x, 147, 49);
        rect(359, 141, 56, 16, blue, 4);
        bar(372, 147, 30, paper);
      }
      break;
    }
    case "board":
      [2, 2, 1, 1].forEach((count, i) => {
        const x = 12 + 106 * i;
        dot(x + 6, 44, 3, i === 1 ? blue : grey);
        bar(x + 16, 42, lengths[i], ink);
        path(`M${x + 86} 44h6m-3-3v6`, grey, 1.5);
        repeat(count, (j) => {
          const y = 57 + 62 * j;
          const active = i === 1 && !j;
          panel(x, y, 98, 54, active ? blue : edge);
          bar(x + 10, y + 10, 71 - i * 6 + j * 3, ink);
          bar(x + 10, y + 19, lengths[i + j]);
          bar(x + 10, y + 35, 30, active ? tint : edge, 8);
          dot(x + 82, y + 39, 6, active ? blue : grey);
        });
      });
      break;
    case "calendar":
      panel(12, 36, 416, 137);
      repeat(7, (i) => {
        const x = 49 + 54 * i;
        if (i === 2) rect(x, 37, 54, 135, tint, 0);
        path(`M${x + 0.5} 37V172`);
        bar(x + 17, 46, 20, i === 2 ? blue : grey);
      });
      repeat(4, (i) => {
        row(13, 60 + 28 * i, 414);
        bar(22, 71 + 28 * i, 16);
      });
      [
        [0, 0, 1],
        [1, 1, 2],
        [2, 0, 2],
        [2, 3, 1],
        [3, 1, 1],
        [4, 2, 2],
        [5, 0, 1],
        [6, 2, 1],
      ].forEach(([day, start, span]) => {
        const x = 53 + 54 * day,
          y = 64 + start * 28;
        const selected = day === 2 && !start;
        rect(x, y, 47, span * 28 - 7, selected ? blue : tint);
        bar(x + 6, y + 6, 29, selected ? paper : blue, 3);
        bar(x + 6, y + 12, 20, lilac, 3);
      });
      break;
    case "timeline":
      panel(12, 36, 416, 137);
      repeat(6, (i) => {
        path(`M${127.5 + i * 50} 37V172`);
        bar(142 + i * 50, 45, 21, grey);
      });
      [0, 35, 107, 126, 204].forEach((offset, i) => {
        const y = 58 + i * 23;
        row(13, y, 414);
        dot(30, y + 11, 4, muted);
        bar(43, y + 9, lengths[i], ink);
        bar(137 + offset, y + 6, [68, 82, 95, 60, 74][i], i === 2 ? blue : lilac, 11);
      });
      path("M264 58V172", blue, 1.5, "none", "3 3");
      dot(264, 58, 3, blue);
      break;
    case "map":
      panel(12, 36, 264, 137);
      rect(15, 39, 258, 131, bg, 4);
      path("M86 43L94 76 65 86 47 56Z M203 126L238 110 249 135 215 149Z", "none", 0, edge);
      path("M178 46C174 92 106 76 107 135Q108 153 75 163", tint, 13);
      path(
        "M15 89L99 69 128 87 226 53 273 77M43 39L85 121 114 170M200 39L238 99 273 118M15 138L213 106 260 85M144 39L140 106 187 170M60 170L79 126M178 170L273 124",
        paper,
        5,
      );
      [
        [71, 79],
        [143, 128],
        [214, 73],
        [231, 123],
      ].forEach(([x, y]) => {
        dot(x, y, 6, paper);
        dot(x, y, 4, lilac);
      });
      dot(157, 98, 16, tint);
      path("M157 107Q147 96 147 90a10 10 0 1 1 20 0Q167 96 157 107Z", paper, 2, blue);
      dot(157, 90, 3, paper);
      panel(23, 125, 20, 37);
      path("M29 135h8m-4-4v8M29 152h8", ink, 1.5);
      panel(284, 36, 144, 137);
      repeat(3, (i) => {
        const y = 42 + i * 42;
        if (!i) rect(290, y, 132, 40, tint, 5);
        rect(297, y + 7, 28, 26, !i ? lilac : edge);
        bar(334, y + 10, lengths[i] + 6, !i ? blue : ink);
        bar(334, y + 23, 65, !i ? lilac : muted);
      });
      break;
    case "gallery":
      repeat(8, (i) => {
        const x = 12 + (i % 4) * 106,
          y = i < 4 ? 36 : 108;
        const vivid = i === 1 || i === 6;
        panel(x, y, 98, 65, i === 1 ? blue : edge);
        rect(x + 5, y + 5, 88, 39, vivid ? tint : bg);
        dot(x + 20 + ((i * 29) % 55), y + 15, 5, vivid ? lilac : muted);
        path(
          `M${x + 8} ${y + 40}l${20 + i} -${10 + i} ${18 - i} 8 20 -16 24 ${18 + i}Z`,
          "none",
          0,
          vivid ? lilac : edge,
        );
        bar(x + 8, y + 52, lengths[i % 6], ink);
        dot(x + 86, y + 54, 2, grey);
      });
      break;
    case "form":
      panel(12, 36, 416, 137);
      path("M125.5 37V172");
      repeat(4, (i) => {
        const y = 49 + i * 24;
        if (!i) rect(22, y, 93, 20, tint, 4);
        dot(34, y + 10, 4, !i ? blue : muted);
        bar(47, y + 8, lengths[i], !i ? blue : grey);
      });
      [0, 1, 2].forEach((i) => {
        const x = i === 2 ? 284 : 146,
          y = i ? 92 : 50;
        bar(x, y, lengths[i], ink);
        rect(x + 0.5, y + 10.5, i ? 122 : 260, 20, paper, 4, i ? edge : lilac);
        bar(x + 9, y + 19, lengths[i] + 20);
      });
      row(146, 134, 261);
      bar(302, 149, 29, grey);
      rect(346, 142, 61, 18, blue, 4);
      bar(361, 149, 31, paper);
      break;
    case "monitor":
      repeat(3, (i) => {
        const x = 12 + i * 141;
        panel(x, 36, 134, 46);
        bar(x + 11, 47, 34, grey);
        bar(x + 11, 60, 38, ink, 9);
        const line = [
          "l12-4 10 4 12-8 10 4 12-7",
          "l12-2 9 1 9-17 8 20 9-4 9 1",
          "l10-7 13 4 10-3 8 4 15-5",
        ][i];
        path(`M${x + 65} 64${line}`, i === 1 ? blue : lilac, 2);
      });
      panel(12, 90, 416, 83);
      repeat(4, (i) => {
        const y = 100 + i * 18;
        dot(28, y + 4, 3, i === 1 ? blue : grey);
        bar(40, y + 2, lengths[i], ink);
        repeat(44, (j) => rect(111 + j * 6, y, 4, 9, i === 1 && j > 32 && j < 37 ? blue : tint, 1));
        bar(388, y + 2, 25, grey);
      });
      break;
    case "table":
    default:
      panel(12, 36, 416, 137);
      [46, 170, 255, 330].forEach((x) => bar(x, 45, 32, grey));
      repeat(6, (i) => {
        const y = 57 + i * 19;
        if (i === 1) rect(13, y, 414, 19, tint, 0);
        row(13, y, 414);
        rect(25, y + 6, 7, 7, i === 1 ? blue : paper, 2, i === 1 ? blue : muted);
        dot(51, y + 10, 5, i === 1 ? lilac : edge);
        bar(64, y + 8, lengths[i] + 13, ink);
        bar(170, y + 8, lengths[5 - i], grey);
        bar(255, y + 5, 39, i === 1 ? lilac : edge, 10);
        bar(330, y + 8, 31, grey);
        repeat(3, (j) => dot(399 + j * 4, y + 10, 1.2, grey));
      });
  }
  return `<svg viewBox="0 0 440 185" width="100%" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">${shapes.join("")}</svg>`;
}
