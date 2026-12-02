/* V505: app-level edge swipe, no browser history manipulation. */
(function(){
 'use strict';
 if(window.muyeSwipeBackV505)return;
 const get=id=>document.getElementById(id);
 const visible=el=>!!el&&!el.hidden&&!el.classList.contains('hide')&&!el.classList.contains('collapsed')&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
 const pageIds=['quote','quoteDoc','contractDoc','compare','allProductsQuote','orders','finance','tools'];
 const page=()=>pageIds.find(id=>visible(get(id)))||'';
 const positions=new Map();
 const remember=()=>{const id=page();if(id)positions.set(id,window.scrollY||0)};
 // Preserve the original page position before the existing synchronous navigation.
 for(const name of ['show','showInternal','openProductCompare']){
  const original=window[name];
  if(typeof original==='function')window[name]=function(){remember();return original.apply(this,arguments)};
 }
 function restore(id){
  const y=positions.get(id)||0;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(page()===id)window.scrollTo({top:y,left:0,behavior:'instant'})}));
 }
 function route(){
  if(visible(get('uiPickerMask')))return {id:'picker',back:()=>window.closeUiPicker()};
  // Do not implicitly cancel a form or close an unknown modal.
  if(visible(get('muyeProfitEditorV407')))return null;
  const masks=[...document.querySelectorAll('.modal-mask')].filter(visible);
  if(masks.length){
   const top=masks.map((el,i)=>({el,i,z:Number(getComputedStyle(el).zIndex)||0})).sort((a,b)=>b.z-a.z||b.i-a.i)[0].el;
   const id=top.id;
   if(id==='mr-v424')return {id,back:()=>{
    const b=[...top.querySelectorAll('button')].find(b=>b.textContent.trim()==='返回汇总单');
    if(b)b.click();else window.muyeMeasureReportV424?.close();
   }};
   const closers={quoteDraftModal:'closeQuoteDraftBox',businessListModal:'closeBusinessListModal',settlementModal:'closeSettlementList',installOrderPicker:'closeInstallOrderPicker'};
   return closers[id]&&typeof window[closers[id]]==='function'?{id,back:()=>window[closers[id]]()}:null;
  }
  const detail=window.muyeOrderDetailV404;
  if(detail?.getStatus().opened){
   return {id:'orderDetail',back:()=>detail.close()};
  }
  const id=page();
  if(id==='contractDoc'){
   if(get('contractPreview')?.getAttribute('contenteditable')==='true')return null;
   return {id,back:()=>{
    if(window.finishContractFullEdit?.()===false)return;
    if(window.currentContractOrderId&&typeof window.returnFromOrderContract==='function'){
     const y=positions.get('orders')||0;window.returnFromOrderContract();positions.set('orders',y);restore('orders');
    }else{
     const target='quoteDoc',y=positions.get(target)||0;window.show(target);positions.set(target,y);restore(target);
    }
   }};
  }
  if(id==='quoteDoc')return {id,back:()=>{const y=positions.get('quote')||0;window.show('quote');positions.set('quote',y);restore('quote')}};
  if(id==='compare'){
   if(visible(get('productEditor')))return null;
   if(visible(get('productCompareResult')))return {id:'compareResult',back:()=>window.closeProductComparison()};
   if(visible(get('productIntroResult')))return {id:'introResult',back:()=>window.closeProductIntroduction()};
  }
  // Root tabs, inline editors, order/product swipe rows and unknown views are left alone.
  return null;
 }
 const blocked='input,textarea,select,button,a,[contenteditable="true"],[role="slider"],.ratio-control,.order-swipe-shell,.all-products-row,img,video,canvas,[data-swipe-back-ignore]';
 function safeTarget(el){
  if(!el||el.nodeType!==1)return false;
  if(el.closest(blocked))return false;
  const focus=document.activeElement;
  if(focus?.matches('input:not([type="hidden"]),textarea,select,[contenteditable="true"]'))return false;
  if(window.getSelection?.()?.toString())return false;
  for(let n=el;n&&n!==document.body;n=n.parentElement){
   const css=getComputedStyle(n);
   if(n.scrollWidth>n.clientWidth+3&&/auto|scroll/.test(css.overflowX))return false;
  }
  return true;
 }
 let gesture=null;
 const reset=()=>{gesture=null};
 function start(e){
  reset();if(e.touches.length!==1||e.defaultPrevented)return;
  const t=e.touches[0],width=window.innerWidth;
  // Leave the first few pixels to iOS/Safari's native edge navigation.
  if(t.clientX<8||t.clientX>Math.min(34,width*.12)||!safeTarget(e.target))return;
  const r=route();if(!r)return;
  gesture={id:t.identifier,x:t.clientX,y:t.clientY,route:r.id,axis:null,at:performance.now()};
 }
 function move(e){
  if(!gesture)return;
  if(e.touches.length!==1){reset();return}
  const t=e.touches[0];if(t.identifier!==gesture.id){reset();return}
  const dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
  if(!gesture.axis){
   if(Math.max(Math.abs(dx),Math.abs(dy))<12)return;
   if(dx<=0||Math.abs(dy)>dx*.65){reset();return}
   gesture.axis='x';
  }
  if(Math.abs(dy)>55||dx<0){reset();return}
  if(e.cancelable)e.preventDefault();else reset();
 }
 function end(e){
  if(!gesture)return;
  const g=gesture;reset();
  if(e.touches.length||!g.axis||performance.now()-g.at>1200)return;
  const t=[...e.changedTouches].find(t=>t.identifier===g.id);if(!t)return;
  const dx=t.clientX-g.x,dy=t.clientY-g.y;
  if(dx<75||Math.abs(dy)>55||dx<Math.abs(dy)*1.8)return;
  const r=route();if(!r||r.id!==g.route)return;
  if(e.cancelable)e.preventDefault();
  try{r.back()}catch(err){console.warn('手势返回失败',err)}
 }
 document.addEventListener('touchstart',start,{capture:true,passive:true});
 document.addEventListener('touchmove',move,{capture:true,passive:false});
 document.addEventListener('touchend',end,{capture:true,passive:false});
 document.addEventListener('touchcancel',reset,{capture:true,passive:true});
 window.addEventListener('blur',reset);
 document.addEventListener('visibilitychange',reset);
 window.muyeSwipeBackV505={status:()=>({page:page(),target:route()?.id||null,version:505})};
})();
