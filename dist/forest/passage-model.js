// Signed distance along the tracing in tenths of a micrometre.
// Negative on the way in, positive on the way out.
function passageTree(cell){
 const children=cell.map(()=>[])
 cell.forEach((v,i)=>{if(i)children[v[4]].push(i)})
 const farthest=ids=>ids.reduce((a,b)=>cell[a][5]>=cell[b][5]?a:b)
 function longest(type){return farthest(cell.map((_,i)=>i).filter(i=>cell[i][6]===type))}
 function chain(i){
  const ids=[]
  while(i>=0){ids.push(i);i=cell[i][4]}
  return ids
 }
 const output=chain(longest(2)).reverse().slice(1)
 function route(tip){
  const input=chain(tip),ids=input.concat(output)
  const marks=ids.map(i=>cell[i][5]*(cell[i][6]===2?1:-1)||0)
  const forks=[]
  input.forEach((id,j)=>{
   if(id===0||children[id].length<2)return
   const other=children[id].filter(i=>i!==input[j-1])
   const ends=[]
   while(other.length){
    const i=other.pop()
    if(children[i].length)other.push(...children[i])
    else ends.push(i)
   }
   const alt=farthest(ends)
   forks.push({id,d:marks[j],alt,branch:chain(alt).slice(0,chain(alt).indexOf(id)+1)})
  })
  const start=marks[0],end=marks.at(-1)
  function at(d){
   d=Math.max(start,Math.min(end,d))
   let j=1
   while(j<ids.length-1&&marks[j]<d)j++
   const a=cell[ids[j-1]],b=cell[ids[j]],t=(d-marks[j-1])/(marks[j]-marks[j-1])
   return [0,1,2].map(k=>a[k]+(b[k]-a[k])*t)
  }
  return {tip,ids,marks,forks,start,end,at}
 }
 return {longest,route}
}
