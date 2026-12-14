/* A 48px character, drawn one layer at a time. The opposite arm is
   four frames ahead of the near arm on the eight-frame gait. */
'use strict';
window.AYTraveller=(()=>{
  const colors={
    // Ink, chestnut leather, worn hide and saddle stitching.
    X:'#211c24',K:'#39252a',A:'#59322a',B:'#895032',C:'#b27441',D:'#d69b51',L:'#fbc773',
    // Washed denim, shearling, cotton neckerchief and old brass.
    a:'#1d2a38',b:'#2c455a',c:'#46647e',d:'#7096af',e:'#b3c6cc',W:'#fff1c7',
    V:'#65202a',R:'#c23127',Y:'#f6552c',Q:'#e7af47',q:'#b06d22',
    // Charcoal twill, linen and skin.
    N:'#15151c',P:'#24242b',G:'#35343c',M:'#56565e',
    U:'#50433f',I:'#887562',J:'#bd9d76',j:'#efd8ac',w:'#ffebbc',
    T:'#90482c',S:'#db8049',F:'#ffb361',H:'#ffda94'
  };
  const hat=[
    '.........XXXX.....XXX.........',
    '........XLDCCXXXXXBDDX........',
    '.......XLDBBBCCDDDDDCCX.......',
    '......XDDCCCDDDDCCBBBAX.......',
    '......XCKAAAABqBAAAAAKX....XX.',
    '.XXX..XAKKXKKQDKKKKKKAXXXXXDCX',
    'XDDXXXXBAABBBBBCCDDDLLLDCCCBX.',
    '.XBCDDLDDDDDDLLLCCBBBBBBAAXX..',
    '..XXABBBBBBBBBBBAAAXXXXXXX....',
    '....XXXXKKKKXXXXXXX...........'
  ];
  const face=[
    '.XKAKKAAXSFFHHFFFX..',
    '.XKAKKAKSFFXXFFFXK..',
    '..XKATSXSFFFFFFFFX..',
    '..XAKFSXSFFFXFFFXK..',
    '..XKKTSSSFFFXFHHFX..',
    '.XAKKKATSTFFFFFFHSX.',
    '..XKKAKABTSFFFSFSX..',
    '...XXAKKKTSBAAABAX..',
    '.....XKKABAASSSAX...',
    '......XXXKAABAAAX...',
    '.........XXXXXXX....'
  ];
  // Worn denim jacket over an ecru shirt. The bag strap crosses the placket.
  const coat=[
    '.....XXXXXXXXXXX...',
    '...XWWeVYRRRRVRX...',
    '..XWjeWWRYYYRRVWX..',
    '.XjedcjeVRRRRVWcX..',
    '.XdcbcdWRYYRRVebX..',
    'XdcbaadceWVRwKAcX..',
    'XccbcacdbjwwACAcX..',
    'XcbbaacdQwjACKbX...',
    'XcaabcbbcKACwjcX...',
    'XbabacadACAwwjbX...',
    'XbbaabaKAJjIjJbX...',
    'XaabbcQKIJjwwIaX...',
    'XcaKKKKKKKKKKKKX...',
    'XbABCBKAABqQQqKX...',
    'XaaAAAAKKKQLBqKX...',
    '.XXPPPPPNKKqqKX....'
  ];
  const bag=[
    '.XXXXXX.',
    'XCCDCCBX',
    'XBCCCBAX',
    'XAACAAKX',
    'XBBQBBKX',
    'XCAqABKX',
    'XBAAAKKX',
    '.XXXXXX.'
  ];
  const bandana=[
    ['..XXXX....XXXX.','.XRYRRXXXXRYYRX','XVRRRRRYRRRRVVX','.XXVRRRRRVVXXX.','...XXVVXX......','.....XXX.......'],
    ['...........XXX.','....XXXX.XXYYRX','..XXRYRRXRYRRVX','.XVRRRRRYRRVXX.','XVVXXVRRVXX....','.XX..XXX.......'],
    ['............XX.','..........XXYRX','.......XXXRYRVX','.....XXRYRRVVX.','...XXRYRRVXX...','..XVVRRVX......','..XVVXX........','...XX..........']
  ];
  // The trouser leg breaks over the instep. Keep the thin leather sole
  // visible at contact, heel strike and toe-off.
  const shoes=[
    ['XPGGGGX...','XPGGMPX...','XPPPGGX...','XGGMGGX...','XPNPNKX...','XABACDXX..','XKAABBCBX.','XXXXXXXXX.'],
    ['XPGGPX....','XPGGGGX...','XPPGGMX...','.XPGGPXXX.','.XPNABCCX.','.XABABBBX.','..XKAAXX..','..XXXX....'],
    ['....XPGGX.','..XXGGGPX.','.XPGMGPX..','XXPPNPX...','XABNXX....','XABAX.....','.XCBX.....','.XABX.....','..XX......']
  ];
  const shadow={P:'N',G:'P',M:'G',D:'C',C:'B',B:'A',A:'K'};
  const shadedShoes=shoes.map(rows=>rows.map(row=>row.replace(/[PGMDCBA]/g,k=>shadow[k])));
  const hands={
    low:['XwjjIX.','XjIjUX.','XAKBAX.','XBCBCBX','XABBKAX','.XKKXX.','..XX...'],
    up:['..XXXX.','.XCDCCX','.XCBBAX','XjABCBX','XIjAKX.','XUjXX..','.XX....'],
    back:['.XXXXX.','XBIwjX.','XCBAIX.','XBBAKX.','XAAKX..','.XXX...']
  };
  // Knee x/y, ankle x/y and sole angle over one stride.
  const stride=[
    [30,34,34,41,1],[29,35,30,43,0],[26,37,25,43,0],[22,36,18,43,0],
    [18,36,13,41,2],[17,35,11,37,2],[21,35,14,35,2],[27,33,23,38,1]
  ];
  const sleeves=[
    [15,24,12,28],[16,25,16,30],[19,26,22,30],[22,27,26,27],
    [24,26,28,23],[25,26,29,23],[23,27,27,25],[19,26,22,29]
  ];
  const cache=new Map();
  function make(id){
    if(cache.has(id))return cache.get(id);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
    const ctx=canvas.getContext('2d');
    const pixel=(x,y,col,w=1,h=1)=>{
      if(col==='.')return;
      ctx.fillStyle=colors[col];ctx.fillRect(Math.round(x),Math.round(y),w,h);
    };
    const block=(x,y,rows)=>rows.forEach((r,j)=>[...r].forEach((k,i)=>pixel(x+i,y+j,k)));
    function bar(x,y,a,b,wide,col){
      const n=Math.max(Math.abs(x-a),Math.abs(y-b),1);
      for(let i=0;i<=n;i++)pixel(x+(a-x)*i/n-Math.floor(wide/2),y+(b-y)*i/n-Math.floor(wide/2),col,wide,wide);
    }
    const run=id[0]==='r',phase=Number(id[1]),breath=!run&&phase===1;
    const hip=run?[-1,1,1,0][phase%4]:0;
    function leg(near){
      const [kx,ky,ankle,sole,tilt]=run?stride[(phase+(near?0:4))%8]:(near?[20,37,19,43,0]:[28,37,29,43,0]);
      const x=near?21:26,y=31+hip;
      const twill=near?'G':'P',shade=near?'P':'N';
      bar(x,y,kx,ky,7,'X');bar(kx,ky,ankle,sole-1,6,'X');
      bar(x,y,kx,ky,5,shade);bar(kx,ky,ankle,sole-1,4,shade);
      bar(x+1,y,kx+1,ky,3,twill);
      bar(kx,ky+1,ankle,sole-2,2,twill);
      pixel(kx,ky-1,near?'M':'G',2);pixel(kx-1,ky,'N',2);
      block(ankle-3,sole-4,(near?shoes:shadedShoes)[tilt]);
    }
    const bob=hip+(breath?1:0),lean=run?2:0;
    function arm(near){
      const sx=near?18+lean:29+lean,sy=22+bob;
      const [elbow,ey,wrist,wy]=run?sleeves[(phase+(near?0:4))%8]:(near?[16,26,17,30]:[31,25,31,29]);
      const ex=elbow+(run&&!near?8:0),wx=wrist+(run&&!near?8:0);
      bar(sx,sy,ex,ey+bob,7,'X');bar(ex,ey+bob,wx,wy+bob,6,'X');
      bar(sx,sy,ex,ey+bob,5,near?'c':'b');bar(ex,ey+bob,wx,wy+bob,4,near?'b':'a');
      bar(sx-1,sy-1,ex-1,ey+bob-1,2,near?'d':'c');
      pixel(sx-1,sy-2,near?'e':'d',3);
      pixel(ex-2,ey+bob+1,'a',3);
      pixel(ex-1,ey+bob,near?'c':'b',2);
      pixel(ex+1,ey+bob-1,'b',1,2);
      if(near){
        pixel(sx-2,sy-1,'e');pixel(sx+1,sy-1,'b',1,2);
        pixel(ex-1,ey+bob-1,'d',2);
      }
      if(run&&wx-ex>=4)block(wx-2,wy+bob-3,hands.up);
      else if(run&&wx<ex-2)block(wx-3,wy+bob-2,hands.back);
      else block(wx-3,wy+bob-2,hands.low);
    }
    leg(false);arm(false);leg(true);
    block(15+lean,16+bob,coat);
    const sway=run?[0,1,2,1,0,1,2,1][phase]:0;
    const bagX=11+lean-sway,bagY=28+hip-(run?1:0);
    bar(21+lean,26+bob,bagX+5,bagY+2,3,'K');
    bar(21+lean,26+bob,bagX+5,bagY+2,1,'C');
    block(bagX,bagY,bag);
    const scarf=run?[1,0,0,1][phase%4]:breath?2:1;
    pixel(16+lean,17+bob,'V',7,3);
    pixel(16+lean,18+bob,'Y',6);
    block(6+lean-(run?4:0),16+bob,bandana[scarf]);
    arm(true);
    // Let the head settle one beat after contact while the scarf lifts.
    const hx=15+lean+(run?1:0),hy=1+(run?[-1,0,1,0][phase%4]:bob);
    block(hx,hy+8,face);
    block(hx-5,hy,hat);
    if(id==='i2'){
      pixel(hx+12,hy+11,'F',2,2);pixel(hx+16,hy+11,'F',1,2);
      pixel(hx+11,hy+12,'A',3);pixel(hx+16,hy+12,'A',2);
    }
    cache.set(id,canvas);return canvas;
  }
  function sample(t,moving,phase=0){
    if(moving)return make('r'+((Math.floor(phase)%8+8)%8));
    if(t%4.6>4.43)return make('i2');
    return make(Math.sin(t*3.05)>.48?'i1':'i0');
  }
  return {make,sample};
})();


/* The landscape travels along the lower edge of the player. */
window.AYWay=function(ids,wake){
  const {abs,min,max,sin,cos,round,floor,sqrt,PI}=Math;
  const mix=(a,b,t)=>a+(b-a)*t,clamp=n=>min(1,max(0,n));
  const rise=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
  const canvas=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e};
  // A finite set of inks keeps the passage between locations continuous.
  const paper=[239,237,231];
  const regions={
    lightwell:[[136,100,76],[196,123,52]],
    vivid:[[79,88,141],[135,122,223]],
    whisper:[[95,114,62],[228,153,97]],
    anno:[[77,100,110],[133,175,189]],
    colab:[[143,91,63],[235,112,45]],
    gyn:[[54,75,131],[61,95,217]],
    chunks:[[132,91,62],[243,175,58]],
    portfolio:[[53,81,155],[101,129,236]],
    contact:[[94,89,76],[237,165,25]]
  };
  const lerp=(a,b,k)=>a.map((n,i)=>mix(n,b[i],k));
  function inks(value,night=0){
    const a=max(0,min(ids.length-1,value)),b=regions[ids[floor(a)]],c=regions[ids[Math.ceil(a)]];
    const [dark,accent]=b.map((v,i)=>lerp(v,c[i],rise(0,1,a-floor(a))));
    const ground=lerp(paper,[12,12,14],night);
    const skyline=lerp(dark,lerp(dark,[218,223,247],.43),night);
    const colour=(v,k)=>'rgb('+lerp(ground,v,k).map(round).join(',')+')';
    return [0,.072,.138,.218,.336,.486,.635,.801].map(t=>colour(skyline,t))
      .concat([colour(accent,.36),colour(accent,.75),colour(accent,.98),'#fffdf4','#fed051','#3c3734']);
  }
  const scene=canvas(1,1),c=scene.getContext('2d');
  let ink=[],offset=0,t=0,seed=0,width=0;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  function rect(x,y,w,h,col){
    c.fillStyle=typeof col==='string'?col:ink[col];
    c.fillRect(round(x+offset),74-round(y)-h,round(w),h);
  }
  const dot=(x,y,k)=>rect(x,y,1,1,k);
  function link(x,y,a,b,k){
    const n=max(1,round(max(abs(a-x),abs(b-y))));
    for(let i=0;i<=n;i++)dot(mix(x,a,i/n),mix(y,b,i/n),k);
  }
  function circle(x,y,r,k){
    for(let n=-r;n<=r;n++){
      const w=round(sqrt(max(0,r*r-n*n)));
      rect(x-w,y+n,w*2+1,1,k);
    }
  }
  function tower(x,y,w,h,k){
    rect(x,y,w,h,k);
    rect(x+w-2,y,2,h,k+1);
    for(let j=2;j<h-2;j+=4)for(let i=1;i<w-3;i+=3)
      if(rnd()>.32)rect(x+i,y+j,2,2,rnd()>.972?11:k-1);
    if(h>30){rect(x+2,y+h,w-4,2,k-1);rect(x+w*.6,y+h,1,7,k)}
  }
  function cloud(x,y,r,k=1){
    rect(x,y,round(24*r),2,k);
    rect(x+5*r,y+2,round(13*r),2,k);
    rect(x+9*r,y+4,round(5*r),2,k);
    rect(x-4*r,y-3,round(9*r),1,k);
  }
  function tree(x,y,h,k,shape=0){
    rect(x-1,y,2,h-1,k);
    if(shape===0){
      const r=max(2,round(h/4.1));
      circle(x,y+h-r,r,k);circle(x-r*.78,y+h-r-2,r-1,k);
      circle(x+r*.78,y+h-r-1,r,k);
      circle(x+r*.76,y+h-r+1,r-1,k-1);
      rect(x,y,1,floor(h*.64),k+1);
    }else if(shape===1){
      for(let i=0;i<h-3;i++){
        const r=round(sin(i/(h-3)*PI)**.61*h*.115);
        rect(x-r,y+4+i,r*2+1,1,k);rect(x+1,y+4+i,r,1,k-1);
      }
    }else{
      for(let i=0;i<h-3;i++){
        const r=round((h-i-2)*.33*(.6+(i%6)/11));
        rect(x-r,y+i+3,2*r+1,1,k);
      }
    }
  }
  function gable(x,y,w,k){
    for(let a=0;a<w/3;a++)rect(x+a*1.5,y+a,round(w-a*3),1,k);
    link(x,y,x+w/2,y+w/3,k+1);link(x+w/2,y+w/3,x+w,y,k+1);
  }
  function arches(x,n,h,span,k){
    const w=span*n;
    rect(x,0,w,h,k);rect(x-2,h,w+4,3,k+1);rect(x-1,h+3,w+2,1,k-1);
    for(let j=0;j<n;j++){
      const cx=x+(j+.5)*span;
      const r=round(span*.34);
      for(let i=-r;i<=r;i++){
        const y=h-3-r+round(sqrt(r*r-i*i));
        rect(cx+i,0,1,y,i<-r+2?k+1:1);
        dot(cx+i,y,k-1);
      }
      rect(cx+r+1,0,2,h-r-4,k-1);
      rect(cx+r,h-r-5,span-r*2,2,k+1);
      rect(cx+r,1,span-r*2,2,k+1);
    }
  }
  function windmill(x,h,r,rate){
    rect(x-1,0,2,h,3);rect(x+1,0,1,h,4);
    for(let j=0;j<3;j++){
      const a=j*PI*2/3+t*rate;
      link(x,h,x+r*cos(a),h+r*sin(a),4);
      link(x-1,h+1,x+r*.7*cos(a),h+r*.7*sin(a),3);
    }
    circle(x,h,1,5);
  }
  function bridge(x,y,w,h){
    rect(x-35,y-2,w+70,3,4);rect(x-35,y+1,w+70,1,3);
    for(let j=0;j<=w;j++){
      const u=2*j/w-1,cap=1-u*u;
      const a=h*cap+5,b=h*(cap*.95)+8;
      rect(x+j,y+a,1,2,4);
      rect(x+j,y+b,1,2,5);
      if(j%6===0)rect(x+j,y+2,1,round(a)-2,4);
      if(j%6===3)link(x+j-3,y+a,x+j,y+b,4);
    }
    for(const a of [x-10,x+w+1]){
      rect(a,0,9,y+13,4);rect(a-1,y+12,11,2,5);rect(a+5,0,4,y+12,5);
      rect(a-19,0,3,y-2,4);rect(a+22,0,3,y-2,4);
    }
  }
  function sails(x,y){
    rect(x-4,y,91,4,5);rect(x,y+4,83,3,4);
    for(const [dx,r,h,k,dir] of [[43,23,23,4,1],[64,19,14,3,1],[41,34,37,4,-1],[24,23,25,3,-1],[8,14,13,4,-1],[52,25,19,3,-1],[73,21,12,4,-1]]){
      for(let i=0;i<h;i++){
        const u=i/h,point=x+dx+r*dir*(1-sqrt(1-u));
        const b=point+r*dir*.9*(1-u*u);
        rect(min(point,b),y+7+i,max(1,round(abs(b-point))),1,k-1);
        rect(point,y+7+i,2,1,k);dot(b,y+7+i,11);
        if(i%2===0)dot(mix(point,b,.26),y+7+i,k);
      }
    }
  }
  function home(x,y,w,h,k){
    rect(x,y,w,h,k);rect(x+w-3,y,3,h,k+1);gable(x-2,y+h,w+4,k+1);
    rect(x+w/2-2,y,4,h-3,k+1);rect(x+2,y+3,3,4,11);
    rect(x+w-6,y+3,3,4,11);
  }
  function skyline(id,b,k){
    for(let i=0;i<k;i++){
      const width=5+floor(rnd()*11),height=8+floor(rnd()*b);
      const x=(i-(k-1)*.5)*13;
      tower(x,1,width,height,1+round(rnd()));
    }
  }
  function lightwell(){
    circle(118,29,18,8);
    arches(-211,5,33,23,3);arches(146,4,25,18,3);
    for(const [x,h] of [[-217,32],[-206,20],[-100,33],[-92,22],[130,23],[139,35],[225,28]])tree(x,0,h,4,1);
    for(let i=0;i<4;i++)rect(-78+i*4,2+i*2,46-i*8,2,3);
    rect(-62,9,15,3,4);
    for(let i=0;i<19;i++){
      const r=round(4+cos(i*.55+t*.39));
      rect(-55-r,i+12,r*2,1,9);
      dot(-55-r+1,i+12,10);
    }
    rect(-58,31,6,1,11);
    for(let i=0;i<10;i++){
      const f=(t*.292+i*.332)%1;
      dot(-55+sin(i*8+f*9)*11,30+f*14,i%3?9:12);
    }
  }
  function vivid(){
    skyline('vivid',24,36);
    rect(-254,0,512,8,2);
    rect(-62,8,2,30,4);rect(-65,37,8,4,4);rect(-66,39,10,1,5);rect(-62,42,2,13,4);
    dot(-61,55,sin(t*3)<0?4:10);
    bridge(-186,14,95,27);
    sails(85,7);
    const boat=54-(t*4%116);
    rect(boat,5,17,2,5);rect(boat+2,7,12,2,11);rect(boat+5,9,7,1,10);
    for(let i=0;i<33;i++)rect(-233+rnd()*467+sin(i+t)*2,1+rnd()*4,round(rnd()*6+2),1,i%5?3:11);
    for(let i=0;i<8;i++)dot(-182+i*12,19+sin(PI*i/8)*28,sin(i*3-t*4)>.4?11:9);
  }
  function whisper(){
    circle(-117,31,14,8);
    for(let i=0;i<53;i++){
      const x=(i-26)*8+rnd()*6,y=3+rnd()*6;
      const a=rnd(),h=(i%6?4:16)+floor(rnd()*15);
      const dx=3.8*sin(.06*x+t*1.1)+1.4*sin(t*2.7+x);
      link(x,y,x+dx*.35,y+h*.62,4);
      link(x+dx*.35,y+h*.62,x+dx,y+h,4);
      if(a>.72||!(i%6)){
        const n=x+dx,b=y+h;
        circle(n,b+1,i%6?2:3,9);rect(n-2,b,5,1,11);dot(n,b+2,12);
        if(!(i%6))dot(n+cos(t+i)*5,b+8+sin(i+t*1.75)*2,10);
      }else for(let v=1;v<5;v++)rect(x+dx+v*.32,y+h+v,2,1,3);
    }
    for(const [x,h] of [[-193,29],[-182,21],[177,22],[198,29]])tree(x,0,h,3);
  }
  function anno(){
    skyline('anno',19,29);
    windmill(-172,34,15,1);windmill(-149,24,12,.92);
    for(const x of [114,151,170,-114,-96,-70])tree(x,1,round(rnd()*7+22),4);
    for(let n=0;n<2;n++){
      const x=77+n*127;rect(x,7,21,2,4);rect(x,11,21,4,3);
      rect(x+2,1,2,11,4);rect(x+16,1,2,11,4);
    }
  }

  function colab(){
    for(const x of [-177,-149,97,127,169])tree(x,2,round(rnd()*11+18),3);
    const x=-65;
    rect(x-42,0,81,21,3);rect(x-45,21,87,3,4);
    for(let i=-5;i<=5;i++)for(const y of [6,15])rect(x+i*7-2,y,4,4,i===4&&y===15?11:2);
    rect(x-13,0,26,27,4);gable(x-16,27,32,5);
    rect(x-5,0,10,13,5);rect(x,37,1,10,4);rect(x+1,43,7,4,9);
    circle(x,22,5,1);link(x,22,x,26,4);link(x,22,x+3,20,4);
    for(const x of [120,146])link(x,1,133,25,5);
    link(124,24,155,24,4);
    const q=sin(t*1.68)*7;
    for(const x of [137,144])link(x,24,x+q,7,4);
    rect(136+q,6,10,2,9);
  }
  function gyn(){
    circle(-172,27,15,8);
    for(const x of [-204,-162,-118,131,151,198])tree(x,2,22,3,1);
    arches(35,5,19,14,3);
    rect(29,20,82,2,4);
    rect(43,22,54,3,2);
    for(let i=0;i<17;i++){
      const r=round(sqrt(1-(i/17)**2)*21);
      rect(70-r,25+i,r*2,1,3);
      rect(70-r*.52,25+i,r*.21,1,2);
      dot(70+r,25+i,4);
    }
    rect(67,41,6,6,4);rect(70,47,1,4,3);rect(45,24,50,2,4);
    for(let i=0;i<11;i++){
      const x=-99+i*6;rect(x,0,5,round(rnd()*14)+9,i%4===2?8:3);
    }
    for(let i=0;i<7;i++){
      const f=(t*.21+(.617*i))%1;
      const x=-66+sin(f*4+i)*19,y=17+f*23;
      rect(x,y,6,7,11);link(x+1,y+4,x+4,y+4,8);
    }
  }
  function chunks(){
    for(const x of [-135,130]){
      for(let i=0;i<5;i++){
        const w=46+round(rnd()*9),dx=x-(w>>1)+rnd()*12;
        rect(dx,2+6*i,w,6,3+i%2);rect(dx+2,3+6*i,w-2,4,1);
        rect(dx+4,6*i+2,2,6,8);
      }
    }
    for(let i=0;i<4;i++){
      const x=i*31-40,y=21+8*sin(i*4+t*.72);
      rect(x,y,21,13,3);rect(x,y+1,20,12,i%2?8:11);
      rect(x+3,y+7,11,1,5);rect(x+3,y+5,8,1,4);
    }
  }
  function portfolio(){
    for(const x of [-223,-193,-173,-114,-99,-35,67,98,203,217])tree(x,1,19+round(16*rnd()),3,2);
    arches(113,3,18,20,3);
    for(let i=0;i<3;i++){
      const x=i*24+113,h=i===1?43:28;
      rect(x,6,13,h-6,4);rect(x+2,19,3,h-23,3);
      for(let j=0;j<3;j++)rect(x+j*5,h,3,4,4);
      rect(x-1,h-1,15,2,4);rect(x+5,h-9,3,6,5);
      if(i===1){rect(x+6,h,1,13,5);rect(x+7,h+9,9,5,'#d94326');rect(x+15,h+8+sin(t*5),5,4,9)}
    }
    for(let i=0;i<6;i++)circle(-157+i*16,16+19*sin(i*.627)+sin(i+t*3)*1.5,2,12);
  }
  function contact(){
    // The last stretch of the strip runs past a post office.
    for(const x of [-173,-158,-148,-103,44,82,117,126,139,181]){
      tree(x,2,11+floor(14*rnd()),3,1);
    }
    const x=-52;
    rect(x,4,66,21,3);rect(x-1,22,68,3,5);
    for(let j=0;j<2;j++){
      const a=x+5+38*j;
      for(let i=0;i<3;i++){
        rect(a+7*i,10,4,9,4);rect(a+7*i,11,3,7,11);
        rect(a+7*i,15,3,1,4);
      }
    }
    rect(x+23,4,20,22,2);rect(x+27,4,12,12,5);rect(x+32,4,2,11,2);
    gable(x+19,25,28,4);
    rect(x+32,34,1,9,5);rect(x+33,39,8,4,9);
    rect(x+30,22,6,5,10);
    rect(136,4,3,14,5);rect(132,16,12,9,9);
    rect(132,18,12,3,10);rect(135,21,6,1,7);
    for(let i=0;i<3;i++){
      const a=(t*.076+.334*i)%1,dx=-171+a*335,dy=24+19*sin(a*PI)+5*sin(a*PI*4);
      const lift=round(dy);
      rect(dx,lift,14,9,5);rect(dx+1,lift+1,12,7,i===1?12:11);
      link(dx,lift+8,dx+7,lift+3,5);link(dx+7,lift+3,dx+13,lift+8,5);
      rect(dx-7,lift+2,5,1,4);rect(dx-5,lift+5,3,1,3);
    }
  }
  function dog(x,y,s){
    const move=t*2.55+50*s.q;
    const up=abs(cos(move));
    x+=sin(t*1.21)*4;
    for(let m=0;m<4;m++){
      const a=sin(move+PI*(m%2)+floor(m/2)*PI);
      const dx=x-7+(m<2?0:14);
      link(dx,y+10,dx+3,y+5,6);
      link(dx+1,y+10,dx+4,y+5,5);
      link(dx+3,y+5,dx+a*3,y+1,6);
      rect(dx+a*3-1,y+1,4,2,13);
    }
    rect(x-11,y+8+up,22,6,6);rect(x-10,y+10+up,20,6,11);
    rect(x-4,y+11+up,7,3,5);
    rect(x+6,y+13+up,5,6,5);
    rect(x+7,y+16+up,10,7,11);rect(x+10,y+16+up,9,4,6);
    rect(x+11,y+18+up,3,1,12);rect(x+8,y+21+up,3,4,5);
    link(x-11,y+12,x-16,y+15+sin(move*1.21)*2,6);
  }
  const settings={lightwell,vivid,whisper,anno,colab,gyn,chunks,portfolio,contact};
  const dogPos=ids.indexOf('anno');
  function landscape(s){
    const q=max(0,s.q);
    c.clearRect(0,0,width,74);c.globalAlpha=1;
    offset=0;ink=inks(q,s.night);
    seed=36;
    for(let j=0;j<16;j++){
      const x=((rnd()*width-q*18-t*.71+width*4)%(width+40))-20;
      cloud(x,21+floor(rnd()*27),rnd()*.6+.43);
    }
    for(let j=0;j<2;j++){
      const drift=round(q*(j?61:30)+s.tx*2);
      for(let x=0;x<width;x++){
        const d=x+drift;
        const h=round((j?8:16)+(j?5:8)*(sin(d*.063)+cos(d*.034)+.3*sin(d*.3))*.5);
        rect(x,0,1,h,j+1);
        if(x%5===0)dot(x,h+1,1);
      }
    }
    const field=max(475,width*.82);
    let focalX;
    for(const i of [floor(q)-1,floor(q),floor(q)+1]){
      if(!ids[i])continue;
      const x=width/2+(i-q)*field-4*s.tx;
      if(x<-263||x>width+263)continue;
      offset=round(x);seed=8751+31*i;
      if(i===round(q))focalX=offset;
      settings[ids[i]]();
    }
    offset=0;
    for(let x=0;x<width;x++){
      const d=x+round(q*field*1.28);
      const y=3+round(sin(d*.07)+sin(d*.27));
      rect(x,1,1,y,3);
      if(d%7===0)rect(x,y+1,2,1,2);
      if(d%23===0)rect(x,3,1,3,4);
    }
    rect(0,0,width,1,4);
    const mask=c.createLinearGradient(0,0,width,0);
    for(const [v,a] of [[0,0],[.03,.24],[.108,1],[.89,1],[.969,.24],[1,0]])mask.addColorStop(v,'rgba(0,0,0,'+a+')');
    c.globalCompositeOperation='destination-in';c.fillStyle=mask;c.fillRect(0,0,width,74);
    c.globalCompositeOperation='source-over';
    return focalX;
  }
  let facing=1,foot=0,previous;
  function draw(ctx,s){
    const {q,pan,lead,trackX,baseline,scaleWidth,H,W,time}=s;
    const reveal=rise(.836,.997,lead);
    if(!reveal)return;
    const size=s.pixelSize??max(.99,min((s.artHeight??H)*.00194,W*.00126,3.4));
    const w=round(scaleWidth+min(W*.268,164*size));
    const n=max(280,round(w/size));
    if(width!==n){width=n;scene.width=n;scene.height=74}
    t=time;
    const focalX=landscape(s);
    const x=round((W-w)*.5),y=round(baseline+12*(1-reveal));
    ctx.save();
    ctx.globalAlpha=.88*reveal;
    ctx.drawImage(scene,x,y-round(74*size),w,round(74*size));
    // The case study uses smaller sprites without changing the pixel grid of the scenery.
    const figure=s.figureScale??1;
    const runner=rise(.862,1,lead),step=min(2.72,max(1,size*.86))*figure;
    if(runner>.001){
      const speed=abs(pan);
      if(speed>.069)facing=pan<0?-1:1;
      if(dogPos>=0&&speed<.004&&abs(q-dogPos)<.52)facing=1;
      const moving=s.motion&&speed>.018;
      const px=round(trackX),jump=sin(PI*runner)*step*9;
      if(previous!=null&&moving)foot+=min(.88,abs(px-previous)/(step*4.6));
      previous=px;
      const im=s.pose||AYTraveller.sample(time,moving,foot);
      const span=round(step*48);
      ctx.globalAlpha=runner;
      ctx.translate(px,y-round(jump));ctx.scale(facing,1);
      ctx.drawImage(im,-round(span*.5),-round(span*47/48),span,span);
      if(moving){
        for(let j=0;j<5;j++){
          const a=(j*.212+time*2.1)%1;
          ctx.globalAlpha=runner*clamp(speed*3)*(1-a);
          ctx.fillStyle=j%3?'#bf9451':'#c65c35';
          ctx.fillRect(-step*(9+a*21),-step*(1+5*sin(a*PI)),2.2*step,1.46*step);
        }
      }
      if(dogPos>=0&&abs(q-dogPos)<.58){
        ctx.restore();ctx.save();
        const p=1-rise(.29,.58,abs(q-dogPos));
        c.clearRect(0,0,width,74);offset=0;
        dog(50,0,s);
        ctx.globalAlpha=p;
        const dogSize=size*figure;
        ctx.drawImage(scene,21,42,64,32,px+11*step,y-32*dogSize,dogSize*64,dogSize*32);
      }
    }
    ctx.restore();
    // Project a point in the current landscape through the same parallax offset.
    if(s.landmark&&focalX!=null){
      return [x+round((focalX+s.landmark[0])*w/width),y-round(s.landmark[1]*size)];
    }
  }
  return draw;
};
