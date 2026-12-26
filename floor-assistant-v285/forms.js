// Older Safari versions do not support field-sizing:content.
if(!CSS.supports('field-sizing','content')){
 const observer=new ResizeObserver(entries=>{
  for(const {target} of entries)if(target.clientWidth!==target._lastWidth)fit(target);
 });
 function fit(el){
  if(!el.matches('textarea')||!el.clientWidth)return;
  el._lastWidth=el.clientWidth;
  el.style.setProperty('height','auto','important');
  el.style.setProperty('height',el.scrollHeight+2+'px','important');
 }
 function register(root){
  if(root.nodeType!==1)return;
  if(root.matches('textarea'))observer.observe(root);
  root.querySelectorAll('textarea').forEach(el=>observer.observe(el));
 }
 register(document.body);
 new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(register))).observe(document.body,{subtree:true,childList:true});
 document.addEventListener('input',e=>fit(e.target));
}
