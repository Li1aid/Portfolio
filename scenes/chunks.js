/* Chunks. "Take your time" from the live case-study specimen.
   One phrase travels from the phone, to the deck, to the other side of a flip. */
window.MiniProjects.chunks = function (T, Kit) {
  'use strict';
  const {scene,camera,stage,view,mesh,group,mat,flat,box,ball,cylinder,texture,print,shadow,merge} =
    Kit.studio(T,{id:'chunks',yaw:-.325,elevation:.359,target:1.88,span:13.25});
  const {PI,sin,cos}=Math;
  const graphite=mat(0x252629,.37,.52), gasket=mat(0x111214,.39,.27), rubber=mat(0x363839,.74,.07),
    titanium=mat(0x999a97,.22,.83), chamfer=mat(0xeae7dd,.19,.86), glass=mat(0x161b20,.14,.62),
    titaniumBack=mat(0x838584,.45,.54), glassblue=mat(0x263747,.14,.57),
    dockBlue=mat(0x3b3c3e,.38,.39), shell=mat(0x485666,.31,.28), lip=mat(0xb7b1a7,.26,.42),
    under=mat(0x2b323a,.37,.38), porcelain=mat(0xf5f1e9,.38,.09), paper=mat(0xeee8dd,.73,.03),
    bluePage=mat(0x8494a8,.48,.12), greyPage=mat(0xd5cfc2,.58,.08), jade=mat(0x2e7965,.37,.17),
    coral=mat(0xc04d3e,.38,.068), warm=mat(0xc89449,.41,.27), indicator=flat(0xe8ca79);
  const blue='#242626', ink='#141414', quiet='#6a6862', green='#166853';
  const font='"Inter Tight","Helvetica Neue","PingFang SC","Microsoft YaHei",sans-serif';
  const rounded=(p,m,x,y,z,w,h,d,r,b=.012,n=5)=>{
    const X=w*.5-b,Y=h*.5-b,R=r-b,s=new T.Shape();
    s.moveTo(-X+R,-Y);s.lineTo(X-R,-Y);s.absarc(X-R,-Y+R,R,-PI/2,0);
    s.lineTo(X,Y-R);s.absarc(X-R,Y-R,R,0,PI/2);
    s.lineTo(-X+R,Y);s.absarc(-X+R,Y-R,R,PI/2,PI);
    s.lineTo(-X,-Y+R);s.absarc(-X+R,-Y+R,R,PI,1.5*PI);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:d-2*b,steps:1,bevelThickness:b,bevelSize:b,
      bevelEnabled:b>0,bevelSegments:3,curveSegments:n});
    g.translate(0,0,-d/2+b);
    return mesh(p,m,g,x,y,z);
  };
  const pad=(p,m,x,y,z,w,h,d,r,b=.02)=>{const t=rounded(p,m,x,y,z,w,d,h,r,b);t.rotation.x=-PI/2;return t};
  const disc=(p,m,x,y,z,r,h,n=32)=>{const c=cylinder(p,m,x,y,z,r,r,h,n);c.rotation.x=PI/2;return c};
  function pill(c,x,y,w,h,r,color) {
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
  }
  function type(c,text,x,y,size,color=ink,weight=550,align='left'){
    c.fillStyle=color;c.font=weight+' '+size+'px '+font;c.textAlign=align;c.fillText(text,x,y);
  }
  function caption(c,d,x,y,sz,col,weight=620){type(c,d,x,y,sz,col,weight,'center')}
  function stroke(c,d,w,color){
    c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';
    for(const [x,y] of d)c.lineTo(x,y);
    c.stroke();
  }
  function speaker(c,x,y,sz,col){
    c.save();c.translate(x,y);c.scale(sz,sz);
    c.beginPath();c.moveTo(-15,-5);c.lineTo(-9,-5);c.lineTo(-2,-12);c.lineTo(-2,12);
    c.lineTo(-9,5);c.lineTo(-15,5);c.closePath();c.fillStyle=col;c.fill();
    for(let j=0;j<2;j++){c.lineWidth=2.6;c.lineCap='round';c.strokeStyle=col;c.beginPath();c.arc(-1,0,8+6*j,-.86,.86);c.stroke()}
    c.restore();
  }
  const demo=window.Studio?.state.cards;
  const original={en:'take your time',zh:'慢慢来',ex:'Take your time, I’ll wait.'};
  const captured=()=>{
    if(!demo)return original;
    const [en,zh,ex]=demo.sample[2][0];
    return {en,zh,ex};
  };
  const selected=state=>state===0?captured():((state>=3&&demo?.grade?demo?.last:demo?.current)||captured());
  function fit(c,text,x,y,size,width,color=ink,weight=580,align='left'){
    c.font=weight+' '+size+'px '+font;
    const adjusted=Math.min(size,Math.floor(size*width/Math.max(1,c.measureText(text).width)));
    type(c,text,x,y,adjusted,color,weight,align);
  }
  function twoLines(text,separator){
    const cuts=Array.from(text.matchAll(separator),m=>m.index+1).filter(i=>i<text.length-2);
    const pos=cuts.sort((i,j)=>Math.abs(i-text.length/2)-Math.abs(j-text.length/2))[0]||Math.ceil(text.length/2);
    return [text.slice(0,pos).trim(),text.slice(pos).trim()];
  }
  // Feed the current example to the physical card and phone. Repaint their
  // surfaces only when the displayed phrase changes.
  function phoneArtwork(state,phrase) {
    return texture(680,1440,c=>{
      c.scale(2,2);c.beginPath();c.roundRect(0,0,340,720,43);c.clip();
      const wash=c.createLinearGradient(0,0,210,680);
      wash.addColorStop(0,'#f7f5f0');wash.addColorStop(1,'#efede7');c.fillStyle=wash;
      c.fillRect(0,0,340,720);
      type(c,'9:41',26,36,14,ink,700);
      for(let i=0;i<4;i++)pill(c,255+i*4,34-3*(i+1),3,3*(i+1),1,ink);
      for(const r of [3,6,9]){
        c.strokeStyle=ink;c.lineWidth=1.8;c.beginPath();c.arc(284,34,r,-2.30,-.84);c.stroke();
      }
      pill(c,298,24,18,10,3,ink);pill(c,316,27,2,4,1,ink);
      type(c,'Chunks',20,106,34,'#141414',730);
      if(state===0){
        pill(c,20,128,300,79,14,'#fff');
        const [zh,example,phrases]=demo?.sample??['别着急，慢慢来，我们时间很充裕。','No rush, take your time. We’ve got plenty of time.',[['no rush','不着急'],['take your time','慢慢来'],['plenty of','很充裕']]];
        const main=demo?0:1;
        twoLines(zh,/[，。]/g).forEach((line,i)=>fit(c,line,36,160+27*i,17,268,ink,510));
        pill(c,20,219,300,48,14,'#141414');
        caption(c,'Translate',170,250,18,'white');
        pill(c,20,280,300,92,14,'#fff');
        twoLines(example,/ /g).forEach((line,i)=>{
          fit(c,line,36,317+28*i,20,268,ink,650);
          const en=phrases[main][0].replace(' doing','');
          const from=line.toLowerCase().indexOf(en.toLowerCase());
          if(from!==-1)pill(c,36+c.measureText(line.slice(0,from)).width,322+28*i,c.measureText(line.slice(from,from+en.length)).width,2,1,'#d19f0e');
        });
        type(c,'Saved phrases',24,411,15,quiet,600);
        pill(c,20,423,300,11+65*phrases.length,14,'white');
        for(const [i,[en,zh]] of phrases.entries()){
          const a=458+65*i;
          if(i===main)pill(c,24,a-32,292,62,9,'#ebe7db');
          fit(c,en,36,a,19,223,i===main?blue:ink,665);type(c,zh,36,a+21,14,quiet,510);
          speaker(c,287,a+1,.68,blue);
        }
      } else {
        const graded=state>=3,missed=state===5,glow=missed?'#ad3525':'#1f8a70';
        type(c,graded?'Reviewed':'Review',316,104,17,graded?(missed?'#c52e2d':green):blue,650,'right');
        for(let i=0;i<10;i++)pill(c,21+30*i,132,27,5,2.5,i<=(graded?2:1)?graded?glow:blue:'#cfccc4');
        for(let i=2;i>=0;i--)pill(c,18+8*i,170+10*i,304-16*i,330,20,['#fff','#cfccc4','#e1dfd6'][i]);
        if(graded){
          pill(c,134,223,72,72,36,glow);
          if(missed){
            stroke(c,[[155,245],[185,274]],7,'white');
            stroke(c,[[155,274],[185,245]],7,'white');
          }else stroke(c,[[151,260],[164,272],[189,244]],7,'white');
          caption(c,results[state-3],170,348,35,ink,700);
          fit(c,phrase.en,170,389,20,261,quiet,520,'center');
        } else {
          speaker(c,170,251,1.26,blue);
          fit(c,state===1?phrase.zh:phrase.en,170,340,state===1?38:32,266,ink,680,'center');
          if(state===1)caption(c,'Say it in English',170,387,18,quiet,520);
          else {fit(c,phrase.ex,170,384,19,273,quiet,500,'center');fit(c,phrase.zh,170,430,17,270,quiet,500,'center')}
        }
        pill(c,20,551,140,52,14,'#ede8e1');pill(c,180,551,140,52,14,'#edeae2');
        caption(c,'←  Forgot',90,583,18,'#af302c',650);caption(c,state===1||state===4?'Easy  →':'Good  →',250,583,18,green,650);
      }
      pill(c,0,646,340,80,0,'white');
      for(const [i,s] of ['Translate','Review','Deck'].entries()){
        const color=i===(state?1:0)?blue:'#6a6862',X=56+114*i;
        if(i===0){
          stroke(c,[[X-9,666],[X+10,666],[X+6,662]],2.4,color);
          stroke(c,[[X+9,674],[X-10,674],[X-6,678]],2.4,color);
        } else if(i===1){
          pill(c,X-10,662,20,16,4,color);stroke(c,[[X-5,670],[X-1,674],[X+5,666]],2.1,'white');
        } else for(let k=0;k<3;k++)pill(c,X-9,662+k*6,18,3,1.5,color);
        caption(c,s,X,696,11,color);
      }
      pill(c,113,709,114,4.8,2.4,ink);
      const sheen=c.createLinearGradient(0,0,340,190);
      sheen.addColorStop(0,'rgba(185,220,255,.15)');sheen.addColorStop(.8,'rgba(255,255,255,0)');
      c.fillStyle=sheen;c.fillRect(0,0,340,720);
    });
  }
  // Create the large Retina artwork on demand. Only the visible map lives on the LCD.
  const results=['Good','Easy','Forgot'];
  const screens=[];
  const rendered=[];
  function screen(n,phrase=selected(n)){
    const key=phrase.en;
    if(rendered[n]!==key){
      screens[n]?.dispose();
      screens[n]=phoneArtwork(n,phrase);rendered[n]=key;
    }
    return screens[n];
  }
  const stand=group(stage,-2.54,0,-.28);
  stand.rotation.y=.012;
  shadow(stand,.3,.006,-.18,5.32,4.8,.46);shadow(stand,0,.009,.03,4.96,3.94,.87);
  for(const dx of [-1,1])shadow(stand,dx*1.2,.012,.0,2.7,3.97,.43);
  shadow(stand,0,.569,.553,3.49,.714,.69);shadow(stand,.1,.524,-.3,3.31,2,.34);
  pad(stand,rubber,0,.071,0,3.42,.14,2.63,.55,.05);
  pad(stand,titanium,0,.201,0,3.63,.22,2.8,.65,.063);
  pad(stand,dockBlue,0,.392,0,3.63,.254,2.8,.65,.054);
  pad(stand,rubber,0,.512,.49,3.07,.098,.84,.33,.04);
  const spine=group(stand,0,1.46,-.093);spine.rotation.x=-.238;
  box(spine,titanium,0,0,0,1.32,2.4,.268,.12,4);box(spine,graphite,0,0,-.132,1.11,2,.015,.006);
  disc(spine,porcelain,0,.94,.154,.86,.255,64);
  disc(spine,graphite,0,.94,-.046,.73,.138,56);
  disc(spine,titanium,0,.94,-.14,.365,.101,56);
  for(let i=0;i<3;i++)disc(stand,i===1?indicator:titanium,-.18+.18*i,.367,1.4,.037,.014,18);
  merge(spine);
  const phone=group(stand,0,3.04,-.117);phone.rotation.x=-.245;phone.scale.setScalar(.957);
  rounded(phone,titanium,0,0,0,2.64,5.4,.302,.414,.056,10);
  rounded(phone,chamfer,0,0,.111,2.61,5.37,.093,.404,.031,9);
  rounded(phone,titaniumBack,0,0,-.141,2.57,5.326,.057,.392,.023,8);
  rounded(phone,gasket,0,0,.167,2.583,5.347,.067,.395,.023,10);
  const lcd=print(phone,screen(0),0,0,.204,2.442,5.174);
  rounded(phone,gasket,0,2.38,.213,.719,.201,.019,.1,.006,6);
  disc(phone,glassblue,.239,2.382,.228,.06,.013);disc(phone,glass,.239,2.382,.239,.04,.009);
  disc(phone,lip,.225,2.401,.248,.011,.005,12);
  rounded(phone,titanium,0,2.639,.198,.572,.022,.018,.01,.004,3);
  for(const side of [-1,1]){
    for(const h of [1.797,-1.755]){
      box(phone,rubber,1.317*side,h,0,.011,.039,.19,.004);
    }
    for(const h of (side===1?[.444]:[1.452,.931,.365])){
      box(phone,graphite,1.329*side,h,0,.029,h===1.452?.238:side===1?.771:.443,.131,.012);
      box(phone,chamfer,1.345*side,h,0,.016,h===1.452?.211:side===1?.74:.412,.108,.007);
    }
  }
  box(phone,gasket,0,-2.702,.01,.433,.025,.113,.012);
  for(let side of [-1,1])for(let i=0;i<5;i++)cylinder(phone,gasket,side*(.427+i*.099),-2.706,0,.026,.026,.023,14);
  rounded(phone,titanium, .512,1.87,-.237,1.43,1.423,.168,.326,.062,7);
  for(const [a,b] of [[.838,2.17],[.838,1.568],[.256,1.878]]){
    disc(phone,chamfer,a,b,-.344,.293,.152,48);disc(phone,gasket,a,b,-.424,.264,.027,48);
    disc(phone,glassblue,a,b,-.444,.178,.024,42);disc(phone,glass,a,b,-.454,.123,.014,40);
    disc(phone,titanium,a-.051,b+.065,-.463,.032,.006,18);
  }
  disc(phone,porcelain,.257,2.327,-.325,.118,.018);disc(phone,rubber,.251,1.43,-.325,.124,.018);
  merge(phone);merge(stand);
  // A powder-coated steel file, with a curved lip and ten distinct index cards.
  const kraft=Kit.surface(mat(0xbbae95,.63,.03),'paper');
  Kit.surface(paper,'paper');Kit.surface(porcelain,'porcelain');
  Kit.surface(greyPage,'paper');Kit.surface(shell,'matte');
  const fastener=mat(0xc3ac83,.29,.61);
  const file=group(stage,2.186,0,-.469);file.rotation.y=-.128;
  shadow(file,0,.006,-.14,6.45,4.65,.35);
  shadow(file,.01,.009,.04,6.08,4.35,.86);
  for(const dx of [-1,1])shadow(file,dx*1.59,.013,.0,2.83,3.48,.64);
  pad(file,under,0,.148,0,4.42,.27,2.45,.36,.062);
  pad(file,shell,0,.292,0,4.63,.324,2.67,.411,.113);
  pad(file,under,0,.441,-.016,4.38,.047,2.375,.343,.021);
  rounded(file,shell,0,1,-1.203,4.56,1.589,.242,.253,.079);
  for(const dir of [-1,1]){
    const side=group(file,dir*2.179,1.042,0);side.rotation.y=PI/2;
    rounded(side,shell,0,0,0,2.573,1.669,.27,.326,.08);
    disc(side,under,0,.21,.137*dir,.196,.04);
    disc(side,chamfer,0,.21,.154*dir,.13,.05);
    disc(side,graphite,0,.21,.184*dir,.066,.017,12);merge(side);
  }
  for(let i=0;i<10;i++){
    const z=-.885+.193*i,y=1.51-.043*i;
    const book=group(file,0,y,z);
    book.rotation.x=-.163+.016*i;
    const m=i===0||i===4||i===7?[kraft,bluePage,warm][i===7?2:i===4?1:0]:i%2?porcelain:greyPage;
    rounded(book,m,0,0,0,3.884,1.648,.11,.169,.018,4);
    if(i===0||i===4||i===7){
      const k=i===0?0:i===7?2:1,shift=(k-1)*1.18;
      rounded(book,m,shift,.869,0,.964,.317,.099,.121,.018,6);
      const glyph=texture(256,56,c=>caption(c,['A – G','H – P','Q – Z'][k],128,45,44,'#28251f',670));
      print(book,glyph,shift,.912,.052,.725,.16);
    }
    if(i===9){
      const ruled=texture(768,170,c=>{
        c.fillStyle='#b0aeaa';
        for(let j=0;j<5;j++)c.fillRect(0,18+j*35,766,1.8);
        c.fillStyle='#bc6b5c';c.fillRect(156,0,2,170);
      });
      print(book,ruled,0,.38,.057,3.702,.807);
    }
  }
  // Scoop in the front panel, like a classic desktop card file.
  const outline=new T.Shape();
  outline.moveTo(-2.239,.472);outline.lineTo(-2.239,1.588);outline.quadraticCurveTo(-2.239,1.764,-2.04,1.764);
  outline.lineTo(-1.319,1.764);outline.bezierCurveTo(-.993,1.764,-1.096,1.312,-.763,1.312);
  outline.lineTo(.763,1.312);outline.bezierCurveTo(1.096,1.312,.993,1.764,1.319,1.764);
  outline.lineTo(2.04,1.764);outline.quadraticCurveTo(2.239,1.764,2.239,1.588);
  outline.lineTo(2.239,.472);outline.quadraticCurveTo(2.239,.352,2.103,.352);
  outline.lineTo(-2.103,.352);outline.quadraticCurveTo(-2.239,.352,-2.239,.472);outline.closePath();
  mesh(file,shell,new T.ExtrudeGeometry(outline,{depth:.15,bevelEnabled:true,bevelSize:.048,bevelThickness:.048,curveSegments:7,bevelSegments:3}),0,0,1.129);
  rounded(file,under,0,.865,1.334,1.938,.492,.053,.138,.022);
  rounded(file,titanium,0,.865,1.378,1.857,.422,.084,.104,.029);
  rounded(file,porcelain,0,.865,1.423,1.687,.304,.025,.049,.01);
  print(file,texture(575,100,c=>caption(c,'Chunks',287,75,76,ink,720)),0,.865,1.44,1.635,.283);
  for(const dir of [-1,1]){
    disc(file,fastener,dir*1.158,.865,1.34,.055,.038);
    box(file,graphite,dir*1.158,.865,1.361,.066,.012,.006).rotation.z=.71;
    rounded(file,under,dir*1.77,.843,1.332,.041,.51,.012,.021,.004);
    rounded(file,under,dir*1.94,.843,1.332,.041,.51,.012,.021,.004);
  }
  merge(file);

  // The reminder side shows Chinese first. A turn reveals the corresponding English.
  const card=group(stage);
  rounded(card,lip,0,0,0,4.183,2.385,.134,.251,.045,7);
  for(const side of [-1,1])rounded(card,paper,0,0,side*.051,4.14,2.34,.071,.239,.028,7);
  const cardFace=(front,phrase)=>texture(1024,568,c=>{
    const right=front?ink:green;
    c.fillStyle='#c3bbae';c.fillRect(38,404,957,2.5);
    if(front){c.fillStyle='#f2c12e';c.fillRect(41,360,Math.min(848,phrase.zh.length*66),14)}
    pill(c,21,19,126,13,6.5,right);
    speaker(c,940,68,1.91,right);
    if(front){
      fit(c,phrase.en,34,250,126,956,ink,666);
      fit(c,phrase.zh,44,364,63,936,blue,585);
      fit(c,phrase.ex,44,502,49,938,quiet,490);
    } else {
      fit(c,phrase.zh,512,315,149,916,ink,625,'center');
      caption(c,'Say it in English',512,458,49,quiet,510);
    }
  });
  let phraseOnCard=captured();
  const front=print(card,cardFace(true,phraseOnCard),0,0,.089,3.903,2.117);
  const back=print(card,cardFace(false,phraseOnCard),0,0,-.089,3.903,2.117);back.rotation.y=PI;
  function writeCard(phrase){
    if(phrase.en===phraseOnCard.en)return;
    phraseOnCard=phrase;
    for(const plane of [front,back]){
      plane.material.map.dispose();plane.material.map=cardFace(plane===front,phrase);
    }
  }
  merge(card);
  // A jointed flip-card stand. A pivot at the middle of the lower edge
  // stays on the axis of the two-sided card through its entire half-turn.
  const standRoot=new T.Vector3(2.027,2.666,-1.66);
  const standEnd=new T.Vector3(),upAxis=new T.Vector3(0,1,0),pinDir=new T.Vector3();
  const carrier=group(), socket=cylinder(carrier,graphite,0,0,0,.105,.125,1,24);
  const slide=cylinder(carrier,chamfer,0,0,0,.068,.068,1,24);
  const hub=ball(carrier,fastener,0,0,0,.132,.132,.132,22);
  const stem=ball(carrier,titanium,0,0,0,.191,.191,.16,26);
  stem.position.copy(standRoot);
  cylinder(carrier,titanium,standRoot.x,2.18,standRoot.z,.098,.123,.98,26);
  cylinder(carrier,graphite,standRoot.x,1.82,standRoot.z,.172,.186,.14,26);
  function support(){
    standEnd.set(0,-1.192,0).applyQuaternion(card.quaternion).add(card.position);
    hub.position.copy(standEnd);
    pinDir.subVectors(standEnd,standRoot);
    const length=pinDir.length();pinDir.normalize();
    for(const part of [slide,socket])part.quaternion.setFromUnitVectors(upAxis,pinDir);
    socket.scale.y=.62*length;socket.position.copy(standRoot).lerp(standEnd,.31);
    slide.scale.y=.394*length;slide.position.copy(standRoot).lerp(standEnd,.799);
  }

  // The three keys translate the app's swipe and reveal gestures into mechanical motion.
  const keyboard=group(stage,.155,0,2.047);
  keyboard.rotation.y=-.053;
  shadow(keyboard,.06,.008,.047,6.278,2.746,.835);
  for(const dx of [-1,1])shadow(keyboard,dx*1.686,.012,.04,2.19,2.18,.66);
  pad(keyboard,graphite,0,.106,0,4.544,.203,1.421,.27,.054);
  pad(keyboard,titanium,0,.207,0,4.58,.17,1.421,.28,.054);
  pad(keyboard,dockBlue,0,.286,0,4.48,.084,1.342,.29,.035);
  const keys=[-1,0,1].map((n,i)=>{
    const xpos=n*1.446;
    pad(keyboard,gasket,xpos,.328,0,1.402,.073,1.16,.193,.026);
    const key=group(keyboard,xpos,.374,0);
    pad(key,graphite,0,.044,0,1.239,.23,1.011,.177,.06);
    pad(key,[coral,porcelain,jade][i],0,.157,0,1.238,.206,1.002,.193,.064);
    pad(key,porcelain,0,.329,0,1.239,.201,1.005,.184,.079);
    const top=texture(256,196,c=>{
      if(n){
        stroke(c,[[128-n*59,98],[128+n*59,98]],17,n<0?'#ad3323':'#12634e');
        stroke(c,[[128+n*12,52],[128+n*59,98],[128+n*12,144]],17,n<0?'#ad3323':'#12634e');
      } else {
        c.strokeStyle=ink;c.lineWidth=12;c.lineCap='round';
        c.beginPath();c.arc(125,100,53,-.98*PI,.58*PI);c.stroke();
        stroke(c,[[46,70],[72,103],[102,70]],12,ink);
      }
    });
    print(key,top,0,.43,0,1.054,.813).rotation.x=-PI/2;
    return key;
  });
  merge(keyboard);
  const confirm=group(file);
  const capsule=rounded(confirm,jade,0,0,0,2.853,.794,.187,.395,.077,7);
  const stamps=results.map((result,i)=>texture(626,165,c=>{
    pill(c,13,13,139,139,69.5,'rgba(255,255,255,.22)');
    if(i===2){
      stroke(c,[[50,50],[115,115]],15,'white');
      stroke(c,[[115,50],[50,115]],15,'white');
    }else stroke(c,[[48,85],[76,111],[122,55]],16,'white');
    type(c,result,196,125,i===2?108:116,'#fff',670);
  }));
  const badge=print(confirm,stamps[0],0,0,.098,2.539,.666);
  let oldAction='',flip=0,toss=0,review=0,start=0,beforeReveal=false,showPrompt=false;
  const lerp=(a,b,p)=>a+p*(b-a);
  return {scene,camera,actions:[['capture','Translate'],['recall','Recall'],['reveal','Reveal'],['forgot','← Forgot'],['good','Swipe →']],
    dispose(){
      // The gallery disposes maps currently on the two meshes.
      for(const map of screens)if(map && map!==lcd.material.map)map.dispose();
      for(const map of stamps)if(map!==badge.material.map)map.dispose();
    },
    update({time=0,dt=0,x=0,y=0,progress=0,action='home',near=false,still=false}={}){
      const home=action==='home', recall=action==='recall', good=action==='good',missed=action==='forgot',grade=good||missed;
      if(time<start)start=time; // A cached scene can be rebound with a fresh clock.
      if(oldAction!==action){
        if(grade)beforeReveal=oldAction==='recall'||showPrompt&&!still&&time-start<.72;
        showPrompt=action==='reveal'&&oldAction!=='recall';
        start=time;oldAction=action;
      }
      const age=time-start, tiny=still?0:1, ease=still||!dt?1:1-Math.exp(-dt*7.55);
      const hint=home&&near&&tiny&&age>.99 && sin((age-.99)*1.2)>.21;
      const prompt=recall||hint||showPrompt&&tiny&&age<.72;
      if(grade&&demo?.grade)beforeReveal=demo.grade===4;
      const feature=home||action==='capture'?0:prompt?1:missed?5:good?(beforeReveal?4:3):2;
      // A right swipe before revealing the answer is graded Easy by Chunks.
      const done=grade&&(still||age>.32);
      const phrase=selected(feature);
      writeCard(phrase);
      lcd.material.map=screen(grade&&!done?(beforeReveal?1:2):feature,phrase);
      if(grade){
        badge.material.map=stamps[feature-3];
        capsule.material=missed?coral:jade;
      }
      flip=lerp(flip,+(prompt||good&&beforeReveal||missed&&beforeReveal&&!done),ease);
      toss=lerp(toss,done?(missed?-1:1):0,ease);
      review=lerp(review,+(feature>0),ease);
      const arc=sin(flip*PI);
      const float=tiny*.018*sin(time*1.91);
      const tray=Math.abs(toss);
      card.position.set(1.891+.592*toss-.103*review,4.226+float+.231*tray-.06*toss+.116*arc,-.36+.47*review+.256*arc+.653*tray);
      const q=-.227+x*.091-.069*review;
      card.rotation.set(-.193+.035*y,q+PI*flip,-.123+.125*review-.146*toss+tiny*.015*sin(time*1.32),'ZXY');
      support();
      confirm.visible=tray>.015;
      if(confirm.visible){
        confirm.scale.setScalar(tray*.914);confirm.position.set(0,.865,1.55);
        confirm.rotation.x=-.046*(1-tray);
      }
      const since=showPrompt&&age>=.72?age-.72:age;
      const hit=still?.12:since<.6?.153*sin(PI*since/.6):0;
      keys[0].position.y=.374-(missed?hit:0);
      keys[1].position.y=.374-((recall||action==='reveal')?hit:0);
      keys[2].position.y=.374-(good?hit:0);
      view({x,progress,yaw:-.46+.19*review-.052*tray,elevation:.39-.046*review,target:1.869+.114*review+.186*tray,span:13.75-.289*review+.406*Math.abs(progress)});
    }};
};
