'use strict'
// Integers throughout: positions in hundredths of µm, path lengths in tenths.
// Use (parent, child] so an exact fork gets just one mark.
function rulerTree(cell,type=0){
 const edges=[]
 let length=0,reach=0
 for(const b of cell){
  if((b[6]!==3&&b[6]!==4)||(type&&b[6]!==type))continue
  const a=cell[b[4]]
  edges.push({a,b})
  length+=b[5]-a[5]
  reach=Math.max(reach,b[5])
 }
 function marks(d){
  const dots=[]
  for(const {a,b} of edges){
   if(a[5]<d&&d<=b[5]){
    const t=(d-a[5])/(b[5]-a[5])
    dots.push([0,1,2].map(j=>a[j]+t*(b[j]-a[j])))
   }
  }
  return dots
 }
 return {length,reach,edges,marks}
}
