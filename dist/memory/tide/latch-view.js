'use strict'
;(()=>{
const $=id=>document.getElementById(id)
const {holds,winds,devices,loop,probes,score,tick}=Latch
const mint='#93f4eb',gold='#ffce87',pale='#cce1ff'
let wind=4,n=32,paddle=0,world=0,reader=0
const num=x=>x>0?'+'+x:String(x),side=x=>x>0?'Right':x<0?'Left':'Still'
const label=(x,y,str,color=pale,size=13)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="middle">${str}</text>`
const range=(k,fn)=>Array.from({length:k},(_,i)=>fn(i)).join('')
function compass(x,color,left){
 const angle=x*2.1
 return `<g transform="translate(${left?96:288} 101)">
 <circle r="86" fill="url(#halo)"/><circle r="68" fill="#061931" stroke="${color}" stroke-opacity=".48"/>
 <circle r="57" fill="none" stroke="#27617f" stroke-dasharray="1 6"/>
 ${range(25,i=>`<path transform="rotate(${(i-12)*6.3})" d="M0 -67V${i%4?-63:-57}" stroke="${color}" stroke-width="${i%4?1:2}"/>`)}
 ${label(0,-85,left?'Left splash':'Right splash',color,15)}
 ${label(-53,11,'L')}${label(53,11,'R')}
 <g transform="rotate(${angle})"><path d="M0 -56L9 0L0 15L-9 0Z" fill="${color}"/><path d="M0 -56V15L-9 0Z" fill="#164a7870"/><circle cy="-56" r="4" fill="white"/></g>
 <circle r="9" fill="#132954" stroke="${color}" stroke-width="3"/>
 ${label(0,44,num(x),color,24)}</g>`
}
function chart(l){
 const X=i=>46+13*i,Y=x=>111-2.55*x
 const plot=(v,c,d)=>`<polyline points="${v.map((x,i)=>X(i)+','+Y(x)).join(' ')}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-dasharray="${d}"/>`
 const j=wind+12,a=l.up[j],b=l.down[j]
 $('loop').innerHTML=[-32,-16,0,16,32].map(x=>label(21,Y(x)+4,num(x))+`<path d="M46 ${Y(x)}H358" stroke="#96ccf1" opacity="${x ? .19 : .6}"/>`).join('')+
 label(105,13,'Paddle reading')+label(202,242,'Tide in ticks')+
 range(7,i=>label(X(i*4),220,num(i*4-12)))+
 `<path d="M${X(j)} 18V207" stroke="#fff" opacity=".55"/>`+plot(l.up,mint,'none')+plot(l.down,gold,'6 5')+
 `<circle cx="${X(j)}" cy="${Y(a)}" r="7" fill="#041e37" stroke="${mint}" stroke-width="3"/><path transform="translate(${X(j)} ${Y(b)})" d="M0 -5L5 0L0 5L-5 0Z" fill="${gold}"/>`
 $('gap').textContent='Increasing gives '+num(a)+'. Decreasing gives '+num(b)+'. The gap is '+Math.abs(b-a)+(Math.abs(b-a)===1?' tick. ':' ticks. ')+(a===b?'The paths meet here.':a*b<0?'The paddles point opposite ways.':'Look closely at the two readings.')
 $('loop').setAttribute('aria-label',$('gap').textContent)
}
function render(){
 const name=devices[paddle][0],w=['first','second','random'][world]
 const scores=devices.map(d=>score(probes(Math.abs(wind),n,d),w,reader))
 const rows=scores[paddle].records,j=wind<0?0:1,a=rows[j].x,b=rows[j+2].x
 for(const [id,i] of Object.entries({device:paddle,world,reader,hold:holds.indexOf(n)}))
  Array.from($(id).children).forEach((btn,k)=>btn.setAttribute('aria-pressed',String(k===i)))
 for(const id of ['slice','wind'])$(id).value=wind
 $('strength').textContent=$('selected').textContent=wind?Math.abs(wind)+' '+side(wind).toLowerCase():'Still water'
 $('bay').innerHTML='<defs><radialGradient id="halo"><stop stop-color="#6beefb" stop-opacity=".54"/><stop offset="1" stop-color="#6beefb" stop-opacity="0"/></radialGradient></defs>'+compass(a,mint,true)+compass(b,gold,false)
 $('bay').setAttribute('aria-label','After left splash '+num(a)+', after right splash '+num(b))
 $('observation').textContent=(paddle?'The fader drops half its motion each beat. ':'The latch gives itself another six ticks in the direction it leans. ')+(a===b?'The two histories now look identical.':a*b<0?'Same tide, opposite directions.':Math.sign(a)===Math.sign(b)?'Same direction, different numbers.':'One paddle sits at zero.')
 $('rule').textContent=['Lunch follows the first splash 9 times in 10.','Lunch follows the later tide 9 times in 10.'+(wind?'':' At zero, its side is hidden.'),'Lunch ignores both clues. Either side is equally likely.'][world]
 const diff=scores[0].accuracy-scores[1].accuracy
 $('scores4').innerHTML=scores.map(({accuracy:v},i)=>`<div class="${i>1?'even':''}"><span>${devices[i][0]}</span><b>${v}%</b><i><span style="width:${v}%"></span></i></div>`).join('')+
 '<p>'+(diff?(diff>0?'Latch':'Fader')+' leads by '+Math.abs(diff)+' points.':'Latch and fader tie.')+' '+(reader?'Pip can use every tick.':'Pip follows the needle and bets right at zero.')+'</p>'
 $('budget').textContent='Each paddle gets '+(n+1)+' updates and '+(12+n*Math.abs(wind))+' ticks of outside push per bet.'
 $('scanTitle').textContent=name+' · '+n+(n===1?' beat':' beats')
 $('swap').textContent='Try '+(paddle?'latch':'fader')
 chart(loop(devices[paddle][1],n))
 $('cases').textContent=name+' · '+(reader?'Whole dial':'Direction')+' · '+['Splash','Tide','Random'][world]+' · '+n+(n===1?' beat':' beats')
 $('rows').innerHTML=rows.map(r=>'<tr>'+[side(r.first),num(r.second*Math.abs(wind)),num(r.x),side(r.guess),r.correct].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')
}
for(const id of ['slice','wind'])$(id).oninput=e=>{wind=+e.target.value;render()}
for(const [id,set] of Object.entries({device:i=>paddle=i,world:i=>world=i,reader:i=>reader=i,hold:i=>n=holds[i]}))
 Array.from($(id).children).forEach((b,i)=>b.onclick=()=>{set(i);render()})
for(const [id,set] of Object.entries({still:()=>wind=0,zero:()=>wind=0,six:()=>wind=6,fast:()=>n=1,slow:()=>n=32,swap:()=>paddle=1-paddle}))
 $(id).onclick=()=>{set();render()}
$('surprise').onclick=$('reveal').onclick=()=>{
 wind=4;n=32;paddle=1;reader=1;world=0;render()
 $('device').children[1].focus({preventScroll:true})
 $('device').scrollIntoView({block:'center'})
}
$('download').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([Latch.csv()],{type:'text/csv'}))
 link.download='latch.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
const checks=devices.slice(0,2).map((d,i)=>{
 const {up,down}=loop(d[1],32),a=up[12],b=down[12]
 const hit=w=>score(probes(4,32,d),w,false).accuracy
 return (i?a===0&&b===0:a<0&&b>0)&&tick(a,0,d[1])===a&&tick(b,0,d[1])===b&&hit('first')===(i?50:90)&&hit('second')===(i?90:50)
})
const blind=devices.slice(2).every(d=>score(probes(4,32,d),'first',false).accuracy===50)
const random=holds.every(h=>winds.every(u=>devices.every(d=>[false,true].every(f=>score(probes(Math.abs(u),h,d),'random',f).accuracy===50))))
$('verdict').textContent=checks.every(Boolean)&&blind&&random?'Checks passed here. At zero, the latch stayed at −12 and +12. The fader settled at 0. Changing the clue reversed the 90–50 result.':'A check failed. Inspect the exported cases.'
render()
})()
