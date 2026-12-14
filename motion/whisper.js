/* A virtual version of the installation's pressure floor. Every blade is
   rooted in the same height field. The air and the stems travel at different speeds. */
'use strict';
window.ProjectOpening?.(({T,renderer,state,find,stage,clamp,lerp,smooth,PI,wake,model})=>{
  const R=renderer(find('canvas'),2040000,true);
  const world=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.04,68);
  const dusk=find('.wf-dusk'),cue=find('.wf-cue');
  let manual=null,anchor=0,sweep=-9,seed=721,fade=0,sx=0,sy=0;
  let night=false;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const u={t:{value:0},night:{value:0},wind:{value:0},touch:{value:new T.Vector2()},
    press:{value:new T.Vector2()},since:{value:10},ratio:{value:1},dive:{value:0},
    pixel:{value:1},sun:{value:new T.Vector2(.779,.414)},aim:{value:0}};
  const base=`
    uniform float t,night,wind,ratio,since,dive,pixel,aim;
    uniform vec2 touch,press,sun;
    float hash(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*.1031);
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float noise2(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
    float terrain(vec2 b){
      return .35*sin(.41*b.x+.19*b.y)+.46*sin(.15*b.x-.63*b.y)+.43*cos(.38*b.x-.29*b.y)*smoothstep(2.,13.,-b.y)+1.05*smoothstep(6.,28.,-b.y);
    }
    float light(vec2 pt){
      vec2 d=pt-touch;d.x*=ratio;
      vec2 hit=pt-press;hit.x*=ratio;
      float radial=length(hit);
      float path=wind*exp(-dot(d,d)*12.);
      float ring=exp(-18.*abs(radial-.72*since))*(1.-smoothstep(.42,2.16,since));
      return min(1.,.91*path+ring);
    }
  `;
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthWrite:false,depthTest:false,uniforms:u,
    vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:base+`
      varying vec2 coord;
      float fbm(vec2 p){
        return noise2(p)*.49+noise2(p*2.15)*.27+noise2(p*4.7)*.134+noise2(p*9.66)*.072+noise2(p*20.2)*.036;
      }
      void main(){
        vec2 p=vec2(coord.x,1.-coord.y);
        float h=p.y;float x=(p.x-.5)*ratio+.5;
        vec2 off=(p-sun)*vec2(ratio,1.);
        float dist=length(off);
        float skyLight=smoothstep(-.28,.54,h);
        vec3 daylight=mix(vec3(.516,.63,.73),vec3(1.,.826,.624),skyLight);
        vec3 twilight=mix(vec3(.061,.118,.204),vec3(.276,.312,.471),skyLight)+vec3(.25,.11,.018)*pow(skyLight,6.);
        vec3 c=mix(daylight,twilight,night);
        vec2 cirrus=vec2(x*.86+t*.005,h*4.22);
        float energy=fbm(cirrus*2.44+vec2(4.13,1.35));
        float mist=fbm(cirrus*1.8+energy);
        c=mix(c,mix(vec3(1.,.91,.742),vec3(.5,.464,.64),night),.48*smoothstep(.24,.71,mist));
        c+=vec3(.092,.081,.049)*pow(noise2(cirrus*vec2(3.,13.)+energy),5.)*energy;
        c+=vec3(.25,.094,.021)*(1.-night)*smoothstep(.08,.44,h);
        vec2 stars=vec2(x,h)*138.;
        float lit=step(.987,hash(floor(stars)));
        c+=vec3(.87,.89,.99)*lit*night*(.5+.19*sin(t*1.4+x*50.))*(1.-smoothstep(.0,.19,length(fract(stars)-.5)));
        c+=mix(vec3(.43,.197,.081),vec3(.192,.151,.175),night)*exp(-dist*6.);
        c+=vec3(1.,.78,.41)*exp(-55.*dist);
        float radius=mix(.044,.029,night);
        vec3 disc=mix(vec3(1.,.994,.882),vec3(.93,.934,.98)+.087*(mist-energy),night);
        c=mix(c,disc,1.-smoothstep(radius,radius+.0012,dist));
        for(int i=0;i<5;i++){
          float j=float(i);
          float m=x+1.868*j+aim*.022*j;
          float edge=.448+j*.026+.18*dive;
          float rise=fbm(vec2(m*4.35,3.1*j+.12))-.5;
          float depth=pow(abs(rise),1.23)*.15;
          edge+=rise*.133-depth+.045*sin(m*4.6+.3*j);
          edge+=.065*exp(-abs(x-(sun.x-.5)*ratio-.5)*5.);
          float soft=smoothstep(edge-.003,edge+.003,h);
          vec3 ridges=mix(mix(vec3(.879,.572,.483),vec3(.267,.29,.267),j*.21),
                           mix(vec3(.32,.267,.366),vec3(.055,.102,.157),j*.19),night);
          ridges+=mix(vec3(.174,.097,.043),vec3(.105,.079,.084),night)*exp(-dist*4.6);
          ridges=mix(ridges,c,clamp(.27-j*.028,0.,1.));
          c=mix(c,ridges,soft);
        }
        c+=(hash(gl_FragCoord.xy)-.5)*.028;
        gl_FragColor=vec4(c,1.);
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-12;world.add(sky);
  const soil=new T.Mesh(new T.PlaneGeometry(91,41,188,102),new T.ShaderMaterial({
    uniforms:u,vertexShader:base+`varying float z;
      void main(){
        vec2 b=position.xy-vec2(0.,16.1);
        gl_Position=projectionMatrix*viewMatrix*vec4(b.x,terrain(b)-.045,b.y,1.);
        z=-b.y;
      }`,
    fragmentShader:base+`varying float z;
      void main(){
        vec3 dusk=mix(vec3(.123,.13,.073),vec3(.018,.062,.061),night);
        vec3 mist=mix(vec3(.63,.535,.352),vec3(.151,.18,.246),night);
        gl_FragColor=vec4(mix(dusk,mist,smoothstep(8.,36.,z)),1.);
      }`,side:T.DoubleSide}));
  soil.frustumCulled=false;world.add(soil);

  const grass=new T.InstancedBufferGeometry(),points=[],idx=[];
  for(let i=0;i<5;i++){
    const h=i/4;
    points.push(-1,h,0,1,h,0);
    if(i!==4)idx.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);
  }
  const count=79700;
  const roots=new Float32Array(count*4);
  for(let i=0;i<count;i++){
    const n=Math.pow(random(),1.71);
    const distance=1.32+38.5*n;
    const x=(random()-.5)*(distance*2.48+1.12);
    roots.set([x,5.-distance,random(),random()],4*i);
  }
  grass.instanceCount=count;
  grass.setAttribute('position',new T.Float32BufferAttribute(points,3));
  grass.setIndex(idx);
  grass.setAttribute('gen',new T.InstancedBufferAttribute(roots,4));
  const meadow=new T.Mesh(grass,new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
    vertexShader:base+`
      attribute vec4 gen;
      varying vec3 hue;
      varying float fog;
      varying float lambert;
      void main(){
        vec2 b=gen.xy;
        float h=position.y,side=position.x;
        float n=gen.z,m=gen.w,k=n*6.283;
        float distance=5.-b.y;
        float cluster=sin(b.x*3.7+b.y)*cos(b.y*1.63+b.x*.76);
        float length=.48+.23*m+.21*n+.09*cluster+.33*pow(m,8.);
        vec3 root=vec3(b.x,terrain(b),b.y);
        float scatter=sin(b.x*1.3-b.y*2.35+t*1.2)+.41*sin(1.46*b.y+2.21*b.x+t*2.+k*.27);
        float gust=.39+.28*sin(b.x*.76+b.y*.74+t*1.12)+.18*scatter;
        vec4 pt=projectionMatrix*viewMatrix*vec4(root+vec3(0.,length*.72,0.),1.);
        vec2 uv=pt.xy/max(pt.w,.01);
        float glow=light(vec2(uv.x,-uv.y));
        float dir=clamp((uv.x-touch.x)*9.,-1.,1.);
        float lean=h*h*(.28*gust+.066*scatter+.21*cos(k)+.38*glow*dir);
        float width=(.007+.013*m+.00131*distance)*(1.-pow(h,2.45));
        width*=.59+abs(cos(k+gust))*.58;
        vec3 p=root+vec3(length*lean+width*side, h*length*(1.-.28*glow-.085*gust),(.12*sin(k+gust*.7)+.054*scatter)*h*h);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        float stretch=pow(h,1.3);
        float sunlit=exp(-abs(uv.x-(sun.x-.5)*2.)*3.47);
        float edge=clamp(n*(.62+.54*m)+stretch*.46,0.,1.);
        vec3 c=mix(vec3(.091,.137,.078),vec3(.541,.584,.297),edge);
        c=mix(c,vec3(.94,.73,.39),.31*stretch+.32*pow(n,4.));
        float bend=.5+.49*sin(gust*5.+k*.41+cluster*.57+lean*4.);
        c*=.73+.26*bend+.11*cluster;
        vec3 nightleaf=mix(vec3(.036,.092,.091),vec3(.178,.361,.346),edge);
        float shine=pow(max(0.,sin(k+t*.27+gust*3.46)),13.);
        hue=mix(c*(.61+.69*h),nightleaf*(.54+.5*h),night);
        hue+=vec3(.64,.418,.129)*sunlit*(.35+.73*h)*(.14+.74*shine)*stretch*(1.-.69*night);
        hue+=mix(vec3(.86,.763,.375),vec3(.638,.849,.608),night)*glow*(.15+.85*stretch);
        hue+=vec3(.68,.41,.12)*stretch*shine*.19;
        hue*=.92+.091*side+.061*scatter;
        fog=smoothstep(5.,42.,distance);
        lambert=h;
      }`,
    fragmentShader:base+`
      varying vec3 hue;varying float fog;varying float lambert;
      void main(){
        vec3 mist=mix(vec3(.859,.671,.469),vec3(.236,.25,.358),night);
        vec3 c=hue*(.36+.64*smoothstep(.13,.69,lambert));
        gl_FragColor=vec4(mix(c,mist,.78*fog),1.);
      }`
  }));
  meadow.frustumCulled=false;world.add(meadow);
  // Tiny warm points sit in the volume, appearing and disappearing behind blades.
  const pollen=new T.BufferGeometry();
  const dots=new Float32Array(470*3);
  for(let i=0;i<dots.length;i+=3){
    dots[i]=(random()-.5)*25;
    dots[i+1]=random()*1.54+.42;
    dots[i+2]=3.4-random()*18;
  }
  pollen.setAttribute('position',new T.BufferAttribute(dots,3));
  const dust=new T.Points(pollen,new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:base+`varying float amount;
      void main(){
        vec3 p=position;p.y+=terrain(p.xz)+.163*sin(t*1.3-p.x*3.);
        p.x+=.38*sin(p.z+t*.43);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        vec2 uv=gl_Position.xy/gl_Position.w;
        float near=light(vec2(uv.x,-uv.y));
        amount=clamp(.63*night+.11+.68*near,0.,1.)*(.67+.33*sin(t*1.66-p.z*2.));
        gl_PointSize=pixel*min(53.,160./max(1.,gl_Position.w))*(1.+.76*near);
      }`,
    fragmentShader:`varying float amount;
      void main(){
        float r=length(gl_PointCoord.xy-.5);
        gl_FragColor=vec4(1.,.93,.47,(exp(-r*11.)+1.-smoothstep(.0,.09,r))*(1.-smoothstep(.4,.492,r))*amount);
      }`}));
  world.add(dust);


  // Use the same six curved fabric petals as the canopy in the installation.
  // Inside each pendant the brass cage and the bulb stay rigid as the silk opens.
  world.add(camera);
  const source=model.petals;
  const silk=new T.InstancedMesh(source.geometry,source.material,6*7);
  silk.frustumCulled=false;camera.add(silk);
  const temp=new T.Object3D(),tint=new T.Color();
  const map=document.createElement('canvas');map.width=map.height=128;
  const c=map.getContext('2d'),halo=c.createRadialGradient(64,64,0,64,64,64);
  for(const [r,a] of [[0,1],[.08,.67],[.25,.19],[.49,.061],[1,0]])halo.addColorStop(r,`rgba(255,218,150,${a})`);
  c.fillStyle=halo;c.fillRect(0,0,128,128);
  const glowMap=new T.CanvasTexture(map);
  const gold=new T.MeshBasicMaterial({color:0xb99552}),rod=new T.MeshBasicMaterial({color:0x282326});
  const pebble=new T.MeshBasicMaterial({color:0xfff1b4});
  const pendants=[[-.467,.43,.168,2.04],[-.336,.245,.105,2.9],[-.167,.423,.126,2.37],[.032,.315,.214,1.62],[.182,.525,.098,2.83],[.291,.287,.146,2.31],[.438,.419,.128,2.1]].map(([x,y,d,z],i)=>{
    const core=new T.Group();camera.add(core);
    const add=(g,m,y)=>{const a=new T.Mesh(g,m);a.position.y=y;core.add(a)};
    add(new T.CylinderGeometry(.004,.005,4,6),rod,2);
    add(new T.CylinderGeometry(.037,.063,.073,24),gold,.041);
    add(new T.CylinderGeometry(.064,.065,.012,24),rod,.004);
    add(new T.SphereGeometry(.062,16,12),pebble,-.058);
    const glow=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,map:glowMap,blending:T.AdditiveBlending}));
    core.add(glow);glow.position.set(0,-.084,.089);
    return {x,y,d,z,core,glow,open:0};
  });
  function canopy(s){
    const visible=smooth(.21,.95,fade);
    silk.visible=visible>.002;
    for(let i=0;i<pendants.length;i++){
      const lamp=pendants[i],{x,y,d,z,core,glow}=lamp;
      core.visible=silk.visible;
      if(!core.visible)continue;
      const worldH=z*.828;
      const v=clamp(visible*1.38-.11*((i+1)%4));
      const cx=x+(s.reduce?0:.008*Math.sin(s.time*.65+3*i)+sx*.01);
      const cy=y-.85*(1-v)**2+.006*Math.sin(i+s.time*.54);
      const r2=((sx*.5-cx)*camera.aspect)**2+(sy*.5+.5-cy)**2;
      const track=s.over?Math.exp(-r2*34):.51+.16*Math.cos(i+s.time*.5);
      const value=visible*(.19+.79*track);
      lamp.open=lerp(lamp.open,value,s.reduce||s.paused?1:1-Math.exp(-3.45*s.dt));
      const size=d*worldH*(.74+.58*lamp.open);
      core.position.set(cx*camera.aspect*worldH,(.5-cy)*worldH,-z);
      core.scale.setScalar(size);
      glow.scale.setScalar(1.35+.7*lamp.open);glow.material.opacity=.48+.34*lamp.open;
      temp.position.copy(core.position);
      temp.scale.copy(core.scale);
      tint.set([0xffb35d,0xffcd91,0xe4924d,0xffc475][i%4]).multiplyScalar(.68+lamp.open*.95);
      for(let j=0;j<6;j++){
        temp.rotation.set(1.17-lamp.open*1.27+.054*Math.sin(i+s.time),PI*j/3+.274*i+.14*Math.sin(s.time*.62+i),0,'YXZ');
        temp.updateMatrix();silk.setMatrixAt(i*6+j,temp.matrix);
        silk.setColorAt(i*6+j,tint);
      }
    }
    if(silk.visible){silk.instanceMatrix.needsUpdate=true;silk.instanceColor.needsUpdate=true}
  }
  dusk.onclick=()=>{
    manual=night?0:1;
    anchor=state.progress;
    wake();
  };
  stage.addEventListener('pointerdown',e=>{
    if(e.target.closest('a,button'))return;
    sweep=state.time;u.press.value.set(state.tx,state.ty);wake();
  });
  return {continuous:true,
    fit(s){
      camera.aspect=s.w/s.h;camera.updateProjectionMatrix();
      u.ratio.value=camera.aspect;
      u.pixel.value=R.domElement.height/1000;
    },
    draw(s){
      const p=s.reduce?0:s.progress;
      const calm=s.paused||s.reduce;
      const k=calm?1:1-Math.exp(-s.dt*4.4);
      if(Math.abs(state.progress-anchor)>.08)manual=null;
      const darken=manual??p;
      if(night!==(darken>=.5)){
        night=!night;
        dusk.setAttribute('aria-pressed',String(night));
        find('span',dusk).textContent=night?'Sunset':'Nightfall';
      }
      fade=lerp(fade,darken,calm?1:1-Math.exp(-s.dt*2.82));
      u.night.value=fade;
      stage.style.setProperty('--wf-night',fade.toFixed(4));
      document.body.classList.toggle('evening',fade>.635);
      u.wind.value=lerp(u.wind.value,Number(s.over&&s.ty>-.27),k);
      u.dive.value=p;u.since.value=s.time-sweep;
      sx=lerp(sx,s.x,k);sy=lerp(sy,s.y,k);
      u.touch.value.set(sx,sy);
      u.t.value=s.time*.67+1.1;
      const sway=calm?0:s.x;
      u.aim.value=sway;
      u.sun.value.set(.796-.013*sway-.082*fade,.404+p*.083-.232*fade);
      camera.position.set(sway*.132,1.955-.944*p+.24*(1-s.enter),5.05-1.07*p);
      camera.lookAt(sway*.347,1.91-p*1.78-.067*(calm?0:s.y),-3);
      cue.style.opacity=clamp(1-Math.max(p*3,u.wind.value*1.23,fade*1.5));
      canopy(s);R.render(world,camera);
      return Math.abs(darken-fade)>.001||Math.abs(u.wind.value-Number(s.over&&s.ty>-.27))>.001;
    }
  };
},{model:true});

window.AYStory?.(({q,all,el,chapter,panel,model,photos,desk,watch,notes,inspect})=>{
  const paper='#f3efe1',wood='#272417',midnight='#101f28',gold='#fff0cd';
  Studio.state.field.walk=true;
  const path=panel('wf-route');
  path.id='spaces';
  const [inside,outside]=all('.wf-desk section',desk);
  chapter(inside,'demo','The Cube',paper,wood);
  chapter(outside,'canopy','Canopy',midnight,gold);
  const view=el('div','wf-fixed');
  view.append(model);
  path.append(desk,view);
  const hint=q('.wf-hint',desk),reset=q('button',hint);
  q('p',hint).className='screen-title';
  q('p',hint).setAttribute('aria-live','polite');
  const heading=(root,markup,note)=>{
    const h=q('h3',root);
    h.innerHTML=markup;h.after(el('p','wf-guide',note));
  };
  heading(inside,'Inside the<br><em>Cube</em>','Move through the grass to change the light across four screens.');
  heading(outside,'Outdoor<br><em>canopy</em>','Click a flower to place a visitor beneath it.');
  const status=el('div','wf-guests');
  status.append(q('.wf-count'),reset);outside.append(status);
  reset.addEventListener('click',()=>Studio.show('bloom'));
  const sky=el('div','wf-stars');sky.setAttribute('aria-hidden','true');
  for(let i=0;i<51;i++){
    const light=el('i','');
    light.style.cssText='left:'+(i*13.954%100)+'%;top:'+(i*48.028%97)+'%;--d:'+((i/29)%1.7).toFixed(2)+';--s:'+(i%3+1)+'px';
    sky.append(light);
  }
  view.prepend(sky);
  const shutter=el('div','wf-sketch');
  chapter(shutter,'sketch','Field study','#181c21',gold);
  photos.classList.add('scene-shot');
  shutter.append(photos,el('span','wf-sketch-note','Inside the Cube, concept sketch'));
  path.after(shutter);
  const pair=el('div','wf-close-ups');
  pair.append(inspect('grass','grass floor'),inspect('bloom','flower canopy'));notes.append(pair);
  let last;
  watch(outside,({top,h,reduced})=>{
    const evening=top<h*.48;
    if(last!==evening){
      path.classList.toggle('wf-evening',evening);
      if(last!==undefined||evening)Studio.show(evening?'bloom':'cube');
      last=evening;
    }
    if(!reduced)sky.style.transform='translateY('+((top/h)*6).toFixed(2)+'%)';
  });
  watch(shutter,({progress,reduced})=>{
    if(!reduced)q('img',shutter).style.translate='0 '+((.5-progress)*14).toFixed(2)+'%';
  });
});
