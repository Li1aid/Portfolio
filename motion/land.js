/* The title, light, passing landscape and cursor share one scroll position. */
'use strict';
window.AYLand=function(canvas,ids,wake,sky){
  const ctx=canvas.getContext('2d',{alpha:true});
  const art=sky.getContext('2d',{alpha:true});
  if(!ctx||!art)return {draw(){}};
  const {abs,min,max,cos,sin,floor,round,sqrt,PI,pow}=Math,TAU=PI*2;
  const clamp=a=>min(1,max(0,a)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>clamp(t)**2*(3-2*clamp(t));
  const rise=(a,b,x)=>ease((x-a)/(b-a));
  let W=0,H=0,dpr=0;
  const tones={
    lightwell:[[238,185,92],[203,144,81]],
    vivid:[[125,155,246],[231,127,206]],
    whisper:[[194,205,130],[245,185,125]],
    anno:[[144,201,215],[162,181,211]],
    colab:[[242,162,84],[245,105,52]],
    gyn:[[134,169,245],[134,129,224]],
    chunks:[[250,198,74],[248,164,119]],
    portfolio:[[136,162,253],[186,164,226]],
    contact:[[239,237,231],[239,237,231]]
  };
  const tint=(a,b,f)=>a.map((n,i)=>round(mix(n,b[i],f)));
  const css=(c,a)=>'rgba('+c.join(',')+','+a+')';
  function hues(q){
    const u=min(ids.length-1,max(0,q));
    const one=tones[ids[floor(u)]],two=tones[ids[Math.ceil(u)]];
    return one.map((a,j)=>tint(a,two[j],ease(u-floor(u))));
  }
  function fit(w,h){
    const ratio=min(devicePixelRatio,2,sqrt(3280000/(w*h)));
    if(W===w&&H===h&&dpr===ratio)return;
    W=w;H=h;dpr=ratio;
    for(const c of [ctx,art]){
      // Only the soft colour wash can be sampled at low resolution.
      const scale=c===art?min(.375,dpr):dpr;
      c.canvas.width=round(W*scale);c.canvas.height=round(H*scale);
      c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0);
      c.imageSmoothingEnabled=false;
    }
  }
  function glow(x,y,w,h,color,alpha){
    art.save();art.translate(x,y);art.scale(w,h);
    const g=art.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,css(color,alpha));g.addColorStop(.5,css(color,alpha*.48));g.addColorStop(1,css(color,0));
    art.fillStyle=g;art.fillRect(-1,-1,2,2);art.restore();
  }
  function atmosphere(s,pair){
    const {time,lead,anchor,q,ty,tx,peak}=s;
    const weight=rise(.405,1.016,lead)*(1-rise(ids.length-2,ids.length-1,q));
    if(!weight||q>=ids.length-1)return;
    const cx=q<0?anchor.cx:W*(.5+tx*.013);
    glow(cx-peak*.198,H*.438-ty*H*.017,peak*.592,H*.468,pair[0],weight*.282);
    glow(cx+peak*.227,H*.541+ty*H*.016,peak*.551,H*.378,pair[1],weight*.254);
    glow(cx+peak*.015,H*.391,peak*.481,H*.411,[255,255,253],weight*.63);
  }
  const journey=AYWay(ids,wake);
  let lastDraw=-1,wasHidden=true,lastAir='';
  // The landscape is animated. Its much larger, still pool of light can be
  // retained until the camera, colour or cursor has actually moved.
  function draw(s){
    const {time:t,q,lead,opacity,force}=s;
    if(!force&&t-lastDraw<1/44)return;
    lastDraw=t;
    if((opacity<.001||lead<.045)&&wasHidden)return;
    fit(s.W,s.H);
    const band=min(H,Math.ceil(87*max(1,min(H*.00194,W*.00126,3.4))+H*.1+68));
    ctx.clearRect(0,H-band,W,band);
    wasHidden=opacity<.001||lead<.045;
    if(wasHidden){lastAir='';art.clearRect(0,0,W,H);return}
    journey(ctx,s);
    const key=lead<1?'':[W,H,dpr,q.toFixed(4),s.tx.toFixed(2),s.ty.toFixed(2)].join('/');
    if(key&&key===lastAir)return;
    lastAir=key;art.clearRect(0,0,W,H);
    atmosphere(s,hues(q));

  }
  return {draw};
};
