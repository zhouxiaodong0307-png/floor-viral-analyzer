require('./muye-helper.cjs')([320,768,1280],async(p,assert)=>{
 const layouts=await p.evaluate(async()=>{
  sendOrderContract(fixture.id);
  const src=$('contractPreview'),api=MuyeContractLayoutV492,before=src.innerHTML;
  const original=src.querySelector('.contract-info').textContent;
  const read=root=>{
   const info=root.querySelector('.v495-formal-info');
   const c=[...info.children],pos=x=>x.getBoundingClientRect();
   const [a,b]=[c[1],c[3]],parties=[0,2,4,5].map(i=>pos(c[i]));
   return [original===info.textContent,pos(a).left===pos(b).left,pos(a.lastElementChild).left===pos(b.lastElementChild).left,
    Math.abs(pos(a).right-pos(info).right)<2,parties.every((r,i)=>!i||(r.top>=parties[i-1].bottom&&r.left===parties[0].left)),
    info.scrollWidth<=info.clientWidth+1];
  };
  const online=api.onlineView(src);document.body.append(online);
  const print=api.preparePrint(src);print.style.cssText='display:block!important';
  const frame=document.createElement('iframe');document.body.append(frame);
  const ready=new Promise(resolve=>frame.onload=resolve);frame.srcdoc=api.standalone(src);await ready;
  if(src.innerHTML!==before)throw Error('source changed');
  return [read(online),read(print),read(frame.contentDocument)];
 });
 console.log(layouts);assert.ok(layouts.flat().every(Boolean));
});
