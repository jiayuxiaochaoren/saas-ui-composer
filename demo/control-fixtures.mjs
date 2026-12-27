// Reference-page props only. The portable controls have no sample order data.
export function controlDemo(id) {
  const stages = ["待发货", "配送中", "已完成"];
  const status = stage => ({ stage, label: stages[stage] });
  switch (id) {
    case "ui-field":
      return { name:"unitPrice", type:"money", label:"采购单价（元）", value:59.5, min:0, required:true };
    case "ui-matrix":
      return { label:"各仓分配数量", editable:true, minTotal:1, dimensions:[
        {name:"north",label:"北仓",value:15},{name:"east",label:"东仓",value:0},
        {name:"south",label:"南仓",value:24}] };
    case "ui-actions":
      return { label:"质检操作", actions:[
        {action:"view",label:"查看原单",readOnly:true},{action:"return",label:"退回返工"},
        {action:"pass",label:"合格入库",primary:true}] };
    case "ui-search":
      return { id: "query", label: "订单号、商品或买家", value: "" };
    case "ui-select":
      return { id: "stage", label: "订单状态", all: "全部状态", choices: stages, value: -1 };
    case "ui-segment":
      return {
        action: "days", label: "统计周期", value: 30,
        items: [7, 14, 30].map(value => ({ value, label: "近 " + value + " 天" })),
      };
    case "ui-filters":
      return {
        search: controlDemo("ui-search"),
        select: controlDemo("ui-select"),
        chips: [
          { value: "day", label: "11/30", ariaLabel: "移除日期筛选" },
          { value: "product", label: "Block S", ariaLabel: "移除商品筛选" },
        ],
      };
    case "ui-status":
      return status(0);
    case "ui-table":
      return {
        label: "最新订单", brief: true,
        rows: [
          { id: "S31267", sku: "Block S", qty: 1, buyer: "唐宁", channel: "品牌官网", time: "11/30 23:00", amount: "¥559", stage: 0 },
          { id: "S31266", sku: "Deck 33", qty: 1, buyer: "田欣", channel: "品牌官网", time: "11/30 21:45", amount: "¥1,299", stage: 0 },
          { id: "S31265", sku: "Arc 01", qty: 2, buyer: "麦琳", channel: "微信小店", time: "11/30 21:16", amount: "¥1,798", stage: 0 },
          { id: "S31264", sku: "Block S", qty: 1, buyer: "顾时雨", channel: "线下门店", time: "11/30 21:02", amount: "¥559", stage: 2 },
        ],
        columns: [
          { label: "订单号", action: "order", text: row => "#" + row.id },
          { label: "商品", className: "sku-cell", headerClass: "", renderHTML: (row, i, { esc }) =>
            `<span class="sku">${esc(row.sku)}<small>×${esc(row.qty)}</small></span>` },
          { label: "买家", key: "buyer", className: "buyer-cell" },
          { label: "渠道", key: "channel", className: "channel-cell" },
          { label: "付款时间", key: "time" },
          { label: "实付金额", key: "amount" },
          { label: "订单状态", renderHTML: (row, i, { render }) => render("ui-status", status(row.stage)) },
          { ariaLabel: "查看订单", renderHTML: (row, i, { icon }) => icon("caret-right", 15) },
        ],
      };
    case "ui-detail":
      return {
        title: "#S31267",
        item: { name: "Block S", description: "便携蓝牙音箱 · 日落橙", status: status(0) },
        fields: [
          ["买家", "唐宁"], ["销售渠道", "品牌官网"], ["付款时间", "2026-11-30 23:00"],
          ["单价 × 数量", "¥559 × 1"], ["实付金额", "¥559"],
        ],
        note: "演示订单 · 只读，当前无法更改订单状态。",
      };
    case "ui-feedback":
      return { text: "已生成 CSV · 627 单 · ¥493,497", duration: 0 };
  }
}
