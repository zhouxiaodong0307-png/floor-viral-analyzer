const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  let baseline;
  for(const [width,height] of [[375,812],[1024,768],[1440,900]]){
   const ctx=await browser.newContext({viewport:{width,height}});
   const page=await ctx.newPage();
   page.on('dialog',d=>d.accept());
   await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
   await page.goto('http://127.0.0.1:8765/floor-assistant-v285/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>typeof window.orderContractSyncV490==='function');
   const result=await page.evaluate(async()=>{
    const o={id:949101,opener:'测试',cust:'测试客户',date:'2026/12/02',status:'进行中',orderMode:'auto',orderModeSource:'quote_conversion',entrySource:'quote',pricingMode:'quote_bill_area',
     products:[{species:'缅甸柚木实木',spec:'400x50x17',area:39.13,billArea:43,price:260,loss:10,billAreaManual:true}],area:39.13,billArea:43,price:260,salesItems:[],sales:11180,total:11180,finalAmount:11180,projectOriginalAmount:11180,depositRate:50,paymentMode:'normal',paid:0,discountAmount:0,surchargeAmount:0,cost:0,contractTermsVersion:485};
    localStorage.setItem(KEY,JSON.stringify([o]));sendOrderContract(o.id);
    window.contractMode='paper'; // keep automatic electronic PDF warming from running in parallel
    const root=document.getElementById('contractPreview'),source=[...root.children].filter(x=>!x.classList.contains('print-hide')).map(x=>x.textContent).join('');
    const before=root.innerHTML,beforeOrders=JSON.stringify(orders()),renders=[],images=[];
    window.html2canvas=async(el,opts)=>{
     const font=selector=>{const x=el.querySelector(selector);return x?parseFloat(getComputedStyle(x).fontSize):null};
     const bounds=el.getBoundingClientRect();
     renders.push({text:el.textContent,width:bounds.width,height:bounds.height,body:font('.contract-text'),info:font('.contract-info'),title:font('.contract-title'),h3:font('h3'),table:font('.contract-table'),account:font('.contract-account'),captureWidth:opts.width,captureHeight:opts.height});
     const c=document.createElement('canvas');c.width=opts.width*opts.scale;c.height=opts.height*opts.scale;return c;
    };
    window.jspdf={jsPDF:class{addPage(){} addImage(img,fmt,x,y,w,h){images.push({fmt,x,y,w,h,png:img.startsWith('data:image/png;')})}output(){return new Blob(['%PDF-1.4\n'+ 'x'.repeat(1200)],{type:'application/pdf'})}}};
    const file=await window.buildContractPdfFile();
    return {source,before,after:root.innerHTML,ordersSame:beforeOrders===JSON.stringify(orders()),renders,images,fileType:file.type,fileSize:file.size};
   });
   const norm=s=>s.replace(/\s/g,'');
   assert.equal(result.before,result.after,'export never rewrites the contract');
   assert.equal(result.ordersSame,true);
   assert.equal(norm(result.renders.map(p=>p.text).join('')),norm(result.source),'all clauses present once and in order');
   assert.ok(result.renders.length>=2&&result.renders.length<=4,'readable multi-page layout');
   assert.equal(result.renders.length,result.images.length);
   for(const [i,r] of result.renders.entries()){
    assert.equal(r.width,794);
    assert.ok(r.height<=1147&&r.height>0);
    assert.equal(r.captureWidth,794);
    for(const key of ['body','info','table','account'])if(r[key]!=null)assert.equal(r[key],18,key+' is 18 CSS px');
    if(r.h3!=null)assert.equal(r.h3,21);
    if(r.title!=null)assert.equal(r.title,32);
    const img=result.images[i];assert.equal(img.w,194);assert.ok(img.h<=281);
    assert.equal(img.fmt,'PNG');assert.ok(img.png);
    assert.ok(Math.abs(img.h-194*r.captureHeight/794)<0.01,'no height compression');
   }
   assert.ok(result.renders.some(r=>r.table===18));assert.ok(result.renders.some(r=>r.account===18));
   assert.equal(result.fileType,'application/pdf');
   const geometry=result.renders.map(x=>[x.width,x.captureHeight]);
   if(baseline)assert.deepEqual(geometry,baseline,'same PDF pagination across devices');
   else baseline=geometry;
   await page.emulateMedia({media:'print'});
   await page.evaluate(()=>document.body.classList.add('print-contract'));
   assert.equal(await page.locator('#contractPreview .contract-text').first().evaluate(el=>getComputedStyle(el).fontSize),'16px','native print body 12pt');
   const pdf=await page.pdf({format:'A4',printBackground:true,preferCSSPageSize:true});
   assert.equal(pdf.subarray(0,4).toString(),'%PDF');
   assert.ok(pdf.length>1000);
   console.log('PASS V491 fixed physical font, complete content, no compression, native PDF:',width,geometry);
   await ctx.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
