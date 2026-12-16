// The two orthographic views use the same coordinates and the same clock.
// Distances on the scale bars refer to the projection plane. Branch diameters
// and moving light are exaggerated in both views.
(()=>{
'use strict'
const dialog=$('lens'),cell=$('cellView'),c=cell.getContext('2d')
const stages=['dendrites','soma','axon'],swc=[496001063,500961609,491119550]
let item,angle=0,time=0,playing=false,frameID=0,last=0,dragStart,stage=-1,views,guided=false,guideStep=0
const full=6.6,progress=$('progress')
let measuring=false,zoom=8,marker,pair=false,route,tips,preset=0
const neighbors=[[[276,563],[576,668]],[[398,439],[393,439]],[[340,467],[329,434]]]
const singleTip=$('rulerTip').textContent
const units=d=>d.toFixed(1)+' µm'
function chooseTips(a,b){
 route=tipRoute(item.n,a,b)
 for(const [id,here,other] of [['tipA',a,b],['tipB',b,a]]){
  $(id).innerHTML=tips.map((j,i)=>'<option value="'+j+'"'+(other===j?' disabled':'')+'>'+(i+1)+'</option>').join('')
  $(id).value=here
 }
 $('cursor').max=round(route.path*10);$('cursor').value=0
 $('firstLeg').style.width=100*route.first/route.path+'%'
 $('chord').style.width=min(100,100*route.direct/route.path)+'%'
 $('goFork').textContent=route.fork?'Find fork':'Find soma'
 const at=route.fork?'fork':'soma'
 $('rulerTip').textContent='A to '+at+' is '+units(route.first)+'. '+(route.fork?'Fork':'Soma')+' to B is '+units(route.second)+'. Slide to follow the tree. Drag to turn. The gold shortcut measures space between tips.'
 $('rulerFile').href=$('specimenLink').href
}
function resetTips(){
 tips=item.n.map((a,j)=>j).filter(j=>item.n[j].type>=3&&!item.n[j].children)
 preset=0;chooseTips(...neighbors[item.i][0])
}
function pairMode(on){
 pair=on
 for(const id of ['otherPath','sendPin','singleSlide'])$(id).hidden=on
 for(const id of ['tipPair','twoStops','goFork','fromA'])$(id).hidden=!on
 $('pairMode').setAttribute('aria-pressed',on)
 $('singleMode').setAttribute('aria-pressed',!on)
 $('routeLabel').textContent=on?'Along tree':'Along branch'
 if(on){
  resetTips()
  $('lensTitle').innerHTML='The <em>detour</em>'
  cell.setAttribute('aria-label','Two dendritic tips. Drag or use arrows to turn. Select tips below. The magnifier follows the ruler along the tree.')
 }else{
  $('rulerTip').textContent=singleTip
  $('lensTitle').innerHTML='Measure a <em>branch</em>'
  cell.setAttribute('aria-label','Whole cell and magnified ring. Tap a branch or use Try basal or Try apical. Drag or use arrow keys to turn.')
 }
}
$('pairMode').onclick=()=>{if(!pair){pairMode(true);paint()}}
$('singleMode').onclick=()=>{if(pair){pairMode(false);paint()}}
$('tipA').onchange=$('tipB').onchange=()=>{chooseTips(+$('tipA').value,+$('tipB').value);paint()}
$('neighbors').onclick=()=>{
 preset=(preset+1)%neighbors[item.i].length
 chooseTips(...neighbors[item.i][preset]);paint()
}
function moveToDistance(value){$('cursor').value=round(value*10);paint()}
$('goFork').onclick=()=>moveToDistance(route.first)
$('atA').onclick=()=>moveToDistance(0)
$('atB').onclick=()=>moveToDistance(route.path)
$('cursor').oninput=paint
const defaultLabel=cell.getAttribute?.('aria-label')||''
// Use the archived path column, which retains bends lost during simplification.
function locate(){
 const path=item.tip*Number($('pin').value)/1000
 let index=item.index
 while(item.n[index].parent>0 && item.n[item.n[index].parent].path>=path)index=item.n[index].parent
 const end=item.n[index],start=item.n[end.parent]
 const fraction=end.path===start.path?1:clamp((path-start.path)/(end.path-start.path),0,1)
 const [x,y,z]=['x','y','z'].map(k=>mix(start[k],end[k],fraction))
 const direct=hypot(x,y,z)
 return {index,fraction,path,direct,u:x*cos(angle)-z*sin(angle),y}
}
function readRuler(){
 if(pair){
  const d=Number($('cursor').value)/10
  marker={...tipAt(item.n,route,d,angle),path:route.path,direct:route.direct}
  const stop=d===0?'At A':abs(d-route.first)<.01?(route.fork?'At fork':'At soma'):abs(d-route.path)<.01?'At B':'From A'
  $('fromA').textContent=stop+' · '+units(d)
  $('cursor').setAttribute('aria-valuetext',units(d)+' from A, '+stop)
 }else marker=locate()
 const {path}=marker
 // Stored lengths are rounded to tenths. Keep the shortcut within that
 // bound and subtract the displayed values so readers can check the sum.
 const direct=min(path,marker.direct)
 const extra=Number(path.toFixed(1))-Number(direct.toFixed(1))

 const label=item.n[item.index].type===4?'Apical':'Basal'
 $('otherPath').textContent=label==='Apical'?'Try basal':'Try apical'
 $('pin').setAttribute('aria-valuetext',label+' dendrite, '+units(path)+' from soma along branch')
 for(const [key,value] of Object.entries({along:path,direct,extra})){
  if($(key).textContent!==units(value))$(key).textContent=units(value)
 }
 $('power').textContent=zoom+'×'
 $('zoomOut').disabled=zoom<=2;$('zoomIn').disabled=zoom>=32
 $('sendPin').disabled=path<.1
 $('rulerFile').href=$('specimenLink').href
}
function turnTo(i,from=null){
 const n=cells[i].map(([x,y,z,r,parent,d,type])=>({x:x*.01,y:y*.01,z:z*.01,r:r*.001,parent,path:d*.1,type}))
 const reach=prepareSignal(n)
 for(const a of n)a.children=0
 for(let j=1;j<n.length;j++)n[n[j].parent].children++
 item={i,n,reach,top:max(...n.map(a=>a.y)),bottom:min(...n.map(a=>a.y)),radius:max(...n.map(a=>hypot(a.x,a.z)))}
 traceFrom(item,from?.index??longest(n,4),from?.fraction??1)
 angle=.06;time=0;stage=-1;last=0
 $('sample').value=String(i)
 $('specimenLink').href='https://api.brain-map.org/api/v2/well_known_file_download/'+swc[i]
 $('specimenLink').title='Download Allen SWC '+specimens[i]
}
function paint(){
 const w=cell.clientWidth,h=cell.clientHeight
 if(!w||!h)return
 const d=min(devicePixelRatio||1,2.2)
 if(cell.width!==round(w*d)||cell.height!==round(h*d)){
  cell.width=round(w*d);cell.height=round(h*d)
 }
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 const tight=h<220
 const {n,top,bottom,radius,reach}=item
 const mid=(top+bottom)*.5,xa=w*.2375,xb=w*.747,cy=h*.5
 const rad=min(w*.234,h*.42,h*.5-(tight?2:25)),s=min((h-(tight?12:52))/(top-bottom),w*.44/(radius*2))
 if(measuring)readRuler()
 const ends=n.at(-1),sy=measuring?marker.y:ends.y*.408,s2=measuring?s*zoom:rad/max(-sy+n[0].r*3,(sy-ends.y)*1.18)
 const focusX=measuring?marker.u:0,lensX=xb-focusX*s2
 const cs=cos(angle),sn=sin(angle)
 views=[{ox:xa,oy:cy+mid*s,scale:s},{ox:lensX,oy:cy+sy*s2,scale:s2,xb,cy,rad}]
 for(const a of n){a.u=a.x*cs-a.z*sn;a.v=a.z*cs+a.x*sn}
 c.lineCap='round';c.lineJoin='round'
 function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill()}
 function sprite(tex,x,y,r,alpha=1){
  c.globalAlpha=alpha;c.drawImage(tex,x-r,y-r,2*r,2*r);c.globalAlpha=1
 }
 function ring(x,y,r,col){c.beginPath();c.arc(x,y,r,0,2*PI);c.strokeStyle=col;c.lineWidth=1;c.stroke()}
 function rule(x,y,X,Y,col,line=1){
  c.strokeStyle=col;c.lineWidth=line;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function caption(str,x,y,col='#d2edff',align='center'){
  c.font='14px Body,sans-serif'; c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
  c.fillText(str,x,y)
 }
 // A halo around the area shown under the magnifier.
 const r=rad*s/s2,focusY=cy+(mid-sy)*s
 const mx=xa+focusX*s
 c.setLineDash([2,4]);ring(mx,focusY,r,'#9dedeaaf')
 c.beginPath();c.moveTo(mx+r,focusY);c.bezierCurveTo(mx+r+min(72,w*.13),focusY,xb-rad-w*.06,cy,xb-rad,cy)
 c.strokeStyle='#b9ffff91';c.stroke();c.setLineDash([])
 dot(xb,cy,rad,'#061127bf')
 const g=c.createRadialGradient(xb,cy,0,xb,cy,rad)
 g.addColorStop(0,'#30649c3d');g.addColorStop(.8,'#1444761b');g.addColorStop(1,'#4caefa33')
 dot(xb,cy,rad,g)
 function view(ox,oy,sc,close){
  const base=close?.95:.51
  c.save()
  if(close){c.beginPath();c.arc(xb,cy,rad,0,2*PI);c.clip()}
  for(const a of n){
   a.px=ox+a.u*sc;a.py=oy-a.y*sc
   a.visible=!close||hypot(a.px-xb,a.py-cy)<rad+sc*18
  }
  c.globalCompositeOperation='lighter'
  // Depth shading and tiny branch-point lights let the tree turn in the hand.
  for(let j=1;j<n.length;j++){
   const a=n[j],p=n[a.parent]
   if(a.type===2||(!a.visible&&!p.visible&&
      (Math.min(a.px,p.px)>xb+rad||Math.max(a.px,p.px)<xb-rad||
       Math.min(a.py,p.py)>cy+rad||Math.max(a.py,p.py)<cy-rad)))continue
   const color=a.type===3?ink[3]:ink[0],depth=clamp(.66+.0023*a.v,.34,.97)
   const width=clamp(a.r*sc*(close?2:2.4),base,close?10:3)
   c.globalAlpha=.15*depth;rule(p.px,p.py,a.px,a.py,color.dark,width*4.2)
   c.globalAlpha=depth;rule(p.px,p.py,a.px,a.py,color.bright,width)
   if(a.children!==1)sprite(color.core,a.px,a.py,close?9:4.2,.53)
  }
  for(const a of n)if(a.type===2){
   const p=n[a.parent],width=clamp(a.r*sc*2,close?2.15:1.48,7)
   c.globalAlpha=.09;rule(p.px,p.py,a.px,a.py,AMBER.dark,width*2.7)
   c.globalAlpha=.64;rule(p.px,p.py,a.px,a.py,AMBER.dark,width)
  }
  const belly=measuring?0:flare(time),sz=clamp(n[0].r*sc,close?7:3.5,measuring?rad*3:rad*.5)
  sprite(ink[1].core,ox,oy,sz*4.3,.5)
  sprite(ink[0].soma,ox,oy,sz,1)
  sprite(AMBER.core,ox,oy,sz*4.6,belly*.84)
  sprite(AMBER.star,ox,oy,sz*2.3,belly)
  if(measuring){
   const x=ox+marker.u*sc,y=oy-marker.y*sc
   c.globalCompositeOperation='source-over'
   if(pair){
    const A=n[route.a],B=n[route.b],F=n[route.fork]
    for(const edge of [true,false])for(let k=1;k<route.ids.length;k++){
     const a=n[route.ids[k-1]],b=n[route.ids[k]]
     const color=route.distances[k]<=route.first+.001?'#8bffea':'#d6a2ff'
     if(edge)rule(a.px,a.py,b.px,b.py,'#02132bc9',close?7:4)
     else rule(a.px,a.py,b.px,b.py,color,close?3.7:2.2)
    }
    c.setLineDash([5,4]);rule(A.px,A.py,B.px,B.py,'#ffe291',2);c.setLineDash([])
    for(const [point,letter,color,side] of [[A,'A','#8bffea',-1],[B,'B','#e5c3ff',1]]){
     dot(point.px,point.py,4,color)
     const offset=side*(A.px>B.px?-1:1)*17
     const tx=clamp(point.px+offset,11,w-11),ty=clamp(point.py,12,h-12)
     if(!close||hypot(point.px-xb,point.py-cy)<rad){
      dot(tx,ty,10,'#031129');ring(tx,ty,10,color);caption(letter,tx,ty,color)
     }
    }
    dot(F.px,F.py,4,'white')
    ring(F.px,F.py,6,'#fff')
    sprite(MINT.core,x,y,28,.7)
    ring(x,y,10,'#061327');ring(x,y,9,'white');dot(x,y,2.5,'white')
    c.restore();return
   }
   let lastX=x,lastY=y
   for(let j=marker.index;j>0;j=n[j].parent){
    const p=n[n[j].parent]
    rule(lastX,lastY,p.px,p.py,'#21ffd437',close?10:6)
    rule(lastX,lastY,p.px,p.py,'#8bffea',close?3.4:2.2)
    lastX=p.px;lastY=p.py
   }
   c.setLineDash([5,5])
   rule(ox,oy,x,y,'#261330',3.8)
   rule(ox,oy,x,y,'#ffe291',2)
   c.setLineDash([])
   sprite(MINT.core,x,y,34,.85)
   ring(x,y,10,'#061327');ring(x,y,9,'white');dot(x,y,3.2,'white')
   c.restore();return
  }
  for(let j=1;j<n.length;j++){
   const a=n[j],p=n[a.parent]
   if(!a.extent||(!a.visible&&!p.visible))continue
   const ax=a.type===2,tint=ax?AMBER:MINT,origin=ax?0:a.extent
   const bx=mix(p.px,a.px,origin),by=mix(p.py,a.py,origin)
   if(!ax){
    c.globalAlpha=.58;rule(p.px,p.py,bx,by,MINT.bright,close?2.4:1.3)
    if(j===item.index){
     c.globalAlpha=1;ring(bx,by,8,'#dbfff8');sprite(MINT.star,bx,by,10,.92)
    }
   }
   if(time<a.start||time-a.stop>.4)continue
   const along=front(a,time),x=mix(p.px,a.px,along),y=mix(p.py,a.py,along)
   const active=onSegment(a,time)
   c.globalAlpha=active?1:max(0,1-(time-a.stop)/.4)**2
   rule(bx,by,x,y,tint.white,ax?3.25:close?2.5:1.65)
   if(active){
    sprite(tint.core,x,y,ax?39:close?18:12)
    sprite(tint.star,x,y,ax?18:7,.84)
   }
  }
  c.restore()
 }
 view(xa,cy+mid*s,s,false)
 view(lensX,cy+sy*s2,s2,true)
 ring(xb,cy,rad,'#b4deff85')
 // Tick marks make the outline of the lens read as a physical instrument.
 for(let j=0;j<120;j++){
  const a=j*PI/60,k=j%5===0?6:2.5,x=cos(a),y=sin(a)
  rule(xb+x*(rad-k),cy+y*(rad-k),xb+x*rad,cy+y*rad,'#acddff60',.9)
 }
 function scaleBar(x,y,sc,microns){
  const width=microns*sc
  rule(x-width/2,y,x+width/2,y,'#cde6f6',1.6)
  for(const sign of [-1,1])rule(x+sign*width/2,y-3,x+sign*width/2,y+3,'#cde6f6')
  caption(microns+' µm',x,y+14)
 }
 if(!tight){
  const space=cy-rad,sh=space>69
  caption('Whole cell',xa,Math.max(10,cy-(top-bottom)*.5*s-24))
  caption(pair?'Ruler · '+zoom+'×':measuring?(n[item.index].type===4?'Apical':'Basal')+' · '+zoom+'×':'Soma and axon',xb,sh?space-30:10)
  scaleBar(xa,Math.min(h-21,cy+(top-bottom)*.5*s+18),s,100)
  scaleBar(xb,sh?cy+rad+19:h-21,s2,[200,100,50,20,10,5,2,1].find(q=>q*s2<rad*1.02)||1)
  if(space>102&&!measuring){
   caption((s2/s).toFixed(1)+'× detail',xb,space-54,'#a4f2f0')
   caption(reach[2].toFixed(1)+' µm traced',xb,cy+rad+61,'#ffe19f')
  }
 }
 if(measuring)return
 const pos=time<arrival?0:time<departure?1:2
 if(pos!==stage){
  stage=pos
  stages.forEach((id,k)=>$(id).setAttribute('aria-pressed',k===stage))
  $('explain').textContent=[
   'The ring marks one '+(n[item.index].type===3?'basal':'apical')+' dendrite. Follow the change in voltage '+item.tip.toFixed(1)+' µm along its path to the soma.',
   'The soma is the cell body. This input combines with others. On its own, one input may be too small to trigger a spike.',
   'If the inputs reach threshold, a spike travels out along the gold axon. This tracing ends '+reach[2].toFixed(1)+' µm from the soma.'
  ][stage]
 }
 progress.value=round(time*100)
 progress.setAttribute('aria-valuetext',['Dendrites inward','At the soma','Out along the axon'][pos])
}
function tick(now){
 frameID=0
 if(!playing||!dialog.open)return
 const before=time
 time=(time+min(.15,(now-(last||now))*.001)*.58)%full;last=now
 notePass(item,before,time,.8)
 paint();frameID=requestAnimationFrame(tick)
}
function play(on){
 playing=on;last=0
 const name=on?'Pause signal':'Play signal'
 $('go').setAttribute('aria-label',name);$('go').title=name
 $('go').querySelector('path').setAttribute('d',on?'M7 5V19 M17 5V19':'M6 4L18 12L6 20Z')
 cancelAnimationFrame(frameID);if(on)frameID=requestAnimationFrame(tick)
}
function seek(t){
 play(false);time=t;paint()
}
function setMode(kind){
 play(false);time=0;stage=-1
 guided=kind==='guide'
 measuring=kind==='measure'||kind==='detour'
 pair=false
 $('lensTitle').innerHTML=measuring?'Measure a <em>branch</em>':guided?'Read a <em>branching tree</em>':'Trace a <em>signal</em>'
 for(const id of ['traceControls','explain','traceTools'])$(id).hidden=guided||measuring
 $('guidePanel').hidden=!guided;$('ruler').hidden=!measuring
 cell.setAttribute('aria-label',measuring?'Whole cell and magnified ring. Tap a branch or use Try basal or Try apical. Drag or use arrow keys to turn.':defaultLabel)
 if(measuring){$('pin').value=1000;pairMode(kind==='detour')}
}
function openLens(kind){
 const tree=ride?.tree||recent||(kind==='measure'?null:trees[0])
 if(kind==='detour')turnTo(2)
 else turnTo(tree?.i??0,tree)
 keys.clear();walk=false;look=null
 setMode(kind);dialog.showModal()
 if(guided)showGuide(0)
 else {
  paint();play(!lowMotion&&!measuring)
  if(playing)notePass(item,-1,0,.72)
 }
}
$('measure').onclick=()=>openLens('measure')
$('measureTrace').onclick=$('measureGuide').onclick=()=>{
 setMode('measure');paint();$('pin').focus?.()
}
$('pin').oninput=paint
$('zoomOut').onclick=()=>{zoom=max(2,zoom/2);paint()}
$('zoomIn').onclick=()=>{zoom=min(32,zoom*2);paint()}
$('sendPin').onclick=()=>{
 const {index,fraction}=marker
 setMode('signal');selectPoint(index,fraction);$('go').focus?.()
}
$('trace').onclick=()=>openLens('signal')
$('branchTour').onclick=()=>openLens('guide')
$('leaveLens').onclick=()=>dialog.close()
dialog.addEventListener('close',()=>{
 play(false);needFrame=true
 if(['#signal','#branches','#measure','#detour'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search)
})
$('go').onclick=()=>play(!playing)
$('rewind').onclick=()=>{time=0;play(true);paint();notePass(item,-1,0,.7)}
$('sample').onchange=()=>{
 const i=+$('sample').value
 turnTo(i,!measuring&&recent?.i===i?recent:null)
 $('pin').value=1000
 if(pair)resetTips()
 if(guided)showGuide(guideStep);else paint()
}
function selectPoint(index,part=1){
 if(guided)setMode('signal')
 if(measuring)$('pin').value=1000
 traceFrom(item,index,part)
 time=0;stage=-1;play(!lowMotion&&!measuring);paint()
 if(playing)notePass(item,-1,0,.7)
}
$('switchBranch').onclick=()=>selectPoint(longest(item.n,item.n[item.index].type===3?4:3))
$('otherPath').onclick=$('switchBranch').onclick
function guideMetrics(){
 const dendrites=item.n.filter(a=>a.type>=3)
 return {
  points:item.n.length,
  forks:dendrites.filter(a=>a.children>1).length,
  tips:dendrites.filter(a=>a.children===0).length,
  apical:longest(item.n,4),basal:longest(item.n,3)
 }
}
function showGuide(next){
 const m=guideMetrics(),lastStep=5
 guideStep=clamp(next,0,lastStep);play(false);stage=-1
 const apical=item.n[m.apical],basal=item.n[m.basal]
 const scenes=[
  ['The whole reconstruction',item.n.length.toLocaleString()+' recorded points form '+m.forks+' dendritic forks and '+m.tips+' traced tips. The display turns the apical tree upward. Drag the cell to see that its branches also extend through depth.',m.apical,0,.06],
  ['The long apical route','Follow the turquoise path from one apical tip toward the soma. This route measures '+apical.path.toFixed(1)+' µm in the original 3D tracing. It is one route through a much larger arbor.',m.apical,.7,.12],
  ['A fork is a choice of geometry','At each fork, one recorded segment gives rise to two or more children. This cell has '+m.forks+' dendritic branch points. The tour lights one route so the rest of the choices remain visible around it.',m.apical,2.35,.28],
  ['The basal arbor','Basal dendrites leave close to the soma and spread around it. The longest traced basal route in this cell is '+basal.path.toFixed(1)+' µm. Rotate the model to see branches that overlap in a flat view.',m.basal,.8,-.12],
  ['Where paths meet','The soma is the cell body at the center. Voltage changes arriving along many dendrites can combine here and near the start of the axon. This drawing does not mark synapses or claim that one input triggers a spike.',m.basal,4.24,.06],
  ['The traced axon','Gold marks the axon. The source file follows it '+item.reach[2].toFixed(1)+' µm from the soma before the reconstruction stops. Its missing continuation and target cells are unknown.',m.apical,5.28,.05]
 ][guideStep]
 traceFrom(item,scenes[2]);time=scenes[3];angle=scenes[4]
 $('guideCount').textContent='Stop '+(guideStep+1)+' of '+(lastStep+1)
 $('guideTitle').textContent=scenes[0];$('guideText').textContent=scenes[1]
 for(let i=0;i<=lastStep;i++)$('guide'+i).setAttribute('aria-pressed',String(i===guideStep))
 $('guidePrev').disabled=guideStep===0
 $('guideNext').textContent=guideStep===lastStep?'Start again':'Next stop'
 paint()
}
for(let i=0;i<6;i++)$('guide'+i).onclick=()=>showGuide(i)
$('guidePrev').onclick=()=>showGuide(guideStep-1)
$('guideNext').onclick=()=>showGuide(guideStep===5?0:guideStep+1)
progress.oninput=()=>seek(+progress.value/100)
stages.forEach((id,i)=>$(id).onclick=()=>seek([2.65,4.24,5.28][i]))
cell.onpointerdown=e=>{
 if(e.button!==0||dragStart)return
 cell.setPointerCapture(e.pointerId);dragStart={x:e.clientX,y:e.clientY,angle,id:e.pointerId}
}
cell.onpointermove=e=>{
 if(dragStart?.id!==e.pointerId)return
 if(!dragStart.moved&&hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)<5)return
 dragStart.moved=true
 angle=dragStart.angle+(e.clientX-dragStart.x)*.015;paint()
}
cell.onpointerup=e=>{
 if(pair||dragStart?.id!==e.pointerId||dragStart.moved||!views)return
 const box=cell.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top
 const {xb,cy,rad}=views[1],close=hypot(x-xb,y-cy)<=rad
 const {ox,oy,scale}=views[+close]
 let best=24,index=-1,fraction
 for(let j=1;j<item.n.length;j++){
  const a=item.n[j],p=item.n[a.parent]
  if(a.type<3)continue
  const ax=ox+a.u*scale,ay=oy-a.y*scale,px=ox+p.u*scale,py=oy-p.y*scale
  const u=projectionFraction(x,y,px,py,ax,ay)
  const xx=mix(px,ax,u),yy=mix(py,ay,u)
  if(close&&hypot(xx-xb,yy-cy)>rad)continue
  const distance=hypot(xx-x,yy-y)
  if(distance<best){best=distance;index=j;fraction=u}
 }
 if(index>0)selectPoint(index,fraction)
}
cell.onlostpointercapture=()=>dragStart=null
cell.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();angle+=e.key==='ArrowRight'?.16:-.16;paint()
 }
}
new ResizeObserver(()=>{if(dialog.open)paint()}).observe(cell)
function handleLink(){
 if(location.hash==='#detour'&&!dialog.open)openLens('detour')
 if(location.hash==='#measure'&&!dialog.open)$('measure').onclick()
 if(location.hash==='#signal'&&!dialog.open)$('trace').onclick()
 if(location.hash==='#branches'&&!dialog.open)$('branchTour').onclick()
}
if(typeof location!=='undefined'){
 window.addEventListener('hashchange',handleLink)
 handleLink()
}
})()
