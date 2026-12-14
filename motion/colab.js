'use strict';
window.ProjectOpening?.(({T,renderer,find,stage,model,wake,state,PI,clamp,lerp,smooth})=>{
  const cv=find('canvas'),R=renderer(cv,2130000);
  const {min,max,sin,cos,sqrt,exp,abs}=Math;
  const world=new T.Scene(),cam=new T.OrthographicCamera(-8,8,5,-5,.01,42);
  const paper=new T.MeshStandardMaterial({color:0xfff3d4,roughness:.33,metalness:.04});
  const ink=new T.MeshStandardMaterial({color:0x223745,roughness:.34,metalness:.09});
  const gold=new T.MeshStandardMaterial({color:0xffb424,roughness:.37,metalness:.06});
  const chalk=new T.MeshStandardMaterial({color:0xf36a30});
  cam.position.z=18;
  world.environment=model.scene.environment;
  const light=new T.DirectionalLight(0xfff0dc,2.15);
  light.position.set(-3,5,16);
  const bounce=new T.DirectionalLight(0xffdfc4,.94);bounce.position.set(5.6,-4.2,4);
  world.add(light,bounce,new T.HemisphereLight(0xfff5ec,0xdf8654,.44));
  light.castShadow=true;
  Object.assign(light.shadow.camera,{left:-9,right:9,top:7.3,bottom:-7.3,near:1,far:29});
  light.shadow.camera.updateProjectionMatrix();light.shadow.mapSize.set(1536,1536);
  Object.assign(light.shadow,{radius:10,blurSamples:10,bias:-.00023,normalBias:.012});
  R.shadowMap.enabled=true;R.shadowMap.type=T.VSMShadowMap;
  const surface=new T.Mesh(new T.PlaneGeometry(66,30),new T.ShadowMaterial({color:0x501600,opacity:.215}));
  surface.position.z=-1.56;surface.receiveShadow=true;world.add(surface);
  const title=new T.Group();world.add(title);
  function mesh(parent,geometry,material,x=0,y=0,z=0){
    const o=new T.Mesh(geometry,material);parent.add(o);
    o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o;
  }
  // Individual moulds follow the classroom's original flask mark.
  const characters=[];
  function casting(shape,x,y,material,depth=.157,s=.021){
    const g=new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:true,bevelSegments:5,bevelSize:s,bevelThickness:s,curveSegments:28});
    g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3());g.translate(-c.x,-c.y,-c.z);
    const o=mesh(title,g,material,x+c.x,y+c.y,0);
    characters.push({o,x:o.position.x,y:o.position.y});
    return o;
  }
  const C=new T.Shape();C.absarc(0,0,.52,.737,PI*2-.737,false);
  C.absarc(0,0,.286,-.737,.737,true);C.closePath();
  casting(C,-1.21,0,paper);
  const O=new T.Shape();O.absarc(0,0,.342,0,2*PI,false);
  casting(O,-.57,-.163,ink);
  const feather=new T.Shape();
  feather.moveTo(-.116,-.302).lineTo(-.065,.043).lineTo(.124,.234);
  feather.quadraticCurveTo(.201,-.026,.131,-.123);feather.lineTo(-.031,-.309).closePath();
  const quill=casting(feather,-.57,-.163,gold,.004,.004);
  quill.position.z=.107;
  const L=new T.Shape();L.moveTo(0,.474).lineTo(.207,.474).lineTo(.207,-.309).lineTo(.478,-.309).lineTo(.569,-.497).lineTo(0,-.497).closePath();
  casting(L,-.149,0,paper);
  const A=new T.Shape();A.moveTo(-.426,-.416).lineTo(-.086,.443).lineTo(-.139,.443).lineTo(-.139,.526).lineTo(.139,.526).lineTo(.139,.443).lineTo(.086,.443).lineTo(.519,-.497).lineTo(.303,-.497).lineTo(.2,-.269).lineTo(-.195,-.269).lineTo(-.271,-.416).closePath();
  const hole=new T.Path();hole.moveTo(0,.197).lineTo(-.132,-.101).lineTo(.132,-.101).closePath();
  A.holes.push(hole);
  casting(A,.395,0,paper,.133,.013).position.z=-.196;
  const B=new T.Shape();B.moveTo(0,.475).lineTo(.373,.475);
  B.bezierCurveTo(.718,.475,.743,.126,.572,.015);B.bezierCurveTo(.807,-.113,.742,-.5,.386,-.5);
  B.lineTo(0,-.5).closePath();
  for(const [y,w] of [[.209,.457],[-.222,.492]]){
    const dot=new T.Path();
    dot.moveTo(.212,y-.101).lineTo(.212,y+.104).lineTo(.34,y+.104);
    dot.bezierCurveTo(w+.021,y+.112,w+.024,y-.099,.34,y-.101);
    dot.closePath();B.holes.push(dot);
  }
  casting(B,.976,0,paper);
  const bubbles=[[.393,.728,.058],[.557,.931,.048],[.3,.938,.026]].map(([x,y,r],i)=>mesh(title,new T.SphereGeometry(r,24,16),i===0?ink:gold,x,y,.028));
  // The positions below use the same units as the orthographic camera.
  let w=16,h=10,grab=null,slot=0,portrait=false,framing=1;
  const handheld=document.documentElement.classList.contains('phone-site');
  if(handheld)find('.co-help').lastChild.data='Tap or drag us';
  // Normalised camera coordinates keep the three animals away from the
  // controls, regardless of which animal occupies a seat.
  const seats=[[-.252,.232],[.232,-.046],[-.206,-.115]];
  const poses=[[-5.01,1.12,.854,.45,.25],[4.83,-1.69,1.48,-.27,-.15],[-3.54,-2.24,1.16,.44,.27]];
  const labels=[...stage.querySelectorAll('.co-labels span')];
  const toys=model.cast.map((src,i)=>{
    const g=new T.Group(),child=src.clone(true);
    child.position.set(0,0,0);child.rotation.set(0,0,0);child.scale.setScalar(1);
    child.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
    const box=new T.Box3().setFromObject(child),size=box.getSize(new T.Vector3());
    child.position.sub(box.getCenter(new T.Vector3()));
    g.add(child);world.add(g);
    const [x,y,scale,yaw,tilt]=poses[i];
    return {g,child,head:child.children[i===0?1:0],x,y,startX:x,startY:y,vx:0,vy:0,tilt,yaw,
      name:labels[i].textContent,r:scale*size.y*.47,scale,hot:0,flap:0};
  });
  const paths=[['lecture','Grid systems'],['terms','Glossary'],['team','Team-up']];
  const palette=find('.co-labels');
  const picker=document.createElement('button');
  picker.className='co-choose';picker.type='button';
  picker.textContent='Pick an activity';
  const balloon=document.createElement('span');
  balloon.className='co-say';balloon.hidden=true;
  stage.append(picker,balloon);
  let open=false,offset=0,under;
  palette.inert=true;
  function choose(on){
    open=on;
    picker.setAttribute('aria-expanded',String(on));
    picker.textContent=on?'Back to CoLab':'Pick an activity';
    palette.inert=!on;under=null;balloon.hidden=true;wake();
  }
  function visit(i){
    const area=document.getElementById(paths[i][0]);
    if(!area)return;
    history.replaceState(history.state,'','#'+paths[i][0]);
    area.scrollIntoView({behavior:state.reduce?'instant':'smooth',block:'start'});
    area.focus({preventScroll:true});
  }
  function sync(){
    labels.forEach((label,i)=>{
      const n=(i-slot+3)%3;
      const action=document.createElement('button');
      action.type='button';
      action.innerHTML=paths[n][1]+' <span aria-hidden="true">↗</span>';
      action.setAttribute('aria-label',toys[n].name+', open '+paths[n][1]);
      action.onclick=()=>visit(n);
      label.replaceChildren(action);
    });
  }
  sync();picker.onclick=()=>choose(!open);
  picker.setAttribute('aria-expanded','false');
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&open&&!e.defaultPrevented&&state.exit<.5&&!document.querySelector('dialog[open]'))choose(false);
  });
  function position(e){
    const box=cv.getBoundingClientRect();
    return {x:w*((e.clientX-box.left)/box.width-.5),y:h*(.5-(e.clientY-box.top)/box.height)};
  }
  function pick(pt){
    return toys.find(o=>Math.hypot(o.x-pt.x,o.y-pt.y)<o.r*(handheld?framing*1.08:.95));
  }
  cv.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button)return;
    const p=position(e),toy=pick(p);
    if(!toy)return;
    cv.setPointerCapture(e.pointerId);
    grab={toy,dx:p.x-toy.x,dy:p.y-toy.y,x:p.x,y:p.y,px:e.clientX,py:e.clientY,travel:0};
    balloon.hidden=true;
    toy.flap=1;cv.style.cursor='grabbing';wake();
  });
  cv.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    const pt=position(e);
    if(grab){
      grab.x=pt.x;grab.y=pt.y;
      grab.travel=max(grab.travel,Math.hypot(e.clientX-grab.px,e.clientY-grab.py));wake();return;
    }
    under=pick(pt);
    cv.style.cursor=under?(open?'pointer':'grab'):'';
    balloon.hidden=!under||open;
    if(under&&!open){
      balloon.textContent=paths[toys.indexOf(under)][1]+' ↗';
      balloon.style.left=e.clientX+'px';balloon.style.top=e.clientY+'px';
    }
    wake();
  });
  cv.addEventListener('pointerup',e=>{if(grab&&grab.travel<6)visit(toys.indexOf(grab.toy))});
  cv.addEventListener('pointerleave',()=>{under=null;balloon.hidden=true;wake()});
  cv.addEventListener('lostpointercapture',()=>{
    if(!grab)return;
    grab.toy.vy+=2.1;grab.toy.flap=1;grab=null;cv.style.cursor='';wake();
  });
  find('.co-shuffle').onclick=()=>{
    slot=(slot+1)%3;
    toys.forEach((o,i)=>{
      o.vy+=2.52+3.12*i;o.flap=1;
      if(i===0)sync();
      labels[(i+slot)%3].animate([{opacity:0},{opacity:1}],{duration:state.reduce?0:480});
    });
    wake();
  };


  function step(dt,p,still){

    for(const [i,o] of toys.entries()){
      const picked=grab?.toy===o,j=(i+slot)%3,place=poses[j];
      const tx=portrait?lerp(w*seats[j][0],w*(j-1)*.311,p):lerp(place[0]*framing,(j-1)*min(w*.26,4.5),p);
      const ty=portrait?lerp(h*seats[j][1],.26,p):lerp(place[1]*framing,-.81,p);
      const k=picked?310:101,drag=picked?25:15.3;
      const x=picked?grab.x-grab.dx:tx;
      const y=picked?grab.y-grab.dy:ty;
      if(still){o.x=x;o.y=y;o.vx=o.vy=0}
      else{
        const dx=(x-o.x)*k,dy=(y-o.y)*k;
        o.vx=(o.vx+dx*dt)*exp(-drag*dt);o.vy=(o.vy+dy*dt)*exp(-drag*dt);
        o.x+=o.vx*dt;o.y+=o.vy*dt;
        const cx=w*.49-o.r*framing,cy=h*.485-o.r*framing;
        if(abs(o.x)>cx){o.x=Math.sign(o.x)*cx;o.vx*=-.54}
        if(abs(o.y)>cy){o.y=Math.sign(o.y)*cy;o.vy*=-.54}
      }
    }
    if(still)return;
    for(let i=0;i<toys.length;i++)for(let j=0;j<i;j++){
      const a=toys[i],b=toys[j],dx=a.x-b.x,dy=a.y-b.y;
      const distance=Math.hypot(dx,dy)||.001;
      const reach=(a.r+b.r)*.83*framing;
      if(distance>=reach)continue;
      const nX=dx/distance,nY=dy/distance;
      const dot=(a.vx-b.vx)*nX+(a.vy-b.vy)*nY;
      const force=(reach-distance)*dt*580-min(0,dot)*.62;
      a.vx+=force*nX;a.vy+=force*nY;b.vx-=force*nX;b.vy-=force*nY;
    }
  }
  return {continuous:true,fit(s){
    w=h*s.w/s.h;
    portrait=handheld&&s.w<s.h;
    framing=portrait?min(.95,w/9.6):min(1,w/13.72);
    if(handheld)step(0,Number(open),true);
    cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2;cam.updateProjectionMatrix();
  },draw(s){
    const t=s.time,still=s.reduce||s.paused;
    offset=lerp(offset,Number(open),still?1:1-exp(-s.dt*5.85));
    const p=smooth(0,1,offset);
    stage.style.setProperty('--co-turn',p.toFixed(4));
    const scale=portrait?w*.203:min(w*.179,3.15);
    const drift=(i)=>still?0:sin(t*1.61+2.21*i);
    title.scale.setScalar(scale);
    title.position.set(s.x*(portrait?.052:.117),(portrait?.42:.31)+p*11,-.821);
    title.rotation.set(-.112+s.y*.085,s.x*.121,.117+s.x*.043);
    for(let i=0;i<characters.length;i++){
      const {o,y}=characters[i];
      const up=1-smooth(i*.054,.74+i*.032,s.enter);
      o.position.y=y+up*2.41+.01*drift(i);
      o.rotation.set(-.098-.61*up,.042*drift(i*.78),.037*drift(i)+.17*up-.10*p*cos(i));
    }
    for(const [i,o] of bubbles.entries()){
      o.position.y=(i?.955:.736)+.067*drift(i*1.35);
      o.scale.setScalar(s.enter);
    }
    if(portrait)framing=min(.95,w/9.6)*(1-.24*p);
    const dt=min(1/24,s.dt);
    for(let j=0;j<4;j++)step(dt/4,p,still);
    for(const [i,o] of toys.entries()){
      const {g,head,child}=o;
      const lean=clamp(o.vx*.038,-.57,.57);
      const picked=o===grab?.toy||o===under;
      o.hot=lerp(o.hot,Number(picked),still?1:1-exp(-dt*12));
      const intro=1-smooth(.03+.137*i,.71+i*.138,s.enter);
      const jump=still?0:Math.min(1,Math.hypot(o.vx,o.vy)*.056);
      const amp=framing*o.scale*(1+.13*o.hot+.045*jump)*lerp(1,1.066,p);
      g.position.set(o.x,o.y+drift(i)*.079+(i===2?-1:1)*(handheld?1.45:9)*intro,1.72+.08*(2-i)+.78*o.hot);
      g.scale.setScalar(amp);
      g.rotation.set(.098+s.y*.13,lerp(o.yaw,(1-(i+slot)%3)*.48+.21,p)+s.x*.22,
        o.tilt*(1-p)+.04*drift(i)+lean*.7-.61*intro,'ZXY');
      head.rotation.set(-.026+.184*s.y+.085*drift(i*1.31)+jump*.12,
        s.x*.299-.055*o.x+.103*drift(i*.61),-.087*s.x-.092*drift(i)+.12*o.hot);
      if(i===0){
        const wave=.064+.067*drift(0)+.51*(jump+o.hot)*(.75+.25*sin(t*9));
        child.children[2].rotation.z=-wave;child.children[3].rotation.z=wave;
      }
    }
    R.render(world,cam);
  }};
},{model:true});


window.AYStory?.(({el,q,all,panel,chapter,watch,clamp,reduced,site})=>{
  const ink='#261c16',paper='#fff6e6',persimmon='#ff713d';
  const student=name=>'../Assets/classroom/'+name.toLowerCase()+'.webp';
  const lesson=Studio.state.layout;
  const arrow=`<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="1.8" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>`;
  // One teaching print stays on the desk as the lecture gives way to a tutorial.
  const studio=panel('cl-studio',`
    <div class="cl-pin" aria-hidden="true">
      <div class="cl-desk">
        <div class="cl-stock cl-type" data-term="k">
          <div class="cl-imprint"><b>CoLab</b> Type workshop</div>
          <div class="cl-glyphs"><span>A</span><span>V</span></div>
          <div class="cl-repeats">${'<i></i>'.repeat(7)}</div>
          <div class="cl-caption"><strong>Kerning</strong><span lang="zh-Hant">字距調整</span></div>
        </div>
        <div class="cl-stock cl-print">
          <div class="cl-sun"></div>
          <div class="cl-title">Open<br>Studio</div>
          <img class="cl-kook" src="${student('Kookaburra')}" alt="" width="800" height="800" draggable="false">
          <div class="cl-barcode"><i></i><i></i><i></i></div>
          <div class="cl-imprint"><b>CoLab</b> Sydney</div>
          <div class="cl-guides">${'<i></i>'.repeat(12)}</div>
        </div>
      </div>
    </div>
    <div class="cl-lessons">
      <section id="lecture" class="cl-lesson" tabindex="-1">
        <div class="cl-instruction">
          <h2>Grid systems</h2>
          <p>CoLab lets students try a layout during a lecture. Adjust the grid to see how it shapes the poster.</p>
          <div class="cl-knobs"></div>
          <div class="cl-toolbar">
            <button type="button" class="cl-visibility" aria-pressed="true"><span aria-hidden="true"></span>Show guides</button>
            <button type="button" class="cl-reset">Reset</button>
          </div>
        </div>
      </section>
      <section class="cl-lesson cl-tutorial" tabindex="-1">
        <div class="cl-instruction">
          <h2>A tutor’s note</h2>
          <p class="cl-feedback">“Tighten the <button data-word="k">kerning</button> in the title. Give it some <button data-word="n">negative space</button>&#8288;. Try repeating a shape for <button data-word="r">rhythm</button> and vary the type size to show <button data-word="h">hierarchy</button>&#8288;.”</p>
          <div class="cl-meaning" aria-live="polite"><h3></h3><p></p></div>
        </div>
      </section>
    </div>`);
  chapter(studio,'demo','Design class',paper,ink);
  const tutorial=q('.cl-tutorial',studio);
  chapter(tutorial,'terms','Glossary',paper,ink);
  const poster=q('.cl-print',studio),proof=q('.cl-type',studio);
  const line=q('.cl-guides',poster),guides=q('.cl-visibility',studio);
  const knobs=[['n','Columns',2,12,1],['g','Gutter',0,32,2],['m','Margin',0,40,2]];
  const initial={};
  const controls=knobs.map(([key,label,min,max,step])=>{
    initial[key]=lesson[key];
    const group=el('label','',`<span>${label}</span><output></output>
      <input type="range" min="${min}" max="${max}" step="${step}" aria-label="${label}">`);
    q('.cl-knobs',studio).append(group);
    const control=q('input',group);
    control.oninput=()=>{lesson[key]=Number(control.value);layout()};
    return {key,control,value:q('output',group)};
  });
  function layout(){
    const {n,g,m}=lesson;
    const margin=100*m/640, gap=100*g/640;
    const step=(100-2*margin+gap)/n;
    // Keep the sun and the three blocks aligned to the same moving guides.
    const a=Math.floor(n*.5),b=Math.max(a+1,Math.round(n*.75));
    poster.style.setProperty('--margin',margin+'%');
    poster.style.setProperty('--gap',gap+'cqw');
    poster.style.setProperty('--cols',n);
    poster.style.setProperty('--anchor',(margin+step*a-gap*.5)+'%');
    poster.style.setProperty('--right',(margin+step*b-gap*.5)+'%');
    poster.style.setProperty('--title-size',(21.25-m*.082-(n%2?1.15:0))+'cqw');
    all('i',line).forEach((x,i)=>x.hidden=i>=n);
    for(const {key,control,value} of controls){
      control.value=lesson[key];Studio.track(control);
      value.value=lesson[key]+(key==='n'?'':' px');
      control.setAttribute('aria-valuetext',value.value);
    }
    Studio.show('lecture');Studio.paint();
  }
  function grid(on){
    guides.setAttribute('aria-pressed',String(on));poster.classList.toggle('clean',!on);
  }
  guides.onclick=()=>grid(guides.getAttribute('aria-pressed')!=='true');
  q('.cl-reset',studio).onclick=()=>{Object.assign(lesson,initial);grid(true);layout()};
  layout();
  const words={
    k:['Kerning','字距調整','The space between a pair of letters. The sloping edges of A and V let them sit closer together.'],
    n:['Negative space','負空間','The space around a shape. Here, a wider margin draws the eye to the letters.'],
    r:['Visual rhythm','視覺節奏','A repeated shape sets a pace for the eye. Follow the orange bars across the page.'],
    h:['Hierarchy','視覺層級','Size tells you where to look first. The title now takes the lead.']
  };
  const terms=all('[data-word]',studio);
  function explain(key){
    const [en,zh,text]=words[key];
    terms.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.word===key)));
    proof.dataset.term=key;
    q('.cl-caption strong',proof).textContent=en;q('.cl-caption span',proof).textContent=zh;
    q('.cl-meaning h3',studio).innerHTML=`${en} <span lang="zh-Hant">${zh}</span>`;
    q('.cl-meaning p',studio).textContent=text;
    Object.assign(lesson,{effects:[key],term:[en,zh],kerning:key==='k',version:lesson.version+1});
    Studio.show('kerning');Studio.paint();
  }
  for(const term of terms){
    term.onpointerenter=e=>{if(e.pointerType!=='touch')explain(term.dataset.word)};
    term.onclick=term.onfocus=()=>explain(term.dataset.word);
  }
  explain('k');
  const ease=x=>x*x*(3-2*x);
  watch(studio,({top,h,reduced})=>{
    const arrive=reduced?0:ease(clamp(top/h));
    studio.style.setProperty('--arrive',arrive.toFixed(4));
  });
  watch(tutorial,({top,h,reduced})=>{
    const turn=reduced?Number(top<h*.5):ease(clamp((.9-top/h)/.78));
    studio.style.setProperty('--turn',turn.toFixed(4));
  });

  // Each student is represented by the animal and skill on their CoLab profile.
  const roster=[['Koala','Research'],['Wombat','Prototyping'],['Cockatoo','Development'],
    ['Emu','Motion'],['Kookaburra','Facilitation'],['Platypus','Data visualisation']];
  const backdrops=[['usyd','University of Sydney'],['bondi','Bondi Beach'],['harbour','Sydney Harbour']];
  const table=panel('cl-table',`
    <div class="cl-group">
      <div class="cl-invite">
        <h2>Team up</h2>
        <p>Pick up to three classmates for a studio project. Each profile shows what they bring to the team.</p>
        <div class="cl-places" role="group" aria-label="Photo background">
          <button type="button" aria-label="Previous backdrop">${arrow}</button>
          <span aria-live="polite"></span>
          <button type="button" aria-label="Next backdrop">${arrow}</button>
        </div>
      </div>
      <div class="cl-snapshot" aria-label="Group photo" role="img">
        <div class="cl-view"><div class="cl-sky"></div><div class="cl-pose"></div></div>
        <div class="cl-sign"><strong>CoLab</strong><span aria-live="polite"></span></div>
      </div>
    </div>
    <div class="cl-students" role="group" aria-label="Choose classmates"></div>`);
  chapter(table,'team','Team up',persimmon,ink);
  const group=q('.cl-pose',table),photo=q('.cl-snapshot',table),names=q('.cl-sign span',photo);
  let place=0;
  function backdrop(n){
    place=(n+backdrops.length)%backdrops.length;
    const [asset,label]=backdrops[place];
    q('.cl-places span',table).textContent=label;
    q('.cl-sky',table).dataset.place=asset;
  }
  all('.cl-places button',table).forEach((button,i)=>button.onclick=()=>backdrop(place+(i?1:-1)));
  backdrop(0);
  const team=new Set([0,2]);
  const choices=roster.map(([name,skill],i)=>{
    const entry=el('button','cl-mate',`<div><img width="320" height="320" src="${student(name)}" alt="" draggable="false"><i aria-hidden="true"></i></div><strong>${name}</strong><span>${skill}</span>`);
    entry.type='button';
    entry.onclick=()=>{
      if(team.has(i))team.delete(i);else if(team.size<3)team.add(i);
      takePhoto();
    };
    q('.cl-students',table).append(entry);
    return entry;
  });
  function takePhoto(){
    const ids=[...team],list=ids.map(i=>roster[i][0]);
    names.textContent=ids.length?list.join(' + '):'Pick a classmate';
    photo.setAttribute('aria-label',list.length?'Group photo of '+list.join(', '):'Empty group photo');
    choices.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(team.has(i)));
      button.disabled=!team.has(i)&&team.size===3;
    });
    for(const child of [...group.children])if(!team.has(Number(child.dataset.i)))child.remove();
    ids.forEach((i,j)=>{
      let img=q('[data-i="'+i+'"]',group);
      if(!img){
        img=q('img',choices[i]).cloneNode();img.dataset.i=i;group.append(img);
        if(!reduced.matches)img.animate([{translate:'0 90%',scale:.8},{translate:'0 -5%',scale:1.03,offset:.72},{translate:'0',scale:1}],{duration:490,easing:'cubic-bezier(.18,.72,.3,1)'});
      }
      img.style.left=(50+(j-(ids.length-1)/2)*(ids.length===3?28:34))+'%';
      img.style.rotate=(j-(ids.length-1)/2)*7+'deg';
      img.style.zIndex=j===1?'2':'1';
    });
    lesson.members=ids.map(i=>[...roster[i],paper]);lesson.version++;Studio.paint();
  }
  takePhoto();
  if(site)q('.cl-invite',table).append(site);
  watch(table,({top,h,reduced})=>{
    table.style.setProperty('--rise',(reduced?0:ease(clamp(top/h))).toFixed(4));
  });
});
