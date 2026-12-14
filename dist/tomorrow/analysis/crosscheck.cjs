// From any directory run node analysis/crosscheck.cjs for the default sample.
// Use --all, --range START END (exclusive end), or individual zero-based IDs.
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const dir = path.resolve(__dirname, '..');
// Run the browser script in a local scope with Node's own fast integer math.
const replay = vm.runInThisContext('(function(){\n' +
  fs.readFileSync(path.join(dir, 'replay.js'), 'utf8') +
  '\nreturn replayWorld; })()', {filename:'replay.js'});
assert.equal(typeof replay, 'function');
for (const id of [-1, 1000000, 1.01, NaN, '0']) assert.throws(() => replay(id), RangeError);
const files = Array.from({length: 5}, (_, i) => {
  const buf = fs.readFileSync(path.join(dir, 'data', 'sea' + i + '.bin'));
  assert.equal(buf.length, 1600000);
  return buf;
});
let checked = 0;
function verify(id) {
  const r = replay(id), buf = files[Math.floor(id / 200000)], o = (id % 200000) * 8;
  const expected = [buf[o], buf[o+1], buf.readUInt16LE(o+2), buf.readUInt16LE(o+4), buf.readUInt16LE(o+6)];
  const actual = [r.genome, r.onCount, r.hits, r.base, r.oracle];
  if (actual.some((v,k) => v !== expected[k]))
    throw Error('ID '+id+' expected '+expected+' but replay returned '+actual);
  if (r.timeline.length !== 49 || r.timeline[0] !== 0 || r.timeline[48] !== r.onCount ||
      r.timeline.some(x => !Number.isInteger(x) || x < 0 || x > 48) ||
      r.frames.length !== 512 || r.id !== id)
    throw Error('Bad population history at ID '+id);
  let hits = 0, base = 0, oracle = 0;
  for (let k=0; k<512; ++k) {
    const {x,bit,guess,blank,expert} = r.frames[k];
    if ((x & 1) !== x || (bit & 1) !== bit || blank !== ((r.genome >> 4) & 1) ||
        guess !== ((r.genome >> (4 + bit)) & 1) ||
        (k > 1 && expert !== (r.frames[k-2].x ^ (Math.floor(id / 100) % 125 < 62))))
      throw Error('Bad prediction at ID '+id+' frame '+k);
    if (k < 511 && r.frames[k+1].bit !== ((r.genome >> 6) & (r.genome >> (2*bit+x))))
      throw Error('Bad state update at ID '+id+' frame '+k);
    hits += +(guess === x); base += +(blank === x); oracle += +(expert === x);
  }
  if (hits !== r.hits || base !== r.base || oracle !== r.oracle)
    throw Error('Bad score reconstruction at ID '+id);
  ++checked;
}
const args = process.argv.slice(2);
if (args[0] === '--all') {
  for (let i=0; i<1000000; ++i) verify(i);
} else if (args[0] === '--range') {
  const start=Number(args[1]), end=Number(args[2]);
  assert(args.length===3 && Number.isInteger(start) && Number.isInteger(end) &&
         0<=start && start<end && end<=1000000, 'Use --range START END with an exclusive end.');
  for(let i=start;i<end;++i) verify(i);
  process.stdout.write('['+start+', '+end+') ');
} else if (args.length) {
  for (const id of args) verify(Number(id));
} else {
  // One representative per cell, plus exact binary file boundaries and both main contrasts.
  const ids = new Set();
  for (let k=0; k<10000; ++k) ids.add(100*k + (37*k+13)%100);
  for (let k=0; k<5; ++k) { ids.add(200000*k); ids.add(200000*k+199999); }
  for (const col of [12,112]) for (let k=0; k<100; ++k) ids.add((40*125+col)*100+k);
  for (const id of ids) verify(id);
}
console.log(checked + ' complete world replays match the archived records. State transitions, predictions and scores verified.');
