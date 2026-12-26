require('./muye-helper.cjs')([390,1280],async(p,assert)=>{
 const result=await p.evaluate(()=>{
  const id=fixture.id;
  openOrderEdit(id);
  if(!$('linkedCosts')){
   removeEditFixedCostRow('batten');
   const row=addEditCustomCostRow({name:'铺设夹板（龙骨）',charge:1900,cost:1384});
   if(!row.querySelector('.edit-custom-cost-charge').readOnly)throw Error('writable');
  }else{
   const amount=$('linkedCosts').querySelectorAll('[data-cost-amount]')[4];
   amount.value=1384;amount.dispatchEvent(new Event('input',{bubbles:true}));
  }
  saveOrderEdit();
  for(let i=0;i<2;i++){openOrderEdit(id);saveOrderEdit()}
  const o=orders()[0],draw=[],proto=CanvasRenderingContext2D.prototype,old=proto.fillText;
  proto.fillText=function(t,...args){draw.push(t);return old.call(this,t,...args)};
  settlementImageCanvas(o);proto.fillText=old;
  muyeOrderDetailV404.open(id);
  const detail=$('muyeOrderDetailV404').textContent;
  muyeOrderDetailV404.close();
  let csv='';downloadTextFile=(n,t)=>csv=t;exportOrdersCSV();
  const texts=[detail,settlementHtml(o),settlementText(o),draw.join(' '),csv].map(s=>s.replaceAll(',',''));
  const a=financePeopleV467([o])[0],done=financePeopleV467([{...o,status:'已完成',paid:o.sales}])[0];
  const legacy=structuredClone(fixture);legacy.salesItems[3].customCostId='abc';legacy.costExtraItems=[{id:'abc',name:'历史',cost:10,charge:1900}];legacy.costBreakdown.other=10;
  localStorage.setItem(KEY,JSON.stringify([legacy]));openOrderEdit(id);saveOrderEdit();
  const historical=orders()[0].salesItems;
  legacy.salesItems.push({...legacy.salesItems[3],customCostId:''});
  return {values:[calcOrderFinalAmount(o),orderPaidValue(o),calcOrderReceivable(o),orderRecordedCost(o),orderAccurateProfit(o),a.sales,a.paid,done.sales,done.bookIncome].map(n=>+n.toFixed(2)),count:settlementItems(o).length,checks:texts.map(t=>['24868.6','11550','13318.6'].every(v=>t.includes(v))),historical:historical.length,ref:historical[3]?.customCostId,warnings:suspectSales(legacy).length};
 });
 assert.deepEqual(result,{values:[24868.6,11550,13318.6,1384,23484.6,0,11550,24868.6,23484.6],count:5,checks:[true,true,true,true,true],historical:4,ref:'abc',warnings:1});
});
