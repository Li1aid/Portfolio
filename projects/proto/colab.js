/* CoLab. Three connected activities based on the original lesson. */
(()=>{
  'use strict';
  if(document.documentElement.classList.contains('wide-project')){
    Studio.state.layout={n:6,g:12,m:24,progress:0,members:[],version:0};
    return;
  }
    var CH = [['Intro', 0, 3, 8, 20], ['Why grids', 45, 2, 16, 20], ['Columns', 185, 12, 12, 16], ['Baseline', 332, 6, 8, 12], ['Responsive', 550, 4, 20, 16], ['Breaking', 680, 8, 6, 10]], END = 765;
    var T = {
      k: ['Kerning', '字距調整', 'The adjustment of space between individual letter pairs to achieve visually pleasing and readable typography. Professional designers fine-tune kerning to create harmonious text.'],
      r: ['Visual Rhythm', '視覺節奏', 'The pattern created by repeating visual elements that guide the eye through a composition. It creates a sense of organized movement and helps establish visual hierarchy.'],
      n: ['Negative Space', '負空間', 'The empty space around and between design elements. Also called white space, it’s crucial for creating balance, improving readability, and directing viewer attention.'],
      h: ['Hierarchy', '視覺層級', 'The arrangement of elements to show their order of importance through size, color, contrast, and placement. Good hierarchy guides viewers through content naturally.']
    };
    var G = { Personality: ['Calm', 'Detail-oriented', 'Empathetic', 'Open-Minded', 'Passionate', 'Reflective'], Strengths: ['Communication', 'Concepts', 'Prototyping', 'Research', 'Technical', 'Visualization'], 'Team Role': ['Critic', 'Facilitator', 'Implementer', 'Innovator', 'Leader', 'Strategist'] };
    var AN = [['Koala', '#8B8880'], ['Wombat', '#74513A'], ['Cockatoo', P.yellow], ['Emu', P.blue], ['Kookaburra', P.green], ['Platypus', P.red]];
    var MATES = [
      [0, 'Mixed-methods researcher. Diary study enjoyer.', 'Reflective', 'Research', 'Critic'],
      [1, 'Design systems & prototyping.', 'Detail-oriented', 'Prototyping', 'Implementer'],
      [2, 'Frontend dev. Accessibility advocate.', 'Passionate', 'Technical', 'Implementer'],
      [3, 'Motion & micro-interactions.', 'Open-Minded', 'Visualization', 'Innovator'],
      [4, 'Service design & facilitation.', 'Empathetic', 'Communication', 'Facilitator'],
      [5, 'Data viz & product thinking.', 'Calm', 'Concepts', 'Strategist']
    ];

  const image=name=>'../Assets/classroom/'+name.toLowerCase()+'.webp';
  const labels=[
    'A grid gives different elements a common alignment.',
    'Align the type and illustration along the same edges.',
    'Try six columns, then twelve. Watch the width of each strip.',
    'A baseline grid keeps rows of type aligned.',
    'Narrow layouts need fewer columns and room at the edges.',
    'Let one element cross the grid to draw attention.'
  ];
  const grid=Studio.state.layout={n:3,g:8,m:20,progress:0};
  Studio.linkViews({
    lecture:['lecture','Try the lesson'],terms:['kerning','Explore the glossary'],team:['team','Build a team']
  });
  P.mount('proto',root=>{
    root.innerHTML=`
    <div class="co-lesson">
      <div class="co-sheet">
        <div class="co-grid" aria-hidden="true"></div>
        <div class="co-slide">
          <div class="co-kicker"><span>CoLab</span>Interaction design</div>
          <strong>Grid<br>systems</strong>
          <div class="co-bird"><img src="${image('Kookaburra')}" alt="CoLab’s kookaburra"></div>
          <div class="co-rule"><span></span><span></span><span></span></div>
        </div>
      </div>
      <section class="co-config"><h3></h3><p></p><div class="co-sliders"></div></section>
    </div>
    <div class="co-player">
      <button type="button" class="co-play"><svg width="19" height="19" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><path d="M5 3 17 10 5 17Z"/><path d="M5 3H9V17H5ZM12 3H16V17H12Z"/></svg></button>
      <span class="co-position">00:00</span>
      <input class="co-time" type="range" min="0" max="765" step="1" value="0" aria-label="Lecture position">
      <span>12:45</span><span class="co-speed">34×</span>
    </div>
    <div class="co-chapters" role="group" aria-label="Lecture chapters"></div>`;
    const $=s=>root.querySelector(s),sheet=$('.co-sheet'),play=$('.co-play'),seek=$('.co-time');
    let t=0,chapter=-1,playing=false;
    const bars=Array.from({length:12},()=>P.h('i',{},$('.co-grid')));
    const time=s=>[Math.floor(s/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':');
    const chapters=CH.map(([name,at],i)=>{
      const b=P.h('button',{type:'button',text:name},$('.co-chapters'));
      P.h('span',{text:time(at)},b);
      b.onclick=()=>{playing=false;chapter=-1;set(at);Studio.show('lecture')};
      return b;
    });
    const knobs=[['n','Columns',1,12],['g','Gutter',0,24],['m','Margin',0,32]].map(([key,title,min,max])=>{
      const label=P.h('label',{text:title},$('.co-sliders'));
      const num=P.h('span',{},label);
      const input=P.range(label,min,max,grid[key],1,title,value=>{
        playing=false;grid[key]=value;draw();set(t);Studio.show('lecture');
      });
      return {key,input,num};
    });
    function draw(){
      const {n,g,m}=grid;
      // Project the same 640 px slide onto narrow displays.
      const factor=sheet.clientWidth/640;
      const gap=Math.min(g*factor,Math.max(0,(sheet.clientWidth-m*factor*2-n*5)/Math.max(1,n-1)));
      sheet.style.setProperty('--mg',m*factor+'px');sheet.style.setProperty('--gg',gap+'px');
      sheet.style.setProperty('--n',n);
      const fraction=(sheet.clientWidth-2*m*factor+gap)/n;
      const lead=Math.abs(Math.round(n/2)*fraction-gap);
      sheet.style.setProperty('--lead',P.clamp(lead,sheet.clientWidth*.38,sheet.clientWidth*.58)+'px');
      bars.forEach((el,i)=>el.hidden=i>=n);
      for(const {key,input,num} of knobs){
        input.value=grid[key];num.textContent=grid[key]+(key==='n'?'':' px');Studio.track(input);
      }
      sheet.dataset.chapter=chapter;
      Studio.paint();
    }
    function set(at){
      t=P.clamp(at,0,END);grid.progress=t/END;
      const index=CH.findLastIndex(x=>x[1]<=t);
      if(t>=END)playing=false;
      if(index!==chapter){
        chapter=index;
        const [name,,n,g,m]=CH[index];
        Object.assign(grid,{n,g,m});
        $('.co-config h3').textContent=name;
        $('.co-config p').textContent=labels[index];
        chapters.forEach((b,i)=>b.setAttribute('aria-current',String(i===index)));
        draw();
      }
      play.setAttribute('aria-label',playing?'Pause lecture':'Play lecture');
      play.dataset.playing=String(playing);
      $('.co-position').textContent=time(t);
      seek.value=Math.floor(t);seek.setAttribute('aria-valuetext',CH[chapter][0]+', '+time(t));
      Studio.track(seek);
    }
    play.onclick=()=>{playing=!playing;set(t===END?0:t);Studio.show('lecture')};
    seek.oninput=()=>{playing=false;set(+seek.value);Studio.show('lecture')};
    seek.onkeydown=e=>{
      const target={ArrowRight:t+5,ArrowUp:t+5,ArrowDown:t-5,ArrowLeft:t-5,PageDown:CH[Math.max(0,chapter-1)][1],PageUp:CH[Math.min(chapter+1,CH.length-1)][1]}[e.key];
      if(target==null)return;
      e.preventDefault();playing=false;set(target);Studio.show('lecture');
    };
    new ResizeObserver(draw).observe(sheet);
    set(0);
    P.loop(root,dt=>{if(playing&&!root.hidden)set(t+dt*.034)});
    Studio.onPart(id=>{if(id!=='lecture'&&playing){playing=false;set(t)}});
  });

  P.mount('proto2',root=>{
    root.innerHTML=`
    <div class="co-poster-wrap">
      <div class="co-poster" aria-hidden="true"><strong>WAVE</strong>
        <svg viewBox="0 0 360 158" fill="none" preserveAspectRatio="none"></svg>
        <span>Typography<br>Composition Workshop</span>
      </div>
    </div>
    <section class="co-study">
      <h3>Typography workshop</h3>
      <p class="co-copy"></p>
      <div class="co-definition" aria-live="polite"><h4></h4><p></p></div>
      <p class="co-help">Select terms to keep their effects on the poster.</p>
    </section>`;
    const $=s=>root.querySelector(s),poster=$('.co-poster'),copy=$('.co-copy'),pinned=new Set(),buttons={};
    for(let i=0;i<7;i++)P.s('path',{d:'M-10 '+(39+15*i)+' C68 '+(-76+i*15)+' 186 '+(180+4*i)+' 365 '+(12+6*i),stroke:i%2?P.ink:'#f26b38','stroke-width':8},$('svg'));
    let hover=null,last='k';
    function draw(){
      for(const [key,btn] of Object.entries(buttons)){
        poster.classList.toggle('term-'+key,pinned.has(key)||hover===key);
        btn.setAttribute('aria-pressed',String(pinned.has(key)));
      }
      const [en,ch,desc]=T[last];
      grid.effects=Object.keys(buttons).filter(key=>pinned.has(key)||hover===key);
      grid.term=[en,ch];grid.kerning=pinned.has('k')||hover==='k';
      grid.version=(grid.version||0)+1;Studio.paint();
      const title=$('.co-definition h4');
      title.textContent=en;P.h('span',{text:ch,lang:'zh-Hant'},title);
      $('.co-definition p').textContent=desc;
    }
    for(const [k,label] of [['','Adjust the '],['k','kerning'],['',' in the title. Use '],['r','visual rhythm'],['',' and '],['n','negative space'],['',' to establish a clear '],['h','hierarchy'],['','.']]){
      if(!k){copy.append(label);continue}
      const btn=P.h('button',{type:'button',text:label},copy);
      buttons[k]=btn;
      btn.onpointerenter=e=>{if(e.pointerType!=='touch'){hover=last=k;draw()}};
      btn.onpointerleave=btn.onblur=()=>{hover=null;draw()};
      btn.onfocus=()=>{hover=last=k;draw()};
      btn.onclick=()=>{
        last=k;hover=null;
        if(pinned.has(k))pinned.delete(k);else pinned.add(k);
        draw();Studio.show('kerning');
      };
    }
    draw();
  });

  P.mount('proto3',root=>{
    root.innerHTML=`
      <section class="co-personal"><h3>Your profile</h3><form></form>
        <section class="co-mix"><h3>Your team</h3><div class="co-slots"></div></section>
      </section>
      <section class="co-roster">
        <header><h3>Classmates</h3><span role="status"></span></header>
        <div class="co-options"></div>
      </section>
      <div class="co-coverage"></div>`;
    const $=s=>root.querySelector(s),team=[],me={},icons={},badges={};
    for(const [key,items] of Object.entries(G)){
      const lab=P.h('label',{text:key==='Team Role'?'Team role':key},$('form'));
      const select=P.h('select',{'aria-label':key},lab);
      P.h('option',{text:'Choose…',value:''},select);
      for(const text of items)P.h('option',{text,value:text},select);
      select.onchange=()=>{me[key]=select.value;update()};
    }
    const options=MATES.map(([idx,bio,trait,skill,role],i)=>{
      const name=AN[idx][0];
      const btn=P.h('button',{type:'button',title:bio},$('.co-options'));
      icons[i]=P.h('img',{src:image(name),alt:'',width:80,height:80},btn);
      P.h('b',{text:name},btn);P.h('span',{text:trait},btn);
      P.h('span',{text:skill+' · '+role},btn);
      btn.setAttribute('aria-description',bio);
      btn.onclick=()=>{
        const index=team.indexOf(i);
        if(index!==-1)team.splice(index,1);else if(team.length<3)team.push(i);
        update();Studio.show('team');
      };
      return btn;
    });
    const slots=Array.from({length:4},(_,i)=>P.h('span',{text:i?'':'You'},$('.co-slots')));
    for(const key of ['Strengths','Team Role']){
      const row=P.h('div',{},$('.co-coverage'));
      P.h('b',{text:key==='Team Role'?'Roles':key},row);
      for(const t of G[key])badges[t]=P.h('span',{text:t},row);
    }
    function update(){
      grid.members=team.map(i=>[AN[MATES[i][0]][0],MATES[i][3],P.paper]);
      grid.version++;Studio.paint();
      $('.co-roster header span').textContent=team.length===3?'Team full · select a member to remove':(3-team.length)+' spot'+(team.length===2?'':'s')+' left';
      options.forEach((btn,i)=>{
        const on=team.includes(i);
        btn.setAttribute('aria-pressed',String(on));btn.disabled=!on&&team.length===3;
      });
      const values=[me.Strengths,me['Team Role']];
      for(const m of team)values.push(MATES[m][3],MATES[m][4]);
      slots.forEach((el,i)=>{
        if(!i)return;
        const id=team[i-1];
        el.replaceChildren();
        if(id!==undefined){
          const img=icons[id].cloneNode();img.alt=AN[id][0];el.append(img);
        }
      });
      for(const [name,el] of Object.entries(badges)){
        el.classList.toggle('covered',values.includes(name));
        el.setAttribute('aria-label',name+(values.includes(name)?', covered':', open'));
      }
    }
    update();
  });
})();
