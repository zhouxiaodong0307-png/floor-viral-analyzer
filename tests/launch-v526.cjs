const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 for(const width of [320,390,768,1280]){
  const browser=await chromium.launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width,height:840},isMobile:width<600,hasTouch:width<=1024});
   const base='http://127.0.0.1:8765/';
   await page.route('**/*',async route=>{
    const url=route.request().url();
    if(!url.startsWith(base))return route.abort();
    // Let the old startup timer expire while the parser is still blocked.
    if(new URL(url).pathname.endsWith('/forms.js'))await new Promise(resolve=>setTimeout(resolve,500));
    return route.continue();
   });
   await page.goto(base+'floor-assistant-v285/');
   await page.waitForFunction(()=>window.__floorSelfCheckReport);
   const state=await page.evaluate(()=>{
    const report=window.__floorSelfCheckReport;
    return [report.ok,...['measureLoss','depositRate'].map(id=>!!document.querySelector('[data-ratio-for="'+id+'"] .ratio-manual-input'))];
   });
   assert.deepEqual(state,[true,true,true]);
   for(const mode of ['normal','staged']){
    const result=await page.evaluate(mode=>{
     const el=document.getElementById('paymentMode');
     el.value=mode;el.dispatchEvent(new Event('change',{bubbles:true}));syncUiSelectButton(el);
     const btn=el.nextElementSibling,css=getComputedStyle(btn);
     return [btn.innerText.trim()===el.selectedOptions[0].text.trim(),css.webkitTextFillColor!==css.backgroundColor,
      btn.offsetWidth>0&&btn.getBoundingClientRect().right<=innerWidth+1];
    },mode);
    assert.deepEqual(result,[true,true,true]);
   }
   console.log('PASS',width);
  }finally{await browser.close()}
 }
})();
