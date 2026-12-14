// A spatial teaching sculpture. Coordinates are hand-modelled and unitless.
// One branch per circuit. The right side of the body is positive x, the nose
// points towards positive z. Closely spaced relays are separated for legibility.
(function(){
'use strict';
const {sin,cos,abs,sqrt,hypot,exp,min,max,PI,pow,floor}=Math,T=2*PI;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)), gauss=x=>exp(-x*x);
const mix=(a,b,t)=>a+(b-a)*t, add=(a,b)=>a.map((x,i)=>x+b[i]);
let rng=1829601;
function r(){return (rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296}
function at(poly,x){
 const last=poly.length-1; x=clamp(x,0,last);
 const i=min(last-1,floor(x)),a=poly[max(0,i-1)],b=poly[i],c=poly[i+1],d=poly[min(last,i+2)],t=x-i;
 return b.map((y,k)=>y+.5*t*(c[k]-a[k]+t*(2*a[k]-5*y+4*c[k]-d[k]+t*(3*(y-c[k])+d[k]-a[k]))));
}
function sample(f,n=60){return Array.from({length:n+1},(_,i)=>f(i/n))}
function curve(ps,n=12){return sample(x=>at(ps,x*(ps.length-1)),n*(ps.length-1))}
function ellipse(center,a,b,u){return center.map((c,i)=>c+a[i]*cos(T*u)+b[i]*sin(T*u))}
const shapes=[];
function ribbon(pp,alpha=.22,width=.56,hue=0){shapes.push({pp,alpha,width,hue})}
function thread(pp,...args){ribbon(curve(pp),...args)}
function ring(c,a,b,...args){ribbon(sample(u=>ellipse(c,a,b,u)),...args)}
const dots=[[],[],[],[]];
function dot(x,y,z,nx,nz,s,b,key=0){dots[key].push(x,y,z,nx,nz,s,b)}
function speckle(f,nu,nv,size,level,palette=0,edge=1){
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
  const u=(i+r())/nu,v=(j+r())/nv,p=f(u,v),a=f(u+.0008,v),b=f(u,v+.0008);
  const [x,y,z]=p,U=a[0]-x,V=a[1]-y,W=a[2]-z,J=b[0]-x,K=b[1]-y,L=b[2]-z;
  const l=V*L-W*K,m=W*J-U*L,n=U*K-V*J,g=hypot(l,m,n)||1;
  dot(x,y,z,l/g*edge,n/g*edge,size*(.33+r()**2),level*(.25+r()*.75),palette)
 }
}
// Cross sections of brow, orbit, nasal bridge, philtrum, lips and mandible.
const skull=[
 [0,2,-8,-13,0,12],[4,30,25,-48,0,12],[12,49,51,-68,0,12],[27,63,72,-87,0,12],
 [48,72,83,-98,0,12],[72,75,88,-102,0,12],[90,74,92,-101,3,12],
 [96,73,91,-100,4,12],[103,72,88,-99,7,12],[112,71,87,-95,12,12],
 [123,71,87,-90,18,13],[136,69,87,-84,23,13],[141,68,88,-81,26,14],
 [146,67,87,-77,21,16],[150,66,87,-74,12,14],[154,65,88,-69,4,13],
 [159,63,88,-62,1,13],[166,61,90,-52,1,13],[170,60,91,-43,2,12],
 [173,59,90,-39,0,13],[177,58,93,-35,1,12],[181,57,92,-29,0,13],
 [188,54,87,-18,0,13],[195,50,89,-5,0,13],[202,44,91,8,0,13],
 [210,35,89,26,0,13],[216,24,82,43,0,13],[219,6,70,56,0,13]
];
function head(u,v){
 const a=T*u,[y,w,f,b,n,h]=at(skull,v*(skull.length-1));
 const co=cos(a),s=sin(a),x=w*s;
 let z=(f+b)/2+(f-b)*co/2;
 if(co>0){
   const a=abs(x),orb=gauss((a-32)/17),p=gauss((a-43)/17)*gauss((y-127)/19);
   z+=n*gauss(x/h)+7.8*gauss((a-13)/6)*gauss((y-145)/6)-9.1*orb*gauss((y-106)/11)+6*p;
   z+=gauss((y-151)/60)*12*co*s*s-5.7*gauss((a-31)/9)*gauss((y-173)/11);
   z-=1.8*gauss(x/6)*gauss((y-161)/7)
 }
 return [x,y,z]
}
const neckSections=[[133,46,15,-71],[150,50,30,-74],[174,48,39,-72],[199,45,52,-69],[216,44,53,-66],[239,46,49,-62],[257,53,52,-63],[273,76,61,-68],[287,126,68,-71],[299,166,76,-72],[324,176,91,-77],[353,172,98,-80],[398,152,100,-80],[457,140,93,-76],[550,134,99,-82]];
function neck(u,v){
 const a=u*T,[y,w,f,b]=at(neckSections,v*(neckSections.length-1));
 return [w*sin(a),y,(f+b)/2+(f-b)*cos(a)/2+3*gauss((abs(sin(a))-.54)/.17)*gauss((y-229)/29)*max(0,cos(a))]
}
function body(){
 speckle(head,212,155,.89,.39);
 speckle(neck,170,120,1.25,.26);
 // Fine ruled cross-contours reveal curvature as the visitor turns the head.
 for(let j=1;j<103;j++)ribbon(sample(u=>head(u,j/103),112),.046,.35);
 for(let j=0;j<96;j++)ribbon(sample(v=>head(j/96,v),84),j%8===0?.067:.032,.37);
 for(let i=0;i<50;i++)ribbon(sample(v=>neck(i/50,v),44),.049,.45)
 // Nose, mouth and upper eyelids.
 ribbon(sample(v=>head(0,.22+v*.77)),.32,.72);
 for(const k of [-1,1]){
  const e=(p,...args)=>thread(p.map(([x,y,z])=>[x*k,y,z]),...args);
  e([[5,149,101],[10,147,101],[15,147,97],[16,149,96],[11,150,97]],.39,.82);
  e([[14,137,94],[18,142,97],[18,147,94],[15,151,92]],.22,.57);
  e([[0,173,91],[7,172.5,91],[16,173,88],[24,173,84],[28,172,82]],.56,.82);
  e([[0,168,92],[6,167,93],[15,169,89],[27,172,83]],.18,.64);
  e([[0,181,92],[8,181,91],[17,179,89],[27,173,82]],.2,.68);
  e([[11,108,87],[19,103,87],[28,101,86],[37,101,81],[45,104,73],[49,107,68]],.65,.91);
  e([[11,108,87],[19,110,86],[28,112,85],[38,112,80],[49,107,68]],.42,.59);
  e([[11,96,93],[20,92,89],[32,90,84],[42,90,76],[54,94,62]],.42,1.2);
  const eye=[k*31,106,73];
  for(let j=0;j<10;j++){
   let a=PI*j/10;
   ring(eye,[12.3*cos(a),12.3*sin(a),0],[0,0,12.3],.19,.5,1)
  }
  for(let j=0;j<12;j++){
   let a=(j+1)*.247;
   ring(eye,[12.3*cos(a),0,12.3*sin(a)],[0,12.3,0],.12,.48,1)
  }
  for(let i=0;i<4;i++)ring([k*31,106,84],[6-i*.9,0,0],[0,6-i*.9,0],.42,.54,1)
  // Pinna, antihelix and concha.
  const base=[[70,116,8],[73,105,9],[78,97,3],[80,96,-9],[81,104,-17],[80,119,-18],[77,137,-12],[74,148,-9],[71,151,-3],[69,146,3],[69,134,4],[70,122,6]];
  for(let j=0;j<8;j++)e(base.map(([x,y,z])=>[x+j*.11,mix(y,121,.035*j),mix(z,-5,.031*j)]),j?.12:.62,j?.53:1);
  e([[73,111,1],[76,108,-3],[78,114,-9],[77,126,-9],[74,134,-5],[72,135,2]],.6,.85);
  e([[79,105,-10],[79,110,-10],[78,115,-8]],.38,.7);
  e([[70,118,5],[75,119,2],[76,121,-2],[74,127,0],[71,128,7]],.47,.98);
  e([[55,149,-5],[42,200,18],[28,248,42],[17,289,62]],.19,1);
  e([[0,303,76],[65,297,72],[126,284,41],[166,291,23]],.28,1.2);
  e([[0,312,75],[62,303,70],[122,292,40],[169,295,22]],.18,1.1);
 }
 // Cord, dorsal roots and a rhythm of vertebral arches.
 for(let j=0;j<16;j++){
  const x=7*cos(T*j/16),z=7*sin(T*j/16)
  thread([[x,146,-32+z],[x,181,-35+z],[x,225,-25+z],[x,270,-29+z],[x,343,-49+z],[x,432,-61+z]],.29,.56,1)
 }
 for(let i=0;i<17;i++){
  const y=177+i*16,z=-29-6*cos((y-173)/33)-max(0,y-256)*.18;
  ring([0,y,z+10],[19,0,0],[0,0,18],.3,.85);
  for(const k of [-1,1])thread([[k*5,y,z],[k*14,y+2,z-1],[k*27,y+4,z-4]],.29,.94,1)
 }
}
function brainPoint(a,b,k){
 const u=cos(a)*cos(b),v=sin(b),w=sin(a)*cos(b);
 let x=(1.8+66*pow(max(0,u),.83))*(1-.068*w), y=68+56*v,z=-8+85*w;
 y+=max(0,v)*(-34*clamp((z-22)/28)+14*gauss((z-12)/19)+3*gauss((z+65)/16));
 y+=6*gauss(x/21)*w-2*gauss((x-46)/19)*w;
 // Sculpt a central sulcus and a curving Sylvian fissure on each hemisphere
 // with smaller interdigitating grooves between them.
 const cs=z+10-.35*(y-43)+3.8*sin(y*.18)+1.7*cos(y*.26);
 const ss=y-78-.26*z+3*sin(z*.128)+4.4*gauss((z-25)/9);
 const primary=max(gauss(cs/2.6)*clamp((77-y)/9),gauss(ss/2.5)*clamp((49-abs(z+4))/12)*clamp((x-33)/12));
 const xx=x+.95*sin(.25*z+.16*y), yy=y+1.7*sin(.186*z-.12*y),zz=z+3.1*sin(.12*x-.14*y);
 const t=sin(.22*zz+.14*xx+1.4*cos(.12*yy+.07*xx)+k*.5)+
    .91*sin(.23*yy-.17*xx+.8*cos(.21*zz+.15*xx))+
    .79*cos(.16*xx+.19*yy-.09*zz+.91*sin(.13*zz+.07*yy)+k*.33);
 const fissure=max(primary,gauss(t/.58)*.93);
 const depth=1-.118*fissure;
 return [x*k*depth,68+(y-68)*depth,-8+(z+8)*depth,1-fissure]
}
const sulci=[];
function grooves(k){
 // A few identifying hemisphere landmarks, drawn on the lateral wall.
 // These curves indicate orientation only. Individual sulci vary.
 for(const strip of [
 [[15,-21],[26,-20],[35,-11],[43,-14],[51,-5],[63,1],[70,0]],
 [[63,-48],[65,-32],[71,-21],[76,-11],[77,6],[82,14],[82,24],[89,35],[88,47]],
 [[30,-40],[34,-31],[46,-32],[55,-20],[63,-21],[68,-16]],
 [[24,1],[29,8],[40,5],[43,9],[52,12],[61,19],[70,18]],
 [[61,19],[55,29],[59,43],[55,51],[63,60]],
 [[41,6],[37,29],[39,37],[37,50],[46,58]],
 [[42,-57],[48,-51],[44,-38],[54,-34]],
 [[84,-54],[82,-37],[91,-25],[89,-12],[94,-2],[96,13],[101,26]],
 [[93,-46],[101,-31],[103,-16],[109,-4],[110,11]]
 ]){
  const points=curve(strip,7).map(([y,z],i)=>{
   const Y=y+.75*sin(i*.8+k),Z=z+.7*cos(i*.9+k),w=(Z+8)/85,v=(Y-68)/56;
   const x=(1.8+66*pow(max(.01,1-w*w-v*v),.415))*(1-.068*w);
   return [k*x,Y,Z]
  });
  sulci.push([k,points])
 }
}
function brain(){
 for(const k of [-1,1]){
  grooves(k);
  for(let j=0;j<27700;j++){
   const a=(r()-.5)*PI,b=Math.asin(r()*2-1),p=brainPoint(a,b,k),f=p[3],d=.015;
   const u=brainPoint(a+d,b,k)[3],v=brainPoint(a,b+d,k)[3];
   const edge=clamp((u-f)*1.4+(v-f)*1.2,-.5,.7);
   dot(p[0],p[1],p[2],cos(a)*cos(b)*k,sin(a)*cos(b),.44+r()*.85,(.08+f*.44+edge*.4)*(.4+r()*.56),2)
  }
  // Discrete strips simulate the finely parallel cerebellar folia.
  for(let j=1;j<37;j++){
   const b=PI*(j/38-.5);
   ribbon(sample(u=>[(20+27*sin(T*u)*cos(b))*k,129+24*sin(b)+2*sin(T*u*3)*cos(b)+4*cos(T*u)*cos(b),-54+30*cos(T*u)*cos(b)]),.29,.69,2)
  }
  for(let j=0;j<14;j++){
   const a=T*j/14;
   const x=cos(a)*k,z=sin(a);
   thread([[x*8,87,-8+z*9],[x*13,105,-10+z*13],[x*15,126,-18+z*14],[x*9,146,-29+z*10],[x*6,174,-34+z*7]],.13,.66,1);
  }
 }
}
function limb(poly,points,brightness){
 // Varying cross section swept along the axes of the raised arm.
 const f=(u,v)=>{
  const [x,y,z,w,h,a,tilt]=at(poly,v*(poly.length-1));
  const xx=w*cos(u*T),zz=h*sin(u*T);
  return [x+xx*cos(a)-zz*sin(a),y+zz*cos(tilt),z+(xx*sin(a)+zz*cos(a))*sin(tilt)]
 };
 speckle(f,points,points,1.5,brightness,3);
 for(let j=0;j<20;j++)ribbon(sample(v=>f(j/20,v),42),.12,.52,3);
 for(let j=0;j<13;j++)ribbon(sample(u=>f(u,j/13),36),.11,.53,3);
}
function arm(){
 limb([[-145,281,9,11,14,0,1.5],[-159,300,6,30,30,0,1.55],[-170,341,12,39,40,0,1.5],[-171,404,14,35,39,0,1.49],[-171,530,42,25,30,0,1.45]],70,.19);
 limb([[143,278,2,12,16,0,1.5],[153,293,13,37,36,0,1.3],
  [163,335,27,43,46,0,1.2],[170,392,55,41,46,0,1.16],
  [174,462,92,32,30,0,1.15],[170,489,110,31,29,0,.62],
  [169,492,134,31,29,0,-.25],[168,460,156,36,38,0,-.96],
  [165,410,190,35,33,0,-1],[162,360,218,30,26,0,-1.1],
  [161,305,245,25,20,0,-1.13],[160,269,261,25,15,0,-1.13]],136,.33);
 // Palm facing the viewer, thumb on the radial side.
 limb([[160,282,255,24,16,.1,1.2],[160,254,266,28,16,.1,1.35],
  [158,224,273,38,20,.1,1.46],[156,194,274,39,16,.1,1.6],
  [157,181,273,32,10,.1,1.62]],67,.41)
 for(const [x,y,a,l] of [[130,191,-7,68],[149,184,-3,78],[168,187,5,71],[187,197,16,56]]){
  const d=sample(v=>[x+v*a,y-v*l,275+4*sin(v*PI)-v*v*9,9.5-2.6*v,9.5-2.6*v,0,1.55],4)
  d.push([x+a,y-l-5,265,4,4,0,1.55],[x+a,y-l-6,265,1,1,0,1.55]);
  limb(d,35,.43);
 }
 limb([[136,241,275,17,17,0,1.45],[115,223,280,14,15,0,1.55],[101,202,284,12,11,0,1.5],
  [88,175,282,9,9,0,1.51],[86,170,281,4,4,0,1.47]],37,.4)
 // The broad gestures of muscle bellies and tendons.
 for(let i=0;i<10;i++){
  thread([[152+i*1.8,311,25],[148+i*3,371,75+sin(i*.3)*8],[154+i*3,427,95],[164+i,461,119]],.23,1,3);
  thread([[161+i,474,137],[145+i*4,419,218],[150+i*2,316,250],[144+i*3,263,265]],.15,.85,3);
 }
}
function organs(){
 for(const k of [-1,1]){
  const mirror=a=>a.map(([x,y,z])=>[x*k,y,z]);
  // Three canal loops and a two-and-a-half-turn cochlear spiral.
  const base=[44*k,120,-2];
  ring(base,[k*7,0,0],[0,0,8],.68,.9,1);
  ring(add(base,[0,-6,3]),[k*5,0,4],[0,7,0],.64,.8,1);
  ring(add(base,[0,-4,-5]),[4*k,0,-5],[0,7,0],.68,.8,1);
  for(let j=0;j<4;j++)ribbon(sample(u=>[k*(43-j*.42+3*u),125+(7-6*u)*cos(T*2.5*u),9+(7-6*u)*sin(T*2.5*u)]),.44,.69,1)
  // Optic nerve, the bulb and tract.
  thread(mirror([[27,107,63],[17,105,44],[3,105,18],[12,99,-2],[21,93,-19]]),.32,.92,1)
  thread(mirror([[10,93,60],[12,93,41],[16,97,30],[23,101,14]]),.32,.92,1)
 }
}
// A scent plume entering the right naris, and the upper surface of the tongue,
// disambiguate the deep receptors from neighboring orbital structures.
const breath=Array.from({length:5},(_,i)=>curve([[10,150,99],[9,144,95-i*1.2],[11,132,85-i*2.5],[9,126,79-i*2.1],[11,116,72]]));
const tongue=Array.from({length:5},(_,i)=>curve([[-14+7*i,176,74-abs(i-2)*4],[-16+8*i,169,67],[-16+8*i,166,51],[-12+6*i,173,27]]));
const paths={},stages={};
function route(id,arr){
 const indices=[],all=[];
 for(const a of arr)if(typeof a[0]==='number'){indices.push(all.length);all.push(a)}else all.push(...a);
 // Equal distance samples on the curved path for each stage.
 const pts=curve(all,16),path=[],st=[];
 for(let i=0;i<indices.length-1;i++){
   const ps=pts.slice(16*indices[i],16*indices[i+1]+1),d=[0];
   let len=0;
   for(let j=1;j<ps.length;j++){let a=ps[j-1],b=ps[j];d.push(len+=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]))}
   st.push(path.length);
   const n=max(8,Math.ceil(len/1.2));let j=1;
   for(let k=0;k<n;k++){
    const v=len*k/n;
    while(d[j]<v&&j<ps.length-1)j++;
    path.push(ps[j].map((p,l)=>mix(ps[j-1][l],p,(v-d[j-1])/(d[j]-d[j-1]||1))))
   }
 }
 st.push(path.length);path.push(pts.at(-1));
 paths[id]=path;stages[id]=st;
}
route('sight',[[42,108,66],[38,104,65],[33,101,63],[30,104,63],[27,107,63],[[17,106,43],[3,105,18],[12,98,-2]],[21,93,-19],[[31,79,-38],[28,78,-67]],[7,79,-88]]);
route('hearing',[[46,127,13],[39,126,7],[13,138,-26],[[6,132,-11],[-9,127,-12]],[-8,108,-32],[-17,94,-22],[[-34,89,-12]],[-55,82,-4]]);
route('smell',[[11,116,72],[11,100,68],[10,94,60],[10,93,50],[[15,95,32]],[24,103,15]]);
route('taste',[[10,173,74],[[23,167,50],[39,158,29],[45,137,8]],[38,123,6],[[23,129,-11]],[6,144,-32],[[7,126,-20]],[13,90,-5],[35,86,22]]);
route('balance',[[50,119,-4],[34,123,-11],[10,132,-28],[-5,128,-24],[[-8,135,1],[-22,120,36],[-36,111,56]],[-43,106,72]]);
const finger=[[123,119,268],[[126,150,274],[131,194,272],[155,262,262],[165,385,209],[174,452,162],[170,475,122],[160,425,73],[147,331,30],[130,303,22],[79,278,2]],[23,265,-24]];
const spindle=[[162,387,80],[[150,345,53],[131,305,24],[65,264,0]],[22,247,-23]];
const dorsal=[[[6,253,-35],[5,211,-34],[5,177,-38]],[5,146,-38],[[1,144,-29],[-6,133,-22],[-9,111,-17]],[-17,89,-13],[[-31,69,-18]]];
route('touch',[...finger,...dorsal,[-55,43,-19]]);
route('position',[...spindle,[[6,229,-34],[5,180,-38]],...dorsal.slice(1),[-49,38,-20]]);
route('cold',[...finger,[5,263,-35],[[1,263,-26],[-6,257,-22],[-8,219,-22],[-7,172,-31],[-11,136,-23]],[-18,87,-13],[[-29,83,-13]],[-38,80,-17]]);
const colors=['#92d8ff','#83fdf7','#78bfff','#a4dbff'];
const baseView={sight:1.11,hearing:.45,touch:.50,smell:1.48,taste:.9,balance:.14,position:.6,cold:.55};
const cache={};
let W,H,scale,c,s,oy,ox,tilt;
function project(p){return [ox+(-p[0]*c-p[2]*s)*scale,oy+(p[1]+(p[0]*s-p[2]*c)*tilt)*scale]}
function line(g,poly,col,width,alpha){
 g.strokeStyle=col;g.lineWidth=width;g.globalAlpha=alpha;g.beginPath();
 for(let j=0;j<poly.length;j++){
  const p=poly[j];if(j)g.lineTo(...p);else g.moveTo(...p)
 }
 g.stroke()
}
function trace(g,withArm,quick){
 g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
 const cw=g.canvas.width,ch=g.canvas.height,dpr=cw/W;
 const img=g.createImageData(cw,ch),arr=img.data;
 const palette=[[131,209,255],[114,248,242],[103,167,255],[154,204,255]];
 // Directly accumulate the far and near point clouds in linear light, then
 // screen the stipple layers to leave room for the brighter nerve trace.
 for(let j=0;j<4;j++){
  if(!withArm&&j===3)continue;
  const a=dots[j],b=palette[j],stride=quick?4:1;
  for(let i=0;i<a.length;i+=7*stride){
   const x=a[i],y=a[i+1],z=a[i+2],dep=x*s-z*c;
   const xx=(ox-(x*c+z*s)*scale)*dpr,yy=(oy+(y+dep*tilt)*scale)*dpr;
   if(yy>ch-1||yy<1||xx<1||xx>cw-1)continue;
   const nz=a[i+3]*s-a[i+4]*c;
   const d=j===2?clamp(.45+dep*.009,.085,1):clamp(.7+dep*.003,.18,1);
   const rim=max(0,1-abs(nz)*3.5);
   const f=j===2?1.32+.88*rim:.46+2.65*rim*rim;
   const br=clamp(a[i+6]*f*d,0,.9);
   const size=a[i+5]*max(.76,scale)*dpr*sqrt(stride),l=xx-size/2,h=yy-size/2;
   const x0=max(0,floor(l)),x1=min(cw-1,floor(l+size)),y0=max(0,floor(h)),y1=min(ch-1,floor(h+size));
   for(let py=y0;py<=y1;py++){
    const aY=br*min(1,h+size-py,py+1-h,size);
    for(let px=x0;px<=x1;px++){
     const aX=aY*min(1,l+size-px,px+1-l,size),off=(py*cw+px)*4;
     const alpha=arr[off+3]+(250-arr[off+3])*aX;
     if(alpha>.5){
      const v=(alpha-arr[off+3])/alpha;
      for(let k=0;k<3;k++)arr[off+k]=mix(arr[off+k],b[k]*(.76+.44*alpha/255),v)
      arr[off+3]=alpha
     }
    }
   }
  }
 }
 g.putImageData(img,0,0);
 const light=g.createLinearGradient(0,0,W*.9,H*.45);
 light.addColorStop(0,'#4effed');light.addColorStop(.65,'#3389f5');light.addColorStop(1,'#996eff');
 g.globalCompositeOperation='source-atop';
 g.fillStyle=light;g.globalAlpha=.31;g.fillRect(0,0,W,H);
 g.globalCompositeOperation='lighter';
 for(let i=0;i<shapes.length;i++){
  const {pp,alpha,width,hue}=shapes[i];if(hue===3&&!withArm)continue;
  if(quick&&alpha<.12&&i%3)continue;
  g.beginPath();g.strokeStyle=colors[hue];g.lineWidth=max(.42,width*scale*.71);
  g.globalAlpha=alpha*(hue===2?.58:hue===1?.62:1);
  const n=quick?4:1;
  for(let j=0;j<pp.length;j+=n){const p=pp[j],x=ox-(p[0]*c+p[2]*s)*scale,y=oy+(p[1]+(p[0]*s-p[2]*c)*tilt)*scale;
   if(j)g.lineTo(x,y);else g.moveTo(x,y)}
  g.stroke();
 }
 g.globalCompositeOperation='source-over';
 for(const [side,pts] of sulci){
  const weight=clamp((side*s-.23)/.7);
  if(weight<=0)continue;
  const xy=pts.map(project);
  line(g,xy,'#001337',scale*3,.36*weight);
  line(g,xy,'#021833',scale*1.5,.52*weight);
  line(g,xy.map(([x,y])=>[x,y-1.6*scale]),'#92daff',scale*.55,.46*weight);
 }
 // Fade the cut edge of the bust.
 g.globalCompositeOperation='destination-in';
 const a=g.createLinearGradient(0,0,0,H);
 a.addColorStop(0,'#fff');a.addColorStop(withArm?.86:.74,'#fff');a.addColorStop(1,'#ffffff00');
 g.globalAlpha=1;g.fillStyle=a;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'
}
// Reuse geometry on the next sense. Let the quiet period after first paint
// absorb the cost of sampling the three surfaces when idle work is available.
const parts=[body,brain,arm,organs];
function buildPart(){
 parts.shift()();
 if(!parts.length)dots.forEach((d,i)=>dots[i]=Float32Array.from(d))
}
function precompute(){
 if(!parts.length)return;
 buildPart();
 if(parts.length)window.requestIdleCallback(precompute)
}
if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(precompute);
function drawAnatomy(ctx,w,h,withArm,a){
 const dpr=clamp(ctx.canvas.width/w,1,1.8);
 const key=[w,h,dpr,withArm,a].join('-');
 if(!cache.canvas){
  while(parts.length)buildPart()
  cache.canvas=typeof document==='undefined'?new ctx.canvas.constructor(2,2):document.createElement('canvas');
 }
 const motion=cache.w===w&&cache.h===h&&cache.arm===withArm&&abs(cache.a-a)>.003;
 if(cache.key!==key||cache.quick&&!motion){
   const cv=cache.canvas;
   const ratio=motion?min(1,dpr):dpr;
   cv.width=Math.ceil(ratio*w);cv.height=Math.ceil(ratio*h);
   const g=cv.getContext('2d');g.scale(ratio,ratio);trace(g,withArm,motion);
   Object.assign(cache,{w,h,arm:withArm,a,key,quick:motion})
 }
 ctx.drawImage(cache.canvas,0,0,w,h)
}
function halo(g,x,y,w,c){
 let a=g.createRadialGradient(x,y,0,x,y,w);
 a.addColorStop(0,c+'bb');a.addColorStop(.19,c+'52');a.addColorStop(.56,c+'13');a.addColorStop(1,c+'00');
 g.fillStyle=a;g.fillRect(x-w,y-w,2*w,2*w)
}
function disc(g,p,r,color,stroke=0){
 g.beginPath();g.arc(p[0],p[1],r,0,T);
 if(stroke){g.strokeStyle=color;g.lineWidth=stroke;g.stroke()}else{g.fillStyle=color;g.fill()}
}
window.drawRoute=function(ctx,w,h,id,steps,index,progress=1,t=0,yaw=0){
 if(!(w>0&&h>0)||!paths[id])return;
 W=w;H=h;const a=(yaw||0)+baseView[id];s=sin(a);c=cos(a);
 const withArm=id==='touch'||id==='cold'||id==='position';
 const qa=withArm?565:271;
 const right=withArm?max(180,160*c+270*s):0;
 const left=withArm?min(-180,160*c+270*s):0;
 scale=min(h/qa,w/(withArm?right-left+100:251));
 ox=w*.5+scale*(withArm?(right+left)/2:4*s);
 oy=h*.5-scale*(withArm?258:121);tilt=withArm?-.066:.082;
 const ps=paths[id].map(project),ks=stages[id],j=clamp(index|0,0,ks.length-1),n=ks[j];
 const start=ks[max(0,j-1)],p=clamp(progress||0),head=floor(mix(start,n,p)),k=clamp(w/460,.75,1.36);
 ctx.save();
 drawAnatomy(ctx,w,h,withArm,a);
 ctx.lineCap='round';ctx.lineJoin='round';
 if(id==='smell'||id==='taste'){
  const plume=id==='smell'?breath:tongue;
  for(const pp of plume)line(ctx,pp.map(project),'#afeeff',.8*k,.26);
  if(id==='smell'){
    for(let i=0;i<5;i++){
     const q=project(breath[i][floor(((t*.38+i*.2)%1)*(breath[i].length-1))]);
     ctx.globalAlpha=.82;disc(ctx,q,1.27*k,'#ceffef');
    }
  }
 }
 ctx.globalCompositeOperation='source-over';
 line(ctx,ps,'#001326',5*k,.5);
 ctx.globalCompositeOperation='lighter';
 line(ctx,ps,'#3fd9ff',9*k,.07);
 line(ctx,ps,'#50cae7',3.6*k,.12);
 line(ctx,ps,'#b5ffff',1.32*k,.67);
 for(const [th,al]of [[10,.09],[4,.2],[2,.76],[1,.82]])line(ctx,ps.slice(0,head+1),'#6bf5ff',th*k,al);
 if(start!==n){
   const trace=ps.slice(start,n+1);
   ctx.globalCompositeOperation='source-over';line(ctx,trace,'#ffaa4a',4*k,.59);line(ctx,trace,'#ffe9a9',1.5*k,.9);
   for(let h=0;h<4;h++){
    const q=trace[floor(((t*.57+h*.25)%1)*(trace.length-1))];
    ctx.globalAlpha=.82;halo(ctx,...q,7*k,'#ffac59');disc(ctx,q,1.39*k,'#fff7dc');
   }
 }
 // Paint the selected relay last even if a rotated projection aligns two relays.
 for(let m=0;m<ks.length;m++){
   const i=(j+1+m)%ks.length,q=ps[ks[i]],on=i===j;
   ctx.globalCompositeOperation='lighter';ctx.globalAlpha=on?.92:i>j?.44:.73;
   halo(ctx,...q,k*(on?28:11),on?'#ffaa4d':'#4ec8ff');
   ctx.globalCompositeOperation='source-over';
   if(on){
    ctx.globalAlpha=.96;disc(ctx,q,7.05*k,'#663613');
    const pulse=(t*.75)%1;
    ctx.globalAlpha=.72*(1-pulse);disc(ctx,q,k*(8+10*pulse),'#ffdd93',1.1);
    ctx.globalAlpha=1;disc(ctx,q,7.55*k,'#ffdf90',1.15);disc(ctx,q,5*k,'#ffb44f');disc(ctx,q,3.1*k,'#fff9d2');
   }else{
    ctx.globalAlpha=.97;
    disc(ctx,q,2.8*k,'#031b30');disc(ctx,q,2.8*k,i<j?'#a9ffff':'#b1daff',1.18*k);
    if(i<j)disc(ctx,q,1.3*k,'#dcffff')
   }
 }
 if(head>0&&head!==n){
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1;
  halo(ctx,...ps[head],14*k,'#ffe9b2');disc(ctx,ps[head],2.3*k,'#fff')
 }
 ctx.restore();
 return ks.map(i=>ps[i])
}
})();
