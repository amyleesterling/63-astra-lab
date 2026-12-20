'use strict';
(()=>{
 const $=id=>document.getElementById(id),canvas=$('view'),ctx=canvas.getContext('2d')
 const buttons=[...document.querySelectorAll('.specimens button')]
 const ids=[485574832,486111903,479704527],files=[496001063,500961609,491119550]
 const colors=['#62ffeb','#ffa3d7'],gold='#ffe193'
 const units=d=>d.toFixed(1)+' µm',reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let backdrop,model,tree,title,raf=0,drag=null,rot=0,f=0,w,h
 function select(i){
  halt()
  backdrop=null;model=depthCase(cells[i],crossings[i])
  tree=cells[i].map(p=>[p[0]/100,p[1]/100,p[2]/100,p[4],p[6]])
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  title='ABC'[i]+' · '+(i===2?'Basal':'Apical')+' · '+ids[i]
  $('where').textContent=title
  $('file').href='https://api.brain-map.org/api/v2/well_known_file_download/'+files[i]
  $('file').textContent='SWC '+ids[i]
  const [a,b]=model.paths.map(p=>p.length)
  $('result').textContent='On cell '+'ABC'[i]+', the circle travels '+units(a)+' to the fork and the diamond travels '+units(b)+'. That’s '+units(a+b)+' along the two branches, compared with '+units(model.gap)+' straight through space.'
  rot=0;f=0;paint();announce()
 }
 function size(){
  const d=Math.min(devicePixelRatio||1,2)
  backdrop=null;w=canvas.clientWidth;h=canvas.clientHeight
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  ctx.setTransform(d,0,0,d,0,0)
  if(model)paint()
 }
 function stroke(points,color,width,alpha=1){
  ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width
  ctx.beginPath()
  for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.stroke();ctx.globalAlpha=1
 }
 function halo([x,y],color,r){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color+'b0');g.addColorStop(.32,color+'4c');g.addColorStop(1,color+'00')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function marker([x,y],shape,color){
  halo([x,y],color,24)
  ctx.beginPath()
  if(shape===1){ctx.moveTo(x,y-11);ctx.lineTo(x+11,y);ctx.lineTo(x,y+11);ctx.lineTo(x-11,y);ctx.closePath()}
  else ctx.arc(x,y,shape===2?10:6,0,2*Math.PI)
  ctx.fillStyle='#051228';ctx.fill();ctx.lineWidth=2.4;ctx.strokeStyle=color;ctx.stroke()
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,2.4,0,2*Math.PI);ctx.fill()
 }
 function paint(){
  const {marks,paths,gap}=model
  const angle=rot*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
  const origin=marks[0].map((x,k)=>(x+marks[1][k])/2)
  const all=paths.flatMap(p=>p.points)
  const radius=Math.max(...all.map(([x,y,z])=>Math.hypot(x-origin[0],z-origin[2])))
  const hi=Math.max(...all.map(p=>p[1])),lo=Math.min(...all.map(p=>p[1]))
  const scale=Math.min((w-64)/(2*radius),(h-94)/(hi-lo))
  const project=([x,y,z])=>[w/2+((x-origin[0])*c-(z-origin[2])*s)*scale,h/2+4+((hi+lo)/2-y)*scale]
  ctx.clearRect(0,0,w,h);ctx.lineJoin=ctx.lineCap='round'
  // During playback the view is fixed. Reuse the surrounding arbor.
  if(!backdrop||backdrop.rot!==rot){
   const projected=tree.map(project),lines=new Path2D()
   for(let i=1;i<tree.length;i++){
    const [x,y]=projected[i],parent=tree[i][3]
    if(tree[i][4]===2)continue
    const [a,b]=projected[parent]
    if(Math.max(x,a)<0||Math.min(x,a)>w||Math.max(y,b)<0||Math.min(y,b)>h)continue
    lines.moveTo(a,b);lines.lineTo(x,y)
   }
   backdrop={rot,lines}
  }
  ctx.strokeStyle='#83bcff77';ctx.lineWidth=1.5;ctx.stroke(backdrop.lines)
  const ends=marks.map(project),now=paths.map(p=>p.at(f))
  if(rot>0){
   ctx.setLineDash([4,5]);stroke(ends,gold,1.6,.9);ctx.setLineDash([])
  }
  paths.forEach(({points},i)=>{
   const route=points.map(project),trail=now[i].trail.map(project)
   stroke(route,colors[i],8,.09);stroke(route,colors[i],2,.7)
   stroke(trail,colors[i],10,.23);stroke(trail,colors[i],3.4);stroke(trail,'#fff',1)
  })
  if(f>0)ends.forEach(p=>halo(p,gold,9))
  if(f===1)marker(project(now[0].point),2,gold)
  else for(const i of [1,0])marker(project(now[i].point),i,colors[i])
  const bar=[1,2,5,10,20,50,100].filter(n=>n*scale<=w*.23).at(-1)||1
  ctx.font='13px Body, sans-serif';ctx.fillStyle='#ecfaff'
  stroke([[16,h-14],[16+scale*bar,h-14]],'#ecfaff',2.5)
  ctx.fillText(bar+' µm',16,h-23)
  $('angle').textContent=rot===0?'Front':rot===90?'Side':rot+'°'
  $('turn').value=rot;$('trace').value=Math.round(f*100)
  $('degrees').textContent=rot+'°';$('percent').textContent=$('trace').value+'%'
  $('turn').setAttribute('aria-valuetext',rot+' degrees, projected gap '+units(gap*s))
  $('trace').setAttribute('aria-valuetext',$('trace').value+' percent to the shared fork')
  const text=f===1?'One shared fork. The circle and diamond meet here, away from the crossing.':
   f>0?'To the fork · Circle '+units(paths[0].length*(1-f))+' left · Diamond '+units(paths[1].length*(1-f))+' left':
   rot===0?'The circle and diamond line up. Turn 90° to uncover the depth.':
   rot===90?'The marks are '+units(gap)+' apart. Follow both branches to their shared fork.':
   'The marks appear '+units(gap*s)+' apart. Keep turning to see the full gap.'
  if($('reading').textContent!==text)$('reading').textContent=text
 }
 function announce(){$('spoken').textContent=title+'. '+$('reading').textContent}
 function halt(){cancelAnimationFrame(raf);raf=0;$('side').textContent='Turn 90°';$('follow').textContent=f===1?'Replay':f?'Resume':'Find fork'}
 function move(mode){
  halt()
  const tracing=mode==='follow'
  if(tracing&&f===1)f=0
  if(!tracing){f=0;$('follow').textContent='Find fork'}
  const from=tracing?f:rot,to=tracing?1:90
  const duration=tracing?3400*(1-f):1150*(90-rot)/90
  const start=performance.now()
  function frame(t){
   const a=reduced.matches||!duration?1:Math.max(0,Math.min(1,(t-start)/duration))
   if(tracing)f=from+(to-from)*a
   else rot=Math.round(from+(to-from)*a*a*(3-2*a))
   paint()
   if(a<1)raf=requestAnimationFrame(frame)
   else{halt();announce()}
  }
  $(tracing?'follow':'side').textContent='Pause'
  frame(start)
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i))
 $('front').onclick=()=>{rot=f=0;halt();paint();announce()}
 $('side').onclick=()=>{
  if($('side').textContent==='Pause'){halt();announce()}
  else move('side')
 }
 $('follow').onclick=()=>{if($('follow').textContent==='Pause'){halt();announce()}else move('follow')}
 for(const id of ['turn','trace']){
  $(id).oninput=()=>{rot=+$('turn').value;f=+$('trace').value/100;halt();paint()}
  $(id).onchange=announce
 }
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return
  halt();canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,rot}
 }
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  rot=Math.round(Math.max(0,Math.min(90,drag.rot+180*(drag.x-e.clientX)/w)));paint()
 }
 canvas.onlostpointercapture=()=>{drag=null;announce()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
 window.addEventListener('resize',size)
 size();select(0)
})()
