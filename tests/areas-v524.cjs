require('./muye-helper.cjs')([320,390,768,1280],async(p,assert,width)=>{
 await p.evaluate(()=>{
  show('quote');clearQuoteInputs();
  document.querySelector('#quote .quote-entry-shell.is-collapsed .quote-entry-shell-toggle')?.click();
  for(const [key,v] of Object.entries({cust:'量房测试',species:'紫檀',price:200,install:25,measureLoss:5,paymentMode:'normal',installMethod:'常规直铺'}))$(key).value=v;
  addMeasureRow('客厅','400×500','1楼');calcMeasures();
 });
 const input=p.locator('#quoteBillArea');
 assert.ok(await input.isVisible());assert.equal(await input.inputValue(),'21');
 const totals=()=>p.evaluate(()=>{const q=calc(),x=q.products[0];return [x.area,x.billArea,x.floorTotal,x.installTotal,q.total]});
 assert.deepEqual(await totals(),[20,21,4200,525,4725]);
 await input.fill('23');
 await p.evaluate(()=>{$('measureLoss').value=10;calcMeasures();saveQuoteDraft();clearQuoteInputs();restoreQuoteDraft()});
 assert.deepEqual(await totals(),[20,23,4600,575,5175]);
 await p.locator('#quote .quote-billing button').first().click();
 assert.deepEqual(await totals(),[20,22,4400,550,4950]);
 await p.evaluate(()=>{
  $('measureLoss').value=5;
  addMeasureRow('卧室','200×500','2楼');addMeasureRow('客卧','100×500','2楼');
  addQuoteExtraProduct({species:'橡木',price:100,install:0});
 });
 for(const i of [1,2])await p.locator('#quoteAllocations select').nth(i).selectOption({index:1});
 const multi=await p.evaluate(()=>{
  const q=calc();saveQuoteDraft();
  const data=JSON.parse(JSON.stringify(cloudPayload()));
  clearQuoteInputs();
  applyQuoteDraft(mergeEntityArrays([],data.quoteDrafts,'drafts',{})[0]);
  const restored=calc();
  return [q.area,q.billArea,q.total,...restored.products.map(x=>x.billArea),document.documentElement.scrollWidth-innerWidth];
 });
 assert.deepEqual(multi,[35,37,6325,21,16,0]);
 await p.locator('[data-quote-extra] [data-quote-bill]').fill('17');
 const order=await p.evaluate(()=>{
  confirmCurrentQuote(true);
  const o=orders().find(o=>o.cust==='量房测试');
  const saved=mergeEntityArrays([],JSON.parse(JSON.stringify(cloudPayload())).orders,'orders',{}).find(x=>x.id===o.id);
  openOrderEdit(o.id);
  const row=$('editProductRows').querySelectorAll('[data-product-row]')[1];
  const a=row.querySelector('[data-field=area]');a.value=18;syncProductBillAreaFromActual(a,true);
  const manual=row.querySelector('[data-field=billArea]').value;
  row.querySelector('.restore-order-area').click();
  const auto=row.querySelector('[data-field=billArea]').value;
  saveOrderEdit();
  const edited=orders().find(x=>x.id===o.id);
  return [saved.sales,saved.salesItems[0].subtotal,saved.products[1].billAreaManual,saved.measureSnapshot.rows[2].product===saved.products[1].lineId,manual,auto,edited.sales,edited.products[1].billArea];
 });
 assert.deepEqual(order,[6425,525,true,true,'17','19',6625,19]);
});
