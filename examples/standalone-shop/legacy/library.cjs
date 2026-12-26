// Both the offline composer and the CLI consume the registered component contracts.
(function () {
  "use strict";
  const node = typeof module !== "undefined" && module.exports;
  const catalog = node ? require("./manifest.json") : globalThis.OrbitUI.catalog;
  const byId = new Map(catalog.map(c=>[c.id,c]));
  const editable = new Set(["switch","money","range","stepper","batch","action"]);
  // Mapping hints are not formulas. Aggregation, joins, clocks and access
  // belong to the host. Never infer row keys from human-readable labels.
  const adapters={
    trend:"items 用观测键、日期标签和指标值，缺测传 null。明细记录键不等于汇总点键。",
    ranking:"items 按分组键映射 label 和 value，排序按业务口径。",
    distribution:"items 使用同一分母，核对缺项和单位后再显示占比。",
    metric:"value 取同一查询的汇总结果。previous 只传可比基期。",
    period:"将业务日边界转换为 value、min、max。应用后重查同范围数据。",
    pagination:"total 取筛选后总量。服务端已分页时仅更新查询参数，不重复切片。无总数则沿用游标。",
    "data-table":"columns 用允许显示的字段，rows.id 用真实记录键，保留原有排序和行操作。",
    routes:"按两个站点键归组，分别汇总 outbound 和 inbound。未观测的方向不要补零。",
    "route-map":"stations 传统一坐标，from 和 to 用站点键。需要底图、导航时接原有地图服务。",
    capacity:"按当前层级提供 capacity 与 available。单件匹配另传 demand。",
    slots:"按业务时区划分时段。items.value 用已核准的分时量，按时段键查询来源。",
    resources:"group 取房间或区组，position 取位置，status 保留业务原文。精确平面图另接布局。",
    location:"levels 对应层级，path 保留同名地点的完整路径。",
    occupancy:"同一时区传 start、end 和 now。预计释放传 estimated，时间不完整时仅显示状态。",
    board:"columns 使用授权阶段字典，items.column 关联阶段键。仅选择，移动需另接业务校验。",
    gantt:"按项目隔离任务键，start 和 end 传业务日期。精确到时分的调度不能截成日期。",
    dependencies:"dependsOn 使用同一项目的前置任务键。缺失或循环依赖先核对。",
    workload:"columns 为时段，values 与 limit 使用相同单位与日历。",
    steps:"以批次和步骤键定位，按已知顺序给 items，耗时换算成 ms。",
    receipt:"按批次与步骤查回执，input、output 仅传脱敏文本。提交与重试另接业务接口。",
    allocation:"按账户与币种隔离。budget、allocated、committed 统一金额单位。",
    objects:"传当前可见范围的 items，跨页检索由宿主查询。",
    timeline:"按真实时间提供 items，id 取事件键，禁止用数组下标。",
  };
  function select(plan) {
    const {brief, design, permission, pageLayout} = plan;
    const f = brief.fields;
    const field = key => f[key] && !(brief.scope==="self" && f[key]===f.owner);
    const available = keys => keys.every(field) && new Set(keys.map(k=>f[k])).size===keys.length;
    const items=[], unmatched=[];
    function add(id, keys, reason, reference) {
      const c=byId.get(id);
      if (!c || !available(keys)) return false;
      if (items.some(x=>x.id===id)) return true;
      const bindings=Object.fromEntries(keys.map(k=>[k,f[k]]));
      const readOnly=permission==="read" && editable.has(id);
      items.push({id, name:c.name, exportName:c.exportName, group:c.group, bindings, props:c.props,
        reason, readOnly, reference:reference||null, adapt:adapters[id]||c.description});
      return true;
    }
    const single=brief.component;
    const mode=pageLayout.mode;
    const explicit=single && catalog.find(c=>c.id===single.name || c.name===single.name);
    // A reference group is not an implementation. Match concrete capabilities only.
    for (const ref of design.reuse.items) {
      const keys=Object.keys(ref.bindings).filter(field);
      let c=ref.example.includes("&") && catalog.find(x=>x.references.includes(ref.example));
      if (ref.example==="cards&item=dc-wait") c=byId.get("slots");
      if (ref.example==="charts" && keys.includes("metric") && keys.length>1)
        c=byId.get(design.chart.kind==="distribution"?"distribution":"ranking");
      if (ref.example==="cards&item=dc-money") c=byId.get("summary-card");
      if (single && explicit && explicit!==c) continue;
      if (!c || keys.length!==Object.keys(ref.bindings).length || !add(c.id,keys,ref.apply,ref.example))
        unmatched.push(ref.example);
    }
    const keyOf = (...keys) => keys.find(field);
    const key=keyOf("order","record","customer","candidate","product","resource","station","run","project");
    if (single) {
      if (!items.length) {
        const generic={switch:"switch",command:"action",tag:"status",loading:"progress",batch:"batch",range:"range"};
        const id=explicit?.id || generic[single.kind];
        // A named data visualisation still needs its actual source relation.
        if (id && (byId.get(id).group==="controls" || ["batch","feedback"].includes(id))
          && (!["period","multi-select"].includes(id) || !explicit))
          add(id,[], "只替换当前控件。核对已有值、事件和权限。");
      }
    } else {
      const page=items.find(x=>x.id==="pagination");
      if (page) {
        const keys=Object.keys(page.bindings);
        add("data-table",keys,"按原始记录键展示明细，分页交给同一查询。");
        if (mode==="table") add("search",keys,"搜索变化时回到第一页。");
      }
      if (mode==="table" && key && !page) {
        add("data-table",[key],"逐条核对当前可见记录。");
        if (brief.intent==="lookup") add("search",[key],"保留查询条件，搜索后重取记录。");
        if (brief.volume==="large") add("pagination",[key],"长列表提供页码，未知总量沿用游标。");
      }
      if (mode==="comparison" && items.some(x=>["trend","ranking","distribution"].includes(x.id)))
        add("metric",["metric"],"复用当前范围已确认的汇总值，未给出汇总时跳过。");
      if (mode==="board" && key) add("board",[key,"stage"],"按记录键和真实阶段分列。");
      if (mode==="time" && key && !items.some(i=>i.id==="occupancy"))
        add("gantt",[key,"start","end"],"按日期对齐已知起止区间，保留原始边界。");
      if (mode==="queue" && key) {
        add("objects",[key],"按稳定标识选择队列对象。");
        const state=keyOf("alert","stage");
        if (state) add("status",[key,state],"按接口状态区分待办与异常。");
        add("timeline",["record","time","thread"],"按对象展开同一会话历史。");
      }
      if (mode==="profiles" || mode==="hub" || mode==="board") {
        const object=keyOf("customer","candidate","site","resource");
        if (object) add("objects",[object],"选择一个对象，联动该对象详情。");
      }
      if (["profiles","board"].includes(mode)) add("timeline",["record","time","thread"],"按实际跟进记录查看历史。");
      if (mode==="monitor") {
        const target=keyOf("station","record","resource");
        if (target) add("status",[target,"alert"],"展示对象与告警状态，不能只靠颜色。");
        if (design.chart.kind==="line") add("trend",["time","metric"],"查看工位的时序变化。");
      }
      if (mode==="shift") add("timeline",["record","deadline","stage"],"按截止时间核对待处理的记录。");
      if (mode==="gallery") add("objects",["project","version"],"检索并切换项目版本。");
    }
    const ids=items.map(i=>i.id);
    return {items, unmatched:[...new Set(unmatched)], permission, style:design.style.key,
      command:ids.length?'node "$HOME/.codex/skills/saas-ui-composer/scripts/library.js" add '+ids.join(" ")+" --out ./src/orbit-ui":null,
      imports:ids.length?'import { '+items.map(i=>i.exportName).join(", ")+' } from "./orbit-ui/index.mjs";\nimport "./orbit-ui/style.css";':null};
  }
  if (!node) { globalThis.OrbitLibrary={select,catalog}; return; }
  const fs=require("node:fs"), path=require("node:path");
  const source=__dirname;
  function requireItem(id) {
    if (!byId.has(id)) throw Error("未注册的组件 " + id + "，请用 list 查看。");
    return byId.get(id);
  }
  // Copies are project-owned. Only extend a directory whose managed files
  // still match their previous contents. No overwrite of host modifications.
  function addTo(ids, directory) {
    if (!directory || !ids.length) throw Error("请指定组件及 --out 目录");
    ids.forEach(requireItem);
    const dest=path.resolve(directory);
    if (dest===source || dest.startsWith(source+path.sep)) throw Error("请选择独立的目标目录");
    const info=path.join(dest,"orbit-ui.json");
    const read=file=>fs.readFileSync(path.join(source,file),"utf8");
    const checked=file=>{
      const name=path.join(dest,file);
      try { if (!fs.lstatSync(name).isFile()) throw Error("请避开非普通文件 " + name); }
      catch(e){ if (e.code==="ENOENT") return null; throw e; }
      return fs.readFileSync(name,"utf8");
    };
    const prev=checked("orbit-ui.json");
    const managed=prev===null?null:JSON.parse(prev);
    if (managed && (managed.format!==1 || !Array.isArray(managed.ids))) throw Error("无法识别原有组件清单");
    const selected=[...new Set([...(managed?.ids||[]),...ids])].sort().map(requireItem);
    const groups=[...new Set(selected.map(x=>x.group))].sort();
    const files={"core.mjs":read("core.mjs"),"registry.mjs":read("registry.mjs"),"LICENSE":read("LICENSE")};
    const lines=['import { createLibrary } from "./registry.mjs";'];
    for (const group of groups) {
      files[group+".mjs"]=read(group+".mjs");
      const names=selected.filter(x=>x.group===group).map(x=>x.exportName);
      lines.push(`import { ${names.join(", ")} } from "./${group}.mjs";`,`const ${group} = { ${names.join(", ")} };`);
    }
    lines.push("export { "+selected.map(x=>x.exportName).join(", ")+" };",
      "export const { mount, components, catalog } = createLibrary({"+groups.join(", ")+"});");
    files["index.mjs"]=lines.join("\n")+"\n";
    files["style.css"]=["core",...groups].map(g=>read(g+".css")).join("\n");
    const hash=body=>require("node:crypto").createHash("sha256").update(body).digest("hex");
    const hashes=Object.fromEntries(Object.entries(files).map(([key,value])=>[key,hash(value)]));
    files["orbit-ui.json"]=JSON.stringify({format:1,ids:selected.map(x=>x.id),hashes},null,2)+"\n";
    const changes=[];
    for (const [file,value] of Object.entries(files)) {
      const old=checked(file);
      if (old===value) continue;
      if (old!==null && file!=="orbit-ui.json" && managed?.hashes?.[file]!==hash(old))
        throw Error("目标文件已有本地改动，未写入。请选择新目录或先合并 " + file);
      changes.push([file,value,old===null]);
    }
    fs.mkdirSync(dest,{recursive:true});
    for (const [file,body,fresh] of changes) fs.writeFileSync(path.join(dest,file),body,{flag:fresh?"wx":"w"});
    return {directory:dest, ids:selected.map(x=>x.id), files:changes.map(([key])=>key)};
  }
  function main(args) {
    const cmd=args.shift();
    if (cmd==="list") return catalog.map(c=>[c.id,c.name,c.group,c.description].join("\t")).join("\n");
    if (cmd==="inspect") return requireItem(args[0]);
    function option(name) {
      const i=args.indexOf(name);
      if (i<0) return;
      if (!args[i+1] || args[i+1].startsWith("--")) throw Error("缺少 "+name+" 参数");
      return args.splice(i,2)[1];
    }
    const out=option("--out"), file=option("--brief");
    if (cmd==="add" || cmd==="plan") {
      if (file && args.length) throw Error("请选择简报或组件 ID 其中一种");
      const plan=file && select(require("../../../saas-ui-composer/scripts/compose.js").compose(JSON.parse(fs.readFileSync(file==="-"?0:file,"utf8"))));
      if (cmd==="plan" && plan) return plan;
      if (cmd==="add") return addTo(plan?plan.items.map(i=>i.id):args,out);
    }
    throw Error("node scripts/library.js list | inspect <id> | plan --brief <json> | add <ids... 或 --brief json> --out <目录>");
  }
  module.exports={select,catalog,addTo};
  if (require.main===module) {
    try {
      const result=main(process.argv.slice(2));
      console.log(typeof result==="string"?result:JSON.stringify(result,null,2));
    } catch(e) { console.error(e.message); process.exitCode=1; }
  }
})();
