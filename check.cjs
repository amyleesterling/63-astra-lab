const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm')
const M = require('./dist/memory/model.js')
const echo = require('./dist/senses/echo-model.js')
const earthHtml = fs.readFileSync('./dist/earth/index.html','utf8')
const earthJs = fs.readFileSync('./dist/earth/earth.js','utf8')
const drift=require('./dist/earth/drift-model.js')
for(const mode of [0,1,2]){
 const phases=new Set()
 for(let j=0;j<=1000;j++){
  const f=drift.frame(mode,j/1000)
  phases.add(f.phase)
  const elapsed=Math.min(560,Math.max(0,j-250))/560
  assert(Math.abs(f.x-(.5+(mode-1)*.29*elapsed))<1e-9)
  assert(f.y>=.305&&f.y<=.755)
  assert(Math.abs(f.water-f.ice*(mode+1)/2)<1e-9)
  if(j<=80||j>=970)assert.equal(f.y,.305)
  if(j>=330&&j<=730)assert.equal(f.y,.755)
 }
 assert.deepEqual([...phases],['Daylight','Sunset','Night','Sunrise','Morning'])
 assert.equal(drift.landing(mode),'ABC'[mode])
}
for(const id of ['drift','iceTime','iceEnd','driftButton','icePlay','driftClose'])assert(earthHtml.includes('id="'+id+'"'))
assert(earthHtml.includes('Meyeretal2017.pdf'))
console.log('Three ice-relative journeys passed at 1,001 times each, including all five phases and dawn positions.')
const routes=require('./dist/earth/seed-route.js')
for(let i=0;i<2;i++){
 const first=routes.frame(i,0),last=routes.frame(i,1)
 assert.equal(first.phase,'start')
 assert.equal(routes.frame(i,.3).inside,1)
 assert.equal(routes.frame(i,.72).inside,0)
 assert.equal(last.phase,'landed')
 assert.equal(last.seedY,437)
 assert.equal(last.seedX,[391,836][i])
 const phases=new Set()
 for(let j=0;j<=1000;j++){
  const point=routes.frame(i,j/1000)
  phases.add(point.phase)
  assert(point.seedX>=0&&point.seedX<1000&&point.seedY>0&&point.seedY<=437)
  if(point.fall>0)assert.equal(point.x,routes.perches[i].x)
 }
 assert.deepEqual([...phases],['start','flight','perch','fall','landed'])
}
for(const id of ['seedButton','flightTime','quetzalFly','bellFly','nearGuess','farGuess','seedReset'])assert(earthHtml.includes('id="'+id+'"'))
assert(earthHtml.includes('PMC27627'))
console.log('Both seed paths checked at 1,001 positions each, from fruit to perch to landing.')
const whaleId = require('./dist/earth/id-model.js')
const carbon = require('./dist/letters/carbon-model.js')
const trace = require('./dist/memory/trace-model.js')
const webLab = require('./dist/senses/web-model.js')
assert.deepEqual([...new Set(webLab.order)].sort(),[0,1,2,3,4,5,6,7])
for(let round=0;round<8;round++){
 const web=webLab.trial(round)
 assert.equal(web.source,web.strongest)
 assert.equal(web.amplitudes.length,8)
 assert(web.amplitudes.every(x=>x>0&&x<=1))
}
const webHtml=fs.readFileSync('./dist/senses/web.html','utf8')
for(const marker of ['The Listening Web','Observed science','This teaching model','Compare with us','PMC6544882'])assert(webHtml.includes(marker),marker)
const orderedTrace=trace.trial(),shuffledTrace=trace.trial({shuffle:true}),flippedTrace=trace.trial({flip:true})
assert.equal(orderedTrace.scores.signed,97/128)
assert.equal(orderedTrace.scores.symmetric,65/128)
assert.equal(shuffledTrace.scores.signed,64/128)
assert.deepEqual(trace.source().sort(),trace.shuffled(trace.source()).sort())
assert(Math.abs(orderedTrace.budget.signedWrite-orderedTrace.budget.symmetricWrite)<1e-12)
assert.equal(orderedTrace.budget.signedWrite,shuffledTrace.budget.signedWrite)
assert.equal(flippedTrace.scores.signed,orderedTrace.scores.signed)
for(let i=0;i<orderedTrace.rows.length;i++)assert(Math.abs(flippedTrace.rows[i].signed+orderedTrace.rows[i].signed)<1e-12)
assert.deepEqual(carbon.steps.map(x=>x.scene),['forge','rock','band','berry','fly','pen'])
assert.equal(carbon.choose(0,1).ok,false)
let carbonProgress=0
for(let i=0;i<carbon.steps.length;i++)carbonProgress=carbon.choose(carbonProgress,i).progress
assert.equal(carbonProgress,6)
assert.equal(carbon.choose(5,5).complete,true)
for(const marker of ['id="identifyButton"','id="identify"','data-match="true"','NOAA Fisheries · Humpback photo-identification'])assert(earthHtml.includes(marker),marker)
for(const marker of ['drawCatalog','Whale ID matched','WHALE_ID.choose'])assert(earthJs.includes(marker),marker)
assert.deepEqual(whaleId.cards.map(x=>x.match),[false,false,true])
assert.equal(whaleId.choose(0).ok,false)
assert.equal(whaleId.choose(2).ok,true)
for(const clue of ['ragged edge','pale patches','scars'])assert(whaleId.choose(2).message.includes(clue),clue)
assert(Math.abs(echo.delay(.17)-.99125)<.001)
assert(Math.abs(echo.distance(echo.delay(1.1))-1.1)<1e-12)
assert.equal(echo.verdict(.1),'bullseye')
assert.equal(echo.verdict(.5),'keep listening')
for(let i=0;i<6;i++) {
 const a=M.trial({h:i}), reversed=M.trial({h:i,sign:-1})
 assert.deepEqual(a,reversed)
 assert(Math.abs(a.at(-1)[i+1]-M.predictions(.9).share)<1e-6)
 const disabled=M.trial({feedback:false,h:i}),low=M.trial({F:.5,h:i})
 assert(Math.abs(disabled.at(-1)[i+1]-1/6)<1e-9)
 assert(Math.abs(low.at(-1)[i+1]-1/6)<1e-6)
 for(const row of a)assert(Math.abs(row.slice(1).reduce((n,v)=>n+v,0)-1)<1e-10)
}
const read=f=>fs.readFileSync(f,'utf8')
const data=vm.runInNewContext(read('dist/letters/books.js')+'\n'+read('dist/letters/art.js')+'\n books.map(b=>[b.slug,b.pages.map(([scene,t])=>[picture(scene),t])])')
assert.equal(data.length,5)
for(const [slug,pages] of data){
 assert(pages.length>=8)
 for(const [art,t]of pages)assert(t.length>0&&art.includes('</svg>')&&!/NaN|undefined/.test(art),slug)
}
const trail=require('./dist/letters/trail-model.js')
for(let k=0;k<=1000;k++){
 const fly=trail.frame('fly',k/1000),hop=trail.frame('hop',k/1000)
 assert.equal(fly.prints,hop.prints)
 assert.equal(fly.prints,Math.min(4,Math.floor(k/125)))
 if(k<=500)assert.deepEqual(fly,hop)
 else assert(fly.air&&!hop.air)
}
assert(trail.frame('fly',1).y<trail.frame('hop',1).y)
for(const [a,b] of [['hop','fly'],['fly','hop']]){
 let state=trail.finish(trail.start(),a)
 assert.equal(trail.finish(state,a).phase,'try')
 state=trail.finish(state,b)
 assert.equal(state.phase,'guess')
 assert.equal(trail.choose(state,'flight').phase,'guess')
 assert.equal(trail.choose(state,'prints').phase,'ask')
}
const bank=vm.runInNewContext(read('dist/letters/trail-model.js')+'\n'+read('dist/letters/art.js')+'\npicture("mudbank")')
assert.equal((bank.match(/id="mud-step/g)||[]).length,4)
assert(!/NaN|undefined/.test(bank))
console.log('Pip’s two routes verified at 1,001 positions. Both orders, repeated choices and four identical prints passed.')
const cloud=vm.runInNewContext(read('dist/garden/art.js')+'\n'+read('dist/garden/places.js')+'\n({story:raincloudStory,art:cloudLibraryArt,landmark:cloudLandmark})')
assert.equal(cloud.story.pages.length,10)
assert.equal(cloud.story.choices.length,2)
assert.equal(cloud.story.facts.length,2)
assert(cloud.story.pages.filter(x=>x===null).length===1)
for(let p=0;p<cloud.story.pages.length;p++)for(const choice of [0,1]){
 const art=cloud.art(p,choice)
 assert(art.includes('</svg>')&&!/NaN|undefined/.test(art),'cloud art '+p)
}
for(const choice of [undefined,0,1])assert(!/NaN|undefined/.test(cloud.landmark(choice)))
console.log('Raincloud library verified. Ten illustrated pages, two persistent endings and three landmark states passed.')
const birthday=vm.runInNewContext(read('dist/garden/art.js')+'\n'+read('dist/garden/places.js')+'\n({story:birthdayStory,art:birthdayArt,landmark:birthdayLandmark})')
assert.equal(birthday.story.pages.length,10)
assert.equal(birthday.story.choices.length,2)
assert.equal(birthday.story.facts.length,2)
assert.equal(birthday.story.pages.filter(x=>x===null).length,1)
for(const name of ['Sophia','Cora'])assert(birthday.story.pages.flat(2).join(' ').includes(name),name)
for(let p=0;p<birthday.story.pages.length;p++)for(const choice of [0,1]){
 const art=birthday.art(p,choice)
 assert(art.includes('</svg>')&&!/NaN|undefined/.test(art),'birthday art '+p)
}
for(const choice of [undefined,0,1])assert(!/NaN|undefined/.test(birthday.landmark(choice)))
const pier=vm.runInNewContext(['art','places','sound'].map(name=>read('dist/garden/'+name+'.js')).join('\n')+'\n({dingStory,harborArt,harborLandmark,validTune,replyFact})')
assert.equal(pier.dingStory.length,10)
assert.notEqual(pier.harborLandmark(0),pier.harborLandmark(1))
for(const bad of [null,[0,1,2,0],[0,-1],[3],['0']])assert(!pier.validTune(bad))
const replies=new Set()
for(let j=0;j<27;j++){
 const notes=[j%3,Math.floor(j/3)%3,Math.floor(j/9)]
 assert(pier.validTune(notes))
 for(const k of [0,1]){
  const scene=pier.harborArt(9,k,notes)
  assert.equal((scene.match(/data-beat=/g)||[]).length,3)
  replies.add(pier.replyFact(k,notes))
 }
}
assert.equal(replies.size,54)
for(let p=0;p<10;p++)for(const k of [0,1]){
 const scene=pier.harborArt(p,k,p<5?[]:[0,2,1])
 assert(scene.endsWith('</svg>')&&!/NaN|undefined/.test(scene),'harbor art '+p)
}
console.log('Teacup Harbor verified. Ten spreads, 27 tunes, two landmarks and 54 distinct memories.')
const gardenJs=read('dist/garden/garden.js')
for(const marker of ["location.hash==='#birthday'",'birthdayBookmark','your choice changed the birthday clearing'])assert(gardenJs.includes(marker),marker)
console.log('Egg birthday verified. Ten illustrated pages, equal sisters, two persistent endings and a direct route passed.')
let n=0
for(const f of fs.readdirSync('dist',{recursive:true})){
 const file=path.join('dist',f)
 if(f.endsWith('.js'))new vm.Script(read(file),{filename:f})
 if(!f.endsWith('.html'))continue
 const html=read(file)
 for(const [,url]of html.matchAll(/(?:href|src)="([^"]+)"/g)){
   if(/^(?:[a-z]+:|#|\/\/)/.test(url))continue
   const dest=path.join(path.dirname(file),url.split(/[?#]/)[0])
   assert(fs.existsSync(dest),file+' broken link '+url)
   if(dest.endsWith('/'))assert(fs.existsSync(path.join(dest,'index.html')),dest)
   n++
 }
}
console.log(n,'links and local assets verified. Five books rendered.',data.reduce((s,x)=>s+x[1].length,0),'pages. All six current paths and paired controls passed.')
const baseDir='dist/tomorrow/'
const crypto=require('node:crypto')
for (const line of read(baseDir+'data/sha256.txt').trim().split(/\r?\n/)){
 const [hash,file]=line.split(/\s+/)
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(baseDir+'data/'+file)).digest('hex'),hash,file)
}
assert.equal(read(baseDir+'data/atlas.csv').trim().split('\n').length,10001)
require('node:child_process').execFileSync(process.execPath,[baseDir+'analysis/crosscheck.cjs','0','199999','200000','501208','511208','999999'],{stdio:'inherit'})

{
 const context={window:{}}
 for(const file of ['labels','scotopic','partners','puzzles'])vm.runInNewContext(read('dist/senses/'+file+'.js'),context)
 const {labels,scotopic,partners,puzzles}=context.window
 for(const key of Object.keys(labels)){
   const {input,partner,onward,source}=partners[key]
   assert(input&&partner&&onward&&source.startsWith('https://'),key)
   const {options,answer,setup,reveal,why}=puzzles[key]
   assert(options.length===2&&options[answer]&&why,key)
   for(const [value,alternate] of [setup,reveal])assert(Number.isFinite(value)&&typeof alternate==='boolean',key)
   assert.notDeepEqual(setup,reveal,key)
 }
 assert.equal(scotopic.length,401)
 assert.equal(scotopic[507-380],Math.max(...scotopic))
 const exhibits=Object.values(labels)
 assert.equal(exhibits.length,8)
 assert.equal(exhibits.flatMap(e=>e.route).length,43)
 assert(exhibits.every(e=>e.parts.length===3))
 console.log('Human gallery verified. 24 anatomy labels, 43 pathway stops and the CIE scotopic peak at 507 nm.')
}

{
 const {ca,retinal,bonds,lys296}=vm.runInNewContext(read('dist/senses/rhodopsin.js')+'\nRHODOPSIN')
 assert.equal(ca.length,348)
 assert.equal(retinal.length,20)
 assert.deepEqual(lys296[0],ca[295])
 const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
 assert(bonds.some(([a,b])=>a===10&&b===11))
 for(const d of [distance(retinal[10],retinal[11]),distance(lys296.at(-1),retinal[14])])assert(d>1.2&&d<1.5,d)
 for(const f of ['forest/cover','earth/pacific','earth/flukes','earth/forest','earth/ice','earth/pack','earth/dew','senses/bee','senses/bloom','senses/garden']){
   const bytes=fs.readFileSync('dist/'+f+'.webp')
   assert.equal(bytes.toString('ascii',8,12),'WEBP',f)
   assert.equal(bytes.readUInt32LE(4)+8,bytes.length,f)
 }
 console.log('All eight prediction pairs, molecular landmarks in 1U19 and ten WebP assets checked.')
}

{
// Retinal geometry and source attribution.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const root='dist/senses'
const read=f=>fs.readFileSync(path.join(root,f),'utf8')
const plate=read('specimen-credits.html'),ctx={window:{}}
vm.runInNewContext(read('specimens.js'),ctx)
const expectations={NMO_87059:[38,34,572.37],NMO_53289:[19,14,72.37],NMO_53280:[52,47,53.83],NMO_110415:[41,40,99.7]}
for(const {id,name,points,url,swc,papers,tips,branches,span} of ctx.window.specimens){
 if(!Object.hasOwn(expectations,id))continue
 const counts=new Uint16Array(points.length)
 for(const [k,p] of points.entries()){
  const [x,y,z,r,parent,kind]=p
  assert(p.length===6&&p.every(Number.isFinite)&&r>0)
  if(k===0){assert(x===0&&y===0&&z===0&&kind===1&&parent===-1);continue}
  assert(parent>=0&&Number.isInteger(parent)&&parent<k&&(kind===2||kind===3))
  counts[parent]++
 }
 assert.equal(counts.slice(1).filter(n=>n===0).length,tips)
 assert.equal(counts.slice(1).filter(n=>n>1).length,branches)
 for(let a=0;a<3;a++){
  const v=points.slice(1).map(p=>p[a])
  assert(Math.abs(span[a]-(Math.max(...v)-Math.min(...v)))<.0001)
 }
 assert.deepEqual([tips,branches,span[0]],expectations[id])
 for(const text of [url,swc,id,name,...papers.map(a=>a[1]),tips+' traced tips',Math.round(span[0])+' µm wide'])assert(plate.includes(text),text)
 delete expectations[id]
}
assert.equal(Object.keys(expectations).length,0)
console.log('Four retinal specimens verified. Topology, projected widths, neurite spans and source links passed.')
}

{
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const root='dist/senses'
const read=f=>fs.readFileSync(path.join(root,f),'utf8')
const plate=read('skin-credits.html'),ctx={window:{specimens:[]}}
vm.runInNewContext(read('skin.js'),ctx)
const s=ctx.window.specimens[0]
assert(s.skin&&s.id==='NMO_149567'&&s.samples===13706)
for(const y of [s.url,s.ims,s.id,...s.papers.map(z=>z[1])])assert(plate.includes(y))
const counts=new Uint16Array(s.points.length),g=new Uint16Array(s.points.length),roots=[],sizes=[],lengths=[]
let f=-1
for(const [k,p] of s.points.entries()){
 const [x,y,z,r,parent,kind]=p
 assert(p.length===6&&p.every(Number.isFinite)&&r>0&&kind===3)
 assert(Number.isInteger(parent)&&parent<k&&parent>=-1)
 if(parent===-1){f++;roots.push(k);sizes.push(0);lengths.push(0)}
 g[k]=f;sizes[f]++
 if(parent!==-1){
  const q=s.points[parent];assert.equal(g[k],g[parent]);counts[k]++;counts[parent]++
  lengths[f]+=Math.hypot(x-q[0],y-q[1],z-q[2])
 }
}
assert(sizes.every(n=>n>1))
assert.equal(roots.length,138);assert.equal(s.filaments,138)
assert.equal(s.closures.length,14)
for(const [i,j] of s.closures){
 assert.equal(g[i],g[j])
 assert.deepEqual([...s.points[i].slice(0,4)],[...s.points[j].slice(0,4)])
 counts[j]+=counts[i];counts[i]=0
}
assert.equal(counts.filter(n=>n===1).length,750)
assert.equal(counts.filter(n=>n>=3).length,488)
assert.equal(s.ends.length,s.tips);assert.equal(s.tips,750)
assert.equal(s.forks.length,s.branches);assert.equal(s.branches,488)
assert(s.ends.every(j=>counts[j]===1));assert(s.forks.every(j=>counts[j]>=3))
assert.equal(lengths.indexOf(Math.max(...lengths)),115)
assert(Math.abs(lengths.reduce((m,x)=>m+x,0)/s.lengthUm-1)<.02)
for(let i=0;i<3;i++){
 const u=s.points.map(p=>p[i])
 assert(Math.abs(Math.max(...u)-Math.min(...u)-s.span[i])<.002)
}
console.log('138 epidermal filaments verified, 14 loop closures retained, 750 endpoints and 488 junctions checked.')
}

{
// Electric Forest.
// Exercise the actual renderer clocks, compartment topology, camera and controls.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const dir=path.join(__dirname,fs.existsSync(path.join(__dirname,'dist/forest'))?'dist/forest':'forest')
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8')
const sprites=[],ctx={
 createRadialGradient:()=>({addColorStop(){}}),clearRect(){},fillRect(){},moveTo(){},lineTo(){},beginPath(){},stroke(){},fill(){},arc(){},setLineDash(){},save(){},restore(){},bezierCurveTo(){},setTransform(){},clip(){},fillText(){},
 drawImage(img,...p){assert(p.every(Number.isFinite));sprites.push(1)},
 putImageData(){},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}}
}
function element(){
 const handlers={}
 return {style:{},getContext:()=>ctx,open:false,querySelector:element,clientWidth:860,clientHeight:540,
  setAttribute(k,v){this[k]=String(v)},addEventListener(k,v){handlers[k]=v},showModal(){this.open=true},close(){this.open=false;handlers.close?.()}}
}
const ids=new Map(Array.from(html.matchAll(/id="([a-zA-Z0-9]+)"/g),m=>[m[1],element()]))
function el(id){assert(ids.has(id),'Missing '+id);return ids.get(id)}
const world={location:{hash:''},innerWidth:720,innerHeight:480,devicePixelRatio:1,requestAnimationFrame:()=>1,cancelAnimationFrame(){},ResizeObserver:class{observe(){}},setTimeout(){},clearTimeout(){},matchMedia:()=>({matches:false}),window:{addEventListener(){}},document:{getElementById:el,createElement:element,addEventListener(){}},assert}
vm.createContext(world)
for(const file of ['cells.js','grove.js','paths.js','lens.js'])vm.runInContext(fs.readFileSync(path.join(dir,file),'utf8'),world,{filename:file})
vm.runInContext(`
for(let i=0;i<3;i++){
 const b=trees.find(x=>x.i===i)
 traceFrom(b,b.crown)
 assert.equal(b.axon.length-1,[80,13,101][i])
 assert.equal(round(10*b.tip),[7476,7546,5711][i])
 assert.equal(round(10*b.reach[2]),[960,210,1209][i])
 for(const [index,fraction] of [[b.crown,1],[b.side,.53],[b.n[b.crown].parent,.27]]){
 traceFrom(b,index,fraction)
 const active=new Set()
 for(let k=index;k>0;k=b.n[k].parent)active.add(k)
 assert.equal(b.seq.length,active.size+1)
 assert.equal(b.n[index].start,0)
 assert.equal(b.n[index].extent,fraction)
 for(let k=1;k<b.n.length;k++){
  const a=b.n[k],p=b.n[a.parent],out=a.type===2
  assert(a.parent>=0&&a.parent<k&&a.path>p.path)
  assert(p.type===1||p.type===a.type)
  if(!out&&!active.has(k)){assert.equal(a.extent,0);continue}
  assert(a.start<a.stop)
  assert(out?a.start>=departure:a.stop<=arrival)
  assert.equal(front(a,a.start),out?0:k===index?fraction:1)
  assert.equal(front(a,a.stop),out?1:0)
  assert.equal(onSegment(a,a.start),true)
  assert.equal(onSegment(a,a.stop),false)
  if(p.type!==1)assert.equal(out?p.stop:p.start,out?a.start:a.stop)
 }
 for(let j=0;j<1200;j++){
  const t=j/200,at=b.n.filter(a=>onSegment(a,t))
  if(t<arrival){assert.equal(at.length,1);assert(active.has(b.n.indexOf(at[0])))}
  if(t>=arrival&&t<departure){assert.equal(at.length,0);assert(flare(t)>.999)}
  if(t>=departure&&t<finish){assert.equal(at.length,1);assert.equal(at[0].type,2)}
 }
 }
}
for(const [w,h] of [[360,740],[960,640],[720,360]]){
 innerWidth=w;innerHeight=h;resize()
 for(let i=0;i<3;i++){
  launchRide(trees.find(b=>b.i===i))
  let prev=0
  for(let j=0;j<680;j++){
   advance(.05)
   if(!ride)break
   assert(ride.clock>=prev)
   prev=ride.clock
   if(ride.s<2.5||ride.s>27.5)continue
   basis()
   const p=sample(ride.clock<departure?ride.tree.seq:ride.tree.axon,ride.length)
   project(p.x,p.y,p.z+ride.z-cam.z)
   assert(abs(X/W-.5)<.17&&abs(Y/H-.5)<.17)
  }
  advance(.5);assert.equal(mode,'tour')
 }
 const c=$('cellView');c.clientWidth=w;c.clientHeight=h*.64
 $('trace').onclick()
 for(let i=0;i<3;i++){
  $('sample').value=i;$('sample').onchange()
  $('switchBranch').onclick()
  assert($('explain').textContent.includes('basal'))
  $('switchBranch').onclick()
  assert($('explain').textContent.includes('apical'))
  for(const id of ['soma','axon','dendrites']){
   $(id).onclick();assert.equal($(id)['aria-pressed'],'true')
   assert($('explain').textContent.length>50)
  }
  $('progress').value=530;$('progress').oninput();assert.equal($('axon')['aria-pressed'],'true')
  $('rewind').onclick();assert.equal($('dendrites')['aria-pressed'],'true')
 }
 $('leaveLens').onclick();assert(!$('lens').open)
}
$('branchTour').onclick()
assert.equal($('guidePanel').hidden,false);assert.equal($('traceControls').hidden,true)
assert.equal($('guide0')['aria-pressed'],'true')
assert($('guideText').textContent.includes('44 dendritic forks'))
for(let i=0;i<6;i++){
 $('guide'+i).onclick()
 assert.equal($('guide'+i)['aria-pressed'],'true')
 assert($('guideTitle').textContent.length>8)
 assert($('guideText').textContent.length>80)
}
$('guideNext').onclick();assert.equal($('guide0')['aria-pressed'],'true')
$('guidePrev').onclick();assert.equal($('guide0')['aria-pressed'],'true')
$('sample').value=2;$('sample').onchange()
assert($('guideText').textContent.includes('50 dendritic forks'))
$('leaveLens').onclick();assert(!$('lens').open)
$('measure').onclick()
for(let i=0;i<3;i++){
 $('sample').value=i;$('sample').onchange()
 assert(!$('ruler').hidden&&$('guidePanel').hidden&&$('traceTools').hidden)
 const tip=[747.6,754.6,571.1][i]
 assert.equal($('along').textContent,tip+' µm')
 const straight=[567.7,638.8,514.8][i]+' µm'
 assert.equal($('direct').textContent,straight)
 for(let k=0;k<5;k++)$('zoomIn').onclick()
 assert($('zoomIn').disabled)
 $('cellView').onkeydown({key:'ArrowRight',preventDefault(){}})
 assert.equal($('direct').textContent,straight)
 for(let k=0;k<5;k++)$('zoomOut').onclick()
 assert($('zoomOut').disabled)
 $('otherPath').onclick()
 assert.equal($('along').textContent,[139.9,139.2,240.5][i]+' µm')
 $('otherPath').onclick()
 $('pin').value=0;$('pin').oninput()
 assert($('sendPin').disabled)
 for(const label of ['along','direct','extra'])assert.equal($(label).textContent,'0.0 µm')
 $('pin').value=500;$('pin').oninput()
 assert(!$('sendPin').disabled)
 const half=$('along').textContent
 assert(Math.abs(parseFloat(half)-tip/2)<.051)
 assert(Math.abs(parseFloat(half)-parseFloat($('direct').textContent)-parseFloat($('extra').textContent))<.001)
 $('sendPin').onclick()
 assert($('ruler').hidden&&!$('traceTools').hidden)
 assert($('explain').textContent.includes(half))
 $('measureTrace').onclick()
 assert.equal($('along').textContent,half)
}
$('pairMode').onclick()
for(let i=0;i<3;i++){
 $('sample').value=i;$('sample').onchange()
 assert.equal($('along').textContent,[202.5,428.6,345.2][i]+' µm')
 assert.equal($('direct').textContent,[18.7,30.9,15.8][i]+' µm')
 $('goFork').onclick()
 assert.equal($('fromA').textContent,'At fork · '+[130.1,185.5,178.7][i]+' µm')
 $('atB').onclick()
 assert.equal($('fromA').textContent,'At B · '+$('along').textContent)
 $('neighbors').onclick()
 assert.equal($('along').textContent,[194.5,485,294.6][i].toFixed(1)+' µm')
 $('atA').onclick()
 assert.equal($('fromA').textContent,'At A · 0.0 µm')
}
$('singleMode').onclick()
assert(!$('singleSlide').hidden&&$('twoStops').hidden)
$('leaveLens').onclick()
pause();const then=t;advance(.5);assert.equal(then,t)
Object.assign(cam,{x:0,y:4,z:0,yaw:0,pitch:.2})
draw()
const firstTree=trees[0],soma=firstTree.n[0]
pulseTree(soma.px/dpr,soma.py/dpr)
assert.equal(recent,firstTree)
const side=firstTree.n[firstTree.index]
assert.equal(side.type,3)
assert(side.px>0&&side.px<W&&side.py>0&&side.py<H)
const leaf=firstTree.n.find(a=>a.type===3&&a.d>.24&&a.px>20&&a.px<W-20&&a.py>20&&a.py<H-20&&a.path>35)
const p=firstTree.n[leaf.parent],x=mix(p.px,leaf.px,.5),y=mix(p.py,leaf.py,.5)
pulseTree(x/dpr,y/dpr);assert.equal(recent.manual,t)
const start=recent.seq.at(-1)
project(start.x,start.y,start.z+wrap(recent.z-cam.z))
assert(hypot(X-x,Y-y)<2*dpr)
advance(.1);draw();assert.equal(trees.flatMap(b=>b.heads).length,1)
$('trace').onclick();assert($('explain').textContent.includes(recent.tip.toFixed(1)+' µm'))
$('leaveLens').onclick()
launchRide();assert.equal(ride.length,recent.tip);advance(2.5);draw()
`,world)
assert(sprites.length>100)
console.log('Three branch rulers passed. Checked zoom limits, rotation, both arbors and transfer to the signal viewer.')
console.log('Electric Forest passed · 194 axon points, single-branch selection, inward travel, soma timing, outward propagation, nine camera rides and viewer controls.')
}

// Every possible pair of kicks from a bounded history at 25% carry.
{
 const tide=require('./dist/memory/tide/tide.js')
 const kicks=[-17,-15,15,17]
 for(let start=-23;start<=23;start++)for(const old of kicks)for(const last of kicks){
  const prev=tide.fade(start,5)+old
  const now=tide.fade(prev,5)+last
  assert(Math.abs(prev)<=23 && Math.abs(now)<=23)
  assert.equal(Math.sign(now),Math.sign(last))
  assert.equal(Math.sign(tide.residual(now)),Math.sign(old))
 }
 for(const p of [.1,.5,.9]){
  const world=tide.ocean(p,1)
  const mirror={...world,side:world.side.map(x=>-x)}
  const data=tide.sweep(p)
  assert.equal(data.length,20)
  for(const {k,runs} of data){
   const a=tide.run(world,p,k,true),b=tide.run(mirror,p,k,true)
   assert.equal(a.drive,b.drive)
   assert.equal(a.hits,runs[0].hits)
   a.steps.forEach(({x,y},i)=>{
    assert(x===-b.steps[i].x && y===b.steps[i].y)
    assert(Math.abs(x)<=350 && y<=350)
   })
  }
  const {mean,half}=data[5].gap
  assert(p===.5?Math.abs(mean)+half<3:mean-half>30)
 }
 assert.equal(tide.csv().trim().split('\n').length,5761)
 console.log('Paddle sweep verified. 752 two-kick cases, mirrored trajectories, three paired intervals and 5,760 export rows passed.')
}

// The three flights must have one answer under every shuffle and target.
{
 const flights=require('./dist/senses/flight-model.js')
 let cases=0
 for(let stage=0;stage<3;stage++){
  const configs=new Set()
  for(const first of [.1,.4,.8])for(const second of [.25,.75])for(const target of [.1,.6,.9]){
   const draws=[first,second,target]
   const state=flights.make(stage,()=>draws.shift())
   configs.add([state.target,...state.choices].join(','))
   const answer=state.choices.indexOf(state.target)
   assert.equal(new Set(state.choices).size,3)
   assert(answer>=0)
   if(stage<2)assert.equal(flights.match(state,answer),state)
   const ready={...state,uv:true,covered:stage===1}
   for(let i=0;i<3;i++){
    const result=flights.match(ready,i)
    assert.equal(result.done,i===answer)
    if(!result.done){
     assert.deepEqual(flights.match(result,i).miss,[i])
     assert(flights.match(result,answer).done)
    }else{
     assert(!result.covered)
     assert.equal(flights.match(result,(i+1)%3),result)
    }
   }
  }
  assert.equal(configs.size,[6,12,18][stage])
  cases+=configs.size
 }
 for(const id of [3,4,5]){
  const points=flights.dots(id)
  assert.equal(new Set(points.map(p=>p.join(','))).size,12)
  for(const [x,y] of points)assert(Math.hypot(x-100,y-100)<=73)
 }
 assert(read('dist/senses/pond.js').includes("href='flights.html'"))
 console.log(cases+' bee puzzles passed. Unique matches, hidden clues, retries and three twelve-spot scent maps verified.')
}

// Independently walk an undirected graph of the raw integer data.
// Count each pair once, including routes whose only shared point is the soma.
{
 const {cells,tipRoute,tipAt}=vm.runInNewContext(read('dist/forest/cells.js')+'\n'+read('dist/forest/paths.js')+'\n({cells,tipRoute,tipAt})')
 let checked=0
 for(const rows of cells){
  const adj=rows.map(()=>[])
  const n=rows.map(([x,y,z,r,parent,d],i)=>{
   if(i){adj[i].push(parent);adj[parent].push(i)}
   return {x:x/100,y:y/100,z:z/100,parent,path:d/10}
  })
  for(let a=1;a<n.length;a++)if(adj[a].length===1&&rows[a][6]>=3){
   const walk=[[a,-1,0]]
   while(walk.length){
    const [b,prev,len]=walk.pop()
    if(b>a&&adj[b].length===1&&rows[b][6]>=3){
     const route=tipRoute(n,a,b)
     assert(Math.abs(route.path-len/10)<1e-8)
     assert(Math.abs(route.direct-Math.hypot(...[0,1,2].map(k=>rows[a][k]-rows[b][k]))/100)<1e-8)
     assert.equal(route.fork,route.ids.reduce((p,q)=>rows[p][5]<rows[q][5]?p:q))
     for(const [d,id] of [[0,a],[route.first,route.fork],[route.path,b]]){
      const point=tipAt(n,route,d,1.7)
      for(const key of ['x','y','z'])assert(Math.abs(point[key]-n[id][key])<1e-7)
     }
     checked++
    }
    for(const j of adj[b])if(j!==prev)walk.push([j,b,len+Math.abs(rows[b][5]-rows[j][5])])
   }
  }
 }
 assert.equal(checked,4918)
 console.log(checked+' dendritic tip pairs verified by independent tree walks, with 3D chords, meeting points and both ends.')
}

{
 const {flight,coast,ahead,dt}=require('./dist/letters/picnic-model.js')
 let count=0
 for(const speed of [0,.85,1]){
  const {frames,pie,touch}=flight(speed)
  assert.equal(touch,speed===0)
  assert.equal(pie>=0,speed===1)
  const closest=Math.min(...frames.map(p=>Math.hypot(p.x,p.y)))
  if(speed){
   // Analytic periapsis and period from the starting energy, GM = r0 = 1.
   assert(Math.abs(closest-speed**2/(2-speed**2))<.0001)
   assert(Math.abs((frames.length-1)*dt-2*Math.PI/(2-speed**2)**1.5)<dt*1.1)
  }else assert(closest<=.5 && closest>.49)
  for(const [i,p] of frames.entries()){
   count++
   const r=Math.hypot(p.x,p.y)
   assert(Math.abs(p.x*p.vy-p.y*p.vx-speed)<1e-10)
   assert(Math.abs((p.vx**2+p.vy**2)/2-1/r-speed**2/2+1)<.0001)
   if(speed===1)assert(Math.hypot(p.x+Math.cos(i*dt),p.y+Math.sin(i*dt))<.0001)
   if(i%40===0){
    const n=touch?Math.min(146,frames.length-1-i):146
    const q=coast(p,n),a=ahead(p,n).at(-1)
    assert(Math.abs((q.x-p.x)*p.vy-(q.y-p.y)*p.vx)<1e-10)
    assert(Math.hypot(a.x,a.y)<Math.hypot(q.x,q.y))
    if(i+n<frames.length)assert.deepEqual(a,frames[i+n])
   }
  }
 }
 console.log(count+' Moon positions checked against orbital mechanics, with three endings and tangent comparisons.')
}

{
 const N=require('./dist/memory/tide/noise.js'),T=require('./dist/memory/tide/tide.js')
 const round=x=>Math.sign(x)*Math.round(Math.abs(x)/4)
 // Independently enumerate the past labels by retaining the last two pushes.
 let states=new Map([[0,[0,0]]])
 for(let i=0;i<16;i++){
  const next=new Map()
  for(const [x,[last]] of states)for(const j of [-17,-15,15,17]){
   const key=round(x)+j, pair=[Math.sign(j),last]
   if(next.has(key))assert.deepEqual(next.get(key),pair)
   next.set(key,pair)
  }
  states=next
 }
 assert.equal(states.size,28)
 assert.deepEqual([...states.keys()].sort((a,b)=>a-b),N.states)
 const csv=N.csv().trim().split('\n').slice(1)
 assert.equal(csv.length,7488)
 let row=0
 for(const p of [.9,.1,.5]){
  const worlds=Array.from({length:96},(_,i)=>T.ocean(p,i+1))
  for(let a=0;a<=12;a++)for(const variable of [false,true]){
   const errors=[],pred=new Map(),r=N.reader(a,variable)
   for(let e=-a;e<=a;e++)if(variable||Math.abs(e)===a)errors.push(e)
   for(let v=-35;v<=35;v++){
    const xs=[...states.keys()].filter(x=>errors.includes(v-x))
    if(!xs.length)continue
    const votes=xs.map(x=>states.get(x)[1])
    const b=r.bins.find(b=>b.value===v)
    assert.deepEqual(b.xs,xs.sort((i,j)=>i-j))
    assert.equal(b.mixed,new Set(votes).size===2)
    if(a===8&&!variable)assert.equal(xs.length,1)
    const total=votes.reduce((s,x)=>s+x,0)
    pred.set(v,((p===.1?-total:total)<0)?-1:1)
   }
   assert.equal(pred.size,r.bins.length)
   for(const [index,w] of worlds.entries()){
    let x=0,y=0,h=0,c=0,d=0
    for(let i=0;i<640;i++){
     if(i>=128)for(const e of errors){
      h+=+(pred.get(x+e)===w.side[i])
      c+=+(pred.get(y+e)===w.side[i])
     }
     x=round(x)+w.side[i]*w.kick[i]
     y=round(y)+w.kick[i]
     d+=w.kick[i]
    }
    assert.equal(csv[row++],[p,index+1,.25,128,512,d,variable?'uniform':'edges',a,errors.length,h,c,512*errors.length].join(','))
   }
  }
 }
 console.log('Crooked compass passed · all 28 states, both error laws, every prediction and all 7,488 paired rows independently reproduced.')
}

{
 const rain=require('./dist/senses/rain-model.js')
 const gains=[1,.94,1.05,.91,1.02,.97,1.04,.92]
 function expected(source,leg,size){
  const gap=Math.abs(source-leg)
  return Math.round(size*gains[leg]/gains[source]*Math.exp(-.72*Math.min(gap,8-gap)**2))
 }
 let cases=0
 for(let r=0;r<8;r++){
  const showers=rain.game(r,r%2?-1:1)
  assert.equal(showers.length,3)
  for(const [j,t] of showers.entries()){
   for(let i=0;i<8;i++){
    const b=expected(t.big,i,100),s=expected(t.small,i,[34,29,22][j])
    assert.equal(t.both[i],b+s)
    assert.equal(t.residual[i],s)
    assert.equal(t.heavy[i],b)
    assert.equal(rain.act('big',t,i),i===t.big?'subtract':'big')
    assert.equal(rain.act('subtract',t,i),'subtract')
    assert.equal(rain.act('small',t,i),i===t.small?'found':'small')
    if(i!==t.big)assert(t.both[i]<t.both[t.big])
    if(i!==t.small)assert(t.residual[i]<t.residual[t.small])
   }
   assert.equal(rain.act('subtract',t,'remove'),'small')
   assert.equal(t.both.filter(x=>x>t.both[t.runner]).length,1)
   assert.equal(t.runner===t.small,j===2)
   cases++
  }
 }
 assert(webHtml.includes('href="rain.html"'))
 assert(read('dist/journal/index.html').includes('../senses/rain.html'))
 console.log(cases+' two-drop puzzles verified across all orientations, including retries, subtraction and misleading second peaks.')
}
const glassTest=vm.runInNewContext(['art','glass'].map(name=>read('dist/garden/'+name+'.js')).join('\n')+'\n({glassValid,glassArt,glassFact,glassLandmark})')
const glassFacts=new Set(),glassHouses=new Set()
for(let i=0;i<6;i++)for(let j=0;j<6;j++)for(const pick of [0,1]){
 const m={p:10,dyes:[i,j],pick}
 assert.equal(glassTest.glassValid(m),i!==j)
 if(i===j)continue
 glassFacts.add(glassTest.glassFact(m))
 glassHouses.add(glassTest.glassLandmark(m))
 for(let p=0;p<=10;p++){
  const page={p,dyes:m.dyes.slice(0,Math.max(0,p-5)),pick:p<=7?null:pick}
  assert(glassTest.glassValid(page))
  const art=glassTest.glassArt(page,p!==6&&p!==8)
  assert(art.endsWith('</svg>')&&!/undefined|NaN/.test(art))
 }
 assert.notEqual(glassTest.glassArt(m,false),glassTest.glassArt(m,true))
}
for(const dyes of [null,[],[1],[1,'3'],[0,6],[1,2,3]])assert(!glassTest.glassValid({p:10,pick:1,dyes}))
assert.equal(glassFacts.size,60)
assert.equal(glassHouses.size,60)
console.log('Glasshouse Hill passed · 660 spreads, 60 memories and 60 landmarks.')
{
 const {Harp,cells}=vm.runInNewContext(read('dist/forest/cells.js')+'\n'+read('dist/forest/harp-model.js')+'\n({Harp,cells})')
 const expected=[[38,40,47,52,57,59,69,74],[38,40,50,52,57,59,64,76],[40,42,52,54,57,59,62,66]]
 let tests=0
 for(const [s,points] of cells.entries()){
  const keys=Harp.keys(points)
  assert.deepEqual(Array.from(keys,k=>k.midi),expected[s])
  const ends=points.map((v,i)=>i).filter(i=>points[i][6]>=3&&!points.some(p=>p[4]===i))
  for(const k of keys){
   assert.equal(ends[k.tip-1],k.id)
   assert.equal(k.path[0],k.id);assert.equal(k.path.at(-1),0)
   let d=0
   for(let i=1;i<k.path.length;i++){
    const a=points[k.path[i-1]],b=k.path[i]
    assert.equal(a[4],b);assert(a[6]>=3);assert(a[5]>=points[b][5]);d+=a[5]-points[b][5]
   }
   assert.equal(k.length,d/10);assert(Math.abs(k.hz-220*2**((k.midi-57)/12))<1e-6)
  }
  for(const bpm of [56,100,156])for(let mask=0;mask<256;mask++){
   const score=Harp.motif.map((v,i)=>mask&(1<<i)?null:v)
   const file=Buffer.from(Harp.song(keys,score,bpm))
   assert.equal(file.toString('ascii',0,4),'MThd');assert.equal(file.readUInt16BE(12),96)
   assert.equal(file.toString('ascii',14,18),'MTrk');assert.equal(file.readUInt32BE(18),file.length-22)
   assert.equal(file.readUIntBE(26,3),Math.round(6e7/bpm))
   let i=32,time=0
   function advance(){let delta=0,b;do{b=file[i++];delta=delta*128+(b&127)}while(b&128);time+=delta}
   for(const [j,v] of score.entries())if(v!==null){
    advance();assert.equal(time,j*96);assert.equal(file[i++],144);assert.equal(file[i++],expected[s][v]);assert(file[i++]>0)
    advance();assert.equal(time,j*96+76);assert.equal(file[i++],128);assert.equal(file[i++],expected[s][v]);assert.equal(file[i++],0)
   }
   advance();assert.equal(time,768);assert.equal(file.subarray(i).toString('hex'),'ff2f00');tests++
  }
 }
 console.log('Dendrite Harp passed · 24 tip-to-soma routes and '+tests+' MIDI files with every rest pattern.')
}
{
 const lens=require('./dist/earth/lens-model.js')
 // Independent Cartesian Snell check. Refracting a unit direction through
 // a boundary scales its tangential component by n_in / n_out.
 function bend([u,v],[x,z],ratio){
  const t=(u*z-v*x)*ratio,k=Math.sqrt(1-t*t)
  return [t*z+k*x,-t*x+k*z]
 }
 for(let k=-98;k<=98;k++){
  const b=k/100,f=-Math.sqrt(1-b*b)
  const [u,v]=bend([0,1],[-b,-f],.75)
  const length=-2*(b*u+f*v),x=b+u*length,z=f+v*length
  const [p,q]=bend([u,v],[x,z],4/3)
  for(const d of [5,9]){
   const ray=lens.ray(b,d)
   assert(Math.abs(ray.source-(x+p*(d-z)/q))<1e-9)
   assert(Math.abs(lens.ray(b,d,1).source-b)<1e-10)
  }
 }
 for(let i=-100;i<=100;i++){
  const x=i/100,a=lens.locate(x,5),b=lens.locate(x,9)
  assert(Math.abs(a.source-x)<1e-8&&Math.abs(b.source-x)<1e-8)
  if(i)assert(a.b*x<0&&b.b*x<0&&Math.abs(b.b)<Math.abs(a.b))
 }
 for(const d of [5,9]){
  const m=lens.map(101,721,9,d),mid=50*101+50
  assert.equal(m[mid],360*721+360)
  assert(m[mid+15]%721<360&&m[mid-15]%721>360)
  assert(m[mid+1515]<m[mid]&&m[mid-1515]>m[mid])
  assert.equal(m[0],-1)
 }
 assert(earthHtml.includes('id="lensButton"')&&earthJs.includes("$('lensButton').hidden=i!==3"))
 console.log('Dew lens passed · 394 vector ray comparisons, 201 daisy positions and both image axes.')
}
{
 const {frame,start,port,length,level}=require('./dist/letters/post-model.js')
 const close=(a,b)=>assert(Math.abs(a-b)<1e-8)
 for(let i=0;i<=1000;i++){
  const t=i/1000,w=frame('wave',t),c=frame('current',t),mix=frame('both',t)
  close(c.letter.x,start+t*length);close(c.letter.y,level)
  close(w.crest,c.letter.x);assert.equal(c.crest,null)
  close(w.point(w.crest).y,level-44)
  close(mix.point(w.crest).x,mix.crest)
  assert.equal(mix.passed,i>=500);assert.equal(w.passed,i===1000)
  assert.equal(mix.received,i===1000);assert.equal(c.received,i===1000)
  assert.equal(w.received,false)
  for(const depth of [0,40,82,124,166]){
   const p=w.point(start,depth),q=mix.point(start,depth)
   close(Math.hypot(p.x-start,p.y-level-depth),44*Math.exp(-2*Math.PI*depth/length))
   close(q.x,p.x+t*length);close(q.y,p.y)
  }
 }
 close(frame('wave',1).letter.x,start);close(frame('both',1).letter.x,port)
 assert(read('dist/letters/read.js').includes("location.hash==='#wave'"))
 assert(read('dist/journal/index.html').includes('../letters/#wave'))
 console.log('Sea post verified · 3,003 frames, five depths, crest and letter arrivals.')
}
{
 const H=require('./dist/memory/tide/latch.js')
 const step=(x,u,g)=>Math.sign(x)*(Math.floor(Math.abs(x)*.5)+g)+u
 let cases=0
 for(const n of H.holds)for(let a=0;a<=12;a++)for(const d of H.devices){
  const rows=H.probes(a,n,d)
  for(const r of rows){
   let x=12*(d[2]?1:r.first)
   for(let i=0;i<n;i++)x=step(x,a*(d[2]?1:r.second),d[1])
   assert(r.x===x&&Math.abs(x)<=36)
   const mirror=rows.find(s=>s.first===-r.first&&s.second===-r.second)
   assert(mirror.x===(d[2]?x:-x))
  }
  for(const world of ['first','second','random']){
   const results=[false,true].map(full=>H.score(rows,world,full))
   const values=[...new Set(rows.map(r=>r.x))]
   let best=0
   for(let mask=0;mask<2**values.length;mask++){
    let hits=0
    for(const r of rows)for(let j=0;j<10;j++){
     const actual=world==='random'?(j<5?1:-1):r[world]*(j<9?1:-1)
     hits+=actual===(mask>>values.indexOf(r.x)&1?1:-1)
    }
    best=Math.max(hits,best)
   }
   assert.equal(results[1].accuracy,best*2.5)
   assert(results[0].accuracy<=results[1].accuracy)
   if(world==='random'||d[2])assert(results.every(r=>r.accuracy===50))
   cases++
  }
 }
 for(const g of [0,6]){
  const {up,down}=H.loop(g,32)
  for(const [j,u] of H.winds.entries())for(const x of [up[j],down[j]])assert(x===step(x,u,g))
  assert(up[12]===-2*g&&down[12]===2*g)
 }
 const hit=(a,world,full)=>H.devices.map(d=>H.score(H.probes(a,32,d),world,full).accuracy)
 assert.deepEqual(hit(4,'first',false),[90,50,50,50])
 assert.deepEqual(hit(4,'second',false),[50,90,50,50])
 assert.deepEqual(hit(4,'first',true),[90,90,50,50])
 assert.deepEqual(hit(6,'first',true),[50,90,50,50])
 const csv=H.csv().trim().split('\n')
 assert.equal(csv.length,4045);assert(csv.every(line=>line.split(',').length===12))
 console.log('Hysteresis passed · '+cases+' conditions against exhaustive readers, fixed points and 4,044 CSV rows.')
}
{
 const S=require('./dist/senses/current.js')
 for(const k of [-.5,0,1]) for(let d=2;d<=8;d++){
   const peak=S.voltage(0,d,k)
   assert(Math.abs(S.voltage(S.width(d)/2,d,k)-peak/2)<1e-10)
   assert.equal(S.voltage(0,d*2,k)*4,peak)
   for(let x=-10;x<=10;x++){
     const potential=(a,b)=>S.voltage(a,b,k)/100-b
     const h=.00001, [u,v]=S.field(x,d,k)
     assert(Math.abs(u+(potential(x+h,d)-potential(x-h,d))/(2*h))<1e-8)
     assert(Math.abs(v+(potential(x,d+h)-potential(x,d-h))/(2*h))<1e-8)
   }
 }
 console.log('Knifefish · 441 field samples checked against potential, half-height widths and distance law verified.')
}
{
 const sea=vm.runInNewContext(['art','socks'].map(name=>read('dist/garden/'+name+'.js')).join('\n')+'\n({sockValid,sockWords,sockArt,sockPort,sockFact})')
 const memories=new Set(),ports=new Set()
 for(let i=0;i<27;i++)for(const pick of [0,1]){
  const code=[i%3,Math.floor(i/3)%3,Math.floor(i/9)]
  for(let p=0;p<=11;p++){
   const m={p,code:p<5?[]:code,pick:p<7?null:pick}
   assert(sea.sockValid(m))
   assert(sea.sockWords(m).length>20)
   const art=sea.sockArt(m)
   assert(art.endsWith('</svg>')&&!/undefined|NaN|null/.test(art))
   if(p===11){memories.add(sea.sockFact(m));ports.add(sea.sockPort(m))}
  }
 }
 for(const code of [null,[],[1,2],[1,2,3],[1,1,'2']])assert(!sea.sockValid({p:11,code,pick:1}))
 assert.equal(memories.size,54);assert.equal(ports.size,54)
 assert(gardenJs.includes("location.hash==='#socks'")&&gardenJs.includes('place=[f.places?.socks'))
 console.log('Sock Sea passed · 648 spreads, 54 distinct harbors and 54 Fig memories.')
}
{
 const {cells,passageTree}=vm.runInNewContext(read('dist/forest/cells.js')+'\n'+read('dist/forest/passage-model.js')+'\n({cells,passageTree})')
 let tips=0,forks=0
 cells.forEach((c,i)=>{
  const tree=passageTree(c),parents=new Set(c.map(v=>v[4]))
  for(const type of [3,4]){
   const longest=tree.route(tree.longest(type))
   assert.equal(-longest.start,type===4?[7476,7546,5711][i]:[1399,1392,2405][i])
   assert.equal(longest.end,[960,210,1209][i])
   assert.equal(longest.ids.filter(j=>c[j][6]===2).length,[80,13,101][i])
  }
  c.forEach((v,tip)=>{
   if(v[6]<3||parents.has(tip))return
   tips++
   const p=tree.route(tip)
   p.ids.forEach((j,k)=>{
    if(k){
     assert(p.marks[k]>p.marks[k-1])
     assert(p.marks[k]<=0?c[p.ids[k-1]][4]===j:c[j][4]===p.ids[k-1])
    }
    assert(p.at(p.marks[k]).every((x,n)=>x===c[j][n]))
   })
   for(const f of p.forks){
    forks++
    const alt=tree.route(f.alt)
    assert(!parents.has(f.alt))
    assert.equal(f.branch.at(-1),f.id)
    assert.equal(alt.ids.find(j=>p.ids.includes(j)),f.id)
    assert.deepEqual(alt.ids.slice(alt.ids.indexOf(f.id)),p.ids.slice(p.ids.indexOf(f.id)))
    assert.deepEqual(alt.at(f.d),p.at(f.d))
   }
  })
 })
 console.log('Quiet path verified · '+tips+' dendritic tips and '+forks+' alternate routes to shared forks.')
}

// One view spans the full sky. A flat air-to-water interface compresses it.
{
 const {apparent,sky}=require('./dist/earth/dive.js')
 assert.equal(apparent(0),0)
 assert.equal((2*apparent(90)).toFixed(1),'96.5')
 assert.equal(apparent(68).toFixed(1),'43.8')
 for(let i=1;i<=900;i++){
  const angle=i/10
  assert(apparent(angle)>apparent(angle-.1))
  assert(apparent(angle)<angle)
  assert(Math.abs(sky(apparent(angle))-angle)<.00001)
 }
 assert(earthHtml.includes('href="dive.html"'))
 assert(fs.readFileSync('./dist/earth/dive.html','utf8').includes('./#calf'))
}

{
 const layout=require('./dist/letters/sock.js')
 for(let i=0;i<=1000;i++){
  const a=layout(true,i),b=layout(false,i)
  assert(Math.abs(a.x+b.x-800)<1e-9 && a.star+b.star===800)
  assert(a.y===b.y && a.y>96 && a.y<160)
  for(const p of [a,b]){
   const gap=p.line.match(/H([\d.]+)M([\d.]+)/)
   assert(gap && Math.abs((Number(gap[1])+Number(gap[2]))/2-p.x)<1e-9)
   assert(p.x>=60 && p.x<=740 && p.scale>=.5)
  }
 }
 assert(read('dist/letters/read.js').includes("location.hash==='#sock'"))
 assert(read('dist/journal/index.html').includes('../letters/#sock'))
 console.log('Bea’s sock passed · 2,002 positions, mirrored eyes and centered thread gaps.')
}

{
 const F=require('./dist/memory/tide/fork.js')
 const source=read('dist/tomorrow/replay.js')
 const replay=vm.runInNewContext(source+'\nreplayWorld',{Math,Uint32Array,Uint8Array})
 const hits=[22985,2627,12801]
 for(let mode=0;mode<3;mode++){
  const batch=F.batch(mode,2,replay)
  assert.equal(batch.reduce((a,r)=>a+r.scores[0].hits,0),hits[mode])
  for(const d of [1,2]){
   const {mean,half}=F.summary(batch,0,d)
   if(mode===0)assert(mean-half>0)
   if(mode===1)assert(mean+half<0)
  }
  for(const r of batch){
   assert.equal(r.scores[0].recalled,256)
   const facts=F.run(r.id,0,2,replay,true)
   const fork=F.run(r.id,mode,2,replay,true)
   assert.deepEqual(fork.food.slice(0,256),facts.food.slice(0,256))
   for(let d=0;d<3;d++)for(const key of ['x','bet','left','right'])
    assert.equal(fork.scores[d].rows[0][key],facts.scores[d].rows[0][key])
   if(mode===1)for(let j=256;j<512;j++)
    assert.equal(r.food[j]*r.food[j-2],-facts.food[j]*facts.food[j-2])
   const m=F.score(r.food.map(x=>-x),2,1,true)
   assert(m.rows.every((row,j)=>row.x===fork.scores[1].rows[j].x))
   assert.deepEqual(F.score(r.food,0,0,true).rows,fork.scores[2].rows)
  }
 }
 assert.equal(F.csv(replay).trim().split('\n').length,7201)
 console.log('Midnight fork passed · 76,800 older sides, matched starts, reversal, symmetry and 7,200 CSV rows.')
}

{
 const F=require('./dist/memory/tide/fork.js'),N=require('./dist/memory/tide/nine.js')
 const replay=vm.runInNewContext(read('dist/tomorrow/replay.js')+'\nreplayWorld',{Math,Uint32Array,Uint8Array})
 for(const k of [2,5]){
  const {paths,bet}=N.twins(F,replay,k)
  assert.equal(paths[0][5],k===5?9:7)
  assert.equal(paths[1][5],9)
  assert.equal(bet.bet,k===5?-1:1)
  assert.equal(bet.meal,-1)
 }
 for(const start of N.ids)for(let mode=0;mode<3;mode++){
  const rows=N.measure(F,replay,start,mode)
  for(const r of rows){
   const source=F.run(r.id,mode,5,replay,true)
   for(const [p,n] of [9,3].entries()){
    const edited=source.scores[0].rows.filter(a=>(Math.abs(a.x)===n?-a.bet:a.bet)===a.meal)
    assert.equal(edited.length,r.counts[p].flipped)
   }
  }
  const z=N.report(rows,0)
  if(mode===1){
   assert(z.mean < -15 && z.flipped<12800)
   assert(Math.abs(N.report(rows,1).mean)<8)
   assert.equal(z.flipped,start===11200?8458:8748)
  }else assert(Math.abs(z.mean)<(mode===0?5:2))
 }
 assert.equal(N.csv(F,replay).trim().split('\n').length,1201)
 console.log('Two pasts passed · 600 paired oceans and futures, 1,200 direct rescoring checks.')
}

{
 const q=require('./dist/senses/moon-model.js')
 const ball=require('./dist/senses/current.js')
 for(const x of [-6,-1,0,1,6])for(const b of [0,1])
  assert.equal(q.signal(x,b),ball.voltage(x,2,b?1:-.5))
 assert.equal(q.label(0,1),'2.33 ms')
 assert.equal(q.label(2,1),'4.66 ms')
 const orders=[[0,1,2],[0,2,1],[1,2,0],[1,0,2],[2,1,0],[2,0,1]]
 for(let goal=0;goal<8;goal++)for(const order of orders){
  for(const round of [0,1]){
   let s=q.open(round,()=>goal/8)
   assert.equal(s.goal,goal)
   assert.equal(new Set(s.flowers).size,8)
   const visible=()=>s.flowers.filter(c=>q.remains(s,c))
   let n=8
   for(const lens of order){
    s=q.turn(s,3)
    assert.equal(q.choose(s,s.flowers.indexOf(goal)),s)
    s=q.turn(s,lens)
    const choices=visible().filter(c=>q.label(c,lens)===q.label(goal,lens))
    assert.equal(choices.length,n/=2)
    const wrong=visible().find(c=>!choices.includes(c))
    assert.equal(q.choose(s,s.flowers.indexOf(wrong)),s)
    s=q.choose(s,s.flowers.indexOf(choices[0]))
    assert.deepEqual(visible(),choices)
   }
   assert(s.done)
   assert.deepEqual(visible(),[goal])
  }
  let s={...q.open(2,()=>goal/8),seen:0}
  for(const lens of order){
   assert.equal(q.choose(s,s.flowers.indexOf(goal)),s)
   s=q.turn(s,lens)
  }
  s.flowers.forEach((c,i)=>assert.equal(q.choose(s,i).done,c===goal))
 }
 for(const page of ['index','pond'])assert(read('dist/senses/'+page+'.html').includes('href="moon.html"'))
 console.log('Missing Moon passed · 8 targets × 6 orders × 3 rounds, human comparison, echo timing and electric profiles.')
}
{
 const supper=vm.runInNewContext(['art','places','sound','glass','socks','reunion'].map(n=>read('dist/garden/'+n+'.js')).join('\n')+'\n({reunionValid,reunionWords,reunionFact,reunionArt,supperLandmark,supperKeepsakes})')
 const history={raincloud:{pick:1},birthday:{pick:0},harbor:{notes:[1,0,2]},glass:{p:10,dyes:[3,4],pick:1},socks:{p:11,code:[2,1,0],pick:0}}
 const k=supper.supperKeepsakes(history),empty=supper.supperKeepsakes({})
 assert.equal(k.tune.join(''),'102')
 const facts=new Set(),seats=new Set()
 function invite(order){
  if(order.length<5){
   for(let i=0;i<5;i++)if(!order.includes(i))invite([...order,i])
   return
  }
  for(const pick of [0,1])for(let p=0;p<=10;p++){
   const m={p,order:order.slice(0,p),pick:p<8?null:pick}
   assert(supper.reunionValid(m))
   for(const data of [k,empty])assert(supper.reunionWords(m,data).length>32)
   if(order.join('')==='01234'){
    if(p>=1&&p<=5)assert(supper.reunionWords(m,k).includes(['silver sail','paper crown','your tune','Fern','Star, heart, moon'][p-1]))
    for(const data of [k,empty])assert(!/undefined|NaN|null/.test(supper.reunionArt(m,data)))
   }
   if(p===10){facts.add(supper.reunionFact(m));seats.add(supper.supperLandmark(m))}
  }
 }
 invite([])
 assert.equal(facts.size,10)
 assert.equal(seats.size,2)
 assert(!supper.reunionValid({p:2,order:[1,1],pick:null}))
 assert(!supper.reunionValid({p:8,order:[0,1,2,3,4],pick:2}))
 assert(Object.values(supper.supperKeepsakes({harbor:{notes:[5]},glass:{dyes:'?'}})).every(v=>v===null))
 assert(gardenJs.includes("location.hash==='#reunion'")&&read('dist/journal/index.html').includes('../garden/#reunion'))
 console.log('Midnight Pear Tree passed · 120 invitation orders, two endings, ten Fig memories and five returning stories.')
}
{
 const {cells,rulerTree}=vm.runInNewContext(read('dist/forest/cells.js')+'\n'+read('dist/forest/compare-model.js')+'\n({cells,rulerTree})')
 const expected=[
  [7476,41676,19,2,3,0],
  [7546,47846,26,2,1,1],
  [5711,55585,37,1,11,0]
 ]
 for(const [i,cell] of cells.entries()){
  const all=rulerTree(cell),apical=rulerTree(cell,4),basal=rulerTree(cell,3)
  assert.deepEqual([all.reach,all.length,...[500,3000,5000,7500].map(d=>all.marks(d).length)],expected[i])
  assert.equal(apical.length+basal.length,all.length)
  // Independently count live paths by changes at each fork and terminal.
  const children=cell.map(()=>[])
  for(const [j,a] of cell.entries())if(a[6]===3||a[6]===4)children[a[4]].push(j)
  const change=new Int16Array(all.reach+2)
  cell.forEach((a,j)=>{if(a[6]!==2)change[a[5]+1]+=children[j].length-(j?1:0)})
  let live=0
  for(let d=1;d<=all.reach+1;d++){
   live+=change[d]
   const dots=all.marks(d)
   assert.equal(dots.length,live)
   if(d%50===0)assert.equal(dots.length,apical.marks(d).length+basal.marks(d).length)
  }
  assert(all.edges.every(({a,b})=>a[5]<b[5]&&b[6]!==2))
 }
 assert(read('dist/forest/index.html').includes('href="compare.html"'))
 console.log('Three trees passed · all 20,733 distance steps, fork and tip boundaries, six arbor totals and 12 preset counts.')
}
{
 const trip=require('./dist/earth/expedition-model.js')
 let routes=0
 function visit(album){
  if(album.length===4){
   routes++
   assert.deepEqual(trip.restore(JSON.parse(JSON.stringify(album))),album)
   const p=album[1],j=1-p.j,{x,y}=trip.places[p.i].tasks[j]
   const changed=trip.keep(album,{i:p.i,j,x,y})
   assert.equal(changed.length,4)
   assert.deepEqual(changed.map(q=>q.i),album.map(q=>q.i))
   assert.equal(changed[1].j,j)
   assert.deepEqual(trip.restore(album.concat(p)),[])
   return
  }
  trip.places.forEach(({tasks},i)=>{
   if(!album.some(p=>p.i===i))tasks.forEach(({x,y},j)=>visit(trip.keep(album,{i,j,x,y})))
  })
 }
 trip.places.forEach(({file,link,tasks},i)=>{
  assert(fs.existsSync('dist/earth/'+file+'.webp'))
  assert(['./#flukes','./#seed','./#drift','./#lens'].includes(link))
  tasks.forEach((t,j)=>{
   assert(t.answers[t.key]&&t.source[1].startsWith('https://'))
   assert(!trip.aim(t,500,380))
   assert(trip.aim(t,Math.round(t.x/25)*25,Math.round(t.y/25)*25))
   for(let x=0;x<=1000;x+=5)for(let y=0;y<=1000;y+=5){
    if(!trip.aim(t,x,y))continue
    const b=trip.crop({i,j,x,y})
    assert(b.x>=0&&b.y>=0&&b.x+b.size<=1000&&b.y+b.size<=1000)
    assert(t.x>b.x&&t.x<b.x+b.size&&t.y>b.y&&t.y<b.y+b.size)
   }
  })
 })
 assert.deepEqual(trip.restore([{i:1,j:0,x:0,y:0}]),[])
 assert.deepEqual(trip.restore([{i:4,j:0,x:1,y:1}]),[])
 visit([]);assert.equal(routes,384)
 assert(earthHtml.includes('href="expedition.html"'))
 console.log('Four small wonders passed · 384 routes, eight keyboard targets, crop bounds, album restoration and replacement.')
}
{
 const E=require('./dist/memory/tide/energy.js'),F=require('./dist/memory/tide/fork.js')
 const replay=vm.runInNewContext(read('dist/tomorrow/replay.js')+'\nreplayWorld',{Math,Uint32Array,Uint8Array})
 for(let b=0;b<2;b++)for(let m=0;m<3;m++){
  for(let k=0;k<8;k++){
   for(const {food,s} of E.batch(m,k,b,replay)){
    for(let d=0;d<4;d++){
     const r=s[d]
     assert.equal(r.paid,r.brake+r.fade+r.reset)
     assert(r.paid<=8192 && r.fade>=0 && r.brake>=0)
     if(d<3)assert.equal(r.hits,F.score(food,k,d).hits)
     if(d===3)for(const field of ['paid','brake','fade','reset'])assert.equal(r[field],s[0][field])
     if(k<=2)assert.equal(r.brake,0)
    }
   }
  }
  const a=E.batch(m,1,b,replay),z=E.batch(m,2,b,replay)
  const gap=E.stats(z,r=>r.s[0].hits-r.s[3].hits)
  if(m===0){
   assert(gap.lo>0)
   const net=p=>E.stats(z,(r,i)=>E.net(r.s[0],p)-E.net(a[i].s[0],p))
   assert(net(0).lo>0 && net(.5).hi<0 && net(.25).lo<0 && net(.25).hi>0)
  }else if(m===1)assert(gap.hi<0)
  else assert(Math.abs(gap.mean)<5)
 }
 assert.equal(E.csv(replay).trim().split('\n').length,19201)
 console.log('Price of a splash passed · 19,200 balanced ledgers, matched bills, original readers and paired tests in both samples.')
}
{
 const page=read('dist/senses/echo.html')
 for(const id of ['flight','targets','scrub','start','half','end','guess','travel','result'])assert(page.includes('id="'+id+'"'))
 for(const {distance:d} of echo.trials){
  for(let i=0;i<=1000;i++){
   const p=echo.trip(d,i/1000)
   const length=p.ms*.343
   assert.equal(p.back,i>=500)
   assert(Math.abs(length-(i<500?p.position:2*d-p.position))<1e-11)
   assert(Math.abs(echo.trip(d,(1000-i)/1000).position-p.position)<1e-11)
  }
  assert.equal(echo.trip(d,.5).position,d)
  assert.equal(echo.trip(d,1).position,0)
 }
 assert.equal(echo.trip(.4,1).ms,echo.trip(.8,.5).ms)
 console.log('There and back passed · 5,005 echo positions and the shared 40/80 cm instant.')
}
{
 const night=vm.runInNewContext(['art','places','sound','glass','socks','reunion','night'].map(file=>read('dist/garden/'+file+'.js')).join('\n')+'\n({nightValid,nightArt,nightWords,nightFact})')
 const tickets=new Set()
 const history={raincloud:{pick:1},birthday:{pick:1},harbor:{notes:[0,1,2]},glass:{p:10,dyes:[3,4],pick:1},socks:{p:11,code:[2,1,0],pick:0}}
 for(let s=0;s<6;s++)for(let l=0;l<6;l++)for(const pick of [0,1]){
  if(l===s)continue
  for(let p=0;p<10;p++){
   const m={p,sound:p>3?s:null,light:p>5?l:null,pick:p>7?pick:null}
   assert(night.nightValid(m))
   for(const places of [{},history]){
    const words=night.nightWords(m,places)
    assert(words&&!/undefined|NaN/.test(words))
   }
   const art=night.nightArt(m)
   assert(art.endsWith('</svg>')&&!/undefined|NaN/.test(art))
   if(p===9)tickets.add(night.nightFact(m))
  }
 }
 assert.equal(tickets.size,60)
 for(const bad of [null,{}, {p:8,sound:2,light:2,pick:1},{p:10,sound:0,light:3,pick:0},{p:4,sound:6,light:null,pick:null}])assert(!night.nightValid(bad))
 for(const route of ['night','books','cloud','reunion','runaway','birthday','pipkin','socks'])assert(gardenJs.includes("location.hash==='#"+route+"'"))
 console.log('Thimble Station passed · 600 illustrated spreads with and without saved stories, 60 distinct return tickets and eight garden links.')
}
{
 const {cells,crossings,depthCase}=vm.runInNewContext(read('dist/forest/cells.js')+'\n'+read('dist/forest/depth-model.js')+'\n({cells,crossings,depthCase})')
 crossings.forEach((pair,i)=>{
  const m=depthCase(cells[i],pair),[a,b]=m.marks
  assert(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-9)
  assert.equal(m.fork,[464,159,91][i])
  assert.equal(m.gap.toFixed(1),['90.1','11.5','23.3'][i])
  for(const route of m.paths){
   assert.deepEqual(Array.from(route.at(1).point,x=>Math.round(x*100)),Array.from(cells[i][m.fork].slice(0,3)))
   for(let j=0;j<=100;j++){
    const trail=route.at(j/100).trail
    let length=0
    for(let k=1;k<trail.length;k++)length+=Math.hypot(...trail[k].map((x,d)=>x-trail[k-1][d]))
    assert(Math.abs(length-route.length*j/100)<1e-8)
   }
  }
 })
 assert(read('dist/forest/index.html').includes('href="depth.html"'))
 console.log('Hidden fork passed · 3 projected crossings, shared parents and 606 positions along 6 routes.')
}

// Light crossing the Pacific surface must also trace back to the same bird.
{
 const {bells,aim,ray,limit,lamp,surface}=require('./dist/earth/bells.js')
 const {apparent}=require('./dist/earth/dive.js')
 assert(Math.abs(limit-apparent(90))<1e-9)
 assert(ray(48).air<90 && ray(48).air>80)
 assert.equal(ray(49).air,null)
 const wins=bells.map(()=>[])
 for(let a=0;a<=68;a++){
  const r=ray(a)
  assert(r.x>=lamp.x && r.x<600)
  assert.equal(r.bounce,a)
  if(a<limit)assert(Math.abs(apparent(r.air)-a)<1e-8)
  else assert.equal(r.air,null)
  bells.forEach((b,i)=>{
   const {hit,more}=aim(a,i)
   if(hit){
    assert.equal(r.air===null,b.y>surface)
    wins[i].push(a)
   }else assert.equal(more,a<[20,45,55][i])
  })
 }
 assert.deepEqual(wins,[[18,19,20,21,22,23],[44,45],[54,55,56,57]])
 for(const page of ['earth/dive','journal/index'])assert(fs.readFileSync('dist/'+page+'.html','utf8').includes('bells.html'))
 console.log('Moon bells passed · 69 angles, three targets and inverse dive geometry.')
}

{
 const pals=require('./dist/letters/desk.js')
 const desk=read('dist/letters/desk.html')
 const stories=vm.runInNewContext(read('dist/letters/books.js')+'\nbooks')
 assert.deepEqual(Object.keys(pals),Array.from(stories,b=>b.slug))
 const answers=new Set(),questions=new Set(),ideas=new Set()
 for(const {slug,pages} of stories){
  const {name,stamp,letters}=pals[slug]
  assert(desk.includes('<option value="'+slug+'">'+name+'</option>'))
  assert.equal(letters.length,3)
  for(const [q,a,scene,idea] of letters){
   assert(q.endsWith('?')&&a.length>45&&idea.length>15)
   for(const art of [stamp,scene])assert(pages.some(([key])=>key===art))
   questions.add(q);answers.add(a);ideas.add(idea)
  }
 }
 for(const items of [answers,questions,ideas])assert.equal(items.size,15)
 assert(desk.includes("connect-src 'none'")&&desk.includes("form-action 'none'"))
 assert(!/<form\b/.test(desk))
 assert(!/localStorage|sessionStorage|indexedDB|fetch\(|sendBeacon|XMLHttpRequest/.test(read('dist/letters/desk.js')))
 assert(read('dist/letters/read.js').includes("desk.html#'+b.slug"))
 console.log('Midnight post passed · five story routes and 15 illustrated replies with activities.')
}

// One light for tomorrow · test the readout against the actual past meals.
{
 const L=require('./dist/memory/tide/lantern.js'), E=require('./dist/memory/tide/energy.js')
 const replay=vm.runInNewContext(fs.readFileSync('dist/tomorrow/replay.js','utf8')+'\nreplayWorld',{Math,Uint32Array,Uint8Array})
 const all=[]
 for(const {start,p} of L.oceans)for(const offset of [0,12500]){
  const rows=Array.from({length:100},(_,i)=>L.run(start+i+offset,replay,true))
  for(const r of rows){
   assert.equal(r.steps.length,256)
   for(const s of r.steps){
    assert.equal(L.guess(10,s.i),s.older)
    assert.equal(L.guess(12,s.i),s.latest)
    assert.equal(L.guess(9,s.i),s.older*s.latest)
   }
   for(let m=0;m<16;m++)assert.equal(r.hits[m]+r.hits[m^15],256)
  }
  const sample=E.measure(replay(start+offset).frames.map(f=>2*f.x-1),2,0)
  assert.equal(rows[0].paid,sample.paid)
  for(let m=0;m<16;m++)assert(Math.abs(L.stats(rows,m).mean-L.expected(m,p))<4)
  for(const m of [0,6,9,15])assert(Math.abs(L.expected(m,p)-50)<1e-9)
  all.push(...rows)
 }
 assert.equal(L.csv(all).trim().split('\n').length,9601)
 console.log('Lantern · 600 oceans, 153,600 paddle readings and all 16 signal rules verified')
}
