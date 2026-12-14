// Spatial WebXR rendering of the same Allen reconstructions as the walking view.
// Local space starts at eye level. One world unit equals one headset meter.
(function(){
'use strict'
const $=id=>document.getElementById(id), canvas=$('space'), info=$('info')
const {min,max,cos,sin,hypot,PI,exp}=Math, tau=2*PI
const clamp=(x,a,b)=>max(a,min(b,x))
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const scaled=(a,f)=>a.map(v=>v*f)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const ids=[485574832,486111903,479704527], origin=[0,0,0]
const mint=[.32,1,.88], gold=[1,.61,.16],white=[1,1,1]
const hues=[[.17,.85,1],[.71,.41,1],[.1,1,.74],[.44,.57,1],[1,.44,.76]]
let seed=1173
function rand(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
const trees=[], field=[], lights=[]
// One instance per luminous line capsule or spherical sprite. Radius in meters.
function line(out,a,b,color,r,kind=0){out.push(...a,...b,...color,r,kind)}
function glow(out,p,color,r){line(out,p,p,color,r,1)}
function plant(i,angle,distance,y,rotation,s,color){
 const x=sin(angle)*distance,z=-cos(angle)*distance, c=cos(rotation)*s, d=sin(rotation)*s
 const nodes=cells[i].map(([u,v,w,r,parent,length,type])=>({
   pos:[x+u*c-w*d,y+v*s,z+u*d+w*c],radius:r*s/10,parent,length:length*.1,type
 }))
 const intensity=min(1,2.5/distance)**.88
 const t={i,angle,nodes,tip:0,axon:[nodes[0]],color}
 for(let k=1;k<nodes.length;k++){
   const a=nodes[k],b=nodes[a.parent],axon=a.type===2
   if(axon)t.axon.push(a)
   else if(a.length>nodes[t.tip].length)t.tip=k
   line(field,a.pos,b.pos,scaled(axon?gold:color,intensity*(axon?.77:.49+rand()*.25)),.0013+a.radius*1.75)
   if(!axon&&rand()<.064)glow(field,a.pos,scaled(color,.85*intensity),.017+rand()*.02)
 }
 const p=nodes[0].pos
 glow(field,p,scaled(color,intensity*.14),1.2)
 glow(field,p,scaled(color,intensity*.58),.36)
 glow(field,p,scaled(mix(color,white,.36),intensity),nodes[0].radius*2.6)
 trees.push(t)
}
// Open center for a stationary observer. Different orientations and sizes are
// an exhibition arrangement. Nearby trees have no implied connections.
for(let ring=0;ring<3;ring++){
 const n=[8,15,23][ring]
 for(let k=0;k<n;k++){
   const a=tau*(k+[0,.39,.72][ring])/n
   const distance=[2.45,4.65,8][ring]+(k?(rand()-.5)*.58:0)
   const y=k||ring?-.68+rand()*.94:-.105
   plant((k+ring)%3,a,distance,y,k||ring?rand()*tau:.45,(k||ring?4.7+rand()*2:3.27)*1e-5,hues[(k+2*ring)%5])
 }
}
for(let i=0;i<3400;i++){
 const d=1.4+rand()*11,a=tau*rand(),p=[d*sin(a),rand()*12-4,-d*cos(a)]
 const size=rand()**4
 glow(field,p,scaled(i%6?hues[i%4]:gold,.17+size*.65),(.0015+.0055*size)*d)
}
// A low stationary layer of motes gives the observer an orientation cue.
for(let k=0;k<5400;k++){
 const a=rand()*tau,d=2+rand()*8,x=d*sin(a),z=d*cos(a)
 const y=-1.42+.14*sin(x*1.9)+.17*cos(z*1.37+x*.34)+.38*rand()**4
 glow(field,[x,y,z],scaled(hues[k%4],.085+.31*rand()**3),.011+rand()**3*.037)
}
for(let i=0;i<32;i++){
 const a=i*tau/32,d=10
 glow(field,[d*sin(a),-2+1.25*sin(a*3),-d*cos(a)],scaled(i%2?[.15,.6,.8]:[.29,.25,.9],.142),4)
}
// Resolve just one point on one projected dendrite. Projecting both endpoints
// onto a plane one unit along the ray gives an angle-independent pick radius.
function pick(o,ray,limit=.07){
 let best=limit*limit,hit=null
 for(const tree of trees){
   const nodes=tree.nodes
   const offset=delta(nodes[0].pos,o)
   if(dot(offset,ray)<-1)continue
   for(let i=1;i<nodes.length;i++){
     const node=nodes[i];if(node.type===2)continue
     const a=delta(node.pos,o),b=delta(nodes[node.parent].pos,o)
     const x=dot(a,ray),y=dot(b,ray)
     if(min(x,y)<.16)continue
     const u=a[0]/x-ray[0],v=a[1]/x-ray[1],w=a[2]/x-ray[2]
     const f=b[0]/y-a[0]/x,g=b[1]/y-a[1]/x,h=b[2]/y-a[2]/x
     const fac=clamp(-(u*f+v*g+w*h)/(f*f+g*g+h*h||1),0,1)
     const t=fac*x/(y+(x-y)*fac)
     const depth=x+(y-x)*t
     const score=(u+fac*f)**2+(v+fac*g)**2+(w+fac*h)**2+.000016*depth**2
     if(score<best){
       best=score;hit={tree,i,t:min(.99,t),depth}
     }
   }
 }
 return hit
}
function branch({tree,i,t=0}){
 const node=tree.nodes[i],p=tree.nodes[node.parent]
 const path=[{pos:mix(node.pos,p.pos,t),length:node.length*(1-t)+p.length*t}]
 for(let k=p;k;k=tree.nodes[k.parent])path.push(k)
 return path.reverse()
}
function point(path,d){
 let k=1
 while(k+1<path.length&&path[k].length<d)k++
 const a=path[k-1],b=path[k]
 return mix(a.pos,b.pos,clamp((d-a.length)/(b.length-a.length),0,1))
}
let active,path,time=0,missUntil=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
let yaw=0,pitch=.125,frameTime=null,drag=null,session=null,space,layer
const arrival=3.9,fire=4.55,end=6.1
function pause(value){
 paused=value;$('play').textContent=value?'Play':'Pause'
}
function start(target){
 active=target.tree;missUntil=0
 path=branch(target);time=0
 $('specimen').textContent='·  '+ids[active.i]+'  ·  '+Math.round(path.at(-1).length)+' µm inward'
}
function choose(hit){
 if(hit){start(hit);pause(false)}
 else {
   $('status').textContent='Aim closer to a branch, or choose Next cell.'
   missUntil=(frameTime||0)+1800
 }
}
function update(t){
 if(!paused&&frameTime!==null)time=(time+clamp((t-frameTime)*.001,0,.08))%7.2
 frameTime=t
 lights.length=0
 const text=time<arrival?'Tap a branch. Mint traces one path to the soma.':
  time<fire?'At the soma. We assume threshold is reached.':
  time<end?'Gold travels out along the traced axon.':'Tap a different branch to change the path.'
 if($('status').textContent!==text&&t>missUntil)$('status').textContent=text
 const axon=time>=fire,nodes=axon?active.axon:path,ink=axon?gold:mint
 const progress=axon?clamp((time-fire)/(end-fire),0,1):clamp(time/arrival,0,1)
 const total=nodes.at(-1).length
 // A faint guide and one moving front, confined to the selected ancestor chain.
 if(time<=end){
   const size=clamp(hypot(...nodes[0].pos)/2.45,1,2.8)
   for(let k=1;k<nodes.length;k++)line(lights,nodes[k-1].pos,nodes[k].pos,scaled(ink,.34),.005)
   const p=point(nodes,total*(axon?progress:1-progress))
   glow(lights,p,scaled(ink,.53),.25*size)
   glow(lights,p,mix(ink,white,.42),.077*size)
   glow(lights,p,white,.033*size)
   for(let j=1;j<=16;j++){
     const q=progress-j*.006
     if(q<0)break
     glow(lights,point(nodes,total*(axon?q:1-q)),scaled(ink,.32*(1-j/17)),.047-j*.0017)
   }
 }
 const flare=exp(-((time-4.23)**2)/.105)
 glow(lights,active.nodes[0].pos,scaled(mint,flare*.62),.55)
 glow(lights,active.nodes[0].pos,scaled(white,flare),.14)
}
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 a;
layout(location=1) in vec3 b;
layout(location=2) in vec3 color;
layout(location=3) in float radius;
layout(location=4) in float sphere;
layout(location=5) in vec2 corner;
uniform mat4 view;
uniform mat4 projection;
uniform vec2 viewport;
uniform float exposure;
out vec3 light;
out vec2 uv;
flat out float span;
flat out float dotMode;
void main(){
 vec4 A=view*vec4(a,1.), B=view*vec4(b,1.);
 if(max(A.z,B.z)>-.055 || (sphere>.5&&-A.z<radius*.76)){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec4 p=projection*A, q=projection*B;
 vec2 start=p.xy/p.w, delta=(q.xy/q.w-start)*viewport*.5;
 float len=length(delta);
 vec2 along=len<.001?vec2(1.,0.):delta/len;
 vec2 across=vec2(-along.y,along.x);
 float scale=projection[1][1]*viewport.y/(p.w+q.w);
 float r=(sphere>.5)?max(1.25,radius*scale):max(.64,radius*scale);
 float extent=sphere>.5?1.:3.8;
 span=len/r;
 uv=corner*extent+vec2(corner.x<0.?0.:span,0.);
 vec2 screen=start+(along*uv.x+across*uv.y)*r*2./viewport;
 gl_Position=vec4(screen,0.,1.);
 light=color*exposure;
 dotMode=sphere;
}`
const fragment=`#version 300 es
precision highp float;
in vec3 light;
in vec2 uv;
flat in float span;
flat in float dotMode;
out vec4 outColor;
void main(){
 vec2 local=uv-vec2(clamp(uv.x,0.,span),0.);
 float r2=dot(local,local);
 float glow=dotMode>.5 ? exp(-4.2*r2)*(1.-smoothstep(.6,1.,r2))
       : .86*exp(-1.7*r2)+.16*exp(-.23*r2);
 outColor=vec4(light*glow,1.);
}`
function renderer(gl){
 const program=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 const loc=k=>gl.getUniformLocation(program,k)
 const projection=loc('projection'),view=loc('view'),viewport=loc('viewport'),exposure=loc('exposure')
 const fixed=gl.createBuffer(),moving=gl.createBuffer(),corners=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,corners)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(5)
 gl.vertexAttribPointer(5,2,gl.FLOAT,false,0,0)
 gl.bindBuffer(gl.ARRAY_BUFFER,fixed)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(field),gl.STATIC_DRAW)
 gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
 gl.clearColor(.012,.034,.098,1)
 function paint(buffer,count,amount){
   gl.uniform1f(exposure,amount)
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   for(let k=0;k<5;k++){
     gl.enableVertexAttribArray(k)
     gl.vertexAttribPointer(k,k<3?3:1,gl.FLOAT,false,44,[0,12,24,36,40][k])
     gl.vertexAttribDivisor(k,1)
   }
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count/11)
 }
 return {
   begin(framebuffer){
     gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer)
     gl.clear(gl.COLOR_BUFFER_BIT)
     gl.bindBuffer(gl.ARRAY_BUFFER,moving)
     gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(lights),gl.DYNAMIC_DRAW)
   },
   eye(p,v,x,y,w,h){
     gl.viewport(x,y,w,h);gl.uniform2f(viewport,w,h)
     gl.uniformMatrix4fv(projection,false,p);gl.uniformMatrix4fv(view,false,v)
     paint(fixed,field.length,.78);paint(moving,lights.length,1)
   }
 }
}

let draw,gl,dirty=true
function camera(){
 const aspect=canvas.clientWidth/canvas.clientHeight, focal=1.34
 const cx=cos(yaw),sx=sin(yaw),cy=cos(pitch),sy=sin(pitch)
 const right=[cx,0,sx],up=[-sx*sy,cy,cx*sy],forward=[sx*cy,sy,-cx*cy]
 const view=[cx,up[0],-forward[0],0,0,cy,-sy,0,sx,up[2],-forward[2],0,0,0,0,1]
 const projection=[focal/aspect,0,0,0,0,focal,0,0,0,0,-1.001,-1,0,0,-.1,0]
 return {view,projection,ray(x,y){
   const r=forward.map((f,i)=>f+(x*aspect*right[i]+y*up[i])/focal)
   return scaled(r,1/hypot(...r))
 }}
}
function renderInline(t){
 requestAnimationFrame(renderInline)
 if(session||!draw||document.hidden||info.open||(!dirty&&paused))return
 if(!dirty&&frameTime!==null&&t-frameTime<30)return
 const density=min(2,devicePixelRatio||1,1720/max(canvas.clientWidth,canvas.clientHeight))
 const w=Math.round(canvas.clientWidth*density),h=Math.round(canvas.clientHeight*density)
 if(!w||!h)return
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 update(t);dirty=false
 const cameraState=camera()
 draw.begin(null)
 draw.eye(cameraState.projection,cameraState.view,0,0,w,h)
}
function aim(frame,source){
 const pose=frame.getPose(source.targetRaySpace,space)
 if(!pose)return null
 const m=pose.transform.matrix
 return {o:[m[12],m[13],m[14]],d:[-m[8],-m[9],-m[10]]}
}
function selectXR(event){
 if(!space)return
 const ray=aim(event.frame,event.inputSource)
 if(ray)choose(pick(ray.o,ray.d,.085))
}
function stereo(t,frame){
 if(!session||frame.session!==session)return
 session.requestAnimationFrame(stereo)
 const pose=frame.getViewerPose(space)
 if(!pose||!draw)return
 update(t)
 for(const source of session.inputSources){
   const ray=aim(frame,source)
   if(!ray)continue
   const cursor=ray.o.map((v,i)=>v+ray.d[i]*2.35)
   glow(lights,cursor,white,.021)
   if(source.targetRayMode==='tracked-pointer'){
     const start=ray.o.map((v,i)=>v+ray.d[i]*.045)
     line(lights,start,cursor,[.14,.27,.35],.0012)
   }
 }
 draw.begin(layer.framebuffer)
 for(const eye of pose.views){
   const r=layer.getViewport(eye)
   draw.eye(eye.projectionMatrix,eye.transform.inverse.matrix,r.x,r.y,r.width,r.height)
 }
}
async function enterVR(){
 if(session||!draw)return
 $('enter').disabled=true
 let next
 const leave=()=>{
   if(session!==next)return
   session=space=layer=null;dirty=true;frameTime=null
   $('enter').textContent='Enter VR';$('enter').disabled=false
 }
 try{
   next=await navigator.xr.requestSession('immersive-vr')
   session=next
   next.addEventListener('end',leave,{once:true})
   await gl.makeXRCompatible()
   if(session!==next)return
   layer=new XRWebGLLayer(next,gl,{alpha:false,antialias:false,depth:false,stencil:false})
   next.updateRenderState({baseLayer:layer,depthNear:.05,depthFar:32})
   space=await next.requestReferenceSpace('local')
   if(session!==next)return
   next.addEventListener('select',selectXR)
   // Place the demonstration directly ahead on entry, without artificial
   // camera motion. The viewer can turn and lean using native tracking.
   start({tree:trees[0],i:trees[0].tip})
   pause(false);frameTime=null
   $('enter').textContent='In VR'
   next.requestAnimationFrame(stereo)
 }catch{
   if(next){await next.end().catch(()=>{});leave()}
   $('enter').disabled=false
   $('support').textContent='VR could not start. Check the headset connection and browser permission. You can still explore the 3D view here.'
   if(!info.open)info.showModal()
 }
}
async function availability(){
 let available=false
 try{
   available=!!(draw&&window.isSecureContext&&window.XRWebGLLayer&&gl.makeXRCompatible&&navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr'))
 }catch{}
 $('mode').textContent=available?'Web VR':'3D preview'
 $('enter').hidden=!available
 $('guide').textContent=available?'VR guide':'How to enter VR'
 $('support').textContent=available?'Your browser reports VR support. Choose Enter VR to begin.':
  'This browser has no immersive VR session available. Open this same page in a WebXR headset browser for stereo viewing.'
}
function fallback(){
 draw=null
 $('mode').textContent='Web VR';$('status').textContent='This view needs WebGL 2. The standard forest also works without it.'
 $('guide').textContent='How to enter VR';$('fallback').hidden=false;$('tools').hidden=true;$('enter').hidden=true
 $('support').textContent='WebGL 2 is unavailable here. Try the headset browser, or use the regular forest.'
}
$('guide').onclick=()=>info.showModal()
$('done').onclick=()=>info.close()
info.addEventListener('close',()=>{dirty=true;frameTime=null})
try{
 gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false})
 draw=renderer(gl)
}catch{fallback();return}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null})
canvas.addEventListener('webglcontextrestored',()=>{
 try{draw=renderer(gl);dirty=true}catch{fallback();session?.end().catch(()=>{})}
})
function turn(x,y){
 yaw=x;pitch=clamp(y,-1.48,1.48);dirty=true
}
function target(x,y){
 const cameraRay=camera().ray(2*x/canvas.clientWidth-1,1-2*y/canvas.clientHeight)
 const hit=pick(origin,cameraRay,.085)
 choose(hit);dirty=true
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,yaw,pitch,moved:false}
}
canvas.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 const dx=drag.x-e.clientX,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>5)drag.moved=true
 if(drag.moved)turn(drag.yaw+dx*1.48/canvas.clientHeight,drag.pitch+dy*1.48/canvas.clientHeight)
}
canvas.onpointerup=e=>{
 if(drag&&e.isPrimary&&!drag.moved)target(e.clientX,e.clientY)
 if(e.isPrimary)drag=null
}
canvas.onlostpointercapture=()=>{drag=null}
canvas.onkeydown=e=>{
 if(e.key==='Enter')target(canvas.clientWidth/2,canvas.clientHeight/2)
 else if(e.key===' ')pause(!paused)
 else if(e.key.startsWith('Arrow'))turn(yaw+.085*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),pitch+.085*((e.key==='ArrowUp')-(e.key==='ArrowDown')))
 else return
 e.preventDefault()
}
$('play').onclick=()=>pause(!paused)
$('replay').onclick=()=>{time=0;pause(false);dirty=true}
$('next').onclick=()=>{
 const tree=trees[(trees.indexOf(active)+1)%8]
 turn(tree.angle,.14);start({tree,i:tree.tip});pause(false)
}
$('enter').onclick=enterVR
window.addEventListener('resize',()=>{dirty=true})
navigator.xr?.addEventListener('devicechange',availability)
$('tools').hidden=false
start({tree:trees[0],i:trees[0].tip})
pause(paused)
availability()
requestAnimationFrame(renderInline)
})()
