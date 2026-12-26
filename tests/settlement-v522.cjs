require('./muye-helper.cjs')([320,768,1280],async(p,assert)=>{
 await p.evaluate(()=>openSettlementList(fixture.id));
 const note=p.locator('#settlementNoteInput');
 const h=await note.evaluate(e=>e.offsetHeight);
 await note.fill('测试备注\n现场清点\n尾款到账');
 await p.waitForFunction(()=>orders()[0].settlementNote?.endsWith('尾款到账'));
 assert.ok(await note.evaluate(e=>e.offsetHeight)>h);
 const check=()=>p.evaluate(()=>{
  const o=orders()[0],draw=[],proto=CanvasRenderingContext2D.prototype,old=proto.fillText;
  proto.fillText=function(t,...args){draw.push(t);return old.call(this,t,...args)};
  settlementImageCanvas(o);proto.fillText=old;
  let printed='';
  const open=window.open;
  window.open=()=>({document:{write:s=>printed=s,close(){}},focus(){},print(){}});
  try{printSettlementList()}finally{window.open=open}
  if(printed.includes('尾款到账')!==!!o.settlementNote||!printed.includes('<h2>客户结算清单</h2>'))throw Error('print');
  const label=document.querySelector('[for=settlementNoteInput]');
  return [draw[0],draw.includes('备注'),draw.includes('尾款到账'),settlementHtml(o).includes('尾款到账'),settlementText(o).includes('尾款到账'),o.sales,label.getBoundingClientRect().right<=$('settlementNoteInput').getBoundingClientRect().left];
 });
 assert.deepEqual(await check(),['订单明细',true,true,true,true,24868.6,true]);
 await p.evaluate(()=>{closeSettlementList();openSettlementList(fixture.id)});
 assert.equal(await p.locator('#settlementContent .settlement-note-view').count(),0);
 await note.fill('');await note.blur();
 await p.waitForFunction(()=>!orders()[0].settlementNote);
 assert.deepEqual(await check(),['订单明细',false,false,false,false,24868.6,true]);
});
