'use strict'
const openLens=(()=>{
 const el=id=>document.getElementById(id),dialog=el('lens'),slider=el('wind'),play=el('breeze')
 const {sin,cos,PI}=Math,TAU=PI*2
 const N=720,unit=N/9,S=400
 const surface=n=>{const a=document.createElement('canvas');a.width=a.height=n;return a}
 let garden,flower,back,glass,output,image,pixels,lookup,d,raf=0,last,phase
 const circle=(c,x,y,r,fill)=>{
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()
 }
 function halo(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  circle(c,x,y,r,g)
 }
 function paint(){
  let seed=33
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  back=surface(N)
  const c=back.getContext('2d'),dawn=c.createLinearGradient(0,0,0,N)
  ;['#0d4451','#6c9893','#517135','#153b24','#041d21'].forEach((v,i)=>dawn.addColorStop(i/4,v))
  c.fillStyle=dawn;c.fillRect(0,0,N,N)
  for(let i=0;i<520;i++){
   const x=N*rnd(),y=N*rnd(),r=12+62*rnd()
   c.globalAlpha=.17+.36*rnd()
   halo(c,x,y,r,y<330?'#ffe898':rnd()>.6?'#adcc38':'#001c23')
  }
  c.globalAlpha=1
  halo(c,243,207,254,'#fffbb4')
  for(let i=0;i<205;i++){
   const x=N*rnd(),y=N*rnd(),r=1+32*rnd()**3
   circle(c,x,y,r,'#edfff229')
   c.lineWidth=1;c.strokeStyle='#fffad94a';c.stroke()
  }
  // Cache the fluted petals and two spirals of disc florets.
  flower=surface(400)
  const f=flower.getContext('2d')
  f.translate(200,200);f.scale(2,2)
  for(let j=0;j<2;j++)for(let i=0;i<17;i++){
   f.save();f.rotate((i+.5*j)*TAU/17+rnd()*.09)
   const h=(j?70:78)*(1.02-rnd()*.12),g=f.createLinearGradient(-10,-30,10,-h)
   ;['#93805a','#b2c9cf',j?'#fffdee':'#e2eef1','#ffffff'].forEach((v,k)=>g.addColorStop(k/3,v))
   f.fillStyle=g;f.beginPath();f.moveTo(-4,-11);f.bezierCurveTo(-6,-31,-20,-h,0,-h)
   f.bezierCurveTo(15,-h,10,-38,4,-10);f.fill()
   for(let a=-6;a<=6;a+=2){
    f.beginPath();f.moveTo(a*.4,-18);f.quadraticCurveTo(a*1.5,-48,a*.7,5-h)
    f.strokeStyle=a%4?'#ffffff77':'#5467802a';f.lineWidth=.55;f.stroke()
   }
   f.restore()
  }
  circle(f,0,0,22,'#966126')
  for(let k=450;k>0;k--){
   const t=k*2.399963,r=Math.sqrt(k),x=r*cos(t),y=r*sin(t)
   circle(f,x,y,1.65,r<10?'#b86409':'#ed970d')
   circle(f,x-.45,y-.52,1.1,r>17?'#fff190':'#ffca16')
  }
  glass=surface(S)
  const h=glass.getContext('2d'),g=h.createRadialGradient(200,200,0,200,200,200)
  ;[[0,'#02274300'],[.58,'#00242809'],[.8,'#08213972'],[.94,'#12383a9c'],[.985,'#eaffffc4'],[1,'#21453b']].forEach(([k,v])=>g.addColorStop(k,v))
  h.fillStyle=g;h.fillRect(0,0,S,S)
  for(const [t,l,w] of [[3.91,.45,5],[4.6,.6,2],[.59,.76,4],[1.56,.64,2]]){
   h.beginPath();h.arc(200,200,188,t,t+l);h.strokeStyle='#faffffb8';h.lineWidth=w;h.stroke()
  }
  h.globalCompositeOperation='lighter';halo(h,93,45,45,'#fff1aa');circle(h,93,45,6,'white')
  h.translate(93,45)
  for(let i=0;i<4;i++){
   h.rotate(PI/4);h.fillStyle='#fffde9aa';h.beginPath();h.ellipse(0,0,1,i%2?19:32,0,0,TAU);h.fill()
  }
 }
 function init(){
  paint()
  garden=surface(N).getContext('2d',{willReadFrequently:true})
  el('daisy').width=el('daisy').height=440
  el('refraction').width=el('refraction').height=S
  output=el('refraction').getContext('2d')
  image=output.createImageData(S,S);pixels=new Uint32Array(image.data.buffer)
 }
 function draw(x){
  const c=garden,u=N/2+x*unit,v=N/2
  c.drawImage(back,0,0)
  for(let j=0;j<6;j++){
   c.beginPath();c.moveTo(N/2+j,650);c.bezierCurveTo(358+j,471,u+j,420,u+j,v)
   c.lineWidth=6-j*.6;c.strokeStyle=['#14371b','#436628','#a5bc46','#85982c','#486f26','#24471b'][j];c.stroke()
  }
  c.save();c.translate(u,v);c.rotate(x*.38);c.drawImage(flower,-100,-100,200,200);c.restore()
  el('daisy').getContext('2d').drawImage(c.canvas,170,170,380,380,0,0,440,440)
  const data=new Uint32Array(c.getImageData(0,0,N,N).data.buffer)
  for(let i=0;i<lookup.length;i++)pixels[i]=lookup[i]<0?data[Math.floor(i/S)*N+i%S]:data[lookup[i]]
  output.putImageData(image,0,0);output.drawImage(glass,0,0)
  trace(x)
 }
 // Horizontal section, seen from above. Light travels from left to right.
 function trace(x){
  const a=el('dewRay'),w=a.clientWidth,h=a.clientHeight
  if(!w||!h)return
  if(a.width!==w*2||a.height!==h*2){a.width=w*2;a.height=h*2}
  const c=a.getContext('2d'),q=DewLens.locate(x,d)
  const radius=Math.min((h-39)/2,(w-64-Math.min(28,w*.10))/(d+2)),cx=32+d*radius,cy=h/2-8
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,w,h)
  const g=c.createRadialGradient(cx-radius*.45,cy-radius*.46,0,cx,cy,radius)
  g.addColorStop(0,'#91f4fe80');g.addColorStop(.8,'#14577a70');g.addColorStop(1,'#5fd1e899')
  circle(c,cx,cy,radius,g);c.strokeStyle='#bbfbff';c.lineWidth=1;c.stroke()
  c.setLineDash([4,5]);c.strokeStyle='#86b6aeab';c.beginPath();c.moveTo(6,cy);c.lineTo(w-6,cy);c.stroke()
  c.setLineDash([])
  const points=[[-d,x],[ -q.z,q.x],[-q.near,q.b],[(w-35-cx)/radius,q.b]].map(([z,b])=>[cx+z*radius,cy-b*radius])
  c.beginPath();points.forEach(p=>c.lineTo(...p));c.strokeStyle='#ffe884';c.lineWidth=2;c.stroke()
  const [end,y]=points[3]
  c.fillStyle='#c9efed';c.fillRect(end-1,y-7,17,14);c.fillRect(end+3,y-10,8,5);circle(c,end+7,y,5,'#103148')
  for(const p of points.slice(1,3)){circle(c,...p,4,'#fff');halo(c,...p,10,'#ffe66a')}
  c.drawImage(flower,16,points[0][1]-16,32,32)
  for(let i=1;i<=3;i++){
   const [u,v]=points[i-1],[j,k]=points[i]
   if(j-u<22)continue
   c.save();c.translate((u+j)/2,(v+k)/2);c.rotate(Math.atan2(k-v,j-u));c.fillStyle='#ffe884'
   c.beginPath();c.moveTo(-3,-5);c.lineTo(6,0);c.lineTo(-3,5);c.fill();c.restore()
  }
  c.font='14px Body, sans-serif';c.fillStyle='#d4f6ff';c.textAlign='center'
  c.fillText('Daisy',32,h-7);c.fillText('Drop',cx,h-7);c.fillText('Camera',w-35,h-7)
 }
 function report(){
  const x=+slider.value/100,b=DewLens.locate(x,d).b
  const side=x>0?'right':x<0?'left':'center',other=x>0?'left':x<0?'right':'center'
  slider.setAttribute('aria-valuetext',x?Math.abs(+slider.value)+'% '+side:'Centered')
  el('dewResult').textContent=(x?'Daisy '+side+' → image '+other+'. The gold center is '+Number((Math.abs(b)*100).toFixed(Math.abs(b)<.01?1:0))+'% of the way from the middle to the rim.':'Lined up! The middle ray goes straight through. The stem still points up inside the drop.')+(x?(d===5?' Try Far without moving the daisy.':' Try Near. Watch the image grow.'):'')
 }
 function render(){draw(+slider.value/100);if(!raf)report()}
 function stop(){cancelAnimationFrame(raf);raf=0;play.textContent='Play breeze';if(d)report()}
 function sway(t){
  if(t-last>=40){
   phase+=Math.min(80,t-last)*.00092;last=t
   slider.value=Math.round(100*sin(phase));draw(+slider.value/100)
  }
  raf=requestAnimationFrame(sway)
 }
 function distance(value){
  stop()
  if(value!==d){d=value;lookup=DewLens.map(S,N,9,d)}
  el('closeBloom').setAttribute('aria-pressed',String(d===5))
  el('farBloom').setAttribute('aria-pressed',String(d===9))
  render()
 }
 play.onclick=()=>{
  if(raf)return stop()
  phase=Math.asin(+slider.value/100);last=performance.now();raf=requestAnimationFrame(sway)
  play.textContent='Still the air';slider.removeAttribute('aria-valuetext')
  el('dewResult').textContent='The daisy sways one way and its image sways the other. Still the air to measure the shift.'
 }
 el('closeBloom').onclick=()=>distance(5)
 el('farBloom').onclick=()=>distance(9)
 el('centerBloom').onclick=()=>{slider.value=0;stop();render()}
 slider.oninput=()=>{stop();render()}
 slider.onfocus=()=>{if(raf)stop()}
 el('lensClose').onclick=()=>dialog.close()
 dialog.addEventListener('close',()=>{
  stop()
  if(location.hash==='#lens')history.replaceState(null,'','#'+shot()[0])
  if(!el('lensButton').hidden)el('lensButton').focus()
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf)stop()})
 new ResizeObserver(()=>{if(dialog.open)trace(+slider.value/100)}).observe(el('rayScene'))
 function open(){
  setTour(false);history.replaceState(null,'','#lens')
  if(dialog.open)return
  if(!garden)init()
  dialog.showModal();dialog.scrollTop=0
  slider.value=-70;distance(5)
 }
 el('lensButton').onclick=open
 return open
})()
