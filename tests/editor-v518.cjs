require('./muye-helper.cjs')([320,390,768,1280],async(p,assert,width)=>{
 await p.evaluate(()=>{fixture.historyNote='现场复核';localStorage.setItem(KEY,JSON.stringify([fixture]));openOrderEdit(fixture.id)});
 await p.waitForTimeout(250);
 await p.locator('#editSalesRows .oe-summary b').first().click();
 await p.locator('#editAdjustments summary').click();
 const m=await p.evaluate(()=>{
  const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
  const box=document.querySelector('#orderEditModal .order-edit-scroll');
  const buttons=[...document.querySelectorAll('#orderEditModal .modal-actions button')].map(rect);
  const rows=[...document.querySelectorAll('#editSalesRows .sale-grid:first-child>*')].map(rect);
  return {buttons,rows,overflow:box.scrollWidth-box.clientWidth,pairs:[['eCust','eStatus'],['eOrderDate','eDeliveryDue'],['ePaid','eReceivable'],['eDiscount','eSurcharge']].map(pair=>pair.map(id=>rect($(id))))};
 });
 console.log(width,JSON.stringify(m));
 assert.ok(m.overflow<=1);assert.equal(m.buttons[0][1],m.buttons[1][1]);assert.equal(m.buttons[0][3],m.buttons[1][3]);assert.ok(Math.abs(m.buttons[1][2]/(m.buttons[0][2]+m.buttons[1][2])-.5)<.01);
 for(const [a,b] of m.pairs){assert.equal(a[1],b[1]);assert.equal(a[3],b[3])}
 if(width>=768)assert.equal(m.rows[1][1],m.rows[3][1]);
 await p.locator('#editSalesToggle').click();
 await p.locator('dialog.order-actions button').filter({hasText:'龙骨'}).click();
 const row=p.locator('#editSalesRows .sale-grid').last();
 assert.equal(await row.locator('select').inputValue(),'米');
 await row.locator('[data-sales-field=qty]').fill('2');await row.locator('[data-sales-field=price]').fill('10');
 assert.equal(await p.locator('#eSales').inputValue(),'24888.6');
 await p.locator('#eSales').fill('24000');
 assert.equal(await p.locator('#eNote').count(),0);await p.locator('#timelineButton').click();
 await p.locator('#orderEditModal .modal-actions .primary').click();
 assert.deepEqual(await p.evaluate(()=>[orders()[0].historyNote,orders()[0].sales]),['现场复核',24000]);
});
