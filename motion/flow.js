/* Continuous desktop portfolio. The position is a fractional distance along
   one horizontal axis. Drag, wheel, direct access and browser history all use it. */
'use strict';
window.AYFlow=function({html,k,projects,ids,names,one,all,icon,els,stage,ask,chat,reduced,tray}){
  const {min,max,round,sin,PI,floor,exp,abs,sign,pow}=Math;
  const clamp=(n,a=0,b=1)=>max(a,min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>clamp(t)**2*(3-2*clamp(t));
  const translate=(x,y)=>`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
  const rise=(a,b,x)=>ease((x-a)/(b-a));
  const count=projects.length,finalWork=count-1,last=count;
  const titles=['Start',...projects.map(p=>p.title),'Contact'];
  const contacts=all('#tl-world .ends a');
  const split=all('#tl-world [data-lane="1"][data-clip]').length;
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
          <span class="f-art" data-pan>
            <img src="${p.small}"
              width="620" height="400" alt="${p.alt}" decoding="async" draggable="false">
          </span>
          <h2><span>${p.title}</span></h2>
        </a>
        <button class="f-inspect" aria-label="Inspect ${p.title} in 3D" title="Inspect in 3D" type="button">${icon('orbit')}</button>
      </article>`).join('')}
    </div>
    <button type="button" class="f-invite" hidden>Contact ${icon('next')}</button>
    <section class="f-end" aria-labelledby="f-hello" inert hidden>
      <h2 id="f-hello" class="f-help">Ready to start?</h2>
      <nav class="f-links" aria-label="Contact"></nav>
    </section>`;
  const end=els('.f-end'),links=els('.f-links');
  const invite=els('.f-invite');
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
      <div class="f-tools">
        <button class="f-reel" type="button" aria-expanded="false"><i>${icon('play')}</i>Reel</button>
      </div>
    </nav>
    <div class="f-help" role="status" aria-live="polite"></div>`);
  els('.f-tools').append(ask);
  k.append(chat);
  const toggle=els('.k-indexlink');
  const cards=all('.f-item',k).map((box,i)=>({
    box,i,link:one('.f-goto',box),art:one('.f-art',box),label:one('h2',box),button:one('.f-inspect',box)
  }));
  const marks=all('.f-marker',k),scale=els('.f-scale'),puck=els('.f-puck');
  const prev=els('.f-prev'),next=els('.f-next'),play=els('.f-reel');
  const label=els('.f-index-label'),status=els('.f-help');
  const list=els('.f-list'),titleArt=els('.f-press'),air=els('.f-ambience');
  const press=AYPress(titleArt,wake,reduced);
  const landEl=els('.f-land'),direction=els('.f-direction');
  const land=AYLand(landEl,[...ids,'contact'],wake,els('.f-ambience'));
  let W,H,M,top,base,gap,peak,grow,step,home,headH,gridW,scaleWidth,scaleOffset;
  let q=0,want=0,flight=null,drag=null,skip=0,grid=0,gridTo=0,gridMove=null;
  let raf=0,epoch=0,prevTime=0,time=0,dirty=true,paused=false,resetTimer,small=false;
  let px=0,py=0,mx=0,my=0,v=0,live=-1,interest=-1,hover=-1,actor=-1,load,selected=-1;
  let lastPress=-1,first=true,rest,gesture=null;
  let endX,endY,endCap,endGap,screenH,headSize,navSize,nativePeak;
  const strip=one('.nmbg',logo);
  const signature=all('.nm',logo).map(path=>({path,length:parseFloat(path.style.getPropertyValue('--l'))}));
  let drawn=-1;
  function drawSignature(progress){
    if(progress===drawn)return;
    drawn=progress;
    strip.style.transform='scaleX('+rise(0,.605,progress)+')';
    for(const [i,{path,length}] of signature.entries()){
      const t=(progress-.056-i*.054)/.512;
      path.style.strokeDashoffset=length*(1-rise(0,.57,t));
      path.style.fillOpacity=rise(.38,1,t);
    }
  }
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
  const images=cards.map(c=>one('img',c.art));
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
      if(location.hash!==currentHash||paused||Viewer.open||html.classList.contains('in-transit'))return;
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
    small=W/H<1.15;
    base=min(W*.193,H*.338);
    peak=min(W*(small?.62:.556),H*.842,(H-top-headH)*1.108);
    grow=(peak-base)/(ease(.5+.5/1.6)*2-1);
    label.style.top=(H*.11)+'px';
    label.style.fontSize=min(.056*W,.086*H)+'px';
    gridW=min((W-2*M)/4.10,(H-top-headH)*.419*1.55);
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
    gap=min(W*.036,screenH*.071);
    nativePeak=min(W*(W/screenH<1.15?.62:.556),screenH*.842,(screenH-top-headSize)*1.108);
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
  function activate(i){
    if(interest===i)return;
    interest=i;clearTimeout(load);
    if(live!==-1){
      cards[live].art.classList.remove('k-live');
      live=-1;if(!Viewer.open)Gallery.reset();
    }
    if(i<0||navigator.connection?.saveData||reduced.matches)return;
    load=setTimeout(()=>{
      if(interest!==i||Viewer.open||paused||document.hidden)return;
      actor=i;Gallery.request(ids[i]);wake();
    },96);
  }
  const workshop=window.AYWorkshop?.({cards,ids,wake});
  function updateLive(i){
    if(workshop){
      const eligible=!reduced.matches&&!paused&&!Viewer.open&&!document.hidden&&!navigator.connection?.saveData;
      const cx=W*(1+px)*.5,cy=H*(1-py)*.5;
      const box=i>=0?cards[i].bounds:null;
      const x=box?2*(cx-box.cx)/box.width:0;
      const y=box?2*(box.cy-cy)/box.height:0;
      const near=abs(x)<1&&abs(y)<1;
      if(workshop.present(eligible?i:-1,nativePeak,near?x:0,near?y:0,grid?0:clamp((q-i)*1.42,-1,1),near)){
        if(live!==-1)activate(-1);
        return;
      }
    }
    activate(i);
    if(i<0||Viewer.open||paused||reduced.matches||navigator.connection?.saveData)return;
    const a=cards[i].art;
    if(Gallery.availability(ids[i])==='ready'&&live!==i){
      live=i;actor=i;
      Viewer.place(a,nativePeak);
      Gallery.bind(ids[i],a,'home');Gallery.display(nativePeak,0,1,1420);
      if(Gallery.availability(ids[i])==='ready')a.classList.add('k-live');
    }
  }
  Viewer.init({
    selected:()=>projects[actor],
    update:wake,
    restore(){
      const i=actor;
      if(live!==-1)cards[live].art.classList.remove('k-live');
      interest=live=-1;
      if(i>=0)cards[i].button.focus({preventScroll:true});
      prevTime=0;wake();
    }
  });
  function inspect(i){
    workshop?.sleep();actor=i;clearTimeout(load);
    Gallery.request(ids[i],true);Viewer.inspect();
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
      const aim=sign(dist),travel=abs(dist)*step;
      let dest=at(nearest(want));
      const lead=want<0||swipe.from<-.001;
      if(want<0){
        // A single small wheel notch can open the first work. A tiny
        // accidental nudge at either end should leave the view in place.
        if(swipe.from<=.02&&travel>min(42,W*.039)&&!swipe.marker)dest=aim>0?0:home;
      }else if(!lead&&!swipe.marker&&travel>min(66,step*.216)&&abs(dist)<.5&&abs(swipe.from-round(swipe.from))<.22){
        dest=clamp(round(swipe.from)+aim,0,last);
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
    gridMove=null;hover=-1;clearTimeout(resetTimer);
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
    raf=0;if(paused||Viewer.open||document.hidden)return;
    if(!epoch)epoch=ms;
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
    if(gridMove){
      const progress=clamp((ms-gridMove.t)/gridMove.ms);
      grid=mix(gridMove.from,gridMove.to,ease(ease(progress)*.72+progress*.28));
      if(progress===1){grid=gridTo;gridMove=null}
    }
    // The signature and both rows use one clock. A scroll can finish
    // the entrance early, without blocking the move into the gallery.
    const turn=clamp((q-home)/(-home));
    const progress=!moving||k.classList.contains('arrived')?1:
      max(drawn,clamp((ms-epoch)/1180+max(turn*3.1,grid*3.6)));
    const intro=1-progress;
    const signing=drawn!==progress;
    drawSignature(progress);
    if(progress===1&&!k.classList.contains('arrived'))k.classList.add('arrived');
    const shifted=abs(start-q)>.000005;
    const force=dirty||shifted||!!gridMove||abs(v)>.001||signing;
    if(shifted)address(!flight&&want===q&&!drag&&!gesture);
    paint({intro,force,motion:moving,ms});
    first=false;dirty=false;
    k.dataset.ready='true';
    if(moving&&grid<1||gridMove||abs(q-want)>.00001||flight||abs(v)>.0001){
      raf=requestAnimationFrame(tick);
    }else prevTime=0;
  }

  function paint({intro,force,motion,ms}){
    const lead=clamp(1-q/home);
    const frame=min(H,W/1.25);
    // Ease the camera back to its resting width as the scroll settles.
    // A tiny residual speed should not keep shifting the navigation targets.
    const speed=abs(v);
    const room=min(.193,speed*.185)*rise(0,.28,speed)*rise(.7,1.12,1+q*.84);
    const panoramic=1-room;
    const margin=max(min(40,M),(W-H*1.805)/2);
    const cap=min((W-margin*2)/press.widths[1],H*.245);
    const logoBase=min(cap*5.22,W*.536);
    const logoEnd=max(134,min(W*.139,H*.246,315));
    const markH=logoBase*66/748;
    const firstY=H*.502-cap*1.112;
    const y2=max(headH+peak/3.1+H*.025,H*.413);
    // The centre keys part first. This gap is also the centre of the first
    // model, so the scroll can reverse at any point without a camera cut.
    const spread=base+gap;
    const project=x=>W*.5+panoramic*(x*spread+(ease(.5+x/1.6)-.5)*grow);
    const letters=[0,1].map(i=>({
      x:margin-grid*W*1.07,y:firstY+i*1.216*cap,h:cap
    }));
    const seam=firstY+1.154*cap;
    const stageMix=rise(.18,.97,lead);
    const scaleIn=mix(.235,1,stageMix);
    const focusY=mix(seam,y2,stageMix);
    const edge=(i,s)=>{
      const pos=project(i-max(0,q)+s*.5)-s*gap*.5*panoramic;
      return W*.5+(pos-W*.5)*scaleIn;
    };
    const reveal=rise(.018,.614,grid);
    const finish=clamp(q-finalWork);
    const closing=ease(finish);
    list.style.opacity=mix(rise(.195,.498,lead)*(1-rise(.63,.93,finish)),1,reveal);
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
    air.style.opacity=space;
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
    const slow=abs(v)<.23&&!flight&&!drag;
    const current=grid===1?hover:!grid&&focus>=0&&focus<count&&(abs(q-focus)<.497&&slow||focus===0&&q<0&&lead>.604&&abs(v)<.78)?focus:-1;
    const spacing=gridW*1.031;
    for(const card of cards){
      const {i,box,link,art,label,button}=card;
      const high=i<split;
      const delta=i-q;
      const a=edge(i,-1),b=edge(i,1);
      if(!images[i].dataset.sharp&&abs(delta)<1.17&&peak*devicePixelRatio>670){
        images[i].dataset.sharp='true';images[i].src=projects[i].image;
      }
      const amt=clamp((b-a-base*panoramic)/(peak-base)/panoramic);
      const dx=(a+b)*.5;
      const sideEntry=i>0?rise(.72,1,lead):1;
      const camX=dx-closing*W*.263+(1-sideEntry)*W*.184;
      const camY=focusY+stageMix*frame*(1-amt)*.035;
      const ix=i-(high?0:split);
      const indexX=W*.5+spacing*(ix-((high?split:count-split)-1)*.5);
      const indexY=H*.542+(high?-1:1)*min(H*.174,gridW*.361+H*.051);
      const t=ease(grid+sin(PI*grid)*.019*((i-finalWork/2)/max(1,finalWork)));
      const width=mix(b-a,gridW*.936,t);
      const height=width/1.55;
      const shift=sin(PI*grid)*clamp((camX-clamp(camX,0,W))*.109,-W*.198,W*.198);
      const cx=mix(camX,indexX,t)-shift;
      const cy=mix(camY,indexY,t)+(high?-1:1)*sin(PI*grid)*min(H*.053,width*.125);
      const left=cx-width*.5,top=cy-height*.5;
      card.bounds={cx,cy,width,height};
      const seen=left<W+4&&left+width>-4&&width>9&&(lead>.119||grid>.004);
      const accessible=(finish<.45&&lead>.654&&sideEntry>.32||t>.42)&&seen&&left+width*.675>=0&&left+width*.325<=W&&(!gridMove||gridTo&&t>.61);
      if(box.inert===!!accessible){
        box.inert=!accessible;box.setAttribute('aria-hidden',String(!accessible));
      }
      if(!seen){if(!box.hidden)box.hidden=true;continue}
      box.hidden=false;
      box.style.opacity=mix(sideEntry,1,reveal);
      const smooth=motion?1:0;
      const pitch=clamp(delta,-1,1)*mix(.347,1,stageMix);
      const turn=(1-grid)*smooth*((1-amt)*pitch*-7.25+v*7.4);
      const slant=(1-grid)*smooth*(v*2.22+sin(time*.887+i*1.315)*.23*(1-amt));
      const scaleRot=abs(turn)>0.001||abs(slant)>0.001;
      box.style.width=width.toFixed(2)+'px';box.style.height=height.toFixed(2)+'px';
      box.style.transform=translate(left,top);
      // Only the miniature follows the pointer. Keep its label and button
      // anchored on the rail, also when returning via browser history.
      const depth=frame*(1-t)*smooth;
      const xParallax=depth*mx*.014*(1-amt);
      const yParallax=depth*stageMix*(.018*v*clamp(delta,-1.1,1.1)-.012*my*(1-amt));
      const shiftArt=abs(xParallax)+abs(yParallax)>.01?translate(xParallax,yParallax):'';
      art.style.transform=shiftArt+(scaleRot?` perspective(1500px) rotateY(${turn.toFixed(2)}deg) rotateZ(${slant.toFixed(2)}deg)`:'');
      const smallType=clamp(min(.01075*W,.0178*H),13,23);
      const bigType=min(H*.0505,W*.0375);
      const typeSize=mix(mix(smallType,bigType,ease(amt)),clamp(min(.01135*W,.0205*H),12,23),t);
      label.style.fontSize=(round(typeSize*8)*.125)+'px';
      const clearance=min(cx,W-cx)-(card.em||0)*typeSize*.5;
      const caption=rise(0,1.25*typeSize,clearance);
      label.style.opacity=caption*mix((.69+.31*amt)*rise(.661,.921,lead),1,t);
      const inspectShow=(grid===1?hover===i||box.contains(document.activeElement):lead>.866&&amt>.6&&grid<.4);
      button.hidden=!inspectShow;
      if(inspectShow)button.style.opacity=grid===1?1:ease((amt-.59)/.36)*rise(.866,.977,lead);
    }
    updateLive(current);
    invite.hidden=grid>.002||q<finalWork-.88||finish>.28;
    if(!invite.hidden){
      const peek=rise(finalWork-.77,finalWork-.025,q);
      invite.style.transform=translate((1-peek+rise(.02,.246,finish))*W*.21,0);
      invite.style.opacity=peek*(1-rise(.015,.18,finish));
      invite.inert=peek<.52||finish>.12;
    }
    end.hidden=!bookend||grid>.997;
    end.inert=gridTo===1||grid>.2||finish<.86;
    if(!end.hidden){
      const land=rise(.27,.965,finish);
      end.style.transform=translate(endX+W*(grid+(1-land)*.46),endY-endGap);
      end.style.opacity=space*rise(.38,.69,finish);
      links.style.clipPath=land===1?'none':'inset(0 '+((1-land)*100)+'% 0 0)';
    }
    const trackX=scaleOffset+scaleWidth*(q-home)/(last-home);
    if(grid<1)land.draw({...state,H:screenH,artHeight:H,trackX,trackY:screenH-top*.5,x:W*(mx+1)*.5,y:H*(1-my)*.5,
      anchor:cards[0].bounds,peak,baseline:screenH-top*.5-17,frame,gap,grid,scaleOffset,scaleWidth,home});
    k.dataset.focus=names[focus+1];
  }

  function disabled(){
    return paused||Viewer.open||document.hidden||!chat.hidden||html.classList.contains('in-transit');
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
      want=clamp(drag.start+(drag.x-e.clientX)/step,home,last);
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
      prev:e.clientX,t:performance.now(),speed:0,start:q,marker,moved:false};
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
        want=clamp(want+clamp(drag.speed*134/step,-1.59,1.59),home,last);
      gesture={from:drag.start,marker:drag.marker};settle(drag.marker?45:79);
      wake();
    }
    cancelDrag();
  });
  addEventListener('pointercancel',()=>{press.release(true);cancelDrag()});
  addEventListener('blur',()=>{px=py=0;press.release(true);cancelDrag()});
  document.addEventListener('pointerleave',()=>{px=py=0;press.release(true)});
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
  for(const {i,link,art,box,button} of cards){
    const enter=()=>{if(gridTo&&hover!==i){hover=i;wake()}};
    const leave=()=>{if(hover===i&&!Viewer.open){hover=-1;wake()}};
    box.addEventListener('pointerenter',enter);box.addEventListener('pointerleave',leave);
    box.addEventListener('focusin',enter);box.addEventListener('focusout',e=>{if(!box.contains(e.relatedTarget))leave()});
    button.onclick=()=>inspect(i);
    link.addEventListener('click',e=>{
      if(!normalClick(e))return;
      clearTimeout(resetTimer);
      // A neighbouring card can open without becoming the centre of the rail.
      // Save the position the visitor actually came from for browser Back.
      remember(gridTo?'index':names[nearest(q)+1],q);
      if(reduced.matches||!window.AYRoute)return;
      e.preventDefault();
      AYRoute.open(link,ids[i],art);
    });
  }
  prev.onclick=()=>stepTo(-1);next.onclick=()=>stepTo(1);
  marks.forEach((b,j)=>b.onclick=()=>go(j-1));
  toggle.addEventListener('click',e=>{
    if(!normalClick(e))return;
    e.preventDefault();cancelDrag();setGrid(!gridTo);
  });
  invite.onclick=()=>go(last);
  logo.addEventListener('click',e=>{
    if(normalClick(e)){e.preventDefault();go(-1)}
  });
  let cinema;
  play.onclick=()=>{
    if(!window.AYFilm)return;
    cinema??=AYFilm({k,projects,ids,icon,reduced,onPause:on=>{
      if(on){press.release(true);workshop?.sleep();clearRest();cancelDrag();clearTimeout(resetTimer);Gallery.setVisible(false)}
      paused=on;play.setAttribute('aria-expanded',String(on));
      if(!on){Gallery.setVisible(true);prevTime=0;play.focus({preventScroll:true});wake()}
    },onPick:i=>{
      if(!gridTo){flight=null;v=0;q=want=i}
      remember(gridTo?'index':ids[i],q);
    }});
    cinema.open(gridTo||nearest(q)===last?0:max(0,nearest(q)));
  };
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||disabled())return;
    if(gridTo){
      if(e.key==='Escape'){setGrid(false);toggle.focus({preventScroll:true});return}
      if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
      const next={ArrowLeft:-1,ArrowRight:1,ArrowDown:split,ArrowUp:-split}[e.key];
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
    if(!document.hidden)wake();else{press.release(true);workshop?.sleep();cancelAnimationFrame(raf);raf=0;cancelDrag()}
  });
  addEventListener('pagehide',()=>{workshop?.sleep();clearRest();clearTimeout(resetTimer);clearTimeout(load);cancelAnimationFrame(raf);raf=0});
  addEventListener('pageshow',e=>{
    if(e.persisted){
      currentHash=location.hash;prevTime=0;
      if(gridTo&&location.hash==='#index'){hover=-1;wake();return}
      q=want=initialPosition(location.hash.slice(1));
      v=0;flight=null;wake();
    }
  });
  document.fonts.ready.then(()=>{letterWidth();fitContact();wake()});
  measure();q=want=initialPosition(scrollHash);
  if(scrollHash==='index')setGrid(true,true);
  else if(q===home||q>finalWork)press.start();
  wake();
};
