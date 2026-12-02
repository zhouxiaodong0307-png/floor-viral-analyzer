/* V508: continuous backdrop compositing during order detail swipe. */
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
 // Both the header back button and the gesture use the same source-aware return.
 const originalSend=window.sendOrderContract,originalReturn=window.returnFromOrderContract;
 if(typeof originalSend==='function')window.sendOrderContract=function(){
  window.muyeOrderDetailV404?.clearContractOrigin?.();return originalSend.apply(this,arguments);
 };
 if(typeof originalReturn==='function')window.returnFromOrderContract=function(){
  const id=window.currentContractOrderId,detail=window.muyeOrderDetailV404;
  if(id!=null&&detail?.hasContractOrigin?.(id)){
   if(get('contractPreview')?.getAttribute('contenteditable')==='true'&&window.finishContractFullEdit()===false)return false;
   window.currentContractOrderId=null;window.currentContractNo=null;
   businessMode=true;document.body.classList.add('internal-business');
   window.showInternal('orders',{retain:true});
   detail.resumeContractOrigin(id);
   return;
  }
  const result=originalReturn.apply(this,arguments);
  if(result!==false&&id!=null)window.muyeOrderDetailV404?.resumeContractOrigin?.(id);
  return result;
 };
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
 // Animate only the current view; never recreate forms or change browser history.
 const style=document.createElement('style');style.textContent='html.muye-swipe-active{overflow-x:clip!important} .muye-swipe-surface{will-change:translate} #muyeOrderDetailV404.muye-contract-underlay{display:flex;pointer-events:none;z-index:2000} #contractDoc.muye-swipe-front{position:relative;z-index:2001;background:#f1f1f1!important}';document.head.append(style);
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const surface=id=>id==='orderDetail'?get('muyeOrderDetailV404')?.querySelector('.m404-shell'):id==='picker'?get('uiPickerMask')?.querySelector('.ui-picker-sheet'):id==='introResult'?get('productIntroResult'):id==='compareResult'?get('productCompareResult'):get(id)?.querySelector('.modal-sheet,.mr-dialog')||get(id);
 let gesture=null,animation=null;
 function cleanup(g){
  if(!g?.el)return;
  g.el.style.translate=g.oldTranslate;g.el.style.transition=g.oldTransition;
  if(g.scrim){g.scrim.style.opacity=g.oldScrimOpacity;g.scrim.style.transition=g.oldScrimTransition}
  g.el.classList.remove('muye-swipe-surface','muye-swipe-front');if(g.underlay)window.muyeOrderDetailV404?.showContractUnderlay(false);document.documentElement.classList.remove('muye-swipe-active');g.el=null;
 }
 function paint(g,dx){
  if(reduced())return;
  if(!g.el){
   const el=surface(g.route);if(!el||!visible(el))return;
   g.el=el;g.oldTranslate=el.style.translate;g.oldTransition=el.style.transition;
   el.style.transition='none';el.classList.add('muye-swipe-surface');document.documentElement.classList.add('muye-swipe-active');
   if(g.route==='orderDetail'){g.scrim=get('muyeOrderDetailV404')?.querySelector('.m404-backdrop');if(g.scrim){g.oldScrimOpacity=g.scrim.style.opacity;g.oldScrimTransition=g.scrim.style.transition;g.scrim.style.transition='none'}}
   if(g.route==='contractDoc'&&window.muyeOrderDetailV404?.hasContractOrigin(window.currentContractOrderId)){g.underlay=true;el.classList.add('muye-swipe-front');window.muyeOrderDetailV404.showContractUnderlay(true)}
  }
  g.offset=Math.min(window.innerWidth,Math.max(0,dx));g.el.style.translate=g.offset+'px 0px';if(g.scrim)g.scrim.style.opacity=String(Math.max(0,1-g.offset/window.innerWidth));
 }
 function finish(g,commit,back){
  if(!g)return;
  if(!g.el||reduced()){cleanup(g);if(commit)back();return}
  const el=g.el;animation=g;
  let completed=false;
  const done=()=>{
   if(completed)return;completed=true;clearTimeout(g.timer);
   el.removeEventListener('transitionend',onEnd);
   // Navigation happens while the outgoing view is offscreen.
   try{if(commit&&route()?.id===g.route)back()}catch(err){console.warn('手势返回失败',err)}
   finally{cleanup(g);if(animation===g)animation=null}
  };
  const onEnd=e=>{if(e.target===el&&e.propertyName==='translate')done()};
  const distance=commit?window.innerWidth-(g.offset||0):(g.offset||0);
  const duration=Math.max(75,Math.min(135,Math.round(distance/window.innerWidth*150)));
  el.addEventListener('transitionend',onEnd);g.timer=setTimeout(done,duration+35);
  el.style.transition='translate '+duration+'ms cubic-bezier(.2,.75,.25,1)';
  if(g.scrim){g.scrim.style.transition='opacity '+duration+'ms cubic-bezier(.2,.75,.25,1)';g.scrim.style.opacity=commit?'0':'1'}
  el.style.translate=(commit?window.innerWidth:0)+'px 0px';
 }
 const reset=()=>{const g=gesture;gesture=null;if(g)finish(g,false)};

 function start(e){
  if(animation)return;
  reset();if(animation||e.touches.length!==1||e.defaultPrevented)return;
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
  if(e.cancelable){e.preventDefault();paint(gesture,dx)}else reset();
 }
 function end(e){
  if(!gesture)return;
  const g=gesture;gesture=null;
  if(e.touches.length||!g.axis||performance.now()-g.at>2000){finish(g,false);return}
  const t=[...e.changedTouches].find(t=>t.identifier===g.id);if(!t){finish(g,false);return}
  const dx=t.clientX-g.x,dy=t.clientY-g.y;
  const r=route();
  if(dx<75||Math.abs(dy)>55||dx<Math.abs(dy)*1.8||!r||r.id!==g.route){finish(g,false);return}
  if(e.cancelable)e.preventDefault();
  finish(g,true,r.back);
 }
 document.addEventListener('touchstart',start,{capture:true,passive:true});
 document.addEventListener('touchmove',move,{capture:true,passive:false});
 document.addEventListener('touchend',end,{capture:true,passive:false});
 document.addEventListener('touchcancel',reset,{capture:true,passive:true});
 window.addEventListener('blur',reset);
 document.addEventListener('visibilitychange',reset);
 window.muyeSwipeBackV505={status:()=>({page:page(),target:route()?.id||null,version:508,animating:!!animation,dragging:!!gesture?.el})};
})();
