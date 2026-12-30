// Exercise a real CLI export including a shadow-root control on file://.
const {chromium,webkit}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict'),os=require('node:os');
const run=async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'composer-motion-'));
 const wk=process.argv.includes('--webkit');
 const browser=await (wk?webkit:chromium).launch({executablePath:wk?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH});
 try{
  require('node:child_process').execFileSync(process.execPath,[require.resolve('../saas-ui-composer/scripts/design.js'),'-','--css-out','page.css','--motion-out','motion.js','--controls-out','controls.js'],{cwd:temp,input:'切换记录',env:{...process.env,SAAS_UI_COMPOSER_OFFLINE:'1'}});
  const file=path.join(temp,'page.html');
  fs.writeFileSync(file,`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="page.css">
  <script defer src="controls.js"></script><script defer src="motion.js"></script>
  <body class="o-page"><div id="items"></div><button id="action" class="o-action">更新</button>
  <button id="tab" role="tab" aria-selected="false">详情</button>
  <section id="box" hidden data-o-panel style="--o-enter-ms:408"><strong id="value" data-o-number>1,234.50</strong>
  <svg><path data-o-chart id="curve" d="M0 20L40 10L80 15" stroke="blue"/></svg></section>
  <dialog id="modal" data-o-overlay="dialog" style="--o-enter-ms:170;translate:20px 0">详情</dialog>`);
  const page=await browser.newPage({reducedMotion:'no-preference'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(file).href);
  await page.evaluate(()=>{
   const c=OrbitUI.mount('ui-segment',items,{placement:'inline',items:[{label:'A',value:'a'},{label:'B',value:'b'}],value:'a',onEvent(t,p){if(t==='change')c.update({value:p.value})}});
   window.seg=c;
  });
  await page.waitForTimeout(200);
  const result=await page.evaluate(async()=>{
    const selected=()=>seg.root.querySelector('button[aria-pressed=true]');
    const b=seg.root.querySelectorAll('.segment button')[1];b.focus();b.click();
    const task=OrbitMotion.busy(action,()=>new Promise(r=>window.finish=r));
    tab.setAttribute('aria-selected','true');box.hidden=false;
    await new Promise(requestAnimationFrame);
    const flags=[selected().textContent,selected().getAnimations().length,seg.root.activeElement===selected(),
     getComputedStyle(action,'::after').animationName,tab.getAnimations().length,box.getAnimations().length,
     curve.getAnimations().length,document.querySelector('#value').dataset.oRoll,
     ...[box,curve].map(el=>el.getAnimations()[0]?.effect.getTiming().duration)];
    finish();await task;return flags;
  });
  console.log(browser.browserType().name(),result);
  assert.equal(result[0],'B');assert.ok(result[1]);assert.ok(result[2]);assert.equal(result[3],'orbit-load');
  assert.ok(result[4]&&result[5]&&result[6]&&result[7]);
  assert.deepEqual(result.slice(8),[192,540]);
  assert.deepEqual(await page.evaluate(async()=>{
    const flags=[modal.getAnimations().length];
    modal.showModal();
    modal.insertAdjacentHTML('beforeend','<aside id="drawer" data-o-overlay="drawer" hidden></aside>');
    await Promise.resolve();
    const animation=modal.getAnimations()[0];
    flags.push(animation.effect.getTiming().duration,drawer.getAnimations().length,
      Math.round(modal.getBoundingClientRect().x+modal.offsetWidth/2-innerWidth/2));
    drawer.hidden=false;
    modal.append('更新');
    await Promise.resolve();
    flags.push(animation===modal.getAnimations()[0],drawer.getAnimations().length);
    modal.close();
    await Promise.resolve();
    return [...flags,modal.getAnimations().length,drawer.getAnimations().length];
  }),[0,105,0,20,true,1,0,0]);
  assert.deepEqual(await page.evaluate(async()=>{
    const list=document.createElement('div');
    list.innerHTML='<span data-o-number>123</span>'.repeat(100);
    document.body.append(list);
    await Promise.resolve();
    const total=list.querySelectorAll('[data-o-roll]').length, first=list.firstChild;
    first.textContent='456';
    await Promise.resolve();
    const before=first.dataset.oRoll;
    first.textContent='—';
    await Promise.resolve();
    return [total>0 && total<=48,before,first.hasAttribute('data-o-roll'),first.textContent];
  }),[true,'123',false,'—']);
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(80);
  assert.deepEqual(await page.evaluate(()=>[document.querySelector('[data-o-roll]')===null,action.hasAttribute('aria-busy'),tab.getAnimations().length,curve.getAnimations().length,document.querySelector('#value').textContent]),[true,false,0,0,'1,234.50']);
  assert.equal(await page.evaluate(async()=>{modal.showModal();await Promise.resolve();return modal.getAnimations({subtree:true}).length}),0);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();fs.rmSync(temp,{recursive:true,force:true})}
};
run().catch(e=>{console.error(e);process.exitCode=1})
