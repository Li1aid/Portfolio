/* A local, scrubbable lighting performance. The controller and the shader
   advance on the same clock. Captured frames stay in this page only. */
P.mount('proto',root=>{
  'use strict';
  const chapters=[['harbour','Sydney Harbour'],['sails','Opera House sails'],['bridge','Harbour Bridge'],['tower','Sydney Tower Eye'],['drones','Drone bloom']];
  const secondsPerScene=8,length=chapters.length*secondsPerScene;
  const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  root.innerHTML=`
    <div class="vv-player">
      <canvas width="860" height="245" aria-hidden="true"></canvas>
      <div class="vv-display">
        <div><span class="vv-scene"></span><strong></strong></div>
        <button type="button" class="vv-play">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4 20 12 7 20Z"/><path d="M6 4H10V20H6ZM14 4H18V20H14Z"/></svg>
        </button>
      </div>
      <input type="range" min="0" max="${length}" step=".1" value="0" aria-label="Light show position">
      <div class="vv-clock"><span>0:00</span><span>${fmt(length)}</span></div>
    </div>
    <div class="vv-album">
      <button class="soft vv-camera" type="button">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="M3 7H7L9 4H15L17 7H21Q22 7 22 8V19Q22 20 21 20H3Q2 20 2 19V8Q2 7 3 7Z"/><circle cx="12" cy="13" r="4"/></svg>
        Capture
      </button>
      <div class="vv-strip"><p>Save a view of the harbour.</p></div>
    </div>
    <dialog class="vv-picture" aria-labelledby="vv-caption">
      <header><b id="vv-caption"></b><button type="button" aria-label="Close photograph" autofocus>×</button></header>
      <img alt="">
      <footer><button type="button">Remove</button><a download>Save PNG ↓</a></footer>
    </dialog>`;
  const $=s=>root.querySelector(s),seek=$('input'),toggle=$('.vv-play'),heading=$('strong'),sceneLabel=$('.vv-scene'),clock=$('.vv-clock span');
  const canvas=$('canvas'),ctx=canvas.getContext('2d'),camera=$('.vv-camera'),strip=$('.vv-strip'),popup=$('dialog');
  const panorama=document.documentElement.classList.contains('wide-project')&&document.querySelector('.mx-stage');
  const show=Studio.state.show={position:0,seeking:false,playing:!P.reduce&&!panorama,length,secondsPerScene};
  let autoplay=false;

  let inspector,bar;
  let chapter=-1,painted=-1,playingBefore=false,photo,shotId=0,playAfterSeek=false;
  function points(){
    const t=show.position,w=canvas.width,h=canvas.height;
    if(painted===t)return;
    painted=t;ctx.clearRect(0,0,w,h);
    ctx.fillStyle=P.ink;
    for(let i=0;i<87;i++){
      const u=i/86,x=u*w;
      for(let j=0;j<7;j++){
        const k=(j-3),a=u*2*Math.PI;
        let shape;
        switch(chapter){
          case 0:shape=Math.sin(a*1.65+t*.74+k*.19)*27+k*5.5;break;
          case 1:shape=Math.abs(Math.sin(2*a-t*.62+k*.065))*-62+30+k*6;break;
          case 2:shape=89*(2*u-1)**2-53+k*7+Math.cos(3*a-t*2)*4;break;
          case 3:shape=Math.sin(4*a+.3*t+k*.14)*7+Math.min(1,Math.abs(u-.5)*3.1)*(10+k*11)-4;break;
          default:shape=Math.cos(a*3+t*.68+k*.29)*24+k*13*Math.sin(a*1.5-t*.81);
        }
        const y=h*.36+shape;
        ctx.globalAlpha=.18+.66*(.5+.5*Math.sin(2.6*a+k*.24-1.4*t));
        ctx.beginPath();ctx.arc(x,y,2.1+ctx.globalAlpha*.72,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
  }
  function syncDock(){
    if(!bar||!inspector.open)return;
    const control=bar.querySelector('button'),slider=bar.querySelector('input');
    control.dataset.playing=toggle.dataset.playing;
    control.setAttribute('aria-label',toggle.getAttribute('aria-label'));
    slider.value=seek.value;
    slider.setAttribute('aria-valuetext',seek.getAttribute('aria-valuetext'));
    Studio.track(slider);
    const stamp=bar.querySelector('span'),current=clock.textContent+' / '+fmt(length);
    if(stamp.textContent!==current)stamp.textContent=current;
  }
  function play(on){
    autoplay=false;
    show.playing=on;
    show.onTransport?.();
    toggle.dataset.playing=String(on);
    toggle.setAttribute('aria-label',on?'Pause light show':show.position===length?'Replay light show':'Play light show');syncDock();
  }
  function render(next,fromModel=false){
    show.position=Math.max(0,Math.min(next,length));
    const idx=Math.min(chapters.length-1,Math.floor(show.position/secondsPerScene));
    if(idx!==chapter){
      chapter=idx;
      const [id,name]=chapters[idx];
      heading.textContent=name;sceneLabel.textContent='Scene 0'+(idx+1)+' / 0'+chapters.length;
      if(!fromModel)Studio.show(id);
    }
    const t=fmt(show.position);
    if(clock.textContent!==t)clock.textContent=t;
    seek.value=show.position;
    seek.setAttribute('aria-valuetext',chapters[idx][1]+', '+Math.floor(show.position)+' seconds');
    Studio.track(seek);syncDock();
    if(!inspector?.open)points();
    Studio.paint();
    if(show.position>=length)play(false);
  }
  toggle.addEventListener('click',()=>{
    if(show.position>=length)render(0);
    play(!show.playing);
  });
  function wireSlider(control){
    control.addEventListener('pointerdown',()=>{playAfterSeek=show.playing;show.seeking=true;play(false)});
    control.addEventListener('input',()=>{
      const target=Number(control.value);
      if(!show.seeking)play(false);
      render(target);
    });
    control.addEventListener('blur',end);
  }
  wireSlider(seek);
  function end(){if(!show.seeking)return;show.seeking=false;play(playAfterSeek&&show.position<length)}
  window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
  Studio.onView(id=>{
    const i=chapters.findIndex(c=>c[0]===id);
    if(i>=0&&i!==chapter){play(false);render(secondsPerScene*i,true)}
  });
  const exhibit=document.querySelector('.exhibit');
  function sync(){
    camera.disabled=exhibit.dataset.cover!=='model'||!document.querySelector('#study-view canvas');
    $('p').textContent=camera.disabled?(exhibit.hasAttribute('data-loading')?'Loading the harbour…':'Capture unavailable on this device.'):'Save a view of the harbour.';
  }
  new MutationObserver(sync).observe(exhibit,{attributes:true,attributeFilter:['data-cover']});
  function inspect(button){
    const pic=button.querySelector('img');
    photo=button;playingBefore=show.playing;play(false);
    $('#vv-caption').textContent=pic.alt;$('dialog img').src=pic.src;$('dialog img').alt=pic.alt;
    $('dialog a').href=pic.src;$('dialog a').download=button.dataset.name;
    popup.showModal();
  }
  // The enlarged model uses the same playhead and album.
  document.addEventListener('DOMContentLoaded',()=>{
    inspector=document.querySelector('#model-inspector');
    bar=P.h('div',{class:'desk vv-dock',role:'group','aria-label':'Light show'},inspector);
    const transport=toggle.cloneNode(true),slider=seek.cloneNode(true),save=camera.cloneNode(true);
    const stamp=P.h('span',{'aria-hidden':'true'});
    save.disabled=false;save.className='vv-dock-shot';transport.className='vv-dock-play';
    save.setAttribute('aria-label','Capture this view');save.title='Capture this view';
    save.replaceChildren(save.querySelector('svg'));
    bar.append(transport,slider,stamp,save);wireSlider(slider);
    transport.onclick=()=>toggle.click();save.onclick=takePhoto;
    const monitor=()=>{
      const hide=inspector.querySelector('#model-actions').hidden;
      if(bar.hidden!==hide)bar.hidden=hide;
      if(!inspector.open)points();
      syncDock();
    };
    new MutationObserver(monitor).observe(inspector,{attributes:true,subtree:true,attributeFilter:['open','hidden']});
    monitor();
    P.loop(inspector,dt=>{if(inspector.open&&!bar.hidden)advance(dt)});
  });
  function takePhoto(){
    const src=Gallery.snapshot(0,show.backdrop);if(!src)return;
    const button=P.h('button',{type:'button','data-name':'Vivid-'+chapters[chapter][0]+'-'+(++shotId)+'.png'});
    P.h('img',{src,alt:chapters[chapter][1]+' · '+fmt(show.position)},button);
    button.title='Open '+button.querySelector('img').alt;
    button.onclick=()=>inspect(button);
    strip.prepend(button);$('p').hidden=true;
    if(strip.childElementCount>5)strip.lastElementChild.previousElementSibling.remove();
    inspect(button);
  }
  camera.addEventListener('click',takePhoto);
  $('dialog header button').onclick=()=>popup.close();
  $('dialog footer button').onclick=()=>{
    photo.remove();$('p').hidden=!!strip.querySelector('button');popup.close();(inspector?.open?bar.querySelector('.vv-dock-shot'):camera).focus({preventScroll:true});
  };
  popup.addEventListener('close',()=>{photo=null;play(playingBefore)});
  popup.addEventListener('click',e=>{if(e.target===popup)popup.close()});
  // Only one of the three views can advance the playhead at a time.
  show.cue=(position,run=false)=>{render(position);play(run&&position<length)};
  render(0);play(show.playing);sync();
  let seen=false,pendingTime=0;
  autoplay=!!panorama&&!P.reduce;
  new IntersectionObserver(([e])=>{
    seen=e.isIntersecting;
    // A visitor who skips the panorama gets a moving model. An explicit
    // pause or shot selection above always wins over this first preview.
    if(autoplay&&e.intersectionRatio>=.5)play(true);
  },{threshold:[0,.5]}).observe(exhibit);
  function advance(dt){
    if(!show.playing||document.hidden){pendingTime=0;return}
    pendingTime+=dt;
    if(pendingTime<30)return;
    render(show.position+pendingTime/1000);
    pendingTime=0;
  }
  P.loop(exhibit,dt=>{if(!inspector?.open&&seen)advance(dt)});
  if(panorama)P.loop(panorama,dt=>{if(!inspector?.open&&!seen)advance(dt)});
});
