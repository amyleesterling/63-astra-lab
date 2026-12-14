// Freeze the same deterministic illustration on every spread as in the reader.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const dir = path.resolve(__dirname, '../dist/letters');
const src = file => fs.readFileSync(path.join(dir,file), 'utf-8');
const {books,picture}=vm.runInNewContext(src('books.js')+'\n'+src('art.js')+'\n;({books,picture})',Object.create(null));
const all = new Set(books.flatMap(b=>[b.cover, ...b.pages.map(([s])=>s)]));
for (const scene of all) {
 if (!/^[a-z]+$/.test(scene)) throw new Error('Invalid scene id');
 const svg = picture(scene).replace('<svg ','<svg width="640" height="640" ');
 if (/NaN|undefined/.test(svg)) throw new Error(scene);
 fs.writeFileSync(path.join(process.argv[2],scene+'.svg'),svg);
}
fs.writeFileSync(path.join(process.argv[2],'stories.json'),JSON.stringify(books));
