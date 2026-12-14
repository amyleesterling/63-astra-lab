/* Orthographic viewer for four measured human retinal reconstructions.
   Coordinates remain in micrometers. Radius has a minimum for readability. */
(function(){
'use strict'
const $=id=>document.getElementById(id),canvas=$('trace'),g=canvas.getContext('2d')
const {sin,cos,min,max,hypot,PI}=Math
const hues=['#7ff7f2','#80baff','#c1a0ff','#90f3c9','#ffd194']
const colors=['#8bedff','#ffdb93','#b4adff','#75f1d4']
let cell,vertices,center,zoom=1,yaw=0,tilt=0,turn=false,visible=false,last=0,grab,scale,bounds
const buttons=[]
const real=n=>n.toFixed(1)+' µm'
function use(i){
 cell=window.specimens[i]
 vertices=cell.points.map(()=>[0,0,0])
 const limits=[0,1,2].map(k=>{const values=cell.points.map(a=>a[k]);return [min(...values),max(...values)]})
 center=limits.map(([a,b])=>(a+b)/2)
 bounds=2*max(...cell.points.map(([x,y,z])=>hypot(x-center[0],y-center[1],z-center[2])))
 buttons.forEach((button,k)=>{button.setAttribute('aria-pressed',String(i===k))})
 $('source').textContent=cell.source;$('who').textContent=cell.name;$('details').textContent=cell.details
 $('credit').innerHTML='Adapted from <a href="'+cell.url+'" target="_blank" rel="noopener">'+cell.credit+' · '+cell.id+'</a> via NeuroMorpho.Org. <a href="specimen-credits.html#'+cell.id+'">Source &amp; CC BY 4.0</a>'
 $('compare').href=cell.skin?'skin-credits.html':'specimen-credits.html'
 $('compare').textContent=cell.skin?'Isolate the longest filament':'Compare all four retinal cells at the same scale'
 if(cell.skin)$('credit').querySelectorAll('a')[1].href='skin-credits.html'
 $('dimensions').innerHTML=[['Branch span · x',real(cell.span[0])],['Height · y',real(cell.span[1])],['Depth · z',real(cell.span[2])],cell.skin?['Total length',(cell.lengthUm/1000).toFixed(2)+' mm']:['Branch tips',cell.tips]].map(a=>'<div><dt>'+a[0]+'</dt><dd>'+a[1]+'</dd></div>').join('')
 $('anatomy').textContent=cell.skin?'Colors separate neighboring traces. Shape alone cannot tell us what each fiber detected.':(cell.points.some(p=>p[5]===2)?'Gold marks the traced axon. ':'')+'Mauve marks the soma. Spans follow the original axes.'
 canvas.setAttribute('aria-label',cell.name+'. Drag or use arrow keys to rotate the reconstruction.')
 reset()
}
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h||!cell)return
 const dpr=min(window.devicePixelRatio||1,2.2),wpx=Math.round(w*dpr),hpx=Math.round(h*dpr)
 if(canvas.width!==wpx||canvas.height!==hpx){canvas.width=wpx;canvas.height=hpx}
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.lineCap=g.lineJoin='round'
 scale=.92*min(w,h)*zoom/bounds
 let cy=cos(yaw),sy=sin(yaw),ct=cos(tilt),st=sin(tilt)
 cell.points.forEach(([x,y,z],i)=>{
   x-=center[0];y-=center[1];z-=center[2]
   const zz=x*sy+z*cy
   vertices[i][0]=w/2+scale*(x*cy-z*sy)
   vertices[i][1]=h/2-scale*(y*ct-zz*st)
   vertices[i][2]=(zz*ct+y*st)/bounds
 })
 let colorset=colors[window.specimens.indexOf(cell)]
 let groups=Array.from({length:cell.skin?30:12},()=>[]),component=-1
 for(let i=0;i<vertices.length;i++){
   const comp=cell.points[i]
   if(comp[4]<0){component++;continue}
   const level=min(2,max(0,Math.floor(Math.log2(max(.65,comp[3]*scale*2.5))+.52)))
   const depth=vertices[i][2]>0?1:0
   groups[(cell.skin?6*(component%5):comp[5]===2?6:0)+level*2+depth].push(i)
 }
 g.globalCompositeOperation='lighter'
 groups.forEach((list,k)=>{
   if(!list.length)return
   g.beginPath()
   for(let j of list){let a=vertices[j],b=vertices[cell.points[j][4]];g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}
   let width=[.93,1.67,2.9][Math.floor(k%6/2)]*max(1,Math.sqrt(zoom)),a=k%2?.81:.56
   g.strokeStyle=cell.skin?hues[Math.floor(k/6)]:k>=6?'#ffcc73':colorset;g.lineWidth=width*5.5;g.globalAlpha=a*.093;g.stroke()
   g.lineWidth=width*2.4;g.globalAlpha=a*.22;g.stroke()
   g.lineWidth=width;g.globalAlpha=a;g.stroke();g.lineWidth=width*.3;g.strokeStyle='#effeff';g.globalAlpha=.48;g.stroke()
 })
 if(!cell.skin){
 let [x,y]=vertices[0],r=max(4,cell.points[0][3]*scale)
 function disk(size,c1,c2,c3){const gr=g.createRadialGradient(x-.14*size,y-.12*size,0,x,y,size)
   gr.addColorStop(0,c1);gr.addColorStop(.71,c2);gr.addColorStop(1,c3)
   g.fillStyle=gr;g.beginPath();g.arc(x,y,size,0,2*PI);g.fill()}
 g.globalAlpha=.9;disk(r*2.4,'#c898ff80','#ae61ff22','#be94ff00')
 g.globalCompositeOperation='source-over';disk(r,'#fff4ff','#d295ec','#853cc3b3')
 }
 g.globalAlpha=1;g.globalCompositeOperation="source-over"
 const desired=w*.2/scale,bar=[.25,.5,1,2,5,10,20,50,100,200,500].filter(v=>v<=desired).at(-1)||.25
 $('stage3').querySelector('.scale span').textContent=bar+' µm'
 $('stage3').querySelector('.scale b').style.width=(bar*scale)+'px'
}
function reset(){spinning(false);yaw=tilt=0;zoom=1;draw()}
function spinning(value){
 turn=value;$('revolve').setAttribute('aria-pressed',String(turn));$('revolve').textContent=turn?'Stop turning':'Turn slowly';last=0
}
function loop(ms){
 if(visible&&turn){
   if(!last)last=ms
   if(ms-last>=40){yaw+=Math.min(.09,(ms-last)*.00054);last=ms;draw()}
 }
 requestAnimationFrame(loop)
}
window.specimens.forEach((c,i)=>{
 const b=document.createElement('button');b.textContent=['Light & time','Bipolar','AII amacrine','Ganglion','Skin fibers'][i]
 b.onclick=()=>use(i);buttons.push(b);$('picks').append(b)
})
$('fit').onclick=reset
$('smaller').onclick=()=>{zoom=max(.5,zoom/1.3);draw()}
$('larger').onclick=()=>{zoom=min(4,zoom*1.3);draw()}
$('edge').onclick=()=>{spinning(false);tilt=cell.skin?PI*.5:0;yaw=cell.skin?0:PI*.5;zoom=1;draw()}
$('revolve').onclick=()=>spinning(!turn)
canvas.onpointerdown=e=>{spinning(false);canvas.setPointerCapture(e.pointerId);grab=[yaw,tilt,e.clientX,e.clientY]}
canvas.onlostpointercapture=()=>grab=null
canvas.onpointermove=e=>{if(grab){yaw=grab[0]-(e.clientX-grab[2])*.011;tilt=grab[1]+(e.clientY-grab[3])*.011;draw()}}
canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();spinning(false);yaw+=.14*((e.key==='ArrowLeft')-(e.key==='ArrowRight'));tilt+=.14*((e.key==='ArrowDown')-(e.key==='ArrowUp'));draw()}}
new ResizeObserver(draw).observe(canvas)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0}).observe(canvas)
function fromLink(){
 const i=window.specimens.findIndex(s=>s.id===location.hash.slice(1))
 if(i<0)return
 use(i);$('archive').scrollIntoView()
}
use(0);fromLink();window.addEventListener('hashchange',fromLink);requestAnimationFrame(loop)
})()
