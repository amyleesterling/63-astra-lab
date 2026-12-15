'use strict'
const openSeed=(()=>{
 const el=id=>document.getElementById(id)
 const modal=el('seed'),slider=el('flightTime'),play=el('flightPlay')
 const choices=[el('quetzalFly'),el('bellFly')]
 const attr=(node,values)=>{for(const [k,v] of Object.entries(values))node.setAttribute(k,v)}
 function svg(parent,tag,attrs){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
  attr(node,attrs);el(parent).append(node);return node
 }
 const moves=(node,v)=>node.setAttribute('transform',v)
 const translate=(x,y)=>'translate('+x+' '+y+')'
 const names=['Quetzal','Bellbird']
 const tracks=[],pits=[],visited=[false,false]
 let bird=0,pos=0,raf=0,previous=0,finished=false
 const plumes=[0,1].map(()=>svg('plumes','path',{}))
 const feathers=Array.from({length:8},()=>svg('wing','path',{}))
 for(let i=0;i<2;i++){
  const end=SeedRoute.frame(i,1)
  tracks.push(svg('tracks','path',{stroke:i?'#fff2a6':'#9affde'}))
  pits.push(svg('landings','use',{href:'#pit',x:end.seedX,y:end.seedY}))
 }
 for(let i=0;i<20;i++){
  const x=10+i*14,y=314-.30*x+.00047*x*x
  svg('leaves','use',{href:'#seedLeaf',transform:translate(x,y)+' rotate('+(i%3?73:145)+') scale('+(1-i/26)+')',opacity:.86})
  const right=i%2
  svg('nearLeaves','use',{href:'#seedLeaf',transform:translate(right?1040-i*6:i*9,519)+' scale('+(right?-1:1)+' 1) rotate('+(-i*37%65)+') scale('+(2.9-i*.1)+')',opacity:.64})
 }
 function drawBird(f){
  const {x,y,arc,flight,fall}=f
  const beat=Math.sin(flight*Math.PI*14)
  moves(el('bird'),translate(x,y)+' rotate('+(-14*Math.sin(2*Math.PI*flight))+') scale('+(1+.22*arc)+')')
  moves(el('headBird'),'rotate('+(fall?Math.sin(fall*Math.PI)*12:0)+')')
  el('feet').style.display=arc>.08?'none':''
  el('wattles').style.display=bird?'':'none'
  attr(el('breast'),{fill:bird?'#bb632c':'#fc3045'})
  attr(el('mantle'),{fill:bird?'#824326':'url(#crest)'})
  attr(el('bill'),{fill:bird?'#141d22':'#ffdc6c'})
  attr(el('crown'),{fill:bird?'#fffdf4':'url(#crest)',d:bird?'M-5 -8C4 -42 36 -43 37 -18Q29 0 8 2Z':'M0 -11L-3 -30L3 -27L0 -35Q34 -44 37 -18Q26 4 0 -11Z'})
  el('plumes').style.display=bird?'none':''
  plumes.forEach((p,i)=>{
   const dx=86+91*arc+13*i,dy=123-116*arc+12*i
   attr(p,{d:'M-31 7 Q-84 23 '+(-dx)+' '+(dy+beat*arc*11),stroke:i?'#018f80':'#41eabb'})
  })
  // The outer flight feathers fan out on each downstroke and fold for landing.
  feathers.forEach((p,i)=>{
   const reach=51-2*i+arc*26
   const angle=-14+i*2+arc*(45+beat*57+i*4)
   attr(p,{transform:'rotate('+angle+')',d:'M1 -10 Q-26 -22 '+(-reach)+' 1 Q-35 10 1 5Z',
    fill:bird?['#522d27','#89482c','#ae5a2b'][i%3]:['#032f47','#035568','#087570','#0c9582'][i%4],stroke:bird?'#502a20':'#013444','stroke-width':.8})
  })
 }
 function trail(i,until){
  const pts=[]
  for(let k=0;k<=80;k++){
   const f=SeedRoute.frame(i,Math.min(until,k/80))
   pts.push(f.seedX+' '+f.seedY)
   if(k/80>=until)break
  }
  return 'M'+pts.join(' L')
 }
 function draw(t){
  pos=Math.max(0,Math.min(1,t))
  slider.value=Math.round(1000*pos)
  const f=SeedRoute.frame(bird,pos)
  drawBird(f)
  moves(el('flyingPit'),translate(f.seedX,f.seedY)+' scale('+(1-.36*f.inside)+')')
  const landed=f.phase==='landed'
  if(landed)visited[bird]=true
  choices.forEach((button,i)=>{
   button.classList.toggle('seen',visited[i])
   button.setAttribute('aria-pressed',String(i===bird))
   button.setAttribute('aria-label','Fly with '+names[i]+(visited[i]?', completed':''))
   attr(tracks[i],{d:trail(i,i===bird?pos:1),opacity:i===bird?1:visited[i]?.8:0})
   attr(pits[i],{opacity:i!==bird&&visited[i]?1:0})
  })
  el('sprouts').style.display=finished&&landed?'':'none'
  if(!reduced)moves(el('nearLeaves'),translate(10*Math.sin(pos*5),4*f.arc))
  const phase={start:'Fruit tree',flight:'In flight',perch:bird?'Song perch':'Shaded perch',fall:'Seed falling',landed:bird?'Canopy gap':'Shade'}[f.phase]
  el('flightStage').textContent=names[bird]+' · '+phase
  el('flightDesc').textContent=names[bird]+' · '+phase+'. Shaded tree on the left, open canopy on the right. Gold marks the seed.'
  slider.setAttribute('aria-valuetext',Math.round(pos*100)+'%, '+phase)
  play.textContent=raf?'Pause':pos===1?'Replay':'Play'
  const both=visited.every(Boolean)
  el('prediction').hidden=!both||finished
  el('outcome').hidden=!finished
  const note=landed?(bird?'A male three-wattled bellbird sings from an exposed branch. His seed falls into a sunlit opening.':'Our resplendent quetzal leaves a seed in the shade. Quetzals and three other species together left most seeds within 20 meters of the parent tree.')+(both?'':' Now try the '+names[1-bird].toLowerCase()+'.'):
   pos===0?'Pick a bird to fly, or slide through the journey at your own pace. These are imagined flights.':
   'The bird swallows the fruit whole. The gold dot lets you follow the seed inside. The bird can bring it back up after digesting the flesh.'
  if(el('discovery').textContent!==note)el('discovery').textContent=note
 }
 function stop(){
  cancelAnimationFrame(raf);raf=0;previous=0
  play.textContent=pos===1?'Replay':'Play'
 }
 function tick(now){
  const t=pos+(previous?Math.min(80,now-previous)/4100:0)
  previous=now
  if(t>=1)stop()
  else raf=requestAnimationFrame(tick)
  draw(t)
 }
 function run(){
  if(pos===1)draw(0)
  raf=requestAnimationFrame(tick)
  play.textContent='Pause'
 }
 choices.forEach((b,i)=>b.onclick=()=>{
  stop();bird=i;draw(reduced?1:0)
  if(!reduced)run()
 })
 slider.oninput=()=>{stop();draw(+slider.value/1000)}
 play.onclick=()=>raf?stop():run()
 el('flightEnd').onclick=()=>{stop();draw(1)}
 function answer(bell){
  stop();finished=true;draw(1)
  el('verdict').textContent=(bell?'You found it! ':'A surprise in the clearing! ')+'A larger share of bellbird seeds made it to living seedlings after a year. Fewer seedlings died from fungi in the gaps. A place to sing can shape where a forest grows.'
  el('verdict').tabIndex=-1;el('verdict').focus()
 }
 el('nearGuess').onclick=()=>answer(false)
 el('farGuess').onclick=()=>answer(true)
 function reset(){
  stop();bird=0;visited.fill(false);finished=false;draw(0)
  modal.scrollTop=0
 }
 el('seedReset').onclick=()=>{reset();choices[0].focus()}
 el('seedClose').onclick=()=>modal.close()
 modal.addEventListener('close',()=>{
  stop()
  if(location.hash==='#seed')history.replaceState(null,'','#'+shot()[0])
  el('seedButton').focus()
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 function open(){
  if(modal.open)return
  setTour(false)
  history.replaceState(null,'','#seed')
  modal.showModal();reset()
 }
 el('seedButton').onclick=open
 return open
})()
