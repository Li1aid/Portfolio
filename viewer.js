/* Both the timeline and the case studies borrow the same renderer in full screen. */
const Viewer=(()=>{
  'use strict';
  const byId=id=>document.getElementById(id);
  const dialog=byId('model-inspector'),area=byId('inspect-view'),image=area.querySelector('img');
  const expand=byId('expand-model'),close=dialog.querySelector('header button'),link=byId('project-link');
  const nav=byId('model-actions'),canvas=Gallery.canvas;
  const lens=document.createElement('button');
  lens.type='button';lens.id='model-lens';lens.className='size-control';
  lens.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6"/><path class="plus" d="M10 7v6"/></svg>';
  close.before(lens);
  let zoomed=false,panX=0,panY=0,handle=null;
  function pan(x,y){
    const limitX=Math.max(0,(canvas.offsetWidth*.97-area.clientWidth)/2);
    const limitY=Math.max(0,(canvas.offsetHeight*.97-area.clientHeight)/2);
    panX=Math.min(limitX,Math.max(-limitX,x));panY=Math.min(limitY,Math.max(-limitY,y));
    canvas.style.translate=panX+'px '+panY+'px';
  }
  function zoom(on,refresh=true){
    zoomed=on;handle=null;panX=panY=0;
    lens.setAttribute('aria-pressed',String(on));
    lens.title=on?'Fit model (0)':'Zoom in (+)';
    lens.setAttribute('aria-label',on?'Fit model':'Zoom in');
    area.classList.toggle('zoomed',on);
    area.title=on?'Drag to move · Double-click to fit':'Drag to rotate · Double-click to zoom';
    if(refresh)draw();
  }
  lens.addEventListener('click',()=>zoom(!zoomed));
  area.addEventListener('dblclick',e=>{
    if(lens.hidden)return;
    const b=area.getBoundingClientRect();
    zoom(!zoomed);
    if(zoomed)pan(b.width/2+b.left-e.clientX,b.height/2+b.top-e.clientY);
  });
  area.addEventListener('pointerdown',e=>{
    if(!zoomed||!e.isPrimary||e.button!==0)return;
    handle={id:e.pointerId,x:e.clientX-panX,y:e.clientY-panY};
    area.setPointerCapture(e.pointerId);
  });
  area.addEventListener('pointermove',e=>{
    if(handle?.id===e.pointerId)pan(e.clientX-handle.x,e.clientY-handle.y);
  });
  area.addEventListener('lostpointercapture',()=>handle=null);
  let key,action,client;
  function place(target,w){
    if(canvas.parentNode!==target)target.append(canvas);
    canvas.style.cssText='width:'+w+'px;height:'+w/1.55+'px;transform:translate(-50%,-50%);';
  }
  function draw(){
    if(!dialog.open)return;
    const ready=Gallery.availability(key)==='ready';
    image.hidden=ready;nav.hidden=!ready;lens.hidden=!ready;
    area.classList.toggle('preview',!ready);
    if(!ready){
      const src=MiniKit.asset('Assets/mini/'+key+'.webp');
      if(image.src!==src)image.src=src;
      zoom(false,false);area.title='';Gallery.reset();return;
    }
    if(!action)action=Gallery.model(key).actions[0][0];
    if(!nav.children.length)Gallery.controls(nav,key,id=>{
      action=id;if(zoomed)zoom(false);client.inspectAction?.(id);
    },action);
    const w=Math.max(80,Math.min(area.clientWidth*1.03,area.clientHeight*1.55,1660));
    const size=zoomed?2*w:w;
    place(area,size);pan(panX,panY);Gallery.bind(key,area,action);Gallery.display(size,0,1,2900);
    area.title=zoomed?'Drag to move · Double-click to fit':'Drag to rotate · Double-click to zoom';
  }
  function refresh(id){
    if(!dialog.open)return;
    if(id&&id!==action){
      action=id;
      for(const btn of nav.children)btn.setAttribute('aria-pressed',String(btn.dataset.action===id));
      Gallery.setAction(id);
    }else Gallery.invalidate();
  }
  function open(){
    const obj=client.selected();
    if(!obj||dialog.open)return;
    key=obj.key;
    const model=Gallery.model(key);action=obj.action||model?.actions[0][0];
    byId('model-title').textContent=obj.title;
    link.hidden=!obj.href;
    if(obj.href)link.setAttribute('href',obj.href);
    else link.removeAttribute('href');
    image.alt=obj.alt||obj.title;
    nav.replaceChildren();
    document.documentElement.classList.add('inspecting');
    zoom(false,false);dialog.showModal();close.focus({preventScroll:true});Gallery.setVisible(true);draw();
  }
  function end(){
    if(!key)return;
    document.documentElement.classList.remove('inspecting');
    zoom(false,false);canvas.style.translate='';Gallery.reset();
    key=null;client.restore(action);
  }
  function exit(){if(dialog.open){dialog.close();end()}}
  close.addEventListener('click',exit);dialog.addEventListener('close',()=>{if(!dialog.open)end()});
  expand.addEventListener('click',open);
  addEventListener('keydown',e=>{
    if(!dialog.open||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||!dialog.contains(e.target)||e.target.matches('input,select,textarea'))return;
    if(!lens.hidden && ['=','+','0','-'].includes(e.key)){e.preventDefault();zoom(e.key==='='||e.key==='+');return}
    if(zoomed&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();pan(panX+(e.key==='ArrowLeft'?52:e.key==='ArrowRight'?-52:0),panY+(e.key==='ArrowUp'?52:e.key==='ArrowDown'?-52:0));return;
    }
    if(!lens.hidden&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();Gallery.orbit(e.key==='ArrowRight'?1:-1)}
  });
  new ResizeObserver(draw).observe(area);
  function init(api){
    client=api;
    Gallery.change(()=>dialog.open?draw():client.update());
  }
  return {init,place,expand,exit,refresh,inspect:open,get open(){return dialog.open}};
})();
