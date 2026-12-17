'use strict';
const glassTitle='The Color of Come In';
const inks=[
 ['Kingfisher','#41e5ff','#2547c7'],['Raspberry','#ff82b6','#b42079'],
 ['Buttercup','#fff181','#ed8119'],['Fern','#81fbb8','#038183'],
 ['Iris','#c8a2ff','#721bb3'],['Peach','#ffbb99','#d74550']
];
const glassPages=[
 'In the middle of the night, somebody slipped a petal under the door. It was perfectly white. On it, in tiny green writing, were the words\n\nPLEASE COME AT ONCE. BRING A DOOR.',
 'Sophia took the door off the dollhouse. Cora took the door off the cuckoo clock. The cuckoo came too, in case anybody needed to know it was two.',
 'They followed a trail of petals to the Glasshouse on the Hill. Inside, a white flower stood on a stool. “I’m Pipkin. I’ve tried on every color in here. Even the green on the bottom of the watering can.”',
 '“Which one are you looking for?” asked Cora.\n\n“The color of come in. My brother is flying home tonight. He’s a moth. It’s awfully easy to miss this house in the dark.”',
 'Sophia held up the little door. Cora knocked.\n\n“Come in!” called Sophia.\n\n“Wait!” Pipkin shook all over. “It CHANGED color in the middle!”',
 '“First I tucked my petals in tight.” Choose a color for the knock.',
 '“Then I opened every single one.” Pick a different color for the answer.',
 'Cora looked down the hill. Fog had eaten the path. Sophia could just make out two little wings going round and round.\n\n“How will he see me?” asked Pipkin.',
 ['Sophia cut a hundred windows in the fog. Cora turned each one to face the next. Pipkin shut her petals tight. Far down the hill, a small furry fist went tap, tap.', 'Cora buckled the clock door onto one root. Sophia strapped the dollhouse door onto the other. In its new shoes the Glasshouse tiptoed down the hill. Two soft wings tapped on the roof.'],
 ['One window lit the next, all the way up the hill. In flew a moth in a wet woolly coat. “I knew it was you,” he said. “You always answer before I finish knocking.”', 'The Glasshouse sat down around the moth. “Oh,” he said, hanging up his wet woolly coat. “I’ve never been all the way home with so much flying left to do.”'],
 '“What color did you settle on?” asked Fig.\n\n“This one,” said Pipkin, folding up. “And THIS one,” she said, opening wide.\n\n“Two!” yelled the cuckoo.\n\nIt was nearly half past four.'
];
function glassValid(m){
 return !!m && Number.isInteger(m.p) && m.p>=0 && m.p<glassPages.length &&
 Array.isArray(m.dyes) && m.dyes.length<=2 && m.dyes.length>=Math.min(2,Math.max(0,m.p-5)) &&
 m.dyes.every(k=>Number.isInteger(k)&&k>=0&&k<inks.length) && new Set(m.dyes).size===m.dyes.length &&
 ([0,1].includes(m.pick)||(m.p<=7&&m.pick===null));
}
function glassFact({dyes,pick}){
 return (pick?'I still hear those two little doors clopping down the hill.':'I left the last window in the fog open for late moths.')+' '+inks[dyes[0]][0]+' for the knock, '+inks[dyes[1]][0]+' for “come in.”';
}
function pipkin(x,y,s,dyes,open){
 const [,tip,base]=inks[dyes[+open]]||['','#fffdf2','#aba8eb'];
 const petal=(i,n)=>'<g transform="rotate('+360*i/n+')">'+
 path('M0 2 C-14 -7 -40 -53 -2 -94 C32 -71 28 -27 0 2',base,'stroke="'+tip+'" stroke-width="1.8"')+
 path('M0 -9 Q-31 -51 -2 -94 Q25 -72 0 -9',tip)+
 line('M0 -14Q-10 -48 -3 -84M-4 -42L-15 -56M-5 -54L6 -66','#ffffff88',1.8)+circle(4,-74,2.6,'#fff9')+'</g>';
 const face=circle(0,0,26,grad('gold'))+oval(-10,-1,3,5,'#351f4e')+oval(10,-1,3,5,'#351f4e')+line('M-4 6Q0 11 4 6','#351f4e',2.4)+oval(-16,6,5,3,'#ff8a73')+oval(16,6,5,3,'#ff8a73');
 return group(x,y,s,line('M0 126Q30 78 0 0','#0e445b',10)+line('M1 126Q31 78 1 0','#70e4a1',5)+leaf(12,106,1.6,-65)+leaf(11,96,1.45,58)+
 (open?circle(0,0,140,grad('halo'))+repeat(12,i=>petal(i,12))+'<g transform="rotate(15) scale(.68)">'+repeat(12,i=>petal(i,12))+'</g>'+face:
 path('M0 43Q-67 11 0 -76Q68 11 0 43',base)+path('M0 43Q-51 8 0 -76Q33 -2 0 43',tip)+face+path('M0 45Q-36 35 -41 -10Q-16 8 0 22Q16 8 41 -10Q36 35 0 45',tip)));
}
function glassMoth(x,y,s){
 return group(x,y,s,[-1,1].map(k=>'<g transform="scale('+k+' 1)">'+path('M0 8Q-59 60 -46 0Q-98 -74 -30 -43Q-9 -33 0 0','#ffb8af','stroke="#ffeecb" stroke-width="3"')+path('M-51 -43L-41 -8L-12 -4Q-26 -37 -51 -43','#a45493')+circle(-38,-25,9,'#fdefbc')+circle(-37,-24,5,'#30306c')+line('M0 -8Q-4 -35 -18 -38','#fff3c6',3)+'</g>').join('')+oval(0,7,9,21,'#f1ad73')+circle(0,-8,14,'#ffebc2')+circle(-5,-9,2.8,'#292541')+circle(5,-9,2.8,'#292541'));
}
function glassHouse(x,y,s,m,open){
 const tone=inks[m.dyes[+open]]?.[1]||'#fffbe4';
 const shoe=(x,y)=>group(x,y,.72,path('M-31 6V-10Q-29 -38 -8 -18L30 2V10H-31Z',grad('roof'))+circle(-19,-6,4,'gold'));
 return group(x,y,s,(m.pick===1?line('M-34 -10L-53 17M34 -10L57 8','#704689',9)+shoe(-56,18)+shoe(56,8):'')+
 path('M-80 0V-68Q-80 -122 0 -150Q80 -122 80 -68V0Z','#194681','stroke="#ffe299" stroke-width="5"')+
 path('M-75 -71Q-73 -120 0 -145Q73 -120 75 -71Z',tone,'opacity=".55"')+
 line('M-82 -68H82M0 -164V-69M0 -148Q-42 -103 -40 -68M0 -148Q42 -103 40 -68','#ffe299',4)+
 repeat(5,i=>path('M-12 -5V-43A12 12 0 0 1 12 -43V-5Z',tone,'transform="translate('+(i-2)*30+' 0)"'))+sparkle(0,-162,1.2)+
 (m.pick===0?repeat(5,i=>circle(-72+i*36,9+Math.sin(i)*6,7,tone)):''));
}
function glassLandmark(m){
 return glassHouse(150,158,.82,m,false)+pipkin(151,99,.52,m.dyes,true)+(m.pick===null?'':glassMoth(242,79,.56));
}
function glassArt(m,open){
 const {p,dyes,pick}=m,r=dice(843),tone=inks[dyes[+open]]?.[1]||'#fffbe4';
 let a=repeat(54,()=>sparkle(r()*460,r()*305,.12+r()*.32))+circle(333,79,75,grad('halo'))+circle(333,79,33,'#fff7c2')+
 path('M0 208Q108 109 224 228Q356 143 460 198V460H0Z','#3b528d')+
 path('M0 245Q110 180 238 259T460 214V460H0Z','#154760');
 if(p===0||p===1){
  a+=glassHouse(323,206,.69,m,true)+path('M0 295Q154 196 460 305V460H0Z','#12294a')+
  repeat(11,i=>oval(315-i*17+26*Math.sin(i),215+i*17,5+i,2+i*.35,'#fff8ff','transform="rotate(-20 '+(315-i*17+26*Math.sin(i))+' '+(215+i*17)+')"'));
 }else if(p>=7&&p<=9){
  const walking=p>7&&pick===1;
  a+=repeat(8,i=>puff((i*129)%460,259+i*23,1.5,'#c4e5ff30'))+
  glassHouse(walking?215:315,walking?338:221,walking?1.55:1.14,p===7?{...m,pick:null}:m,open);
  if(p>7&&!walking)a+=repeat(7,i=>group(273-33*i,240+i*21+12*Math.sin(i),.66+i*.05,circle(0,0,38,grad('halo'))+path('M-11 12V-7A11 11 0 0 1 11 -7V12Z',tone)+line('M0 -18V12M-11 -3H11','#834573',2)));
  a+=p===9?glassMoth(walking?216:316,walking?288:178,.63):glassMoth(walking?211:74,walking?89:335,.79);
 }else{
  a+=line('M14 376V200A216 180 0 0 1 446 200V376M230 20V369M20 153H440M117 350Q88 103 230 20Q372 103 343 350','#a3efff66',6)+
   path('M0 341H460V460H0Z','#193250')+oval(230,373,150,19,'#101d40')+
   line('M188 338L181 390M271 338L281 390','#bd6986',16)+oval(230,338,79,14,grad('roof'))+
   pipkin(230,open?172:181,open?1.32:1.24,dyes,open);
  if(p===2)a+=repeat(6,i=>group(65+65*i,405,.8,oval(0,11,27,9,'#0e2044')+path('M-17 11V-16H-9V-33H9V-16H17V11Z',inks[i][1],'stroke="#fff9" stroke-width="3"')+circle(-8,-6,4,'white')));
  if(p===3)a+=glassMoth(81,96,.7);
  if(p===10)a+=glassMoth(89,278,.64)+group(301,298,.46,dragon(3));
 }
 if(p<2||p===4){
  a+=group(118,399,1.2,path('M-49 0V-111Q0 -166 49 -111V0Z',grad('purple'),'stroke="#f8ca97" stroke-width="6"')+circle(28,-54,7,grad('gold'))+sparkle(27,-54,.64));
  if(p===0)a+=group(260,357,1,path('M-73 5Q-11 -85 89 -17Q27 59 -73 5','#fffdf8')+line('M-48 2Q-10 -13 22 -7M-25 9L52 0','#359974',4));
  if(p===1)a+=group(294,390,1.2,path('M-60 0V-102L0 -162L60 -102V0Z',grad('roof'))+circle(0,-83,35,grad('gold'))+line('M0 -108V-83L19 -95','#402960',5));
 }
 if(p===1||p===10)a+=group(p===1?295:91,p===1?170:100,.92,oval(0,0,33,25,grad('gold'))+circle(18,-16,20,grad('bun'))+circle(24,-20,4,'#142649')+path('M36 -20L55 -14L36 -8','#ff908b')+leaf(4,6,.85,-85,grad('roof')));
 a+=repeat(12,i=>leaf(i<6?i*13:460-(i-6)*13,453,1.2+r()*1.8,r()*92-46,i%2?'#0b273d':'#117276'));
 return svg(a,'0 0 460 460');
}
function glassStage(m,open){
 return '<div id="glassStage" class="scene">'+glassArt(m,open)+'</div>';
}
function glassSwitch(m,open){
 const next=open?'Knock again':'Say “Come in!”';
 return '<div class="doorPlay">'+btn('knock',next)+'<span role="status" id="petalState">'+(open?'Open':'Closed')+' · '+inks[m.dyes[+open]][0]+'</span></div>';
}
function wireGlass(m,open){
 $('knock').onclick=()=>{
  open=!open;
  $('glassStage').innerHTML=glassArt(m,open);
  $('knock').textContent=open?'Knock again':'Say “Come in!”';
  $('petalState').textContent=(open?'Open':'Closed')+' · '+inks[m.dyes[+open]][0];
 };
}
function openGlass(restart=false){
 const f=me(),done=f.places.glass;
 if(!restart&&glassValid(f.glassMark)){run={...f.glassMark};glassTurn();return}
 if(!restart&&glassValid(done)){
  show('<article class="spread glass">'+glassStage(done,true)+'<div class="words"><h2 id="modalTitle">Pipkin remembers</h2><p>'+esc(done.fact)+'</p>'+glassSwitch(done,true)+'<div class="actions">'+btn('glassAgain','Read again')+btn('glassExit','Garden','primary')+'</div></div></article>',true);
  wireGlass(done,true);
  $('glassAgain').onclick=()=>openGlass(true);
  $('glassExit').onclick=hide;
  return;
 }
 run={p:0,dyes:[],pick:null};glassTurn();
}
function glassTurn(){
 const {p,dyes,pick}=run,last=p===10,paint=p===5||p===6,choice=p===7;
 const open=p!==6&&p!==8;
 me().glassMark={...run,dyes:[...dyes]};save();
 const words=Array.isArray(glassPages[p])?glassPages[p][pick]:glassPages[p];
 const controls=paint?'<div class="inks">'+inks.map(([name,color],i)=>'<button id="ink'+i+'" '+(p===6&&dyes[0]===i?'disabled':'')+'><i style="background:'+color+'"></i>'+name+'</button>').join('')+'</div>':
  choice?'<div class="choices">'+btn('windows','Light a path through the fog')+btn('shoes','Walk the house to him')+'</div>':last?glassSwitch(run,true):'';
 show('<article class="spread glass">'+glassStage(run,open)+'<div class="words"><div class="eyebrow">Glasshouse Hill · '+(p+1)+' of 11</div><h2>'+glassTitle+'</h2><p id="modalTitle">'+esc(words)+'</p>'+controls+'<div class="actions">'+btn('glassBack',p?'Back':'Garden')+
 (paint||choice?'':btn('glassNext',last?'Keep my Glasshouse':p===8?'Come in!':'Next page','primary'))+'</div></div></article>',true);
 $('glassBack').onclick=()=>{if(!p)hide();else{run.p--;glassTurn()}};
 function forward(){run.p++;glassTurn()}
 if(paint)inks.forEach((_,k)=>$('ink'+k).onclick=()=>{run.dyes=[...dyes.slice(0,p-5),k];run.pick=null;forward()});
 else if(choice)['windows','shoes'].forEach((id,k)=>$(id).onclick=()=>{run.pick=k;forward()});
 else if(!last)$('glassNext').onclick=forward;
 else{
  wireGlass(run,true);
  $('glassNext').onclick=()=>{
   const f=me();
   f.places.glass={...run,fact:glassFact(run),stamp:Date.now()};
   delete f.glassMark;save();hide();render();pan(834,false);
   notify('Knock again at the Glasshouse or ask Fig what he remembers.');
  };
 }
}
