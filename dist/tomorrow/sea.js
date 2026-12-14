(function(){
'use strict'
const $=id=>document.getElementById(id), initial=501208, canvas=$('drifter'), ctx=canvas.getContext('2d')
const pad=n=>String(n).padStart(6,'0'),side=x=>x?'right':'left',pc=x=>(x*100).toFixed(1)+'%',signed=x=>(x>0?'+':'')+x.toFixed(2)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let world,playing=!reduce.matches,frozen=false,visible=true,prev=0,t=0,ix=0,phase=.58,width,height,rows
function resize(){
  const box=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.75)
  width=box.width;height=box.height
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  if(world)draw()
}
new ResizeObserver(resize).observe(canvas)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;prev=0;if(visible&&world)draw()}).observe(canvas)
function setText(id,str){if($(id).textContent!==str)$(id).textContent=str}
function draw(){
  const frame=world.frames[ix],enabled=!frozen&&world.genome>=64,bit=enabled?frame.bit:0
  const guess=frozen?frame.blank:frame.guess, show=phase>=.44,hit=guess===frame.x
  if(width&&height){
    ctx.clearRect(0,0,width,height)
    window.drawDrifter(ctx,width,height,t,world.id,{choice:guess*2-1,food:show?frame.x*2-1:0,glow:show&&hit?Math.sin((phase-.44)*Math.PI/.56):0,memory:enabled,bit,phase})
  }
  ;['west','east'].forEach((id,k)=>{
    $(id).classList.toggle('reach',k===guess)
    $(id).classList.toggle('food',show&&k===frame.x)
  })
  setText('meal','Meal '+(ix+1)+' / 512')
  setText('bit',enabled?'Bit · '+bit:frozen?'Bit frozen · 0':'Memory off')
  setText('bet','Pip reaches '+side(guess)+(show?'   ·   Food '+side(frame.x)+(hit?' ✓':' ×'):'   ·   Waiting…'))
}
function frame(now){
  if(playing&&visible){
    if(!prev)prev=now
    if(now-prev>=1000/25){
      const dt=Math.min(.2,(now-prev)/1000)
      t+=dt;phase+=dt/1.8;prev=now
      if(phase>=1){phase-=1;ix=(ix+1)%512}
      draw()
    }
  }else prev=0
  requestAnimationFrame(frame)
}
function pause(flag){playing=!flag;$('play').textContent=playing?'Pause':'Play';prev=0}
$('play').onclick=()=>pause(playing)
$('step').onclick=()=>{pause(true);ix=(ix+1)%512;phase=.62;draw()}
reduce.addEventListener('change',e=>{if(e.matches)pause(true)})
function toggle(flag){
  frozen=flag
  $('switch').disabled=world.genome<64
  $('switch').textContent=world.genome<64?'Memory off':frozen?'Restore memory':'Freeze memory'
  $('switch').setAttribute('aria-pressed',String(frozen))
  $('born').classList.toggle('active',!frozen)
  $('twin').classList.toggle('active',frozen)
  draw()
}
$('switch').onclick=()=>toggle(!frozen)
function score(id,n){
  $(id).querySelector('b').textContent=pc(n/512)
  $(id).querySelector('i').style.setProperty('--rate',pc(n/512))
}
function choose(id,write=true){
  world=replayWorld(id)
  const col=Math.floor(id/100)%125,row=Math.floor(id/12500),p=(4+8*col)/1000,c=row*.0035
  $('p').value=col;$('c').value=row;$('wid').value=id
  $('pv').textContent=pc(p);$('cv').textContent=c.toFixed(4)
  $('p').setAttribute('aria-valuetext',pc(p));$('c').setAttribute('aria-valuetext',c.toFixed(4))
  $('target').style.left=(col+.5)/1.25+'%';$('target').style.top=(79.5-row)/.8+'%'
  $('ocean').textContent='Ocean '+pad(id)+'   ·   '+pc(p)+' copy   ·   '+c.toFixed(4)+' cost'
  const diff=world.hits-world.base
  const saved=world.genome>=64?(diff?Math.abs(diff)+(Math.abs(diff)===1?' meal ':' meals ')+(diff>0?'more':'fewer')+' than the frozen twin.':'the same total as the frozen twin.'):'with memory already off. Freezing the bit changes nothing.'
  $('story').textContent='Pip caught '+world.hits+' of 512 meals'+(world.genome>=64?', ':' ')+saved
  const on=world.onCount+' of 48 enabled'
  $('time').innerHTML=world.timeline.map((n,k)=>'<i style="height:'+n/48*100+'%" title="Generation '+k+' · '+n+' enabled"></i>').join('')
  $('time').setAttribute('aria-label','Individuals with memory enabled from generation zero to 48. '+world.timeline.join(', '))
  $('pop').textContent='Generation 48 · '+on
  score('born',world.hits);score('twin',world.base);score('expert',world.oracle)
  const g=world.genome, rule=[0,1].map(m=>'With bit '+m+', guess '+side((g>>(4+m))&1)+'. A left meal writes '+((g>>(2*m))&1)+' and a right meal writes '+((g>>(2*m+1))&1)+'.').join(' ')
  $('field').textContent='Genome '+g+' in ocean '+pad(id)+'. '+(g>=64?rule:'The bit stays at zero. Always guess '+side((g>>4)&1)+'.')+' Pip scored '+world.hits+' hits, the frozen twin '+world.base+' and the two-bit expert '+world.oracle+'.'
  const url=new URL(location.href)
  url.searchParams.set('world',pad(id))
  if(write&&url.protocol!=='file:')history.replaceState(null,'',url)
  url.hash='watch';$('permalink').href=url.href
  ix=0;t=0;phase=.58;toggle(false)
  updateCell()
  window.loadWorkshop(world)
}
$('download').onclick=()=>{
  const csv=['meal,bit_before,guess,food,frozen_guess,two_bit_guess',...world.frames.map((f,i)=>[i+1,f.bit,f.guess,f.x,f.blank,f.expert].join(','))].join('\r\n')+'\r\n'
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='ocean-'+pad(world.id)+'.csv';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
$('another').onclick=()=>choose((world.id+1+Math.floor(Math.random()*999999))%1000000)
$('pip').onclick=()=>choose(initial)
$('sibling').onclick=()=>choose(world.id-world.id%100+(world.id%100+1)%100)
$('seek').onsubmit=e=>{e.preventDefault();choose($('wid').valueAsNumber);location.hash='watch';$('watch').scrollIntoView()}
function slide(){choose((+$('c').value*125 + +$('p').value)*100+world.id%100)}
$('p').oninput=$('c').oninput=slide
$('map').onclick=e=>{
  const b=e.currentTarget.getBoundingClientRect()
  $('p').value=Math.floor((e.clientX-b.left)*125/b.width)
  $('c').value=79-Math.floor((e.clientY-b.top)*80/b.height)
  slide()
}
const scales={
  4:[0,1,'0%','100%','A profitable rule earns more than 0.5 meals per turn in long-run expectation after upkeep. Each population contributes its most common final rule.'],
  3:[0,1,'0%','100%','Memory enabled in the most common genotype. An enabled circuit can still be useless. Intervals are pointwise 95% Wilson estimates.'],
  8:[-.03,.25,'−3 pp','+25 pp','Average change in percentage points of correct guesses when the bit is free to change, compared with the same bit held at zero.'],
  9:[-.11,.25,'−0.11','+0.25','Average food per turn in the 512-meal test after upkeep, minus the free fixed guess’s expected 0.5. Finite test scores fluctuate.']
}
function updateCell(){
  if(!rows)return
  const r=rows[Math.floor(world.id/100)],key=+$('mode').value
  const note={4:Math.round(100*r[4])+' of 100 populations have a profitable rule.',3:Math.round(100*r[3])+' of 100 have memory enabled. Estimated interval '+pc(r[11])+' to '+pc(r[12])+'.',8:signed(100*r[8])+' percentage points. Standard error '+(100*r[13]).toFixed(2)+' points.',9:signed(100*r[9])+' meals per 100 turns above the fixed baseline.'}
  $('readout').textContent=note[key]+' Pip got '+world.hits+' of 512 in ocean '+pad(world.id)+'.'
}
const colors=[[16,36,71],[24,89,148],[21,155,175],[96,224,208],[255,241,182]]
function paint(){
  const key=+$('mode').value,[low,high,left,right,label]=scales[key]
  $('lo').textContent=left;$('hi').textContent=right;$('mapnote').textContent=label
  if(!rows)return
  const c=$('map').getContext('2d'),a=c.createImageData(125,80)
  rows.forEach((row,n)=>{
    const k=4*((79-Math.floor(n/125))*125+n%125)
    const x=Math.min(4,Math.max(0,4*(row[key]-low)/(high-low))),i=Math.min(3,Math.floor(x))
    for(let j=0;j<3;j++)a.data[k+j]=colors[i][j]+(x-i)*(colors[i+1][j]-colors[i][j])
    a.data[k+3]=255
  })
  c.putImageData(a,0,0);updateCell()
}
$('mode').onchange=paint
function pattern(id,n){
  $(id).innerHTML=replayWorld(n).frames.slice(0,24).map(f=>'<i class="'+(f.x?'r':'l')+'"></i>').join('')
}
function requested(){
  const raw=new URL(location.href).searchParams.get('world')
  return /^\d{1,6}$/.test(raw||'')?Number(raw):initial
}
window.onpopstate=()=>{if(world.id!==requested())choose(requested(),false)}
resize();pause(!playing);choose(requested(),false);requestAnimationFrame(frame)
pattern('flip',501208);pattern('repeat',511208)
paint()
fetch('data/atlas.csv').then(r=>{if(!r.ok)throw Error();return r.text()}).then(txt=>{
  const a=txt.trim().split(/\r?\n/).slice(1).map(s=>s.split(',').map(Number))
  if(a.length!==10000||a.some(r=>r.length!==14||r.some(x=>!Number.isFinite(x))))throw Error()
  rows=a;$('mapstatus').textContent='10,000 cells';paint()
}).catch(()=>{$('mapstatus').textContent='Map unavailable';$('readout').textContent='Use the sliders to replay any population. The map requires a web server and the atlas CSV.'})
})()
