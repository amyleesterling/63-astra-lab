// node noise.js > noise.csv (keep tide.js alongside this file)
'use strict'
const Noise=(()=>{
 const T=typeof module==='object'?require('./tide.js'):Tide
 // Reach the stationary set of possible states. No frequencies or targets used.
 let states=[0]
 for(;;){
  const next=[...new Set(states.flatMap(x=>[-17,-15,15,17].map(push=>T.fade(x,5)+push)))].sort((a,b)=>a-b)
  if(next.join()===states.join())break
  states=next
 }
 const conditions=[.9,.1,.5]
 function reader(a,spread){
  const errors=spread?Array.from({length:2*a+1},(_,i)=>i-a):a?[-a,a]:[0]
  const origins=new Map()
  for(const x of states)for(const e of errors){
   if(!origins.has(x+e))origins.set(x+e,[])
   origins.get(x+e).push(x)
  }
  const bins=[...origins].sort(([x],[y])=>x-y).map(([value,xs])=>{
   const votes=xs.map(x=>T.guess(x,.9)),sum=votes.reduce((s,x)=>s+x,0)
   return {value,xs,vote:Math.sign(sum),mixed:Math.abs(sum)<xs.length}
  })
  // Number of errors that produce each vote at each clean state.
  const counts=new Map(states.map(x=>[x,[0,0,0]]))
  for(const b of bins)for(const x of b.xs)counts.get(x)[b.vote+1]++
  return {a,spread,errors,bins,counts}
 }
 function interval(values){
  const mean=values.reduce((s,x)=>s+x,0)/values.length
  const half=1.96*Math.sqrt(values.reduce((s,x)=>s+(x-mean)**2,0)/(values.length*(values.length-1)))
  return {mean,half}
 }
 function sweep(p){
  const worlds=Array.from({length:T.count},(_,i)=>{
   const {steps,drive}=T.run(T.ocean(p,i+1),p,5,true)
   const hist=new Map()
   for(const {x,y,actual} of steps){
    const key=x+64*y+4096*actual
    if(!hist.has(key))hist.set(key,{x,y,actual,n:0})
    hist.get(key).n++
   }
   return {drive,hist:[...hist.values()]}
  })
  const direction=p<.5?-1:1
  return Array.from({length:13},(_,a)=>[false,true].map(spread=>{
   const spec=reader(a,spread),d=spec.errors.length
   const runs=worlds.map(({drive,hist})=>{
    let signed=0,symmetric=0
    for(const {x,y,actual,n} of hist){
     const hits=v=>v[1+actual*direction]+(actual===1?v[1]:0)
     signed+=hits(spec.counts.get(x))*n
     symmetric+=hits(spec.counts.get(y))*n
    }
    return {signed,symmetric,drive}
   })
   const stat=f=>interval(runs.map(r=>100*f(r)/(d*T.n)))
   return {...spec,runs,signed:stat(r=>r.signed),symmetric:stat(r=>r.symmetric),gap:stat(r=>r.signed-r.symmetric)}
  }))
 }
 function difference(a,b){
  return interval(a.runs.map((r,i)=>100*(r.signed/a.errors.length-b.runs[i].signed/b.errors.length)/T.n))
 }
 function csv(){
  const lines=['copy_probability,seed,carry,warmup,meals,absolute_drive_each,law,maximum_error,errors_per_meal,signed_correct_cases,symmetric_correct_cases,total_cases']
  for(const p of conditions)for(const s of sweep(p).flat()){
   s.runs.forEach((r,i)=>lines.push([p,i+1,.25,T.warm,T.n,r.drive,s.spread?'uniform':'edges',s.a,s.errors.length,r.signed,r.symmetric,T.n*s.errors.length].join(',')))
  }
  return lines.join('\n')+'\n'
 }
 return {states,conditions,reader,sweep,difference,csv}
})()
if(typeof module==='object'){
 module.exports=Noise
 if(require.main===module)process.stdout.write(Noise.csv())
}
