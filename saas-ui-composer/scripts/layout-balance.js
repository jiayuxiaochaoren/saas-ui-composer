"use strict";

// Self-contained Playwright probe. All lengths are CSS pixels. Return measurements
// only, never business text. These are high-confidence failures, not a style score.
function collect() {
  const failures = new Set();
  const box = el => el.getBoundingClientRect();
  const shown = el => el instanceof HTMLElement && box(el).width > 1 && box(el).height > 1
    && getComputedStyle(el).visibility === "visible" && getComputedStyle(el).opacity !== "0";
  const parent = el => el.parentElement || el.getRootNode().host;
  const root = [...document.querySelectorAll('dialog[open],[role="dialog"][aria-modal="true"]')].filter(shown).pop()
    || [...document.querySelectorAll('main,[role="main"]')].find(shown) || document.body;
  const contains = (el,node) => {
    for (let e=node; e; e=parent(e)) if (e===el) return true;
    return false;
  };
  const controls = 'button,a[href],[role="button"]';
  const candidates = [];
  const tables = [];
  function walk(el) {
    if (el.matches('[data-orbit-item="ui-trend"] .plot') && el.querySelector(".ticks,.points") &&
        box(el).width>=140 && box(el).height<80 && getComputedStyle(el).display!=="none")
      failures.add("趋势图绘图区不足 80px，复核弹性布局、折线高度与坐标刻度");
    if (!shown(el) && getComputedStyle(el).display !== "contents") return;
    if (el.matches('table,[role=table],[role=grid]')) tables.push(el);
    if (el.matches('table,nav,form,[role=navigation]')) return;
    if (box(el).width >= 200 && box(el).height >= 100) candidates.push(el);
    for (const child of (el.shadowRoot || el).children) if (child instanceof HTMLElement) walk(child);
  }
  walk(root);
  const rgb = color => {
    if (!/^rgba?\(/.test(color)) return null;
    const [r,g,b,a=1] = color.match(/[\d.]+/g).map(Number);
    return a > .95 ? [r,g,b] : null;
  };
  const ground = el => {
    for (let e=parent(el); e; e=parent(e)) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== "none") return null;
      const color = rgb(s.backgroundColor);
      if (color) return color;
    }
    return null;
  };
  const pale = color => color && Math.min(...color) >= 228;
  const sparse = [];
  const saturated = [];
  for (const el of candidates) {
    const b = box(el);
    const css = getComputedStyle(el);
    if (el.matches(controls) && b.width >= 300 && el.querySelector("strong,output,[data-value]")) {
      const color = rgb(css.backgroundColor);
      if (color && Math.max(...color) - Math.min(...color) >= 100 && pale(ground(el))) {
        const value = el.querySelector("strong,output,[data-value]").textContent.trim();
        if (el.matches('#dc-flag,[role=alert],[data-alert]') && /^0+(\.0+)?$/.test(value))
          failures.add("浅色界面零预警仍使用大块高饱和色，改用中性摘要或行内状态");
        if (b.height >= 225 && b.width * b.height >= 90000) saturated.push(b);
      }
    }
    if (!/grid|flex/.test(css.display)) continue;
    const items = [...el.children].filter(shown);
    const actions = items.filter(c => c.matches(controls));
    if (actions.length >= 3 && b.height >= 420 && actions.every(c => {
      const r = box(c);
      if (r.height < 110 || r.width < b.width * .8 || c.querySelector("img,canvas,video")) return false;
      const range = document.createRange();
      range.selectNodeContents(c);
      const content = range.getBoundingClientRect();
      return content.height > 0 && content.height < r.height * .3;
    })) failures.add("多行短操作被拉伸至每行至少 110px，内容不足行高三成");

    if (b.width >= 1280 && items.length >= 2 && items.every(c => {
      const r=box(c);
      return r.width >= 160 && r.height >= 100 && Math.abs(r.top - box(items[0]).top) < 3
        && (c.matches(controls) || c.querySelector(controls));
    })) {
      const span = Math.max(...items.map(c => box(c).right)) - Math.min(...items.map(c => box(c).left));
      if (span < b.width * .45) sparse.push(el);
    }
    // dc-money uses a clipped paper surface drawn by a pseudo-element, with
    // its action arrow outside the cutout. Check the effective skin, not host.
    if (actions.length >= 3 && actions.every(c => {
      const skin = c.querySelector(".dc-skin");
      if (!skin || !c.matches(".dc-account") || box(c).width < 360) return false;
      const paper = rgb(getComputedStyle(skin, "::before").backgroundColor);
      const bg = ground(c), s = getComputedStyle(c);
      return pale(bg) && paper && bg.every((v,i)=>Math.abs(v-paper[i]) <= 2)
        && s.boxShadow === "none" && s.borderWidth === "0px" && s.backgroundImage === "none"
        && !rgb(s.backgroundColor) && s.outlineStyle === "none";
    })) failures.add("多张可点击金额卡与浅色父面同色且没有边界，操作箭头脱离所属读数");

    // Ignore an inline toolbar or short filter above the table. A side rail
    // is only empty if no other sibling occupies the remaining table height.
    for (const item of items) {
      const a=box(item);
      if (a.width < 260 || a.width < b.width*.16 || a.height < 90) continue;
      for (const table of tables) {
        if (!contains(el,table) || contains(item,table)) continue;
        const t=box(table);
        if (t.height < 480 || t.width < b.width*.55 || a.height > t.height*.28
          || Math.abs(t.top-a.top)>16 || (a.left<t.right-1 && a.right>t.left+1)) continue;
        if (!items.some(other => {
          const r=box(other);
          return other !== item && r.bottom > a.bottom+20 && r.top < t.bottom
            && r.left<a.right-20 && r.right>a.left+20;
        })) failures.add("长表旁仅有一张短卡，占栏高度不足 28%，下方空置 "+Math.round(t.height-a.height)+"px");
      }
    }
  }
  if (sparse.some(a => sparse.some(b => a!==b && parent(a) && parent(b) && parent(parent(a))===parent(parent(b))
      && Math.abs(box(a).left-box(b).left)<8 && Math.abs(box(a).width-box(b).width)<8)))
    failures.add("连续多组操作卡仅占可用宽度的 45% 以下，需按组数和实际可用宽度重新排布");
  if (saturated.some(a => saturated.some(b => Math.abs(a.left-b.left)<8
      && Math.abs(a.width-b.width)<8 && b.top>=a.bottom-1 && b.top-a.bottom<40)))
    failures.add("浅色界面同栏连续两张大面积高饱和指标卡，核对等高拉伸及重复读数");
  return [...failures];
}

module.exports = {collect};
