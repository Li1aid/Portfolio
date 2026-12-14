/* Live home miniature. Isolate construction, GL compilation and grain
   generation from the scroll loop. Reuse the case study geometry and lights. */
'use strict';
self.window=self;
const known=new Set(['lightwell','colab','gyn','chunks','portfolio']);
const models=new Map(),loading=new Map();
let target=null,buffer,renderer,prior,then=0,elapsed=0,shadow=0;
let animation=0,waiting=false,x=0,y=0,distance=0,awakeUntil=0;
let view={x:0,y:0,progress:0,near:false};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function release(model){
  const materials=new Set(),textures=new Set(),meshes=new Set();
  model.scene.traverse(o=>{
    if(o.geometry&&!o.isSprite)meshes.add(o.geometry);
    if(o.material)for(const m of [].concat(o.material))materials.add(m);
    if(o.isInstancedMesh)o.dispose();
  });
  materials.forEach(m=>{
    for(const v of Object.values(m))if(v?.isTexture)textures.add(v);
    m.dispose();
  });
  meshes.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());
  const env=model.scene.environment;
  if(env&&env!==MiniKit.room(THREE))env.dispose();
  model.dispose?.();
}
function trim(){
  while(models.size>2){
    const id=[...models.keys()].find(key=>key!==target?.key);
    if(!id)return;
    const entry=models.get(id);models.delete(id);
    if(entry===prior)prior=null;
    release(entry);
  }
}
function start(){
  if(!self.THREE)importScripts('../vendor/three.min.js','../scenes/kit.js?v=ae3ab01762');
  buffer=new OffscreenCanvas(64,40);
  const gl=buffer.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl)throw Error('No worker WebGL context');
  renderer=new THREE.WebGLRenderer({canvas:buffer,context:gl,alpha:true,antialias:true});
  MiniKit.configure(renderer);
  renderer.shadowMap.autoUpdate=false;
  renderer.setClearColor(0,0);
  buffer.addEventListener('webglcontextlost',()=>postMessage({type:'unsupported'}));
  if(self.fonts&&self.FontFace){
    const font=new FontFace('Inter Tight','url('+JSON.stringify(MiniKit.asset('vendor/inter-tight-latin-wght-normal.woff2'))+')',{weight:'100 900'});
    fonts.add(font);font.load().catch(()=>{});
  }
}
async function build(key,assets){
  if(assets)self.StudioAssets=Object.assign(self.StudioAssets||{},assets);
  if(!renderer)start();
  if(key==='lightwell'&&!window.orielBinary&&self.DecompressionStream)
    importScripts(MiniKit.asset('fly-through/assets/oriel.js'));
  // The worker has its own global scope. Use the homepage's actual cuts
  // before constructing the monitor, even if no inspector has opened.
  if(key==='portfolio'&&!self.AYTypeCuts)importScripts(MiniKit.asset('motion/outline.js'));
  if(!self.MiniProjects[key])importScripts(MiniKit.asset('scenes/'+key+'.js'));
  if(self.fonts?.ready)await fonts.ready;
  const model=await self.MiniProjects[key](THREE,MiniKit);
  MiniKit.prepare(THREE,model,key);
  models.set(key,model);trim();
}
function failed(key,e){
  postMessage({type:renderer?'unavailable':'unsupported',key,message:String(e?.message||e).slice(0,180)});
}
function schedule(){
  if(!animation&&!waiting&&target&&models.has(target.key)){
    const model=models.get(target.key);
    const still=Math.abs(view.x-x)+Math.abs(view.y-y)+Math.abs(view.progress-distance)<.001;
    if(model===prior&&model.animated&&!model.animated()&&still&&performance.now()>awakeUntil)return;
    const delay=clamp(1000/32-(performance.now()-then),0,32);
    animation=setTimeout(render,delay);
  }
}
function render(){
  animation=0;
  if(waiting||!target||!models.has(target.key))return;
  const {key,w,token}=target;
  try{
    const model=models.get(key);
    const fresh=model!==prior;
    if(fresh){
      prior=model;then=0;elapsed=0;shadow=-100;distance=x=y=0;
      awakeUntil=performance.now()+1180;
      models.delete(key);models.set(key,model);
    }
    const now=performance.now(),dt=then?Math.min(.065,(now-then)/1000):.016;
    then=now;elapsed+=dt;
    const k=1-Math.exp(-dt*10.72);
    x+=(view.x-x)*k;y+=(view.y-y)*k;distance+=(view.progress-distance)*k;
    if(buffer.width!==w)renderer.setSize(w,Math.round(w/1.55),false);
    model.update({time:elapsed,dt,x,y,progress:distance,near:view.near,action:'home',reveal:1,overview:0,still:false});
    if(now-shadow>68||fresh){
      renderer.shadowMap.needsUpdate=true;shadow=now;
    }
    renderer.render(model.scene,model.camera);
    const image=buffer.transferToImageBitmap();
    waiting=true;
    postMessage({type:'frame',token,key,image},[image]);
  }catch(e){target=null;failed(key,e)}
}
self.onmessage=({data:m})=>{
  if(m.type==='accept'){waiting=false;schedule();return}
  if(m.type==='orbit'){
    if(m.near!==view.near)awakeUntil=performance.now()+1250;
    view=m;
    schedule();return;
  }
  if(m.type==='sleep'){target=null;return}
  if(m.type!=='load'||!known.has(m.key))return;
  target=m;view=m.view||{x:0,y:0,progress:0,near:false};
  awakeUntil=performance.now()+1180;
  if(models.has(m.key)){schedule();return}
  if(loading.has(m.key))return;
  const key=m.key;
  loading.set(key,build(key,m.assets).catch(error=>failed(key,error))
    .finally(()=>{loading.delete(key);schedule()}));
};
