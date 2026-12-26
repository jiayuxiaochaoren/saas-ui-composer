// An independent consumer. Only the selected original modules and local styles are needed.
import {catalog,mount} from "./ui/index.mjs";
import {palettes} from "./ui/original/shared.mjs";
const groups={tactile:"开关与滑块",precision:"精细输入",choice:"选择与排期",flow:"操作与反馈",featured:"业务卡片",cards:"展示卡片",actions:"按钮与标签",operations:"物流调度",resources:"空间与资源",prism:"AI Agent",weft:"项目协作",loading:"加载与进度",motion:"场景动效",forms:"表单与筛选",fields:"列表分页",batch:"批量处理",imports:"文件导入",charts:"数据图表",access:"登录与开关",panels:"列表、反馈与图表",icons:"业务图标"};
const main=document.querySelector("main"),menu=document.querySelector("#section"),picker=document.querySelector("#theme");
let mounted=[];
function render(){
  for (const instance of mounted) instance.destroy();
  mounted=[];
  main.replaceChildren();
  menu.replaceChildren();
  const theme=picker.value;
  for(const [key,value] of Object.entries(palettes[theme].tokens)) document.body.style.setProperty("--"+key,value);
  document.documentElement.style.colorScheme=palettes[theme].mode;
  for (const [group,title] of Object.entries({...groups,business:"业务控件"})){
    const items=catalog.filter(c=>c.group===group);
    if(!items.length) continue;
    const section=document.createElement("section");
    section.id="jump-"+group;
    section.innerHTML=`<h2>${title}<small>${items.length} 项</small></h2><div class="grid"></div>`;
    main.append(section);
    menu.add(new Option(title,section.id));
    for (const {id,name} of items){
      const host=document.createElement("div");
      const size=id==="dc-money"||["ui-trend","ui-filters","ui-ranking","ui-table"].includes(id)||["actions","access","imports","charts","batch","motion","forms","fields","icons","panels"].includes(group)?"full":
         ["loading","cards"].includes(group)&&!id.startsWith("card-")?"double":"";
      host.className="item "+size;
      host.id=id;
      host.setAttribute("aria-label",name);
      section.lastChild.append(host);
      const onEvent=(type,data)=>{
        if(type==="select"&&id==="live-timeline") {
          mounted.find(x=>x.element.dataset.orbitItem==="live-event").update({selectedId:data.id});
        }
        if(type==="download"&&data.content){
          const link=document.createElement("a");
          link.href=URL.createObjectURL(new Blob([data.content],{type:data.type}));
          link.download=data.name;
          link.click();
          setTimeout(()=>URL.revokeObjectURL(link.href),1000);
        }
      };
      mounted.push(mount(id,host,{...businessExample(id),theme,surfaceWidth:main.clientWidth,onEvent}));
    }
  }
}
const params=new URLSearchParams(location.search);
for(const [key,{name}] of Object.entries(palettes)){
  if(key!=="ink"&&key!=="glass") picker.add(new Option(name,key));
}
picker.value=Object.hasOwn(palettes,params.get("theme"))?params.get("theme"):"ink";
render();
function jump(){
  const dest=document.getElementById(location.hash.slice(1));
  if(dest) {
    dest.scrollIntoView({block:"start"});
    menu.value=dest.closest("section").id;
  }
}
requestAnimationFrame(jump);
menu.onchange=()=>{history.replaceState(null,"","#"+menu.value);jump()};
picker.onchange=()=>{
  params.set("theme",picker.value);
  history.replaceState(null,"","?"+params+location.hash);
  render();
  jump();
};
let resizeFrame;
addEventListener("resize",()=>{
  cancelAnimationFrame(resizeFrame);
  resizeFrame=requestAnimationFrame(()=>{
    const unit=main.clientWidth*.015+"px";
    for(const {root} of mounted) root.querySelector(".original-root").style.setProperty("--original-unit",unit);
  });
});
addEventListener("hashchange",jump);
addEventListener("scroll",()=>{
  const current=[...main.children].findLast(s=>s.getBoundingClientRect().top<110);
  if(current) menu.value=current.id;
},{passive:true});

// Minimal host data, intentionally outside the portable modules.
function businessExample(id) {
  const items=[{id:"a",label:"品牌官网",sku:"Arc 01",value:640,amount:640,qty:4,orders:3,price:160},
    {id:"b",label:"微信小店",sku:"Block S",value:320,amount:320,qty:4,orders:2,price:80}];
  const select={id:"channel",all:"全部渠道",choices:items.map(i=>i.label)};
  const search={label:"订单号或买家"};
  return ({
    "ui-search":search,"ui-select":select,"ui-filters":{search,select},
    "ui-segment":{value:7,items:[7,14,30].map(value=>({label:"近 "+value+" 天",value}))},
    "ui-status":{stage:1,label:"配送中"},
    "ui-table":{rows:items,columns:[{key:"sku",label:"商品",action:"view"},{key:"qty",label:"件数"}]},
    "ui-detail":{title:"订单详情",fields:[["商品","Arc 01"],["件数",2]]},
    "ui-feedback":{text:"已生成订单明细",duration:0,inline:true},
    "ui-progress":{used:579,total:627},"ui-ranking":{items},"ui-donut":{items},
    "ui-trend":{days:[1,2,3,4,5,6,7].map(id=>({id,label:id+" 日"})),metrics:[{title:"订单数",value:125,values:[12,20,16,24,9,11,33],previous:[16,11,12,5,12,18,21]}]}
  })[id];
}
