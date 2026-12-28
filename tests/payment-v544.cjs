require('./muye-helper.cjs')([320,390,440,768,1024,1280],async(p,a,w)=>{
 p.setDefaultTimeout(4000);
 await p.evaluate(()=>exitBusinessMode());
 const btn=p.locator('#paymentMode + .ui-select-btn'),mode=p.locator('#paymentMode');
 await btn.waitFor({state:'visible'});
 const tap=el=>w<=1024?el.tap():el.click();
 for(const next of ['normal','staged']){
  await btn.scrollIntoViewIfNeeded();
  const metrics=await btn.evaluate(el=>{
   const b=el.getBoundingClientRect(),h=el.parentNode.querySelector('span').getBoundingClientRect(),s=getComputedStyle(el);
   return [b.width,b.height,s.fontSize,s.borderTopWidth,Math.abs(b.top+b.height/2-h.top-h.height/2),b.left-h.right,parseFloat(getComputedStyle(el.parentNode.querySelector("span")).paddingTop)];
  });
  console.log(w,metrics);
  a.ok(metrics[0]<=90&&metrics[1]<=32&&metrics[2]==='12px'&&metrics[3]==='0px'&&metrics[4]<2&&metrics[5]>0&&metrics[6]===0);
  await tap(btn);
  await tap(p.locator('#uiPickerOptions .ui-picker-option').filter({hasText:next==='normal'?'余款':'分阶段付款'}));
  a.equal(await mode.inputValue(),next);
  a.equal(await p.locator('#stagePaymentRows').isVisible(),next==='staged');
  a.equal(await p.locator('#normalPaymentRows').isVisible(),next==='normal');
 }
});
