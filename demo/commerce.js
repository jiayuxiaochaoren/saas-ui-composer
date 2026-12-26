// One local order ledger drives the metrics, both breakdowns, details and CSV.
(() => {
  "use strict";
  const root = document.querySelector("#scene");
  window.bindChartHint({ trigger: "[data-shop=day]", plot: ".points", tip: ".day-tip", marks: "i" });
  const options = new URLSearchParams(location.search);
  const lab = parent !== window && options.get("labFrame")==="1" ? commerceStylePreview(root) : null;
  const readOnly = options.get("access") === "read";
  const hasProducts = options.get("product") !== "off";
  const hasChannels = options.get("channel") !== "off";
  const hasPreview = hasProducts && options.get("preview") !== "off";
  root.classList.toggle("order-only", !hasProducts);
  root.classList.toggle("no-channel", !hasChannels);
  const $ = (q) => root.querySelector(q);
  const esc = Scene.escape;
  const cash = (n) =>
    "¥" +
    n.toLocaleString("zh-CN", {
      minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
      maximumFractionDigits: 2,
    });
  const count = (n) => n.toLocaleString("zh-CN");
  const pad = (n) => String(n).padStart(2, "0");
  const date = (i) => new Date(Date.UTC(2026, 10, i - 29)).toISOString().slice(0, 10);
  const short = (i) => date(i).slice(5).replace("-", "/");
  const channels = ["品牌官网", "微信小店", "抖音商城", "线下门店"];
  const colors = ["#c1e704", "#b0a1ff", "#ff995e", "#7ed6da"];
  const stages = ["待发货", "配送中", "已完成"];
  const products = [
    ["Arc 01", "头戴式降噪耳机", "石墨黑", 899],
    ["Block S", "便携蓝牙音箱", "日落橙", 559],
    ["Mono Air", "真无线耳机", "雾紫色", 499],
    ["Deck 33", "黑胶唱片机", "象牙白", 1299],
    ["Wave FM", "复古收音机", "海湾蓝", 359],
  ];

  // Original vector product illustrations. Reuse the same symbols in the list and drawer.
  function artwork() {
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
  const picture = (id) =>
    hasPreview
      ? `<svg aria-hidden="true" class="product-image" viewBox="0 0 100 100"><use href="#item${id}"/></svg>`
      : "";
  function sample() {
    let seed = 80;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const orders = [];
    const names = [
      "林一",
      "季珊珊",
      "朱敏",
      "顾时雨",
      "赵安然",
      "唐宁",
      "郑越",
      "陈昕",
      "张吉",
      "何思妍",
      "李洲",
      "肖文",
      "徐彦",
      "王新",
      "麦琳",
      "田欣",
    ];
    const volume = [
      11, 9, 15, 12, 11, 9, 10, 15, 18, 12, 13, 9, 15, 16, 13, 20, 16, 12, 15, 12, 16, 17, 14, 16,
      20, 17, 14, 17, 20, 16, 14, 17, 12, 16, 18, 21, 16, 12, 14, 23, 35, 28, 20, 14, 18, 17, 22,
      20, 15, 21, 28, 22, 26, 17, 19, 24, 30, 35, 24, 29,
    ];
    volume.forEach((n, d) => {
      for (let i = 0; i < n; i++) {
        const source = rand(),
          choice = rand();
        const channel = [0.45, 0.71, 0.89, 1].findIndex((v) => v > source);
        const product = [0.3, 0.54, 0.74, 0.845, 1].findIndex((v) => v > choice);
        const qty = rand() > 0.88 ? 2 : 1;
        const buyer = names[(Math.floor(rand() * names.length) + i) % names.length];
        const fraction = (i + rand()) / n;
        const minute = Math.floor(457 + 935 * fraction + 31 * Math.sin(fraction * Math.PI * 4));
        const time = pad(Math.floor(minute / 60)) + ":" + pad(minute % 60);
        const stage = channel === 3 ? 2 : d === 59 && i > 7 ? 0 : d > 57 ? 1 : 2;
        orders.push({
          id: "S" + (30211 + orders.length),
          d,
          time,
          ...(hasChannels ? { channel } : {}),
          ...(hasProducts ? { product, qty } : {}),
          buyer,
          amount: qty * products[product][3],
          stage,
        });
      }
    });
    return orders.reverse();
  }
  const db = sample();
  const sum = (rows, field = "amount") => rows.reduce((n, o) => n + o[field], 0);
  const metrics = (rows) => [sum(rows), rows.length, rows.length ? sum(rows) / rows.length : null];
  const titles = ["销售额", "订单数", "平均订单金额"];
  const views = ["店铺概览", "商品表现", "订单管理", "订单履约"];
  const orderPages = orbitListPages(".orders", "订单", refreshTable, [12, 24, 48]);
  const state = {
    view:
      options.get("view") === "orders"
        ? 2
        : options.get("view") === "fulfillment"
          ? 3
          : hasProducts && options.get("view") === "products"
            ? 1
            : 0,
    days: 30,
    channel: -1,
    metric: 0,
    compare: true,
    bars: false,
    sort: 0,
    compareChannels: false,
    channelMetric: 0,
    sourceCell: "",
    stage: -1,
    search: "",
    day: -1,
    product: -1,
  };
  const filtered = (offset = 0) =>
    db.filter(
      (o) =>
        o.d < 60 - offset &&
        o.d >= 60 - offset - state.days &&
        (state.channel < 0 || state.channel === o.channel),
    );
  const matches = () =>
    filtered().filter(
      (o) =>
        (state.stage < 0 || o.stage === state.stage) &&
        (state.day < 0 || o.d === state.day) &&
        (state.product < 0 || o.product === state.product) &&
        [
          o.id,
          "#" + o.id,
          o.buyer,
          hasProducts ? products[o.product].slice(0, 3).join(" ") : "",
        ].some((s) => s.toLowerCase().includes(state.search.trim().toLowerCase())),
    );
  const btn = (key, value, label, attrs = "") =>
    `<button type="button" data-shop="${key}" data-value="${value}" ${attrs}>${label}</button>`;
  const pressed = (bool) => `aria-pressed="${bool}"`;
  const name = (label) => `aria-label="${esc(label)}" title="${esc(label)}"`;
  const chooser = (id, label, all, choices) =>
    `<select id="${id}" aria-label="${label}">${[all, ...choices]
      .map(
        (text, i) =>
          `<option value="${i - 1}" ${state[id] === i - 1 ? "selected" : ""}>${text}</option>`,
      )
      .join("")}</select>`;
  const dayLabel = () => short(60 - state.days) + " – " + short(59);
  const status = (o) => `<span class="stage s${o.stage}">${stages[o.stage]}</span>`;
  const more = (label) => `${label} ${Scene.icon("arrow-up-right", 16)}`;

  root.innerHTML = `${hasPreview ? artwork() : ""}<section id="shop"></section><dialog id="receipt" aria-labelledby="receipt-title"></dialog><div class="cell-info" role="tooltip" hidden></div><div id="feedback" role="status"></div>`;

  function controls() {
    return `<div class="toolbar">
      <div>${lab && state.view ? btn("view",0,Scene.icon("caret-left",16)+"概览",'class="shop-return" aria-label="返回店铺概览"') : ""}<h1 tabindex="-1">${views[state.view]}</h1><span class="range">${Scene.icon("calendar-blank", 16)}2026 · ${dayLabel()}</span>
      ${btn("about", 0, `演示数据 ${Scene.icon("info", 16)}`, 'class="about" aria-label="演示数据与指标说明"')}</div>
      <div class="filters">
        <div class="segment" role="group" aria-label="统计周期">${[7, 14, 30].map((n) => btn("days", n, "近 " + n + " 天", pressed(state.days === n))).join("")}</div>
        ${hasChannels ? chooser("channel", "销售渠道", "全部渠道", channels) : ""}
        ${btn("export", 0, Scene.icon("download-simple", 17, "bold") + "导出订单", 'class="lime"')}
      </div>
    </div>`;
  }

  const format = (value, index) =>
    value === null ? "—" : index === 1 ? count(value) : cash(value);
  function chart(rows) {
    const { metric: m, days: n, compare, bars } = state;
    const prior = filtered(n);
    const last = metrics(prior);
    const indicators = metrics(rows)
      .map((x, i) => {
        const pct = last[i] ? (x / last[i] - 1) * 100 : 0;
        const change =
          pct < 0 ? Scene.icon("trend-down", 15, "bold") : Scene.icon("trend-up", 15, "bold");
        return btn(
          "metric",
          i,
          `<span>${i === 0 ? "日均销售额" : titles[i]}${compare ? `<em class="${pct < 0 ? "neg" : "pos"}">${change}${Math.abs(pct).toFixed(1)}%</em>` : ""}</span>
        <strong>${format(i === 0 ? x / n : x, i)}</strong>`,
          pressed(m === i),
        );
      })
      .join("");
    const data = (group, start) =>
      Array.from({ length: n }, (_, i) => metrics(group.filter((o) => o.d === start + i))[m]);
    const now = data(rows, 60 - n),
      before = data(prior, 60 - 2 * n);
    const peak = Math.max(...now, ...(compare ? before : []));
    const factor = Math.max(1, Math.pow(10, Math.floor(Math.log10(peak / 4))));
    const step = Math.ceil(peak / 4 / factor) * factor;
    const X = (i) => ((i + 0.5) * 1000) / n;
    const Y = (y) => 200 - (y / step) * 50;
    lab?.plot({now, before, X, Y, metric:m});
    // An empty day has zero sales, but an undefined average. Break the curve at these gaps.
    const path = (list, fill = false) =>
      list
        .map((y, i) => {
          if (y === null) return "";
          const start = list[i - 1] == null;
          const cmd = start
            ? fill
              ? `M${X(i)},200 L`
              : "M"
            : `C${X(i - 0.55)},${Y(list[i - 1])} ${X(i - 0.45)},${Y(y)} `;
          return cmd + X(i) + "," + Y(y) + (fill && list[i + 1] == null ? ` L${X(i)},200Z` : "");
        })
        .join(" ");
    const lines = `<linearGradient id="glow" x2="0" y2="1"><stop stop-color="#c1e704" stop-opacity=".32"/><stop offset="1" stop-color="#c1e704" stop-opacity="0"/></linearGradient>
      ${
        bars
          ? now
              .map(
                (a, i) =>
                  a === null ? "" : `<rect x="${X(i) - 300 / n}" y="${Y(a)}" width="${600 / n}" height="${200 - Y(a)}" rx="3" fill="#c1e704"/>`,
              )
              .join("")
          : `<path d="${path(now, true)}" fill="url(#glow)"/><path d="${path(now)}" stroke="#c1e704" stroke-width="2.6" vector-effect="non-scaling-stroke"/>`
      }
      ${compare ? `<path d="${path(before)}" stroke="#b0a1ff" stroke-dasharray="5 5" stroke-width="2" vector-effect="non-scaling-stroke"/>` : ""}`;
    const ticks = Array.from(
      { length: 5 },
      (_, i) => `<div style="top:${i * 25}%"><span>${count((4 - i) * step)}</span></div>`,
    ).join("");
    const points = now
      .map((v, i) => {
        const d = 60 - n + i;
        const detail =
          short(d) +
          " " +
          format(v, m) +
          (compare ? "，上期 " + short(d - n) + " " + format(before[i], m) : "");
        const tip = `<span class="day-tip"><b><time>${short(d)}</time> ${format(v, m)}</b>${compare ? `<span><time>${short(d - n)}</time> ${format(before[i], m)}</span>` : ""}</span>`;
        return btn(
          "day",
          d,
          `${v === null ? "" : `<i style="top:${Y(v) / 2}%"></i>`}${tip}`,
          `aria-label="${detail}，查看当日订单" tabindex="${i === n - 1 ? 0 : -1}"`,
        );
      })
      .join("");
    const labels = now
      .map((_, i) =>
        (i % Math.floor(n / 6) === 0 && i < n - 1 - Math.floor(n / 12)) || i === n - 1
          ? `<span style="left:${X(i) / 10}%">${short(60 - n + i)}</span>`
          : "",
      )
      .join("");
    return `<section class="panel trend" aria-label="销售趋势">
      <div class="measures">${indicators}</div>
      <div class="plot-head"><span class="series">本期</span>
        ${btn("compare", 0, "对比上期", `class="series" ${pressed(compare)}`)}
        <div class="segment">${btn("bars", 0, Scene.icon("chart-line-up", 17), pressed(!bars) + " " + name("折线图"))}${btn("bars", 1, Scene.icon("chart-bar", 17), pressed(bars) + " " + name("柱状图"))}</div>
      </div>
      <div class="plot" role="group" aria-label="${titles[m]}趋势，方向键切换日期，回车查看订单">
        <div class="ticks">${ticks}</div>
        <svg aria-hidden="true" viewBox="0 0 1000 200" fill="none" preserveAspectRatio="none">${lines}</svg>
        <div class="datelines">${labels}</div><div class="points">${points}</div>
      </div>
    </section>`;
  }

  // One series per SKU. Dates with no sales have a zero value, never a missing bar.
  function productTrend(group, sku) {
    const daily = Array(state.days).fill(0);
    for (const order of group) daily[order.d - (60 - state.days)] += order.amount;
    const max = Math.max(1, ...daily);
    const points = daily
      .map((value, i) => `${(i * 96) / (daily.length - 1)},${29 - (26 * value) / max}`)
      .join(" ");
    const label = `${sku} 近 ${state.days} 天日销售额，单日最高 ${cash(Math.max(...daily))}`;
    return `<svg class="sku-trend" role="img" aria-label="${label}" viewBox="0 0 96 32" preserveAspectRatio="none">
      <polygon points="0,31 ${points} 96,31" fill="currentColor" opacity=".1"/>
      <polyline points="${points}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      </svg>`;
  }
  function ranking(rows, full = false) {
    const mix = hasChannels && state.channel < 0;
    const total = sum(rows);
    const ranked = products
      .map(([sku, label, color, price], id) => {
        const group = rows.filter((o) => o.product === id);
        return {
          id,
          sku,
          label,
          color,
          price,
          amount: sum(group),
          qty: sum(group, "qty"),
          orders: group.length,
          trace: full ? "" : productTrend(group, sku),
          series:
            mix && full ? channels.map((_, c) => sum(group.filter((o) => o.channel === c))) : [],
        };
      })
      .sort((a, b) => (full && state.sort ? b.qty - a.qty : b.amount - a.amount));
    return `<section class="panel ranking ${full ? "catalog" : ""}">
      <div class="headline"><h2>${full ? '商品排行<small class="rank-guide">选择商品查看订单</small>' : '热销商品<small class="rank-guide">每日销售额</small>'}</h2>${
        full
          ? `<div class="segment">${["销售额", "销量"].map((label, i) => btn("sort", i, label, pressed(state.sort === i))).join("")}</div>`
          : btn("view", 1, more("全部商品"))
      }</div>
      <div class="ranked">${ranked
        .map((p, i) =>
          btn(
            "product",
            p.id,
            `<span class="ordinal">0${i + 1}</span>${picture(p.id)}
          <span class="pname"><b>${p.sku}</b><small>${p.label}${full ? `<span> · ${p.color}</span>` : ""}</small></span>
          ${
            full
              ? `<span class="unit">单价 ${cash(p.price)}</span>${
                  mix
                    ? `<span class="channel-share">
            <span class="strip">${p.series.map((v, c) => (v ? `<i style="background:${colors[c]};flex:${v}"></i>` : "")).join("")}</span>
            <small>${p.amount ? channels[p.series.indexOf(Math.max(...p.series))] + " 贡献最高 · " + cash(Math.max(...p.series)) : "暂无销售"}</small>
          </span>`
                    : `<span class="product-share">
            <span class="strip"><i style="width:${total ? (100 * p.amount) / total : 0}%;background:var(--accent)"></i></span>
            <small>销售额占比 ${total ? ((100 * p.amount) / total).toFixed(1) + "%" : "—"}</small>
          </span>`
                }<span class="units">${p.orders} 单</span>`
              : ""
          }
          ${p.trace}<span class="pvalue"><b>${cash(p.amount)}</b><small>${p.qty} 件</small></span>${full ? Scene.icon("caret-right", 16) : ""}`,
            'title="查看该商品的订单"' + (lab && !full ? ` style="--rank-share:${100*p.amount/(ranked[0].amount||1)}%"` : ""),
          ),
        )
        .join("")}</div>
      ${full && mix ? `<div class="legend">${channels.map((c, i) => `<span><i style="background:${colors[i]}"></i>${c}</span>`).join("")}</div>` : ""}
    </section>`;
  }
  // Compare the same SKU and sales channel over two adjacent, equal-length periods.
  function assortment(rows) {
    const m = state.channelMetric;
    const prior = filtered(state.days);
    function cell(product, channel) {
      const match = (o) => o.product === product && o.channel === channel;
      const now = metrics(rows.filter(match))[m];
      const before = metrics(prior.filter(match))[m];
      return { product, channel, now, before };
    }
    const grid = products.map((_, p) => channels.map((_, c) => cell(p, c)));
    const max = Math.max(1, ...grid.flat().map((o) => o.now));
    const renderCell = ({ product, channel, now, before }) => {
      const key = product + "-" + channel;
      const change = now == null || !before ? null : ((now - before) / before) * 100;
      const delta = change == null ? "无可比值" : (change > 0 ? "+" : "") + change.toFixed(1) + "%";
      const label = `${products[product][0]} · ${channels[channel]} · ${titles[m]} ${format(now, m)}，上期 ${format(before, m)}，查看订单`;
      return btn(
        "sku-channel",
        key,
        `<small>${channels[channel]}</small><b>${format(now, m)}</b>
          <span class="${change == null || !change ? "" : change > 0 ? "gain" : "loss"}">${delta}</span>
          <i style="--value:${(100 * now) / max}%;--color:${colors[channel]}"></i>`,
        name(label),
      );
    };
    return `<section class="panel assortment" aria-labelledby="assortment-title">
      <div class="headline"><div><h2 id="assortment-title">商品渠道对比</h2><p>选择数值查看订单，百分比为较上期变化</p></div>
        <div class="segment" role="group" aria-label="对比指标">${["销售额", "订单数", "客单价"].map((label, i) => btn("channelMetric", i, label, pressed(i === m))).join("")}</div></div>
      <div class="sku-grid-head"><span>商品</span>${channels.map((label, i) => `<span><i style="background:${colors[i]}"></i>${label}</span>`).join("")}</div>
      ${grid
        .map(
          (cells, p) => `<div class="sku-grid-row" role="group" aria-label="${products[p][0]}">
        <div class="sku">${picture(p)}<span><b>${products[p][0]}</b><small>${products[p][1]}</small></span></div>
        ${cells.map(renderCell).join("")}</div>`,
        )
        .join("")}
      <p>条形长度按本期全部商品与渠道组合的最高值折算。上期无订单时不计算变化率。</p>
    </section>`;
  }
  function merchandise(rows) {
    if (!hasChannels) return ranking(rows, true);
    const cross = state.compareChannels && state.channel < 0;
    return (
      `<div class="product-mode segment" role="group" aria-label="商品表现视图">
      ${btn("mode", 0, Scene.icon("ranking", 16) + "商品排行", pressed(!cross))}
      ${btn("mode", 1, Scene.icon("squares-four", 16) + (state.channel < 0 ? "渠道对比" : "对比全部渠道"), pressed(cross))}
      </div>` + (cross ? assortment(rows) : ranking(rows, true))
    );
  }
  function channelSplit() {
    const data = filtered();
    const total = sum(data);
    const active = channels
      .map((title, i) => {
        const amount = sum(data.filter((o) => o.channel === i));
        return { title, i, amount, pct: (amount / total) * 100 };
      })
      .filter((g) => g.amount)
      .sort((a, b) => b.amount - a.amount);
    let start = 0;
    const arcs = active
      .map(({ pct, i }) => {
        const line = `<circle cx="100" cy="100" r="83" pathLength="100" stroke="${colors[i]}" stroke-width="22"
        stroke-dasharray="${active.length === 1 ? 100 : Math.max(0, pct - 1.2)} 100" stroke-dashoffset="${-start}" />`;
        start += pct;
        return line;
      })
      .join("");
    return `<section class="panel split">
      <div class="headline"><h2>渠道销售额</h2><span>${active.length} 个渠道</span></div>
      <div class="breakdown">
        <div class="donut">
          <svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><g transform="rotate(-90 100 100)">${arcs}</g></svg>
          <span>${active[0].title}<b>${active[0].pct.toFixed(1)}%</b></span>
        </div>
        <div class="by-channel">${active
          .map(({ title, i, amount, pct }) =>
            btn(
              "channel",
              i,
              `<i style="background:${colors[i]}"></i>${title}<span>${pct.toFixed(1)}%</span><b>${cash(amount)}</b>${Scene.icon("caret-right", 14)}`,
            ),
          )
          .join("")}
        </div>
      </div></section>`;
  }
  const stageColors = [colors[2], colors[1], colors[0]];
  function overview(rows) {
    const total = sum(rows),
      prior = sum(filtered(state.days));
    const delta = total - prior;
    // Preserve the revenue mix when filtering to just one source.
    const byChannel = hasChannels && state.channel === -1;
    const groups = (byChannel ? channels : stages)
      .map((label, i) => ({
        label,
        i,
        value: sum(rows.filter((o) => o[byChannel ? "channel" : "stage"] === i)),
        color: (byChannel ? colors : stageColors)[i],
      }))
      .filter((g) => g.value)
      .sort((a, b) => b.value - a.value);
    return `<section class="panel overview">
      <div class="headline"><h2>实付总额</h2>${byChannel && hasProducts ? btn("mode", 1, Scene.icon("squares-four", 15) + "渠道对比") : ""}${btn("view", 2, more("查看订单"))}</div>
      <div class="turnover"><strong>${cash(total)}<span>.00</span></strong>
        <em class="${delta < 0 ? "neg" : ""}">${delta < 0 ? Scene.icon("trend-down", 17, "bold") : Scene.icon("trend-up", 17, "bold")}${Math.abs((100 * delta) / prior).toFixed(1)}%</em>
        ${lab ? lab.daily(rows,state.days) : ""}
      </div>
      <div class="delta">较上期${delta < 0 ? "减少" : "增加"} <b>${cash(Math.abs(delta))}</b><span>上期 ${cash(prior)}</span></div>
      <div class="mix" aria-hidden="true">${groups.map((g) => `<i style="flex:${g.value};--tone:${g.color}"></i>`).join("")}</div>
      <div class="mix-key">${groups.map((g) => btn(byChannel ? "channel" : "stage", g.i, `<span><i style="background:${g.color}"></i>${g.label}</span><b>${cash(g.value)}</b>`, name(g.label + " " + ((g.value * 100) / total).toFixed(1) + "% · 查看订单") + (lab ? ` style="--mix-share:${100*g.value/total}%"` : ""))).join("")}</div>
    </section>`;
  }
  function queue(rows) {
    const done = rows.filter((o) => o.stage === 2).length;
    const pct = (100 * done) / rows.length;
    return `<section class="panel queue"><div class="headline"><h2>履约进度</h2>${btn("view", 3, more("按小时查看"))}</div>
    <div class="completion">${lab ? lab.dial(pct) : ""}<strong>${pct.toFixed(1)}%</strong><span>已完成 ${done} / ${rows.length} 单</span></div>
    <div class="meter" style="--share:${pct}%"></div>
      ${stages
        .map((stage, i) => {
          const group = rows.filter((o) => o.stage === i);
          return btn(
            "stage",
            i,
            `<i style="background:${stageColors[i]}"></i>${stage}<b>${group.length} 单</b><span>${cash(sum(group))}</span>${Scene.icon("caret-right", 14)}`,
          );
        })
        .join("")}</section>`;
  }

  function matrix(rows) {
    let first = true;
    const hours = Array.from({ length: 17 }, (_, i) => pad(i + 7));
    const tiles = hours
      .map((hour) => {
        const bucket = rows
          .filter((o) => o.time.slice(0, 2) === hour)
          .sort((a, b) => b.stage - a.stage);
        return `<div class="bucket" data-counts="${stages.map((_, i) => bucket.filter((o) => o.stage === i).length).join(",")}" data-hour="${hour}:00 – ${pad(+hour + 1)}:00 · ${bucket.length} 单"><small>${bucket.length}</small><div>${bucket
          .map((o) => {
            const label = `#${o.id} · ${short(o.d)} ${o.time} · ${cash(o.amount)} · ${stages[o.stage]}`;
            const tile = btn(
              "order",
              o.id,
              "",
              `class="order-dot" tabindex="${first ? 0 : -1}" style="--tone:${stageColors[o.stage]}" aria-label="${label}"`,
            );
            first = false;
            return tile;
          })
          .join("")}</div><span>${hour}:00</span></div>`;
      })
      .join("");
    const counts = stages.map((_, i) => rows.filter((o) => o.stage === i).length);
    const prior = filtered(state.days).length,
      delta = ((rows.length - prior) * 100) / prior;
    return `<section class="panel heatmap">
      <div class="matrix-summary">
        <div><span>期内付款订单</span><strong>${count(rows.length)} <small>单</small></strong>
        <span class="period-change">较上期 <b class="${delta < 0 ? "neg" : ""}">${delta > 0 ? "+" : ""}${delta.toFixed(1)}%</b></span></div>
        <div class="matrix-metrics"><div><span>完成率</span><b>${((counts[2] * 100) / rows.length).toFixed(1)}%</b></div>
        ${[2, 1, 0].map((i) => btn("stage", i, `<span>${stages[i]}${Scene.icon("arrow-up-right", 12)}</span><b style="color:${stageColors[i]}">${counts[i]}</b>`)).join("")}</div>
      </div>
      <div class="matrix-chart">
        <div class="headline"><h2>付款时段与履约状态</h2><span>北京时间 · 每格 1 单</span></div>
        <div class="dot-key">${stages.map((s, i) => `<span><i style="background:${stageColors[i]}"></i>${s}</span>`).join("")}</div>
        <div class="hour-scroll" role="group" aria-label="订单明细，方向键切换订单，回车查看"><div class="hour-columns">${tiles}</div></div>
      </div>
    </section>`;
  }
  const tooltip = $(".cell-info");
  document.body.append(tooltip);
  function hideTip() {
    tooltip.hidden = true;
  }
  function showTip(event) {
    const cell = event.target.closest(".order-dot");
    if (!cell) return;
    const { hour, counts } = cell.closest(".bucket").dataset;
    const status = counts
      .split(",")
      .map(
        (n, i) =>
          `<span><i style="background:${stageColors[i]}"></i>${stages[i]} <strong>${n}</strong></span>`,
      )
      .join("");
    tooltip.innerHTML = `<b>${hour}</b><div class="cell-status">${status}</div><span>${esc(cell.getAttribute("aria-label"))}</span>`;
    tooltip.hidden = false;
    const box = cell.getBoundingClientRect(),
      width = tooltip.offsetWidth,
      height = tooltip.offsetHeight;
    tooltip.style.left =
      Math.max(8, Math.min(innerWidth - width - 8, box.x + box.width / 2 - width / 2)) + "px";
    tooltip.style.top = (box.top > height + 20 ? box.top - height - 9 : box.bottom + 9) + "px";
  }
  root.addEventListener("pointerover", showTip);
  root.addEventListener("pointerout", hideTip);
  root.addEventListener("focusin", showTip);
  root.addEventListener("focusout", hideTip);
  function repositionTip() {
    hideTip();
    if (state.view !== 3 || document.querySelector("dialog[open]")) return;
    const target = $(".order-dot:hover") || $(".order-dot:focus-visible");
    if (!target) return;
    const box = target.getBoundingClientRect();
    if (document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === target)
      showTip({ target });
  }
  window.addEventListener("resize", repositionTip);
  window.addEventListener("scroll", repositionTip, true);
  root.addEventListener("pointermove", (e) => {
    if (tooltip.hidden) showTip(e);
  });

  function table(rows, brief) {
    const batch = brief ? null : orderPages.read(rows, [
      state.days, state.channel, state.stage, state.search, state.product, state.day,
    ]);
    if (!rows.length)
      return `<div class="no-orders"><h2>没有匹配的订单</h2>${btn("reset", 0, "清除订单筛选", 'class="lime"')}</div>`;
    const entries = brief ? rows.slice(0, 6) : batch.items;
    const lines = entries
      .map(
        (o) =>
          `<tr data-id="${o.id}"><td>${btn("order", o.id, "#" + o.id)}</td>
        ${hasProducts ? `<td class="sku-cell"><span class="sku">${picture(o.product)}${products[o.product][0]}<small>×${o.qty}</small></span></td>` : ""}
        <td class="buyer-cell">${o.buyer}</td>${hasChannels ? `<td class="channel-cell">${channels[o.channel]}</td>` : ""}<td>${short(o.d)} ${o.time}</td>
        <td>${cash(o.amount)}</td><td>${status(o)}</td><td>${state.view === 3 ? btn("order", o.id, readOnly ? "查看" : "去发货", 'class="dispatch"') : Scene.icon("caret-right", 15)}</td></tr>`,
      )
      .join("");
    return `<table aria-label="${state.view === 3 ? "待发货订单" : brief ? "最新订单" : "订单列表"}"><thead><tr>
      <th>订单号</th>${hasProducts ? "<th>商品</th>" : ""}<th class="buyer-cell">买家</th>${hasChannels ? '<th class="channel-cell">渠道</th>' : ""}<th>付款时间</th><th>实付金额</th><th>订单状态</th><th aria-label="查看订单">${state.view === 3 ? "操作" : ""}</th>
      </tr></thead><tbody>${lines}</tbody></table>
      ${batch?.html || ""}`;
  }
  function orders() {
    const searchLabel = hasProducts ? "订单号、商品或买家" : "订单号或买家";
    return `<section class="panel orders">
      ${state.sourceCell ? btn("back-cross", 0, Scene.icon("arrow-left", 16) + "返回渠道对比") : ""}
      <div class="order-filters">
        <label>${Scene.icon("magnifying-glass", 17)}<input type="search" id="query" aria-label="${searchLabel}" placeholder="搜索${searchLabel}" value="${esc(state.search)}"></label>
        ${chooser("stage", "订单状态", "全部状态", stages)}
        ${state.day >= 0 ? btn("clear", "day", short(state.day) + Scene.icon("x", 14), name("移除日期筛选")) : ""}
        ${state.product >= 0 ? btn("clear", "product", products[state.product][0] + Scene.icon("x", 14), name("移除商品筛选")) : ""}
        ${btn("reset", 0, "重置")}
      </div>
      <div id="results"></div>
    </section>`;
  }
  function refreshTable() {
    const list = matches();
    $('[data-shop="export"]').disabled = list.length === 0;
    $("#results").innerHTML =
      `<div class="summary" role="status">${list.length} 单　销售额 <b>${cash(sum(list))}</b></div>${table(list, false)}`;
  }
  const pageIds = ["overview", "products", "orders", "fulfillment"];
  function render() {
    // WebKit can reset the viewport while replacing the dashboard on touch.
    const top = window.scrollY;
    hideTip();
    const list = filtered();
    Admin.sync(pageIds[state.view], { fulfillment: list.filter((o) => o.stage === 0).length });
    const pending = list.filter((o) => o.stage === 0);
    // A single channel cannot provide a breakdown. Give its latest orders the full row.
    const showSplit = hasChannels && state.channel < 0;
    $("#shop").innerHTML =
      controls() +
      (state.view === 2
        ? orders()
        : state.view === 1
          ? merchandise(list)
          : state.view === 3
            ? `<div class="operations">${matrix(list)}
        <section class="panel orders dispatch-list"><div class="headline"><h2>待发货订单 · ${pending.length}${pending.length > 6 ? '<small class="rank-guide">最近 6 单</small>' : ""}</h2>${btn("stage", 0, more("全部待发货"))}</div>
        ${pending.length ? table(pending, true) : "<p>当前范围内没有待发货订单</p>"}</section></div>`
            : `<div class="dashboard${showSplit ? "" : " no-split"}">${overview(list)}${queue(list)}${chart(list)}${hasProducts ? ranking(list) : ""}
        <section class="panel recent"><div class="headline"><h2>最新订单</h2>${btn("view", 2, more("全部订单"))}</div>${table(list, true)}</section>
        ${showSplit ? channelSplit() : ""}</div>`);
    if (state.view === 2) refreshTable();
    lab?.mount();
    if (top && window.scrollY !== top) window.scrollTo({ top, behavior: "instant" });
  }
  function switchView(view, filters = {}) {
    if (view === 1 && state.sourceCell) state.channel = -1;
    resetOrders();
    Object.assign(state, { view }, filters);
    render();
    window.scrollTo(0, 0);
    $("h1").focus({ preventScroll: true });
  }
  const receipt = $("#receipt");
  function modal(title, detail) {
    receipt.innerHTML = `<div class="headline"><h2 id="receipt-title">${title}</h2>${btn("close", 0, Scene.icon("x", 18), name("关闭"))}</div>${detail}`;
    if (!receipt.open) receipt.showModal();
  }
  function inspect(o) {
    const [sku, label, color, price] = products[o.product] || [];
    modal(
      "#" + o.id + (hasProducts ? "" : " " + status(o)),
      `${hasProducts ? `<div class="order-item">${picture(o.product)}<div><b>${sku}</b><small>${label} · ${color}</small></div>${status(o)}</div>` : ""}
      <ol class="delivery-steps" aria-label="订单进度">${["已付款", "已发货", "已完成"]
        .map(
          (label, i) =>
            `<li ${i <= o.stage ? 'class="reached"' : ""} ${i === o.stage ? 'aria-current="step"' : ""}>
            ${Scene.icon(["receipt", "truck", "check-circle"][i], 17)}${label}</li>`,
        )
        .join("")}</ol>
      <dl>${[
        ["买家", o.buyer],
        ...(hasChannels ? [["销售渠道", channels[o.channel]]] : []),
        ["付款时间", date(o.d) + " " + o.time],
        ...(hasProducts ? [["单价 × 数量", cash(price) + " × " + o.qty]] : []),
        ["实付金额", cash(o.amount)],
      ]
        .map(([key, v]) => `<div><dt>${key}</dt><dd>${v}</dd></div>`)
        .join("")}</dl>
      <p>${readOnly ? "演示订单 · 只读，当前无法更改订单状态。" : "演示订单 · 操作仅在当前页面生效，刷新后还原。"}</p>
      ${!readOnly && o.stage < 2 ? btn("advance", o.id, o.stage === 0 ? "确认发货" : "标记已完成", 'class="lime"') : ""}`,
    );
  }
  let timeout;
  function notify(text) {
    clearTimeout(timeout);
    $("#feedback").textContent = text;
    timeout = setTimeout(() => ($("#feedback").textContent = ""), 3400);
  }
  function exportCSV() {
    const list = state.view === 2 ? matches() : filtered();
    const rows = [
      [
        "订单号",
        "付款时间（北京时间）",
        ...(hasChannels ? ["渠道"] : []),
        ...(hasProducts ? ["商品", "数量"] : []),
        "买家",
        "实付金额（元）",
        "状态",
      ],
      ...list.map((o) => [
        o.id,
        date(o.d) + " " + o.time,
        ...(hasChannels ? [channels[o.channel]] : []),
        ...(hasProducts ? [products[o.product][0], o.qty] : []),
        o.buyer,
        o.amount,
        stages[o.stage],
      ]),
    ];
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + rows.map((row) => row.join(",")).join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "SONO-演示订单-" + date(60 - state.days) + "-至-" + date(59) + ".csv";
    a.click();
    Admin.record("导出订单", list.length + " 单 · " + cash(sum(list)), "export");
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    notify("已生成 CSV · " + list.length + " 单 · " + cash(sum(list)));
  }
  function resetOrders() {
    orderPages.reset();
    Object.assign(state, { day: -1, product: -1, stage: -1, search: "", sourceCell: "" });
  }
  function focusFirst() {
    ($("#results [data-shop=order]") || $("#query") || $("h1")).focus();
  }
  root.addEventListener("click", (event) => {
    const target =
      event.target.closest("[data-shop]") ||
      event.target.closest("tr[data-id]")?.querySelector("button");
    if (!target) return;
    const { shop: action, value } = target.dataset;
    const n = Number(value);
    const selector = `[data-shop="${action}"][data-value="${value}"]`;
    if (action === "about")
      return modal(
        "演示数据与指标说明",
        `
      <p>SONO 音频商店使用模拟订单，数据截止 2026 年 11 月 30 日，北京时间按自然日统计。${readOnly ? "当前订单为只读。" : "刷新后还原订单状态。"}</p>
      <p>按付款日期汇总实付金额，币种为人民币。${hasProducts ? "每单含一种商品，数量为 1 或 2 件，" : ""}样本无退款。平均订单金额为销售额除以订单数。</p>
      <p>上期为紧邻本期之前的同等天数。图中按相对天数对齐，点选日期可查看本期订单。${hasChannels ? "渠道和周期" : "周期"}适用于整个店铺。导出范围为当前筛选的所有订单，包含其他分页。</p>`,
      );
    if (action === "close") return receipt.close();
    if (action === "export") return exportCSV();
    if (action === "order") {
      hideTip();
      target.focus({ preventScroll: true });
      return inspect(db.find((o) => o.id === value));
    }
    if (action === "advance") {
      if (readOnly) return;
      const o = db.find((o) => o.id === value);
      if (!o || o.stage >= 2 || !receipt.open) return;
      o.stage++;
      Admin.record(
        o.stage === 1 ? "确认发货" : "标记已完成",
        "#" + o.id + " · " + o.buyer + " · " + cash(o.amount),
      );
      receipt.close();
      render();
      const anchor = $(`[data-value="${value}"]`);
      if (anchor) anchor.focus({ preventScroll: true });
      else focusFirst();
      return notify("#" + value + " · " + stages[o.stage]);
    }
    if (action === "mode") {
      state.compareChannels = Boolean(n);
      if (n) state.channel = -1;
      if (state.view !== 1) return switchView(1);
    }
    if (action === "sku-channel") {
      const [product, channel] = value.split("-").map(Number);
      return switchView(2, { product, channel, sourceCell: value });
    }
    if (action === "back-cross") {
      const cell = state.sourceCell;
      switchView(1);
      $('[data-shop="sku-channel"][data-value="' + cell + '"]').focus();
      return;
    }
    if (["day", "channel", "product", "stage", "view"].includes(action)) {
      if (!hasChannels && action === "channel") return;
      if (!hasProducts && (action === "product" || (action === "view" && n === 1))) return;
      switchView(action === "view" ? n : 2, action === "view" ? {} : { [action]: n });
      return;
    }
    if (action === "reset") resetOrders();
    if (action === "clear") {
      state[value] = -1;
    }
    if (action === "days") {
      state.days = n;
      state.day = -1;
    }
    if (["sort", "metric", "channelMetric"].includes(action)) state[action] = n;
    if (action === "compare") state.compare = !state.compare;
    if (action === "bars") state.bars = Boolean(n);
    render();
    ($(selector) || $("#query")).focus({ preventScroll: true });
  });
  root.addEventListener("change", (e) => {
    const id = e.target.id;
    if (!["stage", "channel"].includes(id)) return;
    state[id] = Number(e.target.value);
    if (id === "channel" && !state.sourceCell) state.compareChannels = false;
    render();
    $("#" + id).focus({ preventScroll: true });
  });
  root.addEventListener("input", (e) => {
    if (e.target.id !== "query") return;
    state.search = e.target.value;
    refreshTable();
  });
  root.addEventListener("keydown", (e) => {
    if (e.target.matches(".order-dot")) {
      if (e.key === "Escape") return hideTip();
      const dots = [...root.querySelectorAll(".order-dot")];
      const pos = dots.indexOf(e.target);
      const next = {
        ArrowLeft: pos - 1,
        ArrowRight: pos + 1,
        ArrowUp: pos + 4,
        ArrowDown: pos - 4,
        End: dots.length - 1,
        Home: 0,
      }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      if (dots[next]) {
        e.target.tabIndex = -1;
        dots[next].tabIndex = 0;
        dots[next].focus();
      }
      return;
    }
    if (
      !e.target.matches("[data-shop=day]") ||
      !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
    )
      return;
    e.preventDefault();
    const group = e.target.parentElement;
    const dest = {
      ArrowLeft: e.target.previousElementSibling,
      ArrowRight: e.target.nextElementSibling,
      Home: group.firstElementChild,
      End: group.lastElementChild,
    }[e.key];
    if (dest) {
      e.target.tabIndex = -1;
      dest.tabIndex = 0;
      dest.focus();
    }
  });
  render();
  Admin.mount({
    pages: views
      .map((label, i) => ({
        id: pageIds[i],
        label,
        icon: ["squares-four", "package", "receipt", "truck"][i],
        count: i === 3 ? filtered().filter((o) => o.stage === 0).length : null,
        group: i < 2 ? "经营分析" : "交易管理",
      }))
      .filter((p) => hasProducts || p.id !== "products"),
    active: pageIds[state.view],
    onNavigate(id) {
      const i = pageIds.indexOf(id);
      if (i >= 0 && (i !== 1 || hasProducts)) switchView(i);
    },
    search(query) {
      const q = query.trim().toLowerCase();
      return db
        .filter((o) => o.d >= 30)
        .filter((o) =>
          ["#" + o.id, o.buyer, hasProducts ? products[o.product][0] : ""].some((v) =>
            v.toLowerCase().includes(q),
          ),
        )
        .map((o) => ({
          label: "#" + o.id + " · " + o.buyer,
          detail: [short(o.d), cash(o.amount), stages[o.stage]].join(" · "),
          icon: "receipt",
          run() {
            switchView(2, {
              search: o.id,
              days: 60 - o.d > state.days ? 30 : state.days,
              channel: state.channel === o.channel ? state.channel : -1,
            });
            $("[data-shop=order]").focus();
            inspect(o);
          },
        }));
    },
  });
})();
