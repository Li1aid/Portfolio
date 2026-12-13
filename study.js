(()=>{
  'use strict';
  const hero=document.querySelector('.cs-hero'),key=hero.dataset.study;
  const exhibit=hero.querySelector('.exhibit'),area=document.getElementById('study-view');
  const img=area.querySelector('img'),title=hero.querySelector('h1').textContent;
  const nav=document.getElementById('study-actions');
  let action=Studio.action,visible=true;
  // Keep the same canvas and orbit as the controls enter the viewport. The
  // desktop zoom only scales the element, never reallocating WebGL on scroll.
  const room=hero.closest('.workroom');
  if(room){
    const wide=matchMedia('(min-width:1140px)');
    let frame=0,previous=-1;
    const fit=()=>{
      frame=0;
      const value=wide.matches?Math.min(1,Math.max(0,1-scrollY/Math.min(288,innerWidth*.17))):0;
      if(previous===value)return;
      previous=value;
      exhibit.style.setProperty('--grow',value*value*(3-2*value));
    };
    const queue=()=>{if(!frame)frame=requestAnimationFrame(fit)};
    addEventListener('scroll',queue,{passive:true});
    addEventListener('resize',queue);
    fit();
  }
  const select=id=>{
    action=Studio.action=id;
    document.dispatchEvent(new CustomEvent("studio:view",{detail:id}));
    for(const btn of nav.children)btn.setAttribute('aria-pressed',String(id===btn.dataset.action));
  };
  function update(){
    if(Viewer.open)return;
    const state=Gallery.availability(key),ready=state==='ready';
    Viewer.expand.hidden=!ready;
    exhibit.dataset.cover=ready?'model':'preview';
    exhibit.toggleAttribute('data-loading',state==='pending'||state==='idle');
    area.tabIndex=ready?0:-1;
    area.setAttribute('aria-label',ready?title+' model. Drag or use left and right arrows to rotate.':title+' miniature');
    area.classList.toggle('preview',!ready);img.hidden=ready;nav.hidden=!ready;
    if(!ready){Gallery.reset();return}
    if(!action)action=Studio.action=Gallery.model(key).actions[0][0];
    if(!nav.children.length)Gallery.controls(nav,key,select,action);
    const w=Math.min(area.clientWidth*1.06,area.clientHeight*1.55,document.documentElement.clientWidth-2);
    Viewer.place(area,w);Gallery.bind(key,area,action);Gallery.display(w);
  }
  Viewer.init({selected:()=>({key,title,action}),update,
    inspectAction:key==='vivid'?select:null,
    restore:id=>{select(id);Gallery.setVisible(visible);update()}});
  area.tabIndex=0;area.setAttribute('role','group');
  area.addEventListener('keydown',e=>{
    if(!img.hidden)return;
    if(!e.altKey&&!e.metaKey&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
      e.preventDefault();Gallery.orbit(e.key==='ArrowRight'?1:-1);
    }
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;if(!Viewer.open)Gallery.setVisible(visible);
  }).observe(exhibit);
  new ResizeObserver(update).observe(area);
  Studio.refresh=id=>{
    if(Viewer.open){if(key==='vivid'||!id)Viewer.refresh(id);return}
    if(id&&id!==action){
      action=id;
      for(const btn of nav.children)btn.setAttribute('aria-pressed',String(id===btn.dataset.action));
      if(Gallery.availability(key)==='ready')Gallery.setAction(id);
    }else if(visible)Gallery.invalidate();
  };
  // The same rendering stays in place until the first interactive frame.
  Gallery.request(key);update();
  addEventListener('online',()=>{if(Gallery.availability(key)==='error')Gallery.request(key,true)});
})();
