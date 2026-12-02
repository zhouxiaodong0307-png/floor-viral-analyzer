const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
for(const [width,height] of [[390,844],[1024,768],[1440,900]]){
const ctx=await browser.newContext({viewport:{width,height}}),page=await ctx.newPage();
let accept=true,alerts=[];
page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log('browser:',m.text())});
page.on('dialog',async d=>{alerts.push(d.message());console.log('dialog:',d.message());if(d.type()==='confirm'&&!accept)await d.dismiss();else await d.accept()});
await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
await page.goto('http://127.0.0.1:8765/floor-assistant-v285/',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>typeof window.switchContractPaymentV502==='function');
const read=()=>page.evaluate(()=>{
 const p=$('contractPreview'),pay=[...p.querySelectorAll('h3')].find(x=>x.textContent.includes('第四条')).nextElementSibling;
 return {mode:currentQuote.paymentMode,clause:pay.textContent,amounts:[...pay.querySelectorAll('[data-contract-pay-amount]')].map(x=>contractParseNumber(x.textContent)),total:contractParseNumber(p.querySelector('[data-contract-total]').textContent),rest:[...p.children].filter(x=>x!==pay).map(x=>x.outerHTML).join(''),label:$('contractPaymentModeBtn').textContent};
});
await page.evaluate(()=>{
 show('quote');$('cust').value='V502测试';$('finalTotal').value='10000.01';
 $('depositRate').value=35;$('paymentMode').value='staged';['stage1Rate','stage2Rate','stage3Rate'].forEach((id,i)=>$(id).value=[50,40,10][i]);syncAllRatioValues();syncPaymentMode();generateContract('electronic');
});
const before=await read();
assert.ok(before.clause.includes('50%（¥5,000.01）作为定金。'));assert.ok(!before.clause.includes('定金/预付款'));
await page.locator('#contractPaymentModeBtn').click();
assert.equal(await page.locator('#uiPickerTitle').textContent(),'付款安排');
await page.locator('#uiPickerOptions button').filter({hasText:'定金 + 余款'}).click();
let r=await read();
assert.equal(r.mode,'normal');assert.ok(r.clause.includes('35%（¥3,500）作为定金。'));assert.ok(r.clause.includes('剩余款项 ¥6,500.01，于发货当日结清。'));assert.deepEqual(r.amounts,[3500,6500.01]);assert.equal(r.total,before.total);assert.equal(r.rest,before.rest);
assert.ok(!r.clause.includes('货物到达现场并经乙方验收后'));assert.ok(r.clause.includes('3. 木地板'));assert.equal(r.label,'付款方式转换');
await page.locator('#contractPaymentModeBtn').click();
await page.locator('#uiPickerOptions button').filter({hasText:'分阶段付款'}).click();
r=await read();assert.equal(r.mode,'staged');assert.deepEqual(r.amounts,[5000.01,4000,1000]);assert.equal(r.rest,before.rest);assert.ok(r.clause.includes('4. 木地板'));
await page.evaluate(()=>generateContract('electronic'));r=await read();assert.equal(r.mode,'staged');assert.ok(r.clause.includes('安装完成后，乙方支付剩余'));
await page.evaluate(()=>{
 const o={id:949502,opener:'测试',cust:'合同切换测试',date:'2026/12/02',status:'进行中',orderMode:'auto',orderModeSource:'quote_conversion',entrySource:'quote',pricingMode:'quote_bill_area',products:[{species:'测试木地板',spec:'400x50',area:40,billArea:40,loss:0,price:250,subtotal:10000}],area:40,billArea:40,price:250,salesItems:[],sales:10000,total:10000,finalAmount:10000,projectOriginalAmount:10000,depositRate:35,paymentMode:'normal',paid:0,discountAmount:0,surchargeAmount:0,cost:0,contractTermsVersion:485};
 localStorage.setItem(KEY,JSON.stringify([o]));sendOrderContract(o.id);
 setContractFullEdit(true);
 const n=document.createElement('p');n.textContent='手工补充约定必须保留';$('contractPreview').appendChild(n);if(finishContractFullEdit()===false)throw Error('manual edit');
});
assert.ok((await read()).clause.includes('35%（¥3,500）作为定金。'));assert.ok((await read()).clause.includes('剩余款项 ¥6,500，于发货当日结清。'));
// Existing saved contract retains old wording until the user explicitly switches its payment method.
const legacyHtml=await page.evaluate(()=>{
 const a=orders(),doc=a[0].contractEditedDocuments.electronic;
 doc.html=doc.html.replace('作为定金。','作为定金/预付款。').replace('发货当日结清','发货前结清');
 localStorage.setItem(KEY,JSON.stringify(a));return doc.html;
});
await page.evaluate(()=>{returnFromOrderContract();sendOrderContract(949502)});
assert.ok((await read()).clause.includes('作为定金/预付款。'));assert.ok((await read()).clause.includes('发货前结清'));
assert.equal(await page.evaluate(()=>orders()[0].contractEditedDocuments.electronic.html),legacyHtml);
const orderBefore=await page.evaluate(()=>orders()[0]);
assert.equal(await page.evaluate(()=>switchContractPaymentV502('staged')),true,alerts.join('\n'));
let order=await page.evaluate(()=>orders()[0]);
assert.equal(order.paymentMode,'staged');assert.deepEqual([order.paymentPlan.stage1Amount,order.paymentPlan.stage2Amount,order.paymentPlan.stage3Amount],[5000,4000,1000]);assert.deepEqual(order.products,orderBefore.products);assert.equal(order.paid,orderBefore.paid);assert.equal(order.sales,orderBefore.sales);
assert.ok(order.contractEditedDocuments.electronic.html.includes('手工补充约定必须保留'));assert.ok(order.contractRevisionHistory.some(x=>x.html===orderBefore.contractEditedDocuments.electronic.html));
assert.equal(await page.evaluate(()=>window.contractReadyV490()),true);
await page.evaluate(()=>{returnFromOrderContract();sendOrderContract(949502)});
assert.ok((await read()).clause.includes('安装完成后，乙方支付剩余'));assert.ok((await read()).clause.includes('作为定金。'));
assert.equal(await page.evaluate(()=>switchContractPaymentV502('normal')),true,alerts.join('\n'));
order=await page.evaluate(()=>orders()[0]);assert.equal(order.paymentMode,'normal');assert.equal(order.depositRate,35);assert.equal(order.paymentPlan,null);assert.deepEqual((await read()).amounts,[3500,6500]);assert.ok((await read()).clause.includes('剩余款项 ¥6,500，于发货当日结清。'));assert.equal(await page.evaluate(()=>window.contractReadyV490()),true);
await page.evaluate(()=>{const a=orders();a[0].paid=1000;a[0].paymentHistory=[{type:'定金',amount:1000,date:'2026-12-02'}];localStorage.setItem(KEY,JSON.stringify(a))});
const paidBefore=await page.evaluate(()=>JSON.stringify(orders()));accept=false;
assert.equal(await page.evaluate(()=>switchContractPaymentV502('staged')),false);assert.equal(await page.evaluate(()=>JSON.stringify(orders())),paidBefore);
accept=true;assert.equal(await page.evaluate(()=>switchContractPaymentV502('staged')),true,alerts.join('\n'));
order=await page.evaluate(()=>orders()[0]);assert.equal(order.paid,1000);assert.deepEqual(order.paymentHistory,[{type:'定金',amount:1000,date:'2026-12-02'}]);
assert.equal(await page.evaluate(()=>window.contractReadyV490()),true);
assert.ok(!alerts.some(x=>x.includes('未能转换付款方式')),alerts.join('\n'));
console.log('PASS V502',width,'quote picker, two-way totals, formal order, archive, paid cancellation and ledger');
await ctx.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
