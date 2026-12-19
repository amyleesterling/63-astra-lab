'use strict'
;(()=>{
 const $=id=>document.getElementById(id)
 const canvas=$('trees'),c=canvas.getContext('2d'),base=document.createElement('canvas'),bg=base.getContext('2d')
 const range=$('distance'),counts=document.querySelectorAll('#counts b')
 const colors=['#63eeff','#c0a1ff','#ff99bf'],letters='ABC'
 const units=d=>Number(d/10).toLocaleString('en-US',{maximumFractionDigits:1})+' µm'
 const insights={
  0:[
   'C has the most dots near the cell body. Choose Basal to see where 33 of its 37 dots come from.',
   'Only one branch of C reaches this mark. What do you think will happen at 500 µm?',
   'C has eleven dots up in its crown. Go back to 300 µm and see how many branches led to them.',
   'Only B reaches this far. A ran out of traced branches just 2.4 µm ago.'
  ],
  4:[
   'Near the cell body, B leads with eight apical branches at this mark.',
   'A and B each have two dots. Turn the trees to separate lines that look close together.',
   'C’s single stem at 300 µm has split again and again. Count its eleven marks.',
   'One branch of B is still going. The last traced tip is at 754.6 µm.'
  ],
  3:[
   'At this distance C has as many basal dots as A and B combined, plus two.',
   'Ten marks each for A and B. C still has 27.',
   'Only C has basal branches this far out. Its eight gold dots can overlap in this view.',
   'Two paths remain in C. Move the ruler to the far right to find the last tip.'
  ]
 }
 const notes=[
  'C has the shortest route to its farthest tip, yet it has the most dendrite altogether. Switch between Basal and Apical above to find out why.',
  '', '',
  'C has more traced basal dendrite than A and B put together. These are the branches spreading out near the cell body.',
  'B has the most apical dendrite in this trio. C’s many short branches near the top all share a long stem.'
 ]
 let type=0,trees,angle=0,w,h,pixel,s,cy,cs,sn,raf=0,stops,drag
 let zoom=false,centers
 const u=v=>v[0]*cs-v[2]*sn
 const px=(v,i)=>w*(i+.5)/3+s*(u(v)-centers[i].x)
 const py=(v,i)=>cy-s*(v[1]-centers[i].y)
 function clip(ctx,i){
  ctx.save()
  ctx.beginPath();ctx.rect(i*w/3,0,w/3,h);ctx.clip()
 }
 function flare(ctx,x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#fffff6');g.addColorStop(.14,color);g.addColorStop(.4,color+'5c');g.addColorStop(1,color+'00')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 function backdrop(){
  cs=Math.cos(angle*Math.PI/180);sn=Math.sin(angle*Math.PI/180)
  let top=0,bottom=0,span=0
  for(const tree of trees)for(const {b} of tree.edges){
   span=Math.max(span,Math.hypot(b[0],b[2]))
   top=Math.max(top,b[1]);bottom=Math.min(bottom,b[1])
  }
  s=Math.min((w/6-8)/span,(h-30)/(top-bottom))
  cy=h/2+s*(top+bottom)/2
  centers=trees.map(tree=>{
   const dots=tree.marks(+range.value)
   if(!zoom||!dots.length)return {x:0,y:0,empty:zoom}
   const xs=dots.map(u),ys=dots.map(v=>v[1])
   const left=Math.min(...xs),right=Math.max(...xs),low=Math.min(...ys),high=Math.max(...ys)
   return {x:(left+right)/2,y:(high+low)/2,dx:right-left,dy:high-low}
  })
  if(zoom){
   cy=h/2
   const dx=Math.max(8000,...centers.map(t=>t.dx||0)),dy=Math.max(8000,...centers.map(t=>t.dy||0))
   s=Math.max(s,Math.min((w/3-26)/dx,(h-34)/dy))
  }
  const bar=[10,20,50,100,200,300].find(n=>s*n*100>=55)||300
  $('bar').style.width=bar*100*s+'px';$('bar').textContent=bar+' µm'
  $('angle').textContent=angle+'°'
  bg.clearRect(0,0,w,h)
  // A fixed dust field and additive strokes keep the fine tracings visible.
  for(let i=1;i<320;i++){
   bg.fillStyle=i%7?'#bcdbff35':'#c4eaff69'
   bg.fillRect((i*137.317%100)*w/100,(i*i*27.73%100)*h/100,1,1)
  }
  trees.forEach(({edges},i)=>{
   if(centers[i].empty){
    bg.fillStyle=colors[i];bg.font='13px Body, sans-serif';bg.textAlign='center'
    bg.fillText('Past last tip',w*(i+.5)/3,h/2,w/3-6)
    return
   }
   clip(bg,i)
   const ink=colors[i],x=px(cells[i][0],i),y=py(cells[i][0],i)
   bg.beginPath()
   for(const {a,b} of edges){bg.moveTo(px(a,i),py(a,i));bg.lineTo(px(b,i),py(b,i))}
   for(const [width,alpha] of [[8,'0b'],[3,'22'],[1.15,'b9']]){
    bg.strokeStyle=ink+alpha;bg.lineWidth=width;bg.stroke()
   }
   bg.beginPath()
   for(const {a,b} of edges)if(b[3]>=560){bg.moveTo(px(a,i),py(a,i));bg.lineTo(px(b,i),py(b,i))}
   bg.strokeStyle=ink;bg.lineWidth=2;bg.stroke()
   flare(bg,x,y,Math.min(45,Math.max(15,s*2400)),ink)
   bg.beginPath();bg.arc(x,y,Math.max(3,s*cells[i][0][3]/10),0,2*Math.PI)
   bg.fillStyle='#fff';bg.fill();bg.stroke();bg.restore()
  })
  draw()
 }
 function draw(){
  const d=Number(range.value),index=stops.indexOf(d)
  $('value').textContent=units(d)
  range.setAttribute('aria-valuetext',units(d)+' along dendrites')
  c.clearRect(0,0,w,h);c.drawImage(base,0,0,w,h)
  const nums=trees.map(({edges,marks},i)=>{
   const dots=marks(d)
   counts[i].textContent=dots.length+(dots.length===1?' dot':' dots')
   if(centers[i].empty)return 0
   clip(c,i)
   c.beginPath()
   for(const {a,b} of edges){
    if(a[5]>=d)continue
    const t=Math.min(1,(d-a[5])/(b[5]-a[5]))
    const x=px(a,i),y=py(a,i)
    c.moveTo(x,y);c.lineTo(x+t*(px(b,i)-x),y+t*(py(b,i)-y))
   }
   c.strokeStyle=colors[i];c.lineWidth=w<520?1.2:1.6;c.stroke()
   for(const dot of dots){
    const x=px(dot,i),y=py(dot,i),r=w<520?2.5:3.5
    flare(c,x,y,r*(dots.length>8?2.4:3.5),'#ffba35')
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle='#fff9b8';c.fill()
    c.strokeStyle='#693416';c.lineWidth=.9;c.stroke()
   }
   c.restore();return dots.length
  })
  Array.from($('stops').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
  const most=Math.max(...nums),lead=nums.flatMap((n,i)=>n===most?[letters[i]]:[])
  $('insight').textContent=index>=0?insights[type][index]:
   (lead.length===3?'All three trees tie.':lead.join(' and ')+(lead.length===1?' has':' have')+' the most marks here.')+
   ' Each fork can add dots. Each traced end can take one away.'
  if(!raf)$('spoken').textContent=units(d)+'. '+nums.map((n,i)=>letters[i]+' has '+n).join(', ')+'. '+$('insight').textContent
 }
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;pixel=Math.min(devicePixelRatio||1,2)
  for(const ctx of [c,bg]){
   ctx.canvas.width=Math.round(w*pixel);ctx.canvas.height=Math.round(h*pixel)
   ctx.setTransform(pixel,0,0,pixel,0,0);ctx.lineCap='round'
  }
  backdrop()
 }
 function pause(){
  cancelAnimationFrame(raf);raf=0;$('play').textContent='Play sweep'
 }
 function choose(k){
  pause();type=k;trees=cells.map(cell=>rulerTree(cell,k))
  stops=k===3?[500,1000,1500,2000]:[500,3000,5000,7500]
  range.max=Math.max(...trees.map(t=>t.reach))
  if(k===3&&+range.value>2000)range.value=500
  for(const b of $('filters').children)b.setAttribute('aria-pressed',+b.dataset.type===k)
  $('stops').replaceChildren(...stops.map(d=>{
   const b=document.createElement('button');b.textContent=units(d)
   b.onclick=()=>{pause();range.value=d;refresh()}
   return b
  }))
  $('explain').textContent=notes[k]
  const max=Math.max(...trees.map(t=>t.length))
  $('lengths').innerHTML=trees.map(({length,reach},i)=>
   '<div class="meter"><b>'+letters[i]+'</b> · '+(['All','','','Basal','Apical'][k])+
   '<span>'+units(reach)+' longest · '+units(length)+' total</span>'+
   '<div class="track"><div style="width:'+100*length/max+'%"><i style="width:'+100*reach/length+'%"></i></div></div></div>').join('')
  resize()
 }
 for(const b of $('filters').children)b.onclick=()=>choose(+b.dataset.type)
 function refresh(){if(zoom)backdrop();else draw()}
 range.oninput=()=>{pause();refresh()}
 $('zoom').onclick=()=>{
  pause();zoom=!zoom;$('zoom').setAttribute('aria-pressed',zoom)
  $('zoom').textContent=zoom?'Whole trees':'Zoom to dots'
  backdrop()
 }
 $('play').onclick=()=>{
  if(raf){pause();draw();return}
  if(zoom)$('zoom').click()
  $('play').textContent='Pause'
  const start=performance.now(),end=+range.max
  function tick(now){
   const d=Math.max(1,Math.round((now-start)*end/14000))
   range.value=Math.min(end,d)
   if(d>=end)pause()
   else raf=requestAnimationFrame(tick)
   draw()
  }
  raf=requestAnimationFrame(tick)
 }
 function turn(a){angle=((Math.round(a)%360)+360)%360;backdrop()}
 $('turn').onclick=()=>turn(angle+45)
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return
  canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,start:angle}
 }
 canvas.onpointermove=e=>{if(drag&&e.isPrimary)turn(drag.start+270*(e.clientX-drag.x)/w)}
 canvas.onlostpointercapture=()=>{drag=null}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){pause();draw()}})
 choose(0)
 new ResizeObserver(resize).observe(canvas)
})()
