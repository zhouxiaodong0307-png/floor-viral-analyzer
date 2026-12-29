require('./muye-helper.cjs')([320,390,440,768,1024,1280],async(p,a,w)=>{
 p.setDefaultTimeout(5000);
 const tap=async sel=>w<=1024?p.locator(sel).tap():p.locator(sel).click();
 const open=async()=>p.evaluate(()=>openOrderEdit(fixture.id));
 await p.evaluate(()=>{fixture.historyNote='原有备注';localStorage.setItem(KEY,JSON.stringify([fixture]))});
 await open();
 if(w<=1024)await tap('.oe-jump');
 const rows=p.locator('#linkedCosts .cost-line');
 a.equal(await p.locator('.cost-columns').textContent(),'项目销售额成本');
 for(const i of [0,1]){
  const row=rows.nth(i);
  await row.locator('.cost-toggle').click();
  a.equal(await row.locator('.cost-result span').textContent(),'');
  a.doesNotMatch(await row.innerText(),/毛利/);
  await row.locator('[data-unit=true]').click();
  a.doesNotMatch(await row.innerText(),/毛利/);
  await row.locator('.cost-result').click();
 }
 const note=p.locator('#eNote');
 a.equal(await note.count(),0);
 await tap('#costActions');
 for(const sel of ['#costActions','dialog.order-actions','#addExpense']){
  const v=await p.locator(sel).evaluate(el=>{const css=getComputedStyle(el);return [css.outlineStyle,css.boxShadow,css.webkitTapHighlightColor]});
  a.equal(v[0],'none');if(!sel.startsWith('dialog'))a.equal(v[1],'none');
  a.equal(v[2],'rgba(0, 0, 0, 0)');
 }
 await p.keyboard.press('Escape');
 await p.locator('#costActions').focus();await p.keyboard.press('Enter');
 a.ok(await p.locator('#addExpense').evaluate(el=>el===document.activeElement&&el.matches(':focus-visible')&&getComputedStyle(el).textDecorationLine==='none'&&getComputedStyle(el).backgroundColor!=='rgba(0, 0, 0, 0)'));
 await p.keyboard.press('Escape');
 await tap('#orderEditModal .modal-actions .primary');
 await open();a.equal(await p.evaluate(()=>orders()[0].historyNote),'原有备注');
 a.ok(await p.locator('#eServiceProfitLabel').isVisible());
});
