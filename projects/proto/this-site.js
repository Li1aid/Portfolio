/* The monitor is the real horizontal timeline in a read-only local frame.
   Scrubbing, clip expansion, parallax and zoom use the homepage's numbers. */
(()=>{
  'use strict';
  const edit=Studio.state.edit={};
  Studio.linkViews({
    timeline:['timeline','Try the timeline'],knight:['knight','Move the knight'],signature:['opening','Replay the wordmark']
  });
  P.mount('proto',root=>{
    root.innerHTML=`
      <div class="ts-monitor">
        <div class="ts-screen" role="img" aria-label="Interactive preview of the homepage timeline"></div>
        <section class="ts-instruments">
          <span>Playhead</span>
          <h3 aria-live="polite">ANNO</h3>
          <dl>
            <div><dt>Scroll</dt><dd>—</dd></div>
            <div><dt>Zoom</dt><dd>—</dd></div>
            <div><dt>Clip expansion</dt><dd>—</dd></div>
            <div><dt>Far layer</dt><dd>—</dd></div>
            <div><dt>Near layer</dt><dd>—</dd></div>
          </dl>
          <div class="ts-step">
            <button type="button" aria-label="Previous stop">←</button>
            <button type="button" aria-label="Next stop">→</button>
          </div>
        </section>
      </div>
      <div class="ts-control">
        <button class="ts-action" type="button">Play</button>
        <input type="range" min="0" max="1000" step="1" value="500" aria-label="Scroll position">
        <span class="ts-counter"></span>
      </div>`;
    const $=s=>root.querySelector(s);
    const labels=['Opening',...[...document.querySelectorAll('.cs-run a')].map(a=>a.getAttribute('aria-label')),'Contact'];
    labels[6]='vividXperience';labels[7]='Whisper Field';
    const stage=$('.ts-screen'),range=$('input'),toggle=$('.ts-action'),items=[...root.querySelectorAll('dd')];
    const prev=$('.ts-step button'),next=$('.ts-step button:last-child');
    const pic=P.h('iframe',{tabindex:'-1','aria-hidden':'true',title:'Homepage timeline',inert:'',scrolling:'no'},stage);
    const dest=location.protocol==='file:'?'*':location.origin;
    let v=.5,idx=5,playing=false,loaded=false,visible=false,stop=5;
    function send(data={}){
      if(loaded)pic.contentWindow.postMessage({type:'timeline:seek',visible:visible&&!root.hidden,...data},dest);
    }
    function play(on){
      playing=on;
      toggle.textContent=on?'Pause':v>=.999?'Replay':'Play';
    }
    function value(n){
      stop=undefined;v=P.clamp(n,0,1);
      range.value=Math.round(v*1000);Studio.track(range);
      send({value:v});
    }
    function jump(n){
      stop=P.clamp(n,0,labels.length-1);
      play(false);send({stop});
    }
    function fit(){
      if(root.hidden||!stage.clientWidth)return;
      const w=Math.max(744,Math.min(1320,Math.floor(stage.clientWidth*1.47)));
      const scale=stage.clientWidth/w;
      pic.style.width=w+'px';pic.style.height=Math.ceil(stage.clientHeight/scale)+'px';
      pic.style.transform='scale('+scale+')';
      if(loaded)requestAnimationFrame(()=>send(stop==null?{value:v}:{stop}));
    }
    new ResizeObserver(()=>requestAnimationFrame(fit)).observe(stage);
    addEventListener('message',e=>{
      if(root.hidden||e.source!==pic.contentWindow||e.data?.type!=='timeline:meter'||(location.protocol==='file:'?!['null','file://'].includes(e.origin):e.origin!==location.origin))return;
      const [sx,zoom,growth,far,near,i,max,frame]=e.data.meter;
      if(!labels[i]||!Number.isFinite(max)||max<=0||!Number.isFinite(zoom))return;
      idx=i;
      const cursor=P.clamp(sx/max,0,1);
      const position=Number.isFinite(frame)?frame:idx;
      if(edit.cursor!==cursor||edit.stop!==idx||edit.frame!==position){
        edit.cursor=cursor;edit.stop=idx;edit.frame=position;Studio.paint();
      }
      if(!playing){
        v=sx/max;range.value=Math.round(v*1000);Studio.track(range);
        play(false);
      }
      if($('h3').textContent!==labels[idx])$('h3').textContent=labels[idx];
      $('.ts-counter').textContent=String(idx+1).padStart(2,'0')+' / '+labels.length;
      range.setAttribute('aria-valuetext',labels[idx]+', '+sx+' pixels');
      [sx+' px',zoom+'%','+'+growth+' px',far+' px',near+' px'].forEach((txt,n)=>{if(items[n].textContent!==txt)items[n].textContent=txt});
      prev.disabled=idx===0;next.disabled=idx===labels.length-1;
    });
    pic.onload=()=>{
      if(!pic.getAttribute('src'))return;
      loaded=true;fit();send(stop==null?{value:v}:{stop});
    };
    new IntersectionObserver(([e])=>{
      visible=e.isIntersecting&&!root.hidden;
      if(!visible){send();return}
      fit();
      if(!pic.hasAttribute('src'))pic.src='../index.html?view=timeline';
      else send(stop==null?{value:v}:{stop});
    },{rootMargin:'80px'}).observe(root);
    range.oninput=()=>{play(false);value(+range.value/1000)};
    toggle.onclick=()=>{if(v>=.999)value(0);play(!playing)};
    prev.onclick=()=>jump(idx-1);next.onclick=()=>jump(idx+1);
    let first=0;
    P.drag(stage,dx=>value(first-dx/Math.max(250,stage.clientWidth*1.45)),null,()=>{first=v;play(false)});
    Studio.onPart(id=>{
      if(id!=='timeline'){visible=false;play(false);send();return}
      fit();
    });
    P.loop(root,dt=>{
      if(!playing||!loaded||root.hidden)return;
      value(v+dt/20500);if(v>=1)play(false);
    });
    Studio.track(range);
  });

  P.mount('proto2',root=>{
    const st=P.h('div',{class:'ts-scene','aria-label':'Drag to move the pixel knight',role:'img'},root);
    const wl=P.h('div',{class:'ts-world'},st);
    const far=P.h('div',{class:'ts-far'},wl),near=P.h('div',{class:'ts-near'},wl);
    far.innerHTML=SPR.landscape[0];near.innerHTML=SPR.landscape[1];
    P.h('div', { 'class': 'gd' }, wl);
    var FRONT = 138, RUN = ['r0', 'r1', 'r2', 'r3'], ORDER = ['i0', 'r0', 'r1', 'r2', 'r3', 'a0', 'a1', 'a2'];
    var kn = P.h('span', { style: 'position:absolute;left:0;top:0;width:258px;height:220px;display:block;will-change:transform' }, wl);
    var svg = '<svg viewBox="0 0 86 62" shape-rendering="crispEdges" style="position:absolute;left:0;top:37px;width:258px;height:186px;overflow:visible">';
    ORDER.forEach(function (k) { svg += '<g data-hf="' + k + '" style="display:none">' + (SPR.knight[k] || '') + '</g>'; });
    kn.innerHTML = svg + '</svg>';
    var frames = {}; ORDER.forEach(function (k) { frames[k] = kn.querySelector('[data-hf="' + k + '"]'); });
    var obst = [520, 830, 1140].map(function (x, i) {
      var el = P.h('span', { style: 'position:absolute;left:' + (x - 86) + 'px;top:82px;width:141px;height:141px;display:block;clip-path:inset(-300px -400px 0px -400px)' }, wl);
      el.innerHTML = SPR.skel[i % Math.max(1, SPR.skel.length)] || '';
      return { el: el, x: x, body: el.querySelector('[data-sf="body"]'), s0: el.querySelector('[data-sf="s0"]'), s1: el.querySelector('[data-sf="s1"]'), pile: el.querySelector('[data-sf="p"]'), st: null };
    });
    const controls=P.h('div',{class:'ts-control'},root);
    let tx=0,playing=false,scale=1,pan=0;
    const play=P.h('button',{type:'button',class:'ts-action',text:'Play'},controls);
    const rng=P.range(controls,0,1060,0,1,'Push distance',value=>{playing=false;tx=value;draw()});
    const pos=P.h('span',{class:'ts-counter'},controls);
    const strip=P.h('div',{class:'ts-frames',role:'group','aria-label':'Knight poses'},root);
    const labels=['Idle','Run 1','Run 2','Run 3','Run 4','Strike 1','Strike 2','Strike 3'];
    const cells={};
    ORDER.forEach((key,i)=>{
      const b=P.h('button',{type:'button','aria-label':labels[i]},strip);
      b.innerHTML='<svg aria-hidden="true" viewBox="0 0 86 62" shape-rendering="crispEdges">'+SPR.knight[key]+'</svg><span>'+labels[i]+'</span>';
      b.onclick=()=>{playing=false;tx=[0,10,30,53,77,215,277,338][i];draw()};
      cells[key]=b;
    });
    var pose = null;
    function draw() {
      kn.style.transform = 'translateX(' + tx.toFixed(1) + 'px)';
      var p = tx > 0 && tx < 1060 ? RUN[Math.floor(tx / 22) % 4] : 'i0', front = tx + FRONT;
      obst.forEach(function (o) {
        var qd = front - o.x;
        if (qd >= -196 && qd < -131) p = 'a0'; else if (qd >= -131 && qd < -70) p = 'a1'; else if (qd >= -70 && qd < -25) p = 'a2';
        var s = qd < -260 ? 0 : (qd < -70 ? 1 : 2), rot = P.clamp((qd + 128) / 58, 0, 1) * 88, op = s === 2 ? P.clamp(1 - (qd + 60) / 90, 0, 1) : 1;
        if (s !== o.st) {
          o.st = s;
          if (o.s0) o.s0.style.display = s === 0 ? '' : 'none';
          if (o.s1) o.s1.style.display = s === 1 ? '' : 'none';
          if (o.body) o.body.style.display = s === 2 ? 'none' : '';
          if (o.pile) o.pile.style.display = s === 2 ? '' : 'none';
        }
        if (o.body) o.body.style.transform = 'rotate(' + rot.toFixed(1) + 'deg)';
        o.el.style.opacity = op.toFixed(2);
      });
      if (p !== pose) { for (var k in frames) { if (frames[k]) frames[k].style.display = k === p ? '' : 'none'; cells[k].setAttribute('aria-current', k === p ? 'true' : 'false'); } pose = p; }
      edit.motion=tx/1060;
      edit.pose=ORDER.indexOf(p);
      Studio.paint();
      rng.value = Math.round(tx);
      const travel=Math.max(0,1320*scale-st.clientWidth);
      pan=travel*tx/1060;
      wl.style.transform='translateX('+(-pan+(st.clientWidth-1320*scale+travel)*.5)+'px) scale('+scale+')';
      far.style.transform='translateX('+((530-tx)*.2)+'px)';
      near.style.transform='translateX('+((530-tx)*.11)+'px)';
      pos.textContent=Math.round(tx)+' px';
      play.textContent=playing?'Pause':tx>=1060?'Replay':'Play';
      Studio.track(rng);
    }
    function fit(){
      if(!st.clientWidth)return;
      scale=Math.max(.53,Math.min(1,st.clientWidth/1320,st.clientHeight/238));draw();
    }
    let start=0;
    P.drag(st,dx=>{tx=P.clamp(start+dx/scale,0,1060);draw()},null,()=>{playing=false;start=tx;draw()});
    play.onclick=()=>{if(tx>=1060)tx=0;playing=!playing;draw()};
    new ResizeObserver(()=>requestAnimationFrame(fit)).observe(st);
    let seen=false;
    P.loop(root,dt=>{
      if(!seen){seen=true;if(!P.reduce&&tx===0)playing=true}
      if(playing){tx=P.clamp(tx+dt*.122,0,1060);if(tx>=1060)playing=false;draw()}
    });
    fit();
  });

  P.mount('proto3',root=>{
    const box=P.h('div',{class:'ts-word'},root);
    const svg=P.s('svg',{viewBox:'-6 5 732 62',role:'img','aria-label':'Aiden Yang'},box);
    const bars=P.h('div',{class:'ts-waterfall','aria-hidden':'true'},root);
    const paths=SPR.name.map((l,i)=>{
      const el=P.s('path',{d:l.d},svg),len=el.getTotalLength()||+l.l;
      el.setAttribute('stroke-dasharray',len);
      const row=P.h('div',{},bars);P.h('span',{text:'AIDENYANG'[i]},row);
      const track=P.h('i',{},row);
      const bar=P.h('b',{style:'left:'+(100*.1*i/1.95)+'%;width:'+(100*1.15/1.95)+'%'},track);
      return {el,len,fill:P.h('em',{},bar)};
    });
    const ct=P.h('div',{class:'ts-control'},root);
    const btn=P.h('button',{type:'button',text:'Replay',class:'ts-action'},ct);
    const duration=1.95;
    let t=duration,playing=false,seen=false;
    const rng=P.range(ct,0,1000,1000,1,'Draw progress',v=>{playing=false;t=v/1000*duration;draw()});
    const time=P.h('span',{class:'ts-counter'},ct);
    function draw(){
      paths.forEach(({el,len,fill},i)=>{
        const u=P.clamp((t-.1*i)/1.15,0,1),d=P.smooth(u/.62),f=P.clamp((u-.62)/.38,0,1);
        el.style.strokeDashoffset=len*(1-d);
        el.style.fillOpacity=f;el.style.strokeOpacity=u>0?1:0;
        fill.style.transform='scaleX('+u+')';
      });
      edit.reveal=t/duration;Studio.paint();
      rng.value=Math.round(t/duration*1000);Studio.track(rng);
      rng.setAttribute('aria-valuetext',t.toFixed(2)+' seconds');
      btn.textContent=playing?'Pause':t>=duration?'Replay':'Play';
      time.textContent=t.toFixed(2)+' s';
    }
    btn.onclick=()=>{if(t>=duration)t=0;playing=!playing;draw()};
    P.loop(root,dt=>{
      if(!seen){seen=true;if(!P.reduce){t=0;playing=true}}
      if(playing){t=Math.min(duration,t+dt/1000);if(t>=duration)playing=false;draw()}
    });
    draw();
  });
})();
