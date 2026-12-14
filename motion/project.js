/* Shared navigation, visibility, scroll clock and rendering budget.
   Each project owns its opening, camera, choreography and input. */
(()=>{
  'use strict';
  const html=document.documentElement;
  if(!html.classList.contains('wide-project'))return;
  const q=(s,root=document)=>root.querySelector(s);
  const all=(s,root=document)=>[...root.querySelectorAll(s)];
  const section=q('.mx-opening'),stage=q('.mx-stage'),top=q('.cs-head');
  const key=q('.cs-hero').dataset.study,main=q('main');
  const matched=html.classList.contains('mx-match');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
  const lerp=(a,b,p)=>a+(b-a)*p;
  const smooth=(a,b,x)=>{const p=clamp((x-a)/(b-a));return p*p*(3-2*p)};
  const {exp,min,max,abs,PI}=Math;
  // The centred link is a normal anchor. Its rollover also offers direct
  // access to the other projects, including from the keyboard.
  const menu=q('.cs-run'),chooser=document.createElement('div');
  chooser.className='mx-chooser';
  chooser.innerHTML=`<a class="mx-all" href="../index.html#index"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 2h5v5H2zM11 2h5v5h-5zM2 11h5v5H2zM11 11h5v5h-5z"/></svg>All work</a>`;
  menu.before(chooser);chooser.append(menu);
  const mobile=html.classList.contains('phone-site');
  if(mobile){
    q('.mx-all',chooser).href='../works.html#'+key;
    q('.mx-all',chooser).setAttribute('aria-label','All work');
  }
  for(const a of all('a',menu)){
    const span=q('span',a);
    if(span)span.textContent=a.getAttribute('aria-label');
  }
  menu.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    e.preventDefault();menu.inert=true;chooser.classList.add('shut');
    q('.mx-all').focus({preventScroll:true});
  });
  function arm(){menu.inert=false;chooser.classList.remove('shut')}
  chooser.addEventListener('pointerenter',arm);
  chooser.addEventListener('focusout',e=>{if(!chooser.contains(e.relatedTarget))arm()});
  const prev=q('.cs-end-row'),next=q('.cs-big'),nextKey=window.AYRoute?.keyFor(next.pathname);
  const title=q('span',next).textContent;
  const accent=window.AYRoute?.colours[nextKey];
  if(accent){
    const dark=['#261f19','#06081e','#101115','#173bc7','#2440da'].includes(accent);
    prev.parentElement.style.setProperty('--after',accent);
    prev.parentElement.style.setProperty('--after-ink',dark?'#fffcf7':'#111518');
  }
  prev.firstElementChild.textContent='Next project';
  next.setAttribute('aria-label','Next project, '+title);
  next.innerHTML+='<svg width="70" height="70" viewBox="0 0 44 44" aria-hidden="true"><path d="M4 40 40 4M3 4h37v37" fill="none" stroke="currentColor" stroke-width="3.3"/></svg>';
  q('.cs-overview').textContent='All work';
  // Follow the end of the pin, independently of image and model loading.
  const pause=q('.mx-pause');
  const state={time:0,dt:0,w:1,h:1,x:0,y:0,tx:0,ty:0,down:false,over:false,enter:0,
    amount:0,exit:0,scroll:0,progress:0,velocity:0,reduce:reduced.matches,paused:false,slow:false};
  let playing=false,frame=0,last=0,start=-1,metrics=true,pin=1,seen=true,program;
  let inFlight=false,hardware,resize,slow=0;
  let scrollTop=-1,dirty=true;
  const cover=q('[data-cover]',stage);
  const waiting=setTimeout(()=>{
    if(cover&&!program&&!stage.classList.contains('flat')){
      cover.src=cover.dataset.cover;
      cover.decode().then(()=>{
        if(!program&&!stage.classList.contains('flat'))stage.classList.add('waiting');
      }).catch(()=>{});
    }
  },1180);
  const motion=new Set(),targets=all('main>.cs-sec,main>.cs-shots,main>.archive,.workroom,.cs-hero.live,.cs-end');
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.add('mx-seen');
        const picture=q('img',entry.target);
        if(picture?.loading==='lazy')picture.loading='eager';
        if(entry.target.matches('.cs-shots,.cs-end'))motion.add(entry.target);
        else observer.unobserve(entry.target);
      }else motion.delete(entry.target);
    }
    dirty=true;wake();
  },{rootMargin:'12% 0px'});
  for(const item of targets){
    if(!state.reduce&&item.getBoundingClientRect().top>innerHeight*.92)item.classList.add('mx-reveal');
    observer.observe(item);
  }
  function fit(){
    metrics=false;dirty=true;
    state.w=stage.clientWidth;state.h=stage.clientHeight;
    pin=Math.max(1,section.offsetHeight-state.h);
    resize?.(state);program?.fit?.(state);
  }
  function reading(){
    const scroll=max(0,scrollY);
    const h=state.h;
    // A short opener has no pinned travel. A few pixels of browser scroll
    // on focus must not advance a touch demo to its last frame.
    const target=mobile&&pin===1?0:clamp(scroll/pin,0,1+h/pin);
    const delta=target-state.scroll;
    state.scroll=state.reduce||abs(delta)<.0002?target:state.scroll+delta*(1-exp(-state.dt*16));
    state.amount=clamp(state.scroll);state.progress=smooth(0,1,state.amount);
    state.exit=clamp((scroll-pin)/h);
    state.velocity+=(clamp(delta*5,-1,1)-state.velocity)*(1-exp(-state.dt*12));
    seen=scroll<pin+h;
    // Reading the story layout at rest can force a reflow on every GL frame.
    // Batch geometry reads before changing any styles, only on scroll or resize.
    if(dirty||scroll!==scrollTop){
      dirty=false;scrollTop=scroll;
      const length=clamp(scroll/max(1,main.offsetHeight-innerHeight));
      const items=Array.from(motion,el=>{
        const box=el.getBoundingClientRect();
        return [el,state.reduce?.5:clamp((h-box.top)/(h+box.height))];
      });
      top.classList.toggle('reading',state.exit>.15);
      stage.inert=state.exit>=.52;
      top.style.setProperty('--mx-length',length.toFixed(5));
      for(const [el,pos] of items)el.style.setProperty('--position',pos.toFixed(5));
      stage.style.setProperty('--mx-exit',state.exit.toFixed(5));
    }
    if(seen){
      stage.style.setProperty('--mx-in',state.enter.toFixed(5));
      stage.style.setProperty('--mx-progress',state.progress.toFixed(5));
    }
    return abs(delta)>.0002;
  }
  function wake(){
    if(!frame&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(frameAt);
  }
  function frameAt(now){
    frame=0;
    if(document.hidden)return;
    if(start<0)start=now;
    if(metrics)fit();
    const dt=state.dt=last?min(.055,(now-last)/1000):1/60;
    if(last&&seen&&hardware&&now-last<120){
      slow=max(0,slow+(dt>.04?1:-.28));
      if(slow>16&&!state.slow){state.slow=true;resize?.(state)}
    }
    last=now;
    playing=!state.paused&&!state.reduce;
    if(playing&&seen)state.time+=dt;
    state.enter=playing&&!matched?smooth(0,1.42,(now-start)*.001):1;
    const r=reading();
    const a=state.reduce?1:1-exp(-dt*6.4);
    state.x=lerp(state.x,state.tx,a);state.y=lerp(state.y,state.ty,a);
    const updating=abs(state.x-state.tx)+abs(state.y-state.ty)>.0005;
    let extra=false;
    if(seen&&program)extra=program.draw?.(state);
    if(r||seen&&(extra||updating||playing&&(state.enter<1||program?.continuous))||metrics)wake();
  }
  function setPause(on){
    state.paused=on;
    pause.setAttribute('aria-label',on?'Play motion':'Pause motion');
    pause.title=on?'Play motion':'Pause motion';
    pause.setAttribute('aria-pressed',String(on));
    stage.classList.toggle('frozen',on);
    program?.pause?.(on);
    wake();
  }
  pause.onclick=()=>setPause(!state.paused);
  function pointer(e){
    if(!e.isPrimary)return;
    const b=stage.getBoundingClientRect();
    state.tx=clamp((e.clientX-b.left)/b.width*2-1,-1,1);
    state.ty=clamp(2*(e.clientY-b.top)/b.height-1,-1,1);
    state.over=true;wake();
  }
  stage.addEventListener('pointermove',pointer);
  stage.addEventListener('pointerdown',e=>{state.down=true;pointer(e)});
  stage.addEventListener('pointerleave',()=>{state.over=false;state.tx=state.ty=0;wake()});
  window.addEventListener('pointerup',()=>{state.down=false;wake()});
  window.addEventListener('pointercancel',()=>{state.down=false;wake()});
  function redraw(){metrics=true;wake()}
  addEventListener('scroll',wake,{passive:true});
  addEventListener('resize',redraw);
  addEventListener('pageshow',()=>{last=0;redraw()});
  document.addEventListener('visibilitychange',()=>{last=0;wake()});
  document.addEventListener('close',()=>{last=0;wake()},true);
  document.fonts.ready.then(redraw);
  reduced.addEventListener('change',e=>{state.reduce=e.matches;redraw()});
  new ResizeObserver(redraw).observe(stage);
  new ResizeObserver(()=>{dirty=true;wake()}).observe(main);
  q('.mx-scroll').addEventListener('click',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();
    const destination=(mobile&&q('#demo'))||q('[data-first-chapter]')||q('.workroom,.cs-hero.live');
    const y=section.offsetTop+section.offsetHeight;
    if(mobile)destination.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    else window.scrollTo({top:y,behavior:reduced.matches?'instant':'smooth'});
    destination.tabIndex=-1;destination.focus({preventScroll:true});
  });
  // The renderer for the prologue is independent of the model inspector.
  // When WebGL is unavailable, the cover and the full case remain readable.
  function fallback(){
    clearTimeout(waiting);
    if(cover)cover.src=cover.dataset.cover;
    stage.classList.add('flat');stage.classList.remove('playing','waiting');redraw();
    hardware=false;pause.hidden=true;
  }
  function renderer(canvas,cap=2180000,aa=true){
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:aa,powerPreference:'high-performance'});
    if(!gl)throw Error('WebGL2 unavailable');
    const R=new THREE.WebGLRenderer({canvas,context:gl,antialias:aa,alpha:true});
    R.setClearColor(0,0);hardware=true;
    resize=s=>{
      const quality=s.slow?.72:1;
      const dpr=min(devicePixelRatio*1.14,1.9,Math.sqrt(cap/(s.w*s.h)));
      R.setSize(Math.round(s.w*dpr*quality),Math.round(s.h*dpr*quality),false);
    };
    resize(state);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();program=null;fallback()});
    canvas.addEventListener('webglcontextrestored',()=>{hardware=false;mount()});
    return R;
  }
  const use=(s,src=stage)=>q(s,src);
  let install;
  async function mount(){
    if(inFlight||program||!install)return;
    if(install.model&&!Studio.openingAssets){
      const status=Gallery.availability(key);
      if(status==='idle'||status==='pending')return;
      if(status!=='ready'){fallback();return}
    }
    inFlight=true;
    try{
      if(Studio.openingAssets)await Studio.openingAssets;
      fit();
      const result=await install.build({state,stage,section,find:use,all,clamp,lerp,smooth,wake,redraw,renderer,
        T:window.THREE,model:Gallery.model(key),PI});
      clearTimeout(waiting);program=result||{};start=-1;last=0;
      if(stage.classList.contains('waiting'))start=performance.now()-1460;
      pause.hidden=program.continuous===false;
      if(program.fit)program.fit(state);
      state.enter=matched||state.reduce||start>0?1:0;
      program.draw?.(state);
      stage.style.setProperty('--mx-in',state.enter);
      stage.classList.add('playing');stage.classList.remove('flat','waiting');redraw();
    }catch(error){
      program=null;fallback();console.warn('Showing the project cover.',error);
    }finally{inFlight=false}
  }
  window.ProjectOpening=(build,{model=false}={})=>{
    install={build,model};if(model)Gallery.change(mount);mount();
  };
  fit();reading();wake();
})();
