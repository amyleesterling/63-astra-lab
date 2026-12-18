'use strict'
;(()=>{
 const $=id=>document.getElementById(id),canvas=$('cell'),ctx=canvas.getContext('2d')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const files=[496001063,500961609,491119550]
 let tree,cell,path,d,shade,box,scale,width,height,apical=true,follow=!motion.matches
 let frame=0,stop=0,start=0,last=0,elapsed=0,duration=0,chapter='',returnTo=null
 const um=t=>(Math.abs(t)/10).toFixed(1)+' µm'
 const clamp=(a,b,x)=>Math.min(b,Math.max(a,x))
 function size(){
  width=canvas.clientWidth;height=canvas.clientHeight
  const dpi=Math.min(devicePixelRatio||1,2)
  canvas.width=Math.round(width*dpi);canvas.height=Math.round(height*dpi)
  ctx.setTransform(dpi,0,0,dpi,0,0)
  ctx.lineCap=ctx.lineJoin='round'
  draw()
 }
 function light(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'white');g.addColorStop(.1,color);g.addColorStop(.33,color+'65');g.addColorStop(1,color+'00')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function stroke(points,ink,w){
  ctx.beginPath();ctx.moveTo(...points[0])
  for(let i=1;i<points.length;i++)ctx.lineTo(...points[i])
  ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.stroke()
 }
 function draw(){
  const c=ctx,w=width,h=height
  c.clearRect(0,0,w,h)
  const fit=Math.min((w-66)/box.w,(h-95)/box.h)
  const focus=path.at(d)
  // Smooth the camera only. The marker always lies on a traced segment.
  let x=0,y=0
  for(let j=-10;j<=10;j++){
   const p=path.at(d+j*25)
   x+=p[0]/21;y+=p[1]/21
  }
  scale=follow?Math.max(fit,Math.min(w,h)/17800):fit
  const cx=follow?x:box.x,cy=follow?y:box.y
  const xy=p=>[w/2+(p[0]-cx)*scale,h/2+(follow?0:14)-(p[1]-cy)*scale]
  const pts=cell.map(xy),pin=xy(focus)
  for(let i=1;i<240;i++){
   c.fillStyle=i%5?'#b4f3ff4d':'#a5b3ff80'
   c.fillRect((i*93.73+w-cx*scale*.07)%w,(i*i*17.82+h+cy*scale*.07)%h,i%7?1:2,1.5)
  }
  for(const [key,ids] of shade){
   const [color,radius]=key.split(' ')
   c.beginPath()
   for(const i of ids){
    const [a,b]=pts[i],[u,v]=pts[cell[i][4]]
    if(Math.min(a,u)>w+15||Math.max(a,u)<-15||Math.min(b,v)>h+15||Math.max(b,v)<-15)continue
    c.moveTo(a,b);c.lineTo(u,v)
   }
   for(const [alpha,thick] of [['0b',9],['24',3],['9f',0]]){
    c.strokeStyle=color+alpha;c.lineWidth=thick+Number(radius)*Math.min(1.4,scale*65);c.stroke()
   }
  }
  const junction=path.forks.find(v=>v.d===d)
  if(junction){
   c.setLineDash([2,6]);stroke(junction.branch.map(i=>pts[i]),'#ffb5f0',3);c.setLineDash([])
   light(...pts[junction.alt],13,'#ff97eb')
  }
  const soma=path.ids.indexOf(0)
  for(const [ids,color] of [[path.ids.slice(0,soma+1),'#77ffed'],[path.ids.slice(soma),'#ffce79']]){
   const line=ids.map(i=>pts[i])
   stroke(line,color+'14',13);stroke(line,color+'40',6);stroke(line,color,2.2)
  }
  for(const f of path.forks)light(...pts[f.id],7,'#b6fff7')
  light(...pts[0],clamp(19,56,cell[0][3]*scale*.32),'#7bdfff')
  light(...pin,23,d>0?'#ffbe50':'#7dfff3')
  c.beginPath();c.arc(...pin,10,0,Math.PI*2);c.strokeStyle='#06243b';c.lineWidth=4;c.stroke()
  c.strokeStyle='#ffffff';c.lineWidth=2;c.stroke()
  if(follow){
   const s=Math.min(65/box.w,Math.min(126,h*.35)/box.h)
   const map=p=>[46+(p[0]-box.x)*s,h-18-(box.y+box.h/2-p[1])*s]
   c.fillStyle='#030c20de';c.fillRect(5,h-26-box.h*s,82,box.h*s+20)
   c.beginPath()
   cell.forEach((v,i)=>{if(i){c.moveTo(...map(v));c.lineTo(...map(cell[v[4]]))}})
   c.strokeStyle='#8bbae89c';c.lineWidth=.8;c.stroke()
   stroke(path.ids.map(i=>map(cell[i])),'#76ffeb',1.4)
   light(...map(focus),9,'#fff0af')
  }
  const r=[1,2,5,10,20,50,100,200].filter(n=>n*100*scale<=Math.min(w*.28,115)).pop()||1
  if($('bar').style.width!==r*100*scale+'px')$('bar').style.width=r*100*scale+'px'
  if($('bar').textContent!==r+' µm')$('bar').textContent=r+' µm'
 }
 function refresh(){
  const f=path.forks.find(v=>v.d===d),ahead=path.forks.filter(v=>v.d>d)
  const state=frame?'Pause':d===path.end?'Replay':d===0?'Trace axon':d===path.start?'Play':'Continue'
  const reading=d<0?um(d)+' to soma':d===0?'Soma center':um(d)+' out'
  $('reading').textContent=reading
  const count=d>=0?'Axon · '+um(path.end):ahead.length+(ahead.length===1?' fork ahead':' forks ahead')
  if($('count').textContent!==count)$('count').textContent=count
  $('distance').value=d;$('distance').setAttribute('aria-valuetext',reading)
  if($('play').textContent!==state)$('play').textContent=state
  $('next').disabled=!ahead.length
  $('fork').hidden=!f||!!frame
  const label=frame?null:f
  let title,words
  if(label){
   title='Two ways to get here'
   words='You came '+um(d-path.start)+'. The dotted arm runs '+um(cell[f.alt][5]+d)+' to another tip. Start there and press Play to meet this same fork.'
  }else if(d===path.end){
   title='The last traced point';words='The gold line ends here. Where the axon went next is missing from this reconstruction.'
  }else if(d>0){
   title='Along the axon';words='Follow the gold line away from the cell body. We only have a fragment of this axon.'
  }else if(d===0){
   title='At the cell body';words='You traced '+um(path.start)+' inward. Would the cell fire? Shape alone can’t tell us. Choose Trace axon to explore a possible way out.'
  }else if(returnTo!==null){
   title='A different beginning';words='The guide will pause at the fork you chose. From there, the rest of the path is shared.'
  }else{
   title=apical?'From the crown':'From the side'
   words='The white ring follows a single '+(apical?'apical':'basal')+' dendrite. The light and timing are invented. The branch is traced.'
  }
  if(chapter!==title+words){chapter=title+words;$('chapter').textContent=title;$('caption').textContent=words}
  draw()
 }
 function pause(){cancelAnimationFrame(frame);frame=0}
 function seek(value){pause();returnTo=null;d=value;refresh()}
 function choose(tip,meet=null){
  pause();path=tree.route(tip);returnTo=meet;d=path.start
  $('distance').min=d;$('distance').max=path.end
  $('crown').setAttribute('aria-pressed',apical);$('side').setAttribute('aria-pressed',!apical)
  refresh()
 }
 function load(){
  const i=$('specimen').selectedIndex
  $('file').href='https://api.brain-map.org/api/v2/well_known_file_download/'+files[i]
  cell=cells[i];tree=passageTree(cell)
  const xs=cell.map(v=>v[0]),ys=cell.map(v=>v[1])
  box={x:(Math.min(...xs)+Math.max(...xs))/2,y:(Math.min(...ys)+Math.max(...ys))/2,w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}
  shade=new Map()
  cell.forEach((v,j)=>{
   if(!j)return
   const hue=v[6]===2?'#ffbb63':v[6]===3?'#67cfff':'#b5a0ff'
   const key=hue+' '+clamp(1,5,Math.round(v[3]/230))
   if(!shade.has(key))shade.set(key,[])
   shade.get(key).push(j)
  })
  choose(tree.longest(apical?4:3))
 }
 function tick(now){
  elapsed+=Math.max(0,now-last);last=Math.max(now,last)
  if(elapsed>=duration){seek(stop);return}
  const t=elapsed/duration
  d=start+(stop-start)*t*t*(3-2*t)
  frame=requestAnimationFrame(tick);refresh()
 }
 $('play').onclick=()=>{
  if(frame){pause();refresh();return}
  if(d===path.end)d=path.start
  start=d;stop=returnTo??(d<0?0:path.end)
  duration=clamp(5000,52000,(stop-start)*7)
  last=performance.now();elapsed=0;frame=requestAnimationFrame(tick);refresh()
 }
 $('distance').oninput=e=>seek(Number(e.target.value))
 $('next').onclick=()=>{const f=path.forks.find(v=>v.d>d);if(f)seek(f.d)}
 $('body').onclick=()=>seek(0)
 $('fork').onclick=()=>{
  const f=path.forks.find(v=>v.d===d)
  if(f){choose(f.alt,d);$('play').focus({preventScroll:true})}
 }
 $('specimen').onchange=load
 $('restart').onclick=()=>choose(path.tip)
 $('side').onclick=()=>{apical=false;choose(tree.longest(3))}
 $('crown').onclick=()=>{apical=true;choose(tree.longest(4))}
 function camera(on){follow=on;$('view').setAttribute('aria-pressed',on);draw()}
 $('view').onclick=()=>camera(!follow)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();refresh()}})
 motion.addEventListener('change',e=>{if(e.matches){pause();camera(false);refresh()}})
 width=canvas.clientWidth;height=canvas.clientHeight
 load();camera(follow);size()
 if(location.hash==='#fork')seek(path.forks[0].d)
 new ResizeObserver(size).observe(canvas)
})()
