const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 for(const [width,height] of [[390,844],[1024,768]]){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true});
 const p=await ctx.newPage();
 p.on('dialog',d=>d.accept());
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
 await p.goto('http://127.0.0.1:8765/floor-assistant-v285/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>!!window.muyeSwipeBackV505&&!!window.muyeOrderDetailV404&&!!window.muyeMeasureReportV424);
 const status=()=>p.evaluate(()=>window.muyeSwipeBackV505.status());
 await p.evaluate(()=>{window.__pdfBuilds=0;window.buildContractPdfFile=async()=>{window.__pdfBuilds++;return new File(['x'.repeat(2048)],'test.pdf',{type:'application/pdf'})};window.__shareCalls=0;Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{if(++window.__shareCalls===1)throw new DOMException('activation expired','NotAllowedError')}})});
 const swipe=async(selector='body',x=20,dx=110,dy=5,kind='normal')=>{const result=await p.evaluate(({selector,x,dx,dy,kind})=>{
   const el=document.querySelector(selector);if(!el)throw Error('missing '+selector);
   const touch=(a,b,id=1)=>new Touch({identifier:id,target:el,clientX:a,clientY:b,screenX:a,screenY:b,pageX:a,pageY:b});
   const fire=(type,ts,changed)=>el.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:ts,targetTouches:ts,changedTouches:changed}));
   const t=touch(x,200);
   fire('touchstart',[t],[t]);
   const m=touch(x+dx*.5,200+dy*.5);
   if(kind==='multi'){fire('touchmove',[m,touch(120,220,2)],[m]);}
   else fire('touchmove',[m],[m]);
   const moved=document.querySelector('.muye-swipe-surface')?.style.translate||'';
   if(kind==='scrim'){const b=document.querySelector('#muyeOrderDetailV404 .m404-backdrop');if(!b||!(Number(b.style.opacity)<1&&Number(b.style.opacity)>0))throw Error('backdrop does not track gesture');if(innerWidth<690&&getComputedStyle(b).backgroundColor!=='rgba(0, 0, 0, 0)')throw Error('phone list dimmed during swipe')}
   if(kind==='underlay'){const under=document.getElementById('muyeOrderDetailV404');if(!under.classList.contains('muye-contract-underlay')||getComputedStyle(under).display==='none')throw Error('previous detail not revealed')}
   if(kind==='cancel'){fire('touchcancel',[],[m]);return moved}
   const end=touch(x+dx,200+dy);
   fire('touchmove',[end],[end]);fire('touchend',[],[end]);return moved;
 },{selector,x,dx,dy,kind});await p.waitForFunction(()=>!muyeSwipeBackV505.status().animating);return result};
 await p.evaluate(()=>{
  show('quote');$('cust').value='手势测试';$('area').value='39.13';$('finalTotal').value='8820';$('paymentMode').value='normal';$('depositRate').value=50;syncPaymentMode();document.activeElement?.blur();
  const spacer=document.createElement('div');spacer.id='test-scroll-spacer';spacer.style.height='1500px';$('quote').append(spacer);
  window.scrollTo(0,320);
 });
 await p.waitForFunction(()=>window.scrollY>=300);
 await p.evaluate(()=>show('quoteDoc'));
 assert.equal((await status()).target,'quoteDoc');
 await swipe('body',120,110,5);assert.equal((await status()).page,'quoteDoc','not from edge');
 await swipe('body',20,-110,5);assert.equal((await status()).page,'quoteDoc','left swipe ignored');
 await swipe('body',20,25,120);assert.equal((await status()).page,'quoteDoc','vertical ignored');
 const short=await swipe('body',20,45,2);assert.ok(parseFloat(short)>0,'finger follows before release');assert.equal((await status()).page,'quoteDoc','short gesture ignored');assert.equal(await p.locator('#quoteDoc').evaluate(el=>el.style.translate),'','snap back removes translation');
 await swipe('body',20,110,5,'multi');assert.equal((await status()).page,'quoteDoc','multitouch ignored');
 await swipe('body',20,110,5,'cancel');assert.equal((await status()).page,'quoteDoc','cancelled gesture ignored');
 await p.evaluate(()=>generateContract('electronic'));assert.equal((await status()).target,'contractDoc');
 const contract=await p.evaluate(()=>$('contractPreview').innerHTML);
 await p.evaluate(()=>setContractFullEdit(true));
 await swipe();assert.equal((await status()).page,'contractDoc');assert.equal((await status()).target,null);
 await p.evaluate(()=>{if(finishContractFullEdit()===false)throw Error('finish');document.activeElement?.blur()});
 await p.evaluate(()=>openContractPaymentPickerV502());assert.equal((await status()).target,'picker');
 await swipe();assert.equal((await status()).page,'contractDoc');assert.equal((await status()).target,'contractDoc');
 await swipe();assert.equal((await status()).page,'quoteDoc');
 await swipe();assert.equal((await status()).page,'quote');
 await p.waitForFunction(()=>Math.abs(window.scrollY-320)<3);
 assert.equal(await p.evaluate(()=>$('cust').value),'手势测试');assert.equal(await p.evaluate(()=>$('area').value),'39.13');
 await swipe();assert.equal((await status()).page,'quote','root stays');
 await p.evaluate(()=>{openQuoteDraftBox();document.activeElement?.blur()});assert.equal((await status()).target,'quoteDraftModal');await swipe();assert.equal((await status()).target,null);
 await p.evaluate(()=>{
   const o={id:949505,cust:'测试',date:'2026/12/02',status:'进行中',orderMode:'auto',entrySource:'quote',pricingMode:'quote_bill_area',products:[{species:'测试',spec:'400x50',area:40,billArea:40,price:250,subtotal:10000}],area:40,billArea:40,price:250,salesItems:[],sales:10000,total:10000,finalAmount:10000,depositRate:50,paymentMode:'normal',paid:0,cost:0,contractTermsVersion:485};
   localStorage.setItem(KEY,JSON.stringify([o]));enterBusinessMode();muyeOrderDetailV404.open(o.id);
 });
 assert.equal((await status()).target,'orderDetail');
 const backdrop=()=>p.locator('#muyeOrderDetailV404 .m404-backdrop').evaluate(el=>({background:getComputedStyle(el).backgroundColor,opacity:el.style.opacity,transition:el.style.transition}));
 const before=await backdrop();if(width<690)assert.equal(before.background,'rgba(0, 0, 0, 0)','phone full screen has no dark overlay');
 await swipe('body',20,45,2,'scrim');assert.equal((await status()).target,'orderDetail');assert.deepEqual(await backdrop(),before,'cancel restores backdrop');
 await swipe('body',20,110,5,'scrim');assert.equal((await status()).page,'orders');assert.equal((await status()).target,null);
 await p.evaluate(()=>openOrderEdit(949505));assert.equal((await status()).target,null);
 await swipe();assert.ok(await p.evaluate(()=>!$('orderEditModal').classList.contains('hide')));await p.evaluate(()=>closeOrderEdit());
 await p.evaluate(()=>sendOrderContract(949505));assert.equal((await status()).target,'contractDoc');await swipe();assert.equal((await status()).page,'orders');assert.equal((await status()).target,null,'direct list entry returns to list');
 await p.evaluate(()=>muyeOrderDetailV404.open(949505));
 await p.locator('#muyeOrderDetailV404 [data-tab="payments"]').click();
 await p.evaluate(()=>{window.__detailNode=document.querySelector('#muyeOrderDetailV404 .m404-shell')});
 await p.locator('#muyeOrderDetailV404 [data-m404="contract"]').click();assert.equal((await status()).target,'contractDoc');
 await p.waitForTimeout(1000);
 assert.equal(await p.evaluate(()=>window.__pdfBuilds),0,'mobile browsing must not rasterize PDF');
 await p.evaluate(()=>window.shareElectronicContract());
 assert.equal(await p.evaluate(()=>window.__pdfBuilds),1);
 assert.equal(await p.locator('#contractShareBtn').textContent(),'PDF已就绪，点击分享');
 await p.evaluate(()=>window.shareElectronicContract());
 assert.equal(await p.evaluate(()=>window.__pdfBuilds),1,'second tap shares cached PDF');
 assert.equal(await p.evaluate(()=>window.__shareCalls),2);
 const slide=await swipe('body',20,110,5,'underlay');assert.ok(parseFloat(slide)>0,'contract follows finger');assert.equal((await status()).target,'orderDetail','one step to original detail');
 assert.equal(await p.evaluate(()=>muyeOrderDetailV404.getStatus().id),'949505');assert.equal(await p.evaluate(()=>muyeOrderDetailV404.getStatus().tab),'payments');
 assert.ok(await p.evaluate(()=>window.__detailNode===document.querySelector('#muyeOrderDetailV404 .m404-shell')),'unchanged detail DOM retained');
 assert.ok(await p.evaluate(()=>!document.getElementById('muyeOrderDetailV404').classList.contains('muye-contract-underlay')),'underlay cleaned');
 await p.locator('#muyeOrderDetailV404 [data-m404="contract"]').click();await p.locator('.v495-topbar button').click();assert.equal((await status()).target,'orderDetail','button returns to same detail');
 await swipe('body',20,110,5,'scrim');assert.equal((await status()).target,null,'second gesture returns to list');
 assert.equal(await p.evaluate(()=>orders()[0].paid),0);
 // Real touch events on Chromium via CDP, not only synthetic classification.
 await p.evaluate(()=>{show('quoteDoc');window.scrollTo(0,0);document.activeElement?.blur()});
 const cdp=await ctx.newCDPSession(p);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:20,y:200}]});
 for(const x of [40,65,95,130])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:203}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await p.waitForFunction(()=>muyeSwipeBackV505.status().page==='quote');
 console.log('PASS V508',width,'edge touch / root / vertical / forms / modal / order / contract / scroll / input / native Chromium touch');
 await ctx.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
