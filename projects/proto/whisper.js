/* A floor plan with one input for each side of the installation. */
P.mount('proto',root=>{
  'use strict';
  root.innerHTML=`
    <div class="wf-desk">
      <section>
        <h3>Grass floor</h3>
        <div class="wf-meadow" tabindex="0" role="group" aria-label="Move over the grass or use the arrow keys to move its light">
          <canvas width="460" height="320" aria-hidden="true"></canvas>
        </div>
        <span>120 ms delay</span>
      </section>
      <section>
        <h3>Flower canopy</h3>
        <div class="wf-plan" role="group" aria-label="Select visitor positions"></div>
        <span class="wf-count" role="status"></span>
      </section>
    </div>
    <div class="wf-hint"><p>Move through the grass. Click a flower to add a visitor.</p><button type="button" class="soft">Reset</button></div>`;
  const $=s=>root.querySelector(s);
  const pad=$('.wf-meadow'),cv=$('canvas'),ctx=cv.getContext('2d'),plan=$('.wf-plan');
  const state=Studio.state.field={guests:[],touch:null};
  const controls=[],names=['back left','back centre','back right','middle left','centre','middle right','front left','front centre','front right'];
  const hint=$('.wf-hint p'),seeds=[2,3,7];
  let pointer=null,wasTouched=false;
  function guests(){
    const n=state.guests.filter(Boolean).length;
    $('.wf-count').textContent=n+' visitor'+(n===1?'':'s');
    controls.forEach((el,i)=>{
      el.setAttribute('aria-pressed',String(state.guests[i]));
      el.title=(state.guests[i]?'Remove visitor at ':'Place visitor at ')+names[i];
    });
    Studio.paint();
  }
  for(let i=0;i<9;i++){
    const btn=P.h('button',{type:'button','aria-label':'Visitor at '+names[i]},plan);
    btn.style.setProperty('--angle',(31*i%60)+'deg');
    const bud=P.s('svg',{viewBox:'-20 -20 40 40','aria-hidden':true},btn);
    for(let j=0;j<6;j++)P.s('ellipse',{cx:0,cy:8,rx:4.9,ry:9.9,transform:'rotate('+(j*60)+')'},bud);
    P.s('circle',{r:4.2},bud);
    controls.push(btn);
    btn.onclick=()=>{
      state.guests[i]=!state.guests[i];guests();
      if(Studio.action!=='night')Studio.show('bloom');
      hint.textContent='Flowers open above each visitor. Click again to remove one.';
    };
  }
  const trail=[],blades=[];
  const w=cv.width,h=cv.height;
  let seed=4109;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  for(let y=-1;y<32;y++)for(let x=-1;x<43;x++){
    blades.push({x:x*11+rand()*10,y:y*11+rand()*12,l:8+rand()*19,dx:12*rand()-6,a:rand(),glow:0});
  }
  function reset(){
    state.guests=controls.map((_,i)=>seeds.includes(i));guests();
    hint.textContent='Move through the grass. Click a flower to add a visitor.';
    trail.length=0;pointer=null;wasTouched=false;state.touch=null;prev=0;Studio.show('cube');field(performance.now());
  }
  $('.wf-hint button').onclick=reset;
  function point(x,y){
    const p={x:P.clamp(x,0,1),y:P.clamp(y,0,1),at:performance.now()};
    if(!wasTouched)trail.length=0;
    pointer=p;wasTouched=true;trail.push(p);
    if(Studio.action!=='night'&&Studio.action!=='grass')Studio.show('grass');
    hint.textContent='The light follows your movement a moment later.';
  }
  function move(e){
    const r=pad.getBoundingClientRect();
    point((e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height);
  }
  pad.addEventListener('pointerdown',e=>{pad.setPointerCapture(e.pointerId);move(e)});
  pad.addEventListener('pointermove',move);
  pad.addEventListener('keydown',e=>{
    const d={ArrowDown:[0,.1],ArrowUp:[0,-.1],ArrowLeft:[-.1,0],ArrowRight:[.1,0]}[e.key];
    if(!d)return;
    e.preventDefault();point((pointer?.x??.5)+d[0],(pointer?.y??.5)+d[1]);
  });
  let prev=0;
  function field(t){
    if(!wasTouched)pointer=P.reduce?{x:.62,y:.46,at:t-121}:{x:.5+.29*Math.sin(t*.00061),y:.53+.23*Math.sin(t*.00086+.5),at:t};
    if(!wasTouched)trail.push(pointer);
    while(trail.length>1&&trail[1].at<=t-120)trail.shift();
    const p=trail[0].at<=t-120?trail[0]:null;
    const tx=(p?.x??.62)*w,ty=(p?.y??.46)*h;
    if(p){
      state.touch={x:(p.x-.5)*5,z:(p.y-.5)*5};
      if(P.reduce)Studio.paint();
    }
    const bg=ctx.createRadialGradient(tx,ty,1,tx,ty,w*.72);
    bg.addColorStop(0,'#788f75');bg.addColorStop(.34,'#25332c');bg.addColorStop(1,P.ink);ctx.fillStyle=bg;
    ctx.fillRect(0,0,w,h);ctx.lineCap='round';
    const dt=P.clamp((t-prev)/1000,.001,.1);
    for(const b of blades){
      const d=Math.hypot(b.x-tx,b.y-ty),v=Math.exp(-d*d/6000);
      b.glow+=P.reduce||!prev?v-b.glow:(v-b.glow)*(1-Math.exp(-(v>b.glow?19:3)*dt));
      const k=b.glow,a=b.a,dx=b.dx+Math.sin(t*.0016+b.x/27+b.y/48)*3+(.38*k)*(b.x-tx),dy=b.l+k*(b.l*.65);
      ctx.strokeStyle='rgb('+(27+31*a+166*k)+','+(39+36*a+160*k)+','+(34+32*a+106*k)+')';
      ctx.lineWidth=1.6+a*2;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.quadraticCurveTo(b.x,b.y-dy*.6,b.x+dx,b.y-dy);ctx.stroke();
    }
    if(wasTouched){ctx.strokeStyle='#ffffffd9';ctx.lineWidth=2;ctx.beginPath();ctx.arc(pointer.x*w,pointer.y*h,14,0,Math.PI*2);ctx.stroke()}
    prev=t;
  }
  reset();
  P.loop(root,(dt,t)=>{
    if((P.reduce&&!wasTouched)||t-prev<33)return;
    if(P.reduce&&pointer&&prev>=pointer.at+120)return;
    field(t);
  });
});
