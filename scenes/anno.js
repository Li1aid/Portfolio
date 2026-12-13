// Use the same model for the network and portable, single-file previews.
window.MiniProjects.anno = async function loadAnno(T,Kit) {
  'use strict';
  const {scene:model}=await Kit.loadModel(T,'ANNO');
  const scene = new T.Scene();
  scene.add(model);
  const {sin, cos, PI, max, abs} = Math;
  // Pose calibrated to the original 1351 × 760 ANNO photo (Assets/3.jpg).
  // The 1.55 timeline frame includes a 70 px margin above and below it.
  const focal = 1980, distance = focal/114, yaw0 = Math.asin(-.65);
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
      uv[i*2]=(origin[0]+100*attr.getX(i)-x0)/w;
      uv[i*2+1]=1-(origin[1]-100*attr.getY(i)-y0)/h;
    }
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
    const sheet=document.createElement('canvas');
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
      point.fromBufferAttribute(position,i).sub(centre);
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
    const canvas = document.createElement('canvas');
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
  const demo=window.Studio?.state.pulse;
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
  for(const [x,z,r] of [[-1.608,.996,.094],[-1.597,-.96,.093],[3.711,1.041,.085],[2.984,-.97,.099]]){
    const axle=(radius,l,m)=>fit(model,'Wrist pivot',new T.CylinderGeometry(radius,radius,l,30),m,x,.307,z).rotation.x=Math.PI/2;
    axle(r,.362,carbon);axle(r*.78,.376,steel);axle(r*.59,.383,ceramic);axle(r*.19,.386,carbon);
  }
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
  const trayZ=tray.position.z;
  const readout=document.createElement('canvas');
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
    fill.addColorStop(0,'#20262c');fill.addColorStop(1,'#101316');
    p.fillStyle=fill;p.fillRect(0,0,384,288);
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
      p.strokeStyle=demo?.color||'#f7f5f0';p.lineWidth=10;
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
  model.position.x=-.48;model.position.z=-.024;
  let attention=0, travel=0, dock=0, pulse=0, tilt=0, quiet=0, last=0, began=-1;
  function update({time=0,progress=0,x=0,y=0,near=false,action='home',still=false}={}) {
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
    screen(action==='tray'?'tray':'pulse',time);
    const greeting=(home || action==='companion')?attention:0;
    const wag=still?0:(1-quiet)*(sin(time*3.43)*.069+greeting*sin(time*9.3)*.143+(demo?.mode==='heard'?.105*sin(time*8.7):0));
    const twitch=still?0:max(0,sin(1.57*time))**14;
    const breathe=still?0:sin(time*1.45);
    head(.117*greeting+.035*x+tilt, .2*x+.119*attention, -.086*y+.013*breathe+.132*opened-.029*attention);
    left(.012*breathe, -.034*twitch, .066*twitch+.036*attention+.10*quiet);
    right(-.015*breathe, .021*twitch, .051*twitch-.026*attention-.10*quiet);
    tail(.6*wag, wag, .16*wag);
    const yaw=yaw0+progress*.18+x*.037+.39*pulse+.38*opened-1.94*dock;
    const h=1.976+.06*dock+.112*opened;
    const rise=1.32+.22*pulse+6.98*opened+.62*dock;
    const radius=distance+.338+Math.max(0,4.86*abs(sin(yaw))+2.08*abs(cos(yaw))-4.56)+.51*opened;
    camera.position.set(radius*sin(yaw),h+rise,radius*cos(yaw));
    camera.lookAt(0,h,0);
  }
  const amber=readyLight.clone().set('#f2c12e');
  update();
  return {scene,camera,update,actions:[['companion','Companion'],['pulse','Pulse'],['tray','Medication'],['band','Wristband']]};
};
