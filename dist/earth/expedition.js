'use strict'
;(()=>{
 const {places,aim,clamp,restore,keep,crop}=FieldTrip
 const $=id=>document.getElementById(id),key='lumi.earth.album.v1'
 let album=[],posterUrl=null
 const temporary=()=>$('storage').textContent='Saving is off. Your pictures last for this visit.'
 try{album=restore(JSON.parse(localStorage.getItem(key)))}catch{temporary()}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(album))}catch{temporary()}
 }
 const url=i=>places[i].file+'.webp'
 const task=p=>places[p.i].tasks[p.j]
 const camera='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h4l2-3h6l2 3h4q1 0 1 2v11H2V8q0-2 1-2Z"/><circle cx="12" cy="12" r="4"/></svg>'
 const btn=(id,text,primary=false)=>'<button id="'+id+'" class="'+(primary?'primary':'')+'">'+text+'</button>'
 function page(body){
  if(posterUrl){
   const old=posterUrl
   posterUrl=null
   setTimeout(()=>URL.revokeObjectURL(old),60000)
  }
  $('route').textContent='My route · '+album.length+'/4'
  $('log').innerHTML=body
  const title=$('log').querySelector('h1')
  title.tabIndex=-1;title.focus({preventScroll:true});window.scrollTo(0,0)
 }
 function print(p){
  const {x,y,size}=crop(p)
  return '<div class="print"><img alt="'+task(p).name+'" src="'+url(p.i)+'" style="width:'+100000/size+'%;left:'+(-100*x/size)+'%;top:'+(-100*y/size)+'%"></div>'
 }
 function route(){
  const full=album.length===4
  const order=album.map(p=>p.i).concat(places.map((_,i)=>i).filter(i=>!album.some(p=>p.i===i)))
  const tiles=order.map((i,n)=>{
   const place=places[i],p=album[n]
   return '<button class="tile" id="go'+i+'">'+(p?print(p):'<img src="'+url(i)+'" alt="">')+
    '<span class="tag">'+(p?'✓ &nbsp; Stop '+(n+1):camera)+'</span><span class="label">'+place.name+
    '<small>'+(p?task(p).name:place.where)+'</small></span></button>'
  }).join('')
  page('<div class="intro"><div class="over">Earth, Elsewhere · Field expedition</div><h1>'+(full?'Your field album':'Four small <em>wonders</em>')+'</h1><p>'+
   (full?'Four stops, in your order. Open a picture to revisit its discovery or take a different shot.':'You’re the photographer. Pick a place, then choose what to find. Bring back a close-up from each world to make a poster.')+
   '</p>'+(full?btn('poster','Make my poster',true):'')+'</div><div class="tiles">'+tiles+'</div>')
  order.forEach((i,n)=>$('go'+i).onclick=()=>album[n]?review(album[n]):shoot(i))
  if(full)$('poster').onclick=makePoster
 }
 $('route').onclick=route
 function shoot(i,j=0){
  const place=places[i],t=place.tasks[j]
  let x=500,y=380,down=null
  page('<section class="work"><div id="scene"><img id="painting" src="'+url(i)+'" alt="'+place.alt+'"><span id="glass" aria-hidden="true"></span></div>'+
   '<div><div class="over">'+place.where+' · Find one</div><h1>'+place.name+'</h1>'+
   '<div class="row" id="targets">'+place.tasks.map((a,k)=>'<button aria-pressed="'+(k===j)+'">'+a.name+'</button>').join('')+'</div>'+
   '<p id="cue" role="status">Tap the picture or drag the lens to find <strong>'+t.name.toLowerCase()+'</strong>. Then take a picture.</p>'+
   '<div class="row">'+btn('snap',camera+' Take picture',true)+btn('guide','Guide me')+'</div>'+
   '<p class="minor">Arrow keys move the lens. Guide me aims it for you.</p></div></section>')
  const scene=$('scene'),glass=$('glass'),cue=$('cue')
  glass.style.backgroundImage='url('+url(i)+')'
  function move(a,b){
   x=clamp(a);y=clamp(b)
   glass.style.left=x/10+'%';glass.style.top=y/10+'%'
   glass.style.backgroundPosition='calc(50% + '+(500-x)*.0022*scene.clientWidth+'px) calc(50% + '+(500-y)*.0022*scene.clientWidth+'px)'
   glass.style.backgroundSize=scene.clientWidth*2.2+'px'
   glass.classList.toggle('found',aim(t,x,y))
  }
  function hint(){
   cue.textContent=aim(t,x,y)?'In focus! Take your picture.':t.hint
  }
  function point(e){
   const rect=scene.getBoundingClientRect()
   move(1000*(e.clientX-rect.left)/rect.width,1000*(e.clientY-rect.top)/rect.height)
  }
  scene.onpointerdown=e=>{
   if(!e.isPrimary)return
   scene.setPointerCapture(e.pointerId);down=e.pointerId;point(e)
  }
  scene.onpointermove=e=>{if(e.pointerId===down)point(e)}
  scene.onlostpointercapture=()=>{down=null;hint()}
  $('log').onkeydown=e=>{
   if(!scene.isConnected)return
   const step={ArrowLeft:[-25,0],ArrowRight:[25,0],ArrowUp:[0,-25],ArrowDown:[0,25]}[e.key]
   if(!step)return
   e.preventDefault();move(x+step[0],y+step[1]);hint()
  }
  window.onresize=()=>{if(scene.isConnected)move(x,y)}
  move(x,y)
  Array.from($('targets').children).forEach((b,k)=>b.onclick=()=>shoot(i,k))
  $('guide').onclick=()=>{move(t.x,t.y);cue.textContent=t.hint+' In focus! Take your picture.'}
  $('painting').onerror=()=>{scene.hidden=true;cue.textContent='Picture unavailable. '+place.alt+' Choose Guide me to continue.'}
  $('snap').onclick=()=>{
   if(!aim(t,x,y)){
    const dx=t.x-x,dy=t.y-y
    const direction=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down'
    cue.textContent='Move '+direction+'. '+t.hint
    return
   }
   predict({i,j,x,y})
  }
 }
 function predict(p){
  const t=task(p)
  page('<section class="work">'+print(p)+'<div><div class="over">'+places[p.i].name+' · Your close-up</div><h1>'+t.name+'</h1><p>'+t.ask+'</p>'+
    '<div class="answers">'+t.answers.map((a,k)=>btn('pick'+k,a)).join('')+'</div>'+btn('retake','Retake')+'</div></section>')
  $('retake').onclick=()=>shoot(p.i,p.j)
  t.answers.forEach((_,k)=>$('pick'+k).onclick=()=>{
   album=keep(album,p);save()
   review(p,k===t.key?'You got it!':'Here’s the surprise.')
  })
 }
 function review(p,result=''){
  const t=task(p),place=places[p.i]
  page('<section class="work">'+print(p)+'<div><div class="over">'+place.name+' · Stop '+(album.findIndex(a=>a.i===p.i)+1)+'</div><h1>'+t.name+'</h1>'+
   '<p><strong>'+result+'</strong> '+t.fact+'</p><a class="source" href="'+t.source[1]+'" target="_blank" rel="noopener">'+t.source[0]+' ↗</a>'+
   '<div class="row">'+btn('next',album.length===4?'See my album':'Pick next stop',true)+btn('again','Retake')+'</div>'+
   '<a class="source" href="'+place.link+'">'+place.lab+' →</a></div></section>')
  $('next').onclick=route;$('again').onclick=()=>shoot(p.i,p.j)
 }
 async function makePoster(){
  const button=$('poster');button.disabled=true;button.textContent='Making your poster…'
  const pages=album.slice()
  try{
   const images=await Promise.all(pages.map(async p=>{
    const img=new Image();img.src=url(p.i);await img.decode();return img
   }))
   await document.fonts.ready
   if(!button.isConnected)return
   const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
   canvas.width=1440;canvas.height=1800
   const sky=c.createLinearGradient(0,0,1440,1800)
   sky.addColorStop(0,'#124351');sky.addColorStop(.52,'#041a2a');sky.addColorStop(1,'#062837')
   c.fillStyle=sky;c.fillRect(0,0,1440,1800)
   c.textAlign='center'
   function text(s,x,y,font,color,width=1300){
    c.fillStyle=color;c.font=font;c.fillText(s,x,y,width)
   }
   text('E A R T H ,   E L S E W H E R E',720,81,'bold 27px Body','#a0f4de')
   text('Four small wonders',720,192,'96px Display','#fff9e8')
   images.forEach((img,n)=>{
    const p=pages[n],t=task(p),box=crop(p),s=img.naturalWidth/1000
    const x=390+660*(n%2),y=530+700*Math.floor(n/2)
    c.save();c.beginPath();c.arc(x,y,245,0,Math.PI*2);c.clip()
    c.drawImage(img,box.x*s,box.y*s,box.size*s,box.size*s,x-245,y-245,490,490)
    c.restore();c.strokeStyle='#ffe3a7';c.lineWidth=4;c.stroke()
    text('0'+(n+1)+'   /   '+places[p.i].name.toUpperCase(),x,y+301,'bold 26px Body','#99f4df')
    text(t.name,x,y+363,'47px Display','#fff9e8',600)
    text(t.line,x,y+412,'31px Body','#d5edf6',600)
   })
   text('Lumi’s Laboratory   ·   A virtual expedition through AI artwork',720,1752,'28px Body','#a7d4e2')
   const blob=await new Promise(done=>canvas.toBlob(done,'image/png'))
   if(!button.isConnected)return
   const src=blob?URL.createObjectURL(blob):canvas.toDataURL('image/png')
   page('<section class="work"><img class="poster" alt="Your four close-ups, in route order" src="'+src+'"><div><h1>Four small wonders</h1><p>Keep your poster on this device. On a phone you can also press and hold the picture.</p><div class="row"><a class="primary" download="Four-small-wonders.png" href="'+src+'">Save PNG</a>'+btn('back','My album')+'</div><p class="minor">Choose Retake on an album picture to change one stop.</p></div></section>')
   if(blob)posterUrl=src
   $('back').onclick=route
  }catch{
   button.disabled=false;button.textContent='Try making the poster again'
   if(button.isConnected)button.insertAdjacentText('afterend',' Your album is still here. Check that all four pictures have loaded.')
  }
 }
 route()
})()
