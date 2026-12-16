'use strict'
const $=id=>document.getElementById(id)
const buttons=Array.from($('flowers').children)
const names=Flights.names
let state,flight
const lessons=[
 ['A secret in the petals','Remember the pattern beside the bee. Which of the three flowers below has the same marks?'],
 ['A change of color','Study the flower beside the bee. Hide its pattern, then find the same design on a different color.'],
 ['The shape of a smell','Gold dots mark scented spots. Which flower below has white spots in the same arrangement?']
]
const wins=[
 'A sunburst! Switch to Human view to see how completely the clue can disappear.',
 'Same pattern, new petals! Now try carrying a pattern from one sense to another.',
 'Three flights complete! In a real study, bumblebees learned where scent was placed and later chose a matching pattern by sight.'
]
function pattern(id,gold){
 let marks=''
 if(id===0){
  for(let i=0;i<10;i++){
   marks+='<g transform="rotate('+i*36+' 100 100)"><path d="M100 69 Q86 46 100 19 Q114 46 100 69Z" fill-opacity=".64"/><path d="M100 68 Q98 45 100 19 M99 61 Q88 49 86 34 M101 61 Q112 49 114 34" stroke="currentColor" stroke-width="2" fill="none"/></g>'
  }
 }else if(id===1){
  for(const radius of [43,68])marks+='<circle cx="100" cy="100" r="'+radius+'" fill="none" stroke="currentColor" stroke-width="7"/>'
 }else if(id===2){
  for(let i=0;i<5;i++)marks+='<g transform="rotate('+i*72+' 100 100)"><ellipse cx="100" cy="43" rx="13" ry="17"/><circle cx="80" cy="54" r="4"/><circle cx="120" cy="54" r="4"/></g>'
 }else{
  for(const [x,y] of Flights.dots(id)){
   marks+='<circle cx="'+x+'" cy="'+y+'" r="6.4"/>'
   if(gold)marks+='<circle cx="'+x+'" cy="'+y+'" r="10" fill="none" stroke="#ffdc67" stroke-opacity=".65"/>'
  }
 }
 const ink=gold?'#ffe569':id>=3?'#fffef7':'#9bfaff'
 return '<svg viewBox="0 0 200 200" aria-hidden="true" style="color:'+ink+'"><g fill="currentColor" style="filter:drop-shadow(0 0 2px #160932) drop-shadow(0 0 4px '+ink+')">'+marks+'</g></svg>'
}
function flower(id,sample,angle){
 const yellow=state.stage===1&&sample
 return '<span class="bloom" style="transform:rotate('+angle+'deg)"><img alt="" src="'+(yellow?'bloom':'violet')+'.webp" draggable="false">'+pattern(id,sample&&state.stage===2)+'</span>'
}
function display(){
 const {uv,stage,target,done,covered,choices,miss}=state
 const memory=stage===1&&!done
 const revealed=uv&&(!memory||covered)
 $('board').classList.toggle('covered',memory&&covered)
 $('board').classList.toggle('plain',!revealed)
 $('visible').setAttribute('aria-pressed',String(!uv))
 $('uv').setAttribute('aria-pressed',String(uv))
 $('lenses').hidden=stage===2||memory
 $('peek').hidden=!memory
 $('peek').textContent=covered?'Peek again':'Hide pattern & choose'
 $('key').textContent=stage===2?'Gold is a scent map. No perfume comes from the screen.':'Ice blue marks UV reflection. The sample is a map.'
 $('sample').setAttribute('aria-label',memory&&covered?'Pattern hidden':(stage===2?'Scent map shows ':'Reference UV map shows ')+names[target])
 buttons.forEach((b,i)=>{
  const correct=done&&choices[i]===target,wrong=miss.includes(i)
  b.classList.toggle('hit',correct)
  b.classList.toggle('miss',wrong)
  b.dataset.label=correct?'✓':wrong?'×':i+1
  b.setAttribute('aria-label','Flower '+(i+1)+', '+(revealed?names[choices[i]]:'violet petals')+(correct?', match':wrong?', tried':''))
  b.setAttribute('aria-disabled',String(done))
 })
 $('next').hidden=!done
 $('next').textContent=stage===2?'Fly again':'Next flight →'
}
function hint(){
 if(state.done)return !state.uv?'Same petals. The UV clues have disappeared.':wins[state.stage]
 if(state.stage===1&&!state.covered)return 'Take your time. Then hide the pattern to make your choice.'
 if(!state.uv)return 'All three look alike. Turn on the UV map to reveal their patterns.'
 return state.stage===2?'Each flower has twelve spots. Look at the spaces between them.':'Choose a flower below the bee.'
}
function begin(stage){
 flight?.cancel()
 state=Flights.make(stage)
 $('title').textContent=lessons[stage][0]
 $('task').textContent=lessons[stage][1]
 $('progress').textContent='Bumblebee  ·  Flight '+(stage+1)+' of 3'
 $('sample').innerHTML=flower(state.target,true,0)
 buttons.forEach((b,i)=>b.innerHTML=flower(state.choices[i],false,[-12,10,24][i]))
 display()
 $('message').textContent=hint()
}
function land(b){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!$('bee').animate)return
 const from=$('bee').getBoundingClientRect(),to=b.firstElementChild.getBoundingClientRect()
 const x=to.x+to.width*.42-from.x-from.width*.5,y=to.y+to.height*.23-from.y-from.height*.5
 flight=$('bee').animate([
  {transform:'none'},{transform:'translate('+x*.6+'px,'+y*.25+'px) scale(.84) rotate(-12deg)'},
  {transform:'translate('+x+'px,'+y+'px) scale(.57) rotate(15deg)',offset:.53},
  {transform:'translate('+x+'px,'+y+'px) scale(.57) rotate(10deg)',offset:.69},{transform:'none'}
 ],{duration:1650,easing:'ease-in-out'})
}
function choose(i){
 if(state.done)return
 if(!state.uv||state.stage===1&&!state.covered){
  $('message').textContent=hint()
  $(state.stage===1&&!state.covered?'peek':'uv').focus()
  return
 }
 state=Flights.match(state,i)
 display()
 if(state.done){
  land(buttons[i])
  $('message').textContent=wins[state.stage]
  $('next').focus({preventScroll:true})
 }else{
  $('message').textContent='That one has '+names[state.choices[i]]+'. '+['Look for lines spreading out from the middle.','Try another, or peek at the gold flower again.','Compare how the dots are grouped.'][state.stage]
 }
}
for(const id of ['visible','uv'])$(id).onclick=()=>{
 state.uv=id==='uv';display();$('message').textContent=hint()
}
$('peek').onclick=()=>{
 state.covered=!state.covered
 state.uv=true
 display()
 $('message').textContent=hint()
 if(state.covered)buttons[0].focus({preventScroll:true})
}
buttons.forEach((b,i)=>b.onclick=()=>choose(i))
$('next').onclick=()=>{
 begin((state.stage+1)%3)
 $('title').focus({preventScroll:true})
 $('meadow').scrollIntoView({block:'start'})
}
begin(0)
