/* The 8 am research desk. All papers below are from the existing sample prototype. */
window.MiniProjects.gyn = function(T, Kit) {
  'use strict';
  const C=Kit.palette;
  const kit = Kit.studio(T,{id:'gyn',top:C.flax,enamel:C.slate,yaw:-.35,elevation:.43,span:12.9,target:1.83});
  const {stage,scene,camera,group,mesh,mat,flat,box,ball,cylinder,tube,texture,print,shadow,merge,collar,screw,hoop,compose,orbitCenter} = kit;
  const pi = Math.PI, {cos,sin}=Math;
  // Bleached ash, linen and a single family of ink on the three tabs.
  const nickel=mat(C.fog,.35,.71,{envMapIntensity:.72});
  const pewter=mat(C.lead,.355,.62),trim=mat(C.ash,.31,.72,{envMapIntensity:.79});
  const rim=mat(C.bronze,.295,.71,{envMapIntensity:.8});
  const enamel=Kit.surface(mat(C.flax,.41,.21),'lacquer');
  const cabinet=Kit.surface(mat(C.flax,.48,.064),'wood');
  const leather=Kit.surface(mat(C.lead,.61,.06,{envMapIntensity:.88}),'leather');
  const black=mat(C.midnight,.312,.25), inset=mat(C.graphite,.57,.10);
  const front=Kit.surface(mat(C.pearl,.42,.12),'lacquer');
  const linen=Kit.surface(mat(C.porcelain,.75,.02),'paper');
  const edge=Kit.surface(mat(C.flax,.74,.02),'paper');
  const grip=Kit.surface(mat(C.graphite,.33,.14),'wood');
  const barrel=Kit.surface(mat(C.midnight,.23,.17),'lacquer');
  const stitch=mat(C.alloy,.62,.06);
  const gradeInk=[C.slate,C.steel,C.fog],gradeType=[C.porcelain,C.porcelain,C.ink];
  const desk=group(), rack=group(stage,-3.29,0,0), board=group(stage,1.46,2.25,-.22);
  const bevel=(node,m,x,y,z,w,h,d,r)=>box(node,m,x,y,z,w,h,d,r,2);
  const disc=(g,m,x,y,z,r,h,k=28)=>{
    const d=cylinder(g,m,x,y,z,r,r,h,k); d.rotation.x=pi/2;return d;
  };
  const across=(g,m,x,y,z,r,h,k=24)=>{
    const d=cylinder(g,m,x,y,z,r,r,h,k); d.rotation.z=pi/2;return d;
  };
  function ring(g,m,r,t,z,steps=70){
    return mesh(g,m,new T.TorusGeometry(r,t,10,steps),0,0,z);
  }
  // The stitched leather writing pad drops into a shallow nickel tray.
  bevel(desk,pewter,0,.022,0,9.88,.046,5.86,.022);
  bevel(desk,inset,0,.043,0,9.8,.044,5.78,.021);
  bevel(desk,leather,0,.063,0,9.58,.036,5.56,.017);
  for(const x of [-4.73,4.73])for(const z of [-2.7,2.7]){
    cylinder(desk,nickel,x,.087,z,.065,.069,.018,18);
    box(desk,pewter,x,.1,z,.084,.009,.012).rotation.y=.42;
  }
  for(const side of [-1,1]){
    for(let i=-34;i<=34;i++)box(desk,stitch,.13*i,.082,side*2.635,.079,.004,.014);
    for(let i=-19;i<=19;i++)box(desk,stitch,side*4.569,.082,.13*i,.013,.004,.079);
  }
  shadow(stage,-3.29,.089,.06,4.3,6.3,.95);
  shadow(stage,1.4,.089,-.2,8.3,5.8,.79);
  shadow(stage,1.4,.09,1.52,6.9,1.85,.65);
  for(const x of [-.76,3.68])shadow(stage,x,.09,1.5,1.456,1.497,.64);
  // Rack hinges are on the same axis as the card cradle.
  const file=group(rack,0,0,.59);
  bevel(rack,cabinet,0,.269,0,2.76,.37,4.69,.12);
  bevel(rack,nickel,0,.315,0,2.785,.072,4.71,.034);
  bevel(rack,inset,0,.462,.58,2.4,.26,3.16,.1);
  bevel(rack,cabinet,0,1.528,-1.371,2.65,2.36,1.52,.148);
  bevel(rack,nickel,0,2.501,-1.371,2.686,.099,1.556,.049);
  for (const x of [-1.33,1.33]) for (let i=0;i<6;i++) {
    box(rack,inset,x,1.51+i*.116,-1.43,.024,.05,.892,.011,1);
  }
  for(const side of [-1,1]){
    const x=side*1.24;
    bevel(rack,cabinet,x,.836,.695,.228,1.097,3.21,.095);
    bevel(rack,nickel,x,1.36,.695,.17,.066,3.13,.029);
    for(const z of [-.184,1.58]){
      const screw=across(rack,nickel,x*1.1,1.008,z,.098,.056);screw.name='Nickel pivot';
      across(rack,black,x*1.125,1.008,z,.043,.012);
    }
  }
  bevel(rack,front,0,.847,2.225,2.57,1.077,.164,.067);
  bevel(rack,nickel,0,.872,2.321,1.626,.53,.059,.026);
  bevel(rack,inset,0,.873,2.358,1.436,.379,.034,.015);
  print(rack,texture(460,112,c=>{
    c.font='600 72px "Inter Tight",sans-serif';c.textAlign='center';c.fillStyle=C.porcelain;
    c.fillText('Papers',230,81);
  }),0,.883,2.381,1.397,.34);
  for(const x of [-1.009,1.009])disc(rack,trim,x,.85,2.313,.061,.059);
  const grades=['A','B','C'];
  const covers=gradeInk.map(colour=>Kit.surface(mat(colour,.56,.025),'paper'));
  const labels=[];
  function countLabel(map,i,n){
    if(map.userData.count===n)return;
    const c=map.image.getContext('2d');
    c.clearRect(0,0,450,112);
    c.fillStyle=C.graphite;c.font='570 64px "Inter Tight",Arial';
    c.fillText(n===1?'1 paper':n+' papers',22,77);
    c.fillStyle=gradeInk[i];
    for(let j=0;j<=i;j++)c.fillRect(402-j*23,34,12,43);
    map.userData.count=n;map.needsUpdate=true;
  }
  const files=grades.map((g,i)=>{
    const f=group(file,0,.493,.923-i*.78);
    const ink=covers[i];
    const x=(i-1)*.664;
    bevel(f,edge,0,.682,-.13,2.087,1.365,.336,.047);
    for(let k=0;k<7;k++)box(f,k%2?edge:linen,0,.714+(k%3)*.015,-.312+.045*k,2.073,1.394,.032);
    bevel(f,ink,0,.709,.072,2.17,1.43,.097,.048);
    bevel(f,ink,x,1.64,.072,.66,.765,.097,.047);
    print(f,texture(132,132,c=>{
      c.font='bold 111px Georgia,serif';c.textAlign='center';c.fillStyle=gradeType[i];c.fillText(g,66,106);
    }),x,1.705,.126,.596,.596);
    const slip=group(f,0,1.249,.134);
    box(slip,linen,0,-.227,0,1.88,.478,.012);
    const label=texture(450,112,()=>{});
    labels.push(label);countLabel(label,i,3-i);
    print(slip,label,0,-.228,.01,1.854,.457);
    merge(f);return f;
  });
  // Each split flap has two printed faces on one horizontal spindle.
  // The stack underneath already carries the next upper half.
  const clock=group(rack,0,3.236,-1.359);clock.rotation.x=-.186;
  const shroud=mat(C.denim,.32,.21),ceramic=Kit.surface(mat(C.pearl,.319,.18),'porcelain');
  const polished=mat(C.silver,.182,.83,{envMapIntensity:1.07});
  const barrelBlue=mat(C.slate,.335,.38),leadType=mat(C.graphite,.514,.16);
  bevel(clock,ceramic,0,0,0,2.893,1.527,1.536,.268);
  bevel(clock,pewter,0,0,.06,2.838,1.463,1.496,.253);
  bevel(clock,black,0,0,.228,2.777,1.407,1.207,.227);
  bevel(clock,inset,0,0,.821,2.57,1.181,.063,.03);
  bevel(clock,black,0,0,-.72,2.58,1.235,.144,.068);
  for(const s of [-1,1]){
    across(clock,black,s*1.44,0,-.058,.305,.082);
    across(clock,rim,s*1.505,0,-.058,.269,.128);
    across(clock,nickel,s*1.548,0,-.058,.233,.194);
    across(clock,pewter,s*1.645,0,-.058,.192,.046);
    collar(clock,polished,s*1.592,0,-.058,.233,.115,'x',32,.021,.016);
    screw(clock,trim,black,s*1.669,0,-.058,.101,s>0?'x':'-x',1.18);
    for(const y of [-.532,.532])screw(clock,trim,black,s*1.287,y,.833,.037,'z',.69*s);
    bevel(clock,nickel,s*.904,.781,-.081,.311,.092,.225,.031);
    bevel(clock,barrelBlue,s*.904,.848,-.081,.268,.062,.18,.027);
  }
  for(let i=-11;i<=11;i++)bevel(clock,pewter,.091*i,0,-.798,.036,.638,.019,.008);
  for(let i=-7;i<=7;i++)box(clock,pewter,.083*i,.766,-.152,.032,.007,.442);
  // The clock and file stand meet on a foot, behind the index tabs.
  bevel(rack,shroud,0,2.566,-1.37,2.412,.227,1.52,.09);
  bevel(rack,trim,0,2.652,-1.37,2.425,.036,1.54,.017);
  const flapSheet=texture(1440,420,(c,w,h)=>{
    c.textAlign='center';c.font='600 373px "Inter Tight",Arial';
    for(let i=0;i<6;i++){
      for(const half of [0,1]){
        const y=half*210;
        const grad=c.createLinearGradient(0,y,0,y+207);
        grad.addColorStop(0,half?C.midnight:C.graphite);
        grad.addColorStop(.34,half?C.graphite:C.denim);
        grad.addColorStop(1,half?C.midnight:C.midnight);
        c.fillStyle=grad;c.beginPath();c.roundRect(i*240+5,y+5,230,200,14);c.fill();
      }
      c.fillStyle=C.porcelain;c.fillText('078591'[i],i*240+120,347,205);
      c.fillStyle=C.ink;c.fillRect(i*240,207,240,6);
    }
  });
  const flapStock=flat(0xffffff,{map:flapSheet,transparent:true,depthWrite:false,side:T.DoubleSide});
  const leaves=[];
  function leaf(parent,upper,z,number){
    const geo=new T.PlaneGeometry(.579,.528),uv=geo.attributes.uv;
    for(let j=0;j<4;j++)uv.setXY(j,(number+uv.getX(j))/6,(Number(upper)+uv.getY(j))/2);
    return mesh(parent,flapStock,geo,0,upper?.264:-.264,z);
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.591+(i<2?-.066:.066);
    const frame=group(clock,x,0,.883);
    bevel(clock,black,x,0,.858,.576,1.042,.049,.024);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)box(clock,j===1?shroud:black,x,s*(.536+.014*j),.856-j*.022,.524,.018,.026);
      bevel(clock,trim,x+s*.278,0,.901,.029,.124,.041,.014);
    }
    const old=[0,1,3,4][i],next=[0,2,0,0][i];
    leaf(frame,true,.009,next);
    const bottom=leaf(frame,false,.009,old);
    if(!i)continue;
    const movable=group(frame);
    const face=leaf(movable,true,.018,old);
    const reverse=leaf(movable,false,-.018,next);
    reverse.position.y=.264;reverse.rotation.x=pi;
    const edge=box(movable,leadType,0,.262,0,.53,.511,.027,.011,1);
    leaves.push({movable,bottom,face,reverse,edge,lower:leaf(frame,false,.012,next),delay:(3-i)*.087});
  }
  const dots=flat(C.porcelain);
  for(const y of [-.139,.139])disc(clock,dots,0,y,.916,.038,.021,16);
  function flip(t,still){
    for(const {movable,bottom,face,reverse,edge,lower,delay} of leaves){
      const f=still?1:Math.max(0,Math.min(1,(t-.38-delay)/.454));
      const phase=f*f*(1.4-.4*f);
      movable.rotation.x=pi*phase;
      movable.visible=f<1;bottom.visible=f<1;lower.visible=f===1;
      face.visible=phase<.5;reverse.visible=!face.visible;
      edge.visible=phase>.04&&phase<.96;
    }
  }
  // A two-legged easel holds a stack of offset paper.
  board.rotation.x=-.683;
  for(const sign of [-1,1]){
    const s=group(desk,1.46+sign*2.22,0,0);
    bevel(s,cabinet,0,.16,-.079,.604,.16,4.04,.073);
    bevel(s,nickel,0,.254,1.52,.616,.13,.452,.064);
    tube(s,pewter,[[0,.21,-1.857],[0,.622,-1.731],[0,3.44,-1.58]],.156,16,16);
    tube(s,nickel,[[0,.21,1.582],[0,.316,1.541],[0,.658,1.151]],.11,12,14);
    across(s,nickel,0,3.423,-1.576,.222,.504);
    across(s,black,0,3.423,-1.576,.133,.515);
    merge(s);
  }
  bevel(board,cabinet,0,0,-.177,6.195,4.814,.313,.144);
  bevel(board,nickel,0,0,-.067,6.181,4.801,.078,.037);
  bevel(board,inset,0,0,-.011,6.036,4.71,.105,.046);
  bevel(board,edge,0,0,.139,5.766,4.426,.213,.043);
  for(let i=0;i<5;i++){
    const sheet=box(board,i%2?edge:linen,-.012*i+.028,.014*i-.036,.229+i*.027,5.754,4.411,.026,.012,1);
    sheet.rotation.z=(i-2)*.006;
  }
  // Recessed wood core and a fold-flat retainer on the reverse.
  bevel(board,pewter,0,0,-.329,5.817,4.438,.044,.021);
  bevel(board,leather,0,0,-.355,5.748,4.365,.036,.017);
  for(const x of [-2.651,2.651])for(const y of [-1.912,1.912]){
    disc(board,nickel,x,y,-.387,.078,.037);
    box(board,inset,x,y,-.407,.103,.017,.006).rotation.z=.66;
  }
  for(const x of [-2.216,2.216])bevel(board,nickel,x,1.161,-.412,.639,.624,.12,.055);
  bevel(rack,inset,0,1.355,-2.137,2.164,1.812,.067,.031);
  bevel(rack,cabinet,0,1.355,-2.184,2.078,1.725,.074,.034);
  for(const x of [-.914,.914])for(const h of [.657,2.055])disc(rack,nickel,x,h,-2.23,.049,.04);
  for(let i=0;i<9;i++)bevel(rack,inset,(i-4)*.177,1.383,-2.226,.074,.729,.023,.01);
  const clip=group(board,0,2.247,.328);
  bevel(clip,nickel,0,-.062,.044,1.7,.313,.124,.056);
  bevel(clip,pewter,0,.082,-.066,1.724,.217,.343,.068);
  across(clip,trim,0,.192,-.024,.096,1.726);
  across(clip,nickel,0,.192,-.024,.114,1.016);
  tube(clip,nickel,[[-.545,.174,0],[-.511,.55,0],[-.289,.615,0],[.289,.615,0],[.511,.55,0],[.545,.174,0]],.045,34,10);
  for(const x of [-.617,.617])disc(clip,pewter,x,-.064,.119,.056,.028);
  const PWIDTH=5.75,PHEIGHT=4.407;
  const brief=window.Studio?.state.brief;
  // The board and the sample reader use the same catalogue order.
  const subjects=[
    [0,'Endometriosis care','Guideline','Version comparison'],
    [0,'Ovulation induction','Randomised trial','Top general · Q1'],
    [0,'Self-sampling for HPV','Cohort','Ob-Gyn · Q1'],
    [1,'Implantation failure','Review','Ob-Gyn · Q1'],
    [1,'Sleep in shift workers','Cohort','Crosscut · Q1'],
    [2,'Adenomyosis markers','Basic research','Crosscut · Q2']
  ];
  function paintPaper(mode,c,w,h){
      const {ink,slate,porcelain:paper,lead:muted}=C;
      const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
      const txt=(s,x,y,font,color=ink)=>{
        c.fillStyle=color;c.font=font;c.fillText(s,x,y);
      };
      const heading=size=>'bold '+size+'px Georgia,"Times New Roman",serif';
      const ui=size=>'540 '+size+'px "Inter Tight","PingFang SC",sans-serif';
      const flag=(i,x,y,r)=>{
        rect(x,y,r,r,gradeInk[i]);
        c.textAlign='center';txt(grades[i],x+r/2,y+r*.768,heading(r*.747),gradeType[i]);c.textAlign='left';
      };
      const wash=c.createLinearGradient(0,0,w*.78,h);wash.addColorStop(0,C.porcelain);wash.addColorStop(.7,paper);wash.addColorStop(1,C.paper);
      rect(0,0,w,h,wash);
      txt('Gynaecology',201,82,ui(38),slate);
      c.textAlign='right';txt(mode===2?'Sample':'Sample papers',mode===2?1100:1318,82,ui(34),muted);c.textAlign='left';
      txt(['Daily Academic Brief','Grade index','Reading card'][mode],56,235,heading(mode?139:115));
      rect(62,267,1256,6,ink);rect(62,279,1256,2,ink);
      if(mode===0){
        // An original stippled plate sits beneath the articulated loupe.
        // It is a decorative cell study, independent of the sample papers.
        const titles=['HPV self-sampling','Shift work and sleep','Adenomyosis'];
        const notes=['Cohort   /   Ob-Gyn      ·    Q1','Cohort   /   Crosscut   ·    Q1','Basic research           ·    Q2'];
        for(let i=0;i<3;i++){
          const v=338+220*i;
          flag(i,67,v,122);
          txt(titles[i],222,v+54,ui(56));txt(notes[i],224,v+109,ui(35),muted);
          if(i<2)rect(64,v+173,668,2,C.fog);
        }
        rect(769,316,2,638,C.fog);
        rect(64,976,1252,3,ink);
        c.save();c.translate(1024,662);
        let seed=2917;
        const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        function loop(x,y,r,w,stroke,fill){
          c.beginPath();c.arc(x,y,r,0,pi*2);
          if(fill){c.fillStyle=fill;c.fill()}
          if(w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
        }
        const hatch=(x,y,r,depth,seed)=>{
          loop(x,y,r,1.43,muted,paper);
          for(let j=0;j<depth;j++){
            const a=j*2.399+seed,d=r*Math.sqrt((j+.38)/depth);
            loop(x+cos(a)*d,y+sin(a)*d,.46+rand()*.86,0,null,slate);
          }
        };
        loop(0,0,207,1.45,muted);
        for(let i=0;i<113;i++){
          const a=i*pi*2/113; c.save();c.rotate(a);
          c.fillStyle=slate;c.fillRect(204,-.73,i%4===0?15:6,1.46);c.restore();
        }
        for(let k=0;k<38;k++){
          const a=k*pi*2/38;
          hatch(cos(a)*169,sin(a)*169,10+rand()*7,49,k);
        }
        loop(0,0,147,3,slate,C.silver);loop(0,0,137,1.8,slate,C.paper);
        for(let j=0;j<1307;j++){
          const a=j*2.399,d=135*Math.sqrt(rand());
          loop(cos(a)*d,sin(a)*d,.55+rand()*.97,0,null,muted);
        }
        for(const [x,y,r]of [[-28,-51,57],[58,-23,36],[-57,46,44],[38,57,52]]){
          hatch(x,y,r,420,x);loop(x-6,y-5,r*.58,2.4,muted,C.fog);
          loop(x-8,y-5,r*.38,2.2,slate,C.slate);loop(x-12,y-11,r*.096,0,null,paper);
        }
        c.restore();
      } else if(mode===1){
        const count=brief?.counts??[3,2,1];
        for(let i=0;i<3;i++){
          const v=336+i*221;
          flag(i,67,v,150);txt(String(count[i]),281,v+101,ui(89));
          for(let j=0;j<count[i];j++)rect(487+259*j,v+24,240,112,gradeInk[i]);
        }
      } else if(brief){
        const doc=subjects[brief.index];
        if(!doc){txt('No papers selected',66,591,heading(78));return}
        const [grade,title,study,category]=doc;
        flag(grade,65,323,105);txt(title,218,403,heading(74));
        const rows=[['Study type','研究类型',study],['Category','分类',category],['Reading list','阅读清单',brief.saved?'Saved':'Not saved']];
        for(let i=0;i<rows.length;i++){
          const y=465+i*137;
          rect(62,y,1256,2,C.fog);
          txt(rows[i][0],68,y+57,ui(44));txt(rows[i][1],68,y+107,ui(33),muted);
          txt(rows[i][2],628,y+88,ui(52));
        }
        rect(62,885,1256,119,slate);txt('TCM transfer     中医学迁移分析',93,963,ui(47),paper);
      } else {
        flag(0,65,323,105);
        txt('Self-sampling for HPV',218,405,heading(74));
        const rows=[['Core question','核心问题','Does a mailed kit improve access?'],['Design','研究设计','A registry-linked cohort'],['Limitation','局限性','Local capacity for follow-up']];
        for(let i=0;i<rows.length;i++){
          const v=465+i*137;
          rect(62,v,1256,2,C.fog);
          txt(rows[i][0],68,v+57,ui(44));txt(rows[i][1],68,v+107,ui(33),muted);
          txt(rows[i][2],413,v+88,ui(48));
        }
        rect(62,885,1256,119,slate);txt('TCM transfer     中医学迁移分析',93,963,ui(47),paper);
      }
  }
  // One paper texture is shared by the board and the loupe.
  const paper=texture(1380,1058,(c,w,h)=>paintPaper(0,c,w,h));
  let version=brief?.version;

  const printStock=Kit.surface(mat(C.silver,.81,.01,{map:paper}),'paper');
  mesh(board,printStock,new T.PlaneGeometry(PWIDTH,PHEIGHT),0,0,.356);
  // A spring-loaded hinge folds the hand lens to the side when reading.
  // Its optical centre stays over the same point of the plate as it moves.
  const hinge=group(board,3.007,-.556,.612);
  const arm=group(hinge);
  const lens=group(arm,-1.611,0,0),R=1.048;
  const shadowLens=shadow(board,1.396,-.565,.366,3.221,3.257,.53);
  shadowLens.rotation.x=0;
  for(const s of [-1,1]){
    bevel(board,pewter,3.006,-.556+s*.293,.331,.327,.251,.636,.084);
    screw(board,polished,black,3.036,-.556+s*.289,.657,.075);
    cylinder(hinge,nickel,0,s*.326,0,.128,.128,.27,28);
    cylinder(hinge,rim,0,s*.216,0,.154,.154,.03,30);
  }
  cylinder(hinge,black,0,0,0,.131,.131,.425,28);
  cylinder(hinge,rim,0,.505,0,.148,.148,.113,24);
  collar(hinge,polished,0,.505,0,.148,.09,'y',20,.011,.014);
  screw(hinge,nickel,black,0,.565,0,.085,'y');
  const glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{lift:{value:0},sheet:{value:paper},pos:{value:new T.Vector2()},span:{value:new T.Vector2(R/PWIDTH,R/PHEIGHT)}},
    vertexShader:'varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
    varying vec2 st;
    uniform vec2 pos,span;
    uniform float lift;
    uniform sampler2D sheet;
    void main(){
      float r=dot(st,st);
      vec2 q=pos+span*st*(.564+.097*r+.145*r*r);
      vec3 c=texture2D(sheet,q).rgb;
      float shade=smoothstep(.63,1.,r);
      c=mix(c,c*vec3(.43,.51,.53),shade*.84);
      float rim=1.-smoothstep(.005,.031,abs(r-.875));
      c+=vec3(.14,.15,.15)*rim*(.55+.4*st.y);
      float reflection=smoothstep(.51,.67,st.y-.39*st.x)*(1.-smoothstep(.75,.846,st.y-.33*st.x));
      c+=vec3(.098,.11,.122)*reflection;
      float glare=1.-smoothstep(.01,.125,abs(st.x-.56*st.y+.73));
      c+=vec3(.10,.16,.18)*glare*smoothstep(.38,.96,r);
      c=mix(c,vec3(.35,.51,.64)+.36*vec3(reflection)+.22*pow(r,6.),lift);
      gl_FragColor=vec4(c,1.-lift*(.876-.24*shade-.21*reflection));
      #include <colorspace_fragment>
    }`
  });
  mesh(lens,glass,new T.CircleGeometry(R,80),0,0,.026);
  const bezel=mesh(lens,rim,new T.CylinderGeometry(R+.055,R+.055,.167,80,1,true),0,0,0);
  bezel.rotation.x=pi/2;bezel.material.side=T.DoubleSide;
  ring(lens,rim,R+.046,.053,.086);ring(lens,polished,R+.045,.044,-.083);
  ring(lens,black,R-.009,.03,.038);ring(lens,polished,R-.043,.01,.062);
  collar(lens,nickel,0,0,0,R+.057,.085,'z',104,.013,.022);
  across(arm,pewter,-.322,0,0,.109,.485);
  across(arm,barrel,-.303,0,0,.131,.288);
  for(const x of [-.444,-.387,-.165])across(arm,polished,x,0,0,.137,.024);
  across(arm,rim,-.506,0,0,.128,.12);
  const rimScale=texture(640,640,(c,w,h)=>{
    c.translate(w/2,h/2);
    for(let i=0;i<96;i++){
      c.rotate(pi/48);
      const l=i%4===0?23:10;
      c.fillStyle=i%4===0?C.graphite:C.slate;c.fillRect(-1,301-l,2,l);
    }
    c.beginPath();c.lineWidth=5;c.strokeStyle=C.porcelain;
    c.arc(0,0,288,-2.975,-1.515);c.stroke();
  });
  const graduations=print(lens,rimScale,0,0,.077,R*2,R*2);
  // Small fountain pen stored in the shallow channel at the front edge.
  // Two saddles under the pen keep its axis level with the cap.
  for(const x of [0,2.86]){
    bevel(desk,grip,x,.116,2.292,.238,.066,.59,.032);
    for(const dz of [-.21,.21])bevel(desk,nickel,x,.165,2.292+dz,.205,.127,.098,.041);
  }
  const pen=group(stage,1.32,.301,2.292);
  shadow(stage,1.3,.087,2.319,6.1,.704,.744);
  across(pen,black,-.453,0,0,.105,3.31);
  across(pen,barrel,1.323,0,0,.165,1.898);
  for(const x of [.376,.515,2.181])across(pen,rim,x,0,0,.172,.048);
  ball(pen,barrel,2.269,0,0,.157,.162,.162);
  tube(pen,nickel,[[2.113,.143,.044],[2.043,.212,.079],[1.277,.203,.07],[.972,.174,.079]],.032,18);
  for(const x of [-1.837,-1.756])across(pen,nickel,x,0,0,.112,.043);
  for(let i=0;i<11;i++)across(pen,inset,-1.644+i*.044,0,0,.11,.017);
  const nib=cylinder(pen,rim,-2.32,0,0,.019,.108,.47,13);nib.rotation.z=pi/2;nib.scale.z=.574;
  tube(pen,inset,[[-2.509,.018,0],[-2.379,.055,0],[-2.267,.079,0]],.006,6,5);
  ball(pen,black,-2.269,.08,0,.019,.009,.017,10);
  // Paper stock, adjustable guides, retaining springs and inked page edges.
  const markers=[];
  for(let i=0;i<3;i++){
    const f=files[i];
    for(const s of [-1,1]){
      const x=s*.921;
      bevel(f,nickel,x,.858,.133,.173,.077,.022,.011);
      screw(f,trim,pewter,x,.858,.151,.032);
      if(s===1)for(let n=0;n<4;n++)box(f,edge,0,1.41+.009*n,-.11-.058*n,2.066,.011,.034);
    }
    const pin=group(f,(i-1)*.664,1.51,.132);
    blockPin(pin);
    markers.push(pin);merge(f);
  }
  function blockPin(p){
    bevel(p,rim,0,0,0,.397,.052,.037,.024);
    bevel(p,linen,0,.015,.018,.356,.015,.012,.006);
  }
  for(const s of [-1,1]){
    const x=1.235*s;
    bevel(rack,pewter,x,1.404,.717,.105,.045,2.944,.021);
    for(let i=0;i<20;i++){
      box(rack,nickel,x,1.43,-.541+i*.133,i%5===0?.092:.046,.009,.012);
    }
    bevel(rack,black,x,1.428,.52,.142,.047,.305,.023);
    bevel(rack,rim,x,1.463,.518,.114,.047,.199,.023);
    for(let i=0;i<4;i++)box(rack,pewter,x,1.493,.447+.045*i,.093,.01,.015);
    for(let j=0;j<5;j++)bevel(rack,pewter,x*1.101,.763,.996+.097*j,.018,.586,.03,.009);
    screw(rack,trim,inset,s*1.013,.85,2.354,.063,'z',s*.718);
    for(let j=0;j<6;j++)across(clip,pewter,s*(.46+.052*j),.192,-.024,.126,.026);
    for(const x of [-2.18,2.18]){
      const l=group(board,x,s*2.31,.075);
      bevel(l,trim,0,0,.012,.792,.093,.049,.02);
      for(const e of [-1,1])screw(l,polished,black,e*.324,0,.047,.032,'z',s*.613);
      merge(l);
    }
  }
  bevel(rack,trim,0,.478,2.331,1.157,.084,.166,.032);
  for(const s of [-1,1])disc(rack,nickel,s*.557,.481,2.346,.069,.139);
  hoop(pen,polished,-2.071,0,0,.118,.019,'x',23);
  collar(pen,trim,-1.861,0,0,.107,.112,'x',26,.008,.01);
  hoop(pen,trim,2.239,0,0,.166,.014,'x',30);
  // A pair of bent steel page clips embraces the side of the backing stack.
  for(const yy of [-2.116,1.93]){
    tube(board,polished,[[-2.49,yy-.077,.38],[-2.802,yy-.077,.38],[-2.917,yy-.034,.334],[-2.913,yy+.075,.135],[-2.819,yy+.087,.045],[-2.471,yy+.087,.045]],.019,17,6);
    tube(board,rim,[[-2.82,yy-.078,.38],[-2.207,yy-.077,.38],[-2.146,yy,.38],[-2.213,yy+.065,.38],[-2.738,yy+.064,.38]],.014,21,6);
  }
  // Only static subassemblies are batched. The lens, paper, and three tabs
  // can move independently without replacing anything in the scene graph.
  for(const unit of [clip,desk,pen,clock,rack,board,hinge,arm,lens])merge(unit);
  const baffle=flat(C.slate);
  const gradeMarker=group(board,2.232,2.072,.396);
  const ribbon=new T.Shape();
  ribbon.moveTo(-.216,.214);ribbon.lineTo(.216,.214);ribbon.lineTo(.216,-.58);
  ribbon.lineTo(0,-.416);ribbon.lineTo(-.216,-.58);ribbon.closePath();
  mesh(gradeMarker,baffle,new T.ShapeGeometry(ribbon));
  print(gradeMarker,texture(128,128,c=>{
    c.fillStyle=C.porcelain;c.textAlign='center';c.font='95px Arial';c.fillText('★',64,99);
  }),0,-.112,.008,.424,.424);
  const views={
    home:[-.33,.443,13.22,1.844,0,.08],
    grades:[-.204,.421,12.859,1.835,-.042,-.036],
    reading:[-.075,.621,9.226,2.54,1.55,.027]
  };
  let g=0,read=0,last=0,animating=true;
  function update({time=0,overview=0,dt=.04,x=0,y=0,near=false,still=false,progress=0,action='home'}={}){
    const t=still?1.55:time;
    const next=action==='grades'?1:action==='reading'?2:0;
    const damp=!dt||still?1:1-Math.exp(-dt*5.4);
    g+=(+(next===1)-g)*damp;read+=(+(next===2)-read)*damp;
    if(next!==last||next&&version!==brief?.version){
      const c=paper.image.getContext('2d');
      c.save();paintPaper(next,c,paper.image.width,paper.image.height);c.restore();
      paper.needsUpdate=true;
      version=brief?.version;last=next;
    }
    animating=t<1.3||(!next&&near)||Math.abs(g-+(next===1))+Math.abs(read-+(next===2))>.0005;
    const cursor=near&&!still?1:0;
    const fold=g+read;
    arm.rotation.y=1.664*g+1.51*read;
    arm.rotation.z=(still?0:.047*sin(.819*t)-.077*cursor*y)*(1.-fold);
    glass.uniforms.lift.value=T.MathUtils.smoothstep(fold,0,.45);
    glass.uniforms.pos.value.set(.5+1.396/PWIDTH,.5+(-.556-1.611*sin(arm.rotation.z))/PHEIGHT);
    shadowLens.material.opacity=.53*(1-fold)**3;
    graduations.material.opacity=1-.64*fold;
    flip(t,still);
    gradeMarker.visible=read>.025&&(!brief||brief.saved);
    gradeMarker.scale.y=Math.max(.002,read);
    for(let i=0;i<3;i++){
      const count=brief?.counts[i]??(3-i);
      countLabel(labels[i],i,count);
      markers[i].visible=count>0;
      files[i].position.y=.474+i*.041+g*(count ? .389-i*.098 : -.368)+(2-i)*.016*cursor;
      files[i].position.z=.997-i*.717+.061*g;
      files[i].rotation.x=-.12-i*.025+(.132-.063*i)*g;
      files[i].rotation.z=g*(1-i)*.021;
    }
    dots.color.set(C.porcelain).multiplyScalar(still?.85:.68+.24*cos(t*2*pi));
    compose(views,action,dt,still,x,progress,overview);
  }
  return {scene,camera,orbitCenter,animated:()=>animating,actions:[['brief','Morning brief'],['grades','Grade index'],['reading','Reading card']],update};
};
