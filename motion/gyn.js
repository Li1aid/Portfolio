/* Six printed sheets. Each page takes its exact title and classification
   from the brief. The geometric ink studies are decoration, not charts. */
'use strict';
if(document.documentElement.classList.contains('wide-project')){
  const {PI,sin,cos,pow}=Math,TAU=2*PI,ink='#111622',blue='#2544e4';
  Studio.state.brief.lineArt=(c,i)=>{
    const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
    const ellipse=(x,y,rx,ry,a=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.stroke()};
    c.save();c.beginPath();c.rect(56,699,968,580);c.clip();
    // Leave a small unprinted margin around the two long wave studies.
    if(i===0||i===4){
      c.translate(540,989);c.scale(.98,i===0?.87:.80);c.translate(-540,-989);
    }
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
}
window.ProjectOpening?.(async ({stage,state,find,smooth,lerp,clamp,wake,PI,T,renderer})=>{
  const {min,max,round,abs,exp,cos,sin,sign}=Math;
  const canvas=find('.mx-view'),button=find('.press-open'),label=find('span',button);
  const menu=find('.scan-list'),list=find('div',menu),note=find('.paper-note');
  const brief=Studio.state.brief,data=brief.papers,N=data.length,mod=i=>((i%N)+N)%N;
  const R=renderer(canvas,3220000,true);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.1,35);
  const ray=new T.Raycaster(),cursor=new T.Vector2(),ink='#111622',blue='#2544e4';
  const W=1080,H=1440,aspect=W/H;
  await document.fonts.load('540 84px "Inter Tight"').catch(()=>{});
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
    set(36,540,-.81);word('Priority '+doc.grade,1024,206,true);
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
    brief.lineArt(c,i);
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
  // Both leaves of the reader and the filing pocket use the original cover texture.
  // The miniature also runs on the home page without a reader or a renderer here.
  brief.drawInk=(ctx,i,x,y,w,h)=>{
    ctx.drawImage(pages[i].uniforms.sheet.value.image,56,707,968,575,x,y,w,h);
  };
  brief.cover=i=>pages[i].uniforms.sheet.value.image;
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
  const handheld=document.documentElement.classList.contains('phone-site');
  const read=i=>brief.read(mod(i));
  function choose(i){
    active=round(i);
    const index=mod(active);
    if(filter!=='All'&&data[index].grade!==filter)filterRows('All');
    selection.forEach((r,n)=>r.setAttribute('aria-current',String(index===n)));
    note.textContent=data[index].title;
    brief.preview?.(index);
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
  // Priorities apply to the research team's reading order, not evidence quality.
  let filter='All';
  const choices=[...menu.querySelectorAll('[data-priority]')];
  function filterRows(value){
    filter=value;
    brief.priority=value;
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.priority===value)));
    selection.forEach((row,i)=>{row.hidden=value!=='All'&&data[i].grade!==value});
  }
  choices.forEach(b=>b.onclick=()=>{
    filterRows(b.dataset.priority);
    if(selection[mod(active)].hidden)choose(nearest(selection.findIndex(r=>!r.hidden)));
    else brief.preview?.(mod(active));
  });
  function step(n){
    let next=active+n;
    if(open)while(selection[mod(next)].hidden)next+=n;
    choose(next);
  }
  brief.filter=filterRows;
  filterRows(filter);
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
  find('.paper-next').onclick=()=>step(1);
  find('.paper-prev').onclick=()=>step(-1);
  find('.paper-read').onclick=()=>read(active);
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||state.exit>.09||document.querySelector('dialog[open]')||
      e.target.closest('input,textarea,.cs-head,.cs-chat-wrap,[contenteditable=true],.scan-list')&&e.key!=='Escape')return;
    if(e.key==='Escape'&&open)turn(false);
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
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
      q=drag.start+dist/(handheld?min(vh*.51,vw*.53):vh*.51);wake();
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
    if(handheld&&vw<vh)depth=max(1.67,1.035/camera.aspect);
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
      if(!open&&filter!=='All'){
        filterRows('All');brief.preview?.(mod(active));
      }
      label.textContent=open?'All covers':'Morning brief';
    }
    menu.inert=opening<.65;
    if(handheld&&opening<.01&&menu.scrollTop)menu.scrollTop=0;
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
    const home=breadth*(handheld?.66:.259)*f,drift=.009*sin(t*.95);
    const rise=handheld&&vw<vh?depth*.044:0;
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
      mesh.position.set(x,lerp(y,.01-.021*d,f)-.074*intro+drift+rise,z+.023*anim-intro*.46);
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
    shade.position.set(home*1.38,rise-.58-.06*intro-.023*cos(t*.8),-1.05);
    R.render(scene,camera);
    return moving;
  }};
},{model:true});


window.AYStory?.(({el,q,all,panel,chapter,visit,watch,clamp,reduced})=>{
  const brief=Studio.state.brief,docs=brief.samples;
  const handheld=document.documentElement.classList.contains('phone-site');
  const blue='#233fe2',ink='#141928',white='#fffef9';
  const arrow=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>`;
  const mark=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.58" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 3h13v18L12 16.5 5.5 21Z"/></svg>`;
  const download=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 2v14M6 10l6 6 6-6M3 16v5h18v-5"/></svg>`;
  const grade={A:'Read first',B:'Read next',C:'Skim'};
  // These excerpts only describe the six fictional interface samples.
  // Keep the English citation visible even when reading the Chinese brief.
  const translated=[
    ['子宫内膜异位症相关疼痛管理共识更新','旧版将随访要点放在正文的不同章节中。','新版把随访时间、疼痛记录和患者反馈整理在同一张表里，便于逐项核对。','新增的两栏分别记录睡眠和日常活动受到的影响。'],
    ['多囊卵巢综合征的两种促排卵方案比较','两组的活产率有差异吗？','多中心、双盲随机试验，以活产为主要结局。','A 组的活产率较高，两组的多胎妊娠率相近。','受试者的年龄和体重普遍低于门诊常见人群。'],
    ['错过常规筛查人群的 HPV 自采样研究','邮寄自采样包能否提高筛查参与率？','基于人群的队列研究，通过登记系统随访。','收到采样包的人群参与率更高，逾期最久的人群变化最明显。','阳性结果的后续随访受当地门诊接诊能力限制。'],
    ['阴道微生物群与反复种植失败','现有研究发现了哪些关联？','系统综述，纳入研究以小样本观察性研究为主。','多项研究观察到关联，但对何种菌群特征有利尚无统一定义。','不同研究的采样方法差异较大，干预研究很少。'],
    ['轮班人群的睡眠中断与月经周期紊乱','轮值夜班与月经周期紊乱是否相关？','前瞻性队列研究，使用可穿戴设备记录睡眠。','在频繁轮值夜班的人群中，周期不规律的报告更常见。','周期数据来自自报，研究只覆盖一种职业。'],
    ['子宫腺肌病病灶内的巨噬细胞行为','病灶内的免疫细胞有哪些变化？','研究使用组织样本和小鼠模型。','不同病灶深度的巨噬细胞类型分布存在差异。','样本量小，未观察临床结局。']
  ];
  const fields=[['Question','核心问题'],['Study design','研究设计'],['Findings','主要结果'],['Limitations','局限性']];
  const compare=[['Previous edition','旧版'],['Updated edition','新版'],['New fields','新增字段']];
  const contents=(i,cn)=>{
    const d=docs[i];
    const values=cn?translated[i].slice(1):d.was?
      ['The earlier edition spread its follow-up notes across several chapters.',
       'One table now brings follow-up dates, pain diaries and patient feedback together.',
       'Two new fields record how pain affects sleep and daily activities.']:[d.q,d.d,d.r,d.l];
    return (d.was?compare:fields).map((labels,j)=>[labels[Number(cn)],values[j]]);
  };
  const reader=panel('gr-reading',`
    <article class="gr-book" tabindex="-1" aria-label="Bilingual paper summary">
      <div class="gr-left gr-leaf">
        <header><span class="gr-kind"></span><span class="gr-priority"></span></header>
        <h2></h2>
        <canvas class="gr-ink" width="968" height="575" aria-hidden="true"></canvas>
        <footer><span>Fictional paper</span><time>08:00</time></footer>
      </div>
      <div class="gr-right gr-leaf">
        <header><span>Research brief</span>
          <div class="gr-lang" role="group" aria-label="Summary language">
            <button type="button" lang="en" aria-pressed="true">English</button>
            <button type="button" lang="zh-Hans" aria-pressed="false">中文</button>
          </div>
        </header>
        <div class="gr-abstract" aria-live="polite"><h3 hidden></h3><dl></dl></div>
        <footer>
          <button type="button" class="gr-save" aria-pressed="false">${mark}<span>Save paper</span></button>
          <button type="button" class="gr-library">Saved papers <span></span> ${arrow}</button>
        </footer>
      </div>
    </article>
    <div class="gr-reader-nav" role="group" aria-label="Turn the page">
      <button type="button" aria-label="Previous paper">${arrow}</button>
      <span aria-live="polite"></span>
      <button type="button" aria-label="Next paper">${arrow}</button>
      <button type="button" class="gr-clear" hidden>Show all papers</button>
    </div>`);
  chapter(reader,'demo','Research brief',blue,'white');
  const book=q('.gr-book',reader),left=q('.gr-left',book),right=q('.gr-right',book);
  const chart=q('canvas',left),notes=q('.gr-abstract',right),language=all('.gr-lang button',right);
  const save=q('.gr-save',right),counter=q('.gr-reader-nav span',reader);
  const collection=panel('gr-collection',`
    <div class="gr-file" aria-hidden="true">
      <div class="gr-back"></div>
      <div class="gr-inserts"></div>
      <div class="gr-pocket">
        <span>${mark} <b></b></span>
        <i>Gyn Radar</i>
      </div>
    </div>
    <div class="gr-shelf">
      <h2>Saved papers</h2>
      <div class="gr-empty">
        <p>Each researcher keeps a personal collection from the team’s daily brief.</p>
        <button type="button" class="gr-start">${mark} Save the open paper</button>
      </div>
      <ul class="gr-files" aria-label="Saved papers"></ul>
      <div class="gr-export">
        <label><select aria-label="Download format">
          <option value="md">Markdown</option><option value="ris">RIS</option><option value="bib">BibTeX</option>
        </select></label>
        <button class="gr-get" type="button">${download} Export</button>
      </div>
      <button type="button" class="gr-again">${arrow} Back to the brief</button>
    </div>`);
  chapter(collection,'saved','Saved papers',white,ink);
  collection.tabIndex=-1;
  const stack=q('.gr-inserts',collection),list=q('.gr-files',collection);
  const shelfButton=el('a','gr-to-shelf',mark+'Saved papers');
  shelfButton.href='#saved';
  q('.mx-scroll').replaceWith(shelfButton);
  if(handheld){
    const jump=el('a','gr-fallback','Read summary'+arrow);
    jump.href='#demo';
    jump.onclick=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();brief.read(current)}};
    shelfButton.after(jump);
  }
  let current=0,chinese=false,turning;
  const favourites=new Set();
  const storageKey='ay-sample-collection-v1';
  try{
    for(const id of JSON.parse(sessionStorage.getItem(storageKey)||'[]')){
      if(Number.isInteger(id)&&docs[id])favourites.add(id);
    }
  }catch{}
  function paintPaper(){
    const c=chart.getContext('2d');
    c.clearRect(0,0,chart.width,chart.height);
    c.save();c.translate(-56,-707);brief.lineArt(c,current);c.restore();
  }
  function renderText(){
    const rows=contents(current,chinese),dl=q('dl',notes);
    notes.lang=chinese?'zh-Hans':'en';
    language.forEach((button,i)=>button.setAttribute('aria-pressed',String(Boolean(i)===chinese)));
    q('h3',notes).hidden=!chinese;
    q('h3',notes).textContent=translated[current][0];
    dl.replaceChildren();
    for(const [label,text] of rows){
      const group=el('div','');
      const title=el('dt',''),body=el('dd','');
      title.textContent=label;body.textContent=text;group.append(title,body);dl.append(group);
    }
  }
  language.forEach((button,i)=>button.onclick=()=>{
    chinese=Boolean(i);renderText();
    if(!reduced.matches)notes.animate([{opacity:.28},{opacity:1}],{duration:225});
  });
  function paintStack(){
    const indices=[...favourites].slice(-3);
    stack.classList.toggle('gr-unfiled',!indices.length);
    if(!indices.length)indices.push(current);
    stack.replaceChildren();
    indices.forEach((id,i)=>{
      const page=el('div','gr-insert');
      const canvas=el('canvas','');
      canvas.width=648;canvas.height=864;
      if(brief.cover)canvas.getContext('2d').drawImage(brief.cover(id),0,0,648,864);
      else{
        const c=canvas.getContext('2d');c.scale(.6,.6);
        c.fillStyle=ink;c.font='bold 58px Arial';c.fillText(docs[id].type,60,134);
        brief.lineArt?.(c,id);
      }
      const delta=i-(indices.length-1)/2;
      page.style.setProperty('--order',delta);
      page.append(canvas);stack.append(page);
    });
  }
  function updatePocket(){
    brief.saved=favourites.has(current);
    save.setAttribute('aria-pressed',String(brief.saved));
    q('span',save).textContent=brief.saved?'Saved':'Save paper';
    q('.gr-library span',right).textContent='('+favourites.size+')';
    q('.gr-pocket b',collection).textContent=favourites.size+(favourites.size===1?' paper':' papers');
    q('.gr-export',collection).hidden=list.hidden=!favourites.size;
    q('.gr-empty',collection).hidden=Boolean(favourites.size);
    list.replaceChildren();
    for(const id of favourites){
      const row=el('li','',`<button class="gr-load" type="button"></button><button type="button" class="gr-drop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg></button>`);
      const [load,drop]=row.children;
      load.textContent=docs[id].t;load.onclick=()=>brief.read(id);
      drop.setAttribute('aria-label','Remove '+docs[id].t);
      drop.onclick=()=>{
        const pos=[...list.children].indexOf(row);
        toggle(id);(list.children[pos]?.lastElementChild||list.lastElementChild?.lastElementChild||q('.gr-start',collection)).focus({preventScroll:true});
      };
      list.append(row);
    }
    paintStack();
  }
  function toggle(i){
    if(favourites.has(i))favourites.delete(i);else favourites.add(i);
    try{sessionStorage.setItem(storageKey,JSON.stringify([...favourites]))}catch{}
    updatePocket();
    brief.version++;Studio.paint();
    if(!reduced.matches){
      const target=stack.lastElementChild?.firstElementChild;
      target?.animate([{translate:'0 -23%',opacity:0},{translate:'0',opacity:1}],{duration:510,easing:'cubic-bezier(.13,.68,.2,1)'});
      q('svg',save).animate([{scale:1},{scale:1.33},{scale:1}],{duration:340});
    }
  }
  save.onclick=()=>toggle(current);
  q('.gr-start',collection).onclick=()=>{toggle(current);q('.gr-get',collection).focus({preventScroll:true})};
  function openShelf(){
    visit(collection);collection.focus({preventScroll:true});
  }
  q('.gr-library',reader).onclick=openShelf;
  shelfButton.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();openShelf();
  };
  q('.gr-again',collection).onclick=()=>brief.read(current);
  // Exports identify the samples explicitly. No journal IDs or invented authors.
  q('.gr-get',collection).onclick=()=>{
    const format=q('select',collection).value;
    const body=[...favourites].map(id=>{
      const {t,g}=docs[id],tag='Fictional paper for the Gyn Radar interface demo';
      if(format==='bib')return `@misc{sample_${id+1},\n  title = {{${t}}},\n  note = {${tag}}\n}`;
      if(format==='ris')return `TY  - GEN\r\nTI  - ${t}\r\nN1  - ${tag}\r\nER  - \r\n`;
      return ['# '+t,tag,'Reading priority '+g,translated[id][0],
        ...[false,true].flatMap(cn=>contents(id,cn).map(([label,value])=>'## '+label+'\n\n'+value))].join('\n\n');
    }).join(format==='ris'?'\r\n':'\n\n');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([body+'\n'],{type:'text/plain;charset=utf-8'}));
    link.download='gyn-radar-samples.'+format;link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),3000);
  };
  function leafCopy(src){
    const copy=src.cloneNode(true);copy.inert=true;copy.setAttribute('aria-hidden','true');
    q('canvas',copy)?.getContext('2d').drawImage(chart,0,0);
    return copy;
  }
  const clear=q('.gr-clear',reader);
  const nav=all('.gr-reader-nav button[aria-label]',reader);
  const indices=()=>docs.map((_,i)=>i).filter(i=>!brief.priority||brief.priority==='All'||docs[i].g===brief.priority);
  function paging(){
    const items=indices();
    counter.textContent=(items.indexOf(current)+1)+' / '+items.length;
    clear.hidden=items.length===docs.length;
    nav.forEach(button=>button.disabled=items.length<2);
  }
  clear.onclick=()=>{brief.filter?.('All');paging();nav[1].focus({preventScroll:true})};
  function show(id,direction=0){
    if(brief.priority&&brief.priority!=='All'&&docs[id].g!==brief.priority)brief.filter('All');
    current=brief.index=id;brief.version++;
    const doc=docs[id];
    q('.gr-kind',left).textContent=doc.type;
    q('.gr-priority',left).textContent=doc.g+' · '+grade[doc.g];
    q('h2',left).textContent=doc.t;
    paging();
    renderText();paintPaper();updatePocket();
    if(direction)brief.selectCover?.(id);
    Studio.paint();
  }
  function flip(direction){
    const items=indices();if(items.length<2)return;
    turning?.remove();turning=null;
    if(handheld){
      const start=reader.getBoundingClientRect().top;
      show(items[(items.indexOf(current)+direction+items.length)%items.length],direction);
      if(!reduced.matches)book.animate([{opacity:.55,translate:direction*28+'px'},{opacity:1,translate:'0px'}],{duration:280,easing:'ease-out'});
      if(start<-64)visit(reader);
      return;
    }
    const move=!reduced.matches&&book.clientWidth>0;
    const front=move&&leafCopy(direction>0?right:left);
    show(items[(items.indexOf(current)+direction+items.length)%items.length],direction);
    if(!move)return;
    const page=el('div','gr-turn '+(direction>0?'gr-forward':'gr-reverse'));
    turning=page;
    const back=leafCopy(direction>0?left:right);
    page.append(front,back);book.append(page);
    page.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(-180*direction)+'deg)'}],
      {duration:570,easing:'cubic-bezier(.3,.08,.18,1)',fill:'both'}).onfinish=()=>{
        page.remove();if(turning===page)turning=null;
      };
  }
  nav.forEach((b,i)=>b.onclick=()=>flip(i?1:-1));
  if(handheld){
    let touch;
    book.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='touch'||!e.isPrimary||e.target.closest('button'))return;
      touch={id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    book.addEventListener('pointercancel',()=>{touch=null});
    book.addEventListener('pointerup',e=>{
      if(touch?.id!==e.pointerId)return;
      const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
      touch=null;
      if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)flip(dx<0?1:-1);
    });
  }
  reader.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();flip(e.key==='ArrowRight'?1:-1);
  });
  brief.preview=id=>{if(id!==current)show(id);else paging()};
  brief.read=id=>{
    if(id!==current)show(id);else paging();
    brief.selectCover?.(id);visit(reader);
    book.focus({preventScroll:true});
  };
  document.addEventListener('brief:ink',()=>{paintPaper();paintStack()});
  show(brief.index??0);
  watch(reader,({top,h,reduced})=>{
    const p=reduced?0:clamp((top/h-.025)/.8);
    book.style.setProperty('--fold',(p*p*(3-2*p)).toFixed(4));
  });
  watch(collection,({top,h,reduced})=>{
    const p=reduced?0:clamp(top/h);
    collection.style.setProperty('--file-in',(p*p).toFixed(4));
  });
});
