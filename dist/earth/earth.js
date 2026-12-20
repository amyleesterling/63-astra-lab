'use strict';
const worlds=[
 {name:'Hawaiian Islands',loc:'North Pacific',accent:'#b0f2ff',views:[
  ['A little giant','The smaller humpback is a calf. At birth she was already about 13 to 16 feet long. Imagine trying to tuck that baby into bed.',1,0,0],
  ['Within reach','Look at the gap between the two whales. Humpback mothers often touch their calves with a flipper. The little one may stay close for a year before weaning.',1.97,-159,91],
  ['A name in the water','The two halves of a humpback’s tail are called flukes. The outline, scars and patches underneath can help researchers recognize a whale when it returns.',1.96,311,-76]
 ],sources:[['NOAA Fisheries · Humpback whales, calves and photo-identification','https://www.fisheries.noaa.gov/species/humpback-whale']]},
 {name:'Cloud forest',loc:'Costa Rica',accent:'#c7ffcf',views:[
  ['Cloud catchers','The mountain has put its treetops inside a cloud. Wind pushes beads of fog onto leaves. The beads gather, grow heavier and drip to the forest floor.',1,0,0],
  ['Dressed for flight','Meet a male resplendent quetzal. The two long green ribbons grow above his tail. In breeding season they can trail nearly three feet behind him.',1.47,78,7],
  ['The flying gardener','Those little fruits are wild cousins of the avocado. A quetzal can swallow one whole, fly away, then bring the pit back up. A tree gets a ride.',1.95,-125,-45]
 ],sources:[['Wenny & Levey · Where cloud forest birds leave seeds','https://pmc.ncbi.nlm.nih.gov/articles/PMC27627/'],['American Bird Conservancy · Resplendent quetzal','https://abcbirds.org/birds/resplendent-quetzal/'],['Holder · Measuring water from fog in a cloud forest','https://www.sciencedirect.com/science/article/pii/S0378112703005139']]},
 {name:'Antarctic sea ice',loc:'Southern Ocean',accent:'#bce6ff',views:[
  ['An upside-down sky','Here the ceiling is made of frozen seawater. Tiny algae grow in the ice. Look for the pink flecks in the blue water beneath it.',1,0,0],
  ['An icy pantry','The flecks are Antarctic krill. As larvae they can begin life a kilometre down. They swim up toward the light, where young krill graze on algae under the ice.',2.07,-322,-71],
  ['One deep breath','These emperor penguins fly underwater on their wings. A typical dive lasts three to six minutes. Most take them 100 to 200 metres down.',1.47,76,-8]
 ],sources:[['Meyer et al. · Winter drift of krill larvae','https://pubmed.ncbi.nlm.nih.gov/29133903/'],['Australian Antarctic Program · Life cycle of krill','https://www.antarctica.gov.au/about-antarctica/animals/krill/'],['Australian Antarctic Program · Emperor penguin dives','https://www.antarctica.gov.au/about-antarctica/animals/penguins/emperor-penguin/how-deep-can-they-dive/']]},
 {name:'A garden leaf',loc:'At dawn',accent:'#e5ffb2',views:[
  ['Bead of morning','A cool leaf can turn invisible water vapour in the air into liquid. Imagine standing here at the size of a dewdrop, just as the sun arrives.',1,0,0],
  ['A little world','Why does the water hold together? Its molecules attract one another. Surface tension pulls a tiny drop into a rounded shape. Gravity flattens it a little.',1.58,84,10],
  ['A flower on its head','Follow the green stem down from the top of the drop. Curved water bends light like a lens. A distant flower can appear upside down inside it.',2.08,122,-6]
 ],sources:[['USGS · A field glossary of water, including dew','https://www.usgs.gov/water-science-school/science/water-science-glossary'],['USGS · What makes a drop round?','https://www.usgs.gov/media/images/cohesion-causes-water-molecules-clump-together'],['Universities Space Research Association · Raindrop refraction','https://epod.usra.edu/blog/2011/07/raindrop-refraction.html']]}
];
const $=id=>document.getElementById(id);
const nav=Array.from(document.querySelectorAll('nav button'));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let drawNow=true,frame=0,view=0,time=0,last=0,z=1,cx=0,cy=0,tx=0,ty=0,tz=1,paused=reduced,tour=false,tourClock=0;
const clamp=(v,a,b)=>max(a,min(b,v));
const scene=()=>worlds[habitat].views[view];
function refresh(){
 drawNow=true;let q=scene();
 if(photo){frameShot();return}
 tz=q[2];tx=q[3]*S;ty=q[4]*S;
}
function show(i,j,force=false){
 const fresh=force||i!==habitat||W===1;
 habitat=i;view=j;tourClock=0;
 if(fresh)resize(photo);
 const cut=fresh||plate!==shot()[1];
 const world=worlds[i],q=scene();
 $('title').textContent=q[0];$('text').textContent=q[1];
 $('place').textContent=world.name+'  ·  '+world.loc;
 $('seedButton').hidden=i!==1
 $('driftButton').hidden=i!==2
 $('lensButton').hidden=i!==3
 $('identifyButton').hidden=!(i===0&&j===2)
 $('passage').hidden=i!==0||j===2
 changePlate();
 refresh();
 if(fresh||reduced||photo&&cut){z=tz;cx=tx;cy=ty}
 if(photo)projectStill(time);
 if(location.hash!=='#'+shot()[0])history.replaceState(null,'','#'+shot()[0]);
 document.documentElement.style.setProperty('--ice',world.accent);
 nav.forEach((b,k)=>b.setAttribute('aria-current',String(k===i)));
 Array.from($('chapters').children).forEach((b,k)=>{
  b.setAttribute('aria-current',String(k===j));b.setAttribute('aria-label','View '+(k+1)+' of 3, '+world.views[k][0]);b.title=world.views[k][0]
 });

 if(!reduced&&$('story').animate)$('story').animate([{opacity:.1,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:420});
 if(!photo&&fresh&&!reduced&&canvas.animate)canvas.animate([{opacity:.15},{opacity:1}],{duration:690});
 if(tour&&paused)setPause(false);
 if(listening)melody(true)
}
function next(step,automatic=false){
 let n=3*habitat+view+step;
 if(n===12&&automatic){setTour(false);return}
 n=(n+12)%12;show(Math.floor(n/3),n%3)
}
function setTour(on){
 tour=on;tourClock=0;
 $('tour').setAttribute('aria-pressed',String(on));
 $('tour').querySelector('use').setAttribute('href',on?'#pause':'#play');
 $('tour').querySelector('span').textContent=on?'Stop tour':'Play tour';
 if(on){setPause(false);if(habitat===3&&view===2)show(0,0)}
}
function setPause(on){
 paused=on;
 const label=on?'Resume motion':'Pause motion';
 $('animate').setAttribute('aria-label',label);$('animate').title=label;
 $('animate').querySelector('use').setAttribute('href',on?'#play':'#pause');
 if(on)setTour(false)
}
function render(now){
 if(document.hidden||$('book').open||$('seed').open||$('lens').open||$('drift').open||$('identify').open){last=0;frame=requestAnimationFrame(render);return}
 const delta=last?(now-last)*.001:.034;
 if(delta<.030){frame=requestAnimationFrame(render);return}
 const sec=min(.09,delta);last=now;
 if(!paused)time+=sec;
 if(tour){tourClock+=sec;if(tourClock>=14)next(1,true)}
 const ease=reduced?1:1-exp(-sec*(drag?22:4.3));
 cx+=(tx-cx)*ease;cy+=(ty-cy)*ease;z+=(tz-z)*ease;
 if(!paused||drawNow||abs(tx-cx)+abs(ty-cy)+abs(tz-z)>.0001){
  if(photo)projectStill(time);else paint(time,z,cx,cy)
 }
 drawNow=false;
 frame=requestAnimationFrame(render)
}
function zoom(k){
 drawNow=true;moved=true;tz=clamp(tz*k,.78,photo?6:3.8);
 if(tour)setTour(false)
}
let drag=null;
canvas.addEventListener('pointerdown',e=>{
 if(drag)return;drag={x:e.clientX,y:e.clientY,ax:tx,ay:ty,id:e.pointerId};
 canvas.setPointerCapture(e.pointerId)
});
canvas.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=photo?.47*side:W*.53,dy=photo?.47*side:H*.38;
 moved=drawNow=true;tx=clamp(drag.ax-(e.clientX-drag.x)/tz,-dx,dx);
 ty=clamp(drag.ay-(e.clientY-drag.y)/tz,-dy,dy)
});
for(let type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(drag&&drag.id===e.pointerId)drag=null});
canvas.addEventListener('wheel',e=>{
 if(e.ctrlKey)return;
 e.preventDefault();zoom(exp(-.0011*e.deltaY))
},{passive:false});
$('in').onclick=()=>zoom(1.26);$('out').onclick=()=>zoom(1/1.26);$('center').onclick=refresh;
$('film').onclick=()=>switchStyle(true);$('drawing').onclick=()=>switchStyle(false);
$('info').onclick=()=>$('book').showModal();$('close').onclick=()=>$('book').close();
$('animate').onclick=()=>setPause(!paused);
$('tour').onclick=()=>setTour(!tour);$('forward').onclick=()=>next(1);
$('identifyButton').onclick=()=>{$('identify').showModal();drawCatalog()};
$('closeIdentify').onclick=()=>$('identify').close();
$('identify').addEventListener('click',e=>{if(e.target===$('identify'))$('identify').close()});
const catalogImage=new Image();
catalogImage.src='flukes.webp';
catalogImage.onload=drawCatalog;
function drawCatalog(){
 if(!catalogImage.complete||!catalogImage.naturalWidth)return;
 const modes=WHALE_ID.cards.map(card=>card.mode);
 document.querySelectorAll('.idChoices canvas').forEach((canvas,k)=>{
  const g=canvas.getContext('2d'),mode=modes[k],w=canvas.width,h=canvas.height;
  g.clearRect(0,0,w,h);
  g.drawImage(catalogImage,0,185,1024,525,0,0,w,h);
  if(mode===0){
   g.save();g.globalAlpha=.9;g.fillStyle='#071019';
   g.beginPath();g.ellipse(w*.25,h*.48,w*.16,h*.11,-.16,0,Math.PI*2);g.fill();
   g.fillStyle='#d7d9cf';g.beginPath();g.ellipse(w*.72,h*.39,w*.08,h*.06,.2,0,Math.PI*2);g.fill();g.restore()
  }
  if(mode===2){
   g.save();g.globalAlpha=.88;g.fillStyle='#d9dacf';
   g.beginPath();g.ellipse(w*.68,h*.47,w*.2,h*.1,.08,0,Math.PI*2);g.fill();
   g.fillStyle='#071019';for(let n=0;n<5;n++){g.beginPath();g.arc(w*(.18+n*.13),h*(.33+(n%2)*.08),8+n,0,Math.PI*2);g.fill()}g.restore()
  }
 })
}
document.querySelectorAll('.idChoices button').forEach((button,index)=>button.onclick=()=>{
 if($('identify').classList.contains('solved'))return;
 document.querySelectorAll('.idChoices button').forEach(b=>b.classList.remove('wrong'));
 const result=WHALE_ID.choose(index);
 if(result.ok){
  button.classList.add('correct');$('identify').classList.add('solved');
  $('idResult').textContent=result.message;
  $('identifyButton').textContent='Whale ID matched'
 }else{
  button.classList.add('wrong');
  $('idResult').textContent=result.message
 }
});
nav.forEach((b,k)=>b.onclick=()=>show(k,0));
for(let j=0;j<3;j++){
 let btn=document.createElement('button');btn.onclick=()=>show(habitat,j);$('chapters').append(btn)
}
for(let world of worlds){
 let h=document.createElement('h3');h.textContent=world.name;$('refs').append(h);
 for(let [name,url] of world.sources){
  let a=document.createElement('a');a.target='_blank';a.rel='noopener';a.href=url;a.textContent=name;$('refs').append(a)
 }
}
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||$('book').open||$('seed').open||$('lens').open||$('drift').open||$('identify').open)return;
 if(e.key==='ArrowRight')next(1);if(e.key==='ArrowLeft')next(-1);
 if(e.key==='+'||e.key==='=')zoom(1.2);if(e.key==='-')zoom(1/1.2);if(e.key==='0')refresh()
});
let audio,listening=false,timer,output,step=0;
function melody(restart=false){
 clearTimeout(timer);
 if(!listening||document.hidden)return;
 if(restart)step=0;
 const base=[110,146.83,123.47,164.81][habitat],n=[0,7,12,16,19,12,9,7,0,7,12,14,19,14,9,7][step%16];
 function tone(pitch,volume,length){
  const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
  osc.frequency.setValueAtTime(pitch,t);
  osc.frequency.linearRampToValueAtTime(pitch*.996,t+length);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+.6);
  gain.gain.exponentialRampToValueAtTime(.00008,t+length);
  osc.connect(gain);gain.connect(output);osc.start(t);osc.stop(t+length+.1);
 }
 if(step%4===0){tone(base,.058,9);tone(base*1.501,.029,8)}
 tone(2*base*2**(n/12),.036,5);step++;
 timer=setTimeout(melody,[1730,1080,1470,940][habitat])
}
$('listen').onclick=async()=>{
 try{
  if(!audio){
   const AC=window.AudioContext||window.webkitAudioContext;
   audio=new AC();output=audio.createGain();output.gain.value=0;output.connect(audio.destination)
  }
  await audio.resume();
  listening=!listening;
  output.gain.setTargetAtTime(listening?1:0,audio.currentTime,.12);melody(true);
  $('listen').setAttribute('aria-pressed',String(listening))
 }catch{
  $('listen').disabled=true;$('listen').title='Audio unavailable on this device';
  $('listen').style.opacity='.45'
 }
};
document.addEventListener('visibilitychange',()=>{
 if(!audio||!listening)return;
 if(document.hidden){clearTimeout(timer);audio.suspend().catch(()=>{})}
 else audio.resume().then(()=>melody()).catch(()=>{})
});
let pending;
function refit(){
 resize(photo);refresh();cx=tx;cy=ty;z=tz;
 if(photo)projectStill(time);
}
addEventListener('resize',()=>{clearTimeout(pending);pending=setTimeout(refit,100)});
addEventListener('hashchange',openLocation);
setPause(reduced);openLocation();frame=requestAnimationFrame(render);
document.fonts.ready.then(()=>{if(photo&&!moved)refit()});
