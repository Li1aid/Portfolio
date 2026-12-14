/* CoLab. A tabletop classroom built around the kookaburra profile from the
   cover. The slides and the movable letterpress blocks share the same grid. */
window.MiniProjects.colab = async function(T,Kit) {
  'use strict';
  const lesson=window.Studio?.state.layout;
  const photo=Kit.asset('Assets/classroom/kookaburra.webp');
  let lecturer;
  try{
    if(typeof Image==='function'){
      lecturer=new Image();lecturer.src=photo;await lecturer.decode();
    }else lecturer=typeof photo==='string'?await createImageBitmap(await (await fetch(photo)).blob()):photo;
  }catch{lecturer=null}
  const kit=Kit.studio(T,{id:'colab',
    yaw:-.34,elevation:.342,span:13.36,target:1.945});
  const {scene,camera,stage,compose,orbitCenter,axial,screw,hoop,collar,mat,flat,mesh,group,box,ball,cylinder,tube,texture,shadow,merge,print}=kit;
  const {sin,cos,PI,max,min,exp,abs}=Math,TAU=PI*2;
  const orange=mat(0xdd5b29,.37,.03), brick=mat(0xaa462e,.52,.01),
    marigold=mat(0xdca943,.41,.015),inks=mat(0x273542,.4,.13), slate=mat(0x364758,.38,.12),
    plumage=mat(0x546472,.63,.015),ash=mat(0x87929a,.72,.01), cream=mat(0xdcc9af,.66,.01),
    milk=mat(0xeae0ca,.58,.01), paper=mat(0xe9e3d5,.82,.0), beech=mat(0xbc8a5e,.56,.076),
    honey=mat(0xa56748,.6,.02), cobalt=mat(0x47515b,.42,.045),teal=mat(0x566960,.53,.01),
    silver=mat(0xc1c4c5,.28,.78), gold=mat(0xb4935e,.28,.63),lead=mat(0x23272b,.35,.33),
    eye=mat(0x19171b,.19,.21), black=mat(0x18181a,.47,.16), white=flat(0xffffff), fur=mat(0xc1ab98,.67,.011),
    pink=mat(0xdda892,.61,.015),beak=mat(0x304357,.36,.06);
  const linen=Kit.surface(mat(0xb0a48e,.69,.04),'leather');
  const timber=Kit.surface(mat(0x976d48,.42,.024),'wood');
  const stitch=mat(0xd69e73,.61,.04);
  Kit.surface(orange,'leather');Kit.surface(paper,'paper');Kit.surface(milk,'matte');
  Kit.surface(cream,'matte');Kit.surface(brick,'leather');
  const fixed=group();
  const bisque=Kit.surface(mat(0xffffff,.544,.021,{vertexColors:true}),'matte');
  const paint=p=>Kit.tintBatch(T,p,bisque,m=>m.metalness<.2&&m.roughness>.32);

  function ring(parent,m,x,y,z,r,thick,rx=0,ry=0,rz=0) {
    const o=mesh(parent,m,new T.TorusGeometry(r,thick,7,22),x,y,z);
    o.rotation.set(rx,ry,rz);return o;
  }
  // A smooth cross-section sweep gives the hand-shaped bird its heavy brow,
  // full breast, soft feather ends and two different halves of the beak.
  function shape(parent,m,sections,alongZ=false,n=28,sub=3) {
    const p=[],idx=[];
    const count=(sections.length-1)*sub;
    for(let j=0;j<=count;j++){
      const k=min(Math.floor(j/sub),sections.length-2),a=j/sub-k;
      const row=[max(k-1,0),k,k+1,min(k+2,sections.length-1)].map(i=>sections[i]);
      const [axis,w,d,off]=sections[0].map((_,i)=>{
        const [l,b,c,r]=row.map(v=>v[i]);
        return b+.5*a*(c-l+a*(2*l-5*b+4*c-r+a*(3*(b-c)-l+r)));
      });
      for(let i=0;i<n;i++){
        const theta=i*TAU/n,x=w*cos(theta),s=off+d*sin(theta);
        if(alongZ)p.push(x,s,axis);
        else p.push(x,axis,s);
        if(j<count){
          const a=j*n+i,b=j*n+(i+1)%n;
          if(alongZ)idx.push(a,b,b+n,b+n,a+n,a);
          else idx.push(a,a+n,b,b,a+n,b+n);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setIndex(idx);geo.computeVertexNormals();return mesh(parent,m,geo);
  }
  function bead(p,m,x,y,z,w,h,d,t=0,spin=0,roll=0,n=16) {
    const o=ball(p,m,x,y,z,w,h,d,n);o.rotation.set(t,spin,roll,'YXZ');return o;
  }
  function pupil(p,x,y,z,s,orient=0) {
    const axis=group(p,x,y,z);axis.rotation.y=orient;
    bead(axis,eye,0,0,0,s,s*1.068,s*.693,0,0,0,18);
    ball(axis,white,-s*.195,s*.37,s*.603,s*.188,s*.184,s*.108,10);
    ball(axis,white,s*.357,-s*.213,s*.627,s*.065,s*.067,s*.053,7);
    // Keep these fixed beads in the parent's batch.
    axis.updateMatrix();
    for(const o of [...axis.children]){o.applyMatrix4(axis.matrix);p.add(o);}
    p.remove(axis);
  }
  function flatCard(p,m,x,y,z,w,h,d,r) {
    const s=new T.Shape(),a=w*.5,b=h*.5;
    s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-PI*.5,0);
    s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,PI*.5);s.lineTo(-a+r,b);
    s.absarc(-a+r,b-r,r,PI*.5,PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,PI,PI*1.5);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:d,bevelSize:.021,bevelThickness:.021,bevelSegments:2,curveSegments:6});
    return mesh(p,m,g,x,y,z-d*.5);
  }
  // The worktop is an inset plywood sandwich. Millimetre marks are printed
  // once on the cutting surface instead of drawn as hundreds of lines.
  const birch=Kit.surface(mat(0xcba67e,.57,.058),'wood');
  const darkWood=Kit.surface(mat(0x855c44,.565,.039),'wood');
  const brass=Kit.surface(mat(0xb99e69,.295,.665),'brushed');
  const cutting=Kit.surface(mat(0x5a6e70,.688,.038),'matte');
  const steel=mat(0x848d91,.262,.736);
  const brassLight=mat(0xe0c799,.235,.66);
  const blueGrey=mat(0x41515f,.404,.179);
  const worktop=group(stage,0,-.152,0);
  const tray=(p,m,x,y,z,w,h,d,r)=>{
    const slab=flatCard(p,m,x,y,z,w,d,h,r);slab.rotation.x=-PI/2;slab.position.set(x,y-h*.5,z);return slab;
  };
  tray(worktop,darkWood,0,.04,0,9.993,.045,5.967,.391);
  tray(worktop,birch,0,.087,0,9.935,.071,5.913,.378);
  tray(worktop,timber,0,.071,0,9.976,.004,5.938,.384);
  tray(worktop,cutting,0,.125,.079,9.538,.012,5.434,.21);
  const cmGrid=texture(1152,648,(c,w,h)=>{
    c.fillStyle='#536668';c.fillRect(0,0,w,h);
    c.strokeStyle='#bdd0be';c.fillStyle='#f4e2bc';
    c.beginPath();c.roundRect(16,16,w-32,h-32,18);c.lineWidth=1.5;c.stroke();
    c.font='600 14px "Inter Tight",Arial';c.textAlign='center';
    for(let i=0;i<=60;i++){
      const x=36+18*i;
      c.globalAlpha=i%5?.159:.352;c.fillRect(x,38,1.3,h-76);
      c.globalAlpha=.81;
      c.fillRect(x,19,1.6,i%5?6:12);
      c.fillRect(x,h-(i%5?25:31),1.6,i%5?6:12);
      if(i%5===0)c.fillText(String(i),x,h-35);
    }
    for(let i=0;i<=32;i++){
      const y=36+18*i;
      c.globalAlpha=i%4?.159:.352;c.fillRect(36,y,w-72,1);
      c.globalAlpha=.71;c.fillRect(19,y,i%4?6:12,1.5);c.fillRect(w-(i%4?25:31),y,i%4?6:12,1.5);
    }
  });
  print(worktop,cmGrid,0,.155,.079,9.456,5.363).rotation.x=-PI/2;
  for(const s of [-1,1])for(const t of [-1,1])screw(worktop,brass,lead,4.813*s,.149,2.739*t,.061,'y',.59*s*t);
  stage.position.y=.152;
  merge(worktop);
  // A bent sheet-metal pencil pot and a set of hexagonal drawing tools.
  const pot=group(stage,-4.156,.023,-1.811);
  shadow(pot,0,.006,0,2.252,2.211,.856);
  cylinder(pot,inks,0,.058,0,.489,.463,.102,36);
  cylinder(pot,blueGrey,0,.598,0,.462,.454,1.134,36);
  cylinder(pot,lead,0,1.172,0,.447,.446,.014,36);
  for(const y of [.128,1.168])hoop(pot,brass,0,y,0,.456,.038,'y',40);
  collar(pot,slate,0,.609,0,.46,.84,'y',33,.022,.027);
  for(const [i,tint]of [orange,marigold,ash,brick,teal,cream].entries()){
    const a=i*TAU/6;
    const tool=group(pot,.201*cos(a),1.146,.213*sin(a));
    const high=.892+.435*(.5+.5*sin(4.51*i));
    tool.rotation.z=-.197*cos(a);tool.rotation.x=.227*sin(a);
    cylinder(tool,tint,0,high*.492,0,.081,.081,high,6);
    cylinder(tool,birch,0,high+.077,0,.019,.081,.193,6);
    cylinder(tool,i%3===0?lead:tint,0,high+.185,0,.006,.021,.066,10);
    for(const y of [.151,.214])cylinder(tool,brassLight,0,y,0,.084,.084,.026,8);
  }
  for(const tool of [...pot.children])if(tool.isGroup)for(const part of [...tool.children])pot.attach(part);
  merge(pot);
  // A pair of working edges and a cut-out centre form the little set square.
  const set=group(stage,3.857,.049,2.133);set.rotation.y=-.164;
  const triangle=new T.Shape();
  triangle.moveTo(-.673,-.508);triangle.lineTo(.673,-.508);
  triangle.lineTo(.673,.511);triangle.closePath();
  const aperture=new T.Path();
  aperture.moveTo(-.207,-.342);aperture.lineTo(.499,.193);
  aperture.lineTo(.499,-.342);aperture.closePath();triangle.holes.push(aperture);
  mesh(set,brass,new T.ExtrudeGeometry(triangle,{depth:.038,bevelThickness:.007,bevelSize:.011,bevelSegments:1})).rotation.x=-PI/2;
  for(let i=0;i<24;i++)box(set,lead,-.581+.051*i,.049,.473,.011,.008,i%5?.052:.098);
  for(let i=0;i<15;i++)box(set,lead,.62,.049,.369-.055*i,i%5?.041:.093,.008,.012);
  merge(set);
  // Two offset paint chips pinned to the same corner at the front of the desk.
  const samples=group(stage,-4.164,.033,2.283);
  for(let i=0;i<5;i++){
    const strip=group(samples,0,i*.049,0);strip.rotation.y=-.083+i*.068;
    tray(strip,[inks,plumage,ash,cream,orange][i],.743,0,0,1.873,.012,.399,.069);
    for(let j=0;j<3;j++)box(strip,inks,1.24+.127*j,.028,.003,.061,.008,.197);
    for(const part of [...strip.children])samples.attach(part);
  }
  screw(samples,brassLight,inks,0,.235,0,.104,'y',.64);
  merge(samples);
  // Clothbound sketchbooks beneath the full-size profile token.
  function book(x,y,z,w,h,d,theta,cloth,bookmark) {
    const o=group(stage,x,y,z);o.rotation.y=theta;
    box(o,cloth,0,.025,0,w,.05,d,.024,2);
    box(o,cloth,0,h-.025,0,w,.05,d,.024,2);
    box(o,cloth,-w/2+.039,h/2,0,.116,h,d,.055,2);
    box(o,paper,.01,h/2,0,w-.139,h-.08,d-.121,.026,1);
    box(o,cream,.013,h*.465,0,w-.146,.017,d-.115);
    box(o,cream,.013,h*.673,0,w-.146,.012,d-.114);
    for(const z of [-1,1]){
      for(let j=0;j<4;j++){
        const u=(j+1)/5;
        box(o,linen,0,h*.5+(u-.5)*(h-.086),z*(d*.5-.06),w-.147,.006,.01);
      }
    }
    for(let k=0;k<19;k++)box(o,stitch,-.413*w,h+.001,(k-9)*d*.047,.015,.005,d*.027);
    box(o,bookmark,w*.233,h*.59,d*.5,.122,.024,.374,.011,1);
    for(let i of [-1,1])for(let s of [.67,.721])box(o,gold,-w*.5-.02,h/2,i*d*.5*s,.017,h-.03,.037);
    // The bookbinding has recessed headbands, brass corner protectors and
    // a pair of short registration tabs. The upper cover stays clear of the feet.
    for(const s of [-1,1]){
      box(o,brass,w*.5-.102,h+.011,s*(d*.5-.046),.212,.027,.096,.011,1);
      box(o,brass,w*.5-.038,h+.011,s*(d*.5-.123),.082,.027,.221,.011,1);
      screw(o,brassLight,lead,w*.5-.064,h+.026,s*(d*.5-.072),.031,'y');
      box(o,honey,-w*.5+.053,h*.5,s*(d*.5-.017),.116,h*.618,.028,.012,1);
      for(let j=0;j<6;j++)box(o,paper,-w*.5+.064,h*.5+(j-2.5)*.026,s*(d*.5-.004),.091,.01,.011);
    }
    for(let j=0;j<3;j++){
      const tint=[teal,brick,marigold][j];
      box(o,tint,.504*w,h*.571,.079+(j-1)*.352,.282,.021,.282,.009,1);
    }
    for(let j=0;j<17;j++)box(o,stitch,-.507*w,h*.55,(j-8)*.109,.023,.059,.019);
    merge(o);return o;
  }
  shadow(stage,-3.188,.01,.59,4.14,3.54,.65);
  book(-3.186,0,.497,2.917,.333,2.827,-.079,inks,orange);
  book(-3.218,.334,.407,2.785,.303,2.553,.091,orange,teal);
  shadow(stage,-3.131,.649,.469,2.463,1.984,.73);
  // Main avatar. Colours, broad navy bill, rust scarf, wing and lanyard
  // are taken from the illustration supplied with the project.
  const bird=group(stage,-3.303,.644,.498);
  bird.rotation.y=.716;
  const chest=group(bird),head=group(bird,0,2.533,.088);
  for(let s of [-1,1]){
    const x=s*.348;
    cylinder(chest,honey,x,.277,.074,.099,.087,.386,12);
    bead(chest,honey,x,.092,.208,.176,.096,.327,0,s*.081);
    for(let k=-1;k<=1;k++){
      bead(chest,honey,x+k*.105,.073,.401-abs(k)*.052,.067,.068,.175,0,k*.208);
    }
    for(let k=0;k<2;k++){
      bead(chest,k?slate:plumage,s*(.145+k*.196),.695,-.859,.204,.115,.873,.469,s*(.061+k*.119));
    }
  }
  shape(chest,cream,[
    [.282,.001,.001,-.08],[.298,.284,.267,-.07],[.416,.58,.529,-.043],
    [.759,.798,.772,-.048],[1.134,.873,.921,-.063],[1.539,.789,.808,-.041],
    [1.898,.661,.637,.012],[2.046,.446,.411,.086],[2.13,.001,.001,.081]
  ]);
  bead(chest,milk,0,1.168,.344,.676,.809,.555,-.143,0,0,22);
  const wings=[];
  for(let s of [-1,1]){
    const wing=group(bird,s*.709,1.607,.177);
    const cover=shape(wing,plumage,[
      [-1.221,.001,.001,-.961],[-1.083,.124,.132,-.834],[-.721,.216,.419,-.546],
      [-.299,.262,.53,-.201],[-.031,.201,.379,-.109],[.092,.099,.184,-.128],[.122,.001,.001,-.105]
    ],false,32,3);
    cover.rotation.z=s*.047;
    for(let k=0;k<3;k++) {
      const y=-.856+k*.066,z=-.311-k*.253;
      bead(wing,k===1?beak:slate,s*(.143-.012*k),y,z,.101,.526,.185,.786-.063*k,0,-s*.026,16);
    }
    for(let k=0;k<4;k++){
      const y=-.369+.028*k,z=.102-.191*k;
      bead(wing,k%2?plumage:ash,s*(.213-.021*abs(k-1)),y,z,.066,.239,.131,.493,0,0,12);
    }
    // Alternating rows of overlapping coverts, cut into the two wings.
    for(let i=0;i<5;i++){
      const t=i/4;
      bead(wing,i%2?slate:plumage,s*(.244-.047*Math.abs(t-.48)),-.49-.087*t,
        .053-.192*i,.058,.262,.103,.58+.03*i,0,s*.049,18);
    }
    paint(wing);merge(wing);wings.push([s,wing]);
  }
  const scarf=ring(chest,brick,0,1.879,.069,.656,.127,PI*.5-.032,0,0);
  scarf.scale.y=.986;
  for(let i=0;i<36;i++){
    const a=TAU*i/36;
    const o=box(chest,stitch,.759*Math.sin(a),1.824+.026*Math.cos(a),.069+.752*Math.cos(a),.067,.014,.012);
    o.rotation.y=a;
  }
  ring(chest,orange,0,1.946,.066,.646,.076,PI*.5+.043);
  bead(chest,brick,.418,1.791,.641,.159,.137,.119,0,.379);
  const tab=box(chest,brick,.433,1.622,.762,.153,.385,.057,.028);
  tab.rotation.set(-.264,.19,.048);
  tube(chest,honey,[[-.341,1.846,.65],[-.299,1.66,.755],[-.105,1.375,.923],[0,1.303,.945],[.185,1.633,.779],[.199,1.845,.677]],.024,21,7);
  box(chest,honey,0,1.234,.931,.408,.328,.064,.032);
  box(chest,milk,0,1.234,.971,.349,.262,.052,.025);
  box(chest,honey,0,1.412,.953,.079,.113,.063,.025);
  ball(chest,orange,-.069,1.242,.999,.054,.054,.016,12);
  for(const y of [1.217,1.263])box(chest,inks,.063,y,1.001,.121,.013,.017);
  shape(head,milk,[
    [-.68,.001,.001,0],[-.64,.52,.54,.019],[-.431,.796,.779,.016],
    [-.14,.904,.897,0],[.183,.867,.867,-.021],[.457,.713,.741,-.013],
    [.645,.468,.506,-.023],[.718,.262,.293,-.04],[.744,.001,.001,-.048]
  ],false,40,4);
  // Eye patches follow the side of the round face, leaving a cream brow.
  for(let s of [-1,1]){
    bead(head,fur,s*.614,-.033,.522,.433,.257,.145,.018,s*.808,-.066*s,22);
    bead(head,fur,s*.83,-.017,.163,.115,.15,.352,.126,-s*.147,0,20);
    pupil(head,s*.587,-.057,.703,.151,s*.647);
  }
  shape(head,beak,[
    [.609,.001,.001,-.172],[.711,.409,.153,-.106],[.941,.415,.174,-.097],
    [1.216,.314,.122,-.129],[1.529,.177,.062,-.183],[1.713,.047,.028,-.227],[1.741,.001,.001,-.242]
  ],true);
  shape(head,inks,[
    [.685,.001,.001,-.241],[.826,.396,.076,-.243],[1.127,.361,.091,-.268],
    [1.502,.186,.047,-.264],[1.699,.039,.02,-.242],[1.721,.001,.001,-.242]
  ],true,24,2);
  for(const s of [-1,1]){
    tube(head,black,[[.396*s,-.229,.783],[.403*s,-.208,.945],[.336*s,-.212,1.147],[.273*s,-.218,1.331],[.127*s,-.234,1.614],[.032*s,-.242,1.719]],.015,15,6);
    bead(head,inks,.225*s,.019,.936,.039,.013,.067,.095,.108*s,0,10);
  }
  // The scarf ends in a stitched, folded hem. The ID holder is attached to
  // its ring, just as it is on the original bird profile.
  for(let j=0;j<4;j++){
    const thread=box(chest,stitch,.371+.033*j,1.457,.836,.019,.064,.017,.008,1);
    thread.rotation.z=.072;
  }
  ring(chest,brassLight,0,1.407,.988,.049,.011);
  for(const sx of [-1,1])for(const sy of [-1,1]){
    bead(chest,brass,sx*.17,1.234+sy*.127,.974,.019,.018,.016,0,0,0,7);
  }
  for(let i=0;i<34;i++){
    const a=TAU*i/34;
    box(chest,orange,.748*sin(a),1.902,.069+.745*cos(a),.025,.073,.015).rotation.y=a;
  }
  // A softer cream contour on either side of the face meets the brown brow.
  for(const s of [-1,1]){
    bead(head,cream,s*.789,-.286,.247,.089,.083,.19,-.296,-s*.323,0,16);
    bead(head,cream,s*.748,-.321,.324,.089,.067,.157,-.275,-s*.365,0,16);
    for(let j=0;j<3;j++){
      bead(chest,fur,s*.345+(j-1)*.116,.066,.555-.044*abs(1-j),.037,.034,.051,0,(j-1)*.172,0,10);
    }
  }
  paint(head);paint(chest);merge(head);merge(chest);
  // The lecture tablet is mounted on a small folding desk easel. The screen
  // is a canvas to preserve the original typesetting at every magnification.
  const board=group(stage,.789,2.348,-1.753);board.rotation.x=-.111;
  const mount=group(board);
  flatCard(mount,silver,0,0,-.031,6.83,4.11,.25,.352);
  flatCard(mount,lead,0,0,.013,6.866,4.16,.133,.362);
  flatCard(mount,black,0,0,.089,6.824,4.11,.061,.334);
  box(mount,silver,-2.381,2.088,0,.605,.055,.106,.025);
  for(const x of [-.314,-.206,-.098,.098,.206,.314])
    cylinder(mount,black,x,2.103,-.014,.016,.016,.014,8);
  ball(mount,slate,0,1.997,.123,.049,.049,.02,12);
  ball(mount,white,-.006,2.013,.144,.008,.008,.004,8);
  // Rear camera, polished rings and a brushed-in flask mark.
  flatCard(mount,lead,2.941,1.615,-.193,.533,.523,.064,.163);
  ring(mount,silver,2.941,1.617,-.247,.176,.022);
  bead(mount,black,2.941,1.617,-.243,.169,.169,.022);
  bead(mount,slate,2.941,1.617,-.262,.101,.101,.025);
  bead(mount,inks,2.941,1.617,-.271,.069,.069,.026);
  bead(mount,white,2.975,1.656,-.302,.023,.023,.009);
  bead(mount,paper,2.507,1.615,-.176,.061,.061,.017);
  bead(mount,lead,2.507,1.433,-.176,.019,.019,.007);
  const flask=new T.Shape();
  flask.moveTo(-.068,.288);flask.lineTo(.068,.288);flask.lineTo(.068,.165);
  flask.lineTo(.298,-.232);flask.quadraticCurveTo(.328,-.311,.235,-.311);
  flask.lineTo(-.235,-.311);flask.quadraticCurveTo(-.328,-.311,-.298,-.232);
  flask.lineTo(-.068,.165);flask.closePath();
  const cutout=new T.Path();
  cutout.moveTo(0,.042);cutout.lineTo(.126,-.159);cutout.lineTo(-.126,-.159);cutout.closePath();flask.holes.push(cutout);
  mesh(mount,slate,new T.ExtrudeGeometry(flask,{depth:.008,bevelEnabled:false}),0,-.03,-.184);
  box(mount,slate,0,.272,-.182,.229,.051,.016,.007);
  for(const [x,y,r] of [[0,.422,.055],[-.082,.565,.041],[.106,.528,.025]])bead(mount,gold,x,y,-.178,r,r,.011);
  for(let x of [-.197,0,.197])bead(mount,gold,x,-1.879,-.179,.038,.038,.01);
  for(let i=0;i<5;i++){
    const port=cylinder(mount,black,3.443,-1.194+i*.127,-.013,.029,.029,.018,10);
    port.rotation.z=PI*.5;
  }
  for(let x of [-1.619,3.134]){
    shadow(stage,x,.014,-1.705,.912,2.065,.78);
    box(fixed,inks,x,.129,-1.867,.503,.257,1.886,.084);
    const stay=box(fixed,beech,x,1.22,-2.295,.344,2.095,.184,.055);
    stay.rotation.x=.326;
    box(fixed,inks,x,.298,-1.344,.505,.314,.549,.106);
    const hinge=cylinder(fixed,slate,x,2.186,-1.991,.119,.119,.498,24);
    hinge.rotation.z=PI*.5;
    for(let s of [-1,1])cylinder(fixed,gold,x+s*.235,2.186,-1.991,.128,.128,.026,20).rotation.z=PI*.5;
    cylinder(fixed,gold,x,1.977,-2.132,.067,.067,.046,18).rotation.x=PI*.5+.326;
    const button=cylinder(fixed,gold,x,.335,-1.058,.069,.069,.046,18);button.rotation.x=PI*.5;
  }
  box(fixed,beech,.789,.231,-1.309,6.821,.169,.778,.079);
  box(fixed,honey,.789,.226,-.923,6.36,.046,.036,.012);
  shadow(stage,.814,.009,-1.523,8.291,2.807,.64);
  const pencil=group(stage,1.186,.377,-1.031);pencil.rotation.z=PI*.5;
  cylinder(pencil,milk,0,0,0,.068,.068,2.265,16);
  cylinder(pencil,silver,0,-1.059,0,.07,.07,.064,16);
  cylinder(pencil,milk,0,1.198,0,.016,.068,.139,16);
  ball(pencil,lead,0,1.268,0,.017,.017,.017,8);
  for(const x of [-1.619,3.134]){
    for(const s of [-1,1]){
      axial(fixed,brass,x+.267*s,2.186,-1.991,.13,.047,'x',22);
      screw(fixed,brassLight,lead,x+.296*s,2.186,-1.991,.081,s===1?'x':'-x');
    }
    for(const z of [-2.619,-1.121])screw(fixed,brass,lead,x,.264,z,.071,'y');
    for(let j=0;j<7;j++)box(fixed,blueGrey,x-.18+j*.06,.448,-1.162,.021,.045,.167,.009,1);
    const strap=box(fixed,brass,x,1.488,-2.322,.232,1.174,.044,.02);
    strap.rotation.x=.326;
    for(const y of [1.056,1.876])screw(fixed,brassLight,slate,x,y,-2.344+.331*(y-1.488),.05,'-z');
  }
  for(const s of [-1,1]){
    for(let j=0;j<8;j++)axial(mount,lead,3.449*s,.9+j*.11,0,.022,.016,'x',12);
    box(mount,lead,s*3.452,-.094,0,.021,.298,.105,.011,1);
    box(mount,steel,s*3.465,-.094,0,.011,.187,.029,.005,1);
  }
  for(let j=0;j<4;j++)hoop(pencil,gold,0,-.904+.039*j,0,.069,.008,'y',16);
  // Retaining clips keep the stylus in the wood tray.
  for(const x of [.448,2.007])hoop(fixed,lead,x,.377,-1.031,.093,.022,'x',20);
  for(const sx of [-1.619,3.134]){
    const x=sx-.789;
    box(mount,lead,x,-.581,-.217,.363,1.832,.082,.04);
    box(mount,silver,x,-.581,-.27,.087,1.733,.041,.02);
    for(const j of [-1,1])screw(mount,brassLight,lead,x,-.581+j*.841,-.294,.056,'-z');
    box(fixed,blueGrey,sx,2.121,-2.025,.446,.346,.223,.046);
    for(const dx of [-.16,.16])box(fixed,steel,sx+dx,2.121,-1.973,.066,.296,.13,.02);
  }
  merge(pencil);merge(mount);
  // The other two avatars are the researcher and implementer from Team-up.
  // Each has its own weighted seat and a badge in its profile colour.
  const koalaFur=mat(0x87919b,.71,.015),blush=mat(0xd6aaa1,.63,.01),
    charcoal=mat(0x364250,.45,.08), parchment=mat(0xe5ddc6,.54,.05);
  function member(x,z,scale,kind) {
    const o=group(stage,x,0,z);o.scale.setScalar(scale);
    const stool=group(o),body=group(o,0,.414,0),h=group(body,0,1.146,0);
    const koala=kind==='koala',tint=koala?koalaFur:milk,cloth=timber;
    cylinder(stool,lead,0,.057,0,.711,.691,.109,36);
    cylinder(stool,cloth,0,.24,0,.733,.734,.336,36);
    ring(stool,cloth,0,.373,0,.686,.056,PI/2);
    cylinder(stool,gold,0,.153,0,.738,.738,.027,48);
    cylinder(stool,lead,0,.18,0,.735,.735,.014,48);
    cylinder(stool,cloth,0,.397,0,.696,.708,.058,36);
    cylinder(stool,linen,0,.424,0,.672,.686,.025,48);
    shadow(stool,0,.438,0,1.437,1.331,.61);
    for(let s of [-1,1]){
      if(koala){
        bead(h,koalaFur,.568*s,.24,-.062,.343,.344,.191,0,s*.249);
        bead(h,blush,.611*s,.246,.073,.232,.246,.084,0,s*.197);
        bead(h,cream,.605*s,.227,.131,.173,.193,.052,0,s*.197);
      } else {
        bead(h,milk,s*.381,-.188,.243,.178,.161,.246,.085,s*.34);
        bead(h,marigold,s*.354,-.145,.436,.092,.071,.061,0,s*.56);
      }
      bead(body,tint,s*.394,.492,.209,.139,.307,.146,-.611,s*.056,-.263*s);
      bead(body,koala?koalaFur:honey,s*.259,.152,.336,.198,.163,.236,.018,s*.121);
      if(koala)bead(body,slate,s*.26,.153,.551,.115,.077,.047,0,s*.131);
    }
    bead(body,tint,0,.443,0,.461,.517,.397,0,0,0,20);
    bead(body,parchment,0,.426,.199,.351,.367,.244);
    ring(body,koala?orange:teal,0,.742,0,.365,.083,PI*.5);
    bead(body,gold,0,.625,.42,.096,.096,.034);
    bead(h,tint,0,.001,0,koala?.62:.543,koala?.528:.61,.548,0,0,0,24);
    for(let s of [-1,1])pupil(h,.272*s,.042,koala?.481:.477,.075,.367*s);
    if(koala){
      bead(h,cream,0,-.133,.476,.225,.171,.105);
      bead(h,charcoal,0,-.073,.543,.137,.171,.092);
      bead(h,plumage,-.031,.005,.621,.036,.028,.012,0,.1);
      for(let s of [-1,1])bead(h,blush,.361*s,-.098,.436,.074,.043,.026,0,s*.639);
    }else{
      for(let i of [-1,0,1]){
        bead(h,marigold,.127*i,.644,-.131,.096,.335-.072*abs(i),.119,-.399,-.16*i,-.362*i);
      }
      bead(h,slate,0,-.174,.534,.147,.115,.111);
      bead(h,charcoal,0,-.11,.577,.159,.169,.143,.408);
    }
    paint(h);paint(body);merge(h);merge(body);merge(stool);
    const shade=shadow(stage,x,.012,z,scale*2.677,scale*2.322,.759);
    return {o,body,h,shade,x,z,scale};
  }
  const koala=member(2.614,1.216,.998,'koala'), cockatoo=member(4.073,.456,.868,'cockatoo');
  // Low-relief portraits in the three team sockets. Each is one small
  // vertex-coloured casting, formed from the features of the six project avatars.
  const badges=group(board,0,0,.169);
  const bronze=mat(0x97654a,.457,.08), biscuit=mat(0xce8c5a,.519,.04), aqua=mat(0x478b8b,.419,.04);
  const porcelain=mat(0xfef3e2,.489,.02),dark=mat(0x593a36,.526,.018);
  const ceramic=mat(0xffffff,.432,.052,{vertexColors:true});
  function cameo(kind){
    const g=group(badges);
    // Local units on the little round backboard. Y is up, Z is out.
    const is=k=>kind===k;
    const koala=is('koala'),bigBird=is('kookaburra'),whiteBird=is('cockatoo');
    const emu=is('emu'),wombat=is('wombat'),duck=is('platypus');
    const coat=koala?koalaFur:emu?inks:wombat?biscuit:duck?bronze:porcelain;
    const collar=koala||bigBird||emu?orange:wombat?slate:aqua;
    const offset=emu?.129:whiteBird?-.065:.054;
    const part=(m,x,y,z,w,h,d,tilt=0)=>bead(g,m,x,y,z,w,h,d,0,0,tilt,12);
    axial(g,brass,0,0,.034,.598,.068,'z',46);
    axial(g,blueGrey,0,0,.065,.581,.052,'z',46);
    axial(g,koala||emu?cream:ash,0,0,.09,.558,.033,'z',46);
    part(coat,0,-.31,.135,.341,.221,.14);
    part(emu?slate:milk,0,-.378,.195,.223,.145,.13);
    if(emu)part(aqua,0,-.114,.214,.126,.277,.101);
    part(collar,0,-.259,.26,.279,.066,.093);
    part(gold,0,-.332,.345,.056,.055,.032);
    if(whiteBird||emu)for(let i=-1;i<=1;i++){
      part(whiteBird?marigold:slate,i*.089,whiteBird?.339:.428,.183,.065,i===0?.199:.158,.068,-i*.352);
    }
    for(const s of [-1,1]){
      if(koala||wombat){
        part(koala?koalaFur:bronze,s*(koala?.362:.278),koala?.237:.328,.177,
          koala?.186:.115,koala?.197:.122,.096);
        part(blush,s*(koala?.366:.272),koala?.234:.327,.244,koala?.131:.072,koala?.139:.081,.069);
        if(koala)part(cream,.358*s,.241,.299,.076,.104,.036);
      }
    }
    part(coat,0,offset,.212,emu?.315:.395,koala?.312:emu?.282:.336,.218);
    if(duck)part(bronze,.33,-.287,.12,.214,.118,.065,.518);
    for(const s of [-1,1]){
      const x=s*(emu?.126:.167),y=offset+.015;
      if(bigBird)part(fur,x+.066*s,y,.375,.146,.086,.036,.175*s);
      if(wombat)part(bronze,x,y,.392,.091,.085,.042);
      if(emu)part(aqua,x,y-.012,.403,.093,.099,.038);
      if(koala||duck||wombat)part(pink,x+.059*s,y-.088,.388,.051,.024,.017);
      if(whiteBird){
        part(cream,s*.266,y-.102,.342,.12,.095,.085);
        part(marigold,s*.216,y-.08,.426,.053,.046,.029);
      }
      part(eye,x,y,.423,.05,.055,.043);
      part(white,x-.011,y+.019,.463,.014,.013,.006);
      part(white,x+.014,y-.014,.463,.006,.005,.004);
    }
    if(koala||wombat){
      part(milk,0,offset-.118,.419,.17,.096,.058);
      part(koala?slate:dark,0,offset-.086,.471,koala?.077:.101,koala?.105:.059,.054);
      part(koala?ash:cream,-.026,offset-.056,.519,.028,.013,.006);
      if(wombat)for(const s of [-1,1])part(cream,.189*s,.169,.401,.054,.017,.021,-.21*s);
    }else{
      const bill=duck?marigold:beak;
      const w=duck?.243:bigBird?.196:emu?.125:.098;
      part(duck?honey:inks,0,offset-.139,.44,w*.951,.06,duck?.117:.092);
      part(bill,0,offset-.096,.483,w,whiteBird?.107:.078,duck?.144:.135);
      if(duck||bigBird)for(const s of [-1,1])part(duck?dark:inks,.054*s,offset-.039,.57,.011,.009,.012);
    }
    // A single opaque mesh per portrait keeps the whole roster inexpensive.
    Kit.tintBatch(T,g,ceramic);
    return g;
  }
  const medals=new Map();
  function showTeam(profiles,active,amount){
    badges.visible=amount>.006;
    if(!badges.visible)return;
    for(const medal of medals.values())medal.visible=false;
    for(let i=0;i<3;i++){
      const profile=profiles[i];
      if(!profile)continue;
      const key=profile[0].toLowerCase();
      let portrait=medals.get(key);
      if(!portrait){
        portrait=cameo(key);
        // Newly selected team members can be made after scene preparation.
        portrait.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
        medals.set(key,portrait);
      }
      portrait.visible=true;
      portrait.position.set((212+306*i-512)*6.497/1024,.143+(active===i?.063:0),0);
      portrait.scale.setScalar((active===i?1.0:.952)*amount);
    }
  }
  const examples=[['Koala','Research','#efede7'],['Kookaburra','Communication','#efede7'],['Cockatoo','Technical','#efede7']];
  const teamCards=()=>lesson?.members??examples;
  // A pocket layout board, with a diagonal grid and metal spiral binding.
  const pad=group(stage,.071,.047,1.241);pad.rotation.y=-.096;pad.scale.x=.895;
  const stationery=group(pad), tiles=[];
  shadow(pad,0,-.036,0,4.869,3.77,.544);
  box(stationery,inks,0,0,0,3.411,.081,2.593,.038);
  box(stationery,cream,0,.116,0,3.334,.169,2.521,.076);
  box(stationery,paper,0,.206,0,3.33,.037,2.514,.018);
  for(let j=0;j<11;j++){
    const z=-1.004+.201*j;
    ring(stationery,gold,-1.565,.156,z,.177,.027);
    cylinder(stationery,inks,-1.399,.227,z,.055,.055,.012,12);
  }
  const graph=texture(768,528,(p,w,h)=>{
    p.fillStyle='#f7f5f0';p.fillRect(0,0,w,h);p.lineWidth=2;p.strokeStyle='#cfccc4';
    for(let i=0;i<=w;i+=24){
      p.beginPath();p.moveTo(i,0);p.lineTo(i,h);p.stroke();
      p.beginPath();p.moveTo(0,i);p.lineTo(w,i);p.stroke();
    }
  });
  print(pad,graph,.034,.228,0,3.189,2.299).rotation.x=-PI/2;
  // The six loose blocks have inset faces. Their printed corners travel
  // with the physical blocks when the grid is recomposed.
  const designs=texture(768,512,(c,w,h)=>{
    const tints=['#e46130','#273542','#bea98c','#526477','#e1cdb1','#a7adb2'];
    for(let i=0;i<6;i++){
      c.save();c.translate(i%3*256,Math.floor(i/3)*256);
      c.beginPath();c.fillStyle=tints[i];c.roundRect(1,1,254,254,21);c.fill();c.beginPath();
      c.strokeStyle=i===2||i===4||i===5?'#17263788':'#fffcdfbd';c.lineWidth=3;
      c.beginPath();c.roundRect(13,13,230,230,15);c.stroke();
      if(i===0){
        c.fillStyle='#fff4d2';c.font='700 157px "Inter Tight", Arial';c.fillText('Aa',31,183,191);
      }else if(i===1||i===2){
        for(let k=0;k<3;k++){
          c.beginPath();c.lineWidth=11;c.moveTo(39,68+55*k);c.lineTo(k===2?133:209,68+55*k);c.stroke();
        }
      }else {
        for(let k=0;k<3;k++){
          c.beginPath();c.lineWidth=6;
          if(i===3)c.arc(128,128,41+19*k,0,TAU);
          if(i===4)c.rect(67-16*k,67-16*k,92+32*k,92+32*k);
          if(i===5){c.moveTo(128,61-12*k);c.lineTo(61-13*k,183+11*k);c.lineTo(195+13*k,183+11*k);c.closePath()}
          c.stroke();
        }
      }
      c.restore();
    }
  });
  const chipPrint=flat(0xffffff,{map:designs,transparent:true,depthWrite:false});
  const chipColors=[orange,inks,linen,cobalt,cream,ash];
  const chart=[[1.21,1.095,-.722,-.429],[1.028,.487,.621,-.724],[1.027,.471,.623,-.117],
    [.671,.604,-.901,.656],[.669,.604,-.071,.656],[.667,.604,.768,.656]];
  for(let i=0;i<chart.length;i++){
    const [w,d,x,z]=chart[i],tile=box(pad,chipColors[i],x,.299,z,w,.134,d,.064,2);
    const shade=shadow(pad,x,.233,z,w*1.84,d*1.96,.442);
    const sheet=new T.PlaneGeometry(w*.92,d*.869);
    const uv=sheet.attributes.uv;
    for(let j=0;j<4;j++)uv.setXY(j,(i%3+uv.getX(j))/3,(1-Math.floor(i/3)+uv.getY(j))/2);
    mesh(tile,chipPrint,sheet,0,.069,0).rotation.x=-PI/2;
    tiles.push({tile,shade,w,d,x,z});
  }
  const pen=group(pad,1.406,.344,.037);pen.rotation.x=PI*.5;pen.rotation.z=-.063;
  cylinder(pen,marigold,0,0,0,.063,.063,1.441,6);
  cylinder(pen,beech,0,.829,0,.016,.064,.216,8);
  cylinder(pen,lead,0,.949,0,.006,.017,.03,8);
  cylinder(pen,silver,0,-.793,0,.069,.069,.152,12);
  cylinder(pen,pink,0,-.919,0,.063,.063,.111,12);merge(pen);merge(stationery);merge(fixed);
  const slide=texture(1024,576,()=>{}),ctx=slide.image.getContext('2d');
  const face=print(board,slide,0,0,.152,6.497,3.751);
  face.material.depthWrite=true;face.material.alphaTest=.5;
  const ink='#192b39', acid='#f26b38', snow='#f7f5f0', type='"Inter Tight","Helvetica Neue",Arial,sans-serif';
  function rect(x,y,w,h,r,c){
    ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  }
  function label(s,x,y,size,color,align='left',weight=690) {
    ctx.font=weight+' '+size+'px '+type;ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(s,x,y);
  }
  function circle(x,y,r,c) {ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
  function path(s,c) {ctx.fillStyle=c;ctx.fill(new Path2D(s),'evenodd');}
  function logo() {
    // Geometric ink and the flask detail from the supplied CoLab mark.
    ctx.save();ctx.translate(226,191);ctx.scale(1.257,1.257);
    path('M135 25 A79 79 0 1 0 135 132 L111 106 A45 45 0 1 1 111 49Z',ink);
    circle(176,102,54,'#f26b38');
    path('M150 155 L162 103 L194 68 Q206 107 197 118 L173 156Z M173 115 Q183 89 187 96 L185 110 L176 119 Z',snow);
    path('M238 5 H269 V124 H313 L329 155 H238Z',ink);
    path('M295 0 H344 L344 13 H337 L402 155 H368 L350 116 H290 L278 140 H248 L304 13 H295Z M320 45 L301 89 H339Z',ink);
    path('M404 5 H463 Q510 5 510 45 Q510 68 490 76 Q517 83 517 112 Q517 155 466 155 H404 Z M437 31 V63 H461 Q478 63 478 47 Q478 31 461 31 Z M437 91 V128 H463 Q484 128 484 108 Q484 91 463 91Z',ink);
    circle(325,-28,11,'#f26b38');circle(348,-57,7,'#f26b38');circle(311,-62,4,'#f26b38');
    ctx.restore();
  }
  function draw(mode,p,still,active) {
    const q=ctx;
    q.clearRect(0,0,1024,576);q.save();
    q.beginPath();q.roundRect(0,0,1024,576,34);q.clip();q.fillStyle=mode==='team'?ink:snow;q.fillRect(0,0,1024,576);
    if(mode==='lecture'){
      const x=lesson?25+lesson.m*1.6:50,w=1024-x*2;
      const n=lesson?.n??(still?6:p>.62?12:p>.26?6:3);
      const gap=lesson?lesson.g*1.45:(n===3?19:n===6?12:9);
      const step=(w+gap)/n;
      for(let i=0;i<n;i++)rect(x+step*i,34,step-gap,436,0,'#f6e4db');
      label('Grid',x+60,168,124,ink);
      label('systems',x+60,279,124,ink);
      const ox=x+w-189;
      circle(ox,198,151,'#f26b38');
      if(lecturer?.width)q.drawImage(lecturer,ox-177,19,358,358);
      const wid=(w+gap)/4;
      rect(x,385,2*wid-gap,83,0,ink);
      rect(x+2*wid,385,wid-gap,83,0,'#d7d2c8');
      rect(x+3*wid,385,wid-gap,83,0,'#65615d');
      rect(50,517,924,12,6,'#cfccc4');rect(50,517,45+858*p,12,6,acid);circle(95+858*p,523,15,ink);
    }else if(mode==='kerning'){
      rect(56,44,913,488,17,'#ebe8df');
      const term=lesson?.term??['Kerning','字距調整'];
      label(term[0],103,136,56,ink);
      label(term[1],922,133,37,ink,'right',510);
      // Reproduce all four independent settings from the workshop poster.
      const letters=lesson?'WAVE':'Type',features=lesson?.effects||[];
      const negative=features.includes('n'),rhythm=features.includes('r'),hierarchy=features.includes('h');
      if(lesson)p=lesson.kerning?1:.35;
      let x=lesson?(negative?176:94):146;
      const size=lesson?(negative?195:239):275;
      for(let i=0;i<4;i++){
        const c=letters[i];label(c,x,lesson?352:392,size,hierarchy?'#c3451b':ink);
        const gap=lesson?size*(.124-.211*p):[54-88*p,49-72*p,58-89*p,0][i];
        x+=q.measureText(c).width+gap;
      }
      if(lesson){
        q.save();
        q.translate(negative?182:96,427);q.scale(negative?.791:1,negative?.74:1);
        for(let j=0;j<7;j++){
          q.beginPath();q.moveTo(0,j*12-31);
          q.bezierCurveTo(218,-136+j*13,427,76+j*13,794,-49+j*12);
          q.lineWidth=rhythm?(j%2?3:12):7;
          q.strokeStyle=j%2?ink:acid;q.stroke();
        }
        q.restore();
      }else{
        rect(110,486,810,8,4,'#d4cfc8');rect(110,486,42+p*736,8,4,acid);
        circle(152+p*736,490,15,ink);
      }
    }else if(mode==='team'){
      label('Team-up',56,101,73,snow);
      const profiles=teamCards();
      for(let i=0;i<3;i++){
        if(!profiles[i]){
          rect(73+306*i,143,278,336,18,'#38424a');
          label('+',212+306*i,335,90,snow,'center');
          continue;
        }
        const [animal,skill,bg]=profiles[i];
        q.save();q.translate(212+306*i,279-(i===active?10:0));
        if(i===active)rect(-146,-143,292,350,23,'#f2c12e');
        rect(-139,-136,278,336,18,bg);
        circle(0,-12,92,'#d3cbbe');
        label(animal,0,113,39,ink,'center');
        label(skill,0,166,31,ink,'center',550);
        q.restore();
      }
      for(let i=0;i<3;i++)circle(821+53*i,87,17,profiles[i]&&(active<0||i===active)?'#efece5':'#6a6862');
    }else{
      rect(0,0,1024,576,0,snow);
      rect(0,0,1024,16,0,acid);
      for(let i=0;i<3;i++)circle(67+36*i,68,10,['#f26b38','#b8b4ac','#b8b4ac'][i]);
      logo();
    }
    const sheen=ctx.createLinearGradient(0,0,552,576);
    sheen.addColorStop(0,'#ffffff23');sheen.addColorStop(.45,'#ffffff00');sheen.addColorStop(.6,'#dcad7d09');sheen.addColorStop(1,'#ffffff00');
    q.fillStyle=sheen;q.fillRect(0,0,1024,576);q.restore();slide.needsUpdate=true;
  }
  const views={
    home:[-.269,.435,13.191,1.876,0,.081],
    lecture:[.151,.208,12.285,2.418,.098,-.427],
    kerning:[.142,.217,12.286,2.438,.091,-.408],
    team:[.085,.196,11.835,2.521,.21,-.661]
  };
  const focus=[0,0,0];
  // Static desk accessories and binding hardware can share their finishes.
  for(const part of [samples,pot,set,worktop])for(const mesh of [...part.children]){
    if(mesh.isMesh&&!mesh.material.transparent)fixed.attach(mesh);
  }
  merge(fixed);
  let intro=true,team=0,tutorial=0,grid=0,attention=0,previous='',lastDraw=-5,lastValue=-1;
  function update({time=0,overview=0,dt=0,x=0,y=0,progress=0,action='home',near=false,still=false}={}){
    const t=still?1.5:time;
    const response=(a,b,s=5)=>intro||still?b:a+(b-a)*(1-exp(-s*dt));
    const look=near&&!still;
    team=response(team,+(action==='team'));
    grid=response(grid,+(action==='lecture'));
    tutorial=response(tutorial,+(action==='kerning'));
    attention=response(attention,+look,6.5);
    const p=lesson&&action==='lecture'?lesson.progress:still ? .45 : look ? min(1,max(0,.5+.5*x)) : .5+.5*sin(t*1.108);
    const mode=action==='home'?'studio':action;
    const limit=teamCards().length;
    const active=mode!=='team'||still||!limit?-1:look?Math.min(limit-1,x<-.193?0:x<.193?1:2):Math.floor(t*.563)%limit;
    showTeam(teamCards(),active,mode==='team'?team:0);
    const match=teamCards()[active]?.[0];
    for(let i=0;i<3;i++)focus[i]=response(focus[i],+(match===examples[i][0]),6.1);
    // Reuse the screen texture between gestures, including the entire home view.
    const value=mode==='studio'?0:mode==='team'?active+(lesson?.version||0)*4:
      mode==='lecture'&&lesson?p+lesson.n*10000+lesson.g*100+lesson.m*2:mode==='kerning'&&lesson?lesson.version:p;
    if(mode!==previous || (abs(value-lastValue)>.001 && (still || abs(t-lastDraw)>=.08))){
      draw(mode,p,still,active);lastDraw=t;lastValue=value;previous=mode;
    }
    const beat=still?0:sin(2.041*t);
    const teaching=grid+tutorial;
    // The teaching screen slides along two guide rails, clearing the students.
    board.position.y=2.348+1.061*team+.834*teaching;
    head.rotation.y=.084*beat+.319*teaching-.424*team+attention*(x*.35-.092);
    head.rotation.x=.024*beat-.118*teaching-.133*y*attention;
    head.rotation.z=.041*beat+.106*attention-.143*focus[1];
    bird.rotation.y=.718+teaching*.302-.314*team;
    for(const [s,wing] of wings)wing.rotation.z=s*(.041+team*.53+attention*.14+.033*beat+focus[1]*.36);
    for(const [j,a] of [koala,cockatoo].entries()){
      const signal=still?0:sin(t*1.87+1.73*j);
      const nod=focus[j*2];
      a.o.position.x=a.shade.position.x=a.x-.171*team;
      a.o.position.z=a.shade.position.z=a.z+team*(j===0?.427:.512);
      a.body.rotation.y=(j===0?-.947:-1.053)+team*.627-teaching*.921+signal*.047;
      a.h.rotation.y=.108*signal+attention*.142*x;
      a.h.rotation.z=(j===0?.064:-.051)*(1+nod*2.4)+.053*signal;
      a.h.rotation.x=.041*signal-.125*teaching-.065*y*attention+team*.071*beat-nod*.105;
      a.h.position.y=1.146+.062*nod;
    }
    const spread=teaching+team;
    const spacing=tutorial*(.075-.124*p),split=grid*(p>.62?.139:p>.26?0:-.139);
    for(let i=0;i<tiles.length;i++){
      const {tile,shade,w,d,x,z}=tiles[i],col=i%3;
      // Lift the navy tile as it moves over the linen one between layouts.
      const lift=i===1 ? min(1,8*spread,10*(1-spread))*.187 : 0;
      tile.position.x=shade.position.x=x*(1-spread)+(-.806+.872*col)*spread+
        spacing*(col-1)+split*(col===1?1:.5);
      tile.position.z=shade.position.z=z*(1-spread)+(i<3?-.473:.452)*spread;
      tile.scale.x=1+(.729/w-1)*spread+split*(1-col)/w;
      tile.scale.z=1+(.723/d-1)*spread;
      tile.position.y=.299+lift+(.04+.031*sin(t*2.063+i*.869))*spread;
      shade.scale.x=tile.scale.x;shade.scale.y=tile.scale.z;
    }
    compose(views,action,dt,still,x,progress,overview);
    intro=false;
  }
  return {scene,camera,orbitCenter,cast:[bird,koala.body,cockatoo.body],actions:[['studio','CoLab'],['lecture','Live grid'],['kerning','Kerning'],['team','Team-up']],update};
};
