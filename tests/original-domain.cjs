// Exercise the actual exported packs without starting a server or loading Orbit.
"use strict";
const engine = process.env.ENGINE || "chromium";
const {resolve} = require("node:path");
const assert = require("node:assert/strict");

async function test() {
  const browser = await require("playwright")[engine].launch();
  try {
    const page = await browser.newPage({reducedMotion:"reduce"});
    const errors = [];
    page.on("pageerror",e=>errors.push(e.stack));
    page.on("console",m=>{if (m.type()==="error") errors.push(m.text());});
    await page.route("**/*",route=>{
      const url = new URL(route.request().url());
      if (url.origin !== "https://catalog.test") return route.abort();
      if (url.pathname === "/") return route.fulfill({contentType:"text/html",body:'<!doctype html><main style="width:470px"></main>'});
      if (!/^\/(original\/)?[\w-]+\.mjs$/.test(url.pathname)) return route.abort();
      return route.fulfill({path:resolve(__dirname,"../saas-ui-composer/components"+url.pathname),contentType:"text/javascript"});
    });
    await page.goto("https://catalog.test/");
    const count = await page.evaluate(async () => {
      const {catalog,mount} = await import("/index.mjs");
      const data = {
        "motion-revenue":{asOf:"2026-05-11",rows:[
          {id:"R",day:0,type:"增购",amount:3500,client:"新客户",plan:"基础版"}
        ]},
        "motion-space":{name:"办公室",floor:"2F",rooms:["X","Y","Z"].map(id=>({
          id,name:id+"区",actual:22,rh:58,ac:true,temp:24,level:80,
        }))},
        "motion-cash":{name:"研发预算",month:"2026-08",limit:25500,groups:[
          {id:"dev",name:"小组 A",amount:14000,items:[["设备",12,5000,false]]},
          {id:"ops",name:"小组 B",amount:9000,items:[]},
        ]},
        operations:{
          station:{name:"北",lat:31,lng:121},peers:[{id:"west",name:"西",km:12,lat:31.1,lng:120.9,kg:[[750],[840]]}],
          slots:[[1200],[1300,1100]],fleet:[{plate:"A1",limit:1500,free:true}],
          now:650,tickets:[{id:"bill",due:652,title:"延误",path:"北 → 西",next:"改约"}],
        },
        resources:{now:670,zones:[
          {id:"zone1",tower:7,floor:11,name:'东 <img src=x>',beds:[{id:"from",room:111,no:1,person:"陈＊",s:0,until:712}]},
          {id:"zone2",tower:9,floor:30,name:"西",beds:[{id:"to",room:302,no:2,s:1}]},
        ]},
        prism:{runs:[
          {id:"A",title:"日结",status:"review",artifact:"记录",reply:"摘要",target:"开发组",steps:[
            {id:"read",name:"读取",kind:"source",status:"done",ms:12,tokens:50},
            {id:"send",name:"提交",kind:"send",status:"review"},
          ]},
          {id:"B",title:"整理",status:"failed",steps:[{id:"check",name:"核验",kind:"search",status:"failed",output:"连接失败"}]},
        ]},
        weft:{project:{id:"a",name:"新计划"},people:[{id:"u",name:"王",capacity:8}],tasks:[
          {id:"T1",title:"起草",owner:"u",hours:2,start:"2026-09-01",end:"2026-09-02",group:1,status:"todo"},
          {id:"T2",title:"发布",owner:"u",hours:2,start:"2026-09-03",end:"2026-09-04",group:3,status:"todo",deps:["T1"]},
        ]},
      };
      const snapshot = JSON.stringify(data);
      const cases = {
        "motion-revenue":["[data-receipt]","select","R"],
        "motion-space":["[data-sl-step='1']","request","X"],
        "motion-cash":["[data-cl-save]","request"],
        "ops-routes":["[data-leg='1']","select","west"],
        "ops-map":["[data-open-map]","open","west"],
        "ops-volume":[".ops-bars button","select"],
        "ops-capacity":["[data-action-row]","select","A1"],
        "ops-deadlines":["[data-action-row]:enabled","select","bill"],
        "ops-exceptions":["[data-claim]","request","bill"],
        "res-capacity":["[data-rk-floor='9-30']","select"],
        "res-location":["[data-rk-zone]","select"],
        "res-map":["[data-rk-bed]","select","from"],
        "res-cards":["[data-rk-bed]","select","from"],
        "res-timeline":["[data-rk-bed]","select","from"],
        "res-transfer":["[data-rk-confirm]","request"],
        "prism-factory":["[data-step='read']","select","read"],
        "prism-spectrum":["[data-prism='tokens']","select","send"],
        "prism-ring":["button[data-step='read']","select","read"],
        "prism-steps":["[data-step='read']","select","read"],
        "prism-receipt":["[data-prism='input']","select","send"],
        "prism-artifact":["[data-prism='download']","request","send"],
        "prism-review":["[data-prism='approve']","request","send"],
        "prism-recover":["[data-prism='retry']","request","check"],
        "weft-flow":["[data-wf='group:3']","select","T2"],
        "weft-board":["[data-wf='advance']","request","T1"],
        "weft-ridge":["[data-wf^='day:']","select"],
        "weft-gantt":["[data-wf='peak']","select"],
        "weft-swatches":["[data-wf='swatch:T2']","select","T2"],
        "weft-load":["[data-wf^='cell:']","select"],
        "weft-deps":["[data-wf='node:T2']","select","T2"],
        "weft-impact":["[data-wf='apply']","request","T1"],
      };
      const list = catalog.filter(m=>Object.hasOwn(cases,m.id));
      const host = document.querySelector("main");
      const widths = [];
      for (const {id,group} of list) {
        try {
          const events = [];
          const view = mount(id,host,{onEvent:(type,detail)=>events.push({type,...detail})});
          const one = sel=>view.root.querySelector(sel);
          const panel = group==="motion" ? ".ml-screen" : ".kit-cell";
          const body = ()=>one(panel).textContent.trim();
          if (view.root.querySelectorAll(panel).length!==1 || !body()) throw Error("missing standalone demo");
          for (const width of [320,470,940,1360]) {
            host.style.width = width+"px";
            if (host.scrollWidth > width+2) widths.push([id,width,host.scrollWidth]);
          }
          host.style.width = "470px";
          view.update({data:{}});
          if (!body()) throw Error("missing empty state");
          view.update({data:data[id]||data[group],sourceId:"from",selected:id==="res-transfer"?"to":undefined});
          if (/undefined|NaN|SN-111/.test(body()) || one('img[src="x"]')) throw Error(body());
          const [selector,type,key] = cases[id];
          if (id==="res-transfer") one("[data-rk-review]").click();
          if (id==="motion-cash") {
            one(".cl-range").value="14500";
            one(".cl-range").dispatchEvent(new Event("input"));
          }
          if (id==="motion-space") {
            await one("img").decode();
            if (!one("img").src.startsWith("data:image/jpeg;")) throw Error("missing embedded floor illustration");
          }
          if (id==="motion-revenue" && !one(".rev-kpi").textContent.includes("3,500")) throw Error("incorrect total");
          events.length = 0;
          const button = one(selector);
          button.click();
          const [event] = events;
          if (events.length!==1 || event.type!==type || (key && event.id!==key))
            throw Error("unexpected event "+JSON.stringify(events)+" "+body());
          if (id==="res-transfer" && (event.from!=="from" || event.to!=="to")) throw Error("wrong transfer pair");
          if (id==="motion-space" && event.temp!==25) throw Error("wrong setpoint");
          if (id==="motion-cash" && event.groups[0].amount!==14500) throw Error("wrong budget");
          view.destroy();
          button.click();
          if (events.length!==1 || host.childElementCount) throw Error("stale instance");
        } catch(e) { throw Error(id+" "+e.message); }
      }
      if (JSON.stringify(data)!==snapshot) throw Error("mutated host data");
      if (widths.length) throw Error("overflows "+JSON.stringify(widths));
      return list.length;
    });
    assert.deepEqual(errors,[]);
    assert.equal(count,31);
    console.log(engine+" · "+count+" original domain components mounted independently and exercised");
  } finally {
    await browser.close();
  }
}
test().catch(e=>{console.error(e);process.exitCode=1;});
