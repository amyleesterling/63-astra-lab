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
