/* The 8 am research desk. All papers below are from the existing sample prototype. */
window.MiniProjects.gyn = function(T, Kit) {
  'use strict';
  const C=Kit.palette;
  const kit = Kit.studio(T,{id:'gyn',top:C.flax,enamel:C.slate,yaw:-.35,elevation:.43,span:12.9,target:1.83});
  const {stage,scene,camera,view,group,mesh,mat,flat,box,ball,cylinder,tube,texture,print,shadow,merge} = kit;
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
    const item=['3 papers','2 papers','1 paper'][i];
    print(slip,texture(450,112,c=>{
      c.fillStyle=C.graphite;c.font='570 64px "Inter Tight",Arial';c.fillText(item,22,77);
      c.fillStyle=gradeInk[i];
      for(let j=0;j<=i;j++)c.fillRect(402-j*23,34,12,43);
    }),0,-.228,.01,1.854,.457);
    merge(f);return f;
  });
  const clock=group(rack,0,3.215,-1.356);clock.rotation.x=-.21;
  bevel(clock,enamel,0,0,0,2.817,1.466,1.47,.239);
  bevel(clock,black,0,.013,.003,2.692,1.34,1.536,.185);
  bevel(clock,cabinet,0,0,-.312,2.773,1.4,1.008,.21);
  for(const sign of [-1,1]){
    across(clock,nickel,sign*1.448,0,-.196,.241,.209);
    across(clock,pewter,sign*1.538,0,-.196,.192,.045);
    for(let j=0;j<14;j++){
      const a=j*2*pi/14;
      across(clock,trim,sign*1.468,.237*sin(a),-.196+.237*cos(a),.014,.143,8);
    }
  }
  const clockMap=texture(576,232,c=>{
    c.fillStyle=C.ink;c.fillRect(0,0,576,232);
    c.textAlign='center';c.font='600 180px "Inter Tight",Arial';
    for(let i=0;i<4;i++){
      const x=69+138*i+(i>=2?24:0);
      const grad=c.createLinearGradient(0,0,0,206);grad.addColorStop(0,C.lead);grad.addColorStop(.52,C.graphite);grad.addColorStop(.53,C.denim);grad.addColorStop(1,C.midnight);
      c.fillStyle=grad;c.beginPath();c.roundRect(x-65,3,130,226,9);c.fill();
      c.fillStyle=C.porcelain;c.fillText('0800'[i],x,179,117);
    }
    c.fillStyle=C.ink;c.fillRect(0,114,576,4);
  });
  print(clock,clockMap,0,0,.78,2.436,.982);
  const dots=flat(C.porcelain);
  for(const y of [-.149,.149])disc(clock,dots,0,y,.796,.038,.021,16);
  for(const x of [-1.22,-.634,.634,1.22])box(clock,nickel,x,0,.805,.038,.156,.046,.012,1);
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
  // Short titles remain legible through the magnifying glass.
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
      txt('Gynaecology',62,82,ui(38),slate);
      c.textAlign='right';txt(mode===2?'Sample':'Sample papers',mode===2?1149:1318,82,ui(34),muted);c.textAlign='left';
      txt(['Daily Academic Brief','Grade index','Reading card'][mode],56,235,heading(mode?139:115));
      rect(62,267,1256,6,ink);rect(62,279,1256,2,ink);
      if(mode===0){
        const titles=['Self-sampling for HPV','Sleep in shift workers','Adenomyosis markers'];
        const notes=['Cohort   /   Ob-Gyn     ·     Q1','Cohort   /   Crosscut     ·     Q1','Basic   /   Crosscut     ·     Q2'];
        for(let i=0;i<3;i++){
          const v=326+225*i;
          flag(i,67,v,150);
          txt(titles[i],270,v+65,ui(72));txt(notes[i],271,v+139,ui(45),muted);
          rect(62,v+188,1256,2,C.silver);
        }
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
  const pages=[0,1,2].map(i=>texture(1380,1058,(c,w,h)=>paintPaper(i,c,w,h)));
  const versions=pages.map(()=>brief?.version);

  const printStock=Kit.surface(mat(C.silver,.81,.01,{map:pages[0]}),'paper');
  const page=mesh(board,printStock,new T.PlaneGeometry(PWIDTH,PHEIGHT),0,0,.356);
  // The glass samples the paper directly beneath its moving centre. The radial
  // falloff compresses the rim, so text remains continuous as the lens sweeps.
  const lens=group(board,.02,0,.59),R=1.118;
  const shadowLens=shadow(board,0,0,.364,3.68,3.68,.57);shadowLens.rotation.x=0;
  const handleShadow=shadow(board,0,0,.366,2.42,.44,.49);handleShadow.rotation.x=0;
  const glass=new T.ShaderMaterial({
    uniforms:{sheet:{value:pages[0]},pos:{value:new T.Vector2()},span:{value:new T.Vector2(R/PWIDTH,R/PHEIGHT)}},
    vertexShader:'varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
    varying vec2 st;
    uniform vec2 pos,span;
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
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  });
  mesh(lens,glass,new T.CircleGeometry(R,80),0,0,.026);
  const joint=group(lens);joint.rotation.z=-.625;
  const bezel=mesh(lens,rim,new T.CylinderGeometry(R+.056,R+.056,.192,80,1,true),0,0,0);
  bezel.rotation.x=pi/2;bezel.material.side=T.DoubleSide;
  ring(lens,rim,R+.045,.061,.092);ring(lens,nickel,R+.045,.062,-.092);
  ring(lens,black,R-.016,.029,.032);
  mesh(lens,flat(C.porcelain,{transparent:true,opacity:.75}),new T.TorusGeometry(R-.074,.02,6,47,.944),0,0,.043).rotation.z=1.695;
  across(joint,nickel,1.338,0,0,.142,.455);
  across(joint,rim,1.534,0,0,.204,.184);
  across(joint,black,1.645,0,0,.188,.109);
  const lathe=[[0,0],[.15,0],[.181,.038],[.159,.33],[.185,.724],[.213,1.13],[.197,1.229],[.132,1.285],[0,1.285]].map(([r,h])=>new T.Vector2(r,h));
  const handle=mesh(joint,grip,new T.LatheGeometry(lathe,40),1.678,0,0);handle.rotation.z=-pi/2;
  for(const k of [1.729,1.793,2.822])across(joint,trim,k,0,0,k>2?.214:.181,.034);
  across(joint,nickel,2.898,0,0,.19,.103);ball(joint,nickel,2.953,0,0,.061,.186,.186);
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
  // Only static subassemblies are batched. The lens, paper, and three tabs
  // can move independently without replacing anything in the scene graph.
  for(const unit of [clip,desk,pen,clock,rack,board,joint,lens])merge(unit);
  const baffle=flat(C.slate);
  const gradeMarker=group(board,2.232,2.072,.396);
  const ribbon=new T.Shape();
  ribbon.moveTo(-.216,.214);ribbon.lineTo(.216,.214);ribbon.lineTo(.216,-.58);
  ribbon.lineTo(0,-.416);ribbon.lineTo(-.216,-.58);ribbon.closePath();
  mesh(gradeMarker,baffle,new T.ShapeGeometry(ribbon));
  print(gradeMarker,texture(128,128,c=>{
    c.fillStyle=C.porcelain;c.textAlign='center';c.font='95px Arial';c.fillText('★',64,99);
  }),0,-.112,.008,.424,.424);
  let g=0,read=0,last=-1;
  function update({time=0,dt=.04,x=0,y=0,near=false,still=false,progress=0,action='home'}={}){
    const t=still?1.55:time;
    const next=action==='grades'?1:action==='reading'?2:0;
    const damp=last<0||still?1:1-Math.exp(-dt*5.4);
    g+=(+(next===1)-g)*damp;read+=(+(next===2)-read)*damp;
    if(next&&brief&&versions[next]!==brief.version){
      const sheet=pages[next];
      paintPaper(next,sheet.image.getContext('2d'),sheet.image.width,sheet.image.height);
      sheet.needsUpdate=true;versions[next]=brief.version;
    }
    if(next!==last){
      page.material.map=glass.uniforms.sheet.value=pages[next];
      last=next;
    }
    const lead=(1-g-read);
    const cursor=near&&!still?1:0;
    const scan=still?-.19:sin(t*.956)*.86;
    const a=lead*(-.568+scan+.33*x*cursor)+g*(-1.476+.233*sin(t))+read*((brief ? .247 : .58)+.415*sin(t*.816));
    const b=lead*(-.465+sin(t*.71)*.381+.122*y*cursor)+g*(-.408+.58*cos(.814*t))+read*(-.563+.284*cos(.89*t));
    lens.position.set(a,b,.58);
    const theta=-.423+.113*cos(.623*t)-.116*read;
    joint.rotation.z=theta;
    glass.uniforms.pos.value.set(.5+a/PWIDTH,.5+b/PHEIGHT);
    shadowLens.position.set(a+.08,b-.123,.364);
    handleShadow.position.set(a+2.171*cos(theta)+.063,b+2.171*sin(theta)-.144,.365);
    handleShadow.rotation.z=theta;
    gradeMarker.visible=read>.025&&(!brief||brief.saved);
    gradeMarker.scale.y=Math.max(.002,read);
    for(let i=0;i<3;i++){
      files[i].position.y=.474+i*.041+g*(.417-.078*i+.08*sin(2.08*t-i))+(2-i)*.016*cursor;
      files[i].rotation.x=-.123-i*.048+(.148-.14*i)*g;
      files[i].rotation.z=g*(1-i)*.021;
    }
    dots.color.set(C.porcelain).multiplyScalar(still?.85:.68+.24*cos(t*2*pi));
    view({x,progress,yaw:-.321-.149*g+.287*read,elevation:.425+.129*g+.183*read,span:13.26+1.17*g-.36*read,target:1.803-.275*g-.118*read});
  }
  function dispose(){
    for(const map of pages)if(map!==page.material.map)map.dispose();
  }
  return {scene,camera,dispose,actions:[['brief','Morning brief'],['grades','Grade index'],['reading','Reading card']],update};
};
