'use strict';
window.ProjectOpening?.(async ({stage,find,renderer,PI,clamp,state,smooth,lerp,T,wake})=>{
  const R=renderer(find('canvas'),2350000);
  MiniKit.configure(R);
  const actor=await MiniProjects.anno(T,MiniKit,true);
  MiniKit.prepare(T,actor,'anno');
  const {scene,camera}=actor;
  const {cos,sin,exp,max}=Math;
  scene.getObjectByName('Edition base').visible=false;
  const lamp=scene.getObjectByName('Studio key');
  lamp.shadow.mapSize.set(1536,1536);
  lamp.shadow.radius=6;R.shadowMap.autoUpdate=false;
  const floor=new T.Mesh(new T.PlaneGeometry(26,26),new T.ShadowMaterial({opacity:.124,color:0x1d3743,depthWrite:false}));
  floor.receiveShadow=true;floor.rotation.x=-PI/2;floor.position.y=.136;floor.renderOrder=-2;scene.add(floor);
  const hello=find('.an-hi'),note=find('.an-hi span');
  let response=-10,refresh=-1,lean=0;
  function sayHello(){
    response=state.time;
    note.textContent='Hello!';
    hello.classList.remove('wag');void hello.offsetHeight;hello.classList.add('wag');
    clearTimeout(sayHello.restore);
    sayHello.restore=setTimeout(()=>{note.textContent='Say hello';hello.classList.remove('wag');response=-10;wake()},1750);
    wake();
  }
  hello.onclick=sayHello;
  const parts=[
    ['companion','ANNO','',-.75,.122,-.37,2.55,0,8.83],
    ['pulse','Side display','A simulated pulse, shown where you can see it at a glance.',-.175,.148,.12,3.58,1.05,3.5],
    ['tray','Medication tray','Three compartments slide out below the display.',-.22,.562,.147,3.15,1.35,3.29],
    ['band','Wristband','The band lifts out of its dock on the far side of the body.',-2.943,.279,.239,3.47,-1.441,2.85]
  ];
  let pick=0,elapsed=1.8;
  const origin=parts[0].slice(3),pose=origin.slice(),view=origin.slice();
  const pins=document.createElement('div');pins.className='an-pins';
  const panel=document.createElement('div');panel.className='an-caption';panel.hidden=true;
  const choice=document.createElement('div');choice.className='an-select';
  choice.setAttribute('role','group');choice.setAttribute('aria-label','Choose a view of ANNO');
  panel.innerHTML=`<h2></h2><p></p>`;
  choice.innerHTML=parts.map(([id,label],i)=>`<button type="button" data-detail="${id}" aria-pressed="${i===0}">${i?label:'Overview'}</button>`).join('');
  stage.append(pins,panel,choice);
  const buttons=[...choice.children];
  const tooltips=[
    [.99,3.84,.94],
    [.095,2.83,1.016],
    [1.21,4.23,-.56]
  ].map(([x,y,z],i)=>{
    const b=document.createElement('button');
    b.className='an-pin';b.type='button';
    b.setAttribute('aria-label',parts[i+1][1]);
    b.innerHTML=' <i></i><span>'+parts[i+1][1]+'</span>';
    pins.append(b);b.onclick=()=>choose(i+1,true);
    return {b,p:new T.Vector3(x,y,z)};
  });
  const label=find('h2',panel),description=find('p',panel),point=new T.Vector3();
  function choose(i,fromPin=false){
    if(i!==pick){
      pick=i;elapsed=0;
      for(let j=0;j<view.length;j++)origin[j]=pose[j];
      buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
      pins.inert=!!i;hello.inert=!!i;
      if(fromPin)buttons[i].focus({preventScroll:true});
      if(i){
        label.textContent=parts[i][1];description.textContent=parts[i][2];
        if(!state.reduce)panel.animate([{opacity:0,transform:'translateX(-40px)'},{opacity:1,transform:'none'}],
          {duration:680,delay:350,fill:'backwards',easing:'cubic-bezier(.21,.75,.16,1)'});
      }
      panel.hidden=!i;stage.classList.toggle('inspecting-part',!!i);
      wake();
    }
  }
  buttons.forEach((b,n)=>b.onclick=()=>choose(n));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.defaultPrevented&&pick&&state.exit<.45&&!document.querySelector('dialog[open]')){
      choose(0);buttons[0].focus({preventScroll:true});
    }
  });
  stage.addEventListener('click',e=>{
    if(e.target.closest('a,button'))return;
    if(pick)choose(0);else sayHello();
  });
  return {continuous:true,
    draw(s){
      const calm=s.reduce||s.paused,t=s.time,aspect=s.w/s.h;
      const small=aspect<1.25;
      const calling=t-response<1.72&&!pick;
      const bow=calling?sin((t-response)*PI/1.72):0;
      lean=lerp(lean,Number(calling),calm?1:1-exp(-s.dt*8));
      const cue=calm?0:s.x;
      actor.update({time:t,near:calling||s.over&&!calm&&Math.abs(s.ty)<.24,
        x:-cue*1.74-lean*2.8,y:s.y*1.16+bow*sin(t*10)*1.66,still:calm,action:parts[pick][0]});
      elapsed+=s.dt;
      const step=calm?1:smooth(0,1.173,elapsed);
      const arc=sin(PI*step);
      const intro=1-s.enter;
      for(let j=0;j<view.length;j++)pose[j]=lerp(origin[j],parts[pick][j+3],step);
      const close=smooth(8.83,3.53,pose[5]);
      stage.style.setProperty('--part-view',close.toFixed(4));
      const orbit=pose[0]+sin(t*.4)*.045+cue*.17+intro*.62-.31*lean;
      const elevation=pose[1]+(calm?0:s.y*.04)+intro*.12+arc*.082;
      const height=pose[3]+intro*.46;
      const dist=(max(pose[5]*1.48/aspect,pose[5])+arc*minTurn())*(1+.22*intro)/(2*Math.tan(camera.fov*PI/360));
      function minTurn(){return Math.min(4.19,Math.abs(origin[0]-parts[pick][3])*2.27)}
      camera.position.set(pose[2]+dist*cos(elevation)*sin(orbit),height+dist*sin(elevation),pose[4]+dist*cos(elevation)*cos(orbit));
      camera.lookAt(pose[2],height,pose[4]);
      camera.setViewOffset(s.w,s.h,-s.w*lerp(small?.039:.058,small?.116:.157,close),-s.h*lerp(small?.03:.033,-.002,close),s.w,s.h);
      camera.updateMatrixWorld();
      if(!pick)for(const {p,b} of tooltips){
        point.copy(p).project(camera);
        if(!b.matches(':hover,:focus-visible')||!b.style.transform)b.style.transform=
          `translate(${Math.round((point.x+1)*s.w*.5)}px,${Math.round((1-point.y)*s.h*.5)}px) translate(-50%,-50%)`;
      }
      if(t-refresh>.054||calm){R.shadowMap.needsUpdate=true;refresh=t}
      R.render(scene,camera);
      return step<1;
    }
  };
},{model:true});

window.AYStory?.(({el,q,chapter,panel,model,desk,photos,inspect,watch,reduced})=>{
  const ice='#e9f0f2',deep='#0a1b26';
  const room=panel('an-lab');
  chapter(room,'demo','Check-in',deep,ice);
  const lamps=el('div','an-light');
  room.append(lamps,model,desk);
  const state=q('.an-bottom [role=status]',desk);
  desk.prepend(state);state.className='an-state';
  q('.an-top span',desk).textContent='Simulation';
  const change=()=>{
    room.dataset.mode=desk.dataset.state;
    if(!reduced.matches)state.animate([{opacity:.25,translate:'0 8px'},{opacity:1,translate:'none'}],{duration:390,easing:'ease-out'});
  };
  new MutationObserver(change).observe(desk,{attributes:true,attributeFilter:['data-state']});change();
  const product=panel('an-materials');
  chapter(product,'design','Design',ice,deep);
  const objects=el('div','an-samples');
  const controls=el('div','an-spec');
  controls.setAttribute('role','group');controls.setAttribute('aria-label','Choose a product view');
  const views=[
    ['companion','Form','A companion robot for older people living alone.'],
    ['band','Wristband','The band lifts out of a dock on the far side of the body.'],
    ['tray','Dispenser','Three compartments slide out beneath the side display.']
  ];
  const parts=[],picks=[];
  function choose(i){
    for(const [j,pick] of picks.entries()){
      pick.setAttribute('aria-pressed',String(i===j));
      parts[j].inert=j!==i;
      parts[j].classList.toggle('in-view',i===j);
    }
  }
  const cover=q('img',photos);cover.alt='';photos.hidden=true;
  for(const [i,[part,label,note]] of views.entries()){
    const art=inspect(part,label,'an-sample',i===0?cover:null);
    const b=el('button','an-focus',`<span>${label}</span><small><span>${note}</span></small>`);
    b.type='button';
    b.onclick=()=>choose(i);
    b.onkeydown=e=>{
      if(!['ArrowDown','ArrowUp'].includes(e.key))return;
      e.preventDefault();
      const j=(i+(e.key==='ArrowDown'?1:-1)+picks.length)%picks.length;
      choose(j);picks[j].focus({preventScroll:true});
    };
    picks.push(b);parts.push(art);objects.append(art);controls.append(b);
  }
  choose(0);
  product.append(controls,objects);
  watch(room,({progress,reduced})=>{
    lamps.style.translate=reduced?'none':((.5-progress)*20).toFixed(2)+'% 0';
  });
});
