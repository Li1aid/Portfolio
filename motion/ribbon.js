/* The work index expands one strip along a shared baseline.
   Each panel borrows its extra width from all the others, so the outer edges
   stay on the page margins even if the visitor changes direction mid-move. */
'use strict';
window.AYRibbon=(()=>{
  const {min,max,abs}=Math;
  const unit=x=>min(1,max(0,x));
  const smooth=x=>unit(x)**2*(3-2*unit(x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const strip=id=>MiniKit.asset('motion/strips/'+id+'.webp');
  const cover=id=>MiniKit.asset('motion/reel/'+id+'.webp');
  function layout({width,height,margin,bottom,weights}){
    const n=weights.length;
    const gap=min(width*.0072,height*.016);
    const area=width-2*margin-gap*(n-1);
    const wide=min(area*.637,height*.855);
    const thin=(area-wide)/(n-1);
    const spread=weights.reduce((a,b)=>a+b,0);
    const base=mix(area/n,thin,spread);
    const neutral=min(height*.518,width*.356);
    const band=mix(neutral,min(height*.397,wide*.483),spread);
    const full=wide/1.68;
    let left=margin;
    return weights.map(focus=>{
      const w=base+(wide-thin)*focus;
      const x=left+w*.5;
      left+=w+gap;
      const h=mix(band,full,focus);
      return {cx:x,cy:bottom-h*.5,width:w,height:h,focus,spread};
    });
  }
  // Arc length is the scroll coordinate. Compress the edges progressively
  // so panels at the horizon recede without a kink where the centre changes.
  function arc({width:W,height:H,index,count,lead,finish=0,seam,pan=0,x=0,y=0,over=0}){
    const focus=min(count-1,max(0,index));
    const enter=smooth((lead-.185)/.81);
    const leave=smooth(finish/.81);
    const screen=min(W*.568,H*.965)*(1-.081*abs(pan));
    const spacing=screen*1.091;
    const height=screen/1.705;
    const centre=mix(seam,H*.408,enter)+H*y*.005;
    const project=u=>Math.asinh(1.52*u/W)*W/1.52;
    return Array.from({length:count},(_,i)=>{
      // Show both wings at the ends without changing where scrolling stops.
      let d=i-focus;
      if(abs(d)>count/2)d-=Math.sign(d)*count;
      const side=smooth(abs(d)),hero=1-side;
      const reveal=smooth((lead-.22-.29*side)/(.718-.18*side));
      const a=project(d*spacing-screen*.5),b=project(d*spacing+screen*.5);
      const scale=(.69+.31*enter)*(1+.019*over*hero);
      const width=(b-a)*scale;
      const h=height*scale*(1-side*.144);
      const cx=W*.5+(a+b)*.5*scale+d*W*(1-enter)*.278+W*x*.008-leave*W*.79;
      const opacity=smooth(reveal*3.4)*(1-smooth((finish-.18)/.53));
      // Fit the portrait composition to the visible part of each wing.
      // Ease into the widescreen composition as the work comes forward.
      const start=max(0,cx-width*.5),end=min(W,cx+width*.5);
      const visible=max(1,end-start);
      const crop={x:start-(cx-width*.5),w:visible,mix:smooth((side-.56)/.425)};
      return {cx,cy:centre,width,height:h,open:reveal,opacity,focus:hero,side,crop};
    });
  }
  function filmWeight(clip,focus){
    return smooth((focus-.58)/.34)*smooth(clip.currentTime*6)*smooth((clip.duration-clip.currentTime)/.46);
  }
  // Sample the live DOM films on a subdivided surface. The hit targets,
  // keyboard navigation and flat fallback remain ordinary HTML links.
  function projector(root,cards,wake){
    const canvas=document.createElement('canvas');
    canvas.className='f-cinema';canvas.setAttribute('aria-hidden','true');
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
    if(!gl)return null;
    const vertex=`#version 300 es
      precision highp float;
      uniform vec2 viewport, wing;
      uniform vec4 box;
      uniform float bend, aperture;
      out vec2 uv, detail;
      void main(){
        float p=float(gl_VertexID/2)/48.;
        float t=float(gl_VertexID%2)-.5;
        float x=(box.x+box.z*(p-.5))/viewport.x-.5;
        float h=box.w/(1.+bend*x*x);
        float y=box.y+h*t*aperture;
        vec2 fit=min(vec2(1.),vec2(box.z/box.w*.5625,box.w/box.z*1.777778));
        uv=vec2(.5)+vec2(p-.5,t*aperture)*fit;
        float span=max(wing.y,box.w*.6875);
        detail=vec2(.5)+vec2((p*box.z-wing.x-.5*wing.y)/span,t*aperture*box.w*.6875/span);
        gl_Position=vec4(x*2.,1.-2.*y/viewport.y,0.,1.);
      }`;
    const fragment=`#version 300 es
      precision highp float;
      in vec2 uv, detail;
      uniform sampler2D artwork, playback, portrait;
      uniform float videoMix, portraitMix, gain, shift, alpha;
      out vec4 pixel;
      vec3 readFrame(vec2 at){
        vec2 sampleAt=detail+(at-uv);
        if(videoMix>=1.)return texture(playback,at).rgb;
        if(portraitMix>=1.)return texture(portrait,sampleAt).rgb;
        vec3 colour=texture(artwork,at).rgb;
        if(portraitMix>0.)colour=mix(colour,texture(portrait,sampleAt).rgb,portraitMix);
        if(videoMix>0.)colour=mix(colour,texture(playback,at).rgb,videoMix);
        return colour;
      }
      void main(){
        vec3 c=readFrame(uv);
        if(abs(shift)>.0001){
          vec2 dx=vec2(shift*(.34+abs(uv.x-.5)),0.);
          c.r=readFrame(uv+dx).r;
          c.b=readFrame(uv-dx).b;
        }
        pixel=vec4(c*gain*alpha,alpha);
      }`;
    function compile(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    const program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    const loc=name=>gl.getUniformLocation(program,name);
    const args={};
    for(const name of ['viewport','wing','portraitMix','box','bend','aperture','videoMix','gain','shift','alpha'])args[name]=loc(name);
    gl.useProgram(program);
    gl.uniform1i(loc('artwork'),0);gl.uniform1i(loc('playback'),1);gl.uniform1i(loc('portrait'),2);
    const frames=new Map();
    function bind(source,index,update=false){
      gl.activeTexture(gl.TEXTURE0+index);
      if(!frames.has(source)){
        const item=gl.createTexture();
        frames.set(source,item);gl.bindTexture(gl.TEXTURE_2D,item);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        update=true;
      }else gl.bindTexture(gl.TEXTURE_2D,frames.get(source));
      if(update)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    }
    let shown=false,failed=false,key='',lastClip=null,lastFrame=-1;
    for(const card of cards){
      for(const image of [card.poster,card.strip]){
        if(!image.complete)image.addEventListener('load',()=>{key='';wake()},{once:true});
      }
    }
    root.prepend(canvas);
    function reset(){
      if(shown){root.classList.remove('f-projected');shown=false}
      key='';
    }
    canvas.addEventListener('webglcontextlost',()=>{failed=true;reset();wake()});
    return function draw(W,H,items,pan,playing){
      if(failed||!items.length){reset();return}
      const clip=cards[playing]?.video;
      const running=clip?.readyState>=2&&clip.classList.contains('playing');
      const frame=running?clip.getVideoPlaybackQuality?.().totalVideoFrames||Math.floor(clip.currentTime*30):-1;
      const next=[W,H,playing,frame,pan.toFixed(3),...items.map(item=>[item.i,item.cx.toFixed(2),item.cy.toFixed(2),item.width.toFixed(2),item.height.toFixed(2),item.open.toFixed(3),item.opacity.toFixed(3)])].join(';');
      if(next===key)return;
      if(items.some(p=>!cards[p.i].poster.naturalWidth)){reset();return}
      key=next;
      const dpr=min(devicePixelRatio,2,Math.sqrt(3456000/(W*H)));
      const w=Math.round(W*dpr),h=Math.round(H*dpr);
      if(canvas.width!==w||canvas.height!==h){
        canvas.width=w;canvas.height=h;
        gl.viewport(0,0,w,h);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(args.viewport,W,H);
      gl.uniform1f(args.bend,.674+.29*abs(pan));
      gl.uniform1f(args.shift,pan*.012);
      try{
        // A moving camera can render at 120 Hz while its film is only 30 fps.
        bind(running?clip:cards[items[0].i].poster,1,running&&(clip!==lastClip||frame!==lastFrame));
        lastClip=running?clip:null;lastFrame=frame;
        for(const item of items){
          const {i,cx,cy,width,height,side,open,opacity}=item;
          bind(cards[i].poster,0);
          gl.uniform4f(args.box,cx,cy,width,height);
          const strip=cards[i].strip;
          bind(strip.naturalWidth?strip:cards[i].poster,2);
          gl.uniform2f(args.wing,item.crop.x,item.crop.w);
          gl.uniform1f(args.portraitMix,strip.naturalWidth?item.crop.mix:0);
          gl.uniform1f(args.aperture,open);
          gl.uniform1f(args.alpha,opacity);
          gl.uniform1f(args.gain,1-side*.165);
          gl.uniform1f(args.videoMix,running&&playing===i?filmWeight(clip,item.focus):0);
          gl.drawArrays(gl.TRIANGLE_STRIP,0,98);
        }
      }catch{failed=true;reset();return}
      if(!shown){root.classList.add('f-projected');shown=true}
    };
  }
  // The case study uses the same cinema lighting as the gallery.
  const dark=new URLSearchParams(location.search).get('theme')!=='light';
  return {layout,strip,cover,arc,projector,filmWeight,dark};
})();
