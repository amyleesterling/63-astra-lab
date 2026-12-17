'use strict'
;(()=>{
 const get=id=>document.getElementById(id), oceans=[...get('oceans').children]
 const data=Noise.conditions.map(Noise.sweep), names=['Return','Switch','Random']
 const signed=x=>x>0?'+'+x:String(x).replace('-','−')
 const fmt=v=>v.toFixed(1), margin=r=>r.mean.toFixed(2)+' ± '+r.half.toFixed(2)
 const teal='#89ffee', gold='#ffe2a3', muted='#b6cce8'
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const label=(x,y,msg,color=muted,size=12)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" text-anchor="middle">'+msg+'</text>'
 const line=(d,c,width=1,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>'
 let world=0,law=0,a=4
 function inspect(){
  const s=data[world][a][law], b=s.bins[get('reading').selectedIndex]
  const v=b.value,groups=[-1,1].map(side=>b.xs.filter(x=>Tide.guess(x,.9)===side))
  let art='<defs><radialGradient id="glow"><stop stop-color="#89ebff" stop-opacity=".5"/><stop offset="1" stop-color="#4fcaff" stop-opacity="0"/></radialGradient></defs>'
  for(let i=0;i<104;i++)art+=dot(i*83%358,9+i*i*17%210,i%4===0?1:.6,'#ceefff60')
  art+=dot(180,95,100,'url(#glow)')
  for(let i=0;i<72;i++){
   const r=i%6?55:51
   art+='<g transform="translate(180 95) rotate('+i*5+')">'+line('M0 -'+r+'V-59','#d5fbff96',i%6?1:2)+'</g>'
  }
  groups.forEach((xs,j)=>{
   const c=j?gold:teal,cx=j?302:58,dir=j?-1:1
   art+=label(cx,23,j?'Right →':'← Left',c,15)
   if(!xs.length)art+=label(cx,100,'none','#c7cee4')
   xs.forEach((x,i)=>{
    const cols=Math.min(3,xs.length),rows=Math.ceil(xs.length/cols)
    const cy=100+29*(Math.floor(i/cols)-(rows-1)/2)
    const xx=cx+36*(i%cols-(Math.min(cols,xs.length-cols*Math.floor(i/cols))-1)/2)
    art+=line('M'+xx+' '+cy+' Q'+(cx+dir*54)+' '+cy+' 180 95',c+'70',1.5)
   })
   xs.forEach((x,i)=>{
    const cols=Math.min(3,xs.length),rows=Math.ceil(xs.length/cols)
    const cy=100+29*(Math.floor(i/cols)-(rows-1)/2)
    const xx=cx+36*(i%cols-(Math.min(cols,xs.length-cols*Math.floor(i/cols))-1)/2)
    art+=dot(xx,cy,xs.length===1?23:15,'#071934')+label(xx,cy+5,signed(x),c,xs.length===1?18:13)
   })
  })
  art+=dot(180,95,46,'#94eaff')+dot(180,95,45,'#081934')+label(180,86,'DIAL',muted,11)+label(180,112,signed(v),'#ffffff',24)
  art+=label(180,190,'Where was lunch two turns ago?','#ffffff',16)+label(180,211,'Each side lists the paddle values that fit.',muted,13)
  get('lens').innerHTML=art
  get('lens').setAttribute('aria-label','Dial '+signed(v)+'. Earlier left meal fits '+(groups[0].join(', ')||'no values')+'. Earlier right meal fits '+(groups[1].join(', ')||'no values')+'.')
  const mixed=s.bins.filter(b=>b.mixed).length
  const describe=x=>signed(x)+(x===v?' with no slip':v>x?' plus '+(v-x):' minus '+(x-v))
  let message=b.mixed?'Two pasts fit! '+describe(groups[0][0])+' and '+describe(groups[1][0])+' both give '+signed(v)+'.':
   'Lunch was on the '+(groups[0].length?'left':'right')+'. '+(b.xs.length===1?'Only '+signed(b.xs[0])+' fits this reading.':'All '+b.xs.length+' possible values agree.')
  const decision=b.vote*(world===1?-1:1)<0?'left':'right'
  get('story').innerHTML='<p>'+message+' Pip bets '+decision+(b.vote===0?' on a tie':'')+'.</p><p class="small"><strong>'+mixed+' of '+s.bins.length+'</strong> readings could mean either side.</p>'
 }
 function chart(){
  const all=data[world],s=all[a][law],x=k=>35+25*k,y=v=>164-(v-40)*2.72
  let svg=''
  for(let i=40;i<=90;i+=10){
   svg+=line('M35 '+y(i)+'H335',i===50?'#ffffff68':'#ffffff22',1,i===50?'2 3':'')+label(16,y(i)+4,i+'%')
  }
  for(let k=0;k<=12;k++)svg+=label(x(k),181,k,k===a?gold:muted)
  svg+=label(185,201,'Maximum slip in ticks')+line('M'+x(a)+' 12V164','#b7dcff9e')
  for(const [key,l,c,dash] of [['signed',1-law,'#aeadde88',''],['symmetric',law,gold,'5 4'],['signed',law,teal,'']]){
   svg+=line('M'+all.map(([e,u],k)=>x(k)+' '+y((l?u:e)[key].mean)).join('L'),c,2.4,dash)
   svg+=dot(x(a),y(all[a][l][key].mean),5,c)
  }
  get('curve').innerHTML=svg
  get('curve').setAttribute('aria-label',names[world]+', signed accuracy from zero to twelve ticks in percent. '+all.map(pair=>fmt(pair[law].signed.mean)).join(', ')+'. Full table below.')
  get('numbers').innerHTML='<div>Signed<b>'+fmt(s.signed.mean)+'%</b></div><div>Symmetric<b>'+fmt(s.symmetric.mean)+'%</b></div><p>Signed advantage <strong>'+margin(s.gap)+'</strong> percentage points.</p><p class="small">With '+(law?'exact slips':'variable slips')+', the signed paddle scores '+fmt(all[a][1-law].signed.mean)+'%. Margins show approximate 95% intervals.</p>'
 }
 function set(n){
  a=n
  get('error').value=a
  get('amount').textContent=a+(a===1?' tick':' ticks')
  const bins=data[world][a][law].bins
  get('reading').innerHTML=bins.map(b=>'<option value="'+b.value+'">'+signed(b.value)+'</option>').join('')
  get('reading').value=12+a
  inspect();chart()
 }
 function refresh(){
  oceans.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===world)))
  get('rule').textContent=['Lunch repeats its side from two turns ago 90% of the time.','Lunch switches from that older side 90% of the time.','Every new meal is a fair coin toss.'][world]
  get('exact').setAttribute('aria-pressed',String(!law))
  get('spread').setAttribute('aria-pressed',String(!!law))
  get('caption').textContent=names[world]+' · '+(law?'Variable slip':'Exact slip')
  get('rows').innerHTML=data[world].map(pair=>{
   const r=pair[law]
   return '<tr><td>'+r.a+'</td><td>'+margin(r.signed)+'</td><td>'+margin(r.symmetric)+'</td><td>'+margin(r.gap)+'</td></tr>'
  }).join('')
  set(a)
 }
 get('reading').onchange=inspect
 for(const id of ['prev','next'])get(id).onclick=()=>{
  const el=get('reading')
  el.selectedIndex=(el.selectedIndex+el.length+(id==='prev'?-1:1))%el.length
  inspect()
 }
 get('error').oninput=e=>set(+e.target.value)
 get('curve').onclick=e=>{
  const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(get('curve').getScreenCTM().inverse())
  set(Math.max(0,Math.min(12,Math.round((pos.x-35)/25))))
 }
 get('reset').onclick=()=>{world=0;law=0;a=4;refresh()}
 get('eight').onclick=()=>{law=0;a=8;refresh()}
 get('vary').onclick=()=>{law=1;a=8;refresh()}
 get('exact').onclick=()=>{law=0;refresh()}
 get('spread').onclick=()=>{law=1;refresh()}
 oceans.forEach((b,i)=>b.onclick=()=>{const reading=get('reading').value
  world=i;refresh()
  get('reading').value=reading;inspect()})
 const lower=r=>r.mean-r.half
 get('tests').innerHTML=data.map((w,i)=>{
  const eight=w[8][0],gain=Noise.difference(eight,w[4][0]),change=Noise.difference(eight,w[8][1])
  const pass=!eight.bins.some(b=>b.mixed)&&(i===2?Math.abs(eight.gap.mean)+eight.gap.half<=3:Math.min(lower(gain),lower(change))>10)
  return '<p><strong>'+names[i]+' · '+(pass?'passes':'misses')+'</strong><br>'+(i===2?'Signed minus symmetric at eight, '+margin(eight.gap):'Exact eight minus exact four, '+margin(gain)+' points.<br>Exact eight minus variable eight, '+margin(change))+' points.</p>'
 }).join('')
 get('export').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([Noise.csv()],{type:'text/csv'}))
  link.download='noise.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
 }
 refresh()
})()
