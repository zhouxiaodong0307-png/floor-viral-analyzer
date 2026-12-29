require('./muye-helper.cjs')([320,390,440,768,1024,1280],async(p,a,w)=>{
 p.setDefaultTimeout(5500);
 await p.evaluate(()=>openOrderEdit(fixture.id));
 const tap=async el=>w<=1024?el.tap():el.click();
 const title=p.locator('#editProductRows .oe-summary').first();
 a.ok(await title.evaluate(el=>{
  const box=s=>el.querySelector(s).getBoundingClientRect();
  return box('small').top>=box('strong').bottom-1&&box('small').left===box('strong').left&&box('.oe-count').left-box('small').right<=14&&el.scrollWidth<=el.clientWidth+1;
 }));
 if(w<=1024)await tap(p.locator('.oe-jump'));
 await tap(p.locator('#costActions'));
 a.ok(await p.evaluate(()=>[...document.querySelectorAll('#editCostDetails summary,#editCostDetails summary *,dialog.order-actions button')].every(el=>getComputedStyle(el).textDecorationLine==='none')));
 await p.keyboard.press('Escape');
 await p.evaluate(()=>{
  window.frames537=[];
  function sample(){
   const row=document.querySelector('.cost-line'),input=row.querySelector('[data-cost-amount]'),s=getComputedStyle(input);
   window.frames537.push([s.webkitTapHighlightColor,s.boxShadow,s.outlineStyle,row.classList.contains('is-open')]);
   if(window.frames537.length<120)requestAnimationFrame(sample);
  }
  sample();
 });
 const amount=p.locator('#linkedCosts [data-cost-amount]').first();
 await p.evaluate(()=>document.addEventListener('focusin',e=>{if(e.target.matches('input'))window.focusedInput=true},true));
 await tap(p.locator('#linkedCosts .cost-amount-toggle').first());await p.waitForTimeout(150);
 a.ok(await p.evaluate(()=>!window.focusedInput));
 const frames=await p.evaluate(()=>window.frames537);
 a.ok(frames.length>2&&frames.every(([tap,shadow,outline])=>tap==='rgba(0, 0, 0, 0)'&&shadow==='none'&&outline==='none'));
 a.ok(!frames[0][3]&&frames.at(-1)[3]&&frames.filter((f,i)=>i&&f[3]!==frames[i-1][3]).length===1);
 await tap(amount);
 a.ok(await amount.evaluate(el=>el===document.activeElement));
 await amount.fill('1530');await tap(p.locator('#linkedCosts .cost-result').first());
 await tap(p.locator('#timelineButton'));a.ok(await p.locator('#editTimelineContent').isVisible());
 const buttons=await p.locator('#orderEditModal .modal-actions button').evaluateAll(l=>l.map(el=>el.getBoundingClientRect().width));
 a.ok(Math.abs(buttons[0]-buttons[1])<1);
});
