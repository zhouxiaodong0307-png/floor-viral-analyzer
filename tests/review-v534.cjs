require('./muye-helper.cjs')([320,375,390,440,768,1024,1280],async(p,a,w)=>{
 p.setDefaultTimeout(6000);
 const touch=async el=>w<=1024?el.tap():el.click();
 const heading='林女士 · 订单详情';
 const out=await p.evaluate(async()=>{
  const order=structuredClone(fixture);
  order.cust='林女士';order.settlementNote='请核对数量';
  localStorage.setItem(KEY,JSON.stringify([order]));
  openSettlementList(order.id);
  const result=[$('orderSheetTitle').textContent,settlementText(order).split('\n')[0]];
  const previous=window.shareOrDownloadV515;
  window.shareOrDownloadV515=(blob,name,title)=>result.push(name,title,blob.size>0);
  try{await shareSettlementImage()}finally{window.shareOrDownloadV515=previous}
  closeSettlementList();
  order.cust='  ';result.push(orderSheetHeading(order));
  order.contractEditedDocuments={paper:{html:'<div class="contract-info"><div>乙方（需方）：陈先生</div></div>'}};
  result.push(orderSheetHeading(order));
  order.cust='新客户 <A&B> 设计装饰有限公司工程项目部客户代表';
  localStorage.setItem(KEY,JSON.stringify([order]));
  openSettlementList(order.id);
  const h=$('orderSheetTitle');
  result.push(h.textContent,h.scrollWidth<=h.clientWidth+1,h.getBoundingClientRect().right<=document.querySelector('#settlementModal .modal-close').getBoundingClientRect().left+1);
  result.push(settlementImageCanvas(order).height>settlementImageCanvas(fixture).height);
  closeSettlementList();openOrderEdit(order.id);
  return result;
 });
 a.deepEqual(out,[heading,heading,heading+'.png',heading,true,'订单详情','陈先生 · 订单详情','新客户 <A&B> 设计装饰有限公司工程项目部客户代表 · 订单详情',true,true,true]);
 const quick=p.locator('dialog.order-actions'),rows=p.locator('#linkedCosts .cost-line');
 a.equal(await quick.isVisible(),false);
 await touch(p.locator('#editSalesToggle'));
 a.equal(await quick.locator('button:visible').count(),5);
 a.equal(await quick.locator('button small').count(),3);
 await p.keyboard.press('Escape');
 if(w<=1024)await touch(p.locator('.oe-jump'));
 a.equal(await p.locator('.cost-columns').isVisible(),w>=700);
 a.ok(await p.evaluate(()=>{
  const left=document.querySelector('.oe-public').getBoundingClientRect(),right=document.querySelector('.oe-private').getBoundingClientRect();
  return matchMedia('(min-width:1024px) and (orientation:landscape)').matches?right.left>left.right:right.top>=left.bottom-1;
 }));
 await touch(p.locator('#costActions'));await touch(p.locator('#nextMissing'));
 a.ok(await rows.first().evaluate(r=>r.classList.contains('is-open')));
 await rows.first().locator('[data-cost-amount]').fill('0');
 await touch(p.locator('#costActions'));await touch(p.locator('#nextMissing'));
 a.ok(await rows.nth(1).evaluate(r=>r.classList.contains('is-open')));
 a.equal(await rows.first().locator('.cost-value').innerText(),'0元');
 await rows.nth(1).locator('[data-cost-amount]').fill('5000');
 a.equal(await rows.locator('.cost-profit,[data-margin]').count(),0);
 a.equal(await p.locator('#eServiceProfitSummary').innerText(),'¥18,868.6');
 await touch(rows.nth(1).locator('.cost-result'));
 a.ok(await p.evaluate(()=>{
  const root=document.querySelector('.order-edit-scroll');
  return root.scrollWidth<=root.clientWidth+1&&[...root.querySelectorAll('.oe-summary,.cost-line')].every(row=>{
   const rects=[...row.querySelectorAll('strong,.oe-count,.oe-rate,b,.cost-value,.cost-sale')].map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height);
   return row.scrollWidth<=row.clientWidth+1&&rects.every((r,i)=>rects.slice(i+1).every(s=>r.right<=s.left+1||r.left>=s.right-1||r.bottom<=s.top+1||r.top>=s.bottom-1));
  });
 }));
 await touch(p.locator('#orderEditModal .modal-actions .secondary'));
 a.equal(await p.evaluate(()=>orders()[0].cost),1000);
});
