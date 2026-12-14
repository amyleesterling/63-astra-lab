(function(){
'use strict'
const $=id=>document.getElementById(id),{PI,cos,sin,max,min,pow,sqrt,exp,abs}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x)), tau=2*PI
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const scenes={
sight:['Sight','A star lands','in your eye.','Try a little starlight. Keep the power the same and change its wavelength. Which light would stand out most on a moonless night?',
'Wavelength',380,720,1,507,'Violet','Deep red','From retina to visual cortex','See a flower through a bee’s eyes',0,
'The curve gives the CIE standard for the relative brightness of equal radiant power at different wavelengths in dark-adapted human vision. The peak is at 507 nm. Rods alone do not encode color. The color strip is a screen approximation. This is a human sensitivity curve, not a voltage recording from one rod. The moving dots represent light, and the gold grains near the terminal represent glutamate.'],
hearing:['Hearing','A piano in','a seashell.','Play a note, then slide up an octave. Listen for the change as twice as many pressure cycles fit into each second.',
'Pitch',110,1760,1,440,'110 Hz','1,760 Hz','From ear to auditory cortex','Time an echo with a bat',1,
'The graph shows 10 milliseconds of a pure sine wave. Wavelength in air uses a sound speed of 343 meters per second. The bristles bend in slow motion. In the cochlea, changing the pitch shifts the place that responds most strongly. We show a representative cell at the selected place. Tap Play tone for a short, low-volume sound.'],
touch:['Touch','Velvet at','your fingertips.','A steady push fades from this receptor’s attention. Add a vibration and find the range where even the faintest ripple stands out.',
'Vibration frequency',0,600,1,250,'Steady','600 Hz','From finger to touch cortex','Feel the pull of a spider’s web',2,
'Pacinian sensitivity is often greatest around 250 Hz. Here a smooth illustrative curve peaks there and falls on either side. The response at zero represents a held indentation after adaptation. Real tuning depends on contact area and the tissue. The animation is slowed.'],
smell:['Smell','An orange','fills a room.','Imagine one kind of scent molecule meeting one kind of receptor. Release more into the air. Why does doubling the dose make less difference as you go?',
'Relative concentration',0,100,1,14,'Clean air','Concentrated','From nose to piriform cortex','Join a hawkmoth on a scent trail',6,
'This is a binding illustration. For a simple equilibrium model, occupied fraction = concentration / (concentration + K). The stronger binding example uses K = 10, the weaker uses 40, in arbitrary units. Real odor coding depends on many receptors, airflow, the mucus layer and adaptation. The graph does not predict perceived intensity.'],
taste:['Taste','Sugar finds','a doorway.','Put a little sugar into a virtual glass of water. Add the same amount of water again and watch what happens to the concentration at a taste pore.',
'Sugar in the glass',0,20,.5,8,'0 g','20 g','From tongue to taste cortex','Taste a leaf with a butterfly',10,
'Concentration is the mass of sucrose divided by final solution volume. We compare 100 and 200 milliliters, assuming ideal dilution. The graph shows concentration in grams per liter. Dot brightness illustrates signaling qualitatively. The taste response also depends on saliva and the rest of the food.'],
balance:['Balance','The world','holds still.','As you start turning right, the fluid inside your ears lags behind. Move the slider through the start, steady spin and sudden stop.',
'Time into a turn',0,12,.1,1,'Start turning','After the stop','From inner ear to eye muscle','Find your bearings with a robin',4,
'At one second, the head starts a constant rightward rotation. At eight seconds, it stops. The curve is a schematic cupula deflection with idealized steps and a 2.4 second decay constant chosen for the demonstration. Firing can continue at rest. The path below shows the start of the right turn.'],
position:['Position','Where is','your elbow?','The arm has an inner sense called proprioception. Stretch a virtual muscle a little faster and compare the burst at the start with the signal while the stretch is held.',
'Muscle stretch',0,12,.1,6,'Rest length','12% longer','From biceps to body map','Track a current with a trout',7,
'The muscle spindle reports changes in length and is sensitive to the speed of a stretch. A toy model adds a brief speed-dependent burst to a length-dependent rise. The horizontal axis shows time. The vertical axis shows relative drive. The two speeds are illustrative. Actual firing also depends on motor commands and recent movement.'],
cold:['Cooling','The chill','of a mint.','Cool a patch of virtual skin. Now add menthol, leaving the temperature alone. The same molecular gate can respond to both.',
'Skin temperature',15,36,.5,27,'15 °C','36 °C','From a fingertip to the insula','Sense radiated heat with a pit viper',5,
'The graph shows a conceptual probability of a cold-sensitive channel opening. Cooling raises the curve’s response, as can menthol. The midpoint and slope are illustrative. Temperature history and other channels also influence the sensory response. The sketch highlights a fiber type. No individual fiber in the study collection is identified as cold-sensitive.']
}
const drawings=[
'<path d="M2 14Q13-2 26 14Q14 30 2 14Z"/><circle cx="14" cy="14" r="5.6"/><circle cx="14" cy="14" r="2" fill="currentColor"/>',
'<path d="M6 11a8 8 0 1 1 14 5c-5 5-2 9-9 9-3 0-4-2-4-4m3-9c-1-6 9-7 9-1 0 3-3 3-3 6m-6-5c6 3 4 7 1 7"/>',
'<path d="M3 12C3 0 25-1 25 13m-22 3q4 1 3-5c1-8 16-9 16 2q0 5 3 5M5 22q6-3 5-11c2-4 8-3 8 2q0 7 4 9M9 25q5-4 5-12m1 6q0 4 3 6"/>',
'<path d="M14 3q-1 8-6 13C2 22 13 21 14 24Q26 25 22 17M16 21q1-3 4-1M4 9q3-1 2-4M20 11q4-1 3-5"/>',
'<path d="M2 12Q9 4 14 8q4-4 12 4c-2 4-5 6-7 6M2 12l7 6m0-5v6c0 9 11 9 11 0v-6M3 12q12 3 22 0m-11 2v5"/>',
'<circle cx="14" cy="14" r="3.5"/><ellipse cx="14" cy="14" rx="5" ry="12"/><ellipse cx="14" cy="14" rx="5" ry="12" transform="rotate(60 14 14)"/><ellipse cx="14" cy="14" rx="5" ry="12" transform="rotate(-60 14 14)"/>',
'<circle cx="14" cy="5" r="3"/><path d="M2 9q12 4 24 0M14 11v6L8 26m6-9 6 9M4 5a14 14 0 0 0 0 17m20-17a14 14 0 0 1 0 17"/>',
'<path d="M14 2v24M4 8l20 12M4 20 24 8M10 4l4 4 4-4m0 20-4-4-4 4M4 13l5-2-1-5m12 16-1-5 5-2M8 22l1-5-5-2m20-2-5-2 1-5"/>'
]
const ids=Object.keys(scenes),tabs=[],pins=[],slider=$('slider')
let id,item,label,value,option=false,picked=-1,paused=reduced.matches,first=true
let yaw=.24,tilt=.20,zoom=1,headAngle=0,modelTime=0,routeTime=0,at=0,progress=1,travel=false,seen=false,pathSeen=false
const cell=$('sculpture'),road=$('pathway'),chart=$('chart')
function ctxOf(c){
 let w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1)
 if(!w||!h)return null
 let a=Math.round(w*d),b=Math.round(h*d)
 if(c.width!==a||c.height!==b){c.width=a;c.height=b}
 const ctx=c.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
 return [ctx,w,h]
}
function pos(u){return (u-item[5])/(item[6]-item[5])}
function current(u){
 switch(id){
 case 'sight':return scotopic[Math.round(u)-380]
 case 'hearing':return .64+.31*pos(u)
 case 'touch':return u?Math.exp(-1.8*Math.log(u/250)**2):0
 case 'smell':return u/(u+(option?40:10))
 case 'taste':return u/(option?40:20)
 case 'balance':return .5+.48*((u>=1?exp((1-u)/2.4):0)-(u>=8?exp((8-u)/2.4):0))
 case 'position':return pos(u)
 case 'cold':return 1/(1+exp((u-(option?32:25))/2.6))
 }
}
function hue(n){
 const cols=[[380,155,115,255],[445,92,135,255],[485,85,218,255],[508,89,255,195],[555,161,251,103],[590,255,226,83],[630,255,126,85],[720,250,67,87]]
 let i=cols.findIndex(c=>c[0]>=n)
 if(i<1)i=1
 return '#'+[1,2,3].map(k=>Math.round(cols[i-1][k]+(cols[i][k]-cols[i-1][k])*(n-cols[i-1][0])/(cols[i][0]-cols[i-1][0])).toString(16).padStart(2,'0')).join('')
}
function plot(){
 const out=ctxOf(chart);if(!out)return
 const [g,w,h]=out,n=Math.round(w-20),f=pos(value),y0=h-6,range=h-13
 let y=(x)=>y0-range*current(item[5]+x*(item[6]-item[5]))
 if(id==='hearing')y=x=>y0-range*(.5+.42*sin(x*value*.01*tau))
 if(id==='position')y=x=>{const d=option?.14:.46,step=clamp((x-.13)/d);return y0-range*(.1+f*(.48*step+(option?.4:.15)*sin(step*PI)))}
 const col=id==='sight'?hue(value):'#88ece2'
 g.strokeStyle='#b4daff30';g.lineWidth=1;g.beginPath()
 for(let i=0;i<=10;i++){g.moveTo(10+n*i/10,4);g.lineTo(10+n*i/10,y0)}g.moveTo(10,y0);g.lineTo(w-10,y0);g.stroke()
 if(id==='balance'){g.beginPath();g.moveTo(10,y0-range*.5);g.lineTo(w-10,y0-range*.5);g.strokeStyle='#b4daff80';g.stroke()}
 g.beginPath()
 for(let i=0;i<=n;i++)g.lineTo(10+i,y(i/n))
 const wash=g.createLinearGradient(0,0,0,h)
 wash.addColorStop(0,col+'66');wash.addColorStop(1,col+'00')
 g.lineWidth=1.9;g.strokeStyle=col;g.stroke();g.lineTo(w-10,y0);g.lineTo(10,y0);g.fillStyle=wash;g.fill()
 if(!['hearing','position'].includes(id)){
   const x=10+n*f,v=y(f)
   g.beginPath();g.moveTo(x,v);g.lineTo(x,h);g.lineWidth=1;g.strokeStyle='#ffe4a9';g.stroke()
   g.beginPath();g.arc(x,v,4.3,0,tau);g.fillStyle='#ffe4a9';g.fill()
 }
}
function respond(){
 value=Number(slider.value)
 let s=current(value),txt='',unit='',button=''
 switch(id){
 case 'sight':
  unit=value+' nm'
  txt='<b>'+(s<.0001?'&lt;0.01':+(100*s).toFixed(s<.01?2:1))+'%</b> of peak night sensitivity. '+(value===507?'Dark-adapted vision peaks here.':'A rod alone cannot tell colors apart.')
  button=value===507?'Try red':'Find peak';break
 case 'hearing':
  unit=value+' Hz';button='Play tone'
  txt='<b>'+(343/value).toFixed(2)+' m</b> per cycle in air. The graph shows 10 milliseconds of sound.';break
 case 'touch':
  unit=value+' Hz';button=value===250?'Hold still':'Try 250 Hz'
  txt=value===0?'After the initial push, this ending falls quiet.':(s>.85?'<b>Near peak sensitivity.</b> This is the sweet spot for a tiny vibration.':s>.32?'The vibration is detectable with enough motion.':'This ending is less sensitive here. Try a frequency near 250 Hz.');break
 case 'smell':
  unit=value+' units';button=option?'Bind tighter':'Bind looser'
  txt='<b>'+Math.round(s*100)+'% occupied</b> in this simple '+(option?'weak':'strong')+' binding model.';break
 case 'taste':
  unit=value+' g';button=option?'Use 100 mL':'Use 200 mL'
  txt='<b>'+(value*(option?5:10))+' g per liter</b> in '+(option?200:100)+' mL of solution. '+(option?'Twice the volume halves the concentration.':'Try diluting it.');break
 case 'balance':
  unit=value.toFixed(1)+' s';button=value<1?'Start':value<8?'Stop spin':'Restart'
  txt=value<1?'At rest, the nerve is already active.':value<8?(value<3?'<b>Right turn begins.</b> The right canal signals more strongly.':'Steady rotation. The cupula settles back toward the center.'):'<b>Spin ends.</b> The fluid keeps moving briefly. The signal reverses.';break
 case 'position':
  unit='+'+value+'%';button=option?'Stretch slowly':'Stretch fast'
  txt=!value?'At rest the fiber can still fire.':(option?'A faster stretch gives a bigger initial burst.':'A slow stretch raises firing more gradually.')+' The plot shows activity over time.';break
 case 'cold':
  unit=value+' °C';button=option?'Remove mint':'Add menthol'
  txt=option?'Same temperature. Menthol makes it easier for TRPM8 channels to open.':s>.6?'Cooling favors open TRPM8 channels.':'Fewer TRPM8 channels tend to open here. Try adding mint.';break
 }
 $('read').innerHTML=txt;$('try').textContent=button;$('unit').textContent=unit
 slider.setAttribute('aria-valuetext',unit);plot();draw();updateExchange()
}
let audio
$('try').onclick=()=>{
 if(id==='hearing'){
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC){$('read').textContent='Sound is unavailable here. The wave still shows the pitch.';return}
  audio=audio||new AC();audio.resume().catch(()=>{})
  const osc=audio.createOscillator(),amp=audio.createGain(),now=audio.currentTime
  osc.frequency.value=value;osc.connect(amp);amp.connect(audio.destination)
  amp.gain.setValueAtTime(0,now);amp.gain.linearRampToValueAtTime(.043,now+.04);amp.gain.linearRampToValueAtTime(0,now+.74)
  osc.start(now);osc.stop(now+.8);return
 }
 if(id==='sight')slider.value=value===507?650:507
 else if(id==='touch')slider.value=value===250?0:250
 else if(id==='balance')slider.value=value<1?1:value<8?8:1
 else option=!option
 respond()
}
slider.oninput=respond
const dots=Array.from({length:260},(_,k)=>[Math.sin(133*k)*.5+.5,Math.cos(k*k*.63)*.5+.5,.17+.72*Math.sin(47*k)**6])
let cellPins=[]
function draw(){
 if(!item)return
 const o=ctxOf(cell);if(!o)return
 const [g,w,h]=o;g.save();g.fillStyle='#a2e9ff'
 for(let [u,v,a] of dots){g.globalAlpha=.58*a*sin(v*PI)*sin(u*PI);g.fillRect(w*u,h*v,a*1.8,a*1.8)}
 g.restore()
 const points=drawSense(g,w,h,id,yaw+.083*sin(modelTime*.32),tilt,zoom,modelTime,current(value),id==='sight'?hue(value):'#9edfff',picked)
 cellPins=points
 const ys=[.21,.45,.738]
 for(let i=0;i<3;i++){
   const b=pins[i],r=i!==0,x0=r?w-b.offsetWidth-3:b.offsetWidth+3,y0=h*ys[i]
   const [x,y]=points[i],active=i===picked
   g.save();g.strokeStyle=active?'#ffe9b4':'#c5e7ff80';g.lineWidth=.93
   g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+(x-x0)*.54,y0);g.lineTo(x,y);g.stroke()
   g.beginPath();g.arc(x,y,5.5,0,tau);g.fillStyle='#091731';g.fill();g.stroke()
   g.beginPath();g.arc(x,y,2.5,0,tau);g.fillStyle=active?'#ffe19a':'#caf6ff';g.fill();g.restore()
 }
}
function describe(which){
 picked=which
 pins.forEach((p,k)=>p.setAttribute('aria-pressed',String(which===k)))
 $('inspect').innerHTML=which<0?'Drag to turn the model. Tap a label to look closer. <a href="#archive">See measured cells</a>':'<b>'+label.parts[which][0]+'</b> · '+label.parts[which][1]
 if((id==='hearing'&&which===2)||(id==='cold'&&which===1)||(id==='sight'&&which===0)){
   const a=$('closeLook').cloneNode(true);a.removeAttribute('id');$('inspect').append(a)
 }
 draw()
}
function state(){
 const icon=paused?'M5 3 19 12 5 21Z':'M5 3h5v18H5zm9 0h5v18h-5z'
 $('still').innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icon+'"/></svg>'
 $('still').title=paused?'Play movement':'Pause movement';$('still').setAttribute('aria-label',$('still').title)
}
$('still').onclick=()=>{paused=!paused;state()}
function setZoom(flag){
 if(!flag){zoom=1;yaw=.24;tilt=.20}
 else zoom=clamp(zoom*(flag>0?1.21:1/1.21),.66,1.85)
 draw()
}
for(let b of $('magnify').children)b.onclick=()=>setZoom(+b.dataset.zoom)
function rotate(c,fn){
 let p=null,dist=0
 c.onpointerdown=e=>{dist=0;c.setPointerCapture(e.pointerId);p=[e.clientX,e.clientY]}
 c.onpointermove=e=>{if(!p)return;dist+=Math.hypot(e.clientX-p[0],e.clientY-p[1]);fn((e.clientX-p[0])*.012,(e.clientY-p[1])*.012);p=[e.clientX,e.clientY]}
 c.onpointerup=e=>{
  if(!p||dist>5)return
  const b=c.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
  let best=30,hit=-1
  ;(c===road?centers:cellPins).forEach(([u,v],i)=>{let d=Math.hypot(x-u,y-v);if(d<best){hit=i;best=d}})
  if(hit>=0){if(c===road)identify(hit);else describe(hit)}
 }
 c.onlostpointercapture=()=>p=null
 c.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault()
 fn(.15*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),.15*((e.key==='ArrowDown')-(e.key==='ArrowUp')))}
}
rotate(cell,(dx,dy)=>{yaw-=dx;tilt=clamp(tilt-dy,-1.35,1.35);draw()})
rotate(road,dx=>{headAngle+=dx;drawPath()})
let centers=[]
const moves=['A flash quiets the rod. Less glutamate crosses the gap.','The bipolar cell responds to the drop. Its terminal releases more glutamate.','The change spreads along the AII’s lower branches to an electrical junction.','Current enters the terminal here. Glutamate carries the message across the next gap.','The ganglion cell fires spikes along its axon toward the brain.','The optic nerve carries spikes to a relay in the thalamus.','The last stretch reaches the visual cortex at the back of your head.']
function drawPath(){
 const o=ctxOf(road)
 if(!o||!label)return
 $('retinaWalk').hidden=id!=='sight'
 if(id==='sight'){
  $('seekSignal').value=Math.round(1000*(at+progress)/7)
  $('walkPlay').textContent=travel?'Pause signal':at===6&&progress===1?'Replay signal':'Play signal'
  $('walkNext').textContent=at===6?'Start over':at<4?'Next cell':'Next stop'
  if($('signalAction').textContent!==moves[at]){
    $('signalName').textContent=(at+1)+' / 7   ·   '+label.route[at][0]
    $('signalAction').textContent=moves[at]
  }
  if(at<5){centers=[];drawCircuit(...o,'relay',true,progress,headAngle,at);return}
 }
 centers=drawRoute(...o,id,label.route,at,progress,routeTime,headAngle)
}
$('walkPlay').onclick=()=>{$('playRoute').click();drawPath()}
$('walkNext').onclick=()=>identify((at+1)%7,!reduced.matches)
$('seekSignal').oninput=e=>{
 let n=7*e.target.value/1000
 identify(min(6,Math.floor(n)));progress=n-at;drawPath()
}
function identify(k,moving=false){
 at=k;travel=moving;progress=moving?0:1
 Array.from($('stations').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===at)))
 $('playRoute').textContent=moving?'Pause pathway':at===label.route.length-1?'Replay pathway':at?'Continue':'Play pathway'
 $('next').textContent=k===label.route.length-1?'First stop':'Next stop'
 drawPath()
}
$('centerRoute').onclick=()=>{headAngle=0;drawPath()}
$('next').onclick=()=>identify((at+1)%label.route.length)
$('playRoute').onclick=()=>{
 if(travel){travel=false;$('playRoute').textContent='Continue';return}
 if(at===label.route.length-1&&progress>=1)identify(0,true)
 else{if(progress>=1&&at>0)identify(at+1,true);else{if(!at&&progress>=1)progress=0;travel=true;$('playRoute').textContent='Pause pathway'}}
}
$('journey').onclick=()=>{
 $('relay').scrollIntoView({block:'start'});identify(0,!reduced.matches);setFreeze(true)
}
$('backToCell').onclick=()=>{window.scrollTo(0,0);travel=false;identify(at)}
function build(){
 $('stations').replaceChildren()
 label.route.forEach(([name,blurb],i)=>{
   let b=document.createElement('button');b.className='station';b.innerHTML=name+'<span>'+blurb+'</span>'
   b.onclick=()=>identify(i);$('stations').append(b)
 })
 identify(0)
}
function notes(){
 $('about').textContent=label.cell;$('method').textContent=item[14]
 const link=(name,url)=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+'</a>'
 const extra={sight:[['CIE 2019 · CIE spectral luminous efficiency for scotopic vision. International Commission on Illumination, Vienna. CSV reformatted as an array.','https://doi.org/10.25039/CIE.DS.gr6w4b5g'],['Curve licensed under CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],['The letter that inspired this gallery','../letters/#eyes']],touch:[['Vibration detection and sensitivity','https://pmc.ncbi.nlm.nih.gov/articles/PMC7308885/']],cold:[['Temperature and TRPM8 activation','https://pmc.ncbi.nlm.nih.gov/articles/PMC6618937/']]}
 $('refs').innerHTML=label.refs.concat(extra[id]||[]).map(a=>link(...a)).join('')
 $('allParts').innerHTML=label.parts.map(([name,blurb])=>'<dt>'+name+'</dt><dd>'+blurb+'</dd>').join('')
 $('notes').showModal();$('notes').scrollTop=0
}
$('openNotes').onclick=notes;$('close').onclick=()=>$('notes').close()
$('notes').onclick=e=>{if(e.target===$('notes')){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}}
// One physical stimulus, its immediate partner, and a way to test a prediction.
const answered=new Set(), detail=$('detailView')
let detailSeen=false,frozen=reduced.matches,phase=.23,sound=true,setupShown=false
const deepLinks={'ribbon-synapse':'hearing','mint':'cold'}
const links={
 sight:['Follow a flash through the retina','retina.html'],
 hearing:['Watch the ribbon synapse','#ribbon-synapse'],
 cold:['Watch the cold gates','#mint']
}
function setFreeze(v){
 frozen=v;$('freeze').textContent=frozen?'Play':'Pause'
}
function cutaway(){
 if($('exchange').hidden)return
 const o=ctxOf(detail);if(!o)return
 if(id==='hearing')drawRibbon(...o,phase,sound)
 if(id==='cold')drawCold(...o,phase,current(value),option)
 $('moment').value=Math.floor(phase*1000)
}
function updateExchange(){
 if($('exchange').hidden)return
 const mint=id==='cold'
 $('skinTemp').value=value;$('temp').textContent=value+' °C'
 $('change').textContent=mint?(option?'Remove menthol':'Add menthol'):(sound?'Try quiet':'Try sound')
 $('situation').textContent=mint?(option?'The thermometer stayed put. Menthol makes it easier for these gates to open.':'Leave the temperature here and add menthol. Can the nerve send a stronger signal without a cooler fingertip?'):(sound?'Sound bends the bristles. On the exciting part of the swing, more calcium enters the hair cell and more packets release their contents.':'Even in a quiet room, the hair cell can release a packet. The nerve can fire in silence.')
 cutaway()
}
function context(){
 const p=partners[id],mint=id==='cold',hearing=id==='hearing'
 $('recipient').textContent=p.partner;$('stimulus').textContent=p.input;$('onward').textContent=p.onward
 $('evidence').textContent=p.citation;$('evidence').href=p.source
 $('talk').hidden=true;$('moreTalk').setAttribute('aria-expanded','false');$('moreTalk').textContent='More context'
 $('closeLook').hidden=!links[id]
 if(links[id]){const [name,address]=links[id];$('closeLook').textContent=name;$('closeLook').href=address}
 $('exchange').hidden=!(mint||hearing)
 if(!mint&&!hearing)return
 phase=mint?.5:.23;sound=true;setFreeze(reduced.matches)
 $('coldPanel').hidden=!mint
 $('exchangeTag').textContent=mint?'Inside a fingertip  /  TRPM8':'Inside the cochlea  /  Ribbon synapse'
 $('exchangeTitle').innerHTML=mint?'Can a molecule <em>feel cold?</em>':'How does sound <em>cross a gap?</em>'
 $('explain').textContent=mint?'The blue dots are positive ions entering the nerve ending. Enough current can trigger a spike farther down the same cell. Its first stop on this route is the dorsal horn of the spinal cord.':'Gold dots of glutamate cross the gap. They open AMPA receptors on the lavender tip of a type I spiral ganglion neuron. If the voltage rises enough, that neuron fires a spike toward the brainstem.'
 detail.setAttribute('aria-label',$('explain').textContent)
 $('key').textContent=mint?'Green dots mark menthol. Gold spikes show a possible response. Channel shapes and firing rates are illustrative. The model leaves out adaptation.':'Cyan dots represent calcium. The gap is enlarged and events are slowed. Packet counts illustrate the difference between sound and quiet. This is a silent close-up.'
 $('detailSource').textContent=mint?'Human TRPM8 in 3D · PDB 8BDC':'Study of the hair cell synapse'
 $('detailSource').href=mint?'https://www.rcsb.org/3d-view/8BDC':p.source
}
$('moreTalk').onclick=()=>{
 const show=$('talk').hidden
 $('talk').hidden=!show;$('moreTalk').textContent=show?'Less context':'More context';$('moreTalk').setAttribute('aria-expanded',String(show))
}
$('freeze').onclick=()=>setFreeze(!frozen)
$('moment').oninput=e=>{setFreeze(true);phase=+e.target.value/1000;cutaway()}
$('change').onclick=()=>{
 if(id==='cold')option=!option
 else sound=!sound
 phase=id==='cold'?.5:.23;respond()
}
$('skinTemp').oninput=e=>{slider.value=e.target.value;respond()}
$('toBrain').onclick=()=>$('journey').click()
new IntersectionObserver(([entry])=>detailSeen=entry.isIntersecting).observe(detail)
new ResizeObserver(cutaway).observe(detail)
function progressText(){
 $('progress').textContent=answered.size+' of 8 explored'
}
function instrument(condition){
 const [number,alt]=puzzles[id][condition]
 option=alt;slider.value=number;respond()
 setupShown=condition==='setup'
 $('repeat').textContent=setupShown?'See the change':'See the start'
}
function mystery(){
 const puzzle=puzzles[id]
 $('mystery').open=false;$('question').textContent=puzzle.question;progressText()
 $('options').replaceChildren();$('round').hidden=true;$('answer').textContent=''
 puzzle.options.forEach((name,i)=>{
   const b=document.createElement('button');b.textContent=name
   b.onclick=()=>{
     answered.add(id);progressText();instrument('reveal')
     Array.from($('options').children).forEach((btn,j)=>{btn.setAttribute('aria-pressed',String(j===i))})
     $('answer').textContent=(puzzle.answer===i?'You got it! ':'Look again. ')+puzzle.why
     $('round').hidden=false
     $('another').textContent=answered.size<8?'Next mystery':'Explore another sense'
   }
   $('options').append(b)
 })
}
$('mystery').ontoggle=()=>{if($('mystery').open&&$('round').hidden)instrument('setup')}
$('repeat').onclick=()=>instrument(setupShown?'reveal':'setup')
$('another').onclick=()=>{
 const order=ids.slice(ids.indexOf(id)+1).concat(ids.slice(0,ids.indexOf(id)))
 const next=order.find(x=>!answered.has(x))||order[0]
 select(next);$('mystery').open=true;$('instrument').scrollIntoView({block:'start'})
 $('options').firstChild.focus({preventScroll:true})
}
function select(k,write=true){
 id=k;item=scenes[k];label=window.labels[k]
 if(write&&location.hash!=='#'+id)history.pushState(null,'','#'+id)
 tabs.forEach((b,i)=>b.setAttribute('aria-current',String(ids[i]===id)))
 const currentTab=tabs[ids.indexOf(id)],menu=$('menu')
 menu.scrollLeft=currentTab.offsetLeft-(menu.clientWidth-currentTab.offsetWidth)/2
 $('title').innerHTML=item[1]+' <br><em>'+item[2]+'</em>'
 $('physical').textContent=item[0]+'   /   '+label.physics
 $('invitation').textContent=item[3];$('quantity').textContent=item[4]
 $('vanish').hidden=id!=='sight'
 $('chartLabel').textContent=({sight:'Relative night sensitivity · CIE standard',hearing:'Pressure over time · 10 ms',touch:'Relative sensitivity · illustrative tuning',smell:'Receptor sites occupied · binding model',taste:'Concentration · 0 to 200 g/L',balance:'Cupula deflection over time · model',position:'Relative sensory drive over time · model',cold:'Channel opening tendency · model'})[id]
 $('cell').textContent=label.cell;$('where').textContent=label.place
 $('routeHeading').textContent='A human pathway  /  '+item[0]
 $('transduction').textContent=label.mechanism
 slider.min=item[5];slider.max=item[6];slider.step=item[7];slider.value=item[8]
 slider.style.setProperty('--range',id==='sight'?'linear-gradient(90deg,#9370ff,#5688ff 18%,#6fefe9 33%,#8be78c 46%,#ffea7d 60%,#ff5c62 84%,#a73859)':'linear-gradient(90deg,#4fabda,#8ff8ec)')
 pins.forEach((b,i)=>{b.textContent=label.parts[i][0]})
 $('bounds').innerHTML='<span>'+item[9]+'</span><span>'+item[10]+'</span>'
 $('routeName').textContent=item[11];$('pair').textContent=item[12];$('pair').href='pond.html#'+item[13]
 $('slider').setAttribute('aria-label',item[4])
 option=false;headAngle=0;picked=-1;modelTime=routeTime=0
 zoom=1;yaw=.24;tilt=.2
 context();mystery();build();respond();describe(-1)
 if(!first&&write&&window.scrollY>180)window.scrollTo(0,0)
 first=false
}
ids.forEach((name,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 28 28">'+drawings[i]+'</svg>'+scenes[name][0]
 b.onclick=()=>select(name);tabs.push(b);$('menu').append(b)
})
for(let i=0;i<3;i++){
 const b=document.createElement('button');b.className='pin';b.dataset.edge=i===0?0:1;b.style.top=[21,45,73.8][i]+'%'
 b.onclick=()=>describe(picked===i?-1:i);$('pins').append(b);pins.push(b)
}
const hash=()=>location.hash.slice(1)
function navigate(){
 const k=hash()||'sight'
 if(k==='signal'){
   if(id!=='sight')select('sight',false)
   $('journey').click()
 }else if(Object.hasOwn(deepLinks,k)){
   if(id!==deepLinks[k])select(deepLinks[k],false)
   $('exchange').scrollIntoView()
 }else if(k==='vanish'){
   if(id!=='sight')select('sight',false)
   $('vanish').scrollIntoView()
 }else if(ids.includes(k)){
   if(id!==k)select(k,false)
   window.scrollTo(0,0)
 }
}
window.addEventListener('hashchange',navigate)
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]')
 if(link&&link.hash===location.hash&&Object.hasOwn(deepLinks,hash())){
   e.preventDefault();navigate()
 }
})
select(ids.includes(hash())?hash():'sight',false);state()
if(hash()==='signal'||Object.hasOwn(deepLinks,hash()))navigate()
document.fonts.ready.then(()=>{draw();plot();drawPath();cutaway();if(hash()==='signal'||Object.hasOwn(deepLinks,hash()))navigate()})
const resize=new ResizeObserver(()=>{draw();plot();drawPath()})
for(let el of [cell,chart,road])resize.observe(el)
new IntersectionObserver(([e])=>seen=e.isIntersecting).observe(cell)
new IntersectionObserver(([e])=>pathSeen=e.isIntersecting).observe(road)
let last=0
function tick(ms){
 requestAnimationFrame(tick)
 if(!last)last=ms
 if(ms-last<47||document.hidden)return
 const delta=min(.12,(ms-last)*.001);last=ms
 if($('notes').open)return
 if(seen&&!paused){modelTime+=delta;draw()}
 if(detailSeen&&!frozen&&!$('exchange').hidden){phase=(phase+delta/4)%1;cutaway()}
 if(pathSeen&&travel){
   progress+=delta/3.4;routeTime+=delta
   if(progress>=1){if(at+1<label.route.length)identify(at+1,true);else identify(at)}
   else drawPath()
 }
}
requestAnimationFrame(tick)
})()
