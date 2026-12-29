require('./muye-helper.cjs')([320,390,768,1280],async(p,assert,width)=>{
 await p.evaluate(()=>{
  show('quote');clearQuoteInputs();
  document.querySelector('#quote .quote-entry-shell.is-collapsed .quote-entry-shell-toggle')?.click();
  $('measureLoss').value=5;$('install').value=25;$('price').value='';
  addMeasureRow('房间1','800x900','1楼');calcMeasures();
 });
 const inspect=()=>p.evaluate(()=>{
  const q=calc(),x=q.products[0],bill=$('quoteBillArea'),rect=e=>e.getBoundingClientRect();
  return [bill.parentNode.querySelector('label').textContent,bill.value,x.area,x.billArea,x.installTotal,q.total,
   Math.abs(rect(bill).top-rect($('price')).top)<1,$('area').type==='hidden'&&!$('area').getClientRects().length,document.documentElement.scrollWidth-innerWidth];
 });
 assert.deepEqual(await inspect(),['计价面积㎡','76',72,76,1900,1900,true,true,0]);
 assert.ok(await p.locator('#quote .quote-billing button').first().isHidden());
 await p.locator('#quoteBillArea').fill('78');
 await p.evaluate(()=>{$('measureLoss').value=10;calcMeasures()});
 assert.equal((await inspect())[5],1950);
 await p.locator('#quote .quote-billing button').first().click();
 assert.equal((await inspect())[1],'80');
 await p.evaluate(()=>addQuoteExtraProduct({species:'橡木',area:20,price:200}));
 const extra=p.locator('[data-quote-extra]');
 assert.equal(await extra.locator('[data-quote-bill]').inputValue(),'22');
 assert.ok(await extra.evaluate(e=>e.querySelector('[data-quote-bill]').compareDocumentPosition(e.querySelector('[data-field=price]'))&Node.DOCUMENT_POSITION_FOLLOWING));
 assert.ok(await extra.locator('[data-field=area]').isHidden());
 await p.evaluate(()=>{
  clearQuoteInputs();$('species').value='橡木';$('price').value=200;$('install').value=25;
  addQuoteExtraProduct({species:'白蜡木',price:100,install:0});
 });
 await p.locator('#quoteBillArea').fill('42');
 await extra.locator('[data-quote-bill]').fill('8.5');
 const direct=await p.evaluate(()=>{
  const q=calc(),valid=validateQuoteBeforeGenerate();
  saveQuoteDraft();clearQuoteInputs();restoreQuoteDraft();
  return [valid,q.billArea,q.total,calc().total,$('quoteExtraCount').textContent.includes('实际')];
 });
 assert.deepEqual(direct,[true,50.5,10300,10300,false]);
});
