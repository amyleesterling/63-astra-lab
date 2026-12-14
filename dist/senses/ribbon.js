// Cutaway of one inner hair cell active zone and one type I afferent ending.
// The cleft is expanded. Phase orders events for viewing, not physiological time.
window.drawRibbon = function drawRibbon(g,w,h,phase,active){
 if(!(w>0&&h>0))return
 const {min,max,cos,sin,PI}=Math, tau=2*PI, scale=min(w/370,h/292)
 const half=w/(2*scale), top=h/(2*scale)
 const clamp=x=>max(0,min(1,x)), fade=x=>sin(PI*clamp(x))
 g.save()
 g.clearRect(0,0,w,h)
 g.beginPath();g.rect(0,0,w,h);g.clip()
 g.translate(w/2,h/2)
 g.scale(scale,scale)
 g.lineCap=g.lineJoin='round'
 function ellipse(x,y,a,b,c){
   g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fillStyle=c;g.fill()
 }
 function line(color,width){
   g.lineWidth=width;g.strokeStyle=color;g.stroke()
 }
 function stroke(x,y,u,v,c,width=1){
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v);line(c,width)
 }
 function sphere(x,y,r,...colors){
   const grad=g.createRadialGradient(x,y,0,x,y,r)
   colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
   return grad
 }
 function halo(x,y,r,c){
   ellipse(x,y,r,r,sphere(x,y,r,c,c.slice(0,7)+'00'))
 }
 function bead(x,y,r,c){
   ellipse(x,y,r,r,sphere(x-r*.27,y-r*.32,r*1.5,'#ffffff',c,c+'55'))
 }
 const events=(active?[.05,.29,.55,.79]:[.05]).map((offset,i)=>({
   t:(phase-offset+1)%1,side:i%2?1:-1
 }))
 const onSide=s=>events.filter(e=>e.side===s)
 const pre=events.reduce((a,e)=>max(a,fade(e.t/.15)),0)
 const post=events.reduce((a,e)=>max(a,fade((e.t-.23)/.22)),0)
 // The two membranes always remain separate.
 g.fillStyle=sphere(0,7,half*1.25,'#123754','#08192f','#030d1c')
 g.fillRect(-half,-top,half*2,top*2)
 function wall(upper){
   g.beginPath()
   if(upper){
     g.moveTo(-half,-top*.76)
     g.bezierCurveTo(-half*.94,-58,-129,-16,-76,-16)
     g.lineTo(76,-16)
     g.bezierCurveTo(133,-16,half*.95,-62,half,-top*.76)
   }else{
     g.moveTo(18,top+5)
     g.bezierCurveTo(10,111,-102,123,-94,63)
     g.bezierCurveTo(-91,35,-65,30,-45,30)
     g.lineTo(45,30)
     g.bezierCurveTo(124,30,72,108,110,top+5)
   }
   const y=upper?-top:top+5
   g.save()
   line(upper?'#60cfff46':'#af99ff47',9)
   line(upper?'#73caffb0':'#bfadffa6',5)
   line(upper?'#cdf8ff':'#f5e6ff',2)
   g.lineTo(upper?half:110,y);g.lineTo(upper?-half:18,y);g.closePath()
   g.fillStyle=upper?sphere(0,-35,top*1.45,'#205b8a','#123966','#081b36'):
     sphere(8,29,top,'#6c58a0','#352e65','#161e47')
   g.fill()
   g.clip()
   for(let i=0;i<300;i++){
     const x=(half*2)*((i*.618034)%1-.5),y=(upper?-1:1)*((i*i*.41539)%1)*top
     ellipse(x,y,.48+i%12*.04,.6,i%4?'#addfff38':'#fffaf766')
   }
   if(upper){
     g.globalAlpha=.45+.45*pre;halo(0,-26,89,'#3ab4ff5c')
   }else{
     g.globalAlpha=.38+.6*post;halo(0,33,76,'#d39affbb')
     for(let i=0;i<15;i++){
       const x=(i-7)*7
       g.beginPath();g.moveTo(x,37)
       g.bezierCurveTo(x*1.35,90,54+x*.54,108,61+x*.6,top)
       line('#b8beff42',.85)
     }
   }
   g.restore()
 }
 wall(true);wall(false)
 // A dense scaffold, its base and short vesicle tethers.
 ellipse(0,-19,16,4,'#9ed5ef')
 ellipse(0,-30,10,14,'#70bbd7')
 ellipse(0,-70,25,38,sphere(-6,-84,54,'#b6f0fa','#4996bd','#1a426b'))
 line('#c3f4ff',1.2)
 for(let i=0;i<162;i++){
   const a=i*2.39996, r=Math.sqrt(i/168)
   ellipse(cos(a)*23*r,-70+sin(a)*36*r,1.3,1.35,i%3?'#103b6d6b':'#d5faff80')
 }
 function vesicle(x,y,r){
   ellipse(x,y,r,r,sphere(x-r*.24,y-r*.3,1.42*r,'#fff8ca99','#79534caa','#47333f'))
   line('#ffdda1',1.1)
   for(let j=0;j<7;j++){
     const a=j*2.4,k=r*Math.sqrt(j/13)
     bead(x+cos(a)*k,y+sin(a)*k,r*.15,'#ffcb63')
   }
 }
 for(let i=0;i<13;i++){
   const a=PI*.81+i*(PI*1.38/12)
   const x=41*cos(a),y=-70+52*sin(a)
   stroke(25*cos(a),-70+38*sin(a),x,y,'#c9eef5aa',1.5)
   vesicle(x,y,7.7+i%3*.35)
 }
 for(const side of [-1,1]){
   const x=side*28,channel=side*49,ev=onSide(side)
   const opening=ev.reduce((a,e)=>max(a,fade(e.t/.15)),0)
   const fusion=ev.reduce((a,e)=>max(a,fade((e.t-.09)/.14)),0)
   // CaV channels admit calcium from the cleft into the hair cell.
   halo(channel,-16,18+opening*13,'#40f1ff66')
   for(const d of [-1,1]){
     const p=channel+d*(3+opening*1.6)
     stroke(p,-21,p,-11,'#0b6789',5.5)
     stroke(p,-21,p,-11,'#7afcff',3)
   }
   for(const e of ev)for(let j=0;j<4;j++){
     const u=(e.t-j*.014)/.106
     if(u<0||u>1)continue
     const px=channel-side*max(0,u-.55)*(17+3*j),py=3-38*u
     g.globalAlpha=fade(u)**.42;halo(px,py,8,'#57fffb96');bead(px,py,2.4,'#3df6ff');g.globalAlpha=1
   }
   g.globalAlpha=1-fusion
   vesicle(x,-25+fusion*5,8.5)
   g.globalAlpha=1
   if(fusion>0){
     ellipse(x,-16,6*fusion,2.9,'#163858')
     halo(x,-16,19*fusion,'#ffe096be')
   }
 }
 // AMPA receptors sit in the afferent membrane. Glutamate stops outside.
 for(let i=-3;i<=3;i++){
   const x=i*15, binding=events.reduce((a,e)=>max(a,
     (i*e.side>=0?1:0)*fade((e.t-.235)/.11)),0)
   if(binding>0)halo(x,27,18*binding,'#ffe393b8')
   for(const d of [-1,1]){
     const p=x+d*(2.1+binding*1.6)
     stroke(p,34,p,26,'#dfc8fe',3.5)
     stroke(p,26,x+d*4.1,21,'#c19bfe',5.5)
     bead(x+d*4.1,21,2.75,binding>.42?'#ffdb77':'#c798ff')
   }
 }
 for(const {t,side} of events){
   for(let j=0;j<10;j++){
     const u=(t-.119-.005*j)/.126
     if(u<0||u>1)continue
     const target=15*(j%4)+4*(j%2?1:-1)
     const x=side*(28+(target-28)*u+5*sin((3+j%4)*u)*sin(PI*u)),y=-16+35*u
     halo(x,y,6,'#ffce58b5');bead(x,y,2.1,'#ffbc3a')
   }
   // This light indicates depolarization, not molecules flowing down the nerve.
   const u=(t-.25)/.255
   if(u>=0&&u<=1){
     const x=side*22*(1-u)**2+62*u*u*(3-2*u),y=37+(top-32)*u
     g.globalAlpha=fade(u)**.55
     halo(x,y,38,'#ccafffdf');halo(x,y,17,'#ece3ffdc')
     g.globalAlpha=1
   }
 }
 // Callout margins and type are set in CSS pixels, independent of device DPR.
 const size=min(18,max(14,w*.029))/scale
 g.font='400 '+size+'px Body, sans-serif'
 g.textBaseline='middle'
 function label(s,txt,y,x2,y2,color='#d6edff'){
   const x=s*(half-14)
   g.textAlign=s<0?'left':'right'
   const end=x-s*(g.measureText(txt).width+8)
   g.beginPath();g.moveTo(end,y);g.lineTo((x2+end)*.5,y);g.lineTo(x2,y2)
   line(color+'91',1)
   ellipse(x2,y2,2,2,color)
   g.lineWidth=4;g.strokeStyle='#07192d99';g.strokeText(txt,x,y)
   g.fillStyle=color;g.fillText(txt,x,y)
 }
 label(-1,'Hair cell',-108,-66,-92)
 label(1,'Ribbon',-108,6,-71)
 label(-1,'Calcium',4,-49,-16,'#7dfff5')
 label(1,'Glutamate',4,36,-41,'#ffe294')
 label(-1,'AMPA',65,-45,26,'#ebd7ff')
 label(-1,'Nerve ending',118,32,90,'#ebd7ff')
 g.restore()
}
