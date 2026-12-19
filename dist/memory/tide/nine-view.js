'use strict'
;(()=>{
 const $=id=>document.getElementById(id)
 let k=5,step=5,mode=1,batch=0,pair=0,job=0
 const signed=x=>(x>0?'+':'')+x
 const pct=x=>(x/256).toFixed(2)+'%'
 const count=n=>n.toLocaleString('en-US')
 function press(id,i){
  Array.from($(id).children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 }
 function group(id,fn){
  Array.from($(id).children).forEach((b,i)=>b.onclick=()=>{press(id,i);fn(i)})
 }
 function draw(){
  const {paths,bet}=Nine.twins(Fork,replayWorld,k)
  const x=i=>23+i*54,y=v=>102-3.45*v
  const [a,b]=paths.map(p=>p[step])
  let svg='<defs><radialGradient id="light"><stop stop-color="#fff0bb" stop-opacity=".5"/><stop offset="1" stop-color="#ffdf7100"/></radialGradient></defs>'
  for(const v of [-16,-8,0,8,16])svg+='<path stroke="#bedaff" opacity="'+(v?.14:.48)+'" d="M8 '+y(v)+'H305"/><text x="340" text-anchor="end" y="'+(y(v)+5)+'">'+signed(v)+'</text>'
  svg+='<path d="M'+x(step)+' 28v148" stroke="#ffe4a0" opacity=".65" stroke-dasharray="2 3"/>'
  paths.forEach((p,d)=>{
   const c=d?'#d4baff':'#76ffe7'
   const points=p.map((v,i)=>[x(i),y(v)])
   const trail=part=>'<polyline fill="none" stroke-width="3" stroke="'+c+'" '+(d?'stroke-dasharray="6 4"':'')+' points="'+part.join(' ')+'"/>'
   svg+='<g opacity=".24">'+trail(points)+'</g>'+trail(points.slice(0,step+1))
   points.forEach(([px,py],i)=>{
    if(step===i)svg+='<circle cx="'+px+'" cy="'+py+'" r="27" fill="url(#light)"/>'
    svg+='<g transform="translate('+px+' '+py+')" stroke="'+c+'" stroke-width="2" fill="#0b2141" opacity="'+(i<=step?1:.5)+'">'+(d?'<path d="M0 -6L6 0 0 6 -6 0Z"/>':'<circle r="'+(p[i]===paths[1][i]?9:5)+'"/>')+'</g>'
    if(i)svg+='<text x="'+px+'" y="'+(d?199:18)+'" text-anchor="middle" style="fill:'+c+'">'+(p[i]-Math.trunc(p[i-1]*k/8)>0?'R':'L')+'</text>'
   })
  })
  $('paths').innerHTML=svg
  $('paths').setAttribute('aria-label','Training readings '+paths[0].join(', ')+'. Reverse readings '+paths[1].join(', ')+'.')
  $('detail').innerHTML='<div class="row"><span>● Training <b>'+signed(a)+'</b></span><span>◆ Reverse <b>'+signed(b)+'</b></span></div>'+
   (step?paths.map(p=>{
    const keep=Math.trunc(p[step-1]*k/8)
    return signed(keep)+(p[step]>keep?' + 8':' − 8')+' = '+signed(p[step])
   }).join(' &nbsp; · &nbsp; '):'Starting readings before these five splashes')
  $('story').textContent=(k===5?'Both trails end at +9. ':'The trails now end at +7 and +9. ')+
   'In training at +9, lunch fell left '+bet.left+' times and right '+(bet.right===1?'once':bet.right+' times')+'. In Reverse, Pip reaches '+(bet.bet===1?'right and misses.':'left and catches it!')+' Lunch falls left in both examples.'
  press('steps',step)
 }
 group('fraction',i=>{k=i?2:5;draw()})
 group('steps',i=>{step=i;draw()})
 draw()
 function render(rows){
  const z=Nine.report(rows,pair),n=pair?3:9
  const bar=(name,hits,c)=>'<div class="score"><b>'+pct(hits)+'</b>'+name+'<div><i style="background:'+c+';width:'+pct(hits)+'"></i></div></div>'
  $('result').innerHTML='<strong>'+Fork.worlds[mode]+' · 25,600 lunches</strong> · White line at 50%'+
   bar('Pip’s learned guesses',z.base,'#76ffe7')+bar('After flipping ±'+n,z.flipped,'#ffe4a0')+
   '<p><strong>'+signed(z.mean.toFixed(2))+' percentage points</strong><br>95% interval from '+(z.mean-z.half).toFixed(2)+' to '+(z.mean+z.half).toFixed(2)+'.</p>'+
   '<p>At ±'+n+', Pip caught '+count(z.wins)+' of '+count(z.visits)+' lunches. After the flip, Pip catches '+count(z.visits-z.wins)+'. A coin on those turns would give '+pct(z.base-z.wins+z.visits/2)+' overall.</p>'+
   '<p class="small">Unchanged controls · Change '+pct(z.change)+' · Latest '+pct(z.latest)+'</p>'
 }
 const cache=new Map()
 function run(){
  const token=++job,start=Nine.ids[batch],key=start+mode
  $('water').textContent=['Lunch usually copies the side from two meals ago.','Lunch usually avoids the side from two meals ago.','A fair toss picks the next side.'][mode]
  $('sample').textContent='Oceans 0'+start+'–0'+(start+99)+' · 256 test meals each'
  if(cache.has(key))return render(cache.get(key))
  $('result').textContent='Replaying 100 oceans…'
  let i=0
  function prepare(){
   if(job!==token)return
   const limit=performance.now()+12
   do{Fork.run(start+i++,mode,5,replayWorld)}while(i<100&&performance.now()<limit)
   if(i<100)return setTimeout(prepare,0)
   const rows=Nine.measure(Fork,replayWorld,start,mode)
   cache.set(key,rows);render(rows)
  }
  setTimeout(prepare,0)
 }
 group('future',i=>{mode=i;run()})
 group('batch',i=>{batch=i;run()})
 group('edit',i=>{pair=i;run()})
 $('csv').onclick=()=>{
  const a=document.createElement('a')
  a.download='nine.csv';a.href=URL.createObjectURL(new Blob([Nine.csv(Fork,replayWorld)],{type:'text/csv'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 run()
})()
