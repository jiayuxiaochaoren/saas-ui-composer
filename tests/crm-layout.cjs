// Check the rendered self-contained file, including controls only available after opening a dialog.
const assert=require("node:assert/strict");
const {resolve}=require("node:path");
const {pathToFileURL}=require("node:url");
const geometry=require("../saas-ui-composer/scripts/geometry-audit.js");
const engine=process.env.ENGINE||"chromium";
const url=pathToFileURL(resolve(__dirname,"../saas-ui-composer/assets/crm.html")).href+"?preview=1";
const fixtures=[
  ["overview"],["tasks"],["customers",["#ac-level","[data-page-size]"]],["leads",["#ac-source","[data-page-size]"]],
  ["contacts",["#ac-primary","#ac-customer","[data-page-size]"]],["pipeline",["#cp-stage","#cp-sort"]],
  ["contracts",["[data-page-size]"]],["payments",["[data-page-size]"]],["reports"],["team"],["log",["[data-page-size]"]],
  ["overview",["#cp-deal-form [name=customer]","#cp-deal-form [name=stage]"],"cs-new"],
  ["tasks",["#ct-edit [name=customer]","#ct-edit [name=deal]"],"ct-new"],
  ["tasks",["#ct-edit [name=method]","#ct-edit [name=deal]"],"ct-call"],
  ["tasks",["#ct-edit [name=customer]"],"ct-move"],
  ["leads",["#ac-editor [name=owner]"],"ac-lead"],
  ["leads",["#ac-editor [name=owner]","#ac-editor [name=level]"],"ac-convert"],
  ["customers",["#ac-editor [name=owner]","#ac-editor [name=level]"],"ac-customer"],
  ["contacts",["#ac-editor [name=customer]"],"ac-add-person"],
  ["pipeline",["#cp-move-form [name=to]"],"cp-move"],
  ["payments",["#cp-pay-form [name=contract]"],"cp-pay"],
];
(async()=>{
  const b=await require("playwright")[engine].launch({executablePath:process.env[engine.toUpperCase()]});
  try{
    const p=await b.newPage({reducedMotion:"reduce"});
    p.setDefaultTimeout(3500);
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url);
    let count=0;
    for(const width of [320,390,768,981,1280,1440,1920,2560,3440]){
      await p.setViewportSize({width,height:960});
      for(const narrow of width>=1920?[false,true]:[false]){
        await p.evaluate(v=>document.body.classList.toggle("narrow",v),narrow);
        for(const [page,required=[],act] of fixtures){
          if(act&&![320,390,768,1440].includes(width))continue;
          try{
            await p.goto(url+"#"+page);
            await p.waitForFunction(key=>document.body.dataset.page===key,page);
            if(act){
              await p.locator('[data-act="'+act+'"]:visible').first().click();
              await p.locator("#dialog[open]").waitFor();
            }
            await p.evaluate(async()=>{
              await document.fonts.ready;
              await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
            });
            const requiredControls=act||["log","team"].includes(page)?required:["#crm-scope",...required];
            const result=await p.evaluate(geometry,{requiredControls,workspace:"#workspace",main:"#main",discoverRows:true});
            count+=result.controls.length;
            const issues=[...result.workspaceIssues,...result.controlIssues,...result.rowIssues];
            if(result.pageOverflow>1)issues.push("页面超宽");
            if(!act&&page==="customers"&&width>=1280) {
              const alignment=await p.evaluate(()=>{
                const box=name=>document.querySelector(".ac-"+name).getBoundingClientRect();
                const axes=[];
                function check(names,edges){
                  const rects=names.map(box);
                  for(const edge of edges){
                    const values=rects.map(rect=>rect[edge]);
                    if(values.some(n=>n<=0)||Math.max(...values)-Math.min(...values)>1)
                      axes.push([names,edge,values]);
                  }
                }
                check(["queue","summary"],["top"]);
                check(["deals","history"],["top","bottom"]);
                check(["receipts","contacts"],["top","bottom"]);
                const wide=box("case").width>=1150;
                if(wide)check(["summary","agenda"],["top","bottom"]);
                check(wide?["summary","deals","receipts"]:["deals","receipts"],["left","right"]);
                check(wide?["agenda","history","contacts"]:["history","contacts"],["left","right"]);
                return axes;
              });
              issues.push(...alignment);
            }
            if(act&&await p.locator("#dialog").evaluate(el=>el.scrollWidth>el.clientWidth+1))issues.push("弹窗超宽");
            if(issues.length)errors.push([page,width,act,...issues.slice(0,4)]);
            if(act)await p.keyboard.press("Escape");
          }catch(e){errors.push([page,width,act,e.message.slice(0,125)])}
        }
      }
    }
    console.log(engine,count,"controls",errors.length,"issues",JSON.stringify(errors.slice(0,20)));
    assert.equal(errors.length,0);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
