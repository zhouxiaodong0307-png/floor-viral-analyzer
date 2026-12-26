const {chromium}=require('playwright');
const assert=require('node:assert/strict');
module.exports=async function test(widths,check){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{for(const width of widths){
  const ctx=await browser.newContext({viewport:{width,height:width<600?800:940},isMobile:width<600,hasTouch:width<=1024});
  const page=await ctx.newPage(),errors=[];
  page.on('dialog',async d=>{console.log('dialog',d.message());await d.accept()});
  page.on('pageerror',e=>errors.push(e.message));
  const base='http://127.0.0.1:8765/';
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await page.goto(base+'floor-assistant-v285/',{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>{
   window.fixture={id:975111,cust:'回归测试',opener:'甲',date:'2026/12/01',orderMode:'manual',orderModeVersion:213,entrySource:'manual',pricingMode:'manual_bill_area',status:'进行中',
    products:[{species:'紫檀实木',spec:'910×120',area:151.65,billArea:151.65,price:110,subtotal:16681.5}],
    salesItems:[['安装费',151.65,30,'㎡'],['踢脚线',110,15,'m'],['地板保护膜',1,87.6,'项'],['铺设夹板（龙骨）',1,1900,'项']].map(([name,qty,price,unit])=>({name,qty,unit,price,subtotal:qty*price})),
    sales:24868.60,finalAmount:24868.60,paid:11550,costBreakdown:{batten:1000},costStatus:'partial',cost:1000};
   localStorage.setItem(KEY,JSON.stringify([fixture]));localStorage.setItem(COST_KEY,'[]');localStorage.setItem(QUOTE_DRAFTS_KEY,'[]');enterBusinessMode();setOrderFilter('all');
  });
  await check(page,assert,width);
  assert.deepEqual(errors,[]);console.log('PASS',width);await ctx.close();
 }}finally{await browser.close()}
};
