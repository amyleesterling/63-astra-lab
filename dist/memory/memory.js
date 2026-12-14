'use strict'
const $=id=>document.getElementById(id), M=FlowModel,
  names='ABCDEF', cv=$('canvas'),ctx=cv.getContext('2d'), sky=$('sky')
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const TAU=2*Math.PI,ang=i=>-Math.PI/2+i*TAU/6
const pct=v=>(100*v).toFixed(1)+'%'
let F=.9,x=M.even(F),feedback=true,sign=1,focus=0,pulse=0,hasPulse=false,paused=false,
  clock=0,distance=0,stepBank=0,last=0,lastDisplay=0,size=0,DPR=1
const stars=[],bars=[]
for(let i=0;i<6;i++){
 let el=document.createElement('button')
 el.className='star';el.textContent=names[i];el.setAttribute('aria-label','Pulse path '+names[i])
 el.style.left=(50+41.2*Math.cos(ang(i)))+'%'
 el.style.top=(50+41.2*Math.sin(ang(i)))+'%'
 el.onclick=()=>cue(i);$('stars').append(el);stars.push(el)
 let bar=document.createElement('i');$('track').append(bar);bars.push(bar)
}
function resize(){size=sky.getBoundingClientRect().width;DPR=Math.min(devicePixelRatio,2);cv.width=cv.height=Math.round(size*DPR);draw()}
function pressed(el,on){el.setAttribute('aria-pressed',String(on))}
function setPaused(p){
 paused=p
 const text=(p?'Resume':'Pause')+' experiment'
 $('pause').title=text;$('pause').setAttribute('aria-label',text)
 $('pause').firstChild.firstChild.setAttribute('d',p?'M5 2L18 10L5 18Z':'M4 3h4v14H4zM12 3h4v14h-4Z')
 refresh()
}
function cue(i){if(F===0){F=.9;$('flux').value=F}focus=i;pulse=240;hasPulse=true;setPaused(false)}
$('flux').oninput=e=>{F=+e.target.value;refresh()}
$('pulse').onclick=()=>cue(hasPulse?(focus+1)%6:0)
$('clear').onclick=()=>{F=.9;$('flux').value=.9;sign=1;x=M.even(F);focus=0;pulse=0;hasPulse=false;feedback=true;stepBank=0;setPaused(false)}
$('pause').onclick=()=>setPaused(!paused)
$('in').onclick=()=>{sign=1;refresh()}
$('out').onclick=()=>{sign=-1;refresh()}
$('learn').onclick=()=>{feedback=!feedback;refresh()}
function shares(){return M.current(x,1,pulse>0?focus:-1,feedback)}
function refresh(){
 const r=shares(),full=Math.max(...r),fav=r.indexOf(full)
 $('val').textContent=F.toFixed(2)
 $('target').textContent='Path '+names[focus]+(F?'’s share':' if flow resumed')
 $('result').textContent=pct(r[focus])
 $('pulse').textContent=(F===0?'Restore & pulse ': 'Pulse ')+names[hasPulse?(focus+1)%6:0]
 pressed($('learn'),feedback);pressed($('in'),sign>0);pressed($('out'),sign<0)
 for(let i=0;i<6;i++){
   bars[i].style.flexGrow=r[i]
   bars[i].classList.toggle('sel',i===focus)
   pressed(stars[i],hasPulse&&i===focus)
 }
 let txt=paused?'Time is paused. Resume to watch the paths change.':
  F===0?'The stream has stopped. All traces now fade.':
  pulse?'A brief push is steering the current toward '+names[focus]+'.':
  !feedback?'Feedback is off. All paths have equal weight.':
  full<.169?(!hasPulse?'All six paths start with an equal share.':'All paths share the current nearly equally.'):
  F<Math.sqrt(5)/3?'The flow is too weak to keep a favorite. Watch it fade.':
  fav!==focus?'The old path still leads. Try a second pulse.':
  sign<0?'Flow is reversed. The same paths can still be favored.':
  'The push is over. Path '+names[focus]+' still draws a larger share.'
 if($('hint').textContent!==txt)$('hint').textContent=txt
}
let seed=1635
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const dust=Array.from({length:930},()=>[rnd()*TAU,Math.sqrt(rnd())*.5,rnd(),rnd()*TAU])
const motes=Array.from({length:6},()=>Array.from({length:370},()=>[rnd(),rnd()-.5,rnd(),rnd()*TAU]))
function glow(x,y,r,col,a){
 ctx.globalAlpha=Math.min(1,a)
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(.25,col+'6a');g.addColorStop(1,col+'00')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function pt(i,t,lane){
 let radius=t*.412, theta=ang(i)+1.78*(1-t)+.12*Math.sin(t*TAU)
 theta+=lane*Math.sin(Math.PI*t)*(.32+.16*Math.sin(t*6+clock*.45+i))
 return [radius*size*Math.cos(theta),radius*size*Math.sin(theta)]
}
function draw(){
 if(!size)return
 ctx.setTransform(DPR,0,0,DPR,DPR*size/2,DPR*size/2)
 ctx.clearRect(-size/2,-size/2,size,size)
 ctx.globalCompositeOperation='lighter'
 let r=shares()
 for(let [a,v,z,p]of dust){
   let radius=v*size,alpha=(.3+.2*Math.sin(clock*.4+p))*Math.min(1,(.5-v)*10)
   ctx.globalAlpha=alpha;ctx.fillStyle=z>.75?'#aef3ff':'#889bec'
   ctx.fillRect(radius*Math.cos(a),radius*Math.sin(a),z*1.3+.23,z*1.3+.23)
 }
 ctx.strokeStyle='#6c91de';ctx.lineWidth=.7
 for(let i=1;i<=5;i++){
 ctx.globalAlpha=i===5?.35:.2;ctx.beginPath()
 ctx.setLineDash(i===5?[]:[2,6]);ctx.arc(0,0,size*.412*i/5,0,TAU);ctx.stroke()
 }
 ctx.setLineDash([])
 for(let i=0;i<6;i++){
 let f=F*r[i],a=Math.min(1,f*3+.1),chosen=hasPulse&&i===focus
 let col=chosen?'#ffb442':'#428eff',core=chosen?'#ffe29f':'#8affff'
 const u=pt(i,1,0)
 glow(u[0],u[1],size*.118,col,a*.6)
 for(let k=-10;k<=10;k++){
   let lane=k/10
   ctx.globalAlpha=(k===0?.9:.1+.22*(1-Math.abs(lane)))*(.16+.84*a)
   ctx.lineWidth=k===0?.6+1.35*a:.6
   ctx.strokeStyle=k===0?core:col;ctx.beginPath()
   for(let j=0;j<=64;j++){
     const v=pt(i,j/64,lane)
     if(j)ctx.lineTo(...v);else ctx.moveTo(...v)
   }
   ctx.stroke()
 }
 if(f>0){
 let count=Math.min(370,Math.round(560*f))
 for(let j=0;j<count;j++){
   const [p,l,z,y]=motes[i][j],t=((p-distance*(.19+.085*z))%1+1)%1
   const [xx,yy]=pt(i,t,l*(1.18+z*.75)+Math.sin(y+clock*.7)*.12)
   let rad=(.17+z*z*1.29)*Math.min(1.3,size/490+.3)
   if(z>.89)glow(xx,yy,rad*6,col,.34)
   ctx.globalAlpha=.42+z*.5;ctx.fillStyle=z>.7?core:col
   ctx.beginPath();ctx.arc(xx,yy,rad,0,TAU);ctx.fill()
 }
 }
 if(pulse&&chosen){ctx.globalAlpha=pulse/240;ctx.strokeStyle=core;ctx.lineWidth=1;ctx.beginPath();ctx.arc(...u,20+(1-pulse/240)*.16*size,0,TAU);ctx.stroke()}
 }
 const amp=Math.min(1,F)*(.94+.06*Math.sin(clock*1.1))
 glow(0,0,size*.24,'#3f6dff',amp*.78);glow(0,0,size*.085,'#57cbff',amp)
 glow(0,0,size*.032,'#f5ffff',Math.min(1,amp*2))
 ctx.globalAlpha=.21+amp*.65;ctx.fillStyle='#d4fbff'
 for(let i=0;i<4;i++){
   ctx.rotate(Math.PI/4);ctx.beginPath();ctx.ellipse(0,0,size*.0021,(i%2?.086:.038)*size,0,0,TAU);ctx.fill()
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
}
function animate(t){
 let dt=Math.min(100,(t-last)||0)/1000;last=t
 if(!paused&&!document.hidden){
 stepBank+=dt*3
 while(stepBank>=M.dt){M.step(x,F,pulse>0?focus:-1,feedback,sign);if(pulse>0)pulse--;stepBank-=M.dt}
 if(!reduced){distance+=dt*sign*(.12+F);clock+=dt*1.3}
 }
 if(t-lastDisplay>(reduced||paused?120:1000/36)){
   draw();refresh();lastDisplay=t
 }
 requestAnimationFrame(animate)
}
new ResizeObserver(resize).observe(sky);resize();refresh();requestAnimationFrame(animate)
// Independent, fixed-condition comparisons, always generated from the same equations as the art.
const runs=[['Pulse A',.9,0,true,'#ffe4a0'],['Pulse A',.5,0,true,'#8eefff'],['No pulse',.9,-1,true,'#b0baff'],['No feedback',.9,0,false,'#e8afff']]
const records=runs.map(([,F,h,feedback])=>M.trial({F,feedback,h}))
const chart=$('plot'),X=t=>55+16.45*t,Y=v=>233-212*v
let svg='<rect x="55" y="21" width="32.9" height="212" fill="#ffe3a71c"/>'
for(let k of [0,.25,.5,.75,1])svg+='<path d="M55 '+Y(k)+'H582" stroke="#9ee6ff36"/><text x="45" y="'+(6+Y(k))+'" fill="#c3d9ef" font-size="17" text-anchor="end">'+k*100+'%</text>'
for(let t of [0,8,16,24,32])svg+='<text x="'+X(t)+'" y="262" text-anchor="middle" font-size="18" fill="#d8e8ff">'+t+'</text>'
runs.forEach(([label,F,h,feedback,col],k)=>{
 const path=records[k].map(([t,y],j)=>(j?'L':'M')+X(t).toFixed(2)+' '+Y(y).toFixed(2)).join('')
 svg+='<path fill="none" stroke-width="'+(k===2?4:3.1)+'" d="'+path+'" stroke="'+col+'" '+(k===3?'stroke-dasharray="8 8"':'')+'/>'
 $('data').insertAdjacentHTML('beforeend','<tr><td style="color:'+col+'">'+label+'</td><td>'+F.toFixed(2)+'</td><td>'+pct(records[k].at(-1)[1])+'</td></tr>')
})
chart.innerHTML=svg
$('csv').onclick=()=>{
 const csv=['time,probe_A_pulse_0.90,probe_A_pulse_0.50,probe_A_no_pulse_0.90,probe_A_feedback_off_0.90',...records[0].map(([t],j)=>[t,...records.map(r=>r[j][1])].join(','))].join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='Lumi-flow-trials.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
