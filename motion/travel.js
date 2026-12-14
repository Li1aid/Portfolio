/* Shared motion across independent pages. Browser history, deep links and
   modified clicks keep their normal behaviour. */
(()=>{
  'use strict';
  if(!matchMedia('(min-width:701px)').matches)return;
  const html=document.documentElement;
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
  addEventListener('pageshow',reset);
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
    setTimeout(()=>{
      if(current!==board)return;
      try{sessionStorage.setItem(token,JSON.stringify({...data,t:Date.now()}))}catch{}
      failsafe=setTimeout(reset,5200);
      location.assign(url);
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
    if(reduced.matches){location.assign(a.href);return}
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
    }catch{}
    follow(a.href,{key,type:'model',url},611);
  }
  function film(a,key,gate){
    if(current)return;
    if(reduced.matches||!gate){location.assign(a.href);return}
    const video=gate.querySelector('video');
    const source=video?.readyState>=2?video:gate.querySelector('img');
    const w=source.videoWidth||source.naturalWidth,h=source.videoHeight||source.naturalHeight;
    if(!w||!h){open(a,key);return}
    const rect=gate.parentElement.getBoundingClientRect();
    const shot=document.createElement('canvas');
    shot.width=w;shot.height=h;
    try{shot.getContext('2d',{alpha:false}).drawImage(source,0,0,w,h)}
    catch{open(a,key);return}
    const board=layer();board.style.background='#111';board.append(shot);
    const position='50% 50%';
    shot.style.cssText='position:absolute;display:block;object-fit:cover;object-position:'+position;
    const factor=Math.min(rect.width/w,rect.height/h);
    shot.animate([
      {left:rect.left+(rect.width-w*factor)*.5+'px',top:rect.top+(rect.height-h*factor)*.5+'px',width:w*factor+'px',height:h*factor+'px'},
      {left:'0px',top:'0px',width:'100%',height:'100%'}
    ],{duration:498,easing:ease,fill:'both'});
    let url='';
    try{url=shot.toDataURL('image/jpeg',.918)}catch{}
    follow(a.href,{key,type:'film',url,position},490);
  }
  function receive(key){
    let data;
    try{data=JSON.parse(sessionStorage.getItem(token));sessionStorage.removeItem(token)}catch{return}
    if(!data||Date.now()-data.t>6400||data.key!==key||!colours[key]||reduced.matches)return;
    const wrap=document.createElement('div'),bg=document.createElement('div');
    wrap.className='mx-join';wrap.setAttribute('aria-hidden','true');
    wrap.style.cssText='position:fixed;inset:0;z-index:2147483600;pointer-events:none;overflow:hidden;contain:strict';
    bg.style.cssText='position:absolute;inset:0;background:'+colours[key];wrap.append(bg);
    let image;
    const mini=data.type==='model'&&composition[key];
    if(mini||data.type==='film'){
      image=new Image();image.alt='';image.decoding='sync';
      image.src=/^data:image\/(jpeg|webp|png);base64,/.test(data.url)?data.url:
        mini?'../Assets/mini/'+key+'.webp':'../motion/reel/'+key+'.webp';
      if(mini)register(image,mini);
      else image.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover;object-position:'+data.position;
      wrap.append(image);
    }
    // Chunks loads the transition in the head so the incoming frame is
    // already visible while the rest of the document is being parsed.
    (document.body||html).append(wrap);
    const start=performance.now();
    function reveal(){
      const stage=document.querySelector('.mx-stage');
      if(stage&&!stage.matches('.playing,.flat')&&performance.now()-start<880){
        requestAnimationFrame(reveal);return;
      }
      const duration=mini?533:image?503:345;
      const props={duration,easing:'cubic-bezier(.34,0,.22,1)',fill:'both'};
      bg.animate([{opacity:1},{opacity:0}],{...props,duration:duration*.9});
      if(image)image.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:mini?'scale(1.31)':'scale(1.045)'}],props);
      setTimeout(()=>wrap.remove(),duration+45);
    }
    if(document.body)requestAnimationFrame(reveal);
    else document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(reveal),{once:true});
    setTimeout(()=>wrap.remove(),2230);
    addEventListener('pagehide',()=>wrap.remove(),{once:true});
  }
  function keyFor(url){
    if(url.includes('/fly-through/'))return 'lightwell';
    const slug=url.split('/').pop().split('.')[0];
    return ({'gyn-dashboard':'gyn','this-site':'portfolio'})[slug]||slug;
  }
  window.AYRoute={open,film,keyFor,colours};
  if(html.classList.contains('motion-site')){receive('paper');return}
  const item=keyFor(location.pathname);
  if(!document.body){
    receive(item);
    document.addEventListener('DOMContentLoaded',navigation,{once:true});
    return;
  }
  if(!document.querySelector('.cs-hero,.mast'))return;
  receive(item);
  navigation();
  function navigation(){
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
