// Fixed Earth, negligible satellite mass. Unit start radius and GM = 1.
// The drawings touch at r=.5. Stop there or after one revolution.
(function(root){
  const dt=Math.PI/720, rim=.5
  function step({x,y,vx,vy}){
    let r=Math.hypot(x,y)
    vx-=x*dt/(2*r**3)
    vy-=y*dt/(2*r**3)
    x+=vx*dt
    y+=vy*dt
    r=Math.hypot(x,y)
    vx-=x*dt/(2*r**3)
    vy-=y*dt/(2*r**3)
    return {x,y,vx,vy}
  }
  function ahead(p,n){
    const path=[p]
    for(let i=0;i<n;i++)path.push(step(path[i]))
    return path
  }
  function flight(speed){
    const frames=[]
    let x=-1,y=0,vx=0,vy=-speed,r=1
    for(let i=0;i<=1441;i++){
      frames.push({x,y,vx,vy})
      if(r<=rim || (i>1 && frames[i-1].y>0 && y<=0))break
      ;({x,y,vx,vy}=step({x,y,vx,vy}))
      r=Math.hypot(x,y)
    }
    const pie=frames.findIndex(p=>Math.hypot(p.x-1,p.y)<.025)
    return {frames,pie,touch:r<=rim}
  }
  function coast(p,steps){
    return {x:p.x+p.vx*steps*dt,y:p.y+p.vy*steps*dt}
  }
  const model={flight,coast,ahead,dt}
  if(typeof module==='object')module.exports=model
  else root.PICNIC=model
})(globalThis)
