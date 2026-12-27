require('./muye-helper.cjs')([390,1280],async(p,assert)=>{
 const result=await p.evaluate(()=>{
  const o={...fixture,discountAmount:200,surchargeAmount:100,returnHistory:[{refundAmount:1200}],paymentHistory:[{amount:11550,type:'收款'}]};
  o.sales=o.finalAmount=23568.60;
  localStorage.setItem(KEY,JSON.stringify([o]));openOrderEdit(o.id);
  const summary=[$('oeReturn').hidden?'':$('oeReturn').textContent.replace(/\s/g,''),$('adjustmentSummary').textContent];
  $('eBattenCostTotal').value='1384';syncEditServiceSummary();
  const cost=$('eServiceCostSummary').textContent;saveOrderEdit();
  const saved=orders()[0];
  openOrderEdit(o.id);$('eSales').value='22000';syncEditFinalAmount();saveOrderEdit();
  const edited=orders()[0];
  return [...summary,cost,saved.cost,saved.discountAmount,saved.surchargeAmount,saved.sales,saved.paid,saved.paymentHistory[0].amount,
    +calcOrderReceivable(saved).toFixed(2),+settlementItems(saved).reduce((n,x)=>n+x.amount,0).toFixed(2),
    edited.sales,+edited.discountAmount.toFixed(2),edited.cost,orderReturnTotal(edited)];
 });
 assert.deepEqual(result,['已退款−¥1,200','−¥200 · +¥100','¥1,384',1384,200,100,23568.6,11550,11550,12018.6,23568.6,22000,1668.6,1384,1200]);
});
