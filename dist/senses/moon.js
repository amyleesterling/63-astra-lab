'use strict'
;(()=>{
 const Q=MoonQuest,$=id=>document.getElementById(id)
 const lenses=[...$('lenses').children],names=lenses.map(b=>b.textContent)
 const blooms=Array.from({length:8},(_,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<img alt="" src="violet.webp" draggable="false"><span class="mark"></span><span class="delay"></span><span class="tag"></span>'
  b.onclick=()=>pick(i)
  $('flowers').append(b)
  return b
 })
 const clues=[
  [['Find a flower with rays.','Find a flower with two rings.'],['Keep the sunburst.','Keep the pair of halos.'],['My marks point out like compass needles.','My marks have no ends. One circles the other.']],
  [['Keep the early echo.','Keep the late echo.'],['The reflector is the closer one.','The reflector is the farther one.'],['Sound flew 80 cm in all, out and back.','Sound flew 160 cm in all, out and back.']],
  [['Find a dip below the line.','Find a hump above the line.'],['The bead lowers the voltage here.','The bead raises the voltage here.'],['An insulating bead hangs below me.','A metal bead hangs below me.']]
 ]
 const hints=[
  'Blue is our code for reflected ultraviolet light. Rays have tips. Rings loop all the way around.',
  'Watch the gap from gold to white. The 40 cm reflector returns sound in 2.33 ms. The 80 cm one takes twice as long.',
  'In this frozen electric field, a metal bead gives a hump. An insulating bead makes a dip.'
 ]
 const labels=['UV reflection map','Call and echo · milliseconds','Voltage change along skin','Visible light only']
 let s=Q.open()
 const feature=(code,l)=>(l===2?'a ':'')+Q.label(code,l)
 function diagram(l,b){
  let shapes=''
  if(l===0){
   if(b)shapes='<circle cx="50" cy="50" r="21"/><circle cx="50" cy="50" r="33"/>'
   else for(let i=0;i<10;i++)shapes+='<path transform="rotate('+36*i+' 50 50)" d="M50 36 Q43 26 50 12 Q57 26 50 36" fill="currentColor" stroke-width="1"/>'
  }else{
   shapes='<path d="M5 50H95" stroke="#bfdbee" stroke-opacity=".65" stroke-width="1"/>'
   if(l===1){
    const delay=echoModel.delay(b?.8:.4)
    const pulse='<path d="M-7 0l3 -8 3 24 3 -35 3 26 2 -7"/>'
    shapes+='<g transform="translate(14 50)" stroke="#ffdc83">'+pulse+'</g><g class="pulse" style="--time:'+delay*180+'ms" transform="translate('+(14+delay*15)+' 50)">'+pulse+'</g>'
   }else{
    const points=Array.from({length:91},(_,i)=>[i+5,50-Q.signal((i-45)/7,b)])
    shapes+='<polyline points="'+points.join(' ')+'"/>'
   }
  }
  return '<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.7" stroke-linejoin="round" stroke-linecap="round">'+shapes+'</svg>'
 }
 function say(text){$('message').textContent=text}
 function moonrise(){
  const sky=$('return')
  if(sky.childElementCount)return
  const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const stars=series(135,i=>'<circle cx="'+(i*157%640)+'" cy="'+(i*i*43%191)+'" r="'+(.5+i%4*.3)+'" opacity="'+(.28+i%6*.13)+'"/>')
  const bank=series(94,i=>{
   const x=i*7,h=(.2+Math.abs(x-320)/320)*((i*47)%83+20)
   return '<path transform="translate('+x+' 211) scale('+(h/95)+')" d="M0 -95L-11 -60 -6 -62 -18 -34 -10 -37 -23 0H23L10 -37 18 -34 6 -62 11 -60Z"/>'
  })
  const water=series(112,i=>{
   const t=i/112,w=9+38*Math.sin(Math.PI*t)+7*t
   const x=320+Math.sin(i*47)*w*(i%7)/6
   return '<path stroke-width="'+(.6+t*2.3)+'" opacity="'+(.4+(i%5)/8)+'" d="M'+(x-w*.6)+' '+(214+165*t)+'h'+(w*(.3+i%7/5))+'"/>'
  })
  sky.innerHTML='<defs><radialGradient id="mist"><stop stop-color="#fff3b2"/><stop offset=".23" stop-color="#b694cb"/><stop offset=".64" stop-color="#34317b"/><stop offset="1" stop-color="#080923"/></radialGradient><linearGradient id="lake" x2="0" y2="1"><stop stop-color="#6764a4"/><stop offset="1" stop-color="#060921"/></linearGradient></defs>'+
   '<rect width="640" height="390" fill="url(#mist)"/><g fill="#eaffff">'+stars+'</g>'+
   '<circle cx="320" cy="117" r="48" fill="#fff9d9"/><path fill="#282050" d="M0 110Q90 99 215 182T410 164Q500 117 640 102V217H0Z"/>'+
   '<g fill="#0b1132">'+bank+'</g><rect y="210" width="640" height="180" fill="url(#lake)"/>'+
   '<g fill="#07122e" opacity=".7" transform="translate(0 317) scale(1 -.51)">'+bank+'</g><g stroke="#fff3bb" stroke-linecap="round">'+water+'</g>'+
   series(13,i=>'<image href="violet.webp" x="'+(i%2?545-i*12:i*12-35)+'" y="'+(294+i*27%76)+'" width="'+(99-i*4)+'" height="'+(99-i*4)+'"/>')
 }
 function draw(){
  const {goal,round,lens,flowers,done,seen,kept}=s
  const human=lens===3,final=round===2,locked=!!(kept&(1<<lens))
  const left=flowers.filter(c=>Q.remains(s,c)).length
  const phase=round+Number(done)
  $('quest').dataset.lens=lens
  $('flowers').hidden=done&&final
  $('return').toggleAttribute('hidden',!(done&&final))
  if(done&&final)moonrise()
  $('orb').dataset.phase=phase
  $('stage').textContent=done&&final?'Moon restored':'Piece '+(round+1)+' of 3'
  $('tale').textContent=done?['A sliver of silver! The moon can smile again.','Half a moon lights the bank. One last piece is missing.','The moon floats up. Its twin stays in the water. This time the pond gets to keep one.'][round]:
   ['The pond borrowed the moon and forgot to put it back. Three pieces hide among eight flowers.','A breeze shuffled the flowers. Choose your helpers in any order.','No flowers fade this time. Visit all three animals, then pick the one flower that fits every clue.'][round]
  lenses.forEach((b,l)=>{
   b.textContent=names[l]+((final?seen:kept)&(1<<l)?' ✓':'')
   b.setAttribute('aria-pressed',l===lens)
   b.disabled=done
  })
  const clue=done?'Flower '+(flowers.indexOf(goal)+1)+' held the light.':human?'Can you tell them apart by eye?':clues[lens][round][Q.bit(goal,lens)]
  $('clue').textContent=clue
  $('kind').textContent=done?'All three clues agree':labels[lens]
  $('count').textContent=final&&!done?[0,1,1,2,1,2,2,3][seen]+' of 3 visited':done?'Found!':left+' left'
  blooms.forEach((el,i)=>{
   const c=flowers[i],active=Q.remains(s,c)
   el.className=active?(done?'winner':''):'out'
   el.setAttribute('aria-disabled',!active||done||human||locked||final&&seen!==7)
   el.tabIndex=active&&!done&&!human&&!locked&&(!final||seen===7)?0:-1
   const value=feature(c,lens)
   el.setAttribute('aria-label','Flower '+(i+1)+', '+(!active?'ruled out':done?'moon found':value))
   el.querySelector('.mark').innerHTML=human||!active||done?'':diagram(lens,Q.bit(c,lens))
   el.querySelector(".delay").textContent=active&&lens===1&&!done?value:""
   el.querySelector(".tag").textContent=active?i+1:"×"
  })
  $('next').hidden=!done
  $('next').textContent=final?'Hide the moon again':'Find the next piece'
  $('help').hidden=done||human
  if(done)say('The clues were '+[0,1,2].map(l=>feature(goal,l)).join(' · ')+'.')
  else if(human)say('All eight have the same visible petals. Choose an animal to reveal a hidden difference.')
  else if(locked)say('You kept the flowers showing '+feature(goal,lens)+'. Choose an animal without a check mark.')
  else if(final)say(seen===7?'Tap the flower that fits all three clues. You can still switch views.':'Borrow the remaining senses. Remember the flower numbers that match.')
  else say(left===2?'Tap the last flower that fits.':'Tap any match. All flowers with that clue will stay lit.')
 }
 function pick(i){
  const prev=s
  if(blooms[i].getAttribute('aria-disabled')==='true')return
  s=Q.choose(s,i)
  if(s===prev){
   const code=s.flowers[i],wrong=s.round===2?[0,1,2].find(l=>Q.bit(code,l)!==Q.bit(s.goal,l)):s.lens
   say('Flower '+(i+1)+' shows '+feature(code,wrong)+'. Check the '+names[wrong].toLowerCase()+' clue again.')
   return
  }
  draw()
  if(s.done){
   $('next').focus({preventScroll:true})
   if($('quest').offsetHeight<=innerHeight)$('quest').scrollIntoView({block:'nearest'})
   else $('next').scrollIntoView({block:'nearest'})
  }
  else lenses[s.lens].focus({preventScroll:true})
 }
 lenses.forEach((b,l)=>b.onclick=()=>{s=Q.turn(s,l);draw()})
 $('help').onclick=()=>say(hints[s.lens])
 $('next').onclick=()=>{
  s=Q.open((s.round+1)%3)
  draw()
  $('title').focus({preventScroll:true})
  $('quest').scrollIntoView({block:'nearest'})
 }
 draw()
})()
