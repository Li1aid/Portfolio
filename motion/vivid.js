'use strict';
window.ProjectOpening?.(async ({stage,find,T,renderer,PI,clamp,state,lerp,smooth,wake})=>{
  const R=renderer(find('canvas'),2180000);
  const city=await MiniProjects.vivid(T,MiniKit,true);
  MiniKit.prepare(T,city,'vivid');
  const {camera,scene}=city;
  scene.traverse(o=>{
    if(!o.isLight)return;
    o.intensity*=o.isHemisphereLight?.62:.49;
    o.color.lerp(new T.Color('#7885e6'),.39);
  });
  const {cos,sin,max,min,exp}=Math;
  const title=find('.vv-type'),seed=find('.vv-seed');
  title.innerHTML=[...title.textContent].map((c,i)=>`<i style="--i:${i}" class="${c==='X'?'vv-x':''}">${c}</i>`).join('');
  // Laser points at different depths form a ribbon over the harbour.
  // The particles move in world space, so a moving camera passes underneath.
  const rows=22,cols=336;
  const attrs=new Float32Array(rows*cols*3);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const k=3*(j*cols+i);
    attrs[k]=i/(cols-1);
    attrs[k+1]=j/(rows-1);
    attrs[k+2]=Math.abs(Math.sin(i*64.3+27*j));
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(attrs,3));
  const uniforms={t:{value:0},light:{value:0},power:{value:0},pixel:{value:1},cursor:{value:new T.Vector2()}};
  const m=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float t,light,power,pixel;uniform vec2 cursor;varying vec3 ink;varying float a;
      void main(){
        vec3 p=position;float x=(p.x-.5)*13.,v=p.y-.5;
        float z=-1.68+v+.67*sin(1.3*x+v+t*.48);
        float path=sin(x*1.46+t*.72+v*.82)*.29+.29*cos(x*.96-t*.19);
        float y=3.67+.05*tanh(x*.9)+path+v*(.45+.58*cos(.63*x+t*.61))+.124*cos(2.03*x+v*3.-t*.4);
        float u=x-cursor.x*4.6;
        float dist=exp(-.91*u*u);
        float flash=exp(-4.*pow(abs(x-((power*2.-1.)*8.)),2.));
        y+=dist*(-.58*cursor.y+.15*sin(v*5.+t))+.49*flash*sin(v*3.);
        y+=sin(t+x*.83+p.z)*.038;
        float lit=.5+.5*sin(.86*x-.9*t+v*3.2+light);
        float blue=.5+.5*sin(.54*x-.53*t+light);
        ink=mix(vec3(1.,.24,.52),vec3(.14,.67,1.),lit);
        ink=mix(ink,vec3(.7,.34,1.),.66*blue);
        ink+=.54*flash;
        a=mix(.19,.96,lit)*(.49+.51*p.z)*(1.-.61*abs(v));
        gl_Position=projectionMatrix*viewMatrix*vec4(x,y,z,1.);
        gl_PointSize=max(2.,pixel*(.61+.48*p.z)*(.82+.35*flash));
      }`,
    fragmentShader:`varying vec3 ink;varying float a;
      void main(){float r=length(gl_PointCoord-.5);
        float alpha=(.63*exp(-9.6*r)+1.-smoothstep(.038,.18,r))*a;
        gl_FragColor=vec4(ink,alpha*(1.-smoothstep(.36,.49,r)));
      }`});
  const motion=new T.Points(geometry,m);motion.frustumCulled=false;motion.renderOrder=5;scene.add(motion);
  let phase=0,next=0,began=-10;
  const info=find('.vv-info');
  const deck=document.createElement('div');
  const marquees=['Harbour','Sails','Bridge','Tower','Drones'];
  // Width, height and orbit in the same harbour coordinates as the miniature.
  const marks=[
    ['harbour','Sydney Harbour',-.176,.142,10.4,-.09,0,2.22],
    ['sails','Sydney Opera House',.39,.222,5.61,.91,1.27,1.24],
    ['bridge','Harbour Bridge',-.028,.314,9.2,-.61,-1.79,1.65],
    ['tower','Sydney Tower Eye',.63,.127,6.12,2.5,-1.05,2.43],
    ['drones','Drone show',-.09,.109,8.61,-.59,-2.22,3.09]
  ];
  const show=Studio.state.show;
  let chosen=0,amount=0,flag='',preview=0,started=false;
  const shot=marks[0].slice(2);
  deck.className='vv-deck';
  deck.innerHTML=`<button type="button" class="vv-roll" aria-label="Play the 40-second light show" aria-pressed="false">
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path class="roll" d="M6 3 20 12 6 21Z"/><path class="hold" d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>
    <span>Play show</span></button>
    <div class="vv-cuts" role="group" aria-label="Choose a view of the harbour">
      ${marquees.map((s,i)=>`<button type="button" aria-pressed="${i===0}">${s}</button>`).join('')}
    </div>
    <time>0:00</time>`;
  stage.append(deck);
  const run=find('.vv-roll'),clock=find('.vv-deck time');
  const cuts=Array.from(deck.querySelectorAll('.vv-cuts button'));
  function syncTransport(){
    const label=show.playing?'Pause':show.position>=show.length?'Replay':show.position?'Resume':'Play show';
    if(flag===label)return;
    flag=label;
    run.setAttribute('aria-pressed',String(show.playing));
    run.setAttribute('aria-label',label==='Play show'?'Play the 40-second light show':label+' light show');
    find('span',run).textContent=label;
  }
  function setShot(index){
    if(chosen!==index){
      chosen=index;
      cuts.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)));
      info.innerHTML=`<span>Vivid Sydney</span><br>${marks[chosen][1]}`;
      if(chosen&&!state.reduce)info.animate([{opacity:0,translate:'0 28px'},{opacity:1,translate:'none'}],
        {duration:760,easing:'cubic-bezier(.18,.8,.17,1)'});
      shift();
    }
    wake();
  }
  show.onTransport=()=>{started=true;wake()};
  run.onclick=()=>show.cue(show.position>=show.length?0:show.position,!show.playing);
  cuts.forEach((b,i)=>b.onclick=()=>show.cue(i*show.secondsPerScene,false));
  function shift(){next+=4.387;began=state.time;wake()}
  stage.addEventListener('click',e=>{if(!e.target.closest('a,button'))shift()});
  seed.onclick=shift;
  // The deck controls both the panorama and the tabletop model below it.
  return {continuous:false,
    draw(s){
      const aspect=s.w/s.h,calm=s.reduce;
      const elapsed=show.position;
      const intro=!started&&!s.reduce&&preview<4.2;
      if(intro)preview=min(4.2,preview+s.dt);
      setShot(min(marks.length-1,Math.floor(elapsed/show.secondsPerScene)));
      syncTransport();
      const name='0:'+String(Math.floor(elapsed)).padStart(2,'0');
      if(clock.textContent!==name)clock.textContent=name;
      const f=calm||show.seeking?1:1-exp(-s.dt*4.2);
      let change=false;
      for(let i=0;i<shot.length;i++){
        const target=marks[chosen][i+2];
        shot[i]=lerp(shot[i],target,f);
        if(Math.abs(shot[i]-target)>.003)change=true;
      }
      amount=lerp(amount,Number(chosen>0),f);
      stage.style.setProperty('--cut-in',amount.toFixed(4));
      cuts[chosen].style.setProperty('--played',clamp(elapsed/show.secondsPerScene-chosen));
      motion.visible=chosen!==4;city.formation.visible=chosen===4;
      const x=s.reduce?0:s.x,y=s.reduce?0:s.y;
      phase=lerp(phase,next,s.reduce?1:1-exp(-s.dt*3.8));
      const t=2+preview*(1-preview/8.4)+elapsed+phase;
      const tr=1-s.enter;
      city.update({action:marks[chosen][0],time:t,dt:s.dt,still:calm});
      const yaw=shot[0]+.09*x+.019*sin(t*.38)-.15*tr;
      const a=shot[1]-.028*y+.126*tr;
      const width=shot[2]*min(1.33,max(.78,aspect/1.6))*(1+.18*tr);
      const height=width/aspect;
      const cx=shot[3]+.13*x,cz=shot[4];
      const cy=shot[5]+.064*y+.27*tr+.21*(1-amount);
      camera.zoom=1;
      Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});
      camera.position.set(cx+22*sin(yaw)*cos(a),cy+22*sin(a),cz+22*cos(yaw)*cos(a));
      camera.lookAt(cx,cy,cz);camera.updateProjectionMatrix();
      uniforms.t.value=t;uniforms.light.value=phase;uniforms.cursor.value.set(x,y);
      uniforms.power.value=clamp((s.time-began)/1.52);
      uniforms.pixel.value=min(19,max(6.4,R.domElement.width*.0085));
      R.render(scene,camera);
      return intro||show.playing||change||Math.abs(next-phase)>.001;
    }
  };
},{model:true});

window.AYStory?.(({q,el,panel,chapter,model,desk,site,photos,watch,inspect})=>{
  const sea='#05071a',night='#090d27',light='#f0f2ff';
  const show=panel('vv-theatre');
  chapter(show,'demo','Light show',sea,light);
  const rings=el('div','vv-depth');
  rings.setAttribute('aria-hidden','true');
  rings.innerHTML='<svg viewBox="0 0 1200 420" fill="none">'+[0,1,2,3,4].map((i)=>`<ellipse cx="600" cy="210" rx="${412+42*i}" ry="${132+i*17}" stroke="#8b91ff" stroke-width=".9" opacity="${.42-.07*i}" ${i===2?'stroke-dasharray="2 5"':''}/>`).join('')+'</svg>';
  show.append(rings,model,desk);
  const label=q('.vv-display>div',desk),play=q('.vv-play',desk),player=q('.vv-player',desk);
  const stamp=q('.vv-clock',desk);
  label.className='vv-caption';
  label.append(el('span','vv-orbit','Drag to orbit'));
  show.append(label);
  player.prepend(play);
  q('.vv-display',desk).hidden=true;
  const timebar=el('div','vv-wave');timebar.append(q('canvas',player),q('input',player),stamp);player.append(timebar);
  const strip=q('.vv-strip',desk);
  q('p',strip).classList.add('screen-title');
  strip.setAttribute('aria-label','Your captures');strip.setAttribute('role','group');
  const colour=['#5a36d6','#5465fe','#ac56ef','#644edb','#ce39b0'];
  // Keep the export in the same light as the live stage, without the UI.
  Studio.state.show.backdrop=(ctx,w,h)=>{
    const beam=show.style.getPropertyValue('--beam')||colour[0];
    ctx.save();
    ctx.fillStyle=sea;ctx.fillRect(0,0,w,h);
    ctx.translate(w*.5,h*.55);ctx.scale(w,h);
    const glow=ctx.createRadialGradient(0,0,0,0,0,.62);
    glow.addColorStop(0,beam+'99');glow.addColorStop(1,beam+'00');
    ctx.fillStyle=glow;ctx.fillRect(-.51,-.56,1.02,1.02);
    ctx.lineWidth=.91/w;ctx.strokeStyle='#c7bafb38';
    for(let i=0;i<5;i++){
      ctx.beginPath();ctx.ellipse(0,.048,.456+i*.053,.234+i*.039,0,0,2*Math.PI);ctx.stroke();
    }
    ctx.restore();
  };
  const name=q('strong',label);
  const refresh=()=>{
    const index=Math.min(4,Math.floor(Studio.state.show.position/Studio.state.show.secondsPerScene));
    show.style.setProperty('--beam',colour[index]);
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)name.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:550,easing:'cubic-bezier(.18,.74,.18,1)'});
  };
  new MutationObserver(refresh).observe(name,{childList:true});refresh();
  const windowView=panel('vv-window','<div class="vv-venue"></div>');
  chapter(windowView,'headset','Vision Pro',sea,light);
  const venue=q('.vv-venue',windowView);
  photos.classList.add('scene-shot');venue.append(photos);
  const deck=el('div','vv-credits','<h2>Vivid on Vision Pro</h2>');
  if(site)deck.append(site);
  venue.append(deck);
  watch(windowView,({pin,reduced})=>{
    const t=reduced?1:Math.max(0,Math.min(1,(pin+.1)*.91));
    const scale=1+.28*(1-t)*(1-t);
    venue.style.setProperty('--focus-scale',scale.toFixed(4));
    deck.style.translate=reduced?'none':'0 '+((1-t)*4).toFixed(3)+'%';
  });
  const lights=panel('vv-prints');
  chapter(lights,'landmarks','Landmarks',night,light);
  for(const [part,name] of [['sails','Opera House'],['bridge','Harbour Bridge']]){
    const view=inspect(part,name);view.prepend(el('strong','vv-location',name));lights.append(view);
  }
});
