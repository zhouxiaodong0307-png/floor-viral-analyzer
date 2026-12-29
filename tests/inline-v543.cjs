require('./muye-helper.cjs')([320,390,440,768,1024,1280],async(p,a,w)=>{
 p.setDefaultTimeout(4500);
 await p.evaluate(()=>{
  fixture.costExtraItems=[{id:'ship',name:'运输',cost:400}];
  fixture.costBreakdown.other=400;fixture.cost=1400;
  localStorage.setItem(KEY,JSON.stringify([fixture]));openOrderEdit(fixture.id);
 });
 const tap=el=>w<=1024?el.tap():el.click();
 const product=p.locator('#editProductRows .edit-product-card').first(),item=p.locator('#editSalesRows .sale-grid').nth(1);
 async function change(row,sel,val,numeric=false){
  const cell=row.locator(sel).first();
  await tap(cell);
  const input=row.locator('input.oe-inline');
  a.ok(await input.evaluate(el=>{
   const b=el.getBoundingClientRect(),r=el.closest('.oe-editing').getBoundingClientRect();
   return el===document.activeElement&&b.width>0&&b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-3&&b.bottom<=r.bottom+3&&!el.closest('.oe-open,.is-open');
  }),sel);
  a.ok(await p.locator('#smartSuggest').isHidden());
  if(numeric)await p.keyboard.type(val);else await input.fill(val);
  a.equal(await input.inputValue(),val);
  await input.press('Enter');
  a.equal(await row.locator('.oe-inline').count(),0);
 }
 await change(product,'strong','黑胡桃');
 await change(product,'small','900×125×18');
 await change(product,'.oe-count','120.5',true);
 await change(product,'.oe-rate','105',true);
 await change(item,'.oe-count','62',true);
 await change(item,'.oe-rate','16.5',true);
 a.equal(await item.locator('.oe-summary b').innerText(),'¥1,023');
 if(w<=1024)await tap(p.locator('.oe-jump'));
 await change(p.locator('#linkedCosts .cost-line').last(),'.cost-toggle strong','物流费');
 await tap(p.locator('#orderEditModal .modal-actions .primary'));
 const order=await p.evaluate(()=>orders()[0]),floor=order.products[0];
 a.deepEqual([floor.species,floor.spec,floor.area,floor.billArea,floor.price,order.salesItems[1].qty,order.salesItems[1].price,order.costExtraItems.at(-1).name],['黑胡桃','900×125×18',151.65,120.5,105,62,16.5,'物流费']);
});
