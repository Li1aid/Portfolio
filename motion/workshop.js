/* A single transferable surface follows the closest physical object.
   The model inspector keeps its own controls and continues to use Gallery. */
'use strict';
window.AYWorkshop=function({cards,ids,wake}){
  const file=location.protocol==='file:';
  if(!window.Worker||!window.OffscreenCanvas||!window.createImageBitmap||
     file&&!document.documentElement.hasAttribute('data-portable'))return null;
  const canvas=document.createElement('canvas');
  canvas.className='f-live';canvas.setAttribute('aria-hidden','true');
  const transfer=canvas.getContext('bitmaprenderer');
  const paint=transfer?null:canvas.getContext('2d');
  if(!transfer&&!paint)return null;
  const scripts=new Map();
  function include(file){
    if(!scripts.has(file))scripts.set(file,new Promise((resolve,reject)=>{
      const tag=document.createElement('script');tag.src=MiniKit.asset(file);
      tag.onload=resolve;tag.onerror=reject;document.head.append(tag);
    }));
    return scripts.get(file);
  }
  async function localAssets(key){
    const assets={};
    const binary={anno:'ANNO',vivid:'Vivid'}[key];
    if(binary){
      const name='model/'+binary+'.glb';
      if(!window.StudioAssets?.[name])await include(name+'.js');
      assets[name]=window.StudioAssets[name];
    }
    if(key==='colab'){
      const name='Assets/classroom/kookaburra.webp';
      if(!window.StudioAssets?.[name])await include('Assets/classroom/offline.js');
      const photo=new Image();photo.src=window.StudioAssets[name];
      await photo.decode();
      assets[name]=await createImageBitmap(photo);
    }
    return assets;
  }
  let worker,loading,active=-1,token=0,width=0,unavailable=false;
  const blocked=new Set();
  let lastPointer='',raf=0,cleanup=0,view;
  function clear(){
    if(active>=0)cards[active].art.classList.remove('f-lit');
    cancelAnimationFrame(raf);raf=0;
    clearTimeout(cleanup);
    cleanup=setTimeout(()=>canvas.remove(),245);
    active=-1;token++;lastPointer='';
  }
  function sleep(){
    if(active===-1)return;
    clear();worker?.postMessage({type:'sleep'});
  }
  function stop(){
    unavailable=true;clear();
    if(worker){worker.terminate();worker=null}
    wake();
  }
  async function init(){
    let src=MiniKit.asset('motion/live-scene.js?v=3ee593e855');
    if(file){
      await include('motion/local-render.js');
      const header='self.AYSceneRoot='+JSON.stringify(src)+';\n';
      src=URL.createObjectURL(new Blob([header,window.AYLocalRenderer],{type:'text/javascript'}));
    }
    worker=new Worker(src,{name:'Portfolio miniatures'});
    if(file){
      const release=()=>URL.revokeObjectURL(src);
      worker.addEventListener('message',release,{once:true});
      worker.addEventListener('error',release,{once:true});
    }
    worker.onerror=e=>{e.preventDefault();stop()};
    worker.onmessage=({data})=>{
      if(data.type==='unsupported'){stop();return}
      if(data.type==='unavailable'){
        const index=ids.indexOf(data.key);
        blocked.add(index);if(active===index)sleep();wake();return;
      }
      if(data.type!=='frame')return;
      const {image}=data;
      if(data.token===token&&ids[active]===data.key){
        const view=cards[active].art;
        if(canvas.width!==image.width){canvas.width=image.width;canvas.height=image.height}
        if(transfer)transfer.transferFromImageBitmap(image);
        else{
          paint.clearRect(0,0,image.width,image.height);
          paint.drawImage(image,0,0);image.close();
        }
        if(canvas.parentElement!==view||!view.classList.contains('f-lit')&&!raf){
          clearTimeout(cleanup);
          view.append(canvas);
          // Establish the transparent first frame even when the worker
          // delivers its first image just ahead of the next animation tick.
          void getComputedStyle(canvas).opacity;
          raf=requestAnimationFrame(()=>{raf=0;if(canvas.parentElement===view)view.classList.add('f-lit')});
        }
      }else image.close();
      worker?.postMessage({type:'accept'});
    };
  }
  async function turnOn(i,w){
    clear();
    active=i;width=w;
    const id=token,key=ids[i];
    try{
      if(!loading)loading=init();
      const [,assets]=await Promise.all([loading,file?localAssets(key):undefined]);
      if(id!==token||!worker)return;
      worker.postMessage({type:'load',key,token,w,assets,view});
    }catch{stop()}
  }
  function present(i,w,dx,dy,progress,near){
    if(unavailable||blocked.has(i))return false;
    if(i<0){sleep();return true}
    const limit=(navigator.hardwareConcurrency||8)<6?850:1330;
    const target=Math.min(limit,Math.max(456,Math.round(w*devicePixelRatio*1.19)));
    if(i!==active||width!==target)turnOn(i,target);
    const angles=[dx,dy,progress].map(n=>Math.round(n*1000)/1000);
    const tag=angles.join('/')+near;
    if(lastPointer!==tag){
      lastPointer=tag;
      view={type:'orbit',x:angles[0],y:angles[1],progress:angles[2],near};
      worker?.postMessage(view);
    }
    return true;
  }
  return {present,sleep};
};
