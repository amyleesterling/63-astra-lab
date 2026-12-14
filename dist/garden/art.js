'use strict';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function dice(seed){let x=seed|0;return ()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296)}
const circle=(x,y,r,f,other='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${other}/>`;
const oval=(x,y,w,h,f,other='')=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${f}" ${other}/>`;
const path=(d,f,other='')=>`<path d="${d}" fill="${f}" ${other}/>`;
const line=(d,c,w)=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const group=(x,y,s,body,c='')=>`<g transform="translate(${x},${y}) scale(${s})">${c?'<g class="'+c+'">'+body+'</g>':body}</g>`;
const svg=(body,view='0 0 300 300',other='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" aria-hidden="true" ${other}>${body}</svg>`;
const grad=name=>'url(#gg'+name+')';
const colors=[['#ff97c5','#e8327b','#ffe799'],['#ffe99e','#f79835','#fefbf0'],['#dcbaff','#8359d3','#ffeaa7'],['#a2ffff','#218bad','#fdfbd8'],['#f8f5ff','#b7a2fa','#ffbc3d'],['#ffa897','#fb526d','#fff5bb']];
function definitions(){
 const stops=a=>a.map((f,i)=>`<stop offset="${i/(a.length-1)}" stop-color="${f}"/>`).join('');
 const gradients={sky:['#87d4fa','#cdf4f9','#fff5c9','#9beac9'],grass:['#bcf17e','#69cf83','#1f9e79'],hill:['#bcee87','#61c887'],mountain:['#a1cede','#87bcd0'],water:['#9aebea','#4fcdd7','#359fc3'],crown:['#8be895','#319d80','#237877'],leaf:['#9ce866','#259d68'],twig:['#be806e','#815171'],shade:['#337569','#18486a'],bark:['#c98c68','#714767'],berry:['#fa92ac','#bf387c'],petal:['#fff1ef','#fca4cc'],roof:['#ff9d81','#ed5770','#ab3e6e'],purple:['#9e82f9','#7448bf'],skin:['#d6b4ff','#a981f0','#825ddd'],snout:['#fbcced','#e19bda'],wings:['#ffa3c9','#ed70bb','#af52c6'],tummy:['#fff9d0','#ffb78b'],cloud:['#ffffff','#e8f5ff','#b2c8f1'],shell:['#ffcb9d','#fb7391','#c24973'],bun:['#ffe7a1','#f3b269','#c87242'],gold:['#ffef90','#ffaa26'],book:['#8874ed','#5642a0']};
 return '<defs>'+Object.entries(gradients).map(([id,a])=>`<linearGradient id="gg${id}" x1="25%" x2="45%" y1="0%" y2="100%">${stops(a)}</linearGradient>`).join('')+
 '<radialGradient id="gghalo"><stop stop-color="#fffbc4"/><stop offset=".34" stop-color="#fff3af" stop-opacity=".8"/><stop offset="1" stop-color="#ffffda" stop-opacity="0"/></radialGradient></defs>'
}
const sparkle=(x,y,s,c='#fffde0')=>group(x,y,s,path('M0 -16 Q1 -1 12 0 Q1 1 0 16 Q-1 1 -12 0 Q-1 -1 0 -16',c));
function blossom(x,y,r,i=0,n=6,tilt=0){let [a,b,c]=colors[i%colors.length];return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${r/20})">`+
repeat(n,j=>`<g transform="rotate(${j*360/n})">`+oval(0,-10,8,12,b)+oval(-1,-12,7,10,a)+oval(-3,-15,2,3,'#ffffff66')+'</g>')+circle(0,0,8,c)+circle(-2,-2,3.5,'#ffffff96')+'</g>'}
function leaf(x,y,r,deg,f=grad('leaf')){return `<g transform="translate(${x},${y}) rotate(${deg}) scale(${r})">`+path('M0 0 Q-22 -22 3 -49 Q26 -22 0 0',f)+line('M0 -2 L2 -35','#edffb355',2)+'</g>'}
function puff(x,y,s,f='#ffffffac'){return group(x,y,s,path('M-110 0Q-110 -18 -76 -18Q-52 -52 -24 -34C-14 -93 58 -87 65 -34Q96 -35 96 -12Q128 -12 128 0Z',f))}
function willow(x,y,s,variant=0){
 const palette=[['#288e76','#39b87e','#8ddf76'],['#118786','#29a895','#66d5ac'],['#329288','#47c18c','#b2dc60'],['#4a81a2','#59acac','#9bd8ac']][variant%4],r=dice(217+variant);
 return group(x,y,s,oval(0,0,45,10,'#2460592b')+oval(0,-85,42,62,palette[0])+repeat(15,i=>circle((r()-.5)*63,-59-i*5,16+r()*17,palette[i>10?2:i>5?1:0]))+path('M-6 0L-3 -47 -24 -74 -2 -56 2 -111 6 -73 26 -93 6 -64 9 0', '#614e69')+repeat(6,i=>oval((r()-.5)*62,-112-i*6,5,7,'#f2fbb144')))
}
function cluster(x,y,s,kind){
 let r=dice(x+y),palette=[['#17786e','#25a075','#71da87','#bbef77'],['#7b4687','#d0639c','#fc98bf','#ffd7df'],['#124963','#136771','#279d7d','#83d387']][kind];
 return group(x,y,s,oval(0,0,112,82,palette[0])+repeat(24,i=>{let u=(r()-.5)*200;let v=Math.abs(u)*.32-i*4.2;let radius=r()*29+24;return circle(u,v,radius,palette[i<6?0:i<14?1:2])+oval(u-radius*.22,v-radius*.57,radius*.43,radius*.21,palette[3],'opacity=".7"')})+repeat(30,i=>circle((r()-.5)*204,-r()*103,3+r()*6,palette[3], 'opacity=".68"')))
}
function gardenSky(n){
 const r=dice(165+n*3331),flip=n%2;
 let art=definitions()+path('M0 0H1580V900H0Z',grad('sky'));
 art+=circle(448,251,260,grad('halo'))+circle(448,251,74,'#fff9ce')+circle(439,244,65,'#fffdea');
 art+=puff(265,250,1.28)+puff(495,315,.84)+puff(1119,220,1.12)+puff(1299,267,.73);
 art+=repeat(7,i=>group(904+r()*202,190+r()*105,.42+r()*.5,line('M-17 -4Q-2 -7 0 3Q5 -7 17 -3','#5c8cad',3)));
 art+=path('M0 396 Q120 218 325 380L441 299Q457 278 480 290L586 357L664 297Q694 266 722 299L792 343L904 263Q944 224 977 256L1116 351Q1200 247 1360 287L1580 204V566H0Z',grad('mountain'));
 art+=path('M869 288L905 262Q944 223 977 256L1057 311 981 286 960 301 932 273 900 296Z M415 318L441 299Q457 278 480 290L535 326 476 311 460 320 447 309Z M644 313L664 297Q694 266 722 299L759 321 714 312 692 318 675 308Z','#e2f3f8');
 art+=path('M0 425Q281 282 618 393Q790 424 930 353Q1229 250 1580 388V560H0Z','#78c7b5');
 art+=repeat(48,i=>{let x=i*35;return willow(x,428+Math.sin(i*.4)*16,r()*.45+.25,3)});
 art+=path('M0 365Q196 326 584 416Q833 472 1164 381Q1438 302 1580 379V545H0Z',grad('hill'));
 art+=path('M0 412Q245 327 516 389Q765 460 933 481L1012 531H0Z','#7fcc83');
 art+=path('M343 483Q683 411 950 445Q1160 403 1580 420V714H0V558Q269 545 343 483',grad('water'));
 art+=repeat(57,()=>{let x=r()*1510,y=453+r()*155,w=r()*71+16;return oval(x,y,w,1+r()*3,'#d4fcf98f')});
 art+=path('M0 396Q243 303 544 446Q660 502 479 510Q392 510 417 538L0 550Z','#48b77f');
 art+=repeat(10,i=>willow(50+i*49,442+r()*39, r()*.51+.5,i));
 art+=path('M1580 393Q1383 327 1168 430Q1128 464 1050 480Q984 500 1112 511L1580 552Z','#74c680');
 art+=repeat(10,i=>willow(1152+i*45,457+r()*43,r()*.42+.8,1));
 art+=path('M1435 481C1107 440 1096 547 900 532Q814 535 865 553Q1036 546 1580 572L1580 491Z','#a3dc78');
 art+=path('M0 463Q329 442 573 523C722 571 801 560 1089 519Q1396 451 1580 486L1580 900H0Z',grad('grass'));
 art+=path('M1180 470C1190 532 874 543 942 583C1041 642 825 633 734 715Q670 775 1018 900H1211C658 674 1377 645 1032 576Q971 561 1112 546Q1204 533 1241 478Z','#e8d796');
 art+=path('M1192 470C1190 532 898 543 966 583C1061 642 855 633 767 716Q690 775 1058 900H1173C642 677 1342 645 1017 576Q962 561 1105 546Q1199 533 1235 478Z','#f5e3a7');
 art+=repeat(23,i=>{let x=r()*1570,y=530+r()*345;return oval(x,y,r()*92+8,r()*6+3,'#f6ffab2d')});
 art+=repeat(267,i=>{let x=r()*1580,y=525+r()*368;if(x>706&&x<1110)return '';let s=r()*.7+.22;return group(x,y,s,path('M-14 -13 Q-9 -12 -3 -4 L-4 -18Q5 -7 3 0 Q9 -8 15 -7L7 4H-5Z',i%2?'#10856352':'#ffffab61'))});
 art+=repeat(81,i=>{let x=r()*1580,y=525+r()*300;if(x>711&&x<1110)return '';return blossom(x,y,3+r()*6,[1,4,4,1,0][i%5],5,r()*37)});
 art+=path('M-35 -20H159Q206 174 124 344Q72 504 268 544L-35 623Z',grad('bark'));
 art+=path('M95 364Q98 291 157 234Q219 209 288 233Q220 201 193 202Q268 146 317 49Q211 185 103 190Z',grad('bark'));
 art+=line('M75 113Q96 221 74 292T105 521','#64496855',18);
 for(const [x,y,s] of [[41,241,1.4],[95,160,1.37],[232,118,1.25],[310,41,1],[74,28,1.4],[1533,283,1.22],[1440,163,1.1],[1374,50,1.25],[1289,15,.9],[1552,62,1.35]])art+=cluster(x,y,s,flip?1:0);
 art+=repeat(38,i=>{let x=i<19?r()*346:1580-r()*260;return blossom(x,r()*136,7+r()*11,flip?4:i%2?1:0,5,19*i)});
 art+=repeat(5,i=>cluster([40,155,1570,1430,1400][i],[522,532,515,527,580][i],[.78,.56,1.36,.65,.39][i],0));
 art+=repeat(10,i=>cluster([0,95,292,490,644,928,1115,1282,1437,1560][i],[789,865,916,972,994,990,945,930,902,758][i],1+r()*.41,2));
 art+=repeat(92,i=>{let x=r()*1580,y=811+r()*114+Math.sin(x/1580*Math.PI)*68;if(x<130||x>1470)y-=128;return leaf(x,y,1+r(),r()*140-70,['#2a9c7f','#51bd78','#236b6d','#80ce70'][i%4])+(i%3?'':blossom(x,y-45,10+r()*19,i%5,6,r()*67))});
 art+=repeat(26,i=>{let x=i<13?r()*470:1580-r()*425,y=242+r()*486;return `<g class="shine" style="animation-delay:-${r()*3}s">${sparkle(x,y,.3+r()*.5)}</g>`});
 return svg(art,'0 0 1580 900','preserveAspectRatio="none"');
}
function face(x,y,s,happy=false){return group(x,y,s,
 oval(-43,14,12,7,'#fb709791')+oval(43,14,12,7,'#fb709791')+'<g class="blink">'+[-29,29].map(i=>oval(i,0,8.5,12,'#38264f')+circle(i-1.7,-4,3.5,'white')+circle(i+2,4,1.5,'#fff')).join('')+'</g>'+(happy?path('M-12 8 Q-1 12 12 7C8 32 -10 31 -12 8','#582955')+path('M-7 18Q-1 13 7 18Q0 30 -7 18','#ff9084'):line('M-9 10Q-1 20 9 10','#492c51',3.4)))}
function dragon(express=0){
 let a=oval(146,267,127,16,'#18587935')+path('M116 223C67 256 24 239 32 187Q-6 202 14 244Q36 284 130 266',grad('skin'))+path('M30 216 Q-2 196 12 167Q31 176 30 197Q47 173 52 185Q62 209 30 216',grad('wings'))+oval(22,234,5,8,'#d9abff');
 a+=path('M97 217Q40 177 47 125Q91 127 132 188L128 225Z',grad('purple'))+path('M53 138Q83 140 110 180Q82 164 71 184L57 170Z',grad('wings'));
 a+=path('M209 179Q247 121 276 141Q249 174 259 204Q236 196 227 225L192 213Z',grad('purple'))+path('M215 183Q243 143 264 147Q244 165 249 194Q233 189 224 208Z',grad('wings'));
 a+=path('M108 153C80 181 73 225 93 249C108 276 208 276 223 241Q245 192 186 145Z',grad('skin'));
 a+=oval(158,215,48,51,grad('tummy'))+line('M124 207Q157 216 190 207M124 223Q157 234 190 223M136 241Q158 249 181 241','#ffc17e',3.5);
 for(let i of [98,210]){a+=oval(i,248,32,22,grad('skin'))+oval(i-3,252,19,15,'#eaaacb')+repeat(3,j=>circle(i-13+10*j,244+Math.abs(j-1)*4,3.4,'#fff2ce'))}
 a+=path('M109 178Q78 193 101 225Q115 233 129 218Q139 206 121 182',grad('skin'))+path('M201 179Q242 198 214 226Q194 232 187 212Z',grad('skin'));
 let head=path('M91 101Q42 109 32 59Q79 53 96 77',grad('purple'))+path('M87 91Q55 99 40 67Q74 66 87 91',grad('snout'))+path('M218 97Q270 106 276 54Q226 50 210 73',grad('purple'))+path('M222 86Q247 94 268 61Q233 63 222 86',grad('snout'));
 head+=path('M96 64Q63 43 80 10Q97 40 127 46',grad('gold'))+path('M188 50Q218 39 224 9Q244 41 211 67',grad('gold'))+line('M87 37L91 44M215 43L221 35','#fff5ad',6);
 head+=path('M133 45Q136 17 161 10L165 34Q183 14 199 30L177 52Z',grad('wings'))+path('M64 114C58 2 240 4 244 105C262 173 208 183 152 181Q48 181 64 114',grad('skin'));
 head+=oval(129,61,7,5,'#ebceff')+oval(146,53,5,4,'#ebceff')+oval(147,70,4,3,'#ebceff')+line('M86 88Q98 80 106 84M199 81Q207 77 219 85','#8961c5',4.5);
 head+='<g class="blink">'+[105,206].map(x=>oval(x,112,17.5,21,'#51317d')+oval(x,109,17,19,'#372250')+oval(x-5,102,6,7,'#fff')+circle(x+6,115,3.5,'#d8f4ff')).join('')+'</g>';
 head+=oval(86,137,13,7,'#f992b9')+oval(223,137,13,7,'#f992b9')+oval(155,148,55,31,grad('snout'))+oval(138,134,4.5,3.5,'#98529a')+oval(171,134,4.5,3.5,'#98529a');
 head+=express%2?path('M131 147Q151 156 180 146Q156 190 131 147','#5d2757')+path('M144 161Q155 154 168 161Q155 174 144 161','#f978a1'):line('M132 148Q154 165 180 147','#753c75',4);
 head+=path('M169 154L171 163L178 150Z','#fffcec');
 if(express>1)head+=blossom(216,61,20,express%6,6,13);
 return a+'<g class="bob">'+head+'</g>';
}
function snail(expr=0){
 let a=oval(150,239,132,18,'#18587935');
 a+=path('M22 218Q123 231 159 177Q177 133 211 139Q258 149 249 211Q284 235 238 241H76Q35 239 22 218',grad('tummy'));
 a+=circle(113,153,81,'#b84d83')+circle(111,148,78,grad('shell'))+line('M158 201C88 258 5 158 77 106C140 60 200 154 138 176Q86 195 98 146Q105 132 125 143','#ffea9d',11)+line('M55 118Q63 104 75 98','#fff4cb',9);
 a+=line('M202 148Q201 100 185 81M240 143Q243 94 259 86','#e6a362',9)+circle(185,81,13,grad('tummy'))+circle(259,86,13,grad('tummy'));
 a+=oval(221,155,60,51,grad('tummy'))+face(221,150,.93,expr%2);
 a+=group(41,182,.94,path('M0 0H83V51H0Z','#fff7ce')+line('M0 0L42 29 83 0','#ddb795',3)+circle(42,29,9,'#e45177'));
 if(expr>1)a+=blossom(101,71,26,0,5,17);
 return a
}
function cloud(expr=0){
 let a=repeat(6,i=>group(60+i*36,215+i%2*24,.75,path('M0 -20Q-25 11 0 11Q25 11 0 -20',expr>1?colors[i][0]:'#62b5ea'),'fly'));
 return a+'<g class="bob">'+path('M63 196C-8 184 14 95 72 111C64 34 149 5 187 70Q250 50 254 127C303 123 300 196 244 196Z',grad('cloud'))+face(144,137,1.5,expr%2)+line('M91 95Q93 72 118 63','#ffffff',8)+path('M199 43L229 32 248 81Q225 109 246 126Q253 151 227 153Q184 140 214 84Z','#ed5785')+line('M202 51L231 42M207 62L235 53','#ffe29c',6)+'</g>'
}
function bun(expr=0){
 let a=oval(145,249,128,15,'#18587935')+line('M200 218 Q280 233 265 173Q258 150 244 169','#bf793f',22)+line('M201 214 Q277 226 262 172','#ffca78',14);
 a+=oval(161,200,79,51,grad('bun'))+oval(201,231,32,20,'#edb56c')+oval(103,235,25,16,'#fff5c5');
 a+=path('M57 110Q48 16 97 46L122 71Q158 61 181 73Q235 14 234 76L229 117C270 228 31 254 57 110',grad('bun'));
 a+=path('M69 99L74 57 105 83ZM198 87L225 55 219 102Z','#f68882')+oval(142,160,61,40,'#fff3c6')+face(141,135,1.37,expr%2);
 a+=line('M94 89L107 111M122 80L134 102M152 80L163 98','#ce8153',9)+line('M88 148L45 139M87 157L36 163M197 150L244 142M198 161L250 168','#b36953',3);
 if(expr>1)a+=blossom(199,89,19,3,5,30);
 return a;
}
function star(expr=0){
 let a=circle(150,150,147,grad('halo'))+path('M133 44Q151 2 172 48L199 95 251 104Q292 111 262 144L222 185 229 243Q231 280 192 259L147 234 89 262Q56 272 64 235L77 179 36 134Q13 107 46 100L104 95Z',grad('gold'))+line('M136 67L119 108 74 117','#ffffca',8)+face(149,146,1.43,expr%2);
 return a+sparkle(251,61,1.33)+sparkle(56,206,.8)+sparkle(242,227,.61);
}
function cottage(){
 return oval(150,266,140,24,'#24675240')+path('M184 125L193 35H230L240 125',grad('twig'))+path('M184 27H235V49H184Z','#945272')+
 path('M54 124Q30 197 55 250Q150 281 252 248Q263 168 244 117',grad('tummy'))+path('M51 123Q37 167 50 174Q77 193 100 164Q133 188 160 162Q195 194 220 167Q247 176 254 163L249 136','#d48d7291')+
 path('M12 119C41 75 93 92 125 31Q145 5 159 22Q206 88 264 92Q313 111 280 150Q253 180 218 147Q187 182 148 148Q119 186 78 145Q1 183 12 119',grad('roof'))+
 oval(91,102,21,13,'#ffe1c0')+oval(178,87,17,11,'#ffe1c0')+oval(229,119,24,12,'#ffe1c0')+circle(143,60,9,'#ffe1c0')+oval(42,129,12,8,'#ffe1c0')+
 path('M105 267V212C106 160 189 160 191 212V267Z','#92567a')+path('M115 267V214C116 173 180 173 180 214V267Z',grad('book'))+circle(166,235,6,'#ffdc68')+
 [78,220].map(x=>circle(x,202,22,'#a05b62')+circle(x,202,17,'#6993bf')+line(`M${x} 185V220M${x-18} 202H${x+18}`,'#fff4cf',4)).join('')+oval(149,265,54,7,'#f6e2ae')+blossom(69,240,24,4)+blossom(39,244,17,0)+blossom(220,247,21,0)+blossom(247,237,16,1);
}
function flower(seed,k){
 const r=dice(seed+5901),phase=seed%3,x=[55,65,44][phase],y=40+r()*8;
 return oval(56,134,36,8,'#13345938')+line(`M56 132 Q${x+(phase-1)*26} 89 ${x} ${y}`,'#318158',7)+
 leaf(56,121,1,-50)+leaf(57,111,.96,61)+blossom(x,y,34,k,phase+5,seed*47%360)+sparkle(13,21,.61)+sparkle(92,59,.42)
}
function butterfly(k){return path('M32 34C27 -13 -22 7 17 35C1 56 33 67 32 34',colors[k][0])+path('M32 34C37 -13 86 7 47 35C63 56 31 67 32 34',colors[k][1])+line('M32 27V45','#72409d',5)+circle(16,22,5,'#fffdcb')+circle(48,22,5,'#fffdcb')}
const chars=[dragon,snail,cloud,bun,star];
