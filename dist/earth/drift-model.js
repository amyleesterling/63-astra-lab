// The camera rides the ice. Distances are fractions of a scene width.
// The two layers share a direction. Only their relative speeds matter.
const IceDrift=(()=>{
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const names=['A','B','C']
 function frame(mode,t){
  t=Math.max(0,Math.min(1,t))
  const down=smooth((t-.08)/.25),rise=smooth((t-.73)/.24)
  const night=down-rise,elapsed=Math.max(0,Math.min(1,(t-.25)/.56))
  const ice=.58*elapsed,water=ice*[.5,1,1.5][mode]
  const x=.5+water-ice,y=.305+.45*night
  const phase=t<.08?'Daylight':t<.33?'Sunset':t<.73?'Night':t<.97?'Sunrise':'Morning'
  return {x,y,ice,water,night,phase}
 }
 function landing(mode){
  const x=frame(mode,1).x
  return names[Math.round((x-.21)/.29)]
 }
 return {frame,landing,names}
})()
if(typeof module!=='undefined')module.exports=IceDrift
