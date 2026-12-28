// Isolated browser storage, never writes a cloud account.
require('./muye-helper.cjs')([320,768,1280],async(page,assert)=>{
 const r=await page.evaluate(()=>{
  const id=fixture.id,day=businessTodayV511();
  const base={...fixture,paid:5000,finalAmount:10000,sales:10000,
   products:[{species:'测试',spec:'1000×100×18',area:100,billArea:100,price:100,subtotal:10000}],salesItems:[],
   paymentHistory:[{type:'定金',amount:5000,date:'2024-01-01'}],
   paymentMode:'staged',paymentPlan:{stage1Rate:50,stage2Rate:40,stage3Rate:10,stage1Amount:5000,stage2Amount:4000,stage3Amount:1000}};
  const reset=(o=base)=>localStorage.setItem(KEY,JSON.stringify([o]));
  function input(key,v){$(key).value=v;$(key).dispatchEvent(new Event('input',{bubbles:true}))}
  function adjust(value){
   openOrderEdit(id);input('ePaid',value);
   const row=$('editReceiptChange'),fits=row.offsetWidth>0&&row.scrollWidth<=row.clientWidth+1;
   $('editReceiptDate').value='2024-01-02';saveOrderEdit();
   const o=orders()[0],all=financePeriodV511([o],'2024-01-01',day),one=financePeriodV511([o],'2024-01-02','2024-01-02');
   return [fits,o.paid,all.net,all.refunded,all.discrepancies,one.net,o.paymentHistory.length]
  }
  reset();const up=adjust(6500);reset();const down=adjust(4500);
  openOrderEdit(id);saveOrderEdit();const stable=orders()[0].paymentHistory.length;
  reset({...base,paymentHistory:[]});openOrderEdit(id);input('ePaid',4500);saveOrderEdit();
  const legacy=orders()[0].paymentHistory.length;
  reset();openOrderEdit(id);input('eDiscount',2500);saveOrderEdit();
  const summary=()=>{const o=orders()[0];return [calcOrderReceivable(o),receivableReminder(o),o.paymentPlan.stage2Amount]};
  const discount=summary();
  reset();openReturnRefund(id);input('returnPieces',250);input('returnRefundAmount',2500);confirmReturnRefund();
  const refund=summary();
  reset();openOrderEdit(id);input('eCust','过期页面');
  reset({...base,paid:7000,paymentHistory:[...base.paymentHistory,{amount:2000,type:'中期款',date:day}]});
  saveOrderEdit();const after=orders()[0];const stale=[after.cust===base.cust,after.paid,after.paymentHistory.length];closeOrderEdit();
  exitBusinessMode();clearQuoteInputs();addMeasureRow('卧室','1000×1000','1楼');calcMeasures();
  const product={id:12,name:'新产品',area:50,loss:5,price:200,installFee:25};
  localStorage.setItem(PRODUCT_KEY,JSON.stringify([product]));
  function transfer(fn){
   input('quoteBillArea',108);fn();calcMeasures();const q=calc();
   return [q.area,q.billArea,q.products[0].billAreaManual,q.total,productBudget(product).total,quoteDraftSnapshot().measures.length]
  }
  selectedProductIds=['12'];const compare=transfer(quoteSelectedProduct);
  currentIntroProductId='12';const intro=transfer(quoteIntroducedProduct);
  return {up,down,stable,legacy,discount,refund,stale,compare,intro}
 });
 assert.deepEqual(r.up,[true,6500,6500,0,0,1500,2]);
 assert.deepEqual(r.down,[true,4500,4500,0,0,-500,2]);
 assert.equal(r.stable,2);assert.equal(r.legacy,0);
 assert.deepEqual(r.stale,[true,7000,2]);
 for(const result of [r.discount,r.refund])assert.deepEqual(result,[2500,'货到现场验收应收 ¥1,750',3000]);
 for(const result of [r.compare,r.intro])assert.deepEqual(result,[50,53,false,11925,11925,1]);
});
