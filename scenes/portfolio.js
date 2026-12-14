/* The homepage in miniature. One transport coordinate drives the spools,
   the carriage and the frame counter below the curved monitor. */
window.MiniProjects.portfolio=function (T,Kit) {
  'use strict';
  const {scene,camera,stage,compose,orbitCenter,axial,hoop,screw,collar,mat,flat,box,group,mesh,cylinder,texture,print,shadow,merge}=
    Kit.studio(T,{id:'portfolio',yaw:-.354,elevation:.38,target:1.84,span:13.54});
  const {PI,sin,cos,abs,min,max}=Math, tau=2*PI;
  const ivory=mat(0xdcd6c9,.37,.16), enamel=mat(0xd7d0c0,.44,.24), plastic=mat(0xbeb6a6,.394,.22),
    metal=mat(0xb1afa8,.285,.78), rim=mat(0xd6d7d4,.195,.84), charcoal=mat(0x323335,.344,.33),
    rubber=mat(0x20242a,.57,.18), ink=mat(0x10151c,.39,.18), tape=mat(0x261e1c,.31,.21),
    copper=mat(0x81604a,.343,.59), blue=mat(0x2247bc,.314,.28), red=mat(0xc8402e,.326,.2),
    yellow=mat(0xe9b329,.315,.175), white=flat(0xfdf8eb), gold=flat(0xffde51),
    blueLED=flat(0x87a0cb), amber=flat(0xd86638);
  Kit.surface(ivory,'matte');Kit.surface(enamel,'lacquer');Kit.surface(charcoal,'matte');
  const reelMetal=Kit.surface(mat(0xbab9b3,.322,.71),'brushed');
  const paper='#efece5',black='#141414',yellowInk='#f2c12e';
  function disc(p,m,x,y,z,r,h,n=36){
    const c=cylinder(p,m,x,y,z,r,r,h,n);c.rotation.x=PI/2;return c;
  }
  function ring(p,m,x,y,z,r,thick,n=56,k=8){
    return mesh(p,m,new T.TorusGeometry(r,thick,k,n),x,y,z);
  }
  function fastener(p,x,y,z,size=.055){
    disc(p,ink,x,y,z,size,.024,12);
    disc(p,metal,x,y,z+.016,size*.829,.023,12);
    box(p,rubber,x,y,z+.029,size*1.153,size*.25,.009).rotation.z=.684;
  }
  const vx=(p,m,x,y,z,w,h,d,r=.04)=>box(p,m,x,y,z,w,h,d,r<.01?0:r,r>.13?4:r>.042?2:1);
  // Casing. The head leans back on the same angle as the smoked glass.
  const equipment=group(stage);
  shadow(equipment,.2,.008,-.51,11.32,5.86,.68);
  shadow(equipment,.04,.01,1.12,11.1,4.23,.52);
  for(const a of [-3.49,0,3.49]) {
    shadow(equipment,a,.013,-1.019,4.56,4.96,.623);
    shadow(equipment,a,.013,1.484,4.696,3.45,.553);
  }
  for(const x of [-3.978,3.978])for(const z of [-1.62,1.919]){
    cylinder(equipment,rubber,x,.098,z,.309,.296,.193);
    cylinder(equipment,metal,x,.199,z,.32,.32,.104);
  }
  vx(equipment,charcoal,0,.359,.049,9.18,.39,4.979,.156);
  vx(equipment,enamel,0,.605,.02,9.364,.469,5.113,.154);
  vx(equipment,plastic,0,.814,-.952,9.293,.252,2.898,.115);
  const head=group(stage,0,1.148,-.09);head.rotation.x=-.133;
  vx(head,plastic,0,2.016,-1.056,9.264,4.51,2.108,.27);
  vx(head,rubber,0,2.039,-.597,9.294,4.5,.427,.171);
  vx(head,ivory,0,2.046,-.306,9.334,4.53,.638,.24);
  // Cut slots and a recessed terminal at the rear.
  for(const sign of [-1,1]){
    for(let i=0;i<13;i++)vx(head,charcoal,sign*4.634,1.951+i*.118,-1.297,.021,.049,.962,.008);
    for(let i=0;i<4;i++)vx(head,metal,sign*4.635,.666+i*.178,-1.281,.029,.076,.75,.012);
    for(let i=0;i<11;i++)vx(head,charcoal,sign*(.631+i*.309),3.053,-2.111,.085,1.272,.023,.008);
    for(let i=0;i<12;i++)vx(head,charcoal,sign*(.517+i*.319),4.275,-1.26,.09,.018,.879,.005);
  }
  vx(head,charcoal,0,.722,-2.135,7.37,1.269,.105,.047);
  vx(head,ink,0,.722,-2.189,7.043,.971,.017,.008);
  for(let i=0;i<6;i++){
    const x=1.188+i*.351;
    disc(head,[yellow,ivory,red][i%3],x,.781,-2.224,.129,.062,22);
    disc(head,metal,x,.781,-2.285,.105,.061,22);
    disc(head,rubber,x,.781,-2.32,.064,.012,20);
  }
  vx(head,rubber,-2.33,.733,-2.215,1.23,.54,.086,.042);
  vx(head,metal,-2.33,.733,-2.264,.846,.212,.049,.024);
  vx(head,ink,-2.33,.733,-2.292,.696,.14,.012,.005);
  for(let i=0;i<4;i++)vx(head,metal,-2.568+i*.158,.727,-2.302,.089,.058,.013,.002);
  merge(equipment);

  // Rewind and take-up drums have three real machined web openings.
  const transport=group(head,2.661,2.045,.023);
  vx(transport,metal,0,0,0,3.664,4.158,.114,.056);
  vx(transport,charcoal,0,0,.068,3.534,4.031,.078,.036);
  for (const sign of [-1,1])for(const y of [-1.847,1.843])fastener(transport,sign*1.598,y,.116,.064);
  const film=group(transport,0,0,.306);
  const reelA=[-.55,.982],reelB=[.576,-.804];
  function hub(x,y,shade,r){
    disc(transport,rubber,x,y,.132,1.046,.04,68);
    disc(transport,metal,x,y,.19,1.009,.057,64);
    const pack=group(transport,x,y,0);
    disc(pack,tape,0,0,.321,r,.25,60);
    for(let i=1;i<=9;i++)ring(pack,i%2?tape:copper,0,0,.45,.369+(r-.369)*i/9,.006,44,5);
    merge(pack);
    const plate=group(transport,x,y,.474);
    const s=new T.Shape();s.absarc(0,0,1.028,0,tau,false);
    for(let i=0;i<3;i++){
      const a=i*tau/3+.18,b=(i+1)*tau/3-.18;
      const hole=new T.Path(),ri=.431,ro=.866,off=.139;
      hole.moveTo(ri*cos(a+off),ri*sin(a+off));
      hole.absarc(0,0,ri,a+off,b-off,false);
      hole.quadraticCurveTo(.512*cos(b),.512*sin(b),.643*cos(b),.643*sin(b));
      hole.quadraticCurveTo(ro*cos(b),ro*sin(b),ro*cos(b-.174),ro*sin(b-.174));
      hole.absarc(0,0,ro,b-.174,a+.174,true);
      hole.quadraticCurveTo(ro*cos(a),ro*sin(a),.643*cos(a),.643*sin(a));
      hole.quadraticCurveTo(.519*cos(a),.519*sin(a),ri*cos(a+off),ri*sin(a+off));
      hole.closePath();s.holes.push(hole);
      const u=i*tau/3;
      for(const rad of [.618,.752]){
        disc(plate,ink,rad*cos(u),rad*sin(u),.086,.041,.011,12);
        disc(plate,metal,rad*cos(u),rad*sin(u),.094,.021,.013,12);
      }
    }
    mesh(plate,reelMetal,new T.ExtrudeGeometry(s,{depth:.067,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:20}),0,0,0);
    ring(plate,rim,0,0,.063,1.024,.019,84);
    ring(plate,shade,0,0,.079,.951,.043,88);
    ring(plate,shade,0,0,.082,.386,.027,68);
    for(let j=0;j<3;j++){
      const a=j*tau/3;
      for(let k=0;k<5;k++){
        const rad=.497+k*.038;
        box(plate,shade,rad*cos(a),rad*sin(a),.081,.012,.102,.008).rotation.z=a;
      }
    }
    disc(plate,metal,0,0,.097,.369,.091,52);
    disc(plate,rubber,0,0,.171,.309,.094,52);
    ring(plate,rim,0,0,.228,.265,.014,42);
    disc(plate,metal,0,0,.24,.191,.065);
    disc(plate,ink,0,0,.278,.073,.021,22);
    vx(plate,white,0,.265,.238,.034,.058,.023,.01);
    collar(plate,rim,0,0,.187,.311,.075,'z',46,.011,.018);
    for(let i=0;i<3;i++){
      const q=i*tau/3;
      screw(plate,rim,ink,.816*cos(q),.816*sin(q),.081,.047,'z',q);
      box(plate,metal,.15*cos(q),.15*sin(q),.279,.11,.075,.018,.009,1).rotation.z=q;
      for(const s of [-1,1])ring(plate,ink,.352*cos(q+s*.26),.352*sin(q+s*.26),.147,.024,.009,12,5);
    }
    for(let i=0;i<48;i++){
      const q=i*tau/48,r=.908;
      box(plate,ink,r*sin(q),r*cos(q),.083,.016,i%4?.038:.076,.012).rotation.z=-q;
    }
    merge(plate);
    return {plate,pack};
  }
  const {plate:a,pack:apack}=hub(...reelA,blue,.803),{plate:b,pack:bpack}=hub(...reelB,red,.636);
  // Those four circles share one belt. Compute the two tangent points for
  // each straight run, then connect them around the actual guide bearings.
  const oxide=mat(0x925d3e,.292,.44,{side:T.DoubleSide});
  const machined=Kit.surface(mat(0xbebdb6,.307,.74),'brushed');
  const blued=mat(0x4c5762,.36,.57);
  const nickel=mat(0xe5e0d4,.205,.761);
  const drumA=[...reelA,.803],drumB=[...reelB,.636];
  const rollers=[[-1.388,-.455,.155],[-.743,-1.192,.155]];
  const route=[drumA,...rollers,drumB];
  function tangent([x,y,r],[u,v,s]){
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
    const c=(r-s)/len,d=Math.sqrt(1-c*c);
    return Math.atan2(c*dy-d*dx,c*dx+d*dy);
  }
  const divisions=10,points=4+2*divisions;
  const ribbon=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(points*4*3),3);
  const index=[];
  for(let i=0;i<points-1;i++){
    for(let j=0;j<4;j++){
      const k=i*4+j,next=i*4+(j+1)%4;
      index.push(k,next,k+4,next,next+4,k+4);
    }
  }
  ribbon.setAttribute('position',verts);ribbon.setIndex(index);
  const magnetic=mesh(film,oxide,ribbon);magnetic.frustumCulled=false;
  function thread(){
    let k=0;
    const touch=([x,y,r],alpha)=>{
      const u=cos(alpha),v=sin(alpha);
      for(let j=0;j<4;j++){
        const R=r+(j===0||j===3?.019:0);
        verts.setXYZ(k++,x+u*R,y+v*R,j<2?-.089:.089);
      }
    };
    for(let i=0;i<3;i++){
      const angle=tangent(route[i],route[i+1]);
      touch(route[i],angle);touch(route[i+1],angle);
      if(i===2)break;
      let turn=tangent(route[i+1],route[i+2])-angle;
      while(turn<0)turn+=tau;
      for(let j=1;j<divisions;j++)touch(route[i+1],angle+turn*j/divisions);
    }
    verts.needsUpdate=true;ribbon.computeVertexNormals();
  }
  thread();
  const wheels=rollers.map(([x,y,r])=>{
    disc(transport,ink,x,y,.146,.238,.073);
    disc(transport,machined,x,y,.193,.199,.049);
    disc(transport,rubber,x,y,.3,r,.258,32);
    const wheel=group(transport,x,y,.431);
    disc(wheel,metal,0,0,.019,.194,.061);
    ring(wheel,nickel,0,0,.049,.159,.022,26,6);
    disc(wheel,blued,0,0,.073,.129,.039,26);
    for(let j=0;j<5;j++)disc(wheel,ink,.098*sin(tau*j/5),.098*cos(tau*j/5),.094,.019,.016,10);
    screw(wheel,rim,rubber,0,0,.096,.059);
    merge(wheel);return wheel;
  });
  // The record head is parallel to the common tangent of the two guides.
  const guideAngle=tangent(rollers[0],rollers[1]);
  const carrier=group(transport,-1.0655,-.8235,.292);
  carrier.rotation.z=guideAngle+PI/2;
  vx(carrier,ink,0,.067,-.063,.594,.425,.205,.047);
  vx(carrier,machined,0,.054,.086,.478,.389,.327,.049);
  vx(carrier,copper,0,-.119,.077,.317,.061,.293,.02);
  vx(carrier,rubber,0,.042,.248,.318,.228,.027,.013);
  for(const s of [-1,1]){
    screw(carrier,nickel,ink,s*.173,.175,.261,.032);
    vx(carrier,metal,s*.108,.013,.266,.046,.114,.018,.009);
  }
  vx(carrier,ivory,0,-.035,.265,.051,.14,.009,.004);
  merge(carrier);
  // The head cover sits outside the tape path. Users can read the index
  // beside it without a second screen or any extra page controls.
  const counter=group(transport,-1.001,-1.713,.169);
  vx(counter,metal,0,0,0,.987,.34,.124,.04);
  vx(counter,ink,0,0,.057,.905,.264,.06,.023);
  const number=texture(316,80,()=>{});
  print(counter,number,0,0,.091,.864,.219);
  let logged='';
  function mark(index,count){
    if(logged===index+'/'+count)return;
    logged=index+'/'+count;
    const c=number.image.getContext('2d');
    c.clearRect(0,0,316,80);c.font='600 67px "Courier New",monospace';c.textAlign='center';
    c.fillStyle='#ffcc77';c.fillText(String(index+1).padStart(2,'0'),64,62);
    c.fillStyle='#b8b4ac';c.fillText('/ '+count,204,62);number.needsUpdate=true;
  }
  function spool(dial,amount){
    // Constant cross-sectional area models transfer between the two packs.
    const next=Math.round(1000*(dial-.416)*amount)/1000;
    if(next===wound)return;
    wound=next;
    const shift=next*.397;
    drumA[2]=Math.sqrt(.803**2-shift);drumB[2]=Math.sqrt(.636**2+shift);
    apack.scale.x=apack.scale.y=drumA[2]/.803;
    bpack.scale.x=bpack.scale.y=drumB[2]/.636;
    thread();
  }
  let wound=0;
  // Two illuminated, linear signal meters on the transport panel.
  const meters=[];
  for(let j=0;j<2;j++){
    const shell=group(transport,.889+.231*j,1.015,.136);
    vx(shell,ink,0,0,0,.183,1.145,.076,.036);
    const annotation=texture(110,110,(c,w,h)=>{
      c.fillStyle=paper;c.textAlign='center';c.font='610 84px "Inter Tight",Arial,sans-serif';
      c.fillText(j===0?'L':'R',w/2,h*.76);
    });
    print(shell,annotation,0,-.699,.049,.173,.173);
    const led=group(shell);
    for(let i=0;i<10;i++){
      vx(led,i<6?blueLED:i<8?gold:amber,0,i*.105-.472,.049,.117,.073,.024,.01);
    }
    merge(led);
    const mask=vx(shell,charcoal,0,.316,.074,.135,.421,.025,.011);
    meters.push(mask);
  }
  for(let i=0;i<10;i++)box(transport,i>=8?amber:plastic,1.302,.543+.105*i,.154,i%3===0?.092:.049,.015,.018);
  const legend=texture(170,489,c=>{
    c.font='620 41px "Inter Tight",Arial';c.fillStyle=paper;c.textAlign='center';
    for(const [label,y] of [['+3',60],['0',132],['−6',223],['−12',311],['−20',404]])c.fillText(label,80,y);
  });
  print(transport,legend,1.481,1.016,.15,.371,1.151);
  for(const x of [.763,1.247])vx(transport,metal,x,1.012,.126,.029,1.194,.027,.012);
  for(const y of [.411,1.632])vx(transport,metal,1.008,y,.127,.502,.034,.026,.011);
  merge(transport);

  // Convex monitor bezel with an ink reveal on the original wordmark.
  const screen=group(head,-1.885,2.315,0);
  vx(screen,plastic,0,0,.014,5.559,3.683,.318,.156);
  vx(screen,charcoal,0,0,.155,5.483,3.591,.309,.145);
  vx(screen,ink,0,0,.256,5.25,3.382,.231,.115);
  vx(screen,rubber,0,0,.318,5.127,3.21,.124,.059);
  // Path2D is available to both the homepage worker and the main inspector.
  const wordmark=["M0.7 59.4 31.6 13.3H51.6L82.8 59.4H63L58.5 52.4H25L20.5 59.4ZM51.5 41.6 41.7 26.5 32 41.6Z", "M87.5 13.3H105.5V59.4H87.5Z", "M166.3 13.3Q176 13.3 182.4 15.2Q188.7 17.1 192.3 20.3Q195.9 23.5 197.4 27.7Q198.9 31.8 198.9 36.4Q198.9 40.9 197.2 45Q195.5 49.2 191.8 52.4Q188 55.7 181.8 57.5Q175.5 59.4 166.3 59.4H114.5V13.3ZM132.5 45H165.6Q169.6 45 172.4 44.5Q175.2 43.9 176.9 42.8Q178.6 41.8 179.4 40.1Q180.1 38.5 180.1 36.4Q180.1 34.2 179.4 32.6Q178.6 31 176.9 29.9Q175.2 28.8 172.4 28.3Q169.6 27.7 165.6 27.7H132.5Z", "M224.1 40V45.7H278.8V59.4H206.1V13.3H278.6V27H224.1V32.8H268.7V40Z", "M351.5 41.3V13.3H369.5V59.4H351.5L304 31.9V59.4H286V13.3H304Z", "M469.2 13.3 440.1 47.7V59.4H422.1V47.7L392.9 13.3H414.1L431.1 34.8L448 13.3Z", "M455.9 59.4 486.8 13.3H506.8L538 59.4H518.2L513.6 52.4H480.2L475.7 59.4ZM506.7 41.6 496.9 26.5 487.1 41.6Z", "M607.1 41.3V13.3H625.1V59.4H607.1L559.6 31.9V59.4H541.6V13.3H559.6Z", "M675 60.8Q665.6 60.8 657.8 59.7Q650 58.6 644.3 55.9Q638.6 53.2 635.4 48.5Q632.3 43.8 632.3 36.7Q632.3 29.6 635.5 24.8Q638.6 20 644.6 17.2Q650.5 14.3 658.8 13.1Q667 11.9 677.2 11.9Q690.5 11.9 699.5 14.3Q708.6 16.8 713.3 21.3Q718.1 25.8 718.4 32H699.7Q698.8 30.4 696.5 28.9Q694.2 27.4 689.6 26.5Q685 25.6 677.2 25.6Q667.9 25.6 662.2 26.7Q656.4 27.8 653.8 30.2Q651.1 32.7 651.1 36.7Q651.1 40.2 653.8 42.6Q656.6 44.9 662.6 46Q668.7 47.2 678.6 47.2Q685.6 47.2 690.7 46.5Q695.9 45.9 700.1 44.6Q702.3 44 704.4 43.1H681V35.6H719.4V59.4H705.3Q705.3 57.2 705.9 54.5Q706.5 51.8 707.4 48.7Q707.6 48 707.8 47.3Q703.7 53 697 56.4Q688.2 60.8 675 60.8Z"].map(d=>new Path2D(d));
  const lengths=[278,130,364,438,332,231,278,332,455];
  const displayWidth=1024,displayHeight=624;
  const crtW=5.016,crtH=3.057,closeSpan=4.54;
  const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  // Position the yellow strip, including the margins of the original
  // -14 4 748 66 SVG viewBox. Keep all nine strokes in signature order.
  function logo(c,x,y,w,reveal=1){
    c.save();c.translate(x,y);c.scale(w/748,w/748);c.translate(14,-4);
    const opening=window.AYOpening;
    rect(c,-14,4,748*(opening?opening.band(reveal):1),66,yellowInk);
    c.fillStyle=c.strokeStyle=black;c.lineWidth=1;c.lineJoin='round';
    for(let i=0;i<wordmark.length;i++){
      const {stroke,fill}=opening?.ink(reveal,i)||{stroke:1,fill:1};
      if(stroke<=0)continue;
      c.setLineDash([stroke*lengths[i],998]);
      c.stroke(wordmark[i]);
      c.globalAlpha=fill;c.fill(wordmark[i]);c.globalAlpha=1;
    }
    c.restore();
  }
  const displayMap=texture(displayWidth,displayHeight,()=>{});
  const ctx=displayMap.image.getContext('2d');
  function clear(){
    ctx.save();ctx.beginPath();ctx.roundRect(0,0,displayWidth,displayHeight,41);ctx.clip();
    rect(ctx,0,0,displayWidth,displayHeight,'#efede7');
  }
  function gloss(){
    const c=ctx;
    for(let i=0;i<displayHeight;i+=4)rect(c,0,i,displayWidth,.78,'rgba(10,12,17,.049)');
    const ref=c.createLinearGradient(0,0,290,535);
    ref.addColorStop(0,'rgba(253,254,255,.24)');ref.addColorStop(.467,'rgba(255,255,255,0)');ref.addColorStop(1,'rgba(115,130,170,.025)');
    rect(c,0,0,displayWidth,displayHeight,ref);
    const shade=c.createRadialGradient(516,310,260,516,310,617);
    shade.addColorStop(.59,'rgba(0,0,0,0)');shade.addColorStop(.97,'rgba(13,23,32,.094)');shade.addColorStop(1,'rgba(0,0,0,.284)');
    rect(c,0,0,displayWidth,displayHeight,shade);c.restore();displayMap.needsUpdate=true;
  }
  // Match flow.js at the monitor's native aspect ratio. The same cap
  // height sets both lines, the baseline distance and the nameplate.
  const cuts=window.AYTypeCuts;
  const margin=displayWidth*.0324,cap=(displayWidth-2*margin)/cuts.rows[1].w;
  const firstY=displayHeight*.502-cap*1.112,strip=cap*5.22;
  // Rasterise each raised die once at 2x. Only the individual poses and
  // the signature need to be redrawn as the tape moves. Canvas works in
  // both the inspector and the offscreen worker without a second GL context.
  const enamels=[
    ['#4069fb','#3459f1','#1936b6','#203fbf'],
    ['#ff603d','#ff482a','#c22a14','#dc371e']
  ];
  function block({c:key,w},line){
    const tile=Kit.makeCanvas(),scale=cap*2;
    tile.width=Math.ceil((w+.1)*scale);tile.height=Math.ceil(1.18*scale);
    const g=tile.getContext('2d'),path=new Path2D(cuts.letters[key]);
    g.translate(tile.width/2,.54*scale);g.scale(scale*.0001,scale*.0001);
    g.lineJoin='round';
    // The 18:94 return follows the orthographic extrusion in press.js.
    for(let n=10;n>0;n--){
      g.save();g.translate(n*18,n*94);
      g.fillStyle=line?(n===8?'#c73317':'#951e10'):(n===8?'#2145bd':'#10257f');
      g.fill(path,'evenodd');g.restore();
    }
    const enamel=g.createLinearGradient(0,-5000,350,5000);
    enamels[line].forEach((color,i)=>enamel.addColorStop([0,.27,.8,1][i],color));
    g.fillStyle=enamel;g.fill(path,'evenodd');
    // Opposite offsets inside the cut leave a highlight on the top lip
    // and a darker rolled edge, including the counters of the P, R and D.
    g.clip(path,'evenodd');
    g.lineWidth=154;
    g.translate(-38,-66);g.strokeStyle='rgba(18,13,51,.32)';g.stroke(path);
    g.translate(76,132);g.strokeStyle='rgba(255,252,238,.38)';g.stroke(path);
    return tile;
  }
  const dies=cuts.rows.map(({type},i)=>type.map(glyph=>block(glyph,i)));
  // At the start of the pullback the 1.55:1 renderer covers the viewport.
  // Map that visible rectangle (not the entire CRT) to the supplied image.
  // Continue its outer pixels into the newly exposed edge of the glass.
  function picture(c,feed,p){
    const {width:w,height:h}=feed;
    const span=closeSpan*min(1,w/h/1.55);
    const dx=span*displayWidth/crtW,dy=span*h/w*displayHeight/crtH;
    const x=(displayWidth-dx)/2,y=(displayHeight-dy)/2;
    // A single sweep exposes the title without superimposing both images.
    const sweep=ease(max(0,(p-.42)/.4))*(displayHeight+48)-24;
    c.save();
    c.beginPath();c.rect(0,sweep,displayWidth,displayHeight+24);c.clip();
    c.imageSmoothingEnabled=false;
    for(const [sx,sw,tx,tw] of [[0,1,0,x+1],[w-1,1,x+dx-1,x+1],[0,w,x,dx]]){
      c.drawImage(feed,sx,0,sw,1,tx,0,tw,y+1);
      c.drawImage(feed,sx,h-1,sw,1,tx,y+dy-1,tw,y+1);
      if(sw!==w)c.drawImage(feed,sx,0,sw,h,tx,y,tw,dy);
    }
    c.imageSmoothingEnabled=true;
    c.drawImage(feed,x,y,dx,dy);
    c.restore();
    if(p>.42){
      const glow=c.createLinearGradient(0,sweep-24,0,sweep+8);
      glow.addColorStop(0,'rgba(248,250,255,0)');
      glow.addColorStop(.75,'rgba(248,250,255,.82)');
      glow.addColorStop(1,'rgba(248,250,255,0)');
      rect(c,0,sweep-24,displayWidth,32,glow);
    }
  }
  function masthead(reveal,signature=false,feed=null,p=1){
    clear();const c=ctx;
    if(signature){
      rect(c,0,0,displayWidth,displayHeight,'#0a1942');
      logo(c,42,(displayHeight-940*66/748)/2,940,reveal);gloss();return;
    }
    logo(c,margin,firstY-cap*.143-strip*66/748,strip,reveal);
    cuts.rows.forEach(({type},i)=>type.forEach(({x},j)=>{
      const p=window.AYOpening?.arrival(reveal,i,j)??1;
      if(!p)return;
      const tile=dies[i][j],lift=1-p,s=(1-lift*.35)*.5;
      const alpha=min(1,p*3.8);
      c.save();
      c.translate(margin+x*cap,firstY+cap*(i*1.216+.5+lift*.55-.062*sin(PI*p)));
      c.scale(s,s*cos(lift*1.02));c.globalAlpha=alpha*alpha*(3-2*alpha);
      c.drawImage(tile,-tile.width/2,-1.08*cap);c.restore();
    }));
    if(feed)picture(c,feed,p);
    c.globalAlpha=ease(min(p*5,1));
    gloss();
  }
  const frame=print(screen,displayMap,0,0,.388,crtW,crtH);
  frame.material.alphaTest=.46;frame.material.depthWrite=true;frame.material.transparent=false;
  // Front glass has a 0.11-unit crown.
  const curved=new T.PlaneGeometry(crtW,crtH,22,16);
  for(let i=0;i<curved.attributes.position.count;i++){
    const pos=curved.attributes.position;
    pos.setZ(i,.107*(1-(pos.getX(i)/2.514)**2)*(1-(pos.getY(i)/1.55)**2));
  }
  curved.computeVertexNormals();frame.geometry.dispose();frame.geometry=curved;
  // The rounded CRT glass returns a narrow moving reflection at grazing angles.
  const glaze=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec3 eyes,axis; varying vec2 point; void main(){vec4 p=modelViewMatrix*vec4(position,1.);eyes=-p.xyz;axis=normalMatrix*normal;point=uv;gl_Position=projectionMatrix*p;}',
    fragmentShader:`varying vec3 eyes,axis;varying vec2 point;
    void main(){
      vec2 q=abs(point-.5)-vec2(.46,.436);
      if(length(max(q,0.))>.048)discard;
      vec3 sight=normalize(eyes),n=normalize(axis);
      vec3 reflected=reflect(-sight,n);
      float edge=pow(1.-max(dot(sight,n),0.),3.);
      float stripe=1.-smoothstep(.01,.079,abs(reflected.x+.22*reflected.y-.48));
      float overhead=smoothstep(.282,.466,reflected.y);
      gl_FragColor=vec4(.985,.989,1.,.52*edge+stripe*.097+overhead*.067);
    }`
  });
  mesh(screen,glaze,curved,0,0,.402);
  for(let i=0;i<20;i++)vx(head,charcoal,-4.12+i*.130,.203,.035,.065,.241,.044,.019);
  for(const [i,m] of [rubber,blue,red].entries()){
    disc(head,ink,-.895+i*.393,.187,.038,.129,.078,27);
    disc(head,m,-.895+i*.393,.187,.116,.111,.107,25);
    vx(head,white,-.895+i*.393,.251,.178,.015,.061,.015,.003);
  }
  disc(head,rubber,.477,.189,.044,.104,.046);disc(head,gold,.477,.189,.089,.067,.05);
  // Hinged side cheeks, two concentric bearing seats and an embossed trim.
  for(const s of [-1,1]){
    const x=s*4.631;
    vx(head,metal,x,1.128,-1.179,.083,.211,1.357,.044);
    vx(head,rubber,x+s*.04,1.124,-1.189,.023,.123,.991,.01);
    for(const z of [-1.749,-.962]){
      for(const y of [.354,3.882])screw(head,rim,ink,x,y,z,.073,s===1?'x':'-x',s*y);
    }
    for(const y of [.354,1.114])screw(head,metal,rubber,s*3.433,y,-2.206,.063,'-z',-y);
    for(const y of [.528,3.621]){
      screw(head,metal,ink,s*4.145,y,-2.119,.076,'-z',s*y);
    }
    for(let i=0;i<7;i++)vx(head,metal,s*(.348+i*.072),4.323,-.388,.031,.039,.161,.013);
  }
  // Recessed three-pin sockets and the two banks of labelled rear jacks.
  for(const x of [-.955,-.216,.523]){
    disc(head,metal,x,.761,-2.246,.286,.095,34);
    disc(head,rubber,x,.761,-2.294,.244,.081,30);
    ring(head,rim,x,.761,-2.339,.192,.021,28,6);
    for(let i=0;i<3;i++)disc(head,copper,x+.107*cos(tau*i/3),.761+.107*sin(tau*i/3),-2.345,.028,.042,12);
    for(const y of [-1,1])screw(head,metal,ink,x+.218,.761+y*.224,-2.216,.043,'-z');
  }
  const rear=texture(900,186,c=>{
    c.textAlign='center';c.fillStyle=paper;c.font='560 29px "Inter Tight",Arial';
    for(const [label,x] of [['PLAYBACK',148],['INPUT',377],['OUT',584],['MONITOR',736],['IN',884]])c.fillText(label,x,30);
    c.lineWidth=2;c.strokeStyle='#c9c6b9';
    for(const x of [28,253]){
      c.beginPath();c.roundRect(x,42,218,125,8);c.stroke();
    }
  });
  const ports=print(head,rear,1.111,.719,-2.209,4.417,.862);ports.rotation.y=PI;
  for(let i=0;i<3;i++){
    const x=-.895+i*.393;
    ring(head,metal,x,.187,.071,.137,.018,25,6);
    collar(head,metal,x,.187,.118,.112,.047,'z',16,.008,.009);
  }
  for(let j=0;j<2;j++)for(const s of [-1,1]){
    const y=j?1.478:-1.478;
    vx(screen,blued,s*2.582,y,.369,.101,.201,.037,.017);
    screw(screen,rim,rubber,s*2.582,y,.394,.04);
  }
  merge(screen);
  merge(head);
  // Use the same raw 48px sprite as the gallery. No upscaling filter is
  // applied before the frame is printed onto the monitor's curved glass.
  function cowboy(index){
    const sprite=window.AYTraveller?.make('r'+index);
    if(!sprite){masthead(1);return}
    clear();
    const c=ctx;
    rect(c,0,0,1024,624,'#ffcc34');
    for(let i=0;i<16;i++){
      const x=i*78-index*12,h=i%4?20:42;
      rect(c,x,575-h,4,h,'#98642a');
    }
    rect(c,0,576,1024,48,'#121c43');
    c.imageSmoothingEnabled=false;
    c.drawImage(sprite,296,152,432,432);
    gloss();
  }

  // Physical edit bed: two lanes, an engraved ruler, a movable playhead and a jog wheel.
  const desk=group(stage,0,.951,1.542);
  desk.rotation.x=-PI/2+.187;
  vx(desk,plastic,0,0,-.158,9.323,2.524,.573,.159);
  vx(desk,charcoal,0,0,.098,9.18,2.452,.227,.107);
  vx(desk,rubber,0,0,.194,8.95,2.268,.09,.042);
  for(const sign of [-1,1])for(const y of [-.969,.969])fastener(desk,sign*4.267,y,.241);
  const buttonGroup=group(desk,-3.391,-.055,.231);
  const transportKeys=[[-.43,.428,metal],[.43,.428,yellow],[-.43,-.428,red],[.43,-.428,ivory]].map(([x,y,m],i)=>{
    const root=group(buttonGroup,x,y);
    vx(root,ink,0,0,.055,.821,.803,.172,.078);
    vx(root,m,0,0,.192,.747,.735,.261,.102);
    const printMap=texture(120,120,c=>{
      c.fillStyle=i===2?paper:black;
      if(i===0||i===1){
        for(let j=0;j<(i?1:2);j++){
          c.beginPath();
          if(i){c.moveTo(38,27);c.lineTo(92,60);c.lineTo(38,93)}
          else {c.moveTo(58+j*29,31);c.lineTo(25+j*29,60);c.lineTo(58+j*29,89)}
          c.closePath();c.fill();
        }
      }else if(i===2){c.beginPath();c.arc(60,60,24,0,tau);c.fill()}
      else c.fillRect(36,36,48,48);
    });
    print(root,printMap,0,0,.327,.561,.561);
    return root;
  });
  const panel=group(desk,-.071,0,.23);
  vx(panel,metal,0,0,.034,4.705,1.89,.14,.062);
  vx(panel,ink,0,-.05,.119,4.515,1.32,.09,.04);
  for(let i=0;i<49;i++)box(panel,ink,-2.16+i*.09,.748,.111,.022,i%4===0?.203:.096,.014);
  for(const s of [1,-1]){
    const parts=s===1?[.37,.22,.109,.279]:[.155,.22,.359,.245];
    let cursor=-2.14;
    for(let i=0;i<parts.length;i++){
      const w=parts[i]*4.21;
      vx(panel,s===1?(i===2?blueLED:blue):(i===1?ivory:red),cursor+w*.5,s*.264-.05,.172,w,.456,.077,.029);
      cursor+=w+.052;
    }
  }
  vx(panel,ink,0,-.806,.101,4.42,.08,.029,.014);
  const carriage=group(desk,-.071,0,.452);
  vx(carriage,yellow,0,-.087,.038,.068,1.481,.083,.013);
  vx(carriage,yellow,0,.671,.038,.27,.289,.186,.046);
  vx(carriage,rubber,0,.684,.139,.052,.13,.015,.006);
  vx(carriage,metal,0,-.793,.043,.453,.183,.143,.04);
  vx(carriage,ink,0,-.795,.122,.043,.103,.021,.006);
  // A pair of screen-printed track masks sits in shallow grooves in the bed.
  const waveforms=texture(1152,264,(c,w,h)=>{
    c.fillStyle='#f1eee5b3';c.strokeStyle='#131415a6';c.lineWidth=2;
    for(let j=0;j<2;j++){
      const v=j===0?67:201;
      c.beginPath();c.moveTo(0,v);c.lineTo(w,v);c.stroke();
      for(let i=0;i<186;i++){
        const t=i*.097+j*.49;
        const a=abs(36*sin(t*2.813)*cos(t*.75)+13*sin(t*12.1))+4;
        c.fillRect(i*6.19,v-a,3.62,2*a);
      }
      for(let i=0;i<81;i++)for(const s of [-1,1])c.fillRect(i*14.24+2,v+52*s,6,3);
    }
  });
  print(panel,waveforms,0,-.05,.215,4.278,1.041);
  for(const y of [-.797,.713]){
    axial(panel,ink,0,y,.127,.032,4.493,'x',12);
    axial(panel,nickel,0,y,.148,.016,4.459,'x',12);
  }
  for(const s of [-1,1]){
    screw(panel,metal,ink,s*2.258,.739,.109,.052);
    screw(panel,metal,ink,s*2.258,-.772,.109,.052);
    screw(carriage,rim,ink,s*.134,-.789,.122,.045);
    for(let j=0;j<3;j++)box(carriage,ink,s*.093,.62+.046*j,.138,.043,.009,.009);
  }
  merge(carriage);merge(panel);

  const hubX=3.392;
  disc(desk,ink,hubX,0,.234,.995,.092,68);
  ring(desk,metal,hubX,0,.303,.876,.025,72);
  for(let i=0;i<36;i++){
    const q=i*tau/36,rr=.962;
    box(desk,i===0?gold:plastic,hubX+rr*sin(q),rr*cos(q),.295,.022,i%3===0?.105:.063,.025).rotation.z=-q;
  }
  const jog=group(desk,hubX,0,.326);
  disc(jog,metal,0,0,.059,.796,.216,80);
  for(let i=0;i<68;i++){
    const q=i*tau/68;
    vx(jog,rubber,.794*sin(q),.794*cos(q),.082,.021,.018,.14,.004).rotation.z=-q;
  }
  disc(jog,rubber,0,0,.213,.771,.183,72);
  ring(jog,rim,0,0,.301,.755,.019,68);
  disc(jog,charcoal,0,0,.306,.666,.038,72);
  for(let i=0;i<3;i++)ring(jog,metal,0,0,.338,.214+i*.07,.009,72,5);
  for(let i=0;i<9;i++)ring(jog,rubber,0,0,.324,.393+.031*i,.005,76,4);
  disc(jog,ink,0,.491,.333,.13,.018,32);
  ring(jog,metal,0,.491,.347,.121,.014,29,5);
  vx(jog,gold,0,-.58,.349,.047,.201,.022,.009);
  for(let j=0;j<14;j++){
    const q=tau*j/14;
    vx(jog,metal,.708*sin(q),.708*cos(q),.314,.044,.067,.014,.006).rotation.z=-q;
  }
  for(let i=0;i<3;i++)ring(jog,i===1?copper:metal,0,0,.335,.128+i*.022,.008,36,5);
  disc(jog,blued,0,0,.341,.115,.018,24);
  screw(jog,rim,rubber,0,0,.358,.062);
  merge(jog);merge(desk);
  const views={
    home:[-.293,.4,13.728,2.245,0,.067],
    opening:[-.144,.309,13.142,2.25,0,.067],
    signature:[.196,.223,10.13,2.988,-1.37,.092],
    cowboy:[-.123,.221,8.183,3.423,-1.857,.117]
  };
  const inline={...views,cowboy:[-.139,.275,13.39,2.307,-.04,.025],signature:[.153,.312,13.251,2.307,-.04,.025]};
  // The pivot follows the real monitor, including the tilt of its housing.
  // Move in logarithmic increments of camera width for an even zoom.
  const centre=frame.getWorldPosition(new T.Vector3());
  const close=[0,-head.rotation.x,closeSpan,centre.y,centre.x,centre.z];
  const shot={home:close.slice()};
  const ease=t=>t*t*(3-2*t);
  function pullBack(p){
    close.forEach((from,i)=>{shot.home[i]=from+(views.opening[i]-from)*p});
    shot.home[2]=closeSpan*Math.pow(views.opening[2]/closeSpan,p);
    compose(shot,'home',0,true,0,0);
  }
  let animating=true,transition=-1,mode='',lastPaint='',dial=.5;
  return {scene,camera,orbitCenter,animated:()=>animating,actions:[['opening','Opening'],['signature','Signature'],['cowboy','Cowboy']],
    update({time=0,overview=0,dt=0,x=0,y=0,progress=0,action='home',near=false,still=false}={}){
      const edit=window.Studio?.state.edit;
      const detail=edit&&document.body?.classList.contains('has-story')&&!(typeof Viewer!=='undefined'&&Viewer.open);
      const pulling=detail&&Number.isFinite(edit.pull);
      const p=pulling?max(0,min(1,edit.pull)):1;
      const feed=p<.82&&edit.feed?.width&&edit.feed?.height?edit.feed:null;
      if(pulling)action='opening';
      const home=action==='home',run=action==='cowboy',signature=action==='signature';
      if(action!==mode||time<transition){mode=action;transition=time;lastPaint=''}
      const span=(window.AYOpening?.duration||1180)*.001;
      if(pulling&&edit.feed)transition=min(transition,time-span);
      const age=time-transition,live=still||run&&edit?.running===false?0:1;
      const index=edit?.pose??(still?0:Math.floor(age*9)%8);
      const show=home||still?1:min(1,age/span);
      animating=home||age<1.65||near||run&&!!live;
      const target=run?index/7:home?(near?.5+.45*x:.495+.279*sin(time*.595)):show;
      const delta=(max(0,min(1,target+.189*progress))-dial)*(still||!dt?1:1-Math.exp(-6.4*dt));
      dial+=delta;
      spool(dial,run?.62:0);
      const travel=dt*live*(run?1.653:.4)+delta*1.62;
      a.rotation.z+=travel/drumA[2];b.rotation.z+=travel/drumB[2];
      for(const wheel of wheels)wheel.rotation.z+=travel/.155;
      mark(run?index:Math.round(dial*9),run?8:10);
      jog.rotation.z=-dial*tau*1.336;
      carriage.position.x=-.071+4.087*(dial-.5);
      for(let i=0;i<2;i++){
        const h=.119+.105*Math.round(3.3+2.35*sin((time*4.73+i*1.85)*live)+1.44*sin(time*8.3+i*.67)*live);
        meters[i].scale.y=h/.421;meters[i].position.y=.537-h*.5;
      }
      const active=still?3:run?2:signature?1:0;
      for(let i=0;i<4;i++)transportKeys[i].position.z=i===active?-.066:0;
      const k=run?'C'+index:'O'+Math.round(show*60);
      if(feed){
        masthead(show,false,feed,p);
        lastPaint='';
      }else if(k!==lastPaint){
        if(run)cowboy(index);else masthead(show,signature);
        lastPaint=k;
      }
      if(pulling)pullBack(p);
      else compose(detail?inline:views,action,dt,still,x,progress,overview);
    }};
};
