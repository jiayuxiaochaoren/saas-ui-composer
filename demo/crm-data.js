// Deliberately fixed demo day. All totals and charts aggregate the same customer, deal and invoice IDs.
function createCRMData(){
  const today="2026-06-18";
  const date=n=>new Date(Date.parse(today)+86400000*n).toISOString().slice(0,10);
  const owners=["林悦","程野","许诺","顾言","沈一帆"],stages=["初步接洽","需求确认","方案报价","商务谈判","赢单","输单"];
  const goals=[480000,420000,360000,350000,300000];
  const sources=["行业展会","官网咨询","客户转介","渠道合作","内容活动"];
  const seeds=[
    ["云帆科技","杭州","企业服务","陈思源","年度协作套件","确认 320 个席位的年度报价"],
    ["鹿鸣设计","上海","创意设计","贺璇","设计资产管理","演示素材权限与外部审阅"],
    ["方舟智造","苏州","智能制造","赵行之","研发协同平台","敲定首期部署范围"],
    ["泊岸文化","深圳","文化传媒","顾清","品牌内容中心","复核采购合同条款"],
    ["森屿家居","宁波","消费零售","叶舟","门店管理升级","回访华东试点门店"],
    ["启禾生物","南京","生命科学","胡漪","知识库私有部署","与信息部核对部署环境"],
    ["凌越汽车","合肥","智能制造","沈沐","供应商协作门户","提供供应商授权清单"],
    ["知微数据","北京","企业服务","吴婧","数据分析扩容","同步新增数据源计划"],
    ["山岚文旅","成都","文化传媒","冯文","多门店协作","沟通暑期上线节奏"],
    ["白鲸网络","上海","企业服务","张扬","账号统一管理","约技术团队评估单点登录"],
    ["星河影业","杭州","文化传媒","汪天明","制片团队协同","提交剪辑组试用方案"],
    ["织里服饰","湖州","消费零售","陆昕","商品资料管理","确认秋季新品资料格式"],
    ["同序建筑","广州","创意设计","贺北","图纸审阅系统","商定项目分包权限"],
    ["澄海电子","厦门","智能制造","李维","研发文档迁移","核对历史文档导入清单"],
    ["晴川食品","武汉","消费零售","宋颂","经销商工作台","确认分区报价"],
    ["光盒教育","长沙","教育培训","卢欣","校区运营平台","安排教务团队演示"],
    ["途云物流","嘉兴","物流运输","崔珂","调度信息集成","评审接口联调排期"],
    ["云杉医疗","南昌","生命科学","江简","项目管理增购","确认增购预算"],
    ["兆丰精密","无锡","智能制造","金成","质量体系建档","对齐质检归档方式"],
    ["观澜智能","深圳","智能制造","吕川","工厂协作终端","确定试点工厂"],
    ["西岭户外","成都","消费零售","周宇","品牌素材上云","提供数据备份说明"],
    ["明湖咨询","北京","企业服务","魏玥","顾问团队续约","沟通次年预算"],
    ["麦橙零售","上海","消费零售","蒋奇","渠道运营看板","回访经销商使用情况"],
    ["蓝岸工程","宁波","创意设计","袁齐","项目管理平台","补充项目制采购流程"],
    ["乐行科技","杭州","企业服务","季阳","产品研发套件","回访使用体验"],
    ["和悦出版","北京","文化传媒","孔思","出版物编审系统","核对审稿工作流"],
    ["远川新能源","苏州","智能制造","范立","电站资料管理","协调站点负责人培训"],
    ["启辰商业空间设计事务所","南京","创意设计","乔一","跨区域项目协作","明确分公司需求"]
  ];
  const customers=[],contacts=[],leads=[],deals=[],activities=[],tasks=[],contracts=[],payments=[];
  const pad=n=>String(n).padStart(3,"0");
  const roles=["采购总监","创意总监","信息部经理","运营负责人","项目经理"];
  const methods=["电话","拜访","微信","会议","邮件"];
  seeds.forEach(([name,city,industry,person,product,need],i)=>{
    const id="KH"+pad(i+1),owner=owners[i%5],source=sources[(i*3+Math.floor(i/5))%5];
    customers.push({id,name,city,industry,level:["A","A","B","A","B","C","B"][i%7],owner,source,
      note:product+"项目，"+need+"。",created:date(i<20?-340+i*6:-(27-i)*2)});
    function addContact(name,title,primary){
      const k=contacts.length+1;
      contacts.push({id:"LX"+pad(k),customer:id,name,title,phone:"13"+(k%9)+"0000"+(2030+k),email:"contact"+k+"@example.com",primary});
    }
    addContact(person,roles[i%5],true);
    if(i<10)addContact(["余娜","齐珈","罗涛","陈立","魏佳","张萱","程佑","马非","严宁","柯妍"][i],i%2?"采购经理":"技术主管",false);
    if(i>=20)leads.push({id:"XS"+pad(i+1),name,city,industry,contact:person,phone:contacts.at(-1).phone,owner,source,status:"已转化",customer:id,created:date(-2*(28-i)),note:need});
  });
  function addDeal(i,stage,amount,due,closed="",title=seeds[i][4]){
    const c=customers[i],created=closed?date(Math.round((Date.parse(closed)-Date.parse(today))/86400000)-24):date(-22+i%13);
    const d={id:"SJ"+pad(deals.length+1),customer:c.id,owner:c.owner,title,amount,stage,due,closed,
      created:c.created>created?c.created:created,updated:closed||date(-i%7),reason:stage===5?"预算调整，项目暂缓":""};
    if(d.updated<d.created)d.updated=d.created;
    deals.push(d);return d;
  }
  const titles=["需求沟通","方案演示","商务回访","交付评审","项目复盘"];
  const times=["09:30","10:30","13:30","15:00","16:30","17:00"];
  const amounts=[268,86,352,146,109,178,256,88,125,134,78,296,184,312,96,118,206,172,238,117,186,106,58,121];
  const stagesOpen=[3,1,2,3,0,1,2,2,1,0,2,3,0,1,0,1,3,2,1,0,1,0,0,0];
  amounts.forEach((k,i)=>{
    const c=customers[i],deal=addDeal(i,stagesOpen[i],1000*k,date([8,16,10,5,19,26,18,21,13,24,7,2,23,16,20,16,9,14,18,25,22,30,26,20][i]));
    const context={customer:c.id,owner:c.owner,deal:deal.id};
    const offset=[0,0,0,0,0,1,1,-2,-1,2,3,4,2,-3,1,2,0,4,3,1,5,7,9,6][i];
    tasks.push({...context,id:"RW"+pad(i+1),title:seeds[i][5],date:date(offset),time:times[i===16||i===19?5:i%5],done:false});
    const history=["客户希望先以单部门试用，再分批向团队开放。","对接人已确认参与评审的同事，等待会议邀请。","已发送实施计划和分项预算，需与采购核对。","法务已返回意见，付款条款仍需双方确认。"];
    activities.push({...context,id:"GJ"+pad(i+1),date:deal.updated,time:"09:00",type:methods[i%5],note:history[deal.stage]+"下一步"+seeds[i][5]+"。"});
    if(i<14){
      activities.push({...context,id:"GJ"+pad(i+60),date:date(-10-i%5),time:"15:30",type:"会议",note:"与"+seeds[i][3]+"确认了"+deal.title+"的需求和采购时间。"});
      tasks.push({...context,id:"RW"+pad(i+60),date:date(i<2?0:-10-i%5),time:i?"09:00":"08:45",title:titles[i%5]+" · "+deal.title,done:true});
    }
  });
  // Contract and receipt dates are explicit. Overdue balances are not projected collections.
  const history=[
    [5,132,5,11],[12,239,8,16],[19,78,3,0],[24,146,2,11],[29,225,9,4],
    [33,191,3,13],[39,236,7,12],[45,153,1,18],[50,212,6,1],[55,82,14,8],
    [60,171,3,15],[68,178,12,9],[74,108,2,19],[79,96,5,17],[86,297,2,5],[90,152,6,3],
    [95,154,3,16],[101,248,7,10],[108,129,4,11],[112,193,8,0],[118,233,8,14],
    [123,165,4,5],[127,186,5,12],[135,214,9,7],[142,325,6,4],[148,156,3,3],[151,120,9,19],
    [153,286,2,1],[156,182,6,6],[158,126,2,13],[160,318,8,15],[162,128,3,2],[165,208,4,10],[167,149,7,9],[168,112,4,4]
  ];
  history.forEach(([day,k,delay,i],idx)=>{
    const offset=day-169,signed=date(offset),amount=k*1000;
    const deal=addDeal(i,4,amount,signed,signed,["团队版年框","知识库服务","企业版授权","实施服务","协作套件增购","数据集成服务","专属部署"][idx%7]);
    const id="HT26"+pad(idx+1);
    contracts.unshift({id,customer:deal.customer,deal:deal.id,owner:deal.owner,title:deal.title,amount,signed,due:date(offset+delay+4),end:date(offset+364)});
    if(offset+delay<=0)payments.push({id:"HK"+pad(idx+1),contract:id,amount:[20,24,28].includes(idx)?amount*.5:amount,date:date(offset+delay),note:"对公转账"});
  });
  [0,4,6,8,12,14,16,17,18].forEach((i,n)=>addDeal(i,5,60000+13000*i,date(-7*n-4),date(-7*n-4),"试点增购"));
  [["锋景材料","柏安"],["明叶科技","曲瑶"],["海原食品","王安然"],["榆木文化","陈光"],["小满智联","孙岚"],["远海包装","宋林"],["引力互动","林静"],["清风家纺","邱杰"],["谷雨空间","李可"],["山隐传媒","王彦"],["常新电气","黄可"],["明川运输","邓萌"]].forEach(([name,contact],i)=>{
    const c=customers[i+4];
    leads.push({id:"XS"+pad(i+1),name,contact,phone:"1380000"+(5550+i),owner:owners[i%5],source:sources[(i*3)%5],status:i===11?"无效":i%3===1?"跟进中":"待联系",created:date(-i),note:i===11?"重复提交咨询":seeds[i+4][4]+"，计划本季度评估。",customer:"",city:c.city,industry:c.industry});
  });
  const logs=activities.slice(0,12).map(a=>({id:a.customer,time:a.date+" "+a.time,who:a.owner,action:"记录跟进",note:customers.find(c=>c.id===a.customer).name+" · "+a.type})).sort((a,b)=>b.time.localeCompare(a.time));
  return {today,owners,stages,goals,customers,contacts,leads,deals,activities,tasks,contracts,payments,logs};
}
