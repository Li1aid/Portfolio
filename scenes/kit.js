/* Shared tabletop, lights and fabrication tools. All dimensions are scene units. */
window.MiniProjects=window.MiniProjects||Object.create(null);
window.MiniKit=(()=>{
  'use strict';
  // Material references for the research desk and the portfolio instrument.
  // Color Hunt · https://colorhunt.co/palette/fff8f3f7e7dc758694405d72
  // The two models use these same swatches and fixed tints. The timeline,
  // flat covers, data visualisations in the demos and other pieces are separate.
  const palette=(()=>{
    const porcelain='#FFF8F3',linen='#F7E7DC',steel='#758694',slate='#405D72';
    const paper='#EFEDE7',ink='#141414'; // original portfolio neutrals
    // Mix paint in sRGB before Three converts the swatch to linear light.
    function mix(a,b,f){
      return '#'+[1,3,5].map(i=>{
        const byte=s=>parseInt(s.slice(i,i+2),16);
        return Math.round(byte(a)*(1-f)+byte(b)*f).toString(16).padStart(2,'0');
      }).join('');
    }
    const pearl=mix(porcelain,steel,.12),silver=mix(paper,steel,.24);
    const fog=mix(paper,steel,.45),alloy=mix(steel,paper,.25);
    const graphite=mix(slate,ink,.62),midnight=mix(slate,ink,.83);
    const denim=mix(slate,ink,.32),lead=mix(steel,ink,.32);
    const flax=mix(linen,steel,.32),ash=mix(linen,steel,.50);
    // The ingots and a few metal edges use a tint of the site's yellow.
    const champagne=mix(linen,'#F2C12E',.25),bronze=mix(champagne,ink,.32);
    return Object.freeze({porcelain,linen,steel,slate,paper,ink,pearl,silver,
      fog,alloy,graphite,midnight,denim,lead,flax,ash,champagne,bronze});
  })();

  let probe;
  function room(T) {
    if(probe) return probe;
    const w=256,h=128,data=new Uint16Array(w*h*4);
    const boxes=[
      [-.74,.58,.46,18,2.75,[1,.958,.911]],
      [.64,.75,-.31,19,3.2,[.8,.89,1]],
      [-.19,.35,-.9,33,2.6,[.91,.94,1]],
      [.85,.07,.48,120,2.9,[1,.889,.738]]
    ];
    for(let i=0;i<w*h;i++){
      const a=2*Math.PI*((i%w+.5)/w-.5), b=Math.PI*((Math.floor(i/w)+.5)/h-.5);
      const x=Math.cos(b)*Math.cos(a),y=Math.sin(b),z=Math.cos(b)*Math.sin(a);
      const light=[.158+.07*y,.16+.08*y,.17+.08*y];
      for(const [u,v,r,k,intensity,tint] of boxes) {
        const l=Math.pow(Math.max(0,(u*x+v*y+r*z)/Math.hypot(u,v,r)),k)*intensity;
        for(let j=0;j<3;j++)light[j]+=l*tint[j];
      }
      // Strip softboxes reflected by machined rims and glazed surfaces.
      const band=(q,m)=>Math.max(0,Math.min(1,(1-Math.abs(q))*m));
      const edge=band((y-.08)/.097,3)*band((x-.42)/.64,7)*(z<0?1.28:.09);
      const soft=band((x+.67)/.067,6)*band((y-.24)/.58,8)*(z>0?3.42:.26);
      light[0]+=edge+.85*soft;light[1]+=.98*edge+.9*soft;light[2]+=.91*edge+soft;
      for(let j=0;j<4;j++)data[i*4+j]=T.DataUtils.toHalfFloat(light[j]??1);
    }
    probe=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
    probe.mapping=T.EquirectangularReflectionMapping;
    probe.minFilter=probe.magFilter=T.LinearFilter;
    probe.needsUpdate=true;
    return probe;
  }
  // Tiled, deterministic microstructure. Pack mineral speckle, mill lines,
  // cut wood and pressed leather in a single shared, mip-mapped 256 KiB atlas.
  let stock;
  function stockTexture(T){
    if(stock)return stock;
    const size=256,data=new Uint8Array(size*size*4),grain=new Float32Array(size*size);
    let seed=254582;
    function sample(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    for(let i=0;i<grain.length;i++)grain[i]=sample();
    const pick=(x,y)=>grain[(x&255)+((y&255)<<8)];
    const byte=v=>Math.max(0,Math.min(255,Math.round(v*255)));
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const s=x*.02454369261,t=y*.02454369261,p=4*(x+y*size);
      const fine=pick(x,y);
      data[p]=byte(.74*fine+.26*pick(x>>1,y>>1));
      const lines=pick(0,y)*.43+pick(x>>4,y)*.31+pick(x>>2,y)*.26;
      data[p+1]=byte(lines*.85+fine*.15);
      const arc=t+.038*Math.sin(s*2+1.8*Math.sin(t))+.021*Math.cos(s*3-t*2);
      const vane=.5+.5*Math.sin(arc*19+3.5*Math.sin(arc*3)+.31*Math.sin(arc*31));
      data[p+2]=byte(.25+.26*lines+.22*fine+.16*Math.cos(arc*9)+.14*Math.cos(arc*3)-.204*vane**7);
      let d1=9,d2=9;
      const u=x/8,v=y/8;
      for(let i=(x>>3)-1;i<=(x>>3)+1;i++)for(let j=(y>>3)-1;j<=(y>>3)+1;j++){
        const a=i&31,b=j&31,dx=i+.14+.72*pick(a,b)-u,dy=j+.14+.72*pick(a+32,b)-v;
        const d=dx*dx+dy*dy;
        if(d<d1){d2=d1;d1=d}else d2=Math.min(d,d2);
      }
      data[p+3]=byte(.3*fine+.13+.57*Math.min(1,(Math.sqrt(d2)-Math.sqrt(d1))*3.5));
    }
    stock=new T.DataTexture(data,size,size,T.RGBAFormat);
    stock.wrapS=stock.wrapT=T.RepeatWrapping;stock.magFilter=T.LinearFilter;
    stock.anisotropy=2;stock.minFilter=T.LinearMipmapLinearFilter;
    stock.generateMipmaps=true;stock.needsUpdate=true;return stock;
  }
  const finishes={
    // channel, repeats/unit, albedo variation, roughness variation, normal slope
    stone:    [0,.48,.235,.19,.0025],
    paper:    [0,.39,.136,.13,.0017],
    matte:    [0,.68,.184,.24,.0019],
    lacquer:  [0,.52,.075,.14,.0009],
    porcelain:[0,.59,.024,.07,.0004],
    brushed:  [1,.40,.37,.34,.0017],
    wood:     [2,.31,.72,.25,.0019],
    leather:  [3,.42,.38,.24,.004]
  };
  function surface(m,finish){m.userData.finish=finish;return m}
  function finishMaterial(T,m){
    if(m.userData.finished||m.transparent||!m.isMeshStandardMaterial)return;
    const finish=m.userData.finish||(m.metalness>.44?'brushed':m.roughness<.21?'glass':m.roughness>.51?'matte':'lacquer');
    if(!finishes[finish])return;
    const [channel,scale,contrast,rough,bump]=finishes[finish], mask=[0,0,0,0];
    mask[channel]=1;
    m.userData.finished=true;
    m.customProgramCacheKey=()=>'atelier-1';
    m.onBeforeCompile=shader=>{
      shader.uniforms.uStock={value:stockTexture(T)};
      shader.uniforms.uGrain={value:new T.Vector4(...mask)};
      shader.uniforms.uFinish={value:new T.Vector4(scale,contrast,rough,bump)};
      shader.vertexShader='varying vec3 vPiece, vAxis;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vPiece=position;
        vAxis=normal;
      `);
      // Object-space projection lets the grain turn with the prop. The texture
      // on a dial, a drawer or a key never swims when the camera moves.
      shader.fragmentShader='uniform sampler2D uStock; uniform vec4 uGrain,uFinish; varying vec3 vPiece,vAxis;\n'+shader.fragmentShader
        .replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          vec3 w=abs(vAxis); w*=w; w*=w; w/=max(dot(w,vec3(1.)),.001);
          vec3 uvp=vPiece*uFinish.x;
          vec4 fiber=w.x*texture2D(uStock,uvp.zy)+w.y*texture2D(uStock,uvp.xz)+w.z*texture2D(uStock,uvp.xy);
          float relief=dot(fiber,uGrain)-.5;
          diffuseColor.rgb*=1.+relief*uFinish.y;
          roughnessFactor=clamp(roughnessFactor+relief*uFinish.z,.09,1.);
        `)
        .replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          vec3 dpdx=dFdx(-vViewPosition),dpdy=dFdy(-vViewPosition);
          vec3 sx=cross(dpdy,normal),sy=cross(normal,dpdx);
          float det=dot(dpdx,sx);
          vec3 detail=(sx*dFdx(relief)+sy*dFdy(relief))*(uFinish.w*sign(det)/max(.000002,abs(det)));
          normal=normalize(normal-clamp(detail,vec3(-.156),vec3(.156)));
        `);
    };
  }
  function configure(renderer){
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=window.THREE.PCFShadowMap;
  }
  function prepare(T,model,key){
    const scene=model.scene,materials=new Set();
    let lamp;
    scene.traverse(o=>{
      if(o.name==='Studio key')lamp=o;
      if(!o.isMesh)return;
      const list=Array.isArray(o.material)?o.material:[o.material];
      for(const m of list)materials.add(m);
      if(!list.some(m=>m.isMeshStandardMaterial&&!m.transparent))return;
      o.castShadow=o.userData.shadow!==false;
      o.receiveShadow=true;
    });
    for(const m of materials)finishMaterial(T,m);
    if(!lamp)return;
    lamp.castShadow=true;const s=lamp.shadow;
    const size=matchMedia('(max-width:700px)').matches||document.documentElement.classList.contains('timeline-monitor')?768:1152;
    s.mapSize.set(size,size);
    Object.assign(s.camera,{left:-6.62,right:6.62,top:6.35,bottom:-6.35,near:2,far:22});
    s.camera.updateProjectionMatrix();
    s.bias=-.00021;s.normalBias=.017;s.radius=2.26*size/1152;
    const previous=model.dispose;
    model.dispose=()=>{s.dispose();previous?.()};
  }

  // The top surface is y = 0. A continuous lathed edge keeps the highlight
  // intact where a milled corner meets a straight run of the rim.
  function slab(T,w,d,h,r,b){
    const vertices=[], normals=[], index=[];
    const rings=[], steps=12, n=4*(steps+1);
    function ring(y,offset,angle){
      const start=vertices.length/3;
      const flat=Math.cos(angle),ny=Math.sin(angle);
      for(let k=0;k<4;k++){
        const x=(k===1||k===2?-1:1)*(w*.5-r),z=(k>1?-1:1)*(d*.5-r);
        for(let i=0;i<=steps;i++){
          const a=(k+i/steps)*Math.PI*.5,c=Math.cos(a),s=Math.sin(a);
          vertices.push(x+c*(r-offset),y,z+s*(r-offset));
          normals.push(c*flat,ny,s*flat);
        }
      }
      if(start){
        for(let i=0;i<n;i++){
          const a=start+i, q=start+(i+1)%n;
          index.push(a-n,q-n,a, q-n,q,a);
        }
      }
      rings.push(start);
    }
    for(const sign of [1,-1])for(let j=0;j<=5;j++){
      const angle=Math.PI*(sign===1?5-j:-j)/10;
      ring((sign===1?-b:b-h)+b*Math.sin(angle),b*(1-Math.cos(angle)),angle);
    }
    for(const sign of [1,-1]){
      const c=vertices.length/3, f=sign===1?0:rings[rings.length-1];
      vertices.push(0,sign===1?0:-h,0);normals.push(0,sign,0);
      for(let i=0;i<n;i++){
        const a=f+i, q=f+(i+1)%n;
        if(sign===1)index.push(c,q,a);else index.push(c,a,q);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geo.setIndex(index);
    return geo;
  }
  const editions={
    colab:['01','COLAB'],gyn:['02','GYN RESEARCH'],chunks:['03','CHUNKS'],
    portfolio:['04','PORTFOLIO'],anno:['05','ANNO'],vivid:['06','VIVIDXPERIENCE'],
    whisper:['07','WHISPER FIELD'],investment:['08','INVESTMENT']
  };
  // A shadow is inset below the perimeter, so it follows the diorama through
  // a full turn and doesn't draw a grey outline around the objects above.
  function bed(T,w,d){
    const map=document.createElement('canvas');map.width=768;map.height=448;
    const c=map.getContext('2d'),W=w+2.72,D=d+2.48;
    c.scale(map.width/W,map.height/D);
    c.shadowOffsetX=2*map.width;
    for(const [dx,dz,blur,opacity,inset] of [[.17,-.09,.43,.21,.04],[.048,.012,.143,.31,.104],[0,0,.046,.47,.161]]){
      c.beginPath();c.roundRect(1.36+dx+inset-2*W,1.24+dz+inset,w-2*inset,d-2*inset,.426-inset);
      c.shadowBlur=map.width*blur/W;c.shadowColor='rgba(27,23,16,'+opacity+')';
      c.fillStyle='#201d18';c.fill();
    }
    const tex=new T.CanvasTexture(map);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const shadow=new T.Mesh(new T.PlaneGeometry(W,D),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));
    shadow.name='Table contact';shadow.rotation.x=-Math.PI/2;shadow.position.y=-.536;shadow.renderOrder=-3;
    return shadow;
  }
  function pedestal(T,scene,id,top=0xc5c1b7,w=10.4,d=6.4,enamel){
    const root=new T.Group();root.name='Edition base';scene.add(root);
    const put=(g,m,x,y,z)=>{
      const o=new T.Mesh(g,m);root.add(o);o.position.set(x,y,z);return o;
    };
    const std=(color,roughness,metalness,finish)=>surface(new T.MeshStandardMaterial({color,roughness,metalness}),finish);
    const brass=std(0xc9b391,.28,.77,'brushed'), ink=std(0x272726,.38,.32,'lacquer');
    const rubber=std(0x292826,.75,.04,'matte'), satin=std(0xd2c5aa,.3,.62,'brushed');
    const layer=(inset,height,y,r,b,m)=>put(slab(T,w-inset,d-inset,height,r,b),m,0,y,0);
    layer(0,.156,0,.452,.041,std(top,.55,.09,'stone'));
    layer(.043,.027,-.155,.429,.009,brass);
    layer(.119,.031,-.181,.39,.006,rubber);
    layer(.059,.249,-.209,.424,.039,ink);
    layer(.164,.026,-.457,.37,.009,brass);
    layer(.327,.053,-.482,.305,.017,rubber);
    root.add(bed(T,w,d));
    const [number,name]=editions[id];
    const width=1.106+name.length*.116, z=d/2, y=-.295;
    const badge=(a,h,depth,m,at)=>put(new T.RoundedBoxGeometry(a,h,depth,3,.025),m,0,y,at);
    badge(width+.053,.327,.065,rubber,z-.026);
    badge(width,.294,.05,satin,z+.021);
    // Screen-print the number and stamp the enamel square.
    const label=document.createElement('canvas');label.height=112;label.width=Math.round(width*400);
    const c=label.getContext('2d');c.scale(400,400);c.translate(width/2,.14);c.textBaseline='middle';
    const word=number+'   '+name;
    c.scale(.001,.001);c.font='680 143px "Inter Tight",Arial,sans-serif';c.letterSpacing='13px';
    c.fillStyle='#24231f';c.textAlign='center';c.fillText(word,69,5,1000*(width-.635));
    c.fillStyle=enamel||(['colab','anno','vivid','whisper'].includes(id)?'#2247c9':'#d9412c');
    c.fillRect(-width*500+277,-51,99,99);
    const lettering=new T.CanvasTexture(label);
    lettering.colorSpace=T.SRGBColorSpace;lettering.anisotropy=8;
    put(new T.PlaneGeometry(width,.28),new T.MeshBasicMaterial({map:lettering,transparent:true,depthWrite:false,toneMapped:false}),0,y,z+.047);
    for(const side of [-1,1]){
      const x=side*(width/2-.13);
      const stud=put(new T.CylinderGeometry(.043,.052,.016,18),brass,x,y,z+.049);
      stud.rotation.x=Math.PI/2;
      put(new T.BoxGeometry(.067,.011,.005),ink,x,y,z+.058).rotation.z=side*.54;
    }
    return root;
  }

  function studio(T,opts={}){
    const {id,top,yaw=-.39,elevation=.43,span=13.1,target=1.64}=opts;
    const scene=new T.Scene(), camera=new T.OrthographicCamera(-span/2,span/2,span/3.1,-span/3.1,.05,100);
    const add=(p,o,x=0,y=0,z=0)=>{(p||scene).add(o);o.position.set(x,y,z);return o};
    const stage=add(scene,new T.Group());
    const group=(p=stage,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z);
    const mat=(color,roughness=.4,metalness=.1,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
    const flat=(color,extra={})=>new T.MeshBasicMaterial({color,...extra});
    const mesh=(p,m,g,x=0,y=0,z=0)=>add(p,new T.Mesh(g,m),x,y,z);
    function box(p,m,x,y,z,w,h,d,r=0,n=2){
      const g=r>0?new T.RoundedBoxGeometry(w,h,d,n,Math.min(r,Math.min(w,h,d)/2)):new T.BoxGeometry(w,h,d);
      return mesh(p,m,g,x,y,z);
    }
    function ball(p,m,x,y,z,rx,ry=rx,rz=rx,n=20){
      const o=mesh(p,m,new T.SphereGeometry(1,n,Math.max(6,Math.ceil(n*.65))),x,y,z);
      o.scale.set(rx,ry,rz);return o;
    }
    const cylinder=(p,m,x,y,z,rt,rb,h,n=32)=>mesh(p,m,new T.CylinderGeometry(rt,rb,h,n),x,y,z);
    function tube(p,m,points,r=.04,n=20,k=8,closed=false){
      const c=new T.CatmullRomCurve3(points.map(pt=>pt.isVector3?pt:new T.Vector3(...pt)),closed);
      return mesh(p,m,new T.TubeGeometry(c,n,r,k,closed));
    }
    function texture(w,h,draw){
      const c=document.createElement('canvas');c.width=w;c.height=h;
      draw(c.getContext('2d'),w,h);const map=new T.CanvasTexture(c);
      map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;return map;
    }
    const print=(p,map,x,y,z,w,h)=>mesh(p,flat(0xffffff,{map,transparent:true,toneMapped:false,depthWrite:false}),new T.PlaneGeometry(w,h),x,y,z);
    let shade;
    function shadow(p,x,y,z,w,d,strength=.4){
      if(!shade)shade=texture(128,128,ctx=>{
        const grad=ctx.createRadialGradient(64,64,0,64,64,64);
        grad.addColorStop(0,'#080e1b');grad.addColorStop(.38,'rgba(9,14,26,.61)');grad.addColorStop(.77,'rgba(14,16,24,.095)');grad.addColorStop(1,'rgba(14,16,26,0)');
        ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
      });
      const o=print(p,shade,x,y,z,w,d);o.material.opacity=strength;o.rotation.x=-Math.PI/2;o.renderOrder=-1;return o;
    }
    function merge(parent){
      const batches=new Map();
      for(const o of parent.children){
        if(!o.isMesh||o.isInstancedMesh||!o.visible||o.children.length||!o.material.isMaterial||o.material.transparent||o.morphTargetInfluences)continue;
        const key=[o.material.uuid,...Object.keys(o.geometry.attributes).sort()].join('|');
        if(!batches.has(key))batches.set(key,[]);
        batches.get(key).push(o);
      }
      for(const members of batches.values()){
        if(members.length<2)continue;
        const geos=members.map(o=>{
          o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
          return g.applyMatrix4(o.matrix);
        });
        const g=T.mergeGeometries(geos,false);
        geos.forEach(geo=>geo.dispose());
        if(!g)continue;
        const batch=mesh(parent,members[0].material,g);
        batch.name=members[0].name;
        parent.remove(...members);
      }return parent;
    }
    scene.environment=room(T);
    const hemi=new T.HemisphereLight(0xfffdf6,0xb9b2ab,.52);
    scene.add(hemi);
    const key=add(scene,new T.DirectionalLight(0xfff6ea,2.03),-4.8,9,5.8);
    key.name='Studio key';
    const rim=add(scene,new T.DirectionalLight(0xe5edff,1.35),5.2,5.7,-5.5);
    const fill=add(scene,new T.DirectionalLight(0xf1f6ff,.24),4,.6,5);
    const plinth=pedestal(T,scene,id,top,10.4,6.4,opts.enamel);
    function view(o={}){
      const az=(o.yaw??yaw)+(o.x||0)*.045+(o.progress||0)*.18;
      const e=o.elevation??elevation,b=o.target??target,w=o.span??span;
      const dist=22*Math.cos(e);
      camera.position.set(dist*Math.sin(az),22*Math.sin(e)+b,dist*Math.cos(az));
      camera.lookAt(0,b,0);
      if(camera.right!==w/2){
        camera.left=-w/2;camera.right=w/2;camera.top=w/3.1;camera.bottom=-w/3.1;camera.updateProjectionMatrix();
      }
    }
    view();
    return {scene,stage,camera,plinth,view,mat,flat,mesh,box,group,ball,cylinder,tube,texture,print,shadow,merge,lights:{hemi,key,rim,fill}};
  }
  const root=new URL('../',document.currentScript.src || location.href);
  const revisions={
    'scenes/vivid.js':'eb08fa8358',
    'model/Vivid.glb':'72aef67a0d',
    'model/Vivid.glb.gz':'786a283d1b',
    'Assets/mini/vivid.webp':'764736ada2',
    'Assets/mini/thumb/vivid.webp':'ecd775cd90'
  };
  const asset=path=>{
    const embedded=window.StudioAssets?.[path];
    if(embedded)return embedded;
    const url=new URL(path,root);
    if(revisions[path]&&url.protocol!=='file:')url.searchParams.set('v',revisions[path]);
    return url.href;
  };
  // Both paths deliver the same GLB after decompression.
  // A small static host need not know how to compress GLB responses.
  async function loadModel(T,name){
    const loader=new T.GLTFLoader();
    const path='model/'+name+'.glb';
    if(location.protocol!=='file:'&&typeof DecompressionStream==='function'){
      try{
        const response=await fetch(asset(path+'.gz'));
        if(!response.ok)throw new Error('Model archive unavailable');
        const bytes=await response.arrayBuffer();
        // Some hosts decode gzip automatically based on Content-Encoding.
        const payload=new Uint8Array(bytes)[0]===0x1f
          ?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
          :bytes;
        return await loader.parseAsync(payload,'');
      }catch{
        // A blocked, corrupt or unsupported archive can use the original file.
      }
    }
    return loader.loadAsync(asset(path));
  }
  return {studio,room,asset,loadModel,configure,prepare,pedestal,surface,slab,palette};
})();
