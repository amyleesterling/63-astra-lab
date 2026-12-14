'use strict';
// A perspective camera in a repeating volume of SWC centerlines. No image planes.
const $=id=>document.getElementById(id);
const {sin,cos,PI,exp,abs,min,max,hypot,floor,round}=Math;
const clamp=(x,a,b)=>min(b,max(a,x)), mix=(x,y,w)=>x+(y-x)*w;
const smooth=x=>{x=clamp(x,0,1); return x*x*(3-2*x)};
const sCurve=(a,b,x)=>smooth((x-a)/(b-a));
let seed=919,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const period=144,wrap=(z)=>z-period*round(z/period),spin=(a)=>a-2*PI*round(a/(2*PI));
const cv=$('grove'), ctx=cv.getContext('2d'),sky=$('sky'),sc=sky.getContext('2d'),bloom=document.createElement('canvas'),bc=bloom.getContext('2d');
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cam={x:0,y:4,z:0,yaw:0,pitch:.2},trees=[],dust=[],terrain=[],keys=new Set();
let W,H,f,dpr,sx,sy,tx,ty,mode=lowMotion?'pause':'tour',t=0,fly=0,ride=null,look=null,walk=false,glideFrom=null,dragged=false;
let lastFrame=0,raf=0,msgTimer=0,needFrame=true,lightweight=false,slow=0;
function showHint(text,seconds=3){
 clearTimeout(msgTimer); $('status').setAttribute('aria-live',mode==='ride'&&!seconds?'off':'polite');$('status').textContent=text;
 if(seconds)msgTimer=setTimeout(()=>$('status').textContent='',seconds*1000);
}
function canvasOf(n){let a=document.createElement('canvas');a.width=a.height=n;return a}
const paints=[[59,229,254],[89,152,255],[180,131,255],[38,249,202],[255,149,209],[170,231,255],[255,226,159]];
function colors(rgb){
 const str=(white=0,alpha=1)=>'rgba('+rgb.map(v=>round(mix(v,255,white))).join(',')+','+alpha+')';
 const grad=(keys,n=128)=>{
  const a=canvasOf(n),c=a.getContext('2d'),g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);
  keys.forEach(k=>g.addColorStop(k[0],str(k[1],k[2])));c.fillStyle=g;c.fillRect(0,0,n,n);return a;
 };
 const core=grad([[0,1,1],[.04,.94,1],[.1,.55,.93],[.19,.12,.51],[.32,0,.24],[.62,0,.069],[1,0,0]]);
 const soma=grad([[0,.92,.99],[.24,.75,.9],[.48,.4,.72],[.75,.04,.7],[.91,.55,.8],[.94,.69,.95],[1,.04,0]]);
 const cloud=grad([[0,0,.85],[.24,0,.6],[.58,0,.17],[1,0,0]],256);
 const star=grad([[0,1,1],[.12,.5,.68],[.38,.1,.2],[1,0,0]],64);
 const gc=star.getContext('2d');
 gc.strokeStyle=str(.6,.58);gc.lineWidth=1;
 gc.beginPath();gc.moveTo(32,0);gc.lineTo(32,64);gc.moveTo(0,32);gc.lineTo(64,32);gc.stroke();
 return {str,core,soma,star,cloud,dark:str(0),bright:str(.48),white:str(.89)};
}
const ink=paints.map(colors);
const AMBER=colors([255,170,59]),MINT=colors([116,255,232]);
const specimens=[485574832,486111903,479704527];
// Model timing only. One continuous path starts at a point on a dendrite.
// The soma interval separates this illustrative input from a possible spike.
const arrival=4,departure=4.55,finish=5.95;
function prepareSignal(n){
 const reach=[0,0,0,0,0];
 for(const a of n)reach[a.type]=max(reach[a.type],a.path);
 for(const a of n){
  a.extent=a.type===2?1:0;
  if(a.type!==2)continue;
  const p=n[a.parent];
  a.start=p.type===1?departure:p.stop;
  a.stop=departure+(finish-departure)*a.path/reach[2];
 }
 return reach;
}
function longest(n,type){
 let index=-1;
 for(let j=1;j<n.length;j++)if(n[j].type===type&&(index<0||n[j].path>n[index].path))index=j;
 return index;
}
// Fraction is along a recorded edge from its parent to its child. No synapse
// location is implied. A virtual endpoint lets the ride start partway along.
function traceFrom(b,index,fraction=1){
 const n=b.n;
 if(!n[index]||n[index].type<3)return;
 if(fraction<=0&&n[index].parent!==0){index=n[index].parent;fraction=1}
 if(fraction<=0)fraction=1;
 const a=n[index],p=n[a.parent],part=clamp(fraction,.0001,1);
 b.index=index;b.fraction=part;
 const source=part===1?a:{...a};
 if(source!==a)for(const k of ['x','y','z','path'])source[k]=mix(p[k],a[k],part);
 b.tip=source.path;
 for(const node of n)if(node.type>=3)node.extent=0;
 b.seq=[source];
 for(let node=p;node;node=n[node.parent])b.seq.push(node);
 b.seq.reverse();
 for(let node=a;node.parent>=0;node=n[node.parent]){
  node.extent=node===a?part:1;
  node.start=node===a?0:arrival*(1-node.path/b.tip);
  node.stop=arrival*(1-n[node.parent].path/b.tip);
 }
}
function onSegment(a,clock){return a.extent>0&&clock>=a.start&&clock<a.stop}
function front(a,clock){
 const u=clamp((clock-a.start)/(a.stop-a.start),0,1);
 return a.type===2?u:(1-u)*a.extent;
}
function projectionFraction(x,y,px,py,ax,ay){
 const dx=ax-px,dy=ay-py;
 return clamp(((x-px)*dx+(y-py)*dy)/(dx*dx+dy*dy||1),0,1);
}
// Projection is perspective in the grove and orthographic in the lens.
function screenFraction(a,p){
 return a.extent===1?1:a.extent*a.d/((1-a.extent)*p.d+a.extent*a.d);
}
function flare(clock){
 return sCurve(arrival-.25,arrival,clock)*(1-sCurve(departure,departure+.35,clock));
}

function sprite(image,x,y,r,a=1,ry=r){
 if(!(r>0&&a>.005)||x< -r||x>W+r||y< -ry||y>H+ry)return;
 ctx.globalAlpha=min(a,1);ctx.drawImage(image,x-r,y-ry,r*2,ry*2);
}
// Rotate, magnify and repeat each specimen in a staggered grove.
function tree(i,x,y,z,rotation,hue){
 const shape=cells[i],ca=cos(rotation)*.078,sa=sin(rotation)*.078;
 const n=shape.map(([u,v,w,r,p,length,type])=>({
   x:x+.01*(ca*u-sa*w),y:y+v*.00078,z:.01*(sa*u+ca*w),radius:r*.000078,parent:p,path:length*.1,
   type,px:0,py:0,d:0,nchild:0,spice:type===2?.6:rand(),shine:type===2?.4:rand()
 }));
 n.forEach(k=>{if(k.parent>=0)n[k.parent].nchild++});
 const reach=prepareSignal(n);
 const axon=[n[0],...n.filter(a=>a.type===2)];
 const b={i,x,y,z,n,axon,reach,crown:longest(n,4),side:longest(n,3),hue,paint:ink[hue],phase:rand()*7,period:6+rand()*4.6,
   beat:-1,manual:-100,heads:[],nodegroups:Array.from({length:11},()=>[]),marks:n.filter(k=>k.type!==2&&(k.nchild!==1||k.spice<.035))};
 traceFrom(b,b.crown);
 trees.push(b);
}
for(let j=0;j<9;j++){
 let z=11+j*16;
 for(let side of [1,-1]){
  const k=j*2+(side<0?1:0);
  tree(k%3,side*(j===0?(side>0?6:7.3):5.1+rand()*3.7),j===0?(side>0?7.55:6.25):6.4+rand()*4,
   z+(side<0?4:1.4)+rand()*1.3,j===0?(side>0?.3:2.9):rand()*2*PI,[0,2,3,1,2,0,1,4,3][k%9]);
  tree((k+2)%3,side*(16+rand()*5),7+rand()*4,z+rand()*7-7,rand()*6.28,[1,3,2,4,0][k%5]);
  tree((k+1)%3,side*(30+rand()*8),6+rand()*5,z+rand()*10,rand()*6.28,[2,0,1,0,3][k%5]);
 }
}
trees[0].phase=.26;trees[1].phase=1.1;
// Mix short and tall examples without changing any of the traced edges.
trees.forEach((b,i)=>{if(i%4===1||i===3)traceFrom(b,b.side)});
for(let i=0;i<5600;i++)dust.push({x:rand()*90-45,y:rand()**1.7*62,z:rand()*period,size:rand()**3,phase:rand()*6.28,hue:[0,1,3,4,5,5,6,6][i%8]});
for(let i=0;i<22500;i++){
 const z=rand()*period,x=(rand()-.5)*68, y=.42*sin(z*.48+x*.18)+.18*cos(x*2-z*.3)+.55*cos(x*.45-z*.09);
 const hue=(abs(x-1.2*sin(z*.3))<1.4+sin(z*.45+x*.6))?3:(sin(z*.34+x*.7)>.3?2:1);
 terrain.push({x,y:y+rand()**3*.25-1.5,z,hue,size:rand()**5});
}
function lights(){
 let a=sky.width,b=sky.height;
 sc.clearRect(0,0,a,b);
 let h=202601,r=()=>((h=Math.imul(h,16807)>>>0)/4294967296);
 // Distant wisp and scattering field. Seeded value noise keeps the horizon quiet.
 const img=sc.createImageData(a,b), grid=new Float32Array(65536);
 for(let i=0;i<grid.length;i++)grid[i]=r();
 function noise(x,y){let i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j),idx=i+256*j;
 return mix(mix(grid[idx&65535],grid[(idx+1)&65535],u),mix(grid[(idx+256)&65535],grid[(idx+257)&65535],u),v)}
 for(let i=0;i<a;i++)for(let j=0;j<b;j++){
  let u=i/a,v=j/b,l=.45*noise(5*u,4*v)+.32*noise(13*u,12*v)+.16*noise(36*u,32*v)+.07*noise(97*u,97*v);
  let d=Math.max(0,l-.22)**1.75,glow=exp(-((u-.55)**2+(v-.48)**2)*6),ray=noise((u-.36)/(v+.46)*32,2)**4;
  let o=(i+j*a)*4;
  img.data[o]=8+u*20;img.data[o+1]=67+110*glow;img.data[o+2]=147+86*glow;
  img.data[o+3]=(d*76+ray*12)*(1-abs(v-.47)*1.45);
 }
 sc.putImageData(img,0,0);
}
function resize(){
 dpr=min(devicePixelRatio||1,2.2,Math.sqrt((lightweight?1150000:2200000)/(innerWidth*innerHeight)));
 W=cv.width=round(innerWidth*dpr);H=cv.height=round(innerHeight*dpr);
 bloom.width=max(1,round(W/5));bloom.height=max(1,round(H/5));
 sky.width=round(W/3);sky.height=round(H/3);lights();
 f=min(.865*H,.79*W); needFrame=true;
}
function basis(){sx=sin(cam.yaw);sy=cos(cam.yaw);tx=sin(cam.pitch);ty=cos(cam.pitch)}
// Project a point in the camera's coordinate frame. Positive z looks down the path.
let X=0,Y=0,D=0;
function project(x,y,z){
 x-=cam.x;y-=cam.y;
 let v=x*sx+z*sy;
 D=v*ty+y*tx;
 if(D<.24){X=Y=-1e5;return false}
 const s=f/D;
 X=W*.5+s*(x*sy-z*sx);Y=H*.5-s*(y*ty-v*tx);
 return X>=-30&&X<W+30&&Y>=-30&&Y<H+30;
}
function atmosphere(){
 ctx.globalCompositeOperation='lighter';
 let tint;
 for(let h=0;h<terrain.length;h+=lightweight?2:1){
  const a=terrain[h];
  if(!project(a.x,a.y,wrap(a.z-cam.z)))continue;
  let q=f/D,m=.31*sCurve(52,8,D),r=clamp((.005+.035*a.size)*q,.45*dpr,3*dpr);
  if(m<.015)continue;
  if(a.hue!==tint){ctx.fillStyle=ink[a.hue].dark;tint=a.hue}
  ctx.globalAlpha=m*(.22+.78*a.size);
  ctx.fillRect(X,Y,r,r);
  if(a.size>.89)sprite(ink[a.hue].core,X,Y,7*r,m*.62);
 }
 for(let h=0;h<dust.length;h+=lightweight?2:1){
  const a=dust[h];
  if(!project(a.x+.17*sin(a.phase+t*.43),a.y+.25*cos(t*.35+a.phase),wrap(a.z-cam.z)))continue;
  let s=clamp(f*.048/D,.48*dpr,7*dpr),r=(.38+a.size*1.38)*s,al=sCurve(66,11,D)*sCurve(.3,2,D)*(.65+.35*cos(a.phase*4+1.3*t));
  if(al<.02)continue;
  sprite(a.size>.96?ink[a.hue].star:ink[a.hue].core,X,Y,max(dpr*1.8,5*r),al*.78);
 }
}
function drawTree(b){
 const dz=wrap(b.z-cam.z),gap=hypot(b.x-cam.x,dz);
 const color=b.paint,scale=sCurve(61,15,gap),focused=ride?.tree===b;
 const solo=!ride&&recent&&t-recent.manual<finish+.5;
 const selected=solo&&recent===b,quiet=(ride&&!focused)||(solo&&!selected);
 let alpha=focused||selected?1:scale*(quiet?.28:1);
 b.heads.length=0;
 b.visible=alpha>=(lightweight ? .18 : .012);
 if(!b.visible)return;
 const n=b.n;
 const clock=quiet?-1:focused?ride.clock:selected?t-b.manual:b.manual>=0?(t-b.manual)%b.period:(t+b.phase)%b.period;
 if(!quiet&&!focused&&!ride&&b.beat>=0&&gap<34&&Math.abs(spin(Math.atan2(b.x-cam.x,dz)-cam.yaw))<1.4){
  notePass(b,b.beat,clock,.62*alpha);
 }
 b.beat=clock;
 for(let a of b.nodegroups)a.length=0;
 let count=0;
 for(let k=0;k<n.length;k++){
  const a=n[k],inside=project(a.x,a.y,a.z+dz);
  a.px=X;a.py=Y;a.d=D;
  if(k===0){
   if(D>0){
    const q=f/D;
    sprite(color.cloud,X,Y,min(W,10*q),.17*alpha);
    sprite(color.cloud,X,Y,min(W,8*q),.13*alpha,min(H,2*q));
   }
   continue;
  }
  let prev=n[a.parent];
  if(D<.24||prev.d<.24)continue;
  if(!inside&&((X<0&&prev.px<0)||(Y<0&&prev.py<0)||(X>W&&prev.px>W)||(Y>H&&prev.py>H)))continue;
  let r=(.007+1.1*a.radius)*f/D;
  let group=clamp(floor(Math.log2(max(.3,r/dpr))*1.3+2.25),0,5);
  b.nodegroups[a.type===2?9:group].push(a);count++;
  const delta=clock-a.stop;
  if(a.extent&&delta>=0&&delta<(a.type===2?.33:.21))b.nodegroups[a.type===2?10:delta<.05?6:delta<.12?7:8].push(a);
  if(onSegment(a,clock))b.heads.push(a);
 }
 if(!count)return;
 ctx.lineCap='round';ctx.lineJoin='round';
 const sizes=[.68,.97,1.43,2.23,3.75,6.2,2.9,2,1.55,1.55,3.7],strength=[.46,.62,.75,.8,.88,.9,1,.72,.48,.8,1];
 for(let i=0;i<11;i++){
  const tint=i>=9?AMBER:i>=6?MINT:color;
  let batch=b.nodegroups[i];
  if(!batch.length)continue;
  ctx.beginPath();
  for(let v of batch){
   const p=n[v.parent];
   ctx.moveTo(p.px,p.py);
   if(i>=6&&i<=8&&v.extent<1){
    const u=screenFraction(v,p);
    ctx.lineTo(mix(p.px,v.px,u),mix(p.py,v.py,u));
   }else ctx.lineTo(v.px,v.py);
  }
  const w=sizes[i]*dpr;
  ctx.globalAlpha=alpha*(i>5?.15:.075);ctx.lineWidth=w*3.35;ctx.strokeStyle=tint.dark;ctx.stroke();
  ctx.globalAlpha=alpha*strength[i];ctx.lineWidth=w;ctx.strokeStyle=i===6||i===10?tint.white:i===9?tint.dark:i>2?tint.bright:tint.dark;ctx.stroke();
  if(i===4||i===5){ctx.globalAlpha=alpha*.72;ctx.strokeStyle=color.white;ctx.lineWidth=w*.31;ctx.stroke()}
 }
 const start=n[b.index],prev=n[start.parent];
 if(selected&&prev.d>.24&&start.d>.24){
  const u=screenFraction(start,prev),x=mix(prev.px,start.px,u),y=mix(prev.py,start.py,u);
  const r=(9+3*sin(5*clock))*dpr;
  ctx.globalAlpha=.88;ctx.strokeStyle=MINT.white;ctx.lineWidth=1.35*dpr;
  ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.stroke();
  sprite(MINT.star,x,y,14*dpr,.75);
 }
 // Interpolate between samples. Only the chosen route has an active front.
 for(const a of b.heads){
  const p=n[a.parent],v=front(a,clock),u=v*a.d/mix(p.d,a.d,v),tint=a.type===2?AMBER:MINT;
  const x=mix(p.px,a.px,u),y=mix(p.py,a.py,u);
  const bright=a.type===2?1.75:1.3,from=a.type===2?0:screenFraction(a,p);
  let z=focused?49*dpr:clamp(f/mix(p.d,a.d,v)*.51,selected?20*dpr:8*dpr,33*dpr)*bright;
  ctx.globalAlpha=alpha;ctx.lineWidth=2.1*dpr;ctx.strokeStyle=tint.white;
  ctx.beginPath();ctx.moveTo(mix(p.px,a.px,from),mix(p.py,a.py,from));ctx.lineTo(x,y);ctx.stroke();
  sprite(tint.core,x,y,z,alpha);
  sprite(tint.star,x,y,z*.56,alpha);
 }
 for(let v of b.marks){
  if(v.d<.24||v===n[0])continue;
  const lum=selected?.28:.51,r=clamp(f/v.d*.26,2*dpr,24*dpr)*(.45+.91*v.shine);
  sprite(v.shine>.95?color.star:color.core,v.px,v.py,r,alpha*(v.nchild===1?.54:.96)*lum);
 }
 if(focused){
  const seq=clock>=departure?b.axon:b.seq;
  const source=b.seq.at(-1);
  if(source!==start){
   project(source.x,source.y,source.z+dz);
   source.px=X;source.py=Y;source.d=D;
  }
  for(let j=1;j<seq.length;j++){
   const p=seq[j-1],a=seq[j];
   if(p.d<.2||a.d<.2)continue;
   ctx.strokeStyle=clock>=departure?'#ffc868':'#a4fff5';ctx.globalAlpha=.65;ctx.lineWidth=2.1*dpr;
   ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(a.px,a.py);ctx.stroke();
  }
 }
 const s=n[0];
 if(s.d>.3){
  const R=clamp(s.radius*f/s.d,1,160*dpr);
  let A=alpha*sCurve(.3,2.1,s.d),p=.97+.055*sin(t*2+b.phase)+.39*flare(clock);
  sprite(color.core,s.px,s.py,9*R*p,A*.69);
  sprite(color.soma,s.px,s.py,R*1.1*p,A*.81,R*1.24*p);
  sprite(color.cloud,s.px,s.py,R*4.7*p,A*.20,R*.15);
  sprite(color.star,s.px,s.py,R*2.5*p,A*.67);
  sprite(AMBER.core,s.px,s.py,R*6*p,A*flare(clock)*.85);
 }
}
function draw(){
 basis();
 ctx.clearRect(0,0,W,H);atmosphere();
 for(let b of trees)drawTree(b);
 // Optical bloom from current moving geometry.
 bc.clearRect(0,0,bloom.width,bloom.height);
 bc.drawImage(cv,0,0,bloom.width,bloom.height);
 ctx.globalAlpha=.5;ctx.drawImage(bloom,0,0,W,H);
 ctx.globalAlpha=1;
}
// One voice per reconstruction, with a shared echo. No sound before opt-in.
let audio=null,master=null,echo=null,music=false;
function chime(pitch,level,offset=0,length=3){
 if(!music||!audio||audio.state==='closed')return;
 const at=audio.currentTime+offset;
 for(let [ratio,strength,tail] of [[1,1,1],[2.002,.21,.71],[3.001,.07,.39]]){
  let os=audio.createOscillator(),env=audio.createGain();
  os.frequency.setValueAtTime(220*Math.pow(2,pitch/12)*ratio,at);os.type='sine';
  env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(.087*level*strength,at+.047);
  env.gain.exponentialRampToValueAtTime(.00001,at+length*tail);
  os.connect(env);env.connect(master);env.connect(echo);os.start(at);os.stop(at+length*tail+.05);
 }
}
function notePass(b,before,now,gain){
 if(!music)return;
 const pitch=[0,7,12][b.i];
 if(before<0||before>now)chime(pitch+12,gain*.8,0,3.6);
 if(before<arrival&&now>=arrival)chime(pitch,gain,0,4.6);
 if(before<departure&&now>=departure)chime(pitch+7,.7*gain,0,2.1);
}
$('sound').onclick=async()=>{
 if(!audio){
  try{
   const C=window.AudioContext||window.webkitAudioContext;
   audio=new C();master=audio.createGain();master.gain.value=0;
   echo=audio.createDelay(1);echo.delayTime.value=.46;
   const feedback=audio.createGain();feedback.gain.value=.29;
   const filter=audio.createBiquadFilter();filter.frequency.value=1550;
   echo.connect(filter);filter.connect(feedback);feedback.connect(echo);feedback.connect(master);
   const comp=audio.createDynamicsCompressor();master.connect(comp);comp.connect(audio.destination);
  }catch{showHint('Sound is unavailable in this browser.');return}
 }
 if(audio.state!=='running')await audio.resume();
 music=!music;master.gain.setTargetAtTime(music?.81:0,audio.currentTime,.08);
 $('sound').setAttribute('aria-pressed',music);$('sound').querySelector('span').textContent=music?'Sound on':'Sound off';
 if(music){chime(0,.72);chime(7,.48,.39);chime(16,.35,.7)}
};
function moveCamera(from,to,w){
 for(let a of ['x','y','z','pitch'])cam[a]=mix(from[a],to[a],w);
 cam.yaw=from.yaw+w*spin(to.yaw-from.yaw);
}
function updateControls(){
 let tr=mode==='tour',r=mode==='ride',paused=mode==='pause';
 $('tour').setAttribute('aria-pressed',tr);
 $('tour').querySelector('span').textContent=tr?'Pause':'Glide';
 $('tour').querySelector('path').setAttribute('d',tr?'M7 5V19 M16 5V19':'M6 4L18 12L6 20Z');
 $('ride').setAttribute('aria-pressed',r);$('ride').querySelector('span').textContent=r?'End ride':'Branch ride';
 if(!r)ride=null;
 if(!r)showHint(paused?'Paused · Tap or drag to explore':'',paused?2.3:0);
 needFrame=true;
}
function manual(){
 if(mode!=='free'){mode='free';updateControls()}
}
function glide(){
 glideFrom={...cam};fly=0;mode='tour';updateControls();
}
function toggleTour(){
 if(mode==='tour'){mode='pause';updateControls()}else glide();
}
function pause(){
 if(mode==='pause')glide();
 else {mode='pause';keys.clear();walk=false;updateControls()}
}
$('tour').onclick=toggleTour;
let recent=null;
function nearest(x=W/2,y=H/2){
 let best=null,score=Infinity;
 basis();
 for(let b of trees){
  let dz=wrap(b.z-cam.z), dist=hypot(b.x-cam.x,dz);
  if(dist>52)continue;
  for(let k=0;k<b.n.length;k+=100){
   let a=b.n[k];if(!project(a.x,a.y,a.z+dz))continue;
   let h=hypot(X-x,Y-y)/min(W,H)+.018*dist;
   if(h<score){score=h;best=b}
  }
 }
 if(!best)best=trees.reduce((a,b)=>hypot(a.x-cam.x,wrap(a.z-cam.z))<hypot(b.x-cam.x,wrap(b.z-cam.z))?a:b);
 return best;
}
function visibleSide(b){
 const soma=b.n[0];
 // Prefer a branch whose entire path is on screen and clear of the controls.
 let best=b.side,score=0;
 for(let j=1;j<b.n.length;j++){
  const a=b.n[j];
  if(a.type!==3)continue;
  const parent=b.n[a.parent];
  a.inFrame=(parent===soma||parent.inFrame)&&a.d>.24&&a.px>12*dpr&&a.px<W-12*dpr&&a.py>12*dpr&&a.py<H-12*dpr;
  if(!a.inFrame)continue;
  const span=hypot(a.px-soma.px,a.py-soma.py);
  const weight=span*(a.py<H*.69&&a.py>H*.13?2.5:1);
  if(weight>score){best=j;score=weight}
 }
 return best;
}
function pickBranch(x,y){
 let best=null,score=30*dpr;
 // Use the displayed projection and segment interiors, including long edges.
 // A direct soma hit starts a visible side branch of that particular cell.
 for(const b of trees){
  if(!b.visible)continue;
  const n=b.n,s=n[0];
  if(s.d>.24&&hypot(x-s.px,y-s.py)<max(6*dpr,s.radius*f/s.d)){
   if(score>=0||s.d<best.depth){best={b,index:visibleSide(b),fraction:1,depth:s.d};score=-1}
   continue;
  }
  if(score<0)continue;
  for(let j=1;j<n.length;j++){
   const a=n[j],p=n[a.parent];
   if(a.type<3||a.d<.24||p.d<.24)continue;
   const u=projectionFraction(x,y,p.px,p.py,a.px,a.py);
   const px=mix(p.px,a.px,u),py=mix(p.py,a.py,u);
   if(px<0||px>W||py<0||py>H)continue;
   const fraction=u*p.d/mix(a.d,p.d,u),depth=mix(p.d,a.d,fraction);
   const dist=hypot(x-px,y-py)+min(2,depth*.04)*dpr;
   if(dist<score){score=dist;best={b,index:j,fraction,depth}}
  }
 }
 return best;
}
function pulseTree(x,y){
 if(mode==='ride')return;
 const hit=pickBranch(x*dpr,y*dpr);
 if(!hit){showHint('Tap a glowing branch to start a signal.');return}
 manual();
 const {b,index,fraction}=hit;
 traceFrom(b,index,fraction);recent=b;
 b.manual=t;b.beat=0;notePass(b,-1,0,1);
 const name=b.n[b.index].type===4?'Apical':'Basal';
 showHint(name+' dendrite · '+b.tip.toFixed(1)+' µm to the soma',arrival);
}
function launchRide(chosen=null){
 if(!chosen&&mode==='ride'){glide();return}
 const tree=chosen||recent||nearest(W*.68,H*.51);
 if(chosen||!recent)traceFrom(tree,tree.crown);
 let dz=wrap(tree.z-cam.z);
 const heading=Math.atan2(tree.x-cam.x,dz);
 mode='ride';keys.clear();walk=false;
 ride={tree,from:{...cam},s:0,z:cam.z+dz,heading,clock:0,length:tree.tip,note:-1,step:-1,fork:tree.seq.length-1,nextChime:0};
 updateControls();showHint('From one branch toward the cell body',2.5);
}
$('ride').onclick=()=>launchRide();
for(let i=0;i<3;i++)$('pick'+i).onclick=()=>{
 $('info').close();
 const candidates=trees.filter(b=>b.i===i);
 const score=b=>{const dz=wrap(b.z-cam.z),x=b.x-cam.x;
 return hypot(x,dz)+14*abs(spin(Math.atan2(x,dz)-cam.yaw))};
 launchRide(candidates.reduce((a,b)=>score(a)<score(b)?a:b));
};
function wide(on){
 document.body.classList.toggle('wide',on);
 const name=on?'Show controls':'Hide controls';
 $('wide').setAttribute('aria-label',name);$('wide').setAttribute('aria-pressed',on);$('wide').title=name;
}
$('wide').onclick=()=>wide(!document.body.classList.contains('wide'));
function sample(seq,d){
 let a=0,b=seq.length-1;
 while(b-a>1){let k=(a+b)>>1;if(seq[k].path<d)a=k;else b=k}
 let p=seq[a],q=seq[b],r=clamp((d-p.path)/max(.001,q.path-p.path),0,1);
 return {x:mix(p.x,q.x,r),y:mix(p.y,q.y,r),z:mix(p.z,q.z,r)};
}
function advanceRide(dt){
 const r=ride,b=r.tree,old=r.clock;
 r.s+=dt;
 const progress=clamp((r.s-2.5)/19,0,1),out=clamp((r.s-23)/4.5,0,1);
 r.clock=r.s>=27.5?finish+(r.s-27.5)/4:r.s<21.5?progress*arrival:r.s<23?mix(arrival,departure,(r.s-21.5)/1.5):departure+out*(finish-departure);
 const ax=r.s>=23,seq=ax?b.axon:b.seq;
 const d=r.length=ax?out*b.reach[2]:b.tip*(1-progress);
 // A moving centroid smooths the path. Tighten the camera for short axon fragments.
 const v={x:0,y:0,z:0};
 for(let k=-4;k<=4;k++){
  const p=sample(seq,d+k*(ax?min(2,b.reach[2]/28):7));
  for(const a in v)v[a]+=p[a]/9;
 }
 const yaw=r.heading+.58*sin(progress*PI*2);
 const zoom=sCurve(20,23,r.s),distance=mix(6.3+2*cos(progress*2*PI),clamp(b.reach[2]*.06,2.85,6),zoom);
 const goal={x:v.x-sin(yaw)*distance,y:v.y+distance*.23,z:r.z+v.z-cos(yaw)*distance,yaw,pitch:-.25};
 moveCamera(r.from,goal,smooth(r.s/2.5));
 const step=round(d);
 if(r.s>=2.5&&r.s<21.5&&step!==r.step){
  r.step=step;showHint(step+' µm to the soma · Dendrite',0);
 }
 if(r.s>=21.5&&r.s-dt<21.5)showHint('Soma · Inputs combine',0);
 if(ax&&r.s<27.5&&step!==r.step){
  r.step=step;showHint('Axon · '+step+' µm from the soma',0);
 }
 if(r.s>=27.5&&r.s-dt<27.5)showHint('The axon tracing stops here',3.4);
 if(r.s>=2.5&&r.s<27.5)notePass(b,r.s-dt<2.5?-1:old,r.clock,.84);
 while(!ax&&r.fork>0&&b.seq[r.fork].path>=d){
  const fork=b.seq[r.fork--];
  if(fork.nchild>1&&r.s>=r.nextChime){
   chime([19,21,24,28][(r.fork+b.i)%4],.35,0,1.8);r.nextChime=r.s+.19;
  }
 }
 const note=floor(progress*12);
 if(r.s>2.5&&note!==r.note){r.note=note;chime([24,26,24,21,19,16,19,16,14,12,7,4,0][note],.45)}
 if(r.s>29){
  const lookBack={x:b.x-sin(r.heading)*33,z:r.z-cos(r.heading)*33,y:b.y+15,yaw:r.heading,pitch:.17};
  moveCamera(goal,lookBack,smooth((r.s-29)/5));
 }
 if(r.s>34){b.manual=t-finish;b.beat=finish;glide();showHint('Back to the forest floor',2.4)}
}
function advance(dt){
 if(mode==='pause')return;
 t+=dt;
 if(mode==='ride'){advanceRide(dt);return}
 if(recent&&mode==='free'){
  const age=t-recent.manual;
  if(age>=arrival&&age-dt<arrival)showHint('Soma · The cell combines its inputs',.6);
  if(age>=departure&&age-dt<departure)showHint('If threshold is reached, a spike travels out along the gold axon.',3);
 }
 if(mode==='tour'){
  fly+=dt;
  const f=fly,base=glideFrom?.z||0;
  let goal={x:1.03*sin(f*.18),y:4+.46*sin(f*.31)+16*sCurve(.5,1,sin(f*.082-1)),z:base+f*1.14,
   yaw:.15*sin(f*.255),pitch:.2+.085*sin(f*.29)+.46*sCurve(.3,1,sin(f*.145-.68))};
  if(glideFrom)moveCamera(glideFrom,goal,smooth(f/6));
  else Object.assign(cam,goal);
  return;
 }
 const axis=(a,b)=>(keys.has(a)?1:0)-(keys.has(b)?1:0);
 cam.yaw+=axis('ArrowRight','ArrowLeft')*1.24*dt;
 cam.pitch=clamp(cam.pitch+axis('ArrowUp','ArrowDown')*dt,-1.4,1.4);
 let v=dt*(keys.has('ShiftLeft')?8:4),m=walk?1:axis('KeyW','KeyS'),s=axis('KeyD','KeyA');
 cam.x=clamp(cam.x+v*(sin(cam.yaw)*m*cos(cam.pitch)+cos(cam.yaw)*s),-37,37);
 cam.z+=v*(cos(cam.yaw)*m*cos(cam.pitch)-sin(cam.yaw)*s);
 cam.y=clamp(cam.y+v*(axis('KeyE','KeyQ')+m*sin(cam.pitch)),.5,60);
}
function frame(now){
 raf=requestAnimationFrame(frame);
 if(document.hidden||$('info').open||$('lens').open){lastFrame=now;return}
 if(mode==='pause'&&!needFrame){lastFrame=now;return}
 if(now-lastFrame<21&&!needFrame)return;
 const elapsed=now-lastFrame;
 // A smaller backing buffer and sparser haze protect interactivity on older phones.
 if(!lightweight){
   slow=clamp(slow+(elapsed>54?1:-.6),0,12);
   if(slow>=12){lightweight=true;resize()}
 }
 let dt=min(.12,elapsed*.001);lastFrame=now;
 advance(dt);draw();needFrame=false;
}
function down(e){
 if(e.button!==0||look)return;
 cv.setPointerCapture(e.pointerId);look={x:e.clientX,y:e.clientY,a:cam.yaw,b:cam.pitch,id:e.pointerId};dragged=false;
}
function drag(e){
 if(!look||e.pointerId!==look.id)return;
 let x=e.clientX-look.x,y=e.clientY-look.y;
 if(!dragged&&hypot(x,y)<5)return;
 manual();dragged=true;
 cam.yaw=look.a-x*dpr/f;cam.pitch=clamp(look.b+y*dpr/f,-1.4,1.4);
}
cv.onpointerdown=down;cv.onpointermove=drag;
cv.onpointerup=e=>{
 if(!look||e.pointerId!==look.id)return;
 if(!dragged)pulseTree(e.clientX,e.clientY);look=null;
};
cv.onlostpointercapture=e=>{if(look?.id===e.pointerId)look=null};
$('walk').onpointerdown=e=>{
 if(e.button!==0)return;
 $('walk').setPointerCapture(e.pointerId);manual();walk=true;
};
$('walk').onlostpointercapture=$('walk').onpointerup=$('walk').onpointercancel=()=>{walk=false};
$('walk').onclick=e=>{if(!e.detail){manual();walk=true;setTimeout(()=>walk=false,580)}};
window.addEventListener('keydown',e=>{
 if($('info').open||$('lens').open||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.code==='Space'&&!e.repeat&&!e.target.closest('button,a')){e.preventDefault();pause();return}
 if(e.code==='Escape'){if(document.body.classList.contains('wide'))wide(false);else glide();return}
 if(!/^(Key[ADWSEQ]|Arrow(Up|Down|Left|Right)|ShiftLeft)$/.test(e.code))return;
 e.preventDefault();manual();keys.add(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{walk=false;look=null;keys.clear()});
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{
 if(!audio)return;
 if(document.hidden)audio.suspend();else if(music)audio.resume();
});
$('notes').onclick=()=>{$('info').showModal();keys.clear();walk=false};
$('done').onclick=()=>$('info').close();
$('info').addEventListener('click',e=>{
 let r=$('info').getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('info').close();
});
resize();updateControls();draw();raf=requestAnimationFrame(frame);
