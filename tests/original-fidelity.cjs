// Compare the original reference and an independent HTML document in the same browser.
// Optional ORBIT_BASELINE points to an older, standalone Orbit snapshot for migration QA.
const {chromium}=require("playwright");
const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs");
const {pathToFileURL}=require("node:url");
(async()=>{
  const browser=await chromium.launch();
  const failed=[];
  let count=0;
  try {
    for(const [width,theme] of [[1800,"ink"],[1430,"glass"],[390,"ink"],[390,"glass"]]){
      const ctx=await browser.newContext({viewport:{width,height:1060}, reducedMotion:"reduce"});
      const ref=await ctx.newPage(),out=await ctx.newPage();
      for (const page of [ref,out]) page.on("pageerror",e=>failed.push(e.message));
      const baseline=process.env.ORBIT_BASELINE||path.resolve(__dirname,"../saas-ui-composer/assets/orbit.html");
      await ref.goto(pathToFileURL(baseline).href+"?tool=tactile&theme="+theme);
      await out.route("**/*",route=>{
        const file=new URL(route.request().url()).pathname;
        if(file==="/") return route.fulfill({contentType:"text/html",body:"<!doctype html><html lang=zh-CN><body style='margin:0'><div id=host></div></body></html>"});
        if(!/^\/(panel-layout|(original\/)?[a-z]+)\.mjs$/.test(file)) return route.abort();
        return route.fulfill({contentType:"text/javascript",path:path.join(__dirname,"../saas-ui-composer/components",file)});
      });
      await out.goto("http://test.invalid/");
      const meta=await ref.evaluate(()=>({
        ids:[...document.querySelectorAll(".kit-cell")].map(n=>n.id),
        width:document.querySelector("#content").getBoundingClientRect().width,
        background:getComputedStyle(document.documentElement).getPropertyValue("--canvas"),
        palette:document.documentElement.dataset.palette
      }));
      assert.equal(meta.palette,theme);
      assert.ok(meta.ids.length>=64);
      const ids=process.env.SAMPLE?process.env.SAMPLE.split(","):meta.ids;
      for (const id of ids){
        const box=await ref.evaluate(id=>{
          const el=document.getElementById(id);
          el.scrollIntoView({block:"center",behavior:"instant"});
          const {x,y,width,height}=el.getBoundingClientRect();
          return {x,y,width,height};
        },id);
        await out.evaluate(async ({id,box,meta,theme})=>{
          const {mount}=await import("/index.mjs");
          const host=document.querySelector("#host");
          Object.assign(host.style,{position:"fixed",left:box.x+"px",top:box.y+"px",width:box.width+"px",height:box.height+"px"});
          document.body.style.background=meta.background;
          mount(id,host,{theme,surfaceWidth:meta.width});
        },{id,box,meta,theme});
        // Exclude the two outer pixels where the host canvas casts its own shadow.
        const options={clip:{x:box.x+2,y:box.y+2,width:box.width-4,height:box.height-4},animations:"disabled"};
        const [a,b]=await Promise.all([ref.screenshot(options),out.screenshot(options)]);
        count++;
        if(a.equals(b)) continue;
        const error=await out.evaluate(async ([a,b])=>{
          async function load(b){
            const image=new Image();image.src="data:image/png;base64,"+b;await image.decode();
            const canvas=document.createElement("canvas");
            canvas.width=image.width;canvas.height=image.height;
            const c=canvas.getContext("2d");c.drawImage(image,0,0);
            return c.getImageData(0,0,canvas.width,canvas.height).data;
          }
          const [x,y]=await Promise.all([load(a),load(b)]);
          // Anti-aliased SVG paths can shift by a fraction of a device pixel when composited.
          // Compare mean absolute channel error over the whole crop on the 0..255 scale.
          if(x.length!==y.length) return Infinity;
          let diffs=0;
          for (let i=0;i<x.length;i+=4)
            diffs+=Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2]));
          return diffs/(x.length/4);
        },[a.toString("base64"),b.toString("base64")]);
        if(error>0.5) {
          if(process.env.DIFF_DIR) [a,b].forEach((v,i)=>fs.writeFileSync(path.join(process.env.DIFF_DIR,`${id}-${theme}-${width}-${i}.png`),v));
          failed.push([width,theme,id,+error.toFixed(4)]);
        }
      }
      console.log(width,theme,ids.length,"tested, cumulative mismatches",failed.length);
      await ctx.close();
    }
    console.log(count,"pairs checked");
    assert.deepEqual(failed,[]);
  } finally {await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,1500));process.exitCode=1});
