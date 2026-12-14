/* The star never changes visibility or opacity. Its position is the only
   variable. A ribbon can be introduced to demonstrate perceptual completion. */
(function(){
 const el=id=>document.getElementById(id)
 const card=el('window'),eye=el('eyeSide'),bar=el('space')
 function setup(){
   const left=card.classList.contains('mirror'),line=card.classList.contains('ribbon')
   el('gaze').textContent='Close your '+(left?'right':'left')+' eye. Keep your '+(left?'left':'right')+' eye fixed on the white plus. Without looking at the star, slowly change your distance from the screen. Can you make the star vanish?'
   eye.textContent=left?'Use right eye':'Use left eye'
   el('ribbon').textContent=line?'Remove line':'Add a line'
   const separation=+bar.value
   el('targetStar').style.left=(14+separation)+'%'
   el('targetStar').style.top=(48+.056*separation)+'%'
   card.style.setProperty('--level',(48+.056*separation)+'%')
   card.setAttribute('aria-label','A white cross and a gold star to its '+(left?'left':'right')+(line?' with a gap in a blue line behind it.':'.'))
 }
 eye.onclick=()=>{card.classList.toggle('mirror');setup()}
 el('ribbon').onclick=()=>{card.classList.toggle('ribbon');setup()}
 bar.oninput=setup
 setup()
})()
