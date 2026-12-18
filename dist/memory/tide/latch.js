// node latch.js > latch.csv    No dependencies or sampling.
'use strict'
const Latch=(()=>{
 const holds=[1,4,32],winds=Array.from({length:25},(_,i)=>i-12)
 const devices=[['Latch',6,false],['Fader',0,false],['Size only',6,true],['Fading size only',0,true]]
 // One signed 7-bit register. |x| <= 36 for all drives in this exhibit.
 function tick(x,u,gain){return Math.trunc(x/2)+gain*Math.sign(x)+u}
 function hold(x,u,gain,n){
  for(let i=0;i<n;i++)x=tick(x,u,gain)
  return x
 }
 // Scan from a settled endpoint to the other and back.
 function loop(gain,n){
  let x=hold(0,-12,gain,32)
  const go=u=>(x=hold(x,u,gain,n))
  const up=winds.map(go)
  const down=[...winds].reverse().map(go).reverse()
  return {up,down}
 }
 // Separate, balanced probes. Each trial starts empty. No ramp state leaks in.
 function probes(a,n,[name,gain,even]){
  const rows=[]
  for(const first of [-1,1])for(const second of [-1,1]){
   const drive=u=>even?Math.abs(u):u
   const start=tick(0,drive(first*12),gain)
   const x=hold(start,drive(second*a),gain,n)
   rows.push({name,first,second,x})
  }
  return rows
 }
 // Out of ten equiprobable futures, nine follow the target, or five for random.
 // Exact lookup sees only the final state and the condition, never the trial label.
 function score(rows,world,full){
  const counts=new Map()
  for(const r of rows){
   const right=world==='random'?5:r[world]===1?9:1
   counts.set(r.x,(counts.get(r.x)||0)+right-5)
  }
  let hits=0
  const records=rows.map(r=>{
   const guess=(full?counts.get(r.x):r.x)<0?-1:1
   const correct=world==='random'?5:r[world]===guess?9:1
   hits+=correct
   return {...r,guess,correct}
  })
  return {accuracy:hits*2.5,records}
 }
 function csv(){
  const lines=['protocol,device,steps_per_push,signed_wind,first_side,second_side,state,world,reader,guess,hits,out_of']
  for(const n of holds){
   for(const [name,gain] of devices.slice(0,2)){
    const scan=loop(gain,n)
    for(const branch of ['up','down'])winds.forEach((u,i)=>lines.push([branch,name,n,u,'','',scan[branch][i],'','','','',''].join(',')))
   }
   for(let a=0;a<=12;a++)for(const dev of devices){
    const rows=probes(a,n,dev)
    for(const world of ['first','second','random'])for(const full of [false,true]){
     for(const r of score(rows,world,full).records)
      lines.push(['probe',dev[0],n,r.second*a,r.first,r.second,r.x,world,full?'whole':'sign',r.guess,r.correct,10].join(','))
    }
   }
  }
  return lines.join('\n')+'\n'
 }
 return {holds,winds,devices,tick,hold,loop,probes,score,csv}
})()
if(typeof module!=='undefined'){
 module.exports=Latch
 if(require.main===module)process.stdout.write(Latch.csv())
}
