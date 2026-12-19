'use strict'
const MoonQuest=(()=>{
 const echo=typeof module==='object'?require('./echo-model.js'):echoModel
 const bit=(code,lens)=>(code>>lens)&1
 const label=(code,lens)=>{
  const b=bit(code,lens)
  return [b?'two rings':'rays',echo.delay(b?.80:.40).toFixed(2)+' ms',b?'hump':'dip','violet petals'][lens]
 }
 // Frozen uniform field, two sphere radii to the sampling line, as in current.html.
 const signal=(x,b)=>200*(b?1:-.5)/Math.pow(x*x+4,1.5)
 function open(round=0,random=Math.random){
  const flowers=[0,1,2,3,4,5,6,7]
  for(let i=7;i>0;i--){
   const j=Math.floor(random()*(i+1))
   ;[flowers[i],flowers[j]]=[flowers[j],flowers[i]]
  }
  const lens=round
  return {round,flowers,goal:Math.floor(random()*8),lens,seen:1<<lens,kept:0,done:false}
 }
 function turn(s,lens){
  if(s.done||!Number.isInteger(lens)||lens<0||lens>3)return s
  return {...s,lens,seen:s.seen|(lens<3?1<<lens:0)}
 }
 function remains(s,code){return ((code^s.goal)&s.kept)===0}
 function choose(s,index){
  const {flowers,lens,round,seen,kept,goal}=s,code=flowers[index]
  if(s.done||!Number.isInteger(index)||code===undefined||!remains(s,code)||lens===3)return s
  if(round===2)return seen===7&&code===goal?{...s,kept:7,done:true}:s
  if(kept&(1<<lens)||bit(code,lens)!==bit(goal,lens))return s
  const mask=kept|(1<<lens)
  if(mask===7)return {...s,kept:mask,done:true}
  const next=[(lens+1)%3,(lens+2)%3].find(l=>!(mask&(1<<l)))
  return turn({...s,kept:mask},next)
 }
 return {open,turn,choose,remains,label,bit,signal}
})()
if(typeof module==='object')module.exports=MoonQuest
