// Fixture data stays in the experience center, never in a project copy.
globalThis.OrbitExamples = {
  "data-table": {
    "label": "订单明细",
    "columns": [
      {
        "key": "ref",
        "label": "单号"
      },
      {
        "key": "channel",
        "label": "渠道"
      },
      {
        "key": "amount",
        "label": "实付（元）",
        "numeric": true
      },
      {
        "key": "state",
        "label": "状态"
      }
    ],
    "rows": [
      {
        "id": "1",
        "ref": "SO-0268",
        "channel": "自营商城",
        "amount": 1680,
        "state": "待发货"
      },
      {
        "id": "2",
        "ref": "SO-0267",
        "channel": "小程序",
        "amount": 256,
        "state": "已发货"
      },
      {
        "id": "3",
        "ref": "SO-0266",
        "channel": "线下门店",
        "amount": 924,
        "state": "已完成"
      }
    ]
  },
  "distribution": {
    "label": "订单来源",
    "unit": "单",
    "items": [
      {
        "id": "shop",
        "label": "自营商城",
        "value": 812
      },
      {
        "id": "mini",
        "label": "小程序",
        "value": 534
      },
      {
        "id": "market",
        "label": "第三方平台",
        "value": 326
      },
      {
        "id": "retail",
        "label": "线下门店",
        "value": 152
      }
    ]
  },
  "metric": {
    "id": "orders",
    "label": "本周成交量",
    "value": 1824,
    "unit": "单",
    "previous": 1640,
    "values": [
      166,
      241,
      202,
      309,
      246,
      304,
      356
    ]
  },
  "pagination": {
    "total": 186,
    "page": 5,
    "size": 10,
    "sizes": [
      10,
      20,
      50
    ],
    "label": "订单"
  },
  "ranking": {
    "label": "门店净增会员",
    "unit": "人",
    "items": [
      {
        "id": "xihu",
        "label": "西湖店",
        "value": 482
      },
      {
        "id": "gongshu",
        "label": "拱墅店",
        "value": 362
      },
      {
        "id": "binjiang",
        "label": "滨江店",
        "value": 295
      },
      {
        "id": "xiaoshan",
        "label": "萧山店",
        "value": 186
      },
      {
        "id": "qiantang",
        "label": "钱塘店",
        "value": -57
      }
    ]
  },
  "trend": {
    "label": "商品访问量",
    "unit": "次",
    "items": [
      {
        "id": 1,
        "label": "周一",
        "value": 1860,
        "previous": 1380
      },
      {
        "id": 2,
        "label": "周二",
        "value": 2260,
        "previous": 1570
      },
      {
        "id": 3,
        "label": "周三",
        "value": 2010,
        "previous": null
      },
      {
        "id": 4,
        "label": "周四",
        "value": 2830,
        "previous": 1860
      },
      {
        "id": 5,
        "label": "周五",
        "value": 2640,
        "previous": 2270
      },
      {
        "id": 6,
        "label": "周六",
        "value": 3810,
        "previous": 2580
      },
      {
        "id": 7,
        "label": "周日",
        "value": 3370,
        "previous": 2710
      }
    ]
  },
  "action": {
    "label": "归档项目",
    "tone": "secondary",
    "confirm": "归档后项目会移入历史列表，继续吗？"
  },
  "money": {
    "label": "含税金额",
    "symbol": "¥",
    "value": 1272000,
    "min": 0,
    "max": 5000000
  },
  "multi-select": {
    "label": "客户标签",
    "placeholder": "查找标签",
    "options": [
      {
        "id": 1,
        "label": "企业版"
      },
      {
        "id": 2,
        "label": "续费"
      },
      {
        "id": 3,
        "label": "高意向"
      },
      {
        "id": 4,
        "label": "试用"
      },
      {
        "id": 5,
        "label": "未跟进"
      },
      {
        "id": 6,
        "label": "专业版"
      }
    ],
    "value": [
      1,
      2
    ],
    "max": 3
  },
  "period": {
    "label": "对账期间",
    "min": "2026-11-01",
    "max": "2026-11-30",
    "value": [
      "2026-11-17",
      "2026-11-30"
    ],
    "presets": [
      7,
      14,
      30
    ]
  },
  "progress": {
    "label": "导入订单",
    "value": 16,
    "max": 24,
    "steps": 24
  },
  "range": {
    "label": "客单价",
    "unit": "元",
    "min": 0,
    "max": 2400,
    "step": 50,
    "value": [
      400,
      1700
    ],
    "bins": [
      1,
      2,
      3,
      4,
      5,
      8,
      12,
      9,
      7,
      5,
      6,
      8,
      9,
      6,
      4,
      3,
      4,
      5,
      7,
      6,
      4,
      3,
      2,
      1
    ]
  },
  "search": {
    "label": "搜索客户",
    "placeholder": "搜索客户、合同或编号",
    "value": ""
  },
  "segments": {
    "label": "统计粒度",
    "options": [
      {
        "id": "day",
        "label": "按日"
      },
      {
        "id": "week",
        "label": "按周"
      },
      {
        "id": "month",
        "label": "按月"
      }
    ],
    "value": "week"
  },
  "status": {
    "label": "已结清",
    "tone": "success"
  },
  "stepper": {
    "label": "团队席位",
    "min": 1,
    "max": 50,
    "value": 12,
    "step": 1,
    "unit": "席"
  },
  "switch": {
    "label": "服务到期提醒",
    "description": "到期前 7 天通知负责人",
    "value": true
  },
  "board": {
    "columns": [
      {
        "id": 1,
        "label": "待开始"
      },
      {
        "id": 2,
        "label": "进行中"
      },
      {
        "id": 3,
        "label": "已完成"
      }
    ],
    "selected": "qa",
    "items": [
      {
        "id": "copy",
        "label": "发布说明",
        "column": 1,
        "owner": "马宁",
        "note": "周五前定稿"
      },
      {
        "id": "qa",
        "label": "跨端验收",
        "column": 2,
        "owner": "林悦",
        "status": "待联调",
        "tone": "warning"
      },
      {
        "id": "dev",
        "label": "入口接入",
        "column": 2,
        "owner": "程野",
        "tone": "accent"
      },
      {
        "id": "ux",
        "label": "交互评审",
        "column": 3,
        "owner": "许拓",
        "tone": "success"
      }
    ]
  },
  "capacity": {
    "unit": "床",
    "selected": 5,
    "items": [
      {
        "id": 5,
        "label": "一号楼 · 5 层",
        "capacity": 48,
        "available": 12
      },
      {
        "id": 4,
        "label": "一号楼 · 4 层",
        "capacity": 36,
        "available": 3
      },
      {
        "id": 3,
        "label": "一号楼 · 3 层",
        "capacity": 48,
        "available": 0
      }
    ]
  },
  "dependencies": {
    "selected": "release",
    "items": [
      {
        "id": "design",
        "label": "设计走查",
        "dependsOn": [],
        "status": "已完成",
        "tone": "success"
      },
      {
        "id": "qa",
        "label": "回归验收",
        "dependsOn": [],
        "status": "进行中",
        "tone": "accent"
      },
      {
        "id": "release",
        "label": "灰度上线",
        "dependsOn": [
          "design",
          "qa"
        ],
        "status": "待开始"
      },
      {
        "id": "review",
        "label": "数据复盘",
        "dependsOn": [
          "release"
        ],
        "status": "待开始"
      }
    ]
  },
  "gantt": {
    "selected": "dev",
    "items": [
      {
        "id": "ux",
        "label": "交互评审",
        "start": "2026-06-15",
        "end": "2026-06-16",
        "status": "已完成",
        "tone": "success"
      },
      {
        "id": "dev",
        "label": "组件接入",
        "start": "2026-06-16",
        "end": "2026-06-19",
        "status": "进行中",
        "tone": "accent"
      },
      {
        "id": "qa",
        "label": "上线验收",
        "start": "2026-06-18",
        "end": "2026-06-21",
        "status": "待开始"
      }
    ]
  },
  "location": {
    "levels": [
      "楼栋",
      "楼层"
    ],
    "items": [
      {
        "id": "1-5-a",
        "label": "内科一病区",
        "path": [
          "一号楼",
          "5 层"
        ],
        "note": "3 床可用"
      },
      {
        "id": "1-5-b",
        "label": "内科二病区",
        "path": [
          "一号楼",
          "5 层"
        ],
        "note": "4 床可用"
      },
      {
        "id": "1-4-a",
        "label": "心内病区",
        "path": [
          "一号楼",
          "4 层"
        ],
        "note": "2 床可用"
      },
      {
        "id": "2-3-a",
        "label": "外科病区",
        "path": [
          "二号楼",
          "3 层"
        ],
        "note": "5 床可用"
      }
    ]
  },
  "objects": {
    "selected": "cloud",
    "items": [
      {
        "id": "cloud",
        "label": "云帆科技",
        "initials": "云",
        "note": "杭州 · 企业服务",
        "status": "A 级",
        "tone": "accent"
      },
      {
        "id": "forest",
        "label": "森屿家居",
        "initials": "森",
        "note": "宁波 · 消费零售",
        "status": "待跟进",
        "tone": "warning"
      },
      {
        "id": "isle",
        "label": "泊岸文化",
        "initials": "泊",
        "note": "深圳 · 文化传媒",
        "status": "已签约",
        "tone": "success"
      }
    ]
  },
  "occupancy": {
    "now": "2026-06-18T11:00",
    "selected": 2,
    "items": [
      {
        "id": 1,
        "label": "一号室",
        "start": "2026-06-18T08:00",
        "end": "2026-06-18T10:30",
        "status": "已释放",
        "tone": "success"
      },
      {
        "id": 2,
        "label": "二号室",
        "start": "2026-06-18T08:30",
        "end": "2026-06-18T14:00",
        "status": "占用中",
        "tone": "accent",
        "estimated": true
      },
      {
        "id": 3,
        "label": "三号室",
        "start": "2026-06-18T13:00",
        "end": "2026-06-18T17:00",
        "status": "已预留",
        "tone": "warning",
        "estimated": true
      }
    ]
  },
  "receipt": {
    "tab": "output",
    "items": [
      {
        "id": "read",
        "label": "读取资料",
        "input": "产品组 · 本周更新",
        "output": "已读取 8 条更新，包含 3 条待验收记录。",
        "status": "已完成",
        "tone": "success"
      },
      {
        "id": "send",
        "label": "发送周报",
        "input": "产品周报 · 团队频道",
        "status": "待确认",
        "tone": "warning"
      }
    ]
  },
  "resources": {
    "glyph": "bed",
    "selected": "501-2",
    "items": [
      {
        "id": "501-1",
        "group": "501 室",
        "label": "01 床",
        "status": "在住",
        "tone": "accent"
      },
      {
        "id": "501-2",
        "group": "501 室",
        "label": "02 床",
        "status": "可分配",
        "tone": "success"
      },
      {
        "id": "501-3",
        "group": "501 室",
        "label": "03 床",
        "status": "待清洁",
        "tone": "warning"
      },
      {
        "id": "502-1",
        "group": "502 室",
        "label": "01 床",
        "status": "已预留",
        "tone": "accent"
      },
      {
        "id": "502-2",
        "group": "502 室",
        "label": "02 床",
        "status": "停用"
      }
    ]
  },
  "route-map": {
    "stations": [
      {
        "id": "x",
        "label": "西湖",
        "x": 120.09,
        "y": 30.26
      },
      {
        "id": "q",
        "label": "钱塘",
        "x": 120.41,
        "y": 30.29
      },
      {
        "id": "g",
        "label": "拱墅",
        "x": 120.21,
        "y": 30.37
      },
      {
        "id": "s",
        "label": "萧山",
        "x": 120.35,
        "y": 30.13
      }
    ],
    "items": [
      {
        "id": 1,
        "label": "城东干线",
        "from": "x",
        "to": "q"
      },
      {
        "id": 2,
        "label": "城北干线",
        "from": "x",
        "to": "g"
      },
      {
        "id": 3,
        "label": "城南干线",
        "from": "x",
        "to": "s"
      }
    ]
  },
  "routes": {
    "unit": "t",
    "selected": "west",
    "items": [
      {
        "id": "west",
        "label": "城西干线",
        "from": "西湖",
        "to": "钱塘",
        "outbound": 5.9,
        "inbound": 17.2
      },
      {
        "id": "south",
        "label": "城南干线",
        "from": "西湖",
        "to": "萧山",
        "outbound": 4.6,
        "inbound": 6.2
      }
    ]
  },
  "slots": {
    "unit": "kg",
    "selected": "noon",
    "items": [
      {
        "id": "am",
        "label": "08–10",
        "value": 2300,
        "note": "2 单"
      },
      {
        "id": "noon",
        "label": "10–12",
        "value": 4750,
        "note": "2 单"
      },
      {
        "id": "pm",
        "label": "12–14",
        "value": 1250,
        "note": "1 单"
      },
      {
        "id": "eve",
        "label": "14–16",
        "value": 6400,
        "note": "3 单"
      }
    ]
  },
  "steps": {
    "selected": "send",
    "items": [
      {
        "id": "read",
        "label": "读取资料",
        "tool": "项目文档",
        "ms": 1220,
        "status": "已完成",
        "tone": "success"
      },
      {
        "id": "draft",
        "label": "整理周报",
        "tool": "文档生成",
        "ms": 2380,
        "status": "已完成",
        "tone": "success"
      },
      {
        "id": "send",
        "label": "发送周报",
        "tool": "团队消息",
        "status": "待确认",
        "tone": "warning"
      }
    ]
  },
  "timeline": {
    "selected": "call",
    "items": [
      {
        "id": "call",
        "label": "电话回访",
        "time": "06-18 09:00",
        "owner": "林悦",
        "note": "确认续约范围，等待采购反馈。",
        "status": "待跟进",
        "tone": "warning"
      },
      {
        "id": "offer",
        "label": "发送报价",
        "time": "06-16 14:30",
        "owner": "林悦",
        "note": "按 320 个席位更新报价。",
        "tone": "accent"
      },
      {
        "id": "meet",
        "label": "需求沟通",
        "time": "06-13 10:15",
        "owner": "程野",
        "status": "已完成",
        "tone": "success"
      }
    ]
  },
  "workload": {
    "unit": "h",
    "selected": 1,
    "column": 2,
    "columns": [
      {
        "id": 1,
        "label": "周一"
      },
      {
        "id": 2,
        "label": "周二"
      },
      {
        "id": 3,
        "label": "周三"
      },
      {
        "id": 4,
        "label": "周四"
      }
    ],
    "items": [
      {
        "id": 1,
        "label": "林悦",
        "limit": 8,
        "values": [
          6,
          10,
          8,
          3
        ]
      },
      {
        "id": 2,
        "label": "程野",
        "limit": 8,
        "values": [
          5,
          6,
          8,
          8
        ]
      },
      {
        "id": 3,
        "label": "顾言",
        "limit": 6,
        "values": [
          3,
          4,
          2,
          5
        ]
      }
    ]
  },
  "allocation": {
    "label": "市场预算",
    "unit": "元",
    "budget": 800000,
    "selected": "events",
    "items": [
      {
        "id": "events",
        "label": "品牌活动",
        "allocated": 310000,
        "committed": 247000
      },
      {
        "id": "growth",
        "label": "渠道推广",
        "allocated": 265000,
        "committed": 279000
      },
      {
        "id": "design",
        "label": "创意制作",
        "allocated": 150000,
        "committed": 45000
      }
    ]
  },
  "batch": {
    "label": "个项目",
    "ids": [
      "PX-035",
      "PX-014",
      "PX-029"
    ],
    "actions": [
      {
        "id": "assign",
        "label": "调整负责人"
      },
      {
        "id": "save",
        "label": "导出选中项"
      }
    ]
  },
  "feedback": {
    "state": "error",
    "label": "暂时无法读取订单",
    "note": "已保留店铺和日期范围。",
    "action": "重新加载"
  },
  "summary-card": {
    "label": "待核对回款",
    "value": 387420,
    "unit": "元",
    "note": "12 笔待入账 · 3 个渠道",
    "id": "pending",
    "action": "核对明细",
    "variant": "cutout"
  }
};

// A single control can use different units, keys and terminology in each scene.
globalThis.OrbitSceneExamples = (() => {
  const dates=["11/23","11/24","11/25","11/26","11/27","11/28","11/29"];
  const series=(label,unit,values,previous,labels=dates)=>({
    label,unit,items:labels.map((name,i)=>({id:name,label:name,value:values[i],previous:previous?.[i]}))
  });
  const revenue=[1950,2393,2178,3210,2575,3905,3678];
  const ratio=[96,92,94,93,96,97,97];
  const period=label=>({label,min:"2026-10-01",max:"2026-11-29",value:["2026-11-23","2026-11-29"],presets:[7,14,30]});
  const fleet={unit:"kg",demand:3200,items:[
    {id:"A06",label:"浙 A·6106",capacity:4200,available:true},
    {id:"A17",label:"浙 A·6217",capacity:2700,available:true},
    {id:"A31",label:"浙 A·8031",capacity:5100,available:false}
  ]};
  return {
    commerce:{
      trend:series("日实付金额","元",revenue,[1790,1764,2040,2850,2270,2420,2055]),
      metric:{label:"本周实付金额",unit:"元",id:"sales",value:revenue.reduce((a,b)=>a+b),previous:15189,values:revenue},
      period:period("付款日期"), pagination:{total:132,page:2,size:10,label:"订单"}
    },
    reports:{
      trend:series("按时签收率","%",ratio,[93,91,92,95,94,93,96]),
      metric:{label:"本周按时签收率",unit:"%",value:95,values:ratio},
      period:period("签收日期"), pagination:{total:700,page:3,size:20,label:"签收记录"},
      "data-table":{label:"签收记录",columns:[{key:"id",label:"运单"},{key:"route",label:"线路"},{key:"time",label:"签收"},{key:"status",label:"状态"}],
        rows:[{id:"XC112912",route:"西湖 – 钱塘",time:"11/29 14:25",status:"按时签收"},
          {id:"XC112911",route:"拱墅 – 萧山",time:"11/29 13:52",status:"超时签收"}]}
    },
    production:{status:{label:"温度预警",tone:"warning"},
      trend:series("A-03 电机温度","°C",[76,77,77.5,81,80,83,87.5],null,["08:00","08:10","08:20","08:30","08:40","08:50","09:00"])},
    crm:{board:{columns:[{id:"lead",label:"初步接洽"},{id:"quote",label:"方案报价"},{id:"deal",label:"商务谈判"}],
      items:[{id:"trial",label:"森屿家居",column:"lead",owner:"沈一帆",note:"新增门店试用"},
        {id:"team",label:"泊岸文化",column:"quote",owner:"顾言",note:"协作套件增购"},
        {id:"year",label:"云帆科技",column:"deal",owner:"林悦",note:"年度授权续签"}],selected:"year"}},
    hiring:{objects:{items:[
      {id:"c14",label:"丁然",note:"交互设计师 · 上海",status:"复试",tone:"accent"},
      {id:"c16",label:"严玥",note:"产品经理 · 杭州",status:"待沟通",tone:"warning"},
      {id:"c11",label:"罗一鸣",note:"前端开发 · 深圳",status:"已录用",tone:"success"}]}},
    studio:{objects:{items:[
      {id:"intro-v3",label:"产品导览 · 版本 3",note:"00:01:48 · 25 fps",status:"待审",tone:"warning"},
      {id:"intro-v2",label:"产品导览 · 版本 2",note:"00:01:56 · 25 fps",status:"已归档"}]}},
    depots:{capacity:fleet,objects:{items:[
      {id:"west",label:"西湖转运仓",note:"紫金港路 · 8 个月台",status:"待发 1 单"},
      {id:"north",label:"拱墅分拨中心",note:"康桥路 · 12 个月台",status:"待发 3 单"}]}},
    capacity:{capacity:fleet},
    shift:{timeline:{items:[
      {id:"XC061038",label:"西湖 → 钱塘",time:"15:10",status:"异常",tone:"danger",note:"运单 XC061038"},
      {id:"XC061031",label:"西湖 → 萧山",time:"17:00",status:"待发车",note:"运单 XC061031"}]}}
  };
})();
