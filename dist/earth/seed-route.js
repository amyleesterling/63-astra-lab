// Positions are stage coordinates for two invented flights, never field measurements.
const SeedRoute=(()=>{
 const limit=x=>Math.min(1,Math.max(0,x))
 const ease=x=>x*x*(3-2*x)
 const perches=[{x:334,y:249},{x:779,y:158}]
 function frame(bird,position){
  const end=perches[bird],t=limit(position),flight=limit(t/.66),u=ease(flight)
  const fall=limit((t-.72)/.24),arc=Math.sin(flight*Math.PI)
  const x=126+(end.x-126)*u
  const y=183+(end.y-183)*u-arc*(bird?62:73)+Math.sin(flight*Math.PI*12)*4*arc
  // The marker moves from bill to body, then back to the bill before release.
  const inside=ease(limit(t/.095))*ease(limit((.72-t)/.095))
  return {x,y,arc,flight,fall,inside,seedX:x+45-39*inside+fall*12,seedY:y-15+16*inside+(437-end.y+15)*fall**2,
    phase:t===0?'start':flight<1?'flight':fall===0?'perch':fall<1?'fall':'landed'}
 }
 return {frame,perches}
})()
if(typeof module!=='undefined')module.exports=SeedRoute
