/* One WebGL context shared by the timeline, case studies and inspector.
   Always show the same miniature, including during loading or context loss. */
const Gallery=(()=>{
  'use strict';
  const keys=['start','chunks','lightwell','colab','gyn','portfolio','contact'];
  const projects=new Set(keys.slice(1,-1));
  const monitor=!document.documentElement.classList.contains('motion-site')&&window!==parent&&new URLSearchParams(location.search).get('view')==='timeline';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=n=>clamp(n)**2*(3-2*clamp(n));
  const canvas=document.createElement('canvas');
  canvas.id='miniature';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');
  const cache=new Map(),pending=new Map(),failed=new Set(),activity=new EventTarget();
  const notify=()=>activity.dispatchEvent(new Event('update'));
  let renderer,blocked=false,lost=false,drag=null,angle=0,x=0,y=0,tx=0,ty=0,near=false,pauseUntil=0,skip=null;
  let current,frame=0,last=0,seen=true,active=true,elapsed=0,action='home',surface,progress=0,reveal=1;
  let orbitRotation,up;
  const direction=n=>Math.atan2(Math.sin(n),Math.cos(n));
  let engine;
  function loadEngine(){
    if(!engine)engine=(window.THREE?Promise.resolve():script('vendor/three.min.js'))
      .then(()=>{
        if(!window.THREE)throw Error('Renderer unavailable');
        const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
        if(!gl){blocked=true;return}
        renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
        orbitRotation=new THREE.Quaternion();
        up=new THREE.Vector3(0,1,0);
        MiniKit.configure(renderer);
        // A camera orbit alone does not move a shadow in world space.
        renderer.shadowMap.autoUpdate=false;
        renderer.setClearColor(0,0);
      }).catch(error=>{engine=null;throw error});
    return engine;
  }
  function script(src){
    return new Promise((ok,err)=>{
      const s=document.createElement('script');s.src=MiniKit.asset(src);
      s.onload=ok;s.onerror=err;document.head.append(s);
    });
  }
  async function fetchScript(key){
    if(window.MiniProjects?.[key])return;
    // Local HTML can load scripts but browsers disallow fetch(file://…).
    const binary={anno:'ANNO',vivid:'Vivid'}[key];
    if(key==='colab'&&location.protocol==='file:')await script('Assets/classroom/offline.js');
    if(binary && location.protocol==='file:')await script('model/'+binary+'.glb.js');
    if(key==='lightwell'&&typeof DecompressionStream==='function'&&!window.orielBinary)
      await script('fly-through/assets/oriel.js');
    await script('scenes/'+key+'.js');
  }
  function dispose(entry){
    const mats=new Set(),maps=new Set(),geos=new Set();
    entry.scene.traverse(o=>{
      if(o.geometry&&!o.isSprite)geos.add(o.geometry);
      if(o.isInstancedMesh)o.dispose();
      if(o.material)for(const m of [].concat(o.material))mats.add(m);
    });
    for(const m of mats){
      for(const v of Object.values(m))if(v?.isTexture)maps.add(v);
      m.dispose();
    }
    geos.forEach(g=>g.dispose());maps.forEach(t=>t.dispose());
    const env=entry.scene.environment;
    if(env && env!==MiniKit.room(THREE))env.dispose();
    entry.dispose?.();
  }
  function trim(){
    const compact=constrained||monitor;
    const limit=compact?2:matchMedia('(max-width:700px)').matches?3:4;
    for(const [id,model] of cache){
      if(cache.size<=limit)break;
      if(model===current)continue;
      cache.delete(id);dispose(model);
    }
  }
  function prepare(key){
    return Promise.all([loadEngine(),fetchScript(key),document.fonts.load("600 18px 'Inter Tight'")]);
  }
  function request(key,retry=false){
    if(!projects.has(key)||blocked||lost||pending.has(key)||cache.has(key))return;
    if(retry)failed.delete(key);
    if(failed.has(key))return;
    const p=prepare(key)
      .then(async()=>{
        if(blocked||lost)return;
        const model=await window.MiniProjects[key](THREE,MiniKit);
        if(!model?.scene || !model?.camera || !model.actions?.length)throw Error('Incomplete scene '+key);
        MiniKit.prepare(THREE,model,key);
        model.key=key;
        cache.set(key,model);trim();
      })
      .catch(error=>{failed.add(key);console.warn('Keeping the rendered miniature for '+key,error)})
      .finally(()=>{pending.delete(key);notify()});
    pending.set(key,p);
  }
  function clearMotion(){
    if(drag)release();
    angle=0;x=0;y=0;tx=0;ty=0;near=false;
  }
  function setAction(id){
    clearMotion();action=id;invalidate();
  }
  function bind(key,area,feature){
    const next=cache.get(key);
    if(!next)return;
    if(current!==next){
      current=next;last=0;elapsed=0;shadowAt=-Infinity;clearMotion();
      canvas.dataset.model=key;
      cache.delete(key);cache.set(key,next);
    }
    if(area!==surface){clearMotion();surface=area}
    if(!last||action!==feature)wakeUntil=performance.now()+1350;
    action=feature||'home';
  }
  const constrained=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4;
  let scale=constrained?.82:1,targetWidth=0,targetLimit=0,slow=0,shadowAt=-Infinity,wakeUntil=0;
  function size(w,limit=2048){
    targetWidth=w;targetLimit=limit;
    const dpr=Math.min(2,(window.devicePixelRatio||1)*1.17);
    const res=Math.max(320,Math.round(Math.min(limit,w*dpr)*scale));
    if(canvas.width===res)return false;
    renderer.setSize(res,Math.round(res/1.55),false);
    return true;
  }
  // Only lower the pixel budget after sustained missed frames. A heavy one-off
  // shader compile or a tab returning to the foreground should not blur a scene.
  function pace(delta){
    if(!delta||delta>.18)return;
    if(delta>.052)slow=Math.min(9,slow+1);
    else slow=Math.max(0,slow-.5);
    if(slow>=9&&scale>.68){
      scale=Math.max(.67,scale*.82);slow=0;
      size(targetWidth,targetLimit);
    }
  }
  function release(e){
    if(!drag||(e&&e.pointerId!==drag.id))return;
    if(drag.moved){
      angle=direction(angle);skip=drag.el;
      const owner=skip;setTimeout(()=>{if(skip===owner)skip=null},450);
    }
    drag.el.classList.remove('turning');
    pauseUntil=performance.now()+720;
    drag=null;
  }
  function reset(){
    cancelAnimationFrame(frame);frame=0;clearMotion();canvas.hidden=true;
    surface=null;current=null;last=0;
  }
  function available(){
    return current&&!canvas.hidden&&!document.hidden&&active&&seen&&!lost&&!blocked;
  }
  function moving(){
    return drag||Math.abs(tx-x)+Math.abs(ty-y)>.01||action==='home'&&Math.abs(angle)>.001;
  }
  function schedule(){
    if(frame||!available()||reduced.matches)return;
    // The read-only timeline inside the editing desk advances via display().
    // Paused instruments are woken by actions, drag and prototype edits.
    if((monitor||current.animated&&!current.animated())&&!moving()&&performance.now()>=wakeUntil)return;
    frame=requestAnimationFrame(t=>{frame=0;render(t)});
  }
  function invalidate(){
    if(!available())return;
    wakeUntil=performance.now()+1350;
    if(reduced.matches)render(performance.now(),true);
    else schedule();
  }
  function render(now,force=false){
    if(!available())return;
    const still=reduced.matches,home=action==='home';
    const dt=last?Math.max(0,(now-last)/1000):0;
    if(!force&&last&&dt<(moving()?.013:.030)){schedule();return}
    if(!force)pace(dt);
    const delta=Math.min(.072,dt);
    last=now;elapsed+=delta;
    if(home && !drag && !still && now>pauseUntil){
      angle*=Math.exp(-delta*4.65);
      if(Math.abs(angle)<.001)angle=0;
    }
    const blend=1-Math.exp(-delta*10.7);x+=(tx-x)*blend;y+=(ty-y)*blend;
    const {scene,camera,key}=current;
    try{
      // Move from the detail to the whole object as its far side comes into
      // view. Preserve the active mechanism and return to it on the next turn.
      const sweep=Math.abs(direction(angle));
      const overview=key==='vivid'?0:ease((sweep-.33)/1.4);
      current.update({time:still?1.5:elapsed,dt:delta,x:still?0:x,y:still?0:y,near:near&&!still,
        progress:home&&!still?progress:0,reveal,action,still,overview});
      // Orbit the entire miniature around its vertical axis, maintaining the lights.
      if(angle){
        orbitRotation.setFromAxisAngle(up,-angle);
        const pivot=current.orbitCenter;
        if(pivot)camera.position.sub(pivot);
        camera.position.applyQuaternion(orbitRotation);
        if(pivot)camera.position.add(pivot);
        camera.quaternion.premultiply(orbitRotation);
      }
      // Keep the top edge, the plinth and any extended parts inside the
      // same frame, including when freely turning a close-up.
      const turn=ease(sweep*1.8);
      const margin=({tray:.055,band:.012,pulse:.047,reading:.005,cowboy:.04})[action]||0;
      const pullback=action==='tray'?.253:action==='reading'?.225:.158;
      const close=(1-margin)*(1-pullback*turn);
      const zoom=close+overview*(.847+.072*Math.cos(sweep)**2-close);
      if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
      if(force||now-shadowAt>=(scale<.9?96:63)){
        renderer.shadowMap.needsUpdate=true;
        shadowAt=now;
      }
      renderer.render(scene,camera);
    }catch(err){
      const failedModel=current;
      failed.add(key);cache.delete(key);reset();dispose(failedModel);notify();
      console.warn('Keeping the rendered miniature for '+key,err);return;
    }
    schedule();
  }
  function display(w,p=0,mix=1,limit){
    if(!current || blocked||lost)return;
    progress=p;reveal=mix;
    const first=size(w,limit)||canvas.hidden||!last;
    canvas.hidden=false;
    // Timeline layout already runs in RAF. Do not draw twice at the same timestamp.
    render(performance.now(),first||reduced.matches);
  }
  // Copy during the render turn, before WebGL releases the drawing buffer.
  // Transitions use a transparent layer. A project can paint its own
  // background when exporting a still at native resolution.
  function snapshot(layerWidth=0,backdrop=null){
    if(!current||canvas.hidden||lost||blocked||document.hidden||!seen)return;
    const w=canvas.width,h=canvas.height;
    const res=Math.round(Math.min(layerWidth,constrained?720:1180));
    try{
      if(res>w)renderer.setSize(res,Math.round(res/1.55),false);
      render(performance.now(),true);
      const card=document.createElement('canvas');
      card.width=canvas.width;card.height=canvas.height;
      const ctx=card.getContext('2d');
      if(!layerWidth){
        if(backdrop)backdrop(ctx,card.width,card.height);
        else{ctx.fillStyle='#efede7';ctx.fillRect(0,0,card.width,card.height)}
      }
      ctx.drawImage(canvas,0,0);
      return layerWidth?card:card.toDataURL('image/png');
    }finally{
      if(res>w)renderer.setSize(w,h,false);
    }
  }
  function orbit(dir){
    angle=direction(angle+dir*Math.PI/8);pauseUntil=performance.now()+1100;render(performance.now(),true);
  }
  addEventListener('pointerdown',e=>{
    if(!surface||surface.hasAttribute('data-pan')||surface.classList.contains('zoomed')||canvas.hidden||!e.isPrimary||e.button!==0||reveal<.71||!surface.contains(e.target))return;
    skip=null;
    drag={el:surface,from:e.clientX,y:e.clientY,id:e.pointerId,base:angle,moved:false};
  });
  addEventListener('pointermove',e=>{
    if(!surface||canvas.hidden||!current)return;
    if(surface.classList.contains('zoomed')){near=false;tx=ty=0;return}
    if(!drag&&!near&&!surface.contains(e.target))return;
    const b=canvas.getBoundingClientRect();
    if(b.width<1)return;
    if(drag&&drag.id===e.pointerId){
      const dx=e.clientX-drag.from;
      if(!drag.moved&&Math.abs(dx)>6&&Math.abs(dx)>Math.abs(e.clientY-drag.y)){
        drag.moved=true;
        if(drag.el.isConnected && e.buttons)drag.el.setPointerCapture(e.pointerId);
        drag.el.classList.add('turning');
      }
      if(drag.moved){
        angle=(drag.base+dx/b.width*Math.PI*1.65)%(Math.PI*2);
        if(reduced.matches)render(performance.now(),true);else schedule();
        return;
      }
    }
    const wasNear=near;
    near=e.clientX>b.left&&e.clientX<b.right&&e.clientY>b.top&&e.clientY<b.bottom;
    tx=near?clamp((e.clientX-b.left)/b.width)*2-1:0;
    ty=near?1-clamp((e.clientY-b.top)/b.height)*2:0;
    if(wasNear!==near)wakeUntil=performance.now()+1350;
    schedule();
  },{passive:true});
  addEventListener('pointerup',e=>{release(e);if(e.pointerType!=='mouse'){near=false;tx=ty=0}});
  addEventListener('pointercancel',e=>{release(e);near=false;tx=ty=0});
  function clearHover(){
    if(!near&&!tx&&!ty)return;
    near=false;tx=ty=0;schedule();
  }
  addEventListener('blur',()=>{release();clearHover()});
  document.addEventListener('pointerleave',clearHover);
  addEventListener('dragstart',e=>{if(drag)e.preventDefault()});
  addEventListener('click',e=>{
    if(e.detail&&skip?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();skip=null}
  },true);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;reset();notify()});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;notify()});
  document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)render(performance.now(),true)});
  reduced.addEventListener('change',()=>{clearMotion();render(performance.now(),true);notify()});
  function controls(nav,key,fn,selected){
    const m=cache.get(key);if(!m)return;
    nav.replaceChildren();
    for(const [id,label] of m.actions){
      const b=document.createElement('button');b.type='button';b.textContent=label;
      b.dataset.action=id;b.setAttribute('aria-pressed',String(id===selected));
      b.addEventListener('click',()=>{
        for(const btn of nav.children)btn.setAttribute('aria-pressed',String(b===btn));
        setAction(id);fn(id);
      });
      nav.append(b);
    }
  }
  function availability(key){
    return lost||blocked?'unavailable':failed.has(key)?'error':cache.has(key)?'ready':pending.has(key)?'pending':'idle';
  }
  return {canvas,keys,reduced,prepare,request,invalidate,availability,model:key=>cache.get(key),display,bind,reset,orbit,controls,setAction,snapshot,
    change:fn=>activity.addEventListener('update',fn),setVisible:v=>{
      if(v===seen)return;
      seen=v;last=0;
      if(v)render(performance.now(),true);
      else{cancelAnimationFrame(frame);frame=0}
    },
    playing:()=>active,play:v=>{active=v;if(v){last=0;render(performance.now(),true)}}};
})();
