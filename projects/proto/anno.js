/* A local simulation. The wristband, the side display and the family
   notification share one state. No health records or outbound requests. */
P.mount('proto',root=>{
  'use strict';
  root.innerHTML=`
    <div class="an-glass">
      <div class="an-top">
        <label for="an-rate"><svg width="16" height="15" viewBox="0 0 18 16" aria-hidden="true"><path fill="currentColor" d="M9 15 2 8C-2 3 4-3 9 2.6 14-3 20 3 16 8Z"/></svg>Heart rate</label>
        <span>Simulation</span>
      </div>
      <div class="an-reading">
        <div><span id="an-digits">72</span> bpm</div>
        <svg class="an-signal" viewBox="0 0 240 70" preserveAspectRatio="none" aria-hidden="true"><path/></svg>
      </div>
      <input id="an-rate" type="range" min="50" max="160" value="72" step="1">
      <div class="an-stats">
        <button type="button" class="an-meds" aria-label="View medication tray, 2 of 3 doses recorded">
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="1.5" y="6" width="17" height="8" rx="4" transform="rotate(-45 10 10)"/><path d="M7 7l6 6"/></svg>
          Medication <b>2 / 3</b>
        </button>
        <span>Activity <i aria-hidden="true"></i><b>62%</b></span>
      </div>
      <div class="an-time" hidden><i></i></div>
    </div>
    <div class="an-bottom">
      <div role="status" aria-live="polite" aria-atomic="true">
        <strong></strong><p></p>
      </div>
      <button class="solid an-run" type="button"></button>
      <button type="button" class="an-reset" aria-label="Reset simulation" title="Reset simulation" hidden>
        <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10a8.3 8.3 0 1 1 1.9 7M4 4v6h6"/></svg>
      </button>
    </div>`;
  const $=s=>root.querySelector(s),rate=$('#an-rate'),run=$('.an-run'),reset=$('.an-reset'),line=$('.an-signal path');
  const title=$('strong'),note=$('p'),time=$('.an-time');
  const meds=$('.an-meds');
  const pulse=Studio.state.pulse={doses:2,hr:72,phase:0,mode:'calm',color:P.card};
  const wait=6000;
  let tray=false,remaining=wait,alertInfo='',last=0,lastText='',lastPaint=0,acknowledged=false;
  const labels={
    calm:['Private reading','Only the wearer sees this.','Try check-in',P.card],
    alert:['Watching the pulse','Family notifications stay off.','Try check-in',P.yellow],
    ask:['“Are you okay?”','Reply within six seconds.','I’m okay',P.yellow],
    heard:['“I’m right here.”','No alert went to the family.','Reset',P.card],
    tray:['Medication tray','2 of 3 doses logged.','Log dose',P.yellow],
    logged:['Dose logged','3 of 3 in this simulation.','Done',P.card],
    sos:['Family alert preview','','Reset','#ff826e']
  };
  function trace(){
    const unit=85,off=pulse.phase*unit;
    let path='';
    for(let i=-1;i<4;i++){
      const x=+(i*unit-off).toFixed(2);
      path+=(path?'L':'M')+x+' 36h9q4-9 8 0h9l4 7 6-37 6 55 5-25h9q7-15 14 0h15';
    }
    line.setAttribute('d',path);
  }
  function show(){
    const {hr,mode}=pulse;
    const entry=tray&&(mode==='calm'||mode==='alert');
    const view=entry?(pulse.doses===3?'logged':'tray'):mode;
    const [status,detail,label,color]=labels[view];
    meds.setAttribute('aria-pressed',String(tray));
    meds.setAttribute('aria-label',(tray?'Close':'View')+' medication tray, '+pulse.doses+' of 3 doses recorded');
    meds.querySelector('b').textContent=pulse.doses+' / 3';
    pulse.color=color;
    root.dataset.state=view;
    root.style.setProperty('--pulse',color);
    $('#an-digits').textContent=hr;
    rate.value=hr;rate.setAttribute('aria-valuetext',hr+' beats per minute');
    Studio.track(rate);
    if(lastText!==view){
      lastText=view;
      title.textContent=status;note.textContent=mode==='sos'?alertInfo:detail;
      run.textContent=label;run.setAttribute('aria-label',label);
    }
    time.hidden=mode!=='ask';
    reset.hidden=mode==='sos'||mode==='heard'||(!entry&&hr===72&&pulse.doses===2);
    if(!time.hidden)countdown();
    trace();Studio.paint();
  }
  function countdown(){
    time.firstElementChild.style.transform='scaleX('+(remaining/wait)+')';
    const t='Reply in '+Math.ceil(remaining/1000)+'s';
    if(note.textContent!==t)note.textContent=t;
  }
  function change(hr){
    tray=false;
    if(hr<125)acknowledged=false;
    if(pulse.mode!=='sos'||hr<100){
      if(hr>=130){
        if(pulse.mode!=='ask'){remaining=wait;last=performance.now()}
        pulse.mode=acknowledged?'heard':'ask';
      }else pulse.mode=hr>=100?'alert':'calm';
    }
    pulse.hr=hr;
    show();
    const id=hr===72?'companion':'pulse';
    if(Studio.action!==id)Studio.show(id);
  }
  function initial(){pulse.doses=2;change(72);if(reset.hidden&&document.activeElement===reset)run.focus({preventScroll:true})}
  run.addEventListener('click',()=>{
    if(lastText==='tray'){pulse.doses=3;show();return}
    if(lastText==='logged'){setTray(false);return}
    if(pulse.mode==='ask'){tray=false;pulse.mode='heard';acknowledged=true;show();Studio.show('companion')}
    else if(pulse.mode==='sos'||pulse.mode==='heard')initial();
    else change(138);
  });
  reset.addEventListener('click',()=>{run.focus({preventScroll:true});initial()});
  rate.addEventListener('input',()=>change(+rate.value));
  function setTray(open){
    tray=open;
    Studio.show(tray?'tray':pulse.hr===72?'companion':'pulse');
    show();
  }
  meds.addEventListener('click',()=>setTray(!tray));
  Studio.onView(id=>{tray=id==='tray';show()});
  // Pause the question while its response controls cannot be used.
  let canReply=false;
  new IntersectionObserver(([e])=>{canReply=e.isIntersecting&&e.intersectionRatio>=.55;last=0},{threshold:.55}).observe($('.an-bottom'));
  document.addEventListener('visibilitychange',()=>last=0);
  P.loop(root,(dt,t)=>{
    const delta=last?Math.max(0,t-last):0;last=t;
    if(!P.reduce){
      pulse.phase=(pulse.phase+dt/60000*pulse.hr)%1;
      if(t-lastPaint>29){trace();lastPaint=t}
    }
    if(pulse.mode!=='ask'||!canReply||document.hidden||document.querySelector('dialog[open]'))return;
    remaining=Math.max(0,remaining-delta);countdown();
    if(!remaining){
      const clock=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
      alertInfo='No reply · '+pulse.hr+' bpm at '+clock;
      pulse.mode='sos';show();
    }
  });
  show();
});
