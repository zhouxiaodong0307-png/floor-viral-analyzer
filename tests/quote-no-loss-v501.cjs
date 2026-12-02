const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
const page=await browser.newPage({viewport:{width:1024,height:768}});
page.on('dialog',d=>d.type()==='prompt'?d.accept('0'):d.accept());
await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
await page.goto('http://127.0.0.1:8765/floor-assistant-v285/',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>typeof window.quoteNoLossV501==='function');
const result=await page.evaluate(()=>{
  const e=id=>document.getElementById(id),set=(id,v)=>{e(id).value=v;};
  localStorage.setItem(KEY,'[]');
  resetQuoteExtraProducts();e('measureRows').replaceChildren();
  for(const id of ['batten','skirt','material','freight','remove','quoteOtherFee','finalTotal','cost','installCost'])set(id,'');
  set('cust','V501测试客户');set('species','缅甸柚木');set('spec','891x115x17');set('area','55.25');markQuoteManualInput('area');
  set('price','55');set('install','25');markQuoteManualInput('install');set('measureLoss','5');set('installMethod','常规直铺');set('paymentMode','normal');set('depositRate','50');
  const before=calc();
  openUiPicker(e('installMethod'));const opts=[...e('uiPickerOptions').querySelectorAll('button')].map(b=>b.textContent);[...e('uiPickerOptions').querySelectorAll('button')].find(b=>b.textContent==='不计算损耗').click();
  const after=calc(),label=e('billAreaLabel').textContent,disabled=e('measureLoss').disabled;
  addQuoteExtraProduct({species:'橡木',spec:'400x50x17',area:3.15,price:100,install:0});
  const multi=calc();
  const snap=quoteDraftSnapshot();set('installMethod','常规直铺');calc();applyQuoteDraft(snap);const restored=calc();
  resetQuoteExtraProducts();set('area','55.25');set('installMethod','其他');const legacy=calc();
  set('installMethod','常规直铺');syncInstallFeeByMethod();const returned=calc();
  set('installMethod','不计算损耗');syncInstallFeeByMethod();const noLoss=calc();
  generateQuote();const quoteHtml=e('quotePreview').textContent;
  const converted=confirmCurrentQuote(true),order=orders().find(o=>o.cust==='V501测试客户');
  if(!order)throw Error('转单失败');
  openOrderEdit(order.id);const row=e('editProductRows').querySelector('[data-product-row]');const actual=row.querySelector('[data-field="area"]');
  actual.value='55.35';syncProductBillAreaFromActual(actual,true);
  const editBill=Number(row.querySelector('[data-field="billArea"]').value);
  return{before,after,label,disabled,opts,multi,restored,legacy,returned,noLoss,quoteHtml,converted,order,editBill};
});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
assert.ok(result.opts.includes('不计算损耗'));assert.ok(!result.opts.some(x=>x.startsWith('其他')));
assert.equal(result.before.billArea,59);assert.equal(result.after.billArea,55.25);assert.equal(result.after.loss,0);assert.equal(result.after.install,25);near(result.after.total,4420);
assert.equal(result.disabled,true);assert.ok(result.label.includes('不计算损耗'));
assert.equal(result.multi.billArea,58.4);assert.equal(result.multi.products[1].billArea,3.15);near(result.multi.total,4735);
assert.equal(result.restored.billArea,58.4);assert.equal(result.legacy.billArea,59);assert.equal(result.returned.loss,5);assert.equal(result.returned.billArea,59);
assert.ok(result.quoteHtml.includes('不计算损耗'));assert.equal(result.order.products[0].billArea,55.25);assert.equal(result.order.products[0].loss,0);near(result.order.sales,4420);assert.equal(result.editBill,55.35);
console.log('PASS V501 decimal area, preserved install price, multiple products, draft restore, legacy, quote conversion and order edit');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
