// Chunks: two specimens that share one deck, following the real app.
// Left: a sentence comes back as English plus phrases, and every phrase is saved without a save button (duplicates are skipped).
// Right: review opens at ten cards; tap to flip; swipe right before flipping = easy, after flipping = good, left = forgot.
// The scheduler is the app's own FSRS-4.5 maths. The translations are canned: the real app asks Claude.
(function () {
  var P = window.P, DAY = 864e5;
  var W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
  var F = 19 / 81, DECAY = -0.5, RET = 0.9;
  function cl(v, a, b) { return Math.min(Math.max(v, a), b); }
  function interval(s) { return cl((s / F) * (Math.pow(RET, 1 / DECAY) - 1), 1, 36500); }
  function retr(days, s) { return s <= 0 ? 1 : Math.pow(1 + F * days / s, DECAY); }
  function curR(c, now) { var s = c.state === 1 && c.s > 0 ? c.s : W[2], ref = c.state === 1 && c.s > 0 ? c.last : c.made; return retr(Math.max(0, (now - ref) / DAY), s); }
  function rate(c, g, now) {
    var s, d;
    if (c.state === 0) { s = cl(W[g - 1], 0.01, 36500); d = cl(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10); }
    else {
      var R = retr(Math.max(0, (now - c.last) / DAY), c.s), dp = c.d + -W[6] * (g - 3) * ((10 - c.d) / 9);
      d = cl(W[7] * (W[4] - Math.exp(W[5] * 2) + 1) + (1 - W[7]) * dp, 1, 10);
      if (g === 1) s = cl(Math.min(Math.pow(c.d, -W[12]) * (Math.pow(c.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)) * W[11], c.s), 0.01, 36500);
      else s = cl(c.s * (1 + (11 - c.d) * Math.pow(c.s, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * (g === 4 ? W[16] : 1) * Math.exp(W[8])), 0.01, 36500);
    }
    c.s = s; c.d = d; c.state = 1; c.last = now; c.iv = interval(s); c.due = now + c.iv * DAY;
  }
  var now = Date.now(), deck = [];
  function norm(s) { return s.toLowerCase().replace(/\s+/g, ' ').replace(/^[.,;:!?"'`()\[\]{}]+|[.,;:!?"'`()\[\]{}]+$/g, '').trim(); }
  function add(en, zh, ex, src, made) { deck.push({ en: en, zh: zh, ex: ex, src: src || '', made: made, state: 0, s: 0, d: 0, last: 0 }); }
  [['run into', '偶遇', 'I ran into my old tutor at the station.'], ['sort it out', '把事情解决', 'Leave it with me, I’ll sort it out.'], ['on second thought', '转念一想', 'On second thought, let’s walk.'], ['give it a go', '试一试', 'I’ve never surfed, but I’ll give it a go.'],
   ['catch up', '叙旧', 'Let’s catch up over coffee.'], ['wrap up', '收尾', 'We should wrap up by five.'], ['bear with me', '稍等我一下', 'Bear with me while I find the file.'], ['a heads-up', '提前说一声', 'Thanks for the heads-up.']
  ].forEach(function (c, i) { add(c[0], c[1], c[2], '', now - (5 + i * 0.3) * DAY); });
  var S = [
    ['我今天实在不想做饭，咱们点外卖吧。', 'I really don’t feel like cooking today. Let’s just order in.', [['don’t feel like doing', '不想做…', 'I don’t feel like going out tonight.'], ['order in', '点外卖', 'We ordered in and watched a film.']]],
    ['这件事我们改天再聊吧，我得先走了。', 'Let’s pick this up another day. I’ve got to run.', [['pick this up', '回头接着聊', 'Can we pick this up after lunch?'], ['another day', '改天', 'Let’s do it another day.'], ['I’ve got to run', '我得先走了', 'Sorry, I’ve got to run.']]],
    ['我本来想早点到的，结果路上堵得要命。', 'I meant to get here early, but the traffic was a nightmare.', [['meant to', '本来想', 'I meant to call you yesterday.'], ['was a nightmare', '糟透了', 'Parking was a nightmare.']]],
    ['别着急，慢慢来，我们时间很充裕。', 'No rush, take your time. We’ve got plenty of time.', [['no rush', '不着急', 'No rush. Send it when you’re ready.'], ['take your time', '慢慢来', 'Take your time. I’ll wait.'], ['plenty of', '很充裕', 'We have plenty of time to catch the train.']]]
  ];

  // The desktop story follows one worked example, then skips ahead to
  // its first review. It shares the app's scheduler with the small-screen demo.
  Studio.state.printDeck=[...S[3][2],...deck.slice(0,8).map(c=>[c.en,c.zh,c.ex])];
  if(document.documentElement.classList.contains('wide-project')){
    const sample=S[3];
    Studio.state.cards={sample,current:null,grade:null,last:null};
    Studio.firstReviewDays=grade=>{
      const fresh={state:0};
      rate(fresh,grade,now);
      return Math.round(fresh.iv);
    };
    return;
  }
  P.mount('proto',root=>{
    const start=now;
    root.innerHTML=`
    <section class="ch-catch">
      <header><h3>Catch</h3><span>中文 → English</span></header>
      <div class="ch-intake">
        <p>Choose a sentence to translate.</p>
        <div role="group" aria-label="Chinese sentences"></div>
        <button type="button" class="solid ch-go">Translate</button>
      </div>
      <div class="ch-result" hidden>
        <p class="ch-orig" lang="zh-Hans"></p>
        <p class="ch-en" aria-live="polite"></p>
        <div class="ch-phrases"></div>
        <div class="ch-again"><button type="button" class="soft ch-next">Next sentence</button>
          <button type="button" class="solid ch-jump">Review ↓</button>
          <span class="ch-added" role="status"></span>
        </div>
      </div>
    </section>
    <section class="ch-review">
      <header><h3>Review</h3><span class="ch-size"></span></header>
      <div class="ch-stack">
        <i></i><i></i><i></i>
        <div class="ch-empty"><strong></strong><p></p>
          <button type="button" class="solid" hidden>Skip to that day</button>
          <div class="ch-bits" aria-hidden="true"></div>
        </div>
        <button type="button" class="ch-flash" hidden>
          <span class="ch-front"><b lang="zh-Hans"></b><small>Tap to reveal</small></span>
          <span class="ch-back"><b></b><span lang="zh-Hans"></span><em></em></span>
        </button>
        <div class="ch-holder"></div>
      </div>
      <div class="ch-grade" hidden>
        <button type="button" class="ch-miss">← Forgot</button>
        <button type="button" class="ch-flip">Reveal</button>
        <button type="button" class="ch-good">Easy →</button>
      </div>
      <div class="ch-recall">
        <div class="ch-status"><span>Estimated recall</span><b role="status"></b></div>
        <svg role="img" aria-label="Recall over the next 90 days"></svg>
      </div>
    </section>`;
    const $=s=>root.querySelector(s),el=(s,t)=>$(s).textContent=t;
    let choice=0,revealed=false,cur=null,leaving=false,queue=[],history=[],index=0;
    const demo=Studio.state.cards={sample:S[0],current:null,grade:null,last:null};
    function capture(){
      demo.sample=S[choice];demo.grade=null;
      Studio.show('capture');Studio.paint();
    }
    Studio.onView(()=>{demo.grade=null;Studio.paint()});
    const opts=S.map((s,i)=>{
      const b=P.h('button',{type:'button',lang:'zh-Hans',text:s[0]},$('.ch-intake div'));
      b.onclick=()=>{choice=i;choose();capture()};
      return b;
    });
    function choose(){opts.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choice)))}
    const flash=$('.ch-flash'),miss=$('.ch-miss'),flip=$('.ch-flip'),good=$('.ch-good'),go=$('.ch-go');
    const empty=$('.ch-empty'),next=$('.ch-empty button'),chart=$('.ch-recall svg');
    choose();
    function focus(node){node.focus({preventScroll:true})}
    go.onclick=()=>{
      const [orig,english,phrases]=S[choice];
      const known=new Set(deck.map(c=>norm(c.en)));
      $('.ch-intake').hidden=true;$('.ch-result').hidden=false;
      const rows=$('.ch-phrases');
      rows.replaceChildren();
      let marked=english,saved=0;
      phrases.forEach(([en,zh,ex])=>{
        const key=norm(en);
        if(!known.has(key)){saved++;known.add(key);add(en,zh,ex,orig,now)}
        marked=marked.replace(new RegExp(en.replace(' doing',''),'i'),'<mark>$&</mark>');
        const row=P.h('div',{},rows);
        P.h('b',{text:en},row);P.h('span',{lang:'zh-Hans',text:zh},row);P.h('p',{text:ex},row);
      });
      el('.ch-orig',orig);$('.ch-en').innerHTML=marked;
      el('.ch-added',saved?'✓ Saved '+saved+' cards':'Already in deck');
      if(!cur)build();else render();
      capture();focus($('.ch-next'));
    };
    $('.ch-next').onclick=()=>{
      choice=(choice+1)%S.length;choose();
      $('.ch-intake').hidden=false;$('.ch-result').hidden=true;focus(opts[choice]);
    };
    $('.ch-jump').onclick=()=>{
      $('.ch-review').scrollIntoView({block:'start',behavior:P.reduce?'auto':'smooth'});
      focus(cur?flash:next);
    };
    function build(){
      queue=deck.filter(c=>curR(c,now)<RET).sort((a,b)=>curR(a,now)-curR(b,now)).slice(0,30);
      index=0;cur=queue[index];revealed=false;render();
    }
    function render(){
      const locked=deck.length<10;
      demo.current=locked?null:cur;
      demo.index=locked?0:index;demo.due=locked?0:queue.length;
      const active=!!cur&&!locked;
      el('.ch-size',locked?deck.length+' / 10 cards':((now===start?'Today':'Day '+(Math.floor((now-start)/DAY)+1))+' · '+(cur?(index+1)+' / '+queue.length+' due':deck.length+' cards')));
      flash.hidden=!active;empty.hidden=active;$('.ch-grade').hidden=!active;
      $('.ch-review').classList.toggle('locked',locked);
      if(!active){
        const due=Math.min(...deck.map(c=>c.state===1?c.due:c.made+W[2]*DAY));
        const delay=Math.max(1,Math.ceil((due-now)/DAY));
        next.hidden=locked;$('.ch-bits').hidden=!locked;
        el('.ch-empty strong',locked?'Two cards to go':'Done for today');
        el('.ch-empty p',locked?'Translate a sentence to unlock review.':'Next review in '+delay+' day'+(delay===1?'':'s')+'.');
        next.onclick=()=>{now+=delay*DAY;build();if(cur){focus(flash);Studio.show('recall')}};
      }else{
        $('.ch-front b').textContent=cur.zh;$('.ch-back b').textContent=cur.en;
        $('.ch-back span').textContent=cur.zh;$('.ch-back em').textContent=cur.ex;
        flash.classList.toggle('flipped',revealed);
        flash.setAttribute('aria-label',revealed?cur.en+' · '+cur.zh+'. '+cur.ex:cur.zh+' · Reveal answer');
        good.textContent=revealed?'Good →':'Easy →';flip.textContent=revealed?'Hide':'Reveal';
      }
      graph();
    }
    function graph(){
      const w=Math.max(220,chart.clientWidth),h=94, X=d=>32+(w-49)*Math.sqrt(Math.min(d,90)/90),Y=r=>6+(1-r)*62;
      chart.setAttribute('viewBox','0 0 '+w+' '+h);
      chart.replaceChildren();
      const line=(x1,x2,y1,y2,dash)=>P.s('line',{x1,x2,y1,y2,stroke:'#bdb9b0','stroke-dasharray':dash||'none'},chart);
      line(32,w-14,Y(RET),Y(RET),'3 5');line(32,w-14,69,69);
      for(const r of [0,RET])P.s('text',{x:0,y:Y(r)+4,'font-size':11,fill:P.mute,text:Math.round(r*100)+'%'},chart);
      for(const d of [1,7,30,90])P.s('text',{x:X(d),y:87,'text-anchor':'middle','font-size':12,fill:P.mute,text:d+'d'},chart);
      const last=history.at(-1);
      const series=last?history:[{s:W[2],iv:interval(W[2]),g:3}];
      for(const rec of series){
        const col=rec!==series.at(-1)?P.hair:!last?P.ink:rec.g===1?P.red:P.green;
        let path='';
        for(let i=0;i<=240;i++){
          const d=90*(i/240)**2,r=retr(d,rec.s);
          path+=(i?'L':'M')+X(d).toFixed(2)+' '+Y(r).toFixed(2);

        }
        P.s('path',{d:path,fill:'none',stroke:col,'stroke-width':rec===series.at(-1)?2.25:1.1,'stroke-linecap':'round'},chart);
        if(rec===series.at(-1)&&rec.iv<=90)P.s('circle',{cx:X(rec.iv),cy:Y(retr(rec.iv,rec.s)),r:4.5,fill:col,stroke:P.card,'stroke-width':2},chart);
      }
      const summary=last?({1:'Forgot',3:'Good',4:'Easy'})[last.g]+' · Next in '+(last.iv===1?'1 day':(last.iv<10?last.iv.toFixed(1):Math.round(last.iv))+' days'):'Example · Good';
      if($('.ch-status b').textContent!==summary)el('.ch-status b',summary);chart.setAttribute('aria-label','Estimated recall over 90 days. '+summary);
    }
    function reveal(){
      if(leaving||flash.hidden)return;
      revealed=!revealed;render();Studio.show(revealed?'reveal':'recall');
    }
    function move(dx,animate=false){
      flash.style.transition=animate?'transform .21s ease,opacity .18s ease':'none';
      flash.style.transform='translateX('+dx+'px) rotate('+(P.reduce?0:dx/28)+'deg)';
      flash.style.opacity=leaving?'0':'1';
      const glow=Math.min(1,Math.abs(dx)/92);
      flash.style.setProperty('--edge',dx<0?P.red:P.green);
      flash.style.setProperty('--strength',leaving||!dx?0:glow);
      miss.classList.toggle('hot',dx<-25);good.classList.toggle('hot',dx>25);
    }
    function grade(g){
      if(leaving||flash.hidden||!cur)return;
      leaving=true;demo.lastIndex=index;demo.last=cur;demo.grade=g;
      const inside=$('.ch-grade').contains(document.activeElement)||document.activeElement===flash;
      move((g===1?-1:1)*flash.clientWidth*.8,true);Studio.show(g===1?'forgot':'good');
      setTimeout(()=>{
        rate(cur,g,now);history.push({iv:cur.iv,s:cur.s,g});if(history.length>7)history.shift();
        cur=queue[++index];revealed=false;leaving=false;
        flash.classList.add('instant');move(0);render();
        void flash.offsetWidth;flash.classList.remove('instant');
        if(!cur&&inside)focus(next);
      },P.reduce?0:200);
    }
    const right=()=>grade(revealed?3:4);
    miss.onclick=()=>grade(1);good.onclick=right;flip.onclick=reveal;
    let drag=null,ignore=false;
    flash.onclick=e=>{if(!ignore||!e.detail)reveal()};
    flash.onkeydown=e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();if(e.key==='ArrowLeft')grade(1);else right();
      }
    };
    flash.onpointerdown=e=>{
      if(!e.isPrimary||e.button||leaving)return;
      ignore=false;drag={x:e.clientX,y:e.clientY,id:e.pointerId};flash.setPointerCapture(e.pointerId);
    };
    flash.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(!ignore&&Math.abs(dx)>Math.max(7,Math.abs(e.clientY-drag.y)))ignore=true;
      if(ignore)move(P.clamp(dx,-flash.clientWidth,flash.clientWidth));
    };
    flash.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;drag=null;
      if(ignore&&Math.abs(dx)>Math.min(86,flash.clientWidth*.23)){if(dx<0)grade(1);else right()}
      else move(0,true);
    };
    flash.onpointercancel=()=>{drag=null;move(0,true)};
    for(let i=0;i<10;i++)P.h('i',{},$('.ch-bits'));
    new ResizeObserver(graph).observe(chart);build();
  });
})();
