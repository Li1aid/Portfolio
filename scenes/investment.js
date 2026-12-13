/* A reversible instrument for the site's One Pool prototype. No market data is fetched. */
window.MiniProjects.investment=function(T,Kit){
  'use strict';
  const C=Kit.palette;
  const kit=Kit.studio(T,{id:'investment',top:C.flax,enamel:C.slate,yaw:-.31,elevation:.413,span:13.32,target:1.77});
  const {scene,stage,camera,hoop,collar,screw,compose,orbitCenter,mat,flat,group,mesh,ball,box,cylinder,shadow,texture,print,merge}=kit;
  const {sin,cos,PI,abs,round,floor}=Math, TAU=2*PI;
  // Dark enamel, satin silver and a small group of pale gold ingots.
  const steel=mat(C.alloy,.34,.71), nickel=mat(C.flax,.35,.67), tin=mat(C.steel,.37,.62);
  const minted=Kit.surface(mat(C.fog,.54,.43,{envMapIntensity:.60}),'brushed');
  const hardware=mat(C.fog,.33,.74), bullion=mat(C.champagne,.34,.66);
  const carbon=mat(C.midnight,.38,.24), slate=mat(C.lead,.43,.27), graphite=mat(C.graphite,.32,.4);
  const face=mat(C.ink,.55,.035), recess=mat(C.ink,.68,.04);
  const marker=flat(C.champagne), white=flat(C.paper), gray=mat(C.graphite,.57,.14);
  const gunmetal=Kit.surface(mat(C.lead,.53,.18,{envMapIntensity:.68}),'matte');
  const coinAlloy=Kit.surface(mat(C.fog,.34,.72),'brushed');
  const base=group();
  const body=(p,m,x,y,z,w,h,d,r=.065)=>box(p,m,x,y,z,w,h,d,r,2);
  const axle=(p,m,x,y,z,r,l,n=40)=>{
    const b=cylinder(p,m,x,y,z,r,r,l,n);b.rotation.z=PI/2;return b;
  };
  const disk=(p,m,z,r,h,n=80)=>{
    const b=cylinder(p,m,0,0,z,r,r,h,n);b.rotation.x=PI/2;return b;
  };
  const ring=(p,m,z,r,t,n=88,s=8)=>mesh(p,m,new T.TorusGeometry(r,t,s,n),0,0,z);
  const tx=(p,text,x,y,z,w,h,color=C.porcelain,weight=600)=>{
    const map=texture(round(w/h*122),122,(c,W,H)=>{
      c.fillStyle=color;c.font=weight+' 98px "Inter Tight", Arial, sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.fillText(text,W/2,H/2+3,W-5);
    });
    return print(p,map,x,y,z,w,h);
  };
  // Sample quantities, prices and rates are the same as in projects/proto/investment.js.
  const pool=100000;
  const markets=[
    {name:'USD',mark:'US$',ink:C.silver,led:C.pearl,value:10*140*7.1},
    {name:'HKD',mark:'HK$',ink:C.alloy,led:C.fog,value:30*520*.91},
    {name:'AUD',mark:'A$',ink:C.steel,led:C.steel,value:20*160*4.7},
    {name:'CNY',mark:'¥',ink:C.slate,led:C.slate,value:12000*1.25+20*780}
  ];
  const live=window.Studio?.state.pool;
  let invested=markets.reduce((s,v)=>s+v.value,0);
  const pct=v=>(100*v/pool).toFixed(1)+'%';
  for (const m of markets){
    m.strip=flat(m.led);
    m.jacket=mat(m.ink,.315,.268);
    m.spacer=mat(C.alloy,.38,.61,{emissive:C.paper,emissiveIntensity:0});
  }

  // Machined base and twin trunnions. The pivot clears the plinth on both faces.
  body(base,graphite,0,.046,0,9.86,.098,5.82,.048);
  body(base,gunmetal,0,.092,0,9.739,.047,5.703,.022);
  for (const x of [-4.654,4.654])for(const z of [-2.622,2.622]){
    cylinder(base,tin,x,.12,z,.077,.077,.028,20);
    box(base,recess,x,.137,z,.093,.005,.014).rotation.y=.71;
  }
  const hubX=-2.18,hubY=2.704,hubZ=-.164;
  const deck=group(stage,hubX,0,hubZ);
  shadow(stage,hubX,.121,.2,5.76,4.79,.96);
  body(deck,graphite,0,.263,0,5.022,.28,1.652,.127);
  body(deck,steel,0,.37,0,4.98,.075,1.599,.036);
  body(deck,slate,0,.424,0,4.88,.093,1.502,.039);
  for (const sign of [-1,1]){
    const x=sign*2.285;
    body(deck,graphite,x,1.456,0,.346,2.356,.92,.149);
    body(deck,tin,x,1.621,0,.308,2.23,.977,.116);
    body(deck,slate,x,1.561,0,.322,2.164,.848,.088);
    body(deck,graphite,x,.615,0,.494,.407,1.406,.145);
    axle(deck,carbon,sign*2.201,hubY,0,.41,.282);
    axle(deck,steel,sign*2.342,hubY,0,.503,.358);
    axle(deck,graphite,sign*2.524,hubY,0,.398,.062);
    axle(deck,hardware,sign*2.568,hubY,0,.229,.075);
    axle(deck,recess,sign*2.61,hubY,0,.131,.024,6);
    for (let i=0;i<24;i++){
      const a=i*TAU/24;
      axle(deck,tin,sign*2.49,hubY+.5*sin(a),.5*cos(a),.022,.068,7);
    }
  }
  // Proportional sectors and the indicator are separate machined parts.
  const swivel=group(stage,hubX,hubY,hubZ);
  const forward=group(swivel),back=group(swivel);back.rotation.x=PI;
  const dial=group(forward);
  disk(dial,slate,0,2.129,.672);
  for(const sign of [-1,1]){
    ring(dial,tin,.297*sign,2.087,.084);
    ring(dial,nickel,.345*sign,2.039,.032);
    ring(dial,recess,.34*sign,1.998,.043);
  }
  for(let i=0;i<98;i++){
    const a=TAU*i/98;
    box(dial,graphite,2.129*sin(a),2.129*cos(a),0,.042,.039,.399).rotation.z=-a;
  }
  disk(dial,recess,.347,1.996,.052);
  disk(dial,graphite,.384,1.313,.106);
  ring(dial,nickel,.44,1.26,.022);
  disk(dial,face,.424,1.237,.047);
  ring(dial,slate,.447,1.193,.026);
  // Turned dial with a recessed, engine-turned centre. Grooves are made once
  // on the plate, while lettering, the pointer and the inlaid sectors travel.
  const platinum=mat(C.silver,.188,.804,{envMapIntensity:1.17});
  const stainless=Kit.surface(mat(C.alloy,.354,.692),'brushed');
  const enamel=Kit.surface(mat(C.slate,.284,.337),'lacquer');
  const ivory=mat(C.porcelain,.276,.292);
  const gilt=mat(C.champagne,.244,.818);
  const faceMap=texture(704,704,(c,w,h)=>{
    c.translate(w/2,h/2);
    const blue=c.createRadialGradient(-54,-103,6,0,0,360);
    blue.addColorStop(0,C.slate);blue.addColorStop(.72,C.denim);blue.addColorStop(1,C.graphite);
    c.fillStyle=blue;c.fillRect(-353,-353,w,h);
    c.globalAlpha=.24;
    for(let i=0;i<111;i++){
      c.beginPath();
      const a=i*TAU/111;
      c.ellipse(46*cos(a),46*sin(a),309,109,a,0,TAU);
      c.lineWidth=1.13;c.strokeStyle=C.alloy;c.stroke();
    }
    c.globalAlpha=.64;c.fillStyle=C.midnight;
    c.beginPath();c.arc(0,0,261,0,TAU);c.fill();
    c.strokeStyle=C.steel;c.lineWidth=2;
    for(const r of [258,263,329,343]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
    c.globalAlpha=1;
  });
  mesh(dial,mat(C.pearl,.473,.167,{map:faceMap}),new T.CircleGeometry(1.184,80),0,0,.449);
  for(const [r,z,d,m] of [[1.167,.457,.012,gilt],[1.213,.46,.019,platinum],[1.296,.454,.011,platinum],
      [1.351,.419,.029,stainless],[1.787,.402,.019,platinum],[2.022,.396,.041,platinum],
      [2.07,.383,.028,carbon],[2.104,.36,.033,stainless]]){
    hoop(dial,m,0,0,z,r,d,'z',96);
  }
  // Raised five-division markers flank the engraved numeral band.
  for(let j=0;j<100;j++){
    const a=j*TAU/100,big=j%5===0,ten=j%10===0;
    const r=ten?1.967:big?1.888:1.942;
    box(dial,big?ivory:steel,sin(a)*r,cos(a)*r,.411,big?.038:.015,ten?.044:big?.15:.065,.048).rotation.z=-a;
    if(big&&!ten)box(dial,platinum,sin(a)*1.888,cos(a)*1.888,.408,.066,.178,.034).rotation.z=-a;
  }
  const tickPlate=texture(1040,1040,(c,w)=>{
    c.translate(w/2,w/2);
    c.fillStyle=C.porcelain;c.font='580 36px "Inter Tight",Arial,sans-serif';
    c.textBaseline='middle';c.textAlign='center';
    for(let j=0;j<10;j++){
      c.save();c.rotate(TAU*j/10);c.translate(0,-w*.4672);
      if(j>=3&&j<=7)c.rotate(PI);c.fillText(String(j*10),0,0);c.restore();
    }
  });
  print(dial,tickPlate,0,0,.441,3.983,3.983);
  for(let i=0;i<6;i++){
    const a=TAU*(i+.5)/6;
    screw(dial,platinum,graphite,sin(a)*2.074,cos(a)*2.074,.397,.047,'z',-a);
  }
  // A thin light band moves over the domed instrument glass as it turns.
  const reflection=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 vN;
      void main(){
        vN=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 vN;
      void main(){
        vec3 n=normalize(vN);
        float d=dot(n,vec3(-.65,.76,0.));
        float sheen=smoothstep(.025,.23,d)*(1.-smoothstep(.23,.248,d));
        float rim=pow(1.-max(0.,n.z),3.);
        gl_FragColor=vec4(.87,.93,1.,sheen*.074+.185*rim);
      }`
  });
  const crystal=mesh(forward,reflection,new T.SphereGeometry(2.02,72,9,0,TAU,0,.33),0,0,.761);
  crystal.geometry.scale(3.02,1.25,3.02);
  crystal.geometry.translate(0,-2.525,0);
  crystal.rotation.x=PI/2;crystal.renderOrder=3;
  function createGauge(){
    let f=0;
    return [...markets,{name:'Cash',value:pool-invested,jacket:graphite,strip:gray}].map(m=>{
      const a=f*TAU,l=m.value/pool*TAU;
      f+=m.value/pool;
      m.angle=a+l/2;
      const arc=group(forward);
      if(l<.0001)return arc;
      const sector=new T.Shape();
      const edge=Math.min(l*.12,.011),start=PI/2-a-l+edge,end=PI/2-a-edge;
      sector.absarc(0,0,1.754,start,end,false);
      sector.absarc(0,0,1.382,end,start,true);sector.closePath();
      mesh(arc,m.jacket,new T.ExtrudeGeometry(sector,{depth:.117,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:Math.max(8,round(l*9.65))}),0,0,.383);
      mesh(arc,m.strip,new T.RingGeometry(1.432,1.683,round(88*l/TAU)+4,1,start,end-start),0,0,.517);
      if(m.name==='Cash')for(let i=0,n=round(l*8.4);i<n;i++){
        const angle=start+(i+.5)*(end-start)/n;
        box(arc,carbon,cos(angle)*1.56,sin(angle)*1.56,.53,.024,.265,.009).rotation.z=angle-PI/2-.215;
      }
      merge(arc);return arc;
    });
  }
  let arcs=createGauge();
  const pointer=group(forward);
  const needle=new T.Shape();
  needle.moveTo(-.085,1.985);needle.lineTo(.085,1.985);needle.lineTo(0,1.709);needle.closePath();
  mesh(pointer,marker,new T.ExtrudeGeometry(needle,{depth:.022,bevelEnabled:false}),0,0,.552);

  // On the obverse the figure is a share of the sample pool, never a live quote.
  const readoutMap=texture(512,512,()=>{});
  print(forward,readoutMap,0,0,.464,2.29,2.29);
  function digits(index){
    const {image}=readoutMap;
    const c=image.getContext('2d'),w=image.width;
    const m=index?markets[index-1]:{name:'Invested',value:invested};
    c.clearRect(0,0,w,image.height);
    c.textAlign='center';c.fillStyle=C.silver;
    c.font='530 48px "Inter Tight",Arial';c.fillText('Sample pool',w/2,142);
    c.fillStyle=C.porcelain;c.font='590 142px "Inter Tight",Arial';c.fillText(pct(m.value),w/2,300,w-69);
    c.fillStyle=C.paper;c.font='550 65px "Inter Tight",Arial';c.fillText(m.name,w/2,401);
    readoutMap.needsUpdate=true;
  }
  // Reverse face: same deterministic gain/loss calendar as the sample prototype.
  const down=mat(C.slate,.43,.18,{emissive:C.slate,emissiveIntensity:.16});
  const up=mat(C.silver,.45,.16);
  disk(back,face,.35,1.979,.079);
  ring(back,platinum,.398,1.937,.021);
  ring(back,stainless,.405,1.855,.012);
  for(let i=0;i<120;i++){
    const a=i*TAU/120;
    box(back,i%5?tin:nickel,1.895*sin(a),1.895*cos(a),.407,i%5?.016:.027,i%5?.041:.069,.014).rotation.z=-a;
  }
  for(let i=0;i<4;i++){
    const a=TAU*(i+.5)/4;
    screw(back,platinum,carbon,sin(a)*1.744,cos(a)*1.744,.402,.065,'z',-a);
  }
  tx(back,'Daily P&L',0,1.441,.414,2.161,.492);
  tx(back,'May 2026',0,-1.275,.414,1.62,.342);
  tx(back,'Sample',0,-1.582,.416,1.149,.225,C.fog,477);
  const square=.375, top=.67, dates=[];
  const weekdays=texture(698,64,(c,w,h)=>{
    c.fillStyle=C.silver;c.font='620 38px "Inter Tight",Arial';c.textAlign='center';
    'MTWTFSS'.split('').forEach((name,i)=>c.fillText(name,(i+.5)*w/7,45));
  });
  print(back,weekdays,0,1.017,.424,square*7,.241);
  function day(i){
    const d=i-3;
    if (d<1||i%7>4) return 0;
    const val=Math.sin((2026*372+5*31+d)*12.9898)*43758.5453;
    return val-floor(val)>=.44?1:-1;
  }
  for(let i=0;i<35;i++){
    const dir=day(i),x=(i%7-3)*square,y=top-floor(i/7)*square;
    dates.push(dir);
    box(back,stainless,x,y,.396,.362,.362,.039,.019,1);
    box(back,dir>0?up:dir<0?down:graphite,x,y,.422,.338,.338,.047,.023,1);
  }
  const printDays=texture(700,500,c=>{
    c.textAlign='center';
    for(let i=4;i<35;i++){
      const x=(i%7)*100+50,y=floor(i/7)*100+50;
      c.fillStyle=dates[i]===1?C.midnight:dates[i]===-1?C.porcelain:C.silver;
      c.font='600 46px "Inter Tight",Arial';
      c.fillText(i-3,x,y+(dates[i]?30:17));
      if(dates[i]){
        c.fillRect(x-11,y-28,22,5);
        if(dates[i]>0)c.fillRect(x-2.5,y-36,5,21);
      }
    }
  });
  print(back,printDays,0,top-2*square,.451,square*7,square*5);
  const selected=group(back);
  for(const sign of [-1,1]){
    box(selected,recess,sign*square/2,0,.454,.071,square+.062,.008);
    box(selected,recess,0,sign*square/2,.454,square+.062,.071,.008);
    box(selected,marker,sign*square/2,0,.46,.039,square,.013);
    box(selected,marker,0,sign*square/2,.46,square,.039,.013);
  }
  // Four currencies share the same physical scale. Each stack represents its
  // fraction of the sample pool. Unassigned cash is hatched on the dial.
  const vault=group(stage,2.625,0,-1.282);
  shadow(stage,2.571,.122,-1.235,5.347,3.02,.95);
  body(vault,graphite,0,.266,0,4.585,.294,2.036,.136);
  body(vault,tin,0,.408,0,4.497,.08,1.894,.039);
  body(vault,carbon,0,.484,0,4.426,.135,1.834,.067);
  // Strike the edge once, then reuse it for every coin in all four columns.
  // A high holding adds coins instead of stretching a short stack.
  const die=group();
  cylinder(die,coinAlloy,0,0,0,.449,.449,.94,56);
  cylinder(die,nickel,0,.422,0,.464,.464,.153,40);
  cylinder(die,coinAlloy,0,.18,0,.455,.455,.09,52);
  for(let k=0;k<34;k++){
    const a=TAU*k/34;
    box(die,nickel,.447*sin(a),-.099,.447*cos(a),.022,.59,.013).rotation.y=a;
  }
  merge(die);
  die.removeFromParent();
  const matrix=new T.Matrix4();
  const stacks=markets.map((m,i)=>{
    const x=(i-1.5)*1.082;
    const g=group(vault,x,.581,-.122);
    const size=m.value/pool*9.39;
    const sleeve=group(g),coin=group(g);
    cylinder(g,steel,0,.02,0,.523,.544,.113,36);
    cylinder(g,recess,0,.087,0,.497,.507,.09,36);
    cylinder(g,m.strip,0,.129,0,.472,.511,.031,36);
    const courses=die.children.map(part=>{
      const copies=new T.InstancedMesh(part.geometry,part.material,15);
      copies.instanceMatrix.setUsage(T.DynamicDrawUsage);
      copies.boundingSphere=new T.Sphere(new T.Vector3(0,1.57,0),1.63);
      sleeve.add(copies);
      return copies;
    });
    function stackHeight(height){
      const count=height<.001?0:Math.min(15,Math.max(1,round(height/.19719)));
      sleeve.visible=!!count;
      const step=height/Math.max(1,count);
      for(let j=0;j<count;j++){
        matrix.makeRotationY(TAU*.253*j/34);
        matrix.elements[5]=step;
        matrix.setPosition(0,.135+(j+.5)*step,0);
        for(const copies of courses)copies.setMatrixAt(j,matrix);
      }
      for(const copies of courses){
        copies.count=count;
        copies.instanceMatrix.needsUpdate=true;
      }
    }
    stackHeight(size);
    // A two-level die gives the currency initials a raised polished edge.
    // The coat of leaves and beads is cut into the face, not a floating label.
    disk(coin,stainless,0,.472,.122,52);
    disk(coin,minted,.061,.443,.022,52);
    ring(coin,platinum,.05,.449,.031,52,6);
    ring(coin,stainless,.079,.393,.01,52,6);
    ring(coin,platinum,-.049,.448,.026,52,6);
    collar(coin,platinum,0,0,0,.471,.092,'z',54,.018,.019);
    const faceStamp=texture(288,288,(c,w,h)=>{
      c.translate(w/2,h/2);
      c.fillStyle=C.silver;c.fillRect(-144,-144,288,288);
      c.strokeStyle=C.lead;c.lineWidth=2;
      for(const r of [110,131]){
        c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
      }
      for(let j=0;j<64;j++){
        c.rotate(TAU/64);c.fillStyle=C.lead;
        c.beginPath();c.arc(0,120,j%4?2:3.5,0,TAU);c.fill();
      }
      c.fillStyle=C.slate;
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        for(let j=0;j<6;j++){
          const a=.22+.136*j,r=88+j*.93;
          c.beginPath();c.ellipse(r*sin(a),r*cos(a),12,4.5,-a-.69*(j%2?-.56:1),0,TAU);c.fill();
        }
        c.restore();
      }
      c.font='680 28px "Inter Tight",Arial';c.textAlign='center';
      c.fillText(m.name,0,-57);
      const span=m.name==='CNY'?112:172;
      c.font='bold 116px Georgia,serif';
      for(const [dy,col] of [[5,C.porcelain],[2,C.alloy],[0,C.graphite]]){
        c.fillStyle=col;c.fillText(m.mark,0,36+dy,span);
      }
      c.fillStyle=C.slate;c.beginPath();
      for(let k=0;k<10;k++){
        const r=k%2?7:14;c.lineTo(r*sin(k*PI/5),77-r*cos(k*PI/5));
      }
      c.fill();
    });
    mesh(coin,mat(C.porcelain,.393,.302,{map:faceStamp,bumpMap:faceStamp,bumpScale:.021}),
      new T.CircleGeometry(.404,52),0,0,.074);
    ring(coin,stainless,-.066,.31,.012,40,5);
    ring(coin,platinum,-.066,.345,.008,40,5);
    disk(coin,stainless,-.069,.237,.028,28);
    // Two jaws anchor the medallion to a telescopic carriage.
    for(const s of [-1,1]){
      body(coin,steel,.236*s,-.368,0,.067,.131,.234,.028);
      screw(coin,platinum,carbon,.236*s,-.369,.122,.028);
    }
    const label=group(g,0,-.056,1.126);
    label.rotation.x=-.291;
    body(label,stainless,0,0,-.024,1.025,.516,.361,.06);
    body(label,face,0,0,.026,.954,.428,.282,.045);
    for(const side of [-1,1])screw(label,steel,carbon,side*.418,-.025,.172,.023);
    for(const side of [-1,1])hoop(g,platinum,0,.09+side*.044,0,.505,.017,'y',40);
    box(label,m.strip,0,.179,.174,.779,.036,.013,.006,1);
    const cap=texture(308,136,()=>{});
    print(label,cap,0,-.014,.18,.783,.348);
    function labelValue(){
      const c=cap.image.getContext('2d');
      c.clearRect(0,0,308,136);
      c.textAlign='center';c.fillStyle=C.paper;
      c.font='620 65px "Inter Tight",Arial';c.fillText(m.name,154,61);
      c.fillStyle=C.silver;c.font='540 56px "Inter Tight",Arial';c.fillText(pct(m.value),154,121);
      cap.needsUpdate=true;
    }
    labelValue();
    // Sliding supports extend from a socket in the uppermost wafer.
    const stem=cylinder(g,stainless,0,size+.356,-.117,.082,.114,.503,20);
    for (const child of [...g.children,...label.children]) if(child.isMesh&&child!==stem) vault.attach(child);
    merge(coin);
    return {m,coin,size,target:size,stackHeight,stem,labelValue,boost:0};
  });

  // Nickel inlays converge from the four meters into one junction.
  const paths=markets.map((m,i)=>{
    const x=2.625+(i-1.5)*1.082,z=.061+i*.155,l=.544+i*.155,end=1.68+i*.155,r=.159;
    // Constant-radius turns, always in currency order so adjacent traces never cross.
    const path=new T.CurvePath();
    const pt=(u,v)=>new T.Vector3(u,.123,v);
    function straight(a,b){path.add(new T.LineCurve3(a,b));}
    function bend(a,b,c){path.add(new T.QuadraticBezierCurve3(a,b,c));}
    straight(pt(x,-.42),pt(x,z-r));
    bend(pt(x,z-r),pt(x,z),pt(x-r,z));
    straight(pt(x-r,z),pt(l+r,z));
    bend(pt(l+r,z),pt(l,z),pt(l,z+r));
    straight(pt(l,z+r),pt(l,end-r));
    bend(pt(l,end-r),pt(l,end),pt(l-r,end));
    straight(pt(l-r,end),pt(-1.374,end));
    mesh(base,recess,new T.TubeGeometry(path,76,.044,8));
    const trace=mesh(base,m.spacer,new T.TubeGeometry(path,76,.018,8));trace.position.y=.032;
    const signal=ball(stage,m.strip,0,0,0,.079,.058,.079,13);
    return {path,signal};
  });
  const selector=group(stage,-1.402,.12,1.918);
  cylinder(selector,graphite,0,.155,0,.548,.613,.307,48);
  cylinder(selector,steel,0,.337,0,.546,.542,.095,48);
  cylinder(selector,carbon,0,.399,0,.457,.476,.049,48);
  const knob=group(selector);
  for(let i=0;i<32;i++){
    const a=i*TAU/32;
    box(knob,tin,.535*sin(a),.203,.535*cos(a),.032,.181,.047).rotation.y=a;
  }
  box(knob,marker,0,.432,-.308,.046,.023,.236);
  for(let i=0;i<4;i++){
    const a=(i-.5)*TAU/4;
    const stamp=box(selector,hardware,.645*sin(a),.023,.645*cos(a),.073,.018,.105);
    stamp.rotation.y=a;
  }
  const strip=group(stage,-3.381,.157,1.95);
  strip.rotation.x=-PI/2;
  body(strip,slate,0,0,0,2.284,1.294,.087,.04);
  body(strip,recess,0,0,.053,2.139,1.165,.049,.019);
  tx(strip,'Daily P&L',0,.316,.094,1.944,.43,C.paper,550);
  const week=group(strip);
  const cells=Array.from({length:7},(_,i)=>box(week,carbon,(i-3)*.287,-.204,.101,.211,.42,.054,.026,1));
  // Small printed signs keep the weekly strip readable without colour.
  const signs=Array.from({length:7},(_,i)=>{
    const item=group(week,(i-3)*.287,-.204,.133);
    const horizontal=box(item,white,0,0,0,.135,.026,.006);
    const vertical=box(item,carbon,0,0,.001,.026,.135,.006);
    return {item,horizontal,vertical};
  });
  shadow(stage,-1.374,.125,1.922,1.728,1.745,.813);

  // Shanghai gold (AU9999), included in the CNY basket in the source example.
  const ingots=group(stage,3.051,.122,2.012);
  shadow(stage,3.051,.126,2.012,4.366,2.069,.93);
  body(ingots,graphite,0,.109,0,3.493,.217,1.429,.085);
  body(ingots,recess,0,.222,0,3.297,.084,1.271,.041);
  const billets=[];
  const stamp=texture(376,208,c=>{
    c.textAlign='center';c.fillStyle=C.graphite;
    c.font='675 92px "Inter Tight",Arial';c.fillText('Au',188,97);
    c.font='620 60px "Inter Tight",Arial';c.fillText('99.99',188,167);
    c.strokeStyle=C.bronze;c.lineWidth=4;c.beginPath();c.roundRect(6,6,364,196,21);c.stroke();
  });
  for(let i=0;i<3;i++){
    const b=group(ingots,i<2?(i-.5)*1.521:.02,i<2?.263:.684,0);
    const g=new T.RoundedBoxGeometry(1.486,.423,1.025,3,.074);
    const pos=g.attributes.position;
    for(let v=0;v<pos.count;v++){
      const k=pos.getY(v)+.212;
      pos.setXYZ(v,pos.getX(v)*(1-.334*k),k,pos.getZ(v)*(1-.463*k));
    }
    g.computeVertexNormals();mesh(b,bullion,g);
    print(b,stamp,i===2?0:(i-.5)*.656,.433,0,i===2?1.094:.557,i===2?.591:.31).rotation.x=-PI/2;
    billets.push(b);
    for(const x of [-.46,.46])for(let j=-1;j<=1;j++){
      box(b,gilt,x+.055*j,.185,.48,.021,.161,.016).rotation.x=-.22;
    }
    merge(b);
    b.rotation.y=i===2?-.092:0;
  }
  // Pivot caps and leather-lined front feet. All fasteners are captive in
  // the plates, including those visible from behind the instrument.
  for(const s of [-1,1]){
    const x=s*2.285;
    hoop(deck,platinum,s*2.553,hubY,0,.36,.021,'x',44);
    hoop(deck,gilt,s*2.576,hubY,0,.284,.017,'x',44);
    collar(deck,platinum,s*2.411,hubY,0,.502,.19,'x',60,.022,.019);
    for(const f of [-1,1]){
      body(deck,stainless,x,1.525,.49*f,.253,1.78,.074,.034);
      body(deck,enamel,x,1.538,.523*f,.165,1.372,.046,.023);
      body(deck,platinum,x,.679,.573*f,.382,.322,.28,.056);
      body(deck,slate,x,.653,.582*f,.344,.256,.28,.048);
      for(const y of [.647,2.094]){
        screw(deck,platinum,carbon,x,y,(y<1?.732:.546)*f,.065,f===1?'z':'-z',y*f);
      }
    }
    for(let j=0;j<3;j++){
      body(deck,steel,x,.929+.086*j,.549,.193,.029,.027,.012);
    }
    for(const z of [-.566,.566])screw(deck,platinum,carbon,x*.829,.473,z,.086,'y',s*z);
  }
  // The stepped winding crown follows the instrument's selector.
  hoop(knob,platinum,0,.381,0,.483,.027,'y',48);
  hoop(knob,stainless,0,.424,0,.365,.012,'y',48);
  collar(knob,stainless,0,.205,0,.57,.174,'y',48,.022,.027);
  for(let j=0;j<28;j++){
    const a=j*TAU/28;
    box(selector,j%7?steel:gilt,.69*sin(a),.022,.69*cos(a),.019,.014,j%7?.055:.107).rotation.y=a;
  }
  for(const s of [-1,1]){
    for(const z of [-.505,.505])screw(strip,steel,carbon,1.026*s,z,.081,.036);
    body(ingots,stainless,s*1.61,.268,0,.142,.124,1.304,.052);
    for(const z of [-.508,.508])screw(ingots,platinum,graphite,s*1.607,.337,z,.046,'y');
    body(ingots,nickel,0,.253,s*.613,3.133,.092,.079,.033);
  }
  for (const assembly of [deck,strip,selector,vault,ingots]) {
    for (const o of Array.from(assembly.children)) {
      if (o.isMesh && !o.material.transparent) base.attach(o);
    }
  }
  for(const sub of [base,dial,back,selected,knob])merge(sub);
  const ray=new T.Raycaster(),point=new T.Vector3(),normal=new T.Vector3(),plane=new T.Plane();
  // Project the struck coins and date grid through the last rendered camera.
  // This also keeps the targets attached after the user orbits the model.
  function hoverCoin(x,y){
    let chosen=-1,distance=.109;
    stacks.forEach(({coin},i)=>{
      coin.getWorldPosition(point).project(camera);
      const dx=abs(point.x-x);
      if(dx<distance && y<point.y+.194 && y>-.393){distance=dx;chosen=i;}
    });
    return chosen;
  }
  function hoverDate(x,y){
    normal.set(0,0,1).transformDirection(back.matrixWorld);
    point.set(0,0,.451).applyMatrix4(back.matrixWorld);
    plane.setFromNormalAndCoplanarPoint(normal,point);
    ray.setFromCamera({x,y},camera);
    if(ray.ray.direction.dot(normal)>-.18||!ray.ray.intersectPlane(plane,point))return -1;
    back.worldToLocal(point);
    const col=round(point.x/square)+3,row=round((top-point.y)/square);
    if(col<0||col>6||row<0||row>4||(!row&&col<4))return -1;
    return row*7+col;
  }

  const views={
    home:[.259,.481,13.55,1.755,0,.052],
    currency:[.428,.427,13.304,1.751,.092,-.028],
    calendar:[.025,.554,7.683,2.738,-2.247,-.142]
  };
  let weekIndex=-1,fx=0,month=0,previous='',start=0,angle=TAU*invested/pool,display=-1;
  let revision=0,animating=true;
  // Rebuild only the five changing sectors. Shared metal materials stay alive.
  function syncPortfolio(){
    if(!live||live.rev===revision)return;
    revision=live.rev;
    // Keep the bullion tray empty when the last gold holding is sold.
    const grams=live.goldGrams??20;
    billets.forEach((bar,i)=>{bar.visible=grams>[0,5,15][i]});
    if(markets.every(m=>m.value===live.values[m.name]))return;
    for(const m of markets)m.value=live.values[m.name];
    invested=markets.reduce((v,m)=>v+m.value,0);
    for(const arc of arcs){
      forward.remove(arc);
      arc.traverse(o=>o.geometry?.dispose());
    }
    arcs=createGauge();
    display=-1;
    const max=Math.max(30600,...markets.map(m=>m.value));
    for(const stack of stacks){
      stack.labelValue();
      stack.target=2.87334*stack.m.value/max;
    }
  }
  const smooth=t=>t*t*(3-2*t);
  function update({time=0,overview=0,dt=.04,x=0,y=0,progress=0,near=false,still=false,action='home'}={}){
    syncPortfolio();
    const t=still?1.5:time,first=!previous;
    if(action!==previous||t<start||still){start=t;previous=action;}
    const elapsed=t-start;
    const active=action==='currency',reverse=action==='calendar',cursor=near&&!still;
    const ease=still||first?1:1-Math.exp(-dt*5.58);
    fx+=(+active-fx)*ease;month+=(+reverse-month)*ease;
    const roll=smooth(month);
    const hover=cursor&&!first&&!reverse?hoverCoin(x,y):-1;
    const selectedMarket=live?.currency?markets.findIndex(m=>m.name===live.currency):-1;
    // With a pinned reading the controls wake the model on the next edit.
    animating=elapsed<1.6||cursor||(!live||active&&selectedMarket<0||reverse&&!live.highlight);
    const focus=hover>=0?hover:selectedMarket>=0?selectedMarket:floor(elapsed*.425)%4;
    const inspect=active||hover!==-1;
    const index=inspect?focus+1:0;
    if(display!==index){display=index;digits(index)}
    const destination=inspect?markets[focus].angle:TAU*invested/pool;
    angle+=(destination-angle)*ease;
    pointer.rotation.z=-angle;
    swivel.rotation.x=-.349-.219*roll-PI*roll;
    // Reorient both graphical faces when the drum passes through edge-on.
    back.rotation.z=roll<.492?PI:0;
    forward.rotation.z=roll<.492?0:PI;
    knob.rotation.y=angle-.992+roll*PI;
    stacks.forEach((s,i)=>{
      if(s.target!==s.size){
        const diff=s.target-s.size;
        s.size=still||first||abs(diff)<.001?s.target:s.size+diff*ease;
        s.stackHeight(s.size);
      }
      const {m,coin,size}=s;
      const lift=+(inspect&&focus===i);
      s.boost+=(lift-s.boost)*ease;
      const on=smooth(s.boost);
      const tilt=still?0:.019*sin(t*1.41+.77*i);
      coin.position.set(0,.558+size+.191*on,-.001+.068*on);
      s.stem.scale.y=1+.369*on;
      s.stem.position.y=size+.357+.095*on;
      coin.rotation.x=-.582+.205*on+tilt;
      coin.rotation.y=.17-.225*fx+tilt;
      arcs[i].position.z=.108*on;
      m.spacer.emissiveIntensity=.32*on;
      m.strip.color.set(m.led).multiplyScalar(1-.39*fx*(1-on));
      const {path,signal}=paths[i];
      path.getPoint((.232*t+.223*i)%1,signal.position);signal.position.y+=.053;
      signal.scale.setScalar(.032+.021*on);
    });
    const cellIndex=cursor&&reverse&&roll>.985?hoverDate(x,y):-1;
    const k=cellIndex>=4?cellIndex:live?.highlight?live.day+3:4+(floor(elapsed*1.26)+13)%31;
    const row=reverse?floor(k/7):2;
    if(weekIndex!==row){
      weekIndex=row;
      cells.forEach((cell,i)=>{
        const d=dates[row*7+i],mark=signs[i];
        cell.material=d>0?up:d===0?carbon:down;
        mark.item.visible=!!d;
        mark.vertical.visible=d>0;mark.horizontal.material=d>0?carbon:white;
      });
    }
    selected.position.set((k%7-3)*square,top-floor(k/7)*square,0);
    compose(views,action,dt,still,x,progress,overview);
  }
  return {scene,camera,orbitCenter,animated:()=>animating,actions:[['pool','One pool'],['currency','Currencies'],['calendar','P&L calendar']],update};
};
