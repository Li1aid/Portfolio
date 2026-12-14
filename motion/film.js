/* Six seconds per work. Queue just the next shot, in the order the work
   appears on the page. An unavailable codec leaves all the stills navigable. */
'use strict';
window.AYFilm=function({k,projects,ids,icon,reduced,onPause,onPick}){
  const root=document.createElement('section');
  const seconds=6, count=ids.length;
  const path=(i,ext)=>MiniKit.asset('motion/reel/'+ids[i]+ext);
  const pad=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const trigger=k.querySelector('.f-reel');
  const background=Array.from(k.children);
  root.className='film';root.hidden=true;root.id='reel';
  root.setAttribute('aria-label','Project reel');root.setAttribute('aria-modal','true');
  root.setAttribute('role','dialog');
  root.innerHTML=`
    <div class="film-stage">
      ${[0,1].map(()=>`<div class="film-clip" hidden><img alt=""><video playsinline muted preload="auto" disablepictureinpicture></video></div>`).join('')}
      <button type="button" class="film-screen" aria-label="Pause"></button>
    </div>
    <button type="button" class="film-close" aria-label="Close reel">${icon('close')}</button>
    <div class="film-bar">
      <button type="button" class="film-toggle" aria-label="Pause">${icon('pause')}</button>
      <div class="film-scrub">
        <div class="film-track">${projects.map(p=>`<i><span></span></i>`).join('')}</div>
        <input type="range" aria-label="Reel progress" min="0" max="${seconds*count}" step=".02" value="0">
        <output hidden></output>
      </div>
      <span class="film-clock"></span>
      <div class="film-nav">
        <button type="button" aria-label="Previous project">${icon('next')}</button>
        <button type="button" aria-label="Next project">${icon('next')}</button>
      </div>
      <a class="film-open"><span></span></a>
    </div>`;
  k.append(root);trigger.setAttribute('aria-controls',root.id);
  const find=s=>root.querySelector(s);
  const surface=find('.film-stage'),toggle=find('.film-toggle'),screen=find('.film-screen');
  const close=find('.film-close'),jump=find('.film-open'),time=find('.film-clock');
  const slider=find('input'),tip=find('output'),tracks=[...root.querySelectorAll('.film-track span')];
  const clips=[...root.querySelectorAll('.film-clip')].map(el=>({
    el,video:el.querySelector('video'),img:el.querySelector('img'),index:-1
  }));
  let active=null,playing=false,seeking=false,frame=0,fadeOut,fadeIn,seen=false;
  function update(t){
    if(!active||root.hidden)return;
    const i=active.index;
    const absolute=i*seconds+Math.min(seconds,t);
    const label=pad(absolute)+' / '+pad(count*seconds);
    if(time.textContent!==label)time.textContent=label;
    if(!seeking)slider.value=absolute;
    slider.setAttribute('aria-valuetext',projects[i].title+' '+label);
    tracks[i].style.transform='scaleX('+Math.min(1,t/seconds)+')';
  }
  function sync(){
    frame=0;
    if(root.hidden||!active)return;
    if(!seeking)update(active.video.currentTime);
    if(playing&&!document.hidden)frame=requestAnimationFrame(sync);
  }
  function play(on){
    if(!active)return;
    const clip=active;
    playing=!!on&&!clip.video.error;
    if(playing){
      clip.video.play().catch(e=>{
        if(active===clip&&e.name!=='AbortError')play(false);
      });
    }else clip.video.pause();
    toggle.innerHTML=icon(playing?'pause':'play');
    for(const el of [toggle,screen])el.setAttribute('aria-label',playing?'Pause':'Play');
    cancelAnimationFrame(frame);frame=requestAnimationFrame(sync);
  }
  function load(clip,i){
    if(clip.index===i)return;
    const {video,img}=clip;
    clip.index=i;video.classList.remove('k-buffered');
    img.src=path(i,'.webp');video.src=path(i,'.mp4');
    video.muted=true;
  }
  function seek(clip,t){
    try{clip.video.currentTime=Math.min(seconds-.042,Math.max(0,t))}
    catch{clip.video.addEventListener('loadedmetadata',()=>{if(clip===active)seek(clip,t)},{once:true})}
  }
  function select(i,t=0,dir=0){
    i=(i+count)%count;
    if(active?.index===i){seek(active,t);update(t);return}
    const prev=active;
    const next=clips.find(c=>c.index===i)||clips.find(c=>c!==prev);
    load(next,i);prev?.video.pause();
    fadeIn?.cancel();fadeOut?.cancel();
    active=next;
    next.el.hidden=false;next.el.style.zIndex='1';
    if(prev){
      prev.el.style.zIndex='0';
      if(dir&&!seeking&&!reduced.matches){
        const opt={duration:545,easing:'cubic-bezier(.69,0,.16,1)',fill:'both'};
        fadeIn=next.el.animate([
          {clipPath:dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',transform:'translateX('+dir*8+'%) scale(1.09)'},
          {clipPath:'inset(0 0 0 0)',transform:'none'}],opt);
        fadeOut=prev.el.animate([{transform:'none'},{transform:'translateX('+dir*-8+'%) scale(1.08)'}],opt);
        fadeOut.onfinish=()=>{if(prev!==active)prev.el.hidden=true};
      }else prev.el.hidden=true;
    }
    const p=projects[i];
    jump.href=p.href;jump.firstElementChild.textContent=p.title;
    jump.setAttribute('aria-label','Open '+p.title);
    tracks.forEach((track,n)=>{track.style.transform='scaleX('+(n<i?1:0)+')'});
    if(t||next.video.currentTime)seek(next,t);
    update(t);play(playing);
  }
  for(const clip of clips){
    const {video}=clip;
    video.onloadeddata=()=>video.classList.add('k-buffered');
    video.onended=()=>{if(clip===active&&!seeking)select(clip.index+1,0,1)};
    video.onseeked=()=>{if(clip===active&&!seeking)update(video.currentTime)};
    video.onerror=()=>{if(clip===active)play(false)};
    video.ontimeupdate=()=>{
      if(active!==clip||seeking||video.currentTime<seconds*.48||!playing||navigator.connection?.saveData)return;
      load(clips.find(c=>c!==active),(active.index+1)%count);
    };
  }
  function dismiss(pick=false){
    if(root.hidden)return;
    const i=active.index;
    play(false);active=null;seeking=false;seen=false;
    root.hidden=true;cancelAnimationFrame(frame);
    clips.forEach(c=>c.el.hidden=true);
    for(const el of background)el.inert=false;
    onPause(false);
    if(pick)onPick(i);
  }
  function open(index){
    if(!root.hidden)return;
    onPause(true);
    for(const el of background)el.inert=true;
    root.hidden=false;
    playing=true;
    select(index);
    close.focus({preventScroll:true});
    if(!reduced.matches)root.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)'}],
      {duration:570,easing:'cubic-bezier(.68,0,.16,1)'});
  }
  close.onclick=()=>dismiss();
  screen.onclick=toggle.onclick=()=>play(!playing);
  const step=dir=>select(active.index+dir,0,dir);
  find('.film-nav button:first-child').onclick=()=>step(-1);
  find('.film-nav button:last-child').onclick=()=>step(1);
  jump.onclick=e=>{
    if(e.metaKey||e.shiftKey||e.altKey||e.ctrlKey||e.button||!window.AYRoute)return;
    e.preventDefault();const {index,el}=active;
    AYRoute.film(jump,ids[index],el);
    dismiss(true);
  };
  const stopAt=t=>Math.min(count-1,Math.floor(t/seconds));
  slider.onpointerdown=()=>{seeking=true;active.video.pause()};
  slider.oninput=()=>{
    const t=Number(slider.value),i=stopAt(t);
    select(i,t-i*seconds);
    if(seeking)active.video.pause();
  };
  slider.onpointermove=e=>{
    const r=slider.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
    tip.hidden=false;tip.style.left=(100*x)+'%';
    tip.textContent=projects[stopAt(x*count*seconds)].title;
  };
  slider.onpointerleave=()=>tip.hidden=true;
  const resume=()=>{if(seeking){seeking=false;play(playing)}};
  slider.onpointercancel=slider.onchange=slider.onpointerup=slider.onblur=resume;
  window.addEventListener('keydown',e=>{
    if(root.hidden||e.defaultPrevented)return;
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();dismiss();return}
    if(e.key==='Tab'){
      if(e.shiftKey&&document.activeElement===screen){e.preventDefault();jump.focus()}
      else if(!e.shiftKey&&document.activeElement===jump){e.preventDefault();screen.focus()}
      return;
    }
    if(e.code==='Space'){e.preventDefault();play(!playing);return}
    if(e.target===slider)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(root.hidden)return;
    if(document.hidden){seen=playing;play(false)}
    else if(seen){seen=false;play(true)}
  });
  addEventListener('pagehide',()=>dismiss());
  return {open};
};
