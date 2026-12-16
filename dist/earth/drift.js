'use strict'
const openDrift=(()=>{
 const el=id=>document.getElementById(id)
 const dialog=el('drift'),scene=el('polarScene'),canvas=el('shoal'),c=canvas.getContext('2d')
 const buttons=['slower','together','faster'].map(el),patches=Array.from(el('patches').children)
 const slider=el('iceTime'),play=el('icePlay'),status=el('iceReport')
 const model=IceDrift
 let mode=2,pos=0,guess='',raf=0,previous=0,width=1,height=1
 const {sin,cos,PI}=Math
 let seed=719
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const snow=Array.from({length:145},()=>[rand(),rand(),rand()])
 const swarm=Array.from({length:30},()=>[rand()-.5,rand(),rand()])
 const names=['slower than','at the same speed as','faster than']
 function resize(){
  const scale=Math.min(devicePixelRatio||1,2)
  width=scene.clientWidth;height=scene.clientHeight
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale)
  c.setTransform(scale,0,0,scale,0,0)
 }
 function ellipse(x,y,a,b,color,rot=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,rot,0,PI*2);c.fill()
 }
 const shell=new Path2D('M-12 -8 Q5 -16 24 -8L39 -7L29 -2Q26 13 -7 8Z')
 const fan=new Path2D('M-2 0 Q-14 -8 -21 -5L-9 0L-24 4Q-17 11 -3 5Z')
 function swimmer(x,y,size,angle,beat,detail){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
  const stroke=(path,color,weight)=>{
   c.lineWidth=weight;c.strokeStyle=color;c.stroke(path)
  }
  c.lineCap='round'
  // Flex each overlapping abdominal plate about the preceding joint.
  c.save();c.translate(-8,0)
  for(let k=0;k<6;k++){
   c.rotate(-.09+.065*sin(beat*.48-k*.75))
   if(detail){
    const swing=sin(beat+k*.88)
    c.beginPath();c.moveTo(-4,4);c.quadraticCurveTo(-6,10,-13+7*swing,14-k*.7)
    c.strokeStyle='#ffd9c4c7';c.lineWidth=1.6;c.stroke()
   }
   ellipse(-5,0,6.7,8-k*.83,'#ffd7cbc2')
   ellipse(-5,-1,6,5.2-k*.55,'#fa766486')
   if(detail)ellipse(-6,-4+k*.4,3,.85,'#fff7df')
   c.translate(-9.1,0)
  }
  c.fillStyle='#ff9c88';c.fill(fan);stroke(fan,'#ffe4cf',.8);c.restore()
  const glow=c.createLinearGradient(0,-11,0,10)
  glow.addColorStop(0,'#fff9dc');glow.addColorStop(.4,'#ff966f');glow.addColorStop(.78,'#ff9d93aa');glow.addColorStop(1,'#ffefe5')
  c.fillStyle=glow;c.fill(shell);stroke(shell,'#ffe5cf',1)
  ellipse(4,-1,10,4,'#bc473cb3',-.13)
  ellipse(23,-6,5.4,5.4,'#fff6ce');ellipse(23,-6,4.7,4.7,'#071428');ellipse(24,-8,1.6,1.6,'white')
  if(detail){
   for(let k=0;k<7;k++){
    const u=17-3*k,v=sin(beat+k*.45)
    c.beginPath();c.moveTo(u,5);c.lineTo(u+5,13);c.lineTo(u+1+4*v,19+k*.45)
    c.strokeStyle='#ffe9d7d9';c.lineWidth=1.15;c.stroke()
   }
   for(let k=0;k<9;k++)ellipse(-7+k*3,-6+sin(k*2)*2,.8,.8,'#ffefb5')
  }
  for(const sign of [-1,1]){
   c.beginPath();c.moveTo(29,-4);c.quadraticCurveTo(54,-14+sign*9,81+sign*11,sign*14+sin(beat*.38)*5)
   c.strokeStyle='#fff0d8';c.lineWidth=1;c.stroke()
  }
  c.restore()
 }
 function render(){
  const f=model.frame(mode,pos),w=width,h=height,beat=pos*142
  const unit=Math.min(w/660,h/300)
  c.clearRect(0,0,w,h)
  c.fillStyle='rgba(0,6,38,'+(.04+.82*f.night)+')';c.fillRect(0,0,w,h)
  const x=w*f.x,y=h*f.y
  const halo=c.createRadialGradient(x,y,0,x,y,unit*135)
  halo.addColorStop(0,'#54e1ff48');halo.addColorStop(1,'#287de100')
  c.fillStyle=halo;c.fillRect(0,0,w,h)
  for(const [u,v,d] of snow){
   const px=((u+(f.water-f.ice)*(.45+d)+1)%1)*w,py=(.31+v*.7)*h+sin(beat*.085+u*12)*d*4
   const r=.4+d*d*1.6
   ellipse(px,py,r,r,'#b4f4ff72')
  }
  for(const [u,v,d] of swarm){
   const px=x+u*w*(.41+.19*f.night)
   const py=y+(v-.28)*h*(.19+.36*f.night)+cos(beat*.1+v*35)*4
   const fade=Math.min(1,Math.max(0,(Math.hypot(px-x,py-y)/unit-60)/25))
   if(!fade)continue
   c.globalAlpha=(.25+.52*d)*fade
   swimmer(px,py,unit*(.095+.23*d),sin(beat*.075+u*13)*.29,beat+v*21,false)
  }
  c.globalAlpha=1
  for(let j=0;j<=pos*48;j++){
   const p=model.frame(mode,j/48)
   ellipse(p.x*w,p.y*h,2,2,'#ffe7a5')
  }
  const before=model.frame(mode,pos-.015),after=model.frame(mode,pos+.015)
  const pitch=Math.atan2(after.y-before.y,.045)*.87
  swimmer(x,y,unit,pitch+.055*sin(beat*.2),beat,true)
  if(el('icePhase').textContent!==f.phase)el('icePhase').textContent=f.phase
  slider.value=Math.round(pos*1000)
  slider.setAttribute('aria-valuetext',f.phase+', '+Math.round(pos*100)+'% of journey')
  const dest=model.landing(mode)
  patches.forEach((b,i)=>{
   b.classList.toggle('landed',pos===1&&model.names[i]===dest)
   b.setAttribute('aria-pressed',String(guess===model.names[i]))
  })
  const results=[
   'The krill moved right, but the ice moved faster. From the ice, the krill seemed to slide left.',
   'The krill dived and came back up under the same patch. The ice and water kept pace.',
   'The water carried the krill ahead of the ice, to a new patch.'
  ]
  const report=pos===1?((guess?guess===dest?'You called it! ':'You picked '+guess+'. ':'')+'Morning at '+dest+'. '+results[mode]):
   pos<.08?'Ice and water both move right. Water moves '+names[mode]+' the ice. Which patch will be overhead?':
   pos<.33?'As daylight fades, young krill leave the shelter of the ice and swim down.':
   pos<.73?'Night. Follow the gold trail. The camera rides the ice while the krill drifts with the water.':
   'Light returns. The krill swims back up toward the ice.'
  if(status.textContent!==report)status.textContent=report
  const label=raf?'Pause':pos===1?'Replay':'Play'
  if(play.textContent!==label)play.textContent=label
 }
 function stop(){
  cancelAnimationFrame(raf);raf=0;previous=0
  play.textContent=pos===1?'Replay':'Play'
 }
 function advance(now){
  if(!dialog.open||!raf)return stop()
  if(previous&&now-previous<32){raf=requestAnimationFrame(advance);return}
  if(previous)pos=Math.min(1,pos+(now-previous)/9500)
  previous=now
  if(pos===1)stop()
  else raf=requestAnimationFrame(advance)
  render()
 }
 function start(){
  stop()
  if(pos===1)pos=0
  raf=requestAnimationFrame(advance);render()
 }
 function reset(i){
  stop();mode=i;pos=0;guess=''
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
  render()
 }
 buttons.forEach((b,i)=>b.onclick=()=>reset(i))
 patches.forEach((b,i)=>b.onclick=()=>{
  guess=model.names[i];pos=0
  if(reduced){stop();pos=1;render()}else start()
 })
 slider.oninput=()=>{stop();pos=+slider.value/1000;render()}
 play.onclick=()=>raf?stop():start()
 el('iceEnd').onclick=()=>{stop();pos=1;render()}
 el('driftClose').onclick=()=>dialog.close()
 dialog.addEventListener('close',()=>{
  stop()
  if(location.hash==='#drift')history.replaceState(null,'','#'+shot()[0])
  if(!el('driftButton').hidden)el('driftButton').focus()
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 new ResizeObserver(()=>{if(dialog.open){resize();render()}}).observe(scene)
 function open(){
  setTour(false);history.replaceState(null,'','#drift')
  if(dialog.open)return
  dialog.showModal();dialog.scrollTop=0
  resize();reset(2)
 }
 el('driftButton').onclick=open
 return open
})()
