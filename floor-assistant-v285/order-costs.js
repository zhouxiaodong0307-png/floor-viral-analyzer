// The editor owns this draft. Saving is the only operation that writes order data.
const costEditor=(()=>{
 const host=$('linkedCosts'),fold=$('editCostDetails'),pref='muye.cost.open';
 // A narrow desktop window still starts expanded. Only touch layouts store the fold preference.
 const desktop=matchMedia('(pointer: fine)');
 let lines=[],active=false,initial='',originalStatus='',statusChanged=false;
 const present=v=>v!=null&&v!=='';
 const round=v=>Number(v.toFixed(2));
 const service=name=>/龙骨|铺设夹板/.test(name)?'batten':/保护膜/.test(name)?'material':editServiceTypeForName(name)||'other';
 const amount=x=>present(x.cost)?Number(x.cost):0;
 function sales(){
  return [...collectProductsFrom('editProductRows').map(x=>({id:x.lineId,category:'floor',name:x.species||'地板',spec:x.spec,qty:x.billArea,unit:'㎡',sale:x.subtotal})),
    ...collectSalesItemsFrom('editSalesRows').map(x=>({id:x.lineId,category:service(x.name),name:x.name||'配套项目',spec:x.spec||'',qty:x.qty,unit:x.unit,sale:x.subtotal,legacy:x.customCostId}))];
 }
 function reconcile(){
  const old=new Map(lines.map(x=>[x.id,x]));
  lines=sales().map(s=>{
   const x=old.get(s.id);old.delete(s.id);
   return {...x,...s,linked:true,category:present(x?.cost)?x.category:s.category,cost:x?.cost??null};
  });
  for(const x of old.values()){
   if(x.linked&&!present(x.cost)&&!present(x.rate))continue;
   if(x.linked){x.orphan=true;x.linked=false;delete x.sale}
   lines.push(x);
  }
 }
 function extra(name='',cost=null,category='other',id=newCostRowId()){
  lines.push({name,cost,category,id,linked:false,qty:1,unit:'项'});
 }
 function migrate(o,b){
  const used=new Set();
  for(const x of normalizeOrderCustomCosts(o,b)){
   const matches=lines.filter(y=>y.linked&&y.legacy&&y.legacy===x.id);
   if(matches.length===1&&!used.has(x.id)){Object.assign(matches[0],{cost:x.cost,category:'other'});used.add(x.id)}
   else extra(x.name,x.cost,'other',x.id||newCostRowId());
  }
  const diff=b.other-lines.reduce((s,x)=>s+amount(x),0);
  if(diff>.005)extra('历史未分类成本',diff);
  if(diff<-.005){
   // Conflicting legacy totals require review. Keep the authoritative breakdown.
   lines=lines.filter(x=>x.linked);
   lines.forEach(x=>x.cost=null);
   extra('历史其他成本（明细待核对）',b.other);
  }
  for(const [key,value] of Object.entries(b)){
   if(key==='other'||!value)continue;
   const rows=lines.filter(x=>x.category===key&&x.linked&&!present(x.cost));
   if(rows.length===1)rows[0].cost=value;
   else extra(o.costRowNames?.[key]||EDIT_SERVICE_TYPES[key]?.label||'地板汇总',value,key);
  }
 }
 function reference(x){
  if(!x.linked||present(x.cost))return null;
  const type=service(x.name),label=EDIT_SERVICE_TYPES[type]?.label;
  const match=bestCostMatch(x.category==='floor'?'floor':type==='skirt'?'skirt':label,x.name,x.spec)
   ||(x.category!=='floor'&&bestCostMatch(x.name,x.name,x.spec));
  if(match&&(!match.unit||match.unit===x.unit)&&present(match.value))return +match.value;
  return null;
 }
 let draftId=null;
 function discardEmpty(keep){
  const i=lines.findIndex(x=>x.id===draftId);
  if(!draftId||i<0||host.children[i]===keep)return;
  const x=lines[i];
  if(x.name.trim()||present(x.cost)||present(x.rate)||x.quantity!==undefined||host.children[i].querySelector('input:invalid'))return;
  lines.splice(i,1);host.children[i].remove();draftId=null;
  [...host.children].forEach((r,j)=>r.dataset.index=j);
  summary();
 }
 function select(row){
  discardEmpty(row);
  for(const r of host.children){
   r.classList.toggle('is-open',r===row);
   r.querySelector('[data-cost-amount]').tabIndex=r===row?0:-1;
   r.querySelector('[data-action=toggle]').setAttribute('aria-expanded',String(r===row));
  }
 }
 function render(open=-1){
  const assigned=new Set();
  host.innerHTML=lines.map((x,i)=>{
   const detail=x.linked?escHtml(x.spec||'')+'<span class="sale-qty">'+(x.spec?' · ':'')+escHtml(x.qty+x.unit)+'</span>':x.orphan?'销售已删除 · 成本保留':'';
   const disambiguate=x.orphan||lines.some(y=>y!==x&&y.name===x.name);
   const label=`<button type="button" class="cost-toggle" data-action="toggle" aria-expanded="false">
     <strong></strong>${detail?'<small class="'+(disambiguate?'keep':'')+'">'+detail+'</small>':''}
    </button>
    ${x.linked?'':'<input aria-label="支出名称" placeholder="支出名称" data-key="name" value="'+escHtml(x.name)+'">'}`;
   const ref=reference(x),id='e'+x.category[0].toUpperCase()+x.category.slice(1)+'CostTotal',first=!assigned.has(id);
   assigned.add(id);
   const field=(key,title,value,attrs='')=>`<input type="number" min="0" step="any" inputmode="decimal" data-key="${key}" aria-label="${title}" placeholder="${key==='cost'?'总成本':key==='rate'?'单价':'数量'}" value="${escHtml(value??'')}" ${attrs}>`;
   const qty=x.quantity===undefined?x.qty:x.quantity;
   // A suggested unit price must round-trip exactly. Merely switching views cannot change the draft.
   const suggestion=present(x.cost)&&qty>0?round(x.cost/qty):null;
   const rate=x.rate??(suggestion!=null&&round(suggestion*qty)===x.cost?suggestion:null);
   const mode=(unit,title)=>`<button type="button" data-action="mode" data-unit="${unit}" aria-pressed="${!!x.unitMode===unit}" aria-label="按${title}录入">${title}</button>`;
   return `<div class="cost-line${x.unitMode?' by-unit':''}" data-index="${i}">
    <div class="cost-head"><div class="cost-title">${label}</div>
    <span class="cost-sale" data-action="expand">${x.linked?money(x.sale):'—'}</span>
    ${x.linked?`<div class="cost-stats"><span>销售 <b>${money(x.sale)}</b></span></div>`:''}
    <button type="button" class="cost-result" data-action="collapse" aria-label="收起成本录入"><span></span><i aria-hidden="true"></i></button></div>
    <div class="cost-switch" role="group" aria-label="成本录入方式">${mode(false,'总价')}${mode(true,'单价')}</div>
    <button type="button" class="cost-amount-toggle" data-action="expand"><span class="cost-value"></span></button>
    <label class="cost-entry">${field('cost','实际总成本',x.cost,'data-cost-amount '+(first?'id="'+id+'"':''))}</label>
    ${x.unitMode?`<div class="cost-rate">
     <label class="unit-price">${field('rate','单位成本',rate)}</label>
     <span aria-hidden="true">×</span>
     <label class="unit-qty">${field('quantity','实际数量',qty)}<span>${escHtml(x.unit)}</span></label>
    </div>`:''}
    <button type="button" data-action="expand" class="cost-arrow" aria-label="展开成本录入"></button>
    <button type="button" data-action="remove">${x.linked?'清空':'删除'}</button>
    ${ref!=null?'<button type="button" data-action="ref" data-value="'+ref+'">用成本库 '+money(ref)+'/'+escHtml(x.unit)+'</button>':''}
   </div>`;
  }).join('');
  select(host.children[open]);
  summary();
 }
 function signature(){return JSON.stringify(lines.map(({unitMode,...x})=>x))}
 function state(){
  const b=cloneCostBreakdown({});
  for(const x of lines)b[x.category]+=amount(x);
  const count=lines.filter(x=>present(x.cost)).length,total=lines.length;
  const unchanged=initial===signature()&&!statusChanged;
  let status=$('eCostStatus').value;
  if(unchanged)status=originalStatus;
  else if(count<total&&(!statusChanged||status==='complete'))status=count?'partial':'missing';
  else if(count&&!statusChanged)status='complete';
  return {b,count,total,status,unchanged};
 }
 // The numeric keypad and legacy callers may set .value before asking for a refresh.
 function refresh(){
  if(!active)return;
  for(const el of host.querySelectorAll('[data-cost-amount]')){
   const line=lines[el.closest('.cost-line').dataset.index];
   if(line&&el.value!==String(line.cost??''))el.dispatchEvent(new Event('input',{bubbles:true}));
  }
  summary();
 }
 function summary(){
  if(!active)return;
  const {b,count,total,status}=state(),cost=costTotal(b),sale=+$('eSales').value;
  const confirmed=count===total&&status==='complete';
  if($('eCostStatus').value!==status){$('eCostStatus').value=status;syncUiSelectButton($('eCostStatus'))}
  $('costProgress').textContent='已填 '+count+'/'+total+(confirmed?'':' · 待确认');
  syncUiSelectButton($('eCostStatus'));
  $('eServiceChargeSummary').textContent=money(sale);
  $('eServiceCostSummary').textContent=money(cost);
  $('eServiceProfitSummary').textContent=money(sale-cost);
  $('eServiceProfitSummary').parentElement.dataset.profitBand=orderProfitBandV510(sale,sale-cost,confirmed);
  $('eServiceProfitLabel').textContent=confirmed?'毛利':'暂估毛利';
  $('eMarginLabel').textContent=confirmed?'毛利率':'暂估毛利率';
  $('eMarginSummary').textContent=sale>0?((sale-cost)*100/sale).toFixed(2)+'%':'—';
  [...host.children].forEach((r,i)=>{
   const x=lines[i],name=x.name||'未命名支出',value=r.querySelector('.cost-value');
   r.querySelector('strong').textContent=name;
   r.querySelector('.cost-arrow').setAttribute('aria-label','展开'+name+'成本');
   r.querySelector('[data-cost-amount]').setAttribute('aria-label',name+'实际总成本');
   value.textContent=present(x.cost)?money(x.cost).replace(/^¥/,'')+'元':'未填';
   value.parentElement.setAttribute('aria-label','展开'+name+'成本，'+value.textContent);
   value.classList.toggle('empty',!present(x.cost));
   r.classList.toggle('wide-amount',value.textContent.length>11);
   r.querySelector('.cost-result span').textContent=x.unitMode?value.textContent:'';
   r.classList.toggle('has-cost',present(x.cost));
   r.querySelector('[data-action=remove]').disabled=x.linked&&!present(x.cost)&&!present(x.rate)&&(!x.unitMode||x.quantity===undefined||x.quantity===x.qty);
   const qty=r.querySelector('[data-key=quantity]')?.value;
   r.classList.toggle('same-qty',!!qty&&qty.length<5&&Number(qty)===Number(x.qty));
   r.querySelectorAll('.cost-rate input').forEach(el=>el.parentNode.classList.toggle('long-number',el.value.length>=5));
  });
 }
 function calculate(x){
  x.cost=present(x.rate)&&present(x.quantity)?round(+x.rate * +x.quantity):null;
 }
 host.addEventListener('input',e=>{
  const el=e.target,k=el.dataset.key,r=el.closest('.cost-line');if(!k||!r)return;
  const x=lines[r.dataset.index];x[k]=k==='name'?el.value:el.value===''?null:+el.value;
  if(k==='cost'){
   delete x.rate;delete x.quantity;
   const qty=r.querySelector('[data-key=quantity]')?.value;
   r.classList.toggle('same-qty',!!qty&&qty.length<5&&Number(qty)===Number(x.qty));
   r.querySelectorAll('.cost-rate input').forEach(input=>input.value='');
  }else if(k!=='name'){
   const other=k==='rate'?'quantity':'rate',raw=r.querySelector('[data-key='+other+']').value;
   x[other]=raw===''?null:+raw;
   calculate(x);r.querySelector('[data-cost-amount]').value=x.cost??'';
  }
  if(present(x.cost))r.querySelector('[data-action=ref]')?.remove();
  summary();
 });
 // The iPad keypad may edit a readonly field without firing a native focus event.
 function prepareInput(el){
  const row=el.closest('.cost-line');
  if(el.classList.contains('oe-inline'))return el;
  if(!row.classList.contains('is-open'))orderEditor.switchRow(row,()=>select(row));
  return row.classList.contains('by-unit')&&el.hasAttribute('data-cost-amount')?row.querySelector('[data-key=rate]'):el;
 }
 host.addEventListener('focusin',e=>{
  if(!e.target.matches('input'))return;
  const input=prepareInput(e.target);
  if(input!==e.target)input.focus({preventScroll:true});
 });
 host.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]'),a=el?.dataset.action;if(!a)return;
  if(a==='toggle'&&e.target.matches('strong')){
   const row=el.closest('.cost-line'),name=row.querySelector('[data-key=name]');
   if(name&&!row.classList.contains('is-open')){
    orderEditor.inlineEdit(row,name,e.target);
    return;
   }
  }
  if(a==='toggle'||a==='expand'||a==='collapse'){
   const row=el.closest('.cost-line');
   orderEditor.switchRow(row,()=>select(row.classList.contains('is-open')?null:row));
   return;
  }
  const i=+el.closest('.cost-line').dataset.index,x=lines[i];
  if(a==='remove'){
   if(present(x.cost)&&!confirm('移除此项实际成本？客户收费保持不变。'))return;
   if(x.linked)Object.assign(x,{cost:null,rate:null,quantity:x.qty,unitMode:false});else lines.splice(i,1);
  }else if(a==='mode'){
   const unit=el.dataset.unit==='true';
   if(unit===!!x.unitMode)return;
   x.unitMode=unit;
  }
  else if(a==='ref'){x.rate=+el.dataset.value;x.quantity=x.qty;calculate(x);x.unitMode=true}
  render(a==='remove'&&!x.linked?-1:i);
  if(a==='mode'&&!matchMedia('(pointer:coarse)').matches){
   const input=host.children[i].querySelector(x.unitMode?'[data-key=rate]':'[data-cost-amount]');
   input.focus({preventScroll:true});input.select();
  }
  if(a==='mode'||a==='ref')orderEditor.keepVisible(host.children[i]);
 });
 function nextMissing(){
  const start=Number(host.querySelector('.is-open')?.dataset.index??-1);
  for(let n=1;n<=lines.length;n++){
   const i=(start+n)%lines.length;
   if(present(lines[i].cost))continue;
   const row=host.children[i];
   orderEditor.switchRow(row,()=>select(row));
   const field=row.querySelector(lines[i].unitMode?'[data-key=rate]':'[data-cost-amount]');
   if(!matchMedia('(pointer:coarse)').matches)field.focus({preventScroll:true});
   else row.querySelector('.cost-result').focus({preventScroll:true});
   return;
  }
 }
 fold.addEventListener('toggle',()=>{if(!fold.open)select(null);if(active&&!desktop.matches)localStorage.setItem(pref,fold.open?'1':'0')});
 $('eCostStatus').addEventListener('change',()=>{statusChanged=true;summary()});
 return {
  prepareInput,nextMissing,hasMissing:()=>lines.some(x=>!present(x.cost)),reset(){active=false;draftId=null},
  start(o,b){
   lines=Array.isArray(o.costLines)?structuredClone(o.costLines):[];
   reconcile();if(!o.costLines)migrate(o,b);
   initial=signature();originalStatus=orderCostStatus(o);statusChanged=false;
   active=true;fold.open=desktop.matches||localStorage.getItem(pref)==='1';render();
  },
  sync(){
   if(!active)return;
   const current=lines[host.querySelector('.is-open')?.dataset.index];
   const linked=current?.linked;
   reconcile();
   // A removed sale becomes an independent expense. Show its retention notice.
   render(current?lines.findIndex(x=>x.id===current.id&&x.linked===linked):-1);
  },summary:refresh,
  add(){
   const empty=lines.findIndex(x=>!x.linked&&!x.name.trim()&&!present(x.cost)&&!present(x.rate));
   const anchor=host.getBoundingClientRect().bottom;
   if(empty<0){extra();draftId=lines.at(-1).id;render(lines.length-1)}
   else select(host.children[empty]);
   const row=empty<0?host.lastElementChild:host.children[empty];
   if(empty<0){
    const delta=row.getBoundingClientRect().top-anchor;
    if(delta< -12)host.closest('.order-edit-scroll').scrollTop+=delta;
   }
   orderEditor.keepVisible(row);
   if(!matchMedia('(pointer:coarse)').matches)row.querySelector('[data-key=name]').focus({preventScroll:true});
  },
  read(o){
   refresh();discardEmpty();
   if([...host.querySelectorAll('input')].some(el=>!el.validity.valid)||lines.some(x=>!x.name.trim()||['cost','rate','quantity'].some(k=>present(x[k])&&(!Number.isFinite(+x[k])||+x[k]<0)))){
    fold.open=true;
    const invalid=host.querySelector('input:invalid')||host.children[lines.findIndex(x=>!x.name.trim())]?.querySelector('[data-key=name]');
    if(invalid)select(invalid.closest('.cost-line'));
    invalid?.focus();
    alert('请检查支出名称、成本和数量，金额与数量不能为负。');return null;
   }
   const result=state();
   if(result.unchanged)result.b=getCostBreakdown(o);
   if(isCompleted(o)&&!result.unchanged&&!confirm('此订单已完成，确定更新成本快照及利润？'))return null;
   return {...result,lines,extras:lines.filter(x=>x.category==='other').map(x=>({id:x.legacy||x.id,name:x.name,cost:x.cost}))};
  }
 };
})();
