'use strict'
// Angles from the surface normal, in degrees. The transition interpolates
// the index ratio for legibility. Only its two endpoints model real views.
const windowOptics = (() => {
 const rad=Math.PI/180, index=1.34
 const apparent=(angle,n=index)=>Math.asin(Math.sin(angle*rad)/n)/rad
 const sky=(angle,n=index)=>Math.asin(Math.min(1,n*Math.sin(angle*rad)))/rad
 return {apparent,sky,index}
})()
if(typeof module!=='undefined')module.exports=windowOptics
if(typeof document!=='undefined')startDive()

function startDive(){
 const {apparent,sky,index}=windowOptics
 const {sin,cos,sqrt,PI,hypot,min,max,floor,round,abs,exp}=Math
 const $=id=>document.getElementById(id)
 const canvas=$('dome'), ctx=canvas.getContext('2d'), slider=$('angle')
 const size=canvas.width=canvas.height=innerWidth<600?Math.min(624,2*Math.ceil(canvas.clientWidth*Math.min(2,devicePixelRatio)/2)):960
 const half=size/2, scale=half/450
 const clamp=t=>max(0,min(1,t))
 const blend=(a,b,t)=>a+(b-a)*t
 const ease=t=>t*t*(3-2*t)
 let seed=77
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const table=Float32Array.from({length:65536},random)
 function noise(x,y){
  const a=floor(x),b=floor(y),u=ease(x-a),v=ease(y-b)
  const j=a+b*256
  return blend(blend(table[j&65535],table[(j+1)&65535],u),
    blend(table[(j+256)&65535],table[(j+257)&65535],u),v)
 }
 function cloud(x,y){
  let f=0,w=.51
  for(let j=0;j<7;j++){
   f+=noise(x,y)*w
   const a=1.72*x+1.17*y
   y=1.72*y-1.17*x;x=a;w*=.51
  }
  return f
 }
 // Bake the skydome and reflected water only once. Reproject by radial
 // lookup while crossing the surface. No image downloads or GPU required.
 const base=document.createElement('canvas')
 base.width=base.height=size
 const g=base.getContext('2d'), frame=g.createImageData(size,size)
 const air=new Uint32Array(size*size), sea=new Uint32Array(air.length)
 const pixels=new Uint32Array(frame.data.buffer), radius=new Uint16Array(air.length)
 const rgb=(r,g,b)=>0xff000000|round(min(255,max(0,b)))<<16|round(min(255,max(0,g)))<<8|round(min(255,max(0,r)))
 function paint(){
  for(let p=0;p<air.length;p++){
   const x=(p%size+.5-half)/half,y=(floor(p/size)+.5-half)/half
   const r=sqrt(x*x+y*y)
   radius[p]=round(r*4096)
   if(r>1.004)continue
   const d=(x+.39)**2+(y+.41)**2, haze=r**2
   const glow=exp(-d*7)*.65+.012/(d+.003)
   const k=3.1/(1.28-r*.56),u=x*k+60,v=y*k+37
   const f=cloud(u,v),lit=clamp(.54+9*(f-cloud(u-.06,v-.065)))
   const mist=ease(clamp((f-.46+.055*r)*5.3))
   const c=161+88*lit+21*haze
   const grain=(random()-.5)*6
   air[p]=rgb(blend(9+184*haze,c,mist)+glow*172+grain,
    blend(94+139*r,c+18,mist)+glow*132+grain,blend(171+81*r,c+34,mist)+glow*90+grain)
   if(r<.525)continue
   const a=Math.atan2(y,x),swirl=noise(x*6,y*6)
   const ripples=noise(x*13+swirl*3,y*24+swirl*2)
   const foam=noise(x*36+5*ripples,y*43+3*swirl)
   const rim=exp(-abs(r-.536)*8)
   const ray=(.5+.5*sin(a*44+swirl*3))*.15+noise(cos(a)*13,sin(a)*13)
   const flash=max(0,1-abs(foam-.51)*13)**3
   const light=(1.14-r)*(.48+ray*.5+swirl*.5)+rim*(ripples*.38+flash*.29)
   sea[p]=rgb(2+light*7+rim*flash*37,21+light*114+grain,45+light*127+grain)
  }
 }
 let lastN=0
 const map=new Float32Array(4097)
 function project(n){
  if(lastN===n)return
  lastN=n
  const edge=floor(apparent(90,n)*4096/90)
  if(n===1)pixels.set(air)
  else{
   for(let i=1;i<=edge;i++)map[i]=sky(i*90/4096,n)*4096/(90*i)
   for(let p=0;p<pixels.length;p++){
    const r=radius[p]
    if(r>edge){pixels[p]=sea[p];continue}
    const m=map[r]
    const x=floor(half+(p%size+.5-half)*m)
    const y=floor(half+(floor(p/size)+.5-half)*m)
    pixels[p]=air[y*size+x]
   }
  }
  g.putImageData(frame,0,0)
 }
 const shoal=Array.from({length:26},(_,i)=>[random()*1.4+(i%2)*PI,.63+random()*.25,.5+random()*.75,random()*7])
 const bubbles=Array.from({length:55},()=>[random()*PI*2,random(),.8+random()**4*8])
 const fish=new Path2D('M-28 0 Q-15 -13 4 -7 L13 -12 L10 -5 Q16 -3 22 -2 L34 -11 L30 0 L34 10 L22 2 Q9 4 2 7 Q-18 10 -28 0')
 const wing=new Path2D('M0 -15 C4 -14 3 -10 4 -6 Q18 -14 32 -12 Q46 -10 63 8 Q45 -3 33 -2 Q16 1 6 3 L10 17 L0 13 L-10 17 L-6 3 Q-16 1 -33 -2 Q-45 -3 -63 8 Q-46 -10 -32 -12 Q-18 -14 -4 -6 Q-4 -14 -2 -15 L0 -23 Z')
 function circle(x,y,r,fill,stroke,width=1){
  ctx.beginPath();ctx.arc(x,y,r,0,2*PI)
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
 }
 const flights=[[68,-.48],[25,-2.4],[74,.84],[46,2.65],[57,-1.35],[12,1.45]]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let current=0,t=0,depth=0,below=false,paused=reduced.matches,dirty=true,previous=0
 function draw(){
  const [alt,az]=flights[current],transition=ease(depth),n=1+(index-1)*transition
  const edge=apparent(90,n)*5, bird=apparent(alt,n)*5
  project(n)
  ctx.setTransform(scale,0,0,scale,half,half)
  ctx.drawImage(base,-450,-450,900,900)
  if(depth>0){
   ctx.save()
   ctx.beginPath();ctx.arc(0,0,450,0,2*PI);ctx.arc(0,0,edge,0,2*PI,true);ctx.clip()
   for(const [a,r,s,phase] of shoal){
    ctx.save();ctx.rotate(a-t*.079);ctx.translate(450*r+6*sin(t+phase),0)
    ctx.rotate(PI/2+.13*sin(t*3+phase));ctx.scale(s,s)
    ctx.fillStyle='#002039ba';ctx.fill(fish)
    ctx.strokeStyle='#70e9ff66';ctx.lineWidth=1.8;ctx.stroke(fish);ctx.restore()
   }
   ctx.restore()
   circle(0,0,edge,null,'#c0ffffc0',3)
   for(const [a,f,r] of bubbles){
    const u=(f+t*.046)%1,dist=edge+(455-edge)*u
    const x=dist*cos(a+.012*sin(4*u)),y=dist*sin(a+.012*sin(4*u))
    circle(x,y,r,'#65e4ff1c','#ddffff85',1.3)
    circle(x-r*.33,y-r*.44,r*.24,'#ffffffc0')
   }
  }
  ctx.save()
  ctx.rotate(az)
  const guess=Number(slider.value)*5
  ctx.setLineDash([6,9]);ctx.lineWidth=2.6;ctx.strokeStyle='#002a4c98'
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(451,0);ctx.stroke();ctx.setLineDash([])
  circle(0,0,6,'#093352','#edffff',3)
  ctx.save()
  ctx.translate(bird,0);ctx.rotate(-PI/2+.07*sin(t*.8))
  ctx.scale((1-.28*transition)*(.96+.04*cos(t*2)),min(1,(edge-bird)/24))
  ctx.strokeStyle='#e8ffffa8';ctx.lineWidth=3;ctx.stroke(wing)
  ctx.fillStyle='#07223b';ctx.fill(wing)
  ctx.restore()
  circle(guess,0,25,null,'#231c19b8',11)
  circle(guess,0,25,null,'#ffdf77',6)
  ctx.restore()
 }
 function report(){
  const [alt]=flights[current],goal=apparent(alt),guess=+slider.value
  const error=abs(guess-goal)
  $('motion').textContent=paused?'Resume motion':'Pause motion'
  $('flight').textContent='Pacific · Flight '+(current+1)+' of '+flights.length
  $('view').textContent=below?'Underwater · '+(apparent(90)*2).toFixed(1)+'° of sky':'Above water · 180° of sky'
  $('go').textContent=below?'Surface':'Dive'
  $('readout').textContent=guess+'°'
  slider.disabled=below
  const score=error<=5?'Right inside your ring!':('Your ring was '+error.toFixed(1)+'° too '+(guess>goal?'far out.':'close to the center.'))
  $('story').textContent=below?score+' The bird stayed put. Its light bent at the surface, shifting its image from '+alt+'° to '+goal.toFixed(1)+'° from overhead. See the fish in the mirror around the sky?':
   'Look straight up. The bird is '+alt+'° from the center. Where will it appear underwater? Tap the view or slide the gold ring along the dotted line, then dive.'
  canvas.setAttribute('aria-label','Looking up. Bird '+(below?goal.toFixed(1):alt)+'° from overhead. Your ring is at '+guess+'°. '+(below?'Fish appear in the mirror around the sky.':'The horizon forms the outer edge.'))
  dirty=true
  wake()
 }
 $('go').onclick=()=>{below=!below;if(paused||reduced.matches)depth=+below;report()}
 $('new').onclick=()=>{current=(current+1)%flights.length;below=false;depth=0;slider.value=26;report()}
 $('motion').onclick=()=>{paused=!paused;depth=+below;report()}
 slider.oninput=report
 canvas.onclick=e=>{
  if(below)return
  const rect=canvas.getBoundingClientRect()
  slider.value=round(180*hypot((e.clientX-rect.left)/rect.width-.5,(e.clientY-rect.top)/rect.height-.5))
  report()
 }
 let pending=false
 function wake(){
  if(!pending){pending=true;requestAnimationFrame(tick)}
 }
 function tick(now){
  pending=false
  const dt=min(.25,(now-previous)/1000)
  if(dirty||(!paused&&dt>=.032)){
   previous=now;dirty=false
   if(!paused){
    t+=dt
    depth=clamp(depth+(below?dt:-dt)/1.75)
   }
   draw()
  }
  if(!paused)wake()
 }
 report()
 paint()
}
