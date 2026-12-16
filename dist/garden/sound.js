'use strict';
// A tune is three small pitch indices, never a recording.
const dingStory = [
 'At six o’clock the lighthouse bell swung out over Teacup Harbor and went\n\n“　　　　　　　”\n\n“That,” said Cora, “was a very good swing.”',
 'Sophia found two little footprints in the butter. They led to the edge of the breakfast table. Far below, a yellow speck was rowing a teacup out to sea.',
 '“It’s our DING!” cried Cora. She tipped the sugar out of the sugar bowl. Sophia grabbed two spoons. Fig scrambled aboard with a biscuit. For ballast.',
 'They caught up at the end of the pier. “I’ve rung hello to every boat in this harbor,” said Ding. “For a hundred years. Do you know how many have said hello back?”',
 'Sophia put down her spoon. “Oh.”\n“Exactly,” said Ding. “Only shorter.”\nCora tapped the rim of the bowl. It made a tiny, round plink. Ding turned around.',
 'Sophia lined up three cups. Cora held out a spoon. “Your turn. What does hello sound like?” Tap three notes. You can use the same cup twice.',
 '“I like that one,” said Ding. “Who gets to answer me tomorrow?” The stars leaned down. The little boats stood on tiptoe. This is difficult for a boat.',
 ['Sophia tied a spoon to a kite. Cora let out the string, hand over hand, until the spoon tickled the very lowest star.', 'Cora hung the cups from the pier. Sophia tied a spoon to each boat. “All together now. ROCK!”'],
 ['DING! Three stars winked your tune across the sky. The last one winked so hard it fell in. Fig fished it out with the biscuit.', 'DING! A wave tipped the boats. Three spoons played your tune. A fourth spoon played a very small splat. Fig had put it in the jam.'],
 ['Now the stars come out at six, even in summer. Ding still goes rowing. But every evening, up in the tower, a little sound takes a great big breath.', 'Now the tide plays the cups under the pier. Ding still goes rowing. But every evening, up in the tower, a little sound takes a great big breath.']
];
const pitches = ['Low','Middle','High'], glazes = ['#71efe0','#ff99bc','#ffdf78'];
const validTune = a => Array.isArray(a) && a.length<=3 && a.every(n=>[0,1,2].includes(n));
const tuneName = a => a.map(n=>pitches[n]).join(' · ');
function replyFact(pick,notes){
 return (pick===0?'I still dry that star on my windowsill. At six the sky answers Ding.':'I still lick the jam off that spoon. At six the boats answer Ding.')+' I remember your tune! '+tuneName(notes)+'.';
}
function beacon(x,y,s){
 return group(x,y,s,
  path('M-42 0L-23 -151H23L42 0Z',grad('cloud'))+
  path('M-37 -40L33 -83L29 -111L-33 -73ZM-28 -112L23 -144H-23Z',grad('roof'))+
  path('M-13 0V-22A13 13 0 0 1 13 -22V0Z','#26345e')+circle(6,-14,2,'#ffce84')+
  path('M-30 -150V-196H30V-150Z','#28355f')+path('M-24 -151V-191H24V-151Z','#ffc66e')+
  circle(0,-172,60,grad('halo'))+circle(0,-172,13,'#fff9cb')+
  line('M-40 -150H40M-35 -198H35M0 -219V-236','#26345e',6)+
  path('M-37 -198Q-12 -209 0 -230Q12 -209 37 -198Z',grad('roof'))+circle(0,-235,6,'#ffd379')+
  path('M-83 4Q-61 -20 -35 -12Q-23 2 24 -7Q57 -22 79 4Z','#19375b'));
}
function china(x,y,s,k,person=''){
 return group(x,y,s,
  oval(4,42,72,8,'#031f534d')+line('M45 -7C91 -36 74 29 42 19','#f7ecff',10)+
  oval(0,-14,55,11,'#e6eeff')+oval(0,-14,48,7,'#7777ab')+person+
  path('M-55 -14Q0 2 55 -14Q47 39 14 39H-14Q-47 39 -55 -14',grad('cloud'))+
  path('M-53 -6Q0 11 53 -6L49 9Q0 25 -49 9Z',glazes[k])+
  line('M-54 -13Q0 4 54 -13M-16 39H16','#ffca70',4)+
  repeat(5,i=>sparkle(-33+i*16,10-(i-2)**2,.36,'#453978')), 'dingFloat');
}
function ding(x,y,s,happy){
 return group(x,y,s,circle(0,0,62,grad('halo'))+
  line('M-7 14L-13 28H-19M7 14L14 27H20','#ffbb64',5)+
  path('M-21 3Q-21 -10 -4 -21Q6 -27 6 -39Q38 12 13 20Q-16 29 -21 3',grad('gold'))+
  face(1,2,.29,happy)+sparkle(-11,-10,.36), 'dingFloat');
}
function harborLandmark(pick){
 return oval(150,143,144,29,'#3999b9')+oval(150,138,140,24,grad('water'))+beacon(75,139,.55)+
  china(201,123,.75,1,ding(0,-46,.94,true))+
  (pick===0?repeat(3,i=>sparkle(125+i*39,51-i%2*28,1.25,'#ffef88')):
   pick===1?repeat(3,i=>china(105+i*34,148,.27,i)):sparkle(252,69,.9));
}
function harborArt(p,pick,notes){
 const r=dice(163), stars=pick===0, answered=p>=8;
 let a='<defs><linearGradient id="dingSky" x2="0" y2="1"><stop stop-color="#101641"/><stop offset=".58" stop-color="#454497"/><stop offset="1" stop-color="#ffadac"/></linearGradient><linearGradient id="dingSea" x2="0" y2="1"><stop stop-color="#4798bc"/><stop offset=".38" stop-color="#245187"/><stop offset="1" stop-color="#101641"/></linearGradient></defs>';
 a+=path('M0 0H440V244H0Z','url(#dingSky)')+circle(355,70,82,grad('halo'))+circle(355,70,34,'#fff9d7')+
  repeat(68,i=>sparkle(r()*440,r()*189,.07+r()*.35))+
  repeat(3,i=>puff(73+138*i,149-i%2*36,.63,'#f7cdff29'))+
  path('M0 216Q79 139 191 218Q278 174 319 200Q414 143 440 173V242H0Z','#504779')+
  repeat(19,i=>group(i*25,236-r()*13,.52+r()*.7,path('M-14 9V-22L0 -39L14 -22V9Z','#282e5c')+path('M-7 -15H-2V-7H-7ZM2 -15H7V-7H2Z','#ffda89')))+
  path('M0 235H440V440H0Z','url(#dingSea)')+
  repeat(105,i=>{let y=r()*197,x=i%3?r()*440:355+(r()-.5)*(22+y*.55);return line('M'+x+' '+(y+239)+'h'+(5+r()*24),i%3?'#84edff50':'#ffe3a58f',1+y*.01)});
 const scale=p===0?.88:p===1?.36:p===2?.53:.61;
 a+=path('M83 136L440 43V190Z','#fff7be16')+beacon(83,136+172*scale,scale);
 if(p===0||p===9){
  a+=group(252,127,.95,line('M-42 -102H42M0 -102V-70','#bf88a1',8)+circle(0,4,14,'#fc9960')+
   path('M-55 0C-23 -25 -49 -69 0 -77C49 -69 23 -25 55 0Z',grad('gold'))+line('M-54 0H54M-34 -17H34','#fff1aa',6));
 }
 if(p===1){
  a+=china(326,225,.56,1,ding(0,-50,1,false))+path('M0 307L440 259V440H0Z','#98618b')+
   oval(174,362,144,52,grad('cloud'))+path('M63 331L244 312L276 355L85 378Z',grad('gold'))+
   oval(138,352,10,17,'#d99343')+oval(188,333,10,17,'#d99343');
 }else{
  const crew=group(-23,-51,.63,cloudSister(0,p))+group(21,-50,.59,cloudSister(1,p+1));
  a+=china(p===2?200:122,334,p===2?1.76:1.32,0,crew);
  if(p===2)a+=group(278,290,.45,dragon(1));
  if(p===3||p===4)a+=china(313,314,1.5,1,ding(0,-59,1.52,p===4));
  if(p>=5&&p<=8)a+=ding(211,p===5?182:210,1.28,p!==6);
  if(p===9)a+=ding(252,110,.78,true);
 }
 if(p===5||p===6||p===7){
  a+=line('M227 365H440M258 374V410M400 374V410','#553966',15)+line('M227 358H440','#eea07e',9);
  a+=repeat(3,i=>china(262+i*68,328-i*10,.52,i));
 }
 if(p===7&&stars)a+=line('M144 283Q223 222 267 66','#fffdd9',2)+path('M238 52L274 18L304 52L267 96Z','#ff96b5')+line('M251 76L279 40','#e1f6ff',5)+oval(280,38,7,11,'#fff4d9');
 if(p===7&&!stars)a+=repeat(3,i=>line('M'+(262+i*68)+' 289v-46','#e0e5ff',5)+oval(262+i*68,242,7,10,'white'));
 if(p===6)a+=repeat(3,i=>sparkle(171+i*48,80-i%2*31,1.4));
 if(answered||p===5){
  const boats=answered&&!stars;
  const points=notes.map((n,i)=>[boats?239+i*74:(p===9?221:150)+i*71,(boats?327:p===9?240:109)-n*27]);
  if(points.length>1)a+=line('M'+points.join('L'),'#fffbd58c',2);
  a+=points.map(([x,y],i)=>'<g class="answerNote" data-beat="'+i+'">'+
   (boats?china(x,y,.58,notes[i]):circle(x,y,36,grad('halo'))+sparkle(x,y,1.64,glazes[notes[i]]))+
   circle(x,y,29,'none','class="ring" stroke="#fff" stroke-width="3"')+'</g>').join('');
 }
 a+=repeat(9,i=>line('M'+(-30+60*i)+' 407q15 8 30 0t30 0','#a1e9ff70',3));
 return svg(a,'0 0 440 440');
}

let cupAudio, beatTimers=[];
function quietCups(){
 beatTimers.forEach(clearTimeout);
 beatTimers=[];
 document.querySelectorAll('.dingLit').forEach(el=>el.classList.remove('dingLit'));
}
function playCups(notes,offset=0){
 quietCups();
 const status=$('cupStatus');
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(Audio){
   cupAudio??=new Audio();
   if(cupAudio.state==='suspended')cupAudio.resume().catch(()=>{});
  }
 }catch{}
 function ring(n,i){
  const lights=document.querySelectorAll('[data-beat="'+(offset+i)+'"]');
  lights.forEach(el=>el.classList.add('dingLit'));
  beatTimers.push(setTimeout(()=>lights.forEach(el=>el.classList.remove('dingLit')),390));
  if(status)status.textContent=(offset+i+1)+' · '+pitches[n]+(cupAudio?.state==='running'?'':' · lights only');
  if(!cupAudio)return;
  try{
   const t=cupAudio.currentTime;
   for(const [ratio,gain] of [[1,.13],[2.04,.028],[3.12,.011]]){
    const source=cupAudio.createOscillator(),env=cupAudio.createGain();
    source.frequency.value=[392,493.88,587.33][n]*ratio;
    env.gain.setValueAtTime(.0001,t);
    env.gain.exponentialRampToValueAtTime(gain,t+.013);
    env.gain.exponentialRampToValueAtTime(.0001,t+.63);
    source.connect(env).connect(cupAudio.destination);
    source.start(t);source.stop(t+.66);
   }
  }catch{if(status)status.textContent='Lights only · '+pitches[n]}
 }
 notes.forEach((n,i)=>i?beatTimers.push(setTimeout(()=>ring(n,i),480*i)):ring(n,i));
}
function tuneStrip(notes,edit=false){
 const cups=edit?'<div class="dingKeys">'+pitches.map((x,i)=>'<button id="key'+i+'" style="background:'+glazes[i]+'">'+x+'</button>').join('')+'</div>':'';
 return '<div class="dingPlayer">'+cups+'<div class="dingScore" aria-live="polite">'+
  repeat(3,i=>'<span data-beat="'+i+'">'+(pitches[notes[i]]||'·')+'</span>')+'</div><div class="actions">'+
  (edit?btn('undoCup','Undo'):'')+btn('playCups','Play reply')+'<small id="cupStatus" role="status"></small></div></div>';
}
function wireCups(notes){
 $('playCups').disabled=!notes.length;
 $('playCups').onclick=()=>playCups(notes);
}
function openHarbor(restart=false){
 const f=me(),done=f.places?.harbor,mark=f.harborBookmark;
 if(!restart&&mark&&Number.isInteger(mark.p)&&mark.p>=0&&mark.p<10&&validTune(mark.notes)&&
    (mark.p<=5||mark.notes.length===3)&&(mark.p<=6||[0,1].includes(mark.pick))){
  run={...mark,notes:[...mark.notes]};harborTurn();return;
 }
 if(!restart&&done&&validTune(done.notes)){
  show('<article class="spread harbor"><div class="scene">'+harborArt(8,done.pick,done.notes)+'</div><div class="words"><h2 id="modalTitle">Teacup Harbor</h2><p>'+esc(done.fact)+'</p>'+tuneStrip(done.notes)+'<div class="actions">'+btn('leavePier','Garden')+btn('rowAgain','Read again','primary')+'</div></div></article>',true);
  wireCups(done.notes);$('leavePier').onclick=hide;$('rowAgain').onclick=()=>openHarbor(true);return;
 }
 run={p:0,pick:null,notes:[],place:'harbor'};harborTurn();
}
function markHarbor(){
 me().harborBookmark={...run,notes:[...run.notes]};save();
}
function harborTurn(){
 const {p,pick,notes}=run,edit=p===5,choose=p===6,last=p===9;
 const text=Array.isArray(dingStory[p])?dingStory[p][pick]:dingStory[p];
 const action=choose?'<div class="choices">'+btn('askSky','Teach the stars')+btn('askSea','Teach the boats')+'</div>':edit||p>=8?tuneStrip(notes,edit):'';
 markHarbor();
 show('<article class="spread harbor"><div id="pierScene" class="scene">'+harborArt(p,pick,notes)+'</div>'+
  '<div class="words"><div class="eyebrow">Teacup Harbor · '+(p+1)+' of 10</div><h2>Where Ding Went</h2>'+
  '<p id="modalTitle">'+esc(text)+'</p><div id="reply">'+action+'</div><div class="actions">'+
  btn('rowBack',p?'Back':'Garden')+(choose?'':btn('rowOn',last?'Keep my tune':'Next page','primary'))+'</div></div></article>',true);
 $('rowBack').onclick=()=>{if(!p)hide();else{run.p--;harborTurn()}};
 if(choose){
  ['askSky','askSea'].forEach((id,k)=>$(id).onclick=()=>{run.pick=k;run.p++;harborTurn()});
  return;
 }
 if(edit){
  function refresh(){
   quietCups();markHarbor();
   $('pierScene').innerHTML=harborArt(p,pick,notes);
   $('reply').querySelectorAll('[data-beat]').forEach((el,i)=>el.textContent=pitches[notes[i]]||'·');
   $('rowOn').disabled=notes.length!==3;
   $('undoCup').disabled=!notes.length;
   $('playCups').disabled=!notes.length;
   pitches.forEach((_,i)=>$('key'+i).disabled=notes.length===3);
   $('cupStatus').textContent=notes.length+' of 3';
  }
  pitches.forEach((_,i)=>$('key'+i).onclick=()=>{
   notes.push(i);refresh();playCups([i],notes.length-1);
   if(notes.length===3)$('playCups').focus({preventScroll:true});
  });
  $('undoCup').onclick=()=>{notes.pop();refresh();$('key0').focus({preventScroll:true})};
  refresh();
 }
 if(edit||p>=8)wireCups(notes);
 $('rowOn').onclick=()=>{
  if(!last){run.p++;harborTurn();return}
  me().places.harbor={pick,notes:[...notes],fact:replyFact(pick,notes),stamp:Date.now()};
  delete me().harborBookmark;
  save();hide();render();pan(523,false);
  notify('Visit Fig to hear your reply again.');
 };
}
