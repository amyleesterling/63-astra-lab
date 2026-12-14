(function(){
const M=window.echoModel,$=id=>document.getElementById(id),canvas=$('trace'),c=canvas.getContext('2d')
const guess=$('guess'),result=$('result'),progress=$('progress')
let trial=0,revealed=false,started=0,slow=false,raf=0,order=[1,4,0,3,2]
for(let i=0;i<order.length;i++)progress.append(document.createElement('i'))
const active=()=>M.trials[order[trial]]
function resize(){
 const box=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1)
 canvas.width=Math.round(box.width*d);canvas.height=Math.round(box.height*d);c.setTransform(d,0,0,d,0,0);draw()
}
function x(ms,w){return 34+(w-68)*ms/7}
function pulse(cx,base,height,width,color){
 c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.moveTo(cx-width,base)
 for(let i=-30;i<=30;i++){let u=i/30,envelope=Math.exp(-u*u*4),y=base-height*envelope*Math.sin(i*2.35);c.lineTo(cx+u*width,y)}
 c.stroke()
}
function draw(now=0){
 const w=canvas.clientWidth,h=canvas.clientHeight,base=h*.56
 c.clearRect(0,0,w,h)
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#071a35');g.addColorStop(1,'#020814');c.fillStyle=g;c.fillRect(0,0,w,h)
 c.strokeStyle='#a9dbea19';c.lineWidth=1
 for(let i=0;i<=7;i++){let q=x(i,w);c.beginPath();c.moveTo(q,22);c.lineTo(q,h-22);c.stroke();c.fillStyle='#93afc4';c.font='12px Body, sans-serif';c.fillText(i+'',q-3,h-12)}
 c.strokeStyle='#bedfed45';c.beginPath();c.moveTo(24,base);c.lineTo(w-24,base);c.stroke()
 pulse(x(0,w),base,72,26,'#7df7e6')
 c.fillStyle='#7df7e6';c.font='600 12px Body, sans-serif';c.fillText('CALL',x(0,w),base-88)
 let gx=x(+guess.value,w);c.strokeStyle='#fb9cd5';c.lineWidth=2;c.setLineDash([5,6]);c.beginPath();c.moveTo(gx,25);c.lineTo(gx,h-25);c.stroke();c.setLineDash([]);c.fillStyle='#fb9cd5';c.fillText('YOUR MARK',Math.min(gx+7,w-88),43)
 if(revealed){
   const actual=M.delay(active().distance),ex=x(actual,w)
   pulse(ex,base,56,21,'#ffe09b');c.fillStyle='#ffe09b';c.fillText('ECHO',Math.min(ex+8,w-50),base-69)
   let elapsed=(now-started)/1000,progress=Math.min(1,elapsed/1.35),sweep=x(actual*progress,w)
   c.fillStyle='#d6ffff';c.shadowBlur=18;c.shadowColor='#7df7e6';c.beginPath();c.arc(sweep,base,4,0,Math.PI*2);c.fill();c.shadowBlur=0
   if(progress<1)raf=requestAnimationFrame(draw)
 }
}
function tone(at,freq,duration=.055,gain=.035){
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return
 tone.ctx=tone.ctx||new A();const a=tone.ctx,o=a.createOscillator(),g=a.createGain()
 o.type='sine';o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(Math.max(180,freq*.42),at+duration)
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(gain,at+.004);g.gain.exponentialRampToValueAtTime(.0001,at+duration)
 o.connect(g).connect(a.destination);o.start(at);o.stop(at+duration+.01)
}
function sound(delay){
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return
 tone.ctx=tone.ctx||new A();tone.ctx.resume();let now=tone.ctx.currentTime+.04,scale=slow?100:1
 tone(now,3100);tone(now+delay*scale/1000,1850,.045,.024)
}
function updateGuess(){ $('guessOut').textContent=(+guess.value).toFixed(2)+' ms';if(!revealed)draw() }
function call(){
 cancelAnimationFrame(raf);revealed=true;started=performance.now()
 const t=active(),actual=M.delay(t.distance),e=M.error(+guess.value,actual),v=M.verdict(e),cm=Math.round(t.distance*100)
 result.innerHTML='<div class="resultTitle">'+({bullseye:'Bullseye.',close:'Close echo.', 'keep listening':'Keep listening.'})[v]+'</div><div class="numbers">'+actual.toFixed(2)+' ms · '+cm+' cm away</div><div class="small">Your mark missed by '+e.toFixed(2)+' ms. This target reproduces a range used in controlled big brown bat studies.</div>'
 sound(actual);draw(started);progress.children[trial].className='done'
 $('call').textContent=trial===order.length-1?'Replay this flight':'Next mystery flight'
}
function next(){
 if(revealed&&trial<order.length-1){trial++;revealed=false;guess.value='3.5';$('trialName').textContent='Mystery flight '+(trial+1);$('call').textContent='Send the call';result.innerHTML='<div class="small">The moth has moved. Make a fresh prediction.</div>';updateGuess();return}
 if(revealed&&trial===order.length-1){revealed=false;result.innerHTML='<div class="small">Try this same moth again with a new prediction.</div>';$('call').textContent='Send the call';draw();return}
 call()
}
guess.oninput=updateGuess
$('call').onclick=next
$('translate').onclick=()=>{slow=!slow;$('translate').setAttribute('aria-pressed',String(slow));$('translate').textContent=slow?'Sound slowed 100×':'Slow the sound'}
window.addEventListener('resize',resize);document.fonts.ready.then(resize)
updateGuess()
})()
