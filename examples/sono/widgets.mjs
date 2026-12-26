import { mount } from "./ui/index.mjs";
import { channels, colors, sum } from "./ledger.mjs";

// Explicit SONO overrides keep the shop's original series colours & dark surfaces.
const [lime, lavender, orange, teal] = colors;
const tokens = {
  surface: "#161616", soft: "#212121", control: "#202020", line: "#333331",
  muted: "#adadaa", accent: lime, primary: lime, feature: lime,
  "on-primary": "#101109", "on-feature": "#101109", "feature-line": "#101109",
  "chart-2": lavender, "chart-2-ink": lavender, "chart-3": orange, "chart-4": teal,
  "success-ink": lime,
};
const skin = { theme: "commerce", tokens, showTitle: false };
const money = n => "¥" + n.toLocaleString("zh-CN");

export const editions = {original:"原版",new:"重排版",library:"组件版"};
export function layoutSwitch(edition) {
  return `<div role="group" aria-label="切换仪表盘版本" class="editions">${Object.entries(editions).map(([key,label]) =>
    `<button type="button" data-edition="${key}" aria-pressed="${key===edition}">${label}</button>`
  ).join("")}</div>`;
}

export function mountPager(host, props) {
  return mount("list-pagination", host, { ...skin, ...props });
}

// Host layout only. Keep the published modules, card artwork, and event handlers intact.
const fit = {
  "card-texture": `
    #jump-cards > .dc-stage, #jump-cards .dsx-grid { height: 100%; }
    #card-texture .dsx-face { --dc-pad: clamp(17px,5.5cqi,40px); }
    #card-texture .dsx-value strong { font-size: clamp(32px,10.8cqi,84px); }
    #card-texture .dsx-caption { margin-top: 3px; }
    #card-texture .dsx-ref { color:var(--muted); letter-spacing:0; }
    @container surface (min-width: 500px) {
      #card-texture .dsx-face { min-height: clamp(230px,42cqi,320px); }
      #card-texture .dsx-head { font-size: 17px; }
      #card-texture :is(.dsx-caption,.dsx-ref) { font-size: 15px; }
    }
  `,
  "dc-money": `
    #jump-cards #dc-money { grid-template-columns: repeat(4,minmax(0,1fr)) !important; }
    @container surface (max-width: 809px) {
      #jump-cards #dc-money { grid-template-columns: repeat(2,minmax(0,1fr)) !important; }
    }
    @container surface (max-width: 380px) {
      #dc-money .dc-account { padding-inline: 10px; }
      #dc-money .dc-change { align-items: flex-start; flex-direction: column; gap: 0; }
    }
  `
};
function fitHost(id, instance) {
  if (!fit[id]) return;
  const css = document.createElement("style");
  css.textContent = fit[id];
  instance.root.append(css);
  if (id === "dc-money")
    instance.root.querySelector("#dc-money")?.setAttribute("aria-label","按销售渠道查单");
  if (id === "card-texture")
    instance.root.querySelector("#card-texture")?.setAttribute("aria-label","实付总额");
}

function channelItems(rows, previous) {
  return channels.map((label, id) => {
    const source = rows.filter(o => o.channel === id);
    return { id:String(id), label, value:sum(source), count:source.length,
      previous:sum(previous.filter(o => o.channel === id)) };
  });
}

// Keep the original instances (including privacy and hour selection) when only
// another section changes. A different scope gets a new set of business values.
export function createCards() {
  const active = new Map(), next = new Map();
  function slot(id, props, region) {
    if (next.has(region)) throw new Error("重复的组件位置 " + region);
    next.set(region, {id,props});
    return `<div data-widget="${id}" data-region="${region}"></div>`;
  }
  function update(id, props) {
    const card = active.get(id);
    const key = JSON.stringify(props);
    if (!card || card.key === key) return;
    card.instance.update(props);
    fitHost(card.id, card.instance);
    card.key = key;
  }
  function commit(root) {
    for (const [id, card] of active) {
      if (next.has(id)) continue;
      card.instance.destroy();
      active.delete(id);
    }
    for (const [region, {id,props}] of next) {
      const host = root.querySelector(`[data-widget][data-region="${region}"]`);
      const key = JSON.stringify(props);
      let card = active.get(region);
      if (card && card.id!==id) { card.instance.destroy(); card=null; }
      if (!card) {
        const el = document.createElement("div");
        host.append(el);
        card = {id, el, key, instance:mount(id, el, { ...skin, ...props })};
        fitHost(id, card.instance);
        active.set(region, card);
      } else {
        host.append(card.el);
        update(region, props);
      }
    }
    next.clear();
    const hourly = active.get("hourly");
    if (hourly) {
      const selected = hourly.instance.root.querySelector('[data-hour-index][aria-pressed="true"]');
      if (selected) highlightHour(+selected.dataset.hourIndex, false);
    }
  }
  function highlightHour(index, reveal) {
    const chart = document.querySelector(".hour-scroll");
    if (!chart) return;
    const buckets = chart.querySelectorAll(".bucket");
    buckets.forEach((b, i) => b.classList.toggle("highlight", index === i));
    if (reveal && buckets[index]) {
      const box = buckets[index].getBoundingClientRect(), area = chart.getBoundingClientRect();
      if (box.left < area.left || box.right > area.right)
        chart.scrollLeft += box.left - area.left - (area.width - box.width) / 2;
    }
  }
  return {
    commit,
    revenue(total, previous) {
      const delta = total - previous;
      const change = previous ? (100 * Math.abs(delta) / previous).toFixed(1) + "%" : "—";
      return slot("card-texture", {
        label: "实付总额", amount: money(total) + ".00",
        note: `较上期${delta < 0 ? "减少" : "增加"} ${change}  ·  ${money(Math.abs(delta))}`,
        reference: `上期  ${money(previous)}`,
        tokens: { ...tokens, "chart-2": lime, "chart-2-ink": lime }
      }, "summary");
    },
    leader(product, rows, previous, days, open) {
      const sales = rows.filter(o => o.product === product.id);
      return slot("live-income", {
        label: product.sku+" · 实付金额", title: "查看 "+product.sku+" 的订单",
        values: Array.from({length: days}, (_, i) => sum(sales.filter(o => o.d === 60-days+i))),
        previous: sum(previous.filter(o => o.product === product.id)),
        onEvent: type => { if (type === "select") open(product.id); }
      }, "leader");
    },
    channels(open) {
      return slot("dc-money", {
        items: [],
        onEvent: (type, {id}) => { if (type === "select") open(id); }
      }, "amounts");
    },
    filterChannels(rows, previous) {
      update("amounts", { items:channelItems(rows, previous) });
    },
    byHour(rows) {
      const hours = Array(17).fill(0);
      for (const o of rows) hours[Number(o.time.slice(0,2))-7]++;
      return slot("card-integrated", {
        label: "分时付款", unit:"单", startHour:7, values:hours,
        onEvent: (type, {index}) => { if (type === "select") highlightHour(index, true); }
      }, "hourly");
    }
  };
}
