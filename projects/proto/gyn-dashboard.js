// Gyn Radar: the morning brief as the researcher meets it. Grades, tiers, the fields of the reading card,
// the TCM transfer band and the guideline diff are the real structure of the product. The six papers are made up.
(function () {
  const P=window.P;
  var D = [
    { g: 'A', type: 'Guideline', tier: 'Guideline', iff: '—', t: 'Updated consensus on managing endometriosis-associated pain', core: 'First-line advice changes; worth reading in full.',
      was: 'Surgery considered early when pain persists after one hormonal option.', now: 'Two hormonal options tried first; surgery after shared decision-making, with imaging before referral.',
      tcm: 'Where the new pathway leaves a waiting period before surgery, that window is a natural place to design an adjunct trial.' },
    { g: 'A', type: 'RCT', tier: 'Top general', iff: '39.2', q1: 'Q1', t: 'Two ovulation-induction regimens compared in polycystic ovary syndrome', core: 'Large, well-run trial on a question clinics face weekly.',
      q: 'Does regimen A lead to more live births than regimen B in first-line treatment?', d: 'Multicentre, double-blind, randomised; live birth as primary outcome.', r: 'Regimen A did better on the primary outcome; multiple-pregnancy rates were similar.', l: 'Participants were younger and leaner than a typical clinic population.',
      tcm: 'The live-birth endpoint and blinding scheme can be reused as the comparator arm for a herbal-adjunct study.' },
    { g: 'A', type: 'Cohort', tier: 'Ob-Gyn', iff: '8.7', q1: 'Q1', t: 'Self-sampling for HPV among women who miss routine screening', core: 'Implementation evidence, directly usable in outreach planning.',
      q: 'Does mailing a self-sampling kit bring under-screened women back into screening?', d: 'Population-based cohort with registry follow-up.', r: 'Participation rose in the kit group, most in the longest-overdue women.', l: 'Follow-up after a positive result depended on local clinic capacity.',
      tcm: 'Community TCM clinics are a possible distribution point; the registry linkage method is the reusable part.' },
    { g: 'B', type: 'Review', tier: 'Ob-Gyn', iff: '6.1', q1: 'Q1', t: 'The vaginal microbiome and repeated implantation failure', core: 'Good map of a fast-moving area; conclusions still tentative.',
      q: 'What is known about microbiome profiles in repeated implantation failure?', d: 'Systematic review; small observational studies dominate.', r: 'A consistent association, but no agreed definition of a favourable profile.', l: 'Heterogeneous sampling methods; few interventional studies.',
      tcm: 'Pattern differentiation could be tested as a stratifier, since current studies have none.' },
    { g: 'B', type: 'Cohort', tier: 'Crosscut', iff: '11.4', q1: 'Q1', t: 'Sleep disruption and menstrual-cycle irregularity in shift workers', core: 'Outside the core field, but the exposure data are unusually good.',
      q: 'Is rotating night work linked to irregular cycles?', d: 'Prospective cohort with wearable-recorded sleep.', r: 'Irregular cycles were more common with frequent night rotations.', l: 'Self-reported cycle data; one occupational group.',
      tcm: 'Wearable sleep data would give an objective measure for studies of cycle regulation.' },
    { g: 'C', type: 'Basic', tier: 'Crosscut', iff: '5.3', q1: 'Q2', t: 'Macrophage behaviour in adenomyosis lesions', core: 'Mechanism only; keep on file.',
      q: 'How do immune cells behave inside adenomyosis lesions?', d: 'Tissue samples and a mouse model.', r: 'A shift in macrophage type tracked with lesion depth.', l: 'Small sample; no clinical outcome.',
      tcm: 'A candidate marker if a later herbal study needs a tissue-level readout.' }
  ];
  const papers=D.map(({g,type,t,tier,q1,was})=>({
    grade:g,type,title:t,category:was?'Version comparison':[tier===type?'':tier,q1].filter(Boolean).join(' · ')
  }));
  if(document.documentElement.classList.contains('wide-project')){
    Studio.state.brief={papers,index:0,saved:false,counts:[3,2,1],version:0,samples:D};
    return;
  }
  P.mount('proto',root=>{
    const star=`<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" stroke-linejoin="round" stroke="currentColor" stroke-width="1.6"><path d="M12 2.9l2.9 5.9 6.6 1-4.8 4.6 1.2 6.5-5.9-3-5.9 3 1.2-6.5-4.8-4.6 6.6-1z"/></svg>`;
    root.innerHTML=`
      <section class="gy-index" aria-label="Papers">
        <div class="gy-mast"><h3>Reading list</h3><span>08:00</span></div>
        <div class="gy-filter">
          <div class="gy-grades" role="group" aria-label="Filter papers by grade"></div>
          <button type="button" class="gy-saved" aria-pressed="false">${star}<span>Saved</span></button>
        </div>
        <div class="gy-papers"></div>
        <div class="gy-empty" hidden><p></p><button type="button" class="soft">Show all papers</button></div>
      </section>
      <article class="gy-reader" aria-label="Reading card" tabindex="-1">
        <button class="gy-back" type="button">↑ Reading list</button>
        <div class="gy-tools">
          <div class="gy-journal"></div>
          <button class="gy-prev" type="button" aria-label="Previous paper">←</button>
          <button class="gy-next" type="button" aria-label="Next paper">→</button>
        </div>
        <div class="gy-print" aria-live="polite"></div>
      </article>`;
    const $=s=>root.querySelector(s),paper=$('.gy-print'),saved=$('.gy-saved'),reader=$('.gy-reader');
    let sel=0,onlySaved=false;
    const brief=Studio.state.brief={counts:[3,2,1],index:0,saved:false,version:0};
    // The covers and the reading cards are views of the same six sample papers.
    brief.papers=papers;
    const fav=new Set(),grades=new Set(['A','B','C']),filters={},rows=[],stars=[];
    const all=D.map((_,i)=>i);
    const visible=()=>all.filter(i=>grades.has(D[i].g)&&(!onlySaved||fav.has(i)));
    for(const g of grades){
      const b=P.h('button',{text:g,'data-grade':g,type:'button','aria-label':'Grade '+g},$('.gy-grades'));
      filters[g]=b;
      b.onclick=()=>{
        if(grades.has(g)){
          if(grades.size>1)grades.delete(g);else for(const k of Object.keys(filters))grades.add(k);
        }else grades.add(g);
        update();Studio.show('grades');
      };
    }
    function card(){
      const doc=D[sel];
      brief.index=sel;brief.saved=fav.has(sel);
      brief.counts=['A','B','C'].map(g=>visible().filter(i=>D[i].g===g).length);
      brief.version++;
      if(doc)brief.selectCover?.(sel);
      Studio.paint();
      reader.hidden=!doc;paper.replaceChildren();if(!doc)return;
      $('.gy-journal').textContent=['Sample',doc.type,doc.type!==doc.tier?doc.tier:null,doc.iff!=='—'?'IF '+doc.iff:null,doc.q1].filter(Boolean).join('  ·  ');
      P.h('h3',{text:doc.t},paper);
      P.h('p',{text:doc.core,class:'gy-core'},paper);
      if(doc.was){
        const box=P.h('div',{class:'gy-comparison'},paper);
        for(const [en,zh,text] of [['Previous version','旧版',doc.was],['Updated version','新版',doc.now]]){
          const item=P.h('section',{},box),heading=P.h('h4',{text:en},item);
          P.h('span',{lang:'zh-Hans',text:zh},heading);
          P.h('p',{text},item);
        }
      }else{
        const fields=P.h('dl',{},paper);
        for(const [en,zh,text] of [['Core question','核心问题',doc.q],['Design','研究设计',doc.d],['Main result','主要结果',doc.r],['Limitation','局限性',doc.l]]){
          const term=P.h('dt',{text:en},fields);
          P.h('span',{lang:'zh-Hans',text:zh},term);
          P.h('dd',{text},fields);
        }
      }
      const band=P.h('section',{class:'gy-transfer'},paper);
      const title=P.h('h4',{text:'TCM transfer'},band);
      P.h('span',{lang:'zh-Hans',text:'中医学迁移分析'},title);
      P.h('p',{text:doc.tcm},band);
      P.h('small',{text:'Fictional sample · For interface demonstration only'},paper);
    }
    function update(){
      const items=visible();if(!items.includes(sel))sel=items[0];
      for(const [key,b] of Object.entries(filters))b.setAttribute('aria-pressed',String(grades.has(key)));
      saved.setAttribute('aria-pressed',String(onlySaved));$('button.gy-saved span').textContent='Saved'+(fav.size?' '+fav.size:'');
      $('.gy-empty').hidden=items.length>0;
      $('.gy-empty p').textContent=fav.size?'No saved papers in these grades.':'Select a star to save a paper here.';
      rows.forEach((row,i)=>{
        row.hidden=!items.includes(i);
        row.firstElementChild.setAttribute('aria-current',String(i===sel));
        stars[i].setAttribute('aria-pressed',String(fav.has(i)));
      });
      const at=items.indexOf(sel);
      $('.gy-prev').disabled=at<=0;$('.gy-next').disabled=at===items.length-1;card();
    }
    function pick(i,advance=false){
      sel=i;update();Studio.show('reading');
      if(matchMedia('(max-width:810px)').matches){
        if(!advance)reader.focus({preventScroll:true});
        reader.scrollIntoView({block:'start',behavior:P.reduce?'auto':'smooth'});
      }
    }
    D.forEach((d,i)=>{
      const row=P.h('div',{class:'gy-row','data-grade':d.g},$('.gy-papers'));
      const b=P.h('button',{class:'gy-pick',type:'button'},row);
      P.h('span',{text:d.g},b);P.h('b',{text:d.t},b);
      b.onclick=()=>pick(i);
      const save=P.h('button',{class:'gy-star',type:'button','aria-label':'Save '+d.t},row);
      save.innerHTML=star;
      save.onclick=()=>{
        if(fav.has(i))fav.delete(i);else fav.add(i);
        update();if(row.hidden)(stars[sel]||saved).focus({preventScroll:true});
      };
      stars.push(save);rows.push(row);
    });
    saved.onclick=()=>{onlySaved=!onlySaved;update()};
    $('.gy-empty button').onclick=()=>{onlySaved=false;['A','B','C'].forEach(g=>grades.add(g));update();saved.focus({preventScroll:true})};
    $('.gy-back').onclick=()=>{
      rows[sel].firstElementChild.focus({preventScroll:true});
      root.scrollIntoView({block:'start',behavior:P.reduce?'auto':'smooth'});
    };
    for(const [delta,dir] of [[1,'next'],[-1,'prev']])$('.gy-'+dir).onclick=()=>{
      const items=visible(),i=items.indexOf(sel)+delta;
      if(i>=0&&i<items.length)pick(items[i],true);
    };
    update();
  });
})();
