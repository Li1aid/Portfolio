/* The figures are an isolated example. There is no connection to a broker,
   market feed, statement or production dashboard. */
P.mount('proto',root=>{
  'use strict';
    const H = [
      { s: 'NVDA', n: 'NVIDIA · US', c: 'USD', q: 10, lot: 2, px: 140, cost: 100 },
      { s: '513120', n: 'HK Innovative Drug ETF · A-share', c: 'CNY', q: 12000, lot: 2000, px: 1.25, cost: 1.0 },
      { s: 'IOO', n: 'Global 100 · ASX', c: 'AUD', q: 20, lot: 5, px: 160, cost: 150 },
      { s: '0700', n: 'Tencent · Hong Kong', c: 'HKD', q: 30, lot: 10, px: 520, cost: 480 },
      { s: 'AU9999', n: 'Gold, grams · Shanghai', c: 'CNY', q: 20, lot: 5, px: 780, cost: 720 }
    ];
  const total=100000,fx={CNY:1,AUD:4.7,USD:7.1,HKD:.91},symbol={CNY:'¥',AUD:'A$',USD:'US$',HKD:'HK$'};
  const palette={USD:P.blue,HKD:P.yellow,AUD:P.green,CNY:P.red,Cash:P.hair};
  const model=Studio.state.pool={values:{},rev:0,day:15};
  const base=H.map(h=>({...h}));
  let currency='CNY',month=false,free=0;
  const $=s=>root.querySelector(s);
  root.innerHTML=`
    <div class="iv-core">
      <section class="iv-stats">
        <div class="iv-dial">
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <circle cx="120" cy="120" r="107" fill="var(--card)"/>
            <g class="iv-steps"></g><g class="iv-sectors"></g>
            <circle cx="120" cy="120" r="69" fill="var(--card)" stroke="var(--hair)" stroke-width="1.2"/>
            <path class="iv-needle" d="M114 14h12l-6 13Z" fill="var(--ink)"/>
          </svg>
          <div><span>Invested</span><b></b><strong></strong></div>
        </div>
        <div class="iv-totals">
          <div><span>Total pool</span><b></b></div>
          <div><span>Cash left</span><b></b></div>
          <div><span>Open P&amp;L</span><b></b></div>
        </div>
      </section>
      <section class="iv-book">
        <header><h3>Holdings</h3><div class="iv-exchange" role="group" aria-label="Display currency"></div></header>
        <div class="iv-row iv-head"><span>Asset</span><span>Quantity</span><span>Value</span><span>Weight</span></div>
        <div class="iv-items"></div>
        <div class="iv-help">
          <span role="status"></span><button type="button">Reset</button>
        </div>
      </section>
    </div>
    <section class="iv-calendar">
      <header><h3>Daily P&amp;L <span>May 2026</span></h3><button type="button" aria-label="Profit and loss calendar" aria-controls="iv-days" aria-expanded="false"></button></header>
      <div class="iv-week" aria-hidden="true"></div>
      <div id="iv-days"></div>
      <p class="iv-summary" role="status"></p>
    </section>`;
  const amount=v=>symbol[currency]+Math.round(Math.abs(v/fx[currency])).toLocaleString('en-AU');
  const signed=v=>(v>0?'+':v<0?'−':'')+amount(v);
  const pct=v=>(v/total*100).toFixed(1)+'%';
  const cash=h=>h.q*h.px*fx[h.c];
  const names=Object.keys(fx);
  const chooser=names.map(c=>{
    const b=P.h('button',{type:'button',text:c},$('.iv-exchange'));
    b.onclick=()=>{currency=model.currency=c;display();calendar();Studio.show('currency')};
    return b;
  });
  const segments=Object.entries(palette).map(([name,color])=>{
    const arc=P.s('circle',{cx:120,cy:120,r:83,fill:'none',stroke:color,'stroke-width':18,pathLength:100,transform:'rotate(-90 120 120)'},$('.iv-sectors'));
    return {name,arc};
  });
  for(let i=0;i<100;i++){
    P.s('path',{d:'M120 15v'+(i%5===0?8:4),transform:'rotate('+(3.6*i)+' 120 120)',stroke:i%5===0?P.ink:P.mute,'stroke-width':i%5===0?1.9:.85},$('.iv-steps'));
  }
  const rows=H.map((h,i)=>{
    const row=P.h('div',{class:'iv-row'},$('.iv-items'));
    row.style.setProperty('--market',palette[h.c]);
    const stock=P.h('div',{class:'iv-asset'},row);
    P.h('b',{text:h.s},stock);P.h('span',{text:h.n},stock);
    const controls=P.h('div',{class:'iv-step'},row);
    const dec=P.h('button',{type:'button',text:'−','aria-label':'Decrease '+h.s+' by '+h.lot},controls);
    const num=P.h('span',{},controls);
    const inc=P.h('button',{type:'button',text:'+','aria-label':'Increase '+h.s+' by '+h.lot},controls);
    const value=P.h('b',{class:'iv-value'},row),weight=P.h('span',{class:'iv-weight'},row);
    function adjust(delta){
      if(delta<0&&h.q===0||delta>0&&delta*h.px*fx[h.c]>free+.00001)return;
      if(delta>0)h.cost=(h.q*h.cost+delta*h.px)/(h.q+delta);
      h.q=Math.max(0,h.q+delta);
      display(h.s+' · '+h.q.toLocaleString('en-AU')+(i===4?' g':'')+' · '+pct(cash(h))+' of pool');
      Studio.show('pool');
    }
    inc.onclick=()=>adjust(h.lot);dec.onclick=()=>adjust(-h.lot);
    return {num,value,weight,inc,dec};
  });
  function display(status){
    const byCode=Object.fromEntries(names.map(c=>[c,0]));
    let cost=0,held=0;
    for(const h of H){held+=cash(h);cost+=h.q*h.cost*fx[h.c];byCode[h.c]+=cash(h)}
    free=Math.max(0,total-held);
    const allocation={...byCode,Cash:free};
    model.goldGrams=H.find(h=>h.s==='AU9999').q;
    if(JSON.stringify(model.values)!==JSON.stringify(allocation)){model.values=allocation;model.rev++}
    const pnl=held-cost;
    const totals=root.querySelectorAll('.iv-totals b');
    totals[0].textContent=amount(total);totals[1].textContent=amount(free);
    totals[2].textContent=signed(pnl)+' ('+(cost?pnl/cost*100:0).toFixed(1)+'%)';
    $('.iv-dial b').textContent=pct(held);$('.iv-dial strong').textContent=amount(held);
    let start=0;
    for(const {name,arc} of segments){
      const share=100*allocation[name]/total;
      const edge=Math.min(share*.15,.31),n=share-edge;
      arc.setAttribute('stroke-dasharray',n+' '+(100-n));
      arc.setAttribute('stroke-dashoffset',-start);start+=share;
    }
    $('.iv-needle').setAttribute('transform','rotate('+(360*held/total)+' 120 120)');
    rows.forEach(({num,value,weight,inc,dec},i)=>{
      const h=H[i],amt=cash(h);
      num.textContent=h.q.toLocaleString('en-AU');value.textContent=amount(amt);weight.textContent=pct(amt);
      dec.disabled=h.q===0;inc.disabled=free+.00001<h.lot*h.px*fx[h.c];
      inc.title=inc.disabled?'Insufficient sample cash':'Add '+h.lot.toLocaleString('en-AU')+' for '+amount(h.lot*h.px*fx[h.c]);
    });
    chooser.forEach((b,i)=>b.setAttribute('aria-pressed',String(names[i]===currency)));
    const note=currency==='CNY'?'Adjust quantities with − and +.':'Sample rate · 1 '+currency+' = '+fx[currency].toFixed(2)+' CNY';
    $('.iv-help span').textContent=status||note;
    Studio.paint();
  }
  $('.iv-help button').onclick=()=>{
    H.forEach((h,i)=>Object.assign(h,base[i]));currency='CNY';month=false;model.day=15;model.highlight=false;model.currency=null;
    display();calendar();Studio.show('pool');
  };
  const cal=$('.iv-calendar button');
  const week=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  for(const name of week)P.h('span',{text:name},$('.iv-week'));
  function dayValue(d){
    if((d+3)%7>4)return null;
    const n=Math.sin((2026*372+5*31+d)*12.9898)*43758.5453;
    return (n-Math.floor(n)-.44)*2600;
  }
  function selectDay(d){
    model.day=d;model.highlight=true;
    for(const b of root.querySelectorAll('[data-day]'))b.setAttribute('aria-pressed',String(+b.dataset.day===d));
    const val=dayValue(d);
    $('.iv-summary').textContent=d+' May · '+(val===null?'Weekend':signed(val))+' · Sample history';
    Studio.show('calendar');Studio.paint();
  }
  function calendar(){
    const days=$('#iv-days');days.replaceChildren();
    cal.textContent=month?'Show week ↑':'Full month ↓';cal.setAttribute('aria-expanded',String(month));
    const monday=model.day-(model.day+3)%7;
    const count=month?35:7,first=month?-3:monday;
    for(let i=0;i<count;i++){
      const day=first+i;
      if(day<1||day>31){P.h('span',{'aria-hidden':true},days);continue}
      const v=dayValue(day);
      const btn=P.h('button',{type:'button','data-day':day,'aria-label':day+' May, '+(v===null?'Weekend':signed(v)),
        'aria-pressed':String(day===model.day),class:v===null?'':v<0?'minus':'plus'},days);
      P.h('b',{text:day},btn);
      if(v!==null)P.h('span',{text:signed(v)},btn);
      btn.onclick=()=>selectDay(day);
    }
    const v=dayValue(model.day);
    $('.iv-summary').textContent=model.day+' May · '+(v===null?'Weekend':signed(v))+' · Sample history';
  }
  cal.onclick=()=>{month=!month;calendar();Studio.show('calendar')};
  display();calendar();
});
