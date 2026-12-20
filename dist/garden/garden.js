'use strict';
const $=id=>document.getElementById(id);
const FAMILY='lumi.letters.v1',KEY='lumi.garden.v1',readers=['Sophia','Cora'];
const letterBooks={atom:'The Atom Who Had Been Almost Everything',yesterday:'Where Does Yesterday Go?',moon:'The Moon Is Falling and Has Been for Quite Some Time',water:'A Brief History of the Water in Your Bathtub',eyes:'The Universe Grew Eyes So It Could Look at Itself'};
const fresh=()=>({seeds:[],visits:0,pet:'',last:0,places:{}});
let state={active:'Sophia',Sophia:fresh(),Cora:fresh(),letters:[]},durable=true,meadow=0,scene='',noticeTimeout,run=null;
const nameOf=()=>state.active;
const me=()=>state[nameOf()];
const motion=()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=t=>String(t).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));durable=true}catch{durable=false}
 $('save').textContent=durable?'Saved in this browser':'This visit only · saving unavailable'}
function load(){try{let old=JSON.parse(localStorage.getItem(KEY));if(old&&readers.includes(old.active)&&readers.every(a=>Array.isArray(old[a]?.seeds))&&Array.isArray(old.letters)){state=old;for(const name of readers)if(!state[name].places||typeof state[name].places!=='object')state[name].places={};}}catch{durable=false}}
function getLetters(){
 let seen=[];
 try{seen=JSON.parse(localStorage.getItem(FAMILY)||'[]')}catch{return false}
 if(!Array.isArray(seen))return false;
 let change=false;
 for(const id of seen)if(Object.keys(letterBooks).includes(id)&&!state.letters.some(s=>s.letter===id)){
 state.letters.push({letter:id,title:letterBooks[id],book:-2,pick:0,color:(Object.keys(letterBooks).indexOf(id)+1)%6,stamp:Date.now()});change=true}
 if(change)save();return change;
}
function seeds(){return [...me().seeds,...state.letters].sort((a,b)=>a.stamp-b.stamp)}
const spots=[[800,626],[656,661],[935,679],[498,637],[1089,617],[350,694],[1253,688],[202,620],[1398,609]];
const endMeadow=()=>Math.max(0,Math.ceil(seeds().length/spots.length)-1);
function notify(t){clearTimeout(noticeTimeout);$('notice').textContent=t;noticeTimeout=setTimeout(()=>$('notice').textContent='',3800)}
function hit(id,x,y,w,h,body,label,title=''){
 return `<button id="${id}" class="hit" aria-label="${esc(label)}" style="left:${x/15.8}%;top:${y/9}%;width:${w/15.8}%;height:${h/9}%">${body}${title?'<span class="tag">'+title+'</span>':''}</button>`
}
function pan(x,anim=true){
 const view=$('view');
 view.scrollTo({left:x*$('land').clientWidth/1580-view.clientWidth/2,behavior:anim&&motion()?'smooth':'instant'});
 $('hints').hidden=view.scrollWidth<=view.clientWidth+5
}
function render(highlight=false){
 const selected=nameOf(),data=me(),list=seeds(),N=list.length,q=spots.length;
 meadow=Math.min(endMeadow(),Math.max(0,meadow));
 $('reader').innerHTML=`<span class="avatar ${selected==='Cora'?'coral':''}">${selected[0]}</span>${selected} <span aria-hidden="true">⌄</span>`;
 $('count').textContent=N?`${selected}’s garden · ${N} flower${N===1?'':'s'}`:'Finish a book to grow a flower.';
 $('paths').hidden=endMeadow()===0;$('prev').disabled=meadow===0;$('next').disabled=meadow===endMeadow();$('meadow').textContent='Meadow '+(meadow+1)+' of '+(endMeadow()+1);
 let image=gardenSky(meadow);
 image+=hit('cottage',1200,383,288,294,svg(cottage()),'Open the book cottage','Book cottage');
 const sea=sockValid(data.places.socks)?data.places.socks:{code:[],pick:null};
 image+=hit('sockPort',131,332,197,142,svg(sockPort(sea),'0 -30 420 260'),'Visit the Sea of Misplaced Socks',sea.pick===null?'Sock Sea':sea.pick?'Button ferry':'Twin beacons');
 const rain=data.places?.raincloud;
 image+=hit('raincloud',1070,207,336,206,svg(cloudLandmark(rain?.pick)),'Visit the library inside the raincloud',rain?'Cloud library · changed':'Cloud library');
 const glass=glassValid(data.places.glass)?data.places.glass:{pick:null,dyes:[]};
 image+=hit('glass',834,256,142,130,svg(glassLandmark(glass),'48 0 204 200'),'Visit Pipkin on Glasshouse Hill',glass.pick===null?'Glasshouse Hill':glass.pick?'Walking house':'Fog windows');
 const pier=data.places?.harbor;
 image+=hit('pier',523,199,230,143,svg(harborLandmark(pier?.pick),'0 0 300 180'),'Visit Teacup Harbor',pier?(pier.pick?'Singing boats':'Singing stars'):'Where Ding Went');
 const birthday=data.places?.birthday;
 image+=hit('birthday',330,345,278,210,svg(birthdayLandmark(birthday?.pick),'0 0 300 180'),'Visit the birthday clearing',birthday?'Birthday clearing · changed':'An egg’s birthday');
 const ticket=data.places.night;
 if(nightValid(ticket)&&ticket.p===9)image+=hit('station',180,482,154,122,nightArt(ticket,true).replaceAll("nightBlueMini","nightBlueStation"),'Thimble Station · '+(ticket.pick?sounds[ticket.sound]:lights[ticket.light]),'Thimble Station');
 const seat=data.places.reunion;
 image+=hit('reunion',997,510,144,112,supperLandmark(seat),'Visit the Midnight Pear Tree',reunionValid(seat)?seat.pick?'Pear chair':'Fig’s swing':'Reunion');
 image+=hit('fig',707,427,304,304,svg(dragon(data.visits?(1+data.visits%4):1)),'Visit Fig the dragon',data.visits?'Fig':'Hello, '+selected+'!');
 const friends=[[0,0],[366,474],[941,347],[1390,502],[233,270]];
 for(let i=1;i<=4;i++)if(data.seeds.some(s=>s.book===i)){
 let [x,y]=friends[i];image+=hit('friend'+i,x,y,174,174,svg(chars[i](2+i%2)),tales[i].friend+' remembers your story')
 }
 for(let i=0;i<3;i++){let x=[521,895,1324][i],y=[352,484,312][i];
 image+=hit('fly'+i,x,y,72,72,svg('<g class="fly">'+butterfly((i+meadow)%6)+'</g>','-4 -5 72 72'),'Catch a butterfly')}
 let patch=list.slice(meadow*q,(meadow+1)*q);
 patch.forEach((s,i)=>{
 let [x,y]=spots[i],uid=i+meadow*q;
 image+=hit('bloom'+i,x,y,110,142,svg('<g class="'+(highlight&&uid===N-1?'new':'sway')+'">'+flower(uid+12,s.color)+'</g>','0 0 110 142'),s.title)
 });
 if(!N)image+=hit('seed',813,624,126,126,svg(oval(60,100,44,11,'#20735146')+leaf(61,89,.94,-42)+leaf(61,88,1.15,51)+path('M24 66H98L89 104Q60 117 33 104Z',grad('roof'))+line('M23 69H98','#ffac88',13)+sparkle(61,89,.7)+sparkle(34,21,.64),'0 0 120 120'),'Plant a story');
 $('land').innerHTML=image;
 if($('station'))$('station').onclick=()=>openNight();
 $('reunion').onclick=()=>openReunion();
 $('sockPort').onclick=()=>openSocks();
 $('glass').onclick=()=>openGlass();$('pier').onclick=()=>openHarbor();$('fig').onclick=talk;$('cottage').onclick=books;$('raincloud').onclick=cloudLibrary;$('birthday').onclick=birthdayParty;if($('seed'))$('seed').onclick=books;
 patch.forEach((s,i)=>$('bloom'+i).onclick=()=>bloom(s));
 for(let i=1;i<=4;i++)if($('friend'+i))$('friend'+i).onclick=()=>bloom(data.seeds.slice().reverse().find(s=>s.book===i));
 for(let i=0;i<3;i++)$('fly'+i).onclick=()=>{
 let b=$('fly'+i);b.style.transition='top 1s, left 1.2s';b.style.left=Math.max(4,Math.min(94,parseFloat(b.style.left)+Math.random()*22-11))+'%';b.style.top=(33+Math.random()*21)+'%';
 notify(['This butterfly collects commas.','You found the keeper of lost bookmarks!','A page fluttered away and grew wings.'][i])
 }
}
function show(html,reading=false,focus=''){
 quietCups();
 const modal=$('modal');modal.className=reading?'reading':'';$('page').innerHTML=html;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
 let dest=(focus&&$(focus))||$('modalTitle');if(dest){dest.setAttribute('tabindex','-1');dest.focus({preventScroll:true})}
}
function hide(){quietCups();$('modal').close();run=null}
function btn(id,label,c=''){return `<button class="pill ${c}" id="${id}">${label}</button>`}
function mini(fig){return svg(fig,'0 0 300 300','class="mini"')}
function profiles(){
 show('<h2 id="modalTitle">Whose garden?</h2><p>Your flowers and Fig’s memories stay with your name. The family shares flowers from Letters From the Universe.</p><div class="list">'+readers.map((n,i)=>`<button id="choose${i}" aria-pressed="${nameOf()===n}"><span class="avatar ${i?'coral':''}">${n[0]}</span>${n}<small>${state[n].seeds.length+state.letters.length} grown</small></button>`).join('')+'</div>');
 readers.forEach((n,i)=>$('choose'+i).onclick=()=>{state.active=n;meadow=endMeadow();save();hide();render();pan(763,false)});
}
function talk(){
 let f=me(),before=f.visits++,last=f.last;f.last=Date.now();save();render();
 const days=Math.floor((f.last-last)/86400000),friend=f.seeds.slice().reverse().find(s=>s.fact);
 const pier=f.places?.harbor;
 const place=[f.places?.socks,f.places?.glass,pier,f.places?.birthday,f.places?.raincloud,f.places?.reunion,f.places?.night].filter(Boolean).sort((a,b)=>b.stamp-a.stamp)[0];
 let words=before?(days>0?'It’s been '+days+' day'+(days===1?'':'s')+'! ':'This is visit '+f.visits+'! ')+(f.pet?'I kept '+esc(f.pet)+' safe. ':'')+(place?esc(place.fact):friend?esc(friend.fact):'We should plant a story together.'):'I’m Fig. I have one tooth, two wings and a pocket for everything you read. May I keep a little treasure for you?';
 if(!before&&place)words='I’m Fig. '+esc(place.fact);
 const reply=pier&&validTune(pier.notes);
 show(mini(dragon(1+before%4))+'<h2 id="modalTitle">Hello, '+nameOf()+'!</h2><p class="hero">'+words+'</p>'+(reply?'<h3>Teacup Harbor</h3>'+tuneStrip(pier.notes):'')+'<div class="actions">'+(f.pet?btn('gift','Trade treasures')+btn('myseeds','My flowers','primary'):btn('gift','Pick a treasure','primary'))+btn('toBooks','Find a book')+'</div>');
 if(reply)wireCups(pier.notes);
 $('gift').onclick=gifts;$('toBooks').onclick=books;if($('myseeds'))$('myseeds').onclick=journal;
}
function cloudLibrary(){
 const done=me().places?.raincloud,mark=me().placeBookmark;
 if(done){
  show(cloudLibraryArt(9,done.pick)+'<h2 id="modalTitle">The cloud remembers</h2><p class="hero">'+esc(done.fact)+'</p><p>Sophia and Cora left the library changed. Their choice still changes what the garden sees when it looks up.</p><div class="actions">'+btn('cloudAgain','Read the chapter again','primary')+btn('cloudClose','Stay in the garden')+'</div>');
  $('cloudAgain').onclick=()=>{run={place:'raincloud',p:0,pick:null};placeTurn()};$('cloudClose').onclick=hide;return
 }
 run=mark?{...mark}:{place:'raincloud',p:0,pick:null};placeTurn()
}
function placeTurn(){
 const t=raincloudStory,{p,pick}=run,choice=t.pages[p]===null,final=p===t.pages.length-1;
 if(p>0){me().placeBookmark={...run};save()}
 let message=choice?'The library was sinking. Where should all those missing endings go?':(Array.isArray(t.pages[p])?t.pages[p][pick]:t.pages[p]);
 let actions=choice?'<div class="choices">'+t.choices.map((g,k)=>`<button id="cloudChoice${k}">${g}</button>`).join('')+'</div>':'';
 show(`<article class="spread cloudSpread"><div class="scene">${cloudLibraryArt(p,pick)}</div><div class="words"><div class="eyebrow">The raincloud library · page ${p+1} of ${t.pages.length}</div><h2>${t.title}</h2><p id="modalTitle">${esc(message)}</p>${actions}<div class="actions">${btn('cloudBack',p?'Back':'Garden')}${choice?'':btn('cloudNext',final?'Change the sky':'Next page','primary')}</div></div></article>`,true);
 $('cloudBack').onclick=()=>{if(!p){hide()}else{run.p--;placeTurn()}};
 if(choice)t.choices.forEach((_,k)=>$('cloudChoice'+k).onclick=()=>{run.pick=k;run.p++;placeTurn()});
 else $('cloudNext').onclick=()=>{
  if(!final){run.p++;placeTurn();return}
  const place={pick,fact:t.facts[pick],stamp:Date.now()};
  me().places.raincloud=place;delete me().placeBookmark;save();hide();render();pan(1070,false);
  notify(nameOf()+', your choice changed the cloud library!')
 }
}
function birthdayParty(){
 const done=me().places?.birthday,mark=me().birthdayBookmark;
 if(done){
  show(birthdayArt(9,done.pick)+'<h2 id="modalTitle">The clearing remembers</h2><p class="hero">'+esc(done.fact)+'</p><p>Sophia and Cora left the party changed. Their choice still changes what the garden keeps beside the nest.</p><div class="actions">'+btn('birthdayAgain','Read the chapter again','primary')+btn('birthdayClose','Stay in the garden')+'</div>');
  $('birthdayAgain').onclick=()=>{run={place:'birthday',p:0,pick:null};birthdayTurn()};$('birthdayClose').onclick=hide;return
 }
 run=mark?{...mark}:{place:'birthday',p:0,pick:null};birthdayTurn()
}
function birthdayTurn(){
 const t=birthdayStory,{p,pick}=run,choice=t.pages[p]===null,final=p===t.pages.length-1;
 if(p>0){me().birthdayBookmark={...run};save()}
 const message=choice?'The egg was listening. What kind of birthday should it have?':(Array.isArray(t.pages[p])?t.pages[p][pick]:t.pages[p]);
 const actions=choice?'<div class="choices">'+t.choices.map((g,k)=>`<button id="birthdayChoice${k}">${g}</button>`).join('')+'</div>':'';
 show(`<article class="spread birthdaySpread"><div class="scene">${birthdayArt(p,pick)}</div><div class="words"><div class="eyebrow">The birthday clearing · page ${p+1} of ${t.pages.length}</div><h2>${t.title}</h2><p id="modalTitle">${esc(message)}</p>${actions}<div class="actions">${btn('birthdayBack',p?'Back':'Garden')}${choice?'':btn('birthdayNext',final?'Keep the memory':'Next page','primary')}</div></div></article>`,true);
 $('birthdayBack').onclick=()=>{if(!p)hide();else{run.p--;birthdayTurn()}};
 if(choice)t.choices.forEach((_,k)=>$('birthdayChoice'+k).onclick=()=>{run.pick=k;run.p++;birthdayTurn()});
 else $('birthdayNext').onclick=()=>{
  if(!final){run.p++;birthdayTurn();return}
  me().places.birthday={pick,fact:t.facts[pick],stamp:Date.now()};delete me().birthdayBookmark;save();hide();render();pan(330,false);
  notify(nameOf()+', your choice changed the birthday clearing!')
 }
}
function gifts(){
 let offers=['a moon marble','an invisible hat','a very brave pea'];
 show(mini(dragon(3))+'<h2 id="modalTitle">A treasure for Fig</h2><p>What should Fig keep until you visit again?</p><div class="choices">'+offers.map((item,i)=>btn('gift'+i,item[0].toUpperCase()+item.slice(1))).join('')+'</div>');
 offers.forEach((item,i)=>$('gift'+i).onclick=()=>{me().pet=item;save();hide();notify(['Fig says the moon marble glows in his pocket.','“How do I look?” asks Fig.','The pea has volunteered to guard the garden.'][i])})
}
function journal(){
 let list=seeds();
 show('<h2 id="modalTitle">'+nameOf()+'’s flowers</h2><p>'+(list.length?'Pick a flower to visit its story.':'Your first flower is one book away.')+'</p><div class="flowerlist">'+list.slice().reverse().map((s,i)=>`<button id="visit${i}">${svg(flower(i,s.color),'0 0 110 142')} ${esc(s.title)}${s.letter?' · family':''}</button>`).join('')+'</div><div class="actions">'+btn('newBook','Open a book','primary')+'</div>');
 list.slice().reverse().forEach((s,i)=>$('visit'+i).onclick=()=>{let idx=list.length-i-1;meadow=Math.floor(idx/spots.length);render();pan(spots[idx%spots.length][0]);bloom(s)});
 $('newBook').onclick=books;
}
function bloom(s){
 const isFamily=!!s.letter;
 let pict=s.book<0?svg(flower(481,s.color),'-15 -9 140 166','class="mini" style="max-width:135px"'):mini(chars[s.book===5?s.remix.main:s.book](3));
 show(pict+'<h2 id="modalTitle">'+esc(s.title)+'</h2><p>'+(isFamily?'A family flower from Letters From the Universe.':s.fact?esc(s.fact):'You grew this flower with a book you read outside the garden.')+'</p><div class="actions">'+btn('allFlowers','All flowers')+(isFamily?'<a class="pill primary" href="../letters/">Visit Letters</a>':s.book<0?btn('another','Another book','primary'):btn('again','Read again','primary'))+'</div>');
 $('allFlowers').onclick=journal;if($('again'))$('again').onclick=()=>start(s.book,s.remix);if($('another'))$('another').onclick=addBook;
}
function books(){
 const bookmark=me().bookmark;
 const resume=bookmark?'<div class="actions">'+btn('resume','Continue '+esc(bookmark.t.title)+' · page '+(bookmark.p+1),'primary')+'</div>':'';
 const mix=remix(me()),menu=mix?[...tales,mix]:[...tales];
 let cards=menu.map((t,i)=>`<button class="book" id="book${i}">${plate(i,t,0,null,true)}<span>${esc(t.title)}</span><small>${i===5?'Your story mix':me().seeds.some(s=>s.book===i)?'Read again':'Read together'}</small></button>`).join('');
 cards='<button class="book" id="pierBook">'+harborArt(3,null,[])+'<span>Where Ding Went</span><small>'+(me().harborBookmark?'Continue · page '+(me().harborBookmark.p+1):me().places?.harbor?'Play your tune':'Make a tune')+'</small></button>'+cards;
 cards='<button class="book" id="glassBook">'+glassArt({p:3,dyes:[],pick:null},true)+'<span>'+glassTitle+'</span><small>'+(glassValid(me().glassMark)?'Continue · page '+(me().glassMark.p+1):me().places.glass?'Knock again':'Choose two colors')+'</small></button>'+cards;
 const mark=me().sockMark;
 cards='<button class="book" id="sockBook">'+sockArt({p:3,code:[],pick:null})+'<span>'+sockTitle+'</span><small>'+(sockValid(mark)?'Continue · page '+(mark.p+1):me().places.socks?'Visit the harbor':'Send three flashes')+'</small></button>'+cards;
 const pear=me().reunionMark;
 cards='<button class="book" id="reunionBook">'+reunionArt({p:9,pick:0,order:[0,1,2,3,4]},supperKeepsakes(me().places))+'<span>'+reunionTitle+'</span><small>'+(reunionValid(pear)?'Continue · page '+(pear.p+1):me().places.reunion?'Visit your seat':'Invite five old friends')+'</small></button>'+cards;
 const f=me(),markText=(m,done)=>m?'Continue · page '+(m.p+1):done?'Visit again':'Read together';
 const cover=(id,art,title,caption)=>'<button class="book" id="'+id+'">'+art+'<span>'+title+'</span><small>'+caption+'</small></button>';
 cards=cover('nightBook',nightArt({p:7,sound:2,light:5,pick:null},true),nightTitle,markText(nightValid(f.nightMark)?f.nightMark:null,f.places.night))+
  cover('cloudBook',cloudLibraryArt(2,null,true),raincloudStory.title,markText(f.placeBookmark,f.places.raincloud))+
  cover('eggBook',birthdayArt(2,null),birthdayStory.title,markText(f.birthdayBookmark,f.places.birthday))+cards;
 show('<h2 id="modalTitle">The book cottage</h2><p>'+(mix?'Two of your friends have written a story together.':'Finish two different garden stories to make a brand-new mix.')+'</p>'+resume+'<div class="books">'+cards+'</div><div class="actions">'+btn('outside','I read a book elsewhere','primary')+btn('myseeds','My flowers')+'<a class="pill" href="../letters/">Letters From the Universe</a></div>');
 $('nightBook').onclick=()=>openNight();$('cloudBook').onclick=cloudLibrary;$('eggBook').onclick=birthdayParty;
 $('reunionBook').onclick=()=>openReunion();
 $('sockBook').onclick=()=>openSocks();
 $('glassBook').onclick=()=>openGlass();$('pierBook').onclick=()=>openHarbor();
 if(bookmark)$('resume').onclick=()=>{run={...bookmark};turn()};
 menu.forEach((t,i)=>$('book'+i).onclick=()=>start(i,t));$('outside').onclick=addBook;$('myseeds').onclick=journal;
}
function addBook(){
 let pick=0;
 show('<h2 id="modalTitle">Grow a flower</h2><p>For a book you finished on paper, on a screen or out loud with someone you love.</p><form id="add"><label for="title">Book title</label><input id="title" maxlength="96" required autocomplete="off" placeholder="The book I finished"><div><span>Choose your blossom</span><div class="list">'+colors.map((_,i)=>`<button type="button" id="choice${i}" aria-label="${['Pink','Gold','Violet','Blue','White','Red'][i]}" aria-pressed="${i===0}">${svg(blossom(32,32,24,i),'0 0 64 64','width="45"')}</button>`).join('')+'</div></div>'+btn('plant','Plant my book','primary')+'</form>');
 colors.forEach((_,i)=>$('choice'+i).onclick=()=>{$('choice'+pick).setAttribute('aria-pressed','false');pick=i;$('choice'+pick).setAttribute('aria-pressed','true')});
 $('add').onsubmit=e=>{e.preventDefault();let title=$('title').value.trim();if(!title){$('title').focus();return}plant({title,book:-1,color:pick})};
}
function start(i,t){run={i,t:t||tales[i],p:0,pick:null};turn()}
function turn(){
 const {i,t,p,pick}=run;
 if(p>0){me().bookmark={...run};save()}else if(me().bookmark?.i===i){delete me().bookmark;save()}
 const choice=t.pages[p]===null,final=p===t.pages.length-1;
 let message=choice?t.ask:(Array.isArray(t.pages[p])?t.pages[p][pick]:t.pages[p]).replaceAll('{name}',nameOf());
 let actions=choice?'<div class="choices">'+t.gifts.map((g,k)=>`<button id="answer${k}" aria-pressed="${pick===k}">${g[0].toUpperCase()+g.slice(1)}</button>`).join('')+'</div>':'';
 show(`<article class="spread"><div class="scene" style="background:${t.ink}">${plate(i,t,p,pick)}</div><div class="words"><div class="eyebrow">Page ${p+1} of ${t.pages.length}</div><h2>${t.title}</h2><p id="modalTitle">${esc(message)}</p>${actions}<div class="actions">${btn('back',p?'Back':'Books')}${choice?'':btn('go',final?'Plant my flower':'Next page','primary')}</div></div></article>`,true);
 $('back').onclick=()=>{if(!p){run=null;books()}else{run.p--;turn()}};
 if(choice)t.gifts.forEach((_,k)=>$('answer'+k).onclick=()=>{run.pick=k;run.p++;turn()});
 else $('go').onclick=()=>{
 if(!final){run.p++;turn();return}
 delete me().bookmark;
 plant({title:t.title,book:i,pick,color:(i+2*pick)%6,fact:t.facts[pick],...(i===5?{remix:t}:{})})
 }
}
function plant(s){
 s.stamp=Date.now();me().seeds.push(s);save();hide();meadow=endMeadow();render(true);
 const [x,y]=spots[(seeds().length-1)%spots.length];pan(x,false);
 notify(nameOf()+', you grew a new flower!');
 if(motion())for(let i=0;i<32;i++){
 let dot=document.createElement('i');dot.className='confetti';
 let rect=$('land').getBoundingClientRect();
 dot.style.cssText=`left:${rect.left+rect.width*x/1580+(Math.random()-.5)*110}px;top:${rect.height*(y-355)/900+Math.random()*100}px;--dx:${(Math.random()-.5)*240}px;background:${colors[i%6][0]};animation-delay:${Math.random()*.4}s`;
 $('world').appendChild(dot);setTimeout(()=>dot.remove(),2500)}
}
$('close').onclick=hide;$('modal').addEventListener('click',e=>{if(e.target===$('modal'))hide()});
$('modal').addEventListener('close',()=>{if(!$('modal').open){quietCups();run=null}});
$('reader').onclick=profiles;$('shelf').onclick=books;$('talk').onclick=talk;
$('prev').onclick=()=>{meadow--;render();pan(785)};$('next').onclick=()=>{meadow++;render();pan(785)};$('meadow').onclick=journal;
$('modal').addEventListener('keydown',e=>{
 if(!run||!$('modal').open||!$('back')||e.repeat)return;
 if(e.key==='ArrowLeft'){$('back').click();e.preventDefault()}
 if(e.key==='ArrowRight'&&$('go')&&run.p<run.t.pages.length-1){$('go').click();e.preventDefault()}
});
window.addEventListener('resize',()=>pan(763,false));
function freshLetters(){if(getLetters()){meadow=endMeadow();render(true);pan(spots[(seeds().length-1)%spots.length][0],false);notify('A family flower arrived from the Universe!')}}
window.addEventListener('pageshow',freshLetters);window.addEventListener('storage',e=>{if(e.key===FAMILY)freshLetters()});
load();const arrived=getLetters();save();meadow=endMeadow();render(arrived);pan(arrived?spots[(seeds().length-1)%spots.length][0]:763,false);if(arrived)notify('A family flower arrived from the Universe!');
if(location.hash==='#birthday')birthdayParty();
if(location.hash==='#runaway')openHarbor();
if(location.hash==='#pipkin')openGlass();

if(location.hash==='#socks')openSocks();
if(location.hash==='#reunion')openReunion();

if(location.hash==='#night')openNight();
if(location.hash==='#cloud')cloudLibrary();
if(location.hash==='#books')books();
