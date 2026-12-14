(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  else root.CARBON_PATH=model;
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const steps=[
    {scene:'forge',label:'Star',detail:'Stars made carbon long before Earth existed.'},
    {scene:'rock',label:'Rock',detail:'Carbon can wait in rocks and sediments.'},
    {scene:'band',label:'Air',detail:'Carbon dioxide carries carbon through the air.'},
    {scene:'berry',label:'Berry',detail:'A plant can build carbon dioxide into sugar.'},
    {scene:'fly',label:'Feather',detail:'Food can become part of an animal’s body.'},
    {scene:'pen',label:'Ink',detail:'Carbon is part of many pigments and materials.'}
  ];
  function choose(progress,index){
    if(index!==progress)return {ok:false,progress,message:'Dot is looking for '+steps[progress].label.toLowerCase()+' next.'};
    const next=progress+1,complete=next===steps.length;
    return {ok:true,progress:next,complete,message:complete?'Passport complete! Dot changed companions, not identity.':steps[index].detail+' Now find '+steps[next].label.toLowerCase()+'.'};
  }
  return {steps,choose};
});
