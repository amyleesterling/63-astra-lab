'use strict'
const el=id=>document.getElementById(id)
const colors=['#87f5ef','#dfabff','#ffdd8d'],keys=['signed','symmetric','signOnly']
const sets=new Map([.9,.1,.5].map(p=>[p,Tide.sweep(p)]))
const mode=p=>p===.9?'Return':p===.1?'Switch':'Random'
const fmt=x=>x.toFixed(1)
const signed=x=>(x>0?'+':'')+x
const gapText=g=>signed(fmt(g.mean))+' ± '+fmt(g.half)
const side=x=>x<0?'left':'right'
let p=.9,k=5,turn=0,bet=null,steps
const graph=el('graph')
function chart(){
 const w=graph.clientWidth,h=graph.clientHeight
 const x=i=>40+(w-53)*i/19,y=v=>12+(100-v)*(h-39)/60
 const data=sets.get(p)
 let s=''
 for(const v of [40,50,60,70,80,90,100]){
  s+='<text x="0" y="'+(y(v)+4)+'" fill="#afc4e4" font-size="12">'+v+'%</text><path stroke="'+(v===50?'#a7cdfb99':'#a7cdfb30')+'" d="M36 '+y(v)+'H'+w+'"/>'
 }
 for(const i of [0,5,10,15,19])s+='<text text-anchor="middle" x="'+x(i)+'" y="'+(h-4)+'" fill="#afc4e4" font-size="12">'+5*i+'%</text>'
 s+='<path stroke="#fff8" d="M'+x(k)+' 4V'+(h-22)+'"/>'
 keys.forEach((key,j)=>{
  const points=d=>data.map(a=>x(a.k)+','+y(a[key].mean+d*a[key].half))
  s+='<polygon fill="'+colors[j]+'" opacity=".23" points="'+points(1).concat(points(-1).reverse()).join(' ')+'"/>'+
   '<polyline points="'+points(0).join(' ')+'" fill="none" stroke="'+colors[j]+'" stroke-width="2.7" stroke-linecap="round" stroke-dasharray="'+['none','7 6','1 7'][j]+'"/>'+
   '<circle cx="'+x(k)+'" cy="'+y(data[k][key].mean)+'" r="'+(7-j*2)+'" fill="#03122b" stroke="'+colors[j]+'" stroke-width="2"/>'
 })
 graph.innerHTML=s
 graph.setAttribute('aria-label',mode(p)+' ocean. Signed accuracy at zero, 25 and 95 percent carry is '+[0,5,19].map(i=>fmt(data[i].signed.mean)+'%').join(', ')+'. Full table in the numbers section.')
}
function game(){
 const r=steps[turn],open=bet!==null
 el('turn').textContent='Ocean 1 · '+(turn+1)+' / 512'
 let drawing='<defs><radialGradient id="light"><stop stop-color="#9fffee" stop-opacity=".72"/><stop offset="1" stop-color="#00d5fa" stop-opacity="0"/></radialGradient></defs>'
 // The two past meals stay hidden until a visitor commits to a guess.
 ;[r.old,r.last,r.actual].forEach((v,i)=>{
  const x=55+115*i,y=40
  drawing+='<g transform="translate('+x+' '+y+')"><text fill="#dceffc" text-anchor="middle" font-size="13" y="-24">'+['Two ago','Last','Next'][i]+'</text>'
  if(open) drawing+='<circle cx="'+(v*23)+'" cy="10" r="37" fill="url(#light)"/>'
  for(let j=0;j<4;j++)drawing+='<ellipse cx="'+(open?v*23:0)+'" cy="10" rx="'+(11+6*j)+'" ry="'+(3+2*j)+'" stroke="#93eaff" opacity="'+(.6-j*.12)+'" fill="none"/>'
  drawing+='<text fill="'+(i===2?colors[2]:colors[0])+'" font-size="23" text-anchor="middle" x="'+(open?v*23:0)+'" y="11">'+(open?(v<0?'L':'R'):'?')+'</text></g>'
 })
 const extent=Math.max(28,Math.abs(r.x)+4),pos=a=>170+144*a/extent
 for(let j=0;j<8;j++)drawing+='<path d="M10 '+(111+j*3)+'q40 -13 80 0t80 0t80 0t80 0" stroke="#88caff" opacity=".17" fill="none"/>'
 for(const a of (extent>90 ? [-extent+4,0,extent-4] : [-16,0,16]))drawing+='<path d="M'+pos(a)+' 114v23" stroke="#bfebff"/><text y="156" x="'+pos(a)+'" text-anchor="middle" font-size="13" fill="#c0dafa">'+signed(a)+'</text>'
 drawing+='<circle cx="'+pos(r.x)+'" cy="122" r="25" fill="url(#light)"/><path stroke="#fff2c2" stroke-width="4" stroke-linecap="round" d="M170 122H'+pos(r.x)+'"/><circle cx="'+pos(r.x)+'" cy="122" r="6" fill="#fff4cc"/><text text-anchor="middle" x="'+pos(r.x)+'" y="99" font-size="21" fill="#ffe4a0">'+signed(r.x)+'</text>'
 el('pool').innerHTML=drawing
 el('pool').setAttribute('aria-label','Signed reading '+signed(r.x)+(open?'. Two ago '+side(r.old)+', last '+side(r.last)+', next '+side(r.actual):'. Meals hidden until your guess.'))
 const remainder=Tide.residual(r.x)
 el('clue').textContent=open?'The last push was '+signed(r.last*r.kick)+'. Removing an estimated '+(r.x<0?'−16':'+16')+' from '+signed(r.x)+' leaves '+signed(remainder)+'. The paddle bets '+side(r.a)+'.':'The paddle reads '+signed(r.x)+'. Remove the nearest push, +16 or −16. Which side will get the next meal?'
 el('left').hidden=el('right').hidden=open
 el('next').hidden=!open
 el('next').textContent=turn===511?'Back to meal one':'Next meal →'
 el('result').textContent=open?(bet===r.actual?'You got it! ':'You picked '+side(bet)+'. ')+'Food landed '+side(r.actual)+'. The signed paddle '+(r.a===r.actual?'got it right':'missed')+'. The symmetric paddle read +'+r.y+' and picked '+side(r.b)+'.':p===.5?'In this ocean even the perfect clue won’t help.':'A negative remainder hints at an older left. A positive one hints at right. '+(p<.5?'Bet on the opposite side.':'Bet on that side.')
}
function update(){
 const d=sets.get(p)[k]
 el('carry').value=k
 el('carry').setAttribute('aria-valuetext',k*5+' percent')
 el('amount').textContent=k*5+'%'
 el('scores').innerHTML=keys.map((key,j)=>'<div style="color:'+colors[j]+'">'+['Signed','Symmetric','Sign only'][j]+'<b>'+fmt(d[key].mean)+'%</b></div>').join('')+'<p>Signed minus symmetric · '+gapText(d.gap)+' points</p>'
 steps=Tide.run(Tide.ocean(p,1),p,k,true).steps
 chart();game()
}
function change(ocean){
 p=ocean;bet=null
 document.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.p===p)))
 el('rule').textContent=p===.5?'Every meal is a fresh coin toss.':'90% of the time, food '+(p===.9?'returns to the side from two turns ago.':'switches away from the side from two turns ago.')
 const data=sets.get(p)
 el('caption').textContent=mode(p)+' · Average accuracy'
 el('rows').innerHTML=data.map(d=>'<tr><th scope="row">'+5*d.k+'%</th>'+keys.map(key=>'<td>'+fmt(d[key].mean)+'%</td>').join('')+'<td>'+gapText(d.gap)+'</td></tr>').join('')
 el('finding').textContent='In '+mode(p)+', the signed paddle scores '+fmt(data[5].signed.mean)+'% at a quarter carry. Reading only its sign scores '+fmt(data[5].signOnly.mean)+'%. '+(p===.5?'The past offers no reliable edge.':'The size of the motion carries a clue that direction alone misses.')
 update()
}
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>change(+b.dataset.p))
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{k=+b.dataset.k;update();el('carry').focus();graph.scrollIntoView({block:'center'})})
el('carry').oninput=e=>{k=+e.target.value;update()}
graph.onclick=e=>{k=Math.max(0,Math.min(19,Math.round((e.clientX-graph.getBoundingClientRect().left-40)*19/(graph.clientWidth-53))));update()}
for(const x of [-1,1])el(side(x)).onclick=()=>{bet=x;game();el('next').focus({preventScroll:true})}
el('next').onclick=()=>{turn=(turn+1)%512;bet=null;game();el('left').focus({preventScroll:true})}
el('export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([Tide.csv()],{type:'text/csv'}));a.download='worlds.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
el('test').textContent=[...sets].map(([prob,data])=>{
 const {mean,half}=data[5].gap
 const ok=prob===.5?Math.abs(mean)+half<3:mean-half>30
 return mode(prob)+' '+fmt(mean-half)+' to '+fmt(mean+half)+' points ('+(ok?'passes':'fails')+').'
}).join(' ')
change(p)
new ResizeObserver(chart).observe(graph)
