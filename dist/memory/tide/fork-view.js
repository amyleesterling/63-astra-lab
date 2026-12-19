'use strict'
;(()=>{
 const $=id=>document.getElementById(id)
 const modes=[...$('futures').children]
 const side=x=>x<0?'left':'right',num=x=>x>0?'+'+x:String(x)
 const colors=['#91f8e5','#cbbaff','#a3ccff']
 let mode=0,id=11200,k=2,t=0,pick=0,r,ready=false
 const canvas=$('pip'),ctx=canvas.getContext('2d')
 let anim=0
 function illustrate(){
  cancelAnimationFrame(anim)
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,1.5)
  canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d)
  const {bet,meal}=r.scores[0].rows[t]
  const start=performance.now(),animate=pick&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  function draw(now){
   const u=animate?Math.min(1,(now-start)/700):1
   ctx.clearRect(0,0,w,h)
   if(pick){
    const x=w*(.5+meal*.37),y=h*(.16+.28*u)
    const light=ctx.createRadialGradient(x,y,0,x,y,30)
    light.addColorStop(0,'#fffceb');light.addColorStop(.24,'#ffdb77');light.addColorStop(1,'#ffb62900')
    ctx.fillStyle=light;ctx.fillRect(x-30,y-30,60,60)
   }
   window.drawDrifter(ctx,w,h,t*.31+u,id,{choice:bet,phase:.5,glow:pick&&bet===meal?u*.72:0})
   if(u<1)anim=requestAnimationFrame(draw)
  }
  draw(start)
 }
 function wake(){
  const rows=r.scores.map(s=>s.rows[t])
  $('clock').textContent='Before test meal '+(t+1)
  const lines=[0,1].map(d=>{
   const food=r.food.slice(0,256+t)
   let x=0
   const values=food.map((a,i)=>{
    x=Math.trunc(x*k/8)+8*(d?(i?food[i-1]*a:1):a)
    return x
   })
   return values.slice(-12)
  })
  const limit=Math.max(12,...lines.flat().map(Math.abs))
  const points=line=>line.map((x,i)=>[41+i*28,72-x*58/limit])
  $('wake').innerHTML='<path d="M36 72H354" stroke="#557194"/><g fill="#bdd4ed" font-size="15"><text x="0" y="19">+'+limit+'</text><text x="0" y="77">0</text><text x="0" y="137">−'+limit+'</text></g>'+
   lines.map((line,d)=>'<g stroke="'+colors[d]+'"><polyline fill="none" stroke-width="2.7" stroke-dasharray="'+(d?'5 4':'none')+'" points="'+points(line).join(' ')+'"/>'+points(line).map(([x,y])=>d?'<rect x="'+(x-3)+'" y="'+(y-3)+'" width="6" height="6" fill="#12234a"/>':'<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+colors[d]+'"/>').join('')+'</g>').join('')
  $('wake').setAttribute('aria-label',lines.map((v,i)=>Fork.names[i]+' readings '+v.join(', ')).join('. '))
  $('signed').textContent='Direction '+num(rows[0].x)
  $('even').textContent='Change '+num(rows[1].x)
  const x=rows[0].x,base=8*Math.sign(x),rem=x-base
  $('decode').textContent='Direction reads '+num(x)+'. Subtract '+num(base)+' and '+num(rem)+' remains. Our check calls that '+side(rows[0].old)+'. Two meals ago lunch was on the '+side(r.food[t+254])+'. Change bets '+side(rows[1].bet)+' and Latest bets '+side(rows[2].bet)+'.'
 }
 function meal(){
  const row=r.scores[0].rows[t]
  $('number').textContent=t+1;$('turn').value=t+1
  document.querySelectorAll('#past b').forEach((b,i)=>b.textContent=side(r.food[t+254+i]))
  $('reading').textContent='When the paddle read '+num(row.x)+' in training, lunch fell left '+row.left+' times and right '+row.right+' times. '+(row.left===row.right?'Ties go right. ':'')+'Pip bets '+side(row.bet)+'.'
  $('follow').hidden=$('oppose').hidden=!!pick;$('more').hidden=!pick
  $('more').textContent=t===255?'First meal':'Next meal'
  $('answer').textContent=pick?'Lunch fell '+side(row.meal)+'. '+(pick===row.meal?'You caught it!':'You missed it.')+' Pip has '+row.hits+' of '+(t+1)+' right.':'Will you follow Pip or reach the other way?'
  illustrate();wake()
 }
 function summarize(){
  if(!ready)return
  const batch=Fork.batch(mode,k,replayWorld)
  const pct=d=>Fork.summary(batch,d).mean.toFixed(2)
  $('bars').innerHTML=Fork.names.map((name,d)=>'<div style="--color:'+colors[d]+'"><b>'+pct(d)+'%</b>'+name+'<i><span style="width:'+pct(d)+'%"></span></i></div>').join('')+'<p class="small">The white mark is a coin flip, 50%.</p>'
  const recall=batch.reduce((a,b)=>a+b.scores[0].recalled,0)
  $('headline').textContent='The direction trace gave us the older side '+(recall/256).toFixed(2)+'% of the time. Pip guessed the next side '+pct(0)+'% of the time.'
  $('interval').textContent=[1,2].map(d=>{
   const {mean,half}=Fork.summary(batch,0,d)
   return 'Direction minus '+Fork.names[d]+' averaged '+mean.toFixed(2)+' points ('+(mean-half).toFixed(2)+' to '+(mean+half).toFixed(2)+').'
  }).join(' ')
 }
 function set(){
  pick=0
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
  $('rule').textContent=['Lunch still copies two turns back about 9 times in 10.','Now lunch takes the opposite side about 9 times in 10.','A new, fair toss picks lunch each turn.'][mode]
  $('keep').value=k;$('amount').textContent=k*12.5+'%'
  const label=String(id).padStart(6,'0')
  $('world').textContent='Ocean '+label;$('world').href='../../tomorrow/?world='+label+'#watch'
  r=Fork.run(id,mode,k,replayWorld,true)
  meal();summarize()
 }
 modes.forEach((b,i)=>b.onclick=()=>{mode=i;set()})
 $('turn').oninput=e=>{t=+e.target.value-1;pick=0;meal()}
 $('keep').oninput=e=>{k=+e.target.value;set()}
 $('first').onclick=()=>{t=0;pick=0;meal()}
 $('quarter').onclick=()=>{k=2;set()}
 $('another').onclick=()=>{id=id===11299?11200:id+1;set()}
 $('five').onclick=()=>{k=5;mode=1;set();$('bars').scrollIntoView({block:'center'})}
 $('example').onclick=()=>{k=2;mode=t=0;id=11200;set();$('futures').scrollIntoView()}
 function bet(m){pick=r.scores[0].rows[t].bet*m;meal();$('more').focus({preventScroll:true})}
 $('follow').onclick=()=>bet(1)
 $('oppose').onclick=()=>bet(-1)
 $('more').onclick=()=>{t=(t+1)%256;pick=0;meal();$('follow').focus({preventScroll:true})}
 $('csv').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([Fork.csv(replayWorld)],{type:'text/csv'}))
  a.download='fork.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 set()
 new ResizeObserver(illustrate).observe(canvas)
 // Reuse the original simulator unchanged. Cache just the side sequences.
 let i=0
 function warm(){
  const end=performance.now()+12
  do{Fork.run(11200+i++,2,2,replayWorld)}while(i<100&&performance.now()<end)
  if(i<100)setTimeout(warm,0)
  else{ready=true;summarize()}
 }
 setTimeout(warm,0)
})()
