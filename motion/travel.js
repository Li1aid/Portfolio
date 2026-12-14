/* Shared motion across independent pages. Browser history, deep links and
   modified clicks keep their normal behaviour. */
(()=>{
  'use strict';
  const html=document.documentElement;
  // A phone in landscape stays on the touch route, including browser Back.
  const handheld=matchMedia('(max-width:700px), (pointer:coarse)');
  html.classList.toggle('phone-site',handheld.matches);
  handheld.addEventListener('change',e=>{
    if(!matchMedia('(pointer:coarse)').matches&&document.querySelector('#kinetic,.case.has-story'))location.reload();
    else html.classList.toggle('phone-site',e.matches);
  });
  if(handheld.matches)return;
  const host=window.frameElement?.matches('iframe[data-project]')?window.frameElement:null;
  const destination=host?parent.location:location;
  const colours={lightwell:'#261f19',vivid:'#06081e',whisper:'#fad8a7',anno:'#dfe6e9',
    colab:'#ff6437',gyn:'#2440da',chunks:'#ffffff',portfolio:'#173bc7',paper:'#efede7'};
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const token='ay:cut',ease='cubic-bezier(.68,.015,.18,1)';
  let current=null,original=null,failsafe;
  function reset(){
    clearTimeout(failsafe);
    current?.remove();current=null;
    if(original){original.style.visibility='';original=null}
    html.classList.remove('in-transit');
  }
  addEventListener('pageshow',()=>{if(!current?.querySelector('iframe[data-project]'))reset()});
  function layer(){
    const board=document.createElement('div');
    board.className='project-transfer';
    board.setAttribute('aria-hidden','true');
    board.style.cssText='position:fixed;inset:0;z-index:2147483600;overflow:hidden;cursor:progress;pointer-events:auto;contain:strict';
    document.body.append(board);
    html.classList.add('in-transit');
    current=board;return board;
  }
  function follow(url,data,ms){
    const board=current;
    // Let the browser start the destination request during the outgoing shot.
    if(data.key!=='paper'&&!navigator.connection?.saveData&&new URL(url).origin===location.origin){
      const hint=document.createElement('link');
      hint.rel='prefetch';hint.href=url;document.head.append(hint);
      addEventListener('pagehide',()=>hint.remove(),{once:true});
    }
    setTimeout(()=>{
      if(current!==board)return;
      try{sessionStorage.setItem(token,JSON.stringify({...data,t:Date.now()}))}catch{}
      failsafe=setTimeout(reset,5200);
      destination.assign(url);
    },ms);
  }
  function capture(node){
    const frame=node.querySelector('.f-live');
    if(frame&&node.classList.contains('f-lit')){
      try{
        const canvas=document.createElement('canvas');
        canvas.width=frame.width;canvas.height=frame.height;
        canvas.getContext('2d').drawImage(frame,0,0);
        return canvas;
      }catch{}
    }
    if(node.classList.contains('k-live')){
      try{
        const result=Gallery.snapshot(innerWidth*.65*devicePixelRatio);
        if(result)return result;
      }catch{}
    }
    const source=node.matches('img')?node:node.querySelector('img');
    if(!source)return;
    const image=new Image();
    image.src=source.currentSrc||source.src;image.alt='';
    return image;
  }
  // Each destination has its own visual centre. Retain the outgoing camera
  // angle and bring the selected object there before the live scene opens.
  const composition={
    lightwell:[.57,.51,.63],vivid:[.5,.59,.79],whisper:[.5,.55,.72],
    anno:[.51,.54,.647],colab:[.5,.51,.68],gyn:[.5,.51,.485],
    chunks:[.5,.52,.68],portfolio:[.5,.56,.661]
  };
  function register(img,point){
    const [cx,cy,w]=point;
    const width=Math.min(w*innerWidth,1.274*innerHeight);
    const rect={x:innerWidth*cx,y:innerHeight*cy,w:width,h:width/1.55};
    img.style.cssText=`position:absolute;left:${rect.x-rect.w*.5}px;top:${rect.y-rect.h*.5}px;width:${rect.w}px;height:${rect.h}px;object-fit:contain;will-change:transform;display:block`;
    return rect;
  }
  function open(a,key,node){
    if(current||!a.href)return;
    if(reduced.matches){destination.assign(a.href);return}
    const board=layer(),bg=document.createElement('div');
    bg.style.cssText='position:absolute;inset:-1px;background:'+(colours[key]||colours.paper);
    board.append(bg);
    const box=node?.getBoundingClientRect();
    const point=composition[key];
    const shot=point&&box?.width&&box.height?capture(node):null;
    if(!shot){
      bg.animate([{clipPath:key==='paper'?'inset(0% 100% 0% 0%)':'inset(0% 0% 0% 100%)'},
        {clipPath:'inset(0% 0% 0% 0%)'}],{duration:435,easing:ease,fill:'both'});
      follow(a.href,{key,type:'wash'},427);return;
    }
    const pos=register(shot,point);
    const fromX=box.left+box.width*.5,fromY=box.top+box.height*.5;
    const dx=fromX-pos.x,dy=fromY-pos.y,scale=box.width/pos.w;
    const transform=`translate3d(${dx}px,${dy}px,0) scale(${scale})`;
    original=node;
    if(shot instanceof HTMLCanvasElement||shot.complete)node.style.visibility='hidden';
    else shot.onload=()=>{if(current===board)node.style.visibility='hidden'};
    board.append(shot);
    const top=Math.max(0,fromY-box.height*.23);
    const left=Math.max(0,fromX-box.width*.228);
    const right=Math.max(0,innerWidth-fromX-box.width*.228);
    const down=Math.max(0,innerHeight-fromY-box.height*.23);
    bg.animate([
      {clipPath:`inset(${top}px ${right}px ${down}px ${left}px round 38px)`,opacity:0},
      {opacity:1,offset:.39},
      {clipPath:'inset(0px 0px 0px 0px round 0px)',opacity:1}
    ],{duration:568,fill:'both',easing:ease});
    shot.animate([{transform},{transform:'none'}],{duration:646,fill:'both',easing:'cubic-bezier(.48,.01,.13,1)'});
    let url='';
    try{
      if(shot instanceof HTMLCanvasElement)url=shot.toDataURL('image/webp',.87);
      else if(shot.complete&&shot.naturalWidth){
        const copy=document.createElement('canvas');
        copy.width=shot.naturalWidth;copy.height=shot.naturalHeight;
        copy.getContext('2d').drawImage(shot,0,0);
        url=copy.toDataURL('image/webp',.92);
      }
    }catch{}
    follow(a.href,{key,type:'model',url},611);
  }
  // Keep the actual film and the live project in one moving window. Scaling
  // a fixed viewport lets the compositor carry the shot while WebGL starts.
  function panel(a,key,node,curve,suspend){
    if(current||!a.href)return;
    const url=new URL(a.href);
    if(reduced.matches||location.protocol==='file:'||url.origin!==location.origin){
      location.assign(url);return;
    }
    const wide=node.querySelector('.f-wide'),video=wide.querySelector('video');
    const box=node.getBoundingClientRect(),W=innerWidth,H=innerHeight;
    if(!box.width||!box.height){location.assign(url);return}
    const title=document.title,keyboard=a.matches(':focus-visible');
    const scale=Math.max(box.width/W,box.height/H);
    const dx=box.left+box.width/2-W/2,dy=box.top+box.height/2-H/2;
    const board=layer(),screen=document.createElement('div'),film=document.createElement('div');
    const page=document.createElement('iframe');
    const fit='position:absolute;display:block;inset:0;width:100%;height:100%;border:0;object-fit:cover';
    screen.style.cssText=fit+';overflow:hidden;background:'+colours[key];
    film.style.cssText=fit+';overflow:hidden;pointer-events:none;background:'+colours[key];
    page.style.cssText=fit+';pointer-events:none';
    page.title=a.querySelector('h2').textContent;
    page.setAttribute('allow','autoplay; fullscreen');
    page.dataset.project=key;
    board.style.cursor='default';board.append(screen);screen.append(film);
    const poster=wide.querySelector('img').cloneNode(false);
    const media=document.createElement('div');
    media.style.cssText=fit;poster.style.cssText=fit;
    film.append(media);media.append(poster);
    const running=video.readyState>=2&&video.classList.contains('playing')&&video.duration-video.currentTime>.2;
    const moveVideo=dest=>dest.moveBefore?dest.moveBefore(video,null):dest.append(video);
    const timing={duration:680,easing:'cubic-bezier(.32,.075,.16,1)',fill:'both'};
    if(running){
      const amount=curve?AYRibbon.filmWeight(video,curve.focus):1;
      video.style.cssText=fit;
      moveVideo(media);
      if(video.paused)video.play().catch(()=>{});
      if(amount<1)video.animate([{opacity:amount},{opacity:1}],{duration:160});
    }
    // Match the shader's object-fit crop and the edge of the curved surface.
    const ratio=Math.max(box.width*9/16,box.height)/(scale*Math.max(W*9/16,H));
    media.animate([{transform:'scale('+ratio+')'},{transform:'none'}],timing);
    const stripOpacity=curve?curve.crop.mix:1-Number(wide.style.opacity);
    if(stripOpacity>0){
      const strip=node.querySelector('.f-strip').cloneNode(false);
      strip.style.cssText=fit;
      const w=curve?curve.crop.w:box.width;
      const x=curve?curve.crop.x:0;
      strip.style.width=w/scale+'px';strip.style.height=box.height/scale+'px';
      strip.style.left=(W/2+(x-box.width/2)/scale)+'px';
      strip.style.top=(H-box.height/scale)/2+'px';
      film.append(strip);
      strip.animate([{opacity:stripOpacity},{opacity:0}],{duration:285,easing:'ease-out',fill:'both'});
    }
    function outline(from){
      const top=[],bottom=[];
      for(let j=0;j<=24;j++){
        const p=j/24,x=(box.left+box.width*p)/W-.5;
        const u=from ? .5+(p-.5)*box.width/(W*scale):p;
        const h=from?box.height/(H*scale*(1+(curve?.bend||0)*x*x)):1;
        top.push(u*100+'% '+(50-50*h)+'%');
        bottom.unshift(u*100+'% '+(50+50*h)+'%');
      }
      return 'polygon('+top.concat(bottom).join(',')+')';
    }
    if(curve&&curve.gain<1)film.animate([{filter:'brightness('+curve.gain+')'},{filter:'none'}],{duration:240});
    const path=[
      {transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')',clipPath:outline(true)},
      {transform:'none',clipPath:outline(false)}
    ];
    const zoom=screen.animate(path,timing);
    const gallery=document.getElementById('kinetic');
    const shade=document.createElement('div');
    shade.style.cssText=fit+';background:'+(gallery.classList.contains('night')?'#0c0c0e':colours.paper);
    board.prepend(shade);
    shade.animate([{opacity:0},{opacity:1}],{duration:365,easing:'ease-in',fill:'both'});
    let active=true,released=false;
    function release(){
      if(released)return;
      released=true;
      video.pause();
      if(running){moveVideo(wide);video.style.cssText=''}
      film.remove();
    }
    function close(){
      if(!active)return;
      active=false;
      removeEventListener('popstate',back);
      // On a short visit, pull the real page back into its original frame.
      // A scrolled chapter or a changed viewport no longer has the same crop.
      if(released&&!reduced.matches&&curve?.focus>.95&&W===innerWidth&&H===innerHeight&&
         page.contentWindow?.scrollY<H*.1){
        board.inert=true;board.style.pointerEvents='none';
        const duration=390;
        screen.animate(path,{direction:'reverse',duration,easing:'cubic-bezier(.68,.01,.68,.93)',fill:'both'});
        board.animate([{opacity:1},{opacity:1,offset:.38},{opacity:0}],{duration,fill:'both'})
          .finished.then(()=>board.remove());
        current=null;
      }
      release();reset();document.title=title;suspend(false);
      if(keyboard)a.focus({preventScroll:true});
    }
    function back(){if(history.state?.ayPanel!==key)close()}
    function fallback(){
      if(!active)return;
      clearTimeout(failsafe);
      location.replace(url);
    }
    // Only the two participating pages share this channel. A refresh or
    // copied URL opens the independent case study directly.
    page.addEventListener('projectready',()=>{
      if(!active)return;
      clearTimeout(failsafe);
      document.title=page.contentDocument.title;
      const delay=Math.max(0,245-(zoom.currentTime||0));
      // Wipe along the direction of travel when the preview shows another
      // chapter. A full-frame dissolve would leave two titles on top of each other.
      const matched=(key==='chunks'||key==='vivid')&&!!page.contentDocument.querySelector('.mx-stage.playing');
      if(!matched){
        film.style.maskImage='linear-gradient(100deg,transparent 41%,black 59%)';
        film.style.maskSize='290% 100%';film.style.maskRepeat='no-repeat';
      }
      const blend=film.animate(matched?[{opacity:1},{opacity:0}]:
        [{maskPosition:'100% 0'},{maskPosition:'0% 0'}],
        {delay,duration:matched?174:325,easing:'cubic-bezier(.36,.05,.21,1)',fill:'both'});
      Promise.all([blend.finished,zoom.finished]).then(()=>{
        if(!active)return;
        release();zoom.cancel();board.style.cursor='';
        board.removeAttribute('aria-hidden');page.style.pointerEvents='';
        if(!document.hidden)page.focus({preventScroll:true});
      });
    },{once:true});
    page.addEventListener('projecthash',()=>{
      if(active&&page.contentWindow?.location.pathname===url.pathname){
        url.hash=page.contentWindow.location.hash;
        history.replaceState(history.state,'',url);
      }
    });
    page.addEventListener('error',fallback,{once:true});
    suspend(true,video);
    history.pushState({ayPanel:key},'',url);
    addEventListener('popstate',back);
    failsafe=setTimeout(fallback,6500);
    page.previewTime=()=>released?null:running&&!video.ended?video.currentTime:0;
    page.src=url.href;
    screen.prepend(page);
  }
  // The selected project paints below its own moving preview. Skip only the
  // one-shot entrance; leave the project's interactive clock running.
  function joinPanel(){
    html.classList.add('mx-arriving','mx-match');
    function syncHash(){host.dispatchEvent(new Event('projecthash'))}
    addEventListener('hashchange',syncHash);
    if(window.navigation)window.navigation.addEventListener('currententrychange',syncHash);
    else addEventListener('click',()=>queueMicrotask(syncHash));
    document.addEventListener('DOMContentLoaded',async()=>{
      const stage=document.querySelector('.mx-stage');
      const cover=document.querySelector('.opening picture:not(.blue) img');
      await Promise.all([document.fonts.ready,cover?.decode().catch(()=>{})]);
      function ready(){
        if(stage&&!stage.matches('.playing,.waiting,.flat')){requestAnimationFrame(ready);return}
        const image=stage?.querySelector('.mx-cover');
        if(image&&!stage.matches('.playing')&&!image.complete){requestAnimationFrame(ready);return}
        html.classList.remove('mx-arriving');
        for(const animation of stage?.getAnimations({subtree:true})||[]){
          if(animation instanceof CSSAnimation&&animation.effect.getTiming().iterations===1)animation.finish();
        }
        requestAnimationFrame(()=>{
          html.classList.remove('mx-match');
          host.dispatchEvent(new Event('projectready'));
        });
      }
      requestAnimationFrame(ready);
    },{once:true});
  }
  function receive(key){
    let data;
    try{data=JSON.parse(sessionStorage.getItem(token));sessionStorage.removeItem(token)}catch{return}
    if(!data||Date.now()-data.t>6400||data.key!==key||!colours[key]||reduced.matches)return;
    // This runs in <head> on the project pages, before any content can paint.
    // Keep the previous camera frame in place until the new scene is drawn.
    const paper=html.style.backgroundColor;
    html.style.backgroundColor=colours[key];
    html.classList.add('mx-arriving');
    const wrap=document.createElement('div'),bg=document.createElement('div');
    wrap.className='mx-join';wrap.setAttribute('aria-hidden','true');
    wrap.style.cssText='position:fixed;inset:0;z-index:2147483600;pointer-events:none;overflow:hidden;contain:strict';
    bg.style.cssText='position:absolute;inset:0;background:'+colours[key];wrap.append(bg);
    let image;
    const mini=data.type==='model'&&composition[key];
    if(mini){
      image=new Image();image.alt='';image.decoding='sync';
      image.src=/^data:image\/(jpeg|webp|png);base64,/.test(data.url)?data.url:
        '../Assets/mini/'+key+'.webp';
      register(image,mini);
      wrap.append(image);
    }
    html.append(wrap);
    let done=false,frame,deadline;
    function finish(){
      clearTimeout(deadline);cancelAnimationFrame(frame);
      html.classList.remove('mx-arriving');html.style.backgroundColor=paper;
      wrap.remove();done=true;
      removeEventListener('pagehide',finish);
    }
    function reveal(){
      if(done)return;
      done=true;clearTimeout(deadline);cancelAnimationFrame(frame);
      html.classList.remove('mx-arriving');
      if(reduced.matches||!bg.animate){finish();return}
      const duration=mini?533:345;
      const props={duration,easing:'cubic-bezier(.34,0,.22,1)',fill:'both'};
      bg.animate([{opacity:1},{opacity:0}],{...props,duration:duration*.9});
      if(image)image.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.31)'}],props);
      deadline=setTimeout(finish,duration+45);
    }
    function check(){
      if(done)return;
      const stage=document.querySelector('.mx-stage');
      if(stage&&!stage.matches('.playing,.flat,.waiting')){
        frame=requestAnimationFrame(check);return;
      }
      const cover=stage?.querySelector('.mx-cover');
      if(cover&&!stage.matches('.playing')&&!cover.complete){
        frame=requestAnimationFrame(check);return;
      }
      frame=requestAnimationFrame(reveal);
    }
    const ready=image?.decode?.().catch(()=>{});
    function playback(){
      if(done)return;
      clearTimeout(deadline);
      deadline=setTimeout(reveal,2600);
      Promise.all([ready,document.fonts.ready]).then(()=>{if(!done)frame=requestAnimationFrame(check)});
    }
    deadline=setTimeout(reveal,4800);
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',playback,{once:true});
    else playback();
    addEventListener('pagehide',finish,{once:true});
  }
  function keyFor(url){
    if(url.includes('/fly-through/'))return 'lightwell';
    const slug=url.split('/').pop().split('.')[0];
    return ({'gyn-dashboard':'gyn','this-site':'portfolio'})[slug]||slug;
  }
  window.AYRoute={open,panel,keyFor,colours,previewTime:()=>host?.previewTime?.()??null};
  if(html.classList.contains('motion-site')){
    // A Forward navigation can revisit a project after the frame was released.
    addEventListener('popstate',e=>{
      if(e.state?.ayPanel&&!current)location.reload();
    });
    receive('paper');return;
  }
  // After a reload or a browser cache eviction, this entry can be a
  // standalone document again. Back must restore the gallery document too.
  const initialPath=location.pathname;
  if(!host)addEventListener('popstate',e=>{
    if(e.state?.ayKey&&location.pathname!==initialPath){
      history.replaceState({...e.state,ayRestore:true},'');
      location.reload();
    }
  });
  const item=keyFor(initialPath);
  if(host)joinPanel();else receive(item);
  if(document.body)navigation();
  else document.addEventListener('DOMContentLoaded',navigation,{once:true});
  function navigation(){
    if(!document.querySelector('.cs-hero,.mast'))return;
    const body=document.body;
    const back=body.querySelector('.cs-back,.project-route a:first-child');
    if(back){
      back.href='../index.html#'+item;
      if(back.classList.contains('cs-back'))back.lastChild.textContent=' Back to gallery';
      else{
        const text=back.querySelector('[data-zh]');
        if(text){text.textContent='Back to gallery';text.dataset.zh='返回作品'}
        const up=body.querySelector('.end-links a[href="#3d"]');
        if(up){
          const row=up.parentElement;
          back.after(up);
          row.hidden=true;
        }
      }
    }
    for(const a of body.querySelectorAll('.cs-overview,.back[href="../works.html"],.end-links [href="../works.html"],#directory [href="../works.html"]')){
      a.href='../index.html#index';
    }
    body.addEventListener('click',e=>{
      if(e.defaultPrevented||e.altKey||e.shiftKey||e.metaKey||e.ctrlKey||e.button!==0||reduced.matches)return;
      const a=e.target.closest('.cs-name,.cs-run a,.cs-next,.cs-big,.cs-overview,.cs-back,.mx-all,.wordmark,.back,.project-route a:not([href^="#"]),.end-links a[href^="../index.html#"]');
      if(!a||a.target||a.hasAttribute('download')||a.hasAttribute('aria-current')||!a.href)return;
      const key=a.pathname.endsWith('/index.html')&&!a.pathname.includes('/fly-through/')?'paper':keyFor(a.pathname);
      if(!colours[key])return;
      e.preventDefault();
      if(key==='paper'&&a.hash==='#index'){
        try{sessionStorage.setItem('ay:index-return',item)}catch{}
      }
      open(a,key,a.querySelector('img'));
    });
  }
})();
