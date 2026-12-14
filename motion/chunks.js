'use strict';
window.ProjectOpening?.(({stage,state,find,smooth,clamp,lerp,PI,wake})=>{
  const {min,max,sin,cos,abs,exp}=Math;
  const button=find('.word-flip'),rail=find('.word-orbit');
  const words=Studio.state.printDeck;
  const ink='#241a35',milk='#fff8e8',violet='#5931bd',pink='#ffa6ce',orange='#f54c26',mint='#c4edb4',blue='#2350d7';
  const stock=[[violet,milk,milk,ink],[milk,ink,orange,ink],[pink,ink,blue,milk],
    [blue,milk,mint,ink],[milk,ink,violet,milk],[mint,ink,violet,milk],
    [orange,ink,milk,ink],[pink,ink,blue,milk],[ink,milk,pink,ink],[milk,ink,blue,milk],[violet,milk,milk,ink]];
  const symbols=[
    '<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2m-14.2 0L19.1 4.9" stroke="currentColor" stroke-width="3.7"/>',
    '<path d="M0 12q0-4 4-4t4 4 4 4 4-4 4-4 4 4" fill="none" stroke="currentColor" stroke-width="4.5"/>',
    '<circle cx="8" cy="8" r="5.7"/><circle cx="16" cy="8" r="5.7"/><circle cx="8" cy="16" r="5.7"/><circle cx="16" cy="16" r="5.7"/>',
    '<path d="M3 11h12L9 5m6 6-6 7m11-15v18" fill="none" stroke="currentColor" stroke-width="3.7"/>',
    '<path d="M4 12h16M12 4v16" stroke="currentColor" stroke-width="8.5" stroke-linecap="round"/>',
    '<circle cx="12" cy="12" r="10"/><path d="M4 4l16 16m0-16L4 20" stroke="var(--front)" stroke-width="2.5"/>'
  ];
  let spun=false,drag=null,touching=null,offset=.19,speed=0,punch=0,gate=0;
  const flips=words.map(([en,zh],i)=>{
    const [front,fore,back,rear]=stock[i%stock.length];
    const b=document.createElement('button');b.className='word-card';b.type='button';
    const svg=`<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${symbols[i%symbols.length]}</svg>`;
    b.style.cssText=`--front:${front};--fore:${fore};--back:${back};--rear:${rear}`;
    b.innerHTML=`<span class="wf-print">
      <span class="word-face" lang="en"><span>English${svg}</span><strong>${en}</strong></span>
      <span class="word-face" lang="zh-Hans"><span>中文${svg}</span><strong>${zh}</strong></span>
    </span>`;
    rail.append(b);
    const initial=i%3===0&&i>2?1:0;
    const card={b,i,initial,angle:initial,flip:initial,frontNode:b.querySelector("span.word-face"),backNode:b.querySelector("span.word-face+span"),update(value){
      card.flip=value;
      b.setAttribute('aria-label',value?zh+', show English':en+', show Chinese');
      b.setAttribute('aria-pressed',String(!!value));
      b.firstElementChild.children[0].setAttribute('aria-hidden',String(!!value));
      b.firstElementChild.children[1].setAttribute('aria-hidden',String(!value));wake();
    }};
    b.onpointerenter=()=>{touching=b};
    b.onpointerleave=()=>{if(touching===b)touching=null};
    b.onclick=e=>{
      if(e.detail&&punch>4)return;
      card.update(1-card.flip);
    };
    card.update(initial);
    return card;
  });
  button.onclick=()=>{
    spun=!spun;button.setAttribute('aria-pressed',String(spun));
    flips.forEach(card=>card.update(1-card.flip));gate=state.time;
  };
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||state.progress>.13||e.target.closest('.mx-dock,.word-flip'))return;
    drag={x:e.clientX,prev:e.clientX,started:e.timeStamp};speed=punch=0;
    e.target.setPointerCapture(e.pointerId);stage.classList.add('holding');wake();
  });
  stage.addEventListener('pointermove',e=>{
    if(!drag)return;
    const dx=e.clientX-drag.prev;
    punch=abs(e.clientX-drag.x);
    offset+=dx/state.w*3.7;speed=clamp(dx/(max(6,e.timeStamp-drag.started)*state.w)*3800,-3,3);
    drag.prev=e.clientX;drag.started=e.timeStamp;wake();
  });
  stage.addEventListener('lostpointercapture',()=>{
    drag=null;stage.classList.remove('holding');wake();
  });
  let arrangement=false;
  return {continuous:true,draw(s){
    const p=s.reduce?0:s.progress,t=s.time,group=smooth(.14,.91,p);
    const still=s.paused||s.reduce;
    const inside=!!touching||rail.matches(':focus-within');
    if(!drag&&!still){
      speed*=exp(-s.dt*4);
      if(!inside)offset+=s.dt*(.113+speed);
    }
    if((p>.73)!==arrangement){
      arrangement=p>.73;
      for(const card of flips){
        card.b.inert=arrangement&&card.i>=3;
        if(!arrangement)card.update(spun?1-card.initial:card.initial);
      }
    }
    let moving=false;
    for(const card of flips){
      const {i,b,flip}=card,first=i<3;
      const change=still?1:1-exp(-s.dt*(gate>0&&t-gate<.45?13-i*.71:11));
      card.angle=lerp(card.angle,flip,change);
      if(abs(card.angle-flip)>.001)moving=true;
      const a=offset+i*2*PI/flips.length-.46;
      const side=sin(a),depth=(1-cos(a))*.5;
      const drift=still?0:sin(t*1.14+4.217*i);
      const fly=1-smooth(.021*i,.71+.026*i,s.enter);
      const away=first?0:group;
      const radiusX=.455+.13*away+.028*fly;
      const radiusY=.29+.024*sin(2*a)**2+.39*away+.24*fly;
      const px=side*radiusX+.006*drift-.011*s.x*depth;
      const py=-cos(a)*radiusY+.017*sin(a*2)+.008*drift-.008*s.y;
      const x=s.w*lerp(px,(i-1)*.277*min(1,1.75*s.h/s.w),first?group:0);
      const y=s.h*lerp(py,.163,first?group:0);
      const scale=lerp((.74+.23*depth+.027*drift)*(1-.5*fly),first?1.41:.62,group);
      const tilt=(-.166*side+.142*cos(3*a)+drift*.061)*(1-group)+.025*group*(i-1);
      const barrel=-.38*side+.14*s.x+.14*drift+fly*1.36;
      const pitch=.39*cos(a)+.13*s.y+.12*drift;
      const ry=(1-group)*barrel+PI*card.angle;
      // WebKit can flatten the two planes inside a perspective button. Cull
      // the reverse plane explicitly so a rotated glyph is never mirrored.
      const front=cos(ry)>=0;
      if(card.forward!==front){
        card.forward=front;
        card.frontNode.style.visibility=front?'visible':'hidden';
        card.backNode.style.visibility=front?'hidden':'visible';
      }
      b.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,0) perspective(1050px) rotateZ(${tilt}rad) rotateX(${pitch*(1-group)}rad) rotateY(${ry}rad) scale(${scale})`;
      card.frontNode.style.opacity=card.backNode.style.opacity=1-smooth(.04,.78,away);
      b.style.zIndex=(b===touching||document.activeElement===b?22:min(5,Math.round(depth*5)));
      b.style.pointerEvents=away>.48?'none':'auto';
    }
    return moving;
  }};
});

// Keep the original poster and only request the 29-second app film on play.
if(document.documentElement.classList.contains('wide-project')){
  const frame=document.querySelector('main>.cs-shots');
  const play=document.createElement('button');
  play.type='button';play.className='ch-film';
  play.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2v16l13-8Z" fill="currentColor"/></svg>Play film <span>0:29</span>';
  const movie=document.createElement('video');
  movie.controls=true;movie.muted=true;movie.playsInline=true;
  movie.setAttribute('aria-label','Creating and reviewing an English flashcard in Chunks');
  movie.preload='none';movie.hidden=true;
  frame.classList.add('ch-screen');frame.append(movie,play);
  const moviePath='../chunks-video/chunks-promo.mp4';
  async function loadFilm(){
    if(location.protocol==='file:')return moviePath;
    // Match Lightwell's seek behaviour on local servers without byte ranges.
    try{
      const head=await fetch(moviePath,{method:'HEAD'});
      if(head.ok&&head.headers.get('accept-ranges')!=='bytes'){
        const source=await fetch(moviePath);
        if(source.ok)return URL.createObjectURL(await source.blob());
      }
    }catch{}
    return moviePath;
  }
  play.onclick=async()=>{
    if(!movie.src){
      play.disabled=true;
      movie.src=await loadFilm();
      play.disabled=false;
    }
    frame.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
    movie.hidden=false;play.hidden=true;
    movie.focus({preventScroll:true});
    movie.play().catch(()=>{if(movie.error)reset()});
  };
  function reset(){
    const focused=movie===document.activeElement;
    movie.hidden=true;play.hidden=false;
    if(focused)play.focus({preventScroll:true});
  }
  movie.addEventListener('ended',reset);
  movie.addEventListener('error',()=>{
    reset();
    play.textContent='Open film';
    play.onclick=()=>location.href='../chunks-video/index.html';
  });
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&!movie.paused&&!document.fullscreenElement)movie.pause();
  }).observe(frame);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)movie.pause()});
}

window.AYStory?.(({chapter,panel,model,tools,desk,photos,site,el,q,all,watch})=>{
  const ink='#27163e',yellow='#ffcc37',cream='#fcf6e8';
  const intake=q('.ch-catch'),review=q('.ch-review');
  const learn=el('div','ch-pick');
  q('.bench-heading',tools).classList.add('screen-title');
  const book=panel('ch-book');
  book.append(tools);
  desk.prepend(learn);learn.append(intake,model);
  chapter(learn,'demo','Translate',cream,ink);
  chapter(review,'review','Review',yellow,ink);
  q('h3',intake).textContent='Pick a sentence';
  q('header span',intake).textContent='中文 → English';
  q('.ch-intake p').className='screen-title';
  q('.ch-front small').textContent='Click to flip';
  q('.ch-jump').textContent='Review cards';
  const holder=el('div','ch-deal');
  holder.append(q('.ch-stack'),q('.ch-grade'));
  review.append(holder);
  const chart=q('.ch-recall');
  const side=el('div','ch-legend');
  side.append(q('header',review),chart);
  review.prepend(side);
  const reel=panel('ch-cinema');
  chapter(reel,'film','Film',ink,cream);
  const banner=el('div','ch-cinema-head','<h2>Chunks in use</h2>');
  if(site)banner.append(site);
  photos.classList.add('scene-shot');reel.append(banner,photos);
  q('.ch-go').addEventListener('click',()=>{
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
      for(const [i,node] of all('.ch-en,.ch-phrases>div').entries()){
        node.animate([{opacity:0,transform:'translateY(.7em) rotate(-2deg)'},{opacity:1,transform:'none'}],
          {duration:520,delay:i*64,fill:'backwards',easing:'cubic-bezier(.2,.8,.24,1)'});
      }
    }
  });
  watch(review,({progress,reduced})=>{
    review.style.setProperty('--spread',reduced?'1':Math.min(progress*2.6,1).toFixed(4));
  });
  watch(learn,({progress,reduced})=>{
    model.style.translate='0 '+(reduced?0:(.5-progress)*11)+'%';
  });
});
