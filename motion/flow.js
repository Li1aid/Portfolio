/* Continuous desktop portfolio. The position is a fractional distance along
   one horizontal axis. Drag, wheel, direct access and browser history all use it. */
'use strict';
window.AYFlow=function({html,k,projects,ids,names,one,all,icon,els,stage,ask,chat,reduced,tray}){
  const {min,max,round,floor,exp,abs,sign,pow}=Math;
  const clamp=(n,a=0,b=1)=>max(a,min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>clamp(t)**2*(3-2*clamp(t));
  const translate=(x,y)=>`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
  const rise=(a,b,x)=>ease((x-a)/(b-a));
  const count=projects.length,finalWork=count-1,last=count;
  const titles=['Start',...projects.map(p=>p.title),'Contact'];
  const contacts=all('#tl-world .ends a');
  const logo=els('.k-logo');
  const normalClick=e=>!e.defaultPrevented&&!e.altKey&&!e.shiftKey&&!e.metaKey&&!e.ctrlKey&&e.button===0;
  stage.setAttribute('role','main');
  stage.setAttribute('aria-label','Aiden Yang designs products');
  stage.innerHTML=`
    <canvas class="f-ambience" aria-hidden="true"></canvas>
    <div class="f-press" aria-hidden="true"></div>
    <canvas class="f-land" aria-hidden="true"></canvas>
    <h1 class="f-index-label" hidden>Selected work</h1>
    <div class="f-list" id="work-strip">
     ${projects.map((p,i)=>`<article class="f-item" data-key="${p.key}" aria-hidden="true" inert>
        <a class="f-goto" href="${p.href}" draggable="false" aria-label="Open ${p.title}">
          <span class="f-art" aria-hidden="true">
            <img class="f-strip" src="${AYRibbon.strip(p.key)}" alt="" draggable="false" decoding="async">
            <span class="f-wide">
              <img src="${AYRibbon.cover(p.key)}" alt="" draggable="false" decoding="async">
              <video muted playsinline disablepictureinpicture preload="none"></video>
            </span>
          </span>
          <h2><span>${p.title}</span></h2>
        </a>
      </article>`).join('')}
    </div>
    <section class="f-end" aria-labelledby="f-hello" inert hidden>
      <h2 id="f-hello" class="f-help">Ready to start?</h2>
      <nav class="f-links" aria-label="Contact"></nav>
    </section>`;
  const end=els('.f-end'),links=els('.f-links');
  for(const a of contacts){
    const link=document.createElement('a');
    link.href=a.getAttribute('href');link.innerHTML=`<span>${a.textContent}</span>`;
    if(link.protocol==='https:'){link.target='_blank';link.rel='noopener noreferrer'}
    else link.setAttribute('aria-label','Send a message by email');
    links.append(link);
  }
  k.insertAdjacentHTML('beforeend',`
    <nav class="f-ui" aria-label="Project navigation">
      <div class="f-controls">
        <a class="k-indexlink" href="works.html" aria-label="All work" title="All work" aria-controls="work-strip" aria-expanded="false">
          ${icon('grid')}<span>${icon('next')} Back</span>
        </a>
        <div class="f-direction">
          <button type="button" class="f-prev" aria-label="Previous">${icon('next')}</button>
          <button type="button" class="f-next" aria-label="Next"><span>Explore</span>${icon('next')}</button>
        </div>
      </div>
      <div class="f-scale" role="group" aria-label="Jump to work">
        <div class="f-ticks" aria-hidden="true"></div>
        ${names.map((name,i)=>`<button class="f-marker" type="button" data-stop="${name}" aria-label="${titles[i]}"><i></i><b>${titles[i]}</b></button>`).join('')}
        <span class="f-puck" aria-hidden="true"></span>
      </div>
      <div class="f-tools"></div>
    </nav>
    <div class="f-help" role="status" aria-live="polite"></div>`);
  els('.f-tools').append(ask);
  k.append(chat);
  const toggle=els('.k-indexlink');
  const cards=all('.f-item',k).map((box,i)=>({
    box,i,link:one('.f-goto',box),art:one('.f-art',box),label:one('h2',box),
    poster:one('.f-wide img',box),wide:one('.f-wide',box),video:one('video',box),strip:one('.f-strip',box)
  }));
  const marks=all('.f-marker',k),scale=els('.f-scale'),puck=els('.f-puck');
  const prev=els('.f-prev'),next=els('.f-next');
  const label=els('.f-index-label'),status=els('[role=status]');
  const list=els('.f-list'),titleArt=els('.f-press'),air=els('.f-ambience');
  let project;
  function projectMedia(){
    if(project!==undefined)return project;
    try{project=AYRibbon.projector(list,cards,wake)}
    catch{project=null}
    return project;
  }
  const press=AYPress(titleArt,wake,reduced);
  const landEl=els('.f-land'),direction=els('.f-direction');
  const land=AYLand(landEl,[...ids,'contact'],wake,els('.f-ambience'));
  let W,H,M,top,peak,step,home,headH,scaleWidth,scaleOffset;
  let q=0,want=0,flight=null,drag=null,skip=0,grid=0,gridTo=0,gridMove=null;
  let raf=0,epoch=0,prevTime=0,time=0,dirty=true,paused=false,resetTimer;
  let px=0,py=0,mx=0,my=0,v=0,hover=-1,selected=-1;
  let lastPress=-1,first=true,rest,gesture=null;
  let endX,endY,endCap,endGap,screenH,headSize,navSize;
  const drawSignature=AYOpening.signature(logo);
  let drawn=-1;
  // A native fragment navigation updates location before hashchange runs.
  // A finishing animation must never replace that incoming URL in between.
  let currentHash=location.hash;
  const scrollHash=currentHash.slice(1);
  function initialPosition(hash){
    const saved=history.state;
    if(saved?.ayKey===hash&&Number.isFinite(saved.ayPosition)&&saved.ayHome<0){
      const value=saved.ayPosition;
      return clamp(value<0?value*home/saved.ayHome:value,home,last);
    }
    if(hash==='index'){
      try{
        const key=sessionStorage.getItem('ay:index-return');
        sessionStorage.removeItem('ay:index-return');
        return at(targetIndex(key));
      }catch{}
    }
    return at(targetIndex(hash));
  }
  function remember(key,qNow){
    try{
      const state={...history.state,ayKey:key,ayPosition:qNow,ayHome:home};
      history.replaceState(state,'','#'+key);
      currentHash=location.hash;
    }catch{}
  }
  const idsToKey=id=>({'this-site':'portfolio','gyn-dashboard':'gyn'})[id]||id;
  const targetIndex=id=>id==='contact'?last:ids.indexOf(idsToKey(id));
  const at=i=>i<0?home:clamp(i,0,last);
  const nearest=n=>n<home*.5?-1:clamp(round(n),0,last);
  function mark(i){
    if(selected===i&&!first)return;
    selected=i;
    for(const [j,b] of marks.entries())b.setAttribute('aria-current',j===i+1?'step':'false');
    const start=i<0;
    prev.hidden=start;next.querySelector('span').hidden=!start;
    next.hidden=i===last;
    next.setAttribute('aria-label',start?'Explore work':i===finalWork?'Contact':'Next');
    if(!first)status.textContent=titles[i+1];
  }
  function address(immediate=false){
    clearTimeout(resetTimer);
    const write=()=>{
      if(location.hash!==currentHash||paused||html.classList.contains('in-transit'))return;
      const key=gridTo?'index':names[nearest(q)+1];
      if(!key||(!location.hash&&key==='start'))return;
      if(location.hash.slice(1)!==key||history.state?.ayPosition!==q)remember(key,q);
    };
    if(immediate)write();else resetTimer=setTimeout(write,166);
  }
  function letterWidth(){
    // Measure once per font or viewport change. No layout reads on scroll.
    const gauge=document.createElement('canvas').getContext('2d');
    if(gauge){
      gauge.font='540 100px "Archivo Display","Inter Tight",sans-serif';
      for(const card of cards){
        const title=card.label.textContent;
        card.em=gauge.measureText(title).width/100-.025*title.length;
      }
    }
  }
  function fitContact(){
    // Keep both baselines clear of the travelling landscape, including
    // while the chat drawer is opening. Match the opening lockup's left edge.
    const usable=H-headH-top;
    const capAtRest=min((W-2*M)/press.endWidths[0],screenH*.208);
    endCap=max(1,min(capAtRest,H*.208,(usable-45)/2.69));
    endX=max(M,(W-capAtRest*press.endWidths[0])*.5);
    endGap=clamp(endCap*.154,10,32);
    const bar=clamp(endCap*.313,38,74);
    endY=headH+max(bar+endGap,(usable-endCap*2.44+bar+endGap)*.5)-min(H*.021,max(0,usable-endCap*2.44-bar-endGap)*.3);
    end.style.setProperty('--band',bar+'px');
    end.style.fontSize=clamp(endCap*.142,15,32)+'px';
  }
  function reframe(){
    // Keep the WebGL backing stores and the scroll coordinate unchanged.
    // Only the composition above the ruler needs to fit a shorter viewport.
    H=screenH-tray.height;
    headH=min(headSize,H*.128);
    top=navSize;
    peak=min(W*.568,H*.916);
    label.style.top=(H*.11)+'px';
    label.style.fontSize=min(.056*W,.086*H)+'px';
    fitContact();
    dirty=true;
  }
  tray.change=()=>{
    if(!chat.hidden){press.release(true);cancelDrag();px=py=0}
    reframe();wake();
  };
  function measure(){
    const old=home;
    clearRest();
    W=innerWidth;screenH=innerHeight;
    M=els('.k-head').offsetLeft;
    navSize=els('.f-ui').offsetHeight;top=navSize;
    headSize=els('.k-head').offsetHeight;
    step=min(W*.245,screenH*.475);
    home=-.517*W/step;
    letterWidth();reframe();

    if(old!==undefined){
      if(q<0)q*=home/old;
      if(want<0)want*=home/old;
      if(flight){flight=null;q=want}
    }
    scaleWidth=scale.clientWidth;scaleOffset=M+scale.offsetLeft;
    const total=floor(scaleWidth/7.8);
    els('.f-ticks').innerHTML=Array.from({length:total+1},(_,i)=>`<i class="${i%5?'':'major'}"></i>`).join('');
    marks.forEach((btn,i)=>btn.style.left=(i?100*(i-1-home)/(last-home):0)+'%');
    dirty=true;
  }
  // Only the overview expands on hover. The main gallery remains coupled
  // to the wheel, the pointer drag and the cowboy's progress.
  const weights=cards.map(()=>0);
  let opening=null,over=0,overTarget=0;
  function expand(index){
    if(hover===index)return;
    hover=index;
    opening={from:weights.slice(),start:performance.now()};
    wake();
  }
  function advance(ms){
    if(!opening)return;
    const p=reduced.matches?1:clamp((ms-opening.start)/470);
    const t=1-pow(1-p,3)*(1+2*p);
    for(let i=0;i<count;i++)weights[i]=mix(opening.from[i],i===hover?1:0,t);
    if(p===1)opening=null;
  }
  // Only request a clip when its frame opens. Keep the still under the
  // video for blocked autoplay, reduced motion and a seamless reel restart.
  let live=-1;
  function preview(i){
    if(paused||document.hidden||!chat.hidden||reduced.matches||navigator.connection?.saveData)i=-1;
    if(i===live)return;
    if(live>=0){
      const {video}=cards[live];
      video.pause();video.classList.remove('playing');
    }
    live=i;
    if(i<0)return;
    const {video}=cards[i];
    if(!video.hasAttribute('src')){
      video.muted=true;
      video.src=MiniKit.asset('motion/reel/'+ids[i]+'.mp4');
      video.addEventListener('playing',()=>{
        if(live===i)video.classList.add('playing');
        else video.pause();
      });
      video.addEventListener('timeupdate',()=>{
        if(video.duration-video.currentTime<.12)video.classList.remove('playing');
      });
      video.addEventListener('ended',()=>{
        if(live===i)video.play().catch(()=>{});
      });
    }else if(video.readyState>=1)video.currentTime=0;
    video.play().catch(()=>{});
  }
  function clearRest(){
    clearTimeout(rest);gesture=null;
  }
  // Preserve the velocity of the final scroll sample. A second gesture can
  // interrupt this ease at any point, including inside the C of PRODUCTS.
  function settle(wait=117){
    clearTimeout(rest);
    rest=setTimeout(()=>{
      const swipe=gesture;gesture=null;
      if(!swipe||disabled()||drag||flight||gridTo)return;
      const dist=want-swipe.from;
      const direction=sign(dist),travel=abs(dist)*step;
      let dest=at(nearest(want));
      const lead=want<0||swipe.from<-.001;
      if(want<0){
        // A single small wheel notch can open the first work. A tiny
        // accidental nudge at either end should leave the view in place.
        if(swipe.from<=.02&&travel>min(42,W*.039)&&!swipe.marker)dest=direction>0?0:home;
      }else if(!lead&&!swipe.marker&&travel>min(66,step*.216)&&abs(dist)<.5&&abs(swipe.from-round(swipe.from))<.22){
        dest=clamp(round(swipe.from)+direction,0,last);
      }
      const d=dest-q;
      if(reduced.matches||abs(d)<.003){
        q=want=dest;address(true);v=0;wake();return;
      }
      const ms=lead?min(1030,393+abs(d)*309):min(585,254+abs(d)*286);
      const slope=clamp((want-q)*14.7*ms*.001/d,0,2.65);
      want=dest;flight={from:q,to:dest,ms,t:performance.now(),slope};
      wake();
    },wait);
  }
  function go(n,instant=false){
    clearRest();
    if(gridTo)setGrid(false);
    const x=at(n);
    flight=null;want=x;
    if(instant||reduced.matches||abs(x-q)<.0003){
      q=x;v=0;address(true);
    }else{
      flight={from:q,to:x,t:performance.now(),ms:570+min(830,abs(x-q)*97)+(q<0||x<0?235:0)};
    }
    wake();
  }
  function stepTo(dir){
    const pos=flight?want:q;
    const target=dir>0?(pos<-.006?0:floor(pos+.015)+1):(pos<.015?-1:Math.ceil(pos-.015)-1);
    go(target);
  }
  function setGrid(on,immediate=false,updateAddress=true){
    clearRest();gridTo=+on;press.release(true);
    gridMove=null;expand(-1);overTarget=0;clearTimeout(resetTimer);
    flight=null;want=q;
    toggle.setAttribute('aria-expanded',String(on));
    toggle.title=on?'Back':'All work';
    toggle.setAttribute('aria-label',toggle.title);
    direction.inert=scale.inert=on;
    k.classList.toggle('f-grid-on',on);
    if(immediate||reduced.matches)grid=gridTo;
    else gridMove={from:grid,to:gridTo,t:performance.now(),ms:810};
    if(updateAddress)address(true);
    wake();
  }
  function viewFromHash(){
    if(paused)return;
    clearTimeout(resetTimer);
    currentHash=location.hash;
    const raw=currentHash.slice(1);
    if(raw==='index'){if(!gridTo)setGrid(true);return}
    if(gridTo)setGrid(false,false,false);
    go(targetIndex(raw));
  }
  function wake(){
    dirty=true;
    if(!raf&&!paused&&!document.hidden)raf=requestAnimationFrame(tick);
  }
  function tick(ms){
    raf=0;if(paused||document.hidden)return;
    // Start on a composed frame. Input always takes precedence over warming
    // the lettering, including a wheel gesture during a cold load.
    if(first&&!press.ready&&q===home&&want===home&&!flight&&!gridMove&&!gridTo&&!drag)return;
    if(!epoch)epoch=Math.max(ms,performance.now());
    const dt=prevTime?min(.064,(ms-prevTime)*.001):.016;
    prevTime=ms;
    const moving=!reduced.matches;
    if(moving)time+=dt;
    const start=q;
    if(flight){
      const p=clamp((ms-flight.t)/flight.ms);
      const blend=flight.slope!==undefined?ease(p)+flight.slope*p*(1-p)*(1-p):
        p<.45?.45*pow(p/.45,2.1):1-.55*pow((1-p)/.55,2.1);
      q=mix(flight.from,flight.to,blend);
      if(p>=1){q=want;flight=null}
    }else if(abs(want-q)>.000001){
      q=moving?mix(q,want,1-exp(-dt*(drag?52:14.7))):want;
      if(abs(want-q)<.00065)q=want;
    }
    q=clamp(q,home,last);
    const tx=moving?px:0,ty=moving?py:0;
    mx=mix(mx,tx,1-exp(-dt*6.83));my=mix(my,ty,1-exp(-dt*6.83));
    const speed=moving?clamp((q-start)/max(.001,dt)/7.1,-1,1):0;
    v=mix(v,speed,1-exp(-dt*(abs(speed)>abs(v)?11:7.96)));
    if(abs(v)<.0002)v=0;
    const shiftingGrid=!!gridMove;
    if(gridMove){
      const progress=clamp((ms-gridMove.t)/gridMove.ms);
      grid=mix(gridMove.from,gridMove.to,ease(ease(progress)*.72+progress*.28));
      if(progress===1){grid=gridTo;gridMove=null}
    }
    // The signature and both rows use one clock. A scroll can finish
    // the entrance early, without blocking the move into the gallery.
    const turn=clamp((q-home)/(-home));
    const progress=!moving||k.classList.contains('arrived')?1:
      max(drawn,clamp((ms-epoch)/AYOpening.duration+max(turn*3.1,grid*3.6)));
    const intro=1-progress;
    const signing=drawn!==progress;
    drawSignature(progress);drawn=progress;
    if(progress===1&&!k.classList.contains('arrived'))k.classList.add('arrived');
    const shifted=abs(start-q)>.000005;
    const force=dirty||shifted||shiftingGrid||abs(v)>.001||signing;
    if(shifted)address(!flight&&want===q&&!drag&&!gesture);
    const changing=!!opening||abs(over-overTarget)>.0001||abs(mx-tx)+abs(my-ty)>.0001;
    over=moving?mix(over,overTarget,1-exp(-dt*8)):0;
    if(abs(over-overTarget)<.0001)over=overTarget;
    advance(ms);
    paint({intro,force:force||changing,motion:moving,ms});
    first=false;dirty=false;
    if(!k.dataset.ready)k.dataset.ready='true';
    if(moving&&grid<1||opening||gridMove||abs(q-want)>.00001||flight||abs(v)>.0001){
      raf=requestAnimationFrame(tick);
    }else prevTime=0;
  }

  function paint({intro,force,motion,ms}){
    const lead=clamp(1-q/home);
    const margin=max(min(40,M),(W-H*1.805)/2);
    const cap=min((W-margin*2)/press.widths[1],H*.245);
    const logoBase=min(cap*5.22,W*.536);
    const logoEnd=max(134,min(W*.139,H*.246,315));
    const markH=logoBase*66/748;
    const firstY=H*.502-cap*1.112;
    const letters=[0,1].map(i=>({
      x:margin-grid*W*1.07,y:firstY+i*1.216*cap,h:cap
    }));
    const seam=firstY+1.154*cap;
    const finish=clamp(q-finalWork);
    const space=1-ease(grid*1.46);
    const bookend=finish>0;
    if(lead>.11&&finish<.975||!chat.hidden)press.release(true);
    const interactive=!gridTo&&grid===0&&!drag?.moved&&chat.hidden;
    const state={W,H,q,lead,time,motion,letters,tx:mx,ty:my,pan:v,ms,grid,interactive,intro,opacity:space,force,
      visible:lead<.997&&grid<.992};
    const lift=ease(grid*1.44+ease(lead/.254));
    const logoSize=mix(logoBase,logoEnd,lift);
    const logoY=mix(firstY-min(23,cap*.143)-markH,headH*.5-.044*logoEnd,lift);
    const logoX=mix(margin,M,lift);
    const unit=logoSize/748;
    logo.style.transform=translate(logoX+14*unit,logoY-4*unit)+` scale(${unit})`;
    if(force||press.moving||ms-lastPress>33){
      lastPress=ms;
      const frame=bookend?{...state,finish,lead:0,intro:0,visible:grid<.992,interactive:interactive&&finish>.975,
        letters:[{x:endX+grid*W,y:endY,h:endCap},{x:endX+grid*W,y:endY+endCap*1.216,h:endCap*1.115}]}:state;
      press.draw({...frame,H:screenH});
    }
    landEl.style.opacity=space;
    titleArt.style.opacity=space;
    const dark=AYRibbon.dark?rise(.275,.694,lead)*(1-rise(.02,.692,finish))*(1-rise(.12,.81,grid)):0;
    if(force||first){
      k.style.setProperty('--night',dark.toFixed(4));
      k.classList.toggle('night',dark>.52);
    }
    air.style.opacity=space*(AYRibbon.dark?1-.941*dark:.25);
    const focus=nearest(q);
    if(force||first||selected!==focus){
      mark(focus);
      const x=scaleWidth*(q-home)/(last-home);
      puck.style.transform=translate(x,0);
      // The traveller takes the pointer's place as his feet touch down.
      puck.style.setProperty('--tip',1-rise(.858,.958,lead));
    }
    const gridLabel=ease((grid-.5)*2);
    label.hidden=grid<.4;label.style.opacity=gridLabel;
    label.style.transform=translate(0,(1-gridLabel)*H*.039);
    const comp=1-ease(grid*1.8);
    for(const el of [scale,direction]){
      el.style.opacity=comp;el.style.transform=translate(0,(1-comp)*H*.031);
      el.style.visibility=comp<.01?'hidden':'visible';
    }
    const arc=AYRibbon.arc({width:W,height:H,index:q,count,seam,lead,finish,
      pan:v,x:mx,y:my,over});
    const index=grid>0?AYRibbon.layout({width:W,height:H,margin:M,bottom:H*.769,weights}):null;
    const ready=lead>.96&&finish<.065&&grid===0;
    const shots=[];
    let playing=-1;
    const baseType=clamp(min(.0122*W,.0198*H),12,25);
    for(const card of cards){
      const {i,box,label,wide,strip}=card;
      const p=arc[i],flat=index?.[i];
      const t=ease(grid);
      const width=mix(p.width,flat?.width||0,t);
      const height=mix(p.height,flat?.height||0,t);
      const cx=mix(p.cx,flat?.cx||0,t);
      const cy=mix(p.cy,flat?.cy||0,t);
      const alpha=mix(p.opacity,1,t);
      const visible=alpha>.001&&cx+width*.5>0&&cx-width*.5<W;
      card.bounds={cx,cy,width,height,crop:p.crop,gain:1-p.side*.165,focus:p.focus,bend:.674+.29*abs(v)};
      const accessible=(ready||grid===1)&&visible;
      if(box.inert===accessible){
        box.inert=!accessible;box.setAttribute('aria-hidden',String(!accessible));
      }
      if(!visible){if(!box.hidden)box.hidden=true;continue}
      if(box.hidden)box.hidden=false;
      const reveal=flat?rise(.22,.81,flat.focus):0;
      if(force||first){
        box.style.opacity=alpha;
        box.style.width=width.toFixed(2)+'px';box.style.height=height.toFixed(2)+'px';
        box.style.transform=translate(cx-width*.5,cy-height*.5);
        wide.style.opacity=mix(1,reveal,t);
        const size=min(baseType,(W-2*M)*.109/max(1,card.em));
        const typeSize=mix(clamp(min(W*.014,H*.024),15,28),mix(size,min(W*.022,H*.035),reveal),t);
        label.style.fontSize=typeSize.toFixed(2)+'px';
        const name=rise(.81,.997,lead)*rise(.45,.97,p.focus)*(1-rise(.01,.16,finish));
        label.style.opacity=flat?mix(name,max(1-rise(.04,.38,flat.spread),rise(.68,.97,flat.focus)),t):name;
        label.style.left=((1-t)*50)+'%';
        label.style.transform='translateX('+((1-t)*-50)+'%)'+translate(0,(1-t)*H*.017+(1-label.style.opacity)*8);
      }
      if(t)strip.style.objectPosition=(50+mx*2).toFixed(1)+'% 50%';
      if((ready&&p.focus>.58)||(grid===1&&hover===i))playing=i;
      if(!grid)shots.push({...p,i});
    }
    preview(playing);
    if(shots.length||project)projectMedia()?.(W,H,shots,v,playing);
    if(end.hidden!==(!bookend||grid>.997))end.hidden=!bookend||grid>.997;
    const endInert=gridTo===1||grid>.2||finish<.86;
    if(end.inert!==endInert)end.inert=endInert;
    if(!end.hidden){
      const land=rise(.27,.965,finish);
      end.style.transform=translate(endX+W*(grid+(1-land)*.46),endY-endGap);
      end.style.opacity=space*rise(.38,.69,finish);
      links.style.clipPath=land===1?'none':'inset(0 '+((1-land)*100)+'% 0 0)';
    }
    const trackX=scaleOffset+scaleWidth*(q-home)/(last-home);
    if(grid<1)land.draw({...state,H:screenH,artHeight:H,trackX,trackY:screenH-top*.5,x:W*(mx+1)*.5,y:H*(1-my)*.5,
      anchor:cards[0].bounds,peak,night:dark,baseline:screenH-top*.5-17,grid,scaleOffset,scaleWidth,home});
    if(k.dataset.focus!==names[focus+1])k.dataset.focus=names[focus+1];
  }

  function disabled(){
    return paused||document.hidden||!chat.hidden||html.classList.contains('in-transit');
  }
  function cancelDrag(){
    const d=drag;drag=null;k.classList.remove('is-panning');
    if(d?.owner.hasPointerCapture(d.id))d.owner.releasePointerCapture(d.id);
  }
  function panTo(e){
    if(drag.marker){
      want=clamp(home+(last-home)*((e.clientX-drag.x)/scaleWidth),home,last);
    }else{
      const dx=e.clientX-drag.prev;
      const ms=max(4,performance.now()-drag.t);
      drag.speed=mix(drag.speed,-dx/ms,.31);
      drag.t=performance.now();drag.prev=e.clientX;
      want=clamp(drag.start+(drag.x-e.clientX)/drag.step,home,last);
    }
    if(reduced.matches)q=want;
    wake();
  }
  k.addEventListener('pointerdown',e=>{
    if(disabled()||gridTo||e.button||!e.isPrimary||e.ctrlKey||e.metaKey)return;
    if(stage.contains(e.target)&&!e.target.closest('.f-links')&&(q<home*.89||q>last-.025))press.point(e,true);
    const marker=scale.contains(e.target);
    if(!marker&&(!stage.contains(e.target)||e.target.closest('button,.f-links')))return;
    clearRest();
    const x=marker?scale.getBoundingClientRect().left:e.clientX;
    drag={id:e.pointerId,owner:marker?scale:stage,x,down:e.clientX,y:e.clientY,
      prev:e.clientX,t:performance.now(),speed:0,start:q,marker,moved:false,step:q<0?step:min(W*.578,H*.963)};
    if(marker&&!e.target.closest('button')){
      drag.moved=true;flight=null;drag.owner.setPointerCapture(e.pointerId);panTo(e);
    }
  });
  addEventListener('pointermove',e=>{
    if(!disabled()&&!gridTo&&(q<home*.89||q>last-.025)&&stage.contains(e.target)&&!e.target.closest('.f-links')&&!drag?.moved){
      press.point(e);
    }else press.release(true);
    if(disabled())return;
    px=clamp(2*e.clientX/W-1,-1,1);py=clamp(1-e.clientY*2/H,-1,1);
    if(grid===1)wake();
    if(!gridTo&&!reduced.matches){
      const panel=e.target.closest('.f-item');
      overTarget=+(!drag&&panel?.dataset.key===ids[nearest(q)]);
    }
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.moved){
      if(abs(e.clientX-drag.down)<5)return;
      flight=null;
      drag.owner.setPointerCapture(e.pointerId);
      drag.moved=true;k.classList.add('is-panning');
    }
    panTo(e);
  },{passive:true});
  addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    press.release(drag.moved);
    if(drag.moved){
      skip=performance.now()+124;
      if(!drag.marker&&performance.now()-drag.t<65&&!reduced.matches)
        want=clamp(want+clamp(drag.speed*151/drag.step,-1.59,1.59),home,last);
      gesture={from:drag.start,marker:drag.marker};settle(drag.marker?45:79);
      wake();
    }
    cancelDrag();
  });
  addEventListener('pointercancel',()=>{press.release(true);cancelDrag()});
  addEventListener('blur',()=>{px=py=0;press.release(true);cancelDrag()});
  document.addEventListener('pointerleave',()=>{px=py=0;press.release(true);overTarget=0});
  k.addEventListener('dragstart',e=>e.preventDefault());
  k.addEventListener('click',e=>{
    if(e.detail&&skip>performance.now()){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||disabled()||gridTo)return;
    const a=abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY;
    if(!a)return;
    e.preventDefault();
    if(drag)return;
    if(flight){flight=null;want=q}
    const delta=a*(e.deltaMode===1?22:e.deltaMode===2?.68*W:1);
    gesture??={from:want};
    want=clamp(want+delta/step,home,last);
    settle(want<0?103:148);wake();
  },{passive:false});
  // Keep the selected film running in the expanding screen, but do not
  // spend frames projecting the gallery behind the live project.
  function suspendPanel(on,film){
    paused=on;k.inert=on;
    if(on){
      if(live>=0&&cards[live].video!==film)cards[live].video.pause();
      clearRest();cancelDrag();clearTimeout(resetTimer);
      cancelAnimationFrame(raf);raf=0;
    }else{
      prevTime=0;flight=null;overTarget=over=0;v=0;
      if(live>=0&&!document.hidden)cards[live].video.play().catch(()=>{});
      q=want=initialPosition(location.hash.slice(1));currentHash=location.hash;
      if(gridTo)expand(-1);
      wake();
    }
  }
  for(const {i,link,art,box} of cards){
    const enter=()=>{if(gridTo)expand(i)};
    const leave=()=>{if(hover===i)expand(-1)};
    box.addEventListener('pointerenter',enter);box.addEventListener('pointerleave',leave);
    box.addEventListener('focusin',()=>{
      if(gridTo)enter();
      else if(link.matches(':focus-visible')&&!drag&&!disabled())go(i);
    });box.addEventListener('focusout',e=>{if(!box.contains(e.relatedTarget))leave()});
    link.addEventListener('click',e=>{
      if(!normalClick(e))return;
      if(paused){e.preventDefault();return}
      clearTimeout(resetTimer);
      // Back should reopen the work even when clicked during a quick sweep.
      remember(gridTo?'index':ids[i],gridTo?q:i);
      if(reduced.matches||!window.AYRoute)return;
      e.preventDefault();
      AYRoute.panel(link,ids[i],art,list.classList.contains('f-projected')?cards[i].bounds:null,suspendPanel);
    });
  }
  prev.onclick=()=>stepTo(-1);next.onclick=()=>stepTo(1);
  marks.forEach((b,j)=>b.onclick=()=>go(j-1));
  toggle.addEventListener('click',e=>{
    if(!normalClick(e))return;
    e.preventDefault();cancelDrag();setGrid(!gridTo);
  });
  logo.addEventListener('click',e=>{
    if(normalClick(e)){e.preventDefault();go(-1)}
  });
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||disabled())return;
    if(gridTo){
      if(e.key==='Escape'){setGrid(false);toggle.focus({preventScroll:true});return}
      if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
      const next={ArrowLeft:-1,ArrowRight:1,ArrowDown:1,ArrowUp:-1}[e.key];
      const n=cards.findIndex(c=>c.box.contains(document.activeElement));
      const i=n<0?(next<0?finalWork:0):clamp(n+next,0,finalWork);
      e.preventDefault();cards[i].link.focus({preventScroll:true});return;
    }
    if(e.target.closest('input,textarea,[contenteditable]'))return;
    if((q<home*.89||q>last-.025)&&press.key(e))return;
    if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?-1:last);return}
    if(['ArrowRight','ArrowDown','PageDown','ArrowLeft','ArrowUp','PageUp'].includes(e.key)){
      e.preventDefault();
      stepTo(['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:-1);return;
    }
    if(e.target.closest('button,a'))return;
    if(e.code==='Space'){e.preventDefault();stepTo(e.shiftKey?-1:1)}
    if(e.key==='Enter'){e.preventDefault();if(selected<0)go(0);else if(selected===last)links.firstElementChild?.focus({preventScroll:true});else cards[selected].link.click()}
    if(e.key==='Escape')go(-1);
  });
  addEventListener('resize',()=>{measure();wake()});
  reduced.addEventListener('change',()=>{
    if(reduced.matches){q=want;grid=gridTo;flight=gridMove=null;v=0}
    wake();
  });
  addEventListener('hashchange',viewFromHash);
  document.addEventListener('visibilitychange',()=>{
    prevTime=0;Gallery.setVisible(!document.hidden&&!paused);
    if(!document.hidden)wake();else{press.release(true);if(!paused)preview(-1);cancelAnimationFrame(raf);raf=0;cancelDrag()}
  });
  addEventListener('pagehide',()=>{if(!paused)preview(-1);clearRest();clearTimeout(resetTimer);cancelAnimationFrame(raf);raf=0});
  addEventListener('pageshow',e=>{
    if(e.persisted&&!paused){
      currentHash=location.hash;prevTime=0;
      if(gridTo&&location.hash==='#index'){expand(-1);wake();return}
      q=want=initialPosition(location.hash.slice(1));
      overTarget=over=0;opening=null;v=0;flight=null;wake();
    }
  });
  document.fonts.ready.then(()=>{letterWidth();fitContact();wake()});
  measure();q=want=initialPosition(scrollHash);
  if(scrollHash==='index')setGrid(true,true);
  else if(q===home||q>finalWork)press.start();
  wake();
};
