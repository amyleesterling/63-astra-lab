'use strict'
const openPicnic=(()=>{
  const get=id=>document.getElementById('pic'+id)
  const box=document.getElementById('picnic'), play=get('Play'), time=get('Time'), cut=get('Cut')
  const speeds=[...get('Speeds').children], trips=[0,.85,1].map(PICNIC.flight)
  let trip, choice, frame=0, run=0, lastTime, comparing=false, delivered=false
  let seed=32, stars=''
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<315;i++){
    const x=random()*354-177,y=random()*274-137
    stars+='<g transform="translate('+x+' '+y+')" opacity="'+(.25+random()*.72)+'">'+
      (i%19?'<circle r="'+(.25+random()*.62)+'"/>':'<path d="M0 -4Q0 0 3 0Q0 0 0 4Q0 0 -3 0Q0 0 0 -4"/>')+'</g>'
  }
  get('Stars').innerHTML=stars
  function point(p){return (100*p.x).toFixed(2)+' '+(100*p.y).toFixed(2)}
  function at(id,p){get(id).setAttribute('transform','translate('+point(p)+')')}
  function path(id,d){get(id).setAttribute('d',d)}
  function line(list){
    return 'M'+list.filter((p,i)=>i%5===0||i===list.length-1).map(point).join('L')
  }
  function direction(x,y){
    if(Math.hypot(x,y)<.00001)return 'nowhere'
    const angle=Math.abs(x)<.08*Math.abs(y)?(y<0?-2:2):Math.abs(y)<.08*Math.abs(x)?(x<0?4:0):(x<0?3:1)*Math.sign(y)
    return ['right','down and right','down','down and left','left','up and left','up','up and right'][(angle+8)%8]
  }
  function render(){
    const i=Math.floor(frame), t=trip.frames, p=t[i], end=i===t.length-1
    const lunch=trip.pie>=0 && i>=trip.pie
    time.value=i
    const place=direction(p.x,p.y)
    time.setAttribute('aria-valuetext',Math.round(i*100/(t.length-1))+'% of trip. From Earth, look '+place+(lunch?'. Pie collected.':''))
    at('Moon',p)
    get('Pie').setAttribute('transform',lunch?'translate('+point(p)+') translate(13 9) scale(.58)':'translate(100 0)')
    path('Trace',line(t.slice(0,i+1)))
    const a=choice===1?-45:-73
    path('Arrow',!i&&choice&&!comparing?'M-100 -20V'+a+'m-5 6l5 -6 5 6':'')
    play.textContent=run?'Pause':end?'Replay':i?'Resume':'Play'
    cut.setAttribute('aria-pressed',String(comparing))
    cut.textContent=comparing?'Hide paths':'Let go here'
    cut.disabled=trip.touch && end
    for(const id of ['Bound','Float','Future','Free'])get(id).style.display=comparing?'':'none'
    let message
    if(comparing){
      const n=trip.touch?Math.min(146,t.length-1-i):146
      const arc=PICNIC.ahead(p,n)
      const free=PICNIC.coast(p,n),bound=arc.at(-1)
      path('Free','M'+point(p)+'L'+point(free))
      path('Future',line(arc))
      at('Bound',bound);at('Float',free)
      message=!choice&&!i?'Without gravity the Moon stays put. With gravity it starts to fall toward Earth.':
        'Without gravity the blue ring keeps going '+direction(p.vx,p.vy)+' in a straight line. With gravity the gold dot '+(choice?'bends toward Earth.':'falls farther in the same time.')
    }else if(end){
      message=trip.touch?'Plop! A still Moon falls straight in. Try giving it a little sideways speed.':
        lunch?'A whole lap, with pie! Gravity kept pulling even when the Moon was on the far side.':
        'An oval orbit! You missed Earth AND the pie. Can you swing a little wider?'
    }else if(lunch)message='One strawberry pie aboard! Watch the Moon carry it all the way home.'
    else if(!i)message=['What if the Moon starts perfectly still? Press Play or drag the slider.','A little sideways motion. Will the Moon fall in or slip past?','A faster start. Will Earth still bend the path?'][choice]
    else message=choice?'Freeze with “Let go here” to see where the Moon would go without gravity.':'The Moon is heading right for Earth. Can you make it miss?'
    if(get('Result').textContent!==message)get('Result').textContent=message
    if(end&&lunch)delivered=true
    get('Letter').hidden=!delivered||!get('Reply').hidden
  }
  function pause(){cancelAnimationFrame(run);run=0}
  function tick(now){
    frame=Math.min(trip.frames.length-1,frame+Math.max(0,now-lastTime)*(trip.touch ? .115 : .22))
    lastTime=now
    run=frame<trip.frames.length-1?requestAnimationFrame(tick):0
    render()
  }
  function reset(index){
    pause()
    path('History',trip && index!==choice && frame>0?line(trip.frames.slice(0,Math.floor(frame)+1)):'')
    speeds.forEach((s,j)=>s.setAttribute('aria-pressed',String(index===j)))
    choice=index;trip=trips[index];time.max=trip.frames.length-1
    frame=0;comparing=false;render()
  }
  speeds.forEach((s,j)=>s.onclick=()=>reset(j))
  play.onclick=()=>{
    comparing=false
    if(run)pause()
    else{
      if(frame>=trip.frames.length-1)frame=0
      lastTime=performance.now()
      run=requestAnimationFrame(tick)
    }
    render()
  }
  cut.onclick=()=>{pause();comparing=!comparing;render()}
  time.oninput=()=>{
    pause();frame=Number(time.value)
    if(trip.touch && frame===trip.frames.length-1)comparing=false
    render()
  }
  get('Letter').onclick=()=>{
    pause();get('Reply').hidden=false;render();get('Reply').focus()
  }
  get('Close').onclick=()=>box.close()
  box.onclose=()=>{
    pause()
    if(location.hash==='#orbit')history.replaceState(null,'','#moon')
    if(location.hash==='#moon')get('Button').focus({preventScroll:true})
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&run){pause();render()}})
  return ()=>{
    delivered=false;trip=null;get('Reply').hidden=true
    box.querySelector('details').open=false
    reset(1);box.showModal();box.scrollTop=0;play.focus({preventScroll:true})
  }
})()
