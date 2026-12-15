'use strict';
(function(){
  const $=id=>document.getElementById(id),stage=$('webStage'),canvas=$('web'),ctx=canvas.getContext('2d'),sectorBox=$('sectors'),sensorBox=$('sensors');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,buttons=[],bars=[];
  let round=0,trial=WebLab.trial(0),sent=false,revealed=false,matches=0,clock=0,replayAt=0,last=0,w=0,dpr=1;
  for(let i=0;i<WebLab.sectors;i++){
    const a=-Math.PI/2+i*Math.PI/4,x=50+43*Math.cos(a),y=50+43*Math.sin(a),b=document.createElement('button');
    b.textContent=i+1;b.setAttribute('aria-label','Sector '+(i+1));b.style.left=x+'%';b.style.top=y+'%';b.onclick=()=>guess(i);sectorBox.append(b);buttons.push(b);
    const s=document.createElement('span'),bar=document.createElement('i');s.append(bar,document.createTextNode(String(i+1)));sensorBox.append(s);bars.push(bar)
  }
  function resize(){const r=stage.getBoundingClientRect();w=r.width;dpr=Math.min(devicePixelRatio||1,2);canvas.width=canvas.height=Math.round(w*dpr);draw()}
  function spider(cx,cy,s){ctx.save();ctx.translate(cx,cy);ctx.strokeStyle='#ffe1a7';ctx.lineWidth=s*.045;ctx.lineCap='round';for(let i=0;i<4;i++)for(const side of [-1,1]){const y=(i-1.5)*s*.12;ctx.beginPath();ctx.moveTo(side*s*.08,y);ctx.quadraticCurveTo(side*s*(.25+i*.035),y-side*s*.08,side*s*(.42+i*.045),y+side*s*(i-1.5)*.14);ctx.stroke()}ctx.fillStyle='#0b1023';ctx.strokeStyle='#ffe1a7';ctx.lineWidth=s*.025;ctx.beginPath();ctx.ellipse(0,s*.08,s*.15,s*.21,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,-s*.13,s*.11,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#8cf6ff';for(const x of [-.035,.035]){ctx.beginPath();ctx.arc(x*s,-s*.15,s*.018,0,Math.PI*2);ctx.fill()}ctx.restore()}
  function draw(){if(!w)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,w);const c=w/2,R=w*.36;
    const bg=ctx.createRadialGradient(c,c,0,c,c,w*.7);bg.addColorStop(0,'#153868');bg.addColorStop(.54,'#07152e');bg.addColorStop(1,'#020612');ctx.fillStyle=bg;ctx.fillRect(0,0,w,w);
    ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for(let i=0;i<WebLab.sectors;i++){const a=-Math.PI/2+i*Math.PI/4;ctx.strokeStyle='#bdf8ff8b';ctx.lineWidth=Math.max(1,w*.002);ctx.beginPath();ctx.moveTo(c,c);ctx.lineTo(c+R*1.08*Math.cos(a),c+R*1.08*Math.sin(a));ctx.stroke()}
    for(let ring=1;ring<=9;ring++){ctx.strokeStyle=ring%2?'#8eeaff55':'#d7fbff6a';ctx.lineWidth=Math.max(.7,w*.0015);ctx.beginPath();for(let i=0;i<=WebLab.sectors;i++){const a=-Math.PI/2+i*Math.PI/4+.035*Math.sin(ring*2+i),r=R*(.12+ring*.098),x=c+r*Math.cos(a),y=c+r*Math.sin(a);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.stroke()}
    if(sent){for(let i=0;i<WebLab.sectors;i++){const a=-Math.PI/2+i*Math.PI/4,level=trial.amplitudes[i],r=w*(.055+.035*level);const x=c+w*.145*Math.cos(a),y=c+w*.145*Math.sin(a);ctx.fillStyle=i===trial.strongest?'#fff1a7':'#7eeeff';ctx.globalAlpha=.28+.72*level;ctx.beginPath();ctx.arc(x,y,r*(.28+.35*Math.sin(clock*3+i)**2),0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1}
    if(revealed){const a=-Math.PI/2+trial.source*Math.PI/4,x=c+R*.77*Math.cos(a),y=c+R*.77*Math.sin(a),u=reduced?.55:(clock-replayAt)*.65%1;ctx.strokeStyle='#ffe68e';ctx.lineWidth=w*.008;ctx.shadowColor='#ffe68e';ctx.shadowBlur=18;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(c,c);ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#fff7c2';ctx.beginPath();ctx.arc(x,y,w*.018,0,Math.PI*2);ctx.fill();const px=x+(c-x)*u,py=y+(c-y)*u;ctx.beginPath();ctx.arc(px,py,w*.025*(1-u*.4),0,Math.PI*2);ctx.fill()}
    spider(c,c,w*.19);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  }
  function levels(show){bars.forEach((b,i)=>b.style.setProperty('--level',(show?Math.round(8+88*trial.amplitudes[i]):4)+'%'))}
  function start(){sent=true;revealed=false;trial=WebLab.trial(round);buttons.forEach(b=>b.className='');levels(true);$('send').textContent='Send it again';$('replay').hidden=true;$('status').textContent='The eight legs received different strengths. Which numbered sector was tugged?';draw()}
  function guess(i){if(!sent){$('status').textContent='Send a hidden vibration first.';return}if(revealed)return;revealed=true;replayAt=clock;const correct=i===trial.source;if(correct)matches++;buttons[i].classList.add(correct?'correct':'wrong');buttons[trial.source].classList.add('correct');$('score').textContent=matches;$('replay').hidden=false;$('status').textContent=correct?'Yes. Sector '+(i+1)+' produced the strongest nearby pattern. The full route is now visible.':'The tug began in sector '+(trial.source+1)+'. Compare its bright route with the eight sensor bars.';$('send').textContent='Next hidden vibration';draw()}
  $('send').onclick=()=>{if(revealed){round=(round+1)%8;$('round').textContent=(round+1)+' of 8'}start()};$('replay').onclick=()=>{replayAt=clock;draw()};
  function animate(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;clock+=dt;if(!document.hidden&&!reduced)draw();requestAnimationFrame(animate)}
  new ResizeObserver(resize).observe(stage);levels(false);resize();requestAnimationFrame(animate)
})();
