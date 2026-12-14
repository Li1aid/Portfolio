'use strict';
// The case study carries the artwork from the title into the monitor.
// Standalone embeds can still use the inline demonstrations.
if(!window.AYStory){
  const find=s=>document.querySelector(s);
  AYStudies({score:find('.ts-score'),type:find('.ts-type'),field:find('.ts-cowboy'),model:find('.exhibit')});
}else AYStory(({q,chapters,chapter,model,reduced})=>{
  const scene=q('.mx-opening'),stage=q('.mx-stage');
  // Keep the inline sections dormant while these deep links point into the film.
  for(const n of q('.workbench').querySelectorAll('#type,#cowboy'))n.removeAttribute('id');
  const stops={demo:1.48,type:1.48,gallery:2.81,cowboy:4.94,model:6.54};
  const length=6.62;
  scene.style.setProperty('--travel',100*length+'svh');
  chapters.append(scene);
  for(const [id,at] of Object.entries(stops)){
    const marker=document.createElement('div');
    marker.className='pf-cue';
    marker.style.top=100*at+'svh';
    scene.append(marker);
    chapter(marker,id,id==='demo'?'Opening':id,'#efede7','#141414');
  }
  stage.append(q('#folio-take').content.cloneNode(true),model);
  q('.mx-scroll').addEventListener('click',e=>{
    if(e.button||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();e.stopImmediatePropagation();
    q('#demo').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
    q('.ts-print').focus({preventScroll:true});
  },true);

  ProjectOpening(({find,state,wake,clamp,lerp,smooth,PI})=>{
    const cut=folioCut({q,stage,model,reduced,wake,clamp,lerp,smooth});
    const sky=find('.tape-sky');
    const {sin,cos,max,min,floor,round,exp,abs}=Math;
    const glyphs={
      T:[127,127,28,28,28,28,28,28],
      H:[99,99,99,127,127,99,99,99],
      I:[126,126,24,24,24,24,126,126],
      S:[62,127,96,126,63,3,127,62],
      P:[126,127,99,99,127,126,96,96],
      O:[62,127,99,99,99,99,127,62],
      R:[126,127,99,99,126,124,110,103],
      F:[127,127,96,126,126,96,96,96],
      L:[96,96,96,96,96,96,127,127]
    };
    const letters=[];
    ['THIS','PORTFOLIO'].forEach((word,line)=>{
      const x0=(72-word.length*8)/2;
      [...word].forEach((ch,i)=>{
        let d='';
        glyphs[ch].forEach((row,y)=>{
          for(let j=0;j<7;j++){
            if(row&1<<(6-j))d+=`M${i*8+j+x0} ${line*10+y}h1v1h-1z`;
          }
        });
        const faces=[['#111c50',1.34],['#9b4028',.92],['#e9832f',.57],[line?'#fff1c6':'#ffcb37',0]];
        letters.push(`<g style="--k:${letters.length}">${faces.map(([col,y])=>`<path transform="translate(0 ${y})" d="${d}" fill="${col}"/>`).join('')}</g>`);
      });
    });
    const heading=find('.tape-heading');
    heading.innerHTML=`<svg shape-rendering="crispEdges" viewBox="-.5 0 72 20" aria-hidden="true">${letters.join('')}</svg>`;
    const headingEls=[...heading.querySelectorAll('g')];
    const actor=find('.tape-hero');
    const sprite=document.createElement('canvas');
    sprite.width=sprite.height=48;
    const ink=sprite.getContext('2d');
    let facing=1,frame=null;
    actor.append(sprite);
    const track=find('.tape-pin');
    const cv=find('.tape-land'),ctx=cv.getContext('2d',{alpha:true});
    let W,H,px,top,runner=0,goal=0,spring=0,v=0;
    let seed=21;
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    const haze=Array.from({length:21},()=>[random(),.11+random()*.57,floor(1+random()*3)]);
    const stars=Array.from({length:62},()=>[random(),random()*.62,random()*11]);
    const painter=(x,y,w,h,fill)=>{
      ctx.fillStyle=fill;ctx.fillRect(round(x),round(y),round(w),round(h));
    };
    function cloud(x,y,s){
      const col='#fff2d168';
      for(const [a,b,l,m] of [[0,0,26,2],[4,-2,6,2],[8,-5,8,5],[10,-7,4,2],[16,-3,3,3],[20,-1,4,1],[-6,3,8,1]]){
        painter(x+a*s,y+b*s,l*s,m*s,col);
      }
    }
    function land(t,p,pos){
      ctx.clearRect(0,0,W,H);
      // Dithered bands keep the horizon at a fixed pixel size when resizing.
      for(const [x,y,j] of stars){
        let a=x*W-p*31-j*p*2;if(a<0)a+=W;
        const r=sin(t*1.62+j);
        if(r>.76){painter(a-1,y*H,3,1,'#fff2ad');painter(a,y*H-1,1,3,'#fff2ad')}
        else painter(a,y*H,1,1,'#fff5cd86');
      }
      for(const [u,y,s] of haze){
        let x=(((W+132)*u-t*s*1.445-126*p-.034*pos)%(W+132)+(W+132))%(W+132)-87;
        cloud(x,H*y,s*.58);
      }
      const data=[
        [H*.643,.081,'#8298eb','#adbfee',72],
        [H*.718,.053,'#465ec4','#7184dd',123],
        [H*.76,.026,'#223788','#354eaf',190]
      ];
      for(const [layer,[base,h,color,lit,speed]] of data.entries()){
        const d=round((t*.053+p*2.1)*speed+.175*pos);
        const peak=x=>{
          let u=x*.014+layer*2;
          return round(base-H*h*(.54*sin(u*1.41)+.4*sin(u*3.86)+.29*cos(u*5.54)+.09*sin(u*18.66)));
        };
        let last=peak(d);
        for(let x=0;x<W;x++){
          let y=peak(d+x);
          painter(x,y,1,top-y+1,color);
          if(y<last||cos((x+d)*.113)<.133)painter(x,y,1,1+((x+d)%4),lit);
          if((x+d)%11===0)painter(x,y+6,1,1,lit);
          last=y;
        }
      }
      const travel=round(t*34+p*640+pos*.71);
      for(let x=-15;x<W+14;x++){
        const k=x+travel;
        if(k%47!==0&&k%103!==0)continue;
        const h=7+floor(24*(sin(k*5.614)+1)*.5);
        for(let j=0;j<h;j++){
          const size=round(j*.18)+(j%6===4?1:0);
          painter(x-size,top-h+j,1+size*2,1,'#142364');
          if(j%4===3)painter(x-size,top-h+j,Math.ceil(size*.7),1,'#304ca2');
        }
      }
      // A running line of small flecks marks the path taken by the playhead.
      for(let i=0;i<15;i++){
        const a=(i/15+t*1.12)%1;
        const x=runner*W-11-29*a;
        painter(x,top-1-Math.floor(5*sin(PI*a)*(1+(i%3))),i%2+1,1,a<.4?'#ffc734':'#fff3c89c');
      }
    }
    function jump(){
      if(!state.reduce&&spring<.004){v=1.25;wake()}
    }
    sky.addEventListener('click',e=>{if(!e.target.closest('a,button'))jump()});
    find('.tape-jump').onclick=jump;
    return {get continuous(){return state.amount*length<.94},fit(s){
      W=clamp(round(s.w/3.45),295,785);H=round(s.h*W/s.w);
      cv.width=W;cv.height=H;top=floor(H*.806);px=cv.height/s.h;
      find('.tape-jump').hidden=s.reduce;
      cut.fit(s);
    },draw(s){
      const u=s.amount*length;
      const p=smooth(0,.89,u),t=s.time;
      const drop=smooth(.51,1.23,u);
      sky.style.transform='scale('+(1+drop*.34)+')';
      sky.style.opacity=1-smooth(.57,.882,u);
      sky.style.visibility=u>=.93?'hidden':'visible';
      sky.style.setProperty('--controls',1-smooth(.23,.54,u));
      sky.inert=u>.54;
      const keep=cut.draw(s,u);
      if(u>=.93)return keep;
      const dt=s.paused||s.reduce?0:s.dt;
      const aim=s.over&&!s.paused&&!s.reduce?clamp(s.x*.5+.5,.103,.909):.303+.061*sin(.77*t);
      goal=lerp(aim,.178+.71*p,p);
      if(!runner||s.reduce)runner=goal;
      runner=lerp(runner,goal,1-exp(-s.dt*6.83));
      if(spring>0||v>0){v-=4.51*dt;spring=max(0,spring+v*dt)}
      if(abs(aim-runner)>.034)facing=aim<runner?-1:1;
      const next=spring>.005?AYTraveller.make('r4'):AYTraveller.sample(t,!s.reduce,t*13.4+p*56);
      if(frame!==next){
        ink.clearRect(0,0,48,48);
        ink.drawImage(next,0,0);frame=next;
      }
      const x=round(s.w*runner);
      actor.style.transform=`translate(calc(${x}px - 50%),calc(2% - ${round(spring*s.h)}px)) scaleX(${facing})`;
      track.style.transform=`translateX(calc(${x}px - 50%))`;
      for(const [i,g] of headingEls.entries()){
        const y=smooth(.016*(i%5),.48+.016*(i%6),p);
        g.style.transform=`translateY(${-440*y}%)`;
      }
      land(t,p,x*px);
      return keep||abs(runner-goal)>.001;
    }};
  });
});

function folioCut({q,stage,model,reduced,wake,clamp,lerp:mix,smooth:rise}){
  const {min,max,abs,round,floor,sin}=Math;
  const $=selector=>q(selector,stage);
  const mark=q('.cs-name'),plate=$('.ts-lockup'),type=$('.ts-print');
  const blocks=$('.ts-blocks'),press=AYPress(blocks,wake,reduced);
  const svg=mark.querySelector('svg').cloneNode(true);
  svg.setAttribute('viewBox','-14 4 748 66');
  svg.querySelectorAll('path').forEach(n=>n.classList.add('nm'));
  svg.insertAdjacentHTML('afterbegin','<rect class="nmbg" x="-14" y="4" width="748" height="66" fill="#f2c12e" stroke="none"/>');
  plate.append(svg);
  const signature=AYOpening.signature(svg),band=q('.nmbg',plate);
  // Inspect the outlines on the actual wordmark, at the same source time.
  const wire=document.createElementNS(svg.namespaceURI,'g');
  wire.setAttribute('class','pf-outline');
  const paths=Array.from(svg.querySelectorAll('.nm'));
  paths.forEach(path=>{
    const item=path.cloneNode(false);
    item.removeAttribute('class');item.removeAttribute('style');
    wire.append(item);
  });
  svg.insertBefore(wire,paths[0]);
  const pen=document.createElementNS(svg.namespaceURI,'circle');
  pen.setAttribute('r','4.75');pen.setAttribute('class','pf-pen');svg.append(pen);
  const lengths=paths.map(item=>item.getTotalLength());
  function trace(p){
    const visible=annotation&&u>=1.21&&p<.999;
    wire.style.display=visible?'':'none';
    pen.style.display=visible?'':'none';
    if(!visible)return;
    const index=clamp(floor((p-.056)/.054),0,paths.length-1);
    const ink=AYOpening.ink(p,index);
    const end=paths[index].getPointAtLength(lengths[index]*ink.stroke);
    pen.setAttribute('cx',end.x);pen.setAttribute('cy',end.y);
    if(ink.stroke>.995||p<.056)pen.style.display='none';
  }
  const edit=Studio.state.edit;
  const film=$('.pf-strip'),ctx=film.getContext('2d');
  const notes=$('.pf-notes'),line=$('.pf-line path'),dot=$('.pf-line circle'),copy=$('.pf-notes p');
  const controls=$('.pf-controls'),toggle=$('.pf-annotations');
  const handheld=document.documentElement.classList.contains('phone-site');
  let portrait=false;
  if(handheld)toggle.setAttribute('aria-label','Annotations');
  const bar=$('.pf-time'),play=$('.pf-play'),slow=$('.pf-slow'),scrub=q('input',bar);
  const duration=AYOpening.duration;
  const range=$('.pf-scrub input'),projects=$('.pf-scrub');
  const poses=$('.pf-cycle'),run=$('.pf-run');
  const ids=Gallery.keys.slice(1,-1);
  const names=Array.from(document.querySelectorAll('.cs-run a'),a=>a.getAttribute('aria-label'));
  // Positions are local to each 74-pixel landscape. The runner’s
  // note follows the playhead instead.
  const scenes={
    chunks:['I drew a different pixel scene for each stop on the progress bar.'],
    lightwell:['Lightwell’s arches stretch along the horizon.',-156,31],
    colab:['CoLab’s swing keeps moving when you stop scrolling.',136,27],
    gyn:['Research papers rise from the books in Gyn Radar.',-66,46],
    portfolio:['A red flag above the pines marks the last project.',149,58]
  };
  function still(src){
    const image=new Image();
    image.decoding='async';image.onload=wake;image.src=src;
    return image;
  }
  // Use the same narrow compositions and opening frames as the homepage.
  const art=ids.map(id=>[still(AYRibbon.strip(id)),still(AYRibbon.cover(id))]);
  function picture(image,x,y,w,h,alpha){
    if(!image.naturalWidth||alpha<.002||w<1||h<1)return;
    const size=max(w/image.naturalWidth,h/image.naturalHeight);
    const sw=w/size,sh=h/size;
    ctx.globalAlpha=alpha;
    ctx.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)/2,sw,sh,x,y,w,h);
  }
  const way=AYWay(ids,wake);
  const frames=Array.from({length:8},(_,i)=>AYTraveller.make('r'+i));
  let W,H,dpr,left,top,corner,cap,margin,base,firstY,ratio,trackStart,trackWidth;
  let u=0,previous=0,playTime=1,playing=false,rate=1,annotation=true,interactive=false;
  let manual=null,pos=0,pan=0,drag=null,step=0,running=!reduced.matches,hold=-1;
  let annotated=false,started=false,pulling=false,previousFeed=-1,lastPose=-1;
  let clock=0,mouseX=0,mouseY=0;
  function show(node,a,enable=true){
    const text=clamp(a).toFixed(4);
    if(node.style.opacity!==text)node.style.opacity=text;
    const off=a<=.03||!enable;
    if(node.inert!==off)node.inert=off;
    const visibility=a<=.001?'hidden':'visible';
    if(node.style.visibility!==visibility)node.style.visibility=visibility;
  }
  function fit(s){
    W=s.w;H=s.h;portrait=handheld&&W<H;dpr=min(devicePixelRatio,2,2160/W);
    film.width=round(W*dpr);film.height=round(H*dpr);
    const bounds=mark.getBoundingClientRect();
    left=bounds.left;top=bounds.top+bounds.height/2;corner=mark.querySelector('svg').getBoundingClientRect().width;
    margin=max(W*.054,(W-H*1.79)/2);
    cap=min((W-2*margin)/press.widths[1],H*.218);
    margin=(W-cap*press.widths[1])*.5;
    base=portrait?W*.652:min(cap*5.22,W*.533);
    firstY=H*(portrait?.56:.515)-cap*1.05;
    const view=$('#study-view');
    const widthModel=min(view.clientWidth*1.06,view.clientHeight*1.55,W-2);
    ratio=max(W,1.55*H)/max(1,widthModel);
    // The cowboy stands over the centre of the actual range thumb.
    const track=range.getBoundingClientRect();
    const thumb=parseFloat(getComputedStyle(projects).getPropertyValue('--thumb'));
    trackStart=track.left+thumb/2;
    trackWidth=track.width-thumb;
    previousFeed=-1;
  }
  function setPlay(active){
    playing=active;
    const label=active?'Pause':playTime>=1?'Replay':'Play';
    if(play.dataset.mode===label)return;
    play.dataset.mode=label;
    q('span',play).textContent=label;
    play.setAttribute('aria-label',label+' opening');
  }
  function restore(){playTime=1;setPlay(false)}
  function replay(){
    if(playTime>=1)playTime=0;
    setPlay(!playing);wake();
  }
  play.onclick=replay;
  slow.onclick=()=>{
    rate=rate===1?.25:1;
    slow.setAttribute('aria-pressed',String(rate!==1));
    if(!playing)replay();
  };
  scrub.max=duration;
  scrub.oninput=()=>{playTime=+scrub.value/duration;setPlay(false);wake()};
  toggle.onclick=()=>{
    annotation=!annotation;
    toggle.setAttribute('aria-pressed',String(annotation));wake();
  };
  let inspect=null,heldAt=0,touched=false;
  function pointer(e){
    if(!interactive||reduced.matches)return;
    const b=type.getBoundingClientRect();
    press.point({clientX:e.clientX-b.left,clientY:e.clientY-b.top,isPrimary:e.isPrimary,pointerType:e.pointerType},e.type==='pointerdown',handheld);
    if(e.type==='pointerdown')heldAt=performance.now();
    wake();
  }
  type.addEventListener('pointermove',pointer);
  type.addEventListener('pointerdown',e=>{
    if(!e.button){if(e.pointerType==='mouse')e.preventDefault();pointer(e)}
  });
  type.addEventListener('pointerleave',()=>{heldAt=0;touched=false;press.release(true);wake()});
  addEventListener('pointerup',e=>{heldAt=0;press.release(e.pointerType==='touch');wake()});
  addEventListener('pointercancel',()=>{heldAt=0;touched=false;press.release(true);wake()});
  addEventListener('keydown',e=>{
    if(interactive&&!Viewer.open&&!e.defaultPrevented&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&
       !e.target.closest('input,textarea,button,a,[contenteditable]'))press.key(e);
  });
  function choose(value){
    manual=clamp(value,0,ids.length-1);wake();
  }
  range.max=ids.length-1;
  projects.style.setProperty('--stops',range.max);
  range.oninput=()=>choose(+range.value);
  film.onpointerdown=e=>{
    if(!e.isPrimary||e.button||u<2.52||u>4.39)return;
    film.setPointerCapture(e.pointerId);
    drag={x:e.clientX,from:pos};
    film.classList.add('dragging');
  };
  film.onpointermove=e=>{
    if(drag)choose(drag.from+(drag.x-e.clientX)/(W*.36));
  };
  film.onlostpointercapture=()=>{
    if(drag&&manual!==null)choose(round(manual));
    drag=null;film.classList.remove('dragging');
  };
  range.onchange=()=>choose(round(+range.value));
  range.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();choose(round(manual??pos)+(e.key==='ArrowRight'?1:-1));
    }
  };
  function gait(on){
    running=on;hold=on?-1:floor(step);
    run.classList.toggle('is-still',!on);
    run.textContent=on?'Pause run':'Play run';wake();
  }
  run.onclick=()=>gait(!running);
  const poseKeys=frames.map((_,i)=>{
    const b=document.createElement('button');
    b.type='button';b.setAttribute('aria-label','Running pose '+(i+1));
    b.onclick=()=>{step=i;gait(false)};
    q('span',poses).append(b);return b;
  });
  reduced.addEventListener('change',()=>{gait(!reduced.matches);restore()});
  gait(running);
  const blue='#2145ca';
  const paper='#efede7';
  // A note is tied to a point on the artwork. Keep one note on screen at
  // a time, with its leader ending before the edge of the actual letter.
  function note(text,point,x,y,a,place=false){
    if(!annotation||!text||a<.01)return;
    annotated=true;show(notes,a);
    if(copy.textContent!==text)copy.textContent=text;
    notes.classList.toggle('place',place);
    let [ex,ey]=point,tx=round(x),ty=round(y);
    // On a tall canvas the annotation has a horizontal band of its own.
    if(portrait){
      tx=round(W*.09);ty=round(H*(place?.64:.21));
      ex=clamp(ex,tx+10,W-tx-10);
    }
    notes.style.color=place&&AYRibbon.dark?'#b4c6ff':blue;
    copy.style.transform='translate3d('+tx+'px,calc('+ty+'px - 50%),0)';
    if(portrait){
      const tail=ty+min(H*.081,57);
      const edge=place?ey-4:ey-7;
      line.setAttribute('d','M'+ex+' '+edge+' V'+tail);
      ey=edge;
    }else if(place){
      // Keep the leader under the side preview and out of the project title.
      const tail=tx+W*.012;
      line.setAttribute('d','M'+ex+' '+ey+' L'+tail+' '+(ty+H*.078)+' V'+(ty+H*.049));
    }else{
      const corner=ty<ey-H*.14?ex:tx-W*.03;
      line.setAttribute('d','M'+ex+' '+ey+' L'+corner+' '+ty+' H'+(tx-12));
    }
    dot.setAttribute('cx',ex);dot.setAttribute('cy',ey);
    notes.setAttribute('aria-hidden','false');
  }
  // Match the source timing even in slow motion. The first pass follows
  // scroll, and the time control replays both rows and the signature.
  function lettering(s,lead){
    if(!started&&u>.09){started=true;press.start()}
    if(u<1.23||lead>.002){if(playing||playTime!==1)restore()}
    if(playing&&press.ready){
      playTime=min(1,playTime+s.dt*rate*1000/duration);
      if(playTime>=1)setPlay(false);
    }
    const progress=min(playTime,clamp((u-.35)/.91));
    const mount=rise(.695,1.27,u),lift=rise(0,.354,lead);
    const width=mix(mix(W*.855,base,mount),corner*748/720,lift);
    const anchor=mix(mix(W*.0725,margin,mount),left-14*corner/720,lift);
    const py=mix(mix(H*.391-W*.0377,firstY-cap*.121-base*66/748,mount),top-width*33/748,lift);
    plate.style.width=width+'px';
    plate.style.transform='translate3d('+anchor+'px,'+py+'px,0)';
    band.style.opacity=1-rise(.60,1,lift);
    signature(progress);trace(progress);
    const inCorner=rise(.32,.45,lead);
    const clearOfLetters=1-rise(.53,.66,lead)+rise(.86,.96,lead);
    const outsideGlass=1-rise(5.31,5.58,u)+rise(6.28,6.51,u);
    show(plate,rise(.265,.415,u)*(1-inCorner),false);
    show(mark,(1-rise(.26,.347,u)+inCorner*clearOfLetters)*outsideGlass);
    interactive=u>1.20&&lead<.042;
    if(!interactive){
      press.release(true);heldAt=0;inspect=null;touched=false;
    }
    if(inspect){
      inspect.amount=mix(inspect.amount,heldAt?1:0,1-Math.exp(-s.dt*14));
      if(!heldAt&&inspect.amount<.001)inspect=null;
    }
    const visible=u>.752&&lead<.998;
    if(visible||!blocks.hidden){
      // The type settles against the lower edge of the travelling signature.
      // It never has to enter through the edge of the viewport.
      const y=mount===1?firstY:max(firstY,py+width*66/748+cap*.121);
      blocks.style.opacity=rise(.752,1.035,u);
      press.draw({W,H,tx:mouseX,ty:mouseY,lead,ms:performance.now(),visible,
        letters:[0,1].map(i=>({x:margin,y:y+i*cap*1.216,h:cap})),
        intro:1-progress,interactive,inspect,grid:0,motion:!s.reduce});
      if(interactive){
        const hit=press.contact;
        if(!s.down)touched=!!hit;
        if(heldAt&&!inspect&&hit&&performance.now()-heldAt>150)inspect={...hit,amount:0};
      }
    }
    show(type,1-rise(.94,1,lead),interactive);
    const ms=round(progress*duration);
    if(scrub.valueAsNumber!==ms){
      scrub.value=ms;scrub.setAttribute('aria-valuetext',ms+' milliseconds');
      scrub.style.setProperty('--played',100*progress+'%');
      q('output',bar).textContent=(ms/1000).toFixed(2)+' s';
    }
    if(u>1.085&&lead<.21){
      const text=inspect?'I bevelled the edges in Blender so they catch the light as the letter turns.':
        touched&&playTime===1?(handheld?'Hold a letter to turn it.':'Hold a letter to turn it. The cursor follows its outline, including the hole in the O.'):
        playTime<.63?'I staggered the SVG paths by 64 ms so the letters overlap as they fill.':
        'The G in YANG fills in just as the last S in PRODUCTS lands.';
      const point=(touched||inspect)&&playTime===1?[margin+cap*7.02,firstY+cap*.03]:[margin+base*.95,py+base*.04];
      const noteX=(touched||inspect)&&playTime===1?min(W*.734,point[0]+W*.041):W*.682;
      note(text,point,noteX,py+base*.038,rise(1.085,1.28,u)*(1-rise(.008,.18,lead)));
    }
  }
  // One drawing surface is also the live texture on the reel deck. The
  // image stays in sync when moving either way through the camera move.
  function gallery(s,lead,study){
    const opening=rise(.59,.998,lead);
    // Slow down at the centre of each project while scrolling. Dragging the
    // bar stays linear, so every scene is still directly reachable.
    const travel=rise(2.96,4.39,u)*(ids.length-1);
    const follow=travel-.105*sin(2*Math.PI*travel);
    if(u<2.48||u>4.45||(!drag&&abs(previous-u)>.015))manual=null;
    const target=manual??follow;
    const old=pos;
    const tracking=range.matches(':active');
    const weight=!tracking&&!s.reduce&&(manual!==null||abs(target-pos)>.15)?1-Math.exp(-s.dt*15):1;
    pos=abs(target-pos)<.0001?target:mix(pos,target,weight);
    const dv=(pos-old)/max(s.dt,.005);
    pan=mix(pan,clamp(dv,-1,1),s.reduce?1:1-Math.exp(-s.dt*12));
    if(abs(pan)<.001)pan=0;
    const selected=round(pos);
    const baseline=H*mix(.858,.878,study);
    const night=AYRibbon.dark?rise(.275,.694,lead)*(1-study):0;
    ctx.globalAlpha=1;
    film.style.cursor=study>.13?'default':drag?'grabbing':'grab';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.fillStyle=paper;ctx.fillRect(0,0,W+2,H+2);
    ctx.globalAlpha=night;ctx.fillStyle='#0c0c0e';ctx.fillRect(0,0,W,H);
    ctx.imageSmoothingEnabled=true;
    if(study>0){
      const sky=ctx.createLinearGradient(0,0,0,H);
      sky.addColorStop(0,'#a9c6ff');sky.addColorStop(.54,'#dce5f7');sky.addColorStop(.87,paper);
      ctx.fillStyle=sky;ctx.globalAlpha=study;ctx.fillRect(0,0,W,H);
    }
    if(study<1){
      // Keep room for the callouts under the same three curved screens.
      const projection=portrait?W*1.48:W;
      const panels=AYRibbon.arc({width:projection,height:H*.696,index:pos,count:ids.length,
        seam:firstY+1.154*cap,lead,pan:pan*.18});
      const fade=1-rise(.04,.81,study);
      for(const [i,panel] of panels.entries()){
        const {width:w,height:h,focus,opacity,open,crop}=panel;
        const cx=panel.cx-(projection-W)/2;
        const cy=panel.cy+H*(.04*lead-.61*study),x=cx-w/2,a=fade*opacity;
        if(a<.002||x>W||x+w<0)continue;
        ctx.save();ctx.beginPath();
        for(const sign of [-1,1]){
          for(let k=0;k<=24;k++){
            const px=x+w*(sign===1?24-k:k)/24;
            ctx.lineTo(px,cy+sign*h*.5*open/(1+.674*(px/W-.5)**2));
          }
        }
        ctx.clip();
        if(crop.mix<1)picture(art[i][1],x,cy-h/2,w,h,a);
        if(crop.mix)picture(art[i][0],x+crop.x,cy-h/2,crop.w,h,a*crop.mix);
        ctx.restore();
        const label=a*opening*rise(.46,.97,focus);
        if(label<.01)continue;
        const font=handheld?min(22,max(15,W*.041)):min(W*.013,H*.022);
        ctx.globalAlpha=label;ctx.fillStyle=AYRibbon.dark?'#f5f4ee':'#151514';
        ctx.font='540 '+font+'px "Archivo Display","Inter Tight",sans-serif';
        ctx.letterSpacing=(-font*.025)+'px';
        ctx.textAlign='center';ctx.textBaseline='top';
        ctx.fillText(names[i],cx,cy+h/2+font*.82,w);
      }
    }
    const cursor=mix(trackStart+trackWidth*pos/(ids.length-1),W*.49,study);
    const id=ids[selected],place=scenes[id];
    const walking=running&&study>.34;
    if(walking)step=(step+s.dt*8.5)%8;
    const phase=hold<0?floor(step):hold;
    ctx.globalAlpha=1;
    if(study>0){
      // Show every pose without a second diagram. Clicking one holds both
      // the enlarged drawing and its counterpart on the landscape below.
      const columns=portrait?4:8;
      const unit=portrait?min(W*.178,H*.118):min(W*.093,H*.147),stride=unit*1.075;
      const y=H*mix(.603,portrait?.491:.413,study);
      ctx.imageSmoothingEnabled=false;
      const left=(W-stride*columns)/2;
      poses.style.setProperty('--left',left+'px');
      poses.style.setProperty('--stride',stride+'px');
      poses.style.setProperty('--row',y+'px');
      for(let i=0;i<8;i++){
        const dx=left+stride*(i%columns+.5),on=i===phase;
        const cy=y+(portrait?(i<columns?-.69:.69)*stride:0);
        const a=rise(.10+i*.027,.744+i*.032,study);
        const size=on?unit*1.17:unit*.86,dy=cy+unit*(.84-a*.84)+(unit-size)*.48;
        ctx.globalAlpha=a;
        if(on){
          ctx.fillStyle='#ffcc34';
          ctx.fillRect(round(dx-.482*stride),round(cy-.618*unit),round(stride*.965),round(1.24*unit));
        }
        ctx.globalAlpha=a*(on?1:.62);
        ctx.drawImage(frames[i],round(dx-size/2),round(dy-size/2),round(size),round(size));
      }
      if(phase!==lastPose){
        poseKeys.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===phase)));
        lastPose=phase;
      }
      ctx.globalAlpha=1;
    }
    ctx.save();
    ctx.translate(0,H*.27*(1-opening));
    ctx.imageSmoothingEnabled=false;
    const pixelSize=portrait?min(W/320,H/485)*mix(.97,1.43,study):min(W/456,H/422)*mix(1,1.83,study);
    const landmark=way(ctx,{time:clock,W,H,q:pos,night,lead:opening,pan:study>.41?(walking?1:0):pan,
      tx:mouseX,motion:!s.reduce,scaleWidth:W,trackX:cursor,baseline,pixelSize,
      figureScale:.82,landmark:place.length>1?[place[1],place[2]]:null,
      pose:study>.34?frames[phase]:null});
    ctx.restore();
    ctx.globalAlpha=1;
    const name=names[selected]+'. '+place[0];
    if(range.getAttribute('aria-valuetext')!==name){
      range.setAttribute('aria-valuetext',name);
    }
    if(!tracking&&abs(range.valueAsNumber-pos)>.0049)range.value=pos;
    projects.style.setProperty('--position',100*pos/(ids.length-1)+'%');
    if(u>2.54&&study<.12){
      const pin=landmark??[cursor,baseline-37*pixelSize];
      const right=place[1]>0;
      const strength=rise(2.54,2.76,u)*(1-rise(0,.12,study))*
        (1-rise(.085,.32,abs(pos-selected)))*(1-rise(1.2,4,abs(dv)));
      note(place[0],pin,W*(right?.738:.078),H*.605,strength,true);
    }else if(study>.16){
      note('I drew the run on a 48 × 48 grid, with the arms four frames apart.',
        portrait?[W*.59,H*.491-min(W*.178,H*.118)*1.41]:[W*.543,H*.413-min(W*.093,H*.147)*.682],W*.61,H*.175,rise(.82,.982,study)*(1-rise(5.20,5.47,u)));
    }
  }
  function camera(t){
    const ready=Gallery.availability('portfolio')==='ready';
    const moving=t>0&&t<1&&ready;
    if(moving){
      if(!pulling){
        Studio.show('opening');Gallery.setAction('opening');pulling=true;
      }
      edit.feed=film;edit.pull=t;
      const id=round(clock*30);
      if(previousFeed!==id||previous!==u){Studio.paint();previousFeed=id}
    }else if(pulling){
      edit.pull=edit.feed=null;pulling=false;Studio.paint();
    }
    const blend=ready?rise(.001,.053,t):rise(0,.7,t);
    // A projected screen starts edge-to-edge. The camera reveals the
    // hardware first, then its controls become available for orbit and zoom.
    const k=ready?mix(ratio*1.003,1,rise(.868,1,t)):mix(1.24,1,t);
    model.style.setProperty('--view-scale',k);
    model.style.setProperty('--display-controls',rise(.96,1,t));
    show(model,blend,t>=1);
    if(t>0)show(film,1-blend,false);
  }
  function draw(s,progress){
    previous=u;u=progress;
    if(!s.reduce&&u<6.54)clock+=s.dt;
    mouseX=s.x;mouseY=s.y;
    const lead=rise(1.73,2.72,u);
    const study=rise(4.31,4.98,u);
    controls.classList.toggle('in-gallery',AYRibbon.dark&&lead>.48&&study<.49);
    const pull=rise(5.38,6.51,u);
    show(controls,rise(1.09,1.275,u)*(1-rise(1.76,1.95,u)+rise(2.44,2.64,u))*(1-rise(5.21,5.45,u)));
    show(bar,1-rise(1.73,1.96,u));
    show(projects,rise(2.38,2.73,u)*(1-rise(4.32,4.64,u)));
    show(poses,rise(.33,1,study));
    if(!pull)show(film,lead>.13?1:0,lead>.89&&study<.65);
    annotated=false;
    lettering(s,lead);
    if(lead>.13&&pull<1)gallery(s,lead,study);
    if(!annotated){
      show(notes,0);
      if(notes.getAttribute('aria-hidden')!=='true')notes.setAttribute('aria-hidden','true');
    }
    camera(pull);
    const scenery=lead>.14&&pull<.84&&(!s.reduce||running&&study>.34);
    return playing||!!heldAt||!!inspect||press.moving||scenery||abs(pos-(manual??pos))>.0001;
  }
  Gallery.change(wake);
  document.fonts.load('540 32px "Archivo Display"').then(wake);
  restore();
  return {draw,fit};
}
