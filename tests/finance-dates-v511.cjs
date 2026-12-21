const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 for(const [width,height] of [[320,740],[390,844],[768,1024],[1280,900]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<700,hasTouch:width<1100,timezoneId:'America/Los_Angeles'});
  const p=await context.newPage(),dialogs=[];
  p.on('dialog',async d=>{dialogs.push(d.message());await d.accept()});
  await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
  await p.goto('http://127.0.0.1:8765/floor-assistant-v285/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof financePeriodV511==='function'&&typeof updateDash==='function');
  await p.evaluate(()=>{
   const blank={floor:0,install:0,batten:0,skirt:0,material:0,freight:0,remove:0,other:0};
   const mk=(id,sale,paid,cost,done,history,completion)=>({
    id,cust:'财务回归',opener:'甲',date:'2025-11-20',status:done?'已完成':'进行中',orderMode:'manual',orderModeVersion:213,orderModeSource:'manual_entry',entrySource:'manual',pricingMode:'manual_bill_area',
    products:[{species:'测试地板',spec:'890×115×17',area:1,billArea:1,price:sale,subtotal:sale}],salesItems:[],sales:sale,total:sale,finalAmount:sale,projectOriginalAmount:sale,paid,cost,costBreakdown:{...blank,floor:cost},costStatus:'complete',profitKnown:true,paymentHistory:history,
    ...(completion?{completedAt:completion}:{}),
    ...(done?{costSnapshot:{costBreakdown:{...blank,floor:cost},cost,costStatus:'complete',profitKnown:true,sales:sale,profit:sale-cost}}:{})});
   localStorage.setItem(KEY,JSON.stringify([
    mk(951101,850,850,500,true,[{type:'定金',amount:400,date:'2025-11-20'},{type:'尾款',amount:600,date:'2025-11-30T16:30:00Z'},{type:'退款',amount:150,date:'2025-12-02'}],'2025-12-02'),
    mk(951102,1000,300,200,false,[{type:'定金',amount:200,date:'2025-12-02'}]),
    mk(951103,1000,90,0,false,[{type:'定金',amount:100,date:'2025-12-02'}]),
    mk(951104,500,500,200,true,[])
   ]));
   orders();enterBusinessMode();showInternal('finance');$('financeDate').value='2025-12-02';updateDash();
  });
  const out=await p.evaluate(()=>{
   const snapshot=localStorage.getItem(KEY),a=orders();
   const day=financePeriodV511(a,'2025-12-02','2025-12-02'),month=financePeriodV511(a,'2025-12-01','2025-12-31'),all=financePeriodV511(a,'0000-01-01','9999-12-31');
   const ids=['fPaid','fCost','fProfit','fAllCostV511','fCashEstimateV511','fSales','fmPaid','fmSales','fmCost','fmProfit','fmCount'];
   const view=Object.fromEntries(ids.map(id=>[id,$(id).textContent]));
   $('financeDate').value='2025-12-01';updateDash();const midnight=$('fmPaid').textContent;
   $('financeDate').value='2025-11-20';updateDash();const earlier=$('fmPaid').textContent;
   const notice=$('financeUndatedNoteV511').textContent;
   return {day,month,all,view,midnight,earlier,notice,unchanged:snapshot===localStorage.getItem(KEY),invalid:financeDayKeyV511('2025-02-30'),timezone:financeDayKeyV511('2025-11-30T16:30:00Z')};
  });
  assert.equal(out.day.net,50);assert.equal(out.day.received,200);assert.equal(out.day.refunded,150);
  assert.equal(out.day.completed.length,1);assert.equal(out.month.net,650);assert.equal(out.all.net,1050);
  assert.equal(out.all.undated,690);assert.equal(out.all.undatedOrders,3);assert.equal(out.all.discrepancies,1);assert.equal(out.all.missingCompleted,1);
  assert.equal(out.all.net+out.all.undated,1740);
  assert.deepEqual(out.view,{fPaid:'¥1,740',fCost:'¥700',fProfit:'¥650',fAllCostV511:'¥900',fCashEstimateV511:'¥840',fSales:'¥1,350',fmPaid:'¥50',fmSales:'¥850',fmCost:'¥500',fmProfit:'¥350',fmCount:'1'});
  assert.equal(out.midnight,'¥600');assert.equal(out.earlier,'¥400');assert.match(out.notice,/¥690/);assert.ok(out.unchanged);assert.equal(out.invalid,'');assert.equal(out.timezone,'2025-12-01');
  await p.evaluate(()=>{document.querySelector('#finance .finance-fold').open=true});
  const display=await p.evaluate(()=>({body:document.documentElement.scrollWidth,viewport:innerWidth,tiles:[...document.querySelectorAll('.finance-cash-dashboard-v511 .finance-kpi')].map(e=>({width:e.clientWidth,scroll:e.scrollWidth}))}));
  assert.ok(display.body<=display.viewport+2,JSON.stringify(display));assert.ok(display.tiles.every(x=>x.scroll<=x.width+2),JSON.stringify(display));
  await p.evaluate(()=>{showInternal('orders');recordPayment(951102)});
  const receipt=p.locator('#paymentDateV511');assert.equal(await receipt.inputValue(),await p.evaluate(()=>businessTodayV511()));
  const snap=await p.evaluate(()=>localStorage.getItem(KEY));
  await p.evaluate(()=>{$('paymentDateV511').value='2099-01-01';$('paymentAmount').value='50';confirmPayment()});
  assert.equal(await p.evaluate(()=>localStorage.getItem(KEY)),snap);assert.match(dialogs.at(-1),/到账日期/);
  await receipt.fill('2025-12-03');await p.locator('#paymentAmount').fill('50');await p.evaluate(()=>confirmPayment());
  const next=await p.evaluate(()=>{
   const o=orders().find(x=>x.id===951102),history=o.paymentHistory.at(-1);
   const calc=financePeriodV511(orders(),'2025-12-03','2025-12-03');
   return {paid:o.paid,history,due:calcOrderReceivable(o),day:calc.net};
  });
  assert.equal(next.paid,350);assert.equal(next.history.date,'2025-12-03');assert.equal(next.history.amount,50);assert.ok(next.history.recordedAt);assert.equal(next.due,650);assert.equal(next.day,50);
  await p.evaluate(()=>{$('paid').value='80';syncInitialPaymentDateV511()});
  assert.equal(await p.locator('#ordReceiptDateV511').inputValue(),await p.evaluate(()=>businessTodayV511()));
  await p.evaluate(()=>{$('paid').value='';syncInitialPaymentDateV511()});assert.equal(await p.locator('#ordReceiptDateV511').inputValue(),'');
  console.log('PASS V511',width,'dated receipts/refunds, China day boundary, completion dates, undated reconciliation, cash estimate, safe backdated receipt and layout');
  await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
