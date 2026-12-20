'use strict'
// Each question comes with a hand-written story answer and a small activity.
const penPals = {
 atom:{name:'Dot',stamp:'feather',letters:[
  ['What did I just tickle?','The dot under your question mark. That’s my bunk. Every time you ask another question, I have to move downstairs.','pen','Write a question mark in the air. Save a tiny tap at the end for Dot.'],
  ['Can I join your band?','You’re in! The two oxygens have taken the ends of the piano. I’m playing middle C. Pip has swallowed the conductor’s baton. Please count us in.','band','Tap a three-beat tune. Can someone tap it back?'],
  ['Do you miss your star?','Sometimes. Then Pip lifts his wing at breakfast, and for a moment the sun shines right through the blue. I have a window in my feather.','fly','Find something near you that lets a little light through.']
 ]},
 yesterday:{name:'Bea',stamp:'today',letters:[
  ['What did the snail see?','I asked him. “My house,” he said. “I took it with me.” Then he drew our whole pond, small enough to fit on the tip of my nose.','rider','Draw a place from memory. Go back and find one thing you left out.'],
  ['Did your jar work?','I tried once more. This time I put in a note that said “Pip flew.” In the morning I still had Today. But Today knew something.','jar','Tell someone one small thing you want tomorrow to know.'],
  ['Who made those other tracks?','The little round ones beside Pip’s? Those were mine. I wanted to know what a bird feels like before takeoff, so I walked all the way home on tiptoe.','tracks','Tap a walk and then a hop with two fingers. Ask a friend to guess which is which.']
 ]},
 moon:{name:'the Moon',stamp:'luna',letters:[
  ['How was the pie?','I ate one slice on the way out. On the way back I saw the other seven slices still going around on the plate. It took me a whole lap to catch the fork.','pie','Draw a round pie. How would you give half of eight equal slices to Pip?'],
  ['Where should I put the blanket?','On the grass. Lie down. Bring Bea. I’ve spent ages looking at the tops of your heads and I’d quite like to see your faces.','catch','Take turns describing something familiar from above and from below.'],
  ['Are you ever afraid of falling?','I was, until Earth and I invented a game. I go sideways, Earth tugs, and every time I miss, we both yell “AGAIN!” We have been playing for quite a while.','arc','Trace a loop with one finger. Where does it start turning? Where does it stop?']
 ]},
 water:{name:'Captain Duck',stamp:'bath',letters:[
  ['Are you still on the ceiling?','No. The ceiling was very kind. It held on to my hat for me. I am now taking applications from exceptionally tall ducks.','splash','Invent a way to get the hat down using only things a duck might own.'],
  ['Did the frog get another drop?','He got twelve. He has learned to play the pond. Plip on the lily pad. Plop in the middle. A very surprised little plunk on his head.','frog','Make three rain sounds with your fingers on different surfaces.'],
  ['Where does a cloud go to sleep?','Tonight’s cloud has tucked itself into the folds of a mountain. I lent it a pillow. In the morning I expect to have a very wet pillow.','cloud','Draw a map for one drop traveling from a cloud to a bathtub.']
 ]},
 eyes:{name:'the Universe',stamp:'cosmos',letters:[
  ['Where is Bea’s other sock?','On the back of the picture. I ran out of room on the front. You would think that with all this space I could fit two socks on one rabbit.','sock','Draw something that keeps going around the edge of your paper.'],
  ['What did the first eye see?','I wish I’d kept a guest book. Imagine the very first entry. “Something got darker.” Imagine the second. “It moved.”','eye','Close your eyes. Can you tell when a hand passes between you and a lamp?'],
  ['Can I be in your portrait?','You’re already in it. Your nose is just behind the page. I’ve left a space for the bit of you I can’t draw. What are you thinking?','gaze','Make a self-portrait using only things you noticed today.']
 ]}
}
if(typeof module!=='undefined')module.exports=penPals
if(typeof document!=='undefined')openDesk()

function openDesk(){
 const el=id=>document.getElementById(id),select=el('pal'),note=el('note')
 const slug=location.hash.slice(1)
 if(Object.hasOwn(penPals,slug))select.value=slug
 let pal,choice=0
 function address(){
  pal=penPals[select.value]
  el('salute').textContent='Dear '+pal.name.replace(/^the /,'')+','
  el('stampArt').innerHTML=picture(pal.stamp)
  el('book').href='./#'+select.value
  el('book').textContent='Read '+pal.name+'’s story'
  choice=0
  el('questions').replaceChildren(...pal.letters.map(([question],i)=>{
   const label=document.createElement('label'),radio=document.createElement('input')
   radio.type='radio';radio.name='question';radio.checked=i===0
   radio.onchange=()=>{choice=i}
   label.append(radio,question)
   return label
  }))
 }
 function view(id,focus){
  for(const key of ['write','sealed','answer'])el(key).hidden=key!==id
  el(focus).focus({preventScroll:true})
  window.scrollTo(0,0)
 }
 select.onchange=address
 el('seal').onclick=()=>{
  const [q]=pal.letters[choice]
  el('to').textContent='For '+pal.name
  el('question').textContent=q
  el('extra').textContent=note.value.trim()?'P.S. '+note.value.trim():''
  el('open').textContent='Open the reply from '+pal.name
  view('sealed','open')
 }
 el('open').onclick=()=>{
  const [q,body,scene,tryIt]=pal.letters[choice]
  el('scene').innerHTML=picture(scene)
  el('asked').textContent=q
  el('body').textContent=body
  el('signed').textContent='Love, '+pal.name
  el('try').textContent=tryIt
  view('answer','asked')
 }
 for(const id of ['edit','again'])el(id).onclick=()=>view('write','pal')
 function wipe(){
  note.value=''
  el('extra').textContent=''
  el('erase').hidden=true
  el('confirm').hidden=true
 }
 note.oninput=()=>{
  el('erase').hidden=!note.value
  el('confirm').hidden=true
 }
 el('erase').onclick=()=>{el('confirm').hidden=false;el('keep').focus()}
 el('keep').onclick=()=>{el('confirm').hidden=true;note.focus()}
 el('clear').onclick=()=>{wipe();note.focus()}
 window.addEventListener('pagehide',wipe)
 window.addEventListener('pageshow',e=>{
  if(e.persisted){wipe();address();view('write','pal')}
 })
 address()
}
