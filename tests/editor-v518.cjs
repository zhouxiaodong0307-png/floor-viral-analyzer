require('./muye-helper.cjs')([320,390,768,1280],async(p,assert,width)=>{
 await p.evaluate(()=>openOrderEdit(fixture.id));
 await p.waitForTimeout(250);
 await p.locator('#editSalesRows .oe-summary').first().click();
 await p.locator('#editAdjustments summary').click();
 const m=await p.evaluate(()=>{
  const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
  const box=document.querySelector('#orderEditModal .order-edit-scroll');
  const buttons=[...document.querySelectorAll('#orderEditModal .modal-actions button')].map(rect);
  const rows=[...document.querySelectorAll('#editSalesRows .sale-grid:first-child>*')].map(rect);
  return {buttons,rows,overflow:box.scrollWidth-box.clientWidth,pairs:[['eCust','eStatus'],['eOrderDate','eDeliveryDue'],['ePaid','eReceivable'],['eDiscount','eSurcharge']].map(pair=>pair.map(id=>rect($(id))))};
 });
 console.log(width,JSON.stringify(m));
 assert.ok(m.overflow<=1);assert.deepEqual(m.buttons[0].slice(1),m.buttons[1].slice(1));
 for(const [a,b] of m.pairs){assert.equal(a[1],b[1]);assert.equal(a[3],b[3])}
 if(width>=768)assert.equal(m.rows[1][1],m.rows[3][1]);
 await p.locator('#editSalesPanel .quick-sales button').nth(1).click();
 const row=p.locator('#editSalesRows .sale-grid').last();
 assert.equal(await row.locator('select').inputValue(),'米');
 await row.locator('[data-sales-field=qty]').fill('2');await row.locator('[data-sales-field=price]').fill('10');
 assert.equal(await p.locator('#eSales').inputValue(),'24888.6');
 await p.locator('#eSales').fill('24000');
 await p.locator('#eNote').fill('现场复核');await p.locator('#timelineButton').click();
 await p.locator('#orderEditModal .modal-actions .primary').click();
 assert.deepEqual(await p.evaluate(()=>[orders()[0].historyNote,orders()[0].sales]),['现场复核',24000]);
});
