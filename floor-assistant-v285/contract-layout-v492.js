/* V493: one A4 layout for editable source, paged preview, PDF and print.
   This module never writes business records or changes saved contract HTML. */
(function(){
'use strict';
const CSS=
'.v492-sheet,#contractPreview{font-family:"SimSun","Songti SC","Noto Serif CJK SC","AR PL SungtiL GB",serif!important;font-size:14pt!important;line-height:1.3!important;color:#000!important;background:#fff!important;box-sizing:border-box!important;letter-spacing:normal!important;text-size-adjust:none!important;-webkit-text-size-adjust:none!important}'+
'.v492-sheet *,#contractPreview *{box-sizing:border-box;color:#000!important}'+
'.v492-sheet .contract-title,#contractPreview .contract-title{font-family:"SimHei","Heiti SC","PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif!important;font-size:22pt!important;font-weight:700!important;text-align:center!important;line-height:1.3!important;letter-spacing:normal!important;margin:0 0 3pt!important}'+
'.v492-sheet h3,#contractPreview h3{font-family:"SimHei","Heiti SC","PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif!important;font-size:15pt!important;font-weight:700!important;line-height:1.3!important;margin:3pt 0!important;break-after:avoid;page-break-after:avoid}'+
'.v492-sheet .contract-info,.v492-sheet .contract-sign,#contractPreview .contract-info,#contractPreview .contract-sign{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:0 10pt!important;font-size:14pt!important;line-height:1.3!important;margin:0 0 3pt!important;overflow-wrap:anywhere;break-inside:avoid}'+
'.v492-sheet .contract-text,.v492-sheet .contract-account,.v492-sheet p,#contractPreview .contract-text,#contractPreview .contract-account,#contractPreview p{font-size:14pt!important;line-height:1.3!important;margin:0 0 3pt!important;overflow-wrap:anywhere;orphans:2;widows:2}'+
'.v492-sheet .contract-account,#contractPreview .contract-account{border-top:1px solid #000!important;padding-top:3pt!important;margin-top:3pt!important;break-inside:avoid;page-break-inside:avoid}'+
'.v492-sheet .contract-table,#contractPreview .contract-table{width:100%!important;table-layout:fixed!important;border-collapse:collapse!important;font-size:13pt!important;line-height:1.3!important;margin:0 0 3pt!important}'+
'.v492-sheet .contract-table th,.v492-sheet .contract-table td,#contractPreview .contract-table th,#contractPreview .contract-table td{font-family:inherit!important;font-size:13pt!important;line-height:1.3!important;text-align:center!important;vertical-align:middle!important;padding:4pt 3pt!important;border:1px solid #000!important;overflow-wrap:anywhere}'+
'.v492-sheet .contract-table th,#contractPreview .contract-table th{font-weight:700!important;background:#fff!important}'+
'.v492-sheet .contract-table tr,#contractPreview .contract-table tr{break-inside:avoid;page-break-inside:avoid}'+
'.v492-sheet .v492-total,#contractPreview p:has([data-contract-total]){font-size:16pt!important;font-weight:700!important;line-height:1.3!important;margin:0 0 3pt!important}'+
'.v492-sheet .v492-total *,#contractPreview p:has([data-contract-total]) *{font-size:inherit!important;font-weight:700!important}'+
'.v492-sheet{position:relative!important;display:block!important;width:210mm!important;min-width:210mm!important;max-width:210mm!important;height:297mm!important;padding:15mm 12mm!important;margin:0!important;border:0!important;overflow:hidden!important;flex:none!important}'+
'.v492-body{display:flow-root!important;width:186mm!important;min-width:186mm!important;max-width:186mm!important;margin:0!important;padding:0!important;box-sizing:border-box!important}'+
'.v492-page-no{position:absolute!important;left:12mm!important;right:12mm!important;bottom:5mm!important;text-align:center!important;font-size:10.5pt!important;line-height:1.3!important;font-weight:400!important}'+
'.v492-viewport{width:100%;max-width:100%;overflow-x:auto;padding:0 0 8px;min-width:0;overscroll-behavior-x:contain}'+
'.v492-preview-pages{display:flex;flex-direction:column;align-items:flex-start;gap:12px;width:max-content;min-width:210mm;margin:0 auto}'+
'.v492-preview-pages .v492-sheet{outline:1px solid #dedede;outline-offset:-1px}'+
'#contractPreview{width:210mm!important;min-width:210mm!important;max-width:210mm!important;padding:15mm 12mm!important;margin:0 auto!important;border:0!important;overflow:visible!important}'+
'#contractPreview.v492-source-hidden:not([contenteditable="true"]){display:none!important}'+
'#contractPreview[contenteditable="true"]+.v492-preview-pages{display:none!important}'+
'.v492-print-pages{display:none}'+
'.v492-sheet .contract-info,#contractPreview .contract-info{grid-template-columns:minmax(0,1.65fr) minmax(0,1fr)!important;gap:0 8pt!important}'+
'.v492-sheet .contract-info>div,#contractPreview .contract-info>div{min-width:0;overflow-wrap:anywhere;word-break:normal}'+
'@media screen{#contractDoc{margin-left:4px!important;margin-right:4px!important}#contractDoc>.box{padding:8px!important;min-width:0!important} .v492-viewport{container-type:inline-size;overflow-x:hidden;padding:0!important} .v492-preview-pages{width:100%!important;min-width:0!important;max-width:none!important;gap:8px!important} .v492-preview-pages>.v492-sheet,#contractPreview{width:100%!important;min-width:0!important;max-width:none!important;height:auto!important;min-height:0!important;padding:16px clamp(8px,2.5vw,35px) 12px!important} .v492-preview-pages>.v492-sheet>.v492-body{width:100%!important;min-width:0!important;max-width:none!important} .v492-preview-pages .v492-page-no{position:static!important;margin-top:8px!important} .v492-preview-pages>.v492-sheet{overflow:visible!important} }'+
'@container (max-width:620px){.v492-preview-pages .contract-info,#contractPreview .contract-info{grid-template-columns:minmax(0,1fr)!important;gap:0!important}.v492-preview-pages .contract-table th,.v492-preview-pages .contract-table td,#contractPreview .contract-table th,#contractPreview .contract-table td{padding:3pt 2pt!important}}'+
'@media print{body.print-contract>.app{display:none!important}body.print-contract>.v492-print-pages{display:block!important;margin:0!important;padding:0!important}body.print-contract{margin:0!important;padding:0!important;background:#fff!important} .v492-sheet{break-after:page;page-break-after:always;outline:0!important;box-shadow:none!important} .v492-sheet:last-child{break-after:auto;page-break-after:auto}}';
const style=document.createElement('style');style.id='v492-contract-style';style.textContent=CSS;document.head.appendChild(style);
const LIMIT=267*96/25.4;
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
let previewRoot,viewport,source,scheduled=false,signature='';
function refresh(){
 if(!source||!source.children.length||source.getAttribute('contenteditable')==='true')return;
 const key=source.innerHTML;
 if(key===signature&&previewRoot.children.length)return;
 try{
  const pages=paginate(source);
  previewRoot.replaceChildren(...pages);signature=key;source.classList.add('v492-source-hidden');
 }catch(e){source.classList.remove('v492-source-hidden');previewRoot.replaceChildren();signature='';console.warn('合同分页预览失败',e.message)}
}
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;refresh()})}
function mount(){
 source=document.getElementById('contractPreview');if(!source)return;
 viewport=document.createElement('div');viewport.className='v492-viewport';
 source.parentNode.insertBefore(viewport,source);viewport.appendChild(source);
 previewRoot=document.createElement('div');previewRoot.className='v492-preview-pages';viewport.appendChild(previewRoot);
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
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>木地板订货合同</title><style>'+CSS+'body{margin:0;background:#eee} .v492-sheet{margin:12px auto!important}@page{size:A4 portrait;margin:0}@media print{body{background:#fff}.v492-sheet{margin:0!important}}</style></head><body>'+pages+'</body></html>';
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
window.MuyeContractLayoutV492={paginate,pdf,preparePrint,standalone,refresh,css:CSS};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();