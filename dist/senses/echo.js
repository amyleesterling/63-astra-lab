(()=>{
 const M=window.echoModel,$=id=>document.getElementById(id)
 const canvas=$('trace'),c=canvas.getContext('2d'),guess=$('guess'),scrub=$('scrub')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),done=new Set(),scale=400
 let distance=.4,fraction=0,revealed=false,raf=0,sound=false,ctx,voices=[]
 const cm=m=>Math.round(100*m),ms=t=>t.toFixed(2)+' ms'
 const set=(id,text)=>{$(id).textContent=text}
 for(let i=1;i<70;i++){
  const star=document.createElementNS('http://www.w3.org/2000/svg','circle')
  star.setAttribute('cx',i*137%520);star.setAttribute('cy',i*i*37%211)
  star.setAttribute('r',i%5===0?1.5:.8);star.setAttribute('opacity',.15+i%7*.08)
  $('stars').append(star)
 }
 function resize(){
  const d=Math.min(devicePixelRatio||1,2)
  canvas.width=Math.round(canvas.clientWidth*d);canvas.height=Math.round(canvas.clientHeight*d)
  c.setTransform(d,0,0,d,0,0);paint(fraction)
 }
 function graph(time){
  const w=canvas.clientWidth,h=canvas.clientHeight,y=h*.55,x=t=>18+(w-36)*t/7
  c.clearRect(0,0,w,h)
  function line(a,b,f,g,color){
   c.strokeStyle=color;c.beginPath();c.moveTo(a,b);c.lineTo(f,g);c.stroke()
  }
  c.textAlign='center';c.font='13px Body,sans-serif';c.lineWidth=1
  for(let i=0;i<=7;i++){
   line(x(i),20,x(i),h-19,'#a9dbea25')
   c.fillStyle='#b3d5ea';c.fillText(i,x(i),h-4)
  }
  line(10,y,w-10,y,'#bedfed66')
  function pulse(t,amp,color){
   c.beginPath();c.strokeStyle=color;c.lineWidth=1.6
   for(let i=-30;i<=30;i++)c.lineTo(x(t)+i*.46,y-amp*Math.exp(-i*i/220)*Math.sin(i*.86))
   c.stroke()
  }
  pulse(0,h*.24,'#7df7e6')
  const mark=x(+guess.value)
  c.setLineDash([4,3]);line(mark,19,mark,h-20,'#ffa3dd');c.setLineDash([])
  c.fillStyle='#ffb1de';c.fillText('Your mark',Math.max(36,Math.min(w-36,mark)),14)
  if(revealed)pulse(M.delay(distance),h*.23,'#ffe09b')
  if(revealed||raf){
   c.fillStyle='#fff';c.beginPath();c.arc(x(time),y,3.6,0,2*Math.PI);c.fill()
  }
 }
 function paint(f){
  fraction=f
  const p=M.trip(distance,f),r=320*(p.back?distance-p.position:p.position)
  const origin=p.back?100+320*distance:100,sign=p.back?-1:1
  const a=p.back?.48:.66
  function arc(radius){
   if(radius<1)return ''
   const x=origin+sign*radius*Math.cos(a),h=radius*Math.sin(a)
   return 'M'+x+' '+(110-h)+' A'+radius+' '+radius+' 0 0 '+(p.back?0:1)+' '+x+' '+(110+h)
  }
  for(const id of ['front','glow','trail'])$(id).setAttribute('d',arc(r-(id==='trail'?8:0)))
  $('signal').setAttribute('stroke',p.back?'#ffe09b':'#7df7ff')
  $('contact').setAttribute('cx',100+320*p.position)
  $('contact').setAttribute('opacity',f===1||f===.5||revealed&&f===0?'1':'0')
  const phase=f===0?'At bat':f===.5?'At moth':f===1?'Back home':p.back?'Echo ←':'Call →'
  set('phase',!revealed&&!raf?'Ready to call':phase+' · '+ms(p.ms))
  set('elapsed',ms(p.ms))
  scrub.value=Math.round(f*1000)
  if(revealed)set('travel','Sound has traveled '+cm(2*f*distance)+' cm · '+cm(p.position)+' cm from bat')
  scrub.setAttribute('aria-valuetext',phase+', '+ms(p.ms)+', '+cm(p.position)+' cm from bat')
  graph(p.ms)
 }
 function quiet(){
  for(const v of voices)v.stop()
  voices=[]
 }
 function play(delay){
  if(!sound)return
  try{
   ctx.resume().catch(()=>mute())
   const now=ctx.currentTime+.02
   for(const [t,gain] of [[now,.05],[now+delay*scale/1000,.021]]){
    const v=ctx.createOscillator(),g=ctx.createGain()
    v.frequency.setValueAtTime(2600,t);v.frequency.exponentialRampToValueAtTime(860,t+.07)
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.005)
    g.gain.exponentialRampToValueAtTime(.0001,t+.07)
    v.connect(g).connect(ctx.destination);v.start(t);v.stop(t+.08);voices.push(v)
   }
  }catch{mute()}
 }
 function mute(){
  quiet();sound=false;set('translate','Sound off');$('translate').setAttribute('aria-pressed','false')
 }
 $('translate').onclick=()=>{
  if(sound){mute();return}
  try{
   ctx=ctx||new (window.AudioContext||window.webkitAudioContext)()
   ctx.resume().catch(()=>mute());sound=true;set('translate','Sound on');$('translate').setAttribute('aria-pressed','true')
  }catch{mute();set('translate','No audio');$('translate').disabled=true}
 }
 function stop(){cancelAnimationFrame(raf);raf=0;quiet()}
 function reset(){
  stop();revealed=false;set('call','Send call')
  $('review').hidden=true
  set('result','Hint · Each millisecond gives sound time to travel about 17 cm out and 17 cm back.')
  set('guessOut',ms(+guess.value));guess.setAttribute('aria-valuetext',ms(+guess.value))
  paint(0)
 }
 function select(m){
  distance=m
  for(const button of $('targets').children)button.setAttribute('aria-pressed',Number(button.value)===m)
  const x=100+320*m
  $('moth').setAttribute('transform','translate('+x+' 110)')
  $('ruler').setAttribute('d','M100 147H'+x+'m0 -5v10M100 142v10')
  $('cm').setAttribute('x',(100+x)/2);set('cm',cm(m)+' cm')
  set('trialName','Moth · '+cm(m)+' cm');reset()
 }
 function finish(){
  raf=0;revealed=true;paint(1)
  const delay=M.delay(distance),e=M.error(+guess.value,delay)
  const verdict={bullseye:'Bullseye!',close:'Close!', 'keep listening':'Try again.'}[M.verdict(e)]
  const off=e<.005?'Right on time.':ms(e)+(+guess.value<delay?' early.':' late.')
  set('result',verdict+' Your mark · '+off+' The call reached the moth at '+ms(delay/2)+' and came home at '+ms(delay)+'.')
  set('call','Replay call');$('review').hidden=false
  done.add(distance);set('progress',done.size===5?'All five distances explored! Try 40 and 80 cm again.':done.size+' of 5 distances explored')
  for(const button of $('targets').children)if(Number(button.value)===distance){
   button.classList.add('done');button.setAttribute('aria-label',cm(distance)+' cm, explored')
  }
 }
 function send(){
  const panel=$('flight').closest('.scope')
  if(panel.getBoundingClientRect().top<0)panel.scrollIntoView({block:'start',behavior:'instant'})
  stop();revealed=false
  const delay=M.delay(distance),start=performance.now()
  play(delay)
  if(reduced.matches){finish();return}
  set('call','Skip to echo');set('result','Blue travels out. Gold returns.');$('review').hidden=true
  function tick(now){
   const f=Math.max(0,(now-start)/(delay*scale))
   if(f>=1||reduced.matches){finish();return}
   paint(f);raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick);paint(0)
 }
 for(const {distance:m} of M.trials){
  const btn=document.createElement('button')
  btn.value=m;btn.textContent=cm(m);btn.setAttribute('aria-label',cm(m)+' cm')
  btn.onclick=()=>select(m);$('targets').append(btn)
 }
 $('call').onclick=()=>{if(raf){stop();finish()}else send()}
 guess.oninput=reset
 scrub.oninput=()=>{quiet();paint(scrub.value/1000);set('result','The full round trip takes '+ms(M.delay(distance))+'.')}
 for(const [id,f] of [['start',0],['half',.5],['end',1]])$(id).onclick=()=>{
  quiet();paint(f);set('result',$('phase').textContent+' · '+$('travel').textContent)
 }
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf){stop();finish()}mute()}})
 window.addEventListener('pagehide',()=>{if(raf){stop();finish()}mute()})
 select(distance);resize();document.fonts.ready.then(resize)
})()
