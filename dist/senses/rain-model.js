'use strict'
const Rain=(()=>{
  const web=typeof module==='object'?require('./web-model.js'):WebLab
  const profile=sector=>web.trial(web.order.indexOf(sector)).amplitudes
  const rounds=[[5,1,34],[1,3,29],[7,0,22]]
  function pair(big,small,size){
    // Relative scores only. Round each contribution before mixing so every
    // visible subtraction is exact, even at the weakest sensor.
    const heavy=profile(big).map(x=>Math.round(100*x))
    const light=profile(small).map(x=>Math.round(size*x))
    const both=heavy.map((x,i)=>x+light[i])
    const residual=both.map((x,i)=>x-heavy[i])
    const order=both.map((_,i)=>i).sort((a,b)=>both[b]-both[a])
    return {big,small,heavy,both,residual,runner:order[1]}
  }
  function game(rotation=0,mirror=1){
    return rounds.map(([a,b,size])=>pair((8+rotation+mirror*a)%8,(8+rotation+mirror*b)%8,size))
  }
  function act(stage,trial,answer){
    if(stage==='big'&&answer===trial.big)return 'subtract'
    if(stage==='subtract'&&answer==='remove')return 'small'
    if(stage==='small'&&answer===trial.small)return 'found'
    return stage
  }
  return {game,act}
})()
if(typeof module==='object')module.exports=Rain
