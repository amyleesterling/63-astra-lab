'use strict'
// Child indices in the bundled Allen centerlines. Each pair crosses in XY.
const crossings=[[515,483],[618,601],[222,142]]
function depthCase(cell,pair){
 const xyz=p=>p.slice(0,3).map(a=>a/100)
 const sub=(a,b)=>a.map((v,i)=>v-b[i])
 const cross=(a,b)=>a[0]*b[1]-a[1]*b[0]
 const edges=pair.map(i=>{
  const child=cell[i],a=xyz(cell[child[4]])
  return {a,v:sub(xyz(child),a),parent:child[4]}
 })
 const [a,b]=edges,d=sub(b.a,a.a),den=cross(a.v,b.v)
 const fractions=[cross(d,b.v)/den,cross(d,a.v)/den]
 if(!fractions.every(t=>t>0&&t<1))throw Error('Expected an interior crossing')
 const marks=edges.map(({a,v},k)=>a.map((x,i)=>x+v[i]*fractions[k]))
 const chains=edges.map(({parent})=>{
  const ids=[]
  for(let i=parent;i>=0;i=cell[i][4])ids.push(i)
  return ids
 })
 const fork=chains[0].find(id=>chains[1].includes(id))
 const paths=chains.map((ids,i)=>{
  const points=[marks[i],...ids.slice(0,ids.indexOf(fork)+1).map(j=>xyz(cell[j]))]
  const lengths=[0]
  for(let j=1;j<points.length;j++)lengths.push(lengths[j-1]+Math.hypot(...sub(points[j],points[j-1])))
  function at(f){
   const length=lengths.at(-1)*Math.min(1,Math.max(0,f))
   let j=1
   while(j<points.length-1&&lengths[j]<length)j++
   const t=(length-lengths[j-1])/(lengths[j]-lengths[j-1])
   const point=points[j].map((x,k)=>points[j-1][k]*(1-t)+x*t)
   return {point,trail:points.slice(0,j).concat([point])}
  }
  return {points,length:lengths.at(-1),at}
 })
 return {marks,paths,fork,gap:Math.abs(marks[0][2]-marks[1][2]),fractions}
}
