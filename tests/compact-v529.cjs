require('./muye-helper.cjs')([320,375,390,440,699,700,768,1024,1280],async(p,a,w)=>{
 await p.evaluate(()=>openOrderEdit(fixture.id));
 const product=p.locator('#editProductRows .oe-summary strong').first();
 await product.click();
 a.equal(await p.evaluate(()=>document.activeElement.dataset.field),'species');
 const row=p.locator('#editSalesRows [data-sales-row]').first(),name=row.locator('[data-sales-field=name]');
 if(w<700){
  await row.locator('.oe-summary strong').click();
  a.ok(await name.evaluate(el=>el===document.activeElement));
  a.equal(await row.locator('.oe-caption:visible').count(),3);
  a.equal(await row.locator('.oe-summary strong').isVisible(),false);
  a.ok(await row.evaluate(r=>r.offsetHeight<150&&r.scrollWidth<=r.clientWidth+1));
 }
 await name.fill('现场安装费');
 await p.evaluate(()=>{$('editCostDetails').open=true});
 const cost=p.locator('#linkedCosts .cost-line').nth(1);
 await cost.locator('[data-cost-amount]').fill('4460');
 const aligned=()=>cost.evaluate(row=>{
  const rect=s=>row.querySelector(s).getBoundingClientRect();
  const unit=row.classList.contains('by-unit');
  const fields=unit?['[data-key=rate]','[data-key=quantity]']:['[data-cost-amount]'];
  const boxes=['.cost-switch',...fields,'[data-action=remove]'].map(rect);
  const centers=boxes.map(b=>b.top+b.height/2);
  return Math.max(...centers)-Math.min(...centers)<4&&boxes.every((b,i)=>b.width>0&&b.right<=innerWidth&&(!i||boxes[i-1].right<=b.left))&&rect('[data-cost-amount]').width<140&&row.scrollWidth<=row.clientWidth+1;
 });
 a.ok(await aligned());
 await cost.locator('[data-unit=true]').click();a.ok(await aligned());
 a.equal(await cost.locator('[data-cost-amount]').isVisible(),false);
 a.equal(await cost.locator('[data-key=quantity]').inputValue(),'151.65');
 a.equal(await cost.locator('.cost-result span').innerText(),'4,460元');
 await cost.locator('[data-key=rate]').fill('10');
 a.equal(await cost.locator('.cost-result span').innerText(),'1,516.5元');
 await cost.locator('[data-unit=false]').click();a.ok(await aligned());
 a.equal(await cost.locator('[data-cost-amount]').inputValue(),'1516.5');
 await cost.locator('[data-unit=true]').click();
 a.equal(await cost.locator('[data-key=rate]').inputValue(),'10');
 await cost.locator('[data-action=remove]').click();
 a.equal(await cost.locator('[data-cost-amount]').inputValue(),'');
 await cost.locator('[data-cost-amount]').fill('4460');
 await p.locator('#orderEditModal .primary').last().click();
 a.deepEqual(await p.evaluate(()=>{const o=orders()[0];openOrderEdit(o.id);return [o.sales,o.paid,o.cost,$('editSalesRows').querySelector('[data-sales-field=name]').value]}),[24868.6,11550,5460,'现场安装费']);
});
