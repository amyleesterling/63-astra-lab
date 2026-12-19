'use strict';
const reunionTitle='The Table That Forgot Fig';
const supperGuests=['Cirra','Birthday egg','Ding','Pipkin','Port & Starboard'];

function reunionValid(m){
 return !!m && Number.isInteger(m.p) && m.p>=0 && m.p<=10 &&
  Array.isArray(m.order) && m.order.length===Math.min(m.p,5) &&
  new Set(m.order).size===m.order.length && m.order.every(i=>Number.isInteger(i)&&i>=0&&i<5) &&
  (m.p<8?m.pick===null:[0,1].includes(m.pick));
}
// Read only the little pieces of earlier stories that this supper can use.
function supperKeepsakes(places){
 const {raincloud,birthday,harbor,glass,socks}=places;
 const choice=m=>[0,1].includes(m?.pick)?m.pick:null;
 return {
  library:choice(raincloud),egg:choice(birthday),
  tune:validTune(harbor?.notes)&&harbor.notes.length===3?harbor.notes:null,
  petals:glassValid(glass)&&glass.dyes.length===2?glass.dyes:null,
  signal:sockValid(socks)&&socks.code.length===3?socks.code:null
 };
}
function supperArrival(i,k){
 return [
  (k.library===1?'Cirra sailed in under the silver sail you sent between storms.':k.library===0?'One of your rainy endings landed in the punch. Cirra fished it out.':'Cirra, the cloud librarian, drifted down with a book of endings.')+' “And they all lived happily ever after,” she read. “Oh dear. Too soon.”',
  (k.egg===1?'By the light of the wish you saved, the birthday egg rolled in.':k.egg===0?'The birthday egg rolled in wearing the paper crown from your party.':'The birthday egg rolled in on a bed of moss.')+' Sophia bent to listen. From inside came the unmistakable sound of somebody buttering toast.',
  (k.tune?'Ding tapped your tune on three teacups.':'Ding, the sound who ran away, tapped on a teacup.')+' Cora tapped back with her spoon. Ding tried a pear. It went DONK. Ding tried it again, for professional reasons.',
  (k.petals?'Pipkin knocked in '+inks[k.petals[0]][0]+' and opened in '+inks[k.petals[1]][0]+', just as you taught her.':'Pipkin knocked with a curled petal and opened wide.')+' Under each petal sat a moth in a clean white bib.',
  (k.signal?'Your three flashes came up through the leaves. '+sockCode({code:k.signal})+'!':'Two little lights blinked through the leaves.')+' Port and Starboard swung aboard. “We brought the rolls!” Each sock took out a roll. Each roll took out a smaller roll.'
 ][i];
}
function guestName(i){
 return i===1?'The birthday egg':i===4?'Port and Starboard':supperGuests[i];
}
function firstGift(i){
 return ['a page with room for one more ending','a very small piece of buttered toast','a tiny ding wrapped in a napkin','a petal full of sleeping moths','the smallest roll in the world'][i];
}
function reunionWords(m,k){
 const {p,pick,order}=m;
 if(p>=1&&p<=5)return supperArrival(order[p-1],k);
 return ({
  0:'High in the Midnight Pear Tree, Fig laid a table for everyone he missed. Sophia tied invitations to five pears. Cora gave the branch a shake.\n\nWhich pear should fall first?',
  6:'Sophia went round the table counting plates. Cora went round counting noses. They met under the teapot.\n\n“Fig,” said Sophia. “Where are you going to sit?”',
  7:'“Oh, I’ll just keep pouring,” said Fig.\n\nCora took the pot. “Would you like us to ask you?”\n\nFig set down the sugar very carefully. “Yes, please.”',
  8:pick?'Cora found a pear as big as a bathtub. Sophia scooped out the middle. They left a little curl of peel for a tail to rest on.':'Sophia tossed two ribbons over the branch. Cora tied them to the breadboard. They gave the knots a tug. The whole tree nodded.',
  9:'“Fig,” said Sophia and Cora together, “will you come to supper?”\n\n'+(pick?'Fig sank into the pear. It fit all the way to the tip of his tail. “I’m sitting in dessert,” he whispered.':'Fig swung in over the jam. “Yes!” he said. He swung out. “Yes!” he said again on the way back.'),
  10:guestName(order[0])+' arrived first and saved him '+firstGift(order[0])+'.\n\nLong after the moon went down, there was still tea in the pot. For once, Fig let somebody else pour.'
 })[p];
}
function reunionFact(m){
 return (m.pick?'A pip fell out of my pear chair. I planted it for next year’s guests.':'I still swing over the jam. Yesterday I dipped my toast without using my paws.')+' I remember who came first! '+guestName(m.order[0])+' saved me '+firstGift(m.order[0])+'.';
}

function midnightPear(x,y,s){
 return group(x,y,s,line('M0 -24Q-8 -43 1 -50','#a67058',5)+leaf(-3,-34,.55,75)+
  path('M0 -33C21 -33 10 -15 26 3C52 42 -54 45 -25 3C-13 -12 -21 -33 0 -33',grad('gold'),'stroke="#ffe99c" stroke-width="2"')+
  oval(-15,8,5,9,'#fff8b9')+sparkle(11,15,.38));
}
function supperSeat(pick,occupied,top=-242){
 const ropes='M-80 '+top+'L-69 43M80 '+top+'L69 43';
 const swing=line(ropes,'#ffa6bc',6)+line(ropes,'#fff5ae',2)+
  line('M-84 50Q0 57 84 50','#a0526a',17)+line('M-84 46Q0 53 84 46','#ffcf89',12);
 const chair=midnightPear(0,-24,2.7)+oval(0,1,69,53,'#fff9c4')+oval(0,4,57,44,'#f8be6b');
 return (pick?chair:swing)+(occupied?group(-62,-65,.41,dragon(1)):'')+
  (pick?path('M-78 14Q-10 65 79 12Q69 77 0 71Q-67 76 -78 14',grad('gold'))+line('M-76 14Q0 68 77 15Q105 4 96 24','#ffffbd',6):'');
}
function supperLandmark(m){
 const done=reunionValid(m)&&m.p===10;
 return svg(line('M6 35Q86 -6 214 27',grad('twig'),12)+
  (done?group(109,95,.62,supperSeat(m.pick,true,-120)):midnightPear(109,86,1.4)+cloudBook(113,89,.56,'#9763ec',12))+
  repeat(7,i=>leaf(16+i*32,28-12*Math.sin(i*.55),.84,i%2?55:-75))+
  blossom(31,23,13,0)+blossom(183,20,11,4)+birthdayLantern(37,72,.53)+birthdayLantern(180,67,.53),'0 -8 220 158');
}
function supperGuest(i,k){
 switch(i){
  case 0:return cloudLibrarian(0,-3,.87)+cloudBook(19,19,.61,'#9462dd',14);
  case 1:return birthdayEgg(0,5,.69,k.egg===0)+(k.egg===1?birthdayLantern(31,9,.49):'');
  case 2:return ding(0,-12,1.05,true)+china(-2,31,.46,1);
  case 3:return pipkin(0,-8,.47,k.petals||[4,1],true)+glassMoth(26,21,.27);
  case 4:return woolSock(-34,13,.33,false,true)+woolSock(34,13,.33,true,true);
 }
}
function reunionArt(m,k){
 const {p,order,pick}=m,r=dice(696),visiting=p>=1&&p<=5,focus=visiting?order[p-1]:-1;
 let a='<defs><linearGradient id="pearDusk" x2="0" y2="1"><stop stop-color="#090e34"/><stop offset=".37" stop-color="#413b91"/><stop offset=".68" stop-color="#df96bf"/><stop offset="1" stop-color="#1f4272"/></linearGradient></defs>'+
  path('M0 0H480V460H0Z','url(#pearDusk)')+(p===10?circle(336,319,170,grad('halo')):circle(336,130,125,grad('halo'))+circle(336,130,48,'#fffad5'))+
  repeat(92,()=>sparkle(480*r(),266*r(),.07+r()*.39))+
  repeat(13,i=>puff(i*46-40,245+r()*62,r()*.7+.28,'#ffeaff36'))+
  repeat(40,i=>oval(i*13,341+r()*47,23+r()*39,67+r()*53,i%2?'#173967':'#285082'));
 // A canopy of pears. Each fallen fruit leaves a star behind.
 a+=path('M-5 379Q36 149 0 34Q167 46 265 0H148Q73 18 0 0H-5M485 391Q407 129 475 0H486','#17183b')+
  line('M-10 55Q197 -12 491 33','#302048',28)+line('M-10 51Q197 -17 491 29','#643758',6)+
  repeat(58,i=>leaf(r()*488,r()*40,.62+r()*.77,r()*290,['#0b2242','#164864','#27657b'][i%3]))+
  line('M-5 50Q240 144 485 50','#ffd9ad',1.5)+
  repeat(25,i=>{const x=i*20,y=52+46*Math.sin(i*Math.PI/24);return circle(x,y,16,grad('halo'))+circle(x,y,2.5,'#fffbc3')});
 a+=repeat(5,i=>{
  const x=52+i*94,y=[102,72,64,69,109][i];
  return order.includes(i)?sparkle(x,y,.84):line('M'+x+' 20V'+y,'#9bb789',2)+circle(x,y,45,grad('halo'))+midnightPear(x,y,.59);
 });
 a+=path('M-4 354Q236 410 484 340V450Q147 403 -4 436Z',grad('twig'))+
  line('M0 366Q193 408 480 351','#efb494',5);
 const sitting=p>=9;
 if(p>=8)a+=group(pick?240:232,213,1,supperSeat(pick,sitting),!pick&&sitting?'supperSwing':'');
 else if(visiting){
  a+=circle(240,190,113,grad('halo'))+group(240,188,1.77,supperGuest(focus,k),'pearArrival');
  if(focus===4&&k.signal)a+=k.signal.map((n,i)=>sockLight(n,188+i*52,116,.64)).join('');
 }else a+=group(131,97,.74,dragon(p===7?3:1));
 a+=group(91,272,1.13,cloudSister(0,p%3))+group(390,272,1.13,cloudSister(1,(p+1)%3));
 a+=oval(240,373,176,22,'#3a154958')+path('M55 309H425L440 363Q245 417 40 363Z',grad('purple'))+
  repeat(16,i=>sparkle(55+i*24,352+28*Math.sin(i*Math.PI/15),.47,'#ffe7ab'))+
  oval(240,309,185,37,'#ffc3aa')+oval(240,306,183,35,'#fff2d8');
 for(let i=0;i<5;i++){
  const x=111+64*i,y=304+Math.sin(i*.785)*15;
  a+=oval(x,y,28,9,'#ce85a6')+oval(x,y-2,27,8,'#fffdf4');
  if(order.includes(i)&&i!==focus)a+=group(x,y-22,.61,supperGuest(i,k));
  else a+=china(x,y-9,.33,i%3);
 }
 a+=repeat(32,i=>leaf(i*16,464,.52+.96*r(),r()*95-50,i%2?'#106073':'#0c3556'))+
  repeat(11,i=>blossom(i*50-10,431+15*Math.sin(i*57),9+9*r(),i%5))+
  repeat(28,()=>circle(r()*480,360+r()*96,r()*1.9,'#ffffbf'));
 return svg(a,'0 0 480 460');
}

function openReunion(restart=false){
 const {places,reunionMark}=me(),done=places.reunion;
 if(!restart&&!reunionValid(reunionMark)&&reunionValid(done)&&done.p===10){
  show('<article class="spread reunion"><div class="scene">'+reunionArt(done,supperKeepsakes(places))+'</div><div class="words"><h2 id="modalTitle">'+(done.pick?'The pear chair':'The breadboard swing')+'</h2><p>'+esc(reunionFact(done))+'</p><div class="actions">'+btn('againPear','Read again')+btn('exitPear','Garden','primary')+'</div></div></article>',true);
  $('againPear').onclick=()=>openReunion(true);
  $('exitPear').onclick=hide;
  return;
 }
 run=!restart&&reunionValid(reunionMark)?{...reunionMark,order:[...reunionMark.order]}:{p:0,order:[],pick:null};
 supperTurn();
}
function supperTurn(){
 const {p,order}=run,invite=p<5,fork=p===7,last=p===10,k=supperKeepsakes(me().places);
 const play=invite?supperGuests.map((name,i)=>order.includes(i)?'':btn('pear'+i,name)).join(''):'';
 const music=order[p-1]===2&&k.tune;
 me().reunionMark={...run,order:[...order]};save();
 const controls=invite?'<div class="invitations" role="group" aria-label="Invite a guest">'+(p?'<small>Who comes next?</small>':'')+play+'</div>':
  fork?'<div class="choices">'+btn('swingFig','Tie a breadboard swing')+btn('chairFig','Carve a pear chair')+'</div>':'';
 show('<article class="spread reunion"><div class="scene">'+reunionArt(run,k)+'</div><div class="words"><div class="eyebrow">Midnight Pear Tree · '+(p+1)+' of 11</div><h2>'+reunionTitle+'</h2><p id="modalTitle">'+esc(reunionWords(run,k))+'</p>'+(music?tuneStrip(k.tune):'')+controls+
  '<div class="actions">'+btn('pearBack',p?'Back':'Garden')+(invite||fork?'':btn('pearNext',last?'Keep my seat':'Next page','primary'))+'</div></div></article>',true);
 if(music)wireCups(k.tune);
 $('pearBack').onclick=()=>{
  if(!p)return hide();
  if(p<=5)order.pop();
  if(p===8)run.pick=null;
  run.p--;supperTurn();
 };
 function next(){run.p++;supperTurn()}
 if(invite)supperGuests.forEach((_,i)=>{
  if(!order.includes(i))$('pear'+i).onclick=()=>{order.push(i);next()};
 });
 else if(fork)['swingFig','chairFig'].forEach((id,i)=>$(id).onclick=()=>{run.pick=i;next()});
 else if(!last)$('pearNext').onclick=next;
 else $('pearNext').onclick=()=>{
  const f=me();
  f.places.reunion={...run,fact:reunionFact(run),stamp:Date.now()};
  delete f.reunionMark;save();hide();render();pan(997,false);
  notify('Your seat is in the tree. Visit Fig to hear what happened next.');
 };
}
