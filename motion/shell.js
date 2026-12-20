/* Both stages and the work index use the same project titles, links, order and renders. */
(()=>{
  'use strict';
  const html=document.documentElement;
  if(!html.classList.contains('motion-site'))return;
  const one=(q,el=document)=>el.querySelector(q);
  const all=(q,el=document)=>Array.from(el.querySelectorAll(q));
  const reduced=Gallery.reduced;
  const phone=html.classList.contains('phone-site');
  const isGrid=!one('#tl-root');
  // Replay the opening on refresh. Direct links and browser Back still use
  // the project and exact scroll position saved by the horizontal gallery.
  if(history.state?.ayRestore){
    const {ayRestore,...saved}=history.state;
    history.replaceState(saved,'');
  }else if(!phone&&!isGrid&&performance.getEntriesByType('navigation')[0]?.type==='reload'){
    const {ayKey,ayPosition,ayHome,...state}=history.state||{};
    history.replaceState(state,'','#start');
  }
  const roles={
    lightwell:'3D walkthrough',
    colab:'Learning platform',gyn:'Research dashboard',chunks:'English flashcards',portfolio:'Creative coding'
  };
  const projects=all(isGrid?'[data-work]':'#tl-world .clip').map(el=>{
    const key=el.dataset.model||el.dataset.work;
    const img=one('img',el),a=isGrid?one('a.title',el):el;
    const title=isGrid?a.textContent:el.firstElementChild.textContent;
    return {key,title,href:a.getAttribute('href'),alt:img.alt||title,
      small:img.getAttribute('src'),image:MiniKit.asset('Assets/mini/'+key+'.webp'),role:roles[key]};
  });
  const logo=one('#tl-name svg, .signature svg').outerHTML;
  const ids=projects.map(el=>el.key);
  const icons={
    next:'M4 12h16m-7-7 7 7-7 7',down:'M12 3v18m-7-7 7 7 7-7',out:'M5 19 19 5M6 5h13v13',
    grid:'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h6v6h-6z',list:'M3 5h18M3 12h18M3 19h18',
    time:'M3 7h11M3 10h11m-3 5h10m-10 3h10M9 3v18',
    orbit:'M2 12c0-4 20-4 20 0S2 16 2 12ZM12 2c4 0 4 20 0 20s-4-20 0-20Z',
    pause:'M9 5v14m6-14v14',play:'M7 5v14l12-7Z',close:'M5 5l14 14M19 5 5 19',
    drag:'M4 12h16m-5-5 5 5-5 5M9 7l-5 5 5 5',around:'M18 4v5h-5M6 20v-5h5M4 11a8 8 0 0 1 14-3M20 13a8 8 0 0 1-14 3'
  };
  function icon(name){return `<svg class="k-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`}
  const k=document.createElement('div');k.id='kinetic';
  const names=['start',...ids,'contact'];
  k.className=isGrid?'k-index':'k-flow';
  k.innerHTML=`
    <header class="k-head">
      <a class="k-logo" href="index.html" data-stop="0" aria-label="Aiden Yang, home">${logo}</a>
    </header>
    <div class="k-stage"${isGrid?' role="main"':''}>
      ${isGrid?`
      <section class="k-work" aria-labelledby="k-title" inert>
        <div class="k-workhead">
          <h1 id="k-title">Selected work</h1>
          <div class="k-views" aria-label="View" role="group">
            <button type="button" data-layout="gallery" aria-pressed="true">${icon('grid')} Gallery</button>
            <button type="button" data-layout="index" aria-pressed="false">${icon('list')} List</button>

          </div>
        </div>
        <div class="k-collection">
        ${projects.map((p,i)=>`<div class="k-slot" data-id="${p.key}" style="--n:${i}">
          <article class="k-card">
            <a class="k-jump" href="${p.href}" aria-label="Open ${p.title}, ${p.role}">
              <div class="k-object"><img src="${p.small}" srcset="${p.small} 620w, ${p.image} 1240w" sizes="23vw" width="620" height="400" decoding="async" alt="${p.alt}" draggable="false"></div>
              <h2><span>${p.title}</span></h2>
              <p>${p.role}</p>
            </a>
            <button type="button" class="k-inspect" aria-label="Inspect ${p.title} in 3D" title="Inspect in 3D">${icon('orbit')}</button>
          </article></div>`).join('')}
        </div>
      </section>
      `:''}
    </div>
    ${isGrid?`<div class="k-foot"><div class="k-middline">
      <a href="index.html">${icon('next')} Back to work</a>
      <div class="k-options"><a href="resume.pdf" target="_blank" rel="noopener">Résumé ${icon('out')}</a></div>
    </div></div>`:''}
    <button type="button" class="k-ask" aria-controls="k-chat" aria-expanded="false">${AidenChat.bubble}Ask AI</button>
    <div id="k-chat" hidden></div>
  `;
  document.body.prepend(k);
  // A fresh visit to #start replays the signature with the opening type.
  // Returning to a project skips the entrance.
  if(isGrid||reduced.matches||location.hash&&location.hash!=='#start')k.classList.add('arrived');
  const els=q=>one(q,k),stage=els('.k-stage'),work=els('.k-work');
  const ask=els('.k-ask'),chat=els('#k-chat');
  chat.append(one('#chat'));
  AidenChat.mount(ask,chat,()=>isGrid||k.classList.contains('f-grid-on')?'index':k.dataset.focus);
  // The bottom edge of the stage and the top of the conversation share
  // one position. A reply can increase the available reading area once.
  const tray={height:0,change:null};
  function mountTray(){
    let frame=0,from=0,target=0,start=0;
    function set(value){
      tray.height=value;
      k.style.setProperty('--lift',value.toFixed(2)+'px');
      if(isGrid){
        const available=Math.max(1,stage.clientHeight);
        stage.style.transform='scale('+Math.max(.32,1-value/available)+')';
      }
      if(value===0&&chat.hidden)chat.classList.remove('k-departing');
      tray.change?.();
    }
    function step(now){
      const p=Math.min(1,Math.max(0,(now-start)/(target>from?465:386)));
      const curve=p*p*(3-2*p);
      const eased=1-(1-curve)*(1-p)**2;
      set(from+(target-from)*eased);
      frame=p<1?requestAnimationFrame(step):0;
    }
    function fit(){
      const open=!chat.hidden;
      chat.classList.toggle('k-departing',!open&&tray.height>0);
      k.classList.toggle('k-talking',open);
      const height=open?chat.offsetHeight:0;
      if(height===target&&!reduced.matches)return;
      cancelAnimationFrame(frame);
      from=tray.height;target=height;start=performance.now();
      if(reduced.matches||Math.abs(from-target)<.1)set(target);
      else frame=requestAnimationFrame(step);
    }
    addEventListener('chat:resize',fit);
    new ResizeObserver(fit).observe(chat);
    reduced.addEventListener('change',fit);
    addEventListener('resize',()=>{if(!chat.hidden){fit();if(isGrid)set(tray.height)}});
  }
  if(phone)AYPhone.chat(k,chat);
  else mountTray();
  if(isGrid)els('.k-options').append(ask);

  if(!isGrid){
    const flow=phone?AYPhone.home:AYFlow;
    flow({html,k,projects,ids,names,one,all,icon,els,stage,ask,chat,reduced,tray});
    return;
  }
  const trays=all('.k-slot',k),cards=all('.k-card',k),targets=all('.k-object',k);
  let layout='gallery',active,live,hoverTimer;
  function selected(){return projects[active]}
  function clear(){
    clearTimeout(hoverTimer);
    if(live!=null)targets[live].classList.remove('k-live');
    if(active!=null)cards[active].classList.remove('k-here');
    Gallery.reset();live=active=undefined;
  }
  function update(){
    if(active==null||Viewer.open||layout!=='gallery')return;
    const node=targets[active],p=projects[active];
    if(Gallery.availability(p.key)!=='ready')return;
    const w=node.offsetWidth;node.classList.add('k-live');
    live=active;Viewer.place(node,w);
    Gallery.bind(p.key,node,'home');Gallery.display(w);
  }
  Viewer.init({selected,update,restore(){
    const prev=active;clear();
    if(prev!=null){
      one('.k-inspect',cards[prev]).focus({preventScroll:!phone});
    }
  }});
  function engage(i){
    if(Viewer.open||active===i||layout!=='gallery')return;
    clear();active=i;
    cards[i].classList.add('k-here');
    if(navigator.connection?.saveData)return;
    hoverTimer=setTimeout(()=>{
      if(active!==i||Viewer.open)return;
      Gallery.request(projects[i].key);update();
    },155);
  }
  function inspect(i){
    clear();active=i;
    Gallery.request(projects[i].key,true);
    Viewer.inspect();
  }
  function leave(i){
    if(active===i&&!Viewer.open&&!targets[i].classList.contains('turning'))clear();
  }
  for(const [i,card] of cards.entries()){
    const p=projects[i];
    const a=one('.k-jump',card);
    card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')engage(i)});
    card.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')engage(i)});
    card.addEventListener('pointerleave',()=>leave(i));
    a.addEventListener('focus',()=>{if(!phone)engage(i)});a.addEventListener('blur',()=>leave(i));
    one('.k-inspect',card).onclick=()=>{Gallery.play(true);inspect(i)};
    for(const a of all('.k-jump',card))a.addEventListener('click',event=>{
      if(event.defaultPrevented||event.altKey||event.shiftKey||event.metaKey||event.ctrlKey||event.button!==0)return;
      history.replaceState(null,'','#'+p.key);
      try{sessionStorage.setItem('ay-view',layout)}catch{}
      if(!reduced.matches&&window.AYRoute){
        event.preventDefault();window.AYRoute.open(a,p.key,targets[i]);
      }
    });
  }
  function switchLayout(next,animate=true){
    if(next===layout)return;
    clear();layout=next;
    const boxes=trays.map(el=>el.getBoundingClientRect());
    work.classList.toggle('is-list',next==='index');
    all('[data-layout]',work).forEach(b=>b.setAttribute('aria-pressed',String(next===b.dataset.layout)));
    if(animate&&!reduced.matches){
      trays.forEach((el,i)=>{
        const r=el.getBoundingClientRect();
        const x=boxes[i].x-r.x,y=boxes[i].y-r.y;
        el.animate([{transform:`translate(${x}px,${y}px) scale(.8)`,opacity:0},{transform:'none',opacity:1}],
          {duration:575,easing:'cubic-bezier(.18,.85,.18,1)',delay:19*i,fill:'backwards'});
      });
    }
  }
  all('[data-layout]',k).forEach(b=>b.onclick=()=>switchLayout(b.dataset.layout));
  {
    html.classList.add('motion-overview');
    work.inert=false;work.style.visibility='visible';
    const which=ids.indexOf(location.hash.slice(1));
    try{if(which>=0&&sessionStorage.getItem('ay-view')==='index')switchLayout('index',false)}catch{}
    if(which>=0){
      const card=cards[which];card.classList.add('k-return');
      if(phone)card.scrollIntoView({block:'nearest'});
      setTimeout(()=>card.classList.remove('k-return'),1650);
    }
    addEventListener('resize',update);
    addEventListener('pageshow',e=>{if(e.persisted)clear()});
    addEventListener('keydown',e=>{
      if(e.defaultPrevented||Viewer.open||e.metaKey||e.ctrlKey||e.altKey||!chat.hidden)return;
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      const n=cards.indexOf(document.activeElement.closest('.k-card')),a=e.key==='ArrowRight'?1:-1;
      one('a',cards[n<0?(a===1?0:cards.length-1):(n+a+cards.length)%cards.length]).focus({preventScroll:!phone});
    });
    k.classList.add('k-lit');k.dataset.ready='true';
    return;
  }
})();
