// Each preview is scoped to its own ShadowRoot, even in the offline file.
const gallery = {
  items: OrbitUI.catalog.filter(c=>c.group==="business").map(c=>({...c,title:c.name})),
  render() {
    return '<div class="business-samples">'+this.items.map(c=>
      `<article id="${c.id}" tabindex="-1"><h3>${c.name}</h3><div data-sample="${c.id}"></div><output aria-live="polite"></output></article>`
    ).join("")+'</div>';
  },
  bind(group) {
    const cleanup=[];
    for (const host of group.querySelectorAll("[data-sample]")) {
      const id=host.dataset.sample;
      if (this.items.some(item=>item.id===id && item.workflow)) {
        const instance=workflowPreview(id)(host);
        cleanup.push(()=>instance.destroy());
        continue;
      }
      const props=controlDemo(id) || plotDemo(id);
      if (id==="ui-ranking") props.picture=key=>`<svg class="product-image" aria-hidden="true" viewBox="0 0 100 100"><use href="#item${key}"/></svg>`;
      const root=host.attachShadow({mode:"open"});
      root.innerHTML="<style>"+styles+"</style>"+(id==="ui-ranking"?artwork():"")+"<div></div>";
      const surface=root.lastElementChild;
      const report=host.nextElementSibling;
      const label=value=>value===-1?"全部":value;
      surface.innerHTML=template(id,props);
      surface.querySelector("#feedback")?.classList.add("preview");
      cleanup.push(listen(surface,id,props,(type,info)=>{
        let text="";
        if(type==="select")text="已选择 "+info.id;
        if(type==="change"){
          const field=props.select||props;
          const item=props.items?.find(i=>i.value===info.value)?.label;
          text=info.action ? "已切换显示方式" : String(item||field.choices?.[info.value]||label(info.value)||"");
        }
        if(type==="open")text="已请求查看明细";
        if(type==="request"||type==="navigate")text="已请求"+(props.actions?.find(a=>a.action===info.action)?.label||"查看");
        if(id==="ui-matrix"&&type==="input")text=info.valid?"合计 "+info.total:"请检查数量";
        if(id==="ui-field"&&type==="input")text=info.valid?"当前输入 "+info.value:"请检查单价";
        if(type==="reset")text="已重置";
        if(type==="clear")text="已移除筛选";
        report.textContent=text;
      }));
    }
    return ()=>cleanup.forEach(dispose=>dispose());
  }
};
