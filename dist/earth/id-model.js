'use strict';
(function(root){
 const cards=[{label:'A',mode:0,match:false},{label:'B',mode:2,match:false},{label:'C',mode:1,match:true}];
 function choose(index){
  const card=cards[index];
  if(!card)return {ok:false,message:'Choose one of the three catalog cards.'};
  if(card.match)return {ok:true,message:'Match! The ragged edge, pale patches and scars all line up. A real match can connect sightings years and oceans apart.'};
  return {ok:false,message:'A near miss. Compare the center notch, the pale patch on the left and the small round scars on the right.'}
 }
 const model={cards,choose};
 if(typeof module!=='undefined'&&module.exports)module.exports=model;
 root.WHALE_ID=model
})(typeof window==='undefined'?globalThis:window);
