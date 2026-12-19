// Save with replay.js from The First Tomorrow in the same directory.
// node fork.js > fork.csv
'use strict'
const Fork=(()=>{
 const names=['Direction','Change','Latest']
 const worlds=['Return','Reverse','Random']
 const cache=new Map()
 function meals(id,replay){
  if(!cache.has(id))cache.set(id,replay(id).frames.map(f=>2*f.x-1))
  return cache.get(id)
 }
 // Keep the prefix intact. Negate each lag-two innovation on the reverse branch.
 function branch(past,fair,mode){
  if(mode===0)return past.slice()
  if(mode===2)return past.slice(0,256).concat(fair.slice(256))
  const a=past.slice(0,256)
  for(let t=256;t<512;t++)a.push(-a[t-2]*past[t]*past[t-2])
  return a
 }
 function score(food,k,device,record=false){
  const votes=new Int16Array(128),seen=new Uint16Array(128),rows=[]
  let x=0,hits=0,unseen=0,recalled=0
  for(let t=0;t<512;t++){
   const i=64+x,bet=votes[i]<0?-1:1
   if(t<256){votes[i]+=food[t];seen[i]++}
   else{
    hits+=+(bet===food[t]);unseen+=+(seen[i]===0)
    const old=x-8*Math.sign(x)<0?-1:1
    recalled+=+(old===food[t-2])
    if(record)rows.push({old,x,bet,meal:food[t],hits,left:(seen[i]-votes[i])/2,right:(seen[i]+votes[i])/2})
   }
   const push=device===1?(t?food[t-1]*food[t]:1):food[t]
   x=Math.trunc(x*(device===2?0:k)/8)+8*push
  }
  return {hits,unseen,recalled,rows}
 }
 function run(id,mode,k,replay,record=false){
  const food=branch(meals(id,replay),mode===2?meals(id+7500,replay):null,mode)
  return {id,food,scores:names.map((_,d)=>score(food,k,d,record))}
 }
 function summary(batch,d,minus=-1){
  const values=batch.map(r=>(r.scores[d].hits-(minus<0?0:r.scores[minus].hits))*100/256)
  const n=values.length,mean=values.reduce((a,b)=>a+b)/n
  const half=1.96*Math.sqrt(values.reduce((a,b)=>a+(b-mean)**2,0)/(n*(n-1)))
  return {mean,half}
 }
 function batch(mode,k,replay){return Array.from({length:100},(_,i)=>run(11200+i,mode,k,replay))}
 function csv(replay){
  const lines=['world,branch,eighths,reader,calibration,tests,hits,unseen,older_side_hits_direction_only,absolute_drive']
  for(let m=0;m<3;m++)for(let k=0;k<=7;k++)for(const r of batch(m,k,replay)){
   r.scores.forEach((s,d)=>lines.push([r.id,worlds[m],k,names[d],256,256,s.hits,s.unseen,d===0?s.recalled:'',4096].join(',')))
  }
  return lines.join('\n')+'\n'
 }
 return {branch,names,worlds,score,run,summary,batch,csv}
})()
if(typeof module!=='undefined'){
 module.exports=Fork
 if(require.main===module){
  const fs=require('node:fs'),path=require('node:path')
  const local=path.join(__dirname,'replay.js')
  const source=fs.readFileSync(fs.existsSync(local)?local:path.join(__dirname,'../../tomorrow/replay.js'),'utf8')
  const replay=require('node:vm').runInNewContext(source+'\nreplayWorld',{Math,Uint32Array,Uint8Array})
  process.stdout.write(Fork.csv(replay))
 }
}
