require('./muye-helper.cjs')([320,390,440,768,1024,1280],async(p,a,w)=>{
 p.setDefaultTimeout(4500);
 await p.evaluate(()=>{
  const o=structuredClone(fixture);
  o.salesItems.push({name:'龙骨',customCostId:'legacy',qty:1,price:1900,subtotal:1900,unit:'项'});
  o.sales=o.finalAmount=26768.6;
  localStorage.setItem(KEY,JSON.stringify([o]));
  openOrderEdit(o.id);
 });
 const rows=p.locator('#editSalesRows .sale-grid'),item=rows.last(),notice=p.locator('#editSalesRows .oe-check-charge');
 a.equal(await p.locator('#legacyChargeWarning').count(),0);
 a.equal(await notice.count(),1);
 a.ok(await notice.isHidden());
 a.equal(await p.locator('#eSales').inputValue(),'26768.6');
 await item.locator('.oe-summary b').click();
 a.match(await notice.innerText(),/铺设夹板（龙骨）/);
 a.ok(await notice.evaluate(el=>{
  const row=el.parentElement,rect=el.getBoundingClientRect();
  const field=name=>row.querySelector('[data-sales-field='+name+']').getBoundingClientRect();
  const below=rect.top>=field('price').bottom-1;
  const beside=rect.top>=field('name').bottom-1&&rect.right<=row.querySelector('.oe-qty').getBoundingClientRect().left;
  return (row.parentElement.clientWidth>=620?beside:below)&&row.scrollWidth<=row.clientWidth+1;
 }));
 a.ok(await item.evaluate(row=>{
  const box=s=>row.querySelector(s).getBoundingClientRect();
  const del=box('.oe-remove'),sum=box('.oe-summary'),r=row.getBoundingClientRect();
  return r.right-del.right<=12&&del.right<=r.right&&del.top>=r.top&&del.top-r.top<10&&
   (del.bottom<=sum.top||del.left>=sum.right)&&del.bottom<=box('[data-sales-field=price]').bottom;
 }),'trash stays at top right without overlapping the amount');
 const price=item.locator('[data-sales-field=price]');
 await price.fill('1800');
 a.equal(await notice.count(),0);
 await price.fill('1900');
 a.equal(await notice.count(),1);
 await p.locator('#orderEditModal .modal-actions .primary').click();
 a.deepEqual(await p.evaluate(()=>{const o=orders()[0];openOrderEdit(o.id);return [o.sales,o.salesItems.length]}),[26768.6,5]);
 a.equal(await notice.count(),1);
 await rows.nth(3).locator('.oe-summary b').click();
 await rows.nth(3).locator('[data-sales-field=name]').fill('打包费');
 a.equal(await notice.count(),0);
 await rows.nth(3).locator('.oe-remove svg').click();
 a.equal(await rows.count(),4);
 a.equal(await rows.last().locator('[data-sales-field=name]').inputValue(),'龙骨');
});
