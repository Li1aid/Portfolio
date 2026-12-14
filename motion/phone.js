/* The portrait reel uses native scrolling. One snap point per project also
   gives Back, the scrubber and rotation the same unit of distance. */
'use strict';
window.AYPhone=(()=>{
  const {min,max,abs,round}=Math;
  const clamp=(x,hi=1)=>min(hi,max(0,x));
  const ramp=x=>{const p=clamp(x);return p*p*(3-2*p)};
  const mix=(a,b,p)=>a+(b-a)*p;
  function chat(k,panel){
    const viewport=window.visualViewport;
    function fit(){
      k.classList.toggle('k-talking',!panel.hidden);
      if(panel.hidden||!viewport)return;
      panel.style.bottom=max(0,innerHeight-viewport.height-viewport.offsetTop)+'px';
      panel.style.maxHeight=viewport.height+'px';
    }
    window.addEventListener('chat:resize',fit);
    viewport?.addEventListener('resize',fit);
    viewport?.addEventListener('scroll',fit);
  }

  function home({k,projects,ids,names,all,one,icon,els,stage,ask,chat,reduced}){
    const count=ids.length,last=count+1;
    const labels=['Start',...projects.map(p=>p.title),'Contact'];
    const logo=els('.k-logo'),header=els('.k-head');
    const signature=AYOpening.signature(logo);
    header.insertAdjacentHTML('beforeend',`<a class="m-grid" href="works.html" aria-label="All work">${icon('grid')}</a>`);
    header.append(ask);
    stage.setAttribute('role','main');
    stage.setAttribute('aria-label','Aiden Yang designs products');
    stage.innerHTML=`
      <div class="m-scroll" tabindex="-1">
        <div class="m-frame">
          <div class="f-press" aria-hidden="true"></div>
          <nav class="m-fan" aria-label="Featured projects">
          ${projects.map((p,i)=>`<a href="#${p.key}" data-stop="${i+1}" aria-label="${p.title}" style="--i:${i-(count-1)/2}">
            <img src="${AYRibbon.strip(p.key)}" alt="" draggable="false">
          </a>`).join('')}
          </nav>
          <section class="m-screen" aria-label="Selected work">
          ${projects.map((p,i)=>`<article class="m-work" inert>
            <a class="m-go" href="${p.href}" aria-label="Open ${p.title}">
              <div class="m-film">
                <img src="${AYRibbon.cover(p.key)}" decoding="async" alt="" draggable="false">
                <video muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true"></video>
              </div>
              <div class="m-caption"><h2>${p.title} ${icon('out')}</h2><p>${p.role}</p></div>
            </a>
            <button class="m-video" type="button" aria-label="Play preview">${icon('play')}</button>
          </article>`).join('')}
          </section>
          <nav class="m-social" aria-label="Ready to start?" inert></nav>
          <a class="m-explore" href="#${ids[0]}" data-stop="1">Explore work ${icon('down')}</a>
          <a class="m-top" href="#start" data-stop="0" inert>Back to top ${icon('down')}</a>
        </div>
        ${names.map(()=>'<div class="m-step" aria-hidden="true"></div>').join('')}
      </div>
      <div class="m-dock">
        <canvas class="m-land" aria-hidden="true"></canvas>
        <nav class="m-scale" aria-label="Timeline">
          ${names.map((id,i)=>`<a data-stop="${i}" href="#${id}" aria-label="${labels[i]}"><i></i></a>`).join('')}
        </nav>
      </div>`;
    const links=els('.m-social');
    for(const a of all('#tl-world .ends a')){
      const link=document.createElement('a');
      link.href=a.getAttribute('href');
      link.innerHTML=a.textContent+icon('out');
      if(link.protocol==='https:'){link.target='_blank';link.rel='noopener noreferrer'}
      links.append(link);
    }
    const scroll=els('.m-scroll'),fan=els('.m-fan'),explore=els('.m-explore'),up=els('.m-top');
    const screen=els('.m-screen'),works=all('.m-work',k),ticks=all('.m-scale a',k);
    const canvas=els('.m-land'),ctx=canvas.getContext('2d');
    let W,H,top,bottom,inset,step,rail,landHeight,compact,layout;
    let raf=0,start=0,lastTime=0,position=0,active=-1,previous=0,dirty=true,scrolled=false;
    let settle=0,mediaDelay=0,paused=false,playing=-1;
    const title=AYPress(els('.f-press'),()=>{dirty=true;wake()},reduced);
    const journey=AYWay([...ids,'contact'],wake);
    function fromHash(){
      const key=location.hash.slice(1);
      if(key==='index'){location.replace('works.html');return 0}
      return max(0,names.indexOf(({'gyn-dashboard':'gyn','this-site':'portfolio'})[key]||key));
    }
    position=fromHash();
    let arrived=position!==0||reduced.matches;
    const videos=works.map(el=>one('video',el));
    function playback(i,play){
      const button=one('.m-video',works[i]);
      button.innerHTML=icon(play?'pause':'play');
      button.setAttribute('aria-label',play?'Pause preview':'Play preview');
    }
    // Decode only the settled project. Fast flicks never start the intervening films.
    function stop(){
      clearTimeout(mediaDelay);
      if(playing<0)return;
      const v=videos[playing];
      v.pause();playback(playing,false);
      playing=-1;
    }
    function play(i,manual=false){
      stop();
      if(document.hidden||!chat.hidden||i<0||i>=count||i!==active-1)return;
      if(!manual&&(paused||reduced.matches||navigator.connection?.saveData))return;
      const v=videos[i];
      if(!v.hasAttribute('src'))v.src=MiniKit.asset('motion/reel/'+ids[i]+'.mp4');
      v.muted=true;
      playing=i;
      v.play().catch(()=>{if(playing===i&&v.paused)stop()});
    }
    videos.forEach((v,i)=>{
      v.addEventListener('playing',()=>{
        if(playing!==i){v.pause();return}
        v.classList.add('m-ready');playback(i,true);
      });
      one('.m-video',works[i]).onclick=()=>{
        paused=playing===i&&!v.paused;
        if(paused)stop();else play(i,true);
      };
    });
    function syncMedia(){
      if(playing>=0&&playing===active-1&&!document.hidden&&chat.hidden&&!reduced.matches)return;
      stop();
      if(!document.hidden&&chat.hidden&&abs(position-active)<.05){
        mediaDelay=setTimeout(()=>play(active-1),120);
      }
    }
    function mark(n){
      if(active===n)return;
      active=n;k.dataset.focus=names[n];
      for(const [i,a] of ticks.entries()){
        if(i===n)a.setAttribute('aria-current','step');
        else a.removeAttribute('aria-current');
      }
      fan.inert=explore.inert=n!==0;
      links.inert=up.inert=n!==last;
      works.forEach((el,i)=>{el.inert=i+1!==n});
      syncMedia();
    }
    function address(){
      if(step!==scroll.clientHeight)return;
      const id=names[round(clamp(scroll.scrollTop/step,last))];
      if(location.hash==='#'+id||!location.hash&&id==='start')return;
      history.replaceState({...history.state,ayKey:id},'','#'+id);
    }
    function go(n,instant=false){
      n=clamp(n,last);arrived=true;
      const skip=abs(position-n)>1.1;
      if(skip&&!instant&&!reduced.matches){
        els('.m-frame').animate([{opacity:.52},{opacity:1}],{duration:230,easing:'ease-out'});
      }
      scroll.scrollTo({top:n*step,behavior:instant||skip||reduced.matches?'instant':'smooth'});
    }
    for(const a of all('[data-stop]',k))a.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();go(Number(a.dataset.stop));
    });
    for(const a of all('.m-go',k))a.addEventListener('click',address);
    window.addEventListener('hashchange',()=>go(fromHash(),true));
    window.addEventListener('keydown',e=>{
      if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||!chat.hidden)return;
      const target={Home:0,End:last,ArrowUp:active-1,ArrowDown:active+1,ArrowLeft:active-1,
        ArrowRight:active+1,PageUp:active-1,PageDown:active+1}[e.key];
      if(target!=null){e.preventDefault();go(target)}
    });
    scroll.addEventListener('scrollend',address);
    scroll.addEventListener('scroll',()=>{
      scrolled=true;arrived=true;
      clearTimeout(settle);settle=setTimeout(()=>{address();syncMedia()},146);
      wake();
    },{passive:true});
    // Keep the page swipe native, including a gesture begun on the type.
    scroll.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.target.closest('a,button')||active!==0&&active!==last)return;
      title.point(e,true,true);wake();
    });
    for(const event of ['pointerup','pointercancel'])scroll.addEventListener(event,()=>{title.release(true);wake()});
    function fit(){
      const n=round(position);
      W=stage.clientWidth;H=stage.clientHeight;
      top=header.offsetHeight;bottom=els('.m-dock').offsetHeight;
      inset=els('.m-scale').offsetLeft;
      compact=H<=510&&W>H;
      const roomy=H-top-bottom,brandY=(top+parseFloat(getComputedStyle(header).paddingTop))*.5;
      const width=min(W-2*inset,roomy*(compact?2.75:1.03),744);
      const x=(W-width)/2;
      const size=width/title.widths[1],mark=min(width*.72,size*6.2);
      const fanWidth=compact?0:min(width*.88,552,max(0,(roomy-size*2.4-123)*2.5));
      const fanH=fanWidth*.394;
      const titleH=size*2.216+mark*.088+size*.15;
      const spacing=compact?0:clamp(roomy*.082,72);
      const y=top+max(0,(roomy-titleH-fanH-spacing-(compact?46:109))*.5)+titleH-size*2.216;
      fan.style.width=fanWidth+'px';
      fan.style.height=fanH+'px';
      fan.style.top=(y+size*2.216+spacing)+'px';
      const end=min(width/title.endWidths[0],max(0,roomy-(compact?109:84))*.35);
      const endX=(W-end*title.endWidths[0])/2;
      const linkInset=compact?max(inset,min(endX,(W-350)/2)):endX;
      links.style.left=links.style.right=linkInset+'px';
      const linkGap=compact?7:min(42,H*.046);
      const endY=top+max(0,(roomy-end*2.34-links.offsetHeight-(compact?linkGap+48:70))*.46);
      links.style.top=(endY+end*2.34+linkGap)+'px';
      const videoWidth=min(W-inset*2,(roomy-(compact?50:200))/.6,850);
      const filmH=videoWidth*.6;
      const centre=top+roomy*.5-(compact?17:43);
      const distance=filmH+max(99,min(125,roomy*.156));
      screen.style.top=top+'px';screen.style.bottom=(bottom+(compact?0:36))+'px';
      screen.style.setProperty('--film',videoWidth+'px');
      screen.style.setProperty('--veil',max(0,min(roomy*.1,(roomy-filmH)*.5-100))+'px');
      screen.style.setProperty('--centre',centre-top+'px');
      layout={x,y,mark,size,fanWidth,endX,endY,end,distance,filmH,brandY};
      step=scroll.clientHeight;
      scrolled=false;position=previous=n;
      scroll.scrollTop=n*step;
      rail=(W-inset*2)/names.length;
      const dpr=min(devicePixelRatio,2);
      landHeight=canvas.clientHeight;
      canvas.width=round(W*dpr);canvas.height=round(landHeight*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
      dirty=true;wake();
    }
    function wake(){
      clearTimeout(landTimer);
      if(!raf&&!document.hidden)raf=requestAnimationFrame(paint);
    }
    function paint(ms){
      raf=0;
      if(document.hidden||!layout)return;
      // WebKit applies the new snap offsets before ResizeObserver runs.
      // Never divide the new scroll distance by the previous screen height.
      if(scrolled&&step!==scroll.clientHeight)return;
      if(scrolled){position=clamp(scroll.scrollTop/step,last);scrolled=false}
      mark(round(position));
      if(!arrived&&!title.ready)return;
      if(position!==previous)title.release(true);
      if(!start)start=ms;
      const entering=!arrived;
      const opening=arrived?1:clamp((ms-start)/AYOpening.duration);
      if(opening===1)arrived=true;
      signature(opening);
      const lead=clamp(position),finish=clamp(position-count);
      const dark=ramp((lead-.25)/.55)*(1-ramp((finish-.15)/.59));
      const moving=!reduced.matches;
      const pan=position-previous;
      const time=moving?ms*.001:0;
      const {x,y,mark:markW,size,fanWidth,endX,endY,end,distance,filmH,brandY}=layout;
      if(dirty||pan||entering||title.moving||!k.dataset.ready){
        const travel=ramp(lead*2.3);
        k.style.setProperty('--night',dark);
        k.classList.toggle('night',dark>.5);
        k.classList.toggle('past-intro',travel>.33);
        const brand=mix(markW,min(W*.4,150),travel);
        const logoX=mix(x,inset,travel),logoY=mix(y-markW*.088-size*.15,brandY-brand*.044,travel);
        logo.style.transform=`translate3d(${logoX+14*brand/748}px,${logoY-4*brand/748}px,0) scale(${brand/748})`;
        const first=finish?endX:x,base=finish?endY:y,cap=finish?end:size;
        title.draw({W,H,ms,time,lead:finish?0:lead,finish,intro:1-opening,motion:moving,
          letters:[{x:first,y:base,h:cap},{x:first,y:base+cap*1.216,h:cap*(finish?1.115:1)}],
          tx:0,ty:0,grid:0,pan,visible:lead<.999||finish>0,interactive:chat.hidden&&(!lead||finish===1)});
        const fanIn=ramp((opening-.24)/.76);
        fan.style.opacity=fanWidth?fanIn*(1-ramp(lead*2.8)):0;
        fan.style.transform=`translate3d(-50%,${(1-fanIn)*32-lead*H*.46}px,0)`;
        explore.style.opacity=1-travel;
        links.style.opacity=up.style.opacity=ramp((finish-.64)/.36);
        const shutter=ramp((lead-.4)/.6)*(1-ramp(finish/.48));
        screen.style.opacity=shutter;
        for(const [i,el] of works.entries()){
          const offset=i+1-position,away=abs(offset),recede=ramp(away);
          el.hidden=away>1.5||!shutter;
          if(el.hidden)continue;
          el.style.transform=`translate3d(-50%,${offset*distance-filmH/2}px,0) rotateX(${Math.sign(offset)*recede*-26}deg) scale(${1-.17*recede})`;
          el.style.opacity=1-.55*recede;
          el.style.setProperty('--current',1-ramp(away*2.6));
        }
        k.dataset.ready='true';
        dirty=false;
      }
      if((moving&&ms-lastTime>46||pan||!lastTime||!moving)&&landHeight>0){
        ctx.clearRect(0,0,W,landHeight);
        journey(ctx,{W,H:landHeight,lead:1,night:dark,tx:0,time,q:max(0,position-1),
          pan:pan*8,trackX:inset+rail*(position+.5),baseline:landHeight,scaleWidth:rail*last,
          pixelSize:min(1.52,landHeight/74),motion:moving});
        lastTime=ms;
      }
      previous=position;
      if(!arrived||title.moving)wake();
      else if(moving&&landHeight&&chat.hidden)landTimer=setTimeout(wake,50);
    }
    let landTimer=0;
    function refresh(){
      clearTimeout(landTimer);
      if(reduced.matches)arrived=true;
      syncMedia();dirty=true;wake();
    }
    document.addEventListener('visibilitychange',refresh);
    window.addEventListener('pageshow',refresh);
    window.addEventListener('pagehide',stop);
    window.addEventListener('chat:resize',refresh);
    reduced.addEventListener('change',refresh);
    new ResizeObserver(fit).observe(stage);
    if(!position||position===last)title.start();
    fit();
  }
  return {home,chat};
})();
