// Twelve original demo portraits, indexed by a stable record ID. No external photos.
const scenePortrait = (() => {
  const palettes = [
    ["#f9d7c3", "#2d2226", "#ffca9e", "#ce5b36"],
    ["#cadff1", "#292632", "#e9a775", "#233e6a"],
    ["#f2deb4", "#773a27", "#ffcfaa", "#efefdf"],
    ["#dedaf6", "#25252c", "#ffc797", "#695eaf"],
    ["#ceebde", "#23222e", "#b77750", "#fff9e5"],
    ["#f9dcd9", "#562d21", "#f5b68a", "#21584b"],
    ["#d8ddf7", "#282132", "#f3ad84", "#8b4b77"],
    ["#c6e1d7", "#211f21", "#ac6749", "#efa73c"],
    ["#ffd7c6", "#552820", "#f9b98b", "#233b5f"],
    ["#fbe5b6", "#202832", "#e6a478", "#2e6272"],
    ["#d6e6e9", "#a54b27", "#fed4b0", "#d65445"],
    ["#e8d2bb", "#362933", "#eabb96", "#7e5c46"],
  ];
  const styles = [
    "M24 54C20 43 15 9 49 9S80 42 75 52C73 35 64 39 55 22Q51 34 28 40L26 57Z",
    "M23 49L20 29L25 29L22 20L33 21Q50 4 73 16L69 19Q83 25 75 50L70 51L66 32Q51 38 31 33L27 50Z",
    "M23 54C8 34 24 10 50 10S85 38 76 58L72 40L63 29L63 41L54 40L50 31L49 40L29 40Z",
    "M24 52Q11 25 37 18Q43 8 63 11L62 16L74 15L71 19Q83 26 75 51L71 50L66 30Q52 37 42 34L50 27Q44 32 30 36L28 50Z",
    "M23 55C15 53 16 30 23 26Q21 17 34 17Q36 10 49 12Q62 7 65 18Q86 19 75 54L70 52L66 35Q53 36 45 30Q36 38 31 36L28 53Z",
    "M24 51Q8 18 45 14Q69 5 76 27L79 48L72 51L66 30L61 33L57 26Q43 38 30 35L28 51Z",
    "M23 62C0 38 21 8 49 9C80 6 92 34 75 63L69 54L67 37L56 30L60 39L39 36L40 27Q22 40 30 64Z",
    "M23 51L21 41C14 30 21 25 24 25Q22 18 33 19Q44 8 53 13Q66 9 70 20Q82 20 77 32Q82 39 74 53L69 38Q63 30 55 36Q50 31 43 35Q36 32 30 37L27 52Z",
    "M23 55Q10 10 50 12Q81 10 77 55L72 53L68 31Q63 23 50 21Q44 34 28 40L27 53Z",
    "M23 52L19 33Q15 8 47 13Q79 5 77 38L75 52L70 50L66 30L58 36L60 27Q51 36 33 32L28 51Z",
    "M24 57Q9 7 52 10Q80 11 78 53L71 54Q70 31 51 24Q44 33 28 36L28 53Z",
    "M23 50Q14 22 33 21C39 9 63 9 70 19Q84 21 75 54L70 49L67 29L55 36L48 30L31 38L28 50Z",
  ];
  const cache = palettes.map(([bg, hair, skin, shirt], i) => {
    const glasses = [1, 4, 6, 9, 11].includes(i),
      long = [0, 2, 6, 8, 10].includes(i);
    const ink = "#28222a";
    const drawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <path fill="${bg}" d="M0 0H100V100H0Z"/>
      <g transform="rotate(${[5, -4, -6, 5, 4, -6, 1, -2, -6, 0, 5, 3][i]} 50 50)">
      ${long ? `<path fill="${hair}" d="M50 11Q22 9 18 41L${i === 2 ? 16 : 12} ${i === 2 ? 68 : 95}Q50 83 89 ${i === 2 ? 68 : 97}L80 38Q76 11 50 11Z"/>` : ""}
      ${i === 4 || i === 8 ? `<circle cx="${i === 4 ? 47 : 71}" cy="19" r="16" fill="${hair}"/>` : ""}
      <path fill="${shirt}" d="M7 109Q12 78 42 77H58Q89 78 94 109Z"/>
      <path d="M41 63V79Q49 90 59 79V62" fill="${skin}"/>
      <path d="M41 68V77Q57 76 59 65" fill="#8d4434" opacity=".35"/>
      <path fill="${skin}" d="M26 46C20 39 16 47 21 55Q24 59 28 57C35 79 66 79 72 57C84 58 84 38 74 45L71 29L56 20L30 24Z"/>
      <path d="${styles[i]}" fill="${hair}"/>
      ${i === 0 || i === 8 || i === 10 ? `<g fill="#fff6df"><circle cx="24" cy="57" r="3"/><circle cx="76" cy="57" r="3"/></g>` : ""}
      <g fill="none" stroke="${ink}" stroke-linecap="round" stroke-width="2.3">
      <path d="M34 44Q38 42 42 44M57 44Q62 42 66 44"/>
      <path d="M39 50v2M61 50v2" stroke-width="3.6"/>
      <path d="M49 51L47 56L50 57" stroke="#934732" opacity=".7" stroke-width="1.7"/>
      ${glasses ? `<g stroke-width="2"><circle cx="38" cy="51" r="9"/><circle cx="62" cy="51" r="9"/><path d="M47 50Q50 48 53 50M29 50L25 48M71 50L75 48"/></g>` : ""}
      ${[0, 3, 4, 7, 10].includes(i) ? '<path d="M44 62Q50 71 57 62Z" fill="#fff" stroke-width="1.6"/>' : '<path d="M45 62Q50 66 55 62"/>'}
      </g>
      ${[1, 5, 8].includes(i) ? '<path d="M28 80L40 76L50 83L60 76L72 80L60 92L50 84L40 92Z" fill="#fffaf2"/>' : ""}
      </g></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(drawing).replaceAll("'", "%27");
  });
  return (index) => cache[index % cache.length];
})();
