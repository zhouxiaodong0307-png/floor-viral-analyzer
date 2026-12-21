const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 for(const [width,height] of [[320,740],[390,844],[768,1024],[1280,900]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:width<700,hasTouch:width<1100});
  const p=await ctx.newPage(),dialogs=[];
  p.on('dialog',async d=>{dialogs.push(d.message());await d.accept()});
  await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
  await p.goto('http://127.0.0.1:8765/floor-assistant-v285/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof backupMergePlanV512==='function'&&!!window.muyeOrderDetailV404);
  await p.evaluate(()=>{
   const blank={floor:0,install:0,batten:0,skirt:0,material:0,freight:0,remove:0,other:0};
   const ordersFixture=Array.from({length:83},(_,i)=>({id:961000+i,cust:'测试 '+i,opener:i===82?'特殊开单人':'甲',date:'2025-12-'+String(1+i%28).padStart(2,'0'),status:'进行中',orderMode:'manual',orderModeVersion:213,entrySource:'manual',pricingMode:'manual_bill_area',
     products:[{species:'测试地板',spec:'890×115×17',area:1,billArea:1,price:1000,subtotal:1000}],salesItems:[],sales:1000,total:1000,finalAmount:1000,projectOriginalAmount:1000,paid:i===82?100:1000,area:1,billArea:1,cost:i===82?0:700,costBreakdown:{...blank,floor:i===82?0:700},costStatus:i===82?'missing':'complete',profitKnown:i!==82,deliveryDueDate:i===82?'2020-01-01':null}));
   localStorage.setItem(KEY,JSON.stringify(ordersFixture));
   localStorage.setItem(COST_KEY,JSON.stringify([{id:961101,type:'floor',category:'木地板',name:'缅甸柚木',spec:'890×115×17',unit:'㎡',value:225,history:[],updated:1}]));
   localStorage.setItem(QUOTE_DRAFTS_KEY,JSON.stringify([]));
   writeCloudDeleted(normalizeDeletedMap(null));orders();enterBusinessMode();setOrderFilter('all');
  });
  assert.equal(await p.locator('#orderList .order-entry').count(),40);
  await p.evaluate(()=>loadMoreOrdersV516());assert.equal(await p.locator('#orderList .order-entry').count(),80);
  await p.evaluate(()=>loadMoreOrdersV516());assert.equal(await p.locator('#orderList .order-entry').count(),83);
  await p.evaluate(()=>{$('orderOpenerV513').value='特殊开单人';$('orderFocusV513').value='late';renderOrders()});
  assert.equal(await p.locator('#orderList .order-entry').count(),1);
  assert.equal(await p.locator('#orderList .order-entry').first().getAttribute('data-order-id'),'961082');
  await p.evaluate(()=>{$('orderMarginV513').value='green';renderOrders()});assert.equal(await p.locator('#orderList .order-entry').count(),0);
  await p.evaluate(()=>{resetAdvancedOrderFiltersV513();$('orderAdvancedFiltersV513').open=true});
  assert.equal(await p.locator('#orderList .order-entry').count(),40);
  const orderBefore=await p.evaluate(()=>localStorage.getItem(KEY));
  await p.evaluate(()=>{showInternal('cost');renderCostList();$('costType').value='木地板';$('costName').value='缅甸柚木';$('costSpec').value='890×115×17';$('costUnit').value='㎡';$('costConditionV514').value='全新';$('costJointV514').value='锁扣';$('costValue').value='400';saveCostItem()});
  const exact=await p.evaluate(()=>({legacy:bestCostMatch('floor','缅甸柚木','890×115×17')?.value,new:bestCostMatch('floor','全新缅甸柚木锁扣','890×115×17')?.value,wrong:bestCostMatch('floor','翻新缅甸柚木平扣','890×115×17'),newId:costItems().find(x=>x.condition==='全新').id,count:costItems().length}));
  assert.equal(exact.legacy,225);assert.equal(exact.new,400);assert.equal(exact.wrong,null);assert.equal(exact.count,2);
  await p.evaluate(()=>{$('costType').value='木地板';$('costName').value='缅甸柚木';$('costSpec').value='890×115×17';$('costUnit').value='项';$('costValue').value='80';saveCostItem()});
  assert.equal(await p.evaluate(()=>costItems().length),3,'different unit remains separate');
  await p.evaluate(id=>deleteCostItem(id),exact.newId);
  assert.equal(await p.evaluate(id=>costItems().some(x=>x.id===id),exact.newId),false);
  assert.equal(await p.evaluate(id=>costTrashV514().some(x=>x.item.id===id),exact.newId),true);
  await p.evaluate(id=>restoreCostItemV514(id),exact.newId);
  assert.equal(await p.evaluate(id=>costItems().find(x=>x.id===id)?.value,exact.newId),400);
  assert.equal(await p.evaluate(id=>!!cloudDeleted().costs[String(id)],exact.newId),false);
  await p.evaluate(()=>{$('costSearchV514').value='不存在';renderCostList()});
  assert.match(await p.locator('#costList').innerText(),/未找到/);
  await p.evaluate(()=>{$('costSearchV514').value='';renderCostList()});
  assert.equal(await p.evaluate(()=>localStorage.getItem(KEY)),orderBefore,'cost operations must not change orders');
  assert.ok((await p.locator('#costCloudNoticeV512').innerText()).includes('本机缓存'));
  const backup=await p.evaluate(()=>{
   const draft={id:'QD-v516-a',version:2,savedAt:'2025-12-01T00:00:00Z',fields:{cust:'原稿'},measures:[],extras:[]};
   localStorage.setItem(QUOTE_DRAFTS_KEY,JSON.stringify([draft]));
   localStorage.setItem(CONTRACT_DRAFTS_KEY,JSON.stringify({test:{buyer:'客户'}}));
   localStorage.setItem(LAST_QUOTE_STATE_KEY,JSON.stringify({fields:{cust:'上次'}}));
   const payload=fullBackupPayloadV512(),state=currentBusinessState(),before=businessStateSignature(state),duplicate={...payload,orders:[payload.orders[0],payload.orders[0]]};
   let rejected=false;try{validateBackupV512(duplicate)}catch(e){rejected=true}
   const changed={...payload,orders:[{...payload.orders[0],paid:1},{...payload.orders[0],id:962001,cust:'找回'}],quoteDrafts:[{...draft,fields:{cust:'冲突'}},{...draft,id:'QD-v516-b'}]};
   const plan=backupMergePlanV512(state,changed);
   const local={...state,drafts:[draft]},remote={...state,drafts:[{...draft,savedAt:'2025-12-02T00:00:00Z',fields:{cust:'云端更新'}}]};
   saveCloudBaselineV364(local,'baseline');
   const safe=cloudSafePlanV362(local,remote),concurrent=cloudSafePlanV362({...local,drafts:[{...draft,fields:{cust:'本机修改'}}]},remote);
   const planResult={safe:safe.state.drafts[0].fields.cust,conflicts:concurrent.conflicts.map(x=>x.kind),unchanged:before===businessStateSignature(currentBusinessState()),mergedIds:plan.state.drafts.map(x=>x.id),oldPaid:plan.state.orders[0].paid,conflictsCount:plan.conflicts.length,added:plan.added.orders};
   return {quote:payload.quoteDrafts.length,contract:payload.contractDrafts.test.buyer,last:payload.lastQuote.fields.cust,rejected,...planResult};
  });
  assert.equal(backup.quote,1);assert.equal(backup.contract,'客户');assert.equal(backup.last,'上次');assert.ok(backup.rejected);
  assert.equal(backup.safe,'云端更新');assert.deepEqual(backup.conflicts,['drafts']);assert.ok(backup.unchanged);assert.deepEqual(backup.mergedIds,['QD-v516-a','QD-v516-b']);assert.equal(backup.oldPaid,1000);assert.equal(backup.conflictsCount,2);assert.equal(backup.added,1);
  if(width===390){
   const applied=await p.evaluate(()=>{
    const payload=fullBackupPayloadV512();payload.orders=[{...payload.orders[0],id:962002,cust:'合并找回'}];payload.quoteDrafts=[{id:'QD-merge-test',savedAt:'2025-12-04T00:00:00Z',fields:{cust:'合并草稿'}}];
    const result=restoreBackupDataV512(payload,false);return {count:orders().length,drafts:quoteDrafts().map(x=>x.id),rollback:!!localStorage.getItem(BACKUP_ROLLBACK_KEY_V512),added:result.added.orders,pending:hasCloudPending()};
   });
   assert.equal(applied.count,84);assert.ok(applied.drafts.includes('QD-merge-test'));assert.ok(applied.rollback);assert.equal(applied.added,1);assert.ok(applied.pending);
   // Mock the authenticated JSON row; real cloud URLs are blocked by the browser route above.
   const sync=await p.evaluate(async()=>{
    const state=currentBusinessState();saveCloudBaselineV364(state,'fixture');
    const remote={schema:3,orders:state.orders,costLibrary:state.costs,productLibrary:state.products,allProductQuotes:state.quotes,quoteDrafts:state.drafts.slice(),deleted:state.deleted};
    const d={id:'QD-push-test',savedAt:'2025-12-05T00:00:00Z',fields:{cust:'同步草稿'}};
    localStorage.setItem(QUOTE_DRAFTS_KEY,JSON.stringify([...state.drafts,d]));
    let row={data:remote,updated_at:'fixture'},patches=0;const original=window.cloudRequest;
    try{window.cloudRequest=async(method,body,expected)=>{if(method==='GET')return [row];if(method==='PATCH'&&expected===row.updated_at){patches++;row={data:body.data,updated_at:body.updated_at};return [row]}return []};cloudReady=true;cloudBusy=false;cloudInitBusy=false;cloudConflict=false;cloudReadOnly=false;await pushCloud();return {patches,drafts:row.data.quoteDrafts?.map(x=>x.id),orders:row.data.orders.length,pending:hasCloudPending()}}
    finally{window.cloudRequest=original;cloudReady=false}
   });
   assert.equal(sync.patches,1);assert.ok(sync.drafts.includes('QD-push-test'));assert.equal(sync.orders,84);assert.equal(sync.pending,false);
  }
  await p.evaluate(()=>{show('tools');selectQuickTool('area',document.querySelector('[data-tool="area"]'));$('qtLen').value='-3700';$('qtWid').value='2600';calcQuickTool('area')});
  assert.match(await p.locator('#qtResult').innerText(),/非负/);
  await p.evaluate(()=>{$('qtLen').value='3700';calcQuickTool('area')});assert.match(await p.locator('#qtResult').innerText(),/9.62㎡/);
  await p.evaluate(()=>{show('allProductsQuote');openAllProductEditor();$('aqName').value='测试';$('aqSpec').value='1×1';$('aqPrice').value='';saveAllProductQuote()});
  assert.ok(dialogs.some(x=>x.includes('正确报价')));
  const shared=await p.evaluate(async()=>{
   let downloaded='';const click=HTMLAnchorElement.prototype.click;
   try{Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:()=>Promise.reject(Object.assign(Error('not allowed'),{name:'NotAllowedError'}))});HTMLAnchorElement.prototype.click=function(){downloaded=this.download};const result=await shareOrDownloadV515(new Blob(['fixture'],{type:'image/png'}),'测试.png','测试');let emptyRejected=false;try{await canvasToBlob({toBlob:cb=>cb(null)})}catch(e){emptyRejected=true}return {result,downloaded,emptyRejected}}finally{HTMLAnchorElement.prototype.click=click}
  });
  assert.deepEqual(shared,{result:'downloaded',downloaded:'测试.png',emptyRejected:true});
  await p.evaluate(()=>{enterBusinessMode();setOrderFilter('all');$('orderAdvancedFiltersV513').open=true});
  const layout=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,ids:[...document.querySelectorAll('[id]')].map(x=>x.id),rows:document.querySelectorAll('#orderList .order-entry').length}));
  assert.ok(layout.scroll<=layout.width+2,JSON.stringify({width:layout.width,scroll:layout.scroll}));assert.equal(new Set(layout.ids).size,layout.ids.length,'DOM IDs must be unique');
  console.log('PASS V516',width,'draft conflict and backup, order filters and pagination, cost variants and trash, validation and sharing fallback');
  await ctx.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
