'use strict';
window.ProjectOpening?.(({find,stage,state,wake,clamp,lerp,smooth,PI})=>{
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
  const logo=find('.tape-name svg');
  logo.innerHTML=SPR.name.map(l=>`<path d="${l.d}"/>`).join('');
  const trace=[...logo.children].map(o=>{
    const total=o.getTotalLength();o.style.strokeDasharray=total;
    return {o,total};
  });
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
  stage.addEventListener('click',e=>{if(!e.target.closest('a,button'))jump()});
  find('.tape-jump').onclick=jump;
  return {continuous:true,fit(s){
    W=clamp(round(s.w/3.45),295,785);H=round(s.h*W/s.w);
    cv.width=W;cv.height=H;top=floor(H*.806);px=cv.height/s.h;
    find('.tape-jump').hidden=s.reduce;
  },draw(s){
    const p=s.reduce?0:s.progress,t=s.time;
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
      const y=smooth(.024*(i%5),.52+.019*(i%6),p);
      g.style.transform=`translateY(${-440*y}%)`;
    }
    for(const [i,l] of trace.entries()){
      const a=smooth(.316+i*.047,.556+i*.044,p);
      l.o.style.fillOpacity=smooth(.54,.99,a);l.o.style.strokeDashoffset=l.total*(1-smooth(0,.74,a));
    }
    land(t,p,x*px);
    return abs(runner-goal)>.001;
  }};
});

window.AYStory?.(({q,all,el,panel,chapter,model,tools,archive,watch})=>{
  const ink='#101832',cream='#f4f0df',blue='#2744cc';
  const editor=panel('ts-edit');
  chapter(editor,'demo','Replay',ink,cream);
  editor.append(tools);
  const word=q('#lab-title',tools);
  word.classList.add('screen-title');
  const title=el('div','ts-stamp');
  title.setAttribute('aria-hidden','true');
  const alphabet={
    R:[126,127,99,99,126,124,110,103],E:[127,127,96,126,126,96,127,127],
    P:[126,127,99,99,127,126,96,96],L:[96,96,96,96,96,96,127,127],
    A:[62,127,99,99,127,127,99,99],Y:[99,99,99,54,62,28,28,28]
  };
  const paths=[...'REPLAY'].map((ch,i)=>{
    let d='';
    alphabet[ch].forEach((line,y)=>{
      for(let k=0;k<7;k++)if(line&1<<(6-k))d+=`M${i*8+k} ${y}h1v1h-1z`;
    });
    return `<path d="${d}" style="--drop:${i+1}"/>`;
  });
  title.innerHTML=`<svg viewBox="0 0 47 8" fill="currentColor">${paths.join('')}</svg>`;
  word.after(title);
  const deck=panel('ts-tape');
  chapter(deck,'tape','Tape deck',blue,cream);
  const rack=el('div','ts-rack',`<h2>Original frames</h2>
    <div class="ts-takes" role="group" aria-label="Load a homepage frame on the tape deck"></div>
    <button class="ts-project" type="button">View frame</button>`);
  const shots=all('img',archive),panorama=shots.pop(),contact=el('img','');
  contact.src=MiniKit.asset('Assets/site/home-4.jpg');contact.alt='The original yellow and black contact screen';
  contact.loading='lazy';contact.width=2160;contact.height=1215;shots.push(contact);
  const names=['Opening','Timeline','Knight','Contact'];
  const projector=el('dialog','ts-projector',`<div class="ts-film-stage"></div>
    <div class="ts-remote">
      <button type="button" aria-label="Previous frame">←</button>
      <b aria-live="polite"></b>
      <button type="button" aria-label="Next frame">→</button>
      <button type="button" class="ts-close">Close</button>
    </div>`);
  projector.setAttribute('aria-label','Earlier homepage designs');
  const screen=q('.ts-film-stage',projector),rackOpen=q('.ts-project',rack);
  const strip=q('.ts-takes',rack),edit=Studio.state.edit;
  let active=0;
  // A local file URL cannot be sampled by a WebGL texture. The portable
  // edition includes a copy of these four frames as embedded image data.
  if(location.protocol==='file:'){
    const embedded=document.createElement('script');
    embedded.src=MiniKit.asset('Assets/site/offline.js');
    embedded.onload=()=>shots.forEach((img,i)=>{
      img.src=MiniKit.asset('Assets/site/home-'+(i+1)+'.jpg');
    });
    document.head.append(embedded);
  }
  const hasScreen=()=>model.dataset.cover==='model'&&
    (location.protocol!=='file:'||shots[active].src.startsWith('data:image/'));
  function project(){
    const src=shots[active];
    const photo=src.cloneNode();
    photo.loading='eager';screen.replaceChildren(photo);
    q('b',projector).textContent=names[active];
    if(!projector.open)projector.showModal();
  }
  function show(i){
    active=(i+shots.length)%shots.length;
    rackOpen.textContent='View '+names[active].toLowerCase()+' frame';
    keys.forEach((b,j)=>b.setAttribute('aria-pressed',String(active===j)));
    if(projector.open)project();
    if(!hasScreen())return;
    const image=shots[active];
    image.loading='eager';
    const paint=()=>{
      if(shots[active]!==image||!image.naturalWidth)return;
      edit.film={image,id:active};
      Studio.show('archive');
    };
    if(image.complete)paint();else image.onload=paint;
  }
  const keys=shots.map((img,i)=>{
    const b=el('button','ts-cell');
    b.type='button';b.setAttribute('aria-label',names[i]);b.setAttribute('aria-pressed','false');
    b.append(img,el('span','',names[i]));
    b.onclick=()=>{show(i);if(!hasScreen())project()};
    strip.append(b);return b;
  });
  const turn=dir=>show(active+dir);
  const [prev,next,exit]=all('button',projector);
  prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);exit.onclick=()=>projector.close();
  projector.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
  };
  projector.onclick=e=>{if(e.target===projector)projector.close()};
  rackOpen.onclick=project;
  Studio.onView(id=>{
    keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(id==='archive'&&active===i)));
  });
  Studio.onPart(()=>keys.forEach(b=>b.setAttribute('aria-pressed','false')));
  rackOpen.textContent='View opening frame';
  deck.append(model,rack);
  const stripArt=panel('ts-land');
  stripArt.append(panorama);
  watch(stripArt,({progress,reduced})=>{
    panorama.style.translate=reduced?'none':(6-12*progress).toFixed(3)+'% 0';
  });
  archive.remove();
  document.body.append(projector);
});
