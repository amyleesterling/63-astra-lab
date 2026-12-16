// Run "node tide.js > worlds.csv" to regenerate every paired result.
'use strict'
const Tide=(()=>{
 const count=96, warm=128, n=512, grid=Array.from({length:20},(_,i)=>i)
 // Mulberry32, one stream per ocean replicate. Reuse draws across conditions.
 function random(seed){
  return ()=>{
   let t=seed+=0x6D2B79F5
   t=Math.imul(t^t>>>15,t|1)
   t^=t+Math.imul(t^t>>>7,t|61)
   return ((t^t>>>14)>>>0)/4294967296
  }
 }
 function ocean(p,seed){
  const draw=random(seed),side=[],kick=[]
  for(let i=0;i<warm+n;i++){
   const u=draw()
   side.push(i<2?(u<.5?-1:1):side[i-2]*(u<p?1:-1))
   kick.push(draw()<.5?15:17)
  }
  return {side,kick}
 }
 const sign=x=>x<0?-1:1
 const fade=(x,k)=>sign(x)*Math.floor((Math.abs(x)*k+10)/20)
 const residual=x=>x-sign(x)*16
 const guess=(x,p)=>sign(residual(x))*(p<.5?-1:1)
 function run({side,kick},p,k,record=false){
  let x=0,y=0,hits=0,blind=0,simple=0,drive=0
  const steps=[]
  for(let i=0;i<warm+n;i++){
   if(i>=warm){
    const a=guess(x,p),b=guess(y,p)
    hits+=+(a===side[i]);blind+=+(b===side[i]);simple+=+(sign(x)===side[i])
    if(record)steps.push({i,x,y,a,b,actual:side[i],old:side[i-2],last:side[i-1],kick:kick[i-1]})
   }
   x=fade(x,k)+kick[i]*side[i]
   y=fade(y,k)+kick[i]
   drive+=kick[i]
  }
  return {hits,blind,simple,drive,steps}
 }
 function summarize(values){
  const mean=values.reduce((a,b)=>a+b,0)/values.length
  const half=1.96*Math.sqrt(values.reduce((s,v)=>s+(v-mean)**2,0)/(values.length*(values.length-1)))
  return {mean,half}
 }
 function sweep(p){
  const worlds=Array.from({length:count},(_,i)=>ocean(p,i+1))
  return grid.map(k=>{
   const runs=worlds.map(w=>run(w,p,k))
   const stat=f=>summarize(runs.map(r=>100*f(r)/n))
   return {k,runs,signed:stat(r=>r.hits),symmetric:stat(r=>r.blind),signOnly:stat(r=>r.simple),gap:stat(r=>r.hits-r.blind)}
  })
 }
 function csv(){
  const lines=['copy_probability,carry,seed,warmup,scored,signed_hits,symmetric_hits,sign_only_hits,absolute_input_each_including_warmup']
  for(const p of [.9,.1,.5])for(const {k,runs} of sweep(p)){
   runs.forEach(({hits,blind,simple,drive},i)=>lines.push([p,k/20,i+1,warm,n,hits,blind,simple,drive].join(',')))
  }
  return lines.join('\n')+'\n'
 }
 return {count,warm,n,grid,ocean,fade,residual,guess,run,sweep,csv}
})()
if(typeof module!=='undefined'){
 module.exports=Tide
 if(require.main===module)process.stdout.write(Tide.csv())
}
