/* Chunks. "Take your time" from the live case-study specimen.
   One phrase travels from the phone, to the deck, to the other side of a flip. */
window.MiniProjects.chunks = function (T, Kit) {
  'use strict';
  const {scene,camera,stage,compose,orbitCenter,screw,hoop,axial,collar,tube,mesh,group,mat,flat,box,ball,cylinder,texture,print,shadow,merge} =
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
        const count=totalFor(),space=300/count,index=indexFor(state)??0;
        for(let i=0;i<count;i++)pill(c,21+space*i,132,space-3,5,2.5,i<=index?(graded?glow:blue):'#cfccc4');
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
  const indexFor=state=>state>=3&&demo?.grade?demo.lastIndex:demo?.index;
  const totalFor=()=>demo?.due||10;
  const rendered=[];
  function screen(n,phrase=selected(n)){
    const key=phrase.en+'|'+(indexFor(n)??0)+'|'+totalFor();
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
  // Magnetic cradle. The support is recessed into the charging pad, so the
  // phone is still supported when the model is turned all the way around.
  const nickel=Kit.surface(mat(0xc1c2bd,.324,.719),'brushed');
  const anodized=Kit.surface(mat(0x48505a,.436,.518),'brushed');
  const pearl=mat(0xe4e0d2,.284,.288),bushing=mat(0x876c48,.277,.62);
  for(const s of [-1,1]){
    const sx=s*.936;
    box(stand,graphite,sx,.568,.748,.375,.264,.434,.09);
    box(stand,nickel,sx,.622,.81,.356,.251,.381,.1);
    box(stand,rubber,sx,.69,.88,.301,.171,.245,.06);
    screw(stand,titanium,rubber,s*1.389,.528,-.675,.066,'y',s*.715);
    for(const y of [-1.755,1.797]){
      for(const d of [-1,1])box(phone,rubber,s*1.288,y,d*.122,.041,.035,.035).rotation.y=-s*d*PI/4;
    }
    screw(phone,titanium,gasket,s*.317,-2.708,0,.032,'-y');
    for(const z of [-.528,.528]){
      screw(spine,titanium,gasket,s*.442,z-.1,-.145,.061,'-z',s);
    }
    for(const x of [.49,.757]){
      box(stand,rubber,s*x,.319,-1.402,.171,.062,.037,.018,1);
    }
  }
  // Rear hinge, concentric optical barrels, lens highlights and microphone.
  hoop(spine,nickel,0,.94,-.128,.639,.033,'z',40);
  hoop(spine,titanium,0,.94,-.194,.318,.019,'z',36);
  screw(spine,chamfer,graphite,0,.94,-.197,.164,'-z');
  for(let i=-3;i<=3;i++)box(spine,titanium,i*.118,-.778,-.153,.052,.309,.032,.014,1);
  for(const [x,y] of [[.838,2.17],[.838,1.568],[.256,1.878]]){
    hoop(phone,titanium,x,y,-.44,.237,.014,'z',30);
    hoop(phone,lip,x,y,-.463,.128,.007,'z',26);
    disc(phone,glassblue,x+.039,y-.058,-.469,.022,.007,10);
  }
  disc(phone,gasket,.152,1.283,-.327,.025,.011,12);
  for(const x of [-.32,0,.32])rounded(stand,gasket,x,.317,-1.408,.251,.102,.026,.05,.008,3);
  for(const x of [-.32,0,.32])rounded(stand,titanium,x,.317,-1.425,.179,.037,.021,.017,.006,3);
  // Stitched stone-grey work surface.
  const desk=group(stage);
  const felt=Kit.surface(mat(0xc5bbae,.778,.025),'leather');
  pad(desk,lip,0,.018,0,9.962,.037,5.996,.492,.017);
  pad(desk,felt,0,.047,0,9.893,.05,5.91,.467,.017);
  for(const dir of [-1,1]){
    for(let i=-30;i<=30;i++)box(desk,paper,i*.142,.074,dir*2.811,.088,.004,.012);
    for(let i=-16;i<=16;i++)box(desk,paper,dir*4.782,.074,i*.144,.012,.004,.085);
  }
  merge(desk);
  // Each component, including its contact shadow, sits on the felt.
  stage.position.y=.071;desk.position.y=-.071;
  const statusLamp=flat(0xd2b389);
  rounded(stand,gasket,0,.379,1.411,.989,.128,.035,.063,.012);
  rounded(stand,statusLamp,0,.38,1.437,.375,.031,.014,.015,.004);
  for(const x of [-.334,.334])disc(stand,lip,x,.38,1.435,.024,.015,12);
  merge(spine);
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
    rounded(book,m,0,0,0,3.884,1.648,.104,.169,.018,4);
    for(const u of [-1,1]){
      const stock=i%2?greyPage:paper;
      box(book,stock,0,.821,u*.024,3.556,.01,.016);
      box(book,stock,u*1.89,.273,0,.062,.86,.092);
    }
    if(i===0||i===4||i===7){
      const k=i===0?0:i===7?2:1,shift=(k-1)*1.18;
      rounded(book,m,shift,.869,0,.964,.317,.099,.121,.018,6);
      const glyph=texture(256,56,c=>caption(c,['A – G','H – P','Q – Z'][k],128,45,44,'#28251f',670));
      rounded(book,lip,shift,.919,.05,.891,.194,.026,.065,.01,3);
      rounded(book,m,shift,.917,.063,.826,.146,.021,.037,.009,3);
      print(book,glyph,shift,.915,.077,.666,.149);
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
  // The paper edges stay fixed; only the visible label faces require alpha.
  for(const book of file.children.slice()){
    if(!book.isGroup)continue;
    for(const piece of book.children.slice())if(piece.isMesh&&!piece.material.transparent)file.attach(piece);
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
  // Two indexed rollers follow the carriage. The sliding brass stops and
  // winding springs stay on their rails as a card is raised for review.
  const rollers=[],followers=[];
  for(const s of [-1,1]){
    const x=s*2.18;
    const axle=group(file,s*2.375,1.256,-.184);
    rollers.push(axle);
    axial(file,anodized,s*2.317,1.256,-.184,.349,.087,'x',36);
    axial(axle,nickel,0,0,0,.272,.124,'x',32);
    collar(axle,chamfer,0,0,0,.274,.098,'x',34,.021,.021);
    axial(axle,graphite,s*.076,0,0,.216,.048,'x');
    hoop(axle,fastener,s*.112,0,0,.167,.02,'x',32);
    screw(axle,chamfer,gasket,s*.118,0,0,.091,s<0?'-x':'x');
    box(axle,pearl,s*.115,.139,0,.02,.072,.029);
    merge(axle);
    for(const u of [-1,1]){
      const px=x+s*.139;
      screw(file,titanium,gasket,px,1.486,u*.927,.062,s<0?'-x':'x',s*u*.893);
      screw(file,nickel,gasket,s*1.896,.677,u<0?-1.337:1.345,.068,u<0?'-z':'z',.68*u);
      box(file,anodized,x,1.866,u*.86,.253,.17,.337,.068);
      box(file,nickel,x,1.964,u*.86,.124,.089,.26,.034);
      screw(file,titanium,graphite,x,2.015,u*.863,.046,'y',.704*s);
    }
    axial(file,titanium,x,1.916,0,.046,1.721);
    const spring=[];
    for(let j=0;j<=120;j++){
      const a=j*PI/5;spring.push([x+.079*cos(a),1.917+.079*sin(a),-.736+j*.00417]);
    }
    tube(file,nickel,spring,.016,94,5);
    const guide=group(file,x,1.916,-.029);
    followers.push(guide);
    axial(guide,fastener,0,0,0,.104,.264);
    for(const z of [-.087,0,.087])hoop(guide,bushing,0,0,z,.106,.011,'z',19);
    box(guide,nickel,-s*.197,.029,0,.286,.085,.172,.04);
    box(guide,nickel,-s*.322,-.093,0,.049,.284,.172,.023);
    merge(guide);
    for(let j=0;j<14;j++)box(file,titanium,x+s*.141,.678,.065*(j-6.5),.019,j%3?.091:.162,.021);
    for(let j=0;j<4;j++)box(file,titanium,s*(1.589+.112*j),.931,1.337,.03,.287,.017,.008,1);
    box(file,lip,1.548*s,1.783,1.261,.641,.058,.087,.028);
    box(file,rubber,1.548*s,1.821,1.261,.493,.029,.071,.012);
    for(let j=0;j<7;j++)box(file,gasket,s*(1.122+j*.102),1.296,-1.328,.039,.368,.015,.007,1);
  }
  rounded(file,anodized,0,1.236,-1.364,1.482,.846,.143,.164,.032);
  for(const dir of [-1,1]){
    for(const y of [1.514,.95])screw(file,chamfer,gasket,dir*.56,y,-1.439,.049,'-z',dir*.591);
    box(file,fastener,dir*.27,1.344,-1.444,.061,.568,.064,.029);
  }
  for(const i of [-1,1])hoop(file,lip,0,1.784+i*.061,-1.198,.199,.022,'y',28);
  // A captive, spring-loaded register shows the actual grade on the drawer.
  for(const dir of [-1,1]){
    box(file,nickel,dir*1.142,.879,1.388,.181,.362,.189,.057);
    screw(file,fastener,rubber,dir*1.142,.879,1.496,.054);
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
    // Edge registration marks repeat on both sides of the stock.
    pill(c,21,22,112,12,6,right);
    for(let j=0;j<4;j++)pill(c,150+18*j,21,7,14,3.5,'#b0a89b');
    for(let j=0;j<4;j++)pill(c,241+16*j,21,6,14,3,'#d0c8ba');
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
    if(phrase.en===phraseOnCard.en&&phrase.zh===phraseOnCard.zh&&phrase.ex===phraseOnCard.ex)return;
    phraseOnCard=phrase;
    for(const plane of [front,back]){
      plane.material.map.dispose();plane.material.map=cardFace(plane===front,phrase);
    }
  }
  // Slim metal frame, paper edge and a central pivot with two captive tabs.
  for(const s of [-1,1]){
    box(card,chamfer,0,-1.114,.082*s,.793,.119,.064,.028);
    for(const z of [-1,1])screw(card,titanium,rubber,.287*z,-1.114,.122*s,.03,s<0?'-z':'z',s*z);
    box(card,fastener,0,-1.169,.084*s,.419,.119,.061,.019);
    for(const dy of [-1,1])box(card,lip,2.071*s,.761*dy,0,.043,.143,.166,.019);
    box(card,lip,2.078*s,0,0,.048,1.354,.168,.02);
    for(let j=-2;j<=2;j++)box(card,anodized,2.104*s,.102*j,0,.012,.032,.094,.005,1);
  }
  axial(card,titanium,0,-1.19,0,.146,.074,'y');
  hoop(card,fastener,0,-1.226,0,.134,.021,'y',28);
  // Small clasps act as physical page stops. They do not cross the print area.
  for(const x of [-1.476,1.476]){
    box(card,nickel,x,1.137,0,.272,.126,.201,.022);
    for(const s of [-1,1])box(card,titanium,x,1.136,.103*s,.222,.041,.015,.007,1);
  }
  merge(card);
  // A jointed flip-card stand. A pivot at the middle of the lower edge
  // stays on the axis of the two-sided card through its entire half-turn.
  const standRoot=new T.Vector3(2.338,2.666,-1.66);
  const liftCap=group(stage);
  for(let i=0;i<4;i++)hoop(liftCap,i%2?nickel:lip,0,.036*i,0,.107,.018,'y',18);
  merge(liftCap);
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
    liftCap.quaternion.copy(socket.quaternion);
    liftCap.position.copy(standRoot).lerp(standEnd,.54);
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
    const band=flat(i===0?0xf9ebde:i===2?0xd4e8de:0x414850);
    for(const dx of [-1,1]){
      for(let j=0;j<3;j++)box(key,band,dx*(.287+.077*j),.171,.501,.019,.062,.009);
      screw(key,titanium,gasket,.61*dx,.101,0,.038,dx===1?'x':'-x');
    }
    box(key,band,0,.171,.503,.331,.032,.019,.009,1);
    merge(key);
    return key;
  });
  for(const s of [-1,1]){
    for(const z of [-.452,.452])screw(keyboard,nickel,gasket,s*2.096,.333,z,.042,'y',s*.568);
    for(let j=0;j<5;j++)box(keyboard,rubber,s*(1.454+.122*j),.208,.713,.052,.107,.014,.006,1);
  }
  rounded(keyboard,gasket,0,.204,.719,1.034,.093,.029,.039,.012);
  const lampColours=[0xe17759,0xf4ddaa,0x76be9a];
  const lights=lampColours.map((tint,i)=>{
    const light=flat(tint);
    const socket=group(keyboard);
    rounded(socket,light,(i-1)*.309,.203,.741,.228,.032,.015,.015,.004);
    return light;
  });
  merge(keyboard);
  const confirm=group(file);
  const capsule=rounded(confirm,jade,0,0,0,2.506,.743,.187,.395,.077,7);
  const stamps=results.map((result,i)=>texture(626,165,c=>{
    pill(c,13,13,139,139,69.5,'rgba(255,255,255,.22)');
    if(i===2){
      stroke(c,[[50,50],[115,115]],15,'white');
      stroke(c,[[115,50],[50,115]],15,'white');
    }else stroke(c,[[48,85],[76,111],[122,55]],16,'white');
    type(c,result,196,125,i===2?108:116,'#fff',670);
  }));
  const badge=print(confirm,stamps[0],0,0,.098,2.251,.577);
  let previousCard,animating=true;
  let oldAction='',flip=0,toss=0,review=0,start=0,beforeReveal=false,showPrompt=false;
  const lerp=(a,b,p)=>a+p*(b-a);
  const views={
    home:[-.408,.374,13.54,2.089,0,.054],
    recall:[-.242,.26,6.45,3.816,2.087,-.023],
    reveal:[-.276,.244,6.384,3.89,2.111,-.055],
    good:[-.263,.374,13.072,2.247,.141,.112],
    forgot:[-.225,.368,13.067,2.237,.145,.102]
  };
  const inline={...views,recall:[-.171,.29,12.84,2.27,.27,.053],reveal:[-.238,.253,12.67,2.31,.29,.014]};
  return {scene,camera,orbitCenter,animated:()=>animating,actions:[['capture','Translate'],['recall','Recall'],['reveal','Reveal'],['forgot','← Forgot'],['good','Swipe →']],
    dispose(){
      // The gallery disposes maps currently on the two meshes.
      for(const map of screens)if(map && map!==lcd.material.map)map.dispose();
      for(const map of stamps)if(map!==badge.material.map)map.dispose();
    },
    update({time=0,overview=0,dt=0,x=0,y=0,progress=0,action='home',near=false,still=false}={}){
      const home=action==='home', recall=action==='recall', good=action==='good',missed=action==='forgot',grade=good||missed;
      if(time<start)start=time; // A cached scene can be rebound with a fresh clock.
      if(oldAction!==action||grade&&demo?.last!==previousCard){
        previousCard=demo?.last;
        if(grade)beforeReveal=oldAction==='recall'||showPrompt&&!still&&time-start<.72;
        showPrompt=action==='reveal'&&oldAction!=='recall';
        start=time;oldAction=action;
      }
      const age=time-start, tiny=still?0:1, ease=still||!dt?1:1-Math.exp(-dt*7.55);
      animating=age<1.9||home&&near;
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
      const lift=sin(PI*Math.min(1,age/.63))*tiny;
      const feed=.263*lift+.068*review+.07*Math.abs(toss);
      followers.forEach(stop=>stop.position.z=-.064+feed);
      rollers.forEach(knob=>knob.rotation.x=-feed*2.44+.716*flip);
      statusLamp.color.set(0xf4cb7c).multiplyScalar(.794+tiny*.157*cos(time*1.814));
      const float=tiny*.009*sin(time*1.91)+.122*lift;
      const tray=Math.abs(toss);
      card.position.set(1.891+.592*toss-.103*review,4.289+float+.272*tray-.011*toss+.219*arc,-.36+.47*review+.256*arc+.653*tray);
      const q=-.227+x*.091-.069*review;
      card.rotation.set(-.193+.035*y,q+PI*flip,-.123+.125*review-.146*toss+tiny*.015*sin(time*1.32),'ZXY');
      support();
      confirm.visible=tray>.015;
      if(confirm.visible){
        confirm.scale.set(.844,.771*tray,.621);confirm.position.set(0,.865,1.544);
        confirm.rotation.x=-.18*(1-tray);

      }
      const since=showPrompt&&age>=.72?age-.72:age;
      const hit=still?.12:since<.6?.153*sin(PI*since/.6):0;
      keys[0].position.y=.374-(missed?hit:0);
      keys[1].position.y=.374-((recall||action==='reveal')?hit:0);
      keys[2].position.y=.374-(good?hit:0);
      const pressed=missed?0:good?2:recall||action==='reveal'?1:-1;
      for(let i=0;i<3;i++)lights[i].color.set(lampColours[i]).multiplyScalar(i===pressed?1.31:.355);
      compose(demo&&document.body?.classList.contains('has-story')&&!window.Viewer?.open?inline:views,action,dt,still,x,progress,overview);
    }};
};
