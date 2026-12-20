/* The project keeps its original opener and working prototype.
   Each project script composes the remaining chapters from these live elements. */
if(document.documentElement.classList.contains('wide-project'))window.AYStory=compose=>{
  'use strict';
  const q=(selector,root=document)=>root.querySelector(selector);
  const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const clamp=x=>Math.max(0,Math.min(1,x));
  const el=(tag,cls,html='')=>{
    const n=document.createElement(tag);n.className=cls;if(html)n.innerHTML=html;return n;
  };
  const body=document.body,key=body.dataset.film,main=q('main'),header=q('.cs-head');
  const intro=q('.mx-opening'),hero=q('.cs-hero'),old=hero.closest('.workroom')||hero;
  const model=q('figure.exhibit'),desk=q('#proto'),tools=q('.workbench')||desk;
  const photos=q('main>.cs-shots'),archive=q('main>.archive');
  const site=q('.cs-cta .cs-link,.cs-sec .cs-link');
  const notes=el('details','detail-notes','<summary>Project notes</summary>');
  const chapters=el('div','story-book');
  const nav=el('nav','chapter-nav');
  nav.setAttribute('aria-label','Project sections');
  const sessions=[],updates=[];
  function visit(target){
    target.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
  }
  function chapter(node,id,name,bg,ink){
    const a=el('a','');a.textContent=name;a.href='#'+id;
    a.addEventListener('click',e=>{
      if(e.metaKey||e.altKey||e.shiftKey||e.ctrlKey||e.button!==0)return;
      e.preventDefault();visit(node);
      history.replaceState(null,'',a.hash);
    });
    node.id=id;node.dataset.chapter=name;
    if(!node.hasAttribute('aria-label')&&!node.hasAttribute('aria-labelledby'))node.setAttribute('aria-label',name);
    if(!sessions.length)node.setAttribute('data-first-chapter','');
    nav.append(a);sessions.push({node,a,bg,ink});return node;
  }
  function panel(cls,html=''){
    const section=el('section',cls,html);
    chapters.append(section);return section;
  }
  function watch(node,fn){
    updates.push({node,fn});
  }
  function inspect(part,label,cls='',image=null){
    const b=el('button','study-photo '+cls,'<img width="1600" height="1280" loading="lazy" decoding="async" alt=""><span>View in 3D</span>');
    if(image)q('img',b).replaceWith(image);
    else q('img',b).src=MiniKit.asset('motion/details/'+key+'-'+part+'.webp');
    b.setAttribute('aria-label','View '+label+' in 3D');b.setAttribute('aria-haspopup','dialog');b.type='button';
    b.onclick=()=>Studio.inspectDetail(part);
    const ready=()=>{b.disabled=Gallery.availability(key)!=='ready'};
    Gallery.change(ready);ready();return b;
  }
  // Keep the original forms, canvases, inputs and tabs alive, including
  // their keyboard, deep-link and full-screen behaviour.
  if(site){site.target='_blank';site.rel='noopener';site.className='detail-site'}
  notes.append(q('.cs-meta'));
  for(const part of all('main>.cs-sec,main>.cs-shots[data-notes]')){
    part.classList.remove('mx-reveal','mx-seen');notes.append(part);
  }
  for(const item of [tools,model,photos,archive,old])if(item){
    if(item.id==='demo')item.removeAttribute('id');
    item.classList.remove('mx-reveal','mx-seen');
  }
  const title=q('h1',hero);
  title.classList.add('case-title');
  intro.before(title);intro.after(chapters);
  body.classList.add('has-story');header.insertBefore(nav,q('.cs-tools'));
  compose({el,q,all,clamp,chapter,panel,inspect,key,desk,model,tools,photos,archive,site,notes,chapters,watch,visit,reduced});
  old.hidden=true;
  if(photos&&!chapters.contains(photos)&&!notes.contains(photos))notes.append(photos);
  const links=el('div','detail-links');
  if(site&&!chapters.contains(site))links.append(site);
  if(archive&&archive.isConnected&&!chapters.contains(archive))links.append(archive);
  const services = q('main > .service-link');
  if (services) links.append(services);
  links.append(notes);chapters.append(links);
  const end=q('.cs-end');
  end.classList.remove('mx-reveal','mx-seen');
  const back=el('a','up-page','Back to top');
  intro.id='opening';back.href='#opening';
  back.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    e.preventDefault();visit(intro);history.replaceState(null,'','#opening');
  };
  q('.cs-back',end).after(back);
  const next=q('.cs-big',end);
  next.setAttribute('aria-label','Next project, '+q('span',next).textContent);
  let frame=0,selected=-1;
  // Keep the same chapter and, for a pinned scene, the same point in
  // the film when the phone rotates. Browser chrome only changes height.
  const handheld=document.documentElement.classList.contains('phone-site');
  const stage=q('.mx-stage',intro);
  const stops=[intro,...sessions.map(s=>s.node).filter(n=>!intro.contains(n)),links,end].reverse();
  let width=innerWidth,place;
  function preserve(rect){
    const screen=stage.clientHeight;
    const length=r=>r.height>screen*1.35?r.height-screen:r.height;
    if(width!==innerWidth&&place){
      const {node,at}=place,box=rect(node);
      const target=scrollY+box.top+length(box)*at;
      scrollTo({top:target,behavior:'instant'});
      width=innerWidth;
      return true;
    }
    const node=stops.find(n=>rect(n).top<=1)||intro;
    const box=rect(node);
    place={node,at:clamp(-box.top/Math.max(1,length(box)))};
    return false;
  }
  function draw(){
    frame=0;
    const h=innerHeight;
    const pos=new Map();
    const rect=node=>{
      if(!pos.has(node))pos.set(node,node.getBoundingClientRect());
      return pos.get(node);
    };
    if(handheld&&preserve(rect))pos.clear();
    const rects=sessions.map(s=>rect(s.node));
    const boxes=updates.map(s=>rect(s.node));
    for(let j=0;j<rects.length;j++){
      const d=reduced.matches?0:clamp(rects[j].top/h);
      const enter=(d*d).toFixed(4);
      const s=sessions[j];
      if(s.enter!==enter){
        s.node.style.setProperty('--entry',enter);
        s.enter=enter;
      }
    }
    let i=0;
    for(let j=1;j<rects.length;j++)if(rects[j].top<=h*.205)i=j;
    if(i!==selected){
      selected=i;
      const {bg,ink}=sessions[i];
      header.style.setProperty('--chapter-bg',bg);
      header.style.setProperty('--chapter-ink',ink);
      sessions.forEach(({a},j)=>j===i?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    }
    for(let j=0;j<updates.length;j++){
      const r=boxes[j];
      if(r.top>h*1.32||r.bottom<-h*.32)continue;
      updates[j].fn({progress:clamp((h-r.top)/(h+r.height)),pin:clamp(-r.top/Math.max(1,r.height-h)),
        top:r.top,h,height:r.height,reduced:reduced.matches});
    }
  }
  function wake(){if(!frame)frame=requestAnimationFrame(draw)}
  addEventListener('scroll',wake,{passive:true});
  addEventListener('resize',wake);
  addEventListener('pageshow',wake);
  reduced.addEventListener('change',wake);
  new ResizeObserver(wake).observe(chapters);
  draw();
};
