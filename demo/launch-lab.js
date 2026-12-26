// The lab is allowed to change presentation only. Keep this frame's business
// state (including edits and dialogs) independent of the comparison neighbour.
if (window.parent !== window && params.get("labFrame")==="1") {
 document.documentElement.dataset.labFrame="";
 window.addEventListener("message",e=>{
  if(e.source!==parent || e.data?.orbitLab!=="apply" ||
    (e.origin!==location.origin && !(location.protocol==="file:" && e.origin==="null")))return;
  const layout=layouts.includes(e.data.layout)?e.data.layout:"A";
  const language=Object.hasOwn(launchLanguages,e.data.expression)?launchLanguages[e.data.expression]:null;
  if(trialLanguage===language && state.view===layout && !state.second)return;
  trialLanguage=language;
  state.view=layout;
  state.second=null;
  if (state.page==="overview")render();
 });
}
