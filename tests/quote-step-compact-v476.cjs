const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const version=JSON.parse(fs.readFileSync('floor-assistant-v285/version.json','utf8')).version;
 assert.ok(Number(version)>=476);
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[320,690],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1366,900]]){
   const context=await browser.newContext({viewport:{width,height},hasTouch:width<=1024,isMobile:width<=430});
   const page=await context.newPage();
   await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
   await page.goto('http://127.0.0.1:8765/floor-assistant-v285/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.querySelector('#quote .quote-entry-shell[data-v476-ready="1"]')&&typeof calc==='function');
   const snapshot=()=>page.evaluate(()=>{
    show('quote');
    const shell=document.querySelector('#quote .quote-entry-shell');
    const optional=shell.querySelector('#quoteAccessories');
    const head=shell.querySelector('.quote-entry-toolbar');
    const a=head.getBoundingClientRect(),b=optional.getBoundingClientRect();
    const floorStatus=shell.querySelector('.v476-step-status');
    return {floorHeight:a.height,auxHeight:b.height,floorTop:a.y,auxTop:b.y,
      floorCollapsed:shell.classList.contains('is-collapsed'),auxCollapsed:optional.hidden,
      floorStatus:floorStatus.textContent,floorHidden:floorStatus.hidden,
      label:shell.querySelector('.quote-entry-shell-title').textContent,
      fullWidth:document.documentElement.scrollWidth,view:innerWidth,
      floorWidth:a.width,auxWidth:b.width,
      floorSummaryOverflow:floorStatus.scrollWidth>floorStatus.clientWidth+1,
      noImages:!shell.querySelector('img')&&!optional.querySelector('img'),
      editorHidden:getComputedStyle(shell.querySelector('.quote-entry-shell-body')).display==='none',
      auxInputs:optional.querySelectorAll('input').length,
      amount:document.querySelector('#quote #quoteTotal').textContent};
   });
   let result=await snapshot();
   assert.equal(result.floorHeight,width<=700?40:42,'floor compact height '+width);
   assert.equal(result.auxHeight,0,'no standalone accessory row');
   assert.equal(result.label,'2项目清单');
   assert.ok(result.floorCollapsed&&result.auxCollapsed&&result.editorHidden);
   assert.ok(result.floorHidden,'no fake selected items in default quote');
   assert.ok(result.noImages,'floor and accessories no images');
   assert.ok(result.auxInputs>=6,'all accessory fields remain');
   assert.ok(result.fullWidth<=result.view+2,'no horizontal overflow');
   const areaOnly=await page.evaluate(()=>{
    const $=id=>document.getElementById(id);
    $('area').value='37';calc();
    return document.querySelector('#quote .quote-entry-shell .v476-step-status').textContent;
   });
   assert.equal(areaOnly,'','area copied from measurement alone must not imply a floor selection');
   await page.evaluate(()=>{
    const $=id=>document.getElementById(id);
    $('species').value='缅甸柚木';$('price').value='150';$('area').value='20';
    $('species').dispatchEvent(new Event('input',{bubbles:true}));
    addQuoteExtraProduct({species:'橡木',spec:'910×125×18',area:15,price:180});
    $('batten').value='5';$('batten').dispatchEvent(new Event('input',{bubbles:true}));
    $('material').value='10';$('material').dispatchEvent(new Event('input',{bubbles:true}));
    calc();
   });
   const waitForStatus=text=>page.waitForFunction(s=>document.querySelector('#quote .quote-entry-shell .v476-step-status').textContent===s,text);
   await waitForStatus('地板 2 款 · 37㎡ · 辅材 2 项');
   result=await snapshot();
   assert.ok(!result.floorHidden&&!result.floorSummaryOverflow,'selection fits '+width);
   assert.ok(result.noImages);
   const open=page.locator('#quote .quote-entry-shell-toggle'),toggle=page.locator('#qaToggle');
   await open.click();
   assert.equal(await page.locator('#species').inputValue(),'缅甸柚木');
   assert.ok(await page.locator('#quoteAccessories').isHidden());
   await toggle.click();
   const buttonStyle=selector=>page.locator(selector).evaluate(el=>{
    const {width,height,top}=el.getBoundingClientRect(),s=getComputedStyle(el);
    return [width,height,top,s.fontSize,s.fontWeight,s.borderRadius,s.backgroundColor,s.color];
   });
   const floorButton='#quote .quote-entry-head-actions .inline-add-floor';
   assert.deepEqual(await buttonStyle(floorButton),await buttonStyle('#qaToggle'),'active buttons match');
   assert.equal(await page.locator('#batten').inputValue(),'5');
   assert.ok(await page.locator('#material').isVisible());
   assert.ok(await page.locator('#skirt').isHidden());
   await page.locator('#qaAdd').click();
   await page.locator('#qaOptions button').filter({hasText:'踢脚线'}).click();
   await page.locator('#skirt').fill('52');
   await page.locator('#skirtPrice').fill('15');
   assert.equal(await page.evaluate(()=>calc().total),await page.evaluate(()=>calc().originalTotal));
   assert.equal(await page.locator('#qaSubtotal').textContent(),'¥815');
   assert.ok(await page.evaluate(()=>{
    const rect=id=>document.getElementById(id).getBoundingClientRect();
    const same=(a,b)=>['left','width','height'].every(k=>Math.abs(rect(a)[k]-rect(b)[k])<1);
    const toolbar=document.querySelector('.quote-entry-toolbar');
    return same('install','skirt')&&same('price','skirtPrice')&&toolbar.scrollWidth<=toolbar.clientWidth+1;
   }));
   const removeSkirt=page.locator('[aria-label="移除踢脚线"]');
   const beforeDelete=await page.evaluate(()=>calc().total);
   await removeSkirt.click();
   assert.equal(await page.locator('#qaSubtotal').textContent(),'¥35');
   assert.ok(await page.locator('#skirt').isHidden(),'deleted accessory row must disappear');
   assert.ok(await removeSkirt.isHidden());
   assert.equal(await page.evaluate(()=>calc().total),beforeDelete-780);
   await waitForStatus('地板 2 款 · 37㎡ · 辅材 2 项');
   await page.locator('#qaAdd').click();
   await page.locator('#qaOptions button').filter({hasText:'踢脚线'}).click();
   assert.equal(await page.locator('#skirt').inputValue(),'');
   await removeSkirt.click();
   assert.ok(await page.locator('#skirt').isHidden(),'empty accessory can also be removed');
   assert.equal(await page.locator('#qaSubtotal').textContent(),'¥35');
   await toggle.click();
   assert.ok(await page.locator('#quoteAccessories').isHidden());
   await page.locator('#quote .quote-entry-arrow').click();
   assert.equal(await open.getAttribute('aria-expanded'),'false');
   await page.evaluate(()=>{
    ['species','price','area','batten','material'].forEach(k=>document.getElementById(k).value='');
    document.getElementById('quoteExtraProducts').replaceChildren();
    document.getElementById('species').dispatchEvent(new Event('input',{bubbles:true}));calc();
   });
   await waitForStatus('');
   assert.ok((await snapshot()).floorHidden);
   await open.click();
   assert.deepEqual(await buttonStyle(floorButton),await buttonStyle('#qaToggle'),'inactive buttons match');
   await page.locator(floorButton).click();
   await page.waitForSelector(floorButton+'[data-active=true]');
   assert.notEqual((await buttonStyle(floorButton))[6],(await buttonStyle('#qaToggle'))[6]);
   await toggle.click();
   assert.deepEqual(await buttonStyle(floorButton),await buttonStyle('#qaToggle'));
   await page.waitForSelector('#quoteExtraProducts .muye-spec-x');
   const specs=await page.locator('#quote .quote-entry-shell .muye-spec-host').evaluateAll(nodes=>nodes.map(host=>{
    const input=host.querySelector('input'),r=input.getBoundingClientRect(),key=host.querySelector('.muye-spec-x').getBoundingClientRect();
    return Math.abs(key.y+key.height/2-r.y-r.height/2)<1 && key.right<r.right && parseFloat(getComputedStyle(input).paddingRight)>r.right-key.left;
   }));
   assert.equal(specs.length,2);
   assert.ok(specs.every(Boolean),'spec keys centered with text clearance');
   await page.locator('.quote-extra-remove svg').click();
   assert.equal(await page.locator('#quoteExtraProducts [data-quote-extra]').count(),0);
   console.log('PASS project checklist',width);
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
