// node energy.js > energy.csv   (keep fork.js and replay.js beside this file)
'use strict'
const Energy=(()=>{
 const F=typeof module==='undefined'?Fork:require('./fork.js')
 const readers=[...F.names,'Folded']
 function measure(food,k,d,log=false){
  const votes=new Int16Array(128),steps=[]
  let x=0,paid=0,brake=0,fade=0,hits=0
  for(let t=0;t<512;t++){
   const side=food[t],i=64+(d===3?Math.abs(x):x)
   const bet=votes[i]<0?-1:1
   if(t<256)votes[i]+=side
   else hits+=+(bet===side)
   const u=d===1?(t?food[t-1]*side:1):side
   const y=Math.trunc((d===2?0:k)*x/8),z=y+8*u
   const loss=x*x-y*y,work=z*z-y*y
   fade+=loss;paid+=Math.max(0,work);brake+=Math.max(0,-work)
   if(log)steps.push({x,y,z,side,bet,loss:loss/64,work:work/64,paid:paid/64,brake:brake/64,fade:fade/64,hits})
   x=z
  }
  return {hits,paid:paid/64,brake:brake/64,fade:fade/64,reset:x*x/64,steps}
 }
 const cache=new Map()
 function batch(m,k,b,replay){
  const key=[m,k,b].join('/')
  if(!cache.has(key))cache.set(key,Array.from({length:100},(_,n)=>{
   const id=11200+12500*b+n
   const food=F.branch(replayMeals(id,replay),m===2?replayMeals(id+7500,replay):null,m)
   return {id,food,s:readers.map((_,d)=>measure(food,k,d))}
  }))
  return cache.get(key)
 }
 const oceans=new Map()
 function replayMeals(id,replay){
  if(!oceans.has(id))oceans.set(id,replay(id).frames.map(f=>f.x*2-1))
  return oceans.get(id)
 }
 function stats(rows,get){
  const v=rows.map(get),n=v.length,mean=v.reduce((a,b)=>a+b,0)/n
  const half=1.96*Math.sqrt(v.reduce((sum,x)=>sum+(x-mean)**2,0)/(n*(n-1)))
  return {mean,lo:mean-half,hi:mean+half}
 }
 const net=(s,price)=>s.hits-price*s.paid
 function csv(replay){
  const out=['world,future,eighths,reader,hits,paid,fade,brake,reset']
  for(let b=0;b<2;b++)for(let m=0;m<3;m++)for(let k=0;k<=7;k++)
   for(const {id,s} of batch(m,k,b,replay))s.forEach((a,d)=>out.push([id,F.worlds[m],k,readers[d],a.hits,a.paid,a.fade,a.brake,a.reset].join(',')))
  return out.join('\n')+'\n'
 }
 return {measure,readers,batch,stats,net,csv}
})()
if(typeof module!=='undefined'){
 module.exports=Energy
 if(require.main===module){
  const fs=require('node:fs'),path=require('node:path')
  const local=path.join(__dirname,'replay.js')
  const src=fs.readFileSync(fs.existsSync(local)?local:path.join(__dirname,'../../tomorrow/replay.js'),'utf8')
  process.stdout.write(Energy.csv(require('node:vm').runInNewContext(src+'\nreplayWorld',{Math,Uint32Array,Uint8Array})))
 }
}
