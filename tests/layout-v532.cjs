require('./muye-helper.cjs')([320,390,440,700,768,1280,1366],async(p,a,w)=>{
 await p.evaluate(width=>{
  // Use a scrollable order to exercise row anchoring even without the inline preset bar.
  if(width===1366){
   const order=structuredClone(fixture);
   for(let i=1;i<=5;i++)order.salesItems.push({name:'配套'+i,qty:1,price:0,unit:'项',subtotal:0});
   localStorage.setItem(KEY,JSON.stringify([order]));
  }
  openOrderEdit(fixture.id);
 },w);
 const tap=async el=>w<=1024?el.tap():el.click();
 a.ok(await p.evaluate(()=>{
  const rect=q=>document.querySelector('#orderEditModal '+q).getBoundingClientRect();
  const title=rect('.modal-head'),bar=rect('.oe-totals'),entry=rect('#editAdjustments summary'),form=rect('.order-edit-basic-row');
  return bar.top>=title.bottom-1&&bar.top-title.bottom<=12&&entry.top>=bar.bottom-1&&entry.top-bar.bottom<=6&&entry.bottom<=form.top+1&&Math.abs(entry.left-bar.left)<2;
 }));
 const sales=p.locator('#eSales'),paid=p.locator('#ePaid'),due=p.locator('#eReceivable');
 const rows=p.locator('#editSalesRows .sale-grid'),costs=p.locator('#linkedCosts .cost-line');
 a.equal(await p.locator('#editAdjustments').evaluate(el=>el.open),false);
 a.equal(await p.locator('#adjustmentSummary').innerText(),'未调整');
 a.ok(await p.locator('#oeReturn').isHidden());
 await sales.fill('24968.6');
 a.equal(await p.locator('#adjustmentSummary').innerText(),'+¥100');
 for(const [el,v] of [[sales,'24000'],[paid,'12000']]){
  await tap(el);
  a.ok(await el.evaluate(el=>document.activeElement===el&&getComputedStyle(el).opacity==='1'));
  await el.fill(v);
  await el.press('Enter');
 }
 a.equal(await due.inputValue(),'12000');
 a.equal(await p.locator('#adjustmentSummary').innerText(),'−¥868.6');
 await tap(p.locator('#editAdjustments summary'));
 await p.locator('#eDiscount').fill('200');
 await p.locator('#eSurcharge').fill('100');
 a.equal(await p.locator('.oe-money #adjustmentSummary').innerText(),'−¥200 · +¥100');
 a.equal(await p.locator('.oe-money #oeOriginal').innerText(),'¥24,868.6');
 a.equal(await sales.inputValue(),'24768.6');
 a.equal(await due.inputValue(),'12768.6');
 await paid.fill('30000');
 a.ok(await p.locator('#ePaymentCheck').isVisible());
 await paid.fill('12000');
 a.ok(!await p.locator('#ePaymentCheck').isVisible());
 await p.evaluate(()=>document.querySelector('#editSalesRows').scrollIntoView({block:'start'}));
 await tap(rows.first().locator('.oe-summary b'));
 const y=async el=>el.evaluate(node=>node.getBoundingClientRect().top);
 const top=await y(rows.nth(1));
 const scrollBefore=await p.locator('.order-edit-scroll').evaluate(el=>el.scrollTop);
 const previousHeight=await rows.first().evaluate(el=>el.getBoundingClientRect().height);
 if(w===1366)a.ok(scrollBefore>=previousHeight);
 await tap(rows.nth(1).locator('.oe-summary b'));
 // Only a row's own height change can remain when the scroll origin clamps.
 const shrink=previousHeight-await rows.first().evaluate(el=>el.getBoundingClientRect().height);
 const offset=w===1280?Math.max(0,shrink-scrollBefore):0;
 a.ok(Math.abs(await y(rows.nth(1))-top+offset)<2);
 a.equal(await p.locator('#editSalesRows .oe-open').count(),1);
 if(w>=700){
  await rows.nth(1).locator('[data-sales-field=price]').press('Tab');
  a.ok(await rows.nth(2).locator('[data-sales-field=name]').evaluate(el=>el===document.activeElement));
 }
 if(w<=1024)await tap(p.locator('.oe-jump'));
 await tap(costs.first().locator('.cost-toggle'));
 const before=await y(costs.nth(1));
 await tap(costs.nth(1).locator('.cost-toggle'));
 if(w>=1024){
  // At the top of the second column the first row cannot collapse above scrollTop=0.
  a.equal(await p.locator('.order-edit-scroll').evaluate(el=>el.scrollTop),0);
  a.ok(Math.abs(await y(costs.nth(1))-await costs.first().evaluate(el=>el.getBoundingClientRect().bottom))<2);
  a.ok(await costs.nth(1).evaluate(el=>el.classList.contains('is-open')));
 }else a.ok(Math.abs(await y(costs.nth(1))-before)<2);
 a.equal(await p.locator('#linkedCosts .is-open').count(),1);
 a.ok(await p.evaluate(()=>{
  const box=document.querySelector('.order-edit-scroll');
  return box.scrollWidth<=box.clientWidth+1&&[...document.querySelectorAll('.cost-line,.oe-summary,.sale-grid')].every(r=>getComputedStyle(r).transitionDuration==='0s'&&r.getAnimations().length===0);
 }));
 await p.locator('#orderEditModal .modal-actions .primary').click();
 a.deepEqual(await p.evaluate(()=>{const o=orders()[0];openOrderEdit(o.id);return [o.sales,o.paid,o.discountAmount,o.surchargeAmount,$('eReceivable').value]}),[24768.6,12000,200,100,'12768.6']);
});
