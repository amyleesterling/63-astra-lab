/* Luminous anatomical studies. Every filament, section, particle and pin is
   projected from the same 3D coordinates. Teaching geometry, not microscopy.
   Local +y points toward the bottom of the drawing. */
(function(){
'use strict'
const {cos,sin,sqrt,PI,abs,min,max,pow,exp,hypot}=Math,T=PI*2
const sea='#49ebde',ice='#91eaff',lapis='#3c8bff',iris='#b4a2ff',hot='#ffe19a',rose='#ff9bc9',pearl='#ebffff'
const sprites=new Map()
function light(c){
 if(sprites.has(c))return sprites.get(c)
 let a=document.createElement('canvas');a.width=a.height=96
 const g=a.getContext('2d'),r=g.createRadialGradient(48,48,0,48,48,48)
 ;['#ffffff',c+'ed',c+'76',c+'29',c+'0a',c+'00'].forEach((v,i)=>r.addColorStop([0,.065,.145,.3,.58,1][i],v))
 g.fillStyle=r;g.fillRect(0,0,96,96);sprites.set(c,a);return a
}
function vertex(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function curve(p,t){
 let v=(p.length-1)*min(1,max(0,t)),i=Math.min(p.length-2,Math.floor(v)),u=v-i
 let a=p[i?i-1:0],b=p[i],c=p[i+1],d=p[min(i+2,p.length-1)]
 return b.map((q,k)=>q+.5*u*((c[k]-a[k])+u*((2*a[k]-5*q+4*c[k]-d[k])+u*(3*(q-c[k])+d[k]-a[k]))))
}
window.drawSense=function(g,w,h,id,yaw,tilt,zoom,t,strength,wave,selected){
 const unit=Math.min(w/405,h/455)*zoom,xm=w*.5,ym=h*.5
 const cy=cos(yaw),sy=sin(yaw),ct=cos(tilt),st=sin(tilt),angle=(id==='position'?.65:id==='sight'?.40:id==='cold'?.09:.22)
 const cr=cos(angle),sr=sin(angle)
 function P([x,y,z]){
   let u=x*cy-z*sy,v=z*cy+x*sy,b=v*ct+y*st,l=y*ct-v*st,m=unit*1160/(1160-b)
   return [xm+m*(u*cr-l*sr),ym+m*(l*cr+u*sr),b,m]
 }
 let seed=2308,rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/(n-1)))
 g.save();g.lineJoin=g.lineCap='round'
 function glow(p,r,c=ice,a=.8){
   const [x,y,,s]=P(p);r*=s
   g.globalAlpha=min(1,a);g.drawImage(light(c),x-r,y-r,2*r,2*r)
 }
 function dot(p,r,c,a=1){
   const [x,y,,s]=P(p);g.globalAlpha=min(1,a);g.fillStyle=c
   g.beginPath();g.arc(x,y,max(.27,r*s),0,T);g.fill()
 }
 function line(ps,c,a=1,r=.8,closed=false){
   g.globalAlpha=min(1,a);g.strokeStyle=c;g.lineWidth=max(.38,r*unit);g.beginPath()
   for(let i=0;i<ps.length;i++){const [x,y]=P(ps[i]);if(i)g.lineTo(x,y);else g.moveTo(x,y)}
   if(closed)g.closePath();g.stroke()
 }
 function fiber(ps,c=ice,r=1,alpha=1){
   line(ps,c,.105*alpha,r*4.7);line(ps,c,.8*alpha,r*1.5);line(ps,pearl,.76*alpha,r*.47)
 }
 function smooth(ps,n=32){return many(n,(_,f)=>curve(ps,f))}
 function thread(ps,c,r,a){fiber(smooth(ps),c,r,a)}
 function sphere(p,r,c,a=1,hollow=false){
   const [x,y,,s]=P(p);r*=s
   let f=g.createRadialGradient(x-.23*r,y-.21*r,.02*r,x,y,r)
   f.addColorStop(0,hollow?c+'1c':'#f3fdff');f.addColorStop(.23,hollow?c+'10':c);f.addColorStop(.78,c+(hollow?'30':'60'));f.addColorStop(.95,c+'aa');f.addColorStop(1,pearl)
   g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=f;g.globalAlpha=a;g.fill()
 }
 // Section profiles give [radius, axial position, x offset, z offset].
 function shell(profile,col=ice,opacity=1,detail=1){
   const rings=many(Math.ceil(31*detail),(_,f)=>curve(profile,f))
   function point(q,a,rr=1){return [(q[2]||0)+q[0]*rr*cos(a),q[1],(q[3]||0)+q[0]*rr*sin(a)]}
   const edge=(a)=>rings.map(q=>point(q,a-yaw))
   const left=edge(PI),right=edge(0),poly=left.concat(right.slice().reverse())
   const width=max(...profile.map(x=>x[0])),mid=rings[rings.length>>1]
   let [x,y]=P([mid[2]||0,mid[1],mid[3]||0]),l=unit*width
   let fill=g.createLinearGradient(x-cr*l,y-sr*l,x+cr*l,y+sr*l)
   ;[[0,'dd'],[.07,'7e'],[.2,'30'],[.34,'55'],[.5,'18'],[.78,'31'],[.91,'66'],[1,'eb']].forEach(([a,v])=>fill.addColorStop(a,col+v))
   g.beginPath();for(let p of poly){let [xx,yy]=P(p);g.lineTo(xx,yy)}g.closePath()
   g.globalAlpha=.66*opacity;g.fillStyle=fill;g.fill()
   for(let side of [left,right])fiber(side,col,1,opacity)
   for(let i=0;i<20*detail;i++){
     let a=i/(20*detail)*T
     line(rings.map((q,j)=>point(q,a+.035*sin(j*.32+a*3))),col,opacity*(.11+.18*abs(cos(a+yaw))),.56)
   }
   rings.forEach((q,i)=>{if(i%3===0)line(many(41,(_,v)=>point(q,v*T)),col,.22*opacity,.58)})
   for(let i=0;i<Math.ceil(475*detail);i++){
     let a=rnd()*T,q=curve(profile,rnd()),z=rnd()
     dot(point(q,a,.98+.035*rnd()),.27+z**4*1.22,z>.93?pearl:col,(.28+.47*rnd())*opacity)
   }
 }
 function nucleus(p,r){
   glow(p,r*2.6,iris,.84);sphere(p,r,iris,.91,true)
   for(let i=0;i<190;i++){
     let a=rnd()*T,k=rnd()*2-1,b=sqrt(1-k*k),u=r*rnd()**.32
     dot([p[0]+u*b*cos(a),p[1]+u*k,p[2]+u*b*sin(a)],.45+rnd()**3,iris,.8)
   }
   sphere([p[0]-r*.21,p[1]+r*.24,p[2]+r*.38],r*.28,rose,.67)
 }
 function organelles(y0,y1,R,count){
   for(let i=0;i<count;i++){
     let a=i/count*T,ax=R*cos(a),az=R*sin(a),x=y0+rnd()*7,y=y1-rnd()*7,m=1.4+rnd()*1.35
     let tube=many(26,(_,s)=>[ax+m*cos(s*PI*2),x+(y-x)*s,az+m*sin(s*T)])
     line(tube,sea,.27,m*2.4);line(tube,ice,.55,.8)
     for(let k=1;k<25;k+=2)line([[tube[k][0]-m,tube[k][1],tube[k][2]],[tube[k][0]+m,tube[k][1]+.66,tube[k][2]]],sea,.63,.85)
   }
 }
 function terminal(center,bend,v,neuron=true){
   let [x,y,z]=center
   let ps=[[x,y+10,z],[x+1,y+21,z+2],[x+bend,y+39,z-10],[x+bend*1.4,y+54,z-12]]
   if(neuron){
     const path=smooth(ps)
     fiber(path,iris,4.1,.8);sphere(ps[0],7.8,iris,.98,true)
     glow(curve(ps,(t*.78)%1),17,hot,.16+.81*v)
   }
   glow(center,30,hot,.4+v*.58);sphere(center,3.4,hot,.97)
   for(let k=0;k<13;k++){
     const a=k/13*T,u=(t*.83+k*.227)%1
     dot([x+5.6*cos(a),y-2+6*sin(a),z+2*cos(a*4)],1.05,hot,.9)
     dot([x+5*cos(a),y+4+u*7,z+4*sin(a)],.85,hot,.1+v*(1-u))
   }
 }
 let anchors=[]
 const s=strength,beat=sin(t*3),pulse=.52+.48*sin(t*2.7)
 // A dim flash arrives from the inner retina, at the synaptic side.
 if(id==='sight'){
   glow([0,-111,0],150,lapis,.5+s*.42)
   shell([[1,-188],[21,-186],[24,-179],[23,-67],[20,-59],[6,-57]],lapis,.83)
   for(let k=0;k<41;k++){
     let y=-181+k*2.96,ph=k*.04,pts=many(48,(_,u)=>[20.95*cos(u*T+ph),y+.85*sin(u*T*2+ph),20.95*sin(u*T+ph)])
     line(pts,sea,.26+s*.55,1.75);line(pts.slice(0,23),ice,.65,.82)
     const cp=pts[(k*29)%47];dot(cp,1.22,hot,.8);if(k%9===0)glow(cp,11,ice,.4)
   }
   thread([[18,-148,0],[18,-61,0],[14,-53,0],[12,-34,0]],ice,4)
   shell([[5,-45],[21,-39],[28,-21],[26,13],[16,35],[12,56],[32,81],[31,104],[11,126],[5,150],[20,168],[11,180],[2,181]],lapis,.87,1.9)
   organelles(-37,21,18,13);nucleus([0,91,0],26)
   for(let i=0;i<9;i++){let a=T*i/9;thread([[17*cos(a),-7,17*sin(a)],[8*cos(a),42,8*sin(a)],[27*cos(a),84,27*sin(a)],[5*cos(a),137,5*sin(a)],[4*cos(a),163,4*sin(a)]],sea,.8,.54)}
   terminal([0,172,7],-26,1-s)
   for(let i=0;i<4;i++){
     let f=(t*.53+i/4)%1,z=(i-1.5)*5,p=[-22+f*30,172-f*329,z]
     if(s>.002){line([p,[p[0]-4,p[1]+33,z]],wave,.36*sqrt(s),1.5);glow(p,23,wave,sqrt(s)*.98);dot(p,1.65,pearl,sqrt(s))}
   }
   anchors=[[19,-111,5],[-21,-13,0],[0,170,4]]
 }else if(id==='hearing'||id==='balance'){
   const bal=id==='balance',lean=bal?(s-.5)*.65:beat*s*.22
   const profile=bal?[[3,-78],[29,-78],[28,-36],[50,-7],[53,45],[42,95],[4,108]]:[[3,-81],[57,-79],[57,-62],[41,-18],[51,32],[48,88],[34,115],[3,124]]
   shell(profile,bal?iris:lapis,.83,1.6)
   nucleus([3,46,-2],32)
   organelles(-57,-13,bal?19:31,12)
   for(let j=0;j<3;j++)terminal([31*(j-1),bal?90-abs(j-1)*7:104-abs(j-1)*5,12*cos(j*3)],(j-1)*44,.38+.31*(bal?2*s-1:beat*s))
   const rows=bal?7:3,n=bal?6:16
   let prev=[]
   for(let j=0;j<rows;j++){
     let a=[]
     for(let k=0;k<n;k++){
       const f=k/(n-1),x=(f-.5)*(bal?29:93),z=(j-(rows-1)*.5)*(bal?5.6:10)+4*cos(f*PI)
       let size=bal?26+9*j:37+j*22+cos(f*PI)*4
       const tip=[x,-80-size,z+lean*size],base=[x,-78,z]
       const shaft=[base,vertex(base,tip,.15),vertex(base,tip,.9),tip]
       fiber(shaft,j===rows-1?hot:ice,bal?2.25:3.5,.84);sphere(tip,bal?1.6:2.1,hot,.88)
       if(j>0)line([prev[k],vertex(base,tip,.88)],pearl,.82,.8)
       if(j===rows-1&&k%3===0)glow(tip,22,sea,.55)
       a.push(tip)
     }
     prev=a
   }
   if(bal){thread([[0,-77,25],[0,-115,25+38*lean],[0,-186,25+106*lean]],hot,4);glow([0,-166,20],84,iris,.61)}
   else for(let i=0;i<3;i++){let y=-171-i*8;line(many(48,(_,f)=>[175*(f-.5),y+sin(f*T*1.5+t*3)*5*s,-6]),ice,.25,.72)}
   anchors=[prev[n>>1],[38,9,12],[0,bal?91:105,14]]
 }else if(id==='touch'){
   const push=1-.046*beat*s
   for(let k=0;k<10;k++){
     const r=99-k*8.5,H=(164-10*k)*push
     let surface=many(19,(_,u)=>[max(.6,r*sin(PI*u)**.81),-H*cos(u*PI)-11])
     shell(surface,k===9?hot:k%2?lapis:sea,.22+.015*k,.58)
   }
   const ps=[[0,199,0],[4,154,0],[-5,103,1],[0,41,0],[-1,-57,0]]
   thread(ps,hot,6,.86)
   for(let i=0;i<10;i++)sphere([3*cos(i*2),-60+i*9,2],3.6,hot,.8)
   glow([0,-44,0],90,hot,.2+.8*s)
   glow(curve(ps,1-t*.67%1),26,pearl,s)
   anchors=[[81,-90,0],[-20,23,1],[0,-49,0]]
 }else if(id==='smell'||id==='taste'){
   const taste=id==='taste'
   if(taste)for(let k=0;k<7;k++){
     let a=k*T/7
     let ps=many(20,(_,f)=>{const r=17+sin(PI*f)*67;return [r*cos(a),-133+273*f,r*sin(a)]})
     line(ps,iris,.11,16);line(ps,iris,.37,.96)
   }
   shell(taste?[[6,-132],[21,-101],[35,-34],[38,15],[30,75],[16,114],[2,133]]:[[1,-97],[12,-93],[8,-78],[6,-52],[10,-25],[37,21],[25,60],[6,89],[4,134]],lapis,.94,1.5)
   nucleus([0,taste?27:25,1],taste?29:26)
   if(taste)organelles(-81,-24,16,10)
   for(let i=0;i<(taste?18:16);i++){
     const a=i*2.4,l=taste?11+rnd()*9:94+rnd()*63
     let strand=many(37,(_,f)=>{let r=6+l*f,b=a+(taste?.1:.53)*sin(4.5*f+a+t*.5);return [r*cos(b),(taste?-130:-91)-f*(taste?34+8*cos(a):47+29*sin(a))+sin(f*9+a+t)*f*6,r*sin(b)]})
     fiber(strand,i%3===0?sea:ice,taste?1.65:1.13,.9)
     if(i%2)glow(strand[19],13,hot,s)
   }
   for(let i=0;i<42;i++){
     const x=(rnd()-.5)*(taste?110:256),z=(rnd()-.5)*98,y=-201+((t*.4+rnd())%1)*(taste?63:92)
     sphere([x,y,z],1.3+rnd()*2,hot,.12+.87*s)
   }
   if(taste)for(let j=-1;j<=1;j++)terminal([j*14,119-abs(j)*11,3],j*35,s)
   else{
     let ps=[[0,81,0],[3,119,0],[-18,151,2],[-69,165,18],[-104,189,11]]
     thread(ps,ice,3);glow(curve(ps,(t*.71)%1),29,hot,s)
   }
   anchors=taste?[[0,-154,4],[-32,9,0],[14,108,3]]:[[65,-125,20],[26,12,2],[-23,153,4]]
 }else if(id==='position'){
   let l=132+54*s,r=55-11*s
   shell(many(15,(_,u)=>[7+r*sin(u*PI)**.65,-l+2*l*u]),lapis,.62,1.4)
   for(let i=0;i<6;i++){
     let a=i*T/6,x=cos(a)*r*.49,z=sin(a)*r*.49
     let tube=many(19,(_,f)=>[f<.38||f>.62?6:9,(f*2-1)*l,x*(.5+.5*sin(f*PI)),z*(.5+.5*sin(f*PI))])
     shell(tube,i%2?iris:rose,.56,.52)
     for(let j=0;j<6;j++)sphere([x+3*sin(j),j*6-16,z],2.8,iris,.85)
     for(let k=0;k<2;k++){
       let f=k*2+1.8*a
       const path=many(38,(_,v)=>[x+11*cos(v*T*1.6+f),l*(v-.5)*.47+5*sin(v*12+f),z+11*sin(v*T*1.6+f)])
       fiber(path,hot,1.55);thread([path[0],[x-9,-36,z],[-61,-9,20],[-96,4,21]],hot,1.2,.83)
       for(let j=3;j<38;j+=5)sphere(path[j],1.7,hot,.92)
     }
   }
   let nerve=[[-33,-3,20],[-93,3,21],[-128,45,33],[-163,70,20]]
   thread(nerve,hot,3.6);glow(curve(nerve,t*(.4+s)%1),28,pearl,.6+.4*s)
   anchors=[[r,-72,2],[18,104,1],[-45,-6,12]]
 }else{
   for(let j=0;j<4;j++)for(let k=0;k<8;k++){
     const x=(-3.5+k)*43+15*(j%2),y=-153+j*43
     const path=many(7,(_,f)=>[x+24*cos(f*T+.41),y+23*sin(f*T+.41),-47+10*cos(f*T)])
     line(path,ice,.16,.83);sphere([x,y,-47],7,iris,.22,true)
   }
   for(let j=-2;j<=2;j++){
     const p=[j*46,-60+rnd()*41,30*rnd()]
     let trunk=[[0,182,0],[-4,114,6],[12,72,-14],[j*30,34+14*sin(j),19],p]
     thread(trunk,lapis,3.6,.78)
     for(let k=0;k<4;k++){
       const b=j*51+18*(k-1.5),l=-93-rnd()*94,a=[b,l,35*cos(b)]
       const path=smooth([p,[b-14,-69,6],[b+7,l+24,17],a])
       fiber(path,sea,1.6);glow(a,24,ice,.32+s*.67)
       for(let h=18;h<32;h+=4)dot(path[h],1.86,hot,.22+.72*s)
     }
     glow(curve(trunk,1-t*(.32+s*.55)%1),26,hot,s)
   }
   anchors=[[106,-130,4],[-77,-88,6],[-3,115,3]]
 }
 const pins=anchors.map(P)
 if(selected>=0)glow(anchors[selected],48,hot,.44+.32*pulse)
 g.restore();return pins
}
})()
