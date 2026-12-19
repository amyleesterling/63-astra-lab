// Browser and Node share the unmodified replay and the fork's frozen readers.
'use strict'
const Nine=(()=>{
 const ids=[11200,23700]
 function traces(food,k){
  let x=0
  return food.map(s=>{
   const before=x
   x=Math.trunc(k*x/8)+8*s
   return before
  })
 }
 function twins(F,replay,k){
  const r=F.run(ids[0],1,k,replay,true)
  const dial=traces(r.food,k)
  return {paths:[24,259].map(t=>dial.slice(t-5,t+1)),bet:r.scores[0].rows[3]}
 }
 function measure(F,replay,start,mode){
  return Array.from({length:100},(_,i)=>{
   const r=F.run(start+i,mode,5,replay,true), food=r.food
   const dial=traces(food,5)
   const counts=[9,3].map(n=>{
    let train=0,pastOpp=0,visits=0,testOpp=0,guessedOpp=0,wins=0
    for(let t=2;t<512;t++){
     if(Math.abs(dial[t])!==n)continue
     const opposite=food[t-2]*dial[t]<0
     if(t<256){train++;pastOpp+=+opposite;continue}
     const row=r.scores[0].rows[t-256]
     visits++;testOpp+=+opposite;guessedOpp+=+(row.bet*row.x<0)
     wins+=+(row.bet===food[t])
    }
    return {train,pastOpp,visits,testOpp,guessedOpp,wins,flipped:r.scores[0].hits+visits-2*wins}
   })
   return {id:r.id,mode,hits:r.scores.map(s=>s.hits),counts}
  })
 }
 function report(batch,pair){
  const sum=f=>batch.reduce((a,r)=>a+f(r),0)
  const counts={}
  for(const key of Object.keys(batch[0].counts[pair]))counts[key]=sum(r=>r.counts[pair][key])
  const diff=r=>(r.counts[pair].flipped-r.hits[0])*100/256
  const mean=sum(diff)/batch.length
  const half=1.96*Math.sqrt(sum(r=>(diff(r)-mean)**2)/(batch.length*(batch.length-1)))
  return {...counts,base:sum(r=>r.hits[0]),change:sum(r=>r.hits[1]),latest:sum(r=>r.hits[2]),mean,half}
 }
 function csv(F,replay){
  const out=['world,future,magnitude,tests,direction_hits,change_hits,latest_hits,train_visits,train_older_opposite,test_visits,test_older_opposite,test_bet_opposite,hits_on_visits,flipped_total_hits']
  for(const start of ids)for(let m=0;m<3;m++)for(const r of measure(F,replay,start,m))
   r.counts.forEach((c,i)=>out.push([r.id,F.worlds[m],[9,3][i],256,...r.hits,c.train,c.pastOpp,c.visits,c.testOpp,c.guessedOpp,c.wins,c.flipped].join(',')))
  return out.join('\n')+'\n'
 }
 return {ids,twins,measure,report,csv}
})()
if(typeof module!=='undefined'){
 module.exports=Nine
 if(require.main===module){
  const fs=require('node:fs'),path=require('node:path')
  const local=path.join(__dirname,'replay.js')
  const code=fs.readFileSync(fs.existsSync(local)?local:path.join(__dirname,'../../tomorrow/replay.js'),'utf8')
  const replay=require('node:vm').runInNewContext(code+'\nreplayWorld',{Math,Uint32Array,Uint8Array})
  process.stdout.write(Nine.csv(require('./fork.js'),replay))
 }
}
