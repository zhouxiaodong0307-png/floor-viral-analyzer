const {chromium}=require('playwright');
const {PDFDocument}=require('pdf-lib');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  let baseline;
  for(const [width,height] of [[390,844],[1280,900]]){
   const ctx=await browser.newContext({viewport:{width,height},userAgent:width<640?'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36'});
   const page=await ctx.newPage();page.on('dialog',d=>d.accept());
   await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
   await page.goto('http://127.0.0.1:8765/floor-assistant-v285/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>!!window.MuyeContractLayoutV492);
   await page.addScriptTag({path:require.resolve('html2canvas/dist/html2canvas.min.js')});
   await page.addScriptTag({path:require.resolve('jspdf/dist/jspdf.umd.min.js')});
   const result=await page.evaluate(async()=>{
    // Real order dimensions and amounts, but never production customer/address/account data in the fixture.
    const o={id:949201,opener:'测试',cust:'排版验收客户',date:'2026/12/02',status:'进行中',orderMode:'auto',orderModeSource:'quote_conversion',entrySource:'quote',pricingMode:'quote_bill_area',products:[{species:'缅甸柚木实木',spec:'400x50x17',area:39.13,billArea:43,price:260,loss:10,billAreaManual:true}],area:39.13,billArea:43,price:260,salesItems:[],sales:11180,total:11180,finalAmount:11180,projectOriginalAmount:11180,depositRate:50,paymentMode:'normal',paid:0,discountAmount:0,surchargeAmount:0,cost:0,contractTermsVersion:485};
    localStorage.setItem(KEY,JSON.stringify([o]));sendOrderContract(o.id);window.contractMode='paper';
    const source=document.getElementById('contractPreview'),before=source.innerHTML,ordersBefore=JSON.stringify(orders());
    await document.fonts.ready;window.MuyeContractLayoutV492.refresh();
    const preview=document.querySelector('.v494-online');
    const pages=window.MuyeContractLayoutV492.paginate(source),host=document.createElement('div');host.style.cssText='position:absolute;left:-15000px;top:0;width:210mm;visibility:hidden;pointer-events:none';host.append(...pages);document.body.append(host);
    const text=p=>{const copy=p.cloneNode(true);copy.querySelectorAll('[data-v495-layout-only]').forEach(x=>x.remove());return copy.textContent.replace(/\s/g,'')};
    const content=pages.map(p=>text(p.querySelector('.v492-body'))).join('');
    const original=[...source.children].filter(x=>!x.classList.contains('print-hide')).map(text).join('');
    const font=(el,selector)=>parseFloat(getComputedStyle(el.querySelector(selector)).fontSize);
    const heading=pages.find(p=>p.querySelector('h3')),table=pages.find(p=>p.querySelector('.contract-table')),body=pages.find(p=>p.querySelector('.contract-text:not(.v492-total)'));
    const styles={title:font(pages[0],'.contract-title'),heading:font(heading,'h3'),info:font(pages[0],'.contract-info'),table:font(table,'td'),total:font(table,'.v492-total'),body:font(body,'.contract-text:not(.v492-total)'),footer:font(pages[0],'.v492-page-no'),margin:parseFloat(getComputedStyle(pages[0]).paddingLeft),marginRight:parseFloat(getComputedStyle(pages[0]).paddingRight),marginTop:parseFloat(getComputedStyle(pages[0]).paddingTop),marginBottom:parseFloat(getComputedStyle(pages[0]).paddingBottom),spacing:parseFloat(getComputedStyle(body.querySelector('.contract-text:not(.v492-total)')).marginBottom),lineHeight:parseFloat(getComputedStyle(body.querySelector('.contract-text:not(.v492-total)')).lineHeight)};
    const geo=pages.map(p=>{const r=p.getBoundingClientRect(),b=p.querySelector('.v492-body').getBoundingClientRect();return {w:r.width,h:r.height,bw:b.width,bh:b.height,no:p.querySelector('.v492-page-no').textContent}});
    const previewSame=text(preview)===original;
    const formalInfo=preview.querySelector('.v495-formal-info');
    const signature=preview.querySelector('.v495-sign-fields');
    const pdfSignatureCount=pages.reduce((n,p)=>n+p.querySelectorAll('.v495-sign-fields').length,0);
    const borderless=el=>[...el.querySelectorAll('.v495-formal-info>div')].every(x=>['Top','Right','Bottom','Left'].every(k=>parseFloat(getComputedStyle(x)['border'+k+'Width'])===0));
    const formal={partyBordersRemoved:borderless(preview)&&borderless(pages[0]),productBorder:parseFloat(getComputedStyle(preview.querySelector('td')).borderTopWidth),pdfProductBorder:parseFloat(getComputedStyle(table.querySelector('td')).borderTopWidth),headerHidden:getComputedStyle(document.querySelector('.app>header')).display==='none',navHidden:getComputedStyle(document.querySelector('.app>.client-nav')).display==='none',backVisible:document.querySelector('.v495-topbar button').getBoundingClientRect().width>0,signatureColumns:signature?.children.length||0,pdfSignatureCount,printLabel:document.getElementById('contractPrintBtn').textContent,downloadLabel:document.getElementById('contractDownloadBtn').textContent,shareLabel:document.getElementById('contractShareBtn').textContent,info:!!formalInfo,tableFont:parseFloat(getComputedStyle(preview.querySelector('td')).fontSize),white:getComputedStyle(preview).backgroundColor,radius:getComputedStyle(preview).borderRadius,totalBackground:getComputedStyle(preview.querySelector('.v494-total')).backgroundColor};
    const vp=document.querySelector('.v492-viewport'),p=preview.querySelector('.contract-text:not(.v494-total)'),h=preview.querySelector('h3'),cell=preview.querySelector('tbody td'),totalBlock=preview.querySelector('.v494-total');
    const cs=x=>getComputedStyle(x);
    const previewGeometry={available:vp.clientWidth,width:preview.getBoundingClientRect().width,scroll:preview.scrollWidth,documentScroll:document.documentElement.scrollWidth,bodyFont:parseFloat(cs(p).fontSize),lineHeight:parseFloat(cs(p).lineHeight),bodyColor:cs(p).color,title:font(preview,'.contract-title'),heading:parseFloat(cs(h).fontSize),headingTop:parseFloat(cs(h).marginTop),headingBottom:parseFloat(cs(h).marginBottom),itemSpacing:parseFloat(cs(p).marginBottom),padding:parseFloat(cs(preview).paddingLeft),cellDisplay:cs(cell).display,cellLabel:getComputedStyle(cell,'::before').content,infoCols:cs(preview.querySelector('.contract-info')).gridTemplateColumns,total:!!totalBlock,totalScroll:totalBlock.scrollWidth,totalWidth:totalBlock.clientWidth,pageCount:preview.querySelectorAll('.v492-sheet').length};
    const orphans=pages.some(p=>p.querySelector('.v492-body').lastElementChild?.matches('h3'));
    const heads=pages.reduce((n,p)=>n+p.querySelectorAll('h3').length,0);
    host.remove();
    const rendered=[];const orig=window.html2canvas;
    window.html2canvas=async(...args)=>{const signatureCount=args[0].querySelectorAll('.v495-sign-fields').length;const c=await orig(...args);const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let black=0;for(let i=0;i<data.length;i+=4*97)if(data[i]<180&&data[i+1]<180&&data[i+2]<180&&data[i+3]>0)black++;rendered.push({w:c.width,h:c.height,black,signatureCount});return c};
    // Capture actual generated PDF files; do not send anything externally.
    let file=null,downloadedBlob=null,downloadedName='',shareCalls=0;
    const createURL=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
    Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
    Object.defineProperty(navigator,'share',{configurable:true,value:async payload=>{shareCalls++;file=payload.files?.[0]||null}});
    try{
      URL.createObjectURL=function(blob){downloadedBlob=blob;return createURL.call(this,blob)};
      HTMLAnchorElement.prototype.click=function(){downloadedName=this.download};
      window.contractMode='electronic';
      await window.shareElectronicContract();
      if(!contractMobileShareV498())file=downloadedBlob;
      if(!file||file.type!=='application/pdf')throw Error('electronic PDF not generated');
      var bytes=Array.from(new Uint8Array(await file.arrayBuffer()));
      var electronicRenders=rendered.splice(0);
      var electronicDownloadName=downloadedName;
      downloadedBlob=null;downloadedName='';
      await window.downloadContractHtml();
      if(!downloadedBlob||downloadedBlob.type!=='application/pdf')throw Error('signature PDF not generated');
      var signedBytes=Array.from(new Uint8Array(await downloadedBlob.arrayBuffer()));
      var signedName=downloadedName;
      var signedRenders=rendered.splice(0);
    }finally{URL.createObjectURL=createURL;HTMLAnchorElement.prototype.click=click;window.contractMode='paper'}
    // A multi-page table and long clause must retain every row/text character and signature intact.
    const extra=source.cloneNode(true),t=extra.querySelector('.contract-table tbody'),r=t.rows[0];
    for(let i=1;i<=45;i++){const n=r.cloneNode(true);n.cells[0].textContent='测试项目'+i;t.appendChild(n)}
    const longClause=document.createElement('p');longClause.className='contract-text';longClause.textContent='测试长条款原文。'.repeat(300);extra.append(longClause);
    const sign=document.createElement('div');sign.className='contract-sign';sign.innerHTML='<div>甲方签字：________</div><div>乙方签字：________</div>';extra.append(sign);
    const extraPages=window.MuyeContractLayoutV492.paginate(extra);
    const rows=extraPages.flatMap(x=>[...x.querySelectorAll('.contract-table tbody tr')]);
    const ptext=extraPages.flatMap(x=>[...x.querySelectorAll('.contract-text')]).map(x=>x.textContent).join('');
    return {geo,styles,content,original,previewSame,previewGeometry,formal,orphans,heads,sourceHeads:source.querySelectorAll('h3').length,rendered:electronicRenders,signedRenders,signedBytes,signedName,shareCalls,electronicDownloadName,bytes,ordersSame:ordersBefore===JSON.stringify(orders()),htmlSame:before===source.innerHTML,extraRows:rows.length,extraLong:ptext.includes(longClause.textContent),signCount:extraPages.filter(x=>x.querySelector('.contract-sign')).length};
   });
   assert.equal(result.content,result.original,'no clause changes or omission');assert.ok(result.previewSame,'continuous preview preserves source text');
   assert.ok(result.ordersSame&&result.htmlSame);
   for(const [k,pt] of Object.entries({title:22,heading:14,info:12,table:12,total:12,body:12,footer:10.5}))assert.ok(Math.abs(result.styles[k]-pt*4/3)<.03,k+' actual CSS points');
   for(const k of ['margin','marginRight','marginTop','marginBottom'])assert.ok(Math.abs(result.styles[k]-18*96/25.4)<.03,k);
   assert.ok(Math.abs(result.styles.spacing-8)<.03);
   assert.ok(Math.abs(result.styles.lineHeight-24)<.03);
   const g=result.previewGeometry,expected=width<640?15:16,formal=result.formal;
   assert.ok(Math.abs(g.width-Math.min(g.available-24,800))<2,'paper width and mobile gutter');
   assert.ok(g.scroll<=g.width+2&&g.documentScroll<=width+2,'no horizontal clipping or scrollbar');
   assert.equal(g.bodyFont,expected);assert.ok(Math.abs(g.lineHeight-expected*1.6)<.03);
   assert.equal(formal.white,'rgb(255, 255, 255)');assert.equal(formal.radius,'0px');
   assert.equal(g.title,width<640?23:24);assert.equal(g.heading,16);assert.equal(g.headingTop,18);assert.equal(g.headingBottom,6);
   assert.equal(g.itemSpacing,6);assert.equal(g.padding,width<640?12:36);
   assert.equal(g.cellDisplay,'table-cell');assert.equal(formal.tableFont,width<640?13:14);
   assert.equal(g.pageCount,0);assert.ok(formal.headerHidden&&formal.navHidden&&formal.backVisible&&formal.info);
   assert.equal(formal.partyBordersRemoved,true);assert.ok(formal.productBorder>0&&formal.pdfProductBorder>0);assert.equal(formal.signatureColumns,0);assert.equal(formal.pdfSignatureCount,0);assert.equal(formal.printLabel,'打印合同');assert.equal(formal.downloadLabel,'下载合同PDF（签章版）');assert.equal(formal.shareLabel,width<640?'微信发送电子合同':'下载微信电子合同PDF');assert.equal(result.shareCalls,width<640?1:0);if(width>=640)assert.ok(result.electronicDownloadName.endsWith('.pdf'));assert.ok(result.signedName.endsWith('.pdf'));assert.equal(result.signedRenders.reduce((n,p)=>n+p.signatureCount,0),1);assert.ok(result.rendered.every(x=>x.signatureCount===0),'shared PDF never contains the added signature boxes');assert.equal(formal.totalBackground,'rgba(0, 0, 0, 0)');
   assert.ok(g.total&&g.totalScroll<=g.totalWidth+2,'total fits');
   assert.equal(result.orphans,false);assert.equal(result.heads,result.sourceHeads);
   for(const g of result.geo){assert.ok(Math.abs(g.w-210*96/25.4)<.1);assert.ok(Math.abs(g.h-297*96/25.4)<.1);assert.ok(g.bh<=261*96/25.4);assert.ok(Math.abs(g.bw-174*96/25.4)<.1)}
   assert.ok(result.geo.length>=2&&result.geo.length<=4,'natural pages for sample order');
   assert.ok(result.rendered.every(x=>x.black>200),'actual canvas output is nonblank');
   const bytes=Uint8Array.from(result.bytes),doc=await PDFDocument.load(bytes);const signed=await PDFDocument.load(Uint8Array.from(result.signedBytes));assert.ok(signed.getPageCount()>=doc.getPageCount());
   assert.equal(doc.getPageCount(),result.geo.length);
   for(const p of doc.getPages()){const {width:w,height:h}=p.getSize();assert.ok(Math.abs(w-210*72/25.4)<.1);assert.ok(Math.abs(h-297*72/25.4)<.1)}
   assert.equal(result.extraRows,46);assert.equal(result.extraLong,true);assert.equal(result.signCount,1);
   if(baseline)assert.deepEqual(result.geo,baseline);else baseline=result.geo;
   fs.mkdirSync('/tmp/v498-artifacts',{recursive:true});await page.locator('.v494-online').screenshot({path:'/tmp/v498-artifacts/reader-'+width+'.png'});
   await page.evaluate(()=>{document.body.classList.add('print-contract');window.MuyeContractLayoutV492.preparePrint(document.getElementById('contractPreview'))});
   await page.emulateMedia({media:'print'});
   const native=await page.pdf({format:'A4',preferCSSPageSize:true,printBackground:true});
   assert.equal((await PDFDocument.load(native)).getPageCount(),result.geo.length,'native print same page count');
   if(width===1280){fs.mkdirSync('/tmp/v498-artifacts',{recursive:true});fs.writeFileSync('/tmp/v498-artifacts/layout-sanitized.pdf',bytes);fs.writeFileSync('/tmp/v498-artifacts/print-sanitized.pdf',native)}
   console.log('PASS V498 mobile share, desktop PDF fallback, signature PDF and optional opener',width,result.geo.length);
   await page.emulateMedia({media:'screen'});await page.evaluate(()=>document.body.classList.remove('print-contract'));await page.locator('.v495-topbar button').click();await page.waitForFunction(()=>!document.body.classList.contains('v495-contract-open'));assert.notEqual(await page.locator('.app>header').evaluate(e=>getComputedStyle(e).display),'none','header restores on return');
   const openerResult=await page.evaluate(()=>{
     const a=orders(),o=a.find(x=>x.id===949201);const expected=o.sales;
     openOrderEdit(o.id);document.getElementById('eOpener').value='';saveOrderEdit();
     const edited=orders().find(x=>x.id===o.id);
     resetOrderEntryForm();document.getElementById('ordOpener').value='';document.getElementById('ordCust').value='空开单人手工测试';
     const row=document.querySelector('#orderProductRows [data-product-row]');
     for(const [k,v] of Object.entries({species:'测试地板',spec:'400x50x17',area:'10',billArea:'10',price:'100'}))row.querySelector('[data-field="'+k+'"]').value=v;
     markProductBillAreaManual(row.querySelector('[data-field="billArea"]'));
     saveOrder();const manual=orders().find(x=>x.cust==='空开单人手工测试');
     return {edited:edited.opener,salesSame:edited.sales===expected,manual:manual?.opener,exists:!!manual};
   });
   assert.equal(openerResult.edited,'');assert.ok(openerResult.salesSame);assert.ok(openerResult.exists);assert.equal(openerResult.manual,'');
   await ctx.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
