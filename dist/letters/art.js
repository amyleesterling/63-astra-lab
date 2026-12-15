// Original vector puppets and sets. Individual ink marks share a deterministic seed.
let drawing=0;
function picture(scene){
const id='art'+drawing+++'_';
let seed=Array.from(scene).reduce((s,c)=>s*13+c.charCodeAt(0),77)>>>0;
function rand(m=1){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.round(seed/4294967296*m*100)/100}
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),pick=a=>a[Math.floor(rand(a.length-.01))];
let defs='';
const grad=(a,b,rad=false,x=0)=>{
 const k=id+defs.length,t=rad?'radialGradient':'linearGradient';
 defs+='<'+t+' id="'+k+'" '+(rad?'cx=".4" cy=".35" r=".72"':'x1="0" x2="'+x+'" y1="0" y2="1"')+'><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></'+t+'>';
 return 'url(#'+k+')';
};
const g=(x,y,s,ang,str)=>'<g transform="translate('+x+' '+y+') rotate('+ang+') scale('+s+')">'+str+'</g>',
ani=(cls,str,d=0)=>'<g class="'+cls+'" style="animation-delay:-'+d+'s">'+str+'</g>',
op=(n,str)=>'<g opacity="'+n+'">'+str+'</g>',
c=(x,y,r,f,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" opacity="'+o+'"/>',
e=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>',
r=(x,y,w,h,f,b=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+b+'" fill="'+f+'"/>',
p=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>',
l=(d,f,w=4,dash='')=>'<path d="'+d+'" fill="none" stroke="'+f+'" stroke-width="'+w+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>',
ring=(x,y,s,f,w=2,dash='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+s+'" fill="none" stroke="'+f+'" stroke-width="'+w+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>',
around=(n,fn)=>repeat(n,i=>g(0,0,1,i*360/n,fn(i))),
cream='#fff3d9',peach='#ffa58b',ink='#1c1941',red='#fc555a',gold='#ffcd4c',mint='#89e0bc',sky='#7edbef',white='#fffefe',blue='#3284d5',deep='#204580',teal='#218c83',
fur=grad('#fffdf0','#ffd7b6',true),night=grad('#111539','#473780'),plum=grad('#38275c','#f77986'),day=grad('#41b8cd','#fff4ce'),clouds=grad('#defffa','#92dded'),sun=grad('#fff5aa','#fdaa40',true),ocean=grad('#30bed3','#144483'),leaf=grad('#b3e594','#218678'),pink=grad('#ffac9f','#dd3f59'),aqua=grad('#86fff6','#116abb',true),navy=grad('#383267','#17173b');
const star=(x,y,s=12,f=cream)=>g(x,y,s/20,0,p('M0 -22Q2 -2 16 0Q2 2 0 22Q-2 2 -16 0Q-2 -2 0 -22',f)),
stars=(n=70)=>repeat(n,i=>{let x=rand(640),y=rand(640);return i%9===0?ani('wink',star(x,y,5+rand(12),pick([cream,gold,sky])),rand(5)):c(x,y,rand(2.2)+.4,white,rand(.7)+.23)}),
halo=(x,y,s,f)=>repeat(10,i=>c(x,y,s*(1+i*.15),f,.035)),
doteye=(x,y,s=1)=>g(x,y,s,0,ani('blink',e(0,0,6,8,ink)+c(2,-3,1.85,white))),
face=(x,y,s=1)=>g(x,y,s,0,e(-33,9,9,5,peach)+e(33,9,9,5,peach)+doteye(-22,-3)+doteye(22,-3)+l('M-7 5 Q0 14 7 5',ink,3.5)),
envelope=(x,y,s=1,a=0)=>g(x,y,s,a,r(-88,-57,176,114,cream,8)+l('M-84 52L-20 -5M84 52L20 -5','#e3b18e',3)+p('M-86 -55H86L9 8Q0 14 -9 8Z','#ffe0ab')+l('M-84 -52L-9 8Q0 15 9 8L84 -52','#c58369',3)+c(0,6,16,red)+star(0,6,10,cream)),
cloud=(x,y,s=1)=>g(x,y,s,0,ani('sail',p('M-110 20Q-125 -11 -76 -13Q-59 -49 -34 -35C-10 -98 75 -76 65 -21Q96 -32 100 -5Q139 -2 118 21Z',clouds)+l('M-63 -9Q-58 -23 -39 -21M-26 -34Q-7 -62 22 -50',white,6),rand(4))),
crown=(x,y,s=1,a=0)=>g(x,y,s,a,p('M-34 4L-44 -36L-15 -18L0 -47L19 -18L43 -35L34 4Z',gold)+l('M-32 -3L32 -3','#ff9842',5)+star(0,-20,12,white)),
pip=(x,y,s=1,a=0,flying=false,mouth=false,noCrown=false)=>g(x,y,s,a,
l('M-10 38L-11 63L-1 63M12 35L14 60L25 60',gold,6)
+p('M-36 -3L-83 -10L-68 9L-82 17L-35 28Z',ink)
+e(0,6,51,47,navy)+e(15,-24,45,46,navy)+p('M-19 -54Q-39 -64 -35 -76Q-26 -68 -17 -70L-20 -83L5 -66Z','#342d60')
+e(12,22,29,24,'#4d5797')+ani(flying?'flap':'sailWing',p(flying?'M3 5Q-30 -12 -76 -53Q-87 -43 -76 -26Q-100 -37 -83 -9Q-95 -9 -80 5Q-42 42 3 5':'M-2 3Q-30 -11 -63 12Q-47 45 -2 20Z',blue)+l(flying?'M-15 8Q-50 10 -72 -23':'M-15 19Q-39 27 -48 18',sky,4))
+e(29,-23,15,18,cream)+doteye(33,-22,1.4)+e(7,-4,10,5,'#ee839e')
+p(mouth?'M48 -29L96 -56L68 -10L102 24L44 4Z':'M48 -26L82 -12L46 -4Z',gold)+(mouth?p('M52 -14L77 -27L68 -10L86 10L49 0Z','#ad3149'):'')
+(noCrown?'':crown(10,-64,.79,-12))),
bea=(x,y,s=1,a=0,kind='')=>g(x,y,s,a,
g(-38,-102,1,-16,e(0,0,27,80,fur)+e(0,-6,15,60,'#fba58d'))
+g(32,-102,1,9,e(0,0,27,83,fur)+e(0,-5,15,61,'#fba58d'))
+c(-52,94,23,cream)+r(-36,100,25,54,cream,12)+r(12,100,25,54,cream,12)
+g(-28,143,1,0,sock(0,0,1))
+(kind==='portrait'?'':g(20,143,1,0,sock(0,0,1)))
+e(-19,158,29,12,kind==='portrait'?cream:red)+e(29,158,29,12,kind==='portrait'?cream:red)
+p('M-65 113Q-57 6 0 4Q53 14 63 113Q0 139 -65 113Z',pink)
+repeat(3,i=>c(8,56+19*i,4,cream))
+e(0,-27,77,68,fur)+e(0,-9,81,51,fur)
+e(-46,1,13,7,peach)+e(53,1,13,7,peach)+doteye(-22,-14,1.3)+doteye(35,-14,1.3)
+p('M0 -3Q7 -9 14 -3L7 4Z',ink)+l('M7 4Q0 14 -6 8M7 4Q12 14 19 8',ink,3)
+ani('sailWing',p('M-36 23Q-70 41 -108 17L-102 41L-116 50Q-61 71 -39 43Z',blue)+l('M-104 35Q-82 49 -65 44',sky,6))
+p('M-54 23Q0 39 49 19L55 41Q7 62 -52 45Z',deep)+l('M-48 32Q0 48 48 29',sky,8)
+g(-41,58,1,kind==='wave'?122:30,e(0,14,14,34,red)+e(0,41,13,15,cream))
+g(40,57,1,kind==='wave'?-115:-30,e(0,14,14,34,red)+e(0,42,13,15,cream))),
sock=(x,y,s=1,a=0)=>g(x,y,s,a,p('M-12 -15H13V0Q41 0 33 15Q17 26 -8 14Q-15 10 -12 -15Z',gold)+l('M-12 -10H12M-12 -2H12',red,4)),
snail=(x,y,s=1,helmet=false)=>g(x,y,s,0,l('M14 0L4 -43M30 0L46 -44',mint,7)+p('M-72 13Q-45 -6 -4 3Q6 -37 33 -27Q53 -16 39 11Q28 29 -72 13',mint)+c(-25,-13,34,pink)+l('M-26 -13C-19 -24 -11 -9 -21 -4C-39 5 -51 -21 -34 -31C-10 -45 13 -16 -8 7',cream,5)+c(4,-42,10,white)+c(45,-42,10,white)+doteye(7,-42,.75)+doteye(48,-42,.75)+l('M20 -14Q27 -7 35 -15',ink,3)+(helmet?p('M-2 -55Q2 -102 46 -80Q55 -73 56 -55Z',gold)+l('M-5 -55H60',red,6):'')),
dot=(x,y,s=1,f=sun)=>g(x,y,s,0,halo(0,0,45,gold)+c(0,0,46,f)+face(0,1)+star(-24,-26,10)),
berry=(x,y,s=1,a=0)=>g(x,y,s,a,p('M0 68C-26 64 -92 -38 -30 -48Q0 -56 30 -48C92 -38 26 64 0 68',pink)+repeat(13,i=>{let y=Math.floor(i/4),x=i%4;return e((x-1.5)*[22,21,14,0][y],-17+y*20,3,5,cream)})+p('M0 -47Q-22 -76 -56 -56L-30 -45L-52 -31Q-28 -37 -15 -41L0 -25L14 -42L51 -31L31 -48L54 -53Q22 -71 0 -47',teal)+l('M0 -43Q-9 -64 6 -78',teal,7)),
apple=(x,y,s=1)=>g(x,y,s,0,p('M0 -22C-51 -51 -49 40 -1 31C45 45 52 -47 0 -22',pink)+l('M0 -18Q3 -40 -5 -49','#61355e',5)+p('M0 -33Q28 -69 37 -41Q24 -24 0 -33',teal)+l('M-24 -6Q-23 -14 -18 -15',cream,4)),
luna=(x,y,s=1,a=0)=>g(x,y,s,a,halo(0,0,74,cream)+c(0,0,87,fur)+[[23,-58,14],[-56,-25,13],[-35,55,16],[57,36,8],[-40,-43,6],[61,-22,9],[-9,65,5]].map(([x,y,s])=>c(x,y,s,'#e0b899',.68)).join('')+face(-3,0,1.5)),
earth=(x,y,s=1)=>g(x,y,s,0,c(0,0,94,aqua)+p('M-90 -24Q-52 -119 19 -89L27 -68L-12 -53L-8 -36L-37 -13L-33 10L-64 4L-70 -20ZM-22 10Q2 2 31 23L19 51L-13 83L-9 44L-25 31ZM61 -62Q103 -20 83 39L59 27L31 -11L57 -31Z',mint)+l('M-55 -42Q-27 -50 14 -42M-55 28L-32 29M32 11L63 10',white,6)+ring(0,0,93,sky,4)),
hills=(f1='#4ab6a9',f2='#21798a')=>p('M-10 441Q141 312 411 429T700 366V660H-10Z',f1)+p('M-20 478Q234 562 409 456T680 451V665H-20Z',f2),
foliage=(n=23)=>repeat(n,i=>{let x=rand(640),y=526+rand(128),s=.3+rand(.95);return g(x,y,s,rand(60)-30,p('M0 0Q-42 -10 -36 -41Q-9 -38 0 0M0 0Q3 -38 25 -52Q34 -25 0 0',pick([teal,mint,'#218c83','#61cba9']))+(i%4?'':g(0,-44,1,0,around(5,()=>e(0,-9,5,9,cream))+c(0,0,6,gold))))}),
waves=(y,f)=>p('M-60 '+y+repeat(10,()=> 'q20 -18 40 0t40 0')+'v690H-60Z',f),
ripples=(y,n)=>repeat(n,i=>l('M'+rand(635)+' '+(y+rand(635-y))+'q'+rand(20)+' -5 '+(8+rand(48))+' 0',pick([sky,mint,white]),1+rand(2))),
outdoor=(dark=false)=>r(0,0,640,640,dark?plum:day)+(dark?stars():c(497,107,55,sun)+cloud(130,103,.97)+cloud(582,209,.6))+hills(),
skyset=()=>r(0,0,640,640,day)+cloud(81,158,.89)+cloud(512,98,1.29)+cloud(450,501,.92),
space=()=>r(0,0,640,640,night)+stars(98),
droplet=(x,y,s=1)=>g(x,y,s,0,p('M0 -75C-8 -41 -57 -13 -51 24C-40 83 43 80 51 24C56 -13 9 -40 0 -75',aqua)+face(0,20,.88)+l('M-32 -3L-19 -21',cream,7)),
duck=(x,y,s=1,a=0)=>g(x,y,s,a,p('M-98 -6Q-82 84 25 62Q93 46 64 -2Q-10 -22 -50 -4Q-71 4 -98 -6',sun)+c(31,-33,47,sun)+e(-21,24,39,23,'#f8a331')+l('M-47 17Q-20 35 4 20',gold,6)+p('M65 -31Q120 -32 96 -16Q72 -1 64 -13Z','#fc7543')+doteye(46,-40,1.25)+e(23,-22,12,6,peach)+g(30,-76,.85,-9,r(-47,-34,94,38,cream,19)+r(-35,-7,71,15,deep,5)+star(0,-20,12,red))),
tub=()=>r(0,0,640,640,grad('#9bdeea','#4db4bf'))+op(.42,repeat(7,i=>l('M'+i*108+' 0V640M0 '+i*108+'H640',white,3)))+e(320,557,251,32,'#31979e')+r(134,493,46,70,deep,16)+r(464,493,46,70,deep,16)+p('M44 367Q51 536 201 536H439Q580 532 598 367Z',fur)+r(32,348,576,48,cream,21)+e(319,354,272,28,aqua),
bubbles=(n=28)=>repeat(n,i=>{let x=rand(640),y=85+rand(550),s=6+rand(26);return ani('rise',c(x,y,s,white,.16)+ring(x,y,s,white,1.5)+c(x-s*.35,y-s*.39,s*.18,white),rand(6))});
let art='';
switch(scene){
case 'orbit':
case 'forge':{
 const forge=scene==='forge';
 art=space()+g(320,319,1,-20,forge?halo(0,0,146,red)+ani('slow',around(42,i=>p('M-22 -110Q-45 -200 0 '+(-178-rand(73))+'Q-9 -178 25 -112Z',i%2?peach:gold)))+c(0,0,155,pink)
 :ani('slow',repeat(3,i=>g(0,0,1,60*i,'<ellipse cx="0" cy="0" rx="237" ry="86" stroke="#93e5fa" stroke-width="6" fill="none"/>'+c(237,0,21,[red,mint,sky][i])+star(-237,0,23)))))+ani('float',dot(320,320,2.04));break;}
case 'space':case 'new':{
 const make=scene==='space';
 art=space()+g(300,311,1,-26,op(.6,repeat(170,i=>{
 const a=i*2.39,len=155+rand(213);return c(Math.cos(a)*len,Math.sin(a)*(len*.41),rand(5)+2,pick([gold,sky,cream,pink]))}))+earth(0,0,make?1.18:1.86))+(make?ani('float',dot(139,158,1.14)):star(483,123,72,gold)+star(130,483,47,sky));break;}
case 'rock':
 art=r(0,0,640,640,plum)+stars(36)+cloud(490,125,1)+p('M-90 422L125 140L179 144L398 431Z','#433662')+p('M76 205L125 140L179 144L247 230L192 204L174 248L130 195L93 230',red)+repeat(14,i=>ani('rise',c(93+rand(122),54+rand(108),rand(5)+1,gold),rand(6)))+waves(325,ocean)+ripples(331,39)+p('M108 514L167 319L256 237L442 248L552 475L439 546L184 548Z','#6d628e')+p('M167 319L256 237L442 248L341 335Z','#ada5c6')+p('M341 335L442 248L552 475L439 546Z','#514b76')+dot(308,412,1.3)+snail(388,250,.8);break;
case 'band':
 art=space()+g(321,339,1,-13,l('M-172 0H172',cream,13)+dot(-171,0,1.6,pink)+dot(171,0,1.6,pink)+dot(0,0,1.6))+repeat(4,i=>g(117+i*135,135+rand(50),.88,rand(42)-21,ani('float',e(0,0,14,10,mint)+p('M9 0V-46Q48 -33 45 -18L16 -28V0',mint),rand(4))))+cloud(510,570,.9);break;
case 'berry':case 'gulp':{
 const eating=scene==='gulp';
 art=outdoor()+foliage()+(!eating?g(300,284,1,-11,p('M-30 -121Q-108 -245 -258 -153Q-155 -4 -30 -121ZM48 -79Q152 -227 298 -121Q164 7 48 -79Z',leaf)+l('M-206 -151Q-93 -168 2 -95M38 -83Q133 -134 234 -127',mint,7))+berry(318,356,3.18,6)+dot(344,376,.84)
 :pip(169,358,2.65,-4,true,true)+ani('float',berry(496,278,1.62,33))+star(488,130,32));break;}
case 'fly':case 'rider':case 'today':{
 const rider=scene!=='fly',today=scene==='today';
 art=skyset()+hills()+foliage()+ani('float',g(today?437:310,today?207:340,today?1.35:2.58,-7,pip(0,0,1,0,true,false,rider)+(rider?snail(-1,-78,.7,true):dot(-35,-10,.38))))+(today?bea(144,380,1.26,5,'wave')+l('M105 578Q140 627 240 585',cream,4):'');break;}
case 'feather':case 'pen':{
 const pen=scene==='pen';
 const feather=g(297,325,1,31,p('M0 125Q-164 -94 0 -257Q142 -96 0 125Z',aqua)+repeat(13,i=>l('M0 '+(99-i*21)+'l'+(i%2?'-':'')+(27+Math.sin(i/13*3.14)*31)+' -54',i%3?sky:mint,4))+l('M0 239V-182',cream,8)+dot(28,-33,.69));
 art=space()+(pen?g(316,454,1,-5,r(-228,-81,446,201,cream,8)+l('M-190 -40h145M-189 -8H-68M-182 68Q-105 23 -42 67T64 60T186 55',deep,4))+feather+r(429,389,106,114,ink,17)+r(444,374,76,18,sky,3)+star(484,447,19,gold):ani('float',feather)+pip(475,498,1.35,-13));break;}
case 'jar':
 art=space()+hills('#30306d','#1d1949')+op(.28,r(151,156,338,393,sky,69))+l('M180 190Q150 223 159 329M179 456Q165 488 221 525',cream,11)+r(170,105,300,71,gold,25)+repeat(12,i=>l('M'+(191+i*23)+' 121v36','#e99057',6))+halo(320,324,74,gold)+ani('float',c(320,324,84,sun)+face(320,324,1.47))+cloud(321,432,1.04)+star(472,199,29)+foliage(12);break;
case 'oops':
 art=outdoor()+bea(139,383,1.35,25)+ani('float',pip(441,177,1.4,-14,true))+l('M109 557Q122 601 202 557',cream,6)+foliage(14);break;
case 'lost':
 art=r(0,0,640,640,plum)+stars(33)+r(68,109,504,455,'#8c455f',26)+r(89,128,462,415,'#482c52',12)+r(88,320,467,25,peach,5)+crown(198,310,2.6)+g(415,246,1,8,r(-45,-75,90,131,mint,40)+r(-63,-21,42,75,mint,18)+r(-42,36,92,28,teal,7))
 +g(367,469,1,-6,repeat(4,i=>p('M-122 '+(48-i*13)+'q100 -163 198 -8q-113 22 -198 8',['#df8e4d',teal,gold,cream][i])))+bea(134,565,1.06,-5)+star(483,170,22);break;
case 'pond':
 art=outdoor(true)+luna(205,174,1.1)+waves(315,ocean)+op(.55,e(205,461,90,83,cream))+ripples(321,73)+p('M318 679Q388 422 650 383V677Z',leaf)+bea(472,345,1.12,-6)+foliage(9);break;
case 'snail':
 art=outdoor()+p('M-1 429Q300 351 645 467V640H-1Z',leaf)+l('M-24 416Q54 488 255 455T529 517T115 571',cream,9)+ani('sail',snail(353,347,3.4))+star(231,454,22)+foliage(16);break;
case 'mudbank':{
 // A wide, screen-only theatre. It shares the book's puppets and ink.
 const layer=(name,content)=>'<g id="mud-'+name+'">'+content+'</g>';
 const flowers=(x,y,s)=>g(x,y,s,0,
   l('M0 4Q3 -24 -8 -49M0 0Q16 -26 34 -31','#15615e',5)+
   p('M0 0Q-33 2 -35 -27Q-8 -24 0 0M0 0Q9 -19 36 -14Q28 2 0 0',teal)+
   g(-8,-46,1,0,around(6,()=>e(0,-10,6,11,cream))+c(0,0,7,gold))+
   g(34,-31,.64,0,around(5,()=>e(0,-10,7,11,gold))+c(0,0,7,red)));
 const evening=grad('#28235f','#ed80a0'),water=grad('#52c5ca','#36789a');
 art=r(0,0,800,450,evening)+repeat(62,()=>c(rand(800),rand(190),rand(1.8)+.5,cream,.75))
 +halo(465,107,54,cream)+c(465,107,48,sun)+op(.56,cloud(287,125,.7)+cloud(761,70,.7))
 +p('M0 163Q99 89 249 164T550 161Q708 77 800 110V250H0Z','#625593')
 +p('M0 204Q65 119 245 196Q399 226 610 171Q748 140 800 191V230H0Z','#204b6c')
 +r(0,209,800,126,water)+repeat(38,i=>l('M'+rand(780)+' '+(212+rand(81))+'h'+(9+rand(35)),i%3?sky:cream,1.5))
 +repeat(7,i=>l('M'+(435+rand(24))+' '+(215+i*8)+'h'+(23+rand(37)),'#ffeaaa',3))
 +p('M0 259Q196 311 343 283Q472 253 620 297L800 241V450H0Z',leaf)
 +p('M-5 289C211 347 287 247 512 318S666 291 805 314V450H-5Z',grad('#e6a980','#ffd698'))
 +repeat(90,()=>c(rand(800),313+rand(140),rand(3)+.8,'#9d4b59',.32))
 +e(617,343,138,19,'#c57f63')
 +p('M479 323Q499 272 579 269L655 270Q700 276 735 328Q612 358 482 337Z','#575579')
 +e(604,279,86,15,'#aba3bf')+l('M560 283Q609 274 658 281','#f6d6ba',4)
 +flowers(753,321,1.4)+flowers(32,295,1.2)
 +PipTrail.steps.map((x,i)=>layer('step'+i,g(x,337+(i%2?12:-6),1,79+i*4,
   l('M-15 -11L0 0L15 -11M0 10V-23','#ffdfa9',10)+l('M-15 -13L0 -2L15 -13M0 8V-25','#753e50',7)))).join('')
 +layer('shadow',e(0,0,53,10,'#442344'))
 +layer('pip',layer('walk',pip(0,0,.95))+layer('fly',pip(0,0,.95,0,true)))
 +layer('witness',bea(174,286,.83,4,'wave')+g(478,157,1.25,-7,pip(0,0,1,0,true,true)))
 +layer('snail',snail(602,264,.76,true))
 +p('M0 386Q178 438 366 417Q634 373 800 389V459H0Z','#115867')
 +repeat(16,i=>flowers(i*54,443+rand(25),.52+rand(.69)));
 break;}
case 'tracks':
 art=r(0,0,640,640,grad('#d89d80','#ffe5aa'))+repeat(110,i=>c(rand(640),rand(640),rand(4),red,.23))+repeat(3,i=>repeat(2,j=>g(64+i*79+j*45,552-i*87+25*j,1,28+j*8,l('M-17 -12L0 0L15 -13M0 11V-25','#985660',7))))+l('M262 302Q320 83 653 73',cream,4,'5 13')+foliage(16)+g(658,0,1,180,foliage(12)).replace('658 0','658 640');break;
case 'chat':
 art=outdoor(true)+pip(158,407,2.08,-9)+bea(456,332,1.37,-6)+foliage();break;
case 'luna':
 art=space()+ani('float',luna(320,286,2.01,6))+envelope(302,461,1.14,-12)+star(520,184,41);break;
case 'catch':case 'stool':{
 const stool=scene==='stool';
 art=outdoor(true)+luna(465,122,.85)+bea(149,stool?339:383,1.04,0,'wave')+pip(475,stool?396:466,1.33,-12,true)+(stool?r(65,500,169,25,'#f4b45b',8)+l('M92 511L83 578M202 511L212 578','#a3574f',16)+l('M470 475v83M512 475v83','#a3574f',12)+r(423,473,152,22,peach,6)+ani('float',envelope(327,224,.77,16)):p('M202 365Q347 449 449 413L473 511Q333 553 194 458Z',red)+l('M227 392Q344 468 442 440M226 428Q352 501 453 465',cream,14));break;}
case 'post':art=space()+luna(345,192,1.62,13)+ani('float',envelope(277,412,1.96,-10));break;
case 'drop':case 'toss':{
 const drop=scene==='drop';
 art=outdoor(true)+bea(119,352,1.18,5,'wave')+l(drop?'M234 304V509':'M232 305Q462 143 555 511',cream,4,'4 15')+(drop?'':apple(233,510,.82))+ani(drop?'fall':'toss',apple(234,305,.82))+foliage(10);break;}
case 'arc':case 'orbiting':{
 const orbit=scene==='orbiting';
 art=space()+earth(320,320,1.42)+ring(320,320,227,sky,3,'7 10')+(orbit?'<g><animateTransform attributeName="transform" type="rotate" values="0 320 320;360 320 320" dur="15s" repeatCount="indefinite"/>'+luna(320,93,.74)+'</g>':l('M316 93H655',gold,4,'9 13')+op(.23,luna(320,93,.62))+op(.5,luna(421,117,.62))+luna(506,190,.74));break;}
case 'pie':
 art=space()+luna(286,254,1.91,-4)+ani('float',g(354,436,1.3,-12,p('M-123 -10H123L92 57H-86Z',sky)+e(0,-9,126,37,'#cc5562')+repeat(6,i=>l('M'+(-82+i*30)+' -31l25 45',gold,10))+l('M-87 -26H81M-105 -9H104M-97 11H90',gold,9)+berry(0,-42,.55)))+star(488,128,46);break;
case 'bath':case 'splash':{
 const splash=scene==='splash';
 art=tub()+(splash?l('M303 356Q160 245 297 160M315 355Q433 269 384 131',sky,40)+l('M302 350Q253 243 311 104',white,14)+duck(320,94,1.1,174)+star(151,86,32,gold)+star(492,122,42,gold):ani('float',duck(300,253,1.81,3)))+bubbles(27)+droplet(456,454,.84);break;}
case 'whale':
 art=skyset()+waves(345,ocean)+ani('float',p('M96 353Q114 485 311 462Q465 459 502 345Q552 357 576 287Q507 268 482 310Q464 256 411 271Q428 345 473 337Q348 376 333 310C258 180 91 244 96 353',deep)+p('M98 356Q212 430 358 403Q298 475 179 440Q116 413 98 356',mint)+doteye(175,331,1.65)+l('M112 352Q133 368 152 346',ink,6)+e(198,356,12,6,peach)+p('M260 365Q310 371 355 414Q264 437 260 365',blue))+op(.82,repeat(4,i=>l('M242 234Q'+(127+i*75)+' 83 '+(79+i*99)+' 143',white,9)))+bubbles(10)+waves(458,'#239cbf')+ripples(465,41);break;
case 'vapor':
 art=skyset()+halo(322,188,78,gold)+c(322,188,94,sun)+face(322,188,1.53)+waves(457,ocean)+ripples(460,31)+repeat(7,i=>ani('rise',op(.78,l('M'+(39+i*90)+' 457q-41 -39 0 -78t0 -82',white,6)),rand(6)));break;
case 'cloud':
 art=skyset()+p('M-6 510L149 303L249 416L380 255L630 524L655 655H-6Z',blue)+p('M78 401L149 303L239 406L170 380L144 411L129 380ZM289 367L380 255L462 344L409 325L395 366L353 327Z',cream)+hills()+cloud(312,261,2.33)+ani('float',droplet(323,225,1.07))+foliage(14);break;
case 'frog':
 art=r(0,0,640,640,grad('#548cc1','#c1e3ee'))+hills()+waves(387,ocean)+ripples(391,39)+e(320,507,245,77,leaf)+e(323,415,142,79,teal)+e(319,429,77,63,'#c5ee91')+e(320,316,157,101,leaf)+repeat(2,i=>c(235+172*i,250,56,mint)+c(235+172*i,245,35,cream)+doteye(234+172*i,240,2.9)+e(208+213*i,327,22,11,peach)+e(219+i*205,481,51,21,mint))+l('M227 335Q321 415 403 331',ink,11)+cloud(320,73,2.07)+repeat(47,i=>ani('rain',l('M'+rand(640)+' '+rand(640)+'l-8 26',white,3),rand(1)))+ani('fallSmall',droplet(320,117,.67));break;
case 'river':
 art=outdoor()+p('M-80 460L167 129L323 327L482 199L700 460Z',leaf)+p('M101 217L167 129L241 223L183 211L161 232L145 197Z',cream)+p('M155 226Q285 289 225 325Q102 387 337 387Q578 387 518 670H73Q24 396 231 416Q83 393 191 322Q251 292 155 226',ocean)+ripples(486,25)+g(447,393,1,0,r(-72,-61,123,75,cream)+p('M-88 -59L-13 -122L65 -59Z',red)+r(-51,-38,38,50,deep)+r(3,-38,32,25,sky)+l('M-36 -6V64H-104',sky,17))+foliage(14)+ani('float',droplet(231,479,.78));break;
case 'pipes':
 art=r(0,0,640,640,navy)+stars(48)+r(85,85,488,458,'#ae5463',9)+repeat(2,i=>repeat(3,j=>g(180+143*j,164+193*i,1,0,r(-52,-51,104,126,sun,37)+l('M0 -47V75M-48 11H49','#c45f59',9))))+r(50,271,540,23,red,9)+l('M-13 511H505Q546 511 546 465V312Q546 285 500 285H114Q83 285 83 250V46H686',ink,50)+l('M-13 511H505Q546 511 546 465V312Q546 285 500 285H114Q83 285 83 250V46H686',sky,29)+l('M-13 511H505Q546 511 546 465V312Q546 285 500 285H114Q83 285 83 250V46H686',white,5,'15 15')+droplet(324,285,.88);break;
case 'request':
 art=space()+waves(436,ocean)+ripples(452,31)+ani('float',droplet(328,302,2.62))+envelope(418,461,.88,16)+bubbles(12);break;
case 'draw':
 art=space()+g(348,289,1,8,r(-239,-180,480,370,cream)+r(-78,-205,156,56,'#ffeb93',5)+l('M-54 -139C221 -151 195 111 -9 84C-202 63 -92 -89 48 -72C126 -63 97 45 7 6',blue,9)+star(-115,-87,40,gold)+star(157,70,57,red)+star(112,-84,38,teal)+star(-12,5,25,red))+bea(159,501,.97,-8,'wave')+g(471,499,1,41,r(-13,-120,26,206,gold,4)+p('M-13 -118L0 -151L13 -118Z',peach)+p('M-6 -139L0 -152L5 -139Z',ink));break;
case 'cosmos':case 'lights':case 'gaze':{
 const light=scene==='lights',gaze=scene==='gaze';
 art=space()+g(320,gaze?213:302,1,-26,ani('slow',repeat(6,i=>g(0,0,1,i*60,repeat(54,j=>{let d=j*5.6+rand(15),a=d*.009;return c(d*Math.cos(a)+rand(22),d*Math.sin(a)+rand(22),rand(3.6)+.6,pick([sky,white,peach,mint,gold]),rand(.68)+.28)}))))+halo(0,0,42,peach)+star(0,0,light?96:58))+(light?repeat(5,i=>g(64+i*129,556,1,0,r(-55,-95,110,151,'#9c416c',44)+r(-56,0,111,52,'#d35976',20)+l('M-59 4V76M56 4V76','#552c63',14))):gaze?hills('#303762','#181838')+bea(286,467,.9,-12)+pip(438,524,.94,-12)+foliage(8):envelope(487,501,.87,22));break;}
case 'look':
 art=outdoor(true)+bea(476,331,1.27,-5)+pip(142,364,1.6,-4)+r(0,424,640,229,'#864969')+snail(173,540,1.47)+g(329,426,1,0,r(-69,-95,138,112,'#ffb050',18)+r(-69,-54,138,24,cream)+r(-74,-104,148,33,cream,15)+berry(0,-125,.51)+e(0,19,92,14,sky));break;
case 'eye':
 art=space()+g(320,320,1,0,halo(0,0,145,'#886fde')+p('M-277 0Q-6 -286 277 0Q-2 286 -277 0Z',cream)+c(0,0,143,aqua)+around(65,i=>l('M0 '+(58+rand(40))+'L0 '+(119+rand(23)),i%2?mint:blue,rand(5)+1))+c(0,0,93,ink)+starsIris()+ani('wink',star(-25,-19,61,gold))+star(29,36,19,sky)+p('M-277 0Q-6 -305 277 0Q-8 -256 -277 0Z',ink));break;
case 'retina':{
 function limb(x,y,a,n){
  const x2=x+Math.cos(a)*(12+n*22),y2=y+Math.sin(a)*(12+n*22);
  return l('M'+x+' '+y+'Q'+x2+' '+y+' '+x2+' '+y2,n%2?sky:mint,n*1.8+1)+(n?limb(x2,y2,a+.18+rand(.69),n-1)+limb(x2,y2,a-.18-rand(.69),n-1):ani('wink',c(x2,y2,4.4,gold),rand(4)))
 }
 art=space()+repeat(8,i=>limb(319,317,i*.7854,4))+halo(320,320,50,sky)+c(320,320,51,aqua)+star(320,320,33)+star(171,102,25);break;}
case 'portrait':case 'sock':{
 const last=scene==='sock';
 art=space()+g(301,325,1,-5,r(-219,-260,440,520,cream,6)+r(-197,-239,395,475,grad('#653a87','#efa095'),6)+r(-92,-277,184,41,'#ffe3a6')+bea(-8,10,1.14,0,'portrait')+star(125,-165,28,gold)+star(-131,44,19)+star(136,106,30,mint))+(last?ani('float',sock(497,403,3.19,17))+envelope(450,514,.72,-12):'');break;}
default:throw Error('Unknown page '+scene);
}
function starsIris(){return repeat(34,i=>g(0,0,1,rand(360),c(0,rand(85),rand(2)+.7,white)))}
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs>'+defs+'</defs>'+art+'</svg>';
}
