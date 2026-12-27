const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[320,740],[375,812],[430,932],[768,1024],[1280,900]]){
   const mobile=width<800, ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
   const p=await ctx.newPage(); const alerts=[];
   p.on('dialog',async d=>{alerts.push(d.message());await d.accept()});
   await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
   await p.goto('http://127.0.0.1:8765/floor-assistant-v285/',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof openOrderEdit==='function'&&!!window.muyeOrderDetailV404);
   await p.evaluate(()=>{
    const o={id:950509,cust:'日期回归',opener:'测试',date:'2026/12/28',status:'进行中',orderMode:'auto',entrySource:'quote',pricingMode:'quote_bill_area',products:[{species:'测试',spec:'400x50',area:40,billArea:40,price:250,subtotal:10000}],area:40,billArea:40,price:250,salesItems:[],sales:10000,total:10000,finalAmount:10000,depositRate:50,paymentMode:'normal',paid:0,cost:0,contractTermsVersion:485};
    localStorage.setItem(KEY,JSON.stringify([o]));enterBusinessMode();openOrderEdit(o.id);
   });
   await p.locator('#orderEditModal:not(.hide)').waitFor({state:'visible'});
   assert.equal(await p.locator('#eOrderDate').inputValue(),'2026-12-28');
   assert.equal(await p.locator('#eOrderDateText').textContent(),'2026-12-28');
   // The opener is now under the secondary order fields.
   assert.equal(await p.locator('#eOpener').isVisible(),false);
   await p.locator('#orderEditModal .oe-more summary').click();
   assert.equal(await p.locator('#eOpener').isVisible(),true);
   const box=await p.evaluate(()=>{
    const input=$('eOrderDate'),text=$('eOrderDateText'),shell=text.parentElement,opener=$('eOpener'),cust=$('eCust');
    const r=el=>{const b=el.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,height:b.height,width:b.width}};
    const range=document.createRange();range.selectNodeContents(text);const glyph=range.getBoundingClientRect(),s=getComputedStyle(text),i=getComputedStyle(input);
    return {shell:r(shell),text:r(text),opener:r(opener),cust:r(cust),input:r(input),glyph:{left:glyph.left,right:glyph.right,top:glyph.top,bottom:glyph.bottom},paddingRight:parseFloat(s.paddingRight),margin:i.margin,appearance:i.appearance,opacity:i.opacity};
   });
   const near=(a,b)=>Math.abs(a-b)<1.5;
   assert.ok(near(box.shell.height,box.opener.height)&&near(box.shell.height,box.cust.height),JSON.stringify(box));
   assert.ok(near((box.text.top+box.text.bottom)/2,(box.shell.top+box.shell.bottom)/2),'text vertically centered '+width);
   assert.ok(box.glyph.left>=box.shell.left&&box.glyph.right<=box.shell.right-box.paddingRight+1,'date not clipped or overlapped by arrow '+JSON.stringify(box));
   assert.ok(box.glyph.top>=box.shell.top&&box.glyph.bottom<=box.shell.bottom,'date glyph not vertically clipped');
   assert.ok(near(box.input.left,box.shell.left+1)&&near(box.input.top,box.shell.top+1)&&near(box.input.right,box.shell.right-1)&&near(box.input.bottom,box.shell.bottom-1),'native date control covers shell '+JSON.stringify(box));
   assert.equal(box.margin,'0px');
   await p.locator('#eOrderDate').focus();
   assert.equal(await p.locator('#eOrderDate').evaluate(e=>document.activeElement===e),true);
   await p.locator('#eOrderDate').fill('');
   assert.equal(await p.locator('#eOrderDateText').textContent(),'请选择日期');
   await p.locator('#eOrderDate').fill('2025-02-03');
   assert.equal(await p.locator('#eOrderDateText').textContent(),'2025-02-03');
   await p.evaluate(()=>{document.activeElement.blur();saveOrderEdit()});
   await p.waitForFunction(()=>document.getElementById('orderEditModal').classList.contains('hide'));
   const saved=await p.evaluate(()=>orders().find(o=>o.id===950509));
   assert.equal(saved.date,'2025/2/3');assert.equal(saved.sales,10000);assert.equal(saved.paid,0);
   await p.evaluate(()=>openOrderEdit(950509));
   assert.equal(await p.locator('#eOrderDateText').textContent(),'2025-02-03');
   assert.deepEqual(alerts,[]);
   console.log('PASS V509',width,'date font fits, centered, native input, edit/save/reopen, financial totals retained');
   await ctx.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
