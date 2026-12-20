// Fixed fictional half-year. All modules share one ledger; transfers between pages never duplicate money.
function createFinanceData() {
  const db = {
    today: '2026-06-30', rows: [],logs: [],
    accounts: [
      {id:'a1',name:'招商银行',kind:'基本户',code:'8631',opening:1432180.32},
      {id:'a2',name:'工商银行',kind:'一般户',code:'3918',opening:872600},
      {id:'a3',name:'建设银行',kind:'一般户',code:'7125',opening:632853.10},
      {id:'a4',name:'浦发银行',kind:'专用户',code:'2609',opening:458690}
    ],
    cats:['采购履约','薪酬福利','市场推广','办公运营','设备购置'],
    inCats:['销售回款','服务收入','其他收入']
  };
  const partners=[
    ['知屿供应链','森禾包装','山野材料','华东智造','北麓工贸','云合物流'],
    ['薪资专户','员工福利中心','薪资专户','团体保险'],
    ['飞羽广告','回声传媒','有度设计','麦田展览'],
    ['汇创中心','青木文具','栖云科技','方正物业','远峰差旅'],
    ['识途数码','云峰科技','一方办公'],
    ['观澜科技','山海文旅','竹间设计','鲸跃网络','云杉科技','合页传媒','甬城商业','麦田展览'],
    ['白鹭文化','川禾电商','拾光工作室','晴空互动','格物设计','竹间设计'],
    ['招商银行','工业园区','青藤物业']
  ];
  const pad=n=>String(n).padStart(2,'0');
  const ins=[21,32,28,46,58,54,37,41,35,53,74,80,68,52,45,54,61,56,65,91,94,76,69,48,52,63,58,81,92,86];
  const outs=[12,17,24,19,32,29,21,25,39,43,25,24,38,44,30,23,35,29,27,41,62,52,36,33,29,38,50,43,55,47];
  for(let m=1;m<=6;m++) {
    const days=new Date(2026,m,0).getDate();
    let seq=0;
    for(let day=1;day<=days;day++) {
      const date='2026-'+pad(m)+'-'+pad(day);
      const index=(day+7*m)%30;
      function add(k,amount,note,account) {
        const list=partners[k];
        db.rows.unshift({id:'LS26'+pad(m)+String(++seq).padStart(3,'0'),date,type:k>4?'in':'out',
          account:'a'+account, name:list[(seq+day*3+m)%list.length],cat:[...db.cats,...db.inCats][k],
          note,amount:Math.round(amount*100)/100,matched:!(m===6 && [61,70,83,89,93,96].includes(seq)),source:''});
      }
      const income=(m===6?ins[day-1]*835:ins[index]*(573+29*m)) + (day*261.62)%1790;
      const expense=(m===6?outs[day-1]*996:outs[(index+m)%30]*(723+28*m))+(day*177.7)%830;
      const category=day%5===0?1:day%3===0?2:0;
      add(3,1340+(day*2191+m*697)%6300,'日常运营费用',day%3===1?2:3);
      if ([4,13,23].includes(day)) add(4,5200+(m*2242+day*1319)%32000,'固定资产采购',3);
      if(day%8===2) add(7,890+(day*13.5)*m,'零星款项',1);
      add(category,expense,[ '采购合同结算','月度薪酬及福利','品牌推广服务' ][category],category===1?4:day%3===0?2:1);
      const sale=day%4!==2;
      add(sale?5:6,income,sale?'项目尾款':'技术服务费',day%5===0?4:day%2===0?1:day%3===0?3:2);
    }
  }
  return db;
}
if(typeof module!=='undefined' && module.exports) module.exports={createFinanceData};
