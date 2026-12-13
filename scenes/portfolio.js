/* Aiden's two-track homepage interpreted as a tabletop editing suite.
   One transport coordinate drives the reels, the carriage and the projected frame. */
window.MiniProjects.portfolio=function (T,Kit) {
  'use strict';
  const {scene,camera,stage,view,mat,flat,box,group,mesh,cylinder,texture,print,shadow,merge}=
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
  const paper='#efece5',black='#141414',yellowInk='#f2c12e',cobalt='#2247c9',vermilion='#d9412c';
  const font='"Inter Tight","Helvetica Neue",sans-serif';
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
    disc(transport,tape,x,y,.321,r,.25,60);
    for(let i=1;i<=6;i++)ring(transport,i%2?tape:copper,x,y,.45,.382+(r-.382)*i/6,.006,48,5);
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
    merge(plate);
    return plate;
  }
  const a=hub(...reelA,blue,.803),b=hub(...reelB,red,.636);
  // Tape travels around the capstan and a second guide, between both flanges.
  const filmRoute=new T.Path();filmRoute.moveTo(reelA[0]-.803,reelA[1]);
  filmRoute.lineTo(-1.542,-.455);
  filmRoute.absarc(-1.388,-.455,.154,PI,1.359*PI,false);
  filmRoute.lineTo(-.88,-1.21);
  filmRoute.absarc(-.743,-1.192,.145,PI*1.069,PI*1.392,false);
  filmRoute.lineTo(reelB[0]-.132,reelB[1]-.618);
  const pts=filmRoute.getPoints(18),v=[],faces=[];
  for(const [i,q] of pts.entries()){
    v.push(q.x,q.y,-.075,q.x,q.y,.075);
    if(i){const h=i*2;faces.push(h-2,h-1,h,h,h-1,h+1)}
  }
  const strip=new T.BufferGeometry();
  strip.setAttribute('position',new T.Float32BufferAttribute(v,3));strip.setIndex(faces);strip.computeVertexNormals();
  mesh(film,mat(0x8a624c,.42,.57,{side:T.DoubleSide}),strip);
  for(const [x,y]of[[-1.388,-.455],[-.743,-1.192]]){
    disc(transport,rubber,x,y,.263,.15,.286,24);
    disc(transport,metal,x,y,.439,.154,.064);
    disc(transport,rim,x,y,.48,.117,.029);
    fastener(transport,x,y,.495,.056);
  }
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
  vx(transport,metal,-1.182,-.88,.23,.274,.47,.247,.046).rotation.z=-.68;
  for(let i=0;i<5;i++)vx(transport,ink,-1.318+i*.158,-1.714,.117,.085,.207,.039,.016);
  merge(transport);

  // Convex monitor bezel with an ink reveal on the original wordmark.
  const screen=group(head,-1.885,2.315,0);
  vx(screen,plastic,0,0,.014,5.559,3.683,.318,.156);
  vx(screen,charcoal,0,0,.155,5.483,3.591,.309,.145);
  vx(screen,ink,0,0,.256,5.25,3.382,.231,.115);
  vx(screen,rubber,0,0,.318,5.127,3.21,.124,.059);
  // Artist’s own name paths and run poses, coalesced from projects/proto/sprites.js.
  const wordmark=["M0.7 59.4 31.6 13.3H51.6L82.8 59.4H63L58.5 52.4H25L20.5 59.4ZM51.5 41.6 41.7 26.5 32 41.6Z", "M87.5 13.3H105.5V59.4H87.5Z", "M166.3 13.3Q176 13.3 182.4 15.2Q188.7 17.1 192.3 20.3Q195.9 23.5 197.4 27.7Q198.9 31.8 198.9 36.4Q198.9 40.9 197.2 45Q195.5 49.2 191.8 52.4Q188 55.7 181.8 57.5Q175.5 59.4 166.3 59.4H114.5V13.3ZM132.5 45H165.6Q169.6 45 172.4 44.5Q175.2 43.9 176.9 42.8Q178.6 41.8 179.4 40.1Q180.1 38.5 180.1 36.4Q180.1 34.2 179.4 32.6Q178.6 31 176.9 29.9Q175.2 28.8 172.4 28.3Q169.6 27.7 165.6 27.7H132.5Z", "M224.1 40V45.7H278.8V59.4H206.1V13.3H278.6V27H224.1V32.8H268.7V40Z", "M351.5 41.3V13.3H369.5V59.4H351.5L304 31.9V59.4H286V13.3H304Z", "M469.2 13.3 440.1 47.7V59.4H422.1V47.7L392.9 13.3H414.1L431.1 34.8L448 13.3Z", "M455.9 59.4 486.8 13.3H506.8L538 59.4H518.2L513.6 52.4H480.2L475.7 59.4ZM506.7 41.6 496.9 26.5 487.1 41.6Z", "M607.1 41.3V13.3H625.1V59.4H607.1L559.6 31.9V59.4H541.6V13.3H559.6Z", "M675 60.8Q665.6 60.8 657.8 59.7Q650 58.6 644.3 55.9Q638.6 53.2 635.4 48.5Q632.3 43.8 632.3 36.7Q632.3 29.6 635.5 24.8Q638.6 20 644.6 17.2Q650.5 14.3 658.8 13.1Q667 11.9 677.2 11.9Q690.5 11.9 699.5 14.3Q708.6 16.8 713.3 21.3Q718.1 25.8 718.4 32H699.7Q698.8 30.4 696.5 28.9Q694.2 27.4 689.6 26.5Q685 25.6 677.2 25.6Q667.9 25.6 662.2 26.7Q656.4 27.8 653.8 30.2Q651.1 32.7 651.1 36.7Q651.1 40.2 653.8 42.6Q656.6 44.9 662.6 46Q668.7 47.2 678.6 47.2Q685.6 47.2 690.7 46.5Q695.9 45.9 700.1 44.6Q702.3 44 704.4 43.1H681V35.6H719.4V59.4H705.3Q705.3 57.2 705.9 54.5Q706.5 51.8 707.4 48.7Q707.6 48 707.8 47.3Q703.7 53 697 56.4Q688.2 60.8 675 60.8Z"].map(d=>new Path2D(d));
  const chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-',palette=["#141414", "#BDBAB1", "#F3F1EB", "#8B8880", "#D9412C", "#a13021", "#74726B", "#A5A299", "#D2CFC5", "#474642", "#FAF8F2", "#2E2D2B"].map(c=>new T.Color(c));
  const poses=[
    "Hp10Go10Ho11Io20Gn10Hn11In22Kn20Gm10Hm21Jm32Mm20Gl10Hl31Kl42Ol10Hk10Ik31Lk32Ok10Hj10Ij31Lj42Pj10Hi10Ii31Li13Mi42Qi10Hh10Ih41Mh13Nh42Rh10Ig10Jg41Ng13Og42Sg10Jf10Kf31Nf23Pf32Sf10Ke10Le31Oe23Qe32Te10Kd10Ld41Pd13Qd42Ud40Lc10Mc41Qc13Rc12Sc20Uc44Yc20Mb10Nb41Rb10Sb84ab10Na10Oa21Qa10Ra54Wa15Xa44ba40OZ20QZ44UZ25WZ20YZ15ZZ24bZ10cZ36fZ10OY20QY34TY15UY20WY12XY30aY14bY10cY17dY28fY16gY10PX20RX14SX15TX10UX13VX12WX10XX26ZX17aX10bX37eX28gX16hX10QW30TW21VW13WW10XW36aW57fW18gW16hW10RV10SV31VV13WV10XV46bV67hV16iV10SU10TU21VU10WU19XUB6iU10ST10TT21VT10WT19XT26ZT80hT16iT10TS10US11VS10WS29YS26aS57fS28hS16iS10UR10VR11WR10XR29ZR26bR17cR19dR17eR19fR17gR16hR10VQ10WQ11XQ50cQ46gQ10VP20XP17YP38bP17cP50VO10WO17XO18YO2AaO28cO10dO26fO17gO18hO10UN10VN17WN28YN1AZN28bN17cN10dN37gN28iN10UM10VM16WM48aM17bM16cM10dM37gM28iM17jM10UL10VL19WL16XL37aL16bL19cL10dL16eL37hL18iL17jL10VK10WK1BXK39aK1BbK10cK36fK37iK16jK10UJ10VJ14WJ60cJ36fJ27hJ16iJ10TI10UI34XI10YI16ZI27bI30eI36hI20RH20TH34WH10XH19YH16ZH27bH10cH6BQG10RG64XG10YG26aG17bG10cG16dG17eG19fG16gG17hG16iG10PF10QF64WF15XF10YF19ZF16aF17bF10cF16dF17eF19fF16gF17hF16iF10PE10QE54VE15WE20YE19ZE16aE27cE10dE17eE19fE16gE27iE16jE10OD10PD64VD25XD20ZD17aD18bD17cD10dD27fD40OC10PC54UC35XC20ZC28bC17cC10dC27fC10gC19hC10NB10OB24QB20SB14TB35WB10YB10ZB19aB16bB17cB10dB27fB20NA10OA14PA20RA14SA35VA10ZA30cA16dA27fA20O910Q910R945V910Z910a929c928e917f920P810Q845U810a810b819c817d818e817f820P710Q735T710a710b719c716d727f710O610P635S610a610b619c616d627f610O510P525R510a510b519c516d517e520O410P415Q410a410b419c416d417e420N310O315P310a310b319c316d317e320N210O215P210a210b236e240O110a110b146f117g110h116i110a010b019c016d017e040",
    "Hp10Go10Ho11Io20Gn10Hn11In22Kn20Gm10Hm21Jm32Mm20Gl10Hl31Kl42Ol10Hk10Ik31Lk32Ok10Hj10Ij31Lj42Pj10Hi10Ii31Li13Mi42Qi10Hh10Ih41Mh13Nh42Rh10Ig10Jg41Ng13Og42Sg10Jf10Kf31Nf23Pf32Sf10Ke10Le31Oe23Qe32Te10Kd10Ld41Pd13Qd42Ud10Wd40Lc10Mc41Qc13Rc32Uc20Wc44ac20Mb10Nb41Rb13Sb12Tb10Ub84cb10Na10Oa31Ra13Sa10Ta54Ya15Za44da40OZ10PZ21RZ10SZ44WZ25YZ20aZ15bZ24dZ10eZ36hZ10OY10PY21RY10SY34VY15WY60cY14dY10eY17fY28hY16iY10PX10QX21SX10TX14UX15VX10WX22YX10ZX26bX17cX10dX37gX28iX16jX10QW10RW21TW20VW13WW22YW10ZW36cW57hW18iW16jW10RV10SV31VV23XV12YV10ZV46dV67jV16kV10SU10TU31WU13XU10YU19ZUB6kU10ST10TT41XT10YT19ZT26bT80jT16kT10TS10US31XS10YS29aS26cS57hS28jS16kS10UR10VR31YR10ZR29bR26dR17eR19fR17gR19hR17iR16jR10VQ10WQ21YQ50dQ56iQ10VP10WP11XP10YP17ZP38cP17dP50UO30XO17YO18ZO2AbO28dO10eO26gO17hO18iO10PN50UN14VN10WN17XN28ZN1AaN28cN17dN10eN37hN28jN10NM20PM64VM10WM16XM48bM17cM16dM10eM37hM28jM17kM10ML10NL84VL10WL19XL16YL37bL16cL19dL10eL16fL37iL18jL17kL10LK10MKA4WK10XK1BYK39bK1BcK10dK36gK37jK16kK10KJ10LJA4VJ10WJ19XJ50cJ46gJ27iJ16jJ10KI10LI94UI15VI10WI19XI16YI27aI50fI36iI10JH10KH74RH45VH10WH19XH16YH17ZH10aH9BIG10JG34MG20OG14PG65VG10WG19XG16YG17ZG10aG16bG17cG19dG16eG17fG19gG16hG17iG16jG10IF10JF24LF20NF14OF75VF10WF19XF16YF27aF10bF17cF19dF16eF17fF19gF16hF17iF16jF10JE20ME10NE75UE20WE19XE16YE27aE10bE17cE19dE16eE17fE19gE16hE27jE16kE10LD10MD55RD30WD10XD17YD18ZD17aD10bD29dD26fD37iD20LC10MC35PC20WC10XC28ZC30cC29eC26gC27iC10KB10LB35OB10XB20aB10bB1BcB10dB29fB36iB17jB10JA10KA35NA10YA20aA39dA10eA29gA28iA27kA10J910K925M910X910Y969e910f919g917h918i927k910I810J825L810V820X859c82Be820g819h816i827k810I710J715K710U710V769b72Bd710f710g719h716i727k710J610T610U659Z62Bb620f610g619h616i627k610T510U539X516Y51BZ520f510g519h516i527k510U410V41BW419X416Y410f410g419h416i427k420V330g310h326j317k310l317m310g210h236k217l210h140",
    "Hq10Gp10Hp11Ip20Go10Ho11Io22Ko20Gn10Hn21Jn32Mn20Gm10Hm31Km42Om10Hl10Il31Ll32Ol10Hk10Ik31Lk42Pk10Hj10Ij31Lj13Mj42Qj10Hi10Ii41Mi13Ni42Ri10Ih10Jh41Nh13Oh42Sh10Jg10Kg31Ng23Pg32Sg10Kf10Lf31Of23Qf32Tf10Ke10Le41Pe13Qe42Ue10Xe30Ld10Md41Qd13Rd42Vd20Xd34ad20Mc10Nc41Rc13Sc12Tc20Vc74cc10Nb10Ob31Rb13Sb10Tb64Zb15ab34db40Oa10Pa21Ra10Sa54Xa25Za10aa15ba24da10ea36ha10OZ10PZ31SZ10TZ24VZ25XZ50cZ14dZ10eZ17fZ28hZ16iZ10PY10QY31TY40XY12YY10ZY26bY17cY10dY37gY28iY16jY10QX10RX41VX13WX22YX10ZX36cX57hX18iX16jX10RW10SW31VW23XW12YW10ZW46dW67jW16kW10SV10TV31WV13XV10YV19ZVB6kV10SU10TU41XU10YU19ZU26bU80jU16kU10TT10UT31XT10YT29aT26cT57hT28jT16kT10US10VS31YS10ZS29bS26dS17eS19fS17gS19hS17iS16jS10VR10WR21YR50dR56iR10VQ10WQ11XQ10YQ17ZQ38cQ17dQ50WP10XP17YP18ZP2AbP28dP10eP26gP17hP18iP10TO30WO17XO28ZO1AaO28cO17dO10eO37hO28jO10SN10TN24VN10WN16XN48bN17cN16dN10eN37hN28jN17kN10RM10SM34VM10WM19XM16YM37bM16cM19dM10eM16fM37iM18jM17kM10QL10RL54WL10XL1BYL39bL1BcL10dL36gL37jL16kL10PK10QK74XK60dK36gK27iK16jK10OJ10PJ64VJ25XJ10YJ19ZJ16aJ27cJ30fJ36iJ10NI10OI64UI35XI10YI19ZI16aI27cI10dI6BLH20NH54SH55XH10YH19ZH26bH17cH10dH16eH17fH19gH16hH17iH16jH10KG10LG64RG55WG10YG10ZG19aG16bG27dG10eG17fG19gG16hG17iG16jG10JF10KF44OF10PF14QF55VF10XF10YF1BZF10aF26cF17dF10eF17fF19gF16hF27jF16kF10KE40OE24QE35TE20YE20aE19bE17cE18dE17eE10fE17gE50ND10OD14PD35SD10aD10bD28dD17eD10fD17gD10hD49lD10MC10NC14OC35RC10aC40eC27gC10hC49lC10MB10NB45RB10aB10bB29dB26fB17gB10hB59mB10LA10MA45QA10bA10cA19dA28fA17gA10hA59mA10K910L945P910a920c919d917e918f917g910h929j92Bl910J810K845O810a820c819d816e827g810h82Bj820J710K735N710b710c719d716e727g730K630b610c619d616e617f610b510c526e517f510b410c426e417f410a310b319c336f320a210b219c246g217h210b110c116d117e130c020",
    "Hp10Go10Ho11Io20Gn10Hn11In22Kn20Gm10Hm21Jm32Mm20Gl10Hl31Kl42Ol10Hk10Ik31Lk32Ok10Hj10Ij31Lj42Pj10Hi10Ii31Li13Mi42Qi10Hh10Ih41Mh13Nh42Rh10Ig10Jg41Ng13Og42Sg10Jf10Kf31Nf23Pf32Sf10Ke10Le31Oe23Qe32Te10Kd10Ld41Pd13Qd42Ud10Wd40Lc10Mc41Qc13Rc32Uc20Wc44ac20Mb10Nb41Rb13Sb12Tb10Ub84cb10Na10Oa31Ra13Sa10Ta54Ya15Za44da40OZ10PZ21RZ10SZ44WZ25YZ20aZ15bZ24dZ10eZ36hZ10OY10PY21RY10SY34VY15WY60cY14dY10eY17fY28hY16iY10PX10QX21SX10TX14UX15VX10WX22YX10ZX26bX17cX10dX37gX28iX16jX10QW10RW21TW20VW13WW22YW10ZW36cW57hW18iW16jW10RV10SV31VV23XV12YV10ZV46dV67jV16kV10SU10TU31WU13XU10YU19ZUB6kU10ST10TT41XT10YT19ZT26bT80jT16kT10TS10US31XS10YS29aS26cS57hS28jS16kS10UR10VR31YR10ZR29bR26dR17eR19fR17gR19hR17iR16jR10VQ10WQ21YQ50dQ56iQ10VP30YP17ZP38cP17dP50UO10VO14WO10XO17YO18ZO2AbO28dO10eO26gO17hO18iO10SN20UN14VN10WN17XN28ZN1AaN28cN17dN10eN37hN28jN10RM10SM34VM10WM16XM48bM17cM16dM10eM37hM28jM17kM10KL10PL20RL44VL10WL19XL16YL37bL16cL19dL10eL16fL37iL18jL17kL10JK10KK14LK40PK74WK10XK1BYK39bK1BcK10dK17eK10fK16gK37jK16kK10KJ10LJA4VJ25XJ50cJ27eJ30hJ17iJ16jJ10LI20NI74UI55ZI20bI19cI16dI47hI20NH10OH54TH45XH40bH19cH46gH37jH10MG10NG54SG45WG10YG10ZG19aG16bG10cG39fG26hG17iG18jG10KF20MF44QF55VF10YF10ZF19aF16bF17cF30fF29hF28jF10JE10KE54PE55UE10XE10YE1BZE10aE19bE17cE19dE16eE17fE40jE16kE10ID10JDA5TD10YD10ZD19aD26cD37fD60JC10KC85SC10YC10ZC19aC26cC27eC10fC1BgC59lC10KB20MB55RB10XB10YB19ZB17aB16bB27dB10fB10gB1BhB19iB1BjB39mB10MA20OA15PA20WA10XA37aA16bA27dA10gA10hA2BjA39mA10O910U920W937Z928b916c910h910i91Bj939m910T810U837X826Z817a818b817c810h810i81Bj839m810S710T727V736Y729a717b710h710i71Bj739m710R610S646W629Y630i610j639m610R510S526U517V519W520i510j51Bk529m510S410T416U417V410i410j41Bk429m410o410T320i310j31Bk329m320o316p310i210j21Bk239n216o210j150",
    "Hq10Gp10Hp11Ip20Go10Ho11Io22Ko20Gn10Hn21Jn32Mn20Gm10Hm31Km42Om10Hl10Il31Ll32Ol10Hk10Ik31Lk42Pk10Hj10Ij31Lj13Mj42Qj10Hi10Ii41Mi13Ni42Ri10Ih10Jh41Nh13Oh42Sh10Jg10Kg31Ng23Pg32Sg10Kf10Lf31Of23Qf32Tf10Ke10Le41Pe13Qe42Ue10Xe30Ld10Md41Qd13Rd42Vd20Xd34ad20Mc10Nc41Rc13Sc12Tc20Vc74cc10Nb10Ob31Rb13Sb10Tb64Zb15ab34db40Oa10Pa21Ra10Sa54Xa25Za10aa15ba24da10ea36ha10OZ10PZ31SZ10TZ24VZ25XZ50cZ14dZ10eZ17fZ28hZ16iZ10PY10QY31TY40XY12YY10ZY26bY17cY10dY37gY28iY16jY10QX10RX41VX13WX22YX10ZX36cX57hX18iX16jX10RW10SW31VW23XW12YW10ZW46dW67jW16kW10SV10TV31WV13XV10YV19ZVB6kV10SU10TU41XU10YU19ZU26bU80jU16kU10TT10UT31XT10YT29aT26cT57hT28jT16kT10US10VS31YS10ZS29bS26dS17eS19fS17gS19hS17iS16jS10VR10WR21YR50dR56iR10VQ10WQ11XQ10YQ17ZQ38cQ17dQ50WP10XP17YP18ZP2AbP28dP10eP26gP17hP18iP10VO10WO17XO28ZO1AaO28cO17dO10eO37hO28jO10UN20WN16XN48bN17cN16dN10eN37hN28jN17kN10SM20UM14VM10WM19XM16YM37bM16cM19dM10eM16fM37iM18jM17kM10OL40SL44WL10XL1BYL39bL1BcL10dL36gL37jL16kL10NK10OK94XK50cK17dK10eK26gK27iK16jK10NJ10OJ84WJ25YJ10ZJ19aJ37dJ20fJ36iJ10OI10PI64VI35YI10ZI19aI16bI27dI10eI5BMH20OH64UH35XH20ZH29bH16cH27eH10fH19gH16hH17iH16jH10LG10MG74TG45XG30aG29cG16dG27fG10gG16hG17iG16jG10LF10MF64SF45WF20YF1BZF19aF10bF19cF16dF17eF18fF17gF10hF27jF16kF10KE10LE44PE65VE10YE40cE19dE28fE17gE40JD10KD24MD85UD10bD20dD19eD16fD10gD27iD10JC10KC14LC30OC55TC10cC30fC16gC37jC10KB10OB10PB35SB10aB30dB37gB28iB16jB10NA10OA25QA20ZA10aA57fA16gA17hA18iA16jA10M910N915O920Y910Z976g939j910N810Y810Z836c849g830Z710a726c717d730g729i710a640e61Bf639i610d510e51Bf539i510d410e41Bf439i410d310e31Bf339i320d210e21Bf249j216k210d110e11Bf129h130e030"
  ];

  const displayWidth=1024,displayHeight=624;
  const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  function title(c,msg,x,base,width,size,col){
    c.save();c.fillStyle=col;c.font='630 '+size+'px '+font;
    c.letterSpacing=(-.047*size)+'px';c.translate(x,base);
    c.scale(width/c.measureText(msg).width,1);c.fillText(msg,0,0);c.restore();
  }
  function logo(c,x,y,w,reveal=1){
    c.save();c.translate(x,y);c.scale(w/720,w/720);
    rect(c,-12,1,744,70,yellowInk);
    c.fillStyle=c.strokeStyle=black;c.lineWidth=2.1;
    for (let i=0;i<wordmark.length;i++){
      const q=max(0,min(1,reveal*2.27-i*.149));
      if(q<1){c.setLineDash([q*435,998]);c.stroke(wordmark[i])}
      else c.fill(wordmark[i]);
    }
    c.restore();
  }
  const displayMap=texture(displayWidth,displayHeight,()=>{});
  const ctx=displayMap.image.getContext('2d');
  function clear(){
    ctx.save();ctx.beginPath();ctx.roundRect(0,0,displayWidth,displayHeight,41);ctx.clip();
    rect(ctx,0,0,displayWidth,displayHeight,paper);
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
  function masthead(reveal){
    clear();const c=ctx;
    logo(c,51,59,693,reveal);
    title(c,'DESIGNS',33,337,798,262,cobalt);
    title(c,'PRODUCTS',33,552,948,262,vermilion);
    gloss();
  }
  const frame=print(screen,displayMap,0,0,.388,5.016,3.057);
  frame.material.alphaTest=.46;frame.material.depthWrite=true;frame.material.transparent=false;
  // Front glass has a 0.11-unit crown.
  const curved=new T.PlaneGeometry(5.016,3.057,22,16);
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
  merge(head);
  // The monitor's second track and active project mark share a single position.
  function tracks(u){
    clear();const c=ctx;
    logo(c,35,31,387);
    const labels=['CoLab','Gyn','Chunks','Portfolio','ANNO','Vivid','Whisper','Invest'];
    const colors=[cobalt,vermilion,vermilion,vermilion,cobalt,cobalt,cobalt,vermilion];
    const frame=7*u,pos=frame*168+16;
    c.beginPath();c.arc(483,50,15,0,tau);c.fillStyle=black;c.fill();
    for(let i=0;i<8;i++)rect(c,520+i*51,35,29,29,colors[i]);
    c.beginPath();c.moveTo(960,31);c.lineTo(977,64);c.lineTo(943,64);c.closePath();
    c.lineWidth=2.7;c.strokeStyle=black;c.stroke();c.fillStyle=yellowInk;c.fill();
    c.strokeRect(513+Math.round(frame)*51,28,43,43);
    for(let i=-18;i<=70;i++)rect(c,480+i*34-pos,130-(i%5?0:18),2,18+(i%5?0:18),black);
    for(const h of [173,339,370,536])rect(c,0,h,1024,3,black);
    // The active project expands and nudges its neighbours along the ruler.
    const widths=labels.map((_,i)=>156+82*max(0,1-abs(frame-i)));
    let left=512-frame*168-(156+82)/2;
    title(c,'DESIGNS',left-564,307,548,146,cobalt);
    for(let i=0;i<labels.length;i++){
      const top=i<4?186:383,width=widths[i];
      if(i===4)title(c,'PRODUCTS',min(13,left-662),507,646,146,vermilion);
      rect(c,left,top,width,145,colors[i]);
      title(c,labels[i],left+8,top+129,min(width-16,labels[i].length*18),35,paper);
      left+=width+12;
    }
    // The knight occupies the gap above the last four projects on the real page.
    const lead=left-4*168+24;
    if(lead<1024){
      const data=poses[1+Math.floor(frame*13)%4];
      for(let k=0;k<data.length;k+=4){
        const x=chars.indexOf(data[k])-33,y=chars.indexOf(data[k+1]);
        const width=chars.indexOf(data[k+2]),swatch=palette[chars.indexOf(data[k+3])];
        rect(c,Math.round(max(lead+40,590)+x*3),330-y*3,width*3,3,'#'+swatch.getHexString());
      }
    }
    rect(c,506,109,5,452,black);
    rect(c,498,94,21,21,yellowInk);gloss();
  }
  function landscape(dist){
    clear();const c=ctx;
    for(let i=-1;i<7;i++){
      const x=(i*239-dist*.38%239),y=101+sin(i*15)*43;
      for (let k=0;k<3;k++)rect(c,x+k*16,y-k*13,121-k*36,14,'#d5d2c9');
    }
    for (let i=-1;i<9;i++){
      const x=i*166-dist*.8%166,y=404+31*sin(i*1.925);
      rect(c,x-7,y,18,569-y,'#bbb9b1');
      for (let j=-4;j<=4;j++){
        const w=10+12*(5-abs(j));rect(c,x-w/2,y+13*j,w,14,'#bbb9b1');
      }
    }
    for(let i=-1;i<34;i++)rect(c,i*36-dist%36,559,9,5,i%5?'#bbb9b1':'#343432');
    rect(c,0,567,1024,5,black);gloss();
  }

  // A cut-out of the user's knight. Each colour run is extruded. All runs share one draw.
  const knight=group(screen,0,-1.285,.563);
  const pixels=mat(0xffffff,.55,.043,{vertexColors:true});
  const runFrames=poses.map(data=>{
    const verts=[],normals=[],colors=[],ids=[];
    function face(o,u,v,n,c){
      const index=verts.length/3;
      for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
        verts.push(o[0]+a*u[0]+b*v[0],o[1]+a*u[1]+b*v[1],o[2]+a*u[2]+b*v[2]);
        normals.push(...n);colors.push(c.r,c.g,c.b);
      }
      ids.push(index,index+1,index+2,index,index+2,index+3);
    }
    for(let k=0;k<data.length;k+=4){
      const x=chars.indexOf(data[k])-33,y=chars.indexOf(data[k+1]),w=chars.indexOf(data[k+2]),ci=chars.indexOf(data[k+3]);
      const c=palette[ci],d=(ci===0?2.68:ci===4?4.22:3.74);
      face([x,y,d],[w,0,0],[0,1,0],[0,0,1],c);
      face([x,y,0],[0,1,0],[w,0,0],[0,0,-1],c);
      face([x,y,0],[0,0,d],[0,1,0],[-1,0,0],c);
      face([x+w,y,0],[0,1,0],[0,0,d],[1,0,0],c);
      face([x,y,0],[w,0,0],[0,0,d],[0,-1,0],c);
      face([x,y+1,0],[0,0,d],[w,0,0],[0,1,0],c);
    }
    const geom=new T.BufferGeometry();
    for (const [key,values] of [['position',verts],['normal',normals],['color',colors]])geom.setAttribute(key,new T.Float32BufferAttribute(values,3));
    geom.setIndex(ids);
    const m=mesh(knight,pixels,geom);m.visible=false;return m;
  });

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
  merge(jog);merge(desk);
  let transition=-1,mode='',lastPaint='',distance=0,play=0,hero=0,dial=.5,lastCursor=0;
  const glide=(a,b,p)=>a+p*(b-a);
  return {scene,camera,actions:[['opening','Opening'],['timeline','Timeline'],['knight','Knight']],
    update({time=0,dt=0,x=0,y=0,progress=0,action='home',near=false,still=false}={}){
      const home=action==='home',timeline=action==='timeline',run=action==='knight';
      if(time<transition)transition=time;
      if(action!==mode){mode=action;transition=time;lastPaint=''}
      const age=time-transition,f=still||!dt?1:1-Math.exp(-6.4*dt),live=still?0:1;
      hero=glide(hero,+run,f);play=glide(play,+timeline,f);
      const phase=still?.416:near?.5+.45*x:timeline?.5-.467*cos(age*.874):.495+.279*sin(time*.595);
      dial=glide(dial,max(0,min(1,phase+.189*progress)),f);
      const delta=dial-lastCursor;lastCursor=dial;
      distance+=timeline?delta*4.365:dt*live*(run?1.653:.4)+delta*1.62;
      a.rotation.z=distance*.76;b.rotation.z=distance*.963;
      jog.rotation.z=-dial*tau*1.336;
      carriage.position.x=-.071+4.087*(dial-.5);
      for(let i=0;i<2;i++){
        const h=.119+.105*Math.round(3.3+2.35*sin((time*4.73+i*1.85)*live)+1.44*sin(time*8.3+i*.67)*live);
        meters[i].scale.y=h/.421;meters[i].position.y=.537-h*.5;
      }
      const active=still?3:run?2:timeline?1:0;
      for(let i=0;i<4;i++)transportKeys[i].position.z=i===active?-.066:0;
      knight.visible=hero>.012;
      if(knight.visible){
        const frame=still?0:1+(Math.floor((distance*11+6000))%4);
        for(let i=0;i<runFrames.length;i++)runFrames[i].visible=i===frame;
        knight.scale.setScalar(.047*hero);knight.position.x=(dial-.5)*2.34;
        knight.position.z=.498+.489*hero;
      }
      if(run){
        const k='K'+Math.floor(distance*13);if(lastPaint!==k){landscape(distance*130);lastPaint=k}
      }else if(timeline){
        const k='T'+Math.floor(dial*120);if(lastPaint!==k){tracks(dial);lastPaint=k}
      }else{
        const show=still||home?1:min(1,age/1.38);
        const k='O'+Math.round(show*42);if(lastPaint!==k){masthead(show);lastPaint=k}
      }
      view({x,progress,yaw:-.358+.24*hero+.084*play,elevation:.37-.14*hero+.158*play,target:2.214+.033*hero-.204*play,span:14.19-1.47*hero+1.144*play+.677*abs(progress)});
    }};
};
