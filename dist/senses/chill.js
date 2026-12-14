// Illustrated membrane cross section. The cutaway geometry, dwell times,
// particle counts and spike train are explanatory, not fitted to recordings.
(function () {
  'use strict'
  const {PI, min, max, cos, sin, exp, floor, abs} = Math
  const tau = PI * 2
  const sat = x => max(0, min(1, x))
  const bell = x => exp(-x*x)
  const frac = x => x - floor(x)
  window.drawCold = function (g, w, h, phase, strength, menthol) {
    if (!(w > 0 && h > 0)) return
    g.save()
    g.lineJoin = g.lineCap = 'round'
    const u = min(h, w / 1.1), drive = sat(strength)
    const textSize = min(18, max(14, w*.034))
    const mid = x => h*.358 + u*.016*sin(x/w*6.5-.6)
    const channels = [[.5, 1, 0], [.175, .79, .33], [.825, .79, .67]]
    function line(path, color, thickness) {
      g.strokeStyle = color
      g.lineWidth = thickness
      g.beginPath()
      for (let i=0; i<path.length; i++) g.lineTo(...path[i])
      g.stroke()
    }
    function disc(x,y,r,color) {
      g.fillStyle = color
      g.beginPath()
      g.arc(x,y,r,0,tau)
      g.fill()
    }
    function glow(x,y,r,color) {
      const gradient = g.createRadialGradient(x,y,0,x,y,r)
      gradient.addColorStop(0,color)
      gradient.addColorStop(1,color.slice(0,7)+'00')
      disc(x,y,r,gradient)
    }
    function label(text,x,y,color,align='left') {
      g.textAlign = align
      g.textBaseline = 'middle'
      g.fillStyle = color
      g.font = '500 '+textSize+'px Body, sans-serif'
      g.fillText(text,x,y)
      return g.measureText(text).width
    }
    function ion(x,y,r) {
      glow(x,y,r*3.3,'#24caff90')
      disc(x,y,r,'#63ecff')
      disc(x-r*.21,y-r*.23,r*.51,'#edffff')
    }
    // A gently curving lipid bilayer. In both leaflets the heads face water.
    glow(w*.5,h*.39,u*.57,'#1569b64d')
    const step = u*.033, roof = u*.085
    for (let j=0; j<=w/step+1; j++) {
      const x = j*step
      if (channels.some(([a,b]) => abs(x-a*w) < u*b*.100)) continue
      const y = mid(x)
      for (const sign of [-1,1]) {
        const head = y+sign*roof, drift = u*.003*sin(tau*phase+j*.63+sign)
        for (const side of [-1,1]) {
          const p=x+side*step*.19
          line([[p,head],[p+drift, y+sign*roof*.62],[p+step*.12,y+sign*roof*.41],[p+drift,y+sign*roof*.12]],'#437fba88',step*.23)
        }
        disc(x,head,step*.47,'#2d6699')
        disc(x,head-1,step*.39,'#75acd7')
        disc(x-step*.085,head-step*.16,step*.215,'#badfff')
      }
    }
    // Moving dots above the membrane are extracellular cations.
    for (let j=1; j<23; j++) {
      const x=w*frac(j*.619)+u*.008*cos(tau*phase+j)
      const y=h*(.161+.078*frac(.344*j))+u*.014*sin(tau*phase+2*j)
      if(channels.some(([a,b])=>abs(x-a*w)<u*b*.112))continue
      g.globalAlpha=.35+.25*sin(j)
      ion(x,y,u*(.006+.003*cos(4*j)))
    }
    g.globalAlpha=1
    // Show the central pore in cross-section with the larger intracellular
    // domains below. Cool or add menthol to increase time in the open state.
    for (const [x0,zoom,offset] of channels) {
      const x=w*x0, y=mid(x), size=u*zoom
      const t=frac(phase*3+offset)
      const duration=drive*.94
      const aperture=sat((duration/2-abs(t-.5))/.04)
      const open=.020*aperture
      g.save()
      g.translate(x,y)
      g.scale(size,size)
      glow(0,.01,.197,aperture ? '#265fbe92' : '#44369289')
      g.fillStyle='#051832'
      g.fillRect(-.045,-.117,.09,.246)
      for (const sign of [-1,1]) {
        g.save()
        g.scale(sign,1)
        const protein = g.createLinearGradient(0,-.12,.065,.2)
        protein.addColorStop(0,'#b3cffc')
        protein.addColorStop(.29,'#637bda')
        protein.addColorStop(.58,'#6152bc')
        protein.addColorStop(1,'#2d336c')
        g.fillStyle=protein
        g.beginPath()
        g.moveTo(.048,-.132)
        g.bezierCurveTo(.086,-.137,.115,-.093,.111,-.072)
        g.bezierCurveTo(.135,.004,.09,.036,.11,.081)
        g.bezierCurveTo(.181,.122,.14,.207,.09,.187)
        g.bezierCurveTo(.038,.206,.019,.157,.032,.115)
        g.quadraticCurveTo(.036,.093,open,.064)
        g.bezierCurveTo(open-.002,.029,.023,.022,.018,-.04)
        g.quadraticCurveTo(.02,-.117,.048,-.132)
        g.fill()
        g.lineWidth=.003
        g.strokeStyle='#a7cafa'
        g.stroke()
        for (let j=0; j<3; j++) {
          const a=.039+j*.024
          const tube = g.createLinearGradient(a-.019,0,a+.012,0)
          tube.addColorStop(0,'#392875')
          tube.addColorStop(.56,'#a5adff')
          tube.addColorStop(1,'#4a52a5')
          g.beginPath()
          g.moveTo(a,-.082-.021*cos(2*j))
          g.bezierCurveTo(a-.011,-.015,a+.005,.013,a-.014+.012*aperture,.077)
          g.strokeStyle=tube
          g.lineWidth=.022
          g.stroke()
        }
        for (let j=0; j<4; j++) {
          const z=.084+j*.022
          g.beginPath()
          g.moveTo(.047+j*.004,z)
          g.bezierCurveTo(.089,z-.006,.076,z+.036,.124-j*.002,z+.014)
          g.lineWidth=.014
          g.strokeStyle='#302d7280'
          g.stroke()
          g.lineWidth=.005
          g.strokeStyle='#c4c9ff82'
          g.stroke()
        }
        glow(.093,.134,.055,'#888aff5e')
        glow(.064,-.091,.048,'#dfefff80')
        if (menthol && sign===1) {
          glow(.084,.005,.056,'#3eff9ddb')
          disc(.084,.005,.018,'#95ffd2')
          disc(.08,-.001,.009,'#eefff9')
        }
        g.restore()
      }
      if(aperture>.03)glow(0,.047,.069,'#4af1fb75')
      // Show inward ions at an open pore, never crossing a closed gate.
      if (aperture>.93) {
        const position=(t-.5)/(duration-.074)+.5
        const count=1+floor(4*drive)
        for(let j=0;j<count;j++){
          const p=frac(position+j/count)
          const ix=.006*sin(j*2)+.057*max(0,p-.66)*sin(j+1)
          const iy=-.198+.464*p
          g.globalAlpha=sat(min(p,1-p)*8)
          line([[ix,iy-.044],[ix,iy]],'#81f9ff75',.005)
          ion(ix,iy,.012)
        }
        g.globalAlpha=1
      }
      g.restore()
    }
    const left=w*.04, right=w*.96, title=h*.075
    const nameWidth=label('TRPM8',left,title,'#e1dcff')
    line([[left+nameWidth+7,title],[.37*w,title],[.449*w,mid(w/2)-.114*u]],'#b5b3ecb0',1)
    const ionsWidth=label('Positive ions',right,title,'#85f4ff','right')
    ion(right-ionsWidth-10,title,u*.012)
    label('Inside the nerve',left,h*.655,'#c3dafa')
    if(menthol){
      const width=label('Menthol',right,h*.655,'#9cffcf','right')
      const mx=w*.825+u*.079*.84
      line([[right-width-6,h*.655],[.645*w,h*.655],[mx,mid(w*.825)+.005*u]],'#8cfac792',1)
    }
    // Downstream spikes are all-or-none. Change their spacing, not height.
    line([[left,.74*h],[right,.74*h]],'#87b4e33b',1)
    const caption=label('Axon spikes',left,h*.864,'#ffe3ab')
    const start=left+caption+14, end=right, n=Math.round(7*drive)
    const trace=[]
    for (let i=0; i<=500; i++) {
      const a=i/500, d=(frac(a*n+phase*2)-.5)*6/max(n,1)
      const voltage=n ? bell(d/.045)-.29*bell((d-.094)/.057) : 0
      trace.push([start+(end-start)*a,h*(.902-.108*voltage)])
    }
    line(trace,'#ffc55722',6)
    line(trace,'#ffe0a0',1.75)
    g.restore()
  }
})()
