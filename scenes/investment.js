/* A reversible instrument for the site's One Pool prototype. No market data is fetched. */
window.MiniProjects.investment=function(T,Kit){
  'use strict';
  const C=Kit.palette;
  const kit=Kit.studio(T,{id:'investment',top:C.flax,enamel:C.slate,yaw:-.31,elevation:.413,span:13.32,target:1.77});
  const {scene,stage,camera,view,mat,flat,group,mesh,ball,box,cylinder,shadow,texture,print,merge}=kit;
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
  for(let j=0;j<100;j++){
    const a=j*TAU/100,big=j%5===0;
    const radius=big?1.881:1.923;
    if(j%10)box(dial,big?white:gray,sin(a)*radius,cos(a)*radius,.391,big?.027:.015,big?.132:.052,.014).rotation.z=-a;
  }
  const tickPlate=texture(1200,1200,(c,w)=>{
    c.translate(w/2,w/2);
    c.fillStyle=C.paper;c.font='520 31px "Inter Tight",Arial,sans-serif';
    c.textBaseline='middle';c.textAlign='center';
    for(let j=0;j<10;j++){
      c.save();c.rotate(TAU*j/10);c.translate(0,-w*.465);
      if(j>=3&&j<=7)c.rotate(PI);c.fillText(String(j*10),0,0);c.restore();
    }
  });
  print(dial,tickPlate,0,0,.409,3.983,3.983);
  for(let i=0;i<4;i++){
    const a=TAU*(i+.5)/4;
    const x=Math.sin(a)*1.894,y=Math.cos(a)*1.894;
    disk(dial,hardware,.4,.046,.049,22).position.set(x,y,.4);
    box(dial,carbon,x,y,.426,.062,.009,.004).rotation.z=.54;
  }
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
    mesh(arc,m.jacket,new T.ExtrudeGeometry(sector,{depth:.117,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:48}),0,0,.383);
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
  const digits=()=>[{name:'Invested',value:invested}, ...markets].map(m=>texture(512,512,(c,w,h)=>{
    const color=C.paper;
    c.textAlign='center'; c.fillStyle=C.silver;
    c.font='530 48px "Inter Tight",Arial';c.fillText('Sample pool',w/2,142);
    c.fillStyle=C.porcelain;c.font='590 142px "Inter Tight",Arial';c.fillText(pct(m.value),w/2,300,w-69);
    c.fillStyle=color;c.font='550 65px "Inter Tight",Arial';c.fillText(m.name,w/2,401);
  }));
  let readouts=digits();
  const readout=print(forward,readouts[0],0,0,.464,2.29,2.29);
  // Reverse face: same deterministic gain/loss calendar as the sample prototype.
  const down=mat(C.slate,.43,.18,{emissive:C.slate,emissiveIntensity:.16});
  const up=mat(C.silver,.45,.16);
  disk(back,face,.35,1.979,.079);
  ring(back,tin,.398,1.937,.018);
  tx(back,'Daily P&L',0,1.441,.414,2.161,.492);
  tx(back,'May 2026',0,-1.275,.414,1.62,.342);
  tx(back,'Sample',0,-1.582,.416,1.149,.225,C.fog,477);
  const square=.393, top=.697, dates=[];
  function day(i){
    const d=i-3;
    if (d<1||i%7>4) return 0;
    const val=Math.sin((2026*372+5*31+d)*12.9898)*43758.5453;
    return val-floor(val)>=.44?1:-1;
  }
  for(let i=0;i<35;i++){
    const dir=day(i),x=(i%7-3)*square,y=top-floor(i/7)*square;
    dates.push(dir);
    box(back,dir>0?up:dir<0?down:graphite,x,y,.422,.354,.354,.047,.023,1);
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
    box(selected,white,sign*square/2,0,.455,.027,square,.013);
    box(selected,white,0,sign*square/2,.455,square,.027,.013);
  }
  // Four currencies share the same physical scale. Each stack represents its
  // fraction of the sample pool. Unassigned cash is hatched on the dial.
  const vault=group(stage,2.625,0,-1.282);
  shadow(stage,2.571,.122,-1.235,5.347,3.02,.95);
  body(vault,graphite,0,.266,0,4.585,.294,2.036,.136);
  body(vault,tin,0,.408,0,4.497,.08,1.894,.039);
  body(vault,carbon,0,.484,0,4.426,.135,1.834,.067);
  const stacks=markets.map((m,i)=>{
    const x=(i-1.5)*1.082;
    const g=group(vault,x,.581,-.122);
    const count=round(m.value/2100),size=m.value/pool*9.39;
    const sleeve=group(g), coin=group(g);
    cylinder(g,steel,0,.02,0,.523,.544,.113,36);
    cylinder(g,recess,0,.087,0,.497,.507,.09,36);
    cylinder(g,m.strip,0,.129,0,.472,.511,.031,36);
    const rimmetal=nickel;
    for(let j=0;j<count;j++){
      const h=size/count,y=.135+(j+.5)*h;
      cylinder(sleeve,coinAlloy,0,y,0,.449,.449,h*.94,56);
      cylinder(sleeve,rimmetal,0,y+h*.422,0,.464,.464,h*.153,40);
      cylinder(sleeve,coinAlloy,0,y+h*.18,0,.455,.455,h*.09,52);
      // The reeding catches a new highlight as the viewer turns the stacks.
      for(let k=0;k<40;k++){
        const a=TAU*(k+.253*j)/40;
        box(sleeve,rimmetal,.447*sin(a),y-h*.099,.447*cos(a),.022,h*.59,.013).rotation.y=a;
      }
    }
    // A struck coin sits on the uppermost wafer with a reeded edge.
    const discMat=minted;
    const coinFace=tin;
    disk(coin,coinFace,0,.472,.122,48);
    disk(coin,discMat,.061,.429,.022,48);
    ring(coin,discMat,.051,.448,.031,48);
    ring(coin,coinFace,.079,.396,.011,48);
    ring(coin,discMat,-.049,.448,.026,48);
    for(let n=0;n<36;n++){
      const a=TAU*n/36;
      box(coin,discMat,.474*sin(a),.474*cos(a),0,.022,.015,.094).rotation.z=-a;
    }
    for(let n=0;n<32;n++){
      const a=TAU*n/32;
      ball(coin,coinFace,.354*sin(a),.354*cos(a),.076,.0095,.0095,.006,6);
    }
    tx(coin,m.mark,0,.005,.081,.603,m.name==='CNY'?.647:.444,C.midnight,740);
    const label=group(g,0,-.056,1.126);
    label.rotation.x=-.291;
    body(label,face,0,0,0,1.025,.49,.337,.069);
    box(label,m.strip,0,.179,.174,.779,.036,.013,.006,1);
    tx(label,m.name,0,-.044,.18,.787,.302,C.paper);
    // Sliding supports extend from a socket in the uppermost wafer.
    const stem=cylinder(g,tin,0,size+.353,-.127,.092,.127,.472,20);
    for (const child of [...g.children,...label.children]) if(child.isMesh&&child!==stem) vault.attach(child);
    merge(sleeve);merge(coin);
    return {m,coin,size,base:size,sleeve,stem,boost:0};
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
    print(b,stamp,0,.433,0,1.114,.591).rotation.x=-PI/2;
    b.rotation.y=i===2?-.092:0;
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

  let weekIndex=-1,fx=0,month=0,previous='',start=0,angle=TAU*invested/pool,display=0;
  let revision=0;
  // Rebuild only the five changing sectors. Shared metal materials stay alive.
  function syncPortfolio(){
    if(!live||live.rev===revision)return;
    revision=live.rev;
    if(markets.every(m=>m.value===live.values[m.name]))return;
    for(const m of markets)m.value=live.values[m.name];
    invested=markets.reduce((v,m)=>v+m.value,0);
    for(const arc of arcs){
      forward.remove(arc);
      arc.traverse(o=>o.geometry?.dispose());
    }
    arcs=createGauge();
    readouts.forEach(t=>t.dispose());
    readouts=digits();readout.material.map=readouts[display];
    const max=Math.max(30600,...markets.map(m=>m.value));
    for(const stack of stacks){
      const {sleeve,stem,base,m}=stack;
      const high=stack.size=2.87334*m.value/max;
      sleeve.visible=high>.001;
      sleeve.scale.y=Math.max(.001,high/base);
      sleeve.position.y=.135*(1-sleeve.scale.y);
      stem.position.y=.353+high;
    }
  }
  const smooth=t=>t*t*(3-2*t);
  function update({time=0,dt=.04,x=0,y=0,progress=0,near=false,still=false,action='home'}={}){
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
    const focus=hover>=0?hover:selectedMarket>=0?selectedMarket:floor(elapsed*.425)%4;
    const inspect=active||hover!==-1;
    const index=inspect?focus+1:0;
    if(display!==index){display=index;readout.material.map=readouts[index];}
    const destination=inspect?markets[focus].angle:TAU*invested/pool;
    angle+=(destination-angle)*ease;
    pointer.rotation.z=-angle;
    swivel.rotation.x=-.349-.219*roll-PI*roll;
    // Reorient both graphical faces when the drum passes through edge-on.
    back.rotation.z=roll<.492?PI:0;
    forward.rotation.z=roll<.492?0:PI;
    knob.rotation.y=angle-.992+roll*PI;
    stacks.forEach(({m,coin,size},i)=>{
      const s=stacks[i];
      const lift=+(inspect&&focus===i);
      s.boost+=(lift-s.boost)*ease;
      const on=smooth(s.boost);
      const tilt=still?0:.033*sin(t*1.91+.77*i);
      coin.position.set(0,.439+size+.245*on+tilt,.042+.109*on);
      coin.rotation.x=-.622+.29*on+tilt;
      coin.rotation.y=-.165+.21*fx+tilt;
      arcs[i].position.z=.108*on;
      m.spacer.emissiveIntensity=.32*on;
      m.strip.color.set(m.led).multiplyScalar(1-.39*fx*(1-on));
      const {path,signal}=paths[i];
      path.getPoint((.232*t+.223*i)%1,signal.position);signal.position.y+=.088;
      signal.scale.setScalar(.055+.029*on);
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
    view({x,progress,yaw:.291-.33*fx-.321*roll,elevation:.441+.115*fx+.042*roll,
      span:13.4-.052*fx-.408*roll,target:1.739-.161*fx+.045*roll});
  }
  function dispose(){
    for(const map of readouts)if(map!==readout.material.map)map.dispose();
  }
  return {scene,camera,dispose,actions:[['pool','One pool'],['currency','Currencies'],['calendar','P&L calendar']],update};
};
