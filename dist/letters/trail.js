'use strict'
const openTrail=(()=>{
 const get=id=>document.getElementById(id)
 const modal=get('trail'),stage=get('mudStage'),slider=get('mudTime'),play=get('mudPlay'),only=get('mudOnly')
 const fly=get('mudFly'),hop=get('mudHop'),prompt=get('mudPrompt'),ask=get('mudAsk')
 let state,route,time,bare,raf=0,then=0
 const layer=name=>get('mud-'+name)
 const show=(name,on)=>layer(name).style.display=on?'':'none'
 function pause(){
  cancelAnimationFrame(raf);raf=then=0
  play.textContent=time===1?'Replay':'Play'
  stage.classList.remove('playing')
 }
 function paint(){
  const end=state.phase==='end'
  const f=PipTrail.frame(route,time)
  show('pip',!bare&&!end);show('walk',!f.air);show('fly',f.air)
  show('witness',end);show('snail',end);show('shadow',!bare&&!end)
  layer('pip').setAttribute('transform','translate('+f.x+' '+f.y+') rotate('+f.tilt+')')
  layer('shadow').setAttribute('transform','translate('+f.x+' '+(f.x>525?281:340)+')')
  layer('shadow').setAttribute('opacity',Math.max(0,.21-(277-f.y)*.0017))
  PipTrail.steps.forEach((_,i)=>show('step'+i,i<f.prints))
  slider.value=Math.round(time*1000)
  const count=f.prints+' of 4 prints'
  const what=end?'Bea waves to Pip as a snail waits on the stone in a tiny helmet.':
   bare?'Four bird prints end beside a stone. The rest of the mud is smooth.':
   time<=.5?'Pip steps through mud.':route==='fly'?'Pip flies over the stone.':'Pip hops onto the stone.'
  slider.setAttribute('aria-valuetext',count+', '+what)
  stage.setAttribute('aria-label',what+' '+count+'.')
  only.setAttribute('aria-pressed',String(bare))
  only.textContent=bare?'Show Pip':'Just mud'
  play.textContent=raf?'Pause':time===1?'Replay':'Play'
 }
 function say(message){
  prompt.textContent=message
 }
 function panels(){
  const end=state.phase==='end'
  get('mudGuess').hidden=state.phase!=='guess'
  ask.hidden=state.phase!=='ask'
  get('mudEnding').hidden=!end
  get('mudChoices').hidden=end||state.phase==='ask'
  slider.parentElement.hidden=get('mudChoices').hidden||!route
  for(const [id,el,label] of [['fly',fly,'Fly away'],['hop',hop,'Hop onto stone']]){
   el.setAttribute('aria-pressed',String(route===id))
   el.textContent=(state.seen.includes(id)?'✓ ':'')+label
  }
  play.disabled=only.disabled=slider.disabled=!route
 }
 function complete(){
  pause()
  state=PipTrail.finish(state,route)
  panels()
  say(state.phase==='guess'?'Both trips left the same four marks. What can Bea tell from the mud alone?':
    route==='fly'?'Up goes Pip! The mud keeps four prints. Could a bird do that without flying? Try the stone.':
    'Four prints, then a hop onto dry stone. Try flying. Will the mud tell a different story?')
 }
 function drawAt(t){
  time=Math.min(1,t)
  if(time===1)complete()
  paint()
 }
 function tick(now){
  const dt=then?Math.min(now-then,100):0
  then=now
  raf=requestAnimationFrame(tick)
  drawAt(time+dt/3600)
 }
 function run(){
  pause();bare=false
  if(time===1)time=0
  stage.classList.add('playing')
  raf=requestAnimationFrame(tick)
  paint()
 }
 function choose(next){
  pause();route=next;time=0;bare=false
  panels()
  say('Watch Pip’s feet. Count the marks the mud keeps.')
  if(stopped)drawAt(1)
  else run()
 }
 function reset(){
  pause();time=1;state=PipTrail.start();route=null;bare=true
  panels();paint()
  say('“The mud ran out of Pip,” said Bea. Try both ways he might have left. What stays the same?')
  modal.scrollTop=0
 }
 fly.onclick=()=>choose('fly')
 hop.onclick=()=>choose('hop')
 play.onclick=()=>{if(raf)pause();else run()}
 slider.oninput=()=>{
  pause();bare=false
  drawAt(Number(slider.value)/1000)
 }
 only.onclick=()=>{
  pause()
  if(!bare&&time<1)drawAt(1)
  bare=!bare;paint()
 }
 get('mudProof').onclick=()=>{
  pause();time=1;bare=true;paint()
  say('He did fly in Bea’s story! But a hop left the same marks. Which part can you point to in the mud?')
 }
 get('mudFact').onclick=()=>{
  pause();time=1;bare=true
  state=PipTrail.choose(state,'prints')
  panels();paint()
  say('Exactly. The prints stop. The mud can’t tell us why. “I know someone who was there,” said Bea.')
  ask.focus()
 }
 ask.onclick=()=>{
  pause();time=1;bare=false;state.phase='end';panels();paint()
  say('“I flew!” said Pip. “For a moment I could see the tops of all the flowers.” The snail buckled his helmet. “I’ve only ever seen the bottoms.”')
  get('mudAgain').focus({preventScroll:true})
 }
 get('mudAgain').onclick=()=>{reset();fly.focus()}
 get('mudReturn').onclick=get('trailClose').onclick=()=>modal.close()
 modal.addEventListener('close',()=>{
  pause();stage.replaceChildren()
  if(location.hash==='#tracks')history.replaceState(null,'','#yesterday')
  if(location.hash==='#yesterday')get('trailButton').focus({preventScroll:true})
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&modal.open)pause()})
 function open(){
  stop()
  stage.innerHTML=picture('mudbank')
  stage.firstElementChild.setAttribute('viewBox','0 0 800 450')
  modal.showModal();reset();fly.focus({preventScroll:true})
 }
 get('trailButton').onclick=open
 return open
})()
