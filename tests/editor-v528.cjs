require('./muye-helper.cjs')([320,390,440,700,768,1024,1280],async(p,assert,width)=>{
 await p.evaluate(()=>{
  const o=structuredClone(fixture);
  Object.assign(o.products[0],{species:'紫檀实木（重蚁木）',spec:'590×85×18'});
  localStorage.setItem(KEY,JSON.stringify([o]));openOrderEdit(o.id);
 });
 const product=p.locator('#editProductRows .oe-summary').first();
 assert.match(await product.innerText(),/590×85×18/);
 assert.equal(await p.locator('#eOpener').isVisible(),false);
 await product.locator('b').click();
 const field=p.locator('#editProductRows [data-field=spec]').first();
 assert.ok(await field.evaluate(el=>{
  const key=el.parentNode.querySelector('.muye-spec-x');
  return el.scrollWidth<=el.clientWidth+1&&(!key||parseFloat(getComputedStyle(el).paddingRight)>=el.getBoundingClientRect().right-key.getBoundingClientRect().left);
 }));
 const row=p.locator('#editSalesRows .sale-grid').last();
 await row.locator('.oe-summary b').click();
 assert.equal(await row.locator('.oe-caption:visible').count(),3);
 await row.locator('[data-sales-field=qty]').fill('2');
 assert.equal(await p.locator('#eSales').inputValue(),'26768.6');
 assert.match(await p.locator('.oe-totals').innerText(),/26,768/);
 await p.evaluate(()=>{$('editCostDetails').open=true;$('editCostDetails').scrollIntoView({behavior:'instant'})});
 assert.ok(await p.evaluate(()=>{
  const sheet=document.querySelector('.order-edit-sheet');
  const bounds=sheet.getBoundingClientRect();
  if(bounds.width<innerWidth*.90||bounds.height<innerHeight*.90||bounds.left<0||bounds.right>innerWidth+1)return false;
  const body=sheet.querySelector('.order-edit-scroll'),r=body.getBoundingClientRect();
  const foot=sheet.querySelector('.modal-actions').getBoundingClientRect();
  return sheet.querySelector('.modal-head').getBoundingClientRect().top>=-1&&foot.bottom<=innerHeight+1&&r.bottom<=foot.top+1&&body.scrollWidth<=body.clientWidth+1;
 }));
 await p.locator('#orderEditModal .modal-actions .primary').click();
 assert.deepEqual(await p.evaluate(()=>[orders()[0].sales,orders()[0].paid,orders()[0].products[0].spec]),[26768.6,11550,'590×85×18']);
});
