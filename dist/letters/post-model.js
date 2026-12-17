'use strict'
// One trochoidal Gerstner wave, sampled in material coordinates.
// Screen y increases down. One trial lasts a wave period.
// The vertical datum is the center of the surface particles' circles.
const WavePost=(()=>{
 const start=102,port=518,length=port-start,k=2*Math.PI/length,level=222
 function frame(mode,t){
  const drift=mode==='wave'?0:length*t
  const a=mode==='current'?0:44
  function point(u,depth=0){
   const angle=k*(u-start)-2*Math.PI*t,r=a*Math.exp(-k*depth)
   return {x:u+drift-r*Math.sin(angle),y:level+depth-r*Math.cos(angle)}
  }
  const letter=point(start)
  const crest=a?start+length*t+drift:null
  return {point,letter,crest,drift,received:letter.x>=port,passed:crest!==null&&crest>=port}
 }
 return {frame,start,port,length,level}
})()
if(typeof module!=='undefined')module.exports=WavePost
