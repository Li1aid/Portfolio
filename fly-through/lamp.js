/* Oriel. Geometry is read from the standalone Blender export, packed for file: previews.
   This small reader handles only this export's unskinned, indexed, triangle mesh layout. */
'use strict';
window.orielStudio = async function (canvas, room, onReset) {
  const T = window.THREE;
  if (!T || !window.DecompressionStream || !window.orielBinary) throw new Error('Static view');
  const compressed = Uint8Array.from(atob(window.orielBinary), x=>x.charCodeAt(0));
  const bytes = await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const dv = new DataView(bytes), size = dv.getUint32(12,true);
  if (dv.getUint32(0,true) !== 0x46546c67) throw new Error('Check GLB');
  const file = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)));
  function array(i) {
    const accessor = file.accessors[i], view = file.bufferViews[accessor.bufferView];
    const Format = accessor.componentType === 5126 ? Float32Array : Uint16Array;
    return new Format(bytes,28+size+(view.byteOffset||0)+(accessor.byteOffset||0),accessor.count*(accessor.type==='VEC3'?3:1));
  }
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
  renderer.setClearColor(0,0);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(29,1,.02,32);
  const object = new T.Group();scene.add(object);
  const controls = {power:true,finish:0,wire:false,close:false,explode:0};
  const shared = {
    lit:{value:1},ink:{value:0},warm:{value:0},pale:{value:0},inspect:{value:0}
  };
  const vs = `
  varying vec3 N; varying vec3 P; varying vec3 V; varying float side;
  attribute float rim;
  void main(){
    vec4 q=modelViewMatrix*vec4(position,1.);
    N=normalize(normalMatrix*normal);
    P=position; V=-q.xyz; side=rim;
    gl_Position=projectionMatrix*q;
  }`;
  const fs = `
  varying vec3 N; varying vec3 P; varying vec3 V; varying float side;
  uniform float lit; uniform float pale; uniform float ink; uniform float part; uniform float inspect;
  float hash(vec2 v){
    vec3 p3 = fract(vec3(v.xyx)*.1031);
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  float noise(vec2 p){
    vec2 f=fract(p),i=floor(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  float softbox(vec3 refl,vec3 a,float e){
    return pow(max(dot(refl,normalize(a)),0.),e);
  }
  void main(){
    vec3 n=normalize(N); vec3 v=normalize(V); vec3 ref=reflect(-v,n);
    vec3 key=normalize(vec3(-.57,.65,.53)),fill=normalize(vec3(.82,.25,-.42));
    float nx=clamp(dot(n,key),0.,1.), rim=clamp(dot(n,fill),0.,1.);
    float fres=pow(1.-max(0.,dot(n,v)),3.);
    float light= .15+nx*.76+max(n.y,0.)*.14;
    float big=softbox(ref,vec3(-.88,.54,.21),8.);
    float strip=softbox(ref,vec3(.88,.34,-.44),18.);
    float glint=softbox(ref,vec3(-.7,.55,.49),44.);
    vec3 color=vec3(1.);
    vec3 hot=vec3(1.,.46,.092);
    if(part < .5){
      float r=length(P.xz);float depth=clamp(side,0.,1.);
      float grain=noise(vec2(r*160.+sin(P.y*11.+r*13.)*1.5,P.y*3.9));
      float striae=noise(vec2(r*620.+grain*2.,P.y*12.));
      float fiber=.84+.24*grain+.10*striae;
      float w=1.-ink-pale;
      vec3 wood=vec3(.49,.153,.032)*fiber;
      vec3 base=wood*w+vec3(.83,.79,.668)*pale+vec3(.042,.052,.066)*ink;
      float ao=.016+.984*pow(depth,4.7);
      float face=smoothstep(.988,.999,depth);
      float back=pow(1.-depth,2.)*.46+.011;
      float t=clamp((P.y-.186)/1.63,0.,1.);
      float exitLight=.535+.47*(1.-smoothstep(.03,.21,min(t,1.-t)));
      vec3 honey=mix(hot,vec3(1.,.244,.034),.68*w);
      vec3 inner=(back*.72+pow(1.-depth,4.)*3.7)*honey*lit*(.17*ink+.64*pale+.74*w)*exitLight;
      float spec=(big*.024+strip*.054+glint*.105+fres*.042)*(1.+3.1*ink);
      float angleFade=.32+.68*smoothstep(.22,.83,abs(n.z));
      color=base*(light*.68+rim*.07)*(ao*.74+.043)*angleFade+inner+spec*ao;
      color+=w*lit*vec3(.019,.0021,.0006)*(.5+grain);
      color+=vec3(1.,.725,.41)*max(0.,rim)*(.09+.11*lit)*smoothstep(.90,1.,depth);
      color+=base*(.15+max(n.y,.0)*.39+lit*.08)*face;
      color+=pow(1.-depth,9.)*vec3(1.,.43,.075)*lit;
    }else if(part>4.5){
      color=mix(vec3(.38,.318,.26)*light,vec3(8.,3.8,1.25),lit);
    }else{
      vec3 bronze=part>3.5 ? vec3(.32,.155,.042):vec3(.68,.44,.22);
      float stone=.38+noise(P.xy*98.+P.z*154.)*.22;
      float band=pow(1.-abs(ref.x-.45)*.5,18.)+pow(1.-abs(ref.x+.67)*.5,22.);
      vec3 studio=vec3(1.,.90,.76)*(.036+.089*light+1.2*band+.58*strip+.26*big+.8*glint);
      color=part>2.5?bronze*(studio+hot*lit*.14*max(n.y+.25,0.)):
          vec3(.035,.031,.029)*(.39+.68*stone)*light+studio*(.025+.088*fres);
      if(part>1.5&&part<2.5) color+=vec3(.017)*pow(stone,4.);
    }
    vec3 porcelain = vec3(.54,.6,.65)*(.13+nx*.96+rim*.3);
    color=mix(color,porcelain,inspect);
    color=color*(2.51*color+.03)/(color*(2.43*color+.59)+.14);
    color=clamp(color,0.,1.);
    gl_FragColor=vec4(pow(color,vec3(.454545)),1.);
  }`;
  const material=file.materials.map((m,i)=>new T.ShaderMaterial({
    uniforms:{...shared,part:{value:i}},vertexShader:vs,fragmentShader:fs,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1
  }));
  const line = new T.LineBasicMaterial({color:0x152029,opacity:.78,transparent:true,depthWrite:false});
  const lines=new T.Group();object.add(lines);
  const parts=[];let counted=0;
  for(const node of file.nodes){
    const m=file.meshes[node.mesh];
    const [p]=m.primitives;const geo=new T.BufferGeometry();
    const xyz=array(p.attributes.POSITION),norm=array(p.attributes.NORMAL),indices=array(p.indices);
    counted+=indices.length/3;
    geo.setAttribute('position',new T.BufferAttribute(xyz,3));
    geo.setAttribute('normal',new T.BufferAttribute(norm,3));
    geo.setIndex(new T.BufferAttribute(indices,1));
    const rims = new Float32Array(xyz.length/3);
    if(p.material===0){
      for(let j=0;j<rims.length;j++){
        const radius=Math.hypot(xyz[j*3],xyz[j*3+2]);
        rims[j]=radius>.171 ? 1 : 0;
      }
    }
    geo.setAttribute('rim',new T.BufferAttribute(rims,1));
    const mesh=new T.Mesh(geo,material[p.material]);
    if(node.translation)mesh.position.fromArray(node.translation);
    const edges=new T.LineSegments(new T.WireframeGeometry(geo),line);
    edges.position.copy(mesh.position);lines.add(edges);
    mesh.name=node.name;object.add(mesh);
    const shift=new T.Vector3();
    if(node.name.startsWith('Ash leaf')){
      const theta=2*Math.PI*(Number(node.name.slice(-2))-1)/40;
      const side=Math.cos(theta+.31)>0?1:-1;
      shift.set(.52*side+.13*Math.cos(theta),0,.145*Math.sin(-theta)-.18*side);
    }else if(node.name!=='Opal core'){
      const cap={'Crown ring':.22,'Rim':.24,'Top cap':.31,'Top insert':.39};
      const foot={'Inset foot':-.365,'Stone foot':-.32,'Base reveal':-.269,'Turned base':-.229,'Dark stem':-.160,'Base trim':-.113,'Lamp holder':-.113};
      shift.y=cap[node.name]??foot[node.name]??.34;
    }
    parts.push({mesh,edges,shift,rest:mesh.position.clone()});
  }
  canvas.dataset.triangles=counted;

  // Last frame of Walk | 10s, 25 fps in the Z-up Blender scene. The GLB origin
  // is at the foot of the lamp, 292.5 mm above the gallery floor.
  const eye = new T.Vector3(-1.1, 1.24-.2925, 3.98);
  const aim = new T.Vector3(.1, 1.19-.2925, -.30);
  const radius = Math.hypot(eye.x, eye.z);
  const fov = 360/Math.PI*Math.atan(36*9/16/(2*32.8));
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp;
  const format={cx:0,cy:0,frameHeight:0,width:0,height:0,mix:0,portrait:false};
  const target = new T.Vector3();
  let yaw=0, pitch=0, goalYaw=0, goalPitch=0, zoom=0, spread=0, isolated=0, alignment=null;
  let active=false, frame=0, grab=null, prev=performance.now(), contextLost=false;
  const changes={yaw:null};
  function fit(next){
    const {width,height,cx,cy,frameHeight}=next;
    const resized=width!==format.width||height!==format.height;
    const shifted=resized||cx!==format.cx||cy!==format.cy||frameHeight!==format.frameHeight||next.mix!==format.mix;
    if(resized && width>0 && height>0){
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,2480/Math.max(width,height)));
      renderer.setSize(width,height,false);
    }
    Object.assign(format,next);
    if(shifted)kick();
  }
  function kick(){
    if(active&&!frame&&!document.hidden&&!contextLost)frame=requestAnimationFrame(paint);
  }
  function paint(time){
    frame=0;
    const {width,height,cx,cy,frameHeight,portrait}=format;
    if(!active||!width||!height||contextLost)return;
    const dt=clamp(time-prev,1,65);prev=time;
    const damp=reduce.matches?1:1-Math.exp(-.013*dt);
    let settling=false;
    function approach(x,y,instant=false){
      if(Math.abs(x-y)<.00035||instant)return y;
      settling=true;return mix(x,y,damp);
    }
    yaw=approach(yaw,goalYaw,!!grab);pitch=approach(pitch,goalPitch,!!grab);
    zoom=approach(zoom,+controls.close);
    spread=approach(spread,controls.explode,controls.followScroll);
    const focus=controls.wire||controls.close||Math.abs(goalPitch)>.025;
    isolated=approach(isolated,focus?1:Math.min(1,controls.explode*4.5),controls.followScroll&&!focus);
    // Playback can always return to the recorded view without losing a visitor's choices.
    const amt=format.mix;
    const split=spread*amt, detail=zoom*amt, focusMix=isolated*amt;
    shared.lit.value=approach(shared.lit.value,controls.power?1:1-amt);
    shared.pale.value=approach(shared.pale.value,controls.finish===1?amt:0);
    shared.ink.value=approach(shared.ink.value,controls.finish===2?amt:0);
    shared.inspect.value=controls.wire?amt:0;
    lines.visible=controls.wire&&amt>.2;
    line.opacity=.78*amt;
    for(const {rest,mesh,edges,shift} of parts){
      mesh.position.copy(rest).addScaledVector(shift,split);
      edges.position.copy(mesh.position);
    }
    const fill=mix(1,Math.max(1,(portrait?.92:1.24)*frameHeight/width),split);
    const dist=mix(radius,3.97,focusMix)*fill + split*1.98 - detail*(2.04+split*.74);
    const center=.925+detail*.245;
    target.set(mix(aim.x,0,focusMix),mix(aim.y,center,focusMix),mix(aim.z,0,focusMix));
    const elevation=pitch*amt + focusMix*(.125+split*.086);
    camera.position.set(eye.x/radius*dist*Math.cos(elevation),
      mix(eye.y,center,focusMix)+dist*Math.sin(elevation),eye.z/radius*dist*Math.cos(elevation));
    camera.lookAt(target);
    // Open the two groups across the camera, even if the visitor left the
    // assembled lamp side-on. Subsequent drags still orbit all the parts.
    if(alignment===null&&controls.explode>0)alignment=Math.atan2(Math.sin(goalYaw),Math.cos(goalYaw));
    if(spread===0&&controls.explode===0)alignment=null;
    object.rotation.y=yaw*amt-(alignment||0)*T.MathUtils.smoothstep(split,0,.82);
    camera.fov=fov;
    const fullWidth=frameHeight*16/9;
    camera.setViewOffset(fullWidth,frameHeight,fullWidth/2-cx,frameHeight/2-cy,width,height);
    room.style.setProperty('--isolate',focusMix.toFixed(4));
    renderer.render(scene,camera);
    if(changes.yaw!==yaw){changes.yaw=yaw;canvas.dataset.angle=yaw.toFixed(3)}
    canvas.dataset.spread=split.toFixed(3);
    if(settling)kick();
  }
  function turn(dx,dy=0){
    goalYaw+=dx;goalPitch=clamp(goalPitch+dy,-.40,.97);kick();
  }
  function reset(){
    goalYaw=0;goalPitch=0;onReset();kick();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||grab||!active)return;
    canvas.setPointerCapture(e.pointerId);
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,touch:e.pointerType!=='mouse',tilt:isolated>.1};
    canvas.classList.add('grabbing');
  });
  canvas.addEventListener('pointermove',e=>{
    if(!grab||e.pointerId!==grab.id)return;
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y;
    if(grab.touch&&Math.abs(dx)<=Math.abs(dy)&&Math.abs(dx)<14)return;
    goalYaw=grab.yaw+5.8*dx/Math.min(format.width,format.frameHeight*1.22);
    if(!grab.touch){
      // A slight diagonal in a horizontal drag shouldn't lift the lamp off its plinth.
      if(Math.abs(dy)>Math.max(22,Math.abs(dx)*.75))grab.tilt=true;
      if(grab.tilt)goalPitch=clamp(grab.pitch+1.8*dy/format.frameHeight,-.40,.97);
    }
    kick();
  });
  function release(){grab=null;canvas.classList.remove('grabbing');kick()}
  canvas.addEventListener('lostpointercapture',release);
  canvas.addEventListener('keydown',e=>{
    const dir={ArrowRight:[.25],ArrowLeft:[-.25],ArrowUp:[0,.13],ArrowDown:[0,-.13]}[e.key];
    if(dir){e.preventDefault();turn(...dir)}
    if(e.key==='Home'){e.preventDefault();reset()}
  });
  document.addEventListener('visibilitychange',kick);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true});
  canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;kick()});
  return {
    turn,reset,
    update(settings,view){
      const changed=Object.keys(settings).some(k=>settings[k]!==controls[k]);
      const wasActive=active;
      Object.assign(controls,settings);
      active=!!controls.visible;
      fit(view);
      if(active&&(!wasActive||changed))kick();
    }
  };
};
