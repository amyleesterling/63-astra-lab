'use strict'
const openPost=(()=>{
 const get=name=>document.getElementById('post'+name)
 const box=document.getElementById('wavePost'),sea=get('Sea'),time=get('Time'),play=get('Play')
 const modes=[...get('Modes').children],{frame,start,port,length,level}=WavePost
 const trips=new Set()
 let mode,t,run=0,then=0,opened=false,phase=''
 const write=(node,value)=>{if(node.textContent!==value)node.textContent=value}
 let seed=61
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const stars=repeat(85,()=>'<circle cx="'+rand()*620+'" cy="'+rand()*153+'" r="'+(rand()*1.9+.4)+'" fill="#ffefc0" opacity="'+(.3+rand()*.7)+'"/>')
 const lights=repeat(4,j=>repeat(18,i=>'<circle r="'+(i===4?5:2.4)+'" fill="'+(i===4?'#fff7ac':'#8aeee8')+'" opacity="'+(i===4?1:.55)+'"/>'))
 sea.innerHTML=`
 <defs>
  <linearGradient id="pDusk" x2="0" y2="1"><stop stop-color="#202358"/><stop offset=".42" stop-color="#776bbb"/><stop offset=".85" stop-color="#ffb5ab"/></linearGradient>
  <linearGradient id="pDeep" x2="0" y2="1"><stop stop-color="#15b6ba"/><stop offset=".36" stop-color="#116990"/><stop offset="1" stop-color="#0a1d4a"/></linearGradient>
  <radialGradient id="pGlow"><stop stop-color="#ffeda9" stop-opacity=".58"/><stop offset="1" stop-color="#ffc785" stop-opacity="0"/></radialGradient>
  <pattern id="pStripe" width="14" height="26" patternUnits="userSpaceOnUse"><rect width="14" height="26" fill="#fff1cd"/><path d="M0 6L14 0V13L0 19" fill="#dc5566"/></pattern>
 </defs>
 <rect width="620" height="290" fill="url(#pDusk)"/>${stars}
 <circle cx="308" cy="77" r="133" fill="url(#pGlow)"/>
 <path d="M325 40A41 41 0 1 0 347 100A44 44 0 0 1 325 40" fill="#fff2c3"/>
 <path d="M130 86h117q-8-13-30-9q-24-35-55-3q-21-3-32 12M368 116h109q-9-12-23-10q-22-31-48-4q-25-3-38 14" fill="#ffe3dc" opacity=".52"/>
 <path d="M0 201Q69 135 147 173Q212 102 283 180Q341 133 408 163Q481 99 620 167V280H0" fill="#60588f"/>
 <path d="M0 179Q154 133 280 195Q310 158 469 181Q510 148 620 155V280H0" fill="#36457b"/>
 <path d="M0 206Q165 180 310 197T620 188V290H0" fill="#3d83a2"/>
 <path d="M0 129H92V283H0M526 129H620V280H526" fill="#553960"/>
 <path d="M0 122H98M522 122H620" stroke="#efb779" stroke-width="14" stroke-linecap="round"/>
 <g transform="translate(48 91) scale(.54)">
  <path d="M-87 -8Q-75 66 17 55Q77 49 66 -5Q-40 11-87-8" fill="#ffc844"/>
  <circle cx="31" cy="-33" r="47" fill="#ffda59"/><ellipse cx="-21" cy="24" rx="39" ry="23" fill="#f9a038"/>
  <path d="M65 -31Q124 -32 96 -16Q72 -1 64 -13" fill="#ff7240"/>
  <circle cx="46" cy="-40" r="8" fill="#151838"/><circle cx="48" cy="-43" r="3" fill="white"/>
  <ellipse cx="25" cy="-20" rx="11" ry="6" fill="#ff9678"/>
  <g transform="rotate(-9 30 -76)"><rect x="-11" y="-105" width="83" height="35" rx="15" fill="#fff3d9"/><rect x="-4" y="-79" width="74" height="13" rx="5" fill="#17285c"/><circle cx="32" cy="-92" r="8" fill="#f75450"/></g>
 </g>
 <g id="postFrog">
  <ellipse cx="571" cy="103" rx="34" ry="17" fill="#48be9a"/>
  <ellipse cx="571" cy="84" rx="41" ry="26" fill="#85d678"/>
  ${[551,591].map(x=>'<circle cx="'+x+'" cy="65" r="15" fill="#a5ee99"/><circle cx="'+x+'" cy="65" r="11" fill="ivory"/><circle cx="'+(x-4)+'" cy="67" r="6" fill="#11203f"/><ellipse cx="'+x+'" cy="113" rx="14" ry="6" fill="#b2f59e"/>').join('')}
  <path d="M549 86Q571 109 594 86" fill="none" stroke="#1e384d" stroke-width="4" stroke-linecap="round"/>
 </g>
 <path id="postWater" fill="url(#pDeep)" stroke="#b4fff4" stroke-width="5"/>
 <path d="M95 120h14v292H95M511 120h14v292h-14" fill="url(#pStripe)" opacity=".82"/>
 <path d="M109 124V412M525 124V412" stroke="#101834" stroke-width="4" opacity=".35"/>
 <g id="postLights">${lights}</g>
 <path id="postTrail" fill="none" stroke="#fff8db" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
 <g id="postCrest"><circle r="62" fill="url(#pGlow)"/><path d="M-43 18Q0 -18 43 18" stroke="#ffe36d" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M0 17l10 13-10 13-10-13Z" fill="#ffdf60"/></g>
 <g id="postMail">
  <rect x="-31" y="-21" width="62" height="40" rx="4" fill="#fff5dd" stroke="#433457" stroke-width="2"/>
  <path d="M-31 18L0 -6L31 18M-30 -19L0 4L30 -19" fill="#ffefbf" stroke="#c18462" stroke-width="2"/>
  <circle r="8" fill="#ee455a"/><circle r="3" fill="#ffa982"/>
 </g>
 <g id="postFlag"><path d="M518 120V33" stroke="#fff4cb" stroke-width="4"/><path d="M517 34H452L464 50L452 66H517" fill="#ffce55"/><path d="M481 49l6 6 13-14" stroke="#362756" stroke-width="4" fill="none"/></g>
 `
 const particles=[...get('Lights').children]
 const names={wave:'Wave',current:'Current',both:'Both'}
 const notes={
 wave:'Dear Captain,\nI saw a wave. I waved back.\nWas there more?\n— Frog',
 current:'Dear Captain,\nYes. I know it was the same drop because it hit the very same eyelid.\n— Frog',
 both:'Dear Captain,\nFirst a wave. Then a letter. I had just enough time between them to learn to read.\n— Frog'
 }
 function textForTrip(f){
  const done=t===1
  const key=[mode,done,opened,f.passed,t===0].join()
  if(key===phase)return
  phase=key
  if(done)trips.add(mode)
  sea.setAttribute('aria-label',(mode==='current'?'Flat water. ':f.passed?'The marked wave has reached Frog. ':'A gold crest is traveling toward Frog. ')+(f.received?'The red seal has arrived.':done?'The letter is back with Captain Duck.':t===0?'The letter starts by Captain Duck.':'The slider gives the position of the red seal.'))
  const message=done?({
   wave:'The gold crest reached Frog. The letter circled back to its own post!',
   current:'The current carried the letter all the way to Frog. No wave needed.',
   both:'The crest got there first. The current brought the letter a little later.'
  })[mode]:t===0?({
   wave:'Will the letter stay on top of that golden peak?',
   current:'The sea looks flat. Watch the little lights. Is the water moving?',
   both:'Two travelers set off together. Which one will reach Frog first?'
  })[mode]:f.passed?'The crest has arrived! Where is the letter?':mode==='current'?'The letter and the lights are moving together.':'Follow the dotted trail of the red seal.'
  write(get('Status'),message)
  write(get('Letter'),!done?'Dear Frog,\nDid that raindrop ever come back?\nLove, Captain Duck':opened?notes[mode]:mode==='wave'?'A puzzled postcard from Frog has washed up.':'Frog has written back on a lily pad.')
  get('Reply').hidden=!done||opened
  const next=Object.keys(names).find(key=>!trips.has(key))
  write(get('Count'),trips.size===3?'Three trips! Show someone how to send a wave and keep the letter.':trips.size?trips.size+' of 3 trips'+(next===mode?' · '+names[next]+' in progress.':' · Try '+names[next]+' next.'):'Try all three trips. Frog has a different answer for each.')
 }
 function move(node,x,y,angle=0){node.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')')}
 function draw(){
  const f=frame(mode,t),p=f.letter
  let water='',trail=''
  for(let u=-60;u<=680;u+=4){
   const a=f.point(u-f.drift)
   water+=(water?'L':'M')+a.x.toFixed(2)+' '+a.y.toFixed(2)
  }
  get('Water').setAttribute('d',water+'V430H-90Z')
  particles.forEach((node,i)=>{
   const u=((i%18)*length/9+f.drift)%(2*length)-106
   const a=f.point(u-f.drift,40+Math.floor(i/18)*42)
   move(node,a.x,a.y)
  })
  for(let j=0;j<=80;j++){
   const a=frame(mode,t*j/80).letter
   trail+=(j?'L':'M')+a.x.toFixed(1)+' '+a.y.toFixed(1)
  }
  get('Trail').setAttribute('d',trail)
  get('Crest').style.display=f.crest===null?'none':''
  if(f.crest!==null)move(get('Crest'),f.crest,level-44)
  move(get('Mail'),p.x,p.y,mode==='current'?0:-18*Math.sin(t*2*Math.PI))
  get('Flag').style.display=f.passed?'':'none'
  move(get('Frog'),0,f.received?-13:0)
  time.value=Math.round(t*1000)
  time.setAttribute('aria-valuetext',Math.round(t*100)+'% of the trip. Letter '+(p.x<start-.01?Math.round(100*(start-p.x)/length)+'% behind the start.':Math.round(100*(p.x-start)/length)+'% across.')+(f.crest===null?'':f.passed?' Crest delivered.':' Crest '+Math.round((f.crest-start)*100/length)+'% across.'))
  write(play,run?'Pause':t===1?'Replay':t?'Resume':'Send')
  textForTrip(f)
 }
 function halt(){cancelAnimationFrame(run);run=0}
 function tick(now){
  t=Math.min(1,Math.max(t,(now-then)/5600))
  run=t===1?0:requestAnimationFrame(tick);draw()
 }
 function choose(m){
  halt();mode=m;t=0;opened=false;phase=''
  modes.forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.mode)))
  draw()
 }
 modes.forEach(b=>b.onclick=()=>choose(b.dataset.mode))
 play.onclick=()=>{
  if(run)halt()
  else{
   if(t===1){t=0;opened=false}
   then=performance.now()-t*5600;run=requestAnimationFrame(tick)
  }
  draw()
 }
 time.oninput=()=>{halt();opened=false;t=+time.value/1000;draw()}
 get('End').onclick=()=>{halt();t=1;draw()}
 get('Reply').onclick=()=>{opened=true;draw();get('Letter').focus({preventScroll:true})}
 get('Letter').tabIndex=-1
 get('Close').onclick=()=>box.close()
 box.onclose=()=>{
  halt()
  if(location.hash==='#wave')history.replaceState(null,'','#water')
  if(location.hash==='#water')get('Button').focus({preventScroll:true})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&run){halt();draw()}})
 return ()=>{
  trips.clear();choose('wave');box.querySelector('details').open=false
  box.showModal();box.scrollTop=0;play.focus({preventScroll:true})
 }
})()
