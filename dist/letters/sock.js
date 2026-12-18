'use strict'
// Keep the target drawn at every position. Its visibility is up to the reader.
function sockLayout(right,value){
 const dir=right?1:-1,star=right?60:740,distance=120+.56*value
 const x=star+dir*distance,y=96+.08*distance
 const scale=Math.min(1,distance/240)
 const gap=20*scale
 return {star,x,y,scale,line:'M0 '+y+'H'+(x-gap)+'M'+(x+gap)+' '+y+'H800'}
}
if(typeof module!=='undefined')module.exports=sockLayout
const openSock=typeof document==='undefined'?null:(()=>{
 const el=id=>document.getElementById('sock'+id)
 const box=el('Lab'),range=el('Range'),move=el('Move'),thread=el('Thread')
 let right=true,broken=false,frame=0,prev=0,pos=560,dir=1
 let seed=501
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 el('Dust').innerHTML=Array.from({length:115},(_,i)=>{
  const x=rand()*800,y=i<85?rand()*60:188+rand()*30
  return '<circle cx="'+x+'" cy="'+y+'" r="'+(.5+rand()*2)+'" fill="'+(i%3?'#e2f7ff':'#ffe9ac')+'" opacity="'+(.22+rand()*.78)+'"/>'
 }).join('')
 el('Houses').innerHTML=Array.from({length:15},(_,i)=>'<use href="#sockHouse" transform="translate('+i*58+' '+(251+rand()*44)+') scale('+(.65+rand()*.24)+')" color="'+(i%3?'#ffc779':'#94ddeb')+'"/>').join('')
 function place(){
  const {star,x,y,scale,line}=sockLayout(right,pos)
  el('Mark').setAttribute('transform','translate('+star+' 96)')
  el('Wool').setAttribute('transform','translate('+x+' '+y+') scale('+scale+')')
  el('Line').setAttribute('d',line)
  range.value=Math.round(pos)
  range.setAttribute('aria-valuetext',Math.round(pos/10)+'% of the way from near to far')
 }
 function halt(){
  cancelAnimationFrame(frame);frame=0;prev=0;move.textContent='Drift'
 }
 function step(now){
  if(!box.open)return halt()
  if(prev)pos+=dir*Math.min(100,now-prev)/14
  prev=now
  if((pos>=1000&&dir>0)||(pos<=0&&dir<0)){
   pos=pos>=1000?1000:0;dir*=-1
   if(pos===0){halt();place();return}
  }
  place();frame=requestAnimationFrame(step)
 }
 function update(){
  halt()
  el('Left').setAttribute('aria-pressed',String(!right))
  el('Right').setAttribute('aria-pressed',String(right))
  range.dir=right?'ltr':'rtl'
  el('Guide').textContent='Close your '+(right?'left':'right')+' eye. Look only at the black dot in the white star. Press Drift or move the slider slowly. Press Hold if the sock or gap vanishes.'
  el('Wool').setAttribute('visibility',broken?'hidden':'visible')
  el('Line').setAttribute('visibility',broken?'visible':'hidden')
  el('Desc').textContent='A white star on the '+(right?'left':'right')+' above a sleeping town. '+(broken?'A yellow thread has a gap where the sock was.':'A gold sock with red stripes floats '+(right?'right':'left')+' of the star.')
  thread.textContent=broken?'Try sock':'Try thread'
  thread.setAttribute('aria-pressed',String(broken))
  el('Hint').textContent=broken?'Does the thread look whole? Open both eyes to check. Switch back to the sock without moving your head.':'Still see it? Try moving a little closer or turning your phone sideways. Once it vanishes, try the thread at that same spot.'
  place()
 }
 function choose(side){right=side;update()}
 el('Right').onclick=()=>choose(true)
 el('Left').onclick=()=>choose(false)
 thread.onclick=()=>{broken=!broken;update()}
 range.oninput=()=>{halt();pos=+range.value;dir=pos>=1000?-1:1;place()}
 move.onclick=()=>{
  if(frame)return halt()
  if(pos===1000)dir=-1
  if(pos===0)dir=1
  move.textContent='Hold';frame=requestAnimationFrame(step)
 }
 el('Reply').ontoggle=()=>{if(el('Reply').open){halt();el('Reply').scrollIntoView({block:'nearest'})}}
 el('Close').onclick=()=>box.close()
 box.onclose=()=>{
  halt()
  if(location.hash==='#sock')history.replaceState(null,'','#eyes')
  if(location.hash==='#eyes')el('Button').focus({preventScroll:true})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
 return ()=>{
  pos=560;dir=1;broken=false;el('Reply').open=false;choose(true)
  box.showModal();box.scrollTop=0;el('Close').focus({preventScroll:true})
 }
})()
