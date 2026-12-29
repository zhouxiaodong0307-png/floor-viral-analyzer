/* Project checklist. Keep the original quotation inputs mounted for calculation and drafts. */
(function(){
 function init(){
  const id=name=>document.getElementById(name);
  const quote=id('quote'),panel=id('quoteAccessories');
  const shell=quote?.querySelector('.quote-entry-shell');
  const title=shell?.querySelector('.quote-entry-shell-toggle');
  const actions=shell?.querySelector('.quote-entry-head-actions');
  if(!panel||!actions||!title||shell.dataset.v476Ready)return;
  const status=document.createElement('span');
  status.className='v476-step-status';
  title.append(status);
  const button=(text,fn)=>{
   const b=document.createElement('button');
   b.type='button';b.textContent=text;b.addEventListener('click',fn);return b;
  };
  const positive=value=>Math.max(0,Number(value)||0);
  const groups=[['skirt','踢脚线'],['batten','龙骨'],['material','防潮膜'],['freight','运输费'],['remove','拆除费'],['quoteOtherFee','其他费用']];
  const fields=id('qaFields'),options=id('qaOptions'),add=id('qaAdd');
  let picking=false,more=false;
  const floorAdd=actions.querySelector('.inline-add-floor');
  const toggle=button('＋ 辅材',()=>{
   panel.hidden=!panel.hidden;
   picking=more=false;
   refresh();
  });
  toggle.id='qaToggle';
  toggle.setAttribute('aria-controls',panel.id);
  actions.append(toggle);
  const moreBtn=button('更多 ⌄',()=>{more=!more;refresh()});
  const items=groups.map(([key,name])=>{
   const qty=id(key),price=id(key+'Price');
   const row=document.createElement('div');
   row.className=price?'qa-pair':'qa-single';
   fields.append(row);
   function mount(input,label){
    const cell=input.parentElement,caption=cell.querySelector('label');
    caption.textContent=label;caption.htmlFor=input.id;
    input.inputMode='decimal';
    row.append(cell);
   }
   mount(qty,price?name+'用量（米）':name+'（元）');
   if(price)mount(price,'单价（元/米）');
   const item={qty,price,row,editing:false};
   const del=button('',()=>{
    qty.value='0';
    if(price)price.value=price.defaultValue;
    picking=more=false;
    qty.dispatchEvent(new Event('input',{bubbles:true}));
    // The bubbling input listener marks the row as being edited during recalculation.
    item.editing=false;
    refresh();
   });
   del.className='qa-remove';del.setAttribute('aria-label','移除'+name);
   del.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5.5 6l1 14h11l1-14M10 10v6m4-6v6"/></svg>';
   row.lastElementChild.append(del);
   item.choice=button('＋ '+name,()=>{
    item.editing=true;picking=more=false;
    if(!positive(qty.value))qty.value='';
    refresh();
   });
   options.append(item.choice);
   return item;
  });
  options.insertBefore(moreBtn,items[3].choice);
  add.onclick=()=>{picking=!picking;more=false;refresh()};
  panel.addEventListener('reset',()=>{
   panel.hidden=true;picking=more=false;
   items.forEach(it=>it.editing=false);
   schedule();
  });
  panel.addEventListener('input',e=>{
   const it=items.find(it=>it.qty===e.target||it.price===e.target);
   if(it)it.editing=true;
   if(!e.target.oninput)calc();
   refresh();
  });
  function refresh(){
   const chosen=collectQuoteProducts().filter(x=>x.species||x.spec||positive(x.price));
   const area=chosen.reduce((a,x)=>a+x.billArea,0);
   let count=0,visible=0,total=0;
   items.forEach(it=>{
    const value=positive(it.qty.value);
    if(value)count++;
    total+=value*(it.price?positive(it.price.value):1);
    it.row.hidden=!it.editing&&!value;
    if(!it.row.hidden)visible++;
   });
   const parts=[];
   if(chosen.length)parts.push('地板 '+chosen.length+' 款'+(area?' · '+Number(area.toFixed(2))+'㎡':''));
   if(count)parts.push('辅材 '+count+' 项');
   status.textContent=parts.join(' · ');status.hidden=!parts.length;
   title.setAttribute('aria-label','②项目清单'+(parts.length?'，'+status.textContent:''));
   // The floor action remains available for adding further products.
   floorAdd.dataset.active=String(!!id('quoteExtraProducts').querySelector('[data-quote-extra]'));
   toggle.setAttribute('aria-expanded',String(!panel.hidden));
   toggle.textContent=!panel.hidden?'收起辅材':count?'辅材 '+count:'＋ 辅材';
   id('qaSubtotal').textContent=visible?money(total):'';
   add.hidden=!visible||visible===items.length;
   add.textContent=picking?'取消':'＋ 添加';
   options.hidden=visible===items.length||!!visible&&!picking;
   const overflow=items.slice(3).some(it=>it.row.hidden)&&items.slice(0,3).some(it=>it.row.hidden);
   moreBtn.hidden=!overflow;
   moreBtn.textContent=more?'收起 ⌃':'更多 ⌄';
   items.forEach((it,i)=>it.choice.hidden=!it.row.hidden||(i>2&&overflow&&!more));
  }
  let queued=false;
  function schedule(){
   if(queued)return;
   queued=true;requestAnimationFrame(()=>{queued=false;refresh()});
  }
  for(const type of ['input','change','click'])quote.addEventListener(type,schedule,true);
  const observer=new MutationObserver(schedule);
  for(const key of ['quoteExtraProducts','quoteTotal','floorTotal','measureBill','quoteExtraSummary']){
   const n=id(key);if(n)observer.observe(n,{childList:true,subtree:true});
  }
  window.addEventListener('pageshow',schedule);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
  refresh();shell.dataset.v476Ready='1';
 }
 if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',init,{once:true});
 else init();
})();
