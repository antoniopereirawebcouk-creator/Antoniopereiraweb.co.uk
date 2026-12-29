/* Original procedural cinematic renderer. No network, audio, storage, event interception or external models. */
(function(root){
  "use strict";
  const clamp=(x)=>Math.max(0,Math.min(1,x));
  const storyProgress=(top,height,stageHeight,header=74)=>clamp((header-top)/Math.max(1,height-stageHeight));
  const productProgress=(top,height,viewport)=>clamp((viewport-top)/(viewport+height));
  function frame(p){
    p=clamp(p);
    return {p,stage:Math.min(3,Math.floor(p*4)),shift:(p-.5)*34,turn:(p-.5)*28,scale:.94+.12*Math.sin(Math.PI*p),phase:p*Math.PI*2.7,hue:192+p*17,wave:0.22+.58*Math.sin(Math.PI*p),ribbonTilt:-.55+p*.85};
  }
  // 3D mesh projection; orientation rotates independently of ribbon phase.
  function project(lat,lon,f,r,cx,cy){
    const x=Math.cos(lat)*Math.cos(lon),y=Math.sin(lat),z=Math.cos(lat)*Math.sin(lon);
    const a=f.phase*.30,xx=x*Math.cos(a)-z*Math.sin(a),zz=x*Math.sin(a)+z*Math.cos(a);
    const b=-.16+.28*f.p,yy=y*Math.cos(b)-zz*Math.sin(b),depth=y*Math.sin(b)+zz*Math.cos(b);
    return {x:cx+r*xx,y:cy+r*yy,z:depth};
  }
  function path3(ctx,points,frontOnly){
    ctx.beginPath();let drawn=false;
    for(const pt of points){if(frontOnly&&pt.z<0){drawn=false;continue}if(!drawn){ctx.moveTo(pt.x,pt.y);drawn=true}else ctx.lineTo(pt.x,pt.y)}
    ctx.stroke();
  }
  function ribbon(ctx,cx,cy,r,f,j,front){
    const pts=[],tilt=f.ribbonTilt+j*.29,phase=f.phase*(j%2?-.88:1.1)+j*.77;
    for(let k=0;k<=180;k++){
      const t=k/180*Math.PI*2,disp=1+.06*Math.sin(t*3+phase)+.03*Math.sin(t*5-phase);
      let x=Math.cos(t)*r*(1.29+j*.08)*disp,y=Math.sin(t)*r*(.33+.06*j)+Math.sin(t*2+phase)*r*(.10+.05*f.wave);
      const z=Math.sin(t)*Math.cos(tilt)+.09*Math.cos(t*3+phase);
      pts.push({x:cx+x*Math.cos(tilt)-y*Math.sin(tilt),y:cy+x*Math.sin(tilt)+y*Math.cos(tilt),z});
    }
    const frag=front?pts:pts.map(pt=>({...pt,z:-pt.z}));
    const hue=f.hue+j*8;
    ctx.lineWidth=front?1.5+j*.42:.8;ctx.strokeStyle="hsla("+hue+",95%,72%,"+(front?.76:.22)+")";
    ctx.shadowColor="hsla("+hue+",95%,65%,.7)";ctx.shadowBlur=front?11:5;
    path3(ctx,frag,true);ctx.shadowBlur=0;
    if(front){
      // Glowing highlights travel along each asymmetric ribbon.
      const i=Math.floor(((f.p*(.81+j*.16)+j*.12)%1)*180),pt=pts[i];
      if(pt.z>=0){const g=ctx.createRadialGradient(pt.x,pt.y,0,pt.x,pt.y,9);g.addColorStop(0,"rgba(235,254,255,.9)");g.addColorStop(.25,"rgba(105,224,255,.6)");g.addColorStop(1,"rgba(70,180,230,0)");ctx.fillStyle=g;ctx.fillRect(pt.x-9,pt.y-9,18,18)}
    }
  }
  function drawOrb(ctx,w,h,p){
    const f=frame(p),cx=w*.51,cy=h*.50,r=Math.min(w,h)*(.29+.025*Math.sin(Math.PI*p));
    ctx.clearRect(0,0,w,h);
    const halo=ctx.createRadialGradient(cx,cy,r*.15,cx,cy,r*2);
    halo.addColorStop(0,"rgba(57,168,208,.25)");halo.addColorStop(.5,"rgba(17,100,158,.16)");halo.addColorStop(1,"rgba(11,20,37,0)");ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
    // Fine fixed-distance stars and drifting light: multiple depths, no random noise.
    for(let j=0;j<54;j++){const u=(Math.sin(j*127.1)*43758.5453)%1,v=(Math.sin(j*311.7)*12731.198)%1,x=Math.abs(u)*w+(f.p-.5)*(j%3+1)*5,y=Math.abs(v)*h;ctx.fillStyle="rgba(170,220,248,"+(.08+(j%4)*.035)+")";ctx.beginPath();ctx.arc(x,y,j%7===0?1.2:.6,0,Math.PI*2);ctx.fill()}
    for(let j=0;j<4;j++)ribbon(ctx,cx,cy,r,f,j,false);
    // Shaded sphere: separate low-light body, key reflection and rim lighting.
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
    const body=ctx.createRadialGradient(cx-r*.42,cy-r*.42,r*.01,cx+r*.19,cy+r*.22,r*1.27);
    body.addColorStop(0,"hsl("+f.hue+",76%,77%)");body.addColorStop(.11,"hsl("+f.hue+",75%,49%)");body.addColorStop(.27,"hsl("+f.hue+",65%,30%)");body.addColorStop(.48,"#163c5b");body.addColorStop(.75,"#0a1d35");body.addColorStop(1,"#040d1c");ctx.fillStyle=body;ctx.fillRect(cx-r,cy-r,2*r,2*r);
    const reflect=ctx.createRadialGradient(cx-r*.39,cy-r*.47,0,cx-r*.37,cy-r*.47,r*.72);
    reflect.addColorStop(0,"rgba(233,252,255,.78)");reflect.addColorStop(.11,"rgba(119,225,242,.32)");reflect.addColorStop(.48,"rgba(49,160,211,.12)");reflect.addColorStop(1,"rgba(50,180,218,0)");ctx.fillStyle=reflect;ctx.fillRect(cx-r,cy-r,2*r,2*r);
    // Independently rotating mesh with depth occlusion and curved meridians.
    ctx.lineWidth=.58;ctx.strokeStyle="rgba(156,224,245,.19)";
    for(let j=0;j<13;j++){const lon=j*Math.PI/6;let pts=[];for(let k=0;k<=60;k++)pts.push(project(-Math.PI/2+k*Math.PI/60,lon,f,r,cx,cy));path3(ctx,pts,true)}
    for(let j=1;j<8;j++){const lat=-Math.PI/2+j*Math.PI/8;let pts=[];for(let k=0;k<=90;k++)pts.push(project(lat,k*Math.PI*2/90,f,r,cx,cy));path3(ctx,pts,true)}
    // Voice waves cut across the curved front; amplitude and shape change by scene.
    for(let j=0;j<5;j++){ctx.beginPath();for(let k=0;k<=132;k++){const x=-1+2*k/132,env=Math.sqrt(Math.max(0,1-x*x)),y=(j-2)*.12+Math.sin(x*6+f.phase+j*.31)*env*(.055+f.wave*.12)+Math.sin(x*14-f.phase)*env*.025;const xx=cx+x*r,yy=cy+y*r;if(k===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)}ctx.strokeStyle="rgba(116,226,252,"+(.20+j*.075)+")";ctx.lineWidth=1+j*.12;ctx.shadowColor="#70dff8";ctx.shadowBlur=6;ctx.stroke()}ctx.shadowBlur=0;ctx.restore();
    const rim=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);rim.addColorStop(0,"rgba(214,250,255,.86)");rim.addColorStop(.38,"rgba(76,174,220,.46)");rim.addColorStop(.67,"rgba(14,59,99,.23)");rim.addColorStop(1,"rgba(94,213,241,.62)");ctx.strokeStyle=rim;ctx.lineWidth=1.25;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();
    for(let j=0;j<4;j++)ribbon(ctx,cx,cy,r,f,j,true);
    return f;
  }
  const api={storyProgress,productProgress,frame,project,drawOrb};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  root.APWCinema=api;
  if(typeof document==="undefined")return;
  const stories=Array.from(document.querySelectorAll(".cinema-story"));const products=Array.from(document.querySelectorAll(".cinema-product"));
  if(!stories.length&&!products.length)return;
  const pref=window.matchMedia("(prefers-reduced-motion: reduce)");let pending=false,active=false;
  const surfaces=stories.map(el=>{const canvas=el.querySelector(".cinema-orb"),visual=el.querySelector(".cinema-visual"),stage=el.querySelector(".cinema-stage");return {el,canvas,visual,stage,ctx:canvas?.getContext("2d"),last:-1,w:0,h:0}});
  function setFrame(el,p){const f=frame(p);el.dataset.stage=String(f.stage);el.style.setProperty("--apw-p",f.p.toFixed(4));el.style.setProperty("--apw-shift",f.shift.toFixed(2)+"px");el.style.setProperty("--apw-turn",f.turn.toFixed(2)+"deg");el.style.setProperty("--apw-scale",f.scale.toFixed(4));return f}
  function paint(s,p){if(!s.ctx)return;const rect=s.visual.getBoundingClientRect(),w=Math.max(1,Math.round(rect.width)),h=Math.max(1,Math.round(rect.height));if(w<10||h<10)return;const dpr=Math.min(window.devicePixelRatio||1,1.6);if(s.w!==w||s.h!==h||s.dpr!==dpr){s.canvas.width=Math.round(w*dpr);s.canvas.height=Math.round(h*dpr);s.w=w;s.h=h;s.dpr=dpr;s.last=-1}if(Math.abs(s.last-p)<.0008)return;s.ctx.setTransform(dpr,0,0,dpr,0,0);drawOrb(s.ctx,w,h,p);s.last=p;s.visual.classList.add("cinema-rendered")}
  function update(){pending=false;if(!active)return;const viewport=window.innerHeight;for(const s of surfaces){const rect=s.el.getBoundingClientRect(),f=setFrame(s.el,storyProgress(rect.top,rect.height,s.stage.getBoundingClientRect().height));const hud=s.el.querySelector(".cinema-hud-stage");if(hud)hud.textContent=String(f.stage+1).padStart(2,"0")+" / 04";if(rect.bottom>=-viewport&&rect.top<=2*viewport)paint(s,f.p)}
    for(const el of products){const r=el.getBoundingClientRect();if(r.bottom>=-100&&r.top<=viewport+100)setFrame(el,productProgress(r.top,r.height,viewport))}
  }
  function schedule(){if(active&&!pending){pending=true;requestAnimationFrame(update)}}
  function configure(){active=!pref.matches;for(const el of [...stories,...products])el.classList.toggle("cinema-active",active);if(active){schedule()}else{for(const s of surfaces){s.visual.classList.remove("cinema-rendered");s.last=-1;s.ctx?.clearRect(0,0,s.canvas.width,s.canvas.height)}}}
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});window.addEventListener("pageshow",schedule);pref.addEventListener?.("change",configure);configure();
})(globalThis);
