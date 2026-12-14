/* Vivid Sydney. Original Blender model of the two halls, Bennelong,
   the foreshore, tower and double steel arch. WebGL adds projected light,
   a turning wheel, ferries, drone choreography and reflected geometry. */
window.MiniProjects.vivid=async function(T,Kit,opening){
  'use strict';
  const {scene:city}=await Kit.loadModel(T,'Vivid');
  const K=Kit.studio(T,{id:'vivid',top:0x192839,span:13.33,target:1.915,yaw:-.176,elevation:.472});
  const {scene,camera,stage,view,box,flat,mat,group,cylinder,ball,tube,merge,lights}=K;
  const {sin,cos,PI,exp,max,min}=Math,TAU=PI*2;
  stage.add(city);lights.key.color.set(0xbac9df);lights.fill.color.set(0xb2c1d5);lights.rim.color.set(0xffc793);
  lights.hemi.intensity=.226;lights.key.intensity=1.02;lights.rim.intensity=1.114;
  let seed=2030;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const uniforms={t:{value:0},sails:{value:0},bridge:{value:0},drones:{value:0},tower:{value:0},uView:{value:1}};
  const fns=`
    uniform float t,sails,bridge,drones,tower,uView;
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
  // Only the roof projection needs normals and per-shell coordinates.
  function fx(source,{tiled=false,...extra}={}) {
    const varyings='varying vec3 p;'+(tiled?'varying vec3 n;varying vec2 tileUV;':'');
    return new T.ShaderMaterial({
      side:T.DoubleSide,uniforms,
      vertexShader:`${varyings}
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        ${tiled?'tileUV=uv;n=normalize(mat3(modelMatrix)*normal);':''}
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:`${varyings} ${fns}
        void main(){vec3 c=vec3(0.);float alpha=1.;
        ${source}
        gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(2.2)),alpha);
        #include <colorspace_fragment>
        }`,...extra
    });
  }
  const tile=fx(`
    // Small-circle pairs meet along a crisp ridge. One coordinate follows
    // a rib out of its springing, the other spans the fan of adjacent ribs.
    vec2 uv=clamp(tileUV,0.,1.);
    float radial=uv.x;
    float ribs=uv.y*12.;
    float dR=fwidth(ribs);
    float seam=(1.-smoothstep(.008,.024+dR*.43,abs(fract(ribs+.5)-.5)))*
      (1.-smoothstep(.11,.87,dR))*smoothstep(.04,.36,radial);
    vec2 courses=vec2(37.*radial+.33*abs(fract(ribs)-.5),ribs*3.);
    vec2 aa=fwidth(courses);
    vec2 joints=1.-smoothstep(vec2(.012),vec2(.038)+.44*aa,abs(fract(courses+.5)-.5));
    float mortar=max(joints.x,joints.y)*(1.-smoothstep(.32,.92,max(aa.x,aa.y)));
    float grain=(random2(floor(courses))-.5)*(1.-smoothstep(.55,1.44,aa.x));
    vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;
    vec3 eye=normalize(cameraPosition-p);
    vec3 light=normalize(vec3(-.87,.88,.31));
    float spec=pow(max(dot(N,normalize(light+eye)),.0),37.);
    float rim=pow(1.-max(dot(N,eye),.0),3.);
    float key=clamp(dot(N,light),0.,1.);
    float shape=clamp(.34+.33*N.y+.28*key+.09*N.z,.19,1.);
    vec3 nacre=mix(vec3(.543,.571,.664),vec3(1.,.977,.913),shape);
    nacre*=.878+.196*key+.057*N.y;
    // One continuous tide projected in harbour coordinates. The tile pattern
    // stays on the shells while the light washes across the two buildings.
    vec2 xy=vec2((p.x+.25*p.z)*.79,p.y+.078*p.z);
    float a=.81*xy.x+.61*sin(1.9*xy.y+.52*t);
    float flow=xy.y+.365*sin(2.57*a+.71*t)+.084*cos(xy.x*4.13-.34*t);
    float q=sin(6.61*flow+xy.x*1.3-t*1.08);
    float fringe=.5+.5*cos(22.8*flow+2.91*xy.x-3.9*t+1.2*q);
    float band=.5+.5*cos(5.01*flow-1.075*t-xy.x+q*.58);
    vec3 work=mix(vec3(.17,.286,.63),vec3(.526,.814,.924),band);
    work=mix(work,vec3(.683,.556,.846),.53+.43*sin(2.5*xy.x-xy.y+.66*t));
    vec3 stroke=mix(vec3(.81,.923,1.),vec3(1.,.819,.716),.43+.3*sin(t*.53+xy.x));
    work=mix(work,stroke,.72*pow(fringe,5.)*(.43+.57*band)+.21*pow(band,5.));
    float amount=.259+.621*sails+.105*band;
    c=mix(nacre,work*(.758+.356*shape),amount);
    c+=.063*stroke*pow(fringe,6.)*(.39+band);
    c+=vec3(.172,.178,.207)*spec+vec3(.07,.064,.054)*rim;
    c*=1.-.063*mortar-.114*seam+.037*grain;
    c*=.761+.239*smoothstep(.0,.37,radial);
    c*=.892+.108*smoothstep(.0,.11,uv.y);
  `,{tiled:true});
  const arch=fx(`
    float pulse=.5+.5*cos(1.4*p.x+1.37*p.y-1.22*t);
    float sweep=pow(.5+.5*cos(2.6*p.x+3.7*p.y-2.17*t),5.);
    c=mix(vec3(.344,.635,.932),vec3(.741,.64,.929),pulse);
    c=mix(c,vec3(.813,.962,1.),.33+.56*sweep);
    c*=.92+.31*bridge+.37*sweep;
  `);
  const lattice=fx(`
    float chase=.5+.5*sin(3.5*p.x-1.77*t);
    c=mix(vec3(.34,.484,.761),vec3(.716,.555,.885),chase);
    c+=vec3(.224,.279,.274)*pow(chase,5.)*(.66+1.6*bridge);
  `);
  const dining=fx(`
    vec2 xy=p.xz-vec2(3.753,-1.079);
    float az=atan(xy.y,xy.x)*13.369;
    float h=(p.y-3.117)*10.906;
    float office=random2(vec2(floor(az),floor(h)));
    float accent=.5+.5*cos(az*.1496+1.31*t);
    c=mix(vec3(.082,.106,.156),vec3(.878,.681,.406),.043+.716*step(.725,office));
    c+=vec3(.084,.099,.144)*accent+vec3(.76,.563,.242)*pow(accent,6.)*(.24+.74*tower);
  `);
  // The web mesh already groups the architecture by finish. Keep the shared
  // indices and normalized buffers intact, including the UVs of every leaf.
  city.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material;
    const name=m.name.slice(3);
    if(name==='Sails'){o.material=tile;o.castShadow=true}
    else if(name==='ArchLED')o.material=arch;
    else if(name==='ArchWeb')o.material=lattice;
    else if(name==='TurretGlass')o.material=dining;
    else{
      m.envMapIntensity=.381;
      // Slender rigging and points of light do not need shadow maps.
      if(name==='Zinc'||name==='Cables')o.userData.shadow=false;
      if(['Granite','Sandstone','PaleStone','Masonry','Paving','Treads'].includes(name))Kit.surface(m,'stone');
      if(['Window','Warm','Cold','Orchid','Frost','Lamp','Amber','Flame'].includes(name)){
        m.emissiveIntensity*=.76;
        o.userData.shadow=false;
      }
      if(['Brass','Anodized','Cables','Porcelain','Ceramic','Glazing'].includes(name))m.envMapIntensity=.647;
    }
  });
  // The night sky is a curved translucent insert. Its reverse is open to let
  // people inspect the miniature when turning it around.
  const skyMaterial=fx(`
    float d=rounded(p.xy-vec2(0.,2.335),vec2(4.94,2.35),.455);
    if(d>0.)discard;
    vec2 q=(p.xy-vec2(-.39,1.74))*vec2(.193,.357);
    float glow=exp(-1.06*dot(q,q));
    float haze=field(vec2(p.x*.69,p.y*1.63)+vec2(.021*t,0.));
    c=mix(vec3(.022,.044,.089),vec3(.107,.218,.369),glow);
    c+=mix(vec3(.176,.13,.207),vec3(.168,.325,.531),haze)*exp(-1.475*abs(p.y-.89))*.74;
    // Very distant lights on the waterline, in the gap below the bridge.
    float hill=.275+.17*field(vec2(p.x*.637,0.))+.123*field(vec2(p.x*1.87,0.));
    float cell=floor(p.x*15.);
    float level=hill+.186*random2(vec2(cell,11.));
    float land=1.-smoothstep(level-.021,level+.021,p.y);
    c=mix(c,vec3(.072,.115,.178)+.018*random2(vec2(cell,2.)),.79*land);
    vec2 town=p.xy*vec2(33.,43.);
    float windowLight=step(.821,random2(floor(town)));
    c+=vec3(.814,.636,.457)*land*windowLight*(1.-smoothstep(.02,.39,length(fract(town)-.5)))*.644;
    // Subtle searchlights, confined to the curved dark insert.
    for(int i=0;i<2;i++){
      float j=float(i);
      float foot=mix(-3.945,2.817,j),dy=max(.001,p.y-.705);
      float a=(p.x-foot)/dy*(1.-j*2.);
      float fan=.297+.196*sin(t*.34+j)+.44*j;
      float beams=exp(-116.*abs(a-fan))+exp(-92.*abs(a-fan-.155))+.46*exp(-52.*abs(a-fan-.32));
      c+=vec3(.262,.469,.813)*beams*smoothstep(.3,1.87,dy)*(1.-smoothstep(1.63,3.896,dy))*(.34+.42*bridge);
    }
    vec2 star=p.xy*8.5;
    float twinkle=.66+.34*sin(t*.98+13.*random2(floor(star)));
    c+=vec3(.728,.799,.985)*step(.924,random2(floor(star)))*
      (1.-smoothstep(.013,.107,length(fract(star)-.5)))*twinkle*smoothstep(.9,2.65,p.y);
    c+=vec3(.69,.609,.454)*.68*smoothstep(-.025,-.012,d)*smoothstep(.05,.61,p.y);
    alpha=uView;
  `,{transparent:true,depthWrite:false});
  const sky=new T.PlaneGeometry(9.88,4.7,48,1);
  const sp=sky.attributes.position;
  for(let i=0;i<sp.count;i++)sp.setZ(i,sp.getX(i)**2*.016);
  const backing=new T.Mesh(sky,skyMaterial);backing.position.set(0,2.335,-3.069);backing.renderOrder=-12;stage.add(backing);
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
    float edge=abs(length((q-vec2(-1.46,1.162))*vec2(1.,.677))-.99);
    edge=min(edge,length(q-vec2(clamp(q.x,-1.49,3.91),2.63)));
    vec4 pos=reflecting*vec4(p,1.);
    vec2 uv=pos.xy/pos.w*.5+.5;
    vec2 drift=vec2((flow-.5)*.020+.003*roll,(chop-.5)*.061+.026*(flow-.5)+.005*roll);
    vec3 reflected=texture2D(reflection,uv+drift).rgb;
    reflected+=texture2D(reflection,uv+.39*drift+vec2(0.,.003)).rgb*.59;
    reflected=pow(max(vec3(0.),reflected*.629),vec3(.4545));
    float sheen=.34+.70*ripple+.27*smoothstep(.72,.93,k);
    c=mix(vec3(.024,.064,.129),vec3(.095,.21,.336),k);
    c+=reflected*sheen*vec3(.76,.78,.80);
    c+=vec3(1.,.737,.414)*exp(-edge*4.15)*(.069+.201*ripple);
    c+=ribbon(.46*t+1.4*q.x)*(.024+.079*ripple)*(.79+.38*bridge);
    c+=vec3(.41,.6,.79)*exp(-2.1*abs(q.y+1.645))*(.27+.36*bridge)*ripple;
    c+=vec3(.54,.67,.83)*pow(ripple,4.)*(.056+.171*detail);
    c+=vec3(1.,.69,.34)*exp(-1.98*abs(q.x+4.021))*(.016+.312*ripple);
    c+=vec3(.83,.73,1.)*exp(-3.4*abs(abs(q.x)-3.16))*(.015+.223*ripple);
    c+=ribbon(q.x-t*.59)*exp(-2.7*abs(q.y+.19))*(.037+.175*ripple)*(.71+.37*bridge);
  `);
  const ocean=new T.Mesh(new T.PlaneGeometry(10.31,6.31),sea);
  ocean.rotation.x=-PI/2;ocean.position.y=.009;stage.add(ocean);
  const rose=flat(0xf5c390),nova=flat(0xe4f2ff),cyan=flat(0x6695d2),gold=flat(0xffdb99);
  const steel=mat(0x657186,.3,.53),milk=mat(0xf1e6d1,.4,.16),night=mat(0x132636,.23,.42);
  const iron=Kit.surface(mat(0x52606a,.34,.62),'brushed');
  const lamp=flat(0xffdfa8),smallLamp=flat(0xe6bd84);
  const rail=mat(0xa79b83,.35,.5);
  const jade=mat(0x1f6f5a,.348,.31,{emissive:0x092d21}),yellow=mat(0xf1bd50,.39,.21,{emissive:0x81531a});
  const cabins=[];
  const wheel=group(stage,-4.021,1.049,.755);
  const ring=(r,depth,m,w=.011)=>{
    const o=new T.Mesh(new T.TorusGeometry(r,w,5,72),m);
    o.position.z=depth;wheel.add(o);
  };
  for(const s of [-1,1]){
    ring(.716,.083*s,s===1?rose:cyan);
    ring(.642,.081*s,s===1?gold:steel,.007);
    ring(.174,.05*s,s===1?cyan:steel,.009);
  }
  for(let i=0;i<24;i++){
    const a=i*TAU/24,x=cos(a)*.716,y=sin(a)*.716;
    tube(wheel,steel,[[0,0,0],[x,y,0]],.011,1,4);
    tube(wheel,i%3?rose:cyan,[[x*.13,y*.13,.03],[x*.92,y*.92,.07]],.0055,1,4);
    for(const s of [-1,1]){
      const b=a+s*PI/24;
      tube(wheel,rail,[[x,y,.08],[cos(b)*.642,sin(b)*.642,.08]],.004,1,3);
    }
    cabins.push(new T.Vector3(x,y,0));
  }
  ball(wheel,rose,0,0,0,.102,.102,.131,12);
  ball(wheel,nova,0,0,.073,.057,.057,.096,12);
  merge(wheel);
  // The 24 cabins pivot on the rim. Each layer shares a single draw call.
  function cabinLayer(material,w,h,d,r,offset,segments=1){
    const mesh=new T.InstancedMesh(new T.RoundedBoxGeometry(w,h,d,segments,r),material,cabins.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;
    wheel.add(mesh);
    return {mesh,offset};
  }
  const cars=[
    cabinLayer(night,.112,.092,.158,.018,-.025,1),
    cabinLayer(flat(0xffffff),.093,.047,.164,.012,-.008),
    cabinLayer(steel,.119,.022,.18,.011,.032)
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
    // A Sydney double-ended ferry changes direction at the wharves.
    const ferry=group(),g=i===0?.84:.655;
    ferry.scale.setScalar(g);
    const hull=new T.Shape();
    hull.moveTo(-.59,0);
    hull.bezierCurveTo(-.558,.151,-.343,.179,-.196,.179);
    hull.lineTo(.196,.179);
    hull.bezierCurveTo(.343,.179,.558,.151,.59,0);
    hull.bezierCurveTo(.558,-.151,.343,-.179,.196,-.179);
    hull.lineTo(-.196,-.179);
    hull.bezierCurveTo(-.343,-.179,-.558,-.151,-.59,0);
    for(const [m,y,h,s] of [[jade,0,.105,1],[night,.103,.03,1.012],[yellow,.135,.024,.982]]){
      const geo=new T.ExtrudeGeometry(hull,{depth:h,steps:1,bevelEnabled:false,curveSegments:7});
      const shell=new T.Mesh(geo,m);
      shell.rotation.x=-PI/2;shell.position.y=y;shell.scale.set(s,s,1);ferry.add(shell);
    }
    for(const [j,w] of [[0,.829],[1,.683]]){
      const y=.205+j*.128,d=.294-j*.054;
      box(ferry,j===1?yellow:milk,0,y,0,w,.117,d,.009,1);
      for(let l=0;l<9-j*2;l++)for(const s of [-1,1]){
        const x=(l-4+j)*.088;
        box(ferry,l%4===j?lamp:night,x,y+.009,s*(d*.5),.069,.073,.008);
      }
      box(ferry,yellow,0,y+.068,0,w+.082,.036,d+.054,.012,1);
      box(ferry,jade,0,y+.091,0,w+.087,.015,d+.058,.005,1);
    }
    for(const s of [-1,1]){
      for(const end of [-1,1]){
        box(ferry,night,.415*end,.205,s*.074,.009,.077,.117);
        box(ferry,night,.343*end,.34,s*.054,.009,.063,.087);
        ball(ferry,s*end<0?lamp:rose,.417*end,.282,s*.144,.018,.017,.016,6);
        for(let l=0;l<3;l++){
          box(ferry,rail,s*(.406+.055*l),.193,end*(.142-.021*l),.009,.082,.009);
        }
        tube(ferry,milk,[[s*.399,.236,end*.146],[s*.507,.236,end*.104],[s*.558,.236,0]],.006,5,4);
      }
      box(ferry,milk,0,.199,s*.162,.781,.01,.009);
      for(let l=0;l<9;l++)box(ferry,steel,(l-4)*.097,.18,s*.164,.006,.061,.008);
      box(ferry,night,.173*s,.436,.012,.085,.037,.086,.009,1);
      box(ferry,milk,.177*s,.462,.012,.075,.018,.075);
    }
    cylinder(ferry,yellow,0,.484,0,.049,.059,.135,10);
    cylinder(ferry,jade,0,.557,0,.049,.05,.045,10);
    cylinder(ferry,steel,.082,.51,0,.009,.013,.203,6);
    ball(ferry,lamp,.082,.613,0,.019,.019,.019,6);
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
  // One point cloud, with a soft halo local to each light.
  const count=6*74,positions=new Float32Array(count*3),cols=new Float32Array(count*3);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  const temp=new T.Color();
  for(let i=0;i<count;i++){
    temp.setHSL(.61+.075*cos(i*.045)+.012*(i%6),.73,.661);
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
  formation.onBeforeRender=r=>pointSize.value=max(4.1,r.domElement.width*.012);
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
  for(let i=0;i<8;i++){
    const q=(i-3.5)/4;
    pools.push(flare(-.685+3.367*q,2.320-1.56*q*q,-1.625,.603,colours[i%4],.39));
  }
  flare(-4.021,1.049,.914,1.03,'#ffc783',.48);
  const crown=flare(3.753,3.293,-.782,1.18,'#efae5c',.31);
  const beacon=flare(3.753,4.243,-1.071,.216,'#ff7854',.44);
  for(const x of [-4.197,2.827])flare(x,1.441,-1.199,.783,'#ffcb84',.36);
  const actions=[['harbour','Harbour'],['sails','Sails'],['bridge','Bridge'],['tower','Tower'],['drones','Drones']];
  const orbitCenter=new T.Vector3();
  let a=0,b=0,d=0,h=0;
  function update({time=0,dt=.016,action='home',x=0,y=0,near=false,progress=0,still=false}={}){
    const player=!opening&&window.Studio?.state.show;
    if(player)time=player.position;
    const ease=still||player?.seeking?1:1-exp(-dt*4.42);
    // Stop moving the camera once a transition has settled. That also
    // lets the water reuse its previous reflection between updates.
    function step(value,id){
      const target=Number(action===id);
      return Math.abs(target-value)<.0008?target:value+(target-value)*ease;
    }
    a=step(a,'sails');b=step(b,'bridge');d=step(d,'drones');h=step(h,'tower');
    uniforms.t.value=time;uniforms.sails.value=a;uniforms.bridge.value=b;
    uniforms.drones.value=d;uniforms.tower.value=h;
    const t=time;
    turnWheel(t*.107);
    ferries[0].position.set(-3.56+.613*sin(.273*t),.012+.005*cos(3.2*t),2.381+.036*sin(.83*t));
    ferries[0].rotation.y=-.057+.038*sin(.87*t);
    ferries[1].position.set(-.634+2.091*cos(.209*t+2.271),.009+.007*sin(t*2.4),-.902+.023*sin(t*.64));
    ferries[1].rotation.y=.036*cos(.77*t);
    for(let i=0;i<2;i++){
      const vx=i===0?.613*.273*cos(t*.273):-2.091*.209*sin(t*.209+2.271);
      const s=vx<0?1:-1;
      // Shorten the wake before reaching the edge of the model.
      const length=!i&&s<0?min(1,(4.62+ferries[i].position.x)/.79):1;
      wakes[i].position.x=(.55+.453*length)*s;
      wakes[i].scale.x=length*s;
      wakes[i].material.opacity=Math.min(.935,Math.abs(vx)*3.62);
    }
    for(let i=0;i<count;i++){
      const u=Math.floor(i/6)/73,j=i%6,v=(j-2.5)/2.5,angle=u*TAU;
      const w=angle*1.48+t*.639+v*.429;
      const shape=cos(5*angle+t*.51)*.402+.98+v*.25;
      const tx=-.49+cos(angle)*shape*1.201+.138*sin(t),ty=3.55+.533*sin(angle)*shape;
      const px=(u-.5)*(6.43-1.022*h)-.651-.82*h,py=3.47+.324*sin(w)+v*.224;
      positions[i*3]=px+(tx-px)*d;
      positions[i*3+1]=py+(ty-py)*d;
      positions[i*3+2]=-2.477+.146*cos(w)+d*(.685+.23*sin(angle*3));
    }
    geo.attributes.position.needsUpdate=true;
    // Show the complete harbour above the transport controls. Landmark
    // close-ups in the inspector still orbit the individual buildings.
    const wide=player&&document.body?.classList.contains('has-story')&&!window.Viewer?.open;
    if(wide)orbitCenter.set(.19*a-.15*b+.45*h,0,.125*a-.295*b-.16*h);
    else orbitCenter.set(.639*a-.637*b+2.659*h,0,1.259*a-1.899*b-1.11*h);
    view({x,progress,yaw:-.158+.001*a+.14*b+.871*h+.08*d,elevation:.488-.30*a-.037*b-.367*h-.259*d+.02*y,
      span:wide?13.85-1.27*a-.57*b+.52*h-.24*d:13.85-7.27*a-4.045*b-6.83*h-1.298*d,
      target:wide?2.012-.28*a-.19*b+.055*h-.03*d:2.012-.924*a-.689*b+.19*h-.13*d});
    camera.position.add(orbitCenter);
  }
  // A small planar reflection pass for the harbour only. Draw the real
  // buildings and vessels, omitting the plinth, water and light sprites.
  const mirror=new T.OrthographicCamera();
  const target=new T.WebGLRenderTarget(opening?696:384,opening?410:248,{depthBuffer:true,stencilBuffer:false});
  const direction=new T.Vector3(),projection=new T.Matrix4();
  uniforms.reflection={value:target.texture};uniforms.reflecting={value:projection};
  mirror.layers.set(1);
  for(const source of [city,wheel,...ferries,...Object.values(lights)]){
    source.traverse(o=>{
      if(o.isLight||o.isMesh&&!o.material.transparent&&o.name!=='Cables'&&o.name!=='Zinc')o.layers.enable(1);
    });
  }
  // Compress the reflected height towards the casting plane, keeping a
  // little of the arch in the narrow strip of water below the bridge.
  const compress=new T.Matrix4().makeScale(1,opening?.76:.413,1);
  compress.setPosition(0,(opening?.24:.587)*ocean.position.y,0);
  let reflectedAt=-Infinity;
  const lastView=new T.Matrix4(),lastLens=new T.Matrix4();
  function reflect(renderer,c){
    // Ignore sub-pixel camera drift while the cursor eases to rest.
    if(Math.abs(uniforms.t.value-reflectedAt)<.092&&lastLens.equals(c.projectionMatrix)){
      const prev=lastView.elements,now=c.matrixWorld.elements;
      if(Math.abs(prev[12]-now[12])+Math.abs(prev[13]-now[13])+Math.abs(prev[14]-now[14])<.003)return;
    }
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
    crown.material.opacity=(.27+.26*h)*visible;
    beacon.material.opacity=(.19+.79*Math.pow(.5+.5*sin(uniforms.t.value*4.45),9))*visible;
    pools.forEach((p,i)=>{p.material.opacity=(.238+.113*sin(uniforms.t.value*2.16+i)+b*.33)*visible});
  };
  // The full-bleed version uses an open sky and continuing water rather
  // than the cut edges of the miniature. Keep its show clock independent.
  if(opening){
    backing.scale.set(2.72,2.88,.25);
    backing.position.y=6.74;backing.position.z=-3.4;
    ocean.scale.set(3,1.86,1);ocean.position.z=2.9;
    formation.visible=false;
    scene.getObjectByName('Edition base').visible=false;
    sea.fragmentShader=sea.fragmentShader
      .replace('if(rounded(q,vec2(5.142,3.141),.432)>0.)discard;','')
      .replace('c+=reflected*sheen*vec3(.76,.78,.80);','c*=vec3(.35,.23,.57);c+=reflected*sheen*vec3(1.1,.93,1.15);');
    tile.fragmentShader=tile.fragmentShader
      .replace('float amount=.259+.621*sails+.105*band;',`
        vec3 amber=vec3(1.,.248,.114), aqua=vec3(.015,.959,.968);
        vec3 laser=mix(mix(vec3(.36,.014,.892),vec3(.014,.33,1.),band),mix(aqua,vec3(1.,.07,.41),.5+.5*cos(2.4*a+t)),.5+.5*q);
        laser+=stroke*pow(fringe,8.)*.41+.18*pow(cos(1.12*a+t)*.5+.5,6.)*amber;
        work=mix(work,laser,.91);
        float amount=.83+.11*sails;`);
    skyMaterial.fragmentShader=skyMaterial.fragmentShader
      .replace('if(d>0.)discard;','')
      .replace('c+=vec3(.69,.609,.454)*.68*smoothstep(-.025,-.012,d)*smoothstep(.05,.61,p.y);',`
        vec2 w=p.xy;
        float mist=field(w*.75+vec2(.025*t,0.))*.62+field(w*vec2(1.,2.1)-.036*t)*.38;
        float footwall=exp(-.63*pow(abs(w.y-1.8),1.75));
        vec3 hazeLight=mix(vec3(.36,.01,.242),vec3(.035,.082,.42),.5+.49*sin(.78*w.x+.19*t));
        c*=vec3(.42,.25,.64);
        c+=hazeLight*footwall*(mist*.62+.35);
        c+=vec3(.26,.04,.68)*mist*exp(-abs(w.y-3.1+.46*cos(w.x*1.01+t*.61))*2.7);
        c+=vec3(.02,.011,.081)*(1.-smoothstep(4.9,8.5,w.y));
        c*=1.-smoothstep(4.8,7.8,w.y)*.54;`);
  }
  update({still:true});
  return {scene,camera,orbitCenter,update,actions,formation,dispose:()=>target.dispose(),
    animated:()=>window.Studio?.state.show?.playing??true};
};
