"use strict";
// Keep the inspection cursor independent from the committed date and the working filters.
const orbitMotionLab = (() => {
  const scenes = [
    ["revenue", "订阅分析", "ChartSpline"],
    ["space", "空间控制", "PanelsTopLeft"],
    ["cash", "资金计划", "Wallet"],
  ];

  function mountRevenue(root, props = {}, emit = () => {}) {
    const data = props.data, c=props.content;
    const keys = c ? [...new Set(data.rows.map(r=>r.type))] : ["新购", "续费", "增购"];
    const money = c ? n=>n.toLocaleString("zh-CN",{maximumFractionDigits:10})+(c.unit?" "+c.unit:"") : currency;
    const controls=c ? [...root.querySelectorAll("[data-host-entry]")] : [];
    const scope=c?"记录":"回款";
    const ledger = data ? data.rows : receipts;
    const asOf = data && Date.parse(data.asOf);
    const date = data ? n => new Date(asOf + 86400000 * n).toISOString().slice(0,10) : dayKey;
    if (data && (!Number.isFinite(asOf) || !Array.isArray(ledger) || !ledger.every(r =>
      r?.id != null && Number.isInteger(r.day) && r.day <= 0 && Number.isFinite(r.amount) &&
      r.amount >= 0 && keys.includes(r.type) && r.client && r.plan))) {
      root.textContent = "暂无可分析的回款记录";
      return;
    }
    const events = new AbortController();
    const find = (s) => root.querySelector(s);
    let span = [7,14,30].includes(props.span) ? props.span : 30,
      day = Number.isInteger(props.day) ? props.day : data ? 0 : -2,
      rows = [],
      previous = [],
      series = [],
      peak = 0,
      total = 0;
    const included = new Set(keys);
    const stamp = (n) => date(n).slice(5).replace("-", "/");
    const signed = (n) => (n < 0 ? "−" : n > 0 ? "+" : "") + money(Math.abs(n));
    const all = (sel, fn) => root.querySelectorAll(sel).forEach(fn);
    root.innerHTML = `<div class="rev-grid">
 <section class="rev-chart">
 <div class="rev-head"><h3>${c?esc(c.label):"订阅实收"}</h3>
 ${c?`<small>近 ${span} 天</small>`:`<div class="ml-toggle" role="group" aria-label="分析时段">${[7, 14, 30].map((d) => `<button data-rev-span="${d}">${d} 天</button>`).join("")}</div>`}</div>
 <div class="rev-kpi"><strong></strong><span></span></div>
 <div class="rev-meta"><span></span><span>上期 <b></b></span></div>
 <div class="rev-line"><div class="rev-y" aria-hidden="true"></div>
 <div class="rev-plot" role="slider" aria-label="按日查看${c?esc(c.label):"实收"}，按左右方向键更改日期" tabindex="0" aria-valuemax="0">
 <svg viewBox="0 0 700 200" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="rev-wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".30"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
 <path class="rev-area" fill="url(#rev-wash)"/>
 <path class="rev-history" fill="none" stroke="var(--muted)" stroke-dasharray="4 5" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
 <path class="rev-current" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
 <div class="rev-cursor"><i></i></div><div class="rev-tip"></div>
 <div class="rev-dates" aria-hidden="true"></div></div></div>
 </section>
 <section class="rev-mix">
 <div class="rev-head"><h3>${c?"分组":"回款"}构成</h3><button class="plain" data-rev-all>${icon("RotateCcw", 15)}全部类型</button></div>
 <div class="rev-delta"></div>
 <div class="rev-ratio" aria-hidden="true">${keys.map(() => "<i></i>").join("")}</div>
 <div class="rev-key"><span>计入分析</span><span>本期${c?"合计":"金额"}</span><span>较上期</span></div>
 ${keys.map((key, i) => `<button class="rev-type" data-rev-type="${esc(key)}" aria-pressed="true"><span><i>${icon("Check", 13)}</i>${esc(key)}</span><b></b><span></span></button>`).join("")}
 <small class="rev-caption" role="status"></small></section>
 <section class="rev-rows"><div class="rev-head"><h3></h3><div class="rev-controls">
 <button class="icon-btn" aria-label="前一天" data-rev-step="-1">${icon("ChevronLeft", 16)}</button>
 <button class="icon-btn" aria-label="后一天" data-rev-step="1">${icon("ChevronRight", 16)}</button></div></div>
 <div class="rev-records"></div></section></div>`;
    const plot = find(".rev-plot");
    function point(d) {
      const value = series[d + span - 1],
        x = (100 * (d + span - 1)) / (span - 1),
        y = 100 * (1 - value / peak);
      plot.style.setProperty("--rx", x + "%");
      plot.style.setProperty("--ry", y + "%");
      find(".rev-tip").textContent = `${stamp(d)}  ${money(value)}`;
      find(".rev-tip").style.setProperty("--edge", x + "%");
    }
    function pin(d, notify = true) {
      day = Math.max(1 - span, Math.min(0, d));
      point(day);
      plot.setAttribute("aria-valuemin", 1 - span);
      plot.setAttribute("aria-valuenow", day);
      plot.setAttribute("aria-valuetext", `${date(day)}，${money(series[day + span - 1])}`);
      const entries = rows.filter((r) => r.day === day);
      find(".rev-rows h3").innerHTML =
        `${stamp(day)} ${c?"记录":"入账"}明细 <small>${entries.length} 笔 · ${esc(money(sumAmounts(entries)))}</small>`;
      all("[data-rev-step]", (b) => {
        const next = day + Number(b.dataset.revStep);
        b.disabled = next > 0 || next <= -span;
      });
      if(c && entries.length) find(".rev-records").replaceChildren(...entries.map(r=>controls[r.index]));
      else find(".rev-records").innerHTML =
        entries
          .map(
            (r) => {
              const logo = data
                ? `<span class="mark" aria-hidden="true" style="--color:var(--primary)">${esc([...String(r.client)][0])}</span>`
                : mark(r.client);
              return `<button data-receipt="${esc(r.id)}">${logo}<span><b>${data?esc(r.client):clients[r.client]}</b><small>${r.type} · ${data?esc(r.plan):plans[r.plan].name}</small></span><strong>${money(r.amount)}</strong>${icon("ChevronRight", 14)}</button>`;
            },
          )
          .join("") ||
        `<p>当日没有符合条件的${scope}。<button class="plain" data-rev-reset>查看全部类型</button></p>`;
      // Only records in the selected day and group can have visible commands.
      if(c) props.section.dataset.viewCommands = String(entries.filter(r=>controls[r.index].hasAttribute("data-view-command")).length);
      if (notify) emit("select",{date:date(day),day,span,types:[...included],amount:sumAmounts(entries)});
    }
    function draw(notify = true) {
      const current = ledger.filter((r) => r.day > -span),
        prior = ledger.filter((r) => r.day <= -span && r.day > -2 * span);
      rows = current.filter((r) => included.has(r.type));
      previous = prior.filter((r) => included.has(r.type));
      total = sumAmounts(rows);
      const before = sumAmounts(previous);
      const daily = (list, offset) =>
        Array.from({ length: span }, (_, i) =>
          sumAmounts(list.filter((r) => r.day === i + 1 - span + offset)),
        );
      series = daily(rows, 0);
      const history = daily(previous, -span);
      peak = c ? Math.max(...series,...history)||1 : Math.max(4000, Math.ceil(Math.max(...series, ...history) / 4000) * 4000);
      const line = (values) =>
        values
          .map((v, i) => `${i ? "L" : "M"}${(700 * i) / (span - 1)},${200 - (200 * v) / peak}`)
          .join(" ");
      const shape = line(series);
      find(".rev-current").setAttribute("d", shape);
      find(".rev-area").setAttribute("d", shape + " L700 200H0Z");
      find(".rev-history").setAttribute("d", line(history));
      find(".rev-kpi strong").textContent = money(total);
      find(".rev-kpi > span").innerHTML = percentChange(total, before);
      find(".rev-meta span").textContent = `${stamp(1 - span)} – ${stamp(0)} · ${rows.length} 笔`;
      find(".rev-meta b").textContent = money(before);
      find(".rev-dates").innerHTML = Array.from(
        { length: 4 },
        (_, i) => `<span>${stamp(Math.round((i * (span - 1)) / 3) + 1 - span)}</span>`,
      ).join("");
      find(".rev-y").innerHTML = Array.from(
        { length: 5 },
        (_, i) => `<span>${i === 4 ? 0 : c ? ((peak/4)*(4-i)).toLocaleString("zh-CN",{notation:"compact",maximumSignificantDigits:3}) : (peak / 4000) * (4 - i) + "k"}</span>`,
      ).join("");
      all("[data-rev-span]", (b, i) => {
        const selected = +b.dataset.revSpan === span;
        b.setAttribute("aria-pressed", selected);
        if (selected) b.parentElement.style.setProperty("--ml-index", i);
      });
      find(".rev-delta").innerHTML =
        `<strong>${esc(signed(total - before))}</strong><small>较上期净变化</small>`;
      const bars = root.querySelectorAll(".rev-ratio i");
      all(".rev-type", (b, i) => {
        const k = keys[i],
          on = included.has(k),
          value = sumAmounts(current.filter((r) => r.type === k));
        const diff = value - sumAmounts(prior.filter((r) => r.type === k));
        b.setAttribute("aria-pressed", on);
        b.querySelector("b").textContent = money(value);
        b.lastElementChild.textContent = signed(diff);
        b.lastElementChild.dataset.sign = Math.sign(diff);
        bars[i].style.width = on && total ? (100 * value) / total + "%" : "0%";
      });
      find(".rev-caption").textContent =
        included.size === keys.length
          ? "取消勾选可单独核对某类"+scope+"。"
          : "仅统计" + keys.filter((k) => included.has(k)).join("、") + "，可恢复全部类型。";
      find("[data-rev-all]").disabled = included.size === keys.length;
      pin(day, notify);
    }
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      // Some browsers do not focus a clicked button. Keep the receipt as the dialog return target.
      if (b.hasAttribute("data-receipt")) return b.focus({ preventScroll: true });
      if (b.hasAttribute("data-rev-step")) return pin(day + Number(b.dataset.revStep));
      if (b.dataset.revSpan) span = +b.dataset.revSpan;
      else if (b.hasAttribute("data-rev-all") || b.hasAttribute("data-rev-reset"))
        keys.forEach((k) => included.add(k));
      else if (b.dataset.revType) {
        const key = b.dataset.revType;
        if (included.has(key) && included.size === 1) {
          find(".rev-caption").textContent = "请至少保留一种"+scope+"类型。";
          return;
        }
        if (included.has(key)) included.delete(key);
        else included.add(key);
      } else return;
      draw();
      if (b.hasAttribute("data-rev-reset")) plot.focus({ preventScroll: true });
    },{signal:events.signal});
    const dateAt = (e) => {
      const rect = plot.getBoundingClientRect();
      return (
        Math.round(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)) * (span - 1)) +
        1 -
        span
      );
    };
    plot.onpointermove = (e) => {
      if (e.pointerType !== "touch" || plot.hasPointerCapture(e.pointerId)) point(dateAt(e));
    };
    plot.onpointerleave = () => point(day);
    plot.onpointerdown = (e) => {
      if (e.isPrimary && e.button === 0) {
        plot.setPointerCapture(e.pointerId);
        point(dateAt(e));
      }
    };
    plot.onpointerup = (e) => {
      if (plot.hasPointerCapture(e.pointerId)) pin(dateAt(e));
    };
    plot.onpointercancel = plot.onlostpointercapture = () => point(day);
    plot.onkeydown = (e) => {
      const target = {
        ArrowLeft: day - 1,
        ArrowDown: day - 1,
        ArrowRight: day + 1,
        ArrowUp: day + 1,
        Home: 1 - span,
        End: 0,
      }[e.key];
      if (target !== undefined) {
        e.preventDefault();
        pin(target);
      }
    };
    draw(false);
    return () => {
      events.abort();
      plot.onpointermove = plot.onpointerleave = plot.onpointerdown = plot.onpointerup = null;
      plot.onpointercancel = plot.onlostpointercapture = plot.onkeydown = null;
    };
  }
  function bind() {
    const lab = document.querySelector("#jump-motion");
    const buttons = lab.querySelectorAll("[data-ml-scene]");
    const panels = lab.querySelectorAll(".ml-screen");
    const current = new URL(location.href).searchParams.get("case");
    const activate = (key, save = false) => {
      const index = Math.max(
        0,
        scenes.findIndex((s) => s[0] === key),
      );
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", index === i));
      lab.querySelector(".ml-scenes").style.setProperty("--ml-index", index);
      panels.forEach((root, i) => {
        root.hidden = i !== index;
        if (i === index && !root.firstChild)
          [mountRevenue, orbitSpaceLab.mount, orbitCashLab.mount][i](root);
      });
      if (save && location.search.includes("tool=motion")) {
        const u = new URL(location.href);
        u.searchParams.set("case", key);
        try {
          history.replaceState(history.state, "", u);
        } catch {}
      }
    };
    buttons.forEach((b) => (b.onclick = () => activate(b.dataset.mlScene, true)));
    activate(current);
  }
  const render =
    () => `<div class="ml-scenes ml-toggle" role="group" aria-label="业务场景">${scenes.map(([key, label, glyph]) => `<button data-ml-scene="${key}" aria-controls="ml-${key}">${icon(glyph, 16)}${label}</button>`).join("")}</div>
 ${scenes.map(([key, name]) => `<section id="ml-${key}" aria-label="${name}" class="ml-screen" hidden></section>`).join("")}`;
  function renderItem(id) {
    const [key,name] = scenes.find(([key]) => id==="motion-"+key);
    return `<section id="ml-${key}" aria-label="${name}" class="ml-screen"></section>`;
  }
  function bindItem(section,id) {
    const index = scenes.findIndex(([key]) => id==="motion-"+key);
    const props = typeof originalProps === "undefined" ? {} : originalProps;
    const emit = typeof originalEmit === "function" ? originalEmit : () => {};
    return [mountRevenue, orbitSpaceLab.mount, orbitCashLab.mount][index](section.querySelector(".ml-screen"),props,emit);
  }
  const items = scenes.map(([key,title,icon])=>({
    id:"motion-"+key,title,icon,keywords:"场景动效 "+title,
  }));
  if(typeof originalProps!=="undefined" && Object.hasOwn(originalProps,"content")){
    let data;
    return portableView(originalProps,(id,c,{command,text,records,key})=>{
      const iso=d=>typeof d==="string"&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
      if(id!=="motion-revenue"||!key(c.label)||!iso(c.asOf)||![7,14,30].includes(c.span)||!Array.isArray(c.rows)||
        c.complete===false||c.additive===false||c.mixedCurrency)throw TypeError("需要同一口径的完整本期和上期日明细");
      const rows=records(c.rows.map(r=>({...r,label:r?.title??r?.label})));
      if(!rows.length)return '<section role="status">暂无记录</section>';
      const keys=new Set(rows.map(r=>r.group));
      if(keys.size>6 || [...keys].some(k=>typeof k!=="string"||!key(k)))throw TypeError("请提供至多六组的完整数据");
      const ledger=rows.map((r,index)=>{
        const day=(Date.parse(r.time)-Date.parse(c.asOf))/86400000;
        if(!iso(r.time)||day>0||day<=-2*c.span||!Number.isFinite(r.value)||r.value<0)
          throw RangeError("日期或读数超出范围");
        return {day,index,amount:r.value,id:r.id,client:String(r.label),plan:String(r.id),type:r.group};
      });
      data={rows:ledger,asOf:c.asOf};
      const buttons=rows.map(r=>{
        const a=r.action?.readOnly===true&&c.navigate!==false?command(r):null;
        return `<button data-host-entry ${a?.attrs??'type="button" tabindex="-1" style="cursor:default"'}>
         <span class="mark" aria-hidden="true" style="--color:var(--primary)">${text([...String(r.label)][0])}</span>
         <span><b>${text(r.label)}</b><small>${text(r.group)} · ${text(r.id)}</small></span>
         <strong>${text(r.value)} ${text(c.unit)}</strong>${a?icon("ChevronRight",14):""}</button>`;
      });
      return `<section id="ml-revenue" aria-label="${text(c.label)}" class="ml-screen" data-host-chart><div hidden>${buttons.join("")}</div></section>`;
    },section=>{
      const el=section.querySelector("[data-host-chart]");
      if(el)return mountRevenue(el,{content:originalProps.content,data,span:originalProps.content.span,section});
    });
  }
  return { render, bind, items, renderItem, bindItem };
})();
