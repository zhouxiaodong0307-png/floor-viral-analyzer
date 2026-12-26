// Transport fixture shared between two isolated browser profiles. No production account.
let payload;
require('./muye-helper.cjs')([390,1280],async(p,assert,width)=>{
 if(width===390){
  payload=await p.evaluate(()=>{
   clearQuoteInputs();show('quote');
   $('species').value='橡木';$('cust').value='互通';$('price').value=200;$('install').value=25;
   addMeasureRow('卧室','400×500','2楼');calcMeasures();
   $('quoteBillArea').value='22';$('quoteBillArea').dispatchEvent(new Event('input',{bubbles:true}));
   saveQuoteDraft();confirmCurrentQuote(true);
   const o=orders().find(x=>x.cust==='互通');
   openOrderEdit(o.id);const el=$('eFloorCostTotal');el.value=2000;el.dispatchEvent(new Event('input',{bubbles:true}));saveOrderEdit();
   return JSON.stringify(cloudPayload());
  });
 }else{
  const result=await p.evaluate(raw=>{
   const {state}=mergeBusinessWithRecovery(currentBusinessState(),JSON.parse(raw));
   applyCloudStateV362(state);
   restoreQuoteDraft();$('measureLoss').value=15;calcMeasures();
   const o=orders().find(x=>x.cust==='互通');
   openOrderEdit(o.id);
   return [calc().total,$('quoteBillArea').value,o.products[0].billArea,o.products[0].billAreaManual,+$('eSales').value,+$('eFloorCostTotal').value,o.measureSnapshot.rows[0].floor];
  },payload);
  assert.deepEqual(result,[4950,'22',22,true,4950,2000,'2楼']);
 }
});
