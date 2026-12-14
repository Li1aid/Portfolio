/* Only the active miniature uses WebGL. */
(()=>{
  if(document.documentElement.classList.contains('motion-site'))return;
  const cards=[...document.querySelectorAll('[data-work]')];
  let current,live,timer;
  const selected=()=>current&&({
    key:current.dataset.work,title:current.querySelector('.title').textContent,
    href:current.querySelector('a').getAttribute('href')
  });
  function clear(){
    clearTimeout(timer);
    if(live)live.classList.remove('live');
    live=null;Gallery.reset();
  }
  function paint(){
    if(Viewer.open||!current)return;
    const state=Gallery.availability(current.dataset.work);
    if(state!=='ready'){
      if(live)clear();return;
    }
    live=current.querySelector('.object');
    const w=live.clientWidth;
    live.classList.add('live');
    Viewer.place(live,w);
    Gallery.bind(current.dataset.work,live,'home');Gallery.display(w);
  }
  Viewer.init({selected,update:paint,restore(){clear();current=null}});
  for(const card of cards){
    const a=card.querySelector('.object'),key=card.dataset.work;
    a.addEventListener('pointerenter',e=>{
      if(Viewer.open||e.pointerType!=='mouse'||navigator.connection?.saveData)return;
      clear();current=card;
      timer=setTimeout(()=>{Gallery.request(key);paint()},110);
    });
    a.addEventListener('pointerleave',()=>{
      if(!Viewer.open&&current===card&&!a.classList.contains('turning')){clear();current=null}
    });
    a.addEventListener('click',e=>{
      if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||Gallery.availability(key)==='unavailable')return;
      e.preventDefault();
      clear();current=card;Gallery.request(key,true);Viewer.inspect();
    });
  }
  new ResizeObserver(()=>{if(live)paint()}).observe(document.querySelector('main'));
})();
