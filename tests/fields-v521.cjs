require('./muye-helper.cjs')([320,390,768,1280],async(p,assert,width)=>{
 await p.waitForFunction(()=>window.__floorSelfCheckReport?.ok && document.querySelector("#paymentMode + .ui-select-btn"));
 const report=await p.evaluate(()=>{
  const results=[];
  function check(id){
   const bad=[],seen=[];
   for(const el of document.querySelectorAll('input:not([type=range],[type=hidden],[type=checkbox],[type=radio],[type=file],.ratio-manual-input),.ui-select-btn,select.sales-unit-select,.date-shell,textarea')){
    const b=el.getBoundingClientRect(),css=getComputedStyle(el);
    if(el.closest('details:not([open])')||b.width<2||b.height<2||css.visibility==='hidden'||el.matches('.date-shell input'))continue;
    seen.push(el.id||el.className||el.type);
    if(el.matches('#paymentMode + .ui-select-btn')){
     // The compact text trigger retains an extended touch area.
     const hit=getComputedStyle(el,'::before');
     const height=b.height-(parseFloat(hit.top)||0)-(parseFloat(hit.bottom)||0);
     if(b.left< -1||b.right>innerWidth+1||css.fontSize!=='12px'||b.height!==30||b.width<44||b.width>90||height<(matchMedia('(pointer:coarse),(max-width:700px)').matches?44:30))bad.push(['paymentMode',b.width,height,css.fontSize]);
     continue;
    }
    if(b.left< -1||b.right>innerWidth+1||parseFloat(css.fontSize)<(innerWidth<=1024?16:14)||b.height<(innerWidth<=1024?43:35))bad.push([seen.at(-1),b.x,b.width,b.height,css.fontSize]);
   }
   results.push([id,seen.length,bad,document.documentElement.scrollWidth-innerWidth]);
  }
  $('orderAdvancedFiltersV513').open=true;toggleOrderManager();check('orders');$('dataSyncPanel').open=true;window.muyeIPadSyncPanelV432?.layout();check('sync');$('dataSyncPanel').open=false;
  recordPayment(fixture.id);check('payment');closePaymentModal();
  showInternal('finance');document.querySelectorAll('#finance details').forEach(e=>e.open=true);check('finance');showInternal('cost');check('cost');
  show('compare');check('compare');show('allProductsQuote');check('catalog');
  show('quote');document.querySelector('#quote .is-collapsed .quote-entry-shell-toggle')?.click();
  addMeasureRow('客厅','400×500','1楼');addQuoteExtraProduct({species:'测试'});check('quote');
  return results;
 });
 console.log(width,JSON.stringify(report));
 assert.ok(report.some(x=>x[0]==='quote'&&x[1]>0));assert.ok(report.every(x=>!x[2].length&&x[3]<=1));
});
