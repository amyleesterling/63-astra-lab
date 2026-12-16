// Point numbers are indices in the local, simplified Allen reconstruction.
// Lengths use the stored cumulative 3D distances, not screen coordinates.
function tipRoute(n,a,b){
 const chain=i=>{
  const result=[]
  while(i>=0){result.push(i);i=n[i].parent}
  return result
 }
 const left=chain(a),right=chain(b)
 let fork
 while(left.length&&right.length&&left.at(-1)===right.at(-1)){
  fork=left.pop();right.pop()
 }
 const first=n[a].path-n[fork].path,second=n[b].path-n[fork].path
 const path=first+second,direct=Math.hypot(...['x','y','z'].map(k=>n[a][k]-n[b][k]))
 const ids=left.concat(fork,right.reverse())
 const distances=ids.map((j,k)=>k<=left.length?n[a].path-n[j].path:first+n[j].path-n[fork].path)
 return {a,b,fork,first,second,path,direct,ids,distances}
}
function tipAt(n,route,d,angle){
 const {ids,distances}=route
 let i=1
 while(i<ids.length-1&&distances[i]<d)i++
 const t=(d-distances[i-1])/(distances[i]-distances[i-1]||1)
 const [x,y,z]=['x','y','z'].map(k=>n[ids[i-1]][k]*(1-t)+n[ids[i]][k]*t)
 return {u:x*Math.cos(angle)-z*Math.sin(angle),x,y,z}
}
