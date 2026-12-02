const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 for(const [width,height] of [[375,812],[1024,768],[1440,900]]){
  const ctx=await browser.newContext({viewport:{width,height}});
  const page=await ctx.newPage();let accept=true;const dialogs=[];
  page.on('dialog',async d=>{dialogs.push(d.message());if(d.type()==='confirm'&&!accept)await d.dismiss();else await d.accept()});
  await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
  await page.goto('http://127.0.0.1:8765/floor-assistant-v285/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.orderContractSyncV490==='function');
  const initial=await page.evaluate(()=>{
   const base={id:949001,opener:'测试开单人',cust:'yiting',date:'2026/12/02',status:'进行中',
    orderMode:'auto',orderModeSource:'quote_conversion',entrySource:'quote',pricingMode:'quote_bill_area',
    products:[{species:'缅甸柚木实木',spec:'400x50',area:39.13,billArea:42,loss:5,price:260,subtotal:10920,billAreaManual:true}],
    area:39.13,billArea:42,price:260,salesItems:[],finalAmount:10920,total:10920,sales:10920,
    projectOriginalAmount:10920,paid:0,discountAmount:0,surchargeAmount:0,depositRate:50,paymentMode:'normal',cost:0,costStatus:'missing',contractTermsVersion:485};
   localStorage.setItem(KEY,JSON.stringify([base]));
   sendOrderContract(base.id);
   setContractFullEdit(true);
   const root=document.getElementById('contractPreview');
   const second=[...root.querySelectorAll('h3')].find(x=>x.textContent.includes('第二条')).nextElementSibling;
   second.innerHTML=second.innerHTML.replace('________________','自定义地址不得改变');
   const extra=document.createElement('p');extra.className='contract-text';extra.textContent='用户手改补充约定：不得覆盖。';
   root.appendChild(extra);
   if(finishContractFullEdit()===false)throw Error('save initial document');
   const old=orders().find(x=>x.id===base.id);
   if(!old.contractEditedDocuments?.electronic?.html)throw Error('missing saved contract');
   return old.contractEditedDocuments.electronic.html;
  });
  // Real order-edit flow, not merely a mocked contract function.
  await page.evaluate(()=>{
   returnFromOrderContract();openOrderEdit(949001);
   const bill=document.querySelector('#editProductRows [data-field="billArea"]');
   bill.value='43';markProductBillAreaManual(bill,true);saveOrderEdit();
  });
  const saved=await page.evaluate(()=>orders().find(x=>x.id===949001));
  assert.equal(saved.products[0].billArea,43);
  assert.equal(saved.sales,11180);
  assert.equal(saved.paid,0);
  assert.ok(saved.contractRevisionHistory.some(x=>x.html===initial),'original exact snapshot preserved');
  assert.ok(saved.contractEditedDocuments.electronic.html.includes('用户手改补充约定：不得覆盖。'));
  assert.ok(saved.contractEditedDocuments.electronic.html.includes('自定义地址不得改变'));
  await page.evaluate(()=>sendOrderContract(949001));
  const read=()=>page.evaluate(()=>{
   const root=document.getElementById('contractPreview'),rows=[...root.querySelectorAll('.contract-table tbody tr')];
   return {rows:rows.map(r=>[...r.cells].map(c=>c.textContent)),total:contractParseNumber(root.querySelector('[data-contract-total]')?.textContent),
    body:root.textContent,ready:window.contractReadyV490(),html:root.innerHTML};
  });
  let p=await read();
  assert.equal(p.rows[0][2],'43㎡');assert.equal(p.total,11180);
  assert.ok(p.rows[0][4].includes('11,180'));
  assert.ok(p.body.includes('5,590'));
  assert.ok(p.body.includes('实际总面积为 39.13㎡'));
  assert.ok(p.body.includes('合计 43㎡计价'));
  assert.ok(!p.body.includes('按 5% 木地板损耗计算'));
  assert.equal(p.ready,true,'valid contract export gate');
  // Stale or altered preview must fail closed.
  const blocked=await page.evaluate(()=>{
   window.__v490Printed=0;window.print=()=>window.__v490Printed++;
   document.querySelector('#contractPreview .contract-table tbody tr').cells[2].textContent='42㎡';
   printContractDoc();
   return window.__v490Printed===0;
  });
  assert.ok(blocked);assert.ok(dialogs.some(x=>x.includes('阻止导出')));
  // Stage payments and multiple products preserve independent manually selected bill areas.
  await page.evaluate(()=>{
   returnFromOrderContract();
   const a=orders(),o={...a.find(x=>x.id===949001),id:949002,cust:'分期测试',paymentMode:'staged',
    paymentPlan:{stage1Rate:50,stage2Rate:40,stage3Rate:10},depositRate:50,
    products:[{species:'甲',spec:'400x50',area:39.13,billArea:43,price:260,loss:5,billAreaManual:true},{species:'乙',spec:'590x95',area:10,billArea:12,price:100,loss:5,billAreaManual:true}],
    salesItems:[{name:'安装费',qty:39.13,unit:'㎡',price:80,subtotal:3130.4}],
    discountAmount:510.4,surchargeAmount:0,projectOriginalAmount:15510.4,finalAmount:15000,sales:15000,total:15000};
   delete o.contractEditedDocuments;delete o.contractRevisionHistory;a.push(o);localStorage.setItem(KEY,JSON.stringify(a));
   sendOrderContract(o.id);
  });
  p=await read();
  assert.equal(p.rows[0][2],'43㎡');assert.equal(p.rows[1][2],'12㎡');assert.equal(p.total,15000);
  assert.ok(p.body.includes('7,500'));assert.ok(p.body.includes('6,000'));assert.ok(p.body.includes('1,500'));
  assert.ok(p.body.includes('合计 55㎡计价'));assert.equal(p.ready,true);
  // Paid/possibly agreed contract is never silently overwritten.
  await page.evaluate(()=>{
   returnFromOrderContract();const a=orders(),base=a.find(x=>x.id===949001);
   const prior=base.contractRevisionHistory[0];const o={...base,id:949003,cust:'可能已签',paid:1000,
     contractEditedDocuments:{electronic:{html:prior.html,source:'manual'}},contractRevisionHistory:[]};
   a.push(o);window.reconcileOrderSavedDocumentsV490(o);localStorage.setItem(KEY,JSON.stringify(a));
  });
  accept=false;await page.evaluate(()=>sendOrderContract(949003));
  assert.equal(await page.evaluate(()=>orders().find(x=>x.id===949003).contractEditedDocuments.electronic.html),initial);
  assert.equal(await page.evaluate(()=>window.contractReadyV490()),false);
  accept=true;await page.evaluate(()=>sendOrderContract(949003));
  assert.equal((await read()).ready,true);
  assert.ok(await page.evaluate(()=>orders().find(x=>x.id===949003).contractRevisionHistory.some(x=>x.html.includes('10,920'))));
  // New revision is idempotent and preserves payment ledger.
  const after=await page.evaluate(()=>JSON.stringify(orders().find(x=>x.id===949003)));
  await page.evaluate(()=>sendOrderContract(949003));
  assert.equal(await page.evaluate(()=>JSON.stringify(orders().find(x=>x.id===949003))),after);
  console.log('PASS V490 exact manual billing, stale contract repair, staged payments, guarded export, revision preservation',width);
  await ctx.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
