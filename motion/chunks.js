'use strict';
window.ProjectOpening?.(({stage,state,find,smooth,clamp,lerp,PI,wake})=>{
  const {min,max,sin,cos,abs,exp}=Math;
  const button=find('.word-flip'),rail=find('.word-orbit');
  const words=Studio.state.printDeck;
  // Match the first three phrases and avoid touching cards of the same colour at the seam.
  const stocks=[0,1,2,0,1,2,0,1,0,2,1];
  // A portrait screen has room for two small hands of cards, above and
  // below the word. They still flip, react to a drag and deal the first three.
  const hand=[
    [-.303,-.291,-.105],[0,-.306,.066],[.303,-.283,-.109],
    [.166,-.157,.094],[-.16,-.162,-.11],
    [-.30,.124,.08],[0,.145,-.12],[.297,.119,.095],
    [.298,.258,-.09],[0,.276,.074],[-.296,.251,-.102]
  ];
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
    const b=document.createElement('button');b.className='word-card';b.type='button';
    b.dataset.stock=stocks[i%stocks.length];
    const svg=`<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${symbols[i%symbols.length]}</svg>`;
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
  const heading=find('.word-sun');
  let arrangement=false,clockOffset=0,landing=0,spaceW,spaceH;
  // The six-second film was recorded after the 1.61s entrance. Track its
  // clock during the overlap, including whichever face is turned forward.
  return {continuous:true,fit(){
    spaceW=rail.clientWidth;spaceH=rail.clientHeight;
  },draw(s){
    const clip=window.AYRoute?.previewTime?.();
    if(clip!=null){
      clockOffset=1.61+clip-s.time;
      offset=.19+.113*(1.61+clip);
      const back=clip>=.8&&clip<3.8;
      if(spun!==back){
        spun=back;button.setAttribute('aria-pressed',String(back));
        flips.forEach(card=>card.update(back?1-card.initial:card.initial));
      }
      for(const card of flips){
        const since=clip-(back ? .8 : 3.8);
        const k=since<0?0:exp(-since*(13-card.i*.71));
        card.angle=card.flip+(1-2*card.flip)*k;
      }
    }
    // Keep the 16:9 preview crop until the film has cleared, then relax
    // the orbit and type into the actual window's aspect ratio together.
    let w=s.w,h=s.h,cardScale=1;
    if(clip!=null||landing>0){
      landing=clip!=null?1:max(0,landing-s.dt/.42);
      const k=smooth(0,1,landing),height=max(s.h,s.w*9/16);
      w=lerp(s.w,height*16/9,k);h=lerp(s.h,height,k);
      cardScale=lerp(1,.28*height/min(s.w*.169,s.h*.28),k);
      heading.style.scale=landing?lerp(1,.338*height/min(s.w*.1995,s.h*.338),k):'';
    }
    const phone=document.documentElement.classList.contains('phone-site'),portrait=phone&&w<=h;
    if(phone&&!portrait){w=spaceW;h=spaceH}
    const p=s.reduce?0:s.progress,t=s.time+clockOffset,group=smooth(.14,.91,p);
    const still=s.paused||s.reduce;
    const inside=!!touching||rail.matches(':focus-within');
    if(clip==null&&!drag&&!still){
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
      const radiusX=(phone?min(.402,.372+.014*w/h):.455)+.13*away+.028*fly;
      const radiusY=(phone?.271:.29)+.024*sin(2*a)**2+.39*away+.24*fly;
      const px=side*radiusX+.006*drift-.011*s.x*depth;
      const py=-cos(a)*radiusY+.017*sin(a*2)+.008*drift-.008*s.y;
      let x=w*lerp(px,(i-1)*.277*min(1,1.75*s.h/s.w),first?group:0);
      let y=h*lerp(py,.163,first?group:0);
      let scale=cardScale*lerp((.74+.23*depth+.027*drift)*(1-.5*fly),first?1.41:.62,group);
      let tilt=(-.166*side+.142*cos(3*a)+drift*.061)*(1-group)+.025*group*(i-1);
      let barrel=-.38*side+.14*s.x+.14*drift+fly*1.36;
      let pitch=.39*cos(a)+.13*s.y+.12*drift;
      if(portrait){
        const [cx,cy,turn]=hand[i];
        const wave=sin(a*2+offset);
        const row=cy<0?-1:1;
        const bob=still?0:drift*.007;
        x=w*lerp(cx+.009*wave+(i%2?1:-1)*fly*.27,(i-1)*.303,first?group:0);
        y=h*lerp(cy+bob+row*(.123*fly+.32*away),.053,first?group:0);
        scale=lerp(.99-.34*fly,first?1.052:.74,group);
        tilt=lerp(turn+.055*wave,.059*(i-1),group);
        barrel=.13*wave+.14*s.x+fly*1.3;
        pitch=.07*drift+.11*s.y;
      }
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

// One sentence moves through the app. Scroll controls the shot, never the
// visitor's progress: all of the interactions are optional, including review.
window.AYStory?.(({el,q,all,panel,chapter,watch,clamp,site,reduced})=>{
  const paper='#fff',ink='#1d1d1f';
  const phrases=Studio.state.cards.sample[2];
  const cards=phrases.map(([en,zh,ex],index)=>({
    en:index===2?'plenty of time':en,zh:['别着急','慢慢来','时间很充裕'][index],ex,index,
    icon:q('svg',all('.word-card')[index]).outerHTML
  }));
  const ease=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
  const vary=(node,key,v)=>node.style.setProperty('--'+key,v.toFixed(4));
  const arrow='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M3 12h18m-8-8 8 8-8 8"/></svg>';
  // Captured from Chunks web's Review view with the same three sample phrases.
  const captures=['rush','time','plenty'];
  const why=panel('say-why',`
    <div class="say-billboard">
      <h2><span>Keep getting<br>stuck?</span>
          <a class="say-intro-link" href="${site.href}" target="_blank" rel="noopener">Try Chunks.</a></h2>
      <div class="say-product">
        <button class="say-device" type="button" aria-keyshortcuts="ArrowLeft ArrowRight">
          <img src="../motion/details/chunks-detail.webp?v=841321805a" alt="" width="1280" height="2160" decoding="async">
          <span class="say-screen">
            <span class="say-progress" aria-hidden="true"></span>
            <span class="say-hardware" aria-hidden="true"><b>9:41</b><i></i>
              <svg viewBox="0 0 80 18" fill="currentColor">
                <path d="M1 16V11H5V16ZM7 16V8h4v8Zm6 0V5h4v11Zm6 0V2h4v14Z"/>
                <path d="M28 6q10-10 21 0l-2.5 2.5q-8-7.5-16 0ZM32 10q6.5-6 13 0l-2.5 2.4q-4-3.5-8 0ZM36 14q2.5-2.4 5 0l-2.5 2.5Z"/>
                <rect x="54" y="3" width="23" height="12" rx="3.5" fill="none" stroke="currentColor"/>
                <rect x="56" y="5" width="19" height="8" rx="2"/><path d="M79 6q3 3 0 6Z"/>
              </svg>
            </span>
            <span class="say-samples" aria-live="polite" aria-atomic="true"></span>
          </span>
        </button>
      </div>
    </div>`);
  chapter(why,'story','Intro',paper,ink);
  const phone=q('.say-device',why),samples=q('.say-samples',phone),progress=q('.say-progress',phone);
  const sequence=[cards[1],cards[0],cards[2]];
  let showing=0;
  function deal(delta=0){
    const previous=samples.firstElementChild;
    showing=(showing+delta+sequence.length)%sequence.length;
    const {zh,en,index:phrase}=sequence[showing];
    const word=en[0].toUpperCase()+en.slice(1)+'.';
    const face=el('img','say-sample');
    face.src=`../motion/details/chunks-review-${captures[phrase]}.webp`;
    face.alt=zh+' · '+word;
    samples.replaceChildren(face);
    progress.style.setProperty('--complete',(showing+1)/sequence.length);
    phone.setAttribute('aria-label',zh+' · '+word+' Show next phrase');
    if(reduced.matches||!previous)return;
    previous.setAttribute('aria-hidden','true');
    samples.append(previous);
    const out=previous.animate([{transform:'none'},{transform:`translateX(${-delta*128}%) rotate(${-delta*15}deg)`}],
      {duration:390,easing:'cubic-bezier(.42,0,.24,1)',fill:'forwards'});
    out.onfinish=()=>previous.remove();
    face.animate([{transform:'rotate(6deg) scale(.93)'},{transform:'none'}],{duration:450,easing:'cubic-bezier(.19,.75,.25,1)'});
  }
  deal();
  phone.onclick=()=>deal(1);
  phone.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();deal(e.key==='ArrowLeft'?-1:1);
  };
  // Reserve the wordmark's hit area only when artwork actually crosses it.
  const mark=q('.cs-name'),crossing=new Set();
  let overlap;
  function watchMark(){
    overlap?.disconnect();
    crossing.clear();
    const {offsetTop:y,offsetLeft:x,offsetWidth:w,offsetHeight:h}=mark;
    const rootMargin=[-y,x+w-innerWidth,y+h-innerHeight,-x].map(v=>v+'px').join(' ');
    overlap=new IntersectionObserver(entries=>{
      for(const e of entries){
        if(e.isIntersecting)crossing.add(e.target);
        else crossing.delete(e.target);
      }
      mark.classList.toggle('over-art',crossing.size>0);
    },{rootMargin});
    overlap.observe(q('.word-card'));
    overlap.observe(q('.say-billboard h2',why));
  }
  watchMark();
  addEventListener('resize',watchMark);
  watch(why,({top,h,reduced})=>{
    const y=top/h;
    vary(why,'title',reduced?1:ease(.86,.31,y));
    vary(why,'line',reduced?1:ease(.72,.19,y));
    vary(why,'arrive',reduced?1:ease(.94,.04,y));
    vary(why,'leave',reduced?0:ease(.025,.94,-y));
  });
  const piece=(idx,label,lang)=>`<button type="button" lang="${lang}" data-piece="${idx}" aria-pressed="false">${label}</button>`;
  const sentence=panel('say-flow');
  chapter(sentence,'demo','Translate',paper,ink);
  const focus=el('div','say-focus',`
    <div class="say-copy">
      <p lang="zh-Hans">${piece(0,'别着急','zh-Hans')}，${piece(1,'慢慢来','zh-Hans')}，我们${piece(2,'时间很充裕','zh-Hans')}。</p>
      <h2>${piece(0,'No rush','en')}, ${piece(1,'take your time','en')}.<br>We’ve got ${piece(2,'plenty of time','en')}.</h2>
    </div>
    <div class="say-saved">
      <h2>Each phrase gets<br>its own card.</h2>
      <p><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="currentColor"/><path d="m6.7 12.3 3.5 3.6 7.3-7.6" stroke="#fff" stroke-width="2.3" fill="none"/></svg>Saved automatically</p>
    </div>
    <div class="say-pocket" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="say-feeder"></div>
    <div class="say-bin" aria-hidden="true"><b>Chunks</b></div>`);
  const track=el('div','say-track');
  track.append(focus);sentence.append(track);
  const copy=q('.say-copy',focus), tray=q('.say-feeder',focus);
  const words=all('[data-piece]',copy);
  tray.inert=true;
  const slips=cards.map(({en,zh,icon,index})=>{
    const b=el('button','say-slip',`<span class="say-paper" data-stock="${index}">
      <span>English${icon}</span><b>${en}</b></span>`);
    b.type='button';b.dataset.piece=index;
    b.setAttribute('aria-label',en+' · '+zh);b.setAttribute('aria-pressed','false');
    b.style.zIndex=3-index;tray.append(b);return b;
  });
  const pieces=[...words,...slips];
  let selected='';
  function light(id){
    focus.dataset.active=id;
    pieces.forEach(b=>b.classList.toggle('lit',b.dataset.piece===id));
    slips.forEach((b,i)=>{
      const {zh,en}=cards[i],active=String(i)===id;
      const heading=q('.say-paper>span',b);
      const text=active?zh:en;
      if(q('b',b).textContent===text)return;
      heading.firstChild.nodeValue=active?'中文':'English';
      const label=q('b',b);label.lang=active?'zh-Hans':'en';label.textContent=text;
      if(!reduced.matches)label.animate([{opacity:0,transform:'translateY(.38em)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
    });
  }
  pieces.forEach(b=>{
    const id=b.dataset.piece;
    b.onpointerenter=()=>light(id);
    b.onpointerleave=()=>light(selected);
    b.onfocus=()=>light(id);b.onblur=()=>light(selected);
    b.onclick=()=>{
      selected=selected===id?'':id;
      pieces.forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.piece===selected)));
      light(selected);
    };
  });
  // Measure in local layout coordinates. Transforms in a previous frame
  // must never feed back into the trajectory when scrolling backwards.
  let starts=[],width=0;
  function measure(){
    if(!focus.isConnected||!focus.clientWidth)return;
    width=focus.clientWidth;
    starts=words.slice(3).map(n=>({
      x:n.offsetLeft+n.offsetWidth/2-width/2,
      y:n.offsetParent.offsetTop+n.offsetTop+n.offsetHeight/2-focus.clientHeight/2
    }));
  }
  new ResizeObserver(measure).observe(copy);
  document.fonts.ready.then(measure);measure();
  watch(track,({pin,top,h,reduced})=>{
    if(!starts.length)return;
    const t=reduced ? .43 : pin;
    const enter=reduced?1:ease(.92,.09,top/h);
    const close=ease(.48,.65,t),file=ease(.515,.78,t);
    vary(focus,'in',enter);vary(focus,'file',file);
    vary(focus,'close',close);vary(focus,'headline',ease(.65,.78,t));
    copy.inert=close>.7;tray.inert=t<.22||t>.58;
    vary(focus,'move',ease(0,.21,t));
    vary(focus,'receipt',ease(.755,.879,t));
    vary(focus,'english',reduced?1:ease(.58,.095,top/h));
    cards.forEach(({index:i})=>{
      const delay=i*.044;
      const lift=ease(.072+delay,.303+delay,t);
      const drop=ease(.5+(2-i)*.065,.84+(2-i)*.058,t);
      const accent=ease(.51-i*.096,.155-i*.072,top/h);
      vary(words[i],'paint',reduced?1:accent);
      vary(words[3+i],'paint',reduced?1:accent);
      const from=starts[i];
      const x=(1-lift)*from.x+(i-1)*Math.min(width*(width<h?.304:.272),h*.413)*lift*(1-drop);
      // Let the letters clear the last baseline before the paper opens.
      const below=from.y+h*(.112-.16*ease(0,.21,t));
      const fromY=Math.max(below,h*(.22-.1*ease(.06,.26,t)));
      const y=(1-lift)*fromY+h*(.21*lift-(.01+.033*i)*drop-.063*Math.sin(Math.PI*drop));
      const angle=(i-1)*(4.9*lift-3*drop)+7*Math.sin(Math.PI*lift);
      const card=slips[i];
      card.style.opacity=ease(.15,.63,lift);
      card.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotate(${angle}deg) perspective(1150px) rotateX(${(1-lift)*-74+drop*9}deg) scale(${.28+.72*lift-drop*(.05-i*.03)})`;
    });
  });

  // First encounter after the time cut. Only this three-card sample is
  // graded. No network calls or changes to a learner's real queue.
  const review=panel('say-review',`
    <div class="say-question">
      <p>A few days later</p>
      <h2>Can you still say it?</h2>
    </div>
    <div class="say-deck">
      <i aria-hidden="true"></i><i aria-hidden="true"></i>
      <button class="say-turn" type="button" aria-keyshortcuts="ArrowLeft ArrowRight">
        <span class="say-hinge">
          <span class="say-paper say-front"><span></span><b lang="zh-Hans"></b></span>
          <span class="say-paper say-answer"><span></span><b></b><small></small></span>
        </span>
      </button>
      <div class="say-done" hidden>
        <strong>That’s all three.</strong>
        <button type="button">Review again</button>
      </div>
    </div>
    <div class="say-control">
      <button type="button" class="say-left">${arrow}Forgot</button>
      <button type="button" class="say-flip">Flip card</button>
      <button type="button" class="say-right">Got it${arrow}</button>
    </div>
    <p class="say-when" role="status" aria-live="polite"></p>`);
  chapter(review,'review','Review',paper,ink);
  const stack=q('.say-deck',review),card=q('.say-turn',stack),front=q('.say-front',card),answer=q('.say-answer',card);
  const flip=q('.say-flip',review),left=q('.say-left',review),right=q('.say-right',review);
  const control=q('.say-control',review),done=q('.say-done',review),again=q('button',done),when=q('.say-when',review);
  const order=[cards[1],cards[0],cards[2]];
  let index=0,back=false,shown=false,lock=false,drag=null,moved=false;
  function turn(on){
    back=on;if(on)shown=true;
    const word=order[index];
    card.classList.toggle('is-back',on);
    card.setAttribute('aria-label',on?word.en+' · '+word.ex+'. Show Chinese':word.zh+' · Reveal English');
    flip.textContent=on?'Hide answer':'Flip card';
    right.textContent=shown?'Remembered':'Got it';right.append(arrowRight);
  }
  const arrowRight=q('svg',right);
  function put(){
    const word=order[index];
    card.hidden=!word;done.hidden=!!word;
    control.style.visibility=word?'':'hidden';
    stack.classList.toggle('finished',!word);
    if(!word)return;
    shown=false;
    card.style.transform='';card.style.opacity='';
    card.classList.add('no-turn');
    front.dataset.stock=word.index;
    q('span',front).innerHTML='中文'+word.icon;
    q('span',answer).innerHTML='English'+word.icon;
    q('b',front).textContent=word.zh;
    q('b',answer).textContent=word.en;
    q('small',answer).textContent=word.ex;
    all('i',stack).forEach((n,i)=>{
      const next=order[index+2-i];n.hidden=!next;n.dataset.stock=next?.index;
    });
    turn(false);
    void card.offsetWidth;card.classList.remove('no-turn');
  }
  function slide(x){
    card.style.transform='translateX('+x+'px) rotate('+(reduced.matches?0:x*.032)+'deg)';
    stack.classList.toggle('missed',x<-32);
    stack.classList.toggle('known',x>32);
    left.classList.toggle('intent',x<-32);right.classList.toggle('intent',x>32);
  }
  async function grade(remembered){
    if(lock||!order[index])return;
    lock=true;
    const from=order[index],days=Studio.firstReviewDays(remembered?(shown?3:4):1);
    if(!reduced.matches){
      const sign=remembered?1:-1;
      await card.animate([{transform:card.style.transform||'none',opacity:1},
        {transform:'translateX('+sign*112+'%) rotate('+sign*19+'deg)',opacity:0}],
        {duration:280,easing:'cubic-bezier(.3,.1,.6,1)'}).finished.catch(()=>{});
    }
    slide(0);
    when.replaceChildren(el('b','','“'+from.en+'”'),document.createTextNode(days===1?' comes back tomorrow.':' comes back in '+days+' days.'));
    if(!reduced.matches)when.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:360});
    index++;put();lock=false;
    if(!order[index])again.focus({preventScroll:true});
    else if(!reduced.matches)card.animate([{transform:'rotate(5deg) scale(.94)'},{transform:'none'}],{duration:315,easing:'cubic-bezier(.17,.76,.18,1.3)'});
  }
  card.onclick=e=>{if(!lock&&(!e.detail||!moved))turn(!back)};
  card.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();grade(e.key==='ArrowRight')}
  };
  card.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||lock)return;
    moved=false;drag={x:e.clientX,y:e.clientY,id:e.pointerId};card.setPointerCapture(e.pointerId);
  };
  card.onpointermove=e=>{
    if(drag?.id!==e.pointerId||lock)return;
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)>Math.max(6,Math.abs(e.clientY-drag.y)))moved=true;
    if(moved)slide(dx);
  };
  card.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;drag=null;
    if(moved&&Math.abs(dx)>Math.min(92,card.offsetWidth*.22))grade(dx>0);
    else slide(0);
  };
  card.onlostpointercapture=()=>{if(drag){drag=null;slide(0)}};
  left.onclick=()=>grade(false);right.onclick=()=>grade(true);flip.onclick=()=>{if(!lock)turn(!back)};
  again.onclick=()=>{index=0;when.textContent='';put();card.focus({preventScroll:true})};
  put();
  watch(review,({top,h,reduced})=>vary(review,'arrive',reduced?1:ease(.76,.05,top/h)));

  const closing=panel('say-end',`
    <div class="say-talk">
      <p>Sorry, I’m still deciding.</p>
      <h2><span class="say-typing" aria-hidden="true"><i></i><i></i><i></i></span><span class="say-message">Take your time.</span></h2>
    </div>`);
  chapter(closing,'try','Try Chunks',paper,ink);
  site.className='say-try';site.innerHTML='Try Chunks'+arrow;closing.append(site);
  // Play at conversation speed, even after the visitor stops scrolling.
  // Show the incoming message first even if the visitor scrolls slowly.
  const exchange=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)closing.classList.remove('received','sent');
      if(entry.intersectionRatio>=.32)closing.classList.add('received');
      if(entry.intersectionRatio>=.8)closing.classList.add('sent');
    }
  },{threshold:[0,.32,.8]});
  exchange.observe(q('.say-talk',closing));
  // Old bookmarks for the retired film now land on the interactive demo.
  if(location.hash==='#film'){
    history.replaceState(history.state,'','#demo');
    sentence.scrollIntoView({behavior:'instant',block:'start'});
  }
  if(['#story','#review','#try'].includes(location.hash)&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
    q(location.hash)?.scrollIntoView({behavior:'instant',block:'start'});
  }
});
