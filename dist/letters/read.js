'use strict';
const illustrations={
orbit:'Dot smiles in the middle of three bright loops.',
feather:'A golden dot glows on a blue feather above Pip, a little bird wearing a paper crown.',
forge:'Dot glows inside a star with a crown of flames.',
space:'A cloud of dust circles a young planet. Dot hovers nearby.',
rock:'Dot rests in a rock by the sea. A snail has made it home.',
band:'The two oxygen friends and Dot form a musical trio in a straight line.',
berry:'Dot peeks out of a strawberry beneath a canopy of leaves.',
gulp:'Pip wears a gold crown and opens his beak wide for the berry.',
fly:'Dot rides on Pip’s wing above the hills.',
pen:'A glowing blue feather writes on a letter next to an inkwell.',
jar:'A smiling sun shines from a jar under a sky full of stars.',
oops:'Pip takes flight while Bea, a cream-colored rabbit with a blue scarf, looks down.',
lost:'Bea peeks into a cupboard containing a mitten, a sandwich and a crown.',
pond:'The Moon and its reflection keep Bea company at the edge of the pond.',
snail:'A curly pink snail has left a silver trail across the grass.',
tracks:'A set of bird tracks ends in the middle of the path.',
chat:'Pip tells Bea how it felt to fly.',
rider:'A snail wearing a yellow helmet rides on Pip’s back.',
today:'Bea throws her arms up as Pip and the snail sail overhead.',
luna:'The smiling Moon sends a letter sealed with a star.',
catch:'Pip and Bea hold a picnic blanket beneath the Moon.',
stool:'A letter floats down to Bea and Pip standing on stools.',
post:'The Moon sends an even bigger letter.',
drop:'A dotted line traces an apple’s fall straight down from Bea’s paw.',
toss:'A second apple follows a curved path through the air.',
arc:'Three pictures of the Moon trace a curving path around Earth.',
orbiting:'A small Moon circles a blue and green Earth.',
pie:'A strawberry pie floats up to the Moon.',
bath:'A duck with a captain’s hat bobs in a tub full of bubbles.',
whale:'A blue whale blows a misty spout above the waves.',
vapor:'White lines suggest water rising toward a bright sun.',
cloud:'A cheerful blue droplet perches in a cloud above the mountains.',
frog:'A raindrop plops onto a frog sitting on a lily pad.',
river:'A stream winds downhill to the water plant.',
pipes:'A blue pipe zigzags through a brick building.',
request:'The droplet carries a letter above the sea.',
splash:'A huge splash has sent the duck upside down under the ceiling.',
draw:'Bea draws a swirl of stars on paper held together with tape.',
cosmos:'A spiral galaxy glitters behind an envelope.',
lights:'Rows of empty red theater seats face a spiral of stars.',
new:'A blue Earth turns among bright specks of stardust.',
look:'A snail, a rabbit and a bird all have their eyes on the cake.',
eye:'Stars glitter in the pupil of a giant blue eye.',
retina:'Branching paths of light glow like a network of nerve cells.',
gaze:'Bea and Pip sit under a sky full of stars.',
portrait:'On a sheet of paper is a picture of Bea with only one striped sock.',
sock:'The other striped sock has turned up next to the letter.'
};
const $=id=>document.getElementById(id);
const shelf=$('shelf'),reader=$('reader'),pages=$('spread'),art=$('art'),story=$('story'),voice=$('narrate');
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
let stopped=motion.matches,b=null,page=0,turnTimer,reading=null,voices=[],spoken='',chosen='';
function storage(slug){
  const key='lumi.letters.v1';
  try{
    const raw=JSON.parse(localStorage.getItem(key)||'[]');
    if(!Array.isArray(raw))return null;
    const finished=new Set(raw);
    if(slug&&!finished.has(slug)){finished.add(slug);localStorage.setItem(key,JSON.stringify([...finished]))}
    return finished;
  }catch{return null}
}
function settings(){
  document.body.classList.toggle('paused',stopped);
  document.querySelectorAll('svg').forEach(a=>{
    if(stopped)a.pauseAnimations?.();else a.unpauseAnimations?.();
  });
  $('motion').textContent=stopped?'Play motion':'Pause motion';
}
function stop(){
  if(reading){
    reading.onend=null;reading.onerror=null;
    window.speechSynthesis?.cancel();reading=null;
  }
  voice.textContent='Read aloud';
}
function refreshVoices(){
  const options=window.speechSynthesis?.getVoices()||[];
  voices=options.filter(v=>v.localService&&/^en(-|_)/i.test(v.lang));
  voice.hidden=!voices.length;
}
if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
  refreshVoices();window.speechSynthesis.addEventListener?.('voiceschanged',refreshVoices)
}
voice.onclick=()=>{
  if(reading){stop();return}
  if(!voices.length)return;
  reading=new SpeechSynthesisUtterance(spoken);
  reading.voice=voices.find(v=>v.lang==='en-US')||voices[0];
  reading.rate=.88;reading.pitch=1.02;
  reading.onend=reading.onerror=()=>{reading=null;voice.textContent='Read aloud'};
  voice.textContent='Stop reading';window.speechSynthesis.speak(reading)
};
window.addEventListener('pagehide',stop);
function showShelf(){
  stop();
  reader.hidden=true;shelf.hidden=false;
  const seen=storage();
  $('volumes').innerHTML=books.map((book,i)=>'<a class="book '+(book.title.length>40?'long':'')+'" href="#'+book.slug+'" id="choice-'+book.slug+'" style="--color:'+book.bg+';--tilt:'+[-2,1.6,-1,2,-1.5][i]+'deg"><span class="cover">'+picture(book.cover)+'</span><h2>'+book.title+'</h2>'+(seen?.has(book.slug)?'<span class="readflag">Planted</span>':'')+'</a>').join('');
  b=null;document.title='Letters From the Universe · Lumi’s Laboratory';settings();
  window.scrollTo(0,0);
  if(chosen)$('choice-'+chosen)?.focus({preventScroll:true})
}
function route(){
  const fromSock=location.hash==='#sock';
  if($('sockLab').open)$('sockLab').close();
  const fromPost=location.hash==='#wave';
  if($('wavePost').open)$('wavePost').close();
  const fromPie=location.hash==='#orbit';
  if($('picnic').open)$('picnic').close();
  const fromTrail=location.hash==='#tracks';
  if($('trail').open)$('trail').close();
  const slug=fromSock?'eyes':fromPost?'water':fromPie?'moon':fromTrail?'yesterday':location.hash.slice(1);const found=books.find(a=>a.slug===slug);
  if(!found)return showShelf();
  $('volumes').replaceChildren();
  b=found;chosen=b.slug;page=0;reader.hidden=false;shelf.hidden=true;
  document.title=b.title+' · Letters From the Universe';$('title').textContent=b.title;
  $('noteText').innerHTML='<p>'+b.note+'</p>'+b.refs.map(([label,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>').join('');
  $('sockButton').hidden=b.slug!=='eyes';
  $('postButton').hidden=b.slug!=='water';
  $('picButton').hidden=b.slug!=='moon';
  $('trailButton').hidden=b.slug!=='yesterday';
  $('carbonButton').hidden=b.slug!=='atom';
  if(b.slug==='eyes')$('noteText').insertAdjacentHTML('afterbegin','<a href="../senses/#sight">Follow starlight into a human eye</a>');
  showPage(fromSock?b.pages.findIndex(p=>p[0]==='sock'):fromPost?b.pages.findIndex(p=>p[0]==='request'):fromPie?b.pages.findIndex(p=>p[0]==='pie'):fromTrail?b.pages.findIndex(p=>p[0]==='tracks'):0);$('next').focus({preventScroll:true});
  if(fromTrail)openTrail();
  if(fromPie)openPicnic();
  if(fromPost)openPost();
  if(fromSock)openSock();
}
function showPage(to){
  stop();if(!b||to<0||to>b.pages.length)return;
  const last=to===b.pages.length;
  pages.style.setProperty('--direction',to<page?'8deg':'-8deg');
  page=to;
  pages.classList.remove('turning');clearTimeout(turnTimer);
  $('dedication').textContent=page===0&&b.dedication?b.dedication:'';
  $('prev').textContent=page===0?'Books':'Back';
  $('next').textContent=last?'Books':page===b.pages.length-1?'Finish':'Next';
  $('count').textContent=last?'The end':(page+1)+' of '+b.pages.length;
  $('marks').innerHTML=b.pages.map((_,i)=>'<span class="'+(i<=page?'on':'')+'"></span>').join('');
  if(!last){
    const [scene,words]=b.pages[page];art.innerHTML=picture(scene);
    art.setAttribute("role","img");art.setAttribute("aria-label",illustrations[scene]);
    story.innerHTML=words.split('\n').map(para=>'<p>'+para+'</p>').join('');
    spoken=[$('dedication').textContent,words].join(' ');
  }else{
    art.removeAttribute("role");art.removeAttribute("aria-label");
    const done=storage(b.slug)?.has(b.slug);
    const note=done?'A seed from this book is waiting in your family garden.':'The garden can’t save a new seed on this device. You can still visit.';
    spoken='The end. '+note;
    art.innerHTML=picture(b.slug==='eyes'?'portrait':b.slug==='water'?'bath':b.slug==='atom'?'orbit':b.slug==='yesterday'?'today':'orbiting');
    story.innerHTML='<div class="end"><h3>The end</h3><p>'+note+'</p><a href="../garden/" class="plant">'+(done?'See what grew':'Visit the garden')+'</a><a id="again" href="#'+b.slug+'">Read again</a></div>';
    $('again').insertAdjacentHTML('beforebegin','<a href="desk.html#'+b.slug+'">Write back</a>');
    if(b.slug==='eyes')$('again').insertAdjacentHTML('beforebegin','<a href="../senses/#sight">Follow the starlight</a>');
    $('again').onclick=e=>{e.preventDefault();showPage(0);$('next').focus({preventScroll:true})}
  }
  settings();if(!stopped){
    void pages.offsetWidth;pages.classList.add('turning');
    turnTimer=setTimeout(()=>pages.classList.remove('turning'),430)
  }
  if(window.scrollY>0)window.scrollTo(0,0);
}
function closeBook(){history.replaceState(null,'',location.pathname+location.search);showShelf()}
function forward(){if(page===b.pages.length)closeBook();else showPage(page+1)}
function back(){if(page===0)closeBook();else showPage(page-1)}
$('back').onclick=closeBook;$('prev').onclick=back;$('next').onclick=forward;
$('sockButton').onclick=()=>{stop();openSock()};
$('postButton').onclick=()=>{stop();openPost()};
$('picButton').onclick=()=>{stop();openPicnic()};
$('motion').onclick=()=>{stopped=!stopped;settings()};
$('notes').onclick=()=>{stop();$('facts').showModal()};
$('facts').querySelector('button').onclick=()=>$('facts').close();
$('facts').addEventListener('click',e=>{if(e.target===$('facts'))$('facts').close()});
const carbon=$('carbonTrip'),carbonRoute=$('carbonRoute'),carbonStatus=$('carbonStatus');
let carbonProgress=0;
function renderCarbon(){
  carbonRoute.innerHTML=CARBON_PATH.steps.map((step,i)=>'<button class="carbonStop '+(i<carbonProgress?'stamped':'')+'" data-stop="'+i+'" aria-label="'+step.label+(i<carbonProgress?', passport stamp collected':'')+'"><span class="carbonArt">'+picture(step.scene)+'</span><span class="carbonLabel">'+(i<carbonProgress?'✓ ':'')+step.label+'</span></button>').join('');
  $('carbonTakeaway').hidden=carbonProgress!==CARBON_PATH.steps.length;
}
function resetCarbon(){
  carbonProgress=0;renderCarbon();
  carbonStatus.textContent='First, find where carbon atoms were made.';
}
$('carbonButton').onclick=()=>{stop();resetCarbon();carbon.showModal();carbon.querySelector('.carbonStop')?.focus()};
$('carbonClose').onclick=()=>carbon.close();
$('carbonReset').onclick=()=>{resetCarbon();carbon.querySelector('.carbonStop')?.focus()};
carbonRoute.onclick=e=>{
  const button=e.target.closest('.carbonStop');if(!button)return;
  const result=CARBON_PATH.choose(carbonProgress,Number(button.dataset.stop));
  carbonStatus.textContent=result.message;
  if(!result.ok){button.classList.remove('nudge');void button.offsetWidth;button.classList.add('nudge');return}
  carbonProgress=result.progress;renderCarbon();
  if(result.complete)$('carbonTakeaway').focus();
  else carbonRoute.querySelector('[data-stop="'+carbonProgress+'"]')?.focus();
};
carbon.addEventListener('click',e=>{if(e.target===carbon)carbon.close()});
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{
  if(!b||$('sockLab').open||$('wavePost').open||$('facts').open||$('picnic').open||carbon.open||$('trail').open||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowRight'){e.preventDefault();forward()}
  else if(e.key==='ArrowLeft'){e.preventDefault();back()}
  else if(e.key==='Escape'){closeBook()}
});
let start=null;
pages.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.target.closest('a,button'))start=[e.clientX,e.clientY]});
pages.addEventListener('pointercancel',()=>start=null);
pages.addEventListener('pointerup',e=>{
  if(!e.isPrimary||!start)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
  if(Math.abs(dx)>55&&Math.abs(dx)>1.5*Math.abs(dy)){if(dx<0)forward();else back();return}
  if(!art.contains(e.target)||stopped||Math.hypot(dx,dy)>14)return;
  const rect=art.getBoundingClientRect();
  for(let j=0;j<8;j++){
    const s=document.createElement('span'),a=j*Math.PI/4;
    s.className='twinkle';s.textContent='✦';s.setAttribute('aria-hidden',true);
    s.style.cssText='top:'+(e.clientY-rect.top)+'px;left:'+(e.clientX-rect.left)+'px;--x:'+Math.cos(a)*68+'px;--y:'+Math.sin(a)*68+'px';
    art.appendChild(s);setTimeout(()=>s.remove(),1100);
  }
});
route();
