// Source split shared with SONO's original and rearranged editions. Emit native ES
// modules for consumers, and a synchronous offline entry for the Orbit reference.
module.exports = ({get,part,head}) => {
  const list = [
    ["search","搜索框","业务检索 关键字 search"],
    ["select","单选下拉框","状态 渠道 select"],
    ["segment","分段选择器","期间 快捷 范围 排序 tabs"],
    ["status","状态标签","订单 标签 阶段 badge"],
    ["filters","筛选工具栏","条件 检索 重置 filter"],
    ["table","数据表格","订单 列表 行键 明细 table"],
    ["detail","详情弹窗","查看 确认 dialog"],
    ["field","原生表单字段","文本 日期 金额 数量 单价 校验 input form"],
    ["matrix","多维数量组","规格 分配 数量 合计 明细 库位 matrix"],
    ["actions","业务操作组","多操作 办理 关联记录 申请 回执 actions"],
    ["feedback","操作反馈","完成 提示 toast"],
    ["progress","分段进度条","履约 完成率 计量 占用率"],
    ["trend","双期趋势图","折线图 柱状图 时间序列 环比 对照 下钻"],
    ["donut","环形占比图","渠道 构成 分布 环图 donut"],
    ["ranking","商品排行榜","销售额 排名 贡献 数量 排序 热销商品"]
  ];
  const entries = list.map(([key,name,keywords]) => ({
    id:"ui-"+key,name,keywords,group:"business",icon:"Blocks",
    exportName:"ui"+key[0].toUpperCase()+key.slice(1),references:["business&item=ui-"+key]
  }));
  for (const [id,name,keywords,exportName] of [
    ["ui-document","单据录入","表头 动态明细 联动校验 草稿 提交","uiDocument"],
    ["ui-master-detail","主从核对","台账 记录 明细 选择 详情","uiMasterDetail"],
    ["ui-work-queue","连续办理","队列 审核 批量 动作 回执","uiWorkQueue"],
    ["ui-allocation","规格分配","需求 库存 缺口 尺码 可用量 拣配","uiAllocation"],
    ["ui-trace","关联追溯","关联单据 历史 金额 记录 返回","uiTrace"]
  ]) entries.push({id,name,keywords,group:"business",workflow:true,dependencies:["ui-table","ui-detail","ui-field","ui-select","ui-status","ui-matrix","ui-actions"],icon:"Blocks",exportName,references:["business&item="+id]});
  const shell=get("examples/sono/shell.js");
  const scene=part(shell,"/* MIT License","// The pager owns");
  const hint=part(get("examples/sono/chart-hint.js"), "window.placeChartHint","// Delegation")
    .replace("window.placeChartHint","const placeHint");
  const base=get("examples/sono/shell.css").split("/* Opt-in native switch")[0];
  const rules=get("examples/sono/commerce.css").split("#scene :is(h1")[1];
  const layout=get("examples/sono/layout.css");
  const css=[base,"#scene :is(h1"+rules,layout,get("demo/business-surface.css"),get("demo/commerce-workflow.css"),get("demo/commerce-editors.css")].join("\n");
  // Share the exact finite day/ISO arithmetic and keyboard grid with ck-period.
  const choice=get("demo/choice-kit.js");
  const editors=get("demo/commerce-editors.mjs").replace("/* @orbit-calendar */",
    part(choice,"  const seq =", "  const bookingTimes =")+part(choice,"  const dayMs =", "  const quarter ="));
  const core=[scene,hint,get("demo/commerce-controls.mjs"),get("demo/commerce-plots.mjs"),editors,get("demo/commerce-kit.mjs")].join("\n");
  const surface=get("demo/metric-surface.mjs").replace("/* @orbit-card-skin */",get("demo/card-surfaces.css"));
  const source="export const styles="+JSON.stringify(css)+";\n"+core+"\n"+surface;
  // Run the same isolated library in the offline preview, with examples kept
  // outside consumer props. No network, dynamic imports or runtime evaluation.
  const workflows=get("saas-ui-composer/components/workflows.mjs").replace(/^import .*$/m,"");
  const preview=[
    "const workflowPreview=(()=>{const business={styles,create,bindBusinessForm};return (()=>{",
    get("saas-ui-composer/components/original/shared.mjs"),
    get("saas-ui-composer/components/original/runtime.mjs").replace(/^import .*$/m,""),
    "const workflowPack=(()=>{",workflows,"return {createWorkflows,workflowExample};})();",
    "const kit=createLibrary(OrbitUI.catalog.filter(c=>c.group==='business'),{business,workflowPack});",
    "return id=>host=>kit.mount(id,host,workflowPack.workflowExample(id));})();})();"
  ].join("\n");
  const gallery=[source,preview,get("examples/sono/products.mjs"),get("demo/control-fixtures.mjs"),get("demo/plot-fixtures.mjs"),get("demo/business-gallery.mjs")].join("\n").replace(/^export /gm,"");
  return {
    entries, module:head+source,
    gallery:head+"const orbitBusiness=(()=>{\n"+gallery+"\nreturn gallery;\n})();"
  };
};
