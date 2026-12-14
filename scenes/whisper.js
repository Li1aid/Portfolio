/* Whisper Field. The cutaway always keeps the two far walls of the four-screen
   room, so the same panoramic landscape continues when the visitor turns it. */
window.MiniProjects.whisper = function (T, Kit) {
  'use strict';
  const studio = Kit.studio(T,{id:'whisper',top:0x393934,
    yaw:.395, elevation:.397, span:13.45, target:1.88 });
  const {scene,camera,stage,compose,orbitCenter,hoop,screw,axial,collar,mat,flat,box,ball,cylinder,group,tube,texture,shadow,merge} = studio;
  const {sin,cos,PI,max,min,exp,abs,pow} = Math, TAU=2*PI;
  let seed=1957;
  function random() { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  function mesh(parent,geo,material,x=0,y=0,z=0) {
    const obj=new T.Mesh(geo,material);
    obj.position.set(x,y,z); parent.add(obj); return obj;
  }
  const gunmetal=mat(0x2e3032,.32,.69), trim=mat(0x8e8b83,.35,.68),
    post=mat(0x464441,.37,.62), brass=mat(0xb48f60,.37,.57), milk=mat(0xebdecb,.53,.02),
    gold=flat(0xffe1ac), teal=flat(0xe7e3c7), smoked=mat(0x191d1d,.58,.09);
  const uTime={value:0}, night={value:0}, grassFocus={value:0}, touch={value:new T.Vector2(0,0)};
  const cx=-2.005,W=5.68;
  const frame=group(), walls=[];
  const landscape=texture(4096,768,(p,w,h)=>{
    // Each quarter of the panorama is a projection wall. The sky and the
    // reflected valley are continuous around all four corners of the room.
    const poly=(points,col)=>{
      p.fillStyle=col;p.beginPath();
      for(const [x,y] of points)p.lineTo(x,y);p.closePath();p.fill();
    };
    const sun=1572,skyline=392,base=205;
    const sky=p.createLinearGradient(0,0,0,h);
    for(const [y,col]of [[0,'#414158'],[107,'#8d6f80'],[226,'#cb8e7d'],[318,'#fab57d'],[390,'#ffe2af'],[501,'#cca88e'],[568,'#616477'],[768,'#2d3942']]){
      sky.addColorStop(y/h,col);
    }
    p.fillStyle=sky;p.fillRect(0,0,w,h);
    const glow=p.createRadialGradient(sun,base,13,sun,base,412);
    glow.addColorStop(0,'#ffe8a7');glow.addColorStop(.38,'#ffbf798b');glow.addColorStop(1,'#ffbd7100');
    p.fillStyle=glow;p.fillRect(0,0,w,h);
    for(let i=0;i<414;i++){
      const x=random()*w,y=random()*h*.33;
      p.fillStyle='rgba(255,249,228,'+(.37+random()*.6)*(1-y/260)+')';
      p.beginPath();p.arc(x,y,.67+random()*1.6,0,TAU);p.fill();
    }
    // Fine wisps formed by several ellipses belonging to one cloud bank.
    for(let i=0;i<58;i++){
      const x=random()*w,y=92+random()*227,l=87+random()*158;
      p.fillStyle=i%3?'#fff3c716':'#7a677313';
      for(let j=0;j<12;j++){
        const a=(random()-.5)*1.89;
        p.beginPath();p.ellipse(x+a*l,y-6*a+random()*7,l*(.12+.28*random()),1.2+random()*5.2*(1-a*a),-.035,0,TAU);p.fill();
      }
    }
    p.fillStyle='#fff6d4';p.beginPath();p.ellipse(sun,base,53,57,0,0,TAU);p.fill();
    // Signed silhouette samples avoid repeated triangular peaks. Each ridge
    // has different frequencies and a saddle below the warm light.
    for(let layer=0;layer<4;layer++){
      const row=[];
      for(let x=-3;x<w+7;x+=3){
        const a=x*TAU/w;
        const u=x-sun;
        const mountain=abs(83*sin(a*8-.912*layer)+53*cos(a*19+.393*layer))+abs(25*cos(a*33-.918*layer))+9*cos(a*71)+4*sin(a*188)+3*random();
        const notch=1-.814*exp(-u*u/32961);
        const y=338+layer*20-mountain*notch*(1.162-layer*.176);
        row.push([x,y]);
      }
      poly([...row,[w,skyline+5],[0,skyline+5]],['#b1827e','#936f73','#6b616f','#4a505f'][layer]);
      if(layer<3){
        for(let i=4;i<row.length-5;i++){
          const [x,y]=row[i],q=row[i+1];
          const shade=(row[i-3][1]-row[i+4][1])*(x<sun?-1:1);
          const d=(1-layer*.22)*(26+39*random());
          const bend=17*sin(x*.03)+19*cos(x*.051);
          poly([[x,y],q,[q[0]+bend+2,y+d],[x+bend-3,y+d*.945]],shade>-2?'#f0b09860':'#3b465838');
          if(y<236+layer*8){
            const drop=min((237-y+12*random())*.786,58);
            poly([[x,y],q,[q[0]+bend*.401+1,y+drop],[x+bend*.401-3,y+drop*.79]],shade>0?'#ffe3bbd9':'#dfb4a5bc');
          }
        }
      }
    }
    const water=401;
    // Trim the inverse reflections to the lake and add fine broken highlights.
    p.save();p.globalAlpha=.78;
    p.translate(0,water);p.scale(1,-.65);p.drawImage(p.canvas,0,0,w,water,0,-water,w,water);
    p.restore();
    const fog=p.createLinearGradient(0,293,0,614);
    for(const [at,c]of [[0,'#d6b39300'],[.285,'#fbc3a550'],[.334,'#ffe8b390'],[.391,'#ffc99840'],[1,'#324551de']])fog.addColorStop(at,c);
    p.fillStyle=fog;p.fillRect(0,295,w,397);
    for(let i=0;i<3361;i++){
      const x=w*random(),y=random()*194,r=1+random()*(9+y*.17);
      p.fillStyle=i%2?'#fedaba41':'#393f5a47';
      p.fillRect(x,water+y,r,.4+random()*1.932);
    }
    for(let i=0;i<382;i++){
      const f=random(),s=f*64;
      p.fillStyle='rgba(255,230,169,'+(.227+.673*random())*(1-.73*f)+')';
      p.fillRect(sun+(random()-.6)*(80+s*2),water+f*183,1+random()*(9+s*.24),1.87+random());
    }
    function fir(x,y,H,paint) {
      p.fillStyle=paint;p.fillRect(x-H*.011,y-H,H*.019,H*1.056);
      p.beginPath();
      for(let i=0;i<12;i++){
        const span=(.021+i*.01)*(random()*.53+.75)*H,cy=y-H*(1-i*.074);
        p.moveTo(x,cy-H*.066);p.lineTo(x-span,cy+H*.098);p.lineTo(x,cy+H*.078);p.lineTo(x+span,cy+H*.11);
      }
      p.fill();
    }
    for(let j=0;j<3;j++){
      const ink=['#464553','#363945','#253139'][j];
      const ground=x=>{
        const u=x-sun;
        return 439+65*j+47*sin(x*TAU/1024-1.3+j)+31*cos(x*TAU/512+j*2)+27*sin(x*TAU/2048)+103*exp(-u*u/(49012+j*5056));
      };
      const line=[];
      for(let x=0;x<=w;x+=7)line.push([x,ground(x)]);
      poly([...line,[w,h],[0,h]],ink);
      for(let x=0;x<w;x+=6+random()*8)fir(x,ground(x)+8,18+pow(random(),2.5)*(68+j*27),ink);
    }
    p.fillStyle='#213135';p.fillRect(0,710,w,58);
  });
  landscape.anisotropy=4;
  // Freestanding foreground cutouts occupy the slim dark reveal between the
  // projection and the grass. Different depths produce parallax as you orbit.
  const pinePaint=new T.ShaderMaterial({
    uniforms:{night},side:T.DoubleSide,
    vertexShader:`
      attribute vec3 color;
      varying vec3 bough;
      void main(){
        bough=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 bough;uniform float night;
      void main(){
        vec3 c=mix(bough,bough*vec3(.44,.68,1.19),night);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  function forest(wall,index){
    const pos=[],colors=[],indices=[];
    const swatch=new T.Color();
    function vertex(x,y,z,color,f){
      pos.push(x,y,z);swatch.set(color).multiplyScalar(f);
      colors.push(swatch.r,swatch.g,swatch.b);
      return pos.length/3-1;
    }
    function tri(a,b,c){indices.push(a,b,c)}
    function pine(x,y,z,h,palette,turn){
      const width=h*(.079+.038*random());
      const lean=.061*(random()-.5);
      const trunk=0x352e30;
      const t=vertex(x-.014,y,z,trunk,.71),v=vertex(x+.013,y,z,trunk,1);
      tri(t,v,vertex(x+lean,y+h,z,trunk,1));
      for(let i=0;i<16;i++){
        const u=i/16,cy=y+h*(1-.807*u),cz=z+.011*i/16;
        const dx=width*(.196+u*.851);
        for(const s of [-1,1]){
          const tint=s===turn?palette[1]:palette[0];
          const d=dx*(.783+.374*random())*s,bend=h*(.083+.044*random());
          const a=vertex(x+lean*(1-u),cy,cz,tint,1.19);
          const b=vertex(x+d*.821,cy-.651*bend,cz+d*.035,tint,.92);
          const c=vertex(x+d,cy-bend,cz,tint,.73);
          const d0=vertex(x+d*.692,cy-bend*.803,cz+.009,tint,.832);
          const e=vertex(x+d*.51,cy-bend*1.087,cz+.011,tint,.723);
          const f=vertex(x,cy-bend*1.41,cz+.009,tint,.598);
          tri(a,b,d0);tri(b,c,d0);tri(d0,e,f);tri(a,d0,f);
        }
      }
    }
    for(let row=0;row<2;row++){
      const z=.074+row*.122,paint=row?[0x1b2a2b,0x32453c]:[0x253038,0x3d4541];
      for(let j=0;j<19;j++){
        const x=-2.52+j*.277+(random()-.5)*.069;
        const gap=index===1?1-.813*exp(-x*x/1.386):.901;
        const h=.466+(.881+.343*row)*pow(random(),1.571)*gap;
        pine(x,.201+.117*(1-row),z,h,paint,index===1?x>0?-1:1:1);
      }
    }
    const silhouettes=[[[-2.09,2.044],[-1.301,1.76],[1.61,2.12],[2.43,2.789]],
      [[-2.384,2.368],[-1.913,1.991],[1.761,1.686],[2.231,2.506]],
      [[-2.233,2.536],[-1.493,1.739],[1.269,1.83],[2.253,2.283]],
      [[-2.21,2.373],[-1.48,1.872],[.808,2.002],[2.197,2.392]]];
    for(const [x,h]of silhouettes[index])pine(x,.156,.274,h,[0x16272b,0x35443d],x>0?-1:1);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);
    mesh(wall,geo,pinePaint);
  }
  const panoGeo=new T.PlaneGeometry(W-.008,3.93);
  const panel = new T.ShaderMaterial({
    uniforms:{mapP:{value:landscape},twilight:night,t:uTime},
    vertexShader:`
      attribute float strip;
      varying vec2 coord;
      void main(){
        coord=vec2((uv.x+strip)*.25,uv.y);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 coord;
      uniform sampler2D mapP; uniform float twilight,t;
      void main(){
        vec3 c=texture2D(mapP,coord).rgb;
        float y=coord.y;
        float k=dot(c,vec3(.34,.43,.23));
        vec3 moon=mix(vec3(.013,.024,.043),vec3(.32,.43,.54),pow(k,1.55));
        moon+=vec3(.25,.321,.375)*pow(k,2.1);
        moon+=vec3(.31,.22,.051)*smoothstep(.76,.85,k);
        moon+=.026*c.bgr;
        float sky=smoothstep(.44,.86,y);
        vec2 u=coord*vec2(380.,73.);
        float seed=fract(sin(dot(floor(u),vec2(133.44,48.182)))*3815.432);
        vec2 f=fract(u)-.5;
        float star=(1.-smoothstep(.021,.134,length(f)))*smoothstep(.922,.981,seed);
        moon+=vec3(.983,.996,1.)*star*sky*(.68+.29*sin(t*.86+seed*178.));
        // Fine horizontal sparkles follow the reflected sun, confined to water.
        float lake=smoothstep(.281,.391,y)*(1.-smoothstep(.462,.475,y));
        vec2 glint=vec2(coord.x-.3838,0.);
        lake*=exp(-dot(glint,glint)*2100.)*pow(.5+.5*cos(y*387.+sin(t*1.23+coord.x*578.)*2.),5.);
        vec3 col=mix(c,moon,twilight)+lake*mix(vec3(.131,.116,.084),vec3(.15,.22,.239),twilight);
        col*=.94+.048*sin(t*.81+coord.x*7.);
        col+=.013*smoothstep(.8,1.,y)*vec3(.46,.65,1.);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  for(let i=0;i<4;i++){
    const angle=(1-i)*PI/2,nx=sin(angle),nz=cos(angle);
    const wall=group(stage,cx-nx*W/2,0,-nz*W/2);
    wall.rotation.y=angle;
    const g=panoGeo.clone();g.setAttribute('strip',new T.Float32BufferAttribute([i,i,i,i],1));
    mesh(wall,g,panel,0,2.095,.014);
    box(wall,gunmetal,0,2.106,-.089,W+.064,4.197,.199,.046,2);
    box(wall,trim,0,4.165,-.107,W+.042,.043,.209,.014,1);
    box(wall,gunmetal,0,.078,.045,W,.154,.176,.023,1);
    box(wall,teal,0,.143,.135,W-.116,.015,.013);
    box(wall,smoked,0,4.09,.034,W+.026,.108,.119,.023);
    box(wall,brass,0,4.084,.107,W-.24,.013,.017);
    for(let x of [-2.818,2.818])box(wall,gunmetal,x,2.116,.023,.057,4.058,.074,.013);
    for(let x of [-1.815,0,1.815]){
      box(wall,trim,x,4.084,.147,.158,.132,.27,.024,1);
      const projector=box(wall,smoked,x,3.992,.233,.468,.184,.324,.035,2);projector.rotation.x=.24;
      const lens=cylinder(wall,gunmetal,x,3.959,.394,.077,.09,.122,20);lens.rotation.x=1.825;
      for(let j=0;j<5;j++)box(wall,gunmetal,x-.139+j*.069,4.088,.218,.024,.018,.15,.006,1).rotation.x=.24;
      const bezel=cylinder(wall,trim,x,3.95,.43,.083,.08,.028,20);
      bezel.rotation.x=1.825;
      const light=cylinder(wall,teal,x,3.941,.458,.051,.051,.01,20);light.rotation.x=1.825;
    }
    // Vented service covers, mounting stiles and flush hardware on the back.
    for(let x of [-2.712,0,2.712]){
      box(wall,post,x,2.065,-.2,.076,4.08,.05,.019);
      for(let y of [.16,2.07,3.967])
        cylinder(wall,brass,x,y,-.229,.024,.024,.016,12).rotation.x=-PI/2;
    }
    for(const x of [-1.36,1.36]){
      for(let j=0;j<5;j++)box(wall,smoked,x,3.60+.061*j,-.192,1.641,.026,.012,.004,1);
    }
    // Track shoes clamp to the top beam. Lens stops are independent of the
    // picture, avoiding a high-contrast stripe over the panoramic projection.
    for(const x of [-1.815,0,1.815]){
      for(const u of [-1,1]){
        box(wall,trim,x+u*.17,4.112,.211,.042,.173,.064,.021,1);
        screw(wall,brass,smoked,x+u*.17,4.147,.246,.023);
      }
      const lens=hoop(wall,brass,x,3.943,.453,.075,.011,'z',24);lens.rotation.x=.254;
      for(const u of [-1,1])box(wall,brass,x+.31*u,4.089,.116,.109,.054,.044,.017,1);
    }
    for(const x of [-2.727,2.727]){
      for(const y of [.198,1.534,2.726,3.993])screw(wall,trim,smoked,x,y,.08,.04);
    }
    for(const u of [-1,1]){
      box(wall,post,u*2.762,2.084,.038,.077,4.105,.101,.026,1);
      box(wall,brass,u*2.756,2.132,.096,.013,3.936,.013);
    }
    box(wall,gunmetal,0,4.199,-.031,5.742,.108,.249,.019,1);
    for(let j=-34;j<=34;j++)box(wall,smoked,.079*j,4.259,-.046,.036,.012,.142);
    forest(wall,i);
    merge(wall); walls.push([wall,nx,nz]);
  }
  const bearing=new T.Vector3();
  const before=scene.onBeforeRender;
  scene.onBeforeRender=function(renderer,s,cam,...other){
    if(before)before.call(this,renderer,s,cam,...other);
    cam.getWorldDirection(bearing);
    for(const [wall,nx,nz] of walls)wall.visible=bearing.x*nx+bearing.z*nz<-.0001;
  };
  box(frame,post,cx,.041,0,5.945,.095,5.925,.04);
  box(frame,mat(0x263128,.93,.0),cx,.09,0,5.649,.05,5.641,.024);
  // Dynamic turf. The light follows touch history instead of jumping directly
  // to the cursor. Every blade has a fixed root and a compliant tip.
  const verts=[],uvs=[],inds=[],randoms=[];
  for(let i=0;i<8630;i++){
    const a=cx+(random()-.5)*5.58,b=(random()-.5)*5.56,l=.077+random()*.122,
      r=.009+random()*.011,u=random()*TAU, dx=cos(u)*r,dz=sin(u)*r,s=random(),k=verts.length/3;
    for(let f=0;f<3;f++){
      const h=f*.5,w=f===2?.032:1-.29*f;
      for(let side of [-1,1]){
        verts.push(a+side*dx*w+l*h*h*.24*sin(u),.107+l*h,b+side*dz*w);
        uvs.push(a,b);randoms.push(h,s);
      }
    }
    inds.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4,k+4,k+3,k+5);
  }
  const carpet=new T.BufferGeometry();
  carpet.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  carpet.setAttribute('root',new T.Float32BufferAttribute(uvs,2));
  carpet.setAttribute('nature',new T.Float32BufferAttribute(randoms,2));
  carpet.setIndex(inds);
  const turf=new T.ShaderMaterial({side:T.DoubleSide,
    uniforms:{t:uTime,night,focus:grassFocus,touch},
    vertexShader:`
    attribute vec2 root,nature;
    uniform float t,night,focus;
    uniform vec2 touch;
    varying vec3 grass;
    float pool(vec2 p,float radius) {return exp(-dot(p,p)/(radius*radius));}
    void main(){
      float h=nature.x, a=nature.y;
      vec2 away=root-touch;
      float wind=sin(root.x*2.3+t*1.27+sin(root.y*2.2)+a*.65);
      float ripple=pool(away,.64+.31*focus);
      float g=ripple*(.91+focus*.56)+.34*pool(root-vec2(-2.05,-.82),.57);
      vec3 p=position;
      p.xz+=h*h*(.042*wind*vec2(1.,.4)+away*.29*ripple);
      p.y+=h*h*g*.097;
      vec3 green=mix(vec3(.024,.044,.031),vec3(.181,.285,.106),a*.78);
      green=mix(green,green*vec3(.31,.56,.92),night);
      float fog=pool(root-vec2(-2.13,0.),2.05);
      float wave=sin(length(away)*13.-t*2.)*.5+.5;
      g+=wave*pool(away,1.294)*.084*focus;
      float wash=1.-.72*pool(root-vec2(-3.51,1.13),.69)-.65*pool(root-vec2(-.61,1.42),.6)-.59*pool(root-vec2(-2.05,-.82),.39);
      grass=green*(.33+h*.67)*(.36+.96*fog+.09*wind)*wash;
      grass+=g*mix(vec3(.172,.391,.139),vec3(.568,.794,.372),h*h)*(.38+h*.65);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
      varying vec3 grass;
      void main(){gl_FragColor=vec4(grass,1.);
       #include <colorspace_fragment>
      }`
  });
  mesh(stage,carpet,turf);
  // A pair of low, continuous lounge shells from the Cube concept drawing.
  const resin=mat(0xe0dcd1,.39,.09),seat=mat(0xbbafa0,.74,.015), pipe=mat(0x776a60,.48,.25);
  Kit.surface(seat,'leather');Kit.surface(resin,'porcelain');
  function chaise(x,z,turn) {
    const o=group(stage,x,.124,z);o.rotation.y=turn;
    const profile=new T.CatmullRomCurve3([
      [0,.084,.31],[0,.063,.05],[0,.12,-.283],[0,.34,-.477],[0,.71,-.518],
      [0,.984,-.601],[0,1.056,-.55],[0,1.025,-.442],[0,.718,-.346],
      [0,.394,-.19],[0,.286,.123],[0,.373,.529],[0,.307,.612],[0,.168,.52]
    ].map(v=>new T.Vector3(...v)),true);
    const pos=[],idx=[],n=44,m=20;
    for(let j=0;j<=m;j++){
      const f=j/m*2-1,s=sin(f*PI*.5),u=1-.08*pow(s,6);
      for(let i=0;i<n;i++){
        const p=profile.getPoint(i/n),y=p.y;
        pos.push(.479*s, .43+(y-.43)*u+(.214*pow(max(0,1-abs(p.z)*1.48),.91)+.054)*pow(s,4),p.z*u);
        if(j<m){
          const a=j*n+i,b=j*n+(i+1)%n;
          idx.push(a,b,a+n,a+n,b,b+n);
        }
      }
    }
    for(let k=0;k<2;k++){
      const edge=pos.length/3, section=[];
      for(let i=0;i<n;i++){
        const j=(m*n*k+i)*3;
        section.push(new T.Vector2(pos[j+1],pos[j+2]));
        pos.push(pos[j],pos[j+1],pos[j+2]);
      }
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(section,[]))
        idx.push(edge+a,edge+(k?b:c),edge+(k?c:b));
    }
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute(pos,3));shape.setIndex(idx);shape.computeVertexNormals();
    resin.side=T.DoubleSide;
    mesh(o,shape,resin);
    for(let sign of [-1,1]){
      const line=[[.83,-.471],[.59,-.374],[.479,-.23],[.433,.065],[.407,.321],[.362,.518]];
      tube(o,pipe,line.map(([y,z])=>[.356*sign,y,z]),.014,17,6);
    }
    const seam=[];
    for(let j=0;j<44;j++){
      const p=profile.getPoint(j/44);
      const h=.43+(p.y-.43)*.92+.214*pow(max(0,1-abs(p.z)*1.48),.91)+.054;
      seam.push([.477,h,.92*p.z]);
    }
    for(const s of [-1,1])tube(o,pipe,seam.map(([x,y,z])=>[s*x,y,z]),.011,56,6,true);
    const cushion=ball(o,seat,0,.557,-.225,.345,.096,.469,18);cushion.rotation.x=1.161;
    ball(o,seat,0,.359,.215,.376,.094,.303,18);
    ball(o,gunmetal,0,.084,.012,.359,.063,.417,14);
    merge(o);
  }
  chaise(-3.61,1.21,2.393);
  chaise(-.554,1.44,-2.392);
  const stone=mat(0xf3d6b9,.68,.01), warm=mat(0xc48f75,.66,.01), hair=mat(0x4a3f39,.74,.04),
    dark=mat(0x363c40,.74,.03), rose=mat(0xb96947,.75,.014),
    blue=mat(0x65838a,.79,.016), shoes=mat(0xf8efdd,.62,.02);
  // Each figure is a small painted casting with its own silhouette. The hip,
  // knee, foot and shoulder landmarks are shared by the seated and standing poses.
  const soles=mat(0x504e4a,.64,.05), pupil=mat(0x2c2827,.4,.03);
  const painted=Kit.surface(mat(0xffffff,.649,.041,{vertexColors:true}),'matte');
  function person(x,z,yaw,size,coat,skin,pose) {
    const indoor=x<.87, sit=pose===2, reach=pose===1||pose===3, long=pose===1||pose===4;
    const o=group(stage,x,indoor?.131:.103,z);
    o.scale.setScalar(size);o.rotation.y=yaw;
    const hip=sit?.566:.78, hZ=sit?-.148:.02,hY=hip+.69;
    function segment(a,b,ra,rb,m) {
      a=new T.Vector3(...a);b=new T.Vector3(...b);
      const c=a.clone().add(b).multiplyScalar(.5),d=b.clone().sub(a);
      const seg=cylinder(o,m,c.x,c.y,c.z,rb,ra,d.length(),14);
      seg.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return seg;
    }
    const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
    for(const s of [-1,1]){
      const foot=[s*(reach?.168:.121),.089,sit?.85:.107*s],
        knee=[s*.108,sit?.546:.426,sit?.64:.041+.071*s], top=[s*.093,hip,0];
      segment(foot,knee,.06,.08,dark);segment(knee,top,.079,.105,dark);
      segment(mix(foot,knee,.094),mix(foot,knee,.16),.068,.069,dark);
      ball(o,dark,...knee,.083,.079,.081,12);
      const toe=ball(o,shoes,foot[0],.068,foot[2]+.044,.078,.061,.136,14);
      const sole=box(o,soles,foot[0],.019,foot[2]+.046,.147,.038,.246,.019,1);
      toe.rotation.y=sole.rotation.y=s*.126;
      const shoulder=[s*.172,hip+.377,hZ*.6], lifted=reach&&s===1;
      const elbow=[s*(lifted?.38:.226),hip+(lifted?.583:.158),lifted?.125:sit?.046:.012];
      const wrist=[s*(lifted?.443:sit?.135:.213),hip+(lifted?.826:sit?.118:-.057),lifted?.274:sit?.307:.088];
      segment(shoulder,elbow,.085,.062,coat);
      segment(elbow,mix(elbow,wrist,.87),.061,.051,coat);
      segment(mix(elbow,wrist,.82),mix(elbow,wrist,.96),.057,.05,coat);
      ball(o,coat,...shoulder,.083,.087,.083,12);
      ball(o,coat,...elbow,.062,.065,.062,10);
      const hand=ball(o,skin,...mix(elbow,wrist,1.112),.04,.072,.04,12);
      hand.rotation.x=lifted?.363:sit?1.58:-.136;
      ball(o,skin,wrist[0]-.034*s,wrist[1]+(lifted?.018:-.016),wrist[2]+.025,.019,.036,.018,9);
    }
    ball(o,dark,0,hip-.025,.005,.181,.114,.119,14);
    // Cut the sweatshirt from a series of elliptical rings. Its shoulder seam
    // follows the neck instead of jumping from a cylinder into a sphere.
    const body=[],idx=[],n=22;
    const profile=[[-.074,.155,.103],[-.057,.182,.123],[-.012,.19,.136],[.042,.2,.141],[.22,.178,.13],[.308,.2,.14],[.381,.211,.139],[.433,.18,.119],[.465,.105,.084],[.468,.069,.066]];
    for(const [i,[y,w,d]] of profile.entries())for(let j=0;j<n;j++){
      const a=TAU*j/n;
      body.push(w*cos(a),hip+y,d*sin(a)+y*hZ*1.17);
      if(i){
        const k=i*n+j,b=i*n+(j+1)%n;idx.push(k-n,k,b-n,b-n,k,b);
      }
    }
    const torso=new T.BufferGeometry();
    torso.setAttribute('position',new T.Float32BufferAttribute(body,3));torso.setIndex(idx);torso.computeVertexNormals();
    mesh(o,torso,coat);
    segment([0,hip+.424,hZ*.62],[0,hip+.602,hZ],.061,.055,skin);
    const collar=cylinder(o,coat,0,hip+.468,hZ*.558,.097,.109,.046,16);
    collar.scale.z=.881;
    if(!sit){
      ball(o,coat,0,hip+.395,-.106,.154,.113,.116,14);
      tube(o,coat,[[-.129,hip+.46,-.056],[0,hip+.473,-.15],[.129,hip+.46,-.056]],.025,10,7);
      tube(o,coat,[[-.119,hip+.092,.114],[-.078,hip+.152,.135],[0,hip+.166,.142],[.078,hip+.152,.135],[.119,hip+.092,.114]],.008,10,5);
    }
    if(!sit){
      // Piping, soft cuffs and the two stitch channels on the hood.
      for(const s of [-1,1]){
        tube(o,coat,[[s*.064,hip+.451,.102],[s*.069,hip+.374,.149],[s*.077,hip+.26,.141]],.007,8,5);
        ball(o,trim,s*.077,hip+.256,.144,.011,.019,.011,8);
      }
      tube(o,coat,[[-.121,hip+.418,-.122],[0,hip+.414,-.212],[.121,hip+.418,-.122]],.012,8,5);
    }
    const head=group(o,0,hY,hZ);
    head.rotation.x=sit?-.042:reach?-.36:-.244;
    head.rotation.y=reach?.241:-.072;
    ball(head,skin,0,-.002,0,.129,.156,.134,18);
    ball(head,skin,0,-.053,.038,.108,.107,.099,16);
    ball(head,hair,0,.071,-.023,.145,.116,.148,16);
    ball(head,hair,0,.009,-.076,.136,.135,.091,16);
    for(const side of [-1,1]){
      ball(head,hair,side*.111,.035,-.014,.028,.072,.08,10);
      ball(head,skin,side*.122,-.017,0,.024,.036,.023,9);
      ball(head,pupil,side*.05,.001,.124,.011,.014,.01,8);
    }
    ball(head,skin,0,-.023,.133,.019,.024,.02,9);
    if(long){
      ball(head,hair,0,.096,-.137,.085,.084,.093,14);
      ball(head,hair,.013,-.023,-.161,.059,.143,.057,14).rotation.x=.224;
    }else if(pose===0||pose===3){
      ball(head,coat,0,.108,-.011,.151,.107,.151,20);
      const cap=ball(head,coat,0,.071,.133,.138,.02,.116,16);
      cap.rotation.x=.149;
      ball(head,coat,0,.212,-.021,.021,.013,.021,8);
    }
    for(const s of [-1,1]){
      ball(head,shoes,.051*s-.003,.005,.134,.0036,.0042,.0024,6);
      ball(head,hair,s*.054,.028,.123,.023,.006,.006,8).rotation.z=s*.082;
    }
    tube(head,hair,[[-.024,-.059,.129],[0,-.063,.133],[.024,-.059,.129]],.0031,6,4);
    if(long){
      for(let n=0;n<4;n++){
        const a=n*PI*.5;
        ball(head,hair,.039*cos(a),.113+.036*sin(a),-.157,.047,.054,.059,11);
      }
    }
    head.updateMatrix();
    for(const part of [...head.children]){part.applyMatrix4(head.matrix);o.add(part)}
    o.remove(head);Kit.tintBatch(T,o,painted);return o;
  }


  person(-2.01,-.818,-2.921,1.08,milk,warm,1);
  person(-3.61,1.21,2.393,.961,blue,stone,2);
  const strand=group(), garden=group();
  const flagstone=Kit.surface(mat(0x484845,.68,.05),'stone'),inlay=mat(0x716554,.45,.23);
  box(garden,smoked,2.978,.038,0,3.912,.076,5.877,.037,1);
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)
    box(garden,flagstone,1.514+.974*i,.078,-2.4315+.9726*j,.963,.05,.963,.018,1);
  for(let s of [-1,1]){
    for(let x of [1.189,4.746]){
      const z=s*2.698;
      cylinder(strand,post,x,2.021,z,.043,.063,3.887,14);
      cylinder(strand,brass,x,.221,z,.082,.118,.296,18);
      cylinder(strand,gunmetal,x,.116,z,.152,.17,.042,18);
      cylinder(strand,brass,x,3.934,z,.082,.076,.167,16);
      ball(strand,gold,x,4.026,z,.055,.046,.055,12);
    }
    box(strand,post,2.967,3.93,2.698*s,3.566,.09,.09,.03,1);
    box(strand,brass,2.967,3.882,2.698*s,3.56,.016,.08);
    for(let j=0;j<3;j++){
      const x=1.81+j*1.157;
      box(strand,brass,x,3.919,2.698*s,.097,.121,.118,.022,2);
      cylinder(strand,gunmetal,x,3.992,2.698*s,.026,.026,.025,12);
    }
    for(let j=0;j<3;j++)box(garden,brass,2.965,.109,(2.62+j*.087)*s,1.067,.012,.024);
  }
  for(let i=0;i<11;i++)for(let x of [1.187,4.741])
    cylinder(garden,i%2===1?gold:inlay,x,.109,-2.152+i*.43,.029,.029,.014,10);
  // Floor guides and low troughs separate the two installations without
  // putting a barrier across the entrance. The dotted lights stay at foot level.
  const planter=mat(0x353b3b,.521,.415),fillet=mat(0xc4a173,.271,.715);
  const mulch=mat(0x2c332b,.831,.014);
  const fernPosition=[],fernColor=[],fernFace=[];
  function grassLeaf(x,y,z,a,d,h,hue){
    const start=fernPosition.length/3,v=new T.Color(hue);
    const w=.013+.014*random();
    for(let i=0;i<=3;i++){
      const u=i/3,slip=u*u*d,step=w*(1-u*u*.941);
      for(const s of [-1,1]){
        fernPosition.push(x+slip*cos(a)-s*step*sin(a),y+h*(sin(u*2.031)*.83+.144*u),z+slip*sin(a)+s*step*cos(a));
        const f=.39+.766*u;fernColor.push(v.r*f,v.g*f,v.b*f);
      }
      if(i<3){const j=start+2*i;fernFace.push(j,j+1,j+2,j+1,j+3,j+2)}
    }
  }
  for(const x of [1.189,4.746]){
    for(const z of [-1.938,-.965,0,.965,1.938]){
      box(garden,planter,x,.177,z,.348,.153,.936,.048,1);
      box(garden,mulch,x,.252,z,.313,.038,.878,.018,1);
      for(const s of [-1,1])box(garden,fillet,x+.167*s,.226,z,.018,.028,.904);
      for(let j=0;j<16;j++){
        const b=z+(random()-.5)*.745,dx=x+(random()-.5)*.136,h=.062+.203*random();
        for(let i=0;i<6;i++)grassLeaf(dx,.261,b,i*TAU/6+random(),.032+.12*random(),h*(.684+.545*random()),[0x637055,0x768260,0x3c5041,0x545d40][i%4]);
      }
    }
    for(let i=0;i<6;i++){
      const z=(i-2.5)*.957;
      cylinder(garden,brass,x,.259,z,.067,.074,.082,12);
      cylinder(garden,gold,x,.305,z,.052,.053,.028,12);
    }
  }
  const leaves=new T.BufferGeometry();
  leaves.setAttribute('position',new T.Float32BufferAttribute(fernPosition,3));
  leaves.setAttribute('color',new T.Float32BufferAttribute(fernColor,3));
  leaves.setIndex(fernFace);leaves.computeVertexNormals();
  mesh(garden,leaves,mat(0xffffff,.788,.016,{side:T.DoubleSide,vertexColors:true}));
  // A small brass socket locates each fabric flower on the three-by-three plan.
  const poolRings=[];
  for(let i=0;i<9;i++){
    const x=1.81+(i%3)*1.157,z=(Math.floor(i/3)-1)*1.58;
    hoop(garden,inlay,x,.109,z,.358,.009,'y',32,5);
    for(let j=0;j<6;j++){
      const a=TAU*j/6;
      box(garden,inlay,x+.327*sin(a),.11,z+.327*cos(a),.018,.008,.053).rotation.y=a;
    }
    const live=group(stage,x,.117,z);
    hoop(live,fillet,0,0,0,.319,.011,'y',32,5);
    poolRings.push(live);
  }
  for(const z of [-2.698,2.698])for(const x of [1.189,4.746]){
    for(const y of [.193,.343,3.779,3.935])hoop(strand,fillet,x,y,z,y<1?.091:.067,.021,'y',16,5);
    const s=x>2?-1:1;
    tube(strand,brass,[[x,3.593,z],[x+s*.094,3.738,z],[x+s*.341,3.91,z]],.022,8,6);
    for(let i=0;i<3;i++){
      const a=i*TAU/3;
      cylinder(strand,brass,x+.122*cos(a),.142,z+.122*sin(a),.025,.025,.029,10);
    }
  }
  merge(garden);
  const demo=window.Studio?.state.field;
  // Read the touch pad in plan view. The same grid indexes each visitor,
  // both contact shadows and the flowers illuminated by their presence.
  const visitors=Array.from({length:9},(_,i)=>{
    const x=1.81+(i%3)*1.157,z=(Math.floor(i/3)-1)*1.58;
    return [x,z,[.8,.24,-.898,.831,-.735,-1,.64,-.731,.23][i],
        [.93,.86,.928,.962,1,.94,.85,1.087,.98][i],
        [blue,rose,milk,rose,blue,milk,milk,blue,rose][i],i%2?warm:stone,
        [3,4,0,4,0,1,0,3,4][i]];
  });
  const initial=[false,false,true,true,false,false,false,true,false];
  const occupied=i=>demo?demo.guests[i]:initial[i];
  const party=visitors.map((args,i)=>{
    if(!demo&&!initial[i])return null;
    const [x,z]=args;
    const guest=person(...args);
    const footprint=shadow(stage,x,.113,z,1.04,.823,.88);
    const contact=shadow(stage,x-.18,.112,z+.28,1.42,.693,.49);
    contact.rotation.order='YXZ'; contact.rotation.y=.968;
    return [guest,footprint,contact];
  });
  // The six-lobed pendants are instanced thin curved petals, not billboard
  // flowers. As someone approaches, they open radially from a hanging bud.
  const petalGeo=new T.BufferGeometry(), positions=[], indices=[], st=[];
  for(let j=0;j<=12;j++){
    const u=j/12,breadth=.012+.149*pow(max(0,sin(PI*pow(u,1.306))),.592);
    for(let i=0;i<=6;i++){
      const v=i/3-1;
      positions.push(v*breadth,.064*sin(PI*u)-.044*v*v*sin(PI*u)-.096*u+.054*pow(u,6.),.414*u+.022);
      st.push(v*.5+.5,u);
      if(i<6&&j<12){
        const n=j*7+i;indices.push(n,n+7,n+1,n+1,n+7,n+8);
      }
    }
  }
  petalGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  petalGeo.setAttribute('uv',new T.Float32BufferAttribute(st,2));
  petalGeo.setIndex(indices);petalGeo.computeVertexNormals();
  const lamps=[],radius=5.396;
  // Three spans over the same nine spaces as the interactive plan. Each
  // visitor has a large fixture, with two smaller buds between the rows.
  for(let row=0;row<3;row++){
    const x=1.81+row*1.157,sag=row===1?.64:.526,before=2.698;
    const y=z=>3.91+sag*(Math.cosh(z/before*1.42)-Math.cosh(1.42))/(Math.cosh(1.42)-1);
    tube(strand,post,Array.from({length:13},(_,i)=>[x,y(before-i*radius/12),before-i*radius/12]),.018,36,6);
    for(let j=-2;j<=2;j++){
      const z=j*.79,main=j%2===0,drop=main?.286+.051*(row+1)+.091*cos(2.122*(j+row)):.152+.059*row;
      const cy=y(z)-drop,scale=main?1:.595;
      cylinder(strand,brass,x,cy+drop*.5,z,.012,.012,drop,8);
      axial(strand,brass,x,y(z),z,.041,.093,'z',12);
      cylinder(strand,gunmetal,x,cy+.119,z,.036,.046,.092,12);
      cylinder(strand,brass,x,cy+.051,z,.041,.102*scale,.128,14);
      hoop(strand,fillet,x,cy+.057,z,.072*scale,.014,'y',18,5);
      hoop(strand,fillet,x,cy-.022,z,.103*scale,.013,'y',18,5);
      const core=group(stage,x,cy-.045,z);
      const glow=flat(0xffebbd);
      ball(core,glow,0,-.071*scale,0,.087*scale,.169*scale,.087*scale,12);
      for(let i=0;i<6;i++){
        const a=i*TAU/6,u=.074*scale*cos(a),v=.074*scale*sin(a);
        cylinder(strand,fillet,x+u,cy-.107*scale,z+v,.007,.007,.191*scale,6);
        cylinder(strand,gold,x+u,cy-.211*scale,z+v,.014,.023,.04*scale,7);
      }
      lamps.push({x,z,y:cy-.034,phase:random()*TAU,light:.5,scale,glow});
    }
  }
  merge(strand);merge(frame);
  const petals=new T.InstancedMesh(petalGeo,new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
    varying vec3 tint; varying vec2 st;
    void main() {
      st=uv;tint=instanceColor;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
    varying vec3 tint; varying vec2 st;
    void main(){
      // Curled silk with a translucent rib and fine radiating veins.
      float d=abs(st.x*2.-1.);
      float edge=smoothstep(.82,.995,d);
      float rib=exp(-.002*pow(94.5*d,2.));
      float vein=pow(max(0.,cos(39.*d+st.y*10.+sin(4.*st.y))),13.);
      float shade=.51+.46*st.y-.25*d*d+.08*vein+.085*rib;
      vec3 c=mix(vec3(1.,.686,.317),tint*shade,smoothstep(.02,.81,st.y));
      c+=vec3(.102,.071,.044)*(smoothstep(.903,.987,st.y)+.67*edge);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }),lamps.length*6);
  petals.instanceMatrix.setUsage(T.DynamicDrawUsage);
  petals.frustumCulled=false;
  stage.add(petals);
  const haze=texture(128,128,p=>{
    const g=p.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'rgba(255,237,182,1)');g.addColorStop(.25,'rgba(255,212,157,.7)');
    g.addColorStop(.62,'rgba(255,187,162,.12)');g.addColorStop(1,'rgba(255,149,146,0)');
    p.fillStyle=g;p.fillRect(0,0,128,128);
  });
  const fog=flat(0xffffff,{map:haze,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const spill=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI*.5),fog,lamps.length);
  spill.frustumCulled=false;stage.add(spill);
  const halo=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms:{disc:{value:haze}},transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 st; varying vec3 tint;
      void main(){
        st=uv; tint=instanceColor;
        vec4 v=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        v.xy+=position.xy*instanceMatrix[0].x;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec2 st; varying vec3 tint; uniform sampler2D disc;
      void main(){vec4 c=texture2D(disc,st); gl_FragColor=vec4(mix(vec3(1.,.86,.54),c.rgb,.39),c.a*clamp(3.36*tint.r,0.,.56));
        #include <colorspace_fragment>
      }`
  }),lamps.length);
  halo.frustumCulled=false;stage.add(halo);
  const motesGeo=new T.BufferGeometry(),seeds=[];
  for(let i=0;i<210;i++)seeds.push(cx+(random()-.5)*5.38,.32+pow(random(),1.9)*3.422,(random()-.5)*5.403);
  // The cluster by the upturned hand recalls the tiny lights in the study.
  for(let i=0;i<51;i++){
    const r=.262*random(),a=random()*TAU;
    seeds.push(-2.575+r*cos(a),2.01+r*sin(a),-1.128+.131*sin(2*a));
  }
  motesGeo.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
  const dust=new T.Points(motesGeo,new T.ShaderMaterial({
    uniforms:{t:uTime,focus:grassFocus,night},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float t,focus,night;varying float opacity;
      void main(){
        vec3 p=position;
        bool close=distance(position,vec3(-2.575,2.01,-1.128))<.33;
        p.x+=.084*sin(t*.5+p.y+p.z);p.y+=.09*cos(t*.745+p.x);
        opacity=(.41+.36*sin(1.16*t+p.x*3.+p.z*6.))*(.54+night*.63+focus*.39);
        if(close){
          p.x+=.11*cos(t*.75); p.y+=.067*sin(t*.93);
          opacity+=.29;
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=1.35+opacity*2.4;
      }`,
    fragmentShader:`
      varying float opacity;
      void main(){
        float circle=1.-smoothstep(.07,.51,length(gl_PointCoord-vec2(.5)));
        gl_FragColor=vec4(1.,.882,.718,opacity*circle);
      }`
  }));
  stage.add(dust);
  const tmp=new T.Object3D(), tint=new T.Color(), beam=new T.Color(),petalColors=[0xedac78,0xe8ae68,0xffc798,0xede0bf].map(c=>new T.Color(c));
  const rainbow=[0xcb7253,0xeea362,0xf3d69a,0xf4e3bb,0x9dbabc,0xb2948f].map(c=>new T.Color(c));
  let bloom=.18,first=true,hold=0;
  const views={
    home:[.33,.397,13.551,1.882,0,.058],
    grass:[.336,.701,10.057,1.753,-2.014,.377],
    night:[.28,.329,11.432,1.94,-.976,-.232],
    bloom:[.203,.326,9.79,2.02,2.359,.093]
  };
  // The inline study needs the entire installation in frame as we move
  // between rooms. The full-screen inspector keeps the macro lenses.
  const inline={...views,grass:[.315,.603,13.51,1.89,-.27,.14],night:[.25,.32,13.25,1.9,0,-.16],bloom:[-.28,.27,13.21,1.97,.27,.05]};
  const history=[];
  function update({time=0,overview=0,dt=0,x=0,y=0,progress=0,action='home',near=false,still=false}={}) {
    const ease=(a,b,k)=>first||still?b:a+(b-a)*(1-exp(-k*dt));
    const outdoor=action==='bloom', field=action==='grass';
    night.value=ease(night.value,action==='night'?1:outdoor?.48:field?.18:0,3.05);
    bloom=ease(bloom,outdoor?1:near?.34:0,2.93);
    grassFocus.value=ease(grassFocus.value,field?1:0,3.2);
    uTime.value=still?1.5:time;
    const t=uTime.value;
    const grass=grassFocus.value, twilight=night.value;
    if(still||first || t<hold||t-hold>.5)history.length=0;
    history.push({t,x:near?x*2.31:1.15*sin(t*.65),z:near?-y*2.1:.846*cos(t*.83)-.086});
    while(history.length>1&&history[1].t<=t-.12)history.shift();
    if(history.length>32)history.shift();
    const target=history[0];
    touch.value.set(ease(touch.value.x,cx+target.x,7.65),ease(touch.value.y,target.z,7.65));
    hold=t;
    if(demo?.touch&&!near)touch.value.set(cx+demo.touch.x,demo.touch.z);
    party.forEach((parts,i)=>{
      if(!parts)return;
      if(parts[0].visible!==occupied(i))for(const part of parts)part.visible=occupied(i);
    });
    for(let i=0;i<poolRings.length;i++){
      poolRings[i].visible=occupied(i);
    }
    const hue=.5+.5*sin(t*.43);
    for(let i=0;i<lamps.length;i++) {
      const a=lamps[i];
      let f=demo?.018:.143;
      for(let id=0;id<visitors.length;id++) {
        if(!party[id]?.[0].visible)continue;
        const [px,pz]=visitors[id];
        const r=(px-a.x)**2+(pz-a.z)**2;
        f+=exp(-r/.553)*(.954+.093*sin(t*.95+a.phase));
      }
      const focus=exp(-((2.94+x*1.62-a.x)**2+(-2.19*y-a.z)**2)*.742);
      const strength=min(1,f+focus*(near?.68:demo?0:.16)+(demo?.035:bloom*(.72+.11*sin(a.phase+t))));
      a.light=ease(a.light,strength,2.48);
      const light=a.light;
      a.glow.color.set(0xffe4a5).multiplyScalar(.34+light*.99);
      const pal=rainbow[(i+2)%6],q=hue*.82;
      beam.copy(pal).lerp(rainbow[(i+3)%6],q);
      tint.copy(petalColors[i%4]).lerp(beam,bloom).multiplyScalar(.28+.89*light);
      tmp.position.set(a.x,a.y,a.z);
      for(let j=0;j<6;j++){
        tmp.rotation.set(1.296-light*1.209+.046*sin(a.phase+t),TAU*j/6+.13*i+.066*cos(t+a.phase),0,'YXZ');
        tmp.scale.setScalar((.86+light*.292)*a.scale);
        tmp.updateMatrix();petals.setMatrixAt(i*6+j,tmp.matrix);petals.setColorAt(i*6+j,tint);
      }
      tmp.rotation.set(0,0,0);tmp.scale.setScalar((.613+light*.886)*a.scale);tmp.updateMatrix();
      halo.setMatrixAt(i,tmp.matrix);beam.copy(tint).multiplyScalar(.012+light*.124);halo.setColorAt(i,beam);
      tmp.position.y=.109;tmp.scale.set(1.155,1,1.134);tmp.updateMatrix();
      spill.setMatrixAt(i,tmp.matrix);beam.copy(tint).multiplyScalar(.009+light*.128);spill.setColorAt(i,beam);
    }
    for(const obj of [petals,halo,spill]){obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true;}
    studio.lights.key.intensity=1.29-.624*twilight;
    studio.lights.rim.intensity=1.2-.37*twilight;
    studio.lights.hemi.intensity=.593-.252*twilight;
    compose(demo?.walk&&!window.Viewer?.open?inline:views,action,dt,still,x,progress,overview);
    first=false;
  }
  return {scene,camera,update,orbitCenter,petals,actions:[['cube','The Cube'],['grass','Grass'],['night','Nightfall'],['bloom','Canopy']]};
};
