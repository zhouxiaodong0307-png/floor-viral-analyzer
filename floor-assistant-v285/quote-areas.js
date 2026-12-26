// Each measurement belongs to exactly one product. References are scoped to a quote.
const quoteAreas=(()=>{
 const base='base-floor';
 const rooms=()=>[...document.querySelectorAll('#measureRows .measure-row')];
 const controls=()=>[$('area'),...quoteExtraRows().map(row=>row.querySelector('[data-field="area"]'))];
 const id=area=>area.id==='area'?base:area.dataset.product;
 const bill=area=>area.id==='area'?$('quoteBillArea'):area.closest('[data-quote-extra]').querySelector('[data-quote-bill]');
 const manual=area=>area.id==='area'?quoteManualInputs.area:area.dataset.manual==='1';
 const owner=row=>row.dataset.product||base;
 const getArea=row=>row.dataset.kind==='stair'?stairMeasureArea(row):parseMeasureExpr(row.querySelector('.mexpr')?.value||'');
 function attach(area,saved={}){
  area.dataset.product=area.id==='area'?base:saved.product||newCostRowId();
  area.dataset.manual=saved.actualManual?'1':'0';
  delete area.dataset.measured;
  const input=bill(area);
  input.dataset.manual=saved.billManual?'1':'0';
  input.value=saved.billValue??'';
 }
 function snapshot(area){
  const input=bill(area);
  return {product:id(area),actualManual:manual(area),billManual:input.dataset.manual==='1',billValue:input.value};
 }
 function recalculate(){
  if(restoringQuoteFields)return;
  const fields=controls(),sums=new Map(),ids=new Set(fields.map(id));
  for(const row of rooms()){
   if(!ids.has(owner(row)))row.dataset.product=base;
   const key=owner(row);
   sums.set(key,(sums.get(key)||0)+getArea(row));
  }
  for(const area of fields){
   if(manual(area)){delete area.dataset.measured;continue}
   const total=sums.get(id(area))||0;
   if(total>0||area.dataset.measured!=null){
    area.value=total>0?total.toFixed(2):'';
    if(total>0)area.dataset.measured=String(total);else delete area.dataset.measured;
   }
  }
 }
 function price(area){
  const input=bill(area),confirmed=input.dataset.manual==='1';
  const actual=numNonNeg(area.value),measured=+area.dataset.measured;
  const raw=!manual(area)&&!quoteNoLossV501()&&Number.isFinite(measured)&&+measured.toFixed(2)===actual?measured:actual;
  const value=confirmed?numNonNeg(input.value):quoteBillAreaV501(raw,quoteEffectiveLossV501());
  if(!confirmed)input.value=area.value===''?'':value;
  const row=input.closest('.quote-billing');
  const restore=row.querySelector('button');
  restore.hidden=!confirmed&&!manual(area);
  restore.textContent=confirmed?'恢复自动计价':'恢复量房同步';
  row.querySelector('small').textContent=confirmed?'手动计价':manual(area)?'实际面积已手填':'自动计价';
  return {lineId:id(area),billArea:value,billAreaManual:confirmed};
 }
 function allocation(){
  if(restoringQuoteFields)return;
  const list=$('quoteAllocations'),rows=rooms(),fields=controls();
  const names=fields.map((a,i)=>[id(a),(i+1)+'. '+((i?a.closest('[data-quote-extra]').querySelector('[data-field="species"]'):$('species')).value||'地板')]);
  const labels=rows.map(row=>[row.dataset.floor,row.querySelector('.mname')?.value,owner(row)]);
  const key=JSON.stringify([names,labels]);if(key===list.dataset.signature)return;
  list.dataset.signature=key;list.replaceChildren();list.hidden=fields.length<2||!rows.length;
  if(list.hidden)return;
  rows.forEach((row,i)=>{
   const label=document.createElement('label'),sel=document.createElement('select');
   label.textContent=(labels[i][0]||'')+' · '+(labels[i][1]||'区域 '+(i+1));
   sel.className='sales-unit-select';sel.setAttribute('aria-label',label.textContent+' 铺装地板');
   for(const [key,name] of names)sel.add(new Option(name,key,false,key===owner(row)));
   sel.addEventListener('change',()=>{
    row.dataset.product=sel.value;
    calcMeasures();saveLastQuoteState();
   });
   label.append(sel);list.append(label);
  });
 }
 function restore(btn){
  const area=btn.closest('[data-quote-extra]')?.querySelector('[data-field="area"]')||$('area');
  if(bill(area).dataset.manual==='1')bill(area).dataset.manual='0';
  else if(area.id==='area')quoteManualInputs.area=false;
  else area.dataset.manual='0';
  calcMeasures();saveLastQuoteState();
 }
 return {attach,snapshot,price,allocation,restore,recalculate,owner,base};
})();
