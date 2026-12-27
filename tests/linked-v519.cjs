require('./muye-helper.cjs')([320,768,1280],async(p,assert)=>{
 await p.evaluate(()=>{
  localStorage.setItem(COST_KEY,JSON.stringify([{type:'floor',name:'紫檀实木',spec:'910×120',unit:'㎡',value:50}]));
  openOrderEdit(fixture.id);$('editCostDetails').open=true;
 });
 const rows=p.locator('#linkedCosts .cost-line');
 assert.equal(await rows.count(),5);
 await rows.first().locator('[data-action=toggle]').click();
 await rows.first().locator('[data-action=ref]').click();
 const amount=i=>rows.nth(i).locator('[data-cost-amount]');
 assert.equal(await amount(0).inputValue(),'7582.5');
 await rows.first().locator('[data-key=quantity]').fill('100');
 assert.equal(await amount(0).inputValue(),'5000');
 await amount(1).fill('0');await amount(4).fill('1384');
 assert.match(await p.locator('#costProgress').textContent(),/3\/5/);
 await p.evaluate(()=>addEditSalesRow({name:'踢脚线',qty:1,price:15}));
 await amount(5).fill('9');
 await p.locator('#editSalesRows [data-sales-field=name]').last().fill('改名');
 await p.locator('#editSalesRows [data-sales-field=qty]').last().fill('3');
 assert.equal(await amount(5).inputValue(),'9');
 await p.locator('#editSalesRows [aria-label="删除配套项目"]').last().click();
 assert.match(await rows.last().innerText(),/成本保留/);
 await p.evaluate(()=>costEditor.add());await rows.last().locator('[data-key=name]').fill('车费');await amount(6).fill('60');
 const v=await p.evaluate(()=>{
  const box=document.querySelector('.order-edit-scroll');
  const overflow=box.scrollWidth-box.clientWidth;
  saveOrderEdit();localStorage.setItem(COST_KEY,'[]');openOrderEdit(fixture.id);
  const o=orders()[0];return [overflow,o.cost,o.sales,o.costStatus,settlementItems(o).length,new Set(o.costLines.map(x=>x.id)).size,$('editCostDetails').open,cloudPayload().orders[0].costLines.length];
 });
 assert.deepEqual(v,[0,6453,24868.6,'partial',5,7,true,7]);assert.equal(await amount(0).inputValue(),'5000');
 await p.evaluate(()=>{closeOrderEdit();const o=orders()[0];o.paid=o.sales;o.status='已完成';lockCompletedCostSnapshot(o);o.costSnapshot.lockedAt='keep';localStorage.setItem(KEY,JSON.stringify([o]));openOrderEdit(o.id);saveOrderEdit()});
 assert.equal(await p.evaluate(()=>orders()[0].costSnapshot.lockedAt),'keep');
});
