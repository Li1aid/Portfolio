/* The horizontal and vertical timelines share a single live exhibit. */
const Miniatures=(()=>{
  'use strict';
  if(document.documentElement.classList.contains('motion-site'))return;
  const mq=matchMedia('(max-width:700px)'),{keys,canvas,reduced}=Gallery;
  const clipList=[...document.querySelectorAll('#tl-world .clip')];
  const deck=document.getElementById('tl-stage'),ruler=document.getElementById('ruler');
  const rail=document.querySelector('.mv-ph'),controls=[...document.querySelectorAll('#tl-mini button')];
  const poster=new Image();
  poster.id='model-preview';poster.alt='';poster.hidden=true;poster.draggable=false;
  const monitor=window!==parent&&new URLSearchParams(location.search).get('view')==='timeline';
  const expand=Viewer.expand,explore=document.getElementById('explore');
  explore.addEventListener('click',()=>ctl()?.go(1));
  const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>clamp(n)**2*(3-2*clamp(n));
  const controllers=[],ctl=()=>controllers[+mq.matches];
  let at=0,layer,loadTimer,first=true,layout=mq.matches,writing;
  let destination=null,seekFrame;
  function index(){
    const id=location.hash.slice(1);
    return Math.max(0,keys.indexOf(({'this-site':'portfolio','gyn-dashboard':'gyn'})[id]||id));
  }
  function focused(){return destination??Math.round(at)}
  function selected(){
    const key=layer?.key || keys[focused()];
    const clip=clipList[keys.indexOf(key)-1];
    if(clip)return {key,href:clip.getAttribute('href'),title:clip.firstElementChild.textContent,alt:clip.querySelector('img').alt};
  }
  function mark(){
    const i=focused();
    for(const [n,b] of controls.entries()){
      const v=n===i?'step':'false';
      b.setAttribute('aria-current',v);
      document.querySelector('.mv-mini')?.children[n]?.setAttribute('aria-current',v);
    }
  }
  function position(mobile,idx){
    if(first||destination!==null||mobile!==layout||layout!==mq.matches||Viewer.open)return;
    const prev=focused();
    at=idx;
    const hidden=at>.035;
    if(explore.hidden!==hidden)explore.hidden=hidden;
    if(prev!==focused()){
      mark();clearTimeout(writing);
      writing=setTimeout(()=>{
        if((idx===0&&!location.hash)||document.documentElement.classList.contains('timeline-monitor'))return;
        try {history.replaceState(history.state,'','#'+keys[focused()])}catch(_){}
      },180);
    }
  }
  // WebKit can deliver a new hash before the resize event that builds the
  // vertical timeline. Hold the requested stop until its controller is ready.
  function seek(to=index()){
    clearTimeout(writing);
    destination=to;
    cancelAnimationFrame(seekFrame);
    seekFrame=requestAnimationFrame(()=>{
      if(!ctl()||layout!==mq.matches)return;
      const target=destination;
      destination=null;
      ctl().seek(target);mark();
    });
  }
  function register(mobile,redraw,seekTo,go){
    controllers[+mobile]={redraw,seek:seekTo,go};
    if(mobile!==mq.matches)return;
    if(!first){if(destination!==null)seek(destination);return}
    first=false;
    const initial=index();
    if(!monitor&&initial>0)Gallery.request(keys[initial]);
    document.fonts.ready.then(()=>requestAnimationFrame(()=>{
      if(initial>0)seek();else {mark();explore.hidden=at>.035}
    }));
  }
  function refresh(){mark();ctl()?.redraw()}
  // The camera render and live model have the same bounds. A download never
  // changes the spacing, label or playhead while the visitor is scrolling.
  function amount(el,progress){
    const d=Math.abs(progress);
    if(!el.dataset.model||d>=1)return 0;
    return reduced.matches?+(d<.77):ease((1-d)/.70);
  }
  function hide(){
    if(Viewer.open||!layer)return;
    clearTimeout(loadTimer);
    expand.hidden=poster.hidden=true;
    layer.image.style.opacity='';
    layer.el.firstElementChild.style.translate='';
    layer.el.classList.remove('lifted');
    delete deck.dataset.lane;rail.style.removeProperty('--line');ruler.style.maskImage='';
    layer=null;
    Gallery.reset();
  }
  function prepare(clip){
    clearTimeout(loadTimer);
    loadTimer=0;
    if(!Gallery.playing()||Viewer.open||document.hidden||Gallery.availability(clip.key)!=='idle')return;
    // A fast scrub can cross seven clips. Build only the one we settle on.
    loadTimer=setTimeout(()=>{
      loadTimer=0;
      if(clip===layer&&Gallery.playing()&&!Viewer.open&&!document.hidden)Gallery.request(clip.key);
    },115);
  }
  function show(parent,item,cx,cy,width,top){
    if(Viewer.open)return;
    const {el,open,progress,lane}=item;
    if(open<.001)return hide();
    const mobile=mq.matches,key=el.dataset.model,upper=lane===1;
    if(!layer||layer.el!==el||layer.parent!==parent){
      hide();
      layer={el,key,parent,image:el.querySelector('.shot,i'),p:progress,live:false};
      parent.append(poster,canvas,expand);
      poster.src=el.querySelector('img').src;
      layer.image.style.opacity='0';
      prepare(layer);
    }else if(!layer.live&&(!loadTimer||Math.abs(layer.p-progress)>(monitor?.004:.035)))prepare(layer);
    layer.p=progress;
    const ready=Gallery.availability(key)==='ready';
    if(ready&&!layer.live)Gallery.bind(key,el,'home');
    layer.live=ready;
    poster.hidden=ready;
    const lift=ease((open-.04)/.94);
    const z=mobile?1:width/(item.w-8*open);
    const w=mobile?width*(.862+.138*lift):Math.min(width,341*z)*(1-lift)+width*lift;
    const h=w/1.55;
    const fade=(1-ease(open/.62)).toFixed(3);
    if(mobile){
      rail.style.setProperty('--line',fade);
    }else{
      deck.dataset.lane=String(lane);
      const px=n=>Math.round(n)+'px';
      const mask=(pos,size)=>'linear-gradient(90deg,#000 '+px(pos-size*.698)+',rgba(0,0,0,'+fade+') '+px(pos-size*.394)+',rgba(0,0,0,'+fade+') '+px(pos+size*.394)+',#000 '+px(pos+size*.698)+')';
      deck.style.setProperty('--track-fade',mask(cx,w));
      deck.style.setProperty('--soft',fade);
      if(upper){
        ruler.style.maskImage=mask(item.x+item.w/2-1260,w/z);
        el.firstElementChild.style.translate='0 '+(-169*lift)+'px';
      }
    }
    el.classList.toggle('lifted',ready&&open>.52);
    const view=ready?canvas:poster;
    view.style.width=w+'px';view.style.height=h+'px';
    view.style.transform='translate3d('+(cx-w/2)+'px,'+(cy-h/2)+'px,0)';
    expand.hidden=monitor||open<.83||!ready;
    if(!expand.hidden){
      // Coordinates come from the timeline, avoiding a layout read after writes.
      const edge=mobile?innerWidth-48:cx+w*.45;
      const label=top-z*(8+(upper?169*lift:0))-7;
      expand.style.transform='translate3d('+Math.round(edge-28)+'px,'+Math.round(label-22)+'px,0)';
    }
    if(ready){
      const res=mobile?innerWidth:Math.min(innerHeight*.72,innerWidth*.61);
      Gallery.display(res,progress*lift,open,monitor?760:1590);
    }
  }
  Viewer.init({selected,update:refresh,restore(){hide();refresh()}});
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&layer&&!layer.live)prepare(layer);
  });
  addEventListener('online',()=>{
    if(!monitor&&layer&&Gallery.availability(layer.key)==='error')Gallery.request(layer.key,true);
  });
  controls.forEach((b,i)=>b.title=b.getAttribute('aria-label'));
  mq.addEventListener('change',()=>{
    layout=mq.matches;
    seek(focused());
  });
  addEventListener('hashchange',()=>{Viewer.exit();seek()});
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||Viewer.open||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.target.closest('#chat,input,textarea,[contenteditable]'))return;
    const i=focused();
    const next={Home:0,End:keys.length-1,ArrowRight:i+1,ArrowLeft:i-1,
      ArrowDown:i+1,ArrowUp:i-1,PageDown:i+1,PageUp:i-1}[e.key];
    if(next!==undefined){
      e.preventDefault();ctl()?.go(Math.max(0,Math.min(keys.length-1,next)));
    }
  });
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  return {amount,show,hide,register,position,focused,get mobile(){return mq.matches}};
})();
