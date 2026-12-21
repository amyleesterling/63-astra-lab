// node lantern.js > lantern.csv  (place replay.js beside this file or use the repo layout)
'use strict'
const Lantern=(()=>{
 const oceans=[{start:11200,p:.9,name:'Return'},{start:1200,p:.1,name:'Reverse'},{start:6200,p:.5,name:'Random'}]
 const bins=['−10, −9','−7, −6','+6, +7','+9, +10']
 const guess=(mask,i)=>(mask>>i&1)?1:-1
 const label=mask=>bins.map((_,i)=>guess(mask,i)>0?'R':'L').join('')
 const bin=x=>x<-8?0:x<0?1:x<8?2:3
 function run(id,replay,log=false){
  const food=replay(id).frames.map(f=>2*f.x-1)
  const counts=new Uint16Array(8),steps=[]
  let x=0,paid=0
  for(let t=0;t<512;t++){
   const side=food[t],i=bin(x)
   if(t>=256){
    counts[2*i+(side>0?1:0)]++
    if(log)steps.push({x,i,older:food[t-2],latest:food[t-1],side})
   }
   const y=Math.trunc(x/4)
   x=y+8*side
   paid+=Math.max(0,x*x-y*y)/64
  }
  const hits=Array.from({length:16},(_,mask)=>{
   let sum=0
   for(let i=0;i<4;i++)sum+=counts[i*2+(mask>>i&1)]
   return sum
  })
  return {id,paid,hits,steps}
 }
 // Two adjacent meals are independent fair sides in the ensemble.
 // A mask agreeing with the older meal in j bins scores (jp+(4-j)(1-p))/4.
 function expected(mask,p){
  let sum=0
  for(let i=0;i<4;i++)sum+=guess(mask,i)===guess(10,i)?p:1-p
  return sum*25
 }
 function stats(rows,mask,base){
  const v=rows.map(r=>100*(r.hits[mask]-(base===undefined?0:r.hits[base]))/256)
  const n=v.length,mean=v.reduce((a,b)=>a+b,0)/n
  const half=1.96*Math.sqrt(v.reduce((a,b)=>a+(b-mean)**2,0)/(n*(n-1)))
  return {mean,half}
 }
 function csv(rows){
  const lines=['world,copy_probability,signals_in_dial_order,warmup,bets,hits,expected_pct,absolute_drive,positive_work']
  for(const r of rows)r.hits.forEach((h,m)=>{
   const p=oceans.find(o=>o.start===r.id-r.id%100-12500*Math.floor(r.id/12500)).p
   lines.push([r.id,p,label(m),256,256,h,expected(m,p).toFixed(2),4096,r.paid].join(','))
  })
  return lines.join('\n')+'\n'
 }
 return {oceans,bins,guess,label,bin,run,expected,stats,csv}
})()
if(typeof module!=='undefined'){
 module.exports=Lantern
 if(require.main===module){
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
  const local=path.join(__dirname,'replay.js')
  const src=fs.readFileSync(fs.existsSync(local)?local:path.join(__dirname,'../../tomorrow/replay.js'),'utf8')
  const replay=vm.runInNewContext(src+'\nreplayWorld',{Math,Uint8Array,Uint32Array})
  const rows=[]
  for(const {start} of Lantern.oceans)for(const offset of [0,12500])
   for(let i=0;i<100;i++)rows.push(Lantern.run(start+offset+i,replay))
  process.stdout.write(Lantern.csv(rows))
 }
}
