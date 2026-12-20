'use strict'
;(()=>{
 const $=id=>document.getElementById(id)
 const {readers,stats,measure,net,batch}=Energy
 let m=0,b=0,d=0,k=2,price=0,t=256,rows,steps
 const fmt=n=>n.toFixed(2),signed=n=>n>0?'+'+fmt(n):fmt(n)
 const range=r=>signed(r.lo)+' to '+signed(r.hi)
 const avg=(a,i,get)=>stats(a,r=>get(r.s[i])).mean
 const get=k=>batch(m,k,b,replayWorld)
 function mode(id,change){
  const buttons=[...$(id).children]
  buttons.forEach((el,n)=>el.onclick=()=>{
   buttons.forEach(v=>v.setAttribute('aria-pressed',v===el))
   change(n);render()
  })
 }
 function compare(){
  const a=get(1),z=get(2)
  const delta=stats(z,(r,i)=>net(r.s[0],price)-net(a[i].s[0],price))
  const diff=getter=>avg(z,0,getter)-avg(a,0,getter)
  const extra=diff(s=>s.paid),gain=diff(s=>s.hits)
  const tilt=15*Math.tanh(delta.mean/6),rad=tilt*Math.PI/180
  $('arm').style.transform='translate(170px,37px) rotate('+tilt+'deg) translate(-170px,-37px)'
  for(const sign of [-1,1])$(sign<0?'one':'two').style.transform='translate('+(170+sign*101*Math.cos(rad))+'px,'+(37+sign*101*Math.sin(rad))+'px)'
  const win=delta.lo>0?'A quarter wins':delta.hi<0?'An eighth wins':'Too close to call'
  $('verdict').innerHTML='<strong>'+win+'</strong>¼ minus ⅛ · '+signed(delta.mean)+' lunches<br>95% range · '+range(delta)
  $('priceTag').textContent=$('price').value
  $('receipt').innerHTML=[['Caught',s=>s.hits],['Energy used',s=>s.paid],['Lunch bill',s=>price*s.paid],['Net lunches',s=>net(s,price)]].map(([label,fn])=>'<tr><th>'+label+'</th><td>'+fmt(avg(a,0,fn))+'</td><td>'+fmt(avg(z,0,fn))+'</td></tr>').join('')
  $('cross').textContent=gain>0?'The averages tie at '+fmt(100*gain/extra)+' lunches per 100 units. Try the nearest whole price.':'Even for free, the quarter paddle catches fewer lunches on average. It also uses more energy.'
 }
 function table(){
  rows=get(k)
  $('fraction').textContent=k+'/8'
  readers.forEach((name,i)=>{
   const cells=$('readers').rows[i].cells
   cells[0].firstChild.setAttribute('aria-pressed',d===i)
   ;[s=>s.hits,s=>s.paid,s=>net(s,price)].forEach((f,j)=>cells[j+1].textContent=avg(rows,i,f).toFixed(1))
  })
  const gap=stats(rows,r=>r.s[0].hits-r.s[3].hits)
  $('difference').textContent='Direction minus Folded · '+signed(gap.mean)+' lunches. Paired 95% range '+range(gap)+'. Both pay the same bill at every price.'
 }
 function inspect(){
  const p=steps[t],start=Math.max(0,Math.min(t-8,495))
  const block=steps.slice(start,start+17),x=i=>18+i*19,y=n=>62-n*48/Math.max(10,...block.map(r=>Math.abs(r.z)))
  let svg='<path stroke="#a6dafa80" stroke-dasharray="3 4" d="M16 62H330"/><g fill="#aed4ed" font-size="14"><text x="0" y="17">R</text><text x="0" y="109">L</text><text x="15" y="133">'+(start+1)+'</text><text x="329" y="133" text-anchor="end">'+(start+17)+'</text></g>'
  svg+='<polyline fill="none" stroke="#81f4e7" stroke-width="2.3" points="'+block.map((r,i)=>x(i)+','+y(r.z)).join(' ')+'"/>'
  svg+=block.map((r,i)=>'<circle cx="'+x(i)+'" cy="'+y(r.z)+'" r="'+(start+i===t?6:2.8)+'" fill="'+(start+i===t?'#ffe199':'#d7ffff')+'"/>').join('')
  $('wave').innerHTML=svg
  $('tick').textContent=(t+1)+' / 512'
  $('turn').value=t+1
  $('prev').disabled=t===0;$('next').disabled=t===511
  $('device').textContent=readers[d]
  const side=n=>n<0?'left':'right'
  $('motion').textContent=(t<256?'Practice. ':'Bet '+side(p.bet)+'. ')+'Lunch landed '+side(p.side)+'. The paddle faded from '+p.x+' to '+p.y+', then moved to '+p.z+'. '+(p.work<0?'Braking released ':'The push cost ')+Math.abs(p.work)+' units.'
  $('account').textContent='Through this splash, '+fmt(p.paid)+' paid ≈ '+fmt(p.fade)+' lost to fading + '+fmt(p.brake)+' to braking + '+fmt(p.z*p.z/64)+(t===511?' released at reset.':' still stored.')
 }
 function trace(){
  steps=measure(rows[0].food,k,d,true).steps
  const brake=steps.some(p=>p.work<0)
  $('brake').disabled=!brake
  $('brake').textContent=brake?'Find braking':'No braking'
  $('world').textContent='Ocean '+String(rows[0].id).padStart(6,'0')+' ↗'
  $('world').href='../../tomorrow/?world='+String(rows[0].id).padStart(6,'0')+'#watch'
  inspect()
 }
 function render(){
  $('description').textContent=['Lunch copies the side from two turns ago about 9 times in 10.','After practice, lunch usually goes opposite the side from two turns ago.','After practice, each side is equally likely, regardless of the past.'][m]
  compare();table();trace()
 }
 $('readers').innerHTML=readers.map(n=>'<tr><th><button>'+n+'</button></th><td></td><td></td><td></td></tr>').join('')
 ;[...$('readers').querySelectorAll('button')].forEach((el,i)=>el.onclick=()=>{d=i;table();trace()})
 mode('sample',i=>b=i);mode('ocean',i=>m=i)
 $('price').oninput=e=>{price=e.target.value/100;compare();table()}
 $('keep').oninput=e=>{k=+e.target.value;table();trace()}
 $('turn').oninput=e=>{t=e.target.value-1;inspect()}
 $('prev').onclick=()=>{t--;inspect()}
 $('next').onclick=()=>{t++;inspect()}
 $('brake').onclick=()=>{for(let i=1;i<=512;i++)if(steps[(t+i)%512].work<0){t=(t+i)%512;break}inspect()}
 $('csv').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([Energy.csv(replayWorld)],{type:'text/csv'}))
  link.download='energy.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 }
 render()
})()
