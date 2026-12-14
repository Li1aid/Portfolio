/* One conversation for the project header, overview and desktop player.
   The original timeline and the narrow layout keep the compact chat bar. */
(()=>{
  'use strict';
  const root=document.getElementById('chat');
  if(!root)return;
  const html=document.documentElement;
  const messages=root.querySelector('.chat-msgs');
  const form=root.querySelector('form'),input=root.querySelector('input');
  const submit=form.querySelector('button'),close=root.querySelector('.chat-close');
  const turns=[];
  const endpoint='https://ai.aidenyang.me';
  let busy=false,composing=false,host,trigger,suggestions,session,getTopic,pendingRow;
  const questions={
    start:['How was this site built?','Which projects can I try in 3D?'],
    index:['Which projects have interactive models?','Where can I see a walkthrough?'],
    lightwell:['How was the Lightwell walkthrough made?','What inspired the shape of the Oriel lamp?'],
    vivid:['How does the Vivid Sydney light show work?','What did Aiden design for Vision Pro?'],
    whisper:['What inspired Whisper Field?','How do visitors change the lights in Whisper Field?'],
    anno:['How does ANNO check in?','What does the ANNO wristband do?'],
    colab:['Why was CoLab built?','How do students find teammates in CoLab?'],
    gyn:['Which papers does Gyn Radar track?','How does Gyn Radar grade a paper?'],
    chunks:['How does Chunks turn a sentence into cards?','How does Chunks schedule reviews?'],
    portfolio:['How do the letters react to the cursor?','Why does a pixel cowboy follow the timeline?'],
    contact:['What kind of work does Aiden do?','Which projects show Aiden’s 3D work?']
  };
  try{
    session=sessionStorage.getItem('aiden-chat-session');
    if(!session){
      session=crypto.randomUUID?.()||('s_'+Date.now().toString(36)+Math.random().toString(36).slice(2,8));
      sessionStorage.setItem('aiden-chat-session',session);
    }
  }catch{session='s_'+Date.now().toString(36)}
  const bubble='<svg class="ai-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#f2c12e" d="M3 2H21V4H23V17H21V19H10L5 23V19H3V17H1V4H3Z"/><path fill="#181816" d="M6 9h2v3H6zM11 9h2v3h-2zM16 9h2v3h-2z"/></svg>';
  input.maxLength=4000;
  input.enterKeyHint='send';
  messages.setAttribute('role','log');
  messages.setAttribute('aria-label','Conversation');
  messages.setAttribute('aria-relevant','additions');
  function sync(){
    submit.disabled=busy||!input.value.trim();
    messages.setAttribute('aria-busy',String(busy));
    if(suggestions)suggestions.hidden=!!messages.childElementCount;
  }
  function showTurn(el){
    if(host?.hidden){pendingRow=el;return}
    pendingRow=null;
    messages.scrollTop+=el.getBoundingClientRect().top-messages.getBoundingClientRect().top-12;
  }
  function suggest(){
    if(messages.childElementCount)return;
    const items=questions[getTopic()]||questions.start;
    suggestions.replaceChildren(...items.map(question=>{
      const item=document.createElement('button');
      item.type='button';item.textContent=question;
      item.addEventListener('click',()=>{
        input.value=question;
        input.focus({preventScroll:true});
        input.setSelectionRange(question.length,question.length);
        sync();
      });
      return item;
    }));
  }
  function toggle(open,focus=true){
    root.classList.toggle('open',open);
    if(host){
      if(open)suggest();
      host.inert=!open;
      host.hidden=!open;
      if(open&&pendingRow)showTurn(pendingRow);
      trigger.setAttribute('aria-expanded',String(open));
      if(focus)(open?input:trigger).focus({preventScroll:true});
    }else html.classList.toggle('chat-open',open);
    window.dispatchEvent(new Event('chat:resize'));
  }
  function mount(button,container,topic=()=>document.body.dataset.film){
    trigger=button;host=container;getTopic=topic;
    host.setAttribute('role','dialog');
    host.setAttribute('aria-label','Ask AI');
    trigger.setAttribute('aria-haspopup','dialog');
    root.classList.add('ai-panel');
    input.placeholder='Ask about the work';
    const title=document.createElement('span');
    title.innerHTML=bubble+'Ask AI';
    root.querySelector('.chat-top').prepend(title);
    suggestions=document.createElement('div');
    suggestions.className='ai-prompts';
    messages.before(suggestions);
    trigger.addEventListener('click',()=>toggle(host.hidden));
    document.addEventListener('keydown',e=>{
      if(host.hidden||e.key!=='Escape'||e.isComposing||composing)return;
      e.preventDefault();toggle(false);
    });
    const away=e=>{
      if(!host.hidden&&!host.contains(e.target)&&!trigger.contains(e.target))toggle(false,false);
    };
    document.addEventListener('pointerdown',away);
    document.addEventListener('focusin',away);
    sync();
  }
  function row(text,who){
    const el=document.createElement('div'),dot=document.createElement('span'),p=document.createElement('p');
    el.className='chat-row '+who;
    dot.className='chat-dot';dot.setAttribute('aria-hidden','true');
    p.textContent=text;
    el.append(dot,p);messages.append(el);
    return el;
  }
  const clean=t=>t.replace(/\*\*(.+?)\*\*/g,'$1').replace(/\*(.+?)\*/g,'$1').replace(/\x60(.+?)\x60/g,'$1')
    .replace(/^#{1,6}\s+/gm,'').replace(/^\s*[-*+]\s+/gm,'').replace(/\n{3,}/g,'\n\n').trim();
  async function send(text,retry){
    if(!text||busy)return;
    busy=true;
    if(!host)toggle(true);
    const asked=retry||row(text,'user');
    if(retry&&asked!==messages.lastElementChild)messages.append(asked);
    const wait=row('…','bot wait');
    sync();
    messages.scrollTop=messages.scrollHeight;
    const ctx=turns.slice(-18).concat({role:'user',content:text});
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),30000);
    let status=0;
    try{
      const res=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},
        body:JSON.stringify({messages:ctx,session_id:session}),signal:controller.signal});
      status=res.status;
      if(!res.ok)throw new Error();
      const data=await res.json();
      const reply=typeof data.reply==='string'?data.reply.trim():'';
      if(!reply)throw new Error();
      wait.remove();
      row(clean(reply),'bot');
      turns.push(ctx.at(-1),{role:'assistant',content:reply});
      window.dispatchEvent(new CustomEvent('chat:reply',{detail:{question:text,reply}}));
    }catch{
      wait.remove();
      const warning=row(status===429?'Too many questions. Try again in a minute.':
        controller.signal.aborted?'The reply timed out.':'Couldn’t reach AI Aiden.','bot failed');
      const again=document.createElement('button');
      again.type='button';again.textContent='Retry';
      again.onclick=()=>{
        if(busy)return;
        warning.remove();
        input.focus({preventScroll:true});
        send(text,asked);
      };
      warning.lastElementChild.append(' ',again);
    }finally{
      clearTimeout(timer);busy=false;sync();
      if(asked.isConnected)showTurn(asked);
    }
  }
  input.addEventListener('input',sync);
  input.addEventListener('compositionstart',()=>composing=true);
  input.addEventListener('compositionend',()=>{composing=false;sync()});
  close.addEventListener('click',()=>toggle(false));
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const text=input.value.trim();
    if(!text||busy||composing)return;
    input.value='';
    input.focus({preventScroll:true});
    send(text);
  });
  sync();
  window.AidenChat={mount,bubble};
})();
