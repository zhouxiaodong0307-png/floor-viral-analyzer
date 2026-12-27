const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 for(const [width,height] of [[320,740],[390,844],[768,1024],[1280,900]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<700,hasTouch:width<1100});
  const p=await context.newPage(),dialogs=[];
  p.on('dialog',async d=>{dialogs.push(d.message());await d.accept()});
  await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
  await p.goto('http://127.0.0.1:8765/floor-assistant-v285/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof orderProfitBandV510==='function'&&!!window.muyeOrderDetailV404);
  await p.evaluate(()=>{
   const blank={floor:0,install:0,batten:0,skirt:0,material:0,freight:0,remove:0,other:0};
   const make=(id,opener,paid,cost,complete,status)=>({id,opener,cust:'回归测试',date:'2026/12/21',status:complete?'已完成':'进行中',orderMode:'auto',orderModeVersion:213,orderModeSource:'quote_conversion',entrySource:'quote',pricingMode:'quote_bill_area',
    products:[{species:'测试地板',spec:'890×115×17',area:9,billArea:10,price:100,subtotal:1000}],area:9,billArea:10,price:100,salesItems:[],sales:1000,total:1000,finalAmount:1000,projectOriginalAmount:1000,depositRate:50,paymentMode:'normal',paid,cost,costBreakdown:{...blank,floor:cost},costStatus:status,profitKnown:status==='complete',
    ...(complete?{costSnapshot:{costBreakdown:{...blank,floor:cost},cost,costStatus:status,profitKnown:status==='complete',sales:1000,profit:1000-cost}}:{})});
   localStorage.setItem(KEY,JSON.stringify([make(951001,'甲',1000,950,true,'complete'),make(951002,'甲',200,850,false,'complete'),make(951003,'乙',1000,700,true,'complete'),make(951004,'乙',100,0,false,'missing')]));
   localStorage.setItem(COST_KEY,JSON.stringify([
    {id:95111,type:'floor',name:'缅甸柚木',spec:'890×115×17',unit:'㎡',value:225,updated:1,history:[]},
    {id:95112,type:'floor',name:'南美柚木',spec:'890×115×17',unit:'㎡',value:185,updated:2,history:[]},
    {id:95113,type:'skirt',name:'踢脚线',spec:'',unit:'米',value:12,updated:3,history:[]},
    {id:95114,type:'other',category:'龙骨材料',name:'松木龙骨',spec:'',unit:'米',value:8,updated:4,history:[]}]));
   orders();enterBusinessMode();updateDash();renderCostList();
  });
  const baseline=await p.evaluate(()=>localStorage.getItem(KEY));
  const result=await p.evaluate(()=>{
   const o=orders().find(x=>x.id===951002),item=settlementItems(o)[0],html=settlementHtml(o),text=settlementText(o),drawn=[];
   const proto=CanvasRenderingContext2D.prototype,old=proto.fillText;
   try{proto.fillText=function(s,...args){drawn.push(String(s));return old.call(this,s,...args)};settlementImageCanvas(o)}finally{proto.fillText=old}
   let exp='';const previous=window.downloadTextFile;try{window.downloadTextFile=(n,c)=>{exp=c};exportFinanceCSV()}finally{window.downloadTextFile=previous}
   return {item,html,text,drawn,paid:financePeopleV467(orders()).map(x=>[x.name,x.sales,x.paid,x.receivable]),exp,total:$('fPaid').textContent,
    colors:[orderProfitBandV510(1000,99,true),orderProfitBandV510(1000,100,true),orderProfitBandV510(1000,249.99,true),orderProfitBandV510(1000,250,true),orderProfitBandV510(0,-10,true),orderProfitBandV510(1000,900,false),orderProfitBandV510(1000,null,false)],
    exact:bestCostMatch('floor','缅甸柚木','890x115x17')?.id,keyword:bestCostMatch('floor','缅甸柚','890x115x17')?.id,ambiguous:bestCostMatch('floor','柚木','890x115x17'),wrongSpec:bestCostMatch('floor','缅甸柚','590x115x17')};
  });
  assert.deepEqual(result.colors,['red','yellow','yellow','green','red','yellow','yellow']);
  assert.deepEqual(result.paid,[['甲',1000,1200,800],['乙',1000,1100,900]]);
  assert.equal(result.total,'¥2,300');assert.match(result.exp,/累计收款/);assert.match(result.exp,/"甲"[^\n]*"1200"/);
  assert.equal(result.item.amount,1000);assert.match(result.item.detail,/计价10㎡/);assert.doesNotMatch(result.item.detail,/实际|9㎡/);
  for(const output of [result.html,result.text,result.drawn.join(' ')]){assert.match(output,/计价10㎡/);assert.doesNotMatch(output,/实际9㎡|实际面积/)}
  assert.equal(result.exact,95111);assert.equal(result.keyword,95111);assert.equal(result.ambiguous,null);assert.equal(result.wrongSpec,null);
  await p.evaluate(()=>showInternal('finance'));
  await p.locator('#finance:not(.hide)').waitFor({state:'visible'});
  const person=await p.locator('#personFinanceList .person-card').first().evaluate(el=>{
    const m=[...el.querySelectorAll('.person-metric')];return {labels:m.map(x=>x.querySelector('span').textContent),amount:m[3].querySelector('b').textContent,overflow:el.scrollWidth>el.clientWidth+2,heights:m.map(x=>x.getBoundingClientRect().height)}
  });
  assert.deepEqual(person.labels,['已完成销售额','已记录支出','账面收益','累计收款','全部待收款']);
  assert.equal(person.amount,'¥1,200');assert.equal(person.overflow,false);
  await p.evaluate(()=>showInternal('orders'));await p.locator('#orders:not(.hide)').waitFor();
  const backgrounds=[];
  for(const [id,band] of [[951001,'red'],[951002,'yellow'],[951003,'green'],[951004,'yellow']]){
   await p.evaluate(id=>muyeOrderDetailV404.open(id),id);
   const tile=p.locator('#muyeOrderDetailV404 .m404-profit-readonly');
   assert.equal(await tile.getAttribute('data-profit-band'),band);
   backgrounds.push(await tile.evaluate(e=>getComputedStyle(e).backgroundColor));
   await p.evaluate(()=>muyeOrderDetailV404.close());
  }
  assert.equal(new Set(backgrounds).size,3);assert.notEqual(backgrounds[0],'rgb(17, 17, 17)');
  await p.evaluate(()=>{openOrderEdit(951002);$('editCostDetails').open=true});
  const editTile=p.locator('#eServiceProfitSummary').locator('..');
  assert.equal(await editTile.getAttribute('data-profit-band'),'yellow');
  for(const [amount,band] of [[950,'red'],[700,'green'],[1200,'red']]){
   await p.locator('#eFloorCostTotal').fill(String(amount));
   assert.equal(await editTile.getAttribute('data-profit-band'),band);
  }
  await p.evaluate(()=>{$('eCostStatus').value='partial';$('eCostStatus').dispatchEvent(new Event('change',{bubbles:true}));$('eFloorCostTotal').value='100';syncEditServiceSummary()});
  assert.equal(await editTile.getAttribute('data-profit-band'),'yellow');assert.equal(await p.locator('#eServiceProfitLabel').textContent(),'暂估毛利');
  assert.equal(await p.locator('#eMarginLabel').textContent(),'暂估毛利率');
  assert.equal(await p.locator('#eMarginSummary').textContent(),'90.00%');
  await p.evaluate(()=>closeOrderEdit());
  await p.evaluate(()=>showInternal('cost'));await p.locator('#costType').waitFor({state:'visible'});
  assert.equal(await p.locator('#costType').evaluate(el=>el.tagName),'INPUT');
  await p.locator('#costType').fill('踢脚');
  assert.match(await p.locator('#costKeywordMatches').innerText(),/匹配类别：踢脚线/);
  assert.equal(await p.locator('#costUnit').inputValue(),'米');
  await p.locator('#costKeywordMatches [data-cost-match-id="95113"]').click();
  assert.equal(await p.locator('#costType').inputValue(),'踢脚线');assert.equal(await p.locator('#costValue').inputValue(),'12');
  await p.locator('#costValue').fill('13');await p.evaluate(()=>saveCostItem());
  let legacy=await p.evaluate(()=>costItems().find(x=>x.id===95113));
  assert.equal(legacy.value,13);assert.equal(legacy.history[0].value,12);
  await p.locator('#costType').fill('龙骨');
  assert.match(await p.locator('#costKeywordMatches').innerText(),/松木龙骨/);
  await p.locator('#costType').fill('环保辅料');
  await p.locator('#costName').fill('环保防潮膜');await p.locator('#costSpec').fill('2mm');
  assert.match(await p.locator('#costKeywordMatches').innerText(),/新类别：环保辅料/);
  await p.locator('#costValue').fill('6.5');await p.evaluate(()=>saveCostItem());
  const saved=await p.evaluate(()=>costItems().find(x=>x.category==='环保辅料'&&x.name==='环保防潮膜'));
  assert.ok(saved);assert.equal(saved.type,'other');assert.equal(saved.value,6.5);assert.equal(saved.unit,'项');
  assert.ok(await p.locator('#costCategoryOptions option').evaluateAll(els=>els.some(e=>e.value==='环保辅料')));
  await p.locator('#costType').fill('环保');assert.match(await p.locator('#costKeywordMatches').innerText(),/环保防潮膜/);
  assert.equal(await p.evaluate(()=>localStorage.getItem(KEY)),baseline,'reference costs and UI edits never mutate orders');
  assert.equal(dialogs.filter(x=>x.includes('当前参考成本已保存')).length,2);
  console.log('PASS V510',width,'profit bands/live edits, paid totals & CSV, settlement HTML/text/image, cost categories & history, no order mutations');
  await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
