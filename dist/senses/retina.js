(function(){
'use strict'
const $=id=>document.getElementById(id),canvas=$('scene'),g=canvas.getContext('2d')
const {min,max,sin,PI}=Math
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const path=['pigment','rod','bipolar','aii','split','ganglion','lgn','v1']
const names=['Protein','Rod','Bipolar','AII','Split','Spikes','LGN','Cortex']
const sides=['cone','horizontal','glia']
const examples={
 aii:['Turn a human AII in 3D','./#NMO_53280'],
 ganglion:['Turn a human ganglion cell','./#NMO_110415'],
 pigment:['Take this protein into Blender','#nodes'],
 bipolar:['Compare a different human bipolar type','./#NMO_53289'],
 v1:['Explore mouse visual cortex in the forest','../forest/']
}
let index=0,side='',bright=true,pocket=false,phase=.44,turn=0,auto=false,
 paused=reduced.matches,elapsed=0,last=0,seen=true,grab
const key=()=>side||path[index]
function content(k,on){
 const line=on?'ON':'OFF'
 const pages={
 pigment:['Bovine rhodopsin · X-ray structure','Where the photon stops',
 on?'The gold molecule is retinal, tucked inside a light sensor called rhodopsin. When it absorbs a photon, retinal changes shape. From here on we follow the effects of that change.':'A patch of sky grows dimmer. Fewer molecules of rhodopsin catch photons each second. A rod can report that decrease as well as an increase.',
 'What changes shape?',
 'Light changes 11-cis-retinal to all-trans-retinal at the C11=C12 bond. Zoom in to find the two white carbons. This is the dark structure. The glow locates the bond, without simulating the movement of atoms.'],
 rod:['Rod photoreceptor · Outer segment','A message made of '+(on?'less':'more'),
 on?'As the light grows stronger, tiny gates in the rod close. Its voltage falls. At the opposite end it releases fewer packets of glutamate, the chemical that talks to the next cell.':'As the light fades, more gates in the rod open. Its voltage rises and it releases more glutamate. The blue dots represent incoming light and the gold grains represent the message.',
 'From one protein to many channels',
 'Rhodopsin activates transducin, which activates an enzyme called PDE6. It breaks down cGMP. As cGMP falls, channels close in the outer membrane around the discs. Less current enters. At the terminal, less calcium enters and fewer packets are released.'],
 bipolar:['Rod bipolar cell · First synapse','A sign flips',
 on?'The rod sends less glutamate. That lets channels on the rod bipolar cell open. Its voltage rises, and it sends more glutamate to the AII amacrine cell.':'The rod sends more glutamate. Channels in the rod bipolar cell close. Its voltage falls and it releases less glutamate onto the AII amacrine cell.',
 'Why does the sign flip?',
 'Glutamate activates a receptor called mGluR6 on the rod bipolar cell. Its signaling keeps TRPM1 channels closed. A drop in glutamate releases that brake. This is an ON bipolar cell.'],
 aii:['AII amacrine cell · Inner retina','One cell, two messages',
 on?'The AII receives more glutamate, so its voltage rises. It shares current with an ON neighbor. At another branch it releases glycine, which quiets an OFF neighbor.':'The AII receives less glutamate. Its voltage falls. It passes less drive to the ON side and releases less glycine onto the OFF side. That frees the OFF neighbor to respond.',
 'Why two kinds of connection?',
 'Say “A two.” Gap junctions connect the interiors of two cells. A chemical synapse has a gap across which a messenger travels. The human tracing shows the shape of one AII. It cannot identify its individual partners.'],
 split:[line+' cone bipolar cell · Two parallel routes',on?'Through a tiny bridge':'A brake comes off',
 on?'Current crosses from the AII through a gap junction at the ON cone bipolar terminal. The terminal releases more glutamate, exciting an ON ganglion cell. Tap Dim to follow the other branch.':'With less glycine from the AII, an OFF cone bipolar terminal can release more glutamate. This excites an OFF ganglion cell. Tap Brighten to compare the electrical route.',
 'Did a cone catch this light?',
 'This route began in rods. The cone bipolar cells here also receive signals from cones. Rod signals join their circuits near the output terminals. Some AII cells also inhibit OFF ganglion cells directly.'],
 ganglion:[line+' ganglion cell · Optic nerve','A train of spikes',
 'A spot just got '+(on?'brighter':'dimmer')+'. The selected '+line+' ganglion cell can respond with more spikes. Its long axon is one of the fibers in your optic nerve. The next stretch takes us out of the eye.',
 'What travels?',
 'Spikes are brief changes in voltage regenerated along an axon. Their timing carries information. We follow one example from the temple side of the right retina, which views the left half of the scene.'],
 lgn:['Thalamus · Lateral geniculate nucleus','A map inside your head',
 'This axon stays on the right as it passes the optic chiasm. It talks to a cell in the LGN, a relay deep in the brain. Nearby parts of the picture still have neighbors on this map.',
 'Does every axon stay on this side?',
 'No. Axons from the nose side of each retina cross. Axons from the temple side stay on the same side. The optic tract carries them onward. Other ganglion cells reach different targets.'],
 v1:['V1 · Primary visual cortex','The flash reaches the back',
 'An LGN neuron sends its own axon through the optic radiation to the back of the brain. Here cells combine many signals. A tiny change in light can become part of an edge, a shape or a moving star.',
 'Try looking past a star',
 'On a clear night, try looking a little to one side of a faint star. Sometimes it pops into view. The very center of the human fovea has cones and no rods. A little farther out, rods are plentiful.'],
 cone:['Neighbor · Photoreceptor','Another way to catch light',
 'A cone has its own light-sensitive pigment. Different kinds of cones respond best to different wavelengths. Comparing their signals helps us tell colors apart in brighter light.',
 'Who listens?', 'ON and OFF cone bipolar cells read the same change in glutamate with opposite signs. Cones also talk to horizontal cells.'],
 horizontal:['Neighbor · Outer retina','What about next door?',
 'A horizontal cell collects signals from nearby photoreceptors and feeds information back to their terminals. The brightness around a spot can change the response to that spot.',
 'Where does this fit?', 'Lateral feedback helps create a difference between the center and surround of a receptive field. This side view leaves the forward rod route where you paused it.'],
 glia:['Neighbor · Support cell','A helper across layers',
 'A Müller cell stretches across the retina. Its fine branches take up glutamate from around synapses and help keep the chemical surroundings stable.',
 'Where does the glutamate go?', 'Müller cells can convert glutamate to glutamine. Neurons can use that glutamine to make more messenger. This support cell sits beside many handoffs.']
 }
 return pages[k]
}
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!(w&&h))return
 const d=min(devicePixelRatio||1,2)
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 }
 g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h)
 const k=key(),a=turn+(paused?0:.065*sin(phase*2*PI))
 if(k==='pigment')drawPigment(g,w,h,phase,a,pocket,bright)
 else if(k==='rod')drawSense(g,w,h,'sight',a,.18,1,phase*3.77,bright?.92:.14,'#86f8ff',0)
 else if(k==='lgn'||k==='v1'){
   drawRoute(g,w,h,'sight',[],k==='lgn'?4:5,min(1,phase*1.6),phase*3.5,a)
 }else{
   g.save();g.translate(0,46)
   drawCircuit(g,w,h-46,k,bright,phase,max(-.5,min(.5,a)))
   g.restore()
 }
}
function controls(){
 $('freeze').textContent=paused?'Animate':'Pause'
 $('freeze').setAttribute('aria-label',paused?'Animate model':'Pause animation')
 $('play').textContent=auto?'Pause journey':side?'Resume route':index===path.length-1?'Replay journey':'Play journey'
 $('previous').disabled=!side&&!index
 $('next').textContent=side?'Return':index===path.length-1?'Restart':'Next'
}
function render(write=true){
 const k=key(),[tag,title,what,how,detail]=content(k,bright)
 $('up').setAttribute('aria-pressed',bright);$('down').setAttribute('aria-pressed',!bright)
 $('kicker').textContent=tag;$('heading').textContent=title;$('what').textContent=what
 $('how').textContent=how;$('explanation').textContent=detail
 $('measured').hidden=!examples[k]
 if(examples[k])[$('measured').textContent,$('measured').href]=examples[k]
 $('focus').hidden=k!=='pigment'
 $('focus').textContent=pocket?'Whole protein':'Zoom to retinal'
 $('scale').textContent=k==='pigment'?'Nanometers · 1U19':k==='v1'||k==='lgn'?'Centimeters · Model':'Micrometers · Model'
 canvas.setAttribute('aria-label',tag+'. '+what+' Drag or use left and right to turn.')
 for(const [i,b] of Array.from($('stops').children).entries())b.setAttribute('aria-current',String(!side&&index===i))
 for(const b of $('neighbors').children)b.setAttribute('aria-pressed',String(b.dataset.key===side))
 controls();draw()
 if(write)history.replaceState(null,'','#'+k+(bright?'':'-off'))
}
function visit(i,extra='',play=false){
 index=i;side=extra;elapsed=turn=0;pocket=false;phase=paused?.62:0;auto=play
 $('deeper').open=false;render()
}
function align(){
 const el=document.querySelector('.mast')
 if(el.getBoundingClientRect().top<0)el.scrollIntoView({block:'start'})
}
names.forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name
 b.onclick=()=>{visit(i);align()};$('stops').append(b)
})
for(const b of $('neighbors').children)b.onclick=()=>{visit(index,b.dataset.key);align();canvas.focus({preventScroll:true})}
function light(on){bright=on;elapsed=0;phase=paused?.62:0;render()}
$('up').onclick=()=>light(true);$('down').onclick=()=>light(false)
$('focus').onclick=()=>{pocket=!pocket;turn=elapsed=0;auto=false;render()}
$('previous').onclick=()=>{visit(side?index:max(0,index-1));align()}
$('next').onclick=()=>{visit(side?index:(index+1)%path.length);align()}
$('play').onclick=()=>{
 if(side){visit(index);align();return}
 if(auto){auto=false;paused=true}
 else{
   if(index===path.length-1)visit(0)
   paused=false;auto=true;align()
 }
 controls()
}
$('freeze').onclick=()=>{paused=!paused;if(paused)auto=false;controls();draw()}
$('deeper').ontoggle=()=>{if($('deeper').open){auto=false;controls()}}
function rotate(delta){
 auto=false;turn+=delta
 if(!['pigment','rod','lgn','v1'].includes(key()))turn=max(-.5,min(.5,turn))
 controls();draw()
}
canvas.onpointerdown=e=>{grab=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onlostpointercapture=()=>grab=undefined
canvas.onpointermove=e=>{if(grab!==undefined){rotate((e.clientX-grab)*.012);grab=e.clientX}}
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowLeft'?-.15:.15)}}
function readHash(){
 const slug=location.hash.slice(1)
 if(slug==='nodes'){
   auto=false;controls()
   $('nodes').open=true;$('nodes').scrollIntoView({block:'start'})
   return
 }
 bright=!slug.endsWith('-off')
 const id=slug.replace(/-off$/,'')
 visit(max(0,path.indexOf(id)),sides.includes(id)?id:'')
}
const measures=[
 [1,'Nanometer','One nanometer is a billionth of a meter. Try the scale bar on the protein.'],
 [1200,'Rod disc','About 1.2 µm across, on average, in a study of human and mouse rod discs. That’s 1,200 nanometers.'],
 [53830,'Human AII','53.83 µm across the X axis of a single human AII tracing. About 45 disc diameters would fit across that span.'],
 [45000000,'Optic nerve','About 45 mm from eye to chiasm in an MRI study at age 20. This varies with growth and from person to person.']
]
function measure(i){
 $('marker').style.left=(Math.log10(measures[i][0])*12.5)+'%'
 $('reading').textContent=measures[i][2]
 Array.from($('sizes').children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
}
measures.forEach(([,label],i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>measure(i);$('sizes').append(b)})
measure(1)
if(location.hash==='#nodes')render(false)
readHash()
$('measured').onclick=e=>{
 if(key()==='pigment'&&location.hash==='#nodes'){e.preventDefault();readHash()}
}
window.addEventListener('hashchange',readHash)
new ResizeObserver(draw).observe(canvas)
new IntersectionObserver(([e])=>{seen=e.isIntersecting;last=0}).observe(canvas)
document.fonts.ready.then(draw)
function tick(now){
 requestAnimationFrame(tick)
 if(!last)last=now
 if(now-last<41)return
 const dt=min(.1,(now-last)/1000);last=now
 if(paused||document.hidden||!seen)return
 phase=(phase+dt/4)%1
 if(auto){
   elapsed+=dt
   if(elapsed>10){
     if(index===path.length-1){auto=false;controls()}
     else visit(index+1,'',true)
   }
 }
 draw()
}
requestAnimationFrame(tick)
})()
