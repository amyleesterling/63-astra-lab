(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  else root.TraceBridge=model;
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const N=256,TRAIN_START=32,TEST_START=128,REPEAT=.82;
  function random(seed){return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
  function source(){
    const r=random(27),sequence=[];let side=r()<.5?-1:1;
    sequence.push(side);
    for(let i=1;i<N;i++){if(r()>=REPEAT)side=-side;sequence.push(side)}
    return sequence;
  }
  function shuffled(sequence){
    const r=random(3),copy=sequence.slice();
    for(let i=copy.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
    return copy;
  }
  function fit(samples){
    const values=[...new Set(samples.map(x=>x.state))].sort((a,b)=>a-b);
    const thresholds=[values[0]-1,...values.slice(0,-1).map((x,i)=>(x+values[i+1])/2),values.at(-1)+1];
    let best={hits:-1,threshold:0,polarity:1};
    for(const threshold of thresholds)for(const polarity of [-1,1]){
      const hits=samples.reduce((n,x)=>n+((x.state>=threshold?polarity:-polarity)===x.target),0);
      if(hits>best.hits)best={hits,threshold,polarity};
    }
    return best;
  }
  const predict=(state,readout)=>(state>=readout.threshold?readout.polarity:-readout.polarity);
  function trial({shuffle=false,decay=.78,flip=false}={}){
    let sequence=source();if(shuffle)sequence=shuffled(sequence);if(flip)sequence=sequence.map(x=>-x);
    let signed=0,envelope=0,last=sequence[0],signedWrite=0,envelopeWrite=0;
    const rows=[];
    for(let t=0;t<sequence.length;t++){
      const input=sequence[t];
      if(t)rows.push({t,input,signed,envelope});
      const nextSigned=decay*signed+(1-decay)*input;
      const changed=t?Math.abs(input-last)/2:0;
      const nextEnvelope=decay*envelope+(1-decay)*changed;
      signedWrite+=Math.abs(nextSigned-signed);envelopeWrite+=Math.abs(nextEnvelope-envelope);
      signed=nextSigned;envelope=nextEnvelope;last=input;
    }
    const writeBudget=32,signedScale=writeBudget/signedWrite,symmetricScale=writeBudget/envelopeWrite;
    for(const row of rows){row.signed*=signedScale;row.symmetric=row.envelope*symmetricScale}
    const train=rows.filter(x=>x.t>=TRAIN_START&&x.t<TEST_START);
    const test=rows.filter(x=>x.t>=TEST_START);
    const signedReadout=fit(train.map(x=>({state:x.signed,target:x.input})));
    const symmetricReadout=fit(train.map(x=>({state:x.symmetric,target:x.input})));
    for(const row of rows){
      row.signedGuess=predict(row.signed,signedReadout);
      row.symmetricGuess=predict(row.symmetric,symmetricReadout);
    }
    const score=key=>test.reduce((n,x)=>n+(x[key]===x.input),0)/test.length;
    return {
      assumptions:{repeat:REPEAT,decay,train:TEST_START-TRAIN_START,test:test.length},sequence,rows,
      scores:{signed:score('signedGuess'),symmetric:score('symmetricGuess')},
      budget:{states:1,signedWrite:writeBudget,symmetricWrite:writeBudget,signedScale,symmetricScale},
      readouts:{signed:signedReadout,symmetric:symmetricReadout}
    };
  }
  return {N,TRAIN_START,TEST_START,REPEAT,source,shuffled,trial};
});
