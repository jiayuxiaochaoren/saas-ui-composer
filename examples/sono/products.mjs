// Original vector product illustrations. Reuse the same symbols in the list and drawer.
export function artwork() {
  const gradient = (id, stops, axis = 'x2="1" y2=".35"') =>
    '<linearGradient id="' +
    id +
    '" ' +
    axis +
    ">" +
    stops
      .map((c, i) => '<stop offset="' + i / (stops.length - 1) + '" stop-color="#' + c + '"/>')
      .join("") +
    "</linearGradient>";
  const base = (id, bg, art) =>
    '<symbol id="item' +
    id +
    '" viewBox="0 0 100 100"><rect width="100" height="100" fill="#' +
    bg +
    '"/><ellipse cx="52" cy="83" rx="30" ry="5" fill="#110414" opacity=".2" filter="url(#soft)"/>' +
    art +
    "</symbol>";
  return `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
    <filter id="soft" x="-50%" y="-150%" width="200%" height="400%"><feGaussianBlur stdDeviation="3"/></filter>
    ${gradient("coal", ["080808", "474745", "232321", "0a0909", "181716"])}
    ${gradient("steel", ["787a80", "e9e8e2", "8e9191", "31322f", "777777"])}
    ${gradient("ruby", ["ffb655", "ff692a", "ff5500", "a9380e"], 'x2=".1" y2="1"')}
    ${gradient("lilac", ["fcf7ff", "e3daff", "ad96ec", "6e55ac"], 'x2=".2" y2="1"')}
    ${gradient("pearl", ["f4f1e3", "fffdee", "ded9c6"])}
    ${gradient("ocean", ["93deee", "4193b9", "317490", "1b4763"], 'x2=".2" y2="1"')}
    <pattern id="mesh" patternUnits="userSpaceOnUse" width="4" height="4"><circle cx="1" cy="1" r=".8" fill="#2c0900"/><circle cx="3" cy="3" r=".8" fill="#2c0900"/></pattern>
    <g id="pad">
      <rect x="-13" y="-17" width="19" height="37" rx="9.5" fill="url(#coal)" stroke="#050506" stroke-width=".9"/>
      <ellipse cy="1" rx="10" ry="18" fill="#0a0909" stroke="#686866" stroke-width=".7"/>
      <ellipse cx="3" rx="9" ry="16" fill="url(#coal)"/><ellipse cx="6" rx="6.6" ry="12.7" fill="#171716" stroke="#393936"/>
      <path d="M-1 -22v12q0 5 6 8" stroke="#777671" stroke-width="2.5" fill="none"/>
    </g>
    ${base(
      0,
      "e0decf",
      `<g transform="rotate(-21 50 50)">
      <path d="M22 56C5 -1 93 -9 79 58" stroke="#121212" stroke-width="9" fill="none"/>
      <path d="M22 56C6 0 93 -9 79 58" stroke="url(#steel)" stroke-width="3.5" fill="none"/>
      <path d="M20 39C24 10 68 4 78 33" stroke="url(#coal)" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M21 34Q27 15 47 14" fill="none" stroke="#686868" stroke-width=".8"/>
      <use href="#pad" transform="translate(28 65) rotate(-15) scale(-1 1)"/>
      <use href="#pad" transform="translate(71 65) rotate(19) scale(1.3 1.12)"/>
    </g>`,
    )}
    ${base(
      1,
      "ffcfaf",
      `<g transform="rotate(-13 50 50)">
      <path d="M66 29q19 -32 20 -5q0 11 -14 17" fill="none" stroke="#412410" stroke-width="4"/>
      <rect x="12" y="25" width="77" height="49" rx="13" fill="#b43108"/>
      <rect x="12" y="23" width="75" height="46" rx="12" fill="url(#ruby)"/>
      <rect x="12" y="32" width="72" height="41" rx="11" fill="url(#ruby)"/>
      <rect x="14" y="34" width="68" height="37" rx="10" fill="url(#mesh)"/>
      <rect x="39" y="48" width="18" height="9" rx="2" fill="#2a211a"/><path d="M42 52h12M44 54h8" fill="none" stroke="#fff2eb" stroke-width="1"/>
      <path d="M32 26h7m5 0h7m6 0h7" stroke="#8e2c04" stroke-width="2.6" stroke-linecap="round"/>
    </g>`,
    )}
    <g id="bud">
      <rect x="-5" y="-4" width="10" height="25" rx="5" fill="url(#lilac)" stroke="#725ba9" stroke-width=".5"/>
      <ellipse cx="-9" cy="-3" rx="7" ry="6" fill="#8064bb"/><circle cx="-4" cy="-5" r="10" fill="url(#lilac)"/>
      <circle cx="-1" cy="-5" r="6" fill="url(#lilac)" stroke="#aa92da"/><circle cy="-6" r="1.8" fill="#322c4c"/>
    </g>
    ${base(
      2,
      "d8d1f3",
      `<g transform="rotate(12 50 50)">
      <rect x="18" y="31" width="64" height="51" rx="21" fill="url(#lilac)" stroke="#9882c2"/>
      <rect x="21" y="34" width="58" height="33" rx="17" fill="#675693"/>
      <rect x="16" y="45" width="68" height="39" rx="17" fill="url(#lilac)"/>
      <path d="M17 55q34 7 66 0" stroke="#7e68b9" fill="none"/><circle cx="50" cy="65" r="1.5" fill="#fffbd6"/>
      <use href="#bud" transform="translate(35 30) rotate(26)"/><use href="#bud" transform="translate(62 25) rotate(-23) scale(-1 1)"/>
    </g>`,
    )}
    ${base(
      3,
      "e5d4af",
      `<g transform="rotate(-12 50 50) skewX(2)">
      <rect x="9" y="20" width="78" height="66" rx="5" fill="#93785b"/>
      <rect x="9" y="16" width="78" height="65" rx="5" fill="url(#pearl)"/>
      <circle cx="41" cy="47" r="28" fill="url(#coal)" stroke="#a59984" stroke-width="1.5"/>
      <circle cx="41" cy="47" r="21" fill="none" stroke="#494842"/><circle cx="41" cy="47" r="10" fill="#e5632b"/>
      <circle cx="41" cy="47" r="2" fill="white"/>
      <circle cx="76" cy="25" r="6" fill="url(#steel)"/><path d="M76 24v25L61 63" fill="none" stroke="#282727" stroke-width="3"/>
      <path d="M64 57l-7 7" stroke="#d2d0cc" stroke-width="6"/><circle cx="77" cy="70" r="4" fill="#1d1e20"/>
    </g>`,
    )}
    ${base(
      4,
      "c1e2e6",
      `<g transform="rotate(-7 50 50)">
      <path d="M20 40L73 10" stroke="#58656c" stroke-width="2"/><circle cx="73" cy="10" r="2" fill="#40545d"/>
      <rect x="64" y="27" width="13" height="9" rx="2" fill="url(#steel)"/>
      <rect x="10" y="30" width="81" height="52" rx="9" fill="#163c50"/><rect x="10" y="28" width="79" height="50" rx="9" fill="url(#ocean)"/>
      <rect x="14" y="33" width="70" height="41" rx="6" fill="url(#pearl)"/><rect x="17" y="36" width="40" height="35" rx="4" fill="url(#mesh)"/>
      <circle cx="70" cy="46" r="9" fill="url(#coal)"/><circle cx="70" cy="46" r="6" fill="url(#steel)"/>
      <rect x="61" y="59" width="18" height="6" rx="1" fill="#2a3332"/><path d="M68 59v6" stroke="orange" stroke-width="2"/>
    </g>`,
    )}
  </defs></svg>`;
}
