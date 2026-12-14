const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm')
const M = require('./dist/memory/model.js')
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
