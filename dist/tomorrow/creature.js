/* A living illustration for Lumi's Laboratory.
   The drifter's shell, canals and filaments are projected from a common
   pulsating surface. Its anatomy is fiction. Its decisions come from the caller. */
(function () {
  'use strict';
  const {cos,sin,pow,PI,abs,sqrt,min,max}=Math, tau=2*PI;
  const sky='#8deaff',blue='#1674ff',lilac='#c192ff',white='#eaffff',ice='#40dfff',gold='#ffbe65';
  const cache=new Map();
  function traits(seed){
    let s=(seed^0x2045b4fb)>>>0;
    const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
    const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
    const ribs=10+2*Math.floor(3*r());
    return {ribs,o:r()*tau,R:262+34*r(),H:251+41*r(),wave:1.15+.23*r(),
      lines:list(2*ribs,i=>({a:tau*(i+.31)/(2*ribs),len:259+183*r(),u:r(),p:r()*tau,v:r(),speed:1+.4*r()})),
      plankton:list(730,i=>[tau*r(),i%4===0?.97+.03*r():sqrt(r()),.3+1.5*pow(r(),3),r()]),
      inner:list(110,()=>[r()*tau,r()*tau,r()]),
      slope:r()*.17-.085, profiles:r(),
      spores:list(146,i=>[r()*tau,277+172*r(),r(),r()*tau]),
      streamers:list(2,i=>({angle:i*PI,side:i?-1:1,p:r()*tau})),
      tint:r()>.5?'#6294ff':'#4ac7fe'};
  }
  window.drawDrifter=function drawDrifter(c,w,h,t,seed,state={}){
    if(!(w>0&&h>0))return;
    seed>>>=0;
    if(!cache.has(seed)){if(cache.size>7)cache.clear();cache.set(seed,traits(seed))}
    const q=cache.get(seed),N=q.ribs;
    const success=min(1,max(0,state.glow||0)), phase=min(1,max(0,state.phase||0));
    const reach=sin(PI*phase),aim=(state.choice||0)*reach;
    const scale=min(w,h)/1000, stretch=max(1,min(1.39,w/h)), tick=t*q.wave+q.o;
    const beat=sin(tick), squeeze=(1+beat)/2,roll=.07*sin(.48*tick)+.126*aim+q.slope;
    const rimR=q.R*(1.013-.069*squeeze+.03*success),height=q.H*(1+.052*squeeze);
    const tilt=.28+.087*sin(.516*tick-.3), ct=cos(tilt),st=sin(tilt);
    const rotate=.17*sin(t*.31+q.o)+.063*t;
    const base=-93+14*sin(tick-.8);
    const array=(n,f)=>{const out=new Array(n+1);for(let j=0;j<=n;j++)out[j]=f(j/n,j);return out};
    const depth=a=>.5+.5*sin(a);
    c.save();
    c.translate(w*.5,h*.5);c.scale(scale,scale);
    c.translate(15*aim+5*sin(t*.45+q.o),base);c.rotate(roll);
    c.lineCap='round';c.lineJoin='round';
    const add=()=>c.globalCompositeOperation='lighter', normal=()=>{flush();c.globalCompositeOperation='source-over'};
    function grad(x,y,r,stops){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      for(let i=0;i<stops.length;i+=2)g.addColorStop(stops[i],stops[i+1]);
      return g;
    }
    function light(x,y,r,color,a=1){
      c.fillStyle=grad(x,y,r,[0,color,.115,color+'ae',.36,color+'49',.68,color+'10',1,color+'00']);
      c.globalAlpha=min(1,a);c.fillRect(x-r,y-r,2*r,2*r);
    }
    // Batch the smallest light sources by colour and intensity. Their order
    // is immaterial within a single additive layer.
    const sparks=new Map();
    function flush(){
      for(const [col,groups] of sparks){
        c.fillStyle=col;
        for(let k=1;k<=6;k++){
          const g=groups[k];if(!g)continue;
          c.beginPath();
          for(let i=0;i<g.length;i+=3){
            c.moveTo(g[i]+g[i+2],g[i+1]);c.arc(g[i],g[i+1],g[i+2],0,tau)
          }
          c.globalAlpha=k/6;c.fill();
        }
      }
      sparks.clear();
    }
    function dot(p,r,col,a=1){
      if(r<5){
        let groups=sparks.get(col);
        if(!groups){groups=[];sparks.set(col,groups)}
        const k=min(6,Math.round(6*a));
        if(!groups[k])groups[k]=[];
        groups[k].push(p[0],p[1],r);return
      }
      c.beginPath();c.arc(p[0],p[1],r,0,tau);c.fillStyle=col;c.globalAlpha=min(1,a);c.fill()
    }
    function line(P){
      c.beginPath();c.moveTo(P[0][0],P[0][1]);
      for(let j=1;j<P.length;j++)c.lineTo(P[j][0],P[j][1]);
    }
    function stroke(P,width,color,a){
      if(P)line(P);
      c.lineWidth=width;c.strokeStyle=color;c.globalAlpha=min(1,max(a,0));c.stroke();
    }
    function fill(P,col,a){line(P);c.closePath();c.fillStyle=col;c.globalAlpha=min(1,a);c.fill()}
    function gleam(P,b,accent=ice,a=1){
      stroke(P,8*b,accent,.045*a);
      stroke(null,3.1*b,accent,.17*a);
      stroke(null,b,sky,.66*a);
      stroke(null,.48*b,white,.81*a);
    }
    function projection(rad,a,y){
      const z=rad*sin(a),d=1150/(1150-z*ct+y*st);
      return [rad*cos(a)*d,(y*ct+z*st)*d]
    }
    function bell(a,u){
      const A=a-rotate,p=PI*.515*u;
      const flute=cos(N*A), flounce=sin(N*2*A+.6*sin(tick)+u);
      const r=rimR*pow(sin(p),.83+.33*q.profiles)*(1+(.019+.018*u)*flute*u+.009*cos(4*A)*u+.014*flounce*u*u+.014*sin(3*a+tick)*u);
      const y=-height*cos(p)+u*u*u*(11*flute+5*flounce+7*sin(4*a+tick));
      return projection(r*(1+.046*sin(tick-.8+4*u)*u),a,y)
    }
    function limb(a,u,p,len,spread,v){
      const j=bell(a,1),d=depth(a),side=cos(a),f=u*u*(3-2*u);
      let x=j[0]+side*spread*u*(1.07-.4*u)+u*(34*sin(9*u-tick+p)+18*sin(5*u+2*p-.69*tick))
           -u*75*sin(tick*.42+q.o)-44*aim*f+.1*(stretch-1)*j[0]*u;
      const y=j[1]+u*(len-80*d+18*sin(tick-.7+p))+(7+5*v)*sin(u*11-tick+p)*u;
      const margin=(max(1,stretch)-1)*460+423;
      const rotated=x*cos(roll)-y*sin(roll);
      if(abs(rotated)>margin){
        const out=abs(rotated)-margin;
        x-=Math.sign(rotated)*(out-45*Math.tanh(out/45))/cos(roll)
      }
      return [x,y]
    }
    add();
    light(0,-52,478,blue,.35);light(0,54,323,'#415bff',.22);
    // Scattered suspended particles just outside the body.
    for(const [a,r,s,p] of q.spores){
      const x=cos(a)*r*min(1.3,stretch)+6*sin(t*.42+p),y=sin(a)*r+71+7*sin(.33*t+p);
      const z=.28+.22*cos(p+tick*.66);
      dot([x,y],s*1.46+.55,s>.9?gold:sky,z);
      if(s>.83)light(x,y,11,s>.9?gold:ice,z*.56)
    }
    // The distant half of the open rim and its feeding filaments.
    const shapeFilaments=front=>{
      for(const [i,v]of q.lines.entries()){
        const a=v.a+.05*sin(.42*t+v.p),d=depth(a);
        if((d>.5)!==front)continue;
        const P=array(46,u=>limb(a,u,v.p,v.len,26+99*v.u,v.v));
        let alpha=.23+.59*d, s=.8+1.5*v.v, col=i%4===1?lilac:ice;
        gleam(P,s,col,alpha);
        if(i%3!==2){
          const fringe=P.map(([x,y],j)=>[x+s*(3+2*cos(j*.26))*sin(j*.53+v.p-tick),y+2*cos(j*.56+v.p-tick)]);
          const strip=[...P,...fringe.slice().reverse()];
          fill(strip,col,.145*alpha);
          stroke(fringe,s*.62,col,.82*alpha);
          for(let j=1;j<46;j+=2)dot(fringe[j],s*.91,j%5?sky:lilac,alpha*.72)
        }
        const wave=(v.p/tau+t*.22*v.speed)%1;
        const tip=P[Math.floor(wave*46)];
        light(tip[0],tip[1],14,col,.42*alpha);
        dot(tip,s*1.1,white,.82*alpha);
        for(let j=5;j<46;j+=3) {
          const [x,y]=P[j];
          if((i+j)%7===2)dot(P[j],1.45*s,col,.85*alpha);
          if((j+i)%6===1){
            const L=P[j-2],R=P[j+2],dir=((i+j)%2?-1:1)*s;
            const B=[[x,y],[x+6*dir,y+5],[x+10*dir+(R[0]-L[0])*.35,y+14]];
            stroke(B,.81,col,alpha*.66);dot(B[2],1.35,col,alpha*.81)
          }
        }
        dot(P[46],2*s,col,alpha*.78);light(...P[46],13,col,.25*alpha)
      }
    };
    shapeFilaments(false);
    for(let z=0;z<3;z++){
      const ring=array(180,f=>bell(PI+f*PI,1-z*.019));
      gleam(ring,2-z*.6,z?lilac:blue,.29)
    }
    // Five folded oral arms. A frilled translucent helical membrane follows each spine.
    for(let i=0;i<5;i++){
      const a=i*tau/5+q.o,d=depth(a),p=tick*.81+a;
      const len=412+62*sin(i*5.1+q.o),A=[],B=[],C=[],D=[];
      for(let j=0;j<=86;j++){
        const f=j/86,twist=18*f+p*.52,burst=sin(PI*f),flap=sin(42*f-p)*sin(31*f-p*.41);
        const x=cos(a)*(36+108*f)+sin(7*f+p)*35*f+11*sin(f*13-p)*f-49*aim*f-40*sin(tick*.42+q.o)*f;
        const y=-95+len*f+f*(25*sin(tick-3*f)+12*cos(tick*f+a));
        const m=(8+23*burst+13*flap)*(.7+.32*d);
        A.push([x+m*cos(twist),y+10*flap]);
        B.push([x-m*cos(twist),y-10*flap]);
        C.push([x,y]);D.push([x+m*.67*sin(twist),y])
      }
      fill(A.concat(B.slice().reverse()),i%2?lilac:blue,.078+.14*d);
      gleam(A,1.39,i%2?lilac:ice,.51);gleam(B,1.1,q.tint,.47);gleam(C,1.33,blue,.43);stroke(D,.92,lilac,.42);
      c.beginPath();
      for(let j=1;j<A.length;j++){
        c.moveTo(...A[j]);c.lineTo(...C[j]);c.lineTo(...B[j]);
        if(j%3===0){dot(A[j],1.7,sky,.66);dot(B[j],1.3,lilac,.72)}
      }
      stroke(null,.61,sky,.28)
    }
    // Longer lateral feelers, with branching mechanosensory hairs.
    for(let {angle:a,side,p} of q.streamers){
      const k=side*aim;
      for(let f=0;f<3;f++){
        const anchor=bell(a+.1*side*f,.91+f*.036), dir=f===0?-1:1;
        const xEnd=side*((.411+.018*k)*1000*stretch-f*28);
        const P=array(74,u=>{
          const swing=10*sin(tick*.61-8*u+p);
          const arc=sin(PI*u);
          return [anchor[0]+(xEnd-anchor[0])*(1-pow(1-u,1.47))+side*17*arc*sin(7*u-.78*tick+p),
            anchor[1]+u*(dir*(85+28*sin(.62*tick+p)+f*62)+swing)+arc*(19*sin(tick*.54-u*8+p)+dir*37)-u*29*k]
        });
        const col=f===1?lilac:ice;
        gleam(P,f===1?2.2:1.45,col,.56+.33*k);
        c.beginPath();
        for(let j=12;j<71;j+=3){
          const h=j/74,m=(17+10*cos(4*h+tick*.4))*sin(h*PI);
          const [x,y]=P[j],z=j%2?1:-1;
          const Q=[[x,y],[x+side*m*.45,y+m*.46*z],[x+side*m*.78,y+m*z]];
          c.moveTo(...Q[0]);c.lineTo(...Q[1]);c.lineTo(...Q[2]);
          dot(Q[2],1.77,j%9?sky:gold,.9);
          if(j%9===0) light(...Q[2],12,gold,.37);
        }
        stroke(null,.9,col,.55);
        light(...P[74],32,k>0?gold:ice,.68+.25*k);
        dot(P[74],3.5,k>0?gold:lilac,.87);dot(P[74],1.9,white,.92)
      }
    }
    // Rear canals are visible through the lens.
    for(let i=0;i<N;i++){
      const a=i*tau/N+rotate;
      gleam(array(26,v=>bell(a,v)),1.85,blue,.16)
    }
    const hull=[],sideSteps=54;
    for(let i=0;i<=sideSteps;i++)hull.push(bell(-.12,1-i/sideSteps));
    for(let i=0;i<=sideSteps;i++)hull.push(bell(PI+.12,i/sideSteps));
    for(let i=0;i<=145;i++)hull.push(bell(PI-i*PI/145,1));
    normal();
    fill(hull,grad(-44,-135,292,[0,'#131353',.48,'#102674',.83,'#0665ad',.97,'#1aabbf',1,'#3898dc']),.53);
    add();
    light(0,-122,231,blue,.32);
    // Nerve bundles fall from the shell to the central organ.
    const orbX=6*sin(.73*tick),orbY=-77+11*cos(.8*tick);
    for(let i=0;i<N*2;i++){
      const a=rotate+i*PI/N,A=bell(a,.63+.24*(i%2)),k=cos(a),z=depth(a);
      const P=array(24,f=>[orbX+(A[0]-orbX)*f+20*k*sin(PI*f),orbY+(A[1]-orbY)*f+sin(f*PI)*31*sin(a)]);
      stroke(P,.73,i%2?lilac:ice,.41+.34*z);
      dot(P[24],1.7,white,.63);
      dot(P[~~(24*((.21*t+i*.618)%1))],1.3,sky,.7)
    }
    // Refractive tissues and radial pockets around the nucleus.
    light(0,67,197,'#0a56cf',.34+.16*success);
    for(let i=0;i<N;i++){
      const a=i*tau/N+rotate,d=depth(a),b=sin(.53*tick+i*.4);
      const x=92*cos(a), y=orbY+64*sin(a);
      const lobes=array(44,u=>{
        let z=u*tau, r=96+31*cos(z)+8*b,l=23*sin(z);
        return [orbX+r*cos(a)-l*sin(a),orbY+.74*(r*sin(a)+l*cos(a))]
      });
      const col=i%3===1?lilac:ice;
      light(x,y,62,col,.21);
      fill(lobes,col,.045);
      stroke(lobes,1.8,col,.35);stroke(null,5.1,col,.097);
      for(let j=2;j<44;j+=3)dot(lobes[j],1.39,i%2?sky:gold,.61)
    }
    shapeFilaments(true);
    // The fluted shell is drawn back-to-front in azimuth strips.
    let lastPath;
    for(let i=0;i<N*8;i++){
      let a=i*tau/(N*8)+rotate;
      if(sin(a)<0){lastPath=null;continue}
      const opacity=min(1,6*sin(a)),v=depth(a)*opacity, rib=i%8===0, ray=i%8===4;
      const P=lastPath||array(47,f=>bell(a,f));
      lastPath=array(47,f=>bell(a+tau/(N*8),f));
      fill(P.concat(lastPath.slice().reverse()),i%8<3?q.tint:'#0736dc',(.05+(i%8===1?.11:0))*v);
      if(rib){
        stroke(P,18,q.tint,.085*opacity);
        stroke(null,5.1,ice,.32*opacity);
        stroke(null,2.15,sky,.51*opacity);
        stroke(null,.86,white,.77*opacity);
        for(let n of [-1,1]){
          const P2=array(37,f=>bell(a+n*.027,f));
          stroke(P2,1.17,sky,.46*opacity)
        }
        for(let j=5;j<=47;j+=2){
          dot(P[j],1.3+(j%3)*.55,white,.73*opacity);
        }
      }else stroke(P,ray?1.2:.6,ray?ice:q.tint,(ray?.45:.32)*opacity);
      if(ray){
        c.beginPath();
        for(let j=0;j<9;j++){
          let b=.24+j*.076;
          for(let n of [-1,1]){
            const fork=array(8,f=>bell(a+n*.72*f*PI/N,b+.065*f+.02*sin(f*PI)));
            c.moveTo(...fork[0]);for(let k=1;k<=8;k++)c.lineTo(...fork[k]);dot(fork[8],1.53,sky,.6*opacity)
          }
        }
        stroke(null,.93,ice,.39*opacity)
      }
    }
    for(let i=0;i<13;i++){
      let v=.26+.055*i;
      const ring=array(100,j=>bell(PI*j,v+.012*sin(PI*j*N*2)));
      stroke(ring,.62,q.tint,.13)
    }
    // Extremely thin blue fluorescing comb rows on the crown.
    const glint=grad(-.31*rimR,-height*.67,141,[0,'#99ffff62',.44,'#69d3ff33',1,'#51faff00']);
    fill(hull,glint,.83);
    for(let i=0;i<N;i++){
      const a=i*tau/N+rotate;
      const op=min(1,max(0,5*sin(a)));
      if(!op)continue;
      for(let j=3;j<33;j++){
        const f=j/36,n=.011*(1.3+.6*sin(f*7));
        const brightness=pow(.5+.5*cos(13*f-3*tick+i*.3),5),alpha=(.16+brightness*.84)*op;
        const col=brightness>.44?white:j%3?ice:lilac;
        const left=bell(a-n,f), right=bell(a+n,f+.004);
        stroke([left,right],1.76,col,alpha);
        if(brightness>.6)light(...left,16,ice,.31*alpha)
      }
    }
    // Pinprick caustics caught in the mesoglea.
    for(let [a,v,r,z] of q.plankton){
      const P=bell(a+rotate,v),d=depth(a+rotate);
      const level=(.24+.67*d)*(.84+.16*sin(3*z+tick+8*v));
      dot(P,r*1.18,z>.88?gold:sky,level);
      if(z>.966)light(...P,11+6*r,lilac,level*.5)
    }
    for(let i=0;i<4;i++){
      const ring=array(192,f=>bell(PI*f,1-i*.023));
      gleam(ring,i===0?3.2:1.2,i%2?lilac:ice,i===0?.91:.62)
    }
    for(let j=0;j<2*N;j++){
      const a=j*PI/(2*N),P=array(10,f=>bell(a+f*PI/(2*N),.96-.081*sin(PI*f)));
      stroke(P,1.37,lilac,.54);
      dot(P[5],2.27,sky,.85);light(...P[5],26,lilac,.34)
    }
    for(let i=0;i<104;i++){
      const a=PI*i/104,P=bell(a,1);
      if(i%4===0){light(...P,21,lilac,.61);dot(P,3.4,lilac,.82)}
      dot(P,2.1,white,.94)
    }
    // Gold organelle in the umbrella. A retained bit gives it a second luminous pole.
    const R=45+4*beat+6*success;
    flush();c.translate(orbX,orbY);
    light(0,0,169, state.memory?'#ee799f':ice,.52+.34*success);
    light(0,0,98,lilac,.28);
    normal();
    dot([0,0],R,grad(-.21*R,-.24*R,1.45*R,[0,'#fff8c6',.26,'#ffab5c',.55,'#bd4a7d',.8,'#492065',.92,'#ffb6ac',1,'#fff5c1']),.9);
    add();
    for(let [a,b,r] of q.inner){
      const sr=R*(.73+.22*r),z=cos(a+tick*.23);
      const p=[sr*sin(a+tick*.23)*sin(b),sr*cos(b)];
      dot(p,.6+1.7*r,z>.35?gold:lilac,.34+.31*z)
    }
    for(let i=0;i<4;i++){
      const edge=array(60,f=>{
        const a=tau*f,r=R*(1+.07*i+.051*cos(6*a-tick+i)+.018*sin(11*a+.4*tick));
        return [r*cos(a),r*sin(a)]
      });
      gleam(edge,i===0?1.6:.86,i%2?lilac:gold,.81)
    }
    light(0,0,82,gold,.64+success*.32);
    light(-7,-8,34,white,.72);
    if(state.memory){
      let b=state.bit?1:-1;
      const p=[.77*R*b,.55*R];
      light(...p,30,ice,.95);dot(p,5.3,white,1)
    }
    if(success>.01)light(0,0,284,gold,success*.52);
    flush();c.restore()
  }
})();
