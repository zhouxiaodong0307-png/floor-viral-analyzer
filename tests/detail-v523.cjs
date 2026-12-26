require('./muye-helper.cjs')([390,1280],async(p,assert)=>{
 await p.evaluate(()=>muyeOrderDetailV404.open(fixture.id));
 const fields=p.locator('#muyeOrderDetailV404 .m404-money .m404-key-row');
 assert.deepEqual(await fields.locator('span').allTextContents(),['地板金额','配套项目金额','项目原价','优惠金额','其他加价','最终成交额']);
 assert.equal(await fields.first().getAttribute('data-target'),'product');
 assert.equal(await fields.nth(1).getAttribute('data-target'),'sales');
 await fields.nth(1).click();await p.waitForFunction(()=>document.activeElement.dataset.salesField==='name');
});
