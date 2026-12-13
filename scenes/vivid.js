/* VividXperience. The two halls, five sets of vaults, glazed facades,
   sandstone podium, steel bridge and city are modelled in Blender.
   Light, reflected colour, ferries and the drone choreography run locally. */
window.MiniProjects.vivid=async function(T,Kit){
  'use strict';
  const {scene:city}=await Kit.loadModel(T,'Vivid');
  const K=Kit.studio(T,{id:'vivid',top:0x192839,span:13.33,target:1.88,yaw:-.195,elevation:.36});
  const {scene,camera,stage,view,box,flat,mat,group,cylinder,ball,tube,merge,lights}=K;
  const {sin,cos,PI,exp,max,min}=Math,TAU=PI*2;
  stage.add(city);lights.key.color.set(0xbac9df);lights.fill.color.set(0xb2c1d5);lights.rim.color.set(0xffc793);
  lights.hemi.intensity=.235;lights.key.intensity=.83;lights.rim.intensity=1.095;
  let seed=2030;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const uniforms={t:{value:0},sails:{value:0},bridge:{value:0},drones:{value:0},uView:{value:1}};
  const fns=`
    uniform float t,sails,bridge,drones,uView;
    uniform sampler2D reflection;
    uniform mat4 reflecting;
    vec3 blue=vec3(.133,.343,.838),ice=vec3(.562,.807,1.),pink=vec3(.887,.577,.771),purple=vec3(.492,.399,.862);
    float random2(vec2 uv){return fract(sin(dot(uv,vec2(123.34,374.77)))*42768.5453);}
    float field(vec2 uv){
      vec2 q=floor(uv), f=fract(uv);
      f=f*f*(3.-2.*f);
      return mix(mix(random2(q),random2(q+vec2(1.,0.)),f.x),mix(random2(q+vec2(0.,1.)),random2(q+1.),f.x),f.y);
    }
    vec3 ribbon(float a) {
      return mix(mix(blue,ice,.5+.5*sin(a*.64)),mix(pink,purple,.5+.5*sin(a*.37)),.5+.5*sin(a));
    }
    float rounded(vec2 coord,vec2 halfSize,float r){
      vec2 q=abs(coord)-halfSize+r;
      return length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-r;
    }`;
  function fx(source,extra={}) {
    return new T.ShaderMaterial({
      side:T.DoubleSide,uniforms,
      vertexShader:`varying vec3 p,n; varying vec2 tileUV; void main(){
        tileUV=uv;p=(modelMatrix*vec4(position,1.)).xyz; n=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:`varying vec3 p,n; varying vec2 tileUV; ${fns}
        void main(){vec3 c=vec3(0.);float alpha=1.;
        ${source}
        gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(2.2)),alpha);
        #include <colorspace_fragment>
        }`,...extra
    });
  }
  const tile=fx(`
    vec2 xy=vec2(p.x+.214*p.z,p.y);
    float a=atan(xy.y-.47,xy.x-1.3),r=length(xy-vec2(1.3,.47));
    float bands=sin(4.*a+2.*sin(t*.57+3.*r)+xy.x*4.-t*.8);
    float spiral=sin(14.*a-6.*r+t*.81+bands);
    float wave=sin(9.*xy.y-2.*xy.x+sin(5.*xy.x-t*.8)*2.+t*.67);
    // Staggered chevrons follow the curved shell all the way down to
    // the spring point. Fade individual tiles below the pixel footprint.
    float slices=tileUV.y*6.;
    vec2 grid=vec2((tileUV.x+.044*abs(fract(slices)-.5))*21.,slices*2.);
    vec2 fw=fwidth(grid);
    vec2 joint=abs(fract(grid)-.5);
    vec2 line=smoothstep(vec2(.401)-fw*.5,vec2(.498)+fw*.5,joint);
    float tileEdge=max(line.x,line.y)*(1.-smoothstep(.3,1.1,max(fw.x,fw.y)));
    float rib=pow(.5+.5*cos(slices*6.283185),15.)*(1.-smoothstep(.28,.87,fwidth(slices)));
    float fired=random2(floor(grid))-.5;
    c=mix(vec3(.947,.928,.884),ribbon(4.*bands+2.*r+.57*t),.17+.53*sails+.118*wave);
    c+=vec3(.14,.12,.09)*smoothstep(.54,1.,spiral);
    c=mix(c,vec3(.842,.685,.84),.086*(1.+bands));
    c+=vec3(.145,.154,.193)*smoothstep(.9,1.,wave);
    vec3 normal=normalize(n);if(!gl_FrontFacing)normal=-normal;
    vec3 sight=normalize(cameraPosition-p);
    vec3 sun=normalize(vec3(-.61,1.,.68));
    float shine=pow(max(dot(normal,normalize(sun+sight)),0.),29.);
    c*=.64+.41*max(.0,dot(normal,sun));
    c+=vec3(.073,.064,.083)*(1.-abs(n.z));
    c*=1.-.147*tileEdge-.075*pow(tileUV.x,3.)-.12*rib+.049*fired;
    c+=vec3(.136,.13,.12)*shine;

  `);
  const arch=fx(`
    float chasing=sin(2.75*p.x+3.4*p.y-2.1*t);
    c=ribbon(1.23*p.x+p.y-t*1.26)+.17+vec3(.48)*pow(.5+.5*chasing,9.)*(.47+bridge);
  `);
  // The exported vaults contain a 21 by 16 parameter grid for each half.
  // Recover their tile coordinates without wrapping or stretching a photograph.
  const cityMaterials=new Set();
  const cityFinish={
    Brass:[0xd2ad72,0xb58847],Lantern:[0xf6d692,0xf8d69b],Enamel:[0x24374a],
    Plum:[0x2d3241],Cool:[0x87b1d6,0x81a5cf],Facets:[0x525c74],Marine:[0x275ca3,0x3155ac],
    Steel:[0x465668],Amber:[0xf0b16b,0xf3b463],Basalt:[0x222c39],
    Iris:[0x7784bc,0x6b79b2],Copper:[0x946543],Granite:[0x6a605c],Sandstone:[0xc8aa88],
    Ivory:[0xfaf3df,0xb2ac9e],Orchid:[0xb185b1,0xb08bbb],Sill:[0x3b3d45],Violet:[0x254145],
    Foliage:[0x243c3d],Leaf:[0x2b4841]
  };
  city.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material;
    if(o.name.startsWith('Sails_Roof')){
      const n=o.geometry.attributes.position.count,uv=new Float32Array(2*n);
      for(let i=0;i<n;i++){uv[i*2]=Math.floor((i%336)/16)/20;uv[i*2+1]=(i%16)/15}
      o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
      o.material=tile;
    }else if(o.name.startsWith('Sails_Tile'))o.visible=false;
    else if(o.name.startsWith('Arch_Pixel')||o.name.startsWith('Arch_Chevron'))o.material=arch;
    else if(!cityMaterials.has(m)){
      cityMaterials.add(m);m.envMapIntensity=.385;
      const name=m.name.slice(3),finish=cityFinish[name];
      if(finish){
        m.color.setHex(finish[0]);
        if(finish[1]!==undefined)m.emissive.setHex(finish[1]);
      }
      if(name==='Sandstone'||name==='Granite')Kit.surface(m,'stone');
      if(m.emissiveIntensity>1.1)m.emissiveIntensity*=.71;
      if(m.name.startsWith('VH_Glass')) {m.color.set(0x152134);m.metalness=.56}
    }
  });
  // The exported city is static. Batch it by finish once, keeping the
  // projected roofs separate from the animated bridge lighting.
  for(const building of city.children)merge(building);
  // The night sky is a curved translucent insert. Its reverse is open to let
  // people inspect the miniature when turning it around.
  const skyMaterial=fx(`
    float d=rounded(p.xy-vec2(0.,2.365),vec2(4.94,2.32),.455);
    if(d>0.)discard;
    vec2 q=(p.xy-vec2(0.,2.29))*vec2(.2,.44);
    float halo=exp(-4.*dot(q,q));
    c=mix(vec3(.025,.049,.084),vec3(.086,.162,.266),halo);
    c+=blue*.049*field(p.xy*.89+vec2(.03*t,0.));
    vec2 star=p.xy*9.4;
    c+=vec3(.715,.756,1.)*step(.926,random2(floor(star)))*(1.-smoothstep(.008,.091,length(fract(star)-.5)))*.59;
    c+=vec3(.74,.68,.55)*.68*smoothstep(-.025,-.012,d);
    alpha=uView;
  `,{transparent:true,depthWrite:false});
  const sky=new T.PlaneGeometry(9.88,4.64,48,1);
  const sp=sky.attributes.position;
  for(let i=0;i<sp.count;i++)sp.setZ(i,sp.getX(i)**2*.016);
  const backing=new T.Mesh(sky,skyMaterial);backing.position.set(0,2.365,-3.069);backing.renderOrder=-12;stage.add(backing);
  const sea=fx(`
    // Coherent patches of ruffled resin, with vertical trails under each
    // bank of coloured lights. The opaque cut edge meets the bronze lip.
    vec2 q=p.xz;
    if(rounded(q,vec2(5.142,3.141),.432)>0.)discard;
    // The city is mirrored through the resin surface before perturbation.
    // Cap high frequency ripple detail as it passes below the pixel size.
    vec2 across=normalize(mix(vec2(.63,.068),vec2(cameraPosition.z,-cameraPosition.x)*.046,.32));
    vec2 along=vec2(-across.y,across.x);
    vec2 water=vec2(dot(across,q),dot(along,q));
    float low=field(q*2.32+vec2(-.33*t,.15*t));
    float chop=field(water*vec2(9.2,25.)+vec2(t*.42,1.24*low-t*.54));
    float flow=field(q*vec2(5.,10.8)+vec2(t*.22,t*.38));
    float detail=1.-smoothstep(.55,2.5,fwidth(water.y)*25.);
    float k=mix(.5,.53*chop+.47*flow,.53+.47*detail);
    float roll=sin(water.y*57.+q.x*8.8+t*2.+7.48*flow);
    float ripple=smoothstep(.45,.94,k+.104*roll*detail);
    vec2 local=mat2(.9848,.17365,-.17365,.9848)*(q-vec2(1.28,1.35));
    float edge=abs(rounded(local,vec2(2.64,1.18),.907));
    vec4 pos=reflecting*vec4(p,1.);
    vec2 uv=pos.xy/pos.w*.5+.5;
    vec2 drift=vec2((flow-.5)*.020+.003*roll,(chop-.5)*.061+.026*(flow-.5)+.005*roll);
    vec3 reflected=texture2D(reflection,uv+drift).rgb;
    reflected+=texture2D(reflection,uv+.39*drift+vec2(0.,.003)).rgb*.59;
    reflected=pow(max(vec3(0.),reflected*.629),vec3(.4545));
    float sheen=.34+.70*ripple+.27*smoothstep(.72,.93,k);
    c=mix(vec3(.024,.064,.129),vec3(.095,.21,.336),k);
    c+=reflected*sheen*vec3(.76,.78,.80);
    c+=vec3(1.,.737,.414)*exp(-edge*3.35)*(.106+.296*ripple);
    c+=ribbon(.46*t+1.4*q.x)*(.024+.079*ripple)*(.79+.38*bridge);
    c+=vec3(.41,.6,.79)*exp(-2.1*abs(q.y+1.16))*(.27+.36*bridge)*ripple;
    c+=vec3(.54,.67,.83)*pow(ripple,4.)*(.056+.171*detail);
    c+=vec3(1.,.69,.34)*exp(-1.98*abs(q.x+3.15))*(.016+.312*ripple);
    c+=vec3(.83,.73,1.)*exp(-3.4*abs(abs(q.x)-4.26))*(.015+.223*ripple);
    c+=ribbon(q.x-t*.59)*exp(-2.7*abs(q.y+.19))*(.037+.175*ripple)*(.71+.37*bridge);
  `);
  const ocean=new T.Mesh(new T.PlaneGeometry(10.31,6.31),sea);
  ocean.rotation.x=-PI/2;ocean.position.y=.009;stage.add(ocean);
  const rose=flat(0xf5c390),nova=flat(0xe4f2ff),cyan=flat(0x6695d2),gold=flat(0xffdb99);
  const steel=mat(0x545d70,.22,.5),milk=mat(0xf4ede6,.3,.25),night=mat(0x182b43,.27,.4);
  const iron=Kit.surface(mat(0x52606a,.34,.62),'brushed');
  const limestone=Kit.surface(mat(0xb6a48f,.66,.07),'stone');
  const lamp=flat(0xffdfa8), smallLamp=flat(0xe6bd84);
  const rail=mat(0xa79b83,.35,.5);
  const harbour=group();
  // The landing wraps the outermost stone step. This is local to the
  // rotated podium, not to the camera, so the rail meets it on the far side.
  const point=group(stage,1.28,0,1.35);point.rotation.y=.1745;
  for(const side of [-1,1]){
    const z=1.093*side;
    box(point,rail,0,.256,z,3.59,.011,.012);
    box(point,rail,0,.233,z,3.59,.008,.01);
    for(let i=0;i<19;i++){
      box(point,steel,-1.59+i*.174,.498,.827*side,.005,.004,.241);
    }
    for(const end of [-1,1]){
      const at=end*1.716;
      const corner=[];
      for(let i=0;i<15;i++){
        const a=i*1.47/14;
        const x=at+end*.821*sin(a),p=side*(.263+.829*cos(a));
        if(i%2===0){
          cylinder(point,iron,x,.237,p,.01,.014,.083,9);
          ball(point,smallLamp,x,.284,p,.016,.021,.016,7);
        }
        corner.push([x,.261,p]);
      }
      tube(point,rail,corner,.0075,25,5);
    }
    for(let i=0;i<8;i++){
      const x=2.337-i*.061;
      box(point,limestone,x,.228+i*.033,0,.018,.004,1.094+i*.056);
      if(i%2===0){
        cylinder(point,iron,x,.255+i*.033,side*.346,.007,.008,.055,7);
      }
    }
    tube(point,rail,[[2.337,.279,side*.346],[2.151,.381,side*.346],[1.906,.512,side*.346]],.009,9,5);
    for(let i=0;i<12;i++){
      const x=(i-5.5)*.329;
      box(point,iron,x,.159,side*1.18,.084,.029,.013);
    }
  }
  // A short timber landing at the base of the wheel, with mooring posts
  // and a run of recessed lamps. Its free end leaves the ferry channel clear.
  const quay=group(stage,-3.448,.185,1.923);quay.rotation.y=-.199;
  box(quay,steel,.026,-.022,0,2.433,.074,.288,.027,2);
  for(let i=0;i<33;i++){
    const x=(i-16)*.072;
    box(quay,rail,x,.017,0,.067,.016,.262);
    if(i%4===0){
      cylinder(quay,iron,x,.007,.117,.026,.033,.171,10);
      cylinder(quay,smallLamp,x,.097,.117,.026,.026,.019,10);
    }
  }
  box(quay,iron,0,.077,.119,2.322,.014,.013);
  // Twin rails and their brackets run beneath the existing truss.
  for(const side of [-1,1]){
    const z=-1.45+side*.333;
    for(let j=0;j<41;j++){
      const x=(j-20)*.163;
      box(harbour,iron,x,1.068,z,.013,.094,.011);
    }
    box(harbour,iron,0,1.106,z,6.62,.016,.014);
    for(const x of [-3.38,3.38]){
      for(let i=0;i<4;i++)box(harbour,rail,x,.86+.169*i,z+side*.207,.317,.007,.014);
      for(const dy of [.46,.50,.54])box(harbour,iron,x,dy,z+side*.219,.314,.017,.046);
    }
  }
  // Paired promenade lights on cast bronze stems.
  for(const [x,z] of [[-4.13,1.01],[-3.67,1.25],[-2.56,1.091],[4.352,1.123],[4.72,1.042],[4.24,.676]]){
    cylinder(harbour,steel,x,.437,z,.014,.026,.479,9);
    cylinder(harbour,iron,x,.238,z,.041,.058,.096,10);
    cylinder(harbour,iron,x,.678,z,.061,.031,.039,9);
    ball(harbour,lamp,x,.723,z,.052,.062,.052,10);
    cylinder(harbour,iron,x,.781,z,.01,.071,.045,10);
  }
  merge(harbour);merge(point);merge(quay);


  const cabins=[];
  const wheel=group(stage,-3.148,1.157,1.289);
  function ring(s){
    const o=new T.Mesh(new T.TorusGeometry(.717,.018,6,72),s===1?rose:cyan);o.position.z=.083*s;wheel.add(o);
    for(const d of [-1,1])tube(stage,steel,[[-3.148+.378*d,.19,1.289+.167*s],[-3.148,1.157,1.289+.128*s]],.033,2,7);
  }
  ring(1);ring(-1);
  for(let i=0;i<24;i++){
    const a=i*TAU/24,x=cos(a)*.715,y=sin(a)*.715;
    tube(wheel,steel,[[0,0,0],[x,y,0]],.009,1,4);
    tube(wheel,i%2?cyan:rose,[[x*.13,y*.13,.03],[x,y,.07]],.005,1,4);
    cabins.push(new T.Vector3(x,y,0));
  }
  ball(wheel,nova,0,0,.017,.105,.105,.15);merge(wheel);
  // The 24 cabins pivot on the rim. Each layer shares a single draw call.
  function cabinLayer(material,w,h,d,r,offset,segments=1){
    const mesh=new T.InstancedMesh(new T.RoundedBoxGeometry(w,h,d,segments,r),material,cabins.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;
    wheel.add(mesh);
    return {mesh,offset};
  }
  const cars=[
    cabinLayer(night,.117,.092,.211,.021,-.025,2),
    cabinLayer(flat(0xffffff),.094,.051,.218,.012,-.008),
    cabinLayer(steel,.124,.022,.224,.011,.032)
  ];
  cabins.forEach((_,i)=>cars[1].mesh.setColorAt(i,i%3===0?cyan.color:rose.color));
  const hinge=new T.Matrix4();
  function turnWheel(angle){
    wheel.rotation.z=angle;
    hinge.makeRotationZ(-angle);
    for(const {mesh,offset} of cars){
      const dx=offset*sin(angle),dy=offset*cos(angle);
      cabins.forEach(({x,y},i)=>mesh.setMatrixAt(i,hinge.setPosition(x+dx,y+dy,0)));
      mesh.instanceMatrix.needsUpdate=true;
    }
  }
  const ferries=[],wakes=[];
  for(let i=0;i<2;i++){
    const ferry=group(),g=i===0?.9:.72;
    ferry.scale.setScalar(g);
    box(ferry,night,0,.071,0,1.09,.157,.369,.074,2);
    box(ferry,gold,0,.151,0,1.048,.021,.368,.009,1);
    box(ferry,milk,-.028,.235,0,.71,.156,.309,.03,2);
    for(let j=0;j<6;j++)for(const s of [-1,1])box(ferry,j%3===0?gold:night,-.301+j*.108,.237,s*.156,.082,.098,.012);
    box(ferry,steel,-.035,.315,0,.77,.05,.351,.02,1);
    box(ferry,nova,-.08,.358,0,.343,.045,.175,.02,1);
    cylinder(ferry,steel,.076,.436,0,.008,.012,.17,6);ball(ferry,rose,.076,.529,0,.022);
    // An open passenger deck, wheelhouse and working navigation lights.
    for(const s of [-1,1]){
      box(ferry,iron,0,.205,s*.159,1.008,.011,.012);
      for(let j=0;j<9;j++)box(ferry,iron,(j-4)*.119,.178,s*.159,.009,.055,.01);
      box(ferry,milk,-.031,.268,s*.161,.708,.011,.013);
      box(ferry,night,-.088,.361,s*.092,.267,.051,.013);
      for(const x of [-.171,-.063,.039])
        box(ferry,lamp,x,.364,s*.102,.066,.031,.009);
      box(ferry,rail,0,.405,s*.036,.218,.015,.012);
      cylinder(ferry,night,s*.432,.191,.088,.021,.023,.05,9);
      ball(ferry,smallLamp,s*.432,.221,.088,.021,.018,.021,9);
    }
    box(ferry,iron,-.058,.401,0,.423,.018,.221,.008);
    box(ferry,milk,.099,.451,0,.053,.014,.217);
    for(let j=0;j<3;j++)box(ferry,iron,-.33+j*.057,.355,0,.032,.034,.119);
    const wake=K.texture(384,152,(ctx,w,h)=>{
      for(let j=0;j<74;j++){
        const x=rand(),s=j%2===0?-1:1;
        ctx.strokeStyle='rgba(217,230,223,'+(.42*(1.-x))+')';ctx.lineWidth=rand()*1.8+.55;
        const px=8+x*350,pz=h*.5+s*(7+47*x+14*rand());
        ctx.beginPath();ctx.moveTo(px,pz);ctx.lineTo(px+4+17*rand(),pz+3*rand()*s);ctx.stroke();
      }
    });
    const foam=K.print(ferry,wake,.885,.018,0,.906,.69);foam.rotation.x=-PI/2;

    wakes.push(foam);
    merge(ferry);
    K.shadow(ferry,.05,.026,0,1.54,.62,.83);
    ferries.push(ferry);
  }
  // One instanced point cloud, with an additive halo local to each light.
  const count=6*74,positions=new Float32Array(count*3),cols=new Float32Array(count*3);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  const temp=new T.Color();
  for(let i=0;i<count;i++){
    temp.setHSL(.651+.074*cos(i*.045)+.008*(i%6),.792,.578);
    temp.toArray(cols,i*3);
  }
  geo.setAttribute('color',new T.BufferAttribute(cols,3));
  const pointSize={value:13};
  const lightMaterial=new T.ShaderMaterial({
    transparent:true,depthWrite:false,vertexColors:true,uniforms:{size:pointSize,uView:uniforms.uView},
    vertexShader:`uniform float size;varying vec3 col;void main(){col=color;gl_PointSize=size;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float uView;varying vec3 col;void main(){
      float r=length(gl_PointCoord-.5);float c=1.-smoothstep(.067,.167,r);
      gl_FragColor=vec4(mix(col,vec3(1.),c*.25),uView*min(1.,c+.83*exp(-8.7*r))*(1.-smoothstep(.40,.5,r)));
      #include <colorspace_fragment>
    }`
  });
  const formation=new T.Points(geo,lightMaterial);formation.frustumCulled=false;formation.renderOrder=3;stage.add(formation);
  formation.onBeforeRender=r=>pointSize.value=max(4.2,r.domElement.width*.011);
  const colours=['#6796eb','#739cd4','#a385d2','#84c1e1'];
  const halo=K.texture(128,128,p=>{
    const grad=p.createRadialGradient(64,64,0,64,64,64);
    grad.addColorStop(0,'#fff');grad.addColorStop(.127,'rgba(255,255,255,.55)');grad.addColorStop(.48,'rgba(255,255,255,.13)');grad.addColorStop(1,'rgba(255,255,255,0)');
    p.fillStyle=grad;p.fillRect(0,0,128,128);
  });
  const glows=[];
  function flare(x,y,z,size,color,opacity=.85){
    const material=new T.SpriteMaterial({map:halo,color,opacity,depthWrite:false,blending:T.AdditiveBlending,transparent:true});
    const lamp=new T.Sprite(material);lamp.position.set(x,y,z);lamp.scale.setScalar(size);stage.add(lamp);
    glows.push({material,opacity});return lamp;
  }
  const pools=[];
  for(let i=0;i<9;i++){
    const x=(i-4)*.696;
    pools.push(flare(x,2.464-1.855*(x/3.31)**2,-1.114,.67,colours[i%4],.51));
  }
  flare(-3.146,1.155,1.398,1.51,'#ffc783',.67);
  flare(-4.36,2.994,.017,1.05,'#ffcb84',.7);
  for(const x of [-3.371,3.371])flare(x,1.711,-.95,.76,'#ffcb84',.45);
  const actions=[['harbour','Harbour'],['sails','Sails'],['bridge','Bridge'],['drones','Drones']];
  let a=0,b=0,d=0;
  function update({time=0,dt=.016,action='home',x=0,y=0,near=false,progress=0,still=false}={}){
    const player=window.Studio?.state.show;
    if(player)time=player.position;
    const ease=still||player?.seeking?1:1-exp(-dt*4.85);
    a+=(+(action==='sails')-a)*ease;b+=(+(action==='bridge')-b)*ease;d+=(+(action==='drones')-d)*ease;
    uniforms.t.value=time;uniforms.sails.value=a;uniforms.bridge.value=b;uniforms.drones.value=d;
    const t=time;
    turnWheel(t*.135);
    ferries[0].position.set(-1.948+.13*sin(.65*t),.017+.009*cos(3.2*t),2.542+.089*sin(.9*t));ferries[0].rotation.y=.36+.165*sin(.87*t);
    ferries[1].position.set(1.25*cos(.38*t),.01+.012*sin(t*2.4),-.569+.032*sin(t*.64));ferries[1].rotation.y=.068*cos(.77*t);
    for(let i=0;i<2;i++){
      const vx=i===0?.13*.65*cos(t*.65):-1.25*.38*sin(t*.38);
      const s=vx<0?1:-1;
      wakes[i].position.x=.84*s;wakes[i].scale.x=s;
      wakes[i].material.opacity=Math.min(1,Math.abs(vx)*3.09);
    }
    for(let i=0;i<count;i++){
      const u=Math.floor(i/6)/73,j=i%6,v=(j-2.5)/2.5,angle=u*TAU;
      const w=angle*1.55+t*.74+v*.412;
      const shape=cos(5*angle+t*.51)*.396+.98+v*.25;
      const tx=cos(angle)*shape*1.23+.22*sin(t),ty=3.50+.521*sin(angle)*shape;
      const px=(u-.5)*6.953, py=3.49+.348*sin(w)+v*.208;
      positions[i*3]=px+(tx-px)*d;
      positions[i*3+1]=py+(ty-py)*d;
      positions[i*3+2]=-2.442+.168*cos(w)+d*(.716+.24*sin(angle*3));
    }
    geo.attributes.position.needsUpdate=true;
    view({x,progress,yaw:-.189-.32*a+.273*b+.128*d,elevation:.355+.073*a-.093*b-.128*d+.024*y,span:13.6+1.16*a-.53*b-.71*d,target:1.93+.055*a+.022*d});
  }
  // A small planar reflection pass for the harbour only. Draw the real
  // buildings and vessels, omitting the plinth, water and light sprites.
  const mirror=new T.OrthographicCamera();
  const target=new T.WebGLRenderTarget(384,248,{depthBuffer:true,stencilBuffer:false});
  const direction=new T.Vector3(),projection=new T.Matrix4();
  uniforms.reflection={value:target.texture};uniforms.reflecting={value:projection};
  mirror.layers.set(1);
  for(const source of [city,point,quay,wheel,...ferries,...Object.values(lights)])
    source.traverse(o=>{if(o.isLight||o.isMesh&&!o.material.transparent)o.layers.enable(1)});
  // Compress the reflected height towards the casting plane, keeping a
  // little of the arch in the narrow strip of water below the bridge.
  const compress=new T.Matrix4().makeScale(1,.413,1);
  compress.setPosition(0,.587*ocean.position.y,0);
  let reflectedAt=-Infinity;
  const lastView=new T.Matrix4(),lastLens=new T.Matrix4();
  function reflect(renderer,c){
    const changed=!lastView.equals(c.matrixWorld)||!lastLens.equals(c.projectionMatrix);
    if(!changed&&Math.abs(uniforms.t.value-reflectedAt)<.092)return;
    lastView.copy(c.matrixWorld);lastLens.copy(c.projectionMatrix);
    reflectedAt=uniforms.t.value;
    const prev=renderer.getRenderTarget(),shadows=renderer.shadowMap;
    const {autoUpdate,needsUpdate}=shadows;
    mirror.projectionMatrix.copy(c.projectionMatrix);
    mirror.position.copy(c.position);
    mirror.position.y=2*ocean.position.y-c.position.y;
    c.getWorldDirection(direction);direction.y*=-1;
    mirror.lookAt(direction.add(mirror.position));mirror.updateMatrixWorld();
    mirror.projectionMatrix.multiply(mirror.matrixWorldInverse).multiply(compress).multiply(mirror.matrixWorld);
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    try{
      shadows.autoUpdate=shadows.needsUpdate=false;
      renderer.setRenderTarget(target);
      renderer.render(scene,mirror);
    }finally{
      renderer.setRenderTarget(prev);
      shadows.autoUpdate=autoUpdate;shadows.needsUpdate=needsUpdate;
    }
  }
  // Apply the same reveal to the backing, drones and lens bloom *after*
  // orbiting the camera. Nothing should glow against bare paper at the back.
  scene.onBeforeRender=(r,s,c)=>{
    if(c===mirror)return;
    reflect(r,c);
    const visible=uniforms.uView.value=T.MathUtils.smoothstep(c.position.z,6,12);
    for(const glow of glows)glow.material.opacity=glow.opacity*visible;
    pools.forEach((p,i)=>{p.material.opacity=(.238+.113*sin(uniforms.t.value*2.16+i)+b*.33)*visible});
  };
  update({still:true});
  return {scene,camera,update,actions,dispose:()=>target.dispose(),
    animated:()=>window.Studio?.state.show?.playing??true};
};
