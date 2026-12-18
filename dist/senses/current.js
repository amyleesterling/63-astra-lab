'use strict'
const sphere = {
  voltage(x,d,k){ return 100*k*d/Math.pow(x*x+d*d,1.5) },
  width(d){ return 2*d*Math.sqrt(Math.cbrt(4)-1) },
  field(x,y,k){
    const r2=x*x+y*y, f=k/Math.pow(r2,1.5)
    return [3*x*y*f/r2,1+f*(3*y*y/r2-1)]
  }
}
if(typeof module!=='undefined') module.exports=sphere
else {
 const el=id=>document.getElementById(id), pool=el('pool'), along=el('along'), away=el('away')
 const choices=[...document.querySelectorAll('[data-k]')]
 const center=i=>104+i*40, R=22, skin=220
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const profile=(i,d,k)=>seq(265,j=>(j?'L':'M')+(56+j*2)+' '+(425-2.2*gain*sphere.voltage((56+j*2-center(i))/R,d,k)).toFixed(2))
 let k=1, goal=null, round=0, solved=false, gain=1, reveals=0, revealed=false
 el('dust').innerHTML=seq(130,i=>'<circle cx="'+(i*137%640)+'" cy="'+(i*i*71%325)+'" r="'+(.5+i%4*.38)+'" opacity="'+(.08+i%6*.06)+'"/>')
 el('ribs').innerHTML=seq(44,i=>'<path d="M'+(133+9*i)+' 263l18 '+(46-i*.7+5*Math.sin(i*.44))+'"/>')
 function render(){
   const i=+along.value,d=+away.value,x=center(i),y=skin-d*R
   const color=k===1?'#85fff0':k===0?'#bedbf4':'#d7adff'
   el('where').textContent='Spot '+i+' of 9'
   el('gap').textContent=d+' radii'
   el('ball').setAttribute('transform','translate('+x+' '+y+')')
   el('ball').style.color=color
   el('glass').style.color=color
   el('field').innerHTML=seq(40*14,j=>{
     const a=8+j%40*16,b=7+Math.floor(j/40)*15
     if(Math.hypot(a-x,b-y)<R+5)return ''
     const [u,v]=sphere.field((a-x)/R,(b-y)/R,k),m=Math.hypot(u,v)
     const l=Math.min(6,4*m)/m
     return '<path opacity="'+Math.min(.94,.38*m)+'" d="M'+(a-u*l)+' '+(b-v*l)+'l'+2*u*l+' '+2*v*l+'"/>'
   })
   el('dots').innerHTML=seq(37,j=>{
     const a=104+j*10,t=Math.sqrt(Math.abs(sphere.voltage((a-x)/R,d,k))/25)
     return '<circle cx="'+a+'" cy="220" r="'+(3+12*t)+'" fill="'+color+'" filter="url(#fog)" opacity="'+t+'"/><circle cx="'+a+'" cy="220" r="'+(1.6+3.3*t)+'" fill="'+color+'" opacity="'+(.38+t)+'"/>'
   })
   const largest=Math.max(Math.abs(sphere.voltage(0,d,k)),goal?Math.abs(sphere.voltage(0,goal[1],goal[2])):0)
   gain=goal&&largest<=3?8:goal&&largest<=6?4:1
   el('axis').textContent='Voltage change ×'+gain
   el('target').setAttribute('d',goal?profile(...goal):'')
   const curve=profile(i,d,k)
   el('trace').setAttribute('d',curve)
   el('trace').setAttribute('stroke',color)
   el('wash').setAttribute('d',curve+'L584 425H56Z')
   el('wash').setAttribute('fill',color)
   choices.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===k))
   el('numbers').textContent=k?'Peak '+(k>0?'+':'')+sphere.voltage(0,d,k).toFixed(2)+' model units · Width '+sphere.width(d).toFixed(1)+' radii':'No change anywhere · Peak 0'
   let hint='Try “Like water” to make the sphere electrically invisible.'
   if(goal){
     const [spot,dist,material]=goal
     const clue=material>0?'hump':'dip'
     hint='Mystery '+round+' of 3 · '
     if(solved) hint+=(revealed?'Revealed. ':'Solved! ')+(round===3?'Three mysteries complete.':'Try the next sphere.')
     else if(i!==spot)hint+='Match the gold '+clue+'. Move toward the '+(i<spot?'tail.':'head.')
     else if(k!==material)hint+='Right spot! Which material makes a '+clue+'?'
     else if(d!==dist)hint+='Right material! Make your curve '+(d<dist?'wider by moving away.':'narrower by coming closer.')
     else {
       solved=true
       hint+=(revealed?'Revealed · ':'Found it! ')+(material>0?'Metal':'Insulator')+' at spot '+spot+', '+dist+' radii away. '+(round===3?(reveals?'Finished with '+reveals+' revealed.':'All three solved!'):'')
       el('hunt').textContent=round===3?'Play again':'Next mystery'
     }
   } else if(k===0)hint='Perfect camouflage. The water and sphere conduct equally well.'
   else if(k<0)hint='The dip flips into a hump if you switch to metal at this same spot.'
   else if(d>=6)hint='Farther away, the clue spreads out and gets faint. Try bringing it close.'
   el('hint').textContent=hint
 }
 function challenge(next){
   if(next<2) reveals=0
   revealed=false
   round=next
   solved=false
   goal=null
   if(next){
     const pick=n=>Math.floor(Math.random()*n)
     const i=1+(+along.value+pick(8))%9
     goal=[i,next===1?2:next===2?4:5+pick(3),next===1?1:next===2?-.5:pick(2)?1:-.5]
     away.value=next===1?5:2
     k=next===1?1:next===2?1:0
   }else {along.value=4;away.value=3;k=1}
   el('key').hidden=!goal
   el('hunt').textContent=goal?'Show answer':'Hide a sphere'
   render()
 }
 el('hunt').onclick=()=>{
   if(!goal||solved)return challenge(round%3+1)
   revealed=true;reveals++
   along.value=goal[0];away.value=goal[1];k=goal[2];render()

 }
 el('reset').onclick=()=>challenge(0)
 choices.forEach(b=>b.onclick=()=>{k=+b.dataset.k;render()})
 along.oninput=away.oninput=render
 function move(e){
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(pool.getScreenCTM().inverse())
   along.value=Math.round((p.x-104)/40)
   away.value=Math.round((skin-p.y)/R)
   render()
 }
 pool.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(pool.getScreenCTM().inverse())
   if(p.y>skin)return
   pool.setPointerCapture(e.pointerId);move(e)
 }
 pool.onpointermove=e=>{if(pool.hasPointerCapture(e.pointerId))move(e)}
 render()
}
