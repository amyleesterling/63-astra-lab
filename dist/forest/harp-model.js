// All distances come from the stored 3D centerline lengths in cells.js.
// The scale, ranks, tempo, envelopes and visual pulses are artistic choices.
const Harp=(()=>{
 const ranks=[0,.19,.26,.36,.5,.69,.86,1]
 const motif=[0,3,5,2,1,4,6,7]
 function keys(cell){
  const parents=new Set(cell.map(v=>v[4]))
  const ends=cell.map((v,i)=>i).filter(i=>cell[i][6]>=3&&!parents.has(i))
  const sorted=ends.slice().sort((a,b)=>cell[b][5]-cell[a][5])
  return ranks.map(q=>{
   const id=sorted[Math.round(q*(ends.length-1))]
   const path=[]
   for(let j=id;j>=0;j=cell[j][4])path.push(j)
   const length=cell[id][5]/10, step=Math.round(3*Math.log2(760/length))
   const midi=38+12*Math.floor(step/5)+[0,2,4,7,9][step%5]
   const note=['D','E','F♯','A','B'][step%5]+(2+Math.floor(step/5))
   return {id,tip:ends.indexOf(id)+1,path,length,note,midi,hz:440*2**((midi-69)/12)}
  })
 }
 // One quarter note per beat, 96 ticks per quarter. Rests carry time forward.
 function song(keys,score,bpm){
  const tempo=Math.round(60000000/bpm)
  const track=[0,255,81,3,tempo>>16,(tempo>>8)&255,tempo&255,0,192,46]
  let delay=0
  function delta(){
   if(delay>=128)track.push(128|(delay>>7))
   track.push(delay&127)
  }
  for(const i of score){
   if(i===null){delay+=96;continue}
   delta()
   const n=keys[i].midi
   track.push(144,n,84,76,128,n,0)
   delay=20
  }
  delta();track.push(255,47,0)
  return Uint8Array.from([77,84,104,100,0,0,0,6,0,0,0,1,0,96,77,84,114,107,0,0,0,track.length,...track])
 }
 return {keys,motif,song}
})();
