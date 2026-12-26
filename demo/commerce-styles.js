// Presentation only. The order ledger and all event targets belong to commerce.js.
function commerceStylePreview(root) {
  const html = document.documentElement;
  let series, split = 62;
  function draw() {
    const svg = root.querySelector(".plot > svg");
    if (!svg || !series) return;
    const {now, before, X, Y, metric} = series;
    const style = getComputedStyle(html);
    const curve = metric===1 ? "linear" : style.getPropertyValue("--chart-curve").trim();
    const points = values => values.map((v,i)=>v==null ? null : [X(i),Y(v)]);
    const current = points(now);
    const line = svg.querySelector("path[stroke]:not([stroke-dasharray])");
    if (line) {
      line.setAttribute("d",chartPath(current,curve));
      // Close each known interval to the baseline separately. No interpolation across missing averages.
      let area = "", run = [];
      for (const point of [...current,null]) {
        if (point) run.push(point);
        else if (run.length) {
          area += chartPath(run,curve) + " L"+run.at(-1)[0]+",200 L"+run[0][0]+",200Z ";
          run=[];
        }
      }
      svg.querySelector("path[fill]").setAttribute("d",area);
    } else {
      const width = 10*parseFloat(style.getPropertyValue("--chart-bar"))/now.length;
      const radius = parseFloat(style.getPropertyValue("--chart-radius"));
      const centers = current.filter(Boolean);
      svg.querySelectorAll("rect").forEach((bar,i)=>{
        bar.setAttribute("x",centers[i][0]-width/2);
        bar.setAttribute("width",width);
        bar.setAttribute("rx",Math.min(radius,width/2));
      });
    }
    svg.querySelector("path[stroke-dasharray]")?.setAttribute("d",chartPath(points(before),curve));
  }

  function dial(pct) {
    return `<svg aria-hidden="true" class="shop-dial" viewBox="0 0 80 80" fill="none" stroke-width="7">
      <circle cx="40" cy="40" r="31" stroke="var(--hairline)"/>
      <circle cx="40" cy="40" r="31" pathLength="100" stroke-dasharray="${pct} 100" stroke="var(--accent)" transform="rotate(-90 40 40)"/>
      <circle cx="40" cy="40" r="38" pathLength="100" stroke-width="3" stroke-dasharray=".5 4.5" stroke="var(--muted)"/>
    </svg>`;
  }

  // Same day bins and channel filter as the sales chart, even if it is showing order counts.
  function daily(rows, days) {
    const bins = Array(days).fill(0);
    for (const {d,amount} of rows) bins[d-60+days]+=amount;
    const max = Math.max(1,...bins);
    return `<span class="shop-daily" aria-hidden="true">${bins.map(v=>`<i style="height:${v*100/max}%"></i>`).join("")}</span>`;
  }

  function divider(grid) {
    const grip = document.createElement("div");
    // Do not let either column become narrower than its data and tools.
    const limits=()=>[Math.max(54,Math.ceil(50200/grid.clientWidth)),Math.min(70,Math.floor((grid.clientWidth-341)*100/grid.clientWidth))];
    grip.className="shop-divider";
    grip.tabIndex=0;
    grip.setAttribute("role","separator");
    grip.setAttribute("aria-orientation","vertical");
    grip.setAttribute("aria-label","左右面板宽度");
    grip.setAttribute("aria-description","左右方向键调整宽度，回车或双击还原");
    grip.title="拖动或用方向键调宽，双击还原";
    function set(value) {
      if (!grip.getClientRects().length) return;
      const [min,max]=limits();
      split=Math.min(max,Math.max(min,Math.round(value)));
      grid.style.setProperty("--split",split+"%");
      grip.setAttribute("aria-valuemin",min);
      grip.setAttribute("aria-valuemax",max);
      grip.setAttribute("aria-valuenow",split);
    }
    let initial, pointer;
    grip.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0) return;
      initial=split;
      pointer=e.pointerId;
      grip.setPointerCapture(e.pointerId);
    };
    grip.onpointermove=e=>{
      if (!grip.hasPointerCapture(e.pointerId)) return;
      const box=grid.getBoundingClientRect();
      set((e.clientX-box.left)*100/box.width);
    };
    grip.onpointercancel=()=>set(initial);
    grip.onlostpointercapture=()=>{ pointer=undefined; };
    grip.ondblclick=()=>set(62);
    grip.onkeydown=e=>{
      if (e.key==="Escape" && pointer!=null) {
        grip.releasePointerCapture(pointer);
        set(initial);
        e.stopPropagation();
      }
      else if (e.key==="ArrowLeft" || e.key==="ArrowRight") set(split+(e.key==="ArrowLeft"?-2:2));
      else if (e.key==="Enter" || e.key==="Home" || e.key==="End") set({Enter:62,Home:54,End:70}[e.key]);
      else return;
      e.preventDefault();
    };
    grid.append(grip);
    set(split);
    resize.disconnect();
    resize.observe(grid);
    resize.observe(grip);
    refresh=()=>set(split);
  }

  let refresh;
  const resize=new ResizeObserver(()=>refresh?.());
  // Repaint only the marks when the lab changes the presentation. Keep focus,
  // open dialogs, scroll positions, pending orders and filters in place.
  new MutationObserver(()=>{draw(); refresh?.();}).observe(html,{
    attributes:true, attributeFilter:["data-style","data-lab-expression"]
  });
  return {
    daily, dial,
    plot(data) { series=data; },
    mount() {
      resize.disconnect();
      refresh=null;
      const grid = root.querySelector(".dashboard");
      if (grid) {
        divider(grid);
        const table=grid.querySelector(".recent table");
        if (!table) return;
        const rows=document.createElement("div");
        rows.className="shop-recent-rows";
        table.replaceWith(rows);
        rows.append(table);
      }
      if (html.hasAttribute("data-lab-frame")) draw();
    },
  };
}
