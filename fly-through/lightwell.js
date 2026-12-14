/* Lightwell. The native scroll position is the playhead when the film isn't playing. */
(()=>{
  'use strict';
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const stage=$('.stage'), span=$('.sequence'), room=$('#studio'), canvas=$('#oriel');
  const film=$('#film'), track=$('#track'), screen=$('.screen'), plate=$('#plate');
  const intro=$('.intro'), playback=$('.screen-ui'), controls=$('.object-ui');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const handheld=document.documentElement.classList.contains('phone-site');
  const stacked=matchMedia('(max-aspect-ratio:1/1),(max-width:700px) and (min-height:501px)');
  const constrained=!!navigator.connection?.saveData;
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const mix=(a,b,u)=>a+(b-a)*u;
  const smooth=(lo,hi,x)=>{const u=clamp((x-lo)/(hi-lo));return u*u*(3-2*u)};
  const css=(el,key,value)=>{if(el.style.getPropertyValue(key)!==String(value))el.style.setProperty(key,value)};
  const setText=(e,t)=>{if(e.textContent!==t)e.textContent=t};
  const label=(el,t)=>{el.setAttribute('aria-label',t);el.title=t};
  const icon=(el,name)=>el.querySelector('use').setAttribute('href','#'+name);
  const byId=id=>document.getElementById(id);
  const translatables=all('[data-zh]').map(el=>[el,el.textContent]);
  const t=(en,cn)=>zh?cn:en;
  let zh=false;
  let width=0,height=0,screenH=0,frameH=0,framingX=0,framingY=0;
  let focus,arrival,lampStart,parts,end,at=0,section,chapter,progress=0;
  let renderId=0,travelId=0,playing=false,playId=0,waitTimer;
  let movieStarted=false,movieFailed=false,goalFrame=0,studio=null,preparing=false,failed=false;
  let filmRequest,playToken=0;
  let selectedParts=null,expanded=false;
  const settings={finish:0,power:true,wire:false,close:false};
  const cinema=$('#cinema');
  const steps=all('[data-section]');
  const heroImg=$('.opening img');
  // Match the clickable area to the two rendered compositions, including
  // the part of each image outside the viewport after object-fit: cover.
  function fitLampLink(){
    const hit=$('.lamp-link'),tall=matchMedia('(max-aspect-ratio:4/5)').matches;
    const [x,y,w,h,ratio]=tall?[.553,.399,.332,.31,.5]:[.747,.57,.158,.51,16/9];
    const [px,py]=getComputedStyle(heroImg).objectPosition.split(' ').map(v=>parseFloat(v)/100);
    const W=Math.max(width,height*ratio),H=W/ratio;
    hit.style.left=(W*x-(W-width)*px)+'px';
    hit.style.top=(H*y-(H-height)*py)+'px';
    hit.style.width=(W*w)+'px';
    hit.style.height=(H*h)+'px';
  }
  const appendScript=path=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.onload=resolve;script.onerror=reject;
    script.src=path;document.head.append(script);
  });
  const attr=(target,key,value)=>{
    if(target.getAttribute(key)!==String(value))target.setAttribute(key,value);
  };
  function recalc(){
    const rotating=handheld&&width&&width!==stage.clientWidth&&at<=end;
    width=stage.clientWidth;height=stage.clientHeight;
    if(!width||!height)return;
    fitLampLink();
    css(span,'--unit',height+'px');
    // The walkthrough and lamp share one scroll track measured in screens.
    if(rotating)goTo(at);
    const style=getComputedStyle(span),num=k=>Number(style.getPropertyValue('--'+k));
    focus=num('film');arrival=num('arrival');lampStart=num('lamp');parts=num('parts');end=num('end');
    screenH=Math.min(height*1.11,Math.max(height,width*9/16,0));
    css(stage,'--screen',screenH+'px');
    const portrait=stacked.matches;
    if(portrait){
      const panel=$('.control-panel');
      const space=panel.offsetTop;
      css(stage,'--panel-top',space+'px');
      css(stage,'--hint-bottom',(height-space-$('.control-panel h2').offsetHeight+5)+'px');
      const topGap=handheld?$('.mast').offsetHeight:Math.min(98,Math.max(57,height*.079));
      frameH=Math.max(140,Math.min((space-topGap-38)/.81,width*1.56,height*.64));
      framingX=width*.49;
      framingY=(space-28+topGap)/2;
    }else{
      frameH=Math.min(height*.89,width*.76);
      framingX=width*(width/height<1.4?.690:.664);
      framingY=height*.49;
    }
    redraw();
  }
  function queue(){if(!renderId)renderId=requestAnimationFrame(redraw)}
  function setChapter(active,nav){
    if(active!==chapter){
      stage.dataset.chapter=chapter=active;
      intro.inert=active!=='cover';
      playback.inert=active!=='walk';
      controls.inert=room.inert=active!=='lamp';
      canvas.tabIndex=active==='lamp'?0:-1;
    }
    if(nav!==section){
      section=nav;
      for(const link of steps){
        if(link.dataset.section===nav)link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
    }
  }
  function redraw(){
    renderId=0;
    if(!height||handheld&&stage.clientWidth!==width)return;
    at=Math.max(0,-span.getBoundingClientRect().top/height);
    const stills=at>end+.82,visible=at<end+1;
    $('.mast').classList.toggle('solid',at>end+.06);
    const compact=reduce.matches;
    const entrance=compact?+(at>=focus*.6):smooth(0,focus*.91,at);
    const transition=compact?+(at>arrival+.14):smooth(arrival+.015,arrival+.235,at);
    const reframe=compact?transition:smooth(arrival+.235,lampStart-.12,at);
    const modelUI=compact?reframe:smooth(arrival+.32,lampStart-.14,at);
    const filmUI=compact?entrance*(1-transition):smooth(focus*.34,focus*.99,at)*(1-smooth(arrival,arrival+.18,at));
    const coverUI=compact?1-entrance:1-smooth(.003,focus*.72,at);
    setChapter(!visible?'below':modelUI>.36?'lamp':entrance>.30?'walk':'cover',
      stills?'stills':transition>.64?'object':'film');
    css(stage,'--cut',(entrance*100).toFixed(3)+'%');
    css(stage,'--intro',coverUI.toFixed(4));
    css(stage,'--film-opacity',(1-transition).toFixed(4));
    css(stage,'--deck',filmUI.toFixed(4));
    css(stage,'--lamp-ui',modelUI.toFixed(4));
    if((at>.035&&at<arrival)&&!movieStarted&&(!compact||at>focus*.5))primeFilm();
    if((at>focus*.52&&at<end+1)&&!preparing)prepareModel();
    if(!playing){
      progress=clamp((at-focus)/(arrival-focus));
      if(at<arrival+.25&&movieStarted)seekFrame(progress);
    }
    screen.classList.toggle('landed',progress>=.998&&!playing||at>arrival);
    if(at<=arrival+.3)paintTrack(progress);
    const scale=mix(screenH,frameH,reframe), cx=mix(width*.5,framingX,reframe), cy=mix(height*.5,framingY,reframe);
    css(stage,'--frame',scale+'px');css(stage,'--cx',cx+'px');css(stage,'--cy',cy+'px');
    const portion=compact?+(at>parts-.26):smooth(lampStart+.17,parts-.12,at);
    const explode=selectedParts===null?portion:+selectedParts;
    if(expanded!==(explode>.5)){expanded=explode>.5;updateButtons()}
    studio?.update({...settings,visible:visible&&at>arrival-.30,explode,followScroll:selectedParts===null},
      {width,height,cx,cy,frameHeight:scale,mix:reframe,portrait:stacked.matches});
  }

  // Film playback advances only the pinned portion of the page. Any new scroll
  // gesture takes over immediately, with no wheel or touch events cancelled.
  function cameraAt(u){
    const q=.26*u+.74*u*u*(3-2*u);
    const x=-2.30-.80*Math.sin(Math.PI*q)+1.20*q,y=-9.24+5.26*q;
    const bearing=Math.atan2((-.74+.84*q)-x,(.12+.18*q)-y)*180/Math.PI;
    return [10*x,-10*y,bearing];
  }
  $('#route').setAttribute('d',Array.from({length:33},(_,i)=>{
    const [x,y]=cameraAt(i/32);return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);
  }).join(' '));
  function paintTrack(u){
    const [x,y,angle]=cameraAt(u);
    attr($('#pin'),'transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+') rotate('+angle.toFixed(2)+')');
    const val=String(Math.round(u*1000));
    if(track.value!==val)track.value=val;
    css($('.scrub'),'--pos',(u*100).toFixed(2)+'%');
    const stamp='0:'+String(Math.floor(u*10+.005)).padStart(2,'0');
    setText($('#elapsed'),stamp);
    attr(track,'aria-valuetext',stamp+' / 0:10');
  }
  function waiting(show){
    clearTimeout(waitTimer);
    const notice=$('#buffer');
    notice.hidden=true;
    if(show)waitTimer=setTimeout(()=>{
      setText(notice,t('Loading the film…','正在载入漫游…'));notice.hidden=false;
    },650);
  }
  const directFilm=()=>width<800||constrained?'assets/walk-720.mp4':'assets/walk.mp4';
  // A simple local server can answer 200 without accepting Range. A single
  // local Blob makes that response seekable. Normal hosting streams the MP4.
  async function mediaURL(url){
    if(location.protocol==='file:')return url;
    try{
      const info=await fetch(url,{method:'HEAD'});
      if(!info.ok||info.headers.get('accept-ranges')==='bytes')return url;
      const response=await fetch(url);
      if(response.ok)return URL.createObjectURL(await response.blob());
    }catch(_){/* Native playback is still available on a restricted host. */}
    return url;
  }
  function preloadLanding(){
    const landing=$('#landing');
    if(!landing.hasAttribute('src'))landing.src=landing.dataset.src;
  }
  function primeFilm(){
    if(movieStarted)return filmRequest;
    movieStarted=true;
    preloadLanding();
    waiting(true);
    filmRequest=mediaURL(directFilm()).then(src=>{
      film.preload='auto';film.src=src;film.load();
    });
    return filmRequest;
  }
  function seekFrame(u){
    goalFrame=Math.min(9.96,u*10);
    if(movieFailed||playing||film.seeking||film.readyState<1||!Number.isFinite(film.duration))return;
    if(Math.abs(goalFrame-film.currentTime)>.019){
      try{film.currentTime=goalFrame}catch(_){/* Metadata can arrive during a source change. */}
    }
  }
  film.addEventListener('loadedmetadata',()=>{if(!playing)seekFrame(progress)});
  film.addEventListener('seeked',()=>{
    if(!playing)seekFrame(progress);
    if(film.readyState>=2)film.classList.add('loaded');
    waiting(false);
  });
  film.addEventListener('loadeddata',()=>{film.classList.add('loaded');waiting(false)});
  film.addEventListener('waiting',()=>{if(playing)waiting(true)});
  film.addEventListener('playing',()=>waiting(false));
  film.addEventListener('error',()=>{
    movieFailed=true;stopFilm();film.classList.remove('loaded');
    const note=$('#buffer');
    setText(note,t('Try the full film or continue to the lamp.','可打开完整影片，或直接探索灯具。'));note.hidden=false;
  });
  function transportState(){
    const el=$('#run');
    icon(el,playing?'pause':'play');
    label(el,playing?t('Pause walkthrough','暂停漫游'):t('Play walkthrough','播放漫游'));
  }
  function goTo(y){scrollTo({top:Math.round(y*height),behavior:'instant'})}
  function stopFilm(){
    if(playing){playToken++;playing=false;cancelAnimationFrame(playId);film.pause();transportState();queue()}
    waiting(false);
  }
  function interrupt(){
    if(travelId){cancelAnimationFrame(travelId);travelId=0}
    if(playing)stopFilm();
  }
  function flyTo(target,duration){
    interrupt();
    if(reduce.matches||!duration){goTo(target);redraw();return}
    const from=scrollY/height,start=performance.now();
    function tick(now){
      const u=clamp((now-start)/duration);
      goTo(mix(from,target,smooth(0,1,u)));
      travelId=u<1?requestAnimationFrame(tick):0;
    }
    travelId=requestAnimationFrame(tick);
  }
  async function play(fromStart=false){
    interrupt();
    if(movieFailed){viewMovie();return}
    const token=++playToken;
    const loading=primeFilm();prepareModel();
    if(fromStart||progress>=.993)progress=0;
    playing=true;
    transportState();waiting(true);
    goTo(mix(focus,arrival,progress));redraw();
    await loading;
    if(!playing||token!==playToken)return;
    if(Math.abs(film.currentTime-progress*10)>.025)film.currentTime=progress*10;
    const animate=()=>{
      if(!playing)return;
      progress=clamp(film.currentTime/10);paintTrack(progress);
      const y=mix(focus,arrival,progress);
      if(Math.abs(scrollY-y*height)>.6)goTo(y);
      playId=requestAnimationFrame(animate);
    };
    try{
      await film.play();
      if(!playing||token!==playToken)return;
      waiting(false);film.classList.add('loaded');animate();
    }catch(err){
      if(playing&&token===playToken){stopFilm();viewMovie()}
    }
  }
  film.addEventListener('ended',()=>{
    if(!playing)return;
    stopFilm();progress=1;goTo(arrival);redraw();
    if(!reduce.matches)flyTo(lampStart,1200);
  });
  film.addEventListener('pause',()=>{if(playing&&!film.ended)stopFilm()});
  $('#launch').addEventListener('click',()=>play(true));
  $('#run').addEventListener('click',()=>playing?stopFilm():play());
  track.addEventListener('input',()=>{
    interrupt();primeFilm();progress=Number(track.value)/1000;
    goTo(mix(focus,arrival,progress));seekFrame(progress);paintTrack(progress);
  });
  function viewMovie(){
    interrupt();
    if(!cinema.getAttribute('src'))cinema.src='assets/walk.mp4';
    $('#movie').showModal();cinema.currentTime=0;cinema.play().catch(()=>{});
  }
  $('#full-film').addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    event.preventDefault();viewMovie();
  });
  $('#movie').addEventListener('close',()=>cinema.pause());
  for(const name of ['wheel','touchstart','pointerdown'])addEventListener(name,e=>{
    if(e.target.closest?.('#run,#launch,#full-film,.language,.menu'))return;
    if(name==='pointerdown'&&e.clientX<document.documentElement.clientWidth&&!e.target.closest?.('a,input'))return;
    interrupt();
  },{passive:true});
  addEventListener('keydown',e=>{
    if(e.target.matches('input,textarea,select')||$('dialog[open]'))return;
    if(e.key==='Escape'&& !$('#directory').hidden){toggleMenu(false);$('.menu').focus();return}
    if(e.code==='Space'&&!e.target.closest('a,button')&&chapter==='walk'){
      e.preventDefault();playing?stopFilm():play();return;
    }
    if(['ArrowUp','ArrowDown','PageUp','PageDown','End','Home',' ','Escape'].includes(e.key))interrupt();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()});
  $('#sun').addEventListener('click',()=>{stage.classList.toggle('evening');updateButtons()});

  // Load a single local Three.js context only near the interactive part.
  function note(message){
    const el=$('#load-note');el.hidden=!message;
    setText(el,message);requestAnimationFrame(recalc);
  }
  function unavailable(){
    failed=true;
    stage.classList.remove('ready');
    note(t('3D is unavailable. Open Dimensions for front, side and top views.','当前显示静帧。点「三视图与尺寸」可查看其他角度。'));
  }
  function ready(){
    failed=false;stage.classList.add('ready');
    note('');recalc();
  }
  async function prepareModel(){
    if(preparing)return;
    preparing=true;
    preloadLanding();
    plate.src='assets/pavilion.webp';
    $('#substitute').src=$('#substitute').dataset.src;
    const timer=setTimeout(()=>note(t('Loading the lamp…','正在载入灯具…')),1300);
    try{
      await Promise.all([appendScript('../vendor/three.min.js'),appendScript('assets/oriel.js'),
        appendScript('lamp.js'),plate.decode()]);
      studio=await window.orielStudio(canvas,room,()=>{
        Object.assign(settings,{close:false,wire:false});selectedParts=false;
        updateButtons();redraw();
      });
      canvas.addEventListener('webglcontextlost',unavailable);
      canvas.addEventListener('webglcontextrestored',ready);
      ready();
    }catch(_){unavailable()}
    finally{clearTimeout(timer)}
  }
  function updateButtons(){
    const night=stage.classList.contains('evening');
    stage.classList.toggle('magnified',settings.close);
    setText($('.line'),settings.wire?
      t('The web model has 60 separate meshes and 41,040 triangles.','网页模型包含 60 个独立网格，共 41,040 个三角面。'):
      expanded?t('Two sets of twenty fins open to reveal the opal core.','两组各二十片的灯罩向两侧展开，露出乳白色灯芯。'):
      t('Forty curved fins echo the timber screen at the entrance.','四十片弯曲的木片围合成灯罩，呼应展亭入口的木格栅。'));
    attr($('#sun'),'aria-pressed',night);
    icon($('#sun'),night?'day':'night');
    setText($('#sun span'),night?t('Day view','看日景'):t('Night view','看夜景'));
    for(const b of all('[data-finish]'))attr(b,'aria-pressed',+b.dataset.finish===settings.finish);
    attr($('#wire'),'aria-pressed',settings.wire);
    attr($('#split'),'aria-pressed',expanded);
    setText($('#split span'),expanded?t('Assemble','合起'):t('Explode','拆解'));
    attr($('#power'),'aria-pressed',settings.power);
    label($('#power'),settings.power?t('Switch light off','关灯'):t('Switch light on','开灯'));
    attr($('#zoom'),'aria-pressed',settings.close);
    label($('#zoom'),settings.close?t('Zoom out','缩小'):t('Zoom in','放大'));
    icon($('#zoom'),settings.close?'zoomout':'magnify');
    label($('#home'),t('Reset view','重置视角'));
  }
  function change(key,value){settings[key]=value;updateButtons();redraw()}
  for(const b of all('[data-finish]'))b.addEventListener('click',()=>{
    settings.wire=false;change('finish',+b.dataset.finish);
  });
  $('#split').addEventListener('click',()=>{
    selectedParts=!expanded;change('close',false);
  });
  $('#power').addEventListener('click',()=>{settings.wire=false;change('power',!settings.power)});
  $('#wire').addEventListener('click',()=>change('wire',!settings.wire));
  $('#zoom').addEventListener('click',()=>change('close',!settings.close));
  $('#home').addEventListener('click',()=>studio?.reset());


  const divider=$('#divide'), compare=$('.compare');
  let clay=false;
  function setCompare(){
    const v=Number(divider.value), b=clay?t('Clay','白模'):t('Night','夜景');
    const filename='assets/'+(clay?'clay-cover':'evening')+'.webp';
    if($('#other').getAttribute('src')!==filename)$('#other').src=filename;
    $('#other').alt=clay?t('The same composition with a single grey material.','单一灰色材质的展厅白模。'):t('The same view after dark.','夜景渲染。');
    css(compare,'--split',v+'%');
    attr($('#clay'),'aria-pressed',clay);
    attr($('#dusk'),'aria-pressed',!clay);
    setText($('.contrast'),b);
    const edge=compare.clientWidth<520?29:15;
    $('.daylight').hidden=v<edge;
    $('.contrast').hidden=v>100-edge;
    attr(divider,'aria-label',t('Compare daylight with '+b.toLowerCase(),'日景对比'+b));
    attr(divider,'aria-valuetext',v+'% '+t('daylight','日景')+', '+(100-v)+'% '+b);
  }
  divider.addEventListener('input',setCompare);
  for(const button of all('.pairs button'))button.addEventListener('click',()=>{
    clay=button.id==='clay';
    if(+divider.value>92||+divider.value<8)divider.value=54;
    setCompare();
  });
  const views=[
    ['cover','Daylight','日景','Warm light falls across the concrete wall.','阳光沿混凝土墙面落下。'],
    ['portico','From the threshold','入口','A round opening in the roof above the pool.','水面上方是圆形天窗。'],
    ['reflect','Waterline','水面','View across the water to Oriel on a stone disc.','隔着水池望向圆形石台上的 Oriel。'],
    ['angle','West gallery','西廊','Low sunlight reaches the bench and screen.','斜阳穿过长凳和木格栅。'],
    ['evening','Nightfall','夜景','The lamp and its reflection after dark.','夜色中亮起的灯和水面倒影。'],
    ['join','Crown','灯顶','Brass rings frame the opal insert and recessed pins.','黄铜压环围着乳白色灯芯，顶部嵌有固定销。'],
    ['base','Foot','灯座','The ash fins meet a brass collar above the stone base.','灯罩木片和石座上方的铜环相接。']
  ];
  let view=0;
  function showPhoto(i){
    view=(i+views.length)%views.length;
    const [file,en,cn,alt,altCN]=views[view];
    $('#big').src='assets/'+file+'.webp';$('#big').alt=t(alt,altCN);
    $('#caption').textContent=t(en,cn);
    $('#counter').textContent=(view+1)+' / '+views.length;
  }
  function openDialog(id){
    interrupt();toggleMenu(false);
    const dialog=byId(id);
    if(id==='brief')briefHelp();
    dialog.showModal();dialog.scrollTop=0;
  }
  all('[data-photo]').forEach(button=>button.addEventListener('click',()=>{
    showPhoto(+button.dataset.photo);openDialog('photos');
  }));
  $('#previous').onclick=()=>showPhoto(view-1);
  $('#next').onclick=()=>showPhoto(view+1);
  $('#photos').addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showPhoto(view+(e.key==='ArrowLeft'?-1:1))}
  });
  let point=null;
  $('.proof').addEventListener('touchstart',e=>{point=e.touches.length===1?e.touches[0]:null},{passive:true});
  $('.proof').addEventListener('touchend',e=>{
    if(!point||e.changedTouches.length!==1)return;
    const dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY;
    if(Math.abs(dx)>55&&Math.abs(dx)>1.35*Math.abs(dy))showPhoto(view+(dx<0?1:-1));
    point=null;
  });
  for(const dialog of all('dialog')){
    dialog.querySelector('.dismiss').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const rect=dialog.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();
    });
  }
  all('[data-dialog]').forEach(b=>b.onclick=()=>openDialog(b.dataset.dialog));

  // The brief is intentionally local. Only an explicit click copies its text.
  const questions=[
    ['Which pages and interactions do you need?','需要哪些页面和交互？'],
    ['What size and file format should the model be?','模型尺寸和交付文件格式是什么？'],
    ['How many views? Which materials and resolution?','需要几个角度？材质和分辨率有什么要求？'],
    ['What route and running time do you have in mind?','希望怎么走镜头？片长多少？']
  ];
  const boxes=all('#planner [name=service]');
  const selected=()=>boxes.filter(c=>c.checked);
  const question=c=>t(...questions[boxes.indexOf(c)]);
  const notice=$('#notice');
  function briefHelp(){
    const chosen=selected();
    $('#scope').replaceChildren(...chosen.map(c=>{
      const p=document.createElement('p');p.textContent=question(c);return p;
    }));
    $('#copy').disabled=!chosen.length;$('#copyFallback').hidden=true;
    notice.textContent=chosen.length?t('Your project details stay in this tab.','填写的资料只保留在当前页面。'):t('Choose a service to start.','请先选择一项服务。');
  }
  $('#planner').onsubmit=e=>e.preventDefault();
  $('#planner').addEventListener('input',briefHelp);
  $('#copy').onclick=async()=>{
    const chosen=selected(),description=$('#description').value.trim(),files=$('#materials').value.trim();
    const brief=[
      t('Project brief','项目需求'),chosen.map(c=>zh?c.nextElementSibling.textContent:c.value).join(' + '),
      description&&'\n'+description,files&&t('\nAvailable files and references\n','\n资料与参考\n')+files,
      t('\nTarget date\n','\n交付日期\n')+($('#timing').value.trim()||t('Flexible','可协商')),
      t('\nBudget and currency\n','\n预算和币种\n')+($('#cost').value.trim()||t('Open to quotes','请报价')),
      t('\nScope to confirm','\n待确认的问题'),...chosen.map(c=>'• '+question(c))
    ].filter(Boolean).join('\n');
    try{
      await navigator.clipboard.writeText(brief);
      notice.textContent=t('Copied. Nothing has been sent.','已复制。尚未发送。');
    }catch(_){
      const field=$('#copyFallback');field.hidden=false;field.value=brief;field.focus();field.select();
      notice.textContent=t('Select and copy the brief below.','请选中并复制下方需求。');
    }
  };
  function language(value){
    zh=value;toggleMenu(false);
    document.documentElement.lang=zh?'zh-Hans':'en-AU';
    for(const [el,en] of translatables)setText(el,zh?el.dataset.zh:en);
    const lang=$('[data-lang]');lang.lang=zh?'en':'zh-Hans';
    lang.textContent=t('中文','EN');
    $('#description').placeholder=t('A floor lamp in three finishes for a product launch.','为一款新灯做三种材质的网页展示。');
    $('#materials').placeholder=t('Drawings, photos or a link','图纸、照片或链接');
    $('#timing').placeholder=t('Flexible','可协商');
    $('#cost').placeholder=t('Open to quotes','请报价');
    attr($('#oriel'),'aria-label',t('Oriel in 3D. Drag or use arrow keys to rotate. Home resets the camera.','拖动或用方向键旋转 Oriel，按 Home 重置视角。'));
    attr(track,'aria-label',t('Time in walkthrough','漫游进度'));
    attr($('.wordmark'),'aria-label',t('Aiden Yang, home','Aiden Yang 首页'));
    attr($('.lamp-link'),'aria-label',t('Explore Oriel in 3D','探索 Oriel 三维模型'));
    attr($('.back'),'aria-label',t('All work','全部作品'));
    label($('#full-film'),t('Watch the complete film','观看完整影片'));
    attr($('#next'),'aria-label',t('Next view','下一张'));
    attr($('#previous'),'aria-label',t('Previous view','上一张'));
    all('.dismiss').forEach(b=>attr(b,'aria-label',t('Close','关闭')));
    updateButtons();transportState();setCompare();
    if(failed)unavailable();
    recalc();
  }
  $('[data-lang]').addEventListener('click',()=>language(!zh));

  function toggleMenu(open){
    const menu=$('.menu');
    $('#directory').hidden=!open;
    attr(menu,'aria-expanded',open);icon(menu,open?'cross':'menu');
    menu.querySelector('span').textContent=open?t('Close','关闭'):t('Scenes','章节');
  }
  $('.menu').onclick=()=>toggleMenu($('#directory').hidden);
  document.addEventListener('click',e=>{
    if(!$('#directory').hidden&&!e.target.closest('.menu,#directory'))toggleMenu(false);
  });
  function destination(hash){
    return {'#3d':0,'#model':parts,'#websites':lampStart,'#walkthrough':focus,'#renders':end+1}[hash];
  }
  function follow(hash,animate){
    const target=destination(hash);
    if(target===undefined)return;
    interrupt();toggleMenu(false);
    if(hash==='#model'||hash==='#websites'){selectedParts=null;prepareModel()}
    if(hash==='#walkthrough')primeFilm();
    const distance=Math.abs(at-target);
    flyTo(target,animate&&distance>.01&&distance<1.85?Math.min(950,370+distance*370):0);
  }
  all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||destination(a.hash)===undefined)return;
    e.preventDefault();
    if(location.hash!==a.hash){
      try{history.pushState(null,'',a.hash)}catch(_){location.hash=a.hash}
    }
    follow(a.hash,true);
  }));
  addEventListener('hashchange',()=>follow(location.hash||'#3d',false));
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',()=>{recalc();setCompare();if(!$('.menu').offsetWidth)toggleMenu(false)});
  reduce.addEventListener('change',()=>{
    interrupt();recalc();follow(location.hash||'#3d',false);
  });
  new ResizeObserver(recalc).observe($('.control-panel'));
  new ResizeObserver(recalc).observe(stage);
  language(new URLSearchParams(location.search).get('lang')==='zh');
  if(location.hash)follow(location.hash,false);
  document.fonts.ready.then(recalc);
  addEventListener('pageshow',recalc);
  // No video or WebGL on a cold cover view. A deliberate gesture warms the player.
  $('#launch').addEventListener('pointerenter',e=>{if(!constrained&&e.pointerType==='mouse')primeFilm()},{once:true});
})();
