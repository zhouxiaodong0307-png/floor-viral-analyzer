require('./muye-helper.cjs')([320,390,440,768,1280],async(p,a,w)=>{
 const tap=async el=>w<1100?el.tap():el.click();
 const root=p.locator('#orderEditModal'),sales=root.locator('.oe-charges'),fold=root.locator('#editCostDetails');
 const rows=fold.locator('.cost-line'),add=async()=>{await tap(fold.locator('#costActions'));await tap(p.locator('#addExpense'))},body=root.locator('.order-edit-scroll');
 const top=async el=>el.evaluate(n=>n.getBoundingClientRect().top);
 await p.evaluate(()=>{
  const order=structuredClone(fixture);
  // Keep enough items below the desktop heading to reach its sticky position.
  for(let i=0;i<13;i++)order.salesItems.push({name:'配件'+i,qty:2,unit:'项',price:0,subtotal:0});
  localStorage.setItem(KEY,JSON.stringify([order]));openOrderEdit(order.id);
 });
 a.match(await sales.locator('.oe-kind').innerText(),/对客/);
 a.match(await fold.locator('.oe-kind').innerText(),/内部/);
 await body.evaluate(s=>{s.scrollTop+=s.querySelector('.oe-charges').getBoundingClientRect().top-s.getBoundingClientRect().top+90});
 a.ok(Math.abs(await top(sales.locator('.order-edit-section-head'))-await top(body))<3);
 if(w<=1024)await tap(root.locator('.oe-jump'));
 await tap(rows.first().locator('.cost-arrow'));
 a.ok(await rows.first().evaluate(r=>r.classList.contains('is-open')&&!document.activeElement.matches('input')));
 await tap(rows.first().locator('.cost-result'));
 await body.evaluate(s=>{s.scrollTop+=s.querySelector('.cost-totals').getBoundingClientRect().top-s.getBoundingClientRect().top-s.clientHeight*.46});
 a.ok(Math.abs(await top(fold.locator('summary'))-await top(body))<3);
 const n=await rows.count();
 await add();a.equal(await rows.count(),n+1);
 const last=rows.last(),name=last.locator('[data-key=name]');
 if(w<1100)a.ok(await name.evaluate(el=>document.activeElement!==el));
 await add();a.equal(await rows.count(),n+1);
 await tap(name);await name.fill('运费');
 const keyboard=async height=>{
  await p.evaluate(h=>{
   Object.defineProperty(visualViewport,'height',{configurable:true,value:h});
   visualViewport.dispatchEvent(new Event('resize'));
   visualViewport.dispatchEvent(new Event('scroll'));
  },height);
  await p.waitForTimeout(32);
 };
 const original=await p.evaluate(()=>innerHeight),heading=await top(body);
 for(const h of [original-130,original-240,original-350])await keyboard(h);
 await p.waitForTimeout(200);
 a.equal(await top(body),heading);
 a.ok(await last.evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('#orderEditModal .modal-actions').getBoundingClientRect().top+1));
 const y=await top(last);
 await last.locator('[data-cost-amount]').fill('135');
 await last.locator('[data-cost-amount]').blur();
 for(const h of [original-240,original-130,original])await keyboard(h);
 await p.waitForTimeout(170);
 a.ok(Math.abs(await top(last)-y)<=2);
 await tap(last.locator('.cost-result'));
 a.ok(Math.abs(await top(last)-y)<=2);
 await tap(root.locator('.oe-jump'));
 a.equal(await body.evaluate(el=>el.scrollTop),0);
 await root.locator('.modal-actions .primary').click();
 a.deepEqual(await p.evaluate(()=>[orders()[0].sales,orders()[0].cost]),[24868.6,1135]);
});
