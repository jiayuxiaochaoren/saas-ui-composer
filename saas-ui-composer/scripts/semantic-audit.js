"use strict";

// Compile authorized expectations before entering the page. A group key is
// independent of its label, and a calculated result is never copied from DOM.
const text=x=>typeof x==="string"&&!!x.trim();
const scalar=x=>text(x)||Number.isFinite(x)||typeof x==="boolean";
const attr=x=>/^(data-[\w-]+|id)$/.test(x);
const dictionary=x=>x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).length>0&&Object.keys(x).every(text);
const same=(x,y)=>JSON.stringify([...x].sort())===JSON.stringify([...y].sort());
function derive(formula,records,scope){
  const {op,field,other,digits,prefix="",suffix=""}=formula;
  if(digits!=null&&(!Number.isInteger(digits)||digits<0||digits>12)||
    typeof prefix!=="string"||typeof suffix!=="string")throw Error("格式无效");
  const number=(record,key)=>{
    if(!text(key)||!record||!Object.hasOwn(record,key)||!Number.isFinite(record[key]))throw Error("缺少独立数值");
    return record[key];
  };
  if(!records.length)throw Error("没有计算对象");
  let result;
  if(["row","linked"].includes(scope)){
    const a=number(records[0],field),b=number(records[0],other);
    if(op==="add")result=a+b;
    if(op==="subtract")result=a-b;
    if(op==="multiply")result=a*b;
    if(op==="divide"&&b!==0)result=a/b;
  }else if(op==="count")result=records.length;
  else {
    const values=records.map(r=>number(r,field));
    if(op==="sum"||op==="mean"){
      result=values.reduce((a,b)=>a+b,0);
      if(op==="mean")result/=values.length;
    }
    if(op==="max")result=Math.max(...values);
    if(op==="min")result=Math.min(...values);
  }
  if(!Number.isFinite(result))throw Error("运算或结果无效");
  return prefix+(digits==null?String(result):result.toFixed(digits))+suffix;
}

function compile(scene){
  const issues=[],fields=[],groups=scene.groups,records=scene.records;
  const source=Array.isArray(scene.fields)?scene.fields:[];
  let ids;
  function register(obj,label){
    if(!dictionary(obj)){issues.push(label+"缺少独立对象集合");return}
    const keys=Object.keys(obj);
    if(ids&&!same(keys,ids))issues.push(label+"预期对象集合不一致");
    else ids=keys;
  }
  if(records!=null)register(records,"计算来源");
  let groupIds=[];
  if(groups){
    register(groups.byRow,"分组");
    if(!text(groups.selector)||!attr(groups.key)||!dictionary(groups.byRow)||!Object.values(groups.byRow).every(text))
      issues.push("分组需提供容器、键与每条记录的预期组");
    else groupIds=[...new Set(Object.values(groups.byRow))];
  }
  for(const f of source){
    if((f?.scope??"row")==="row"&&!f?.derived)register(f?.expectedByKey,f?.key||"?");
  }
  for(const field of source){
    if(!field)continue;
    const {key,scope="row",derived,link}=field;
    const fail=message=>issues.push(key+" · "+message);
    if(!["row","group","region","page","linked"].includes(scope)){fail("未知字段归属");continue}
    if(field.align!=null&&(scope!=="row"||!["left","right","center"].includes(field.align)))fail("未知列轴");
    if(scope==="group"&&!groupIds.length)fail("缺少分组归属");
    if(scope==="linked"&&(!text(link?.selector)||!attr(link.key)||!text(link.selected)||!ids?.includes(link.value)))
      fail("联动需提供选中行、预期对象与目标键");
    const keys=scope==="row"?ids:scope==="group"?groupIds:null;
    let {expectedByKey,expected}=field;
    if(derived!=null){
      if(expectedByKey!=null||expected!=null||!dictionary(records)){fail("派生字段只接受独立计算来源");continue}
      try{
        const compute=list=>derive(derived,list.map(k=>records[k]),scope);
        if(keys)expectedByKey=Object.fromEntries(keys.map(k=>[k,compute(scope==="row"?[k]:ids.filter(id=>groups.byRow[id]===k))]));
        else expected=compute(scope==="linked"?[link?.value]:ids);
      }catch(e){fail("派生复算失败 "+e.message);continue}
    }
    if(keys){
      if(expected!=null||!dictionary(expectedByKey)||!same(keys,Object.keys(expectedByKey))||!Object.values(expectedByKey).every(scalar))
        fail("缺少逐对象预期值或集合不符");
    }else if(expectedByKey!=null||!scalar(expected))fail("需声明唯一可见预期值");
    fields.push({...field,scope,expectedByKey,expected});
  }
  const rowRequired=ids||scene.rowRole||scene.empty||scene.minCompleteRows||source.some(f=>["row","group","linked"].includes(f?.scope??"row"))||
    (Array.isArray(scene.actions)&&scene.actions.some(a=>a?.scope!=="region"));
  if(rowRequired&&(!text(scene.rows)||!attr(scene.rowKey)||!scene.empty&&!ids))issues.push("需登记记录、稳定行键和独立对象集合");
  return {issues,fields,ids:ids||[],groupIds};
}
module.exports={compile,derive};
