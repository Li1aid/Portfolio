/* Lightwell. The same Oriel geometry as the walkthrough, mounted on the
   numbered gallery plinth. The camera and inspector belong to Gallery. */
window.MiniProjects.lightwell=async function(T,Kit){
  'use strict';
  const {PI,sin,cos,pow,exp}=Math,tau=2*PI;
  const home=[-.358,.287,13.96,2.43,0,0];
  const k=Kit.studio(T,{id:'lightwell',top:0x504639,enamel:'#2247c9',
    yaw:home[0],elevation:home[1],span:home[2],target:home[3]});
  const {scene,stage,camera,lights,compose,orbitCenter,group,box,mesh,cylinder,mat,flat,merge,shadow}=k;
  const limestone=Kit.surface(mat(0xb4a392,.6,.055),'stone');
  const pearl=Kit.surface(mat(0xcebaa5,.49,.04),'stone');
  const burnish=mat(0xc69350,.27,.78),polish=mat(0xe8c188,.19,.83);
  const graphite=mat(0x35302d,.32,.56),dark=mat(0x242327,.39,.24);
  const wood=Kit.surface(mat(0xab6735,.48,.11),'wood');
  const opal=mat(0xffe4b9,.3,.02,{emissive:0xffab54,emissiveIntensity:.38}),line=flat(0xffd580);
  const room=group(),turntable=group(),lantern=group(stage,0,.601,0);
  lantern.scale.setScalar(2.52);
  lantern.position.x=turntable.position.x=.32;
  const left=group(lantern),right=group(lantern),crown=group(lantern);
  const globe=group(lantern),foot=group(lantern);
  // Curved ash blades are lit from the inner edge. The attribute is one on
  // the narrow exposed face and falls to zero at the diffuser.
  const night={value:0},apart={value:0};
  const ash=new T.ShaderMaterial({
    uniforms:{night,apart},
    vertexShader:`
      attribute float edge;
      varying float outer;
      varying vec3 p,n;
      void main(){
        outer=edge;
        p=position;
        n=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying float outer;
      varying vec3 p,n;
      uniform float night,apart;
      void main(){
        vec3 normal=normalize(n);
        float r=length(p.xz), e=clamp(outer,0.,1.);
        float fiber=sin(124.*r+1.7*sin(6.*p.y+11.*r));
        float grain=.97+.084*fiber+.065*sin(809.*r+2.5*fiber+8.*p.y);
        float sun=max(0.,dot(normal,vec3(-.55,.58,.60)));
        float back=max(0.,dot(normal,vec3(.75,.12,-.65)));
        float streak=pow(max(0.,dot(normal,vec3(-.34,.32,.884))),28.);
        float rim=smoothstep(.979,.999,e);
        float inner=pow(1.-e,3.5);
        vec3 veneer=vec3(.434,.137,.026)*grain;
        vec3 reflection=vec3(1.,.75,.47)*(.29*streak+.137*back+.004);
        vec3 surface=(veneer*(.103+sun*.76)+reflection)*(.026+.89*pow(e,6.2)+.74*rim);
        vec3 amber=vec3(1.,.28,.028);
        float warm=1.31+night*1.15;
        float taper=1.-.48*sin(clamp((p.y-.186)/1.63,0.,1.)*3.141593);
        vec3 light=(amber*(2.81*inner+.55*inner*inner+.015*rim)+vec3(.01,.001,.0))*taper;
        vec3 shade=surface*(1.-night*.66)+light*warm*(1.-.925*apart)+night*vec3(.065,.018,.002)*rim;
        gl_FragColor=vec4(shade,1.);
        #include <colorspace_fragment>
      }`
  });
  function blade(geometry,index){
    const p=geometry.attributes.position,edge=new Float32Array(p.count);
    for(let i=0;i<p.count;i++)edge[i]=+(Math.hypot(p.getX(i),p.getZ(i))>.171);
    geometry.setAttribute('edge',new T.BufferAttribute(edge,1));
    const part=mesh(cos(tau*index/40+.31)>0?right:left,ash,geometry);
    part.name='Ash leaf';
  }
  // For browsers without native gzip, follow the generator's two radial
  // profiles directly. Pair each set of vertices across a single face so
  // the cut edge stays sharp when normals are averaged along its length.
  function profile(i){
    const coords=[],idx=[];
    for(let j=0;j<=56;j++){
      const t=j/56,s=pow(sin(PI*t),.78),a=i*tau/40+1.63*(t-.5)+.13*sin(tau*t);
      const r0=.135+.02*s+.015*sin(tau*t);
      const contour=.238+.157*cos(tau*(t-.22))+.223*exp(-(((t-.81)/.15)**2));
      const r1=.187+s*(contour+.057*cos(2*a+2.3*t)+.06*sin(a-1.49*t));
      const arch=s*(.123*sin(a-1.8*t)-.074*cos(2*a+3*t));
      for(let v=0;v<8;v++){
        const q=Math.ceil(v/2)%4,broad=q===1||q===2;
        const b=a+(broad ? .086*s : 0),r=broad?r1:r0,width=(broad ? .006 : .004)*(q<2?-1:1);
        coords.push(r*cos(b)-width*sin(b),.186+1.63*t+(broad?arch:0),-r*sin(b)-width*cos(b));
        if(j&&v%2===0){
          const k=(j-1)*8+v;
          idx.push(k,k+1,k+9,k,k+9,k+8);
        }
      }
    }
    idx.push(6,4,2,6,2,0,448,450,452,448,452,454);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setIndex(idx);g.computeVertexNormals();
    blade(g,i);
  }
  if(window.orielBinary&&window.DecompressionStream){
    const packed=Uint8Array.from(atob(window.orielBinary),c=>c.charCodeAt(0));
    const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'));
    const model=await new T.GLTFLoader().parseAsync(await new Response(stream).arrayBuffer(),'');
    const finishes={'Graphite':graphite,'Obsidian':dark,'Satin champagne':polish,
      'Patinated brass':burnish,'Opal glass':opal};
    for(const o of model.scene.children){
      const name=o.userData.name||o.name;
      if(name.startsWith('Ash'))blade(o.geometry,Number(name.slice(-2))-1);
      else{
        const parent=name.startsWith('Opal')?globe:o.position.y>1.8?crown:foot;
        const part=mesh(parent,finishes[o.material.name]||graphite,o.geometry);
        part.name=name;part.position.copy(o.position);
      }
    }
  }else{
    for(let i=0;i<40;i++)profile(i);
    for(const [g,m,y,r,h] of [
      [foot,graphite,.008,.256,.016],[foot,dark,.054,.294,.084],[foot,polish,.099,.28,.009],
      [foot,burnish,.116,.268,.026],[foot,graphite,.15,.139,.054],[foot,burnish,.178,.2,.018],
      [foot,polish,.17,.203,.004],[globe,opal,1.001,.107,1.635],[crown,burnish,1.824,.201,.018],
      [crown,polish,1.835,.196,.005],[crown,graphite,1.839,.177,.006],[crown,opal,1.842,.106,.004]
    ])cylinder(g,m,0,y,0,r,r,h,80);
    for(let i=0;i<8;i++)cylinder(crown,polish,.144*cos(i*PI/4),1.842,-.144*sin(i*PI/4),.0046,.0046,.0017,12);
  }
  for(const g of [left,right,foot,crown])merge(g);
  for(const g of [left,right])for(const leaf of g.children)leaf.castShadow=true;
  // A stacked circular limestone island, with a burnished inlay tracing
  // the edge and a fine line of light concealed below each overhang.
  function disk(material,y,r,h,bevel=.025){
    const profile=[new T.Vector2(0,y)];
    for(const sign of [-1,1]){
      for(let j=0;j<=4;j++){
        const a=PI/8*(sign===1?j:j-4);
        profile.push(new T.Vector2(r-bevel+bevel*cos(a),y+(sign<0?bevel:h-bevel)+bevel*sin(a)));
      }
    }
    profile.push(new T.Vector2(0,y+h));
    mesh(turntable,material,new T.LatheGeometry(profile,104));
  }
  disk(graphite,0,2.03,.089);disk(polish,.086,2.04,.069,.012);
  disk(limestone,.15,2.19,.163);disk(burnish,.31,1.75,.09,.012);
  disk(line,.392,1.726,.028,.006);disk(pearl,.416,1.925,.185);
  k.hoop(turntable,polish,0,.6,0,1.815,.009,'y',112);
  shadow(turntable,.03,.603,-.02,2.80,2.80,.70);
  const bounce=new T.PointLight(0xffa743,1.4,4.7,1.56);
  bounce.position.set(.32,1.54,0);stage.add(bounce);
  // Cast concrete bays. Each panel has real joints, a chamfered edge and
  // form-tie marks. Depth carries the light from the pool onto the lower wall.
  const concrete=new T.ShaderMaterial({
    uniforms:{night,apart},
    vertexShader:`
      varying vec3 wp,axis;
      void main(){
        wp=(modelMatrix*vec4(position,1.)).xyz;
        axis=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 wp,axis;
      uniform float night,apart;
      float hash(vec2 p){
        vec3 x=fract(vec3(p.xyx)*.1031);
        x+=dot(x,x.yzx+33.33);
        return fract((x.x+x.y)*x.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),a=fract(p);
        a=a*a*(3.-2.*a);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),a.x),
                   mix(hash(i+vec2(0.,1.)),hash(i+1.),a.x),a.y);
      }
      float slit(float f,float left,float right,float blur){
        return smoothstep(left-blur,left+blur,f)*(1.-smoothstep(right-blur,right+blur,f));
      }
      void main(){
        vec3 n=normalize(axis);
        vec2 uv=wp.xy;
        float x=wp.x,y=wp.y/(1.+.212*apart);
        float side=smoothstep(.18,.7,abs(n.z));
        float rough=noise(uv*4.4)+.52*noise(uv*17.4)+.48*noise(uv*43.);
        float sand=noise(uv*98.)-.5;
        float grit=.894+.12*rough+.123*sand;
        vec2 grid=vec2((x+4.86)/1.62,(y-.19)/1.70);
        float panel=hash(floor(grid)+1.);
        vec2 i=fract(grid);
        vec2 d=(abs(i-.5)-vec2(.339,.351))*vec2(1.62,1.70);
        float r=length(d);
        float pits=1.-smoothstep(.012,.023,r);
        float rim=slit(r,.016,.028,.006)*max(d.y*42.,0.);
        vec2 edge=min(i,1.-i);
        float joint=1.-smoothstep(.0,.007,min(edge.x,edge.y));
        grit*=1.+.068*(panel-.5)-.48*pits+.20*rim-.38*joint;
        grit-=smoothstep(.85,.982,noise(uv*63.))*.205;
        // Raking daylight from a high clerestory and a second narrow reveal.
        float a=x+.012*y;
        float h=y+.401*x;
        float s=slit(a,-3.72,-1.11,.035)*slit(h,-2.15,3.247,.047);
        s+=slit(a,-1.04,-.89,.033)*slit(h,-2.15,3.247,.047);
        s+=slit(a,.74,3.99,.068)*slit(h,-2.15,3.27,.062);
        s*=1.-.86*slit(a,3.36,3.51,.044);
        s+=slit(a,3.0,4.87,.072)*slit(h,5.19,6.16,.064);
        float ao=(.28+.72*smoothstep(.19,1.1,y))*(.32+.68*smoothstep(0.,1.24,4.91-abs(x)));
        ao*=.43+.57*smoothstep(0.,.98,5.30-y);
        float screen=1.-.41*smoothstep(3.1,4.9,x);
        vec3 shade=vec3(.035,.035,.048)*(.56+.48*noise(uv*.39));
        vec3 day=shade*ao+vec3(.512,.377,.26)*s*(.38+.62*ao)*screen;
        vec3 dusk=vec3(.009,.019,.039)*(.31+.81*ao)*(1.+s*.46);
        vec3 col=mix(day,dusk,night);
        col+=vec3(.39,.148,.032)*exp(-8.6*max(0.,y-.19))*(.44+night);
        col+=vec3(.028,.009,.001)*exp(-.72*length(vec2(x-.29,y-2.7)))*(1.+4.5*night);
        vec3 lining=vec3(.016,.021,.032)*(.48+.64*ao);
        lining+=vec3(.044,.027,.016)*exp(-.38*length(vec2(x-.32,y-2.82)));
        col=mix(col,lining,apart);
        col=mix(vec3(.024,.015,.01)*(.44+max(n.y,0.)),col,side);
        gl_FragColor=vec4(col*grit,1.);
        #include <colorspace_fragment>
      }`
  });
  const back=group(stage);
  const oxide=mat(0x382a20,.49,.63),slate=Kit.surface(mat(0x51463b,.57,.16),'stone');
  for(let row=0;row<3;row++)for(let col=0;col<6;col++)
    box(back,concrete,-4.86+(col+.5)*1.62,.19+(row+.5)*1.70,-2.787,1.612,1.692,.328,.012,2);
  box(back,dark,0,2.704,-2.963,9.76,5.25,.08,.014);
  // Shadow reveals and a fine bronze trim around the mural.
  box(back,oxide,0,5.285,-2.761,9.9,.083,.527,.016);
  box(back,dark,0,.09,-2.735,9.82,.15,.506,.016);
  box(back,line,0,.154,-2.544,9.74,.023,.035,.005);
  box(back,burnish,0,.111,-2.515,9.74,.042,.068,.009);
  for(const dx of [-1,1]){
    box(back,dark,dx*4.93,2.663,-2.74,.155,5.32,.548,.019);
    box(back,burnish,dx*4.914,2.66,-2.467,.041,5.24,.014,.005);
  }
  // Continue the clerestory across the lower stonework. The sunlit
  // material keeps Three's contact shadows and glints from the pool.
  for(const m of [limestone,pearl,slate,wood]){
    const oak=m===wood;
    m.userData.finish='cast';
    m.customProgramCacheKey=()=>oak?'timber-sun':'travertine-sun';
    m.onBeforeCompile=s=>{
      s.uniforms.night=night;s.uniforms.apart=apart;
      s.vertexShader='varying vec3 hit;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        hit=(modelMatrix*vec4(position,1.)).xyz;
      `);
      s.fragmentShader='varying vec3 hit; uniform float night,apart;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        float u=hit.x+.94*(hit.z+2.62);
        float beam=smoothstep(-3.78,-3.68,u)*(1.-smoothstep(-1.14,-1.06,u));
        beam+=smoothstep(.71,.8,u)*(1.-smoothstep(3.91,4.06,u));
        beam*=1.-.87*smoothstep(3.29,3.39,u)*(1.-smoothstep(3.51,3.60,u));
        float r=hit.x+.005*sin(3.*hit.z+6.*hit.x);
        float grain=sin(53.*r+sin(97.*r)+.71*sin(4.*hit.z));
        float fleck=fract(sin(dot(floor(hit.xz*163.),vec2(15.12,72.1)))*718.14);
        ${oak?`
          outgoingLight*=(.57+.12*grain)*mix(vec3(.78,.67,.539),vec3(.61,.48,.368),night);
        `:`
          float detail=.972+.086*(fleck-.5)+.039*sin(6.*hit.z+grain)*sin(hit.x*8.-3.*hit.z);
          vec3 low=vec3(.215,.24,.29);
          vec3 high=vec3(1.23,1.096,.91);
          float pool=.25+.75*smoothstep(.09,.51,hit.y);
          outgoingLight*=detail*mix(mix(low,high,beam*(1.-apart)),vec3(.57,.74,.99),night);
          outgoingLight+=vec3(.092,.031,.005)*exp(-1.9*length(hit.xz-vec2(.32,0.)))*(.57+night)*pool;
          float inset=length(hit.xz-vec2(.32,0.));
          float band=exp(-83.*abs(hit.y-.411))*(1.-smoothstep(1.91,1.94,inset));
          outgoingLight+=vec3(.37,.148,.023)*band*(.37+night);
        `}
        #include <opaque_fragment>
      `);
    };
  }
  // A narrow reveal at the entry marks the edge of the full-height glazing.
  for(const x of [-4.855,-4.674]){
    box(back,oxide,x,2.756,-2.238,.084,5.063,.756,.014);
    box(back,polish,x,2.758,-1.852,.034,5.018,.022,.006);
  }
  // The accessible side has a flush stone walk, with two steps into the pond.
  for(let j=0;j<4;j++){
    const z=-1.94+j*1.382;
    box(room,slate,-4.104,.069,z,1.654,.118,1.373,.014);
    box(room,limestone,-4.104,.17,z,1.654,.109,1.373,.018);
  }
  for(let j=0;j<2;j++){
    const x=-2.876+j*.687;
    box(room,oxide,x,.084,.62,.49,.099,1.84,.014);
    box(room,pearl,x,.164,.62,.629,.095,1.95,.015);
  }
  for(let j=0;j<3;j++)box(room,slate,4.233,.124,-1.703+j*1.796,1.32,.238,1.782,.023);
  // An oak screen returns along the right wall. Fin spacing is visible at
  // thumbnail scale. The lower slats and the full-depth bench pick up a glow.
  const screen=group(stage,4.390,0,-.405);
  screen.rotation.y=.159;
  for(const y of [.326,4.935]){
    box(screen,oxide,0,y,0,.45,.136,4.342,.04);
    box(screen,burnish,0,y+.069,0,.462,.024,4.336,.01);
  }
  const oak=new T.ShaderMaterial({
    uniforms:{night},vertexShader:`
      varying vec3 point,n;
      void main(){point=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      uniform float night;
      varying vec3 point,n;
      void main(){
        float a=point.z,b=point.y;
        float g=sin(point.x*87.+a*128.+2.*sin(b*3.1+a))*.044;
        float arc=length(vec2((a+.37)*.431,(b-3.24-.647*a)*1.31));
        float sun=1.-smoothstep(.855,.967,arc);
        vec3 oak=vec3(.58,.195,.045)*(1.+g);
        float facing=max(0.,dot(normalize(n),normalize(vec3(-.545,.095,.749))));
        float kd=.052+.90*facing*facing*facing;
        vec3 daylight=oak*kd*(.121+.933*sun);
        vec3 dusk=oak*.32*kd*exp(-.605*(b-.4));
        gl_FragColor=vec4(mix(daylight,dusk,night)+vec3(.004,.002,.001),1.);
        #include <colorspace_fragment>
      }`
  });
  for(let j=0;j<19;j++){
    const fin=box(screen,oak,0,2.63,(j-9)*.229,.356,4.485,.073,.012);
    fin.rotation.y=.972;
  }
  box(screen,graphite,.176,2.65,0,.048,4.497,4.298,.014);
  for(const z of [-1.253,1.56])box(screen,oxide,-.506,.36,z,.373,.251,.159,.013);
  box(screen,burnish,-.491,.45,.172,.752,.041,3.862,.014);
  for(let j=0;j<4;j++)box(screen,wood,-.802+.197*j,.54,.164,.188,.142,3.914,.019);
  box(screen,line,-.742,.411,.19,.064,.045,3.84,.012);
  for(const z of [-2.976,2.976])box(room,burnish,0,.023,z,9.79,.053,.048,.014);
  for(const x of [-4.918,4.918])box(room,burnish,x,.023,0,.048,.053,5.896,.014);
  for(const g of [turntable,room,screen,back])merge(g);

  // Render the wave-distorted reflection only while the orbit or lighting
  // is changing. Layer 1 holds the architecture, without the tabletop.
  const mirror=new T.OrthographicCamera(),projection=new T.Matrix4();
  const target=new T.WebGLRenderTarget(620,400),look=new T.Vector3();
  const level=.036,flatten=new T.Matrix4().makeScale(1,.55,1);
  flatten.setPosition(0,level*.45,0);mirror.layers.set(1);
  for(const obj of [stage,...Object.values(lights)]){
    obj.traverse(o=>{if(o.isLight||(o.isMesh&&!o.material.transparent))o.layers.enable(1)});
  }
  const water=new T.ShaderMaterial({
    uniforms:{reflection:{value:target.texture},projector:{value:projection},night},
    vertexShader:`
      varying vec3 p;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 p;
      uniform sampler2D reflection;
      uniform mat4 projector;
      uniform float night;
      void main(){
        vec4 q=projector*vec4(p,1.);
        vec2 uv=.5+.5*q.xy/q.w;
        float wave=sin(48.*p.z+5.*sin(4.*p.x+p.z)+2.*p.x);
        float fine=sin(87.*p.z+3.*cos(p.x*5.1)-p.x*8.3);
        vec2 ripple=vec2(.0018*wave,.0021*wave+.0017*fine);
        vec3 incoming=texture2D(reflection,uv+ripple).rgb;
        vec3 depth=mix(vec3(.007,.015,.018),vec3(.004,.009,.021),night);
        vec3 base=depth*(1.02+.08*wave+.016*fine);
        gl_FragColor=vec4(base+incoming*.64,1.);
        #include <colorspace_fragment>
      }`
  });
  mesh(stage,water,Kit.slab(T,9.81,5.93,.033,.24,.012),0,level,0);
  function reveal(part,normal,renderer){
    const t=T.MathUtils.smoothstep(normal,-.38,.12);
    const h=(.04+.96*t)*(part===back?1+apart.value*.212:1-apart.value*.963);
    if(Math.abs(h-part.scale.y)>.0001){
      part.scale.y=h;
      part.updateMatrixWorld(true);
      renderer.shadowMap.needsUpdate=true;
    }
  }
  const previous=new T.Matrix4(),lens=new T.Matrix4();
  let dirty=true;
  scene.onBeforeRender=(renderer,s,c)=>{
    if(c===mirror||!dirty&&previous.equals(c.matrixWorld)&&lens.equals(c.projectionMatrix))return;
    // The rear panel extends during disassembly to contrast with the opal core.
    // Lower the cutaway walls when the visitor orbits behind the exhibit.
    c.getWorldDirection(look);
    reveal(back,-look.z,renderer);
    reveal(screen,look.x+.283,renderer);
    dirty=false;previous.copy(c.matrixWorld);lens.copy(c.projectionMatrix);
    const old=renderer.getRenderTarget(),map=renderer.shadowMap,auto=map.autoUpdate,update=map.needsUpdate;
    mirror.position.copy(c.position);mirror.position.y=2*level-c.position.y;
    c.getWorldDirection(look);look.y*=-1;
    mirror.lookAt(look.add(mirror.position));mirror.updateMatrixWorld();
    mirror.projectionMatrix.copy(c.projectionMatrix).multiply(mirror.matrixWorldInverse).multiply(flatten).multiply(mirror.matrixWorld);
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    try{
      map.autoUpdate=map.needsUpdate=false;
      renderer.setRenderTarget(target);renderer.render(scene,mirror);
    }finally{
      renderer.setRenderTarget(old);map.autoUpdate=auto;map.needsUpdate=update;
    }
  };
  const finishes=new Set();
  stage.traverse(o=>{if(o.material?.isMeshStandardMaterial)finishes.add(o.material)});
  const views={home,shade:[-.179,.177,9.605,3.017,.198,0],
    anatomy:[-.025,.133,10.73,3.56,.215,0],night:[-.412,.267,13.91,2.43,0,0]};
  const actions=[['home','Pavilion'],['shade','Oriel'],['anatomy','Explode'],['night','Night']];
  function update({action='home',x=0,progress=0,dt=0,still=false,overview=0}={}){
    const ease=still||!dt?1:1-exp(-dt*6.8);
    function approach(u,goal){
      const old=u.value;
      u.value=Math.abs(old-goal)<.001?goal:old+(goal-old)*ease;
      if(old!==u.value)dirty=true;
      return u.value;
    }
    const n=approach(night,+(action==='night'));
    const a=approach(apart,+(action==='anatomy'));
    left.position.set(-.49*a,.14*a,.123*a);
    right.position.set(.49*a,.14*a,-.123*a);
    globe.position.y=.14*a;crown.position.y=.385*a;
    lights.hemi.intensity=.31-.22*n;lights.key.intensity=1.52-1.43*n;
    lights.rim.intensity=.685-.515*n;lights.fill.intensity=.24-.20*n;
    for(const finish of finishes)finish.envMapIntensity=.77-.704*n;
    for(const item of k.plinth.children){
      const m=item.material;
      if(m?.isMeshStandardMaterial)m.envMapIntensity=1-.55*n;
    }
    opal.emissiveIntensity=.38+1.47*n;
    bounce.intensity=1.82+n*7.14;
    compose(views,action,dt,still,x,progress,overview);
    // A lifted crown still needs clearance when the inspector pulls back
    // to the pavilion framing around the other side.
    camera.position.y+=.565*a*overview;
  }
  update({still:true});
  return {scene,camera,orbitCenter,actions,update,animated:()=>false,dispose:()=>target.dispose()};
};
