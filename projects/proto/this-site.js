/* A motion specimen built from the same strokes, meshes and run cycle as
   the desktop homepage. The only extra clock here is the user's playback rate. */
'use strict';
Studio.state.edit={};
window.AYStudies=({score,type,field,model})=>{
  const {max,min,round,floor,abs,exp}=Math;
  const clamp=(n,a=0,b=1)=>max(a,min(b,n)),mix=(a,b,x)=>a+(b-a)*x;
  const rise=(a,b,n)=>{const t=clamp((n-a)/(b-a));return t*t*(3-2*t)};
  const q=(s,root=document)=>root.querySelector(s);
  const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const duration=AYOpening.duration;
  const letters=all('.cs-name path');
  const caps='AIDENYANG';
  function nameplate(node){
    node.insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" viewBox="-14 4 748 66" stroke-linejoin="round">
      <rect class="nmbg" x="-14" y="4" width="748" height="66" fill="#f2c12e" stroke="none"/>
    </svg>`);
    const mark=q('svg',node);
    for(const item of letters){
      const copy=item.cloneNode();copy.classList.add('nm');mark.append(copy);
    }
    return AYOpening.signature(mark);
  }
  function visible(node,change,threshold=0,margin='0px'){
    const io=new IntersectionObserver(([entry])=>{
      change(entry.isIntersecting&&entry.intersectionRatio>=threshold);
    },{threshold,rootMargin:margin});
    io.observe(node);
  }
  function button(node,cls,label){
    const b=document.createElement('button');
    b.type='button';b.className=cls;b.setAttribute('aria-label',label);
    node.append(b);return b;
  }
  const paths={
    Play:'M5 3 18 10 5 17Z',
    Pause:'M4 3h4v14H4zM12 3h4v14h-4z',
    Replay:'M3 1v7h7L7 5a6 6 0 1 1-2.4 6H2A8.4 8.4 0 1 0 5.3 3.4Z'
  };
  function setLabel(b,title,suffix=''){
    if(b.dataset.mode===title)return;
    b.dataset.mode=title;
    b.innerHTML=`<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><path d="${paths[title]}"/></svg>${title}${suffix}`;
  }
  // Each timeline shows source time. Slow motion stretches real time only.
  function transport(host,label,draw,ready=()=>true){
    const bar=q('.ts-transport',host);
    bar.innerHTML=`<button class="ts-toggle" type="button"></button>
      <div class="ts-scale">
        <div aria-hidden="true" class="ts-ruler"><i></i></div>
        <input type="range" aria-label="${label} time" min="0" max="${duration}" step="1">
      </div>
      <output aria-live="off"></output>
      <div class="ts-rates" role="group" aria-label="${label} playback speed">
        <button type="button" data-speed="0.25">¼×</button>
        <button type="button" data-speed="1">1×</button>
      </div>`;
    const play=q('.ts-toggle',bar),range=q('input',bar),out=q('output',bar);
    let time=reduced.matches?duration:0,rate=host===score?.25:1,seen=false,active=false;
    let playing=false,frame=0,prev=0;
    const rates=all('[data-speed]',bar);
    const speed=()=>rates.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.speed===rate)));
    function paint(){
      const t=round(time),p=time/duration;
      range.value=t;range.setAttribute('aria-valuetext',t+' milliseconds');
      out.textContent=(t/1000).toFixed(2)+' s';
      bar.style.setProperty('--time',p);
      setLabel(play,playing?'Pause':time>=duration?'Replay':'Play');
      draw(p);
    }
    function wake(){if(!frame&&active&&playing&&!document.hidden)frame=requestAnimationFrame(tick)}
    function tick(now){
      frame=0;
      if(!playing||!active||document.hidden)return;
      if(ready()){
        time=min(duration,time+(prev?min(60,now-prev):0)*rate);
        if(time===duration)playing=false;
        paint();
        prev=now;
      }
      wake();
    }
    function seek(ms,run=false){
      seen=true;prev=0;time=clamp(ms,0,duration);playing=run;
      paint();wake();
    }
    play.onclick=()=>seek(time>=duration?0:time,!playing);
    range.oninput=()=>seek(+range.value);
    for(const b of rates)b.onclick=()=>{
      rate=+b.dataset.speed;speed();
      if(!playing)seek(time>=duration?0:time,true);
    };
    visible(host,on=>{
      active=on;prev=0;
      if(!seen&&on)seek(reduced.matches?duration:0,!reduced.matches);
      wake();
    },.44);
    reduced.addEventListener('change',()=>{if(reduced.matches)seek(duration)});
    document.addEventListener('visibilitychange',()=>{prev=0;wake()});
    speed();paint();
    return {seek,get progress(){return time/duration}};
  }

  // Show the real outline, its endpoints and quadratic control handles.
  // The nine paths use the absolute SVG commands M, L, H, V, Q and Z.
  function knots(d,scale){
    const nums=d.match(/[MLHVQZ]|[+-]?(?:\d*\.)?\d+/g);
    const anchors=[],controls=[],lines=[];
    let cmd,i=0,x=0,y=0;
    const number=()=>+nums[i++];
    while(i<nums.length){
      if(/^[A-Z]$/.test(nums[i]))cmd=nums[i++];
      if(cmd==='Z'){cmd='';continue}
      if(!cmd)break;
      if(cmd==='Q'){
        const cx=number(),cy=number();
        lines.push(`M${x} ${y}L${cx} ${cy}`);
        controls.push(`<circle cx="${cx}" cy="${cy}" r="${1.73/scale}"/>`);
        x=number();y=number();lines.push(`L${x} ${y}`);
      }else if(cmd==='H')x=number();
      else if(cmd==='V')y=number();
      else{x=number();y=number()}
      const r=2.85/scale;
      anchors.push(`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}"/>`);
    }
    return `<g class="ts-handles" stroke-width="${1/scale}"><path fill="none" d="${lines.join('')}"/>${controls.join('')}</g>
       <g class="ts-knots" stroke-width="${1.26/scale}">${anchors.join('')}</g>`;
  }
  const name=q('.ts-name',score),sign=nameplate(name);
  const glyph=q('.ts-detail',score),guide=q('.ts-guides',score);
  const glyphName=q('.ts-glyph-name',score),status=q('.ts-glyph-mode',score);
  const anchors=all('.nm',name).map(p=>p.getBBox());
  let chosen=-1,stroke,pen,length,fill;
  function focus(i){
    if(chosen===i)return;
    chosen=i;
    const {x,y,width:w,height:h}=anchors[i];
    const s=min(390/w,250/h);
    const dx=(480-w*s)/2,dy=(368-h*s)/2;
    const d=letters[i].getAttribute('d');
    glyph.setAttribute('transform',`translate(${dx-x*s} ${dy-y*s}) scale(${s})`);
    guide.innerHTML=`<path d="M0 ${dy}H480M0 ${368-dy}H480M${dx} 0V368M${480-dx} 0V368"/>`;
    glyph.innerHTML=`<path d="${d}" class="ts-ghost" stroke-width="${1.7/s}"/>
      <path d="${d}" class="ts-solid"/>
      <path d="${d}" class="ts-stroke" stroke-width="${2.9/s}"/>
      ${knots(d,s)}<circle class="ts-pen" r="${5.7/s}" stroke-width="${2/s}"/>`;
    stroke=q('.ts-stroke',glyph);pen=q('.ts-pen',glyph);fill=q('.ts-solid',glyph);
    length=stroke.getTotalLength();stroke.style.strokeDasharray=length;
    glyphName.textContent=caps[i]+'  /  SVG outline';
    all('button',name).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  function plot(p){
    sign(p);
    const ink=AYOpening.ink(p,chosen);
    stroke.style.strokeDashoffset=(1-ink.stroke)*length;
    fill.style.fillOpacity=ink.fill;
    const pt=stroke.getPointAtLength(length*ink.stroke);
    pen.setAttribute('cx',pt.x);pen.setAttribute('cy',pt.y);
    pen.style.opacity=ink.stroke===1?0:1;
    status.textContent=ink.fill===1?'Filled':ink.fill>0?'Filling':ink.stroke?'Drawing':'Outline';
  }
  anchors.forEach((_,i)=>{
    const b=button(name,'ts-glyph-key','Trace '+caps[i]+' in '+(i<5?'Aiden':'Yang'));
    const edge=j=>j===0?-14:j===anchors.length?734:
      (anchors[j-1].x+anchors[j-1].width+anchors[j].x)/2;
    b.style.left=(edge(i)+14)/7.48+'%';
    b.style.width=(edge(i+1)-edge(i))/7.48+'%';
    b.onclick=()=>{
      focus(i);signature.seek(duration*(.056+.054*i),!reduced.matches);
      if(reduced.matches)signature.seek(duration);
    };
  });
  focus(0);
  const signature=transport(score,'Signature',plot);


  // Stage the actual type renderer in local rather than viewport coordinates.
  // Scroll drives the centre-out separation. The replay clock drives settling.
  const fixed=q('.ts-fixed',type),surface=q('.ts-print',type);
  const plate=q('.ts-lockup',type),signType=nameplate(plate);
  const chunks=q('.ts-chunks',type),blocks=q('.ts-blocks',type),open=q('.ts-through',type);
  const rail=q('.ts-transport',type),greeting=q('.ts-greeting',type),parting=q('.ts-parting',type);
  const jump=document.createElement('a');
  jump.className='ts-open-work';jump.href='chunks.html';jump.textContent='Open Chunks ↗';
  rail.after(jump);jump.hidden=true;
  const press=AYPress(blocks,wakeType,reduced);
  let frame=0,inView=false,warm=false,W=0,H=0,tx=0,ty=0,px=0,py=0,previous=0;
  let at=0,lead=0,target=0,parted=false,pinned=false,edge=0;
  function wakeType(){
    if(!frame&&inView&&!document.hidden)frame=requestAnimationFrame(renderType);
  }
  function measure(){
    W=surface.clientWidth;H=surface.clientHeight;
    edge=parseFloat(getComputedStyle(fixed).paddingLeft)||0;
    const span=type.offsetHeight-fixed.offsetHeight;
    pinned=span>1&&!reduced.matches;
    if(pinned)target=clamp(-type.getBoundingClientRect().top/span);
    wakeType();
  }
  function renderType(now){
    frame=0;
    if(!W||!H||!inView)return;
    const dt=previous?clamp((now-previous)/1000,0,.05):1/60;
    previous=now;
    const approach=(a,b,k)=>abs(a-b)<.0003||reduced.matches?b:mix(a,b,1-exp(-dt*k));
    lead=approach(lead,target,19);
    px=approach(px,tx,10);py=approach(py,ty,10);
    const p=min(1,at+lead*3.1);
    const cap=min((W-2*edge)/press.widths[1],H/3.027);
    const margin=(W-cap*press.widths[1])*.5;
    const y=(H-cap*2.89)*.5+cap*.59;
    const lift=rise(0,.254,lead);
    blocks.style.setProperty('--clear',rise(.28,.56,lead));
    const base=cap*5.22,size=mix(base,min(W*.18,H*.5),lift);
    plate.style.width=size+'px';
    plate.style.transform=`translate3d(${margin}px,${mix(y-cap*.117-base*66/748,H*.034,lift)}px,0)`;
    signType(p);
    const row=[0,1].map(i=>({x:margin,y:y+cap*i*1.216,h:cap}));
    if(lead>.08)press.release(true);
    press.draw({W,H,tx:px,ty:py,lead,ms:now,letters:row,visible:lead<.997,intro:1-p,
      grid:0,interactive:lead<.08,motion:!reduced.matches});
    const clear=rise(.18,.97,lead),appearing=rise(.195,.498,lead);
    chunks.style.width=min(W*.84,H*1.31)+'px';
    chunks.style.opacity=appearing;
    chunks.style.transform=`translate(-50%,${mix(-30,-50,clear)}%) scale(${mix(.235,1,clear)})`;
    q('figcaption',chunks).style.opacity=rise(.66,.92,lead);
    const swap=rise(.14,.48,lead);
    fixed.style.setProperty('--part',swap);
    fixed.style.setProperty('--intro-copy',1-rise(.12,.278,lead));
    fixed.style.setProperty('--exit-copy',rise(.287,.42,lead));
    greeting.setAttribute('aria-hidden',String(swap>.49));
    parting.setAttribute('aria-hidden',String(swap<=.49));
    const isOpen=lead>.495;
    if(isOpen!==parted){
      parted=isOpen;open.classList.toggle('ts-return',parted);
      q('span',open).textContent=parted?'Close the rows':'Open the rows';
    }
    if(rail.inert!==(swap>.5)){
      rail.inert=swap>.5;
      surface.tabIndex=rail.inert?-1:0;
    }
    jump.hidden=lead<.75;
    jump.style.opacity=rise(.75,.98,lead);
    if(lead!==target||px!==tx||py!==ty||press.moving)wakeType();
  }
  const typing=transport(fixed,'Opening',p=>{at=p;wakeType()},()=>press.ready);
  visible(fixed,on=>{
    if(!on||warm)return;
    warm=true;press.start();
  },0,'40% 0px');
  visible(fixed,on=>{
    inView=on;previous=0;
    if(!on){press.release(true);tx=ty=0;return}
    measure();
  });
  function point(e){
    if(lead>.08||reduced.matches)return;
    const rect=surface.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    tx=clamp(x/rect.width*2-1,-1,1);ty=clamp(1-y/rect.height*2,-1,1);
    press.point({clientX:x,clientY:y,isPrimary:e.isPrimary,pointerType:e.pointerType},e.type==='pointerdown');
    wakeType();
  }
  surface.addEventListener('pointermove',point);
  surface.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(e.pointerType==='mouse')e.preventDefault();
    point(e);
  });
  surface.addEventListener('pointerleave',()=>{press.release(true);tx=ty=0;wakeType()});
  window.addEventListener('pointerup',()=>{press.release();wakeType()});
  window.addEventListener('pointercancel',()=>{press.release(true);wakeType()});
  window.addEventListener('keydown',e=>{
    if(!inView||lead>.08||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||
       e.target.closest?.('input:not([type="range"]),textarea,select,dialog,[contenteditable="true"]')||q('dialog[open]'))return;
    const bounds=surface.getBoundingClientRect();
    if(bounds.top<0||bounds.bottom>innerHeight+1||typing.progress<.55)return;
    press.key(e);
  });
  open.onclick=()=>{
    typing.seek(duration);
    const desired=parted?0:1;
    if(pinned){
      const y=scrollY+type.getBoundingClientRect().top;
      scrollTo({top:y+desired*(type.offsetHeight-fixed.offsetHeight),behavior:'smooth'});
    }else{target=desired;wakeType()}
  };
  const refresh=()=>{if(inView)measure()};
  addEventListener('scroll',refresh,{passive:true});
  reduced.addEventListener('change',()=>{target=0;measure()});
  new ResizeObserver(measure).observe(surface);
  document.addEventListener('visibilitychange',wakeType);
  measure();


  // The same eight cached 48px poses feed the contact sheet, the landscape
  // and the monitor. Manual stepping stops all three at the selected pose.
  const display=q('.ts-country',field),ctx=display.getContext('2d');
  const scenes=['chunks','lightwell','colab','gyn','portfolio'];
  const locations=['Chunks','Lightwell','CoLab','Gyn Radar','This Portfolio'];
  const caption=q('.ts-crossing span',field);
  const run=q('.ts-run',field),strip=q('.ts-poses',field);
  const edit=Studio.state.edit;
  const path=AYWay(scenes,drawRun);
  const frames=Array.from({length:8},(_,i)=>AYTraveller.make('r'+i));
  const keys=frames.map((pose,i)=>{
    const b=button(strip,'ts-step','Running frame '+(i+1));
    const im=document.createElement('canvas');
    im.width=im.height=48;im.getContext('2d').drawImage(pose,0,0);
    im.setAttribute('aria-hidden','true');b.append(im);
    b.onclick=()=>{running=false;cycle=i;changeRun()};
    return b;
  });
  let cycle=0,lastPose=-1,time=0,last=0,runFrame=0,seen=false,running=!reduced.matches;
  let position=2,destination=2,direction=1,track=.38,goal=.38;
  function drawRun(){
    if(!runFrame&&seen&&!document.hidden)runFrame=requestAnimationFrame(move);
  }
  function move(now){
    runFrame=0;
    if(!seen||document.hidden)return;
    const dt=last?clamp((now-last)/1000,0,.06):0;last=now;
    if(running){time+=dt;cycle=(cycle+dt*9)%8}
    const pose=floor(cycle);
    if(pose!==lastPose){
      keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pose)));
      edit.pose=pose;lastPose=pose;
      if(Studio.action==='cowboy')Studio.paint();
    }
    const ease=reduced.matches?1:1-exp(-dt*6.4);
    position=mix(position,destination,ease);track=mix(track,goal,ease);
    if(abs(destination-position)<.0005){
      position=destination;
    }
    if(abs(goal-track)<.0005)track=goal;
    const W=display.width,H=display.height;
    ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=false;
    const pixelSize=min(H/74,W/337);
    path(ctx,{time,W,H,lead:1,q:position,pan:direction,tx:0,motion:running,
      pose:frames[pose],scaleWidth:W,trackX:track*W,baseline:H,pixelSize});
    if(running||position!==destination||track!==goal)drawRun();
  }
  function changeRun(){
    last=0;
    setLabel(run,running?'Pause':'Play',' run');
    if(Studio.action!=='cowboy')Studio.show('cowboy');
    edit.running=running;
    drawRun();
  }
  function travel(dir){
    direction=dir;
    const n=(destination+dir+scenes.length)%scenes.length;
    if(abs(n-destination)>1)position=n;
    destination=n;goal=.38;
    caption.textContent=locations[n];drawRun();
  }
  q('.ts-west',field).onclick=()=>travel(-1);
  q('.ts-east',field).onclick=()=>travel(1);
  display.addEventListener('pointermove',e=>{
    if(reduced.matches||!running||e.pointerType==='touch')return;
    const b=display.getBoundingClientRect();
    goal=clamp((e.clientX-b.left)/b.width,.08,.92);
    if(abs(track-goal)>.03)direction=goal<track?-1:1;
    drawRun();
  });
  display.addEventListener('pointerleave',()=>{goal=.38;direction=1;drawRun()});
  run.onclick=()=>{running=!running;changeRun()};
  visible(field,on=>{seen=on;last=0;drawRun()});
  document.addEventListener('visibilitychange',()=>{last=0;drawRun()});
  reduced.addEventListener('change',()=>{running=!reduced.matches;changeRun()});
  new ResizeObserver(()=>{
    display.width=max(1,display.clientWidth);display.height=max(1,display.clientHeight);
    drawRun();
  }).observe(display);
  q('.ts-desk',field).prepend(model);
  caption.textContent=locations[destination];
  edit.pose=0;changeRun();
};
