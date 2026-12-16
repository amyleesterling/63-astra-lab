'use strict'
const Flights=(()=>{
 const names=['a sunburst','two rings','five islands','a circle','four spokes','three bunches']
 function make(stage,random=Math.random){
  const choices=stage===2?[3,4,5]:[0,1,2]
  for(let i=2;i>0;i--){
   const j=Math.floor(random()*(i+1))
   ;[choices[i],choices[j]]=[choices[j],choices[i]]
  }
  const target=stage===2?3+Math.floor(random()*3):stage===1?1+Math.floor(random()*2):0
  return {stage,choices,target,uv:stage!==0,covered:false,done:false,miss:[]}
 }
 function match(s,i){
  if(s.done||(s.stage===1&&!s.covered)||!s.uv||!Number.isInteger(i)||i<0||i>=3)return s
  if(s.choices[i]===s.target)return {...s,done:true,covered:false}
  return {...s,miss:[...new Set([...s.miss,i])]}
 }
 // All scent samples use the same twelve sources. Only their locations vary.
 function dots(id){
  return Array.from({length:12},(_,i)=>{
   const theta=id===3?i*Math.PI/6:id===4?Math.floor(i/3)*Math.PI/2:Math.floor(i/4)*2*Math.PI/3+(i%2-.5)*.32
   const radius=id===3?60:id===4?40+i%3*16:48+Math.floor(i%4/2)*18
   return [100+radius*Math.sin(theta),100-radius*Math.cos(theta)]
  })
 }
 return {make,match,dots,names}
})()
if(typeof module!=='undefined')module.exports=Flights
