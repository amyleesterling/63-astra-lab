'use strict';
// The four coordinates enclose each composition in its square image.
// A single uniform scale moves the whole still, including foreground and animal.
const shots = [
 ['pacific','pacific',.01,.11,1,.93,'A humpback and her calf swim just below the rippled surface.'],
 ['calf','pacific',.065,.36,.66,.8,'The calf nestles under the much larger whale’s chin.'],
 ['flukes','flukes',.015,.24,.992,.69,'Two broad flukes rise above the waves, pale underneath with irregular black edges.'],
 ['forest','forest',.055,.06,.95,.995,'A resplendent quetzal perches on a mossy branch in the cloud forest.'],
 ['quetzal','forest',.21,.09,.62,.58,'A close look at the male quetzal’s glossy green feathers.'],
 ['fruit','forest',.085,.113,.44,.389,'Two oval green fruits hang from a twig beside the quetzal’s beak.'],
 ['ice','ice',0,.02,1,.69,'Two emperor penguins swim below the sea ice toward small pink krill.'],
 ['krill','ice',.68,.21,1,.56,'Tiny pink crustaceans in the water beneath the ice.'],
 ['penguins','ice',.035,.31,.81,.68,'A penguin’s dark wing reaches down through the blue.'],
 ['dew','dew',.02,.07,.98,.78,'A bead of dew catches the light on the edge of a leaf.'],
 ['drop','dew',.17,.225,.72,.735,'The rounded outline of a dewdrop against the green leaf.'],
 ['flower','dew',.29,.36,.59,.665,'A white flower with a yellow center appears upside down inside the drop.']
];
let photo=true, plate='', side=1, centerX=0, centerY=0, moved=false;
function shot(){return shots[habitat*3+view]}
function frameShot(){
 const [,,left,top,right,bottom]=shot();
 // Account for the live text height, including wrapping at larger font sizes.
 const story=document.querySelector('main').getBoundingClientRect();
 const row=document.querySelector('.edition').getBoundingClientRect();
 const navTop=document.querySelector('nav').getBoundingClientRect().top;
 const split=W>H && (W>770||H<=550);
 const x0=split?min(story.right+W*.025,W*.57):0;
 const y0=split?H*.11:row.bottom+6;
 const x1=split?W*.99:W;
 const y1=split?navTop-(H<=550?60:6):max(y0+124,story.top-8);
 const focusX=(left+right)/2,focusY=(top+bottom)/2;
 centerX=(x0+x1)*.5;centerY=(y0+y1)*.5;
 side=Math.max(1,Math.min(x1-x0,y1-y0));
 tz=Math.min((x1-x0)/(right-left),(y1-y0)/(bottom-top))/side;
 tx=(focusX-.5)*side;ty=(focusY-.5)*side;
 moved=false;
}
function projectStill(t){
 const drift=moved||reduced?0:1;
 const size=side*z*(1+.015*drift*sin(t*.27));
 const x=centerX-cx*size/side+.007*side*drift*sin(t*.34);
 const y=centerY-cy*size/side+.006*side*drift*sin(t*.21);
 // The browser composites the two scaled layers. No per-frame image readback.
 $('frame').style.transform='translate3d('+(x-size/2)+'px,'+(y-size/2)+'px,0) scale('+(size/1024)+')';
}
function changePlate(){
 const [,name,,,,,alt]=shot();
 const url=name+'.webp';
 document.body.classList.toggle('photo',photo);
 $('film').setAttribute('aria-pressed',String(photo));
 $('drawing').setAttribute('aria-pressed',String(!photo));
 $('pictureState').textContent='';
 canvas.setAttribute('aria-label',(photo?'AI still. '+alt:'Animated illustration. '+scene()[0]+'.')+' Drag to explore. Use plus and minus to zoom.');
 if(!photo||plate===name)return;
 plate=name;
 const poster=$('photograph'), img=$('still');
 poster.classList.remove('ready');
 img.onload=()=>{if(plate===name)poster.classList.add('ready')};
 img.onerror=()=>{
   if(plate!==name)return;
   plate='';
   if(!photo)return;
   switchStyle(false);
   $('pictureState').textContent='Still unavailable. Showing the illustration.';
 };
 $('wash').src=url;
 img.src=url;
}
function switchStyle(showStill){
 if(photo===showStill)return;
 photo=showStill;
 drag=null;
 show(habitat,view,true)
}
function openLocation(){
 if(location.hash!=='#lens'&&$('lens').open)$('lens').close()
 if(location.hash==='#lens'){
  if($('seed').open)$('seed').close()
  if($('drift').open)$('drift').close()
  show(3,2)
  openLens()
  return
 }
 if(location.hash!=='#drift'&&$('drift').open)$('drift').close()
 if(location.hash==='#drift'){
  if($('seed').open)$('seed').close()
  show(2,0)
  openDrift()
  return
 }
 if(location.hash==='#seed'){
  show(1,2)
  openSeed()
  return
 }
 if($('seed').open)$('seed').close()
 const n=shots.findIndex(q=>q[0]===location.hash.slice(1));
 if(n===-1)show(0,0);
 else show(Math.floor(n/3),n%3);
}
