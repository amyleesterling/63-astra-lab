'use strict';
const nightTitle='One More Good Night';
const stops=['Cloud Library','Birthday Clearing','Teacup Harbor','Glasshouse Hill','Sock Sea','Pear Tree'];
const lamps=['#91eaff','#ffe790','#99ffec','#ff99cf','#bcaaff','#c6ff86'];
const sounds=['rain on a book','a tiny yawn','a spoon on china','a petal knocking','two heels splashing','a pear falling'];
const lights=['lightning','a birthday candle','a lighthouse beam','a glowing petal','a moonbeam','a firefly'];
function nightValid(m){
 return !!m&&Number.isInteger(m.p)&&m.p>=0&&m.p<=9&&
  [m.sound,m.light,m.pick].every((x,i)=>m.p<=[3,5,7][i]?x===null:Number.isInteger(x)&&x>=0&&x<(i===2?2:6))&&
  (m.light===null||m.sound!==m.light);
}
function nightFact(m){
 return 'I took the night train today. I knew we were home because '+(m.pick?
  'I heard '+sounds[m.sound]+' on the platform. I left '+lights[m.light]+' on board for the next passenger.':
  'I saw '+lights[m.light]+' on the platform. I brought '+sounds[m.sound]+' all the way back in my pocket.');
}
function nightWords(m,places){
 const {p,sound:s,light:l,pick}=m,k=supperKeepsakes(places);
 switch(p){
 case 0:return 'The last train to Bed left Thimble Station at eight.\n\nAt eight oh one, it came back.';
 case 1:return '“Good NIGHT!” whistled the train.\n“Good NIGHT!” called the station.\n\nThe train got as far as the bend. “Oh,” it said. “I can’t let that go unanswered.”';
 case 2:return 'On the forty-third trip round, Sophia saw the driver asleep at the wheel. Cora saw the wheel asleep under the driver.\n\n“Even my ticket is snoring,” said Fig.';
 case 3:return '“What if you could keep a good night?” said Sophia. She opened a matchbox lined with velvet.\n\nHelp her tuck a sound inside.';
 case 4:return [
  k.library===1?'Under Cirra’s silver sail, one soggy book went pit, pat, plot.':'Pit, pat, plot. The rain was reading over Sophia’s shoulder.',
  'The birthday egg yawned. For a moment Sophia could see straight down the yawn into a bedroom with a rug.',
  k.tune?'Ding played your three notes on the cups. '+tuneName(k.tune)+'! Sophia caught all three.':'Ding struck a cup. Sophia caught the little silver sound by its tail.',
  'Pipkin knocked on the lid with one petal. Sophia opened it. In went the knock.',
  'Port and Starboard kicked up a splash. Sophia shook out the water and kept the splish.',
  'A pear fell into the matchbox. Sophia lifted it out. Underneath was a perfectly flat THUMP.'
 ][s]+'\n\nShe slid the box shut.';
 case 5:return '“One for each of you,” said Cora. She unscrewed the lid of an empty jam jar.\n\nWhich light shall she catch somewhere else?';
 case 6:return [
  'Cora caught the last inch of a lightning bolt. It zigzagged round the jar looking for its thunder.',
  k.egg===1?'The egg lent Cora the glow of your saved wish. The wish stayed put.':'Cora held the jar over a candle. Its reflection stayed inside, standing on its head.',
  'Cora caught the tip of the lighthouse beam. Every time she turned the jar, a boat said thank you.',
  k.petals?'Pipkin slipped a glowing '+inks[k.petals[1]][0]+' petal into the jar. Cora recognized your color.':'Pipkin tucked a glowing petal in the jar. It lit up the jam Cora had missed.',
  k.signal?'The socks flashed your signal. '+sockCode({code:k.signal})+'! Cora scooped up the moonlight between flashes.':'Cora dipped the jar into the sea and came up with a spoonful of moonlight.',
  'A firefly climbed in. “I work nights,” he explained. Cora punched air holes in the lid and a hole in his ticket.'
 ][l];
 case 7:return 'Sophia set down the box. Cora set down the jar.\n\n“What goes with me?” asked the train. “And what stays here to welcome me back?”';
 case 8:return pick?'The train carried '+lights[l]+' into the tunnel. Behind it, the sound of '+sounds[s]+' slipped out of the box.\n\nAt the bend the train looked down. Its good night was still shining.':
  'The train carried '+sounds[s]+' past the bend. On the platform, '+lights[l]+' shone through the glass.\n\nIn the tunnel the train opened the box just a crack. Its good night was still there.';
 case 9:return 'For the first time in forty-four trips, the train went all the way to Bed.\n\n“Good ni—” began Fig.\nSophia and Cora each took one of his hands. They squeezed.\n\nHe squeezed back.';
 }
}
function nightBadge(i){
 const gold='#fff4c7';
 return [path('M3 -20L-12 3H-2L-5 18L13 -5H3Z',gold),
  line('M0 0V14',gold,9)+path('M0 -18Q-12 -2 0 -3Q10 -3 0 -18',gold),
  path('M-3 -7L17 -14V-2L-3 -4M-7 -6H0L4 13H-11Z',gold),
  blossom(0,0,12,0),path('M4 -15A15 15 0 1 0 14 8Q-9 11 4 -15',gold),
  oval(-8,-5,7,10,gold)+oval(8,-5,7,10,gold)+circle(0,7,7,'#ffde60')][i];
}
function nightArt(m,small=false){
 const {p,sound:s,light:l,pick}=m,late=p>7,ink='#102049',glow=lamps[l]||'#ffedb5';
 const random=dice(71);
 const sky='<defs><linearGradient id="nightBlue'+(small?'Mini':'Page')+'" x2="0" y2="1"><stop stop-color="#0c1849"/><stop offset=".68" stop-color="#7756ab"/><stop offset="1" stop-color="#ffbfb7"/></linearGradient></defs>'+
  '<rect width="480" height="380" fill="url(#nightBlue'+(small?'Mini':'Page')+')"/>'+repeat(small?17:51,i=>sparkle(random()*480,random()*194,.09+random()*.34))+
  group(365-p*19,72,1,circle(0,0,69,'#e7feff0b')+circle(0,0,51,'#e7feff16')+circle(0,0,38,'#fff6ca')+line('M-21 0q6 7 11 0M8 0q6 7 11 0M-4 10q4 4 8 0',ink,3))+
  puff(75+13*p,113,.88,'#f9ccff5c')+puff(360+p*5,147,.74,'#ffd8fb7a')+
  path('M0 217Q97 109 202 218Q347 98 480 218V380H0Z','#4d448d')+
  repeat(19,i=>group(i*28,265,.5+random()*.6,path('M-35 0L-7 -98Q0 -125 7 -98L35 0','#233a78')+circle(0,-45,3,'#fff7b1')))+
  path('M0 260Q114 189 253 253T480 226V380H0Z','#172952');
 const rail=line('M0 312H480','#9c95df',6)+repeat(15,i=>line('M'+(i*36)+' 321l-8 12','#493f85',8))+line('M0 337H480','#c7e5ff',5);
 const windows=repeat(2,i=>group(48+i*46,0,1,'<rect x="-17" y="-73" width="34" height="48" rx="15" fill="#fff2b2"/>'+line('M-10 -47q8 9 17 0',ink,3)));
 const engine=path('M0 -85H122V-65H232Q257 -65 257 -8V0H0Z','#368dc0')+windows+
  line('M0 -85H124M-3 -4H260','#ffbc76',9)+line('M10 -14H229','#85fbf2',4)+
  path('M193 -65L184 -108H223L215 -65','#3271a6')+line('M183 -107H224','#ffda8b',8)+
  repeat(3,i=>circle(44+i*82,10,28,ink)+circle(44+i*82,10,20,'#7875cb')+circle(44+i*82,10,10,'#ffce98'))+
  line('M44 10H208','#ffeecc',5)+path('M255 -40L360 -74V0L255 -20','#fffea239')+circle(255,-30,10,'#ffffce')+
  repeat(4,i=>puff(201-i*26,-131-i*17,.11+i*.05,'#e3faff88'));
 const box=path('M-30 -21H30V14H-30Z','#ffc1b9')+line('M-28 -16H27','#a93361',7)+circle(0,0,6,'#fff6d1')+
  repeat(3,i=>group(-17+i*17,-35-(s+i*7)%3*7,1,oval(0,0,5,4,'#fff7c2')+line('M4 0V-13','#fff7c2',3)));
 const jar=circle(0,-6,50,glow+'20')+circle(0,-6,35,glow+'44')+
  '<rect x="-23" y="-31" width="46" height="53" rx="14" fill="'+glow+'57" stroke="#fffce5" stroke-width="3"/>'+line('M-15 -34H15','#ffc28f',8)+nightBadge(l);
 const trainX=[130,55,101,160,160,160,160,160,265,370][p];
 const train=group(trainX,p===9?210:270,p===9?.38:.97,engine+(late?group(154,-36,.8,pick?jar:box):''),'nightRide');
 const station=path('M0 144H129V307H0Z','#5355aa')+path('M0 75L73 58L153 145H0Z','#258baf')+
  line('M0 145H151','#fbbe99',8)+circle(74,106,24,ink)+circle(74,106,20,'#fff4bf')+line('M74 91V106L64 113',ink,4)+
  path('M27 289V208A40 40 0 0 1 107 208V289Z','#142056')+line('M0 302H145','#79cadf',13);
 const tokens=late?group(68,245,1.04,pick?box:jar):
  (s!==null?group(57,249,.8,box):'')+(l!==null?group(104,249,.84,jar):'');
 return svg(sky+rail+(p===9?line("M334 226H480",ink,6)+line("M350 228V288M400 228V288M450 228V288",ink,7):"")+train+station+tokens+repeat(10,i=>group(i*54,385,.8,leaf(0,0,.7,-42,'#187785')+leaf(0,0,.8,27,'#249aa0')+blossom(0,-20,9,i))),'0 0 480 380');
}
function openNight(restart=false){
 const f=me(),done=f.places.night;
 if(!restart&&nightValid(f.nightMark))run={...f.nightMark};
 else if(!restart&&nightValid(done)&&done.p===9){
  show('<article class="spread night"><div class="scene">'+nightArt(done)+'</div><div class="words"><h2 id="modalTitle">Fig’s return ticket</h2><p>'+esc(nightFact(done))+'</p><div class="actions">'+btn('offTrain','Garden')+btn('rideAgain','Ride again','primary')+'</div></div></article>',true);
  $('offTrain').onclick=hide;$('rideAgain').onclick=()=>openNight(true);return;
 }else run={p:0,place:'night',sound:null,light:null,pick:null};
 nightTurn();
}
function nightTurn(){
 const {p,sound,light}=run;
 const options=p===3?sounds:p===5?lights:p===7?['Take '+sounds[sound],'Take '+lights[light]]:null;
 const key=p===3?'sound':p===5?'light':'pick';
 const controls=options?'<div class="choices">'+options.map((label,i)=>p===5&&sound===i?'':btn('ticket'+i,(p===7?'':'<small>'+stops[i]+'</small>')+label)).join('')+'</div>':'';
 me().nightMark={...run};save();
 show('<article class="spread night"><div class="scene">'+nightArt(run)+'</div><div class="words"><div class="eyebrow">Thimble Station · '+(p+1)+' of 10</div><h2>'+nightTitle+'</h2><p id="modalTitle">'+esc(nightWords(run,me().places))+'</p>'+controls+'<div class="actions">'+btn('platform',p?'Back':'Garden')+(options?'':btn('onward',p===9?'Keep my ticket':'Next page','primary'))+'</div></div></article>',true);
 $('platform').onclick=()=>{
  if(!p)return hide();
  if(p===4)run.sound=null;
  if(p===6)run.light=null;
  if(p===8)run.pick=null;
  run.p--;nightTurn();
 };
 function onward(){run.p++;nightTurn()}
 if(options)options.forEach((_,i)=>{
  const choice=$('ticket'+i);
  if(choice)choice.onclick=()=>{run[key]=i;onward()};
 });
 else if(p<9)$('onward').onclick=onward;
 else $('onward').onclick=()=>{
  const f=me();
  f.places.night={...run,fact:nightFact(run),stamp:Date.now()};
  delete f.nightMark;save();hide();render();pan(180,false);
  notify('Thimble Station kept your good night. Visit Fig to hear about the trip home.');
 };
}
