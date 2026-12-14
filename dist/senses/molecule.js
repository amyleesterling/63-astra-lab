// Orthographic projection of 1U19. One model unit is an ångström.
(function(){
'use strict'
const {hypot,cos,sin,min,max,PI}=Math
const {ca,helices,retinal,bonds,lys296}=RHODOPSIN
const helicity=ca.map((p,i)=>helices.some(([a,b])=>i+1>=a&&i+1<=b))
const groups=['#61bfff','#76ecd9','#8f9cff','#75cdff','#68dbca','#9f97f8','#6cdcf4','#9b9ef4']
const ramp=[68,104,144,183,232,282,309]
const shade=ca.map((p,i)=>groups[ramp.filter(n=>i>=n).length])
window.drawPigment=function(g,w,h,phase,yaw,pocket,brighter){
 const zoom=min(w,h)/(pocket?19:86),center=pocket?[39.5,9,17.4]:[34,16,11]
 const cy=cos(yaw),sy=sin(yaw),ct=cos(.24),st=sin(.24)
 const project=([a,b,c])=>{
   const x=a-center[0],z=b-center[1],y=center[2]-c,d=z*cy+x*sy
   return [w/2+zoom*(x*cy-z*sy),h/2+zoom*(y*ct-d*st),d*ct+y*st]
 }
 const pp=ca.map(project),rr=retinal.map(project),ll=lys296.map(project)
 function segment(a,b,color,size,alpha){
   g.lineWidth=size;g.globalAlpha=alpha;g.strokeStyle=color
   g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()
 }
 function ball(p,r,c){
   const [x,y]=p,grad=g.createRadialGradient(x-.27*r,y-.31*r,.03*r,x,y,r)
   grad.addColorStop(0,'#ffffff');grad.addColorStop(.4,c);grad.addColorStop(1,c+'45')
   g.fillStyle=grad;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()
 }
 function aura([x,y],r,c,power){
   const a=g.createRadialGradient(x,y,0,x,y,r)
   a.addColorStop(0,c+'ee');a.addColorStop(.39,c+'4a');a.addColorStop(1,c+'00')
   g.fillStyle=a;g.globalAlpha=power;g.fillRect(x-r,y-r,2*r,2*r)
 }
 g.save();g.lineCap='round';g.lineJoin='round'
 const depth=pp.slice(1).map((p,i)=>i+1).sort((i,j)=>pp[i][2]-pp[j][2])
 for(const i of depth){
   const p=pp[i],q=pp[i-1],helix=helicity[i],width=zoom*(helix?1.39:.64)
   if(pocket&&(Math.abs(p[2])>10||p[0]<-60||p[0]>w+60||p[1]<-60||p[1]>h+60))continue
   const dark=pocket?.11:min(.92,max(.15,.56+p[2]/72))
   segment(q,p,'#041632',width*1.4,dark)
   segment(q,p,shade[i],width,dark)
   segment(q,p,'#b3f7ff',width*.25,dark*.85)
   g.globalAlpha=dark;ball(p,width*.65,shade[i])
 }
 const bond=(a,b,c,rad)=>{
   segment(a,b,'#0b152d',rad*1.5,.95);segment(a,b,c,rad,1)
   segment(a,b,'#fffffc',rad*.22,.8)
 }
 for(let i=1;i<ll.length;i++)bond(ll[i-1],ll[i],'#acb8f8',zoom*.34)
 bond(ll.at(-1),rr[14],'#bedefe',zoom*.37)
 for(const [a,b] of bonds)bond(rr[a],rr[b],a===10?'#fff':'#ffc966',zoom*.41)
 g.globalAlpha=1
 ll.forEach((p,i)=>ball(p,zoom*.47,i===5?'#6889ff':'#bdacf9'))
 rr.forEach((p,i)=>ball(p,zoom*.51,i===10||i===11?'#f8ffff':'#ffae38'))
 const focus=rr[10].map((x,i)=>(x+rr[11][i])/2)
 g.globalCompositeOperation='lighter'
 aura(focus,zoom*5,'#ffae30',brighter?.25+.58*sin(phase*PI)**8:.12)
 g.globalCompositeOperation='source-over';g.globalAlpha=1
 const unit=pocket?5:10,x=18,y=h-17
 g.fillStyle='#e5f6ff';g.font='14px Body, sans-serif'
 g.fillText(unit/10+' nm',x,y-9)
 g.fillRect(x,y,unit*zoom,2)
 g.fillRect(x,y-3,1,8);g.fillRect(x+unit*zoom-1,y-3,1,8)
 const txt=pocket?'C11=C12':'Retinal',side=focus[0]>w/2?-1:1
 const lx=side>0?w-12:12,ly=focus[1]>h*.48?h*.22:h*.78
 const bx=lx-side*(g.measureText(txt).width+5)
 const d=hypot(bx-focus[0],ly-focus[1])||1
 const off=min(d*.68,zoom*(pocket?1.1:2.5))
 segment([focus[0]+(bx-focus[0])*off/d,focus[1]+(ly-focus[1])*off/d],[bx,ly-4],'#ffe2a9',1,.78)
 g.globalAlpha=1;g.textAlign=side>0?'right':'left';g.strokeStyle='#05112b';g.lineWidth=4
 g.strokeText(txt,lx,ly);g.fillStyle='#ffe298';g.fillText(txt,lx,ly)
 g.restore()
}
})()
