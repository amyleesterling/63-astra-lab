/* A dimensionless, dissipative choice among six routes. Pressure signs refer to direction only.
   Continuous dynamics dx/dt = |Q| - x. Semi-implicit scalar loss integration for browser stability. */
const FlowModel=(()=>{
 const N=6,b=1/36,dt=1/120
 const even=F=>Array(N).fill(F/N)
 function current(x,F,h=-1,feedback=true,sign=1){
   const w=x.map((v,i)=>(b+(feedback?v*v:0))*(h<0?1:i===h?1.85:.15))
   const sum=w.reduce((a,b)=>a+b,0)
   return w.map(v=>sign*F*v/sum)
 }
 function step(x,F,h,feedback,sign){
   const q=current(x,F,h,feedback,sign),a=1-Math.exp(-dt)
   for(let i=0;i<N;i++)x[i]+=a*(Math.abs(q[i])-x[i])
 }
 function trial({F=.90,feedback=true,sign=1,h=0}={}){
   const x=even(F), records=[]
   for(let t=0;t<=32*120;t++){
     if(t%12===0)records.push([t/120,...current(x,1,-1,feedback)])
     if(t<32*120)step(x,F,t<240?h:-1,feedback,sign)
   }
   return records
 }
 function predictions(F){
   const D=F*F-4*(N-1)*b
   return {threshold:2*Math.sqrt((N-1)*b),instability:N*Math.sqrt(b),share:D<0?null:(F+Math.sqrt(D))/(2*F)}
 }
 return{N,b,dt,even,current,step,trial,predictions}
})()
if(typeof module==='object')module.exports=FlowModel
