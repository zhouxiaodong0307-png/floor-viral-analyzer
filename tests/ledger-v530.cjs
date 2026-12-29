require('./muye-helper.cjs')([440,320,390,768,1280],async(p,a,w)=>{
 await p.evaluate(()=>{
  const o=structuredClone(fixture);
  Object.assign(o.products[0],{species:'紫檀实木（重蚁木）',spec:'590×85×17',area:110,billArea:101,billAreaManual:true,price:165,subtotal:16665});
  o.salesItems=[['安装费',101,45,'㎡'],['踢脚线',52,15,'米'],['铺设夹板（龙骨）',380,5,'米'],['收口条',16,15,'米'],['龙骨',1,1900,'项']].map(([name,qty,price,unit])=>({name,qty,price,unit,subtotal:qty*price}));
  o.sales=o.finalAmount=26030;
  o.costBreakdown={floor:10000,install:4460,skirt:1164,other:480};o.cost=16104;
  o.costExtraItems=[{id:'m',name:'辅料',cost:80},{id:'t',name:'运输',cost:400}];
  localStorage.setItem(KEY,JSON.stringify([o]));openOrderEdit(o.id);
 });
 const jump=p.locator('.oe-jump'),rows=p.locator('#linkedCosts .cost-line');
 if(w<=1024)await jump.click();
 await p.waitForFunction(label=>document.querySelector('.oe-jump').textContent.includes(label),w>=1024?'收起成本':'订单信息');
 a.deepEqual(await p.locator('.oe-totals b').allTextContents(),['¥26,030','¥11,550','¥14,480']);
 a.deepEqual(await rows.locator('.cost-value').allTextContents(),['10,000元','4,460元','1,164元','未填','未填','未填','80元','400元']);
 a.deepEqual(await p.locator('.cost-totals b').allTextContents(),['¥16,104','¥9,926','38.13%']);
 a.ok(await rows.evaluateAll(list=>list.every(r=>r.offsetHeight<=50&&r.scrollWidth<=r.clientWidth+1)));
 a.ok(await p.evaluate(()=>$('eMarginSummary').getBoundingClientRect().bottom<=document.querySelector('#orderEditModal .modal-actions').getBoundingClientRect().top));
 const cost=i=>rows.nth(i).locator('[data-cost-amount]');
 await rows.nth(1).locator('.cost-amount-toggle').click();
  a.ok(await p.evaluate(()=>!document.activeElement.matches('input')));
  await cost(1).click();
 a.ok(await cost(1).evaluate(el=>document.activeElement===el));
 await cost(1).fill('4500');
 a.equal(await p.locator('#eServiceProfitSummary').innerText(),'¥9,886');
 for(const i of [3,4,5]){
  await rows.nth(i).locator('.cost-amount-toggle').click();
  a.ok(await p.evaluate(()=>!document.activeElement.matches('input')));
  await cost(i).click();
  await cost(i).fill('0');
  a.equal(await p.locator('.cost-line.is-open').count(),1);
 }
 await rows.nth(5).locator('.cost-toggle').click();
 a.equal(await rows.nth(5).locator('.cost-value').innerText(),'0元');
 a.equal(await p.locator('#eMarginLabel').innerText(),'毛利率');
 a.equal(await p.locator('#eServiceProfitLabel').innerText(),'毛利');
 await jump.click();
 await p.waitForFunction(()=>document.querySelector('.order-edit-scroll').scrollTop===0);
 await p.locator('#orderEditModal .modal-actions .primary').click();
 a.deepEqual(await p.evaluate(()=>{const o=orders()[0];openOrderEdit(o.id);return [o.sales,o.paid,o.cost,o.costStatus]}),[26030,11550,16144,'complete']);
 a.equal(await cost(5).inputValue(),'0');
 await p.locator('#eSales').fill('0');
 a.equal(await p.locator('#eMarginSummary').textContent(),'—');
});
