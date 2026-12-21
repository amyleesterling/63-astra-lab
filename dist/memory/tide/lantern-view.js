'use strict'
;(()=>{
 const $=id=>document.getElementById(id),L=Lantern
 const side=s=>s>0?'right':'left',pct=x=>x.toFixed(2)+'%',num=x=>x>0?'+'+x:String(x).replace('-','−')
 const cache=new Map()
 let mode=0,batch=0,mask=12,rows=[],frame=0
 const buttons=id=>Array.from($(id).querySelectorAll('button'))
 const mark=(id,which)=>buttons(id).forEach((b,i)=>b.setAttribute('aria-pressed',i===which))
 function draw(){
  const t=+$('meal').value-257,s=rows[0].steps[t],bet=L.guess(mask,s.i)
  $('tick').textContent=t+257
  $('light').style.left=(s.i+.5)*25+'%'
  buttons('wires').forEach((b,i)=>{
   if(s.i===i)b.setAttribute('aria-current','true')
   else b.removeAttribute('aria-current')
  })
  const reading='Two ago '+side(s.older)+', last '+side(s.latest)+'. Paddle '+num(s.x)+'. Pip reaches '+side(bet)+'. Lunch is '+side(s.side)+'.'
  $('turnText').textContent=reading
  $('meal').setAttribute('aria-valuetext','Meal '+(257+t)+'. '+reading)
  $('lunch').style.left=s.side>0?'88%':'12%'
  const canvas=$('pip'),w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,1.6)
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d)
  window.drawDrifter(ctx,w,h,t*.32,rows[0].id,{phase:.5,choice:bet,glow:bet===s.side ? .65 : 0})
 }
 function update(){
  const {p}=L.oceans[mode],score=L.stats(rows,mask).mean
  $('score').textContent=rows.length===100?pct(score)+' caught':'Replaying…'
  $('status').textContent=rows.length<100?'':mode===2?'No reliable clue':score>=85?'Goal reached!':'Goal 85%'
  buttons('wires').forEach((b,i)=>{
   const a=L.guess(mask,i)
   b.querySelector('b').textContent=a>0?'→':'←'
   b.setAttribute('aria-label','Paddle '+L.bins[i].replaceAll('−','minus ')+'. Reach '+side(a)+'. Flip to '+side(-a))
  })
  $('clue').textContent=mask===12?'Latest follows the side you just saw. Try flipping only the two middle arrows.':
   mask===9||mask===6?'Folded treats a swing and its mirror image alike. It knows whether the last two meals matched, but loses their sides.':
   mask===10?'You recovered the older meal from the size and sign of the swing. Keep this signal and change oceans.':
   mask===5?'Every bet goes against the older meal. Which ocean rewards that?':
   mask===0||mask===15?'Pip always goes '+side(L.guess(mask,0))+'. The paddle is still moving.':
   'A small swing points away from the older meal. A big swing points toward it.'
  buttons('patterns').forEach((b,i)=>{if(i<3)b.setAttribute('aria-pressed',mask===[12,9,10][i])})
  draw()
  if(rows.length!==100)return
  const gap=L.stats(rows,mask,9)
  $('bars').innerHTML=[['Yours',mask],['Latest',12],['Folded',9]].map(([name,m])=>{
   const a=L.stats(rows,m).mean
   return '<div><div class="row"><b>'+name+' · '+L.label(m)+'</b>'+pct(a)+'</div><i><span style="width:'+a+'%"></span></i></div>'
  }).join('')
  $('gap').textContent='Yours '+pct(score)+'. Difference from Folded '+gap.mean.toFixed(2)+' points. Approximate 95% interval '+(gap.mean-gap.half).toFixed(2)+' to '+(gap.mean+gap.half).toFixed(2)+'.'
  $('bill').textContent='Same bill for all 16 signals · '+(rows.reduce((a,r)=>a+r.paid,0)/100).toFixed(2)+' model work units per ocean on average. The dashed line marks 50%.'
  buttons('all').forEach((b,i)=>{
   b.setAttribute('aria-pressed',mask===i)
   const cells=b.closest('tr').cells
   cells[1].textContent=pct(L.expected(i,p))
   cells[2].textContent=pct(L.stats(rows,i).mean)
  })
 }
 function load(){
  cancelAnimationFrame(frame)
  mark('oceans',mode);mark('batch',batch)
  $('rule').textContent=['Return · 9 times in 10, lunch copies the side from two turns ago.','Reverse · 9 times in 10, lunch goes opposite the side from two turns ago.','Random · Each side is equally likely. No fixed signal can reliably reach 85%.'][mode]
  const start=L.oceans[mode].start+12500*batch
  const label=String(start).padStart(6,'0')
  $('world').href='../../tomorrow/?world='+label+'#watch'
  $('world').textContent='Ocean '+label+' ↗'
  if(!cache.has(start))cache.set(start,[L.run(start,replayWorld,true)])
  rows=cache.get(start)
  $('bars').textContent=$('gap').textContent=$('bill').textContent=''
  const pending=rows.length<100
  $('save').disabled=pending;$('all').hidden=pending
  update()
  function more(){
   const end=performance.now()+7
   do{rows.push(L.run(start+rows.length,replayWorld))}while(rows.length<100&&performance.now()<end)
   if(rows.length<100)frame=requestAnimationFrame(more)
   else{$('save').disabled=false;$('all').hidden=false;update()}
  }
  if(pending)frame=requestAnimationFrame(more)
 }
 $('wires').innerHTML=L.bins.map(label=>'<button><span>'+label+'</span><b></b></button>').join('')
 $('all').innerHTML=Array.from({length:16},(_,i)=>'<tr><td><button>'+L.label(i)+'</button></td><td></td><td></td></tr>').join('')
 buttons('all').forEach((b,i)=>b.onclick=()=>{mask=i;update()})
 buttons('wires').forEach((b,i)=>b.onclick=()=>{mask^=1<<i;update()})
 buttons('patterns').forEach((b,i)=>b.onclick=()=>{mask=[12,9,10,15-mask][i];update()})
 buttons('oceans').forEach((b,i)=>b.onclick=()=>{mode=i;load()})
 buttons('batch').forEach((b,i)=>b.onclick=()=>{batch=i;load()})
 $('meal').oninput=draw
 $('different').onclick=()=>{
  const t=+$('meal').value-257,steps=rows[0].steps
  for(let j=1;j<256;j++){
   const next=(t+j)%256
   if(steps[next].i!==steps[t].i){$('meal').value=257+next;draw();break}
  }
 }
 $('save').onclick=()=>{
  const url=URL.createObjectURL(new Blob([L.csv(rows)],{type:'text/csv'}))
  const a=document.createElement('a');a.href=url;a.download='lantern-'+rows[0].id+'.csv';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),3000)
 }
 load()
 if(window.ResizeObserver)new ResizeObserver(draw).observe($('pip'))
 else addEventListener('resize',draw)
})()
