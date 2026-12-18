'use strict';
const species=[
['Bumblebee','Ultraviolet gardens','Tap the two matching flowers. Blue light marks ultraviolet patterns that bees can see.','A match! Switch to Human clues. Can you still tell those flowers apart?','Bumblebees have receptors sensitive to ultraviolet, blue and green light. On some flowers the base of each petal absorbs ultraviolet light while the tip reflects it. Together the petals form a bull’s-eye that can guide a visitor toward the center.','The blue markings translate ultraviolet contrast for our eyes. These flowers, patterns and matching game are invented. The colors don’t tell us how the world looks to a bee. Choose flowers with the number keys 1, 2 and 3, or tab to each bloom.','12477309','#ffe59b'],
['Bat','Paint with echoes','Tap a moth to aim. Blue goes out. Gold comes back.','Try another moth. Blue call, gold echo. Time runs 100× slower.','A bat measures the wait between its call and each returning echo. An echo from twice as far away takes twice as long to come back.','Tap to steer a bat’s directional call. Curves show selected sound fronts. Echoes scatter in many directions. We show only the part coming back. Beam width and detection threshold are invented. At 343 m/s each round trip takes twice the distance divided by speed. Readouts give unscaled times. Chimes stand in for ultrasound.','7285367','#bda9ff'],
['Orb weaver','The singing web','Pluck a strand. Can you feel which way the silk pulls?','Follow the pulse along the spoke to the spider’s feet.','Vibrations reach the legs of an orb weaver through silk. Differences between signals on the spokes can tell it which way to turn.','The bright pulse marks a simplified route through a web. The plucked notes are a musical translation.','6544882','#9bf6ff'],
['Knifefish','Electric moonlight','Move a pebble near the fish to bend its electric field.','Move the pebble farther away. The field smooths out.','A weakly electric fish makes an electric field and senses tiny changes along its skin. An object with different electrical properties from water can distort the field.','The moving curves illustrate a disturbance, without solving the full electrical equations.','12239031','#7cfff2'],
['European robin','A compass in the dark','Tap the right sky, then the left, to flip the magnetic tilt.','Flip it again. The bird turns with the tilt.','A European robin can use the angle of Earth’s magnetic field to distinguish poleward from equatorward. In experiments, reversing the vertical component reversed the bird’s heading.','The slanted lines show tilt in a vertical slice. The compass and flight path are symbols. We don’t know exactly what a robin experiences.','p11688414','#c3f79c'],
['Pit viper','Warmth in the dark','Sweep the reeds for a little pocket of warmth.','A mouse! Its body gives off infrared radiation.','A pit viper has a heat-sensitive pit on each side of its face. Infrared radiation warms a delicate membrane there and activates nerves.','The glowing scan is a false-color map of warmth. Here you can move it like a flashlight.','2855400','#ffc69d'],
['Hawkmoth','A ribbon of perfume','Touch the flower at the start of the scented trail.','A delicious clue. Watch the moth follow the scent.','A hawkmoth can track airborne chemicals from a flower. Wind breaks the scent into scattered wisps that a flying moth samples with its antennae.','Gold specks mark a scent plume. The moth’s short looping trip is a sketch of the search.','4869250','#fff3b8'],
['Rainbow trout','Reading the current','Drag a stone above or below the trout to redirect the current.','Tiny sensors along the flank register changes in water flow.','A lateral line runs along the sides of a trout. Its sensory cells respond to nearby water movement, helping the fish sense currents and obstacles.','The dots on the fish light up where the illustrated disturbance is strongest. The lines are imaginary water trails.','p17023602','#9fd8ff'],
['Whirligig beetle','Two worlds at once','Touch above the waterline, then below it.','Wingbeats overhead. Fins below. One beetle senses both.','Each compound eye of a whirligig beetle has an upper and a lower part. At the surface the top parts look into the air as the lower ones look into water.','The two luminous windows show where different parts of the eyes look. The beetle can use both at once.','10889679','#97ffdb'],
['Barn owl','Two tiny clocks','Tap to rustle the grass. Which ear hears it first?','Move the rustle to the other side. The ears trade places.','A sound coming from one side reaches the near ear a little earlier. A barn owl uses this tiny time difference, together with differences in loudness, to locate a sound.','The dots mark two ears spread apart for clarity. Rings slow down the traveling sound. With sound on, listen in stereo.','5779116','#ffdda5'],
['Swallowtail','Taste with your feet','Tap each leaf to find a good nursery for a caterpillar.','Citrus! This swallowtail has found a nursery.','A female Asian swallowtail drums her front feet on leaves. Taste receptors there pick up a mixture of chemicals that can tell her the plant is suitable for her eggs.','Only the citrus leaf here has the right combination. The bright dots stand for chemicals.','6704861','#ffa9d2'],
['Dragonfly','Meet me up ahead','Tap a little ahead of the darting light to meet it in flight.','An interception! Try a different place along the path.','Dragonflies can steer to meet a moving insect in midair. Sensory neurons carry information about the direction of a small moving target to the flight system.','The dotted arc reveals the target’s path for this game. The dragonfly is playing tag with a light.','3545807','#adf6ff']
];
// Each human exercise isolates a clue or removes a visual translation.
// None of these scenes is a reconstruction of a creature's subjective view.
const comparisons=[
['A violet invitation','All three flowers look violet. Switch to Animal clues to uncover their ultraviolet patterns.','Your lens filters most ultraviolet light. Switch to Animal clues to see the hidden patterns.','Your eye’s cornea and lens absorb most ultraviolet light before it can reach the retina. These violet flowers illustrate what a person might see. The blue marks in Animal clues make ultraviolet contrast visible on your screen.','sight','https://pmc.ncbi.nlm.nih.gov/articles/PMC4763141/'],
['How far is the shore?','Turn on sound. Tap low for a nearby bank or high for a distant one. Listen for the echo.','Double the distance and the echo takes twice as long. Try a new height.','People can learn to judge distance by listening to echoes. Here an invented bank is 20 to 170 meters away. The second chime waits for a round trip at about 343 meters per second in air. The rings mark departure and return. In Animal clues the much shorter delays are stretched out.','hearing','https://pmc.ncbi.nlm.nih.gov/articles/PMC3441954/'],
['A fingertip on a string','Pluck the web. Watch the silk wobble. Which leg is closest?','Your fingertips can feel a vibrating string. Switch to Animal clues to follow the signal.','When a string shakes against a fingertip, it moves the skin. Several kinds of touch receptor respond. Pacinian corpuscles are especially sensitive to brisk vibration. Here you see the shake and can turn on sound to hear a musical cue.','touch','https://www.ncbi.nlm.nih.gov/books/NBK542288/'],
['A pebble in plain sight','Drag the pebble close to the fish. Can you tell what changed in the water?','Your eyes can track the stone. Switch to Animal clues to reveal the electric field.','Here the moving stone reflects visible light. Photoreceptors at the back of your eyes turn that light into signals. The curved lines in Animal clues give the invisible electric field a visible shape.','sight','https://www.nei.nih.gov/eye-health-information/healthy-vision/how-eyes-work'],
['A landmark in the sky','Tap the side with the moon to turn the robin toward it. Now try the other side.','A familiar landmark can help you get your bearings. How does the robin navigate?','We can recognize landmarks and use them to choose a direction. Here you use a fixed moon as your landmark for a moment. Animal clues replaces your steering with a demonstration of the bird’s response to magnetic inclination.','sight','https://pmc.ncbi.nlm.nih.gov/articles/PMC3866451/'],
['The shape in the reeds','Find the little mouse by its silhouette. Drag to search with a beam of visible light.','You found the mouse by sight. Switch to Animal clues to compare its heat signature.','Your skin can sense a change in temperature. Try resting one hand on your cheek. Ordinary vision gives you the outline of a mouse, while a heat map requires a different detector. The torch here brightens the visible scene.','cold','https://www.ncbi.nlm.nih.gov/books/NBK390/'],
['Where is the perfume?','Try to find the scented bloom by looks alone. Touch one to make a guess.','Odor molecules reach receptors inside your nose. Switch to Animal clues to see their trail.','An airborne molecule can reach a sensory neuron high in your nose. Many different receptors help us distinguish odors. There’s no actual perfume coming from the screen. The drifting specks in Animal clues make the invisible plume visible.','smell','https://health.nih.gov/health-topics-a-z/smell-and-taste-disorders'],
['Read the drifting specks','Drag the stone and watch the tiny specks. Where does the current bend?','You could also feel the push of water on your hand. Look for the trout’s sensors in Animal clues.','You can watch particles move with the water or feel water deform the skin of a submerged hand. Here the drifting flecks give the current away. The trout has specialized sensors distributed along its body.','touch','https://www.ncbi.nlm.nih.gov/books/NBK541068/'],
['A swimmer’s eyes','Tap below the surface to dip your eyes underwater. Tap above to bring them back into air.','Water and your cornea bend light similarly. Air inside goggles can bring the scene back into focus.','In air the front of your eye does much of the work of bending light. Underwater the difference between the two materials shrinks, and many swimmers see a blur. The soft fish represents this loss of focus. The beetle has separate fields for air and water.','sight','https://www.ncbi.nlm.nih.gov/books/NBK11079/'],
['Your two ears','Turn on stereo sound. Tap on the left, then on the right. Where does the chime seem to come from?','Your brain compares timing and loudness at both ears. Try a tap in the middle.','A sound to one side usually reaches the nearer ear earlier and louder. Here stereo panning emphasizes the difference in level. Switch to Animal clues for a greatly slowed timing cue. Playback depends on your speakers or headphones.','hearing','https://pmc.ncbi.nlm.nih.gov/articles/PMC4172152/'],
['A question of taste','Which leaf is citrus? Make a guess by color. Tap a leaf to see its name.','Taste cells sample dissolved chemicals. Switch to Animal clues to watch a butterfly try this with its feet.','You have taste cells in taste buds on your tongue and elsewhere in your mouth and throat. Smell contributes to flavor too. The leaf names are clues in an imaginary garden. Leave unfamiliar leaves to the butterflies.','taste','https://www.nidcd.nih.gov/sites/default/files/taste-disorders.pdf'],
['Catch half a second','Tap where the spark will be half a second from now. Try without a guide line.','You predicted a future position from motion. Switch to Animal clues to see the path.','Catching a ball involves using motion to predict where it will go. Here you have half a second to lead the spark. Animal clues draws its path for practice. The dragonfly has no such painted path in nature.','sight','https://pmc.ncbi.nlm.nih.gov/articles/PMC12011126/']
];
let human=false,echoDelay=0;
const $=id=>document.getElementById(id),screen=$('pond'),ctx=screen.getContext('2d'),scene=document.createElement('canvas'),guide=$('guide');
let c=ctx,W,H,Y,R,D,T=0,mode=0,key='lumi.senses.v1',got=new Set(),sound=null,playing=false,touch=false,px=0,py=0,events=[],taps=0,hits=0,last=-10,flash=-10,flip=1,found=0,selection=0,flight=-1,beeX=0,beeY=-.406,startX=0,startY=-.406,pinned=0;
const {sin,cos,PI,sqrt,atan2,exp,abs,hypot,floor,min,max}=Math, tau=2*PI, clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,f)=>a+(b-a)*f;
let seed=33;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function at(x,y,s=1,a=0){c.save();c.translate(x,y);c.scale(s,s);c.rotate(a)}
function out(){c.restore()}
function grad(x,y,x1,y1,...pal){let g=c.createLinearGradient(x,y,x1,y1);pal.forEach((v,i)=>g.addColorStop(i/(pal.length-1),v));return g}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function oval(x,y,a,b,f,r=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,tau);c.fill()}
function dot(x,y,a,f){oval(x,y,a,a,f)}
function ring(x,y,a,f,w=1,b=a){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.stroke()}
function path(d,f,s,w=.015){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}}
function line(x,y,u,v,col,w=.01){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function halo(x,y,r,color,power=1){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.globalAlpha*=power;rect(x-r,y-r,r*2,r*2,g);c.globalAlpha/=power||1}
function star(x,y,r,col){at(x,y,r);path('M0 -1 Q.04 -.06 .74 0 Q.04 .04 0 1 Q-.04 .06 -.74 0 Q-.04 -.06 0 -1',col);out()}
function both(f){for(let i of [-1,1]){c.save();c.scale(i,1);f(i);c.restore()}}
function eye(x,y,r=.04,col='#fffbdc'){dot(x,y,r,col);dot(x,y,r*.68,'#001628');dot(x-r*.2,y-r*.29,r*.23,'#fff')}
const ink='#092238',shell='#0b3549';
function leaf(x,y,z,rot,col,mid='#bbffdfa0'){
at(x,y,z,rot);
path('M0 0 Q-.48 -.28 0 -1 Q.53 -.21 0 0Z',col);
path('M0 0 Q-.48 -.28 0 -1 Q-.08 -.38 0 0','#002a4636');
line(0,0,0,-.85,mid,.009);
for(let i=1;i<5;i++)both(()=>line(0,-i*.14,.165-i*.011,-i*.14-.134,'#cafbea44',.005));
out()}
function flower(x,y,s,v=0,ang=0){
at(x,y,s,ang);halo(0,0,1.5,v?'#766aff':'#ffc244',.34);
for(let j=0;j<2;j++)for(let i=0;i<11;i++){
at(0,0,j?.77:1,(i+j*.5)*tau/11);
let p=grad(0,-1,0,0,...(v?['#edffff','#83e6ff','#7350ff','#17024a','#130046']:j?['#fffbe0','#ffda6c','#ffb629','#bc5f2a']:['#fffcd7','#ffc34b','#cc6425']));
path('M0 0 C-.33 -.44 -.31 -1.06 -.047 -.98 Q.08 -1.04 .16 -.89 Q.36 -.61 0 0',p,v?'#ffffff80':'#fff8c871',.008);
for(let k=-1;k<=1;k++)line(0,-.14,k*.098,-.84,v?'#fff5ffa0':'#fffdb478',.009);
if(v)for(let k=0;k<3;k++)dot(0,-.45-k*.098,.026-k*.005,'#80ffff');
out()}
dot(0,0,.283,v?'#311066':'#9b4921');for(let i=0;i<85;i++){let a=i*2.4,r=sqrt(i)*.029;dot(r*sin(a),r*cos(a),.029,v?(i%2?'#52ffff':'#d4ffff'):i%2?'#ffda76':'#eb8634')}out()}
function mothWing(id){
const col=id===10?['#161044','#084d78','#fc93be','#ffe9a9']:id===6?['#152952','#9989a3','#f3d399','#fff3d8']:['#233157','#70cacf','#b2fff1','#ebffff'];
const g=grad(.12,.02,.89,-.48,...col);
path('M.04 -.16 Q.61 -.53 .85 -.46 C1.02 -.41 .79 -.08 .57 .05 Q.11 .25 .04 -.16',g,col[3],.018);
path('M.06 -.04 C.71 -.02 .74 .32 .47 .46 L.45 .65 L.38 .44 Q.16 .49 .06 -.04',g,col[2],.017);
for(let j=1;j<=4;j++){line(.07,-.08,.53+j*.073,.075-j*.115,'#0f24447a',.015);dot(.56+j*.063,.07-j*.102,.029,col[3])}
dot(.42,.259,.094,col[0]);dot(.42,.26,.048,col[2]);dot(.42,.26,.022,col[3])
}
function creature(id,x,y,s,a=0,t=0){
at(x,y,s,a);let g=grad(0,-.6,0,.6,'#ddffff','#52c6bd','#105378','#111c49'),gold=grad(0,-.43,0,.34,'#fffe9e','#ffb429','#ef742d'),cream='#fff0d5',violet='#b6afe9';
switch(id){
case 0:
both(()=>{
path('M.16 -.17 Q.16 -.56 .42 -.62',null,ink,.036);dot(.42,-.62,.042,ink);
for(let i=0;i<3;i++)path('M.11 .03 L.34 '+(.12*i-.06)+' l.08 .14',null,ink,.035);
});
oval(0,.17,.305,.52,gold);c.save();c.beginPath();c.ellipse(0,.17,.307,.52,0,0,tau);c.clip();for(let i=0;i<3;i++)path('M-.4 '+(i*.231-.04)+' q.4 .19 .8 0',null,'#20192a',.112);c.restore();
both(()=>{at(.13,-.05,1,.13*sin(t*13));for(let j=0;j<2;j++){at(0,0,j?.7:1,j?.67:0);path('M0 0 C.32 -.68 1 -.52 .69 -.13 Q.46 .08 0 0',grad(0,0,.7,-.2,'#8bb1daaa','#f4ffffed','#9efffbb7'),'#fff',.018);path('M0 0 Q.51 -.28 .72 -.23 M.28 -.12 l.04 -.15 M.48 -.19 l.09 -.18 M.45 -.17 l.11 .088',null,'#7192ad',.012);out()}out()});
oval(0,-.256,.292,.24,'#221a26');both(()=>{oval(.214,-.291,.091,.128,'#32455a');dot(.23,-.32,.035,cream)});path('M-.13 -.431 Q0 -.56 .13 -.431 Q0 -.34 -.13 -.431',gold);break;
case 1:
both(()=>{at(0,0,1,.11*sin(6*t));path('M0 -.13 Q.58 -.63 .99 -.37 Q.72 -.21 .66 .14 Q.42 .01 .38 .3 Q.2 .15 .11 .42Z',grad(0,-.53,0,.45,'#a9b4ff','#535489','#272b57'),'#b1b6ea',.022);path('M.11 .12 L.54 -.37 L.38 .3 M.54 -.37 L.66 .14',null,'#cccff199',.018);out();path('M.04 -.13 Q.08 -.5 .27 -.55 Q.35 -.21 .1 -.07',violet)});oval(0,.08,.152,.34,'#56497c');dot(0,-.14,.214,'#332d51');both(()=>eye(.094,-.15,.052,'#fff1af'));oval(0,-.062,.047,.03,'#ffa9c3');break;
case 2:
both(()=>{for(let i=0;i<4;i++){let u=i*.29-.415;let f=.058*sin(t*3+i);path('M.05 0 L.54 '+(u+f)+' l.22 '+u*.8,null,ink,.06);path('M.05 0 L.54 '+(u+f)+' l.22 '+u*.8,null,'#feb764',.024);dot(.54,u+f,.032,cream)}});oval(0,.175,.31,.4,'#12263d');oval(0,.2,.24,.28,gold);star(0,.178,.23,ink);dot(0,-.19,.249,shell);both(()=>{eye(.088,-.22,.071);eye(.175,-.12,.036)});break;
case 3:case 7:
path('M-.18 -.15 Q-.49 -.51 -.51 -.35 L-.45 -.14',g);
at(-.65,0,1,.22*sin(t*4));path('M0 0 Q-.16 -.24 -.33 -.27 Q-.23 0 -.33 .27 Q-.12 .2 0 0',g);out();
path('M-.81 .02 Q.07 -.54 .79 -.1 Q.94 .04 .68 .14 Q.17 .48 -.81 .02',id===7?grad(0,-.27,0,.29,'#489e95','#9ad2c2','#f28595','#fff5cd'):g,'#8ff4ff',.019);
if(id===3){path('M-.77 .045 Q.16 .45 .67 .176 Q.26 .55 -.77 .045',null,'#74ffff',.033);line(-.68,.02,.63,-.034,cream,.019)}
else for(let j=0;j<22;j++)dot(-.51+j*.044,-.035-.12*abs(sin(j*8))*sin(j*.137),.02,ink);
at(.26,.01,1,.21*sin(t*3));path('M0 0 Q-.32 .07 -.24 .2 Q-.02 .17 0 0',g);out();
path('M.4 -.15 Q.31 .004 .43 .19',null,'#17305591',.018);eye(.61,-.04,.063);break;
case 4:
path('M-.39 .04 L-.93 -.26 L-.82 .07 L-.29 .21','#693e49');
oval(-.05,.06,.59,.377,grad(0,-.46,0,.42,'#745765','#cf8254',cream),-.18);
dot(.34,-.18,.357,'#84615d');oval(.382,-.066,.298,.34,'#fa8b45',.2);
path('M.625 -.22 L.89 -.165 L.636 -.1',ink);eye(.45,-.28,.074,ink);dot(.456,-.29,.023,'white');
path('M.11 -.06 Q-.08 -.42 -.78 .03 Q-.13 .3 .11 -.06','#564856');path('M.04 -.11 Q-.51 -.14 -.68 .028',null,cream,.019);break;
case 5:
oval(0,.34,.705,.22,'#174e46');path('M-.41 .36 C-.1 .02 .54 .48 .51 .11 S-.13 -.09 0 -.31',null,'#62b999',.18);for(let i=0;i<4;i++)dot(.11*i+.022,.033+i*.018,.037,'#fff4a6');
path('M0 -.61 Q.66 -.64 .212 -.19 Q0 .09 -.212 -.19 Q-.66 -.64 0 -.61',g,'#b6fff1',.023);
both(()=>{eye(.18,-.428,.076,'#ffef9a');dot(.082,-.272,.023,ink)});path('M0 -.21 L0 -.02 L.048 .04 M0 -.02 L-.048 .04',null,'#ff9d98',.022);break;
case 6:case 10:case 11:
both(()=>{at(0,0,1,.069*sin(t*11));if(id===11){for(let j=0;j<2;j++){at(0,-.14+j*.17,1,j*.48-.25);oval(.46,0,.47,.118,grad(.1,0,.9,0,'#75ffff91','#e8ffffff','#6edbfb7e'));line(.11,0,.89,0,'#397694',.014);for(let k=0;k<7;k++)line(.15+k*.1,-.068,.23+k*.1,.082,'#72a6b6',.01);out()}}else {c.scale(.944+.055*cos(t*11),1);mothWing(id)}out();if(id!==11)path('M.03 -.22 Q.08 -.47 .235 -.537',null,cream,.022)});
oval(0,.083,.083,id===11?.64:.411,ink);for(let i=0;i<7;i++)oval(0,-.125+i*.093,.057,.03,id===11?'#71f1f9':'#ffd485');
dot(0,-.246,.123,ink);both(()=>{dot(.083,-.29,.072,g);dot(.1,-.314,.021,'white')});break;
case 8:
both(()=>{for(let j=0;j<3;j++)path('M.18 0 L.45 '+(j*.31-.35)+' l.16 .08',null,'#ffd492',.045)});
oval(0,-.33,.34,.288,ink);oval(0,.147,.419,.574,g,0);path('M0 -.361 L0 .703 M-.366 -.065 Q0 -.211 .366 -.065',null,ink,.029);
both(()=>{eye(.171,-.431,.076);oval(.192,.148,.063,.157,'#bcfff28a')});break;
case 9:
oval(0,.14,.5,.596,'#bf8152');oval(0,.278,.338,.426,cream);
path('M0 .35 C-1 -.07 -.48 -.87 0 -.55 C.48 -.87 1 -.07 0 .35','#ffeed5','#e2ac74',.047);
both(()=>{oval(.223,-.198,.126,.143,'#d8ba91',.41);eye(.222,-.204,.099,ink);dot(.19,-.243,.028,'white');for(let j=0;j<3;j++)dot(.08+j*.07,.419+.05*sin(j*3),.021,'#cf8e58')});path('M-.061 -.106 L0 .1 L.061 -.106','#d18a43');break;
}
out()}

// A single lake, seen from shore, in moonlight, or just beneath the surface.
function fit(){
const box=$('field').getBoundingClientRect(),m=screen.getBoundingClientRect();
W=m.width;H=m.height;D=min(2,window.devicePixelRatio||1);Y=box.y-m.y+box.height*.476;R=max(1,min(.47*W,.455*box.height));
if(mode===0)layoutGarden(box,m)
scene.width=screen.width=Math.round(W*D);scene.height=screen.height=Math.round(H*D);backdrop()
}
function backdrop(){
c=scene.getContext('2d');c.setTransform(D,0,0,D,0,0);c.lineCap='round';seed=3610231;
if(mode===0){paintGarden();c=ctx;return}
const water=[3,7].includes(mode),night=[1,2,4,5,6,9].includes(mode),h=mode===8?Y:Y+.119*R;
let X=W*.717,moon=Y-min(R*.736,Y*.52),u=min(Y,W*.52),a=night?'#090f2e':'#062244',b=night?'#354782':'#306d9a',f=night?'#aba4d8':'#acf5d6';
rect(0,0,W,h,grad(0,-5,0,h,'#01081b',a,b,f));
halo(X,moon,u*.93,night?'#958cff':'#4fedff',.34);
// Bands of light in a sky dotted with stars.
for(let j=0;j<2;j++){
for(let i=-6;i<W+6;i+=3){
let x=i/W, y=h*(.47+.1*j+.102*cos(8*x+1.3*j)+.08*sin(x*11+2*j)),ht=(.14+.07*sin(x*15)+.08*rand())*h;
rect(i,y-ht,3,ht*1.65,grad(i,y-ht,i,y+ht*.65,'#3dfbd100',night?'#b48df122':'#4dffd02e','#a9eff600'))
}}
for(let i=0;i<Math.floor(W*h/1050);i++){
let x=rand()*W,y=rand()*h,r=rand();
if(r>.948)star(x,y,r*4.2,'#e3fffd');else dot(x,y,.45+r*.68,'#d3fffd98')
}
let m=u*.068;halo(X,moon,5.5*m,'#ffe4b870',.75);
ring(X,moon,m*1.39,'#e6ffff47',.85);ring(X,moon,m*1.56,'#e6ffff21',.7);
dot(X,moon,m,grad(X,moon-m,X,moon+m,'#fffcd5','#fffec8','#ffeaa7'));
for(let j=0;j<7;j++){
let x=rand()*W,y=h*(.52+rand()*.36);
for(let i=0;i<10;i++)oval(x+rand()*u*.43,y+rand()*.041*h,u*(rand()*.123+.038),.25+rand()*1.8,'#c5f8ff29')
}
function fir(x,y,z,col){
line(x,y,x,y-z,col,z*.018);
for(let i=0;i<7;i++){
let w=z*(i*.023+.035),v=y-z+i*.106*z;c.beginPath();c.moveTo(x,v);c.lineTo(x+w,v+z*.29);c.lineTo(x,v+z*.23);c.lineTo(x-w,v+z*(.27+rand()*.02));c.closePath();c.fillStyle=col;c.fill()
}}
for(let j=0;j<4;j++){
let col=['#6675a6','#385986','#1a4063','#0a2d44'][j],lst=[];
c.beginPath();c.moveTo(-5,h+3);
for(let x=-4;x<W+5;x+=2){
let k=x/W,q=abs(k-.54)*1.85,z=h*(.99-.022*(3-j)-(.23+.25*q)*(.17+q*.37+.14*sin(k*14+j)+.06*sin(k*38+j))*(1.36-.24*j))+(rand()-.5)*2;
lst.push([x,z]);c.lineTo(x,z)
}
c.lineTo(W+8,h+5);c.closePath();c.fillStyle=col;c.fill();
if(j>1)for(let [x,y] of lst)if(rand()<.8)fir(x,y+4,5+min(.12*h,44)*rand()*(j-1.9),col);
}
rect(0,h,W,H-h,grad(0,h,0,H,night?'#50609b':'#3ea1b5','#093b59','#051728','#020914'));
if(!water&&mode!==8){
c.save();c.translate(0,h*2);c.scale(1,-1);c.globalAlpha=.39;c.drawImage(scene,0,0,W*D,h*D,0,0,W,h);out()
}
for(let i=0;i<W*.95;i++){
let x=rand()*W,y=h+rand()*(H-h)*.8,l=rand()*(7+u*.111),d=abs(x-X);
line(x-l/2,y,x+l/2,y,d<m*(rand()*3+.3)?'#ffefb391':rand()<.52?'#0834556f':'#9aeaffe0'.slice(0,7)+'35',rand()*1.9+.32)
}
for(let j=0;j<2;j++){
let col=j?'#031d31':'#06253c',q=j?.104:.174;
for(let side=0;side<=1;side++)for(let k=0;k<52;k++){
let z=rand(),x=W*abs(side-q*z),height=(1-z*.91)*(.19+rand()*.61)*h*(j?1.1:.66);fir(x,h+6,height,col)
}}
if(water||mode===8){
let y=mode===8?Y:0;
rect(0,y,W,H-y,grad(0,y,0,H,'#238393','#145076','#052e49','#051229'));
for(let i=0;i<46;i++){
let x=W*rand(),k=u*(.016+.32*rand());
c.beginPath();c.moveTo(x,y);c.lineTo(x+k,y);c.lineTo(x-.1*W,H*.92);c.lineTo(x-k-.11*W,H*.92);c.closePath();c.fillStyle=grad(0,y,0,H*.91,'#baffff12','#baffff00');c.fill();
if(mode===8)line(x,y+rand()*3,x+k*.9,y+rand()*4,'#ccffefae',rand()*2+.4);
}
if(mode!==8)halo(W*.5,0,H*.79,'#79ffe6',.36)
}
for(let i=0;i<38;i++){
let side=rand()<.5?-1:1,y=h+(H-h)*(.025+.52*rand()),x=W*(.5+side*(.24+.27*rand())),L=(y-h)*.12+4;
if(!water&&mode!==8){
oval(x,y,L,L*.21,'#061b32a2');oval(x,y-3,L*.92,L*.205,grad(x,y-7,x,y,'#31b1a1','#126d72'));
if(rand()>.71)flower(x,y-L*.32,L*.28,0,rand())
}}
for(let side of [-1,1]){
let edge=(side+1)*W*.5;for(let i=0;i<61;i++){
let x=edge-side*rand()*min(W*.21,290),y=h+rand()*(H-h),r=rand()*.32+.09;
let d=abs(x-W*.5)/W;
if(d<.37&&y<Y+R*.69)continue;
let l=u*r*(.55+y/H),k=(rand()-.76)*1.1*side;
if(i%7===0){line(x,y,x+k*l,y-l,'#37c29c',1.4);oval(x+k*l,y-l,l*.029,l*.12,'#cf9053',k);star(x+k*l,y-l*1.1,3,'#ffff9b')}
else leaf(x,y,l,k,i%3===0?'#127578':i%3===1?'#074c5b':'#082e45','#63cebd60')
}}
rect(0,0,W,H,grad(0,0,0,H,'#04132811','#04132805','#0314321f','#030b18a0'));
if(night)rect(0,0,W,H,'#0a08313a');
for(let side of [-1,1]){
let edge=side<0?0:W,ww=min(.18*W,216);rect(side<0?0:W-ww,0,ww,H,grad(edge,0,edge-side*ww,0,'#00153275','#03092200'))
}
c=ctx
}

// The visible flower is identical under both lenses. A second, petal-clipped
// layer translates ultraviolet contrast. Layout also drives all input targets.
let gardenArt={},beds=[],hover=[],round=0,patterns=[0,1,0],first=-1,pair=[],wideGarden=false
const patternNames=['rays','dots','rings']
const bloomButtons=[...$('flowers').children]
function blooms(){return beds}
function loadGarden(){
 if(gardenArt.bee)return
 for(const id of ['bee','bloom','garden']){
  const art=new Image()
  gardenArt[id]=art
  art.onload=()=>{
   if(id==='bee')$('tray').children[0].replaceChildren(portrait(0))
   if(mode===0){backdrop();frame()}
  }
  art.src=(id==='bloom'?'violet':id)+'.webp'
 }
}
function ready(art){return art&&art.complete&&art.naturalWidth>0}
function layoutGarden(box,m){
 wideGarden=W>box.height*1.6
 const sy=min(1.6,box.height*.47/R)
 const space=min(1.33,W/(R*3.46))
 beds=wideGarden?[[.18*space,-.47,.49],[1.23*space,-.22,.52],[.47*space,.53,.51]]:
  [[-.59,.045*sy,.44],[.555,-.026*sy,.462],[-.013,.669*sy,.46]]
 hover=wideGarden?[-.94*space,-.08,min(1.72,1.42*space)]:[-.065,-.507*sy,min(1.34,sy*.979)]
 bloomButtons.forEach((b,i)=>{
  const [x,y,r]=beds[i]
  Object.assign(b.style,{left:W*.5+x*R+'px',top:Y+m.y-box.y+y*R+'px',width:2*r*R+'px',height:2*r*R+'px'})
 })
 nameBlooms()
}
function nameBlooms(){
 bloomButtons.forEach((b,i)=>{
  b.setAttribute('aria-label',['Left','Right','Lower'][i]+' flower, '+(human?'violet petals':'violet '+patternNames[patterns[i]]))
  b.setAttribute('aria-pressed',String(!human&&(pair.includes(i)||first===i)))
  b.setAttribute('aria-keyshortcuts',String(i+1))
 })
}
function patternHint(){
 if(human)return comparisons[0][1]
 if(pair.length)return species[0][3]
 if(first>=0)return 'You chose '+patternNames[patterns[first]]+'. Find a flower with the same pattern.'
 return species[0][2]
}
function newPair(){
 round++
 const common=round%3
 const odd=(round*2+1)%3
 patterns=[common,common,common];patterns[odd]=(common+(round%2?2:1))%3
 first=-1;pair=[];found=0;taps=0;last=flash=-10;selection=-1
 renderLabels();fit();frame()
}
function chooseBloom(i){
 const [x,y]=beds[i];play(x,y);frame()
}
bloomButtons.forEach((b,i)=>b.onclick=()=>chooseBloom(i))
$('shuffle').onclick=newPair
function petalMask(kind){
 const image=document.createElement('canvas'),prev=c
 const size=image.width=image.height=min(800,max(240,Math.ceil(R*D*1.1)))
 c=image.getContext('2d');c.translate(size/2,size/2);c.scale(size/2,size/2)
 if(ready(gardenArt.bloom))c.drawImage(gardenArt.bloom,-1,-1,2,2)
 else flower(0,0,.97)
 if(kind>=0){
  c.globalCompositeOperation='source-atop'
  // Fine, clipped false-color guides leave the real petal texture visible.
  c.shadowColor='#78eeff';c.shadowBlur=size*.016
  for(let i=0;i<5;i++){
   at(0,0,1,tau*i/5+.04)
   if(kind===0){
    for(let k=-2;k<=2;k++){
     at(0,0,1,k*.088)
     path('M0 -.32 Q.06 -.52 0 -.84',null,k?'#70eaffaa':'#edffff',k?.013:.035)
     out()
    }
   }else if(kind===1){
    for(let j=-1;j<=1;j++)dot(j*.114,-.64+abs(j)*.09,j?.039:.069,'#baffff')
   }else{
    for(let r of [.54,.63]){c.beginPath();c.arc(0,0,r,-PI/2-.59,-PI/2+.59);c.strokeStyle='#acffff';c.lineWidth=.032;c.stroke()}
   }
   out()
  }
 }
 c=prev;return image
}
function paintGarden(){
 rect(0,0,W,H,grad(0,0,0,H,'#090c24','#20174b','#043a47','#07142e'))
 const image=gardenArt.garden,side=max(W,H)
 if(ready(image))c.drawImage(image,(W-side)/2,(H-side)/2,side,side)
 rect(0,0,W,H,grad(0,0,0,H,'#040b23b8','#060d2320','#060d2318','#040b236e','#040b23e0'))
 halo(W*.5,Y,R*1.4,'#1d1367',.45)
 // Distinct heights, petal rotations and stem curves give the bed depth.
 at(W/2,Y,R)
 for(let [i,[x,y,r]] of beds.entries()){
  const dx=i===1?.43:-.34
  at(x,y)
  const d='M0 0 q'+dx+' .66 '+dx*.37+' 2.6 v'+(H/R)
  path(d,null,'#051b2a',.047);path(d,null,grad(0,0,0,2,'#93c581','#2d7268','#112043'),.033)
  for(const side of [-1,1]){
   at(dx*.48,side===1?.79:.91,side===1?.57:.47,side*(1.08-.107*i))
   const outline='M0 0 Q-.4 -.379 0 -1 Q.37 -.325 0 0'
   path(outline,grad(-.2,-.28,.172,-.71,'#0b1c34','#0e4c4e','#28685a','#467d64'),'#68937c80',.006)
   path('M0 0 Q-.4 -.379 0 -1 Q-.05 -.395 0 0','#030c2758')
   path('M0 0 Q-.05 -.395 0 -.963',null,'#8bc39999',.008)
   c.clip(new Path2D(outline))
   for(let j=0;j<28;j++){
    const y=-.007-j*.035
    for(let k of [-1,1]){
     c.beginPath();c.moveTo(-.019,y);c.quadraticCurveTo(.156*k,y-.137,.17*k,y-.294)
     c.strokeStyle=j%4?'#68abb022':'#79b5ad6e';c.lineWidth=.006;c.stroke()
    }
   }
   out()
  }
  out()
 }
 const layers=new Map()
 for(let [i,[x,y,r]] of beds.entries()){
  const kind=human?-1:patterns[i]
  if(!layers.has(kind))layers.set(kind,petalMask(kind))
  at(x,y,r,[.06,-.33,.28][i])
  halo(0,0,1.51,'#ffcb68',.36)
  c.drawImage(layers.get(kind),-1.02,-1.02,2.04,2.04)
  out()
 }
 out()
}
function gardenFlight(dt){
 const time=gentle?0:T
 const [hx,hy,size]=hover
 const goal=beds[selection]||hover
 const x=hx+.061*sin(time*1.5),y=hy+.028*sin(time*3.4)
 const approach=gentle?1:clamp(dt*2),leave=gentle?1:clamp((dt-.85)/.85)
 const u=approach**2*(3-2*approach),v=leave**2*(3-2*leave)
 const reach=max(-W/(2*R)+.38,goal[0]-.242)
 beeX=mix(mix(startX,reach,u),x,v)
 beeY=mix(mix(startY,goal[1]-.32,u)-.15*sin(u*PI),y,v)-.17*sin(v*PI)
 if(!human)for(const i of pair.length?pair:first<0?[]:[first]){
  const [a,b,r]=beds[i]
  halo(a,b,r*1.28,'#fff0a8',.15)
  ring(a,b,r*.985,'#fffed9',2.3/R)
  for(let k=0;k<3;k++){
   const j=k*tau/3+time*.58
   sparkle(a+r*.985*cos(j),b+r*.985*sin(j),.056,'#ffe49e')
  }
 }
 if(!gentle&&selection>=0&&dt<1.45)for(let j=0;j<19;j++){
  const a=j*2.4,d=dt*(.16+.03*(j%9))
  sparkle(goal[0]+sin(a)*d,goal[1]+cos(a)*d-.25*dt,(1-dt/1.45)*.04,'#ffe98a')
 }
 const extent=mix(size,.795,u*(1-v))
 at(beeX,beeY,extent,.035*sin(time*2.17)+.15*(1-v))
 halo(0,0,.74,'#ffe599',.24)
 if(ready(gardenArt.bee))c.drawImage(gardenArt.bee,-.5,-.5,1,1)
 else creature(0,0,0,.48,.45,time)
 out()
}

function sparkle(x,y,r,col){halo(x,y,r*3,col,.48);star(x,y,r,'#fffde5')}
function fireflies(){
seed=304;
for(let i=0;i<47;i++){
let p=rand()*13,q=.5+.49*cos(T*1.5+p),x=rand()*W+sin(T*.51+p)*11,y=rand()*H*.72+cos(T*.8+p)*7;
c.globalAlpha=.26+q*.74;
if(mode===3||mode===7){ring(x,(y+H*.75-T*12%(H*.75))%(H*.75),rand()*2.9+1,'#c3fcff8e',1)}
else if(i%3)sparkle(x,y,1.5+q*3,i%2?'#abffe8':'#ffdc65');
else dot(x,y,.76+q,'#fff9ae');
c.globalAlpha=1;
}}
const moths=[[-.72,-.32],[.08,-.8],[.69,-.08],[-.23,-.06]]
// One unit is 2 m. Sound travels at 343 m/s, shown 100 times slower.
function aimCall(x,y){
 const [i]=nearest(moths,x,y)
 const [u,v]=moths[i],angle=Math.atan2(v-.66,u),sx=.095*cos(angle),sy=.66+.095*sin(angle)
 const targets=moths.map(([a,b],j)=>{
  const theta=Math.atan2(b-sy,a-sx),d=hypot(b-sy,a-sx)
  return {a,b,j,theta,d,gain:Math.exp(-(((theta-angle)/.49)**2))}
 }).filter(m=>m.gain>.18).sort((a,b)=>a.d-b.d)
 return {sx,sy,angle,targets,t:T}
}
function front(x,y,angle,r,width,color,weight){
 if(r<.01)return
 c.beginPath();c.arc(x,y,r,angle-width,angle+width)
 c.strokeStyle=color;c.lineWidth=weight;c.stroke()
}
function sonar(){
 const e=events[0]||aimCall(0,-.8),{sx,sy,angle,targets}=e
 const r=events.length?(T-e.t)*1.715:-1
 at(sx,sy,1,angle)
 let g=c.createLinearGradient(0,0,1.6,0);g.addColorStop(0,'#8bffff52');g.addColorStop(1,'#5789ee00')
 c.beginPath();c.moveTo(0,0);c.arc(0,0,1.78,-.645,.645);c.fillStyle=g;c.fill();out()
 for(let k=0;k<4;k++)if(r<1.92)front(sx,sy,angle,r-k*.046,.64,k?'#77eaff88':'#cbffff',k?.007:.015)
 moths.forEach(([a,b],j)=>{
  const m=targets.find(m=>m.j===j)
  c.globalAlpha=m?1:.55
  if(m&&r>=m.d&&r<2*m.d+.1)halo(a,b,.31,'#ffc467',.96)
  creature(6,a,b,.183,.96,T);outAlpha()
 })
 for(const {a,b,theta,d,gain} of targets){
  if(r>d&&r<2*d){
   c.globalAlpha=.52+.48*gain
   for(let k=0;k<3;k++)front(a,b,theta+PI,r-d-k*.036,.27,k?'#ffb34295':'#ffef96',k?.008:.016)
   outAlpha()
  }
  if(r>=2*d&&r<2*d+.34)halo(sx,sy,.4,'#ffd971',1-(r-2*d)/.34)
 }
 creature(1,0,.66,.35,angle+PI/2,T)
 if(events.length){
  const hit=targets.filter(m=>r>=2*m.d)
  const title=hit.length?hit.map(m=>(4000*m.d/343).toFixed(1)+' ms').join(' · ')+'  returned':r<targets[0].d?'Call traveling out':'Echo traveling back'
  if($('readout').textContent!==title)$('readout').textContent=title
 }
}
function mouse(x,y,s,hot){at(x,y,s);let col=hot?'#ffbd62':'#112942';if(hot){halo(0,0,2,'#ff4a57',.87);halo(0,0,1.28,'#ff9545',.95)}
path('M-.41 .1 C-.7 .32 -1 .02 -.89 -.25',null,col,.039);oval(-.07,.013,.502,.316,col);oval(.37,-.065,.32,.224,col,.25);dot(.256,-.294,.148,col);dot(.25,-.293,.078,hot?'#f8f691':'#284866');dot(.689,0,.046,ink);eye(.463,-.127,.046);if(hot)halo(-.095,-.014,.427,'#fffed3',.91);out()}
function arc(x,y,r,color){if(r<=0||r>3)return;ring(x,y,r,color,.009)}
function dart(t){return [.74*sin(t*1.22),-.072+.473*sin(t*2.44+.68)]}
function vectorPath(fn,n,col,w=.006){
c.beginPath();for(let k=0;k<=n;k++){let [x,y]=fn(k/n);if(!k)c.moveTo(x,y);else c.lineTo(x,y)}c.strokeStyle=col;c.lineWidth=w;c.stroke()
}

const leaves=[[-.624,.16],[0,.297],[.624,.112]];
function frame(){
c=ctx;c.setTransform(D,0,0,D,0,0);c.lineCap='round';c.drawImage(scene,0,0,W,H);if(mode!==0||!gentle)fireflies();at(W*.5,Y,R);
let dt=T-last,h=T-flash,gl=species[mode][7],x=px,y=py,w=W*.54/R,dr=.025*sin(T*1.8);
switch(mode){
case 0:gardenFlight(dt);break
case 1:{
if(!human)sonar()
else if(taps)for(const [time,col] of [[dt,'#cbfcff'],[dt-echoDelay,'#ffe594']]){
 if(time>=0&&time<.45){c.globalAlpha=1-time/.45;arc(x,y,time*.95+.04,col);outAlpha()}
}
break}
case 2:{
let n=19,turn=j=>j*tau/n+.19,pt=(j,r)=>[r*cos(turn(j)),r*sin(turn(j))];
for(let j=0;j<n;j++){let [u,v]=pt(j,2.6);line(0,0,u,v,'#cdfffab8',.006)}
for(let k=1;k<=13;k++){let r=.075*k;c.beginPath();
for(let j=0;j<n;j++){
let [x0,y0]=pt(j,r),[x1,y1]=pt(j+1,r);if(!j)c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)*.461,(y0+y1)*.461,x1,y1);
if((j*7+k*11)%29===0){c.strokeStyle='#d7f8ffab';c.lineWidth=.005;c.stroke();dot(x1,y1,.014,'#e4ffff');c.beginPath();c.moveTo(x1,y1)}
}c.strokeStyle='#d7f8ffab';c.lineWidth=.005;c.stroke()}
for(let e of events){
let j=Math.round((atan2(e.y,e.x)-.19)*n/tau),r=min(1,hypot(e.x,e.y)),k=T-e.t;
if(k<1.65){
c.globalAlpha=1-k/1.65;let [ox,oy]=pt(j,r);
vectorPath(v=>{let [u,z]=pt(j,v*r);return [u+.019*sin(28*v+23*k)*sin(PI*v),z]},42,human?'#f9ffff':'#ffef9d',.013);
if(!human){sparkle(ox,oy,.055,gl);sparkle(...pt(j,r*max(0,1-k*1.7)),.086,'#fffcb8')}outAlpha()
}}
creature(2,0,0,.296,dt<2?atan2(y,x)+PI*.5:0,T);break}
case 3:case 7:{
if(!taps){x=.51*cos(.7*T);y=-.411+.093*sin(T)}
let electric=mode===3;
function distort(px,py){let dx=px-x,dy=py-y,r=sqrt(dx*dx+dy*dy)+.001,f=(electric?.208:.165)*exp(-5*r*r)/r;return [px+dx*f,py+dy*f]}
for(let j=-10;j<=10;j++){
if(electric&&(human||j===0))continue;
let a=abs(j),r=j*.108;
let fn=v=>electric?distort(cos(v*PI)*(.48+.052*a),sin(v*PI)*r):distort(-w+2*w*v,r+.034*sin(v*w*11+T*2+j*.197));
if(!human)vectorPath(fn,electric?70:128,electric?'#6efff5af':'#a5ddff9e',.0054);
let u=(T*.287+a*.8)%1;if(!human)sparkle(...fn(u),.029,gl);else for(let k=0;k<5;k++)dot(...fn((u+k*.2+j*.013+1)%1),.008,'#e1fffdc4')
}
if(!human&&electric)halo(0,0,.811,'#3effef',.245);
creature(mode,0,dr,.785,0,T);
if(!human&&!electric)for(let j=0;j<18;j++){let l=-.467+j*.054;let p=exp(-6*((x-l)**2+y*y));dot(l,dr+.042,.015,'#e5ffff');if(p>.1)halo(l,dr+.039,.11,'#fff58b',p)}
halo(x,y,.281,'#bffff7',.36);oval(x,y,.143,.139,grad(x-.11,y-.127,x+.105,y+.123,'#dcfdec','#4b899b','#14344f'),.48);oval(x-.028,y-.062,.058,.027,'#f6fbfa77',-.42);ring(x,y,.186,'#b5fffdad',.006);break}
case 4:{
const sign=flip;
if(human){at(0,dr,.6);c.scale(-sign,1);creature(4,0,0,1);out();break}
for(let j=-6;j<=6;j++){
let slope=sign*.381,fn=t=>[mix(-w,w,t),j*.184+mix(-w,w,t)*slope];
vectorPath(fn,2,'#a8fce071',.004);sparkle(...fn((T*.14+(j+6)*.087)%1),.025,gl)
}
for(let i=0;i<60;i++){const a=i*PI/30,k=i%5?.023:.073;line(.822*cos(a),.822*sin(a),(.822-k)*cos(a),(.822-k)*sin(a),i%5?'#b1ffce90':'#f3fff5',.007)}
ring(0,0,.873,'#a7ffca',.005);
at(0,dr,.6);c.scale(-sign,1);creature(4,0,0,1);out();star(-sign*.817,0,.133,'#ffe99e');break}
case 5:{
let x1=-.411,y1=.141,r=taps?.437:.315;
if(!taps){x=.433;y=-.271+dr}
mouse(x1,y1,.426,false);creature(5,.57,.262,.39,0,T);
c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();
if(human){halo(x,y,r,'#fffde6',.36);mouse(x1,y1,.426,false)}
else{rect(x-r,y-r,2*r,2*r,'#340d67ad');mouse(x1,y1,.426,true)}out();
ring(x,y,r,'#ffc0a9',.01);for(let k=0;k<4;k++)line(x+r*.95*cos(k*PI/2),y+r*.95*sin(k*PI/2),x+r*1.066*cos(k*PI/2),y+r*1.066*sin(k*PI/2),gl,.012);break}
case 6:{
const source=[-.58,.31],fn=p=>[source[0]+p*1.51,source[1]-.68*p+.145*sin(p*9+T*.65)];
for(let [x1,y1] of [source,[.715,.475],[-.277,-.525]]){
at(x1,y1,.334);path('M0 0 Q0 2 .7 4',null,'#367b64',.095);flower(0,0,.89);out()
}
seed=32;if(!human)for(let i=0;i<133;i++){let u=(T*.24+rand())%1,[x1,y1]=fn(u);sparkle(x1,y1+(.05+.33*u)*(rand()-.5),.015+.014*rand(),'#ffdb69')}
let travel=flight>=0?clamp(1-(T-flight)/2.16,.027,.941):.771+.11*sin(T*1.5),[mx,my]=fn(travel);
creature(6,mx,my+dr,.312,-1.76,T);break}
case 8:{
let y1=.482;line(-w,0,w,0,'#c6fffe',.012);
for(let k=0;k<2;k++){
let f=!human&&!!(hits&(1<<k));c.globalAlpha=human?(taps&&(y>=0)===(k===1)?1:.58):f?1:.48;
if(f){halo(0,k?y1:-y1,.55,gl,.435);ring(0,k?y1:-y1,.369,'#c0fffbbb',.009,.309)}
if(human&&taps&&y>=0&&k){
// A small set of shifted copies also works in browsers without canvas filters.
c.globalAlpha=.092;
for(let j=0;j<11;j++){let d=.021*sqrt(j);creature(7,.11*sin(T)+d*sin(j*2.4),y1+d*cos(j*2.4),.392,0,T)}
}else creature(k?7:11,.11*sin(T),k?y1:-y1,.392,k?0:1.18,T);outAlpha()
}
creature(8,0,0,.212);break}
case 9:{
creature(9,0,-.158,.65,0,T);
if(!human)for(let j of [-1,1]){let r=.319*j,d=hypot(x-r,y+.146),f=dt>=d/1.5&&dt<d/1.5+.581;
dot(r,-.146,.039,f?gl:'#915f42');if(f)halo(r,-.146,.246,gl,.86)
}
if(dt<2.55){mouse(x,y,.238,false);if(!human)for(let j=0;j<3;j++)arc(x,y,1.5*dt-j*.041,j?'#fff5a543':'#fffed5')}else mouse(-.575,.427,.204,false);break}
case 10:{
for(let j=0;j<3;j++){let [lx,ly]=leaves[j];at(lx,ly,1);line(0,.211,0,1.23,'#356252',.039);leaf(0,.427,.89,(j-1)*.136,['#4f9e92','#5aad56','#82c56a'][j]);
if(!human&&(hits&(1<<j))){for(let l=0;l<j+2;l++)dot(.082*sin(l*2),-.125+l*.114,.037,j===1?'#fffe8e':'#9efff5');if(j===1)star(.161,-.263,.073,'#fffab3')}
out()}
let [bx,by]=taps?leaves[selection]:[0,-.355];creature(10,bx,by-.126+dr,.349,.104*cos(T*1.5),T);break}
case 11:{
if(!human)for(let i=0;i<96;i++){let [u,v]=dart(i*2*PI/1.22/96);dot(u,v,.008,'#bdfdf87e')}
let [mx,my]=dart(T);sparkle(mx,my,.113,'#ffed72');dot(mx,my,.039,'white');
let u=clamp(dt/.5),dx=-.513,dy=.34+dr;if(dt<1.43){let q=dt<.5?u:1-clamp((dt-.67)/.76);dx=mix(dx,x,q);dy=mix(dy,y,q);ring(x,y,.101,'#ffe388',.009)}
creature(11,dx,dy,.303,atan2(my-dy,mx-dx)+PI*.5,T);break}
}
if(mode!==1&&h<.92&&!human&&(mode!==0||!gentle)){
for(let i=0;i<24;i++){let a=i*tau/24;sparkle((.44+h*.62)*cos(a),(.44+h*.62)*sin(a),.052*(1-h),gl)}
}
out()
}
function outAlpha(){c.globalAlpha=1}

// Cancel queued echoes when changing species, muting, or leaving a comparison.
const queued=new Set();
function quiet(){
for(const oscillator of queued){try{oscillator.stop()}catch{}}
queued.clear()
}
let temporary=false,read='',gentle=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
try{got=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(i=>Number.isInteger(i)&&i>=0&&i<12))}catch{temporary=true}
function tone(f=440,d=.32,wait=0,pan=0,vol=.043){
if(!sound||!playing||sound.state!=='running')return;
let a=sound.currentTime+wait,s=sound.createOscillator(),env=sound.createGain();s.frequency.value=f;
env.gain.setValueAtTime(.0001,a);env.gain.exponentialRampToValueAtTime(vol,a+.014);env.gain.exponentialRampToValueAtTime(.0001,a+d);s.connect(env);
if(sound.createStereoPanner){let p=sound.createStereoPanner();p.pan.value=clamp(pan,-1,1);env.connect(p);p.connect(sound.destination)}else env.connect(sound.destination);
queued.add(s);s.onended=()=>queued.delete(s);s.start(a);s.stop(a+d+.04)
}
$('sound').onclick=async()=>{
try{if(!sound)sound=new (window.AudioContext||window.webkitAudioContext)();playing=!playing;
if(playing){await sound.resume();tone(523,.4);tone(784,.45,.132)}else{quiet();await sound.suspend()}
$('waves').setAttribute('d',playing?'M16 9q3 3 0 6m3-9q6 6 0 12':'m16 10 5 5m0-5-5 5');$('sound').setAttribute('aria-pressed',playing)
}catch{playing=false;$('sound').setAttribute('aria-pressed','false');$('readout').textContent='Sound unavailable on this device'}
};
function portrait(id){
if(id===0&&ready(gardenArt.bee)){
 const a=document.createElement('canvas');a.width=a.height=168
 a.getContext('2d').drawImage(gardenArt.bee,-2,-2,172,172)
 return a
}
let a=document.createElement('canvas');a.width=a.height=168;c=a.getContext('2d');c.translate(84,84);c.lineCap='round';creature(id,0,0,[0,2,5,8,9].includes(id)?91:78,0,0);c=ctx;return a
}
function mark(){
$('score').textContent=got.size===12?'All senses explored':got.size+' of 12 explored';
[...$('tray').children].forEach((el,j)=>{el.classList.toggle('done',got.has(j));el.setAttribute('aria-pressed',mode===j)})
}
function pick(i){
mode=(i+12)%12;px=py=0;taps=0;hits=0;last=flash=-10;found=0;selection=-1;flip=1;events=[];touch=false;flight=-1;
if(mode===0){first=-1;pair=[];loadGarden()}
document.body.style.setProperty('--accent',species[mode][7]);mark();
document.title=species[mode][0]+' · The Animal Pond · Lumi’s Laboratory';
quiet();
renderLabels();
if(location.hash!=='#'+mode){try{history.replaceState(null,'','#'+mode)}catch{}}
let el=$('tray').children[mode],rail=el.parentNode.parentNode;
rail.scrollTo({left:el.offsetLeft-(rail.clientWidth-el.clientWidth)/2,behavior:gentle?'instant':'smooth'});fit();frame();
}
function renderLabels(){
const [name,title,instruction]=species[mode], [ours,tryThis,result,fact,sense]=comparisons[mode];
$('animal').textContent=name;
$('ability').textContent=human?ours:title;
$('task').textContent=mode===0?patternHint():human?tryThis:instruction;
$('flowers').hidden=mode!==0
$('shuffle').hidden=mode!==0||human
document.body.classList.toggle('inGarden',mode===0)
$('readout').textContent='';
document.body.classList.toggle('compareHuman',human);
$('human').setAttribute('aria-pressed',String(human));
$('borrow').setAttribute('aria-pressed',String(!human));
$('cellLink').href=$('humanModel').href='index.html#'+sense;
$('cellLink').textContent='Explore '+({cold:'temperature',sight:'vision'}[sense]||sense);
$('special').hidden=![0,1,2,3].includes(mode);
if(mode===0){$('special').href='flights.html';$('special').textContent='Three flights'}
if(mode===1){$('special').href='echo.html';$('special').textContent='Open the echo chronometer'}
if(mode===2){$('special').href='web.html';$('special').textContent='Open the listening-web challenge'}
if(mode===3){$("special").href="current.html";$("special").textContent="Find a hidden sphere"}
}
function switchLens(next){
if(next===human)return;
human=next;quiet();events=[];touch=false;last=flash=-10;
renderLabels();fit();frame()
}
$('human').onclick=()=>switchLens(true);
$('borrow').onclick=()=>switchLens(false);
species.forEach(([name,title],id)=>{
let b=document.createElement('button');b.title=name+' · '+title;b.setAttribute('aria-label',b.title);b.style.setProperty('--glow',species[id][7]);b.append(portrait(id));b.onclick=()=>{pick(id);tone(330*2**(id/12))};$('tray').append(b)
});
function fieldGuide(){
let [name,title,task,result,science,model,paper]=species[mode];
$('humanFact').textContent=comparisons[mode][3];$('humanPaper').href=comparisons[mode][5];
$('humanModel').textContent=$('cellLink').textContent+' in the human gallery';
$('species').textContent=name;$('fact').textContent=science;$('model').textContent=model;
$('paper').href=paper[0]==='p'?'https://pubmed.ncbi.nlm.nih.gov/'+paper.slice(1)+'/':'https://pmc.ncbi.nlm.nih.gov/articles/PMC'+paper+'/';
$('list').replaceChildren();species.forEach(([n,a],id)=>{
let b=document.createElement('button');b.append(portrait(id));let s=document.createElement('span');s.textContent=n;let l=document.createElement('small');l.textContent=a;s.append(l);b.append(s);
if(got.has(id)){let d=document.createElement('b');d.textContent='EXPLORED';b.append(d)}
b.onclick=()=>{guide.close();pick(id);screen.focus({preventScroll:true})};$('list').append(b)
});
if(temporary)$('saved').textContent='Discoveries last for this visit only. Use the left and right keys to switch creatures and Enter to try an interaction.';
guide.showModal();guide.scrollTop=0
}
$('details').onclick=$('notes').onclick=fieldGuide;$('close').onclick=()=>guide.close();
guide.addEventListener('click',e=>{if(e.target===guide){let b=guide.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)guide.close()}});
function nearest(arr,x,y){let best=Infinity,i=0;arr.forEach(([u,v],j)=>{let d=hypot(x-u,y-v);if(d<best){best=d;i=j}});return [i,best]}
function humanTurn(x,y,moving,repeat){
const [name,instruction,result]=comparisons[mode];
let hint=result,label='',freq=385,pan=x*.74,ok=true;
switch(mode){
case 0:
label='Visible light · '+['Left bloom','Right bloom','Lower bloom'][selection];
freq=440*2**([0,4,7][selection]/12);break
case 1:{
// The virtual bank is 20 to 170 m away. Atmospheric conditions are fixed.
quiet();const distance=Math.round(20+150*(.82-y)/1.64);
echoDelay=2*distance/343;
label=distance+' m to bank · '+Math.round(1000*echoDelay)+' ms round trip';
freq=784;pan=0;tone(freq,.17,echoDelay,0,.026);break}
case 2:
events.push({x,y,t:T});freq=196*2**(Math.floor((atan2(y,x)+PI)*19/tau)/12);
label='Vibration · '+(x<0?'left':'right');break
case 3:label=hypot(x,y)>.72?'Far from the fish':'Near the fish';break
case 4:flip=x<0?1:-1;label=x<0?'Facing away from the moon':'Facing the moon';break
case 5:ok=hypot(x+.411,y-.141)<.48;label=ok?'Mouse in the light':'Visible light';freq=ok?740:260;break
case 6:
ok=hypot(x+.58,y-.31)<.38;label=ok?'The scented bloom':'No scent here';freq=ok?750:290;
if(ok){flight=T}
else hint='Try another bloom. Or switch to Animal clues to find the scent.'
break
case 7:label=y<0?'Above the trout':'Below the trout';break
case 8:label=y<0?'Eyes in air':'Eyes underwater · blur';break
case 9:
label=(abs(x)<.12?'Center':x<0?'Left':'Right')+(playing?' · stereo cue':' · sound off');freq=570;pan=clamp(x*1.7,-1,1);break
case 10:
ok=selection===1;label=['Mint','Citrus','Willow'][selection];if(!ok)hint='Try another leaf. Which one is citrus?';freq=ok?740:305;break
case 11:{
const [a,b]=dart(T+.5),miss=hypot(a-x,b-y);ok=miss<.245;
label=ok?'You caught it!':'Just missed';freq=ok?784:370;
if(ok){px=a;py=b}else hint='Lead the spark by half a second. Try another spot on the curve.';break}
}
if(!ok&&hint===result)hint=instruction;
if(!moving||repeat>.14)tone(freq,.19,0,pan);
events=events.filter(e=>T-e.t<3.1).slice(-5);
showResult(label,hint)
}
function showResult(label,hint){
if($('readout').textContent!==label)$('readout').textContent=label;
if($('task').textContent!==hint){
$('task').textContent=hint;
requestAnimationFrame(()=>{
const bb=$('field').getBoundingClientRect(),q=screen.getBoundingClientRect();
if(abs(Y-(bb.y-q.y+bb.height*.476))>1){fit();frame()}
})
}
}
function play(x,y,moving=false){
if(moving&&![0,2,3,5,7,8,10].includes(mode))return;
if(moving&&mode===2&&T-last<.12)return;
if(mode===0){
 if(moving)return
 const [i,d]=nearest(beds,x,y)
 if(d>beds[i][2]+.035){showResult('Touch a flower',patternHint());return}
 selection=i;startX=beeX;startY=beeY
}else if(mode===10||mode===5||mode===6||mode===11){
if(abs(x)>1.08||abs(y)>1.06){
if(!moving)showResult('Try closer to the center',human?comparisons[mode][1]:species[mode][2]);
return
}}
x=clamp(x,-.96,.96);y=clamp(y,-.82,.82);let pre=selection,repeat=T-last;
if(mode===10){
const choices=leaves;
const [ix]=nearest(choices,x,y);
const [u,v]=choices[ix];
if(hypot((u-x)/.325,(v-y)/.512)>1){if(!moving)showResult('Touch a leaf',human?comparisons[mode][1]:species[mode][2]);return}
if(moving&&ix===pre)return;
selection=ix;
hits|=1<<selection
}
px=x;py=y;taps++;last=T;if(human){humanTurn(x,y,moving,repeat);return}let ok=true,label='',hint=species[mode][2],freq=392,already=!!found;
switch(mode){
case 0:{
 const kind=patterns[selection]
 freq=440*2**([0,4,7][kind]/12)
 if(!pair.length){
  if(first===selection)first=-1
  else if(first>=0&&patterns[first]===kind)pair=[first,selection]
  else{
   if(first>=0)label='Different patterns. Try another flower.'
   first=selection
  }
 }
 ok=pair.length===2
 hint=(label?'Different! ':'')+patternHint()
 nameBlooms();break
}
case 1:{
quiet();const e=aimCall(x,y);events=[e];freq=988
label='Call traveling out'
for(const m of e.targets)tone(587,.17,2*m.d/1.715,m.a,.035*m.gain)
break}
case 2:events.push({x,y,t:T});freq=196*2**(Math.floor((atan2(y,x)+PI)*19/tau)/12);break;
case 3:freq=220+530*exp(-2*(x*x+y*y));label=hypot(x,y)>.72?'Small disturbance':'Stronger disturbance';break;
case 4:flip=x<0?1:-1;hits|=flip===1?1:2;ok=hits===3;hint=x<0?'Now touch the right sky. Watch the bird.':'Now touch the left sky. Watch the bird.';label=flip===1?'Field slopes down to the right':'Field slopes down to the left';freq=flip===1?659:494;break;
case 5:ok=hypot(x+.411,y-.141)<.51;label=ok?'Warm signal':found?'Cool patch':'Try the left bank';freq=ok?740:245;break;
case 6:ok=hypot(x+.58,y-.31)<.38;label=ok?'Scent source found':'Try the bloom on the lower left';if(ok)flight=T;freq=ok?523:292;break;
case 7:label=y>0?'Below the fish':'Above the fish';freq=260+55*y;break;
case 8:hits|=y<0?1:2;ok=hits===3;label=y<0?'In the air':'Underwater';hint=y<0?'Now touch below the waterline.':'Now touch above the waterline.';freq=y<0?880:330;break;
case 9:{
quiet();let a=hypot(x+.319,y+.146),b=hypot(x-.319,y+.146);
label=abs(a-b)<.018?'Both ears together':a<b?'Left ear first':'Right ear first';
tone(830,.168,a/1.5,-1);tone(830,.168,b/1.5,1);freq=247;break}
case 10:ok=selection===1;label=['Mint · keep looking','Citrus · a match','Willow · keep looking'][selection];freq=ok?740:311;hint='Try another leaf. Does it taste like citrus?';break;
case 11:{
let [a,b]=dart(T+.5);ok=hypot(a-x,b-y)<.38;
label=ok?'Flight path matched':'A little further ahead!';freq=ok?784:311;
if(ok){px=a;py=b}break}
}
if(mode!==9&&(!moving||repeat>.12))tone(freq,.38,0,x*.67);
if(ok&&!already){
found=1;flash=T;got.add(mode);mark();try{localStorage.setItem(key,JSON.stringify([...got]))}catch{temporary=true}
if(mode!==1&&mode!==9){tone(freq*1.5,.42,.14);tone(freq*2,.5,.29)}
}
events=events.filter(e=>T-e.t<3.1).slice(-5);
if(ok)hint=species[mode][3];

showResult(label,hint)
}
function pointer(e,moving=false){
let q=screen.getBoundingClientRect();play((e.clientX-q.left-W/2)/R,(e.clientY-q.top-Y)/R,moving)
}
screen.addEventListener('pointerdown',e=>{touch=e.pointerId;screen.setPointerCapture(e.pointerId);pointer(e)});
screen.addEventListener('pointermove',e=>{if(touch===e.pointerId)pointer(e,true)});
screen.addEventListener('lostpointercapture',()=>{touch=false});
window.addEventListener('keydown',e=>{
if(guide.open||e.altKey||e.metaKey||e.ctrlKey)return;
if(mode===0&&/^[123]$/.test(e.key)&&!e.repeat){e.preventDefault();chooseBloom(Number(e.key)-1);return}
if(e.key.toLowerCase()==='h'&&!e.repeat){switchLens(!human);return}
if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pick(mode+(e.key==='ArrowRight'?1:-1));screen.focus({preventScroll:true})}
else if(['Enter',' '].includes(e.key)&&(e.target===screen||e.target===document.body)){
e.preventDefault();let alternate=taps%2===0,p=alternate?[-.5,.48]:[.53,-.24];if(mode===0)p=blooms()[taps%3];if(mode===5)p=[-.411,.14];if(mode===6)p=[-.58,.31];if(mode===4)p=taps%2?[-.61,-.32]:[.61,-.32];if(mode===10)p=leaves[taps%3];if(mode===11)p=dart(T+.5);play(p[0],p[1])
}});
let previous=0;function update(ms){
requestAnimationFrame(update);let delta=ms-previous;if(delta<(gentle?48:24))return;previous=ms;
if(document.hidden||guide.open)return;
if(gentle&&T-last>3.2&&mode!==11)return;
T+=min(delta*.001,mode===1?.25:.082);
if(mode!==1)events=events.filter(e=>T-e.t<3.1);frame()
}
window.addEventListener('resize',()=>{fit();frame()});document.fonts.ready.then(()=>{fit();frame()});
function openSpecies(){
const h=location.hash.slice(1);
pick(/^(?:[0-9]|1[01])$/.test(h)?Number(h):0)
}
window.addEventListener('hashchange',openSpecies);
openSpecies();requestAnimationFrame(update);
