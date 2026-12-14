const by=id=>document.getElementById(id)
const note=by('letter')
by('note').onclick=()=>note.showModal()
note.querySelector('button').onclick=()=>note.close()
note.addEventListener('click',e=>{if(e.target===note){const r=note.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)note.close()}})
const rooms=Array.from(document.querySelectorAll('.rooms a'))
by('random').onclick=()=>{
 let seen=[]
 try{seen=JSON.parse(sessionStorage.getItem('lumi.shuffle')||'[]')}catch{}
 if(!Array.isArray(seen)||seen.length>=rooms.length)seen=[]
 const options=rooms.filter(a=>!seen.includes(a.href))
 const door=options[Math.floor(Math.random()*options.length)] || rooms[0]
 try{sessionStorage.setItem('lumi.shuffle',JSON.stringify([...seen,door.href]))}catch{}
 location.assign(door.href)
}
const sky=by('sky'), ctx=sky.getContext('2d')
const stars=Array.from({length:120},()=>[Math.random(),Math.random(),.25+Math.random()*.9,Math.random()*7])
function size(){const b=sky.getBoundingClientRect(),d=Math.min(2,devicePixelRatio);sky.width=b.width*d;sky.height=b.height*d;ctx.setTransform(d,0,0,d,0,0)}
let last=0
function shine(t){
 requestAnimationFrame(shine)
 if(t-last<50)return
 last=t
 const w=sky.clientWidth,h=sky.clientHeight
 ctx.clearRect(0,0,w,h)
 for(const [x,y,r,p] of stars){
 const tw=(.5+.5*Math.cos(t*.001*r+p))**4
 ctx.fillStyle='rgba(196,234,255,'+tw*.86+')'
 ctx.beginPath();ctx.arc(x*w,y*h,r,0,Math.PI*2);ctx.fill()
 if(tw>.83&&r>.9){
 ctx.fillStyle='rgba(237,243,255,'+(tw-.83)*2+')'
 ctx.fillRect(x*w-.5,y*h-5,1,10);ctx.fillRect(x*w-4,y*h-.5,8,1)}
 }
}
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){size();addEventListener('resize',size);requestAnimationFrame(shine)}
let ac, timer
const music=by('sound')
function stop(){clearInterval(timer);if(ac){const old=ac;ac=null;old.close()}music.setAttribute('aria-pressed','false');music.setAttribute('aria-label','Play observatory music')}
music.onclick=async()=>{
 if(ac){stop();return}
 const Engine=window.AudioContext||window.webkitAudioContext
 if(!Engine){music.hidden=true;return}
 ac=new Engine();await ac.resume()
 music.setAttribute('aria-pressed','true');music.setAttribute('aria-label','Mute observatory music')
 let k=0
 const phrase=[74,81,78,76,73,69,66,69,71,78,81,78,76,73,69,64,66,69,74,78,81,83,85,81,78,74,71,69,64,66,69,73]
 function bell(note,dur,vol,pad=false){const now=ac.currentTime
 for(const [overtone,amp]of [[1,1],[2.002,.12],[3.004,.025]]){
 const osc=ac.createOscillator(),g=ac.createGain()
 osc.frequency.value=440*Math.pow(2,(note-69)/12)*overtone
 g.gain.setValueAtTime(.00001,now)
 g.gain.exponentialRampToValueAtTime(vol*amp,now+(pad?1.5:.054))
 g.gain.exponentialRampToValueAtTime(.00001,now+dur)
 osc.connect(g);g.connect(ac.destination);osc.start();osc.stop(now+dur+.03)
 }}
 function play(){if(!ac||ac.state!=='running'||document.hidden)return
 if(k%8===0){let root=[38,35,31,33][(k%32)/8];bell(root,10,.033,true);bell(root+19,9,.025,true)}
 bell(phrase[k%32],4.8,k%4===0?.045:.028);k++}
 play();timer=setInterval(play,870)
}
addEventListener('pagehide',stop)
