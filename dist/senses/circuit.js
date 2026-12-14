// A schematic radial section through the mammalian retina. Distances, branch
// patterns, time and particle counts are illustrative. Depth is into the slice.
(() => {
  const PI = Math.PI, tau = PI*2, sin = Math.sin, cos = Math.cos;
  const colors = {
    rod:'#87e5fa', cone:'#80c3ff', horizontal:'#fa9bac', glia:'#7fe4af',
    bipolar:'#72d7ff', aii:'#c8abff', plus:'#56e1df', minus:'#fb99c8',
    on:'#78f1e1', off:'#ff9ec7'
  };
  const gold = '#ffda86';
  const shapes = [];
  let seed = 7281, cell;
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296);
  const jitter = n => n * (rand()*2-1);
  const blob = (at,rx,ry=rx,soma=false) => shapes.push({cell,at,rx,ry,soma});
  const line = (width,...path) => shapes.push({cell,width,path});
  // Each branch forks into finer processes within its own lamina.
  function spray(base, reach, depth, branches, thickness, swell, bias=0) {
    const [x,y,z] = base;
    for(let i=0;i<branches;i++){
      const a = (i+rand()*.68)*tau/branches, u = cos(a)*reach, v = sin(a)*depth;
      const b = [x+.43*u+jitter(3), y+jitter(4)+bias*.55, z+.41*v];
      line(thickness,base,[x+.19*u,y+jitter(3)+bias*.29,z+.17*v],b);
      for(const sign of [-1,1]){
        const q = [.7+jitter(.12),.92+jitter(.15)];
        const end = [x+u*q[1]+sign*v*.23, y+bias+jitter(6), z+v*q[1]-sign*u*.2];
        const mid = [x+u*q[0]+sign*v*.09,y+jitter(4)+bias*.83,z+v*q[0]];
        line(thickness*.58,b,mid,end);
        if(swell) blob(end,swell*(.55+.5*rand()),swell*.78);
        else line(.84,mid,[mid[0]+u*.13+jitter(6),mid[1]+jitter(4),mid[2]+jitter(12)]);
      }
    }
  }
  // In the outer plexiform layer, cone pedicles are broader than rod spherules.
  cell='rod';
  const rodTip=[-20,102,0], rodDend=[-20,111,0];
  line(9,[-20,17,0],[-20,54,0]);
  for(let i=0;i<17;i++) blob([-20,17+i*1.95,0],6,1.55);
  blob([-20,60,0],7.1,10);
  line(3.8,[-20,63,0],[-23,81,2],rodTip);
  blob([-22,79,1],8.1,10.4,true);
  blob(rodTip,7.3,5.2);
  cell='cone';
  for(const x of [-97,97]){
    line(7,[x,31,-6],[x,76,-6]);
    for(let j=0;j<13;j++) blob([x,29+j*1.8,-6],3+j*.45,1.9);
    blob([x,60,-6],10,15);
    line(5,[x,70,-6],[x,99,-6]);
    blob([x,79,-6],10,11,true);
    line(8,[x-10,102,-6],[x,95,-6],[x+10,102,-6]);
    blob([x,101,-6],15,5);
  }
  cell='horizontal';
  line(4,[-73,130,4],[-80,117,1],[-95,110,-5]);
  line(3,[-73,130,4],[-40,119,-10],[32,126,-16],[80,116,-6],[97,109,-6]);
  for(const x of [-97,97]) spray([x,112,-6],18,15,6,2.2,1.4,-2);
  line(1.35,[-73,130,4],[-48,128,9],[-35,113,4],[-25,108,3]);
  spray([-29,111,3],13,12,4,1.65,1.2,-1);
  blob([-73,130,4],12,8,true);
  // The rod bipolar axon descends to the deepest part of the inner plexiform layer.
  cell='bipolar';
  const rb=[-29,169,5], rbEnd=[-27,315,0], ribbon=[-8,313,1];
  line(4.5,rb,[-22,141,4],[-22,118,2],rodDend);
  spray([-22,121,1],24,23,6,2,1.6,-9);
  line(3.4,rb,[-32,199,5],[-26,235,-5],[-31,278,-8],rbEnd);
  spray(rbEnd,24,20,5,3.8,4.7,-3);
  line(4,rbEnd,[-18,315,3],ribbon);
  blob(ribbon,5.4,4);
  blob(rb,10.5,14,true);
  // AII arboreal dendrites in the ON sublamina and swollen lobules in the OFF sublamina.
  const aii=[17,206,3], axis=[12,239,3], tree=[14,299,3];
  const receive=[-8,305,1], gap=[56,295,0], gly=[-57,241,7];
  cell='aii';
  line(6.5,aii,[10,220,4],axis,[18,264,4],tree);
  for(let j=0;j<7;j++){
    const dx=(j%2?1:-1)*(28+rand()*29), z=jitter(24);
    const limb=[12+dx,234+jitter(10),z];
    line(3.3,[12,233+jitter(6),3],[12+dx*.6,227+jitter(10),z*.66],limb);
    blob(limb,5.2,4);
    const bud=[limb[0]+jitter(11),limb[1]+9,limb[2]+jitter(7)];
    line(2.5,limb,bud);
    blob(bud,4,4.5);
  }
  line(3.2,axis,[-26,222,8],[-41,237,6],gly);
  blob(gly,5,4);
  spray(tree,49,33,9,3,1.9,-6);
  line(3.5,tree,[31,291,3],gap);
  line(3.8,tree,receive);
  blob(aii,10.5,12.6,true);
  const onEnd=[92,292,-6],offEnd=[-91,239,-6], offTarget=[-65,241,7];
  for (const sign of [-1,1]){
    const on=sign>0, x=sign*97, start=[x,174,-8], end=on?onEnd:offEnd;
    cell=on?'plus':'minus';
    line(3.2,[x,111,-5],[x+sign*10,133,-16],start,[x-sign*7,204,-6],end);
    spray([x,118,-3],17,22,6,2,1.35,-7);
    spray(end,32,26,7,3,3);
    blob(start,9,12,true);
    line(3.1,end,[x*.78,end[1]-3,0],on?gap:offTarget);
    blob(on?gap:offTarget,3);
    blob([x,end[1]+5,5],4.1,3);
  }
  const somaY=352, axons={};
  for(const sign of [-1,1]){
    const on=sign>0, x=sign*97, y=on?306:253, center=[x,somaY,7];
    cell=on?'on':'off';
    line(5,center,[x+sign*8,333,15],[x-3*sign,y+14,8],[x,y,5]);
    spray([x,y,5],63,46,10,2.8,0,1);
    line(2.1,[x,y,5],[x,y-3,5]);
    blob(center,15.3,16,true);
    axons[cell]=[center,[x+sign*2,376,9],[x+sign*17,383,9],[x+sign*83,383,4]];
    line(3.5,...axons[cell]);
  }
  // A radial glial cell with lateral processes and an endfoot at the vitreous surface.
  cell='glia';
  const g=[48,162,15];
  line(8,[45,64,19],[40,102,19],g,[42,201,21],[53,264,16],[43,341,21],[47,387,20]);
  for (const y of [72,108,130,225,252,293,319,374])
    spray([y===252?51:44,y,19],y===374?26:33,20,5,2.9,1.6,y===374?10:0);
  line(3.3,[41,110,19],[23,96,18],[-8,110,4]);
  line(4,[46,297,19],[56,284,12],[84,303,11]);
  blob(g,10,14,true);
  blob([47,388,19],22,5.8);

  // label = [left side, relative height, attachment, text]
  const views = {
    bipolar: ['bipolar', ['rod','aii'], [
      [true,.14,rodTip,'Rod terminal'],[false,.4,rb,'Rod bipolar'],[true,.82,ribbon,'Glutamate']]],
    aii: ['aii', ['bipolar','plus','minus'], [
      [true,.25,rb,'Rod bipolar'],[false,.46,aii,'AII amacrine'],[true,.86,receive,'ON arbor']]],
    horizontal: ['horizontal', ['rod','cone'], [
      [true,.13,[-97,50,-6],'Cone'],[false,.23,rodTip,'Rod terminal'],[true,.59,[-73,130,4],'Horizontal cell']]],
    cone: ['cone', ['rod','plus','minus'], [
      [false,.14,[-20,38,0],'Rod'],[true,.28,[-97,63,-6],'Cone'],[false,.65,[97,174,-8],'ON bipolar'],[true,.82,[-97,174,-8],'OFF bipolar']]],
    glia: ['glia', ['horizontal','aii','rod','bipolar'], [
      [false,.19,g,'Müller glia'],[true,.35,[-8,110,4],'Uptake'],[true,.88,[47,388,19],'Endfoot']]]
  };
  function settings(key,bright) {
    const gtype=bright?'on':'off', btype=bright?'plus':'minus', name=bright?'ON':'OFF';
    if(key==='split') return [btype,['aii',bright?'minus':'plus',gtype],[
      [false,.2,aii,'AII amacrine'],[true,.45,gly,'Glycine'],[false,.81,gap,'Gap junction']]];
    if(key==='ganglion') return [gtype,[btype,'aii',bright?'off':'on'],[
      [!bright,.18,bright?onEnd:offEnd,name+' bipolar'],[bright,.6,axons[gtype][0],name+' ganglion'],[bright,.9,axons[gtype][1],'Axon']]];
    return views[key]||views.bipolar;
  }
  window.drawCircuit = function(ctx,w,h,key,brighter,phase,yaw,step) {
    const relay=['rod','bipolar','aii','plus','on'];
    const [chosen,lit,labels]=key==='relay'?[relay[step],relay,[
       [true,.09,[-20,40,0],'Rod'],[true,.355,rb,'Rod bipolar'],[false,.32,aii,'AII'],
       [false,.12,[97,174,-8],'ON bipolar'],[true,.89,axons.on[0],'ON ganglion']
    ]]:settings(key,brighter);
    const top=key==='cone'||key==='horizontal',bottom=key==='ganglion'||key==='split';
    const middle=key==='aii', zoom=top?247:bottom?269:middle?322:428;
    const s=Math.min(h/zoom,w/(key==="relay"?386:top?275:bottom?321:297));
    const center=top?119:bottom?278:middle?230:201;
    const c=cos(yaw), t=sin(yaw);
    function point([x,y,z]){
      const depth=z*c-x*t, perspective=1150/(1150-depth);
      return [w/2+s*(x*c+z*t)*perspective, h/2+s*((y-center)*perspective+depth*.105), depth];
    }
    const C=ctx;
    C.save();
    C.beginPath(); C.rect(0,0,w,h); C.clip();
    C.lineCap='round'; C.lineJoin='round';
    function path(pts,width,color,alpha){
      C.globalAlpha=alpha; C.strokeStyle=color; C.lineWidth=width;
      C.beginPath(); C.moveTo(pts[0][0],pts[0][1]);
      for(let i=1;i<pts.length;i++) C.lineTo(pts[i][0],pts[i][1]);
      C.stroke();
    }
    function disk(x,y,r,color,alpha,ry=r){
      C.globalAlpha=alpha; C.fillStyle=color;
      C.beginPath(); C.ellipse(x,y,r,ry,0,0,tau); C.fill();
    }
    function shine(x,y,r,color,a){
      const halo=C.createRadialGradient(x,y,0,x,y,r);
      halo.addColorStop(0,color); halo.addColorStop(1,color+'00');
      disk(x,y,r,halo,a);
    }
    // These horizontal planes show where synapses gather.
    for(const [y,col] of [[110,'#77cfff'],[241,'#ed82b6'],[299,'#58e0e1']]){
      const [a,b]=[point([-200,y,0]),point([200,y,0])];
      const aura=C.createLinearGradient(0,a[1]-26*s,0,a[1]+26*s);
      aura.addColorStop(0,col+'00'); aura.addColorStop(.5,col+'1f'); aura.addColorStop(1,col+'00');
      path([a,b],50*s,aura,.69);
      path([a,b],1,col,.145);
    }
    const wave=(u,offset=0)=>.5-.5*cos(tau*(u-offset));
    const focus=shapes.filter(v=>v.cell===chosen && v.soma);
    for (const item of focus){
      const [x,y]=point(item.at);
      shine(x,y,62*s,gold,.15+.045*wave(phase));
    }
    const ordered=[];
    for (const e of shapes){
      if(e.cell==='glia'&&key!=='glia')continue;
      const level=e.cell===chosen?2:lit.includes(e.cell)?1:0;
      const pts=e.path?e.path.map(point):[point(e.at)];
      if(pts.every(p=>p[1]<-20*s)||pts.every(p=>p[1]>h+20*s))continue;
      const depth=pts[0][2];
      ordered.push({e,level,pts,depth,order:level*300+depth+(e.at?1:0)});
    }
    ordered.sort((a,b)=>a.order-b.order);
    for(const {e,level,pts,depth} of ordered) {
      const col=level===2?gold:colors[e.cell], [x,y]=pts[0];
      const alpha=Math.min(1,[.17,.67,.98][level]*(1+depth*.0028));
      if(e.path){
        const wd=e.width*s;
        if(level===2&&wd>1.5) path(pts,wd*2.7,col,.075);
        path(pts,wd+1,'#061022',.58*alpha);
        path(pts,wd,col,alpha);
        if(level&&wd>1.9){
          C.save(); C.translate(-wd*.19,0);
          path(pts,wd*.26,'#ffffff',alpha*.53);
          C.restore();
        }
      } else {
        const rx=e.rx*s,ry=e.ry*s;
        if((e.soma||rx>3)&&level){
          const paint=C.createRadialGradient(x-rx*.34,y-ry*.33,0,x,y,Math.max(rx,ry));
          paint.addColorStop(0,'#fffdec');paint.addColorStop(.34,col);
          paint.addColorStop(.85,col+'78');paint.addColorStop(1,col);
          disk(x,y,rx,'#061123',alpha,ry);
          disk(x,y,rx,paint,alpha,ry);
          if(e.soma){
            disk(x+.08*rx,y+.06*ry,rx*.53,'#101e40',.65*alpha,ry*.51);
            disk(x-.08*rx,y-.12*ry,rx*.23,col,.69*alpha,ry*.16);
            C.strokeStyle=col; C.lineWidth=s*.9; C.globalAlpha=alpha;
            C.beginPath();C.ellipse(x,y,rx,ry,0,0,tau);C.stroke();
          }
        } else disk(x,y,rx,col,alpha,ry);
      }
    }
    function spark(at,r,col='#fff8cc'){
      const [x,y]=point(at);
      shine(x,y,r*s*4,col,.6);
      disk(x,y,r*s,col,1);
      disk(x,y,r*s*.5,'#ffffff',1);
    }
    function blend(a,b,q){
      return a.map((v,i)=>v+(b[i]-v)*q);
    }
    // Local transients show changing voltage. Only the ganglion axon carries a spike train.
    function glow(at,offset,col){
      const [x,y]=point(at);
      const k=wave(phase,offset-.5)**5;
      shine(x,y,33*s,col,k*.55);
    }
    function release(a,b,many,color,span=10) {
      for(let i=0;i<(many?8:1);i++){
        const u=(phase*(many?3:1)+i*.618)%1;
        const p=blend(a,b,u);
        p[0]+=sin(i*3.8)*span*.46;
        p[2]+=cos(i*4.5)*span*.58;
        spark(p,1.6*sin(PI*u),color);
      }
    }
    if(key==='relay'){
      // A travelling highlight traces a change in activity, not the motion of a molecule.
      const tracks=[
        [[-20,17,0],[-20,54,0],[-20,63,0],[-23,81,2],rodTip],
        [rodDend,[-22,118,2],[-22,141,4],rb,[-32,199,5],[-26,235,-5],[-31,278,-8],rbEnd,[-18,315,3],ribbon],
        [receive,tree,[31,291,3],gap],
        [gap,[75.66,289,0],onEnd,[97,297,5]],
        [[97,303,5],[97,306,5],[94,320,8],[105,333,15],...axons.on]
      ]
      const pts=tracks[step],len=[0]
      for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(...pts[i].map((x,j)=>x-pts[i-1][j])))
      function along(u){
        const p=u*len.at(-1)
        let j=1
        while(j<len.length-1&&p>len[j])j++
        return blend(pts[j-1],pts[j],(p-len[j-1])/(len[j]-len[j-1]))
      }
      const u=Math.min(1,phase*1.14)
      path(pts.map(point),4*s,'#ffd872',.45)
      for(let i=14;i>0;i--)if(u>i*.016)spark(along(u-i*.016),4-i*.21,'#ffaf41')
      spark(along(u),6.4,'#ffdf76')
      if(step===0)release(rodTip,rodDend,phase<.29,'#91f9ff')
      if(step===1&&phase>.78)release(ribbon,receive,true,'#fffdc4')
      if(step===3&&phase>.78)release([97,297,5],[97,303,5],true,'#fffdc4')
    }
    if(key==='bipolar'){
      release([-20,106,0],[-20,115,0],!brighter,'#c5f8ff');
      if(brighter){glow(rodDend,.12,gold);glow(rb,.36,gold);glow(rbEnd,.62,gold);}
      release(ribbon,receive,brighter,'#fff7b7');
    }
    if(key==='aii'){
      release(ribbon,receive,brighter,'#d4faff');
      if(brighter){glow(receive,.17,gold);glow(tree,.38,gold);glow(axis,.57,gold);glow(aii,.76,gold);}
    }
    if(key==='split'){
      release(gly,offTarget,brighter,'#ffbee1',2);
      const [x,y]=point(gap);
      C.lineWidth=Math.max(1,s*1.2);C.strokeStyle='#94ffff';C.globalAlpha=.78;
      C.beginPath();C.arc(x,y,6*s,0,tau);C.stroke();
      if(brighter){glow(tree,.15,'#d6beff');glow(gap,.42,'#94ffff');glow(onEnd,.66,gold);}
      else {glow(offTarget,.3,gold);glow(offEnd,.57,gold);}
    }
    if(key==='split'||key==='ganglion'){
      const x=brighter?97:-97, y=brighter?292:239;
      release([x,y+7,5],[x,y+12,5],true,'#fffbca');
    }
    if(key==='ganglion'){
      const axon=axons[chosen];
      glow(axon[0],.28,gold);
      for(let i=0;i<3;i++){
        const u=(phase*2+i*.17)%1;
        const j=u<.26?0:u<.42?1:2;
        spark(blend(axon[j],axon[j+1],(u-[0,.26,.42][j])/[.26,.16,.58][j]),2.55);
      }
    }
    if(key==='horizontal'){
      for(const x of [-97,97])glow([x,110,-6],.2,'#c9edff');
      glow([-73,130,4],.51,gold);
    }
    if(key==='glia'){
      release([-20,107,0],[-8,110,4],!brighter,'#cafff2',3);
      release([98,300,5],[84,303,11],brighter,'#cafff2',3);
    }
    // Labels stay in screen space as their leaders follow the rotating section.
    const size=Math.max(13,Math.min(16,w*.039));
    C.font='600 '+size+'px Body, sans-serif';C.textBaseline='middle';
    for(const [left,fraction,at,label] of labels){
      const [x,y]=point(at), ty=h*fraction;
      const tx=left?10:w-10, len=C.measureText(label).width;
      const end=tx+(left?1:-1)*len, by=ty+size*.76;
      const dir=Math.atan2(by-y,end-x);
      const a=[x+cos(dir)*s*5,y+sin(dir)*s*5];
      path([a,[end,by],[tx,by]],1,'#c5dff8',.58);
      disk(...a,1.9,'#ddf7ff',1);
      C.globalAlpha=1; C.textAlign=left?'left':'right';
      C.lineWidth=4; C.strokeStyle='#061326';
      C.strokeText(label,tx,ty);
      C.fillStyle='#f0f8ff';C.fillText(label,tx,ty);
    }
    C.restore();
  };
})();
