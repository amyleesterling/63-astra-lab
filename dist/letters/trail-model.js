// The same four steps are deliberately shared by two invented continuations.
const PipTrail=(()=>{
 const steps=[96,174,252,330]
 const clamp=x=>Math.max(0,Math.min(1,x))
 const smooth=t=>t*t*(3-2*t)
 function frame(route,t){
  t=clamp(t)
  const stride=t*8
  const u=clamp((t-.5)*2)
  const flight=route==='fly'
  const x=t<=.5?18+78*stride:330+(flight?330:278)*smooth(u)
  const lift=t<=.5?19*Math.sin(Math.PI*(stride%1)):
   flight?162*(1-(1-u)**2)+18*Math.sin(2*Math.PI*u):65*smooth(u)+113*Math.sin(Math.PI*u)
  return {x,y:277-lift,prints:Math.min(4,Math.floor(stride)),air:flight&&u>0,
   tilt:u>0?(flight?-14*Math.sin(Math.PI*u):-15*Math.sin(Math.PI*2*u)):5*Math.sin(Math.PI*2*stride)}
 }
 function start(){return {seen:[],phase:'try'}}
 function finish(state,route){
  const seen=[...new Set([...state.seen,route])]
  return {seen,phase:seen.length===2?'guess':'try'}
 }
 function choose(state,answer){
  if(state.phase!=='guess')return state
  return {...state,phase:answer==='prints'?'ask':'guess'}
 }
 return {steps,frame,start,finish,choose}
})()
if(typeof module!=='undefined')module.exports=PipTrail
