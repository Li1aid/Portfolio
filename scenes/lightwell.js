/* Lightwell. The same Oriel geometry as the walkthrough, mounted on the
   numbered gallery plinth. The camera and inspector belong to Gallery. */
window.MiniProjects.lightwell=async function(T,Kit){
  'use strict';
  const {PI,sin,cos,pow,exp}=Math,tau=2*PI;
  const home=[-.34,.357,13.14,1.86,0,0];
  const k=Kit.studio(T,{id:'lightwell',top:0xc3b298,enamel:'#2247c9',
    yaw:home[0],elevation:home[1],span:home[2],target:home[3]});
  const {scene,stage,camera,lights,compose,orbitCenter,group,box,mesh,cylinder,mat,flat,merge,shadow}=k;
  const limestone=Kit.surface(mat(0xe0ceb3,.6,.055),'stone');
  const pearl=Kit.surface(mat(0xf0e2cc,.49,.04),'stone');
  const burnish=mat(0xc69350,.27,.78),polish=mat(0xe8c188,.19,.83);
  const graphite=mat(0x35302d,.32,.56),dark=mat(0x242327,.39,.24);
  const wood=Kit.surface(mat(0xab6735,.48,.11),'wood');
  const opal=mat(0xffe4b9,.3,.02,{emissive:0xffab54,emissiveIntensity:.38}),line=flat(0xffd580);
  const room=group(),turntable=group(),lantern=group(stage,0,.601,0);
  lantern.scale.setScalar(2.84);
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
        float fiber=sin(76.*r+1.7*sin(6.*p.y+11.*r));
        float grain=1.+.045*fiber+.045*sin(560.*r+2.5*fiber+8.*p.y);
        float sun=max(0.,dot(normal,vec3(-.55,.58,.60)));
        float back=max(0.,dot(normal,vec3(.75,.12,-.65)));
        float streak=pow(max(0.,dot(normal,vec3(-.34,.32,.884))),28.);
        float rim=smoothstep(.979,.999,e);
        float inner=pow(1.-e,3.5);
        vec3 veneer=vec3(.67,.244,.056)*grain;
        vec3 reflection=vec3(1.,.75,.47)*(.28*streak+.24*back+.025);
        vec3 surface=(veneer*(.27+sun*.66)+reflection)*(.088+.96*pow(e,5.)+.44*rim);
        vec3 amber=vec3(1.,.294,.028);
        float warm=1.+night*1.5;
        float taper=1.-.48*sin(clamp((p.y-.186)/1.63,0.,1.)*3.141593);
        vec3 light=(amber*(2.66*inner+.45*inner*inner+.031*rim)+vec3(.01,.001,.0))*taper;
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
  bounce.position.set(0,1.66,0);stage.add(bounce);
  // Entrance stones, rear cutaway and timber brise-soleil.
  for(const [x,z,w,d] of [[-4.37,.19,1.03,4.97],[-3.53,.19,.55,2.37],[-2.86,.19,.6,2.37]]){
    box(room,graphite,x,.074,z,w-.12,.14,d-.12,.04);
    box(room,pearl,x,.206,z,w,.153,d,.034);
  }
  // The oculus reveals the thickness of the casting and frames the pool.
  const wall=new T.Shape();
  wall.moveTo(-1.91,0);wall.lineTo(1.91,0);wall.lineTo(1.91,3.45);wall.lineTo(-1.91,3.45);wall.closePath();
  const hole=new T.Path();hole.absarc(0,1.84,1.14,0,tau,true);wall.holes.push(hole);
  const casting=new T.ExtrudeGeometry(wall,{depth:.475,curveSegments:56,bevelSegments:3,bevelThickness:.027,bevelSize:.027});
  mesh(room,limestone,casting,-3.056,.022,-2.832);
  for(const z of [-2.33,-2.865])k.hoop(room,burnish,-3.056,1.862,z,1.137,.018,'z',108,6);
  for(const x of [-4.721,-1.391])for(const y of [.474,3.169]){
    const plug=cylinder(room,burnish,x,y,-2.326,.032,.032,.014,16);
    plug.rotation.x=PI/2;
  }
  box(room,burnish,-3.056,3.526,-2.599,3.883,.063,.56,.022);
  box(room,line,-3.056,.312,-2.313,3.68,.031,.028,.009);
  const screen=group(room,3.772,0,-.72);
  screen.rotation.y=.552;
  for(const y of [.132,3.96]){
    box(screen,graphite,0,y,0,.54,.18,4.0,.048);
    box(screen,burnish,0,y+.087,0,.55,.031,4.0,.014);
  }
  for(let j=0;j<15;j++){
    const z=(j-7)*.258;
    const fin=box(screen,wood,0,2.045,z,.38,3.686,.116,.016);
    fin.rotation.y=.679;
  }
  box(screen,line,-.219,.249,0,.023,.025,3.866,.005);
  for(const z of [-2.976,2.976])box(room,burnish,0,.023,z,9.79,.053,.048,.014);
  for(const x of [-4.918,4.918])box(room,burnish,x,.023,0,.048,.053,5.896,.014);
  for(const g of [turntable,room,screen])merge(g);
  // Render the wave-distorted reflection only while the orbit or lighting
  // is changing. Layer 1 holds the architecture, without the tabletop.
  const mirror=new T.OrthographicCamera(),projection=new T.Matrix4();
  const target=new T.WebGLRenderTarget(400,258),look=new T.Vector3();
  const level=.036,flatten=new T.Matrix4().makeScale(1,.33,1);
  flatten.setPosition(0,level*.67,0);mirror.layers.set(1);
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
        vec3 depth=mix(vec3(.024,.045,.056),vec3(.004,.009,.021),night);
        vec3 base=depth*(1.02+.08*wave+.016*fine);
        gl_FragColor=vec4(base+incoming*.39,1.);
        #include <colorspace_fragment>
      }`
  });
  mesh(stage,water,Kit.slab(T,9.81,5.93,.033,.24,.012),0,level,0);
  const previous=new T.Matrix4(),lens=new T.Matrix4();
  let dirty=true;
  scene.onBeforeRender=(renderer,s,c)=>{
    if(c===mirror||!dirty&&previous.equals(c.matrixWorld)&&lens.equals(c.projectionMatrix))return;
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
  const views={home,shade:[-.23,.126,9.86,3.13,0,0],
    anatomy:[-.122,.122,11.52,3.76,0,0],night:[-.408,.282,13.24,1.966,0,0]};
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
    lights.hemi.intensity=.52-.42*n;lights.key.intensity=2.03-1.94*n;
    lights.rim.intensity=1.35-1.19*n;lights.fill.intensity=.24-.20*n;
    for(const finish of finishes)finish.envMapIntensity=1-.93*n;
    for(const item of k.plinth.children){
      const m=item.material;
      if(m?.isMeshStandardMaterial)m.envMapIntensity=1-.55*n;
    }
    opal.emissiveIntensity=.38+1.47*n;
    bounce.intensity=1.2+n*5.8;
    compose(views,action,dt,still,x,progress,overview);
    // A lifted crown still needs clearance when the inspector pulls back
    // to the pavilion framing around the other side.
    camera.position.y+=.38*a*overview;
  }
  update({still:true});
  return {scene,camera,orbitCenter,actions,update,animated:()=>false,dispose:()=>target.dispose()};
};
