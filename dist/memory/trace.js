'use strict';
(function(){
  const $=id=>document.getElementById(id),canvas=$('traceCanvas'),ctx=canvas.getContext('2d');
  let shuffled=false,decay=.78,current;
  const percent=x=>(100*x).toFixed(1)+'%';
  function draw(){
    const box=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(320,box.width),h=Math.max(260,box.height);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const rows=current.rows.filter(x=>x.t>=TraceBridge.TRAIN_START),left=44,right=w-15,top=20,bottom=h-35;
    const x=t=>left+(t-TraceBridge.TRAIN_START)/(TraceBridge.N-TraceBridge.TRAIN_START-1)*(right-left);
    const max=Math.max(...rows.flatMap(r=>[Math.abs(r.signed),Math.abs(r.symmetric)]),1),mid=(top+bottom)/2,amp=(bottom-top)*.39/max;
    ctx.font='13px Body, sans-serif';ctx.fillStyle='#b9cee7';ctx.textAlign='right';ctx.fillText('R',left-12,top+7);ctx.fillText('L',left-12,bottom);
    ctx.strokeStyle='#9ecfff30';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,mid);ctx.lineTo(right,mid);ctx.stroke();
    const testX=x(TraceBridge.TEST_START);ctx.fillStyle='#89edff0c';ctx.fillRect(testX,top,right-testX,bottom-top);
    ctx.strokeStyle='#9fefff66';ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(testX,top);ctx.lineTo(testX,bottom);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#b9cee7';ctx.textAlign='left';ctx.fillText('held-out future',testX+7,top+14);
    function line(key,color){ctx.strokeStyle=color;ctx.lineWidth=2.4;ctx.beginPath();rows.forEach((r,i)=>{const xx=x(r.t),yy=mid-r[key]*amp;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)});ctx.stroke()}
    line('symmetric','#d0a5ff');line('signed','#89efff');
    ctx.fillStyle='#ffe4a0';for(const r of rows){if(r.t<TraceBridge.TEST_START||r.t%3)continue;ctx.fillRect(x(r.t)-1,mid-r.input*(bottom-top)*.47,2,2)}
    ctx.fillStyle='#b9cee7';ctx.textAlign='center';ctx.fillText('time →',w/2,h-7);
  }
  function update(){
    current=TraceBridge.trial({shuffle:shuffled,decay});
    $('signedScore').textContent=percent(current.scores.signed);
    $('symmetricScore').textContent=percent(current.scores.symmetric);
    $('writeBudget').textContent=current.budget.signedWrite.toFixed(3);
    $('decayValue').textContent=decay.toFixed(2);
    $('structured').setAttribute('aria-pressed',String(!shuffled));$('shuffled').setAttribute('aria-pressed',String(shuffled));
    const delta=current.scores.signed-current.scores.symmetric;
    $('traceVerdict').textContent=shuffled?
      'The same pulses, scrambled: the signed trace falls to '+percent(current.scores.signed)+'. Temporal order was carrying the advantage.':
      'On 128 unseen pulses, the signed trace leads the reversal-invariant control by '+(100*delta).toFixed(1)+' percentage points.';
    const mode=shuffled?'shuffled order':'structured order';
    canvas.setAttribute('aria-label','Trace comparison in '+mode+'. Signed trace scores '+percent(current.scores.signed)+' and symmetric control scores '+percent(current.scores.symmetric)+' on 128 held-out pulses.');
    draw();
  }
  $('structured').onclick=()=>{shuffled=false;update()};$('shuffled').onclick=()=>{shuffled=true;update()};
  $('decay').oninput=e=>{decay=+e.target.value;update()};
  $('traceCsv').onclick=()=>{
    const head='time,input,signed_trace,symmetric_control,signed_guess,symmetric_guess,phase';
    const body=current.rows.map(r=>[r.t,r.input,r.signed,r.symmetric,r.signedGuess,r.symmetricGuess,r.t<TraceBridge.TEST_START?'training':'held_out'].join(','));
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[head,...body].join('\r\n')],{type:'text/csv'}));a.download='Lumi-trace-bridge.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  };
  new ResizeObserver(draw).observe(canvas);update();
})();
