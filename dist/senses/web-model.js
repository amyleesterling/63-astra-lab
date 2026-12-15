(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  else root.WebLab=model;
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const sectors=8,order=[5,1,7,3,0,6,2,4],coupling=[1,.94,1.05,.91,1.02,.97,1.04,.92];
  const distance=(a,b)=>Math.min((a-b+sectors)%sectors,(b-a+sectors)%sectors);
  function trial(round=0){
    const source=order[((round%order.length)+order.length)%order.length];
    const raw=Array.from({length:sectors},(_,i)=>Math.exp(-.72*distance(i,source)**2)*coupling[i]);
    const peak=Math.max(...raw),amplitudes=raw.map(x=>x/peak),strongest=raw.indexOf(peak);
    return {source,strongest,amplitudes,order:order.slice(),assumptions:{sectors,coupling:coupling.slice()}};
  }
  return {sectors,order,distance,trial};
});
