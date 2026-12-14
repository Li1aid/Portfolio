/* Six printed sheets. Each page takes its exact title and classification
   from the brief. The geometric ink studies are decoration, not charts. */
'use strict';
window.ProjectOpening?.(async ({stage,state,find,smooth,lerp,clamp,wake,PI,T,renderer})=>{
  const {min,max,round,abs,exp,cos,sin,sign,pow}=Math,TAU=2*PI;
  const canvas=find('.mx-view'),button=find('.press-open'),label=find('span',button);
  const menu=find('.scan-list'),list=find('div',menu),note=find('.paper-note');
  const picks=[...document.querySelectorAll('.gy-pick')];
  const brief=Studio.state.brief,data=brief.papers,N=data.length,mod=i=>((i%N)+N)%N;
  const R=renderer(canvas,3220000,true);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.1,35);
  const ray=new T.Raycaster(),cursor=new T.Vector2(),ink='#111622',blue='#2544e4';
  const W=1080,H=1440,aspect=W/H;
  await document.fonts.load('540 84px "Inter Tight"').catch(()=>{});
  const story=(c,i)=>{
    const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
    const ellipse=(x,y,rx,ry,a=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.stroke()};
    c.save();c.beginPath();c.rect(56,699,968,580);c.clip();
    c.strokeStyle=blue;c.lineWidth=4.5;
    if(i===0){
      // Guideline — two paths wrap around one another.
      for(let j=0;j<=52;j++){
        const p=j/52;
        const a=p*PI;
        ellipse(190+p*708,983-98*sin(2*a),91+36*sin(a),174-74*sin(2*a+.32),.8*cos(a));
      }
    }else if(i===1){
      for(let j=0;j<=42;j++){
        const a=PI*j/42;
        c.strokeStyle=j>21?ink:blue;
        ellipse(279+j*12.2,989,165,294-a*16,a+.55);
      }
    }else if(i===2){
      c.fillStyle=blue;
      for(let j=0;j<51;j++)for(let k=0;k<28;k++){
        const u=j/50,v=k/27,t=u*6+v*4;
        const r=2.3+7.2*pow(.5+.5*sin(t)*cos(v*5),1.5);
        c.beginPath();c.arc(74+933*u+14*sin(v*6+.4),759+433*v+43*cos(t),r,0,TAU);c.fill();
      }
    }else if(i===3){
      c.lineWidth=4.7;
      for(let j=0;j<34;j++){
        const v=j/33;
        c.save();c.translate(276+540*v,1043-128*v);c.rotate(-.62+v*1.24);
        c.strokeRect(-143,-185,286,370);c.restore();
      }
    }else if(i===4){
      for(let j=0;j<46;j++){
        const p=j/45; c.beginPath();
        for(let a=0;a<=112;a++){
          const x=a/112;
          const y=989+sin(x*TAU+.5+p*1.64)*(188-111*p)+124*(p-.5)+112*cos(PI*p+x*6);
          c.lineTo(62+952*x,y);
        }
        c.stroke();
      }
    }else{
      c.lineWidth=4;
      for(let j=0;j<85;j++){
        const u=j/84;
        const center=990+77*sin(3.5*PI*u);
        c.strokeStyle=j%2?ink:blue;
        const d=60+127*pow(.5+.5*cos(u*PI*6+1.6),.65);
        line(67+u*945,center-d,67+u*945,center+d);
      }
    }
    c.restore();
  };
  function cover(doc,i){
    const paper=document.createElement('canvas');
    paper.width=W;paper.height=H;
    const c=paper.getContext('2d',{alpha:false});
    c.fillStyle='#fffef8';c.fillRect(0,0,W,H);
    function set(sz,w=528,spacing=0){
      c.font=w+' '+sz+'px "Inter Tight",Arial,sans-serif';
      if('letterSpacing' in c)c.letterSpacing=spacing+'px';
    }
    function word(s,x,y,right=false){
      c.textAlign=right?'right':'left';c.fillText(s,x,y);
    }
    c.fillStyle=blue;
    for(let j=0;j<3;j++){
      c.save();c.translate(57+16*j,57);
      c.beginPath();c.moveTo(0,8);c.lineTo(11,1);c.lineTo(11,39);c.lineTo(0,46);c.fill();c.restore();
    }
    c.fillStyle=ink;set(46,630,-1.8);word('Gyn Radar',122,98);
    set(36,508,-.7);word('Morning brief',1024,96,true);
    c.fillRect(56,144,968,3);
    set(36,521,-.66);word(doc.type,57,206);
    set(36,540,-.81);word('Grade '+doc.grade,1024,206,true);
    // The freestanding cover uses deliberate, ragged-right line endings.
    // Preserve actual hyphens and reflow any future title that changes length.
    const breaks=[[2,4,5],[2,4,6],[3,6],[2,5],[3,5,7],[2,4]];
    const tokens=doc.title.match(/[^ -]+-?/g);
    const arrange=(n,part)=>part+(n&&!tokens[n-1].endsWith('-')?' ':'')+tokens[n];
    let lines=[''],size=98;
    tokens.forEach((part,n)=>{
      if(breaks[i]?.includes(n))lines.push('');
      lines[lines.length-1]=arrange(n,lines[lines.length-1]).trim();
    });
    for(;size>=58;size--){
      set(size,520,-.028*size);
      if(lines.every(part=>c.measureText(part).width<=971)&&lines.length*size*1.035<=418)break;
      if(size===82||size<81){
        lines=[''];
        tokens.forEach((token,n)=>{
          const j=lines.length-1,full=arrange(n,lines[j]).trim();
          if(c.measureText(full).width>970&&lines[j])lines.push(token);else lines[j]=full;
        });
      }
    }
    for(const [j,line] of lines.entries())word(line,52,263+size*(.84+j*1.031));
    story(c,i);
    c.fillStyle=ink;c.fillRect(56,1305,968,3);
    set(33,504,-.49);word('Fictional sample',57,1377);
    c.fillStyle=blue;set(36,570,-.95);word('08:00',1024,1377,true);
    const tex=new T.CanvasTexture(paper);tex.anisotropy=min(8,R.capabilities.getMaxAnisotropy());
    return tex;
  }
  const vertex=`
    varying vec2 paper;
    varying vec3 tilt;
    void main(){
      paper=uv;tilt=normalMatrix*normal;
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
    }`;
  const fragment=`
    varying vec2 paper;
    varying vec3 tilt;
    uniform sampler2D sheet;
    uniform vec2 settings;
    uniform float side;
    void main(){
      vec3 N=normalize(tilt);
      float u=paper.x,v=paper.y;
      vec3 p=texture2D(sheet,paper,-.37).rgb;
      float key=dot(N,normalize(vec3(-.48,.68,1.)));
      float shine=pow(max(0.,dot(N,normalize(vec3(.12,.1,1.)))),12.);
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
      float x=mix(u,1.-u,step(0.,side));
      float shade=smoothstep(.44,1.07,x+.1*(.5-v)+.031*sin(5.*v)) * settings.x;
      float light=.765+.213*key+.036*shine+.039*v;
      light-=.134*settings.x+.37*shade;
      vec3 colour=p*light+grain*.014;
      colour+=vec3(.013,.031,.105)*(settings.x+shade);
      gl_FragColor=vec4(colour,settings.y);
    }`;
  const pages=data.map((doc,i)=>{
    const g=new T.PlaneGeometry(aspect,1,26,21);
    const uniforms={sheet:{value:cover(doc,i)},settings:{value:new T.Vector2()},side:{value:1}};
    const mat=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,transparent:true});
    mat.forceSinglePass=true;
    const mesh=new T.Mesh(g,mat);mesh.userData.page=i;
    mesh.frustumCulled=false;scene.add(mesh);
    return {mesh,uniforms,base:g.attributes.position.array.slice(),pos:g.attributes.position,hover:0};
  });
  // The reader's 3D sheet reuses this cover's line study at print resolution.
  // The miniature also runs on the home page without a reader or a renderer here.
  brief.drawInk=(ctx,i,x,y,w,h)=>{
    ctx.drawImage(pages[i].uniforms.sheet.value.image,56,707,968,575,x,y,w,h);
  };
  brief.version++;
  document.dispatchEvent(new Event('brief:ink'));
  const shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:vertex,fragmentShader:`
      varying vec2 paper;
      void main(){
        vec2 d=abs(paper-.5)*2.;
        float a=pow(max(0.,1.-dot(d,d)),2.);
        gl_FragColor=vec4(.02,.052,.211,.68*a);
      }`}));
  shade.renderOrder=-5;scene.add(shade);
  const selection=[],links=pages.map(({mesh})=>mesh);
  let opening=0,open=false,override=null,scrollRef=0,active=0,q=0,hover=-1,drag;
  let breadth=1,depth=1,vw=1,vh=1;
  const read=i=>{
    const pick=picks[mod(i)],row=pick.closest('.gy-row');
    if(row.hidden){
      const saved=document.querySelector('.gy-saved[aria-pressed=true]');
      if(saved&&row.querySelector('.gy-star').getAttribute('aria-pressed')!=='true')saved.click();
      const grade=pick.querySelector('span').textContent;
      document.querySelector('.gy-grades [data-grade="'+grade+'"][aria-pressed=false]')?.click();
    }
    pick.click();
    const reader=document.querySelector('.gy-reader');
    reader.focus({preventScroll:true});
    // Where the reading card stacks below the index, the demo already
    // scrolls straight to the selected paper.
    if(!matchMedia('(max-width:810px)').matches){
      reader.closest('.workbench').scrollIntoView({block:'start',behavior:state.reduce?'instant':'smooth'});
    }
  };
  function choose(i){
    active=round(i);
    const index=mod(active);
    selection.forEach((r,n)=>r.setAttribute('aria-current',String(index===n)));
    note.textContent=data[index].title;
    wake();
  }
  const nearest=i=>active+(mod(i-active+N/2)-N/2);
  data.forEach(({grade,title},i)=>{
    const row=document.createElement('button');
    row.type='button';row.className='scan-row';row.style.setProperty('--i',i);
    row.innerHTML='<i></i><b></b><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 19 19 5M5 5h14v14"/></svg>';
    row.querySelector('i').textContent=grade;row.querySelector('b').textContent=title;
    row.onclick=()=>{choose(nearest(i));read(i)};
    row.onpointerenter=row.onfocus=()=>{if(open&&state.exit<.03)choose(nearest(i))};
    list.append(row);selection.push(row);
  });
  choose(brief.index??0);
  brief.selectCover=i=>{
    if(mod(active)===i)return;
    choose(nearest(i));
    if(state.exit>.94)q=active;
  };
  function turn(on){
    override=on?1:0;scrollRef=scrollY;wake();
    if(!on&&menu.contains(document.activeElement))button.focus({preventScroll:true});
  }
  button.onclick=()=>turn(!open);
  find('.paper-next').onclick=()=>choose(active+1);
  find('.paper-prev').onclick=()=>choose(active-1);
  find('.paper-read').onclick=()=>read(active);
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||state.exit>.09||document.querySelector('dialog[open]')||
      e.target.closest('input,textarea,.cs-head,.cs-chat-wrap,[contenteditable=true],.scan-list')&&e.key!=='Escape')return;
    if(e.key==='Escape'&&open)turn(false);
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(active+(e.key==='ArrowRight'?1:-1))}
  });
  function hit(e){
    const b=canvas.getBoundingClientRect();
    cursor.set((e.clientX-b.left)/b.width*2-1,1-2*(e.clientY-b.top)/b.height);
    ray.setFromCamera(cursor,camera);
    return ray.intersectObjects(links,false).find(({object})=>object.visible&&object.material.uniforms.settings.value.y>.43)?.object.userData.page??-1;
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,start:q,dist:0,v:0,time:performance.now(),index:hit(e)};
  };
  canvas.onpointermove=e=>{
    if(!e.isPrimary)return;
    if(!drag){
      hover=hit(e);canvas.classList.toggle('pointing',hover!==-1);wake();return;
    }
    const dist=drag.x-e.clientX,now=performance.now();
    const delta=(dist-drag.dist)/max(10,now-drag.time);
    drag.time=now;drag.v=lerp(drag.v,delta,.54);drag.dist=dist;
    if(abs(dist)>4||drag.moved){
      drag.moved=true;hover=-1;canvas.classList.add('dragging');
      q=drag.start+dist/(vh*.51);wake();
    }
  };
  canvas.onpointerleave=()=>{hover=-1;wake()};
  canvas.onlostpointercapture=canvas.onpointerup=e=>{
    if(!drag)return;
    const {index,v,time,moved}=drag;drag=null;
    canvas.classList.remove('dragging');
    if(moved)choose(q+clamp(performance.now()-time<104?v*.34:0,-1.1,1.1));
    else if(index!==-1&&e.type==='pointerup'){
      if(mod(active)===index)read(active);
      else choose(nearest(index));
    }
  };
  function fit(s){
    vw=s.w;vh=s.h;
    camera.aspect=vw/vh;camera.position.z=3.35;
    depth=max(1.45,1.18/camera.aspect,1.09*vh/max(vh*.589,vh-min(241,max(148,vh*.234))));
    breadth=depth*camera.aspect;
    camera.fov=Math.atan2(depth*.5,camera.position.z)*360/PI;
    camera.updateProjectionMatrix();
  }
  return {fit,continuous:true,draw(s){
    // When a reader opens the index by hand, keep the paper stacked
    // until the scroll catches up. Reverse direction to leave it early.
    if(override!==null){
      const travel=(scrollY-scrollRef)*(override?1:-1);
      if(travel < -4 || (override?s.amount>=.91:s.amount<=.035))override=null;
      else if(travel>0)scrollRef=scrollY;
    }
    const goal=override??smooth(.035,.91,s.amount);
    const k=s.reduce?1:1-exp(-s.dt*9.75);
    opening=lerp(opening,goal,k);
    if(abs(opening-goal)<.00065)opening=goal;
    if(open!==(goal>.54)){
      open=goal>.54;
      button.setAttribute('aria-pressed',String(open));
      label.textContent=open?'All papers':'Reading list';
    }
    menu.inert=opening<.65;
    const spot=smooth(.36,.99,opening);
    stage.style.setProperty('--open',opening.toFixed(4));
    stage.style.setProperty('--spot',spot.toFixed(4));
    const last=q;
    if(!drag){
      q=lerp(q,active,s.reduce?1:1-exp(-s.dt*8.55));
      if(abs(q-active)<.0004)q=active;
    }
    const move=s.reduce?0:clamp((q-last)/max(.004,s.dt)*.086,-1,1);
    const f=opening,t=s.time,intro=1-s.enter;
    const mx=s.reduce?0:s.x,my=s.reduce?0:s.y;
    const home=breadth*.259*f,drift=.009*sin(t*.95);
    const scale=min(1,breadth*.52);
    let moving=abs(opening-goal)>.0006||abs(q-active)>.00035;
    for(let i=0;i<N;i++){
      const {mesh,pos,uniforms,base}=pages[i];
      const rel=mod(i-q+N/2)-N/2,d=abs(rel),dir=sign(rel);
      const far=smooth(0,1.2,d);
      const anim=sin(t*.89+i*1.38);
      const want=hover===i?1:0;
      const lift=pages[i].hover=lerp(pages[i].hover,want,k);
      if(abs(want-lift)>.001)moving=true;
      const offset=(.634*rel-.165*dir*max(0,d-1))*(.77+.23*scale);
      // A small lateral opening lets the two central leaves pass without
      // cutting through one another when the selection changes.
      const passing=sin(PI*clamp(d))**3;
      const ease=1-smooth(2.52,3,d);
      const size=lerp(1,min(.97,breadth*.453),f)*(1+.024*lift);
      const spread=(offset+dir*.124*passing)*(1-f*.97)*(1-.815*intro);
      const y=-.027*d*d+.002+anim*.009+.009*lift+.012*my;
      const x=home*(1+.053*d*f)+spread+.019*mx+.026*anim*far*(1-f);
      const z=-d*.39-.11*d*d+.036*lift-.02*far;
      mesh.visible=ease>.002;
      if(!mesh.visible)continue;
      mesh.position.set(x,lerp(y,.01-.021*d,f)-.074*intro+drift,z+.023*anim-intro*.46);
      mesh.rotation.set(-.061+.084*cos(t*.65+i)+.065*my+.27*intro,
        (-.102+.079*anim+.088*mx)*(1-f*.42)-.43*rel*(1-f)+.19*move+intro*.76,
        (.016-.115*rel*(1-f)-.015*cos(.8*t+i)+.018*mx)*(1-.44*f)+intro*.2,'YXZ');
      mesh.scale.setScalar(size);
      mesh.renderOrder=10-round(3*d);
      uniforms.side.value=dir;uniforms.settings.value.set(far,ease);
      const bend=.058+.053*far+.094*intro;
      for(let n=0;n<base.length;n+=3){
        const u=base[n]/aspect*2,v=base[n+1]*2;
        const roll=sin(2.52*u+.68*v+t*.92+i*.81);
        const up=(1-v)*.5,right=(1+u)*.5;
        pos.array[n+2]=bend*(u*u*.66+.43*roll-.41*v*u)+.038*up*up+.056*right*right*v*v+move*.14*(u*u-.2);
        pos.array[n]=base[n]-.014*u*u*u-.014*bend*roll;
        pos.array[n+1]=base[n+1]-.016*v*u*u+.016*up*roll;
      }
      pos.needsUpdate=true;mesh.geometry.computeVertexNormals();
    }
    shade.scale.set(4.9-2.4*f,1.06-.18*f,1);
    shade.position.set(home*1.38,-.58-.06*intro-.023*cos(t*.8),-1.05);
    R.render(scene,camera);
    return moving;
  }};
},{model:true});

window.AYStory?.(({q,el,chapter,panel,model,desk,tools,visit,reduced})=>{
  const blue='#2541d8',ivory='#f0f2f7',ink='#101726';
  const room=panel('gy-edition');
  chapter(room,'demo','Reading room',ivory,ink);
  room.append(tools);
  const brief=Studio.state.brief,reader=q('.gy-reader',desk),paper=q('.gy-print',desk);
  const grades=q('.gy-grades',desk),mast=q('.gy-mast h3',desk);
  grades.prepend(el('span','gy-label','Grade'));
  mast.prepend(el('i','gy-logo','<i></i><i></i><i></i>'));
  const sketch=el('canvas','gy-sketch');
  sketch.width=968;sketch.height=575;sketch.setAttribute('aria-hidden','true');
  q('.gy-tools',desk).prepend(sketch);
  const empty=el('div','gy-blank','<i></i><i></i><i></i>');empty.setAttribute('aria-hidden','true');desk.append(empty);
  const press=panel('gy-press');
  chapter(press,'press','Paper model',blue,'#fff');
  const copy=el('div','gy-byline',`<p></p><h2></h2><div class="gy-flip">
    <button type="button" class="gy-open">Read paper</button>
    <button type="button" aria-label="Previous paper" class="gy-return">←</button>
    <button type="button" aria-label="Next paper" class="gy-ahead">→</button></div>`);
  press.append(copy,model);
  const open=q('.gy-open',copy),prev=q('.gy-return',copy),next=q('.gy-ahead',copy);
  const before=q('.gy-prev',desk),after=q('.gy-next',desk);
  prev.onclick=()=>before.click();next.onclick=()=>after.click();
  open.onclick=()=>{
    if(reader.hidden)q('.gy-empty button',desk).click();
    reader.focus({preventScroll:true});visit(room);
  };
  const heading=q('h2',copy);
  let current=-1;
  function printInk(){
    sketch.hidden=!brief.drawInk;
    if(brief.drawInk&&current!=null)brief.drawInk(sketch.getContext('2d'),current,0,0,968,575);
  }
  function change(){
    const d=brief.papers[brief.index];
    empty.hidden=Boolean(d);
    prev.disabled=before.disabled;next.disabled=!d||after.disabled;
    if(current===brief.index)return;
    current=brief.index;
    heading.textContent=d?d.title:'Reading list';
    q('p',copy).textContent=d?['Fictional sample',d.type,'Grade '+d.grade].join('   ·   '):'Morning brief';
    open.textContent=d?'Read paper':'Show all papers';
    printInk();
    if(!reduced.matches){
      for(const n of [heading,paper,sketch])if(!n.hidden){
        n.getAnimations().forEach(a=>a.cancel());
        n.animate([{opacity:.23,translate:'0 13px'},{opacity:1,translate:'none'}],{duration:430,easing:'cubic-bezier(.16,.84,.3,1)'});
      }
    }
  }
  new MutationObserver(change).observe(paper,{childList:true});
  document.addEventListener('brief:ink',printInk,{once:true});
  change();
});
