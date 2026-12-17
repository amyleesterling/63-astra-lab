'use strict'
;(()=>{
const $=id=>document.getElementById(id)
const canvas=$('tree'), c=canvas.getContext('2d'), plate=document.createElement('canvas'), g=plate.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const ink=['#90baff','#75d9ff','#6ff6ed','#a0ffcd','#e4ed94','#ffcb9b','#ffa7cf','#cfadff']
const swc=[496001063,500961609,491119550]
let cell,keys,xy,w,h,score=Harp.motif.slice(),cursor=0,playing=false,beat=-1,due=0
let active=0,start=-Infinity,span=0,frame,ctx,master,muted=false,file
const beatTime=()=>60000/Number($('speed').value)
const tips=[],beats=[]
function dot(gc,x,y,r,color){
 gc.fillStyle=color;gc.beginPath();gc.arc(x,y,r,0,Math.PI*2);gc.fill()
}
function halo(gc,x,y,r,color){
 const light=gc.createRadialGradient(x,y,0,x,y,r)
 light.addColorStop(0,'#ffffff');light.addColorStop(.12,color)
 light.addColorStop(.32,color+'68');light.addColorStop(1,color+'00');dot(gc,x,y,r,light)
}
function layout(){
 w=canvas.clientWidth;h=canvas.clientHeight
 const dpi=Math.min(2,window.devicePixelRatio||1)
 canvas.width=plate.width=Math.round(w*dpi);canvas.height=plate.height=Math.round(h*dpi)
 for(const gc of [c,g]){gc.setTransform(dpi,0,0,dpi,0,0);gc.lineJoin=gc.lineCap='round'}
 const xs=cell.map(a=>a[0]),ys=cell.map(a=>a[1])
 const box=a=>[Math.min(...a),Math.max(...a)]
 const [x0,x1]=box(xs),[y0,y1]=box(ys)
 const pad=w<375?34:41,foot=38
 const scale=Math.min((w-pad*2-54)/(x1-x0),(h-foot-38)/(y1-y0))
 xy=cell.map(([x,y])=>[w/2+(x-(x1+x0)/2)*scale,(h-foot)/2-(y-(y1+y0)/2)*scale])
 for(let i=0;i<260;i++)dot(g,(i*137.94)%w,(i*i*5.78)%h,i%11?.65:1.3,i%5?'#c7efff47':'#d8c1ff7d')
 for(const type of [2,3,4]){
  g.beginPath()
  cell.forEach((v,j)=>{if(v[6]===type){g.moveTo(...xy[v[4]]);g.lineTo(...xy[j])}})
  const color=type===2?'#ffd483':type===3?'#73cfff':'#b4a4ff'
  for(const [width,alpha] of [[8,'10'],[3.5,'3b'],[1.35,'ed']]){
   g.strokeStyle=color+alpha;g.lineWidth=width;g.stroke()
  }
 }
 halo(g,...xy[0],22,'#9ce7ff')
 keys.forEach((k,i)=>{
  const x=i%2?w-pad:pad,y=32+Math.floor(i/2)*(h-foot-64)/3
  const [tx,ty]=xy[k.id],side=i%2?-1:1
  tips[i].style.setProperty('--x',x+'px');tips[i].style.setProperty('--y',y+'px')
  g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+side*w*.23,y,tx-side*w*.08,ty,tx,ty)
  g.strokeStyle=ink[i]+'89';g.setLineDash([2,4]);g.lineWidth=1;g.stroke();g.setLineDash([])
  halo(g,tx,ty,11,ink[i]);dot(g,tx,ty,2.5,ink[i])
 })
 draw(performance.now())
}
function draw(now){
 c.clearRect(0,0,w,h)
 c.drawImage(plate,0,0,w,h)
 if(active===null)return
 const k=keys[active],color=ink[active],t=reduced.matches||!span?1:Math.min(1,Math.max(0,(now-start)/span))
 c.beginPath();k.path.forEach(j=>c.lineTo(...xy[j]))
 for(const [width,alpha] of [[11,'22'],[5,'58'],[2,'ff']]){
  c.strokeStyle=color+alpha;c.lineWidth=width;c.stroke()
 }
 const remaining=(1-t)*cell[k.id][5]
 for(const j of k.path){
  const parent=cell[j][4]
  if(parent<0||cell[parent][5]>remaining)continue
  const f=(cell[j][5]-remaining)/(cell[j][5]-cell[parent][5]||1)
  const [x,y]=xy[j].map((v,i)=>v+(xy[parent][i]-v)*f)
  halo(c,x,y,24,color);dot(c,x,y,3.1,'white');break
 }
 dot(c,...xy[k.id],3.4,'white')
}
function audio(){
 if(muted)return
 try{
  if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   master=ctx.createGain();master.gain.value=.52;master.connect(ctx.destination)
  }
  if(ctx.state!=='running')ctx.resume().catch(noAudio)
  $('audio').textContent='Audio ready · keys 1–8'
 }catch{noAudio()}
}
function noAudio(){$('audio').textContent='Sound unavailable · follow the light.'}
function pluck(hz){
 if(muted||!master)return
 const at=ctx.currentTime
 for(const [ratio,volume,decay] of [[1,.28,1.52],[2.003,.09,.63],[3.01,.036,.29],[4.015,.016,.17]]){
  const o=ctx.createOscillator(),v=ctx.createGain()
  o.frequency.value=hz*ratio
  v.gain.setValueAtTime(.00001,at)
  v.gain.exponentialRampToValueAtTime(volume,at+.009)
  v.gain.exponentialRampToValueAtTime(.00001,at+decay)
  o.connect(v).connect(master);o.start(at);o.stop(at+decay+.01)
 }
}
function light(i,sound=true){
 active=i;start=performance.now();span=sound?beatTime()*.88:0
 tips.forEach((b,j)=>b.classList.toggle('lit',j===i))
 const k=keys[i]
 $('readout').textContent=k?'Tip '+k.tip+' → soma · '+k.length.toFixed(1)+' µm · '+k.note:'Rest · one quiet beat'
 if(k&&sound)pluck(k.hz)
 animate()
}
function animate(){
 cancelAnimationFrame(frame)
 const now=performance.now()
 draw(now)
 if(playing||(!reduced.matches&&now<start+span))frame=requestAnimationFrame(tick)
}
function tick(now){
 if(playing&&now>=due){
  beat=(beat+1)%score.length
  due=Math.max(now-beatTime()*.1,due)+beatTime()
  beats.forEach((b,j)=>b.classList.toggle('now',beat===j))
  light(score[beat])
 }else if(playing&&(reduced.matches||now>=start+span)){
  if(span){span=0;draw(now)}
  frame=requestAnimationFrame(tick)
 }else animate()
}
function stop(){
 playing=false;beat=-1;span=0
 beats.forEach(b=>b.classList.remove('now'))
 $('play').textContent='▶ Play loop'
 $('readout').setAttribute('aria-live','polite')
 if(ctx&&master){
  const bus=master
  bus.gain.setTargetAtTime(0,ctx.currentTime,.012)
  master=ctx.createGain();master.gain.value=muted?0:.52;master.connect(ctx.destination)
  setTimeout(()=>bus.disconnect(),200)
 }
 animate()
}
function play(){
 if(playing){stop();return}
 audio();playing=true;due=performance.now();$('play').textContent='Ⅱ Stop loop'
 $('readout').setAttribute('aria-live','off');tick(due)
}
function select(j){
 cursor=j;$('cursor').textContent='Edit beat '+(j+1)
 beats.forEach((b,k)=>b.setAttribute('aria-pressed',k===j))
}
function update(){
 const preset=score.every((v,i)=>v===Harp.motif[i])
 $('title').textContent=preset?'Firefly Round':'Your tune'
 beats.forEach((b,j)=>{
  const i=score[j],k=keys[i]
  b.innerHTML=(k?i+1:'–')+'<span>'+(k?k.note:'rest')+'</span>'
  b.style.setProperty('--ink',ink[i]||'#acbed6')
  b.setAttribute('aria-label','Beat '+(j+1)+', '+(k?'key '+(i+1)+', '+k.note:'rest')+', select to edit')
 })
 select(cursor)
 if(file)URL.revokeObjectURL(file)
 file=URL.createObjectURL(new Blob([Harp.song(keys,score,Number($('speed').value))],{type:'audio/midi'}))
 $('download').href=file
 $('download').download='harp-'+$('specimen').selectedOptions[0].text.split(' ')[0]+'.mid'
}
function write(i){
 if(i!==null)audio()
 score[cursor]=i;cursor=(cursor+1)%8;update();light(i)
}
canvas.onclick=e=>{
 const rect=canvas.getBoundingClientRect()
 const distances=keys.map(k=>Math.hypot(xy[k.id][0]-e.clientX+rect.left,xy[k.id][1]-e.clientY+rect.top))
 const d=Math.min(...distances)
 if(d<24)write(distances.indexOf(d))
}
function change(){
 cell=cells[Number($('specimen').value)];keys=Harp.keys(cell)
 $('source').href='https://api.brain-map.org/api/v2/well_known_file_download/'+swc[$('specimen').value]
 keys.forEach((k,i)=>{
  tips[i].innerHTML='<b>'+(i+1)+'</b><span>'+k.note+'</span>'
  tips[i].setAttribute('aria-label','Key '+(i+1)+', '+k.note+', tip '+k.tip+', '+k.length.toFixed(1)+' micrometers')
 })
 update();layout();light(playing&&beat>=0?score[beat]:score[cursor],false)
}
for(let j=0;j<8;j++){
 const tip=document.createElement('button'),b=document.createElement('button')
 tip.style.setProperty('--ink',ink[j]);tip.onclick=()=>write(j)
 b.onclick=()=>{select(j);light(score[j],false)}
 tips.push(tip);beats.push(b);$('tips').append(tip);$('beats').append(b)
}
$('specimen').onchange=change
$('play').onclick=play;$('rest').onclick=()=>write(null)
$('clear').onclick=()=>{stop();score.fill(null);cursor=0;update();light(null,false)}
$('reset').onclick=()=>{stop();score=Harp.motif.slice();cursor=0;update();light(0,false)}
$('speed').oninput=()=>{$('bpm').textContent=$('speed').value+' bpm';update()}
$('mute').onclick=()=>{
 muted=!muted;$('mute').textContent=muted?'Unmute':'Mute';$('mute').setAttribute('aria-pressed',muted)
 if(!muted)audio();else $('audio').textContent='Silent · follow the light.'
 if(master)master.gain.setTargetAtTime(muted?0:.52,ctx.currentTime,.012)
}
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select'))return
 if(/^[1-8]$/.test(e.key)){e.preventDefault();write(Number(e.key)-1)}
 if(e.code==='Space'&&!e.target.closest('button,a,summary')){e.preventDefault();play()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
change();new ResizeObserver(layout).observe(canvas)
})()
