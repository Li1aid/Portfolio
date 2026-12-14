/* Orthographic type blocks. The same outlines define the faces, the
   feel of a keystroke and the vector renderer used without WebGL. */
'use strict';
// The homepage, the movable type specimen and the miniature share this score.
// These are fractions of a single pass. At 1, both the G and the final S rest.
window.AYOpening=(()=>{
  const duration=1180;
  const ease=x=>{const a=Math.min(1,Math.max(0,x));return a*a*(3-2*a)};
  const band=p=>ease(p/.605);
  function ink(p,i){
    const t=(p-.056-i*.054)/.512;
    return {stroke:ease(t/.57),fill:ease((t-.38)/.62)};
  }
  const arrival=(p,i,j)=>ease((p*1.041-.042*j-.16*i-.04)/.547);
  function signature(root){
    const strip=root.querySelector('.nmbg');
    const paths=Array.from(root.querySelectorAll('.nm'),path=>{
      const length=parseFloat(path.style.getPropertyValue('--l'))||Math.ceil(path.getTotalLength());
      path.style.strokeDasharray=length;
      return {path,length};
    });
    let drawn=-1;
    return progress=>{
      if(drawn===progress)return;
      drawn=progress;
      strip.style.transform='scaleX('+band(progress)+')';
      paths.forEach(({path,length},i)=>{
        const {stroke,fill}=ink(progress,i);
        path.style.strokeDashoffset=length*(1-stroke);
        path.style.fillOpacity=fill;
      });
    };
  }
  return {duration,ink,arrival,band,signature};
})();
window.AYPress=function(node,redraw,reduced){
  const {abs,min,max,exp,sin,cos,round,sign,PI}=Math;
  const clamp=(x,a=0,b=1)=>max(a,min(b,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  const cuts=window.AYTypeCuts;
  // The shallow relief is the fallback for slow connections and devices
  // without WebGL. Keep the front and the return a continuous colour.
  const ramps=[['#4069fb','#3459f1','#1936b6','#203fbf'],['#ff603d','#ff482a','#c22a14','#dc371e']];
  const walls=['#122581','#9e1e0f'];
  const outlines=new Map();
  for(const [key,d] of Object.entries(cuts.letters)){
    outlines.set(key,d.split('M').slice(1).map(path=>path.match(/-?\d+/g).map(n=>n*.0001)));
  }
  function distance(key,x,y){
    let inside=false,nearest=1;
    for(const path of outlines.get(key)){
      let a=path.at(-2),b=path.at(-1);
      for(let i=0;i<path.length;i+=2){
        const u=path[i],v=path[i+1],dx=u-a,dy=v-b;
        if((v>y)!==(b>y)&&x<a+(y-b)*dx/dy)inside=!inside;
        const t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1));
        nearest=min(nearest,(x-a-t*dx)**2+(y-b-t*dy)**2);
        a=u;b=v;
      }
    }
    return Math.sqrt(nearest)*(inside?-1:1);
  }
  // Reuse the same WebGL context, light and collision model at both ends.
  const plates=[cuts.rows,cuts.finish].map((lines,index)=>{
    const enamel=i=>'url(#enamel-'+index+'-'+i+')';
    const vectors=lines.map((row,i)=>{
      const box=document.createElement('div');
      box.hidden=!!index;box.className='f-outline';box.style.width=row.w*200+'px';
      box.innerHTML=`<svg viewBox="0 -5000 ${row.w*10000} 10000" fill-rule="evenodd" aria-hidden="true">
        ${row.type.map(({c},j)=>{
          const id='press-'+index+'-'+i+'-'+j;
          return `<g><g fill="${walls[i]}">${[8,7,6,5,4,3,2,1].map(n=>`<use href="#${id}" x="${n*22}" y="${n*113}"/>`).join('')}</g><g fill="${enamel(i)}"><path id="${id}" d="${cuts.letters[c]}"/></g></g>`;
        }).join('')}
        <defs><linearGradient id="enamel-${index}-${i}" x1="0" y1="0" x2=".035" y2="1">
          ${ramps[i].map((color,n)=>`<stop offset="${[0,.27,.8,1][n]}" stop-color="${color}"/>`).join('')}
        </linearGradient></defs></svg>`;
      node.append(box);return box;
    });
    const rows=lines.map((r,i)=>r.type.map((g,j)=>({
      g,i,j,group:vectors[i].firstChild.children[j],s:0,v:0,pitch:0,roll:0,down:false,
      impact:0,accent:0,energy:0,arrival:0,lift:0,tx:0,ty:0,probe:0
    })));
    return {rows,vectors,enamel,widths:lines.map(r=>r.w)};
  });
  let plate=plates[0],{rows,vectors,enamel}=plate;
  function use(next){
    if(plate===next)return;
    for(const box of vectors)box.hidden=true;
    for(const row of rows)for(const b of row)if(b.mesh)b.mesh.visible=false;
    plate=next;({rows,vectors,enamel}=plate);
    for(const box of vectors)box.hidden=false;
  }
  node.hidden=true;
  const stage=node.parentElement;
  const tool=document.createElement('div');
  tool.className='f-striker';tool.hidden=true;tool.setAttribute('aria-hidden','true');
  // The first black step, not the centre of the artwork, is the hotspot.
  tool.innerHTML=`<svg viewBox="0 0 18 22" shape-rendering="crispEdges">
    <path fill="#fffaf0" d="M1 1h3v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v3h-5v1h1v2h1v2H8v-1H7v-2H6v-2H5v1H4v1H1Z"/>
    <path fill="#171714" d="M2 2h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-5v2h1v2h1v2H8v-2H7v-2H6v-2H5v1H4v1H3v1H2Z"/>
    <path class="pointer-tip" d="M3 4h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H8v3h1v2h1v1H9v-1H8v-2H7v-2H6v-1H5v1H4v1H3Z"/>
  </svg>`;
  node.after(tool);
  let cursor=null,last=null,active=false,pressing=false,tap=false,spring=false,stamp=0;
  function display(on){
    if(on===active)return;
    active=on;tool.hidden=!on;stage.classList.toggle('f-touching',on);
  }
  function point(e,down=false,touch=false){
    if(!e.isPrimary||(!touch&&e.pointerType==='touch')||reduced.matches)return;
    cursor={x:e.clientX,y:e.clientY};
    if(down)pressing=tap=true;
    tool.style.transform=`translate3d(${cursor.x}px,${cursor.y}px,0)`;
  }
  function release(away=false){
    pressing=false;
    if(away){cursor=last=null;tap=false;display(false)}
  }
  // A hard strike sends a short travelling return through the other keys.
  // Each key stays on its own rail, even when the mouse crosses a whole row.
  function strike(b,hard,dir){
    b.v=max(b.v,hard?14.4:9.7);
    b.impact=hard?.145:.064;
    b.accDir=dir;
    if(hard){
      b.accent=.292;
      for(const other of rows[b.i]){
        if(other===b||other.accent>0)continue;
        const gap=other.j-b.j;
        other.arrival=.034*abs(gap);
        other.energy=sign(gap)*.81**(abs(gap)-1);
      }
    }
    spring=true;
  }
  function key(e){
    if(e.repeat||e.isComposing||e.key.length!==1||reduced.matches)return false;
    const c=e.key.toUpperCase();
    let found=false;
    for(const row of rows)for(const b of row)if(b.g.c===c){
      strike(b,true,0);found=true;
    }
    if(found)redraw();
    return found;
  }
  function react(s){
    display(!!cursor&&s.motion&&s.interactive&&s.intro<.45&&s.lead<.1);
    const dt=clamp((s.ms-stamp)*.001||.016,.001,.05);
    stamp=s.ms;
    if(!active&&!spring)return;
    const h=s.letters[0].h;
    const dx=active&&last?(cursor.x-last.x)/h:0;
    const dy=active&&last?(cursor.y-last.y)/h:0;
    const dir=clamp(dx/dt*.075,-1,1);
    const count=min(100,Math.ceil(Math.hypot(dx,dy)/.085));
    const steps=Math.ceil(dt*180),step=dt/steps;
    let touch=false;
    spring=false;
    for(const [i,row] of rows.entries()){
      const lane=s.letters[i],h=lane.h,reach=clamp(5/h,.016,.045);
      const u=active?(cursor.x-lane.x)/h:0;
      const v=active?(cursor.y-lane.y)/h-.5:0;
      for(const b of row){
        const x=u-b.g.x,wide=b.g.w*.5+reach;
        let d=1,sweep=false;
        if(active&&min(x,x-dx)<wide&&max(x,x-dx)>-wide&&min(v,v-dy)<.59&&max(v,v-dy)>-.54){
          for(let n=0;n<=count;n++){
            const t=n/(count||1),a=x-t*dx,y=v-t*dy;
            if(abs(a)>wide||abs(y)>.59)continue;
            const dist=distance(b.g.c,a,y);
            if(!n)d=dist;
            if(dist<reach){sweep=true;break}
          }
        }
        const contact=d<reach;
        if(sweep&&!b.down||contact&&tap)strike(b,contact&&tap,dir);
        b.down=contact;
        b.probe=contact?ease((reach-d)/reach):0;
        touch||=contact;
        b.tx=clamp(x/max(.18,b.g.w*.5),-1,1);
        b.ty=clamp(2*v,-1,1);
      }
      for(const [j,b] of row.entries()){
        b.impact=max(0,b.impact-dt);
        b.accent=max(0,b.accent-dt);
        if(b.arrival>0){
          b.arrival-=dt;
          if(b.arrival<=0&&!b.down&&!b.impact){
            b.v=-abs(b.energy)*14.8;
            b.roll=b.energy*.052;
          }
        }
        const l=row[j-1]?.probe||0,r=row[j+1]?.probe||0;
        const weight=max(b.probe*(pressing?1.1:.82),b.impact>0?1:0);
        const goal=weight-.34*max(l,r)*(1-clamp(weight));
        const tilt=b.probe*b.tx*.044+(l-r)*.035+(b.impact>0?.032*b.accDir:0);
        const acceleration=goal>b.s?930:585;
        const damping=exp(-step*(goal>b.s?29:20));
        for(let a=0;a<steps;a++){
          b.v=(b.v+(goal-b.s)*acceleration*step)*damping;
          b.s=clamp(b.s+b.v*step,-.68,1.13);
        }
        b.roll+=(tilt-b.roll)*(1-exp(-dt*18));
        b.pitch+=((b.probe*b.ty*.142)-b.pitch)*(1-exp(-dt*15));
        if(abs(b.v)+abs(b.s)+abs(b.roll)+abs(b.pitch)>.0008||b.arrival>0||b.accent>0||b.down)spring=true;
        else b.s=b.v=b.roll=b.pitch=0;
      }
    }
    last=active?cursor:null;tap=false;
    tool.classList.toggle('is-hit',touch);
    tool.classList.toggle('is-down',pressing);
  }
  // Both renderers share the same mechanical stroke. The middle pair clears
  // first, then each pair to the left and right reveals the first project.
  function pose(s,b){
    const {g,i,j}=b,line=s.letters[i],h=line.h,side=i?1:-1;
    const home=line.x+g.x*h;
    const axis=(home-s.W*.5)/s.W;
    const zip=ease((s.lead-.032-abs(axis)*.724)/.562);
    // The final S and final stroke of the wordmark reach rest together.
    const arrival=AYOpening.arrival(1-s.intro,i,j);
    const lift=1-arrival;
    const arch=sin(PI*zip);
    const travel=i?s.H-line.y+h*.16:line.y+h*1.16;
    const play=s.motion?1-ease((s.lead+s.grid)/.19):0;
    const load=b.s*play;
    // On the making-of page a long press turns one piece of type out
    // of its row. The homepage continues to use the normal key stroke.
    const turn=s.inspect?.row===i&&s.inspect.column===j?s.inspect.amount:0;
    const pitch=turn*.235+(lift*1.02+arch*.563)*side+play*b.pitch+load*.074;
    const yaw=turn*(axis<0?.68:-.68)+arch*axis*.37+play*b.roll*1.5;
    const roll=arch*axis*side*.44+play*b.roll;
    const scale=1-lift*.35-arch*.048-clamp(load)*.036;
    const scatter=ease(s.lead/.52);
    let x=home+axis*h*scatter*1.19+h*load*.014;
    let y=line.y+h*.5+side*travel*zip+h*(lift*.55-.062*sin(PI*arrival)+load*.093);
    const extrusion=(1-clamp(load)*.93*(1-turn))*(1+max(0,-load)*.89);
    const flash=ease(b.accent/.171)*play;
    if(turn)y-=h*turn*.08;
    if(s.finish){
      // A horizontal return stroke. Each letter rolls upright, following
      // the same scroll coordinate on the way in and on the way out.
      const delay=i*.034+j*.015;
      const t=ease((s.finish-.045-delay)/.842);
      const arc=sin(PI*t);
      x+=(s.W-line.x+h*.12)*(1-t);
      y+=side*h*.175*arc;
      return {x,y,h:h*scale,pitch:pitch+side*arc*.42,yaw:yaw-arc*.55,
        roll:roll-side*arc*.092,extrusion,flash,load,alpha:t>0?1:0};
    }
    return {x,y,h:h*scale,pitch,yaw,roll,extrusion,flash,load,alpha:ease(arrival*3.8)};
  }

  const load=path=>new Promise((resolve,reject)=>{
    const s=document.createElement('script');
    s.src=MiniKit.asset(path);s.onload=resolve;s.onerror=reject;
    document.head.append(s);
  });
  let started=false,render=null,glReady=false,ready=false,usedOutline=false;
  let limit;
  function unlock(){
    clearTimeout(limit);
    ready=true;redraw();
  }
  function start(){
    if(started)return;
    started=true;
    const canvas=document.createElement('canvas');
    canvas.className='f-faces';
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power',premultipliedAlpha:true});
    if(!gl){unlock();return}
    // A connection that stalls must not hold the page or lose a scroll.
    limit=setTimeout(unlock,650);
    Promise.all([
      window.THREE||load('vendor/three.min.js'),
      window.AYLetterforms||load('motion/letterforms.js')
    ]).then(()=>{
      glReady=!gl.isContextLost();
      render=setup(THREE,window.AYLetterforms,gl);
      node.append(canvas);
      canvas.addEventListener('webglcontextlost',e=>{
        e.preventDefault();glReady=false;node.classList.remove('f-ink','f-mix');redraw();
      });
      canvas.addEventListener('webglcontextrestored',()=>{glReady=true;redraw()});
      unlock();
    }).catch(()=>{glReady=false;unlock()});
  }
  function setup(T,model,gl){
    const renderer=new T.WebGLRenderer({canvas:gl.canvas,context:gl,alpha:true,antialias:true});
    renderer.debug.onShaderError=()=>{
      glReady=false;node.classList.remove('f-ink');redraw();
    };
    renderer.autoClear=false;renderer.setClearColor(0,0);
    const scene=new T.Scene();
    const camera=new T.OrthographicCamera(0,1,1,0,.1,24500);
    camera.position.z=11500;
    const decode=(s,Type)=>{
      const data=atob(s),buf=new Uint8Array(data.length);
      for(let j=0;j<data.length;j++)buf[j]=data.charCodeAt(j);
      return new Type(buf.buffer);
    };
    const blocks={};
    for(const [key,{v,t}] of Object.entries(model.glyphs)){
      const pair=decode(v,Int16Array);
      const buffer=new T.InterleavedBuffer(Float32Array.from(pair,n=>n/31000),6);
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0));
      geo.setAttribute('normal',new T.InterleavedBufferAttribute(buffer,3,3));
      geo.setIndex(new T.BufferAttribute(decode(t,Uint16Array),1));
      blocks[key]=geo;
    }
    const pointer=new T.Vector2();
    // The two rows share the room reflections. Only the pigment changes.
    const stock=[
      [new T.Vector3(.103,.241,.832),new T.Vector3(.033,.069,.366),new T.Vector3(.198,.399,1.)],
      [new T.Vector3(.919,.202,.083),new T.Vector3(.523,.065,.026),new T.Vector3(1.,.342,.194)]
    ];
    function die(b){
      const [base,wall,light]=stock[b.i];
      const material=new T.ShaderMaterial({
        uniforms:{base:{value:base},wall:{value:wall},light:{value:light},
          pointer:{value:pointer},stroke:{value:1},flash:{value:0},load:{value:0},opacity:{value:1}},
        transparent:true,
        vertexShader:`
          uniform float stroke;
          uniform vec2 pointer;
          varying vec3 n,local;
          varying vec2 screen;
          void main(){
            n=normalMatrix*normal;
            local=position;
            vec3 p=position;
            // Keep the cap line square to the nameplate, even at the edges.
            vec2 eye=vec2(.018,-.094)+pointer*vec2(-.013,-.009);
            p.xy+=eye*(-p.z/.204)*stroke;
            p.z*=.27+.73*stroke;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
            screen=gl_Position.xy;
          }
        `,
        fragmentShader:`
          uniform vec3 base,wall,light;
          uniform float flash,load,opacity;
          uniform vec2 pointer;
          varying vec3 n,local;
          varying vec2 screen;
          float grain(vec2 p){
            vec3 p3=fract(vec3(p.xyx)*.1031);
            p3+=dot(p3,p3.yzx+33.33);
            return fract((p3.x+p3.y)*p3.z);
          }
          float lobe(float d,float width){
            float t=d/width;
            return exp(-t*t);
          }
          void main(){
            vec3 N=normalize(n);
            vec3 color=mix(base,vec3(1.,.703,.045),flash);
            vec3 edge=mix(wall,vec3(.795,.352,.028),flash);
            vec3 top=mix(light,vec3(1.,.862,.235),flash);
            float depth=clamp(-local.z/.204,0.,1.);
            vec2 at=screen-pointer*.49;
            vec3 view=normalize(vec3(-at*vec2(.42,.33)+vec2(-.045,.16),1.));
            vec3 R=reflect(-view,N);
            float facing=smoothstep(.47,.98,N.z);
            float upper=dot(N,normalize(vec3(-.44,.88,.39)));
            float side=1.-facing;
            float speck=grain(gl_FragCoord.xy)-.5;
            // Two long studio lights follow the rolled lip while the
            // diffuse pigment stays legible at every angle of the stroke.
            float panel=R.y+.30*R.x;
            float over=lobe(panel-.68,.183)*smoothstep(-.63,.36,R.z);
            float returnLight=lobe(panel+.878,.094)*smoothstep(-.92,-.16,R.z);
            float strip=lobe(R.x+.812+.132*R.y,.087)*smoothstep(-.32,.34,R.z);
            float roll=1.-smoothstep(.38,.999,abs(2.*N.z-1.));
            // A satin brushed core beneath a thin coloured clearcoat.
            // Attenuate detail on steep faces so a moving edge never shimmers.
            float lines=max(0.,1.-42.*fwidth(local.y));
            float brush=grain(vec2(floor(local.y*167.),floor((local.x+.2*screen.x)*7.)))-.5;
            float broad=local.y-.059*local.x+.049*screen.x;
            float sweep=.57*broad+.34*R.y+.12*R.x;
            float gleam=lobe(sweep-.176,.136)*.083+lobe(sweep-.188,.277)*.025;
            float arc=lobe(.951*R.x+.207*R.y-.197-.091*local.x,.154)*.062;
            float foot=lobe(sweep+.316,.109);
            vec3 body=mix(edge,color,clamp(.415+.212*upper-.377*depth+.141*N.x,.0,.92));
            body+=top*(.326*lobe(depth-.799,.136)+.103*lobe(depth-.211,.126));
            vec3 face=mix(color,top,clamp(.458+.74*broad+.192*R.x,0.,1.));
            face*=.822+.177*smoothstep(-.19,.09,sweep)+.048*foot+.032*R.x;
            face+=vec3(.902,.946,1.)*(gleam+arc+.026*foot);
            vec3 col=mix(body,face,facing);
            float lightbox=over*.541+returnLight*.402+strip*.327;
            col+=vec3(.97,.985,1.)*(lightbox+.124*roll*max(0.,upper));
            col+=top*(.127*side*max(0.,upper)+.048*load);
            col+=speck*.035+brush*.032*lines*facing;
            gl_FragColor=vec4(col,opacity);
          }
        `
      });
      const mesh=new T.Mesh(blocks[b.g.c],material);
      mesh.frustumCulled=false;
      mesh.visible=false;
      scene.add(mesh);b.mesh=mesh;
    }
    for(const sheet of plates)for(const row of sheet.rows)row.forEach(die);
    // Compile the shared material on a detached canvas. The first clock tick
    // no longer pays for the shader or exposes an unpositioned letter.
    const sample=plates[0].rows[0][0].mesh;
    sample.visible=true;renderer.render(scene,camera);sample.visible=false;
    renderer.clear();
    let prevW,prevH,prevD;
    return function paint({W,H,tx,ty}){
      const res=min(2,devicePixelRatio*1.15,Math.sqrt(3900000/(W*H)));
      if(W!==prevW||H!==prevH||res!==prevD){
        prevW=W;prevH=H;prevD=res;
        renderer.setSize(round(W*res),round(H*res),false);
        camera.right=W;camera.top=H;camera.updateProjectionMatrix();
      }
      pointer.set(tx,ty);
      for(const row of rows)for(const b of row){
        const {x,y,h,pitch,yaw,roll,extrusion,flash,load,alpha}=b.pose;
        const o=b.mesh;
        o.visible=alpha>.001&&x+h>0&&x-h<W&&y+h>0&&y-h<H;
        if(!o.visible)continue;
        const u=o.material.uniforms;
        u.stroke.value=extrusion;u.flash.value=flash;u.load.value=load;u.opacity.value=alpha;
        o.rotation.set(pitch,yaw,-roll);
        o.scale.setScalar(h);o.position.set(x,H-y,h*(.25-.176*load));
      }
      renderer.clear();renderer.render(scene,camera);
    };
  }
  function vector(s){
    for(const [i,row] of rows.entries()){
      const box=vectors[i],line=s.letters[i];
      box.style.transform=`translate3d(${line.x}px,${line.y}px,0) scale(${line.h/200})`;
      for(const {group,pose:p} of row){
        const scale=p.h/line.h;
        const cx=(p.x-line.x)/line.h*10000,cy=((p.y-line.y)/line.h-.5)*10000;
        group.setAttribute('transform',`translate(${cx} ${cy}) rotate(${p.roll*57.2958}) scale(${scale*cos(p.yaw)} ${scale*cos(p.pitch)})`);
        group.style.opacity=p.alpha;
        const layers=group.firstChild.children;
        for(let j=0;j<layers.length;j++)layers[j].style.display=8-j<=round(p.extrusion*8)?'':'none';
        group.lastChild.setAttribute('fill',p.flash>.5?'#f5c330':enamel(i));
      }
    }
  }
  function draw(s){
    if(!s.visible){
      node.hidden=true;release(true);
      if(spring)for(const row of rows)for(const b of row){
        b.s=b.v=b.pitch=b.roll=b.impact=b.accent=b.arrival=b.probe=0;b.down=false;
      }
      spring=false;return;
    }
    use(plates[s.finish?1:0]);
    react(s);
    node.hidden=false;
    if(!started)start();
    for(const row of rows)for(const b of row)b.pose=pose(s,b);
    // Stay on one material throughout an entrance, even if the timeout
    // selected the vector renderer. Blend a late upgrade at rest only.
    if(glReady&&(!usedOutline||s.intro===0||s.lead>=.98)){
      render(s);
      if(glReady){
        if(usedOutline&&!reduced.matches){
          node.classList.add('f-mix');
          setTimeout(()=>node.classList.remove('f-mix'),215);
        }
        usedOutline=false;
        if(!node.classList.contains('f-ink'))node.classList.add('f-ink');
        if(node.classList.contains('f-mix'))vector(s);
        return;
      }
    }
    vector(s);
    if(s.intro<.93)usedOutline=true;
  }
  return {draw,start,point,release,key,get contact(){
      const glyph=rows[0].find(b=>b.down)||rows[1].find(b=>b.down);
      return glyph?{row:glyph.i,column:glyph.j}:null;
    },
    get ready(){return ready},get moving(){return spring||tap||!!cursor&&!active},widths:plates[0].widths,endWidths:plates[1].widths};
};
