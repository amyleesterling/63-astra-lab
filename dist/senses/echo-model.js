(function(root,factory){
  const model=factory()
  if(typeof module==='object'&&module.exports)module.exports=model
  else root.echoModel=model
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const SPEED=343
  const trials=[
    {distance:.17,label:'near',source:'Kick & Simmons 1984'},
    {distance:.40,label:'near-middle',source:'Simmons et al. 1992'},
    {distance:.55,label:'middle',source:'Bates et al. 2010'},
    {distance:.80,label:'far-middle',source:'Simmons et al. 1992'},
    {distance:1.10,label:'far',source:'Kick & Simmons 1984'}
  ]
  const delay=distance=>2*distance/SPEED*1000
  const distance=milliseconds=>milliseconds*SPEED/2000
  const error=(guess,actual)=>Math.abs(guess-actual)
  const verdict=e=>e<=.12?'bullseye':e<=.4?'close':'keep listening'
  function trip(meters,f){
    const fraction=Math.max(0,Math.min(1,f)),back=fraction>=.5
    return {back,ms:delay(meters)*fraction,position:meters*(back?2-2*fraction:2*fraction)}
  }
  return {trip,SPEED,trials,delay,distance,error,verdict}
})
