require('./muye-helper.cjs')([320,390,440,768,1024,1280],async(p,a,w)=>{
 p.setDefaultTimeout(5000);
 await p.evaluate(()=>{
  fixture.project='踢脚线+收口条';
  fixture.salesItems[1].unit='米';
  localStorage.setItem(KEY,JSON.stringify([fixture]));
  openOrderEdit(fixture.id);
 });
 const row=p.locator('#editSalesRows .sale-grid').nth(1),field=row.locator('[data-sales-title]');
 const tap=el=>w<=1024?el.tap():el.click();
 const check=async()=>{
  a.ok(await field.evaluate(el=>{
   const style=getComputedStyle(el);
   return document.activeElement===el&&style.borderTopWidth==='0px'&&style.boxShadow==='none'&&style.backgroundColor==='rgba(0, 0, 0, 0)';
  }));
  a.ok(await p.locator('#smartSuggest').isHidden());
 };
 await tap(row.locator('.oe-summary strong'));await check();
 await field.fill('踢脚');await check();
 await field.dispatchEvent('keydown',{key:'Enter',isComposing:true});await check();
 await field.fill('踢脚线+收口条');await check();
 a.equal(await row.locator('.oe-caption:visible').count(),0);
 await field.press('Enter');
 a.equal(await row.locator('.oe-summary strong').innerText(),'踢脚线+收口条');
 await tap(row.locator('.oe-summary b'));
 a.equal(await row.locator('.oe-caption:visible').count(),3);
 await tap(field);await field.fill('踢脚线');await check();
 await field.fill('踢脚线+收口条');
 await tap(p.locator('#orderEditModal .modal-actions .primary'));
 a.deepEqual(await p.evaluate(()=>{const o=orders()[0],s=o.salesItems[1];return [s.name,s.qty,s.unit,s.price,o.sales]}),['踢脚线+收口条',110,'米',15,24868.6]);
});
