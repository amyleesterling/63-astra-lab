'use strict';
const sockTitle='The Sea of Misplaced Socks';
const sockSigns=['moon','heart','star'];
function sockValid(m){
 return !!m&&Number.isInteger(m.p)&&m.p>=0&&m.p<=11&&
 Array.isArray(m.code)&&m.code.length<=3&&m.code.every(n=>[0,1,2].includes(n))&&
 (m.p<5?m.code.length===0:m.p===5||m.code.length===3)&&
 (m.p<7?m.pick===null:[0,1].includes(m.pick));
}
function sockCode(m){return m.code.map(i=>sockSigns[i]).join(', ').replace(/^./,c=>c.toUpperCase())}
function sockFact(m){
 return 'I remember your signal. '+sockCode(m)+'! '+(m.pick?
 'I took the button ferry to see Port. He made me pay one crumb each way. I ate my return ticket.':
 'I stood between the two sock beacons. For a second I had two shadows. They shook hands.');
}
function sockWords(m){
 const pages=[
 'Cora was pulling on her right sock when a very small voice said, “Mind the telescope.”',
 'Sophia looked down through the cuff. A hundred miles below her nose, a ship the size of a button was coming into port.',
 'They climbed down the knitting. Fig came too. He got as far as the ankle before he remembered he could fly.',
 'On the Sea of Misplaced Socks they found the left sock, fishing for stars. “We’ve come to take you home!” said Cora.\n\n“Goodness,” said the sock. “Am I lost again?”',
 '“I live here. My name’s Port. I do miss my sister, though.” Sophia offered to sew up a hole in his heel.\n\n“Please don’t. That’s how I see her.”',
 'Cora held a lantern to the hole. Sophia slid little shapes across it. What three flashes should mean “I’m here”?',
 'Across the water, a hole in the right heel lit up. '+sockCode(m)+'!\n\n“Starboard!” cried Port. “She remembers!”',
 'Starboard loved the warm drawer. Port loved the cold sea. They wanted to say good night every night. The girls had one ball of yarn. What could they make?',
 ['Sophia wound half the yarn into a tower. Cora wound the other half into its twin. They put a sock on top of each one, heel out.','Cora tied one end to the drawer. Sophia swam the other end to Port. They threaded the yarn through two holes in the button boat.'],
 ['Port flashed good night. Starboard flashed it back. Between them a sleepy ship turned round and sailed home.','“Pull!” said Port. The button slid along the yarn. Halfway across, he met Starboard coming hand over hand from the other end.'],
 ['By morning, every ship had found its way home. Even a little paper boat that had been looking for its bathtub since Tuesday.','They sat in the button and shared a biscuit. “Your place tomorrow?” said Port. “Halfway again,” said Starboard. “I like the view.”'],
 'At bedtime Sophia tucked Starboard into the drawer. Cora left it open one inch.\n\nOut of the dark came three little flashes. Then a fourth.\n\nFig had sneezed.'
 ];
 return Array.isArray(pages[m.p])?pages[m.p][m.pick]:pages[m.p];
}
function sockLight(i,x,y,s){
 const shape=[circle(0,0,18,'#fff598')+circle(7,-5,15,'#434197'),
 path('M0 18C-42 -9 -13 -28 0 -12C13 -28 42 -9 0 18','#ff93bb'),
 path('M0 -21L6 -7L21 -6L10 4L13 20L0 12L-13 20L-10 4L-21 -6L-6 -7Z','#ffeb83')][i];
 return group(x,y,s,circle(0,0,32,grad('halo'))+circle(0,0,23,'#434197','stroke="#fffbd5" stroke-width="2"')+shape);
}
function woolSock(x,y,scale,left=false,lit=false){
 const base=grad(left?'purple':'roof'),edge='#fff3ce';
 const knitting=repeat(5,i=>repeat(5,j=>line('M'+(-24+j*10)+' '+(-79+i*13)+'l4 5 4 -5','#fff5',2)));
 const heel=circle(-10,12,18,'#152043','stroke="#ffde96" stroke-width="4" stroke-dasharray="5 3"')+
 (lit?circle(-10,12,42,grad('halo'))+sparkle(-10,12,1.2):circle(-14,7,3,'#b0eeff'));
 return group(x,y,scale,'<g transform="scale('+(left?-1:1)+' 1)">'+
 path('M-31 -112H31V-8L76 -4C118 0 113 53 76 56H8Q-31 56 -31 20Z',base,'stroke="#ffdcb8" stroke-width="3"')+knitting+
 path('M74 -3C117 0 113 53 76 55Q53 24 74 -3',edge)+line('M-26 -91H26M-26 -102H26',edge,5)+
 line('M-29 -114H29',edge,17)+repeat(8,i=>line('M'+(-28+i*8)+' -120v12','#de977f',2))+
 heel+circle(30,17,4,'#1d1c48')+circle(54,17,4,'#1d1c48')+line('M36 27q6 8 12 0','#462046',3)+oval(59,25,5,3,'#ffb8be')+'</g>');
}
function buttonBoat(x,y,s){
 return group(x,y,s,oval(0,10,72,24,'#712b56')+oval(0,1,72,24,grad('gold'),'stroke="#ffe9ac" stroke-width="5"')+oval(0,0,55,15,'#e98a58')+repeat(4,i=>oval(i%2?16:-16,i<2?-6:6,8,4,'#633157')));
}
function sockPort(m){
 const ferry=m.pick===1,alone=m.pick===null;
 let art=oval(210,185,209,36,grad('water'));
 if(!alone&&!ferry)art+=repeat(2,j=>group(j?358:62,184,1,path('M-36 0L-18 -87H18L36 0Z',grad('cloud'))+line('M-19 -55l40 14M-23 -31l49 15','#ea6585',10)+oval(0,-86,35,9,grad('gold'))));
 if(ferry)art+=line('M19 114Q210 172 401 114','#ffcc82',5)+buttonBoat(210,150,1.35);
 if(alone)art+=buttonBoat(210,159,1.42);
 const y=alone?125:ferry?116:68;
 art+=woolSock(alone?182:ferry?156:62,y,alone ? .98:.63,false,!alone);
 if(!alone)art+=woolSock(ferry?264:358,y,.63,true,true);
 return art+repeat(m.code.length,i=>sockLight(m.code[i],151+i*59,ferry?34:54,.86));
}
function sockArt(m){
 const {p,pick,code}=m,r=dice(857);
 let a=path('M0 0H460V460H0Z','#161842')+circle(335,143,210,grad('halo'),'opacity=".36"')+
 repeat(75,()=>circle(r()*460,r()*258,1+r()*1.4,'#fffde4'))+circle(350,113,46,'#fff3bd')+circle(369,98,43,'#514775');
 for(let i=0;i<5;i++){
  const y=226+i*49;
  a+=path('M-40 '+y+repeat(6,j=>'q22 '+((j+i+p)%2?36:-36)+' 46 0t46 0')+'V480H-40Z',['#7561b2','#447fb4','#2ea2b2','#136795','#133862'][i])+
   repeat(12,()=>line('M'+Math.round(r()*440)+' '+(y+20+r()*21)+'h'+(4+r()*30),'#a2fff97a',2));
 }
 if(p===0||p===11){
  a+=path('M0 278H460V460H0Z',grad('twig'))+path('M31 296H429L401 399H60Z','#371f49')+
    repeat(6,i=>oval(85+i*56,348,46,26,grad(['cloud','gold','wings'][i%3])))+
    woolSock(286,244,1.55,true,p===11)+path('M28 365H432V446H28Z',grad('bun'))+oval(230,402,30,15,grad('gold'));
  if(p===11)a+=group(16,10,.49,dragon(3))+sparkle(165,94,1.55);
  else a+=line('M289 262l-48 -47','#ffcc81',19)+oval(238,213,11,14,'#9ee7fb');
 }else if(p<3){
  a+=buttonBoat(220,305,p===1 ? .72:1.35)+circle(230,230,240,'none','stroke="#ce94fb" stroke-width="95" stroke-dasharray="11 3"')+
    circle(230,230,194,'none','stroke="#fbd4ff" stroke-width="9"');
  if(p===2)a+=line('M111 59Q160 161 130 275','#ffe8bb',7)+group(90,74,.64,dragon(2));
 }else if(p===3){
  a+=buttonBoat(178,308,1.6)+woolSock(137,255,1.24)+line('M197 236L337 99Q397 156 370 284','#ffd598',4)+sparkle(370,284,1.7);
 }else if(p===4||p===5){
  a+=woolSock(158,305,2.31,false,p===5);
  if(p===4)a+=line('M30 398L112 349','#f9fafb',6)+line('M30 398Q41 465 148 428','#febdc6',4);
 }else if(p<8){
  a+=woolSock(85,303,1.24,false,true)+woolSock(375,303,1.24,true,true);
  if(p===7)a+=circle(231,355,53,grad('gold'))+repeat(6,i=>oval(231,355,51,10,'none','transform="rotate('+i*26+' 231 355)" stroke="#fff1ae" stroke-width="3"'));
 }else{
  a+=group(20,p===8?115:159,1,sockPort({...m,code:[]}));
  if(p===9)a+=pick?circle(230,308,15,grad('bun')):path('M49 236L389 206V258Z','#ffefac88')+buttonBoat(230,351,.66);
  if(p===10)a+=pick?circle(230,285,23,grad('bun'))+repeat(5,i=>circle(216+i*7,283+Math.sin(i*3)*13,3,'#954960')):path('M158 366H304L270 404H190Z M231 365V304L278 364Z','#fff6dc');
 }
 if(p>=5)a+=repeat(3,i=>i<code.length?sockLight(code[i],141+i*89,61,1.32):circle(141+i*89,61,28,'#171939','stroke="#fff8" stroke-width="3" stroke-dasharray="5 5"'));
 return svg(a,'0 0 460 460');
}
function openSocks(start=false){
 const f=me(),done=f.places.socks;
 if(!start&&!sockValid(f.sockMark)&&sockValid(done)){
  show('<article class="spread socks"><div class="scene">'+sockArt({...done,p:10})+'</div><div class="words"><h2 id="modalTitle">'+(done.pick?'The button ferry':'The twin beacons')+'</h2><p>'+esc(sockFact(done))+'</p><div class="actions">'+btn('rereadSea','Read again')+btn('exitSea','Garden','primary')+'</div></div></article>',true);
  $('rereadSea').onclick=()=>openSocks(true);$('exitSea').onclick=hide;return;
 }
 run=!start&&sockValid(f.sockMark)?{...f.sockMark,code:[...f.sockMark.code]}:{p:0,code:[],pick:null};
 sockTurn();
}
function sockTurn(focus=''){
 const {p,code}=run,signal=p===5,choice=p===7,last=p===11;
 me().sockMark={...run,code:[...code]};save();
 const play=signal?'<div class="sockKeys">'+sockSigns.map((n,i)=>btn('flash'+i,svg(sockLight(i,0,0,1),'-28 -28 56 56')+n)).join('')+'</div><div class="sockReply" role="status">'+(code.length?sockCode(run):'Choose three shapes')+(code.length?btn('undoSea','Undo'):'')+'</div>':
 choice?'<div class="choices">'+btn('beacons','Build two beacons')+btn('ferry','Rig a button ferry')+'</div>':'';
 show('<article class="spread socks"><div class="scene">'+sockArt(run)+'</div><div class="words"><div class="eyebrow">The Sock Sea · '+(p+1)+' of 12</div><h2>'+sockTitle+'</h2><p id="modalTitle">'+esc(sockWords(run))+'</p>'+play+'<div class="actions">'+btn('seaBack',p?'Back':'Garden')+(choice?'':btn('seaNext',signal?'Send flashes':last?'Keep my harbor':'Next page','primary'))+'</div></div></article>',true,focus);
 $('seaBack').onclick=()=>{
  if(!p)return hide();
  run.p--;if(run.p<7)run.pick=null;if(run.p<5)run.code=[];sockTurn();
 };
 function advance(){run.p++;sockTurn()}
 if(signal){
  sockSigns.forEach((n,i)=>{
   const b=$('flash'+i);b.disabled=code.length===3;
   b.onclick=()=>{code.push(i);sockTurn(code.length===3?'seaNext':'flash'+i)};
  });
  if(code.length)$('undoSea').onclick=()=>{code.pop();sockTurn('flash0')};
  $('seaNext').disabled=code.length!==3;
 }
 if(choice)['beacons','ferry'].forEach((id,k)=>$(id).onclick=()=>{run.pick=k;advance()});
 else if(!last)$('seaNext').onclick=advance;
 else $('seaNext').onclick=()=>{
  const f=me();f.places.socks={...run,fact:sockFact(run),stamp:Date.now()};
  delete f.sockMark;save();hide();render();pan(131,false);
  notify('Your harbor is here. Visit Fig to hear what happened next.');
 };
}
