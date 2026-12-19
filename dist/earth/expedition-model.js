'use strict'
const FieldTrip=(()=>{
 // Coordinates in thousandths of each square painting. Radius is the framing tolerance.
 const whale=['NOAA Fisheries · Humpbacks','https://www.fisheries.noaa.gov/species/humpback-whale']
 const bird=['American Bird Conservancy · Quetzals','https://abcbirds.org/birds/resplendent-quetzal/']
 const places=[
  {file:'pacific',name:'Pacific',where:'Hawaiian Islands',link:'./#flukes',lab:'Match a whale',alt:'A large humpback swimming with a small whale tucked beneath its jaw.',tasks:[
   {name:'The calf',x:290,y:548,r:90,hint:'Look under the mother’s chin. Find the eye of the smaller whale.',
    ask:'How long might this baby have been at birth?',answers:['About 2 feet','13 to 16 feet'],key:1,
    fact:'A newborn humpback can already stretch 13 to 16 feet. The little whale only looks tiny next to its mother.',line:'A newborn can be 13 to 16 feet long.',source:whale},
   {name:'A long flipper',x:842,y:688,r:106,hint:'Look for the bright, bumpy edge reaching down on the right.',
    ask:'What have researchers seen mothers do with a flipper?',answers:['Touch their calves','Carry fish to their calves'],key:0,
    fact:'Mothers often swim close enough to touch their calves with a flipper. The gap between the whales in our picture is imagined.',line:'Mothers often touch their calves.',source:whale}
  ]},
  {file:'forest',name:'Cloud forest',where:'Costa Rica',link:'./#seed',lab:'Follow two seeds',alt:'A green and red quetzal on a mossy branch beside two hanging fruits.',tasks:[
   {name:'A pair of fruits',x:217,y:280,r:65,hint:'On the left, look for two green ovals hanging beside the beak.',
    ask:'What happens to a wild avocado pit after a quetzal swallows the fruit?',answers:['The bird brings it back up','The bird cracks it open'],key:0,
    fact:'A quetzal can swallow a whole fruit and bring the pit back up in another tree. That gives a seed a ride through the forest.',line:'A swallowed seed can hitch a ride.',source:bird},
   {name:'The green crest',x:340,y:174,r:68,hint:'Find the brush of green feathers just above the bird’s eye.',
    ask:'Which part of this male quetzal is red?',answers:['His crest','His belly'],key:1,
    fact:'His crest is green. Look below the shimmering feathers on his chest to find the red belly. A female has much less red.',line:'A green crest above a red belly.',source:bird}
  ]},
  {file:'ice',name:'Sea ice',where:'Antarctica',link:'./#drift',lab:'Drift with krill',alt:'Penguins swim beneath ice toward a cloud of tiny pink krill.',tasks:[
   {name:'A cloud of krill',x:897,y:463,r:93,hint:'Look just past the big penguin’s beak for tiny pink swimmers.',
    ask:'Where can young krill graze on algae?',answers:['Up under the ice','On top of the snow'],key:0,
    fact:'Young Antarctic krill eat algae growing on the underside of sea ice. For them the ceiling can be a pantry.',line:'Algae grow beneath the ice.',source:['Australian Antarctic Program · Krill','https://www.antarctica.gov.au/about-antarctica/animals/krill/']},
   {name:'An underwater wing',x:306,y:600,r:89,hint:'Follow the big penguin’s dark flipper down and left toward its tip.',
    ask:'Which part pushes a swimming penguin forward?',answers:['Its feet','Its flippers'],key:1,
    fact:'A penguin beats its flippers like wings to fly through water. Its feet and tail help it steer.',line:'Flippers push. Feet and tail steer.',source:['Australian Antarctic Program · Penguins','https://www.antarctica.gov.au/about-antarctica/animals/penguins/']}
  ]},
  {file:'dew',name:'Dew',where:'A leaf at dawn',link:'./#lens',lab:'Move the daisy',alt:'A large drop on a leaf holds an upside-down flower. Smaller beads sit beside it.',tasks:[
   {name:'A hidden daisy',x:438,y:520,r:66,hint:'Look for the gold flower center inside the biggest drop.',
    ask:'Follow the stem inside the drop. Which way does it go from the petals?',answers:['Up','Down'],key:0,
    fact:'The stem runs up! Water bends light. Like a tiny lens, a round drop can show a distant flower upside down.',line:'A drop can turn a garden upside down.',source:['USRA · Raindrop refraction','https://epod.usra.edu/blog/2011/07/raindrop-refraction.html']},
   {name:'The little beads',x:677,y:597,r:66,hint:'Trace the leaf just to the right of the big drop. Find two tiny round drops.',
    ask:'What helps the water stay in little beads?',answers:['A hard shell','Water molecules pulling together'],key:1,
    fact:'Water molecules attract one another. That pull creates surface tension, which helps a tiny drop hold its round shape.',line:'Water molecules pull together.',source:['USGS · Cohesion in a water drop','https://www.usgs.gov/media/images/cohesion-causes-water-molecules-clump-together']}
  ]}
 ]
 const clamp=n=>Math.max(0,Math.min(1000,Math.round(n)))
 const aim=(t,x,y)=>Math.hypot(t.x-x,t.y-y)<=t.r
 function valid(p){
  return !!p&&['i','j','x','y'].every(k=>Number.isInteger(p[k]))&&p.x===clamp(p.x)&&p.y===clamp(p.y)&&
   !!places[p.i]?.tasks[p.j]&&aim(places[p.i].tasks[p.j],p.x,p.y)
 }
 function restore(a){
  if(!Array.isArray(a)||a.length>4||!a.every(valid)||new Set(a.map(p=>p.i)).size!==a.length)return []
  return a.map(({i,j,x,y})=>({i,j,x,y}))
 }
 function keep(a,p){
  if(!valid(p))return a
  return a.some(q=>q.i===p.i)?a.map(q=>q.i===p.i?p:q):[...a,p]
 }
 // Use identical square bounds for the negative, notebook and exported print.
 function crop(p){
  const size=320
  return {x:Math.min(1000-size,Math.max(0,p.x-size/2)),y:Math.min(1000-size,Math.max(0,p.y-size/2)),size}
 }
 return {places,aim,clamp,restore,keep,crop}
})()
if(typeof module!=='undefined')module.exports=FieldTrip
