/* Demo state lives on the case page. Miniatures elsewhere use their own
   defaults. A chapter can request a view before the model has loaded. */
window.Studio=(()=>{
  'use strict';
  const q=s=>document.querySelector(s);
  const input=q('#chat input'), chat=q('#chat'), wrap=q('.cs-chat-wrap'), toggle=q('.ask-aiden');
  function ask(open,focus=true){
    toggle.setAttribute('aria-expanded',String(open));
    wrap.hidden=!open;
    if(open){if(focus)input.focus();return}
    chat.classList.remove('open');
    document.documentElement.classList.remove('chat-open');
    if(focus)toggle.focus({preventScroll:true});
  }
  toggle.addEventListener('click',()=>ask(wrap.hidden));
  q('.chat-close').addEventListener('click',()=>ask(false));
  document.addEventListener('keydown',e=>{if(!wrap.hidden&&e.key==='Escape'){e.preventDefault();ask(false)}});
  function away(e){if(!wrap.hidden&&!wrap.contains(e.target)&&!toggle.contains(e.target))ask(false,false)}
  document.addEventListener('pointerdown',away);
  document.addEventListener('focusin',away);
  const keys=[...document.querySelectorAll('[data-part]')];
  const parts=new Map(keys.map(b=>[b.dataset.part,b]));
  function switchTo(next){
    for(const btn of keys){
      const on=btn===next;
      btn.setAttribute('aria-pressed',String(on));
      document.getElementById(btn.getAttribute('aria-controls')).hidden=!on;
    }
    document.dispatchEvent(new CustomEvent('studio:part',{detail:next.dataset.part}));
  }
  function route(behavior='auto'){
    const btn=parts.get(location.hash.slice(1));
    if(btn)switchTo(btn);
    else if(location.hash!=='#demo')return;
    else if(keys.length)switchTo(keys[0]);
    const demo=q('#demo');
    if(!demo.matches('.live .exhibit')){
      demo.scrollIntoView({block:'start',behavior});return;
    }
    // Start on a whole line of the introduction where space permits.
    // On shorter screens keep the controls in reach below the model.
    const position=el=>Math.round(scrollY+el.getBoundingClientRect().top);
    const bottom=scrollY+q('.console').getBoundingClientRect().bottom;
    const start=Math.max(0,Math.ceil(bottom+12-innerHeight));
    const ceiling=q('.cs-head').offsetHeight+10;
    const steps=[0,...['.cs-tag','h1','.cs-sub','#demo'].map(s=>position(q(s))-ceiling)].sort((a,b)=>a-b);
    const offset=steps.find(y=>y>=start)??steps.at(-1);
    scrollTo({top:Math.max(0,offset),behavior});
  }
  for(const btn of keys)btn.addEventListener('click',()=>{
    switchTo(btn);history.replaceState(null,'','#'+btn.dataset.part);
  });
  document.querySelectorAll('.retry,.demo-jump').forEach(a=>a.addEventListener('click',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);
    route(matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth');
    if(keys.length)keys.find(b=>b.getAttribute('aria-pressed')==='true')?.focus({preventScroll:true});
  }));
  addEventListener('hashchange',()=>route());
  // Fonts and the shared renderer can move the anchor after the first layout.
  const initial=location.hash;
  // Select the direct-linked activity before its controls and frame mount.
  if(parts.has(initial.slice(1)))switchTo(parts.get(initial.slice(1)));
  if(initial==='#demo'||parts.has(initial.slice(1))){
    let moved=false;
    const takeOver=()=>{moved=true};
    const types=['wheel','pointerdown','keydown','touchstart'];
    types.forEach(t=>addEventListener(t,takeOver,{passive:true}));
    document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      types.forEach(t=>removeEventListener(t,takeOver));
      if(moved||initial!==location.hash||performance.getEntriesByType('navigation')[0]?.type==='back_forward')return;
      route();
    })));
  }
  return {
    state:{},action:null,refresh:null,
    show(action){this.action=action;this.refresh?.(action)},
    paint(){this.refresh?.()},
    track(input){
      const f=(Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min));
      input.style.setProperty('--track',(f*100)+'%');
    },
    // Pair the model's viewing angles with the corresponding activity.
    linkViews(views){
      const jump=q('.demo-jump'),label=jump.firstChild;
      const select=part=>{
        const [action,name]=views[part];
        label.textContent=name;
        jump.hash=part;
        if(this.action!==action)this.show(action);
      };
      this.onPart(select);
      this.onView(id=>{
        const part=Object.keys(views).find(k=>views[k][0]===id);
        if(part)switchTo(parts.get(part));
      });
    },
    onView(fn){document.addEventListener('studio:view',e=>fn(e.detail))},
    onPart(fn){document.addEventListener('studio:part',e=>fn(e.detail))}
  };
})();
