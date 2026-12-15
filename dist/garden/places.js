'use strict';
const raincloudStory={
 title:'The Library Inside the Raincloud',
 choices:['Let the endings rain into the garden','Send the library sailing between clouds'],
 facts:[
  'The cloud library still rains borrowed endings onto the garden. Fig found one on a lettuce leaf this morning.',
  'The cloud library still sails between storms. Fig waves whenever its silver sail crosses the moon.'
 ],
 pages:[
  'The raincloud arrived on a sunny Tuesday.\n\nIt hovered over the garden and stamped one small thunderclap.',
  'Sophia heard someone whisper, “Overdue.”\n\nCora found a staircase made of raindrops. It went up.',
  'Inside the cloud was a library. Every shelf curved with the wind. Every book had a tiny umbrella.',
  'Sophia opened a book called The End of the Beginning. Its last page was missing.\n\nCora checked another. Missing. And another. Missing!',
  '“The endings make the books heavy,” sighed Cirra, the cloud librarian. “But if I throw them away, the stories will never find their way home.”',
  null,
  [
   'Sophia read the first ending aloud. Cora opened the rain doors.\n\nWords tumbled through the floor in silver drops.',
   'Cora tied a silver bookmark into a sail. Sophia read the map hidden on its back.\n\nThe shelves tilted toward the wind.'
  ],
  [
   'Every leaf in the garden caught one line. A snail received the end of a sea voyage. A mushroom learned who had stolen the pie.',
   'The whole library lifted. It sailed from cloud to cloud, returning each ending to the sky where its story had begun.'
  ],
  [
   '“Some words will wash away,” Sophia said.\n\n“Then we’ll read them before they go,” said Cora. They began with the lettuce.',
   '“Some stories need to travel,” Cora said.\n\n“And some need a safe ride,” said Sophia. They rang the departure bell together.'
  ],
  [
   'After that, rain in the garden sometimes spelled a sentence before it soaked into the earth.\n\nSophia and Cora always looked down.',
   'After that, a cloud with a silver sail crossed the moon once a week.\n\nSophia and Cora always waved up.'
  ]
 ]
};
function cloudBook(x,y,s,col='#7b65c9',tilt=0){
 return group(x,y,s,`<g transform="rotate(${tilt})">`+path('M-22 -31H22V31H-22Z',col)+line('M-14 -26V26','#fff3c9',3)+line('M-6 -14H14M-6 -4H10','#ffffffaa',2)+'</g>');
}
function cloudSister(who,pose=0){
 const soph=who===0,hood=soph?'#7354c8':'#f07478',hair=soph?'#d6aa62':'#e7bd6d',skin='#f1c49e';
 const wave=pose%3===1,point=pose%3===2;
 let body=oval(0,-27,19,24,hood)+path('M-19 -19Q0 -35 19 -19L15 31H-15Z',hood)+path('M-11 30H-1L-4 64H-14ZM3 30H14L17 64H7Z','#5679a6');
 body+=line('M-12 -10L-31 '+(wave?-39:point?'-18':'17'),skin,7)+line('M12 -10L31 '+(wave?'-4':point?'-30':'17'),skin,7);
 body+=circle(-9,67,7,soph?'#7459c9':'#f08b86')+circle(12,67,7,soph?'#7459c9':'#f08b86');
 body+=circle(0,-58,25,skin)+path(soph?'M-24 -59Q-20 -91 5 -85Q30 -82 24 -48Q17 -68 7 -70Q-5 -56 -24 -59':'M-25 -60Q-18 -92 7 -87Q31 -82 25 -48L21 5Q13 -29 15 -57Q-4 -51 -25 -60',hair);
 body+=circle(-8,-58,2.4,'#443653')+circle(8,-58,2.4,'#443653')+path('M-5 -49Q0 -45 5 -49','none','stroke="#a65b6e" stroke-width="2.2" stroke-linecap="round"');
 return body;
}
function cloudLibrarian(x,y,s){
 return group(x,y,s,oval(0,20,38,43,'#ccefff')+puff(0,-18,.34,'#effbff')+circle(0,-21,24,'#b9e8f4')+circle(-8,-23,2.7,'#40547e')+circle(8,-23,2.7,'#40547e')+path('M-6 -13Q0 -9 6 -13','none','stroke="#6e6692" stroke-width="2.4"')+path('M-33 8Q-49 4 -51 -10M33 8Q49 4 51 -10','none','stroke="#b9e8f4" stroke-width="9" stroke-linecap="round"'));
}
function cloudLandmark(pick){
 let art=puff(166,82,1.18,'#f5fbffef')+puff(77,105,.78,'#d9edffed')+path('M55 109Q158 61 273 109V165H55Z','#a6d8ef')+
 repeat(7,i=>cloudBook(87+i*25,113+(i%2)*5,.45,['#7659c6','#e66f82','#40a39b'][i%3],i%2?4:-3));
 art+=path('M140 160Q155 131 171 160','#fff8cf')+circle(155,163,9,'#ffdd82');
 if(pick===0)art+=repeat(10,i=>line(`M${47+i*27} 157Q${43+i*27} 180 ${51+i*27} 205`,'#8ac9ed',3)+sparkle(48+i*27,192+i%3*4,.35,'#fff9bd'));
 if(pick===1)art+=path('M165 18L165 111L276 73Z','#fff8d5','stroke="#9c84d8" stroke-width="4"')+line('M165 18V112','#776c9c',5);
 return art;
}
function cloudLibraryArt(page,pick=null,cover=false){
 const w=420,h=420,r=dice(775+page*83+(pick??0)*19);
 let art=definitions()+path('M0 0H420V420H0Z','#183866')+circle(330,72,116,'#8f8ce655')+repeat(23,i=>sparkle(r()*410,r()*230,.25+r()*.45,'#d8ffff'));
 art+=puff(74,102,.92,'#dff6ffb8')+puff(337,124,.78,'#c8e8ffad');
 art+=path('M31 88Q210 20 390 90V355Q210 409 31 349Z','#9fd7e9e8','stroke="#eaffff" stroke-width="3"');
 art+=path('M48 103Q210 50 372 106V325Q210 371 48 323Z','#244f77');
 for(let j=0;j<3;j++){let y=126+j*68;art+=line(`M61 ${y}Q210 ${y-26} 359 ${y}`,'#f3dba6',9);for(let i=0;i<9;i++)art+=cloudBook(79+i*34,y-17-(i-4)*(i-4)*.3,.48,['#8068d1','#eb7187','#45a9a0','#edb857'][i%4],(i-4)*1.5)}
 art+=path('M194 318Q194 235 210 205Q226 235 226 318Z','#bdeef4')+repeat(9,i=>circle(202+(i%2)*16,302-i*12,4,'#fff9c7'));
 if(page===0)art+=repeat(9,i=>line(`M${50+i*42} 0L${58+i*42} 68`,'#81d4f0',3));
 if(page>=2)art+=cloudLibrarian(210,244,.72);
 let soph=[103,318],cora=[317,318];
 if(page%2){soph=[302,318];cora=[114,318]}
 art+=group(soph[0],soph[1],.73,cloudSister(0,page))+group(cora[0],cora[1],.73,cloudSister(1,page+1));
 if(page===1)art+=path('M178 392Q197 319 210 283Q223 319 242 392','none','stroke="#d9ffff" stroke-width="7" stroke-dasharray="6 8"');
 if(page===3||page===4)art+=repeat(8,i=>group(111+i*27,74+i%2*18,.5,cloudBook(0,0,1,'#fff5c9',i*9-30),'fly'));
 if(page===5){art+=path('M0 0H420V420H0Z','#1a2e5c55');art+=group(107,106,.78,cloudLandmark(0))+group(300,111,.78,cloudLandmark(1))}
 if(pick===0&&page>=6)art+=repeat(14,i=>line(`M${32+i*28} 205Q${21+i*28} 295 ${41+i*28} 420`,'#8de4f5',4)+sparkle(39+i*28,255+(i%4)*36,.42,'#fff4a8'));
 if(pick===1&&page>=6)art+=path('M211 26L211 178L386 103Z','#fff7ca','stroke="#a48bd9" stroke-width="5"')+line('M211 24V196','#8672a7',7)+repeat(7,i=>group(48+i*45,70+(i%2)*24,.46,cloudBook(0,0,1,'#fff1b4',i*11),'fly'));
 if(cover)art+=path('M0 338Q211 294 420 338V420H0Z','#79c7a9');
 return svg(art,'0 0 420 420');
}

const birthdayStory={
 title:'The Birthday of the Egg Who Wasn’t Ready',
 choices:['Celebrate the egg exactly as it is','Save one wish until the egg chooses'],
 facts:[
  'The unhatched guest still wears its paper crown. Fig says the party taught everyone that becoming is not a race.',
  'One gold lantern waits beside the egg. Fig lights it whenever someone in the garden needs more time.'
 ],
 pages:[
  'Fig had never thrown a birthday party for an egg.\n\nThis did not stop him from baking a cake with seven brave layers.',
  'Sophia painted invitations with room for a name later.\n\nCora made a crown with a soft elastic loop, just right for a shell.',
  'At moonrise, everyone gathered around the nest. Fig lit the candles.\n\nThey waited for a crack.',
  'Nothing cracked.\n\n“Did we get the birthday wrong?” Fig whispered. The egg answered: tap, tap … pause … tap.',
  'Sophia counted the beats. Cora drummed them back on a teacup.\n\nFrom inside the shell came the same rhythm, only louder.',
  null,
  [
   'Sophia placed the crown on the shell. Cora sang the birthday song toward the listening end.\n\nNobody asked the egg to be anything else.',
   'Cora folded the candlelight into a gold lantern. Sophia wrote OPEN WHENEVER YOU ARE READY on a tiny card.\n\nFig tucked one wish inside.'
  ],
  [
   'The egg tapped the whole song back. On the last beat, a hairline wobble crossed the icing—but not the shell.',
   'The lantern blinked with each answer from the shell. It did not count the minutes. It only kept them warm.'
  ],
  [
   '“A birthday can notice who you are today,” Sophia said.\n\n“And leave room for tomorrow,” Cora added. Fig served the cake.',
   '“Waiting is not the same as forgetting,” Cora said.\n\n“And ready is not a race,” Sophia added. Fig put away the clock.'
  ],
  [
   'After that, the party clearing kept one small paper crown beside the nest. Whenever the egg tapped, the garden tapped back.',
   'After that, a gold lantern glowed beside the nest. Whenever anyone needed more time, Fig lit it without asking why.'
  ]
 ]
};
function birthdayEgg(x,y,s,crown=false){
 let egg=oval(0,0,42,55,'#fff8de','stroke="#d7a7b5" stroke-width="4"')+
  circle(-17,-8,7,'#bce6e0')+circle(15,14,9,'#e7b8e9')+circle(9,-27,5,'#ffd878')+
  path('M-19 5Q0 17 19 5','none','stroke="#d6a3b4" stroke-width="3" stroke-dasharray="3 7"');
 if(crown)egg+=path('M-34 -49L-28 -74L-11 -55L0 -79L13 -55L30 -73L34 -47Z','#ffe07c','stroke="#dc9c46" stroke-width="3"')+circle(0,-63,4,'#fff8c6');
 return group(x,y,s,egg);
}
function birthdayLantern(x,y,s){
 return group(x,y,s,path('M-26 -37Q0 -52 26 -37V30Q0 46 -26 30Z','#ffca62','stroke="#8f5575" stroke-width="4"')+
 path('M-18 -27Q0 -39 18 -27V23Q0 34 -18 23Z','#fff4aa')+circle(0,2,30,'url(#gghalo)')+
 line('M-22 -43Q0 -69 22 -43','#8f5575',4)+line('M-31 34H31','#8f5575',5));
}
function birthdayLandmark(pick){
 let art=oval(150,151,116,24,'#235d5635')+path('M34 113Q150 68 266 113V147Q150 179 34 147Z','#78bd78')+
  path('M63 123Q150 93 237 123V152Q150 175 63 151Z','#e8c58f')+
  birthdayEgg(150,102,.73,pick===0);
 if(pick===0)art+=repeat(11,i=>sparkle(57+i*18,61+(i%3)*11,.3+(i%2)*.12,['#fff4a9','#a8f1eb','#f2b4de'][i%3]))+
  path('M69 118Q150 87 231 118','none','stroke="#ffdf79" stroke-width="5" stroke-dasharray="5 9"');
 if(pick===1)art+=birthdayLantern(230,95,.55)+repeat(5,i=>sparkle(217+i*10,43+i%2*13,.28,'#fff5a5'));
 if(pick===undefined)art+=path('M62 39Q150 71 238 39','none','stroke="#f7b8dc" stroke-width="5" stroke-dasharray="10 9"')+
  repeat(5,i=>circle(72+i*39,48+(i%2)*7,7,['#f2a2c8','#8ee1db','#ffd774'][i%3]));
 return art;
}
function birthdayArt(page,pick=null){
 const r=dice(1417+page*97+(pick??0)*23);
 let art=definitions()+path('M0 0H420V420H0Z','#14234d')+circle(332,72,54,'#fff5bd')+
  circle(332,72,82,'url(#gghalo)')+repeat(29,i=>sparkle(r()*420,r()*245,.18+r()*.34,i%4?'#d7f7ff':'#ffe7a2'));
 art+=path('M0 254Q106 205 210 242Q319 202 420 250V420H0Z','#367d68')+
  repeat(12,i=>leaf(18+i*38,393-r()*63,.45+r()*.35,-70+r()*140,['#56b87b','#89cf70','#2b8c72'][i%3]));
 art+=path('M38 82Q210 130 382 80','none','stroke="#e8a7d1" stroke-width="5" stroke-dasharray="12 10"')+
  repeat(8,i=>circle(61+i*43,94+Math.sin(i)*13,8,['#ffbe70','#82ddd5','#f1a9cf'][i%3]));
 art+=oval(210,346,145,22,'#173f4738')+path('M80 305Q210 268 340 305V342Q210 376 80 342Z','#b87569')+
  path('M91 299Q210 263 329 299V320Q210 348 91 320Z','#f0c892');
 if(page<3){
  art+=path('M250 277H314V298H250Z','#ffb0c9')+repeat(7,i=>path(`M${254+i*8} 278V${257-(i%2)*8}`,'none','stroke="#ffe779" stroke-width="3"'));
  art+=birthdayEgg(174,268,.65,false);
 }else art+=birthdayEgg(210,268,.76,pick===0&&page>=6);
 art+=group(page%2?95:323,278,.39,cloudSister(0,page))+group(page%2?325:96,278,.39,cloudSister(1,page+1));
 if(page!==5)art+=group(327,260,.28,dragon(1+page%3));
 if(page===4)art+=repeat(4,i=>path(`M${188+i*12} ${225-i%2*7}Q210 ${211-i*4} ${232-i*10} ${225-i%2*7}`,'none','stroke="#fff4b8" stroke-width="3" stroke-dasharray="2 7"'));
 if(page===5){
  art+=path('M210 99V360','none','stroke="#ffffff55" stroke-width="3"');
  art+=group(112,205,.55,birthdayLandmark(0))+group(308,205,.55,birthdayLandmark(1));
 }
 if(pick===0&&page>=6)art+=repeat(22,i=>circle(28+r()*365,87+r()*260,3+r()*5,['#ffe27d','#87e6dc','#f2a5ce'][i%3]));
 if(pick===1&&page>=6)art+=birthdayLantern(287,246,.72)+repeat(10,i=>sparkle(248+r()*91,182+r()*91,.2+r()*.38,'#fff3a2'));
 if(page===9)art+=path('M35 372Q210 326 385 372','none','stroke="#fff0a7" stroke-width="4" stroke-dasharray="4 9"');
 return svg(art,'0 0 420 420');
}
