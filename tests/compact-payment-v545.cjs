require('./muye-helper.cjs')([320,390,440,768,1024,1280],async(p,a,w)=>{
 p.setDefaultTimeout(5000);
 await p.evaluate(()=>{
  exitBusinessMode();clearQuoteInputs();
  $('price').value=250;$('install').value=25;$('measureLoss').value=5;
  $('paymentMode').value='staged';syncPaymentMode();syncUiSelectButton($('paymentMode'));
  addMeasureRow('客厅','800×900','1楼');calcMeasures();
 });
 const box=p.locator('.quote-result-payment'),tap=el=>w<=1024?el.tap():el.click();
 await box.scrollIntoViewIfNeeded();
 const check=async()=>a.ok(await box.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return r.height<=108&&r.height>50&&el.scrollWidth<=el.clientWidth+1&&[...el.querySelectorAll('.quote-stage-head b,.ratio-manual')].every(x=>x.scrollWidth<=x.clientWidth+1);
 }));
 await check();
 const total=await p.evaluate(()=>calc().total);
 a.ok(total>0);
 const edit=async(id,v)=>{
  const ratio=box.locator('[data-ratio-for="'+id+'"] .ratio-manual-input');
  await tap(ratio);
  a.ok(await ratio.evaluate(el=>el===document.activeElement));
  await ratio.fill(String(v));await ratio.blur();
  a.equal(await p.locator('#'+id).inputValue(),String(v));
 };
 await edit('stage1Rate',60);
 a.equal(await p.evaluate(()=>validatePaymentPlan(calc(),false)),false);
 await edit('stage2Rate',30);
 a.ok(await p.evaluate(()=>validatePaymentPlan(calc(),false)));
 a.equal(await p.evaluate(()=>calc().deposit),Math.round(total*60)/100);
 await check();
 await tap(box.locator('.ui-select-btn'));
 await tap(p.locator('#uiPickerOptions .ui-picker-option').filter({hasText:'余款'}));
 await edit('depositRate',35);
 a.equal(await p.evaluate(()=>calc().deposit),Math.round(total*35)/100);
 await check();
});
