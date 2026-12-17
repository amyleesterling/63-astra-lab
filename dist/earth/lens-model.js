'use strict'
// Distances in drop radii. Trace a camera ray backward, toward the garden.
// b is its signed offset. Snell's law at each surface gives the two turns.
const DewLens=(()=>{
 function ray(b,d,n=4/3){
  const i=Math.asin(b),r=Math.asin(b/n),turn=2*(i-r)
  if(Math.abs(turn)>=Math.PI/2)return null
  const x=Math.sin(2*r-i),z=Math.cos(2*r-i)
  return {b,near:-Math.cos(i),x,z,source:x-(d-z)*Math.tan(turn)}
 }
 // Find the ray from a given point on the flower that reaches the camera.
 function locate(offset,d){
  let a=-.99,b=.99
  for(let k=0;k<32;k++){
   const t=(a+b)/2
   if(ray(t,d).source>offset)a=t
   else b=t
  }
  return ray((a+b)/2,d)
 }
 // Each pixel in the disk samples the same painted plane as the direct view.
 function map(size,texture,span,d){
  const index=new Int32Array(size*size).fill(-1)
  for(let i=0;i<index.length;i++){
   const u=(2*(i%size)+1-size)/size,v=(2*Math.floor(i/size)+1-size)/size
   const b=Math.hypot(u,v)
   if(b>=1)continue
   const q=ray(b,d)
   if(!q)continue
   const scale=b?q.source/b/span:0
   const x=Math.floor(texture*(.5+u*scale)),y=Math.floor(texture*(.5+v*scale))
   if(x>=0&&x<texture&&y>=0&&y<texture)index[i]=y*texture+x
  }
  return index
 }
 return {ray,locate,map}
})()
if(typeof module!=='undefined')module.exports=DewLens
