"use strict";
// Disposable calibration surfaces only. The checker never sees the injection key.
// The DOM contract in observe describes this fixture, not every valid interface.
const benchmark=require("./aesthetic-benchmark");
const {confusion}=require("./regression-suite");
const extras={
  disabled:()=>document.querySelector("section:nth-of-type(2) button").disabled=true,
  mobile:()=>{const s=document.createElement("style");s.textContent="@media(max-width:560px){section button{display:none}}";document.head.append(s)},
  header:()=>document.querySelector("header b").textContent="参考值",
  contrast:()=>document.querySelector("section strong").style.color="#eee",
  lost:()=>document.querySelector("section").remove(),
  substitution:()=>document.querySelector("section b").textContent="+999"
};
function observe(){
  const el=q=>document.querySelector(q),style=t=>getComputedStyle(t),px=t=>parseFloat(style(t).fontSize);
  const rows=Array.from(document.querySelectorAll("section")),buttons=rows.map(r=>r.querySelector("button"));
  const differs=xs=>new Set(xs).size>1;
  const hidden=b=>!b.getBoundingClientRect().width||style(b).visibility==="hidden";
  const rgb=c=>c.match(/\d+/g).slice(0,3).map(x=>x/255).map(x=>x<.04045?x/12.92:((x+.055)/1.055)**2.4);
  const lum=c=>rgb(c).reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0);
  const flags={
    hierarchy:px(el("h1"))<=px(el("section strong")),
    spacing:differs(rows.map(r=>style(r).padding)),
    color:differs(rows.filter(r=>r.querySelector("em").innerText==="待核").map(r=>style(r.querySelector("em")).color)),
    task:rows.some(r=>!Number.isFinite(Number(r.querySelector("b").innerText))),
    craft:rows.every(r=>[r,r.querySelector("strong")].every(t=>style(t).boxShadow!=="none"&&parseFloat(style(t).borderRadius)>0)),
    typography:rows.some(r=>!["end","right"].includes(style(r.querySelector("b")).textAlign)),
    overflow:document.documentElement.scrollWidth>innerWidth+1,
    repetition:!buttons.some(hidden)&&!differs(buttons.map(b=>style(b).backgroundColor)),
    disabled:buttons.some(b=>b.disabled),mobile:buttons.some(hidden),
    header:el("header b").textContent!=="偏差量",
    contrast:(lum(style(el("article")).backgroundColor)+.05)/(lum(style(el("section strong")).color)+.05)<4.5,
    lost:rows.length!==6,
    substitution:rows.some(r=>{
      const id=r.querySelector("strong").innerText,v=Number(r.querySelector("b").innerText);
      const expected={"K-021":6,"K-034":127,"K-067":15,"K-088":19,"K-103":2,"K-122":31};
      return Number.isFinite(v)&&v!==expected[id];
    })
  };
  return Object.keys(flags).filter(k=>flags[k]);
}
async function exercise(page,{widths=[1280,390],inspect=observe}={}){
  const samples=[];
  for(const width of widths){
    await page.setViewportSize({width,height:900});
    for(const fault of [null,...Object.keys(benchmark.defects),...Object.keys(extras)]){
      const active=fault&&!(fault==="mobile"&&width>560)?fault:null;
      try{
        const defects=fault&&Object.hasOwn(benchmark.defects,fault)?[fault]:[];
        await page.setContent(benchmark.render(5,{defects}));
        if(extras[fault])await page.evaluate(extras[fault]);
        await page.evaluate(()=>document.fonts.ready.then(()=>true));
        const detected=await page.evaluate(inspect);
        if(!Array.isArray(detected))throw Error("缺少实测结果");
        samples.push({width,active,injection:fault,detected,status:active?detected.includes(active)?"PASS":"FAIL":detected.length?"FAIL":"PASS"});
      }catch(error){samples.push({width,active,injection:fault,status:"TOOL_ERROR",message:error.message})}
    }
  }
  const rates=confusion(samples.map(s=>({defective:!!s.active,flagged:s.detected?s.detected.length>0:null})));
  return {revision:benchmark.revision,samples,rates,ok:samples.length>0&&samples.every(s=>s.status==="PASS")};
}
module.exports={exercise,observe};
