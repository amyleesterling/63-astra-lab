/* A story has one choice. Its souvenir becomes a prop in future adventures. */
const tales=[
{title:'Fig Sneezed a Tuesday',friend:'Fig',ink:'#c7eeff',gifts:['a tiny umbrella','a teacup'],ask:'How will you catch Tuesday?',facts:['You caught Tuesday in a tiny umbrella.','You served Tuesday in a teacup.'],
 pages:[
 'On Monday, Fig felt a tickle.\n\n“Ashooo!”\n\nOut popped Tuesday. It landed butter-side down.',
 '“We already have a Tuesday,” said {name}. “It comes after Monday.”\n\n“I know,” said Fig. “This one is a spare.”',
 'A whole extra day! They could build a fort. Dig a pond. Teach a frog to whistle.\n\nBut Tuesday had other plans.',
 'It bounced off a boot, slid down a leaf, and sailed right over the fence.',
 null,
 ['{name} held the umbrella upside down.\n\nPlop! Tuesday landed inside and took a small, round nap.','{name} set the cup on a saucer. Tuesday dived in.\n\nIt stuck one toe out. “A little more milk, please.”'],
 '“What shall we do with our spare day?” asked Fig.\n\n“Save it,” said {name}. “For when we really need one.”',
 'On Sunday night, someone called, “Five more minutes until bed!”\n\nFig and {name} looked at each other.',
 'They used the whole Tuesday.\n\nAnd then they asked for five more minutes.'
 ]},
{title:'The Fastest Snail in the Mail',friend:'Dot',ink:'#ffe4cc',gifts:['a skate','a giant stamp'],ask:'What should Dot borrow?',facts:['You lent Dot a skate. Only one, of course.','You mailed the mail carrier herself.'],
 pages:[
 'Dot was a mail snail. She took her job very seriously.\n\n“Rain or shine,” she said. “Eventually.”',
 'One spring morning, she found a letter with a big red stamp.\n\nPLEASE DELIVER BEFORE LUNCH.',
 '“Oh dear,” said Dot. “I’m still finishing breakfast.”\n\nShe packed the other half of her lettuce leaf.',
 'By noon, Dot had crossed the doormat.\n\nIt was her own doormat.',
 null,
 ['With one push from {name}, Dot rolled down the hill.\n\n“Special delivery!” she cried. “Somebody catch the post office!”','{name} stuck the stamp on Dot’s shell. A pigeon picked her up.\n\n“Is this first class?” Dot asked.\n\n“Window seat,” said the pigeon.'],
 'They reached the address. It looked familiar.\n\nDot looked at the letter. It said, “To Dot. From Dot.”',
 '“Oh! I wrote this last spring!”\n\nInside, in very neat writing, were the words “Don’t forget your lunch.”',
 'Dot ate her half leaf on the doormat.\n\n“Perfect,” she said. “Right on time.”'
 ]},
{title:'There Is a Cloud in My Sock',friend:'Nimbus',ink:'#cdebf8',gifts:['a warm mitten','a picnic basket'],ask:'Where should Nimbus move next?',facts:['You made Nimbus a winter home in a mitten.','You gave Nimbus a picnic basket with a view.'],
 pages:[
 '“My left foot is sunny,” said {name}. “My right foot has a chance of rain.”',
 'A small cloud peeked out of the sock.\n\n“Hello. I’m Nimbus. Your toe is in my kitchen.”',
 '{name} wiggled a toe.\n\n“Now it’s in my living room.”',
 'Nimbus needed a bigger house. The sock needed a wash.\n\nTogether they went house hunting.',
 null,
 ['“Five rooms!” cried Nimbus.\n\n“Two,” said {name}. “It’s a mitten.”\n\n“Right. The thumb can be a very tall library.”','Nimbus loved the handle. “A balcony!”\n\nA crumb rolled past. “And a snack service!”'],
 'That night, a note slipped under the door.\n\nHOUSEWARMING PARTY. BRING ALL TEN TOES.',
 'The party was lovely until the music began. Each time Nimbus danced, it snowed.',
 'In the morning, {name} opened the sock drawer.\n\nThe left sock was out skiing.'
 ]},
{title:'A Loaf with Whiskers',friend:'Biscuit',ink:'#fff0be',gifts:['a little bow','a paper crown'],ask:'What should the new baker wear?',facts:['You tied a bow on the whiskered baker.','You crowned Biscuit the king of crumbs.'],
 pages:[
 'At half past six, the baker put twelve loaves on the shelf.\n\nAt half past seven, there were thirteen.',
 'The extra loaf had whiskers.\n\n“Does that one have raisins?” asked {name}.\n\n“No,” said the baker. “It has opinions.”',
 '“Mrrp,” said the loaf. It sat in the flour and kneaded the dough with both front paws.',
 '“You’re hired,” said the baker. “You start now.”\n\nThey named him Biscuit.',
 null,
 ['Biscuit wore his bow under his chin. He bowed to the customers.\n\nHe bowed to the jam. He bowed to a fly.','Biscuit put on the crown and declared a new law.\n\n“All toast must land butter-side up.”'],
 'Biscuit made two buns, a fine long loaf and one very, very flat pancake.\n\nHe had slept on it.',
 'At closing time, {name} counted the loaves.\n\n“Twelve,” said {name}. “Just right.”',
 'Then a cinnamon roll opened one eye.\n\n“Are you hiring?”'
 ]},
{title:'The Star Who Wanted the Dark',friend:'June',ink:'#b8b4ed',gifts:['a little tent','a tall hat'],ask:'What would make a good dark place?',facts:['You built a dark tent for June.','You hid a star in a tall hat.'],
 pages:[
 'June had seen every sunrise since she was born.\n\nBut she had never seen the dark.',
 '“It’s easy,” said {name}. “Come to my room tonight.”\n\nThey shut the door and turned off the lamp.',
 'The room was still bright.\n\n“Oh,” said June. “It’s me.”',
 'They looked under the covers. They peeked behind the curtains.\n\nEverywhere June went, the dark went somewhere else.',
 null,
 ['{name} put up a little tent. June crept in.\n\nThe tent became a lantern.','June slipped under a tall hat.\n\nIt lit up like a birthday candle. “Surprise,” she sighed.'],
 '“Wait,” said {name}. “Stand still.”\n\nThey held the light in one place. Behind a book, a long shadow stretched across the wall.',
 'June stared. She lifted one little point. A tip of the shadow moved.\n\nThey made a rabbit. A swan. A duck with a very bad haircut.',
 '“I like the dark,” said June.\n\nThe duck nodded.'
 ]}
];
function remix(profile){
 let filled=profile.seeds.filter(s=>s.book>=0&&s.book<5);
 if(filled.length<2)return null;
 let a=filled.at(-1),b=filled.slice(0,-1).reverse().find(s=>s.book!==a.book);
 if(!b)return null;
 const i=a.book,j=b.book,A=tales[i].friend,B=tales[j].friend,one=tales[i].gifts[a.pick],two=tales[j].gifts[b.pick];
 return {title:A+' & '+B+' on the Loose',friend:A,guest:j,main:i,ink:tales[j].ink,gifts:['a spyglass','a lunch bell'],ask:'How should they find home?',facts:['You spotted home through a spyglass.','You rang the lunch bell and home came running.'],
 pages:[
 A+' packed '+one+'. '+B+' brought '+two+'.\n\n“Have we forgotten anything?” asked {name}.',
 '“The house,” said '+B+'.\n\nThey turned around. Their house was trotting down the hill on four small feet.',
 '“Come back!” shouted '+A+'.\n\nThe house shook its shutters. “You go on adventures every day. I have to stay home and BE home.”',
 'That seemed fair. They let it go.\n\nBy supper, the house was nowhere in sight.',
 null,
 ['{name} peered through the glass. Two chimneys poked up behind the hedge.\n\n“Found you!”\n\n“Again!” said the house.','Ding! The house galloped up the hill. Its rugs were muddy. Its mailbox was full of flowers.\n\n“Is there soup?”'],
 '“Did you have a nice time?” asked '+B+'.\n\n“Wonderful,” said the house. “I brought you a souvenir.”',
 'It opened its front door.\n\nThere, in the kitchen, stood a very small mountain.',
 '“Can we keep it?” asked '+A+'.\n\nThe mountain wagged its peak.'
 ]};
}
function prop(type){
 const a=grad('roof'),b=grad('gold'),ink='#65507a';
 switch(type){
 case 'a tiny umbrella':return line('M0 -41V36Q-5 55 -18 36',ink,5)+path('M-52 -8Q-44 -46 0 -46Q42 -46 52 -8Q38 -21 23 -9Q0 -21 -23 -9Q-36 -19 -52 -8',a)+line('M0 -46Q-22 -34 -22 -10M0 -46Q22 -34 22 -10','#ffd292',3);
 case 'a teacup':return line('M31 -16Q65 -22 45 9L26 16',ink,6)+path('M-40 -22H40Q32 39 0 30Q-35 30 -40 -22',a)+oval(0,-22,40,7,'#ffeccc')+oval(0,-22,29,5,'#b16b54')+oval(0,30,56,5,ink);
 case 'a skate':return path('M-36 -38H-2L4 -7Q47 -7 44 18H-43Z',a)+line('M-47 18H47','#f9ffff',9)+circle(-25,32,12,ink)+circle(24,32,12,ink);
 case 'a giant stamp':return path('M-40 -44H40V44H-40Z','#fff6df','stroke="#fff6df" stroke-width="10" stroke-dasharray="6 4"')+path('M-33 -37H33V37H-33Z','#c7ffe8')+blossom(0,0,23,0);
 case 'a warm mitten':return path('M-27 40Q-59 -35 -17 -45Q12 -53 13 -4Q40 -35 41 -4Q33 15 11 40Z',a)+line('M-27 40H13','#fff',15)+sparkle(-15,-3,1.15);
 case 'a picnic basket':return line('M-37 0Q-3 -80 37 0','#a96645',8)+path('M-52 -9H52L40 39H-40Z',b)+path('M-33 -10L-6 24 25 -10',a)+line('M-51 -9H51','#a96645',9);
 case 'a little bow':return path('M0 0Q-55 -64 -48 10Q-45 58 0 0Q55 64 48 -10Q45 -58 0 0',a)+circle(0,0,13,b);
 case 'a paper crown':return path('M-41 26L-56 -38 -20 -6 0 -43 20 -6 56 -38 41 26Z',b)+circle(0,10,10,a);
 case 'a little tent':return path('M-56 35L0 -49 56 35Z',a)+path('M-16 35L0 -11 16 35Z',ink)+line('M0 -49L9 -62M0 -49L-10 -62',ink,5);
 case 'a tall hat':return path('M-32 24L-41 -50H41L32 24Z',ink)+oval(0,23,57,12,ink)+line('M-32 6H32',a,12);
 case 'a spyglass':return line('M-41 30L40 -32',ink,22)+line('M5 -5L41 -32',b,32)+line('M23 -46L56 -19',ink,11);
 case 'a lunch bell':return path('M-42 31Q-24 14 -26 -7C-26 -51 26 -51 26 -7Q24 14 42 31Z',b)+circle(0,38,9,ink);
 default:return blossom(0,0,29,4,7);
 }
}
function plate(i,t,p=0,pick=null,cover=false){
 const k=t.main??i,r=dice(54+k*912+p*139),night=k===4,next=pick!=null&&p>=5,other=t.guest;
 let art=path('M0 0H420V420H0Z',t.ink)+circle(210,195,212,grad('halo'));
 if(night)art+=circle(325,85,47,'#fffadc')+circle(307,73,44,t.ink);
 else art+=puff(82,123,.7)+puff(366,120,.61);
 art+=repeat(15,j=>sparkle(r()*410,r()*278,.3+r()*.56));
 art+=path('M0 281Q111 199 240 270Q320 286 420 244V420H0Z',night?'#7388bd':'#8ed9a3')+path('M0 304Q135 271 237 311Q366 341 420 291V420H0Z',night?'#7473ad':'#5ab993');
 art+=repeat(19,j=>blossom(r()*420,326+r()*96,6+r()*9,j%6,5,j*19));
 let main=chars[k](p===0?1:p%4);
 if(other!=null){art+=group(17,114,.72,main)+group(202,134,.67,chars[other](p%3))}
 else {let scale=cover?.88:p%3===0?1.03:p%3===1?.87:.78;
 let x=cover?210:p%2?181:229;art+=group(x-scale*150,331-scale*264,scale,main)}
 if(!cover){
 const obj=next?t.gifts[pick]:i===0?'tuesday':i===1?'a giant stamp':i===2?'a warm mitten':i===3?'a little bow':i===4?'a tall hat':'house';
 let shape=obj==='tuesday'?group(-50,-50,.33,star(p+1)):obj==='house'?group(-61,-61,.4,cottage()):prop(obj);
 art+=group(p%2?336:82,p%2?112:225,.86,shape,'fly');
 if(p===4)art+=group(338,112,.83,prop(t.gifts[1]))+group(75,93,.83,prop(t.gifts[0]));
 art+=smallScenes(i,p,pick);
 if(p===t.pages.length-1)art+=repeat(9,j=>group(28+r()*365,r()*160,.6,butterfly(j%6),'fly'))
 }
 return svg(art,cover?'0 35 420 282':'0 0 420 420')
}
function smallScenes(i,p,pick){
 let body='';
 const sky=grad('cloud'),straw=grad('tummy'),cherry=grad('roof');
 function propAt(x,y,s,art){body+=group(x,y,s,art)}
 function toast(x,y,s){propAt(x,y,s,path('M-38 39V-12C-79 -69 74 -75 36 -12V39Z','#bf733b')+path('M-30 32V-15C-66 -61 64 -61 29 -15V32Z',straw)+path('M-17 5L-6 -25 20 -14 6 14Z','#f7c432'))}
 function bed(){return path('M-65 8H70V38H-65Z',cherry)+line('M-67 -18V50M72 -7V50','#78496c',10)+oval(-40,-3,25,13,sky)+path('M-10 10Q-8 -27 20 -16H67V11Z',grad('purple'))}
 function envelope(x,y,s){propAt(x,y,s,path('M-51 -36H51V36H-51Z','#fff6d9')+line('M-51 -33L0 2 51 -33','#d4a177',5)+circle(0,3,12,cherry))}
 function bunloaf(x,y,s){propAt(x,y,s,oval(0,0,36,23,grad('bun'))+line('M-20 -15L-10 -6M-5 -18L6 -9M12 -16L21 -6','#bf6d42',4))}
 function mountain(x,y,s){propAt(x,y,s,path('M-55 45L-10 -46Q0 -56 10 -46L61 45Z','#759bb4')+path('M-29 -10L-10 -46Q0 -56 10 -46L29 -13 13 -18 4 -8 -9 -21Z','#fffeeb')+face(0,12,.52,true))}
 if(i===0){
 if(p<2)toast(236,350,.73);
 if(p===2){propAt(85,316,.68,circle(0,0,43,'#a6df51')+circle(-24,-36,20,'#a6df51')+circle(24,-36,20,'#a6df51')+face(0,-14,.79,true))}
 if(p===3){for(let j=0;j<4;j++)propAt(245+j*42,326,1,path('M-16 27V-43L0 -61 16 -43V27Z','#fee7bb'));body+=line('M220 323H408','#ddab74',11)}
 if(p>=7)propAt(299,327,.91,bed());
 }else if(i===1){
 if(p<=3||p===7){for(let j=0;j<3;j++)envelope(81+j*57,336+Math.cos(j*2)*13,.64)}
 if(p>=2&&p!==4)propAt(285,357,.94,leaf(0,0,1.46,-36)+leaf(-5,5,1.1,71)+leaf(0,0,1.6,39));
 if(p===3||p===8)propAt(196,334,1,path('M-82 -3H82L108 44H-106Z','#b7795d')+repeat(6,j=>line('M'+(-73+28*j)+' 5l-2 30','#edbf75',6)));
 }else if(i===2){
 if(p>=6){propAt(118,349,.87,bed());body+=repeat(26,j=>circle(32+j*14,42+((j*91)%297),5,'#fff'))}
 if(p===3){propAt(40,273,.39,cottage());propAt(227,257,.44,cottage())}
 if(p===8)body+=line('M212 367Q237 374 323 358M244 347Q267 354 356 339','#4c418e',6);
 }else if(i===3){
 if(p===0||p===1||p===7){body+=path('M0 309H420V420H0Z','#d59870');for(let j=0;j<12;j++)bunloaf(35+70*(j%6),322+47*Math.floor(j/6),.91)}
 if(p===2)propAt(144,330,1,oval(0,0,90,18,'#fff8e0')+oval(0,-13,55,18,'#f3dcaa'));
 if(p===6){bunloaf(183,344,1);bunloaf(242,344,.87);propAt(87,362,1,oval(0,0,66,6,'#b4713f'))}
 if(p===5&&pick===1)toast(102,309,.91);
 if(p===8)propAt(128,336,.84,circle(0,0,58,grad('bun'))+line('M-35 29Q-67 -38 -3 -44Q50 -38 31 18Q4 45 -8 17','#bb6740',8)+face(0,-7,.81,true));
 }else if(i===4){
 if(p===1||p===2||p===3)propAt(142,344,1.05,bed());
 if(p>=6)propAt(284,305,.87,oval(0,13,59,36,'#393675')+circle(-30,-19,28,'#393675')+path('M-53 -19L-83 -9 -51 -2','#393675')+path('M-45 -39L-56 -66 -39 -50 -38 -71 -25 -51 -12 -66 -21 -37','#393675')+circle(-41,-21,3,'#fff'));
 }else{
 if(p===7||p===8)mountain(193,335,.97);
 else if(p!==4)propAt(153,250,.42,cottage());
 }
 return body
}
