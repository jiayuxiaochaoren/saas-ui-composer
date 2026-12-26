// IDs are the actual anchors of the Orbit reference, never lookalike replacements.
(function () {
  "use strict";
  const node = typeof module !== "undefined" && module.exports;
  if (node && require.main === module && require("./version-entry.cjs")(__filename)) return;
  const catalog = node ? require("../components/manifest.json") : globalThis.OrbitUI.catalog;
  const byId=new Map(catalog.map(c=>[c.id,c]));
  const adapt={
    "ld-spinner":"已有内容刷新时嵌入操作位，按实际请求挂载和销毁，传入 label。",
    "ld-skeleton":"首次加载按真实内容预留空间，传入 rows，加载失败时换成恢复操作。",
    "live-deal":"商机键、客户名、金额和有序阶段必填。选择只打开商机，移阶段由宿主负责。",
    "motion-cash":"绑定同月同币种的限额、科目金额和承诺值，试算与实际提交分离。",
    "pk-money":"value 为分，change 交给宿主校验和提交。",
    "ck-period":"仅在可选任意起止日时使用，应用后按同一业务时区查询。预设期间用 ui-segment。",
    "chart-quality":"仅用于 14 或 60 天、三组逐日金额。双期按日对照用 ui-trend。",
    "ui-trend":"days 用稳定时间键，metrics 按同一序列对齐非负观测。缺测保留断点，缺少同期数据时省去对照。",
    "ui-ranking":"按稳定键排序和下钻。跨业务传入 format 和 labels，非加总指标设置 showShare:false，仅单一指标设置 showSort:false。",
    "ui-progress":"used、total 须同一范围、单位和时点，不能用当前页条数代替总数。",
    "ui-table":"rows 只含获准列，rowKey 取稳定标识。短摘要设置 brief，完整列表跟随同一分页状态。",
    "ui-detail":"打开和关闭都保留所选对象与返回焦点。只读时隐藏主动作，提交前核对权限。",
    "list-pagination":"total 取筛选后的总数，服务端分页使用 controlled，未知总量沿用游标。",
    "dc-money":"按分组键传入同币种金额，可附笔数和上期值，select 联动同一批明细。",
    "dc-volume":"用业务时段汇总值和响应分钟数，不能沿用客服示例数据。",
    "dc-wait":"必须同时具备每小时会话数和平均等待分钟数。纯小时计数用 card-integrated。",
    "ops-map":"统一坐标系和站点键，真实底图另接地图服务。",
    "ops-routes":"按方向汇总，空缺方向不可视为零。",
    "res-cards":"用完整位置键定位资源。选中后联动其余视图。",
    "res-transfer":"资格和冲突由项目核验，确认后提交。",
    "prism-review":"确认后由宿主审核并提交，预览不会发送消息。",
    "prism-recover":"先查原回执，禁止自动重试未知的写操作。",
    "weft-load":"实际工时和容量用同一日历与单位。",
    "weft-deps":"用项目内真实任务键标识前置任务，检测循环。",
    "weft-gantt":"使用业务起止日期，保留工作日历。",
    "weft-board":"按业务阶段组织任务，尊重移动权限与依赖。"
  };
  const reviewOnly=new Set(["access","batch","imports","actions","icons"]);
  const isReference=c=>reviewOnly.has(c.group)||(c.group==="loading"&&!["ld-spinner","ld-skeleton"].includes(c.id))||["feedback","pk-code","receipt-filter","field-signals"].includes(c.id);
  const guide=group=>["tactile","choice","precision","flow","loading"].includes(group)?"original-inputs.md":
    ["cards","featured","panels"].includes(group)?"original-cards.md":
    ["operations","resources","prism","weft","motion"].includes(group)?"original-domain.md":"README.md";
  // Each contract describes the data accepted by the original implementation,
  // independently of example titles, brands, route names or display language.
  // Columns: capability, layout, relationship, data fields, interaction.
  const contracts = {
    "ui-search": ["search","toolbar","授权范围中的文本匹配","label value placeholder","输入查询，保留当前文本"],
    "ui-select": ["select","toolbar","互斥选项及唯一值","label choices value","按值单选，排除禁用项"],
    "ui-segment": ["segment","toolbar","少量互斥的期间、口径或视图","items value action","切换当前项并保留选中标志"],
    "ui-filters": ["filters","toolbar","查询条件与已应用的限定范围","search select chips","逐项移除或重置条件"],
    "ui-table": ["table","list","同口径列与稳定行键","rows columns rowKey","按键查看当前行，空结果提供恢复入口"],
    "ui-status": ["status","inline","状态码与可读说明","stage label","只读，状态含义以文字为准"],
    "ui-detail": ["detail","detail","单条对象及关联字段","title item fields","关闭返回原对象，主动作受权限限制"],
    "ui-feedback": ["feedback","inline","操作结果与反馈时长","text duration","播报实际回执"],
    "ui-trend": ["trend","chart","各时点同口径的非负观测与可选对照","metrics days index bars compare","切换指标、图形和对照，选择日期查看明细"],
    "ui-donut": ["donut","chart","同一非负总量的互斥分组","items","按分组定位，分母为零时省去占比"],
    "ui-progress": ["progress","summary","同范围已完成量和可信总量","used total unit precision","核对分子、分母和完成度"],
    "ui-ranking": ["ranking","list","同一量程的各组或对象贡献","items channels colors sort compact","切换排序并按稳定键查看来源"],
    "list-pagination": ["pagination","list","已筛选的总数、页码和页容量","total page size","换页或切换容量，筛选回首页"],
    "receipt-filter": ["receipt-filter","toolbar","样例回款与筛选范围","receipts","演示筛选翻页"],
    "field-signals": ["signals","inline","样例状态与显示开关","exceptionsOnly","切换异常范围"],
    "widgets": ["crm-lists","list","商机、续费、回款、回访四组列表","deals renewals payments visits","按类型和对象键打开记录"],
    "feedback": ["feedback-demo","inline","样例查询和提交结果","receipts","演示空结果、失败与校验"],
    "chart-panels": ["receipt-panels","chart","按日及三类套餐汇总的回款","rows asOf plans days","切换期间，选择日期或套餐"],
    "chart-quality": ["receipt-comparison","chart","三组逐日金额，仅 14 或 60 天","rows asOf plans days","移动游标、锁定读数并下钻"],
    "icons": ["icons","inline","业务动作与图标造型","name weight","比较字重与造型"],
    "live-income": ["daily-amount","summary","同一对象的非负日金额，至多 31 天","values previous label","打开当前对象的明细"],
    "live-deal": ["deal","summary","一条商机与有限销售阶段","id client topic amount stage","选中商机，不直接修改阶段"],
    "live-event": ["event","detail","一次预约与客户、时间和负责人","events selectedId","打开预约、排期或编辑"],
    "live-timeline": ["contact-history","timeline","按时间排序的客户跟进记录","events selectedId","选择记录或请求新增"],
    "live-calendar": ["month-amount","calendar","当月逐日金额","month values","选日查看当天金额"],
    "motion-revenue": ["subscription","analysis","订阅类型、逐日金额和明细","asOf rows span","预览、选择当天并打开来源"],
    "motion-space": ["room-control","map","三间房的实测值、目标、开关和亮度","rooms selected","选区、预览并请求调节"],
    "motion-cash": ["budget","allocation","同月同币种限额、科目与应付","month limit groups","调整分配，复核后请求保存"],
    "tk-focus": ["mode-switch","form","两种互斥情景","value","切换情景"],
    "tk-steps": ["partial-check","form","父项与子项的全选关系","value","全选、部分选择或清空"],
    "tk-wave": ["wave-position","timeline","音频位置与波形","value","拖动定位"],
    "tk-hold": ["hold","action","操作意图与确认状态","value","长按或重复确认"],
    "tk-sync": ["ack-switch","form","布尔目标与服务器回执","value save","提交后等待，失败回退"],
    "tk-cap": ["bounded-check","form","有数量上限的多选","value","切换并限制总数"],
    "tk-tier": ["discrete-scale","form","有限离散档位","value","拖动吸附到档位"],
    "tk-tools": ["shortcuts","action","同一对象的多项操作","value","展开并选取操作"],
    "tk-linked": ["linked-switch","form","父开关与子设置","value children","切换总开关并保留子项"],
    "tk-deps": ["dependent-check","form","选项及前置条件","value","按依赖关系勾选"],
    "tk-split": ["split","comparison","同对象的前后画面","value","拖动分界线"],
    "tk-vote": ["repeat","action","已累积数和个人上限","base value max","连续累计或撤回"],
    "pk-quantity": ["quantity","form","有步长的数量和上下限","value min max step","点按或长按调整"],
    "pk-price": ["interval","form","有上下限的区间与分布","value min max step bins","双端调节并确认范围"],
    "pk-aspect": ["aspect","form","宽高与锁定比例","value locked","调整尺寸时联动"],
    "pk-storage": ["units","form","同一容量的不同单位","value max unit","切换单位并核对容量"],
    "pk-money": ["money-input","form","整数分与税率","value symbol taxRate","失焦或回车校验金额"],
    "pk-code": ["otp-demo","form","六位样例验证码","code","演示输入和粘贴"],
    "pk-shortcut": ["shortcut","form","按键组合与冲突","value","录制组合键"],
    "pk-rating": ["rating","form","一至五星评分","value","选择分值"],
    "ck-period": ["date-range","toolbar","可自定义起止日的查询区间","value min max presets","应用或取消日期草稿"],
    "ck-repeat": ["weekly","form","每周重复日期","asOf value","选择一周内多天"],
    "ck-quiet": ["overnight","form","一天中可跨午夜的时段","value","选择起止时刻"],
    "ck-tags": ["multi-select","toolbar","多选键集合与授权候选项","options value max","搜索、添加、移除选项"],
    "ck-team": ["tree-select","form","部门与下属成员","members value","按层级勾选"],
    "ck-area": ["cascade","form","三级包含关系","areas value","逐级选择，父级变化清空下级"],
    "ck-book": ["booking","calendar","可用时段与冲突","asOf busy value","选择未占用时段"],
    "ck-price": ["plans","form","套餐档位和计费周期","value annual","切换周期与档位"],
    "fk-reorder": ["reorder","list","稳定记录键与顺序","items value","调整队列顺序"],
    "fk-guard": ["confirm","action","敏感开关与确认","value","二次确认"],
    "fk-team": ["reviewers","form","成员候选集和复核人","members value","选择成员"],
    "fk-privacy": ["mask","inline","授权金额和显示状态","data value","遮盖或显示金额"],
    "fk-version": ["history","action","有序版本和当前指针","value","撤销或重做"],
    "fk-rename": ["rename","inline","名称与行索引","value","行内编辑并校验"],
    "fk-inbox": ["inbox","list","通知分组和已读状态","value","分组标记已读"],
    "fk-archive": ["archive","action","对象与归档状态","value","归档后可撤销"],
    "ops-routes": ["routes","comparison","起讫站点及双向货量","station peers inbound","按方向选中线路"],
    "ops-map": ["route-map","map","同一坐标系下的站点和线路","station peers lng lat","选择节点，联动方向"],
    "ops-volume": ["hour-load","chart","按时段汇总的重量","slots startHour","选择货量时段"],
    "ops-capacity": ["vehicle-capacity","list","单票重量、车辆上限与可用性","slots fleet slot","对比容量并预选车辆"],
    "ops-deadlines": ["deadlines","queue","记录截止时间与业务时钟","tickets now","按时限筛选"],
    "ops-exceptions": ["exceptions","queue","异常单据与处理归属","tickets now selected","选择异常，请求接手或撤销"],
    "res-capacity": ["floor-capacity","summary","分区与可用资源数","zones beds","选层查看可用量"],
    "res-location": ["location","toolbar","楼栋、楼层与分区","zones zoneId","逐级选择范围"],
    "res-map": ["resource-map","map","房间内资源位置和状态","zones beds room no","按位置选中资源"],
    "res-cards": ["resource-list","gallery","分区下的资源及当前状态","zones beds compact","选择资源与显示密度"],
    "res-timeline": ["availability","timeline","资源占用及预计可用时刻","zones beds now from until","按时间展开资源"],
    "res-transfer": ["transfer","detail","现有归属和候选资源","zones sourceId selected","复核后请求转移"],
    "prism-factory": ["run-path","process","执行批次与有序工具步骤","runs steps kind status","按工具定位步骤"],
    "prism-spectrum": ["run-cost","chart","同批次步骤实测计量","runs steps ms tokens","切换口径、选中步骤"],
    "prism-ring": ["run-progress","chart","步骤全集与回执状态","runs steps status","选择扇区查看回执"],
    "prism-steps": ["run-steps","list","批次内各步骤状态","runs steps status","定位当前步骤"],
    "prism-receipt": ["run-receipt","detail","工具参数和同次调用结果","runs steps input output","查看调用记录"],
    "prism-artifact": ["run-artifact","detail","批次交付物与版本","runs artifact","预览或请求下载"],
    "prism-review": ["run-review","detail","外发对象及确认内容","runs target reply","复核后确认或退回"],
    "prism-recover": ["run-recovery","detail","调用失败与未知回执","runs steps attempts","查证原请求，失败后按权限重试"],
    "weft-flow": ["task-flow","process","分组到任务阶段的流向","tasks group status","选择分组或状态"],
    "weft-board": ["board","board","项目任务与互斥阶段","tasks status","查看或请求推进任务"],
    "weft-ridge": ["workload","chart","工作日历中的计划工时","tasks start end hours","选择工作日"],
    "weft-gantt": ["gantt","timeline","任务区间与依赖","tasks start end deps","选择任务并定位时间区间"],
    "weft-swatches": ["task-progress","gallery","负责人和任务检查项","tasks owner checks","查看检查进度"],
    "weft-load": ["member-load","chart","同一日历的工时和人员容量","tasks owner hours capacity","按人员和日期回查任务"],
    "weft-deps": ["dependencies","process","任务前置和后续关系","tasks deps","选择依赖两端"],
    "weft-impact": ["reschedule","detail","关联任务的新旧排期","tasks start end deps","预览影响，复核后申请改期"],
    "card-solid": ["dispatch","summary","待分配任务与车辆","jobs fleet","请求分配首项"],
    "card-cutout": ["available-fleet","summary","当前空闲车辆和总量","fleet fleetSize","轮换查看候选车辆"],
    "card-glow": ["lighting","summary","设备开关与亮度","value enabled","调整目标开关与亮度"],
    "card-gradient": ["period-amount","summary","本周每日与本月每五天金额","revenue previous period","切换周期"],
    "card-texture": ["amount-summary","summary","同口径的金额和可选对照","amount note reference","遮盖或显示已授权金额"],
    "card-integrated": ["hourly","chart","连续 1 至 24 个小时的非负量","values startHour unit","预览、选择小时并定位对应明细"],
    "dc-money": ["group-amounts","summary","按稳定分组键汇总的金额","items id label value count previous","选择分组进入同范围明细"],
    "dc-volume": ["service-volume","summary","每小时会话数和平均等待分钟数","hours","查看会话量和峰值"],
    "dc-flag": ["overdue","summary","超时会话数量及口径","count note","跳到超时队列"],
    "dc-capacity": ["capacity","summary","同单位已用量和总容量","used capacity unit","核对占用量和分段刻度"],
    "dc-wait": ["wait-minutes","chart","每小时会话数和非负平均等待分钟数","hours startHour","选择时段，核对加权等待分钟数"],
    "dc-summary": ["claim","queue","会话队列和接手资格","cases","切换并请求接手"],
    "ld-resume": ["upload-demo","inline","上传分块和已完成量","chunks","演示中断续传"],
    "ld-batch": ["batch-demo","inline","批次内各项结果","items","演示失败项重试"],
    "ld-stages": ["stages-demo","inline","总量未知的多个阶段","steps","演示取消和进度"],
    "ld-stream": ["stream-demo","inline","依次返回的摘要内容","text","演示暂停与继续"],
    "ld-trend": ["refresh-demo","chart","旧值与新返回的观测","values","演示局部刷新"],
    "ld-more": ["more-demo","list","已加载和后续记录","rows","演示追加加载"],
    "ld-spinner": ["spinner","inline","局部请求等待状态","label type size","随请求开始和结束显示或撤去"],
    "ld-skeleton": ["skeleton","list","首次请求的内容行与占位尺寸","rows type size","加载完成时替换占位"],
    "actions": ["actions-demo","action","标签与动作状态","items","演示按钮反馈"],
    "batch": ["selection-demo","list","多选记录与批量范围","rows","演示批量确认"],
    "imports": ["import-demo","form","导入文件和校验状态","file","演示校验和确认"],
    "access": ["access-demo","form","登录和偏好状态","value","演示登录与设置"]
  };

  // Requirements are roles in the brief, separate from component prop names.
  // Alternative role sets allow the same interaction on unrelated records.
  const identities = ["record","order","candidate","project","run","resource","station","customer","account"];
  const dimensions = ["group","product","stage","owner","resource","customer","site"];
  const requires = {
    trend:["time metric"], ranking:dimensions.map(k=>k+" metric"), donut:dimensions.map(k=>k+" metric"),
    "amount-summary":["metric"], "daily-amount":["time metric"], "group-amounts":dimensions.map(k=>k+" metric"),
    progress:["completed total","order stage","record stage"], hourly:["time record","time order","time metric","time load"],
    table:identities, detail:identities, pagination:identities, status:["stage","alert"],
    "receipt-comparison":["time metric group"], "room-control":["zone"], "route-map":["origin destination geo"],
    "wait-minutes":["time record elapsed"], "service-volume":["time record elapsed"],
    "hour-load":["site record deadline load"], "vehicle-capacity":["resource available capacity load"],
    deadlines:["record stage deadline now"], exceptions:["record alert"],
    routes:["origin destination"], dependencies:["project record dependency"], gantt:["project record start end"],
    reschedule:["project record start end dependency stage workCalendar"], board:["project record stage"],
    "member-load":["project record start end owner load capacity workCalendar"],
    "run-steps":["run step stage"], "run-receipt":["run step stage tool receipt"],
    "run-artifact":["run step stage artifact"], "run-path":["run step stage tool sequence"],
    "run-review":["run step stage tool receipt target artifact"], "run-recovery":["run step stage tool receipt"],
    "run-cost":["run step stage elapsed","run step stage tokens"], "run-progress":["run step stage sequence receipt"],
    transfer:["zone resource stage record sourceResource available"], "resource-map":["zone room resource position stage"],
    "floor-capacity":["building floor zone resource stage available"], location:["building floor zone resource stage"],
    availability:["zone resource stage now forecast"], "resource-list":["zone resource stage"],
    budget:["budget allocated committed group"], "contact-history":["customer record time thread owner"],
    deal:["customer record stage metric"]
  };
  const capabilities=catalog.map(c=>{
    const [capability,layout,relation,fields,interaction]=contracts[c.id];
    return {id:c.id,name:c.name,capability,layout,relation,fields:fields.split(" "),interaction,
      requires:(requires[capability]||[]).map(set=>set.split(" ")), usage:isReference(c)?"reference":"component"};
  });
  const byCapability=new Map(capabilities.map(row=>[row.capability,row]));
  const byComponent=new Map(capabilities.map(row=>[row.id,row]));
  const writeOnly=new Set(["weft-impact","prism-review","prism-recover","res-transfer","card-solid"]);
  function requireItem(id) {
    if (!byId.has(id)) throw Error("未注册的原件 "+id+"，请用 list 查找组件参考中的 ID。");
    return byId.get(id);
  }
  function inspect(id) {
    const c=requireItem(id), contract=byComponent.get(id);
    const document=c.group==="business"
      ? (["trend","donut","progress","ranking"].includes(contract.capability)?"plot-props.md":"control-props.md")
      : guide(c.group);
    return {...c,...contract,guide:"components/"+document,adapt:adapt[id]||contract.relation+"。"+contract.interaction+"。"};
  }
  function validateRegions(regions) {
    const seen=new Set();
    const text=x=>typeof x==="string"&&x.trim().length>0;
    if (!Array.isArray(regions)||!regions.length) throw Error("regions 需要非空区域数组");
    for (const r of regions) {
      if (!r || !text(r.key) || seen.has(r.key) || !text(r.capability) ||
          !Array.isArray(r.fields) || !r.fields.every(text) ||
          r.layout!==undefined&&!text(r.layout) || r.reason!==undefined&&!text(r.reason))
        throw Error("regions 需要唯一 key、capability 和 fields 数组，layout、reason 可选");
      seen.add(r.key);
    }
    return regions;
  }

  // Use resolved layout + evidence. A compact sample linking to a ledger is not
  // the ledger itself. A preset period is not a free-form calendar.
  function infer(plan, fields) {
    const {brief,design,pageLayout:{mode}}=plan;
    const regions=[];
    const valid=(...keys)=>keys.every(k=>fields[k])&&new Set(keys.map(k=>fields[k])).size===keys.length;
    const present=(...keys)=>[...new Set(keys.filter(k=>fields[k]))];
    const add=(key,capability,fields,reason)=>regions.push({key,capability,fields,reason});
    const refs=design.reuse.items;
    const single=brief.component;
    const named=single&&catalog.find(c=>c.name===single.name||c.id===single.name);
    if (named) {
      const ref=refs.find(ref=>named.references.includes(ref.example));
      const contract=byComponent.get(named.id);
      const keys=ref ? Object.keys(ref.bindings) : contract.requires.find(keys=>valid(...keys))||[];
      add("component",contract.capability,keys,ref?.apply||contract.interaction);
      return regions;
    }
    // Preserve rule-checked workflow suggestions. Generic examples remain in
    // design.reuse for reference, not a license to copy their simulated data.
    for (const ref of refs) {
      const c=catalog.find(row=>row.references.includes(ref.example));
      if (!c || isReference(c) || ["widgets","chart-quality","dc-wait","list-pagination"].includes(c.id)) continue;
      if (c.id==="ck-period" && !single && mode!=="dates") continue;
      if (c.id==="motion-space" && !fields.zone) continue;
      const capability=byComponent.get(c.id).capability;
      if (!regions.some(r=>r.key===capability)) add(capability,capability,Object.keys(ref.bindings),ref.apply);
    }
    if (single) {
      const chart=refs.find(r=>r.example==="charts&item=chart-quality");
      if (chart) add("trend","trend",Object.keys(chart.bindings),chart.apply);
      const pager=refs.find(r=>r.example==="fields&item=list-pagination");
      if (pager) add("pagination","pagination",Object.keys(pager.bindings),pager.apply);
      return regions;
    }
    if (mode==="board" && valid("record","customer","stage","metric"))
      add("deal","deal",["customer","stage","record","metric"],"仅按已确认的商机和销售阶段展示。");
    if (valid("customer","record","time","thread","owner"))
      add("history","contact-history",["customer","record","time","thread","owner"],"按当前客户的跟进记录展示时间线，保留记录归属和顺序。");

    const entry=plan.admin.entry;
    const order=fields.order && !fields.record;
    const ledger=mode==="table", queue=mode==="queue";
    const report=mode==="comparison" && design.chart.kind==="line";
    const ranked=mode==="ranking";
    const sample=order && (entry==="overview" || entry==="fulfillment");
    const products=ranked && order && entry==="products";
    const fulfillment=sample && entry==="fulfillment";
    const identity=identities.find(k=>brief.fields[k]);
    const record=identity && valid(identity,...present("time","metric","stage")) ? identity : null;
    const amount=fields.metric && !/[率比%％]|数量|笔数|单数|rate|ratio|count/i.test(fields.metric) &&
      (fields.currency || /金额|实付|收入|收款|回款|销售额|营收|支出|费用|余额|货款|amount|revenue|income|cost|price|gmv/i.test(fields.metric));
    const group=dimensions.find(k=>valid(k,"metric",...present("time",record)));
    const columns=present(record,"time","group","stage","metric","product","customer","owner");
    const located=record&&["table","queue","gallery","jobs","profiles"].includes(mode);
    const source=record && (sample || ledger || !products&&(report || ranked));
    if ((order && valid("order","time")) || (report && valid("time","metric")))
      add("period","segment",["time"],"预设期间统一控制本页，变更后同步汇总与来源。");
    if (order && valid("group","order"))
      add("channel","select",["group"],"按分组键限定同一批记录，保留全部入口。");
    if (report && valid("metric","time")) {
      if (amount) add("summary","amount-summary",present("metric","time","currency"),"同币种按当前期间汇总，保留金额遮盖。");
      add("trend","trend",present("time","metric",record),"按时间比较同口径观测，确认后才定位来源。");
      add("chart-mode","segment",["time","metric"],"在同一量程内切换折线和柱状呈现。");
      if (amount && valid("group","metric","time"))
        add("breakdown","donut",["group","metric"],"仅对互斥、非负且可加总的贡献展示构成。");
      if (order && valid("product","metric","order"))
        add("ranking","ranking",present("product","metric","order","preview"),"按商品归属核对金额，禁止重复分摊。");
      else if (!order && group)
        add("ranking","ranking",[group,"metric"],"按同一尺度比较分组，比例指标按组重算。");
    }
    if (ranked && group) {
      const dimension=products?"product":group;
      add("ranking","ranking",present(dimension,"metric",record,"preview"),"按一组独立维度和同口径指标排列。");
      add("sort","segment",[dimension,"metric"],"变更排序口径，保持对象键和筛选。");
      if (amount && products && valid("product","metric","time"))
        add("leader","daily-amount",["product","metric","time"],"只对当前领先对象展示至多 31 天逐日金额。");
    }
    if (fulfillment && valid("order","time","stage")) {
      add("hourly","hourly",["order","time"],"按业务时区逐小时去重计单，选时段定位原单。");
      add("matrix","record-matrix",["order","time","stage"],"按时段和阶段逐格定位单据。等待分钟数点阵不支持逐单操作。");
    }
    if (valid("completed","total")) add("progress","progress",["completed","total"],"同一范围内以完成量对照已知总量。");
    else if (sample && report && valid("order","stage"))
      add("progress","progress",["order","stage"],"按明确的完成状态和去重订单总数计算，分母未知时收起比例。");
    if (ledger && record && amount && valid("group","metric",record))
      add("amounts","group-amounts",["group","metric",record],"按分组键汇总同币种金额，选组后保留其他筛选。");
    if (located) {
      add("search","search",present(record,"customer","product"),"只检索可见字段，变更后返回首批结果。");
      if (fields.stage) add("stage","select",["stage"],"按阶段筛选，保留全部状态。");
      else if (fields.group && !order) add("group","select",["group"],"按分组键筛选。");
      if (ledger && (fields.time || fields.group || fields.stage || fields.product))
        add("filters","filters",present("time","group","stage","product"),"显示已应用的条件，允许逐项移除和重置。");
    }
    if (source) add("table","table",columns,"按稳定行键打开同一对象，隐藏无授权列。");
    if ((source || located || mode==="monitor") && fields.stage)
      add("status","status",["stage"],"状态保留文字，未知值单列。");
    if (record && (source||queue) && !sample && (brief.volume==="large"||refs.some(r=>r.example==="fields&item=list-pagination")))
      add("pagination","pagination",[record],"仅在已知筛选后总量的长列表分页，游标请求沿用宿主。");
    if (source || located) add("detail","detail",columns,"锁定当前对象，关闭后恢复筛选、选中行和焦点。");
    if (source || located || products) add("feedback","feedback",present(record),"按查询、导出或操作的真实结果提示。");
    return regions;
  }
  function select(plan) {
    const {brief,design,permission}=plan;
    const fields=Object.fromEntries(Object.entries(brief.fields).filter(([,v])=>v && !(brief.scope==="self" && v===brief.fields.owner)));
    if (brief.component && brief.regions) throw Error("请单独指定 component 或 regions");
    const requests=brief.regions===undefined ? infer(plan,fields) : validateRegions(brief.regions);
    if (!requests.length) requests.push({key:brief.component?"component":"content",capability:"unmapped",fields:[],
      reason:"没有足够依据自动匹配。请按实际区域列出所需能力与可见字段，或记录项目实现。"});
    const selected=new Map();
    const regions=requests.map(r=>{
      const {key,capability}=r;
      const bindings=Object.fromEntries(r.fields.filter(k=>Object.hasOwn(fields,k)).map(k=>[k,fields[k]]));
      const c=byCapability.get(capability);
      const base={key,capability,id:null,bindings};
      if (capability==="unmapped") return {...base,status:"adapt",reason:r.reason||"请按实际区域确认字段和交互。"};
      if (!c || c.usage==="reference") return {...base,status:"missing",
        reason:c ? c.name+"仅有交互参考，须接入项目实现。" : r.reason||"组件库缺少此数据关系，先检查项目已有实现。"};
      const needs=c.requires;
      const values=Object.values(bindings);
      const blocked=permission==="read"&&writeOnly.has(c.id);
      const mismatch=r.layout && r.layout!==c.layout;
      if (blocked || mismatch || values.length!==r.fields.length || new Set(values).size!==values.length ||
          needs.length && !needs.some(set=>set.every(k=>Object.hasOwn(bindings,k)))) {
        return {...base,status:"adapt",candidate:c.id,reason:blocked?"当前权限不能执行该操作。":
          mismatch?"原件适合 "+c.layout+"，需验证 "+r.layout+" 中的承载方式。":
          "缺少独立、可见的字段。"+(needs.length ? "所需组合为 "+needs.map(set=>set.join(" + ")).join(" 或 ")+"。" : "请核对区域的映射。")};
      }
      const reason=r.reason || c.interaction;
      if (!selected.has(c.id)) {
        const item=inspect(c.id);
        const readOnly=permission==="read" && (["flow","precision","tactile","choice"].includes(item.group) ||
          c.id==="ui-detail") && !["ck-period","ck-tags"].includes(c.id);
        selected.set(c.id,{...item,bindings,reason,regions:[],reference:item.references[0],readOnly,props:item.adapt});
      }
      selected.get(c.id).regions.push(key);
      return {...base,id:c.id,name:c.name,layout:c.layout,status:"planned",reason};
    });
    const items=[...selected.values()];
    const unmatched=design.reuse.items.map(r=>r.example).filter(ref=>!items.some(c=>c.references.includes(ref)));
    const command=items.length?'node "$HOME/.codex/skills/saas-ui-composer/scripts/library.js" add '+items.map(i=>i.id).join(" ")+" --out ./src/orbit-ui":null;
    const imports=items.length?'import { '+items.map(i=>i.exportName).join(", ")+' } from "./orbit-ui/index.mjs";':null;
    return {items,regions,unmatched:[...new Set(unmatched)],permission,style:design.style.key,command,imports};
  }

  // Self-contained for page.evaluate(observe). Follow open shadow roots and the
  // nearest region, without counting a parent slot for an unlabelled child.
  function observe(root=document) {
    const found=new Map();
    function scan(container,hostRegion) {
      const elements=container.querySelectorAll("*");
      for (const el of container.nodeType===1?[container,...elements]:elements) {
        const id=el.dataset?.orbitItem;
        if (!el.shadowRoot && !id) continue;
        const owner=el.closest("[data-region]")||hostRegion;
        if (el.shadowRoot) scan(el.shadowRoot,owner);
        if (!id || el.closest("[hidden],dialog:not([open])")) continue;
        const registered=owner && (!owner.dataset.orbitItem||owner.dataset.orbitItem===id);
        const region=(registered && owner.dataset.region) || el.closest("[data-widget]")?.dataset.widget || id;
        if (el.shadowRoot?.querySelector("[data-orbit-item]")?.dataset.orbitItem===id) continue;
        if (id==="ui-feedback" && !el.textContent.trim()) continue;
        if (el.checkVisibility && !el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})) continue;
        const box=el.getBoundingClientRect();
        if (box.width>0 && box.height>0) found.set(JSON.stringify([region,id]),{region,id});
      }
    }
    scan(root,root.host?.closest("[data-region]"));
    return [...found.values()];
  }

  // Audit observed mounts, never the contents of an export directory or the plan itself.
  // A component used in one region cannot satisfy the same requirement in another.
  function audit(library,actual) {
    const observations=Array.isArray(actual)?actual:actual?.observations;
    if (!Array.isArray(library?.regions)||!Array.isArray(observations))
      throw Error("请提供 design.library 与实际区域记录数组");
    const expected=new Map(library.regions.map(r=>[r.key,r]));
    const observed=new Map(), unexpected=[];
    for (const row of observations) {
      if (typeof row?.region!=="string" || !row.region || (row.id!=null&&typeof row.id!=="string"))
        throw Error("实际记录需要 region 和原件 id，例外需要 status 与 reason");
      if (!expected.has(row.region)) {
        unexpected.push({region:row.region,id:row.id||null,reason:"区域不在本页计划内，请核对页面、状态或补登记。"});
        continue;
      }
      const before=observed.get(row.region);
      if (before && (before.id!==row.id || before.status!==row.status)) {
        unexpected.push({region:row.region,id:row.id||null,reason:"同一位置记录了不同组件或结果，请按实际区域拆分。"});
      } else observed.set(row.region,row);
    }
    const counts={reused:0,omitted:0,adapt:0,project:0,missing:0};
    const issues=[...unexpected];
    const regions=library.regions.map(r=>{
      const seen=observed.get(r.key);
      const id=seen?.id||null;
      const note=typeof seen?.reason==="string"?seen.reason.trim():"";
      let status,reason;
      if (seen?.status==="project" && !id && note) {
        status="project"; reason=note;
      } else if (!r.id) {
        status=r.status; reason=note||r.reason;
      } else if (seen?.status==="adapt" && note) {
        status="adapt"; reason=note;
      } else if (id===r.id && byComponent.get(id)?.usage==="component" && (!seen.status||seen.status==="reused")) {
        status="reused"; reason=note||"在目标区域观察到原件。";
      } else {
        status=id?"adapt":"omitted";
        reason=id && id!==r.id ? "观察到 "+id+"，需核对 "+r.id+" 的字段和交互契约。":
          seen?.status ? "例外须说明项目实现或适配原因，已有候选不能登记为库缺失。":
          "未观察到 "+r.id+"，请触发该区域后复测，或记录保留项目实现的原因。";
      }
      const result={region:r.key,expected:r.id||r.candidate||null,id,status,reason};
      counts[status]++;
      if (status!=="reused" && status!=="project") issues.push(result);
      return result;
    });
    return {ok:!issues.length,regions,counts,issues,unexpected};
  }
  const api={select,catalog,capabilities,inspect,observe,audit};
  if (!node) { globalThis.OrbitLibrary=api; return; }
  const fs=require("node:fs"), path=require("node:path");
  const source=path.join(__dirname,"../components");
  function groupsFor(items) {
    const groups=new Set(items.map(c=>c.group));
    if (groups.has("forms")) { groups.add("fields"); groups.add("panels"); }
    if (groups.has("actions")||groups.has("access")) groups.add("loading");
    return [...groups].sort();
  }
  function entry(items) {
    const groups=groupsFor(items);
    return ['import {createLibrary} from "./original/runtime.mjs";',
      ...groups.map(group=>'import * as pack_'+group+' from "./original/'+group+'.mjs";'),
      ...(groups.includes("business") ? ['export { renderBusiness } from "./original/business.mjs";'] : []),
      'export const {mount, components, catalog} = createLibrary('+JSON.stringify(items)+',{'+groups.map(g=>g+":pack_"+g).join(",")+'});',
      ...items.map(c=>'export const '+c.exportName+' = components["'+c.id+'"];'),""
    ].join("\n");
  }
  function addTo(ids,directory) {
    if (!directory||!ids.length) throw Error("请选择已匹配的原件及 --out 目录。");
    ids.forEach(requireItem);
    const dest=path.resolve(directory);
    if(dest===source||dest.startsWith(source+path.sep)) throw Error("请选择独立的项目目录");
    function checkDir(dir) {
      try{if(!fs.lstatSync(dir).isDirectory()) throw Error("目标路径不是目录 "+dir);}
      catch(e){if(e.code!=="ENOENT") throw e;}
    }
    checkDir(dest);
    checkDir(path.join(dest,"original"));
    const read=file=>fs.readFileSync(path.join(source,file),"utf8");
    const checked=file=>{
      const name=path.join(dest,file);
      try{if(!fs.lstatSync(name).isFile()) throw Error("请避开非普通文件 "+name);}
      catch(e){if(e.code==="ENOENT") return null;throw e;}
      return fs.readFileSync(name,"utf8");
    };
    const prev=checked("orbit-ui.json");
    const managed=prev===null?null:JSON.parse(prev);
    if(prev!==null&&(managed?.format!==2||!Array.isArray(managed.ids))) throw Error("这是旧版或其他目录，请另选新目录，原件不会覆盖旧实现。");
    const selected=[...new Set([...(managed?.ids||[]),...ids])].sort().map(requireItem);
    const files={"index.mjs":entry(catalog.filter(c=>selected.includes(c))),LICENSE:read("LICENSE")};
    for (const file of ["shared","runtime",...groupsFor(selected)]) {
      files["original/"+file+".mjs"]=read("original/"+file+".mjs");
    }
    const hash=body=>require("node:crypto").createHash("sha256").update(body).digest("hex");
    const hashes=Object.fromEntries(Object.entries(files).map(([key,value])=>[key,hash(value)]));
    files["orbit-ui.json"]=JSON.stringify({format:2,ids:selected.map(x=>x.id),hashes},null,2)+"\n";
    const changes=[];
    for (const [file,value] of Object.entries(files)) {
      const old=checked(file);
      if (old===value) continue;
      if (old!==null && file!=="orbit-ui.json" && managed?.hashes?.[file]!==hash(old))
        throw Error("目标文件已有本地改动，未写入。请选择新目录或先合并 " + file);
      changes.push([file,value,old===null]);
    }
    fs.mkdirSync(dest,{recursive:true});
    fs.mkdirSync(path.join(dest,"original"),{recursive:true});
    for (const [file,body,fresh] of changes) fs.writeFileSync(path.join(dest,file),body,{flag:fresh?"wx":"w"});
    return {directory:dest, ids:selected.map(x=>x.id), files:changes.map(([key])=>key)};
  }
  function main(args) {
    const cmd=args.shift();
    if (cmd==="list") return catalog.map(c=>[c.id,c.name,c.group,c.keywords].join("\t")).join("\n");
    if (cmd==="inspect") return inspect(args[0]);
    if (cmd==="capabilities") return args.length ? capabilities.filter(c=>c.capability===args[0]) : capabilities;
    function option(name) {
      const i=args.indexOf(name);
      if (i<0) return;
      if (!args[i+1] || args[i+1].startsWith("--")) throw Error("缺少 "+name+" 参数");
      return args.splice(i,2)[1];
    }
    const out=option("--out"), file=option("--brief"), actual=option("--actual");
    if (cmd==="add" || cmd==="plan" || cmd==="audit") {
      if (file && args.length) throw Error("请选择简报或组件 ID 其中一种");
      const read=name=>JSON.parse(fs.readFileSync(name==="-"?0:name,"utf8"));
      const plan=file && require("./compose.js").compose(read(file)).design.library;
      if (cmd==="plan" && plan) return plan;
      if (cmd==="audit" && plan && actual) {
        const report=audit(plan,read(actual));
        if (!report.ok) process.exitCode=1;
        return report;
      }
      if (cmd==="add") return addTo(plan?plan.items.map(i=>i.id):args,out);
    }
    throw Error("node scripts/library.js list | inspect <id> | capabilities [能力] | plan --brief <json> | audit --brief <json> --actual <json> | add <ids... 或 --brief json> --out <目录>");
  }
  module.exports={...api,addTo,entry};
  if (require.main===module) {
    try {
      const result=main(process.argv.slice(2));
      console.log(typeof result==="string"?result:JSON.stringify(result,null,2));
    } catch(e) { console.error(e.message); process.exitCode=1; }
  }
})();
