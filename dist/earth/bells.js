'use strict'
// Side view in square units. Angles are measured from the vertical.
const MoonBells = (() => {
 const n=1.34, rad=Math.PI/180, limit=Math.asin(1/n)/rad
 const lamp={x:80,y:344}, surface=184
 const bells=[
  {x:202,y:65,name:'High in the sky',note:523.25},
  {x:462,y:101,name:'Near the horizon',note:659.26},
  {x:500,y:313,name:'Under the waves',note:392}
 ]
 function ray(degrees){
  const a=degrees*rad, x=lamp.x+(lamp.y-surface)*Math.tan(a)
  const s=n*Math.sin(a)
  return {x,air:degrees>limit?null:Math.asin(Math.min(1,s))/rad,bounce:degrees}
 }
 function aim(degrees,i){
  const r=ray(degrees), bell=bells[i], wet=bell.y>surface
  // For the submerged bell the challenge requires *total* reflection.
  if(wet!==(r.air===null))return {hit:false,more:wet}
  const angle=(wet?r.bounce:r.air)*rad
  const dx=bell.x-r.x,dy=Math.abs(bell.y-surface)
  const offset=dx*Math.cos(angle)-dy*Math.sin(angle)
  return {hit:Math.abs(offset)<=18 && dx*Math.sin(angle)+dy*Math.cos(angle)>0,more:offset>0}
 }
 return {ray,aim,limit,bells,lamp,surface}
})()
if(typeof module!=='undefined')module.exports=MoonBells
if(typeof document!=='undefined')mountBells()
function mountBells(){
 const {ray,aim,bells,lamp,surface}=MoonBells
 const $=id=>document.getElementById(id), dial=$('tilt'), fire=$('fire')
 let step=0, audio, sound=false
 const notes=[]
 function chime(hz,delay=0){
  if(!sound)return
  const t=audio.currentTime+delay
  for(const [ratio,volume] of [[1,.12],[2.01,.036],[3.9,.012]]){
   const osc=audio.createOscillator(),env=audio.createGain()
   osc.frequency.value=hz*ratio
   env.gain.setValueAtTime(0,t)
   env.gain.linearRampToValueAtTime(volume,t+.012)
   env.gain.exponentialRampToValueAtTime(.00005,t+1.6/ratio)
   osc.connect(env).connect(audio.destination)
   osc.start(t);osc.stop(t+1.65/ratio)
  }
 }
 $('audio').onclick=async()=>{
  try{
   audio??=new (window.AudioContext||window.webkitAudioContext)()
   if(!sound)await audio.resume()
   sound=!sound
   $('audio').setAttribute('aria-pressed',String(sound))
   $('audio').textContent=sound?'Sound on':'Sound off'
   if(sound)chime(392)
   else {const old=audio;audio=null;await old.close()}
  }catch{sound=false;$('audio').textContent='Sound unavailable';$('audio').disabled=true}
 }
 function render(){
  const a=+dial.value,r=ray(a),mirror=r.air===null,done=step===bells.length
  const path=(angle,sign)=>'M'+r.x+' '+surface+'l'+(740*Math.sin(angle*Math.PI/180))+' '+(sign*740*Math.cos(angle*Math.PI/180))
  $('incoming').setAttribute('d','M'+lamp.x+' '+lamp.y+'L'+r.x+' '+surface)
  $('normal').setAttribute('transform','translate('+r.x+' '+surface+')')
  $('beam').setAttribute('d',mirror?path(a,1):path(r.air,-1))
  $('return').setAttribute('d',mirror?'':path(a,1))
  $('lamp').setAttribute('transform','translate('+lamp.x+' '+lamp.y+') rotate('+a+')')
  const state=mirror?'All reflected · '+a+'° back into water':'Split · '+r.air.toFixed(1)+'° into air'
  $('reading').textContent=state
  $('number').textContent=a+'°'
  $('minus').disabled=a===0
  $('plus').disabled=a===68
  const target=done?null:aim(a,step)
  const tip=done?'':target.hit?'On target! Ring the bell.':target.more?'Tilt farther right.':'Tilt back toward zero.'
  $('news').textContent=''
  $('hint').textContent=tip
  dial.setAttribute('aria-valuetext',a+' degrees. '+state+'. '+tip)
  $('task').textContent=done?'All three bells are ringing!':'Bell '+(step+1)+' of 3 · '+bells[step].name
  $('guide').textContent=[
   'Aim the bright ray through the water’s surface to reach 1.',
   'Reach 2 before the light runs out of sky. Try a bigger angle.',
   'Make the surface a mirror. Send the entire ray down to 3.',
   'Try 48° and then 49°. One degree shuts the door to the sky.'
  ][step]
  $('score').textContent=notes.map(n=>n+'°').join('  ·  ')
  fire.textContent=done?'Play again':'Ring bell '+(step+1)
  fire.classList.toggle('ready',done||target.hit)
  bells.forEach((b,i)=>{
   const node=$('bell'+i)
   node.setAttribute('transform','translate('+b.x+' '+b.y+')')
   node.setAttribute('class',i<step?'lit':i===step?'target':'waiting')
   node.querySelector('text').textContent=i<step?'✓':i+1
  })
 }
 function set(value){dial.value=value;render();$('news').textContent=dial.getAttribute('aria-valuetext')}
 dial.oninput=render
 $('minus').onclick=()=>set(+dial.value-1)
 $('plus').onclick=()=>set(+dial.value+1)
 $('sea').onclick=e=>{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('sea').getScreenCTM().inverse())
  if(p.y<=surface+24)set(Math.atan2(p.x-lamp.x,lamp.y-surface)*180/Math.PI)
  else if(p.y<lamp.y)set(Math.atan2(p.x-lamp.x,lamp.y-p.y)*180/Math.PI)
 }
 fire.onclick=()=>{
  if(step===3){step=0;notes.length=0;set(8)}
  else if(aim(+dial.value,step).hit){
   notes.push(+dial.value)
   chime(bells[step++].note)
   if(step===3)bells.forEach((b,i)=>chime(b.note,.38+.21*i))
   render()
  }else{
   $('news').textContent='Missed bell '+(step+1)+'. '+$('hint').textContent
   return
  }
  $('news').textContent=$('task').textContent+(step===3?' ':'. ')+$('guide').textContent
  if(step!==3)dial.focus({preventScroll:true})
 }
 render()
}
