/* V494: independent continuous web reading and physical A4 PDF/print.
   This module never writes business records or changes saved contract HTML. */
(function(){
'use strict';
const CSS="\n/* Print/PDF only: physical A4 geometry, independent of the screen viewport. */\n.v492-sheet{position:relative!important;display:block!important;width:210mm!important;min-width:210mm!important;max-width:210mm!important;height:297mm!important;padding:18mm!important;margin:0!important;border:0!important;overflow:hidden!important;flex:none!important;box-sizing:border-box!important;background:#fff!important;color:#000!important;font-family:\"SimSun\",\"Songti SC\",\"Noto Serif CJK SC\",serif!important;font-size:12pt!important;line-height:1.5!important;letter-spacing:normal!important;-webkit-text-size-adjust:none!important;text-size-adjust:none!important}\n.v492-sheet *{box-sizing:border-box;color:#000!important}\n.v492-body{display:flow-root!important;width:174mm!important;min-width:174mm!important;max-width:174mm!important;margin:0!important;padding:0!important;box-sizing:border-box!important}\n.v492-sheet .contract-title{font-family:\"SimHei\",\"Heiti SC\",\"PingFang SC\",\"Noto Sans CJK SC\",sans-serif!important;font-size:22pt!important;font-weight:700!important;text-align:center!important;line-height:1.4!important;letter-spacing:normal!important;margin:0 0 12pt!important}\n.v492-sheet h3{font-family:\"SimHei\",\"Heiti SC\",\"PingFang SC\",\"Noto Sans CJK SC\",sans-serif!important;font-size:14pt!important;font-weight:700!important;line-height:1.4!important;margin:10pt 0 6pt!important;break-after:avoid;page-break-after:avoid}\n.v492-sheet .contract-info,.v492-sheet .contract-sign{display:grid!important;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)!important;gap:0 8pt!important;font-size:12pt!important;line-height:1.5!important;margin:0 0 6pt!important;overflow-wrap:anywhere;break-inside:avoid}\n.v492-sheet .contract-info>div,.v492-sheet .contract-sign>div{min-width:0;overflow-wrap:anywhere}\n.v492-sheet p,.v492-sheet .contract-text,.v492-sheet .contract-account{font-size:12pt!important;line-height:1.5!important;margin:0 0 6pt!important;overflow-wrap:anywhere;orphans:2;widows:2}\n.v492-sheet .contract-account{border-top:1px solid #444!important;padding-top:6pt!important;margin-top:6pt!important;break-inside:avoid;page-break-inside:avoid}\n.v492-sheet .contract-table{width:100%!important;table-layout:fixed!important;border-collapse:collapse!important;font-size:12pt!important;line-height:1.5!important;margin:0 0 6pt!important}\n.v492-sheet .contract-table th,.v492-sheet .contract-table td{font-family:inherit!important;font-size:12pt!important;line-height:1.5!important;text-align:center!important;vertical-align:middle!important;padding:4pt 3pt!important;border:1px solid #555!important;overflow-wrap:anywhere}\n.v492-sheet .contract-table th{font-weight:700!important;background:#f3f3f3!important}\n.v492-sheet .contract-table tr{break-inside:avoid;page-break-inside:avoid}\n.v492-sheet .v492-total{font-size:16pt!important;font-weight:700!important;line-height:1.5!important;margin:0 0 6pt!important}\n.v492-sheet .v492-total *{font-size:inherit!important;font-weight:700!important}\n.v492-page-no{position:absolute!important;left:18mm!important;right:18mm!important;bottom:6mm!important;text-align:center!important;font-size:10.5pt!important;line-height:1.5!important;font-weight:400!important}\n.v492-print-pages{display:none}\n#contractPreview.v492-source-hidden:not([contenteditable=\"true\"]){display:none!important}\n#contractPreview[contenteditable=\"true\"]+.v494-online{display:none!important}\n/* Screen only: continuous reading, without A4 pages or scaling. */\n@media screen{\n #contractDoc{margin:0!important;min-width:0!important}\n #contractDoc>.box{padding:0!important;min-width:0!important;background:transparent!important;border:0!important;box-shadow:none!important}\n .v492-viewport{width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;padding:0!important;overflow:visible!important}\n .v494-online,#contractPreview{display:block;box-sizing:border-box!important;width:100%!important;max-width:760px!important;min-width:0!important;margin:0 auto!important;padding:28px 16px 32px!important;height:auto!important;background:#fcfbf8!important;color:#33383d!important;border:0!important;box-shadow:none!important;overflow:visible!important;font-family:-apple-system,BlinkMacSystemFont,\"PingFang SC\",\"Microsoft YaHei\",\"Noto Sans CJK SC\",sans-serif!important;font-size:17px!important;line-height:1.7!important;letter-spacing:normal!important;-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important;overflow-wrap:anywhere}\n .v494-online *,#contractPreview *{box-sizing:border-box;min-width:0}\n .v494-online .contract-title,#contractPreview .contract-title{font-size:24px!important;font-weight:700!important;line-height:1.4!important;text-align:center!important;color:#20262b!important;letter-spacing:normal!important;margin:0 0 24px!important}\n .v494-online h3,#contractPreview h3{font-size:19px!important;font-weight:700!important;line-height:1.45!important;color:#20262b!important;margin:24px 0 8px!important;padding:0 0 5px!important;border-bottom:1px solid #e3e2de!important}\n .v494-online .contract-info,.v494-online .contract-sign,#contractPreview .contract-info,#contractPreview .contract-sign{display:grid!important;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)!important;gap:6px 16px!important;font-size:inherit!important;line-height:1.7!important;margin:0 0 16px!important;overflow-wrap:anywhere}\n .v494-online .contract-info>div,.v494-online .contract-sign>div,#contractPreview .contract-info>div,#contractPreview .contract-sign>div{white-space:normal!important;overflow-wrap:anywhere;word-break:normal}\n .v494-online p,.v494-online .contract-text,.v494-online .contract-account,#contractPreview p,#contractPreview .contract-text,#contractPreview .contract-account{font-size:inherit!important;line-height:1.7!important;color:#33383d!important;margin:0 0 11px!important;white-space:normal!important;overflow-wrap:anywhere}\n .v494-online .contract-account,#contractPreview .contract-account{border-top:1px solid #deded8!important;padding-top:14px!important;margin-top:24px!important}\n .v494-online .contract-table,#contractPreview .contract-table{width:100%!important;max-width:100%!important;table-layout:fixed!important;border-collapse:collapse!important;font-size:inherit!important;line-height:1.7!important;margin:0 0 14px!important}\n .v494-online .contract-table th,.v494-online .contract-table td,#contractPreview .contract-table th,#contractPreview .contract-table td{font-size:inherit!important;line-height:1.5!important;padding:10px 7px!important;text-align:center!important;vertical-align:middle!important;border:1px solid #deded8!important;white-space:normal!important;overflow-wrap:anywhere}\n .v494-online .contract-table th,#contractPreview .contract-table th{background:#f0efeb!important;font-weight:700!important;color:#20262b!important}\n .v494-online .v494-total,#contractPreview p:has([data-contract-total]){display:block!important;background:#efefea!important;padding:14px 16px!important;border-radius:8px!important;font-size:18px!important;font-weight:700!important;line-height:1.6!important;margin:12px 0 16px!important;overflow-wrap:anywhere}\n .v494-total-line{display:flex;flex-wrap:wrap;gap:2px 6px;align-items:baseline}\n .v494-total-line+.v494-total-line{margin-top:8px}\n .v494-total-line [data-contract-total]{font-size:22px!important;font-weight:750!important}\n .v494-total-line [data-contract-total-cn]{min-width:0;max-width:100%;overflow-wrap:anywhere}\n #contractDoc .contract-actions,#contractDoc .contract-edit-tip{max-width:760px!important;margin-left:auto!important;margin-right:auto!important}\n}\n@media screen and (max-width:639px){\n .v494-online,#contractPreview{font-size:16px!important;padding:24px 16px 28px!important}\n .v494-online h3,#contractPreview h3{font-size:18px!important}\n .v494-online .contract-info,.v494-online .contract-sign,#contractPreview .contract-info,#contractPreview .contract-sign{grid-template-columns:minmax(0,1fr)!important;gap:5px!important}\n .v494-online .contract-table,.v494-online .contract-table tbody,.v494-online .contract-table tr{display:block!important;width:100%!important;max-width:100%!important}\n .v494-online .contract-table thead{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)}\n .v494-online .contract-table tbody tr{border:1px solid #deded8!important;background:#fff!important;border-radius:8px!important;padding:8px 12px!important;margin:0 0 10px!important}\n .v494-online .contract-table td{display:grid!important;grid-template-columns:minmax(64px,28%) minmax(0,1fr)!important;gap:8px!important;width:100%!important;text-align:left!important;border:0!important;border-bottom:1px solid #eeede9!important;padding:9px 0!important;align-items:baseline}\n .v494-online .contract-table td:last-child{border-bottom:0!important;font-weight:700!important}\n .v494-online .contract-table td::before{content:attr(data-v494-label);color:#62686d;font-weight:500}\n .v494-online .v494-field-value{min-width:0;overflow-wrap:anywhere}\n .v494-online .v494-total{font-size:18px!important;padding:12px!important}\n .v494-online .v494-total-line{display:block}\n .v494-online .v494-total-line [data-contract-total-cn]{display:block;margin-top:2px}\n}\n@media print{\n body.print-contract>.app{display:none!important}\n body.print-contract>.v492-print-pages,.v494-standalone>.v492-print-pages{display:block!important;margin:0!important;padding:0!important}\n body.print-contract,.v494-standalone{margin:0!important;padding:0!important;background:#fff!important}\n .v494-standalone>.v494-online{display:none!important}\n .v492-sheet{break-after:page;page-break-after:always;outline:0!important;box-shadow:none!important}\n .v492-sheet:last-child{break-after:auto;page-break-after:auto}\n}";
const style=document.createElement('style');style.id='v492-contract-style';style.textContent=CSS;document.head.appendChild(style);
const LIMIT=261*96/25.4;
function clean(el){
 const x=el.cloneNode(true);
 for(const a of [x,...x.querySelectorAll('*')]){a.removeAttribute('id');a.removeAttribute('contenteditable');a.removeAttribute('tabindex');a.removeAttribute('spellcheck');a.removeAttribute('inputmode')}
 x.querySelectorAll('.print-hide').forEach(n=>n.remove());
 return x;
}
function total(el){return el?.tagName==='P'&&(!!el.querySelector('[data-contract-total]')||/^\s*合同总价[：:]/.test(el.textContent))}
function parts(el){
 const out=[];let p=el.cloneNode(false);
 for(const n of el.childNodes){
  if(n.nodeName==='BR'){out.push(p);p=el.cloneNode(false)}
  else p.appendChild(n.cloneNode(true));
 }
 out.push(p);for(const q of out)if(!q.childNodes.length)q.appendChild(document.createElement('br'));
 return out;
}
function paginate(source){
 if(!source||!source.children.length)throw Error('合同内容为空');
 const host=document.createElement('div');
 host.style.cssText='position:fixed;left:-15000px;top:0;width:210mm;pointer-events:none;visibility:hidden;z-index:-9999';
 document.body.appendChild(host);
 const pages=[];let page,body,pending=[];
 function newPage(){
  page=document.createElement('div');page.className='v492-sheet';
  body=document.createElement('div');body.className='v492-body';page.appendChild(body);
  host.appendChild(page);pages.push(page);
 }
 function fits(){return body.getBoundingClientRect().height<=LIMIT-.25&&body.scrollWidth<=body.clientWidth+1}
 function attempt(nodes){
  for(const el of nodes)body.appendChild(el);
  if(fits())return true;
  for(const el of nodes)el.remove();return false;
 }
 function next(){if(body.children.length)newPage()}
 function group(nodes){
  const all=[...pending,...nodes];pending=[];
  if(attempt(all))return;
  next();if(attempt(all))return;
  throw Error('单个合同签署区域、表格行或信息块超出A4可用区域，请调整内容结构');
 }
 // Split a long custom paragraph without losing inline markup or any text.
 function splitLong(p){
  const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);const ts=[];let n,len=0;
  while((n=walker.nextNode())){ts.push({n,from:len,to:len+n.length});len+=n.length}
  if(!len)throw Error('合同段落无法分页');
  const full=p.textContent;
  function slice(a,b){
   const q=p.cloneNode(false),r=document.createRange();
   const first=ts.find(x=>x.to>a)||ts[ts.length-1],last=ts.find(x=>x.to>=b)||ts[ts.length-1];
   r.setStart(first.n,a-first.from);r.setEnd(last.n,b-last.from);q.appendChild(r.cloneContents());return q;
  }
  function safe(b){if(b<len&&b>0&&/[\uD800-\uDBFF]/.test(full[b-1])&&/[\uDC00-\uDFFF]/.test(full[b]))return b-1;return b}
  let a=0;
  while(a<len){
   let lo=a+1,hi=len,best=a;
   while(lo<=hi){
    const mid=Math.floor((lo+hi)/2),end=safe(mid);
    if(end<=a){lo=mid+1;continue}
    const q=slice(a,end),nodes=[...pending,q];
    if(attempt(nodes)){for(const x of nodes)x.remove();best=end;lo=mid+1}else hi=mid-1;
   }
   if(best<=a){if(body.children.length){newPage();continue}throw Error('合同长段落无法安全分页')}
   const nodes=[...pending,slice(a,best)];if(!attempt(nodes))throw Error('合同段落分页尺寸变化');
   pending=[];a=best;if(a<len)newPage();
  }
 }
 function paragraph(p){
  const nodes=[...pending,p];
  if(attempt(nodes)){pending=[];return}
  next();if(attempt(nodes)){pending=[];return}
  splitLong(p);
 }
 function table(el,lastTotal){
  const rows=[...el.tBodies].flatMap(t=>[...t.rows]);
  if(!rows.length){group(lastTotal?[el,lastTotal]:[el]);return}
  // Fixed columns across pages, repeated table header, each product row kept whole.
  function fragment(row){
   const t=el.cloneNode(false);
   if(el.caption)t.appendChild(el.caption.cloneNode(true));
   if(el.querySelector('colgroup'))t.appendChild(el.querySelector('colgroup').cloneNode(true));
   else if(row.cells.length===5){const cg=document.createElement('colgroup');for(const w of [28,24,12,16,20]){const col=document.createElement('col');col.style.width=w+'%';cg.appendChild(col)}t.appendChild(cg)}
   if(el.tHead)t.appendChild(el.tHead.cloneNode(true));
   const b=document.createElement('tbody');b.appendChild(row);t.appendChild(b);return t;
  }
  let active=null;
  for(let i=0;i<rows.length;i++){
   const row=rows[i].cloneNode(true),end=i===rows.length-1&&lastTotal;
   if(active){
    active.tBodies[0].appendChild(row);if(end)body.appendChild(lastTotal);
    if(fits())continue;
    row.remove();if(end)lastTotal.remove();next();active=null;
   }
   const t=fragment(row);const nodes=[...pending,t,...(end?[lastTotal]:[])];
   if(!attempt(nodes)){next();if(!attempt(nodes)){
    // A total can continue on the next page, but never truncate the product row.
    if(!end||!attempt([...pending,t]))throw Error('单条产品明细超出A4可用区域');
    pending=[];next();paragraph(lastTotal);active=null;continue;
   }}
   pending=[];active=t;
  }
 }
 try{
  newPage();
  const cs=[...source.children].filter(x=>!x.classList.contains('print-hide')).map(clean);
  for(let i=0;i<cs.length;i++){
   const el=cs[i];
   if(el.matches('h3,.contract-title')){pending.push(el);continue}
   if(el.matches('.contract-table')){
    const t=total(cs[i+1])?cs[++i]:null;if(t)t.classList.add('v492-total');table(el,t);continue;
   }
   if(total(el)){el.classList.add('v492-total');paragraph(el);continue}
   if(el.matches('p,.contract-text')&&!el.matches('.contract-account,.contract-sign')){
    for(const p of parts(el))paragraph(p);
   }else group([el]);
  }
  if(pending.length)group([]);
  if(!body.children.length&&pages.length>1){page.remove();pages.pop()}
  if(!pages.length||pages.some(p=>!p.firstElementChild.children.length))throw Error('合同分页为空');
  pages.forEach((p,i)=>{const f=document.createElement('div');f.className='v492-page-no';f.textContent=(i+1)+' / '+pages.length;p.appendChild(f)});
  return pages.map(p=>p.cloneNode(true));
 }finally{host.remove()}
}
function onlineView(src){
 const root=document.createElement('div');root.className='v494-online';
 for(const el of [...src.children].filter(x=>!x.classList.contains('print-hide')).map(clean)){
  if(total(el)){
   el.classList.add('v494-total');
   const cn=el.querySelector('[data-contract-total-cn]'),label=cn?.previousElementSibling;
   if(label&&label.parentNode===el&&cn.parentNode===el){
    const first=document.createElement('div'),second=document.createElement('div');
    first.className=second.className='v494-total-line';
    let line=first;
    for(const n of [...el.childNodes]){if(n===label)line=second;line.appendChild(n)}
    const box=document.createElement('div');box.className=el.className;box.append(first,second);root.appendChild(box);continue;
   }
  }
  if(el.matches('p,.contract-text')&&!total(el)&&!el.matches('.contract-account,.contract-sign')){
   for(const p of parts(el))root.appendChild(p);
   continue;
  }
  if(el.matches('.contract-table')){
   const headers=[...(el.tHead?.rows[0]?.cells||[])].map(x=>x.textContent);
   for(const row of [...el.tBodies].flatMap(t=>[...t.rows])){
    [...row.cells].forEach((cell,i)=>{
     cell.dataset.v494Label=headers[i]||'';
     const span=document.createElement('span');span.className='v494-field-value';
     while(cell.firstChild)span.appendChild(cell.firstChild);
     cell.appendChild(span);
    });
   }
  }
  root.appendChild(el);
 }
 return root;
}

let previewRoot,viewport,source,scheduled=false,signature='';
function refresh(){
 if(!source||!source.children.length||source.getAttribute('contenteditable')==='true')return;
 const key=source.innerHTML;
 if(key===signature&&previewRoot.children.length)return;
 try{
  const view=onlineView(source);
  previewRoot.replaceChildren(...view.childNodes);signature=key;source.classList.add('v492-source-hidden');
 }catch(e){source.classList.remove('v492-source-hidden');previewRoot.replaceChildren();signature='';console.warn('合同分页预览失败',e.message)}
}
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;refresh()})}
function mount(){
 source=document.getElementById('contractPreview');if(!source)return;
 viewport=document.createElement('div');viewport.className='v492-viewport';
 source.parentNode.insertBefore(viewport,source);viewport.appendChild(source);
 previewRoot=document.createElement('div');previewRoot.className='v494-online';viewport.appendChild(previewRoot);
 new MutationObserver(schedule).observe(source,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['contenteditable']});
 window.addEventListener('muye-contract-preview-ready',schedule);window.addEventListener('muye-contract-saved',schedule);
 if(document.fonts?.ready)document.fonts.ready.then(()=>{signature='';schedule()});
 schedule();
}
function preparePrint(src){
 const pages=paginate(src),root=document.createElement('div');root.className='v492-print-pages';root.append(...pages);
 const printStyle=document.createElement('style');printStyle.textContent='@page{size:A4 portrait;margin:0}';
 document.head.appendChild(printStyle);document.body.appendChild(root);
 const dispose=()=>{root.remove();printStyle.remove();observer.disconnect();window.removeEventListener('afterprint',dispose)};
 const observer=new MutationObserver(()=>{if(!document.body.classList.contains('print-contract'))dispose()});
 observer.observe(document.body,{attributes:true,attributeFilter:['class']});window.addEventListener('afterprint',dispose,{once:true});
 return root;
}
function standalone(src){
 const pages=paginate(src).map(p=>p.outerHTML).join('');
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>木地板订货合同</title><style>'+CSS+'body{margin:0;background:#f4f3ef}@page{size:A4 portrait;margin:0}</style></head><body class="v494-standalone">'+onlineView(src).outerHTML+'<div class="v492-print-pages">'+pages+'</div></body></html>';
}
async function pdf(src){
 const pages=paginate(src);
 const doc=new window.jspdf.jsPDF({orientation:'p',unit:'mm',format:'a4',compress:true});
 for(let i=0;i<pages.length;i++){
  const host=document.createElement('div');host.style.cssText='position:fixed;left:-15000px;top:0;width:210mm;pointer-events:none;z-index:-9999;background:#fff';
  host.appendChild(pages[i]);document.body.appendChild(host);
  let canvas;
  try{
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const bounds=pages[i].getBoundingClientRect();
   canvas=await window.html2canvas(pages[i],{scale:3,width:Math.ceil(bounds.width),height:Math.ceil(bounds.height),windowWidth:Math.ceil(bounds.width),windowHeight:Math.ceil(bounds.height),backgroundColor:'#fff',useCORS:true,logging:false,scrollX:0,scrollY:0,foreignObjectRendering:false});
   if(!canvas.width||!canvas.height||Math.abs(canvas.width/canvas.height-210/297)>.003)throw Error('A4渲染比例校验失败');
   if(i)doc.addPage('a4','p');
   doc.addImage(canvas.toDataURL('image/png'),'PNG',0,0,210,297,undefined,'FAST');
  }finally{host.remove();if(canvas){canvas.width=1;canvas.height=1}}
 }
 return doc.output('blob');
}
window.MuyeContractLayoutV492={paginate,pdf,preparePrint,standalone,refresh,onlineView,css:CSS};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();