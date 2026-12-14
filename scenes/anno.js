// Use the same model for the network and portable, single-file previews.
window.MiniProjects.anno = async function loadAnno(T,Kit,opening) {
  'use strict';
  const {scene:model}=await Kit.loadModel(T,'ANNO');
  const scene = new T.Scene();
  scene.add(model);
  const {sin, cos, PI, max, abs} = Math;
  const {group,mesh,mat,flat,axial,screw,hoop,collar,cylinder,tube,box,ball,texture,print,merge}=Kit.parts(T,scene,model);
  // Pose calibrated to the original 1351 × 760 ANNO photo (Assets/3.jpg).
  // The 1.55 timeline frame includes a 70 px margin above and below it.
  const focal=1980, distance=focal/114, yaw0=-.657;
  const camera = new T.PerspectiveCamera(360/PI * Math.atan(450/focal), 1.55, .25, 60);

  // Build a half-float panoramic light probe once. Its softboxes are fixed
  // in the room, so their reflections travel along the curved ceramic and
  // tinted glass as the head turns or the viewer orbits the model.
  function studio() {
    const W = 512, H = 256;
    const data = new Uint16Array(W * H * 4);
    const half = T.DataUtils.toHalfFloat;
    let index = 0;
    for (let j = 0; j < H; j++) {
      const phi = PI * ((j + .5) / H - .5);
      const y = sin(phi), radius = cos(phi);
      for (let i = 0; i < W; i++) {
        const theta = 2 * PI * ((i + .5) / W - .5);
        const x = radius*cos(theta), z = radius*sin(theta);
        const floor = .066 + max(-y,0)**1.22*.692;
        let r = floor*.485, g = floor*.998, b = floor*1.365;
        // Ceiling strip and a bank of lights above and behind the ears.
        if (y > .37) {
          const a = x/y, c = z/y;
          if (abs(a+.46) < .93 && abs(c-.45) < .235) {
            r+=.97; g+=1.82; b+=2.85;
          }
          if (abs(a-.28) < 1.17 && abs(c+1.23) < .39) {
            r+=4.53; g+=7.16; b+=9.83;
          }
        }
        if (x < -.33) {
          const a = z/-x, c = y/-x;
          if (abs(a-.13) < .39 && abs(c-.67) < .47) {
            r+=.54; g+=1.34; b+=2.16;
          }
          if (abs(a+.44)<.042 && abs(c-.41)<.67) {
            r+=1.75; g+=3.84; b+=7.17;
          }
        }
        if (z > .36) {
          const a = x/z, c = y/z;
          if (abs(a+.91)<.115 && abs(c-.27)<.66) {
            r+=.425; g+=.91; b+=1.64;
          }
          if (abs(a-.55)<.71 && abs(c-.64)<.23) {
            r+=.34; g+=.88; b+=1.23;
          }
        }
        if (x > .46 && abs(z/x-.12)<.21 && abs(y/x-.12)<.85) {
          r+=.82; g+=1.31; b+=1.93;
        }
        // White return card below the jaw and a narrower blue strip
        // across the far wall, as reflected in the original visor.
        if (x < -.39 && abs(z/x-.67)<.21 && abs(y/x-.3)<.16) {
          r+=1.46; g+=2.36; b+=3.37;
        }
        if (z < -.41 && abs(x/z+.17)<.85 && abs(y/z+.35)<.215) {
          r+=1.05; g+=1.76; b+=2.55;
        }
        // Keep the cool window on the visor while returning the ceramic
        // shell to its neutral colour in the display cabinet.
        data[index++] = half(g*.79+r*.21); data[index++] = half(g);
        data[index++] = half(g*.68+b*.32); data[index++] = half(1);
      }
    }
    const env = new T.DataTexture(data,W,H,T.RGBAFormat,T.HalfFloatType);
    env.mapping = T.EquirectangularReflectionMapping;
    env.minFilter = env.magFilter = T.LinearFilter;
    env.needsUpdate = true;
    return env;
  }

  scene.environment = studio();
  // Replace the photographic turntable with the same edition base as the
  // rest of the set. The shell and all four original contact pads are intact.
  const oldBase=[];
  model.traverse(o=>{ if(o.isMesh&&/^(Pale_alloy|Plinth)/.test(o.name))oldBase.push(o) });
  for(const o of oldBase){o.removeFromParent();o.geometry.dispose();o.material.dispose()}
  const base=Kit.pedestal(T,scene,'anno',0xc9c6bb,10.48,4.16);
  base.position.x=.437;
  // The four contact points are taken from the centres of the original feet.
  // A recessed silicone charging surface sits inside the matching edition base.
  const anodised=Kit.surface(mat(0x73818c,.36,.734),'brushed');
  const rim=mat(0xc6cbca,.222,.846);
  const shell=Kit.surface(mat(0xb5bec1,.429,.157),'porcelain');
  const black=mat(0x121d26,.32,.337);
  const seal=Kit.surface(mat(0x384551,.69,.082),'leather');
  const brass=mat(0xc7b693,.23,.731);
  const glow=flat(0xd3e0e2,{toneMapped:false});
  const charging=group(base);
  const padY=.143;
  function plate(p,m,x,y,z,w,d,h,r,b){
    if(Math.max(w,d)<.4)return box(p,m,x,y-h/2,z,w,h,d,0);
    if(w<1.2){
      // Tiny, rounded insulating shims need fewer bevel rings than the base.
      const corners=new T.Shape(),a=w/2,c=d/2;
      corners.moveTo(-a+r,c);corners.lineTo(a-r,c);
      corners.quadraticCurveTo(a,c,a,c-r);corners.lineTo(a,-c+r);
      corners.quadraticCurveTo(a,-c,a-r,-c);corners.lineTo(-a+r,-c);
      corners.quadraticCurveTo(-a,-c,-a,-c+r);corners.lineTo(-a,c-r);
      corners.quadraticCurveTo(-a,c,-a+r,c);corners.closePath();
      const shim=new T.ExtrudeGeometry(corners,{curveSegments:5,depth:h-2*b,bevelSegments:1,bevelThickness:b,bevelSize:b});
      const plate=mesh(p,m,shim,x,y-h+b,z);plate.rotation.x=-PI/2;return plate;
    }
    return mesh(p,m,Kit.slab(T,w,d,h,r,b),x,y,z);
  }
  plate(charging,anodised,0,.049,0,10.09,3.756,.051,.433,.021);
  plate(charging,rim,0,.067,0,10.015,3.682,.024,.389,.011);
  plate(charging,shell,0,.088,0,9.982,3.65,.025,.387,.011);
  plate(charging,black,0,.093,0,9.37,3.139,.026,.532,.01);
  plate(charging,seal,0,.099,0,9.286,3.041,.029,.512,.011);
  for(const sign of [-1,1]){
    for(const e of [-1,1])screw(charging,rim,black,4.602*sign,.091,e*1.539,.068,'y',e*.679);
    for(let i=-8;i<=8;i++){
      plate(charging,anodised,4.78*sign,.092,i*.133,.211,.042,.019,.019,.006);
    }
    for(const dx of [-3.62,-3.48,3.48,3.62])plate(charging,anodised,dx,.093,1.67*sign,.067,.172,.019,.031,.006);
  }
  plate(charging,black,0,.093,1.663,1.708,.137,.026,.06,.011);
  for(let i=-2;i<=2;i++){
    plate(charging,i===0?glow:anodised,.284*i,.099,1.663,.221,.059,.018,.028,.007);
  }
  const stations=[[-1.76,.99],[-1.745,-.961],[3.63,1.033],[2.858,-.951]];
  for(const [px,pz] of stations){
    const x=px-.917,z=pz-.024;
    plate(charging,black,x,.112,z,.945,.721,.025,.323,.011);
    plate(charging,anodised,x,.13,z,.893,.683,.027,.31,.011);
    plate(charging,rim,x,.135,z,.821,.628,.023,.288,.008);
    plate(charging,seal,x,padY,z,.788,.593,.019,.274,.009);
    for(const side of [-1,1]){
      cylinder(charging,brass,x+.31*side,padY+.002,z,.041,.041,.012,16);
      for(const d of [-1,1])box(charging,anodised,x+side*.289,padY+.001,z+d*.104,.073,.007,.016);
    }
  }
  // Cooling slots are recessed inside the two ends of the pad.
  for(let s of [-1,1]){
    for(let i=0;i<6;i++){
      const p=box(charging,anodised,s*4.237,.102,(i-2.5)*.15,.328,.006,.032);
      p.rotation.y=s*.268;
    }
  }
  merge(charging);merge(base);

  const key=new T.DirectionalLight(0xfff5e8,1.19);
  key.name='Studio key';key.position.set(-4,9,5);scene.add(key);
  const high=new T.DirectionalLight(0xe0edff,.42);
  high.position.set(3,4,-5);scene.add(high);
  // The renderer is shared with Vivid.
  // Keep the photographic tone curve local to this one scene.
  let priorMapping, priorExposure;
  scene.onBeforeRender = renderer => {
    priorMapping = renderer.toneMapping;
    priorExposure = renderer.toneMappingExposure;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .95;
  };
  scene.onAfterRender = renderer => {
    renderer.toneMapping = priorMapping;
    renderer.toneMappingExposure = priorExposure;
  };

  const finishes = new Set();
  scene.traverse(o => {
    if (o.isMesh) finishes.add(o.material);
  });
  for (const m of finishes) {
    if (/pearl/i.test(m.name)) {
      Kit.surface(m,'porcelain');
      m.color.setHex(/frost/i.test(m.name)?0xc1cace:0xe3e8ea);
      m.roughness = /frost/i.test(m.name) ? .42 : .30;
      m.metalness = .095;
      if (m.isMeshPhysicalMaterial) {
        m.clearcoat = .244;
        m.clearcoatRoughness = .21;
      }
    } else if (/OLED|Display/i.test(m.name)) {
      m.envMapIntensity = .31;
      m.emissive.setRGB(.011,.015,.018);
      m.emissiveIntensity = /OLED/i.test(m.name) ? .62 : 1.29;
      m.roughness = .19;
    } else if (/obsidian|visor/i.test(m.name)) {
      m.roughness = /visor/i.test(m.name) ? .16 : .19;
      m.metalness = .32;
      m.envMapIntensity = .92;
      m.color.setRGB(.013,.019,.027);
      if (m.isMeshPhysicalMaterial) m.clearcoat = .34;
    } else if (/throat/i.test(m.name)) {
      m.color.setHex(0x21272c);
      m.roughness=.176;
      m.metalness=.44;
    } else if (/care signal/i.test(m.name)) {
      m.color.setHex(0xc2d4db);m.emissive.setHex(0xabc2ce);
    } else if (/Tray aluminium|Band lining|Soft touch/i.test(m.name)) {
      m.color.setHex(/Tray/i.test(m.name)?0xb6bdc0:0x7f898b);
    } else if (/titanium/i.test(m.name)) {
      m.color.setHex(0xb7b8b6);
      m.roughness = .255;
      m.metalness = .86;
    }
  }

  // Panel lines follow the photo's cheek, shoulder and foreleg moulds.
  // Project into the local coordinate systems of the two shells, so that
  // the recesses follow the curved surface and move with the head.
  function mould(name,origin,x0,y0,w,h,draw){
    const object=model.getObjectByName(name);
    if(!object)return;
    const g=object.geometry,attr=g.attributes.position;
    const uv=new Float32Array(attr.count*2);
    for(let i=0;i<attr.count;i++){
      uv[i*2]=(origin[0]+100*attr.getX(i)*object.scale.x-x0)/w;
      uv[i*2+1]=1-(origin[1]-100*attr.getY(i)*object.scale.y-y0)/h;
    }
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
    const sheet=Kit.makeCanvas();
    const scale=w>300?2.5:4;
    sheet.width=w*scale;sheet.height=h*scale;
    const p=sheet.getContext('2d');
    p.fillStyle='#fff';p.fillRect(0,0,sheet.width,sheet.height);
    p.scale(scale,scale);p.translate(-x0,-y0);
    p.lineCap='round';p.lineJoin='round';
    function score(path,width=1,dark=.5){
      const shape=new Path2D(path);
      p.lineWidth=width+.92;p.strokeStyle='rgba(63,68,72,'+dark*.31+')';p.stroke(shape);
      p.lineWidth=width;p.strokeStyle='rgba(14,20,25,'+dark+')';p.stroke(shape);
    }
    draw(score,p);
    const map=new T.CanvasTexture(sheet);
    map.anisotropy=8;
    const cover=object.material=object.material.clone();
    cover.map=cover.bumpMap=map;cover.bumpScale=.007;
  }
  mould('Continuous_skull_and_muzzle',[348.2,185.46],125,86,256,204,(score,p)=>{
    // The microphone ports are drilled into the cheek, flush in profile.
    model.traverse(o=>{if(o.name.startsWith('Microphone_bore'))o.visible=false});
    for(const [u,v] of [[270.09,209.01],[270.09,204.40],[273.52,205.19],[273.52,200.31],[277.06,201.13],[277.06,195.93]]){
      const shade=p.createRadialGradient(u,v,0,u,v,1.06);
      shade.addColorStop(0,'#060708');shade.addColorStop(.56,'#16181b');
      shade.addColorStop(.78,'#777d81');shade.addColorStop(1,'#fff');
      p.fillStyle=shade;p.fillRect(u-1.1,v-1.1,2.2,2.2);
    }
    score('M248 140 C267 142 263 158 280 160 S330 165 341 146 L352 126',.97,.57);
    score('M146 254 C155 264 168 270 187 268 Q224 264 235 263 T274 254',1.41,.67);
  });
  mould('Unibody_·_continuous_shell',[550,590],275,122,720,464,score=>{
    score('M379 243 Q385 215 400 211 C425 204 447 212 453 198 Q460 184 451 154',1.38,.68);
    score('M371 343 C383 314 398 310 426 310 L456 306 Q479 304 497 311',.96,.51);
    score('M371 528 L397 522 Q405 521 407 513 L435 367 Q438 348 450 347 L477 343',1.09,.56);
    score('M745 280 Q797 274 827 277 L901 283 Q923 285 935 301',.83,.4);
  });


  // Blend the tightly tessellated centres into the convex ear caps. Keeping
  // the original edge normals preserves the bevel against the titanium rim.
  model.traverse(o=>{
    if(!o.name.startsWith('Ear_·_ceramic_cap'))return;
    const {position,normal,color}=o.geometry.attributes;
    const centre=new T.Vector3(),axis=new T.Vector3(),point=new T.Vector3(),n=new T.Vector3();
    const ring=36;
    for(let i=position.count-ring;i<position.count;i++){
      centre.add(point.fromBufferAttribute(position,i));
      axis.add(point.fromBufferAttribute(normal,i));
    }
    centre.divideScalar(ring);axis.normalize();
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i).sub(centre).multiplyScalar(o.scale.x);
      const r=point.length();
      if(r>.157)continue;
      const weight=1-T.MathUtils.smoothstep(r,.071,.157);
      n.fromBufferAttribute(normal,i).lerp(point.multiplyScalar(.65).add(axis).normalize(),weight).normalize();
      normal.setXYZ(i,n.x,n.y,n.z);
      // Remove baked occlusion from the centre of the exposed cap only.
      if(color)color.setXYZ(i,
        T.MathUtils.lerp(color.getX(i),1,weight),
        T.MathUtils.lerp(color.getY(i),1,weight),
        T.MathUtils.lerp(color.getZ(i),1,weight));

    }
    normal.needsUpdate=true;
    if(color)color.needsUpdate=true;
  });

  // A soft cast shadow with progressively shorter penumbrae at each toe.
  // This layer stays in contact with the feet under the directional light.
  function contacts() {
    const canvas = Kit.makeCanvas();
    canvas.width = 1048; canvas.height = 416;
    const ctx = canvas.getContext('2d');
    // Clip the light wash to the bevel, even when seen from behind.
    ctx.beginPath();
    ctx.roundRect(6,6,1036,404,43);
    ctx.clip();
    const shadow = (x,z,w,d,alpha,skew=0) => {
      ctx.save();
      ctx.translate(524+100*(x-.917), 208+100*(z-.024));
      ctx.rotate(skew);
      ctx.scale(100*w,100*d);
      const grad = ctx.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,'rgba(23,24,25,'+alpha+')');
      grad.addColorStop(.52,'rgba(39,38,36,'+alpha*.43+')');
      grad.addColorStop(1,'rgba(48,46,41,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(-1,-1,2,2);
      ctx.restore();
    };
    shadow(.82,1.17,3.79,.92,.27);
    const feet = [[-1.76,.99],[-1.745,-.961],[3.63,1.033],[2.858,-.951]];
    for (const [x,z] of feet) {
      shadow(x+.18,z+.46,1.54,.327,.23,1.24);
      shadow(x+.037,z+.117,.477,.315,.65,.46);
      shadow(x,z,.389,.237,.92);
    }
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const mat = new T.MeshBasicMaterial({
      map, transparent:true, depthWrite:false, toneMapped:false
    });
    const plane = new T.Mesh(new T.PlaneGeometry(10.48,4.16),mat);
    plane.rotation.x = -PI/2;
    plane.position.set(.917,.003,.024);
    model.add(plane);
  }
  contacts();

  // Animate from the exported rest transforms, including any angled hinges.
  const axisX = new T.Vector3(1,0,0), axisY = new T.Vector3(0,1,0), axisZ = new T.Vector3(0,0,1);
  const turn = new T.Quaternion();
  function hinge(name) {
    const node = scene.getObjectByName(name);
    if (!node) return () => {};
    const rest = node.quaternion.clone();
    return (x,y,z) => node.quaternion
      .copy(rest)
      .multiply(turn.setFromAxisAngle(axisY,y))
      .multiply(turn.setFromAxisAngle(axisX,x))
      .multiply(turn.setFromAxisAngle(axisZ,z));
  }
  const head = hinge('Head'), left = hinge('Ear_L'), right = hinge('Ear_R'), tail = hinge('Tail');
  const demo=opening?null:window.Studio?.state.pulse;
  const panel=model.getObjectByName('ScreenFace');
  model.traverse(o=>{if(o.name.startsWith('IdleIcon'))o.visible=false});
  const tray=model.getObjectByName('CareTray'), drawerLED=model.getObjectByName('DrawerPulse');
  if (!panel?.geometry.attributes.uv || !tray || !drawerLED) throw Error('Missing ANNO controls');
  // Stainless bearing caps sit inside the flexible boot on each wrist.
  const steel=Kit.surface(new T.MeshStandardMaterial({color:0xb8bfc3,metalness:.79,roughness:.24}),'brushed');
  const carbon=new T.MeshStandardMaterial({color:0x272a30,metalness:.35,roughness:.35});
  const ceramic=Kit.surface(new T.MeshStandardMaterial({color:0xd0d4d5,metalness:.12,roughness:.35}),'porcelain');
  const fit=(parent,name,g,m,x,y,z)=>{
    const piece=new T.Mesh(g,m);piece.name=name;piece.position.set(x,y,z);parent.add(piece);return piece;
  };
  const wrists=group(model);
  for(const [x,z,r] of [[-1.608,.996,.094],[-1.597,-.96,.093],[3.711,1.041,.085],[2.984,-.97,.099]]){
    const axle=(radius,l,m)=>fit(wrists,'Wrist pivot',new T.CylinderGeometry(radius,radius,l,30),m,x,.307,z).rotation.x=Math.PI/2;
    axle(r,.362,carbon);axle(r*.78,.376,steel);axle(r*.59,.383,ceramic);axle(r*.19,.386,carbon);
  }
  merge(wrists);
  // Three shallow indexed wells travel with the moving carriage. The final
  // capsule disappears on logging and returns on reset, just like the counter.
  const amberShell=new T.MeshStandardMaterial({color:0xe8ad29,metalness:.13,roughness:.34});
  const wells=[];
  for(let i=0;i<3;i++){
    const x=(i-1)*.339,y=(i-1)*.015;
    fit(tray,'Tray rim',new T.RoundedBoxGeometry(.316,.033,.505,4,.016),steel,x,y+.003,-.454);
    fit(tray,'Tray well',new T.RoundedBoxGeometry(.285,.019,.472,3,.009),carbon,x,y+.017,-.454);
    const dose=new T.Group();dose.position.set(x,y+.103,-.454);dose.rotation.y=-.23;tray.add(dose);wells.push(dose);
    for(const sign of [-1,1]){
      const m=sign===1?amberShell:ceramic;
      fit(dose,'Capsule body',new T.CylinderGeometry(.067,.067,.114,28),m,0,0,.057*sign).rotation.x=Math.PI/2;
      fit(dose,'Capsule end',new T.SphereGeometry(.067,26,14),m,0,0,.114*sign);
    }
  }
  // Optical elements stay on the original head transform, following the
  // positions and outward normals of the existing inset lenses.
  const skull=model.getObjectByName('Head');
  const trim=group(skull), lens=mat(0x1e3347,.122,.616);
  const optic=mat(0x101922,.177,.549);
  const lensEdge=mat(0x384c5c,.266,.727);
  const glint=flat(0x8caab8,{toneMapped:false});
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=[-1.383,-1.315,-1.243][i],y=[-.093,-.046,-.006][i],z=[.495,.522,.549][i];
      const scope=group(trim,x,y,s*z);
      scope.rotation.set(-.151*s,s===1?-.484:PI+.484,-.021);
      axial(scope,optic,0,0,.016,.031,.019,'z',20);
      hoop(scope,lensEdge,0,0,.026,.027,.006,'z',20);
      axial(scope,lens,0,0,.032,.018,.012,'z',16);
      axial(scope,glint,-.006,.005,.039,.004,.004,'z',8);
      scope.updateMatrix();
      for(const part of [...scope.children]){
        part.applyMatrix4(scope.matrix);
        trim.add(part);
      }
    }
  }
  merge(trim);
  const boot=group(model);
  for(const [x,z,r] of [[-1.608,.996,.094],[-1.597,-.96,.093],[3.711,1.041,.085],[2.984,-.97,.099]]){
    for(const s of [-1,1]){
      hoop(boot,rim,x,.307,z+s*.196,r*.754,.007,'z',20);
      screw(boot,steel,carbon,x,.307,z+s*.198,r*.43,s===1?'z':'-z',.65);
    }
  }
  merge(boot);

  // Each channel is angled to the sloping lower edge of the pearlescent shell.
  const guides=group(tray);
  const shutters=[];
  for(let i=0;i<3;i++){
    const x=(i-1)*.339,y=(i-1)*.015;
    for(const s of [-1,1]){
      box(guides,rim,x+s*.138,y+.03,-.454,.012,.022,.412,.005,1);
      box(guides,rim,x,y+.03,-.454+s*.218,.264,.021,.015,.006,1);
    }
    const label=texture(96,128,(p,w,h)=>{
      p.font='600 74px "Inter Tight",Arial';p.fillStyle='#f4f5ee';p.textAlign='center';
      p.fillText(i+1,w*.5,95);
    });
    const tile=print(guides,label,x,y+.029,-.461,.163,.216);
    tile.rotation.x=-PI/2;
    const flag=group(tray,x,y+.052,-.738);
    box(flag,black,0,0,0,.243,.036,.051,.018,1);
    const led=flat(0xe6cf8d,{toneMapped:false});
    box(flag,led,0,.023,0,.154,.015,.026,.006,1);
    shutters.push(led);
    // A narrow raised seam divides the two halves of the sample capsule.
    hoop(wells[i],ceramic,0,0,.004,.067,.0037,'z',20);
  }
  for(const s of [-1,1]){
    const x=s*.563,y=s*.026;
    box(guides,anodised,x,y-.01,-.519,.062,.072,.789,.028,2);
    axial(guides,rim,x,y+.034,-.524,.021,.753,'z',12);
    box(guides,carbon,x,y+.041,-.277,.081,.041,.12,.017,1);
    for(const z of [-.309,-.246])screw(guides,steel,black,x,y+.068,z,.017,'y');
    for(let i=0;i<6;i++)box(guides,rim,x,y+.064,-.698+.047*i,.041,.006,.014);
  }
  merge(guides);
  // The watch comes forward on its release tray, revealing the charging
  // contacts. The original model supplies the band, case and curved face.
  const body=model.getObjectByName('Body');
  const cradle=group(body,.708,3.338,-1.034);
  const wrist=group(cradle);
  const original=group(wrist,-.708,-3.338,1.034);
  for(const part of [...body.children]){
    if(/^Band_·_(dark_glass|fastening_hole|polished_frame|strap|pulse)/.test(part.name)){
      if(part.name==='Band_·_pulse')part.visible=false;
      original.add(part);
    }
  }
  const socket=group(cradle);
  const vent=Kit.surface(mat(0x2f3943,.573,.12),'matte');
  box(socket,vent,0,.005,.019,1.424,.493,.038,.018,1);
  for(const side of [-1,1]){
    const x=.518*side;
    for(let j=0;j<3;j++)axial(socket,brass,x,-.063+j*.062,-.009,.024,.037,'z',18);
    for(let j=0;j<4;j++){
      const dx=x+side*.039*j;
      box(wrist,rim,dx,.233,-.02,.018,.033,.017,.008,1);
      box(wrist,rim,dx,-.233,-.02,.018,.033,.017,.008,1);
    }
    for(const y of [-.19,.18]){
      box(wrist,rim,side*.356,y,-.018,.062,.107,.064,.021);
      screw(wrist,anodised,black,side*.356,y,-.056,.027,'-z');
    }
    axial(wrist,steel,.355*side,0,-.028,.072,.057,'x',24);
    if(side===1)collar(wrist,anodised,.375,0,-.028,.072,.04,'x',16,.008,.009);
  }
  // This is a folded wristband. The two keepers and the clasp must stay on
  // their own half when the charger moves, including as seen from behind.
  for(const x of [-.635,-.478]){
    box(wrist,anodised,x,0,-.028,.071,.552,.085,.029,2);
    box(wrist,steel,x,0,-.075,.035,.527,.018,.008,1);
  }
  box(wrist,carbon,0,.001,.057,1.296,.424,.038,.018);
  for(const s of [-1,1]){
    box(wrist,steel,s*.532,.001,.026,.326,.481,.048,.022);
    box(wrist,vent,s*.523,.001,-.016,.329,.494,.056,.026);
    for(const y of [-.196,.196])for(let j=0;j<6;j++)box(wrist,anodised,s*(.42+.048*j),y,-.047,.026,.012,.008);
    if(s===1)for(const dx of [.442,.534,.626]){
      axial(wrist,black,dx,.012,-.048,.028,.011,'z',18);
      hoop(wrist,anodised,dx,.012,-.055,.029,.008,'z',16);
    }
  }
  const slides=[];
  for(const side of [-1,1]){
    const piston=group(cradle,side*.321,-.054,0);
    axial(piston,anodised,0,0,-.117,.087,.235);
    axial(piston,rim,0,0,-.351,.062,.286);
    hoop(piston,black,0,0,-.226,.081,.012,'z',20);
    merge(piston);slides.push(piston);
  }
  const face=texture(256,264,()=>{});
  const wristDisplay=print(wrist,face,0,.005,-.066,.546,.562);
  wristDisplay.rotation.y=PI;
  let previousWatch=-1;
  function timepiece(t){
    const hr=demo?.hr??72,phase=demo?.phase??(t*1.2)%1;
    const k=hr*60+Math.floor(phase*25);
    if(k===previousWatch)return;
    previousWatch=k;
    const p=face.image.getContext('2d');
    p.clearRect(0,0,256,264);
    p.lineCap='round';p.lineJoin='round';p.textAlign='center';
    p.save();p.translate(128,129);
    for(let i=0;i<=36;i++){
      const a=2.39+i*4.65/36;
      p.fillStyle=i%3?'#8197a5':'#d2dadb';
      p.rotate(a);p.fillRect(107,-1.25,i%3?5:8,2.5);p.rotate(-a);
    }
    p.restore();
    p.strokeStyle='#526271';p.lineWidth=8;
    p.beginPath();p.arc(128,129,96,2.39,7.04);p.stroke();
    p.strokeStyle=demo?.color||'#f4f3ed';p.lineWidth=9;
    p.beginPath();p.arc(128,129,96,2.39,2.39+4.65*(.47+.51*phase));p.stroke();
    p.fillStyle='#f3f4f2';p.font='660 '+(hr>99?72:89)+'px "Inter Tight",Arial';
    p.fillText(hr,128,145);p.font='510 32px "Inter Tight",Arial';p.fillText('bpm',128,181);
    p.fillStyle='#c7d6d8';p.beginPath();p.arc(128,212,8,0,Math.PI*2);p.fill();
    face.needsUpdate=true;
  }
  function release(amount,t){
    const f=amount*amount*(3-2*amount);
    wrist.position.z=-f*.51;
    wrist.rotation.x=.139*f;
    for(const part of slides){part.visible=f>.035;part.scale.z=Math.max(.003,f)}
    if(amount>.01||previousWatch<0||demo)timepiece(t);
  }
  merge(socket);merge(wrist);
  const trayZ=tray.position.z;
  const readout=Kit.makeCanvas();
  readout.width=384;readout.height=288;
  const pen=readout.getContext('2d');
  const displayTexture=new T.CanvasTexture(readout);
  displayTexture.colorSpace=T.SRGBColorSpace;
  displayTexture.flipY=false;
  displayTexture.anisotropy=4;
  panel.material=new T.MeshBasicMaterial({map:displayTexture, toneMapped:false,side:T.DoubleSide});
  drawerLED.material=drawerLED.material.clone();
  const readyLight=drawerLED.material.emissive.clone();
  let lastFrame='';
  function screen(kind,t) {
    const rate=demo?.hr??72;
    const frame=kind==='tray'?'tray:'+demo?.doses:[kind,Math.floor(t*20),rate,demo?.mode,demo?.color].join(':');
    if(frame===lastFrame) return;
    lastFrame=frame;
    const p=pen;
    const fill=p.createLinearGradient(0,0,360,288);
    fill.addColorStop(0,'#1e2831');fill.addColorStop(1,'#101316');
    p.fillStyle='#0d141b';p.fillRect(0,0,384,288);
    p.fillStyle=fill;p.beginPath();p.roundRect(5,5,374,278,29);p.fill();
    p.strokeStyle='#43515c';p.lineWidth=1.8;p.stroke();
    p.lineCap='round';p.lineJoin='round';
    const phase=demo?.phase??(t*1.2)%1;
    if(kind==='tray') {
      p.save();p.translate(192,110);p.rotate(-.75);
      p.beginPath();p.roundRect(-93,-43,186,86,43);
      p.fillStyle='#f2c12e';p.fill();p.clip();
      p.fillStyle='#fff8eb';p.fillRect(2,-50,102,100);
      p.restore();
      for(let i=0;i<3;i++){
        p.fillStyle=i<(demo?.doses??2)?'#f2c12e':'#5e6366';
        p.beginPath();p.roundRect(73+i*83,224,68,15,7.5);p.fill();
      }
    } else {
      p.save();p.translate(76,82);
      const beat=1+.13*Math.exp(-phase*9);p.scale(beat,beat);
      p.fillStyle=demo?.color||'#f7f5f0';
      p.beginPath();p.moveTo(0,33);
      p.bezierCurveTo(-88,-24,-27,-54,0,-18);
      p.bezierCurveTo(27,-54,88,-24,0,33);p.fill();p.restore();
      p.font='600 '+(rate>99?89:109)+'px "Inter Tight",Arial';
      p.fillStyle='#f7f5f0';p.fillText(String(rate),126,120,147);
      p.font='570 36px "Inter Tight",Arial';p.fillStyle='#c8c9c7';p.fillText('bpm',278,118);
      p.fillStyle='#98a9b62c';
      for(let i=0;i<22;i++)for(let j=0;j<7;j++)p.fillRect(22+i*16,152+j*16,1.9,1.9);
      p.strokeStyle=demo?.color||'#f7f5f0';p.lineWidth=8;
      p.save();p.beginPath();p.rect(18,0,348,288);p.clip();p.beginPath();
      for(let i=-1;i<3;i++){
        const unit=208, a=(i-phase)*unit, b=204;
        const h=49;
        p.lineTo(a,b);p.lineTo(a+.15*unit,b);p.lineTo(a+.22*unit,b-.18*h);
        p.lineTo(a+.28*unit,b);p.lineTo(a+.38*unit,b);p.lineTo(a+.43*unit,b+.23*h);
        p.lineTo(a+.493*unit,b-h);p.lineTo(a+.565*unit,b+.81*h);
        p.lineTo(a+.63*unit,b);p.lineTo(a+.72*unit,b);p.lineTo(a+.79*unit,b-.22*h);
        p.lineTo(a+.87*unit,b);p.lineTo(a+unit,b);
      }
      p.stroke();p.restore();
    }
    displayTexture.needsUpdate=true;
  }
  // The plinth's four contacts share a centre at x=.917. Orbit a little closer to
  // the head so that the projecting snout stays in the frame at every angle.
  model.position.set(-.48,padY,-.024);
  const orbitCenter=new T.Vector3();
  let attention=0, travel=0, dock=0, pulse=0, tilt=0, quiet=0, last=0, began=-1;
  function update({time=0,overview=0,progress=0,x=0,y=0,near=false,action='home',still=false}={}) {
    if (began<0 || time-last>.6) began=time;
    const elapsed=time-began;
    const dt=Math.min(.09,max(time-last,0));
    last=time;
    const ease=(from,to,speed)=>still?to:from+(to-from)*(1-Math.exp(-dt*speed));
    const home=action==='home';
    const wave=!still && ((home && (near || (elapsed>.9 && elapsed<3.8))) || (action==='companion' && near));
    const asking=demo?.mode==='ask'||demo?.mode==='sos';
    tilt=ease(tilt,asking?.212:demo?.mode==='alert'?-.143:demo?.mode==='heard'?-.093:0,6.2);
    quiet=ease(quiet,asking?1:0,7.5);
    attention=ease(attention,+(wave || action==='pulse'),5.4);
    pulse=ease(pulse,+(action==='pulse'),5.6);
    travel=ease(travel,+(action==='tray'),5.9);
    dock=ease(dock,+(action==='band'),4.6);
    const opened=travel*travel*(3-2*travel);
    tray.position.z=trayZ+.838*opened;
    wells.forEach((piece,i)=>{piece.visible=opened>.45&&i>=(demo?.doses??2)});
    drawerLED.material.emissive.copy(readyLight).lerp(amber,opened);
    for(let i=0;i<3;i++)shutters[i].color.set(i<(demo?.doses??2)?0x839994:0xf2c762);
    release(dock,time);
    glow.color.set(0xb5ced6).multiplyScalar(still?1:.92+.08*cos(time*1.77));
    screen(action==='tray'?'tray':'pulse',time);
    const greeting=(home || action==='companion')?attention:0;
    const wag=still?0:(1-quiet)*(sin(time*3.43)*.069+greeting*sin(time*9.3)*.143+(demo?.mode==='heard'?.105*sin(time*8.7):0));
    const twitch=still?0:max(0,sin(1.57*time))**14;
    const breathe=still?0:sin(time*1.45);
    head(.117*greeting+.035*x+tilt, .2*x+.119*attention, -.086*y+.013*breathe+.132*opened-.029*attention);
    left(.012*breathe, -.034*twitch, .066*twitch+.036*attention+.10*quiet);
    right(-.015*breathe, .021*twitch, .051*twitch-.026*attention-.10*quiet);
    tail(.6*wag, wag, .16*wag);
    // All four views use the matched perspective lens. Transition the focus
    // point as well as the camera, so dragging circles the object in view.
    const side=dock*dock*(3-2*dock);
    const sum=max(1,side+opened+pulse);
    const yaw=yaw0*(1-(side+opened+pulse)/sum)-(2.916*side+.127*opened+.226*pulse)/sum+progress*.18+.032*x;
    // Let the silhouette turn in the reading area. Use the closer camera
    // when the visitor opens the instrument in full screen.
    const inline=demo&&document.body?.classList.contains('has-story')&&!window.Viewer?.open;
    const focus=(1-overview)/sum*(inline?.24:1);
    const w=side*focus,m=opened*focus,r=pulse*focus,rest=1-w-m-r;
    const height=1.935*rest+3.468*w+3.213*m+3.489*r;
    const pitch=.158*rest+.267*w+.589*m+.239*r;
    const length=(distance+2.01)*rest+5.8*w+6.305*m+7.635*r+2.75*sin(PI*max(w,m,r));
    orbitCenter.set(.158*rest+.239*w+.147*m+.336*r,0,-1.441*w+1.35*m+.995*r);
    const radius=length*cos(pitch);
    camera.position.set(radius*sin(yaw),height+length*sin(pitch),radius*cos(yaw)).add(orbitCenter);
    camera.lookAt(orbitCenter.x,height,orbitCenter.z);
  }
  const amber=readyLight.clone().set('#f2c12e');
  update();
  return {scene,camera,update,orbitCenter,actions:[['companion','Companion'],['pulse','Pulse'],['tray','Medication'],['band','Wristband']]};
};
