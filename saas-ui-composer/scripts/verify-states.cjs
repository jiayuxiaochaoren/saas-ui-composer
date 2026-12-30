"use strict";
// Caller owns navigation, dialog opening and any data changes. Probe the current
// scene only and cancel each custom picker without committing a choice.
async function verifyStates(page, {scope, required = [], allowNative = [], timeout = 2200} = {}) {
  const options = {scope, allowNative};
  const browser = page.context().browser()?.browserType().name();
  const tab = browser === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
  const samples = [], issues = [], missing = [], fallbacks = [], transitions = [];
  const viewport = page.viewportSize();
  const report = () => {
    const status = issues.length ? "failed" :
      missing.length || fallbacks.length || !required.length || !samples.length ? "unverified" : "verified";
    return {scope,viewport,browser,required,samples,transitions,issues,missing,fallbacks,status,passed:status==="verified"};
  };
  if (!await page.evaluate(() => !!globalThis.OrbitVisual?.targets)) {
    missing.push({code:"guard-unavailable"});
    return report();
  }
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const initial = await page.evaluate(o => OrbitVisual.check(o),options);
  fallbacks.push(...initial.fallbacks);
  const records = [...initial.navigation,...initial.rows,...initial.controls];
  for (const kind of required)
    if (!records.some(r => r.kind === kind && !r.disabled)) missing.push({code:"missing-target",kind});
  for (const issue of initial.issues)
    if (issue.disabled || issue.mode === "native" || issue.code === "visual-scope")
      issues.push({...issue,state:"initial"});
  const away = () => page.mouse.move(0,0);
  for (const {key,kind,mode,disabled} of records) {
    if (disabled || mode === "native") continue;
    // CSS can move the arrow, but cannot prove the OS picker ever opened.
    if(mode==="styled"&&!fallbacks.some(r=>r.key===key))
      missing.push({code:"system-popup-unverified",kind,key});
    const handle = await page.evaluateHandle(({key,options}) =>
      OrbitVisual.targets(options).find(t => t.key === key)?.node,{key,options});
    const node = handle.asElement();
    let state = "rest", restRing, restPaint, edges;
    try {
      if (!node) { missing.push({code:"missing-target",kind,key}); continue; }
      const sample = async next => {
        state = next;
        const snap = await node.evaluate(async (el,{key,options,timeout,opening}) => {
          const frame = () => new Promise(ok => requestAnimationFrame(ok));
          const deadline=performance.now()+timeout, moving=[];
          const panel=el.getRootNode().getElementById(el.getAttribute("aria-controls"));
          // The arrow normally rotates inside the trigger. Waiting for the
          // trigger alone samples the rotated bounding box as static padding.
          const active=()=>[el,panel].some(n=>n?.getAnimations({subtree:true}).some(a=>
            a.effect?.getTiming().iterations!==Infinity && (a.pending||a.playState==="running")));
          await frame();
          while(active() && performance.now()<deadline) {
            if(opening){
              const r=OrbitVisual.check(options).controls.find(c=>c.key===key);
              if(r) moving.push({gap:r.gap,reachable:r.popup?.reachable,inside:r.popup?.inside});
            }
            await frame();
          }
          if(active()) return {unstable:true,moving};
          await frame();
          const current = OrbitVisual.check(options);
          const same = OrbitVisual.targets(options).some(t => t.key === key && t.node === el);
          if (!same) return null;
          const record = [...current.rows,...current.controls,...current.navigation].find(r => r.key === key);
          const style = getComputedStyle(el);
          const outline = style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0 &&
            style.outlineColor !== "rgba(0, 0, 0, 0)" ? style.outline : "";
          const ring = outline + (style.boxShadow !== "none" ? style.boxShadow : "");
          return {record,ring,moving,paint:[style.color,style.backgroundColor],issues:current.issues.filter(i => i.key === key)};
        },{key,options,timeout,opening:state==="open"});
        if (!snap) { missing.push({code:"changed-target",key,state}); return; }
        if (snap.moving.length) {
          transitions.push({key,state,frames:snap.moving});
          if(snap.moving.some(f=>f.gap<0)) issues.push({code:"select-collision",key,state:"transition"});
          if(snap.moving.some(f=>f.reachable===false || f.inside===false))
            issues.push({code:"popup-geometry",key,state:"transition"});
        }
        if (snap.unstable) {missing.push({code:"state-unsettled",key,state});return;}
        const {record,ring} = snap;
        if (state === "rest") {restRing = ring;restPaint = snap.paint;edges = record}
        const cue = !!ring && ring !== restRing ||
          restPaint && snap.paint.every((c,i)=>c!==restPaint[i]) && snap.paint[0]!==snap.paint[1];
        if(kind==="row"&&edges&&!snap.issues.length&&["left","right"].some(k=>Math.abs(record[k]-edges[k])>1))
          issues.push({code:"row-shift",state,key});
        samples.push({...record,state,...(state === "focus" ? {cue} : {})});
        for (const issue of snap.issues) issues.push({...issue,state});
        if (state === "rest" && (record.hover || record.focus) ||
            state === "hover" && !record.hover || state === "focus" && (!record.focus || record.hover))
          missing.push({code:"state-not-reached",key,state});
        if (kind === "navigation" && state === "focus" && record.focus && !cue)
          issues.push({code:"navigation-focus",key,state});
        if (state === "open" && !record.popup) issues.push({code:"popup-not-open",key,state});
        return record;
      };
      await away();
      await node.scrollIntoViewIfNeeded({timeout});
      await node.evaluate(n => { if (n.matches(":focus")) n.blur(); });
      const base = await sample("rest");
      if (!base) continue;
      state = "hover";
      await node.hover({timeout});
      await sample("hover");
      await away();
      // Require a real Tab arrival. Programmatic focus alone can succeed even on tabindex=-1.
      state = "focus";
      await node.focus();
      await page.keyboard.press("Shift+"+tab);
      await page.keyboard.press(tab);
      await sample("focus");
      if (mode === "custom") {
        state = "open";
        await node.click({timeout});
        const open = await sample("open");
        if (open?.popup || await node.evaluate(n=>n.getAttribute("aria-expanded")==="true")) {
          state = "escape";
          await page.keyboard.press("Escape");
          const closed = await sample("escape");
          if (closed?.popup || !await node.evaluate(n =>
            n.matches(":focus") || !!n.parentElement?.querySelector("input:focus")))
            issues.push({code:"popup-restore",key,state});
        }
      }
    } catch (error) {
      missing.push({code:"interaction-unavailable",key,state,error:error.name});
    } finally {
      await handle.dispose();
    }
  }
  return report();
}
module.exports = {verifyStates};
