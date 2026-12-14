'use strict';
// Habitat backgrounds are painted once at screen resolution. Each animal is drawn
// along its own moving skeleton in a second coordinate system, the subject plane.
const canvas=document.getElementById('earth'),screenCtx=canvas.getContext('2d',{alpha:false});
let g=screenCtx, W=1,H=1,D=1,back,flora,originX,originY,S,habitat=0,seed;
const {PI,sin,cos,abs,sqrt,min,max,pow,exp}=Math, tau=2*PI;
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const r=(a=1,b=0)=>b+(a-b)*random();
function grad(h,colors){colors.forEach((c,i)=>h.addColorStop(i/(colors.length-1),c));return h}
const lin=(x,y,z,w,...cs)=>grad(g.createLinearGradient(x,y,z,w),cs);
const rad=(x,y,size,...cs)=>grad(g.createRadialGradient(x,y,0,x,y,size),cs);
function path(d,col,stroke,width=1){
 const p=typeof d==='string'?new Path2D(d):d;
 if(col){g.fillStyle=col;g.fill(p)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
 return p
}
function dot(x,y,rx,ry,c,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,tau);g.fill()}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function halo(x,y,s,c){dot(x,y,s,s,rad(x,y,s,c,c.slice(0,7)+'00'))}
function layer(fn){
 const p=document.createElement('canvas'); p.width=Math.ceil(W*D*1.4);p.height=Math.ceil(H*D*1.4);
 g=p.getContext('2d');g.setTransform(D,0,0,D,.2*W*D,.2*H*D);
 fn();g=screenCtx;return p
}
function resize(photosOnly=false){
 W=innerWidth;H=innerHeight;D=min(2,devicePixelRatio||1,sqrt(2600000/(W*H)));
 canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);
 const low=H<=550&&W>H, narrow=W<=770&&!low;
 originX=W*(low?.704:narrow?.462:.565);
 originY=H*(low?.45:narrow?.347:.395);
 S=min((low?.534:narrow?.855:.722)*W/1000,H*(low?.59:.50)/530);
 if(habitat!==0)S=min(S*1.22,H*.53/535);
 if(narrow&&habitat!==0)S=min(max(S,W*.78/620),H*.43/490);
 if(habitat===2&&narrow)S=min(W*.89/1000,H*.43/485);
 if(habitat===2&&!narrow)S=min((low?.54:.75)*W/920,H*.53/535);
 seed=71717+habitat;
 if(back){back.width=0;back=null}
 if(flora){flora.width=0;flora=null}
 if(photosOnly)return;
 back=layer([sea,cloud,sea,meadow][habitat]);
 if(habitat===1||habitat===3)flora=layer(foreground);
}
function fillSky(...cs){box(-.21*W,-.21*H,W*1.42,H*1.42,lin(0,0,0,H,...cs))}
function sunbeams(x,y,c){
 for(let i=0;i<30;i++){
  let dx=r(-.7,.7)*W,w=r(.008,.12)*W,top=x+dx*.25;
  path('M'+top+' '+y+' l'+w*.36+' 0 L'+(x+dx+w)+' '+H+' h'+(-w)+' Z',lin(0,y,0,H*.87,c,'#e1ffff00'))
 }
}
function sea(){
 let polar=habitat===2,X=W*.46;
 if(polar)fillSky('#487bb6','#41becf','#145d8b','#09365e','#02182e');
 else fillSky('#078fae','#087eaa','#054e84','#063354','#001825');
 halo(X,H*.03,W*.48,polar?'#e5fcffe0':'#7efffdea');
 sunbeams(X,-H*.09,polar?'#d8f5ff18':'#adffff15');
 if(polar){
  // Fractured, refracting ice canopy, seen from below
  for(let q=0;q<3;q++){
   for(let i=0;i<60;i++){
    let x=r(-.27,1.2)*W,w=r(40,240),y=H*(r(.08,.20)+.16*abs(x/W-.5)-q*.04),d=r(8,65);
    let p='M'+x+' '+y+' l'+(w*.6)+' '+(-d*.22)+' '+(w*.4)+' '+(-d)+' v'+(-H*.65)+' h'+(-1.27*w)+' v'+(H*.62)+' Z';
    g.globalAlpha=.45+q*.15;path(p,lin(x,0,x,y,'#002752','#3c83b5','#90e8ef','#b0ffff'),'#beffff40',.65);
    path('M'+x+' '+y+'l'+(w*.6)+' '+(-d*.22)+' '+(-w*.25)+' '+(-d*.18)+'Z','#e1ffff66');
   }
  }
  g.globalAlpha=1;
 }else{
   // Interfering surface ripples and foam
   for(let i=0;i<5400;i++){
    let x=r(-.24,1.21),y=pow(random(),1.7)*.178-.032+.015*sin(x*22)+.008*cos(100*x);
    let s=r(.002,.032)*W;
    g.globalAlpha=max(.02,.39-2*y)*r(.35,1);
    dot(x*W,y*H,s,max(.6,.095*s),i%4?'#c5ffff':'#006886',.08*sin(x*33+55*y))
   }
   g.globalAlpha=1;
 }
 halo(X,H*.105,H*.33,polar?'#c9fffeb0':'#e5fffdb4');
 for(let i=0;i<1200;i++)dot(r(-.2,1.2)*W,r(-.2,1.2)*H,r(.18,1.18),r(.2,1.25),'#ddffff52');
 for(let j=0;j<3;j++){
  let p=new Path2D();p.moveTo(-.22*W,1.21*H);
  for(let x=-.22;x<1.25;x+=.01)p.lineTo(W*x,H*(.86+.07*j-.56*abs(x-.55)-.075*sin(11*x+j)-r(.029)));
  p.lineTo(1.24*W,H*1.21);p.closePath();path(p,['#033d5d44','#01244455','#02233ea1'][j])
 }
}
function whale(t,calf){
 // The peduncle curves up and down, the flukes pitch out of phase,
 // and the shoulder rotates with a much smaller amplitude.
 const f=t*(calf?1.57:.89)+(calf?.3:1.9),dy=52*sin(f),tip=49*cos(f),line=calf?'#a5f6ff':'#58dfff';
 g.save();
 if(calf){g.translate(-169+18*sin(.51*t),133+11*sin(.82*t));g.rotate(.105+.058*sin(f-.8));g.scale(.445,.45)}
 else {g.translate(15*sin(.32*t),-76+14*sin(.57*t));g.rotate(.015+.043*sin(f-.93))}
 g.save();g.translate(355,dy);g.rotate(.30*cos(f));
 path('M-28 -5 Q60 -120 175 -93 Q108 -63 96 -15 Q85 -1 58 6 Q112 30 139 81 Q37 64 -18 7Z',lin(37,-102,75,76,'#88d5e6','#184161','#163154','#3896bc'),'#79d3e4',1.8);
 path('M-4 3 Q99 40 130 76 Q52 64 -4 3','#78c9da77');
 // A different fluke pattern for each animal.
 if(calf){
  path('M39 -23 Q81 -70 147 -86 Q100 -64 85 -31 L66 -39 L55 -25Z','#addce3bf');
  path('M45 27 Q85 46 111 71 Q80 58 45 27Z','#c3e7e9dc')
 }else{
  path('M29 -35 Q83 -88 152 -89 Q112 -74 86 -42 Q70 -47 63 -33 Q51 -23 40 -26Z','#a7d7e3da');
  path('M15 15 Q80 32 119 67 L89 59 L79 50 L69 50 Q34 34 15 15Z','#c4e8ebc6')
 }
 seed=calf?120:670;
 for(let i=0;i<30;i++){
  let u=r(38,109),v=i%2?-.56*u+r(-11,6):.51*u+r(0,8);
  dot(u,v,r(1.1,4.8),r(.6,2.1),i%2?'#18416acc':'#255376ae',i%2?-.58:.5)
 }
 g.restore();
 path('M-221 12 Q-77 52 -34 146 Q-119 126 -235 60Z','#051f39');
 let body=path('M-493 -12 C-468 -63 -314 -79 -229 -84 C-100 -93 -59 -80 27 -70 C94 -63 88 -94 126 -91 Q116 -60 133 -52 C211 -40 273 '+(dy-19)+' 360 '+(dy-12)+' L379 '+(dy+8)+' C195 '+(dy+14)+' 90 38 -40 65 C-209 106 -374 76 -443 42 Q-512 7 -493 -12 Z',lin(-80,-92,-80,97,'#82cfe7','#2f7398','#163e67','#102949','#214463','#6babc2'),'#377f9f',1.4);
 g.save();g.clip(body);
 // Bands of refracted light drift along the back
 g.fillStyle=lin(0,-95,0,33,'#90ffffab','#37c8ff05');g.fillRect(-510,-138,917,159);
 for(let i=0;i<33;i++){
  let x=-536+i*29+9*sin(t*.7+i*.8),y=-98+35*cos(i*.93+.56*t);
  path('M'+x+' '+y+'q-33 30 32 70t68 65',null,lin(0,-90,0,18,'#99ffff55','#5aceff00'),1+i%5)
 }
 seed=74;
 for(let i=0;i<680;i++)dot(r(-483,337),r(-83,99),r(.25,2.4),r(.2,1.2),i%2?'#97edff29':'#06172c47');
 path('M-492 -9 C-438 55 -338 -1 -293 6 Q-201 50 68 46 L-64 128 H-475Z',lin(-342,8,-340,96,'#619cba','#d4edf2','#82bfd6','#295984'));
 for(let i=0;i<13;i++){
  let y=i*4;
  path('M-491 '+(-5+y*.48)+' C-406 '+(51+y*.51)+' -350 '+(-16+y*1.8)+' -287 '+(11+y*1.47)+' Q-159 '+(59+y*.66)+' -29 '+(47+y*.8),null,'#2146649c',1.45)
 }
 g.restore();
 path('M-490 -15 C-440 -58 -331 -83 -228 -82 Q-109 -92 7 -71',null,line,2.7);
 path('M-491 -9 C-441 47 -361 -3 -296 5',null,'#092338',5.4);
 path('M-486 -1 C-446 50 -366 5 -299 12',null,'#d8ffffad',2.4);
 for(let i=0;i<23;i++){
   let k=(i%12)/12,x=-481+k*171,y=-23-46*sqrt(k)+9*(1+sin(i*3.48))+(i>11?20:0),s=r(1.7,4);
   dot(x,y,s*1.3,s,'#1a4f6d');dot(x,y-1.9,s,s*.52,'#81d2e3')
 }
 dot(-280,5,13,8,'#122437');dot(-281,4,8,7,'#5c8690');dot(-282,4,5.7,5.3,'#011521');dot(-284,2,1.8,1.8,'#fff');
 g.save();g.translate(-203,29);g.rotate(-.072+.14*sin(.76*f));
 path('M-15 0 Q48 -18 97 35 Q159 87 217 141 Q252 167 265 195 Q206 183 165 151 Q137 149 126 133 Q113 135 98 119 Q81 117 75 105 Q57 103 45 84 Q32 81 24 68 Q3 56 -15 0Z',lin(70,10,30,101,'#215075','#5893ac','#bfe6ed','#d7f2f6','#679db2'));
 path('M-8 3 Q60 47 110 102 T257 193',null,'#d8faff88',3);
 for(let i=0;i<28;i++){let x=r(19,176);dot(x,x*.68+r(-13,18),r(1,4),r(.7,2),'#0d436f80',.6)}
 g.restore();g.restore()
}
function penguin(t,x,y,s,phase){
 let f=t*2.65+phase;
 g.save();g.translate(x+16*sin(f*.29),y+18*sin(f*.52));g.scale(s,s);g.rotate(.16+.11*cos(f*.5));
 path('M102 -21 Q48 -110 -83 -149 Q-25 -71 48 -2Z','#0b2746');
 path('M-210 0q-62 21-94 9q17-17 53-27l-36-15q55-8 102 22Z','#051e39');
 let body=path('M-260 -8 C-167 -55 -73 -88 87 -64 Q128 -64 163 -82 Q234 -118 272 -51 L338 -36 L267 -30 Q241 -1 203 -2 Q144 9 74 45 Q-71 107 -260 -8',lin(80,-88,70,62,'#68bddd','#142a46','#031426','#092646','#487a98'),'#83d2e4',2);
 g.save();g.clip(body);
 path('M-260 -8 Q-134 46 -21 2 Q89 -48 134 -44 Q154 -1 218 -16 L92 113 L-201 81Z',lin(29,-29,25,78,'#f3fdff','#bddded','#82add0'));
 path('M90 29Q143 -18 137 -56 Q147 -74 168 -74 C156 -57 162 -28 204 -10Z',lin(172,-65,144,13,'#ffb12f','#ffdf71','#f9ffff'));
 path('M259 -43L342 -37L266 -29Z','#ffb570');
 g.restore();
 dot(227,-53,5,5,'#04101d');dot(229,-55,1.7,1.7,'#e9faff');
 g.save();g.translate(86,-12);g.rotate(.74*sin(f));
 path('M14 3 Q-82 100 -200 104 Q-167 70 -105 33 Q-31 -26 14 3Z',lin(-82,8,-47,85,'#2c5366','#092038','#397190','#b5e6fa'),'#b4e2f0',1.2);
 g.restore();
 for(let i=0;i<48;i++){
  let a=(t*.37+i*.153)%1;
  dot(-241-a*565,-9-93*a*a+18*sin(i*2.34)*a,1+i%3,.8+(i%3),'#befbff85')
 }
 g.restore()
}
function krill(t){
 seed=677;
 for(let i=0;i<64;i++){
  let x=r(-560,-150)+13*sin(t+i),y=r(-128,29)+26*sin(x*.015)+6*cos(t*1.3+i),s=r(.45,1.14);
  g.save();g.translate(x,y);g.scale(s,s);g.rotate(.2*sin(i+t));
  path('M-17 4 Q-4 -8 9 -2 Q14 3 6 3 Q-4 0 -17 4L-20 6L-19 1Z','#ffa7a6c9','#ffdecab7',.7);dot(8,-3,1.6,1.6,'#13293e');
  path('M9 -4q12 -8 22 -4M10 -3q13 -2 21 2 M5 1l-4 6m-1 -6l-5 7m0 -7l-5 6',null,'#ffe4d7a8',.8);g.restore()
 }
}
function iceLife(t){
 penguin(t*.89,-369,72,.49,.9);penguin(t*.83,-200,148,.55,2.1);krill(t);
 penguin(t,101,-7,.95,0)
}
function leaf(x,y,a,s,c1,c2,veins=false){
 g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
 path('M0 0 Q10 -31 85 -7 Q42 23 0 0Z',lin(0,-14,0,10,c1,c2));
 path('M0 0 Q34 -8 84 -7',null,c1,.7);
 if(veins)for(let i=0;i<5;i++){
  path('M'+(8+8*i)+' '+(-1-i)+'q8 -4 15 -11m-15 11q9 4 23 9',null,'#c8f78544',.55)
 }
 g.restore()
}
function cloud(){
 fillSky('#52a9ae','#ccf2d9','#55aaa9','#11515e','#002b38');
 halo(W*.56,H*.29,H*.52,'#feffdbe8');
 for(let j=0;j<4;j++){
  let col=['#65a29f','#448786','#276b73','#18555b'][j];
  for(let i=0;i<180;i++){
   let u=-.235+1.47*(i+r(.22))/180,x=W*u,y=H*(.49+j*.127-.39*abs(u-.6)+.047*sin(16*u+2*j)+.022*cos(36*u)+r(.032));
   let size=r(max(W/95,25),max(60,W/58));
   box(x,y,size,H,col);dot(x+size*.5,y,size*.65,size*.68,col);
   for(let n=0;n<18;n++)dot(x+r(-size*.25,size*1.2),y-r(0,size*.82),r(4,12),r(4,13),col);
  }
  let y=H*(.38+.13*j);
  box(-.2*W,0,W*1.4,H*1.2,lin(0,y-.17*H,0,y+.16*H,'#c9ffff00','#c9ffff77','#c9ffff00'));
 }
 for(let i=0;i<50;i++){
  let x=r(-.2,1.2)*W,y=H*r(-.08,.17),len=r(150,650),c=i%3?'#1c625c47':'#183d4280';
  if(abs(x/W-.54)<.23)continue;
  path('M'+x+' '+(-H*.2)+'q'+r(-75,75)+' '+(len*.75)+' 0 '+len,null,c,r(1,4));
 }
 for(let i=0;i<245;i++){
  let x=r(-.25,1.25)*W,y=H*(r(-.18,.015)+abs(x/W-.52)*.29),s=r(13,62);
  dot(x,y,s,s*.7,i%3?'#154545':'#194d4c');
  for(let j=0;j<8;j++)leaf(x,y,r(.1,3),r(.25,.86),'#135651','#143b41');
 }
 sunbeams(W*.69,-.13*H,'#fcffe913');
 halo(W*.54,H*.31,.44*H,'#fffdd5ac')
}
function foreground(){
 let wet=habitat===3;
 for(let n=0;n<35;n++){
  let side=n%2, x=side?W*1.06:-.06*W,y=H*r(.1,1.12);
  if(y<H*.5&&wet)continue;
  let sz=r(.7,1.6)*min(1.8,W/730);
  for(let i=0;i<9;i++){
   let a=(side?PI:0)+r(-1,1);
   leaf(x,y,a,sz*r(.45,1.2),wet?'#508332':'#166052',wet?'#173f36':'#022e42',true);
  }
 }
}
function branch(){
 // An old laurel branch with small fruits overhanging the valley
 let root='M-221 79 C140 119 155 19 382 67 C779 154 762 -94 1971 -392';
 path(root,null,'#182e2f',43);path(root,null,'#3f4933',31);path('M-548 151 Q-307 38 -164 88',null,'#263932',17);
 path('M-368 96Q-236 -12 -196 -37M-242 39Q-199 -27 -143 -11',null,'#425033',8);
 seed=611;
 for(let j=0;j<13;j++)leaf(r(-553,-487),r(124,159),r(.42,4.72),r(.74,1.79),'#91cb50','#165741',true);
 for(let j=0;j<7;j++)leaf(r(-231,-183),r(66,92),r(.55,2.83),r(.47,.85),'#8db548','#145349',true);

 for(let i=0;i<90;i++){
  let x=r(414,-189),y=77-37*exp(-pow((x-228)/142,2));
  dot(x,y+r(5,-9),r(3,19),r(4,11),i%3?'#667939':'#92b64c')
 }
 for(let j=0;j<16;j++){
  let x=r(124,388),y=65+12*sin(x/58),l=r(48,244);
  path('M'+x+' '+y+'q-21 '+(.46*l)+' 7 '+l,null,'#39583e',1.6);
  for(let k=0;k<7;k++)leaf(x-7,y+l*k/7,r(1.1,2.3),r(.12,.26),'#a4c957','#326a51')
 }
 for(let j=0;j<38;j++)leaf(-246+r(-67,31),r(-20,43),r(2.1,5.8),r(.45,1.38),'#85c257','#005849',true);
 for(let j=0;j<13;j++)leaf(r(243,319),48,r(-PI,0),r(.52,1.17),'#c5dc63','#12674d',true);
 for(let i=0;i<6;i++){
  let x=-197+sin(i*2.2)*54,y=-18+14*i;
  path('M-214 5L'+x+' '+y,null,'#994d39',2);
  dot(x,y,10,15,rad(x-5,y-6,20,'#afa9bf','#34395c','#0f2c3a'),.45*sin(i));
  dot(x-3,y-8,2,2,'#dffdf8aa')
 }
}
function cloudWisp(t){
 g.save();g.globalCompositeOperation='screen';
 for(let j=0;j<5;j++){
   g.save();g.translate(W*(.47+.49*cos(.12*t+j*1.67)),H*(.40+.06*sin(j*5+.21*t)+.023*j));
   g.scale(1,.20);halo(0,0,W*.44,'#daf9ff40');g.restore()
 }
 g.restore()
}
function bird(t){
 g.save();
 for(let j=0;j<2;j++){
  let z=27*sin(t*.75+j),d=335+z-j*43;
  path('M63 13 C111 51 80 149 204 178 Q'+d+' 217 '+(d+68)+' 313 Q'+(d+46)+' 212 229 169 C120 126 141 54 56 -7Z',lin(131,64,247,277,'#002538','#079077','#00c3a3','#065f81','#0a353f'),'#70eebb',1.05);
 }
 path('M-15 42 Q104 59 177 183 Q117 188 13 68Z','#002434');
 for(let j=0;j<4;j++)path('M'+(49+j*19)+' '+(89+j*21)+'q15 10 39 5',null,'#ebfbf6',6);
 branch();
 for(let j=0;j<5;j++){
  let a=(t*.32+j*.53)%1,x=150+j*35,y=79+(a**7)*700;
  dot(x,y,2.1+1.8*a,3+4*a,'#cff9fc95');dot(x+1,y+1,1,2,'#e5ffff')
 }
 path('M-13 39l-7 38m49-44l-5 39m-49-3l-12 13m61-12l-12 12m16-13l-2 14',null,'#523d2d',5);
 g.scale(1,1+.008*sin(2.7*t));
 path('M-59 -119 Q-89 -28 -40 37 Q-4 68 73 50 Q84 -96 -21 -129Z',lin(-39,-42,-3,65,'#701225','#c2162d','#fa3e28','#e41d33','#94213c'));
 path('M-61 -137 Q-98 -56 -42 -29 Q27 3 78 47 Q99 -70 0 -143Z',lin(0,-135,-66,-39,'#0d8262','#057465','#003d48','#0fa17a'));
 path('M-4 -84 C84 -81 71 17 126 79 Q30 63 -5 9 Q-31 -13 -4 -84Z',lin(86,-41,31,47,'#1a604f','#3a9e73','#023940','#041522'));
 for(let i=0;i<7;i++){
  g.save();g.translate(38-i*6,-59+i*5);g.rotate(.89+.044*i);
  path('M0 0 Q51 -3 133 4 Q50 32 0 13Z',lin(0,0,0,17,'#0d8882','#012131','#00413f'));
  g.restore()
 }
 seed=13;
 for(let i=0;i<126;i++){
  let x=r(-47,54),y=-80+(x+47)*.42+sin(i*4.56)*20;
  dot(x,y,4.5,r(9,22),['#5ed89799','#17a67ccc','#00645ba8','#3fc38070'][i%4],-.7)
 }
 g.save();g.translate(-30,-99);g.rotate(sin(t*.83)*.075+.12*cos(t*.55));
 dot(1,-8,52,49,rad(-15,-42,71,'#8fda51','#008d71','#00394a'));
 for(let i=0;i<95;i++){
  let a=r(PI*1.08,2*PI),x=41*cos(a),y=-12+37*sin(a);
  dot(x+4,y-3,2.8,r(7,23),['#caed6388','#76de5999','#13b57ca8','#48bf487d'][i%4],.9);
 }
 path('M-46 -13Q-69 -19 -78 -3Q-62 4 -43 3Z',lin(0,-15,0,5,'#ffe299','#fdc73e','#e79731'));
 path('M-45 -4L-75 -3',null,'#86611f',1.4);
 dot(-23,-16,10,10,'#013135');dot(-23,-16,8,8,'#071119');dot(-25,-19,2.5,2.5,'#fff');
 if(sin(t*1.86)>.997)dot(-23,-16,11,10,'#08775d');
 g.restore();g.restore()
}
function meadow(){
 fillSky('#70b3c3','#badbb0','#72b283','#215e47','#06353c');
 halo(W*.39,H*.19,H*.58,'#fffbd0ed');
 for(let i=0;i<150;i++){
  let x=r(-.21,1.22)*W,y=r(.14,1.13)*H;
  path('M'+x+' '+y+'q'+r(-87,87)+' 150 '+r(-150,150)+' '+H,null,'#65924438',r(4,42))
 }
 for(let i=0;i<17;i++){
  let x=r(-.2,1.2)*W,y=H*r(.16,.65),s=r(27,99);
  for(let j=0;j<9;j++){
   let a=j*tau/9;halo(x+cos(a)*s*.63,y+sin(a)*s*.63,s*.7,i%3?'#ff98aa82':'#fff7dd79')
  }
  halo(x,y,s*.57,'#ffdf5ac4');
 }
 for(let i=0;i<158;i++){
  let x=r(-.2,1.2)*W,y=r(0,1)*H,a=r(3,37);
  dot(x,y,a,a,rad(x,y,a,'#fdffcb33','#f5ffb726','#f6ffd74d','#f8ffcd00'))
 }
}
function flower(){
 path('M-34 -174Q79 -68 0 23',null,'#305737',8);
 seed=784;
 for(let j=0;j<16;j++){
  let a=j*tau/16;
  dot(39*cos(a),45+37*sin(a),37,12,lin(0,0,0,110,'#fcefea','#ff91b6','#f871b3','#faf3ff'),a);
 }
 dot(0,45,26,24,rad(-5,32,34,'#fff88a','#ffbd3e','#d67330'));
 for(let i=0;i<64;i++){
  let a=i*2.4,b=sqrt(i)*2.8;
  dot(cos(a)*b,45+sin(a)*b,1.8,1.6,i%2?'#ffef85':'#b05340')
 }
}
function dew(x,y,s,big,t){
 g.save();g.translate(x,y);g.scale(s,s);
 dot(0,133,152,24,'#24342040');
 dot(0,129,101,11,'#c3ff9f8c');
 const orb='M-152 36 C-175 -187 138 -211 154 10 Q161 136 35 135 Q-130 154 -152 36Z';
 let shape=path(orb,lin(31,-149,-11,140,'#e7faff','#8acaa5','#238966','#77bec4','#bdf4fc','#eaffbb'),'#e4ffff',2.6);
 g.save();g.clip(shape);
 for(let j=0;j<14;j++){
  halo(sin(9*j)*108,cos(j*3.27)*108,19+j%7*5,j%2?'#85f0c089':'#edffe452')
 }
 if(big){g.save();g.translate(17+4*sin(t*.78),-10);g.rotate(-.31);g.scale(1.24,1.24);flower();g.restore()}
 path(orb,rad(-2,-2,157,'#ffffff00','#ffffff00','#daffff13','#00344955','#e9ffffaa'));
 dot(-41,-87,70,30,lin(-43,-113,-41,-66,'#faffffd9','#daffff00'),-.33);
 dot(68,94,60,12,'#edffffa6',-.49);
 dot(109,46,21,5,'#ffffffd1',-1.04);
 path('M-133 27Q-127 108 -47 118',null,'#effffec8',3.3);
 g.restore();
 halo(-82,-102,27,'#ffffffee');
 dot(-82,-102,8,6,'#fff',-.42);
 g.restore()
}
function bug(t){
 g.save();g.translate(-196+9*sin(.85*t),86);g.rotate(-.072);g.scale(1.1,1.1);
 dot(0,43,92,7,'#04243066');
 for(let j=0;j<3;j++){
  let x=-34+j*32,n=8*sin(.85*t+PI*j);
  path('M'+x+' 12l'+(-19+j*24)+' -8 l'+(n-11)+' 37h12',null,'#11212c',4);
 }
 dot(55,5,26,21,'#0a1e27',.3);
 dot(40,0,33,28,lin(0,-26,0,10,'#47777a','#0b1d28'));
 dot(55,-7,9,12,'#fff7e6',-.66);
 dot(70,3,6,6,'#000910');dot(72,0,2,2,'#fff');
 path('M66 -6q13 '+(-29+7*cos(3*t))+' 37 -25M69 -2q18 -17 33 -13',null,'#102930',2.5);
 path('M-89 15C-86 -45 16 -98 43 -3Q-2 51 -89 15',rad(-7,-39,76,'#ffbb8a','#ff493b','#cd1435','#6b0f21'),'#341d1b',2);
 for(let [x,y,s] of [[-62,1,11],[-23,9,13],[17,-9,10],[-24,-37,9],[-48,-22,8]])dot(x,y,s,s*(y<-20?.55:1),'#12172b',-.25);
 dot(-15,-33,31,10,lin(0,-45,0,-21,'#fffed48e','#fff3ce00'),-.18);
 g.restore()
}
function leafscape(t){
 g.save();g.rotate(-.055);
 path('M-2281 509 Q-602 122 85 119 Q751 107 1616 36 Q78 920 -2281 509',lin(0,98,0,393,'#deff8e','#86c24c','#297142','#064444'));
 seed=515145;
 for(let i=0;i<181;i++){
  let x=r(-955,1316),y=125+.000133*min(x,0)**2-.018*x;
  path('M'+x+' '+y+'q90 23 290 126',null,'#cfff8c44',r(.35,1.8))
 }
 for(let i=0;i<240;i++){
  let x=r(-795,855),y=147+.000133*min(x,0)**2-.03*x+r(0,120);
  dot(x,y,r(1,4),r(1,2),'#d8ffb749')
 }
 for(let [x,y,s] of [[-450,110,.34],[-366,131,.12],[-70,107,.135],[-39,119,.047],[315,79,.22],[381,92,.105],[430,35,.49]]){
   dew(x,y,s,false,t)
 }
 dew(123,-12,1,true,t);bug(t);g.restore()
}
function particles(t){
 seed=3722;let forest=habitat===1,pollen=habitat===3;
 for(let j=0;j<170;j++){
  let u=(random()+t*r(.001,.006))%1,v=(2+random()+t*r(.001,.02)*(forest||pollen?1:-1))%1;
  if(v<0)v+=1;
  let x=u*W+7*sin(t+3*j),y=v*H,s=r(.4,1.75),q=r(.05,.68);
  if(forest){dot(x,y,.51*s,2.3*s,'#ffffff56',.17);continue}
  g.globalAlpha=q;dot(x,y,s,s,pollen?'#fff5a8':'#dbffff');
  if(j%20===0)halo(x,y,7*s,pollen?'#fff8b299':'#c8ffffaa')
 }
 g.globalAlpha=1
}
function shimmer(t){
 g.save();g.globalCompositeOperation='screen';
 for(let j=0;j<9;j++){
  let x=W*(.45+.19*sin(j*3+t*.22)),dx=W*.29*sin(j*3+t*.22);
  let y=habitat===2?H*.12:0;
  path('M'+x+' '+y+' l'+(.009*W)+' 0 L'+(x+dx+.08*W)+' '+(.75*H)+' h'+(-.11*W)+' Z',lin(0,y,0,H*.61,'#f0fffe0f','#a4f5ff00'))
 }
 if(habitat===0)for(let i=0;i<94;i++){
  let x=W*(.45+.43*sin(i*55.7)),y=H*(.068+sin(t*.67+i*.62)*.013+.049*cos(i*3.642));
  g.globalAlpha=.18+.15*cos(t*2+i);
  dot(x,y,1+.009*W*(1+sin(t+i)),.5+.4*(1+sin(t+i)),'#eeffff',.09*sin(i))
 }
 g.restore()
}
function paint(t,z,cx,cy){
 g=screenCtx;g.setTransform(D,0,0,D,0,0);
 g.save();g.translate(W*.5,H*.5);g.scale(1+(z-1)*.20,1+(z-1)*.20);
 g.drawImage(back,-.70*W-cx*.12,-.70*H-cy*.12,W*1.4,H*1.4);g.restore();
 if(habitat===0||habitat===2)shimmer(t);
 if(habitat===1)cloudWisp(t);
 g.save();g.translate(originX,originY);g.scale(z,z);g.translate(-cx,-cy);g.scale(S,S);
 g.lineCap='round';g.lineJoin='round';
 switch(habitat){
  case 0: whale(t,false);whale(t,true);break;
  case 1: bird(t);break;
  case 2: iceLife(t);break;
  case 3: leafscape(t);break;
 }
 g.restore();
 if(flora)g.drawImage(flora,-.2*W-cx*.29,-.2*H-cy*.26,W*1.4,H*1.4);
 particles(t)
}
