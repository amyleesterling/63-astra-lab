'use strict'
;(()=>{
 const $=id=>document.getElementById(id)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const gold='#ffdf98',ice='#85f8ff'
 const buttons=[],meters=[],views=[...$('compare').children]
 let rotation=0,trials=Rain.game(),round=0,stage='big',mode='both'
 let seed=991
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 // Angle zero points to the top of the web.
 function point(i,r){
  const a=i*Math.PI/4
  return [300+r*Math.sin(a),300-r*Math.cos(a)].map(x=>+x.toFixed(2))
 }
 const circle=([x,y],r,fill,alpha=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${alpha}"/>`
 const stroke=(d,c,w,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`
 function weave(){
  let art=`<defs>
   <radialGradient id="night" cx=".38" cy=".34" r=".7"><stop stop-color="#164e6a"/><stop offset=".48" stop-color="#0a2949"/><stop offset=".78" stop-color="#171535"/><stop offset="1" stop-color="#020c1a"/></radialGradient>
   <radialGradient id="mist"><stop stop-color="#a9f8ff" stop-opacity=".58"/><stop offset="1" stop-color="#4bcfff" stop-opacity="0"/></radialGradient>
   <radialGradient id="dew" cx=".32" cy=".22" r=".8"><stop stop-color="#fff"/><stop offset=".18" stop-color="#baf5ff"/><stop offset=".43" stop-color="#19496c"/><stop offset=".78" stop-color="#4482ad"/><stop offset="1" stop-color="#d6ffff"/></radialGradient>
   <radialGradient id="shell" cx=".33" cy=".23" r=".8"><stop stop-color="#ba7455"/><stop offset=".35" stop-color="#81403f"/><stop offset=".75" stop-color="#361e38"/><stop offset="1" stop-color="#15142d"/></radialGradient>
   <linearGradient id="band"><stop stop-color="#df8541"/><stop offset=".45" stop-color="#fff3be"/><stop offset="1" stop-color="#bd6740"/></linearGradient>
  </defs><rect width="600" height="600" fill="url(#night)"/>`
  for(let i=0;i<100;i++){
   const p=point(rand()*8,100+rand()*230)
   art+=circle(p,8+rand()*45,'url(#mist)',rand()*.34)
   if(i%4===0)art+=circle(p,2+rand()*14,i%3?'#94f6f9':'#ffdca3',.09)
  }
  for(let i=0;i<220;i++)art+=circle(point(rand()*8,85+rand()*225),.3+rand()*1.4,i%4?'#adfaff':gold,.15+rand()*.65)
  const spokes=Array.from({length:32},(_,i)=>i/4+(i%4?rand()*.065-.032:0))
  spokes.forEach((s,i)=>{art+=stroke('M300 300L'+point(s,318),i%4?'#99cde4':'#d6ffff',i%4?.8:1.8,i%4?.46:.74)})
  for(let ring=0;ring<17;ring++){
   const r=55+ring*13
   const knots=spokes.map((s,i)=>point(s,r+Math.sin(i*.59+ring*.28)*4+rand()*3))
   let d='M'+knots[0]
   knots.forEach((p,i)=>{
    const next=knots[(i+1)%32]
    const ctrl=p.map((x,j)=>300+((x+next[j])/2-300)*(.95+.03*rand()))
    d+='Q'+ctrl+' '+next
    if(rand()<.17)art+=circle(p,1+rand()**3*4,'url(#dew)',.86)
   })
   art+=stroke(d,ring%3?'#abdfec':'#e1f6ff',.85+rand()*.45,.35+rand()*.35)
  }
  art+='<g id="routes"></g><g id="feet"></g>'
  // Four pairs of jointed legs, each ending on one of the numbered spokes.
  let body=''
  for(let i=0;i<8;i++){
   const side=i<4?1:-1, j=i<4?i:7-i
   const leg='M'+[300+side*10,280+j*9]+' L'+[300+side*(28+j*3),260+j*21]+' L'+point(i+.5+side*(j<2?-.13:.13),69)+' L'+point(i+.5,90)
   body+=stroke(leg,'#081121',8)+stroke(leg,'#a45b44',4.5)+stroke(leg,gold,1.6)
   body+=circle(point(i+.5+side*(j<2?-.13:.13),69),3.3,'url(#band)')
  }
  body+=`<g stroke="#ffce88" stroke-width="1.5" fill="url(#shell)">
   <ellipse cx="300" cy="282" rx="17" ry="20"/>
   <path d="M300 292C260 290 269 349 300 353C331 349 340 290 300 292Z"/>
   </g><g fill="url(#band)">
   <path d="M277 299Q300 313 323 299L325 306Q300 320 275 306Z M276 317Q300 332 324 317L321 325Q300 341 279 325Z"/>
   <path d="M300 294Q307 312 300 346Q293 312 300 294Z"/>
   </g>`
  for(const side of [-1,1])for(let i=0;i<2;i++)body+=circle([300+side*(5+i*7),275+i*4],4-i,'#021323')+circle([299+side*(5+i*7),274+i*4],1.7-i*.4,'#fff')
  $('silk').innerHTML=art+'<g transform="rotate(-22.5 300 300)">'+body+'</g>'
 }
 function routes(){
  const t=trials[round]
  let out=''
  const sources=[]
  if(stage!=='big'&&mode!=='residual')sources.push([t.big,gold])
  if(stage==='found'&&mode!=='heavy')sources.push([t.small,ice])
  for(const [sector,color] of sources){
   const start=point(sector,215),foot=point(sector,90),r=sector===t.big?13:9
   out+=stroke('M'+start+'L'+foot,color,11,.25)+stroke('M'+start+'L'+foot,color,3)
   out+=circle(start,r+3,color)+circle(start,r,'url(#dew)')
   if(!reduced.matches)out+=`<circle fill="${color}" r="7" opacity="0">
    <animateMotion path="M${start}L${foot}" begin="indefinite" dur="1.4s" repeatCount="2"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.85;1" begin="indefinite" dur="1.4s" repeatCount="2"/></circle>`
  }
  $('routes').innerHTML=out
  $('routes').querySelectorAll('animateMotion,animate').forEach(a=>a.beginElement?.())
 }
 function render(message){
  const t=trials[round], values=t[mode],done=stage==='found'
  $('round').textContent='Orb weaver   /   Shower '+(round+1)+' of 3'
  $('task').textContent={
   big:'Two drops struck the web together. Tap the numbered strand where the bigger drop landed.',
   subtract:'One drop shakes several strands. Take away its whole pattern to uncover the smaller drop.',
   small:'Find the small drop. Which strand has the strongest vibration left after subtraction?',
   found:round===2?'You found all six drops! Try separating them again on a rotated web.':'Both drops found. Compare their patterns, then try the next shower.'
  }[stage]
  $('caption').textContent={both:'Both drops',heavy:'Big drop alone',residual:'Small drop alone'}[mode]
  $('readings').dataset.view=mode
  $('readings').setAttribute('aria-label',values.map((x,i)=>'Leg '+(i+1)+', '+x+' points').join('. '))
  $('feet').innerHTML=values.map((x,i)=>{
   const pos=point(i,90),color=mode==='heavy'?gold:ice
   return circle(pos,11+x*.25,'url(#mist)',.35+x*.005)+circle(pos,3+x*.085,color,.45+x*.005)
  }).join('')
  buttons.forEach((b,i)=>{
   const name=stage!=='big'&&i===t.big?'big':done&&i===t.small?'small':''
   b.className=name
   b.setAttribute('aria-label','Strand '+(i+1)+', '+values[i]+' points'+(name?', '+name+' drop':''))
   meters[i].firstElementChild.textContent=values[i]
   meters[i].style.setProperty('--size',(values[i]/125).toFixed(4))
  })
  $('feedback').textContent=message
  $('compare').hidden=stage==='big'||stage==='subtract'
  views.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  $('action').hidden=stage!=='subtract'&&!done
  $('action').textContent=done?(round===2?'Another three showers':'Next shower'):'Subtract the big drop'
  $('wave').hidden=reduced.matches||!done
  routes()
 }
 function explanation(){
  const t=trials[round],i=t.small
  if(t.heavy[i]===0)return 'All '+t.both[t.runner]+' points at leg '+(t.runner+1)+' came from the big drop. Leg '+(i+1)+' kept all '+t.residual[i]+'.'
  return 'At leg '+(i+1)+', '+t.both[i]+' points minus '+t.heavy[i]+' from the big drop leaves '+t.residual[i]+' from the small one.'
 }
 function guess(i){
  const t=trials[round]
  if(stage==='found')return
  if(stage==='subtract'){$('feedback').textContent='Use “Subtract the big drop” to peel away its vibration at all eight legs.';return}
  if(stage==='small'&&mode!=='residual'){
   $('feedback').textContent='Switch to “Small only” to check the remaining vibration first.'
   return
  }
  const next=Rain.act(stage,t,i)
  if(next===stage){
   buttons[i].classList.add('tried')
   $('feedback').textContent='Leg '+(i+1)+' has '+t[mode][i]+' points. Look for a taller bar and try that strand.'
   return
  }
  stage=next
  if(stage==='subtract'){
   const j=t.runner
   render('Yes, strand '+(i+1)+'! Leg '+(j+1)+' came second with '+t.both[j]+' points. Will it still lead when you remove the big drop?')
  }else{
   mode='both'
   render((i===t.runner?'This time the runner-up was right! ':'The small drop was on strand '+(i+1)+'! ')+explanation())
  }
  $('action').focus({preventScroll:true})
 }
 function start(){
  stage='big';mode='both'
  render('Each bar shows how much one leg felt. Start with the tallest bar.')
 }
 weave()
 for(let i=0;i<8;i++){
  const b=document.createElement('button'),[x,y]=point(i,247)
  b.textContent=i+1;b.style.left=x/6+'%';b.style.top=y/6+'%'
  b.onclick=()=>guess(i);$('choices').append(b);buttons.push(b)
  const m=document.createElement('div');m.className='meter'
  m.innerHTML='<span></span><i></i><b>'+(i+1)+'</b>';$('readings').append(m);meters.push(m)
 }
 $('action').onclick=()=>{
  if(stage==='subtract'){
   stage=Rain.act(stage,trials[round],'remove');mode='residual'
   render('The gold path is gone. Use the new bars to find the small drop. You can switch views to check your clues.')
   buttons[0].focus({preventScroll:true})
  }else if(stage==='found'){
   if(++round===3){round=0;rotation=(rotation+3)%8;trials=Rain.game(rotation,rotation%2?-1:1)}
   start();$('title').focus()
   $('play').scrollIntoView({block:'start'})
  }
 }
 views.forEach(b=>b.onclick=()=>{
  if(stage==='big'||stage==='subtract')return
  mode=b.dataset.mode
  render(stage==='found'?explanation():mode==='residual'?'Only the small drop remains. Tap the strand with the highest score.':mode==='heavy'?'Notice how the big drop also shakes nearby strands. Choose “Small only” to keep hunting.':'These are the original scores. Choose “Small only” to see what remains.')
 })
 $('wave').onclick=routes
 reduced.addEventListener('change',()=>{$('wave').hidden=reduced.matches||stage!=='found';routes()})
 start()
})()
